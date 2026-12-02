// One prepared defensive application. The native action pays for it at activation.
import {offensiveSystem,nativeOffense} from './combat-offense.mjs';
import {blessingCapacity} from './patronage.mjs';
import {refinedNative} from './native-combat-delivery.mjs';
import {embodiedDevelopment,embodiedCapability} from './native-durability.mjs';
import {architectureCondition} from './native-trauma.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),positive=x=>Number.isSafeInteger(x)&&x>0;
// Maximum interception fraction, by actual kind of incoming harm, rather than
// a shared rank comparison. Native delivery is bounded independently by capacity.
const affinities=Object.freeze({
 martial:{kinetic:65,magical:40}, soul:{spiritual:70}, arcane:{magical:70},
 runic:{magical:65,kinetic:40}, dimensional:{kinetic:45,magical:65},
 transmutation:{kinetic:70}, covenant:{spiritual:65},
 mysticism:{magical:55,spiritual:65}, godhood:{kinetic:40,magical:75,spiritual:75},
 patronage:{kinetic:60,magical:60,spiritual:60}
});
const kinds=['kinetic','magical','spiritual'];
const asApplication=(t,channel)=>({...t,combat:{kind:'strike',scaling:'native',damage:1,damageKind:channel}});
export function counterDefinition(t){
 const c=t.combat;if(c?.kind!=='guard'||c.mode!=='counter'||!kinds.includes(c.against))return null;
 if(c.scaling==='patronage')return {system:'patronage',against:c.against};
 if(c.scaling!=='native')return null;
 for(const channel of kinds){const system=offensiveSystem(asApplication(t,channel));if(system&&own(affinities[system],c.against)){if(system==='martial'&&c.against==='magical'&&!(c.embodiedWard===true&&!t.martialUse?.scope&&['worldborne','primordial'].includes(t.martialUse?.application)))continue;return {system,against:c.against,channel};}}
 return null;
}
// A deliberately embodied counter is still one paid, typed interception.
// Inscribed structural braces, sacred vessels and divine anchors do not
// share a currency, grant invulnerability, or change permanent anatomy.
// Mastered world-adapted bodily technique can physically oppose a magical
// impact. It is neither innate magical immunity nor a free generic counter.
export function martialWardForce(s,a,t,plans){
 const u=t.martialUse,m=s.martial?.[a],l=s.martialLaws?.[m?.law],h=s.actors[a]?.living?.health;
 if(s.embodiedAscension!==true||t.combat?.embodiedWard!==true||t.combat.against!=='magical'||u?.scope||!['worldborne','primordial'].includes(u?.application)||l?.mc01?.apex?.[u.application]?.technique!==u.technique||!m.mc01?.apex?.completed.includes(u.application)||!m.depth?.techniques[u.technique]?.proven||!positive(plans.technique?.cost)||!Number.isSafeInteger(h?.stamina)||!h.hp)return 0;
 return embodiedCapability(s,a).force;
}
function embodiedWardCapacity(s,a,t,plans,system,capacity){
 if(s.embodiedAscension!==true)return 0;
 const depth=embodiedDevelopment(s,a).find(([id])=>id===system)?.[1]??0;
 if(!depth||!s.actors[a]?.living?.health.hp)return 0;
 let extra=0;
 if(system==='martial')return martialWardForce(s,a,t,plans);
 if(system==='runic'){
  const u=t.runicUse,p=plans.runicUse,site=s.runicSites?.[u?.site],artifact=s.runicArtifacts?.[u?.site],pattern=s.runicPatterns?.[site?.pattern],law=s.runicLaws?.[pattern?.law];
  if(!site?.portable||site.host||!artifact?.proven||artifact.owner!==a||!pattern?.core||!p?.charge||u.application!=='brace'||!pattern.glyphs.some(k=>law.glyphs[k].family==='structure'&&law.glyphs[k].application==='brace')||t.combat.against!=='kinetic'||Object.keys(u).length!==2)return 0;
  extra=Math.min(capacity,depth*4+Math.floor(artifact.integrity/2));
 }else if(system==='mysticism'){
  const p=plans.mysticism,m=s.mysticism?.[a];
  if(t.mysticismUse?.mode!=='manifestation'||p?.kind!=='use-manifestation'||!m?.vessel||!m.manifestation||!['magical','spiritual'].includes(t.combat.against))return 0;
  extra=Math.min(capacity,depth*5);
 }else if(system==='godhood'){
  const p=plans.godhood,m=s.divineFirmaments?.[a];
  if(t.godhoodUse?.mode!=='anchor'||p?.kind!=='use-anchor'||!positive(p.deu)||m?.anchor?.domain!==t.godhoodUse.domain||!['kinetic','spiritual'].includes(t.combat.against))return 0;
  extra=Math.min(capacity,depth*6);
 }
 return Math.floor(extra*architectureCondition(s,a,system)/100);
}
export function prepareCounter(s,a,t,plans){
 const d=counterDefinition(t),bad={reason:'combat-counter-capability'};
 if(!d)return bad;
 let capacity,reinforced=false;
 if(d.system==='patronage'){
  const p=plans.patronageEffect;
  if(!['aegis','sovereign-aegis'].includes(p?.effect))return {reason:'patronage-blessing-required'};
  capacity=blessingCapacity(p);reinforced=p.effect==='sovereign-aegis';
 }else{
  // Use the same eligible, already prepared native application; never resolve
  // an extra roll, deal an attack or charge an additional cost.
  const power=nativeOffense(s,a,asApplication(t,d.channel),plans);
  if(power.reason)return power;
  capacity=plans.technique?.geography?.guard?plans.technique.geography.output:Math.max(1,power.bonus);
  reinforced=!!refinedNative(s,a,asApplication(t,d.channel),d.system,plans);
 }
 if(t.combat.embodiedWard){
  const extra=embodiedWardCapacity(s,a,t,plans,d.system,capacity);
  if(!extra)return bad;
  capacity=Math.min(Number.MAX_SAFE_INTEGER,capacity+extra);if(d.system==='martial')reinforced=true;
 }
 return {system:d.system,against:d.against,capacity,...(reinforced?{reinforced:true}:{})};
}
export function validCounter(t,c){
 const d=counterDefinition(t);
 return !!d&&!!c&&(Object.keys(c).length===3&&!own(c,'reinforced')||Object.keys(c).length===4&&c.reinforced===true)&&c.system===d.system&&c.against===d.against&&positive(c.capacity);
}
export function counterAbsorption(c,damage,kind){
 if(!c||c.against!==kind)return 0;
 const fraction=affinities[c.system]?.[kind]??0;
 // A paid refined defence with overwhelming capacity may stop the whole
 // incoming application; otherwise maintain its native channel affinity.
 if(c.reinforced&&fraction&&damage){
  const d=BigInt(damage),cap=BigInt(c.capacity),base=BigInt(fraction),relative=cap*base/d;
  const percent=relative<=base?base:base+(100n-base)*(relative-base)/(200n-base);
  return Math.min(c.capacity,damage,Number(d*(percent>100n?100n:percent)/100n));
 }
 return Math.min(c.capacity,Number(BigInt(damage)*BigInt(fraction)/100n));
}
