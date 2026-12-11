import {test} from 'node:test';
import assert from 'node:assert/strict';
import {candidateTransmutationLaw,genesisStages,genesisAxes,registerTransmutation,validateTransmutation,validateTransmutationTarget,prepareTransmutation,applyTransmutation,transmutationView} from './transmutation.mjs';
import {validateGoods} from './goods.mjs';
function setup(profile='F',focus='perception'){
 const s={time:0,rng:1234,actors:{a:{location:'garden',mana:100000,knowledge:[],living:{health:{hp:60,maxHp:100,injuries:[{id:'wound-heart',site:'heart',description:'Damaged heart',blocks:['exertion']},{id:'wound-arm',site:'arm',description:'Cut'}]}}}},targets:{},goods:{items:{fruit:{name:'Nutrient fruit',kind:'food'},biomass:{name:'Living substrate',kind:'material'}},recipes:{},stocks:{a:{fruit:10000,biomass:1000}}}};
 registerTransmutation(s,{transmutationLaws:{lt:withGenesisIdentity(withApexTransmutation(withAdvancedTransmutation(withIntermediateTransmutation(candidateTransmutationLaw('fruit','biomass')))))},transmutationEnroll:{a:{law:'lt',talent:{group:'life',disciplines:['transmutation'],profile},focus}}});validateTransmutation(s);validateGoods(s);return s;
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

import {withIntermediateTransmutation,prepareBiologicalProtection,applyBiologicalProtection} from './transmutation-middle.mjs';
import {preparePhysical,applyPhysical} from './physical-health.mjs';
const mod=k=>t('modify-organ',{subject:k}),integration=(a,b)=>t('integrate-systems',{subject:a,other:b}),adapt=k=>t('activate-adaptation',{subject:k}),refine=k=>t('refine-constitution',{subject:k});
const axes={heart:'circulatory',lung:'respiratory',brain:'neural',immune:'immune',bone:'skeletal',muscle:'muscular'};
const pairs={environment:['heart','lung'],kinetic:['bone','muscle'],magical:['brain','immune']};
const forms={environment:'endurance',kinetic:'resilience',magical:'regulation'};
function deepen(s,a,n){axis(s,a,4);for(let j=1;j<=Math.min(n,12);j++)open(s,a+'-node-'+j);for(let j=1;j<=n;j++)open(s,a+'-locus-'+j);}
function prepareVI(s,mode='environment'){reach(s,5);for(const k of pairs[mode])deepen(s,axes[k],8);learn(s,'modification');refill(s);return s;}
function prepareVII(s,mode='environment'){prepareVI(s,mode);for(const k of pairs[mode]){refill(s);act(s,mod(k));}deepen(s,'cellular',12);deepen(s,'metabolic',12);learn(s,'integration');refill(s);return s;}
function prepareVIII(s,mode='environment'){prepareVII(s,mode);act(s,integration(...pairs[mode]));deepen(s,'regenerative',12);deepen(s,'immune',12);learn(s,'adaptation');refill(s);return s;}
function hazard(s,kind,damage=20,seconds=2){const target={location:'garden',physical:{onSuccess:{damage,damageKind:kind}}};const p=prepareBiologicalProtection(s,'a',target,seconds);const physical=preparePhysical(s.actors.a,target,s.time,'hazard');s.time+=seconds;const result=applyBiologicalProtection(s,'a',p,physical,true);const health=applyPhysical(s.actors.a,result.plan,true);validateTransmutation(s);return {result,health};}
function prepareIX(s,mode='environment'){prepareVIII(s,mode);act(s,adapt(mode));hazard(s,mode);deepen(s,'endocrine',16);deepen(s,'integrative',16);learn(s,'refinement');refill(s);return s;}

import {withAdvancedTransmutation,validateGenesisSites} from './transmutation-advanced.mjs';
import {validateDevelopment} from './living-actor.mjs';
import {prepareGoods} from './goods.mjs';
function extended(){
 const s=setup();s.world={entities:{grove:{kind:'structure'}},facts:{'grove-fact':{entityId:'grove',kind:'fact'}}};s.actors.a.knowledge.push('grove-fact');
 s.actors.b={location:'garden',mana:100,knowledge:[],living:{health:{hp:100,maxHp:100,injuries:[]}}};
 s.goods.stocks.b={};s.goods.stocks.grove={};registerTransmutation(s,{transmutationEnroll:{b:{law:'lt',talent:{group:'other',disciplines:['transmutation'],profile:'F'},focus:'integration'}},genesisSites:{grove:{law:'lt',owner:'a',location:'garden',fact:'grove-fact',output:'fruit'}}});
 const p=prepareTransmutation(s,{actorId:'b'},use('perceive'));assert.equal(p.reason,undefined);s.actors.b.mana-=p.action.cost;s.time+=p.action.seconds;applyTransmutation(s,{actorId:'b'},p,true);validateTransmutation(s);return s;
}
const im=t('imprint-heredity',{subject:'endurance'}),offer=t('offer-symbiosis',{subject:'b'}),accept=t('accept-symbiosis',{subject:'a'}),share=t('share-genesis',{subject:'b',amount:4}),form=t('activate-metamorphosis',{subject:'endurance'}),grow=t('grow-architecture',{subject:'grove'}),cultivate=t('cultivate-architecture',{subject:'grove'}),harvest=t('harvest-architecture',{subject:'grove',amount:5});
function other(s,x){validateTransmutationTarget(s,x);const q={actorId:'b'},p=prepareTransmutation(s,q,x);assert.equal(p.reason,undefined,JSON.stringify(p));s.actors.b.mana-=p.action.cost;s.time+=p.action.seconds;applyTransmutation(s,q,p,true);validateTransmutation(s);return p;}
function prepareX(s,mode='environment'){prepareIX(s,mode);act(s,refine(forms[mode]));deepen(s,'hereditary',20);deepen(s,'endocrine',20);learn(s,'heredity');refill(s);return s;}
function prepareXI(s,mode='environment'){prepareX(s,mode);act(s,t('imprint-heredity',{subject:forms[mode]}));deepen(s,'immune',24);deepen(s,'integrative',24);learn(s,'symbiosis');refill(s);return s;}
function prepareXII(s,mode='environment'){prepareXI(s,mode);act(s,offer);other(s,accept);act(s,share);deepen(s,'cellular',28);deepen(s,'regenerative',28);learn(s,'metamorphosis');refill(s);return s;}
function prepareXIII(s,mode='environment'){prepareXII(s,mode);act(s,t('activate-metamorphosis',{subject:forms[mode]}));act(s,use('metamorphic'));deepen(s,'hereditary',32);deepen(s,'integrative',32);deepen(s,'cellular',32);deepen(s,'regenerative',32);open(s,'cellular-integration');open(s,'regenerative-integration');learn(s,'architecture');refill(s);return s;}

import {withApexTransmutation} from './transmutation-apex.mjs';
import {scopeTotals,registerWorldScopes,validateWorldScopes,scopeView} from './world-scope.mjs';
function cosmic(){const s=extended(),worldScopes={},biospheres={},wildSpecies={};
 const entity=(k,kind)=>{s.world.entities[k]={kind};const f='fact-'+k;s.world.facts[f]={entityId:k,kind:'fact'};s.actors.a.knowledge.push(f);return f;};
 for(const k of ['ancient','ascendant','seedlife'])wildSpecies[k]={fact:entity(k,'species'),family:k==='seedlife'?'seed':'flora'};
 worldScopes.realm={kind:'realm',fact:entity('realm','realm'),resistance:0};
 for(const k of ['world-one','world-two'])worldScopes[k]={kind:'world',parent:'realm',fact:entity(k,'world'),resistance:0};
 for(const [k,parent,loc,pop] of [['r1','world-one','garden',500000000000],['r2','world-one','coast',100000000000],['r3','world-two','far',200000000000]]){worldScopes[k]={kind:'region',parent,locations:[loc],fact:entity(k,'region'),resistance:0};biospheres[k]={capacity:1000000000000,populations:{ancient:pop}};}
 registerTransmutation(s,{worldScopes,biospheres,wildSpecies});validateTransmutation(s);return s;
}
const reconstruct=t('reconstruct-species',{subject:'r1',from:'ancient',to:'ascendant',seconds:12}),claimR=t('assert-life-dominion',{subject:'r1',seconds:12}),claimW=t('assert-life-dominion',{subject:'world-one',seconds:12}),create=t('form-biosphere',{subject:'world-one',species:'seedlife',seconds:12}),unify=t('unify-primordial',{subject:'realm',species:'seedlife',seconds:12}),destroy=t('unmake-biosphere',{subject:'realm',seconds:12});
function completeAxis(s,a){deepen(s,a,32);open(s,a+'-integration');}
function prepareXIV(s){prepareXIII(s);act(s,grow);for(const a of ['hereditary','immune','endocrine'])completeAxis(s,a);learn(s,'species');refill(s);return s;}
function prepareXV(s){prepareXIV(s);act(s,reconstruct);for(const a of ['neural','metabolic','circulatory'])completeAxis(s,a);learn(s,'dominion');refill(s);return s;}
function prepareXVI(s){prepareXV(s);act(s,claimR);for(const a of ['skeletal','muscular','respiratory','integrative'])completeAxis(s,a);learn(s,'genesis');refill(s);act(s,claimW);refill(s);return s;}
function prepareXVII(s){prepareXVI(s);act(s,create);for(const a of genesisAxes)completeAxis(s,a);open(s,'sanctuary-seed');learn(s,'primordial');refill(s);return s;}

import {withGenesisIdentity,genesisHeritage,genesisAptitudes,genesisIdentityEffects,genesisAuthorityResistance} from './transmutation-identity.mjs';
import {registerInheritance,validateInheritance,populationWeights} from './inheritance.mjs';
import {registerSupremeBirths,validateSupremeBirths} from './supreme-birth.mjs';
function heritage(s,...keys){const h=genesisHeritage();registerInheritance(s,{inheritanceCatalog:h.inheritanceCatalog});registerSupremeBirths(s,{supremeInheritances:h.supremeInheritances});const d=s.actors.a.living.development;for(const k of keys){const x=h.inheritanceCatalog[k];if(!d.ancestry.lineages.includes(x.lineage))d.ancestry.lineages.push(x.lineage);d.constitutions.push({id:k,nativeLaw:x.nativeLaw,origin:'inherited',lineage:x.lineage,expression:'dormant'});}validateInheritance(s);validateTransmutation(s);return s;}
const awakening=k=>t('awaken-genesis-trait',{subject:k}),evolution=(k,stage)=>t('evolve-genesis-trait',{subject:k,stage});
function awaken(s,k){refill(s);act(s,awakening(k));}
function evolve(s,k,n){refill(s);act(s,evolution(k,n));}
function fully(s,k){awaken(s,k);evolve(s,k,1);evolve(s,k,2);refill(s);}
test('nine correlated aptitude families, 63 graded traits and four Supreme candidates retain the shared population law',()=>{const s=setup('B'),h=genesisHeritage();assert.equal(genesisAptitudes.length,9);assert.equal(Object.keys(h.traits).length,67);assert.equal(Object.keys(h.supremeInheritances).length,4);assert.equal(v(s).aptitudes,undefined);act(s,t('assess'));assert.equal(v(s).aptitudes.perception,'A');assert.equal(v(s).aptitudes.architecture,'C');assert.equal(v(s).aptitudes.authority,'B');assert.throws(()=>withGenesisIdentity(l(s)),/builder/);s.actors.a.living.development.potential.find(p=>p.group==='genesis-architecture').profile='SS';assert.throws(()=>validateTransmutation(s),/invalid Genesis actor/);});
test('identity reuses shared base potential without overwriting other disciplines',()=>{const s=setup();const b={location:'garden',mana:100,knowledge:[],living:{health:{hp:100,maxHp:100,injuries:[]},development:{ancestry:{lineages:[]},constitutions:[],potential:[{group:'shared',disciplines:['transmutation','martial'],profile:'A'}]}}};s.actors.b=b;registerTransmutation(s,{transmutationEnroll:{b:{law:'lt',focus:'authority'}}});assert.equal(b.living.development.potential.length,10);assert.deepEqual(b.living.development.potential[0].disciplines,['transmutation','martial']);assert.equal(b.living.development.potential.find(p=>p.group==='genesis-authority').profile,'S');validateTransmutation(s);});
test('shared inheritance catalogue validates with real population pools and birth apparition registration',()=>{const k='origin-genesis-body',s=heritage(cosmic(),k),h=genesisHeritage();s.revision=1;registerInheritance(s,{inheritancePools:{biological:{nativeLaw:'transmutation-v1',traits:Object.keys(h.traits),weights:populationWeights}}});assert.equal(s.inheritancePools.biological.weights.supreme,1);validateInheritance(s);s.birthRegions={r1:['garden']};s.lifecycles={a:{ageSeconds:0,registeredAt:s.time}};const [f]=registerSupremeBirths(s,{actors:{a:s.actors.a}});assert.ok(f);assert.equal(s.world.facts[f].text,h.supremeInheritances[k].apparition);assert.deepEqual(s.supremeBirths[f].witnesses,['b']);assert.equal(s.actors.a.knowledge.includes(f),false);validateSupremeBirths(s);});
test('dormant inheritance cannot grant effects and awakening failure spends charge without expression',()=>{const k='eyes-of-the-eternal-living-codex',s=heritage(cosmic(),k);assert.equal(plan(s,awakening(k)).reason,'genesis-capability');reach(s,1);refill(s);const before=m(s).gcu;act(s,awakening(k),false);assert.equal(m(s).gcu,before-2);assert.equal(v(s).inheritedArchitectures.length,0);awaken(s,k);assert.equal(v(s).inheritedArchitectures[0].stage,0);assert.equal(plan(s,evolution(k,1)).reason,'genesis-capability');});
test('Living Codex improves actual comprehension, not free anatomy or automatic knowledge',()=>{const k='eyes-of-the-eternal-living-codex',s=heritage(cosmic(),k);reach(s,1);awaken(s,k);const before=s.actors.a.knowledge.slice();act(s,t('study',{subject:'vital',effort:1}));assert.equal(m(s).study.vital,3);assert.equal(plan(s,t('attune')).reason,'genesis-capability');assert.deepEqual(s.actors.a.knowledge,before);});
test('Origin Genesis Body enables paired opening after earned integration and preserves ordered prerequisites',()=>{const k='origin-genesis-body',s=heritage(cosmic(),k);prepareVII(s);act(s,integration('heart','lung'));awaken(s,k);evolve(s,k,1);refill(s);const x=t('align-genesis-pair',{subject:'neural-axis',other:'neural-channel-1'});assert.equal(plan(s,x).sru,undefined);assert.equal(plan(s,x).gcu,2);assert.equal(plan(s,t('align-genesis-pair',{subject:'neural-channel-1',other:'neural-axis'})).reason,'genesis-capability');act(s,x,false);assert.equal(m(s).open.includes('neural-axis'),false);refill(s);act(s,x);assert.ok(m(s).open.includes('neural-axis')&&m(s).open.includes('neural-channel-1'));assert.equal(plan(s,x).reason,'genesis-capability');});
test('Primordial Adaptive Bloodline increases real adaptive absorption and pays normal reserves',()=>{const k='primordial-adaptive-bloodline',s=heritage(cosmic(),k);prepareVIII(s);awaken(s,k);act(s,adapt('environment'));const before=m(s).gcu;const y=hazard(s,'environment',20);assert.equal(y.result.report.absorbed,12);assert.equal(m(s).gcu,before-2);assert.equal(v(s).stage.number,8);evolve(s,k,1);assert.equal(v(s).inheritedArchitectures[0].stage,1);});
test('Heart of Unending Renewal grants genuine tissue reconstruction and positive material costs',()=>{const k='heart-of-unending-renewal',s=heritage(cosmic(),k);ready4(ready3(ready2(s)));awaken(s,k);const p=plan(s,t('reconstruct-tissue',{amount:2}));assert.equal(p.heal,16);assert.equal(p.gcu,5);assert.equal(p.consume.amount,2);act(s,t('reconstruct-tissue',{amount:2}));assert.equal(v(s).stage.number,4);assert.equal(s.actors.a.living.health.hp,76);});
test('fully evolved Renewal Heart unlocks special paid healing without resurrecting or exceeding shared HP',()=>{const k='heart-of-unending-renewal',s=heritage(cosmic(),k);prepareXIII(s);act(s,grow);fully(s,k);const h=s.actors.a.living.health,x=t('renew-tissue',{subject:k,amount:4}),before=s.goods.stocks.a.biomass;const p=plan(s,x);assert.equal(p.heal,100-h.hp);assert.equal(p.consume.amount,2);act(s,x,false);assert.equal(s.goods.stocks.a.biomass,before-2);refill(s);act(s,x);assert.equal(h.hp,100);assert.equal(plan(s,x).reason,'genesis-capability');h.hp=0;assert.equal(plan(s,x).reason,'genesis-capability');});
test('upper grade authority constitution evolves in order and contributes territorial resistance',()=>{const k='genesis-authority-divine',s=heritage(cosmic(),k);prepareXI(s);awaken(s,k);assert.equal(plan(s,evolution(k,2)).reason,'genesis-capability');evolve(s,k,1);evolve(s,k,2);assert.equal(genesisAuthorityResistance(s,'a'),6);m(s).evolutions[k][1]='primordial';assert.throws(()=>validateTransmutation(s),/invalid Genesis actor/);});
test('Origin Genesis Body fully evolved unlocks world and realm species reconstruction, preserving total and skipping absent populations',()=>{const k='origin-genesis-body',s=heritage(cosmic(),k);prepareXVII(s);const world=t('reconstruct-species',{subject:'world-one',from:'ancient',to:'ascendant',seconds:12});assert.equal(plan(s,world).reason,'genesis-capability');fully(s,k);const realm=t('reconstruct-species',{subject:'realm',from:'ancient',to:'ascendant',seconds:12});assert.equal(plan(s,realm).reason,'genesis-capability');const before=scopeTotals(s,'world-one').population;act(s,world);assert.equal(scopeTotals(s,'world-one').population,before);assert.equal(s.biospheres.r1.populations.ascendant,500000000000);assert.equal(s.biospheres.r2.populations.ascendant,100000000000);refill(s);act(s,unify);refill(s);act(s,realm);assert.equal(scopeTotals(s,'realm').population,3000000000000);assert.equal(s.biospheres.r3.populations.ascendant,200000000000);assert.equal(v(s).stage.number,17);assert.equal(m(s).open.length,602);});
test('identity-enabled complete native trajectory and acquired imprint coexist with inherited architecture',()=>{const k='origin-genesis-body',s=heritage(cosmic(),k);prepareXVII(s);act(s,unify);fully(s,k);assert.equal(v(s).stage.number,17);assert.equal(v(s).inheritedArchitectures[0].stage,2);assert.equal(v(s).hereditaryImprint.transmissible,false);assert.equal(s.actors.a.living.development.constitutions.length,2);validateInheritance(s);validateTransmutation(s);});

import {withGenesisRefinement} from './transmutation-refinement.mjs';
test('earned Renewal Heart restores its own Genesis core with real charge, substrate and metabolic expenditure',()=>{
 const k='heart-of-unending-renewal',s=heritage(cosmic(),k);
 prepareIX(s); // Eight stages attained through the established native proof.
 assert.equal(v(s).stage.number,8);
 s.transmutationLaws.lt=withGenesisRefinement(l(s));
 const h=s.actors.a.living.health,x=t('restore-genesis-core',{subject:'wound-core'});
 h.injuries.push({id:'wound-core',site:'genesis-core',description:'Fractured core'});
 assert.equal(plan(s,x).reason,'genesis-capability');
 awaken(s,k);assert.equal(plan(s,x).reason,'genesis-capability');
 evolve(s,k,1);refill(s);
 const p=plan(s,x);assert.equal(p.reason,undefined,JSON.stringify(p));assert.equal(p.gcu,16);assert.equal(p.metabolic,4);assert.equal(p.consume.amount,3);
 const initial=s.goods.stocks.a.biomass;
 act(s,x,false);assert.ok(h.injuries.some(i=>i.id==='wound-core'));assert.equal(s.goods.stocks.a.biomass,initial-3);
 refill(s);const stage=v(s).stage.number,oldHp=h.hp;
 const r=act(s,x);assert.equal(r.restoredInjury,'wound-core');assert.equal(h.hp,oldHp);assert.equal(v(s).stage.number,stage);
 assert.equal(plan(s,x).reason,'genesis-capability');
});

import {nativeOffense} from './combat-offense.mjs';
import {deliveryPrecision} from './native-combat-delivery.mjs';
import {fundingCeiling} from './combat-endurance.mjs';
import {intrinsicDurability} from './native-durability.mjs';
test('attained Genesis architecture delivers a finite paid metamorphic attack and loses control under regulatory strain',()=>{
 const s=prepareXIII(cosmic(),'kinetic');act(s,grow);refill(s);s.transmutationLaws.lt=withGenesisRefinement(l(s));
 // Renew through its real native action if the earlier form is no longer active.
 if(m(s).form.until-s.time<4||!m(s).form.remaining)act(s,t('activate-metamorphosis',{subject:'resilience'}));
 const strike={...use('metamorphic'),combat:{kind:'strike',opponent:'b',damage:10,damageKind:'kinetic',scaling:'native'}};
 const measure=()=>{const p=plan(s,strike);assert.equal(p.reason,undefined,JSON.stringify(p));const plans={transmutation:p};return {p,offense:nativeOffense(s,'a',strike,plans),precision:deliveryPrecision(s,'a',strike,'transmutation',plans)};};
 const resistance=intrinsicDurability(s,'a');assert.ok(resistance.kinetic>0);assert.equal(resistance.magical,undefined);
 const healthy=measure();assert.ok(healthy.offense.bonus>0);assert.ok(healthy.precision>0);
 const before=m(s).strain;m(s).strain=Math.floor(l(s).strain/2);
 assert.ok(intrinsicDurability(s,'a').kinetic<resistance.kinetic);
 const strained=measure();assert.ok(strained.offense.bonus<healthy.offense.bonus);assert.ok(strained.precision<healthy.precision);
 const n=m(s),charge=n.gcu,metabolic=n.metabolic,uses=n.form.remaining;
 const funding=fundingCeiling(s,'a',{action:strained.p.action,transmutation:strained.p});assert.ok(funding.uses<=uses);
 act(s,strike,false);assert.equal(n.gcu,charge-strained.p.gcu);assert.equal(n.metabolic,metabolic-strained.p.metabolic);assert.equal(n.form.remaining,uses-1);
 assert.equal(n.proofs.length,13);assert.equal(s.actors.b.living.health.hp,100);
 refill(s);if(n.form.until-s.time<4||!n.form.remaining)act(s,t('activate-metamorphosis',{subject:'resilience'}));
 assert.ok(measure().precision>=strained.precision);assert.equal(n.proofs.length,13);
});

test('Genesis study follows the relevant correlated regulation aptitude, not broad grade alone',()=>{
 for(const [focus,gain] of [['regulation',6],['perception',4],['architecture',3]]){
  const s=reach(setup('C',focus),1);refill(s);const before=m(s).gcu,clock=s.time;
  act(s,t('study',{subject:'vital',effort:1}));
  assert.equal(m(s).study.vital,Math.min(l(s).study,gain));assert.equal(m(s).gcu,before-1);assert.equal(s.time,clock+8);
  assert.equal(plan(s,t('attune')).reason,'genesis-capability');assert.equal(v(s).aptitudes,undefined);
 }
});

test('Origin Genesis Body has a genuinely expanded biological reserve and ordered dependent alignment before expression',()=>{
 const s=heritage(setup(),'origin-genesis-body'),ordinary=setup();s.embodiedAscension=true;ordinary.embodiedAscension=true;reach(s,1);reach(ordinary,1);
 assert.equal(v(s).charge.capacity,3*v(ordinary).charge.capacity);assert.equal(v(s).metabolic.capacity,3*v(ordinary).metabolic.capacity);assert.equal(m(s).gcu,m(ordinary).gcu);
 refill(s);const x=t('align-genesis-pair',{subject:'cellular-axis',other:'cellular-channel-1'});assert.equal(plan(s,t('align-genesis-pair',{subject:'cellular-channel-1',other:'cellular-axis'})).reason,'genesis-capability');const p=plan(s,x),before=m(s).gcu;act(s,x,false);assert.equal(m(s).gcu,before-p.gcu);assert.ok(!m(s).open.includes('cellular-axis'));refill(s);act(s,x);assert.ok(m(s).open.includes('cellular-channel-1'));assert.equal(v(s).stage.number,1);assert.deepEqual(v(s).inheritedArchitectures,[]);validateTransmutation(s);
});
test('congenital Living Codex completes eligible biological principle study without granting structure or knowledge',()=>{
 const s=heritage(setup(),'eyes-of-the-eternal-living-codex');s.embodiedAscension=true;reach(s,1);refill(s);const knowledge=[...s.actors.a.knowledge],before=m(s).gcu;act(s,t('study',{subject:'vital',effort:1}));assert.equal(m(s).study.vital,l(s).study);assert.equal(m(s).gcu,before-1);assert.equal(plan(s,t('attune')).reason,'genesis-capability');assert.equal(plan(s,t('study',{subject:'cellular',effort:1})).reason,'genesis-capability');assert.deepEqual(s.actors.a.knowledge,knowledge);assert.deepEqual(v(s).inheritedArchitectures,[]);validateTransmutation(s);
});
test('Heart of Unending Renewal reconstructs actual damaged tissue at stage two using finite substrate',()=>{
 const s=heritage(setup(),'heart-of-unending-renewal');s.embodiedAscension=true;reach(s,2);refill(s);const x=t('renew-tissue',{subject:'heart-of-unending-renewal',amount:1}),hp=s.actors.a.living.health.hp,stock=s.goods.stocks.a.biomass,p=plan(s,x);assert.equal(p.heal,20);assert.equal(p.consume.amount,1);act(s,x);assert.equal(s.actors.a.living.health.hp,hp+20);assert.equal(s.goods.stocks.a.biomass,stock-1);assert.equal(s.actors.a.living.health.injuries.length,2);assert.equal(v(s).stage.number,2);assert.deepEqual(v(s).inheritedArchitectures,[]);validateTransmutation(s);
});
test('congenital Adaptive Bloodline responds to genuine environmental harm before integrated adaptation proof',()=>{
 const s=heritage(setup(),'primordial-adaptive-bloodline');s.embodiedAscension=true;ready4(ready3(ready2(s)));refill(s);
 const before=m(s).gcu,met=m(s).metabolic;const y=hazard(s,'environment',20);assert.equal(y.result.report.absorbed,9);assert.equal(m(s).gcu,before-3);assert.equal(m(s).metabolic,met-2);assert.equal(v(s).stage.number,3);assert.equal(m(s).adaptationProof,undefined);assert.equal(m(s).adaptation,undefined);assert.deepEqual(v(s).inheritedArchitectures,[]);validateTransmutation(s);
});


test('congenital Adaptive Bloodline can pay for distinct physical and magical responses without conventional proof',()=>{
 function make(trait){const s=trait?heritage(setup(),trait):setup();s.embodiedAscension=true;reach(s,3);refill(s);return s;}
 for(const channel of ['kinetic','magical']){
  const ordinary=make(),s=make('primordial-adaptive-bloodline'),n=m(s),before=n.gcu,met=n.metabolic,strain=n.strain;
  const plain=hazard(ordinary,channel,20);assert.equal(plain.health.hpDelta,-20);
  const actual=hazard(s,channel,20);assert.equal(actual.result.report.absorbed,9);assert.equal(actual.result.report.natural,true);assert.equal(actual.health.hpDelta,-11);
  assert.equal(n.gcu,before-3);assert.equal(n.metabolic,met-2);assert.equal(n.strain,strain+1);assert.equal(n.proofs.length,3);assert.equal(n.adaptationProof,undefined);assert.equal(n.adaptation,undefined);
  const injured=make('primordial-adaptive-bloodline');injured.actors.a.living.health.injuries.push({id:'blocked-organ',site:channel==='kinetic'?'muscle':'brain',description:'Damaged organ'});
  assert.equal(hazard(injured,channel,20).health.hpDelta,-20);
  const empty=make('primordial-adaptive-bloodline');m(empty).gcu=0;assert.equal(hazard(empty,channel,20).health.hpDelta,-20);
  const reserved=make('primordial-adaptive-bloodline'),target={location:'garden',physical:{onSuccess:{damage:20,damageKind:channel}}},p=prepareBiologicalProtection(reserved,'a',target,2),physical=preparePhysical(reserved.actors.a,target,reserved.time,'hazard');
  assert.equal(applyBiologicalProtection(reserved,'a',{...p,committedGcu:m(reserved).gcu},physical,true).report,undefined);
 }
 const spiritual=make('primordial-adaptive-bloodline');assert.equal(hazard(spiritual,'spiritual',20).health.hpDelta,-20);
});

test('Primordial Adaptive Bloodline primes a second functional modified organ pair without replacing native integration or consuming the other response',()=>{
 const s=heritage(cosmic(),'primordial-adaptive-bloodline');prepareVIII(s);
 act(s,adapt('environment'));hazard(s,'environment');assert.equal(m(s).proofs.length,8);
 for(const [axisName,organ] of [['skeletal','bone'],['muscular','muscle']]){deepen(s,axisName,8);refill(s);act(s,mod(organ));}
 refill(s);assert.equal(plan(s,adapt('kinetic')).reason,'genesis-capability');
 s.embodiedAscension=true;refill(s);act(s,adapt('environment'));const primary={...m(s).adaptation};
 const before=m(s).gcu;act(s,adapt('kinetic'));assert.equal(m(s).gcu,before-12);assert.deepEqual(m(s).adaptation,primary);
 assert.equal(m(s).parallelAdaptation.mode,'kinetic');assert.equal(v(s).parallelAdaptation.active,true);assert.equal(plan(s,adapt('kinetic')).reason,'genesis-capability');
 const k=hazard(s,'kinetic',20);assert.equal(k.result.report.adaptation,'kinetic');assert.equal(m(s).parallelAdaptation.uses,2);assert.deepEqual(m(s).adaptation,primary);
 const h=hazard(s,'environment',20);assert.equal(h.result.report.adaptation,'environment');assert.equal(m(s).adaptation.uses,2);assert.equal(m(s).parallelAdaptation.uses,2);
 assert.deepEqual([...m(s).integrated].sort(),['heart','lung']);assert.equal(m(s).adaptationProof,'environment');assert.equal(m(s).proofs.length,8);
 const injured=structuredClone(s);injured.actors.a.living.health.injuries.push({id:'blocked-bone',site:'bone',description:'Damaged bone'});assert.equal(v(injured).parallelAdaptation.active,false);
 s.time=primary.until;assert.equal(v(s).adaptation.active,false);assert.equal(v(s).parallelAdaptation.active,true);
 validateTransmutation(s);const forged=structuredClone(s);delete forged.embodiedAscension;assert.throws(()=>validateTransmutation(forged),/invalid Genesis actor/);
});


test('integrated Renewal Heart grows a personal seed heart early; ordinary refined bodies develop a single-organ reserve',async()=>{
 const {withGenesisRefinement}=await import('./transmutation-refinement.mjs');
 const {replaceInjuredOrgan,genesisManifestationPresence}=await import('./transmutation-advanced.mjs');
 const natural=heritage(setup(),'heart-of-unending-renewal'),ordinary=setup();
 for(const s of [natural,ordinary]){s.transmutationLaws.lt=withGenesisRefinement(l(s));s.embodiedAscension=true;validateTransmutation(s);prepareVII(s);act(s,integration('heart','lung'));refill(s);}
 const design={id:'seed-of-renewal',owner:'a',name:'Seed of the Everliving Heart',appearance:'A luminous seed heart beside the original',organs:['heart']};
 const activate=t('grow-renewal-form',{subject:'renewal-seed',expression:design}),regrow=t('regrow-organ',{subject:design.id,organ:'heart'});
 assert.equal(v(natural).stage.number,7);assert.equal(plan(ordinary,activate).reason,'genesis-capability');
 assert.equal(plan(natural,t('grow-renewal-form',{subject:'renewal-seed',expression:{...design,organs:['lung']}})).reason,'genesis-capability');
 const old=natural.goods.stocks.a.biomass,charge=m(natural).gcu,paid=plan(natural,activate);assert.ok(!paid.reason,JSON.stringify(paid));
 const failed=structuredClone(natural);act(failed,activate,false);assert.equal(m(failed).personalForms,undefined);assert.equal(failed.goods.stocks.a.biomass,old-paid.consume.amount);
 act(natural,activate);assert.equal(natural.goods.stocks.a.biomass,old-paid.consume.amount);assert.equal(m(natural).gcu,charge-paid.gcu);assert.equal(m(natural).form.remaining,0);assert.equal(m(natural).form.kind,'renewal-seed');assert.equal(plan(natural,use('metamorphic')).reason,'genesis-capability');assert.equal(v(natural).stage.number,7);
 assert.equal(genesisManifestationPresence(natural,'a').metabolicRelief,1);
 const impact={onSuccess:{damage:1,damageKind:'kinetic',injury:{site:'heart',description:'Damage to the heart'}}};
 const hp=natural.actors.a.living.health.hp,hit=replaceInjuredOrgan(natural,'a',impact,true);assert.ok(hit.report);assert.deepEqual(m(natural).form.spares,[]);assert.deepEqual(m(natural).personalForms[design.id].witnessed,['heart']);applyPhysical(natural.actors.a,hit.plan,true);assert.equal(natural.actors.a.living.health.hp,hp-1);assert.equal(genesisManifestationPresence(natural,'a'),null);
 const material=natural.goods.stocks.a.biomass,replacement=plan(natural,regrow);assert.ok(!replacement.reason,JSON.stringify(replacement));act(natural,regrow);assert.equal(natural.goods.stocks.a.biomass,material-replacement.consume.amount);assert.deepEqual(m(natural).form.spares,['heart']);assert.equal(genesisManifestationPresence(natural,'a').metabolicRelief,2);
 const corrupted=structuredClone(natural);m(corrupted).form.remaining=1;assert.throws(()=>validateTransmutation(corrupted),/invalid Genesis actor/);
 const expired=structuredClone(natural);expired.time=m(expired).form.until;assert.equal(genesisManifestationPresence(expired,'a'),null);assert.equal(plan(expired,regrow).reason,'genesis-capability');
 deepen(ordinary,'regenerative',12);deepen(ordinary,'immune',12);learn(ordinary,'adaptation');refill(ordinary);act(ordinary,adapt('environment'));hazard(ordinary,'environment');
 deepen(ordinary,'endocrine',16);deepen(ordinary,'integrative',16);learn(ordinary,'refinement');refill(ordinary);act(ordinary,refine('endurance'));refill(ordinary);
 assert.equal(v(ordinary).stage.number,9);
 const lung=t('grow-renewal-form',{subject:'renewal-seed',expression:{...design,id:'mist-lung',name:'Mist Lung',organs:['lung']}});
 assert.ok(!plan(ordinary,lung).reason,JSON.stringify(plan(ordinary,lung)));act(ordinary,lung);assert.deepEqual(m(ordinary).form.spares,['lung']);assert.equal(v(ordinary).stage.number,9);assert.equal(plan(ordinary,use('metamorphic')).reason,'genesis-capability');validateTransmutation(ordinary);
});


test('an independent integrated Renewal Heart originates its own reserve after real self-restoration and replenishes sacrificed anatomy',async()=>{
 const {currentFixture,validate,resolve,nextNpcTurn}=await import('./engine.mjs');
 const {ordinaryHuman}=await import('./living-actor.mjs');
 const trained=heritage(setup(),'heart-of-unending-renewal');trained.transmutationLaws.lt=withGenesisRefinement(l(trained));trained.embodiedAscension=true;
 prepareVII(trained);act(trained,integration('heart','lung'));refill(trained);
 let s={...currentFixture('independent-renewal-seed'),...trained,revision:0,history:{},targets:{},world:{gm:'gm',entities:{},facts:{}}};
 const a=s.actors.a;a.controller='world';a.attribute=100;a.proficiency=0;a.living={...ordinaryHuman('Living artisan'),...a.living};
 a.living.health.injuries.push({id:'new-heart-wound',site:'heart',description:'Damage to the cultivated heart'});
 a.agency={personality:{ambition:100,diligence:100,caution:100,compassion:20,sociability:20},relationships:{},goals:[{id:'repair-heart',targetId:'repair',intent:'cultivate-transmutation',motive:'survival',priority:100,repeat:false,done:false}],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0}};
 s.targets.repair=t('restore-organ',{subject:'new-heart-wound',organ:'heart'});validate(s);
 const step=()=>{s.time=Math.max(s.time,s.actors.a.agency.routine.nextAt);const request=nextNpcTurn(s,'world');assert.ok(request);const out=resolve(s,request,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.ok(out.result.success,JSON.stringify(out.result));assert.deepEqual(resolve(out.state,request,'world'),out);s=out.state;validate(s);return out.result;};
 const repaired=step();assert.equal(repaired.transmutation.restoredInjury,'new-heart-wound');assert.equal(m(s).personalForms,undefined);assert.ok(!s.actors.a.living.health.injuries.some(x=>x.id==='new-heart-wound'));
 const unmotivated=structuredClone(s);unmotivated.actors.a.agency.memory=[];unmotivated.time=unmotivated.actors.a.agency.routine.nextAt;
 const idle=nextNpcTurn(unmotivated,'world');if(idle){const result=resolve(unmotivated,idle,'world');assert.equal(result.state.transmutation.a.personalForms,undefined);}
 const stock=s.goods.stocks.a.biomass,created=step();assert.ok(created.transmutation.personalForm,JSON.stringify(created));const id=m(s).form.signature;
 assert.deepEqual(m(s).form.spares,['heart']);assert.equal(m(s).form.kind,'renewal-seed');assert.equal(s.goods.stocks.a.biomass,stock-created.transmutation.consumed.amount);
 s.targets.contact={location:'garden',progress:0,context:{actorId:'a',description:'Complete the hazardous garden duty',seconds:2,cost:1,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},physical:{onSuccess:{damage:4,damageKind:'kinetic',injury:{site:'heart',description:'Fresh heart trauma'}}}};
 s.actors.a.agency.goals.push({id:'garden-duty',targetId:'contact',intent:'attempt',motive:'duty',priority:100,repeat:false,done:false});
 const hp=s.actors.a.living.health.hp;step();assert.equal(s.actors.a.living.health.hp,hp-4);assert.deepEqual(m(s).form.spares,[]);assert.deepEqual(m(s).personalForms[id].witnessed,['heart']);
 const prior=s.goods.stocks.a.biomass,regrown=step();assert.equal(regrown.transmutation.metamorphicRenewal.kind,'regrow');assert.equal(s.goods.stocks.a.biomass,prior-regrown.transmutation.consumed.amount);assert.deepEqual(m(s).form.spares,['heart']);assert.equal(v(s).stage.number,7);assert.equal(s.actors.a.living.health.hp,hp-4);
});

test('an individually shaped ablative Genesis carapace spends real cultivated bone on substantial kinetic contact, not on ordinary wounds',async()=>{
 const {replaceInjuredOrgan,genesisManifestationPresence}=await import('./transmutation-advanced.mjs');
 const s=setup();s.transmutationLaws.lt=withGenesisRefinement(l(s));s.embodiedAscension=true;validateTransmutation(s);
 prepareIX(s,'kinetic');act(s,refine('resilience'));refill(s);
 const design={id:'ivory-mandala',owner:'a',name:'Ivory Mandala',appearance:'Overlapping pale rosettes of living bone',organs:['bone'],response:'ablative'};
 const activate=t('grow-renewal-form',{subject:'renewal-seed',expression:design});
 assert.equal(v(s).stage.number,9);
 assert.throws(()=>validateTransmutationTarget(s,t('grow-renewal-form',{subject:'renewal-seed',expression:{...design,organs:['heart']}})),/invalid advanced Genesis target/);
 const material=s.goods.stocks.a.biomass,paid=plan(s,activate);
 assert.ok(!paid.reason,JSON.stringify(paid));
 const failed=structuredClone(s);act(failed,activate,false);assert.equal(m(failed).personalForms,undefined);assert.equal(failed.goods.stocks.a.biomass,material-paid.consume.amount);
 const opening=act(s,activate);assert.equal(opening.personalForm.response,'ablative');assert.equal(s.goods.stocks.a.biomass,material-paid.consume.amount);
 assert.equal(genesisManifestationPresence(s,'a'),null);
 assert.equal(v(s).personalForms[0].response,'ablative');assert.deepEqual(m(s).form.spares,['bone']);
 const h=s.actors.a.living.health;h.hp=h.maxHp;
 const damage=Math.max(3,Math.ceil(h.maxHp/5)),contact={id:'living-plate-impact',onSuccess:{damage,damageKind:'kinetic',injury:{site:'arm',description:'Heavy impact'}}};
 for(const outcome of [{damage:1},{damage,damageKind:'magical'},{damage,damageKind:'spiritual'},{damage,fatal:true}]){
  assert.equal(replaceInjuredOrgan(s,'a',{onSuccess:{...contact.onSuccess,...outcome}},true).report,undefined);
  assert.deepEqual(m(s).form.spares,['bone']);
 }
 const expiry=m(s).form.until,absorbed=Math.min(Math.floor(damage/3),Math.max(1,Math.floor(h.maxHp/10))),before=h.hp;
 const impact=replaceInjuredOrgan(s,'a',contact,true);
 assert.equal(impact.report.kind,'ablation');assert.equal(impact.report.absorbed,absorbed);assert.deepEqual(m(s).form.spares,[]);
 assert.equal(impact.plan.onSuccess.damage,damage-absorbed);assert.deepEqual(impact.plan.onSuccess.injury,contact.onSuccess.injury);
 assert.equal(applyPhysical(s.actors.a,impact.plan,true).hpDelta,-(damage-absorbed));assert.equal(h.hp,before-damage+absorbed);assert.ok(h.injuries.some(i=>i.id==='living-plate-impact'&&i.site==='arm'));
 assert.equal(replaceInjuredOrgan(s,'a',contact,true).report,undefined);assert.deepEqual(m(s).personalForms[design.id].witnessed,['bone']);
 assert.equal(plan(s,t('develop-personal-form',{subject:design.id,expression:{id:'false-renewal',name:'False Renewal',mode:'renewal',organ:'bone'}})).reason,'genesis-capability');
 const regrow=t('regrow-organ',{subject:design.id,organ:'bone'}),restock=plan(s,regrow),stock=s.goods.stocks.a.biomass;
 assert.ok(!restock.reason,JSON.stringify(restock));act(s,regrow);assert.equal(s.goods.stocks.a.biomass,stock-restock.consume.amount);assert.equal(m(s).form.until,expiry);
 assert.deepEqual(m(s).form.spares,['bone']);
 const expired=structuredClone(s);expired.time=expiry;
 assert.equal(replaceInjuredOrgan(expired,'a',contact,true).report,undefined);assert.equal(plan(expired,regrow).reason,'genesis-capability');
 validateTransmutation(s);
 const forged=structuredClone(s);m(forged).personalForms[design.id].response='free-defense';assert.throws(()=>validateTransmutation(forged),/invalid Genesis actor/);
});

test('inherited adaptive anatomy can originate a distinctive protective manifestation after actual kinetic adaptation and independent remembered harm',async()=>{
 const {currentFixture,validate,resolve,nextNpcTurn,nativeProgressionOptions}=await import('./engine.mjs');
 const {ordinaryHuman}=await import('./living-actor.mjs');
 const ordinary=setup(),trained=heritage(setup(),'primordial-adaptive-bloodline');
 for(const s of [ordinary,trained]){
  s.transmutationLaws.lt=withGenesisRefinement(l(s));s.embodiedAscension=true;validateTransmutation(s);
  prepareVIII(s,'kinetic');act(s,adapt('kinetic'));hazard(s,'kinetic');refill(s);
 }
 const candidate=t('grow-renewal-form',{subject:'renewal-seed',expression:{id:'early-armor',owner:'a',name:'Living shell',appearance:'Layered living bone',organs:['bone'],response:'ablative'}});
 assert.equal(m(ordinary).proofs.length,8);assert.equal(m(trained).proofs.length,8);assert.equal(plan(ordinary,candidate).reason,'genesis-capability');
 assert.ok(!plan(trained,candidate).reason,JSON.stringify(plan(trained,candidate)));
 let s={...currentFixture('independent-living-carapace'),...trained,revision:0,history:{},targets:{},world:{gm:'gm',entities:{},facts:{}}};
 const a=s.actors.a;a.controller='world';a.attribute=100;a.proficiency=0;a.living={...ordinaryHuman('Bone artisan'),...a.living};
 a.living.health.hp=a.living.health.maxHp;
 const damage=Math.max(12,Math.ceil(a.living.health.maxHp*0.30));
 a.agency={personality:{ambition:100,diligence:100,caution:100,compassion:20,sociability:20},relationships:{},goals:[{id:'hazard-duty',targetId:'impact',intent:'attempt',motive:'duty',priority:100,repeat:false,done:false}],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0}};
 const hazardTarget=()=>({location:'garden',progress:0,context:{actorId:'a',description:'Complete a dangerous physical duty',seconds:2,cost:1,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},physical:{onSuccess:{damage,damageKind:'kinetic'}}});
 s.targets.impact=hazardTarget();validate(s);
 const step=()=>{s.time=Math.max(s.time,s.actors.a.agency.routine.nextAt);const request=nextNpcTurn(s,'world');assert.ok(request);const out=resolve(s,request,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.ok(out.result.success,JSON.stringify(out.result));assert.deepEqual(resolve(out.state,request,'world'),out);s=out.state;validate(s);return out.result;};
 const initial=step();assert.ok(initial.health.hpDelta<=-Math.ceil(s.actors.a.living.health.maxHp/20),JSON.stringify(initial));assert.equal(m(s).personalForms,undefined);
 const unmotivated=structuredClone(s);unmotivated.actors.a.agency.memory=[];unmotivated.time=unmotivated.actors.a.agency.routine.nextAt;
 const idle=nextNpcTurn(unmotivated,'world');if(idle)assert.equal(resolve(unmotivated,idle,'world').state.transmutation.a.personalForms,undefined);
 const stock=s.goods.stocks.a.biomass,created=step();assert.equal(created.transmutation.personalForm.response,'ablative',JSON.stringify(created));
 const id=m(s).form.signature;assert.equal(s.goods.stocks.a.biomass,stock-created.transmutation.consumed.amount);assert.deepEqual(m(s).form.spares,['bone']);
 s.targets.secondImpact=hazardTarget();s.actors.a.agency.goals.push({id:'second-duty',targetId:'secondImpact',intent:'attempt',motive:'duty',priority:100,repeat:false,done:false});
 const actual=step();assert.equal(actual.health.metamorphicRenewal.kind,'ablation',JSON.stringify(actual));assert.ok(actual.health.metamorphicRenewal.absorbed>0);assert.deepEqual(m(s).form.spares,[]);assert.deepEqual(m(s).personalForms[id].witnessed,['bone']);
 const material=s.goods.stocks.a.biomass,regrown=step();assert.equal(regrown.transmutation.metamorphicRenewal.kind,'regrow',JSON.stringify(regrown));assert.equal(s.goods.stocks.a.biomass,material-regrown.transmutation.consumed.amount);assert.deepEqual(m(s).form.spares,['bone']);assert.equal(m(s).proofs.length,8);
});
