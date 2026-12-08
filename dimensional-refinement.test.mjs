import {test} from 'node:test';
import assert from 'node:assert/strict';
import {growEmbodiedHealth,growEndurance} from './physical-health.mjs';
import {candidateDimensionalLaw,attainments,latticeCounts,registerDimensional,validateDimensional,validateDimensionalTarget,prepareDimensional,applyDimensional,dimensionalView} from './dimensional.mjs';
import {withIntermediateDimensional,withAdvancedDimensional,withApexDimensional} from './dimensional.mjs';
import {withDimensionalIdentity,dimensionalHeritage} from './dimensional-identity.mjs';
import {withDimensionalRefinement,spatialCapacity,spatialRecovery,refinedPassage,refinedBoundary,resolveRefinedBoundary} from './dimensional-refinement.mjs';
import {prepareDimensionalWard,applyDimensionalWard} from './dimensional-middle.mjs';
import {prepareTravel} from './travel-law.mjs';
import {intrinsicDurability,applyIntrinsicDurability} from './native-durability.mjs';
function setup(profile='F',refined=true,traitId=null,current=false){
 const actor={location:'yard',mana:10000,knowledge:['fact-west','fact-east','fact-road'],living:{health:{hp:100,maxHp:100,injuries:[]}}};
 const s={...(current?{embodiedAscension:true}:{}),time:0,rng:123456789,actors:{a:actor},targets:{road:{location:'yard',progress:0,travel:{to:'east',cost:3,seconds:20,knowledge:'fact-road',requires:['walk']}},back:{location:'east',progress:0,travel:{to:'yard',cost:3,seconds:20,knowledge:'fact-road',requires:['walk']}}},world:{entities:{west:{},east:{},road:{}},facts:{'fact-west':{entityId:'west',kind:'fact'},'fact-east':{entityId:'east',kind:'fact'},'fact-road':{entityId:'road',kind:'fact'}}}};
 if(traitId){const h=dimensionalHeritage();s.inheritanceCatalog=h.inheritanceCatalog;s.supremeInheritances=h.supremeInheritances;actor.living.development={ancestry:{lineages:[h.inheritanceCatalog[traitId].lineage]},constitutions:[{id:traitId,nativeLaw:'dimensional-v1',origin:'inherited',lineage:h.inheritanceCatalog[traitId].lineage,expression:'dormant'}],potential:[]};}
 registerDimensional(s,{dimensionalLaws:{da:refined?withDimensionalRefinement(withDimensionalIdentity(withApexDimensional(withAdvancedDimensional(withIntermediateDimensional(candidateDimensionalLaw()))))):candidateDimensionalLaw()},dimensionalAnchors:{west:{law:'da',location:'yard',fact:'fact-west'},east:{law:'da',location:'east',fact:'fact-east'}},dimensionalEnroll:{a:{law:'da',talent:{group:'spatial',disciplines:['dimensional'],profile},...(refined?{focus:'authority'}:{})}}});
 validateDimensional(s);return s;
}
const t=(kind,extra={},location='yard')=>({location,progress:0,dimensional:{law:'da',kind,seconds:2,dc:1,...extra}});
const use=(application,anchor,location='yard')=>({location,progress:0,context:{actorId:'a',seconds:4,cost:1,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},dimensionalUse:{law:'da',application,...(anchor?{anchor}:{})}});
const q={actorId:'a'},m=s=>s.dimensional.a,l=s=>s.dimensionalLaws.da,v=s=>dimensionalView(s,'a').dimensional,plan=(s,t)=>prepareDimensional(s,q,t);
function act(s,t,success=true){validateDimensionalTarget(s,t);const p=plan(s,t);assert.equal(p.reason,undefined,JSON.stringify({target:t,plan:p}));assert.ok(s.actors.a.mana>=p.action.cost);s.actors.a.mana-=p.action.cost;s.time+=p.action.seconds;const before=s.embodiedAscension?structuredClone(s):null;const r=applyDimensional(s,q,p,success);if(success&&p.travel)s.actors.a.location=p.travel.to;if(before){growEmbodiedHealth(before,s,'a');growEndurance(before,s,'a');}validateDimensional(s);return r;}
function refill(s){if(m(s).strain||m(s).integrity<l(s).integrity)act(s,t('stabilize',{effort:10,seconds:10},s.actors.a.location));if(m(s).sru<v(s).resonance.capacity)act(s,t('recover',{effort:10,seconds:10},s.actors.a.location));}
function opens(s,g,n){for(let i=1;i<=n;i++)if(!m(s).open.includes(g+'-'+i)){refill(s);act(s,t('open-position',{subject:g+'-'+i}));}}
function study(s,subject){refill(s);act(s,t('study',{subject,effort:6,seconds:6}));}
function walk(s,target){const p=prepareTravel(s.actors.a,s.targets[target]);assert.equal(p.reason,undefined);s.actors.a.location=p.to;s.actors.a.mana-=p.action.cost;s.time+=p.action.seconds;}
function reach(s,n){if(n>=1)act(s,t('awaken'));if(n>=2){opens(s,'axis',6);opens(s,'facet',6);study(s,'orientation');refill(s);act(s,use('orient'));}if(n>=3){opens(s,'pathway',6);opens(s,'anchor',4);study(s,'anchoring');refill(s);act(s,t('attune-anchor',{subject:'west'}));}if(n>=4){opens(s,'facet',12);opens(s,'pathway',12);opens(s,'junction',6);study(s,'fabric');refill(s);act(s,use('weave','west'));}if(n>=5){opens(s,'junction',12);opens(s,'boundary',6);study(s,'folding');refill(s);act(s,use('fold','west'));}if(n>=6){opens(s,'boundary',12);opens(s,'chamber',1);study(s,'passage');walk(s,'road');refill(s);act(s,t('attune-anchor',{subject:'east'},'east'));walk(s,'back');refill(s);act(s,t('traverse',{subject:'west',other:'east',route:'road',seconds:4}));}return s;}

test('native attainable spatial reserve scales with rank and correlated resonance without refill or gate bypass',()=>{const old=reach(setup('F',false),6),low=reach(setup(),6),high=reach(setup('SS'),6);assert.equal(v(old).resonance.capacity,64);assert.equal(v(low).resonance.capacity,128);assert.equal(v(high).resonance.capacity,384);assert.ok(m(high).sru<v(high).resonance.capacity);assert.deepEqual(m(high).proofs,m(old).proofs);assert.deepEqual(m(high).open,m(old).open);assert.equal(v(high).anchorCapacity,2);assert.equal(v(high).lattice.anchor.total,72);validateDimensional(JSON.parse(JSON.stringify(high)));});
test('established passage discounts real SRU, not travel mana, while initial proof keeps native price',()=>{const s=reach(setup('SS'),6);refill(s);const back=t('traverse',{subject:'east',other:'west',route:'back',seconds:4},'east');const p=plan(s,back);assert.equal(p.sru,8);assert.equal(p.action.cost,3);assert.equal(p.proof,null);const prior=m(s).sru;act(s,back,false);assert.equal(m(s).sru,prior-8);assert.equal(s.actors.a.location,'east');refill(s);act(s,back);assert.equal(s.actors.a.location,'yard');assert.equal(refinedPassage(s,'a',l(s),m(s),'traverse',10,'passage'),10);assert.equal(refinedPassage(s,'a',l(s),m(s),'cross-rift',20,null),20);});
function seventh(g='SS',traitId=null,current=false){const s=reach(setup(g,true,traitId,current),6);walk(s,'back');opens(s,'pathway',24);opens(s,'junction',24);opens(s,'boundary',24);study(s,'boundary');refill(s);act(s,t('raise-boundary',{subject:'west'}));return s;}
test('attained native boundary consumes real resonance and strain and preserves residual hit metadata',()=>{const s=seventh(),physical={onFailure:{damage:100,damageKind:'magical',fatal:true,injury:{site:'head'}}},target={location:'yard'},before=m(s).sru;const p=prepareDimensionalWard(s,'a',target,2);assert.equal(p.refined,true);const result=applyDimensionalWard(s,'a',p,physical,false);assert.equal(result.report.absorbed,6);assert.equal(result.report.sruDelta,-12);assert.equal(m(s).sru,before-12);assert.equal(result.plan.onFailure.damage,94);assert.equal(result.plan.onFailure.fatal,true);assert.deepEqual(result.plan.onFailure.injury,physical.onFailure.injury);assert.equal(physical.onFailure.damage,100);validateDimensional(s);});
test('ward cannot exceed remaining resources, protect expired boundaries or erase a positive hit',()=>{const s=seventh(),target={location:'yard'},p=prepareDimensionalWard(s,'a',target,2);m(s).sru=3;const result=applyDimensionalWard(s,'a',p,{onFailure:{damage:100,damageKind:'kinetic'}},false);assert.equal(result.report.absorbed,1);assert.equal(m(s).sru,0);assert.equal(applyDimensionalWard(s,'a',p,{onFailure:{damage:100,damageKind:'kinetic'}},false).report,undefined);refill(s);s.time=m(s).boundary.until+1;assert.equal(prepareDimensionalWard(s,'a',target,2),null);assert.equal(applyDimensionalWard(s,'a',p,{onFailure:{damage:100,damageKind:'kinetic'}},false).report,undefined);});
test('high rank capacity, recovery and protection are bounded; affinity changes do not create identity or travel proof',()=>{const s=seventh(),m0={proofs:Array(19).fill('proof'),open:['chamber-1'],inner:{primordial:true}};assert.equal(spatialCapacity(s,'a',l(s),m0),8544);assert.equal(spatialRecovery(s,'a',l(s),m0,10000),1424);assert.equal(refinedBoundary(s,'a',l(s),m0,6).strength,48);assert.equal(refinedBoundary(s,'a',l(s),m0,6).percent,80);assert.equal(spatialCapacity(s,'a',l(s),{proofs:[],open:[]}),0);});
test('expressed inherited Absolute Boundary Body improves existing boundary strength, not free survival',()=>{const s=seventh('SS','absolute-boundary-body');refill(s);act(s,t('awaken-dimensional-trait',{subject:'absolute-boundary-body'}));refill(s);act(s,t('evolve-dimensional-trait',{subject:'absolute-boundary-body',stage:1}));const p=prepareDimensionalWard(s,'a',{location:'yard'},2);assert.equal(p.strength,10);const before=m(s).sru,r=applyDimensionalWard(s,'a',p,{onFailure:{damage:100,damageKind:'magical'}},false);assert.equal(r.report.absorbed,10);assert.equal(m(s).sru,before-20);assert.equal(s.actors.a.living.health.hp,100);validateDimensional(s);});

test('high lattice aptitude opens independent positions in one paid native action; failure opens none',()=>{const s=reach(setup('SS'),4);refill(s);const target=t('open-lattice-batch',{positions:['junction-7','junction-8','junction-9','junction-10','junction-11','junction-12'],seconds:12});const p=plan(s,target);assert.equal(p.sru,12);assert.equal(p.strain,6);const before=m(s).sru;act(s,target,false);assert.equal(m(s).sru,before-12);assert.equal(m(s).open.includes('junction-7'),false);refill(s);act(s,target);assert.ok(target.dimensional.positions.every(k=>m(s).open.includes(k)));assert.equal(m(s).proofs.length,4);assert.equal(plan(s,target).reason,'dimensional-capability');validateDimensional(s);});
test('lattice batches respect independent dependencies, aptitude and time and leave the inherited dependent-pair action distinct',()=>{const s=reach(setup('F'),4);refill(s);const target=t('open-lattice-batch',{positions:['junction-7','junction-8'],seconds:4});assert.equal(plan(s,target).reason,'dimensional-capability');const high=reach(setup('SS'),4);assert.equal(plan(high,t('open-lattice-batch',{positions:['junction-12','junction-13'],seconds:4})).reason,'dimensional-capability');assert.throws(()=>validateDimensionalTarget(high,t('open-lattice-batch',{positions:['junction-7','boundary-7'],seconds:4})),/dimensional action/);assert.throws(()=>validateDimensionalTarget(high,t('open-lattice-batch',{positions:['junction-7','junction-8'],seconds:3})),/dimensional action/);});

test('refined boundary never consumes SRU or strain already committed at simultaneous contact',()=>{
 const s=seventh(),target={location:'yard'},physical={onFailure:{damage:100,damageKind:'magical'}};
 const ward=prepareDimensionalWard(s,'a',target,2);assert.ok(ward.refined);
 for(const [reserve,extra,stress,expected] of [[7,0,0,0],[7,3,0,1],[7,5,0,2],[7,8,l(s).strain-m(s).strain-1,0]]){
  const n=structuredClone(s);m(n).sru=reserve+extra;const old=m(n).strain;
  const result=applyDimensionalWard(n,'a',{...ward,committedSru:reserve,committedStrain:stress},physical,false);
  assert.equal(result.report?.absorbed??0,expected);assert.equal(m(n).sru,reserve+extra-(expected?Math.max(3,expected*2):0));assert.equal(m(n).strain,old+(expected?2:0));assert.ok(m(n).sru>=reserve);validateDimensional(n);
 }
});

test('earned spatial lattices develop bodily capacity, resonance and paid local protection without changing anchors or travel proof',async ctx=>{
 const {embodiedCapability,embodiedVitality}=await import('./native-durability.mjs');
 const curve=[];
 for(let rank=1;rank<=6;rank++){
  const s=reach(setup('F',true,null,true),rank);
  const body=embodiedCapability(s,'a'),health=s.actors.a.living.health,capacity=v(s).resonance.capacity;
  assert.equal(m(s).proofs.length,rank);assert.ok(m(s).sru<=capacity);validateDimensional(s);
  const drained=structuredClone(s);m(drained).sru=0;assert.deepEqual(embodiedCapability(drained,'a'),body);
  curve.push({rank,force:body.force,speed:body.speed,perception:body.perception,hp:health.maxHp,stamina:health.maxStamina,capacity,recovery:embodiedVitality(s,'a').recoveryPerHour,anchors:m(s).anchors.length});
 }
 assert.deepEqual(curve.map(x=>x.force),[2,5,10,24,56,120]);
 for(const key of ['hp','stamina','capacity','speed','perception'])for(let i=1;i<curve.length;i++)assert.ok(curve[i][key]>=curve[i-1][key],key+JSON.stringify(curve));
 const old=prepareDimensionalWard(seventh(),'a',{location:'yard'},2),s=seventh('SS',null,true);refill(s);
 const current=prepareDimensionalWard(s,'a',{location:'yard'},2);assert.ok(current.strength>old.strength);
 const reserve=m(s).sru,beforeStrain=m(s).strain,contact={onFailure:{damage:1000,damageKind:'magical'}};
 const out=applyDimensionalWard(s,'a',current,contact,false);assert.ok(out.report.absorbed>old.strength);assert.equal(m(s).sru,reserve-out.report.absorbed*2);assert.equal(m(s).strain,beforeStrain+2);assert.equal(out.plan.onFailure.damage,1000-out.report.absorbed);validateDimensional(s);
 ctx.diagnostic(JSON.stringify({dimensionalScaling:curve,ward:{old:old.strength,revised:current.strength,absorbed:out.report.absorbed}}));
});

test('earned spatial boundary stops weak combat contacts, but concentrated contact and reserved resonance still penetrate',()=>{
 const s=seventh('SS',null,true);refill(s);
 const scene={location:'yard',combatImpact:true},p=prepareDimensionalWard(s,'a',scene,1);
 assert.ok(p.strength>=3);
 const resistance=intrinsicDurability(s,'a').magical??0;assert.ok(resistance>0);
 const weak={onSuccess:{damage:1,damageKind:'magical',fatal:true,injury:{site:'head'}}};
 const before=m(s).sru,stress=m(s).strain;
 // A wholly absorbed intrinsic contact must not charge the active boundary.
 const intrinsicOnly=applyDimensionalWard(s,'a',p,weak,true,scene);
 assert.equal(intrinsicOnly.report,undefined);assert.equal(m(s).sru,before);assert.equal(m(s).strain,stress);
 assert.equal(applyIntrinsicDurability(s,'a',scene,intrinsicOnly.plan,true).plan.onSuccess.damage,0);
 // A contact exceeding intrinsic protection by one is stopped by the
 // combined active boundary and bodily protection, in the real order.
 const overflow={onSuccess:{...weak.onSuccess,damage:resistance+1}};
 const stopped=applyDimensionalWard(s,'a',p,overflow,true,scene);
 assert.equal(stopped.report.absorbed,1);assert.equal(stopped.plan.onSuccess.damage,resistance);
 const final=applyIntrinsicDurability(s,'a',scene,stopped.plan,true).plan.onSuccess;
 assert.equal(final.damage,0);assert.equal(final.injury,undefined);assert.equal(final.fatal,false);
 assert.equal(m(s).sru,before-3);assert.equal(m(s).strain,stress+2);
 const strong={onSuccess:{damage:resistance+p.strength*4,damageKind:'magical'}};
 const damaged=structuredClone(s);m(damaged).integrity=Math.floor(l(damaged).integrity/2);
 const impaired=applyDimensionalWard(damaged,'a',p,strong,true,scene);assert.ok(impaired.report.absorbed<=Math.floor(p.strength/2));
 const hit=applyDimensionalWard(s,'a',p,strong,true,scene);
 assert.ok(hit.report.absorbed>0&&hit.plan.onSuccess.damage>0);
 assert.equal(hit.report.absorbed+hit.plan.onSuccess.damage,strong.onSuccess.damage);assert.ok(hit.report.absorbed>impaired.report.absorbed);
 const reserve=m(s).sru;assert.equal(applyDimensionalWard(s,'a',{...p,committedSru:reserve},overflow,true,scene).report,undefined);
 assert.equal(m(s).sru,reserve);validateDimensional(s);
});

test('actual lattice repair restores ward capacity and remains an urgent defensive choice without strain',async()=>{
 const {recoveryDefinition,relevantRecovery,recoveryUrgency}=await import('./combat-endurance.mjs');
 const s=seventh('SS',null,true);refill(s);
 const scene={location:'yard',combatImpact:true},ward=prepareDimensionalWard(s,'a',scene,1),hit={onSuccess:{damage:(intrinsicDurability(s,'a').magical??0)+ward.strength*4,damageKind:'magical'}};
 m(s).integrity=Math.floor(l(s).integrity/4);m(s).strain=0;
 const repair=t('stabilize',{effort:4,seconds:4}),d=recoveryDefinition(s,'a',repair),p=plan(s,repair);
 assert.ok(p.repair>0);assert.equal(p.relief,0);
 assert.ok(recoveryUrgency(s,'a',d,{dimensional:p})>=70);
 assert.equal(relevantRecovery(s,'a',d,new Map([['observed',{kind:'magical'}]])),true);
 const worn=structuredClone(s),before=applyDimensionalWard(worn,'a',ward,hit,true,scene).report?.absorbed??0;
 const reserve=m(s).sru,mana=s.actors.a.mana,integrity=m(s).integrity;
 act(s,repair);assert.equal(m(s).integrity,integrity+p.repair);assert.equal(m(s).sru,reserve);assert.equal(s.actors.a.mana,mana-p.action.cost);
 const restored=prepareDimensionalWard(s,'a',scene,1);assert.ok(restored);
 const after=applyDimensionalWard(s,'a',restored,hit,true,scene);assert.ok(after.report.absorbed>before);validateDimensional(s);
});
