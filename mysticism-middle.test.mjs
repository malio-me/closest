import {test} from 'node:test';
import assert from 'node:assert/strict';
import {candidateMysticismLaw,withMiddleMysticism,mysticismTotal,registerMysticism,validateMysticism,validateMysticismTarget,prepareMysticism,applyMysticism,mysticismView} from './mysticism.mjs';
const a='a',g='god',b='b',site='shrine';
function setup(profile='F'){const actor=(location,knowledge=[])=>({location,mana:1000,knowledge,living:{health:{hp:10,maxHp:10,injuries:[]}}});const s={time:0,rng:1234,actors:{a:actor('temple',['fact-shrine']),god:actor('heaven',['fact-shrine']),b:actor('temple'),other:actor('heaven')},targets:{},divinities:{god:{dp:7}},world:{facts:{'fact-shrine':{kind:'fact',entityId:site}}}};registerMysticism(s,{mysticismLaws:{my:withMiddleMysticism(candidateMysticismLaw())},mysticismSites:{[site]:{law:'my',patron:g,location:'temple',fact:'fact-shrine'}},mysticismEnroll:{a:{law:'my',talent:{group:'faith',disciplines:['mysticism'],profile}}}});validateMysticism(s);return s;}
const t=(kind,extra={},location='temple')=>({location,progress:0,mysticism:{law:'my',kind,seconds:3,dc:12,...(kind==='assess'?{}:{site}),...extra}});
const petition=(purpose,beneficiary)=>t('petition',{purpose,...(beneficiary?{beneficiary}:{})});const answer=(kind='answer')=>t(kind,{subject:a},'heaven');
const plan=(s,x,who=a)=>prepareMysticism(s,{actorId:who,targetId:Object.keys(s.targets).find(k=>s.targets[k]===x)},x);
function act(s,x,who=a,success=true){validateMysticismTarget(s,x);const p=plan(s,x,who);assert.equal(p.reason,undefined,JSON.stringify({x,who,p}));assert.ok(s.actors[who].mana>=p.action.cost);s.actors[who].mana-=p.action.cost;s.time+=p.action.seconds;const r=applyMysticism(s,{actorId:who,targetId:Object.keys(s.targets).find(k=>s.targets[k]===x)},p,success);validateMysticism(s);return r;}
const m=s=>s.mysticism.a,grade=s=>m(s).proofs.length,approve=(s,purpose,beneficiary)=>{act(s,petition(purpose,beneficiary));act(s,answer(),g);};
function consecrate(s){approve(s,'communion');act(s,t('commune'));act(s,t('consecrate'));return s;}
function charge(s){while(m(s).charge<12)act(s,t('prepare-rite',{amount:3}));}
function bless(s){consecrate(s);charge(s);approve(s,'benediction');act(s,t('benediction'));return s;}
const use={location:'temple',progress:0,context:{actorId:a,seconds:5,cost:2,dc:12,uses:1,requiresKnowledge:[],successFacts:[]},mysticismUse:{law:'my',site}};
function rite(s,purpose,kind){charge(s);approve(s,purpose);act(s,t(kind));return s;}
function fourth(){const s=bless(setup('SS'));charge(s);approve(s,'intercession',b);act(s,t('offer-intercession'));act(s,t('accept-intercession'),b);return s;}
function vessel(){return rite(fourth(),'vessel','form-vessel');}
function manifest(){return rite(vessel(),'manifestation','manifest');}
function mission(s,id='mission',mode='legate',actorId=a,location='temple'){return s.targets[id]={...use,location,context:{...use.context,actorId},mysticismUse:{...use.mysticismUse,mode}};}
function authorise(s,id='mission'){act(s,t('petition',{purpose:'legate',mission:id}));act(s,answer(),g);}
function legate(){const s=manifest(),x=mission(s);authorise(s);act(s,x);return s;}
function sanctified(){return rite(legate(),'sanctification','sanctify');}
test('early law is unchanged; middle law opts in and preserves eighteen total Consecrations',()=>{const s=setup();assert.equal(mysticismView(s,a).mysticism.consecration.implementedThrough,8);assert.equal(mysticismTotal,18);assert.throws(()=>withMiddleMysticism(s.mysticismLaws.my));assert.throws(()=>validateMysticismTarget(s,t('petition',{purpose:'legate',mission:'missing'})));});
test('vessel requires fourth Consecration and independent approval; failure spends ten charge without evidence',()=>{const s=fourth();assert.ok(plan(s,t('form-vessel')).reason);charge(s);approve(s,'vessel');const n=m(s).charge;act(s,t('form-vessel'),a,false);assert.equal(m(s).charge,n-10);assert.equal(grade(s),4);charge(s);act(s,t('form-vessel'));assert.equal(grade(s),5);assert.equal(m(s).vessel.site,site);assert.ok(plan(s,t('form-vessel')).reason);});
test('manifestation costs charge, has finite uses and expires without losing earned grade',()=>{const s=manifest();assert.equal(grade(s),6);assert.equal(m(s).manifestation.remaining,3);const x=mission(s,'manifestation','manifestation');act(s,x,a,false);assert.equal(m(s).manifestation.remaining,2);act(s,x);assert.equal(m(s).manifestation.remaining,1);s.time=m(s).manifestation.until-2;assert.ok(plan(s,x).reason);s.time=m(s).manifestation.until;assert.equal(mysticismView(s,a).mysticism.manifestation.active,false);assert.equal(grade(s),6);rite(s,'manifestation','manifest');assert.equal(m(s).manifestation.remaining,3);});
test('manifestation can be dismissed remotely and only a new approved activation restores it',()=>{const s=manifest();s.actors.a.location='hill';act(s,t('dismiss-manifestation',{},'hill'));assert.equal(m(s).manifestation.remaining,0);assert.ok(plan(s,t('manifest')).reason);s.actors.a.location='temple';rite(s,'manifestation','manifest');assert.equal(m(s).manifestation.remaining,3);});
test('legate authority is scoped to the exact named registered mission and spent even on failure',()=>{const s=manifest(),x=mission(s),y=mission(s,'other-mission');authorise(s);assert.ok(plan(s,y).reason);act(s,x,a,false);assert.equal(grade(s),6);assert.equal(m(s).manifestation.remaining,2);assert.equal(s.mysticismRequests.a.status,'spent');assert.ok(plan(s,x).reason);authorise(s);act(s,x);assert.equal(grade(s),7);assert.equal(m(s).legate.mission,'mission');});
test('patron may withdraw approved petition before completion; unrelated actor cannot',()=>{const s=vessel();charge(s);approve(s,'manifestation');assert.ok(plan(s,answer('decline'),'other').reason);act(s,answer('decline'),g);assert.ok(plan(s,t('manifest')).reason);});
test('sanctification needs active manifestation and permission, consumes a use and cannot stack',()=>{const s=legate();charge(s);approve(s,'sanctification');const n=m(s).manifestation.remaining;act(s,t('sanctify'),a,false);assert.equal(m(s).manifestation.remaining,n-1);assert.equal(grade(s),7);charge(s);act(s,t('sanctify'));assert.equal(grade(s),8);assert.equal(m(s).sanctification.remaining,4);assert.ok(plan(s,t('sanctify')).reason);});
test('sanctification supports only eligible local practitioners and finite attempts, including failure',()=>{const s=sanctified(),x=mission(s,'sanctified','sanctified');assert.equal(plan(s,x).modifier,3);assert.ok(plan(s,x,b).reason);for(let i=0;i<4;i++)act(s,x,a,false);assert.equal(m(s).sanctification.remaining,0);assert.ok(plan(s,x).reason);assert.throws(()=>validateMysticismTarget(s,{...x,location:'hill'}));});
test('patron revocation ends active authority without erasing progress or granting DP',()=>{const s=sanctified(),x=t('revoke-authority',{subject:a},'heaven');assert.ok(plan(s,x,'other').reason);act(s,x,g);assert.equal(m(s).manifestation.remaining,0);assert.equal(m(s).sanctification.remaining,0);assert.equal(grade(s),8);assert.equal(s.divinities.god.dp,7);assert.ok(plan(s,x,g).reason);});
test('dead patron disables sustained power; corrupted capacity or mission evidence rejected',()=>{const s=sanctified(),x=mission(s,'sanctified','sanctified');s.actors.god.living.health.hp=0;assert.ok(plan(s,x).reason);assert.equal(mysticismView(s,a).mysticism.sanctification.active,false);m(s).legate.mission='fake';assert.throws(()=>validateMysticism(s),/invalid Mysticism actor/);});
test('a second eligible practitioner consumes the sanctifier’s shared site capacity rather than a private copy',()=>{const s=sanctified();s.actors.b.knowledge.push('fact-shrine');registerMysticism(s,{mysticismEnroll:{b:{law:'my',talent:{group:'faith',disciplines:['mysticism'],profile:'F'}}}});const x=mission(s,'guest','sanctified',b);assert.ok(plan(s,x,b).reason);act(s,petition('communion'),b);act(s,t('answer',{subject:b},'heaven'),g);act(s,t('commune'),b);act(s,t('consecrate'),b);const before=m(s).sanctification.remaining;act(s,x,b);assert.equal(m(s).sanctification.remaining,before-1);assert.equal(s.mysticism.b.sanctification,undefined);assert.equal(s.mysticism.b.proofs.length,2);});

test('earned personal manifestation and an independent mundane strike settle at the same local contact instant',async()=>{
 const {fixture,resolve,resolveEncounter,validate,inspectCombatComposition}=await import('./engine.mjs');
 const {ordinaryHuman}=await import('./living-actor.mjs');
 const native=manifest();
 const s={...fixture('sacred-contact'),revision:1,time:native.time,actors:{},targets:{},world:{gm:'gm',entities:{shrine:{kind:'site',name:'Shrine',summary:'Known sacred site',links:[],revision:1}},facts:{'fact-shrine':{kind:'fact',entityId:'shrine',text:'Known shrine',discovery:'narrative',revision:1}}},divinities:{god:{dp:7,origin:'traditional',revision:1}},mysticismLaws:native.mysticismLaws,mysticismSites:native.mysticismSites,mysticism:native.mysticism,mysticismRequests:native.mysticismRequests,mysticismBlessings:native.mysticismBlessings};
 for(const id of ['a','god','b']){
  const x=native.actors[id];
  s.actors[id]={...x,controller:id==='a'?'player':id==='b'?'world':'patron',attribute:100,proficiency:2,living:{...ordinaryHuman(id),...x.living,...(id==='god'?{origin:'divine'}:{})}};
  s.actors[id].living.health={hp:100,maxHp:100,injuries:[]};
 }
 for(const [i,id] of ['a','b'].entries())s.actors[id].combatCoordinates={location:'temple',x:i,y:0};
 s.actors.b.agency={personality:{ambition:40,diligence:60,caution:20,compassion:20,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},combatTactics:true};
 const request=(n,targetId)=>({requestId:'sacred-contact-'+n.revision,campaignId:n.campaignId,rulesVersion:n.rulesVersion,expectedRevision:n.revision,actorId:'a',targetId,intent:'attempt'});
 const strike=(id,opponent,seconds)=>({location:'temple',progress:0,context:{actorId:id,description:'Local contact',dc:1,cost:0,seconds,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent,damage:1,damageKind:'kinetic',repeatable:true,reach:2}});
 s.targets.probe=strike('a','b',1);
 validate(s);
 // A separate manufacturing branch spends the earned native capacity,
 // not patron DP, and records the exact native work in the unique item.
 {
  let n=structuredClone(s);
  n.economy={balances:{a:0},professions:{smith:{skills:['forging'],qualifications:[],levels:[{cp:0,title:'Smith'}]}}};
  n.actors.a.career={smith:{cp:0,skills:['forging'],qualifications:[],reputation:0,mastery:{forging:70}}};
  const reg=resolve(n,{requestId:'native-forge-definition',campaignId:n.campaignId,rulesVersion:n.rulesVersion,expectedRevision:n.revision,intent:'gm-register',inputs:{entities:{forgeSource:{kind:'site',name:'Forge stock',summary:'Finite stock',links:[]}},items:{ore:{name:'Ore',kind:'material',material:{grade:4,rarity:'uncommon',purity:90,condition:100,origin:'Local ore',form:'refined',properties:{hardness:90},traits:[]}},blade:{name:'Worked blade',kind:'weapon'},scrap:{name:'Scrap',kind:'material'}},stocks:{a:{},forgeSource:{ore:2}},recipes:{nativeForge:{inputs:{ore:1},outputs:{blade:1},tools:{},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:40,properties:{hardness:['ore']},native:[{system:'mysticism',subject:'shrine',minimum:6,application:'manifestation'}]}}},targets:{gatherOre:{location:'temple',progress:0,goods:{kind:'gather',item:'ore',vendor:'forgeSource',quantity:2,price:0,cost:0,seconds:1,dc:0,uses:1}},forgeNative:{location:'temple',progress:0,goods:{kind:'craft',recipe:'nativeForge',cost:2,seconds:5,dc:1,uses:2}}}}},'gm');assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));n=reg.state;
  const req=(x,targetId,intent)=>({requestId:'native-forge-'+x.revision,campaignId:x.campaignId,rulesVersion:x.rulesVersion,expectedRevision:x.revision,actorId:'a',targetId,intent});
  const gather=resolve(n,req(n,'gatherOre','gather'),'player');assert.equal(gather.result.status,'committed',JSON.stringify(gather.result));n=gather.state;
  const drained=structuredClone(n);drained.mysticism.a.charge=0;const rejected=resolve(drained,req(drained,'forgeNative','craft'),'player');assert.equal(rejected.result.status,'rejected');assert.equal(rejected.state,drained);
  const q=req(n,'forgeNative','craft'),out=resolve(n,q,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(out.result.manaDelta,-2);assert.equal(out.state.goods.stocks.a.ore,1);assert.equal(out.state.mysticism.a.charge,n.mysticism.a.charge-1);assert.equal(out.state.mysticism.a.manifestation.remaining,n.mysticism.a.manifestation.remaining-1);assert.deepEqual(out.state.mysticism.a.proofs,n.mysticism.a.proofs);assert.deepEqual(out.state.divinities,n.divinities);
  const made=out.result.inventory.creation;assert.deepEqual(made.nativeWork,{receipt:q.requestId,application:'manifestation',site:'shrine',charge:1});validate(out.state);assert.deepEqual(resolve(out.state,q,'player'),out);const forged=structuredClone(out.state);forged.goods.items[made.item].creationRecord.nativeWork.charge++;assert.throws(()=>validate(forged),/crafted item provenance/);
 }
 const opening=resolve(s,request(s,'probe'),'player');assert.equal(opening.result.status,'committed',JSON.stringify(opening.result));
 // Direct applications require no authored sacred combat target. The
 // previously approved manifestation pays each actual use.
 {
  const initial=structuredClone(opening.state);
  const attempt=(state,choice)=>{const p=inspectCombatComposition(state,'a','player',choice);assert.equal(p.ready,true,JSON.stringify(p));assert.equal(state.targets[p.targetId],undefined);const q={...request(state,p.targetId),inputs:p.inputs},out=resolve(state,q,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));validate(out.state);assert.deepEqual(resolve(out.state,q,'player'),out);return out;};
  const strikeChoice={sacredCast:{site:'shrine',opponent:'b',tempo:'quick',damageKind:'magical',investment:1}};
  const out=attempt(initial,strikeChoice);assert.equal(out.result.combat.opponent,'b');assert.equal(out.state.mysticism.a.manifestation.remaining,initial.mysticism.a.manifestation.remaining-1);assert.equal(out.state.actors.a.mana,initial.actors.a.mana-2);assert.deepEqual(out.state.mysticism.a.proofs,initial.mysticism.a.proofs);assert.deepEqual(out.state.divinities,initial.divinities);
  const guard=attempt(initial,{sacredCast:{site:'shrine',against:'spiritual',investment:1}});assert.equal(guard.state.mysticism.a.manifestation.remaining,initial.mysticism.a.manifestation.remaining-1);assert.ok(guard.state.actors.a.combatGuard);
  const exhausted=structuredClone(initial);exhausted.mysticism.a.manifestation.remaining=0;assert.equal(inspectCombatComposition(exhausted,'a','player',strikeChoice).ready,false);
 }
 // The same rite is an independent NPC's own resource. No authored
 // counter, new petition or access to patron DP is required.
 {
  let independent=structuredClone(s);delete independent.targets.probe;delete independent.actors.b.agency;independent.actors.b.controller='player';
  independent.actors.a.controller='world';independent.actors.a.agency={personality:{ambition:0,diligence:50,caution:100,compassion:20,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},combatTactics:true};
  independent.targets.assault=strike('b','a',1);independent.targets.assault.combat.damageKind='magical';
  const attack=n=>resolve(n,{...request(n,'assault'),actorId:'b'},'player');
  const hit=attack(independent);assert.equal(hit.result.status,'committed',JSON.stringify(hit.result));independent=hit.state;
  const q={...request(independent,'a'),intent:'npc-turn'},out=resolve(independent,q,'world');
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));assert.equal(out.result.combat.kind,'guard');assert.equal(out.state.actors.a.combatGuard.counter.system,'mysticism');assert.equal(out.state.actors.a.combatGuard.counter.against,'magical');
  assert.equal(out.state.mysticism.a.manifestation.remaining,independent.mysticism.a.manifestation.remaining-1);assert.equal(out.state.actors.a.mana,independent.actors.a.mana-2);assert.deepEqual(out.state.divinities,independent.divinities);assert.deepEqual(out.state.mysticismRequests,independent.mysticismRequests);validate(out.state);assert.deepEqual(resolve(out.state,q,'world'),out);
 }
 const n=opening.state;n.targets.reply=strike('b','a',5);
 n.targets.sacred={...strike('a','b',5),mysticismUse:{law:'my',site:'shrine',mode:'manifestation'},combat:{...strike('a','b',5).combat,damageKind:'magical',scaling:'native'}};
 n.mysticism.a.manifestation.remaining=1;
 n.actors.b.agency.goals=[{id:'reply',targetId:'reply',intent:'attempt',motive:'survival',priority:100,repeat:true,done:false}];
 validate(n);
 const q=request(n,'sacred'),out=resolveEncounter(n,q,'player');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.combat.exchange?.simultaneous,true,JSON.stringify(out.result));
 assert.equal(out.state.time,n.time+5);assert.equal(out.state.revision,n.revision+2);
 assert.equal(out.state.mysticism.a.manifestation.remaining,0);
 assert.equal(out.state.mysticism.a.charge,n.mysticism.a.charge);assert.deepEqual(out.state.divinities,n.divinities);
 assert.deepEqual(out.state.mysticism.a.proofs,n.mysticism.a.proofs);validate(out.state);
 assert.deepEqual(resolveEncounter(out.state,q,'player'),{state:out.state,result:out.result});
});
