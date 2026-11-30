import {test} from 'node:test';
import assert from 'node:assert/strict';
import {candidateDimensionalLaw,withIntermediateDimensional,withAdvancedDimensional,attainments,latticeCounts,registerDimensional,validateDimensional,validateDimensionalTarget,prepareDimensional,applyDimensional,dimensionalView} from './dimensional.mjs';
import {prepareTravel} from './travel-law.mjs';
function setup(profile='F'){
 const actor={location:'yard',mana:10000,knowledge:['fact-west','fact-east','fact-road'],living:{health:{hp:100,injuries:[]}}};
 const s={time:0,rng:123456789,actors:{a:actor},targets:{road:{location:'yard',progress:0,travel:{to:'east',cost:3,seconds:20,knowledge:'fact-road',requires:['walk']}},back:{location:'east',progress:0,travel:{to:'yard',cost:3,seconds:20,knowledge:'fact-road',requires:['walk']}}},world:{entities:{west:{},east:{},road:{}},facts:{'fact-west':{entityId:'west',kind:'fact'},'fact-east':{entityId:'east',kind:'fact'},'fact-road':{entityId:'road',kind:'fact'}}}};
 registerDimensional(s,{dimensionalLaws:{da:withAdvancedDimensional(withIntermediateDimensional(candidateDimensionalLaw()))},dimensionalAnchors:{west:{law:'da',location:'yard',fact:'fact-west'},east:{law:'da',location:'east',fact:'fact-east'}},dimensionalEnroll:{a:{law:'da',talent:{group:'spatial',disciplines:['dimensional'],profile}}}});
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

import {prepareDimensionalWard,applyDimensionalWard} from './dimensional-middle.mjs';
import {validateGoods,prepareGoods,applyGoods} from './goods.mjs';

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

import {prepareSanctuaryWard,validateSanctuaryAccess} from './dimensional-advanced.mjs';

function advanced(){
 const s=extended();s.world.entities.west2={};s.world.facts['fact-west2']={entityId:'west2',kind:'fact'};s.actors.a.knowledge.push('fact-west2');
 s.actors.b={location:'far-realm',mana:10,knowledge:[],living:{health:{hp:100,injuries:[]}}};
 registerDimensional(s,{dimensionalAnchors:{west2:{law:'da',location:'yard',fact:'fact-west2'}}});validateDimensional(s);return s;
}
const localRaise=(s,subject)=>here(s,'raise-boundary',{subject});
const shelter=(s,subject)=>here(s,'establish-sanctuary',{subject,seconds:4});
const realm=(s,anchor)=>here(s,'realmwalk',{subject:'rift',anchor,seconds:6});
const sovereign=(s,subject)=>here(s,'assert-spatial-authority',{subject,seconds:4});
const dominion=s=>here(s,'establish-dominion',{subject:'west',other:'west2',seconds:6});
function prepareXI(s){reachMid(s,10);openHere(s,'junction',60);openHere(s,'boundary',60);openHere(s,'chamber',4);learn(s,'sanctuary');refill(s);act(s,here(s,'attune-anchor',{subject:'far'}));refill(s);act(s,localRaise(s,'far'));return s;}
function prepareXII(s){openHere(s,'anchor',16);openHere(s,'junction',72);learn(s,'realmwalking');refill(s);return s;}
function prepareXIII(s){openHere(s,'junction',96);openHere(s,'boundary',72);openHere(s,'chamber',5);learn(s,'authority');refill(s);return s;}
function prepareXIV(s){openHere(s,'anchor',24);openHere(s,'junction',108);openHere(s,'boundary',84);openHere(s,'chamber',6);learn(s,'dominion');refill(s);act(s,here(s,'attune-anchor',{subject:'west2'}));refill(s);if(m(s).authority)act(s,here(s,'release-spatial-authority',{subject:'west'}));act(s,sovereign(s,'west'));act(s,localRaise(s,'west'));act(s,shelter(s,'west'));refill(s);return s;}
const channel=s=>({...use('weave','west',s.actors.a.location),dimensionalUse:{law:'da',application:'weave',anchor:'west',authority:true}});
function reachAdv(s,n){prepareXI(s);act(s,shelter(s,'far'));if(n===11)return s;prepareXII(s);s.dimensionalRifts.rift.closesAt=s.time;act(s,realm(s,'far'));if(n===12)return s;prepareXIII(s);act(s,sovereign(s,'west'));if(n===13)return s;prepareXIV(s);act(s,channel(s));act(s,dominion(s));return s;}
const hazard=(owner='a',anchor='far',location='far-realm')=>({location,progress:0,physical:{onSuccess:{damage:15,damageKind:'environment'}},sanctuaryAccess:{owner,anchor}});
test('advanced law is opt-in and earlier profiles cannot use advanced actions or authority',()=>{const s=advanced();assert.equal(l(s).maxAttainment,14);assert.throws(()=>withAdvancedDimensional(l(s)),/builder/);const old=setup();old.dimensionalLaws.da=withIntermediateDimensional(candidateDimensionalLaw());assert.throws(()=>validateDimensionalTarget(old,t('establish-sanctuary',{subject:'west',seconds:4})),/advanced dimensional law/);assert.throws(()=>validateDimensionalTarget(old,{...use('orient'),dimensionalUse:{law:'da',application:'orient',authority:true}}),/invalid dimensional use/);});
test('natural Rift history is earned by actual crossing; sanctuary needs active matching boundary and structural proof',()=>{const s=prepareXI(advanced());assert.deepEqual(m(s).riftHistory,['rift']);const before=m(s).sru;act(s,shelter(s,'far'),false);assert.equal(m(s).sanctuary,undefined);assert.equal(v(s).attainment.number,10);assert.equal(m(s).sru,before-22);refill(s);act(s,shelter(s,'far'));assert.equal(v(s).attainment.number,11);assert.equal(m(s).sanctuary.remaining,4);assert.equal(m(s).sanctuary.until,s.time+120);});
test('prepaid sanctuary protects independent local actors from environmental harm without charging creator again',()=>{const s=reachAdv(advanced(),11),x=hazard(),before=m(s).sru;validateSanctuaryAccess(s,x);const p=prepareDimensionalWard(s,'b',x,2);assert.ok(p?.sanctuary);const original={onSuccess:{damage:15,damageKind:'environment',injury:{site:'arm'}}};const r=applyDimensionalWard(s,'b',p,original,true);assert.equal(r.plan.onSuccess.damage,7);assert.deepEqual(r.plan.onSuccess.injury,{site:'arm'});assert.equal(r.report.remaining,3);assert.equal(m(s).sru,before);assert.equal(applyDimensionalWard(s,'b',p,{onSuccess:{damage:15,damageKind:'kinetic'}},true).report,undefined);assert.equal(m(s).sanctuary.remaining,3);for(let i=0;i<3;i++)applyDimensionalWard(s,'b',prepareDimensionalWard(s,'b',x,2),original,true);assert.equal(prepareDimensionalWard(s,'b',x,2),null);});
test('shelter eligibility, expiry and exclusive access are validated',()=>{const s=reachAdv(advanced(),11),x=hazard();assert.throws(()=>validateSanctuaryAccess(s,{...x,formationAccess:{}}),/sanctuary access/);assert.throws(()=>validateSanctuaryAccess(s,hazard('a','west','far-realm')),/sanctuary access/);assert.equal(prepareSanctuaryWard(s,'b',x,121),null);s.actors.b.location='yard';assert.equal(prepareSanctuaryWard(s,'b',x,2),null);s.actors.b.location='far-realm';s.time=m(s).sanctuary.until;assert.equal(prepareSanctuaryWard(s,'b',x,2),null);});
test('realmwalking requires witnessed Rift and both attuned endpoints; failed passage does not move',()=>{const s=reachAdv(advanced(),11);prepareXII(s);s.dimensionalRifts.rift.closesAt=s.time;const x=realm(s,'far'),history=m(s).riftHistory;m(s).riftHistory=[];assert.equal(plan(s,x).reason,'dimensional-capability');m(s).riftHistory=history;m(s).anchors=m(s).anchors.filter(k=>k!=='west');assert.equal(plan(s,x).reason,'dimensional-capability');m(s).anchors.push('west');s.actors.a.living.health.injuries=[{blocks:['walk']}];assert.equal(plan(s,x).reason,'physical-capability');s.actors.a.living.health.injuries=[];const before=m(s).sru;act(s,x,false);assert.equal(s.actors.a.location,'far-realm');assert.equal(m(s).sru,before-26);assert.equal(v(s).attainment.number,11);refill(s);act(s,x);assert.equal(s.actors.a.location,'yard');assert.equal(v(s).attainment.number,12);});
test('sovereignty boosts actual eligible spatial applications with extra resources and records only successful use',()=>{const s=reachAdv(advanced(),13);refill(s);const x=channel(s),ordinary=use('weave','west'),p=plan(s,x),base=plan(s,ordinary);assert.equal(p.modifier,base.modifier+4);assert.equal(p.sru,base.sru+2);assert.equal(p.strain,base.strain+1);act(s,x,false);assert.equal(m(s).authority.used,false);assert.equal(m(s).authorityUsed,undefined);act(s,x);assert.equal(m(s).authority.used,true);assert.equal(m(s).authorityUsed,'west');s.time=m(s).authority.until;assert.equal(plan(s,x).reason,'dimensional-capability');});
test('dominion demands two local anchors, active sanctuary and actual current authority use',()=>{const s=reachAdv(advanced(),13);prepareXIV(s);const x=dominion(s);assert.equal(plan(s,x).reason,'dimensional-capability');act(s,channel(s));assert.equal(plan(s,x).reason,undefined);m(s).anchors=m(s).anchors.filter(k=>k!=='west2');assert.equal(plan(s,x).reason,'dimensional-capability');m(s).anchors.push('west2');assert.throws(()=>validateDimensionalTarget(s,here(s,'establish-dominion',{subject:'west',other:'east',seconds:6})),/advanced dimensional action/);const until=m(s).authority.until;act(s,x);assert.equal(v(s).attainment.number,14);assert.equal(m(s).sanctuary.remaining,6);assert.equal(m(s).sanctuary.until,until);});
test('dominion replaces sanctuary without refund and protects kinetic and magical damage but not spiritual backlash',()=>{const s=reachAdv(advanced(),14);s.actors.b.location='yard';const x=hazard('a','west','yard'),before=m(s).sru;for(const damageKind of ['kinetic','magical','environment']){const p=prepareDimensionalWard(s,'b',x,2);assert.equal(applyDimensionalWard(s,'b',p,{onSuccess:{damage:14,damageKind}},true).plan.onSuccess.damage,4);}for(const damageKind of ['spiritual','backlash']){const p=prepareDimensionalWard(s,'b',x,2);assert.equal(applyDimensionalWard(s,'b',p,{onSuccess:{damage:14,damageKind}},true).report,undefined);}assert.equal(m(s).sanctuary.remaining,3);assert.equal(m(s).sru,before);});
test('persistent structure references block anchor release until their explicit release; renewal requires new authority use',()=>{const s=reachAdv(advanced(),14);assert.equal(plan(s,here(s,'release-anchor',{subject:'west2'})).reason,'dimensional-capability');act(s,here(s,'release-sanctuary',{subject:'west'}));act(s,here(s,'release-anchor',{subject:'west2'}));assert.equal(m(s).anchors.includes('west2'),false);act(s,here(s,'release-spatial-authority',{subject:'west'}));refill(s);act(s,sovereign(s,'west'));assert.equal(m(s).authority.used,false);assert.equal(m(s).authorityUsed,'west');validateDimensional(s);});
test('complete fourteen-Attainment trajectory preserves earlier state and validates earned proofs',()=>{const s=reachAdv(advanced(),14);assert.equal(v(s).attainment.number,14);assert.equal(v(s).attainment.next,'Inner World Attainment');assert.deepEqual(m(s).proofs,['awaken','orient','anchor','weave','fold','passage','boundary','pocket','navigation','rift','sanctuary','realmwalk','sovereign','dominion']);assert.equal(v(s).pocket.capacity,48);assert.equal(s.actors.a.location,'yard');validateDimensional(s);m(s).authorityUsed='unknown';assert.throws(()=>validateDimensional(s),/dimensional actor/);});

test('a finite rift deposit requires earned native traversal, matching endpoint and learned rift knowledge',()=>{
 const s=advanced();s.world.entities.seam={};
 s.goods.items.crystal={name:'Rift crystal',kind:'material',material:{grade:8,rarity:'rare',purity:90,condition:100,origin:'Far realm',form:'crystal',properties:{spatial:180},traits:[]}};
 s.goods.stocks.seam={crystal:4};
 const target={location:'far-realm',progress:0,goods:{kind:'gather',item:'crystal',vendor:'seam',quantity:2,price:0,dc:0,cost:0,seconds:3,uses:4,rift:'rift'}};
 s.targets.seam=target;validateGoods(s);
 const req={actorId:'a',intent:'gather',targetId:'seam'};
 assert.equal(prepareGoods(s,s.actors.a,target,req).reason,'rift-resource-access');
 reachMid(s,10);assert.equal(s.actors.a.location,'far-realm');assert.deepEqual(m(s).riftHistory,['rift']);
 const hidden=structuredClone(s);hidden.actors.a.knowledge=hidden.actors.a.knowledge.filter(k=>k!=='fact-rift');assert.equal(prepareGoods(hidden,hidden.actors.a,hidden.targets.seam,req).reason,'rift-resource-access');
 for(let i=0;i<2;i++){const p=prepareGoods(s,s.actors.a,target,req);assert.equal(p.reason,undefined);s.time+=p.action.seconds;applyGoods(s,req,p,true);}
 assert.equal(s.goods.stocks.a.crystal,4);assert.equal(s.goods.stocks.seam.crystal,undefined);assert.equal(prepareGoods(s,s.actors.a,target,req).reason,'stock');validateGoods(s);validateDimensional(s);
 const invalid=structuredClone(s);invalid.targets.seam.location='east';assert.throws(()=>validateGoods(invalid),/invalid rift resource target/);
});

import {validConvergence,nativeCreationReady,prepareCreationPrecision} from './creation-convergence.mjs';
test('Rift-experienced manufacturing requires actual traversal and learned native fact, not enrollment or generic rank',()=>{
 const s=advanced(),creation={native:[{system:'dimensional',subject:'rift',minimum:10,application:'weave'}]},recipe={creation};
 assert.equal(validConvergence(s,recipe),true);assert.equal(nativeCreationReady(s,'a',creation),false);
 reachMid(s,10);assert.equal(nativeCreationReady(s,'a',creation),true);
 assert.equal(nativeCreationReady(s,'b',creation),false);
 const noFact=structuredClone(s);noFact.actors.a.knowledge=noFact.actors.a.knowledge.filter(k=>k!=='fact-rift');assert.equal(nativeCreationReady(noFact,'a',creation),false);
 const damaged=structuredClone(s);damaged.dimensional.a.integrity=0;assert.equal(nativeCreationReady(damaged,'a',creation),false);
 assert.equal(nativeCreationReady(s,'a',{native:[{...creation.native[0],minimum:11}]}),false);
 assert.equal(validConvergence(s,{creation:{native:[{system:'dimensional',subject:'rift',minimum:9}]}}),false);
 // Arrival does not attune the destination. Earn the local anchor before weaving.
 refill(s);act(s,here(s,'attune-anchor',{subject:'far'}));refill(s);s.goods??={items:{},recipes:{},stocks:{}};s.goods.recipes??={};s.goods.recipes.spatial=recipe;
 const target={location:s.actors.a.location,goods:{seconds:10,cost:2,dc:1}},craft={actorId:'a',intent:'craft'};
 const before=structuredClone(s),prepared=prepareCreationPrecision(s,craft,target,{recipe:'spatial'},{prepareDimensional});assert.equal(prepared.reason,undefined,JSON.stringify(prepared));assert.deepEqual(s,before);
 const receipt=applyDimensional(s,craft,prepared.dimensional,true);assert.equal(receipt.kind,'weave');assert.ok(receipt.sruDelta<0);assert.equal(m(s).proofs.length,10);assert.equal(s.actors.a.location,before.actors.a.location);validateDimensional(s);
 const depleted=structuredClone(before);depleted.dimensional.a.sru=0;assert.equal(prepareCreationPrecision(depleted,craft,target,{recipe:'spatial'},{prepareDimensional}).reason,'spatial-resonance');
 const unanchored=structuredClone(before);unanchored.dimensional.a.anchors=[];assert.equal(prepareCreationPrecision(unanchored,craft,target,{recipe:'spatial'},{prepareDimensional}).reason,'creation-spatial-workshop');
});

test('prepaid shared sanctuary arbitrates the last charge between independently prepared beneficiaries at delivery',()=>{
 const s=reachAdv(advanced(),11),x=hazard(),owner=m(s),physical={onSuccess:{damage:15,damageKind:'environment'}};
 s.actors.c=structuredClone(s.actors.b);
 const a=prepareDimensionalWard(s,'b',x,2),b=prepareDimensionalWard(s,'c',x,2),before=owner.sru;
 assert.ok(a&&b);owner.sanctuary.remaining=1;
 // A ward prepared for one beneficiary cannot be passed to another.
 assert.equal(applyDimensionalWard(s,'c',a,physical,true).report,undefined);
 const moved=structuredClone(s);moved.actors.b.location='yard';
 assert.equal(applyDimensionalWard(moved,'b',a,physical,true).report,undefined);assert.equal(m(moved).sanctuary.remaining,1);
 const expired=structuredClone(s);expired.time=owner.sanctuary.until+1;
 assert.equal(applyDimensionalWard(expired,'b',a,physical,true).report,undefined);assert.equal(m(expired).sanctuary.remaining,1);
 const replacement=structuredClone(s);m(replacement).sanctuary.until++;
 assert.equal(applyDimensionalWard(replacement,'b',a,physical,true).report,undefined);
 s.time+=2;assert.equal(applyDimensionalWard(s,'b',a,physical,true).report.remaining,0);
 assert.equal(applyDimensionalWard(s,'c',b,physical,true).report,undefined);assert.equal(owner.sru,before);validateDimensional(s);
});
