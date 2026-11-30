// Trusted local CLI; never expose directly as a public endpoint.
import {readFileSync, realpathSync, lstatSync} from 'node:fs';
import {join} from 'node:path';
import {transact,view,validate,nextNpcTurn,worldView} from './engine.mjs';
import {inspectGameplay,inspectLocalGameplay,inspectCombat,inspectComposition,inspectProgression,inspectInstitutions,inspectWorkshop} from './gameplay.mjs';
const [root,principal]=process.argv.slice(2);
const q=JSON.parse(readFileSync(0,'utf8'));
if(!root||!principal||!q||typeof q.campaignId!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(q.campaignId)) throw Error('invalid gateway scope');
const path=join(realpathSync(root),q.campaignId+'.json');
if(!lstatSync(path).isFile()) throw Error('not a regular save');
const s=JSON.parse(readFileSync(path,'utf8'));validate(s);
if(s.campaignId!==q.campaignId) throw Error('campaign mismatch');
const snapshot={revision:String(s.revision),text:JSON.stringify(s)};
let result;
if(q.intent==='gameplay-turn'){
 const action=q.action;if(!action||action.campaignId!==q.campaignId||action.actorId!==q.actorId)throw Error('invalid gameplay action scope');
 result=transact(path,action,principal,{gameplay:true,worldTurns:q.worldTurns??1});
}else if(q.intent==='gameplay-view')result=inspectGameplay(snapshot,q.campaignId,principal,q.actorId);
else if(q.intent==='gameplay-options')result=inspectLocalGameplay(snapshot,q.campaignId,principal,q.actorId);
else if(q.intent==='gameplay-combat')result=inspectCombat(snapshot,q.campaignId,principal,q.actorId);
else if(q.intent==='gameplay-composition')result=inspectComposition(snapshot,q.campaignId,principal,q.actorId,q.composition);
else if(q.intent==='gameplay-progression')result=inspectProgression(snapshot,q.campaignId,principal,q.actorId);
else if(q.intent==='gameplay-institutions')result=inspectInstitutions(snapshot,q.campaignId,principal,q.actorId);
else if(q.intent==='gameplay-workshop')result=inspectWorkshop(snapshot,q.campaignId,principal,q.actorId,q.targetId,q.materials);
else result=q.intent==='world-view'?worldView(s,principal,q.actorId):q.intent==='next-npc'?nextNpcTurn(s,principal):q.intent==='view'?view(s,q.actorId,principal):transact(path,q,principal);
console.log(JSON.stringify(result));
