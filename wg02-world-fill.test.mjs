import {test} from 'node:test';
import {inheritanceGrades,populationWeights} from './inheritance.mjs';
import {continentalDisciplines,nativePool} from './world-inheritance.mjs';
import assert from 'node:assert/strict';
import {prepareStartingWorld,fillStartingWorld,finishStartingWorld} from './starting-world.mjs';
import {establishedOpeningOptions} from './starting-character.mjs';
import {resolve,validate,view} from './engine.mjs';
import {localCalendarDate} from './immersion.mjs';
import {mortalBody} from './species.mjs';
import {prepareCreatureTerritory,passageActive} from './creature-territory.mjs';
import {prepareEvolution} from './biological-evolution.mjs';
const YEAR=365*86400;
const entity=(kind,name,summary,links=[])=>({kind,name,summary,links});
const link=(id,kind='entity')=>({kind,id});
const fact=(entityId,text,kind='fact',discovery='narrative')=>({entityId,text,kind,discovery});
const route=(location,to,seconds)=>({location,progress:0,travel:{to,cost:0,seconds,requires:['walk']}});
const law='foundation-dimensional';
const culture={value:'public responsibility for tidal routes and independent household memories',customs:['recite the names of vanished harbours','exchange accounts of changes to the sea'],pressures:['disputes over access to preserved maps','the obligations of wealthy shipping houses'],motives:['aid','duty','growth','social']};
const polity={title:'Harbour Assembly',race:'human',secondary:'dwarf',government:'divided',office:'Harbour speaker',profession:'tide-records',skill:'route-notation',job:'Tide recorder',purpose:'maintaining safe maritime routes and public records',origin:'a federation of ferrymen and displaced archive households',population:6400,production:42,travel:1200,ancient:'none'};
function specimen(){return prepareStartingWorld({campaignId:'wg02-unpublished-specimen',seed:489137,worldRegion:'asteria',physicalEndurance:false,era:{name:'Age of Returning Waters',year:183,customCulture:culture,localEras:{'glassreach-world':'withering','seeded-frontier-1':'enlightenment'},civilisations:[{...polity,id:'rill',name:'Rill',capitalName:'Nine Ferries'},{...polity,id:'lume',name:'Lume',title:'Archive Houses',capitalName:'Cold Lantern',border:'glassreach-region',borderLocation:'glassreach-haven',race:'elf',secondary:'human',government:'dynastic',profession:'crystal-records',skill:'lens-reading',job:'Lens conservator',population:630,production:6,travel:14400,ancient:'soul'}]}});}
function npc(name,location,knowledge,living=mortalBody(name,'elf')){return {controller:'world',location,mana:100,attribute:32,proficiency:3,knowledge,living,agency:{personality:{ambition:35,diligence:84,caution:20,compassion:78,sociability:80},relationships:{},goals:[],memory:[],consents:[],shareable:[...knowledge],carePolicy:'trusted',routine:{interval:3600,nextAt:3600}}};}
function request(s,id,inputs){return {requestId:id,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs};}
function fill(d,id,inputs){const r=fillStartingWorld(d,request(d.state,id,inputs));assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.draft.state.time,d.state.time);return r.draft;}
function land(){const realm='nacre-realm',world='nacre-world',region='nacre-terrace',city='nacre-harbour',site='nacre-sanctuary',species='species-nacre-colossus',annals='era-history-'+world;
 const entities={};const facts={};const add=(id,kind,name,summary,links=[])=>{entities[id]=entity(kind,name,summary,links);facts['fact-'+id]=fact(id,summary);};
 add(realm,'realm','Nacre Expanse','A higher realm of mineral tides and stable islands.');add(world,'world','Nacre','A world of tidal shelves and luminous basins.',[link(realm)]);add(region,'region','The Sheltered Terraces','A port and a protected ancient sanctuary.',[link(world)]);add(city,'city','Shell Lantern','A harbour where archive families share navigation records.',[link(region)]);add(site,'wilderness','The Listening Shelf','The sanctuary is maintained by an independent ancient being.',[link(region)]);add(species,'species','Nacre colossi','Sapient mineral-shelled beings that long predate the harbour.',[link(world)]);add(annals,'archive','Nacre Annals','Local chronology and conflicting historical traditions.',[link(world)]);
 facts['fact-'+annals+'-culture']=fact(annals,'Hospitality and the preservation of oral records matter here, but families disagree on access to them.');facts['fact-'+annals+'-conditions']=fact(annals,'The present age has abundant spatial instruction but scarce provisions.');facts['fact-'+annals+'-tradition']=fact(annals,'Some singers claim the first shelves were formed by primordial colossi; others attribute them to vanished architects.','belief');
 for(const [id,location] of [['nacre-anchor',city],['nacre-glass-anchor','glassreach-haven']])add(id,'object',id,'A surveyed spatial landmark.',[link(location)]);
 return {entities,facts,worldScopes:{[realm]:{kind:'realm',fact:'fact-'+realm,resistance:4,realmProfile:{stratum:'higher',category:'mineral-tides',aether:'rich',fabric:'stable'}},[world]:{kind:'world',parent:realm,fact:'fact-'+world,resistance:4},[region]:{kind:'region',parent:world,locations:[city,site],fact:'fact-'+region,resistance:5}},wildSpecies:{[species]:{fact:'fact-'+species,family:'nacre-colossus'}},biospheres:{[region]:{capacity:50,populations:{[species]:2},abstract:true}},calendars:{[annals]:{name:'Nacre tide calendar',era:'Age of the Listening Shelves',year:1221,day:0,second:21600,weekday:0,weekdays:['Ebb','Flood','Slack'],months:[{name:'White Tide',days:90,season:'wet'},{name:'Still Tide',days:90,season:'dry'}]}},dimensionalAnchors:{'nacre-anchor':{law,location:city,fact:'fact-nacre-anchor',emergence:{key:'nacre-passage',destination:'nacre-glass-anchor',name:'Nacre Tide Passage',opensAt:0,closesAt:30*86400,period:60*86400,walkable:true}},'nacre-glass-anchor':{law,location:'glassreach-haven',fact:'fact-nacre-glass-anchor'}},targets:{'nacre-shelf-road':route(city,site,180),'nacre-shelf-return':route(site,city,180)}};
}
function people(){const city='nacre-harbour',site='nacre-sanctuary',guide='nacre-surveyor',guardian='nacre-guardian',org='nacre-record-house',bio='fact-'+guide,gbio='fact-'+guardian,warning='fact-nacre-warning',permission='fact-nacre-permission',finding='fact-nacre-finding',survey='nacre-survey',pass='nacre-pass';
 const entities={[org]:entity('organisation','Shell Lantern Record House','Independent navigators who retain records and publish safe routes.',[link(city)]),['person-'+guide]:entity('person','Evara Reed','Spatial surveyor of the Record House.',[link(guide,'actor'),link(city),link(org)]),['person-'+guardian]:entity('person','Oshal of the White Shelf','An ancient colossus that permits respectful study but refuses exploitation.',[link(guardian,'actor'),link(site)])};
 const facts={['fact-'+org]:fact(org,'The Record House maintains its own treasury and voluntary membership.'),[bio]:fact('person-'+guide,'Evara learned spatial geometry from successive generations of navigators and mapped the Nacre anchor. She prefers public access to maps over household monopolies.'),[gbio]:fact('person-'+guardian,'Oshal remembers the era of the vanished stone harbours. The colossus developed spiritual perception over centuries, without ever joining the harbour government.'),[warning]:fact(site,'The Listening Shelf requires the guardian’s personal permission before a survey.'),[permission]:fact(site,'Oshal may personally grant temporary survey permission.'),[finding]:fact(site,'Surveyed mineral channels reveal the original coastline beneath the shelf.','fact','resolved')};
 const guideKnowledge=[bio,'fact-'+org,'fact-nacre-anchor','fact-era-history-nacre-world'],guardKnowledge=[gbio,warning,permission,'fact-nacre-terrace','fact-species-nacre-colossus'];
 const g=npc('Oshal of the White Shelf',site,guardKnowledge,{name:'Oshal of the White Shelf',origin:'wildlife',health:{hp:800,maxHp:800,injuries:[]}});g.wildlife={species:'species-nacre-colossus',region:'nacre-terrace',anatomy:['shell','head','limbs','heart'],aggressive:false};
 const targets={['greet-'+guide]:{location:city,progress:0,social:{npc:guide,kind:'greet',seconds:30}},['greet-'+guardian]:{location:site,progress:0,social:{npc:guardian,kind:'greet',seconds:30}},[pass]:{location:site,progress:0,social:{npc:guardian,kind:'request-knowledge',topic:permission,seconds:60}},[survey]:{location:site,progress:0,context:{description:'Survey the ancient shoreline without extraction.',dc:1,cost:2,seconds:600,uses:1,requiresKnowledge:[warning,permission],successFacts:['fact-nacre-terrace',finding],sharedSurvey:true,siteSurvey:'nacre-terrace'}},'nacre-notice':{location:city,progress:0,context:{publicNotice:true,description:'Read the harbour’s charter, historical notices and sanctuary rules.',dc:1,cost:0,seconds:30,uses:1,requiresKnowledge:[],successFacts:[warning,'fact-'+org,'fact-nacre-anchor']}},'nacre-grain-import':{location:city,progress:0,goods:{kind:'sell',item:'highmere-grain',quantity:2,vendor:org,price:6,cost:0,seconds:60,dc:0,uses:10,requiresKnowledge:['fact-'+org]}},'nacre-grain-source':{location:'glassreach-haven',progress:0,goods:{kind:'buy',item:'highmere-grain',quantity:2,vendor:'market-glassreach',price:4,cost:0,seconds:60,dc:0,uses:10,requiresKnowledge:['fact-'+org]}},'nacre-join':{location:city,progress:0,organisation:{id:org,kind:'join',seconds:60,cost:0,uses:20}}};
 return {entities,facts,actors:{[guide]:npc('Evara Reed',city,guideKnowledge),[guardian]:g},lifecycles:{[guide]:{ageSeconds:116*YEAR},[guardian]:{ageSeconds:2700*YEAR}},accounts:[guide,guardian,org],stocks:{[guide]:{},[guardian]:{},[org]:{'highmere-grain':4}},accountEndowments:{[org]:{coins:300,fact:'fact-'+org}},organisations:{[org]:{roles:{leader:{title:'Keeper',rank:2,permissions:['appoint','treasury','command']},member:{title:'Recorder',rank:0,permissions:[]}},members:{[guide]:{role:'leader'}},entryRole:'member',open:true,entryFact:'fact-'+org,objectives:{}}},backgrounds:{[guide]:{events:[{fact:bio,ageSeconds:90*YEAR}],careers:{},proofs:[]},[guardian]:{events:[{fact:gbio,ageSeconds:1000*YEAR}],careers:{},proofs:[]}},dimensionalEnroll:{[guide]:{law,talent:{group:'dimensional',disciplines:['dimensional'],profile:'A'}}},soulEnroll:{[guardian]:{law:'foundation-soul',talent:{group:'soul',disciplines:['soul'],profile:'S'},focus:'spiritual-perception'}},historicalAttainment:{[guide]:{fact:bio,native:{dimensional:{attainment:5,anchors:['nacre-anchor'],sru:12}}},[guardian]:{fact:gbio,native:{soul:{stage:8,su:20,essence:12}}}},targets,creatureTerritories:{[guardian]:{location:site,warning,permission,request:pass,peaceful:true,survey,grace:300,duration:7200}}};
}
test('GM fills a new independent world, original people and ancient guardian before character selection',()=>{
 let d=specimen();const original=d.state,clock=original.time;
 d=fill(d,'nacre-land',land());d=fill(d,'nacre-people',people());
 assert.equal(d.state.actors.a.living.name,'Reserved player slot');assert.equal(d.state.time,clock);assert.equal(d.state.world.entities['person-player'],undefined);assert.equal(original.world.entities['nacre-world'],undefined);
 assert.equal(d.state.worldScopes['era-polity-lume-region'].parent,'glassreach-world');assert.equal(d.state.civilianSettlements['era-polity-rill-civilian-capital'].population,6400);assert.equal(d.state.civilianSettlements['era-polity-lume-civilian-capital'].population,630);
 assert.equal(d.state.economy.balances['nacre-record-house'],300);assert.ok(d.state.souls['nacre-guardian'].proofs.includes('refine'));assert.equal(d.state.dimensional['nacre-surveyor'].proofs.length,5);assert.equal(localCalendarDate(d.state,'nacre-harbour').year,1221);assert.ok(establishedOpeningOptions(d.state).locations.some(x=>x.id==='nacre-harbour'));
 let s=finishStartingWorld(d,{playerName:'Tali',playerAge:22,location:'nacre-harbour',creation:{race:'human',origin:'commoner',discipline:'none',family:'none'}});assert.equal(s.actors.a.location,'nacre-harbour');assert.ok(s.actors.a.knowledge.includes('fact-era-history-nacre-world-culture'));assert.ok(!s.actors.a.knowledge.includes('fact-nacre-finding'));assert.deepEqual(s.actors['nacre-guardian'],d.state.actors['nacre-guardian']);
 const act=(intent,targetId)=>{const q={requestId:'journey-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId};const r=resolve(s,q,'player');if(r.result.status==='committed')s=r.state;return r.result;};
 assert.equal(act('move','nacre-shelf-road').status,'committed');assert.equal(act('attempt','nacre-survey').status,'rejected');const greet=act('interact','greet-nacre-guardian');assert.equal(greet.social.outcome,'welcomed',JSON.stringify(greet));const grant=act('interact','nacre-pass');assert.equal(grant.social.outcome,'shared',JSON.stringify(grant));assert.equal(grant.creaturePassage.creature,'nacre-guardian');assert.equal(act('attempt','nacre-survey').success,true);assert.ok(s.actors.a.knowledge.includes('fact-nacre-finding'));assert.equal(s.biospheres['nacre-terrace'].populations['species-nacre-colossus'],2);
 assert.equal(act('move','nacre-shelf-return').status,'committed');assert.equal(act('join','nacre-join').status,'committed');const start=s.economy.balances.a;const survey=target=>{for(let i=0;i<4;i++){const result=act('attempt',target);assert.equal(result.status,'committed',JSON.stringify(result));if(result.success)return;}assert.fail('survey remained unsuccessful');};survey('natural-nacre-passage-survey-out');assert.equal(act('move','natural-nacre-passage-pass-out').status,'committed');assert.equal(localCalendarDate(s,s.actors.a.location).era,'Age of Withering');assert.equal(act('buy','nacre-grain-source').success,true);survey('natural-nacre-passage-survey-back');assert.equal(act('move','natural-nacre-passage-pass-back').status,'committed');assert.equal(act('sell','nacre-grain-import').success,true);assert.equal(s.economy.balances.a,start+2);assert.equal(s.goods.stocks['nacre-record-house']['highmere-grain'],6);assert.equal(s.goods.stocks['market-glassreach']['highmere-grain']??0,0);validate(s);
});

test('an original territorial sovereign independently negotiates with a mortal institution and uses its own anatomical power',()=>{
 let d=specimen(),terrain=land(),species='species-nacre-colossus',guardian='nacre-guardian',guide='nacre-surveyor',visitor='nacre-prospector',org='nacre-shelf-court',house='nacre-record-house',treaty='nacre-shelf-accord',site='nacre-sanctuary',city='nacre-harbour',attack='nacre-shell-resonance';
 terrain.wildSpecies[species].naturalAbility={name:'Shell resonance',damage:24,channel:'spiritual',cost:9,recovery:180,part:'shell'};
 d=fill(d,'sovereign-land',terrain);
 const b=people(),g=b.actors[guardian],e=b.actors[guide],biography='fact-'+visitor;
 g.wildlife.aggressive=true;b.creatureTerritories[guardian].peaceful=false;
 b.entities[org]=entity('organisation','Court of the White Shelf','An independent territorial authority represented by its ancient sovereign.',[link(site),link(guardian,'actor')]);
 b.facts['fact-'+org]=fact(org,'The Shelf Court maintains independent stewardship and negotiates access with the harbour.');
 g.knowledge.push('fact-'+org);g.agency.shareable.push('fact-'+org);g.agency.politicalStrategy=true;e.agency.politicalStrategy=true;
 b.organisations[org]={roles:{leader:{title:'Shelf sovereign',rank:2,permissions:['appoint','treasury','command']},member:{title:'Steward',rank:0,permissions:[]}},members:{[guardian]:{role:'leader'}},entryRole:'member',open:false,objectives:{}};
 b.accounts.push(org);b.stocks[org]={'highmere-grain':4};b.accountEndowments[org]={coins:60,fact:'fact-'+org};
 const political=(location,org,kind,extra)=>({location,progress:0,political:{org,kind,seconds:60,cost:0,uses:1,...extra}});
 b.targets['nacre-accord-offer']=political(site,org,'propose-treaty',{treaty,other:house,type:'trade',terms:'Permit mutually agreed archival and provision exchange; individual sanctuary permission remains separate.'});
 b.targets['nacre-accord-accept']=political(city,house,'ratify-treaty',{treaty});
 b.targets['nacre-accord-refuse']=political(city,house,'reject-treaty',{treaty});
 const goal=(id,intent,targetId,priority=100,repeat=false)=>({id,intent,targetId,motive:'duty',priority,repeat,done:false});
 g.agency.goals=[goal('offer','propose-treaty','nacre-accord-offer')];e.agency.goals=[];
 // Both decisions are disclosed opportunities, not preset response goals.
 // Existing political preference decides which one is taken.
 for(const targetId of ['nacre-accord-accept','nacre-accord-refuse']){const t=b.targets[targetId];t.opportunity={intent:t.political.kind,motive:'duty',priority:100,knowledge:'fact-'+house,opensAt:0,closesAt:86400,uses:1};}
 g.agency.routine={interval:1,nextAt:0};e.agency.routine={interval:1,nextAt:0};
 b.entities['person-'+visitor]=entity('person','Meren Flint','An independent prospector who visits the shelf without requesting access.',[link(visitor,'actor'),link(city)]);
 b.facts[biography]=fact('person-'+visitor,'Meren works independently and has heard the shelf warning.');
 b.actors[visitor]=npc('Meren Flint',city,[biography,'fact-nacre-warning']);b.actors[visitor].agency.goals=[goal('visit','move','nacre-shelf-road')];b.actors[visitor].agency.routine={interval:1,nextAt:0};
 b.lifecycles[visitor]={ageSeconds:40*YEAR};
 b.targets[attack]={location:site,progress:0,context:{actorId:guardian,description:'Shell resonance warning strike.',dc:1,cost:9,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:visitor,damage:24,damageKind:'spiritual',requires:['shell'],naturalForm:species,repeatable:true,fatal:false}};
 g.agency.goals.push(goal('defence','attempt',attack,50,true));
 b.targets['nacre-charter-exchange']={location:city,progress:0,goods:{kind:'buy',item:'highmere-grain',quantity:2,vendor:org,price:4,cost:0,seconds:60,dc:0,uses:10,requiresKnowledge:['fact-'+house]},treatyAccess:{treaty,org:house}};
 d=fill(d,'sovereign-people',b);
 let s=finishStartingWorld(d,{playerName:'Neris',playerAge:22,location:city,creation:{race:'human',origin:'commoner',discipline:'none',family:'none'}});
 const act=(intent,targetId,actorId='a',principal='player')=>{const q={requestId:'sovereign-'+s.revision+'-'+actorId+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId,intent,targetId};const r=resolve(s,q,principal);if(r.result.status==='committed'){s=r.state;assert.deepEqual(resolve(s,q,principal).result,r.result);}return r.result;};
 const turn=id=>act('npc-turn',id,id,'world');
 assert.equal(s.politics?.treaties?.[treaty],undefined);assert.equal(act('join','nacre-join').status,'committed');
 assert.equal(act('buy','nacre-charter-exchange').reason,'treaty-access');
 const offered=turn(guardian);assert.equal(offered.political?.status,'offered',JSON.stringify(offered));assert.equal(s.politics.treaties[treaty].proposedBy,guardian);
 // Counterfactual preference in a disposable test copy, not a live NPC edit.
 const dissent=structuredClone(s);Object.assign(dissent.actors[guide].agency.personality,{diligence:0,sociability:0,caution:100});
 const refusal=resolve(dissent,{requestId:'sovereign-dissent',campaignId:dissent.campaignId,expectedRevision:dissent.revision,rulesVersion:dissent.rulesVersion,actorId:guide,intent:'npc-turn',targetId:guide},'world');
 assert.equal(refusal.result.political?.status,'rejected',JSON.stringify(refusal.result));assert.equal(s.politics.treaties[treaty].status,'offered');
 const accepted=turn(guide);assert.equal(accepted.political?.status,'active',JSON.stringify(accepted));
 const stock=s.goods.stocks[org]['highmere-grain'],money=s.economy.balances[org],purse=s.economy.balances.a;
 const exchange=act('buy','nacre-charter-exchange');assert.equal(exchange.success,true,JSON.stringify(exchange));assert.equal(s.goods.stocks[org]['highmere-grain'],stock-2);assert.equal(s.economy.balances[org],money+4);assert.equal(s.economy.balances.a,purse-4);
 assert.equal(passageActive(s,guardian,'a'),false);assert.equal(passageActive(s,guardian,guide),false);
 const arrived=turn(visitor);assert.equal(arrived.movement?.to,site,JSON.stringify(arrived));
 const q={actorId:guardian,targetId:attack};assert.equal(prepareCreatureTerritory(s,q,s.targets[attack]).reason,'creature-warning-period');
 assert.equal(act('wait','wait-400').status,'committed');assert.equal(prepareCreatureTerritory(s,q,s.targets[attack]),null);
 const before=s.actors[guardian].mana,hit=turn(guardian);assert.equal(hit.combat?.kind,'strike',JSON.stringify(hit));assert.equal(hit.evolvedAbility?.form,species);assert.equal(s.actors[guardian].mana,before-9);assert.equal(s.creatureBreaths?.[guardian],undefined);assert.equal(prepareEvolution(s,q,s.targets[attack]).reason,'natural-recovery');
 assert.equal(s.politics.treaties[treaty].status,'active');
 assert.equal(act('move','nacre-shelf-road').status,'committed');assert.equal(act('attempt','nacre-survey').reason,'creature-permission');
 assert.equal(act('interact','greet-'+guardian).social?.outcome,'welcomed');assert.equal(act('interact','nacre-pass').social?.outcome,'shared');assert.ok(passageActive(s,guardian,'a'));
 assert.equal(prepareCreatureTerritory(s,{actorId:guardian,targetId:attack},{...s.targets[attack],combat:{...s.targets[attack].combat,opponent:'a'}}).reason,'creature-safe-conduct');
 const area={location:site,combat:{kind:'area',opponents:[visitor,'a']}};
 assert.equal(prepareCreatureTerritory(s,q,area).reason,'creature-safe-conduct');
 assert.equal(act('attempt','nacre-survey').success,true);validate(s);
});

test('world-first preparation permits a civilian-populated settlement without inventing named NPCs or opening opportunities',()=>{
 let d=specimen();const b=land(),village='nacre-ebb-village',empty='nacre-empty-village',city='nacre-harbour',org='nacre-record-house',cohort='nacre-ebb-residents',vacant='nacre-empty-residents';
 for(const [id,name] of [[village,'Ebb Crossing'],[empty,'Abandoned Crossing']]){
  b.entities[id]=entity('village',name,'A village on the Sheltered Terraces.',[link('nacre-terrace')]);
  b.facts['fact-'+id]=fact(id,name+' lies on a road to Shell Lantern.');
  b.worldScopes['nacre-terrace'].locations.push(id);
 }
 b.targets['nacre-ebb-road']=route(village,city,120);
 b.targets['nacre-ebb-return']=route(city,village,120);
 d=fill(d,'cohort-land',b);d=fill(d,'cohort-people',people());
 d=fill(d,'cohort-settlements',{entities:{[cohort]:entity('organisation','Ebb Crossing residents','Anonymous civilian population.',[link(village)]),[vacant]:entity('organisation','Abandoned Crossing residents','Former resident population.',[link(empty)])},stocks:{[cohort]:{'highmere-grain':20},[vacant]:{}},civilianSettlements:{[cohort]:{name:'Ebb Crossing',location:village,founder:org,food:'highmere-grain',population:80,storage:100,productivity:8,governance:true},[vacant]:{name:'Abandoned Crossing',location:empty,founder:org,food:'highmere-grain',population:20,storage:100,productivity:1,governance:true}}});
 // Counterfactual empty site: no live named resident and no civilian residents.
 const emptyState=structuredClone(d.state);Object.assign(emptyState.civilianSettlements[vacant],{resident:0,displaced:20});
 assert.ok(!establishedOpeningOptions(emptyState).locations.some(x=>x.id===empty));
 assert.ok(!Object.values(d.state.actors).some(a=>a.location===village));
 const catalog=establishedOpeningOptions(d.state);
 assert.ok(catalog.locations.some(x=>x.id===village));assert.ok(!catalog.jobs.some(x=>x.location===village));assert.ok(!catalog.training.some(x=>x.location===village));
 const s=finishStartingWorld(d,{playerName:'Maren',location:village,playerAge:25,creation:{origin:'commoner',race:'human',discipline:'none',family:'none'}});
 assert.equal(s.actors.a.location,village);assert.equal(s.civilianSettlements[cohort].resident,80);assert.deepEqual(s.goods.stocks[cohort],d.state.goods.stocks[cohort]);
 assert.equal(d.state.actors.a.living.name,'Reserved player slot');assert.equal(s.time,d.state.time);assert.ok(s.actors.a.knowledge.includes('fact-era-history-nacre-world'));assert.equal(localCalendarDate(s,village).era,'Age of the Listening Shelves');
 const move=resolve(s,{requestId:'ebb-to-harbour',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'move',targetId:'nacre-ebb-road'},'player');
 assert.equal(move.result.status,'committed',JSON.stringify(move.result));assert.equal(move.state.actors.a.location,city);assert.equal(move.state.time,s.time+120);validate(move.state);
});

test('an entirely authored world uses current native laws without mandatory continental geography or player-centred institutions',()=>{
 let d=prepareStartingWorld({campaignId:'wg02-independent-world',seed:489137,foundation:'authored',physicalEndurance:false});
 assert.deepEqual(Object.keys(d.state.world.entities),[]);assert.deepEqual(Object.keys(d.state.actors),['a']);assert.deepEqual(Object.keys(d.state.targets),[]);
 assert.equal(d.state.actors.a.living.name,'Reserved player slot');
 for(const key of ['martialLaws','arcaneLaws','soulLaws','runicLaws','dimensionalLaws','transmutationLaws','covenantLaws','mysticismLaws','divineFirmamentLaws'])assert.ok(Object.keys(d.state[key]).length,key);
 for(const system of continentalDisciplines){const p=d.state.inheritancePools[nativePool(system)];assert.equal(p.nativeLaw,system+'-v1');assert.deepEqual(p.weights,populationWeights);for(const grade of inheritanceGrades)assert.ok(p.traits.some(k=>d.state.inheritanceCatalog[k].grade===grade));}
 assert.equal(d.state.birthRegions,undefined);
 const b=land();delete b.entities['nacre-glass-anchor'];delete b.facts['fact-nacre-glass-anchor'];delete b.dimensionalAnchors;
 b.calendars.common=structuredClone(b.calendars['era-history-nacre-world']);
 d=fill(d,'independent-land',b);
 const city='nacre-harbour',guide='nacre-surveyor',guild='nacre-record-house',bio='fact-'+guide;
 const local=people();
 delete local.targets['nacre-grain-source'];delete local.targets['nacre-grain-import'];
 delete local.historicalAttainment[guide];local.inheritanceGenerate={[guide]:[nativePool('dimensional')]};
 local.actors[guide].knowledge=local.actors[guide].knowledge.filter(k=>k!=='fact-nacre-anchor');
 local.actors[guide].agency.shareable=[...local.actors[guide].knowledge];
 local.stocks[guild]={grain:4};local.items={grain:{name:'Nacre grain',kind:'food'}};
 local.targets['nacre-grain-buy']={location:city,progress:0,goods:{kind:'buy',item:'grain',quantity:1,vendor:guild,price:2,cost:0,seconds:60,dc:0,uses:4}};
 const guardian='nacre-guardian',trait='soul-heritage-essence-legendary',lineage=d.state.inheritanceCatalog[trait].lineage,guardianBody=local.actors[guardian].living;
 guardianBody.development={ancestry:{lineages:[lineage]},constitutions:[{id:trait,nativeLaw:'soul-v1',origin:'inherited',lineage,expression:'dormant'}],potential:[]};
 local.actors[guardian].agency.routine={interval:3600,nextAt:0};
 local.targets['nacre-soul-awaken']={location:'nacre-sanctuary',progress:0,soul:{law:'foundation-soul',kind:'awaken-trait',subject:trait,cost:2,su:0,seconds:60,dc:1}};
 d=fill(d,'independent-inhabitants',local);
 assert.equal(d.state.inheritanceDraws[guide].length,1);assert.equal(d.state.dimensional[guide].proofs.length,0);
 assert.ok((d.state.actors[guide].living.development.constitutions??[]).every(c=>c.expression==='dormant'));
 d=fill(d,'independent-historical-law',{soulLaws:{'nacre-spiritual-tradition':structuredClone(d.state.soulLaws['foundation-soul'])}});
 const former=finishStartingWorld(d,{playerName:'Tali',location:city,playerAge:22,creation:{race:'human',origin:'commoner',discipline:'soul',family:'none',nativeLaw:'nacre-spiritual-tradition',historicalAttainment:{biography:'Tali learned an independent spiritual tradition before arriving at the harbour.',native:{soul:{stage:1,su:0,essence:0}}}}});assert.equal(former.souls.a.law,'nacre-spiritual-tradition');assert.equal(former.souls.a.proofs.length,1);assert.ok(!Object.values(d.state.targets).some(t=>t.soul?.law==='nacre-spiritual-tradition'));validate(former);
 assert.throws(()=>finishStartingWorld(d,{playerName:'Tali',location:city,playerAge:22,creation:{race:'human',origin:'commoner',discipline:'soul',family:'none',nativeLaw:'nacre-spiritual-tradition',nativeHistory:'introductory'}}),/invalid local native law/);
 const before=structuredClone(d.state);
 assert.equal(view(d.state,guardian,'world').inheritanceTraining[0].targetId,'nacre-soul-awaken');
 assert.equal(view(d.state,guardian,'world').inheritanceTraining[0].label,'Attempt constitution awakening');
 assert.equal(view(d.state,guardian,'world').inheritances,undefined);
 // No player-specific continental partner, god, school or transit proposal
 // is installed when choosing any native discipline.
 for(const discipline of ['covenant','mysticism','dimensional','transmutation','soul']){
  const s=finishStartingWorld(d,{playerName:'Tali',location:city,playerAge:22,creation:{race:'human',origin:'commoner',discipline,family:'none',possessions:'provisions'}});
  assert.equal(s.actors.a.location,city);assert.equal(s.time,before.time);assert.equal(s.goods.stocks.a.grain,2);
  assert.deepEqual(Object.keys(s.actors),Object.keys(before.actors));assert.deepEqual(s.actors[guide],before.actors[guide]);
  assert.deepEqual(Object.keys(s.world.entities).filter(k=>k!=='person-player'),Object.keys(before.world.entities));
  assert.deepEqual(s.targets,before.targets);assert.equal(s.world.entities['asteria-capital'],undefined);assert.equal(s.world.entities['divine-heavens'],undefined);assert.equal(localCalendarDate(s,city).year,1221);
  const owner=discipline==='soul'?'souls':discipline;assert.equal(s[owner].a.law,'foundation-'+discipline);assert.equal(s.inheritanceDraws.a.length,1);assert.equal(s.inheritanceDraws.a[0].pool,nativePool(discipline));assert.ok((s.actors.a.living.development.constitutions??[]).every(c=>c.expression==='dormant'));assert.ok(!Object.values(s.supremeBirths??{}).some(x=>x.child==='a'));validate(s);
 }
 let s=finishStartingWorld(d,{playerName:'Tali',location:city,playerAge:22,creation:{race:'human',origin:'commoner',discipline:'soul',family:'none',possessions:'provisions'}});
 const act=(intent,targetId)=>{const r=resolve(s,{requestId:'authored-journey-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId},'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;return r.result;};
 const cash=s.economy.balances.a,stock=s.goods.stocks[guild].grain;
 assert.equal(act('buy','nacre-grain-buy').success,true);assert.equal(s.goods.stocks.a.grain,3);assert.equal(s.goods.stocks[guild].grain,stock-1);assert.equal(s.economy.balances.a,cash-2);
 act('move','nacre-shelf-road');assert.equal(s.actors.a.location,'nacre-sanctuary');act('interact','greet-nacre-guardian');assert.equal(act('interact','nacre-pass').social.outcome,'shared');assert.equal(act('attempt','nacre-survey').success,true);assert.ok(s.actors.a.knowledge.includes('fact-nacre-finding'));assert.equal(view(s,'a','player').inheritanceTraining,undefined);
 const oldMana=s.actors[guardian].mana,oldSU=s.souls[guardian].su,oldProofs=[...s.souls[guardian].proofs];const awaken=resolve(s,{requestId:'independent-awakening',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:guardian,intent:'npc-turn',targetId:guardian},'world');assert.equal(awaken.result.status,'committed',JSON.stringify(awaken.result));assert.equal(awaken.result.npcAction.targetId,'nacre-soul-awaken');assert.equal(awaken.result.success,true);s=awaken.state;assert.equal(s.actors[guardian].living.development.constitutions[0].expression,'expressed');assert.equal(s.souls[guardian].su,oldSU);assert.equal(s.actors[guardian].mana,oldMana-2);assert.deepEqual(s.souls[guardian].proofs,oldProofs);assert.equal(view(s,guardian,'world').inheritanceTraining,undefined);validate(s);
 assert.deepEqual(d.state,before);
});

test('authored geography admits contextual settlers, independent local instruction and a real funded satellite exchange',()=>{
 const region='nacre-terrace',city='nacre-harbour',market='nacre-exchange',notice='fact-nacre-exchange',custom='nacre-spiritual-tradition';
 let d=prepareStartingWorld({campaignId:'contextual-settlement',seed:7123,foundation:'authored',physicalEndurance:false});
 const terrain=land();delete terrain.entities['nacre-glass-anchor'];delete terrain.facts['fact-nacre-glass-anchor'];delete terrain.dimensionalAnchors;
 terrain.calendars.common=structuredClone(terrain.calendars['era-history-nacre-world']);
 d=fill(d,'land',terrain);
 const work=(kind,extra)=>({location:city,progress:0,profession:{kind,profession:'nacre-ledger',minimumCP:0,cost:0,seconds:60,dc:1,cp:1,uses:30,requiresSkills:[],requiresQualifications:[],wage:0,fee:0,employer:market,reputation:1,...extra}});
 d=fill(d,'work-and-tradition',{entities:{[market]:entity('market','The Pearl Ledger','Independent harbour exchange',[link(city)])},facts:{[notice]:fact(market,'The exchange offers local paid work and instruction.')},accounts:[market],accountEndowments:{[market]:{coins:50,fact:notice}},items:{'nacre-grain':{name:'Nacre grain',kind:'food'}},stocks:{[market]:{'nacre-grain':12}},professions:{'nacre-ledger':{skills:['tide-accounting'],qualifications:[],levels:[{cp:0,title:'Learner'},{cp:4,title:'Recorder'}]}},soulLaws:{[custom]:structuredClone(d.state.soulLaws['foundation-soul'])},targets:{'nacre-learn':work('apprentice',{skill:'tide-accounting'}),'nacre-work':work('work',{requiresSkills:['tide-accounting'],wage:3}),'nacre-awaken':{location:city,progress:0,soul:{law:custom,kind:'awaken',cost:1,su:0,seconds:60,dc:1}},'nacre-assess':{location:city,progress:0,soul:{law:custom,kind:'assess',cost:1,su:0,seconds:60,dc:1}}}});
 const before=structuredClone(d.state),input={location:city,count:1,discipline:'soul',nativeLaw:custom,nativeTraining:['nacre-awaken','nacre-assess'],knownFacts:[notice],livelihood:{coinReserve:3,stock:{},opportunities:{'nacre-learn':notice,'nacre-work':notice}}};
 const make=(inputs,id='resident')=>fillStartingWorld(d,{...request(d.state,id,inputs),intent:'gm-populate'});
 const rejected=make({...input,nativeLaw:'unregistered-tradition'},'bad-law');assert.equal(rejected.result.status,'rejected');assert.equal(rejected.draft,d);
 const added=make(input);assert.equal(added.result.status,'committed',JSON.stringify(added.result));const resident=added.result.world.population[0];assert.equal(added.draft.state.souls[resident].law,custom);assert.deepEqual(added.draft.state.souls[resident].proofs,[]);assert.equal(added.draft.state.actors[resident].career,undefined);assert.equal(added.draft.state.economy.balances[resident],0);assert.equal(added.draft.state.actors.a.living.name,'Reserved player slot');assert.deepEqual(d.state,before);
 const founder='nacre-satellite-council',founderFact='fact-'+founder,keeper='nacre-council-keeper';
 const chartered=fill(added.draft,'satellite-charter',{entities:{[founder]:entity('organisation','Satellite Council','A local council supporting the new community.',[link(city)])},facts:{[founderFact]:fact(founder,'The council has responsibility for the satellite.')},actors:{[keeper]:npc('Aven Tidekeeper',city,[founderFact],mortalBody('Aven Tidekeeper','human'))},lifecycles:{[keeper]:{ageSeconds:40*YEAR}},accounts:[founder,keeper],accountEndowments:{[founder]:{coins:12,fact:founderFact}},stocks:{[founder]:{},[keeper]:{}},organisations:{[founder]:{roles:{leader:{title:'Keeper',rank:2,permissions:['appoint','treasury','command']},member:{title:'Resident',rank:0,permissions:[]}},members:{[keeper]:{role:'leader'}},entryRole:'member',open:true,entryFact:founderFact,objectives:{}}}});
 const expansion={...request(chartered.state,'new-satellite',{region,hub:city,source:market,type:'tidework',name:'The Glass Shoals',culture:'A community of pearl-ink makers and tide readers.',item:'nacre-grain',residents:2,profession:'nacre-ledger',skill:'tide-accounting',civic:{founder,population:80,food:'nacre-grain',storage:100,productivity:1,provisions:4,coins:10,fiscal:{reserveCoins:3,levyPercent:10,dailyCap:2},funding:6,levy:1}}),intent:'gm-expand'};
 const unfunded=fillStartingWorld(chartered,{...expansion,requestId:'unfunded-satellite',inputs:{...expansion.inputs,civic:{...expansion.inputs.civic,provisions:9}}});assert.equal(unfunded.result.status,'rejected');assert.equal(unfunded.draft,chartered);
 const opened=fillStartingWorld(chartered,expansion);assert.equal(opened.result.status,'committed',JSON.stringify(opened.result));const place=opened.result.world.settlement,shop=place+'-exchange',n=opened.draft.state;assert.equal(n.world.entities[place].name,'The Glass Shoals');assert.ok(n.worldScopes[region].locations.includes(place));assert.equal(n.economy.balances[market],20);assert.equal(n.economy.balances[shop],20);assert.equal(n.goods.stocks[market]['nacre-grain'],4);assert.equal(n.goods.stocks[shop]['nacre-grain'],4);assert.equal(n.targets[place+'-apprentice'].profession.profession,'nacre-ledger');const cohort=opened.result.world.civilianSettlement;assert.equal(cohort,place+'-civilians');assert.equal(n.civilianSettlements[cohort].resident,80);assert.equal(n.goods.stocks[cohort]['nacre-grain'],4);assert.equal(n.economy.balances[cohort],10);assert.equal(n.time,0);assert.deepEqual(fillStartingWorld(opened.draft,expansion).result,opened.result);
 let s=finishStartingWorld(opened.draft,{playerName:'Tali',location:city,playerAge:22,creation:{race:'human',origin:'commoner',discipline:'none',family:'none'}});
 const receipts=[],run=()=>{s.time=Math.max(s.time,s.actors[resident].agency.routine.nextAt);const q={requestId:'resident-turn-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:resident,intent:'npc-turn',targetId:resident};const out=resolve(s,q,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.deepEqual(resolve(out.state,q,'world').result,out.result);receipts.push(out.result.npcAction.targetId);s=out.state;validate(s);};
 for(let i=0;i<8&&(!s.souls[resident].assessed||s.economy.balances[resident]<3);i++)run();
 assert.ok(receipts.includes('nacre-learn'),JSON.stringify(receipts));assert.ok(receipts.includes('nacre-work'),JSON.stringify(receipts));assert.ok(receipts.includes('nacre-awaken'),JSON.stringify(receipts));assert.ok(receipts.includes('nacre-assess'),JSON.stringify(receipts));assert.ok(receipts.indexOf('nacre-awaken')<receipts.indexOf('nacre-assess'));assert.ok(s.actors[resident].career['nacre-ledger'].skills.includes('tide-accounting'));assert.equal(s.economy.balances[resident]+s.economy.balances[market],20);assert.deepEqual(s.souls[resident].proofs,['awaken']);
 const reveal=resolve(s,{...request(s,'discover-shoals',{actorId:'a',facts:['fact-'+place]}),intent:'gm-reveal'},'gm');assert.equal(reveal.result.status,'committed');s=reveal.state;
 const move=resolve(s,{requestId:'visit-shoals',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'move',targetId:place+'-enter'},'player');assert.equal(move.result.status,'committed',JSON.stringify(move.result));assert.equal(move.state.actors.a.location,place);assert.equal(localCalendarDate(move.state,place).era,'Age of the Listening Shelves');validate(move.state);
 // Cross an actual daily boundary through the ordinary clock, not a separate simulator.
 s=move.state;s.time=Math.max(s.time,Math.floor(s.time/86400)*86400+84600);const beforeDay=s.civilianSettlements[cohort].shortageDays,stability=s.civilianSettlements[cohort].stability,trust=s.civilianSettlements[cohort].governance.confidence[founder];
 const wait={requestId:'shoals-daily-provisions',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'wait',targetId:'wait-3600'};const day=resolve(s,wait,'player');assert.equal(day.result.status,'committed',JSON.stringify(day.result));assert.equal(day.state.civilianSettlements[cohort].shortageDays,beforeDay+1);assert.equal(day.state.civilianSettlements[cohort].stability,stability-1);assert.equal(day.state.civilianSettlements[cohort].governance.confidence[founder],trust-3);assert.equal(day.state.goods.stocks[cohort]['nacre-grain']??0,0);assert.deepEqual(resolve(day.state,wait,'player').result,day.result);validate(day.state);
 // The founder's already authorised keeper has a contextual duty to
 // travel and steward the new community. Author only the fixture's motive
 // and stewardship policy; membership, funds, movement and purchases are
 // owned by the existing institution, clock, travel and civilian actions.
 s=day.state;
 const briefing=resolve(s,{...request(s,'brief-keeper',{actorId:keeper,facts:['fact-'+place]}),intent:'gm-reveal'},'gm');assert.equal(briefing.result.status,'committed',JSON.stringify(briefing.result));s=briefing.state;
 s.actors[keeper].agency.civilianStewardship=[cohort];s.actors[keeper].agency.goals.push({id:'visit-new-district',intent:'move',targetId:place+'-enter',motive:'duty',priority:100,repeat:false,done:false});validate(s);
 const turn=()=>{s.time=Math.max(s.time,s.actors[keeper].agency.routine.nextAt);const q={requestId:'shoals-steward-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:keeper,intent:'npc-turn',targetId:keeper};const o=resolve(s,q,'world');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.deepEqual(resolve(o.state,q,'world').result,o.result);s=o.state;validate(s);return o.result;};
 assert.equal(s.worldEvents[place+'-provision-call'].status,'open');assert.equal(s.organisations[founder].members[keeper].role,'leader');assert.equal(turn().npcAction.targetId,place+'-enter');assert.equal(s.actors[keeper].location,place);const purchased=turn();assert.equal(purchased.npcAction.targetId,place+'-civic-buy');assert.equal(s.goods.stocks[cohort]['nacre-grain'],2);assert.equal(s.goods.stocks[shop]['nacre-grain'],2);assert.equal(s.economy.balances[cohort],4);assert.equal(s.economy.balances[shop],26);assert.equal(s.economy.balances[keeper],0);assert.equal(s.worldEvents[place+'-provision-call'].status,'resolved');assert.equal(s.civilianSettlements[cohort].shortageDays,beforeDay+1);
 // The first intervention left more than the nominal coin reserve but less
 // than the actual quote. A second purchase requires real council funding.
 assert.equal(s.economy.balances[founder],12);const funded=turn();assert.equal(funded.npcAction.targetId,place+'-civic-fund');assert.equal(s.economy.balances[founder],6);assert.equal(s.economy.balances[cohort],10);assert.equal(s.goods.stocks[cohort]['nacre-grain'],2);
 const second=turn();assert.equal(second.npcAction.targetId,place+'-civic-buy');assert.equal(s.economy.balances[cohort],4);assert.equal(s.economy.balances[shop],32);assert.equal(s.goods.stocks[cohort]['nacre-grain'],4);assert.equal(s.goods.stocks[shop]['nacre-grain']??0,0);assert.equal(s.economy.balances[keeper],0);validate(s);
});
