import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fieldProfile,validFieldProfile,threatRank} from './wildlife-field-guide.mjs';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view} from './engine.mjs';
import {speciesBiologicalForms,biologicalForm} from './biological-evolution.mjs';
import {untrackedPopulation} from './world-scope.mjs';
test('field guide threat is multidimensional, not raw damage or cultivation rank',()=>{
 const mild=fieldProfile('grazer','herd',2,0,0,0,0),mobile=fieldProfile('predator','pack',2,4,4,4,0);
 assert.equal(threatRank(mild),'D');assert.equal(threatRank(mobile),'A');
 assert.equal(threatRank(fieldProfile('territorial','solitary',0,0,8,0,0)),'SSS');
 assert.equal(validFieldProfile({...mild,hazards:{...mild.hazards,force:9}}),false);
});
test('Crownwind is a real ecology and guide knowledge exposes typical threat without hidden populations',()=>{
 let s=createStartingWorld({campaignId:'crownwind-field-guide',playerName:'Mira',region:'asteria'}),sp='species-crownwind-griffin',id='crownwind-ridge';
 validate(s);assert.equal(s.biospheres[id].populations[sp],8);assert.equal(untrackedPopulation(s,id,sp),7);
 assert.ok(!view(s,'a','player').fieldGuide?.some(x=>x.id===sp));
 const q={requestId:'learn-griffin',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-'+sp,'fact-species-goldgrass']}};
 const r=resolve(s,q,'gm');assert.equal(r.result.status,'committed');s=r.state;
 const e=view(s,'a','player').fieldGuide.find(x=>x.id===sp);assert.equal(e.rank,'S');assert.equal(e.assessment,'typical-species');assert.equal(e.population,undefined);assert.equal(e.actor,undefined);
 const bad=structuredClone(s);bad.wildSpecies[sp].fieldProfile.hazards.special=9;assert.throws(()=>validate(bad),/wild species/);
 s.actors.a.attribute=100;
 const act=(intent,targetId)=>{const q={requestId:'ridge-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId},r=resolve(s,q,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);return r.result;};
 act('move','road-crownwind');const before=s.biospheres[id].populations['species-goldgrass'];
 assert.equal(act('gather','crownwind-forage').success,true);assert.equal(s.biospheres[id].populations['species-goldgrass'],before);assert.equal(s.goods.stocks.a['goldgrass-bundle'],1);
 act('move','road-crownwind-return');const coins=s.economy.balances.a;assert.equal(act('sell','crownwind-sell').success,true);assert.equal(s.economy.balances.a,coins+3);
});
test('each opening lineage now has two advanced species-specific forms',()=>{
 for(const name of ['reedhart','glasswing','frostmaw','tideclaw','thornstag']){
  const all=speciesBiologicalForms('species-'+name);assert.equal(all.length,4);
  for(const key of all.filter(k=>biologicalForm(k).parent)){const f=biologicalForm(key),p=biologicalForm(f.parent);assert.equal(p.species,f.species);assert.notEqual(f.ability.name,p.ability.name);assert.ok(f.proofs.every(x=>!p.proofs.includes(x)));}
 }
});
