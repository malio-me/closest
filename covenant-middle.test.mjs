import {test} from 'node:test';
import {covenantMethodProven} from './covenant-middle.mjs';
import assert from 'node:assert/strict';
import {candidateCovenantLaw,covenantGrades,nexusCounts,registerCovenant,validateCovenant,validateCovenantTarget,prepareCovenant,applyCovenant,covenantView} from './covenant.mjs';
const a='a',b='spirit';
function setup(){
 const actor=(knowledge)=>({location:'grove',mana:100000,knowledge,living:{health:{hp:100,maxHp:100,injuries:[]}}});
 const s={time:0,rng:1234,actors:{a:actor(['fact-pact','fact-pact2']),spirit:actor(['fact-spirit','fact-song','fact-private','fact-pact','fact-pact2'])},targets:{},world:{entities:{spirit:{kind:'spirit',links:[{kind:'actor',id:b}]},pact:{kind:'covenant'},pact2:{kind:'covenant'}},facts:{'fact-spirit':{entityId:'spirit',kind:'fact'},'fact-song':{entityId:'spirit',kind:'fact'},'fact-private':{entityId:'spirit',kind:'fact'},'fact-pact':{entityId:'pact',kind:'fact'},'fact-pact2':{entityId:'pact2',kind:'fact'}}}};
 s.actors.spirit.agency={shareable:['fact-song','fact-spirit']};
 const pact={law:'cv',initiator:a,spirit:b,fact:'fact-pact',duration:3600,terms:{initiator:3,spirit:4}};
 registerCovenant(s,{covenantLaws:{cv:withIntermediateCovenant(candidateCovenantLaw())},covenantEnroll:{a:{law:'cv',talent:{group:'cv',disciplines:['covenant'],profile:'F'}},spirit:{law:'cv',talent:{group:'spiritual',disciplines:['covenant'],profile:'F'}}},spirits:{spirit:{fact:'fact-spirit',axis:1,nature:'wind'}},covenantPacts:{pact,pact2:{...pact,fact:'fact-pact2'}}});validateCovenant(s);return s;
}
const t=(kind,extra={})=>({location:'grove',progress:0,covenant:{law:'cv',kind,seconds:8,dc:1,...extra}});
const p=(kind,subject='pact')=>t(kind,{subject});
const use={location:'grove',progress:0,context:{actorId:a,seconds:4,cost:2,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},covenantUse:{law:'cv',pact:'pact'}};
const m=(s,x=a)=>s.covenant[x],v=(s,x=a)=>covenantView(s,x).covenant,plan=(s,x,who=a)=>prepareCovenant(s,{actorId:who},x);
function act(s,x,who=a,success=true){validateCovenantTarget(s,x);const q={actorId:who,targetId:Object.keys(s.targets).find(k=>s.targets[k]===x)},p=prepareCovenant(s,q,x);assert.equal(p.reason,undefined,JSON.stringify({target:x,who,p}));assert.ok(s.actors[who].mana>=p.action.cost);s.actors[who].mana-=p.action.cost;s.time+=p.action.seconds;const r=applyCovenant(s,q,p,success);if(success&&p.travel)s.actors[who].location=p.travel.to;validateCovenant(s);return r;}
function refill(s,who=a){while(m(s,who).strain)act(s,t('regulate',{amount:Math.min(4,Math.ceil(m(s,who).strain/3))}),who);while(m(s,who).cru<v(s,who).resonance.capacity)act(s,t('resonate',{amount:4}),who);while(m(s,who).strain)act(s,t('regulate',{amount:Math.min(4,Math.ceil(m(s,who).strain/3))}),who);}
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
function readyVI(s){harmonyReady(s);for(let j=1;j<=36;j++){openOnce(s,'channel-'+j);openOnce(s,'node-'+j);openOnce(s,'link-'+j);}for(let j=9;j<=12;j++)openOnce(s,'facet-'+j);
 refill(s);refill(s,b);act(s,p('offer-pact','pact2'));act(s,p('accept-pact','pact2'),b);act(s,p('seal-pact','pact2'));act(s,p('contribute-resonance','pact2'),b);act(s,p('contribute-resonance','pact2'));act(s,use2);for(let j=2;j<=5;j++)openOnce(s,'chamber-'+j);learn(s,'specificity');refill(s);refill(s,b);return s;}
function readyVII(s){readyVI(s);act(s,amend('propose-amendment'));act(s,amend('accept-amendment'),b);act(s,amend('seal-amendment'));learn(s,'coordination');refill(s);refill(s,b);return s;}
function readyVIII(s){readyVII(s);act(s,auth(),b);act(s,s.targets.cooperative);learn(s,'projection');refill(s);refill(s,b);s.actors.spirit.location='hill';return s;}
function readyIX(s){readyVIII(s);act(s,auth('projection','project-spirit','hill'),b);act(s,s.targets.projection);learn(s,'embodiment');refill(s);s.actors.spirit.location='grove';refill(s,b);s.actors.spirit.location='hill';s.actors.spirit.knowledge.push('fact-route');return s;}
function getPlan(s,target,who=a,key){return prepareCovenant(s,{actorId:who,targetId:key},target);}
const embody={...t('embody-spirit',{subject:'pact2',route:'route'}),location:'hill'};
test('intermediate is opt-in; unchanged early laws do not permit new actions',()=>{const s=ext();assert.equal(v(s).grade.implementedThrough,9);assert.throws(()=>withIntermediateCovenant(s.covenantLaws.cv),/builder/);s.covenantLaws.cv=candidateCovenantLaw();assert.throws(()=>validateCovenantTarget(s,amend('propose-amendment')),/intermediate Covenant target/);});
test('amendment demands reciprocal acceptance and costs paid sealing; failed seal leaves duration intact',()=>{const s=readyVI(ext()),c=s.covenantPacts.pact2.state,until=c.until;assert.equal(plan(s,amend('seal-amendment')).reason,'covenant-capability');act(s,amend('propose-amendment'));assert.equal(plan(s,amend('accept-amendment')).reason,'covenant-capability');act(s,amend('accept-amendment'),b);assert.equal(c.until,until);const before=m(s).cru;act(s,amend('seal-amendment'),a,false);assert.equal(m(s).cru,before-10);assert.equal(c.until,until);assert.equal(v(s).grade.number,5);refill(s);act(s,amend('seal-amendment'));assert.equal(v(s).grade.number,6);assert.equal(c.until,until+120);assert.equal(v(s).capacity,2);assert.equal(plan(s,amend('propose-amendment')).reason,'covenant-capability');});
test('either participant can reject a proposed amendment, and overdue agreements cannot be extended',()=>{const s=readyVI(ext());act(s,amend('propose-amendment'),b);act(s,amend('accept-amendment'));act(s,amend('reject-amendment'),b);assert.equal(s.covenantPacts.pact2.state.amendment,undefined);act(s,amend('propose-amendment'));act(s,amend('accept-amendment'),b);s.time=s.covenantPacts.pact2.state.until;assert.equal(plan(s,amend('seal-amendment')).reason,'covenant-capability');act(s,amend('settle-pact'));assert.equal(s.covenantPacts.pact2.state.amendment,undefined);});
test('secondary connection requires independent spirit permission and allows a second active pact',()=>{const s=readyVII(ext());s.actors.fire={location:'grove',mana:1000,knowledge:['fact-fire','fact-pact3'],living:{health:{hp:100,maxHp:100,injuries:[]}}};s.world.entities.fire={kind:'spirit',links:[{kind:'actor',id:'fire'}]};s.world.entities.pact3={kind:'covenant'};s.world.facts['fact-fire']={entityId:'fire',kind:'fact'};s.world.facts['fact-pact3']={entityId:'pact3',kind:'fact'};s.actors.a.knowledge.push('fact-fire','fact-pact3');
 registerCovenant(s,{covenantEnroll:{fire:{law:'cv',talent:{group:'fire',disciplines:['covenant'],profile:'F'}}},spirits:{fire:{fact:'fact-fire',axis:2,nature:'fire'}},covenantPacts:{pact3:{law:'cv',initiator:a,spirit:'fire',fact:'fact-pact3',duration:240,terms:{initiator:2,spirit:2}}}});act(s,p('perceive-spirit','fire'),'fire');assert.equal(plan(s,p('accept-attunement','fire')).reason,'covenant-capability');act(s,p('offer-attunement',a),'fire');act(s,p('accept-attunement','fire'));assert.equal(v(s).additionalAttunement,'fire');act(s,p('offer-pact','pact3'));act(s,p('accept-pact','pact3'),'fire');act(s,p('seal-pact','pact3'));assert.equal(s.covenantPacts.pact3.state.status,'active');assert.equal(s.covenantPacts.pact2.state.status,'fulfilled');});
test('cooperative technique requires separately paid target-specific permission and consumes it on failure',()=>{const s=readyVII(ext()),c=s.covenantPacts.pact2.state;assert.equal(getPlan(s,cooperative,a,'cooperative').reason,'covenant-capability');const before=m(s,b).cru;assert.equal(plan(s,auth()).reason,'covenant-capability');act(s,auth(),b);assert.equal(m(s,b).cru,before-6);assert.equal(getPlan(s,cooperative,a,'other').reason,'covenant-capability');act(s,cooperative,a,false);assert.equal(c.permission,undefined);assert.equal(v(s).grade.number,6);refill(s);refill(s,b);s.targets.cooperative={...cooperative,context:{...cooperative.context,uses:0}};assert.equal(plan(s,auth(),b).reason,'covenant-capability');s.targets.retry={...cooperative,context:{...cooperative.context,uses:1}};act(s,auth('retry'),b);assert.equal(getPlan(s,s.targets.retry,a,'retry').modifier,6);act(s,s.targets.retry);assert.equal(v(s).grade.number,7);assert.equal(c.coordinated,true);});
test('spirit can revoke permission before use; expired and moved-source permissions cannot be used',()=>{const s=readyVII(ext());act(s,auth(),b);act(s,amend('revoke-technique'),b);assert.equal(getPlan(s,cooperative,a,'cooperative').reason,'covenant-capability');refill(s,b);act(s,auth(),b);s.actors.spirit.location='hill';assert.equal(getPlan(s,cooperative,a,'cooperative').reason,'covenant-capability');s.actors.spirit.location='grove';s.time=s.covenantPacts.pact2.state.permission.until;assert.equal(getPlan(s,cooperative,a,'cooperative').reason,'covenant-capability');});
test('projection is spirit-owned remote permission, not movement, copy or automatic disclosure',()=>{const s=readyVIII(ext()),before=s.actors.spirit.knowledge.slice();const mana=s.actors.spirit.mana,cru=m(s,b).cru;assert.equal(getPlan(s,projection,a,'projection').reason,'covenant-capability');act(s,auth('projection','project-spirit','hill'),b);assert.equal(m(s,b).cru,cru-8);assert.equal(s.actors.spirit.mana,mana-4);act(s,projection);assert.equal(v(s).grade.number,8);assert.equal(s.actors.spirit.location,'hill');assert.deepEqual(s.actors.spirit.knowledge,before);assert.equal(Object.keys(s.actors).length,2);});
test('embodiment requires actual voluntary travel, route knowledge and physical capability; failure does not move',()=>{const s=readyIX(ext());assert.equal(plan(s,{...embody,location:'grove'}).reason,'covenant-capability');s.actors.spirit.knowledge=s.actors.spirit.knowledge.filter(x=>x!=='fact-route');assert.equal(plan(s,embody,b).reason,'covenant-capability');s.actors.spirit.knowledge.push('fact-route');s.actors.spirit.living.health.injuries.push({id:'leg',blocks:['walk']});assert.equal(plan(s,embody,b).reason,'covenant-capability');s.actors.spirit.living.health.injuries=[];const before=m(s,b).cru;act(s,embody,b,false);assert.equal(s.actors.spirit.location,'hill');assert.equal(m(s,b).cru,before-12);assert.equal(s.covenantPacts.pact2.state.embodied,undefined);act(s,{...t('resonate',{amount:4}),location:'hill'},b);act(s,embody,b);assert.equal(s.actors.spirit.location,'grove');assert.equal(s.covenantPacts.pact2.state.embodied,true);assert.equal(v(s).grade.number,8);});
test('full nine grades earned in sequence; actual embodiment application needs separate permission',()=>{const s=readyIX(ext());act(s,embody,b);assert.equal(getPlan(s,embodiment,a,'embodiment').reason,'covenant-capability');refill(s,b);act(s,auth('embodiment'),b);act(s,embodiment);assert.equal(v(s).grade.number,9);assert.deepEqual(m(s).proofs,['perception','communion','attunement','binding','harmony','refinement','coordination','projection','embodiment']);assert.equal(v(s,b).grade.number,1);assert.equal(s.actors.spirit.location,'grove');s.covenantPacts.pact2.state.embodimentUsed=false;assert.throws(()=>validateCovenant(s),/invalid Covenant actor/);});
test('termination removes unspent permissions and pending amendments without erasing historical proof',()=>{const s=readyVII(ext());act(s,auth(),b);act(s,amend('withdraw-pact'),b);assert.equal(s.covenantPacts.pact2.state.permission,undefined);assert.equal(v(s).grade.number,6);assert.equal(getPlan(s,cooperative,a,'cooperative').reason,'covenant-capability');});

test('permission issuance rejects exhausted or differently owned contextual attempts',()=>{const s=readyVII(ext());s.targets.cooperative={...cooperative,context:{...cooperative.context,actorId:b}};assert.equal(plan(s,auth(),b).reason,'covenant-capability');s.targets.cooperative={...cooperative,context:{...cooperative.context,uses:0}};assert.equal(plan(s,auth(),b).reason,'covenant-capability');});

test('renewal requires a fresh bilateral proposal, paid acceptance and paid sealing without erasing history',()=>{
 const s=readyVII(ext()),c=s.covenantPacts.pact2.state,until=c.until,proofs=[...m(s).proofs];s.time=Math.max(s.time,until-900);
 const renew=k=>amend(k+'-renewal');
 assert.equal(plan(s,renew('seal')).reason,'covenant-capability');
 act(s,renew('propose'));assert.equal(plan(s,renew('accept')).reason,'covenant-capability');
 assert.equal(plan(s,renew('seal')).reason,'covenant-capability');
 act(s,renew('reject'),b);assert.equal(c.renewal,undefined);assert.equal(c.until,until);
 act(s,renew('propose'));const before=m(s,b).cru;act(s,renew('accept'),b);assert.equal(m(s,b).cru,before-4);
 act(s,renew('seal'),a,false);assert.equal(c.until,until);assert.ok(c.renewal.accepted);
 const r=act(s,renew('seal'));assert.equal(r.renewedUntil,c.until);assert.ok(c.until>until);assert.deepEqual(m(s).proofs,proofs);assert.equal(c.renewal,undefined);
 act(s,renew('propose'));act(s,amend('withdraw-pact'),b);assert.equal(c.renewal,undefined);assert.equal(plan(s,renew('seal')).reason,'covenant-capability');
});
test('expired renewal permission cannot extend a pact',()=>{
 const s=readyVII(ext()),c=s.covenantPacts.pact2.state,until=c.until;act(s,amend('propose-renewal'));act(s,amend('accept-renewal'),b);s.time=c.renewal.until+1;
 assert.equal(plan(s,amend('seal-renewal')).reason,'covenant-capability');assert.equal(c.until,until);validateCovenant(s);
});


import {validateCombat,prepareCombat,incomingCombat} from './combat.mjs';
import {applyPhysical} from './physical-health.mjs';
test('earned Covenant embodiment enhances one consented physical contact and consumes its permission',()=>{
 const s=readyIX(ext());act(s,embody,b);refill(s,b);act(s,auth('embodiment'),b);act(s,embodiment);refill(s);refill(s,b);
 s.embodiedAscension=true;s.revision=0;Object.assign(s.actors.a.living.health,{stamina:100,maxStamina:100});s.actors.a.attribute=80;s.actors.foe={location:'grove',attribute:10,proficiency:0,living:{health:{hp:100,maxHp:100,injuries:[]}}};
 const target={...structuredClone(embodiment),combat:{kind:'strike',opponent:'foe',damage:10,damageKind:'kinetic',reinforcement:true,repeatable:true}};s.targets.union=target;
 const req={actorId:a,targetId:'union',intent:'attempt'};
 validateCombat(s);assert.equal(getPlan(s,target,a,'union').reason,'covenant-capability');act(s,auth('union'),b);
 const native=getPlan(s,target,a,'union'),p=prepareCombat(s,req,target,4,{covenant:native});assert.equal(p.reason,undefined);assert.equal(p.reinforcement.system,'covenant');assert.ok(p.reinforcement.addedForce>0);
 const prior=m(s).cru,peer=m(s,b).cru;act(s,target);const damage=applyPhysical(s.actors.foe,incomingCombat(s,p,true),true);assert.ok(damage.hpDelta<0);assert.equal(m(s).cru,prior-native.cru);assert.equal(m(s,b).cru,peer);assert.equal(s.covenantPacts.pact2.state.permission,undefined);assert.equal(getPlan(s,target,a,'union').reason,'covenant-capability');validateCovenant(s);
});

test('earned cooperative invention requires independent paid permission for each exact concentrated use',()=>{
 const s=readyVII(ext());act(s,auth(),b);act(s,s.targets.cooperative);assert.equal(v(s).grade.number,7);refill(s);refill(s,b);
 const id='original-covenant-'+'a'.repeat(32),manual='fact-'+id,proof=manual+'-proven',first=id+'-prove';
 s.world.entities[id]={kind:'manual'};s.world.facts[manual]={entityId:id,kind:'fact'};s.world.facts[proof]={entityId:id,kind:'fact'};
 const base={...structuredClone(cooperative),covenantUse:{...cooperative.covenantUse,method:id,focus:2}};
 s.targets[first]={...base,context:{...base.context,requiresKnowledge:[manual],successFacts:[proof]}};
 s.targets.reuse={...structuredClone(base),context:{...base.context,requiresKnowledge:[manual,proof],successFacts:[]}};
 validateCovenantTarget(s,s.targets[first]);validateCovenantTarget(s,s.targets.reuse);
 assert.equal(getPlan(s,s.targets[first],a,first).reason,'covenant-capability');assert.equal(plan(s,auth(first),b).reason,'covenant-capability');
 // The ordinary drafting owner learns the manual; a draft is not proof.
 s.actors.a.knowledge.push(manual);assert.equal(covenantMethodProven(s,a,id),false);assert.equal(plan(s,auth('reuse'),b).reason,'covenant-capability');
 const spirit=m(s,b).cru,own=m(s).cru;act(s,auth(first),b);assert.equal(m(s,b).cru,spirit-8);assert.equal(getPlan(s,s.targets.reuse,a,'reuse').reason,'covenant-capability');assert.equal(getPlan(s,s.targets[first],a,first).modifier,10);
 act(s,s.targets[first],a,false);assert.equal(m(s).cru,own-14);assert.equal(s.covenantPacts.pact2.state.permission,undefined);assert.equal(plan(s,auth('reuse'),b).reason,'covenant-capability');
 refill(s);refill(s,b);act(s,auth(first),b);act(s,s.targets[first]);
 // The existing ordinary context resolver records success/progress and
 // grants its declared discovery fact after the native transaction.
 s.targets[first].progress=1;s.targets[first].context.uses=0;s.actors.a.knowledge.push(proof);assert.equal(covenantMethodProven(s,a,id),true);s.actors.spirit.knowledge.push(manual);assert.equal(covenantMethodProven(s,b,id),false);refill(s);refill(s,b);
 assert.equal(getPlan(s,s.targets.reuse,a,'reuse').reason,'covenant-capability');act(s,auth('reuse'),b);act(s,amend('revoke-technique'),b);assert.equal(getPlan(s,s.targets.reuse,a,'reuse').reason,'covenant-capability');refill(s,b);act(s,auth('reuse'),b);assert.equal(getPlan(s,s.targets.reuse,a,'reuse').modifier,10);act(s,s.targets.reuse);
 // A new application uses the original finite opportunity, even when it
 // is exercised by the newly concentrated method.
 refill(s);refill(s,b);
 s.targets.source={...structuredClone(cooperative),context:{...cooperative.context,successFacts:['fact-private']}};
 const alias='cooperative-use-test';
 s.targets[alias]={...structuredClone(s.targets.source),context:{...s.targets.source.context,requiresKnowledge:[manual,proof]},covenantUse:{...s.targets.source.covenantUse,method:id,focus:2,source:'source'}};
 s.targets[alias+'-prepare']={location:'grove',progress:0};
 validateCovenantTarget(s,s.targets[alias]);assert.equal(plan(s,auth(alias),b).reason,'covenant-capability');
 s.targets[alias+'-prepare'].progress=1;act(s,auth(alias),b);assert.equal(getPlan(s,s.targets[alias],a,alias).reason,undefined);
 const q={actorId:a,targetId:alias,intent:'attempt'},context=prepareContext(s.actors.a,s.targets[alias],q,s);
 act(s,s.targets[alias]);applyContext(s,q,context,true);assert.equal(s.targets.source.context.uses,0);assert.equal(s.targets.source.progress,1);assert.equal(s.targets[alias].context.uses,0);assert.ok(s.actors.a.knowledge.includes('fact-private'));assert.equal(plan(s,auth(alias),b).reason,'covenant-capability');
 const forged=structuredClone(s.targets.reuse);forged.covenantUse.focus=3;assert.throws(()=>validateCovenantTarget(s,forged),/Covenant use/);validateCovenant(s);
});

import {applyContext,prepareContext} from './world-registry.mjs';

import {fixture,resolve,resolveEncounter,validate,inspectCovenantMethod,inspectFormulaShare,inspectFormulaOffers,inspectCombatComposition} from './engine.mjs';

// The existing native test helpers earn the two practitioners' anatomy and
// pacts separately. The integration starts before coordination and uses
// ordinary engine actions for all cooperative uses, teaching and adaptation.
test('two independent Covenant practitioners transmit a demonstrated method and earn a separate adapted proof',()=>{
 const first=readyVII(ext()),second=readyVII(ext());
 const s={...fixture('cooperative-transmission'),...first,history:{},revision:0};
 s.targets={};s.world={gm:'gm',entities:{},facts:{}};
 s.actors={};s.covenant={};s.spirits={};s.covenantPacts={};
 const install=(native,prefix,controller,spiritController)=>{
  const ids=Object.fromEntries([...Object.keys(native.actors),...Object.keys(native.covenantPacts),...Object.keys(native.world.facts)].map(k=>[k,prefix?(k.startsWith('fact-')?'fact-'+prefix+k.slice(5):prefix+k):k]));
  const map=k=>ids[k]??k;
  const values=x=>typeof x==='string'?map(x):Array.isArray(x)?x.map(values):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,v])=>[k,values(v)])):x;
  for(const [id,actor] of Object.entries(native.actors)){
   const who=map(id),copy=values(actor);delete copy.agency;
   s.actors[who]={...copy,controller:id===a?controller:spiritController,attribute:100,proficiency:2,living:{name:who,origin:'mortal',...copy.living}};
  }
  for(const key of ['covenant','spirits','covenantPacts'])for(const [id,v] of Object.entries(native[key]))s[key][map(id)]=values(v);
  for(const [id,v] of Object.entries(native.world.entities))s.world.entities[map(id)]={...values(v),kind:v.kind,name:map(id),summary:'Local known participant or agreement',links:values(v.links??[]),revision:0};
  for(const [id,v] of Object.entries(native.world.facts))s.world.facts[map(id)]={...values(v),text:map(id),discovery:'narrative',revision:0};
  const target=values(cooperative);target.context.description='Demonstrate ordinary cooperative resonance';s.targets[prefix+'cooperative']=target;
  s.targets[prefix+'authorize']={...values(auth()),covenant:{...values(auth().covenant),target:prefix+'cooperative'}};
 };
 install(first,'','player','spirit-player');install(second,'other-','learner','other-spirit-player');
 // Both separately earned fixtures reach the same chronological point.
 assert.equal(first.time,second.time);
 s.world.entities['other-a']={kind:'person',name:'Other practitioner',summary:'Known local practitioner',links:[{kind:'actor',id:'other-a'}],revision:0};
 s.world.facts['fact-other-person']={entityId:'other-a',text:'The other practitioner is here.',kind:'fact',discovery:'narrative',revision:0};
 s.actors.a.knowledge.push('fact-other-person');
 for(const n of [1,2,3,4]){
  s.targets['regulate-'+n]=t('regulate',{amount:n});
  s.targets['resonate-'+n]=t('resonate',{amount:n});
 }
 validate(s);let state=s;
 const run=(who,targetId,intent='attempt',inputs,ok=true)=>{
  const req={requestId:'integration-'+state.revision,campaignId:state.campaignId,rulesVersion:state.rulesVersion,expectedRevision:state.revision,actorId:who,targetId,intent,...(inputs?{inputs}:{})};
  const out=resolve(state,req,state.actors[who].controller);
  if(!ok){assert.equal(out.result.status,'rejected',JSON.stringify(out.result));assert.equal(out.state,state);return out.result;}
  assert.equal(out.result.status,'committed',JSON.stringify({who,targetId,result:out.result}));assert.equal(out.result.success,true,JSON.stringify(out.result));state=out.state;validate(state);
  assert.deepEqual(resolve(state,req,state.actors[who].controller),out);return out.result;
 };
 const recover=who=>{
  while(state.covenant[who].strain)run(who,'regulate-'+Math.min(4,Math.ceil(state.covenant[who].strain/3)),'cultivate-covenant');
  while(state.covenant[who].cru<covenantView(state,who).covenant.resonance.capacity)run(who,'resonate-4','cultivate-covenant');
  while(state.covenant[who].strain)run(who,'regulate-'+Math.min(4,Math.ceil(state.covenant[who].strain/3)),'cultivate-covenant');
 };
 for(const prefix of ['','other-']){
  run(prefix+'spirit',prefix+'authorize','cultivate-covenant');run(prefix+'a',prefix+'cooperative');recover(prefix+'a');recover(prefix+'spirit');
 }
 // Paid cooperative crafting reuses the same spirit permission owner.
 {
  let n=structuredClone(state);n.economy={balances:{a:0},professions:{smith:{skills:['forging'],qualifications:[],levels:[{cp:0,title:'Smith'}]}}};n.actors.a.career={smith:{cp:0,skills:['forging'],qualifications:[],reputation:0,mastery:{forging:70}}};
  const request=(who,id,intent)=>({requestId:'forge-'+n.revision,campaignId:n.campaignId,rulesVersion:n.rulesVersion,expectedRevision:n.revision,actorId:who,targetId:id,intent});
  const reg=resolve(n,{requestId:'forge-definition',campaignId:n.campaignId,rulesVersion:n.rulesVersion,expectedRevision:n.revision,intent:'gm-register',inputs:{entities:{forgeSource:{kind:'site',name:'Forge stock',summary:'Finite local ore',links:[]}},items:{ore:{name:'Ore',kind:'material',material:{grade:4,rarity:'uncommon',purity:90,condition:100,origin:'Local ore',form:'refined',properties:{hardness:90},traits:[]}},blade:{name:'Worked blade',kind:'weapon'},scrap:{name:'Scrap',kind:'material'}},stocks:{a:{},forgeSource:{ore:2}},recipes:{nativeForge:{inputs:{ore:1},outputs:{blade:1},tools:{},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:40,properties:{hardness:['ore']},native:[{system:'covenant',subject:'pact2',minimum:7,application:'cooperative'}]}}},targets:{gatherOre:{location:'grove',progress:0,goods:{kind:'gather',item:'ore',vendor:'forgeSource',quantity:2,price:0,cost:0,seconds:1,dc:0,uses:1}},forgeNative:{location:'grove',progress:0,goods:{kind:'craft',recipe:'nativeForge',cost:2,seconds:5,dc:1,uses:1}},forgeOther:{location:'grove',progress:0,goods:{kind:'craft',recipe:'nativeForge',cost:2,seconds:5,dc:1,uses:1}},forgeGrant:{...structuredClone(n.targets.authorize),progress:0,covenant:{...n.targets.authorize.covenant,target:'forgeNative'}}}}},'gm');
  assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));n=reg.state;
  const gathered=resolve(n,request('a','gatherOre','gather'),'player');assert.equal(gathered.result.status,'committed',JSON.stringify(gathered.result));n=gathered.state;
  const blocked=resolve(n,request('a','forgeNative','craft'),'player');assert.equal(blocked.result.reason,'covenant-capability');assert.equal(blocked.state,n);
  const spirit=n.covenant.spirit.cru,grant=resolve(n,request('spirit','forgeGrant','cultivate-covenant'),n.actors.spirit.controller);assert.equal(grant.result.status,'committed',JSON.stringify(grant.result));assert.equal(grant.result.success,true);assert.equal(grant.state.covenant.spirit.cru,spirit-6);n=grant.state;
  const other=resolve(n,request('a','forgeOther','craft'),'player');assert.equal(other.result.reason,'covenant-capability');assert.equal(other.state,n);
  const depleted=structuredClone(n);depleted.covenant.a.cru=0;const denied=resolve(depleted,request('a','forgeNative','craft'),'player');assert.equal(denied.result.reason,'covenant-resonance');assert.equal(denied.state,depleted);
  const q=request('a','forgeNative','craft'),out=resolve(n,q,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(out.result.manaDelta,-2);assert.equal(out.state.goods.stocks.a.ore,1);assert.equal(out.state.covenant.a.cru,n.covenant.a.cru-10);assert.deepEqual(out.state.covenant.a.proofs,n.covenant.a.proofs);assert.deepEqual(out.state.covenant.spirit,n.covenant.spirit);assert.equal(out.state.covenantPacts.pact2.state.permission,undefined);
  const made=out.result.inventory.creation;assert.deepEqual(made.nativeWork,{receipt:q.requestId,application:'cooperative',pact:'pact2',cru:10});validate(out.state);assert.deepEqual(resolve(out.state,q,'player'),out);const forged=structuredClone(out.state);forged.goods.items[made.item].creationRecord.nativeWork.cru++;assert.throws(()=>validate(forged),/crafted item provenance/);
 }
 // A cooperative material experiment requires a new exact authorization,
 // and consumes the research sample only when the actual attempt executes.
 {
  let n=structuredClone(state);
  const source=n.targets.cooperative,experiment={...structuredClone(source),progress:0,context:{...source.context,description:'Examine a mineral through cooperative resonance',dc:1,uses:1,requiresKnowledge:['fact-other-person'],successFacts:['fact-resonance-assay'],research:{tools:{},samples:{mineral:1}}}};
  const request=(who,id,intent='attempt')=>({requestId:'research-'+n.revision,campaignId:n.campaignId,rulesVersion:n.rulesVersion,expectedRevision:n.revision,actorId:who,targetId:id,intent});
  const reg=resolve(n,{requestId:'cooperative-lab-'+n.revision,campaignId:n.campaignId,rulesVersion:n.rulesVersion,expectedRevision:n.revision,intent:'gm-register',inputs:{entities:{lab:{kind:'site',name:'Resonance laboratory',summary:'Local mineral samples',links:[]}},facts:{'fact-resonance-assay':{entityId:'lab',kind:'fact',text:'The mineral responds to cooperative resonance.',discovery:'resolved'}},items:{mineral:{name:'Resonance mineral',kind:'material'}},stocks:{a:{},lab:{mineral:2}},targets:{assay:experiment,assayGrant:{...structuredClone(n.targets.authorize),progress:0,covenant:{...n.targets.authorize.covenant,target:'assay'}},collectMineral:{location:'grove',progress:0,goods:{kind:'gather',item:'mineral',vendor:'lab',quantity:2,price:0,cost:0,seconds:1,dc:0,uses:1}}}}},'gm');
  assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));n=reg.state;
  const gathered=resolve(n,request('a','collectMineral','gather'),'player');assert.equal(gathered.result.status,'committed',JSON.stringify(gathered.result));n=gathered.state;
  const blocked=resolve(n,request('a','assay'),'player');assert.equal(blocked.result.reason,'covenant-capability');assert.equal(blocked.state,n);
  const beforeSpirit=n.covenant.spirit.cru,grant=resolve(n,request('spirit','assayGrant','cultivate-covenant'),n.actors.spirit.controller);assert.equal(grant.result.status,'committed',JSON.stringify(grant.result));assert.equal(grant.result.success,true);assert.equal(grant.state.covenant.spirit.cru,beforeSpirit-6);n=grant.state;assert.equal(n.covenantPacts.pact2.state.permission.target,'assay');assert.equal(n.goods.stocks.a.mineral,2);
  const before=n.covenant.a.cru,req=request('a','assay'),out=resolve(n,req,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(out.state.covenant.a.cru,before-10);assert.equal(out.state.goods.stocks.a.mineral,1);assert.ok(out.state.actors.a.knowledge.includes('fact-resonance-assay'));assert.equal(out.state.covenantPacts.pact2.state.permission,undefined);assert.deepEqual(out.state.covenant.spirit,n.covenant.spirit);assert.deepEqual(out.state.covenant.a.proofs,n.covenant.a.proofs);validate(out.state);assert.deepEqual(resolve(out.state,req,'player'),out);
 }
 // Draft an exact local combat request without pre-authored combat targets;
 // independent permission must be issued before the proposed application.
 {
  let n=structuredClone(state);n.actors.a.attribute=1000;
  const choice={covenantCombat:{pact:'pact2',mode:'cooperative',opponent:'other-a',tempo:'quick',investment:1}},p=inspectCombatComposition(n,'a','player',choice);assert.equal(p.ready,true,JSON.stringify(p));assert.equal(p.requiresIndependentPermission,true);assert.equal(n.targets[p.applicationId],undefined);
  const rq=(who,id,intent='attempt',inputs)=>({requestId:'direct-covenant-'+n.revision,campaignId:n.campaignId,rulesVersion:n.rulesVersion,expectedRevision:n.revision,actorId:who,targetId:id,intent,...(inputs?{inputs}:{})});
  const draft=rq('a',p.targetId,'attempt',p.inputs),d=resolve(n,draft,'player');assert.equal(d.result.status,'committed',JSON.stringify(d.result));assert.equal(d.result.success,true);assert.deepEqual(resolve(d.state,draft,'player'),d);n=d.state;assert.equal(n.covenantPacts.pact2.state.permission,undefined);assert.equal(resolve(n,rq('a',p.applicationId),'player').result.reason,'covenant-capability');
  const prior=n.covenant.spirit.cru,grant=resolve(n,rq('spirit',p.authorizationId,'cultivate-covenant'),n.actors.spirit.controller);assert.equal(grant.result.status,'committed',JSON.stringify(grant.result));assert.equal(grant.result.success,true);assert.equal(grant.state.covenant.spirit.cru,prior-6);n=grant.state;assert.equal(n.covenantPacts.pact2.state.permission.target,p.applicationId);
  const before=n.covenant.a.cru,req=rq('a',p.applicationId),out=resolve(n,req,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(out.result.combat.opponent,'other-a');assert.equal(out.state.covenant.a.cru,before-10);assert.equal(out.state.covenantPacts.pact2.state.permission,undefined);assert.deepEqual(out.state.covenant.spirit,n.covenant.spirit);assert.deepEqual(out.state.covenant.a.proofs,n.covenant.a.proofs);validate(out.state);assert.deepEqual(resolve(out.state,req,'player'),out);
 }
 // Reuse the separately earned Grade VII trajectories. Consent is
 // issued for each new combat target, not copied from the earlier proof.
 let combat=structuredClone(state);
 const peers=['a','other-a'];
 const request=(n,actorId,targetId,intent='attempt')=>({requestId:'contact-'+n.revision,campaignId:n.campaignId,rulesVersion:n.rulesVersion,expectedRevision:n.revision,actorId,targetId,intent});
 const perform=(actorId,targetId,intent='attempt')=>{
  const out=resolve(combat,request(combat,actorId,targetId,intent),combat.actors[actorId].controller);
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);combat=out.state;validate(combat);
 };
 for(const [i,id] of peers.entries()){
  combat.actors[id].combatCoordinates={location:'grove',x:i,y:0};
  const prefix=i?'other-':'',key=prefix+'strike',source=combat.targets[prefix+'cooperative'];
  combat.targets[key]={...structuredClone(source),context:{...source.context,seconds:4,uses:1},combat:{kind:'strike',opponent:peers[1-i],damage:1,damageKind:'spiritual',scaling:'native',repeatable:true,reach:2}};
  combat.targets[prefix+'grant']={...structuredClone(combat.targets[prefix+'authorize']),covenant:{...combat.targets[prefix+'authorize'].covenant,target:key}};
  perform(prefix+'spirit',prefix+'grant','cultivate-covenant');
 }
 combat.actors['other-a'].controller='world';
 combat.actors['other-a'].agency={personality:{ambition:40,diligence:60,caution:20,compassion:20,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},combatTactics:true};
 combat.targets.probe={location:'grove',progress:0,context:{actorId:'a',description:'Opening contact',dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'other-a',damage:1,damageKind:'kinetic',repeatable:true,reach:2}};
 perform('a','probe');
 combat.actors['other-a'].agency.goals=[{id:'reply',targetId:'other-strike',intent:'attempt',motive:'survival',priority:100,repeat:true,done:false}];
 const plans=peers.map((id,i)=>prepareCovenant(combat,{actorId:id,targetId:i?'other-strike':'strike'},combat.targets[i?'other-strike':'strike']));
 assert.ok(plans.every(p=>!p.reason));validate(combat);
 const contactRequest=request(combat,'a','strike'),contact=resolveEncounter(combat,contactRequest,'player');
 assert.equal(contact.result.status,'committed',JSON.stringify(contact.result));assert.equal(contact.result.combat.exchange?.simultaneous,true,JSON.stringify(contact.result));
 assert.equal(contact.state.time,combat.time+4);assert.equal(contact.state.revision,combat.revision+2);
 for(const [i,id] of peers.entries()){
  assert.equal(contact.state.covenant[id].cru,combat.covenant[id].cru-plans[i].cru);
  assert.equal(contact.state.covenant[id].strain,combat.covenant[id].strain+plans[i].strain);
  assert.deepEqual(contact.state.covenant[id].proofs,combat.covenant[id].proofs);
  assert.equal(contact.state.covenantPacts[(i?'other-':'')+'pact2'].state.permission,undefined);
  assert.deepEqual(contact.state.covenant[(i?'other-':'')+'spirit'],combat.covenant[(i?'other-':'')+'spirit']);
 }
 validate(contact.state);
 assert.deepEqual(resolveEncounter(contact.state,contactRequest,'player'),{state:contact.state,result:contact.result});
 const design={name:'Concentrated harmony',template:'cooperative',focus:2},offer=()=>inspectCovenantMethod(state,'a','player',design);
 const original=offer();assert.ok(original.ready,JSON.stringify(original));
 run('a',original.targetId,original.intent,original.inputs);
 const share=()=>inspectFormulaShare(state,'a','player',{method:original.methodId,recipient:'other-a'});
 assert.equal(share().ready,false);
 run('a',original.prototypeId,'attempt',undefined,false);
 run('spirit',original.authorizationId,'cultivate-covenant');run('a',original.prototypeId);
 assert.equal(covenantMethodProven(state,'a',original.methodId),true);
 const adapted={name:'Independent harmony',template:'other-cooperative',focus:2,source:original.methodId},adapt=()=>inspectCovenantMethod(state,'other-a','learner',adapted);
 assert.equal(adapt().ready,false);
 // Voluntary teaching and independent study use the same scheduler as
 // the subsequent adaptation. Neither action can grant the proof fact.
 let taught=structuredClone(state);
 const teacherAgency={personality:{ambition:20,diligence:60,caution:20,compassion:90,sociability:60},relationships:{'other-a':{trust:80,respect:40,affection:0,fear:0,resentment:0,loyalty:0,dependence:0,compatibility:0}},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}};
 taught.actors.a.controller='world';taught.actors.a.agency=teacherAgency;
 taught.actors['other-a'].controller='world';taught.actors['other-a'].agency={...structuredClone(teacherAgency),personality:{...teacherAgency.personality,ambition:90,diligence:80,compassion:20},relationships:{}};
 const teachTurn=who=>{const q={requestId:'teach-'+taught.revision,campaignId:taught.campaignId,rulesVersion:taught.rulesVersion,expectedRevision:taught.revision,actorId:who,targetId:who,intent:'npc-turn'};const out=resolve(taught,q,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));taught=out.state;validate(taught);return out.result;};
 const offered=teachTurn('a');assert.ok(offered.npcAction.targetId.startsWith('formula-share-'),JSON.stringify(offered));assert.ok(!taught.actors['other-a'].knowledge.includes('fact-'+original.methodId));
 const read=teachTurn('other-a');assert.ok(read.npcAction.targetId.startsWith('formula-read-'),JSON.stringify(read));assert.ok(taught.actors['other-a'].knowledge.includes('fact-'+original.methodId));assert.equal(covenantMethodProven(taught,'other-a',original.methodId),false);
 const teaching=share();assert.ok(teaching.ready);run('a',teaching.targetId,teaching.intent,teaching.inputs);
 const manual='fact-'+original.methodId,proof=manual+'-proven';
 assert.ok(!state.actors['other-a'].knowledge.includes(manual));
 const options=inspectFormulaOffers(state,'other-a','learner');assert.equal(options.length,1);run('other-a',options[0].targetId);
 assert.ok(state.actors['other-a'].knowledge.includes(manual));assert.ok(!state.actors['other-a'].knowledge.includes(proof));
 assert.equal(covenantMethodProven(state,'other-a',original.methodId),false);
 // On a disposable branch of the same earned state, let an independent
 // practitioner choose the adaptation and a separately motivated spirit
 // choose whether to issue its exact grant. The ordinary scheduler owns
 // both choices; the human-controlled trajectory below is unchanged.
 let autonomous=structuredClone(state);
 const agency=(ambition,diligence,goals=[])=>({personality:{ambition,diligence,caution:20,compassion:20,sociability:20},relationships:{},goals,memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}});
 autonomous.actors['other-a'].controller='world';autonomous.actors['other-a'].agency=agency(90,80);
 autonomous.actors['other-spirit'].controller='world';autonomous.actors['other-spirit'].agency=agency(20,60,[{id:'consider-consent',intent:'cultivate-covenant',targetId:'other-authorize',motive:'aid',priority:100,repeat:true,done:false}]);
 const turn=who=>{
  const q={requestId:'autonomous-'+autonomous.revision,campaignId:autonomous.campaignId,rulesVersion:autonomous.rulesVersion,expectedRevision:autonomous.revision,actorId:who,targetId:who,intent:'npc-turn'};
  const out=resolve(autonomous,q,'world');assert.equal(out.result.status,'committed',JSON.stringify({who,result:out.result}));assert.equal(out.result.success,true,JSON.stringify(out.result));autonomous=out.state;validate(autonomous);assert.deepEqual(resolve(autonomous,q,'world'),out);return out.result;
 };
 const draft=turn('other-a');assert.ok(draft.npcAction.targetId.endsWith('-draft'),JSON.stringify(draft));
 const child=draft.npcAction.targetId.slice(0,-6),childProof=child+'-prove';
 assert.ok(autonomous.world.entities[child].links.some(x=>x.kind==='entity'&&x.id===original.methodId));
 assert.equal(covenantMethodProven(autonomous,'other-a',child),false);assert.equal(autonomous.covenantPacts['other-pact2'].state.permission,undefined);
 const grant=turn('other-spirit');assert.equal(grant.npcAction.targetId,childProof+'-authorize');
 assert.equal(autonomous.covenantPacts['other-pact2'].state.permission.target,childProof);
 const proofTurn=turn('other-a');assert.equal(proofTurn.npcAction.targetId,childProof);
 assert.equal(covenantMethodProven(autonomous,'other-a',child),true);assert.equal(autonomous.covenantPacts['other-pact2'].state.permission,undefined);
 const learner=adapt();assert.ok(learner.ready,JSON.stringify(learner));assert.notEqual(learner.methodId,original.methodId);
 run('other-a',learner.targetId,learner.intent,learner.inputs);
 assert.ok(state.world.entities[learner.methodId].links.some(x=>x.kind==='entity'&&x.id===original.methodId));
 run('other-a',learner.prototypeId,'attempt',undefined,false);
 run('spirit',learner.authorizationId,'cultivate-covenant',undefined,false);
 const teacherPact=structuredClone(state.covenantPacts.pact2);
 run('other-spirit',learner.authorizationId,'cultivate-covenant');run('other-a',learner.prototypeId);
 assert.equal(covenantMethodProven(state,'other-a',learner.methodId),true);
 assert.deepEqual(state.covenantPacts.pact2,teacherPact);
 assert.equal(state.covenantPacts['other-pact2'].state.permission,undefined);
 assert.equal(state.covenant['other-a'].proofs.length,7);
 validate(state);
});

test('artifact spirit cooperation uses exact voluntary permission and cannot act through a stored or broken host',async()=>{
 const {covenantCalibrationTarget}=await import('./creation-convergence.mjs');
 const {consumeMiddlePermission}=await import('./covenant-middle.mjs');
 const s=readyVII(ext()),c=s.covenantPacts.pact2.state;
 // Native planner fixture; actual creation and awakening are exercised by runic.test.
 s.actors.a.controller='player';s.spirits.spirit.artifact={site:'edge',receipt:'prior'};
 s.runicSites={edge:{host:{item:'blade',property:'hardness',minimum:1},portable:true}};
 s.runicArtifacts={edge:{creator:'a',owner:'a',integrity:10,proven:true,calibration:{level:2}}};
 s.goods={items:{blade:{kind:'weapon',creationRecord:{design:'bladeDesign',properties:{hardness:100}}}},recipes:{bladeDesign:{creation:{equipment:{slot:'weapon',channel:'magical',property:'hardness',divisor:10,durability:{property:'hardness',divisor:10,wear:1}}}}},stocks:{a:{blade:1}}};
 const work={location:'grove',progress:0,runic:{kind:'calibrate-artifact',law:'ra',subject:'edge',pact:'pact2',seconds:8,dc:1}};
 s.targets.refineEdge=work;const target=covenantCalibrationTarget(s,work);assert.ok(target);assert.equal(target.context.actorId,a);
 assert.equal(getPlan(s,target,a,'refineEdge').reason,'covenant-capability');
 const authorization=auth('refineEdge');assert.equal(plan(s,authorization,a).reason,'covenant-capability');
 const permission=plan(s,authorization,b);assert.equal(permission.reason,undefined,JSON.stringify(permission));assert.ok(permission.cru>0);
 s.actors[b].mana-=permission.action.cost;s.time+=permission.action.seconds;applyCovenant(s,{actorId:b},permission,true);
 assert.equal(c.permission.target,'refineEdge');assert.equal(getPlan(s,target,a,'cooperative').reason,'covenant-capability');
 const cooperativePlan=getPlan(s,target,a,'refineEdge');assert.equal(cooperativePlan.reason,undefined,JSON.stringify(cooperativePlan));assert.ok(cooperativePlan.cru>0);assert.ok(cooperativePlan.modifier>=6);
 delete s.goods.stocks.a.blade;assert.equal(getPlan(s,target,a,'refineEdge').reason,'covenant-capability');
 s.goods.stocks.a.blade=1;s.goods.wear={blade:10};assert.equal(getPlan(s,target,a,'refineEdge').reason,'covenant-capability');
 delete s.goods.wear;s.runicArtifacts.edge.integrity=0;assert.equal(getPlan(s,target,a,'refineEdge').reason,'covenant-capability');s.runicArtifacts.edge.integrity=10;consumeMiddlePermission(s,cooperativePlan);assert.equal(c.permission,undefined);assert.equal(getPlan(s,target,a,'refineEdge').reason,'covenant-capability');
 assert.equal(covenantCalibrationTarget(s,{...work,runic:{...work.runic,subject:'other'}}),null);
 assert.equal(covenantCalibrationTarget(s,{...work,progress:1}).context.uses,0);
});

test('a focused projection uses its own native delivery and exact remote spirit permission without relocating either participant',()=>{
 const s=readyVIII(ext());act(s,auth('projection','project-spirit','hill'),b);act(s,s.targets.projection);assert.equal(v(s).grade.number,8);
 s.actors.spirit.location='grove';refill(s);refill(s,b);s.actors.spirit.location='hill';
 const id='original-covenant-'+'b'.repeat(32),manual='fact-'+id,proof=manual+'-proven',first=id+'-prove';
 s.world.entities[id]={kind:'manual'};s.world.facts[manual]={entityId:id,kind:'fact'};s.world.facts[proof]={entityId:id,kind:'fact'};
 s.targets[first]={...structuredClone(projection),context:{...projection.context,requiresKnowledge:[manual],successFacts:[proof]},covenantUse:{...projection.covenantUse,method:id,focus:1}};
 validateCovenantTarget(s,s.targets[first]);s.actors.a.knowledge.push(manual);
 const remote=auth(first,'project-spirit','hill');assert.equal(getPlan(s,s.targets[first],a,first).reason,'covenant-capability');
 const before=m(s,b).cru;act(s,remote,b);assert.equal(m(s,b).cru,before-9);assert.equal(getPlan(s,s.targets[first],a,first).cru,16);
 act(s,s.targets[first]);s.targets[first].progress=1;s.targets[first].context.uses=0;s.actors.a.knowledge.push(proof);assert.equal(covenantMethodProven(s,a,id),true);
 assert.equal(s.actors.spirit.location,'hill');assert.equal(s.actors.a.location,'grove');assert.equal(s.covenantPacts.pact2.state.permission,undefined);assert.equal(v(s).grade.number,8);
 const forged={...structuredClone(s.targets[first]),covenantUse:{...s.targets[first].covenantUse,mode:'cooperative'}};assert.throws(()=>validateCovenantTarget(s,forged),/Covenant use/);validateCovenant(s);
});

test('attained projected and embodied workshop applications use the exact separate spirit grant',async()=>{
 const {covenantCreationTarget,validConvergence,nativeCreationReady,prepareCreationPrecision}=await import('./creation-convergence.mjs');
 for(const mode of ['projection','embodiment']){
  const s=readyIX(ext());if(mode==='embodiment'){act(s,embody,b);refill(s,b);act(s,auth('embodiment'),b);act(s,embodiment);}
  else {s.actors.spirit.location='grove';refill(s,b);s.actors.spirit.location='hill';}refill(s);
  const minimum=mode==='projection'?8:9;
  s.goods={recipes:{forge:{inputs:{ore:1},outputs:{blade:1},creation:{native:[{system:'covenant',subject:'pact2',minimum,application:mode}]}}}};
  const t=s.targets.forge={location:'grove',progress:0,goods:{kind:'craft',recipe:'forge',seconds:5,cost:2,dc:1,uses:1}};
  const recipe=s.goods.recipes.forge;assert.equal(validConvergence(s,recipe),true);assert.equal(nativeCreationReady(s,a,recipe.creation),true);
  const work=covenantCreationTarget(s,t);assert.equal(work.covenantUse.mode,mode);
  const q={actorId:a,targetId:'forge',intent:'craft'},prepare=()=>prepareCreationPrecision(s,q,t,{recipe:'forge'},{prepareCovenant});
  assert.equal(prepare().reason,'covenant-capability');
  act(s,auth('forge',mode==='projection'?'project-spirit':'authorize-technique',s.actors.spirit.location),b);
  const p=prepare().covenant;assert.ok(p,JSON.stringify(prepare()));assert.equal(p.proof,null);assert.equal(p.manifestation,mode);
  const before=m(s).cru,spirit=s.actors.spirit.location,r=applyCovenant(s,q,p,true);assert.equal(r.manifestation,mode);assert.equal(m(s).cru,before-(mode==='projection'?14:18));assert.equal(s.actors.spirit.location,spirit);assert.equal(s.covenantPacts.pact2.state.permission,undefined);assert.equal(v(s).grade.number,minimum);assert.equal(prepare().reason,'covenant-capability');validateCovenant(s);
 }
});
