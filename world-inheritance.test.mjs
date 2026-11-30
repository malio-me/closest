import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view,worldView} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {populationWeights,inheritanceGrades} from './inheritance.mjs';
import {continentalDisciplines,nativePool} from './world-inheritance.mjs';
const fresh=creation=>createStartingWorld({campaignId:'heritage-world',playerName:'Mira',region:'valedorn',...(creation?{creation}:{})});
const gm=(s,intent,inputs)=>({requestId:'heritage-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent,inputs});
test('continental pools cover every native inheritance grade with the original rarity and private catalogue',()=>{
 const s=fresh();validate(s);assert.equal(Object.keys(s.birthRegions).length,5);
 for(const system of continentalDisciplines){const p=s.inheritancePools[nativePool(system)];assert.equal(p.nativeLaw,system+'-v1');assert.deepEqual(p.weights,populationWeights);
  for(const grade of inheritanceGrades)assert.ok(p.traits.some(k=>s.inheritanceCatalog[k].grade===grade),system+': '+grade);
  for(const k of p.traits.filter(k=>s.inheritanceCatalog[k].grade==='supreme'))assert.equal(s.supremeInheritances[k].nativeLaw,p.nativeLaw);
 }
 assert.equal(worldView(s,'player','a').inheritanceCatalog,undefined);
});
test('adult fresh native player draws once without publicly revealing latent traits or fabricating a birth event',()=>{
 const creation={origin:'commoner',discipline:'dimensional'},s=fresh(creation);validate(s);assert.deepEqual(s,fresh(creation));
 assert.equal(s.inheritanceDraws.a.length,1);assert.equal(s.inheritanceDraws.a[0].pool,nativePool('dimensional'));assert.equal(s.dimensional.a.proofs.length,0);
 assert.equal(view(s,'a','player').inheritances,undefined);assert.ok(!Object.values(s.supremeBirths??{}).some(x=>x.child==='a'));
 const r=resolve(s,gm(s,'gm-register',{inheritanceGenerate:{a:[nativePool('dimensional')]}}),'gm');assert.equal(r.result.status,'rejected');
});
test('actual family transmission has precedence over the population draw and grants no native rank',()=>{
 const s=fresh({origin:'noble-descendant',house:'house-aurevane'});validate(s);
 assert.equal(s.inheritanceDraws.a[0].trait,null);assert.equal(s.actors.a.living.development.constitutions.length,1);assert.equal(s.actors.a.living.development.constitutions[0].expression,'dormant');assert.equal(s.arcane.a.circle,-1);
});
test('materialised residents can enter other native disciplines and receive only dormant population inheritance',()=>{
 const s=fresh(),q=gm(s,'gm-populate',{location:'valedorn-capital',count:1,discipline:'soul'}),r=resolve(s,q,'gm');
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));const n=r.state,a=r.result.world.population[0];validate(n);
 assert.equal(n.souls[a].proofs.length,0);assert.equal(n.souls[a].su,0);assert.equal(n.inheritanceDraws[a][0].pool,nativePool('soul'));assert.ok((n.actors[a].living.development.constitutions??[]).every(c=>c.expression==='dormant'));assert.deepEqual(resolve(n,q,'gm').result,r.result);
});

test('a real Supreme newborn produces a regional observation without revealing its private identity or granting power',()=>{
 const s=fresh(),a='rare-child',name='Child';
 // Test-only deterministic seed chooses the final one-in-a-million grade.
 s.rng=(Math.imul(999999-1013904223,4276115653))>>>0;
 const child={controller:'world',location:'valedorn-capital',mana:0,attribute:10,proficiency:0,knowledge:[],living:ordinaryHuman(name),agency:{personality:{ambition:50,diligence:50,caution:50,compassion:50,sociability:50},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted'}};
 const q=gm(s,'gm-register',{actors:{[a]:child},lifecycles:{[a]:{ageSeconds:0}},inheritanceGenerate:{[a]:[nativePool('soul')]},soulEnroll:{[a]:{law:'foundation-soul',talent:{group:'soul',disciplines:['soul'],profile:'F'},focus:'origin-architecture'}}});
 const r=resolve(s,q,'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));const n=r.state;validate(n);
 const trait=n.inheritanceDraws[a][0].trait;assert.equal(n.inheritanceCatalog[trait].grade,'supreme');
 const slot=n.inheritancePools[nativePool('soul')].traits.indexOf(trait),training='heritage-soul-'+slot+'-awaken';assert.equal(n.targets[training].soul.subject,trait);assert.equal(view(n,'a','player').inheritanceTraining,undefined);
 const events=Object.entries(n.supremeBirths).filter(([,e])=>e.child===a);assert.equal(events.length,1);const [fact,event]=events[0];assert.equal(event.constitution,trait);assert.equal(event.region,'birth-region-valedorn');
 assert.ok(n.actors.a.knowledge.includes(fact));assert.equal(n.world.facts[fact].text,n.supremeInheritances[trait].apparition);assert.equal(worldView(n,'player','a').supremeBirths,undefined);
 assert.equal(n.actors[a].living.development.constitutions[0].expression,'dormant');assert.equal(n.souls[a].proofs.length,0);assert.equal(n.souls[a].su,0);assert.equal(view(n,a,'world').inheritances,undefined);
 assert.deepEqual(resolve(n,q,'gm').result,r.result);
});
test('Kestrel and Velmar descend from different native constitutions and cannot express them before their own proofs',()=>{
 for(const [house,system,trait,location] of [['kestrel','martial','heritage-bone-legendary','kestrel-estate'],['velmar','soul','soul-heritage-essence-legendary','velmar-estate']]){
  let s=createStartingWorld({campaignId:'lineage-'+house,playerName:'Mira',region:house==='kestrel'?'dravaryn':'lythria',creation:{origin:'noble-descendant',house:'house-'+house}});
  assert.equal(s.actors.a.location,location);assert.equal(s.actors.a.living.development.constitutions[0].id,trait);assert.equal(s.inheritanceDraws.a[0].trait,null);
  s.actors.a.attribute=100;
  const act=key=>{const q={requestId:'lineage-'+s.revision+'-'+key,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'cultivate-'+system,targetId:house+'-'+key},r=resolve(s,q,'player');if(r.result.status==='committed'){s=r.state;validate(s);}return r.result;};
  const step=key=>{const r=act(key);assert.equal(r.status,'committed',JSON.stringify(r));assert.equal(r.success,true,JSON.stringify(r));};
  assert.equal(act('awaken').status,'rejected');assert.equal(view(s,'a','player').inheritances,undefined);
  if(system==='soul')step('initiation');else{const l=s.martialLaws['foundation-martial'];for(const t of ['flesh','tendon','bone','marrow','organ']){for(let i=0;s.martial.a.training[t]<l.benchmarks[t]&&i<10;i++)step('condition-'+t);step('prove-'+t);}step('vital');}
  step('awaken');assert.equal(view(s,'a','player').inheritances[0].id,trait);
 }
});

import {heritageProtection} from './martial-heritage.mjs';
test('congenital physical inheritance protects an actual untrained descendant without expressing its native powers',()=>{const s=createStartingWorld({campaignId:'innate-frame',playerName:'Mira',region:'dravaryn',creation:{origin:'noble-descendant',house:'house-kestrel'}}),a='a',actor=s.actors[a],trait=actor.living.development.constitutions[0],impact={onSuccess:{damage:20,damageKind:'kinetic'}};assert.equal(trait.expression,'dormant');assert.equal(s.martial[a].awake,false);const r=heritageProtection(s,a,{},impact,true);assert.equal(r.absorbed,4);assert.equal(r.plan.onSuccess.damage,16);assert.equal(impact.onSuccess.damage,20);assert.equal(heritageProtection(s,a,{}, {onSuccess:{damage:20,damageKind:'magical'}},true).absorbed,0);const unenrolled=structuredClone(s);delete unenrolled.martial[a];assert.equal(heritageProtection(unenrolled,a,{},impact,true).absorbed,4);assert.equal(view(s,a,'player').inheritances,undefined);assert.equal(s.martial[a].vital,0);validate(s);});

import {embodiedCapability,embodiedVitality} from './native-durability.mjs';
import {prepareEmbodiedFeat} from './physical-health.mjs';
test('distinct inherited Supreme bodies supply natural physical functions before cultivation without awakening the gift',()=>{
 const s=fresh(),ids=['world-bearing-titan-body','eyes-of-martial-origin','eternal-phoenix-marrow'];
 const actors={},lifecycles={};
 for(const [i,id] of ids.entries()){
  const a='innate-'+i,living=ordinaryHuman('Resident '+i);
  living.development={ancestry:{lineages:[id]},constitutions:[{id,nativeLaw:'martial-v1',origin:'inherited',lineage:id,expression:'dormant'}],potential:[]};
  living.health.stamina=100;living.health.maxStamina=100;
  actors[a]={controller:'world',location:'valedorn-capital',mana:0,attribute:10,proficiency:0,knowledge:[],living,agency:{personality:{ambition:50,diligence:50,caution:50,compassion:50,sociability:50},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted'}};
  lifecycles[a]={ageSeconds:20*31536000};
 }
 const q=gm(s,'gm-register',{actors,lifecycles}),r=resolve(s,q,'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));const n=r.state;validate(n);
 const titan='innate-0',eyes='innate-1',phoenix='innate-2';
 assert.equal(embodiedCapability(n,titan).loadKg,1000);assert.equal(embodiedCapability(n,titan).force,8);assert.equal(embodiedCapability(n,titan).resistance,40);
 assert.equal(embodiedCapability(n,eyes).perception,4);assert.equal(embodiedCapability(n,eyes).reflexes,2);assert.equal(embodiedCapability(n,eyes).force,1);
 assert.equal(embodiedVitality(n,phoenix).recoveryPerHour,25);assert.equal(embodiedVitality(n,phoenix).longevityFactor,1);
 assert.equal(embodiedVitality(n,titan).recoveryPerHour,0);
 const lift={physical:{feat:{loadKg:1000,stamina:10}}};
 assert.equal(prepareEmbodiedFeat(n,{actorId:titan},lift).reason,undefined);
 assert.equal(prepareEmbodiedFeat(n,{actorId:eyes},lift).reason,'embodied-capability');
 const damaged=structuredClone(n);damaged.actors[titan].living.health.injuries=[{id:'broken',site:'hand',description:'Broken hand',blocks:['grip']}];
 assert.equal(prepareEmbodiedFeat(damaged,{actorId:titan},lift).reason,'physical-capability');
 for(const a of Object.keys(actors)){assert.equal(n.martial?.[a],undefined);assert.equal(n.actors[a].mana,0);assert.equal(n.actors[a].living.development.constitutions[0].expression,'dormant');assert.equal(view(n,a,'world').inheritances,undefined);}
 assert.deepEqual(resolve(n,q,'gm').result,r.result);
});
