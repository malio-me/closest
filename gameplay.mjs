// Trusted campaign host: one player action plus a bounded number of autonomous
// turns, committed atomically via the existing provider revision contract.
import {decodeCurrent as decode,digest} from './cloud-adapter.mjs';
import {currentRulesReason,resolve,resolveEncounter,resolveWithinTime,resolveScheduledNpcTurn,waitDuration,contextualRoutineTarget,validSustained,validate,view,gameplaySceneData,gameplayReceiptData,nativeProgressionOptions,inspectCombatComposition,inspectOriginalFormula,inspectArcaneManifestation,inspectNativeApplications,inspectSpellApplications,inspectFormulaShare,inspectFormulaOffers,inspectSpellApplication,inspectOriginalTechnique,inspectOriginalRunic,inspectRunicApplication,inspectTechniqueApplication,inspectSoulMethod,inspectSoulMethodApplication,inspectSoulStudy,inspectSpatialMethod,inspectSpatialMethodApplication,inspectSpatialStudy,inspectGenesisMethod,inspectGenesisMethodApplication,inspectGenesisStudy,inspectMysticMethod,inspectMysticMethodApplication,inspectMysticStudy,inspectCovenantMethod,inspectCovenantReuse,inspectDivineMethod,inspectDivineMethodApplication,continuityOptions,inspectPatronageActions,inspectCivicOrders,inspectOrganisationAction,inspectLocalActions,inspectOriginalPhysical as physicalOptions,inspectOriginalManuscript as manuscriptOptions,inspectWorkshop as workshopOptions} from './engine.mjs';
import {careerView} from './professions.mjs';
import {partyView} from './adventurer-contracts.mjs';
import {familyDependents,personalBonds,familyPlans} from './families.mjs';
import {validDialogue,contextualDialogue} from './dialogue.mjs';
import {eventView} from './world-events.mjs';
import {activeCombatGuard,activeControl} from './combat.mjs';
import {activeRecovery} from './combat-timing.mjs';
import {contextualWindows,actionWindows} from './system-windows.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
function eligible(s,q,principal){
 return q&&typeof q==='object'&&own(s.actors,q.actorId)&&(q.inputs?.npcDecision!==undefined?contextualDialogue(s,q,principal):s.actors[q.actorId].controller===principal)&&!s.actors[q.actorId].agency&&!['gm-register','gm-reveal','gm-populate','gm-expand','npc-turn'].includes(q.intent);
}
function budget(value){if(!Number.isSafeInteger(value)||value<0||value>5)throw Error('invalid world turn budget');return value;}
function projection(s,actorId,principal,selection={},data=gameplaySceneData(s,actorId,principal)){
 const v=data.view,world=data.world;
 const noble=(v.families??[]).some(x=>s.world?.entities?.[x.id]?.kind==='noble-house');
 const academies=(v.memberships??[]).filter(x=>s.world?.entities?.[x.id]?.kind==='academy');
 return {campaignId:s.campaignId,actorId,rulesVersion:s.rulesVersion,revision:s.revision,time:s.time,location:s.actors[actorId].location,...(world.date?{date:world.date}:{}),status:contextualWindows(v,{...selection,noble,academies,actorId,localOptions:data.local?.options,administration:data.administration}),facts:world.facts,...(v.background?{background:v.background}:{}),...(v.persona?{persona:v.persona}:{}),conversation:v.localConversation??[],recentDialogue:v.recentDialogue??[],...(v.socialObligations?.length?{obligations:v.socialObligations}:{}),...(v.personalBonds?.length?{personalBonds:v.personalBonds}:{}),...(v.familyPlans?.length?{familyPlans:v.familyPlans}:{}),...(v.familyDependents?.length?{familyDependents:v.familyDependents}:{}),...(v.socialParents?.length?{socialParents:v.socialParents}:{}),...(v.socialChildren?.length?{socialChildren:v.socialChildren}:{}),...(v.mentorships?.length?{mentorships:v.mentorships}:{}),...(v.mentorshipOptions?.length?{mentorshipOptions:v.mentorshipOptions}:{}),...(v.party?.length?{party:v.party}:{}),...(v.partyInvitations?.length?{partyInvitations:v.partyInvitations}:{}),...(v.localExpeditions?.length?{expeditions:v.localExpeditions}:{}),...(v.partyExpenses?.length?{partyExpenses:v.partyExpenses}:{})};
}
export function inspectPhysicalDesign(snapshot,campaignId,principal,actorId,design,materials){return physicalOptions(decode(snapshot.text,campaignId),actorId,principal,design,materials);}
export function inspectManuscriptDesign(snapshot,campaignId,principal,actorId,design,materials){return manuscriptOptions(decode(snapshot.text,campaignId),actorId,principal,design,materials);}
export function inspectWorkshop(snapshot,campaignId,principal,actorId,targetId,materials){return workshopOptions(decode(snapshot.text,campaignId),actorId,principal,targetId,materials);}
export function inspectCivic(snapshot,campaignId,principal,actorId){return inspectCivicOrders(decode(snapshot.text,campaignId),actorId,principal);}
// Same read-only local record for civic and institutional responsibilities.
export const inspectInstitutions=inspectCivic;
export function inspectOrganisation(snapshot,campaignId,principal,actorId,targetId,intent,inputs){return inspectOrganisationAction(decode(snapshot.text,campaignId),actorId,principal,targetId,intent,inputs);}
export function inspectPatronage(snapshot,campaignId,principal,actorId){return inspectPatronageActions(decode(snapshot.text,campaignId),actorId,principal);}
export function inspectContinuity(snapshot,campaignId,principal,actorId){
 const s=decode(snapshot.text,campaignId);return {revision:s.revision,time:s.time,...continuityOptions(s,actorId,principal)};
}
// Selection is a view change, not an action, ownership transfer or clock
// advance. Each perspective has its own current knowledge and status.
export function selectContinuityPerspective(snapshot,campaignId,principal,actorId,destination){
 const s=decode(snapshot.text,campaignId),links=continuityOptions(s,actorId,principal).links;
 if(!links.some(x=>x.actorId===destination))throw Error('continuity-perspective');
 return {actorId:destination,...projection(s,destination,principal),continuity:continuityOptions(s,destination,principal)};
}
export function inspectLocalGameplay(snapshot,campaignId,principal,actorId){return inspectLocalActions(decode(snapshot.text,campaignId),actorId,principal);}
// One coherent player-scoped snapshot for a freeform narrative turn.
export function inspectScene(snapshot,campaignId,principal,actorId,selection){
 const s=decode(snapshot.text,campaignId);
 if(!own(s.actors,actorId)||s.actors[actorId].agency||s.actors[actorId].controller!==principal)throw Error('unauthorized');
 const data=gameplaySceneData(s,actorId,principal,{local:true,scene:selection?.scene});
 const current=projection(s,actorId,principal,selection,data),local=data.local;
 // Select existing specialised inspectors rather than creating another
 // catalogue. Input-bearing alternatives (such as separate judicial cases)
 // retain their exact action payload, rather than collapsing by target.
 const mergeOptions=extra=>{
  const key=x=>JSON.stringify([x.intent,x.targetId,x.inputs??null]),options=[...local.options],seen=new Set(options.map(key));
  for(const x of extra){const k=key(x);if(seen.has(k))continue;seen.add(k);options.push(x);}
  return options;
 };
 if(selection?.scene==='combat'||selection?.scene==='aftermath'){
  // The scene already contains the authorised, planner-checked view.
  // Expose its ready personal actions without a second inspection or
  // a bespoke combat target. The ordinary transaction still rechecks
  // the selected action against the current revision and condition.
  const recovery=(data.view.combatRecoveryOptions??[]).filter(x=>x.ready).map(x=>({...x,name:x.kind.replaceAll('-',' ')+(x.site?' · '+x.site:'')}));
  const combat=selection.scene==='combat'?(data.view.combatOptions??[]).filter(x=>x.ready).map(x=>({...x,intent:'attempt',name:x.description})):[];
  const key=x=>JSON.stringify([x.intent,x.targetId,x.inputs??null]);
  const options=new Map(local.options.map(x=>[key(x),x]));
  for(const x of [...combat,...recovery]){
   const k=key(x),prior=options.get(k);
   options.set(k,prior?{...prior,...x,name:prior.name??x.name}:x);
  }
  return {...current,options:[...options.values()]};
 }
 if(selection?.scene==='administration'){
  const {options:civic,institutionalOptions,militaryOptions,judicialOptions,...administration}=data.administration;
  const named=x=>({...x,name:x.description??x.name??x.kind??x.intent});
  const options=mergeOptions([...civic,...institutionalOptions,...militaryOptions,...judicialOptions].map(named));
  return {...current,options,administration};
 }
 if(selection?.scene==='training'){
  const seen=new Set(local.options.map(x=>x.intent+'|'+x.targetId)),options=[...local.options];
  for(const x of data.training){
   const key=x.intent+'|'+x.targetId;if(seen.has(key))continue;seen.add(key);
   const method=x.kind.replaceAll('-',' '),subject=x.subject===undefined?'':' · '+String(x.subject).replaceAll('-',' ');
   options.push({...x,name:x.label??method[0].toUpperCase()+method.slice(1)+subject});
  }
  return {...current,options};
 }
 if(selection?.scene==='divine'){
  const {patronage,continuity,divineTraining}=data;
  const options=mergeOptions([...patronage.options,...continuity.options,...divineTraining].map(x=>{
   const name=x.kind.replaceAll('-',' '),subject=x.subject===undefined?'':' · '+String(x.subject).replaceAll('-',' ');
   return {...x,name:x.label??name[0].toUpperCase()+name.slice(1)+subject};
  }));
  return {...current,options,continuity:{links:continuity.links}};
 }
 return {...current,options:local.options};
}
export function inspectGameplay(snapshot,campaignId,principal,actorId,selection){
 return projection(decode(snapshot.text,campaignId),actorId,principal,selection);
}
// Explicit inspection, not another always-visible HUD. Selected target IDs
// use the ordinary prepare/replace/reconcile transaction below.
export function inspectProgression(snapshot,campaignId,principal,actorId){
 const s=decode(snapshot.text,campaignId);
 return {revision:s.revision,time:s.time,options:nativeProgressionOptions(s,actorId,principal)};
}
export function inspectCombat(snapshot,campaignId,principal,actorId){const s=decode(snapshot.text,campaignId),v=view(s,actorId,principal);return {revision:s.revision,time:s.time,options:v.combatOptions??[],recovery:v.combatRecoveryOptions??[]};}
export function inspectRunicDesign(snapshot,campaignId,principal,actorId,design){return inspectOriginalRunic(decode(snapshot.text,campaignId),actorId,principal,design);}
export function inspectTechniqueDesign(snapshot,campaignId,principal,actorId,design){return inspectOriginalTechnique(decode(snapshot.text,campaignId),actorId,principal,design);}
export function inspectFormula(snapshot,campaignId,principal,actorId,formula){return inspectOriginalFormula(decode(snapshot.text,campaignId),actorId,principal,formula);}
export function inspectManifestation(snapshot,campaignId,principal,actorId,expression){return inspectArcaneManifestation(decode(snapshot.text,campaignId),actorId,principal,expression);}
export function inspectShareFormula(snapshot,campaignId,principal,actorId,share){return inspectFormulaShare(decode(snapshot.text,campaignId),actorId,principal,share);}
export function inspectOfferedFormulas(snapshot,campaignId,principal,actorId){return inspectFormulaOffers(decode(snapshot.text,campaignId),actorId,principal);}
export function inspectMartialApplication(snapshot,campaignId,principal,actorId,targetId,techniqueId){return inspectTechniqueApplication(decode(snapshot.text,campaignId),actorId,principal,targetId,techniqueId);}
export function inspectInscriptionApplication(snapshot,campaignId,principal,actorId,targetId,siteId){return inspectRunicApplication(decode(snapshot.text,campaignId),actorId,principal,targetId,siteId);}
export function inspectNativeUses(snapshot,campaignId,principal,actorId){return inspectNativeApplications(decode(snapshot.text,campaignId),actorId,principal);}
export function inspectApplications(snapshot,campaignId,principal,actorId){return inspectSpellApplications(decode(snapshot.text,campaignId),actorId,principal);}
export function inspectApplication(snapshot,campaignId,principal,actorId,targetId,spell){return inspectSpellApplication(decode(snapshot.text,campaignId),actorId,principal,targetId,spell);}
export function inspectComposition(snapshot,campaignId,principal,actorId,composition){return inspectCombatComposition(decode(snapshot.text,campaignId),actorId,principal,composition);}
export function prepareGameplay(snapshot,q,principal,{worldTurns=1,repeat=1,maxSeconds,sequence}={}){
 budget(worldTurns);activityDuration(maxSeconds);const plan=activityPlan(q,repeat,maxSeconds,sequence),count=plan.count;sequence=plan.sequence;
 if(typeof snapshot.revision!=='string'||!snapshot.revision)throw Error('missing provider revision');
 const s=decode(snapshot.text,q.campaignId),out=applyRequestedGameplay(s,q,principal,worldTurns,count,maxSeconds,sequence);
 const obsolete=currentRulesReason(out.state);if(obsolete)return {kind:'result',result:{status:'rejected',reason:obsolete}};
 if(out.state===s)return {kind:'result',result:out.result};
 // Only the provider's atomic replacement can make the batch authoritative.
 return {kind:'write',revision:snapshot.revision,before:snapshot.text.replace(/^\uFEFF/,'').trimEnd(),after:JSON.stringify(out.state),digest:digest(out.state)};
}
// Both provider and locked local transports share the same mechanical batch.
// No serialized provider snapshot or digest is required inside the local lock.
// A newly incapacitated or physically restrained player needs a fresh GM
// decision before further sequential world turns. Existing restraints do
// not suppress independent responses to subsequent permitted dialogue.
function lostPhysicalFreedom(before,after,a){
 const prior=before.actors[a],current=after.actors[a];
 if(prior.living?.health.hp>0&&current.living?.health.hp===0)return true;
 const old=prior.combatHold,hold=current.combatHold;
 return !!hold&&hold.until>after.time&&(!old||old.until<=before.time||old.holder!==hold.holder||(old.phase??'grappled')!==(hold.phase??'grappled'));
}
function applyGameplay(s,q,principal,worldTurns,completeBy,bounded=false){
 if(!eligible(s,q,principal))return {state:s,result:{status:'rejected',reason:'gameplay-scope'}};
 // A player-authorised reflection is an existing zero-time identity
 // transaction, not an autonomous world turn or an extra opportunity.
 if(q.intent==='persona-reflect')worldTurns=0;
 const first=completeBy!==undefined?resolveWithinTime(s,q,principal,completeBy,worldTurns>0):worldTurns?resolveEncounter(s,q,principal):resolve(s,q,principal);
 if(first.state===s)return first;
 let n=first.state;
 // An authorised skip ends at its first actual material interruption,
 // including one caused by the player's own action. Ordinary interactive
 // actions retain their established autonomous follow-up cadence.
 let interruption=lostPhysicalFreedom(s,n,q.actorId)?'danger':(bounded||first.result.waiting?.period)?activityInterruption(s,n,q,first.result):null;
 if(interruption)return {state:n,result:first.result,interruption};
 // A local combat exchange must not be stretched by unrelated serial
 // off-screen work. Leave that work due for ordinary world passage.
 const encounterOnly=!!(first.result.combat||first.result.nativeExchange||activeCombatGuard(s,q.actorId)||activeControl(s,q.actorId)||activeRecovery(s,q.actorId));
 const incoming=[],control=[],partyChanges=[],services=[],deferred=new Map(),occupied=new Map();
 for(let i=first.worldTurnsUsed??0;i<worldTurns;i++){
  // The first available follow-up serves the present scene; any extra
  // budget remains in global due order. No second world clock or queue.
  const parallel=n.time===first.state.time&&n.time>s.time;
  if(n.history[q.requestId].result.waiting?.period?.boundary||completeBy!==undefined&&n.time>=completeBy&&!parallel)break;
  const coarse=first.result.waiting?.period||first.result.sustained;
  const out=resolveScheduledNpcTurn(n,'world',{...(encounterOnly?{focusActor:q.actorId,encounterOnly}:i===(first.worldTurnsUsed??0)?{focusActor:q.actorId}:{}),...(parallel?{parallelBefore:s,parallelFocus:q.actorId,deferred,occupied}:{}),completeBy,...(coarse?{calendarPassage:first.result.elapsed,calendarActor:q.actorId}:{})});if(!out)break;
  if(out.state===n||out.result.status!=='committed')throw Error('scheduled world action rejected');
  // Only impacts on the player are observable here. Do not expose remote
  // NPC actions, attacker statistics, private goals or unseen combatants.
  const combat=out.result.combat,impacts=combat?.kind==='area'?combat.impacts:combat?.kind==='strike'?[combat]:[];
  for(const x of impacts)if(x.opponent===q.actorId)incoming.push({revision:out.result.revision,hit:x.hit,damage:x.damage,...(x.injury?{injury:true}:{}),...(x.incapacitated?{incapacitated:true}:{}),...(x.fatal?{fatal:true}:{}) ,...(x.reflection?{reflection:structuredClone(x.reflection)}:{})});
  // A physical contest directed at the player is observable even when
  // no HP is lost. Preserve the original receipt without revealing the
  // assailant's private goals, rolls, reserves or remote actions.
  if(combat?.kind==='control'&&combat.opponent===q.actorId)control.push({revision:out.result.revision,mode:combat.mode,established:combat.established,...(combat.phase?{phase:combat.phase}:{}),...(combat.until!==undefined?{until:combat.until}:{}),...(combat.acceptedSurrender?{acceptedSurrender:true}:{}),...(combat.disarmed?{disarmed:combat.disarmed}:{}),...(combat.severedGuard?{severedGuard:combat.severedGuard}:{}),...(combat.vitalTransfer?{vitalTransfer:{drained:combat.vitalTransfer.drained}}:{}),...(combat.displacement?{displacement:structuredClone(combat.displacement)}:{})});
  // A witnessed companion departure, arrival or withdrawal can change
  // the player's intended activity without changing their own location.
  // Report only established agreements and locally observable transitions.
  if(out.result.movement||out.result.social?.party||out.result.death||combat)
   partyChanges.push(...localPartyChanges(n,out.state,q.actorId,out.result.revision));
  // An actual completed personal commitment can be observed by its local
  // beneficiary. Never announce a remote service or another person's promise.
  const service=out.result.commitment;
  if(service?.kind==='fulfilled'&&service.beneficiary===q.actorId&&out.state.actors[service.promisor]?.location===out.state.actors[q.actorId].location)
   services.push({revision:out.result.revision,name:out.state.actors[service.promisor].living.name,target:service.target,intent:service.intent,late:service.late});
  const yielded=combat?.kind==='control'&&combat.mode==='surrender'&&combat.established&&combat.opponent===q.actorId;
  interruption=lostPhysicalFreedom(n,out.state,q.actorId)?'danger':yielded?'changed-circumstances':(bounded||first.result.waiting?.period)?activityInterruption(n,out.state,q,{gameplayIncoming:incoming,gameplayControl:control,gameplayParty:partyChanges,gameplayService:services}):null;
  n=out.state;if(interruption)break;
 }
 // Persist the scoped follow-up on the original receipt inside the same
 // atomic write. Reconciliation cannot attach later or unrelated attacks.
 // The player transaction already owns this elapsed time. Persist only
 // unfinished scheduler credit, never a second receipt, cost or roll.
 for(const [id,credit] of deferred){
  const routine=n.actors[id]?.agency?.routine;
  if(routine?.nextAt===credit.nextAt&&n.time===credit.through){
   const {nextAt,...pending}=credit;routine.pending=pending;
  }
 }
 if(incoming.length)n.history[q.requestId].result.gameplayIncoming=incoming;
 if(control.length)n.history[q.requestId].result.gameplayControl=control;
 if(partyChanges.length)n.history[q.requestId].result.gameplayParty=partyChanges;
 if(services.length)n.history[q.requestId].result.gameplayService=services;
 // Carry the first material interruption to the enclosing activity. A
 // comparison of the final state with the step's opening state may hide
 // a change (for example, healing followed by a separate injury).
 return {state:n,result:first.result,...(interruption?{interruption}:{})};
}
// An explicitly authorised routine activity is only a bounded series of
// ordinary transactions. Each step retains its own costs, roll, time, NPC
// follow-up and receipt. No new action law, clock or progression owner.
// Extended batches require an explicit elapsed-time ceiling. A sequence
// lists the additional routine actions after the original exact request.
// This is a transport bound, not a new time or activity owner.
function supportInputs(intent,p){return intent==='interact'&&p?.purpose==='support-child'&&validDialogue(p);}
function activityPlan(q,n,maxSeconds,sequence){
 const limit=maxSeconds===undefined?5:48;
 if(!Number.isSafeInteger(n)||n<1||n>limit)throw Error('invalid activity count');
 if(sequence===undefined)return {count:n,sequence};
 const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
 if(maxSeconds===undefined||!Array.isArray(sequence)||sequence.length<1||sequence.length>=limit||!Array.from(sequence).every(x=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>['intent','targetId','inputs'].includes(k))&&own(x,'intent')&&own(x,'targetId')&&id(x.intent)&&id(x.targetId)&&(!own(x,'inputs')||supportInputs(x.intent,x.inputs))))throw Error('invalid activity sequence');
 const count=n*(sequence.length+1);if(count>limit)throw Error('invalid activity count');
 // A repeated mixed plan is a bounded recurring routine, not a new
 // action. Expand the exact authorised order before hashing or resolving.
 const first={intent:q.intent,targetId:q.targetId,...(q.inputs!==undefined?{inputs:q.inputs}:{})};
 return {count,sequence:Array.from({length:n},()=>[first,...sequence]).flat().slice(1)};
}
function routineRequest(q,step){if(!step)return q;const {inputs,...base}=q;return {...base,...step};}
function activityDuration(n){if(n!==undefined&&(!Number.isSafeInteger(n)||n<1))throw Error('invalid activity duration');}
function repeatableActivity(s,q){
 if(q.intent==='wait')return waitDuration(q)!==null&&!own(s.targets,q.targetId);
 const t=s.targets[q.targetId]??contextualRoutineTarget(s,q);if(!t||t.location!==s.actors[q.actorId].location)return false;
 // Only direct, explicitly funded child provision is a repeatable social
 // action. The family owner rechecks parentage, age, knowledge and funds.
 if(supportInputs(q.intent,q.inputs))return t.social?.kind==='greet'&&t.social.npc===q.inputs.child&&Object.keys(t).every(k=>['location','progress','social'].includes(k));
 // The native sustained planner owns the complete safety and cost check,
 // including qualified academy affiliation, sponsorship expiry and finite
 // cultivation aids. Do not reject those lawful exercises at the host.
 if(validSustained(q))return own(t,q.intent.slice(10));
 if(q.inputs!==undefined)return false;
 if(q.intent==='rest')return t.healthCare?.kind==='rest'&&Object.keys(t).every(k=>['location','progress','healthCare'].includes(k));
 // Only established, ordinary internal exercises. The native owner still
 // checks each cost, capacity, proof and prerequisite. No automatic proofs,
 // enrollments, openings, petitions, external applications or breakthroughs.
 const native={martial:['condition','circulate','refine-pathway','study-technique'],soul:['meditate','stabilize','study-perception','study-resonance','study-refinement'],arcane:['study-principle','practice-spell','circulate','stabilize'],runic:['study-glyph','study-manual-glyph'],dimensional:['study','recover','stabilize'],transmutation:['study','nourish','generate-charge','regulate'],covenant:['study','resonate','regulate'],mysticism:['prepare-rite'],godhood:['draw-essence']};
 if(typeof q.intent==='string'&&q.intent.startsWith('cultivate-')){
  const key=q.intent.slice(10);if(!own(native,key))return false;
  const p=t[key],m=s[key==='soul'?'souls':key==='godhood'?'divineFirmaments':key]?.[q.actorId];
  return !!p&&!!m&&p.law===m.law&&native[key].includes(p.kind)&&Object.keys(t).every(k=>['location','progress',key].includes(k));
 }
 const p=t.profession;
 return ['work','apprentice'].includes(q.intent)&&p?.kind===q.intent&&Object.keys(t).every(k=>['location','progress','profession','affiliation'].includes(k))&&Object.keys(p).every(k=>['kind','profession','minimumCP','cost','seconds','dc','cp','uses','requiresSkills','requiresQualifications','requiresKnowledge','wage','fee','employer','reputation','skill','minimumMastery','development','minimumReputation','specialisation','mentor','recognition','legacyHall'].includes(k))&&!t.affiliation?.objective;
}
function recognition(s,a){return JSON.stringify(careerView(s,a).career?.map(c=>[c.profession,c.title,c.skills,c.qualifications])??[]);}
// Only statuses known to this character and relevant to their location
// can interrupt the skip. Remote undiscovered events are not revealed.
function localEvents(s,a){return JSON.stringify((eventView(s,a).worldEvents??[]).filter(x=>x.location===s.actors[a].location).map(x=>[x.id,x.status]));}
// Known local changes to shared work or its physical consequences can
// interrupt a time skip. Do not announce the performer, private results,
// remote tasks or an explicitly chosen action's own completion.
export function localContextualChange(before,after,actorId,chosenTarget){
 const actor=before.actors[actorId],current=after.actors[actorId];
 if(actor.location!==current.location)return false;
 const known=new Set(actor.knowledge);
 for(const [id,t] of Object.entries(before.targets)){
  if(t.location!==actor.location||t.secret||id===chosenTarget)continue;
  const next=after.targets[id];
  if(!next)continue;
  if(t.travel?.requiresCompletion&&t.travel.requiresCompletion!==chosenTarget&&(!t.travel.knowledge||known.has(t.travel.knowledge))){
   const k=t.travel.requiresCompletion;
   if(before.targets[k].progress===0&&after.targets[k].progress>0)return true;
  }
  const c=t.context,o=t.opportunity;
  if(c&&o?.intent==='attempt'&&!own(c,'actorId')&&known.has(o.knowledge)&&c.requiresKnowledge.every(k=>known.has(k))&&o.uses>0&&next.opportunity.uses===0)return true;
 }
 return false;
}
function personalMilestones(s,a){
 return JSON.stringify({dependents:familyDependents(s,a).map(x=>x.child),bonds:personalBonds(s,a).map(x=>[x.id,x.status]),plans:familyPlans(s,a).map(x=>[x.id,x.status])});
}
function localPartyChanges(before,after,a,revision){
 const prior=partyView(before,a),current=partyView(after,a),changes=[];
 for(const p of prior){
  const x=current.find(x=>x.agreement===p.agreement);
  const status=!x&&p.together?'agreement-ended':x&&p.together!==x.together?(x.together?'arrived':'departed'):null;
  if(status)changes.push({revision,name:p.name,status});
 }
 for(const x of current)if(x.together&&!prior.some(p=>p.agreement===x.agreement))changes.push({revision,name:x.name,status:'agreement-established'});
 return changes;
}
function activityInterruption(before,after,q,r){
 const a=before.actors[q.actorId],b=after.actors[q.actorId];
 if(r.success===false)return 'failed-action';
 if(r.gameplayIncoming?.length||r.gameplayControl?.length||r.combat||r.nativeExchange||r.death||r.health?.incapacitated||b.living?.health.hp<a.living?.health.hp||JSON.stringify(b.living?.health.injuries)!==JSON.stringify(a.living?.health.injuries))return 'danger';
 if(r.waiting?.period?.boundary||r.sustained?.stop==='period-boundary')return 'period-boundary';
 if(personalMilestones(before,q.actorId)!==personalMilestones(after,q.actorId))return 'personal-milestone';
 if(r.gameplayParty?.length||r.gameplayService?.length||localContextualChange(before,after,q.actorId,q.targetId))return 'changed-circumstances';
 if(r.occupation?.mentorship||r.trainingMentorship)return 'mentorship-completed';
 if(b.location!==a.location||b.knowledge.length!==a.knowledge.length||r.discovery||r.worldEvents?.length||localEvents(before,q.actorId)!==localEvents(after,q.actorId)||r.commitment||r.institutionalContract||r.occupation?.skillDegrees||recognition(before,q.actorId)!==recognition(after,q.actorId))return 'changed-circumstances';
 return null;
}
function activityDigest(sequence){return sequence===undefined?undefined:digest(sequence.map(x=>[x.intent,x.targetId,...(x.inputs?[['support-child',x.inputs.child,x.inputs.amount,x.inputs.utterance]]:[])]));}
function activityMatches(r,count,worldTurns,maxSeconds,sequenceDigest){
 const activity=r.gameplayActivity;
 return activity?activity.requested===count&&activity.worldTurns===worldTurns&&activity.maxSeconds===maxSeconds&&activity.sequenceDigest===sequenceDigest:count===1&&maxSeconds===undefined&&sequenceDigest===undefined;
}
function applyRequestedGameplay(s,q,principal,worldTurns,repeat,maxSeconds,sequence){
 const reject=reason=>({state:s,result:{status:'rejected',reason}});
 const obsolete=currentRulesReason(s);if(obsolete)return reject(obsolete);
 if(!eligible(s,q,principal))return reject('gameplay-scope');
 const sequenceDigest=activityDigest(sequence);
 const previous=own(s.history,q.requestId)?s.history[q.requestId].result:null;
 if(previous){
  if(!activityMatches(previous,repeat,worldTurns,maxSeconds,sequenceDigest))return reject('activity-conflict');
  return applyGameplay(s,q,principal,worldTurns);
 }
 // Calendar-scale waiting is only an explicitly budgeted, ordinary world
 // activity; the GM may not silently opt out of autonomous follow-ups.
 if([q,...(sequence??[])].some(x=>waitDuration(x)>3600)&&(maxSeconds===undefined||worldTurns===0))return reject('period-budget');
 if(validSustained(q)&&(repeat!==1||sequence!==undefined||maxSeconds===undefined||worldTurns===0))return reject('sustained-budget');
 if(repeat===1&&maxSeconds===undefined){
  const out=applyGameplay(s,q,principal,worldTurns);
  if(out.state!==s&&out.result.status==='committed')out.state.history[q.requestId].result.gameplaySpan={worldTurns,endRevision:out.state.revision};
  return out;
 }
 if(q.campaignId!==s.campaignId||q.rulesVersion!==s.rulesVersion)return reject('scope');
 if(q.expectedRevision!==s.revision)return reject('revision');
 if(maxSeconds!==undefined&&maxSeconds>Number.MAX_SAFE_INTEGER-s.time)return reject('overflow');
 const completeBy=maxSeconds===undefined?undefined:s.time+maxSeconds;
 if(!repeatableActivity(s,q)||sequence?.some(x=>!repeatableActivity(s,routineRequest(q,x))))return reject('activity-not-routine');
 const ids=Array.from({length:repeat},(_,i)=>i===0?q.requestId:'activity-'+digest([q.campaignId,q.requestId,i]));
 if(ids.some(id=>own(s.history,id)))return reject('activity-conflict');
 let n=s,stop=maxSeconds===undefined?'completed':'step-limit';const steps=[];
 for(let i=0;i<repeat;i++){
  const request={...routineRequest(q,i>0&&sequence?sequence[i-1]:undefined),requestId:ids[i],expectedRevision:i===0?q.expectedRevision:n.revision};
  if(!repeatableActivity(n,request)){stop='activity-unavailable';break;}
  if(completeBy!==undefined&&n.time>=completeBy){stop='time-limit';break;}
  const out=applyGameplay(n,request,principal,worldTurns,completeBy,true);
  if(out.state===n){if(!steps.length)return out;stop=out.result.reason??'activity-unavailable';break;}
  const receipt=out.state.history[request.requestId].result;
  const reason=out.interruption??activityInterruption(n,out.state,request,receipt)??(receipt.sustained?.stop==='requested'?'sustained-complete':receipt.sustained?.stop);
  n=out.state;steps.push(ids[i]);
  if(reason){stop=reason;break;}
  if(completeBy!==undefined&&n.time>=completeBy){stop='time-limit';break;}
 }
 if(!steps.length)return reject(stop);
 const result=n.history[q.requestId].result;
 result.gameplayActivity={requested:repeat,worldTurns,...(maxSeconds!==undefined?{maxSeconds}:{}),...(sequenceDigest!==undefined?{sequenceDigest}:{}),steps,stop,elapsed:n.time-s.time,endRevision:n.revision};
 return {state:n,result};
}
// Derive the chronicle from the existing committed player receipts. These
// are recorded action deltas, not the final balance or every NPC effect.
function activityTotals(receipts,actorId){
 const sums=new Map();let successful=0,failed=0;
 const add=(key,amount)=>{if(Number.isSafeInteger(amount)&&amount!==0)sums.set(key,(sums.get(key)??0n)+BigInt(amount));};
 for(const r of receipts){
  if(r.success===true)successful++;else if(r.success===false)failed++;
  add('Mana',r.manaDelta);add('Stamina',r.staminaDelta);add('Stamina capacity',r.maxStaminaDelta);add('Health capacity',r.maxHpDelta);
  if(r.occupation){const p=r.occupation;add('Coins',p.coinDelta);add(p.profession+' · professional progress',p.cpDelta);
   for(const [skill,x] of Object.entries(p.mastery??{}))add(p.profession+' · '+skill+' mastery',x.after-x.before);
  }
  const gift=r.social?.support;if(gift?.dependent&&gift.from===actorId){add('Coins',-gift.amount);add('Child provision',gift.amount);}
  const m=r.cultivation;if(m){add('Martial · '+m.subject+' conditioning',m.trainingDelta);add('Martial · '+m.subject+' refinement',m.refinementDelta);add('Martial · '+m.subject+' practice',m.practiceDelta);add('Vital Force',m.vitalDelta);}
  const arcane=r.arcaneCultivation;if(arcane){add('Arcane · '+arcane.subject+' study',arcane.studyDelta);add('Arcane · '+arcane.subject+' practice',arcane.practiceDelta);}
  add('Soul units',r.soulCultivation?.suDelta);add('Soul essence',r.soulCultivation?.essenceDelta);
 }
 return {successful,failed,rows:[...sums].filter(([,n])=>n!==0n).map(([label,n])=>({label,value:(n>0n?'+':'')+String(n)}))};
}
function activityReport(s,r,actorId){
 const a=r.gameplayActivity;if(!a)return {};
 const receipts=a.steps.map(id=>s.history[id].result);
 return {activity:{requested:a.requested,completed:a.steps.length,stop:a.stop,elapsed:a.elapsed,...(a.maxSeconds!==undefined?{maxSeconds:a.maxSeconds,remaining:a.maxSeconds-a.elapsed}:{}),endRevision:a.endRevision,totals:activityTotals(receipts,actorId),actions:receipts.map(step=>({receiptRevision:step.revision,success:step.success,action:actionWindows(step)}))}};
}
// The host supplies the chosen disclosed conversation target and explicit
// mechanical purpose. Text is never parsed as commands or used to infer assent.
export function dialogueRequest(q){
 if(!q||typeof q!=='object'||Object.keys(q).some(k=>!['campaignId','actorId','requestId','expectedRevision','rulesVersion','targetId','utterance','purpose','terms','worldTurns','intent'].includes(k))||q.terms!==undefined&&(!q.terms||typeof q.terms!=='object'||Array.isArray(q.terms)||Object.hasOwn(q.terms,'utterance')||Object.hasOwn(q.terms,'purpose')))throw Error('invalid dialogue request');
 return {campaignId:q.campaignId,actorId:q.actorId,requestId:q.requestId,expectedRevision:q.expectedRevision,rulesVersion:q.rulesVersion,intent:'interact',targetId:q.targetId,inputs:{...q.terms,utterance:q.utterance,purpose:q.purpose??'converse'}};
}
export function reconcileGameplay(snapshot,q,principal,options){return reconcileGameplayState(decode(snapshot.text,q.campaignId),q,principal,options);}
function reconcileGameplayState(s,q,principal,options){
 if(!eligible(s,q,principal))throw Error('gameplay-scope');
 const {receipt,data,continuation}=gameplayReceiptData(s,q,principal);
 if(options!==undefined){
  const {repeat=1,worldTurns=1,maxSeconds,sequence}=options;budget(worldTurns);activityDuration(maxSeconds);const plan=activityPlan(q,repeat,maxSeconds,sequence);
  if(!activityMatches(receipt,plan.count,worldTurns,maxSeconds,activityDigest(plan.sequence)))throw Error('activity-conflict');
 }
 return {status:'committed',action:actionWindows(receipt),success:receipt.success,receiptRevision:receipt.revision,...activityReport(s,receipt,q.actorId),...(receipt.social?{social:{npcId:receipt.social.npcId,outcome:receipt.social.outcome,...(receipt.social.dialogue?{dialogue:structuredClone(receipt.social.dialogue)}:{}),...(receipt.social.topic?{topic:receipt.social.topic}:{})}}:{}),current:projection(s,q.actorId,s.actors[q.actorId].controller,{scene:receipt.combat||receipt.nativeExchange||receipt.gameplayIncoming?.length||receipt.gameplayControl?.length?'combat':'aftermath'},data),...(continuation?{continuation}:{})};
}
// Adapter for the existing locked local transaction owner. The caller
// holds the same guard as ordinary transact, so no second file writer or
// provider protocol is needed. Return only after the owner persists state.
export function lockedGameplayOperation(s,q,principal,{worldTurns=1,repeat=1,maxSeconds,sequence}={}){
 budget(worldTurns);activityDuration(maxSeconds);const plan=activityPlan(q,repeat,maxSeconds,sequence),count=plan.count;sequence=plan.sequence;validate(s);if(s.campaignId!==q.campaignId)throw Error('campaign mismatch');
 const out=applyRequestedGameplay(s,q,principal,worldTurns,count,maxSeconds,sequence);
 const obsolete=currentRulesReason(out.state);if(obsolete)return {state:s,result:{status:'rejected',reason:obsolete}};
 return {state:out.state,result:out.result.status==='committed'?reconcileGameplayState(out.state,q,principal):out.result};
}
export async function executeGameplay(provider,q,principal,options={}){
 const snapshot=await provider.read(),plan=prepareGameplay(snapshot,q,principal,options);
 if(plan.kind==='result'){
  if(plan.result.status!=='committed')return plan.result;
  return reconcileGameplay(snapshot,q,principal,options);
 }
 try{await provider.replace(plan.revision,plan.before,plan.after);}catch{/* uncertain acknowledgement; reconcile only */}
 return reconcileGameplay(await provider.read(),q,principal,options);
}

export function inspectSoulDesign(snapshot,campaignId,principal,actorId,design){return inspectSoulMethod(decode(snapshot.text,campaignId),actorId,principal,design);}
export function inspectSoulApplication(snapshot,campaignId,principal,actorId,targetId,methodId){return inspectSoulMethodApplication(decode(snapshot.text,campaignId),actorId,principal,targetId,methodId);}

export function inspectSoulLearning(snapshot,campaignId,principal,actorId,study){return inspectSoulStudy(decode(snapshot.text,campaignId),actorId,principal,study);}

export function inspectSpatialDesign(snapshot,campaignId,principal,actorId,design){return inspectSpatialMethod(decode(snapshot.text,campaignId),actorId,principal,design);}
export function inspectSpatialApplication(snapshot,campaignId,principal,actorId,targetId,methodId){return inspectSpatialMethodApplication(decode(snapshot.text,campaignId),actorId,principal,targetId,methodId);}

export function inspectSpatialLearning(snapshot,campaignId,principal,actorId,study){return inspectSpatialStudy(decode(snapshot.text,campaignId),actorId,principal,study);}

export function inspectGenesisDesign(snapshot,campaignId,principal,actorId,design){return inspectGenesisMethod(decode(snapshot.text,campaignId),actorId,principal,design);}
export function inspectGenesisApplication(snapshot,campaignId,principal,actorId,targetId,methodId){return inspectGenesisMethodApplication(decode(snapshot.text,campaignId),actorId,principal,targetId,methodId);}

export function inspectGenesisLearning(snapshot,campaignId,principal,actorId,study){return inspectGenesisStudy(decode(snapshot.text,campaignId),actorId,principal,study);}

export function inspectMysticDesign(snapshot,campaignId,principal,actorId,design){return inspectMysticMethod(decode(snapshot.text,campaignId),actorId,principal,design);}
export function inspectMysticApplication(snapshot,campaignId,principal,actorId,targetId,methodId){return inspectMysticMethodApplication(decode(snapshot.text,campaignId),actorId,principal,targetId,methodId);}

export function inspectMysticLearning(snapshot,campaignId,principal,actorId,study){return inspectMysticStudy(decode(snapshot.text,campaignId),actorId,principal,study);}

export function inspectDivineDesign(snapshot,campaignId,principal,actorId,design){return inspectDivineMethod(decode(snapshot.text,campaignId),actorId,principal,design);}
export function inspectDivineApplication(snapshot,campaignId,principal,actorId,targetId,methodId){return inspectDivineMethodApplication(decode(snapshot.text,campaignId),actorId,principal,targetId,methodId);}

export function inspectCovenantDesign(snapshot,campaignId,principal,actorId,design){return inspectCovenantMethod(decode(snapshot.text,campaignId),actorId,principal,design);}

export function inspectCovenantApplication(snapshot,campaignId,principal,actorId,design){return inspectCovenantReuse(decode(snapshot.text,campaignId),actorId,principal,design);}
