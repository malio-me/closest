// Historical household authoring, not a birth simulator. The GM supplies
// culturally grounded family shape and biography; only unspecified identity
// details and personality use the same seeded campaign RNG as population.
import {drawPopulation,populationName,drawPopulationPotential} from './population.mjs';
import {historicalParentAllowed} from './families.mjs';
import {mortalBody,racialProfile,racialAdultYears,mortalDescent,localMortalWeights,localMortalSubtypeWeights} from './species.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),only=(o,keys)=>rec(o)&&Object.keys(o).every(k=>keys.includes(k));
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const label=x=>typeof x==='string'&&x.trim().length>0;
const bounded=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
const list=(xs,check)=>Array.isArray(xs)&&xs.every(check)&&new Set(xs).size===xs.length;
const traits=['ambition','diligence','caution','compassion','sociability'];
const dimensions=['trust','respect','affection','fear','resentment','loyalty','dependence','compatibility'];
const YEAR=31536000;
const profiles=['F','E','D','C','B','A','S','SS'];
const weighted=(s,weights)=>{const entries=Object.entries(weights).sort(([a],[b])=>a<b?-1:a>b?1:0);if(entries.length===1)return entries[0][0];let roll=drawPopulation(s,entries.reduce((n,[,w])=>n+w,0));for(const [k,w] of entries){if(roll<w)return k;roll-=w;}throw Error('invalid local population weights');};
// Both authoring forms lower to the same existing registration maps.
export function expandHistoricalHousehold(s,inputs){
 const isHousehold=own(inputs,'household'),h=isHousehold?inputs.household:inputs.characters,{household,characters,...raw}=inputs,b=structuredClone(raw);
 if(isHousehold&&own(inputs,'characters'))throw Error('use one contextual group per registration');
 const entity=k=>b.entities?.[k]??s.world?.entities?.[k],fact=k=>b.facts?.[k]??s.world?.facts?.[k],family=k=>b.families?.[k]??s.families?.[k];
 if(!only(h,['family','location','context','surname','members'])||(isHousehold||h.family!==undefined)&&(!id(h.family)||!family(h.family)||!entity(h.family))||!id(h.location)||!entity(h.location)||!list(h.context,k=>id(k)&&fact(k)?.kind==='fact')||!h.context.length||h.context.length>8||h.surname!==undefined&&!label(h.surname)||!Array.isArray(h.members)||h.members.length<1||h.members.length>10||s.time>Number.MAX_SAFE_INTEGER-3600)throw Error('invalid contextual household');
 for(const key of ['entities','facts','actors','targets','stocks','lifecycles','kinship','backgrounds']){if(b[key]!==undefined&&!rec(b[key]))throw Error('invalid household registration map');b[key]??={};}
 if(b.accounts!==undefined&&!Array.isArray(b.accounts))throw Error('invalid household accounts');
 b.accounts??=[];
 const add=(key,k,v)=>{if(own(b[key],k)||own(key==='entities'?s.world.entities:key==='facts'?s.world.facts:s[key],k))throw Error('household identity collision');b[key][k]=v;};
 const contextEntities=h.context.map(k=>fact(k).entityId);
 const familyName=entity(h.family)?.name??'',defaultSurname=h.surname??(familyName.startsWith('House ')?familyName.slice(6):familyName.endsWith(' family')?familyName.slice(0,-7):null);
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
  if(!only(m,['id','name','surname','gender','age','story','race','subtype','mixedHeritage','location','houses','parents','caregivers','birthOrder','legitimacy','traits','relationships','knowledge','shareable','goals','history','careers','memberships','potential','livelihood','carePolicy','pools'])||!id(m.id)||m.id.length>55||own(s.actors,m.id)||!label(m.story)||m.name!==undefined&&!label(m.name)||m.surname!==undefined&&!label(m.surname)||m.gender!==undefined&&(!label(m.gender)||m.gender.length>80)||!bounded(m.birthOrder??1,1,1000)||!label(m.legitimacy??'recognised')||!list(m.parents??[],id)||(m.parents??[]).length>2||!list(m.houses??(h.family?[h.family]:[]),k=>id(k)&&!!family(k))||m.traits!==undefined&&(!only(m.traits,traits)||!Object.values(m.traits).every(x=>bounded(x,0,100)))||m.relationships!==undefined&&!rec(m.relationships)||m.goals!==undefined&&!Array.isArray(m.goals))throw Error('invalid contextual family member');
  const a=m.id,location=m.location??h.location,parents=(m.parents??[]).map(p=>b.actors[p]?.living??s.actors[p]?.living);
  if(parents.some(p=>p?.origin!=='mortal'))throw Error('unknown historical parent');
  if(!id(location)||!entity(location))throw Error('invalid historical location');
  const descent=parents.length?mortalDescent(parents,s):{};
  const localRandom=!parents.length&&(m.race==='random'||m.race===undefined&&!isHousehold),race=localRandom?weighted(s,localMortalWeights(s,location)):m.race??descent.race??'human',profile=racialProfile(race,s);
  if(m.race==='random'&&(parents.length||m.subtype!==undefined||m.mixedHeritage!==undefined))throw Error('ambiguous random ancestry');
  // The GM may specify established ancestry (including which parent is
  // primary). Unspecified ancestry follows the ordinary racial descent law.
  const subtype=m.subtype??(localRandom?weighted(s,localMortalSubtypeWeights(s,location,race))||undefined:race===descent.race?descent.subtype:undefined),mixedHeritage=m.mixedHeritage??(race===descent.race?descent.mixedHeritage:undefined);
  if(!id(location)||!entity(location)||!profile||!bounded(m.age,1,profile.startingAgeLimit))throw Error('invalid historical family age or location');
  if(isHousehold&&m.name===undefined&&m.surname===undefined&&!sharedSurname)sharedSurname=populationName(s).split(' ').at(-1);
  const name=m.name??populationName(s,m.surname??sharedSurname??undefined),living=mortalBody(name,race,subtype,mixedHeritage,s),genderRoll=m.gender===undefined?drawPopulation(s,100):null;
  living.gender=m.gender??(genderRoll<49?'woman':genderRoll<98?'man':'nonbinary');
  const minor=m.age<racialAdultYears(living,s),bio='fact-'+a+'-biography',person='person-'+a,houses=m.houses??(h.family?[h.family]:[]);
  const extraKnowledge=m.knowledge??[];
  if(!list(extraKnowledge,k=>id(k)&&(!!fact(k)||futureFacts.has(k))))throw Error('invalid household knowledge');
  // Historical events become actual actor-linked facts. They are private
  // unless the author explicitly chooses to make them shareable.
  if(m.history!==undefined&&(!Array.isArray(m.history)||m.history.length>8))throw Error('invalid contextual history');
  const events=[{fact:bio,ageSeconds:m.age*YEAR}],eventKeys=new Map([['biography',bio]]),historyShare=[];
  for(const e of m.history??[]){
   if(!only(e,['key','age','text','shareable'])||!id(e.key)||('fact-'+a+'-history-'+e.key).length>80||eventKeys.has(e.key)||!bounded(e.age,0,m.age)||!label(e.text)||e.shareable!==undefined&&typeof e.shareable!=='boolean')throw Error('invalid contextual history event');
   const key='fact-'+a+'-history-'+e.key;
   add('facts',key,{entityId:person,text:e.text,kind:'fact',discovery:'narrative'});
   eventKeys.set(e.key,key);events.push({fact:key,ageSeconds:e.age*YEAR});if(e.shareable)historyShare.push(key);
  }
  const knowledge=[...new Set([bio,...extraKnowledge,...events.map(e=>e.fact)])],shareable=m.shareable??[bio,...historyShare];
  if(!list(shareable,k=>knowledge.includes(k)))throw Error('invalid household disclosure');
  if(m.careers!==undefined&&!rec(m.careers)||m.memberships!==undefined&&!rec(m.memberships))throw Error('invalid contextual career or membership');
  const careers={},memberships={};
  for(const [k,c] of Object.entries(m.careers??{})){
   if(!id(k)||!only(c,['event','cp','skills','reputation','mastery'])||!eventKeys.has(c.event)||!bounded(c.cp??0,0,Number.MAX_SAFE_INTEGER)||!list(c.skills,id)||!bounded(c.reputation??0,-100,100)||c.mastery!==undefined&&!rec(c.mastery))throw Error('invalid contextual historical career');
   const source=events.find(e=>e.fact===eventKeys.get(c.event));
   if(source.ageSeconds===0)throw Error('career cannot originate at birth');
   careers[k]={fact:source.fact,record:{cp:c.cp??0,skills:c.skills,qualifications:[],reputation:c.reputation??0,...(c.mastery!==undefined?{mastery:c.mastery}:{})}};
  }
  for(const [k,v] of Object.entries(m.memberships??{})){
   if(!id(k)||!only(v,['event','role','standing'])||!eventKeys.has(v.event)||!id(v.role)||!bounded(v.standing??0,-100,100))throw Error('invalid contextual membership');
   memberships[k]={fact:eventKeys.get(v.event),role:v.role,standing:v.standing??0};
  }
  if(m.history!==undefined||m.careers!==undefined||m.memberships!==undefined)add('backgrounds',a,{events:events.sort((x,y)=>x.ageSeconds-y.ageSeconds),careers,proofs:[],memberships});
  if(m.potential!==undefined){
   if(!Array.isArray(m.potential)||m.potential.length>16)throw Error('invalid contextual potential');
   const groups=new Set(),disciplines=new Set(),potential=[];
   for(const p of m.potential){
    if(!only(p,['group','disciplines','profile'])||!id(p.group)||groups.has(p.group)||!list(p.disciplines,id)||!p.disciplines.length||p.disciplines.some(k=>disciplines.has(k))||p.profile!==undefined&&!profiles.includes(p.profile))throw Error('invalid contextual potential group');
    groups.add(p.group);p.disciplines.forEach(k=>disciplines.add(k));potential.push({group:p.group,disciplines:p.disciplines,profile:p.profile??drawPopulationPotential(s)});
   }
   if(potential.length)living.development={ancestry:{lineages:[]},constitutions:[],potential};
  }
  if(m.pools!==undefined){
   if(!list(m.pools,id)||!m.pools.length||m.pools.length>4||m.pools.some(k=>!own(s.inheritancePools,k)&&!own(b.inheritancePools,k)))throw Error('invalid contextual inheritance pools');
   b.inheritanceGenerate??={};add('inheritanceGenerate',a,m.pools);
  }
  if(m.carePolicy!==undefined&&!['never','trusted','open'].includes(m.carePolicy)||m.livelihood!==undefined&&!rec(m.livelihood))throw Error('invalid contextual agency policy');
  const relationships={};
  for(const [other,r] of Object.entries(m.relationships??{})){
   if(!id(other)||other===a||!only(r,dimensions)||!Object.values(r).every(x=>bounded(x,-100,100)))throw Error('invalid household relationship');
   relationships[other]=Object.fromEntries(dimensions.map(k=>[k,r[k]??0]));
  }
  add('entities',person,{kind:'person',name,summary:m.story,links:[{kind:'actor',id:a},...[...new Set([location,...houses,...contextEntities])].map(id=>({kind:'entity',id}))]});
  add('facts',bio,{entityId:person,text:m.story,kind:'fact',discovery:'narrative'});
  const personality=Object.fromEntries(traits.map(k=>[k,m.traits?.[k]??20+drawPopulation(s,61)]));
  if(Object.hasOwn(s.actors.a?.living?.health??{},'stamina'))Object.assign(living.health,{stamina:100,maxStamina:100});
  add('actors',a,{controller:'world',location,mana:minor?10+drawPopulation(s,21):30+drawPopulation(s,41),attribute:minor?8+drawPopulation(s,5):10+drawPopulation(s,13),proficiency:0,knowledge,living,agency:{personality,relationships,goals:m.goals??[],memory:[],consents:[],shareable,carePolicy:m.carePolicy??'trusted',...(m.livelihood!==undefined?{livelihood:m.livelihood}:{}),routine:{interval:3600,nextAt:s.time+3600}}});
  add('lifecycles',a,{ageSeconds:m.age*YEAR});
  if(isHousehold||houses.length||m.parents!==undefined||m.caregivers!==undefined||h.members.some(x=>x.parents?.includes(a)))add('kinship',a,{houses,parents:m.parents??[],birthOrder:m.birthOrder??1,legitimacy:m.legitimacy??'recognised',fact:bio});
  if(m.caregivers!==undefined){if(!rec(m.caregivers)||own(b.kinshipCaregivers,a))throw Error('invalid contextual caregiver');b.kinshipCaregivers??={};b.kinshipCaregivers[a]=structuredClone(m.caregivers);}
  add('targets','greet-'+a,{location,progress:0,social:{npc:a,kind:'greet',seconds:60}});
  add('stocks',a,{});b.accounts.push(a);
 }
 for(const m of h.members)for(const p of b.kinship[m.id]?.parents??[])if(!(b.kinship[p]??s.kinship?.[p])||!historicalParentAllowed(s,b,m.id,p))throw Error('inconsistent historical family chronology');
 return b;
}
