import {test} from 'node:test';
import assert from 'node:assert/strict';
import {candidateDimensionalLaw,withIntermediateDimensional,withAdvancedDimensional,withApexDimensional,attainments,latticeCounts,registerDimensional,validateDimensional,validateDimensionalTarget,prepareDimensional,applyDimensional,dimensionalView} from './dimensional.mjs';
import {prepareTravel} from './travel-law.mjs';
function setup(profile='F',focus='perception'){
 const actor={location:'yard',mana:50000,knowledge:['fact-west','fact-east','fact-road'],living:{health:{hp:100,injuries:[]}}};
 const s={time:0,rng:123456789,actors:{a:actor},targets:{road:{location:'yard',progress:0,travel:{to:'east',cost:3,seconds:20,knowledge:'fact-road',requires:['walk']}},back:{location:'east',progress:0,travel:{to:'yard',cost:3,seconds:20,knowledge:'fact-road',requires:['walk']}}},world:{entities:{west:{},east:{},road:{}},facts:{'fact-west':{entityId:'west',kind:'fact'},'fact-east':{entityId:'east',kind:'fact'},'fact-road':{entityId:'road',kind:'fact'}}}};
 registerDimensional(s,{dimensionalLaws:{da:withDimensionalIdentity(withApexDimensional(withAdvancedDimensional(withIntermediateDimensional(candidateDimensionalLaw()))))},dimensionalAnchors:{west:{law:'da',location:'yard',fact:'fact-west'},east:{law:'da',location:'east',fact:'fact-east'}},dimensionalEnroll:{a:{law:'da',talent:{group:'spatial',disciplines:['dimensional'],profile},focus}}});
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
test('identity is opt-in; eight correlated aptitudes and 64 heritage catalogue definitions retain shared grade distribution',()=>{const s=setup('B'),h=dimensionalHeritage();assert.equal(dimensionalAptitudes.length,8);assert.equal(Object.keys(h.traits).length,64);assert.equal(Object.keys(h.supremeInheritances).length,8);assert.equal(populationWeights.supreme,1);assert.equal(v(s).aptitudes,undefined);act(s,t('assess'));assert.equal(v(s).aptitudes.perception,'A');assert.equal(v(s).aptitudes.lattice,'C');assert.equal(v(s).aptitudes.resonance,'B');assert.throws(()=>withDimensionalIdentity(l(s)),/builder/);s.actors.a.living.development.potential.find(g=>g.group==='dimensional-lattice').profile='SS';assert.throws(()=>validateDimensional(s),/dimensional actor/);});
test('enrollment preserves existing shared base potential and cannot overwrite correlated groups',()=>{const s=setup();const b={location:'yard',mana:100,knowledge:[],living:{health:{hp:100,injuries:[]},development:{ancestry:{lineages:[]},constitutions:[],potential:[{group:'shared',disciplines:['dimensional','arcane'],profile:'A'}]}}};s.actors.b=b;registerDimensional(s,{dimensionalEnroll:{b:{law:'da',focus:'authority'}}});assert.equal(b.living.development.potential[0].group,'shared');assert.deepEqual(b.living.development.potential[0].disciplines,['dimensional','arcane']);assert.equal(b.living.development.potential.length,9);validateDimensional(s);});
test('shared inheritance catalogue and population pool validate and preserve one-in-million Supreme rarity',()=>{const s=heritage(setup()),h=dimensionalHeritage();registerInheritance(s,{inheritancePools:{spatial:{nativeLaw:'dimensional-v1',traits:Object.keys(h.traits),weights:populationWeights}}});validateInheritance(s);assert.equal(s.inheritancePools.spatial.weights.supreme,1);assert.equal(Object.keys(s.inheritanceCatalog).length,64);});
test('Supreme birth apparition uses regional witnesses and hides private origin from newborn',()=>{const s=heritage(setup(),'heavens-spatial-eye');s.revision=1;s.time=10;s.world.entities.region={kind:'region'};s.birthRegions={region:['yard']};s.lifecycles={a:{ageSeconds:0,registeredAt:10}};s.actors.b={location:'yard',knowledge:[],living:{health:{hp:100,injuries:[]}}};const [k]=registerSupremeBirths(s,{actors:{a:s.actors.a}});assert.ok(k);assert.equal(s.world.facts[k].text,s.supremeInheritances['heavens-spatial-eye'].apparition);assert.deepEqual(s.supremeBirths[k].witnesses,['b']);assert.equal(s.actors.a.knowledge.includes(k),false);assert.equal(s.actors.b.knowledge.includes(k),true);validateSupremeBirths(s);});
test('dormant inherited trait cannot be used before awakening; failed awakening and evolution pay without expression',()=>{const k='heavens-spatial-eye',s=heritage(setup(),k);assert.equal(plan(s,awakenTrait(s,k)).reason,'dimensional-capability');reach(s,1);const before=m(s).sru;act(s,awakenTrait(s,k),false);assert.equal(m(s).sru,before-2);assert.equal(v(s).constitutions.length,0);awaken(s,k);assert.equal(v(s).constitutions[0].stage,0);assert.equal(plan(s,evolve(s,k,1)).reason,'dimensional-capability');assert.equal(plan(s,evolve(s,k,2)).reason,'dimensional-capability');});
test('perception gift improves actual learned principle gain without bypassing structural proof',()=>{const k='heavens-spatial-eye',s=heritage(setup(),k);reach(s,1);awaken(s,k);act(s,t('study',{subject:'orientation',effort:1}));assert.equal(m(s).study.orientation,4);assert.equal(plan(s,use('orient')).reason,'dimensional-capability');opens(s,'axis',6);opens(s,'facet',6);refill(s);act(s,t('study',{subject:'orientation',effort:1}));act(s,use('orient'));refill(s);act(s,evolve(s,k,1),false);assert.equal(m(s).architecture,undefined);ascend(s,k,1);assert.deepEqual(m(s).architecture[k],['orient']);assert.equal(plan(s,evolve(s,k,2)).reason,'dimensional-capability');});
test('upper-grade native constitution evolution is sequential and proof validated',()=>{const k='dimensional-lattice-legendary',s=heritage(apex(),k);reachMid(s,10);fully(s,k);assert.deepEqual(m(s).architecture[k],['passage','rift']);assert.equal(v(s).constitutions[0].stage,2);const previous=m(s).architecture[k][1];m(s).architecture[k][1]='primordial';assert.throws(()=>validateDimensional(s),/dimensional actor/);m(s).architecture[k][1]=previous;validateDimensional(s);});
test('fully evolved lattice architecture opens two real ordered eligible positions at positive cost',()=>{const k='infinite-lattice-body',s=heritage(apex(),k);reachMid(s,8);fully(s,k);const a=here(s,'align-lattice-pair',{subject:'pathway-31',other:'junction-31',seconds:4});assert.equal(plan(s,a).sru,3);const reverse=here(s,'align-lattice-pair',{subject:'junction-31',other:'pathway-31',seconds:4});assert.equal(plan(s,reverse).reason,'dimensional-capability');act(s,a,false);assert.equal(m(s).open.includes('pathway-31'),false);refill(s);act(s,a);assert.equal(m(s).open.includes('pathway-31'),true);assert.equal(m(s).open.includes('junction-31'),true);assert.equal(plan(s,a).reason,'dimensional-capability');});
test('Origin Resonance Vessel improves actual recovery and stabilisation, capped at native maximum',()=>{const k='origin-resonance-vessel',s=heritage(apex(),k);reachMid(s,10);fully(s,k);m(s).sru=0;const p=plan(s,here(s,'recover',{effort:2,seconds:2}));assert.equal(p.gain,12);act(s,here(s,'recover',{effort:2,seconds:2}));assert.equal(m(s).sru,12);m(s).strain=12;m(s).integrity=20;act(s,here(s,'stabilize',{effort:2,seconds:2}));assert.equal(m(s).strain,2);assert.equal(m(s).integrity,28);});
test('Eternal Anchor Heart restores witnessed remote endpoint and reduces actual native passage expenditure',()=>{const k='eternal-anchor-heart',s=heritage(apex(),k);reachAdv(s,12);fully(s,k);assert.equal(eff(s,'traverse').sru,5);const old=m(s).anchors.slice();act(s,realm(s,'west'));act(s,here(s,'release-sanctuary',{subject:'far'}));act(s,here(s,'release-boundary',{subject:'far'}));act(s,here(s,'release-anchor',{subject:'far'}));s.targets.returnRoad={location:'far-realm',progress:0,travel:{to:'yard',cost:2,seconds:20,knowledge:'fact-road',requires:['walk']}};walk(s,'returnRoad');refill(s);const x=here(s,'echo-attune',{subject:'rift',other:'far',seconds:4});act(s,x,false);assert.equal(m(s).anchors.includes('far'),false);refill(s);act(s,x);assert.equal(m(s).anchors.includes('far'),true);assert.equal(m(s).anchors.length,old.length);assert.equal(plan(s,x).reason,'dimensional-capability');});
test('Absolute Boundary Body increases actual prepaid protection and restores bounded capacity without extending duration',()=>{const k='absolute-boundary-body',s=heritage(apex(),k);reachAdv(s,14);fully(s,k);renewDominion(s);s.actors.b.location='yard';const x=hazard('a','west','yard'),p=prepareDimensionalWard(s,'b',x,2);assert.equal(p.strength,16);for(let i=0;i<2;i++)applyDimensionalWard(s,'b',p,{onSuccess:{damage:20,damageKind:'kinetic'}},true);const until=m(s).sanctuary.until;const replenish=here(s,'replenish-sanctuary',{subject:'west',amount:2,seconds:4});assert.equal(plan(s,replenish).sru,16);act(s,replenish);assert.equal(m(s).sanctuary.remaining,6);assert.equal(m(s).sanctuary.until,until);assert.equal(plan(s,replenish).reason,'dimensional-capability');});
test('Riftborn Traveller discounts real Rift actions after native prerequisites',()=>{const k='riftborn-traveller',s=heritage(apex(),k);reachAdv(s,12);awaken(s,k);ascend(s,k,1);refill(s);const p=plan(s,realm(s,'west'));assert.equal(p.sru,24);assert.equal(p.strain,9);assert.equal(p.wear,3);assert.equal(plan(s,realm(s,'west')).travel.to,'far-realm');});
test('World Seed reduces actual material-backed creation without producing free substrate',()=>{const k='primordial-world-seed',s=heritage(apex(),k);prepareXV(s);awaken(s,k);renewDominion(s);s.goods.stocks.a.ore=6;assert.equal(plan(s,formWorld(s)).reason,'materials-or-tools');s.goods.stocks.a.ore=7;const p=plan(s,formWorld(s));assert.equal(p.consume,7);assert.equal(p.sru,35);act(s,formWorld(s));assert.equal(s.goods.stocks.a.ore,undefined);assert.equal(v(s).attainment.number,15);});
test('First Space Sigil boosts actual authority channel with positive cost and no automatic progression',()=>{const k='first-space-sigil',s=heritage(apex(),k);reachAdv(s,13);awaken(s,k);ascend(s,k,1);refill(s);if(m(s).authority.until<=s.time)act(s,sovereign(s,'west'));const x=channel(s),p=plan(s,x),plain=plan(s,use('weave','west'));assert.equal(p.modifier,plain.modifier+8);assert.equal(p.sru,plain.sru+2);act(s,x);assert.equal(v(s).attainment.number,13);});
test('all 19 native attainments remain reachable with correlated potential and evolved inheritance',()=>{const s=heritage(apex(),'infinite-lattice-body');reachApex(s,19);fully(s,'infinite-lattice-body');assert.equal(v(s).attainment.number,19);assert.equal(m(s).open.length,473);assert.equal(v(s).constitutions[0].stage,2);validateDimensional(s);validateInheritance(s);});

import {withDimensionalRefinement} from './dimensional-refinement.mjs';
test('attained spatial lattice reconstruction spends resonance and strain and removes only the selected wound',()=>{
 const s=reachMid(extended(),10);refill(s);s.dimensionalLaws.da=withDimensionalRefinement(l(s));
 const h=s.actors.a.living.health;h.injuries.push({id:'fracture',site:'spatial-lattice',description:'Lattice fracture'},{id:'other',site:'arm',description:'Cut'});
 const x=here(s,'restore-lattice',{subject:'fracture',seconds:8}),p=plan(s,x);
 assert.equal(p.reason,undefined,JSON.stringify(p));const before=m(s).sru;act(s,x,false);assert.equal(m(s).sru,before-p.sru);assert.ok(h.injuries.some(i=>i.id==='fracture'));
 refill(s);const r=act(s,x);assert.equal(r.restoredInjury,'fracture');assert.deepEqual(h.injuries.map(i=>i.id),['other']);assert.equal(m(s).proofs.length,10);assert.equal(plan(s,x).reason,'dimensional-capability');
});

import {nativeOffense} from './combat-offense.mjs';
import {deliveryPrecision} from './native-combat-delivery.mjs';
test('attained spatial folding loses delivery and precision with lattice injury and strain, then recovers through paid stabilization',()=>{
 const s=reach(setup(),5);refill(s);s.dimensionalLaws.da=withDimensionalRefinement(l(s));
 const strike={...use('fold','west'),combat:{kind:'strike',opponent:'b',damage:10,damageKind:'magical',scaling:'native'}};
 const compare=()=>{const native=plan(s,strike);assert.equal(native.reason,undefined,JSON.stringify(native));const plans={dimensional:native};return {native,power:nativeOffense(s,'a',strike,plans),precision:deliveryPrecision(s,'a',strike,'dimensional',plans)};};
 const healthy=compare();assert.ok(healthy.power.bonus>0);assert.ok(healthy.precision>0);
 m(s).integrity=Math.floor(l(s).integrity/2);m(s).strain=Math.floor(l(s).strain/2);
 validateDimensional(s);const impaired=compare();
 assert.ok(impaired.power.bonus<healthy.power.bonus);assert.ok(impaired.precision<healthy.precision);
 const before=m(s).sru,mana=s.actors.a.mana;act(s,strike);assert.equal(m(s).sru,before-impaired.native.sru);
 assert.equal(s.actors.a.mana,mana-impaired.native.action.cost);
 refill(s);const restored=compare();assert.equal(restored.power.bonus,healthy.power.bonus);assert.equal(restored.precision,healthy.precision);
 assert.equal(m(s).proofs.length,5);
});

test('correlated spatial comprehension uses the actual family learning curve',()=>{
 for(const [focus,gain] of [['perception',6],['resonance',4],['authority',3]]){
  const s=reach(setup('C',focus),1),target=t('study',{subject:'orientation',effort:1});
  const before=m(s).sru,clock=s.time;act(s,target);
  assert.equal(m(s).study.orientation,Math.min(l(s).study,gain));assert.equal(m(s).sru,before-1);assert.equal(s.time,clock+2);
  assert.equal(plan(s,use('orient')).reason,'dimensional-capability');assert.equal(v(s).aptitudes,undefined);
 }
});

test('congenital Origin Resonance Vessel grows the actual native reservoir and recovery without granting resonance or attainment',()=>{
 const s=heritage(setup(),'origin-resonance-vessel'),ordinary=setup();s.embodiedAscension=true;ordinary.embodiedAscension=true;
 reach(s,1);reach(ordinary,1);assert.equal(v(s).resonance.capacity,3*v(ordinary).resonance.capacity);assert.equal(m(s).sru,m(ordinary).sru);
 m(ordinary).sru=0;m(s).sru=0;const r=t('recover',{effort:1,seconds:2});const gain=plan(ordinary,r).gain;act(s,r);assert.equal(m(s).sru,gain*3);
 m(s).strain=4;const before=m(s).sru,mana=s.actors.a.mana,h=t('harmonize-resonance',{subject:'origin-resonance-vessel',amount:1});act(s,h);assert.ok(m(s).sru>before);assert.equal(m(s).strain,0);assert.equal(s.actors.a.mana,mana-4);assert.equal(v(s).attainment.number,1);assert.deepEqual(v(s).constitutions,[]);validateDimensional(s);
});
test('congenital Infinite Lattice Body opens two eligible dependent positions before expression and pays once',()=>{
 const s=heritage(setup(),'infinite-lattice-body');s.embodiedAscension=true;reach(s,1);refill(s);
 const entries=Object.entries(l(s).positions).filter(([k,d])=>k!=='nucleus-1'&&d.minimum<=1&&!m(s).open.includes(k));
 const pair=entries.flatMap(([k,d])=>d.requires.every(x=>m(s).open.includes(x))?entries.filter(([j,e])=>j!==k&&e.requires.includes(k)&&e.requires.every(x=>x===k||m(s).open.includes(x))).map(([j])=>[k,j]):[])[0];assert.ok(pair);
 const [subject,other]=pair,x=t('align-lattice-pair',{subject,other,seconds:4});assert.equal(plan(s,t('align-lattice-pair',{subject:other,other:subject,seconds:4})).reason,'dimensional-capability');
 const p=plan(s,x),before=m(s).sru;act(s,x,false);assert.equal(m(s).sru,before-p.sru);assert.ok(!m(s).open.includes(subject));refill(s);act(s,x);assert.ok(pair.every(k=>m(s).open.includes(k)));assert.equal(v(s).attainment.number,1);assert.deepEqual(v(s).constitutions,[]);validateDimensional(s);
});
test('Heaven Spatial Eye comprehends an eligible native principle in one paid study but cannot grant structural evidence',()=>{
 const s=heritage(setup(),'heavens-spatial-eye');s.embodiedAscension=true;reach(s,1);refill(s);
 const before=m(s).sru;act(s,t('study',{subject:'orientation',effort:1}));assert.equal(m(s).study.orientation,l(s).study);assert.equal(m(s).sru,before-1);assert.equal(plan(s,use('orient')).reason,'dimensional-capability');assert.equal(plan(s,t('study',{subject:'anchoring',effort:1})).reason,'dimensional-capability');assert.equal(v(s).attainment.number,1);assert.deepEqual(v(s).constitutions,[]);validateDimensional(s);
});

test('congenital Riftborn Traveller substantially reduces actual known-rift passage costs but never bypasses traversal gates',()=>{
 const s=heritage(apex(),'riftborn-traveller');reachAdv(s,12);refill(s);const x=realm(s,'west'),normal=plan(s,x);assert.equal(normal.reason,undefined);
 s.embodiedAscension=true;const p=plan(s,x);assert.equal(p.reason,undefined);assert.equal(p.sru,normal.sru-11);assert.equal(p.strain,normal.strain-4);assert.equal(p.wear,normal.wear-2);assert.equal(p.action.cost,normal.action.cost);
 const before=m(s).sru,now=s.time;act(s,x);assert.equal(m(s).sru,before-p.sru);assert.equal(s.time,now+p.action.seconds);assert.equal(s.actors.a.location,p.travel.to);assert.deepEqual(v(s).constitutions,[]);validateDimensional(s);
});
test('congenital Primordial World Seed forms a real inner world with reduced physical substrate and native expenditure',()=>{
 const s=heritage(apex(),'primordial-world-seed');prepareXV(s);renewDominion(s);s.embodiedAscension=true;
 s.goods.stocks.a.ore=3;assert.equal(plan(s,formWorld(s)).reason,'materials-or-tools');s.goods.stocks.a.ore=4;const p=plan(s,formWorld(s));assert.equal(p.consume,4);assert.equal(p.sru,23);assert.equal(p.strain,10);assert.equal(p.wear,2);
 act(s,formWorld(s));assert.equal(s.goods.stocks.a.ore,undefined);assert.equal(v(s).attainment.number,15);assert.deepEqual(v(s).constitutions,[]);validateDimensional(s);
});
test('congenital Absolute Boundary Body reinforces an actual paid ward and First Space Sigil grants substantial scoped authority',()=>{
 const s=heritage(apex(),'absolute-boundary-body');reachAdv(s,14);renewDominion(s);s.actors.b.location='yard';const x=hazard('a','west','yard'),plain=prepareDimensionalWard(s,'b',x,2);
 s.embodiedAscension=true;const p=prepareDimensionalWard(s,'b',x,2);assert.equal(p.strength,plain.strength+12);
 const other=heritage(apex(),'first-space-sigil');reachAdv(other,13);refill(other);if(m(other).authority.until<=other.time)act(other,sovereign(other,'west'));
 const normal=plan(other,channel(other));other.embodiedAscension=true;const native=plan(other,channel(other));assert.equal(native.modifier,normal.modifier+11);assert.equal(native.sru,normal.sru);assert.equal(native.strain,normal.strain);act(other,channel(other));assert.equal(v(other).attainment.number,13);assert.deepEqual(v(other).constitutions,[]);validateDimensional(other);
});


test('Absolute Boundary Body raises a real early anchored ward without awarding conventional boundary proof',()=>{
 const s=heritage(setup(),'absolute-boundary-body'),ordinary=setup();s.embodiedAscension=true;ordinary.embodiedAscension=true;
 reach(s,3);reach(ordinary,3);refill(s);refill(ordinary);
 const x=localRaise(s,'west');assert.equal(plan(ordinary,x).reason,'dimensional-capability');
 assert.equal(plan(s,localRaise(s,'east')).reason,'dimensional-capability');
 const p=plan(s,x),before=m(s).sru,clock=s.time;assert.equal(p.reason,undefined);assert.equal(p.proof,null);
 act(s,x);assert.equal(m(s).sru,before-p.sru);assert.equal(s.time,clock+p.action.seconds);assert.equal(m(s).proofs.length,3);
 assert.equal(m(s).boundary.anchor,'west');assert.equal(plan(s,x).reason,'dimensional-capability');
 const physical={onSuccess:{damage:20,damageKind:'magical'}},target={location:'yard',physical},ward=prepareDimensionalWard(s,'a',target,2);
 assert.ok(ward);const reserve=m(s).sru,stress=m(s).strain;
 const blocked=applyDimensionalWard(s,'a',ward,physical,true);assert.ok(blocked.report.absorbed>0);assert.ok(blocked.plan.onSuccess.damage<20);
 assert.equal(m(s).sru,reserve+blocked.report.sruDelta);assert.equal(m(s).strain,stress+2);assert.equal(m(s).proofs.length,3);
 assert.deepEqual(applyDimensionalWard(s,'a',ward,{onSuccess:{damage:20,damageKind:'spiritual'}},true),{plan:{onSuccess:{damage:20,damageKind:'spiritual'}}});
 validateDimensional(s);m(s).sru=0;assert.equal(prepareDimensionalWard(s,'a',target,2),null);refill(s);
 act(s,here(s,'release-boundary',{subject:'west'}));assert.equal(m(s).boundary,undefined);
 // Conventional boundary evidence still has to be earned through the ordinary route.
 const later=heritage(extended(),'absolute-boundary-body');later.embodiedAscension=true;boundaryReady(later);act(later,raise(later));assert.equal(m(later).proofs.length,7);assert.equal(m(later).proofs.at(-1),'boundary');
});

test('congenital Infinite Lattice supports a paid redundant personal fold before ordinary boundary attainment',()=>{
 for(const inherited of [false,true]){
  const s=inherited?heritage(setup('C'),'infinite-lattice-body'):setup('C');s.embodiedAscension=true;reach(s,5);refill(s);
  const pair={...use('fold','west'),dimensionalUse:{law:'da',application:'fold',anchor:'west',routing:['junction-1','junction-2'],personal:'a'}};
  const triple={...pair,dimensionalUse:{...pair.dimensionalUse,routing:[...pair.dimensionalUse.routing,'junction-3']}};
  validateDimensionalTarget(s,pair);
  const normal=plan(s,pair);assert.equal(normal.reason,undefined);
  if(!inherited){assert.throws(()=>validateDimensionalTarget(s,triple),/personal spatial routing/);assert.equal(plan(s,triple).reason,'dimensional-capability');continue;}
  validateDimensionalTarget(s,triple);const redundant=plan(s,triple);assert.equal(redundant.reason,undefined);assert.equal(redundant.sru,normal.sru+2);assert.equal(redundant.strain,Math.max(0,normal.strain-1));assert.equal(redundant.wear,0);assert.equal(normal.wear,1);
  const before=m(s).sru,integrity=m(s).integrity,out=act(s,triple,false);assert.equal(out.sruDelta,-redundant.sru);assert.equal(m(s).sru,before-redundant.sru);assert.equal(m(s).integrity,integrity);assert.equal(m(s).proofs.length,5);assert.deepEqual(v(s).constitutions,[]);
  assert.throws(()=>validateDimensionalTarget(s,{...triple,dimensionalUse:{...triple.dimensionalUse,routing:['junction-1','junction-1','junction-3']}}),/personal spatial routing/);
  assert.equal(plan(s,{...triple,dimensionalUse:{...triple.dimensionalUse,routing:['junction-1','junction-2','junction-216']}}).reason,'dimensional-capability');
 }
});
