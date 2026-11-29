import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view} from './engine.mjs';
import {biologicalForm,speciesBiologicalForms,innateBeastAbility,beastThreat} from './biological-evolution.mjs';
function fixture(region='asteria'){return createStartingWorld({campaignId:'beast-powers',playerName:'Mira',region});}
function harness(s,actor){return {get state(){return s;},turn(targetId,intent='attempt'){
 s.actors[actor].agency.goals=[{id:'test',intent,targetId,motive:'survival',priority:100,repeat:false,done:false}];
 s.actors[actor].agency.routine.nextAt=s.time;const q={requestId:'beast-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:actor,intent:'npc-turn',targetId:actor};
 const r=resolve(s,q,'world');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'world').result,r.result);}return r.result;
 },move(targetId){const q={requestId:'move-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'move',targetId};const r=resolve(s,q,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);}};}
test('six distinct native abilities exist before evolution, independently of habitat simulation',()=>{
 const s=fixture();
 for(const id of ['wildlife-valedorn','wildlife-asteria','wildlife-dravaryn','wildlife-lythria','wildlife-elaris','wildlife-crownwind']){
  const w=s.actors[id].wildlife,p=innateBeastAbility(w.species),v=view(s,id,'world');
  assert.ok(p);assert.equal(v.beastPower.ability.name,p.name);assert.equal(v.biologicalForm,undefined);assert.equal(v.beastPower.threat.assessment,id==='wildlife-elaris'?'individual-heritage':'typical-species');assert.equal(w.instinct,undefined);
 }
 assert.equal(view(s,'a','player').beastPower,undefined);
});
test('native Frostmaw power costs actual mana, uses shared recovery and is not available to another species',()=>{
 const a='wildlife-dravaryn',key='wild-dravaryn-ability-innate-frostmaw-a',h=harness(fixture('dravaryn'),a);h.move('road-wild-dravaryn');
 const before=h.state.actors[a].mana,r=h.turn(key);assert.equal(r.status,'committed',JSON.stringify(r));assert.equal(r.evolvedAbility.name,'Frostbite Howl');assert.equal(h.state.actors[a].mana,before-5);assert.equal(r.evolvedAbility.readyAt,h.state.time+25);assert.equal(h.turn(key).status,'rejected');
 const broken=structuredClone(h.state);delete broken.history[broken.evolvedAbilities[a].receipt];assert.throws(()=>validate(broken),/evolved ability receipt/);
 const invalid=structuredClone(h.state);invalid.targets[key].combat.naturalForm='innate-glasswing';assert.throws(()=>validate(invalid),/evolved ability/);
});
test('Crownwind storm lineage earns two stages and uses its attained power and threat assessment',()=>{
 const a='wildlife-crownwind',h=harness(fixture(),a);h.state.actors[a].wildlife.potential='griffin-storm';h.state.actors[a].attribute=40;
 assert.equal(speciesBiologicalForms('species-crownwind-griffin').length,4);assert.equal(beastThreat(h.state,a).rank,'S');
 assert.equal(h.turn('crownwind-biology-claw-load','demonstrate').status,'rejected');
 assert.equal(h.turn('crownwind-biology-sustained-gale','demonstrate').status,'rejected');
 for(const cap of ['gale-lift','storm-conduction'])assert.equal(h.turn('crownwind-biology-'+cap,'demonstrate').success,true);
 const first=h.turn('crownwind-evolve');assert.equal(first.evolution.form,'stormcrest-griffin');assert.equal(h.state.actors[a].living.health.maxHp,144);
 for(const cap of ['sustained-gale','lightning-control'])assert.equal(h.turn('crownwind-biology-'+cap,'demonstrate').success,true);
 const second=h.turn('crownwind-evolve-tempest-sovereign');assert.equal(second.evolution.form,'tempest-sovereign');assert.equal(h.state.actors[a].living.health.maxHp,186);
 const v=view(h.state,a,'world');assert.equal(v.beastPower.threat.rank,'SSS');assert.equal(v.beastPower.threat.assessment,'attained-form');assert.equal(v.biologicalForm.previousForm,'Stormcrest Griffin');
 h.move('road-crownwind');assert.equal(h.turn('crownwind-ability-innate-crownwind-griffin-a').status,'rejected');
 const before=h.state.actors[a].mana,r=h.turn('crownwind-ability-tempest-sovereign-a');assert.equal(r.evolvedAbility.name,'Sovereign Thunder');assert.equal(h.state.actors[a].mana,before-18);
});
test('griffin solar branch has a different native protection and ability rather than interchangeable storm powers',()=>{
 const storm=biologicalForm('stormcrest-griffin'),solar=biologicalForm('sunmane-griffin'),dawn=biologicalForm('dawnward-griffin');
 assert.equal(storm.environment,25);assert.equal(solar.resistance,25);assert.equal(dawn.parent,'sunmane-griffin');assert.equal(dawn.ability.channel,'kinetic');assert.notEqual(storm.ability.part,solar.ability.part);
});

test('a griffin answers an independent local assailant with its own natural ability without a preauthored opponent target',()=>{
 let s=fixture(),beast='wildlife-crownwind',guide='guide-crownwind',place='crownwind-trail';
 const author=resolve(s,{requestId:'guide-defence',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{targets:{'guide-defence':{location:place,progress:0,context:{actorId:guide,description:'The surveyor strikes in self defence.',dc:1,cost:1,seconds:5,uses:1,requiresKnowledge:['fact-species-crownwind-griffin'],successFacts:[]},combat:{kind:'strike',opponent:beast,damage:18,damageKind:'kinetic',repeatable:true,fatal:false}}}}},'gm');
 assert.equal(author.result.status,'committed',JSON.stringify(author.result));s=author.state;
 const turn=(id,goal)=>{if(goal)s.actors[id].agency.goals=[{id:'encounter-test',intent:goal.intent,targetId:goal.targetId,motive:'survival',priority:100,repeat:false,done:false}];s.actors[id].agency.routine.nextAt=s.time;const q={requestId:'encounter-'+s.revision+'-'+id,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:id,intent:'npc-turn',targetId:id};const r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);assert.deepEqual(resolve(s,q,'world').result,r.result);return r.result;};
 turn(guide,{intent:'move',targetId:'road-crownwind'});assert.equal(s.actors.a.location,'asteria-capital');
 assert.equal(Object.values(s.targets).some(t=>t.context?.actorId===beast&&t.combat?.opponent===guide),false);
 turn(guide,{intent:'attempt',targetId:'guide-defence'});
 const before=s.actors[beast].mana,ability=innateBeastAbility(s.actors[beast].wildlife.species);
 s.actors[beast].agency.goals=[];const r=turn(beast);
 assert.ok(r.npcAction.targetId.startsWith('composed-combat-'));assert.equal(s.targets[r.npcAction.targetId].combat.opponent,guide);assert.equal(r.evolvedAbility.name,ability.name);
 assert.equal(s.actors[beast].mana,before-ability.cost);assert.equal(r.evolvedAbility.readyAt,s.time+ability.recovery);assert.equal(s.targets[r.npcAction.targetId].combat.fatal,false);
});
