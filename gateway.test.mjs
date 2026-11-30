import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,readFileSync,copyFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fixture} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {dialogueRequest} from './gameplay.mjs';
test('gateway separate processes, campaign isolation and backup restoration',()=>{const d=mkdtempSync(join(tmpdir(),'elyndra-gateway-'));try{for(const id of ['alpha','beta'])writeFileSync(join(d,id+'.json'),JSON.stringify(fixture(id)),{mode:0o600});const call=(q,principal='player')=>spawnSync(process.execPath,[new URL('./gateway.mjs',import.meta.url).pathname,d,principal],{input:JSON.stringify(q),encoding:'utf8'});const q={requestId:'one',campaignId:'alpha',expectedRevision:0,actorId:'a',intent:'practice',targetId:'stone',rulesVersion:'b02b'};const b=readFileSync(join(d,'beta.json'),'utf8');const first=call(q);assert.equal(first.status,0,first.stderr);assert.equal(JSON.parse(first.stdout).status,'committed');assert.equal(readFileSync(join(d,'beta.json'),'utf8'),b);copyFileSync(join(d,'alpha.json'),join(d,'backup.json'));rmSync(join(d,'alpha.json'));copyFileSync(join(d,'backup.json'),join(d,'alpha.json'));assert.deepEqual(JSON.parse(call(q).stdout),JSON.parse(first.stdout));assert.equal(JSON.parse(call(q,'other').stdout).reason,'unauthorized');assert.notEqual(call({...q,campaignId:'../alpha'}).status,0);assert.equal(JSON.parse(call({campaignId:'alpha',actorId:'a',intent:'view'}).stdout).mana,90);}finally{rmSync(d,{recursive:true,force:true});}});

test('trusted gateway schedules an owned NPC without mutating the save',()=>{const d=mkdtempSync(join(tmpdir(),'elyndra-routine-'));try{const s=fixture('alpha');s.actors.b={...structuredClone(s.actors.a),controller:'world',living:ordinaryHuman('NPC'),agency:{personality:{ambition:50,diligence:50,caution:50,compassion:50,sociability:50},relationships:{},goals:[{id:'train',targetId:'stone',intent:'practice',motive:'growth',priority:10,repeat:true,done:false}],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:10,nextAt:0}}};const path=join(d,'alpha.json'),before=JSON.stringify(s);writeFileSync(path,before);const call=(q,principal)=>{const r=spawnSync(process.execPath,[new URL('./gateway.mjs',import.meta.url).pathname,d,principal],{input:JSON.stringify(q),encoding:'utf8'});assert.equal(r.status,0,r.stderr);return JSON.parse(r.stdout);};const query={campaignId:'alpha',intent:'next-npc'};assert.equal(call(query,'player'),null);const request=call(query,'world');assert.equal(request.actorId,'b');assert.equal(readFileSync(path,'utf8'),before);assert.equal(call(request,'world').status,'committed');assert.equal(call(query,'world'),null);assert.equal(JSON.parse(readFileSync(path)).actors.b.agency.routine.nextAt,16);}finally{rmSync(d,{recursive:true,force:true});}});


test('local gameplay gateway commits the player and autonomous NPC together, replaying without a second turn',()=>{
 const d=mkdtempSync(join(tmpdir(),'elyndra-play-'));try{
 const s=fixture('alpha');s.actors.a.living=ordinaryHuman('Traveller');s.actors.b={...structuredClone(s.actors.a),controller:'world',living:ordinaryHuman('Neighbour'),agency:{personality:{ambition:50,diligence:50,caution:50,compassion:50,sociability:50},relationships:{},goals:[{id:'train',targetId:'stone',intent:'practice',motive:'growth',priority:10,repeat:true,done:false}],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:10,nextAt:0}}};
 const path=join(d,'alpha.json');writeFileSync(path,JSON.stringify(s));
 const call=(q,p='player')=>spawnSync(process.execPath,[new URL('./gateway.mjs',import.meta.url).pathname,d,p],{input:JSON.stringify(q),encoding:'utf8'});
 const read=q=>{const r=call(q);assert.equal(r.status,0,r.stderr);return JSON.parse(r.stdout);};
 const scope={campaignId:'alpha',actorId:'a'},before=readFileSync(path,'utf8');assert.equal(read({...scope,intent:'gameplay-view'}).revision,0);assert.deepEqual(read({...scope,intent:'gameplay-options'}).options,[]);assert.equal(readFileSync(path,'utf8'),before);
 const action={...scope,requestId:'opening-play',expectedRevision:0,rulesVersion:'b02b',intent:'practice',targetId:'stone'},q={...scope,intent:'gameplay-turn',action,worldTurns:1};
 const first=read(q),after=readFileSync(path,'utf8'),n=JSON.parse(after);assert.equal(first.status,'committed');assert.equal(first.receiptRevision,1);assert.equal(first.current.revision,2);assert.equal(n.actors.a.mana,90);assert.equal(n.actors.b.mana,90);assert.equal(Object.keys(n.history).length,2);assert.equal(n.time,12);
 assert.deepEqual(read(q),first);assert.equal(readFileSync(path,'utf8'),after);assert.equal(read({...q,action:{...action,requestId:'stale'}}).reason,'revision');assert.equal(readFileSync(path,'utf8'),after);
 assert.notEqual(call({...q,action:{...action,campaignId:'beta'}}).status,0);assert.notEqual(call({...scope,intent:'gameplay-options'},'other').status,0);
 }finally{rmSync(d,{recursive:true,force:true});}
});


test('natural dialogue gateway preserves exact player speech, independent reply and revision-bound reconciliation',()=>{
 const d=mkdtempSync(join(tmpdir(),'elyndra-dialogue-'));try{
 const s=fixture('alpha');s.actors.a.living=ordinaryHuman('Traveller');s.actors.b={...structuredClone(s.actors.a),controller:'world',living:ordinaryHuman('Neighbour'),agency:{personality:{ambition:50,diligence:50,caution:50,compassion:50,sociability:65},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:10,nextAt:0}}};
 s.targets.greet={location:'yard',progress:0,social:{npc:'b',kind:'greet',seconds:60}};
 const path=join(d,'alpha.json');writeFileSync(path,JSON.stringify(s));
 const call=(q,p='player')=>spawnSync(process.execPath,[new URL('./gateway.mjs',import.meta.url).pathname,d,p],{input:JSON.stringify(q),encoding:'utf8'});
 const read=q=>{const r=call(q);assert.equal(r.status,0,r.stderr);return JSON.parse(r.stdout);};
 const scope={campaignId:'alpha',actorId:'a'},v=read({...scope,intent:'gameplay-view'});assert.equal(v.rulesVersion,'b02b');assert.equal(v.location,'yard');assert.deepEqual(v.conversation,[{targetId:'greet',npcId:'b',name:'Neighbour'}]);
 const q={...scope,intent:'gameplay-say',requestId:'greeting',expectedRevision:v.revision,rulesVersion:v.rulesVersion,targetId:v.conversation[0].targetId,utterance:'Good morning. How are you?',worldTurns:0};
 const first=read(q);assert.equal(first.status,'committed');assert.equal(first.social.outcome,'welcomed');assert.equal(first.social.dialogue.utterance,q.utterance);assert.ok(first.social.dialogue.reply);assert.equal(first.current.time,60);assert.equal(first.current.recentDialogue[0].utterance,q.utterance);
 const after=readFileSync(path,'utf8');assert.deepEqual(read(q),first);assert.deepEqual(read({...scope,intent:'gameplay-reconcile',action:dialogueRequest(q)}),first);assert.equal(readFileSync(path,'utf8'),after);
 assert.equal(read({...q,utterance:'Different speech'}).status,'rejected');assert.equal(readFileSync(path,'utf8'),after);
 assert.notEqual(call({...q,terms:{purpose:'request-loan'}}).status,0);assert.notEqual(call({...scope,intent:'gameplay-reconcile',action:{...dialogueRequest(q),requestId:'absent'}}).status,0);
 assert.notEqual(call({campaignId:'alpha',intent:'gameplay-create',creationOptions:{playerName:'Overwrite'}},'gm').status,0);assert.equal(readFileSync(path,'utf8'),after);
 assert.notEqual(call({campaignId:'beta',intent:'gameplay-create',creationOptions:{playerName:'Unauthorized'}}).status,0);
 }finally{rmSync(d,{recursive:true,force:true});}
});
