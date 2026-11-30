import {test} from 'node:test';
import assert from 'node:assert/strict';
import {candidateDimensionalLaw,withIntermediateDimensional,withAdvancedDimensional,attainments,latticeCounts,registerDimensional,validateDimensional,validateDimensionalTarget,prepareDimensional,applyDimensional,dimensionalView} from './dimensional.mjs';
import {prepareTravel} from './travel-law.mjs';
import {fixture,resolve,validate,view} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {decode} from './cloud-adapter.mjs';
// The existing compact native training trajectory can also run through the
// actual shared resolver. No proof, native reserve or roll is seeded.
const envelope=(s,intent,extra={})=>({requestId:'exp-'+s.revision+'-'+intent,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent,...extra});
function engineStep(s,intent,targetId){const request=envelope(s,intent,{actorId:'a',targetId}),out=resolve(s,request,'player');assert.equal(out.result.status,'committed',JSON.stringify({targetId,result:out.result}));assert.equal(out.result.success,true,JSON.stringify({targetId,result:out.result}));Object.assign(s,out.state);return out.result;}
function engineRegister(s,inputs){const out=resolve(s,envelope(s,'gm-register',{inputs}),'gm');assert.equal(out.result.status,'committed',JSON.stringify(out.result));Object.assign(s,out.state);}
function engineNative(s,target){const id='exp-native-'+s.revision;const definition=structuredClone(target);if(definition.context)definition.context.description='Exercise the local spatial capability.';engineRegister(s,{targets:{[id]:definition}});return engineStep(s,target.context?'attempt':'cultivate-dimensional',id);}
function setup(profile='F'){
 const actor={location:'yard',mana:10000,knowledge:['fact-west','fact-east','fact-road'],living:{health:{hp:100,injuries:[]}}};
 const s={time:0,rng:123456789,actors:{a:actor},targets:{road:{location:'yard',progress:0,travel:{to:'east',cost:3,seconds:20,knowledge:'fact-road',requires:['walk']}},back:{location:'east',progress:0,travel:{to:'yard',cost:3,seconds:20,knowledge:'fact-road',requires:['walk']}}},world:{entities:{west:{},east:{},road:{}},facts:{'fact-west':{entityId:'west',kind:'fact'},'fact-east':{entityId:'east',kind:'fact'},'fact-road':{entityId:'road',kind:'fact'}}}};
 registerDimensional(s,{dimensionalLaws:{da:withIntermediateDimensional(candidateDimensionalLaw())},dimensionalAnchors:{west:{law:'da',location:'yard',fact:'fact-west'},east:{law:'da',location:'east',fact:'fact-east'}},dimensionalEnroll:{a:{law:'da',talent:{group:'spatial',disciplines:['dimensional'],profile}}}});
 validateDimensional(s);return s;
}
const t=(kind,extra={},location='yard')=>({location,progress:0,dimensional:{law:'da',kind,seconds:2,dc:1,...extra}});
const use=(application,anchor,location='yard')=>({location,progress:0,context:{actorId:'a',seconds:4,cost:1,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},dimensionalUse:{law:'da',application,...(anchor?{anchor}:{})}});
const q={actorId:'a'},m=s=>s.dimensional.a,l=s=>s.dimensionalLaws.da,v=s=>dimensionalView(s,'a').dimensional,plan=(s,t)=>prepareDimensional(s,q,t);
function act(s,t,success=true){if(s.schema===2){assert.equal(success,true);return engineNative(s,t);}validateDimensionalTarget(s,t);const p=plan(s,t);assert.equal(p.reason,undefined,JSON.stringify({target:t,plan:p}));assert.ok(s.actors.a.mana>=p.action.cost);s.actors.a.mana-=p.action.cost;s.time+=p.action.seconds;const r=applyDimensional(s,q,p,success);if(success&&p.travel)s.actors.a.location=p.travel.to;validateDimensional(s);return r;}
function refill(s){if(m(s).strain||m(s).integrity<l(s).integrity)act(s,t('stabilize',{effort:10,seconds:10},s.actors.a.location));if(m(s).sru<v(s).resonance.capacity)act(s,t('recover',{effort:10,seconds:10},s.actors.a.location));}
function opens(s,g,n){for(let i=1;i<=n;i++)if(!m(s).open.includes(g+'-'+i)){refill(s);act(s,t('open-position',{subject:g+'-'+i}));}}
function study(s,subject){refill(s);act(s,t('study',{subject,effort:6,seconds:6}));}
function walk(s,target){if(s.schema===2)return engineStep(s,'move',target);const p=prepareTravel(s.actors.a,s.targets[target]);assert.equal(p.reason,undefined);s.actors.a.location=p.to;s.actors.a.mana-=p.action.cost;s.time+=p.action.seconds;}
function reach(s,n){if(n>=1)act(s,t('awaken'));if(n>=2){opens(s,'axis',6);opens(s,'facet',6);study(s,'orientation');refill(s);act(s,use('orient'));}if(n>=3){opens(s,'pathway',6);opens(s,'anchor',4);study(s,'anchoring');refill(s);act(s,t('attune-anchor',{subject:'west'}));}if(n>=4){opens(s,'facet',12);opens(s,'pathway',12);opens(s,'junction',6);study(s,'fabric');refill(s);act(s,use('weave','west'));}if(n>=5){opens(s,'junction',12);opens(s,'boundary',6);study(s,'folding');refill(s);act(s,use('fold','west'));}if(n>=6){opens(s,'boundary',12);opens(s,'chamber',1);study(s,'passage');walk(s,'road');refill(s);act(s,t('attune-anchor',{subject:'east'},'east'));walk(s,'back');refill(s);act(s,t('traverse',{subject:'west',other:'east',route:'road',seconds:4}));}return s;}

import {prepareDimensionalWard,applyDimensionalWard} from './dimensional-middle.mjs';
import {validateGoods,prepareGoods} from './goods.mjs';

function extended(){
 const s=setup();s.world.entities.vault={};s.world.entities.rift={};s.world.entities.far={};
 s.world.facts['fact-rift']={entityId:'rift',kind:'fact'};s.world.facts['fact-far']={entityId:'far',kind:'fact'};
 s.actors.a.knowledge.push('fact-rift','fact-far','fact-leg2');
 s.goods={items:{ore:{name:'Ore',kind:'material'},gem:{name:'Gem',kind:'material'}},recipes:{},stocks:{a:{ore:30},vault:{}}};
 s.targets.leg1={location:'east',progress:0,travel:{to:'middle',cost:2,seconds:20,knowledge:'fact-road',requires:['walk']}};
 s.targets.leg2={location:'middle',progress:0,travel:{to:'yard',cost:4,seconds:20,knowledge:'fact-leg2',requires:['walk']}};
 registerDimensional(s,{dimensionalAnchors:{far:{law:'da',location:'far-realm',fact:'fact-far'}},dimensionalPockets:{vault:{law:'da',owner:'a'}},dimensionalRifts:{rift:{law:'da',from:'west',to:'far',fact:'fact-rift',opensAt:0,closesAt:1000000,requires:['walk'],mana:5}}});
 validateDimensional(s);validateGoods(s);return s;
}
const here=(s,k,extra={})=>t(k,extra,s.actors.a.location);
function openHere(s,g,n){for(let i=1;i<=n;i++)if(!m(s).open.includes(g+'-'+i)){refill(s);act(s,here(s,'open-position',{subject:g+'-'+i}));}}
function learn(s,k){refill(s);act(s,here(s,'study',{subject:k,effort:6,seconds:6}));}
function boundaryReady(s){reach(s,6);openHere(s,'pathway',24);openHere(s,'junction',24);openHere(s,'boundary',24);learn(s,'boundary');refill(s);return s;}
const raise=s=>here(s,'raise-boundary',{subject:s.actors.a.location==='east'?'east':'west'});
const form=s=>here(s,'form-pocket',{subject:'vault',anchor:'east',seconds:4});
function reachMid(s,n){
 boundaryReady(s);act(s,raise(s));if(n===7)return s;
 openHere(s,'pathway',30);openHere(s,'junction',30);openHere(s,'boundary',30);openHere(s,'chamber',2);learn(s,'containment');refill(s);if(m(s).boundary.until>s.time)act(s,here(s,'release-boundary',{subject:'east'}));act(s,raise(s));act(s,form(s));if(n===8)return s;
 openHere(s,'pathway',36);openHere(s,'anchor',8);openHere(s,'junction',36);learn(s,'navigation');refill(s);act(s,here(s,'navigate',{subject:'east',other:'west',routes:['leg1','leg2'],seconds:8}));if(n===9)return s;
 openHere(s,'pathway',48);openHere(s,'junction',48);openHere(s,'boundary',48);openHere(s,'chamber',3);learn(s,'rift');refill(s);act(s,here(s,'cross-rift',{subject:'rift',seconds:6}));return s;
}
const store=(s,amount=8,item='ore')=>here(s,'store-pocket',{subject:'vault',anchor:'east',item,amount});
const retrieve=(s,amount=8,item='ore')=>here(s,'retrieve-pocket',{subject:'vault',anchor:'east',item,amount});
test('intermediate law is opt-in and all six previous stages remain valid',()=>{const s=extended();assert.equal(l(s).maxAttainment,10);assert.throws(()=>withIntermediateDimensional(l(s)),/builder/);reach(s,6);assert.equal(v(s).attainment.number,6);assert.equal(v(s).attainment.implementedThrough,10);const old=setup();old.dimensionalLaws.da=candidateDimensionalLaw();assert.throws(()=>validateDimensionalTarget(old,t('raise-boundary',{subject:'west'})),/intermediate dimensional law/);});
test('boundary proof requires local attunement, full anatomy and learned principle; failed establishment spends SRU',()=>{const s=extended();reach(s,6);assert.equal(plan(s,raise(s)).reason,'dimensional-capability');openHere(s,'pathway',24);openHere(s,'junction',24);openHere(s,'boundary',24);refill(s);assert.equal(plan(s,raise(s)).reason,'dimensional-capability');learn(s,'boundary');refill(s);const before=m(s).sru;act(s,raise(s),false);assert.equal(m(s).sru,before-12);assert.equal(m(s).boundary,undefined);assert.equal(v(s).attainment.number,6);refill(s);act(s,raise(s));assert.equal(v(s).attainment.number,7);assert.equal(m(s).boundary.until,s.time+60);});
test('anchored boundary absorbs eligible damage once, preserves injuries and pays native costs',()=>{const s=reachMid(extended(),7),before=m(s).sru,strain=m(s).strain,injury={site:'arm',description:'cut'};const hazard={location:'east'},p=prepareDimensionalWard(s,'a',hazard,2);assert.ok(p);const physical={onFailure:{damage:10,damageKind:'kinetic',injury}};const r=applyDimensionalWard(s,'a',p,physical,false);assert.equal(r.plan.onFailure.damage,4);assert.deepEqual(r.plan.onFailure.injury,injury);assert.equal(r.report.absorbed,6);assert.equal(m(s).sru,before-3);assert.equal(m(s).strain,strain+2);assert.equal(physical.onFailure.damage,10);assert.equal(applyDimensionalWard(s,'a',p,{onFailure:{damage:10,damageKind:'spiritual'}},false).report,undefined);assert.equal(m(s).sru,before-3);});
test('boundary locality, expiry, strain, release and anchor dependencies enforced',()=>{const s=reachMid(extended(),7);assert.equal(prepareDimensionalWard(s,'a',{location:'yard'},2),null);assert.equal(prepareDimensionalWard(s,'a',{location:'east'},61),null);assert.equal(plan(s,here(s,'release-anchor',{subject:'east'})).reason,'dimensional-capability');s.time=m(s).boundary.until;assert.equal(prepareDimensionalWard(s,'a',{location:'east'},1),null);act(s,here(s,'release-boundary',{subject:'east'}));act(s,here(s,'release-anchor',{subject:'east'}));assert.equal(m(s).anchors.includes('east'),false);});
test('pocket formation requires earned containment and live boundary, and creates no goods',()=>{const s=reachMid(extended(),7);assert.equal(plan(s,form(s)).reason,'dimensional-capability');openHere(s,'pathway',30);openHere(s,'junction',30);openHere(s,'boundary',30);openHere(s,'chamber',2);learn(s,'containment');refill(s);assert.equal(plan(s,form(s)).reason,'dimensional-capability');act(s,raise(s));act(s,form(s),false);assert.equal(m(s).pocket,undefined);assert.deepEqual(s.goods.stocks.vault,{});refill(s);act(s,form(s));assert.equal(v(s).attainment.number,8);assert.equal(v(s).pocket.capacity,16);assert.deepEqual(v(s).pocket.items,{});});
test('pocket transfers conserve shared ledger stock; failed transfer pays resources only; capacity enforced',()=>{const s=reachMid(extended(),8);refill(s);act(s,store(s),false);assert.equal(s.goods.stocks.a.ore,30);assert.equal(s.goods.stocks.vault.ore,undefined);act(s,store(s));act(s,store(s));assert.equal(s.goods.stocks.a.ore,14);assert.equal(s.goods.stocks.vault.ore,16);assert.equal(plan(s,store(s,1)).reason,'stock');act(s,retrieve(s,5));assert.equal(s.goods.stocks.a.ore,19);assert.equal(s.goods.stocks.vault.ore,11);assert.equal(v(s).pocket.used,11);validateGoods(s);});
test('pocket stock cannot be ordinary vendor stock or share institutional site identity',()=>{const s=reachMid(extended(),8);refill(s);act(s,store(s));const trade={location:'east',progress:0,goods:{kind:'gather',item:'ore',vendor:'vault',quantity:1,price:0,cost:0,seconds:1,dc:0,uses:1}};assert.ok(prepareGoods(s,s.actors.a,trade,{actorId:'a',intent:'gather'}).reason);s.targets.theft=trade;assert.throws(()=>validateGoods(s),/trade target/);delete s.targets.theft;s.runicSites={vault:{}};assert.throws(()=>validateDimensional(s),/invalid dimensional pocket/);});
test('navigation requires directed noncyclic route, learned navigation and each leg knowledge/physical gate',()=>{const s=reachMid(extended(),8);openHere(s,'pathway',36);openHere(s,'anchor',8);openHere(s,'junction',36);learn(s,'navigation');refill(s);const nav=here(s,'navigate',{subject:'east',other:'west',routes:['leg1','leg2'],seconds:8});s.actors.a.knowledge=s.actors.a.knowledge.filter(x=>x!=='fact-leg2');assert.equal(plan(s,nav).reason,'route-unknown');s.actors.a.knowledge.push('fact-leg2');assert.throws(()=>validateDimensionalTarget(s,here(s,'navigate',{subject:'east',other:'west',routes:['leg2','leg1'],seconds:8})),/intermediate dimensional action/);const p=plan(s,nav);assert.equal(p.action.cost,6);act(s,nav,false);assert.equal(s.actors.a.location,'east');refill(s);act(s,nav);assert.equal(s.actors.a.location,'yard');assert.equal(v(s).attainment.number,9);});
test('Rift traversal respects knowledge, open window, physical function and failure before movement',()=>{const s=reachMid(extended(),9);openHere(s,'pathway',48);openHere(s,'junction',48);openHere(s,'boundary',48);openHere(s,'chamber',3);learn(s,'rift');refill(s);const cross=here(s,'cross-rift',{subject:'rift',seconds:6});s.dimensionalRifts.rift.closesAt=s.time+5;assert.equal(plan(s,cross).reason,'dimensional-capability');const windowStart=s.time+20;Object.assign(s.dimensionalRifts.rift,{opensAt:s.time-10,closesAt:s.time,period:30});validateDimensional(s);assert.equal(plan(s,cross).reason,'dimensional-capability');s.time=windowStart+5;assert.equal(plan(s,cross).reason,'dimensional-capability');s.time=windowStart+30;assert.equal(plan(s,cross).reason,undefined);s.actors.a.knowledge=s.actors.a.knowledge.filter(x=>x!=='fact-rift');assert.equal(plan(s,cross).reason,'dimensional-capability');s.actors.a.knowledge.push('fact-rift');s.actors.a.living.health.injuries=[{blocks:['walk']}];assert.equal(plan(s,cross).reason,'physical-capability');s.actors.a.living.health.injuries=[];act(s,cross,false);assert.equal(s.actors.a.location,'yard');assert.equal(v(s).attainment.number,9);refill(s);const phase=(s.time-s.dimensionalRifts.rift.opensAt)%30;if(phase!==0)s.time+=30-phase;const stable=plan(s,cross);assert.equal(stable.reason,undefined);s.dimensionalRifts.rift.stability={initial:100,loss:25,interval:3};validateDimensional(s);const unstable=plan(s,cross);assert.equal(unstable.reason,undefined);assert.equal(unstable.strain,stable.strain+1);act(s,cross);assert.equal(s.actors.a.location,'far-realm');assert.equal(v(s).attainment.number,10);assert.equal(m(s).anchors.includes('far'),false);});
test('complete earned ten-Attainment trajectory preserves earlier proofs, native resource state and pocket stock',()=>{const s=reachMid(extended(),10);assert.equal(v(s).attainment.number,10);assert.deepEqual(m(s).proofs,['awaken','orient','anchor','weave','fold','passage','boundary','pocket','navigation','rift']);assert.equal(v(s).attainment.next,'Dimensional Sanctuary');assert.equal(v(s).pocket.capacity,24);assert.equal(s.actors.a.location,'far-realm');validateDimensional(s);});

test('rift atlas derives directed connections and schedules without leaking uncharted endpoints or granting traversal',async()=>{
 const {riftAtlasView}=await import('./world-scope.mjs');
 const s=extended(),actor=s.actors.a;
 s.world.entities.rift.name='Charted passage';
 actor.knowledge=actor.knowledge.filter(k=>k!=='fact-rift');assert.deepEqual(riftAtlasView(s,'a'),[]);
 actor.knowledge.push('fact-rift');actor.knowledge=actor.knowledge.filter(k=>k!=='fact-far');
 const first=riftAtlasView(s,'a')[0];assert.equal(first.name,'Charted passage');assert.deepEqual(first.from,{anchor:'west',location:'yard',local:true});assert.equal(first.to,null);assert.equal(first.schedule,'open');
 actor.knowledge.push('fact-far');assert.equal(riftAtlasView(s,'a')[0].to.location,'far-realm');
 assert.equal(plan(s,t('cross-rift',{subject:'rift',seconds:6})).reason,'dimensional-capability');
 s.world.entities['rift-alternate']={name:'Another entrance'};s.world.facts['fact-rift-alternate']={entityId:'rift-alternate',kind:'fact'};
 registerDimensional(s,{dimensionalRifts:{'rift-alternate':{law:'da',from:'east',to:'far',fact:'fact-rift-alternate',opensAt:60,closesAt:120,period:180,requires:['walk'],mana:5}}});
 actor.knowledge.push('fact-rift-alternate');validateDimensional(s);
 assert.equal(riftAtlasView(s,'a').find(x=>x.id==='rift-alternate').schedule,'not-yet-open');
 s.time=60;assert.equal(riftAtlasView(s,'a').find(x=>x.id==='rift-alternate').schedule,'open');
 s.time=120;assert.equal(riftAtlasView(s,'a').find(x=>x.id==='rift-alternate').schedule,'closed');
 assert.equal(riftAtlasView(s,'a').find(x=>x.id==='rift').schedule,'open');
 const closed=riftAtlasView(s,'a').find(x=>x.id==='rift-alternate');assert.equal(closed.nextOpensAt,240);assert.equal(closed.windowClosesAt,120);
 s.time=240;const reopened=riftAtlasView(s,'a').find(x=>x.id==='rift-alternate');assert.equal(reopened.schedule,'open');assert.equal(reopened.windowOpensAt,240);assert.equal(reopened.windowClosesAt,300);assert.equal(reopened.nextOpensAt,420);
 const bad=structuredClone(s);bad.dimensionalRifts['rift-alternate'].period=60;assert.throws(()=>validateDimensional(bad),/invalid dimensional rift/);
 assert.equal(s.dimensional.a.proofs.length,0);assert.equal(actor.location,'yard');
});

test('a newly registered latent rift can be surveyed only while formed; exposure and discovery persist without granting traversal',async()=>{
 const {fixture,resolve,validate,view}=await import('./engine.mjs');
 const {ordinaryHuman}=await import('./living-actor.mjs');
 const {emptyWorld}=await import('./world-registry.mjs');
 const {decode}=await import('./cloud-adapter.mjs');
 let s=fixture('latent-rift');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Surveyor');s.actors.a.attribute=50;
 const entity=(kind,name)=>({kind,name,summary:'A newly observed spatial phenomenon.',links:[]});
 const fact=(entityId,discovery='narrative')=>({entityId,text:'Surveyed '+entityId,kind:'fact',discovery});
 const inputs={entities:{'near-anchor':entity('object','Near landmark'),'far-anchor':entity('object','Far landmark'),fracture:entity('rift','Dawn fracture')},facts:{'fact-near':fact('near-anchor'),'fact-far':fact('far-anchor'),'fact-fracture':fact('fracture','resolved')},dimensionalLaws:{da:withIntermediateDimensional(candidateDimensionalLaw())},dimensionalAnchors:{'near-anchor':{law:'da',location:'yard',fact:'fact-near'},'far-anchor':{law:'da',location:'elsewhere',fact:'fact-far'}},dimensionalRifts:{fracture:{law:'da',from:'near-anchor',to:'far-anchor',fact:'fact-fracture',opensAt:20,closesAt:100,stability:{initial:60,loss:20,interval:10},requires:['walk'],mana:5}},targets:{survey:{location:'yard',progress:0,context:{actorId:'a',description:'Observe a forming fracture from its local landmark.',cost:1,seconds:6,dc:1,uses:1,requiresKnowledge:[],successFacts:['fact-fracture','fact-near'],riftSurvey:'fracture'},physical:{requires:['grip'],onSuccess:{damage:8,damageKind:'environment'},onFailure:{damage:12,damageKind:'environment'}}}}};
 const req=(intent,extra={})=>({requestId:'latent-'+s.revision+'-'+intent,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,...(intent.startsWith('gm-')?{}:{actorId:'a'}),intent,...extra});
 const bad=structuredClone(inputs);bad.targets.survey.location='elsewhere';assert.equal(resolve(s,req('gm-register',{inputs:bad}),'gm').result.status,'rejected');
 const registration=req('gm-register',{inputs}),built=resolve(s,registration,'gm');assert.equal(built.result.status,'committed',JSON.stringify(built.result));s=built.state;assert.deepEqual(resolve(s,registration,'gm').result,built.result);
 const reveal=req('gm-reveal',{inputs:{actorId:'a',facts:['fact-fracture']}});assert.equal(resolve(s,reveal,'gm').result.status,'rejected');
 const survey=()=>req('attempt',{targetId:'survey'});
 const pre=resolve(s,survey(),'player');assert.equal(pre.result.reason,'rift-unavailable');assert.equal(pre.state,s);assert.equal(view(s,'a','player').knownRifts,undefined);
 const expired=structuredClone(s);expired.time=45;const tooLate=resolve(expired,survey(),'player');assert.equal(tooLate.result.reason,'rift-unavailable');assert.equal(tooLate.state,expired);
 s.time=20;const hp=s.actors.a.living.health.hp,mana=s.actors.a.mana,q=survey(),observed=resolve(s,q,'player');assert.equal(observed.result.status,'committed',JSON.stringify(observed.result));assert.equal(observed.result.success,true);s=observed.state;
 assert.equal(s.time,26);assert.equal(s.actors.a.mana,mana-1);assert.equal(s.actors.a.living.health.hp,hp-8);assert.equal(s.actors.a.location,'yard');assert.equal(s.dimensional?.a,undefined);
 const chart=view(s,'a','player').knownRifts[0];assert.equal(chart.stability,60);assert.equal(chart.windowClosesAt,50);assert.equal(chart.to,null);
 assert.deepEqual(resolve(s,q,'player').result,observed.result);assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
 s.time=50;validate(s);assert.equal(view(s,'a','player').knownRifts[0].schedule,'closed');assert.equal(view(s,'a','player').knownRifts[0].stability,0);assert.equal(s.actors.a.knowledge.includes('fact-fracture'),true);
});

test('earned Rift Attainment carries finite cargo through actual crossings, pocket custody and market sale',()=>{
 const s=fixture('native-expedition');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Expedition cartographer');s.actors.a.attribute=100;s.actors.a.mana=10000; // ordinary funding fixture, not native capacity
 const entity=(kind,name)=>({kind,name,summary:name+' expedition record.',links:[]});
 const fact=(entityId,discovery='narrative')=>({entityId,text:'Survey of '+entityId,kind:'fact',discovery});
 const route=(from,to,knowledge)=>({location:from,progress:0,travel:{to,cost:1,seconds:20,knowledge,requires:['walk']}});
 const survey=(location,successFacts)=>({location,progress:0,context:{actorId:'a',description:'Survey the local expedition route.',dc:1,cost:1,seconds:6,uses:1,requiresKnowledge:[],successFacts}});
 const rift=(from,to,fact)=>({law:'da',from,to,fact,opensAt:0,closesAt:1000000,requires:['walk'],mana:5});
 const law=withAdvancedDimensional(withIntermediateDimensional(candidateDimensionalLaw()));
 engineRegister(s,{entities:{west:entity('object','Home anchor'),east:entity('object','Training anchor'),far:entity('object','Far anchor'),road:entity('route','Training route'),rift:entity('rift','Outward rift'),returnrift:entity('rift','Return rift'),vault:entity('object','Personal pocket'),vein:entity('object','Quartz deposit'),market:entity('market','Home exchange')},
 facts:{'fact-west':fact('west'),'fact-east':fact('east'),'fact-road':fact('road'),'fact-leg2':fact('road'),'fact-far':fact('far','resolved'),'fact-rift':fact('rift','resolved'),'fact-return':fact('returnrift','resolved'),'fact-vein':fact('vein','resolved'),'fact-market':fact('market')},
 dimensionalLaws:{da:law},dimensionalEnroll:{a:{law:'da',talent:{group:'spatial',disciplines:['dimensional'],profile:'F'}}},dimensionalAnchors:{west:{law:'da',location:'yard',fact:'fact-west'},east:{law:'da',location:'east',fact:'fact-east'},far:{law:'da',location:'far-realm',fact:'fact-far'}},dimensionalPockets:{vault:{law:'da',owner:'a'}},dimensionalRifts:{rift:rift('west','far','fact-rift'),returnrift:rift('far','west','fact-return')},
 items:{quartz:{name:'Frontier quartz',kind:'material',material:{grade:3,rarity:'uncommon',purity:76,condition:100,origin:'far-realm',properties:{hardness:20,resonance:35},traits:['resonant'],form:'crystal'}}},stocks:{a:{},vault:{},vein:{quartz:6},market:{}},accounts:['a','market'],
 targets:{road:route('yard','east','fact-road'),back:route('east','yard','fact-road'),leg1:route('east','middle','fact-road'),leg2:route('middle','yard','fact-leg2'),chart:survey('yard',['fact-rift','fact-far']),returnchart:survey('far-realm',['fact-return','fact-vein']),cross: t('cross-rift',{subject:'rift',seconds:6}),returncross:t('cross-rift',{subject:'returnrift',seconds:6},'far-realm'),
 gather:{location:'far-realm',progress:0,goods:{kind:'gather',item:'quartz',vendor:'vein',quantity:2,price:0,cost:1,seconds:120,dc:0,uses:3,rift:'rift',requiresKnowledge:['fact-vein']},physical:{requires:['grip'],onSuccess:{damage:8,damageKind:'environment'}}},
 sell:{location:'yard',progress:0,goods:{kind:'sell',item:'quartz',vendor:'market',quantity:2,price:11,cost:0,seconds:300,dc:0,uses:3,requiresKnowledge:['fact-market']}},
 buy:{location:'yard',progress:0,goods:{kind:'buy',item:'quartz',vendor:'market',quantity:2,price:14,cost:0,seconds:60,dc:0,uses:3,requiresKnowledge:['fact-market'],market:{stockTarget:6,minPercent:100,maxPercent:150}}}}});
 s.economy.balances.market=50; // ordinary treasury fixture
 const reveal=resolve(s,envelope(s,'gm-reveal',{inputs:{actorId:'a',facts:['fact-west','fact-east','fact-road','fact-leg2','fact-market']}}),'gm');assert.equal(reveal.result.status,'committed');Object.assign(s,reveal.state);
 const reject=(intent,targetId,reason)=>{const out=resolve(s,envelope(s,intent,{actorId:'a',targetId}),'player');assert.equal(out.result.reason,reason,JSON.stringify(out.result));assert.equal(out.state,s);};
 reject('cultivate-dimensional','cross','dimensional-capability');
 reachMid(s,9);assert.equal(m(s).proofs.length,9);
 openHere(s,'pathway',48);openHere(s,'junction',48);openHere(s,'boundary',48);openHere(s,'chamber',3);learn(s,'rift');refill(s);
 reject('cultivate-dimensional','cross','dimensional-capability');engineStep(s,'attempt','chart');refill(s);
 engineStep(s,'cultivate-dimensional','cross');assert.equal(m(s).proofs.length,10);assert.equal(s.actors.a.location,'far-realm');assert.ok(m(s).riftHistory.includes('rift'));
 reject('cultivate-dimensional','returncross','dimensional-capability');engineStep(s,'attempt','returnchart');refill(s);act(s,here(s,'attune-anchor',{subject:'far'}));
 const hp=s.actors.a.living.health.hp;engineStep(s,'gather','gather');assert.equal(s.goods.stocks.vein.quartz,4);assert.equal(s.goods.stocks.a.quartz,2);assert.ok(s.actors.a.living.health.hp<hp);
 reject('sell','sell','access');refill(s);act(s,here(s,'store-pocket',{subject:'vault',anchor:'far',item:'quartz',amount:2}));
 assert.equal(s.goods.stocks.a.quartz,undefined);assert.equal(s.goods.stocks.vault.quartz,2);
 refill(s);engineStep(s,'cultivate-dimensional','returncross');assert.equal(s.actors.a.location,'yard');assert.ok(m(s).riftHistory.includes('returnrift'));
 reject('sell','sell','stock');refill(s);act(s,here(s,'retrieve-pocket',{subject:'vault',anchor:'west',item:'quartz',amount:2}));
 const request=envelope(s,'sell',{actorId:'a',targetId:'sell'}),sold=resolve(s,request,'player');assert.equal(sold.result.status,'committed',JSON.stringify(sold.result));assert.equal(sold.result.inventory.coinDelta,11);Object.assign(s,sold.state);
 assert.deepEqual(resolve(s,request,'player').result,sold.result);assert.equal(s.goods.stocks.market.quartz,2);assert.equal(s.goods.stocks.a.quartz,undefined);assert.deepEqual(s.goods.stocks.vault,{});assert.equal(s.economy.balances.market,39);assert.equal(s.economy.balances.a,11);
 assert.equal(s.goods.stocks.vein.quartz+s.goods.stocks.market.quartz,6);assert.equal(s.goods.items.quartz.material.origin,'far-realm');reject('buy','buy','funds');
 validate(s);assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);assert.equal(view(s,'a','player').location,'yard');
});

test('earned spatial boundary peers commit direct folds together without borrowing SRU or double-counting time',async()=>{
 const {resolveEncounter}=await import('./engine.mjs');
 for(const mode of ['no-ward','reserved-only','funded-ward','strain-limited']){
 const earned=()=>{
  const n=reachMid(setup(),7);if(mode==='no-ward')act(n,here(n,'release-boundary',{subject:'east'}));refill(n);return n;
 };
 const left=earned(),right=earned();
 const s={...fixture('spatial-reciprocal'),...left,revision:0,history:{}};
 s.world={gm:'gm',entities:Object.fromEntries(Object.keys(left.world.entities).map(k=>[k,{kind:'object',name:k,summary:'Known local landmark',links:[],revision:0}])),facts:Object.fromEntries(Object.entries(left.world.facts).map(([k,v])=>[k,{...v,text:k,discovery:'narrative',revision:0}]))};
 const make=(actor,name,controller,x)=>({...structuredClone(actor),controller,attribute:100,proficiency:2,living:{...ordinaryHuman(name),...actor.living,health:{...ordinaryHuman(name).health,...actor.living.health}},combatCoordinates:{location:'east',x,y:0}});
 s.actors={a:make(left.actors.a,'Spatial practitioner','player',0),b:make(right.actors.a,'Independent peer','world',1)};
 s.dimensional={a:left.dimensional.a,b:right.dimensional.a};
 s.actors.b.agency={personality:{ambition:40,diligence:60,caution:20,compassion:20,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},combatTactics:true};
 const strike=(actorId,opponent)=>({location:'east',progress:0,context:{actorId,description:'Local spatial fold',seconds:5,cost:1,dc:1,uses:1,requiresKnowledge:['fact-east'],successFacts:[]},combat:{kind:'strike',opponent,damage:10,damageKind:'magical',scaling:'native',repeatable:true,reach:2},dimensionalUse:{law:'da',application:'fold',anchor:'east'}});
 s.targets.probe={location:'east',progress:0,context:{actorId:'a',description:'Opening contact',seconds:1,cost:0,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'b',damage:1,damageKind:'kinetic',reach:2,repeatable:true}};
 s.targets.strike=strike('a','b');s.targets.reply=strike('b','a');
 validate(s);const opening=resolve(s,envelope(s,'attempt',{actorId:'a',targetId:'probe'}),'player');assert.equal(opening.result.status,'committed');
 const n=opening.state;
 n.actors.b.agency.goals=[{id:'reply',intent:'attempt',targetId:'reply',motive:'survival',priority:100,repeat:true,done:false}];
 const plans=Object.fromEntries([['a','strike'],['b','reply']].map(([a,id])=>[a,prepareDimensional(n,{actorId:a},n.targets[id])]));
 for(const a of ['a','b']){assert.equal(plans[a].reason,undefined);n.dimensional[a].sru=plans[a].sru+(['funded-ward','strain-limited'].includes(mode)?3:0);if(mode==='strain-limited')n.dimensional[a].strain=n.dimensionalLaws.da.strain-plans[a].strain;assert.equal(n.dimensional[a].proofs.length,7);if(mode!=='no-ward')assert.ok(prepareDimensionalWard(n,a,{location:'east'},5));}
 validate(n);const req=envelope(n,'attempt',{actorId:'a',targetId:'strike'}),out=resolveEncounter(n,req,'player');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));const after=out.state;validate(after);
 assert.equal(out.result.combat.exchange?.simultaneous,true,JSON.stringify(out.result));
 assert.equal(after.time,n.time+5);assert.equal(after.revision,n.revision+2);
 for(const a of ['a','b']){const hit=a==='a'?out.result.combat.exchange.reaction.hit:out.result.combat.hit;const paid=mode==='funded-ward'&&hit?3:0;assert.equal(after.dimensional[a].sru,n.dimensional[a].sru-plans[a].sru-paid,mode+' '+a);assert.equal(after.dimensional[a].strain,n.dimensional[a].strain+plans[a].strain+(paid?2:0),mode+' '+a);assert.deepEqual(after.dimensional[a].proofs,n.dimensional[a].proofs);}
 assert.deepEqual(resolveEncounter(after,req,'player'),{state:after,result:out.result});
 }
});
