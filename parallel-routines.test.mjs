import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fixture,validate,resolveScheduledNpcTurn,resolve} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';
function world(){
 const s=fixture('alpha');s.actors.a.living=ordinaryHuman('Player');
 for(const id of ['b','c']){
  s.actors[id]={...structuredClone(s.actors.a),location:id+'-town',controller:'world',living:ordinaryHuman(id),agency:{personality:{ambition:90,diligence:50,caution:10,compassion:20,sociability:50},relationships:{},goals:[{id:'practice',targetId:id+'-practice',intent:'practice',motive:'growth',priority:100,repeat:true,done:false}],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:60,nextAt:0}}};
  s.targets[id+'-practice']={location:id+'-town',progress:0};
 }
 return s;
}
const wait=(s,seconds)=>({campaignId:s.campaignId,actorId:'a',requestId:'player-wait',expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'wait',targetId:'wait-'+seconds});
test('independent remote practice settles within existing elapsed time and pays exact costs',()=>{
 const s=world(),q=wait(s,60),out=lockedGameplayOperation(s,q,'player',{worldTurns:2});
 assert.equal(out.state.time,60);assert.equal(out.state.revision,3);
 for(const id of ['b','c']){assert.equal(out.state.actors[id].mana,90);assert.equal(out.state.actors[id].agency.routine.nextAt,120);assert.equal(out.state.actors[id].agency.memory.length,1);}
 const records=Object.values(out.state.history).map(x=>x.result).filter(x=>x.npcAction);
 assert.equal(records.length,2);for(const r of records){assert.equal(r.elapsed,6);assert.deepEqual(r.concurrent,{startedAt:54,completedAt:60,worldElapsed:0});}
 validate(out.state);assert.equal(lockedGameplayOperation(out.state,q,'player',{worldTurns:2}).state,out.state);
});
test('too-short interval leaves remote private work due without free progress',()=>{
 const s=world(),out=lockedGameplayOperation(s,wait(s,3),'player',{worldTurns:2});assert.equal(out.state.time,3);assert.equal(out.state.revision,1);assert.equal(out.state.actors.b.mana,100);assert.equal(out.state.actors.b.agency.routine.nextAt,0);
});
test('standalone scheduler retains ordinary time and local actions remain sequential',()=>{
 const s=world();const direct=resolveScheduledNpcTurn(s,'world');assert.equal(direct.state.time,6);assert.equal(direct.result.concurrent,undefined);
 s.actors.b.location='yard';s.targets['b-practice'].location='yard';const out=lockedGameplayOperation(s,wait(s,60),'player',{worldTurns:1});assert.equal(out.state.time,66);assert.equal(out.state.actors.b.mana,90);
});
test('concurrent routines fit even when the player consumes the exact authorized budget',()=>{
 const s=world(),out=lockedGameplayOperation(s,wait(s,60),'player',{worldTurns:2,maxSeconds:60});assert.equal(out.state.time,60);assert.equal(out.state.revision,3);assert.equal(out.result.activity.remaining,0);validate(out.state);
});
test('the actor must have been due and the action feasible at the beginning of the interval',()=>{
 const s=world();s.actors.b.agency.routine.nextAt=59;s.actors.c.agency.routine.nextAt=120;
 const out=lockedGameplayOperation(s,wait(s,60),'player',{worldTurns:1,maxSeconds:60});assert.equal(out.state.time,60);assert.equal(out.state.revision,1);assert.equal(out.state.actors.b.mana,100);validate(out.state);
});

test('short consecutive turns accumulate private activity without extra time or early gains',()=>{
 const s=world(),first=lockedGameplayOperation(s,wait(s,3),'player',{worldTurns:2});
 assert.equal(first.state.actors.b.agency.routine.pending.startedAt,0);
 assert.equal(first.state.actors.b.mana,100);validate(first.state);
 const q={...wait(first.state,3),requestId:'second'};
 const out=lockedGameplayOperation(JSON.parse(JSON.stringify(first.state)),q,'player',{worldTurns:2});
 assert.equal(out.state.time,6);assert.equal(out.state.revision,4);
 assert.equal(out.state.actors.b.mana,90);assert.equal(out.state.actors.c.mana,90);
 assert.equal(out.state.actors.b.agency.routine.pending,undefined);validate(out.state);
});
test('a gap in evaluated intervals cannot be credited retroactively',()=>{
 const s=world(),first=lockedGameplayOperation(s,wait(s,3),'player',{worldTurns:2});
 const gap=lockedGameplayOperation(first.state,{...wait(first.state,1),requestId:'gap'},'player',{worldTurns:0});
 const out=lockedGameplayOperation(gap.state,{...wait(gap.state,3),requestId:'after-gap'},'player',{worldTurns:2});
 assert.equal(out.state.time,7);assert.equal(out.state.actors.b.mana,100);assert.equal(out.state.actors.b.agency.routine.pending.startedAt,4);validate(out.state);
});

test('a routine becoming due during an elapsed interval uses only its available time',()=>{
 const s=world();s.actors.b.agency.routine.nextAt=4;s.actors.c.agency.routine.nextAt=20;
 const first=lockedGameplayOperation(s,wait(s,6),'player',{worldTurns:2});
 assert.equal(first.state.time,6);assert.equal(first.state.revision,1);
 assert.equal(first.state.actors.b.agency.routine.pending.startedAt,4);assert.equal(first.state.actors.b.mana,100);
 const out=lockedGameplayOperation(first.state,{...wait(first.state,4),requestId:'finish'},'player',{worldTurns:2});
 assert.equal(out.state.time,10);assert.equal(out.state.revision,3);assert.equal(out.state.actors.b.mana,90);assert.equal(out.state.actors.c.mana,100);
 const r=Object.values(out.state.history).find(x=>x.result.npcAction).result;
 assert.deepEqual(r.concurrent,{startedAt:4,completedAt:10,worldElapsed:0});validate(out.state);
});
test('a changed actor or training target cannot inherit old routine credit',()=>{
 const s=world(),first=lockedGameplayOperation(s,wait(s,3),'player',{worldTurns:2});
 const altered=structuredClone(first.state);altered.actors.b.attribute++;altered.targets['c-practice'].progress++;
 const out=lockedGameplayOperation(altered,{...wait(altered,3),requestId:'changed'},'player',{worldTurns:2});
 assert.equal(out.state.time,6);assert.equal(out.state.revision,2);
 for(const id of ['b','c']){assert.equal(out.state.actors[id].mana,100);assert.equal(out.state.actors[id].agency.routine.pending.startedAt,3);}
 validate(out.state);
});

import {createStartingWorld} from './starting-world.mjs';
function divineWorld(){
 const s=createStartingWorld({campaignId:'divine-clock',playerName:'Traveller'});
 const gods=['deity-hearth','deity-stars'];
 for(const [id,a] of Object.entries(s.actors))if(a.agency?.routine)a.agency.routine.nextAt=gods.includes(id)?s.time:s.time+3600;
 return {s,gods};
}
test('remote gods draw from one finite source without extending mortal time',()=>{
 const {s,gods}=divineWorld(),targetId='draw-essence-heavens-deep',sourceId='essence-heavens-deep';
 for(const id of gods)s.actors[id].agency.goals=[{id:'draw',intent:'cultivate-godhood',targetId,motive:'growth',priority:100,repeat:true,done:false}];
 const before=s.divineEssenceSources[sourceId].remaining,out=lockedGameplayOperation(s,wait(s,60),'player',{worldTurns:2});
 assert.equal(out.state.time,s.time+60);assert.equal(out.state.revision,s.revision+3);
 const receipts=Object.values(out.state.history).map(x=>x.result).filter(r=>r.revision>s.revision&&r.npcAction);
 assert.equal(receipts.length,2);for(const r of receipts){assert.equal(r.npcAction.targetId,targetId);assert.equal(r.concurrent.worldElapsed,0);assert.ok(r.godhood.deuGained>0);}
 const gain=gods.reduce((n,id)=>n+out.state.divineFirmaments[id].deu-s.divineFirmaments[id].deu,0);
 assert.equal(before-out.state.divineEssenceSources[sourceId].remaining,gain);assert.ok(gain>0);validate(out.state);
});
test('independent remote patronage offers preserve recognition and income boundaries',()=>{
 const {s,gods}=divineWorld(),out=lockedGameplayOperation(s,wait(s,60),'player',{worldTurns:2});
 assert.equal(out.state.time,s.time+60);assert.equal(out.state.revision,s.revision+3);
 for(const id of gods){assert.equal(out.state.patronages[id].status,'offered');assert.equal(out.state.divinities[id].dp,s.divinities[id].dp);}
 const receipts=Object.values(out.state.history).map(x=>x.result).filter(r=>r.revision>s.revision&&r.npcAction);
 assert.equal(receipts.length,2);for(const r of receipts){assert.equal(r.patronage.kind,'offer-patronage');assert.equal(r.concurrent.worldElapsed,0);}
 validate(out.state);
});
