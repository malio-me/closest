import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {advanceNaturalEcology,scopeTotals,untrackedPopulation} from './world-scope.mjs';
import {resolve,validate,view} from './engine.mjs';
import {advancePatronage} from './patronage.mjs';
const ridge='crownwind-ridge',low='crownwind-foothills',ibex='species-sunhorn-ibex',grass='species-goldgrass',griffin='species-crownwind-griffin';
const fresh=()=>createStartingWorld({campaignId:'pressure-test',playerName:'Mira',region:'asteria',detailedWildlife:true});
function day(s,n=1){const before=structuredClone(s);s.time+=n*86400;advancePatronage(before,s);advanceNaturalEcology(s,before.time);}
test('food shortage drives migration to an actual adjacent habitat, preserving the population transfer',()=>{
 const s=fresh(),a=s.biospheres[ridge],b=s.biospheres[low];
 // Isolate migration from births, hunting and other food consumers.
 a.reproduction={};b.reproduction={};delete a.diet[griffin];delete a.pressure.cohorts[griffin];
 // Griffin still requires its own diet, so keep its policy and leave the
 // real predator diet in place with the individual as the sole population.
 a.diet[griffin]={prey:ibex,daily:2};a.pressure.cohorts[griffin]=8;a.populations[griffin]=1;
 delete a.populations[grass];const before=a.populations[ibex]+b.populations[ibex];day(s);
 assert.equal(a.populations[ibex],32);assert.equal(b.populations[ibex],22);assert.equal(a.populations[ibex]+b.populations[ibex],before);
 assert.equal(a.shortages[ibex],1);assert.equal(a.populations[griffin],1);assert.equal(untrackedPopulation(s,ridge,griffin),0);
 validate(s);
});
test('continued shortage causes untracked starvation; a reserved animal cannot be removed by cohort losses',()=>{
 const s=fresh(),a=s.biospheres[ridge],b=s.biospheres[low];
 a.reproduction={};b.reproduction={};delete a.populations[grass];delete b.populations[grass];a.populations[ibex]=1;a.populations[griffin]=3;
 day(s,3);assert.equal(a.populations[griffin],1);assert.equal(s.actors['wildlife-crownwind'].living.health.hp,112);
 assert.equal(a.populations[ibex],undefined);validate(s);
});
test('pressure ecology is partition invariant across multi-day advancement',()=>{
 const a=fresh(),b=structuredClone(a);
 day(a,12);for(let i=0;i<12;i++)day(b);
 for(const k of [ridge,low])assert.deepEqual(a.biospheres[k],b.biospheres[k]);
 validate(a);validate(b);
});
test('migration policies reject invalid destination and out-of-range values',()=>{
 const s=fresh();s.biospheres[ridge].pressure.migration[0].to=ridge;
 assert.throws(()=>validate(s),/ecological migration/);
});
test('regional grazer and predator independently use distinct native feeding policies',()=>{
 let s=fresh();
 for(const [actor,prefix,food,interval] of [['wildlife-valedorn','wild-valedorn','species-fen-reed',43200],['wildlife-dravaryn','wild-dravaryn','species-snow-hare',64800]]){
  const w=s.actors[actor].wildlife,p=w.instinct;assert.equal(p.mealInterval,interval);
  s.time=Math.max(s.time,interval,s.actors[actor].agency.routine.nextAt);
  function turn(){const q={requestId:'survive-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:actor,intent:'npc-turn',targetId:actor};const r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);s.time=s.actors[actor].agency.routine.nextAt;return r.result;}
  assert.equal(turn().npcAction.targetId,prefix+'-retreat');const n=s.biospheres[w.region].populations[food];const meal=turn();assert.equal(meal.npcAction.targetId,prefix+'-feed');assert.equal(meal.wildlifeMeal.prey,food);assert.equal(s.biospheres[w.region].populations[food],n-1);assert.equal(view(s,actor,'world').wildlifeSurvival.hungry,false);
 }
});


test('collapsed habitat cannot receive natural migrants and protected regions retain embodied wildlife',async()=>{
 const {collapseHabitat,restoreHabitat,reconcileWildScope}=await import('./world-scope.mjs');
 const s=fresh(),a=s.biospheres[ridge],b=s.biospheres[low],capacity=b.capacity;
 assert.equal(Object.values(s.actors).some(x=>x.wildlife?.region===low),false);
 a.reproduction={};delete a.populations[grass];collapseHabitat(b);
 const protectedBefore=structuredClone(s.actors['wildlife-crownwind'].living.health);
 reconcileWildScope(s,{kind:'unmake-biosphere',scope:s.worldScopes[ridge].parent,regions:[low],protectedRegions:[ridge]},'scope-test');
 assert.deepEqual(s.actors['wildlife-crownwind'].living.health,protectedBefore);assert.equal(s.lifecycles['wildlife-crownwind'].death,undefined);
 day(s,3);assert.equal(b.capacity,0);assert.deepEqual(b.populations,{});assert.equal(b.habitatMaximum,capacity);validate(s);
 assert.equal(restoreHabitat(b,capacity),capacity);assert.equal(b.habitatMaximum,undefined);assert.equal(b.capacity,capacity);assert.deepEqual(b.populations,{});validate(s);
});
