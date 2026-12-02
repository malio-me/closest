// User-requested disposable five-character practical life simulation.
// No seeded competence, outcomes, money, relationships, ages or rank changes.
// All choices belong to the delegated test player; all outcomes to the engine.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,resolveEncounter,nextNpcTurn,validate,view,worldView,inspectLocalActions,nativeProgressionOptions} from './engine.mjs';
import {dialogueRequest} from './gameplay.mjs';
const seeds=[71181936,448979838,2046575113,2754756390,3659862166];
const YEAR=31536000,actor='a',principal='player';
const systems=['martial','arcane','runic','souls','dimensional','transmutation','covenant','mysticism','divineFirmaments'];
function snapshot(s){
 const v=view(s,actor,principal),a=s.actors[actor],w=worldView(s,principal,actor);
 const person={name:a.living.name,gender:v.living.gender,race:v.living.race,origin:a.living.origin,age:v.lifecycle?.ageSeconds/YEAR,location:s.world.entities[a.location]?.name??a.location,date:w.date,time:s.time,coins:s.economy.balances.a,health:v.living.health,persona:v.persona,background:v.background,careers:a.career??{},family:v.kinship,relatives:v.relatives??[],memberships:v.memberships??[],inventory:v.inventory??[],knownHistory:w.facts.filter(f=>f.id.includes('-public')||f.id.startsWith('fact-player-')).map(({id,text,kind})=>({id,text,kind})),native:Object.fromEntries(systems.filter(k=>s[k]?.a).map(k=>[k,s[k].a])),status:v.lifecycle?.status};
 return person;
}
for(const [index,seed] of seeds.entries())test('Random life '+(index+1),{timeout:900000},()=>{
 const campaignId='random-life-'+(index+1);
 let s=createStartingWorld({campaignId,seed,generatedWorld:true,physicalEndurance:true,creation:{randomize:true,nativeHistory:'random'}});
 validate(s);const initial=snapshot(s),events=[],rejections=[],uses=new Map(),visits=new Map([[s.actors.a.location,1]]);
 const historyIds=new Set(Object.keys(s.history));
 const pick=(xs,score)=>xs.slice().sort((a,b)=>score(b)-score(a)||a.targetId.localeCompare(b.targetId))[0];
 const action=(x,inputs)=>{
  const q={campaignId,actorId:actor,requestId:'life-'+s.revision,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:x.intent,targetId:x.targetId,...(inputs?{inputs}:{})};
  const before=s,from=s.world.entities[s.actors.a.location]?.name??s.actors.a.location,coins=s.economy.balances.a;
  const r=resolveEncounter(s,q,principal);
  uses.set(x.targetId,(uses.get(x.targetId)??0)+1);
  if(r.result.status!=='committed'){assert.equal(r.state,s);rejections.push({intent:x.intent,target:x.targetId,reason:r.result.reason});return false;}
  s=r.state;validate(s);assert.deepEqual(resolve(s,q,principal).result,r.result);
  const receipt=r.result,to=s.world.entities[s.actors.a.location]?.name??s.actors.a.location;
  if(from!==to)visits.set(s.actors.a.location,(visits.get(s.actors.a.location)??0)+1);
  events.push({revision:receipt.revision,time:s.time,elapsed:s.time-before.time,intent:x.intent,target:x.targetId,name:x.name??x.kind??x.targetId,success:receipt.success??null,from,to,coinDelta:s.economy.balances.a-coins,...Object.fromEntries(['occupation','inventory','social','combat','health','discovery','affiliation','institution','martial','arcane','runic','soul','dimensional','transmutation','covenant','mysticism','godhood'].filter(k=>receipt[k]!==undefined).map(k=>[k,receipt[k]]))});
  // Existing NPC scheduler selects its own feasible goal; the narrator never
  // chooses its consent or result. Record only impacts on this test player.
  const turn=nextNpcTurn(s,'world',{focusActor:actor});if(turn){const n=resolve(s,turn,'world');if(n.result.status==='committed'){s=n.state;validate(s);const rr=n.result;if(rr.combat?.opponent===actor)events.push({revision:rr.revision,time:s.time,intent:'npc-turn',combat:rr.combat});}}
  return true;
 };
 const traits=initial.persona?.traits??[],speech=initial.persona?.speech??'Direct';
 const interested=systems.filter(k=>s[k]?.a).map(k=>k==='souls'?'soul':k==='divineFirmaments'?'godhood':k);
 const knownJobs=Object.keys(s.actors.a.career??{});
 let spoke=0;
 for(let i=0;i<20&&!s.lifecycles?.a?.death&&s.actors.a.living.health.hp>0;i++){
  const a=s.actors.a,v=view(s,actor,principal);
  const local=inspectLocalActions(s,actor,principal).options.filter(x=>(uses.get(x.targetId)??0)<3);
  const native=nativeProgressionOptions(s,actor,principal).filter(x=>interested.some(k=>x.intent==='cultivate-'+k)&&(uses.get(x.targetId)??0)<2);
  const work=local.filter(x=>['work','apprentice','qualify'].includes(x.intent));
  const rest=local.filter(x=>x.intent==='rest');
  const travel=local.filter(x=>x.intent==='move'&&!visits.has(x.destination));
  const notices=local.filter(x=>x.intent==='attempt'&&!x.hazardous&&!uses.has(x.targetId));
  const needsRest=a.mana<18||a.living.health.hp*2<a.living.health.maxHp||a.living.health.stamina!==undefined&&a.living.health.stamina*3<a.living.health.maxStamina;
  if((i===0||i===7||i===14)&&spoke<3){
   const people=(v.localConversation??[]).filter(x=>!s.actors[x.npcId]?.wildlife&&!uses.has(x.targetId));
   const person=pick(people,x=>x.npcId.startsWith('player-parent-')?100:0);
   if(person){
    const utterance=speech==='Warm'?'Good morning. How are things here?':speech==='Measured'?'Good day. I would appreciate hearing how things stand here.':'Hello. How are things here?';
    const request=dialogueRequest({campaignId,actorId:actor,requestId:'unused',expectedRevision:s.revision,rulesVersion:s.rulesVersion,targetId:person.targetId,utterance,purpose:'converse'});
    action({intent:'interact',targetId:request.targetId,name:person.name},request.inputs);spoke++;continue;
   }
  }
  let x;
  if(needsRest)x=pick(rest,x=>x.seconds);
  if(!x&&i%5===3)x=pick(notices,x=>x.kind==='observation'?2:1);
  if(!x&&i%5===4)x=pick(travel,x=>(traits.includes('curious')?3:0)+(x.destination.includes('seeded-frontier')?2:0));
  if(!x&&interested.length&&i%3===1)x=pick(native,x=>/ignite|awaken|perceive|prove|study|open|condition|attune/.test(x.kind)?10:0);
  if(!x)x=pick(work,x=>(knownJobs.includes(x.profession)?10:0)+(x.wage??0)-(x.fee??0)+(x.intent==='qualify'?5:0)-2*(uses.get(x.targetId)??0));
  if(!x)x=pick(notices,x=>1);
  if(!x)x=pick(native,x=>1);
  if(!x)x=pick(travel,x=>1);
  if(!x)x=pick(rest,x=>1);
  if(!x)break;
  action(x);
 }
 const end=snapshot(s),newReceipts=Object.entries(s.history).filter(([id])=>!historyIds.has(id));
 assert.equal(new Set(newReceipts.map(([id])=>id)).size,newReceipts.length);
 assert.ok(end.time>=initial.time);validate(s);
 const report={index:index+1,seed,campaignId,initial,end,events,rejections,committedReceipts:newReceipts.length,elapsedSeconds:end.time-initial.time,stop:s.lifecycles?.a?.death?'death':s.actors.a.living.health.hp<=0?'incapacitated':'bounded observation ended'};
 console.log('LIFE_RESULT '+JSON.stringify(report));
 assert.ok(events.some(x=>x.intent!=='npc-turn'),'no player action committed');
});
