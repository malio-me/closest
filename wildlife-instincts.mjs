import {territorialCombatRecipients} from './creature-territory.mjs';
// Opt-in animal survival policy. Uses shared time, health, population and
// action receipts; no additional turn clock, inventory or hidden healing.
import {scopeContains,untrackedPopulation,regionAt} from './world-scope.mjs';
import {partyAgreements,partyCanSupport,beastCompanionTruce} from './adventurer-contracts.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(x,ks)=>rec(x)&&Object.keys(x).every(k=>ks.includes(k));
const int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const live=(s,a)=>s.actors[a]?.living?.health.hp>0&&!s.lifecycles?.[a]?.death;
const kinds=['retreat','feed','rest','return'];
const ratio=h=>Number(BigInt(h.hp)*100n/BigInt(h.maxHp));
const hungry=(s,a,p)=>s.time-(s.actors[a].wildlife.meal?.at??0)>=p.mealInterval;
// The species' own established diet travels with the animal. A registered
// instinct retains its original diet; other species use their authored
// provision prey or an unambiguous existing regional diet.
export function provisionSpecies(s,a){
 const w=s.actors[a]?.wildlife;if(!w)return undefined;
 const native=w.instinct&&s.biospheres?.[regionAt(s,w.instinct.range)]?.diet?.[w.species]?.prey;
 const explicit=s.wildSpecies?.[w.species]?.provisionPrey;
 if(native||explicit)return native||explicit;
 const prey=[...new Set(Object.values(s.biospheres??{}).map(b=>b.diet?.[w.species]?.prey).filter(Boolean))];
 return prey.length===1?prey[0]:undefined;
}
const feedingInterval=w=>w.instinct?.mealInterval??21600;
export function prepareBeastProvision(s,a){
 const w=s.actors[a]?.wildlife,prey=provisionSpecies(s,a);
 if(!w||!prey)return {reason:'wildlife-diet'};
 if(w.meal&&s.time-w.meal.at<feedingInterval(w))return {reason:'wildlife-not-hungry'};
 return {prey,amount:w.instinct?.mealSize??1};
}
function validMeal(s,a,w){
 const m=w.meal,r=s.history?.[m?.receipt]?.result,x=r?.wildlifeMeal,p=w.instinct;
 if(!only(m,['receipt','at'])||!id(m.receipt)||!int(m.at,0,s.time)||r?.success!==true||x?.actor!==a||x.at!==m.at)return false;
 if(x.source==='provision'){
  const b=r.occupation?.beastTraining;
  return b?.actor===a&&b.feeding===true&&b.trainer===x.trainer&&b.material===x.item&&x.prey===provisionSpecies(s,a)&&x.consumed===(p?.mealSize??1)&&r.occupation.materials?.[x.item]===-x.consumed;
 }
 return !!p&&x.prey===s.biospheres?.[regionAt(s,p.range)]?.diet?.[w.species]?.prey&&x.consumed===p.mealSize;
}
function validTarget(s,a,p,kind){
 const t=s.targets[p[kind]],tag=t?.wildlifeInstinct;
 if(!id(p[kind])||!only(tag,['actor','kind'])||tag.actor!==a||tag.kind!==kind||!scopeContains(s,regionAt(s,p.range),t.location))return false;
 if(kind==='retreat'||kind==='return')return !!t.travel&&t.location===(kind==='retreat'?p.range:p.refuge)&&t.travel.to===(kind==='retreat'?p.refuge:p.range)&&!t.context&&!t.healthCare;
 if(kind==='rest')return t.location===p.refuge&&t.healthCare?.kind==='rest'&&t.healthCare.hp>0&&!t.context&&!t.travel;
 const c=t.context;
 return t.location===p.refuge&&c?.actorId===a&&c.uses===1&&c.dc===1&&c.cost===p.feedCost&&c.seconds===p.feedSeconds&&!c.successFacts.length&&!t.combat&&!t.physical&&!t.goods&&!t.travel&&!t.healthCare;
}
export function validateInstincts(s){
 for(const [a,x] of Object.entries(s.actors)){
  const w=x.wildlife;if(!w)continue;
  if(!own(w,'instinct')){if(own(w,'meal')&&!validMeal(s,a,w))throw Error('invalid wildlife meal receipt');continue;}
  const p=w.instinct,home=regionAt(s,p.range),d=s.biospheres?.[home]?.diet?.[w.species];
  if(!only(p,['range','refuge','retreat','return','feed','rest','mealInterval','mealSize','feedCost','feedSeconds','retreatBelow','returnAbove','warningSeconds'])||!id(p.range)||!id(p.refuge)||p.range===p.refuge||!home||!scopeContains(s,home,p.refuge)||!d||!int(p.mealInterval,600,86400)||!int(p.mealSize,1,10)||!int(p.feedCost,0,100)||!int(p.feedSeconds,60,3600)||!int(p.retreatBelow,1,75)||!int(p.returnAbove,p.retreatBelow+1,100)||!int(p.warningSeconds,0,3600)||!kinds.every(k=>validTarget(s,a,p,k)))throw Error('invalid wildlife instinct');
  if(own(w,'meal')&&!validMeal(s,a,w))throw Error('invalid wildlife meal receipt');
 }
 for(const [key,t] of Object.entries(s.targets))if(own(t,'wildlifeInstinct')){
  const z=t.wildlifeInstinct,p=s.actors[z?.actor]?.wildlife?.instinct;
  if(!only(z,['actor','kind'])||!kinds.includes(z.kind)||p?.[z.kind]!==key)throw Error('invalid wildlife instinct target');
 }
}
function provoked(s,a,b){return s.actors[a].agency.memory.some(m=>m.actorId===b&&['attacked-hit','attacked-miss'].includes(m.outcome));}
function recentArrival(s,b,loc){let at=-1;for(const h of Object.values(s.history))if(h.result.departure?.actorId===b&&h.result.movement?.to===loc)at=Math.max(at,h.result.departure.time);return at;}
export function prepareInstinct(s,q,t){
 const z=t.wildlifeInstinct,a=q.actorId,x=s.actors[a],p=x.wildlife?.instinct;
 if(z&&(!p||z.actor!==a||!live(s,a)))return {reason:'wildlife-owner'};
 const recipients=x.wildlife?territorialCombatRecipients(s,t):[],defence=recipients.length?wildlifeDefenceOpponents(s,a):[];
 if(recipients.some(who=>beastCompanionTruce(s,a,who)&&!defence.includes(who)))return {reason:'beast-companion-truce'};
 if(!p)return null;
 // Home feeding and refuge opportunities do not move with the animal.
 if(x.wildlife.region!==regionAt(s,p.range))return z?{reason:'wildlife-away-from-refuge'}:null;
 if(p.warningSeconds)for(const who of recipients){
  if(provoked(s,a,who)||defence.includes(who))continue;
  const at=recentArrival(s,who,t.location);
  if(t.location!==p.range||at<0||s.time-at<p.warningSeconds)return {reason:'wildlife-warning-period'};
 }
 if(!z)return null;
 const h=x.living.health,low=ratio(h)<=p.retreatBelow,needsFood=hungry(s,a,p),atRange=x.location===p.range,atRefuge=x.location===p.refuge;
 if(z.kind==='retreat')return q.intent==='move'&&atRange&&(low||needsFood)?null:{reason:'wildlife-retreat-unneeded'};
 if(z.kind==='return')return q.intent==='move'&&atRefuge&&ratio(h)>=p.returnAbove&&!needsFood?null:{reason:'wildlife-not-ready'};
 if(z.kind==='rest')return q.intent==='rest'&&atRefuge&&h.hp<h.maxHp?null:{reason:'wildlife-rest-unneeded'};
 const prey=s.biospheres[x.wildlife.region].diet[x.wildlife.species].prey;
 if(q.intent!=='attempt'||!atRefuge||!needsFood)return {reason:'wildlife-not-hungry'};
 if(untrackedPopulation(s,x.wildlife.region,prey)<p.mealSize)return {reason:'wildlife-prey-scarce'};
 return null;
}
export function applyInstinct(s,q,t,result){
 if(!result.success)return;
 const feed=result.occupation?.beastTraining;
 if(feed?.feeding===true){
  const a=feed.actor,w=s.actors[a].wildlife,consumed=-result.occupation.materials[feed.material];
  w.meal={receipt:q.requestId,at:s.time};
  result.wildlifeMeal={actor:a,prey:provisionSpecies(s,a),consumed,at:s.time,source:'provision',item:feed.material,trainer:q.actorId};
  return;
 }
 if(t.wildlifeInstinct?.kind!=='feed')return;
 const a=q.actorId,w=s.actors[a].wildlife,p=w.instinct,b=s.biospheres[w.region],prey=b.diet[w.species].prey;
 // Context planner proved availability; no other effect of this exclusive
 // action consumes that population before settlement.
 const count=b.populations[prey]-p.mealSize;if(count)b.populations[prey]=count;else delete b.populations[prey];
 w.meal={receipt:q.requestId,at:s.time};result.wildlifeMeal={actor:a,prey,consumed:p.mealSize,at:s.time};
}
export function instinctView(s,a){
 const w=s.actors[a]?.wildlife,p=w?.instinct;if(!p)return w?.meal?{wildlifeSurvival:{hungry:s.time-w.meal.at>=feedingInterval(w),lastMealAt:w.meal.at}}:{};
 return {wildlifeSurvival:{hungry:hungry(s,a,p),lastMealAt:w.meal?.at??0,inRefuge:s.actors[a].location===p.refuge,retreatBelow:p.retreatBelow,returnAbove:p.returnAbove}};
}

// Local kin or trusted social animals can witness attacks on one another.
// Membership is not inferred merely from a species label. No distant warning.
function bondedWildlife(s,a,b){
 const x=s.actors[a],y=s.actors[b],w=x?.wildlife;
 if(!w||!y?.wildlife||a===b||w.species!==y.wildlife.species||w.region!==y.wildlife.region||x.location!==y.location)return false;
 const social=s.wildSpecies?.[w.species]?.fieldProfile?.social;
 if(!['pack','herd','colony'].includes(social))return false;
 const ap=s.kinship?.[a]?.parents??[],bp=s.kinship?.[b]?.parents??[];
 return ap.includes(b)||bp.includes(a)||ap.some(p=>bp.includes(p))||(x.agency?.relationships[b]?.trust??0)>=20;
}
export function wildlifeWitnesses(s,defender,attacker){
 if(!s.actors[defender]?.wildlife)return [];
 return Object.keys(s.actors).filter(a=>a!==attacker&&live(s,a)&&bondedWildlife(s,a,defender)&&!s.actors[a].living.health.injuries.some(i=>i.blocks?.includes('perception')));
}
export function wildlifeDefenceOpponents(s,a){
 const x=s.actors[a];if(!x?.wildlife||!live(s,a))return [];
 const h=x.living.health,help=h.hp>=Math.ceil(h.maxHp/2)&&x.agency.personality.compassion>=30;
 const opponents=new Set();
 for(const m of x.agency.memory){
  if(s.time-m.time>90||!live(s,m.actorId)||s.actors[m.actorId].location!==x.location||m.actorId===a)continue;
  if(['attacked-hit','attacked-miss'].includes(m.outcome)){opponents.add(m.actorId);continue;}
  if(!help||!['wildlife-witness-hit','wildlife-witness-miss','party-witness-hit','party-witness-miss'].includes(m.outcome))continue;
  const t=s.targets[m.targetId],c=t?.combat;
  if(t?.location!==x.location||t.context?.actorId!==m.actorId||!c)continue;
  const victims=c.kind==='area'?c.opponents??[]:[c.opponent];
  const party=m.outcome.startsWith('party-');
  if(victims.some(b=>live(s,b)&&s.actors[b].location===x.location&&(party?partyAgreements(s,a).some(p=>p.companion===a&&p.leader===b&&p.revision<m.revision&&partyCanSupport(s,p.id)):bondedWildlife(s,a,b))))opponents.add(m.actorId);
 }
 return [...opponents];
}
