// Historical household authoring, not a birth simulator. The GM supplies
// culturally grounded family shape and biography; only unspecified identity
// details and personality use the same seeded campaign RNG as population.
import {drawPopulation,populationName} from './population.mjs';
import {historicalParentAllowed} from './families.mjs';
import {mortalBody,racialProfile,racialAdultYears,mortalDescent} from './species.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),only=(o,keys)=>rec(o)&&Object.keys(o).every(k=>keys.includes(k));
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const label=x=>typeof x==='string'&&x.trim().length>0;
const bounded=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
const list=(xs,check)=>Array.isArray(xs)&&xs.every(check)&&new Set(xs).size===xs.length;
const traits=['ambition','diligence','caution','compassion','sociability'];
const dimensions=['trust','respect','affection','fear','resentment','loyalty','dependence','compatibility'];
const YEAR=31536000;
export function expandHistoricalHousehold(s,inputs){
 const h=inputs.household,{household,...raw}=inputs,b=structuredClone(raw);
 const entity=k=>b.entities?.[k]??s.world?.entities?.[k],fact=k=>b.facts?.[k]??s.world?.facts?.[k],family=k=>b.families?.[k]??s.families?.[k];
 if(!only(h,['family','location','context','surname','members'])||!id(h.family)||!family(h.family)||!entity(h.family)||!id(h.location)||!entity(h.location)||!list(h.context,k=>id(k)&&fact(k)?.kind==='fact')||!h.context.length||h.context.length>8||h.surname!==undefined&&!label(h.surname)||!Array.isArray(h.members)||h.members.length<1||h.members.length>10||s.time>Number.MAX_SAFE_INTEGER-3600)throw Error('invalid contextual household');
 for(const key of ['entities','facts','actors','targets','stocks','lifecycles','kinship']){if(b[key]!==undefined&&!rec(b[key]))throw Error('invalid household registration map');b[key]??={};}
 if(b.accounts!==undefined&&!Array.isArray(b.accounts))throw Error('invalid household accounts');
 b.accounts??=[];
 const add=(key,k,v)=>{if(own(b[key],k)||own(key==='entities'?s.world.entities:key==='facts'?s.world.facts:s[key],k))throw Error('household identity collision');b[key][k]=v;};
 const contextEntities=h.context.map(k=>fact(k).entityId);
 const defaultSurname=h.surname??(entity(h.family).name.startsWith('House ')?entity(h.family).name.slice(6):entity(h.family).name.endsWith(' family')?entity(h.family).name.slice(0,-7):null);
 let sharedSurname=defaultSurname;
 // Parent-first registration allows racial defaults to follow actual ancestry
 // even when the GM lists the youngest member first. Forward biography
 // references are allowed but still pass the ordinary registry validation.
 if(!h.members.every(m=>rec(m)&&id(m.id)&&m.id.length<=55&&list(m.parents??[],id))||new Set(h.members.map(m=>m.id)).size!==h.members.length)throw Error('invalid household identities');
 const pending=new Map(h.members.map(m=>[m.id,m])),ordered=[],futureFacts=new Set(h.members.map(m=>'fact-'+m.id+'-biography'));
 while(pending.size){
  let progress=false;
  for(const [a,m] of pending)if(!(m.parents??[]).some(p=>pending.has(p))){ordered.push(m);pending.delete(a);progress=true;}
  if(!progress)throw Error('cyclic contextual household');
 }
 for(const m of ordered){
  if(!only(m,['id','name','surname','gender','age','story','race','subtype','mixedHeritage','location','houses','parents','birthOrder','legitimacy','traits','relationships','knowledge','shareable','goals'])||!id(m.id)||m.id.length>55||own(s.actors,m.id)||!label(m.story)||m.name!==undefined&&!label(m.name)||m.surname!==undefined&&!label(m.surname)||m.gender!==undefined&&(!label(m.gender)||m.gender.length>80)||!bounded(m.birthOrder??1,1,1000)||!label(m.legitimacy??'recognised')||!list(m.parents??[],id)||(m.parents??[]).length>2||!list(m.houses??[h.family],k=>id(k)&&!!family(k))||m.traits!==undefined&&(!only(m.traits,traits)||!Object.values(m.traits).every(x=>bounded(x,0,100)))||m.relationships!==undefined&&!rec(m.relationships)||m.goals!==undefined&&!Array.isArray(m.goals))throw Error('invalid contextual family member');
  const a=m.id,location=m.location??h.location,parents=(m.parents??[]).map(p=>b.actors[p]?.living??s.actors[p]?.living);
  if(parents.some(p=>p?.origin!=='mortal'))throw Error('unknown historical parent');
  const descent=parents.length?mortalDescent(parents,s):{},race=m.race??descent.race??'human',profile=racialProfile(race,s);
  // The GM may specify established ancestry (including which parent is
  // primary). Unspecified ancestry follows the ordinary racial descent law.
  const subtype=m.subtype??(race===descent.race?descent.subtype:undefined),mixedHeritage=m.mixedHeritage??(race===descent.race?descent.mixedHeritage:undefined);
  if(!id(location)||!entity(location)||!profile||!bounded(m.age,1,profile.startingAgeLimit))throw Error('invalid historical family age or location');
  if(m.name===undefined&&m.surname===undefined&&!sharedSurname)sharedSurname=populationName(s).split(' ').at(-1);
  const name=m.name??populationName(s,m.surname??sharedSurname),living=mortalBody(name,race,subtype,mixedHeritage,s),genderRoll=m.gender===undefined?drawPopulation(s,100):null;
  living.gender=m.gender??(genderRoll<49?'woman':genderRoll<98?'man':'nonbinary');
  const minor=m.age<racialAdultYears(living,s),bio='fact-'+a+'-biography',person='person-'+a,houses=m.houses??[h.family];
  const extraKnowledge=m.knowledge??[];
  if(!list(extraKnowledge,k=>id(k)&&(!!fact(k)||futureFacts.has(k))))throw Error('invalid household knowledge');
  const knowledge=[...new Set([bio,...extraKnowledge])],shareable=m.shareable??[bio];
  if(!list(shareable,k=>knowledge.includes(k)))throw Error('invalid household disclosure');
  const relationships={};
  for(const [other,r] of Object.entries(m.relationships??{})){
   if(!id(other)||other===a||!only(r,dimensions)||!Object.values(r).every(x=>bounded(x,-100,100)))throw Error('invalid household relationship');
   relationships[other]=Object.fromEntries(dimensions.map(k=>[k,r[k]??0]));
  }
  add('entities',person,{kind:'person',name,summary:m.story,links:[{kind:'actor',id:a},...[...new Set([location,...houses,...contextEntities])].map(id=>({kind:'entity',id}))]});
  add('facts',bio,{entityId:person,text:m.story,kind:'fact',discovery:'narrative'});
  const personality=Object.fromEntries(traits.map(k=>[k,m.traits?.[k]??20+drawPopulation(s,61)]));
  if(Object.hasOwn(s.actors.a?.living?.health??{},'stamina'))Object.assign(living.health,{stamina:100,maxStamina:100});
  add('actors',a,{controller:'world',location,mana:minor?10+drawPopulation(s,21):30+drawPopulation(s,41),attribute:minor?8+drawPopulation(s,5):10+drawPopulation(s,13),proficiency:0,knowledge,living,agency:{personality,relationships,goals:m.goals??[],memory:[],consents:[],shareable,carePolicy:'trusted',routine:{interval:3600,nextAt:s.time+3600}}});
  add('lifecycles',a,{ageSeconds:m.age*YEAR});
  add('kinship',a,{houses,parents:m.parents??[],birthOrder:m.birthOrder??1,legitimacy:m.legitimacy??'recognised',fact:bio});
  add('targets','greet-'+a,{location,progress:0,social:{npc:a,kind:'greet',seconds:60}});
  add('stocks',a,{});b.accounts.push(a);
 }
 for(const m of h.members)for(const p of b.kinship[m.id].parents)if(!(b.kinship[p]??s.kinship?.[p])||!historicalParentAllowed(s,b,m.id,p))throw Error('inconsistent historical family chronology');
 return b;
}
