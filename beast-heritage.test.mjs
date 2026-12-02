import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view} from './engine.mjs';
import {heritageDefinition,beastTalent} from './beast-heritage.mjs';
import {beastThreat,evolvedProtection} from './biological-evolution.mjs';
const actor='wildlife-asteria',prefix='wild-asteria';
const fresh=(opts={})=>createStartingWorld({campaignId:'beast-heritage',playerName:'Mira',region:'asteria',...opts});
function harness(s,a){return {get state(){return s;},act(intent,targetId){const q={requestId:'heritage-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId};const r=resolve(s,q,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);return r.result;},turn(targetId,intent='attempt'){s.actors[a].agency.goals=[{id:'test',intent,targetId,motive:'growth',priority:100,repeat:false,done:false}];s.actors[a].agency.routine.nextAt=s.time;const q={requestId:'heritage-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:a,intent:'npc-turn',targetId:a};const r=resolve(s,q,'world');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'world').result,r.result);}return r.result;}};}
test('opening world has a rare Moonroot specimen, not universal exceptional beasts',()=>{
 const s=fresh();validate(s);
 const rare=Object.entries(s.actors).filter(([,a])=>a.wildlife?.heritage);
 assert.deepEqual(rare.map(([a])=>a),['wildlife-elaris']);
 const v=view(s,'wildlife-elaris','world').beastPower;
 assert.equal(v.heritage.bloodline,'Moonroot');assert.equal(v.heritage.constitution,'Lunar Heartwood');assert.equal(v.heritage.ability.name,'Lunar Crown');
 assert.equal(view(s,'a','player').beastPower,undefined);
 assert.equal(s.actors['wildlife-elaris'].wildlife.potential,'thornstag-moon');assert.equal(s.biologicalForms?.['wildlife-elaris'],undefined);
});
test('heritage profiles are species-bound coherent packages and cannot be paired with incompatible aptitude',()=>{
 const s=fresh({beastHeritages:{[actor]:'starblood-glasswing'}});validate(s);
 const w=s.actors[actor].wildlife;assert.equal(w.potential,'glasswing-resonant');assert.equal(beastTalent(s,actor,s.targets[prefix+'-biology-wing-load']),5);
 assert.equal(beastTalent(s,actor,s.targets[prefix+'-retaliate-a']),0);
 const bad=structuredClone(s);bad.actors[actor].wildlife.potential='glasswing-dense';assert.throws(()=>validate(bad),/individual wildlife/);
 assert.throws(()=>fresh({beastHeritages:{[actor]:'winterblood-frostmaw'}}),/heritage/);
 const hazard={onSuccess:{damage:40,damageKind:'magical'}},r=evolvedProtection(s,actor,hazard,true);
 assert.equal(r.plan.onSuccess.damage,28);assert.equal(r.report.heritage,'starblood-glasswing');assert.equal(r.report.absorbed,12);
 assert.equal(heritageDefinition('starblood-glasswing').ability.damage,48);
 const base=fresh();assert.ok(beastThreat(s,actor).hazards.special>beastThreat(base,actor).hazards.special);
});
test('inherited ability shares natural recovery, survives evolution and remains distinct from a normal innate power',()=>{
 const s=fresh({beastHeritages:{[actor]:'starblood-glasswing'}}),h=harness(s,actor);
 h.act('move','road-'+prefix);const inherited=prefix+'-ability-heritage-starblood-glasswing-a',normal=prefix+'-ability-innate-glasswing-a';
 assert.ok(view(h.state,actor,'world').beastPower.utilities.some(x=>x.key==='starblood-refraction'));assert.ok(!view(h.state,actor,'world').beastPower.utilities.some(x=>x.key==='prismatic-reconstitution'));
 const before=h.state.actors[actor].mana,r=h.turn(inherited);assert.equal(r.evolvedAbility.name,'Starlight Fracture');assert.equal(h.state.actors[actor].mana,before-12);
 assert.equal(h.turn(normal).status,'rejected');assert.equal(h.turn(prefix+'-utility-starblood-refraction').status,'rejected');h.act('move','road-'+prefix+'-return');
 assert.equal(h.turn(prefix+'-biology-impact-bracing','demonstrate').status,'rejected');
 for(const cap of ['wing-load','scale-resonance'])assert.equal(h.turn(prefix+'-biology-'+cap,'demonstrate').success,true);
 assert.equal(h.turn(prefix+'-evolve').evolution.form,'prismatic-glasswing');
 assert.equal(view(h.state,actor,'world').beastPower.heritage.ability.name,'Starlight Fracture');
 h.act('move','road-'+prefix);assert.equal(h.turn(normal).status,'rejected');
 const second=h.turn(inherited);assert.equal(second.evolvedAbility.name,'Starlight Fracture');
 assert.equal(h.turn(prefix+'-ability-prismatic-glasswing-a').status,'rejected');
 assert.ok(view(h.state,actor,'world').beastPower.utilities.some(x=>x.key==='starblood-refraction'));
 h.act('move','road-'+prefix+'-return');h.state.actors[actor].living.health.hp-=20;
 const mana=h.state.actors[actor].mana,renewed=h.turn(prefix+'-utility-prismatic-reconstitution','rest');assert.equal(renewed.status,'committed',JSON.stringify(renewed));assert.equal(renewed.health.hpDelta,20);assert.equal(h.state.actors[actor].mana,mana-9);assert.equal(renewed.evolvedAbility.readyAt,h.state.time+75);
 assert.equal(h.turn(prefix+'-utility-basalt-reconstitution','rest').status,'rejected');assert.equal(h.turn(prefix+'-utility-starblood-refraction').status,'rejected');
 const damaged=structuredClone(h.state);delete damaged.history[damaged.evolvedAbilities[actor].receipt];assert.throws(()=>validate(damaged),/evolved ability receipt/);
});
