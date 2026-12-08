import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate} from './engine.mjs';
import {prepareDimensional} from './dimensional.mjs';
test('known local spatial anchors improve actual paid study without granting attunement or a breakthrough',()=>{
 let s=createStartingWorld({campaignId:'environment-spatial',playerName:'Mira',region:'asteria',creation:{origin:'commoner',discipline:'dimensional'},progressionDifficulty:'high'});
 s.actors.a.attribute=100;
 const request=(intent,targetId)=>({requestId:'environment-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId});
 const awaken=resolve(s,request('cultivate-dimensional','spatial-awaken'),'player');assert.equal(awaken.result.status,'committed');s=awaken.state;
 const t=s.targets['spatial-study-orientation'],anchor=Object.values(s.dimensionalAnchors).find(x=>x.location===t.location&&x.law===t.dimensional.law);assert.ok(anchor);
 // Compare the ordinary fresh character's knowledge of the reference frame,
 // not a fabricated attained anchor or cultivation result.
 const hidden=structuredClone(s);hidden.actors.a.knowledge=hidden.actors.a.knowledge.filter(x=>!Object.values(hidden.dimensionalAnchors).some(z=>z.location===t.location&&z.fact===x));
 if(!s.actors.a.knowledge.includes(anchor.fact))s.actors.a.knowledge.push(anchor.fact);
 const plain=prepareDimensional(hidden,{actorId:'a'},t),enhanced=prepareDimensional(s,{actorId:'a'},t);
 assert.equal(enhanced.gain,plain.gain*2);assert.equal(enhanced.sru,plain.sru);
 const r=resolve(s,request('cultivate-dimensional','spatial-study-orientation'),'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));
 assert.deepEqual(r.result.trainingEnvironment,{kind:'spatial-anchor',factor:2});
 assert.equal(r.state.dimensional.a.study.orientation,enhanced.gain);assert.equal(r.state.dimensional.a.anchors.length,0);
 assert.equal(r.state.dimensional.a.proofs.length,1);validate(r.state);
});
