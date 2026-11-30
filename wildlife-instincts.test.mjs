import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view} from './engine.mjs';
const actor='wildlife-crownwind',prey='species-sunhorn-ibex',region='crownwind-ridge',place='crownwind-trail';
function fixture(){const s=createStartingWorld({campaignId:'instinct-test',playerName:'Mira',region:'asteria',detailedWildlife:true});
 // These legacy scenarios isolate survival and territorial action selection.
 // New independent evolution goals are covered by beast-powers.test.mjs.
 s.actors[actor].agency.goals=s.actors[actor].agency.goals.filter(g=>g.motive!=='growth');return s;}
function request(s,intent,targetId,actorId='a'){return {requestId:'instinct-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId,intent,targetId};}
function turn(s){s.time=Math.max(s.time,s.actors[actor].agency.routine.nextAt);const q=request(s,'npc-turn',actor,actor),r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));validate(r.state);assert.deepEqual(resolve(r.state,q,'world').result,r.result);return r;}
test('hungry griffin independently retreats, consumes real prey once and returns to its range',()=>{
 let s=fixture();s.time=14400;const b=s.biospheres[region].populations[prey],count=s.biospheres[region].populations['species-crownwind-griffin'],hp=s.actors[actor].living.health.hp;
 const r=turn(s);s=r.state;assert.equal(r.result.npcAction.targetId,'crownwind-retreat');assert.equal(s.actors[actor].location,'crownwind-eerie');
 const before=s.actors[actor].mana,meal=turn(s);s=meal.state;assert.equal(meal.result.npcAction.targetId,'crownwind-feed');assert.equal(meal.result.wildlifeMeal.consumed,2);assert.equal(s.biospheres[region].populations[prey],b-2);assert.equal(s.actors[actor].mana,before-3);assert.equal(s.actors[actor].living.health.hp,hp);assert.equal(s.biospheres[region].populations['species-crownwind-griffin'],count);
 assert.equal(view(s,actor,'world').wildlifeSurvival.hungry,false);assert.equal(view(s,'a','player').wildlifeSurvival,undefined);
 const bad=structuredClone(s);delete bad.history[bad.actors[actor].wildlife.meal.receipt];assert.throws(()=>validate(bad),/meal receipt/);
 const returned=turn(s);assert.equal(returned.result.npcAction.targetId,'crownwind-return-range');assert.equal(returned.state.actors[actor].location,place);
});
test('wounded griffin retreats and recovers through actual rest rather than free healing',()=>{
 let s=fixture();s.actors[actor].living.health.hp=30;
 const r=turn(s);s=r.state;assert.equal(r.result.npcAction.targetId,'crownwind-retreat');assert.equal(s.actors[actor].living.health.hp,30);
 const rested=turn(s);s=rested.state;assert.equal(rested.result.npcAction.targetId,'crownwind-rest');assert.equal(s.actors[actor].living.health.hp,54);assert.equal(s.targets['crownwind-rest'].healthCare.uses,999);
});
test('warning interval prevents unprovoked immediate attack and ownership blocks player refuge route',()=>{
 let s=fixture();const q=request(s,'move','road-crownwind'),r=resolve(s,q,'player');assert.equal(r.result.status,'committed');s=r.state;
 assert.equal(resolve(s,request(s,'move','crownwind-retreat'),'player').result.reason,'wildlife-owner');
 const n=request(s,'npc-turn',actor,actor);assert.equal(resolve(s,n,'world').result.reason,'no-feasible-goal');
 s.time+=180;const attack=turn(s);assert.equal(attack.result.npcAction.targetId,'crownwind-dive');assert.equal(attack.result.combat.kind,'strike');
});
test('scarce prey cannot be fabricated, and the hungry animal remains in its refuge',()=>{
 let s=fixture();s.time=14400;s.biospheres[region].populations[prey]=1;
 s=turn(s).state;s.time=s.actors[actor].agency.routine.nextAt;
 const r=resolve(s,request(s,'npc-turn',actor,actor),'world');assert.equal(r.result.reason,'no-feasible-goal');assert.equal(r.state,s);assert.equal(s.biospheres[region].populations[prey],1);assert.equal(s.actors[actor].wildlife.meal,undefined);
});
