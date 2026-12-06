import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view} from './engine.mjs';
import {supernaturalEncounters,creatureNature} from './supernatural-creatures.mjs';
import {evolvedProtection,speciesBiologicalForms} from './biological-evolution.mjs';
const fresh=(region='asteria')=>createStartingWorld({campaignId:'supernatural-test',playerName:'Mira',region});
function harness(s,a){return {get state(){return s;},act(intent,targetId){return this.go(intent,targetId,'a','player');},turn(targetId,intent='attempt'){s.actors[a].agency.goals=[{id:'test',intent,targetId,motive:'growth',priority:100,repeat:false,done:false}];s.actors[a].agency.routine.nextAt=s.time;return this.go('npc-turn',a,a,'world');},go(intent,targetId,actorId,principal){const q={requestId:'supernatural-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId,intent,targetId};const r=resolve(s,q,principal);if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,principal).result,r.result);}return r.result;}};}
test('four supernatural bodies have native powers, distinct manifestations and abstract habitats',()=>{const s=fresh();validate(s);for(const x of supernaturalEncounters){const v=view(s,x.actor,'world');assert.ok(v.beastPower.nature);assert.ok(s.actors[x.actor].wildlife.anatomy.includes(v.beastPower.nature.anchor));assert.equal(s.biospheres[x.region].abstract,true);assert.equal(speciesBiologicalForms(x.species).length,2);assert.ok(v.beastPower.ability);assert.ok(v.beastPower.utilities.length);}assert.equal(view(s,'a','player').beastPower,undefined);});
test('supernatural bodies resist or amplify the actual incoming damage channel',()=>{const s=fresh(),hit=kind=>({onSuccess:{damage:40,damageKind:kind}});assert.equal(evolvedProtection(s,'elemental-cinderwake',hit('kinetic'),true).plan.onSuccess.damage,22);assert.equal(evolvedProtection(s,'elemental-cinderwake',hit('magical'),true).plan.onSuccess.damage,52);assert.equal(evolvedProtection(s,'spirit-veilshade',hit('kinetic'),true).plan.onSuccess.damage,12);assert.equal(evolvedProtection(s,'revenant-oathgrave',hit('spiritual'),true).plan.onSuccess.damage,70);assert.equal(evolvedProtection(s,'mimic-gilded',hit('magical'),true).report.amplified,20);assert.equal(evolvedProtection(s,'wildlife-asteria',hit('magical'),true).report,undefined);});
test('mimic identity remains unknown until inspection, then its damage resistance is applied by real combat',()=>{const h=harness(fresh(),'mimic-gilded');h.state.actors.a.attribute=100;assert.equal(h.act('attempt','notice-gilded').status,'committed');assert.ok(!h.state.actors.a.knowledge.includes('fact-species-gilded-mimic'));assert.equal(h.act('move','road-gilded').status,'committed');assert.equal(h.act('attempt','gilded-strike').reason,'capability');assert.equal(h.act('attempt','inspect-gilded-coffer').status,'committed');assert.ok(h.state.actors.a.knowledge.includes('fact-species-gilded-mimic'));const r=h.act('attempt','gilded-strike');assert.equal(r.combat.damage,15);assert.equal(r.combat.evolvedProtection.absorbed,3);});
test('elemental earns core refinement and retains its elemental damage response',()=>{const a='elemental-cinderwake',h=harness(fresh('dravaryn'),a);h.state.actors[a].attribute=40;assert.equal(h.turn('cinderwake-evolve').status,'rejected');for(const cap of ['stable-heat-core','mantle-compression'])assert.equal(h.turn('cinderwake-biology-'+cap,'demonstrate').success,true);assert.equal(h.turn('cinderwake-evolve').evolution.form,'furnace-heart');assert.equal(h.state.actors[a].living.health.maxHp,140);assert.equal(evolvedProtection(h.state,a,{onSuccess:{damage:40,damageKind:'magical'}},true).plan.onSuccess.damage,52);});
test('spirit projection is a non-hostile independent actor, not automatic player access to the spirit realm',()=>{const a='spirit-veilshade',h=harness(fresh('elaris'),a);assert.equal(h.act('attempt','notice-veilshade').status,'committed');assert.equal(h.act('move','road-veilshade').status,'committed');assert.equal(h.turn('veilshade-ability-innate-veilshade-spirit-beast-a').status,'rejected');assert.equal(h.act('interact','greet-'+a).status,'committed');assert.equal(h.state.actors[a].wildlife.aggressive,false);});


import {territoryConsent,applyCreatureTerritory,prepareCreatureTerritory,validateCreatureTerritories,creatureTerritoryView} from './creature-territory.mjs';
test('peaceful guardian grants personal time-bounded non-extractive survey access, not a universal travel right',()=>{
 const guardian={location:'clearing',knowledge:['permission'],living:{name:'Guardian',health:{hp:100}},wildlife:{species:'treant',region:'grove',aggressive:false},agency:{shareable:['permission'],relationships:{},personality:{caution:80},memory:[]}};
 const visitor=()=>({location:'clearing',knowledge:['warning','permission'],living:{health:{hp:100}}});
 const s={time:100,revision:1,history:{},actors:{g:guardian,a:visitor(),b:visitor()},wildSpecies:{treant:{family:'treant'}},worldScopes:{grove:{kind:'region',locations:['clearing']}},world:{facts:{warning:{},permission:{},finding:{discovery:'resolved'}}},targets:{request:{location:'clearing',social:{npc:'g',kind:'request-knowledge',topic:'permission',seconds:60}},survey:{location:'clearing',context:{sharedSurvey:true,siteSurvey:'grove',requiresKnowledge:['warning','permission'],successFacts:['finding'],seconds:600}}},creatureTerritories:{g:{location:'clearing',warning:'warning',permission:'permission',request:'request',peaceful:true,survey:'survey',grace:300,duration:7200}}};
 validateCreatureTerritories(s);
 const q={actorId:'a',targetId:'request',requestId:'grant'};
 assert.equal(territoryConsent(s,q,'g').allowed,false);
 guardian.agency.memory.push({actorId:'a',outcome:'welcomed',revision:1});
 assert.equal(territoryConsent(s,q,'g').allowed,true);
 const result={success:true,revision:++s.revision,social:{npcId:'g',outcome:'shared',topic:'permission'}};
 applyCreatureTerritory(s,q,result);s.history.grant={result};validateCreatureTerritories(s);
 const survey=(actorId)=>prepareCreatureTerritory(s,{actorId,targetId:'survey'},s.targets.survey);
 assert.equal(survey('a'),null);assert.equal(survey('b').reason,'creature-permission');
 assert.equal(creatureTerritoryView(s,'a').creatureTerritories[0].survey,'survey');
 assert.equal(creatureTerritoryView(s,'b').creatureTerritories[0].survey,undefined);
 assert.equal(prepareCreatureTerritory(s,{actorId:'g',targetId:'strike'},{location:'clearing',combat:{kind:'strike',opponent:'b'}}).reason,'creature-nonhostile');
 s.time=result.creaturePassage.until-599;assert.equal(survey('a').reason,'creature-permission');
 s.time=200;guardian.agency.memory.push({actorId:'a',outcome:'attacked-hit',revision:++s.revision});
 assert.equal(survey('a').reason,'creature-permission');assert.equal(territoryConsent(s,q,'g').allowed,false);
 assert.equal(creatureTerritoryView(s,'a').creatureTerritories[0].safeConduct,false);
 assert.equal(prepareCreatureTerritory(s,{actorId:'g',targetId:'strike'},{location:'clearing',combat:{kind:'strike',opponent:'a'}}),null);
});

test('territorial area policy protects each local recipient without reallocating native output',()=>{
 const actor=(location='shelf')=>({location,living:{health:{hp:100}},agency:{memory:[]}});
 const s={time:1000,revision:4,actors:{g:actor(),visitor:actor(),intruder:actor(),away:actor('port')},history:{arrive:{result:{departure:{actorId:'intruder',time:500},movement:{to:'shelf'}}}},creatureTerritories:{g:{location:'shelf',peaceful:false,grace:300,duration:7200}},creaturePassages:{g:{visitor:{revision:2,until:2000}}}};
 const q={actorId:'g',targetId:'area'},target={location:'shelf',combat:{kind:'area',opponents:['intruder','visitor','away']}};
 assert.equal(prepareCreatureTerritory(s,q,target).reason,'creature-safe-conduct');
 s.actors.visitor.agency.memory=[];s.actors.g.agency.memory.push({actorId:'visitor',revision:3,outcome:'attacked-miss'});
 assert.equal(prepareCreatureTerritory(s,q,target),null);
 s.creatureTerritories.g.peaceful=true;assert.equal(prepareCreatureTerritory(s,q,target).reason,'creature-nonhostile');
 s.actors.g.agency.memory.push({actorId:'intruder',revision:4,outcome:'attacked-hit'});assert.equal(prepareCreatureTerritory(s,q,target),null);
 s.creatureTerritories.g.peaceful=false;s.actors.g.agency.memory=[];s.creaturePassages={};s.actors.visitor.location='port';s.time=700;assert.equal(prepareCreatureTerritory(s,q,target).reason,'creature-warning-period');
 s.time=800;assert.equal(prepareCreatureTerritory(s,q,target),null);assert.deepEqual(target.combat.opponents,['intruder','visitor','away']);
});
