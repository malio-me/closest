import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fixture,validate} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';
import {runGmBatch,compactScene} from './gm-turn.mjs';
const world=()=>{const s=fixture('alpha');s.actors.a.living=ordinaryHuman('Traveller');return s;};
const step=(id,targetId)=>({principal:'player',action:{requestId:id,campaignId:'alpha',actorId:'a',rulesVersion:'b02b',intent:'wait',targetId},options:{worldTurns:0}});
const batch=(steps)=>({campaignId:'alpha',actorId:'a',expectedRevision:0,steps});
test('batch retains exact ordinary results and refuses replay',()=>{
 const s=world(),b=batch([step('one','wait-60'),step('two','wait-120')]),out=runGmBatch(s,b);
 let ordinary=s;for(const x of b.steps)ordinary=lockedGameplayOperation(ordinary,{...x.action,expectedRevision:ordinary.revision},x.principal,x.options).state;
 assert.deepEqual(out.state,ordinary);validate(out.state);assert.equal(out.result.time,180);assert.equal(out.result.stop,'complete');assert.equal(out.result.steps.length,2);
 const replay=runGmBatch(out.state,b);assert.equal(replay.state,out.state);assert.equal(replay.result.reason,'revision-or-replay');assert.equal(runGmBatch(out.state,{...b,expectedRevision:2}).state,out.state);
});
test('rejection retains committed prefix, never runs later steps',()=>{
 const s=world(),out=runGmBatch(s,batch([step('one','wait-60'),step('bad','wait-0'),step('later','wait-60')]));
 assert.equal(out.result.stop,'rejected');assert.equal(out.state.time,60);assert.equal(out.state.revision,1);assert.equal(out.state.history.later,undefined);validate(out.state);
});
test('wrong actor and duplicate IDs fail before any action',()=>{
 const s=world(),a=step('one','wait-60');assert.throws(()=>runGmBatch(s,batch([a,a])),/invalid GM step/);assert.throws(()=>runGmBatch(s,batch([a,{...step('two','wait-60'),principal:'other'}])),/invalid player scope/);assert.equal(s.revision,0);
});
test('scene returns current location, options and explicit full status only on request',()=>{
 const s=world(),v=compactScene(s,'a');assert.equal(v.location,'yard');assert.equal(v.revision,0);assert.ok(Array.isArray(v.options));assert.equal(v.status,undefined);assert.ok(compactScene(s,'a',{status:true}).status);
});
