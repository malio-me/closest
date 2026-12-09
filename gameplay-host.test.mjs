import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,readFileSync,rmSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {currentFixture as fixture,validate,resolve} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {createGameplayHost} from './gameplay-host.mjs';
import {dialogueRequest} from './gameplay.mjs';
const playerToken='local-player-test-credential-00001',gmToken='local-gm-test-credential-00000001';
const scope={campaignId:'alpha',actorId:'a'};
async function open(root){
 const server=createGameplayHost({root,...scope,playerToken,gmToken});
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
 const url='http://127.0.0.1:'+server.address().port;
 return {close:()=>new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve())),visual:async(q,cursor)=>{const r=await fetch(url+'/command',{method:'POST',headers:{Authorization:'Bearer '+playerToken,'Content-Type':'application/json',Accept:'text/html',...(cursor===undefined?{}:{'X-Elyndra-After-Receipt':String(cursor)})},body:JSON.stringify(q)});return {code:r.status,type:r.headers.get('content-type'),csp:r.headers.get('content-security-policy'),html:await r.text()};},call:async(q,credential=playerToken)=>{
  const r=await fetch(url+(q===undefined?'/scene':'/command'),{method:q===undefined?'GET':'POST',headers:{Authorization:'Bearer '+credential,...(q===undefined?{}:{'Content-Type':'application/json'})},...(q===undefined?{}:{body:JSON.stringify(q)})});
  return {code:r.status,result:await r.json()};
 }};
}
test('G01 actual HTTP scene, natural dialogue, atomic action, persistence and scoped reconciliation',async()=>{
 const root=mkdtempSync(join(tmpdir(),'elyndra-host-')),path=join(root,'alpha.json');
 let host;
 try{
  const s=fixture('alpha');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Traveller');
  s.actors.b={...structuredClone(s.actors.a),controller:'world',living:ordinaryHuman('Neighbour'),agency:{personality:{ambition:50,diligence:50,caution:50,compassion:50,sociability:65},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
  s.targets.greet={location:'yard',progress:0,social:{npc:'b',kind:'greet',seconds:60}};
  s.world.entities.secret={kind:'site',name:'Hidden cellar',summary:'Unknown place',links:[],revision:0};
  s.world.facts['fact-hidden']={entityId:'secret',text:'Private secret',kind:'fact',discovery:'narrative',revision:0};
  validate(s);writeFileSync(path,JSON.stringify(s));writeFileSync(join(root,'beta.json'),JSON.stringify(fixture('beta')));
  const original=readFileSync(path,'utf8'),other=readFileSync(join(root,'beta.json'),'utf8');
  host=await open(root);
  assert.equal((await host.call(undefined,'wrong')).code,401);
  const scene=(await host.call()).result;assert.equal(scene.revision,0);assert.equal(scene.time,0);assert.equal(scene.location,'yard');
  assert.deepEqual(scene.conversation,[{targetId:'greet',npcId:'b',name:'Neighbour'}]);assert.ok(!JSON.stringify(scene).includes('Private secret'));assert.ok(Array.isArray(scene.options));
  const visual=await host.visual({intent:'gameplay-scene',records:['character','resources'],hidden:['resources']});
  assert.equal(visual.code,200);assert.match(visual.type,/text\/html/);assert.match(visual.csp,/default-src 'none'/);assert.match(visual.html,/Traveller/);assert.doesNotMatch(visual.html,/data-kind="resources"|Private secret/);assert.match(visual.html,/<li>Personal resources<\/li>/);
  assert.equal(readFileSync(path,'utf8'),original);
  const privateContext=await host.call({intent:'gm-context',actorId:'a',selection:{entityIds:['secret']}},gmToken);
  assert.equal(privateContext.code,200);assert.ok(privateContext.result.facts.some(f=>f.id==='fact-hidden'&&!f.knownToPlayer));assert.ok(privateContext.result.people.some(p=>p.id==='b'));
  assert.equal((await host.call({intent:'gm-context',actorId:'a'})).code,403);assert.equal(readFileSync(path,'utf8'),original);
  for(const q of [{intent:'view'},{intent:'gm-reveal'},{intent:'gameplay-view',campaignId:'beta'},{intent:'gameplay-view',actorId:'b'},{intent:'gameplay-create',creationOptions:{}}])assert.equal((await host.call(q)).code,403);
  assert.equal((await host.call({intent:'gameplay-turn'},gmToken)).code,403);
  const say={...scope,intent:'gameplay-say',requestId:'hello',expectedRevision:scene.revision,rulesVersion:scene.rulesVersion,targetId:'greet',utterance:'Good morning. How are you?',worldTurns:0};
  const first=(await host.call(say)).result;assert.equal(first.status,'committed',JSON.stringify(first));assert.equal(first.social.dialogue.utterance,say.utterance);assert.ok(first.social.dialogue.reply);assert.equal(first.current.time,60);
  const after=readFileSync(path,'utf8');const shown=await host.visual({intent:'gameplay-reconcile',action:dialogueRequest(say)});
  assert.match(shown.html,/data-receipt-revision="1"/);assert.match(shown.html,/class="speech"/);
  assert.doesNotMatch((await host.visual({intent:'gameplay-reconcile',action:dialogueRequest(say)},first.receiptRevision)).html,/class="speech"|data-receipt-revision/);
  assert.deepEqual((await host.call(say)).result,first);assert.equal(readFileSync(path,'utf8'),after);
  await host.close();host=await open(root);
  assert.deepEqual((await host.call({intent:'gameplay-reconcile',action:dialogueRequest(say)})).result,first);
  const current=(await host.call()).result;
  const action={...scope,requestId:'practice-one',expectedRevision:current.revision,rulesVersion:current.rulesVersion,intent:'practice',targetId:'stone'};
  const envelope={intent:'gameplay-turn',action,worldTurns:0};
  const committed=(await host.call(envelope)).result;assert.equal(committed.status,'committed',JSON.stringify(committed));assert.equal(committed.receiptRevision,current.revision+1);
  const saved=readFileSync(path,'utf8'),state=JSON.parse(saved);assert.equal(state.actors.a.mana,s.actors.a.mana-10);validate(state);
  assert.deepEqual((await host.call(envelope)).result,committed);
  const stale=(await host.call({...envelope,action:{...action,requestId:'stale'}})).result;assert.equal(stale.reason,'revision');
  assert.equal((await host.call({...envelope,action:{...action,campaignId:'beta'}})).code,403);
  assert.equal((await host.call({intent:'gameplay-reconcile',action:{...action,requestId:'absent'}})).code,400);
  assert.equal(readFileSync(path,'utf8'),saved);assert.equal(readFileSync(join(root,'beta.json'),'utf8'),other);
  // GM authoring uses a separate configured credential. Revelation remains
  // an ordinary engine transaction, not a fabricated scene detail.
  const revealed=(await host.call({intent:'gm-reveal',requestId:'reveal',expectedRevision:state.revision,rulesVersion:state.rulesVersion,inputs:{actorId:'a',facts:['fact-hidden']}},gmToken)).result;
  assert.equal(revealed.status,'committed',JSON.stringify(revealed));assert.ok(JSON.stringify((await host.call()).result).includes('Private secret'));
 }finally{if(host)await host.close();rmSync(root,{recursive:true,force:true});}
});


test('G03 authenticated host continues into a genuinely ascended identity without granting unrelated actor access',async()=>{
 const root=mkdtempSync(join(tmpdir(),'elyndra-divine-host-')),path=join(root,'alpha.json');let host;
 try{
  const s=fixture('alpha');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Mortal');s.actors.a.attribute=50;
  s.actors.other={...structuredClone(s.actors.a),living:ordinaryHuman('Unrelated player-controlled person')};
  const proof={law:'guided-practice-v1',discipline:'soul',capability:'stability'};
  const registered=resolve(s,{requestId:'register',campaignId:'alpha',expectedRevision:0,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{lifecycles:{a:{ageSeconds:100}},targets:{proof:{location:'yard',progress:0,nativeChallenge:{kind:'demonstrate',...proof,minimumCP:0,cost:1,seconds:2,dc:1}},ascend:{location:'yard',progress:0,ascension:{mortal:'a',divineId:'divine-a',mode:'living',name:'Awakened identity',realm:'firmament',maxHp:120,seconds:4,cost:3,proof}}}}},'gm');
  assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));writeFileSync(path,JSON.stringify(registered.state));host=await open(root);
  const scene=(await host.call()).result;
  const action=(current,intent,targetId,actorId='a')=>({campaignId:'alpha',actorId,requestId:'host-'+current.revision+'-'+targetId,expectedRevision:current.revision,rulesVersion:current.rulesVersion,intent,targetId});
  const turn=async a=>(await host.call({intent:'gameplay-turn',action:a,worldTurns:0})).result;
  assert.equal((await host.call({intent:'gameplay-view',actorId:'divine-a'})).code,403);
  assert.equal((await host.call({intent:'gameplay-view',actorId:'other'})).code,403);
  assert.equal((await turn(action(scene,'ascend','ascend'))).reason,'ascension-capability');
  const earned=await turn(action(scene,'demonstrate','proof'));assert.equal(earned.status,'committed',JSON.stringify(earned));
  const req=action(earned.current,'ascend','ascend'),ascended=await turn(req);assert.equal(ascended.status,'committed',JSON.stringify(ascended));assert.deepEqual(ascended.continuation,{actorId:'divine-a',kind:'divine'});
  assert.ok(ascended.action.windows.some(x=>x.kind==='divinity'));
  const selection=(await host.call({intent:'gameplay-perspective',destination:'divine-a'})).result;assert.equal(selection.actorId,'divine-a');
  const divine=await host.call({intent:'gameplay-record',actorId:'divine-a',scene:'divine'});assert.equal(divine.code,200);assert.equal(divine.result.location,'firmament');assert.ok(divine.result.status.windows.some(x=>x.kind==='divinity'&&x.rows.some(y=>y.label==='Divinity points'&&y.value===0)));
  assert.equal((await host.call({intent:'gameplay-patronage',actorId:'divine-a'})).code,200);
  const divineScene=await host.call({intent:'gameplay-scene',actorId:'divine-a',scene:'divine'});assert.equal(divineScene.code,200);assert.deepEqual(divineScene.result.continuity.links,[{actorId:'a',kind:'mortal'}]);assert.ok(Array.isArray(divineScene.result.options));
  assert.match((await host.visual({intent:'gameplay-scene',actorId:'divine-a',scene:'divine'})).html,/Divine legacy/);
  const saved=readFileSync(path,'utf8');assert.deepEqual(await turn(req),ascended);assert.equal(readFileSync(path,'utf8'),saved);
  await host.close();host=await open(root);assert.equal((await host.call({intent:'gameplay-view',actorId:'divine-a'})).code,200);
  assert.equal((await host.call({intent:'gameplay-perspective',actorId:'divine-a',destination:'a'})).result.actorId,'a');
  assert.equal((await host.call({intent:'gameplay-turn',action:action(divine.result,'practice','stone','other'),worldTurns:0})).code,403);
  assert.equal((await host.call({intent:'gameplay-turn',actorId:'a',action:action(divine.result,'practice','stone','divine-a'),worldTurns:0})).code,403);
  assert.equal(readFileSync(path,'utf8'),saved);validate(JSON.parse(saved));
 }finally{if(host)await host.close();rmSync(root,{recursive:true,force:true});}
});

test('authenticated host records contextual medical willingness without granting treatment',async()=>{
 const root=mkdtempSync(join(tmpdir(),'elyndra-care-host-')),path=join(root,'alpha.json');let host;
 try{
  const s=fixture('alpha');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Healer');
  s.actors.b={...structuredClone(s.actors.a),controller:'world',living:ordinaryHuman('Patient'),agency:{personality:{ambition:50,diligence:50,caution:50,compassion:50,sociability:50},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted'}};
  s.actors.b.living.health.hp=50;s.targets.clinic={location:'yard',progress:0,healthCare:{kind:'treat',patient:'b',hp:20,cost:2,seconds:5,uses:3,consentWindow:12,consentSeconds:2}};
  validate(s);writeFileSync(path,JSON.stringify(s));host=await open(root);
  const action={...scope,requestId:'context-care',expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'request-care',targetId:'clinic',inputs:{npcDecision:true}};
  const command={...scope,intent:'gameplay-turn',action,worldTurns:0};
  assert.equal((await host.call(command)).result.reason,'gameplay-scope');
  const accepted=(await host.call(command,gmToken)).result;assert.equal(accepted.status,'committed',JSON.stringify(accepted));assert.equal(accepted.social.outcome,'accepted');
  assert.equal(JSON.parse(readFileSync(path,'utf8')).actors.b.living.health.hp,50);assert.deepEqual((await host.call(command,gmToken)).result,accepted);
  const treatment={...scope,requestId:'context-treatment',expectedRevision:accepted.current.revision,rulesVersion:s.rulesVersion,intent:'treat',targetId:'clinic'};
  const treated=(await host.call({...scope,intent:'gameplay-turn',action:treatment,worldTurns:0})).result;assert.equal(treated.status,'committed',JSON.stringify(treated));
  const saved=JSON.parse(readFileSync(path,'utf8'));assert.equal(saved.actors.b.living.health.hp,70);assert.equal(saved.actors.b.agency.consents.length,0);validate(saved);
 }finally{if(host)await host.close();rmSync(root,{recursive:true,force:true});}
});

test('authenticated GM selects local NPC research through the existing action gateway',async()=>{
 const root=mkdtempSync(join(tmpdir(),'elyndra-research-host-')),path=join(root,'alpha.json');let host;
 try{
  const s=fixture('alpha');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Traveller');
  const researcher={...structuredClone(s.actors.a),controller:'world',attribute:50,knowledge:['fact-method'],living:ordinaryHuman('Researcher'),agency:{personality:{ambition:10,diligence:30,caution:70,compassion:80,sociability:30},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
  const reg=resolve(s,{campaignId:'alpha',requestId:'research-register',expectedRevision:0,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{actors:{b:researcher},entities:{lab:{kind:'site',name:'Laboratory',summary:'Known laboratory',links:[]}},facts:{'fact-method':{entityId:'lab',kind:'fact',text:'Known measurement method',discovery:'narrative'},'fact-finding':{entityId:'lab',kind:'fact',text:'Measured response',discovery:'resolved'}},items:{sample:{name:'Sample',kind:'material'}},stocks:{b:{},lab:{sample:1}},targets:{experiment:{location:'yard',progress:0,context:{description:'Measure the sample',dc:1,cost:1,seconds:5,uses:1,requiresKnowledge:['fact-method'],successFacts:['fact-finding'],research:{tools:{},samples:{sample:1}}}}}}},'gm');
  assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));reg.state.goods.stocks.b.sample=1;delete reg.state.goods.stocks.lab.sample;validate(reg.state);writeFileSync(path,JSON.stringify(reg.state));host=await open(root);
  const action={campaignId:'alpha',actorId:'b',requestId:'research-host-action',expectedRevision:reg.state.revision,rulesVersion:s.rulesVersion,intent:'attempt',targetId:'experiment'};
  assert.equal((await host.call(action)).code,403);
  const result=(await host.call(action,gmToken)).result;assert.equal(result.status,'committed',JSON.stringify(result));assert.equal(result.success,true);assert.deepEqual((await host.call(action,gmToken)).result,result);
  const saved=JSON.parse(readFileSync(path,'utf8'));assert.ok(saved.actors.b.knowledge.includes('fact-finding'));assert.equal(saved.goods.stocks.b.sample,undefined);assert.equal(saved.time,5);validate(saved);
 }finally{if(host)await host.close();rmSync(root,{recursive:true,force:true});}
});

test('GM transport registers a contextual person, reveals a known fact and resolves a greeting in one ordinary locked batch',async()=>{
 const root=mkdtempSync(join(tmpdir(),'elyndra-live-gm-')),path=join(root,'alpha.json');let host;
 try{
  const s=fixture('alpha');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Traveller');
  s.world.entities.yard={kind:'settlement',name:'Crossing',summary:'Ferry settlement',links:[],revision:0};
  s.world.facts['fact-crossing']={entityId:'yard',text:'The ferry households maintain the crossing.',kind:'fact',discovery:'narrative',revision:0};
  s.world.entities.archive={kind:'site',name:'Archive',summary:'A known distant archive',links:[],revision:0};
  s.world.facts['fact-archive']={entityId:'archive',text:'A disclosed distant record.',kind:'fact',discovery:'narrative',revision:0};
  s.actors.a.knowledge.push('fact-crossing','fact-archive');
  validate(s);writeFileSync(path,JSON.stringify(s));host=await open(root);
  const mk=(requestId,intent,inputs,principal='gm',targetId)=>({principal,action:{requestId,intent,campaignId:'alpha',rulesVersion:s.rulesVersion,...(inputs?{inputs}:{}),...(principal==='player'?{actorId:'a',targetId}:{} )},...(principal==='player'?{options:{worldTurns:0}}:{})});
  const author=mk('host-new-person','gm-register',{characters:{location:'yard',context:['fact-crossing'],members:[{id:'ferry-worker',name:'Ila Reed',age:35,story:'A ferry worker with independent responsibilities.',history:[{key:'private',age:23,text:'A private dispute about an old contract.'}]}]}});
  const reveal=mk('host-meet-person','gm-reveal',{actorId:'a',facts:['fact-ferry-worker-biography']});
  const greet=mk('host-greet-person','interact',{purpose:'converse',utterance:'Good morning.'},'player','greet-ferry-worker');
  const invalid=mk('host-invalid-wait','wait',undefined,'player','wait-0'),later=mk('host-later-wait','wait',undefined,'player','wait-60');
  const batch={campaignId:'alpha',actorId:'a',expectedRevision:0,steps:[author,reveal,greet,invalid,later]};
  const envelope={intent:'gm-batch',actorId:'a',batch};
  const before=readFileSync(path,'utf8');
  const sceneCommand={intent:'gm-scene',actorId:'a'};
  assert.equal((await host.call(sceneCommand)).code,403);
  assert.equal((await host.call({...sceneCommand,campaignId:'beta'},gmToken)).code,403);
  assert.equal((await host.call({...sceneCommand,actorId:'missing'},gmToken)).code,403);
  const compact=await host.call(sceneCommand,gmToken);assert.equal(compact.code,200,JSON.stringify(compact));
  assert.equal(compact.result.revision,batch.expectedRevision);assert.equal(compact.result.status,undefined);
  assert.deepEqual(compact.result.facts.map(f=>f.id),['fact-crossing']);
  const detailed=await host.call({...sceneCommand,selection:{records:['character'],factIds:['fact-archive']}},gmToken);
  assert.equal(detailed.code,200);assert.ok(detailed.result.status.windows.some(w=>w.kind==='character'));assert.ok(detailed.result.facts.some(f=>f.id==='fact-archive'));
  assert.equal(readFileSync(path,'utf8'),before);
  assert.equal((await host.call(envelope)).code,403);
  assert.equal((await host.call({...envelope,batch:{...batch,campaignId:'beta'}},gmToken)).code,403);
  assert.equal(readFileSync(path,'utf8'),before);
  const reply=await host.call(envelope,gmToken);assert.equal(reply.code,200,JSON.stringify(reply));assert.equal(reply.result.status,'committed');assert.equal(reply.result.stop,'rejected');assert.equal(reply.result.steps.length,4);assert.equal(reply.result.time,60);
  const bytes=readFileSync(path,'utf8'),saved=JSON.parse(bytes);validate(saved);assert.equal(saved.revision,3);assert.equal(saved.history['host-later-wait'],undefined);assert.equal(saved.history['host-greet-person'].result.social.dialogue.utterance,'Good morning.');
  assert.ok(saved.actors.a.knowledge.includes('fact-ferry-worker-biography'));assert.ok(!saved.actors.a.knowledge.includes('fact-ferry-worker-history-private'));
  const scene=(await host.call()).result;assert.ok(scene.conversation.some(x=>x.npcId==='ferry-worker'));assert.ok(!JSON.stringify(scene).includes('A private dispute'));
  const retry=await host.call(envelope,gmToken);assert.equal(retry.result.reason,'revision-or-replay');assert.equal(readFileSync(path,'utf8'),bytes);
  const reconcile={...envelope,intent:'gm-batch-reconcile'};assert.equal((await host.call(reconcile)).code,403);const confirmed=await host.call(reconcile,gmToken);assert.equal(confirmed.code,200,JSON.stringify(confirmed));assert.equal(confirmed.result.committed,3);assert.deepEqual(confirmed.result.steps,reply.result.steps.slice(0,3));assert.deepEqual(confirmed.result.unconfirmedRequests,['host-invalid-wait','host-later-wait']);assert.equal(readFileSync(path,'utf8'),bytes);
  const context=await host.call({intent:'gm-context',actorId:'a'},gmToken);assert.ok(context.result.facts.some(f=>f.id==='fact-ferry-worker-history-private'&&!f.knownToPlayer));
  // Resume the exact committed scene via the same authenticated transport.
  await host.close();host=await open(root);
  const resumed=await host.call({...sceneCommand,selection:{allFacts:true}},gmToken);
  assert.equal(resumed.code,200);assert.equal(resumed.result.revision,saved.revision);assert.equal(resumed.result.time,saved.time);
  assert.ok(resumed.result.facts.some(f=>f.id==='fact-ferry-worker-biography'));assert.ok(!JSON.stringify(resumed.result).includes('A private dispute'));
  assert.equal((await host.call({...sceneCommand,actorId:'ferry-worker'},gmToken)).code,403);
  assert.deepEqual((await host.call(reconcile,gmToken)).result,confirmed.result);assert.equal(readFileSync(path,'utf8'),bytes);
 }finally{if(host)await host.close();rmSync(root,{recursive:true,force:true});}
});

test('authenticated GM prepares, fills and finalizes an established world before player access',async()=>{
 const root=mkdtempSync(join(tmpdir(),'elyndra-world-first-host-')),path=join(root,'alpha.json'),draftPath=join(root,'alpha.world-draft.json');let host;
 try{
  const other=JSON.stringify(fixture('beta'));writeFileSync(join(root,'beta.json'),other);host=await open(root);
  const gm=q=>host.call(q,gmToken),prepare={intent:'gameplay-world-prepare',worldOptions:{seed:489137,worldRegion:'asteria',physicalEndurance:false}};
  for(const intent of ['gameplay-world-prepare','gameplay-world-fill','gameplay-world-view','gameplay-world-finalize'])assert.equal((await host.call({intent})).code,403);
  assert.equal((await gm({...prepare,campaignId:'beta'})).code,403);
  assert.equal((await gm({...prepare,actorId:'a'})).code,403);
  const prepared=await gm(prepare);assert.equal(prepared.code,200,JSON.stringify(prepared.result));assert.equal(prepared.result.stage,'world-before-character');assert.equal(existsSync(path),false);
  const first=readFileSync(draftPath,'utf8');assert.equal((await host.call()).code,400);assert.equal((await gm(prepare)).code,503);assert.equal(readFileSync(draftPath,'utf8'),first);
  const inspected=await gm({intent:'gameplay-world-view',selection:{location:'asteria-capital'}});assert.equal(inspected.code,200,JSON.stringify(inspected.result));assert.ok(inspected.result.characterOptions.locations.some(x=>x.id==='asteria-capital'));assert.ok(inspected.result.characterOptions.training.length);assert.equal(inspected.result.revision,prepared.result.revision);
  assert.equal(readFileSync(draftPath,'utf8'),first);
  const registration={campaignId:'alpha',requestId:'world-first-public-history',intent:'gm-register',expectedRevision:inspected.result.revision,rulesVersion:inspected.result.rulesVersion,inputs:{entities:{'new-world-archive':{kind:'institution',name:'An established archive',summary:'A regional record of previous generations.',links:[{kind:'entity',id:'asteria-capital'}]}},facts:{'fact-new-world-archive':{entityId:'new-world-archive',kind:'fact',discovery:'narrative',text:'A private historical record awaiting discovery.'}}}};
  const fill={intent:'gameplay-world-fill',registration},added=await gm(fill);assert.equal(added.code,200,JSON.stringify(added.result));assert.equal(added.result.result.status,'committed',JSON.stringify(added.result));const second=readFileSync(draftPath,'utf8');
  assert.equal((await gm(fill)).result.result.status,'committed');assert.equal(readFileSync(draftPath,'utf8'),second);
  const finalize={intent:'gameplay-world-finalize',expectedRevision:added.result.revision,creationOptions:{playerName:'Mira',region:'lythria',playerAge:22,creation:{origin:'commoner',race:'human',family:'none',discipline:'none'}}};
  assert.equal((await gm({...finalize,expectedRevision:prepared.result.revision})).code,503);assert.equal(readFileSync(draftPath,'utf8'),second);assert.equal(existsSync(path),false);
  await host.close();host=await open(root);
  const done=await gm(finalize);assert.equal(done.code,200,JSON.stringify(done.result));assert.equal(done.result.location,'lythria-capital');assert.equal(existsSync(draftPath),false);
  const saved=readFileSync(path,'utf8'),state=JSON.parse(saved);validate(state);assert.equal(state.actors.a.living.name,'Mira');assert.ok(state.world.facts['fact-new-world-archive']);assert.equal(state.time,prepared.result.time);
  const scene=await host.call();assert.equal(scene.code,200);assert.equal(scene.result.location,'lythria-capital');assert.ok(!JSON.stringify(scene.result).includes('A private historical record awaiting discovery.'));
  assert.equal((await gm(finalize)).code,503);assert.equal((await gm({intent:'gameplay-world-view'})).code,400);assert.equal(readFileSync(path,'utf8'),saved);assert.equal(readFileSync(join(root,'beta.json'),'utf8'),other);
 }finally{if(host)await host.close();rmSync(root,{recursive:true,force:true});}
});
