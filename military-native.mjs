import {contractedBattlefieldService} from './institutional-contracts.mjs';
import {opposingSides,militaryHostile,militaryEnemies,militaryAllied,isCurrentFront,currentFront} from './military-territory.mjs';
// Elyndra's native actions are the only power/resource owner. A battlefield
// application converts their already prepared output, never pays or rolls twice.
import {offensiveSystem,nativeOffense,martialStructureForce} from './combat-offense.mjs';
import {counterDefinition,prepareCounter,validCounter,counterAbsorption} from './combat-defense.mjs';
import {projectedMilitary} from './military-logistics.mjs';
import {civilianPressure,lethalOrdinaryContact} from './civilian-economy.mjs';
import {regionAt,damageHabitatCapacity,scopeContains} from './world-scope.mjs';
import {resistancePerPerson} from './military-balance.mjs';
import {completedCombat} from './combat-routine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),int=(x,min,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const kinds=['kinetic','magical','spiritual'],WINDOW=86400;
const only=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>keys.includes(k));
const synthetic=(t)=>({...t,combat:{kind:'guard',mode:'counter',against:t.combat.damageKind,scaling:t.combat.scaling}});
const compatible=(s,c,u)=>s.militaryCampaigns?.[c.campaign]?.sides.includes(u.org);
const localFront=(s,location)=>currentFront(s,location)?.[0];
const presentAt=(u,location)=>!!u&&u.location===location&&u.active>0&&!u.custody;
// A fortification is the existing territorial object, not its garrison.
// All physically present owner formations may provide their paid protection.
const guardingUnits=(s,f)=>Object.values(s.militaryUnits??{}).filter(u=>u.org===f.owner&&presentAt(u,f.location));
export function validBattlefield(s,t){
 const c=t.combat,w=s.militaryCampaigns?.[c.campaign],f=s.militaryFronts?.[c.front],u=s.militaryUnits?.[c.unit];
 if(!only(c,['kind','mode','campaign','front','unit','org','damageKind','scaling','damage','requires','repeatable','investment','fatal','independent','consent'])||!['disrupt','protect','empower','breach'].includes(c.mode)||!kinds.includes(c.damageKind)||!['native','patronage'].includes(c.scaling)||c.damage!==1||t.context.seconds<2)return false;
 if(own(c,'fatal')&&(c.fatal!==true||c.mode!=='disrupt'||c.scaling!=='native'))return false;
 const friendly=['protect','empower'].includes(c.mode);
 // A personal intervention is not an order on behalf of an institution.
 // Personal attacks need no institutional order. Voluntary friendly aid
 // requires an explicit, locally authored, time-limited invitation.
 if(own(c,'independent')){
  if(c.independent!==true||c.scaling!=='native'||own(c,'org')||t.affiliation)return false;
  // Independent unit actions may be local without a campaign or front.
  // A direct breach requires only the existing territorial fortification.
  if(own(c,'front')&&(!f||f.location!==t.location)||own(c,'campaign')&&(!w||!f||f.campaign!==c.campaign)||own(c,'unit')&&!u||c.mode==='breach'&&!f||c.mode!=='breach'&&!u)return false;
  if(own(c,'campaign')&&u&&!compatible(s,c,u))return false;
  if(friendly){
   const x=c.consent,fact=s.world?.facts?.[x?.fact];
   if(c.repeatable||!only(x,['fact','until'])||!int(x.until,1)||fact?.entityId!==u.org||fact.kind!=='fact'||fact.discovery!=='narrative'||!t.context.requiresKnowledge.includes(x.fact))return false;
  }else if(own(c,'consent'))return false;
 }else{
  if(own(c,'consent')||!w||!f||f.campaign!==c.campaign||f.location!==t.location||!u||!compatible(s,c,u))return false;
  if(!w.sides.includes(c.org)||friendly===opposingSides(w,u.org,c.org))return false;
  if(t.affiliation&&(!t.affiliation.objective||t.affiliation.id===c.org||!own(s.organisations,t.affiliation.id)))return false;
 }
 if(c.mode==='breach'&&(f?.terrain!=='fortified'||c.damageKind==='spiritual'))return false;
 return c.mode==='protect'?!!counterDefinition(synthetic(t)):!!offensiveSystem(t);
}
const fieldKey=mode=>mode==='protect'?'nativeWard':'nativeSupport';
// Preserve the existing record and append independently paid contributions.
// Named practitioners remain individual actors, never anonymous personnel.
function fieldRecords(u,key){
 const x=u[key];if(!x)return [];
 const {additional,...first}=x;return [first,...(additional??[])];
}
function writeFields(u,key,records){
 if(!records.length){delete u[key];return;}
 const [first,...additional]=records;u[key]={...first,...(additional.length?{additional}:{})};
}
const fieldActor=(s,x)=>s.targets[x.target]?.context?.actorId;
export function fieldEffects(s,u,mode,front){
 const records=fieldRecords(u,fieldKey(mode));if(!records.length)return [];
 const current=front??localFront(s,u.location),site=s.militaryFronts?.[current],status=s.militaryCampaigns?.[site?.campaign]?.status;
 if(front!==undefined&&(!site||site.location!==u.location||!isCurrentFront(s,front)))return [];
 const wartime=['planned','active'].includes(status);
 return records.filter(x=>{
  const t=s.targets[x.target];
  if(x.until<=s.time||t?.location!==u.location)return false;
  if(!own(x,'front'))return t?.combat?.independent===true;
  return x.front===current&&(wartime||status==='ended'&&mode==='protect'&&isCurrentFront(s,current)&&t?.combat?.independent===true);
 });
}
export function fieldEffect(s,u,mode,front){return fieldEffects(s,u,mode,front)[0]??null;}
export function validateNativeField(s,k,u){
 for(const [mode,key] of [['protect','nativeWard'],['empower','nativeSupport']]){
  if(!own(u,key))continue;
  const primary=u[key],actors=new Set(),receipts=new Set();
  if(!primary||own(primary,'additional')&&(!Array.isArray(primary.additional)||!primary.additional.length))throw Error('invalid native battlefield evidence');
  for(const x of fieldRecords(u,key)){
  const t=s.targets[x?.target],r=s.history?.[x?.receipt]?.result,c=r?.combat,a=t?.context?.actorId;
  if(!a||actors.has(a)||receipts.has(x.receipt))throw Error('invalid native battlefield evidence');
  actors.add(a);receipts.add(x.receipt);
  if(!only(x,['front','until','target','receipt','revision','power'])||!t||!validBattlefield(s,t)||t.combat.unit!==k||t.combat.mode!==mode||t.combat.front!==x.front||!completedCombat(t,true)||!int(x.revision,1,s.revision)||!int(x.until,1)||x.until-s.time>WINDOW||r?.revision!==x.revision||r?.success!==true||c?.kind!=='battlefield'||c.mode!==mode||c.unit!==k||c.front!==x.front||!!c.independent!==!!t.combat.independent||c.until!==x.until||c.targetId!==x.target||!x.power||!c.power||Object.keys(c.power).length!==Object.keys(x.power).length||Object.entries(x.power).some(([k,v])=>c.power[k]!==v))throw Error('invalid native battlefield evidence');
  if(mode==='protect'?!validCounter(synthetic(t),x.power):!only(x.power,['system','bonus','potentialDamage'])||x.power.system!==offensiveSystem(t)||!int(x.power.bonus,0)||!int(x.power.potentialDamage,1)||x.power.potentialDamage!==x.power.bonus+1)throw Error('invalid native battlefield power');
  }
 }
}
export function prepareBattlefield(s,q,t,seconds,plans){
 const c=t.combat,a=q.actorId;
 const w=s.militaryCampaigns?.[c.campaign],unit=s.militaryUnits?.[c.unit],friendly=['protect','empower'].includes(c.mode);
 if(!validBattlefield(s,t)||own(c,'front')&&!isCurrentFront(s,c.front))return {reason:'battlefield-authority'};
 if(c.independent===true){
  if(t.context.actorId!==a||s.actors[a]?.location!==t.location||w?.status==='ended'&&c.mode==='empower')return {reason:'battlefield-authority'};
  if(friendly&&(!s.actors[a].knowledge.includes(c.consent.fact)||seconds>c.consent.until-s.time))return {reason:'battlefield-consent'};
 }
 else if(w.status==='planned'){
  // Readiness at a known prospective front is not a declaration of war.
  // Only a member's paid local protection/support of their own formation
  // is available before hostilities; no coalition obligation or attack.
  if(!friendly||c.org!==unit.org||t.affiliation||!own(s.organisations[c.org]?.members,a))return {reason:'battlefield-authority'};
 }else if(!militaryEnemies(s,w,c.org).length||!(friendly?militaryAllied(s,w,c.org,unit.org):militaryHostile(s,w,c.org,unit.org))||(t.affiliation?!contractedBattlefieldService(s,a,t,seconds):!own(s.organisations[c.org]?.members,a)))return {reason:'battlefield-authority'};
 if(!Number.isSafeInteger(s.time+seconds+WINDOW))return {reason:'overflow'};
 const projected=projectedMilitary(s,seconds),u=projected.militaryUnits?.[c.unit],f=projected.militaryFronts?.[c.front];
 // A personal breach is directed at the actual local fortification, not at
 // an institution's rival. The guarding formation must belong to its current
 // owner; political hostility is required only for an institutional order.
 const personalBreach=c.independent===true&&c.mode==='breach';
 const present=presentAt(u,t.location);
 // Fortifications persist after their guarding formation leaves or demobilizes.
 // An optional owner-linked unit is a legacy reference, not a required target body.
 if((!personalBreach&&!present)||c.mode==='breach'&&((personalBreach?!!u&&u.org!==f.owner:!militaryHostile(s,w,c.org,f.owner))||!(f.fortification>0)))return {reason:'battlefield-unavailable'};
 if(['protect','empower'].includes(c.mode)&&u.surrenderOffer?.until>projected.time)return {reason:'battlefield-unavailable'};
 if(['protect','empower'].includes(c.mode)&&fieldEffects(projected,u,c.mode,c.front).some(x=>fieldActor(s,x)===a))return {reason:'battlefield-effect-active'};
 if(c.fatal&&s.embodiedAscension!==true)return {reason:'battlefield-lethal-unavailable'};
 const power=c.mode==='protect'?prepareCounter(s,a,synthetic(t),plans):nativeOffense(s,a,t,plans);
 if(power.reason)return power;
 const force=martialStructureForce(s,a,t);
 if(force>1){
  if(!int(s.actors[a].living.health.stamina,0))return {reason:'stamina'};
  if(c.mode==='protect')power.capacity=Math.min(Number.MAX_SAFE_INTEGER,power.capacity+force);
 }
 const training=personalBreach?guardingUnits(projected,f).reduce((n,v)=>Math.max(n,v.training),0):present?u.training:0;
 const dc=['disrupt','breach'].includes(c.mode)?Math.max(1,10+Math.floor(training/10)+(c.mode==='breach'?Math.ceil(f.fortification/25):0)):t.context.dc;
 return {kind:'battlefield',mode:c.mode,...(c.unit?{unit:c.unit}:{}),...(c.front?{front:c.front}:{}),damageKind:c.damageKind,power,dc,...(c.independent?{independent:true}:{}),...(c.fatal?{fatal:true}:{}),...(force>1?{bodilyForce:force}:{})};
}
export function applyBattlefield(s,q,p,success){
 const u=s.militaryUnits?.[p.unit],f=s.militaryFronts?.[p.front],r={kind:'battlefield',mode:p.mode,...(p.unit?{unit:p.unit}:{}),...(p.front?{front:p.front}:{}),targetId:q.targetId,hit:success,...(p.independent?{independent:true,actorId:q.actorId}:{})};
 if(['protect','empower'].includes(p.mode)){
  if(!success)return r;
  const until=s.time+WINDOW,key=p.mode==='protect'?'nativeWard':'nativeSupport';
  const records=fieldEffects(s,u,p.mode,p.front).filter(x=>fieldActor(s,x)!==q.actorId);
  writeFields(u,key,[...records,{...(p.front?{front:p.front}:{}),until,target:q.targetId,receipt:q.requestId,revision:s.revision,power:{...p.power}}]);u.revision=s.revision;
  return {...r,until,power:p.power};
 }
 const gross=p.power.potentialDamage,direct=(p.mode==='breach'||p.fatal===true)&&p.bodilyForce>1;
 let absorbed=0;
 const defenders=p.independent&&p.mode==='breach'?guardingUnits(s,f):[u];
 for(const defender of defenders){
  if(absorbed>=gross)break;
  const before=fieldEffects(s,defender,'protect',p.front).some(x=>x.power.against===p.damageKind);
  absorbed+=spendWards(s,defender,p.front,p.damageKind,gross-absorbed,success,direct);
  if(!success&&before)break;
 }
 const net=gross-absorbed;
 if(!success)return r;
 if(p.mode==='breach'){
  const change=Math.min(f.fortification,Math.floor(net/10));f.fortification-=change;f.revision=s.revision;
  const civilian=change?civilianPressure(s,p.front,direct?change:1):null;
  const habitat=direct&&change?damageHabitatCapacity(s,regionAt(s,f.location),change):null;
  return {...r,power:p.power,absorbed,fortification:f.fortification,change:-change,...(civilian?{civilian}:{}),...(habitat?{habitat}:{})};
 }
 // Anonymous formation disruption is deliberately not one personal HP per
 // soldier. Native output provides bounded pressure on a conserved roster.
 // Explicit lethal intent spends delivered output against the existing ordinary body threshold.
 const impact=formationDamage(u,net,p.damageKind,p.fatal===true);
 const disrupted=impact.dead+impact.wounded;u.active-=disrupted;u.dead+=impact.dead;u.wounded+=impact.wounded;
 const shock=Math.min(40,Math.floor(100*disrupted/Math.max(1,u.active+disrupted)));
 u.morale=Math.max(0,u.morale-shock);u.revision=s.revision;delete u.surrenderOffer;
 if(u.active===0||u.morale<20)delete u.assembly;
 return {...r,power:p.power,absorbed,disrupted,moraleLoss:shock,...(p.fatal?impact:{})};
}
export function formationDamage(u,net,kind,fatal=false){
 const threshold=ordinaryHuman('Ordinary resident').health.maxHp;
 const dead=fatal?Math.min(u.active,Math.floor(net/threshold)):0;
 const wounded=Math.min(u.active-dead,Math.floor((net-dead*threshold)/resistancePerPerson(u,kind)));
 return {dead,wounded};
}
export function nativeFormationBonus(s,u,front){
 const total=fieldEffects(s,u,'empower',front).reduce((n,x)=>n+BigInt(x.power.potentialDamage),0n);
 return Number(total>BigInt(Number.MAX_SAFE_INTEGER)?BigInt(Number.MAX_SAFE_INTEGER):total);
}
export function consumeNativeSupport(s,u,front){
 if(fieldEffects(s,u,'empower',front).length)delete u.nativeSupport;
}
export function clearNativeField(u){delete u.nativeWard;delete u.nativeSupport;}
// Peace ends institutional battlefield support, not an independently funded
// protective application at the same physical location.
export function settleNativeField(s,u,campaign){
 for(const key of ['nativeWard','nativeSupport']){
  const records=fieldRecords(u,key);
  if(!records.some(x=>s.militaryFronts?.[x.front]?.campaign===campaign))continue;
  writeFields(u,key,records.filter(x=>s.militaryFronts?.[x.front]?.campaign!==campaign||key==='nativeWard'&&x.until>s.time&&s.targets[x.target]?.combat?.independent===true));
 }
}
function spendWards(s,u,front,kind,gross,success=true,direct=false){
 const active=fieldEffects(s,u,'protect',front),matching=active.filter(x=>x.power.against===kind),spent=new Set();let absorbed=0;
 for(const ward of matching){
  if(spent.size&&(!success||absorbed>=gross))break;
  spent.add(ward.receipt);
  if(!success)break;
  const t=s.targets[ward.target],opposingBody=direct&&ward.power.system==='martial'&&['worldborne','primordial'].includes(t?.martialUse?.application);
  absorbed+=opposingBody?Math.min(gross-absorbed,ward.power.capacity):counterAbsorption(ward.power,gross-absorbed,kind);
 }
 if(spent.size){writeFields(u,'nativeWard',active.filter(x=>!spent.has(x.receipt)));u.revision=s.revision;}
 return absorbed;
}
export function protectFormationImpact(s,u,front,count,kind){
 if(!count)return {count,prevented:0};
 const resistance=resistancePerPerson(u,kind),absorbed=spendWards(s,u,front,kind,count*resistance),prevented=Math.min(count,Math.floor(absorbed/resistance));
 return {count:count-prevented,prevented};
}

// Split one existing aggregate exposure budget by the actual contributing
// channels. Conventional bodies and independently funded native applications
// retain different delivery; no extra hit, roll or casualty budget is created.
export function formationPressure(s,units,front,ordinaryPower){
 const pressure={kinetic:0n,magical:0n,spiritual:0n};
 for(const u of units){
  const kind=u.kind==='arcane'?'magical':'kinetic';pressure[kind]+=BigInt(ordinaryPower(u));
  for(const x of fieldEffects(s,u,'empower',front)){
   const channel=s.targets[x.target]?.combat?.damageKind;
   if(kinds.includes(channel))pressure[channel]+=BigInt(x.power.potentialDamage);
  }
 }
 return pressure;
}
export function protectFormationChannels(s,u,front,count,pressure){
 const parts=Object.entries(pressure).filter(([,v])=>v>0n),sum=parts.reduce((n,[,v])=>n+v,0n);
 if(!count||!sum)return {count,prevented:0};
 const budget=BigInt(count),shares=parts.map(([kind,weight])=>({kind,count:Number(budget*weight/sum),remainder:budget*weight%sum}));
 let left=count-shares.reduce((n,x)=>n+x.count,0);
 for(const x of [...shares].sort((a,b)=>a.remainder===b.remainder?kinds.indexOf(a.kind)-kinds.indexOf(b.kind):a.remainder>b.remainder?-1:1))if(left>0){x.count++;left--;}
 const channels=shares.filter(x=>x.count>0).map(x=>{const p=protectFormationImpact(s,u,front,x.count,x.kind);return {kind:x.kind,exposed:x.count,prevented:p.prevented};});
 const prevented=channels.reduce((n,x)=>n+x.prevented,0);
 return {count:count-prevented,prevented,...(channels.length>1?{channels}:{})};
}

// Deployed anonymous troops have a known location. Captives are at the
// recorded custody front, not wherever the original unit later moves.
// Unmustered reserves and deserters have no individual positions; never
// assume them present. Named commanders resolve their own personal contact.
const custodyLocation=(s,u)=>s.militaryFronts?.[u.custody?.front]?.location;
export function militaryPresentInScope(s,scope){
 return Object.values(s.militaryUnits??{}).some(u=>((u.active||u.wounded)&&scopeContains(s,scope,u.location))||((u.custody?.active||u.custody?.wounded)&&scopeContains(s,scope,custodyLocation(s,u))));
}
export function unmakeMilitaryResidents(s,region,damage,observerLocation){
 if(s.embodiedAscension!==true||!s.worldScopes?.[region]?.locations||!lethalOrdinaryContact(damage))return [];
 const local=[],remote={region,deceased:0};
 const report=(unit,location,deceased,captive)=>{if(location===observerLocation)local.push({unit,region,deceased,...(captive?{captives:true}:{})});else remote.deceased+=deceased;};
 for(const [unit,u] of Object.entries(s.militaryUnits??{})){
  if((u.active||u.wounded)&&scopeContains(s,region,u.location)){
   const deceased=u.active+u.wounded;u.active=0;u.wounded=0;u.dead+=deceased;u.morale=0;u.revision=s.revision;
   delete u.assembly;delete u.surrenderOffer;clearNativeField(u);report(unit,u.location,deceased,false);
  }
  const c=u.custody,location=custodyLocation(s,u);
  if((c?.active||c?.wounded)&&scopeContains(s,region,location)){
   const deceased=c.active+c.wounded;c.active=0;c.wounded=0;c.losses=(c.losses??0)+deceased;u.dead+=deceased;u.revision=s.revision;
   report(unit,location,deceased,true);
  }
 }
 if(remote.deceased)local.push(remote);
 return local;
}
