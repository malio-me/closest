import {facilityOwner} from './facility-title.mjs';
// Equipment is a reference to an actual individually manufactured stock item.
// No new item, power reserve or damage/health owner is introduced.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(v,min=1,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const channels=['kinetic','magical','spiritual'];
const systems=['martial','arcane','soul','runic','dimensional','transmutation','covenant','mysticism','godhood'];
export function validEquipmentDesign(s,d,kind){
 const e=d.equipment;if(e===undefined)return true;
 if(d.process||!only(e,['slot','channel','system','property','divisor','precision','durability','activation','inscription'])||!channels.includes(e.channel)||!own(d.properties,e.property)||!int(e.divisor)||e.system!==undefined&&!systems.includes(e.system))return false;
 if(e.durability!==undefined&&(!only(e.durability,['property','divisor','wear'])||!own(d.properties,e.durability.property)||!int(e.durability.divisor)||!int(e.durability.wear)))return false;
 if(e.inscription!==undefined&&(!only(e.inscription,['property','divisor','maximumLayers'])||!own(d.properties,e.inscription.property)||!int(e.inscription.divisor)||!int(e.inscription.maximumLayers,1,8)))return false;
 if(e.activation!==undefined){const a=e.activation;if(e.slot!=='weapon'||e.system!==undefined&&e.system!=='arcane'||!only(a,['name','fact','mana','property','divisor','maximum','cooldown'])||typeof a.name!=='string'||!a.name.trim()||s.world?.facts[a.fact]?.kind!=='fact'||!own(d.properties,a.property)||!int(a.mana)||!int(a.divisor)||!int(a.maximum)||!int(a.cooldown))return false;}
 if(e.slot==='weapon')return kind==='weapon'&&(e.precision===undefined||only(e.precision,['property','divisor','maximum'])&&own(d.properties,e.precision.property)&&int(e.precision.divisor)&&int(e.precision.maximum,0,30));
 return e.slot==='armor'&&['armor','armour'].includes(kind)&&e.system===undefined&&e.precision===undefined;
}
function profile(s,item){
 const x=s.goods?.items[item]?.creationRecord,d=x&&s.goods.recipes[x.design]?.creation,e=d?.equipment;
 if(!e){
  const durability=d?.facility?.durability;if(!x?.facility||!durability)return null;
  const maximum=Math.max(1,Math.floor(x.properties[durability.property]/durability.divisor));
  return {item,facility:x.facility,durability,integrity:{maximum,remaining:Math.max(0,maximum-(s.goods.wear?.[item]??0))}};
 }
 const maximum=e.durability?Math.max(1,Math.floor(x.properties[e.durability.property]/e.durability.divisor)):null;
 const remaining=maximum===null?null:Math.max(0,maximum-(s.goods.wear?.[item]??0));
 const effective=v=>maximum===null?v:Number(BigInt(v)*BigInt(remaining)/BigInt(maximum));
 return {item,...e,capacity:effective(Math.floor(x.properties[e.property]/e.divisor)),accuracy:effective(e.precision?Math.min(e.precision.maximum,Math.floor(x.properties[e.precision.property]/e.precision.divisor)):0),...(maximum!==null?{integrity:{remaining,maximum}}:{})};
}
function active(s,a,slot){
 const item=s.goods?.equipment?.[a]?.[slot];return item&&(s.goods.stocks[a]?.[item]??0)>0?profile(s,item):null;
}
export function validateEquipment(s){
 const uses=s.goods?.activationUntil;
 if(uses!==undefined&&(!rec(uses)||Object.entries(uses).some(([item,v])=>!int(v)||!profile(s,item)?.activation||v-s.time>profile(s,item).activation.cooldown)))throw Error('invalid equipment activation');
 const wear=s.goods?.wear;
 if(wear!==undefined&&(!rec(wear)||Object.entries(wear).some(([item,v])=>!int(v)||!profile(s,item)?.integrity||v>profile(s,item).integrity.maximum)))throw Error('invalid equipment wear');
 const eq=s.goods?.equipment;if(eq===undefined)return;
 if(!rec(eq))throw Error('invalid equipment ledger');
 for(const [a,slots] of Object.entries(eq))if(!s.actors[a]?.living||!only(slots,['weapon','armor'])||!Object.keys(slots).length||Object.entries(slots).some(([slot,item])=>typeof item!=='string'||profile(s,item)?.slot!==slot||!(s.goods.stocks[a]?.[item]>0)))throw Error('invalid equipped item');
}
// Every committed action may transfer or consume stock, including non-goods
// native actions. Reconcile references after all such changes, without refunds.
export function reconcileEquipment(s){
 for(const [a,slots] of Object.entries(s.goods?.equipment??{})){
  for(const [slot,item] of Object.entries(slots))if(!(s.goods.stocks[a]?.[item]>0))delete slots[slot];
  if(!Object.keys(slots).length)delete s.goods.equipment[a];
 }
}
// Fitting is an ordinary use of an existing realised portable object.
// A GM-authored design needs no catalogue entry or separate authored
// fitting target. The caller still uses the normal goods/physical planner.
export function contextualFitting(s,a,item,kind){
 if(!['equip','unequip'].includes(kind)||!s.actors[a]?.living?.health.hp)return null;
 const targetId=kind+'-'+item;
 if(targetId.length>80||own(s.targets,targetId))return null;
 const goods={kind,item,cost:0,seconds:5,dc:0,uses:1000};
 if(!validEquipmentTarget(s,goods)||prepareEquipment(s,a,goods).reason)return null;
 return {targetId,target:{location:s.actors[a].location,progress:0,portableItem:true,goods}};
}
export function validEquipmentTarget(s,p){
 const e=profile(s,p.item);return !!e&&!e.facility&&p.dc===0&&p.institution===undefined&&p.quantity===undefined&&p.vendor===undefined&&p.price===undefined&&p.recipe===undefined;
}
export function prepareEquipment(s,a,p){
 const e=profile(s,p.item),slots=s.goods.equipment?.[a]??{};
 if(!e||!(s.goods.stocks[a]?.[p.item]>0)||p.kind==='equip'&&e.integrity?.remaining===0)return {reason:'equipment-unavailable'};
 if(p.kind==='equip'&&slots[e.slot]===p.item||p.kind==='unequip'&&slots[e.slot]!==p.item)return {reason:'equipment-state'};
 return {equipment:{item:p.item,slot:e.slot,kind:p.kind}};
}
export function applyEquipment(s,a,p){
 const eq=s.goods.equipment??={},slots=eq[a]??={};
 if(p.kind==='equip')slots[p.slot]=p.item;else delete slots[p.slot];
 if(!Object.keys(slots).length)delete eq[a];
 return {...p};
}
export function equipmentView(s,a){
 const eq=s.goods?.equipment?.[a];return eq?{equipment:Object.fromEntries(Object.keys(eq).map(slot=>{const p=active(s,a,slot);return [slot,{item:p.item,channel:p.channel,capacity:p.capacity,accuracy:p.accuracy,...(p.system?{system:p.system}:{}),...(p.integrity?{integrity:{...p.integrity}}:{}),...(equipmentTechnique(s,a,p.item)?{technique:equipmentTechnique(s,a,p.item)}:{})}];}))}:{};
}
export function weaponDelivery(s,a,t,offense,seconds=0,carrierForce=1){
 if(!t.combat.weapon)return null;
 const p=active(s,a,'weapon'),system=offense?.system;
 if(!p||p.integrity?.remaining===0||p.channel!==t.combat.damageKind||(p.system??null)!==(system??null))return {reason:'equipment-capability'};
 // A native weapon shapes the output of a real, already authorised native
 // action. It cannot supply native output where none exists.
 const base=offense?.potentialDamage??t.combat.damage,passive=system?Math.min(p.capacity,base):p.capacity;
 let activation=null;
 if(t.combat.weaponPower){const x=p.activation;if(!x||!s.actors[a].knowledge.includes(x.fact))return {reason:'equipment-technique'};if((s.goods.activationUntil?.[p.item]??0)>s.time)return {reason:'equipment-cooldown'};
  const record=s.goods.items[p.item].creationRecord,raw=Math.min(x.maximum,Math.floor(record.properties[x.property]/x.divisor)),effective=p.integrity?Number(BigInt(raw)*BigInt(p.integrity.remaining)/BigInt(p.integrity.maximum)):raw;
  const extra=system?Math.min(base-passive,effective):effective;
  if(!extra)return {reason:'equipment-technique'};if(s.time>Number.MAX_SAFE_INTEGER-seconds-x.cooldown)return {reason:'overflow'};
  activation={name:x.name,mana:x.mana,bonus:extra,cooldown:x.cooldown};
 }
 const bonus=passive+(activation?.bonus??0);
 // A close kinetic weapon is a material carrier, not an independent
 // supernatural body. Only its actually realised capacity and remaining
 // integrity can transmit attained strength. Never multiply paid native
 // energy, a powered edge, or the passive material bonus by bodily force.
 const force=s.embodiedAscension===true&&p.channel==='kinetic'&&carrierForce>1?Math.max(1,Math.min(carrierForce,p.capacity+1,p.integrity?Math.floor(p.integrity.remaining/p.durability.wear):1)):1;
 const contactBase=offense?Math.max(0,base-offense.bonus):base;
 const output=BigInt(base)+BigInt(bonus)+BigInt(contactBase)*BigInt(force-1);
 if(output>BigInt(Number.MAX_SAFE_INTEGER))return {reason:'overflow'};
 const wear=p.integrity?Math.min(p.integrity.remaining,p.durability.wear*force):0;
 return {item:p.item,bonus,precision:p.accuracy,damage:Number(output),...(force>1?{bodilyForce:force}:{}),...(activation?{activation}:{}),...(p.integrity?{wear}:{})};
}
export function armorDelivery(s,a,channel,damage){
 const p=active(s,a,'armor');
 if(!p||p.channel!==channel||!damage||!p.capacity)return null;
 return {item:p.item,absorbed:Math.min(damage,p.capacity),...(p.integrity?{wear:Math.min(p.integrity.remaining,p.durability.wear)}:{})};
}

export function equipmentCondition(s,item){const p=profile(s,item);return p?.integrity?{...p.integrity}:null;}
// Wear follows the unique object across owners, not the actor or equipped slot.
export function spendEquipmentWear(s,p){
 if(!p?.wear)return null;
 const before=profile(s,p.item).integrity,delta=Math.min(before.remaining,p.wear),remaining=before.remaining-delta;
 if(delta)(s.goods.wear??={})[p.item]=before.maximum-remaining;
 return {item:p.item,wear:delta,remaining,maximum:before.maximum,broken:remaining===0};
}
export function validRepair(s,p){
 const r=p.repair,d=s.economy?.professions?.[r?.profession],e=profile(s,p.item);
 return !!e?.integrity&&p.dc>0&&(!p.institution||e.facility&&own(s.organisations,p.institution.id))&&p.vendor===undefined&&p.quantity===undefined&&p.price===undefined&&p.recipe===undefined&&only(r,['profession','skill','minimumMastery','challenge','material','quantity','restore','tool'])&&!!d&&d.skills.includes(r.skill)&&int(r.minimumMastery,10,100)&&int(r.challenge,10,100)&&int(r.quantity)&&int(r.restore)&&r.material!==p.item&&s.goods.items[r.material]?.kind==='material'&&!!s.goods.items[r.material].material&&(r.tool===undefined||s.goods.items[r.tool]?.kind==='tool');
}
export function prepareRepair(s,a,p,stockOwner=p.institution?.id??a){
 const e=profile(s,p.item),r=p.repair,actor=s.actors[a],c=actor.career?.[r.profession],m=s.goods.stocks[stockOwner],mastery=c?.mastery?.[r.skill]??10;
 if(e.facility?(actor.location!==e.facility.location||facilityOwner(s.goods.items[p.item])!==(p.institution?.id??a)):!(m[p.item]>0))return {reason:'equipment-unavailable'};
 if(e.integrity.remaining===e.integrity.maximum)return {reason:'repair-unneeded'};
 if(!(m[r.material]>=r.quantity)||r.tool&&!(m[r.tool]>0))return {reason:'materials-or-tools'};
 if(!c?.skills.includes(r.skill)||mastery<r.minimumMastery)return {reason:'professional-capability'};
 return {repair:{...r,item:p.item,adjustment:Math.floor((mastery-r.challenge)/10),restore:Math.min(r.restore,e.integrity.maximum-e.integrity.remaining)},success:{[r.material]:-r.quantity},failure:{[r.material]:-r.quantity}};
}
export function restoreEquipment(s,p){
 const before=profile(s,p.item).integrity,remaining=Math.min(before.maximum,before.remaining+p.restore),wear=before.maximum-remaining;
 if(wear)s.goods.wear[p.item]=wear;else delete s.goods.wear[p.item];
 return {item:p.item,restored:remaining-before.remaining,remaining,maximum:before.maximum};
}

export function spendEquipmentActivation(s,p){
 if(!p?.activation)return null;const x=p.activation,until=s.time+x.cooldown;
 (s.goods.activationUntil??={})[p.item]=until;
 return {name:x.name,mana:x.mana,bonus:x.bonus,until};
}
export function equipmentTechnique(s,a,item){
 const p=profile(s,item),x=p?.activation;if(!x||!s.actors[a].knowledge.includes(x.fact))return null;
 return {name:x.name,mana:x.mana,maximum:x.maximum,remainingCooldown:Math.max(0,(s.goods.activationUntil?.[item]??0)-s.time)};
}
