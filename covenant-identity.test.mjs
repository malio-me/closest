import {test} from 'node:test';
import assert from 'node:assert/strict';
import {candidateCovenantLaw,covenantGrades,nexusCounts,registerCovenant,validateCovenant,validateCovenantTarget,prepareCovenant,applyCovenant,covenantView} from './covenant.mjs';
const a='a',b='spirit';
function setup(profile='F',focus='perception'){
 const actor=(knowledge)=>({location:'grove',mana:100000,knowledge,living:{health:{hp:100,maxHp:100,injuries:[]}}});
 const s={time:0,rng:1234,actors:{a:actor(['fact-pact','fact-pact2']),spirit:actor(['fact-spirit','fact-song','fact-private','fact-pact','fact-pact2'])},targets:{},world:{entities:{spirit:{kind:'spirit',links:[{kind:'actor',id:b}]},pact:{kind:'covenant'},pact2:{kind:'covenant'}},facts:{'fact-spirit':{entityId:'spirit',kind:'fact'},'fact-song':{entityId:'spirit',kind:'fact'},'fact-private':{entityId:'spirit',kind:'fact'},'fact-pact':{entityId:'pact',kind:'fact'},'fact-pact2':{entityId:'pact2',kind:'fact'}}}};
 s.actors.spirit.agency={shareable:['fact-song','fact-spirit']};
 const pact={law:'cv',initiator:a,spirit:b,fact:'fact-pact',duration:3600,terms:{initiator:3,spirit:4}};
 registerCovenant(s,{covenantLaws:{cv:withCovenantIdentity(withApexCovenant(withAdvancedCovenant(withIntermediateCovenant(candidateCovenantLaw()))))},covenantEnroll:{a:{law:'cv',talent:{group:'cv',disciplines:['covenant'],profile},focus},spirit:{law:'cv',talent:{group:'spiritual',disciplines:['covenant'],profile:'F'}}},spirits:{spirit:{fact:'fact-spirit',axis:1,nature:'wind'}},covenantPacts:{pact,pact2:{...pact,fact:'fact-pact2'}}});validateCovenant(s);return s;
}
const t=(kind,extra={})=>({location:'grove',progress:0,covenant:{law:'cv',kind,seconds:8,dc:1,...extra}});
const p=(kind,subject='pact')=>t(kind,{subject});
const use={location:'grove',progress:0,context:{actorId:a,seconds:4,cost:2,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},covenantUse:{law:'cv',pact:'pact'}};
const m=(s,x=a)=>s.covenant[x],v=(s,x=a)=>covenantView(s,x).covenant,plan=(s,x,who=a)=>prepareCovenant(s,{actorId:who},x);
function act(s,x,who=a,success=true){validateCovenantTarget(s,x);const q={actorId:who,targetId:Object.keys(s.targets).find(k=>s.targets[k]===x)},p=prepareCovenant(s,q,x);assert.equal(p.reason,undefined,JSON.stringify({target:x,who,p}));assert.ok(s.actors[who].mana>=p.action.cost);s.actors[who].mana-=p.action.cost;s.time+=p.action.seconds;const r=applyCovenant(s,q,p,success);if(success&&p.travel)s.actors[who].location=p.travel.to;if(x.context&&q.targetId&&!x.covenantUse?.guardian)s.targets[q.targetId]={...x,context:{...x.context,uses:x.context.uses-1}};validateCovenant(s);return r;}
function refill(s,who=a){const local=(kind,amount)=>({...t(kind,{amount}),location:s.actors[who].location});while(m(s,who).strain)act(s,local('regulate',Math.min(4,Math.ceil(m(s,who).strain/3))),who);while(m(s,who).cru<v(s,who).resonance.capacity)act(s,local('resonate',4),who);while(m(s,who).strain)act(s,local('regulate',Math.min(4,Math.ceil(m(s,who).strain/3))),who);}
function open(s,k){refill(s);act(s,t('open-position',{subject:k}));}
function learn(s,k){refill(s);act(s,t('study',{subject:k,effort:6}));}
function perception(s){act(s,p('perceive-spirit',b));act(s,p('perceive-spirit',b),b);return s;}
function communionReady(s){perception(s);for(let j=1;j<=8;j++)open(s,'facet-'+j);learn(s,'communication');refill(s);return s;}
function commune(s){act(s,t('offer-communion',{subject:a,fact:'fact-song'}),b);act(s,p('receive-communion',b));return s;}
function attuneReady(s){commune(communionReady(s));for(let j=1;j<=8;j++)open(s,'axis-'+j);for(const j of [1,2,3,4,5,6,7,8,13])open(s,'channel-'+j);learn(s,'resonance');refill(s);return s;}
function bindingReady(s){attuneReady(s);act(s,p('attune-spirit',b));for(const j of [1,2,3,4,5,6,7,8,13])open(s,'node-'+j);open(s,'chamber-1');learn(s,'reciprocity');refill(s);refill(s,b);return s;}
function accepted(s){act(s,p('offer-pact'));act(s,p('accept-pact'),b);return s;}
function seal(s){accepted(s);act(s,p('seal-pact'));return s;}
function harmonyReady(s){seal(bindingReady(s));act(s,p('withdraw-pact'));for(let j=1;j<=8;j++)open(s,'link-'+j);learn(s,'harmony');refill(s);refill(s,b);return s;}
// Prepare harmony anatomy while first pact is withdrawn; second independent pact proves shared practice.
function completed(s){harmonyReady(s);act(s,p('offer-pact','pact2'));act(s,p('accept-pact','pact2'),b);act(s,p('seal-pact','pact2'));act(s,p('contribute-resonance','pact2'),b);act(s,p('contribute-resonance','pact2'));return s;}
const use2={...use,covenantUse:{law:'cv',pact:'pact2'}};

import {withIntermediateCovenant} from './covenant-middle.mjs';
const amend=k=>p(k,'pact2'),cooperative={...use2,covenantUse:{...use2.covenantUse,mode:'cooperative'}},projection={...use2,covenantUse:{...use2.covenantUse,mode:'projection'}},embodiment={...use2,covenantUse:{...use2.covenantUse,mode:'embodiment'}};
const auth=(target='cooperative',kind='authorize-technique',loc='grove')=>({...t(kind,{subject:'pact2',target}),location:loc});
const move={location:'hill',progress:0,travel:{to:'grove',cost:3,seconds:8,knowledge:'fact-route',requires:['walk']}};
function ext(){const s=setup();s.targets={cooperative,projection,embodiment,route:move};return s;}
function openOnce(s,k){if(!m(s).open.includes(k))open(s,k);}
function readyVI(s){harmonyReady(s);for(let j=1;j<=96;j++)openOnce(s,'channel-'+j);for(let j=1;j<=144;j++)openOnce(s,'node-'+j);for(let j=1;j<=264;j++)openOnce(s,'link-'+j);for(let j=9;j<=12;j++)openOnce(s,'facet-'+j);
 refill(s);refill(s,b);act(s,p('offer-pact','pact2'));act(s,p('accept-pact','pact2'),b);act(s,p('seal-pact','pact2'));act(s,p('contribute-resonance','pact2'),b);act(s,p('contribute-resonance','pact2'));act(s,use2);for(let j=2;j<=12;j++)openOnce(s,'chamber-'+j);learn(s,'specificity');refill(s);refill(s,b);return s;}
function readyVII(s){readyVI(s);act(s,amend('propose-amendment'));act(s,amend('accept-amendment'),b);act(s,amend('seal-amendment'));learn(s,'coordination');refill(s);refill(s,b);return s;}
function readyVIII(s){readyVII(s);act(s,auth(),b);act(s,s.targets.cooperative);learn(s,'projection');refill(s);refill(s,b);s.actors.spirit.location='hill';return s;}
function readyIX(s){readyVIII(s);act(s,auth('projection','project-spirit','hill'),b);act(s,s.targets.projection);learn(s,'embodiment');refill(s);s.actors.spirit.location='grove';refill(s,b);s.actors.spirit.location='hill';s.actors.spirit.knowledge.push('fact-route');return s;}
function getPlan(s,target,who=a,key){return prepareCovenant(s,{actorId:who,targetId:key},target);}
const embody={...t('embody-spirit',{subject:'pact2',route:'route'}),location:'hill'};

import {withAdvancedCovenant} from './covenant-advanced.mjs';
const transform=p('transform-spirit','pact2'),integrate=p('integrate-spirit','pact2');
const network=k=>t(k,{subject:'chorus'}),permit=t('authorize-network',{subject:'chorus',target:'chorusUse'});
function cosmic(){const s=ext();s.actors.fire={location:'grove',mana:100000,knowledge:['fact-fire','fact-pact3','fact-chorus'],living:{health:{hp:100,maxHp:100,injuries:[]}}};
 s.world.entities.fire={kind:'spirit',links:[{kind:'actor',id:'fire'}]};s.world.entities.pact3={kind:'covenant'};s.world.entities.chorus={kind:'covenant'};
 s.world.facts['fact-fire']={entityId:'fire',kind:'fact'};s.world.facts['fact-pact3']={entityId:'pact3',kind:'fact'};s.world.facts['fact-chorus']={entityId:'chorus',kind:'fact'};
 s.actors.a.knowledge.push('fact-fire','fact-pact3','fact-chorus');s.actors.spirit.knowledge.push('fact-chorus');
 registerCovenant(s,{covenantEnroll:{fire:{law:'cv',talent:{group:'fire',disciplines:['covenant'],profile:'F'}}},spirits:{fire:{fact:'fact-fire',axis:2,nature:'fire'}},covenantPacts:{pact3:{law:'cv',initiator:a,spirit:'fire',fact:'fact-pact3',duration:3600,terms:{initiator:2,spirit:2}}},covenantNetworks:{chorus:{law:'cv',owner:a,pacts:['pact2','pact3'],fact:'fact-chorus',location:'grove'}}});
 s.targets.chorusUse={...use2,context:{...use2.context},covenantUse:{law:'cv',network:'chorus',mode:'network'}};s.targets.fireUse={...use2,context:{...use2.context},covenantUse:{law:'cv',pact:'pact3'}};validateCovenant(s);return s;}
function readyX(s){readyIX(s);act(s,embody,b);refill(s,b);act(s,auth('embodiment'),b);act(s,embodiment);learn(s,'transformation');refill(s);refill(s,b);return s;}
function readyXI(s){readyX(s);act(s,transform,b);act(s,integrate);learn(s,'network');refill(s);refill(s,b);act(s,p('perceive-spirit','fire'),'fire');refill(s,'fire');act(s,p('offer-attunement',a),'fire');act(s,p('accept-attunement','fire'));act(s,p('offer-pact','pact3'));act(s,p('accept-pact','pact3'),'fire');act(s,p('seal-pact','pact3'));act(s,p('contribute-resonance','pact3'),'fire');act(s,p('contribute-resonance','pact3'));act(s,s.targets.fireUse);refill(s);refill(s,b);refill(s,'fire');return s;}
function readyXII(s){readyXI(s);act(s,network('join-network'),b);act(s,network('join-network'),'fire');act(s,network('form-network'));learn(s,'integration');refill(s);refill(s,b);refill(s,'fire');return s;}
const state=s=>s.covenantNetworks.chorus.state;

import {withApexCovenant,validateCovenantFields,covenantField} from './covenant-apex.mjs';
import {registerWorldScopes,scopeLeaves,validateWorldScopes} from './world-scope.mjs';
const fieldAction=(kind,subject)=>t(kind,{network:'chorus',subject,seconds:12});
const region=fieldAction('assert-spirit-domain','r1'),world=fieldAction('manifest-world-covenant','w1'),realm=fieldAction('manifest-realm-covenant','realm'),unmake=fieldAction('unmake-resonance','realm'),unmakeWorld=fieldAction('unmake-resonance','w1');
const permitA=target=>t('authorize-sovereignty',{network:'chorus',target});
function universe(){const s=cosmic(),worldScopes={},biospheres={};
 for(const [id,kind,parent,locations] of [['realm','realm'],['w1','world','realm'],['w2','world','realm'],['r1','region','w1',['grove']],['r2','region','w1',['hill']],['r3','region','w2',['far']]]){
 const fact='fact-'+id;s.world.entities[id]={kind};s.world.facts[fact]={entityId:id,kind:'fact'};worldScopes[id]={kind,fact,resistance:0,...(parent?{parent}:{}),...(locations?{locations}:{})};if(kind==='region')biospheres[id]={capacity:1000000000000,populations:{}};for(const actor of Object.values(s.actors))actor.knowledge.push(fact);}
 registerWorldScopes(s,{worldScopes,biospheres});Object.assign(s.targets,{region,world,realm,unmake,unmakeWorld});validateCovenant(s);return s;}
function readyXIII(s){readyXII(s);act(s,permit,b);act(s,permit,'fire');act(s,s.targets.chorusUse);learn(s,'sovereignty');refill(s);refill(s,b);refill(s,'fire');return s;}
function approve(s,key){refill(s,b);refill(s,'fire');act(s,permitA(key),b);act(s,permitA(key),'fire');}
function readyXIV(s){readyXIII(s);approve(s,'region');act(s,region);learn(s,'world-manifestation');refill(s);return s;}
function readyXV(s){readyXIV(s);approve(s,'world');act(s,world);open(s,'sovereignty');learn(s,'realm-manifestation');refill(s);return s;}
function full(s){readyXV(s);approve(s,'realm');act(s,realm);refill(s);return s;}

import {withCovenantIdentity,covenantHeritage,covenantAptitudes,covenantGift,covenantAuthorityResistance} from './covenant-identity.mjs';
import {validateDevelopment} from './living-actor.mjs';
import {registerInheritance,validateInheritance,populationWeights} from './inheritance.mjs';
import {registerSupremeBirths,validateSupremeBirths} from './supreme-birth.mjs';
const eye='eyes-of-the-primordial-spirit',heart='eternal-harmonic-heart',throne='throne-of-ten-thousand-spirits',element='primordial-elemental-covenant-bloodline',worldbound='worldbound-covenant-soul';
function heritage(s,...ids){const h=covenantHeritage();registerInheritance(s,{inheritanceCatalog:h.inheritanceCatalog});registerSupremeBirths(s,{supremeInheritances:h.supremeInheritances});const d=s.actors.a.living.development;for(const k of ids){const x=h.inheritanceCatalog[k];if(!d.ancestry.lineages.includes(x.lineage))d.ancestry.lineages.push(x.lineage);d.constitutions.push({id:k,nativeLaw:x.nativeLaw,origin:'inherited',lineage:x.lineage,expression:'dormant'});}validateInheritance(s);validateCovenant(s);return s;}
const awaken=k=>t('awaken-covenant-trait',{subject:k}),evolve=(k,stage)=>t('evolve-covenant-trait',{subject:k,stage});
function wake(s,k){refill(s);act(s,awaken(k));}
function evolveBoth(s,k){refill(s);act(s,evolve(k,1));refill(s);act(s,evolve(k,2));refill(s);}
test('thirteen correlated families, 91 graded and five Supreme candidates, two upper evolutions',()=>{const s=universe(),h=covenantHeritage();assert.equal(covenantAptitudes.length,13);assert.equal(Object.keys(h.traits).length,96);assert.equal(Object.keys(h.supremeInheritances).length,5);assert.equal(Object.values(h.traits).reduce((n,x)=>n+(x.stages?.length??0),0),88);assert.equal(v(s).aptitudes,undefined);act(s,t('assess'));assert.equal(v(s).aptitudes.perception,'E');assert.equal(v(s).aptitudes.communication,'F');assert.equal(v(s).aptitudes.sovereignty,'F');assert.throws(()=>withCovenantIdentity(s.covenantLaws.cv),/builder/);s.actors.a.living.development.potential.find(x=>x.group==='covenant-network').profile='SS';assert.throws(()=>validateCovenant(s),/invalid Covenant actor/);});
test('shared potential group remains authoritative, no overlapping native families',()=>{const s=universe(),c={location:'grove',mana:100,knowledge:[],living:{health:{hp:10,maxHp:10,injuries:[]},development:{ancestry:{lineages:[]},constitutions:[],potential:[{group:'shared',disciplines:['covenant','soul'],profile:'A'}]}}};s.actors.c=c;registerCovenant(s,{covenantEnroll:{c:{law:'cv',focus:'network'}}});validateDevelopment(c.living.development);assert.equal(c.living.development.potential.length,14);assert.deepEqual(c.living.development.potential[0].disciplines,['covenant','soul']);assert.equal(c.living.development.potential.find(x=>x.group==='covenant-network').profile,'S');validateCovenant(s);});
test('native catalogue and shared birth apparition preserve Supreme rarity and witness boundaries',()=>{const s=heritage(universe(),throne),h=covenantHeritage();s.revision=1;registerInheritance(s,{inheritancePools:{covenantal:{nativeLaw:'covenant-v1',traits:Object.keys(h.traits),weights:populationWeights}}});assert.equal(s.inheritancePools.covenantal.weights.supreme,1);validateInheritance(s);s.birthRegions={r1:['grove']};s.lifecycles={a:{ageSeconds:0,registeredAt:s.time}};const [f]=registerSupremeBirths(s,{actors:{a:s.actors.a}});assert.ok(f);assert.equal(s.world.facts[f].text,h.supremeInheritances[throne].apparition);assert.deepEqual(s.supremeBirths[f].witnesses,['fire','spirit']);assert.equal(s.actors.a.knowledge.includes(f),false);validateSupremeBirths(s);});
test('dormant gift cannot act; paid failed awakening and premature evolution preserve expression',()=>{const s=heritage(universe(),eye);assert.equal(plan(s,awaken(eye)).reason,'covenant-capability');perception(s);refill(s);const before=m(s).cru;act(s,awaken(eye),a,false);assert.equal(m(s).cru,before-2);assert.equal(covenantGift(s,a,'perception'),0);wake(s,eye);assert.equal(covenantGift(s,a,'perception'),1);assert.equal(plan(s,evolve(eye,1)).reason,'covenant-capability');act(s,t('study',{subject:'communication',effort:1}));assert.equal(m(s).study.communication,3);});
test('Primordial eyes permit paired Nexus alignment only with ordered structural prerequisites',()=>{const s=heritage(universe(),eye);bindingReady(s);wake(s,eye);act(s,evolve(eye,1));refill(s);const x=t('align-nexus-pair',{subject:'axis-1',other:'channel-1'});assert.equal(plan(s,x).reason,'covenant-capability');const y=t('align-nexus-pair',{subject:'channel-20',other:'node-20'});assert.equal(plan(s,y).cru,3);act(s,y,a,false);assert.equal(m(s).open.includes('channel-20'),false);refill(s);act(s,y);assert.ok(m(s).open.includes('channel-20')&&m(s).open.includes('node-20'));assert.equal(plan(s,y).reason,'covenant-capability');});
test('Harmonic Heart increases paid charge generation and strain recovery; transfer cost unchanged',()=>{const s=heritage(universe(),heart);perception(s);wake(s,heart);m(s).cru=0;m(s).strain=8;assert.equal(plan(s,t('resonate',{amount:2})).gain,10);assert.equal(plan(s,t('regulate',{amount:2})).relief,8);const before=s.actors.a.mana;act(s,t('resonate',{amount:2}));assert.equal(s.actors.a.mana,before-4);assert.equal(m(s).cru,10);});
test('Elemental bloodline discounts personal projected technique but not separately paid spirit authorisation',()=>{const s=heritage(universe(),element);readyVIII(s);wake(s,element);assert.equal(plan(s,evolve(element,1)).reason,'covenant-capability');act(s,auth('projection','project-spirit','hill'),b);const pp=getPlan(s,s.targets.projection,a,'projection');assert.equal(pp.cru,13);act(s,s.targets.projection);assert.equal(v(s).grade.number,8);assert.equal(s.actors.spirit.location,'hill');s.actors.spirit.location='grove';refill(s);act(s,evolve(element,1));assert.equal(covenantGift(s,a,'environment'),2);});
test('Throne remote network requires full evolution and each current source-specific contribution',()=>{const s=heritage(universe(),throne);readyXII(s);wake(s,throne);act(s,evolve(throne,1));refill(s);s.actors.fire.location='hill';const remote={...permit,location:'hill'};assert.equal(plan(s,remote,'fire').reason,'covenant-capability');act(s,evolve(throne,2));refill(s);act(s,permit,b);assert.equal(getPlan(s,s.targets.chorusUse,a,'chorusUse').reason,'covenant-capability');act(s,remote,'fire');s.actors.fire.location='far';assert.equal(getPlan(s,s.targets.chorusUse,a,'chorusUse').reason,'covenant-capability');s.actors.fire.location='hill';const pp=getPlan(s,s.targets.chorusUse,a,'chorusUse');assert.equal(pp.cru,25);act(s,s.targets.chorusUse);assert.equal(v(s).grade.number,12);assert.equal(s.actors.fire.location,'hill');});
test('fully evolved Worldbound Soul retains specific contextual capability and partial resonance recovery under silence',()=>{const s=heritage(universe(),worldbound);full(s);wake(s,worldbound);evolveBoth(s,worldbound);assert.equal(covenantAuthorityResistance(s,a),6);approve(s,'unmake');const pp=getPlan(s,unmake,a,'unmake');assert.equal(pp.cru,59);act(s,unmake);m(s).cru=0;assert.equal(plan(s,t('resonate',{amount:4})).gain,12);m(s,'fire').cru=0;assert.equal(plan(s,t('resonate',{amount:4}),'fire').gain,4);refill(s);s.targets.retry={...s.targets.chorusUse,context:{...s.targets.chorusUse.context,uses:1}};assert.equal(getPlan(s,s.targets.retry,a,'retry').reason,'covenant-capability');refill(s,b);refill(s,'fire');const fresh=t('authorize-network',{subject:'chorus',target:'retry'});act(s,fresh,b);act(s,fresh,'fire');act(s,s.targets.retry);assert.equal(state(s).uses,2);});
test('graded sovereign inheritance evolves with earned proofs, no forged evolution',()=>{const k='covenant-sovereignty-divine',s=heritage(universe(),k);readyXI(s);wake(s,k);assert.equal(plan(s,evolve(k,2)).reason,'covenant-capability');evolveBoth(s,k);assert.equal(covenantAuthorityResistance(s,a),6);m(s).evolutions[k][1]='realm-manifestation';assert.throws(()=>validateCovenant(s),/invalid Covenant actor/);});
test('full identity-enabled fifteen-grade trajectory and all 538 positions remain valid',()=>{const s=heritage(universe(),eye,heart);full(s);wake(s,eye);evolveBoth(s,eye);wake(s,heart);evolveBoth(s,heart);assert.equal(v(s).grade.number,15);assert.equal(m(s).open.length,538);assert.equal(v(s).inheritedArchitectures.length,2);validateInheritance(s);validateCovenant(s);});

test('Throne cannot execute a missing, substituted or exhausted target and cannot transfer another participant reserve',()=>{const s=heritage(universe(),throne);readyXII(s);wake(s,throne);evolveBoth(s,throne);assert.equal(plan(s,s.targets.chorusUse).reason,'covenant-capability');act(s,permit,b);act(s,permit,'fire');assert.equal(getPlan(s,{...s.targets.chorusUse},a,'chorusUse').reason,'covenant-capability');const before=m(s,'fire').cru;act(s,s.targets.chorusUse,a,false);assert.equal(m(s,'fire').cru,before);assert.equal(getPlan(s,s.targets.chorusUse,a,'chorusUse').reason,'covenant-capability');assert.deepEqual(state(s).permissions,{});validateDevelopment(s.actors.a.living.development);});

import {withCovenantRefinement} from './covenant-refinement.mjs';
import {nativeOffense} from './combat-offense.mjs';
import {combatExpenditure} from './combat-options.mjs';
test('attained Covenant projection consumes renewed spirit permission even on a missed native attack',()=>{
 const s=readyIX(universe());s.covenantLaws.cv=withCovenantRefinement(s.covenantLaws.cv);
 const strike={...structuredClone(projection),combat:{kind:'strike',opponent:'opponent',damage:10,damageKind:'spiritual',scaling:'native'}};
 s.targets.strike=strike;s.actors.opponent={location:'grove',mana:100,knowledge:[],living:{health:{hp:100,maxHp:100,injuries:[]}}};
 assert.ok(getPlan(s,strike,a,'strike').reason);
 act(s,auth('strike','project-spirit','hill'),b);
 const p=getPlan(s,strike,a,'strike');assert.equal(p.reason,undefined,JSON.stringify(p));
 const offense=nativeOffense(s,a,strike,{covenant:p});assert.ok(offense.bonus>0);
 const before=m(s).cru,spirit=m(s,b).cru;
 assert.ok(combatExpenditure({action:p.action,covenant:p}).some(x=>x.resource==='pact-permission'));
 act(s,strike,a,false);assert.equal(m(s).cru,before-p.cru);assert.equal(m(s,b).cru,spirit);
 assert.equal(s.covenantPacts.pact2.state.permission,undefined);
 s.targets.strike={...strike,context:{...strike.context,uses:1}};
 assert.ok(getPlan(s,s.targets.strike,a,'strike').reason);assert.equal(s.actors.opponent.living.health.hp,100);
});

test('Covenant learning uses relevant communication aptitude without borrowing spirit capability',()=>{
 for(const [focus,gain] of [['communication',6],['flexibility',4],['perception',3]]){
  const s=perception(setup('C',focus));refill(s);const before=m(s).cru,peer=m(s,b).cru,clock=s.time;
  act(s,t('study',{subject:'communication',effort:1}));
  assert.equal(m(s).study.communication,Math.min(s.covenantLaws.cv.study,gain));assert.equal(m(s).cru,before-1);assert.equal(m(s,b).cru,peer);assert.equal(s.time,clock+8);
  assert.equal(v(s).grade.number,1);assert.equal(v(s).aptitudes,undefined);
 }
});

test('congenital Harmonic Heart enlarges real resonance capacity and paid recovery without affecting another actor',()=>{
 const s=heritage(setup(),heart),ordinary=setup();s.embodiedAscension=true;ordinary.embodiedAscension=true;perception(s);perception(ordinary);
 assert.equal(v(s).resonance.capacity,3*v(ordinary).resonance.capacity);assert.equal(v(s,b).resonance.capacity,v(ordinary,b).resonance.capacity);
 m(s).cru=0;m(s).strain=10;const mana=s.actors.a.mana,peer=m(s,b).cru;act(s,t('resonate',{amount:1}));assert.equal(m(s).cru,12);assert.equal(s.actors.a.mana,mana-2);act(s,t('regulate',{amount:1}));assert.equal(m(s).strain,2);assert.equal(m(s,b).cru,peer);assert.deepEqual(v(s).inheritedArchitectures,[]);validateCovenant(s);
});
test('congenital Primordial Eyes complete eligible principles but cannot manufacture knowledge or consent',()=>{
 const s=heritage(setup(),eye);s.embodiedAscension=true;perception(s);refill(s);const known=[...s.actors.a.knowledge],before=m(s).cru;act(s,t('study',{subject:'communication',effort:1}));assert.equal(m(s).study.communication,s.covenantLaws.cv.study);assert.equal(m(s).cru,before-1);assert.deepEqual(s.actors.a.knowledge,known);assert.equal(v(s).grade.number,1);assert.deepEqual(v(s).inheritedArchitectures,[]);assert.equal(plan(s,p('seal-pact')).reason,'covenant-capability');validateCovenant(s);
});
test('congenital Elemental Bloodline discounts own projection only after independent authorization',()=>{
 const s=heritage(universe(),element);readyVIII(s);s.embodiedAscension=true;assert.equal(getPlan(s,s.targets.projection,a,'projection').reason,'covenant-capability');act(s,auth('projection','project-spirit','hill'),b);const pp=getPlan(s,s.targets.projection,a,'projection');assert.equal(pp.cru,8);act(s,s.targets.projection);assert.equal(v(s).grade.number,8);assert.equal(s.actors.spirit.location,'hill');assert.deepEqual(v(s).inheritedArchitectures,[]);validateCovenant(s);
});
test('congenital Throne permits remote network operation only with every current location-bound independent permission',()=>{
 const s=heritage(universe(),throne);readyXII(s);s.embodiedAscension=true;s.actors.fire.location='hill';const remote={...permit,location:'hill'};act(s,permit,b);assert.equal(getPlan(s,s.targets.chorusUse,a,'chorusUse').reason,'covenant-capability');act(s,remote,'fire');s.actors.fire.location='far';assert.equal(getPlan(s,s.targets.chorusUse,a,'chorusUse').reason,'covenant-capability');s.actors.fire.location='hill';assert.equal(getPlan(s,s.targets.chorusUse,a,'chorusUse').cru,22);act(s,s.targets.chorusUse);assert.equal(v(s).grade.number,12);assert.equal(s.actors.fire.location,'hill');assert.deepEqual(v(s).inheritedArchitectures,[]);validateCovenant(s);
});
test('congenital Worldbound Soul resists sovereign interference while preserving actual native advancement',()=>{
 const s=heritage(setup(),worldbound);s.embodiedAscension=true;bindingReady(s);assert.equal(covenantAuthorityResistance(s,a),9);assert.equal(v(s).grade.number,3);assert.deepEqual(v(s).inheritedArchitectures,[]);validateCovenant(s);
});


test('congenital Elemental Bloodline projects through a refined pact early with independently granted permission and no conventional proof',()=>{
 const s=heritage(universe(),element);s.embodiedAscension=true;readyVII(s);assert.equal(v(s).grade.number,6);
 s.actors.spirit.location='hill';const permit=auth('projection','project-spirit','hill'),target=s.targets.projection;
 const ordinary=structuredClone(s);delete ordinary.embodiedAscension;
 assert.equal(plan(ordinary,permit,b).reason,'covenant-capability');
 assert.equal(getPlan(s,target,a,'projection').reason,'covenant-capability');
 const peer=m(s,b).cru;act(s,permit,b);assert.ok(m(s,b).cru<peer);
 s.actors.spirit.location='far';assert.equal(getPlan(s,target,a,'projection').reason,'covenant-capability');s.actors.spirit.location='hill';
 const pp=getPlan(s,target,a,'projection');assert.equal(pp.cru,8);assert.equal(pp.proof,null);const reserve=m(s).cru,other=m(s,b).cru;
 act(s,target,a,false);assert.equal(m(s).cru,reserve-8);assert.equal(m(s,b).cru,other);assert.equal(s.covenantPacts.pact2.state.permission,undefined);assert.equal(s.covenantPacts.pact2.state.projected,undefined);
 refill(s);s.actors.spirit.location='grove';refill(s,b);s.actors.spirit.location='hill';s.targets.projection=structuredClone(projection);act(s,permit,b);act(s,s.targets.projection);
 assert.equal(v(s).grade.number,6);assert.equal(s.covenantPacts.pact2.state.projected,undefined);assert.equal(m(s).projection,undefined);assert.equal(s.actors.spirit.location,'hill');validateCovenant(s);
 // The earlier inherited application does not prevent earning the same
 // ordinary progression later through coordination and its own proof.
 s.actors.spirit.location='grove';refill(s);refill(s,b);act(s,auth(),b);act(s,s.targets.cooperative);learn(s,'projection');refill(s);refill(s,b);
 s.actors.spirit.location='hill';s.targets.projection=structuredClone(projection);act(s,permit,b);act(s,s.targets.projection);
 assert.equal(v(s).grade.number,8);assert.equal(m(s).projection,'pact2');assert.equal(s.covenantPacts.pact2.state.projected,true);validateCovenant(s);
});


test('personal communion can evolve across independent spirits through congenital sight without borrowing consent or attunement',()=>{
 const s=heritage(cosmic(),eye);s.embodiedAscension=true;commune(communionReady(s));refill(s);act(s,p('perceive-spirit','fire'),'fire');
 const name='Chorus of the Living Embers',facets=['facet-1','facet-2'],base=t('receive-communion',{subject:b,personal:{owner:a,name,facets}}),branch=t('receive-communion',{subject:'fire',personal:{owner:a,name,facets}});
 s.world.facts['fact-fire-song']={entityId:'fire',kind:'fact'};s.actors.fire.knowledge.push('fact-fire-song');s.actors.fire.agency={shareable:[]};
 const offer=t('offer-communion',{subject:a,fact:'fact-fire-song'});assert.equal(plan(s,offer,'fire').reason,'covenant-capability');s.actors.fire.agency.shareable.push('fact-fire-song');
 const ordinary=structuredClone(s);delete ordinary.embodiedAscension;assert.equal(plan(ordinary,offer,'fire').reason,'covenant-capability');
 const hidden=structuredClone(s);hidden.actors.a.knowledge=hidden.actors.a.knowledge.filter(k=>k!=='fact-fire');assert.equal(plan(hidden,offer,'fire').reason,'covenant-capability');
 s.actors.spirit.agency.shareable.push('fact-private');act(s,t('offer-communion',{subject:a,fact:'fact-private'}),b);const parent=act(s,base);s.targets.communionBase=base;s.history={base:{result:{success:true,covenant:parent}}};
 refill(s);act(s,offer,'fire');const unrelated=structuredClone(branch);unrelated.covenant.personal.name='Another unproved signature';assert.equal(plan(s,unrelated).reason,'covenant-capability');
 const revoked=structuredClone(s);revoked.actors.fire.agency.shareable=[];assert.equal(plan(revoked,branch).reason,'covenant-capability');const remote=structuredClone(s);remote.actors.fire.location='hill';assert.equal(plan(remote,branch).reason,'covenant-capability');
 const before=m(s).cru,proofs=[...m(s).proofs];act(s,branch,a,false);assert.equal(s.actors.a.knowledge.includes('fact-fire-song'),false);assert.ok(s.spiritMessages.a);assert.equal(m(s).cru,before-5);
 const learned=act(s,branch);assert.equal(learned.personalCommunion.channel,'primordial-sight');assert.equal(learned.learned,'fact-fire-song');assert.deepEqual(m(s).proofs,proofs);assert.equal(m(s).attuned,undefined);s.targets.communionBranch=branch;s.history.branch={result:{success:true,covenant:learned}};assert.equal(v(s).personalCommunions.find(x=>x.spirit==='fire').stage,'Evolved');validateCovenant(s);
});

test('congenital harmonic heart controls four opened communion facets without borrowing a spirit’s consent',()=>{
 const s=heritage(cosmic(),'eternal-harmonic-heart');s.embodiedAscension=true;commune(communionReady(s));refill(s);
 const x=t('receive-communion',{subject:b,personal:{owner:a,name:'Fourfold Harmonic Listening',facets:['facet-1','facet-2','facet-3','facet-4']}});
 s.actors.spirit.agency.shareable.push('fact-private');act(s,t('offer-communion',{subject:a,fact:'fact-private'}),b);
 const ordinary=structuredClone(s);delete ordinary.embodiedAscension;assert.equal(plan(ordinary,x).reason,'covenant-capability');
 const unopened=structuredClone(s);m(unopened).open=m(unopened).open.filter(k=>k!=='facet-4');assert.equal(plan(unopened,x).reason,'covenant-capability');
 const revoked=structuredClone(s);revoked.actors.spirit.agency.shareable=[];assert.equal(plan(revoked,x).reason,'covenant-capability');
 const prior=m(s).cru,proofs=[...m(s).proofs];assert.equal(plan(s,x).cru,7);const failed=act(s,x,a,false);assert.equal(failed.learned,undefined);assert.equal(m(s).cru,prior-7);assert.ok(s.spiritMessages.a);
 const result=act(s,x);assert.equal(result.learned,'fact-private');assert.equal(result.personalCommunion.facets.length,4);assert.equal(m(s).cru,prior-14);assert.deepEqual(m(s).proofs,proofs);assert.equal(s.spiritMessages.a,undefined);
});

test('jointly authored spirit guardian requires exact independent grant and gives a single prepaid channel-matched contact',async()=>{
 const {protectCovenantExposure,covenantProtectionCapacity}=await import('./covenant-apex.mjs');
 const s=universe();s.covenantLaws.cv=withCovenantRefinement(s.covenantLaws.cv);s.embodiedAscension=true;validateCovenant(s);
 readyVIII(s);s.actors.spirit.location='grove';refill(s);refill(s,b);
 assert.equal(v(s).grade.number,7);
 const target={...structuredClone(cooperative),covenantUse:{...cooperative.covenantUse,guardian:{name:'Lantern of the Wind Fox',appearance:'A translucent fox carrying a lantern of swirling air',channel:'kinetic'}}};
 s.targets.guardian=target;validateCovenant(s);
 const permit=auth('guardian'),dismiss=amend('dismiss-guardian');
 assert.equal(getPlan(s,target,a,'guardian').reason,'covenant-capability');assert.equal(getPlan(s,permit,a).reason,'covenant-capability');
 const beforeSpirit=m(s,b).cru,grant=getPlan(s,permit,b);act(s,permit,b);assert.equal(m(s,b).cru,beforeSpirit-grant.cru);
 assert.equal(getPlan(s,{...target},a,'guardian').reason,'covenant-capability');
 const paid=getPlan(s,target,a,'guardian'),failed=structuredClone(s);act(failed,failed.targets.guardian,a,false);
 assert.equal(failed.covenantPacts.pact2.state.guardian,undefined);assert.equal(failed.covenantPacts.pact2.state.permission,undefined);assert.equal(m(failed).cru,m(s).cru-paid.cru);
 const before=m(s).cru,receipt=act(s,target);assert.equal(receipt.guardian.name,'Lantern of the Wind Fox');assert.equal(m(s).cru,before-paid.cru);assert.equal(v(s).grade.number,7);
 assert.equal(v(s).personalGuardians[0].active,true);assert.equal(v(s,b).personalGuardians[0].spirit,b);
 const capacity=covenantProtectionCapacity(s,a,'kinetic');assert.ok(capacity>0);assert.equal(covenantProtectionCapacity(s,a,'magical'),0);
 const physical={onSuccess:{damage:capacity+5,damageKind:'kinetic',injury:{site:'arm',description:'Actual wound'}}},scene={location:'grove',combatImpact:true};
 const moved=structuredClone(s);moved.actors.spirit.location='hill';assert.equal(protectCovenantExposure(moved,a,scene,physical,true).report,undefined);
 const cancelled=structuredClone(s);act(cancelled,dismiss,b);assert.equal(v(cancelled).personalGuardians.length,0);assert.equal(protectCovenantExposure(cancelled,a,scene,physical,true).report,undefined);
 const expired=structuredClone(s);expired.time=expired.covenantPacts.pact2.state.guardian.until;assert.equal(protectCovenantExposure(expired,a,scene,physical,true).report,undefined);
 const owner=m(s).cru,spiritReserve=m(s,b).cru;const protectedHit=protectCovenantExposure(s,a,scene,physical,true);
 assert.equal(protectedHit.report.guardian,true);assert.equal(protectedHit.report.absorbed,capacity);assert.equal(protectedHit.plan.onSuccess.damage,5);assert.ok(protectedHit.plan.onSuccess.injury);assert.equal(m(s).cru,owner);assert.equal(m(s,b).cru,spiritReserve);
 assert.equal(protectCovenantExposure(s,a,scene,physical,true).report,undefined);assert.equal(v(s).personalGuardians[0].active,false);validateCovenant(s);
});


test('remote guardian projection and enduring harmonic heart use separate fresh grants, real native costs and finite contact reserves',async()=>{
 const {protectCovenantExposure}=await import('./covenant-apex.mjs');
 const {repeatableGuardian}=await import('./covenant-middle.mjs');
 const {applyContext}=await import('./world-registry.mjs');
 function train(traits=[]){const s=heritage(universe(),...traits);s.covenantLaws.cv=withCovenantRefinement(s.covenantLaws.cv);s.embodiedAscension=true;readyVII(s);return s;}
 const s=train([element]);s.actors.spirit.location='hill';
 const guardian={name:'Distant rain lantern',appearance:'A translucent lantern hanging from a thread of wind',channel:'magical'};
 const target={...structuredClone(projection),covenantUse:{...projection.covenantUse,guardian}};
 s.targets.distant=target;const grant=auth('distant','project-spirit','hill');
 const ordinary=train();ordinary.actors.spirit.location='hill';ordinary.targets.distant=structuredClone(target);
 assert.equal(getPlan(ordinary,grant,b).reason,'covenant-capability');
 assert.equal(v(s).grade.number,6);assert.ok(repeatableGuardian(s,target));
 assert.equal(getPlan(s,target,a,'distant').reason,'covenant-capability');act(s,grant,b);
 const launch=getPlan(s,target,a,'distant');assert.ok(!launch.reason,JSON.stringify(launch));
 const formed=act(s,target);assert.equal(formed.guardian.source,'hill');assert.equal(v(s).grade.number,6);assert.equal(s.actors.spirit.location,'hill');
 // The full engine's context owner preserves a reusable design, not permission.
 s.targets.distant.context.uses=1;applyContext(s,{actorId:a,targetId:'distant'},{successFacts:[]},true);assert.equal(s.targets.distant.context.uses,1);
 const scene={location:'grove',combatImpact:true},impact={onSuccess:{damage:6,damageKind:'magical'}};
 const moved=structuredClone(s);moved.actors.spirit.location='far';assert.equal(protectCovenantExposure(moved,a,scene,impact,true).report,undefined);
 const hit=protectCovenantExposure(s,a,scene,impact,true);assert.equal(hit.report.remaining,0);
 assert.equal(getPlan(s,s.targets.distant,a,'distant').reason,'covenant-capability');refill(s);refill(s,b);act(s,grant,b);assert.ok(!getPlan(s,s.targets.distant,a,'distant').reason);act(s,s.targets.distant);
 const h=heritage(universe(),heart);h.covenantLaws.cv=withCovenantRefinement(h.covenantLaws.cv);h.embodiedAscension=true;readyVIII(h);h.actors.spirit.location='grove';refill(h);refill(h,b);
 const local={...structuredClone(cooperative),covenantUse:{...cooperative.covenantUse,guardian:{...guardian,enduring:true}}};h.targets.enduring=local;
 act(h,auth('enduring'),b);const costs=getPlan(h,local,a,'enduring');assert.ok(!costs.reason);assert.equal(costs.guardian.remaining,2);act(h,local);
 const first=protectCovenantExposure(h,a,scene,impact,true);assert.equal(first.report.remaining,1);assert.equal(v(h).personalGuardians[0].active,true);
 const second=protectCovenantExposure(h,a,scene,impact,true);assert.equal(second.report.remaining,0);assert.equal(protectCovenantExposure(h,a,scene,impact,true).report,undefined);
 validateCovenant(s);validateCovenant(h);
});


test('a spirit and practitioner independently authorize and manifest a renewable guardian through actual engine turns and combat',async()=>{
 const {currentFixture,validate,resolve,nativeProgressionOptions}=await import('./engine.mjs');
 const {ordinaryHuman}=await import('./living-actor.mjs');
 const trained=ext();trained.covenantLaws.cv=withCovenantRefinement(trained.covenantLaws.cv);trained.embodiedAscension=true;readyVIII(trained);
 trained.actors.spirit.location='grove';refill(trained);refill(trained,b);
 let s={...currentFixture('joint-guardian-transaction'),...trained,revision:0,history:{},targets:{}};
 s.world.gm='gm';
 for(const [id,e] of Object.entries(s.world.entities))Object.assign(e,{name:id,summary:'Known local '+id,links:e.links??[],revision:0});
 for(const [id,f] of Object.entries(s.world.facts))Object.assign(f,{text:'Known teaching or terms '+id,discovery:'narrative',revision:0});
 const agency=goals=>({personality:{ambition:100,diligence:100,caution:80,compassion:80,sociability:50},relationships:{},goals,memory:[],consents:[],shareable:[],carePolicy:'never'});
 for(const id of [a,b]){const x=s.actors[id];Object.assign(x,{controller:'world',attribute:100,proficiency:0,living:{...ordinaryHuman(id==='a'?'Wind practitioner':'Independent wind spirit'),...x.living},agency:agency([])});}
 s.actors.attacker={controller:'attacker',location:'grove',attribute:1000,proficiency:0,mana:100,knowledge:[],living:ordinaryHuman('Sparring partner')};
 const context=(actorId,description)=>({actorId,description,dc:1,cost:2,seconds:4,uses:1,requiresKnowledge:[],successFacts:[]});
 s.targets.guardian={location:'grove',progress:0,context:context(a,'Form the living veil'),covenantUse:{law:'cv',pact:'pact2',mode:'cooperative',guardian:{name:'Living veil',appearance:'An embroidered curtain of luminous wind',channel:'kinetic'}}};
 s.targets.grant=auth('guardian');s.targets.grant.covenant.dc=1;
 s.targets.strike={location:'grove',progress:0,context:context('attacker','Make a controlled impact'),combat:{kind:'strike',opponent:a,damage:12,damageKind:'kinetic'}};
 const req=(state,who,intent,targetId)=>({requestId:'guardian-'+state.revision+'-'+who+'-'+intent,campaignId:state.campaignId,rulesVersion:state.rulesVersion,expectedRevision:state.revision,actorId:who,intent,targetId});
 validate(s);
 // No generic NPC growth preference or existing pact is a grant.
 const no=resolve(s,req(s,a,'npc-turn',a),'world');assert.equal(no.state.covenantPacts.pact2.state.guardian,undefined);assert.equal(no.state.covenantPacts.pact2.state.permission,undefined);
 const controlled=structuredClone(s);delete controlled.actors.spirit.agency;controlled.actors.spirit.controller='spirit-owner';
 assert.ok(nativeProgressionOptions(controlled,b,'spirit-owner').some(x=>x.targetId==='grant'));
 s.actors.spirit.agency.goals.push({id:'grant-chosen',targetId:'grant',intent:'cultivate-covenant',motive:'aid',priority:100,repeat:false,done:false});
 const step=(who,intent,targetId,principal='world')=>{const q=req(s,who,intent,targetId),out=resolve(s,q,principal);assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.ok(out.result.success,JSON.stringify(out.result));s=out.state;validate(s);assert.deepEqual(resolve(s,q,principal),out);return out.result;};
 const grant=step(b,'npc-turn',b);assert.equal(grant.npcAction.targetId,'grant');assert.equal(s.covenantPacts.pact2.state.permission.target,'guardian');assert.equal(s.covenantPacts.pact2.state.guardian,undefined);
 // Branch the exact independently issued grant into a contested scene.
 // Failure spends the attempted formation and that grant, but neither
 // creates a shield nor consumes the reusable authored design.
 {
  const {resolveEncounter}=await import('./engine.mjs');
  const {intrinsicDurability}=await import('./native-durability.mjs');
  let duel=structuredClone(s);
  const owner=duel.actors[a],foe=duel.actors.attacker;
  owner.controller='player';delete owner.agency;owner.combatCoordinates={location:'grove',x:0,y:0};
  foe.controller='world';foe.combatCoordinates={location:'grove',x:1,y:0};foe.agency={...agency([]),personality:{ambition:100,diligence:80,caution:0,compassion:10,sociability:10},routine:{interval:1,nextAt:0},combatTactics:true};
  for(const actor of [owner,foe])if(Number.isSafeInteger(actor.living.health.maxStamina))actor.living.health.stamina=actor.living.health.maxStamina;
  duel.targets.probe={location:'grove',progress:0,context:{...context(a,'Observed local contact'),seconds:1},combat:{kind:'strike',opponent:'attacker',damage:1,damageKind:'kinetic',repeatable:true}};
  const seen=resolve(duel,req(duel,a,'attempt','probe'),'player');assert.equal(seen.result.status,'committed',JSON.stringify(seen.result));duel=seen.state;
  duel.targets.interrupt={location:'grove',progress:0,context:{...context('attacker','Interrupt the guardian formation'),seconds:2},combat:{kind:'strike',opponent:a,damage:intrinsicDurability(duel,a).kinetic+12,damageKind:'kinetic',repeatable:true}};
  duel.actors.attacker.agency.goals=[{id:'interrupt',targetId:'interrupt',intent:'attempt',motive:'survival',priority:100,repeat:true,done:false}];
  validate(duel);const prepared=getPlan(duel,duel.targets.guardian,a,'guardian');assert.equal(prepared.reason,undefined,JSON.stringify(prepared));
  const request=req(duel,a,'attempt','guardian'),out=resolveEncounter(duel,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,false,JSON.stringify(out.result));assert.equal(out.result.nativeExchange?.interrupted,'native-preparation-interrupted',JSON.stringify(out.result));assert.ok(out.result.nativeExchange.reaction.damage>0);
  assert.equal(out.state.time,duel.time+2);assert.equal(m(out.state).cru,m(duel).cru-prepared.cru);assert.equal(m(out.state).strain,m(duel).strain+prepared.strain);
  assert.equal(out.state.covenantPacts.pact2.state.guardian,undefined);assert.equal(out.state.covenantPacts.pact2.state.permission,undefined);assert.equal(out.state.targets.guardian.context.uses,1);
  assert.deepEqual(m(out.state).proofs,m(duel).proofs);assert.deepEqual(m(out.state,b),m(duel,b));
  const replay=resolveEncounter(out.state,request,'player');assert.deepEqual(replay.state,out.state);assert.deepEqual(replay.result,out.result);validate(out.state);
  assert.equal(resolve(out.state,req(out.state,a,'attempt','guardian'),'player').result.reason,'covenant-capability');
 }
 // The same real pact can independently consent to a single-use remote
 // strike. Earn projection first, then compare separately trained Arcane
 // opposition with an exact fresh permission, never a repeatable attack.
 {
  const {resolveEncounter}=await import('./engine.mjs');
  const {middleSetup:acSetup,midReady:acReady,midProof:acProof,step:acStep,fill:acFill}=await import('./arcane-test-fixture.mjs');
  const mage=acFill(acStep(acProof(acReady(7,acSetup(3,undefined,true)),7),'circle-7'));
  let duel=structuredClone(s);const owner=duel.actors[a],spirit=duel.actors[b];
  owner.controller='player';delete owner.agency;owner.combatCoordinates={location:'grove',x:0,y:0};
  spirit.controller='spirit-owner';delete spirit.agency;spirit.location='hill';
  // Discard the unused guardian permission by the spirit's real
  // revocation, rather than substituting a different requested target.
  duel.targets.revoke={...t('revoke-technique',{subject:'pact2',dc:1}),location:'hill'};
  const actIn=(state,who,intent,id,principal)=>{const request=req(state,who,intent,id),out=resolve(state,request,principal);assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.ok(out.result.success,JSON.stringify(out.result));validate(out.state);return out.state;};
  duel=actIn(duel,b,'cultivate-covenant','revoke','spirit-owner');
  duel.targets.practiceProjection={...structuredClone(projection),context:context(a,'Witness the remote cooperative method')};
  duel.targets.practiceGrant=auth('practiceProjection','project-spirit','hill');duel.targets.practiceGrant.covenant.dc=1;
  duel=actIn(duel,b,'cultivate-covenant','practiceGrant','spirit-owner');
  duel=actIn(duel,a,'attempt','practiceProjection','player');assert.equal(v(duel).grade.number,8);
  // Native recovery before the encounter, not a second grant or free CRU.
  for(const id of [a,b]){const local=duel.actors[id].location;duel.targets['regulate-'+id]={...t('regulate',{amount:4,dc:1}),location:local};duel.targets['resonate-'+id]={...t('resonate',{amount:4,dc:1}),location:local};const principal=id===a?'player':'spirit-owner';while(m(duel,id).strain)duel=actIn(duel,id,'cultivate-covenant','regulate-'+id,principal);while(m(duel,id).cru<v(duel,id).resonance.capacity)duel=actIn(duel,id,'cultivate-covenant','resonate-'+id,principal);while(m(duel,id).strain)duel=actIn(duel,id,'cultivate-covenant','regulate-'+id,principal);}
  const entities={},facts={};
  for(const [id,x] of Object.entries(mage.world.entities))if(!duel.world.entities[id]){const {revision,...rest}=x;entities[id]=rest;}
  for(const [id,x] of Object.entries(mage.world.facts))if(!duel.world.facts[id]){const {revision,...rest}=x;facts[id]=rest;}
  duel.time=Math.max(duel.time,mage.time);
  const reg=resolve(duel,{requestId:'covenant-mage',campaignId:duel.campaignId,rulesVersion:duel.rulesVersion,expectedRevision:duel.revision,intent:'gm-register',inputs:{entities,facts,arcaneLaws:mage.arcaneLaws,arcaneSpells:mage.arcaneSpells}},'gm');assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));duel=reg.state;
  duel.actors.rival={...structuredClone(mage.actors.a),controller:'world',location:'grove',attribute:100,proficiency:0,combatCoordinates:{location:'grove',x:1,y:0},agency:{...agency([]),personality:{ambition:100,diligence:80,caution:0,compassion:10,sociability:10},routine:{interval:1,nextAt:0},combatTactics:true}};
  duel.arcane={rival:structuredClone(mage.arcane.a)};
  for(const id of [a,'rival']){const h=duel.actors[id].living.health;h.hp=h.maxHp;if(Number.isSafeInteger(h.maxStamina))h.stamina=h.maxStamina;}
  duel.targets.probe={location:'grove',progress:0,context:{...context(a,'Observed opponent'),seconds:1},combat:{kind:'strike',opponent:'rival',damage:1,damageKind:'kinetic',repeatable:true}};
  const observed=resolve(duel,req(duel,a,'attempt','probe'),'player');assert.equal(observed.result.status,'committed',JSON.stringify(observed.result));duel=observed.state;
  duel.targets.projectedAttack={location:'grove',progress:0,context:context(a,'Deliver the authorized wind spirit contact'),covenantUse:{law:'cv',pact:'pact2',mode:'projection'},combat:{kind:'strike',opponent:'rival',damage:1,damageKind:'spiritual',scaling:'native'}};
  duel.targets.projectedGrant=auth('projectedAttack','project-spirit','hill');duel.targets.projectedGrant.covenant.dc=1;
  duel.targets.reciprocal={location:'grove',progress:0,context:{...context('rival','Return a prepared spell'),cost:0,requiresKnowledge:['fact-manual']},arcaneUse:{spell:'spell-6',application:'heat'},combat:{kind:'strike',opponent:a,damage:1,damageKind:'magical',scaling:'native',repeatable:true}};
  duel.actors.rival.agency.goals=[{id:'reciprocal',targetId:'reciprocal',intent:'attempt',motive:'survival',priority:100,repeat:true,done:false}];
  assert.equal(getPlan(duel,duel.targets.projectedAttack,a,'projectedAttack').reason,'covenant-capability');
  duel=actIn(duel,b,'cultivate-covenant','projectedGrant','spirit-owner');
  const native=getPlan(duel,duel.targets.projectedAttack,a,'projectedAttack');assert.equal(native.reason,undefined,JSON.stringify(native));assert.ok(!native.proof);
  const request=req(duel,a,'attempt','projectedAttack'),out=resolveEncounter(duel,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.combat.exchange?.simultaneous,true,JSON.stringify(out.result));
  assert.equal(out.state.time,duel.time+4);assert.equal(out.state.revision,duel.revision+2);assert.equal(m(out.state).cru,m(duel).cru-native.cru);assert.equal(m(out.state).strain,m(duel).strain+native.strain);
  assert.equal(out.state.covenantPacts.pact2.state.permission,undefined);assert.deepEqual(m(out.state,b),m(duel,b));assert.equal(out.state.actors[b].location,'hill');assert.deepEqual(m(out.state).proofs,m(duel).proofs);
  assert.equal(out.state.actors.rival.living.health.hp,duel.actors.rival.living.health.hp-out.result.combat.damage);assert.equal(out.state.actors.a.living.health.hp,duel.actors.a.living.health.hp-out.result.combat.exchange.reaction.damage);
  const replay=resolveEncounter(out.state,request,'player');assert.deepEqual(replay.state,out.state);assert.deepEqual(replay.result,out.result);validate(out.state);
  console.log('Earned Covenant projection versus Circle VII '+JSON.stringify({output:out.result.combat.offense.potentialDamage,damage:out.result.combat.damage,replyDamage:out.result.combat.exchange.reaction.damage,cru:native.cru,strain:native.strain,elapsed:4,opening:{covenant:duel.actors.a.living.health.hp,arcane:duel.actors.rival.living.health.hp}}));
  // Compare the renewal interval, rather than treating the first burst
  // as a freely repeatable action. The opposed mage has its own turn.
  let sustained=out.state;const start=sustained.time,records=[];
  sustained.targets.followup={...structuredClone(duel.targets.projectedAttack),progress:0};
  sustained.targets.freshGrant=auth('followup','project-spirit','hill');sustained.targets.freshGrant.covenant.dc=1;
  assert.equal(getPlan(sustained,sustained.targets.followup,a,'followup').reason,'covenant-capability');
  const beforeGrant=structuredClone(sustained),fresh=getPlan(sustained,sustained.targets.freshGrant,b,'freshGrant');assert.equal(fresh.reason,undefined,JSON.stringify(fresh));
  sustained=actIn(sustained,b,'cultivate-covenant','freshGrant','spirit-owner');
  assert.equal(m(sustained,b).cru,m(beforeGrant,b).cru-fresh.cru);assert.equal(m(sustained,b).strain,m(beforeGrant,b).strain+fresh.strain);
  assert.equal(sustained.time,beforeGrant.time+fresh.action.seconds);
  assert.equal(sustained.actors.a.living.health.hp,beforeGrant.actors.a.living.health.hp);
  // Give the mage an independently selected action during the renewal
  // sequence. Record its real choice and outcome rather than force a hit.
  const npcRequest=req(sustained,'rival','npc-turn','rival'),reply=resolve(sustained,npcRequest,'world');
  assert.equal(reply.result.status,'committed',JSON.stringify(reply.result));assert.ok(reply.result.npcAction,JSON.stringify(reply.result));validate(reply.state);
  records.push({action:reply.result.npcAction.targetId,damage:reply.result.combat?.damage??0,elapsed:reply.state.time-sustained.time});sustained=reply.state;
  if(sustained.actors.a.living.health.hp>0&&sustained.actors.rival.living.health.hp>0){
   const next=getPlan(sustained,sustained.targets.followup,a,'followup');
   if(!next.reason){
    const follow=req(sustained,a,'attempt','followup'),second=resolveEncounter(sustained,follow,'player');assert.equal(second.result.status,'committed',JSON.stringify(second.result));validate(second.state);
    assert.equal(second.state.covenantPacts.pact2.state.permission,undefined);assert.equal(m(second.state).cru,m(sustained).cru-next.cru);
    records.push({action:'followup',damage:second.result.combat.damage,reply:second.result.combat.exchange?.reaction?.damage??0,elapsed:second.state.time-sustained.time});sustained=second.state;
   }else records.push({action:'followup',blocked:next.reason});
  }
  console.log('Covenant renewal cycle '+JSON.stringify({records,elapsed:sustained.time-start,remaining:{covenant:sustained.actors.a.living.health.hp,arcane:sustained.actors.rival.living.health.hp},spiritCRU:m(sustained,b).cru,practitionerCRU:m(sustained).cru}));
 }
 const formation=step(a,'npc-turn',a);assert.equal(formation.npcAction.targetId,'guardian');assert.equal(formation.covenant.guardian.name,'Living veil');assert.equal(s.covenantPacts.pact2.state.permission,undefined);assert.equal(s.targets.guardian.context.uses,1);
 const hit=step('attacker','attempt','strike','attacker');assert.equal(hit.combat.covenantProtection.guardian,true);assert.equal(s.covenantPacts.pact2.state.guardian.remaining,0);
 assert.equal(s.targets.guardian.context.uses,1);assert.equal(s.covenantPacts.pact2.state.permission,undefined);
});
