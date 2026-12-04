import {racialAdultYears} from './species.mjs';
import {heritageDefinition} from './beast-heritage.mjs';
// Genealogy is independent of institutional membership. Only explicit hereditary
// law definitions may transmit traits to newly introduced descendants.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const uint=x=>Number.isSafeInteger(x)&&x>=0;
const list=(xs,check=id)=>Array.isArray(xs)&&xs.every(check)&&new Set(xs).size===xs.length;
const only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const label=x=>typeof x==='string'&&x.trim().length>0;
const known=(s,k)=>own(s.world?.facts,k);
const houses=(s,a)=>s.kinship?.[a]?.houses??[];
function ancestry(s,a,ancestor){const todo=[...(s.kinship?.[a]?.parents??[])],seen=new Set();while(todo.length){const p=todo.pop();if(p===ancestor)return true;if(!seen.has(p)){seen.add(p);todo.push(...(s.kinship?.[p]?.parents??[]));}}return false;}
function actor(s,a){return id(a)&&own(s.actors,a)&&!!s.actors[a].living;}
// Historical parentage may be introduced, never used to replay an established birth.
export function historicalParentAllowed(s,inputs,child,parent){
 const body=id=>inputs.actors?.[id]?.living??s.actors[id]?.living;
 const life=id=>s.lifecycles?.[id]??(inputs.lifecycles?.[id]&&{...inputs.lifecycles[id],registeredAt:s.time});
 const c=life(child),p=life(parent),b=body(parent);
 if(child===parent||body(child)?.origin!=='mortal'||b?.origin!=='mortal'||!c||!p)return false;
 if(!uint(c.ageSeconds)||!uint(p.ageSeconds)||!uint(c.registeredAt)||!uint(p.registeredAt))return false;
 const birth=BigInt(c.registeredAt)-BigInt(c.ageSeconds),parentBirth=BigInt(p.registeredAt)-BigInt(p.ageSeconds);
 return birth-parentBirth>=BigInt(racialAdultYears(b,s))*31536000n&&(!p.death||BigInt(p.death.time)>=birth);
}
function disclosedParents(s,a,knowledge){
 const k=s.kinship?.[a];
 return (k?.parents??[]).filter(p=>!k.parentFacts?.[p]||knowledge.includes(k.parentFacts[p]));
}
function disclosedAncestry(s,a,ancestor,knowledge){
 const todo=disclosedParents(s,a,knowledge),seen=new Set();
 while(todo.length){const p=todo.pop();if(p===ancestor)return true;if(!seen.has(p)){seen.add(p);todo.push(...disclosedParents(s,p,knowledge));}}
 return false;
}
// A historical social caregiver is not a biological parent or a house
// membership. The historical relationship must have begun during childhood.
function validCaregiver(s,inputs,child,guardian,r){
 const life=id=>s.lifecycles?.[id]??(inputs.lifecycles?.[id]&&{...inputs.lifecycles[id],registeredAt:s.time});
 const c=life(child),p=life(guardian),b=s.actors[guardian]?.living,body=s.actors[child]?.living;
 if(!id(guardian)||guardian===child||body?.origin!=='mortal'||b?.origin!=='mortal'||!c||!p||!only(r,['kind','fact','sinceAge'])||!['guardian','adoptive-parent','step-parent'].includes(r.kind)||s.world?.facts[r.fact]?.kind!=='fact'||s.world.facts[r.fact].discovery!=='narrative'||!uint(r.sinceAge)||r.sinceAge>=racialAdultYears(body,s)||!uint(c.ageSeconds)||!uint(c.registeredAt)||!uint(p.ageSeconds)||!uint(p.registeredAt))return false;
 const since=BigInt(c.registeredAt)-BigInt(c.ageSeconds)+BigInt(r.sinceAge)*31536000n;
 return since<BigInt(s.time)&&since-(BigInt(p.registeredAt)-BigInt(p.ageSeconds))>=BigInt(racialAdultYears(b,s))*31536000n&&(!p.death||BigInt(p.death.time)>=since)&&(!c.death||BigInt(c.death.time)>=since);
}
const caregiverKnown=(s,child,guardian,knowledge)=>{const r=s.kinship?.[child]?.caregivers?.[guardian];return !!r&&knowledge.includes(r.fact);};
export function validateFamilies(s,inputs={}){
 const f=s.families,k=s.kinship;
 if(f!==undefined&&!rec(f)||k!==undefined&&!rec(k))throw Error('invalid family registry');
 const organisations=new Set();
 for(const [key,v] of Object.entries(f??{})){
  if(!id(key)||!own(s.world?.entities,key)||!only(v,['law','organisation','succession','marriage'])||!Array.isArray(v.law))throw Error('invalid family');
  const traits=new Set();for(const r of v.law){if(!only(r,['constitution','lineage','nativeLaw','parentExpression','transmission','chance'])||!label(r.constitution)||!label(r.lineage)||!label(r.nativeLaw)||!['any','expressed'].includes(r.parentExpression)||!(r.transmission==='certain'&&r.chance===undefined||r.transmission==='chance'&&uint(r.chance)&&r.chance>=1&&r.chance<=9999)||traits.has(r.constitution))throw Error('invalid hereditary law');traits.add(r.constitution);}
  if(v.organisation!==undefined){if(!own(s.organisations,v.organisation)||organisations.has(v.organisation))throw Error('invalid family institution');organisations.add(v.organisation);}
  if(v.marriage!==undefined){const m=v.marriage;if(!only(m,['fact','location','fee'])||s.world?.facts[m.fact]?.entityId!==key||s.world.facts[m.fact].kind!=='fact'||!own(s.world.entities,m.location)||!uint(m.fee)||m.fee>1000000||m.fee>0&&(!v.organisation||!own(s.economy?.balances,v.organisation)))throw Error('invalid marriage custom');}
  if(v.succession!==undefined){const p=v.succession;if(!v.organisation||!only(p,['legitimacy','descendantOf','vacancy'])||p.legitimacy!==undefined&&!list(p.legitimacy,label)||p.descendantOf!==undefined&&!actor(s,p.descendantOf)||p.vacancy!==undefined&&(p.vacancy!=='seniority'||!actor(s,p.descendantOf)))throw Error('invalid family succession');}
 }
 for(const [a,v] of Object.entries(k??{})){
  if(!actor(s,a)||!only(v,['houses','parents','birthOrder','legitimacy','fact','revision','breedingConsents','parentFacts','caregivers'])||!list(v.houses,h=>own(f,h))||!list(v.parents,p=>actor(s,p)&&p!==a&&own(k,p))||!uint(v.birthOrder)||v.birthOrder===0||!label(v.legitimacy)||!known(s,v.fact)||s.world.facts[v.fact].kind!=='fact'||!uint(v.revision)||v.revision>s.revision)throw Error('invalid kinship');
  if(v.parentFacts!==undefined&&(!rec(v.parentFacts)||!Object.keys(v.parentFacts).length||s.actors[a].living.origin!=='mortal'||Object.entries(v.parentFacts).some(([p,f])=>!v.parents.includes(p)||s.world.facts[f]?.kind!=='fact'||s.world.facts[f]?.discovery!=='narrative')))throw Error('invalid historical parentage facts');
  if(v.caregivers!==undefined&&(!rec(v.caregivers)||!Object.keys(v.caregivers).length||Object.keys(v.caregivers).length>4||Object.entries(v.caregivers).some(([p,r])=>v.parents.includes(p)||!validCaregiver(s,inputs,a,p,r))))throw Error('invalid historical caregiver');
  if(ancestry(s,a,a))throw Error('cyclic genealogy');
  if(own(v,'breedingConsents')&&(!s.actors[a].wildlife||!list(v.breedingConsents)||v.breedingConsents.length!==2||v.parents.length!==2||!managedBirthReceipts(s,a,v)))throw Error('invalid managed wildlife birth');
 }
 for(const t of Object.values(s.targets))if(own(t,'kinshipAccess')){const r=t.kinshipAccess;if(!only(r,['family'])||!own(f,r.family))throw Error('invalid kinship access');}
}
// Existing actors may receive additive biographical records, never new power or
// assets through registration. New NPCs inherit only explicitly configured laws.
export function registerFamilies(s,inputs){
 if(!own(inputs,'families')&&!own(inputs,'kinship')&&!own(inputs,'kinshipParents')&&!own(inputs,'kinshipCaregivers'))return [];
 const f=s.families??={},k=s.kinship??={},wildlifeBirths=[];
 for(const [key,v] of Object.entries(inputs.families??{})){if(!id(key)||own(f,key)||!own(inputs.entities,key))throw Error('invalid new family');f[key]=structuredClone(v);}
 for(const [a,v] of Object.entries(inputs.kinship??{})){if(!actor(s,a)||own(k,a)||!rec(v)||own(v,'revision')||own(v,'parentFacts')||own(v,'caregivers'))throw Error('invalid new kinship');k[a]={...structuredClone(v),revision:s.revision};}
 // Explicit additive parentage only. Existing lineage, birth order, legitimacy,
 // membership, power and resolved births are not editable through this input.
 for(const [child,parents] of Object.entries(inputs.kinshipParents??{})){
  const v=k[child];
  if(!v||own(inputs.kinship,child)||own(inputs.actors,child)||s.actors[child]?.living?.origin!=='mortal'||s.populationOrigins?.[child]?.kind==='birth'||!rec(parents)||!Object.keys(parents).length||v.parents.length+Object.keys(parents).length>2)throw Error('invalid historical parentage');
  for(const [parent,fact] of Object.entries(parents)){
   if(!id(parent)||!k[parent]||v.parents.includes(parent)||!id(fact)||s.world.facts[fact]?.kind!=='fact'||s.world.facts[fact]?.discovery!=='narrative'||!historicalParentAllowed(s,inputs,child,parent))throw Error('invalid historical parent');
   v.parents.push(parent);(v.parentFacts??={})[parent]=fact;
  }
 }
 // Historical records only. Do not infer new consent, adoption proceedings,
 // marriage, entitlement, or retrospective inheritance from this operation.
 for(const [child,entries] of Object.entries(inputs.kinshipCaregivers??{})){
  const v=k[child];if(!v||!rec(entries)||!Object.keys(entries).length)throw Error('invalid historical caregiver');
  for(const [guardian,r] of Object.entries(entries)){
   if(own(v.caregivers,guardian)||v.parents.includes(guardian)||!validCaregiver(s,inputs,child,guardian,r))throw Error('invalid historical caregiver');
   (v.caregivers??={})[guardian]=structuredClone(r);
  }
 }
 validateFamilies(s,inputs);
 // A newly embodied wildlife birth uses this genealogy and the existing
 // encounter population. It cannot inherit an already acquired form.
 for(const a of Object.keys(inputs.kinship??{}))if(own(inputs.actors,a)&&s.actors[a].wildlife&&k[a].parents.length){const birth=transmitWildlifeBirth(s,a,k[a],inputs);if(birth)wildlifeBirths.push(birth);}
 // Parent-first ordering also permits several new generations in one atomic batch.
 transmitNewDescendants(s,Object.keys(inputs.kinship??{}).filter(a=>own(inputs.actors,a)));
 return wildlifeBirths;
}
// Managed nursery permission is recorded in the existing action journal and
// consumed by an actual genealogy entry, not by a parallel breeding ledger.
function managedBirthReceipts(s,a,k){
 const records=k.breedingConsents?.map(id=>{const r=s.history?.[id]?.result;return r?.success===true&&r.social?.outcome==='accepted'?r.social.beastBreeding:null;});
 if(records?.length!==2||records.some(x=>!x)||!k.parents.every(p=>records.some(x=>x.parent===p&&k.parents.includes(x.partner)&&x.partner!==p))||records[0].trainer!==records[1].trainer||records[0].nursery!==records[1].nursery||records[0].species!==s.actors[a].wildlife.species||records[1].species!==records[0].species||Math.abs(records[0].at-records[1].at)>3600)return null;
 return records;
}
export function managedBreedingReady(s,parent,partner,law){
 const a=s.actors[parent],b=s.actors[partner],l=s.lifecycles?.[parent],m=s.lifecycles?.[partner];
 if(parent===partner||!a?.wildlife||!b?.wildlife||!l||!m||l.death||m.death||!s.kinship?.[parent]||!s.kinship?.[partner]||a.wildlife.species!==b.wildlife.species||a.wildlife.region!==b.wildlife.region||a.location!==law.nursery||b.location!==law.nursery||l.ageSeconds+s.time-l.registeredAt<law.minimumAge||m.ageSeconds+s.time-m.registeredAt<law.minimumAge||a.living.health.hp*4<a.living.health.maxHp*3||b.living.health.hp*4<b.living.health.maxHp*3||ancestry(s,parent,partner)||ancestry(s,partner,parent)||s.kinship[parent].parents.some(p=>s.kinship[partner].parents.includes(p)))return false;
 return !Object.entries(s.kinship).some(([id,k])=>k.breedingConsents&&k.parents.some(p=>p===parent||p===partner)&&s.lifecycles?.[id]&&s.time-s.lifecycles[id].registeredAt<law.recovery);
}
// Same campaign RNG and rejection sampling as mortal hereditary transmission.
function hereditaryRoll(s){let x;do{s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;x=s.rng;}while(x>=4294960000);return x%10000;}
function transmitWildlifeBirth(s,a,k,inputs){
 const child=s.actors[a],w=child.wildlife,b=s.biospheres?.[w.region];
 if(k.houses.length||k.parents.length>2||inputs.lifecycles?.[a]?.ageSeconds!==0||own(w,'heritage')||child.living.origin!=='wildlife'||!b||!b.populations?.[w.species])throw Error('invalid wildlife birth');
 const parents=k.parents.map(id=>({id,actor:s.actors[id],life:s.lifecycles?.[id]}));
 if(parents.some(({id,actor,life})=>own(inputs.actors,id)||!life||life.death||life.ageSeconds+s.time-life.registeredAt<=0||!actor.living.health.hp||actor.living.origin!=='wildlife'||actor.wildlife?.species!==w.species||actor.wildlife.region!==w.region||actor.location!==child.location))throw Error('invalid wildlife birth parents');
 // Non-biological manifestations are not given ordinary reproductive laws.
 if(['undead','elemental','spirit-beast'].includes(s.wildSpecies?.[w.species]?.family))throw Error('wildlife birth requires a biological species');
 const law=s.wildSpecies?.[w.species]?.breeding;
 if(law){
  const records=managedBirthReceipts(s,a,k);
  if(k.parents.length!==2||!records||child.location!==law.nursery||records.some(r=>r.nursery!==law.nursery)||!managedBreedingReady(s,...k.parents,law)||s.time-Math.max(...records.map(r=>r.at))<law.gestation||Object.entries(s.kinship).some(([id,v])=>id!==a&&v.breedingConsents?.some(x=>k.breedingConsents.includes(x))))throw Error('invalid managed wildlife birth');
 }else if(own(k,'breedingConsents'))throw Error('invalid managed wildlife birth');
 const candidates=[...new Set(parents.map(({actor})=>actor.wildlife.heritage).filter(Boolean))].sort();
 if(candidates.length){
  // Provisional family-level 50% chance, once even for two matching parents.
  const roll=hereditaryRoll(s);
  if(roll<5000){
   const key=candidates[Math.floor(roll*candidates.length/5000)],h=heritageDefinition(key,s);
   if(!h||h.species!==w.species||!w.anatomy.includes(h.ability.part))throw Error('incompatible wildlife birth heritage');
   w.heritage=key;if(h.aptitude)w.potential=h.aptitude;
  }
 }
 // Ordinary biological aptitude is inherited as one coherent species-bound
 // profile, not independently rolled branches. Exceptional heritage takes
 // precedence. Historical standalone specimens retain their authored group;
 // a recorded birth with known parental groups cannot select a better one
 // simply by supplying a different newborn profile in the registration.
 if(!w.heritage){
  const groups=[...new Set(parents.map(({actor})=>actor.wildlife.potential).filter(Boolean))].sort();
  if(groups.length)w.potential=groups.length===1?groups[0]:groups[Math.floor(hereditaryRoll(s)*groups.length/10000)];
 }
 // An ordinary recorded birth embodies an already abstracted animal. A
 // consent-backed managed birth actually adds one new individual, once.
 if(law){if(Object.values(b.populations).reduce((sum,n)=>sum+n,0)>=b.capacity)throw Error('wildlife birth capacity');b.populations[w.species]++;return {actor:a,region:w.region,species:w.species,populationDelta:1};}
}
// Shared hereditary resolution; the fresh-campaign constructor also uses this
// before exposing the initial player. No runtime request can invoke it directly.
export function transmitNewDescendants(s,actors){
 const f=s.families,k=s.kinship;
 const pending=new Set(actors);
 while(pending.size){let advanced=false;for(const a of [...pending]){
  const v=k[a];if(v.parents.some(p=>pending.has(p)))continue;
  const l=s.actors[a].living,grants=new Map(),governed=new Set();
  if(v.parents.length)for(const h of v.houses)for(const r of f[h].law)governed.add(r.constitution);
  for(const p of v.parents)for(const h of houses(s,p))for(const r of f[h].law){
   governed.add(r.constitution);
   const c=s.actors[p].living.development?.constitutions.find(c=>c.id===r.constitution&&c.origin==='inherited'&&c.lineage===r.lineage&&c.nativeLaw===r.nativeLaw&&(r.parentExpression==='any'||c.expression==='expressed'));
   if(c){const grant={id:r.constitution,nativeLaw:r.nativeLaw,origin:'inherited',lineage:r.lineage,expression:'dormant'};const candidate={grant,chance:r.transmission==='certain'?10000:r.chance};if(grants.has(grant.id)&&JSON.stringify(grants.get(grant.id))!==JSON.stringify(candidate))throw Error('conflicting hereditary laws');grants.set(grant.id,candidate);}
  }
  if(l.development?.constitutions.some(c=>governed.has(c.id)))throw Error('governed trait must be transmitted by law');
  for(const [,{grant:c,chance}] of [...grants].sort(([a],[b])=>a<b?-1:a>b?1:0)){if(chance<10000&&hereditaryRoll(s)>=chance)continue;const d=l.development??={ancestry:{lineages:[]},constitutions:[],potential:[]};if(!d.ancestry.lineages.includes(c.lineage))d.ancestry.lineages.push(c.lineage);d.constitutions.push(c);}
  pending.delete(a);advanced=true;
 }if(!advanced)throw Error('cyclic genealogy');}
}
export function prepareKinship(s,t,a){return t.kinshipAccess&&!houses(s,a).includes(t.kinshipAccess.family)?{reason:'family-access'}:null;}
// New house recognition is a legal affiliation, distinct from birth.
 // Only independently recorded descent and the house's succession law
 // establish eligibility; no power is inherited by joining an institution.
export function houseDescentEligible(s,house,a){
 const p=s.families?.[house]?.succession,k=s.kinship?.[a];
 return !!p?.descendantOf&&!!k&&(!p.legitimacy||p.legitimacy.includes(k.legitimacy))&&(a===p.descendantOf||ancestry(s,a,p.descendantOf));
}
export function familyEligible(s,org,a){
 const entry=Object.entries(s.families??{}).find(([,f])=>f.organisation===org&&f.succession!==undefined);
 if(!entry)return true;
 const [family,f]=entry,k=s.kinship?.[a],p=f.succession;
 return !!k&&k.houses.includes(family)&&(!p.legitimacy||p.legitimacy.includes(k.legitimacy))&&(!p.descendantOf||ancestry(s,a,p.descendantOf)||s.world.entities[org]?.kind==='noble-house'&&a===p.descendantOf);
}
// Seniority is a particular authored house law, not a universal rule.
 // Prefer the closest generation to the named ancestor, then birth order.
 // Ties remain disputed rather than silently selecting by actor ID.
export function familyVacancyOrder(s,org,eligible){
 const entry=Object.entries(s.families??{}).find(([,f])=>f.organisation===org&&f.succession?.vacancy==='seniority');
 if(!entry)return null;
 const ancestor=entry[1].succession.descendantOf;
 function distance(a){
  let generation=0,front=[a],seen=new Set();
  while(front.length){if(front.includes(ancestor))return generation;
   const next=[];for(const k of front)if(!seen.has(k)){seen.add(k);next.push(...(s.kinship?.[k]?.parents??[]));}front=next;generation++;
  }
  return Infinity;
 }
 const candidates=eligible.filter(a=>familyEligible(s,org,a)).map(a=>({a,generation:distance(a),birthOrder:s.kinship[a].birthOrder})).sort((a,b)=>a.generation-b.generation||a.birthOrder-b.birthOrder);
 const [first,second]=candidates;
 return first&&(!second||first.generation!==second.generation||first.birthOrder!==second.birthOrder)?first.a:null;
}
// Voluntary household and friendship bonds are established by the existing
// committed interaction receipts. They do not alter genealogy or house law.
function bondRecords(s){return Object.values(s.history??{}).flatMap(h=>h.result.success===true&&h.result.social?.bond?[h.result.social.bond]:[]);}
const pairMatches=(x,a,b)=>x.parties.includes(a)&&x.parties.includes(b);
const parentRecords=s=>Object.values(s.history??{}).flatMap(h=>h.result.success===true&&h.result.social?.familyPlan?[h.result.social.familyPlan]:[]);
export function personalBonds(s,a){
 // Index only for this query. Preserve journal ordering and the first
 // recorded marriage; never persist a second authoritative relationship state.
 const records=[],closed=new Set(),separated=new Set(),marriages=new Map();
 for(const h of Object.values(s.history??{})){
  if(h.result.success!==true)continue;
  const x=h.result.social?.bond,m=h.result.social?.marriage;
  if(m&&!marriages.has(m.household))marriages.set(m.household,m);
  if(!x)continue;
  if(['separated','cancelled','confirmed'].includes(x.kind))closed.add(x.id);
  if(x.kind==='separated')separated.add(x.id);
  if(['friendship','proposed','confirmed'].includes(x.kind)&&x.parties.includes(a))records.push(x);
 }
 return records.filter(x=>!separated.has(x.id)&&(x.kind!=='proposed'||!closed.has(x.id))).map(x=>{
  const partner=x.parties.find(k=>k!==a),death=s.lifecycles?.[partner]?.death||s.lifecycles?.[a]?.death;
  const marriage=x.kind==='confirmed'?marriages.get(x.id):null;
  return {...x,parties:[...x.parties],partner,...(marriage?{marriage:{...marriage}}:{}),status:death?'bereaved':x.kind==='proposed'?(s.time>x.until?'expired':'proposed'):'active'};
 });
}
const alive=(s,a)=>!!s.actors[a]?.living?.health.hp&&!s.lifecycles?.[a]?.death;
const adult=(s,a)=>{
 const l=s.lifecycles?.[a],body=s.actors[a]?.living;
 return !!l&&body?.origin==='mortal'&&alive(s,a)&&BigInt(l.ageSeconds)+BigInt(s.time-l.registeredAt)>=BigInt(racialAdultYears(body,s))*31536000n;
};
const related=(s,a,b)=>ancestry(s,a,b)||ancestry(s,b,a)||own(s.kinship?.[a]?.caregivers,b)||own(s.kinship?.[b]?.caregivers,a)||(s.kinship?.[a]?.parents??[]).some(p=>(s.kinship?.[b]?.parents??[]).includes(p));
// Parentage persists independently of the parents' current relationship.
export function familyDependents(s,a){
 return Object.entries(s.kinship??{}).flatMap(([child,k])=>{
  const l=s.lifecycles?.[child],body=s.actors[child]?.living;
  const knowledge=s.actors[a].knowledge,biological=disclosedParents(s,child,knowledge).includes(a)&&knowledge.includes(k.fact),social=caregiverKnown(s,child,a,knowledge);
  if(!biological&&!social||!l||body?.origin!=='mortal'||l.death)return [];
  const age=BigInt(l.ageSeconds)+BigInt(s.time-l.registeredAt);
  if(age>=BigInt(racialAdultYears(body,s))*31536000n)return [];
  const targetId=Object.keys(s.targets).find(id=>{const t=s.targets[id];return t.social?.kind==='greet'&&t.social.npc===child&&!t.secret&&!t.opportunity&&t.location===s.actors[child].location;});
  return [{child,name:body.name,fact:biological?k.fact:k.caregivers[a].fact,...(social?{relationship:k.caregivers[a].kind}:{}),...(targetId&&s.actors[a].location===s.actors[child].location?{supportTarget:targetId}:{})}];
 });
}
function childSupport(s,a,child,amount){
 if(!familyDependents(s,a).some(x=>x.child===child)||!alive(s,a)||s.actors[a].location!==s.actors[child].location)return {reason:'family-dependent'};
 const b=s.economy?.balances,reserve=s.actors[a].agency?.livelihood?.coinReserve??0;
 if(!uint(amount)||!amount||amount>1000||!own(b,a)||!own(b,child)||b[a]-amount<reserve||!Number.isSafeInteger(b[child]+amount))return {reason:'family-support-funds'};
 return {from:a,to:child,amount,dependent:true};
}
// Direct provision is a unilateral gift of the parent's own money,
 // not a negotiation with a minor or permission from the other parent.
export function prepareDirectChildSupport(s,q,t){
 const p=q.inputs,a=q.actorId;
 if(p?.purpose!=='support-child'||t.social?.kind!=='greet'||t.social.npc!==p.child)return null;
 const support=childSupport(s,a,p.child,p.amount);if(support.reason)return support;
 return {npcId:p.child,outcome:'accepted',support,directProvision:true,window:0,action:{cost:0,seconds:t.social.seconds,dc:0}};
}
export function householdPartners(s,a,b){return personalBonds(s,a).some(x=>x.partner===b&&x.kind==='confirmed'&&x.status==='active');}
const activeHousehold=(s,a)=>personalBonds(s,a).some(x=>x.kind==='confirmed'&&x.status==='active');
// A family plan permits the recording of one actual birth, not conception,
 // pregnancy simulation or an automatic newborn. The population owner still
 // applies age, descent, genealogy, chronology and native hereditary law.
export function familyPlans(s,a){
 const records=parentRecords(s),revoked=new Set(records.filter(x=>x.kind==='withdrawn').map(x=>x.id)),used=new Set(Object.values(s.populationOrigins??{}).map(x=>x.plan).filter(Boolean));
 return records.filter(x=>x.kind==='agreed'&&x.parties.includes(a)).map(x=>({...x,status:used.has(x.id)?'recorded':revoked.has(x.id)||!personalBonds(s,x.parties[0]).some(b=>b.id===x.household&&b.kind==='confirmed'&&b.status==='active'&&b.partner===x.parties[1])?'withdrawn':'agreed'}));
}
export function birthPlanAllowed(s,parents,house,plan){
 const established=parents.length===2&&bondRecords(s).some(x=>x.kind==='confirmed'&&pairMatches(x,...parents));
 if(plan===undefined)return !established;
 if(parents.length!==2||!id(plan))return false;
 return familyPlans(s,parents[0]).some(x=>x.id===plan&&x.status==='agreed'&&x.house===house&&pairMatches(x,...parents));
}
export function prepareFamilyDialogue(s,q,b,disposition,seconds){
 const p=q.inputs,a=q.actorId,n=s.actors[b].agency,person=n.personality,rel=n.relationships[a]??{};
 if(!['offer-friendship','propose-household','confirm-household','cancel-household','leave-household','end-friendship','marry','plan-family','withdraw-family-plan','support-child'].includes(p.purpose))return null;
 const reply=(outcome,text,bond)=>({outcome,dialogue:{speaker:a,npc:b,utterance:p.utterance,purpose:p.purpose,reply:text},...(bond?{bond}:{})});
 if(p.purpose==='support-child'){
  if(!s.kinship?.[p.child]?.parents.includes(b)||!s.actors[b].knowledge.includes(s.kinship[p.child].fact))return {reason:'family-dependent'};
  const support=childSupport(s,a,p.child,p.amount);if(support.reason)return support;
  return {...reply('accepted','That contribution is for our child.'),support};
 }
 const current=personalBonds(s,a).filter(x=>x.partner===b),friend=current.find(x=>x.kind==='friendship'&&x.status==='active');
 const household=current.find(x=>x.kind==='confirmed'&&x.status==='active');
 if(['marry','plan-family','withdraw-family-plan'].includes(p.purpose)){
  const plans=familyPlans(s,a).filter(x=>x.parties.includes(b)&&x.status==='agreed');
  if(p.purpose==='withdraw-family-plan'){
   const l=plans.find(x=>x.id===p.plan);if(!l)return {reason:'family-plan-unavailable'};
   const {status,...record}=l;return {...reply('withdrawn','I understand. We will not proceed with that plan.'),familyPlan:{...record,kind:'withdrawn'}};
  }
  if(!household||!adult(s,a)||!adult(s,b)||related(s,a,b))return {reason:'household-capability'};
  const family=s.families?.[p.house];
  if(!family||![a,b].some(x=>houses(s,x).includes(p.house)))return {reason:'family-custom'};
  if(p.purpose==='marry'){
   const m=family.marriage;
   if(!m||household.marriage||s.actors[a].location!==m.location||![a,b].every(x=>s.actors[x].knowledge.includes(m.fact)))return {reason:'family-custom'};
   if(!(p.npcDecision??(disposition>=45+Math.floor(person.caution/5)&&person.compassion+person.sociability>=90)))return reply('declined','I am not willing to make those vows.');
   const payer=s.economy?.balances?.[a],recipient=s.economy?.balances?.[family.organisation];
   if(m.fee&&(!uint(payer)||payer<m.fee||!uint(recipient)||!Number.isSafeInteger(recipient+m.fee)||family.organisation===a))return {reason:'marriage-funds'};
   return {...reply('accepted','I freely agree to these vows.'),marriage:{household:household.id,house:p.house,parties:[a,b],revision:s.revision+1,fee:m.fee,...(m.fee?{payer:a,recipient:family.organisation}:{})}};
  }
  if(!s.kinship?.[a]||!s.kinship?.[b]||![a,b].every(x=>s.actors[x].knowledge.includes(s.kinship[x===a?b:a].fact)))return {reason:'family-plan-capability'};
  if(plans.length)return {reason:'family-plan-unavailable'};
  if(!(p.npcDecision??(disposition>=45+Math.floor(person.caution/5)&&person.compassion+person.diligence>=100)))return reply('declined','I am not ready to make that family commitment.');
  return {...reply('accepted','I agree to plan a family together. We can reconsider before a birth is recorded.'),familyPlan:{kind:'agreed',id:q.requestId,house:p.house,household:household.id,parties:[a,b],revision:s.revision+1}};
 }
 const ready=()=>adult(s,a)&&adult(s,b)&&!related(s,a,b)&&!activeHousehold(s,a)&&!activeHousehold(s,b);
 const willing=()=>p.npcDecision??(disposition>=45+Math.floor(person.caution/5)&&person.compassion+person.sociability>=90&&(rel.respect??0)>=10&&!!friend);
 if(p.purpose==='offer-friendship'){
  if(friend)return {reason:'bond-unavailable'};
  // A genuine prior interaction, not a repeated greeting counter.
  const familiar=n.memory.some(m=>m.actorId===a&&['shared','treated','fulfilled-promise','repaid'].includes(m.outcome));
  if(!(p.npcDecision??(familiar&&disposition>=20+Math.floor(person.caution/4))))return reply('declined','I am not ready to call us friends.');
  return reply('accepted','I would be glad to count you as a friend.',{kind:'friendship',id:q.requestId,parties:[a,b],revision:s.revision+1});
 }
 if(p.purpose==='end-friendship'||p.purpose==='leave-household'||p.purpose==='cancel-household'){
  const kind=p.purpose==='end-friendship'?'friendship':p.purpose==='leave-household'?'confirmed':'proposed',l=current.find(x=>x.id===p.bond&&x.kind===kind&&['active','proposed'].includes(x.status));
  if(!l)return {reason:'bond-unavailable'};
  return reply('withdrawn',kind==='proposed'?'I understand. We will leave it there.':'I understand your decision.',{kind:kind==='proposed'?'cancelled':'separated',id:l.id,parties:[...l.parties],revision:s.revision+1});
 }
 if(!ready())return {reason:'household-capability'};
 if(p.purpose==='propose-household'){
  if(current.some(x=>x.kind==='proposed'&&x.status==='proposed'))return {reason:'bond-unavailable'};
  if(!willing())return reply('declined','I am not ready to form a household together.');
  const until=s.time+seconds+7*86400;if(!Number.isSafeInteger(until))return {reason:'overflow'};
  return reply('offered','I am willing to consider a shared household. We should both confirm our decision.',{kind:'proposed',id:q.requestId,parties:[a,b],proposer:a,until,revision:s.revision+1});
 }
 const proposal=current.find(x=>x.kind==='proposed'&&x.id===p.bond&&x.proposer===a&&x.status==='proposed'&&s.time+seconds<=x.until);
 if(!proposal)return {reason:'bond-unavailable'};
 if(!willing())return reply('declined','I have reconsidered. I cannot agree to a household.',{kind:'cancelled',id:proposal.id,parties:[a,b],revision:s.revision+1});
 return reply('accepted','I agree. We can build a household together.',{kind:'confirmed',id:proposal.id,parties:[a,b],revision:s.revision+1});
}
// Independent NPCs can end their own existing bond without attributing
// any decision or words to a player. Existing routine still chooses the turn.
export function prepareOwnBondExit(s,q,t){
 const p=q.inputs,a=q.actorId;
 if(!['leave-household','withdraw-family-plan','support-child'].includes(p?.purpose)||t.social?.kind!=='greet'||t.social.npc!==a||!s.actors[a].agency)return null;
 if(p.purpose==='support-child'){
  const support=childSupport(s,a,p.child,p.amount);if(support.reason)return support;
  return {npcId:a,decisionActor:p.child,outcome:'accepted',support,dialogue:{speaker:a,npc:p.child,utterance:p.utterance,purpose:p.purpose},window:0,action:{cost:0,seconds:t.social.seconds,dc:0}};
 }
 if(p.purpose==='withdraw-family-plan'){
  const plan=familyPlans(s,a).find(x=>x.id===p.plan&&x.status==='agreed');
  if(!plan)return {reason:'family-plan-unavailable'};
  const partner=plan.parties.find(x=>x!==a),rel=s.actors[a].agency.relationships[partner]??{};
  if(p.npcDecision!==true&&(rel.trust??0)-(rel.resentment??0)>=30)return {reason:'bond-willingness'};
  const {status,...record}=plan;
  return {npcId:a,decisionActor:partner,outcome:'withdrawn',familyPlan:{...record,kind:'withdrawn'},dialogue:{speaker:a,npc:partner,utterance:p.utterance,purpose:p.purpose},window:0,action:{cost:0,seconds:t.social.seconds,dc:0}};
 }
 const l=personalBonds(s,a).find(x=>x.id===p.bond&&x.kind==='confirmed'&&x.status==='active');
 if(!l)return {reason:'bond-unavailable'};
 const n=s.actors[a].agency,rel=n.relationships[l.partner]??{};
 if(p.npcDecision!==true&&(rel.trust??0)-(rel.resentment??0)>=-20)return {reason:'bond-willingness'};
 return {npcId:a,decisionActor:l.partner,outcome:'withdrawn',bond:{kind:'separated',id:l.id,parties:[...l.parties],revision:s.revision+1},dialogue:{speaker:a,npc:l.partner,utterance:p.utterance,purpose:p.purpose},window:0,action:{cost:0,seconds:t.social.seconds,dc:0}};
}
export function familyBondGoals(s,a){
 const n=s.actors[a]?.agency;if(!n)return [];
 const targetId=Object.keys(s.targets).find(k=>{const t=s.targets[k];return t.social?.kind==='greet'&&t.social.npc===a&&!t.secret&&!t.opportunity;});
 if(!targetId)return [];
 // A willing parent may establish a small initial provision once per child.
 // Further gifts remain voluntary; no repeated compulsory upkeep tax.
 const support=n.personality.compassion+n.personality.diligence>=130?familyDependents(s,a).flatMap(l=>{
  if(Object.values(s.history).some(h=>h.result.social?.support?.dependent&&h.result.social.support.from===a&&h.result.social.support.to===l.child))return [];
  const amount=Math.min(5,Math.floor(((s.economy?.balances?.[a]??0)-(n.livelihood?.coinReserve??0))/4));
  if(childSupport(s,a,l.child,amount).reason)return [];
  return [{id:'provide-'+l.child,source:'social-obligation',intent:'interact',targetId,inputs:{purpose:'support-child',child:l.child,amount,utterance:'I am setting aside some provision for my child.'},motive:'aid',priority:88,repeat:false,done:false}];
 }):[];
 const withdrawal=familyPlans(s,a).flatMap(l=>{
  const other=l.parties.find(x=>x!==a),rel=n.relationships[other]??{};
  if(l.status!=='agreed'||(rel.trust??0)-(rel.resentment??0)>=30)return [];
  return [{id:'withdraw-plan-'+l.id,source:'social-obligation',intent:'interact',targetId,inputs:{purpose:'withdraw-family-plan',plan:l.id,utterance:'I have reconsidered our family plans.'},motive:'survival',priority:94,repeat:false,done:false}];
 });
 return [...personalBonds(s,a).flatMap(l=>{
  const rel=n.relationships[l.partner]??{};
  if(l.kind!=='confirmed'||l.status!=='active'||(rel.trust??0)-(rel.resentment??0)>=-20)return [];
  return [{id:'leave-'+l.id,source:'social-obligation',intent:'interact',targetId,inputs:{purpose:'leave-household',bond:l.id,utterance:'I have decided to leave our household.'},motive:'survival',priority:95,repeat:false,done:false}];
 }),...withdrawal,...support];
}
// The GM sees the genealogy; an actor sees only biographical facts they know.
// Neither projection discloses hidden constitutions through kinship.
export function familyView(s,a){
 const bonds=personalBonds(s,a).map(x=>({...x,name:s.actors[x.partner].living.name})),plans=familyPlans(s,a);
 const dependents=familyDependents(s,a);
 const social={...(bonds.length?{personalBonds:bonds}:{}),...(plans.length?{familyPlans:plans}:{}),...(dependents.length?{familyDependents:dependents}:{})};
 if(!s.kinship)return social;
 const knowledge=s.actors[a].knowledge,visible=(x)=>!!s.kinship[x]&&knowledge.includes(s.kinship[x].fact);
 const ownRecord=visible(a)?s.kinship[a]:null;
 const families=ownRecord?ownRecord.houses.map(id=>({id,name:s.world.entities[id].name})):[];
 const ancestorSet=id=>{
  const found=new Set(),queue=disclosedParents(s,id,knowledge).filter(visible);
  while(queue.length){const p=queue.pop();if(found.has(p))continue;found.add(p);queue.push(...disclosedParents(s,p,knowledge).filter(visible));}
  return found;
 };
 const ancestryA=ownRecord?ancestorSet(a):new Set();
 const relatives=ownRecord?Object.entries(s.kinship).filter(([x,k])=>x!==a&&visible(x)&&(k.houses.some(h=>ownRecord.houses.includes(h))||disclosedAncestry(s,a,x,knowledge)||disclosedAncestry(s,x,a,knowledge)||[...ancestorSet(x)].some(p=>ancestryA.has(p)))).map(([id,k])=>({id,name:s.actors[id].living.name,parents:disclosedParents(s,id,knowledge).filter(visible),birthOrder:k.birthOrder,legitimacy:k.legitimacy})):[];
 const socialParents=Object.entries(s.kinship[a]?.caregivers??{}).filter(([,r])=>knowledge.includes(r.fact)).map(([id,r])=>({id,name:s.actors[id].living.name,...r}));
 const socialChildren=Object.entries(s.kinship).filter(([id])=>caregiverKnown(s,id,a,knowledge)).map(([id,k])=>({id,name:s.actors[id].living.name,...k.caregivers[a]}));
 return {families,relatives,...social,...(socialParents.length?{socialParents}:{}),...(socialChildren.length?{socialChildren}:{}),...(ownRecord?{kinship:{parents:disclosedParents(s,a,knowledge).filter(visible),birthOrder:ownRecord.birthOrder,legitimacy:ownRecord.legitimacy}}:{})};
}
