import {test} from 'node:test';
import assert from 'node:assert/strict';
import {candidateDimensionalLaw,attainments,latticeCounts,registerDimensional,validateDimensional,validateDimensionalTarget,prepareDimensional,applyDimensional,dimensionalView} from './dimensional.mjs';
import {prepareTravel} from './travel-law.mjs';
function setup(profile='F'){
 const actor={location:'yard',mana:10000,knowledge:['fact-west','fact-east','fact-road'],living:{health:{hp:100,injuries:[]}}};
 const s={time:0,rng:123456789,actors:{a:actor},targets:{road:{location:'yard',progress:0,travel:{to:'east',cost:3,seconds:20,knowledge:'fact-road',requires:['walk']}},back:{location:'east',progress:0,travel:{to:'yard',cost:3,seconds:20,knowledge:'fact-road',requires:['walk']}}},world:{entities:{west:{},east:{},road:{}},facts:{'fact-west':{entityId:'west',kind:'fact'},'fact-east':{entityId:'east',kind:'fact'},'fact-road':{entityId:'road',kind:'fact'}}}};
 registerDimensional(s,{dimensionalLaws:{da:candidateDimensionalLaw()},dimensionalAnchors:{west:{law:'da',location:'yard',fact:'fact-west'},east:{law:'da',location:'east',fact:'fact-east'}},dimensionalEnroll:{a:{law:'da',talent:{group:'spatial',disciplines:['dimensional'],profile}}}});
 validateDimensional(s);return s;
}
const t=(kind,extra={},location='yard')=>({location,progress:0,dimensional:{law:'da',kind,seconds:2,dc:1,...extra}});
const use=(application,anchor,location='yard')=>({location,progress:0,context:{actorId:'a',seconds:4,cost:1,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},dimensionalUse:{law:'da',application,...(anchor?{anchor}:{})}});
const q={actorId:'a'},m=s=>s.dimensional.a,l=s=>s.dimensionalLaws.da,v=s=>dimensionalView(s,'a').dimensional,plan=(s,t)=>prepareDimensional(s,q,t);
function act(s,t,success=true){validateDimensionalTarget(s,t);const p=plan(s,t);assert.equal(p.reason,undefined,JSON.stringify({target:t,plan:p}));assert.ok(s.actors.a.mana>=p.action.cost);s.actors.a.mana-=p.action.cost;s.time+=p.action.seconds;const r=applyDimensional(s,q,p,success);if(success&&p.travel)s.actors.a.location=p.travel.to;validateDimensional(s);return r;}
function refill(s){if(m(s).strain||m(s).integrity<l(s).integrity)act(s,t('stabilize',{effort:10,seconds:10},s.actors.a.location));if(m(s).sru<v(s).resonance.capacity)act(s,t('recover',{effort:10,seconds:10},s.actors.a.location));}
function opens(s,g,n){for(let i=1;i<=n;i++)if(!m(s).open.includes(g+'-'+i)){refill(s);act(s,t('open-position',{subject:g+'-'+i}));}}
function study(s,subject){refill(s);act(s,t('study',{subject,effort:6,seconds:6}));}
function walk(s,target){const p=prepareTravel(s.actors.a,s.targets[target]);assert.equal(p.reason,undefined);s.actors.a.location=p.to;s.actors.a.mana-=p.action.cost;s.time+=p.action.seconds;}
function reach(s,n){if(n>=1)act(s,t('awaken'));if(n>=2){opens(s,'axis',6);opens(s,'facet',6);study(s,'orientation');refill(s);act(s,use('orient'));}if(n>=3){opens(s,'pathway',6);opens(s,'anchor',4);study(s,'anchoring');refill(s);act(s,t('attune-anchor',{subject:'west'}));}if(n>=4){opens(s,'facet',12);opens(s,'pathway',12);opens(s,'junction',6);study(s,'fabric');refill(s);act(s,use('weave','west'));}if(n>=5){opens(s,'junction',12);opens(s,'boundary',6);study(s,'folding');refill(s);act(s,use('fold','west'));}if(n>=6){opens(s,'boundary',12);opens(s,'chamber',1);study(s,'passage');walk(s,'road');refill(s);act(s,t('attune-anchor',{subject:'east'},'east'));walk(s,'back');refill(s);act(s,t('traverse',{subject:'west',other:'east',route:'road',seconds:4}));}return s;}
test('recovered ladder and conventional lattice counts are preserved',()=>{const s=setup();assert.equal(attainments.length,19);assert.equal(attainments[5],'Passage Attainment');assert.equal(attainments[18],'Primordial Spatial Existence');assert.equal(Object.keys(l(s).positions).length,473);assert.equal(Object.values(latticeCounts).reduce((a,b)=>a+b,0),473);assert.equal(v(s).attainment.implementedThrough,6);delete l(s).positions['authority-1'];assert.throws(()=>validateDimensional(s),/lattice count/);});
test('enrollment reuses existing grouped potential and never overwrites or reveals it automatically',()=>{const s=setup();assert.equal(v(s).potential,undefined);act(s,t('assess'));assert.equal(v(s).potential,'F');s.actors.b=structuredClone(s.actors.a);registerDimensional(s,{dimensionalEnroll:{b:{law:'da'}}});assert.equal(s.actors.b.living.development.potential.length,1);assert.throws(()=>registerDimensional(s,{dimensionalEnroll:{b:{law:'da',talent:{group:'new',disciplines:['dimensional'],profile:'A'}}}}),/enrollment/);});
test('awakening creates only nucleus and native SRU; duplicate awakening fails',()=>{const s=setup();assert.equal(plan(s,t('open-position',{subject:'axis-1'})).reason,'dimensional-capability');act(s,t('awaken'));assert.equal(v(s).attainment.number,1);assert.deepEqual(m(s).open,['nucleus-1']);assert.equal(m(s).sru,30);assert.equal(s.actors.a.mana,9998);assert.equal(plan(s,t('awaken')).reason,'dimensional-capability');});
test('lattice dependencies and structural readiness block advancement',()=>{const s=reach(setup(),1);assert.equal(plan(s,t('open-position',{subject:'facet-1'})).reason,'dimensional-capability');assert.equal(plan(s,use('orient')).reason,'dimensional-capability');opens(s,'axis',6);opens(s,'facet',6);assert.equal(plan(s,use('orient')).reason,'dimensional-capability');study(s,'orientation');refill(s);act(s,use('orient'),false);assert.equal(v(s).attainment.number,1);refill(s);act(s,use('orient'));assert.equal(v(s).attainment.number,2);});
test('grouped potential changes comprehension without changing capability gates',()=>{const f=reach(setup('F'),1),ss=reach(setup('SS'),1);act(f,t('study',{subject:'orientation',effort:1}));act(ss,t('study',{subject:'orientation',effort:1}));assert.equal(m(f).study.orientation,1);assert.equal(m(ss).study.orientation,6);assert.equal(plan(ss,use('orient')).reason,'dimensional-capability');});
test('all six early attainments are earned in order by native actions',()=>{const s=reach(setup(),6);assert.equal(v(s).attainment.number,6);assert.deepEqual(m(s).proofs,['awaken','orient','anchor','weave','fold','passage']);assert.equal(s.actors.a.location,'east');assert.deepEqual(m(s).anchors,['west','east']);assert.equal(v(s).attainment.next,'Boundary Attainment');assert.equal(v(s).anchorCapacity,2);});
test('anchor formation requires known local anchors and lattice capacity',()=>{const s=reach(setup(),2);opens(s,'pathway',6);opens(s,'anchor',4);study(s,'anchoring');refill(s);s.actors.a.knowledge=s.actors.a.knowledge.filter(k=>k!=='fact-west');assert.equal(plan(s,t('attune-anchor',{subject:'west'})).reason,'dimensional-capability');s.actors.a.knowledge.push('fact-west');act(s,t('attune-anchor',{subject:'west'}));assert.equal(plan(s,t('attune-anchor',{subject:'west'})).reason,'dimensional-capability');assert.equal(plan(s,t('attune-anchor',{subject:'east'})).reason,'dimensional-capability');});
test('failed folds expend SRU and strain and damage integrity without advancement',()=>{const s=reach(setup(),4);opens(s,'junction',12);opens(s,'boundary',6);study(s,'folding');refill(s);const before=m(s).sru,integrity=m(s).integrity;act(s,use('fold','west'),false);assert.equal(m(s).sru,before-7);assert.equal(m(s).strain,3);assert.equal(m(s).integrity,integrity-1);assert.equal(v(s).attainment.number,4);});
test('recovery is bounded; strain and broken integrity cannot be bypassed',()=>{const s=reach(setup(),1);m(s).sru=0;assert.equal(plan(s,t('open-position',{subject:'axis-1'})).reason,'spatial-resonance');act(s,t('recover',{effort:10,seconds:10}));assert.equal(m(s).sru,30);m(s).strain=l(s).strain;assert.equal(plan(s,t('open-position',{subject:'axis-1'})).reason,'dimensional-strain');assert.equal(plan(s,t('recover',{effort:1})).reason,'dimensional-capability');m(s).integrity=0;act(s,t('stabilize',{effort:10,seconds:10}));assert.equal(m(s).integrity,10);assert.equal(m(s).strain,20);});
test('passage requires registered directed route, knowledge and physical eligibility; failure does not traverse',()=>{const s=reach(setup(),6);refill(s);const back=t('traverse',{subject:'east',other:'west',route:'back',seconds:4},'east');s.actors.a.knowledge=s.actors.a.knowledge.filter(k=>k!=='fact-road');assert.equal(plan(s,back).reason,'route-unknown');s.actors.a.knowledge.push('fact-road');s.actors.a.living.health.injuries=[{blocks:['walk']}];assert.equal(plan(s,back).reason,'physical-capability');s.actors.a.living.health.injuries=[];const before=m(s).sru;act(s,back,false);assert.equal(s.actors.a.location,'east');assert.equal(m(s).sru,before-10);assert.equal(m(s).integrity,28);assert.throws(()=>validateDimensionalTarget(s,t('traverse',{subject:'east',other:'west',route:'road',seconds:4},'east')),/dimensional action/);});
test('contextual applications cannot stack other native effects or bypass local anchors',()=>{const s=reach(setup(),3);assert.throws(()=>validateDimensionalTarget(s,{...use('weave','west'),arcaneUse:{}}),/dimensional use/);assert.throws(()=>validateDimensionalTarget(s,{...use('orient'),formationAccess:{}}),/dimensional use/);assert.throws(()=>validateDimensionalTarget(s,use('fold','east')),/dimensional use/);assert.equal(plan(s,use('fold','west')).reason,'dimensional-capability');});
test('state validation rejects unearned proof, unknown structure, excess SRU and duplicated anchors',()=>{const s=reach(setup(),1);m(s).proofs.push('orient');assert.throws(()=>validateDimensional(s),/dimensional actor/);m(s).proofs.pop();m(s).open.push('authority-1');assert.throws(()=>validateDimensional(s),/dimensional actor/);m(s).open.pop();m(s).sru=1000;assert.throws(()=>validateDimensional(s),/dimensional actor/);const a=reach(setup(),3);m(a).anchors.push('west');assert.throws(()=>validateDimensional(a),/dimensional actor/);});

import {validateCombat,prepareCombat,incomingCombat} from './combat.mjs';
import {applyPhysical} from './physical-health.mjs';
test('native local Fold offense uses paid spatial geometry and rejects absent anchors without damage',()=>{
 const s=reach(setup(),5);refill(s);s.revision=0;s.actors.b={location:'yard',attribute:10,proficiency:0,living:{health:{hp:100,maxHp:100,injuries:[]}}};
 const strike={...use('fold','west'),combat:{kind:'strike',opponent:'b',damage:10,damageKind:'magical',scaling:'native'}};s.targets.strike=strike;validateDimensional(s);validateCombat(s);
 const native=plan(s,strike),request={actorId:'a',intent:'attempt',targetId:'strike'},combat=prepareCombat(s,request,strike,4,{dimensional:native});assert.equal(combat.reason,undefined);assert.equal(combat.offense.system,'dimensional');assert.ok(combat.offense.potentialDamage>10);
 const unanchored=structuredClone(s);unanchored.dimensional.a.anchors=[];assert.equal(plan(unanchored,strike).reason,'dimensional-capability');
 const prior=m(s).sru;act(s,strike);const damage=applyPhysical(s.actors.b,incomingCombat(s,combat,true),true);assert.equal(m(s).sru,prior-7);assert.equal(damage.hpDelta,-combat.offense.potentialDamage);assert.equal(s.actors.b.living.health.hp,100-combat.offense.potentialDamage);validateDimensional(s);
});

test('original anchored spatial routing is earned through native lattice actions and reused with paid lower strain',async()=>{
 const {currentFixture,resolve,validate}=await import('./engine.mjs');
 const {withIntermediateDimensional,withAdvancedDimensional,withApexDimensional}=await import('./dimensional.mjs');
 const {withDimensionalIdentity}=await import('./dimensional-identity.mjs');
 const {withDimensionalRefinement}=await import('./dimensional-refinement.mjs');
 const {emptyWorld}=await import('./world-registry.mjs');
 const {ordinaryHuman}=await import('./living-actor.mjs');
 const {inspectSpatialDesign,inspectSpatialApplication,inspectSpatialLearning,inspectShareFormula,inspectOfferedFormulas}=await import('./gameplay.mjs');
 let s=currentFixture('personal-spatial');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Cartographer');s.actors.a.attribute=100;
 const request=(intent,targetId,inputs,actorId='a')=>({requestId:'spatial-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId,intent,targetId,...(inputs?{inputs}:{})});
 const gm=inputs=>{const o=resolve(s,{requestId:'define-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs},'gm');assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;};
 let actorId='a';
 const action=(id,intent='cultivate-dimensional',inputs)=>{const o=resolve(s,request(intent,id,inputs,actorId),'player');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true);s=o.state;validate(s);return o.result;};
 const law=withDimensionalRefinement(withDimensionalIdentity(withApexDimensional(withAdvancedDimensional(withIntermediateDimensional(candidateDimensionalLaw()))))),targets={awaken:t('awaken'),recover:t('recover',{effort:6,seconds:6}),stabilize:t('stabilize',{effort:6,seconds:6}),attune:t('attune-anchor',{subject:'west'}),rest:{location:'yard',progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}}};
 for(const [group,n] of Object.entries({axis:6,facet:12,pathway:12,anchor:4,junction:6}))for(let i=1;i<=n;i++)targets[group+'-'+i]=t('open-position',{subject:group+'-'+i});
 for(const k of ['orientation','anchoring','fabric'])targets[k]=t('study',{subject:k,effort:6,seconds:6});
 for(const [id,application] of [['orient','orient'],['weave','weave'],['second','weave']])targets[id]={...use(application,application==='orient'?undefined:'west'),context:{...use(application).context,description:'Local spatial observation '+id,requiresKnowledge:application==='orient'?[]:['fact-west'],successFacts:id==='second'?['fact-second']:[]}};
 gm({dimensionalLaws:{da:law},dimensionalEnroll:{a:{law:'da',talent:{group:'spatial',disciplines:['dimensional'],profile:'F'}}},entities:{west:{kind:'place',name:'Western anchor',summary:'A local spatial anchor.',links:[]}},facts:{'fact-west':{entityId:'west',kind:'fact',discovery:'narrative',text:'The western anchor is known.'},'fact-second':{entityId:'west',kind:'fact',discovery:'resolved',text:'A second spatial weave has been resolved.'}},dimensionalAnchors:{west:{law:'da',location:'yard',fact:'fact-west'}},targets});
 const reveal=resolve(s,{requestId:'reveal-west',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-west']}},'gm');assert.equal(reveal.result.status,'committed');s=reveal.state;
 const refill=()=>{if(s.actors[actorId].mana<20)action('rest','rest');if(s.dimensional[actorId].strain>=12)action('stabilize');while(s.dimensional[actorId].sru<12){if(s.actors[actorId].mana<6)action('rest','rest');action('recover');}};
 const open=(group,n)=>{for(let i=1;i<=n;i++)if(!s.dimensional[actorId].open.includes(group+'-'+i)){refill();action(group+'-'+i);}};
 action('awaken');open('axis',6);open('facet',6);refill();action('orientation');action('orient','attempt');
 {const {inspectSpatialMethod,inspectSpatialMethodApplication,view}=await import('./engine.mjs');const early={name:'Compass of the Unseen Roads',template:'orient',junctions:['axis-1','axis-2'],personal:true};refill();const p=inspectSpatialMethod(s,'a','player',early);assert.ok(p.ready,JSON.stringify(p));assert.equal(inspectSpatialMethod(s,'a','player',{...early,junctions:['axis-1','junction-1']}).ready,false);assert.equal(inspectSpatialMethod(s,'a','player',{...early,junctions:['axis-1','axis-2','axis-3']}).ready,false);action(p.targetId,'attempt',p.inputs);assert.equal(s.dimensional.a.proofs.length,2);assert.equal(view(s,'a','player').personalSpatialExpressions[0].stage,'Emerging');gm({targets:{'personal-survey':{...use('orient'),context:{...use('orient').context,description:'Survey a disorienting local passage'}}}});refill();const app=inspectSpatialMethodApplication(s,'a','player','personal-survey',p.methodId);assert.ok(app.ready,JSON.stringify(app));const used=action('personal-survey','attempt',app.inputs);assert.equal(used.dimensional.sruDelta,-app.sruCost);assert.equal(used.dimensional.strainDelta,0);assert.equal(view(s,'a','player').personalSpatialExpressions[0].practicalUses,1);assert.equal(s.dimensional.a.proofs.length,2);}
 open('pathway',6);open('anchor',4);refill();action('anchoring');action('attune');open('facet',12);open('pathway',12);open('junction',6);refill();action('fabric');
 const design={name:'Twin Junction Weave',template:'weave',junctions:['junction-1','junction-2']},snapshot=()=>({text:JSON.stringify(s)}),inspect=x=>inspectSpatialDesign(snapshot(),s.campaignId,'player','a',x);
 assert.equal(inspect(design).ready,false);refill();action('weave','attempt');assert.equal(s.dimensional.a.proofs.length,4);refill();
 // The earlier orientation expression can now become an actual weaving
 // signature, not a renamed survey or a free new native attainment.
 {
  const base=s; s=structuredClone(base);
  const {inspectSpatialMethod,inspectSpatialMethodApplication,view}=await import('./engine.mjs');
  const parent=view(s,'a','player').personalSpatialExpressions[0].id;
  const child={name:'Compass of the Woven Roads',template:'weave',junctions:['junction-1','junction-2'],personal:true,evolves:parent};
  assert.equal(inspectSpatialMethod(s,'a','player',{...child,evolves:'original-spatial-unknown'}).ready,false);
  assert.equal(inspectSpatialMethod(s,'a','player',{...child,template:'orient',junctions:['axis-1','axis-2']}).ready,false);
  assert.equal(inspectSpatialMethod(s,'a','player',{...child,template:'orient',junctions:['axis-1','axis-2','axis-3']}).ready,false); // no ordinary redundant routing at this attainment
  const p=inspectSpatialMethod(s,'a','player',child);assert.ok(p.ready,JSON.stringify(p));
  const r=action(p.targetId,'attempt',p.inputs);assert.equal(r.dimensional.sruDelta,-p.sruCost);
  const rec=view(s,'a','player').personalSpatialExpressions.find(x=>x.id===p.methodId);assert.equal(rec.stage,'Evolved');assert.equal(rec.evolvesFrom,parent);
  refill();const app=inspectSpatialMethodApplication(s,'a','player','second',p.methodId);assert.ok(app.ready,JSON.stringify(app));const used=action(app.targetId,'attempt',app.inputs);
  assert.equal(used.dimensional.sruDelta,-app.sruCost);assert.ok(s.actors.a.knowledge.includes('fact-second'));assert.equal(s.dimensional.a.proofs.length,4);validate(s);
  refill();const {inspectCombatComposition}=await import('./engine.mjs');const composition={spatialCast:{anchor:'west',application:'weave',against:'kinetic',investment:1,method:p.methodId}};
  const guard=inspectCombatComposition(s,'a','player',composition);assert.ok(guard.ready,JSON.stringify(guard));assert.equal(inspectCombatComposition(s,'a','player',{spatialCast:{...composition.spatialCast,method:parent}}).ready,false);
  const result=action(guard.targetId,'attempt',guard.inputs);assert.equal(result.combat.kind,'guard');assert.equal(result.dimensional.sruDelta,-app.sruCost);assert.equal(result.dimensional.strainDelta,app.strain);

  s=base;
 }
 // Direct combat of an already proven spatial weave, without an authored
 // offensive application. The known local anchor remains authoritative.
 {
  const b=structuredClone(s);b.actors.a.attribute=1000;b.actors.b={controller:'defender',location:'yard',mana:0,attribute:10,proficiency:0,knowledge:[],living:ordinaryHuman('Local opponent')};b.world.entities.opponent={kind:'person',name:'Local opponent',summary:'Known local opponent',links:[{kind:'actor',id:'b'}],revision:b.revision};b.world.facts['fact-opponent']={entityId:'opponent',kind:'fact',text:'Recognized opponent',discovery:'narrative',revision:b.revision};b.actors.a.knowledge.push('fact-opponent');validate(b);
  const {inspectCombatComposition}=await import('./engine.mjs');const cast={spatialCast:{anchor:'west',application:'weave',opponent:'b',tempo:'quick',investment:1}},ward={spatialCast:{anchor:'west',application:'weave',against:'kinetic',investment:1}},inspect=(state,choice)=>inspectCombatComposition(state,'a','player',choice);
  const cp=inspect(b,cast),wp=inspect(b,ward);assert.equal(cp.ready,true,JSON.stringify(cp));assert.equal(wp.ready,true,JSON.stringify(wp));assert.equal(cp.seconds,3);assert.equal(wp.seconds,3);assert.equal(inspect(b,{spatialCast:{...cast.spatialCast,application:'fold'}}).ready,false);assert.equal(inspect(b,{spatialCast:{...cast.spatialCast,anchor:'unknown'}}).ready,false);assert.equal(inspect(b,{spatialCast:{...cast.spatialCast,opponent:'unknown'}}).ready,false);
  const drained=structuredClone(b);drained.dimensional.a.sru=0;assert.equal(inspect(drained,cast).reason,'spatial-resonance');assert.equal(inspect(drained,ward).ready,false);
  const rq=p=>({...request('attempt',p.targetId,p.inputs),expectedRevision:b.revision}),req=rq(cp),out=resolve(b,req,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));assert.equal(out.result.dimensional.sruDelta,-5);assert.equal(out.result.dimensional.strainDelta,2);assert.equal(out.result.combat.opponent,'b');assert.equal(out.state.dimensional.a.proofs.length,4);assert.deepEqual(resolve(out.state,req,'player'),out);validate(out.state);
  const guardReq=rq(wp),guard=resolve(b,guardReq,'player');assert.equal(guard.result.status,'committed',JSON.stringify(guard.result));assert.equal(guard.result.success,true);assert.equal(guard.state.actors.a.combatGuard.counter.system,'dimensional');assert.equal(guard.state.actors.a.combatGuard.counter.against,'kinetic');assert.equal(guard.result.dimensional.sruDelta,-5);assert.equal(guard.result.dimensional.strainDelta,2);assert.deepEqual(resolve(guard.state,guardReq,'player'),guard);validate(guard.state);
 }
 // Disposable branch of the actually earned weave opening: spatial
 // compression uses existing SRU/strain rather than bodily force.
 {
  const b=structuredClone(s);b.actors.a.combatCoordinates={location:'yard',x:0,y:0};
  const context={actorId:'a',description:'Known corridor',dc:1,cost:1,seconds:4,uses:1,requiresKnowledge:['fact-west'],successFacts:[]},combat={kind:'reposition',from:{x:0,y:0},to:{x:60,y:0},requires:['movement'],repeatable:true};
  b.targets.walk={location:'yard',progress:0,context,combat};b.targets.compress={location:'yard',progress:0,context,combat:{...combat,reinforcement:true},dimensionalUse:{law:'da',application:'weave',anchor:'west'}};
  validate(b);const rq=k=>({...request('attempt',k),expectedRevision:b.revision});
  const ordinary=resolve(b,rq('walk'),'player'),out=resolve(b,rq('compress'),'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);
  assert.ok(out.result.elapsed<ordinary.result.elapsed);assert.equal(out.result.combat.reinforcement.compression,2);assert.equal(out.result.dimensional.sruDelta,-5);assert.equal(out.result.dimensional.strainDelta,2);assert.equal(out.result.staminaDelta,-8);assert.equal(out.state.actors.a.combatCoordinates.x,60);assert.equal(out.state.dimensional.a.proofs.length,4);validate(out.state);assert.deepEqual(resolve(out.state,rq('compress'),'player'),out);
  const {inspectCombatComposition}=await import('./engine.mjs');
  const design={movement:{template:'walk',to:{x:30,y:0},nativeApplication:'weave'}};
  const inspect=(state,spec=design)=>inspectCombatComposition(state,'a','player',spec);
  const before=JSON.stringify(b),preview=inspect(b);
  assert.equal(preview.ready,true,JSON.stringify(preview));assert.equal(JSON.stringify(b),before);
  assert.equal(inspect(b,{movement:{...design.movement,nativeApplication:'orient'}}).ready,false);
  assert.equal(inspect(b,{movement:{...design.movement,to:{x:30,y:1}}}).ready,false);
  assert.equal(inspect(b,{movement:{...design.movement,template:'compress'}}).ready,false);
  const partialRequest={...rq(preview.targetId),inputs:preview.inputs},part=resolve(b,partialRequest,'player');
  assert.equal(part.result.status,'committed',JSON.stringify(part.result));assert.equal(part.result.success,true);
  assert.equal(part.result.combat.reinforcement.compression,2);assert.equal(part.result.dimensional.sruDelta,-5);
  assert.equal(part.result.dimensional.strainDelta,2);assert.equal(part.state.actors.a.combatCoordinates.x,30);
  assert.equal(part.state.dimensional.a.proofs.length,4);assert.deepEqual(part.state.targets.weave,b.targets.weave);
  assert.deepEqual(part.state.targets.walk,b.targets.walk);validate(part.state);assert.deepEqual(resolve(part.state,partialRequest,'player'),part);
  const empty=structuredClone(b);empty.dimensional.a.sru=0;assert.equal(resolve(empty,rq('compress'),'player').result.reason,'spatial-resonance');
  assert.equal(inspect(empty).ready,false);
  const unanchored=structuredClone(b);unanchored.dimensional.a.anchors=[];assert.equal(resolve(unanchored,rq('compress'),'player').result.reason,'dimensional-capability');assert.equal(inspect(unanchored).ready,false);
 }
 assert.equal(inspect({...design,junctions:['junction-1','junction-7']}).ready,false);
 const before=JSON.stringify(s),p=inspect(design);assert.ok(p.ready);assert.equal(JSON.stringify(s),before);assert.equal(p.sruCost,7);assert.equal(p.strain,1);
 const req=request(p.intent,p.targetId,p.inputs),prior=s.dimensional.a.sru,out=resolve(s,req,'player');assert.equal(out.result.success,true);s=out.state;validate(s);assert.equal(s.dimensional.a.sru,prior-7);assert.ok(s.actors.a.knowledge.includes('fact-'+p.methodId+'-proven'));assert.deepEqual(resolve(s,req,'player'),out);assert.equal(inspect({...design,name:'Renamed weave'}).ready,false);
 refill();const app=()=>inspectSpatialApplication(snapshot(),s.campaignId,'player','a','second',p.methodId);
 const unanchored=structuredClone(s);unanchored.dimensional.a.anchors=[];assert.equal(inspectSpatialApplication({text:JSON.stringify(unanchored)},s.campaignId,'player','a','second',p.methodId).ready,false);
 const ready=app();assert.ok(ready.ready);const old=s.dimensional.a.sru,stress=s.dimensional.a.strain,receipt=action(ready.targetId,ready.intent,ready.inputs);
 assert.equal(receipt.dimensional.sruDelta,-7);assert.equal(s.dimensional.a.sru,old-7);assert.equal(s.dimensional.a.strain,stress+1);assert.equal(s.dimensional.a.proofs.length,4);assert.ok(s.actors.a.knowledge.includes('fact-second'));assert.equal(s.targets.second.context.uses,0);assert.equal(s.targets.second.dimensionalUse.routing,undefined);assert.equal(app().ready,false);
 s.actors.b={controller:'player',location:'yard',mana:100,attribute:100,proficiency:2,knowledge:[],living:ordinaryHuman('Student of space')};validate(s);
 const observations=Object.fromEntries(['orient','weave','second'].map(k=>['b-'+k,{...structuredClone(targets[k]),context:{...structuredClone(targets[k].context),actorId:'b'}}]));
 gm({dimensionalEnroll:{b:{law:'da',talent:{group:'spatial',disciplines:['dimensional'],profile:'F'}}},targets:observations});
 // A demonstrated spatial method can also be offered independently by
 // its inventor, through the same knowledge and relationship boundaries.
 {
  const n=structuredClone(s);n.actors.a.controller='world';
  n.actors.a.agency={personality:{ambition:20,diligence:40,caution:20,compassion:90,sociability:60},relationships:{b:{trust:75,respect:40,affection:20,fear:0,resentment:0,loyalty:20,dependence:0,compatibility:30}},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted',routine:{interval:1,nextAt:0}};
  const disclosure=resolve(n,{requestId:'spatial-known-peer',campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,intent:'gm-register',inputs:{entities:{peer:{kind:'person',name:'Student',summary:'Known spatial student',links:[{kind:'actor',id:'b'}]}},facts:{'fact-peer':{entityId:'peer',kind:'fact',discovery:'narrative',text:'A known student.'}}}},'gm');
  assert.equal(disclosure.result.status,'committed',JSON.stringify(disclosure.result));
  const v=disclosure.state,reveal=resolve(v,{requestId:'spatial-reveal-peer',campaignId:v.campaignId,expectedRevision:v.revision,rulesVersion:v.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-peer']}},'gm');
  assert.equal(reveal.result.status,'committed');const known=reveal.state;
  const turn={requestId:'spatial-teach',campaignId:known.campaignId,expectedRevision:known.revision,rulesVersion:known.rulesVersion,actorId:'a',intent:'npc-turn',targetId:'a'};
  const taught=resolve(known,turn,'world');assert.equal(taught.result.formulaShare?.offered,true,JSON.stringify(taught.result));validate(taught.state);
  assert.equal(inspectOfferedFormulas({text:JSON.stringify(taught.state)},s.campaignId,'player','b').length,1);
  assert.ok(!taught.state.actors.b.knowledge.includes('fact-'+p.methodId));
 }
 const offer=inspectShareFormula(snapshot(),s.campaignId,'player','a',{method:p.methodId,recipient:'b'});assert.ok(offer.ready);action(offer.targetId,offer.intent,offer.inputs);
 const manual='fact-'+p.methodId,proof=manual+'-proven';assert.ok(!s.actors.b.knowledge.includes(manual));
 actorId='b';const read=inspectOfferedFormulas(snapshot(),s.campaignId,'player','b');assert.equal(read.length,1);action(read[0].targetId,'attempt');assert.ok(s.actors.b.knowledge.includes(manual));assert.ok(!s.actors.b.knowledge.includes(proof));
 const lesson=()=>inspectSpatialLearning(snapshot(),s.campaignId,'player','b',{method:p.methodId,template:'b-weave'}),useMethod=()=>inspectSpatialApplication(snapshot(),s.campaignId,'player','b','b-second',p.methodId);
 assert.equal(lesson().ready,false);assert.equal(useMethod().ready,false);assert.equal(s.dimensional.b.proofs.length,0);
 const revealB=resolve(s,{requestId:'reveal-west-b',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'b',facts:['fact-west']}},'gm');assert.equal(revealB.result.status,'committed');s=revealB.state;
 action('awaken');open('axis',6);open('facet',6);refill();action('orientation');action('b-orient','attempt');open('pathway',6);open('anchor',4);refill();action('anchoring');action('attune');open('facet',12);open('pathway',12);open('junction',6);refill();action('fabric');refill();action('b-weave','attempt');refill();
 assert.equal(useMethod().ready,false);const training=lesson();assert.ok(training.ready);const beforeStudy=s.dimensional.b.sru;action(training.targetId,training.intent,training.inputs);
 assert.equal(s.dimensional.b.sru,beforeStudy-training.sruCost);assert.ok(s.actors.b.knowledge.includes(proof));assert.equal(s.dimensional.b.proofs.length,4);assert.equal(lesson().ready,false);
 refill();const actual=useMethod();assert.ok(actual.ready);
 // A learner now owns a demonstrated method. Independent practical use
 // resolves the real observation through the native planner, not a new
 // invention, and does not silently disclose the discovery beforehand.
 {
  const n=structuredClone(s);n.actors.b.controller='world';
  n.actors.b.agency={personality:{ambition:60,diligence:80,caution:20,compassion:40,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'};
  const turn={...request('npc-turn','b',undefined,'b'),requestId:'spatial-practical-use'};
  const used=resolve(n,turn,'world');assert.equal(used.result.status,'committed',JSON.stringify(used.result));assert.equal(used.result.success,true);
  assert.equal(used.result.npcAction.targetId,'b-second');assert.equal(used.result.dimensional.sruDelta,-actual.sruCost);
  assert.ok(used.state.actors.b.knowledge.includes('fact-second'));assert.equal(used.state.targets['b-second'].context.uses,0);validate(used.state);
  assert.deepEqual(resolve(used.state,turn,'world'),used);
 }
 action(actual.targetId,actual.intent,actual.inputs);assert.ok(s.actors.b.knowledge.includes('fact-second'));assert.equal(s.targets['b-second'].context.uses,0);
 refill();s.actors.b.controller='world';s.actors.b.agency={personality:{ambition:90,diligence:80,caution:20,compassion:40,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'};
 const priorMethods=Object.keys(s.world.entities).filter(k=>k.startsWith('original-spatial-')),npc=resolve(s,request('npc-turn','b',undefined,'b'),'world');assert.equal(npc.result.status,'committed',JSON.stringify(npc.result));assert.equal(npc.result.success,true);
 const newMethod=Object.keys(npc.state.world.entities).find(k=>k.startsWith('original-spatial-')&&!priorMethods.includes(k));assert.ok(newMethod);assert.ok(npc.state.actors.b.knowledge.includes('fact-'+newMethod+'-proven'));assert.equal(npc.state.dimensional.b.proofs.length,4);validate(npc.state);
});
