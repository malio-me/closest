import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture as fixture,validate,resolve,inspectCombatComposition} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld,gmContext} from './world-registry.mjs';
import {inspectGmContext} from './bridge.mjs';
import {lockedGameplayOperation,inspectScene} from './gameplay.mjs';
import {runGmBatch,compactScene,executeGmBatch,reconcileGmBatch} from './gm-turn.mjs';
const world=()=>{const s=fixture('alpha');s.actors.a.living=ordinaryHuman('Traveller');return s;};
const step=(id,targetId)=>({principal:'player',action:{requestId:id,campaignId:'alpha',actorId:'a',rulesVersion:'b02b',intent:'wait',targetId},options:{worldTurns:0}});
const batch=(steps)=>({campaignId:'alpha',actorId:'a',expectedRevision:0,steps});
test('batch retains exact ordinary results and refuses replay',()=>{
 const s=world(),b=batch([step('one','wait-60'),step('two','wait-120')]),out=runGmBatch(s,b);
 let ordinary=s;for(const x of b.steps)ordinary=lockedGameplayOperation(ordinary,{...x.action,expectedRevision:ordinary.revision},x.principal,x.options).state;
 assert.deepEqual(out.state,ordinary);validate(out.state);assert.equal(out.result.time,180);assert.equal(out.result.stop,'complete');assert.equal(out.result.steps.length,2);
 const replay=runGmBatch(out.state,b);assert.equal(replay.state,out.state);assert.equal(replay.result.reason,'revision-or-replay');assert.equal(runGmBatch(out.state,{...b,expectedRevision:2}).state,out.state);
});
test('rejection retains committed prefix, never runs later steps',()=>{
 const s=world(),out=runGmBatch(s,batch([step('one','wait-60'),step('bad','wait-0'),step('later','wait-60')]));
 assert.equal(out.result.stop,'rejected');assert.equal(out.state.time,60);assert.equal(out.state.revision,1);assert.equal(out.state.history.later,undefined);validate(out.state);
});
test('wrong actor and duplicate IDs fail before any action',()=>{
 const s=world(),a=step('one','wait-60');assert.throws(()=>runGmBatch(s,batch([a,a])),/invalid GM step/);assert.throws(()=>runGmBatch(s,batch([a,{...step('two','wait-60'),principal:'other'}])),/invalid player scope/);assert.equal(s.revision,0);
});
test('scene returns current location, options and status only when explicitly requested or materially necessary',()=>{
 const s=world(),v=compactScene(s,'a');assert.equal(v.location,'yard');assert.equal(v.revision,0);assert.ok(Array.isArray(v.options));assert.equal(v.status,undefined);assert.ok(compactScene(s,'a',{status:true}).status);
});

function durable(mode){
 let state=JSON.stringify(world()),revision=0,writes=0;
 return {read:async()=>({revision:String(revision),text:state}),writes:()=>writes,
  replace:async(r,b,a)=>{writes++;if(r!==String(revision)||b!==state||mode==='before')throw Error('conflict');state=a;revision++;if(mode==='after')throw Error('lost acknowledgement');}};
}
test('durable GM batch uses one conditional publication and rejects replay',async()=>{
 const p=durable(),b=batch([step('one','wait-60'),step('two','wait-120')]);
 const out=await executeGmBatch(p,b);assert.equal(out.time,180);assert.equal(p.writes(),1);
 const state=JSON.parse((await p.read()).text);validate(state);assert.equal(state.revision,2);assert.ok(state.history.one&&state.history.two);
 assert.equal((await executeGmBatch(p,b)).reason,'revision-or-replay');assert.equal(p.writes(),1);
});
test('uncertain acknowledgement is reconciled without rerunning a durable batch',async()=>{
 const p=durable('after'),out=await executeGmBatch(p,batch([step('one','wait-60')]));
 assert.equal(out.status,'committed');assert.equal(p.writes(),1);assert.equal(JSON.parse((await p.read()).text).time,60);
});
test('failed conditional publication never reports an unpersisted mechanical result',async()=>{
 const p=durable('before');await assert.rejects(executeGmBatch(p,batch([step('one','wait-60')])),/publication unconfirmed/);
 assert.equal(p.writes(),1);assert.equal(JSON.parse((await p.read()).text).revision,0);
});

for(const mode of ['grapple','surrender'])test('GM batch stops on an independent '+mode+' and retains a live physical encounter in the compact scene',async()=>{
 const s=world();s.world=emptyWorld('gm');
 const npc={controller:'world',location:'yard',mana:100,attribute:200,proficiency:2,knowledge:[],living:ordinaryHuman('Opponent'),agency:{personality:{ambition:80,diligence:60,caution:20,compassion:20,sociability:20},relationships:{},goals:[{id:'control',targetId:'control',intent:'attempt',motive:'survival',priority:100,repeat:false,done:false}],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:60,nextAt:0}}};
 s.actors.b=npc;
 for(const [id,x] of [['a',0],['b',1]]){s.actors[id].combatCoordinates={location:'yard',x,y:0};Object.assign(s.actors[id].living.health,{stamina:40,maxStamina:100});}
 const grapple=mode==='grapple';
 s.targets.control={location:'yard',progress:0,context:{actorId:'b',description:'Physical encounter',dc:1,cost:grapple?1:0,seconds:grapple?5:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'control',mode,opponent:'a',requires:grapple?['grip','movement']:[],repeatable:true}};
 const first=step('one','wait-1');first.options.worldTurns=1;
 // Without the batch interruption, this later action would at best reject
 // on the restraint, or advance beyond the live surrender response.
 const b=batch([first,step('later','wait-60')]),out=runGmBatch(s,b);
 assert.equal(out.result.status,'committed');assert.equal(out.result.stop,'interruption');assert.equal(out.result.steps.length,1);
 assert.equal(out.state.revision,2);assert.equal(out.state.time,grapple?6:2);assert.equal(out.state.history.later,undefined);
 assert.equal(out.state.actors.a.living.health.hp,100);assert.equal(out.state.history.one.result.gameplayControl[0].mode,mode);
 const v=compactScene(out.state,'a');assert.deepEqual(v.status.windows.map(x=>x.kind),['combat-condition']);
 const full=compactScene(out.state,'a',{status:true});assert.deepEqual(v.status.windows[0],full.status.windows.find(x=>x.kind==='combat-condition'));
 validate(out.state);
 let text=JSON.stringify(s),revision=0,writes=0;
 const provider={read:async()=>({text,revision:String(revision)}),replace:async(r,b,a)=>{assert.equal(r,String(revision));assert.equal(b,text);text=a;revision++;writes++;}};
 assert.deepEqual(await executeGmBatch(provider,b),out.result);assert.deepEqual(JSON.parse(text),out.state);assert.equal(writes,1);
 assert.equal((await executeGmBatch(provider,b)).reason,'revision-or-replay');assert.equal(writes,1);
});

test('compact GM scenes honour requested panels and scene context without a redundant full-status flag',()=>{
 const s=world(),opening=JSON.stringify(s),snap={text:opening};
 for(const selection of [{records:['resources']},{records:['character','resources'],hidden:['character']},{records:[]},{scene:'combat'},{scene:'training'}]){
  const selected=compactScene(s,'a',selection),direct=inspectScene(snap,'alpha','player','a',selection);
  assert.deepEqual(selected.status,direct.status);assert.deepEqual(selected.options,direct.options);
  assert.equal(selected.revision,0);assert.equal(selected.time,0);
 }
 assert.equal(compactScene(s,'a',{scene:'combat',status:false}).status,undefined);
 const resources=compactScene(s,'a',{records:['resources']});
 assert.deepEqual(resources.status.windows.map(w=>w.kind),['resources']);
 assert.equal(resources.status.windows[0].rows.find(r=>r.label==='Mana').value,100);
 assert.equal(JSON.stringify(s),opening);
});

test('contextual GM authoring, disclosure and greeting share the ordinary batch and knowledge boundary',()=>{
 const s=world();s.world=emptyWorld('gm');s.world.entities.yard={kind:'settlement',name:'Crossing',summary:'A river trade settlement',links:[],revision:0};s.world.facts['fact-crossing']={entityId:'yard',text:'Households maintain the ferry.',kind:'fact',discovery:'narrative',revision:0};
 const author={principal:'gm',action:{requestId:'new-household',campaignId:'alpha',rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{entities:{reed:{kind:'family',name:'Reed family',summary:'Ferry household',links:[{kind:'entity',id:'yard'}]}},families:{reed:{law:[]}},household:{family:'reed',location:'yard',context:['fact-crossing'],members:[{id:'reed-parent',name:'Ila Reed',age:40,gender:'woman',story:'A ferry worker who supports her family.',history:[{key:'private',age:25,text:'A private disagreement about the crossing.'}],knowledge:['fact-crossing']},{id:'reed-child',age:19,parents:['reed-parent'],story:'An adult child interested in trade.'}]}}}};
 const reveal={principal:'gm',action:{requestId:'meet-reed',campaignId:'alpha',rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-reed-parent-biography']}}};
 const greet={principal:'player',action:{requestId:'greet-reed',campaignId:'alpha',rulesVersion:s.rulesVersion,actorId:'a',intent:'interact',targetId:'greet-reed-parent',inputs:{purpose:'converse',utterance:'Good morning.'}},options:{worldTurns:0}};
 const b=batch([author,reveal,greet]),out=runGmBatch(s,b);
 assert.equal(out.result.status,'committed');assert.equal(out.result.steps.length,3,JSON.stringify(out.result));assert.equal(out.state.time,60);assert.equal(out.state.revision,3);validate(out.state);
 const context=gmContext(out.state,'gm','a'),parent=context.people.find(p=>p.id==='reed-parent'),child=context.people.find(p=>p.id==='reed-child');
 assert.equal(parent.name,'Ila Reed');assert.deepEqual(child.kinship.parents,['reed-parent']);assert.ok(context.facts.some(f=>f.id==='fact-reed-parent-history-private'&&!f.knownToPlayer));assert.ok(context.facts.some(f=>f.id==='fact-reed-parent-biography'&&f.knownToPlayer));assert.ok(!compactScene(out.state,'a',{allFacts:true}).facts.some(f=>f.id==='fact-reed-parent-history-private'));
 assert.deepEqual(inspectGmContext({text:JSON.stringify(out.state)},'alpha','gm','a'),context);assert.throws(()=>gmContext(out.state,'player','a'),/unauthorized/);assert.equal(runGmBatch(out.state,b).state,out.state);
});

test('exact GM batch reconciliation confirms the committed prefix, never executes an absent suffix',()=>{
 const s=world();s.world=emptyWorld('gm');const b=batch([step('one','wait-60'),step('two','wait-0'),step('three','wait-60')]),out=runGmBatch(s,b),saved=JSON.stringify(out.state);
 const empty=reconcileGmBatch(s,b,'gm');assert.equal(empty.status,'unconfirmed');assert.equal(empty.committed,0);
 const r=reconcileGmBatch(out.state,b,'gm');assert.equal(r.status,'confirmed');assert.equal(r.committed,1);assert.equal(r.endRevision,1);assert.deepEqual(r.steps,out.result.steps.slice(0,1));assert.deepEqual(r.unconfirmedRequests,['two','three']);assert.equal(JSON.stringify(out.state),saved);
 assert.throws(()=>reconcileGmBatch(out.state,b,'player'),/unauthorized/);
 const changed=structuredClone(b);changed.steps[0].action.targetId='wait-120';assert.throws(()=>reconcileGmBatch(out.state,changed,'gm'));
 const options=structuredClone(b);options.steps[0].options.worldTurns=1;assert.throws(()=>reconcileGmBatch(out.state,options,'gm'));
 const later=runGmBatch(out.state,{...batch([step('other','wait-60')]),expectedRevision:1});assert.equal(later.state.revision,2);const old=reconcileGmBatch(later.state,b,'gm');assert.deepEqual(old.steps,r.steps);assert.equal(old.endRevision,1);assert.equal(old.currentRevision,2);
});

test('ordinary GM batch reconciliation retains revisions of actual independent follow-ups',()=>{
 const s=world();s.world=emptyWorld('gm');s.actors.b={controller:'world',location:'yard',mana:100,attribute:30,proficiency:1,knowledge:[],living:ordinaryHuman('Worker'),agency:{personality:{ambition:50,diligence:60,caution:50,compassion:50,sociability:50},relationships:{},goals:[{id:'work',intent:'attempt',targetId:'npc-task',motive:'duty',priority:80,repeat:false,done:false}],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:60,nextAt:0}}};
 s.targets['npc-task']={location:'yard',progress:0,context:{actorId:'b',description:'Complete a personal task',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]}};
 const first=step('followup','wait-60');first.options.worldTurns=1;
 const b=batch([first,step('after-followup','wait-60')]),out=runGmBatch(s,b);
 assert.equal(out.result.stop,'complete');assert.equal(out.state.revision,3);assert.deepEqual(out.state.history.followup.result.gameplaySpan,{worldTurns:1,endRevision:2});
 const r=reconcileGmBatch(out.state,b,'gm');assert.equal(r.committed,2);assert.equal(r.endRevision,3);assert.deepEqual(r.steps,out.result.steps);validate(out.state);
 const old=structuredClone(out.state);delete old.history.followup.result.gameplaySpan;validate(old);assert.throws(()=>reconcileGmBatch(old,b,'gm'),/legacy gameplay receipt/);
});


test('GM contextual authoring, independent route clearance, and follow-on discovery remain playable in one ordinary workflow',()=>{
 const s=world();s.world=emptyWorld('gm');
 const worker={controller:'world',location:'yard',mana:100,attribute:50,proficiency:2,knowledge:[],living:ordinaryHuman('Worker'),agency:{personality:{ambition:50,diligence:80,caution:20,compassion:50,sociability:30},relationships:{},goals:[{id:'clear',intent:'attempt',targetId:'clear',motive:'duty',priority:80,repeat:false,done:false}],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:60,nextAt:0}}};
 const author={principal:'gm',action:{requestId:'prepare-site',campaignId:'alpha',rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{entities:{archive:{kind:'site',name:'Archive',summary:'An old archive',links:[]}},facts:{'fact-road':{entityId:'archive',text:'A blocked road leads to the archive.',kind:'fact',discovery:'narrative'},'fact-private':{entityId:'archive',text:'A private mark.',kind:'fact',discovery:'resolved'},'fact-inscription':{entityId:'archive',text:'An inscription records the founder.',kind:'fact',discovery:'resolved'}},actors:{b:worker},targets:{clear:{location:'yard',progress:0,context:{actorId:'b',description:'Clear the path',dc:1,cost:2,seconds:2,uses:1,requiresKnowledge:[],successFacts:['fact-private']}},finish:{location:'yard',progress:0,context:{actorId:'a',description:'Inspect the cleared site',dc:1,cost:3,seconds:5,uses:1,requiresKnowledge:['fact-road'],successFacts:['fact-inscription'],requiresCompletion:'clear'},opportunity:{intent:'attempt',motive:'growth',priority:50,knowledge:'fact-road',opensAt:0,closesAt:1000,uses:1}},road:{location:'yard',progress:0,travel:{to:'archive',seconds:5,cost:1,knowledge:'fact-road',requiresCompletion:'clear'}}}}}};
 const reveal={principal:'gm',action:{requestId:'disclose-road',campaignId:'alpha',rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-road']}}};
 const setup=runGmBatch(s,batch([author,reveal]));assert.equal(setup.result.stop,'complete',JSON.stringify(setup.result));const n=setup.state;
 assert.equal(gmContext(n,'gm','a').contextualTasks,undefined);
 const privateContext=gmContext(n,'gm','a',{contextual:true});assert.equal(privateContext.contextualTasks.find(x=>x.id==='clear').progress,0);assert.ok(privateContext.facts.some(f=>f.id==='fact-private'&&!f.knownToPlayer));
 assert.throws(()=>gmContext(n,'player','a',{contextual:true}),/unauthorized/);
 const opening=compactScene(n,'a',{allFacts:true});assert.ok(!opening.options.some(x=>['road','finish'].includes(x.targetId)));assert.ok(!opening.facts.some(f=>f.id==='fact-private'));
 const wait=step('wait-clearance','wait-10');wait.options.worldTurns=1;
 const run={...batch([wait,step('later','wait-60')]),expectedRevision:n.revision};
 const out=runGmBatch(n,run);assert.equal(out.result.stop,'interruption',JSON.stringify(out.result));assert.equal(out.result.steps.length,1);assert.equal(out.state.history.later,undefined);assert.equal(out.state.targets.clear.progress,1);assert.ok(out.state.actors.b.knowledge.includes('fact-private'));assert.ok(!out.state.actors.a.knowledge.includes('fact-private'));
 const skipped=lockedGameplayOperation(n,{...wait.action,expectedRevision:n.revision},'player',{worldTurns:1,repeat:3,maxSeconds:120});
 assert.equal(skipped.result.activity.completed,1);assert.equal(skipped.result.activity.stop,'changed-circumstances');
 const hidden=structuredClone(n);hidden.actors.a.knowledge=[];
 const undisclosed=runGmBatch(hidden,run);assert.equal(undisclosed.result.stop,'complete');assert.equal(undisclosed.result.steps.length,2);assert.ok(!compactScene(undisclosed.state,'a',{allFacts:true}).facts.some(f=>f.id==='fact-private'));
 const scene=compactScene(out.state,'a',{allFacts:true});assert.ok(scene.options.some(x=>x.targetId==='road'));assert.ok(scene.options.some(x=>x.targetId==='finish'));assert.ok(!scene.facts.some(f=>f.id==='fact-private'));
 const finish={...step('inspect-site','finish'),action:{...step('inspect-site','finish').action,intent:'attempt'}},move={...step('enter-archive','road'),action:{...step('enter-archive','road').action,intent:'move'}};
 const next={...batch([finish,move]),expectedRevision:out.state.revision},done=runGmBatch(out.state,next);assert.equal(done.result.stop,'complete',JSON.stringify(done.result));assert.equal(done.state.actors.a.location,'archive');assert.ok(done.state.actors.a.knowledge.includes('fact-inscription'));assert.equal(done.state.actors.a.mana,96);assert.deepEqual(reconcileGmBatch(done.state,next,'gm').steps,done.result.steps);validate(done.state);
});


test('GM can portray a local independent NPC using the existing freeform combat owner and reconcile its actual batch receipt',()=>{
 const s=world();s.world=emptyWorld('gm');
 s.actors.b={...structuredClone(s.actors.a),controller:'world',attribute:80,living:ordinaryHuman('Independent challenger'),agency:{personality:{ambition:10,diligence:50,caution:90,compassion:60,sociability:30},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:5,nextAt:100}}};
 for(const id of ['a','b'])Object.assign(s.actors[id].living.health,{stamina:40,maxStamina:100});
 s.actors.a.attribute=14;
 s.targets.known={location:'yard',progress:0,context:{actorId:'b',description:'Known opponent',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:2,damageKind:'kinetic',repeatable:true}};
 validate(s);
 const composition={unarmed:{opponent:'a',tempo:'quick'}},before=JSON.stringify(s);
 const preview=inspectCombatComposition(s,'b','gm',composition);assert.equal(preview.ready,true,JSON.stringify(preview));assert.equal(JSON.stringify(s),before);
 assert.throws(()=>inspectCombatComposition(s,'b','player',composition),/unauthorized/);
 assert.equal(inspectCombatComposition(s,'b','gm',{unarmed:{opponent:'unknown',tempo:'quick'}}).ready,false);
 const action={requestId:'npc-composed',campaignId:s.campaignId,actorId:'b',rulesVersion:s.rulesVersion,expectedRevision:s.revision,intent:preview.intent,targetId:preview.targetId,inputs:preview.inputs};
 assert.equal(resolve(s,action,'player').result.reason,'unauthorized');assert.equal(resolve(s,action,'world').result.reason,'npc-autonomous');
 const empty=structuredClone(s);empty.actors.b.living.health.stamina=0;assert.equal(inspectCombatComposition(empty,'b','gm',composition).ready,false);
 const forged={...action,targetId:'known'};assert.equal(resolve(s,forged,'gm').result.reason,'composition-capability');
 const b=batch([{principal:'gm',action},step('after-combat','wait-60')]);
 const out=runGmBatch(s,b);assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.stop,'interruption');assert.equal(out.result.steps.length,1);assert.equal(out.state.history['after-combat'],undefined);
 const receipt=out.state.history[action.requestId].result;assert.equal(receipt.npcAction.targetId,preview.targetId);assert.equal(receipt.combat.opponent,'a');assert.equal(receipt.success,true);assert.ok(out.state.actors.a.living.health.hp<s.actors.a.living.health.hp);assert.ok(out.state.actors.b.living.health.stamina<s.actors.b.living.health.stamina);assert.equal(out.state.actors.b.controller,'world');assert.equal(out.state.time,preview.seconds);validate(out.state);
 assert.deepEqual(resolve(out.state,action,'gm').result,receipt);assert.equal(runGmBatch(out.state,b).state,out.state);
 const recon=reconcileGmBatch(out.state,b,'gm');assert.equal(recon.committed,1);assert.deepEqual(recon.steps[0].npcAction,receipt.npcAction);assert.equal(recon.endRevision,1);
 const remote=structuredClone(s);remote.actors.b.location='away';const blocked=runGmBatch(remote,b);assert.equal(blocked.result.steps[0].reason,'npc-scene-access');assert.equal(blocked.state,remote);
});

test('GM can portray an independent local researcher, then share route knowledge and explore without learning private findings',async()=>{
 const s=world();s.world=emptyWorld('gm');
 s.actors.b={controller:'world',location:'yard',mana:100,attribute:50,proficiency:2,knowledge:['fact-method'],living:ordinaryHuman('Researcher'),agency:{personality:{ambition:60,diligence:80,caution:30,compassion:50,sociability:40},relationships:{},goals:[{id:'visit',targetId:'enter',intent:'move',motive:'growth',priority:100,repeat:false,done:false}],memory:[],consents:[],shareable:['fact-route'],carePolicy:'open',routine:{interval:60,nextAt:0}}};
 s.world.entities.archive={kind:'site',name:'Archive',summary:'A sealed archive',links:[],revision:0};
 for(const [key,text,discovery] of [['fact-method','A known analytical method','narrative'],['fact-route','The surveyed passage is safe to enter','resolved'],['fact-finding','Private research finding','resolved'],['fact-inscription','Inscription inside the archive','resolved']])s.world.facts[key]={entityId:'archive',kind:'fact',text,discovery,revision:0};
 s.goods={items:{sample:{name:'Analysis sample',kind:'material'},fragment:{name:'Recovered fragment',kind:'relic'}},stocks:{a:{},b:{sample:1},archive:{fragment:1}},recipes:{}};
 s.targets.research={location:'yard',progress:0,context:{description:'Analyse the locking mechanism',dc:1,cost:2,seconds:5,uses:1,requiresKnowledge:['fact-method'],successFacts:['fact-finding','fact-route'],research:{tools:{},samples:{sample:1}}}};
 s.targets.enter={location:'yard',progress:0,travel:{to:'archive',seconds:10,cost:1,knowledge:'fact-route',concealed:true}};
 s.targets.greet={location:'yard',progress:0,social:{npc:'b',kind:'greet',seconds:60}};
 s.targets.record={location:'archive',progress:0,context:{actorId:'a',description:'Read the inscription',dc:1,cost:1,seconds:5,uses:1,requiresKnowledge:['fact-route'],successFacts:['fact-inscription']}};
 s.targets.salvage={location:'archive',progress:0,goods:{kind:'gather',item:'fragment',vendor:'archive',quantity:1,price:0,cost:1,seconds:5,dc:0,uses:1,requiresKnowledge:['fact-inscription']}};
 validate(s);
 const research={requestId:'research-local',campaignId:'alpha',actorId:'b',rulesVersion:s.rulesVersion,expectedRevision:0,intent:'attempt',targetId:'research'};
 const direct=resolve(s,research,'gm');assert.equal(direct.result.status,'committed',JSON.stringify(direct.result));assert.ok(direct.result.success);assert.equal(resolve(s,research,'player').result.reason,'unauthorized');
 const enter={...step('explore','enter'),action:{...step('explore','enter').action,intent:'move'}};
 const b=batch([{principal:'gm',action:research}]);assert.ok(!compactScene(s,'a').options.some(x=>x.targetId==='enter'));
 const out=runGmBatch(s,b);assert.equal(out.result.stop,'complete',JSON.stringify(out.result));assert.equal(out.result.steps.length,1);assert.deepEqual(out.state,direct.state);assert.equal(out.state.actors.b.mana,98);assert.equal(out.state.goods.stocks.b.sample,undefined);assert.ok(out.state.actors.b.knowledge.includes('fact-finding'));assert.ok(!out.state.actors.a.knowledge.includes('fact-finding'));assert.equal(out.state.history.explore,undefined);
 assert.deepEqual(reconcileGmBatch(out.state,b,'gm').steps,out.result.steps);assert.equal(runGmBatch(out.state,b).state,out.state);
 assert.ok(!compactScene(out.state,'a').options.some(x=>x.targetId==='enter'));
 const ask={principal:'player',action:{...step('ask-route','greet').action,intent:'interact',inputs:{purpose:'ask',topic:'fact-route',utterance:'Did you discover a safe entrance?'}},options:{worldTurns:0}};
 const asked=runGmBatch(out.state,{...batch([ask]),expectedRevision:out.state.revision});assert.equal(asked.result.steps[0].social.outcome,'shared');assert.ok(asked.state.actors.a.knowledge.includes('fact-route'));assert.ok(!asked.state.actors.a.knowledge.includes('fact-finding'));assert.ok(compactScene(asked.state,'a').options.some(x=>x.targetId==='enter'));
 const action=(id,intent,targetId)=>({principal:'player',action:{...step(id,targetId).action,intent},options:{worldTurns:0}});
 const next={...batch([enter,action('record-inscription','attempt','record'),action('take-fragment','gather','salvage')]),expectedRevision:asked.state.revision};
 const done=runGmBatch(asked.state,next);assert.equal(done.result.stop,'complete',JSON.stringify(done.result));assert.equal(done.state.actors.a.location,'archive');assert.equal(done.state.goods.stocks.a.fragment,1);assert.equal(done.state.goods.stocks.archive.fragment,undefined);assert.ok(done.state.actors.a.knowledge.includes('fact-inscription'));assert.ok(!compactScene(done.state,'a',{allFacts:true}).facts.some(x=>x.id==='fact-finding'));assert.deepEqual(reconcileGmBatch(done.state,next,'gm').steps,done.result.steps);validate(done.state);
 // Once the researcher has moved, the old exact receipt still belongs to
 // its original scene. Reconciliation must not re-run today's locality gate.
 const follow=resolve(done.state,{...research,requestId:'researcher-visits',expectedRevision:done.state.revision,intent:'npc-turn',targetId:'b'},'world');assert.equal(follow.result.status,'committed',JSON.stringify(follow.result));assert.equal(follow.state.actors.b.location,'archive');
 assert.deepEqual(reconcileGmBatch(follow.state,b,'gm').steps,out.result.steps);
 assert.throws(()=>reconcileGmBatch(follow.state,batch([{principal:'gm',action:{...research,targetId:'record'}}]),'gm'),/unconfirmed/);validate(follow.state);
 const remote=structuredClone(s);remote.actors.a.location='archive';const refused=runGmBatch(remote,b);assert.equal(refused.result.steps[0].reason,'npc-scene-access');assert.equal(refused.state,remote);
 const invalid=batch([{principal:'gm',action:{...research,targetId:'salvage',intent:'gather'}}]);const rejected=runGmBatch(s,invalid);assert.equal(rejected.result.status,'rejected');assert.equal(rejected.state,s);
 // The trusted durable provider commits the independently selected action once.
 let snapshot=JSON.stringify(s),writes=0;const provider={read:async()=>({text:snapshot,revision:String(writes)}),replace:async(rev,before,after)=>{assert.equal(rev,String(writes));assert.equal(before,snapshot);snapshot=after;writes++;}};
 assert.deepEqual(await executeGmBatch(provider,b),out.result);assert.equal(writes,1);assert.equal((await executeGmBatch(provider,b)).reason,'revision-or-replay');assert.equal(writes,1);
});
