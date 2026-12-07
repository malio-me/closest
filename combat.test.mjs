import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validateCombat,prepareCombat,activeCombatGuard,applyCombatGuard,incomingCombat,combatView} from './combat.mjs';
import {applyPhysical} from './physical-health.mjs';
import {applyManaBarrier} from './arcane-refinement.mjs';
const actor=()=>({location:'yard',attribute:14,proficiency:2,mana:100,living:{health:{hp:100,maxHp:100,injuries:[]}}});
const ctx=(actorId,combat)=>({location:'yard',progress:0,context:{actorId,cost:3,seconds:5,dc:1,uses:1,requiresKnowledge:[],successFacts:[],description:'Combat action'},combat});
function setup(){return {time:0,revision:0,actors:{a:actor(),b:actor()},targets:{strike:ctx('a',{kind:'strike',opponent:'b',damage:30,damageKind:'kinetic',injury:{site:'arm',description:'Bruised arm',blocks:['grip']}}),guard:ctx('b',{kind:'guard',mode:'brace'})}};}
const q=(actorId,targetId)=>({actorId,targetId,intent:'attempt'}),plan=(s,k,a)=>prepareCombat(s,q(a,k),s.targets[k],5);
function guard(s,success=true){const p=plan(s,'guard','b');assert.equal(p.reason,undefined);s.time+=5;s.revision++;s.actors.b.mana-=3;s.targets.guard.context.uses=0;s.targets.guard.progress=Number(success);applyCombatGuard(s,q('b','guard'),p,success);validateCombat(s);}
test('opponent defence derives from its own attribute and proficiency, not attacker rank',()=>{const s=setup();validateCombat(s);assert.equal(plan(s,'strike','a').dc,14);s.actors.b.attribute=26;assert.equal(plan(s,'strike','a').dc,20);s.actors.b.location='elsewhere';assert.equal(plan(s,'strike','a').reason,'combat-opponent-unavailable');s.actors.b.location='yard';s.actors.b.living.health.hp=0;assert.equal(plan(s,'strike','a').reason,'combat-opponent-unavailable');});
test('brace is paid, owned, single-use and changes actual incoming damage, not attacker health',()=>{const s=setup();guard(s);assert.equal(s.actors.b.mana,97);assert.equal(combatView(s,'b').combatGuard.mode,'brace');assert.equal(combatView(s,'a').combatGuard,undefined);const p=plan(s,'strike','a');assert.equal(p.dc,14);const h=applyPhysical(s.actors.b,incomingCombat(s,p,true),true);assert.equal(h.hpDelta,-20);assert.equal(s.actors.b.living.health.hp,80);assert.equal(s.actors.a.living.health.hp,100);assert.equal(s.actors.b.living.health.injuries[0].blocks[0],'grip');assert.equal(activeCombatGuard(s,'b'),null);validateCombat(s);});
test('evade affects defence and is consumed on a miss; failed and expired guards give no benefit',()=>{const s=setup();s.targets.guard.combat.mode='evade';guard(s);const p=plan(s,'strike','a');assert.equal(p.dc,18);assert.equal(incomingCombat(s,p,false),null);assert.equal(s.actors.b.living.health.hp,100);assert.equal(combatView(s,'b').combatGuard,undefined);const x=setup();guard(x,false);assert.equal(activeCombatGuard(x,'b'),null);const y=setup();guard(y);y.time=31;assert.equal(plan(y,'strike','a').guard,null);y.time=5;y.actors.b.location='other';assert.equal(activeCombatGuard(y,'b'),null);});
test('trusted definitions reject self-strikes, unregistered fatal targets, mixed damage owners and fabricated guard',()=>{const s=setup();s.targets.strike.combat.opponent='a';assert.throws(()=>validateCombat(s),/strike/);s.targets.strike.combat.opponent='b';s.targets.strike.combat.fatal=true;assert.throws(()=>validateCombat(s),/strike/);delete s.targets.strike.combat.fatal;s.targets.strike.physical={onSuccess:{damage:1}};assert.throws(()=>validateCombat(s),/target/);delete s.targets.strike.physical;s.actors.b.combatGuard={targetId:'guard',mode:'brace',until:30,revision:1};assert.throws(()=>validateCombat(s),/guard state/);});
test('injury blocks only required functions; nonlethal defeat uses existing health ownership',()=>{const s=setup();s.actors.a.living.health.injuries.push({id:'old',site:'arm',description:'Old wound',blocks:['grip']});s.targets.strike.combat.requires=['grip'];assert.equal(plan(s,'strike','a').reason,'combat-capability');s.targets.strike.combat.requires=['focus'];s.targets.strike.combat.damage=200;const p=plan(s,'strike','a'),h=applyPhysical(s.actors.b,incomingCombat(s,p,true),true);assert.equal(h.hp,0);assert.equal(h.incapacitated,true);assert.equal(h.fatal,undefined);});
test('actual native mana barrier absorbs magical opponent damage from defender reserve only',()=>{const s=setup();s.targets.strike.combat.damageKind='magical';s.arcane={b:{law:'ac',circle:5,stability:100,barrier:{remaining:140,until:300}}};s.arcaneLaws={ac:{refinementLaw:{version:1}}};const p=plan(s,'strike','a'),hit=incomingCombat(s,p,true);const barrier=applyManaBarrier(s,'b',{location:'yard'},hit,true,'SS');assert.equal(barrier.report.absorbed,16);assert.equal(barrier.report.manaSpent,32);const h=applyPhysical(s.actors.b,barrier.plan,true);assert.equal(h.hpDelta,-14);assert.equal(s.actors.a.mana,100);assert.equal(s.actors.b.mana,68);assert.equal(s.arcane.b.barrier.remaining,124);});

test('location-bound combat movement and contact use the same paid action clock',async()=>{
 const {fixture,resolve,validate,view}=await import('./engine.mjs');
 const {ordinaryHuman}=await import('./living-actor.mjs');
 const {emptyWorld}=await import('./world-registry.mjs');
 let s=fixture();s.world=emptyWorld('gm');
 const body=(name,controller,x)=>({controller,location:'yard',attribute:50,proficiency:0,mana:0,knowledge:[],living:ordinaryHuman(name),combatCoordinates:{location:'yard',x,y:0}});
 s.actors.a=body('Attacker','player',0);s.actors.b=body('Defender','defender',12);
 for(const a of Object.values(s.actors))Object.assign(a.living.health,{stamina:100,maxStamina:100});
 const target=(actorId,combat,seconds=1)=>({location:'yard',progress:0,context:{actorId,description:'Spatial combat action',cost:1,seconds,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},combat});
 s.targets.close=target('a',{kind:'reposition',from:{x:0,y:0},to:{x:10,y:0},repeatable:true});
 s.targets.withdraw=target('b',{kind:'reposition',from:{x:12,y:0},to:{x:20,y:0},repeatable:true});
 s.targets.hit=target('a',{kind:'strike',opponent:'b',damage:10,damageKind:'kinetic',reach:2,repeatable:true},2);
 const request=(targetId,actorId='a')=>({requestId:'space-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId,intent:'attempt',targetId});
 validate(s);
 const rejected=resolve(s,request('hit'),'player');assert.equal(rejected.result.reason,'combat-out-of-reach');assert.equal(rejected.state,s);
 assert.equal(view(s,'a','player').combatOptions.find(x=>x.targetId==='close').seconds,10);
 const move=request('close'),out=resolve(s,move,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.elapsed,10);assert.equal(out.result.staminaDelta,-3);assert.equal(out.result.manaDelta,0);assert.deepEqual(out.result.combat.to,{x:10,y:0});s=out.state;validate(s);
 assert.deepEqual(resolve(s,move,'player'),out);assert.equal(s.actors.a.combatCoordinates.x,10);assert.equal(s.actors.b.combatCoordinates.x,12);
 const hit=resolve(s,request('hit'),'player');assert.equal(hit.result.status,'committed',JSON.stringify(hit.result));assert.equal(hit.result.combat.hit,true);assert.equal(hit.result.combat.contact.distance,2);assert.equal(hit.result.combat.contact.at,12);assert.equal(hit.result.combat.damage,10);s=hit.state;validate(s);
 const retreat=resolve(s,request('withdraw','b'),'defender');assert.equal(retreat.result.status,'committed',JSON.stringify(retreat.result));assert.equal(retreat.result.elapsed,8);s=retreat.state;validate(s);
 assert.equal(s.actors.b.combatCoordinates.x,20);
 assert.equal(resolve(s,request('hit'),'player').result.reason,'combat-out-of-reach');
 assert.equal(resolve(s,request('close'),'player').result.reason,'combat-position-unavailable');
 const invalid=structuredClone(s);invalid.actors.a.combatCoordinates.x=Infinity;assert.throws(()=>validate(invalid),/combat coordinates/);
});

test('observed spatial threat permits an independent NPC to choose a paid approach',async()=>{
 const {fixture,resolve,validate,nextNpcTurn}=await import('./engine.mjs');
 const {ordinaryHuman}=await import('./living-actor.mjs');
 const {emptyWorld}=await import('./world-registry.mjs');
 let s=fixture();s.world=emptyWorld('gm');
 const actor=(name,controller,x)=>({controller,location:'yard',attribute:50,proficiency:0,mana:0,knowledge:[],living:ordinaryHuman(name),combatCoordinates:{location:'yard',x,y:0}});
 s.actors.a=actor('Archer','player',0);s.actors.b=actor('Swordsman','world',12);
 for(const a of Object.values(s.actors))Object.assign(a.living.health,{stamina:100,maxStamina:100});
 s.actors.b.agency={personality:{ambition:90,diligence:60,caution:10,compassion:20,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},combatTactics:true};
 const target=(actorId,combat)=>({location:'yard',progress:0,context:{actorId,description:'Spatial encounter',cost:1,seconds:1,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},combat});
 s.targets.arrow=target('a',{kind:'strike',opponent:'b',damage:1,damageKind:'kinetic',reach:20,repeatable:true});
 s.targets.sword=target('b',{kind:'strike',opponent:'a',damage:5,damageKind:'kinetic',reach:2,repeatable:true});
 s.targets.approach=target('b',{kind:'reposition',from:{x:12,y:0},to:{x:2,y:0},repeatable:true});
 s.targets.away=target('b',{kind:'reposition',from:{x:12,y:0},to:{x:22,y:0},repeatable:true});
 validate(s);assert.equal(nextNpcTurn(s,'world'),null);
 const fire=resolve(s,{requestId:'fire',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'attempt',targetId:'arrow'},'player');
 assert.equal(fire.result.status,'committed',JSON.stringify(fire.result));s=fire.state;validate(s);
 const turn=nextNpcTurn(s,'world');assert.ok(turn);
 const moved=resolve(s,turn,'world');assert.equal(moved.result.status,'committed',JSON.stringify(moved.result));assert.equal(moved.result.npcAction.targetId,'approach');assert.equal(moved.result.elapsed,10);assert.equal(moved.result.staminaDelta,-3);assert.equal(moved.state.actors.b.combatCoordinates.x,2);validate(moved.state);
 assert.deepEqual(resolve(moved.state,turn,'world'),moved);
});

test('independent earlier defence and movement affect a prepared strike on the shared clock',async()=>{
 const {currentFixture:fixture,resolve,validate}=await import('./engine.mjs');
 const {ordinaryHuman}=await import('./living-actor.mjs');
 const {emptyWorld}=await import('./world-registry.mjs');
 const {prepareGameplay,reconcileGameplay}=await import('./gameplay.mjs');
 const run=mode=>{
  let s=fixture('exchange');s.world=emptyWorld('gm');
  const body=(name,controller,x,attribute)=>({controller,location:'yard',attribute,proficiency:0,mana:0,knowledge:[],living:ordinaryHuman(name),combatCoordinates:{location:'yard',x,y:0}});
  s.actors.a=body('Attacker','player',0,50);s.actors.b=body('Defender','world',2,10);
  for(const a of Object.values(s.actors))Object.assign(a.living.health,{stamina:100,maxStamina:100});
  s.actors.b.agency={personality:{ambition:20,diligence:60,caution:90,compassion:20,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},combatTactics:true};
  const target=(actorId,combat,seconds)=>({location:'yard',progress:0,context:{actorId,description:'Local exchange',cost:1,seconds,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{...combat,repeatable:true}});
  s.targets.probe=target('a',{kind:'strike',opponent:'b',damage:45,damageKind:'kinetic',reach:2},1);
  s.targets.heavy=target('a',{kind:'strike',opponent:'b',damage:30,damageKind:'kinetic',reach:2,tempo:'heavy'},8);
  s.targets.response=mode==='brace'?target('b',{kind:'guard',mode:'brace'},2):target('b',{kind:'reposition',from:{x:2,y:0},to:{x:6,y:0}},1);
  const request=targetId=>({requestId:targetId,campaignId:s.campaignId,expectedRevision:s.revision,actorId:'a',intent:'attempt',targetId,rulesVersion:s.rulesVersion});
  const probe=resolve(s,request('probe'),'player');assert.equal(probe.result.success,true);s=probe.state;validate(s);
  if(mode==='brace'){
   // An unrestricted autonomous turn prefers the explicitly prioritised
   // twelve-second strike, but that cannot answer an eight-second contact.
   s.targets.deliberate=target('b',{kind:'strike',opponent:'a',damage:40,damageKind:'kinetic',reach:2},12);
   // Use a retaliation-oriented personality for this specimen; the
   // cautious retreat specimen keeps its original independent motives.
   Object.assign(s.actors.b.agency.personality,{ambition:90,caution:10});
   s.actors.b.agency.goals.push({id:'deliberate',intent:'attempt',targetId:'deliberate',motive:'growth',priority:100,repeat:true,done:false});
   validate(s);
   const ordinary=resolve(s,{...request('ordinary-choice'),actorId:'b',intent:'npc-turn',targetId:'b'},'world');
   assert.equal(ordinary.result.status,'committed');
   assert.equal(ordinary.result.combat.kind,'strike');
   assert.equal(ordinary.state.time,s.time+12);
  }
  const q=request('heavy'),before=JSON.stringify(s),snap={revision:'one',text:before};
  const write=prepareGameplay(snap,q,'player',{worldTurns:1});assert.equal(write.kind,'write');assert.equal(JSON.stringify(s),before);
  const n=JSON.parse(write.after);validate(n);
  const r=n.history.heavy.result,exchange=r.combat.exchange;
  assert.equal(n.revision,s.revision+2);assert.equal(exchange.startedAt,s.time);assert.equal(exchange.scheduledAt,s.time+8);
  assert.equal(n.actors.a.living.health.stamina,s.actors.a.living.health.stamina-8);
  if(mode==='brace'){
   assert.equal(exchange.reaction.kind,'guard');assert.equal(exchange.reaction.at,s.time+2);
   assert.equal(n.targets.deliberate.progress,0);
   assert.equal(n.actors.b.living.health.stamina,s.actors.b.living.health.stamina-5);
   assert.equal(r.combat.damage,20);assert.equal(n.time,s.time+8);assert.equal(r.combat.contact.at,n.time);
  }else{
   assert.equal(exchange.reaction.kind,'reposition');assert.equal(exchange.reaction.at,s.time+4);assert.equal(r.combat.interrupted,'combat-out-of-reach');assert.equal(r.roll,null);assert.equal(r.combat.damage,0);assert.equal(n.time,s.time+4);assert.equal(n.actors.b.living.health.hp,s.actors.b.living.health.hp);
  }
  const committed={revision:'two',text:write.after};assert.equal(reconcileGameplay(committed,q,'player').status,'committed');
  const replay=prepareGameplay(committed,q,'player',{worldTurns:1});assert.equal(replay.kind,'result');assert.deepEqual(replay.result,r);
 };
 run('brace');run('retreat');
});

test('equal-time reciprocal ordinary strikes both reach contact even when the first journaled blow incapacitates',async()=>{
 const {currentFixture:fixture,resolve,validate}=await import('./engine.mjs');
 const {ordinaryHuman}=await import('./living-actor.mjs');
 const {emptyWorld}=await import('./world-registry.mjs');
 const {prepareGameplay,reconcileGameplay}=await import('./gameplay.mjs');
 let s=fixture('simultaneous');s.world=emptyWorld('gm');
 const actor=(name,controller,x,attribute)=>({controller,location:'yard',attribute,proficiency:0,mana:100,knowledge:[],living:ordinaryHuman(name),combatCoordinates:{location:'yard',x,y:0}});
 s.actors.a=actor('Challenger','player',0,50);s.actors.b=actor('Rival','world',2,54);
 for(const a of Object.values(s.actors))Object.assign(a.living.health,{stamina:100,maxStamina:100});
 s.actors.b.agency={personality:{ambition:90,diligence:60,caution:10,compassion:20,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},combatTactics:true};
 const target=(actorId,opponent,damage,seconds)=>({location:'yard',progress:0,context:{actorId,description:'Reciprocal strike',cost:1,seconds,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent,damage,damageKind:'kinetic',reach:2,repeatable:true}});
 s.targets.probe=target('a','b',1,1);s.targets.clash=target('a','b',120,5);s.targets.response=target('b','a',120,5);
 const req=targetId=>({requestId:targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'attempt',targetId});
 const probe=resolve(s,req('probe'),'player');assert.equal(probe.result.status,'committed');s=probe.state;validate(s);
 const q=req('clash'),write=prepareGameplay({revision:'one',text:JSON.stringify(s)},q,'player',{worldTurns:1});
 assert.equal(write.kind,'write');const n=JSON.parse(write.after);validate(n);
 const receipt=n.history.clash.result;assert.equal(receipt.combat.exchange.simultaneous,true);
 assert.equal(receipt.combat.contact.at,s.time+5);assert.equal(receipt.combat.exchange.reaction.at,s.time+5);
 assert.equal(n.time,s.time+5);assert.equal(n.revision,s.revision+2);assert.equal(n.actors.a.living.health.hp,0);
 assert.ok(Number.isInteger(receipt.roll));assert.equal(receipt.combat.interrupted,undefined);
 assert.equal(n.actors.a.living.health.stamina,s.actors.a.living.health.stamina-5);
 assert.equal(n.actors.b.living.health.stamina,s.actors.b.living.health.stamina-5);
 assert.equal(reconcileGameplay({revision:'two',text:write.after},q,'player').action.elapsed,5);
 assert.deepEqual(prepareGameplay({revision:'two',text:write.after},q,'player',{worldTurns:1}).result,receipt);
});

test('independent NPCs can compose a paid local defence or finish a known corridor from an intermediate position',async()=>{
 const {currentFixture:fixture,resolve,validate,nextNpcTurn}=await import('./engine.mjs');
 const {ordinaryHuman}=await import('./living-actor.mjs');
 const {emptyWorld}=await import('./world-registry.mjs');
 const {prepareGameplay,reconcileGameplay}=await import('./gameplay.mjs');
 const setup=mode=>{
  let s=fixture('contextual-response');s.world=emptyWorld('gm');
  const actor=(name,controller,x,attribute)=>({controller,location:'yard',attribute,proficiency:0,mana:0,knowledge:[],living:ordinaryHuman(name),combatCoordinates:{location:'yard',x,y:0}});
  s.actors.a=actor('Attacker','player',0,50);s.actors.b=actor('Defender','world',2,10);
  for(const x of Object.values(s.actors))Object.assign(x.living.health,{stamina:100,maxStamina:100});
  s.actors.b.agency={personality:{ambition:20,diligence:60,caution:90,compassion:20,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},combatTactics:true};
  const target=(actorId,combat,seconds)=>({location:'yard',progress:0,context:{actorId,description:'Local exchange',cost:1,seconds,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{...combat,repeatable:true}});
  s.targets.probe=target('a',{kind:'strike',opponent:'b',damage:mode==='movement'?45:1,damageKind:'kinetic',reach:2},1);
  s.targets.heavy=target('a',{kind:'strike',opponent:'b',damage:30,damageKind:'kinetic',tempo:'heavy',reach:2},8);
  if(mode==='movement'){
   s.targets.corridor=target('b',{kind:'reposition',from:{x:0,y:0},to:{x:8,y:0}},8);
   s.world.entities['yard-route']={kind:'place',name:'Yard route',summary:'An open directed passage.',links:[],revision:s.revision};
   s.world.facts['fact-yard-route']={entityId:'yard-route',text:'The yard passage leads east.',kind:'fact',discovery:'narrative',revision:s.revision};
   s.targets.corridor.context.requiresKnowledge=['fact-yard-route'];s.actors.b.knowledge.push('fact-yard-route');
  }
  const req=(state,targetId)=>({requestId:targetId,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:'a',intent:'attempt',targetId});
  const probe=resolve(s,req(s,'probe'),'player');assert.equal(probe.result.success,true);s=probe.state;validate(s);
  return {s,q:req(s,'heavy')};
 };
 for(const mode of ['defence','movement']){
  const {s,q}=setup(mode),before=JSON.stringify(s),turn=nextNpcTurn(s,'world');
  assert.ok(turn);assert.equal(JSON.stringify(s),before);
  const ordinary=resolve(s,turn,'world');assert.equal(ordinary.result.status,'committed');validate(ordinary.state);
  assert.equal(ordinary.result.combat.kind,mode==='defence'?'guard':'reposition');
  const write=prepareGameplay({revision:'one',text:before},q,'player',{worldTurns:1});assert.equal(write.kind,'write');assert.equal(JSON.stringify(s),before);
  const n=JSON.parse(write.after);validate(n);const receipt=n.history.heavy.result,reaction=receipt.combat.exchange.reaction;
  assert.equal(n.revision,s.revision+2);assert.equal(n.actors.b.mana,0);
  const response=Object.values(n.history).map(x=>x.result).find(x=>x.npcAction?.targetId?.startsWith('composed-combat-'));
  assert.ok(response);assert.ok(response.staminaDelta<0);assert.equal(n.actors.b.living.health.stamina,s.actors.b.living.health.stamina+response.staminaDelta);
  if(mode==='defence'){
   assert.equal(reaction.kind,'guard');assert.equal(reaction.mode,'brace');assert.equal(reaction.at,s.time+2);assert.equal(receipt.combat.damage,20);assert.equal(n.time,s.time+8);
  }else{
   assert.equal(reaction.kind,'reposition');assert.ok(n.actors.b.combatCoordinates.x>2&&n.actors.b.combatCoordinates.x<=8);
   assert.equal(receipt.combat.interrupted,'combat-out-of-reach');assert.equal(receipt.roll,null);assert.equal(n.time,reaction.at);assert.equal(n.targets.corridor.progress,0);
   const unknown=structuredClone(s);unknown.actors.b.knowledge=[];
   const turn=nextNpcTurn(unknown,'world'),out=resolve(unknown,turn,'world');
   assert.equal(out.result.combat.kind,'guard');assert.deepEqual(out.state.actors.b.combatCoordinates,unknown.actors.b.combatCoordinates);
  }
  const committed={revision:'two',text:write.after};assert.equal(reconcileGameplay(committed,q,'player').status,'committed');assert.deepEqual(prepareGameplay(committed,q,'player',{worldTurns:1}).result,receipt);
 }
});

test('ordinary composed retaliation enters earlier and equal-time contact using real independent choices and receipts',async()=>{
 const {currentFixture:fixture,resolve,resolveEncounter,validate}=await import('./engine.mjs');
 const {ordinaryHuman}=await import('./living-actor.mjs');
 const {emptyWorld}=await import('./world-registry.mjs');
 const {inspectComposition,prepareGameplay,reconcileGameplay}=await import('./gameplay.mjs');
 const setup=({observed=true,stamina=100,hp=100}={})=>{
  let s=fixture('ordinary-exchange');s.world=emptyWorld('gm');
  const body=(name,controller,x,attribute)=>({controller,location:'yard',attribute,proficiency:0,mana:0,knowledge:[],living:ordinaryHuman(name),combatCoordinates:{location:'yard',x,y:0}});
  s.actors.a=body('Attacker','player',0,14);s.actors.b=body('Defender','world',2,80);
  Object.assign(s.actors.a.living.health,{hp,stamina:100,maxStamina:100});
  Object.assign(s.actors.b.living.health,{stamina,maxStamina:100});
  s.actors.b.agency={personality:{ambition:100,diligence:80,caution:0,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true};
  s.targets.probe={location:'yard',progress:0,context:{actorId:'a',description:'Local probe',cost:1,seconds:1,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'b',damage:1,damageKind:'kinetic',reach:2,repeatable:true}};
  const request=(state,id,targetId,inputs)=>({requestId:id,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:'a',intent:'attempt',targetId,...(inputs?{inputs}:{})});
  if(observed){
   const probe=resolve(s,request(s,'probe','probe'),'player');
   assert.equal(probe.result.status,'committed');s=probe.state;
   assert.ok(s.actors.b.agency.memory.some(x=>x.actorId==='a'&&['attacked-hit','attacked-miss'].includes(x.outcome)));
  }
  validate(s);
  return {s,request};
 };
 const run=(tempo,hp)=>{
  const {s,request}=setup({hp}),snapshot={revision:'before',text:JSON.stringify(s)};
  const inspection=inspectComposition(snapshot,s.campaignId,'player','a',{unarmed:{opponent:'b',tempo}});
  assert.ok(inspection.ready,JSON.stringify(inspection));
  const q=request(s,'clash',inspection.targetId,inspection.inputs);
  const plan=prepareGameplay(snapshot,q,'player',{worldTurns:1});
  assert.equal(plan.kind,'write');assert.equal(snapshot.text,JSON.stringify(s));
  const n=JSON.parse(plan.after);validate(n);
  const receipt=n.history.clash.result,exchange=receipt.combat.exchange;
  assert.equal(n.revision,s.revision+2);
  assert.equal(exchange.reaction.kind,'strike');
  assert.equal(exchange.reaction.at,s.time+2);
  assert.equal(exchange.reaction.hit,true);
  assert.equal(exchange.reaction.damage,Math.min(hp,6));
  const response=Object.values(n.history).map(x=>x.result).find(x=>x.npcAction?.targetId?.startsWith('composed-combat-'));
  assert.ok(response);assert.equal(n.targets[response.npcAction.targetId].combat.tempo,'quick');
  assert.equal(response.staminaDelta,-2);assert.equal(n.actors.b.living.health.stamina,s.actors.b.living.health.stamina-2);
  assert.equal(n.actors.a.mana,0);assert.equal(n.actors.b.mana,0);
  assert.equal(n.actors.a.living.health.hp,Math.max(0,hp-6));
  assert.equal(n.actors.a.living.health.stamina,s.actors.a.living.health.stamina-(tempo==='heavy'?8:2));
  if(tempo==='quick'){
   assert.equal(exchange.simultaneous,true);assert.equal(n.time,s.time+2);
   assert.ok(Number.isInteger(receipt.roll));assert.equal(receipt.combat.interrupted,undefined);
  }else if(hp<=6){
   assert.equal(n.time,s.time+2);assert.ok(receipt.combat.interrupted);
   assert.equal(receipt.roll,null);assert.equal(receipt.combat.damage,0);
  }else{
   assert.equal(n.time,s.time+8);assert.equal(receipt.combat.contact.at,n.time);
   assert.equal(receipt.combat.interrupted,undefined);
  }
  const committed={revision:'after',text:plan.after};
  assert.equal(reconcileGameplay(committed,q,'player').status,'committed');
  assert.deepEqual(prepareGameplay(committed,q,'player',{worldTurns:1}).result,receipt);
 };
 run('heavy',100);run('heavy',5);run('quick',5);
 // No secret reaction against an attacker with no prior observation, and
 // no ability to bypass actual stamina even with a witnessed threat.
 for(const options of [{observed:false},{stamina:1}]){
  const {s,request}=setup(options),snapshot={text:JSON.stringify(s)};
  const p=inspectComposition(snapshot,s.campaignId,'player','a',{unarmed:{opponent:'b',tempo:'heavy'}});
  assert.ok(p.ready);
  const out=resolveEncounter(s,request(s,'solo',p.targetId,p.inputs),'player');
  assert.equal(out.result.status,'committed');validate(out.state);
  assert.equal(out.state.revision,s.revision+1);
  assert.equal(out.result.combat.exchange,undefined);assert.equal(out.state.actors.b.living.health.stamina,s.actors.b.living.health.stamina);
 }
});


test('first visible ordinary preparation allows independent responses without fabricated prior assault; surprise stays possible',async()=>{
 const {currentFixture:fixture,resolveEncounter,validate}=await import('./engine.mjs');
 const {ordinaryHuman}=await import('./living-actor.mjs');
 const {emptyWorld}=await import('./world-registry.mjs');
 const {inspectComposition,prepareGameplay,reconcileGameplay}=await import('./gameplay.mjs');
 const setup=({known=true,caution=90,blind=false,stamina=100,distance=2,tempo='heavy',due=true,authored=false}={})=>{
  const s=fixture('first-contact');s.world=emptyWorld('gm');
  const body=(name,controller,x,attribute)=>({controller,location:'yard',attribute,proficiency:0,mana:0,knowledge:[],living:ordinaryHuman(name),combatCoordinates:{location:'yard',x,y:0}});
  s.actors.a=body('Attacker','player',0,14);s.actors.b=body('Defender','world',distance,80);
  Object.assign(s.actors.a.living.health,{stamina:100,maxStamina:100});Object.assign(s.actors.b.living.health,{stamina,maxStamina:100});
  s.actors.b.agency={personality:{ambition:100-caution,diligence:80,caution,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:due?0:1},combatTactics:true};
  if(blind)s.actors.b.living.health.injuries.push({id:'eye-wound',site:'eyes',description:'Sight obstructed',blocks:['sight']});
  for(const id of ['a','b']){
   s.world.entities['person-'+id]={kind:'person',name:s.actors[id].living.name,summary:'Recognised local person',links:[{kind:'actor',id}],revision:0};
   s.world.facts['fact-person-'+id]={entityId:'person-'+id,text:'Recognised local person',kind:'fact',discovery:'narrative',revision:0};
  }
  s.actors.a.knowledge.push('fact-person-b');if(known)s.actors.b.knowledge.push('fact-person-a');
  if(authored)s.targets['owned-brace']={location:'yard',progress:0,context:{actorId:'b',description:'Brace',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'guard',mode:'brace',repeatable:true}};
  let targetId,inputs;
  if(distance>2){
   targetId='opening';s.targets.opening={location:'yard',progress:0,context:{actorId:'a',description:'Prepared ordinary strike',dc:1,cost:1,seconds:8,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'b',damage:18,damageKind:'kinetic',reach:distance,tempo:'heavy',repeatable:true}};
  }else{
   const p=inspectComposition({text:JSON.stringify(s)},s.campaignId,'player','a',{unarmed:{opponent:'b',tempo}});assert.ok(p.ready,JSON.stringify(p));({targetId,inputs}=p);
  }
  const q={requestId:'first',campaignId:s.campaignId,expectedRevision:0,rulesVersion:s.rulesVersion,actorId:'a',intent:'attempt',targetId,...(inputs?{inputs}:{})};
  validate(s);return {s,q};
 };
 for(const [caution,kind,authored,due] of [[90,'guard',false,true],[0,'strike',false,true],[90,'guard',true,true],[90,'guard',false,false]]){
  const {s,q}=setup({caution,authored,due}),snapshot={revision:'before',text:JSON.stringify(s)},before=JSON.stringify(s);
  assert.deepEqual(s.actors.b.agency.memory,[]);
  const plan=prepareGameplay(snapshot,q,'player',{worldTurns:1});assert.equal(plan.kind,'write');assert.equal(JSON.stringify(s),before);
  const next=JSON.parse(plan.after),receipt=next.history.first.result,reaction=receipt.combat.exchange.reaction;
  validate(next);assert.equal(reaction.kind,kind);assert.equal(reaction.awareness,'visible-preparation');assert.equal(reaction.at,2);assert.equal(next.time,8);assert.equal(next.revision,2);
  const npc=Object.values(next.history).map(x=>x.result).find(x=>x.npcAction);assert.ok(npc);
  assert.equal(npc.staminaDelta,kind==='guard'?-5:-2);assert.equal(next.actors.b.living.health.stamina,100+npc.staminaDelta);
  if(authored)assert.equal(npc.npcAction.targetId,'owned-brace');
  assert.equal(next.actors.b.agency.memory.filter(m=>m.actorId==='a'&&['attacked-hit','attacked-miss'].includes(m.outcome)).length,1);
  const committed={revision:'after',text:plan.after};assert.equal(reconcileGameplay(committed,q,'player').status,'committed');assert.deepEqual(prepareGameplay(committed,q,'player',{worldTurns:1}).result,receipt);
 }
 for(const options of [{known:false},{blind:true},{stamina:1},{tempo:'quick'},{distance:3}]){
  const {s,q}=setup(options),out=resolveEncounter(s,q,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));validate(out.state);
  assert.equal(out.result.combat.exchange,undefined,JSON.stringify(options));assert.equal(out.state.revision,1);assert.equal(out.state.actors.b.living.health.stamina,s.actors.b.living.health.stamina);
 }
});


test('attained personal spatial, covenant, sacred and divine structures retain typed resistance without funded wards',async()=>{
 const {createStartingWorld}=await import('./starting-world.mjs');
 const {intrinsicDurability,applyIntrinsicDurability}=await import('./native-durability.mjs');
 const world=createStartingWorld({campaignId:'typed-intrinsic-unit',playerName:'Mira',region:'dravaryn',creation:{origin:'commoner',discipline:'martial'}});
 // Isolated calculation snapshots with actual current native laws. These
 // are not campaign actors, earned progression trajectories or live grants.
 const s=setup();s.embodiedAscension=true;s.actors.b.mana=0;
 const law=(key)=>{const pair=Object.entries(world[key]).find(([,v])=>v.refinementLaw);assert.ok(pair,key);s[key]={[pair[0]]:pair[1]};return pair;};
 const [sp,sl]=law('dimensionalLaws'),[co,cl]=law('covenantLaws'),[my]=law('mysticismLaws'),[di]=law('divineFirmamentLaws');
 const proofs=n=>Array(n).fill('unit-proof');
 const resist=()=>intrinsicDurability(s,'b');
 const hit=(kind,damage)=>({onSuccess:{damage,damageKind:kind}});
 const apply=(kind,damage)=>applyIntrinsicDurability(s,'b',{combatImpact:true},hit(kind,damage),true);
 s.dimensional={b:{law:sp,proofs:proofs(8),open:['nucleus-1'],integrity:sl.integrity,strain:0,sru:0}};
 assert.equal(resist().magical,undefined);
 const boundary=Object.keys(sl.positions).find(k=>sl.positions[k].group==='boundary');assert.ok(boundary);
 s.dimensional.b.open.push(boundary);
 const spatial=resist().magical;assert.ok(spatial>0);
 assert.equal(resist().spiritual,0);
 assert.equal(apply('magical',spatial+10).plan.onSuccess.damage,10);
 s.dimensional.b.integrity=Math.floor(sl.integrity/2);assert.ok(resist().magical<spatial);
 delete s.dimensional;
 s.covenant={b:{law:co,proofs:proofs(8),open:['core'],cru:0,strain:0}};
 const resonance=resist().spiritual;assert.ok(resonance>0);assert.equal(resist().magical,undefined);
 assert.equal(apply('spiritual',resonance+10).report.system,'covenant');
 s.covenant.b.strain=cl.maxStrain;assert.equal(resist().spiritual,0);
 s.covenant.b.strain=0;
 s.mysticism={b:{law:my,proofs:proofs(8),patron:'unit-patron',charge:0}};
 assert.equal(resist().magical,undefined);
 s.mysticism.b.vessel={site:'unit-site'};
 const sacred=resist().magical;assert.ok(sacred>0);
 assert.ok(resist().spiritual>=resonance);
 s.divineFirmaments={b:{law:di,proofs:proofs(8),open:['spark'],deu:0}};
 const divine=resist();assert.ok(divine.magical>sacred);assert.ok(divine.spiritual>resonance);
 const before=structuredClone(s);
 assert.equal(apply('spiritual',divine.spiritual+10).plan.onSuccess.damage,10);
 assert.equal(apply('magical',divine.magical).plan.onSuccess.damage,0);
 assert.deepEqual(s,before,'intrinsic resistance cannot spend or create reserves or mutate a pact/grant');
 const actual=applyPhysical(s.actors.b,apply('magical',divine.magical+10).plan,true);assert.equal(actual.hpDelta,-10);assert.equal(s.actors.b.living.health.hp,90);
 delete s.covenant;delete s.mysticism;
 assert.equal(resist().spiritual,divine.spiritual,'hybrid structures never stack resistance');
 assert.equal(resist().magical,divine.magical);
 s.embodiedAscension=false;assert.equal(resist().spiritual,0);assert.equal(resist().magical,undefined);
});
