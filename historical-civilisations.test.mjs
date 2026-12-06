import {test} from 'node:test';
import assert from 'node:assert/strict';
import {prepareStartingWorld,finishStartingWorld} from './starting-world.mjs';
import {establishedOpeningOptions} from './starting-character.mjs';
import {localMortalWeights,naturalCapabilities} from './species.mjs';
import {familyEligible} from './families.mjs';
import {resolve,validate} from './engine.mjs';
const base={seed:489137,worldRegion:'asteria',physicalEndurance:false};
test('era-dependent society has real species composition, lineage authority and a playable noncanonical settlement',()=>{
 const d=prepareStartingWorld({...base,campaignId:'era-polity-beasts',era:'beasts'}),s=d.state,org='era-polity-authority',loc='era-polity-capital';
 assert.equal(s.world.entities['era-polity'].kind,'kingdom');
 assert.ok(localMortalWeights(s,loc)['era-velari']>localMortalWeights(s,loc).beastfolk);
 assert.equal(s.actors['era-polity-leader'].living.race,'era-velari');
 assert.ok(naturalCapabilities(s.actors['era-polity-leader'].living,s).includes('climb-rock'));
 assert.equal(familyEligible(s,org,'era-polity-heir'),true);
 assert.equal(familyEligible(s,org,'era-polity-officer'),false);
 assert.ok(s.martial['era-polity-elder'].awake);
 assert.ok(establishedOpeningOptions(s).jobs.some(j=>j.location==='era-polity-village'&&j.profession==='territory-stewardship'));
 const player=finishStartingWorld(d,{playerName:'Dara',playerAge:30,location:loc,creation:{race:'era-velari',origin:'commoner',discipline:'none',family:'none'}});
 assert.equal(player.actors.a.location,loc);assert.equal(player.actors.a.living.race,'era-velari');validate(player);
});
test('enlightened society has divided authority, a real historic Runic installation, faster routes and independent paid engineering',()=>{
 const d=prepareStartingWorld({...base,campaignId:'era-polity-works',era:'enlightenment'}),s=d.state,o=s.organisations['era-polity-authority'];
 assert.deepEqual(o.roles.leader.permissions,['appoint']);assert.deepEqual(o.roles.finance.permissions,['treasury']);assert.deepEqual(o.roles.command.permissions,['command']);
 assert.equal(s.civilianSettlements['era-polity-civilian-capital'].population,7200);
 assert.equal(s.targets['era-polity-village-road'].travel.seconds,900);
 assert.ok(s.economy.professions['aether-engineering']);
 const art=s.runicArtifacts['era-polity-thermal-works'];assert.equal(art.owner,'era-polity-elder');assert.equal(art.proven,true);
 assert.equal(s.runic['era-polity-elder'].order,5);
 // Isolate the existing authored goal in a disposable scheduler fixture.
 // Direct NPC commands must remain rejected; the ordinary autonomous turn
 // selects and pays for the operation instead.
 const npc=s.actors[art.owner];npc.agency.routine.nextAt=s.time;npc.agency.goals=npc.agency.goals.filter(g=>g.targetId==='era-polity-thermal-use');npc.agency.goals[0].priority=100;
 const q={requestId:'test-thermal-work',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:art.owner,intent:'npc-turn',targetId:art.owner};
 const r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.ok(r.state.actors[art.owner].mana<s.actors[art.owner].mana);assert.ok(r.state.runicArtifacts['era-polity-thermal-works'].integrity<art.integrity);
 validate(r.state);
});

test('GM can author mixed societies and ancient traditions without fixed era, people or technology templates',()=>{
 const common={title:'Harbour Commonwealth',race:'halfling',secondary:'orc',government:'divided',office:'Harbour chair',profession:'tide-engineering',skill:'sluice-survey',job:'Tide engineer',purpose:'maintaining safe tidal transport',origin:'independent harbour compacts',population:1800,production:35,travel:1800,ancient:'none'};
 const culture={value:'public engineering and the preservation of oral histories',customs:['recite the tide records'],pressures:['competing water rights','disagreement over public infrastructure'],motives:['aid','growth','duty']};
 const era={name:'Age of the Drowned Roads',year:51,customCulture:culture,technical:'abundant',civilisations:[{...common,id:'tide',name:'Orun',capitalName:'Seven Locks',weights:[90,10]},{...common,id:'reed',name:'Mire',race:'orc',secondary:'halfling',government:'dynastic',profession:'reed-medicine',skill:'salve-making',job:'Reed healer',purpose:'preserving local healing knowledge',population:380,production:7,travel:10800,ancient:'soul'}],histories:{'elyndra-world':{periods:['Age of the Drowned Roadmakers','Long Flood'],traditions:['Old songs attribute submerged roads to an unknown people.']}}};
 const d=prepareStartingWorld({...base,campaignId:'era-authored-polities',era}),s=d.state;
 assert.equal(s.world.entities['era-polity-tide-capital'].name,'Seven Locks');
 assert.ok(localMortalWeights(s,'era-polity-tide-capital').halfling>localMortalWeights(s,'era-polity-tide-capital').orc);
 assert.ok(localMortalWeights(s,'era-polity-reed-capital').orc>localMortalWeights(s,'era-polity-reed-capital').halfling);
 assert.deepEqual(s.organisations['era-polity-tide-authority'].roles.finance.permissions,['treasury']);
 assert.ok(familyEligible(s,'era-polity-reed-authority','era-polity-reed-heir'));
 assert.ok(s.economy.professions['tide-engineering']&&s.economy.professions['reed-medicine']);
 assert.equal(s.runicArtifacts?.['era-polity-tide-thermal-works'],undefined);
 assert.match(s.world.facts['fact-era-history-elyndra-world-tradition'].text,/submerged roads/);
 assert.match(s.world.facts['fact-era-history-elyndra-world-culture'].text,/oral histories/);
 assert.notEqual(s.actors['era-polity-tide-leader'].living.name,s.actors['era-polity-reed-leader'].living.name);
 assert.notDeepEqual(s.actors['era-polity-tide-leader'].agency.personality,s.actors['era-polity-reed-leader'].agency.personality);
 validate(s);
});

test('an individually authored ancient apex practitioner uses actual native history rather than a title',()=>{
 const era={name:'Age of Deep Accord',year:305,localEras:{'glassreach-world':'withering'},histories:{'era-polity-deep-region':{era:'Age of the Remembered Shore',year:18,periods:['The Old Passage','The Years of Silence'],traditions:['Households preserve songs of an earlier sea.']}},civilisations:[{id:'deep',base:'cultivation',border:'glassreach-region',borderLocation:'glassreach-haven',ancient:'martial',elder:{name:'Sava of the Long Shore',race:'elf',age:310,history:'Sava developed their own embodied art over generations and adapted to the Glassreach Realm during an extended residence. They later withdrew from public authority to teach independent practitioners.',native:{realm:24,vital:100,adaptedRealm:'glassreach-realm'}}}]};
 const d=prepareStartingWorld({...base,campaignId:'era-contextual-apex',era}),s=d.state,id='era-polity-deep-elder';
 assert.equal(s.actors[id].living.name,'Sava of the Long Shore');assert.ok(s.actors[id].agency);
 assert.equal(s.martial[id].mc01.apex.completed.at(-1),'primordial');assert.equal(s.martial[id].mc01.apex.adaptedRealm,'glassreach-realm');
 assert.ok(s.actors[id].living.health.maxHp>100);
 assert.equal(s.worldScopes['era-polity-deep-region'].parent,'glassreach-world');assert.equal(s.targets['era-polity-deep-approach'].location,'glassreach-haven');assert.equal(s.targets['era-polity-deep-return'].travel.to,'glassreach-haven');
 const player=finishStartingWorld(d,{playerName:'Varo',playerAge:20,location:'era-polity-deep-capital',creation:{race:'human',origin:'commoner',discipline:'none',family:'none'}});
 assert.equal(player.actors.a.location,'era-polity-deep-capital');assert.ok(player.actors.a.knowledge.includes('fact-era-history-era-polity-deep-region'));validate(player);
});
