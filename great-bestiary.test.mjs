import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view} from './engine.mjs';
import {bestiaryEncounters} from './starting-world-bestiary.mjs';
import {biologicalForm,beastThreat,speciesBiologicalForms} from './biological-evolution.mjs';
const fresh=(region='dravaryn')=>createStartingWorld({campaignId:'great-bestiary',playerName:'Mira',region});
function harness(s,a){return {get state(){return s;},act(intent,targetId){return this.go(intent,targetId,'a','player');},turn(targetId,intent='attempt'){s.actors[a].agency.goals=[{id:'test',intent,targetId,motive:'growth',priority:100,repeat:false,done:false}];s.actors[a].agency.routine.nextAt=s.time;return this.go('npc-turn',a,a,'world');},go(intent,targetId,actorId,principal){const q={requestId:'bestiary-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId,intent,targetId};const r=resolve(s,q,principal);if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,principal).result,r.result);}return r.result;}};}
test('four new actual encounters have separate species, anatomy, abstract habitats and native abilities',()=>{
 const s=fresh();validate(s);
 for(const x of bestiaryEncounters){const a=s.actors[x.actor],v=view(s,x.actor,'world');assert.equal(a.wildlife.species,x.species);assert.equal(a.location,x.place);assert.equal(s.biospheres[x.region].abstract,true);assert.equal(a.wildlife.instinct,undefined);assert.ok(v.beastPower.ability.name);assert.ok(v.beastPower.utilities.length);assert.ok(speciesBiologicalForms(x.species).length>=2);}
 assert.equal(beastThreat(s,'leviathan-nhalor').rank,'SSS');assert.equal(view(s,'a','player').fieldGuide?.some(x=>x.id==='species-tidevault-leviathan')??false,false);
});
test('Ashglass gaze causes actual movement-blocking injury and consumes the natural cooldown',()=>{
 const a='wildlife-ashglass',h=harness(fresh(),a);
 assert.equal(h.act('move','road-ashglass').reason,'route-unknown');assert.equal(h.act('attempt','notice-ashglass').status,'committed');assert.equal(h.act('move','road-ashglass').status,'committed');
 // This fixture tests the successful injury path, not random hit frequency.
 // Ensure the attack meets its actual defence threshold even on the lowest roll.
 h.state.actors[a].attribute=100;
 const mana=h.state.actors[a].mana,r=h.turn('ashglass-ability-innate-ashglass-basilisk-a');assert.equal(r.success,true,JSON.stringify(r));assert.equal(r.evolvedAbility.name,'Ashglass Gaze');assert.equal(h.state.actors[a].mana,mana-7);assert.ok(h.state.actors.a.living.health.injuries.some(i=>i.blocks?.includes('walk')));
 assert.equal(h.act('move','road-ashglass-return').reason,'physical-capability');assert.equal(h.turn('ashglass-ability-innate-ashglass-basilisk-a').status,'rejected');
 const escape=h.act('move','road-ashglass-crawl');assert.equal(escape.status,'committed',JSON.stringify(escape));assert.equal(escape.elapsed,16200);assert.ok(h.state.actors.a.living.health.injuries.some(i=>i.blocks?.includes('walk')));
});
test('Basilisk advances through two capability-earned forms rather than a generic rank ladder',()=>{
 const a='wildlife-ashglass',h=harness(fresh(),a);h.state.actors[a].attribute=40;
 assert.equal(h.turn('ashglass-evolve-monolith-basilisk').status,'rejected');
 for(const cap of ['scale-mineralization','gaze-focus'])assert.equal(h.turn('ashglass-biology-'+cap,'demonstrate').success,true);
 assert.equal(h.turn('ashglass-evolve').evolution.form,'stonevein-basilisk');
 for(const cap of ['deep-mineral-core','sustained-stone-gaze'])assert.equal(h.turn('ashglass-biology-'+cap,'demonstrate').success,true);
 assert.equal(h.turn('ashglass-evolve-monolith-basilisk').evolution.form,'monolith-basilisk');assert.equal(h.state.actors[a].living.health.maxHp,153);
 assert.equal(biologicalForm('monolith-basilisk').parent,'stonevein-basilisk');
});
test('Ithral is independently minded and passive toward an unprovoking visitor',()=>{
 const a='treant-ithral',h=harness(fresh('elaris'),a);assert.equal(h.act('attempt','notice-elderwood').status,'committed');assert.equal(h.act('move','road-elderwood').status,'committed');assert.equal(h.turn('elderwood-ability-innate-elderwood-treant-a').status,'rejected');assert.equal(h.act('interact','greet-'+a).status,'committed');assert.equal(h.state.actors[a].wildlife.aggressive,false);
});
test('legendary Leviathan is gated by actual local knowledge, with paid native attacks and no automatic advancement',()=>{
 const a='leviathan-nhalor',h=harness(fresh('lythria'),a);
 assert.equal(h.act('move','road-tidevault').reason,'route-unknown');assert.equal(h.act('attempt','notice-tidevault').status,'committed');assert.equal(view(h.state,'a','player').fieldGuide.find(x=>x.id==='species-tidevault-leviathan').rank,'SSS');
 assert.equal(h.act('move','road-tidevault').status,'committed');assert.equal(h.state.biologicalForms?.[a],undefined);
 const mana=h.state.actors[a].mana,r=h.turn('tidevault-ability-innate-tidevault-leviathan-a');assert.equal(r.evolvedAbility.name,'Tidevault Surge');assert.equal(h.state.actors[a].mana,mana-12);
});
