import {test} from 'node:test';
import assert from 'node:assert/strict';
import {candidateDimensionalLaw,withIntermediateDimensional,withAdvancedDimensional,withApexDimensional,attainments,latticeCounts,registerDimensional,validateDimensional,validateDimensionalTarget,prepareDimensional,applyDimensional,dimensionalView} from './dimensional.mjs';
import {prepareTravel} from './travel-law.mjs';
function setup(profile='F'){
 const actor={location:'yard',mana:50000,knowledge:['fact-west','fact-east','fact-road'],living:{health:{hp:100,injuries:[]}}};
 const s={time:0,rng:123456789,actors:{a:actor},targets:{road:{location:'yard',progress:0,travel:{to:'east',cost:3,seconds:20,knowledge:'fact-road',requires:['walk']}},back:{location:'east',progress:0,travel:{to:'yard',cost:3,seconds:20,knowledge:'fact-road',requires:['walk']}}},world:{entities:{west:{},east:{},road:{}},facts:{'fact-west':{entityId:'west',kind:'fact'},'fact-east':{entityId:'east',kind:'fact'},'fact-road':{entityId:'road',kind:'fact'}}}};
 registerDimensional(s,{dimensionalLaws:{da:withDimensionalInfrastructure(withDimensionalIdentity(withApexDimensional(withAdvancedDimensional(withIntermediateDimensional(candidateDimensionalLaw())))))},dimensionalAnchors:{west:{law:'da',location:'yard',fact:'fact-west'},east:{law:'da',location:'east',fact:'fact-east'}},dimensionalEnroll:{a:{law:'da',talent:{group:'spatial',disciplines:['dimensional'],profile},focus:'perception'}}});
 validateDimensional(s);return s;
}
const t=(kind,extra={},location='yard')=>({location,progress:0,dimensional:{law:'da',kind,seconds:2,dc:1,...extra}});
const use=(application,anchor,location='yard')=>({location,progress:0,context:{actorId:'a',seconds:4,cost:1,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},dimensionalUse:{law:'da',application,...(anchor?{anchor}:{})}});
const q={actorId:'a'},m=s=>s.dimensional.a,l=s=>s.dimensionalLaws.da,v=s=>dimensionalView(s,'a').dimensional,plan=(s,t)=>prepareDimensional(s,q,t);
function act(s,t,success=true){validateDimensionalTarget(s,t);const p=plan(s,t);assert.equal(p.reason,undefined,JSON.stringify({target:t,plan:p}));assert.ok(s.actors.a.mana>=p.action.cost);s.actors.a.mana-=p.action.cost;s.time+=p.action.seconds;const r=applyDimensional(s,q,p,success);if(success&&p.travel)s.actors.a.location=p.travel.to;validateDimensional(s);return r;}
function refill(s){while(m(s).strain||m(s).integrity<l(s).integrity)act(s,t('stabilize',{effort:10,seconds:10},s.actors.a.location));while(m(s).sru<v(s).resonance.capacity)act(s,t('recover',{effort:10,seconds:10},s.actors.a.location));}
function opens(s,g,n){for(let i=1;i<=n;i++)if(!m(s).open.includes(g+'-'+i)){refill(s);act(s,t('open-position',{subject:g+'-'+i}));}}
function study(s,subject){refill(s);act(s,t('study',{subject,effort:6,seconds:6}));}
function walk(s,target){const p=prepareTravel(s.actors.a,s.targets[target]);assert.equal(p.reason,undefined);s.actors.a.location=p.to;s.actors.a.mana-=p.action.cost;s.time+=p.action.seconds;}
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

import {spatialTravelAllowed,prepareWorldWard} from './dimensional-apex.mjs';

function apex(){
 const s=advanced();s.world.entities.seed={};s.goods.stocks.a.ore=50;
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

import {withDimensionalIdentity,dimensionalHeritage,dimensionalAptitudes,dimensionalIdentityEffects} from './dimensional-identity.mjs';
import {registerInheritance,validateInheritance,populationWeights} from './inheritance.mjs';
import {registerSupremeBirths,validateSupremeBirths} from './supreme-birth.mjs';

function heritage(s,...keys){const h=dimensionalHeritage();registerInheritance(s,{inheritanceCatalog:h.inheritanceCatalog});registerSupremeBirths(s,{supremeInheritances:h.supremeInheritances});const d=s.actors.a.living.development;for(const k of keys){const x=h.inheritanceCatalog[k];if(!d.ancestry.lineages.includes(x.lineage))d.ancestry.lineages.push(x.lineage);d.constitutions.push({id:k,nativeLaw:x.nativeLaw,origin:'inherited',lineage:x.lineage,expression:'dormant'});}validateInheritance(s);validateDimensional(s);return s;}
const awakenTrait=(s,k)=>here(s,'awaken-dimensional-trait',{subject:k});
const evolve=(s,k,stage)=>here(s,'evolve-dimensional-trait',{subject:k,stage});
function awaken(s,k){refill(s);act(s,awakenTrait(s,k));}
function ascend(s,k,stage){refill(s);act(s,evolve(s,k,stage));}
function fully(s,k){awaken(s,k);ascend(s,k,1);ascend(s,k,2);refill(s);}
const eff=(s,k,p={})=>dimensionalIdentityEffects(s,'a',l(s),m(s),k,p);

import {withDimensionalInfrastructure,prepareGateTravel,applyGateTravel,gateView,validateDimensionalGates} from './dimensional-infrastructure.mjs';

function transit(){
 const s=apex();s.world.entities.gate={};s.world.facts['fact-gate']={entityId:'gate',kind:'fact'};
 s.actors.a.knowledge.push('fact-gate');s.actors.b.location='yard';s.actors.b.knowledge.push('fact-gate');s.actors.b.mana=0;
 s.organisations={guild:{roles:{manager:{permissions:['treasury']},worker:{permissions:[]}},members:{a:{role:'manager'}}}};
 s.economy={balances:{guild:100,b:20}};
 registerDimensional(s,{dimensionalGates:{gate:{owner:'a',law:'da',from:'west',to:'east',organisation:'guild',fact:'fact-gate',price:3,route:'road'}}});
 s.targets.portal={location:'yard',progress:0,travel:{to:'east',cost:0,seconds:4,knowledge:'fact-gate',requires:['walk']},dimensionalGateAccess:'gate'};
 validateDimensional(s);return s;
}
const gate=(s,k='open-transit-gate',amount=3)=>here(s,k,{subject:'gate',seconds:6,...(k==='close-transit-gate'?{}:{amount})});
const supply=s=>s.dimensionalGates.gate.supply;
function readyGate(){const s=transit();reachAdv(s,12);refill(s);return s;}
function openGate(){const s=readyGate();act(s,gate(s));return s;}
const ride=s=>prepareGateTravel(s,'b',s.targets.portal);
function warehouses(s){
 s.runicSites={source:{location:'yard',pattern:'pattern'},destination:{location:'east',pattern:'pattern'}};
 s.runicPatterns={pattern:{law:'ra',core:'crystal'}};
 s.runicLaws={ra:{enterprise:true}};
 const v={proven:true,integrity:20,apex:{construct:true},enterprise:{accepted:true,organisation:'guild'}};
 s.runicArtifacts={source:structuredClone(v),destination:structuredClone(v)};
 s.goods.stocks.source={ore:20};s.goods.stocks.destination={ore:1};return s;
}
const freight=s=>here(s,'gate-freight',{subject:'gate',fromSite:'source',toSite:'destination',item:'ore',amount:5,seconds:4});
test('gate law opt-in, known real route and unseeded capacity required',()=>{const s=transit();assert.throws(()=>withDimensionalInfrastructure(l(s)),/builder/);assert.equal(ride(s).reason,'dimensional-gate-access');assert.throws(()=>registerDimensional(s,{dimensionalGates:{other:{...s.dimensionalGates.gate,supply:{remaining:6,until:120}}}}),/must be earned/);s.dimensionalGates.gate.route='portal';assert.throws(()=>validateDimensionalGates(s),/invalid dimensional gate/);});
test('gate programming requires Attainment XII, owner, attunement and qualified treasury management',()=>{const s=transit();assert.equal(plan(s,gate(s)).reason,'dimensional-gate-access');reachAdv(s,12);refill(s);s.organisations.guild.members.a.role='worker';assert.equal(plan(s,gate(s)).reason,'dimensional-gate-access');s.organisations.guild.members.a.role='manager';s.organisations.guild.roles.manager.credential={profession:'engineer',qualification:'master'};assert.equal(plan(s,gate(s)).reason,'dimensional-gate-access');delete s.organisations.guild.roles.manager.credential;assert.equal(plan(s,gate(s)).sru,18);act(s,gate(s),false);assert.equal(supply(s),undefined);refill(s);act(s,gate(s));assert.equal(supply(s).remaining,3);assert.equal(supply(s).until,s.time+120);});
test('ordinary untrained traveller spends prepaid gate use and real fare once',()=>{const s=openGate(),p=ride(s);assert.equal(p.reason,undefined);assert.equal(p.to,'east');assert.equal(s.dimensional.b,undefined);const r=applyGateTravel(s,'b',p);s.actors.b.location=p.to;assert.equal(r.coinDelta,-3);assert.equal(r.remaining,2);assert.equal(s.economy.balances.b,17);assert.equal(s.economy.balances.guild,103);assert.equal(s.actors.b.mana,0);assert.equal(ride(s).reason,'dimensional-gate-access');});
test('transit requires actual local presence, knowledge, physical capability, funds and live capacity',()=>{const s=openGate();s.actors.b.knowledge=[];assert.equal(ride(s).reason,'dimensional-gate-access');s.actors.b.knowledge=['fact-gate'];s.actors.b.living.health.injuries=[{blocks:['walk']}];assert.equal(ride(s).reason,'physical-capability');s.actors.b.living.health.injuries=[];s.economy.balances.b=2;assert.equal(ride(s).reason,'funds');s.economy.balances.b=20;s.time=supply(s).until-3;assert.equal(ride(s).reason,'dimensional-gate-access');assert.equal(supply(s).remaining,3);});
test('registered transit targets cannot bypass route requirements, stack actions or change endpoint',()=>{const s=openGate(),p=s.targets.portal;assert.throws(()=>validateDimensionalTarget(s,{...p,travel:{...p.travel,requires:[]}}),/gate access/);assert.throws(()=>validateDimensionalTarget(s,{...p,arcaneUse:{}}),/gate access/);assert.throws(()=>validateDimensionalTarget(s,{...p,travel:{...p.travel,to:'far-realm'}}),/gate access/);validateDimensionalTarget(s,p);});
test('replenishment discards expired units during action; closing releases gate dependency',()=>{const s=openGate();assert.equal(plan(s,here(s,'release-anchor',{subject:'west'})).reason,'dimensional-capability');s.time=supply(s).until-2;refill(s);act(s,gate(s,'replenish-transit-gate',2));assert.equal(supply(s).remaining,2);assert.equal(supply(s).until,s.time+120);act(s,gate(s,'close-transit-gate'));assert.equal(supply(s),undefined);assert.equal(ride(s).reason,'dimensional-gate-access');});
test('freight moves real goods between Runic warehouses only on success and uses one capacity',()=>{const s=warehouses(openGate()),x=freight(s);refill(s);const p=plan(s,x);assert.equal(p.sru,7);act(s,x,false);assert.equal(s.goods.stocks.source.ore,20);assert.equal(supply(s).remaining,3);act(s,x);assert.equal(s.goods.stocks.source.ore,15);assert.equal(s.goods.stocks.destination.ore,6);assert.equal(supply(s).remaining,2);assert.equal(s.actors.a.location,'yard');});
test('freight rejects foreign, uncommissioned, depleted and overflowing warehouses',()=>{const s=warehouses(openGate()),x=freight(s);s.runicArtifacts.destination.enterprise.organisation='foreign';assert.equal(plan(s,x).reason,'dimensional-gate-access');s.runicArtifacts.destination.enterprise.organisation='guild';s.runicArtifacts.destination.integrity=0;assert.equal(plan(s,x).reason,'dimensional-gate-access');s.runicArtifacts.destination.integrity=20;s.goods.stocks.source.ore=4;assert.equal(plan(s,x).reason,'stock');s.goods.stocks.source.ore=20;s.goods.stocks.destination.ore=Number.MAX_SAFE_INTEGER;assert.equal(plan(s,x).reason,'stock');});
test('witnessed natural Rift permits directed institutional gate after closure, never reverse without definition',()=>{const s=readyGate();const g=s.dimensionalGates.gate;delete g.route;g.rift='rift';g.to='far';s.targets.portal.travel.to='far-realm';validateDimensional(s);s.dimensionalRifts.rift.closesAt=s.time;act(s,gate(s));assert.equal(ride(s).to,'far-realm');g.from='far';g.to='west';assert.throws(()=>validateDimensionalGates(s),/invalid dimensional gate/);});
test('gate view exposes only known local or managed services; capacity exhaustion disables travel',()=>{const s=openGate();assert.equal(gateView(s,'b').dimensionalTransit[0].available,true);s.actors.b.knowledge=[];assert.equal(gateView(s,'b').dimensionalTransit,undefined);s.actors.b.knowledge=['fact-gate'];supply(s).remaining=0;assert.equal(gateView(s,'b').dimensionalTransit[0].available,false);assert.equal(ride(s).reason,'dimensional-gate-access');});
test('fully evolved resonance harmonization restores bounded reserves and relieves strain through real mana',()=>{const k='origin-resonance-vessel',s=heritage(apex(),k);reachMid(s,10);fully(s,k);m(s).sru=0;m(s).strain=20;const x=here(s,'harmonize-resonance',{subject:k,amount:3,seconds:6});const before=s.actors.a.mana;act(s,x,false);assert.equal(m(s).sru,0);assert.equal(m(s).strain,20);assert.equal(s.actors.a.mana,before-12);act(s,x);assert.equal(m(s).sru,18);assert.equal(m(s).strain,8);m(s).integrity=0;assert.equal(plan(s,x).reason,'dimensional-capability');});
test('fully evolved authority renewal requires demonstrated current authority and preserves bounded deadline',()=>{const k='first-space-sigil',s=heritage(apex(),k);reachApex(s,19);fully(s,k);act(s,ax(s,'leave-genesis'));act(s,exit(s));refill(s);if(m(s).authority)act(s,here(s,'release-spatial-authority',{subject:'west'}));act(s,sovereign(s,'west'));const x=here(s,'renew-spatial-authority',{subject:'west',seconds:4});assert.equal(plan(s,x).reason,'dimensional-capability');act(s,channel(s));s.time+=30;refill(s);const before=m(s).authority.until,p=plan(s,x);assert.equal(p.sru,12);act(s,x);assert.ok(m(s).authority.until>before);assert.ok(m(s).authority.until<=s.time+120);assert.equal(m(s).authority.used,true);});

// Use the existing earned XII trajectory and commissioned warehouse
// fixture, not fabricated native reserves, to exercise the new support.
test('material-funded rift bracing sustains an independent institutional aperture after natural collapse',()=>{
 const s=warehouses(readyGate()),g=s.dimensionalGates.gate;
 delete g.route;g.rift='rift';g.to='far';s.targets.portal.travel.to='far-realm';s.runicSites.destination.location='far-realm';
 g.brace={site:'source',item:'ore',amount:2,duration:900};validateDimensional(s);
 const natural=structuredClone(s.dimensionalRifts.rift);
 const brace=(amount=3)=>here(s,'brace-transit-gate',{subject:'gate',seconds:12,amount});
 const malformed=structuredClone(s);malformed.dimensionalGates.gate.brace.duration=3601;assert.throws(()=>validateDimensionalGates(malformed),/invalid gate brace/);
 const remote=structuredClone(s);remote.dimensionalGates.gate.brace.site='destination';assert.throws(()=>validateDimensionalGates(remote),/invalid gate brace/);
 const foreign=structuredClone(s);foreign.runicArtifacts.source.enterprise.organisation='other';assert.equal(plan(foreign,brace()).reason,'dimensional-gate-access');
 const empty=structuredClone(s);empty.goods.stocks.source.ore=1;assert.equal(plan(empty,brace()).reason,'stock');
 const worker=structuredClone(s);worker.organisations.guild.members.a.role='worker';assert.equal(plan(worker,brace()).reason,'dimensional-gate-access');
 const reserve=m(s).sru;act(s,brace(),false);assert.ok(m(s).sru<reserve);assert.equal(s.goods.stocks.source.ore,20);assert.equal(supply(s),undefined);
 refill(s);const result=act(s,brace());assert.equal(supply(s).remaining,3);assert.equal(supply(s).until,s.time+900);assert.equal(supply(s).braced,true);assert.equal(s.goods.stocks.source.ore,18);
 assert.deepEqual(result.gateBrace,{gate:'gate',site:'source',item:'ore',amount:2,until:supply(s).until,remaining:3});
 assert.deepEqual(s.dimensionalRifts.rift,natural);
 const deadline=supply(s).until;s.time+=150;assert.equal(ride(s).to,'far-realm');assert.equal(gateView(s,'b').dimensionalTransit[0].stabilisation.funded,true);
 // Freight and ordinary public passage share the same finite capacity.
 refill(s);act(s,freight(s));assert.equal(s.goods.stocks.source.ore,13);assert.equal(s.goods.stocks.destination.ore,6);assert.equal(supply(s).remaining,2);
 const passenger=ride(s);assert.equal(passenger.reason,undefined);assert.equal(applyGateTravel(s,'b',passenger).coinDelta,-3);assert.equal(supply(s).remaining,1);assert.equal(s.economy.balances.guild,103);
 refill(s);act(s,gate(s,'replenish-transit-gate',2));assert.equal(supply(s).remaining,3);assert.equal(supply(s).until,deadline);assert.equal(s.goods.stocks.source.ore,13);
 // Renewal requires further substrate, and old capacity expires if it
 // cannot survive the complete preparation interval.
 s.time=deadline-2;refill(s);act(s,brace(2));assert.equal(supply(s).remaining,2);assert.equal(supply(s).until,s.time+900);assert.equal(s.goods.stocks.source.ore,11);
 assert.deepEqual(s.dimensionalRifts.rift,natural);
 s.time=supply(s).until-3;assert.equal(ride(s).reason,'dimensional-gate-access');assert.equal(supply(s).remaining,2);
 act(s,gate(s,'close-transit-gate'));assert.equal(supply(s),undefined);assert.equal(ride(s).reason,'dimensional-gate-access');validateDimensional(s);
 assert.deepEqual(s.dimensionalRifts.rift,natural);assert.deepEqual(JSON.parse(JSON.stringify(s)),s);
});
test('gate admission requires the entire actual delayed journey, not just its nominal travel time',()=>{
 const s=openGate(),t=s.targets.portal;s.time=supply(s).until-t.travel.seconds;
 assert.equal(ride(s).reason,undefined);
 assert.equal(prepareGateTravel(s,'b',t,t.travel.seconds+1).reason,'dimensional-gate-access');
 assert.equal(gateView(s,'b').dimensionalTransit[0].available,true);
 s.time++;assert.equal(gateView(s,'b').dimensionalTransit[0].available,false);
 assert.equal(ride(s).reason,'dimensional-gate-access');
});
test('free transit yields canonical zero in the shared fare receipt',()=>{
 const s=openGate();s.dimensionalGates.gate.price=0;const before=structuredClone(s.economy.balances);const result=applyGateTravel(s,'b',ride(s));assert.equal(result.coinDelta,0);assert.deepEqual(JSON.parse(JSON.stringify(result)),result);assert.deepEqual(s.economy.balances,before);
});

import {candidateRunicLaw,prepareRunic,applyRunic} from './runic.mjs';
import {withRunicIndustry} from './runic-industry.mjs';
import {withRunicEnterprise,validateEnterpriseTarget} from './runic-enterprise.mjs';
test('earned gate freight becomes commissioned Runic production and real institutional sale',()=>{
 const s=readyGate(),g=s.dimensionalGates.gate;delete g.route;g.rift='rift';g.to='far';s.targets.portal.travel.to='far-realm';
 const l=withRunicEnterprise(withRunicIndustry(candidateRunicLaw(2)));l.materials={plate:{tolerance:20,durability:20,families:['thermal','light']}};l.cores={crystal:{capacity:50,throughput:20}};
 s.runicLaws={ra:l};s.runicPatterns={pattern:{law:'ra',glyphs:['thermal-warm','thermal-cool','light-illuminate','capacity-1'],material:'plate',core:'crystal'}};
 s.runicSites={source:{location:'yard',pattern:'pattern'},destination:{location:'far-realm',pattern:'pattern'}};
 // Isolated commissioned construct fixture, as in the enterprise suite;
 // acceptance, procurement, freight, manufacturing and sale are real actions.
 const maker={location:'yard',mana:100,knowledge:[],living:{health:{hp:100,injuries:[]}}};
 s.actors.maker=maker;s.actors.b.location='far-realm';s.actors.b.mana=100;
 s.runic={maker:{law:'ra',order:13,patterns:{pattern:4},study:{}}};
 const artifact=()=>({creator:'maker',owner:'maker',proven:true,integrity:20,charge:50,apex:{construct:true},production:{recipe:'fit',application:'warm',maxBatch:2}});
 s.runicArtifacts={source:artifact(),destination:artifact()};
 Object.assign(s.goods.items,{plate:{kind:'material'},crystal:{kind:'material'},fitting:{kind:'material'},slag:{kind:'material'}});
 s.goods.recipes.fit={inputs:{ore:2},outputs:{fitting:1},failure:{slag:1},tools:{}};
 Object.assign(s.goods.stocks,{source:{},destination:{},vendor:{ore:8},buyer:{},b:{}});
 s.world.entities.vendor={links:[{kind:'entity',id:'yard'}]};s.world.entities.buyer={links:[{kind:'entity',id:'far-realm'}]};
 Object.assign(s.economy.balances,{vendor:20,buyer:50});s.organisations.guild.members.b={role:'worker'};
 const run=(actor,site,kind,extra={},success=true)=>{const t={location:s.runicSites[site].location,progress:0,runic:{law:'ra',kind,subject:site,seconds:4,dc:1,...extra}};validateEnterpriseTarget(s,l,t);const p=prepareRunic(s,{actorId:actor},t);assert.equal(p.reason,undefined,JSON.stringify(p));s.actors[actor].mana-=p.action.cost;s.time+=p.action.seconds;return applyRunic(s,{actorId:actor},p,success);};
 const terms={organisation:'guild',role:'worker',wage:2};
 run('maker','source','offer-enterprise',terms);run('a','source','accept-enterprise',terms);
 // Local commissioning parties at their real site; low-level fixture
 // positions the maker, while the spatial owner actually realmwalks.
 s.actors.maker.location='far-realm';run('maker','destination','offer-enterprise',terms);
 refill(s);act(s,realm(s,'west'));run('a','destination','accept-enterprise',terms);refill(s);act(s,realm(s,'far'));
 run('a','source','enterprise-buy',{item:'ore',amount:6,other:'vendor',price:12});assert.equal(s.goods.stocks.vendor.ore,2);
 g.brace={site:'source',item:'ore',amount:2,duration:900};refill(s);act(s,here(s,'brace-transit-gate',{subject:'gate',amount:3,seconds:12}));
 assert.equal(s.goods.stocks.source.ore,4);
 refill(s);act(s,here(s,'gate-freight',{subject:'gate',fromSite:'source',toSite:'destination',item:'ore',amount:4,seconds:4}));
 assert.equal(s.goods.stocks.source.ore,undefined);assert.equal(s.goods.stocks.destination.ore,4);assert.equal(supply(s).remaining,2);
 const production=run('b','destination','enterprise-produce',{other:'fit',application:'warm',amount:2});
 assert.equal(production.success,true);assert.equal(s.goods.stocks.destination.ore,undefined);assert.equal(s.goods.stocks.destination.fitting,2);assert.equal(production.coinDelta,4);
 refill(s);act(s,realm(s,'west'));run('a','destination','enterprise-sell',{item:'fitting',amount:2,other:'buyer',price:20});
 assert.equal(s.goods.stocks.buyer.fitting,2);assert.equal(s.goods.stocks.destination.fitting,undefined);
 assert.equal(s.economy.balances.guild,104);assert.equal(s.economy.balances.vendor,32);assert.equal(s.economy.balances.buyer,30);assert.equal(s.economy.balances.b,24);
 assert.deepEqual(JSON.parse(JSON.stringify(s)),s);
});


test('funded spatial freight supplies military depots without moving the practitioner or creating goods',async()=>{
 const {validateLogistics}=await import('./military-logistics.mjs');
 const s=readyGate();s.revision=9;
 s.world.entities.homeDepot={};s.world.entities.fieldDepot={};
 s.goods.items.rations={name:'Rations',kind:'food'};
 s.goods.stocks.homeDepot={rations:20};s.goods.stocks.fieldDepot={rations:2};
 s.militaryDepots={homeDepot:{org:'guild',location:'yard',capacity:40,revision:1},fieldDepot:{org:'guild',location:'east',capacity:10,revision:1}};
 s.militaryFronts={front:{location:'east',owner:'guild'}};
 validateLogistics(s);
 const freight=(amount=5,item='rations')=>here(s,'gate-freight',{subject:'gate',fromSite:'homeDepot',toSite:'fieldDepot',item,amount,seconds:4});
 validateDimensionalTarget(s,freight());
 assert.equal(plan(s,freight()).reason,'dimensional-gate-access');
 act(s,gate(s));refill(s);
 assert.equal(plan(s,freight(5,'ore')).reason,'dimensional-gate-access');
 s.militaryFronts.front.owner='enemy';assert.equal(plan(s,freight()).reason,'dimensional-gate-access');s.militaryFronts.front.owner='guild';
 s.militaryDepots.fieldDepot.org='enemy';assert.equal(plan(s,freight()).reason,'dimensional-gate-access');s.militaryDepots.fieldDepot.org='guild';
 s.goods.stocks.fieldDepot.rations=8;assert.equal(plan(s,freight()).reason,'dimensional-gate-access');s.goods.stocks.fieldDepot.rations=2;
 const before=m(s).sru,loc=s.actors.a.location,uses=supply(s).remaining;
 const result=act(s,freight());
 assert.equal(result.freight.amount,5);assert.ok(m(s).sru<before);
 assert.equal(s.goods.stocks.homeDepot.rations,15);assert.equal(s.goods.stocks.fieldDepot.rations,7);
 assert.equal(supply(s).remaining,uses-1);assert.equal(s.actors.a.location,loc);
 assert.equal(s.militaryDepots.fieldDepot.revision,s.revision);validateLogistics(s);
});
