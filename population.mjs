import {birthPlanAllowed} from './families.mjs';
import {mortalBody,racialProfile,raceOf,racialAdultYears,validSubtype,validMixedHeritage,mortalDescent,localMortalWeights,localMortalSubtypeWeights} from './species.mjs';
// GM-authorised population generation uses existing registration and inheritance.
import {ordinaryHuman} from './living-actor.mjs';
import {mortalDisciplines,nativePool} from './world-inheritance.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),only=(o,k)=>rec(o)&&Object.keys(o).every(x=>k.includes(x)),id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x),int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
const YEAR=365*86400,adultFor=(l,s)=>racialAdultYears(l,s)*YEAR;
const names=['Aren','Bryn','Celia','Daren','Eira','Fen','Hale','Iona','Joren','Kael','Liora','Maren','Neris','Orin','Rhea','Sera','Tavin','Vera','Wren','Ysra'];
const surnames=['Ash','Briar','Cross','Dale','Fen','Hale','Linn','Marr','Pike','Reed','Rill','Rook','Shore','Vale','Voss','Ward'];
export function drawPopulation(s,n){const limit=Math.floor(4294967296/n)*n;let x;do{x=s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;}while(x>=limit);return x%n;}
export const populationName=s=>names[drawPopulation(s,names.length)]+' '+surnames[drawPopulation(s,surnames.length)];
const age=(s,a)=>{const l=s.lifecycles?.[a];return l?BigInt(l.ageSeconds)+BigInt((l.death?.time??s.time)-l.registeredAt):null;};
export function populationAdult(s,a){return !s.populationOrigins?.[a]||age(s,a)>=BigInt(adultFor(s.actors[a].living,s));}
export function populationInputs(s,p){
 if(!only(p,['location','count','birth','discipline','pools','race','subtype','mixedHeritage'])||p.race!==undefined&&p.race!=='random'&&!racialProfile(p.race,s)||p.race==='random'&&(p.birth!==undefined||p.subtype!==undefined||p.mixedHeritage!==undefined)||!id(p.location)||!['city','estate','settlement','village','town'].includes(s.world?.entities[p.location]?.kind)||!int(p.count,1,5)||p.discipline!==undefined&&!mortalDisciplines.includes(p.discipline)||p.pools!==undefined&&(!Array.isArray(p.pools)||!p.pools.length||p.pools.length>4||new Set(p.pools).size!==p.pools.length||p.pools.some(k=>!own(s.inheritancePools,k)))||s.time>Number.MAX_SAFE_INTEGER-3600)throw Error('invalid population introduction');
 let parents=[],houses=[],birthOrder=0,race=p.race??'human',subtype=p.subtype,mixedHeritage=p.mixedHeritage;
 if(p.birth!==undefined){
  if(p.count!==1||!only(p.birth,['parents','house','plan'])||!Array.isArray(p.birth.parents)||p.birth.parents.length<1||p.birth.parents.length>2||new Set(p.birth.parents).size!==p.birth.parents.length||!id(p.birth.house)||!own(s.families,p.birth.house))throw Error('invalid recorded birth');
  parents=p.birth.parents;
  if(parents.some(a=>!id(a)||!s.actors[a]?.living||s.actors[a].living.origin!=='mortal'||s.actors[a].location!==p.location||s.actors[a].living.health.hp===0||s.lifecycles?.[a]?.death||age(s,a)===null||age(s,a)<BigInt(adultFor(s.actors[a].living,s))||!own(s.kinship,a))||!parents.some(a=>s.kinship[a].houses.includes(p.birth.house)))throw Error('invalid birth parents');
  if(!birthPlanAllowed(s,parents,p.birth.house,p.birth.plan))throw Error('birth family plan unavailable');
  const descent=mortalDescent(parents.map(a=>s.actors[a].living),s);
  ({race,subtype,mixedHeritage}=descent);
  if(p.race!==undefined&&p.race!==race||p.subtype!==undefined&&p.subtype!==subtype||Object.hasOwn(p,'mixedHeritage'))throw Error('invalid racial descent');
  houses=[p.birth.house];birthOrder=1+Math.max(0,...Object.values(s.kinship).filter(k=>k.parents.some(a=>parents.includes(a))).map(k=>k.birthOrder));
 }
 if(subtype!==undefined&&!validSubtype(race,subtype,s)||mixedHeritage!==undefined&&!validMixedHeritage(race,subtype,mixedHeritage,s))throw Error('invalid racial subtype or mixed heritage');
 const b={entities:{},facts:{},actors:{},targets:{},accounts:[],stocks:{},lifecycles:{},kinship:{}},records={};
 const local=race==='random'?Object.entries(localMortalWeights(s,p.location)).sort(([a],[b])=>a<b?-1:a>b?1:0):null;
 for(let i=0;i<p.count;i++){
  if(local){let roll=drawPopulation(s,local.reduce((n,[,w])=>n+w,0));for(const [key,w] of local){if(roll<w){race=key;break;}roll-=w;}const variants=Object.entries(localMortalSubtypeWeights(s,p.location,race)).sort(([a],[b])=>a<b?-1:a>b?1:0);let variant=variants.length===1?0:drawPopulation(s,variants.reduce((n,[,w])=>n+w,0));for(const [key,w] of variants){if(variant<w){subtype=key||undefined;break;}variant-=w;}}
  const a='resident-'+s.revision+'-'+(i+1),entity='person-'+a,bio='fact-'+a+'-biography';
  if(own(s.actors,a))throw Error('population identity collision');
  const surname=p.birth?s.world.entities[p.birth.house].name.replace(/^House /,''):surnames[drawPopulation(s,surnames.length)];
  const name=names[drawPopulation(s,names.length)]+' '+surname,years=p.birth?0:adultFor({race},s)/YEAR+drawPopulation(s,Math.max(1,Math.min(53,racialProfile(race,s).typicalLifespan-racialAdultYears({race},s)))),story=p.birth?name+' has been recorded as a newborn member of '+s.world.entities[p.birth.house].name+'.':name+' is a resident of '+s.world.entities[p.location].name+'.';
  b.entities[entity]={kind:'person',name,summary:story,links:[{kind:'actor',id:a},{kind:'entity',id:p.location}]};
  b.facts[bio]={entityId:entity,text:story,kind:'fact',discovery:'narrative'};
  b.actors[a]={controller:'world',location:p.location,mana:p.birth?0:30+drawPopulation(s,41),attribute:p.birth?10:10+drawPopulation(s,13),proficiency:0,knowledge:[bio,...(s.mortalSpecies?.[race]?.fact?[s.mortalSpecies[race].fact]:[])],living:race==='human'&&p.race===undefined&&!mixedHeritage?ordinaryHuman(name):mortalBody(name,race,subtype,mixedHeritage,s),agency:{personality:Object.fromEntries(['ambition','diligence','caution','compassion','sociability'].map(k=>[k,20+drawPopulation(s,61)])),relationships:{},goals:[],memory:[],consents:[],shareable:[bio],carePolicy:'trusted',routine:{interval:3600,nextAt:s.time+3600}}};
  // Preserve the fresh-campaign endurance choice for subsequent residents
  // and recorded births; no retrofit to existing actors.
  if(Object.hasOwn(s.actors.a?.living?.health??{},'stamina'))Object.assign(b.actors[a].living.health,{stamina:100,maxStamina:100});
  b.accounts.push(a);b.stocks[a]={};b.lifecycles[a]={ageSeconds:years*YEAR};
  if(p.birth)b.kinship[a]={houses,parents,birthOrder,legitimacy:'recognised',fact:bio};
  b.targets['greet-'+a]={location:p.location,progress:0,social:{npc:a,kind:'greet',seconds:60}};
  if(p.discipline==='arcane'){if(!own(s.arcaneLaws,'foundation-arcane'))throw Error('population Arcane law unavailable');(b.arcaneEnroll??={})[a]={law:'foundation-arcane',talent:{group:'arcane',disciplines:['arcane']}};}
  if(p.discipline==='runic'){if(!own(s.runicLaws,'foundation-runic'))throw Error('population Runic law unavailable');(b.runicEnroll??={})[a]={law:'foundation-runic'};}
  if(p.discipline&&p.discipline!=='arcane'&&p.discipline!=='runic'){
   const system=p.discipline,law='foundation-'+system;
   if(!own(s[system+'Laws'],law))throw Error('population native law unavailable');
   (b[system+'Enroll']??={})[a]={law,talent:{group:system,disciplines:[system]}};
  }
  const pools=p.pools??(p.discipline&&s.inheritancePools?.[nativePool(p.discipline)]?[nativePool(p.discipline)]:null);
  if(pools)(b.inheritanceGenerate??={})[a]=pools;
  records[a]={kind:p.birth?'birth':'arrival',location:p.location,revision:s.revision,time:s.time,...(p.birth?.plan?{plan:p.birth.plan}:{})};
 }
 return {batch:b,records};
}
export function validatePopulation(s){
 if(s.populationOrigins!==undefined&&!rec(s.populationOrigins))throw Error('invalid population origins');
 const usedPlans=new Set();
 for(const [a,p] of Object.entries(s.populationOrigins??{})){
  const l=s.lifecycles?.[a],k=s.kinship?.[a];
  if(!id(a)||!only(p,['kind','location','revision','time','plan'])||!['birth','arrival'].includes(p.kind)||!own(s.actors,a)||!l||!own(s.world?.entities,p.location)||!int(p.revision,1,s.revision)||!int(p.time,0,s.time)||l.registeredAt!==p.time||p.kind==='birth'&&(l.ageSeconds!==0||!k?.parents.length)||p.kind==='arrival'&&l.ageSeconds<adultFor(s.actors[a].living,s))throw Error('invalid population origin');
  if(own(p,'plan')){
   const plan=s.history?.[p.plan]?.result?.social?.familyPlan;
   if(p.kind!=='birth'||!id(p.plan)||usedPlans.has(p.plan)||plan?.kind!=='agreed'||plan.id!==p.plan||plan.revision>=p.revision||k.parents.length!==2||!k.parents.every(x=>plan.parties.includes(x))||!k.houses.includes(plan.house))throw Error('invalid population family plan');
   usedPlans.add(p.plan);
  }
 }
}
