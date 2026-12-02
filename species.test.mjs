import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mortalBody,racialProfile,racialProtection,racialAdultYears,naturalCapabilities,mortalDescent} from './species.mjs';
import {validateLiving,livingView} from './living-actor.mjs';
import {fixture,resolve,validate} from './engine.mjs';
test('all eight mortal profiles own a distinct bounded physiology without personality or talent assignments',()=>{
 for(const race of ['human','elf','dwarf','beastfolk','halfling','orc','goblin','dragonkin']){
  const l=mortalBody('Ari',race),p=racialProfile(race);validateLiving(l);assert.equal(l.health.maxHp,p.baseHP);assert.equal(livingView(l).race.name,p.name);assert.equal(l.development,undefined);assert.equal(l.agency,undefined);assert.equal(racialAdultYears(l),p.adultYears);
 }
 assert.throws(()=>mortalBody('Ari','spirit'),/race/);assert.throws(()=>validateLiving({...mortalBody('Ari','elf'),origin:'divine'}),/racial identity/);
});
test('racial resistance changes actual shared health once and preserves positive damage and other channels',()=>{
 const s=fixture('racial-damage');s.actors.a.living=mortalBody('Ari','dragonkin');s.targets.stone.physical={onSuccess:{damage:20,damageKind:'kinetic'},onFailure:{damage:20,damageKind:'kinetic'}};validate(s);
 const q={requestId:'hit',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'practice',targetId:'stone'},r=resolve(s,q,'player');assert.equal(r.result.status,'committed');assert.equal(r.result.health.hpDelta,-17);assert.equal(r.result.health.racialProtection.absorbed,3);assert.equal(r.state.actors.a.living.health.hp,108);assert.deepEqual(resolve(r.state,q,'player').result,r.result);validate(r.state);
 for(const damageKind of ['magical','spiritual','backlash']){const plan={onSuccess:{damage:20,damageKind}};assert.equal(racialProtection(s.actors.a.living,plan,true).plan,plan);}
 const plan={onSuccess:{damage:1,damageKind:'kinetic'}};assert.equal(racialProtection(s.actors.a.living,plan,true).plan,plan);
});

test('natural traversal uses the same knowledge, injury and route planner requirements as ordinary movement',()=>{
 const s=fixture('racial-route');s.actors.a.living=mortalBody('Ari','goblin');s.targets.passage={location:'yard',progress:0,travel:{to:'cellar',cost:0,seconds:20,knowledge:'passage-map',requires:['walk'],natural:['compact-frame','low-light-vision']}};
 const q={requestId:'passage',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'move',targetId:'passage'};
 assert.equal(resolve(s,q,'player').result.reason,'route-unknown');s.actors.a.knowledge.push('passage-map');
 const human=structuredClone(s);human.actors.a.living=mortalBody('Ari','human');assert.equal(resolve(human,q,'player').result.reason,'racial-capability');
 const injured=structuredClone(s);injured.actors.a.living.health.injuries.push({id:'eye-injury',site:'eye',description:'Obstructed vision',blocks:['low-light-vision']});assert.equal(resolve(injured,q,'player').result.reason,'racial-capability');
 const r=resolve(s,q,'player');assert.equal(r.result.status,'committed');assert.equal(r.state.actors.a.location,'cellar');assert.equal(r.state.time,20);validate(r.state);
 const bad=structuredClone(s);bad.targets.passage.travel.natural=['flight'];assert.throws(()=>validate(bad),/travel route/);
});

test('mixed heritage expresses one real anatomical capability without stacking passive physiology or changing native potential',()=>{
 const secondary={race:'beastfolk',subtype:'river-beastfolk',expression:'swim-current'},l=mortalBody('Ari','goblin',undefined,secondary);
 validateLiving(l);assert.deepEqual(naturalCapabilities(l),['compact-frame','low-light-vision','swim-current']);assert.equal(l.health.maxHp,80);assert.equal(racialAdultYears(l),14);
 assert.equal(livingView(l).race.mixedHeritage.name,'Beastfolk');assert.equal(livingView(l).race.environmentResistance,10);assert.equal(l.development,undefined);
 assert.throws(()=>mortalBody('Ari','goblin',undefined,{...secondary,expression:'climb-rock'}),/mixed heritage/);
 assert.throws(()=>mortalBody('Ari','goblin',undefined,{race:'goblin'}),/mixed heritage/);
 assert.throws(()=>validateLiving({...l,origin:'spirit'}),/racial identity/);
 const s=fixture('mixed-route');s.actors.a.living=l;s.targets.passage={location:'yard',progress:0,travel:{to:'cellar',cost:0,seconds:20,knowledge:'passage-map',requires:['walk'],natural:['compact-frame','swim-current']}};
 const q={requestId:'mixed-pass',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'move',targetId:'passage'};
 s.actors.a.knowledge.push('passage-map');
 const injured=structuredClone(s);injured.actors.a.living.health.injuries.push({id:'blocked-swim',site:'leg',description:'Swimming impeded',blocks:['swim-current']});assert.equal(resolve(injured,q,'player').result.reason,'racial-capability');
 const r=resolve(s,q,'player');assert.equal(r.result.status,'committed');assert.equal(r.state.time,20);assert.deepEqual(resolve(r.state,q,'player').result,r.result);validate(r.state);
 const d=mortalDescent([mortalBody('First','halfling'),mortalBody('Second','dwarf','highland-dwarf')]);assert.deepEqual(d,{race:'halfling',mixedHeritage:{race:'dwarf',subtype:'highland-dwarf',expression:'low-light-vision'}});
 assert.deepEqual(naturalCapabilities(mortalBody('Third','halfling','marsh-halfling')),['compact-frame','swim-current']);
 assert.deepEqual(mortalDescent([l,mortalBody('Other','goblin')]),{race:'goblin',mixedHeritage:secondary});
});


import {localNaturalRoutes} from './travel-law.mjs';
test('known local cultural routes use actual anatomy rather than race labels, and preserve ordinary travel',()=>{
 const s=fixture('local-cultural-passage'),a=s.actors.a;
 a.living=mortalBody('Iri','human');s.targets.shortcut={location:'yard',progress:0,travel:{to:'cellar',cost:0,seconds:30,requires:['walk'],knowledge:'passage-map',natural:['swim-current']}};
 s.targets.road={location:'yard',progress:0,travel:{to:'cellar',cost:0,seconds:90,requires:['walk']}};
 assert.deepEqual(localNaturalRoutes(s,'a'),[]);
 a.knowledge.push('passage-map');assert.equal(localNaturalRoutes(s,'a')[0].reason,'racial-capability');
 const move=(targetId)=>resolve(s,{requestId:targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'move',targetId},'player');
 assert.equal(move('road').result.status,'committed');
 a.living=mortalBody('Iri','human',undefined,{race:'beastfolk',subtype:'river-beastfolk',expression:'swim-current'});
 assert.equal(localNaturalRoutes(s,'a')[0].available,true);assert.equal(localNaturalRoutes(s,'a',()=>false)[0].available,false);
 const result=move('shortcut');assert.equal(result.result.status,'committed');assert.equal(result.state.time,30);assert.equal(result.state.actors.a.location,'cellar');
 a.living.health.injuries.push({id:'injury',site:'leg',description:'Impaired swimming',blocks:['swim-current']});assert.equal(localNaturalRoutes(s,'a')[0].reason,'racial-capability');
});


import {emptyWorld} from './world-registry.mjs';
test('anatomical functions apply to original physical exploration tasks, including mixed ancestry and ordinary injury limitations',()=>{
 let s=fixture('anatomical-exploration');s.world=emptyWorld('gm');s.actors.a.living=mortalBody('Iri','goblin',undefined,{race:'beastfolk',subtype:'river-beastfolk',expression:'swim-current'});s.actors.a.attribute=50;
 const register={requestId:'register',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{entities:{ruin:{kind:'site',name:'Drowned Archive',summary:'Submerged inscription chamber',links:[]}},facts:{'fact-route':{entityId:'ruin',kind:'fact',discovery:'narrative',text:'A submerged narrow passage leads to a dark chamber.'},'fact-inscription':{entityId:'ruin',kind:'fact',discovery:'resolved',text:'The chamber bears a historical inscription.'}},targets:{explore:{location:'yard',progress:0,context:{actorId:'a',description:'Reach and inspect the submerged inscription',seconds:60,cost:2,dc:1,uses:1,requiresKnowledge:['fact-route'],successFacts:['fact-inscription']},physical:{natural:['compact-frame','low-light-vision','swim-current'],requires:['movement']}}}}};
 const authored=resolve(s,register,'gm');assert.equal(authored.result.status,'committed',JSON.stringify(authored.result));s=authored.state;
 const q=()=>({requestId:'explore',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'attempt',targetId:'explore'});
 assert.equal(resolve(s,q(),'player').result.reason,'capability');
 const revealed=resolve(s,{requestId:'reveal',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-route']}},'gm');assert.equal(revealed.result.status,'committed');s=revealed.state;
 const ordinary=structuredClone(s);ordinary.actors.a.living=mortalBody('Iri','goblin');assert.equal(resolve(ordinary,q(),'player').result.reason,'racial-capability');
 const impaired=structuredClone(s);impaired.actors.a.living.health.injuries.push({id:'eye',site:'eye',description:'Obstructed vision',blocks:['sight']});assert.equal(resolve(impaired,q(),'player').result.reason,'racial-capability');
 const exhausted=structuredClone(s);exhausted.actors.a.living.health.injuries.push({id:'lung',site:'chest',description:'Impaired exertion',blocks:['exertion']});assert.equal(resolve(exhausted,q(),'player').result.reason,'racial-capability');
 const before=q(),out=resolve(s,before,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(out.result.manaDelta,-2);assert.equal(out.result.elapsed,60);assert.deepEqual(out.result.discovery.learned,['fact-inscription']);assert.deepEqual(resolve(out.state,before,'player'),{state:out.state,result:out.result});validate(out.state);
 const invalid=structuredClone(s);invalid.targets.explore.physical.natural=['teleport'];assert.throws(()=>validate(invalid),/physical action/);
});

import {localMortalWeights,localMortalSubtypeWeights,validateMortalSpecies} from './species.mjs';
import {populationInputs} from './population.mjs';
test('random residents inherit local subtype distributions rather than a global subtype catalogue',()=>{
 const s=fixture('local-ancestry');s.world=emptyWorld('gm');
 for(const key of ['river','ridge','empty'])s.world.entities[key]={kind:'settlement',name:key,summary:key,links:[],revision:0};
 s.actors.a.location='river';s.actors.a.living=mortalBody('Sella','beastfolk','river-beastfolk');
 s.mortalSubtypes={'ridge-dweller':{race:'beastfolk',name:'Ridge Dweller',functions:['climb-rock'],settlements:{ridge:100}},'unsettled-variant':{race:'beastfolk',name:'Unsettled Variant',functions:['climb-rock']}};
 validateMortalSpecies(s);
 assert.deepEqual(localMortalWeights(s,'river'),{beastfolk:1});
 assert.deepEqual(localMortalSubtypeWeights(s,'river','beastfolk'),{'river-beastfolk':1});
 assert.deepEqual(localMortalWeights(s,'ridge'),{beastfolk:100});
 assert.deepEqual(localMortalSubtypeWeights(s,'ridge','beastfolk'),{'ridge-dweller':100});
 for(const [location,race,subtype,functions] of [['river','beastfolk','river-beastfolk',['swim-current']],['ridge','beastfolk','ridge-dweller',['climb-rock']],['empty','human',undefined,[]]]){
  const input={location,count:5,race:'random'},x=populationInputs(structuredClone(s),input),y=populationInputs(structuredClone(s),input);
  assert.deepEqual(x,y);
  for(const actor of Object.values(x.batch.actors)){assert.equal(actor.living.race,race);assert.equal(actor.living.subtype,subtype);assert.deepEqual(naturalCapabilities(actor.living,s),functions);}
 }
 const bad=structuredClone(s);bad.mortalSubtypes['ridge-dweller'].settlements={unknown:10};assert.throws(()=>validateMortalSpecies(bad),/invalid mortal subtype/);
 const deceased=structuredClone(s);deceased.actors.a.living.health.hp=0;assert.deepEqual(localMortalWeights(deceased,'river'),{human:1});
 const base=structuredClone(s);base.actors.a.living=mortalBody('Sella','beastfolk');assert.deepEqual(localMortalSubtypeWeights(base,'river','beastfolk'),{'':1});
});
