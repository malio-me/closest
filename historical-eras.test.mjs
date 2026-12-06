import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chooseHistoricalEra,applyEraDefinitions,eraTalent,historicalWorldBatch,localHistoricalFacts} from './historical-eras.mjs';
import {prepareStartingWorld,finishStartingWorld} from './starting-world.mjs';
import {validate} from './engine.mjs';
import {calendarDate,localCalendarDate} from './immersion.mjs';
test('historical era selection is seeded, open to coherent authored combinations and preserves legacy fixtures',()=>{
 assert.equal(chooseHistoricalEra(1),null);
 assert.deepEqual(chooseHistoricalEra(42,'random'),chooseHistoricalEra(42,'random'));
 assert.ok(new Set(Array.from({length:64},(_,i)=>chooseHistoricalEra(i,'random').name)).size>1);
 assert.throws(()=>chooseHistoricalEra(1,{name:'Bad',year:3,aether:'unlimited'}));
 const custom=chooseHistoricalEra(2,{name:'Age of the Broken Towers',year:13,technical:'abundant',aether:'scarce'});
 assert.equal(custom.technical,'abundant');assert.equal(custom.aether,'scarce');
 const ordinary={rng:4},rare={rng:4};
 const count=(rng,era)=>Array.from({length:1000},()=>eraTalent(rng,era)).filter(x=>['S','SS'].includes(x)).length;
 assert.ok(count(rare,chooseHistoricalEra(2,'geniuses'))>count(ordinary,chooseHistoricalEra(2,'concord')));
});
test('native instruction changes at authored opportunities without altering proof, cost, rank or unrelated attacks',()=>{
 const make=()=>({targets:{study:{arcane:{kind:'study-principle',seconds:300,effort:2,dc:8}},soul:{soul:{kind:'meditate',seconds:600,effort:2}},runic:{runic:{kind:'study-glyph',seconds:300}},attack:{arcaneUse:{seconds:3}}},entities:{market:{}},stocks:{market:{'genesis-nutrient-fruit':20}}});
 const golden=applyEraDefinitions(make(),chooseHistoricalEra(1,'cultivation')),scarce=applyEraDefinitions(make(),chooseHistoricalEra(1,'withering')),tech=applyEraDefinitions(make(),chooseHistoricalEra(1,'enlightenment'));
 assert.equal(golden.targets.study.arcane.seconds,150);assert.equal(scarce.targets.study.arcane.seconds,600);
 assert.equal(golden.targets.study.arcane.effort,2);assert.equal(golden.targets.soul.soul.seconds,300);
 assert.equal(tech.targets.runic.runic.seconds,150);assert.equal(golden.targets.attack.arcaneUse.seconds,3);
 assert.equal(golden.stocks.market['genesis-nutrient-fruit'],40);assert.equal(scarce.stocks.market['genesis-nutrient-fruit'],10);
});
test('a real staged non-Concord world keeps its actual era, native curriculum and known annals after finalisation',()=>{
 const d=prepareStartingWorld({campaignId:'historical-era-test',seed:489137,worldRegion:'asteria',physicalEndurance:false,era:'cultivation'});
 assert.equal(calendarDate(d.state).era,'Golden Age of Cultivation');
 assert.equal(d.state.actors.a.living.name,'Reserved player slot');
 assert.equal(d.state.targets['asteria-arcane-essence'].arcane.seconds,150);
 assert.ok(d.state.world.facts['fact-era-history-elyndra-world']);
 const key=Object.keys(d.state.calendars).find(k=>k.startsWith('era-history-'));assert.ok(key);
 const world=key.slice('era-history-'.length),region=Object.values(d.state.worldScopes).find(x=>x.kind==='region'&&x.parent===world);assert.ok(region);
 assert.deepEqual(localCalendarDate(d.state,region.locations[0]),calendarDate(d.state,key));
 const s=finishStartingWorld(d,{playerName:'Iria',playerAge:15,region:'asteria',creation:{origin:'commoner',race:'human',discipline:'none',family:'none'}});
 validate(s);assert.equal(calendarDate(s).era,'Golden Age of Cultivation');
 assert.ok(s.actors.a.knowledge.includes('fact-era-history-elyndra-world'));
});
