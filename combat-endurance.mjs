// Sustained combat uses existing native recovery actions, not a second regeneration engine.
// The catalogue and NPC scoring share a read-only description of local recovery routes.
import {equipmentCondition} from './crafted-equipment.mjs';
import {bladeDeployment} from './martial-depth.mjs';
import {markAt} from './dimensional.mjs';
const definitions={
 martial:{circulate:['vital','vital','gain']},
 arcane:{circulate:['mana','mana','gain'],stabilize:['arcane-stability','stability','gain']},
 soul:{meditate:['SU','su','gain'],stabilize:['soul-coherence','coherence','gain']},
 runic:{'charge-core':['runic-charge','charge','amount'],'repair-artifact':['runic-integrity','integrity',null]},
 dimensional:{recover:['SRU','sru','gain'],stabilize:['spatial-strain','strain','relief']},
 transmutation:{nourish:['metabolic','metabolic','metabolicGain'],'generate-charge':['GCU','gcu','chargeGain'],'convert-vital':['GCU','gcu','chargeGain'],regulate:['regulatory-strain','strain','relief'],'reconstruct-tissue':['HP','hp','heal'],'renew-tissue':['HP','hp','heal']},
 covenant:{resonate:['CRU','cru','gain'],regulate:['covenant-strain','strain','relief']},
 mysticism:{'prepare-rite':['sacred-charge','charge','gain']},
 godhood:{'draw-essence':['DEU','deu','gain'],'withdraw-domain':['DEU','deu','gain']}
};
const states={soul:'souls',godhood:'divineFirmaments'};
const positive=x=>Number.isSafeInteger(x)&&x>0;
const validLocal=(s,a,t)=>!!t&&!t.secret&&!t.opportunity&&t.location===s.actors[a]?.location;
export function recoveryDefinition(s,a,t){
 if(!validLocal(s,a,t))return null;
 for(const [system,kinds] of Object.entries(definitions)){
  const p=t[system],d=p&&Object.hasOwn(kinds,p.kind)&&kinds[p.kind];
  if(!d)continue;
  const m=s[states[system]??system]?.[a];
  if(!m||m.law!==p.law)return null;
  if(system==='runic'){
   const site=s.runicSites?.[p.subject],pattern=s.runicPatterns?.[site?.pattern];
   if(s.runicArtifacts?.[p.subject]?.owner!==a||!pattern||pattern.manual&&!s.actors[a].knowledge.includes(pattern.manual))return null;
  }
  if(system==='transmutation'&&p.kind==='convert-vital'&&!s.martial?.[a]?.awake)return null;
  if(system==='transmutation'&&['reconstruct-tissue','renew-tissue'].includes(p.kind)&&(!m.proofs?.includes('tissue')&&p.kind==='reconstruct-tissue'||s.actors[a].living.health.hp>=s.actors[a].living.health.maxHp))return null;
  if(system==='godhood'){
   if(p.kind==='draw-essence'&&!s.actors[a].knowledge.includes(s.divineEssenceSources?.[p.subject]?.fact))return null;
   if(p.kind==='withdraw-domain'&&(m.proofs?.length<5||!m.reservoir?.balance||m.domain!==p.subject||s.divineDomains?.[p.subject]?.location!==t.location||!s.actors[a].knowledge.includes(s.divineDomains?.[p.subject]?.fact)))return null;
  }
  return {system,kind:p.kind,intent:'cultivate-'+system,resource:d[0],field:d[1],gainField:d[2],...(system==='runic'?{site:p.subject}:{})};
 }
 return null;
}
function balance(s,a,d){
 if(d.resource==='mana')return s.actors[a].mana;
 if(d.resource==='HP')return s.actors[a].living.health.hp;
 if(d.system==='runic')return s.runicArtifacts[d.site][d.field];
 return s[states[d.system]??d.system][a][d.field];
}
function gain(p,d){
 if(d.system==='runic'&&d.kind==='charge-core')return p.runic?.p?.amount??0;
 if(d.system==='runic')return 0; // Actual restoration remains in the repair resolver.
 const n=p[d.system];return n?.[d.gainField]??0;
}
export function recoveryCatalogue(s,a,prepare){
 if(!s.actors[a]?.living?.health.hp||s.lifecycles?.[a]?.death||s.reincarnations?.[a])return [];
 const options=[];
 for(const [targetId,t] of Object.entries(s.targets)){
  if(validLocal(s,a,t)&&t.healthCare?.manaRecovery){const p=prepare(targetId,'rest');options.push({targetId,system:'ordinary',kind:'mana-rest',intent:'rest',resource:'mana',seconds:t.healthCare.seconds,ready:!p.reason,...(!p.reason?{manaCost:0,gain:p.care.manaGain,...(p.care.hp?{hpGain:p.care.hp}:{}),...(p.care.staminaGain?{staminaGain:p.care.staminaGain}:{})}:{})});continue;}
  const d=recoveryDefinition(s,a,t);if(!d)continue;
  const p=prepare(targetId,d.intent),ready=!p.reason,amount=ready?gain(p,d):0;
  options.push({targetId,system:d.system,kind:d.kind,intent:d.intent,resource:d.resource,seconds:ready?p.action.seconds:t[d.system].seconds,ready,...(d.site?{site:d.site}:{}),...(ready?{manaCost:p.action.cost,...(positive(amount)&&d.kind!=='convert-vital'&&!(d.system==='dimensional'&&d.kind==='stabilize')?(d.field==='strain'?{possibleStrainRelief:amount}:{possibleGain:amount}):{}),...(d.system==='dimensional'&&d.kind==='stabilize'?{possibleIntegrityGain:p.dimensional.repair,possibleStrainRelief:p.dimensional.relief}:{}),...(d.kind==='convert-vital'?{vitalCost:p.transmutation.vital,possibleChargeGain:p.transmutation.chargeGain,strain:p.transmutation.strain}:{}),...(d.resource==='HP'?{hpGain:amount,gcuCost:p.transmutation.gcu,metabolicCost:p.transmutation.metabolic,strain:p.transmutation.strain,...(p.transmutation.consume?{material:{...p.transmutation.consume}}:{})}:{}),...(d.kind==='withdraw-domain'?{reservoir:p.godhood.p.subject}:{})}:{})});
 }
 return options.sort((x,y)=>x.targetId<y.targetId?-1:x.targetId>y.targetId?1:0);
}
const nativeKey={martial:['martialUse','martialIntentUse'],arcane:['arcaneUse'],soul:['soulAccess'],runic:['runicUse'],dimensional:['dimensionalUse'],transmutation:['transmutationUse'],covenant:['covenantUse'],mysticism:['mysticismUse'],godhood:['godhoodUse']};
function knownCombat(s,a,t){
 return validLocal(s,a,t)&&t.combat?.repeatable===true&&t.context?.actorId===a&&t.context.requiresKnowledge.every(k=>s.actors[a].knowledge.includes(k));
}
// Only explicit funding failures from the existing transaction planner
// qualify an uncommitted direct application for reactive replenishment.
const recoveryFailures={resource:['mana'],'vital-force':['vital'],'soul-units':['SU'],'spatial-resonance':['SRU'],'dimensional-strain':['spatial-strain'],'genesis-charge':['GCU'],'metabolic-reserve':['metabolic'],'regulatory-strain':['regulatory-strain'],'covenant-resonance':['CRU'],'covenant-strain':['covenant-strain'],'divine-essence':['DEU'],'mysticism-charge':['sacred-charge'],'runic-capability':['runic-charge','runic-integrity']};
// Defensive practitioners need not know an attack to maintain their own
// attained protective apparatus. No opponent reserve, future consent or
// hidden capability is used; the ordinary planner still determines funding.
function defensiveRecovery(s,a,d,threats){
 if(s.embodiedAscension!==true||!threats.size)return false;
 const actor=s.actors[a],channels=new Set([...threats.values()].map(x=>x.kind));
 const arc=s.arcane?.[a],soul=s.souls?.[a],space=s.dimensional?.[a],genesis=s.transmutation?.[a];
 if(d.system==='arcane'&&channels.has('magical')&&s.arcaneLaws?.[arc?.law]?.refinementLaw&&arc.circle>=2)return true;
 if(d.system==='soul'&&channels.has('spiritual')&&s.soulLaws?.[soul?.law]?.refinementLaw&&soul.proofs.length>=3)return true;
 if(d.system==='dimensional'&&['kinetic','magical'].some(k=>channels.has(k))&&s.dimensionalLaws?.[space?.law]?.refinementLaw&&space.proofs.includes('boundary')&&space.anchors.some(k=>{const x=s.dimensionalAnchors?.[k];return x?.location===actor.location&&actor.knowledge.includes(x.fact);}))return true;
 if(d.system==='transmutation'&&d.resource==='HP')return actor.living.health.hp<actor.living.health.maxHp;
 if(d.system==='transmutation'&&genesis?.proofs.includes('adaptation')&&channels.has(genesis.adaptationProof))return true;
 return false;
}
export function observedCombatApplication(s,a,t,threats){
 if(!threats.size||!knownCombat(s,a,t))return false;
 const c=t.combat;
 if(c.kind==='strike'&&!threats.has(c.opponent)||c.kind==='area'&&!c.opponents.every(b=>threats.has(b)))return false;
 if(c.kind==='guard'&&c.mode==='counter'&&![...threats.values()].some(x=>x.kind===c.against))return false;
 return ['strike','area','guard'].includes(c.kind);
}
export function relevantRecovery(s,a,d,threats,applications=[],nativeOptions=[]){
 // Only a capability the actor actually knows and can select against an
 // observed assailant justifies autonomous replenishment during a fight.
 if(!threats.size)return false;
 if(d.resource==='HP')return s.actors[a].living.health.hp<s.actors[a].living.health.maxHp;
 const knownApplication=t=>observedCombatApplication(s,a,t,threats);
 const matches=t=>{
  if(!knownApplication(t))return false;
  if(d.resource==='mana')return t.context.cost>0||!!t.arcaneUse||!!t.runicUse;
  if(d.system==='runic')return t.runicUse?.site===d.site;
  return nativeKey[d.system].some(k=>!!t[k]);
 };
 // Composed targets are persisted action receipts, not registered choices.
 // Re-evaluate current compositions through applications/nativeOptions only.
 return defensiveRecovery(s,a,d,threats)||Object.entries(s.targets).some(([id,t])=>!id.startsWith('composed-combat-')&&matches(t))||applications.some(({target,reason})=>(recoveryFailures[reason]??[]).includes(d.resource)&&knownApplication(target)&&(d.system!=='runic'||target.runicUse?.site===d.site))||
  nativeOptions.some(x=>d.system==='arcane'&&x.arcaneCast||d.resource==='vital'&&(x.martialStrike||x.martialCounter)||d.system==='soul'&&x.soulCast||d.system==='dimensional'&&x.spatialCast||d.system==='transmutation'&&x.genesisCombat||d.system==='mysticism'&&x.sacredCast||d.system==='godhood'&&x.divineCast||d.system==='runic'&&x.runicCast?.site===d.site);
}
export function recoveryUrgency(s,a,d,p){
 const current=balance(s,a,d),amount=gain(p,d);
 if(!Number.isSafeInteger(current)||current<0)return 0;
 if(d.resource==='HP'){
  const h=s.actors[a].living.health;
  // Recovery must be material to the injury. A tiny heal cannot dominate
  // a threatened apex practitioner's tactical choices just because HP is low.
  return positive(amount)&&positive(h.maxHp)?Math.min(100,Math.floor(100*(h.maxHp-current)/h.maxHp),Math.ceil(400*amount/h.maxHp)):0;
 }
 if(d.field==='strain'){
  const m=s[states[d.system]??d.system][a],l=s[d.system+'Laws']?.[m.law],limit=l?.maxStrain??l?.strain;
  const strain=positive(limit)&&positive(amount)?Math.min(100,Math.floor(100*current/limit)):0;
  // Stabilization also repairs lattice integrity. It can be urgently
  // required with zero strain; never treat a real repair as zero recovery.
  const integrity=d.system==='dimensional'&&d.kind==='stabilize'&&positive(l?.integrity)&&Number.isSafeInteger(m.integrity)&&positive(p.dimensional?.repair)?Math.max(0,Math.min(100,Math.floor(100*(l.integrity-m.integrity)/l.integrity))):0;
  return Math.max(strain,integrity);
 }
 if(d.resource==='arcane-stability'){
  const m=s.arcane[a],limit=s.arcaneLaws?.[m.law]?.stability;
  if(positive(limit))return positive(amount)?Math.max(0,Math.min(100,Math.floor(100*(limit-current)/limit))):0;
 }
 // Gain relative to actual remaining reserve. This does not estimate enemy
 // reserves, promise recovery success, or add any resource to state.
 if(d.system==='runic'&&d.kind==='repair-artifact'){
  const site=s.runicSites[d.site],pat=s.runicPatterns[site.pattern],limit=s.runicLaws[pat.law].materials[pat.material].durability;
  return positive(limit)?Math.floor(100*(limit-current)/limit):0;
 }
 return positive(amount)?Math.floor(100*amount/(Math.max(1,current)+amount)):0;
}


// One read-only budget calculation for actor-owned resources. A ceiling
// counts only current funding at the prepared price, not future availability,
// successful hits, renewed consent, duration, damage or passive recovery.
const headroom=(limit,used)=>Number.isSafeInteger(limit)&&Number.isSafeInteger(used)?Math.max(0,limit-used):undefined;
export function ownedCombatCosts(s,a,p){
 const pools=new Map(),actor=s.actors[a],add=(resource,cost,available,site)=>{
  if(!positive(cost)||!Number.isSafeInteger(available)||available<0)return;
  const key=JSON.stringify([resource,site??null]),old=pools.get(key);
  if(old)old.cost+=BigInt(cost);
  else pools.set(key,{resource,cost:BigInt(cost),available,...(site?{site}:{})});
 };
 add('mana',p.action.cost,actor.mana);add('stamina',p.exertion?.cost,actor.living?.health?.stamina);
 const weapon=p.combat?.weapon;
 if(weapon?.wear&&s.goods?.equipment?.[a]?.weapon===weapon.item&&s.goods.stocks?.[a]?.[weapon.item]>0){
  add('equipment-integrity',weapon.wear,equipmentCondition(s,weapon.item)?.remaining,weapon.item);
 }
 add('vital',p.technique?.cost,s.martial?.[a]?.vital);
 const technique=p.technique,warrior=s.martial?.[a];
 if(technique?.personalBlade&&warrior){const b=bladeDeployment(s,warrior,technique.technique);if(b){add('personal-blade-uses',technique.bladeUses,b.remaining,b.technique);if(technique.capturedForce)add('captured-force',technique.capturedForce,b.captured,b.technique);}}
 add('vital',p.martial?.p?.vitalCost,s.martial?.[a]?.vital);
 add('vital',p.transmutation?.vital,s.martial?.[a]?.vital);
 const soul=s.souls?.[a],space=s.dimensional?.[a],genesis=s.transmutation?.[a],covenant=s.covenant?.[a],sacred=s.mysticism?.[a],div=s.divineFirmaments?.[a];
 add('SU',p.soulAccess?.su,soul?.su);add('SU',p.soul?.p?.su,soul?.su);
 if(p.soulAccess?.consume)add('soul-origin-uses',1,soul?.origins?.[p.soulAccess.consume]?.remaining,p.soulAccess.consume);
 // A repeatable invested spiritual application requires strictly more
 // coherence than its expenditure; leave the final functional unit intact.
 add('soul-coherence',p.soulAccess?.coherence,Number.isSafeInteger(soul?.coherence)?Math.max(0,soul.coherence-1):undefined);
 add('SRU',p.dimensional?.sru,space?.sru);
 // A successful exchange spends the selected physical reference, not the
 // sum of all active inherited markers. Failed exchanges keep that contact.
 const mark=p.dimensional?.spatialExchange?.id;
 if(mark)add('spatial-marker-uses',1,markAt(space,mark)?.remaining,mark);
 add('spatial-strain',p.dimensional?.strain,headroom(s.dimensionalLaws?.[space?.law]?.strain,space?.strain));
 add('GCU',p.transmutation?.gcu,genesis?.gcu);
 add('metabolic',p.transmutation?.metabolic,genesis?.metabolic);
 add('regulatory-strain',p.transmutation?.strain,headroom(s.transmutationLaws?.[genesis?.law]?.strain,genesis?.strain));
 if(p.transmutation?.metamorph)add('metamorphic-uses',1,genesis?.form?.remaining);
 add('CRU',p.covenant?.cru,covenant?.cru);
 add('covenant-strain',p.covenant?.strain,headroom(s.covenantLaws?.[covenant?.law]?.maxStrain,covenant?.strain));
 add('sacred-charge',p.mysticism?.charge,sacred?.charge);
 const rites=p.mysticism;
 if(rites?.kind==='use-blessing')add('sacred-blessing-uses',1,s.mysticismBlessings?.[a]?.status==='ready'?1:0);
 if(rites&&(rites.source===undefined||rites.source===a)){
  const fields={'use-manifestation':['manifestation'],'use-legate':['manifestation'],'use-sanctified':['sanctification'],'use-domain':['domain'],'use-mandate':['domain'],'use-incarnation':['incarnation','domain'],'use-sovereign':['incarnation','domain'],'use-sanctum':['domain']};
  for(const k of fields[rites.kind]??[])add('sacred-'+k+'-uses',rites.combatUses??1,sacred?.[k]?.remaining);
  if(rites.domainUses)add('sacred-domain-uses',rites.domainUses,sacred?.domain?.remaining);
 }
 add('DEU',p.godhood?.deu,div?.deu);
 if(p.godhood?.source===a)add('DEU',p.godhood.sourceDeu,div?.deu);
 if(p.godhood&&(p.godhood.source===undefined||p.godhood.source===a)){
  if(['use-kingdom','use-personal-law'].includes(p.godhood.kind))add('divine-network-reserve',p.godhood.reserveSpent,div?.network?.balance);
  if(p.godhood.kind==='restore-continuity')add('divine-continuity-reserve',p.godhood.reserveSpent,div?.continuity?.balance);
  if(p.godhood.kind==='use-manifestation'||p.godhood.kind==='use-delegated')add('divine-manifestation-uses',p.godhood.combatUses??1,div?.manifestation?.remaining);
 }
 const artifact=(site,charge,wear)=>{
  const v=s.runicArtifacts?.[site];if(v?.owner!==a)return;
  add('runic-charge',charge,v.charge,site);add('runic-integrity',wear,v.integrity,site);
 };
 const rune=p.runicUse;
 if(rune?.apex){for(const x of rune.costs)artifact(x.site,x.charge,x.wear);}
 else if(rune){artifact(rune.site,rune.charge,rune.wear);if(rune.donor)artifact(rune.donor,rune.donorCharge,1);if(rune.latticeSupply)artifact(rune.latticeSupply.site,rune.latticeSupply.charge,1);}
 // Native replenishment may itself consume finite materials. The same
 // pressure discourages burning the final substrate for an unnecessary refill.
 const stock=s.goods?.stocks[a],item=p.transmutation?.consume;
 if(item)add('material',item.amount,stock?.[item.item],item.item);
 if(Array.isArray(p.runic?.consume))for(const id of p.runic.consume)add('material',1,stock?.[id],id);
 return [...pools.values()];
}
export function fundingCeiling(s,a,p){
 const costs=ownedCombatCosts(s,a,p);
 if(!costs.length)return null;
 // Weapon delivery permits a final partial wear payment, unlike fixed reserve debits.
 const bounds=costs.map(x=>({resource:x.resource,...(x.site?{site:x.site}:{}),uses:Number((BigInt(x.available)+(x.resource==='equipment-integrity'?x.cost-1n:0n))/x.cost)}));
 const uses=Math.min(...bounds.map(x=>x.uses));
 return {scope:'owned-reserves-only',uses,limitedBy:bounds.filter(x=>x.uses===uses).map(({uses,...x})=>x)};
}
export function ownedCostPressure(s,a,p){
 const costs=ownedCombatCosts(s,a,p);
 return costs.reduce((pressure,x)=>{
  const available=BigInt(x.available);
  const ratio=available===0n?35n:(x.cost*70n+available)/(2n*available);
  return Math.max(pressure,Number(ratio>35n?35n:ratio));
 },0);
}
