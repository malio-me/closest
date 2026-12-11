import {test} from 'node:test';
import assert from 'node:assert/strict';
import {withDimensionalIdentity} from './dimensional-identity.mjs';
import {withDimensionalRefinement} from './dimensional-refinement.mjs';
import {growEmbodiedHealth,growEndurance} from './physical-health.mjs';
import {candidateDimensionalLaw,withIntermediateDimensional,withAdvancedDimensional,withApexDimensional,attainments,latticeCounts,registerDimensional,validateDimensional,validateDimensionalTarget,prepareDimensional,applyDimensional,dimensionalView} from './dimensional.mjs';
import {prepareTravel} from './travel-law.mjs';
function setup(profile='F',current=false){
 const actor={location:'yard',mana:50000,knowledge:['fact-west','fact-east','fact-road'],living:{health:{hp:100,maxHp:100,injuries:[]}}};
 const s={...(current?{embodiedAscension:true}:{}),time:0,rng:123456789,actors:{a:actor},targets:{road:{location:'yard',progress:0,travel:{to:'east',cost:3,seconds:20,knowledge:'fact-road',requires:['walk']}},back:{location:'east',progress:0,travel:{to:'yard',cost:3,seconds:20,knowledge:'fact-road',requires:['walk']}}},world:{entities:{west:{},east:{},road:{}},facts:{'fact-west':{entityId:'west',kind:'fact'},'fact-east':{entityId:'east',kind:'fact'},'fact-road':{entityId:'road',kind:'fact'}}}};
 const law=withApexDimensional(withAdvancedDimensional(withIntermediateDimensional(candidateDimensionalLaw())));
 registerDimensional(s,{dimensionalLaws:{da:current?withDimensionalRefinement(withDimensionalIdentity(law)):law},dimensionalAnchors:{west:{law:'da',location:'yard',fact:'fact-west'},east:{law:'da',location:'east',fact:'fact-east'}},dimensionalEnroll:{a:{law:'da',talent:{group:'spatial',disciplines:['dimensional'],profile},...(current?{focus:'authority'}:{})}}});
 validateDimensional(s);return s;
}
const t=(kind,extra={},location='yard')=>({location,progress:0,dimensional:{law:'da',kind,seconds:2,dc:1,...extra}});
const use=(application,anchor,location='yard')=>({location,progress:0,context:{actorId:'a',seconds:4,cost:1,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},dimensionalUse:{law:'da',application,...(anchor?{anchor}:{})}});
const q={actorId:'a'},m=s=>s.dimensional.a,l=s=>s.dimensionalLaws.da,v=s=>dimensionalView(s,'a').dimensional,plan=(s,t)=>prepareDimensional(s,q,t);
function act(s,t,success=true){validateDimensionalTarget(s,t);const p=plan(s,t);assert.equal(p.reason,undefined,JSON.stringify({target:t,plan:p}));assert.ok(s.actors.a.mana>=p.action.cost);s.actors.a.mana-=p.action.cost;s.time+=p.action.seconds;const before=s.embodiedAscension?structuredClone(s):null;const r=applyDimensional(s,q,p,success);if(success&&p.travel)s.actors.a.location=p.travel.to;if(before){growEmbodiedHealth(before,s,'a');growEndurance(before,s,'a');}validateDimensional(s);return r;}
function refill(s){while(m(s).strain||m(s).integrity<l(s).integrity)act(s,t('stabilize',{effort:10,seconds:10},s.actors.a.location));while(m(s).sru<v(s).resonance.capacity)act(s,t('recover',{effort:10,seconds:10},s.actors.a.location));}
function opens(s,g,n){for(let i=1;i<=n;i++)if(!m(s).open.includes(g+'-'+i)){refill(s);act(s,t('open-position',{subject:g+'-'+i}));}}
function study(s,subject){refill(s);act(s,t('study',{subject,effort:6,seconds:6}));}
function walk(s,target){const p=prepareTravel(s.actors.a,s.targets[target]);assert.equal(p.reason,undefined);s.actors.a.location=p.to;s.actors.a.mana-=p.action.cost;s.time+=p.action.seconds;}
function reach(s,n){if(n>=1)act(s,t('awaken'));if(n>=2){opens(s,'axis',6);opens(s,'facet',6);study(s,'orientation');refill(s);act(s,use('orient'));}if(n>=3){opens(s,'pathway',6);opens(s,'anchor',4);study(s,'anchoring');refill(s);act(s,t('attune-anchor',{subject:'west'}));}if(n>=4){opens(s,'facet',12);opens(s,'pathway',12);opens(s,'junction',6);study(s,'fabric');refill(s);act(s,use('weave','west'));}if(n>=5){opens(s,'junction',12);opens(s,'boundary',6);study(s,'folding');refill(s);act(s,use('fold','west'));}if(n>=6){opens(s,'boundary',12);opens(s,'chamber',1);study(s,'passage');walk(s,'road');refill(s);act(s,t('attune-anchor',{subject:'east'},'east'));walk(s,'back');refill(s);act(s,t('traverse',{subject:'west',other:'east',route:'road',seconds:4}));}return s;}

import {prepareDimensionalWard,applyDimensionalWard} from './dimensional-middle.mjs';
import {validateGoods,prepareGoods} from './goods.mjs';

function extended(current=false){
 const s=setup('F',current);s.world.entities.vault={};s.world.entities.rift={};s.world.entities.far={};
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

function advanced(current=false){
 const s=extended(current);s.world.entities.west2={};s.world.facts['fact-west2']={entityId:'west2',kind:'fact'};s.actors.a.knowledge.push('fact-west2');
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

import {spatialTravelAllowed,prepareWorldWard} from './dimensional-apex.mjs';

function apex(current=false){
 const s=advanced(current);s.world.entities.seed={};s.goods.stocks.a.ore=50;
 registerDimensional(s,{dimensionalWorldSeeds:{seed:{owner:'a',law:'da',anchor:'west',entry:'inner-entry',region:'inner-region',name:'Azure Inner World',regionName:'First Valley',substrate:'ore'}}});validateDimensional(s);return s;
}
const ax=(s,k,extra={})=>here(s,k,{subject:'seed',seconds:6,...extra});
const formWorld=s=>ax(s,'form-inner-world'),enter=s=>ax(s,'enter-inner-world'),exit=s=>ax(s,'leave-inner-world'),boundary=s=>ax(s,'raise-world-boundary'),weave=s=>ax(s,'weave-world-corridor',{rift:'rift',anchor:'far'}),cross=s=>ax(s,'cross-world-corridor',{rift:'rift',anchor:'far'}),genesis=s=>ax(s,'genesis-space');
function prepareXV(s){reachAdv(s,14);openHere(s,'junction',120);openHere(s,'boundary',90);openHere(s,'chamber',7);learn(s,'inner-world');renewDominion(s);return s;}
function renewDominion(s){refill(s);if(m(s).sanctuary)act(s,here(s,'release-sanctuary',{subject:'west'}));if(m(s).authority)act(s,here(s,'release-spatial-authority',{subject:'west'}));act(s,sovereign(s,'west'));act(s,localRaise(s,'west'));act(s,shelter(s,'west'));act(s,channel(s));refill(s);act(s,dominion(s));refill(s);return s;}
function prepareXVI(s){act(s,enter(s));openHere(s,'junction',144);openHere(s,'boundary',96);learn(s,'world-boundary');refill(s);return s;}
function prepareXVII(s){openHere(s,'anchor',48);openHere(s,'junction',168);openHere(s,'chamber',8);learn(s,'worldweaving');refill(s);if(m(s).inner.boundary.until<=s.time)act(s,boundary(s));return s;}
function prepareXVIII(s){if(s.actors.a.location!=='inner-entry'){refill(s);act(s,cross(s));}openHere(s,'junction',192);openHere(s,'boundary',108);openHere(s,'chamber',9);learn(s,'genesis');refill(s);if(m(s).inner.boundary.until<=s.time)act(s,boundary(s));return s;}
function prepareXIX(s){openHere(s,'anchor',72);openHere(s,'junction',216);openHere(s,'authority',1);learn(s,'primordial');refill(s);if(m(s).inner.boundary.until<=s.time)act(s,boundary(s));act(s,ax(s,'enter-genesis'));refill(s);return s;}
function reachApex(s,n){prepareXV(s);act(s,formWorld(s));if(n===15)return s;prepareXVI(s);act(s,boundary(s));if(n===16)return s;prepareXVII(s);act(s,weave(s));refill(s);act(s,cross(s));if(n===17)return s;prepareXVIII(s);act(s,genesis(s));if(n===18)return s;prepareXIX(s);act(s,ax(s,'unify-space'));return s;}
test('apex law is opt-in and reserved seed validates ownership, unique locations and material',()=>{const s=apex();assert.equal(l(s).maxAttainment,19);assert.throws(()=>withApexDimensional(l(s)),/builder/);s.world.entities['inner-entry']={};assert.throws(()=>validateDimensional(s),/reserved spatial location/);delete s.world.entities['inner-entry'];s.dimensionalWorldSeeds.seed.substrate='missing';assert.throws(()=>validateDimensional(s),/world seed/);});
test('inner world formation requires live dominion and actual material; failed creation consumes inputs without entity',()=>{const s=prepareXV(apex()),x=formWorld(s);s.goods.stocks.a.ore=7;assert.equal(plan(s,x).reason,'materials-or-tools');s.goods.stocks.a.ore=50;act(s,x,false);assert.equal(s.goods.stocks.a.ore,42);assert.equal(s.world.entities['inner-entry'],undefined);assert.equal(v(s).attainment.number,14);renewDominion(s);act(s,x);assert.equal(s.goods.stocks.a.ore,34);assert.equal(v(s).attainment.number,15);assert.equal(s.world.entities['inner-entry'].kind,'inner-world');assert.deepEqual(s.world.entities['inner-entry'].links,[{kind:'actor',id:'a'}]);assert.equal(plan(s,x).reason,'dimensional-capability');});
test('inner entry requires owner and actual native travel plan; ordinary travel and unauthorized occupation blocked',()=>{const s=reachApex(apex(),15),x=enter(s),p=plan(s,x);assert.equal(spatialTravelAllowed(s,'a','yard','inner-entry',p),true);assert.equal(spatialTravelAllowed(s,'a','yard','inner-entry',null),false);assert.equal(spatialTravelAllowed(s,'b','yard','inner-entry',p),false);act(s,x,false);assert.equal(s.actors.a.location,'yard');refill(s);act(s,x);assert.equal(s.actors.a.location,'inner-entry');s.actors.b.location='inner-entry';assert.throws(()=>validateDimensional(s),/unauthorized inner world occupant/);s.actors.b.location='far-realm';m(s).sru=0;m(s).integrity=0;m(s).strain=l(s).strain;assert.equal(plan(s,exit(s)).action.dc,0);act(s,exit(s));assert.equal(s.actors.a.location,'yard');assert.equal(m(s).sru,0);});
test('world boundary is finite, prepaid, internal and does not remove injuries',()=>{const s=reachApex(apex(),16),x={location:'inner-entry'},p=prepareDimensionalWard(s,'a',x,2),before=m(s).sru;assert.ok(p.worldBoundary);const r=applyDimensionalWard(s,'a',p,{onSuccess:{damage:20,damageKind:'magical',injury:{site:'arm'}}},true);assert.equal(r.plan.onSuccess.damage,8);assert.deepEqual(r.plan.onSuccess.injury,{site:'arm'});assert.equal(m(s).sru,before);assert.equal(m(s).inner.boundary.remaining,3);assert.equal(prepareWorldWard(s,'a',x,181),null);assert.equal(prepareWorldWard(s,'b',x,1),null);assert.equal(applyDimensionalWard(s,'a',p,{onSuccess:{damage:20,damageKind:'spiritual'}},true).report,undefined);});
test('corridor creation does not grant attainment until actual crossing; requires witnessed Rift and attunement',()=>{const s=reachApex(apex(),16);prepareXVII(s);const x=weave(s),hist=m(s).riftHistory;m(s).riftHistory=[];assert.equal(plan(s,x).reason,'dimensional-capability');m(s).riftHistory=hist;act(s,x);assert.equal(v(s).attainment.number,16);assert.equal(m(s).inner.corridor.used,false);refill(s);act(s,cross(s),false);assert.equal(s.actors.a.location,'inner-entry');assert.equal(m(s).inner.corridor.used,false);refill(s);act(s,cross(s));assert.equal(s.actors.a.location,'far-realm');assert.equal(v(s).attainment.number,17);assert.equal(m(s).inner.corridor.used,true);refill(s);act(s,cross(s));assert.equal(s.actors.a.location,'inner-entry');});
test('genesis creates a real region once and conserves paid material even on failure',()=>{const s=reachApex(apex(),17);prepareXVIII(s);const before=s.goods.stocks.a.ore;act(s,genesis(s),false);assert.equal(s.goods.stocks.a.ore,before-12);assert.equal(s.world.entities['inner-region'],undefined);refill(s);act(s,genesis(s));assert.equal(s.goods.stocks.a.ore,before-24);assert.equal(v(s).attainment.number,18);assert.equal(s.world.entities['inner-region'].kind,'inner-region');assert.equal(m(s).inner.visited,undefined);act(s,ax(s,'enter-genesis'));assert.equal(m(s).inner.visited,true);assert.equal(s.actors.a.location,'inner-region');});
test('primordial proof requires all 473 positions and actual genesis visit; no rank gain from failed action',()=>{const s=reachApex(apex(),18);prepareXIX(s);const x=ax(s,'unify-space');assert.equal(m(s).open.length,473);m(s).open=m(s).open.filter(k=>k!=='authority-1');assert.equal(plan(s,x).reason,'dimensional-capability');m(s).open.push('authority-1');const before=v(s).resonance.capacity;act(s,x,false);assert.equal(v(s).attainment.number,18);assert.equal(v(s).resonance.capacity,before);refill(s);act(s,x);assert.equal(v(s).attainment.number,19);assert.equal(v(s).resonance.capacity,before+42);assert.equal(v(s).innerWorld.primordial,true);});
test('primordial state improves actual authority and internal protection, without granting unlimited resources',()=>{const s=reachApex(apex(),19);const p=prepareWorldWard(s,'a',{location:'inner-region'},2);assert.equal(p.strength,16);const r=applyDimensionalWard(s,'a',p,{onSuccess:{damage:25,damageKind:'kinetic'}},true);assert.equal(r.plan.onSuccess.damage,9);act(s,ax(s,'leave-genesis'));act(s,exit(s));refill(s);act(s,here(s,'release-spatial-authority',{subject:'west'}));act(s,sovereign(s,'west'));const ordinary=plan(s,use('weave','west')),boosted=plan(s,channel(s));assert.equal(boosted.modifier,ordinary.modifier+8);assert.equal(boosted.sru,ordinary.sru+2);});
test('persistent location identity and permanent endpoint references cannot be falsified',()=>{const s=reachApex(apex(),19);s.world.entities['inner-region'].links=[];assert.throws(()=>validateDimensional(s),/reserved spatial location/);s.world.entities['inner-region'].links=[{kind:'actor',id:'a'}];m(s).anchors=m(s).anchors.filter(k=>k!=='far');assert.throws(()=>validateDimensional(s),/dimensional actor/);});
test('complete nineteen-Attainment trajectory from enrollment uses all conventional lattice positions and material-backed regions',()=>{const s=reachApex(apex(),19);assert.equal(v(s).attainment.number,19);assert.equal(v(s).attainment.next,null);assert.equal(m(s).open.length,473);assert.equal(s.goods.stocks.a.ore,30);assert.equal(s.actors.a.location,'inner-region');assert.deepEqual(m(s).proofs.slice(-5),['inner-world','world-boundary','worldweaver','genesis','primordial']);validateDimensional(s);});

test('prepared apex world boundary cannot protect a moved actor or consume a replacement after expiry',()=>{
 const s=reachApex(apex(),16),p=prepareWorldWard(s,'a',{location:'inner-entry'},2),physical={onSuccess:{damage:20,damageKind:'magical'}};
 assert.ok(p);const initial=m(s).inner.boundary.remaining,before=m(s).sru;
 const moved=structuredClone(s);moved.actors.a.location='yard';assert.equal(applyDimensionalWard(moved,'a',p,physical,true).report,undefined);
 const expired=structuredClone(s);expired.time=m(s).inner.boundary.until+1;assert.equal(applyDimensionalWard(expired,'a',p,physical,true).report,undefined);
 const renewed=structuredClone(s);m(renewed).inner.boundary.until++;assert.equal(applyDimensionalWard(renewed,'a',p,physical,true).report,undefined);
 for(const n of [moved,expired,renewed])assert.equal(m(n).inner.boundary.remaining,initial);
 m(s).inner.boundary.remaining=1;s.time+=2;assert.equal(applyDimensionalWard(s,'a',p,physical,true).report.remaining,0);
 assert.equal(applyDimensionalWard(s,'a',p,physical,true).report,undefined);assert.equal(m(s).sru,before);validateDimensional(s);
});


test('earned Primordial Space permanently severs and reconstructs known rift connections without rewriting history or moving residents',async()=>{
 const {canCrossRift,riftDisrupted,riftWindow}=await import('./rift-window.mjs');
 const s=reachApex(apex(true),19);
 assert.equal(s.actors.a.living.health.maxHp,100+25*(11264-1));
 assert.equal(s.actors.a.living.health.maxStamina,100+10*(11264-1)*10);
 assert.equal(s.actors.a.living.health.stamina,100);assert.equal(m(s).proofs.length,19);act(s,ax(s,'leave-genesis'));act(s,exit(s));refill(s);
 const cut=here(s,'sever-rift',{subject:'rift',seconds:12}),restore=here(s,'rejoin-rift',{subject:'rift',seconds:12});
 const r=s.dimensionalRifts.rift;r.closesAt=s.time+100;r.period=1000000;
 const old=structuredClone(r),history=[...m(s).riftHistory],resident=structuredClone(s.actors.b),before=m(s).sru;
 act(s,cut,false);assert.deepEqual(r,old);assert.equal(m(s).sru,before-40);refill(s);
 const hit=act(s,cut);assert.deepEqual(hit.riftEffect.rifts,['rift']);assert.equal(r.severedAt,s.time);assert.equal(riftDisrupted(r,s.time),true);
 assert.equal(canCrossRift(r,r.opensAt+r.period*2,6),false);assert.equal(riftWindow(r,s.time).nextOpensAt,null);
 assert.deepEqual(m(s).riftHistory,history);assert.deepEqual(s.actors.b,resident);
 assert.equal(plan(s,here(s,'realmwalk',{subject:'rift',anchor:'west',seconds:6})).reason,'dimensional-capability');
 assert.equal(plan(s,cut).reason,'dimensional-capability');refill(s);
 act(s,restore,false);assert.ok(r.severedAt!==undefined);refill(s);const rebuilt=act(s,restore);assert.deepEqual(rebuilt.riftEffect.rifts,['rift']);assert.deepEqual(r,old);
 assert.equal(canCrossRift(r,r.opensAt+r.period*2,6),true);assert.deepEqual(m(s).riftHistory,history);assert.equal(v(s).attainment.number,19);validateDimensional(s);
});


test('Primordial Space severs multiple known attuned connections in an actual registered world without discovering unknown links',async()=>{
 const {registerWorldScopes}=await import('./world-scope.mjs');
 const s=reachApex(apex(true),19);
 assert.equal(s.actors.a.living.health.maxHp,100+25*(11264-1));
 assert.equal(s.actors.a.living.health.maxStamina,100+10*(11264-1)*10);
 assert.equal(s.actors.a.living.health.stamina,100);assert.equal(m(s).proofs.length,19);act(s,ax(s,'leave-genesis'));act(s,exit(s));refill(s);
 for(const [k,kind] of [['realm-scope','realm'],['world-scope','world'],['region-scope','region']]){s.world.entities[k]={kind};s.world.facts['fact-'+k]={kind:'fact',entityId:k};s.actors.a.knowledge.push('fact-'+k);}
 registerWorldScopes(s,{worldScopes:{'realm-scope':{kind:'realm',fact:'fact-realm-scope',resistance:0},'world-scope':{kind:'world',parent:'realm-scope',fact:'fact-world-scope',resistance:0},'region-scope':{kind:'region',parent:'world-scope',fact:'fact-region-scope',resistance:0,locations:['yard']}},biospheres:{'region-scope':{capacity:100,populations:{}}}});
 for(const k of ['rift2','unknown-rift']){s.world.entities[k]={};s.world.facts['fact-'+k]={entityId:k,kind:'fact'};registerDimensional(s,{dimensionalRifts:{[k]:{law:'da',from:'west',to:'east',fact:'fact-'+k,opensAt:0,closesAt:1000000,requires:['walk'],mana:5}}});}
 s.actors.a.knowledge.push('fact-rift2');const before=m(s).sru,scope=here(s,'sever-scope-rifts',{subject:'realm-scope',seconds:12}),result=act(s,scope);
 assert.deepEqual(result.riftEffect.rifts,['rift','rift2']);assert.equal(m(s).sru,before-50);assert.equal(s.dimensionalRifts.rift.severedAt,s.time);assert.equal(s.dimensionalRifts.rift2.severedAt,s.time);assert.equal(s.dimensionalRifts['unknown-rift'].severedAt,undefined);
 assert.equal(s.actors.a.knowledge.includes('fact-unknown-rift'),false);validateDimensional(s);
});


test('earned spatial dominion spends finite local ward uses to preserve geographical integrity without changing native reserves',async()=>{
 const {protectTerrainDominion}=await import('./dimensional-advanced.mjs');
 const {registerWorldScopes,damageHabitatCapacity,changeTerrain}=await import('./world-scope.mjs');
 const s=reachApex(apex(true),19);
 assert.equal(s.actors.a.living.health.maxHp,100+25*(11264-1));
 assert.equal(s.actors.a.living.health.maxStamina,100+10*(11264-1)*10);
 assert.equal(s.actors.a.living.health.stamina,100);assert.equal(m(s).proofs.length,19);act(s,ax(s,'leave-genesis'));act(s,exit(s));renewDominion(s);
 for(const [k,kind] of [['realm-scope','realm'],['world-scope','world'],['region-scope','region'],['remote-scope','region']]){s.world.entities[k]={kind};s.world.facts['fact-'+k]={kind:'fact',entityId:k};s.actors.a.knowledge.push('fact-'+k);}
 registerWorldScopes(s,{worldScopes:{'realm-scope':{kind:'realm',fact:'fact-realm-scope',resistance:0},'world-scope':{kind:'world',parent:'realm-scope',fact:'fact-world-scope',resistance:0},'region-scope':{kind:'region',parent:'world-scope',fact:'fact-region-scope',resistance:0,locations:['yard']},'remote-scope':{kind:'region',parent:'world-scope',fact:'fact-remote-scope',resistance:0,locations:['east']}},biospheres:{'region-scope':{capacity:100,populations:{}},'remote-scope':{capacity:100,populations:{}}}});
 const uses=m(s).sanctuary.remaining,reserve=m(s).sru;
 assert.equal(protectTerrainDominion(s,'a','region-scope',100).amount,100);
 assert.equal(protectTerrainDominion(s,'b','remote-scope',100).amount,100);
 assert.equal(m(s).sanctuary.remaining,uses);
 const damaged=structuredClone(s);damaged.worldScopes['region-scope'].terrainIntegrity=5;const pressure=protectTerrainDominion(damaged,'b','region-scope',200);assert.ok(pressure.amount>=100);assert.equal(pressure.amount+pressure.defences[0].terrainPrevented,200);assert.equal(changeTerrain(damaged,'region-scope',-pressure.amount).after,0);assert.equal(damaged.dimensional.a.sanctuary.remaining,uses-1);
 const guard=protectTerrainDominion(s,'b','region-scope',100);
 assert.equal(guard.defences.length,1);assert.ok(guard.defences[0].terrainPrevented>0);assert.equal(guard.amount+guard.defences[0].terrainPrevented,100);assert.equal(m(s).sanctuary.remaining,uses-1);assert.equal(m(s).sru,reserve);
 const expired=structuredClone(s);expired.time=m(s).sanctuary.until;assert.equal(protectTerrainDominion(expired,'b','region-scope',100).amount,100);
 while(m(s).sanctuary.remaining)protectTerrainDominion(s,'b','region-scope',100);
 assert.equal(protectTerrainDominion(s,'b','region-scope',100).amount,100);validateDimensional(s);
 const b=s.biospheres['region-scope'];s.world.entities.test={kind:'species'};s.world.facts['fact-test']={kind:'fact',entityId:'test'};s.wildSpecies={test:{fact:'fact-test',family:'test-family'}};b.populations={test:60};
 assert.deepEqual(damageHabitatCapacity(s,'region-scope',100),{region:'region-scope',before:100,after:60,loss:40});
 assert.deepEqual(b.populations,{test:60});assert.equal(damageHabitatCapacity(s,'region-scope',100),null);const {validateWorldScopes}=await import('./world-scope.mjs');validateWorldScopes(s);
});

test('G01 earned Spatial authority enhances a local combat composition through the existing paid law',async ctx=>{
 const {currentFixture,resolve,validate,inspectCombatComposition,nextNpcTurn}=await import('./engine.mjs');
 const {ordinaryHuman}=await import('./living-actor.mjs');
 const {runGmBatch,reconcileGmBatch}=await import('./gm-turn.mjs');
 const trained=reachAdv(apex(true),13);refill(trained);
 act(trained,here(trained,'release-spatial-authority',{subject:'west'}));act(trained,sovereign(trained,'west'));
 const s={...currentFixture('g01-spatial-authority'),...trained,revision:0,history:{},targets:{}};
 for(const [id,a] of Object.entries(s.actors)){a.controller=id==='a'?'player':'defender';a.attribute=id==='a'?100:10;a.proficiency=0;a.living={...ordinaryHuman(id==='a'?'Spatial sovereign':'Resident'),...a.living};}
 const peer=reachAdv(apex(true),12);s.actors.b={...peer.actors.a,controller:'defender',attribute:10,proficiency:0,location:'yard',living:{...ordinaryHuman('Realmwalker'),...peer.actors.a.living}};s.dimensional.b=peer.dimensional.a;
 // Each earned pocket retains distinct ownership in the combined fixture.
 s.dimensional.b.pocket='peer-vault';s.dimensionalPockets['peer-vault']={...peer.dimensionalPockets.vault,owner:'b'};s.goods.stocks['peer-vault']=peer.goods.stocks.vault;s.world.entities['peer-vault']={};
 s.time=Math.max(s.time,peer.time);assert.ok(m(s).authority.until>s.time);
 s.world.gm='gm';for(const [id,e] of Object.entries(s.world.entities))s.world.entities[id]={kind:'place',name:id,summary:'Known spatial location',links:[],revision:0,...e};
 s.world.entities.road={kind:'place',name:'Road',summary:'Known road',links:[],revision:0};
 for(const [id,f] of Object.entries(s.world.facts))s.world.facts[id]={...f,text:'Known '+id,discovery:'narrative',revision:0};
 s.world.entities.peer={kind:'person',name:'Realmwalker',summary:'Known opponent',links:[{kind:'actor',id:'b'}],revision:0};s.world.facts['fact-peer']={entityId:'peer',kind:'fact',text:'Known opponent',discovery:'narrative',revision:0};s.actors.a.knowledge.push('fact-peer');
 s.actors.a.combatCoordinates={location:'yard',x:0,y:0};s.actors.b.combatCoordinates={location:'yard',x:1,y:0};
 const context={actorId:'a',description:'Known local sovereign release',dc:1,cost:1,seconds:4,uses:1,requiresKnowledge:['fact-west'],successFacts:[]};
 s.targets.breathe={location:'yard',progress:0,context:{...context,cost:0,seconds:2},combat:{kind:'recover',repeatable:true}};
 s.targets.registered={location:'yard',progress:0,context,dimensionalUse:{law:'da',application:'fold',anchor:'west',authority:true},combat:{kind:'strike',opponent:'b',damage:1,damageKind:'magical',tempo:'quick',scaling:'native'}};
 validate(s);
 const req=(n,id,inputs)=>({requestId:'g01-space-'+n.revision+'-'+id,campaignId:n.campaignId,rulesVersion:n.rulesVersion,expectedRevision:n.revision,actorId:'a',intent:'attempt',targetId:id,...(inputs?{inputs}:{})});
 const registered=resolve(s,req(s,'registered'),'player');assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));assert.equal(registered.result.success,true);
 const spec={anchor:'west',application:'fold',opponent:'b',tempo:'quick',investment:1},inspect=(n,choice)=>inspectCombatComposition(n,'a','player',{spatialCast:choice});
 const cast=(choice,n=s)=>{const p=inspect(n,choice);assert.ok(p.ready,JSON.stringify(p));const action=req(n,p.targetId,p.inputs),batch={campaignId:n.campaignId,actorId:'a',expectedRevision:n.revision,steps:[{principal:'player',action,options:{worldTurns:0}}]},out=runGmBatch(n,batch);assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.deepEqual(reconcileGmBatch(out.state,batch,'gm').steps,out.result.steps);validate(out.state);const r=out.state.history[action.requestId].result;assert.ok(r.success);assert.equal(out.state.dimensional.a.sru,n.dimensional.a.sru+r.dimensional.sruDelta);assert.equal(out.state.dimensional.a.strain,n.dimensional.a.strain+r.dimensional.strainDelta);return {r,state:out.state};};
 const plain=cast(spec),boost=cast({...spec,authority:true}),invested=cast({...spec,investment:2});
 assert.deepEqual(boost.r.combat.offense,registered.result.combat.offense);assert.equal(boost.r.combat.damage,registered.result.combat.damage);
 assert.ok(boost.r.combat.offense.potentialDamage>plain.r.combat.offense.potentialDamage);assert.equal(boost.r.dimensional.sruDelta,plain.r.dimensional.sruDelta-2);assert.equal(boost.r.dimensional.strainDelta,plain.r.dimensional.strainDelta+1);assert.equal(boost.state.dimensional.a.authority.used,true);
 assert.equal(invested.r.dimensional.sruDelta,2*plain.r.dimensional.sruDelta);assert.ok(invested.r.combat.offense.potentialDamage>plain.r.combat.offense.potentialDamage);
 const expired=structuredClone(s);expired.time=m(expired).authority.until;assert.equal(inspect(expired,{...spec,authority:true}).ready,false);assert.equal(inspect(s,{...spec,authority:true,investment:2}).ready,false);
 const absent=structuredClone(s);delete m(absent).authority;assert.equal(inspect(absent,{...spec,authority:true}).ready,false);
 const ward={anchor:'west',application:'fold',against:'magical',investment:1,authority:true},guard=cast(ward);assert.equal(guard.state.actors.a.combatGuard.counter.system,'dimensional');assert.equal(guard.state.actors.a.combatGuard.counter.against,'magical');assert.equal(guard.r.dimensional.sruDelta,-9);
 // Repeat the same composition after its actual recovery interval.
 const wait=resolve(boost.state,req(boost.state,'breathe'),'player');assert.equal(wait.result.status,'committed',JSON.stringify(wait.result));const again=cast({...spec,authority:true},wait.state);assert.equal(again.r.dimensional.sruDelta,-9);assert.equal(again.state.dimensional.a.authority.used,true);
 // An actual independent response can select the same locally prepared authority.
 let duel=structuredClone(s);delete duel.targets.registered;duel.actors.a.controller='world';duel.actors.a.agency={personality:{ambition:100,diligence:60,caution:0,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true};
 duel.targets.probe={location:'yard',progress:0,context:{...context,actorId:'b',seconds:1,requiresKnowledge:[]},combat:{kind:'strike',opponent:'a',damage:1,damageKind:'magical',repeatable:true}};
 const probe=resolve(duel,{...req(duel,'probe'),actorId:'b'},'defender');assert.equal(probe.result.status,'committed');duel=probe.state;
 const npcPlan=inspectCombatComposition(duel,'a','gm',{spatialCast:{...spec,authority:true}});assert.ok(npcPlan.ready,JSON.stringify(npcPlan));
 const turn=nextNpcTurn(duel,'world');assert.equal(turn?.actorId,'a');const reply=resolve(duel,turn,'world');assert.equal(reply.result.status,'committed',JSON.stringify(reply.result));if(reply.result.dimensional)assert.equal(reply.state.dimensional.a.sru,duel.dimensional.a.sru+reply.result.dimensional.sruDelta);validate(reply.state);
 ctx.diagnostic('Independent Spatial response '+JSON.stringify({action:reply.result.npcAction,native:reply.result.dimensional,combat:reply.result.combat}));
 ctx.diagnostic(JSON.stringify({plain:{output:plain.r.combat.offense.potentialDamage,damage:plain.r.combat.damage,sru:-plain.r.dimensional.sruDelta},authority:{output:boost.r.combat.offense.potentialDamage,damage:boost.r.combat.damage,sru:-boost.r.dimensional.sruDelta},invested:{output:invested.r.combat.offense.potentialDamage,damage:invested.r.combat.damage,sru:-invested.r.dimensional.sruDelta}}));
});

test('a demonstrated personal fold mends a previously traversed severed rift through paid local dominion before Primordial attainment',()=>{
 const s=reachAdv(advanced(true),14);renewDominion(s);
 const id='original-spatial-'+'a'.repeat(32),manual='fact-'+id,proof=manual+'-proven',method={...use('fold','west'),context:{...use('fold','west').context,requiresKnowledge:[manual],successFacts:[proof]},dimensionalUse:{law:'da',application:'fold',anchor:'west',personal:'a',routing:['junction-1','junction-2','junction-3']}};
 // The native fixture earns the fold; ordinary engine context receipt
 // records knowledge/progress in the integration path.
 s.world.entities[id]={kind:'manual'};s.world.facts[manual]={entityId:id,kind:'fact'};s.world.facts[proof]={entityId:id,kind:'fact'};s.actors.a.knowledge.push(manual);
 s.targets[id+'-prove']=method;act(s,method);method.progress=1;method.context.uses=0;s.actors.a.knowledge.push(proof);
 refill(s);renewDominion(s);const r=s.dimensionalRifts.rift;r.severedAt=s.time;
 const restore=here(s,'rejoin-rift',{subject:'rift',method:id,seconds:12});assert.equal(plan(s,here(s,'rejoin-rift',{subject:'rift',seconds:12})).reason,'dimensional-capability');
 const unknown=structuredClone(s);unknown.actors.a.knowledge=unknown.actors.a.knowledge.filter(k=>k!==proof);assert.equal(plan(unknown,restore).reason,'dimensional-capability');
 const before=m(s).sanctuary.remaining;act(s,restore,false);assert.ok(r.severedAt!==undefined);assert.equal(m(s).sanctuary.remaining,before-1);renewDominion(s);
 const old=[...m(s).riftHistory],resident=structuredClone(s.actors.b),ward=m(s).sanctuary.remaining;
 const result=act(s,restore);assert.deepEqual(result.riftEffect.rifts,['rift']);assert.equal(r.severedAt,undefined);assert.equal(m(s).sanctuary.remaining,ward-1);assert.deepEqual(m(s).riftHistory,old);assert.deepEqual(s.actors.b,resident);assert.equal(v(s).attainment.number,14);validateDimensional(s);
});

test('a personal fold adds a paid persistent alternate Inner World corridor without replacing the original or granting advancement',()=>{
 const s=reachApex(apex(true),17),id='original-spatial-'+'b'.repeat(32),manual='fact-'+id,proof=manual+'-proven';
 const method={...use('fold','far'),location:'far-realm',context:{...use('fold','far').context,requiresKnowledge:[manual],successFacts:[proof]},dimensionalUse:{law:'da',application:'fold',anchor:'far',personal:'a',routing:['junction-1','junction-2','junction-3']}};
 s.world.entities[id]={kind:'manual'};s.world.facts[manual]={entityId:id,kind:'fact'};s.world.facts[proof]={entityId:id,kind:'fact'};s.actors.a.knowledge.push(manual);s.targets[id+'-prove']=method;refill(s);act(s,method);method.progress=1;method.context.uses=0;s.actors.a.knowledge.push(proof);
 s.world.entities['second-rift']={};s.world.facts['fact-second-rift']={entityId:'second-rift',kind:'fact'};s.actors.a.knowledge.push('fact-second-rift');registerDimensional(s,{dimensionalRifts:{'second-rift':{law:'da',from:'far',to:'east',fact:'fact-second-rift',opensAt:0,closesAt:1000000,requires:['walk'],mana:5}}});
 refill(s);act(s,here(s,'cross-rift',{subject:'second-rift',seconds:6}));assert.equal(s.actors.a.location,'east');refill(s);act(s,here(s,'realmwalk',{subject:'second-rift',anchor:'east',seconds:6}));assert.equal(s.actors.a.location,'far-realm');refill(s);act(s,cross(s));refill(s);if(m(s).inner.boundary.until<=s.time)act(s,boundary(s));refill(s);
 const x=ax(s,'weave-world-corridor',{rift:'second-rift',anchor:'east',method:id}),old=structuredClone(m(s).inner.corridor),stock=s.goods.stocks.a.ore,remaining=m(s).inner.boundary.remaining;
 const noProof=structuredClone(s);noProof.actors.a.knowledge=noProof.actors.a.knowledge.filter(k=>k!==proof);assert.equal(plan(noProof,x).reason,'dimensional-capability');
 act(s,x,false);assert.equal(m(s).inner.alternate,undefined);assert.equal(s.goods.stocks.a.ore,stock-4);assert.equal(m(s).inner.boundary.remaining,remaining-1);refill(s);if(m(s).inner.boundary.until<=s.time)act(s,boundary(s));refill(s);
 const r=act(s,x);assert.equal(r.alternateCorridor.method,id);assert.equal(s.goods.stocks.a.ore,stock-8);assert.deepEqual(m(s).inner.corridor,old);assert.equal(m(s).inner.alternate.used,false);assert.equal(v(s).attainment.number,17);
 const crossAlt=()=>ax(s,'cross-world-corridor',{rift:'second-rift',anchor:'east'});refill(s);act(s,crossAlt());assert.equal(s.actors.a.location,'east');assert.equal(m(s).inner.alternate.used,true);refill(s);act(s,crossAlt());assert.equal(s.actors.a.location,'inner-entry');refill(s);act(s,cross(s));assert.equal(s.actors.a.location,'far-realm');assert.equal(v(s).attainment.number,17);assert.deepEqual(m(s).inner.corridor,old);validateDimensional(s);
});


test('a personal spatial marker actually exchanges places with its owner through the shared reposition resolver',async()=>{
 const {currentFixture,resolve,validate,inspectCombatComposition,nativeProgressionOptions,nextNpcTurn}=await import('./engine.mjs');
 const {ordinaryHuman}=await import('./living-actor.mjs');
 const trained=reachMid(extended(true),7);refill(trained);
 let s={...currentFixture('personal-spatial-mark'),...trained,revision:0,history:{},targets:{}};
 const a=s.actors.a;a.controller='player';a.attribute=100;a.proficiency=0;a.living={...ordinaryHuman('Thread dancer'),...a.living};a.combatCoordinates={location:'east',x:0,y:0};
 s.world.gm='gm';for(const [id,x] of Object.entries(s.world.entities))s.world.entities[id]={kind:'place',name:id,summary:'Known spatial location',links:[],revision:0,...x};
 for(const [id,x] of Object.entries(s.world.facts))s.world.facts[id]={...x,text:'Known '+id,discovery:'narrative',revision:0};
 // Align the independent training clocks before the finite marker is made.
 const {ready:arcReady,currentArcaneSetup,step:arcStep,fill:arcFill}=await import('./arcane-test-fixture.mjs');
 let mage=arcReady(currentArcaneSetup());
 for(const group of ['channel','node','junction','affinity','formation'])mage=arcStep(mage,group+'-1');
 mage=arcFill(arcStep(mage,'circle-1'));
 s.time=Math.max(s.time,mage.time);
 const expression={id:'silken-knot',owner:'a',name:'Silken Knot',appearance:'An intricate floating red knot with a silver tassel'};
 const mark=t('manifest-spatial-mark',{subject:'east',expression,seconds:4},'east');
 const route={location:'east',progress:0,context:{actorId:'a',description:'Cross the courtyard',dc:1,cost:1,seconds:20,uses:1,requiresKnowledge:['fact-east'],successFacts:[]},combat:{kind:'reposition',from:{x:0,y:0},to:{x:40,y:0},requires:['movement'],repeatable:true}};
 const develop=(id,name,mode)=>t('develop-spatial-mark',{subject:expression.id,expression:{id,name,mode},seconds:4},'east');
 s.targets={mark,route,stable:develop('still-thread','Still Thread','stability'),distant:develop('long-thread','Horizon Thread','distance')};validate(s);
 const req=(n,id,intent,inputs)=>({requestId:'thread-'+n.revision+'-'+id,campaignId:n.campaignId,rulesVersion:n.rulesVersion,expectedRevision:n.revision,actorId:'a',intent,targetId:id,...(inputs?{inputs}:{})});
 // Forming the reference during an observed fight is a real exposed
 // interval. The peaceful original branch below still forms normally.
 {
  const {resolveEncounter}=await import('./engine.mjs');
  const {intrinsicDurability}=await import('./native-durability.mjs');
  const duel=structuredClone(s),owner=duel.actors.a;
  if(Number.isSafeInteger(owner.living.health.maxStamina))owner.living.health.stamina=owner.living.health.maxStamina;
  duel.actors.foe={controller:'world',location:'east',attribute:1000,proficiency:0,mana:100,knowledge:[],living:ordinaryHuman('Courtyard rival'),combatCoordinates:{location:'east',x:1,y:0},agency:{personality:{ambition:100,diligence:80,caution:0,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true}};
  const strike=(actorId,opponent,seconds,damage)=>({location:'east',progress:0,context:{actorId,description:'Observed courtyard contact',dc:1,cost:1,seconds,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent,damage,damageKind:'kinetic',repeatable:true}});
  duel.targets.probe=strike('a','foe',1,1);const observed=resolve(duel,req(duel,'probe','attempt'),'player');assert.equal(observed.result.status,'committed',JSON.stringify(observed.result));
  const n=observed.state;n.targets.interrupt=strike('foe','a',2,intrinsicDurability(n,'a').kinetic+12);n.actors.foe.agency.goals=[{id:'interrupt',targetId:'interrupt',intent:'attempt',motive:'survival',priority:100,repeat:true,done:false}];validate(n);
  const request=req(n,'mark','cultivate-dimensional'),out=resolveEncounter(n,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,false,JSON.stringify(out.result));assert.equal(out.result.nativeExchange?.interrupted,'native-preparation-interrupted',JSON.stringify(out.result));
  assert.equal(out.state.time,n.time+2);assert.equal(m(out.state).sru,m(n).sru-18);assert.equal(m(out.state).strain,m(n).strain+5);assert.equal(m(out.state).integrity,Math.max(0,m(n).integrity-2));
  assert.equal(m(out.state).spatialMark,undefined);assert.equal(m(out.state).personalMarks?.[expression.id],undefined);assert.deepEqual(m(out.state).proofs,m(n).proofs);
  const replay=resolveEncounter(out.state,request,'player');assert.deepEqual(replay.state,out.state);assert.deepEqual(replay.result,out.result);validate(out.state);
 }
 const start=req(s,'mark','cultivate-dimensional'),made=resolve(s,start,'player');assert.equal(made.result.status,'committed',JSON.stringify(made.result));assert.ok(made.result.success);assert.deepEqual(resolve(made.state,start,'player'),made);
 s=made.state;assert.equal(resolve(s,req(s,'stable','cultivate-dimensional'),'player').result.status,'rejected');assert.equal(m(s).spatialMark.remaining,3);assert.deepEqual(m(s).spatialMark.point,{x:0,y:0});
 const choice={spatialExchange:'silken-knot'};assert.equal(inspectCombatComposition(s,'a','player',choice).ready,false);
 const moved=resolve(s,req(s,'route','attempt'),'player');assert.equal(moved.result.status,'committed',JSON.stringify(moved.result));s=moved.state;
 assert.equal(s.actors.a.combatCoordinates.x,40);
 const preview=inspectCombatComposition(s,'a','player',choice);assert.ok(preview.ready,JSON.stringify(preview));
 assert.ok(preview.expenditure.some(x=>x.resource==='spatial-marker-uses'&&x.owner===expression.id&&x.amount===1&&x.onSuccess===true));assert.ok(preview.funding.uses<=3);
 const request=req(s,preview.targetId,'attempt',preview.inputs),out=resolve(s,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.ok(out.result.success);
 assert.equal(out.result.combat.spatialExchange,'silken-knot');assert.ok(out.result.combat.execution.expenditure.some(x=>x.resource==='spatial-marker-uses'&&x.owner===expression.id&&x.amount===1&&!x.onSuccess));assert.equal(out.state.actors.a.combatCoordinates.x,0);assert.deepEqual(m(out.state).spatialMark.point,{x:40,y:0});assert.equal(m(out.state).spatialMark.remaining,2);assert.equal(m(out.state).personalMarks['silken-knot'].exchanges,1);assert.equal(m(out.state).sru,m(s).sru+out.result.dimensional.sruDelta);assert.deepEqual(resolve(out.state,request,'player'),out);validate(out.state);
 const expired=structuredClone(out.state);expired.time=m(expired).spatialMark.until;assert.equal(inspectCombatComposition(expired,'a','player',choice).ready,false);
 const poor=structuredClone(out.state);m(poor).sru=0;assert.equal(inspectCombatComposition(poor,'a','player',choice).ready,false);
 {
  const independent=structuredClone(out.state),actor=independent.actors.a;
  actor.controller='world';actor.agency={personality:{ambition:80,diligence:100,caution:30,compassion:30,sociability:20},relationships:{},goals:[{id:'return-to-post',targetId:'returnPost',intent:'attempt',motive:'duty',priority:95,repeat:false,done:false}],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0}};
  independent.targets.returnPost={location:'east',progress:0,context:{actorId:'a',description:'Return to the marked duty post',dc:1,cost:1,seconds:20,uses:1,requiresKnowledge:['fact-east'],successFacts:[]},combat:{kind:'reposition',from:{x:0,y:0},to:{x:40,y:0},requires:['movement'],repeatable:true}};
  validate(independent);
  const turn=nextNpcTurn(independent,'world');assert.ok(turn);
  const result=resolve(independent,turn,'world');assert.equal(result.result.status,'committed',JSON.stringify(result.result));assert.ok(result.result.success,JSON.stringify(result.result));assert.equal(result.result.combat.spatialExchange,'silken-knot');assert.equal(result.state.actors.a.combatCoordinates.x,40);assert.equal(m(result.state).spatialMark.point.x,0);assert.equal(m(result.state).spatialMark.remaining,1);assert.equal(m(result.state).personalMarks['silken-knot'].exchanges,2);assert.equal(result.state.actors.a.agency.goals[0].done,true);assert.equal(result.state.time,independent.time+4);assert.deepEqual(resolve(result.state,turn,'world'),result);validate(result.state);
  const expired=structuredClone(independent);expired.time=m(expired).spatialMark.until;
  const ordinaryTurn=nextNpcTurn(expired,'world');assert.ok(ordinaryTurn);const normal=resolve(expired,ordinaryTurn,'world');assert.equal(normal.result.combat.spatialExchange,undefined);assert.equal(normal.state.actors.a.combatCoordinates.x,40);assert.equal(normal.state.actors.a.agency.goals[0].done,true);
 }
 // A wounded spatial practitioner with an existing offensive intention
 // can choose a faster paid retreat from a separately earned Arcane
 // attack. The slow intention is not a compulsory action.
 {
  const {resolveEncounter}=await import('./engine.mjs');
  let duel=structuredClone(out.state);
  const entities={},facts={};
  for(const [id,x] of Object.entries(mage.world.entities))if(!duel.world.entities[id]){const {revision,...rest}=x;entities[id]=rest;}
  for(const [id,x] of Object.entries(mage.world.facts))if(!duel.world.facts[id]){const {revision,...rest}=x;facts[id]=rest;}
  const registered=resolve(duel,{requestId:'join-spatial-mage',campaignId:duel.campaignId,expectedRevision:duel.revision,rulesVersion:duel.rulesVersion,intent:'gm-register',inputs:{entities,facts,arcaneLaws:mage.arcaneLaws,arcaneSpells:mage.arcaneSpells}},'gm');assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));duel=registered.state;
  duel.time=Math.max(duel.time,mage.time);
  duel.actors.b={...structuredClone(mage.actors.a),location:'east',controller:'caster',combatCoordinates:{location:'east',x:1,y:0}};duel.arcane={b:structuredClone(mage.arcane.a)};
  const actor=duel.actors.a;actor.controller='world';actor.living.health.hp=Math.ceil(actor.living.health.maxHp*0.4);actor.living.health.stamina=actor.living.health.maxStamina;
  actor.agency={personality:{ambition:0,diligence:80,caution:100,compassion:20,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true};
  duel.world.entities['known-mage']={kind:'person',name:'Known mage',summary:'Observed local opponent',links:[{kind:'actor',id:'b'}],revision:duel.revision};
  duel.world.facts['fact-known-mage']={entityId:'known-mage',kind:'fact',text:'Known mage',discovery:'narrative',revision:duel.revision};actor.knowledge.push('fact-known-mage');
  const context=(actorId,description,seconds,cost=0)=>({actorId,description,dc:1,cost,seconds,uses:1,requiresKnowledge:[],successFacts:[]});
  duel.targets['mage-probe']={location:'east',progress:0,context:context('b','Probe the spatial practitioner',1),combat:{kind:'strike',opponent:'a',damage:1,damageKind:'magical',repeatable:true}};
  const observed=resolve(duel,{...req(duel,'mage-probe','attempt'),actorId:'b'},'caster');assert.equal(observed.result.status,'committed',JSON.stringify(observed.result));duel=observed.state;
  duel.targets['slow-response']={location:'east',progress:0,context:context('a','Considered physical retaliation',10,1),combat:{kind:'strike',opponent:'b',damage:1,damageKind:'kinetic',repeatable:true}};
  duel.actors.a.agency.goals.push({id:'slow-response',targetId:'slow-response',intent:'attempt',motive:'survival',priority:100,repeat:true,done:false});
  duel.targets['mage-attack']={location:'east',progress:0,context:{...context('b','Paid flame circuit',6),requiresKnowledge:['fact-manual']},combat:{kind:'strike',opponent:'a',damage:1,damageKind:'magical',scaling:'native',repeatable:true,reach:30},arcaneUse:{spell:'spell-1',application:'heat'}};
  validate(duel);
  const available=inspectCombatComposition(duel,'a','gm',{spatialExchange:expression.id});assert.ok(available.ready,JSON.stringify(available));assert.equal(available.seconds,4);
  const marker=m(duel).spatialMark,uses=marker.remaining,before=m(duel).sru,history=m(duel).personalMarks[expression.id].exchanges,hp=duel.actors.a.living.health.hp,mu=duel.actors.b.mana;
  const request={...req(duel,'mage-attack','attempt'),actorId:'b'},battle=resolveEncounter(duel,request,'caster');assert.equal(battle.result.status,'committed',JSON.stringify(battle.result));
  const response=battle.result.combat.exchange?.reaction;
  assert.equal(response?.kind,'reposition',JSON.stringify(battle.result));assert.equal(response.spatialExchange,expression.id);assert.equal(response.to.x,40);assert.equal(battle.result.combat.interrupted,'combat-out-of-reach');assert.equal(battle.result.combat.damage,0);
  assert.equal(battle.state.time,duel.time+4);assert.equal(battle.state.actors.a.living.health.hp,hp);
  assert.equal(m(battle.state).spatialMark.remaining,uses-1);assert.equal(m(battle.state).personalMarks[expression.id].exchanges,history+1);assert.ok(m(battle.state).sru<before);
  assert.equal(battle.state.actors.b.mana,mu+battle.result.spellUse.manaDelta);assert.ok(battle.result.spellUse.manaDelta<0);
  assert.equal(battle.state.actors.a.agency.goals[0].done,false);
  const replay=resolveEncounter(battle.state,request,'caster');assert.deepEqual(replay.state,battle.state);assert.deepEqual(replay.result,battle.result);validate(battle.state);
 }
 s=out.state;const until=m(s).spatialMark.until;
 const {spatialManifestationPresence,spatialMarkDestination}=await import('./dimensional.mjs');
 const ordinary=use('fold','east','east'),base=plan(expired,ordinary),enhanced=plan(s,ordinary);assert.equal(base.reason,undefined);assert.equal(enhanced.reason,undefined);assert.equal(base.sru,enhanced.sru);assert.ok(enhanced.strain<base.strain);assert.equal(enhanced.presence.foundation,expression.id);const {manifestationLocomotion}=await import('./combat.mjs');assert.ok(manifestationLocomotion(s,'a').some(x=>x.system==='dimensional'));assert.deepEqual(manifestationLocomotion(expired,'a'),[]);
 for(const id of ['stable','distant']){const request=req(s,id,'cultivate-dimensional'),learned=resolve(s,request,'player');assert.ok(learned.result.success,JSON.stringify(learned.result));assert.equal(m(learned.state).spatialMark.until,until);assert.equal(m(learned.state).spatialMark.remaining,2);assert.deepEqual(resolve(learned.state,request,'player'),learned);s=learned.state;}
 const longer=structuredClone(s);longer.actors.a.combatCoordinates.x=-60;assert.equal(spatialMarkDestination(longer,'a',expression.id),null);assert.ok(spatialMarkDestination(longer,'a',expression.id,4,'long-thread'));
 const stableChoice={spatialExchange:{mark:expression.id,application:'still-thread'}};
 const next=inspectCombatComposition(s,'a','player',stableChoice);assert.ok(next.ready,JSON.stringify(next));const back=resolve(s,req(s,next.targetId,'attempt',next.inputs),'player');assert.equal(back.result.status,'committed',JSON.stringify(back.result));assert.equal(back.state.actors.a.combatCoordinates.x,40);assert.deepEqual(m(back.state).spatialMark.point,{x:0,y:0});assert.equal(m(back.state).personalMarks['silken-knot'].exchanges,2);assert.equal(m(back.state).personalMarks['silken-knot'].applications['still-thread'].uses,1);assert.equal(back.result.dimensional.spatialExchange.application,'still-thread');assert.equal(m(back.state).spatialMark.until,until);assert.equal(spatialManifestationPresence(expired,'a'),null);validate(back.state);
 // Voluntary dissolution keeps the actual history and allows a newly
 // funded deployment, not an extension or a free reset.
 {
  const branch=structuredClone(back.state);refill(branch);
  const remembered=structuredClone(m(branch).personalMarks);
  const dismiss=nativeProgressionOptions(branch,'a','player').find(x=>x.kind==='dismiss-spatial-mark'&&x.mark===expression.id);assert.ok(dismiss,JSON.stringify(nativeProgressionOptions(branch,'a','player')));
  const q=req(branch,dismiss.targetId,'cultivate-dimensional'),ended=resolve(branch,q,'player');assert.equal(ended.result.status,'committed',JSON.stringify(ended.result));assert.ok(ended.result.success);
  assert.equal(ended.result.dimensional.dismissedMark.released,1);assert.equal(ended.result.dimensional.dismissedMark.remaining,0);assert.equal(ended.state.time,branch.time+4);
  assert.equal(m(ended.state).sru,m(branch).sru+ended.result.dimensional.sruDelta);assert.ok(ended.result.dimensional.sruDelta<0);assert.deepEqual(m(ended.state).personalMarks,remembered);
  assert.equal(spatialManifestationPresence(ended.state,'a'),null);assert.equal(inspectCombatComposition(ended.state,'a','player',choice).ready,false);assert.deepEqual(resolve(ended.state,q,'player'),ended);validate(ended.state);
  const fresh=nativeProgressionOptions(ended.state,'a','player').find(x=>x.kind==='manifest-spatial-mark'&&x.expression?.id===expression.id);assert.ok(fresh,JSON.stringify(nativeProgressionOptions(ended.state,'a','player')));
  const renewed=resolve(ended.state,req(ended.state,fresh.targetId,'cultivate-dimensional'),'player');assert.ok(renewed.result.success,JSON.stringify(renewed.result));assert.equal(m(renewed.state).spatialMark.remaining,3);
  assert.deepEqual(m(renewed.state).spatialMark.point,{x:40,y:0});assert.deepEqual(m(renewed.state).personalMarks,remembered);assert.ok(renewed.result.dimensional.sruDelta<0);validate(renewed.state);
 }
 // A second independent practitioner can interfere only with a witnessed
 // marker at its actual location. The learned expression survives depletion.
 const contested=structuredClone(back.state),peer=contested.actors.b={...structuredClone(contested.actors.a),controller:'rival',combatCoordinates:{location:'east',x:0,y:0}};
 contested.dimensional.b=structuredClone(m(contested));delete contested.dimensional.b.spatialMark;delete contested.dimensional.b.personalMarks;
 contested.dimensional.b.strain=0;contested.dimensional.b.integrity=l(contested).integrity;
 contested.world.entities['known-marker-owner']={kind:'person',name:'Thread dancer',summary:'Witnessed maker of the silken knot',links:[{kind:'actor',id:'a'}],revision:0};
 contested.world.facts['fact-marker-owner']={entityId:'known-marker-owner',kind:'fact',text:'The knot belongs to the thread dancer.',discovery:'narrative',revision:0};
 peer.knowledge.push('fact-marker-owner');
 contested.targets.disrupt=t('disrupt-spatial-mark',{subject:'east',other:'a',mark:expression.id,point:{x:0,y:0},fact:'fact-marker-owner',seconds:4},'east');
 validate(contested);
 const counter={...req(contested,'disrupt','cultivate-dimensional'),actorId:'b'};
 const previewCounter=prepareDimensional(contested,counter,contested.targets.disrupt);assert.equal(previewCounter.reason,undefined,JSON.stringify(previewCounter));
 const distantPeer=structuredClone(contested);distantPeer.actors.b.combatCoordinates.x=1;assert.equal(prepareDimensional(distantPeer,counter,distantPeer.targets.disrupt).reason,'dimensional-capability');
 const absentOwner=structuredClone(contested);absentOwner.actors.a.location='elsewhere';delete absentOwner.actors.a.combatCoordinates;
 assert.equal(spatialManifestationPresence(absentOwner,'a'),null);assert.equal(prepareDimensional(absentOwner,counter,absentOwner.targets.disrupt).reason,undefined);
 const unknown=structuredClone(contested);unknown.actors.b.knowledge=unknown.actors.b.knowledge.filter(k=>k!=='fact-marker-owner');assert.equal(prepareDimensional(unknown,counter,unknown.targets.disrupt).reason,'dimensional-capability');
 const dryPeer=structuredClone(contested);dryPeer.dimensional.b.sru=0;assert.equal(prepareDimensional(dryPeer,counter,dryPeer.targets.disrupt).reason,'spatial-resonance');
 const severed=resolve(contested,counter,'rival');assert.equal(severed.result.status,'committed',JSON.stringify(severed.result));assert.ok(severed.result.success);
 assert.equal(severed.result.dimensional.disruptedMark.remaining,0);assert.equal(severed.state.dimensional.b.sru,contested.dimensional.b.sru-previewCounter.sru);
 assert.equal(m(severed.state).spatialMark.remaining,0);assert.deepEqual(m(severed.state).personalMarks,m(contested).personalMarks);
 assert.deepEqual(severed.state.actors.a.living.health,contested.actors.a.living.health);
 assert.equal(spatialManifestationPresence(severed.state,'a'),null);assert.equal(inspectCombatComposition(severed.state,'a','player',choice).ready,false);
 assert.deepEqual(resolve(severed.state,counter,'rival'),severed);validate(severed.state);
});


test('Eternal Anchor Heart sustains two distinct paid spatial positions without stacking native reinforcement',async()=>{
 const {currentFixture,resolve,validate,inspectCombatComposition,nativeProgressionOptions}=await import('./engine.mjs');
 const {ordinaryHuman}=await import('./living-actor.mjs');
 const {dimensionalHeritage}=await import('./dimensional-identity.mjs');
 const {spatialManifestationPresence}=await import('./dimensional.mjs');
 for(const inherited of [false,true]){
  const initial=extended(true),gift='eternal-anchor-heart';
  if(inherited){
   const heritage=dimensionalHeritage();initial.inheritanceCatalog={[gift]:heritage.inheritanceCatalog[gift]};initial.supremeInheritances={[gift]:heritage.supremeInheritances[gift]};
   const dev=initial.actors.a.living.development;dev.ancestry.lineages.push(gift);dev.constitutions.push({id:gift,nativeLaw:'dimensional-v1',origin:'inherited',lineage:gift,expression:'dormant'});
  }
  const trained=reachMid(initial,7);refill(trained);
  let s={...currentFixture('twin-spatial-marks'),...trained,revision:0,history:{},targets:{}};
  const a=s.actors.a;a.controller='player';a.attribute=100;a.proficiency=0;a.living={...ordinaryHuman('Horizon Weaver'),...a.living};a.combatCoordinates={location:'east',x:0,y:0};
  s.world.gm='gm';for(const [id,x] of Object.entries(s.world.entities))s.world.entities[id]={kind:'place',name:id,summary:'Known spatial location',links:[],revision:0,...x};
  for(const [id,x] of Object.entries(s.world.facts))s.world.facts[id]={...x,text:'Known '+id,discovery:'narrative',revision:0};
  const formation=(id,name)=>t('manifest-spatial-mark',{subject:'east',expression:{id,owner:'a',name,appearance:'A silver spatial knot'},seconds:4},'east');
  const route=(from,to)=>({location:'east',progress:0,context:{actorId:'a',description:'Cross the courtyard',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:['fact-east'],successFacts:[]},combat:{kind:'reposition',from:{x:from,y:0},to:{x:to,y:0},requires:['movement'],repeatable:true}});
  s.targets={first:formation('first-horizon','First Horizon'),second:formation('second-horizon','Second Horizon'),walk1:route(0,30),walk2:route(30,60)};validate(s);
  const req=(n,id,intent,inputs)=>({requestId:'twin-'+n.revision+'-'+id,campaignId:n.campaignId,rulesVersion:n.rulesVersion,expectedRevision:n.revision,actorId:'a',intent,targetId:id,...(inputs?{inputs}:{})});
  const step=(id,intent='cultivate-dimensional',inputs)=>{const request=req(s,id,intent,inputs),out=resolve(s,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.ok(out.result.success,JSON.stringify(out.result));assert.deepEqual(resolve(out.state,request,'player'),out);s=out.state;validate(s);return out;};
  step('first');step('walk1','attempt');const first=structuredClone(m(s).spatialMark),single=spatialManifestationPresence(s,'a');
  if(!inherited){assert.equal(resolve(s,req(s,'second','cultivate-dimensional'),'player').result.status,'rejected');continue;}
  const debit=plan(s,s.targets.second);assert.equal(debit.reason,undefined,JSON.stringify(debit));const before=m(s).sru;
  step('second');assert.equal(m(s).sru,before-debit.sru);assert.deepEqual(m(s).spatialMark,first);assert.equal(m(s).parallelSpatialMark.remaining,6);assert.deepEqual(m(s).parallelSpatialMark.point,{x:30,y:0});assert.equal(v(s).personalMarks.filter(x=>x.manifested.active).length,2);
  const double=spatialManifestationPresence(s,'a');for(const key of ['control','strainRelief','outputPercent','motionPercent'])assert.equal(double[key],single[key]);
  assert.equal(resolve(s,req(s,'first','cultivate-dimensional'),'player').result.status,'rejected');
  const invalid=structuredClone(s);m(invalid).parallelSpatialMark.id='first-horizon';assert.throws(()=>validate(invalid),/invalid dimensional actor/);
  step('walk2','attempt');
  const exchange=id=>{const preview=inspectCombatComposition(s,'a','player',{spatialExchange:id});assert.ok(preview.ready,JSON.stringify(preview));return step(preview.targetId,'attempt',preview.inputs);};
  const second=structuredClone(m(s).parallelSpatialMark);exchange('first-horizon');assert.deepEqual(m(s).parallelSpatialMark,second);assert.equal(s.actors.a.combatCoordinates.x,0);assert.deepEqual(m(s).spatialMark.point,{x:60,y:0});assert.equal(m(s).spatialMark.remaining,5);
  const shifted=structuredClone(m(s).spatialMark);exchange('second-horizon');assert.deepEqual(m(s).spatialMark,shifted);assert.equal(s.actors.a.combatCoordinates.x,30);assert.deepEqual(m(s).parallelSpatialMark.point,{x:0,y:0});assert.equal(m(s).parallelSpatialMark.remaining,5);
  assert.equal(m(s).personalMarks['first-horizon'].exchanges,1);assert.equal(m(s).personalMarks['second-horizon'].exchanges,1);assert.equal(v(s).attainment.number,7);assert.equal(Object.keys(s.actors).length,1);
  const dismiss=nativeProgressionOptions(s,'a','player').find(x=>x.kind==='dismiss-spatial-mark'&&x.mark==='second-horizon');assert.ok(dismiss,JSON.stringify(nativeProgressionOptions(s,'a','player')));step(dismiss.targetId);
  assert.equal(m(s).parallelSpatialMark.remaining,0);assert.deepEqual(m(s).spatialMark,shifted);assert.equal(spatialManifestationPresence(s,'a').foundation,'first-horizon');
 }
});


test('a proven personal pocket becomes a portable aperture and later an independently paid Inner World opening',async()=>{
 const {currentFixture,resolve,validate,inspectSpatialMethod,nativeProgressionOptions,nextNpcTurn}=await import('./engine.mjs');
 const {ordinaryHuman}=await import('./living-actor.mjs');
 // Earn the ordinary pocket and later World Boundary using the current native law.
 const trained=reachApex(apex(true),16);act(trained,exit(trained));refill(trained);delete trained.actors.b;
 let s={...currentFixture('personal-pocket-aperture'),...trained,revision:0,history:{},targets:{}};
 const a=s.actors.a;a.controller='player';a.attribute=100;a.proficiency=0;a.living={...ordinaryHuman('Pocket artisan'),...a.living};
 s.world.gm='gm';for(const [id,x] of Object.entries(s.world.entities))s.world.entities[id]={kind:'place',name:id,summary:'Known spatial location',links:[],revision:0,...x};
 for(const [id,x] of Object.entries(s.world.facts))s.world.facts[id]={...x,text:'Known '+id,discovery:'narrative',revision:0};
 const known=use('fold','west');known.context.description='Demonstrate an anchored fold';known.context.requiresKnowledge=['fact-west'];
 s.targets={fold:known,road:{location:'yard',progress:0,travel:{to:'unanchored',cost:1,seconds:2}},back:{location:'unanchored',progress:0,travel:{to:'yard',cost:1,seconds:2}},enter:enter(s),exit:{...t('leave-inner-world',{subject:'seed',seconds:6},'inner-entry')},worldWard:t('raise-world-boundary',{subject:'seed',seconds:6},'inner-entry'),boundary:t('raise-boundary',{subject:'west',seconds:4})};
 validate(s);
 const req=(n,id,intent,inputs)=>({requestId:'pocket-'+n.revision+'-'+id,campaignId:n.campaignId,rulesVersion:n.rulesVersion,expectedRevision:n.revision,actorId:'a',intent,targetId:id,...(inputs?{inputs}:{})});
 const step=(id,intent='cultivate-dimensional',inputs)=>{const request=req(s,id,intent,inputs),out=resolve(s,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.ok(out.result.success,JSON.stringify(out.result));assert.deepEqual(resolve(out.state,request,'player'),out);s=out.state;validate(s);return out;};
 step('fold','attempt');
 const proof=inspectSpatialMethod(s,'a','player',{name:'Folded Cabinet',template:'fold',junctions:['junction-1','junction-2'],personal:true});assert.ok(proof.ready,JSON.stringify(proof));step(proof.targetId,'attempt',proof.inputs);
 const design={name:'Cabinet Between Horizons',appearance:'An ivory door folded into the palm',method:proof.methodId};
 const shape=t('shape-pocket-aperture',{subject:'vault',anchor:'west',expression:{...design,mode:'mobile'},seconds:4});
 const inner=t('shape-pocket-aperture',{subject:'vault',expression:{...design,mode:'interior'},seconds:4},'inner-entry');
 const storeAway=t('store-pocket',{subject:'vault',aperture:true,item:'ore',amount:3,seconds:2},'unanchored');
 const retrieveAway=t('retrieve-pocket',{subject:'vault',aperture:true,item:'ore',amount:1,seconds:2},'unanchored');
 const retrieveInside=t('retrieve-pocket',{subject:'vault',aperture:true,item:'ore',amount:2,seconds:2},'inner-entry');
 // New authored targets are genuine native opportunities; no goods or proof are inserted.
 Object.assign(s.targets,{shape,inner,storeAway,retrieveAway,retrieveInside});validate(s);
 if(m(s).boundary?.until<=s.time)step('boundary');
 // Independent origination uses the same personally proved fold and an actual
 // known remote inventory goal. It cannot create or shuffle goods while idle.
 {
  let npc=structuredClone(s);delete npc.targets.shape;delete npc.targets.inner;
  npc.actors.a.controller='world';npc.actors.a.agency={personality:{ambition:100,diligence:100,caution:30,compassion:50,sociability:20},relationships:{},goals:[{id:'carry-ore',targetId:'storeAway',intent:'cultivate-dimensional',motive:'growth',priority:95,repeat:false,done:false}],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0}};
  const idle=structuredClone(npc);idle.actors.a.agency.goals=[];const idleTurn=nextNpcTurn(idle,'world');if(idleTurn){const idleResult=resolve(idle,idleTurn,'world');assert.equal(idleResult.state.dimensional.a.pocketForm,undefined);}
  const initial=npc.goods.stocks.a.ore;
  for(let i=0;i<3;i++){
   // The disposable fixture advances the world clock to the next routine
   // deadline; it does not clear the independently scheduled cooldown.
   npc.time=Math.max(npc.time,npc.actors.a.agency.routine.nextAt);
   const turn=nextNpcTurn(npc,'world');assert.ok(turn,JSON.stringify({i,npc:npc.actors.a.agency}));const out=resolve(npc,turn,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.ok(out.result.success,JSON.stringify(out.result));assert.deepEqual(resolve(out.state,turn,'world'),out);npc=out.state;
   if(i===0){assert.equal(m(npc).pocketForm.method,proof.methodId);assert.equal(m(npc).pocketAperture.remaining,3);assert.equal(npc.goods.stocks.a.ore,initial);}
   if(i===1)assert.equal(npc.actors.a.location,'unanchored');
  }
  assert.equal(npc.goods.stocks.a.ore,initial-3);assert.equal(npc.goods.stocks.vault.ore,3);assert.equal(m(npc).pocketForm.transfers,1);assert.equal(m(npc).pocketAperture.remaining,2);validate(npc);
 }
 const before=m(s).sru,stock=s.goods.stocks.a.ore;step('shape');assert.ok(m(s).sru<before);assert.equal(m(s).pocketAperture.remaining,3);assert.equal(m(s).pocketForm.transfers,0);
 const early=structuredClone(s);early.actors.a.location='inner-entry';assert.equal(plan(early,inner).reason,'dimensional-capability');
 step('road','move');assert.equal(s.actors.a.location,'unanchored');
 assert.equal(plan(s,t('store-pocket',{subject:'vault',anchor:'west',item:'ore',amount:3},'unanchored')).reason,'dimensional-capability');
 step('storeAway');assert.equal(s.goods.stocks.a.ore,stock-3);assert.equal(s.goods.stocks.vault.ore,3);assert.equal(m(s).pocketAperture.remaining,2);
 const expired=structuredClone(s);expired.time=m(expired).pocketAperture.until;assert.equal(plan(expired,retrieveAway).reason,'dimensional-capability');
 const options=nativeProgressionOptions(s,'a','player');assert.ok(options.some(x=>x.kind==='retrieve-pocket'&&x.aperture&&x.item==='ore'));
 const dismiss=options.find(x=>x.kind==='dismiss-pocket-aperture');assert.ok(dismiss);step(dismiss.targetId);assert.equal(m(s).pocketAperture.remaining,0);
 step('back','move');step('enter');assert.equal(s.actors.a.location,'inner-entry');
 s.targets.innerStabilize=t('stabilize',{effort:10,seconds:10},'inner-entry');
 s.targets.innerRecover=t('recover',{effort:10,seconds:10},'inner-entry');
 while(m(s).strain||m(s).integrity<l(s).integrity)step('innerStabilize');
 while(m(s).sru<v(s).resonance.capacity)step('innerRecover');
 if(m(s).inner.boundary.until-s.time<10){if(m(s).inner.boundary.until>s.time){s.targets.wait={location:'inner-entry',progress:0,context:{actorId:'a',description:'Allow the old World Boundary to expire',dc:1,cost:0,seconds:10,uses:1,requiresKnowledge:[],successFacts:[]}};step('wait','attempt');}step('worldWard');}
 while(m(s).strain||m(s).integrity<l(s).integrity)step('innerStabilize');
 const ward=m(s).inner.boundary.remaining;step('inner');assert.equal(m(s).inner.boundary.remaining,ward-1);assert.equal(m(s).pocketForm.interior,true);assert.equal(m(s).pocketAperture.remaining,4);
 step('retrieveInside');assert.equal(s.goods.stocks.a.ore,stock-1);assert.equal(s.goods.stocks.vault.ore,1);assert.equal(m(s).pocketForm.transfers,2);assert.equal(m(s).pocketAperture.remaining,3);assert.equal(v(s).attainment.number,16);
 step('exit');assert.equal(v(s).pocket.personalForm.presence.active,false);assert.equal(Object.keys(s.goods.stocks).filter(k=>k==='vault').length,1);validate(s);
});
