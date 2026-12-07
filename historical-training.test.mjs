import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fixture,currentFixture,resolve,validate,registeredOpeningTraining,openingTrainingReady,resolveScheduledNpcTurn} from './engine.mjs';
import {emptyWorld,gmContext} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {candidateArcaneLaw} from './arcane.mjs';
import {martialProductionFoundation} from './world-martial-law.mjs';
import {mcRealm} from './martial-mc01.mjs';
const YEAR=31536000;
const setup=(current=false)=>{const s=current?currentFixture():fixture();s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Player');return s;};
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
 const s=setup(),inputs=arcane(),q=request(s,inputs),o=resolve(s,q,'gm');assert.equal(o.result.status,'committed',o.result.detail);validate(o.state);assert.equal(o.state.arcane.elder.circle,5);const context=gmContext(o.state,'gm','a',{actorIds:['elder']}),elder=context.people.find(p=>p.id==='elder');assert.equal(elder.native.arcane.circle.number,5);assert.equal(elder.native.arcane.provenSpells.length,5);assert.deepEqual(elder.development,o.state.actors.elder.living.development);assert.throws(()=>gmContext(o.state,'player','a',{actorIds:['elder']}),/unauthorized/);assert.equal(Object.values(o.state.arcane.elder.spells).filter(x=>x.proven).length,5);assert.equal(o.state.time,s.time);assert.equal(o.state.revision,s.revision+1);assert.deepEqual(o.state.actors.a,s.actors.a);assert.deepEqual(o.state.targets.stone,s.targets.stone);assert.equal(o.state.actors.elder.agency.memory.length,0);assert.equal(o.state.actors.elder.agency.routine.nextAt,3600);assert.equal(Object.keys(o.state.history).length,Object.keys(s.history).length+1);const record=o.result.world.historicalTraining.elder;assert.equal(record.seconds,record.sessions.reduce((n,x)=>n+(x.seconds??0),0));assert.ok(record.sessions.some(x=>x.manaDelta<0));assert.ok(record.sessions.some(x=>x.reason==='arcane-capability'));assert.deepEqual(resolve(o.state,q,'gm'),{state:o.state,result:o.result});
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

test('historical Genesis develops cellular control through funded personal preparation and demonstrations',async()=>{
 const {candidateTransmutationLaw}=await import('./transmutation.mjs'),s=setup(),b=person(),law=candidateTransmutationLaw('fruit','biomass'),h=historyBuilder('transmutation','ge'),{add,recover,proof}=h;
 const nourish=()=>add('nourish','nourish',{amount:4,dc:1},4);
 const fill=()=>{recover();nourish();add('regulate','regulate',{amount:4,dc:1},2);nourish();add('charge','generate-charge',{amount:4,dc:1},4);nourish();};
 const open=k=>{fill();add('open-'+k,'open-position',{subject:k,dc:1});};
 const study=k=>{fill();add('study-'+k,'study',{subject:k,effort:6,dc:1});};
 proof('perception',{transmutationUse:{law:'ge',application:'perceive'}});
 for(const axis of ['cellular','metabolic']){open(axis+'-axis');for(let j=1;j<=2;j++)open(axis+'-channel-'+j);}
 study('vital');fill();add('attune','attune',{dc:1});
 for(let j=3;j<=4;j++)open('cellular-channel-'+j);
 for(let j=1;j<=4;j++)open('cellular-node-'+j);
 study('cellular');fill();proof('cellular-proof',{transmutationUse:{law:'ge',application:'cellular'}});
 Object.assign(b,{items:{fruit:{name:'Nutrient fruit',kind:'food'},biomass:{name:'Living substrate',kind:'material'}},targets:h.targets,transmutationLaws:{ge:law},transmutationEnroll:{elder:{law:'ge',talent:{group:'genesis',disciplines:['transmutation'],profile:'C'}}},historicalTraining:{elder:{fact:'fact-elder',steps:h.steps,materials:{fruit:500}}}});
 const o=author(s,b);assert.equal(o.result.status,'committed',JSON.stringify(o.result));validate(o.state);
 assert.deepEqual(o.state.transmutation.elder.proofs,['perception','attunement','cellular']);assert.ok(o.state.goods.stocks.elder.fruit<500);assert.ok(o.result.world.historicalTraining.elder.sessions.some(x=>x.transmutation?.consumed?.item==='fruit'));assert.equal(o.state.time,s.time);assert.deepEqual(o.state.actors.a,s.actors.a);
 const noFood=structuredClone(b);delete noFood.historicalTraining.elder.materials;const partial=author(s,noFood);assert.equal(partial.result.status,'committed',JSON.stringify(partial.result));assert.deepEqual(partial.state.transmutation.elder.proofs,['perception']);
});
test('historical traditional divine actor earns Nascent God from a newly authored finite source, not a mortal promotion',async()=>{
 const {candidateGodhoodLaw}=await import('./godhood.mjs'),s=setup(),b=person(),h=historyBuilder('godhood','gd'),{add}=h;
 b.actors.elder.living.origin='divine';b.actors.elder.knowledge.push('fact-spring');
 b.entities.spring={kind:'site',name:'Private spring',summary:'Finite historical essence',links:[]};b.facts['fact-spring']={entityId:'spring',text:'A finite source used in earlier practice.',kind:'fact',discovery:'narrative'};
 add('draw','draw-essence',{subject:'spring',amount:10000,dc:1},2);add('spark','ignite-spark',{dc:1});
 for(const k of ['axis-identity','axis-essence','channel-1','channel-2','node-1','node-2','essence-1']){add('draw','draw-essence',{subject:'spring',amount:10000,dc:1});add('open-'+k,'open-position',{subject:k,dc:1});}
 add('stabilize','stabilize-circulation',{dc:1});add('draw','draw-essence',{subject:'spring',amount:10000,dc:1},5);
 Object.assign(b,{divinities:{elder:{origin:'traditional'}},divineFirmamentLaws:{gd:candidateGodhoodLaw()},divineFirmamentEnroll:{elder:{law:'gd',talent:{group:'divine',disciplines:['godhood'],profile:'C'}}},divineEssenceSources:{spring:{law:'gd',location:'yard',fact:'fact-spring',capacity:100000}},targets:h.targets,historicalTraining:{elder:{fact:'fact-elder',steps:h.steps}}});
 const o=author(s,b);assert.equal(o.result.status,'committed',JSON.stringify(o.result));validate(o.state);assert.equal(o.state.divineFirmaments.elder.proofs.length,2);assert.equal(o.state.divinities.elder.dp,0);assert.ok(o.state.divineEssenceSources.spring.remaining<100000);assert.equal(o.state.time,s.time);assert.deepEqual(o.state.actors.a,s.actors.a);
 const f=resolve(s,request(s,{entities:{spring:b.entities.spring},facts:{'fact-spring':b.facts['fact-spring']},divineFirmamentLaws:b.divineFirmamentLaws,divineEssenceSources:b.divineEssenceSources},'public-source'),'gm');assert.equal(f.result.status,'committed',JSON.stringify(f.result));
 const bad=structuredClone(b);delete bad.entities.spring;delete bad.facts['fact-spring'];delete bad.divineFirmamentLaws;delete bad.divineEssenceSources;const rejected=author(f.state,bad);assert.equal(rejected.result.status,'rejected');assert.equal(rejected.state,f.state);assert.equal(f.state.divineEssenceSources.spring.remaining,100000);
 const mortal=structuredClone(b);mortal.actors.elder.living.origin='mortal';assert.equal(author(s,mortal).result.status,'rejected');
});
test('historical Covenant perception and preparation preserve the independent spirit; Mysticism cannot invent patron consent',async()=>{
 const {candidateCovenantLaw}=await import('./covenant.mjs'),{candidateMysticismLaw}=await import('./mysticism.mjs'),s=setup(),b=person(),h=historyBuilder('covenant','cv'),{add,recover}=h;
 b.actors.spirit=structuredClone(b.actors.elder);b.actors.spirit.living.name='Wind Spirit';b.actors.spirit.knowledge=['fact-spirit'];b.entities.spirit={kind:'spirit',name:'Wind Spirit',summary:'Independent historical spirit',links:[{kind:'actor',id:'spirit'}]};b.facts['fact-spirit']={entityId:'spirit',text:'A wind spirit encountered in earlier practice.',kind:'fact',discovery:'narrative'};
 add('perceive','perceive-spirit',{subject:'spirit',dc:1});for(let i=1;i<=8;i++){recover();add('resonate','resonate',{amount:4,dc:1},2);add('regulate','regulate',{amount:4,dc:1},2);add('facet-'+i,'open-position',{subject:'facet-'+i,dc:1});}
 recover();add('study','study',{subject:'communication',effort:6,dc:1});h.targets.assess={location:'yard',progress:0,mysticism:{law:'my',kind:'assess',seconds:30,dc:1}};h.steps.push({targetId:'assess',attempts:1});
 Object.assign(b,{targets:h.targets,spirits:{spirit:{fact:'fact-spirit',axis:1,nature:'wind'}},covenantLaws:{cv:candidateCovenantLaw()},covenantEnroll:{elder:{law:'cv',talent:{group:'covenant',disciplines:['covenant'],profile:'C'}}},mysticismLaws:{my:candidateMysticismLaw()},mysticismEnroll:{elder:{law:'my',talent:{group:'mysticism',disciplines:['mysticism'],profile:'C'}}},historicalTraining:{elder:{fact:'fact-elder',steps:h.steps}}});
 const o=author(s,b);assert.equal(o.result.status,'committed',JSON.stringify(o.result));validate(o.state);assert.equal(o.state.covenant.elder.proofs.length,1);assert.ok(o.state.covenant.elder.open.includes('facet-8'));assert.equal(o.state.actors.spirit.mana,100);assert.equal(o.state.spiritMessages?.elder,undefined);assert.equal(o.state.mysticism.elder.proofs.length,0);assert.equal(o.state.mysticism.elder.assessed,true);assert.equal(o.state.time,s.time);
 const blocked=structuredClone(b);blocked.targets.receive={location:'yard',progress:0,covenant:{law:'cv',kind:'receive-communion',subject:'spirit',seconds:30,dc:1}};blocked.historicalTraining.elder.steps.push({targetId:'receive',attempts:1});assert.equal(author(s,blocked).result.status,'rejected');
});

function historyPeer(b,id,origin='mortal'){
 const p=structuredClone(b.actors.elder);p.living.name=id;p.living.origin=origin;p.knowledge=['fact-'+id];b.actors[id]=p;
 b.entities['person-'+id]={kind:'person',name:id,summary:'Independent historical participant',links:[{kind:'actor',id}]};
 b.facts['fact-'+id]={entityId:'person-'+id,text:'Independent prior life of '+id,kind:'fact',discovery:'narrative'};b.lifecycles[id]={ageSeconds:40*YEAR};return p;
}
const responseGoal=(id,intent,priority=70,requiresKnowledge)=>({id,targetId:id,intent,motive:'duty',priority,repeat:false,done:false,...(requiresKnowledge?{requiresKnowledge}:{})});
const at=(targetId,phase,attempts=1)=>({targetId,phase,attempts});
const answerAt=phase=>({phase,respond:true,attempts:1});
function sacredHistory(refuse=false){
 const b=person(),patron=historyPeer(b,'patron','divine');
 b.entities.shrine={kind:'site',name:'Shrine',summary:'Historical religious site',links:[]};b.facts['fact-shrine']={entityId:'shrine',text:'A known shrine',kind:'fact',discovery:'narrative'};
 b.actors.elder.knowledge.push('fact-shrine');patron.knowledge.push('fact-shrine');
 const targets={},add=(id,kind,extra={})=>targets[id]={location:'yard',progress:0,mysticism:{law:'my',kind,seconds:6,dc:1,site:'shrine',...extra}};
 add('petition','petition',{purpose:'communion'});add('answer','answer',{subject:'elder'});add('decline','decline',{subject:'elder'});add('commune','commune');add('consecrate','consecrate');add('prepare','prepare-rite',{amount:3});add('blessing-petition','petition',{purpose:'benediction'});add('bless','benediction');
 patron.agency.goals=[responseGoal('answer','cultivate-mysticism',refuse?5:90),responseGoal('decline','cultivate-mysticism',refuse?90:5)];
 patron.agency.goals[0].repeat=true;
 Object.assign(b,{targets,divinities:{patron:{origin:'traditional'}},mysticismSites:{shrine:{law:'my',patron:'patron',location:'yard',fact:'fact-shrine'}},mysticismEnroll:{elder:{law:'my',talent:{group:'mysticism',disciplines:['mysticism'],profile:'C'}}},historicalTraining:{elder:{fact:'fact-elder',steps:[at('petition',1),at('commune',3),at('consecrate',4),at('prepare',5,3),at('blessing-petition',6),at('bless',8)]},patron:{fact:'fact-patron',steps:[answerAt(2),answerAt(7)]}}});return b;
}
test('shared historical sacred progress resolves independent approval or refusal; no free current blessing',async()=>{
 const {candidateMysticismLaw}=await import('./mysticism.mjs'),s=setup(),b=sacredHistory();b.mysticismLaws={my:candidateMysticismLaw()};
 const o=author(s,b);assert.equal(o.result.status,'committed',JSON.stringify(o.result));validate(o.state);assert.equal(o.state.mysticism.elder.proofs.length,3);assert.equal(o.state.mysticismBlessings?.elder,undefined);assert.equal(o.state.mysticismRequests?.elder,undefined);assert.equal(o.state.time,s.time);assert.equal(o.state.divinities.patron.dp,0);assert.equal(o.result.world.historicalTraining.patron.sessions[0].responseGoal,'answer');assert.deepEqual(o.state.actors.a,s.actors.a);
 const no=sacredHistory(true);no.mysticismLaws=b.mysticismLaws;const refused=author(s,no);assert.equal(refused.result.status,'committed',JSON.stringify(refused.result));assert.equal(refused.state.mysticism.elder.proofs.length,0);assert.equal(refused.result.world.historicalTraining.patron.sessions[0].responseGoal,'decline');
 const forced=structuredClone(b);forced.historicalTraining.patron.steps=[at('answer',2)];assert.equal(author(s,forced).result.status,'rejected');
 const late=structuredClone(b);late.targets.pause={location:'yard',progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}};late.historicalTraining.elder.steps.splice(1,0,at('pause',1));const expired=author(s,late);assert.equal(expired.result.status,'committed',JSON.stringify(expired.result));assert.equal(expired.state.mysticism.elder.proofs.length,0);assert.equal(expired.result.world.historicalTraining.patron.sessions[0].reason,'no-feasible-response');
 const hidden=structuredClone(b);hidden.actors.patron.agency.goals=hidden.actors.patron.agency.goals.map(g=>({...g,requiresKnowledge:'unknown-fact'}));const ignorant=author(s,hidden);assert.equal(ignorant.result.status,'committed',JSON.stringify(ignorant.result));assert.equal(ignorant.state.mysticism.elder.proofs.length,0);
});
test('historical communion requires a separately motivated spirit and actual known shareable information',async()=>{
 const {candidateCovenantLaw}=await import('./covenant.mjs'),s=setup(),b=person(),p=historyPeer(b,'spirit'),h=historyBuilder('covenant','cv'),{add,recover}=h;
 p.knowledge.push('fact-song');p.agency.shareable=['fact-song'];p.agency.goals=[responseGoal('offer','cultivate-covenant')];
 b.facts['fact-song']={entityId:'person-spirit',text:'An old resonance teaching.',kind:'fact',discovery:'narrative'};
 add('perceive','perceive-spirit',{subject:'spirit',dc:1});
 for(let i=1;i<=8;i++){recover();add('regulate','regulate',{amount:4,dc:1},2);add('resonate','resonate',{amount:4,dc:1},2);add('facet-'+i,'open-position',{subject:'facet-'+i,dc:1});}
 recover();add('study','study',{subject:'communication',effort:6,dc:1});add('regulate','regulate',{amount:4,dc:1},2);add('resonate','resonate',{amount:4,dc:1},2);
 h.targets.offer={location:'yard',progress:0,covenant:{law:'cv',kind:'offer-communion',subject:'elder',fact:'fact-song',seconds:8,dc:1}};
 h.targets.receive={location:'yard',progress:0,covenant:{law:'cv',kind:'receive-communion',subject:'spirit',seconds:8,dc:1}};
 Object.assign(b,{targets:h.targets,spirits:{spirit:{fact:'fact-spirit',axis:1,nature:'wind'}},covenantLaws:{cv:candidateCovenantLaw()},covenantEnroll:Object.fromEntries(['elder','spirit'].map(id=>[id,{law:'cv',talent:{group:'covenant',disciplines:['covenant'],profile:'C'}}])),historicalTraining:{elder:{fact:'fact-elder',steps:[...h.steps,at('receive',3)]},spirit:{fact:'fact-spirit',steps:[at('perceive',1),answerAt(2)]}}});
 const o=author(s,b);assert.equal(o.result.status,'committed',JSON.stringify(o.result));validate(o.state);assert.deepEqual(o.state.covenant.elder.proofs,['perception','communion'],JSON.stringify({native:o.state.covenant.elder,peer:o.result.world.historicalTraining.spirit.sessions,last:o.result.world.historicalTraining.elder.sessions.slice(-6)}));assert.ok(o.state.actors.elder.knowledge.includes('fact-song'));assert.equal(o.state.spiritMessages?.elder,undefined);assert.equal(o.state.time,s.time);
 const no=structuredClone(b);no.actors.spirit.agency.shareable=[];const denied=author(s,no);assert.equal(denied.result.status,'committed',JSON.stringify(denied.result));assert.deepEqual(denied.state.covenant.elder.proofs,['perception']);assert.ok(!denied.state.actors.elder.knowledge.includes('fact-song'));
});

test('historical divine domain recognition is a separately chosen custodian response and a paid native proof',async()=>{
 const {candidateGodhoodLaw}=await import('./godhood.mjs'),s=setup(),b=person(),custodian=historyPeer(b,'custodian','divine'),h=historyBuilder('godhood','gd'),{add,proof}=h;
 b.actors.elder.living.origin='divine';b.actors.elder.knowledge.push('fact-spring','fact-hearth');custodian.knowledge.push('fact-hearth');
 for(const id of ['spring','hearth']){b.entities[id]={kind:'site',name:id,summary:'Historical divine site',links:[]};b.facts['fact-'+id]={entityId:id,text:'A known divine site.',kind:'fact',discovery:'narrative'};}
 add('draw','draw-essence',{subject:'spring',amount:100000,dc:1},3);add('spark','ignite-spark',{dc:1});
 for(const k of ['axis-identity','axis-essence','channel-1','channel-2','node-1','node-2','essence-1']){add('draw','draw-essence',{subject:'spring',amount:100000,dc:1});add('open-'+k,'open-position',{subject:k,dc:1});}
 add('stabilize','stabilize-circulation',{dc:1});add('draw','draw-essence',{subject:'spring',amount:100000,dc:1},5);
 for(const k of ['axis-domain','facet-1','channel-3','node-3']){add('draw','draw-essence',{subject:'spring',amount:100000,dc:1});add('open-'+k,'open-position',{subject:k,dc:1});}
 add('draw','draw-essence',{subject:'spring',amount:100000,dc:1},5);
 h.targets.petition={location:'yard',progress:0,godhood:{law:'gd',kind:'petition-domain',subject:'hearth',seconds:6,dc:1}};
 for(const [id,kind] of [['ack','acknowledge-domain'],['refuse','decline-domain']])h.targets[id]={location:'yard',progress:0,godhood:{law:'gd',kind,subject:'hearth',claimant:'elder',seconds:6,dc:1}};
 proof('domain-proof',{godhoodUse:{law:'gd',domain:'hearth',mode:'domain'}});h.steps.pop();
 h.targets['domain-proof'].context.seconds=6;
 custodian.agency.goals=[responseGoal('ack','cultivate-godhood',90),responseGoal('refuse','cultivate-godhood',5)];
 const steps=[...h.steps,at('petition',1),at('domain-proof',3)];
 for(const k of ['axis-anchoring','channel-4','node-4','interface-1','anchor-1']){
  steps.push(at('draw',4,8));h.targets['open-'+k]={location:'yard',progress:0,godhood:{law:'gd',kind:'open-position',subject:k,seconds:30,dc:1}};steps.push(at('open-'+k,4));
 }
 h.targets.anchor={location:'yard',progress:0,godhood:{law:'gd',kind:'anchor-existence',subject:'hearth',seconds:30,dc:1}};steps.push(at('draw',4,8),at('anchor',4));
 Object.assign(b,{targets:h.targets,divinities:{elder:{origin:'traditional'},custodian:{origin:'traditional'}},divineFirmamentLaws:{gd:candidateGodhoodLaw()},divineFirmamentEnroll:{elder:{law:'gd',talent:{group:'divine',disciplines:['godhood'],profile:'C'}}},divineEssenceSources:{spring:{law:'gd',location:'yard',fact:'fact-spring',capacity:1000000}},divineDomains:{hearth:{law:'gd',location:'yard',fact:'fact-hearth',concept:'hearth',custodian:'custodian'}},historicalTraining:{elder:{fact:'fact-elder',steps},custodian:{fact:'fact-custodian',steps:[answerAt(2)]}}});
 const o=author(s,b);assert.equal(o.result.status,'committed',JSON.stringify(o.result));validate(o.state);assert.equal(o.state.divineFirmaments.elder.proofs.length,4,JSON.stringify({native:o.state.divineFirmaments.elder,peer:o.result.world.historicalTraining.custodian.sessions,last:o.result.world.historicalTraining.elder.sessions.slice(-10)}));assert.equal(o.state.divineFirmaments.elder.domain,'hearth');assert.equal(o.state.divineFirmaments.elder.claim.status,'spent');assert.equal(o.state.divinities.elder.dp,0);assert.equal(o.state.time,s.time);
 const refused=structuredClone(b);refused.actors.custodian.agency.goals[0].priority=1;refused.actors.custodian.agency.goals[1].priority=99;const no=author(s,refused);assert.equal(no.result.status,'committed',JSON.stringify(no.result));assert.equal(no.state.divineFirmaments.elder.proofs.length,2);assert.equal(no.state.divineFirmaments.elder.domain,undefined);assert.equal(no.result.world.historicalTraining.custodian.sessions[0].responseGoal,'refuse');
});

test('historical intercession earns the fourth sacred proof only when the independent recipient accepts',async()=>{
 const {candidateMysticismLaw}=await import('./mysticism.mjs'),s=setup(),b=sacredHistory(),recipient=historyPeer(b,'recipient');b.mysticismLaws={my:candidateMysticismLaw()};
 const add=(id,kind,extra={})=>b.targets[id]={location:'yard',progress:0,mysticism:{law:'my',kind,seconds:6,dc:1,site:'shrine',...extra}};
 add('intercession-petition','petition',{purpose:'intercession',beneficiary:'recipient'});add('intercession','offer-intercession');add('accept','accept-intercession');add('reject','decline-intercession');
 b.historicalTraining.elder.steps.push(at('prepare',9,3),at('intercession-petition',10),at('intercession',12));b.historicalTraining.patron.steps.push(answerAt(11));
 recipient.agency.goals=[responseGoal('accept','cultivate-mysticism',90),responseGoal('reject','cultivate-mysticism',5)];b.historicalTraining.recipient={fact:'fact-recipient',steps:[answerAt(13)]};
 const o=author(s,b);assert.equal(o.result.status,'committed',JSON.stringify(o.result));validate(o.state);assert.deepEqual(o.state.mysticism.elder.proofs,['Communion','Consecration','Benediction','Intercession']);assert.equal(o.state.mysticismBlessings?.recipient,undefined);assert.equal(o.state.time,s.time);
 const refusal=structuredClone(b);refusal.actors.recipient.agency.goals[0].priority=5;refusal.actors.recipient.agency.goals[1].priority=90;const no=author(s,refusal);assert.equal(no.result.status,'committed',JSON.stringify(no.result));assert.equal(no.state.mysticism.elder.proofs.length,3);assert.equal(no.result.world.historicalTraining.recipient.sessions[0].responseGoal,'reject');
});
function pactHistory(law){
 const b=person(),peer=historyPeer(b,'spirit'),targets={},steps=[],spiritSteps=[];
 const make=(id,kind,extra={},seconds=8)=>{targets[id]??={location:'yard',progress:0,covenant:{law:'cv',kind,seconds,dc:1,...extra}};return id;};
 targets.rest={location:'yard',progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}};
 const step=(q,id,phase,attempts=1)=>q.push(at(id,phase,attempts));
 const rest=(q,p)=>step(q,'rest',p,4);
 const regulate=make('regulate','regulate',{amount:4}),resonate=make('resonate','resonate',{amount:4});
 const refill=(q,p,restFirst=true,count=4)=>{if(restFirst)rest(q,p);step(q,regulate,p,3);step(q,resonate,p,count);step(q,regulate,p,3);};
 const open=(k,p)=>{refill(steps,p);step(steps,make('open-'+k,'open-position',{subject:k}),p);};
 const study=(k,p)=>{refill(steps,p);step(steps,make('study-'+k,'study',{subject:k,effort:6}),p);};
 peer.knowledge.push('fact-song','fact-pact1','fact-pact2');peer.agency.shareable=['fact-song'];b.actors.elder.knowledge.push('fact-pact1','fact-pact2');
 b.facts['fact-song']={entityId:'person-spirit',text:'A known spiritual teaching.',kind:'fact',discovery:'narrative'};
 for(const id of ['pact1','pact2']){b.entities[id]={kind:'covenant',name:id,summary:'Historical mutual agreement',links:[]};b.facts['fact-'+id]={entityId:id,text:'The actual known terms.',kind:'fact',discovery:'narrative'};}
 const perceive=make('perceive','perceive-spirit',{subject:'spirit'});step(steps,perceive,0);step(spiritSteps,perceive,0);
 for(let i=1;i<=8;i++)open('facet-'+i,0);study('communication',0);refill(steps,0);
 make('offer','offer-communion',{subject:'elder',fact:'fact-song'});peer.agency.goals.push(responseGoal('offer','cultivate-covenant',100));spiritSteps.push(answerAt(1));
 step(steps,make('receive','receive-communion',{subject:'spirit'}),2);
 for(let i=1;i<=8;i++)open('axis-'+i,3);for(const j of [1,2,3,4,5,6,7,8,13])open('channel-'+j,3);
 study('resonance',3);refill(steps,3);step(steps,make('attune','attune-spirit',{subject:'spirit'}),3);
 for(const j of [1,2,3,4,5,6,7,8,13])open('node-'+j,3);open('chamber-1',3);study('reciprocity',3);refill(steps,3);
 for(const id of ['pact1','pact2']){
  for(const kind of ['offer-pact','accept-pact','seal-pact','withdraw-pact','contribute-resonance','settle-pact'])make(kind+'-'+id,kind,{subject:id});
  peer.agency.goals.push(responseGoal('accept-pact-'+id,'cultivate-covenant',80),responseGoal('contribute-resonance-'+id,'cultivate-covenant',70));
 }
 step(steps,'offer-pact-pact1',4);spiritSteps.push(answerAt(5));step(steps,'seal-pact-pact1',6);step(steps,'withdraw-pact-pact1',6);
 for(let i=1;i<=8;i++)open('link-'+i,7);study('harmony',7);refill(steps,7);refill(spiritSteps,7);
 // Both reserves need room for incoming resonance. Pay the seal first,
 // transfer to the spirit only after it has made its own contribution.
 step(steps,'offer-pact-pact2',8);spiritSteps.push(answerAt(9));step(steps,'seal-pact-pact2',10);spiritSteps.push(answerAt(11));step(steps,'contribute-resonance-pact2',12);
 targets.harmony={location:'yard',progress:0,context:{actorId:'elder',description:'Demonstrate fulfilled mutual resonance.',seconds:4,cost:1,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},covenantUse:{law:'cv',pact:'pact2'}};
 step(steps,'harmony',12);rest(steps,13);step(steps,'settle-pact-pact2',14);
 Object.assign(b,{targets,spirits:{spirit:{fact:'fact-spirit',axis:1,nature:'wind'}},covenantLaws:{cv:law},covenantEnroll:Object.fromEntries(['elder','spirit'].map(id=>[id,{law:'cv',talent:{group:'covenant',disciplines:['covenant'],profile:'C'}}])),covenantPacts:Object.fromEntries(['pact1','pact2'].map(id=>[id,{law:'cv',initiator:'elder',spirit:'spirit',fact:'fact-'+id,duration:240,terms:{initiator:3,spirit:4}}])),historicalTraining:{elder:{fact:'fact-elder',steps},spirit:{fact:'fact-spirit',steps:spiritSteps}}});
 return b;
}
test('historical Covenant reaches Harmonic Channeling through independent paid pacts and closes the expired agreement at epoch zero',async()=>{
 const {candidateCovenantLaw}=await import('./covenant.mjs'),s=setup(),b=pactHistory(candidateCovenantLaw());
 const o=author(s,b);assert.equal(o.result.status,'committed',JSON.stringify(o.result));validate(o.state);
 assert.deepEqual(o.state.covenant.elder.proofs,['perception','communion','attunement','binding','harmony'],JSON.stringify({native:o.state.covenant.elder,pacts:o.state.covenantPacts,peer:o.result.world.historicalTraining.spirit.sessions,last:o.result.world.historicalTraining.elder.sessions.slice(-14)}));
 assert.equal(o.state.covenantPacts.pact1.state.status,'withdrawn');assert.equal(o.state.covenantPacts.pact2.state.status,'closed');assert.equal(o.state.covenantPacts.pact2.state.until,s.time);assert.deepEqual(o.state.covenantPacts.pact2.state.paid,{initiator:3,spirit:4});assert.equal(o.state.time,s.time);assert.deepEqual(o.state.actors.a,s.actors.a);
 const no=structuredClone(b);no.actors.spirit.agency.goals=no.actors.spirit.agency.goals.filter(g=>g.targetId!=='accept-pact-pact2');const denied=author(s,no);assert.equal(denied.result.status,'committed',JSON.stringify(denied.result));assert.equal(denied.state.covenant.elder.proofs.length,4);assert.equal(denied.state.covenantPacts.pact2.state.status,'offered');
});

test('opening curriculum discovers only actual local personal training, with ordinary prerequisites',()=>{
 const initial=setup(),o=author(initial,arcane());assert.equal(o.result.status,'committed',JSON.stringify(o.result));const s=o.state;
 const options=registeredOpeningTraining(s,'yard','arcane','ac');assert.ok(options.some(t=>t.targetId==='ignite'));assert.ok(options.some(t=>t.targetId==='circle-5'));
 assert.equal(registeredOpeningTraining(s,'elsewhere','arcane','ac').length,0);
 assert.equal(openingTrainingReady(s,'a','ignite','arcane','ac','player'),false);
 assert.equal(openingTrainingReady(s,'elder','ignite','arcane','ac','world'),false);
 assert.deepEqual(registeredOpeningTraining({...s,targets:{...s.targets,secret:{...s.targets.ignite,secret:'private'}}},'yard','arcane','ac'),options);
 validate(s);
});

test('contextual highland exhibition: two newly registered working practitioners bring directly authored histories and native repertoires',async(ctx)=>{
 const {mortalBody}=await import('./species.mjs'),{meridians}=await import('./martial-mc01.mjs');
 let s=setup(true);
 const {withArcaneRefinement}=await import('./arcane-refinement.mjs');
 const foundation=martialProductionFoundation(),law='foundation-martial';
 const lawRegistration=resolve(s,request(s,foundation,'exhibition-law'),'gm');assert.equal(lawRegistration.result.status,'committed',JSON.stringify(lawRegistration.result));s=lawRegistration.state;
 const b=person(),mage=b.actors.elder;mage.living=mortalBody('Neris Copperlight','human');mage.attribute=32;mage.proficiency=3;
 const escort={...structuredClone(mage),attribute:31,proficiency:4,living:mortalBody('Dorran Flintbridge','dwarf')};
 mage.knowledge=['fact-elder','fact-escort','fact-apprentice','fact-forge','fact-rules'];escort.knowledge=['fact-escort','fact-elder','fact-hall','fact-road','fact-rules'];
 const disposition=(ambition,diligence,caution,compassion)=>({ambition,diligence,caution,compassion,sociability:45});
 mage.agency.personality=disposition(48,82,76,65);escort.agency.personality=disposition(72,70,35,55);
 for(const [actor,x] of [[mage,0],[escort,3]]){
  Object.assign(actor.living.health,{stamina:100,maxStamina:100});
  actor.combatCoordinates={location:'yard',x,y:0};actor.agency.combatTactics=true;actor.agency.routine={interval:1,nextAt:0};
 }
 b.actors.escort=escort;b.lifecycles.elder.ageSeconds=29*YEAR;b.lifecycles.escort={ageSeconds:52*YEAR};
 b.entities['elder']={kind:'person',name:mage.living.name,summary:'Copper Tarn workshop heat specialist trained by the local glassworkers.',links:[{kind:'actor',id:'elder'}]};
 b.entities['escort']={kind:'person',name:escort.living.name,summary:'Independent road escort and former hall student.',links:[{kind:'actor',id:'escort'}]};
 b.entities['practice-yard']={kind:'site',name:'Highland guild exhibition yard',summary:'Trade association exhibition; nonlethal controlled bouts, voluntary withdrawal.',links:[]};
 const fact=(entityId,text)=>({entityId,text,kind:'fact',discovery:'narrative'});
 b.facts['fact-elder']=fact('elder','A forge specialist seeks work maintaining alloy temperatures; accepts an exhibition to demonstrate precision.');
 b.facts['fact-apprentice']=fact('elder','At seventeen, apprenticed to a glassworker and learned the shared heat and light formulas.');
 b.facts['fact-forge']=fact('elder','At twenty-four, qualified for independent forge heating; adapted a focused heat formula for careful work.');
 b.facts['fact-escort']=fact('escort','A mineral-road escort accepts the exhibition to demonstrate restraint and defend his professional reputation.');
 b.facts['fact-hall']=fact('escort','At twenty-six, studied tissue tempering and a reinforcement method in a local martial hall.');
 b.facts['fact-road']=fact('escort','At thirty-five, earned a road escort qualification through caravan service.');
 b.facts['fact-rules']=fact('practice-yard','The two adults agree to a nonlethal exhibition, without weapons; either can withdraw. The attendant ends the exhibition after three minutes if neither has conceded or been incapacitated.');
 b.accounts=['elder','escort'];b.items={'heat-tongs':{name:'Forge tongs',kind:'tool'},'road-kit':{name:'Caravan repair kit',kind:'tool'}};b.stocks={elder:{},escort:{}};
 b.professions={'forge-heating':{skills:['thermal-control'],qualifications:['forge-license'],levels:[{cp:0,title:'Apprentice'},{cp:20,title:'Heat specialist'}]},'road-escort':{skills:['caravan-protection'],qualifications:['escort-license'],levels:[{cp:0,title:'Trainee'},{cp:20,title:'Escort'}]}};
 b.backgrounds={elder:{events:[{fact:'fact-apprentice',ageSeconds:17*YEAR},{fact:'fact-forge',ageSeconds:24*YEAR}],careers:{'forge-heating':{fact:'fact-forge',record:{cp:28,skills:['thermal-control'],qualifications:['forge-license'],reputation:12}}},proofs:[]},escort:{events:[{fact:'fact-hall',ageSeconds:26*YEAR},{fact:'fact-road',ageSeconds:35*YEAR}],careers:{'road-escort':{fact:'fact-road',record:{cp:37,skills:['caravan-protection'],qualifications:['escort-license'],reputation:18}}},proofs:[]}};
 // Author the two established personal histories directly. No historical
 // action simulation or reroll to obtain the desired character.
 const ac=withArcaneRefinement(candidateArcaneLaw(3)),ml=foundation.martialLaws[law];
 b.arcaneLaws={ac};b.arcaneEnroll={elder:{law:'ac',talent:{group:'arcane',disciplines:['arcane']}}};
 b.arcaneSpells={
  'spell-1':{law:'ac',name:'Foundry Lance',components:['flame','lance'],seconds:2,manual:'fact-apprentice'},
  'spell-2':{law:'ac',name:'Copper Thread',components:['flame','lance','focus'],seconds:2,manual:'fact-forge'},
  lamp:{law:'ac',name:'Glassworkers Light',components:['light','lance'],seconds:2,manual:'fact-apprentice'}
 };
 b.martialEnroll={escort:{law,talent:{group:'martial',disciplines:['martial']}}};
 b.martialTechniques={'hall-brace':{law,name:'Flintbridge Bracing Method',pathways:[meridians[0]],sea:false,benchmark:12,vitalCost:3,modifier:2,applications:['reinforcement'],knowledge:'fact-hall'}};
 b.historicalAttainment={
  elder:{fact:'fact-elder',mana:120,stock:{'heat-tongs':1},native:{arcane:{circle:1,learnedSpells:Object.keys(b.arcaneSpells)}}},
  escort:{fact:'fact-escort',stock:{'road-kit':1},native:{martial:{realm:6,meridians:1,vital:45,learnedTechniques:['hall-brace']}}}
 };
 const registered=author(s,b);assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));let n=registered.state;
 assert.equal(n.time,s.time);assert.equal(n.revision,s.revision+1);assert.equal(registered.result.world.historicalTraining,undefined);
 assert.equal(n.arcane.elder.circle,1);assert.equal(mcRealm(n.martial.escort),6);
 assert.equal(n.martial.escort.depth.techniques['hall-brace'].proven,true);
 assert.ok(['spell-1','spell-2','lamp'].every(id=>n.arcane.elder.spells[id]?.proven));
 assert.equal(n.goods.stocks.elder['heat-tongs'],1);assert.equal(n.goods.stocks.escort['road-kit'],1);
 // Vital Awakening is now substantially supernatural. The exhibition
 // still limits applied force through the existing explicit force cap.
 assert.equal(n.actors.escort.living.health.maxStamina,880);assert.ok(n.actors.escort.living.health.maxHp>1100);
 const replay=author(n,{historicalAttainment:{escort:b.historicalAttainment.escort}});assert.equal(replay.result.status,'rejected');
 const impossible=structuredClone(b);impossible.historicalAttainment.elder.native.arcane.circle=3;
 const rejected=author(s,impossible);assert.equal(rejected.result.status,'rejected');assert.equal(rejected.state,s);
 const targets={},goals={elder:[],escort:[]};
 const add=(id,actorId,combat,seconds,cost,extra={},priority=45)=>{
  targets[id]={location:'yard',progress:0,context:{actorId,description:id,dc:1,cost,seconds,uses:1,requiresKnowledge:['fact-rules'],successFacts:[]},combat:{repeatable:true,...combat},...extra};
  goals[actorId].push({id,targetId:id,intent:'attempt',motive:'survival',priority,repeat:true,done:false});
 };
 for(const [id,seconds] of [['spell-1',3],['spell-2',5]])add('cast-'+id,'elder',{kind:'strike',opponent:'escort',damage:1,damageKind:'magical',scaling:'native',tempo:seconds===3?'quick':'committed'},seconds,0,{arcaneUse:{spell:id,application:'heat'}});
 add('controlled-strike','escort',{kind:'strike',opponent:'elder',damage:7,damageKind:'kinetic',forceCap:1,tempo:'committed'},5,1,{},55);
 add('body-reinforcement','escort',{kind:'reinforce',reinforcement:true,requires:['movement','reinforcement']},2,1,{martialUse:{law,technique:'hall-brace',application:'reinforcement'}},42);
 // The open exhibition yard is a known local corridor. Supply actual
 // feasible advance and withdrawal actions rather than expecting the GM
 // or an unrelated scheduler to invent movement through unknown terrain.
 for(const [id,actor,from,to] of [['escort-advance','escort',3,1],['escort-follow','escort',1,0],['mage-withdraw','elder',0,-2]]){
  add(id,actor,{kind:'reposition',from:{x:from,y:0},to:{x:to,y:0},requires:['movement']},1,1);
 }
 for(const [id,opponent] of [['elder','escort'],['escort','elder']]){
  add(id+'-brace',id,{kind:'guard',mode:'brace'},2,1,{},25);
  add(id+'-surrender',id,{kind:'control',mode:'surrender',opponent,requires:[]},1,0,{},0);
 }
 const scene=resolve(n,request(n,{targets},'exhibition-scene'),'gm');assert.equal(scene.result.status,'committed',JSON.stringify(scene.result));n=scene.state;
 // These are the two participants' pre-existing intentions, not choices
 // made between strikes. The scheduler chooses from them on each due turn.
 for(const id of ['elder','escort'])n.actors[id].agency.goals=goals[id].filter(g=>!g.id.endsWith('-surrender'));
 validate(n);
 const start=n.time,deadline=start+180,receipts=[];
 const status=()=>['elder','escort'].find(id=>!n.actors[id].living.health.hp||n.actors[id].combatSurrender||n.actors[id].location!=='yard');
 const record=id=>({health:n.actors[id].living.health,mana:n.actors[id].mana,coordinates:n.actors[id].combatCoordinates,surrender:n.actors[id].combatSurrender,vital:n.martial?.[id]?.vital});
 const initial=Object.fromEntries(['elder','escort'].map(id=>[id,record(id)]));
 for(let i=0;i<240&&n.time<deadline&&!status();i++){
  const out=resolveScheduledNpcTurn(n,'world',{focusActor:'a',completeBy:deadline});
  if(!out){const wait=resolve(n,{requestId:'observe-'+n.revision,campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,actorId:'a',intent:'wait',targetId:'wait-1'},'player');assert.equal(wait.result.status,'committed');n=wait.state;continue;}
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));receipts.push({time:out.state.time,action:out.result.npcAction,combat:out.result.combat,mana:out.result.manaDelta,stamina:out.result.staminaDelta});n=out.state;validate(n);
 }
 assert.ok(receipts.length>1);assert.ok(receipts.some(x=>x.combat?.kind==='strike'));
 assert.ok(receipts.some(x=>x.combat?.kind==='reposition'&&x.combat.moved),JSON.stringify(receipts.map(x=>x.action.targetId)));
 assert.ok(receipts.some(x=>x.action.targetId==='controlled-strike'),JSON.stringify(receipts.map(x=>x.action.targetId)));
 assert.ok(status()||n.time===deadline,'Exhibition stopped before agreed endpoint');
 assert.deepEqual(n.actors.a.living,s.actors.a.living);assert.equal(n.lifecycles.elder.death,undefined);assert.equal(n.lifecycles.escort.death,undefined);
 ctx.diagnostic(JSON.stringify({encounter:'highland-exhibition',attainment:{elder:n.arcane.elder.circle,escort:mcRealm(n.martial.escort)},potential:Object.fromEntries(['elder','escort'].map(id=>[id,n.actors[id].living.development.potential])),historicalAttainment:registered.result.world.historicalAttainment,elapsed:n.time-start,endpoint:status()??'time-limit',initial,receipts,final:Object.fromEntries(['elder','escort'].map(id=>[id,record(id)]))}));
});

test('direct established Martial Intent Manifestation expands native anatomy with no historical training',()=>{
 let s=setup();s.embodiedAscension=true;
 const f=resolve(s,request(s,martialProductionFoundation(),'direct-law'),'gm');assert.equal(f.result.status,'committed',f.result.detail);s=f.state;
 const b={...person(),martialEnroll:{elder:{law:'foundation-martial',talent:{group:'martial',disciplines:['martial'],profile:'F'}}},historicalAttainment:{elder:{fact:'fact-elder',native:{martial:{realm:18,vital:100}}}}};
 const q=request(s,b),out=resolve(s,q,'gm');assert.equal(out.result.status,'committed',out.result.detail);
 const n=out.state;validate(n);assert.equal(mcRealm(n.martial.elder),18);assert.ok(n.martial.elder.open.length>=492);assert.equal(n.martial.elder.depth.techniques['mc-manifestation'].proven,true);assert.ok(n.actors.elder.living.health.maxHp>200);assert.equal(n.time,s.time);assert.equal(n.revision,s.revision+1);assert.deepEqual(n.actors.a,s.actors.a);assert.deepEqual(resolve(n,q,'gm'),{state:n,result:out.result});
 const bad=structuredClone(b);bad.historicalAttainment.elder.native.martial.realm=24;assert.equal(author(s,bad).result.status,'rejected');
});
test('direct Fifth Circle arcanist derives anatomy and chosen repertoire without rolls',()=>{
 const s=setup(),b=arcane();delete b.historicalTraining;delete b.targets;
 b.historicalAttainment={elder:{fact:'fact-elder',mana:200,native:{arcane:{circle:5,learnedSpells:Object.keys(b.arcaneSpells)}}}};
 const out=author(s,b);assert.equal(out.result.status,'committed',out.result.detail);const n=out.state;
 assert.equal(n.arcane.elder.circle,5);assert.equal(n.arcane.elder.open.length,26);assert.equal(Object.keys(n.arcane.elder.spells).length,5);assert.equal(n.rng,s.rng);assert.equal(n.time,s.time);assert.equal(out.result.world.historicalTraining,undefined);
 const bad=structuredClone(b);bad.historicalAttainment.elder.native.arcane.learnedSpells=['spell-1'];assert.equal(author(s,bad).result.status,'rejected');
});
test('direct Soul Refinement derives personal structures and reserves without practice',async()=>{
 const {candidateSoulLaw}=await import('./soul.mjs'),s=setup(),b={...person(),soulLaws:{sc:candidateSoulLaw()},soulEnroll:{elder:{law:'sc',talent:{group:'soul',disciplines:['soul'],profile:'C'}}},historicalAttainment:{elder:{fact:'fact-elder',native:{soul:{stage:8,su:20,essence:12}}}}};
 const out=author(s,b);assert.equal(out.result.status,'committed',out.result.detail);validate(out.state);assert.equal(out.state.souls.elder.proofs.at(-1),'refine');assert.equal(out.state.souls.elder.su,20);assert.equal(out.state.time,0);assert.equal(out.state.rng,s.rng);
});
test('ordinary established person can begin with coherent personal possessions and money',()=>{
 const s=setup(),b={...person(),accounts:['elder'],items:{tool:{name:'Workshop tools',kind:'tool'}},stocks:{elder:{}},historicalAttainment:{elder:{fact:'fact-elder',stock:{tool:1},coins:30}}};
 const out=author(s,b);assert.equal(out.result.status,'committed',out.result.detail);assert.deepEqual(out.state.goods.stocks.elder,{tool:1});assert.equal(out.state.economy.balances.elder,30);assert.equal(out.state.time,s.time);assert.deepEqual(out.state.actors.a,s.actors.a);
 assert.equal(resolve(out.state,request(out.state,{historicalAttainment:b.historicalAttainment},'again'),'gm').result.status,'rejected');
});

test('direct Runic artisan brings personally chosen designs and a historical inscription',async()=>{
 const {candidateRunicLaw}=await import('./runic.mjs'),s=setup(),b=person(),law=candidateRunicLaw();
 law.materials.slate={tolerance:40,durability:20,families:['thermal','light','structure']};
 b.items={slate:{name:'Slate',kind:'material'}};
 b.entities.heater={kind:'site',name:'Workshop heater',summary:'An established personal work.',links:[{kind:'actor',id:'elder'}]};
 Object.assign(b,{runicLaws:{ra:law},runicPatterns:{warm:{law:'ra',name:'Warm slate',glyphs:['thermal-warm'],material:'slate'}},runicSites:{heater:{location:'yard',pattern:'warm'}},runicEnroll:{elder:{law:'ra'}},historicalAttainment:{elder:{fact:'fact-elder',native:{runic:{order:5,learnedPatterns:['warm'],inscriptions:{heater:{integrity:12}}}}}}});
 const o=author(s,b);assert.equal(o.result.status,'committed',o.result.detail);validate(o.state);assert.equal(o.state.runic.elder.order,5);assert.equal(o.state.runicArtifacts.heater.owner,'elder');assert.equal(o.state.runicArtifacts.heater.integrity,12);assert.equal(o.state.time,0);
 const noArtifact=structuredClone(b);delete noArtifact.historicalAttainment.elder.native.runic.inscriptions;delete noArtifact.runicSites;delete noArtifact.entities.heater;const n=author(s,noArtifact);assert.equal(n.result.status,'committed',n.result.detail);assert.equal(n.state.runic.elder.order,5);assert.equal(n.state.runicArtifacts?.heater,undefined);const invalid=structuredClone(n.state);invalid.runic.elder.historicalOrder.order=6;assert.throws(()=>validate(invalid),/invalid historical Runic order/);
});

async function localRecoveryFromAttainment(state,system,field,kind){
 const {nativeProgressionOptions,view}=await import('./engine.mjs');
 let s=structuredClone(state);s.embodiedAscension=true;
 const a=s.actors.elder;delete a.agency;a.controller='player';s[system].elder[field]=0;
 const prior=structuredClone(s[system].elder),time=s.time,revision=s.revision;
 const before=JSON.stringify(s),opt=nativeProgressionOptions(s,'elder','player').find(x=>x.kind===kind);
 assert.ok(opt,kind+' must be available as a personal action');assert.equal(opt.seconds,30);
 assert.ok(view(s,'elder','player').combatRecoveryOptions.some(x=>x.targetId===opt.targetId&&x.ready));assert.equal(JSON.stringify(s),before);
 const q={requestId:'personal-recovery-'+system,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'elder',intent:opt.intent,targetId:opt.targetId};
 const result=resolve(s,q,'player');assert.equal(result.result.status,'committed',JSON.stringify(result.result));assert.equal(result.result.success,true);validate(result.state);
 const m=result.state[system].elder;assert.ok(m[field]>0);assert.equal(result.state.time,time+30);assert.deepEqual(m.proofs,prior.proofs);
 assert.equal(result.state.actors.elder.mana,a.mana-opt.manaCost);assert.deepEqual(resolve(result.state,q,'player'),result);
 return {before:s,after:result.state,option:opt};
}

test('direct Dimensional Fold derives lattice and keeps personally known anchors',async()=>{
 const {candidateDimensionalLaw}=await import('./dimensional.mjs'),s=setup(),b=person();
 b.entities.anchor={kind:'site',name:'Known reference',summary:'Historical anchor',links:[]};b.facts['fact-anchor']={entityId:'anchor',text:'Known landmark.',kind:'fact',discovery:'narrative'};b.actors.elder.knowledge.push('fact-anchor');
 Object.assign(b,{dimensionalLaws:{da:candidateDimensionalLaw()},dimensionalAnchors:{anchor:{law:'da',location:'yard',fact:'fact-anchor'}},dimensionalEnroll:{elder:{law:'da',talent:{group:'dimensional',disciplines:['dimensional'],profile:'C'}}},historicalAttainment:{elder:{fact:'fact-elder',native:{dimensional:{attainment:5,anchors:['anchor'],sru:12}}}}});
 const o=author(s,b);assert.equal(o.result.status,'committed',o.result.detail);validate(o.state);assert.equal(o.state.dimensional.elder.proofs.at(-1),'fold');assert.deepEqual(o.state.dimensional.elder.anchors,['anchor']);assert.equal(o.state.time,0);assert.equal(o.state.rng,s.rng);
 const recovered=await localRecoveryFromAttainment(o.state,'dimensional','sru','recover');assert.deepEqual(recovered.after.dimensional.elder.anchors,o.state.dimensional.elder.anchors);
 const bad=structuredClone(b);bad.actors.elder.knowledge.pop();assert.equal(author(s,bad).result.status,'rejected');
});
test('attained Dimensional Boundary renews paid local protection through the ordinary contextual planner',async()=>{
 const {candidateDimensionalLaw,withIntermediateDimensional,withAdvancedDimensional,withApexDimensional}=await import('./dimensional.mjs');
 const {withDimensionalIdentity}=await import('./dimensional-identity.mjs');
 const {withDimensionalRefinement}=await import('./dimensional-refinement.mjs');
 const {nativeProgressionOptions}=await import('./engine.mjs');
 const {prepareDimensionalWard}=await import('./dimensional-middle.mjs');
 const s=setup(),b=person(),law=withDimensionalRefinement(withDimensionalIdentity(withApexDimensional(withAdvancedDimensional(withIntermediateDimensional(candidateDimensionalLaw())))));
 b.entities.anchor={kind:'site',name:'Known boundary anchor',summary:'Historical reference',links:[]};b.facts['fact-anchor']={entityId:'anchor',text:'Known landmark.',kind:'fact',discovery:'narrative'};b.actors.elder.knowledge.push('fact-anchor');
 Object.assign(b,{dimensionalLaws:{da:law},dimensionalAnchors:{anchor:{law:'da',location:'yard',fact:'fact-anchor'}},dimensionalEnroll:{elder:{law:'da',talent:{group:'dimensional',disciplines:['dimensional'],profile:'C'},focus:'authority'}},historicalAttainment:{elder:{fact:'fact-elder',native:{dimensional:{attainment:7,anchors:['anchor'],sru:24}}}}});
 const o=author(s,b);assert.equal(o.result.status,'committed',o.result.detail);const n=o.state;n.embodiedAscension=true;delete n.actors.elder.agency;n.actors.elder.controller='player';n.actors.elder.attribute=100;
 const options=nativeProgressionOptions(n,'elder','player'),ward=options.find(x=>x.kind==='raise-boundary');assert.ok(ward);assert.equal(ward.subject,'anchor');assert.equal(ward.seconds,5);
 const q={requestId:'renew-boundary',campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,actorId:'elder',intent:ward.intent,targetId:ward.targetId};
 const result=resolve(n,q,'player');assert.equal(result.result.status,'committed',JSON.stringify(result.result));assert.equal(result.result.success,true);validate(result.state);
 const before=n.dimensional.elder,after=result.state.dimensional.elder;
 assert.ok(after.sru<before.sru);assert.ok(after.strain>=before.strain);assert.deepEqual(after.proofs,before.proofs);assert.deepEqual(after.anchors,before.anchors);assert.equal(after.boundary.until,result.state.time+60);
 assert.ok(prepareDimensionalWard(result.state,'elder',{location:'yard'},2));assert.ok(!nativeProgressionOptions(result.state,'elder','player').some(x=>x.kind==='raise-boundary'));assert.deepEqual(resolve(result.state,q,'player'),result);
});
test('direct Genesis organ specialist and integrated practitioner retain personal organ choices',async()=>{
 const {candidateTransmutationLaw}=await import('./transmutation.mjs'),s=setup(),b=person(),law=candidateTransmutationLaw('fruit','biomass');law.maxStage=9;
 Object.assign(b,{items:{fruit:{name:'Fruit',kind:'food'},biomass:{name:'Substrate',kind:'material'}},transmutationLaws:{ge:law},transmutationEnroll:{elder:{law:'ge',talent:{group:'genesis',disciplines:['transmutation'],profile:'C'}}},historicalAttainment:{elder:{fact:'fact-elder',native:{transmutation:{stage:9,organ:'bone',modifications:['bone','muscle'],integrated:['bone','muscle'],adaptationProof:'kinetic',refinement:'resilience',gcu:12,metabolic:12}}}}});
 const o=author(s,b);assert.equal(o.result.status,'committed',o.result.detail);validate(o.state);assert.equal(o.state.transmutation.elder.proofs.at(-1),'refinement');assert.deepEqual(o.state.transmutation.elder.integrated,['bone','muscle']);assert.equal(o.state.transmutation.elder.adaptation,undefined);assert.equal(o.state.time,0);
 const recovered=await localRecoveryFromAttainment(o.state,'transmutation','gcu','generate-charge');assert.ok(recovered.after.transmutation.elder.metabolic<recovered.before.transmutation.elder.metabolic);assert.deepEqual(recovered.after.transmutation.elder.integrated,o.state.transmutation.elder.integrated);
});
test('direct Covenant harmony retains completed historical relationship without current permission',async()=>{
 const {candidateCovenantLaw}=await import('./covenant.mjs'),s=setup(),b=person(),peer=historyPeer(b,'spirit');
 peer.knowledge.push('fact-pact','fact-song');b.actors.elder.knowledge.push('fact-spirit','fact-song','fact-pact');
 b.facts['fact-song']={entityId:'person-spirit',text:'A shared historical teaching.',kind:'fact',discovery:'narrative'};b.entities.pact={kind:'site',name:'Old pact',summary:'Completed prior agreement',links:[]};b.facts['fact-pact']={entityId:'pact',text:'Both parties completed a historical agreement.',kind:'fact',discovery:'narrative'};
 Object.assign(b,{spirits:{spirit:{fact:'fact-spirit',axis:3,nature:'wind'}},covenantLaws:{cv:candidateCovenantLaw()},covenantEnroll:Object.fromEntries(['elder','spirit'].map(id=>[id,{law:'cv',talent:{group:'covenant',disciplines:['covenant'],profile:'C'}}])),covenantPacts:{pact:{law:'cv',initiator:'elder',spirit:'spirit',fact:'fact-pact',duration:120,terms:{initiator:2,spirit:2}}},historicalAttainment:{elder:{fact:'fact-elder',native:{covenant:{grade:5,spirit:'spirit',communionFact:'fact-song',completedPact:'pact',cru:10}}}}});
 const o=author(s,b);assert.equal(o.result.status,'committed',o.result.detail);validate(o.state);assert.equal(o.state.covenant.elder.proofs.at(-1),'harmony');assert.equal(o.state.covenantPacts.pact.state.status,'closed');assert.equal(o.state.covenantPacts.pact.state.permission,undefined);assert.equal(o.state.spiritMessages?.elder,undefined);assert.equal(o.state.actors.spirit.mana,100);
 const recovered=await localRecoveryFromAttainment(o.state,'covenant','cru','resonate');assert.deepEqual(recovered.after.covenantPacts,recovered.before.covenantPacts);assert.deepEqual(recovered.after.actors.spirit,recovered.before.actors.spirit);
 const bad=structuredClone(b);bad.actors.spirit.knowledge=bad.actors.spirit.knowledge.filter(k=>k!=='fact-pact');assert.equal(author(s,bad).result.status,'rejected');
});
test('direct sacred Intercession is established attainment, not a current blessing',async()=>{
 const {candidateMysticismLaw}=await import('./mysticism.mjs'),s=setup(),b=sacredHistory();delete b.historicalTraining;delete b.targets;b.actors.patron.agency.goals=[];b.mysticismLaws={my:candidateMysticismLaw()};
 b.historicalAttainment={elder:{fact:'fact-elder',native:{mysticism:{consecration:4,site:'shrine',charge:6}}}};
 const o=author(s,b);assert.equal(o.result.status,'committed',o.result.detail);validate(o.state);assert.equal(o.state.mysticism.elder.proofs.at(-1),'Intercession');assert.equal(o.state.mysticismRequests?.elder,undefined);assert.equal(o.state.mysticismBlessings?.elder,undefined);assert.equal(o.state.divinities.patron.dp,0);
});
test('direct Established Divinity retains historical recognition of a new domain without new live approval',async()=>{
 const {candidateGodhoodLaw}=await import('./godhood.mjs'),s=setup(),b=person(),peer=historyPeer(b,'custodian','divine');b.actors.elder.living.origin='divine';b.actors.elder.knowledge.push('fact-hearth');peer.knowledge.push('fact-hearth');
 b.entities.hearth={kind:'site',name:'Hearth',summary:'Previously acknowledged domain',links:[]};b.facts['fact-hearth']={entityId:'hearth',text:'Custodian acknowledged the historical domain.',kind:'fact',discovery:'narrative'};
 Object.assign(b,{divinities:{elder:{origin:'traditional'},custodian:{origin:'traditional'}},divineFirmamentLaws:{gd:candidateGodhoodLaw()},divineFirmamentEnroll:{elder:{law:'gd',talent:{group:'divine',disciplines:['godhood'],profile:'C'}}},divineDomains:{hearth:{law:'gd',location:'yard',fact:'fact-hearth',concept:'hearth',custodian:'custodian'}},historicalAttainment:{elder:{fact:'fact-elder',native:{godhood:{rank:4,domain:'hearth',deu:500}}}}});
 const o=author(s,b);assert.equal(o.result.status,'committed',o.result.detail);validate(o.state);assert.equal(o.state.divineFirmaments.elder.proofs.at(-1),'Established Divinity');assert.equal(o.state.divineFirmaments.elder.claim.status,'spent');assert.equal(o.state.divineFirmaments.elder.anchor.domain,'hearth');assert.equal(o.state.divinities.elder.dp,0);
 const bad=structuredClone(b);bad.actors.elder.living.origin='mortal';assert.equal(author(s,bad).result.status,'rejected');
});

test('contextual bridgeward exhibition: spatial surveyor and inherited Martial escort act independently',async(ctx)=>{
 const {mortalBody}=await import('./species.mjs'),{candidateDimensionalLaw}=await import('./dimensional.mjs'),{embodiedCapability}=await import('./native-durability.mjs');
 let s=setup(true);
 const {withIntermediateDimensional,withAdvancedDimensional,withApexDimensional}=await import('./dimensional.mjs');
 const {withDimensionalIdentity}=await import('./dimensional-identity.mjs');
 const {withDimensionalRefinement}=await import('./dimensional-refinement.mjs');
 const foundation=martialProductionFoundation(),law='foundation-martial';
 const reg=resolve(s,request(s,foundation,'bridgeward-law'),'gm');assert.equal(reg.result.status,'committed',reg.result.detail);s=reg.state;
 const b=person(),surveyor=b.actors.elder,escort=historyPeer(b,'escort');
 const fact=(entityId,text)=>({entityId,text,kind:'fact',discovery:'narrative'});
 surveyor.living=mortalBody('Ilyen Reedmark','human');escort.living=mortalBody('Berren Deepdelve','dwarf');
 surveyor.attribute=23;surveyor.proficiency=3;escort.attribute=28;escort.proficiency=4;
 const heritage='heritage-bone-common',definition=foundation.inheritanceCatalog[heritage];
 escort.living.development={ancestry:{lineages:[definition.lineage]},constitutions:[{id:heritage,nativeLaw:'martial-v1',origin:'inherited',lineage:definition.lineage,expression:'expressed'}],potential:[]};
 const dispositions=[{ambition:46,diligence:86,caution:73,compassion:67,sociability:55},{ambition:76,diligence:65,caution:32,compassion:62,sociability:45}];
 for(const [i,actor] of [surveyor,escort].entries()){
  actor.agency.personality=dispositions[i];actor.agency.combatTactics=true;actor.agency.routine={interval:1,nextAt:0};
  actor.combatCoordinates={location:'yard',x:i*3,y:0};
  Object.assign(actor.living.health,{stamina:100,maxStamina:100});
  actor.knowledge=['fact-elder','fact-escort','fact-bridge','fact-bout',i===0?'fact-survey':'fact-guard'];
 }
 b.lifecycles.elder.ageSeconds=34*YEAR;b.lifecycles.escort.ageSeconds=61*YEAR;
 b.entities['person-elder'].name=surveyor.living.name;b.entities['person-elder'].summary='Licensed bridge and passage surveyor, trained in local anchored spatial distortion.';
 b.entities['person-escort'].name=escort.living.name;b.entities['person-escort'].summary='Experienced dwarf bridge guard, descended from a Dense Bone lineage.';
 b.entities.bridge={kind:'site',name:'Bridgeward practice court',summary:'Open marked court used for controlled guild demonstrations',links:[]};
 b.facts['fact-elder']=fact('person-elder','Ilyen, a practical surveyor, learnt spatial orientation and weaving from a bridgewright; now demonstrates defensive folding to prospective clients.');
 b.facts['fact-escort']=fact('person-escort','Berren has a common Dense Bone constitution inherited from his family; decades of bridge duty taught him restraint and close control, not reckless duelling.');
 b.facts['fact-bridge']=fact('bridge','Both know the marked court and its fixed spatial reference.');
 b.facts['fact-bout']=fact('bridge','Both agree to a two-minute unarmed, nonlethal exhibition; either may concede.');
 b.facts['fact-survey']=fact('person-elder','Qualified bridge surveyor since age 25, specialising in anchor surveys and spatial stability.');
 b.facts['fact-guard']=fact('person-escort','Qualified bridge guard since age 36, trained to escort travellers and safely restrain violent offenders.');
 b.accounts=['elder','escort'];b.items={plumb:{name:'Surveyor plumb line',kind:'tool'},kit:{name:'Road maintenance kit',kind:'tool'}};b.stocks={elder:{},escort:{}};
 b.professions={survey:{skills:['anchor-survey'],qualifications:['survey-license'],levels:[{cp:0,title:'Apprentice'},{cp:20,title:'Surveyor'}]},guard:{skills:['escort'],qualifications:['road-license'],levels:[{cp:0,title:'Trainee'},{cp:20,title:'Guard'}]}};
 b.backgrounds={elder:{events:[{fact:'fact-survey',ageSeconds:25*YEAR}],careers:{survey:{fact:'fact-survey',record:{cp:28,skills:['anchor-survey'],qualifications:['survey-license'],reputation:10}}},proofs:[]},escort:{events:[{fact:'fact-guard',ageSeconds:36*YEAR}],careers:{guard:{fact:'fact-guard',record:{cp:40,skills:['escort'],qualifications:['road-license'],reputation:18}}},proofs:[]}};
 b.dimensionalLaws={da:withDimensionalRefinement(withDimensionalIdentity(withApexDimensional(withAdvancedDimensional(withIntermediateDimensional(candidateDimensionalLaw())))))};b.dimensionalAnchors={bridge:{law:'da',location:'yard',fact:'fact-bridge'}};
 b.dimensionalEnroll={elder:{law:'da',talent:{group:'spatial',disciplines:['dimensional'],profile:'C'}}};
 b.martialEnroll={escort:{law,talent:{group:'martial',disciplines:['martial'],profile:'D'}}};
 b.martialTechniques={'bridge-brace':{law,name:'Bridge Guard Rooting',pathways:['meridian-primary-1'],sea:false,benchmark:12,vitalCost:3,modifier:2,applications:['reinforcement'],knowledge:'fact-guard'}};
 b.historicalAttainment={elder:{fact:'fact-elder',stock:{plumb:1},coins:24,native:{dimensional:{attainment:5,anchors:['bridge'],sru:45}}},escort:{fact:'fact-escort',stock:{kit:1},coins:38,native:{martial:{realm:6,meridians:1,learnedTechniques:['bridge-brace'],vital:45}}}};
 const targets={},add=(id,a,combat,seconds,cost,extra={},priority=40)=>{
  targets[id]={location:'yard',progress:0,context:{actorId:a,description:id,dc:1,cost,seconds,uses:1,requiresKnowledge:['fact-bout'],successFacts:[]},combat:{repeatable:true,...combat},...extra};
  b.actors[a].agency.goals.push({id,targetId:id,intent:'attempt',motive:'survival',priority,repeat:true,done:false});
 };
 for(const [application,seconds] of [['weave',3],['fold',5]])add('spatial-'+application,'elder',{kind:'strike',opponent:'escort',damage:1,damageKind:'magical',scaling:'native',tempo:application==='weave'?'quick':'committed'},seconds,1,{dimensionalUse:{law:'da',application,anchor:'bridge'}},50);
 add('guard-strike','escort',{kind:'strike',opponent:'elder',damage:8,damageKind:'kinetic',forceCap:1,tempo:'quick'},2,0,{},52);
 // The guard can commit more of his own strength while remaining within
 // the agreed nonlethal terms, or attempt a trained restraint.
 add('guard-measured-blow','escort',{kind:'strike',opponent:'elder',damage:8,damageKind:'kinetic',forceCap:2,tempo:'committed'},5,0,{},42);
 add('guard-restraint','escort',{kind:'control',opponent:'elder',mode:'grapple',requires:['grip','movement']},5,1,{},43);
 // The surveyor's practical knowledge includes a protective spatial
 // weave; it must be paid for and intercept a matching contact.
 add('spatial-interception','elder',{kind:'guard',mode:'counter',against:'kinetic',scaling:'native'},3,1,{dimensionalUse:{law:'da',application:'weave',anchor:'bridge'}},35);
 add('surveyor-evade','elder',{kind:'guard',mode:'evade'},2,1,{},22);
 add('rooting','escort',{kind:'reinforce',reinforcement:true,requires:['movement','reinforcement']},2,1,{martialUse:{law,technique:'bridge-brace',application:'reinforcement'}},35);
 for(const [id,a,from,to] of [['guard-approach','escort',3,1],['guard-close','escort',1,0],['surveyor-withdraw','elder',0,-2],['guard-follow','escort',0,-1],['guard-follow-near','escort',1,-1]])add(id,a,{kind:'reposition',from:{x:from,y:0},to:{x:to,y:0},requires:['movement']},1,1);
 for(const id of ['elder','escort'])add(id+'-brace',id,{kind:'guard',mode:'brace'},2,1,{},22);
 b.targets=targets;
 const registered=author(s,b);assert.equal(registered.result.status,'committed',registered.result.detail);let n=registered.state;
 assert.equal(n.time,s.time);assert.equal(registered.result.world.historicalTraining,undefined);assert.equal(n.actors.escort.living.development.constitutions[0].id,heritage);
 const capture=id=>({health:n.actors[id].living.health,body:embodiedCapability(n,id),coordinates:n.actors[id].combatCoordinates,potential:n.actors[id].living.development.potential,heritage:n.actors[id].living.development.constitutions,mana:n.actors[id].mana,vital:n.martial?.[id]?.vital,spatial:n.dimensional?.[id]?.sru,strain:n.dimensional?.[id]?.strain,surrender:n.actors[id].combatSurrender});
 const initial=Object.fromEntries(['elder','escort'].map(id=>[id,capture(id)])),start=n.time,deadline=start+120,receipts=[];
 const ended=()=>['elder','escort'].find(id=>!n.actors[id].living.health.hp||n.actors[id].combatSurrender||n.actors[id].location!=='yard');
 for(let i=0;i<200&&n.time<deadline&&!ended();i++){
  const out=resolveScheduledNpcTurn(n,'world',{focusActor:'a',completeBy:deadline});
  if(!out){const wait=resolve(n,{requestId:'bridge-observe-'+n.revision,campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,actorId:'a',intent:'wait',targetId:'wait-1'},'player');assert.equal(wait.result.status,'committed',wait.result.reason);n=wait.state;continue;}
  assert.equal(out.result.status,'committed',out.result.reason);n=out.state;validate(n);
  receipts.push({time:n.time,action:out.result.npcAction,combat:out.result.combat,spatial:out.result.dimensional,stamina:out.result.staminaDelta});
  // The existing exchange receipt includes the actual earlier action;
  // do not count that reaction as a second manually scheduled turn.
 
 }
 assert.ok(receipts.some(x=>x.action.targetId.startsWith('spatial-')));assert.ok(receipts.some(x=>x.combat?.kind==='reposition'&&x.combat.moved));assert.ok(receipts.some(x=>['guard-strike','guard-measured-blow','guard-restraint'].includes(x.action.targetId)||x.combat?.kind==='control'));assert.ok(ended()||n.time===deadline);
 assert.deepEqual(n.actors.a.living,s.actors.a.living);assert.equal(n.lifecycles.elder.death,undefined);assert.equal(n.lifecycles.escort.death,undefined);
 ctx.diagnostic(JSON.stringify({encounter:'bridgeward-exhibition',initial,elapsed:n.time-start,endpoint:ended()??'time-limit',receipts,final:Object.fromEntries(['elder','escort'].map(id=>[id,capture(id)]))}));
});


test('contextual high road confrontation: advanced native practitioners draw on their own histories and repertoire',async(ctx)=>{
 const {mortalBody}=await import('./species.mjs'),{embodiedCapability}=await import('./native-durability.mjs');
 const {withArcaneRefinement}=await import('./arcane-refinement.mjs');
 let s=setup();s.embodiedAscension=true;
 const foundation=martialProductionFoundation(),law='foundation-martial';
 const reg=resolve(s,request(s,foundation,'high-road-law'),'gm');assert.equal(reg.result.status,'committed',reg.result.detail);s=reg.state;
 const b=arcane();delete b.historicalTraining;delete b.targets;
 b.arcaneLaws.ac=withArcaneRefinement(candidateArcaneLaw(3));
 const mage=b.actors.elder,warrior=historyPeer(b,'warden');
 mage.living=mortalBody('Sera Ashveil','human');warrior.living=mortalBody('Korran Greyspine','dwarf');
 mage.attribute=55;mage.proficiency=7;warrior.attribute=58;warrior.proficiency=8;
 const heritage='heritage-bone-exceptional',d=foundation.inheritanceCatalog[heritage];
 warrior.living.development={ancestry:{lineages:[d.lineage]},constitutions:[{id:heritage,nativeLaw:'martial-v1',origin:'inherited',lineage:d.lineage,expression:'expressed'}],potential:[]};
 const fact=(entityId,text)=>({entityId,text,kind:'fact',discovery:'narrative'});
 b.entities['person-elder'].name=mage.living.name;b.entities['person-elder'].summary='A fifth-circle border arcanist with decades of work on heat formulae.';
 b.entities['person-warden'].name=warrior.living.name;b.entities['person-warden'].summary='An established Intent Manifestation practitioner and retired mountain warden.';
 b.entities['high-road']={kind:'site',name:'Greyspine high road',summary:'A stony open road with a known approach and withdrawal corridor',links:[]};
 b.facts['fact-elder']=fact('person-elder','Sera spent decades learning increasingly complex heat formulae. She is stopping a trespasser by her own authority.');
 b.facts['fact-warden']=fact('person-warden','Korran inherited a Jade Bone Constitution, learned external force and intent in a mountain hall, and refuses Sera’s demand.');
 b.facts['fact-road']=fact('high-road','Both recognise one another, the road and its open corridor. Neither has consented to an exhibition.');
 for(const [i,a] of [mage,warrior].entries()){
  a.knowledge=['fact-elder','fact-warden','fact-road'];
  a.agency.personality=i?{ambition:82,diligence:80,caution:35,compassion:48,sociability:40}:{ambition:76,diligence:88,caution:52,compassion:38,sociability:45};
  a.agency.combatTactics=true;a.agency.routine={interval:1,nextAt:0};
  a.combatCoordinates={location:'yard',x:i*4,y:0};
  Object.assign(a.living.health,{stamina:100,maxStamina:100});
 }
 b.lifecycles.elder.ageSeconds=57*YEAR;b.lifecycles.warden.ageSeconds=109*YEAR;
 b.arcaneEnroll.elder.talent.profile='B';
 b.arcaneSpells['utility-light']={law:'ac',name:'Wayfarer Light',components:['light','lance'],seconds:2};
 for(const [i,id] of Object.keys(b.arcaneSpells).entries())if(id!=='utility-light')b.arcaneSpells[id].name=['Ember Dart','Focused Lance','Extended Lance','Shaped Flame','Stable Flame'][i];
 b.martialEnroll={warden:{law,talent:{group:'martial',disciplines:['martial'],profile:'C'}}};
 b.martialTechniques={'warden-root':{law,name:'Greyspine Rooting',pathways:['meridian-primary-1'],sea:false,benchmark:12,vitalCost:3,modifier:2,applications:['reinforcement'],knowledge:'fact-warden'},'warden-palm':{law,name:'Mountain Palm',pathways:['meridian-primary-1'],sea:false,benchmark:12,vitalCost:3,modifier:2,applications:['strike'],knowledge:'fact-warden'}};
 b.historicalAttainment={elder:{fact:'fact-elder',mana:200,native:{arcane:{circle:5,learnedSpells:Object.keys(b.arcaneSpells)}}},warden:{fact:'fact-warden',native:{martial:{realm:18,vital:350,learnedTechniques:['warden-root','warden-palm']}}}};
 const targets={};
 const add=(id,a,combat,seconds,cost,extra={})=>targets[id]={location:'yard',progress:0,context:{actorId:a,description:id,dc:1,cost,seconds,uses:1,requiresKnowledge:['fact-road'],successFacts:[]},combat:{repeatable:true,...combat},...extra};
 // Only the initiator has an explicit opening attack. The warden has no
 // authored attack priorities; autonomous composition supplies his actual
 // learned projection and other feasible applications after observation.
 add('opening-lance','elder',{kind:'strike',opponent:'warden',damage:1,damageKind:'magical',scaling:'native',tempo:'committed'},5,0,{arcaneUse:{spell:'spell-3',application:'heat'}});
 mage.agency.goals=[{id:'opening-lance',targetId:'opening-lance',intent:'attempt',motive:'survival',priority:60,repeat:false,done:false}];
 // Local geography is supplied by the GM, not invented by the scheduler.
 for(const [id,a,from,to] of [['warden-approach','warden',4,0],['mage-withdraw','elder',0,-4]])add(id,a,{kind:'reposition',from:{x:from,y:0},to:{x:to,y:0},requires:['movement']},2,1);
 b.targets=targets;
 const out=author(s,b);assert.equal(out.result.status,'committed',JSON.stringify(out.result));let n=out.state;validate(n);
 assert.equal(n.arcane.elder.circle,5);assert.equal(mcRealm(n.martial.warden),18);
 assert.ok(n.martial.warden.depth.techniques['mc-external'].proven);
 assert.equal(n.actors.warden.living.development.constitutions[0].id,heritage);
 for(const id of ['elder','warden'])assert.equal(n.actors[id].living.health.stamina,n.actors[id].living.health.maxStamina);
 const fatigued=structuredClone(b);fatigued.actors.warden.living.health.stamina=70;
 const opening=author(s,fatigued);assert.equal(opening.result.status,'committed',JSON.stringify(opening.result));
 assert.equal(opening.state.actors.warden.living.health.stamina,opening.state.actors.warden.living.health.maxStamina-30);
 const snapshot=id=>({health:n.actors[id].living.health,body:embodiedCapability(n,id),position:n.actors[id].combatCoordinates,mana:n.actors[id].mana,vital:n.martial?.[id]?.vital,surrender:n.actors[id].combatSurrender,hold:n.actors[id].combatHold,spells:Object.keys(n.arcane?.[id]?.spells??{}),techniques:Object.keys(n.martial?.[id]?.depth?.techniques??{})});
 const initial=Object.fromEntries(['elder','warden'].map(id=>[id,snapshot(id)])),start=n.time,deadline=start+120,receipts=[];
 const ended=()=>['elder','warden'].find(id=>!n.actors[id].living.health.hp||n.actors[id].combatSurrender||n.actors[id].location!=='yard');
 for(let i=0;i<200&&n.time<deadline&&!ended();i++){
  const before=n,turn=resolveScheduledNpcTurn(n,'world',{focusActor:'a',completeBy:deadline});
  if(!turn){const wait=resolve(n,{requestId:'high-road-observe-'+n.revision,campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,actorId:'a',intent:'wait',targetId:'wait-1'},'player');assert.equal(wait.result.status,'committed',JSON.stringify(wait.result));n=wait.state;continue;}
  assert.equal(turn.result.status,'committed',JSON.stringify(turn.result));n=turn.state;validate(n);
  assert.ok(n.time>before.time&&n.time<=deadline);
  const r=turn.result,t=n.targets[r.npcAction.targetId];
  receipts.push({from:before.time-start,to:n.time-start,actor:t.context?.actorId??(t.arcane?'elder':t.martial?'warden':null),action:r.npcAction,combat:r.combat,mana:r.manaDelta,stamina:r.staminaDelta,spell:r.spellUse,technique:r.techniqueUse,arcane:r.arcaneCultivation?.kind,martial:r.cultivation?.kind});
 }
 assert.ok(receipts.length);assert.ok(ended()||n.time===deadline);
 assert.deepEqual(n.actors.a.living,s.actors.a.living);
 ctx.diagnostic(JSON.stringify({encounter:'greyspine-high-road',elapsed:n.time-start,endpoint:ended()??'time-limit',initial,receipts,final:Object.fromEntries(['elder','warden'].map(id=>[id,snapshot(id)]))}));
});


test('comparable Fifth Circle adversaries independently sustain paid barriers and native exchanges on an open road',async(ctx)=>{
 const {withArcaneRefinement}=await import('./arcane-refinement.mjs');
 const {intrinsicDurability}=await import('./native-durability.mjs');
 let s=setup();s.embodiedAscension=true;
 const b=arcane();delete b.historicalTraining;delete b.targets;
 b.arcaneLaws.ac=withArcaneRefinement(candidateArcaneLaw(3));
 const first=b.actors.elder,second=historyPeer(b,'rival');
 for(const [i,actor] of [first,second].entries()){
  const id=i?'rival':'elder',name=i?'Tavian Emberward':'Isera Dawnweave';
  actor.living.name=name;actor.attribute=54+i*2;actor.proficiency=7;
  b.entities['person-'+id].name=name;
  b.entities['person-'+id].summary='Established Fifth Circle border practitioner';
  b.facts['fact-'+id].text='Decades of prior Arcane practice and five attained circles.';
  actor.knowledge=['fact-elder','fact-rival'];
  actor.agency.combatTactics=true;
  actor.agency.personality=i?{ambition:75,diligence:85,caution:65,compassion:25,sociability:35}:{ambition:88,diligence:70,caution:40,compassion:30,sociability:40};
  actor.agency.routine={interval:1,nextAt:0};
  actor.combatCoordinates={location:'yard',x:i*4,y:0};
 }
 b.arcaneEnroll.rival={law:'ac',talent:{group:'arcane',disciplines:['arcane'],profile:'C'}};
 b.historicalAttainment=Object.fromEntries(['elder','rival'].map(id=>[id,{fact:'fact-'+id,mana:700,native:{arcane:{circle:5,learnedSpells:Object.keys(b.arcaneSpells)}}}]));
 b.targets={opening:{location:'yard',progress:0,context:{actorId:'elder',description:'Opening heat lance',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:['fact-rival'],successFacts:[]},combat:{kind:'strike',opponent:'rival',damage:1,damageKind:'magical',scaling:'native',tempo:'committed',repeatable:true},arcaneUse:{spell:'spell-3',application:'heat'}}};
 first.agency.goals=[{id:'opening',targetId:'opening',intent:'attempt',motive:'survival',priority:60,repeat:false,done:false}];
 const made=author(s,b);assert.equal(made.result.status,'committed',JSON.stringify(made.result));let n=made.state;validate(n);
 const snapshot=id=>({hp:n.actors[id].living.health.hp,maxHp:n.actors[id].living.health.maxHp,stamina:n.actors[id].living.health.stamina,mana:n.actors[id].mana,passive:intrinsicDurability(n,id).magical,barrier:n.arcane[id].barrier,stability:n.arcane[id].stability,surrender:n.actors[id].combatSurrender});
 const opening=Object.fromEntries(['elder','rival'].map(id=>[id,snapshot(id)])),start=n.time,deadline=start+240;
 const ended=()=>['elder','rival'].find(id=>!n.actors[id].living.health.hp||n.actors[id].combatSurrender||n.actors[id].location!=='yard');
 const actions={};let turns=0,contacts=0,overlaps=0;
 for(let i=0;i<500&&n.time<deadline&&!ended();i++){
  const before=n,turn=resolveScheduledNpcTurn(n,'world',{focusActor:'a',completeBy:deadline});
  if(!turn){
   const wait=resolve(n,{requestId:'ember-observe-'+n.revision,campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,actorId:'a',intent:'wait',targetId:'wait-1'},'player');
   assert.equal(wait.result.status,'committed',JSON.stringify(wait.result));n=wait.state;continue;
  }
  assert.equal(turn.result.status,'committed',JSON.stringify(turn.result));n=turn.state;validate(n);turns++;
  assert.ok(n.time>before.time&&n.time<=deadline);
  const r=turn.result,key=r.arcaneCultivation?.kind??r.combat?.kind??r.npcAction.intent;
  actions[key]=(actions[key]??0)+1;
  if(r.combat?.kind==='strike'&&r.combat.hit)contacts++;
  if(r.combat?.exchange||r.nativeExchange)overlaps++;
 }
 assert.ok(turns>0&&contacts>0);assert.ok(ended()||n.time===deadline);
 assert.ok(actions['form-mana-barrier']>0,'funded barrier never chosen');
 assert.deepEqual(n.actors.a.living,s.actors.a.living);
 ctx.diagnostic(JSON.stringify({encounter:'ember-road',elapsed:n.time-start,endpoint:ended()??'time-limit',turns,contacts,overlaps,actions,opening,final:Object.fromEntries(['elder','rival'].map(id=>[id,snapshot(id)]))}));
});


test('two attained Intent Manifestation practitioners use their native repertoire against enduring Golden Body resistance',async(ctx)=>{
 const {inspectCombatComposition}=await import('./engine.mjs');
 const {intrinsicDurability,embodiedCapability,embodiedVitality}=await import('./native-durability.mjs');
 const {martialCapacity}=await import('./martial.mjs');
 const {bodyProtection}=await import('./martial-embodiment.mjs');
 let s=setup();s.embodiedAscension=true;
 const foundation=martialProductionFoundation(),law='foundation-martial';
 const reg=resolve(s,request(s,foundation,'iron-pass-law'),'gm');assert.equal(reg.result.status,'committed',reg.result.detail);s=reg.state;
 const b=person(),first=b.actors.elder,second=historyPeer(b,'rival');
 for(const [i,actor] of [first,second].entries()){
  const id=i?'rival':'elder',name=i?'Darian Ironroot':'Selka Stoneveil';
  actor.living.name=name;actor.attribute=70+i*2;actor.proficiency=10;
  b.entities['person-'+id].name=name;b.entities['person-'+id].summary='Established Intent Manifestation practitioner';
  b.facts['fact-'+id].text='A veteran of mountain-hall Martial practice with fully attained Intent Manifestation.';
  actor.knowledge=['fact-elder','fact-rival'];
  actor.agency.combatTactics=true;
  actor.agency.personality=i?{ambition:85,diligence:75,caution:40,compassion:25,sociability:35}:{ambition:90,diligence:85,caution:45,compassion:30,sociability:40};
  actor.agency.routine={interval:1,nextAt:0};actor.combatCoordinates={location:'yard',x:i*6,y:0};
  Object.assign(actor.living.health,{stamina:100,maxStamina:100});
  b.lifecycles[id].ageSeconds=(90+i*20)*YEAR;
 }
 b.martialEnroll=Object.fromEntries(['elder','rival'].map(id=>[id,{law,talent:{group:'martial',disciplines:['martial'],profile:'C'}}]));
 b.historicalAttainment=Object.fromEntries(['elder','rival'].map(id=>[id,{fact:'fact-'+id,native:{martial:{realm:18,vital:1200}}}]));
 b.targets={opening:{location:'yard',progress:0,context:{actorId:'elder',description:'External force opening',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:['fact-rival'],successFacts:[]},combat:{kind:'strike',opponent:'rival',damage:1,damageKind:'kinetic',scaling:'native',reach:10,tempo:'committed',repeatable:true},martialUse:{law,technique:'mc-external',application:'projection'}}};
 first.agency.goals=[{id:'opening',targetId:'opening',intent:'attempt',motive:'survival',priority:60,repeat:false,done:false}];
 const curve=[];
 for(const realm of Array.from({length:24},(_,i)=>i+1)){
  const sample=person();sample.martialEnroll={elder:{law,talent:{group:'martial',disciplines:['martial'],profile:'C'}}};
  if(realm>=23)sample.entities.yard={kind:'realm',name:'Iron test realm',summary:'Established realm for Worldborne adaptation',links:[]};
  sample.historicalAttainment={elder:{fact:'fact-elder',native:{martial:{realm,vital:0,...(realm>=23?{adaptedRealm:'yard'}:{})}}}};
  const made=author(s,sample);assert.equal(made.result.status,'committed',JSON.stringify(made.result));validate(made.state);
  const x=made.state,body=embodiedCapability(x,'elder'),health=x.actors.elder.living.health;
  curve.push({realm,...body,hp:health.maxHp,stamina:health.maxStamina,vitalCapacity:martialCapacity(x,'elder'),recovery:embodiedVitality(x,'elder').recoveryPerHour});
  assert.equal(x.martial.elder.vital,0);
 }
 for(const key of ['force','resistance','speed','acceleration','reflexes','perception','loadKg','hp','stamina','vitalCapacity','recovery'])for(let i=1;i<curve.length;i++)assert.ok(curve[i][key]>=curve[i-1][key],key+' '+JSON.stringify(curve));
 for(const key of ['resistance','loadKg','hp','stamina'])for(let i=1;i<curve.length;i++)assert.ok(curve[i][key]>curve[i-1][key],key+' '+JSON.stringify(curve.slice(0,6)));
 for(let i=2;i<curve.length;i++)assert.ok(curve[i].force>curve[i-1].force,'attained force');
 const tendon=curve[1],organ=curve[4],awakening=curve[5];
 assert.equal(tendon.force,2);assert.equal(tendon.resistance,8);assert.equal(tendon.loadKg,125);assert.ok(tendon.stamina>=160);
 assert.equal(organ.force,20);assert.equal(organ.vitalCapacity,0);
 assert.equal(awakening.force,40);assert.ok(awakening.hp>1000);assert.ok(awakening.stamina>tendon.stamina*4);assert.ok(awakening.vitalCapacity>=288);
 for(const x of curve.slice(0,5))assert.equal(x.vitalCapacity,0,'physical attainment must not create Vital Force before awakening');
 const middle=curve.find(x=>x.realm===12),advanced=curve.find(x=>x.realm===18),apex=curve.find(x=>x.realm===24);
 assert.equal(middle.force,2048);assert.ok(middle.hp>50000);
 assert.equal(advanced.force,16384);assert.ok(advanced.stamina>1000000);assert.ok(advanced.hp>400000);
 assert.equal(apex.force,65536);assert.ok(apex.hp<2000000);assert.ok(apex.hp<5*advanced.hp);
 ctx.diagnostic(JSON.stringify({martialCurve:curve}));
 // These established veterans arrive with substantial, explicitly
 // authored reserves. Do not confuse a previously chosen small balance
 // with the newly attained reservoir capacity.
 for(const id of ['elder','rival'])b.historicalAttainment[id].native.martial.vital=Math.floor(advanced.vitalCapacity*3/4);
 const made=author(s,b);assert.equal(made.result.status,'committed',JSON.stringify(made.result));let n=made.state;validate(n);
 for(const id of ['elder','rival']){
  assert.equal(mcRealm(n.martial[id]),18);
  assert.equal(n.martial[id].vital,Math.floor(advanced.vitalCapacity*3/4));
 }
 // Test the same actual native application interface available to the
 // player without changing the autonomous encounter's initial state.
 const personal=structuredClone(n);delete personal.actors.elder.agency;personal.actors.elder.controller='player';
 // An actual attained veteran can regain HP through an elapsed recovery
 // action, without manufacturing Vital Force or erasing structural wounds.
 {
  const injured=structuredClone(personal),h=injured.actors.elder.living.health;
  h.hp-=10000;h.injuries=[{id:'old-scar',site:'arm',description:'Old arm wound',blocks:['grip']}];
  const {naturalRecovery}=await import('./physical-health.mjs');
  const gain=naturalRecovery(injured,'elder',10),vital=injured.martial.elder.vital;
  assert.ok(gain>0&&gain<=10000);
  injured.targets['veteran-recovery']={location:'yard',progress:0,context:{actorId:'elder',description:'Regain composure',dc:1,cost:0,seconds:10,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'recover',repeatable:true}};
  const q={requestId:'veteran-recuperates',campaignId:injured.campaignId,expectedRevision:injured.revision,rulesVersion:injured.rulesVersion,actorId:'elder',intent:'attempt',targetId:'veteran-recovery'};
  const out=resolve(injured,q,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));validate(out.state);
  assert.equal(out.result.combat.hpGain,gain);assert.equal(out.state.actors.elder.living.health.hp,h.hp+gain);assert.deepEqual(out.state.actors.elder.living.health.injuries,h.injuries);assert.equal(out.state.martial.elder.vital,vital);assert.equal(out.state.time,injured.time+10);assert.deepEqual(resolve(out.state,q,'player'),out);
  ctx.diagnostic(JSON.stringify({veteranRecovery:{hp:gain,seconds:10,vitalSpent:0}}));
 }
 for(const [technique,application] of [['mc-intent','intent'],['mc-manifestation','manifestation']]){
  const composition={martialStrike:{technique,application,opponent:'rival',tempo:'committed',investment:1}};
  const opt=inspectCombatComposition(personal,'elder','player',composition);assert.ok(opt.ready,JSON.stringify(opt));
  const before=personal.martial.elder.vital;
  const out=resolve(personal,{requestId:'personal-'+application,campaignId:personal.campaignId,expectedRevision:personal.revision,rulesVersion:personal.rulesVersion,actorId:'elder',intent:opt.intent,targetId:opt.targetId,inputs:opt.inputs},'player');
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));validate(out.state);
  assert.equal(out.result.techniqueUse.technique,technique);assert.ok(out.state.martial.elder.vital<before);
  assert.equal(out.state.targets[opt.targetId].combat.reach,10);
 }
 // Compare exact same release, same RNG and same victim, changing only
 // paid intensity. The projected application must not acquire contact
 // force merely because a target is nearby.
 const projection=structuredClone(personal);
 projection.actors.elder.combatCoordinates={location:'yard',x:5,y:0};
 const releases=[];
 // Peers must compare their own earned movement control, not give one
 // side an unopposed supernatural evasion bonus against a mastered release.
 const {nativeEvasion}=await import('./native-combat-delivery.mjs');
 const peerEvasion=nativeEvasion(projection,'rival','kinetic','martial');
 assert.ok(peerEvasion>0);
 assert.equal(nativeEvasion(projection,'elder','kinetic','martial'),peerEvasion);
 for(const investment of [1,2,4]){
  const composition={martialStrike:{technique:'mc-manifestation',application:'manifestation',opponent:'rival',tempo:'committed',investment}};
  const opt=inspectCombatComposition(projection,'elder','player',composition);assert.ok(opt.ready,JSON.stringify(opt));
  const q={requestId:'intensity-'+investment,campaignId:projection.campaignId,expectedRevision:projection.revision,rulesVersion:projection.rulesVersion,actorId:'elder',intent:opt.intent,targetId:opt.targetId,inputs:opt.inputs};
  const out=resolve(projection,q,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));validate(out.state);
  const r=out.result;
  assert.equal(r.techniqueUse.vitalDelta,-foundation.martialTechniques['mc-manifestation'].vitalCost*investment);
  assert.equal(r.combat.execution.investment,investment);
  releases.push({investment,output:r.combat.offense.potentialDamage,damage:r.combat.damage,hit:r.combat.hit,dc:r.dc,total:r.total,vital:-r.techniqueUse.vitalDelta});
  assert.deepEqual(resolve(out.state,q,'player'),{state:out.state,result:r});
 }
 assert.ok(releases[0].output<releases[1].output&&releases[1].output<releases[2].output);
 assert.ok(releases[2].output>intrinsicDurability(projection,'rival').kinetic);
 ctx.diagnostic(JSON.stringify({projection:'manifestation-intensity',releases}));
 // The same earned arts can intercept kinetic force, but cannot become
 // magical wards or appear before their own attainment. An actual
 // concentrated incoming release exposes a separately paid response.
 {
  const guard={martialCounter:{technique:'mc-intent',against:'kinetic',investment:2}};
  const opt=inspectCombatComposition(personal,'elder','player',guard);assert.ok(opt.ready,JSON.stringify(opt));assert.equal(opt.seconds,1);
  const q={requestId:'native-interception',campaignId:personal.campaignId,expectedRevision:personal.revision,rulesVersion:personal.rulesVersion,actorId:'elder',intent:opt.intent,targetId:opt.targetId,inputs:opt.inputs};
  const prepared=resolve(personal,q,'player');assert.equal(prepared.result.status,'committed',JSON.stringify(prepared.result));validate(prepared.state);
  assert.equal(prepared.result.techniqueUse.vitalDelta,-24);assert.equal(prepared.result.combat.counter.system,'martial');assert.ok(prepared.result.combat.counter.capacity>1000);
  assert.equal(inspectCombatComposition(personal,'elder','player',{martialCounter:{technique:'mc-intent',against:'magical'}}).ready,false);
  const duel=structuredClone(personal);duel.actors.elder.attribute=140;
  duel.actors.rival.agency.personality={ambition:30,diligence:80,caution:95,compassion:20,sociability:30};
  const composition={martialStrike:{technique:'mc-manifestation',application:'manifestation',opponent:'rival',tempo:'committed',investment:4}};
  const attack=inspectCombatComposition(duel,'elder','player',composition);assert.ok(attack.ready);
  const request={...q,requestId:'contested-manifestation',targetId:attack.targetId,inputs:attack.inputs};
  const {resolveEncounter}=await import('./engine.mjs');
  const result=resolveEncounter(duel,request,'player');assert.equal(result.result.status,'committed',JSON.stringify(result.result));validate(result.state);
  assert.equal(result.result.combat.exchange.reaction.kind,'guard');assert.equal(result.result.combat.exchange.reaction.mode,'counter');
  assert.equal(result.result.combat.hit,true);assert.ok(result.result.combat.counter.absorbed>0);
  assert.ok(result.state.martial.rival.vital<duel.martial.rival.vital);assert.equal(result.state.martial.elder.vital,duel.martial.elder.vital-64);
  assert.equal(result.state.time,duel.time+attack.seconds);assert.equal(result.state.revision,duel.revision+2);
  assert.deepEqual(resolveEncounter(result.state,request,'player'),{state:result.state,result:result.result});
  const quiet=resolve(duel,request,'player');assert.equal(quiet.result.status,'committed');assert.ok(result.result.combat.damage<quiet.result.combat.damage);
  ctx.diagnostic(JSON.stringify({interception:'manifestation',unguarded:quiet.result.combat.damage,guarded:result.result.combat.damage,absorbed:result.result.combat.counter.absorbed,defenderVital:duel.martial.rival.vital-result.state.martial.rival.vital}));
  // A previously committed manifestation establishes genuine exertion
  // recovery. During it a limited interception is possible, but a fresh
  // offensive release or maximum-power counter cannot bypass recovery.
  const recovering=quiet.state,deadline=recovering.actors.elder.combatRecovery.until;
  assert.ok(deadline>recovering.time);
  assert.equal(inspectCombatComposition(recovering,'elder','player',composition).reason,'combat-recovering');
  assert.equal(inspectCombatComposition(recovering,'elder','player',{martialCounter:{technique:'mc-intent',against:'kinetic',investment:4}}).reason,'combat-recovering');
  const limited=inspectCombatComposition(recovering,'elder','player',guard);assert.ok(limited.ready,JSON.stringify(limited));
  const defensive=resolve(recovering,{...q,requestId:'exertion-interception',expectedRevision:recovering.revision,targetId:limited.targetId,inputs:limited.inputs},'player');
  assert.equal(defensive.result.status,'committed',JSON.stringify(defensive.result));validate(defensive.state);
  assert.equal(defensive.result.techniqueUse.vitalDelta,-24);
  assert.equal(defensive.state.actors.elder.combatRecovery.until,deadline);
  assert.equal(defensive.state.time,recovering.time+1);
  assert.equal(inspectCombatComposition(defensive.state,'elder','player',composition).reason,'combat-recovering');
  // Damage-induced stagger is not voluntary exertion. Use a genuine
  // heavy hit against a fresh comparable practitioner to obtain it.
  const heavy={martialStrike:{technique:'mc-manifestation',application:'manifestation',opponent:'rival',tempo:'heavy',investment:4}};
  const heavyOpt=inspectCombatComposition(duel,'elder','player',heavy);assert.ok(heavyOpt.ready);
  const struck=resolve(duel,{...q,requestId:'heavy-contact',targetId:heavyOpt.targetId,inputs:heavyOpt.inputs},'player');
  assert.equal(struck.result.status,'committed');assert.equal(struck.result.combat.staggered,true);
  const victim=structuredClone(struck.state);delete victim.actors.rival.agency;victim.actors.rival.controller='player';
  assert.equal(inspectCombatComposition(victim,'rival','player',guard).reason,'combat-recovering');
 }

 const impact={onSuccess:{damage:100000,damageKind:'kinetic'}};
 const golden=foundation.martialLaws[law].mc01.embodiment.golden.resistance;
 const reserve=n.martial.elder.vital;
 for(let i=0;i<3;i++){
  const effect=bodyProtection(n,'elder',{combatImpact:true},impact,true);
  assert.equal(effect.absorbed,golden*8*64);assert.equal(effect.plan.onSuccess.damage,100000-golden*8*64);
 }
 assert.equal(n.martial.elder.vital,reserve);
 assert.equal(bodyProtection(n,'elder',{},impact,true).absorbed,golden);
 const snapshot=id=>({hp:n.actors[id].living.health.hp,maxHp:n.actors[id].living.health.maxHp,stamina:n.actors[id].living.health.stamina,vital:n.martial[id].vital,vitalCapacity:martialCapacity(n,id),force:embodiedCapability(n,id).force,resistance:intrinsicDurability(n,id).kinetic,golden:bodyProtection(n,id,{combatImpact:true},impact,true).absorbed,surrender:n.actors[id].combatSurrender});
 const opening=Object.fromEntries(['elder','rival'].map(id=>[id,snapshot(id)])),start=n.time,deadline=start+300,actions={},applications={};
 let turns=0,contacts=0,overlaps=0,absorbed=0,delivered=0,peak=0;const intensities={};
 const ended=()=>['elder','rival'].find(id=>!n.actors[id].living.health.hp||n.actors[id].combatSurrender||n.actors[id].location!=='yard');
 for(let i=0;i<600&&n.time<deadline&&!ended();i++){
  const before=n,turn=resolveScheduledNpcTurn(n,'world',{focusActor:'a',completeBy:deadline});
  if(!turn){const wait=resolve(n,{requestId:'iron-observe-'+n.revision,campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,actorId:'a',intent:'wait',targetId:'wait-1'},'player');assert.equal(wait.result.status,'committed',JSON.stringify(wait.result));n=wait.state;continue;}
  assert.equal(turn.result.status,'committed',JSON.stringify(turn.result));n=turn.state;validate(n);turns++;assert.ok(n.time>before.time&&n.time<=deadline);
  const r=turn.result,t=n.targets[r.npcAction.targetId],key=r.cultivation?.kind??r.combat?.kind??r.npcAction.intent;
  actions[key]=(actions[key]??0)+1;
  if(t.martialUse){const app=t.martialUse.application;applications[app]=(applications[app]??0)+1;}
  if(r.combat?.kind==='strike'){
   const f=r.combat.execution?.investment??1;intensities[f]=(intensities[f]??0)+1;
   peak=Math.max(peak,r.combat.offense?.potentialDamage??0);
   if(r.combat.hit){contacts++;absorbed+=r.combat.impact?.nativeAbsorbed??0;delivered+=r.combat.damage;}
  }
  if(r.combat?.exchange||r.nativeExchange)overlaps++;
 }
 assert.ok(turns>0&&contacts>0);assert.ok(ended()||n.time===deadline);assert.deepEqual(n.actors.a.living,s.actors.a.living);
 ctx.diagnostic(JSON.stringify({encounter:'iron-pass',elapsed:n.time-start,endpoint:ended()??'time-limit',turns,contacts,overlaps,absorbed,delivered,peak,intensities,actions,applications,opening,final:Object.fromEntries(['elder','rival'].map(id=>[id,snapshot(id)]))}));
});


test('a newly authored ancient Supreme Divinity has real historical native structures and independent evidence without current consent',async()=>{
 const {candidateGodhoodLaw,withMiddleGodhood,withAdvancedGodhood,withApexGodhood,withGodhoodIdentity,withGodhoodRefinement,divineRanks}=await import('./godhood.mjs');
 const s=setup(true),b=person(),rival=historyPeer(b,'rival','divine'),custodian=historyPeer(b,'custodian','divine');b.actors.elder.living.origin='divine';b.lifecycles.elder.ageSeconds=4000*YEAR;
 const law='ancient-firmament',d=(id,loc)=>{b.entities[id]={kind:'site',name:id,summary:'An independently recognised historical domain.',links:[]};b.facts['fact-'+id]={entityId:id,text:'Historical recognition of '+id,kind:'fact',discovery:'narrative'};custodian.knowledge.push('fact-'+id);return {law,location:loc,fact:'fact-'+id,concept:'memory',custodian:'custodian'};};
 b.divineDomains={primary:d('primary','yard'),satellite:d('satellite','old-archive'),rivalDomain:d('rivalDomain','quiet-isle')};b.actors.elder.knowledge.push('fact-primary','fact-satellite');rival.knowledge.push('fact-rivalDomain');
 b.divinities={elder:{origin:'traditional'},rival:{origin:'traditional'},custodian:{origin:'traditional'}};
 b.divineFirmamentLaws={[law]:withGodhoodRefinement(withGodhoodIdentity(withApexGodhood(withAdvancedGodhood(withMiddleGodhood(candidateGodhoodLaw())))))};
 b.divineFirmamentEnroll=Object.fromEntries(['elder','rival'].map(id=>[id,{law,talent:{group:'divine',disciplines:['godhood'],profile:'A'},focus:'legacy'}]));
 const source=(id,loc)=>{b.entities[id]={kind:'site',name:id,summary:'A finite historical essence well.',links:[]};b.facts['fact-'+id]={entityId:id,text:'An established finite source',kind:'fact',discovery:'narrative'};return {law,location:loc,fact:'fact-'+id,capacity:1000000000};};b.divineEssenceSources={first:source('first','yard'),second:source('second','old-archive')};
 const use=(actor,domain,mode,location)=>({location,progress:0,context:{actorId:actor,description:'Historical application recorded in the biography.',dc:1,cost:1,seconds:30,uses:1,requiresKnowledge:[],successFacts:[]},godhoodUse:{law,domain,mode}});
 const proof=(location,kind,extra)=>({location,progress:0,godhood:{law,kind,seconds:30,dc:1,...extra}});
 b.targets={elderAuthority:use('elder','primary','authority','yard'),rivalAuthority:use('rival','rivalDomain','authority','quiet-isle'),opposition:proof('yard','oppose-manifestation',{subject:'primary',rival:'rival'}),personalLaw:use('elder','satellite','personal-law','old-archive'),restore:proof('yard','restore-essence-source',{subject:'primary',source:'first',amount:100}),reciprocity:proof('yard','deliver-accord',{subject:'primary',recipient:'rival',destination:'rivalDomain',amount:100}),sovereignty:proof('yard','integrate-sovereignty',{subject:'primary',primary:'first',satellite:'second',amount:100})};
 const choice={rank:16,deu:500,domain:'primary',reservoir:20,authorityMission:'elderAuthority',oppositionMission:'opposition',satellite:'satellite',network:30,personalLawMission:'personalLaw',continuity:40,restorationMission:'restore',reciprocityMission:'reciprocity',sovereigntyMission:'sovereignty'};
 b.historicalAttainment={elder:{fact:'fact-elder',native:{godhood:choice}},rival:{fact:'fact-rival',native:{godhood:{rank:7,domain:'rivalDomain',authorityMission:'rivalAuthority'}}}};
 const o=author(s,b);assert.equal(o.result.status,'committed',JSON.stringify(o.result));const n=o.state,m=n.divineFirmaments.elder;validate(n);assert.deepEqual(m.proofs,divineRanks);assert.equal(m.open.length,1179);assert.equal(m.satellite,'satellite');assert.equal(m.reservoir.balance,20);assert.equal(m.network.balance,30);assert.equal(m.continuity.balance,40);assert.equal(m.manifestation.remaining,0);assert.equal(m.delegation,undefined);assert.equal(m.kingdom.grant,undefined);assert.equal(m.accord,undefined);assert.equal(n.divinities.elder.dp,0);assert.equal(n.divineEssenceSources.first.remaining,b.divineEssenceSources.first.capacity);assert.equal(n.time,s.time);assert.deepEqual(n.actors.a,s.actors.a);
 for(const edit of [x=>{delete x.historicalAttainment.elder.native.godhood.authorityMission;},x=>{x.historicalAttainment.elder.native.godhood.satellite='primary';},x=>{x.historicalAttainment.rival.native.godhood.rank=6;},x=>{x.targets.reciprocity.godhood.recipient='elder';},x=>{x.historicalAttainment.elder.native.godhood.continuity=Number.MAX_SAFE_INTEGER;},x=>{x.historicalAttainment.elder.native.godhood={proofs:divineRanks,domain:'primary'};}]){const bad=structuredClone(b);edit(bad);const r=author(s,bad);assert.equal(r.result.status,'rejected',JSON.stringify(r.result));assert.equal(r.state,s);}
});


test('historical primordial Genesis proof preserves independent scopes without claiming or changing them, then restores a sanctuary through paid live actions',async()=>{
 const {candidateTransmutationLaw}=await import('./transmutation.mjs'),{damageHabitatCapacity}=await import('./world-scope.mjs'),s=setup(),b=person(),peer=historyPeer(b,'peer');
 const law=candidateTransmutationLaw('fruit','biomass');Object.assign(law,{maxStage:17,infrastructure:true,charge:200,metabolic:100,strain:100});
 const define=(id,kind,extra={})=>{b.entities[id]={kind,name:id,summary:'A registered historical place or species.',links:[]};b.facts['fact-'+id]={entityId:id,text:'Earlier history of '+id,kind:'fact',discovery:'narrative'};b.actors.elder.knowledge.push('fact-'+id);return {fact:'fact-'+id,...extra};};
 b.worldScopes={realm:{kind:'realm',...define('realm','realm',{resistance:1})},world:{kind:'world',...define('world','world',{parent:'realm',resistance:1})},other:{kind:'world',...define('other','world',{parent:'realm',resistance:1})},region:{kind:'region',...define('region','region',{parent:'world',locations:['yard'],resistance:1})},annex:{kind:'region',...define('annex','region',{parent:'other',locations:['old-archive'],resistance:1})}};
 b.wildSpecies={oldplant:define('oldplant','species',{family:'plant'}),newplant:define('newplant','species',{family:'plant'})};b.biospheres={region:{capacity:100,populations:{oldplant:20}},annex:{capacity:100,populations:{oldplant:10}}};
 const grove=define('grove','site');b.entities.grove.links=[{kind:'actor',id:'elder'}];peer.knowledge.push(grove.fact);
 b.items={fruit:{name:'Fruit',kind:'food'},biomass:{name:'Substrate',kind:'material'}};b.stocks={grove:{},elder:{}};
 b.transmutationLaws={ge:law};b.transmutationEnroll=Object.fromEntries(['elder','peer'].map(id=>[id,{law:'ge',talent:{group:'genesis',disciplines:['transmutation'],profile:'C'}}]));
 b.genesisSites={grove:{owner:'elder',law:'ge',location:'yard',fact:grove.fact,output:'fruit'}};
 const target=(kind,subject,extra={})=>({location:'yard',progress:0,transmutation:{law:'ge',kind,subject,seconds:12,dc:1,...extra}});
 b.targets={species:target('reconstruct-species','region',{from:'oldplant',to:'newplant'}),dominion:target('assert-life-dominion','region'),formation:target('form-biosphere','world',{species:'newplant'}),primordial:target('unify-primordial','realm',{species:'newplant'}),sanctuary:target('form-genesis-sanctuary','grove'),restore:target('restore-sanctuary-life','grove',{species:'newplant'})};
 const choice={stage:17,organ:'bone',modifications:['bone','muscle'],integrated:['bone','muscle'],adaptationProof:'kinetic',refinement:'resilience',gcu:100,metabolic:100,legacy:{fact:grove.fact,partner:'peer',site:'grove',cycles:1,stock:0,apex:{speciesMission:'species',dominionMission:'dominion',genesisMission:'formation',primordialMission:'primordial'}}};
 b.historicalAttainment={elder:{fact:'fact-elder',native:{transmutation:choice},stock:{biomass:32}},peer:{fact:'fact-peer',native:{transmutation:{stage:1}}}};
 const o=author(s,b);assert.equal(o.result.status,'committed',JSON.stringify(o.result));let n=o.state;const m=n.transmutation.elder;assert.equal(m.proofs.length,17);assert.equal(m.open.length,602);assert.equal(m.primordialProof,'realm');assert.equal(m.genesisProof,'world');assert.equal(m.dominionProof,'region');assert.equal(m.speciesProof,'region');assert.deepEqual(n.biospheres,b.biospheres);assert.equal(Object.keys(n.lifeDominions??{}).length,0);assert.equal(Object.keys(n.genesisSanctuaries??{}).length,0);assert.equal(m.bond,undefined);validate(n);
 for(const edit of [x=>{x.historicalAttainment.elder.native.transmutation.legacy.apex.genesisMission='dominion';},x=>{x.actors.elder.knowledge=x.actors.elder.knowledge.filter(f=>f!=='fact-newplant');},x=>{x.historicalAttainment.elder.native.transmutation.legacy.apex.primordialMission='formation';}]){const bad=structuredClone(b);edit(bad);const r=author(s,bad);assert.equal(r.result.status,'rejected',JSON.stringify(r.result));assert.equal(r.state,s);}
 damageHabitatCapacity(n,'region',60);assert.equal(n.biospheres.region.capacity,40);
 const turn=(targetId,requestId)=>{const a=n.actors.elder;a.agency.goals=[{id:'restoration',targetId,intent:'cultivate-transmutation',motive:'duty',priority:100,repeat:false,done:false}];a.agency.routine.nextAt=n.time;const r=resolve(n,{requestId,campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,actorId:'elder',intent:'npc-turn',targetId:'elder'},'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true,JSON.stringify(r.result));n=r.state;};
 turn('sanctuary','historical-form-sanctuary');assert.equal(n.genesisSanctuaries.grove.region,'region');assert.equal(n.goods.stocks.elder.biomass,12);
 turn('restore','historical-restore-ecology');assert.equal(n.biospheres.region.capacity,50);assert.equal(n.biospheres.region.populations.newplant,10);assert.equal(n.goods.stocks.elder.biomass,undefined);assert.equal(n.biospheres.annex.capacity,100);assert.equal(n.lifeDominions?.realm,undefined);validate(n);
});
