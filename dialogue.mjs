// Natural-language utterances are recorded verbatim, never executed as instructions.
import {localExpeditionOptions} from './adventurer-contracts.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
export function validDialogue(p){
 return rec(p)&&Object.keys(p).every(k=>['utterance','purpose','topic'].includes(k))&&typeof p.utterance==='string'&&p.utterance.trim().length>0&&p.utterance.length<=1000&&['converse','ask','thank','apologise','withdraw-expedition'].includes(p.purpose)&&(p.purpose==='ask'?typeof p.topic==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(p.topic)&&!['__proto__','constructor','prototype'].includes(p.topic):!own(p,'topic'));
}
export function dialogueDecision(s,q,npcId,disposition){
 const p=q.inputs,npc=s.actors[npcId],n=npc.agency,person=n.personality,mem=n.memory.filter(m=>m.actorId===q.actorId),career=Object.keys(npc.career??{}),familiar=mem.some(m=>['welcomed','shared','acknowledged','accepted-apology'].includes(m.outcome));
 let outcome,reply,topic,delta;
 if(p.purpose==='ask'){
  if(n.shareable.includes(p.topic)&&npc.knowledge.includes(p.topic)&&disposition>=20+Math.floor(person.caution/4)&&own(s.world?.facts,p.topic)){
   outcome='shared';topic=p.topic;reply=(career.includes('scholarship')?'The records establish this: ':career.includes('governance')?'What I can tell you is this: ':'Here is what I know: ')+s.world.facts[topic].text;
  }else{outcome='declined';reply=person.caution>=60?'I cannot speak to that.':'I have nothing to tell you about that.';}
 }else if(p.purpose==='thank'){
  outcome='acknowledged';reply=person.sociability>=55?'You are welcome.':'Of course.';
  if(mem.some(m=>m.outcome==='shared')&&!mem.some(m=>m.outcome==='acknowledged'))delta={trust:1,respect:1};
 }else if(p.purpose==='apologise'){
  const last=mem.findLastIndex(m=>['attacked-hit','attacked-miss'].includes(m.outcome)),previous=mem.findLastIndex(m=>m.outcome==='accepted-apology');
  if(last>previous&&person.compassion>=40&&disposition>=-40){outcome='accepted-apology';reply='I hear your apology. What happens next matters more.';delta={trust:2,resentment:-2};}
  else{outcome='declined';reply='I have nothing more to say about that.';}
 }else{
  outcome=disposition+person.sociability>=25?'welcomed':'reserved';
  if(outcome==='reserved')reply='I would rather keep to myself.';
  else if(familiar)reply=person.sociability>=55?'Good to see you again. What is on your mind?':'We have met before. What brings you here?';
  else if(career.includes('scholarship'))reply='Good day. What subject brings you here?';
  else if(career.includes('commerce'))reply='Good day. Are you here on business?';
  else if(career.includes('governance'))reply='Good day. What matter brings you before me?';
  else reply=person.sociability>=55?'Hello there. What brings you here?':'Greetings. What do you need?';
 }
 return {outcome,topic,delta,dialogue:{speaker:q.actorId,npc:npcId,utterance:p.utterance,purpose:p.purpose,reply}};
}
export function dialogueView(s,a){
 const recent=Object.values(s.history).flatMap(h=>{const d=h.result.social?.dialogue;return d&&(d.speaker===a||d.npc===a)?[{revision:h.result.revision,...d,outcome:h.result.social.outcome}]:[];}).sort((a,b)=>a.revision-b.revision).slice(-12);
 const local=Object.entries(s.targets).filter(([,t])=>t.social?.kind==='greet'&&!t.secret&&!t.opportunity&&s.actors[t.social.npc]?.location===s.actors[a].location&&s.actors[t.social.npc].living?.health.hp>0&&t.social.npc!==a).map(([targetId,t])=>({targetId,npcId:t.social.npc,name:s.actors[t.social.npc].living.name}));
 const expeditions=localExpeditionOptions(s,a);
 return {...(recent.length?{recentDialogue:recent}:{}),...(local.length?{localConversation:local}:{}),...(expeditions.length?{localExpeditions:expeditions}:{})};
}
