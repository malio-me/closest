// Trusted local GM batching. Existing engine remains the only resolver/save owner.
import {readFileSync, realpathSync, lstatSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';
import {lockedTransaction, resolve, currentRulesReason} from './engine.mjs';
import {inspectScene, lockedGameplayOperation,reconcileGameplay,localContextualChange} from './gameplay.mjs';
import {reconcileState} from './bridge.mjs';
import {decodeCurrent as decode,digest} from './cloud-adapter.mjs';
import {actionWindows} from './system-windows.mjs';
import {gmContext,gmAuthorized} from './world-registry.mjs';
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const gmAuthoring=new Set(['gm-register','gm-reveal','gm-populate','gm-expand']);
const scope=s=>({revision:s.revision,time:s.time});
// Route authenticated in-scene NPC decisions through the existing resolver.
// Scope alone does not authorise an action: resolve retains the native,
// institutional, research and composed-combat decision gates.
const directNpc=(s,q,principal)=>gmAuthorized(s,principal)&&s.actors[q.actorId]?.controller==='world'&&!!s.actors[q.actorId].agency;
export function compactScene(s,actorId,selection={}){
 const v=inspectScene({text:JSON.stringify(s)},s.campaignId,s.actors[actorId]?.controller,actorId,selection);
 const {facts,status,...scene}=v;
 const requested=new Set(selection.factIds??[]);
 // Known local facts only by default. Explicitly request any other known fact,
 // or the entire disclosed record when the scene actually needs it.
 // Ordinary scene reads stay compact, but an active physical condition
 // is material even without a request to open the full character record.
 const conditions=status.windows.filter(w=>w.kind==='combat-condition');
 // An explicit panel or scene selection is itself a request to inspect
 // those authorised records. Do not silently discard the engine's result
 // merely because the caller omitted the redundant status flag.
 const requestedStatus=selection.status===true||selection.status!==false&&(selection.records!==undefined||selection.scene!==undefined);
 return {...scene,facts:facts.filter(f=>selection.allFacts===true||requested.has(f.id)||f.entityId===v.location),...(requestedStatus?{status}:conditions.length?{status:{...status,windows:conditions}}:{})};
}
function batchIds(s,batch){
 if(!object(batch)||batch.campaignId!==s.campaignId||!id(batch.actorId)||!s.actors[batch.actorId]||s.actors[batch.actorId].agency||!Number.isSafeInteger(batch.expectedRevision)||!Array.isArray(batch.steps)||batch.steps.length<1||batch.steps.length>16)throw Error('invalid GM batch');
 // Validate all explicit commands before starting. No hidden choices, generated
 // request IDs, automatic retries, or implicit time passage.
 const ids=new Set();
 for(const step of batch.steps){
  if(!object(step)||!object(step.action)||!id(step.action.requestId)||ids.has(step.action.requestId)||step.action.campaignId!==s.campaignId||step.action.rulesVersion!==s.rulesVersion)throw Error('invalid GM step');
  ids.add(step.action.requestId);
  if(gmAuthoring.has(step.action.intent)){if(step.principal!=='gm'||step.options!==undefined)throw Error('invalid authoring scope');}
  else if(directNpc(s,step.action,step.principal)){if(step.options!==undefined)throw Error('invalid NPC decision scope');}
  else if(step.action.actorId!==batch.actorId||![s.actors[batch.actorId].controller,'gm'].includes(step.principal)||step.principal==='gm'&&typeof step.action.inputs?.npcDecision!=='boolean'||step.options!==undefined&&!object(step.options))throw Error('invalid player scope');
 }
 return ids;
}
export function runGmBatch(s,batch){
 const obsolete=currentRulesReason(s);if(obsolete)return {state:s,result:{status:'rejected',reason:obsolete,...scope(s)}};
 const ids=batchIds(s,batch);
 if(s.revision!==batch.expectedRevision||[...ids].some(k=>Object.hasOwn(s.history,k)))return {state:s,result:{status:'rejected',reason:'revision-or-replay',...scope(s)}};
 let n=s,stop='complete';const steps=[];const known=new Set(s.actors[batch.actorId].knowledge);
 for(const step of batch.steps){
  const q={...step.action,expectedRevision:n.revision};
  if(Object.hasOwn(n.history,q.requestId)){steps.push({requestId:q.requestId,status:'rejected',reason:'request-collision'});stop='rejected';break;}
  const author=gmAuthoring.has(q.intent),npcDecision=directNpc(n,q,step.principal);
  const before=n;
  if(npcDecision&&n.actors[q.actorId].location!==n.actors[batch.actorId].location){steps.push({requestId:q.requestId,status:'rejected',reason:'npc-scene-access'});stop='rejected';break;}
  const out=author||npcDecision?resolve(n,q,'gm'):lockedGameplayOperation(n,q,step.principal,step.options);
  const retired=currentRulesReason(out.state);if(retired){steps.push({requestId:q.requestId,status:'rejected',reason:retired});stop='rejected';break;}
  if(out.result.status!=='committed'){steps.push({requestId:q.requestId,status:out.result.status,reason:out.result.reason});stop='rejected';break;}
  n=out.state;const r=out.result,receipt=n.history[q.requestId].result;
  steps.push({requestId:q.requestId,status:r.status,receiptRevision:receipt.revision,...(author?{world:r.world}:npcDecision?{success:r.success,npcAction:r.npcAction,action:actionWindows(receipt)}:{success:r.success,action:r.action,...(r.social?{social:r.social}:{}),...(r.activity?{activity:r.activity}:{}),...(r.continuation?{continuation:r.continuation}:{})})});
  // Stop before another command when player danger or a significant activity
  // interruption is reported. Movement and discovery are explicitly batched.
  const prior=before.actors[batch.actorId].living?.health,health=n.actors[batch.actorId].living?.health;
  if(!author&&(r.success===false||['declined','withdrawn'].includes(receipt.social?.outcome)||receipt.gameplayIncoming?.length||receipt.gameplayControl?.length||receipt.gameplayParty?.length||receipt.gameplayService?.length||receipt.combat||receipt.nativeExchange||receipt.death||receipt.health?.incapacitated||receipt.worldEvents?.length||localContextualChange(before,n,batch.actorId,q.targetId)||health&&prior&&(health.hp<prior.hp||JSON.stringify(health.injuries)!==JSON.stringify(prior.injuries))||r.continuation||r.activity&&r.activity.stop!=='step-limit')){stop='interruption';break;}
 }
 const actor=n.actors[batch.actorId];
 const facts=actor.knowledge.filter(k=>!known.has(k)&&Object.hasOwn(n.world?.facts??{},k)).map(k=>({id:k,...n.world.facts[k]}));
 return {state:n,result:{status:n===s?'rejected':'committed',stop,steps,...scope(n),location:actor.location,facts}};
}
// Read back only exact committed requests. Never infer the reason an
// uncommitted suffix stopped, or claim the latest scene is the old scene.
// No new batch journal: each ordinary receipt supplies its revision span.
export function reconcileGmBatch(s,batch,principal){
 const obsolete=currentRulesReason(s);if(obsolete)throw Error(obsolete);
 if(!gmAuthorized(s,principal))throw Error('unauthorized GM batch');
 batchIds(s,batch);
 const steps=[],snapshot={text:JSON.stringify(s)};
 let revision=batch.expectedRevision,missing=false;
 for(const step of batch.steps){
  const q={...step.action,expectedRevision:revision};
  if(!Object.hasOwn(s.history,q.requestId)){missing=true;continue;}
  if(missing)throw Error('noncontiguous batch receipts');
  const author=gmAuthoring.has(q.intent),npcDecision=directNpc(s,q,step.principal),direct=author||npcDecision;
  const r=direct?reconcileState(s,q,'gm'):reconcileGameplay(snapshot,q,step.principal,step.options??{});
  const receipt=s.history[q.requestId].result;
  // The existing encounter resolver may journal one independently paid
  // earlier (or simultaneous) response before the player's own receipt.
  // Exact request reconciliation above still binds the opening revision.
  const exchange=receipt.combat?.exchange??receipt.nativeExchange;
  if(receipt.revision!==revision+(exchange?2:1))throw Error('batch receipt revision mismatch');
  if(!direct&&!receipt.gameplayActivity&&!receipt.gameplaySpan)throw Error('legacy gameplay receipt lacks exact batch span');
  if(!direct&&receipt.gameplaySpan&&receipt.gameplaySpan.worldTurns!==(step.options?.worldTurns??1))throw Error('batch world-turn budget conflict');
  revision=direct?receipt.revision:receipt.gameplayActivity?.endRevision??receipt.gameplaySpan.endRevision;
  steps.push({requestId:q.requestId,status:'committed',receiptRevision:receipt.revision,...(author?{world:r.world}:npcDecision?{success:r.success,npcAction:r.npcAction,action:actionWindows(receipt)}:{success:r.success,action:r.action,...(r.social?{social:r.social}:{}),...(r.activity?{activity:r.activity}:{}),...(r.continuation?{continuation:r.continuation}:{})})});
 }
 return {status:steps.length?'confirmed':'unconfirmed',committed:steps.length,requested:batch.steps.length,steps,endRevision:revision,currentRevision:s.revision,unconfirmedRequests:batch.steps.slice(steps.length).map(x=>x.action.requestId)};
}
// Conditional durable providers use the existing snapshot/replace contract.
// One mechanical batch, one replacement, and no second resolution even if
// the provider loses its acknowledgement. No new journal or save owner.
export async function executeGmBatch(provider,batch){
 const snapshot=await provider.read();
 if(typeof snapshot.revision!=='string'||!snapshot.revision)throw Error('missing provider revision');
 const s=decode(snapshot.text,batch.campaignId),out=runGmBatch(s,batch);
 if(out.state===s)return out.result;
 const after=JSON.stringify(out.state),expected=digest(out.state);
 try{await provider.replace(snapshot.revision,snapshot.text.replace(/^\uFEFF/,'').trimEnd(),after);}catch{/* reconcile the prepared state, never reroll */}
 const latest=decode((await provider.read()).text,batch.campaignId);
 if(digest(latest)!==expected)throw Error('batch publication unconfirmed; retain original requests and reconcile');
 return out.result;
}
// Reuse the existing kernel guard and lockedTransaction publication. A batch
// publishes once, and the same journal contains every ordinary action receipt.
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [root,campaignId,mode]=process.argv.slice(2);
 if(!id(campaignId))throw Error('invalid campaign');
 const path=join(realpathSync(root),campaignId+'.json');if(!lstatSync(path).isFile())throw Error('invalid campaign file');
 if(mode==='batch'){
  const child=spawnSync('flock',['-n','-E','75',path+'.guard',process.execPath,process.argv[1],root,campaignId,'locked'],{input:readFileSync(0),encoding:'utf8',maxBuffer:16*1024*1024});
  if(child.status!==0)throw Error(child.status===75?'transaction busy':child.stderr||'batch unconfirmed');process.stdout.write(child.stdout);
 }else if(mode==='locked'){
  const batch=JSON.parse(readFileSync(0,'utf8'));console.log(JSON.stringify(lockedTransaction(path,batch,'gm',undefined,(s,q)=>runGmBatch(s,q))));
 }else if(mode==='reconcile'){
  const batch=JSON.parse(readFileSync(0,'utf8'));console.log(JSON.stringify(reconcileGmBatch(decode(readFileSync(path,'utf8'),campaignId),batch,'gm')));
 }else if(mode==='context'){
  const {actorId,selection}=JSON.parse(readFileSync(0,'utf8'));const s=decode(readFileSync(path,'utf8'),campaignId);console.log(JSON.stringify(gmContext(s,'gm',actorId,selection)));
 }else if(mode==='scene'){
  const {actorId,selection}=JSON.parse(readFileSync(0,'utf8'));const s=JSON.parse(readFileSync(path,'utf8'));if(!id(actorId)||s.campaignId!==campaignId)throw Error('invalid scene');console.log(JSON.stringify(compactScene(s,actorId,selection)));
 }else throw Error('invalid mode');
}
