import {test} from 'node:test';
import assert from 'node:assert/strict';
import {registerJustice,validateJustice,prepareJustice,applyJustice,justiceView} from './justice.mjs';
const actor=()=>({knowledge:['law-fact'],living:{health:{hp:100,maxHp:100}}});
const context=actorId=>({location:'port',progress:0,context:{actorId,uses:1,requiresKnowledge:['law-fact']}});
function setup(){
 const s={time:0,revision:1,history:{},actors:{seller:actor(),inspector:actor(),judge:actor(),outsider:actor()},world:{facts:{'law-fact':{entityId:'court'}}},organisations:{court:{roles:{inspect:{permissions:['command']},judge:{permissions:['appoint']}},members:{inspector:{role:'inspect'},judge:{role:'judge'}}}},economy:{balances:{seller:10,court:20}},targets:{sale:{location:'port',progress:0,goods:{kind:'sell',uses:1,price:8}},investigate:context('inspector'),adjudicate:context('judge'),pay:context('seller')}};
 registerJustice(s,{justiceLaws:{law:{jurisdiction:'court',location:'port',fact:'law-fact',fine:6}},justiceActions:{sale:{law:'law',kind:'offense'},investigate:{law:'law',kind:'investigate',offense:'sale'},adjudicate:{law:'law',kind:'adjudicate',offense:'sale'},pay:{law:'law',kind:'pay',offense:'sale'}}});validateJustice(s);return s;
}
const q=(actorId,targetId,intent='attempt')=>({actorId,targetId,intent,requestId:targetId});
function act(s,who,id,result={success:true}){
 const request=q(who,id,id==='sale'?'sell':'attempt');assert.equal(prepareJustice(s,request),null);s.revision++;s.time++;
 if(id==='sale')s.targets.sale.goods.uses=0;
 const justice=applyJustice(s,request,result);s.history[id]={result:{...result,justice,revision:s.revision}};validateJustice(s);return justice;
}
const sold=()=>{const s=setup();act(s,'seller','sale',{success:true,inventory:{kind:'sell'}});return s;};
test('justice registration cannot retroactively criminalise a completed sale; cases require matching action receipts',()=>{
 const s=sold();assert.equal(justiceView(s,'outsider').justiceCases,undefined);assert.equal(justiceView(s,'inspector').justiceCases,undefined);
 assert.throws(()=>registerJustice(s,{justiceActions:{sale:{law:'law',kind:'offense'}}}),/registration/);
 const damaged=structuredClone(s);delete damaged.history.sale;assert.throws(()=>validateJustice(damaged),/receipt/);
 const tampered=structuredClone(s);tampered.justiceCases.sale.suspect='outsider';assert.throws(()=>validateJustice(tampered),/receipt/);
});
test('judgment requires independent officials and unpaid fines persist without fabricated debt settlement',()=>{
 const s=sold();assert.equal(prepareJustice(s,q('judge','adjudicate')).reason,'justice-capability');assert.equal(prepareJustice(s,q('seller','investigate')).reason,'justice-capability');
 act(s,'inspector','investigate');assert.equal(justiceView(s,'inspector').justiceCases[0].status,'investigated');act(s,'judge','adjudicate');assert.equal(s.economy.balances.seller,10);
 s.economy.balances.seller=5;assert.equal(prepareJustice(s,q('seller','pay')).reason,'justice-funds');assert.equal(s.justiceCases.sale.status,'assessed');assert.equal(s.economy.balances.court,20);
 s.economy.balances.seller=10;act(s,'seller','pay');assert.equal(s.economy.balances.seller,4);assert.equal(s.economy.balances.court,26);assert.equal(prepareJustice(s,q('seller','pay')).reason,'justice-capability');
});

import {justiceOptions,justiceGoals} from './justice.mjs';
test('one local shared court procedure can handle separate cases without revealing unknown audit leads',()=>{
 const s=setup();
 s.world.facts['audit-lead']={entityId:'court'};s.actors.inspector.location=s.actors.judge.location=s.actors.seller.location='port';
 s.actors.inspector.knowledge.push('audit-lead');
 s.justiceActions.sale.lead='audit-lead';
 s.targets.sale2=structuredClone(s.targets.sale);
 s.justiceActions.sale2={law:'law',kind:'offense',lead:'audit-lead'};
 for(const [key,kind] of [['investigate','investigate'],['adjudicate','adjudicate'],['pay','pay']]){
  delete s.targets[key].context.actorId;s.targets[key].context.sharedJustice=true;delete s.justiceActions[key].offense;
 }
 validateJustice(s);
 for(const key of ['sale','sale2']){
  s.targets[key].goods.uses=0;s.revision++;s.time++;
  const request=q('seller',key,'sell'),result={success:true,inventory:{kind:'sell'}};
  s.history[key]={result:{...result,justice:applyJustice(s,request,result),revision:s.revision}};
 }
 const procedure=(who,targetId,caseId)=>{
  const request={...q(who,targetId),inputs:{justiceCase:caseId}};
  assert.equal(prepareJustice(s,request),null);s.revision++;s.time++;return applyJustice(s,request,{success:true});
 };
 assert.equal(justiceOptions(s,'inspector').length,2);
 const unknown=structuredClone(s);unknown.actors.inspector.knowledge=['law-fact'];assert.deepEqual(justiceOptions(unknown,'inspector'),[]);
 assert.equal(prepareJustice(s,{...q('inspector','investigate'),inputs:{justiceCase:'missing'}}).reason,'justice-capability');
 assert.equal(prepareJustice(s,{...q('seller','adjudicate'),inputs:{justiceCase:'sale'}}).reason,'justice-capability');
 for(const key of ['sale','sale2']){
  procedure('inspector','investigate',key);procedure('judge','adjudicate',key);
 }
 s.economy.balances.seller=12;
 for(const key of ['sale','sale2'])procedure('seller','pay',key);
 assert.equal(s.economy.balances.court,32);assert.equal(s.economy.balances.seller,0);assert.deepEqual(justiceOptions(s,'seller'),[]);validateJustice(s);
});

test('voluntary fine settlement competes with personal development but remains disposition and funds dependent',()=>{
 const s=sold();act(s,'inspector','investigate');act(s,'judge','adjudicate');
 delete s.targets.pay.context.actorId;s.targets.pay.context.sharedJustice=true;delete s.justiceActions.pay.offense;
 const a=s.actors.seller;a.location='port';a.agency={personality:{ambition:82,diligence:85,caution:63,compassion:68,sociability:61}};
 validateJustice(s);
 const [g]=justiceGoals(s,'seller');assert.equal(g.motive,'growth');assert.equal(g.priority,100);assert.equal(g.inputs.justiceCase,'sale');
 a.agency.personality.caution=10;assert.deepEqual(justiceGoals(s,'seller'),[]);
 a.agency.personality.caution=63;s.economy.balances.seller=5;assert.deepEqual(justiceGoals(s,'seller'),[]);
 assert.equal(s.justiceCases.sale.status,'assessed');assert.equal(s.economy.balances.court,20);
});


test('statutory mitigation is a one-time voluntary petition with independent review and exact reduced or original settlement',()=>{
 const setupReview=()=>{
  const s=sold();act(s,'inspector','investigate');act(s,'judge','adjudicate');
  s.actors.reviewer=actor();s.actors.reviewer.location=s.actors.seller.location='port';
  s.actors.reviewer.agency={personality:{diligence:80,compassion:80,caution:60}};
  s.actors.seller.agency={personality:{diligence:80,caution:70}};
  s.organisations.crown={roles:{sovereign:{permissions:['appoint']}},members:{reviewer:{role:'sovereign'}}};
  s.justiceLaws.law.review={jurisdiction:'crown',fine:3};
  for(const [key,kind] of [['petition','petition-relief'],['grant','grant-relief'],['deny','deny-relief'],['pay','pay']]){
   s.targets[key]={location:'port',progress:0,context:{sharedJustice:true,uses:1,requiresKnowledge:['law-fact'],description:kind,seconds:1}};
   s.justiceActions[key]={law:'law',kind};
  }
  s.economy.balances.seller=4;validateJustice(s);return s;
 };
 const request=(who,targetId)=>({...q(who,targetId),inputs:{justiceCase:'sale'}});
 const run=(s,who,targetId)=>{const r=request(who,targetId);assert.equal(prepareJustice(s,r),null);s.revision++;s.time++;const result=applyJustice(s,r,{success:true});validateJustice(s);return result;};
 for(const grant of [true,false]){
  const s=setupReview();assert.equal(justiceView(s,'reviewer').justiceCases,undefined);
  assert.ok(justiceGoals(s,'seller').some(g=>g.targetId==='petition'));assert.ok(!justiceGoals(s,'seller').some(g=>g.targetId==='pay'));
  assert.equal(prepareJustice(s,request('reviewer','grant')).reason,'justice-capability');
  run(s,'seller','petition');assert.equal(s.justiceCases.sale.status,'appealed');assert.equal(s.economy.balances.court,20);
  assert.equal(justiceView(s,'reviewer').justiceCases[0].status,'appealed');assert.equal(justiceView(s,'outsider').justiceCases,undefined);
  assert.equal(prepareJustice(s,request('judge','grant')).reason,'justice-capability');
  assert.equal(prepareJustice(s,request('seller','pay')).reason,'justice-capability');
  s.actors.reviewer.agency.personality.compassion=grant?80:10;
  assert.deepEqual(justiceGoals(s,'reviewer').map(g=>g.targetId),[grant?'grant':'deny']);
  const wealth=structuredClone(s);wealth.economy.balances.seller=100;assert.deepEqual(justiceGoals(wealth,'reviewer').map(g=>g.targetId),[grant?'grant':'deny']);
  const ruling=run(s,'reviewer',grant?'grant':'deny');assert.equal(ruling.fine,grant?3:6);
  assert.equal(s.justiceCases.sale.relief,grant);assert.equal(s.justiceCases.sale.receipt,'sale');
  assert.equal(prepareJustice(s,request('seller','petition')).reason,'justice-capability');
  assert.equal(prepareJustice(s,request('reviewer','deny')).reason,'justice-capability');
  if(!grant){assert.equal(prepareJustice(s,request('seller','pay')).reason,'justice-funds');s.economy.balances.seller=6;}
  run(s,'seller','pay');assert.equal(s.economy.balances.court,grant?23:26);assert.equal(s.economy.balances.seller,grant?1:0);
  assert.equal(prepareJustice(s,request('seller','pay')).reason,'justice-capability');
  assert.equal(justiceView(s,'seller').justiceCases[0].fine,grant?3:6);
  const forged=structuredClone(s);forged.justiceCases.sale.reviewer='judge';assert.throws(()=>validateJustice(forged),/review/);
 }
});


import {validateContext} from './world-registry.mjs';
test('shared contextual registration accepts statutory review procedures while retaining every contextual gate',()=>{
 const s=setup();
 s.world.facts['fact-law']={entityId:'court',kind:'fact'};
 s.justiceLaws.law.fact='fact-law';
 s.organisations.crown={roles:{},members:{}};
 s.justiceLaws.law.review={jurisdiction:'crown',fine:3};
 for(const kind of ['investigate','adjudicate','pay','petition-relief','grant-relief','deny-relief']){
  const target={location:'port',progress:0,context:{sharedJustice:true,description:kind,dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:['fact-law'],successFacts:[]}};
  s.targets[kind]=target;s.justiceActions[kind]={law:'law',kind};
  assert.doesNotThrow(()=>validateContext(s,target));
  target.context.actorId='seller';assert.throws(()=>validateContext(s,target),/contextual attempt|shared justice/);delete target.context.actorId;
  s.justiceActions[kind].offense='sale';assert.throws(()=>validateContext(s,target),/shared justice/);delete s.justiceActions[kind].offense;
 }
 const bogus=s.targets['grant-relief'];s.justiceActions['grant-relief'].kind='offense';assert.throws(()=>validateContext(s,bogus),/shared justice/);
});


test('optional overdue collection requires real judgment, local independent authority and protected funds; appeals reset grace',()=>{
 const s=setup();
 s.justiceLaws.law.enforcement={graceSeconds:60,reserveCoins:3};s.justiceLaws.law.review={jurisdiction:'crown',fine:3};
 s.actors.reviewer=actor();s.organisations.crown={roles:{sovereign:{permissions:['appoint']}},members:{reviewer:{role:'sovereign'}}};
 for(const a of Object.values(s.actors))a.location='port';
 for(const [target,kind] of [['collect','collect-fine'],['petition','petition-relief'],['grant','grant-relief']]){
  s.targets[target]={location:'port',progress:0,context:{sharedJustice:true,description:kind,seconds:1,uses:1,requiresKnowledge:['law-fact'],successFacts:[]}};s.justiceActions[target]={law:'law',kind};
 }
 const request=(who,targetId)=>({...q(who,targetId),inputs:{justiceCase:'sale'}});
 const run=(who,targetId)=>{const req=request(who,targetId);assert.equal(prepareJustice(s,req),null);s.revision++;s.time++;const result={success:true,revision:s.revision};result.justice=applyJustice(s,req,result);s.history[req.requestId]={result};validateJustice(s);return result.justice;};
 // Existing private procedures do not require an input case key.
 s.targets.adjudicate.context.seconds=1;
 act(s,'seller','sale',{success:true,inventory:{kind:'sell'}});act(s,'inspector','investigate');const assessed=act(s,'judge','adjudicate');
 assert.equal(assessed.dueAt,s.time+60);assert.equal(prepareJustice(s,request('inspector','collect')).reason,'justice-capability');
 s.time=assessed.dueAt;assert.equal(justiceView(s,'seller').justiceCases[0].overdue,true);
 assert.equal(prepareJustice(s,request('judge','collect')).reason,'justice-capability');assert.equal(prepareJustice(s,request('outsider','collect')).reason,'justice-capability');
 s.actors.seller.location='away';assert.equal(prepareJustice(s,request('inspector','collect')).reason,'justice-capability');s.actors.seller.location='port';
 s.economy.balances.seller=8;assert.equal(prepareJustice(s,request('inspector','collect')).reason,'justice-funds');
 s.economy.balances.seller=10;s.actors.seller.agency={livelihood:{coinReserve:5}};assert.equal(prepareJustice(s,request('inspector','collect')).reason,'justice-funds');
 run('seller','petition');assert.equal(prepareJustice(s,request('inspector','collect')).reason,'justice-capability');
 const relief=run('reviewer','grant');assert.equal(relief.fine,3);assert.equal(relief.dueAt,s.time+60);assert.equal(prepareJustice(s,request('inspector','collect')).reason,'justice-capability');
 s.time=relief.dueAt;const collected=run('inspector','collect');assert.equal(collected.status,'paid');assert.equal(collected.collectedFrom,'seller');assert.equal(s.economy.balances.seller,7);assert.equal(s.economy.balances.court,23);
 assert.equal(prepareJustice(s,request('inspector','collect')).reason,'justice-capability');assert.equal(prepareJustice(s,q('seller','pay')).reason,'justice-capability');validateJustice(JSON.parse(JSON.stringify(s)));
 const invalid=structuredClone(s);invalid.justiceCases.sale.collection.actor='outsider';assert.throws(()=>validateJustice(invalid),/collection receipt/);
});
