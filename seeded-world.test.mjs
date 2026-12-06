import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {generatedBeastDefinition} from './seeded-world.mjs';
import {drawPopulation} from './population.mjs';
import {validSpeciesEvolution} from './biological-evolution.mjs';
import {validSpeciesHeritages} from './beast-heritage.mjs';
import {resolve,validate,worldView} from './engine.mjs';
const options={campaignId:'seeded-world-test',playerName:'Mira',region:'valedorn',generatedWorld:true};
const ids=s=>Object.keys(s.worldScopes).filter(k=>k.startsWith('seeded-frontier-')).sort();
const signature=s=>ids(s).map(id=>({id,name:s.world.entities[id].name,terrain:s.world.entities[id].summary,route:s.targets[id+'-road'].location,seconds:s.targets[id+'-road'].travel.seconds,biosphere:s.biospheres[id],species:s.wildSpecies['species-'+id+'-beast']}));
test('seeded frontiers are reproducible, materially distinct and connected to actual playable owners',()=>{
 const a=createStartingWorld({...options,seed:2}),same=createStartingWorld({...options,campaignId:'same-seed-other-id',seed:2}),b=createStartingWorld({...options,seed:3});
 assert.deepEqual(signature(a),signature(same));assert.notDeepEqual(signature(a),signature(b));assert.notEqual(ids(a).length,ids(b).length);
 const traditions=s=>ids(s).map(id=>({history:s.world.facts['fact-'+id+'-shared-history'].text,belief:s.world.facts['fact-'+id+'-observance-belief'].text,name:s.world.entities[id+'-observance'].name,stock:s.goods.stocks[id+'-observance']['highmere-grain']}));
 assert.deepEqual(traditions(a),traditions(same));assert.notDeepEqual(traditions(a),traditions(b));
 const sources=s=>Object.fromEntries(Object.entries(s.dimensionalAnchors).filter(([k])=>k.startsWith('seeded-lattice-')));assert.deepEqual(sources(a),sources(same));assert.notDeepEqual(sources(a),sources(b));
 assert.equal(Object.keys(sources(a)).length,3);assert.equal(sources(a)['seeded-lattice-local'].emergence.destination,'seeded-lattice-2');
 const nativeSystems=['martial','soul','arcane','runic','dimensional','transmutation','covenant'];
 const nativeIds=[...nativeSystems.map(k=>'seeded-native-'+k),'power-seeded-tradition-worker'];
 const popSignature=s=>nativeIds.map(id=>({id,name:s.actors[id].living.name,race:s.actors[id].living.race,subtype:s.actors[id].living.subtype,background:s.backgrounds[id].events,potential:s.actors[id].living.development.potential,inheritance:s.inheritanceDraws[id].map(({pool,trait})=>({pool,trait}))}));
 assert.deepEqual(popSignature(a),popSignature(same));assert.notDeepEqual(popSignature(a),popSignature(b));
 for(const s of [a,b]){
  validate(s);
  const races=new Set(nativeIds.map(id=>s.actors[id].living.race));assert.equal(races.size,8);
  for(const system of nativeSystems){
   const id='seeded-native-'+system,registry=system==='soul'?'souls':system;
   assert.ok(s[registry][id]);assert.equal(s.actors[id].controller,'world');
   assert.ok(s.actors[id].agency.goals.some(g=>g.intent==='cultivate-'+system));
   assert.equal(s.backgrounds[id].events.length,['dimensional','transmutation'].includes(system)?4:3);assert.ok(s.actors[id].living.gender);const work=s.targets[id+'-livelihood'];assert.equal(work.profession.kind,'work');assert.ok(s.actors[id].career[work.profession.profession]);assert.ok(s.actors[id].agency.goals.some(g=>g.targetId===id+'-livelihood'&&g.intent==='work'));assert.equal(s.organisations[work.profession.employer].members[id].role,'member');assert.ok(s.inheritanceDraws[id].some(d=>d.pool==='continental-'+system));
   assert.equal((s.actors[id].living.evidence??[]).length,0);
   if(['dimensional','transmutation'].includes(system)){
    const bio='fact-'+id+'-native-history',native=s[registry][id];assert.ok(s.backgrounds[id].events.some(x=>x.fact===bio));assert.ok(s.actors[id].knowledge.includes(bio));assert.ok(!s.actors.a.knowledge.includes(bio));
    if(system==='dimensional'){assert.deepEqual(native.proofs,['awaken','orient']);assert.deepEqual(native.anchors,[]);assert.equal(native.sru,0);}
    else{assert.ok([2,3].includes(native.proofs.length));assert.equal(native.gcu,0);assert.equal(native.metabolic,0);assert.equal(native.modifications,undefined);}
   }
  }
  const god='deity-seeded-tradition',worker='power-seeded-tradition-worker';
  assert.ok(s.mysticism[worker]);assert.ok(s.divineFirmaments[god]);assert.equal(s.actors[god].controller,'world');assert.equal(s.divinities[god].origin,'traditional');
  assert.equal(s.patronages[god].status,'unrecognised');assert.equal(s.patronageFaith?.[worker],undefined);assert.equal(s.divineFirmaments[god].proofs.length,0);
  assert.ok(s.actors['seeded-local-spirit'].agency.goals.some(g=>g.intent==='cultivate-covenant'));
  assert.equal(s.actors.a.knowledge.includes('fact-'+god),false);
  const elder='seeded-lineage-ancestor',patron='seeded-lineage-patron',house='house-seeded-lineage';
  assert.ok(s.lifecycles[elder].death);assert.equal(s.actors[elder].living.health.hp,0);assert.equal(s.divinities[patron].origin,'postmortem');assert.equal(s.divinities[patron].mortal,elder);
  assert.ok(['woman','man','nonbinary'].includes(s.actors['seeded-lineage-head'].living.gender));assert.ok(['woman','man','nonbinary'].includes(s.actors['seeded-lineage-heir'].living.gender));
  const family=Object.entries(s.kinship).filter(([k,v])=>k.startsWith('seeded-lineage-sibling-'));assert.ok(family.length<=2);for(const [k,v] of family){assert.equal(v.parents[0],'seeded-lineage-head');assert.ok(s.lifecycles[k].ageSeconds<s.lifecycles['seeded-lineage-heir'].ageSeconds);assert.ok(s.actors[k].agency);}
  assert.equal(s.kinship['seeded-lineage-head'].parents[0],elder);assert.equal(s.patronages[patron].family,house);assert.equal(s.patronages[patron].status,'unrecognised');assert.equal(s.divinities[patron].dp,0);
  assert.equal(s.divineFirmaments[patron].proofs.length,0);assert.equal(s.patronageShrines['seeded-lineage-ancestor-sanctuary'].status,'unfunded');
  for(const phase of ['proof','death','ascend'])assert.ok(s.history['foundation-ancestor-seeded-lineage-'+phase]);
  assert.equal(s.politics?.treaties?.['seeded-provision-charter'],undefined);
  assert.equal(s.actors['seeded-grain-merchant'].controller,'world');
  assert.equal(s.actors.a.location,'valedorn-capital');assert.equal(s.world.entities.valedorn.name,'Valedorn');
  assert.equal(s.actors.a.knowledge.includes('fact-seeded-world-origin'),false);
  for(const id of ids(s)){
   const scope=s.worldScopes[id],route=s.targets[id+'-road'],town=id+'-town',sp='species-'+id+'-beast';
   assert.equal(scope.parent,'elyndra-world');assert.equal(route.travel.to,town);assert.equal(s.targets[id+'-return'].travel.to,route.location);
   const d=s.wildSpecies[sp],pred='species-'+id+'-predator';assert.equal(Object.keys(d.evolutionForms).length,5);assert.equal(Object.keys(d.potentialGroups).length,3);assert.equal(s.wildSpecies[pred].fieldProfile.niche,'predator');assert.equal(s.wildSpecies[pred].provisionPrey,sp);assert.ok(s.biospheres[id].populations[pred]>0);assert.ok(s.organisations[id+'-guild'].members[id+'-student']);assert.ok(s.backgrounds[id+'-student']);assert.ok(s.arcane?.[id+'-student']||s.runic?.[id+'-student']);assert.equal(s.politics?.treaties?.[id+'-charter'],undefined);assert.ok(s.organisations[id+'-council'].members[id+'-steward']);assert.deepEqual(s.kinship[id+'-apprentice'].parents,[id+'-steward']);
   assert.ok(s.goods.stocks['market-'+id][id+'-forage']>0);
   const obs=id+'-observance',keeper=obs+'-keeper',attendant=obs+'-attendant',hist='fact-'+id+'-shared-history',belief='fact-'+obs+'-belief',rumour='fact-'+obs+'-rumour';
   assert.equal(s.world.facts[belief].kind,'belief');assert.equal(s.world.facts[rumour].kind,'rumour');assert.equal(s.world.facts[hist].kind,'fact');
   assert.ok(s.actors[id+'-steward'].knowledge.includes(hist));assert.ok(s.actors[id+'-satellite-leader'].knowledge.includes(hist));assert.ok(s.actors[id+'-guildmaster'].knowledge.includes(hist));
   assert.ok(s.actors[keeper].knowledge.includes(belief));assert.ok(!s.actors[keeper].knowledge.includes(rumour));assert.ok(s.actors[attendant].knowledge.includes(rumour));assert.ok(!s.actors.a.knowledge.includes(hist));
   assert.ok(s.actors[keeper].career['ritual-service']);assert.equal(s.mysticism?.[keeper],undefined);assert.equal(s.divinities?.[keeper],undefined);assert.ok(s.goods.stocks[obs]['highmere-grain']>0);assert.equal(s.politics?.treaties?.[obs+'-accord'],undefined);
   assert.equal(s.targets[obs+'-civic-purchase'].warfare.purchase,obs+'-provisions');
   const village=id+'-satellite',authority=id+'-satellite-authority',leader=id+'-satellite-leader',member=id+'-satellite-member';
   const school=id+'-school',student=school+'-student',faculty=school+'-faculty',policy=s.organisations[school].academy;
   assert.ok(scope.locations.includes(school));assert.ok(policy.capacity>=3);assert.equal(s.organisations[school].members[student].role,'member');assert.equal(s.organisations[school].members[faculty].role,'leader');assert.ok(s.actors[student].agency.goals.some(g=>g.intent.startsWith('cultivate-')));assert.ok(s.actors[faculty].career);assert.equal(s.targets[school+'-road'].travel.to,school);assert.equal(s.targets[school+'-mentorship'].profession.mentor.actor,faculty);assert.equal(s.academySponsorships[school+'-grant-local'].sponsor,authority);assert.deepEqual(s.academySponsorships[school+'-grant-local'].receipts,{});assert.ok(s.actors[leader].knowledge.includes('fact-'+school));
   const sect=id+'-sect',disciple=sect+'-disciple';
   assert.equal(s.world.entities[sect].kind,'sect');assert.equal(s.organisations[sect].academy,undefined);assert.equal(s.organisations[sect].members[disciple].role,'member');assert.ok(!s.organisations[school].members[disciple]);assert.ok(s.actors[disciple].agency.goals.some(g=>g.intent.startsWith('cultivate-')));assert.equal(s.targets[sect+'-lesson'].profession.fee,0);assert.ok(s.actors[faculty].knowledge.includes('fact-'+sect));
   for(const [mentor,learner] of [[faculty,student],[sect+'-keeper',disciple]]){
    const system=['arcane','runic','martial','soul'].find(k=>s[k==='soul'?'souls':k]?.[learner]),owner=system==='soul'?'souls':system,attained=s[owner][mentor],beginner=s[owner][learner],bio='fact-'+mentor+'-native-history';
    assert.ok(attained);assert.equal(attained.law,beginner.law);assert.ok(s.actors[mentor].knowledge.includes(bio));assert.ok(s.backgrounds[mentor].events.some(x=>x.fact===bio));assert.ok(!s.actors.a.knowledge.includes(bio));
    if(system==='arcane'){assert.equal(attained.circle,1);assert.equal(attained.spells['academy-luminous-lance'].proven,true);assert.equal(beginner.circle,-1);}
    else if(system==='runic'){assert.ok(attained.order>=2);assert.ok(attained.patterns['continental-warm-pattern-1']);assert.equal(beginner.order,0);}
    else if(system==='martial'){assert.equal(attained.awake,true);assert.equal(beginner.awake,false);}
    else {assert.ok(attained.proofs.length>=2);assert.equal(beginner.proofs.length,0);}
    assert.ok(s.actors[mentor].living.health.maxHp>s.actors[learner].living.health.maxHp);
   }
   assert.ok(scope.locations.includes(village));assert.equal(s.targets[id+'-satellite-road'].travel.to,village);assert.equal(s.targets[id+'-satellite-return'].travel.to,town);
   assert.ok(s.world.facts['fact-'+village+'-history'].text.includes(s.world.entities[village].name));assert.equal(s.civilianSettlements[village+'-civilian'].founder,authority);assert.ok(s.actors[leader].agency.civilianStewardship.includes(village+'-civilian'));
   assert.equal(s.organisations[authority].members[leader].role,'leader');assert.ok(s.actors[member].career);
   if(s.world.entities[authority].kind==='noble-house'){assert.deepEqual(s.kinship[member].parents,[leader]);assert.equal(s.organisations[authority].members[member].role,'heir');assert.equal(s.families[authority].succession.vacancy,'seniority');}
   else assert.equal(s.kinship[member],undefined);
   assert.equal(s.politics?.treaties?.[village+'-agreement'],undefined);assert.equal(s.targets[village+'-agreement-purchase'].treatyAccess.org,id+'-council');assert.ok(s.actors[id+'-steward'].knowledge.includes('fact-'+village+'-charter'));
   const c=s.civilianSettlements[id+'-civilian'];assert.equal(c.location,town);assert.equal(c.founder,id+'-council');assert.equal(c.resident,c.population);assert.ok(c.fiscal);assert.ok(c.governance);assert.ok(s.actors[id+'-steward'].agency.civilianStewardship.includes(id+'-civilian'));
  }
  assert.equal(s.actors['seeded-frontier-1-beast'].controller,'world');assert.equal(s.actors['seeded-frontier-2-beast'],undefined);
 }
 let s=structuredClone(a),id='seeded-frontier-1',plant='species-'+id+'-plant';
 const act=(intent,targetId)=>{const q={requestId:'seed-test-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId};const r=resolve(s,q,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);assert.deepEqual(resolve(s,q,'player').state,s);return r.result;};
 assert.equal(s.actors.a.knowledge.includes('fact-'+id),false);
 act('attempt',id+'-notice-approach');assert.ok(s.actors.a.knowledge.includes('fact-'+id));
 act('move',id+'-road');assert.equal(s.actors.a.location,id+'-town');
 const practitioner='seeded-native-martial',request={requestId:'seeded-martial-turn-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:practitioner,intent:'npc-turn',targetId:practitioner};
 const independent=resolve(s,request,'world');assert.equal(independent.result.status,'committed',JSON.stringify(independent.result));assert.deepEqual(resolve(independent.state,request,'world').state,independent.state);s=independent.state;validate(s);
 assert.equal(s.actors[practitioner].controller,'world');

 act('attempt',id+'-notice-town');assert.ok(s.actors.a.knowledge.includes('fact-'+plant));
 const village=id+'-satellite',history='fact-'+village+'-history';
 assert.equal(s.actors.a.knowledge.includes(history),false);
 act('attempt',village+'-notice-approach');assert.ok(s.actors.a.knowledge.includes(history));
 act('move',id+'-satellite-road');assert.equal(s.actors.a.location,village);
 assert.ok(s.civilianSettlements[village+'-civilian'].resident>0);
 const denied={requestId:'satellite-unratified-trade',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'buy',targetId:village+'-agreement-purchase'};
 assert.equal(resolve(s,denied,'player').result.reason,'treaty-access');
 act('move',id+'-satellite-return');
 act('attempt',id+'-guild-notice');act('join',id+'-guild-join');assert.equal(s.organisations[id+'-guild'].members.a.role,'member');
 const native=s.actors[id+'-student'];assert.equal(native.controller,'world');assert.ok(native.agency.goals.some(g=>g.intent.startsWith('cultivate-')));
 act('buy',id+'-buy');assert.equal(s.goods.stocks.a[id+'-forage'],1);
 act('move',id+'-trail');
 const before=s.biospheres[id].populations[plant],harvest=act('gather',id+'-forage');assert.equal(harvest.success,true);assert.equal(s.biospheres[id].populations[plant],before-1);assert.equal(s.goods.stocks.a[id+'-forage'],2);
 act('move',id+'-trail-return');
 const source=s.dimensionalAnchors['seeded-lattice-1'].emergence,base='natural-'+source.key;
 // Normal elapsed travel must form the scheduled aperture; no artificial
 // discovery, seed reroll, direct time write or free crossing.
 if(s.time<source.opensAt){act('move',id+'-trail');act('move',id+'-trail-return');}
 while(s.time<source.opensAt){act('move',id+'-return');act('move',id+'-road');}
 assert.ok(s.dimensionalRifts[base+'-out']);assert.equal(s.worldScopes[base+'-realm'].realmProfile.category,source.profile.category);
 assert.equal(s.worldScopes[base+'-world'].parent,base+'-realm');assert.equal(s.actors.a.knowledge.includes('fact-'+base+'-region'),false);
 assert.equal(s.actors[base+'-steward'].controller,'world');assert.ok(s.civilianSettlements[base+'-town'].resident>0);
 const q={requestId:'unknown-aperture',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'move',targetId:base+'-pass-out'};assert.equal(resolve(s,q,'player').result.reason,'route-unknown');
 function survey(target){for(let n=0;n<4;n++)if(act('attempt',target).success)return;assert.fail('survey failed after four actual attempts');}
 survey(base+'-survey-out');act('move',base+'-pass-out');assert.equal(s.actors.a.location,base+'-landing');
 survey(base+'-survey-site');act('gather',base+'-gather');assert.ok(s.goods.stocks.a[base+'-ore']>0);
 act('move',base+'-enter-town');survey(base+'-survey-town');act('buy',base+'-buy-grain');act('sell',base+'-sell-mineral');
 assert.equal(s.goods.stocks[base+'-council'][base+'-ore'],1);
 act('move',base+'-leave-town');survey(base+'-survey-back');act('move',base+'-pass-back');assert.equal(s.actors.a.location,id+'-town');
 const saved=JSON.parse(JSON.stringify(s));validate(saved);assert.deepEqual(saved,s);
 assert.equal(worldView(saved,'player','a').actors,undefined);
 // Separate journey from the same opening: real stock and coin settlement
 // across two independently administered towns, plus replay.
 s=structuredClone(a);
 const first='seeded-frontier-1',second='seeded-frontier-2',grain='highmere-grain',sourceMarket='market-'+first+'-grain',destMarket='market-'+second+'-grain';
 const stock=s.goods.stocks[sourceMarket][grain],coins=s.economy.balances.a;
 act('attempt',first+'-notice-approach');act('move',first+'-road');act('attempt',first+'-grain-road-notice');act('buy','seeded-grain-road-buy');
 assert.equal(s.goods.stocks[sourceMarket][grain],stock-4);assert.equal(s.goods.stocks.a[grain],4);assert.equal(s.economy.balances.a,coins-4);
 if(s.targets[second+'-road'].location!==s.actors.a.location){act('move',first+'-return');}
 act('attempt',second+'-notice-approach');act('move',second+'-road');act('sell','seeded-grain-road-sell');
 assert.equal(s.goods.stocks.a[grain],undefined);assert.equal(s.goods.stocks[destMarket][grain],4);assert.equal(s.economy.balances.a,coins+2);
 assert.equal(s.politics?.treaties?.['seeded-provision-charter'],undefined);
 // A separate actual journey discovers the history, not the attendant's
 // private rumour. The council can buy the fellowship's finite grain.
 s=structuredClone(a);act('attempt',first+'-notice-approach');act('move',first+'-road');
 const obs=first+'-observance',hist='fact-'+first+'-shared-history',rumour='fact-'+obs+'-rumour';
 act('attempt',obs+'-notice-town');assert.ok(s.actors.a.knowledge.includes(hist));assert.ok(!s.actors.a.knowledge.includes(rumour));
 act('join',obs+'-join');assert.equal(s.organisations[obs].members.a.role,'member');assert.equal(s.mysticism?.a,undefined);
 const grainBefore=s.goods.stocks[obs][grain],coinsBefore=s.economy.balances.a;
 act('buy',obs+'-provisions');assert.equal(s.goods.stocks[obs][grain],grainBefore-4);assert.equal(s.economy.balances.a,coinsBefore-3);
 // The generated leader's ordinary proposal is separately resolved from
 // the counterpart's response. Select just that authored goal to test it.
 const keeper=obs+'-keeper',peer=first+'-guildmaster';
 s.actors[keeper].agency.goals=s.actors[keeper].agency.goals.filter(g=>g.id==='negotiate-records');s.actors[keeper].agency.routine.nextAt=s.time;
 const turn=(id)=>{const q={requestId:'tradition-turn-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:id,intent:'npc-turn',targetId:id};const r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);assert.deepEqual(resolve(s,q,'world').state,s);return r.result;};
 const offered=turn(keeper);assert.equal(offered.political.kind,'propose-treaty');assert.equal(s.politics.treaties[obs+'-accord'].status,'offered');
 s.actors[peer].agency.goals=[];s.actors[peer].agency.routine.nextAt=s.time;
 const decision=turn(peer);assert.ok(['ratify-treaty','reject-treaty'].includes(decision.political.kind));assert.ok(['active','rejected'].includes(s.politics.treaties[obs+'-accord'].status));
});

test('generated species definitions retain connected evolution graphs and coherent rare inherited groups',()=>{
 const archetype={name:'Test hornback',family:'grazer',part:'horns',ability:'Horn resonance',channel:'magical',forms:['Mistcrest','Stonecrest'],hazards:[2,3,2,1,1]},sp='species-test-hornback';let exceptional=0;const seen=new Set();
 for(let seed=0;seed<256;seed++){const rng={rng:seed},draw=n=>drawPopulation(rng,n),g=generatedBeastDefinition(sp,archetype,draw,{prey:'species-test-grass',mount:true});assert.ok(validSpeciesEvolution(sp,g.definition));assert.ok(validSpeciesHeritages(sp,g.definition));assert.ok(g.definition.potentialGroups[g.potential]);seen.add(g.potential);if(g.heritage){exceptional++;assert.equal(g.definition.heritages[g.heritage].aptitude,g.potential);assert.equal(Object.values(g.definition.manifestations)[0].heritage,g.heritage);}}
 assert.equal(seen.size,3);assert.ok(exceptional>0&&exceptional<30);
});

test('generated schools apply real admission, paid tuition, professional practice and independently funded grants',()=>{
 let s=createStartingWorld({...options,campaignId:'generated-school-play',seed:2}),id='seeded-frontier-1',school=id+'-school',student=school+'-student',faculty=school+'-faculty',policy=s.organisations[school].academy,grant=school+'-grant-faculty';
 const act=(intent,targetId)=>{const q={requestId:'school-action-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId};const r=resolve(s,q,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);assert.deepEqual(resolve(s,q,'player').state,s);return r.result;};
 act('attempt',id+'-notice-approach');act('move',id+'-road');act('attempt',id+'-satellite-notice-approach');act('move',id+'-satellite-road');
 assert.ok(!s.actors.a.knowledge.includes('fact-'+school));act('attempt',school+'-notice-village');act('move',school+'-road');
 const coins=s.economy.balances.a,treasury=s.economy.balances[school];act('join',school+'-join');assert.equal(s.economy.balances.a,coins-policy.tuition);assert.equal(s.economy.balances[school],treasury+policy.tuition);assert.equal(s.organisations[school].members.a.role,'member');
 const lesson=s.targets[school+'-lesson'].profession,skill=lesson.skill;
 assert.equal(s.actors.a.career?.[lesson.profession],undefined);const learned=act('apprentice',school+'-lesson');assert.equal(learned.success,true);assert.ok(s.actors.a.career[lesson.profession].skills.includes(skill));assert.ok(s.organisations[school].members.a.standing>0);
 const blocked={requestId:'school-no-grant',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'apprentice',targetId:school+'-sponsored-lesson'};
 assert.equal(resolve(s,blocked,'player').result.reason,'sponsorship-access');
 // A named, existing pupil works for standing before the faculty can issue
 // a grant. No membership change or balance edit is used for the award.
 const turn=(a)=>{s.actors[a].agency.routine.nextAt=s.time;const q={requestId:'school-turn-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:a,intent:'npc-turn',targetId:a};const r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);assert.deepEqual(resolve(s,q,'world').state,s);return r.result;};
 s.actors[student].agency.goals=s.actors[student].agency.goals.filter(g=>g.targetId===school+'-work');
 // Use ordinary deterministic public lesson, rather than a work roll, for
 // this particular pupil's contribution; retains all affiliation costs.
 s.actors[student].agency.goals=[{id:'school-study',intent:'apprentice',targetId:school+'-lesson',motive:'growth',priority:90,repeat:false,done:false}];
 assert.equal(turn(student).success,true);assert.ok(s.organisations[school].members[student].standing>=1);
 s.actors[faculty].agency.goals=[];const issue=turn(faculty);assert.equal(issue.sponsorship.kind,'issue');assert.equal(issue.sponsorship.id,grant);
 s.actors[student].agency.goals=[];const before=s.economy.balances[student],source=s.economy.balances[school],accept=turn(student);
 assert.equal(accept.sponsorship.kind,'accept');assert.equal(s.economy.balances[student],before+s.academySponsorships[grant].initial);assert.equal(s.economy.balances[school],source-s.academySponsorships[grant].initial);
});

test('GM can introduce a custom connected settlement and historical household into an existing region',()=>{
 const s=createStartingWorld({...options,campaignId:'custom-local-world',seed:2}),region='seeded-frontier-1',town=region+'-town',place='new-willow-landing',family='willow-household';
 const context='fact-'+region,info='fact-'+place,inputs={
  entities:{[place]:{kind:'settlement',name:'Willow Landing',summary:'A small river crossing with independent households.',links:[{kind:'entity',id:region},{kind:'entity',id:town}]},[family]:{kind:'family',name:'Willow family',summary:'A local ferry household.',links:[{kind:'entity',id:place}]}},
  facts:{[info]:{entityId:place,text:'Willow Landing grew around a community crossing.',kind:'fact',discovery:'narrative'}},
  regionalLocations:{[place]:region},families:{[family]:{law:[]}},
  household:{family,location:place,context:[context,info],members:[{id:'willow-keeper',name:'Nera Willow',age:40,gender:'woman',story:'Maintains the crossing.',knowledge:[info]},{id:'willow-child',age:18,parents:['willow-keeper'],story:'Works independently at the crossing.'}]},
  targets:{'willow-road':{location:town,progress:0,travel:{to:place,seconds:600,cost:0,requires:['walk']}},'willow-return':{location:place,progress:0,travel:{to:town,seconds:600,cost:0,requires:['walk']}}}
 };
 const q={requestId:'new-willow-settlement',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs},out=resolve(s,q,'gm');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));const n=out.state;validate(n);assert.equal(n.time,s.time);assert.deepEqual(n.biospheres,s.biospheres);assert.ok(n.worldScopes[region].locations.includes(place));assert.equal(n.actors['willow-keeper'].location,place);assert.deepEqual(n.kinship['willow-child'].parents,['willow-keeper']);assert.equal(n.actors.a.knowledge.includes(info),false);assert.deepEqual(resolve(n,q,'gm').state,n);
 const bad={...q,requestId:'invalid-location',inputs:{regionalLocations:{[town]:region}}};assert.equal(resolve(s,bad,'gm').result.status,'rejected');
});
