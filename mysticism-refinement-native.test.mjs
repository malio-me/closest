import {test} from 'node:test';
import assert from 'node:assert/strict';
import {growEmbodiedHealth,growEndurance} from './physical-health.mjs';
import {candidateMysticismLaw,withMiddleMysticism,mysticismTotal,registerMysticism,validateMysticism,validateMysticismTarget,prepareMysticism,applyMysticism,mysticismView} from './mysticism.mjs';
const a='a',g='god',b='b',site='shrine';
function setup(profile='F',refined=true,current=false){const actor=(location,knowledge=[])=>({location,mana:1000,knowledge,living:{health:{hp:10,maxHp:10,injuries:[]}}});const s={...(current?{embodiedAscension:true}:{}),time:0,rng:1234,actors:{a:actor('temple',['shrine-fact']),god:actor('heaven',['shrine-fact']),b:actor('temple'),other:actor('heaven')},targets:{},divinities:{god:{dp:7}},world:{facts:{'shrine-fact':{kind:'fact',entityId:site}}}};registerMysticism(s,{mysticismLaws:{my:refined?withMysticismRefinement(withMysticismIdentity(withTranscendentMysticism(withApexMysticism(withAdvancedMysticism(withMiddleMysticism(candidateMysticismLaw())))))):withMiddleMysticism(candidateMysticismLaw())},mysticismSites:{[site]:{law:'my',patron:g,location:'temple',fact:'shrine-fact'}},mysticismEnroll:{a:{law:'my',talent:{group:'faith',disciplines:['mysticism'],profile},...(refined?{focus:'mercy'}:{})}}});validateMysticism(s);return s;}
const t=(kind,extra={},location='temple')=>({location,progress:0,mysticism:{law:'my',kind,seconds:3,dc:12,...(kind==='assess'?{}:{site}),...extra}});
const petition=(purpose,beneficiary)=>t('petition',{purpose,...(beneficiary?{beneficiary}:{})});const answer=(kind='answer')=>t(kind,{subject:a},'heaven');
const plan=(s,x,who=a)=>prepareMysticism(s,{actorId:who,targetId:Object.keys(s.targets).find(k=>s.targets[k]===x)},x);
function act(s,x,who=a,success=true){validateMysticismTarget(s,x);const p=plan(s,x,who);assert.equal(p.reason,undefined,JSON.stringify({x,who,p}));assert.ok(s.actors[who].mana>=p.action.cost);s.actors[who].mana-=p.action.cost;s.time+=p.action.seconds;const before=s.embodiedAscension?structuredClone(s):null;const r=applyMysticism(s,{actorId:who,targetId:Object.keys(s.targets).find(k=>s.targets[k]===x)},p,success);if(before){for(const id of new Set([who,...(success&&p.kind==='accept-intercession'?[p.source]:[])])){growEmbodiedHealth(before,s,id);growEndurance(before,s,id);}}validateMysticism(s);return r;}
const m=s=>s.mysticism.a,grade=s=>m(s).proofs.length,approve=(s,purpose,beneficiary)=>{act(s,petition(purpose,beneficiary));act(s,answer(),g);};
function consecrate(s){approve(s,'communion');act(s,t('commune'));act(s,t('consecrate'));return s;}
function charge(s){while(m(s).charge<12)act(s,t('prepare-rite',{amount:3}));}
function bless(s){consecrate(s);charge(s);approve(s,'benediction');act(s,t('benediction'));return s;}
const use={location:'temple',progress:0,context:{actorId:a,seconds:5,cost:2,dc:12,uses:1,requiresKnowledge:[],successFacts:[]},mysticismUse:{law:'my',site}};
function rite(s,purpose,kind){charge(s);approve(s,purpose);act(s,t(kind));return s;}
function fourth(s=setup('SS')){bless(s);charge(s);approve(s,'intercession',b);act(s,t('offer-intercession'));act(s,t('accept-intercession'),b);return s;}
function vessel(s){return rite(fourth(s),'vessel','form-vessel');}
function manifest(s){return rite(vessel(s),'manifestation','manifest');}
function mission(s,id='mission',mode='legate',actorId=a,location='temple'){return s.targets[id]={...use,location,context:{...use.context,actorId},mysticismUse:{...use.mysticismUse,mode}};}
function authorise(s,id='mission'){act(s,t('petition',{purpose:'legate',mission:id}));act(s,answer(),g);}
function legate(state){const s=manifest(state),x=mission(s);authorise(s);act(s,x);return s;}
function sanctified(s){return rite(legate(s),'sanctification','sanctify');}

import {withMysticismRefinement,withMysticismIdentity,withAdvancedMysticism,withApexMysticism,withTranscendentMysticism} from './mysticism.mjs';
test('actual I–IV authority and beneficiary consent stay independent while sacred capacity scales',()=>{
 const legacy=fourth(setup('F',false)),low=fourth(setup()),high=fourth(setup('SS'));
 for(const s of [legacy,low,high]){assert.equal(grade(s),4);assert.equal(s.mysticismBlessings.b.status,'ready');assert.equal(s.divinities.god.dp,7);}
 assert.deepEqual(m(high).proofs,m(legacy).proofs);assert.equal(mysticismView(legacy,a).mysticism.charge.capacity,18);assert.equal(mysticismView(low,a).mysticism.charge.capacity,18);assert.equal(mysticismView(high,a).mysticism.charge.capacity,54);assert.ok(m(high).charge<54);validateMysticism(JSON.parse(JSON.stringify(high)));
});
test('first manifestation retains full cost, renewed manifestation requires new approval and retains finite uses',()=>{
 const s=vessel();charge(s);approve(s,'manifestation');assert.equal(plan(s,t('manifest')).charge,8);act(s,t('manifest'));assert.equal(grade(s),6);assert.equal(m(s).manifestation.remaining,6);
 const x=mission(s,'manifestation','manifestation');act(s,x,a,false);assert.equal(m(s).manifestation.remaining,5);act(s,t('dismiss-manifestation'));charge(s);assert.ok(plan(s,t('manifest')).reason);approve(s,'manifestation');assert.equal(plan(s,t('manifest')).charge,7);const before=m(s).charge;act(s,t('manifest'),a,false);assert.equal(m(s).charge,before-7);assert.equal(m(s).manifestation.remaining,0);charge(s);act(s,t('manifest'));assert.equal(m(s).manifestation.remaining,6);
});
test('actual VIII sanctuary keeps a single shared counter and patron revocation',()=>{
 const s=sanctified();assert.equal(grade(s),8);assert.equal(m(s).sanctification.remaining,8);s.actors.b.knowledge.push('shrine-fact');registerMysticism(s,{mysticismEnroll:{b:{law:'my',talent:{group:'guest',disciplines:['mysticism'],profile:'F'},focus:'vessel'}}});
 act(s,petition('communion'),b);act(s,t('answer',{subject:b},'heaven'),g);act(s,t('commune'),b);act(s,t('consecrate'),b);const x=mission(s,'guest','sanctified',b),before=m(s).sanctification.remaining;act(s,x,b,false);assert.equal(m(s).sanctification.remaining,before-1);assert.equal(s.mysticism.b.sanctification,undefined);act(s,t('revoke-authority',{subject:a},'heaven'),g);assert.equal(m(s).sanctification.remaining,0);assert.ok(plan(s,x,b).reason);assert.equal(grade(s),8);assert.equal(s.divinities.god.dp,7);
});

test('earned mercy amplifies healing but retains petition, consent, actual charge and structural injury',()=>{
 const s=sanctified(),h=s.actors.b.living.health;h.maxHp=100;h.hp=10;h.injuries=[{id:'scar'}];
 function heal(id){return s.targets[id]=t('perform-miracle',{subject:a,patient:b,purpose:'miracle'});}
 function approveHeal(id){charge(s);act(s,t('petition',{purpose:'miracle',mission:id}));act(s,answer(),g);act(s,t('offer-miracle',{mission:id}));}
 function accept(id){act(s,t('accept-miracle',{mission:id}),b);}
 const first=heal('heal');approveHeal('heal');assert.ok(plan(s,first).reason);accept('heal');const r=act(s,first);assert.equal(r.hpRestored,20);assert.equal(h.hp,30);assert.equal(grade(s),9);assert.deepEqual(h.injuries,[{id:'scar'}]);
 const second=heal('repeat');approveHeal('repeat');assert.ok(plan(s,second).reason);accept('repeat');const before=m(s).charge,u=m(s).sanctification.remaining;act(s,second,a,false);assert.equal(h.hp,30);assert.equal(m(s).charge,before-12);assert.equal(m(s).sanctification.remaining,u-1);assert.ok(plan(s,second).reason);
 const third=heal('third');approveHeal('third');accept('third');const result=act(s,third);assert.equal(result.hpRestored,70);assert.equal(h.hp,100);assert.deepEqual(h.injuries,[{id:'scar'}]);assert.equal(s.divinities.god.dp,7);
});

test('attained sanctuary repeatedly protects its owner at scaled capacity and consumes only available permission',async()=>{
 const {protectSacredExposure,sacredProtectionCapacity}=await import('./mysticism-apex.mjs');
 const {mysticismAscension}=await import('./mysticism-refinement.mjs');
 const s=sanctified(setup('SS',true,true));
 const own=m(s),l=s.mysticismLaws.my,uses=own.sanctification.remaining,charge=own.charge;
 // The actual shrine fact is already known from the approved consecration.
 const scene={location:'temple',combatImpact:true},impact={onSuccess:{damage:10000,damageKind:'spiritual'}};
 const snapshot=JSON.stringify(s),capacity=sacredProtectionCapacity(s,a,'spiritual');assert.equal(capacity,40*mysticismAscension(s,l,own));assert.equal(sacredProtectionCapacity(s,a,'kinetic'),0);assert.equal(sacredProtectionCapacity(s,b,'spiritual'),0);assert.equal(JSON.stringify(s),snapshot);
 const first=protectSacredExposure(s,a,scene,impact,true);assert.equal(first.report.absorbed,capacity);
 assert.equal(first.report.absorbed,40*mysticismAscension(s,l,own));assert.equal(own.sanctification.remaining,uses-1);
 const second=protectSacredExposure(s,a,scene,impact,true);assert.equal(second.report.absorbed,first.report.absorbed);assert.equal(own.sanctification.remaining,uses-2);assert.equal(own.charge,charge);
 const reserved=protectSacredExposure(s,a,{...scene,committedContactSanctificationUses:own.sanctification.remaining},impact,true);assert.equal(reserved.report,undefined);assert.equal(own.sanctification.remaining,uses-2);
 validateMysticism(s);
});
test('embodied consecration grows the sacred vessel without manufacturing patron approval or charge',async ctx=>{
 const {embodiedCapability}=await import('./native-durability.mjs');
 const curve=[];
 for(let n=1;n<=4;n++){
  const s=setup('F',true,true),h=s.actors.a.living.health;Object.assign(h,{hp:100,maxHp:100});assert.equal(embodiedCapability(s,a).force,1);
  assert.ok(plan(s,t('commune')).reason);assert.ok(plan(s,t('prepare-rite',{amount:3})).reason);
  if(n===1){approve(s,'communion');act(s,t('commune'));}if(n===2)consecrate(s);if(n===3)bless(s);if(n===4)fourth(s);
  validateMysticism(s);
  assert.equal(grade(s),n);assert.equal(s.divinities.god.dp,7);
  const body=embodiedCapability(s,a),capacity=mysticismView(s,a).mysticism.charge.capacity;
  const depleted=structuredClone(s);m(depleted).charge=0;assert.deepEqual(embodiedCapability(depleted,a),body);
  if(n===1)assert.equal(capacity,0);if(n===4)assert.equal(s.mysticismBlessings.b.status,'ready');
  curve.push({grade:n,force:body.force,hp:h.maxHp,stamina:h.maxStamina,capacity});
 }
 assert.deepEqual(curve.map(x=>x.force),[2,5,12,28]);for(const key of ['hp','stamina','capacity'])for(let i=1;i<curve.length;i++)assert.ok(curve[i][key]>curve[i-1][key],key+JSON.stringify(curve));
 ctx.diagnostic(JSON.stringify({mysticismScaling:curve}));
});
