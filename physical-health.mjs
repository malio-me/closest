import {earlyEmbodiment,embodiedDevelopment,embodiedEnabled,embodiedVitality,embodiedCapability,embodiedScale,embodiedEndurance} from './native-durability.mjs';
import {mcRealm} from './martial-mc01.mjs';
import {fieldRemedy,craftedMedicine,validMedicineSupply,selectMedicineDose} from './field-items.mjs';
import {deceased} from './lifecycle.mjs';
import {hasCredential,advanceMastery} from './professions.mjs';
import {naturalAccess,validNaturalRequirement} from './species.mjs';
import {hasCareConsent,completeCare} from './npc-agency.mjs';
// Trusted scenario definitions supply consequences; players cannot choose damage or recovery.
const uint=x=>Number.isSafeInteger(x)&&x>=0;
const label=x=>typeof x==='string'&&x.trim().length>0;
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const tags=x=>Array.isArray(x)&&x.every(label)&&new Set(x).size===x.length;
const optionalTags=x=>x===undefined||tags(x);
export function validateInjuryEffects(i){
 if(!optionalTags(i.blocks))throw Error('invalid injury functions');
}
export function validatePhysical(t){
 const p=t.physical;
 if(!record(p)||!optionalTags(p.requires)||p.natural!==undefined&&(!tags(p.natural)||!p.natural.length||!p.natural.every(validNaturalRequirement)||!t.context||t.healthCare||t.social||t.travel||t.combat))throw Error('invalid physical action');
 if(p.feat!==undefined){
  const f=p.feat,keys=['loadKg','speed','reflexes','perception','stamina'];
  if(!record(f)||Object.keys(f).some(k=>!keys.includes(k))||!keys.slice(0,4).some(k=>Object.hasOwn(f,k))||Object.values(f).some(x=>!uint(x)||x===0)||!uint(f.stamina)||!f.stamina||t.combat||(!t.context&&t.martial?.kind!=='reinforce')||(t.martial&&t.martial.kind!=='reinforce')||['arcaneUse','martialUse','martialIntentUse','runicUse','soulAccess','dimensionalUse','transmutationUse','covenantUse','mysticismUse','godhoodUse','goods','healthCare','travel','social','nativePractice','nativeChallenge'].some(k=>Object.hasOwn(t,k)))throw Error('invalid embodied feat');
 }
 for(const effect of [p.onSuccess,p.onFailure]){
  if(effect===undefined)continue;
  if(!record(effect)||!uint(effect.damage)||effect.damageKind!==undefined&&!['kinetic','environment','magical','spiritual','backlash'].includes(effect.damageKind)||effect.fatal!==undefined&&(typeof effect.fatal!=='boolean'||effect.fatal&&!effect.damage))throw Error('invalid physical damage');
  if(effect.injury!==undefined){const i=effect.injury;if(!record(i)||!label(i.site)||!label(i.description))throw Error('invalid physical injury');validateInjuryEffects(i);}
 }
}
export function validateCare(t,s){
 const c=t.healthCare;
 if(!record(c)||!['rest','treat'].includes(c.kind)||!uint(c.hp)||!uint(c.cost)||!uint(c.seconds)||!c.seconds||!uint(c.uses)||!optionalTags(c.requires))throw Error('invalid health care');
 if(c.manaRecovery!==undefined){
  const m=c.manaRecovery;
  if(c.kind!=='rest'||c.hp!==0||c.cost!==0||c.uses!==1||!record(m)||Object.keys(m).length!==2||!uint(m.amount)||!m.amount||m.amount>25||c.seconds<Math.max(360,72*m.amount)||m.ceiling!==100||Object.keys(c).some(k=>!['kind','hp','cost','seconds','uses','requires','manaRecovery'].includes(k))||Object.keys(t).some(k=>!['location','progress','healthCare'].includes(k)))throw Error('invalid ordinary mana rest');
 } 
 if(c.remedy!==undefined&&(c.remedy!==true||t.portableItem!==true||!c.medicine||c.patient!==undefined||c.injuryId!==undefined||c.kind!=='treat'))throw Error('invalid field remedy');
 if(c.kind==='rest'&&(Object.hasOwn(c,'patient')||Object.hasOwn(c,'injuryId')))throw Error('rest is self-only HP recovery');
 if(c.patient!==undefined&&!label(c.patient)||c.injuryId!==undefined&&!label(c.injuryId)||!c.hp&&!c.injuryId&&!c.remedy&&!c.manaRecovery)throw Error('invalid treatment');
 if(Object.hasOwn(c,'consentWindow')||Object.hasOwn(c,'consentSeconds'))if(c.kind!=='treat'||!label(c.patient)||!uint(c.consentWindow)||!c.consentWindow||!uint(c.consentSeconds)||!c.consentSeconds)throw Error('invalid consent conditions');
 if(c.knowledge!==undefined&&!label(c.knowledge))throw Error('invalid care knowledge');
 if(c.medicine!==undefined){const m=c.medicine;if(!record(m)||Object.keys(m).some(k=>!['item','amount','design','minimumPotency','institution'].includes(k))||!label(m.item)||!uint(m.amount)||!m.amount||c.kind!=='treat'||s&&(!Object.hasOwn(s.goods?.items??{},m.item)||s.goods.items[m.item].kind!=='medicine'))throw Error('invalid medicinal treatment');
  if(m.design!==undefined){if(m.amount!==1||t.portableItem||c.injuryId||c.remedy||!c.credential||!c.hp||s&&(!validMedicineSupply(s,m.item,m.design,m.minimumPotency)||c.seconds<s.goods.recipes[m.design].creation.medicine.seconds))throw Error('invalid crafted medicinal treatment');}
  else if(m.minimumPotency!==undefined||m.institution!==undefined)throw Error('invalid medicinal treatment');
  if(m.institution!==undefined&&(!label(m.institution)||t.affiliation?.id!==m.institution||s&&(!Object.hasOwn(s.organisations??{},m.institution)||!Object.hasOwn(s.goods?.stocks??{},m.institution))))throw Error('invalid clinical stock owner');
 }
 if(c.study!==undefined){
  const x=c.study,d=s?.economy?.professions?.[c.credential?.profession];
  if(!record(x)||Object.keys(x).some(k=>!['skill','challenge'].includes(k))||c.kind!=='treat'||t.portableItem||!c.patient||!c.credential||!c.medicine||!label(x.skill)||!uint(x.challenge)||x.challenge<10||x.challenge>100||s&&!d?.skills.includes(x.skill))throw Error('invalid clinical study');
 }
 if(t.physical||t.nativePractice||t.nativeChallenge)throw Error('care target cannot be a training target');
}
function blocked(l,requires=[]){return l.health.injuries.some(i=>i.blocks?.some(k=>requires.includes(k)));}
// A trusted local obstacle/observation defines requirements, never the
// player. Native reinforcement is a funded Martial action, not a new pool
// or a standing buff. A failed attempt still spends its prepared costs.
export function prepareEmbodiedFeat(s,q,t,martial){
 const f=t.physical?.feat;if(!f)return null;
 const a=q.actorId,h=s.actors[a].living?.health;
 if(s.embodiedAscension!==true||!h?.hp)return {reason:'embodied-capability'};
 const b=embodiedCapability(s,a);
 if(h.injuries.some(i=>i.blocks?.some(k=>f.loadKg&&['grip','movement','exertion'].includes(k)||f.speed&&['movement','exertion'].includes(k)||f.reflexes&&['movement','reflexes'].includes(k)||f.perception&&['sight','vision','perception'].includes(k))))return {reason:'physical-capability'};
 let load=b.loadKg??50,reinforcement=0;
 if(martial?.p.kind==='reinforce'){
  const depth=embodiedDevelopment(s,a).find(([k])=>k==='martial')?.[1]??0;
  if(!depth||!f.loadKg)return {reason:'martial-capability'};
  // Existing native owner has already validated and reserved vitalCost.
  // Bounded, local load support only; no damage/HP/rank multiplication.
  reinforcement=50*Math.min(martial.p.vitalCost,2**depth);
  load+=reinforcement;
 }
 if((f.loadKg??0)>load||(f.speed??0)>(b.speed??1)||(f.reflexes??0)>(b.reflexes??0)||(f.perception??0)>(b.perception??0))return {reason:'embodied-capability'};
 if(!Object.hasOwn(h,'stamina')||h.stamina<f.stamina)return {reason:'stamina'};
 return {requirements:{...f},...(reinforcement?{reinforcement:{system:'martial',vitalCost:martial.p.vitalCost,addedLoadKg:reinforcement}}:{})};
}
export function preparePhysical(a,t,revision,targetId,s){
 const p=t.physical;if(!p)return null;
 if(!a.living||blocked(a.living,p.requires))return {reason:'physical-capability'};
 if(p.natural?.length&&!naturalAccess(a.living,p.natural,s))return {reason:'racial-capability'};
 const id=`wound-${revision+1}-${targetId}`;
 if([p.onSuccess,p.onFailure].some(e=>e?.injury)&&a.living.health.injuries.some(i=>i.id===id))return {reason:'injury-conflict'};
 return {id,onSuccess:p.onSuccess,onFailure:p.onFailure};
}
export function applyPhysical(a,plan,success){
 const e=success?plan.onSuccess:plan.onFailure;if(!e)return null;
 const h=a.living.health,before=h.hp;h.hp=Math.max(0,h.hp-e.damage);
 if(e.injury)h.injuries.push({id:plan.id,site:e.injury.site,description:e.injury.description,...(e.injury.blocks?{blocks:[...e.injury.blocks]}:{})});
 return {hpDelta:h.hp-before,hp:h.hp,...(e.injury?{injuryId:plan.id}:{}),incapacitated:h.hp===0,...(e.fatal&&h.hp===0?{fatal:true}:{})};
}
export function careMedicine(s,actorId,t){
 const c=t.healthCare,m=c?.medicine;if(!m)return null;
 const owner=m.institution??actorId;
 if(m.institution&&!t.affiliation?.roles.includes(s.organisations?.[owner]?.members[actorId]?.role))return null;
 const item=m.design?selectMedicineDose(s,owner,m.design,m.minimumPotency):m.item;
 if(!item||s.goods?.items[item]?.kind!=='medicine'||(s.goods?.stocks?.[owner]?.[item]??0)<m.amount)return null;
 return {item,amount:m.amount,...(owner!==actorId?{owner}:{}),...(m.design?{potency:craftedMedicine(s,item).hp}:{})};
}
export function prepareCare(s,a,t,q,principal){
 const c=t.healthCare;if(!c||c.kind!==q.intent)return {reason:'unsupported'};
 const patientId=c.patient??q.actorId;
 if(!Object.hasOwn(s.actors,patientId))return {reason:'patient-unauthorized'};
 const patient=s.actors[patientId];
 if(deceased(s,patientId))return {reason:'patient-deceased'};
 if(patientId!==q.actorId&&(patient.agency?!hasCareConsent(s,patientId,q.actorId,q.targetId):patient.controller!==principal))return {reason:patient.agency?'patient-consent-required':'patient-unauthorized'};
 if(patient.location!==a.location)return {reason:'access'};
 if(!a.living||!patient.living||blocked(a.living,c.requires))return {reason:'physical-capability'};
 if(c.knowledge&&!a.knowledge.includes(c.knowledge))return {reason:'care-unknown'};
 if(c.credential&&!hasCredential(a,c.credential))return {reason:'professional-capability'};
 if(c.study&&(!a.career?.[c.credential.profession]?.skills.includes(c.study.skill)||patientId===q.actorId))return {reason:'professional-capability'};
 if(!c.uses)return {reason:'supplies'};
 const medicine=careMedicine(s,q.actorId,t);if(c.medicine&&!medicine)return {reason:'medicine-stock'};
 const h=patient.living.health;
 if(c.manaRecovery){
  if(a.combatRecovery?.until>s.time)return {reason:'combat-recovery'};
  const manaGain=Math.max(0,Math.min(c.manaRecovery.amount,c.manaRecovery.ceiling-a.mana));
  const staminaGain=Object.hasOwn(h,'stamina')?staminaRecovery(h,c.manaRecovery.amount,s.embodiedAscension===true):0;
  // Settlement rest is a real time-consuming action. It can restore HP
  // from attained physiology, but not structural injuries or native charge.
  const hp=naturalRecovery(s,patientId,c.seconds);
  return manaGain||staminaGain||hp?{patientId,actorId:q.actorId,hp,manaGain,staminaGain,ordinaryRest:true,action:{cost:0,seconds:c.seconds,dc:0}}:{reason:'no-recovery-needed'};
 }
 if(c.injuryId&&!h.injuries.some(i=>i.id===c.injuryId))return {reason:'injury-absent'};
 const injuryId=c.remedy?fieldRemedy(c,h):c.injuryId;if(c.remedy&&!injuryId)return {reason:'injury-absent'};
 const hp=Math.min(c.hp,h.maxHp-h.hp,medicine?.potency??Number.MAX_SAFE_INTEGER);if(!hp&&!injuryId)return {reason:'no-recovery-needed'};
 return {patientId,actorId:q.actorId,hp,injuryId,...(medicine?{medicine}:{}),action:{cost:c.cost,seconds:c.seconds,dc:0}};
}
export function applyCare(s,targetId,p){
 const h=s.actors[p.patientId].living.health;h.hp+=p.hp;
 if(p.ordinaryRest||p.manaGain||p.staminaGain){s.actors[p.actorId].mana+=p.manaGain;if(p.staminaGain)h.stamina+=p.staminaGain;return {patientId:p.patientId,hpDelta:p.hp,hp:h.hp,manaDelta:p.manaGain,...(p.staminaGain?{staminaDelta:p.staminaGain,stamina:h.stamina}:{}),incapacitated:h.hp===0};}
 if(p.injuryId)h.injuries=h.injuries.filter(i=>i.id!==p.injuryId);
 if(p.medicine){const stock=s.goods.stocks[p.medicine.owner??p.actorId],{item,amount}=p.medicine;stock[item]-=amount;if(!stock[item])delete stock[item];}
 s.targets[targetId].healthCare.uses--;
 completeCare(s,p.patientId,p.actorId,targetId);
 const c=s.targets[targetId].healthCare,a=s.actors[p.actorId],study=c.study;
 const mastery=study?advanceMastery(a.career[c.credential.profession],[study.skill],study.challenge,a,s.economy.professions[c.credential.profession],s,{seconds:c.seconds,application:'work:clinical-'+(c.medicine.design??c.medicine.item)}):null;
 return {patientId:p.patientId,hpDelta:p.hp,hp:h.hp,...(mastery&&Object.keys(mastery).length?{mastery}:{}),...(p.injuryId?{treatedInjury:p.injuryId}:{}),...(p.medicine?{medicineConsumed:{...p.medicine}}:{}),incapacitated:h.hp===0};
}

// Physical endurance belongs to living health. Existing snapshots without
// stamina retain their previous costs. No implied conversion of native units.
export function preparePhysicalExertion(a,t,combat,action,technique,martialLaw){
 const h=a.living?.health,c=t.combat;
 if(technique?.geography)return h?.stamina>=technique.geography.stamina?{cost:technique.geography.stamina,mana:action.cost}:{reason:'stamina'};
 if(t.physical?.feat)return h?.stamina>=t.physical.feat.stamina?{cost:t.physical.feat.stamina,mana:t.martial?action.cost:0}:{reason:'stamina'};
 // High-workload physical cultivation consumes the same endurance as
 // ordinary bodily feats. Internal circulation/refinement already uses
 // native reserves; do not charge bodily effort for silent meditation.
 const practice=t.martial;
 if(h&&Object.hasOwn(h,'stamina')&&martialLaw?.benchmarks?.flesh>=14400&&['condition','prove','study-technique','prove-technique'].includes(practice?.kind)){
  const cost=practice.kind==='condition'?Math.max(1,Math.ceil(practice.effort/3)):practice.kind==='study-technique'?Math.max(1,Math.ceil(practice.effort/6)):practice.kind==='prove'?12:8;
  return h.stamina>=cost?{cost,mana:action.cost,repeatablePractice:['condition','study-technique'].includes(practice.kind)}:{reason:'stamina'};
 }
 if(!h||!Object.hasOwn(h,'stamina')||!combat||!c)return {cost:0,mana:action.cost};
 if(c.kind==='control'&&['release','surrender'].includes(c.mode))return {cost:0,mana:0};
 // Kinetic area delivery is one bodily action, not free exertion or a
 // separate stamina debit for each recipient. Native kinetic counters
 // expressed through Martial or Genesis anatomy also require bodily effort.
 const bodilyCounter=c.kind==='guard'&&c.mode==='counter'&&c.against==='kinetic'&&['martial','transmutation'].includes(combat.counter?.system);
 const bodily=c.kind==='battlefield'&&combat.bodilyForce>1||c.kind==='control'||['strike','area'].includes(c.kind)&&c.damageKind==='kinetic'||c.kind==='guard'&&(c.mode!=='counter'||combat.bodilyForce>1||bodilyCounter)||['team','position','reposition','reinforce'].includes(c.kind);
 if(!bodily)return {cost:0,mana:action.cost};
 const native=!!c.scaling||!!t.martialUse||!!t.martialIntentUse||!!t.arcaneUse||!!t.runicUse||!!t.soulAccess||!!t.dimensionalUse||!!t.transmutationUse||!!t.covenantUse||!!t.mysticismUse||!!t.godhoodUse||!!c.weaponPower||!!combat.weapon?.activation;
 const tempo=c.tempo==='heavy'?8:c.tempo==='quick'?2:5;
 const base=c.kind==='reposition'?Math.max(action.cost,combat.staminaCost):native?tempo:Math.max(1,action.cost,tempo);
 // An unarmed blow expressing attained force should not cost a mortal
 // amount of effort against an exponentially enlarged stamina reserve.
 // Candidate curve: a tenth of the excess force scales the base effort.
 // Existing mortal actions and all separately funded native/weapon
 // deliveries retain their current expenditure. No refill or rank change.
 const scaled=BigInt(base)*BigInt((combat.bodilyForce??1)+9);
 const required=(scaled+9n)/10n;
 if(required>BigInt(Number.MAX_SAFE_INTEGER))return {reason:'overflow'};
 const cost=Number(required);
 if(h.stamina<cost)return {reason:'stamina'};
 return {cost,mana:native?action.cost:0};
}

// Only earned bodily capabilities extend endurance. Aptitude affects the
// route to attainment, not an arbitrary second stamina grade.
export function enduranceDevelopment(s,id){
 const m=s.martial?.[id],g=s.transmutation?.[id];
 const realm=m?.mc01?mcRealm(m):m?.proofs?.length??0;
 const integrated=['heart','lung'].every(k=>g?.integrated?.includes(k));
 const original=10*realm+(integrated?20:0)+(integrated&&g.refinement==='endurance'?30:0);
 return Math.max(original,...embodiedDevelopment(s,id).map(([system,depth])=>embodiedEndurance(s,id,system,depth)),...earlyEmbodiment(s,id).map(([,rank,first])=>Math.floor(10*rank/first)));
}
export function growEndurance(before,after,id){
 const h=after.actors[id].living?.health;
 if(!h?.hp||!embodiedEnabled(after,id))return 0;
 // Initialize the existing health-owned stamina reservoir on the first
 // actually attained embodied milestone in a new campaign. No historical
 // actor is rewritten, and later development never refills spent stamina.
 const first=after.embodiedAscension===true&&!Object.hasOwn(h,'stamina')&&enduranceDevelopment(after,id)>0&&enduranceDevelopment(after,id)>enduranceDevelopment(before,id);
 if(first){h.stamina=100;h.maxStamina=100+enduranceDevelopment(after,id);return h.maxStamina;}
 if(!Object.hasOwn(h,'stamina'))return 0;
 const gain=Math.max(0,enduranceDevelopment(after,id)-enduranceDevelopment(before,id));
 if(!gain)return 0;
 const delta=Math.min(gain,Number.MAX_SAFE_INTEGER-h.maxStamina);
 h.maxStamina+=delta;
 // Capacity is earned, not a free refill of spent stamina.
 return delta;
}
// The existing opt-in bodily capability pilot grows actual health capacity
// alongside force. Only newly earned depth changes apply; no save migration,
// retroactive rank bonus, injury cure, or active-reserve conversion.
export function growEmbodiedHealth(before,after,id){
 const h=after.actors[id].living?.health;
 if(!h?.hp||!embodiedEnabled(after,id))return 0;
 const capacity=s=>Math.max(0,...embodiedDevelopment(s,id).map(([system,depth])=>25*(embodiedScale(s,id,system,depth)-1)),...earlyEmbodiment(s,id).map(([,rank,first])=>Math.floor(25*rank/first)));
 const delta=Math.min(Math.max(0,capacity(after)-capacity(before)),Number.MAX_SAFE_INTEGER-h.maxHp);
 // As with ordinary living health advancement, retain the existing absolute
 // wound deficit; newly formed capacity is not treatment of recorded wounds.
 h.maxHp+=delta;h.hp+=delta;
 return delta;
}
// The same earned resting physiology applies to an actual deliberate
// recovery interval, not every combat turn. No free structural wound cure.
export function naturalRecovery(s,a,seconds){
 const actor=s.actors[a],h=actor?.living?.health;
 if(!h?.hp||!uint(seconds)||!seconds||deceased(s,a)||actor.combatHold?.until>s.time||Object.values(s.actors).some(x=>x.combatHold?.holder===a&&x.combatHold.until>s.time))return 0;
 const rate=embodiedVitality(s,a).recoveryPerHour;
 const natural=BigInt(h.maxHp)*BigInt(rate)*BigInt(seconds)/360000n;
 return Number(natural>BigInt(h.maxHp-h.hp)?BigInt(h.maxHp-h.hp):natural);
}
export function staminaRecovery(h,base,embodied=false){
 // The existing explicit functional recovery injury must impair physical
 // recuperation as well as HP restoration. It does not erase anatomy,
 // remove remaining stamina or block an independently valid native refill.
 if(!Object.hasOwn(h,'stamina')||embodied&&h.injuries.some(i=>i.blocks?.includes('recovery')))return 0;
 return Math.min(h.maxStamina-h.stamina,Number(BigInt(base)*BigInt(h.maxStamina)/100n));
}
