import {test} from 'node:test';
import assert from 'node:assert/strict';
import {candidateGodhoodLaw,divineRanks,divineReferenceDEU,firmamentCounts,firmamentPositions,registerGodhood,validateGodhood,validateGodhoodTarget,prepareGodhood,applyGodhood,godhoodView,firmamentTrainingOptions} from './godhood.mjs';
const a='god',b='custodian',c='rival';
function setup(profile='F'){const actor=(knowledge=[])=>({location:'realm',mana:100,knowledge,living:{health:{hp:100,maxHp:100,injuries:[]}}});const s={time:0,rng:1234,actors:{god:actor(['spring-fact','domain-fact']),rival:actor(['spring-fact','domain-fact']),custodian:actor(['domain-fact']),other:actor()},divinities:{god:{dp:75},rival:{dp:20}},targets:{},world:{facts:{'spring-fact':{kind:'fact',entityId:'spring'},'domain-fact':{kind:'fact',entityId:'hearth'}}}};registerGodhood(s,{divineFirmamentLaws:{firm:candidateGodhoodLaw()},divineFirmamentEnroll:{god:{law:'firm',talent:{group:'divine',disciplines:['godhood'],profile}},rival:{law:'firm',talent:{group:'divine',disciplines:['godhood'],profile:'F'}}},divineEssenceSources:{spring:{law:'firm',location:'realm',fact:'spring-fact',capacity:1000000}},divineDomains:{hearth:{law:'firm',location:'realm',fact:'domain-fact',concept:'hearth',custodian:b}}});validateGodhood(s);return s;}
const t=(kind,extra={},location='realm')=>({location,progress:0,godhood:{law:'firm',kind,seconds:3,dc:12,...extra}});
const gather=(amount=100000)=>t('draw-essence',{subject:'spring',amount}),open=subject=>t('open-position',{subject}),petition=t('petition-domain',{subject:'hearth'}),accept=(claimant=a,kind='acknowledge-domain')=>t(kind,{subject:'hearth',claimant}),anchor=t('anchor-existence',{subject:'hearth'});
const use=(actorId=a,mode='domain')=>({location:'realm',progress:0,context:{actorId,description:'Demonstrate a bounded hearth capability',dc:12,seconds:5,cost:2,uses:1,requiresKnowledge:['domain-fact'],successFacts:[]},godhoodUse:{law:'firm',domain:'hearth',mode}});
const m=(s,who=a)=>s.divineFirmaments[who],r=(s,who=a)=>m(s,who).proofs.length,stock=s=>s.divineEssenceSources.spring.remaining,plan=(s,x,who=a)=>prepareGodhood(s,{actorId:who},x);
function act(s,x,who=a,success=true){validateGodhoodTarget(s,x);const p=plan(s,x,who);assert.equal(p.reason,undefined,JSON.stringify({p,x,who}));assert.ok(s.actors[who].mana>=p.action.cost);s.actors[who].mana-=p.action.cost;s.time+=p.action.seconds;const result=applyGodhood(s,{actorId:who},p,success);validateGodhood(s);return result;}
function fill(s,who=a){const cap=godhoodView(s,who).godhood.essence.capacity;while(m(s,who).deu<cap)act(s,gather(),who);}
const one=['axis-identity','axis-essence','channel-1','channel-2','node-1','node-2','essence-1'],two=['axis-domain','facet-1','channel-3','node-3'],three=['axis-anchoring','channel-4','node-4','interface-1','anchor-1'];
function spark(s=setup(),who=a){fill(s,who);act(s,t('ignite-spark'),who);return s;}
function nascent(s=setup(),who=a){spark(s,who);for(const k of one)act(s,open(k),who);act(s,t('stabilize-circulation'),who);fill(s,who);return s;}
function acknowledged(s=setup(),who=a){nascent(s,who);for(const k of two)act(s,open(k),who);act(s,petition,who);act(s,accept(who),b);return s;}
function lesser(s=setup(),who=a){acknowledged(s,who);act(s,use(who),who);fill(s,who);return s;}
function established(s=setup()){lesser(s);for(const k of three)act(s,open(k));act(s,anchor);return s;}
test('preserves all recovered rank names and reference DEU capacities, all eleven groups and 1179 unique positions',()=>{assert.equal(divineRanks.length,16);assert.equal(divineRanks[15],'Supreme Divinity');assert.equal(divineReferenceDEU[15],7500000000000);assert.equal(Object.keys(firmamentPositions()).length,1179);assert.equal(Object.values(firmamentCounts).reduce((x,y)=>x+y),1179);assert.equal(Object.values(firmamentPositions()).filter(x=>x.group==='interface').length,432);assert.equal(Object.values(firmamentPositions()).filter(x=>x.group==='anchor').length,216);});
test('only existing divine actors enroll; no automatic rank, DEU or DP creation',()=>{const s=setup();assert.equal(r(s),0);assert.deepEqual(m(s).open,['origin']);assert.equal(m(s).deu,0);assert.equal(s.divinities.god.dp,75);assert.throws(()=>registerGodhood(s,{divineFirmamentEnroll:{other:{law:'firm',talent:{group:'divine',disciplines:['godhood'],profile:'F'}}}}),/enrollment/);assert.ok(plan(s,t('ignite-spark')).reason);});
test('finite source is shared, known and local; failed draw moves no essence or DP',()=>{const s=setup(),n=stock(s);act(s,gather(),a,false);assert.equal(stock(s),n);act(s,gather());assert.equal(stock(s),n-10000);assert.equal(m(s).deu,10000);assert.ok(plan(s,gather()).reason);act(s,gather(),c);assert.equal(stock(s),n-20000);s.actors.rival.location='elsewhere';assert.ok(plan(s,gather(),c).reason);assert.equal(s.divinities.god.dp,75);});
test('source exhaustion and actor capacity bound the transfer, not time or mana',()=>{const s=setup();s.divineEssenceSources.spring.remaining=123;act(s,gather());assert.equal(m(s).deu,123);assert.equal(stock(s),0);assert.ok(plan(s,gather()).reason);s.time+=86400;assert.equal(stock(s),0);assert.equal(m(s).deu,123);assert.equal(s.actors.god.mana,100);});
test('spark and structural openings require actual resources and parent positions; failed openings cost DEU',()=>{const s=setup();fill(s);act(s,t('ignite-spark'),a,false);assert.equal(r(s),0);assert.equal(m(s).deu,9900);act(s,t('ignite-spark'));assert.equal(r(s),1);assert.ok(plan(s,open('node-1')).reason);const n=m(s).deu;act(s,open('axis-identity'),a,false);assert.equal(m(s).deu,n-100);assert.equal(m(s).open.includes('axis-identity'),false);act(s,open('axis-identity'));assert.ok(plan(s,open('axis-identity')).reason);assert.ok(plan(s,open('facet-1')).reason);assert.throws(()=>validateGodhoodTarget(s,open('sovereignty')),/action/);});
test('Nascent God requires every early circulation proof; capacity is a consequence rather than a threshold',()=>{const s=spark();assert.ok(plan(s,t('stabilize-circulation')).reason);for(const k of one)act(s,open(k));assert.ok(m(s).deu<10000);act(s,t('stabilize-circulation'));assert.equal(r(s),2);assert.equal(godhoodView(s,a).godhood.essence.capacity,50000);assert.ok(m(s).deu<10000);});
test('domain requires exact registered fact, full structure and separately owned acknowledgment',()=>{const s=nascent();assert.ok(plan(s,petition).reason);for(const k of two)act(s,open(k));act(s,petition);assert.ok(plan(s,use()).reason);assert.ok(plan(s,accept(),a).reason);assert.ok(plan(s,accept(),c).reason);assert.equal(godhoodView(s,b).divineDomainPetitions[0].claimant,a);assert.equal(godhoodView(s,'other').divineDomainPetitions,undefined);act(s,accept(),b);const result=act(s,use());assert.equal(result.modifier,4);assert.equal(r(s),3);assert.equal(m(s).claim.status,'spent');assert.equal(m(s).domain,'hearth');});
test('decline, expiration, failed domain proof and wrong actor prevent advancement',()=>{const s=acknowledged();act(s,accept(a,'decline-domain'),b);assert.ok(plan(s,use()).reason);act(s,petition);act(s,accept(),b);const before=m(s).deu;act(s,use(),a,false);assert.equal(m(s).deu,before-1000);assert.equal(r(s),2);assert.ok(plan(s,use()).reason);act(s,petition);act(s,accept(),b);assert.ok(plan(s,use(c)).reason);s.time=m(s).claim.until;assert.ok(plan(s,use()).reason);});
test('two independent gods cannot acquire the same early domain; prior permission cannot bypass occupancy',()=>{const s=acknowledged();acknowledged(s,c);act(s,use());assert.ok(plan(s,use(c),c).reason);assert.equal(r(s,c),2);assert.equal(m(s,c).domain,undefined);});
test('Established Divinity requires anchoring architecture, persistent authority and paid anchor',()=>{const s=lesser();assert.ok(plan(s,anchor).reason);for(const k of three)act(s,open(k));const n=m(s).deu;act(s,anchor,a,false);assert.equal(m(s).deu,n-20000);assert.equal(r(s),3);act(s,anchor);assert.equal(r(s),4);assert.equal(godhoodView(s,a).godhood.essence.capacity,1000000);assert.deepEqual(m(s).anchor,{domain:'hearth',location:'realm'});assert.equal(m(s).open.length,18);});
test('established authority is the god’s own, not continuing borrowed power; anchor use remains local and paid',()=>{const s=established(),x=use(a,'anchor');s.actors.custodian.living.health.hp=0;const n=m(s).deu,result=act(s,x);assert.equal(result.modifier,6);assert.equal(m(s).deu,n-2000);s.actors.god.location='elsewhere';assert.ok(plan(s,x).reason);s.actors.god.location='realm';s.actors.god.living.health.hp=0;assert.ok(plan(s,x).reason);assert.equal(s.divinities.god.dp,75);});
test('grouped potential private until assessment; higher talent improves bounded draw throughput',()=>{const s=nascent(setup('SS'));assert.equal(godhoodView(s,a).godhood.potential,undefined);act(s,t('assess'));assert.equal(godhoodView(s,a).godhood.potential,'SS');m(s).deu=0;const n=stock(s);act(s,gather());assert.equal(m(s).deu,50000);assert.equal(stock(s),n-50000);});
test('malformed save and seeded world stock reject; historical architecture persists through serialization',()=>{const s=established();validateGodhood(JSON.parse(JSON.stringify(s)));assert.throws(()=>registerGodhood(s,{divineEssenceSources:{other:{law:'firm',location:'realm',fact:'spring-fact',capacity:10,remaining:10}}}),/registration/);m(s).open.splice(m(s).open.indexOf('channel-1'),1);assert.throws(()=>validateGodhood(s),/Firmament actor/);});
test('base shared potential can be reused without conflicting roll or duplicate enrollment',()=>{const s=setup();s.actors.god2=structuredClone(s.actors.god);s.actors.god2.living.development.potential=[{group:'shared',disciplines:['godhood','soul'],profile:'A'}];s.divinities.god2={dp:0};registerGodhood(s,{divineFirmamentEnroll:{god2:{law:'firm'}}});assert.equal(s.actors.god2.living.development.potential.length,1);assert.throws(()=>registerGodhood(s,{divineFirmamentEnroll:{god2:{law:'firm'}}}),/enrollment/);validateGodhood(s);});

import {validateCombat,prepareCombat,applyCombatGuard,incomingCombat} from './combat.mjs';
import {applyPhysical} from './physical-health.mjs';
test('local Godhood offense draws actual DEU from held domain authority rather than an invented resource',()=>{
 const s=lesser();s.revision=0;s.actors.other.attribute=10;s.actors.other.proficiency=0;const strike={...use(),combat:{kind:'strike',opponent:'other',damage:10,damageKind:'magical',scaling:'native'}};s.targets.strike=strike;validateCombat(s);validateGodhoodTarget(s,strike);
 const p=plan(s,strike),q={actorId:a,targetId:'strike',intent:'attempt'},c0=prepareCombat(s,q,strike,5,{godhood:p});assert.equal(c0.reason,undefined);assert.equal(c0.offense.system,'godhood');assert.ok(c0.offense.potentialDamage>10);
 const before=m(s).deu;act(s,strike);applyPhysical(s.actors.other,incomingCombat(s,c0,true),true);assert.equal(m(s).deu,before-1000);assert.equal(s.actors.other.living.health.hp,100-c0.offense.potentialDamage);
 const empty=structuredClone(s);m(empty).deu=0;assert.equal(plan(empty,strike).reason,'divine-essence');
});


test('earned divine anchor funds bounded embodied kinetic ward with DEU and no patronage spending',()=>{
 const s=established();s.embodiedAscension=true;s.revision=0;s.actors.god.attribute=10;s.actors.god.proficiency=0;s.actors.other.attribute=10;s.actors.other.proficiency=0;
 const x={...use(a,'anchor'),combat:{kind:'guard',mode:'counter',against:'kinetic',scaling:'native',embodiedWard:true}};s.targets.ward=x;validateCombat(s);validateGodhoodTarget(s,x);
 const req={actorId:a,targetId:'ward',intent:'attempt',requestId:'ward-receipt'},native=plan(s,x),p=prepareCombat(s,req,x,5,{godhood:native});assert.equal(p.reason,undefined);
 const ordinary=prepareCombat(s,req,{...x,combat:{...x.combat,embodiedWard:false}},5,{godhood:native});assert.ok(p.counter.capacity>ordinary.counter.capacity);
 const prior=m(s).deu,dp=s.divinities.god.dp;act(s,x);s.revision++;applyCombatGuard(s,req,p,true);assert.equal(m(s).deu,prior-2000);
 const strike={location:'realm',progress:0,context:{actorId:'other',description:'Local kinetic impact',dc:1,cost:1,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:a,damage:100,damageKind:'kinetic'}};
 const impact=prepareCombat(s,{actorId:'other',targetId:'hit',intent:'attempt'},strike,1);assert.equal(impact.counter.capacity,p.counter.capacity);
 const health=applyPhysical(s.actors.god,incomingCombat(s,impact,true),true);assert.ok(health.hpDelta>-100);assert.equal(s.actors.god.combatGuard,undefined);assert.equal(m(s).deu,prior-2000);assert.equal(s.divinities.god.dp,dp);
 const empty=structuredClone(s);m(empty).deu=0;assert.equal(plan(empty,x).reason,'divine-essence');
});

import {fixture,resolve,validate,inspectDivineMethod,inspectDivineMethodApplication,inspectFormulaShare,inspectFormulaOffers,inspectCombatComposition} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';

test('independent divinities transmit shaping knowledge and adapt it through their own earned anchors',async()=>{
 const first=established(),second=established();
 assert.equal(first.time,second.time);
 const s={...fixture('divine-transmission'),revision:1,time:first.time,actors:{},targets:{},divinities:{},divineFirmamentLaws:first.divineFirmamentLaws,divineFirmaments:{},divineDomains:{},divineEssenceSources:{},world:{gm:'gm',entities:{},facts:{}}};
 // Distinct domains and finite essence sources; each compact native
 // fixture has genuinely earned its rank and paid its own anchor cost.
 const install=(native,prefix,controller)=>{
  const names={god:prefix+'god',custodian:prefix+'custodian',hearth:prefix+'hearth',spring:prefix+'spring','spring-fact':'fact-'+prefix+'spring','domain-fact':'fact-'+prefix+'domain'};
  const map=x=>names[x]??x,remap=x=>typeof x==='string'?map(x):Array.isArray(x)?x.map(remap):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,v])=>[k,remap(v)])):x;
  for(const id of ['god','custodian']){
   const actor=remap(native.actors[id]),who=map(id);
   s.actors[who]={...actor,controller:id==='god'?controller:prefix+'custodian-player',attribute:100,proficiency:2,living:{...ordinaryHuman(who),...actor.living,...(id==='god'?{origin:'divine'}:{})}};
  }
  const who=map('god');
  s.divinities[who]={...native.divinities.god,origin:'traditional',revision:1};
  s.divineFirmaments[who]=remap(native.divineFirmaments.god);
  s.divineDomains[map('hearth')]=remap(native.divineDomains.hearth);
  s.divineEssenceSources[map('spring')]=remap(native.divineEssenceSources.spring);
  for(const [id,f] of Object.entries(native.world.facts)){
   s.world.entities[map(f.entityId)]={kind:'object',name:map(f.entityId),summary:'Established native source or domain',links:[],revision:1};
   s.world.facts[map(id)]={...remap(f),text:map(id),discovery:'narrative',revision:1};
  }
  for(const key of ['practice','application'])s.targets[prefix+key]=remap(use('god','anchor'));
 };
 install(first,'','player');install(second,'other-','learner');
 s.world.entities.peer={kind:'person',name:'Other god',summary:'Known local peer',links:[{kind:'actor',id:'other-god'}],revision:1};
 s.world.facts['fact-peer']={entityId:'peer',kind:'fact',text:'A known independent divinity is present.',discovery:'narrative',revision:1};s.actors.god.knowledge.push('fact-peer');
 let state=s;validate(state);
 const run=(actorId,targetId,intent='attempt',inputs,ok=true)=>{
  const q={requestId:'divine-integration-'+state.revision,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId,targetId,intent,...(inputs?{inputs}:{})};
  const out=resolve(state,q,state.actors[actorId].controller);
  if(!ok){assert.equal(out.result.status,'rejected',JSON.stringify(out.result));assert.equal(out.state,state);return out.result;}
  assert.equal(out.result.status,'committed',JSON.stringify({actorId,targetId,result:out.result}));assert.equal(out.result.success,true,JSON.stringify(out.result));state=out.state;validate(state);
  assert.deepEqual(resolve(state,q,state.actors[actorId].controller),out);return out.result;
 };
 // A separate manufacturing branch spends the earned native capacity,
 // not patron DP, and records the exact native work in the unique item.
 {
  let n=structuredClone(state);
  n.economy={balances:{god:0},professions:{smith:{skills:['forging'],qualifications:[],levels:[{cp:0,title:'Smith'}]}}};
  n.actors.god.career={smith:{cp:0,skills:['forging'],qualifications:[],reputation:0,mastery:{forging:70}}};
  const reg=resolve(n,{requestId:'native-forge-definition',campaignId:n.campaignId,rulesVersion:n.rulesVersion,expectedRevision:n.revision,intent:'gm-register',inputs:{entities:{forgeSource:{kind:'site',name:'Forge stock',summary:'Finite stock',links:[]}},items:{ore:{name:'Ore',kind:'material',material:{grade:4,rarity:'uncommon',purity:90,condition:100,origin:'Local ore',form:'refined',properties:{hardness:90},traits:[]}},blade:{name:'Worked blade',kind:'weapon'},scrap:{name:'Scrap',kind:'material'}},stocks:{god:{},forgeSource:{ore:2}},recipes:{nativeForge:{inputs:{ore:1},outputs:{blade:1},tools:{},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:40,properties:{hardness:['ore']},native:[{system:'godhood',subject:'hearth',minimum:4,application:'anchor'}]}}},targets:{gatherOre:{location:'realm',progress:0,goods:{kind:'gather',item:'ore',vendor:'forgeSource',quantity:2,price:0,cost:0,seconds:1,dc:0,uses:1}},forgeNative:{location:'realm',progress:0,goods:{kind:'craft',recipe:'nativeForge',cost:2,seconds:5,dc:1,uses:2}}}}},'gm');assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));n=reg.state;
  const req=(x,targetId,intent)=>({requestId:'native-forge-'+x.revision,campaignId:x.campaignId,rulesVersion:x.rulesVersion,expectedRevision:x.revision,actorId:'god',targetId,intent});
  const gather=resolve(n,req(n,'gatherOre','gather'),'player');assert.equal(gather.result.status,'committed',JSON.stringify(gather.result));n=gather.state;
  const drained=structuredClone(n);drained.divineFirmaments.god.deu=0;const rejected=resolve(drained,req(drained,'forgeNative','craft'),'player');assert.equal(rejected.result.status,'rejected');assert.equal(rejected.state,drained);
  const q=req(n,'forgeNative','craft'),out=resolve(n,q,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(out.result.manaDelta,-2);assert.equal(out.state.goods.stocks.god.ore,1);assert.equal(out.state.divineFirmaments.god.deu,n.divineFirmaments.god.deu-2000);assert.deepEqual(out.state.divineFirmaments.god.proofs,n.divineFirmaments.god.proofs);assert.deepEqual(out.state.divinities,n.divinities);
  const made=out.result.inventory.creation;assert.deepEqual(made.nativeWork,{receipt:q.requestId,application:'anchor',domain:'hearth',deu:2000});validate(out.state);assert.deepEqual(resolve(out.state,q,'player'),out);const forged=structuredClone(out.state);forged.goods.items[made.item].creationRecord.nativeWork.deu++;assert.throws(()=>validate(forged),/crafted item provenance/);
 }
 run('god','practice');run('other-god','other-practice');
 // The same earned anchor can be composed directly for a known opponent
 // or for an actual paid personal counter, without authored attack targets.
 {
  const initial=structuredClone(state);initial.divineFirmaments.god.deu=2000;
  const attempt=(choice)=>{const p=inspectCombatComposition(initial,'god','player',choice);assert.equal(p.ready,true,JSON.stringify(p));assert.equal(initial.targets[p.targetId],undefined);const q={requestId:'direct-divine-'+initial.revision,campaignId:initial.campaignId,expectedRevision:initial.revision,rulesVersion:initial.rulesVersion,actorId:'god',targetId:p.targetId,intent:'attempt',inputs:p.inputs},out=resolve(initial,q,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));assert.equal(out.state.divineFirmaments.god.deu,0);assert.equal(out.state.actors.god.mana,initial.actors.god.mana-2);assert.deepEqual(out.state.divineFirmaments.god.proofs,initial.divineFirmaments.god.proofs);assert.deepEqual(out.state.divinities,initial.divinities);assert.deepEqual(out.state.divineEssenceSources,initial.divineEssenceSources);validate(out.state);assert.deepEqual(resolve(out.state,q,'player'),out);return out;};
  const choice={divineCast:{domain:'hearth',opponent:'other-god',tempo:'quick',damageKind:'magical',investment:1}},out=attempt(choice);assert.equal(out.result.combat.opponent,'other-god');
  const guard=attempt({divineCast:{domain:'hearth',against:'kinetic',investment:1}});assert.ok(guard.state.actors.god.combatGuard);
  assert.equal(inspectCombatComposition(out.state,'god','player',choice).ready,false);
 }

 // On a disposable branch, the same independently earned anchors are
 // competing rather than teaching. No source, DP or claim can fund combat.
 const {resolveEncounter}=await import('./engine.mjs');
 let combat=structuredClone(state);
 const peers=['god','other-god'];
 for(const [i,id] of peers.entries())combat.actors[id].combatCoordinates={location:'realm',x:i,y:0};
 combat.actors['other-god'].controller='world';combat.actors['other-god'].agency={personality:{ambition:40,diligence:60,caution:20,compassion:20,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},combatTactics:true};
 const request=(n,targetId)=>({requestId:'divine-contact-'+n.revision,campaignId:n.campaignId,rulesVersion:n.rulesVersion,expectedRevision:n.revision,actorId:'god',targetId,intent:'attempt'});
 combat.targets.probe={location:'realm',progress:0,context:{actorId:'god',description:'Opening contact',dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'other-god',damage:1,damageKind:'kinetic',repeatable:true,reach:2}};
 const opening=resolve(combat,request(combat,'probe'),'player');assert.equal(opening.result.status,'committed',JSON.stringify(opening.result));combat=opening.state;
 // Without authored defence the observed attacker can be opposed by
 // an independently established anchor. The defender pays its own DEU.
 {
  const independent=structuredClone(combat),id='other-god';
  independent.actors[id].agency.personality.ambition=0;independent.actors[id].agency.personality.caution=100;independent.divineFirmaments[id].deu=2000;
  const q={...request(independent,id),actorId:id,intent:'npc-turn'},out=resolve(independent,q,'world');
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));assert.equal(out.result.combat.kind,'guard');assert.equal(out.state.actors[id].combatGuard.counter.system,'godhood');assert.equal(out.state.actors[id].combatGuard.counter.against,'kinetic');
  // The newly accessible domain interception is cheaper than an anchor.
  // Respect the independently selected lawful response and its actual cost.
  assert.equal(out.result.godhood.kind,'use-domain');assert.equal(out.result.godhood.deuSpent,1000);assert.equal(out.state.divineFirmaments[id].deu,1000);assert.equal(out.state.actors[id].mana,independent.actors[id].mana-2);assert.deepEqual(out.state.divinities,independent.divinities);assert.deepEqual(out.state.divineEssenceSources,independent.divineEssenceSources);validate(out.state);assert.deepEqual(resolve(out.state,q,'world'),out);
 }
 for(const [i,id] of peers.entries()){
  const domain=combat.divineFirmaments[id].domain;
  combat.targets[i?'reply':'strike']={location:'realm',progress:0,context:{actorId:id,description:'Direct anchored divine contact',dc:1,cost:2,seconds:5,uses:1,requiresKnowledge:[combat.divineDomains[domain].fact],successFacts:[]},godhoodUse:{law:'firm',domain,mode:'anchor'},combat:{kind:'strike',opponent:peers[1-i],damage:1,damageKind:'magical',scaling:'native',repeatable:true,reach:2}};
  combat.divineFirmaments[id].deu=2000;
 }
 combat.actors['other-god'].agency.goals=[{id:'reply',intent:'attempt',targetId:'reply',motive:'survival',priority:100,repeat:true,done:false}];validate(combat);
 const contactReq=request(combat,'strike'),contact=resolveEncounter(combat,contactReq,'player');assert.equal(contact.result.status,'committed',JSON.stringify(contact.result));assert.equal(contact.result.combat.exchange?.simultaneous,true,JSON.stringify(contact.result));
 assert.equal(contact.state.time,combat.time+5);assert.equal(contact.state.revision,combat.revision+2);
 for(const id of peers){assert.equal(contact.state.divineFirmaments[id].deu,0);assert.equal(contact.state.actors[id].mana,combat.actors[id].mana-2);assert.deepEqual(contact.state.divineFirmaments[id].proofs,combat.divineFirmaments[id].proofs);}
 assert.deepEqual(contact.state.divinities,combat.divinities);assert.deepEqual(contact.state.divineEssenceSources,combat.divineEssenceSources);validate(contact.state);assert.deepEqual(resolveEncounter(contact.state,contactReq,'player'),{state:contact.state,result:contact.result});
 // A separately paid nascent expression may now branch through an earned anchor.
 {
  const initial=state;
  const reg=resolve(state,{requestId:'divine-early-definition',campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,intent:'gm-register',inputs:{targets:{earlyEcho:{location:'realm',progress:0,context:{actorId:'god',description:'Examine the spring through a personal resonance',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:['fact-spring'],successFacts:[]},godhoodUse:{law:'firm',mode:'spark',source:'spring',personal:{owner:'god',name:'Echo of the Hearth',investment:2}}}}}},'gm');assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));state=reg.state;
  const receipt='divine-integration-'+state.revision;
  const echo=run('god','earlyEcho');assert.equal(echo.godhood.personalResonance.name,'Echo of the Hearth');
  const evolved={name:'Anchored Echo',template:'practice',shaping:2,evolves:receipt};
  assert.equal(inspectDivineMethod(state,'god','player',{...evolved,evolves:'missing-receipt'}).ready,false);
  assert.equal(inspectDivineMethod(state,'other-god','learner',{...evolved,template:'other-practice'}).ready,false);
  {const n=structuredClone(state);n.actors.god.controller='world';n.actors.god.agency={personality:{ambition:90,diligence:80,caution:20,compassion:40,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'};
   const p=inspectDivineMethod(n,'god','gm',evolved);assert.ok(p.ready,JSON.stringify(p));const req={requestId:'npc-anchored-echo',campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,actorId:'god',targetId:p.targetId,intent:p.intent,inputs:p.inputs};assert.equal(resolve(n,req,'player').result.reason,'unauthorized');
   const r=resolve(n,req,'gm');assert.equal(r.result.success,true,JSON.stringify(r.result));assert.equal(r.state.divineFirmaments.god.deu,n.divineFirmaments.god.deu-4000);assert.deepEqual(r.state.divineEssenceSources,n.divineEssenceSources);assert.deepEqual(resolve(r.state,req,'gm'),r);validate(r.state);}
  const p=inspectDivineMethod(state,'god','player',evolved);assert.ok(p.ready,JSON.stringify(p));const before=state.divineFirmaments.god.deu;run('god',p.targetId,p.intent,p.inputs);assert.equal(state.divineFirmaments.god.deu,before-4000);assert.match(state.world.entities[p.methodId].summary,/Evolved from the demonstrated resonance/);assert.ok(state.actors.god.knowledge.includes('fact-'+p.methodId+'-proven'));state=initial;
 }
 const design={name:'Hearth shaping',template:'practice',shaping:2},original=inspectDivineMethod(state,'god','player',design);
 assert.ok(original.ready,JSON.stringify(original));assert.equal(original.deuCost,4000);
 const share=()=>inspectFormulaShare(state,'god','player',{method:original.methodId,recipient:'other-god'});
 assert.equal(share().ready,false);
 const teacherBefore=state.divineFirmaments.god.deu;run('god',original.targetId,original.intent,original.inputs);
 assert.equal(state.divineFirmaments.god.deu,teacherBefore-4000);
 {const n=structuredClone(state);n.divineFirmaments.god.deu=4000;
  const composition={divineCast:{domain:n.divineFirmaments.god.domain,against:'kinetic',investment:1,method:original.methodId}},cast=inspectCombatComposition(n,'god','player',composition);assert.ok(cast.ready,JSON.stringify(cast));
  assert.equal(inspectCombatComposition(n,'god','player',{divineCast:{...composition.divineCast,mode:'domain'}}).ready,false);
  const req={requestId:'shaped-anchor-guard',campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,actorId:'god',targetId:cast.targetId,intent:cast.intent,inputs:cast.inputs},out=resolve(n,req,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(out.result.godhood.deuSpent,4000);assert.equal(out.state.divineFirmaments.god.deu,0);assert.deepEqual(out.state.divinities,n.divinities);assert.deepEqual(resolve(out.state,req,'player'),out);validate(out.state);
 }
 const adapt={name:'Independent shaping',template:'other-practice',shaping:2,source:original.methodId},adaptation=()=>inspectDivineMethod(state,'other-god','learner',adapt);
 assert.equal(adaptation().ready,false);
 const offer=share();assert.ok(offer.ready);const learnerBefore=structuredClone(state.divineFirmaments['other-god']),teacherAfter=structuredClone(state.divineFirmaments.god),dp=structuredClone(state.divinities),sources=structuredClone(state.divineEssenceSources);
 run('god',offer.targetId,offer.intent,offer.inputs);
 const manual='fact-'+original.methodId;assert.ok(!state.actors['other-god'].knowledge.includes(manual));
 const reads=inspectFormulaOffers(state,'other-god','learner');assert.equal(reads.length,1);run('other-god',reads[0].targetId);
 assert.ok(state.actors['other-god'].knowledge.includes(manual));assert.ok(!state.actors['other-god'].knowledge.includes(manual+'-proven'));
 assert.deepEqual(state.divineFirmaments['other-god'],learnerBefore);
 assert.equal(inspectDivineMethodApplication(state,'other-god','learner','other-application',original.methodId).ready,false);
 assert.equal(inspectDivineMethod(state,'other-god','learner',{...adapt,shaping:3}).ready,false);
 // The autonomous branch uses actual existing motives and the same planner.
 let autonomous=structuredClone(state);
 autonomous.actors['other-god'].controller='world';autonomous.actors['other-god'].agency={personality:{ambition:90,diligence:80,caution:20,compassion:20,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}};
 const npc={requestId:'divine-npc-adapt',campaignId:autonomous.campaignId,rulesVersion:autonomous.rulesVersion,expectedRevision:autonomous.revision,actorId:'other-god',targetId:'other-god',intent:'npc-turn'};
 const out=resolve(autonomous,npc,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);
 const npcMethod=out.result.npcAction.targetId.slice(0,-6);
 assert.ok(out.state.world.entities[npcMethod].links.some(x=>x.kind==='entity'&&x.id===original.methodId));assert.ok(out.state.actors['other-god'].knowledge.includes('fact-'+npcMethod+'-proven'));assert.equal(out.state.divineFirmaments['other-god'].deu,learnerBefore.deu-4000);validate(out.state);
 // Explicit adaptation produces a new personal method, not borrowed power.
 const own=adaptation();assert.ok(own.ready,JSON.stringify(own));assert.notEqual(own.methodId,original.methodId);
 run('other-god',own.targetId,own.intent,own.inputs);
 assert.ok(state.world.entities[own.methodId].links.some(x=>x.kind==='entity'&&x.id===original.methodId));
 assert.ok(state.actors['other-god'].knowledge.includes('fact-'+own.methodId+'-proven'));assert.equal(state.divineFirmaments['other-god'].domain,'other-hearth');
 // The personally shaped anchor can also examine a finite sample.
 const registered=resolve(state,{requestId:'divine-lab-'+state.revision,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,intent:'gm-register',inputs:{entities:{lab:{kind:'site',name:'Divine laboratory',summary:'A finite sample source',links:[]}},facts:{'fact-divine-lab-result':{entityId:'lab',kind:'fact',text:'The material responds to the anchor.',discovery:'resolved'}},items:{sample:{name:'Test mineral',kind:'material'}},stocks:{"other-god":{},lab:{sample:2}},targets:{sampleGather:{location:'realm',progress:0,goods:{kind:'gather',item:'sample',vendor:'lab',quantity:2,price:0,cost:0,seconds:1,dc:0,uses:1}}}}},'gm');assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));state=registered.state;
 run('other-god','sampleGather','gather');
 state.targets['other-application'].context.research={tools:{},samples:{sample:1}};state.targets['other-application'].context.successFacts=['fact-divine-lab-result'];
 state.targets['other-application'].physical={requires:['focus'],onSuccess:{damage:3,damageKind:'backlash'},onFailure:{damage:9,damageKind:'backlash'}};
 const hp=state.actors['other-god'].living.health.hp;
 const app=inspectDivineMethodApplication(state,'other-god','learner','other-application',own.methodId);assert.ok(app.ready,JSON.stringify(app));const applied=run('other-god',app.targetId,app.intent,app.inputs);
 assert.equal(applied.health.hpDelta,-3);assert.equal(state.goods.stocks['other-god'].sample,1);assert.ok(state.actors['other-god'].knowledge.includes('fact-divine-lab-result'));assert.equal(state.actors['other-god'].living.health.hp,hp-3);assert.equal(state.targets['other-application'].physical.onFailure.damage,9);
 assert.equal(state.divineFirmaments['other-god'].deu,learnerBefore.deu-8000);assert.deepEqual(state.divineFirmaments.god,teacherAfter);assert.deepEqual(state.divinities,dp);assert.deepEqual(state.divineEssenceSources,sources);validate(state);
});

test('contextual divine transitions require native capability, actual payment and independent domain recognition',()=>{
 const s=setup(),option=(kind,who=a)=>firmamentTrainingOptions(s,who).find(x=>x.target.godhood.kind===kind),perform=(kind)=>{const x=option(kind);assert.ok(x,kind);const p=plan(s,x.target);assert.equal(p.deu,x.deuCost);const n=m(s).deu;act(s,x.target);assert.equal(m(s).deu,n-p.deu);};
 assert.equal(option('ignite-spark'),undefined);fill(s);
 const before=structuredClone(s);assert.equal(option('ignite-spark').deuCost,100);assert.deepEqual(s,before);
 s.targets.ritual=t('ignite-spark');assert.equal(option('ignite-spark'),undefined);delete s.targets.ritual;
 perform('ignite-spark');assert.equal(r(s),1);assert.equal(option('stabilize-circulation'),undefined);
 for(const k of one)act(s,open(k));perform('stabilize-circulation');assert.equal(r(s),2);
 fill(s);for(const k of two)act(s,open(k));
 const known=s.actors[a].knowledge;s.actors[a].knowledge=known.filter(k=>k!=='domain-fact');assert.equal(option('petition-domain'),undefined);s.actors[a].knowledge=known;
 perform('petition-domain');assert.equal(m(s).claim.status,'pending');assert.equal(r(s),2);assert.equal(option('petition-domain'),undefined);assert.ok(plan(s,use()).reason);assert.ok(!option('acknowledge-domain'));assert.ok(!option('anchor-existence'));
 act(s,accept(),b);act(s,use());assert.equal(r(s),3);fill(s);assert.equal(option('anchor-existence'),undefined);
 for(const k of three)act(s,open(k));perform('anchor-existence');assert.equal(r(s),4);assert.deepEqual(m(s).anchor,{domain:'hearth',location:'realm'});assert.equal(s.divinities[a].dp,75);
});

test('nascent personal divine resonance reads the actual local source through own essence without domain, grant, or DP transfer',()=>{
 const s=nascent(),x={location:'realm',progress:0,context:{actorId:a,description:'Read a divine spring through the Echo of First Light',dc:12,cost:0,seconds:5,uses:1,requiresKnowledge:['spring-fact'],successFacts:[]},godhoodUse:{law:'firm',mode:'spark',source:'spring',personal:{owner:a,name:'Echo of First Light',investment:2}}};
 validateGodhoodTarget(s,x);s.targets.echo=x;assert.equal(godhoodView(s,a).godhood.personalResonances[0].stage,'Foundation');assert.equal(plan(spark(),x).reason,'divine-capability');assert.equal(plan(s,x,c).reason,'divine-capability');
 const remote=structuredClone(s);remote.actors[a].location='elsewhere';assert.equal(plan(remote,x).reason,'divine-capability');const unknown=structuredClone(s);unknown.actors[a].knowledge=[];assert.equal(plan(unknown,x).reason,'divine-capability');const depleted=structuredClone(s);m(depleted).deu=0;assert.equal(plan(depleted,x).reason,'divine-essence');assert.throws(()=>validateGodhoodTarget(s,{...x,combat:{kind:'strike',opponent:c,damage:10,damageKind:'magical'}}),/invalid personal divine resonance/);
 const prior=m(s).deu,balance=stock(s),dp=s.divinities.god.dp,failed=act(s,x,a,false);assert.equal(failed.personalResonance,undefined);assert.equal(m(s).deu,prior-1000);assert.equal(stock(s),balance);
 const done=act(s,x);assert.deepEqual(done.personalResonance,{owner:a,name:'Echo of First Light',source:'spring',investment:2,remaining:balance,capacity:s.divineEssenceSources.spring.capacity});assert.equal(m(s).deu,prior-2000);assert.equal(stock(s),balance);assert.equal(s.divinities.god.dp,dp);assert.equal(r(s),2);assert.equal(m(s).domain,undefined);assert.equal(m(s).claim,undefined);
 s.history={proof:{result:{success:true,godhood:done}}};assert.equal(godhoodView(s,a).godhood.personalResonances[0].stage,'Emerging');assert.equal(godhoodView(s,a).godhood.personalResonances[0].sourcesExamined,1);assert.equal(godhoodView(s,c).godhood.personalResonances,undefined);
});

test('personal divine source examination is a registered exact-once native transaction and reports real measured essence',async()=>{
 const {view}=await import('./engine.mjs'),{actionWindows}=await import('./system-windows.mjs');
 const n=JSON.parse(JSON.stringify(nascent()).replaceAll('spring-fact','fact-spring').replaceAll('domain-fact','fact-domain')),s={...fixture('personal-divine-resonance'),revision:1,time:n.time,actors:{},targets:{},divinities:{god:{...n.divinities.god,origin:'traditional',revision:1}},divineFirmamentLaws:n.divineFirmamentLaws,divineFirmaments:{god:n.divineFirmaments.god},divineDomains:n.divineDomains,divineEssenceSources:n.divineEssenceSources,world:{gm:'gm',entities:{},facts:{}}};
 for(const id of ['god','custodian']){const x=n.actors[id];s.actors[id]={...x,controller:id==='god'?'player':'custodian-player',attribute:100,proficiency:2,living:{...ordinaryHuman(id),...x.living,...(id==='god'?{origin:'divine'}:{})}};}
 for(const [id,x] of Object.entries(n.world.facts)){s.world.entities[x.entityId]={kind:'object',name:x.entityId,summary:'Known divine structure',links:[],revision:1};s.world.facts[id]={...x,text:id,discovery:'narrative',revision:1};}
 validate(s);
 const target={location:'realm',progress:0,context:{actorId:'god',description:'Read the divine source through an individually interpreted spark',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:['fact-spring'],successFacts:['fact-spring-resonance']},godhoodUse:{law:'firm',mode:'spark',source:'spring',personal:{owner:'god',name:'Echo of First Light',investment:2}}};
 const reg=resolve(s,{requestId:'personal-resonance-register',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{facts:{'fact-spring-resonance':{entityId:'spring',kind:'fact',text:'The spring resonates with the god’s own spark.',discovery:'resolved'}},targets:{echo:target}}},'gm');assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));const ready=reg.state;
 const before=ready.divineFirmaments.god.deu,balance=ready.divineEssenceSources.spring.remaining,dp=ready.divinities.god.dp,request={requestId:'personal-resonance-use',campaignId:ready.campaignId,expectedRevision:ready.revision,rulesVersion:ready.rulesVersion,actorId:'god',targetId:'echo',intent:'attempt'};
 const out=resolve(ready,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(out.result.godhood.deuSpent,1000);assert.equal(out.result.godhood.personalResonance.remaining,balance);assert.equal(out.state.divineFirmaments.god.deu,before-1000);assert.equal(out.state.divineEssenceSources.spring.remaining,balance);assert.equal(out.state.divinities.god.dp,dp);assert.deepEqual(out.result.discovery.learned,['fact-spring-resonance']);assert.equal(out.state.divineFirmaments.god.domain,undefined);assert.equal(view(out.state,'god','player').godhood.personalResonances[0].stage,'Emerging');assert.deepEqual(resolve(out.state,request,'player'),out);assert.equal(actionWindows(out.result).windows.find(x=>x.kind==='godhood').rows.find(x=>x.label==='Observed essence').value,balance);validate(out.state);
});
