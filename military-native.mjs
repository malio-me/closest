// Elyndra's native actions are the only power/resource owner. A battlefield
// application converts their already prepared output, never pays or rolls twice.
import {offensiveSystem,nativeOffense,martialStructureForce} from './combat-offense.mjs';
import {counterDefinition,prepareCounter,validCounter,counterAbsorption} from './combat-defense.mjs';
import {projectedMilitary} from './military-logistics.mjs';
import {civilianPressure,lethalOrdinaryContact} from './civilian-economy.mjs';
import {regionAt,damageHabitatCapacity,scopeContains} from './world-scope.mjs';
import {resistancePerPerson} from './military-balance.mjs';
import {completedCombat} from './combat-routine.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),int=(x,min,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const kinds=['kinetic','magical','spiritual'],WINDOW=86400;
const only=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>keys.includes(k));
const synthetic=(t)=>({...t,combat:{kind:'guard',mode:'counter',against:t.combat.damageKind,scaling:t.combat.scaling}});
const compatible=(s,c,u)=>s.militaryCampaigns[c.campaign]?.sides.includes(u.org);
const pair=(r,w)=>w.sides.includes(r.from)&&w.sides.includes(r.to)&&r.from!==r.to;
function hostilities(s,w){
 return w.status==='active'&&(s.politics?.rivalries??[]).some(r=>pair(r,w))&&!Object.values(s.politics?.treaties??{}).some(r=>r.status==='active'&&r.kind==='truce'&&pair(r,w));
}
export function validBattlefield(s,t){
 const c=t.combat,w=s.militaryCampaigns?.[c.campaign],f=s.militaryFronts?.[c.front],u=s.militaryUnits?.[c.unit];
 if(!only(c,['kind','mode','campaign','front','unit','org','damageKind','scaling','damage','requires','repeatable','investment'])||!w||!f||f.campaign!==c.campaign||f.location!==t.location||!u||!compatible(s,c,u)||!w.sides.includes(c.org)||!['disrupt','protect','empower','breach'].includes(c.mode)||!kinds.includes(c.damageKind)||!['native','patronage'].includes(c.scaling)||c.damage!==1||t.context.seconds<2)return false;
 const friendly=['protect','empower'].includes(c.mode);
 if(friendly!==(u.org===c.org))return false;
 if(c.mode==='breach'&&(f.terrain!=='fortified'||c.damageKind==='spiritual'))return false;
 return c.mode==='protect'?!!counterDefinition(synthetic(t)):!!offensiveSystem(t);
}
export function fieldEffect(s,u,mode,front){
 const x=u[mode==='protect'?'nativeWard':'nativeSupport'];
 if(!x||x.front!==front||x.until<=s.time||s.militaryCampaigns[s.militaryFronts[front]?.campaign]?.status!=='active')return null;
 const t=s.targets[x.target];
 return t?.location===u.location?x:null;
}
export function validateNativeField(s,k,u){
 for(const [mode,key] of [['protect','nativeWard'],['empower','nativeSupport']]){
  if(!own(u,key))continue;
  const x=u[key],t=s.targets[x?.target],r=s.history?.[x?.receipt]?.result,c=r?.combat;
  if(!only(x,['front','until','target','receipt','revision','power'])||!t||!validBattlefield(s,t)||t.combat.unit!==k||t.combat.mode!==mode||t.combat.front!==x.front||!completedCombat(t,true)||!int(x.revision,1,s.revision)||!int(x.until,1)||x.until-s.time>WINDOW||r?.revision!==x.revision||r?.success!==true||c?.kind!=='battlefield'||c.mode!==mode||c.unit!==k||c.until!==x.until||c.targetId!==x.target||!x.power||!c.power||Object.keys(c.power).length!==Object.keys(x.power).length||Object.entries(x.power).some(([k,v])=>c.power[k]!==v))throw Error('invalid native battlefield evidence');
  if(mode==='protect'?!validCounter(synthetic(t),x.power):!only(x.power,['system','bonus','potentialDamage'])||x.power.system!==offensiveSystem(t)||!int(x.power.bonus,0)||!int(x.power.potentialDamage,1)||x.power.potentialDamage!==x.power.bonus+1)throw Error('invalid native battlefield power');
 }
}
export function prepareBattlefield(s,q,t,seconds,plans){
 const c=t.combat,a=q.actorId;
 if(!validBattlefield(s,t)||!own(s.organisations[c.org]?.members,a)||!hostilities(s,s.militaryCampaigns[c.campaign]))return {reason:'battlefield-authority'};
 if(!Number.isSafeInteger(s.time+seconds+WINDOW))return {reason:'overflow'};
 const projected=projectedMilitary(s,seconds),u=projected.militaryUnits[c.unit],f=projected.militaryFronts[c.front];
 if(u.location!==t.location||!u.active||u.custody||c.mode==='breach'&&(f.owner===c.org||!(f.fortification>0)))return {reason:'battlefield-unavailable'};
 if(['protect','empower'].includes(c.mode)&&u.surrenderOffer?.until>projected.time)return {reason:'battlefield-unavailable'};
 if(['protect','empower'].includes(c.mode)&&fieldEffect(projected,u,c.mode,c.front))return {reason:'battlefield-effect-active'};
 const power=c.mode==='protect'?prepareCounter(s,a,synthetic(t),plans):nativeOffense(s,a,t,plans);
 if(power.reason)return power;
 const force=martialStructureForce(s,a,t);
 if(force>1){
  if(!int(s.actors[a].living.health.stamina,0))return {reason:'stamina'};
  if(c.mode==='protect')power.capacity=Math.min(Number.MAX_SAFE_INTEGER,power.capacity+force);
 }
 const dc=['disrupt','breach'].includes(c.mode)?Math.max(1,10+Math.floor(u.training/10)+(c.mode==='breach'?Math.ceil(f.fortification/25):0)):t.context.dc;
 return {kind:'battlefield',mode:c.mode,unit:c.unit,front:c.front,damageKind:c.damageKind,power,dc,...(force>1?{bodilyForce:force}:{})};
}
export function applyBattlefield(s,q,p,success){
 const u=s.militaryUnits[p.unit],f=s.militaryFronts[p.front],r={kind:'battlefield',mode:p.mode,unit:p.unit,front:p.front,targetId:q.targetId,hit:success};
 if(['protect','empower'].includes(p.mode)){
  if(!success)return r;
  const until=s.time+WINDOW,key=p.mode==='protect'?'nativeWard':'nativeSupport';
  u[key]={front:p.front,until,target:q.targetId,receipt:q.requestId,revision:s.revision,power:{...p.power}};u.revision=s.revision;
  return {...r,until,power:p.power};
 }
 const ward=fieldEffect(s,u,'protect',p.front);
 if(ward?.power.against===p.damageKind)delete u.nativeWard;
 if(!success)return r;
 const gross=p.power.potentialDamage,wardTarget=s.targets[ward?.target],direct=p.mode==='breach'&&p.bodilyForce>1;
 // A prepaid mastered opposing body can meet a direct structural impact
 // with its funded carrier capacity. Other channels retain normal affinity.
 const opposingBody=direct&&ward?.power.system==='martial'&&ward.power.against===p.damageKind&&['worldborne','primordial'].includes(wardTarget?.martialUse?.application);
 const absorbed=opposingBody?Math.min(gross,ward.power.capacity):counterAbsorption(ward?.power,gross,p.damageKind),net=gross-absorbed;
 if(p.mode==='breach'){
  const change=Math.min(f.fortification,Math.floor(net/10));f.fortification-=change;f.revision=s.revision;
  const civilian=change?civilianPressure(s,p.front,direct?change:1):null;
  const habitat=direct&&change?damageHabitatCapacity(s,regionAt(s,f.location),change):null;
  return {...r,power:p.power,absorbed,fortification:f.fortification,change:-change,...(civilian?{civilian}:{}),...(habitat?{habitat}:{})};
 }
 // Anonymous formation disruption is deliberately not one personal HP per
 // soldier. Native output provides bounded pressure on a conserved roster.
 const disrupted=Math.min(u.active,Math.floor(net/resistancePerPerson(u,p.damageKind)));u.active-=disrupted;u.wounded+=disrupted;
 const shock=Math.min(40,Math.floor(100*disrupted/Math.max(1,u.active+disrupted)));
 u.morale=Math.max(0,u.morale-shock);u.revision=s.revision;delete u.surrenderOffer;
 if(u.active===0||u.morale<20)delete u.assembly;
 return {...r,power:p.power,absorbed,disrupted,moraleLoss:shock};
}
export function nativeFormationBonus(s,u,front){
 const x=fieldEffect(s,u,'empower',front);
 return x?Math.min(x.power.potentialDamage,Number.MAX_SAFE_INTEGER):0;
}
export function consumeNativeSupport(s,u,front){
 if(fieldEffect(s,u,'empower',front))delete u.nativeSupport;
}
export function clearNativeField(u){delete u.nativeWard;delete u.nativeSupport;}

export function protectFormationImpact(s,u,front,count,kind){
 const ward=fieldEffect(s,u,'protect',front);
 if(!count||ward?.power.against!==kind)return {count,prevented:0};
 const resistance=resistancePerPerson(u,kind),absorbed=counterAbsorption(ward.power,count*resistance,kind),prevented=Math.min(count,Math.floor(absorbed/resistance));
 delete u.nativeWard;
 return {count:count-prevented,prevented};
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
