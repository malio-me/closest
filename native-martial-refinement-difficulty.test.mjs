import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view,nativeProgressionOptions} from './engine.mjs';
import {historicalMC01,meridians,gates} from './martial-mc01.mjs';
import {prepareMartial} from './martial.mjs';
const make=progressionDifficulty=>createStartingWorld({campaignId:'martial-refinement-'+progressionDifficulty,playerName:'Mira',region:'dravaryn',creation:{origin:'commoner',discipline:'martial'},progressionDifficulty});
function act(s,targetId){
 return resolve(s,{requestId:'refinement-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'cultivate-martial',targetId},'player');
}
function author(s,choice){
 s.martial.a={...s.martial.a,...historicalMC01(s,'a',choice)};
 validate(s);return s;
}
test('Vital Condensation needs actually refined pathways and the same ordinary native cost',()=>{
 let s=make('high');s.actors.a.attribute=100;
 author(s,{realm:11,refined:71,vital:1000});
 const l=s.martialLaws[s.martial.a.law],m=s.martial.a,subject=meridians.find(k=>m.open.includes(k)&&!m.depth.refined[k]);
 assert.ok(subject);
 assert.deepEqual(view(s,'a','player').martial.nextRefinement,{required:72,current:71});
 assert.equal(act(s,'mc-condense').result.reason,'martial-capability');
 // Isolate the final practice increment; ordinary refinement and proof
 // must both commit, with no automatic rank or free force.
 m.depth.refined[subject]=l.depth.refinement[subject]-1;validate(s);
 const r=act(s,'mc-refine-'+subject);
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);
 s=r.state;assert.equal(s.martial.a.mc01.condensed,false);
 assert.deepEqual(view(s,'a','player').martial.nextRefinement,{required:72,current:72});
 const before=s.martial.a.vital,proof=act(s,'mc-condense');
 assert.equal(proof.result.status,'committed',JSON.stringify(proof.result));assert.equal(proof.result.success,true);
 s=proof.state;assert.equal(s.martial.a.vital,before-l.mc01.condensation.cost);
 assert.equal(view(s,'a','player').martial.realm.number,12);
 assert.deepEqual(view(s,'a','player').martial.nextRefinement,{required:96,current:72});
 assert.equal(act(s,'mc-core').result.reason,'martial-capability');validate(s);
});
test('historical authoring and attained state validation share the new high-only native minima',()=>{
 for(const difficulty of ['standard','high']){
  const s=make(difficulty),l=s.martialLaws[s.martial.a.law];
  for(const realm of [11,12,13,14,18,19,23,24]){
   author(s,{realm,...(realm>=23?{adaptedRealm:'martial-stillstone-realm'}:{})});
   const v=view(s,'a','player').martial;
   assert.equal(v.realm.number,realm);
   if(l.mc01.refinementMinima&&realm>=12)assert.ok(v.anatomy.refined>=l.mc01.refinementMinima[realm-12]);
   if(realm===24)assert.equal(v.anatomy.refined,216);
  }
  if(difficulty==='high'){
   assert.throws(()=>historicalMC01(s,'a',{realm:12,refined:71}),/anatomy counts/);
   author(s,{realm:12});
   const key=meridians.find(k=>s.martial.a.depth.refined[k]&&!l.mc01.chambers.lower.requires.includes(k)&&!l.depth.dantian.requires.includes(k));
   delete s.martial.a.depth.refined[key];
   assert.throws(()=>validate(s),/attained refinement/);
  }else assert.equal(l.mc01.refinementMinima,undefined);
 }
});

import {linkedOpeningLimit} from './martial-refinement.mjs';
test('attained Martial circulation enables actual ordered conventional batches without a new proof',()=>{
 const s=make('high');s.actors.a.attribute=100;author(s,{realm:22,refined:216,vital:1000});
 const m=s.martial.a,l=s.martialLaws[m.law];assert.ok(linkedOpeningLimit(l,m,'F')>1);assert.equal(linkedOpeningLimit({...l,groupedAptitude:false},m,'F'),1);
 const opt=nativeProgressionOptions(s,'a','player').find(o=>o.kind==='open-linked-pathways'&&o.pathways?.every(k=>gates.includes(k))&&o.source==='contextual');
 assert.ok(opt);assert.ok(opt.pathways.length>=2);
 const cost=opt.expenditure.find(x=>x.resource==='vital').amount,old=[...m.open],proofs=structuredClone(m.mc01);
 const out=act(s,opt.targetId);assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);
 assert.deepEqual(out.state.martial.a.open,[...old,...opt.pathways]);assert.equal(out.state.martial.a.vital,m.vital-cost);assert.deepEqual(out.state.martial.a.mc01,proofs);assert.equal(out.result.elapsed,30*opt.pathways.length);validate(out.state);
});
test('Worldborne practitioner can learn the next intrinsic Primordial art at Stillstone and earn the final realm',()=>{
 let s=make('standard');s.actors.a.attribute=100;author(s,{realm:22,refined:216,gates:360,vital:1000});
 const step=(id,intent='cultivate-martial')=>{const out=resolve(s,{requestId:'stillstone-'+s.revision+'-'+id,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId:id},'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);s=out.state;validate(s);};
 const m=()=>s.martial.a,l=s.martialLaws[m().law];
 const fund=(n,id)=>{for(let i=0;m().vital<n&&i<20;i++)step(id);assert.ok(m().vital>=n);};
 const t=s.martialTechniques['mc-worldborne'];
 while((m().depth.techniques['mc-worldborne']?.practice??0)<t.benchmark){fund(t.vitalCost,'mc-circulate');step('mc-study-mc-worldborne');}
 fund(t.vitalCost,'mc-circulate');step('mc-prove-mc-worldborne');step('road-stillstone','move');
 fund(l.mc01.apex.worldborne.cost,'mc-stillstone-circulate');step('mc-advance-worldborne');
 assert.equal(view(s,'a','player').martial.realm.number,23);
 assert.equal(act(s,'mc-advance-primordial').result.reason,'martial-capability');
 const find=kind=>nativeProgressionOptions(s,'a','player').find(o=>o.kind===kind&&o.subject==='mc-primordial');
 const art=s.martialTechniques['mc-primordial'];fund(art.vitalCost,'mc-stillstone-circulate');
 const study=find('study-technique');assert.ok(study);
 while((m().depth.techniques['mc-primordial']?.practice??0)<art.benchmark){fund(art.vitalCost,'mc-stillstone-circulate');step(study.targetId);}
 fund(art.vitalCost,'mc-stillstone-circulate');const proof=find('prove-technique');assert.ok(proof);step(proof.targetId);
 fund(l.mc01.apex.primordial.cost,'mc-stillstone-circulate');const reserve=m().vital;step('mc-advance-primordial');
 assert.equal(m().vital,reserve-l.mc01.apex.primordial.cost);assert.equal(view(s,'a','player').martial.realm.number,24);assert.equal(m().mc01.apex.adaptedRealm,'martial-stillstone-realm');validate(s);
});
