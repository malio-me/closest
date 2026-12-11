// Tactical deliberation only reads the actor's own capabilities, goals and observations.
import {recurringCombat} from './combat-routine.mjs';
import {seedFormula} from './arcane-middle.mjs';
import {bladeConceptAllows} from './martial-depth.mjs';
import {knownNativeAchievementPressure} from './military-strategy.mjs';
import {pursuitTrails,pursuitContacts} from './combat-pursuit.mjs';
import {recoveryDefinition,relevantRecovery,recoveryUrgency,ownedCostPressure} from './combat-endurance.mjs';
import {tempoProfile,activeRecovery} from './combat-timing.mjs';
import {embodiedCapability} from './native-durability.mjs';
import {naturalRecovery} from './physical-health.mjs';
import {prepareDimensionalWard} from './dimensional-middle.mjs';
import {prepareBiologicalProtection} from './transmutation-middle.mjs';
import {sacredProtectionCapacity} from './mysticism-apex.mjs';
import {covenantProtectionCapacity} from './covenant-apex.mjs';
import {divineProtectionCapacity} from './godhood-middle.mjs';
// Preserve method identity across separately composed targets. A missed
// flame formula is not proof that every magical attack will miss.
function strikeMethod(t){
 const c=t?.combat;if(c?.kind!=='strike')return null;
 if(t.arcaneUse?.spell)return 'arcane:'+t.arcaneUse.spell+(t.arcaneUse.manifestation?':'+t.arcaneUse.manifestation:'');
 if(t.martialUse?.technique)return 'martial:'+t.martialUse.technique;
 // Recognise different applications of an owned anchor or inscription.
 // No hidden susceptibility or target identity enters this method key.
 if(t.dimensionalUse)return 'dimensional:'+t.dimensionalUse.application+':'+(t.dimensionalUse.anchor??'')+(t.dimensionalUse.authority?':authority':'');
 if(t.runicUse)return 'runic:'+t.runicUse.site+':'+t.runicUse.application;
 if(t.soulAccess?.form)return 'soul:'+t.soulAccess.form;
 if(t.transmutationUse)return 'genesis:'+t.transmutationUse.application;
 if(t.covenantUse)return 'covenant:'+t.covenantUse.pact+':'+(t.covenantUse.mode??'harmony');
 if(t.mysticismUse)return 'mysticism:'+t.mysticismUse.site+':'+(t.mysticismUse.mode??'blessing');
 if(t.godhoodUse)return 'godhood:'+t.godhoodUse.domain+':'+t.godhoodUse.mode;
 if(c.weapon)return 'weapon:'+c.weapon;
 if(c.damageKind==='kinetic')return 'unarmed:'+(c.forceCap??'unrestricted')+':'+(c.tempo??'ordinary');
 if(c.naturalForm)return 'natural:'+c.naturalForm;
 return null;
}
const observed=new Set(['attacked-hit','attacked-miss']);
const outgoing=new Set(['combat-hit','combat-miss','combat-countered','combat-suppressed','combat-staggered','combat-defeated']);
const horizon=90;
const present=(s,a,b)=>b!==a&&s.actors[b]?.location===s.actors[a].location;
const recent=(s,e)=>s.time-e.time<=horizon;
// Identify only a recognized formula used in an actual observed attack.
// For composite forms this is deliberately conservative: the native
// counter planner must confirm the exact funded foundation. No opponent
// manifestation records are enumerated to infer an unknown root.
function recognizedArcaneLayer(s,a,t){
 const u=t.arcaneUse;if(!u?.spell)return null;
 const form=['release','domain'].includes(u.manifestation)?u.manifestation:!u.manifestation&&(u.projection||s.arcaneSpells[u.spell]?.sustained)?'sustained':null;
 const spell=form==='sustained'&&typeof u.projection==='string'?u.projection:u.spell;
 return form&&s.arcaneSpells[spell]?.manual&&s.actors[a].knowledge.includes(s.arcaneSpells[spell].manual)?{form,spell}:null;
}
export function combatAwareness(s,a){
 const n=s.actors[a].agency,threats=new Map(),history=[],defences=[];
 for(let i=n.memory.length-1;i>=0;i--){
  const e=n.memory[i];if(!recent(s,e))continue;
  const t=s.targets[e.targetId],c=t?.combat;
  if(!['strike','area','control'].includes(c?.kind)&&!(c?.kind==='guard'&&c.redirect===true))continue;
  if(observed.has(e.outcome)&&(c.kind==='guard'&&c.redirect===true||(c.kind==='area'?c.opponents.includes(a):c.opponent===a))&&t.context.actorId===e.actorId&&present(s,a,e.actorId)&&t.location===s.actors[a].location&&!threats.has(e.actorId))threats.set(e.actorId,{actorId:e.actorId,kind:c.kind==='control'||c.kind==='guard'?'kinetic':c.damageKind,tempo:c.tempo,time:e.time,hit:e.outcome==='attacked-hit',...(t.martialUse||t.martialIntentUse?{martial:true}:{}),...(e.projectionContact?{projectionContact:e.projectionContact}:{}),...(recognizedArcaneLayer(s,a,t)?{arcaneLayerContact:recognizedArcaneLayer(s,a,t)}:{})});
  if(e.defence&&observed.has(e.outcome)&&present(s,a,e.actorId)&&t.location===s.actors[a].location)defences.push({opponent:e.actorId,kind:c.damageKind,...e.defence});
  if(c.kind==='strike'&&outgoing.has(e.outcome)&&e.actorId===a&&t.context.actorId===a&&t.location===s.actors[a].location)history.push({opponent:c.opponent,kind:c.damageKind,outcome:e.outcome,time:e.time,method:strikeMethod(t),targetId:e.targetId,investment:c.investment??1});
 }
 // A locally observed defeat ends that remembered threat until a later assault.
 for(const [id,t] of threats)if(history.some(e=>e.opponent===id&&e.outcome==='combat-defeated'&&e.time>=t.time))threats.delete(id);
 for(const e of pursuitContacts(s,a))if(!threats.has(e.actorId))threats.set(e.actorId,{actorId:e.actorId,time:e.time,hit:false});
 return {threats,history,defences,trails:pursuitTrails(s,a)};
}
export function tacticalAllowed(s,a,g,awareness){
 const t=s.targets[g.targetId];
 if(g.tactic==='retreat')return awareness.threats.size>0&&t.location===s.actors[a].location;
 if(g.tactic==='pursuit')return awareness.trails.some(x=>x.targetId===g.targetId)&&!awareness.threats.size;
 // No remote pursuit based on hidden enemy coordinates.
 if(t.combat&&t.location!==s.actors[a].location)return false;
 return true;
}
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const costPressure=ownedCostPressure;
// Recognising a pattern is not the same as possessing a stronger attack.
// Actual observed experience and temperament influence how much weight a
// combatant gives its own prior failures; never inspect hidden enemy stats.
function adaptation(awareness,opponent,traits){
 const attempts=awareness.history.filter(e=>e.opponent===opponent).slice(0,3);
 const failures=attempts.filter(e=>['combat-countered','combat-suppressed','combat-miss'].includes(e.outcome)).length;
 return Math.floor(Math.max(0,failures-1)*(traits.diligence+traits.caution)/20);
}
// In the open-space pilot, only already observed and still present
// assailants participate in the choice. Do not inspect their capabilities,
// reserve balances, hidden actors or remote positions.
function spatialChange(s,a,c,awareness){
 if(!s.actors[a].combatCoordinates)return null;
 // The last witnessed projected contact is also a known danger point,
 // even when the practitioner's physical body is elsewhere. It is an
 // observation, not a read of the rival's current private deployment.
 const known=[...awareness.threats.entries()].filter(([b])=>present(s,a,b)).flatMap(([b,cue])=>[s.actors[b].combatCoordinates,cue.projectionContact?.point]).filter(Boolean);
 if(!known.length)return null;
 const nearest=p=>Math.min(...known.map(x=>Math.hypot(p.x-x.x,p.y-x.y)));
 return nearest(c.to)-nearest(c.from);
}
 // Repeated observed failures against a present foe are evidence of danger,
 // not a measurement of its hidden rank. Count only the most recent attempts.
 function failedResistance(awareness){
  return Math.max(0,...[...awareness.threats.keys()].map(id=>{
   const attempts=awareness.history.filter(e=>e.opponent===id).slice(0,3);
   return attempts.filter(e=>['combat-countered','combat-suppressed','combat-miss'].includes(e.outcome)).length;
  }));
 }

// Previously acquired expressions and a first proposed personal design
// can compete as reactive preparations. Own proof and authorship precede
// first expression; the native planner owns every additional gate.
export function arcaneTacticalForm(s,a,t){
 const p=t.arcane,m=s.arcane?.[a];
 if(!p||!m||p.law!==m.law||s.embodiedAscension!==true)return null;
 const form={'raise-release':'release','raise-domain':'domain','raise-world':'world','sustain-spell':'projection'}[p.kind];
 if(!form)return null;
 const records=form==='world'?m.apex?.personalWorlds:form==='release'?m.advanced?.personalReleases:form==='projection'?m.middle?.personalProjections:m.advanced?.personalDomains,x=records?.[p.subject];
 if(x)return form;
 if(!p.expression||!p.subject?.startsWith('original-spell-')||!m.spells[p.subject]?.proven||(form==='projection'?(p.expression.mode==='seed'?!seedFormula(p.subject,s.arcaneSpells[p.subject]):p.expression.mode!=='projection'||!s.arcaneSpells[p.subject]?.sustained):!m.advanced?.integrated?.includes(p.subject))||!s.actors[a].knowledge.includes(s.arcaneSpells[p.subject]?.manual)||!s.world?.entities[p.subject]?.links.some(v=>v.kind==='actor'&&v.id===a))return null;
 return form;
}
export function tacticalAdjustment(s,a,g,p,awareness){
 const actor=s.actors[a],n=actor.agency,h=actor.living.health,c=s.targets[g.targetId].combat,traits=n.personality;
 const hurt=Math.floor(100*(h.maxHp-h.hp)/h.maxHp),threat=awareness.threats.size>0;
 const reputation=knownNativeAchievementPressure(s,a,x=>awareness.threats.has(x.actor));
 const fear=Math.max(reputation,...[...awareness.threats.keys()].map(k=>n.relationships[k]?.fear??0));
 const caution=traits.caution,stress=Math.floor((hurt+caution+fear)/3),exhausted=Number.isSafeInteger(h.stamina)&&h.stamina<=Math.floor(h.maxStamina/10);
 let score=0;
 if(g.tactic==='pursuit')return traits.ambition-caution-hurt+20-Math.min(20,p.action.seconds)-costPressure(s,a,p);
 // A paid geometric preparation competes with direct action; do not
 // activate or move a projection when a cautious caster prefers safety.
 if(g.tactic==='projection-guidance')return 30+Math.floor((traits.ambition-caution)/2)-hurt-Math.min(20,p.action.seconds)-costPressure(s,a,p);
 if(g.tactic==='projection-restoration')return 40+Math.floor((traits.ambition-caution)/2)+Math.floor(traits.diligence/10)-hurt-Math.min(20,p.action.seconds)-costPressure(s,a,p);
 if(g.tactic==='projection-severance')return 70+Math.floor((caution+traits.diligence)/4)-Math.floor(hurt/2)-Math.min(20,p.action.seconds)-costPressure(s,a,p);
 if(g.tactic==='world-layer-resistance')return 65+Math.floor((traits.ambition+traits.diligence)/4)-Math.floor(hurt/2)-Math.min(20,p.action.seconds)-costPressure(s,a,p);
 if(g.tactic==='world-layer-overwrite')return 75+Math.floor((traits.ambition+traits.diligence)/4)-Math.floor(hurt/2)-Math.min(20,p.action.seconds)-costPressure(s,a,p);
 if(g.tactic==='retreat')return hurt+Math.floor(hurt*caution/100)+caution+fear-70-Math.floor(traits.ambition/2)+(exhausted?40:0)+failedResistance(awareness)*Math.floor((caution+traits.diligence)/5)-Math.min(20,p.action.seconds)-costPressure(s,a,p);
 if(!c){
  const d=recoveryDefinition(s,a,s.targets[g.targetId]);
  if(threat&&d&&relevantRecovery(s,a,d,awareness.threats,awareness.recoveryApplications,awareness.nativeOptions)){
   const urgency=recoveryUrgency(s,a,d,p);
   // Restore scarce native resources, but expose oneself to the time and
   // actual cost of the chosen action. High balances favour combat instead.
   return urgency+Math.floor(caution/5)-35-Math.min(20,p.action.seconds)-costPressure(s,a,p);
  }
  if(threat&&s.embodiedAscension===true&&(s.targets[g.targetId].arcane?.kind==='form-mana-barrier'||s.targets[g.targetId].soul?.kind==='raise-soul-ward'||s.targets[g.targetId].dimensional?.kind==='raise-boundary'&&!p.dimensional?.proof||s.targets[g.targetId].transmutation?.kind==='activate-adaptation'&&s.transmutation[a]?.proofs.includes('adaptation'))){
   const channels=s.targets[g.targetId].arcane?['magical']:s.targets[g.targetId].soul?['spiritual']:s.targets[g.targetId].transmutation?[s.targets[g.targetId].transmutation.subject]:['kinetic','magical'],matched=[...awareness.threats.values()].some(x=>channels.includes(x.kind));
   // A funded continuing ward is worth more than a single interception,
   // particularly to a cautious practitioner. Funding and formation time
   // still compete with immediate defence and other goals.
   return matched?65+Math.floor(caution/2)-costPressure(s,a,p)-Math.min(20,p.action.seconds):-100;
  }
  const arcaneForm=arcaneTacticalForm(s,a,s.targets[g.targetId]);
  if(threat&&arcaneForm){
   const magical=[...awareness.threats.values()].some(x=>x.kind==='magical');
   if(!magical&&traits.ambition<=caution)return -100;
   const target=s.targets[g.targetId].arcane,m=s.arcane[a],records=arcaneForm==='world'?m.apex?.personalWorlds:arcaneForm==='release'?m.advanced?.personalReleases:arcaneForm==='projection'?m.middle?.personalProjections:m.advanced?.personalDomains,learned=arcaneForm==='projection'?records?.[target.subject]?.uses>0:records?.[target.subject]?.witnessed.includes(target.subject);
   // Novel expression has an uncertainty cost. Temperament distinguishes
   // spatially distributed preparation from a mobile close-body mantle.
   const style=target.expression?.mode==='relay'?Math.floor((caution-traits.ambition)/8):0;
   return 35+Math.floor(traits.ambition/2)+Math.floor(traits.diligence/5)+(magical&&['domain','world'].includes(arcaneForm)?Math.floor(caution/3):0)+(learned?5:-5)+style-costPressure(s,a,p)-Math.min(20,p.action.seconds);
  }
  if(threat&&s.embodiedAscension===true&&(s.targets[g.targetId].mysticism?.kind==='sanctify'||s.targets[g.targetId].godhood?.kind==='fortify-manifestation')){
   return [...awareness.threats.values()].some(x=>['magical','spiritual'].includes(x.kind))?60+Math.floor(caution/2)-costPressure(s,a,p)-Math.min(20,p.action.seconds):-100;
  }
  if(threat&&s.embodiedAscension===true&&s.targets[g.targetId].martial?.kind==='raise-personal-blades'){const method=s.martialTechniques[s.targets[g.targetId].martial.subject],effect=method?.bladeConcept?.effect,kinetic=[...awareness.threats.values()].some(x=>x.kind==='kinetic'),crowd=awareness.threats.size>=2;const guarded=[...awareness.threats.keys()].some(id=>s.actors[id]?.combatGuard?.until>s.time);const martial=[...awareness.threats.values()].some(x=>x.martial||x.martialPreparation);if(method?.bodyForm?.focus==='guard'&&!kinetic)return -100;if(effect&&!((kinetic&&(bladeConceptAllows(s,method,'ward')||bladeConceptAllows(s,method,'redirection')))||(crowd&&bladeConceptAllows(s,method,'sweep'))||(guarded&&bladeConceptAllows(s,method,'sever'))||(martial&&bladeConceptAllows(s,method,'hunger'))||(threat&&bladeConceptAllows(s,method,'binding'))||(threat&&bladeConceptAllows(s,method,'displacement'))))return -100;return 35+Math.floor(traits.ambition/2)+Math.floor(traits.diligence/5)+(effect==='ward'||method?.bodyForm?.focus==='guard'?Math.floor(caution/4):effect==='sweep'?10:0)-costPressure(s,a,p)-Math.min(20,p.action.seconds);}
  if(threat&&s.embodiedAscension===true&&(s.targets[g.targetId].mysticism?.kind==='manifest'||s.targets[g.targetId].godhood?.kind==='manifest-authority'))return 35+Math.floor(traits.ambition/2)+Math.floor(traits.diligence/5)-costPressure(s,a,p)-Math.min(20,p.action.seconds);
  if(threat&&s.embodiedAscension===true&&s.targets[g.targetId].transmutation?.kind==='activate-metamorphosis'&&s.transmutation[a]?.proofs.includes('metamorphosis')){
   return 35+Math.floor(traits.ambition/2)+Math.floor(traits.diligence/5)-Math.floor(caution/4)-costPressure(s,a,p)-Math.min(20,p.action.seconds);
  }
  if(threat)score+=g.intent==='rest'||g.intent==='treat'?hurt-25:-35;return score-costPressure(s,a,p);
 }
 if(c.kind==='recover'){
  if(activeRecovery(s,a))return 70+Math.min(30,activeRecovery(s,a).until-s.time)*2-costPressure(s,a,p);
  const healing=p.combat?.hpGain??0,stamina=p.combat?.staminaGain??0;
  const lowStamina=stamina>0&&h.stamina<=Math.floor(h.maxStamina/4);
  if(!lowStamina&&!healing)return -100;
  const urgency=s.embodiedAscension===true&&lowStamina?Math.max(0,25-Math.floor(100*h.stamina/h.maxStamina))*3:0;
  const recoveryValue=healing?Math.floor(100*healing/Math.max(1,h.maxHp-h.hp))+Math.floor(hurt*caution/100):0;
  return (lowStamina?45:0)+Math.floor(caution/4)+urgency+recoveryValue-Math.min(20,p.action.seconds);
 }
 if(c.kind==='reposition'){
  const change=spatialChange(s,a,c,awareness);
  if(change===null||change===0)return -90-costPressure(s,a,p);
  const retreat=hurt>=40||exhausted||failedResistance(awareness)>=2;
  const preference=retreat?caution+hurt+fear:traits.ambition-caution;
  // Choose an available authored route, not a teleport or guaranteed
  // escape. Time and physical expenditure still compete with striking.
  score+=(change>0?(retreat?preference:Math.max(-50,-preference)):(retreat?-preference:35+preference));
 }else if(c.kind==='team'){
  // Explicit ally-support goals express cooperation; never infer a private alliance.
  if(c.mode==='cover')score+=Math.floor(traits.compassion/2)+(threat?10:0)-Math.floor(hurt/3);
  else score+=Math.floor(traits.diligence/3)+(threat?15:0);
 }else if(c.kind==='position'){
  score+=c.mode==='soul-veiled'?([...awareness.threats.values()].some(x=>x.kind==='spiritual')?stress+Math.floor(caution/4):-60):c.mode==='sheltered'?(threat?stress+Math.floor(hurt/2):0):(awareness.threats.has(c.opponent)?20:0)+Math.floor((traits.ambition-caution)/5);
 }else if(c.kind==='reinforce'){
  score+=threat?15+Math.floor(traits.ambition/3):-60;
 }else if(c.kind==='guard'){
  if(threat){score+=20+stress;const latest=[...awareness.threats.values()].sort((x,y)=>y.time-x.time)[0];
   if(c.mode==='counter')score+=c.against===latest.kind?45:-35;
   if(c.mode==='brace'&&latest.kind==='kinetic')score+=10;
   if(c.mode==='evade'&&hurt>40)score+=15;
   // Recent experienced penetration of this defence reduces confidence in
   // repeating it. Read only the actor's own observed wounds, not incoming
   // hidden output or another actor's reserves. A cautious or stubborn
   // practitioner may still prefer defence; no forced action switch.
   if(s.embodiedAscension===true){
    const trials=(awareness.defences??[]).filter(d=>d.opponent===latest.actorId&&d.kind===latest.kind&&d.mode===c.mode).slice(0,3);
    const penetrated=trials.filter(d=>d.damage>0);
    if(penetrated.length>=2){
     const loss=penetrated.reduce((sum,d)=>sum+d.damage,0);
     const severity=Math.min(30,Math.floor(100*loss/h.maxHp));
     score-=Math.min(75,severity+Math.floor((penetrated.length-1)*(traits.diligence+traits.ambition)/6));
    }
   }
   if(s.embodiedAscension===true&&latest.martialPreparation&&c.mode==='counter'&&p.combat?.counter?.system==='martial'){
    // Judge the capacity of one's own prepared interception relative to
    // one's own durable body, not the undisclosed attack output. Visible
    // concentration and caution may justify committing additional force.
    const resistance=Math.max(1,embodiedCapability(s,a).resistance);
    const strength=Math.min(100,Math.floor(100*p.combat.counter.capacity/resistance));
    score+=Math.floor(strength*(latest.concentrated?80:35)/100)+Math.floor(caution/4);
   }
   // Only the actor's own existing paid ward informs this preference.
   // An imminent visible cast, a depleted barrier or serious injury can
   // still make a separate interception the sensible choice.
   const barrier=s.arcane?.[a]?.barrier;
   const soul=s.souls?.[a],funded=latest.kind==='magical'&&barrier?.until>s.time&&barrier.remaining>0&&actor.mana>=2&&s.arcane[a].stability||latest.kind==='spiritual'&&soul?.ward?.until>=s.time&&soul.su>=2&&soul.coherence>0&&soul.integrity>0&&soul.consciousness>0||['kinetic','magical'].includes(latest.kind)&&!!prepareDimensionalWard(s,a,{location:actor.location},0)||!!latest.kind&&prepareBiologicalProtection(s,a,{location:actor.location},0)?.adapt===latest.kind||sacredProtectionCapacity(s,a,latest.kind)>0||covenantProtectionCapacity(s,a,latest.kind)>0||divineProtectionCapacity(s,a,latest.kind)>0;
   if(s.embodiedAscension===true&&!latest.preparing&&funded)
    score-=Math.max(0,30-Math.floor(caution/5)-Math.floor(hurt/3));
  }else score-=15;
 }else if(c.kind==='area'){
  const known=c.opponents.filter(id=>awareness.threats.has(id));score+=Math.min(50,known.length*15)-Math.floor(hurt*caution/150);
 }else if(c.kind==='control'){
  if(c.mode==='surrender')score+=caution+hurt+fear-traits.ambition;
  if(['grapple','disarm','sever-guard','devour-vital','bind-intent','displace-intent'].includes(c.mode)&&awareness.threats.has(c.opponent)){
   score+=Math.floor((traits.ambition+caution)/4);
   if(c.mode==='displace-intent')score+=Math.floor((caution+traits.compassion)/5);
   // Actual blocked contact can justify switching to restraint instead of
   // striking harder. Individual caution, compassion and diligence affect
   // that preference. The physical contest still determines feasibility.
   if(c.mode==='grapple'||c.mode==='bind-intent'){
    if(c.mode==='bind-intent')score+=Math.floor(traits.compassion/4);
    const blocked=awareness.history.filter(e=>e.opponent===c.opponent).slice(0,3).filter(e=>e.outcome==='combat-countered').length;
    score+=Math.floor(blocked*(traits.compassion+traits.diligence)/12);
   }
  }
  if(c.mode==='capture'&&p.combat.acceptedSurrender)score+=traits.compassion+traits.ambition;
 }else if(c.kind==='strike'){
  const foe=awareness.threats.get(c.opponent),rel=n.relationships[c.opponent];
  if(foe){score+=25+Math.floor((rel?.resentment??0)/4);const until=foe.time+(tempoProfile(foe.tempo)?.recovery??0);
   if(!foe.preparing&&until>=s.time+p.action.seconds){
    // Actual observed openings plus earned reflexes, not a free earlier
    // turn. Initiative depends on motive; a hesitant actor may decline.
    const body=embodiedCapability(s,a);
    const initiative=Math.floor((traits.ambition-traits.caution)/10);
    score+=25+initiative+Math.min(8,body.reflexes??0);
   }
  }
  const method=strikeMethod(s.targets[g.targetId]);
  const recentAttempt=awareness.history.find(e=>e.opponent===c.opponent&&e.kind===c.damageKind&&(!method||!e.method||e.method===method));
  // A known channel obstruction remains a caution even when changing
  // formulae; ordinary misses only tell us about the attempted method.
  if(method&&!recentAttempt&&awareness.history.some(e=>e.opponent===c.opponent&&e.kind===c.damageKind&&['combat-countered','combat-suppressed'].includes(e.outcome)))score-=10;
  if(recentAttempt?.outcome==='combat-countered')score-=35-12*((c.investment??1)-1);
  if(recentAttempt?.outcome==='combat-suppressed')score-=40-8*((c.investment??1)-1);
  // Known alternative channels are considered from one's own observed results,
  // never a target's private susceptibility or current resource balance.
  if(awareness.history.some(e=>e.opponent===c.opponent&&e.kind!==c.damageKind&&['combat-countered','combat-suppressed'].includes(e.outcome))&&!recentAttempt)score+=12;
  if(recentAttempt?.outcome==='combat-miss')score-=15;
  const learning=adaptation(awareness,c.opponent,traits);
  if(recentAttempt&&['combat-countered','combat-suppressed','combat-miss'].includes(recentAttempt.outcome))score-=learning;
  else if(!recentAttempt)score+=learning;
  if(recentAttempt?.outcome==='combat-hit')score+=8;
  // Compare the practitioner's own known failed paid releases with
  // today's feasible application, never the rival's hidden resistance.
  // A substantially stronger application deserves a fresh attempt,
  // rather than repeatedly choosing nominally cheap stopped attacks.
  const ownUse=s.targets[g.targetId].martialUse;
  if(s.embodiedAscension===true&&p.combat?.offense?.system==='martial'&&['projection','intent','manifestation'].includes(ownUse?.application)){
   const stopped=awareness.history.filter(e=>e.opponent===c.opponent&&e.kind===c.damageKind&&e.outcome==='combat-countered').slice(0,3);
   const previous=stopped.map(e=>{
    const u=s.targets[e.targetId]?.martialUse;
    return ['projection','intent','manifestation'].includes(u?.application)?(s.martialTechniques[u.technique]?.vitalCost??0)*e.investment:0;
   });
   const attempted=Math.max(0,...previous),energy=(s.martialTechniques[ownUse.technique]?.vitalCost??0)*(c.investment??1);
   if(attempted>0){
    const improvement=Math.floor(100*(energy-attempted)/attempted);
    score+=improvement>0?Math.min(55,18+Math.floor(improvement*(traits.diligence+traits.ambition)/400)): -Math.floor((traits.diligence+traits.ambition)/8);
   }
  }
  // All other native methods can also concentrate a known failed release.
  // Only the actor's own observed method and investment enter this choice.
  if(s.embodiedAscension===true&&method&&p.combat?.offense?.system&&p.combat.offense.system!=='martial'){
   const stopped=awareness.history.filter(e=>e.opponent===c.opponent&&e.method===method&&e.outcome==='combat-countered').slice(0,3);
   const attempted=Math.max(0,...stopped.map(e=>e.investment)),funding=c.investment??1;
   if(attempted>0)score+=funding>attempted?Math.min(45,10+Math.floor((funding-attempted)*(traits.ambition+traits.diligence)/10)):-Math.floor((traits.diligence+traits.caution)/12);
  }
  if(awareness.history.some(e=>e.opponent===c.opponent&&e.outcome==='combat-staggered'&&e.time+4>=s.time+p.action.seconds))score+=20;
  if(c.tempo==='heavy')score+=Math.floor((traits.ambition-caution)/4)-Math.floor(hurt/5);
  if(c.tempo==='quick'&&threat)score+=Math.floor(stress/3);
  score-=Math.floor(hurt*caution/150);
 }
 if((c.investment??1)>1){const extra=c.investment-1;score+=extra*(Math.floor((traits.ambition-caution)/12)+(threat?4:-8));}
 return clamp(score,-150,200)-costPressure(s,a,p)-Math.min(20,p.action.seconds);
}
export function tacticalOutcome(result){
 const c=result.combat;
 if(c?.kind!=='strike')return null;
 if(!c.hit)return (c.authorityPressure?c.authorityPressure==='suppressed':c.authorityContest?.outcome==='suppressed'||c.domainContest?.outcome==='suppressed')?'combat-suppressed':'combat-miss';
 if(c.incapacitated)return 'combat-defeated';
 if(c.staggered)return 'combat-staggered';
 // Compare actual intercepted output with delivered output, not HP lost.
 // A nearly defeated target's small remaining HP is not evidence of strong
 // resistance. Conversely, a fully stopped attack reveals a real obstacle.
 const impact=c.impact;
 if(c.damage===0||c.counter?.absorbed>0||c.guard==='brace'||c.coordination?.absorbed>0||
    impact?.nativeAbsorbed>0&&impact.nativeAbsorbed>=impact.delivered)return 'combat-countered';
 return 'combat-hit';
}

export function reactiveCombatGoals(s,a,contactAwareness){
 const actor=s.actors[a],n=actor.agency;
 if(!n.combatTactics)return [];
 const observed=contactAwareness??combatAwareness(s,a),recovering=!!activeRecovery(s,a);
 if(!observed.threats.size&&!recovering&&!observed.trails.length)return [];
 const actions=Object.entries(s.targets).filter(([id,t])=>{
  // Committed contextual targets are historical receipts, not authored
  // preferences. Recompose them in the fallback so an earlier guard cannot
  // permanently crowd out a newly feasible strike or movement.
  if(id.startsWith('composed-combat-')||id.startsWith('combat-breath-')||t.secret||!recurringCombat(t)||t.context.actorId!==a||t.location!==actor.location||t.context.requiresKnowledge.some(k=>!actor.knowledge.includes(k))||n.goals.some(g=>g.targetId===id&&g.intent==='attempt'))return false;
  const c=t.combat;
  if(c.kind==='recover')return recovering||observed.threats.size>0&&(Number.isSafeInteger(actor.living.health.stamina)&&actor.living.health.stamina<=Math.floor(actor.living.health.maxStamina/4)||naturalRecovery(s,a,t.context.seconds)>0);
  if(!observed.threats.size)return false;
  if(c.kind==='reinforce')return observed.threats.size>0;
  if(c.kind==='guard')return c.mode!=='counter'||[...observed.threats.values()].some(x=>x.kind===c.against);
  if(c.kind==='strike')return observed.threats.has(c.opponent);
  if(c.kind==='control'&&['grapple','disarm','sever-guard','devour-vital','bind-intent','displace-intent'].includes(c.mode))return observed.threats.has(c.opponent);
  if(c.kind==='reposition')return spatialChange(s,a,c,observed)!==null;
  if(c.kind==='position'&&c.mode==='soul-veiled')return [...observed.threats.values()].some(x=>x.kind==='spiritual');
  // Never generate a reactive area attack that also includes unobserved actors.
  return c.kind==='area'&&c.opponents.every(b=>observed.threats.has(b));
 }).map(([targetId,t])=>({id:targetId,source:'combat',targetId,intent:'attempt',motive:'survival',priority:20,repeat:true,done:false}));
 if(observed.threats.size)for(const [targetId,t] of Object.entries(s.targets)){
  const d=recoveryDefinition(s,a,t);
  const local=s.embodiedAscension===true&&!t.secret&&!t.opportunity&&t.location===actor.location;
  const arcane=local&&(t.arcane?.kind==='form-mana-barrier'&&t.arcane.law===s.arcane?.[a]?.law&&[...observed.threats.values()].some(x=>x.kind==='magical')||!!arcaneTacticalForm(s,a,t));
  const spiritual=local&&t.soul?.kind==='raise-soul-ward'&&t.soul.law===s.souls?.[a]?.law&&[...observed.threats.values()].some(x=>x.kind==='spiritual');
  const spatial=local&&t.dimensional?.kind==='raise-boundary'&&t.dimensional.law===s.dimensional?.[a]?.law&&s.dimensional[a].proofs.includes('boundary')&&[...observed.threats.values()].some(x=>['kinetic','magical'].includes(x.kind));
  const genesis=s.transmutation?.[a],g=t.transmutation;
  const adaptation=local&&g?.kind==='activate-adaptation'&&g.law===genesis?.law&&genesis.proofs.includes('adaptation')&&[...observed.threats.values()].some(x=>x.kind===g.subject);
  const form=local&&g?.kind==='activate-metamorphosis'&&g.law===genesis?.law&&genesis.proofs.includes('metamorphosis');
  const sacred=s.mysticism?.[a],divine=s.divineFirmaments?.[a],req=s.mysticismRequests?.[a],ms=t.mysticism,gd=t.godhood;
  const approved=local&&!!ms&&!!sacred&&ms.law===sacred.law&&req?.status==='approved'&&req.site===ms?.site&&(ms.kind==='manifest'&&sacred.proofs.length>=6&&req.purpose==='manifestation'||ms.kind==='sanctify'&&sacred.proofs.length>=8&&req.purpose==='sanctification');
  const authority=local&&gd?.law===divine?.law&&divine?.proofs.length>=7&&gd.subject===divine.domain&&['manifest-authority','fortify-manifestation'].includes(gd.kind);
  const blades=local&&t.martial?.kind==='raise-personal-blades'&&s.martialTechniques?.[t.martial.subject]?.personalBlade===a&&s.martial?.[a]?.depth?.techniques[t.martial.subject]?.proven;
  const barrier=blades||arcane||spiritual||spatial||adaptation||form||approved||authority,intent=blades?'cultivate-martial':arcane?'cultivate-arcane':spiritual?'cultivate-soul':spatial?'cultivate-dimensional':adaptation||form?'cultivate-transmutation':approved?'cultivate-mysticism':authority?'cultivate-godhood':d?.intent;
  if(!intent||!barrier&&!relevantRecovery(s,a,d,observed.threats,observed.recoveryApplications,observed.nativeOptions)||n.goals.some(g=>g.targetId===targetId&&g.intent===intent))continue;
  // A prior contextual personal exercise remains portable, but should
  // not mask an available direct attack at healthy reserves.
  if(d&&targetId.startsWith('native-training-')&&s.embodiedAscension===true&&!observed.recoveryApplications?.length){
   const current=d.resource==='mana'?actor.mana:d.resource==='vital'?s.martial?.[a]?.vital:d.resource==='SU'?s.souls?.[a]?.su:undefined;
   if(Number.isSafeInteger(current)&&current>t[d.system].effort*5)continue;
  }
  actions.push({id:targetId,source:'combat',targetId,intent,motive:'survival',priority:20,repeat:true,done:false});
 }
 // Self-preservation does not require a pre-authored retreat goal. A cautious
 // combatant may consider an already known local route, not an invented safe
 // destination. The shared movement planner still determines feasibility.
 const h=actor.living.health;
 if(observed.threats.size&&(h.hp<=Math.floor(h.maxHp*0.4)||Number.isSafeInteger(h.stamina)&&h.stamina<=Math.floor(h.maxStamina/10)||failedResistance(observed)>=2)){
  for(const [targetId,t] of Object.entries(s.targets)){
   const route=t.travel;
   if(!route||t.secret||t.location!==actor.location||route.to===actor.location||!route.knowledge||!actor.knowledge.includes(route.knowledge)||n.goals.some(g=>!g.done&&g.targetId===targetId&&g.intent==='move'))continue;
   actions.push({id:targetId,source:'combat',targetId,intent:'move',tactic:'retreat',motive:'survival',priority:20,repeat:true,done:false});
  }
 }
 // Pursuit is a choice, never a compelled response to flight.
 if(!observed.threats.size&&!recovering&&n.personality.ambition>=n.personality.caution+20&&h.hp>Math.floor(h.maxHp/2)){
  for(const targetId of new Set(observed.trails.map(x=>x.targetId))){
   if(n.goals.some(g=>!g.done&&g.targetId===targetId&&g.intent==='move'))continue;
   actions.push({id:targetId,source:'combat',targetId,intent:'move',tactic:'pursuit',motive:'survival',priority:20,repeat:true,done:false});
  }
 }
 return actions;
}
