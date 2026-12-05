import {test} from 'node:test';
import assert from 'node:assert/strict';
import {withGenesisRefinement,validateGenesisRefinement,genesisCapacity,metabolicCapacity,genesisGain,tissueYield,validateGenesisBatch,prepareGenesisBatch,refinedAdaptation,genesisRefinementView} from './transmutation-refinement.mjs';
function setup(profile='SS',r=17){
 const s={actors:{a:{living:{development:{potential:[{disciplines:['transmutation'],profile}]}}}}};
 const l=withGenesisRefinement({maxStage:17,identity:{},charge:24,chargeGain:4,metabolic:24,strain:30,positions:{x:{axis:'cellular',minimum:2,requires:['root']},y:{axis:'cellular',minimum:2,requires:['root']},z:{axis:'cellular',minimum:2,requires:['x']},q:{axis:'immune',minimum:2,requires:['root']}}});
 const m={proofs:Array(r).fill('proof'),open:['root'],gcu:10,metabolic:2,strain:28};
 return {s,l,m};
}
test('capacity scales with demonstrated stages and existing correlated aptitude, never initializes resources',()=>{
 const {s,l,m}=setup();assert.equal(genesisCapacity(s,'a',l,m),4416);assert.equal(metabolicCapacity(s,'a',l,m),1152);
 assert.equal(m.gcu,10);assert.equal(m.metabolic,2);assert.equal(genesisCapacity(s,'a',l,{proofs:[]}),0);
 s.actors.a.living.development.potential.push({disciplines:['genesis-regulation'],profile:'F'});assert.equal(genesisCapacity(s,'a',l,m),1472);
 const old={...l};delete old.refinementLaw;assert.equal(genesisCapacity(s,'a',old,m),92);assert.equal(metabolicCapacity(s,'a',old,m),24);
});
test('bounded charge recovery, nutrient yield and earned healing; old and initial proof yields preserved',()=>{
 const {s,l,m}=setup();assert.equal(genesisGain(s,'a',l,m,'charge',99999),736);assert.equal(genesisGain(s,'a',l,m,'nutrition',4),96);assert.equal(tissueYield(s,'a',l,m,5),120);
 assert.equal(tissueYield(s,'a',l,{proofs:Array(3)},5),5);assert.equal(genesisGain(s,'a',l,m,'vital',2),2);
});
test('batch costs every position, rejects dependent, mixed-axis and low-aptitude openings',()=>{
 const {s,l,m}=setup();const t={law:'lt',kind:'open-genesis-batch',positions:['x','y'],seconds:4,dc:1};
 const spend=(gcu,metabolic,strain,extra)=>({gcu,metabolic,strain,...extra});assert.deepEqual(prepareGenesisBatch(s,'a',l,m,t,spend),{gcu:4,metabolic:0,strain:2,batch:['x','y']});
 assert.equal(prepareGenesisBatch(s,'a',l,m,{...t,positions:['x','z']},spend).reason,'genesis-capability');assert.equal(validateGenesisBatch(l,{...t,positions:['x','q']}),false);
 assert.equal(validateGenesisBatch(l,{...t,seconds:3}),false);assert.equal(validateGenesisBatch(l,{...t,positions:['x','x']}),false);
 s.actors.a.living.development.potential[0].profile='F';assert.equal(prepareGenesisBatch(s,'a',l,m,t,spend).reason,'genesis-capability');
});
test('paid adaptation retains a residual hit and is bounded by metabolism, GCU and strain',()=>{
 const {s,l,m}=setup();assert.deepEqual(refinedAdaptation(s,'a',l,m,100,8),{absorbed:16,gcu:4,metabolic:2,strain:2});
 assert.equal(refinedAdaptation(s,'a',l,m,1,8).absorbed,0);assert.equal(refinedAdaptation(s,'a',l,{...m,gcu:1},100,8).absorbed,0);
 assert.equal(refinedAdaptation(s,'a',l,{...m,strain:30},100,8).absorbed,0);assert.equal(refinedAdaptation(s,'a',l,{...m,proofs:Array(7)},100,8),null);
});
test('opt-in validation and assessment visibility',()=>{
 const {s,l,m}=setup();validateGenesisRefinement(l);assert.throws(()=>withGenesisRefinement(l),/fresh/);
 assert.equal(genesisRefinementView(s,'a',l,m).enduranceRefinement.chargePotentialPercent,undefined);
 m.assessed=true;assert.equal(genesisRefinementView(s,'a',l,m).enduranceRefinement.chargePotentialPercent,300);
 l.refinementLaw.version=2;assert.throws(()=>validateGenesisRefinement(l),/invalid Genesis refinement/);
});

test('embodied Genesis adaptation scales paid absorption without consuming reserved resources or exceeding strain',()=>{
 const {s,l,m}=setup('F',17);l.identity.traits={};s.embodiedAscension=true;m.open=['genesis-core'];m.gcu=20;m.metabolic=10;m.strain=20;
 const result=refinedAdaptation(s,'a',l,m,10000,8);
 assert.ok(result.absorbed>80);assert.ok(result.gcu>0&&result.gcu<=m.gcu);assert.ok(result.metabolic>0&&result.metabolic<=m.metabolic);assert.ok(result.strain>0&&result.strain<=l.strain-m.strain);
 assert.equal(refinedAdaptation(s,'a',l,{...m,gcu:1},10000,8).absorbed,0);assert.equal(refinedAdaptation(s,'a',l,{...m,strain:l.strain},10000,8).absorbed,0);
 assert.ok(genesisCapacity(s,'a',l,m)>genesisCapacity({...s,embodiedAscension:false},'a',l,m));assert.equal(m.gcu,20);assert.equal(m.metabolic,10);
});
