import {test} from 'node:test';
import assert from 'node:assert/strict';
import {candidateTransmutationLaw,genesisStages,genesisAxes,registerTransmutation,validateTransmutation,validateTransmutationTarget,prepareTransmutation,applyTransmutation,transmutationView} from './transmutation.mjs';
import {validateGoods} from './goods.mjs';
function setup(profile='F'){
 const s={time:0,rng:1234,actors:{a:{location:'garden',mana:100000,knowledge:[],living:{health:{hp:60,maxHp:100,injuries:[{id:'wound-heart',site:'heart',description:'Damaged heart',blocks:['exertion']},{id:'wound-arm',site:'arm',description:'Cut'}]}}}},targets:{},goods:{items:{fruit:{name:'Nutrient fruit',kind:'food'},biomass:{name:'Living substrate',kind:'material'}},recipes:{},stocks:{a:{fruit:10000,biomass:1000}}}};
 registerTransmutation(s,{transmutationLaws:{lt:withApexTransmutation(withAdvancedTransmutation(withIntermediateTransmutation(candidateTransmutationLaw('fruit','biomass'))))},transmutationEnroll:{a:{law:'lt',talent:{group:'life',disciplines:['transmutation'],profile}}}});validateTransmutation(s);validateGoods(s);return s;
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
 const s=setup();s.world={entities:{grove:{kind:'structure'}},facts:{'fact-grove':{entityId:'grove',kind:'fact'}}};s.actors.a.knowledge.push('fact-grove');
 s.actors.b={location:'garden',mana:100,knowledge:[],living:{health:{hp:100,maxHp:100,injuries:[]}}};
 s.goods.stocks.b={};s.goods.stocks.grove={};registerTransmutation(s,{transmutationEnroll:{b:{law:'lt',talent:{group:'other',disciplines:['transmutation'],profile:'F'}}},genesisSites:{grove:{law:'lt',owner:'a',location:'garden',fact:'fact-grove',output:'fruit'}}});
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
test('hierarchical ecology computes true sums without ancestor duplicates; rejects wrong hierarchy or overlapping locations',()=>{const s=cosmic();assert.equal(scopeTotals(s,'realm').capacity,3000000000000);assert.equal(scopeTotals(s,'realm').population,800000000000);s.worldScopes.r3.locations=['garden'];assert.throws(()=>validateWorldScopes(s),/regional locations/);s.worldScopes.r3.locations=['far'];s.worldScopes.r3.parent='realm';assert.throws(()=>validateWorldScopes(s),/hierarchy/);});
test('species reconstruction requires earned proof, knowledge and substrate and transforms the existing population only',()=>{const s=prepareXIV(cosmic()),before=s.goods.stocks.a.biomass;act(s,reconstruct,false);assert.equal(s.biospheres.r1.populations.ancient,500000000000);assert.equal(s.goods.stocks.a.biomass,before-16);refill(s);act(s,reconstruct);assert.equal(v(s).stage.number,14);assert.deepEqual(s.biospheres.r1.populations,{ascendant:500000000000});assert.equal(scopeTotals(s,'realm').population,800000000000);assert.equal(plan(s,reconstruct).reason,'genesis-capability');});
test('dominion is earned by successful assertion and expands only within stage capability',()=>{const s=prepareXV(cosmic());assert.equal(plan(s,claimW).reason,'genesis-capability');act(s,claimR,false);assert.equal(s.lifeDominions,undefined);refill(s);act(s,claimR);assert.equal(v(s).stage.number,15);assert.equal(s.lifeDominions.r1.owner,'a');assert.equal(plan(s,claimW).reason,undefined);});
test('world genesis fills registered regional capacities and preserves preexisting species and named actors',()=>{const s=prepareXVI(cosmic()),b=JSON.stringify(s.actors.b),before=s.goods.stocks.a.biomass;act(s,create,false);assert.equal(scopeTotals(s,'world-one').population,600000000000);assert.equal(s.goods.stocks.a.biomass,before-24);refill(s);act(s,create);assert.equal(v(s).stage.number,16);assert.equal(scopeTotals(s,'world-one').population,2000000000000);assert.equal(s.biospheres.r1.populations.ascendant,500000000000);assert.equal(scopeTotals(s,'world-two').population,200000000000);assert.equal(JSON.stringify(s.actors.b),b);});
test('complete Matrix and actual multiple-world realm genesis required for primordial proof',()=>{const s=prepareXVII(cosmic());assert.equal(m(s).open.length,602);assert.equal(plan(s,unify).scopeEffect.affected,800000000000);const before=s.goods.stocks.a.biomass;act(s,unify,false);assert.equal(v(s).stage.number,16);assert.equal(s.goods.stocks.a.biomass,before-32);refill(s);act(s,unify);assert.equal(v(s).stage.number,17);assert.equal(v(s).primordialRealm,'realm');assert.equal(scopeTotals(s,'realm').population,3000000000000);assert.equal(s.lifeDominions.realm.owner,'a');});
test('realm unmaking changes every registered wild population and blocks ecology-dependent food gathering and living production',()=>{const s=prepareXVII(cosmic());act(s,unify);refill(s);const b=JSON.stringify(s.actors.b);const r=act(s,destroy);assert.equal(r.scopeEffect.affected,3000000000000);assert.equal(scopeTotals(s,'realm').population,0);assert.equal(JSON.stringify(s.actors.b),b);assert.equal(plan(s,cultivate).reason,'genesis-capability');s.world.entities.market={};s.goods.stocks.market={fruit:10};const gather={location:'garden',goods:{kind:'gather',item:'fruit',vendor:'market',quantity:1,price:0,cost:0,seconds:1,dc:0,uses:1}};assert.equal(prepareGoods(s,s.actors.a,gather,{actorId:'a',intent:'gather'}).reason,'biosphere-depleted');assert.equal(s.goods.stocks.grove.fruit,6);});
test('world unmaking remains bounded to selected world; realm unmaking unavailable at XVI',()=>{const s=prepareXVI(cosmic());act(s,create);refill(s);assert.equal(plan(s,destroy).reason,'genesis-capability');act(s,t('unmake-biosphere',{subject:'world-one',seconds:12}));assert.equal(scopeTotals(s,'world-one').population,0);assert.equal(scopeTotals(s,'world-two').population,200000000000);});
test('known local scopes visible, unknown remote scope omitted for ordinary character',()=>{const s=cosmic();assert.equal(scopeView(s,'b').length,0);s.actors.b.knowledge=['fact-realm','fact-world-two','fact-r1'];assert.deepEqual(scopeView(s,'b'),[{id:'realm',kind:'realm'},{id:'r1',kind:'region'}]);});
test('rival overlapping authority increases difficulty; failed contest does not remove rival claim',()=>{const s=prepareXVII(cosmic());act(s,unify);refill(s);const rival=prepareXVII(cosmic());act(rival,unify);s.actors.b=structuredClone(rival.actors.a);s.transmutation.b=structuredClone(rival.transmutation.a);s.transmutation.b.symbioticProof='a';delete s.transmutation.b.bond;delete m(s).bond;s.genesisSites.grove2={...s.genesisSites.grove,owner:'b'};s.world.entities.grove2={kind:'structure'};s.world.facts['fact-grove2']={entityId:'grove2',kind:'fact'};s.genesisSites.grove2.fact='fact-grove2';s.goods.stocks.grove2={fruit:6};s.transmutation.b.architectureProof='grove2';s.lifeDominions.realm.owner='b';delete s.lifeDominions.r1;delete s.lifeDominions['world-one'];const p=plan(s,claimR);assert.equal(p.action.dc,18);assert.deepEqual(p.displace,[]);act(s,claimR,false);assert.equal(s.lifeDominions.realm.owner,'b');refill(s);act(s,claimR);assert.equal(s.lifeDominions.realm.owner,'b');assert.equal(s.lifeDominions.r1.owner,'a');});
test('all seventeen stages earned from fresh enrollment, no duplicate ancestor ecology, invalid fabricated proof rejected',()=>{const s=prepareXVII(cosmic());act(s,unify);assert.equal(v(s).stage.number,17);assert.equal(v(s).stage.next,null);assert.deepEqual(m(s).proofs.slice(-4),['species','dominion','genesis','primordial']);m(s).primordialProof='world-one';assert.throws(()=>validateTransmutation(s),/invalid Genesis actor/);});


test('embodied world and realm unmaking collapses actual habitat; paid Genesis reconstructs the same leaves',async()=>{
 const {advanceNaturalEcology,scopeHabitatMaximum}=await import('./world-scope.mjs');
 const s=prepareXVII(cosmic());act(s,unify);s.embodiedAscension=true;refill(s);
 const local=t('unmake-biosphere',{subject:'world-one',seconds:12}),before=structuredClone(s.biospheres),charge=m(s).gcu;
 act(s,local,false);assert.deepEqual(s.biospheres,before);assert.equal(m(s).gcu,charge-64);refill(s);
 const result=act(s,local).scopeEffect;
 assert.equal(result.affected,2000000000000);assert.equal(result.habitatCapacityBefore,2000000000000);assert.equal(result.habitatCapacityAfter,0);
 assert.deepEqual(result.contacts.map(x=>x.region),['r1','r2']);assert.ok(result.contacts.every(x=>x.damage===704&&x.damageKind==='environment'));
 assert.equal(scopeTotals(s,'world-one').capacity,0);assert.equal(scopeHabitatMaximum(s,'world-one'),2000000000000);assert.deepEqual(s.biospheres.r3,before.r3);
 assert.equal(scopeView(s,'a').find(x=>x.id==='r1').habitat,'collapsed');
 assert.equal(scopeView(s,'b').length,0);
 s.biospheres.r1.reproduction={ascendant:1000};const clock=s.time;s.time+=86400;advanceNaturalEcology(s,clock);assert.equal(scopeTotals(s,'world-one').population,0);validateWorldScopes(s);
 refill(s);const broken=structuredClone(s.biospheres);act(s,create,false);assert.deepEqual(s.biospheres,broken);refill(s);
 const repaired=act(s,create).scopeEffect;assert.equal(repaired.contacts,undefined);assert.equal(repaired.habitatCapacityBefore,0);assert.equal(repaired.habitatCapacityAfter,2000000000000);assert.equal(scopeTotals(s,'world-one').population,2000000000000);assert.equal(s.biospheres.r1.habitatMaximum,undefined);
 refill(s);const realm=act(s,destroy).scopeEffect;assert.equal(realm.habitatCapacityAfter,0);assert.equal(scopeTotals(s,'realm').population,0);assert.equal(scopeHabitatMaximum(s,'realm'),3000000000000);assert.equal(v(s).stage.number,17);validateWorldScopes(s);
 const malformed=structuredClone(s);malformed.biospheres.r1.habitatMaximum=0;assert.throws(()=>validateWorldScopes(malformed),/invalid biosphere/);
});


test('earned Genesis world unmaking resolves actual registered inhabitants and preserves other worlds in the campaign action owner',async()=>{
 const {fixture,resolve,validate}=await import('./engine.mjs');
 const {ordinaryHuman}=await import('./living-actor.mjs');
 const {emptyWorld}=await import('./world-registry.mjs');
 const earned=prepareXVII(cosmic());act(earned,unify);refill(earned);
 // Transfer the actually earned module anatomy into an isolated disposable
 // engine fixture, not a saved campaign or a newly invented advancement.
 let s={...fixture(),...earned,embodiedAscension:true,revision:1,history:{},world:{...emptyWorld('gm'),entities:{},facts:{}}};
 for(const [id,x] of Object.entries(earned.world.entities))s.world.entities[id]={name:id,summary:id,links:[],...x,revision:1};
 for(const [id,x] of Object.entries(earned.world.facts))s.world.facts[id]={text:id,discovery:'narrative',...x,revision:1};
 for(const [id,x] of Object.entries(s.actors)){x.controller=id==='a'?'player':'resident';x.attribute=id==='a'?1000:10;x.proficiency=0;x.living={...ordinaryHuman(id),...x.living};}
 const resident=(name,location)=>({controller:'resident',location,attribute:10,proficiency:0,mana:100,knowledge:[],living:ordinaryHuman(name)});
 s.actors.c=resident('Local resident','garden');s.actors.d=resident('Coastal resident','coast');s.actors.e=resident('Other world resident','far');
 s.lifecycles={c:{ageSeconds:1000000,registeredAt:s.time},d:{ageSeconds:1000000,registeredAt:s.time}};
 s.targets={unmake:t('unmake-biosphere',{subject:'world-one',seconds:12})};
 validate(s);
 const entity=name=>({kind:'guild',name,summary:name,links:[]}),town=(name,location,population)=>({name,location,founder:'civicGuild',food:'fruit',population,storage:1000,productivity:10});
 const founder={...resident('Independent civic founder','far'),controller:'world',agency:{personality:{ambition:50,diligence:80,caution:50,compassion:50,sociability:50},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}}};
 const registered=resolve(s,{requestId:'civic-world',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{entities:{civicGuild:entity('Civic guild'),localTown:entity('Local town'),coastalTown:entity('Coastal town'),remoteTown:entity('Other world town')},actors:{f:founder},accounts:['civicGuild'],organisations:{civicGuild:{entryRole:'member',open:true,roles:{member:{title:'Member',rank:0,permissions:[]},leader:{title:'Master',rank:2,permissions:['appoint','treasury']}},members:{f:{role:'leader'}},objectives:{}}},stocks:{localTown:{fruit:50},coastalTown:{fruit:50},remoteTown:{fruit:50}},civilianSettlements:{localTown:town('Local town','garden',100),coastalTown:town('Coastal town','coast',200),remoteTown:town('Other world town','far',300)},militaryUnits:{localGuard:{org:'civicGuild',commander:'f',name:'Local guard',kind:'guardian',location:'garden',capacity:100,training:50,supplyItem:'fruit'},coastalGuard:{org:'civicGuild',commander:'c',name:'Coastal guard',kind:'guardian',location:'coast',capacity:100,training:50,supplyItem:'fruit'},remoteGuard:{org:'civicGuild',commander:'e',name:'Remote guard',kind:'guardian',location:'far',capacity:100,training:50,supplyItem:'fruit'}}}},'gm');
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;
 // Disposable deployed-roster fixture; reserve, wounded and dead remain conserved.
 for(const u of Object.values(s.militaryUnits)){u.reserve=20;u.active=60;u.wounded=10;u.dead=10;u.supplies=50;}validate(s);
 const req={requestId:'actual-unmaking',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'cultivate-transmutation',actorId:'a',targetId:'unmake'};
 // No wildlife does not mean no life. Test both intact empty habitats and
 // already collapsed habitats containing independently living inhabitants.
 for(const collapsed of [false,true,'civilian-only']){
  const barren=structuredClone(s);for(const k of ['r1','r2']){const b=barren.biospheres[k];b.populations={};if(collapsed){b.habitatMaximum=b.capacity;b.capacity=0;}}
  if(collapsed==='civilian-only')for(const id of ['b','c','d'])barren.actors[id].location='far';
  validate(barren);const result=resolve(barren,req,'player');assert.equal(result.result.status,'committed',JSON.stringify(result.result));assert.equal(result.result.success,true);assert.equal(result.result.transmutation.scopeEffect.affected,0);assert.equal(result.result.transmutation.gcuDelta,-64);assert.equal(result.state.biospheres.r1.capacity,0);assert.equal(result.state.biospheres.r2.capacity,0);assert.equal(result.state.actors.c.living.health.hp,collapsed==='civilian-only'?100:0);assert.equal(result.state.actors.d.living.health.hp,collapsed==='civilian-only'?100:0);assert.equal(result.state.actors.e.living.health.hp,100);assert.equal(result.state.civilianSettlements.localTown.deceased,100);assert.equal(result.state.civilianSettlements.coastalTown.deceased,200);assert.equal(result.state.civilianSettlements.remoteTown.deceased,undefined);assert.deepEqual(result.result.transmutation.scopeEffect.civilianCasualties,[{settlement:'localTown',region:'r1',deceased:100},{region:'r2',deceased:200}]);assert.deepEqual(result.state.biospheres.r3,barren.biospheres.r3);assert.deepEqual(resolve(result.state,req,'player'),result);validate(result.state);
 }
 const militaryOnly=structuredClone(s);for(const k of ['r1','r2']){const b=militaryOnly.biospheres[k];b.populations={};b.habitatMaximum=b.capacity;b.capacity=0;}for(const id of ['b','c','d'])militaryOnly.actors[id].location='far';for(const k of ['localTown','coastalTown']){const c=militaryOnly.civilianSettlements[k];c.deceased=c.resident;c.resident=0;}validate(militaryOnly);
 const army=resolve(militaryOnly,req,'player');assert.equal(army.result.status,'committed',JSON.stringify(army.result));assert.equal(army.result.success,true);assert.deepEqual(army.result.transmutation.scopeEffect.militaryCasualties,[{unit:'localGuard',region:'r1',deceased:70},{region:'r2',deceased:70}]);assert.equal(army.result.transmutation.scopeEffect.civilianCasualties,undefined);assert.deepEqual(army.state.militaryUnits.remoteGuard,militaryOnly.militaryUnits.remoteGuard);assert.equal(army.state.militaryUnits.localGuard.dead,80);assert.equal(army.state.militaryUnits.localGuard.reserve,20);assert.equal(army.state.militaryUnits.localGuard.active,0);assert.equal(army.state.militaryUnits.localGuard.wounded,0);assert.equal(army.state.militaryUnits.localGuard.supplies,50);validate(army.state);assert.deepEqual(resolve(army.state,req,'player'),army);
 const beasts=structuredClone(s),wild=(name,location,region,species,hp,extra={})=>({...structuredClone(founder),location,living:{name,origin:'wildlife',health:{hp,maxHp:hp,injuries:[]}},wildlife:{species,region,anatomy:['jaws'],aggressive:false,...extra}});
 const sp='species-frostmaw',fact='fact-'+sp;beasts.world.entities[sp]={name:'Frostmaw',summary:'Frostmaw wolf',kind:'species',links:[],revision:1};beasts.world.facts[fact]={entityId:sp,kind:'fact',text:'Frostmaw wolf',discovery:'narrative',revision:1};beasts.wildSpecies[sp]={fact,family:'wolf'};beasts.biospheres.r1.populations={[sp]:5};beasts.biospheres.r2.populations={[sp]:1};
 beasts.actors.ordinary=wild('Ordinary Frostmaw','garden','r1',sp,100);beasts.actors.rare=wild('Winterblood survivor','garden','r1',sp,500,{heritage:'winterblood-frostmaw',potential:'frostmaw-rime'});beasts.actors.distant=wild('Distant Frostmaw','coast','r2',sp,100);for(const id of ['ordinary','rare','distant'])beasts.lifecycles[id]={ageSeconds:1000000,registeredAt:beasts.time};validate(beasts);
 const survived=resolve(beasts,req,'player');assert.equal(survived.result.status,'committed',JSON.stringify(survived.result));assert.equal(survived.result.success,true);const report=survived.result.transmutation.scopeEffect;
 assert.equal(survived.state.actors.ordinary.living.health.hp,0);assert.equal(survived.state.lifecycles.ordinary.death.targetId,'unmake');assert.equal(survived.state.actors.distant.living.health.hp,0);assert.equal(survived.state.lifecycles.distant.death.targetId,'unmake');assert.equal(survived.state.actors.rare.living.health.hp,148);assert.equal(survived.state.lifecycles.rare.death,undefined);assert.equal(report.inhabitants.find(x=>x.actor==='rare').health.evolvedProtection.absorbed,352);assert.equal(report.populationBefore,6);assert.equal(report.populationAfter,1);assert.equal(report.affected,5);assert.equal(report.habitatCapacityAfter,1);assert.deepEqual(survived.state.biospheres.r1.populations,{[sp]:1});assert.equal(survived.state.biospheres.r1.capacity,1);assert.equal(prepareGoods(survived.state,survived.state.actors.a,{location:'garden',goods:{kind:'gather',item:'fruit',vendor:'grove',quantity:1,price:0,cost:0,seconds:1,dc:0,uses:1}},{actorId:'a',intent:'gather'}).reason,'biosphere-depleted');assert.equal(survived.state.biospheres.r2.capacity,0);assert.equal(survived.state.biospheres.r1.habitatMaximum,1000000000000);assert.deepEqual(survived.state.biospheres.r3,beasts.biospheres.r3);validate(survived.state);assert.deepEqual(resolve(survived.state,req,'player'),survived);
 const out=resolve(s,req,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);const effect=out.result.transmutation.scopeEffect;
 assert.equal(out.state.actors.c.living.health.hp,0);assert.equal(out.state.lifecycles.c.death.targetId,'unmake');assert.equal(out.state.actors.d.living.health.hp,0);assert.equal(out.state.lifecycles.d.death.targetId,'unmake');assert.equal(out.state.actors.e.living.health.hp,100);
 assert.equal(effect.inhabitants.find(x=>x.actor==='c').death.targetId,'unmake');assert.equal(effect.inhabitants.find(x=>x.region==='r2').deceased,1);assert.ok(!effect.inhabitants.some(x=>x.actor==='d'));assert.deepEqual(effect.civilianCasualties,[{settlement:'localTown',region:'r1',deceased:100},{region:'r2',deceased:200}]);assert.equal(out.state.civilianSettlements.localTown.resident,0);assert.equal(out.state.civilianSettlements.coastalTown.resident,0);assert.equal(out.state.civilianSettlements.remoteTown.resident,300);assert.deepEqual(effect.militaryCasualties,[{unit:'localGuard',region:'r1',deceased:70},{region:'r2',deceased:70}]);assert.deepEqual(out.state.militaryUnits.remoteGuard,s.militaryUnits.remoteGuard);assert.deepEqual(resolve(out.state,req,'player'),out);validate(out.state);
});


test('a personal reserve-organ body sacrifices actual cultivated organs, retains HP loss and can grow replacements',async()=>{
 const {withGenesisIdentity,enrollGenesisIdentity}=await import('./transmutation-identity.mjs');
 const {withGenesisRefinement}=await import('./transmutation-refinement.mjs');
 const {replaceInjuredOrgan,genesisManifestationPresence}=await import('./transmutation-advanced.mjs');
 const s=prepareXII(extended());act(s,form);act(s,use('metamorphic'));refill(s);
 s.transmutationLaws.lt=withGenesisRefinement(withGenesisIdentity(l(s)));for(const a of ['a','b'])enrollGenesisIdentity(s,a,l(s),{});s.embodiedAscension=true;validateTransmutation(s);
 s.time=m(s).form.until;const expression={id:'red-lotus',owner:'a',name:'Red Lotus Body',appearance:'Two luminous seed hearts suspended in a fleshy crimson corolla',organs:['heart','heart']};
 const activate=t('activate-metamorphosis',{subject:'endurance',expression}),regrow=t('regrow-organ',{subject:'red-lotus',organ:'heart'}),exchange=t('replace-organ',{subject:'red-lotus',organ:'heart'});
 validateTransmutationTarget(s,activate);assert.equal(plan(s,t('activate-metamorphosis',{subject:'endurance',expression:{...expression,organs:['brain']}})).reason,'genesis-capability');
 const opening=structuredClone(s),p=plan(s,activate);assert.ok(!p.reason,JSON.stringify(p));const stock=s.goods.stocks.a.biomass,charge=m(s).gcu;act(s,activate);
 assert.equal(s.goods.stocks.a.biomass,stock-p.consume.amount);assert.equal(m(s).gcu,charge-p.gcu);assert.deepEqual(m(s).form.spares,['heart','heart']);assert.equal(plan(s,activate).reason,'genesis-capability');
 const develop=(id,name,mode)=>t('develop-personal-form',{subject:'red-lotus',expression:{id,name,mode,organ:'heart'}}),renew=develop('lotus-pulse','Lotus Pulse','renewal'),circulate=develop('crimson-cycle','Crimson Cycle','circulation');assert.equal(plan(s,renew).reason,'genesis-capability');assert.equal(genesisManifestationPresence(s,'a').metabolicRelief,1);
 const impact={id:'heart-contact',onSuccess:{damage:4,damageKind:'kinetic',injury:{site:'heart',description:'A ruptured heart',blocks:['exertion']}}};
 const refused=replaceInjuredOrgan(s,'a',{...impact,onSuccess:{...impact.onSuccess,fatal:true}},true);assert.equal(refused.report,undefined);assert.equal(m(s).form.spares.length,2);
 const hp=s.actors.a.living.health.hp,renewal=replaceInjuredOrgan(s,'a',impact,true);assert.equal(renewal.report.kind,'sacrifice');assert.equal(renewal.report.organ,'heart');const harm=applyPhysical(s.actors.a,renewal.plan,true);assert.equal(harm.hpDelta,-4);assert.equal(s.actors.a.living.health.hp,hp-4);assert.ok(!s.actors.a.living.health.injuries.some(i=>i.site==='heart'));assert.deepEqual(m(s).form.spares,['heart']);validateTransmutation(s);
 s.actors.a.living.health.injuries.push({id:'old-heart',site:'heart',description:'Damaged heart'});const p2=plan(s,exchange);assert.ok(!p2.reason,JSON.stringify(p2));act(s,exchange);assert.deepEqual(m(s).form.spares,[]);assert.ok(!s.actors.a.living.health.injuries.some(i=>i.id==='old-heart'));assert.equal(plan(s,exchange).reason,'genesis-capability');
 const depleted=replaceInjuredOrgan(s,'a',impact,true);assert.equal(depleted.report,undefined);const restored=plan(s,regrow);assert.ok(!restored.reason,JSON.stringify(restored));act(s,regrow);assert.deepEqual(m(s).form.spares,['heart']);assert.deepEqual(m(s).personalForms['red-lotus'].witnessed,['heart']);validateTransmutation(s);
 const mature=genesisManifestationPresence(s,'a');assert.equal(mature.metabolicRelief,2);assert.equal(mature.locomotionEfficiency,50);const {manifestationLocomotion}=await import('./combat.mjs');assert.equal(manifestationLocomotion(s,'a').find(x=>x.system==='transmutation').efficiency,50);const expiry=m(s).form.until;act(s,renew);act(s,circulate);assert.equal(m(s).form.until,expiry);assert.equal(plan(s,renew).reason,'genesis-capability');
 s.time=m(s).form.until;refill(s);act(s,activate);const renewedExpiry=m(s).form.until;
 const application=id=>t('use-personal-form',{subject:'red-lotus',method:id});const beforeHeal=s.actors.a.living.health.hp,beforeCharge=m(s).gcu,healing=plan(s,application('lotus-pulse'));assert.ok(!healing.reason,JSON.stringify(healing));const receipt=act(s,application('lotus-pulse'));assert.equal(receipt.formApplication.name,'Lotus Pulse');assert.ok(s.actors.a.living.health.hp>beforeHeal);assert.equal(m(s).gcu,beforeCharge-healing.gcu);assert.deepEqual(m(s).form.spares,['heart','heart']);
 const practicedRenewal=genesisManifestationPresence(s,'a');assert.equal(practicedRenewal.tissuePercent,20);assert.equal(practicedRenewal.metabolicRelief,2);
 const beforeStrain=m(s).strain;act(s,application('crimson-cycle'));assert.ok(m(s).strain<beforeStrain);assert.equal(m(s).personalForms['red-lotus'].applications['crimson-cycle'].uses,1);assert.equal(m(s).form.until,renewedExpiry);const mastered=genesisManifestationPresence(s,'a');assert.equal(mastered.metabolicRelief,3);assert.equal(mastered.locomotionEfficiency,65);assert.equal(mastered.control,4);
 const ordinary=structuredClone(s),expressed=structuredClone(s);for(const state of [ordinary,expressed])state.actors.a.living.health.hp=1;
 m(ordinary).personalForms['red-lotus'].applications['lotus-pulse'].uses=0;
 const tissue=t('reconstruct-tissue',{amount:1}),baseHeal=plan(ordinary,tissue),boostHeal=plan(expressed,tissue);
 assert.ok(!baseHeal.reason&&!boostHeal.reason,JSON.stringify({baseHeal,boostHeal}));assert.equal(boostHeal.heal,Math.min(expressed.actors.a.living.health.maxHp-1,Math.floor(baseHeal.heal*120/100)));assert.equal(boostHeal.gcu,baseHeal.gcu);assert.equal(boostHeal.consume.amount,baseHeal.consume.amount);
 const healthBefore=expressed.actors.a.living.health.hp;act(expressed,tissue);assert.equal(expressed.actors.a.living.health.hp,healthBefore+boostHeal.heal);
 const spent=structuredClone(s);m(spent).form.spares=[];assert.equal(genesisManifestationPresence(spent,'a'),null);assert.equal(plan(spent,application('lotus-pulse')).reason,'genesis-capability');
 const expired=structuredClone(s);expired.time=m(expired).form.until+1;assert.equal(replaceInjuredOrgan(expired,'a',impact,true).report,undefined);assert.equal(plan(expired,regrow).reason,'genesis-capability');assert.equal(v(expired).personalForms[0].active,false);
 // Withdrawing the form discards its actual prepaid anatomy, not its
 // history. The same form can then be grown again at normal cost.
 const withdrawn=structuredClone(s),dismiss=t('dismiss-personal-form',{subject:'red-lotus',seconds:6});
 const history=structuredClone(m(withdrawn).personalForms),reserves=[m(withdrawn).gcu,m(withdrawn).metabolic,m(withdrawn).strain,withdrawn.goods.stocks.a.biomass];
 assert.equal(plan(withdrawn,t('dismiss-personal-form',{subject:'other'})).reason,'genesis-capability');
 const release=act(withdrawn,dismiss);assert.deepEqual(release.dismissedForm,{id:'red-lotus',name:'Red Lotus Body',discarded:['heart','heart']});
 assert.deepEqual([m(withdrawn).gcu,m(withdrawn).metabolic,m(withdrawn).strain,withdrawn.goods.stocks.a.biomass],reserves);
 assert.equal(m(withdrawn).form.until,withdrawn.time);assert.deepEqual(m(withdrawn).form.spares,[]);assert.equal(m(withdrawn).form.remaining,0);
 assert.deepEqual(m(withdrawn).personalForms,history);assert.equal(genesisManifestationPresence(withdrawn,'a'),null);assert.equal(v(withdrawn).personalForms[0].active,false);assert.equal(plan(withdrawn,regrow).reason,'genesis-capability');assert.equal(plan(withdrawn,dismiss).reason,'genesis-capability');
 refill(withdrawn);const regrowth=plan(withdrawn,activate),beforeGrowth=withdrawn.goods.stocks.a.biomass;act(withdrawn,activate);
 assert.equal(withdrawn.goods.stocks.a.biomass,beforeGrowth-regrowth.consume.amount);assert.deepEqual(m(withdrawn).form.spares,['heart','heart']);assert.deepEqual(m(withdrawn).personalForms,history);assert.equal(genesisManifestationPresence(withdrawn,'a').metabolicRelief,3);
 const changed=structuredClone(opening);const first=plan(changed,activate);assert.ok(!first.reason);act(changed,activate,false);assert.equal(m(changed).personalForms,undefined);
});

test('a witnessed reserve-organ form can evolve into a living nursery that gives up self-repair and transplants real organs by patient consent',async()=>{
 const {withGenesisIdentity,enrollGenesisIdentity}=await import('./transmutation-identity.mjs');
 const {withGenesisRefinement}=await import('./transmutation-refinement.mjs');
 const {withGenesisInfrastructure}=await import('./transmutation-infrastructure.mjs');
 const {replaceInjuredOrgan}=await import('./transmutation-advanced.mjs');
 const s=prepareXIII(extended());act(s,grow);refill(s);
 s.transmutationLaws.lt=withGenesisInfrastructure(withGenesisRefinement(withGenesisIdentity(l(s))));for(const a of ['a','b'])enrollGenesisIdentity(s,a,l(s),{});s.embodiedAscension=true;
 s.time=Math.max(s.time,m(s).form.until);validateTransmutation(s);
 const parent={id:'lotus',owner:'a',name:'Lotus Body',appearance:'A crimson heart within a living flower',organs:['heart']};
 const child={id:'nursery',owner:'a',name:'Orchard of Beating Fruit',appearance:'A crown of living branches bearing translucent hearts and lungs',organs:['heart','lung'],evolves:'lotus'};
 const activate=expression=>t('activate-metamorphosis',{subject:'endurance',expression});
 assert.equal(plan(s,activate(child)).reason,'genesis-capability');act(s,activate(parent));
 const impact={id:'heart-injury',onSuccess:{damage:2,damageKind:'kinetic',injury:{site:'heart',description:'Damaged heart'}}};
 assert.ok(replaceInjuredOrgan(s,'a',impact,true).report);assert.deepEqual(m(s).personalForms.lotus.witnessed,['heart']);
 s.time=m(s).form.until;refill(s);act(s,activate(child));assert.equal(m(s).form.remaining,0);assert.deepEqual(m(s).form.spares,['heart','lung']);assert.equal(replaceInjuredOrgan(s,'a',impact,true).report,undefined);assert.equal(plan(s,use('metamorphic')).reason,'genesis-capability');assert.equal(plan(s,t('replace-organ',{subject:'nursery',organ:'heart'})).reason,'genesis-capability');
 s.actors.b.living.health.injuries=[{id:'heart-b',site:'heart',description:'Damaged heart'},{id:'lung-b',site:'lung',description:'Damaged lung'},{id:'arm-b',site:'arm',description:'Cut'}];s.actors.b.living.health.hp=50;
 const target=s.targets.graft=t('implant-genesis-grafts',{subject:'nursery',patient:'b',seconds:12,injuries:[{id:'heart-b',organ:'heart'},{id:'lung-b',organ:'lung'}]});
 const authorize=t('authorize-genesis-care',{subject:'graft',healer:'a',seconds:2}),revoke=t('revoke-genesis-care',{subject:'graft',healer:'a',seconds:2});
 const request={actorId:'a',targetId:'graft'},prepare=n=>prepareTransmutation(n,request,n.targets.graft);
 validateTransmutationTarget(s,target);assert.equal(prepare(s).reason,'patient-consent-required');other(s,authorize);
 const withdrawn=structuredClone(s);other(withdrawn,revoke);assert.equal(prepare(withdrawn).reason,'patient-consent-required');
 const p=prepare(s);assert.ok(!p.reason,JSON.stringify(p));assert.equal(p.consume,undefined);
 const failed=structuredClone(s);failed.time+=p.action.seconds;const failure=applyTransmutation(failed,request,p,false);assert.equal(failure.success,false);assert.deepEqual(m(failed).form.spares,[]);assert.equal(failed.genesisCare.b,undefined);assert.equal(m(failed).personalForms.nursery.grafts,0);assert.equal(failed.actors.b.living.health.injuries.length,3);validateTransmutation(failed);
 const charge=m(s).gcu,stock=s.goods.stocks.a.biomass;s.time+=p.action.seconds;const out=applyTransmutation(s,request,p,true);assert.deepEqual(out.treatment.restoredInjuries,['heart-b','lung-b']);assert.equal(s.actors.b.living.health.hp,50);assert.deepEqual(s.actors.b.living.health.injuries.map(i=>i.id),['arm-b']);assert.equal(m(s).personalForms.nursery.grafts,2);assert.deepEqual(m(s).form.spares,[]);assert.equal(s.genesisCare.b,undefined);assert.equal(m(s).gcu,charge-p.gcu);assert.equal(s.goods.stocks.a.biomass,stock);validateTransmutation(s);
 const design={foundation:'nursery',name:'Orchard of the Quiet Heart',appearance:'Living branches encasing translucent organ buds'};
 const shape=t('shape-living-nursery',{subject:'grove',expression:design}),siteTarget=t('implant-genesis-grafts',{subject:'nursery',site:'grove',patient:'b',seconds:6,injuries:[{id:'second-heart-b',organ:'heart'}]});
 s.time=Math.max(s.time,m(s).form.until);refill(s);
 const independentOrigin=structuredClone(s);
 const food=s.goods.stocks.grove.fruit,material=s.goods.stocks.a.biomass,formation=plan(s,shape);
 assert.ok(!formation.reason,JSON.stringify(formation));const unsuccessful=structuredClone(s);act(unsuccessful,shape,false);assert.equal(unsuccessful.genesisSites.grove.nursery,undefined);
 const grown=act(s,shape);assert.equal(grown.livingNursery.site,'grove');assert.equal(s.goods.stocks.a.biomass,material-formation.consume.amount);assert.equal(s.goods.stocks.grove.fruit,food);assert.deepEqual(s.genesisSites.grove.nursery.spares,['heart','lung']);assert.deepEqual(m(s).form.spares,[]);assert.equal(plan(s,shape).reason,'genesis-capability');
 const forged=structuredClone(s);forged.genesisSites.grove.nursery.spares.push('heart');assert.throws(()=>validateTransmutation(forged),/invalid personal living nursery/);
 s.actors.b.living.health.injuries.push({id:'second-heart-b',site:'heart',description:'Fresh heart injury'});s.targets.siteGraft=siteTarget;validateTransmutationTarget(s,siteTarget);
 const siteRequest={actorId:'a',targetId:'siteGraft'},prepareSite=n=>prepareTransmutation(n,siteRequest,n.targets.siteGraft);
 assert.equal(prepareSite(s).reason,'patient-consent-required');refill(s);other(s,t('authorize-genesis-care',{subject:'siteGraft',healer:'a',seconds:2}));
 const planned=prepareSite(s);assert.ok(!planned.reason,JSON.stringify(planned));
 const moved=structuredClone(s);moved.actors.a.location='far';assert.ok(prepareSite(moved).reason);
 const fail=structuredClone(s);fail.time+=planned.action.seconds;const missed=applyTransmutation(fail,siteRequest,planned,false);assert.equal(missed.treatment.graft.site,'grove');assert.deepEqual(fail.genesisSites.grove.nursery.spares,['lung']);assert.ok(fail.actors.b.living.health.injuries.some(x=>x.id==='second-heart-b'));assert.equal(fail.genesisCare.b,undefined);validateTransmutation(fail);
 s.time+=planned.action.seconds;const grafted=applyTransmutation(s,siteRequest,planned,true);assert.equal(grafted.treatment.graft.site,'grove');assert.deepEqual(grafted.treatment.restoredInjuries,['second-heart-b']);assert.deepEqual(s.genesisSites.grove.nursery.spares,['lung']);assert.equal(s.actors.b.living.health.hp,50);assert.equal(m(s).personalForms.nursery.grafts,3);assert.equal(s.genesisCare.b,undefined);validateTransmutation(s);
 refill(s);const refillPlan=plan(s,shape),beforeRefill=s.goods.stocks.a.biomass;assert.equal(refillPlan.consume.amount,6);act(s,shape);assert.equal(s.goods.stocks.a.biomass,beforeRefill-6);assert.equal(s.genesisSites.grove.nursery.cycles,2);assert.deepEqual(s.genesisSites.grove.nursery.spares,['heart','lung']);assert.equal(s.goods.stocks.grove.fruit,food);assert.equal(v(s).livingStructures[0].nursery.name,design.name);assert.equal(v(s).stage.number,13);

 // Full-engine independent clinician: the patient grants exact consent
 // independently, and the healer chooses paid preparation and treatment.
 const {currentFixture,validate,resolve,nextNpcTurn}=await import('./engine.mjs');
 const {ordinaryHuman}=await import('./living-actor.mjs');
 const {emptyWorld}=await import('./world-registry.mjs');
 let npc={...currentFixture('independent-living-nursery'),...independentOrigin,revision:0,history:{},world:emptyWorld('gm'),targets:{}};
 for(const [id,x] of Object.entries(independentOrigin.world.entities))npc.world.entities[id]={name:id,summary:id,links:[],...x,revision:0};
 for(const [id,x] of Object.entries(independentOrigin.world.facts))npc.world.facts[id]={text:id,discovery:'narrative',...x,revision:0};
 for(const [id,x] of Object.entries(npc.actors)){x.controller=id==='a'?'world':'patient';x.attribute=100;x.proficiency=0;x.living={...ordinaryHuman(id),...x.living};}
 npc.actors.a.agency={personality:{ambition:10,diligence:100,caution:20,compassion:100,sociability:20},relationships:{},goals:[{id:'graft-duty',targetId:'siteGraft',intent:'cultivate-transmutation',motive:'aid',priority:100,repeat:false,done:false}],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0}};
 npc.actors.b.living.health.injuries.push({id:'second-heart-b',site:'heart',description:'Fresh heart injury'});
 npc.targets.siteGraft=siteTarget;
 npc.targets.authorize=t('authorize-genesis-care',{subject:'siteGraft',healer:'a',seconds:2});
 validate(npc);
 const req=(id,actor,target)=>({requestId:id+'-'+npc.revision,campaignId:npc.campaignId,expectedRevision:npc.revision,rulesVersion:npc.rulesVersion,intent:'cultivate-transmutation',actorId:actor,targetId:target});
 const commit=(request,principal)=>{const result=resolve(npc,request,principal);assert.equal(result.result.status,'committed',JSON.stringify(result.result));assert.ok(result.result.success,JSON.stringify(result.result));assert.deepEqual(resolve(result.state,request,principal),result);npc=result.state;validate(npc);return result.result;};
 const turn=()=>{npc.time=Math.max(npc.time,npc.actors.a.agency.routine.nextAt);const request=nextNpcTurn(npc,'world');assert.ok(request);return commit(request,'world');};
 const implantScenario=structuredClone(npc);
 const idle=nextNpcTurn(npc,'world');if(idle){const result=resolve(npc,idle,'world');assert.equal(result.state.genesisSites.grove.nursery,undefined);}
 commit(req('patient-choice','b','authorize'),'patient');
 const short=structuredClone(npc);short.genesisCare.b.until=short.time+6;
 const premature=nextNpcTurn(short,'world');if(premature){const result=resolve(short,premature,'world');assert.equal(result.state.genesisSites.grove.nursery,undefined);}
 const originalStock=npc.goods.stocks.a.biomass,initialFood=npc.goods.stocks.grove.fruit;
 const originated=turn();assert.equal(originated.transmutation.livingNursery.site,'grove');assert.equal(npc.goods.stocks.a.biomass,originalStock-originated.transmutation.consumed.amount);assert.ok(npc.genesisCare.b);assert.deepEqual(npc.genesisSites.grove.nursery.spares,['heart','lung']);
 const treated=turn();assert.deepEqual(treated.transmutation.treatment.restoredInjuries,['second-heart-b']);assert.equal(npc.genesisCare.b,undefined);assert.deepEqual(npc.genesisSites.grove.nursery.spares,['lung']);assert.equal(npc.actors.a.agency.goals[0].done,true);
 // A second explicitly authored case, with fresh independent permission,
 // motivates replenishment of only the missing anatomy.
 npc.actors.b.living.health.injuries.push({id:'third-heart-b',site:'heart',description:'A new heart injury'});
 npc.targets.third=t('implant-genesis-grafts',{subject:'nursery',site:'grove',patient:'b',seconds:6,injuries:[{id:'third-heart-b',organ:'heart'}]});
 npc.targets.thirdAuth=t('authorize-genesis-care',{subject:'third',healer:'a',seconds:2});
 npc.actors.a.agency.goals.push({id:'graft-third',targetId:'third',intent:'cultivate-transmutation',motive:'aid',priority:100,repeat:false,done:false});
 commit(req('third-consent','b','thirdAuth'),'patient');
 const regrown=turn();assert.equal(regrown.transmutation.livingNursery.cycles,2);assert.equal(regrown.transmutation.consumed.amount,6);
 const completed=turn();assert.deepEqual(completed.transmutation.treatment.restoredInjuries,['third-heart-b']);assert.equal(npc.genesisCare.b,undefined);assert.equal(npc.goods.stocks.grove.fruit,initialFood);assert.deepEqual(npc.genesisSites.grove.nursery.spares,['lung']);assert.equal(v(npc).stage.number,13);

 // The same persistent nursery may grow a reserve into a consenting
 // recipient. Unlike injury treatment, this does not heal or grant rank.
 const implant=t('implant-genesis-reserve',{subject:'nursery',site:'grove',patient:'b',organ:'lung',seconds:12});
 const authorizeReserve=t('authorize-genesis-care',{subject:'reserve',healer:'a',seconds:2}),discard=t('discard-genesis-reserve',{subject:'reserve',healer:'a',seconds:2});
 s.targets.reserve=implant;validateTransmutationTarget(s,implant);validateTransmutationTarget(s,discard);
 const requestReserve={actorId:'a',targetId:'reserve'},prepareReserve=n=>prepareTransmutation(n,requestReserve,n.targets.reserve);
 refill(s);assert.equal(prepareReserve(s).reason,'patient-consent-required');other(s,authorizeReserve);
 const paid=prepareReserve(s);assert.ok(!paid.reason,JSON.stringify(paid));const failedReserve=structuredClone(s);failedReserve.time+=paid.action.seconds;
 const failedReceipt=applyTransmutation(failedReserve,requestReserve,paid,false);assert.equal(failedReceipt.implantedReserve,undefined);assert.equal(failedReserve.genesisImplants,undefined);assert.deepEqual(failedReserve.genesisSites.grove.nursery.spares,['heart']);assert.equal(failedReserve.genesisCare.b,undefined);validateTransmutation(failedReserve);
 const patientHp=s.actors.b.living.health.hp,patientRank=s.transmutation.b.proofs.length,beforeStock=s.goods.stocks.a.biomass;
 s.time+=paid.action.seconds;const receipt=applyTransmutation(s,requestReserve,paid,true);assert.equal(receipt.implantedReserve.patient,'b');assert.equal(receipt.implantedReserve.organ,'lung');assert.equal(s.goods.stocks.a.biomass,beforeStock-paid.consume.amount);assert.equal(s.genesisCare.b,undefined);assert.deepEqual(s.genesisSites.grove.nursery.spares,['heart']);assert.equal(s.actors.b.living.health.hp,patientHp);assert.equal(s.transmutation.b.proofs.length,patientRank);validateTransmutation(s);
 const discardedImplant=structuredClone(s);assert.equal(prepareTransmutation(discardedImplant,{actorId:'a'},discard).reason,'patient-consent-required');other(discardedImplant,discard);assert.equal(discardedImplant.genesisImplants.b.status,'discarded');
 s.actors.b.location='far';s.time+=10000;assert.equal(transmutationView(s,'b').genesisImplant.status,'active');
 const contact={onSuccess:{damage:4,damageKind:'kinetic',injury:{site:'lung',description:'Lung injury'}}};
 assert.equal(replaceInjuredOrgan(s,'b',{onSuccess:{...contact.onSuccess,fatal:true}},true).report,undefined);
 assert.equal(replaceInjuredOrgan(s,'b',{onSuccess:{...contact.onSuccess,damageKind:'spiritual'}},true).report,undefined);
 const protection=replaceInjuredOrgan(s,'b',contact,true);assert.equal(protection.report.implanted,true);assert.equal(s.genesisImplants.b.status,'spent');applyPhysical(s.actors.b,protection.plan,true);assert.equal(s.actors.b.living.health.hp,patientHp-4);assert.ok(!s.actors.b.living.health.injuries.some(x=>x.site==='lung'));assert.equal(replaceInjuredOrgan(s,'b',contact,true).report,undefined);assert.deepEqual(s.genesisSites.grove.nursery.spares,['heart']);validateTransmutation(s);

 // Independent practitioner and an ordinary noncultivating recipient.
 npc=implantScenario;
 npc.actors.c={controller:'recipient',location:'garden',attribute:100,proficiency:0,mana:100,knowledge:[],living:ordinaryHuman('Ordinary recipient')};npc.goods.stocks.c={};
 npc.targets.reserveC=t('implant-genesis-reserve',{subject:'nursery',site:'grove',patient:'c',organ:'heart',seconds:12});
 npc.targets.authorizeC=t('authorize-genesis-care',{subject:'reserveC',healer:'a',seconds:2});
 npc.actors.a.agency.goals=[{id:'reserve-care',targetId:'reserveC',intent:'cultivate-transmutation',motive:'aid',priority:100,repeat:false,done:false}];validate(npc);
 const initialHp=npc.actors.c.living.health.hp;
 const withoutConsent=nextNpcTurn(npc,'world');if(withoutConsent){const result=resolve(npc,withoutConsent,'world');assert.equal(result.state.genesisSites.grove.nursery,undefined);}
 commit(req('recipient-consent','c','authorizeC'),'recipient');
 const cultivated=turn();assert.ok(cultivated.transmutation.livingNursery);assert.equal(npc.genesisCare.c.target,'reserveC');
 const installed=turn();assert.equal(installed.transmutation.implantedReserve.patient,'c');assert.equal(npc.genesisImplants.c.status,'active');assert.equal(npc.transmutation.c,undefined);assert.equal(npc.actors.c.living.health.hp,initialHp);assert.deepEqual(npc.genesisSites.grove.nursery.spares,['lung']);assert.equal(npc.genesisCare.c,undefined);assert.equal(npc.actors.a.agency.goals[0].done,true);
 npc.targets.impactC={location:'garden',progress:0,context:{actorId:'c',description:'Sustain an actual hazardous contact',seconds:2,cost:1,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},physical:{onSuccess:{damage:4,damageKind:'kinetic',injury:{site:'heart',description:'Heart trauma'}}}};
 const {nativeProgressionOptions}=await import('./engine.mjs');
 const opts=nativeProgressionOptions(npc,'c','recipient');assert.ok(opts.some(x=>x.kind==='discard-genesis-reserve'));
 const saved=structuredClone(npc);
 const actual=commit({...req('actual-contact','c','impactC'),intent:'attempt'},'recipient');
 assert.equal(actual.health.metamorphicRenewal.implanted,true);assert.equal(npc.genesisImplants.c.status,'spent');assert.equal(npc.actors.c.living.health.hp,initialHp-4);assert.equal(npc.transmutation.c,undefined);assert.ok(!npc.actors.c.living.health.injuries.some(x=>x.site==='heart'));
 npc=saved;npc.actors.c.location='far';
 npc.targets.discardC={location:'far',progress:0,transmutation:{law:'lt',kind:'discard-genesis-reserve',subject:'reserveC',healer:'a',seconds:2,dc:1}};
 const removed=commit(req('discard-own','c','discardC'),'recipient');assert.equal(removed.transmutation.discardedReserve,true);assert.equal(npc.genesisImplants.c.status,'discarded');assert.equal(npc.actors.c.living.health.hp,initialHp);assert.equal(npc.transmutation.c,undefined);

});
