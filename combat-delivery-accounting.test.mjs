import {test} from 'node:test';
import assert from 'node:assert/strict';
import {combatDelivery,combatExpenditure} from './combat-options.mjs';
import {fundingCeiling} from './combat-endurance.mjs';
import {scaleNativeBonus} from './native-combat-delivery.mjs';
import {counterAbsorption} from './combat-defense.mjs';
test('native output accounting reports only prepared output or counter capacity and no opponent data',()=>{
 assert.deepEqual(combatDelivery({combat:{kind:'strike',offense:{potentialDamage:120},dc:90,opponent:'hidden'}}),{kind:'output',amount:120,scope:'before-defence'});
 assert.deepEqual(combatDelivery({combat:{kind:'area',offense:{potentialDamage:120},impacts:[{},{}]}}),{kind:'aggregate-output',amount:120,scope:'before-defence'});
 assert.deepEqual(combatDelivery({combat:{kind:'guard',counter:{capacity:70,against:'spiritual'}}}),{kind:'counter-capacity',amount:70,scope:'before-channel-limit'});
 assert.equal(combatDelivery({combat:{kind:'recover'}}),null);
});
test('one ready sacred blessing limits currently funded use independently of donor reserve',()=>{
 const s={actors:{a:{mana:100}},mysticismBlessings:{a:{status:'ready',source:'other'}},mysticism:{other:{charge:100000}}},p={action:{cost:2},mysticism:{kind:'use-blessing',charge:0}};
 assert.equal(fundingCeiling(s,'a',p).uses,1);
 assert.deepEqual(fundingCeiling(s,'a',p).limitedBy,[{resource:'sacred-blessing-uses'}]);
 s.mysticismBlessings.a.status='spent';assert.equal(fundingCeiling(s,'a',p).uses,0);
});
test('capability output scales with earned architecture and condition, while typed counters remain capacity bounded',()=>{
 assert.equal(scaleNativeBonus(100n,{architecture:100,heritage:0,talent:100}),100n);
 assert.equal(scaleNativeBonus(100n,{architecture:200,heritage:40,talent:150,condition:50}),180n);
 for(const system of ['martial','transmutation','arcane','runic','dimensional','soul','covenant','mysticism','godhood']){
  const c={system,against:'spiritual',capacity:60,reinforced:true};
  assert.equal(counterAbsorption(c,120,'kinetic'),0);
  assert.ok(counterAbsorption(c,120,'spiritual')<=60);
  assert.ok(counterAbsorption(c,10,'spiritual')<=10);
 }
 assert.deepEqual(combatExpenditure({action:{cost:0},covenant:{cru:8,strain:3,pactId:'p',channel:true}}).filter(x=>x.resource==='pact-harmony'),[{resource:'pact-harmony',amount:1,owner:'p'}]);
});

import {validCombatRoutine} from './combat-routine.mjs';
test('only renewable local Arcane and Primordial Soul combat applications may recur',()=>{
 const s={arcaneSpells:{plain:{},sustained:{sustained:true}}},base={context:{uses:1,successFacts:[]},combat:{kind:'strike',repeatable:true}};
 for(const arcaneUse of [{spell:'plain'},{spell:'sustained'},{spell:'plain',field:true},{spell:'plain',manifestation:'release',field:true},{spell:'plain',manifestation:'domain'}])assert.equal(validCombatRoutine(s,{...base,arcaneUse}),true);
 for(const arcaneUse of [{spell:'missing'},{spell:'plain',manifestation:'astral'},{spell:'plain',manifestation:'world'},{spell:'plain',manifestation:'personal'},{spell:'plain',origin:true}])assert.equal(validCombatRoutine(s,{...base,arcaneUse}),false);
 for(const form of ['projection','incarnation','split','domain','world','primordial'])assert.equal(validCombatRoutine(s,{...base,soulAccess:{form}}),true);
 for(const soulAccess of [{form:'astral'},{form:'disembodied'},{form:'primordial',trait:'one-use'}])assert.equal(validCombatRoutine(s,{...base,soulAccess}),false);
 assert.equal(validCombatRoutine(s,{...base,context:{uses:1,successFacts:['fact-secret']},soulAccess:{form:'primordial'}}),false);
});
