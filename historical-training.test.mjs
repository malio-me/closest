import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fixture,resolve,validate} from './engine.mjs';
import {emptyWorld} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {candidateArcaneLaw} from './arcane.mjs';
import {martialProductionFoundation} from './world-martial-law.mjs';
import {mcRealm} from './martial-mc01.mjs';
const YEAR=31536000;
const setup=()=>{const s=fixture();s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Player');return s;};
const request=(s,inputs,id='historical-elder')=>({requestId:id,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs});
const author=(s,inputs)=>resolve(s,request(s,inputs),'gm');
const person=()=>({actors:{elder:{controller:'world',location:'yard',mana:100,attribute:20,proficiency:0,knowledge:['fact-elder'],living:ordinaryHuman('Elder'),agency:{personality:{ambition:70,diligence:70,caution:40,compassion:40,sociability:40},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted',routine:{interval:3600,nextAt:3600}}}},entities:{'person-elder':{kind:'person',name:'Elder',summary:'Prior private practice',links:[{kind:'actor',id:'elder'}]}},facts:{'fact-elder':{entityId:'person-elder',text:'Earlier private native practice',kind:'fact',discovery:'narrative'}},lifecycles:{elder:{ageSeconds:40*YEAR}}});
function arcane(){const targets={},spells={},steps=[];const add=(id,kind,extra={},attempts=1)=>{targets[id]??={location:'yard',progress:0,arcane:{law:'ac',kind,seconds:300,dc:8,...extra}};steps.push({targetId:id,attempts});};
 add('ignite','ignite',{},3);for(const k of ['flame','lance'])add('study-'+k,'study-principle',{subject:k,effort:10},6);
 const components=['flame','lance','focus','extend','shape','stabilize'];
 for(let i=1;i<=5;i++){
  if(i>1)add('study-'+components[i],'study-principle',{subject:components[i],effort:10},6);
  const id='spell-'+i;spells[id]={law:'ac',name:'Historical spell '+i,components:components.slice(0,i+1),seconds:2};
  add('fill','circulate',{effort:100},4);add('weave-'+i,'weave-spell',{subject:id},3);add('practice-'+i,'practice-spell',{subject:id,effort:10},6);add('prove-'+i,'prove-spell',{subject:id},3);
  for(const k of ['channel','node','junction','affinity','formation'])add(k+'-'+i,'open-structure',{subject:k+'-'+i},3);
  add('circle-'+i,'advance-circle',{subject:i},3);
 }
 return {...person(),targets,arcaneLaws:{ac:candidateArcaneLaw()},arcaneSpells:spells,arcaneEnroll:{elder:{law:'ac',talent:{group:'arcane',disciplines:['arcane'],profile:'C'}}},historicalTraining:{elder:{fact:'fact-elder',steps}}};
}
test('a historical arcanist earns five circles with normal costs, spell proofs and one registration receipt',()=>{
 const s=setup(),inputs=arcane(),q=request(s,inputs),o=resolve(s,q,'gm');assert.equal(o.result.status,'committed',o.result.detail);validate(o.state);assert.equal(o.state.arcane.elder.circle,5);assert.equal(Object.values(o.state.arcane.elder.spells).filter(x=>x.proven).length,5);assert.equal(o.state.time,s.time);assert.equal(o.state.revision,s.revision+1);assert.deepEqual(o.state.actors.a,s.actors.a);assert.deepEqual(o.state.targets.stone,s.targets.stone);assert.equal(o.state.actors.elder.agency.memory.length,0);assert.equal(o.state.actors.elder.agency.routine.nextAt,3600);assert.equal(Object.keys(o.state.history).length,Object.keys(s.history).length+1);const record=o.result.world.historicalTraining.elder;assert.equal(record.seconds,record.sessions.reduce((n,x)=>n+(x.seconds??0),0));assert.ok(record.sessions.some(x=>x.manaDelta<0));assert.ok(record.sessions.some(x=>x.reason==='arcane-capability'));assert.deepEqual(resolve(o.state,q,'gm'),{state:o.state,result:o.result});
});
test('historical Martial conditioning and proof earn Vital Awakening under the production law',()=>{
 const s=setup(),law=martialProductionFoundation().martialLaws['foundation-martial'],targets={},steps=[];const add=(id,kind,extra,attempts=1)=>{targets[id]={location:'yard',progress:0,martial:{law:'foundation-martial',kind,seconds:120,cost:0,dc:1,vitalCost:0,...extra}};steps.push({targetId:id,attempts});};
 for(const tissue of ['flesh','tendon','bone','marrow','organ']){add('condition-'+tissue,'condition',{subject:tissue,effort:12},30);add('prove-'+tissue,'prove',{subject:tissue,dc:8},3);}add('awaken','awaken-vital',{dc:8},3);add('circulate','circulate',{effort:24},8);
 const inputs={...person(),targets,martialLaws:{'foundation-martial':law},martialEnroll:{elder:{law:'foundation-martial',talent:{group:'martial',disciplines:['martial'],profile:'C'}}},historicalTraining:{elder:{fact:'fact-elder',steps}}};
 // The full production law references its ordinary inheritance catalogue.
 Object.assign(inputs,(({inheritanceCatalog,supremeInheritances,martialTechniques})=>({inheritanceCatalog,supremeInheritances,martialTechniques}))(martialProductionFoundation()));
 const o=author(s,inputs);assert.equal(o.result.status,'committed',o.result.detail);validate(o.state);assert.equal(mcRealm(o.state.martial.elder),6);assert.equal(o.state.martial.elder.proofs.length,5);assert.ok(o.state.actors.elder.living.health.maxHp>100);assert.equal(o.state.time,s.time);assert.deepEqual(o.state.actors.a,s.actors.a);
});
test('historical registration cannot train an existing actor, use external effects or create a proof without prerequisites',()=>{
 const s=setup(),b=arcane();assert.equal(resolve(s,request(s,b),'player').result.reason,'unauthorized');
 for(const edit of [x=>{x.historicalTraining.a=x.historicalTraining.elder;delete x.historicalTraining.elder;},x=>{x.historicalTraining.elder.steps=[{targetId:'stone',attempts:1}];},x=>{x.lifecycles.elder.ageSeconds=18*YEAR;},x=>{x.targets.ignite.secret='hidden';}]){const x=structuredClone(b);edit(x);const o=author(s,x);assert.equal(o.result.status,'rejected');assert.equal(o.state,s);}
 const bad=structuredClone(b);bad.historicalTraining.elder.steps=[{targetId:'circle-5',attempts:1}];const o=author(s,bad);assert.equal(o.result.status,'committed');assert.equal(o.state.arcane.elder.circle,-1);assert.equal(o.result.world.historicalTraining.elder.seconds,0);assert.equal(o.result.world.historicalTraining.elder.sessions[0].reason,'arcane-capability');const replay=author(o.state,{historicalTraining:{elder:b.historicalTraining.elder}});assert.equal(replay.result.status,'rejected');
});
test('historical practice pays failed rolls and ordinary recovery without altering an existing training site',()=>{
 let s=setup();const f=resolve(s,request(s,{arcaneLaws:{ac:candidateArcaneLaw()},targets:{ignite:{location:'yard',progress:0,arcane:{law:'ac',kind:'ignite',seconds:60,dc:1}},study:{location:'yard',progress:0,arcane:{law:'ac',kind:'study-principle',subject:'flame',effort:1,seconds:60,dc:20}},rest:{location:'yard',progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}}}},'historical-sites'),'gm');assert.equal(f.result.status,'committed',f.result.detail);s=f.state;s.rng=1;
 const b=person();b.actors.elder.attribute=10;b.arcaneEnroll={elder:{law:'ac',talent:{group:'arcane',disciplines:['arcane'],profile:'F'}}};b.historicalTraining={elder:{fact:'fact-elder',steps:['ignite','study','rest'].map(targetId=>({targetId,attempts:1}))}};
 const o=author(s,b);assert.equal(o.result.status,'committed',o.result.detail);validate(o.state);const r=o.result.world.historicalTraining.elder.sessions;assert.equal(r[1].success,false);assert.equal(r[1].manaDelta,-1);assert.equal(r[2].manaDelta,1);assert.notEqual(o.state.rng,s.rng);assert.deepEqual(o.state.targets,s.targets);assert.equal(o.state.time,s.time);assert.equal(o.state.actors.elder.mana,100);assert.equal(o.state.arcane.elder.study.flame,undefined);
});
