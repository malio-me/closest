// Explicit authored intensity options extend a prepared native transaction.
import {mcRealm} from './martial-mc01.mjs';
import {supremeArcaneLimits,supremeSpellComplexity} from './arcane-identity.mjs';
import {refinedNative} from './native-combat-delivery.mjs';
import {offensiveSystem} from './combat-offense.mjs';
import {amplifyLatticeFunding,runicConcentrationFits} from './runic.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),max=BigInt(Number.MAX_SAFE_INTEGER);
const directRunic=t=>!['network','array','construct','relay','authority'].some(k=>own(t.runicUse,k));
const directArcane=(s,t)=>!s.arcaneSpells[t.arcaneUse.spell]?.sustained&&!t.arcaneUse.field&&!t.arcaneUse.manifestation&&!t.arcaneUse.origin;
const directSoul=t=>!t.soulAccess.trait&&['projection','incarnation','split','domain','world','primordial'].includes(t.soulAccess.form);
const directDivine=t=>['domain','anchor','authority','manifestation','personal-law'].includes(t.godhoodUse.mode);
const sacredFields={manifestation:['manifestation'],sanctified:['sanctification'],domain:['domain'],incarnation:['incarnation','domain'],sanctum:['domain']};
export function validInvestment(s,t){
 const c=t.combat;if(!own(c,'investment'))return true;
 if(!Number.isInteger(c.investment)||c.investment<2||c.investment>4||!['strike','area','guard','battlefield'].includes(c.kind)||c.scaling!=='native'||c.kind==='guard'&&c.mode!=='counter'||t.context.successFacts.length)return false;
 if(t.arcaneUse)return directArcane(s,t);
 if(t.runicUse)return directRunic(t);
 if(t.soulAccess)return directSoul(t);
 if(t.godhoodUse)return directDivine(t)||['delegated','kingdom'].includes(t.godhoodUse.mode);
 if(t.covenantUse)return ['cooperative','projection','embodiment','network'].includes(t.covenantUse.mode);
 if(t.mysticismUse)return own(sacredFields,t.mysticismUse.mode);
 return !!(t.martialUse||t.martialIntentUse||t.dimensionalUse&&!t.dimensionalUse.authority||t.transmutationUse);
}
const mult=(x,f)=>{if(!Number.isSafeInteger(x)||x<0)return null;const n=BigInt(x)*BigInt(f);return n>max?null:Number(n);};
export function prepareInvestment(s,q,t,plans){
 const f=t.combat?.investment??1;if(f===1)return {factor:1};
 const a=q.actorId,bad={reason:'combat-investment-capability'};
 if(!validInvestment(s,t))return bad;
 const channel=t.combat.kind==='guard'?t.combat.against:t.combat.damageKind;
 // For typed counters, resolve the source channel rather than treating the
 // incoming harm type as the origin of the defensive technique.
 const sys=['kinetic','magical','spiritual'].map(damageKind=>offensiveSystem({...t,combat:{scaling:'native',damageKind}})).find(Boolean);
 if(!sys||!refinedNative(s,a,t,sys,plans))return bad;
 const change=(p,fields)=>{const values={};for(const k of fields){const n=mult(p[k],f);if(n===null)return null;values[k]=n;}return values;};
 const gate=(p,fields,limit,check,reason)=>{
  if(!p||f>limit)return bad;
  const values=change(p,fields);if(!values)return {reason:'overflow'};
  if(!check(values))return {reason};Object.assign(p,values);return {factor:f,system:sys};
 };
 if(sys==='martial'){
  const m=s.martial[a],limit=m.mc01?Math.min(4,1+Math.floor(Math.max(0,mcRealm(m)-6)/3)):1;
  return gate(plans.technique,['cost'],limit,x=>m.vital>=x.cost,'vital-force');
 }
 if(sys==='arcane'){
  const m=s.arcane[a],l=s.arcaneLaws[m.law],spell=s.arcaneSpells[t.arcaneUse.spell];
  const nominal=spell.components.reduce((n,k)=>n+BigInt(l.principles[k].mu),0n);
  const complexity=spell.components.reduce((n,k)=>n+l.principles[k].complexity,0);
  // Amplification is a funded application of the same proven formula.
  // Congenital control/throughput already governs ordinary weaving;
  // do not revert to conventional Circle anatomy for a combat action.
  const limits=supremeArcaneLimits(s,a,l,m),effective=supremeSpellComplexity(s,a,l,m,spell,complexity);
  if(nominal*BigInt(f)>BigInt(limits.throughput)||effective*f>limits.control*2)return bad;
  return gate(plans.arcaneUse,['cost'],4,x=>s.actors[a].mana>=x.cost,'resource');
 }
 if(sys==='soul'){
  const m=s.souls[a],p=plans.soulAccess;if(p.consume||!directSoul(t))return bad;
  return gate(p,['su','coherence'],Math.min(4,1+Math.floor(Math.max(0,m.proofs.length-8)/3)),x=>m.su>=x.su&&m.coherence>x.coherence,'soul-units');
 }
 if(sys==='runic'){
  const p=plans.runicUse,v=s.runicArtifacts[p.site],pattern=s.runicPatterns[s.runicSites[p.site].pattern],l=s.runicLaws[pattern.law];
  if(p.apex||p.donor||!directRunic(t))return bad;
  if(!runicConcentrationFits(s,t,p,f))return {reason:'runic-capability'};
  // Calibration establishes tolerance for extra delivery. Consume actual
  // charge or operator mana and actual wear from this one proven artifact.
  const limit=Math.min(4,1+(v.calibration?.level??0));
  if(p.latticeSupply||p.charge>0&&BigInt(p.charge)*BigInt(f)>BigInt(v.charge)){
   if(f>limit)return bad;
   const values=change(p,['cost','wear']);if(!values)return {reason:'overflow'};
   if(v.integrity<values.wear||s.actors[a].mana<values.cost)return {reason:'runic-capability'};
   // Recalculate the full amplified demand through the native lattice,
   // rather than multiplying only the depleted receiving artifact's share.
   const routed=amplifyLatticeFunding(s,a,t,p,f);
   if(routed.reason)return routed;
   Object.assign(p,routed,values);return {factor:f,system:sys};
  }
  return gate(p,['cost','charge','wear'],limit,x=>v.charge>=x.charge&&v.integrity>=x.wear&&s.actors[a].mana>=x.cost,'runic-capability');
 }
 if(sys==='dimensional'){
  const m=s.dimensional[a],l=s.dimensionalLaws[m.law],p=plans.dimensional;
  if(p.authorityUsed||p.proof||p.travel)return bad;
  return gate(p,['sru','strain'],Math.min(4,1+Math.floor(m.proofs.length/5)),x=>m.sru>=x.sru&&m.strain+x.strain<=l.strain,'spatial-resonance');
 }
 if(sys==='transmutation'){
  const m=s.transmutation[a],l=s.transmutationLaws[m.law],p=plans.transmutation;
  if(!p.metamorph||p.proof||p.vital||p.consume)return bad;
  return gate(p,['gcu','metabolic','strain'],Math.min(4,1+Math.floor(m.proofs.length/5)),x=>m.gcu>=x.gcu&&m.metabolic>=x.metabolic&&m.strain+x.strain<=l.strain,'genesis-charge');
 }
 if(sys==='covenant'){
  const p=plans.covenant,m=s.covenant[a],l=s.covenantLaws[m.law];
  // Each independently issued permission names the exact target, hence the
  // chosen intensity. The initiator alone pays additional CRU and strain.
  if(!p.consumePermission&&!p.networkUse||p.proof)return bad;
  return gate(p,['cru','strain'],Math.min(4,1+Math.floor(m.proofs.length/4)),x=>m.cru>=x.cru&&m.strain+x.strain<=l.maxStrain,'covenant-resonance');
 }
 if(sys==='mysticism'){
  const p=plans.mysticism,source=p.source??a,m=s.mysticism[source],fields=sacredFields[t.mysticismUse.mode];
  // An accessible public field allows ordinary use, not appropriation of
  // multiple prepaid uses. Only its actual owner can amplify a discharge.
  if(source!==a||!m||!fields||p.charge!==0&&!p.radiance||f>Math.min(4,1+Math.floor(m.proofs.length/5)))return bad;
  if(fields.some(k=>!m[k]||m[k].remaining<f))return {reason:'mysticism-uses'};
  // A portable radiance is an exact already approved expression, but
  // every amplified contact must also fund its current sacred charge.
  if(p.radiance){const charge=mult(p.charge,f);if(charge===null)return {reason:'overflow'};if(m.charge<charge)return {reason:'mysticism-charge'};p.charge=charge;}
  p.combatUses=f;return {factor:f,system:sys};
 }
 if(sys==='godhood'){
  const p=plans.godhood,source=p.source??a,m=s.divineFirmaments[source],limit=Math.min(4,1+Math.floor(m.proofs.length/4));
  if(t.godhoodUse.mode==='delegated'){
   // Source owns the accepted mission and its essence. A finite grant is
   // still consumed once; the offered exact target specifies intensity.
   return gate(p,['sourceDeu'],limit,x=>m.deu>=x.sourceDeu,'divine-essence');
  }
  if(t.godhoodUse.mode==='kingdom')return gate(p,['reserveSpent'],limit,x=>m.network?.balance>=x.reserveSpent,'divine-essence');
  if(!directDivine(t)||source!==a||!p.deu)return bad;
  if(t.godhoodUse.mode==='personal-law')return gate(p,['deu','reserveSpent'],limit,x=>m.deu>=x.deu&&m.network?.balance>=x.reserveSpent,'divine-essence');
  if(t.godhoodUse.mode==='manifestation'){
   if(m.manifestation?.remaining<f)return {reason:'divine-manifestation-uses'};
   const result=gate(p,['deu'],limit,x=>m.deu>=x.deu,'divine-essence');
   if(!result.reason)p.combatUses=f;return result;
  }
  return gate(p,['deu'],limit,x=>m.deu>=x.deu,'divine-essence');
 }
 return bad;
}
