import {test} from 'node:test';
import assert from 'node:assert/strict';
import {candidateTransmutationLaw,genesisStages,genesisAxes,registerTransmutation,validateTransmutation,validateTransmutationTarget,prepareTransmutation,applyTransmutation,transmutationView} from './transmutation.mjs';
import {validateGoods} from './goods.mjs';
import {validConvergence,nativeCreationReady} from './creation-convergence.mjs';
function setup(profile='F'){
 const s={time:0,rng:1234,actors:{a:{location:'garden',mana:10000,knowledge:[],living:{health:{hp:60,maxHp:100,injuries:[{id:'wound-heart',site:'heart',description:'Damaged heart',blocks:['exertion']},{id:'wound-arm',site:'arm',description:'Cut'}]}}}},targets:{},goods:{items:{fruit:{name:'Nutrient fruit',kind:'food'},biomass:{name:'Living substrate',kind:'material'}},recipes:{},stocks:{a:{fruit:1000,biomass:100}}}};
 registerTransmutation(s,{transmutationLaws:{lt:candidateTransmutationLaw('fruit','biomass')},transmutationEnroll:{a:{law:'lt',talent:{group:'life',disciplines:['transmutation'],profile}}}});validateTransmutation(s);validateGoods(s);return s;
}
const t=(kind,extra={})=>({location:'garden',progress:0,transmutation:{law:'lt',kind,seconds:8,dc:1,...extra}});
const use=application=>({location:'garden',progress:0,context:{actorId:'a',seconds:2,cost:1,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},transmutationUse:{law:'lt',application}});
const m=s=>s.transmutation.a,l=s=>s.transmutationLaws.lt,v=s=>transmutationView(s,'a').transmutation,q={actorId:'a'},plan=(s,t)=>prepareTransmutation(s,q,t);
function act(s,t,success=true){validateTransmutationTarget(s,t);const p=plan(s,t);assert.equal(p.reason,undefined,JSON.stringify({target:t,p}));assert.ok(s.actors.a.mana>=p.action.cost);s.actors.a.mana-=p.action.cost;s.time+=p.action.seconds;const r=applyTransmutation(s,q,p,success);validateTransmutation(s);validateGoods(s);return r;}
function refill(s){
 while(m(s).strain){if(m(s).metabolic<4)act(s,t('nourish',{amount:4}));act(s,t('regulate',{amount:Math.min(4,Math.ceil(m(s).strain/3))}));}
 while(m(s).gcu<v(s).charge.capacity){if(m(s).metabolic<4)act(s,t('nourish',{amount:4}));act(s,t('generate-charge',{amount:4}));}
 while(m(s).metabolic<l(s).metabolic)act(s,t('nourish',{amount:4}));
 if(m(s).strain){act(s,t('regulate',{amount:1}));}
}
function open(s,k){if(!m(s).open.includes(k)){refill(s);act(s,t('open-position',{subject:k}));}}
function axis(s,a,n=4,deep=false){open(s,a+'-axis');for(let j=1;j<=n;j++)open(s,a+'-channel-'+j);if(deep){for(let j=1;j<=n;j++)open(s,a+'-node-'+j);for(let j=1;j<=n;j++)open(s,a+'-locus-'+j);}}
function learn(s,k){refill(s);act(s,t('study',{subject:k,effort:6}));}
function ready2(s){act(s,use('perceive'));axis(s,'cellular',2);axis(s,'metabolic',2);learn(s,'vital');refill(s);return s;}
function ready3(s){act(s,t('attune'));axis(s,'cellular',4);for(let j=1;j<=4;j++)open(s,'cellular-node-'+j);learn(s,'cellular');refill(s);return s;}
function ready4(s){act(s,use('cellular'));axis(s,'regenerative',4,true);learn(s,'tissue');refill(s);return s;}
function ready5(s){act(s,t('reconstruct-tissue',{amount:2}));axis(s,'circulatory',4,true);learn(s,'organ');refill(s);return s;}
function reach(s,n){if(n===1){act(s,use('perceive'));return s;}ready2(s);if(n===2){act(s,t('attune'));return s;}ready3(s);if(n===3){act(s,use('cellular'));return s;}ready4(s);if(n===4){act(s,t('reconstruct-tissue',{amount:2}));return s;}ready5(s);act(s,t('restore-organ',{subject:'wound-heart',organ:'heart'}));return s;}
test('reconstructed 17-stage ladder and 602-position candidate matrix preserved',()=>{const s=setup();assert.equal(genesisStages.length,17);assert.equal(genesisStages[0],'Biological Perception');assert.equal(genesisStages[16],'Primordial Life Architecture');assert.equal(genesisAxes.length,12);assert.equal(Object.keys(l(s).positions).length,602);assert.equal(v(s).stage.implementedThrough,5);delete l(s).positions['sanctuary-seed'];assert.throws(()=>validateTransmutation(s),/invalid Genesis law/);});
test('potential reuses existing shared group, hidden until assessment, cannot overwrite',()=>{const s=setup('B');assert.equal(v(s).potential,undefined);act(s,t('assess'));assert.equal(v(s).potential,'B');s.actors.b={location:'garden',mana:10,living:{health:{hp:10,maxHp:10,injuries:[]},development:{ancestry:{lineages:[]},constitutions:[],potential:[{group:'shared',disciplines:['transmutation','martial'],profile:'A'}]}}};registerTransmutation(s,{transmutationEnroll:{b:{law:'lt'}}});assert.equal(s.actors.b.living.development.potential.length,1);validateTransmutation(s);assert.throws(()=>registerTransmutation(s,{transmutationEnroll:{b:{law:'lt',talent:{group:'other',disciplines:['transmutation'],profile:'SS'}}}}),/enrollment/);});
test('biological perception requires successful context, grants core but no free charge or nutrition',()=>{const s=setup();assert.equal(plan(s,t('nourish',{amount:1})).reason,'genesis-capability');act(s,use('perceive'),false);assert.equal(v(s).stage.number,0);act(s,use('perceive'));assert.equal(v(s).stage.number,1);assert.deepEqual(m(s).open,['genesis-core']);assert.equal(m(s).gcu,0);assert.equal(m(s).metabolic,0);assert.equal(s.actors.a.mana,9996);});
test('nutrition consumes real goods even on failure; charge production requires metabolic reserve and mana',()=>{const s=reach(setup(),1);assert.equal(plan(s,t('generate-charge',{amount:1})).reason,'metabolic-reserve');act(s,t('nourish',{amount:2}),false);assert.equal(s.goods.stocks.a.fruit,998);assert.equal(m(s).metabolic,0);act(s,t('nourish',{amount:2}));assert.equal(m(s).metabolic,8);const mana=s.actors.a.mana;act(s,t('generate-charge',{amount:2}),false);assert.equal(m(s).gcu,0);assert.equal(m(s).metabolic,6);assert.equal(s.actors.a.mana,mana-2);act(s,t('generate-charge',{amount:2}));assert.equal(m(s).gcu,8);assert.equal(m(s).metabolic,4);assert.equal(m(s).strain,2);});
test('optional VU conversion debits existing awake Martial owner, no second vital pool',()=>{const s=reach(setup(),1);assert.equal(plan(s,t('convert-vital',{amount:3})).reason,'vital-force');s.martial={a:{awake:true,vital:8}};act(s,t('convert-vital',{amount:3}),false);assert.equal(s.martial.a.vital,5);assert.equal(m(s).gcu,0);act(s,t('convert-vital',{amount:3}));assert.equal(s.martial.a.vital,2);assert.equal(m(s).gcu,6);assert.equal(m(s).vital,undefined);assert.equal(plan(s,t('convert-vital',{amount:3})).reason,'vital-force');});
test('matrix opening depends on anatomy and real charge; aptitude does not bypass proof',()=>{const s=reach(setup('SS'),1);assert.equal(plan(s,t('open-position',{subject:'cellular-channel-1'})).reason,'genesis-capability');assert.equal(plan(s,t('open-position',{subject:'cellular-axis'})).reason,'genesis-charge');refill(s);act(s,t('study',{subject:'vital',effort:1}));assert.equal(m(s).study.vital,6);assert.equal(plan(s,t('attune')).reason,'genesis-capability');assert.equal(plan(s,t('open-position',{subject:'cellular-node-1'})).reason,'genesis-capability');});
test('regulation spends metabolic reserve and mana, charge and nutrition capped',()=>{const s=reach(setup(),1);refill(s);m(s).strain=l(s).strain;assert.equal(plan(s,t('generate-charge',{amount:1})).reason,'genesis-capability');m(s).gcu=0;assert.equal(plan(s,t('generate-charge',{amount:1})).reason,'regulatory-strain');act(s,t('regulate',{amount:4}),false);assert.equal(m(s).strain,30);assert.equal(m(s).metabolic,19);act(s,t('regulate',{amount:4}));assert.equal(m(s).strain,18);assert.equal(m(s).metabolic,15);refill(s);assert.equal(m(s).gcu,v(s).charge.capacity);assert.ok(m(s).metabolic<=l(s).metabolic);});
test('tissue reconstruction heals actual shared HP, spends real biomass on failure and preserves injury',()=>{const s=ready4(ready3(ready2(setup()))),h=s.actors.a.living.health,x=t('reconstruct-tissue',{amount:2});const before=m(s).gcu;act(s,x,false);assert.equal(h.hp,60);assert.equal(s.goods.stocks.a.biomass,98);assert.equal(m(s).gcu,before-6);assert.equal(v(s).stage.number,3);refill(s);act(s,x);assert.equal(h.hp,70);assert.equal(h.maxHp,100);assert.equal(h.injuries.length,2);assert.equal(v(s).stage.number,4);h.hp=99;refill(s);act(s,x);assert.equal(h.hp,100);assert.equal(plan(s,x).reason,'genesis-capability');});
test('organ restoration needs actual matching self injury and axis; failed restoration does not remove injury',()=>{const s=ready5(ready4(ready3(ready2(setup())))),h=s.actors.a.living.health,x=t('restore-organ',{subject:'wound-heart',organ:'heart'});assert.equal(plan(s,t('restore-organ',{subject:'wound-arm',organ:'heart'})).reason,'genesis-capability');assert.equal(plan(s,t('restore-organ',{subject:'wound-heart',organ:'lung'})).reason,'genesis-capability');const before=s.goods.stocks.a.biomass;act(s,x,false);assert.equal(h.injuries.length,2);assert.equal(s.goods.stocks.a.biomass,before-3);refill(s);act(s,x);assert.equal(h.injuries.length,1);assert.equal(h.injuries[0].id,'wound-arm');assert.equal(h.hp,70);assert.equal(v(s).stage.number,5);assert.equal(plan(s,x).reason,'genesis-capability');});
test('contextual and native target shapes reject other power systems, forged recovery and other patients',()=>{const s=setup();for(const x of [{...use('perceive'),arcaneUse:{}},{...use('perceive'),physical:{}},{...t('restore-organ',{subject:'wound-heart',organ:'heart'}),healthCare:{}},t('reconstruct-tissue',{amount:2,heal:100}),t('restore-organ',{subject:'wound-heart',organ:'heart',patient:'b'})])assert.throws(()=>validateTransmutationTarget(s,x),/invalid transmutation/);s.actors.a.location='remote';assert.equal(plan(s,use('perceive')).reason,'genesis-capability');s.actors.a.location='garden';s.actors.a.living.health.hp=0;assert.equal(plan(s,use('perceive')).reason,'genesis-capability');});
test('full five-stage trajectory from enrollment and actual injured health state; no seeded anatomy or rank',()=>{const s=reach(setup(),5);assert.deepEqual(m(s).proofs,['perception','attunement','cellular','tissue','organ']);assert.equal(v(s).stage.next,'Organ Modification');assert.equal(s.actors.a.living.health.hp,70);assert.equal(s.goods.stocks.a.biomass,95);validateTransmutation(s);});
test('state validation rejects fabricated proofs, structural dependencies and excess native reserves',()=>{const s=reach(setup(),1);m(s).proofs.push('attunement');assert.throws(()=>validateTransmutation(s),/invalid Genesis actor/);m(s).proofs.pop();m(s).open.push('cellular-channel-1');assert.throws(()=>validateTransmutation(s),/invalid Genesis actor/);m(s).open.pop();m(s).gcu=999;assert.throws(()=>validateTransmutation(s),/invalid Genesis actor/);});

test('public organ restoration selects a real matching self injury without naming a future wound',()=>{
 const s=ready5(ready4(ready3(ready2(setup())))),h=s.actors.a.living.health,x=t('restore-organ',{organ:'heart'});
 validateTransmutationTarget(s,x);
 const another={id:'wound-heart-second',site:'heart',description:'Second actual heart injury'};h.injuries.push(another);
 const p=plan(s,x);assert.equal(p.injury,'wound-heart');assert.equal(p.proof,'organ');
 assert.equal(plan(s,t('restore-organ',{organ:'lung'})).reason,'genesis-capability');
 assert.equal(plan(s,t('restore-organ',{organ:'heart',subject:'unrelated'})).reason,'genesis-capability');
 const stock=s.goods.stocks.a.biomass;act(s,x,false);assert.equal(h.injuries.length,3);assert.equal(s.goods.stocks.a.biomass,stock-3);
 refill(s);const r=act(s,x);assert.equal(r.restoredInjury,'wound-heart');assert.equal(r.proof,'organ');assert.ok(h.injuries.some(i=>i.id===another.id));assert.ok(h.injuries.some(i=>i.id==='wound-arm'));
 refill(s);assert.equal(act(s,x).restoredInjury,another.id);assert.equal(plan(s,x).reason,'genesis-capability');
 assert.deepEqual(h.injuries.map(i=>i.id),['wound-arm']);assert.equal(m(s).proofs.length,5);
});

test('original Genesis cellular coupling requires attained anatomy, actual nutrition and charge, and paid demonstration before reuse',async()=>{
 const {currentFixture,resolve,validate}=await import('./engine.mjs');
 const {withGenesisRefinement}=await import('./transmutation-refinement.mjs');
 const {withGenesisIdentity}=await import('./transmutation-identity.mjs');
 const {withIntermediateTransmutation}=await import('./transmutation-middle.mjs');
 const {withAdvancedTransmutation}=await import('./transmutation-advanced.mjs');
 const {withApexTransmutation}=await import('./transmutation-apex.mjs');
 const {emptyWorld}=await import('./world-registry.mjs');
 const {ordinaryHuman}=await import('./living-actor.mjs');
 const {inspectGenesisDesign,inspectGenesisApplication,inspectGenesisLearning,inspectShareFormula,inspectOfferedFormulas,inspectComposition}=await import('./gameplay.mjs');
 let s=currentFixture('personal-genesis');s.world=emptyWorld('gm');s.actors.a.location='garden';s.actors.a.living=ordinaryHuman('Life artisan');Object.assign(s.actors.a.living.health,{stamina:100,maxStamina:100});s.actors.a.attribute=100;
 // Opening disposable inventory only; all native reserves, anatomy and
 // capability are acquired through the ordinary resolver.
 s.goods=setup().goods;
 const request=(intent,targetId,inputs,actorId='a')=>({requestId:'genesis-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId,intent,targetId,...(inputs?{inputs}:{})});
 let actorId='a';const current=()=>s.transmutation[actorId];
 const action=(id,intent='cultivate-transmutation',inputs)=>{const o=resolve(s,request(intent,id,inputs,actorId),'player');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true);s=o.state;validate(s);return o.result;};
 const targets={attune:t('attune'),nourish:t('nourish',{amount:4}),charge:t('generate-charge',{amount:4}),regulate:t('regulate',{amount:1}),vital:t('study',{subject:'vital',effort:6}),cellularStudy:t('study',{subject:'cellular',effort:6}),rest:{location:'garden',progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}}};
 for(const axis of ['cellular','metabolic']){targets[axis+'-axis']=t('open-position',{subject:axis+'-axis'});for(let i=1;i<=4;i++)targets[axis+'-channel-'+i]=t('open-position',{subject:axis+'-channel-'+i});}
 for(let i=1;i<=4;i++)targets['cellular-node-'+i]=t('open-position',{subject:'cellular-node-'+i});
 for(const [id,application] of [['perceive','perceive'],['cellular','cellular'],['second','cellular']])targets[id]={...use(application),context:{...use(application).context,description:'Controlled biological observation '+id,successFacts:id==='second'?['fact-cells']:[]}};
 const registered=resolve(s,{requestId:'define-genesis',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{transmutationLaws:{lt:withGenesisRefinement(withGenesisIdentity(withApexTransmutation(withAdvancedTransmutation(withIntermediateTransmutation(candidateTransmutationLaw('fruit','biomass'))))))},transmutationEnroll:{a:{law:'lt',talent:{group:'life',disciplines:['transmutation'],profile:'F'},focus:'architecture'}},entities:{cells:{kind:'phenomenon',name:'Living cells',summary:'A local biological observation.',links:[]}},facts:{'fact-cells':{entityId:'cells',kind:'fact',discovery:'resolved',text:'The cellular manipulation has been resolved.'}},targets}},'gm');
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;
 const refill=()=>{if(s.actors[actorId].mana<20)action('rest','rest');if(current().metabolic<8)action('nourish');while(current().strain>=10){if(current().metabolic<4)action('nourish');action('regulate');}while(current().gcu<10){if(current().metabolic<8)action('nourish');action('charge');}if(current().metabolic<8)action('nourish');};
 const open=k=>{if(!current().open.includes(k)){refill();action(k);}};
 action('perceive','attempt');for(const axis of ['cellular','metabolic']){open(axis+'-axis');open(axis+'-channel-1');open(axis+'-channel-2');}refill();action('vital');refill();action('attune');
 {const {inspectGenesisMethod,inspectGenesisMethodApplication,view}=await import('./engine.mjs');open('cellular-node-1');refill();const early={name:'Pulse of the Living Constellation',template:'perceive',node:'cellular-node-1',channel:'metabolic-channel-1',personal:true},p=inspectGenesisMethod(s,'a','player',early);assert.ok(p.ready,JSON.stringify(p));const r=action(p.targetId,'attempt',p.inputs);assert.equal(r.transmutation.gcuDelta,-p.gcuCost);assert.equal(r.transmutation.metabolicDelta,-p.metabolicCost);assert.equal(current().proofs.length,2);assert.equal(view(s,'a','player').personalGenesisExpressions[0].stage,'Emerging');assert.equal(inspectGenesisMethod(s,'a','player',{...early,node:'cellular-node-12'}).ready,false);const o=resolve(s,{requestId:'define-vital-survey',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{targets:{'vital-survey':{...use('perceive'),context:{...use('perceive').context,description:'Read the pulse of an unusual living organism'}}}}},'gm');assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;refill();const application=inspectGenesisMethodApplication(s,'a','player','vital-survey',p.methodId);assert.ok(application.ready,JSON.stringify(application));action('vital-survey','attempt',application.inputs);assert.equal(view(s,'a','player').personalGenesisExpressions[0].practicalUses,1);assert.equal(current().proofs.length,2);}
 for(let i=1;i<=4;i++){open('cellular-channel-'+i);open('cellular-node-'+i);}refill();action('cellularStudy');
 const design={name:'Metabolic Cellular Coupling',template:'cellular',node:'cellular-node-1',channel:'metabolic-channel-1'},snap=()=>({text:JSON.stringify(s)}),inspect=x=>inspectGenesisDesign(snap(),s.campaignId,'player','a',x);
 assert.equal(inspect(design).ready,false);refill();action('cellular','attempt');assert.equal(m(s).proofs.length,3);refill();
 // A witnessed personal vital perception can branch into actual cellular
 // control after conventional cellular proof and separate native expenditure.
 {
  const base=s; s=structuredClone(base);
  const {inspectGenesisMethod,inspectGenesisMethodApplication,view}=await import('./engine.mjs');
  const parent=view(s,'a','player').personalGenesisExpressions[0].id;
  const child={name:'Living Constellation: Cellular Weave',template:'cellular',node:'cellular-node-1',channel:'metabolic-channel-1',personal:true,evolves:parent};
  assert.equal(inspectGenesisMethod(s,'a','player',{...child,evolves:'original-genesis-unknown'}).ready,false);
  assert.equal(inspectGenesisMethod(s,'a','player',{...child,template:'perceive'}).ready,false);
  const p=inspectGenesisMethod(s,'a','player',child);assert.ok(p.ready,JSON.stringify(p));const r=action(p.targetId,'attempt',p.inputs);assert.equal(r.transmutation.gcuDelta,-p.gcuCost);assert.equal(r.transmutation.metabolicDelta,-p.metabolicCost);
  const rec=view(s,'a','player').personalGenesisExpressions.find(x=>x.id===p.methodId);assert.equal(rec.stage,'Evolved');assert.equal(rec.evolvesFrom,parent);
  refill();const app=inspectGenesisMethodApplication(s,'a','player','second',p.methodId);assert.ok(app.ready,JSON.stringify(app));const used=action(app.targetId,'attempt',app.inputs);
  assert.equal(used.transmutation.gcuDelta,-app.gcuCost);assert.ok(s.actors.a.knowledge.includes('fact-cells'));assert.equal(current().proofs.length,3);validate(s);
  s=base;
 }
 // Reuse the earned opening for a real independent manufacturing attempt.
 {
  const b=structuredClone(s),register={requestId:'genesis-workshop',campaignId:b.campaignId,expectedRevision:b.revision,rulesVersion:b.rulesVersion,intent:'gm-register',inputs:{professions:{artisan:{skills:['working'],qualifications:[],levels:[{cp:0,title:'Artisan'}]}},accounts:['a'],items:{organic:{name:'Prepared plant fibre',kind:'material',material:{grade:2,rarity:'common',purity:90,condition:100,origin:'Garden',form:'fibre',properties:{flexibility:80},traits:[]}},tool:{name:'Fine fibre tool',kind:'tool'}},entities:{gardenStock:{kind:'site',name:'Garden supply',summary:'Finite plant material',links:[]}},stocks:{gardenStock:{organic:2}},recipes:{tool:{inputs:{organic:1},outputs:{tool:1},tools:{},failure:{},creation:{profession:'artisan',skills:['working'],properties:{flexibility:['organic']},challenge:30,native:[{system:'transmutation',subject:'lt',minimum:3,application:'cellular-control'}]}}},targets:{takeFibre:{location:'garden',progress:0,goods:{kind:'gather',vendor:'gardenStock',item:'organic',quantity:1,price:0,cost:0,seconds:2,dc:0,uses:2}},makeTool:{location:'garden',progress:0,goods:{kind:'craft',recipe:'tool',cost:2,seconds:10,dc:1,uses:2}}}}};
  const registered=resolve(b,register,'gm');assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));let n=registered.state;n.actors.a.career={artisan:{cp:0,skills:['working'],qualifications:[],reputation:0,mastery:{working:70}}};
  const take=resolve(n,{...request('gather','takeFibre'),requestId:'genesis-fibre',expectedRevision:n.revision},'player');assert.equal(take.result.success,true,JSON.stringify(take.result));n=take.state;
  const craft={...request('craft','makeTool'),requestId:'genesis-make-tool',expectedRevision:n.revision};
  const empty=structuredClone(n);empty.transmutation.a.gcu=0;assert.equal(resolve(empty,craft,'player').result.reason,'genesis-charge');
  const out=resolve(n,craft,'player');assert.equal(out.result.success,true,JSON.stringify(out.result));const x=out.result.inventory.creation;
  assert.equal(out.result.manaDelta,-2);assert.equal(out.result.elapsed,10);assert.equal(out.result.transmutation.gcuDelta,-5);assert.equal(out.result.transmutation.metabolicDelta,-1);assert.equal(out.result.transmutation.strainDelta,2);assert.equal(out.state.transmutation.a.proofs.length,3);
  assert.deepEqual(x.nativeWork,{receipt:craft.requestId,application:'cellular-control',gcu:5,metabolic:1,strain:2});assert.equal(out.state.goods.stocks.a.organic,undefined);assert.deepEqual(resolve(out.state,craft,'player').result,out.result);validate(out.state);
 }

 // Isolate a real earned stage-III opening without spending the main
 // invention trajectory's resources or granting another native proof.
 {
  const {embodiedCapability}=await import('./native-durability.mjs');
  const b=structuredClone(s);b.actors.a.mana=0;b.transmutation.a.gcu=0;b.transmutation.a.metabolic=0;
  b.actors.b={controller:'defender',location:'garden',mana:0,attribute:10,proficiency:0,knowledge:[],living:ordinaryHuman('Ordinary partner')};b.goods.stocks.b={};
  b.targets.partner={location:'garden',progress:0,context:{actorId:'a',description:'Known partner',dc:1,cost:1,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'b',damage:10,damageKind:'kinetic',repeatable:true}};
  validate(b);const force=embodiedCapability(b,'a').force;assert.equal(force,16);
  const attempt=cap=>{const p=inspectComposition({text:JSON.stringify(b)},b.campaignId,'player','a',{unarmed:{opponent:'b',tempo:'committed',forceCap:cap}});assert.ok(p.ready);const req={requestId:'genesis-body-'+cap,campaignId:b.campaignId,expectedRevision:b.revision,rulesVersion:b.rulesVersion,actorId:'a',targetId:p.targetId,intent:p.intent,inputs:p.inputs};const out=resolve(b,req,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));validate(out.state);assert.deepEqual(resolve(out.state,req,'player'),out);return out;};
  const weak=attempt(1),strong=attempt(2);
  assert.equal(weak.result.combat.damage,12);assert.equal(strong.result.combat.damage,24);assert.equal(weak.result.staminaDelta,-5);assert.equal(strong.result.staminaDelta,-6);
  for(const out of [weak,strong]){assert.equal(out.state.transmutation.a.gcu,0);assert.equal(out.state.transmutation.a.metabolic,0);assert.equal(out.state.actors.a.mana,0);assert.equal(out.state.transmutation.a.proofs.length,3);assert.equal(out.state.actors.a.living.health.maxHp,b.actors.a.living.health.maxHp);}
 }
 assert.equal(inspect({...design,node:'cellular-node-5'}).ready,false);assert.equal(inspect({...design,channel:'metabolic-channel-4'}).ready,false);
 const before=JSON.stringify(s),p=inspect(design);assert.ok(p.ready);assert.equal(JSON.stringify(s),before);assert.equal(p.gcuCost,7);assert.equal(p.metabolicCost,2);assert.equal(p.strain,1);
 const prior={gcu:m(s).gcu,metabolic:m(s).metabolic},req=request(p.intent,p.targetId,p.inputs),out=resolve(s,req,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);s=out.state;validate(s);
 assert.equal(m(s).gcu,prior.gcu-7);assert.equal(m(s).metabolic,prior.metabolic-2);assert.ok(s.actors.a.knowledge.includes('fact-'+p.methodId+'-proven'));assert.deepEqual(resolve(s,req,'player'),out);assert.equal(inspect({...design,name:'Renamed method'}).ready,false);
 refill();const app=()=>inspectGenesisApplication(snap(),s.campaignId,'player','a','second',p.methodId),ready=app();assert.ok(ready.ready);
 const depleted=structuredClone(s);depleted.transmutation.a.metabolic=0;assert.equal(inspectGenesisApplication({text:JSON.stringify(depleted)},s.campaignId,'player','a','second',p.methodId).ready,false);
 const receipt=action(ready.targetId,ready.intent,ready.inputs);assert.equal(receipt.transmutation.gcuDelta,-7);assert.equal(receipt.transmutation.metabolicDelta,-2);assert.equal(receipt.transmutation.strainDelta,1);assert.equal(m(s).proofs.length,3);assert.ok(s.actors.a.knowledge.includes('fact-cells'));assert.equal(s.targets.second.context.uses,0);assert.equal(s.targets.second.transmutationUse.coupling,undefined);assert.equal(app().ready,false);
 // A disposable second actor receives knowledge, not copied native state.
 s.actors.b={controller:'player',location:'garden',mana:100,attribute:100,proficiency:2,knowledge:[],living:ordinaryHuman('Life artisan apprentice')};s.goods.stocks.b={fruit:1000,biomass:100};validate(s);
 const observations=Object.fromEntries(['perceive','cellular','second'].map(k=>['b-'+k,{...structuredClone(targets[k]),context:{...structuredClone(targets[k].context),actorId:'b'}}]));
 const enrollment=resolve(s,{requestId:'enroll-student',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{transmutationEnroll:{b:{law:'lt',talent:{group:'life',disciplines:['transmutation'],profile:'F'}}},targets:observations}},'gm');assert.equal(enrollment.result.status,'committed',JSON.stringify(enrollment.result));s=enrollment.state;
 const offer=inspectShareFormula(snap(),s.campaignId,'player','a',{method:p.methodId,recipient:'b'});assert.ok(offer.ready);action(offer.targetId,offer.intent,offer.inputs);
 const manual='fact-'+p.methodId,proof=manual+'-proven';assert.ok(!s.actors.b.knowledge.includes(manual));
 actorId='b';const read=inspectOfferedFormulas(snap(),s.campaignId,'player','b');assert.equal(read.length,1);action(read[0].targetId,'attempt');
 assert.ok(s.actors.b.knowledge.includes(manual));assert.ok(!s.actors.b.knowledge.includes(proof));assert.equal(current().proofs.length,0);
 const lesson=()=>inspectGenesisLearning(snap(),s.campaignId,'player','b',{method:p.methodId,template:'b-cellular'}),application=()=>inspectGenesisApplication(snap(),s.campaignId,'player','b','b-second',p.methodId);
 assert.equal(lesson().ready,false);assert.equal(application().ready,false);
 action('b-perceive','attempt');for(const axis of ['cellular','metabolic']){open(axis+'-axis');open(axis+'-channel-1');open(axis+'-channel-2');}refill();action('vital');refill();action('attune');
 for(let i=1;i<=4;i++){open('cellular-channel-'+i);open('cellular-node-'+i);}refill();action('cellularStudy');refill();action('b-cellular','attempt');refill();
 assert.equal(application().ready,false);const training=lesson();assert.ok(training.ready);const resources={gcu:current().gcu,metabolic:current().metabolic};
 action(training.targetId,training.intent,training.inputs);assert.equal(current().gcu,resources.gcu-training.gcuCost);assert.equal(current().metabolic,resources.metabolic-training.metabolicCost);assert.ok(s.actors.b.knowledge.includes(proof));assert.equal(current().proofs.length,3);assert.equal(lesson().ready,false);
 refill();const useMethod=application();assert.ok(useMethod.ready);action(useMethod.targetId,useMethod.intent,useMethod.inputs);assert.ok(s.actors.b.knowledge.includes('fact-cells'));assert.equal(s.targets['b-second'].context.uses,0);
 refill();s.actors.b.controller='world';s.actors.b.agency={personality:{ambition:90,diligence:80,caution:20,compassion:40,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'};
 const priorMethods=Object.keys(s.world.entities).filter(k=>k.startsWith('original-genesis-')),npc=resolve(s,request('npc-turn','b',undefined,'b'),'world');assert.equal(npc.result.status,'committed',JSON.stringify(npc.result));assert.equal(npc.result.success,true);
 const newMethod=Object.keys(npc.state.world.entities).find(k=>k.startsWith('original-genesis-')&&!priorMethods.includes(k));assert.ok(newMethod);assert.ok(npc.state.actors.b.knowledge.includes('fact-'+newMethod+'-proven'));assert.equal(npc.state.transmutation.b.proofs.length,3);assert.equal(npc.result.transmutation.gcuDelta,-7);assert.equal(npc.result.transmutation.metabolicDelta,-2);validate(npc.state);
});

test('biological manufacturing eligibility follows earned cellular control and the existing Genesis strain law',()=>{
 let s=setup();const d={native:[{system:'transmutation',subject:'lt',minimum:3}]},r={creation:d};
 assert.equal(validConvergence(s,r),true);assert.equal(nativeCreationReady(s,'a',d),false);
 assert.equal(validConvergence(s,{creation:{native:[{system:'transmutation',subject:'lt',minimum:2}]}}),false);
 assert.equal(validConvergence(s,{creation:{native:[{system:'transmutation',subject:'lt',minimum:6}]}}),false);
 reach(s,2);assert.equal(nativeCreationReady(s,'a',d),false);
 // Complete cellular control through the same native action sequence.
 s=reach(setup(),3);assert.equal(v(s).stage.number,3);
 assert.equal(nativeCreationReady(s,'a',d),true);validateTransmutation(s);
 const exhausted=structuredClone(s);exhausted.transmutation.a.strain=l(s).strain;validateTransmutation(exhausted);assert.equal(nativeCreationReady(exhausted,'a',d),false);
 assert.equal(nativeCreationReady(s,'a',{native:[{system:'transmutation',subject:'other',minimum:3}]}),false);
});

test('earned Genesis perception through organ restoration develops native bodily and metabolic capacity',async ctx=>{
 const {withIntermediateTransmutation}=await import('./transmutation-middle.mjs');
 const {withAdvancedTransmutation}=await import('./transmutation-advanced.mjs');
 const {withApexTransmutation}=await import('./transmutation-apex.mjs');
 const {withGenesisIdentity}=await import('./transmutation-identity.mjs');
 const {withGenesisRefinement,refinedAdaptation}=await import('./transmutation-refinement.mjs');
 const {embodiedCapability,embodiedVitality}=await import('./native-durability.mjs');
 const {growEmbodiedHealth,growEndurance}=await import('./physical-health.mjs');
 const law=withGenesisRefinement(withGenesisIdentity(withApexTransmutation(withAdvancedTransmutation(withIntermediateTransmutation(candidateTransmutationLaw('fruit','biomass'))))));
 const curve=[];
 for(let n=1;n<=5;n++){
  let s=setup();delete s.transmutation;delete s.transmutationLaws;delete s.actors.a.living.development;
  registerTransmutation(s,{transmutationLaws:{lt:law},transmutationEnroll:{a:{law:'lt',talent:{group:'life',disciplines:['transmutation'],profile:'F'},focus:'regulation'}}});
  s.embodiedAscension=true;const h=s.actors.a.living.health;Object.assign(h,{stamina:100,maxStamina:100});
  const before=structuredClone(s);reach(s,n);growEmbodiedHealth(before,s,'a');growEndurance(before,s,'a');validateTransmutation(s);
  const body=embodiedCapability(s,'a'),snapshot=v(s);
  assert.equal(snapshot.stage.number,n);assert.ok(m(s).gcu<=snapshot.charge.capacity);assert.ok(m(s).metabolic<=snapshot.metabolic.capacity);
  const depleted=structuredClone(s);m(depleted).gcu=0;m(depleted).metabolic=0;assert.deepEqual(embodiedCapability(depleted,'a'),body);
  if(n===1){assert.equal(m(s).gcu,0);assert.equal(m(s).metabolic,0);}
  curve.push({stage:n,force:body.force,hp:h.maxHp,stamina:h.maxStamina,charge:snapshot.charge.capacity,metabolism:snapshot.metabolic.capacity,recovery:embodiedVitality(s,'a').recoveryPerHour});
 }
 assert.deepEqual(curve.map(x=>x.force),[2,6,16,40,96]);
 for(const key of ['hp','stamina','charge','metabolism'])for(let i=1;i<curve.length;i++)assert.ok(curve[i][key]>curve[i-1][key],key+JSON.stringify(curve));
 ctx.diagnostic(JSON.stringify({genesisScaling:curve}));
});
