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

// Each trajectory uses the ordinary native law with a small authored local
// practice history. Candidate fixture aptitude is not a production rarity draw.
function historyBuilder(key,law){
 const targets={},steps=[],rest='history-rest';
 targets[rest]={location:'yard',progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}};
 const add=(id,kind,extra={},attempts=1)=>{targets[id]??={location:'yard',progress:0,[key]:{law,kind,seconds:60,dc:8,...extra}};steps.push({targetId:id,attempts});};
 const recover=()=>steps.push({targetId:rest,attempts:4});
 const proof=(id,use)=>{targets[id]={location:'yard',progress:0,context:{actorId:'elder',description:'Demonstrate personal native competence.',dc:1,cost:0,seconds:4,uses:1,requiresKnowledge:[],successFacts:[]},...use};steps.push({targetId:id,attempts:1});};
 return {targets,steps,add,recover,proof};
}

test('historical Soul progression pays units and finite new essence to attain Soul Refinement',async()=>{
 const {candidateSoulLaw}=await import('./soul.mjs'),law=candidateSoulLaw(),s=setup(),h=historyBuilder('soul','sc'),{add,recover}=h;
 const stage=(kind,i)=>{recover();add('meditate','meditate',{su:0,cost:0,effort:100,dc:1},3);add(kind,kind,{su:law.stageCosts[i],cost:1,dc:1});};
 const opens=(group,n)=>{for(let i=1;i<=n;i++){recover();add('meditate','meditate',{su:0,cost:0,effort:100,dc:1},2);add(group+'-'+i,'open-structure',{su:law.structureCost,cost:1,subject:group+'-'+i,dc:1});}};
 const study=kind=>{recover();add('meditate','meditate',{su:0,cost:0,effort:100,dc:1},2);add(kind,kind,{su:1,cost:1,effort:100,dc:1});};
 stage('awaken',0);opens('facet',2);study('study-perception');stage('perceive',1);opens('facet',6);stage('fortify',2);opens('channel',6);study('study-resonance');stage('resonate',3);
 add('essence','gather-essence',{su:0,cost:1,effort:100,stock:40,dc:1},20);opens('node',3);stage('condense',4);opens('node',6);stage('core',5);opens('anchor',3);stage('palace',6);opens('anchor',6);study('study-refinement');stage('refine',7);
 const b={...person(),targets:h.targets,soulLaws:{sc:law},soulEnroll:{elder:{law:'sc',talent:{group:'soul',disciplines:['soul'],profile:'C'}}},historicalTraining:{elder:{fact:'fact-elder',steps:h.steps}}};
 const o=author(s,b);assert.equal(o.result.status,'committed',JSON.stringify(o.result));validate(o.state);assert.equal(o.state.souls.elder.proofs.length,8);assert.equal(o.state.souls.elder.essence,12);assert.equal(o.state.targets.essence.soul.stock,0);assert.equal(o.state.time,s.time);assert.deepEqual(o.state.actors.a,s.actors.a);assert.ok(o.result.world.historicalTraining.elder.sessions.some(x=>x.suDelta<0));
 // An existing live finite source must never be drained by a past biography.
 const f=resolve(s,request(s,{soulLaws:{sc:law},targets:{essence:h.targets.essence}},'public-essence'),'gm');assert.equal(f.result.status,'committed');const bad=structuredClone(b);delete bad.soulLaws;delete bad.targets.essence;const rejected=author(f.state,bad);assert.equal(rejected.result.status,'rejected');assert.equal(rejected.state,f.state);assert.equal(f.state.targets.essence.soul.stock,40);
});

test('historical Dimensional attainment uses personal demonstrations and actual anchor knowledge',async()=>{
 const {candidateDimensionalLaw}=await import('./dimensional.mjs'),law=candidateDimensionalLaw(),s=setup(),h=historyBuilder('dimensional','da'),{add,recover,proof}=h;
 const fill=()=>{recover();add('regulate','stabilize',{effort:10,dc:1},2);add('recover','recover',{effort:10,dc:1},2);recover();};
 const opens=(group,n)=>{for(let i=1;i<=n;i++){fill();add(group+'-'+i,'open-position',{subject:group+'-'+i,dc:1});}};
 const study=subject=>{fill();add('study-'+subject,'study',{subject,effort:10,dc:1});};
 const demonstrate=(application,anchor)=>{fill();proof('proof-'+application,{dimensionalUse:{law:'da',application,...(anchor?{anchor}:{})}});};
 add('awaken','awaken',{dc:1});opens('axis',6);opens('facet',6);study('orientation');demonstrate('orient');opens('pathway',6);opens('anchor',4);study('anchoring');fill();add('attune','attune-anchor',{subject:'private-anchor',dc:1});
 opens('facet',12);opens('pathway',12);opens('junction',6);study('fabric');demonstrate('weave','private-anchor');opens('junction',12);opens('boundary',6);study('folding');demonstrate('fold','private-anchor');
 const b=person();b.entities['private-anchor']={kind:'site',name:'Private anchor',summary:'Historical reference point',links:[]};b.facts['fact-anchor']={entityId:'private-anchor',text:'A known anchor at the practice site.',kind:'fact',discovery:'narrative'};b.actors.elder.knowledge.push('fact-anchor');Object.assign(b,{targets:h.targets,dimensionalLaws:{da:law},dimensionalAnchors:{'private-anchor':{law:'da',location:'yard',fact:'fact-anchor'}},dimensionalEnroll:{elder:{law:'da',talent:{group:'dimensional',disciplines:['dimensional'],profile:'C'}}},historicalTraining:{elder:{fact:'fact-elder',steps:h.steps}}});
 const o=author(s,b);assert.equal(o.result.status,'committed',JSON.stringify(o.result));validate(o.state);assert.deepEqual(o.state.dimensional.elder.proofs,['awaken','orient','anchor','weave','fold']);assert.equal(o.state.targets['proof-fold'].context.uses,0);assert.equal(o.state.targets['proof-fold'].progress,1);assert.equal(o.state.time,s.time);assert.deepEqual(o.state.targets.stone,s.targets.stone);
 // A demonstration for someone else cannot be executed as historical training.
 const bad=structuredClone(b);bad.targets['proof-orient'].context.actorId='a';assert.equal(author(s,bad).result.status,'rejected');
});

test('historical Runic orders require privately inscribed and tested artifacts and finite materials',async()=>{
 const {candidateRunicLaw}=await import('./runic.mjs'),law=candidateRunicLaw(),s=setup(),h=historyBuilder('runic','ra'),{add,recover,proof}=h;
 law.materials.slate={tolerance:40,durability:20,families:['thermal','light','structure']};law.cores.crystal={capacity:100,throughput:20};
 const b=person(),materials={slate:5,crystal:2},patterns={},sites={};b.items={slate:{name:'Slate',kind:'material'},crystal:{name:'Crystal',kind:'core'}};
 const configs=[['thermal-warm'],['thermal-warm','precision-1'],['thermal-warm','light-illuminate'],['thermal-warm','light-illuminate','precision-1'],['thermal-warm','light-illuminate','precision-1','efficiency-1']];
 for(let i=0;i<configs.length;i++){const n=i+1,key='pattern-'+n,site='site-'+n,gs=configs[i];patterns[key]={law:'ra',name:'Practice design '+n,glyphs:gs,material:'slate',...(n>=4?{core:'crystal'}:{})};sites[site]={location:'yard',pattern:key};b.entities[site]={kind:'site',name:'Private inscription '+n,summary:'An individual historical work.',links:[{kind:'actor',id:'elder'}]};
  for(const glyph of gs){recover();add('study-'+glyph,'study-glyph',{subject:glyph,dc:1},8);}recover();add('draft-'+n,'draft-pattern',{subject:key,dc:1});recover();add('practice-'+n,'practice-pattern',{subject:key,dc:1},8);recover();add('inscribe-'+n,'inscribe',{subject:site,dc:1});if(n>=4){recover();add('charge-'+n,'charge-core',{subject:site,amount:20,dc:1});}proof('proof-'+n,{runicUse:{site,application:'warm'}});recover();add('advance-'+n,'advance-order',{subject:n,dc:1});
 }
 // Runic applications must use the ordinary application duration.
 for(let i=1;i<=5;i++)h.targets['proof-'+i].context.seconds=2;
 Object.assign(b,{targets:h.targets,runicLaws:{ra:law},runicPatterns:patterns,runicSites:sites,runicEnroll:{elder:{law:'ra'}},historicalTraining:{elder:{fact:'fact-elder',steps:h.steps,materials}}});
 const o=author(s,b);assert.equal(o.result.status,'committed',JSON.stringify(o.result));validate(o.state);assert.equal(o.state.runic.elder.order,5);assert.equal(Object.values(o.state.runicArtifacts).filter(x=>x.owner==='elder'&&x.proven).length,5);assert.deepEqual(o.state.goods.stocks.elder,{});assert.equal(o.state.time,s.time);assert.deepEqual(o.state.actors.a,s.actors.a);assert.deepEqual(o.result.world.historicalTraining.elder.materials,materials);
 const short=structuredClone(b);short.historicalTraining.elder.materials={slate:1};const partial=author(s,short);assert.equal(partial.result.status,'committed',JSON.stringify(partial.result));assert.equal(partial.state.runic.elder.order,1);assert.equal(Object.keys(partial.state.runicArtifacts).length,1);
});

test('historical Martial embodiment reaches Intent Manifestation using the full production anatomy and technique proofs',async()=>{
 const {martialTrainingBatches}=await import('./world-martial-law.mjs'),{meridians,gates}=await import('./martial-mc01.mjs');
 const foundation=martialProductionFoundation(),law=foundation.martialLaws['foundation-martial'];let s=setup();
 const f=resolve(s,request(s,foundation,'martial-history-law'),'gm');assert.equal(f.result.status,'committed',JSON.stringify(f.result));s=f.state;
 const source=Object.assign({},...martialTrainingBatches(law,foundation.martialTechniques,{entity:()=>({}),link:()=>({}),fact:()=>({}),route:()=>({})}).slice(1).map(x=>x.targets));
 const steps=[],targets={},add=(targetId,attempts=1)=>{targets[targetId]??={...source[targetId],location:'yard'};steps.push({targetId,attempts});};
 const fill=()=>add('mc-circulate',8);
 for(const tissue of ['flesh','tendon','bone','marrow','organ']){add('mc-condition-'+tissue,30);add('mc-prove-'+tissue,3);}add('mc-awaken',3);
 for(const [i,k] of [...meridians,...gates.slice(0,300)].entries()){if(i%6===0)fill();add('mc-open-'+k);}
 const refinements=[...new Set([...meridians.slice(0,48),...Object.values(law.mc01.chambers).flatMap(c=>c.requires)])];
 for(const k of refinements){fill();add('mc-refine-'+k,3);}
 for(const k of ['opening','expansion','unification','chamber-lower','sea','condense','core','chamber-middle','chamber-upper']){fill();add('mc-'+(['opening','expansion','unification'].includes(k)?'prove-'+k:k),3);}
 for(const stage of ['physique','golden','external','intent','manifestation']){const t=law.mc01.embodiment[stage].technique;if(t){for(let i=0;i<6;i++){fill();add('mc-study-'+t,2);}fill();add('mc-prove-'+t,3);}fill();add('mc-advance-'+stage,3);}
 const entries=Object.entries(targets);for(let i=0;i<entries.length;i+=80){const r=resolve(s,request(s,{targets:Object.fromEntries(entries.slice(i,i+80))},'martial-history-targets-'+i),'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;}
 const o=author(s,{...person(),martialEnroll:{elder:{law:'foundation-martial',talent:{group:'martial',disciplines:['martial'],profile:'C'}}},historicalTraining:{elder:{fact:'fact-elder',steps}}});
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));validate(o.state);assert.equal(mcRealm(o.state.martial.elder),18);assert.equal(o.state.martial.elder.open.length,516);assert.equal(o.state.martial.elder.depth.techniques['mc-manifestation'].proven,true);assert.equal(o.state.time,s.time);assert.deepEqual(o.state.targets,s.targets);assert.deepEqual(o.state.actors.a,s.actors.a);
});
