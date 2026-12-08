import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view} from './engine.mjs';
import {historicalMC01,meridians} from './martial-mc01.mjs';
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
