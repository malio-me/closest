import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fixture,validate} from './engine.mjs';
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
