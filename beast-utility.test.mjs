import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view} from './engine.mjs';
const fresh=(region='valedorn')=>createStartingWorld({campaignId:'beast-utilities',playerName:'Mira',region});
function harness(s,a){return {get state(){return s;},turn(targetId,intent='attempt'){
 s.actors[a].agency.goals=[{id:'test',intent,targetId,motive:'survival',priority:100,repeat:false,done:false}];s.actors[a].agency.routine.nextAt=s.time;
 const q={requestId:'utility-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:a,intent:'npc-turn',targetId:a};
 const r=resolve(s,q,'world');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'world').result,r.result);}return r.result;
 },act(intent,targetId){const q={requestId:'player-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId};const r=resolve(s,q,'player');if(r.result.status==='committed'){s=r.state;validate(s);}return r.result;},learn(fact){const q={requestId:'learn-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:[fact]}};const r=resolve(s,q,'gm');assert.equal(r.result.status,'committed');s=r.state;}};}
test('regeneration is paid, capped at maximum HP, actor owned and shares natural recovery',()=>{
 const a='wildlife-valedorn',h=harness(fresh(),a),key='wild-valedorn-utility-reedveil-renewal';
 assert.equal(h.turn(key,'rest').status,'rejected');h.state.actors[a].living.health.hp=38;
 const mana=h.state.actors[a].mana,r=h.turn(key,'rest');assert.equal(r.status,'committed',JSON.stringify(r));assert.equal(r.health.hpDelta,7);assert.equal(h.state.actors[a].living.health.hp,45);assert.equal(h.state.actors[a].mana,mana-5);assert.equal(r.evolvedAbility.utility,'rest');assert.equal(r.evolvedAbility.readyAt,h.state.time+60);
 h.state.actors[a].living.health.hp=30;assert.equal(h.turn(key,'rest').status,'rejected');
 assert.equal(view(h.state,a,'world').beastPower.utilities[0].name,'Reedveil Renewal');
 const bad=structuredClone(h.state);bad.targets[key].healthCare.hp=99;assert.throws(()=>validate(bad),/beast utility/);
});
test('prism barrier is an actual combat guard and absorbs an incoming strike',()=>{
 const a='wildlife-asteria',h=harness(fresh('asteria'),a),key='wild-asteria-utility-prism-barrier';
 assert.equal(h.turn(key).status,'rejected');h.learn('fact-species-glasswing');h.state.actors.a.attribute=100;assert.equal(h.act('move','road-wild-asteria').status,'committed');
 const r=h.turn(key);assert.equal(r.status,'committed',JSON.stringify(r));assert.equal(r.combat.mode,'brace');assert.equal(r.evolvedAbility.name,'Prism Barrier');
 assert.equal(h.turn('wild-asteria-ability-innate-glasswing-a').status,'rejected');const hit=h.act('attempt','wild-asteria-strike-a');assert.equal(hit.combat.damage,12);assert.equal(h.state.actors[a].combatGuard,undefined);
});
test('Frostmaw sense discovers real private resolved knowledge once, without exposing it to player',()=>{
 const a='wildlife-dravaryn',h=harness(fresh('dravaryn'),a),key='wild-dravaryn-utility-whitefang-scent',fact='fact-frostmaw-scent-trail';
 assert.ok(!h.state.actors[a].knowledge.includes(fact));const r=h.turn(key);assert.equal(r.status,'committed',JSON.stringify(r));assert.deepEqual(r.discovery.learned,[fact]);assert.ok(h.state.actors[a].knowledge.includes(fact));assert.ok(!h.state.actors.a.knowledge.includes(fact));assert.equal(h.turn(key).status,'rejected');
});
test('griffin uses real wing-dependent movement to escape, and player cannot use the private flight target',()=>{
 const a='wildlife-crownwind',h=harness(fresh('asteria'),a),key='crownwind-utility-skyward-flight';
 assert.equal(h.act('move','road-crownwind').status,'committed');assert.equal(h.act('move',key).reason,'beast-utility-owner');
 h.state.actors[a].living.health.hp=30;h.state.actors[a].living.health.injuries.push({id:'wing-test',site:'wings',description:'Blocked wing',blocks:['wings']});assert.equal(h.turn(key,'move').status,'rejected');h.state.actors[a].living.health.injuries=[];
 const r=h.turn(key,'move');assert.equal(r.status,'committed',JSON.stringify(r));assert.deepEqual(r.movement,{from:'crownwind-trail',to:'crownwind-eerie'});assert.equal(r.elapsed,15);assert.equal(h.turn('crownwind-utility-windward-descent','move').status,'rejected');
 assert.equal(h.act('move','road-crownwind-return').status,'committed');const back=h.turn('crownwind-utility-windward-descent','move');assert.equal(back.status,'committed',JSON.stringify(back));assert.equal(h.state.actors[a].location,'crownwind-trail');
});

test('independent surveyor presence drives griffin flight and safe return without a player encounter',()=>{
 const beast='wildlife-crownwind',guide='guide-crownwind',h=harness(fresh('asteria'),beast),flight='crownwind-utility-skyward-flight',descent='crownwind-utility-windward-descent';
 const guideTurn=(route)=>{
  const s=h.state; s.actors[guide].agency.goals=[{id:'survey-travel',intent:'move',targetId:route,motive:'growth',priority:100,repeat:false,done:false}];s.actors[guide].agency.routine.nextAt=s.time;
  // Ordinary independent movement is exercised before passing its state to the beast harness.
  const q={requestId:'guide-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:guide,intent:'npc-turn',targetId:guide};
  const r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.npcAction.targetId,route);validate(r.state);return r.state;
 };
 const arrived=guideTurn('road-crownwind');assert.equal(arrived.actors.a.location,'asteria-capital');assert.equal(arrived.actors[guide].location,'crownwind-trail');
 arrived.actors[beast].living.health.hp=30;
 const encounter=harness(arrived,beast);const before=encounter.state.actors[beast].mana;
 const out=encounter.turn(flight,'move');assert.equal(out.status,'committed',JSON.stringify(out));assert.equal(encounter.state.actors[beast].location,'crownwind-eerie');assert.equal(encounter.state.actors[beast].mana,before-5);
 assert.equal(encounter.turn(descent,'move').status,'rejected');
 // Return remains blocked after natural recovery while the guide is present.
 encounter.state.time+=30;assert.equal(encounter.turn(descent,'move').status,'rejected');
 const s=encounter.state;s.actors[guide].agency.goals=[{id:'survey-return',intent:'move',targetId:'road-crownwind-return',motive:'growth',priority:100,repeat:false,done:false}];s.actors[guide].agency.routine.nextAt=s.time;
 const q={requestId:'guide-return-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:guide,intent:'npc-turn',targetId:guide},r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.state.actors[guide].location,'asteria-capital');
 const returned=harness(r.state,beast);assert.equal(returned.turn(descent,'move').status,'committed');assert.equal(returned.state.actors[beast].location,'crownwind-trail');validate(returned.state);
});
