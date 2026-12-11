// Read-only presentation of registered, actor-owned local combat capabilities.
// Preparation remains the authoritative transaction planner. Never expose
// opponent DC, predicted rolls, hidden strengths, or another owner's balance.
import {offensiveSystem} from './combat-offense.mjs';
import {counterDefinition} from './combat-defense.mjs';
import {fundingCeiling} from './combat-endurance.mjs';
const positive=x=>Number.isSafeInteger(x)&&x>0;
export function combatExpenditure(p){
 const entries=[],add=(resource,amount,owner='actor',onSuccess=false)=>{if(positive(amount))entries.push({resource,amount,owner,...(onSuccess?{onSuccess:true}:{})});};
 add('mana',p.action.cost);add('stamina',p.exertion?.cost);add('equipment-integrity',p.combat?.weapon?.wear,p.combat?.weapon?.item);
 add('vital',p.technique?.cost);if(p.technique?.personalBlade){add('personal-blade-uses',p.technique.bladeUses,p.technique.bladeRoot??p.technique.technique);add('captured-force',p.technique.capturedForce,p.technique.bladeRoot??p.technique.technique);}add('SU',p.soulAccess?.su);add('soul-coherence',p.soulAccess?.coherence);if(p.soulAccess?.consume)add('soul-origin-uses',1,p.soulAccess.consume);
 const rune=p.runicUse;
 if(rune?.apex){for(const x of rune.costs){add('runic-charge',x.charge,x.site);add('runic-integrity',x.wear,x.site);}}
 else if(rune){add('runic-charge',rune.charge,rune.site);add('runic-integrity',rune.wear,rune.site);add('runic-charge',rune.donorCharge,rune.donor);if(rune.donor)add('runic-integrity',1,rune.donor);if(rune.latticeSupply){add('runic-charge',rune.latticeSupply.charge,rune.latticeSupply.site);add('runic-integrity',1,rune.latticeSupply.site);}}
 add('SRU',p.dimensional?.sru);add('spatial-strain',p.dimensional?.strain);
 if(p.dimensional?.spatialExchange)add('spatial-marker-uses',1,p.dimensional.spatialExchange.id,true);
 add('GCU',p.transmutation?.gcu);add('metabolic',p.transmutation?.metabolic);add('regulatory-strain',p.transmutation?.strain);add('vital',p.transmutation?.vital);
 if(p.transmutation?.metamorph)add('metamorphic-uses',1);
 add('CRU',p.covenant?.cru);add('covenant-strain',p.covenant?.strain);
 if(p.covenant?.channel)add('pact-harmony',1,p.covenant.pactId);
 if(p.covenant?.consumePermission)add('pact-permission',1,p.covenant.pactId);
 if(p.covenant?.networkUse)add('network-permission-set',1,p.covenant.networkId);
 const sacred=p.mysticism;
 if(sacred){
  add('sacred-charge',sacred.charge);
  const fields={'use-manifestation':['manifestation'],'use-legate':['manifestation'],'use-sanctified':['sanctification'],'use-domain':['domain'],'use-mandate':['domain'],'use-incarnation':['incarnation','domain'],'use-sovereign':['incarnation','domain'],'use-sanctum':['domain'],'use-blessing':['blessing']};
  for(const field of fields[sacred.kind]??[])add('sacred-'+field+'-uses',sacred.combatUses??1,sacred.source??'actor');
  if(sacred.domainUses)add('sacred-domain-uses',sacred.domainUses);
  if(['use-mandate','use-sovereign','use-concord','use-theophany'].includes(sacred.kind))add('sacred-request',1);
  if(['use-concord','use-theophany'].includes(sacred.kind))add('concord-consent',1);
 }
 const div=p.godhood;
 if(div){
  add('DEU',div.deu);add('DEU',div.sourceDeu,div.source);
  add('divine-network-reserve',div.reserveSpent,div.source??'actor');
  if(['use-manifestation','use-delegated'].includes(div.kind))add('divine-manifestation-uses',div.combatUses??1,div.source??'actor');
  if(['use-delegated','use-kingdom'].includes(div.kind))add('divine-grant',1,div.source??'actor');
 }
 if(p.patronageEffect)add('accepted-patronage-blessing',1);
 return entries;
}
// The reserve ceiling never promises future consent. Even a fully funded
// recurring application may require a fresh independent permission per use.
export function combatRenewal(t){
 const requirements=[];
 if(t.covenantUse?.mode==='network')requirements.push('network-permissions');
 else if(t.covenantUse?.mode)requirements.push('pact-permission');
 else if(t.covenantUse)requirements.push('unspent-pact-harmony');
 const mode=t.mysticismUse?.mode;
 if(t.mysticismUse&&(!mode||mode==='blessing'))requirements.push('sacred-blessing');
 if(['mandate','sovereign','concord','theophany'].includes(mode))requirements.push('sacred-request');
 if(['concord','theophany'].includes(mode))requirements.push('concord-consent');
 if(['delegated','kingdom'].includes(t.godhoodUse?.mode))requirements.push('divine-grant');
 if(t.combat?.scaling==='patronage')requirements.push('patronage-blessing');
 return requirements;
}
// Pre-mitigation output is an actor-owned capability, not a hit prediction.
// Area delivery is the single aggregate output, never the full output per foe.
export function combatDelivery(plan){
 const c=plan.combat;
 if(c?.offense&&positive(c.offense.potentialDamage)&&['strike','area'].includes(c.kind))return {kind:c.kind==='area'?'aggregate-output':'output',amount:c.offense.potentialDamage,scope:'before-defence'};
 if(c?.kind==='strike'&&positive(c.bodilyOutput))return {kind:'output',amount:c.bodilyOutput,scope:'before-defence'};
 if(c?.kind==='guard'&&positive(c.counter?.capacity))return {kind:'counter-capacity',amount:c.counter.capacity,scope:'before-channel-limit'};
 return null;
}
export function combatCatalogue(s,a,prepare){
 const actor=s.actors[a],options=[];
 if(!actor.living||!actor.living.health.hp)return options;
 for(const [targetId,t] of Object.entries(s.targets)){
  const c=t.combat,x=t.context;
  if(targetId.startsWith('composed-combat-')||!c||!x||t.secret||x.actorId!==a||t.location!==actor.location||x.requiresKnowledge.some(k=>!actor.knowledge.includes(k)))continue;
  if(!x.uses&&!c.repeatable)continue;
  const system=c.kind==='position'&&c.mode==='soul-veiled'?'soul':c.kind==='track'?(t.arcaneUse?'arcane':'soul'):c.kind==='guard'&&c.mode==='counter'?counterDefinition(t)?.system:offensiveSystem(t)??(c.scaling==='native'&&c.kind==='battlefield'&&c.mode==='protect'?counterDefinition({...t,combat:{kind:'guard',mode:'counter',against:c.damageKind,scaling:c.scaling}})?.system:null);
  const plan=prepare(targetId),ready=!plan.reason;
  const funding=ready&&c.repeatable?fundingCeiling(s,a,plan):null,renewal=c.repeatable?combatRenewal(t):[],delivery=ready?combatDelivery(plan):null;
  options.push({targetId,description:x.description,kind:c.kind,...(c.kind==='strike'?{opponent:c.opponent}:{}),...(c.mode?{mode:c.mode}:{}),...(system?{system}:{}),...(c.damageKind?{channel:c.damageKind}:c.against?{channel:c.against}:{}),...(c.tempo?{tempo:c.tempo}:{}),...(c.reach!==undefined?{reach:c.reach}:{}),...(ready&&plan.combat.reinforcement?{reinforcement:plan.combat.reinforcement}:{}),...(ready&&plan.combat.contact?{contact:plan.combat.contact}:{}),...(ready&&plan.combat.kind==='reposition'?{movement:{from:plan.combat.from,to:plan.combat.to,distance:plan.combat.distance}}:{}),investment:c.investment??1,repeatable:c.repeatable===true,seconds:ready?plan.action.seconds:x.seconds,ready,...(ready?{expenditure:combatExpenditure(plan)}:{}),...(delivery?{delivery}:{}),...(ready&&plan.combat?.staminaGain?{staminaGain:plan.combat.staminaGain}:{}),...(ready&&plan.combat?.hpGain?{hpGain:plan.combat.hpGain}:{}),...(funding?{funding}: {}),...(renewal.length?{renewalRequired:renewal}:{})});
 }
 return options.sort((x,y)=>x.targetId<y.targetId?-1:x.targetId>y.targetId?1:0);
}
