import {test} from 'node:test';
import assert from 'node:assert/strict';
import {growEmbodiedHealth,growEndurance} from './physical-health.mjs';
import {candidateGodhoodLaw,divineRanks,divineReferenceDEU,firmamentCounts,firmamentPositions,registerGodhood,validateGodhood,validateGodhoodTarget,prepareGodhood,applyGodhood,godhoodView} from './godhood.mjs';
const a='god',b='custodian',c='rival';
function setup(profile='F',refined=true,current=false){const actor=(knowledge=[])=>({location:'realm',mana:100,knowledge,living:{health:{hp:100,maxHp:100,injuries:[]}}});const s={...(current?{embodiedAscension:true}:{}),time:0,rng:1234,actors:{god:actor(['spring-fact','domain-fact']),rival:actor(['spring-fact','domain-fact']),custodian:actor(['domain-fact']),other:actor()},divinities:{god:{dp:75},rival:{dp:20}},targets:{},world:{facts:{'spring-fact':{kind:'fact',entityId:'spring'},'domain-fact':{kind:'fact',entityId:'hearth'}}}};registerGodhood(s,{divineFirmamentLaws:{firm:refined?withGodhoodRefinement(withGodhoodIdentity(withApexGodhood(withAdvancedGodhood(withMiddleGodhood(candidateGodhoodLaw()))))):candidateGodhoodLaw()},divineFirmamentEnroll:{god:{law:'firm',talent:{group:'divine',disciplines:['godhood'],profile},...(refined?{focus:'construction'}:{})},rival:{law:'firm',talent:{group:'divine',disciplines:['godhood'],profile:'F'},...(refined?{focus:'essence'}:{})}},divineEssenceSources:{spring:{law:'firm',location:'realm',fact:'spring-fact',capacity:1000000000}},divineDomains:{hearth:{law:'firm',location:'realm',fact:'domain-fact',concept:'hearth',custodian:b}}});validateGodhood(s);return s;}
const t=(kind,extra={},location='realm')=>({location,progress:0,godhood:{law:'firm',kind,seconds:3,dc:12,...extra}});
const gather=(amount=100000)=>t('draw-essence',{subject:'spring',amount}),open=subject=>t('open-position',{subject}),petition=t('petition-domain',{subject:'hearth'}),accept=(claimant=a,kind='acknowledge-domain')=>t(kind,{subject:'hearth',claimant}),anchor=t('anchor-existence',{subject:'hearth'});
const use=(actorId=a,mode='domain')=>({location:'realm',progress:0,context:{actorId,description:'Demonstrate a bounded hearth capability',dc:12,seconds:5,cost:2,uses:1,requiresKnowledge:['domain-fact'],successFacts:[]},godhoodUse:{law:'firm',domain:'hearth',mode}});
const m=(s,who=a)=>s.divineFirmaments[who],r=(s,who=a)=>m(s,who).proofs.length,stock=s=>s.divineEssenceSources.spring.remaining,plan=(s,x,who=a)=>prepareGodhood(s,{actorId:who},x);
function act(s,x,who=a,success=true){validateGodhoodTarget(s,x);const p=prepareGodhood(s,{actorId:who,targetId:Object.keys(s.targets).find(k=>s.targets[k]===x)},x);assert.equal(p.reason,undefined,JSON.stringify({p,x,who}));assert.ok(s.actors[who].mana>=p.action.cost);s.actors[who].mana-=p.action.cost;s.time+=p.action.seconds;const before=s.embodiedAscension?structuredClone(s):null;const result=applyGodhood(s,{actorId:who,targetId:Object.keys(s.targets).find(k=>s.targets[k]===x)},p,success);if(before){growEmbodiedHealth(before,s,who);growEndurance(before,s,who);}validateGodhood(s);return result;}
function fill(s,who=a){const cap=godhoodView(s,who).godhood.essence.capacity;while(m(s,who).deu<cap)act(s,gather(s.divineFirmamentLaws.firm.sourceDrawMax),who);}
const one=['axis-identity','axis-essence','channel-1','channel-2','node-1','node-2','essence-1'],two=['axis-domain','facet-1','channel-3','node-3'],three=['axis-anchoring','channel-4','node-4','interface-1','anchor-1'];
function spark(s=setup(),who=a){fill(s,who);act(s,t('ignite-spark'),who);return s;}
function nascent(s=setup(),who=a){spark(s,who);for(const k of one)act(s,open(k),who);act(s,t('stabilize-circulation'),who);fill(s,who);return s;}
function acknowledged(s=setup(),who=a){nascent(s,who);for(const k of two)act(s,open(k),who);act(s,petition,who);act(s,accept(who),b);return s;}
function lesser(s=setup(),who=a){acknowledged(s,who);act(s,use(who),who);fill(s,who);return s;}
function established(s=setup()){lesser(s);for(const k of three)act(s,open(k));act(s,anchor);return s;}

import {withGodhoodRefinement,withGodhoodIdentity,withMiddleGodhood,withAdvancedGodhood,withApexGodhood} from './godhood.mjs';
test('actual I–IV trajectory keeps independent domain authority and reference curve with correlated essence',()=>{
 const old=established(setup('F',false)),low=established(setup()),high=established(setup('SS'));
 for(const s of [old,low,high]){assert.equal(r(s),4);assert.equal(m(s).claim.status,'spent');assert.equal(s.divinities.god.dp,75);assert.equal(godhoodView(s,a).godhood.firmament.total,1179);}
 assert.deepEqual(m(high).proofs,m(old).proofs);assert.deepEqual(m(high).open,m(old).open);assert.equal(godhoodView(old,a).godhood.essence.capacity,1000000);assert.equal(godhoodView(low,a).godhood.essence.capacity,1000000);assert.equal(godhoodView(high,a).godhood.essence.capacity,3000000);assert.ok(m(high).deu<3000000);validateGodhood(JSON.parse(JSON.stringify(high)));
});
test('native draw moves exact finite essence, never Divinity Points, even at high aptitude',()=>{
 const s=spark(setup('SS'));const sourceBefore=stock(s),before=m(s).deu;act(s,gather(),a,false);assert.equal(stock(s),sourceBefore);assert.equal(m(s).deu,before);const p=plan(s,gather());act(s,gather());assert.equal(stock(s),sourceBefore-p.gain);assert.equal(m(s).deu,before+p.gain);assert.equal(s.divinities.god.dp,75);
});
test('native paid batch failure and success; dependent nodes and first proof remain gated',()=>{
 const s=spark(setup('SS'));fill(s);const x=t('open-firmament-batch',{positions:['axis-identity','axis-essence'],seconds:4});const before=m(s).deu;assert.equal(plan(s,x).deu,200);act(s,x,a,false);assert.equal(m(s).deu,before-200);assert.equal(m(s).open.includes('axis-identity'),false);act(s,x);assert.ok(x.godhood.positions.every(k=>m(s).open.includes(k)));assert.equal(r(s),1);assert.ok(plan(s,t('stabilize-circulation')).reason);assert.ok(plan(s,x).reason);
});
test('earned domain and anchor efficiencies cannot substitute for independent custodian acknowledgement',()=>{
 const s=nascent(setup('SS'));for(const k of two)act(s,open(k));act(s,petition);assert.ok(plan(s,use()).reason);act(s,accept(),b);assert.equal(plan(s,use()).deu,1000);act(s,use());assert.equal(plan(s,use()).deu,750);fill(s);for(const k of three)act(s,open(k));act(s,anchor);assert.equal(plan(s,use(a,'anchor')).deu,1500);act(s,use(a,'anchor'));assert.equal(s.divinities.god.dp,75);
});

import {middlePositions} from './godhood-middle.mjs';
test('native V–VII reserve transfer, full first proofs and paid manifestation/delegation',async()=>{
 const s=lesser(setup('SS',true,true)),early=structuredClone(s);for(const k of three)act(s,open(k));act(s,anchor);const op=(kind,extra={})=>t(kind,{subject:'hearth',...extra}),steps=n=>{for(const [k,v] of Object.entries(middlePositions))if(v[0]===n)act(s,open(k));};
 fill(s);steps(4);act(s,op('form-reservoir'));assert.equal(m(s).reservoir.balance,0);
 const before=m(s).deu;act(s,op('deposit-domain',{amount:600000}));assert.equal(m(s).deu,before-600000);assert.equal(m(s).reservoir.balance,600000);assert.ok(plan(s,op('deposit-domain',{amount:1})).reason);
 const pre=m(s).deu;act(s,op('withdraw-domain',{amount:20000}));assert.equal(m(s).deu,pre+20000);assert.equal(m(s).reservoir.balance,580000);assert.equal(r(s),5);
 fill(s);steps(5);const authority=s.targets.authority=use(a,'authority');assert.equal(prepareGodhood(s,{actorId:a,targetId:'authority'},authority).deu,25000);act(s,authority);assert.equal(r(s),6);assert.equal(prepareGodhood(s,{actorId:a,targetId:'authority'},authority).deu,18750);
 fill(s);steps(6);assert.equal(plan(s,op('manifest-authority')).deu,200000);act(s,op('manifest-authority'));assert.equal(r(s),7);assert.equal(m(s).manifestation.remaining,8);
 const x=use(a,'manifestation'),preUse=m(s).deu;act(s,x,a,false);assert.equal(m(s).deu,preUse-3750);assert.equal(m(s).manifestation.remaining,7);
 s.actors.other.knowledge.push('domain-fact');const guest=s.targets.guest={...use('other','delegated'),godhoodUse:{law:'firm',domain:'hearth',mode:'delegated',source:a}};
 act(s,op('offer-delegation',{mission:'guest'}));const accept=op('accept-delegation',{mission:'guest'});assert.ok(plan(s,accept,a).reason);act(s,accept,'other');const preGrant=m(s).deu;act(s,guest,'other',false);assert.equal(m(s).deu,preGrant-5000);assert.equal(m(s).manifestation.remaining,6);assert.equal(m(s).delegation.status,'spent');
 act(s,op('dismiss-authority'));assert.equal(plan(s,op('manifest-authority')).deu,150000);act(s,op('manifest-authority'));assert.equal(m(s).manifestation.remaining,8);assert.equal(s.divinities.god.dp,75);
 const {protectDivineManifestation,divineProtectionCapacity}=await import('./godhood-middle.mjs');assert.equal(s.actors[a].living.health.maxHp,100+25*(1536-1));assert.equal(s.actors[a].living.health.maxStamina,100+10*(1536-1)*5);fill(s);const charge=m(s).deu,proofs=[...m(s).proofs];act(s,op('fortify-manifestation'));assert.equal(m(s).deu,charge-25000);assert.equal(m(s).manifestation.guard,true);
 const scene={location:'realm',combatImpact:true},hit={onSuccess:{damage:100000,damageKind:'spiritual'}};
 const snapshot=JSON.stringify(s),capacity=divineProtectionCapacity(s,a,'spiritual');assert.ok(capacity>40);assert.equal(divineProtectionCapacity(s,a,'kinetic'),0);assert.equal(JSON.stringify(s),snapshot);
 assert.equal(protectDivineManifestation(s,a,{...scene,committedContactDivineUses:8},hit,true).report,undefined);assert.equal(JSON.stringify(s),snapshot);
 const protectedHit=protectDivineManifestation(s,a,scene,hit,true);assert.equal(protectedHit.report.absorbed,capacity);assert.equal(divineProtectionCapacity(s,a,'spiritual'),0);assert.equal(m(s).manifestation.guard,false);assert.equal(m(s).manifestation.remaining,7);assert.equal(m(s).deu,charge-25000);assert.equal(protectDivineManifestation(s,a,scene,hit,true).report,undefined);assert.deepEqual(m(s).proofs,proofs);assert.equal(s.divinities.god.dp,75);validateGodhood(s);
 // Exercise the same actually earned early and advanced divine openings
 // through the current GM host. No additional rank or essence is seeded.
 const {currentFixture,validate,inspectCombatComposition,nativeProgressionOptions}=await import('./engine.mjs');
 const {ordinaryHuman}=await import('./living-actor.mjs');
 const {runGmBatch,reconcileGmBatch}=await import('./gm-turn.mjs');
 const install=(n)=>{const f={...currentFixture('g01-divine'),...JSON.parse(JSON.stringify(n).replaceAll('spring-fact','fact-spring').replaceAll('domain-fact','fact-domain')),revision:1,history:{}};f.world.gm='gm';f.world.entities={};
  for(const [id,x] of Object.entries(f.actors)){x.controller=id==='god'?'player':'defender';x.attribute=id==='god'?100:10;x.proficiency=0;x.living={...ordinaryHuman(id),...x.living,...(f.divinities[id]?{origin:'divine'}:{})};}
  for(const d of Object.values(f.divinities))Object.assign(d,{origin:'traditional',revision:1});
  for(const [id,x] of Object.entries(f.world.facts)){f.world.entities[x.entityId]={kind:'object',name:x.entityId,summary:'Known native location',links:[],revision:1};f.world.facts[id]={...x,text:id,discovery:'narrative',revision:1};}
  for(const t of Object.values(f.targets))if(t.context)t.context.description='Known divine demonstration';
  f.world.entities.peer={kind:'person',name:'Rival',summary:'Known local opponent',links:[{kind:'actor',id:'other'}],revision:1};f.world.facts['fact-peer']={entityId:'peer',kind:'fact',text:'Known opponent',discovery:'narrative',revision:1};f.actors.god.knowledge.push('fact-peer');f.actors.god.combatCoordinates={location:'realm',x:0,y:0};f.actors.other.combatCoordinates={location:'realm',x:1,y:0};validate(f);return f;};
 const host=(n,action)=>{const batch={campaignId:n.campaignId,actorId:a,expectedRevision:n.revision,steps:[{principal:'player',action,options:{worldTurns:0}}]},out=runGmBatch(n,batch);assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.steps[0].success,true);assert.deepEqual(reconcileGmBatch(out.state,batch,'gm').steps,out.result.steps);assert.equal(runGmBatch(out.state,batch).state,out.state);validate(out.state);return {state:out.state,r:out.state.history[action.requestId].result};};
 const rq=(n,id,intent='attempt',inputs)=>({requestId:'g01-divine-'+n.revision,campaignId:n.campaignId,rulesVersion:n.rulesVersion,expectedRevision:n.revision,actorId:a,targetId:id,intent,...(inputs?{inputs}:{})});
 const cast=(n,mode,investment=1)=>{const spec={divineCast:{domain:'hearth',mode,opponent:'other',tempo:'quick',damageKind:'magical',investment}},p=inspectCombatComposition(n,a,'player',spec);assert.ok(p.ready,JSON.stringify(p));const out=host(n,rq(n,p.targetId,'attempt',p.inputs));assert.equal(out.state.divineFirmaments.god.deu,n.divineFirmaments.god.deu-out.r.godhood.deuSpent);assert.deepEqual(out.state.divinities,n.divinities);assert.deepEqual(out.state.divineFirmaments.god.proofs,n.divineFirmaments.god.proofs);return out;};
 const lower=install(early),higher=install(s),first=cast(lower,'domain'),later=cast(higher,'domain'),higherAuthority=cast(higher,'authority'),manifested=cast(higher,'manifestation'),invested=cast(higher,'manifestation',2);
 assert.ok(later.r.combat.offense.potentialDamage>first.r.combat.offense.potentialDamage);assert.equal(later.r.godhood.deuSpent,first.r.godhood.deuSpent);assert.ok(higherAuthority.r.combat.offense.potentialDamage>later.r.combat.offense.potentialDamage);assert.equal(manifested.state.divineFirmaments.god.manifestation.remaining,higher.divineFirmaments.god.manifestation.remaining-1);assert.equal(invested.r.godhood.deuSpent,2*manifested.r.godhood.deuSpent);assert.equal(invested.state.divineFirmaments.god.manifestation.remaining,higher.divineFirmaments.god.manifestation.remaining-2);
 const recover=nativeProgressionOptions(higherAuthority.state,a,'player').find(x=>x.kind==='withdraw-domain');assert.ok(recover,JSON.stringify(higherAuthority.state.divineFirmaments.god));const recovered=host(higherAuthority.state,rq(higherAuthority.state,recover.targetId,recover.intent));assert.ok(recovered.state.divineFirmaments.god.deu>higherAuthority.state.divineFirmaments.god.deu);assert.equal(recovered.state.divineFirmaments.god.deu-higherAuthority.state.divineFirmaments.god.deu,higherAuthority.state.divineFirmaments.god.reservoir.balance-recovered.state.divineFirmaments.god.reservoir.balance);
 console.log('G01 divine '+JSON.stringify({first:first.r.combat.offense,later:later.r.combat.offense,authority:higherAuthority.r.combat.offense,manifested:manifested.r.combat.offense,invested:invested.r.combat.offense,costs:[first.r.godhood.deuSpent,later.r.godhood.deuSpent,higherAuthority.r.godhood.deuSpent,manifested.r.godhood.deuSpent,invested.r.godhood.deuSpent],withdrawn:recovered.state.divineFirmaments.god.deu-higherAuthority.state.divineFirmaments.god.deu}));
});

test('formed early firmament scales the divine body but preserves finite essence and independent domain authority',async ctx=>{
 const {embodiedCapability}=await import('./native-durability.mjs');
 const {nativeOffense}=await import('./combat-offense.mjs');
 const curve=[];
 for(let n=1;n<=4;n++){
  const s=setup('F',true,true),h=s.actors[a].living.health;assert.equal(embodiedCapability(s,a).force,1);
  if(n===1)spark(s);if(n===2)nascent(s);if(n===3)lesser(s);if(n===4)established(s);
  validateGodhood(s);
  const body=embodiedCapability(s,a),capacity=godhoodView(s,a).godhood.essence.capacity;
  assert.equal(r(s),n);assert.equal(capacity,divineReferenceDEU[n-1]);assert.equal(s.divinities.god.dp,75);
  const depleted=structuredClone(s);m(depleted).deu=0;assert.deepEqual(embodiedCapability(depleted,a),body);
  if(n<3)assert.ok(plan(s,use()).reason);
  if(n===4){
   fill(s);const x={...use(a,'anchor'),combat:{kind:'strike',opponent:c,damage:1,damageKind:'magical',scaling:'native'}};
   const p=plan(s,use(a,'anchor'));assert.ok(p.deu>0);
   const revised=nativeOffense(s,a,x,{godhood:p}),legacy=structuredClone(s);delete legacy.embodiedAscension;
   const original=nativeOffense(legacy,a,x,{godhood:p});assert.ok(revised.bonus>original.bonus,JSON.stringify({revised,original}));
   const paid=m(s).deu;act(s,use(a,'anchor'));assert.equal(m(s).deu,paid-p.deu);
  }
  curve.push({rank:n,force:body.force,hp:h.maxHp,stamina:h.maxStamina,essence:capacity});
 }
 assert.deepEqual(curve.map(x=>x.force),[4,12,32,96]);for(const key of ['hp','stamina','essence'])for(let i=1;i<curve.length;i++)assert.ok(curve[i][key]>curve[i-1][key],key+JSON.stringify(curve));
 ctx.diagnostic(JSON.stringify({godhoodScaling:curve}));
});
