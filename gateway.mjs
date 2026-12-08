// Trusted local CLI; never expose directly as a public endpoint.
import {readFileSync, realpathSync, lstatSync, existsSync, mkdtempSync, openSync, writeFileSync, closeSync, fsyncSync, linkSync, rmSync, renameSync, mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {randomBytes} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {transact,view,validate,currentRulesReason,nextNpcTurn,worldView,continuityActorAllowed} from './engine.mjs';
import * as nativeGameplay from './gameplay.mjs';
import {gmContext,gmAuthorized} from './world-registry.mjs';
import {compactScene,reconcileGmBatch} from './gm-turn.mjs';
import {inspectGameplay,inspectLocalGameplay,inspectCombat,inspectComposition,inspectProgression,inspectFormula,inspectApplication,inspectApplications,inspectInstitutions,inspectWorkshop,inspectContinuity,selectContinuityPerspective,reconcileGameplay,dialogueRequest} from './gameplay.mjs';
// Both the local CLI and the authenticated transport use this same dispatch.
export async function dispatchGateway(root,principal,q,{actorScope}={}){
if(!root||!principal||!q||typeof q.campaignId!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(q.campaignId)) throw Error('invalid gateway scope');
const directory=realpathSync(root),path=join(directory,q.campaignId+'.json');
// Drafts have a non-campaign filename and never enter ordinary gameplay.
if(['gameplay-world-prepare','gameplay-world-fill','gameplay-world-view','gameplay-world-finalize'].includes(q.intent)){
 if(principal!=='gm'||actorScope!==undefined)throw Error('invalid world preparation scope');
 const draftPath=join(directory,q.campaignId+'.world-draft.json'),lock=draftPath+'.lock';
 const {prepareStartingWorld,fillStartingWorld,finishStartingWorld}=await import('./starting-world.mjs');
 const {establishedOpeningOptions}=await import('./starting-character.mjs');
 const publish=(file,value,replace=false)=>{
  const temporary=mkdtempSync(join(directory,'.elyndra-new-'));
  try{const candidate=join(temporary,'campaign.json'),f=openSync(candidate,'wx',0o600);
   try{writeFileSync(f,JSON.stringify(value));fsyncSync(f);}finally{closeSync(f);}
   if(replace)renameSync(candidate,file);else linkSync(candidate,file);
   const dir=openSync(directory,'r');try{fsyncSync(dir);}finally{closeSync(dir);}
  }finally{rmSync(temporary,{recursive:true,force:true});}
 };
 const read=()=>{const value=JSON.parse(readFileSync(draftPath,'utf8'));if(value.state?.campaignId!==q.campaignId||value.kind!=='elyndra-world-draft')throw Error('invalid world draft scope');validate(value.state);const obsolete=currentRulesReason(value.state);if(obsolete)throw Error(obsolete);return value;};
 const summary=value=>({campaignId:q.campaignId,stage:'world-before-character',...(value.foundation==='authored'?{foundation:'authored'}:{}),era:value.state.calendars?.common?.era??null,year:value.state.calendars?.common?.year??null,seed:value.worldSeed,revision:value.state.revision,time:value.state.time,actors:Object.keys(value.state.actors).length-1,entities:Object.keys(value.state.world.entities).length,organisations:Object.keys(value.state.organisations??{}).length});
 if(q.intent==='gameplay-world-view'){if(existsSync(path))throw Error('campaign already finalized');const value=read(),s=value.state;return {...summary(value),rulesVersion:s.rulesVersion,characterOptions:establishedOpeningOptions(s),regions:Object.entries(s.world.entities).filter(([,e])=>['kingdom','region','city','settlement','realm','world'].includes(e.kind)).map(([id,e])=>({id,name:e.name,kind:e.kind,summary:e.summary})),population:Object.entries(s.civilianSettlements??{}).map(([id,c])=>({id,location:c.location,population:c.population,resident:c.resident,displaced:c.displaced,allocated:c.allocated,deceased:c.deceased??0,cohorts:c.cohorts})),institutions:Object.keys(s.organisations??{}).map(id=>({id,name:s.world.entities[id]?.name,kind:s.world.entities[id]?.kind,members:Object.keys(s.organisations[id].members).length,treasury:s.economy?.balances[id]})),nativeEnrollments:Object.fromEntries(['martial','arcane','souls','runic','dimensional','transmutation','covenant','mysticism','divineFirmaments'].map(k=>[k,Object.keys(s[k]??{}).filter(id=>id!=='a').map(id=>({id,location:s.actors[id].location}))])),world:gmContext(s,'gm','a',q.selection)};}
 // A draft has one short, exclusive writer. All writes are synchronous
 // inside the lock, never overwrite a published campaign, and keep the
 // draft intact if final selection or native registration is rejected.
 mkdirSync(lock);
 try{
  if(existsSync(path))throw Error('campaign already exists');
  if(q.intent==='gameplay-world-prepare'){
   if(existsSync(draftPath))throw Error('world draft already exists');
   const options=q.worldOptions??{};
   if(!options||typeof options!=='object'||Array.isArray(options)||Object.keys(options).some(k=>!['seed','worldRegion','detailedWildlife','beastHeritages','physicalEndurance','era','foundation','progressionDifficulty'].includes(k)))throw Error('invalid world options');
   const value=prepareStartingWorld({seed:randomBytes(4).readUInt32LE(0),...(options.foundation==='authored'?{}:{era:'random'}),...options,campaignId:q.campaignId});publish(draftPath,value);return summary(value);
  }
  const value=read();
  if(q.intent==='gameplay-world-fill'){
   const out=fillStartingWorld(value,q.registration);const obsolete=currentRulesReason(out.draft.state);if(obsolete)return {status:'rejected',reason:obsolete};if(out.result.status==='committed'&&out.draft.state.revision!==value.state.revision)publish(draftPath,out.draft,true);
   return {...summary(out.draft),result:out.result};
  }
  if(q.expectedRevision!==value.state.revision)throw Error('world draft revision mismatch');
  const initial=finishStartingWorld(value,q.creationOptions),result=inspectGameplay({text:JSON.stringify(initial)},q.campaignId,'player','a');
  publish(path,initial);rmSync(draftPath);return result;
 }finally{rmSync(lock,{recursive:true,force:true});}
}
// Explicit genesis only. Publish the complete new file without replacing
// an existing campaign, including a competing creator's file.
if(q.intent==='gameplay-create'){
 if(principal!=='gm'||!q.creationOptions||typeof q.creationOptions!=='object'||Array.isArray(q.creationOptions)||Object.hasOwn(q.creationOptions,'campaignId'))throw Error('invalid campaign creation scope');
 if(existsSync(path)||existsSync(join(directory,q.campaignId+'.world-draft.json'))||existsSync(join(directory,q.campaignId+'.world-draft.json.lock')))throw Error('campaign already exists or has a world draft');
 const {createStartingWorld}=await import('./starting-world.mjs');
 const initial=createStartingWorld({generatedWorld:true,physicalEndurance:true,seed:randomBytes(4).readUInt32LE(0),...q.creationOptions,creation:q.creationOptions.creation===undefined?{origin:'commoner'}:q.creationOptions.creation,campaignId:q.campaignId});
 const result=inspectGameplay({text:JSON.stringify(initial)},q.campaignId,'player','a');
 const temporary=mkdtempSync(join(directory,'.elyndra-new-'));
 try{
  const candidate=join(temporary,'campaign.json'),f=openSync(candidate,'wx',0o600);
  try{writeFileSync(f,JSON.stringify(initial));fsyncSync(f);}finally{closeSync(f);}
  linkSync(candidate,path);
  const dir=openSync(directory,'r');try{fsyncSync(dir);}finally{closeSync(dir);}
 }finally{rmSync(temporary,{recursive:true,force:true});}
 return result;
}
if(!lstatSync(path).isFile()) throw Error('not a regular save');
// The ordinary local write needs no outer full-world read: the transaction
// worker validates the exact state under its existing file lock. A scoped
// authenticated host still checks the selected continuity actor first.
if(q.intent==='gm-batch'){
 // The same transaction worker owns the lock, committed prefix and durable
 // publication. A transport request is not a second GM execution engine.
 const b=q.batch;
 if(principal!=='gm'||actorScope!==undefined||!b||b.campaignId!==q.campaignId||b.actorId!==q.actorId)throw Object.assign(Error('host-scope'),{code:'HOST_SCOPE'});
 return transact(path,b,principal,{gmBatch:true});
}
if(q.intent==='gameplay-turn'||q.intent==='gameplay-say'){
 if(actorScope!==undefined){const s=JSON.parse(readFileSync(path,'utf8'));validate(s);if(s.campaignId!==q.campaignId)throw Error('campaign mismatch');if(!continuityActorAllowed(s,actorScope,q.actorId,principal))throw Object.assign(Error('host-scope'),{code:'HOST_SCOPE'});}
 if(q.intent==='gameplay-turn'){
  const action=q.action;if(!action||action.campaignId!==q.campaignId||action.actorId!==q.actorId)throw Error('invalid gameplay action scope');
  return transact(path,action,principal,{gameplay:true,worldTurns:q.worldTurns??1,repeat:q.repeat??1,maxSeconds:q.maxSeconds,sequence:q.sequence});
 }
 return transact(path,dialogueRequest(q),principal,{gameplay:true,worldTurns:q.worldTurns??1});
}
const s=JSON.parse(readFileSync(path,'utf8'));validate(s);
if(s.campaignId!==q.campaignId) throw Error('campaign mismatch');
const obsolete=currentRulesReason(s);if(obsolete)return {status:'rejected',reason:obsolete};
if(actorScope!==undefined&&!continuityActorAllowed(s,actorScope,q.actorId,principal))throw Object.assign(Error('host-scope'),{code:'HOST_SCOPE'});
const snapshot={revision:String(s.revision),text:JSON.stringify(s)};
let result;
if(q.intent==='gameplay-reconcile'){
 const action=q.action;if(!action||action.campaignId!==q.campaignId||action.actorId!==q.actorId)throw Error('invalid gameplay action scope');
 result=reconcileGameplay(snapshot,action,principal,['repeat','maxSeconds','sequence','worldTurns'].some(k=>Object.hasOwn(q,k))?{worldTurns:q.worldTurns??1,repeat:q.repeat??1,maxSeconds:q.maxSeconds,sequence:q.sequence}:undefined);
}else if(q.intent==='gm-batch-reconcile'){
 if(principal!=='gm'||actorScope!==undefined||q.batch?.actorId!==q.actorId||q.batch?.campaignId!==q.campaignId)throw Object.assign(Error('host-scope'),{code:'HOST_SCOPE'});
 result=reconcileGmBatch(s,q.batch,principal);
}else if(q.intent==='gm-scene'){
 // Use the same compact, actor-scoped scene as the trusted local GM CLI.
 // The GM credential does not turn this into a private world-state dump.
 if(actorScope!==undefined||!gmAuthorized(s,principal)||typeof q.actorId!=='string'||!Object.hasOwn(s.actors,q.actorId)||s.actors[q.actorId].agency)throw Object.assign(Error('host-scope'),{code:'HOST_SCOPE'});
 result=compactScene(s,q.actorId,q.selection);
}else if(q.intent==='gm-context')result=gmContext(s,principal,q.actorId,q.selection);
else if(q.intent==='gameplay-patronage')result=nativeGameplay.inspectPatronage(snapshot,q.campaignId,principal,q.actorId);
else if(q.intent==='gameplay-continuity')result=inspectContinuity(snapshot,q.campaignId,principal,q.actorId);
else if(q.intent==='gameplay-perspective')result=selectContinuityPerspective(snapshot,q.campaignId,principal,q.actorId,q.destination);
else if(q.intent==='gameplay-view')result=inspectGameplay(snapshot,q.campaignId,principal,q.actorId);
else if(q.intent==='gameplay-scene')result=nativeGameplay.inspectScene(snapshot,q.campaignId,principal,q.actorId,{records:q.records,hidden:q.hidden,scene:q.scene??'ordinary'});
else if(q.intent==='gameplay-record')result=inspectGameplay(snapshot,q.campaignId,principal,q.actorId,{records:q.records,hidden:q.hidden,scene:q.scene??'ordinary'});
else if(q.intent==='gameplay-options')result=inspectLocalGameplay(snapshot,q.campaignId,principal,q.actorId);
else if(q.intent==='gameplay-combat')result=inspectCombat(snapshot,q.campaignId,principal,q.actorId);
else if(q.intent==='gameplay-composition')result=inspectComposition(snapshot,q.campaignId,principal,q.actorId,q.composition);
else if(q.intent==='gameplay-formula')result=inspectFormula(snapshot,q.campaignId,principal,q.actorId,q.formula);
else if(q.intent==='gameplay-spell-application')result=inspectApplication(snapshot,q.campaignId,principal,q.actorId,q.targetId,q.spell);
else if(q.intent==='gameplay-spell-applications')result=inspectApplications(snapshot,q.campaignId,principal,q.actorId);
else if(q.intent==='gameplay-formula-share')result=nativeGameplay.inspectShareFormula(snapshot,q.campaignId,principal,q.actorId,q.share);
else if(q.intent==='gameplay-formula-offers')result=nativeGameplay.inspectOfferedFormulas(snapshot,q.campaignId,principal,q.actorId);
else if(q.intent==='gameplay-native-applications')result=nativeGameplay.inspectNativeUses(snapshot,q.campaignId,principal,q.actorId);
else if(q.intent==='gameplay-native-design'||q.intent==='gameplay-native-study'||q.intent==='gameplay-native-application'){
 const designs={arcane:nativeGameplay.inspectFormula,martial:nativeGameplay.inspectTechniqueDesign,runic:nativeGameplay.inspectRunicDesign,soul:nativeGameplay.inspectSoulDesign,dimensional:nativeGameplay.inspectSpatialDesign,transmutation:nativeGameplay.inspectGenesisDesign,mysticism:nativeGameplay.inspectMysticDesign,godhood:nativeGameplay.inspectDivineDesign,covenant:nativeGameplay.inspectCovenantDesign};
 const studies={soul:nativeGameplay.inspectSoulLearning,dimensional:nativeGameplay.inspectSpatialLearning,transmutation:nativeGameplay.inspectGenesisLearning,mysticism:nativeGameplay.inspectMysticLearning};
 const applications={arcane:nativeGameplay.inspectApplication,martial:nativeGameplay.inspectMartialApplication,runic:nativeGameplay.inspectInscriptionApplication,soul:nativeGameplay.inspectSoulApplication,dimensional:nativeGameplay.inspectSpatialApplication,transmutation:nativeGameplay.inspectGenesisApplication,mysticism:nativeGameplay.inspectMysticApplication,godhood:nativeGameplay.inspectDivineApplication,covenant:nativeGameplay.inspectCovenantApplication};
 const map=q.intent==='gameplay-native-design'?designs:q.intent==='gameplay-native-study'?studies:applications;
 if(!Object.hasOwn(map,q.discipline))throw Error('unsupported native inspection');
 const args=q.intent==='gameplay-native-design'||q.intent==='gameplay-native-application'&&q.discipline==='covenant'?[q.design]:q.intent==='gameplay-native-study'?[q.study]:[q.targetId,q.methodId];
 result=map[q.discipline](snapshot,q.campaignId,principal,q.actorId,...args);
}
else if(q.intent==='gameplay-progression')result=inspectProgression(snapshot,q.campaignId,principal,q.actorId);
else if(q.intent==='gameplay-institutions')result=inspectInstitutions(snapshot,q.campaignId,principal,q.actorId);
else if(q.intent==='gameplay-organisation')result=nativeGameplay.inspectOrganisation(snapshot,q.campaignId,principal,q.actorId,q.targetId,q.operation,q.inputs);
else if(q.intent==='gameplay-workshop')result=inspectWorkshop(snapshot,q.campaignId,principal,q.actorId,q.targetId,q.materials);
else if(q.intent==='gameplay-physical-design'||q.intent==='gameplay-manuscript-design'){
 const inspect=q.intent==='gameplay-physical-design'?nativeGameplay.inspectPhysicalDesign:nativeGameplay.inspectManuscriptDesign;
 result=inspect(snapshot,q.campaignId,principal,q.actorId,q.design,q.materials);
}
else if(typeof q.intent==='string'&&q.intent.startsWith('gameplay-'))throw Error('unknown gameplay command');
else result=q.intent==='world-view'?worldView(s,principal,q.actorId):q.intent==='next-npc'?nextNpcTurn(s,principal):q.intent==='view'?view(s,q.actorId,principal):transact(path,q,principal);
return result;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [root,principal]=process.argv.slice(2);
 console.log(JSON.stringify(await dispatchGateway(root,principal,JSON.parse(readFileSync(0,'utf8')))));
}
