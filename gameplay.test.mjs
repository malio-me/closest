import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fixture,validate} from './engine.mjs';
import {executeGameplay,prepareGameplay,reconcileGameplay,inspectGameplay,inspectComposition} from './gameplay.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {contextualWindows} from './system-windows.mjs';
import {emptyWorld} from './world-registry.mjs';
const q={requestId:'one',campaignId:'alpha',expectedRevision:0,actorId:'a',intent:'practice',targetId:'stone',rulesVersion:'b02b'};
function provider(s=fixture('alpha'),mode='normal'){
 let state=s,revision=0,writes=0;
 return {read:async()=>({text:JSON.stringify(state),revision:String(revision)}),replace:async(r,b,a)=>{if(r!==String(revision)||b!==JSON.stringify(state)||mode==='before')throw Error('conflict');state=JSON.parse(a);validate(state);revision++;writes++;if(mode==='after')throw Error('lost acknowledgement');},writes:()=>writes};
}
test('gameplay resolves one action with atomic provider commit and never repeats a committed action',async()=>{
 const p=provider();const first=await executeGameplay(p,q,'player',{worldTurns:0});assert.equal(first.status,'committed');assert.equal(first.receiptRevision,1);assert.equal(first.action.windows[0].rows[0].value,'-10');assert.equal(first.current.revision,1);const after=await p.read();
 assert.deepEqual(await executeGameplay(p,q,'player',{worldTurns:5}),first);assert.deepEqual(await p.read(),after);assert.equal(p.writes(),1);
 assert.equal((await executeGameplay(p,{...q,requestId:'different'},'player')).reason,'revision');assert.equal(p.writes(),1);
});
test('gameplay reconciles lost acknowledgement and fails closed on absent commit',async()=>{
 const after=provider(fixture('alpha'),'after'),before=provider(fixture('alpha'),'before');
 assert.equal((await executeGameplay(after,q,'player')).status,'committed');assert.equal(after.writes(),1);await assert.rejects(executeGameplay(before,q,'player'),/unconfirmed/);assert.equal(before.writes(),0);
 const snap=await before.read();assert.throws(()=>reconcileGameplay(snap,q,'player'),/unconfirmed/);assert.throws(()=>inspectGameplay(snap,'alpha','other','a'),/unauthorized/);assert.equal(prepareGameplay(snap,q,'other').result.reason,'gameplay-scope');assert.throws(()=>prepareGameplay(snap,q,'player',{worldTurns:6}),/budget/);
});

test('ordinary freeform attack needs no authored strike and commits exactly once through the gameplay host',async()=>{
 const s=fixture('alpha');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Traveller');s.actors.a.attribute=80;s.actors.a.mana=0;
 Object.assign(s.actors.a.living.health,{stamina:20,maxStamina:100});
 s.actors.b={...structuredClone(s.actors.a),controller:'defender',attribute:14,living:ordinaryHuman('Local opponent')};
 s.world.entities.encounter={kind:'person',name:'Local opponent',summary:'A disclosed opponent.',links:[{kind:'actor',id:'b'}],revision:0};
 s.world.facts['fact-encounter']={entityId:'encounter',text:'The traveller recognizes the local opponent.',kind:'fact',discovery:'narrative',revision:0};s.actors.a.knowledge.push('fact-encounter');
 // No authored combat strike exists in this scenario.
 const p=provider(s,'after'),snap=await p.read(),composition={unarmed:{opponent:'b',tempo:'committed'}};
 const inspect=(state,x=composition)=>inspectComposition({text:JSON.stringify(state)},s.campaignId,'player','a',x);
 const plan=inspect(s);assert.ok(plan.ready,JSON.stringify(plan));assert.equal(plan.seconds,5);assert.deepEqual(plan.expenditure,[{resource:'stamina',amount:5,owner:'actor'}]);
 const unknown=structuredClone(s);unknown.actors.a.knowledge=[];assert.equal(inspect(unknown).ready,false);
 const remote=structuredClone(s);remote.actors.b.location='elsewhere';assert.equal(inspect(remote).ready,false);
 const wounded=structuredClone(s);wounded.actors.a.living.health.injuries.push({id:'arm-wound',site:'arm',description:'Injured arm',blocks:['grip']});assert.equal(inspect(wounded).ready,false);
 const tired=structuredClone(s);tired.actors.a.living.health.stamina=4;assert.equal(inspect(tired).ready,false);
 const distant=structuredClone(s);distant.actors.a.combatCoordinates={location:'yard',x:0,y:0};distant.actors.b.combatCoordinates={location:'yard',x:3,y:0};assert.equal(inspect(distant).reason,'combat-out-of-reach');
 assert.equal(inspect(s,{unarmed:{opponent:'b',tempo:'committed',damage:1000}}).ready,false);
 assert.deepEqual(await p.read(),snap);
 const request={...q,targetId:plan.targetId,intent:plan.intent,inputs:plan.inputs};
 const out=await executeGameplay(p,request,'player',{worldTurns:0});assert.equal(out.status,'committed');assert.equal(out.success,true);
 const after=await p.read(),n=JSON.parse(after.text);assert.equal(n.actors.b.living.health.hp,88);assert.equal(n.actors.a.mana,0);assert.equal(n.actors.a.living.health.stamina,15);assert.equal(n.time,5);assert.equal(n.targets[plan.targetId].combat.fatal,undefined);
 assert.equal(inspect(n).reason,'combat-recovering');
 assert.deepEqual(await executeGameplay(p,request,'player',{worldTurns:0}),out);assert.equal(p.writes(),1);assert.deepEqual(await p.read(),after);
});


test('LC-01 record selection hides routine reserves and noble cultivation while keeping real requested records',()=>{
 const v={revision:7,time:60,mana:42,coins:12,location:'highmere',living:{name:'Mira',origin:'mortal',health:{hp:80,maxHp:100,stamina:30,maxStamina:100,injuries:[]}},career:[{title:'Apprentice',cp:4}],memberships:[{name:'Glass League',title:'Member',standing:1}],families:[{id:'family-mira',name:'Mira family'}],arcane:{circle:{name:'Circle 0',number:0},mana:42,capacity:80},martial:{realm:{name:'Body Tempering',next:'Next realm'},awake:true,open:[],vital:10,capacity:20}};
 const before=JSON.stringify(v),ordinary=contextualWindows(v);assert.deepEqual(ordinary.windows.map(x=>x.kind),['character']);assert.ok(ordinary.windows[0].rows.some(x=>x.value==='Apprentice'));assert.ok(!ordinary.windows[0].rows.some(x=>['Mana','Coins'].includes(x.label)));assert.deepEqual(ordinary.windows[0].meters,[]);
 const expanded=contextualWindows(v,{records:['resources','martial','arcane','affiliations','family']});assert.equal(expanded.windows.find(x=>x.kind==='martial').rows[0].value,'Body Tempering');assert.equal(expanded.windows.find(x=>x.kind==='resources').meters[1].current,30);assert.equal(expanded.windows.length,5);
 const noble=contextualWindows(v,{noble:true,records:['arcane','martial','resources']});assert.deepEqual(noble.windows.map(x=>x.kind),['resources']);assert.ok(!noble.available.some(x=>x.kind==='arcane'||x.kind==='martial'));assert.ok(!noble.windows[0].rows.some(x=>x.label==='Mana'));
 assert.deepEqual(contextualWindows(v,{scene:'aftermath'}).windows,[]);assert.ok(contextualWindows(v,{scene:'combat'}).windows.some(x=>x.kind==='resources'));assert.equal(JSON.stringify(v),before);
 assert.throws(()=>contextualWindows(v,{records:'all'}),/record selection/);
});
test('gameplay presents only actual action changes and allows expanded records without advancing the campaign',async()=>{
 const s=fixture('alpha');s.actors.a.living=ordinaryHuman('Traveller');const p=provider(s),snap=await p.read();
 const ordinary=inspectGameplay(snap,'alpha','player','a');assert.deepEqual(ordinary.status.windows.map(x=>x.kind),['character']);
 const expanded=inspectGameplay(snap,'alpha','player','a',{records:['resources']});assert.equal(expanded.status.windows[0].kind,'resources');assert.equal(expanded.status.windows[0].rows.find(x=>x.label==='Mana').value,100);assert.deepEqual(await p.read(),snap);
 const out=await executeGameplay(p,q,'player',{worldTurns:0});assert.deepEqual(out.current.status.windows,[]);assert.equal(out.action.windows[0].rows[0].value,'-10');assert.equal(out.current.revision,1);assert.equal(p.writes(),1);
});


test('specialised records respect actual role, authorised fiscal data and separate rift endpoint knowledge',()=>{
 const v={revision:9,time:300,living:{name:'Aren',health:{hp:100,maxHp:100}},career:[{title:'Apprentice',profession:'commerce',cp:3,skills:['trade'],mastery:{trade:20},qualifications:[],reputation:2}],memberships:[{id:'academy',name:'Academy',title:'Student',standing:2}],knownRealms:[{name:'Echo realm',category:'spiritual',stratum:'lower',aether:'rich',fabric:'stable'}],knownRifts:[{name:'Echo passage',from:{location:'landing'},to:null,schedule:'closed',opensAt:400,closesAt:600}],civilianSettlements:[{name:'Public town',owner:'other',resident:50,stability:80},{name:'Own town',owner:'mine',resident:100,food:60,need:20,fiscal:{coins:17,reserveCoins:5,levyPercent:2,dailyCap:4}}],researchOptions:[{targetId:'research-1',intent:'attempt',description:'Examine sample',seconds:60,cost:2,tools:{lens:1},samples:{ore:1}}]};
 const before=JSON.stringify(v),ordinary=contextualWindows(v,{academies:v.memberships});
 assert.deepEqual(ordinary.windows.map(x=>x.kind),['character']);assert.ok(ordinary.available.some(x=>x.kind==='academy'));assert.ok(!ordinary.available.some(x=>x.kind==='military'||x.kind==='commissions'));
 const expanded=contextualWindows(v,{academies:v.memberships,records:['academy','treasury','domain','rift-atlas','skills','research','realm-atlas']});
 assert.equal(expanded.windows.length,7);
 const treasury=expanded.windows.find(x=>x.kind==='treasury');assert.ok(treasury.rows.some(x=>x.label==='Own town'&&x.value===17));assert.ok(!JSON.stringify(treasury).includes('Public town'));
 assert.ok(expanded.windows.find(x=>x.kind==='rift-atlas').rows.some(x=>x.label==='Destination'&&x.value==='Uncharted'));
 assert.deepEqual(expanded.windows.find(x=>x.kind==='research').options,[{targetId:'research-1',intent:'attempt'}]);assert.equal(JSON.stringify(v),before);
 const none=contextualWindows({revision:0,time:0,living:{name:'Newcomer',health:{hp:100,maxHp:100}}});assert.ok(!none.available.some(x=>['academy','treasury','military','research','religion'].includes(x.kind)));
});
