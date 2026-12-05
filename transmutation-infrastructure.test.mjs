import {test} from 'node:test';
import assert from 'node:assert/strict';
import {candidateTransmutationLaw,genesisStages,genesisAxes,registerTransmutation,validateTransmutation,validateTransmutationTarget,prepareTransmutation,applyTransmutation,transmutationView} from './transmutation.mjs';
import {validateGoods} from './goods.mjs';
function setup(profile='F'){
 const s={time:0,rng:1234,actors:{a:{location:'garden',mana:100000,knowledge:[],living:{health:{hp:60,maxHp:100,injuries:[{id:'wound-heart',site:'heart',description:'Damaged heart',blocks:['exertion']},{id:'wound-arm',site:'arm',description:'Cut'}]}}}},targets:{},goods:{items:{fruit:{name:'Nutrient fruit',kind:'food'},biomass:{name:'Living substrate',kind:'material'}},recipes:{},stocks:{a:{fruit:10000,biomass:1000}}}};
 registerTransmutation(s,{transmutationLaws:{lt:withGenesisInfrastructure(withGenesisIdentity(withApexTransmutation(withAdvancedTransmutation(withIntermediateTransmutation(candidateTransmutationLaw('fruit','biomass'))))))},transmutationEnroll:{a:{law:'lt',talent:{group:'life',disciplines:['transmutation'],profile},focus:'perception'}}});validateTransmutation(s);validateGoods(s);return s;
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
function prepareX(s){prepareIX(s);act(s,refine('endurance'));deepen(s,'hereditary',20);deepen(s,'endocrine',20);learn(s,'heredity');refill(s);return s;}
function prepareXI(s){prepareX(s);act(s,im);deepen(s,'immune',24);deepen(s,'integrative',24);learn(s,'symbiosis');refill(s);return s;}
function prepareXII(s){prepareXI(s);act(s,offer);other(s,accept);act(s,share);deepen(s,'cellular',28);deepen(s,'regenerative',28);learn(s,'metamorphosis');refill(s);return s;}
function prepareXIII(s){prepareXII(s);act(s,form);act(s,use('metamorphic'));deepen(s,'hereditary',32);deepen(s,'integrative',32);deepen(s,'cellular',32);deepen(s,'regenerative',32);open(s,'cellular-integration');open(s,'regenerative-integration');learn(s,'architecture');refill(s);return s;}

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

import {withGenesisInfrastructure,sanctuaryResistance} from './transmutation-infrastructure.mjs';
const tissue={...t('treat-genesis-tissue',{patient:'c',amount:2,seconds:8})},organ=t('treat-genesis-organ',{patient:'c',subject:'injured-heart',organ:'heart',seconds:8}),auth=t('authorize-genesis-care',{subject:'tissue',healer:'a',seconds:2}),revoke=t('revoke-genesis-care',{subject:'tissue',healer:'a',seconds:2});
const formS=t('form-genesis-sanctuary',{subject:'grove',seconds:8}),ward=t('renew-sanctuary-ward',{subject:'grove',seconds:8}),restore=t('restore-sanctuary-life',{subject:'grove',species:'seedlife',seconds:8}),commission=t('commission-genesis-site',{subject:'grove',organisation:'guild',seconds:8}),dispatch=t('dispatch-genesis-stock',{subject:'grove',amount:5,seconds:8});
function infra(){
 const s=cosmic();s.actors.c={location:'garden',mana:0,knowledge:[],living:{health:{hp:50,maxHp:100,injuries:[{id:'injured-heart',site:'heart',description:'injured heart'}]}}};s.targets.tissue=tissue;s.targets.organ=organ;s.targets.auth=auth;s.targets.revoke=revoke;
 s.world.entities.guild={kind:'organisation'};s.goods.stocks.guild={};s.organisations={guild:{roles:{manager:{permissions:['treasury']},worker:{permissions:[]}},members:{a:{role:'manager'}}}};return s;
}
function patient(s,x=auth){const q={actorId:'c'};validateTransmutationTarget(s,x);const p=prepareTransmutation(s,q,x);assert.equal(p.reason,undefined,JSON.stringify(p));s.time+=p.action.seconds;const r=applyTransmutation(s,q,p,true);validateTransmutation(s);return r;}
function treatment(s,k='tissue',success=true){const q={actorId:'a',targetId:k},x=s.targets[k];validateTransmutationTarget(s,x);const p=prepareTransmutation(s,q,x);assert.equal(p.reason,undefined,JSON.stringify(p));s.time+=p.action.seconds;s.actors.a.mana-=p.action.cost;const r=applyTransmutation(s,q,p,success);validateTransmutation(s);return r;}
const tp=(s,k='tissue')=>prepareTransmutation(s,{actorId:'a',targetId:k},s.targets[k]);
function formed(){const s=infra();prepareXVII(s);act(s,formS);return s;}
test('infrastructure opt-in and patient consent requires actual patient and exact treatment target',()=>{const s=infra();assert.equal(l(s).infrastructure,true);assert.throws(()=>withGenesisInfrastructure(l(s)),/builder/);assert.equal(prepareTransmutation(s,{actorId:'b'},auth).reason,'patient-consent-required');assert.equal(prepareTransmutation(s,{actorId:'a'},auth).reason,'patient-consent-required');assert.equal(s.transmutation.c,undefined);patient(s);assert.equal(s.genesisCare.c.healer,'a');assert.equal(s.genesisCare.c.target,'tissue');assert.equal(transmutationView(s,'c').genesisCare.active,true);assert.equal(prepareTransmutation(s,{actorId:'c'},auth).reason,'patient-consent-required');});
test('noncultivator grants and revokes independently, and different treatment requires fresh authorization',()=>{const s=infra();reach(s,5);refill(s);assert.equal(tp(s).reason,'patient-consent-required');patient(s);assert.equal(tp(s,'organ').reason,'patient-consent-required');patient(s,revoke);assert.equal(tp(s).reason,'patient-consent-required');patient(s);s.actors.c.location='remote';assert.equal(tp(s).reason,'patient-consent-required');patient(s,{...revoke,location:'remote'});assert.equal(s.genesisCare.c,undefined);});
test('failed patient treatment pays healer resources and uses consent without altering patient',()=>{const s=infra();reach(s,5);refill(s);patient(s);const before=m(s).gcu,material=s.goods.stocks.a.biomass;const r=treatment(s,'tissue',false);assert.equal(m(s).gcu,before-8);assert.equal(s.goods.stocks.a.biomass,material-2);assert.equal(s.actors.c.living.health.hp,50);assert.equal(r.treatment.hpDelta,0);assert.equal(s.genesisCare.c,undefined);assert.equal(tp(s).reason,'patient-consent-required');});
test('actual patient healing and organ repair use existing HP and injury owner, no progression shortcut',()=>{const s=infra();reach(s,5);refill(s);patient(s);const h=s.actors.a.living.health.hp;const r=treatment(s);assert.equal(r.treatment.hpDelta,10);assert.equal(s.actors.c.living.health.hp,60);assert.equal(s.actors.a.living.health.hp,h);refill(s);patient(s,t('authorize-genesis-care',{subject:'organ',healer:'a',seconds:2}));const x=treatment(s,'organ');assert.equal(x.treatment.restoredInjury,'injured-heart');assert.equal(s.actors.c.living.health.injuries.length,0);assert.equal(v(s).stage.number,5);});
test('consent must last through treatment, no treatment of deceased or full-health patient',()=>{const s=infra();reach(s,5);refill(s);patient(s);s.time=s.genesisCare.c.until-7;assert.equal(tp(s).reason,'patient-consent-required');s.time=s.genesisCare.c.until;s.actors.c.living.health.hp=0;assert.equal(prepareTransmutation(s,{actorId:'c'},auth).reason,'patient-consent-required');s.actors.c.living.health.hp=100;patient(s);assert.equal(tp(s).reason,'genesis-capability');});
test('sanctuary needs completed seed, existing living architecture, regional knowledge and paid formation',()=>{const s=infra();prepareXVI(s);assert.equal(plan(s,formS).reason,'genesis-capability');act(s,create);for(const a of genesisAxes)completeAxis(s,a);open(s,'sanctuary-seed');learn(s,'primordial');refill(s);const before=s.goods.stocks.a.biomass;act(s,formS,false);assert.equal(s.genesisSanctuaries,undefined);assert.equal(s.goods.stocks.a.biomass,before-20);refill(s);act(s,formS);assert.equal(s.genesisSanctuaries.grove.region,'r1');assert.equal(plan(s,formS).reason,'genesis-capability');});
test('sanctuary restores real leaf ecology after world unmaking without altering neighbouring region or actor',()=>{const s=formed();refill(s);act(s,t('unmake-biosphere',{subject:'world-one',seconds:12}));assert.equal(scopeTotals(s,'world-one').population,0);refill(s);const before=s.goods.stocks.a.biomass;act(s,restore,false);assert.equal(scopeTotals(s,'r1').population,0);assert.equal(s.goods.stocks.a.biomass,before-12);refill(s);const r=act(s,restore);assert.equal(r.restoredEcology.amount,100000000000);assert.equal(scopeTotals(s,'r1').population,100000000000);assert.equal(scopeTotals(s,'r2').population,0);assert.equal(scopeTotals(s,'world-two').population,200000000000);refill(s);assert.equal(plan(s,cultivate).reason,undefined);});
test('sanctuary ward resists actual rival unmaking and prepaid response spent on failed attack',()=>{const s=formed();refill(s);act(s,unify);refill(s);act(s,ward);const rival=infra();prepareXVII(rival);act(rival,unify);refill(rival);s.actors.b=structuredClone(rival.actors.a);s.transmutation.b=structuredClone(rival.transmutation.a);s.transmutation.b.symbioticProof='a';delete s.transmutation.b.bond;delete m(s).bond;s.genesisSites.grove2={...s.genesisSites.grove,owner:'b',fact:'fact-grove2'};s.world.entities.grove2={kind:'structure'};s.world.facts['fact-grove2']={entityId:'grove2',kind:'fact'};s.goods.stocks.grove2={fruit:6};s.goods.stocks.b=structuredClone(rival.goods.stocks.a);s.transmutation.b.architectureProof='grove2';s.lifeDominions.realm.owner='b';const q={actorId:'b'},p=prepareTransmutation(s,q,destroy);assert.equal(p.reason,undefined);assert.deepEqual(p.sanctuaryWards,['grove']);assert.equal(p.action.dc,24);
 const defended=structuredClone(s);defended.embodiedAscension=true;const prepared=prepareTransmutation(defended,q,destroy);assert.deepEqual(prepared.scopeEffect.protectedRegions,['r1']);const reserve=defended.transmutation.b.gcu;
 defended.time+=prepared.action.seconds;defended.actors.b.mana-=prepared.action.cost;const effect=applyTransmutation(defended,q,prepared,true).scopeEffect;
 assert.deepEqual(effect.protectedRegions,['r1']);assert.deepEqual(effect.regions,['r2','r3']);assert.equal(effect.affected,2000000000000);assert.equal(effect.habitatCapacityAfter,1000000000000);assert.equal(defended.transmutation.b.gcu,reserve-80);assert.equal(defended.genesisSanctuaries.grove.ward.remaining,2);assert.deepEqual(defended.biospheres.r1,s.biospheres.r1);assert.equal(defended.biospheres.r2.capacity,0);assert.equal(defended.biospheres.r3.capacity,0);validateTransmutation(defended);validateWorldScopes(defended);
 const exhausted=structuredClone(s);exhausted.embodiedAscension=true;exhausted.genesisSanctuaries.grove.ward.remaining=0;const unopposed=prepareTransmutation(exhausted,q,destroy);assert.equal(unopposed.scopeEffect.protectedRegions,undefined);
 s.time+=p.action.seconds;s.actors.b.mana-=p.action.cost;applyTransmutation(s,q,p,false);validateTransmutation(s);assert.equal(s.genesisSanctuaries.grove.ward.remaining,2);assert.equal(scopeTotals(s,'realm').population,3000000000000);assert.equal(sanctuaryResistance(s,'a','realm',12).bonus,0);s.time=s.genesisSanctuaries.grove.ward.until;assert.equal(sanctuaryResistance(s,'b','realm',12).bonus,0);});
test('institution commission requires owner and treasury permission; goods cannot be privately harvested afterwards',()=>{const s=infra();prepareXIII(s);act(s,grow);s.organisations.guild.members.a.role='worker';assert.equal(plan(s,commission).reason,'genesis-capability');s.organisations.guild.members.a.role='manager';act(s,commission);assert.equal(s.genesisEnterprises.grove.organisation,'guild');assert.equal(plan(s,harvest).reason,'genesis-capability');const before=s.goods.stocks.a.fruit;act(s,dispatch);assert.equal(s.goods.stocks.grove.fruit,1);assert.equal(s.goods.stocks.guild.fruit,5);assert.equal(s.goods.stocks.a.fruit,before);assert.equal(plan(s,dispatch).reason,'stock');});
test('institutional production and dispatch require continuing permission and preserve stock',()=>{const s=infra();prepareXIII(s);act(s,grow);act(s,commission);refill(s);s.organisations.guild.members.a.role='worker';assert.equal(plan(s,cultivate).reason,'genesis-capability');assert.equal(plan(s,dispatch).reason,'genesis-capability');s.organisations.guild.members.a.role='manager';s.organisations.guild.roles.manager.credential={profession:'missing',qualification:'master'};assert.equal(plan(s,cultivate).reason,'genesis-capability');assert.equal(plan(s,dispatch).reason,'genesis-capability');delete s.organisations.guild.roles.manager.credential;act(s,cultivate);assert.equal(s.goods.stocks.grove.fruit,12);act(s,dispatch);assert.equal(s.goods.stocks.grove.fruit,7);assert.equal(s.goods.stocks.guild.fruit,5);});


test('paid sanctuary reconstruction restores damaged habitat gradually and preserves adjacent devastation',()=>{
 const s=formed();s.embodiedAscension=true;refill(s);act(s,t('unmake-biosphere',{subject:'world-one',seconds:12}));refill(s);
 assert.equal(s.biospheres.r1.capacity,0);assert.equal(s.biospheres.r2.capacity,0);
 const prior=structuredClone(s.biospheres),stock=s.goods.stocks.a.biomass;
 act(s,restore,false);assert.deepEqual(s.biospheres,prior);assert.equal(s.goods.stocks.a.biomass,stock-12);refill(s);
 const restored=act(s,restore).restoredEcology;assert.equal(restored.capacityGain,100000000000);assert.equal(restored.amount,100000000000);
 assert.equal(s.biospheres.r1.capacity,100000000000);assert.equal(s.biospheres.r1.habitatMaximum,1000000000000);assert.equal(scopeTotals(s,'r1').population,100000000000);
 assert.deepEqual(s.biospheres.r2,prior.r2);assert.deepEqual(s.biospheres.r3,prior.r3);refill(s);assert.equal(plan(s,cultivate).reason,undefined);validateWorldScopes(s);
});


test('living production dispatch provisions a real local military depot without duplicating food',async()=>{
 const {validateLogistics}=await import('./military-logistics.mjs');
 const s=infra();prepareXIII(s);act(s,grow);act(s,commission);s.revision=9;
 s.world.entities.fieldDepot={};s.goods.stocks.fieldDepot={fruit:1};
 s.militaryDepots={fieldDepot:{org:'guild',location:'garden',capacity:7,revision:1}};
 s.militaryFronts={front:{location:'garden',owner:'guild'}};
 const delivery=t('dispatch-genesis-stock',{subject:'grove',amount:5,seconds:8,depot:'fieldDepot'});
 validateLogistics(s);validateTransmutationTarget(s,delivery);
 s.militaryFronts.front.owner='enemy';assert.equal(plan(s,delivery).reason,'genesis-capability');s.militaryFronts.front.owner='guild';
 s.militaryDepots.fieldDepot.org='enemy';assert.equal(plan(s,delivery).reason,'genesis-capability');s.militaryDepots.fieldDepot.org='guild';
 s.militaryDepots.fieldDepot.capacity=4;assert.equal(plan(s,delivery).reason,'stock');s.militaryDepots.fieldDepot.capacity=7;
 s.militaryDepots.fieldDepot.location='remote';assert.throws(()=>validateTransmutationTarget(s,delivery),/Genesis infrastructure target/);assert.equal(plan(s,delivery).reason,'genesis-capability');s.militaryDepots.fieldDepot.location='garden';
 const before=s.goods.stocks.grove.fruit;
 const result=act(s,delivery);
 assert.equal(result.dispatched.depot,'fieldDepot');assert.equal(result.dispatched.amount,5);
 assert.equal(s.goods.stocks.fieldDepot.fruit,6);assert.equal(s.goods.stocks.grove.fruit,before-5);assert.equal(s.goods.stocks.guild.fruit,undefined);
 assert.equal(s.militaryDepots.fieldDepot.revision,s.revision);validateLogistics(s);
 assert.equal(plan(s,delivery).reason,'stock');
});


test('independent Genesis field treatment requires a specific willing cohort and pays actual native costs',()=>{
 const s=infra();reach(s,5);refill(s);s.revision=9;
 s.militaryUnits={field:{org:'guild',commander:'c',location:'garden',active:40,wounded:10,dead:3,reserve:7,deserted:0,capacity:60,supplies:30,revision:1}};
 s.world.facts['fact-willing-care']={entityId:'guild',kind:'fact'};
 s.actors.a.knowledge.push('fact-willing-care');
 const care={...t('treat-genesis-formation',{unit:'field',healer:'a',amount:1,seconds:8}),opportunity:{intent:'cultivate-transmutation',motive:'aid',priority:80,knowledge:'fact-willing-care',opensAt:s.time,closesAt:s.time+120,uses:1}};
 const u=s.militaryUnits.field,hp=s.actors.c.living.health.hp;
 validateTransmutationTarget(s,care);
 assert.throws(()=>validateTransmutationTarget(s,{...care,opportunity:undefined}),/Genesis infrastructure target/);
 assert.equal(plan(s,{...care,transmutation:{...care.transmutation,healer:'c'}}).reason,'patient-consent-required');
 s.actors.a.knowledge.pop();assert.equal(plan(s,care).reason,'patient-consent-required');s.actors.a.knowledge.push('fact-willing-care');
 u.location='remote';assert.equal(plan(s,care).reason,'genesis-capability');u.location='garden';
 u.custody={active:1};assert.equal(plan(s,care).reason,'genesis-capability');delete u.custody;
 const before=m(s).gcu,materials=s.goods.stocks.a.biomass;
 const failed=act(s,care,false);assert.equal(failed.fieldCare,undefined);assert.equal(u.wounded,10);assert.equal(m(s).gcu,before-16);assert.equal(s.goods.stocks.a.biomass,materials-4);
 refill(s);care.opportunity.opensAt=s.time;care.opportunity.closesAt=s.time+120;
 const old=m(s).gcu,stock=s.goods.stocks.a.biomass;
 const result=act(s,care);assert.deepEqual(result.fieldCare,{unit:'field',recovered:1});
 assert.equal(m(s).gcu,old-16);assert.equal(s.goods.stocks.a.biomass,stock-4);
 assert.equal(u.active,41);assert.equal(u.wounded,9);assert.equal(u.dead,3);assert.equal(u.revision,s.revision);assert.equal(u.active+u.wounded+u.dead+u.reserve+u.deserted,u.capacity);
 assert.equal(s.actors.c.living.health.hp,hp);
 care.opportunity.uses=0;assert.equal(plan(s,care).reason,'patient-consent-required');
});
