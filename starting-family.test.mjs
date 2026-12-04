import test from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {validate,view,resolve} from './engine.mjs';
import {inspectScene} from './gameplay.mjs';
const base={campaignId:'family-dev-test',playerName:'Test Linden',region:'elaris',playerAge:12,generatedWorld:true};
const variants=[{seed:321,creation:{origin:'noble-descendant',race:'elf',gender:'woman',discipline:'arcane',noblePolity:'independent',nobleCustom:'permitted',newlyAppointed:true}},{seed:322,region:'dravaryn',creation:{origin:'noble-descendant',race:'orc',gender:'woman',discipline:'arcane',noblePolity:'local',newlyAppointed:true}},{seed:324,creation:{origin:'commoner',race:'elf',family:'local',parentNames:['Hir Linden','Arin Linden'],discipline:'none'}},{seed:327,region:'valedorn',playerAge:23,creation:{origin:'noble-descendant',house:'house-aurevane',race:'human',discipline:'arcane'}},{seed:329,region:'lythria',playerAge:15,creation:{origin:'noble-descendant',race:'dragonkin',subtype:'ridge-dragonkin',mixedHeritage:{race:'human'},discipline:'none',noblePolity:'independent',nobleCustom:'restricted',newlyAppointed:false}}];
for(const x of variants)test('coherent fresh household seed '+x.seed,()=>{
 const s=createStartingWorld({...base,...x});validate(s);const v=view(s,'a','player');assert.equal(s.actors.a.living.race,x.creation.race);assert.ok(v.kinship.parents.length>=1);assert.ok(v.relatives.every(r=>r.relationshipLabel&&r.gender&&Number.isFinite(r.age)));assert.ok(v.relatives.some(r=>r.relationship==='sibling'));
 const scene=inspectScene({text:JSON.stringify(s)},s.campaignId,'player','a',{scene:'training',records:['family','arcane']});assert.ok(scene.status.windows.some(w=>w.kind==='family'));
 if(x.seed===321){assert.equal(v.families[0].cultivationCustom,'permitted');assert.ok(s.actors['generated-noble-ruler']);assert.ok(scene.status.windows.some(w=>w.kind==='arcane'));}
 if(x.seed===322){assert.equal(v.families[0].cultivationCustom,'restricted');assert.ok(!scene.status.windows.some(w=>w.kind==='arcane'));assert.ok(s.actors['seeded-noble-ruler']);}
 if(x.seed===324){assert.equal(v.kinship.parents.length,2);assert.ok(v.relatives.some(r=>r.relationshipLabel.startsWith('Younger')));}
 if(x.seed===327){assert.equal(v.kinship.birthOrder,1);assert.ok(v.kinship.parents.includes('aurevane-head'));}
 if(x.seed===329){assert.equal(v.kinship.parents.length,2);assert.equal(s.actors[v.kinship.parents[1]].living.race,'human');}
});
