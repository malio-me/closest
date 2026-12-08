import {architectureCondition} from './native-trauma.mjs';
import {soulPerceptionContribution} from './native-combat-delivery.mjs';
// Pursuit is an observation and a later ordinary movement, never a queued
// attack or a second clock. Memories use the existing actor-owned journal.
const live=(s,a)=>!!s.actors[a]?.living?.health.hp&&!s.lifecycles?.[a]?.death&&!s.reincarnations?.[a];
const hostile=new Set(['attacked-hit','attacked-miss','combat-hit','combat-miss','combat-countered','combat-suppressed','combat-staggered']);
const WINDOW=60;
export function knownHostility(s,a,b){
 const memory=s.actors[a]?.agency?.memory??[];
 for(let i=memory.length-1;i>=0;i--){
  const e=memory[i],t=s.targets[e.targetId],c=t?.combat;
  if(s.time-e.time>90)continue;
  const outgoing=e.actorId===a&&t?.context?.actorId===a&&c?.kind==='strike'&&c.opponent===b;
  const incoming=e.actorId===b&&t?.context?.actorId===b&&(c?.kind==='strike'&&c.opponent===a||c?.kind==='area'&&c.opponents.includes(a));
  if(outgoing&&e.outcome==='combat-defeated')return false;
  if((outgoing||incoming)&&hostile.has(e.outcome))return true;
 }
 return false;
}
const remember=(n,a,b,targetId,outcome)=>n.actors[a].agency.memory.push({revision:n.revision,time:n.time,actorId:b,targetId,intent:'move',outcome});
// Only an observer present at departure, with existing hostile contact and
// knowledge of the visible route, gains a trace. No hidden route is exposed.
export function observeDeparture(s,n,a,targetId,protectedRoute){
 const t=s.targets[targetId],route=t?.travel;
 if(!route||t.secret||route.concealed||protectedRoute)return;
 for(const [b,observer] of Object.entries(s.actors)){
  if(a===b||!live(s,b)||!observer.agency?.combatTactics||observer.location!==t.location||
     route.knowledge&&!observer.knowledge.includes(route.knowledge)||!knownHostility(s,b,a))continue;
  remember(n,b,a,targetId,'combat-trail');
 }
}
export function pursuitTrails(s,a){
 const actor=s.actors[a],memory=actor.agency?.memory??[],seen=new Set(),trails=[];
 for(let i=memory.length-1;i>=0;i--){
  const e=memory[i],t=s.targets[e.targetId];
  if(e.intent!=='move'||!['combat-trail','native-trail'].includes(e.outcome)||seen.has(e.actorId))continue;
  seen.add(e.actorId);
  if(s.time-e.time>WINDOW||!t?.travel||t.secret||t.travel.concealed&&e.outcome!=='native-trail'||
     t.location!==actor.location||t.travel.knowledge&&!actor.knowledge.includes(t.travel.knowledge))continue;
  // A trace already followed is spent as information, not as a route use.
  if(memory.slice(i+1).some(x=>x.actorId===a&&x.intent==='move'&&x.targetId===e.targetId))continue;
  trails.push({actorId:e.actorId,targetId:e.targetId,time:e.time});
 }
 return trails;
}
export function observePursuitArrival(s,n,a,targetId){
 const trail=pursuitTrails(s,a).filter(x=>x.targetId===targetId);
 for(const x of trail){
  // The only current enemy-location check is at the actual arrival site,
  // never during planning. An old trail can lead to an empty location.
  if(live(n,x.actorId)&&n.actors[x.actorId].location===n.actors[a].location)
   remember(n,a,x.actorId,targetId,'pursuit-contact');
 }
}
export function pursuitContacts(s,a){
 const actor=s.actors[a],memory=actor.agency?.memory??[];
 return memory.filter(e=>e.outcome==='pursuit-contact'&&e.intent==='move'&&s.time-e.time<=WINDOW&&s.targets[e.targetId]?.travel?.to===actor.location&&live(s,e.actorId)&&s.actors[e.actorId].location===actor.location&&knownHostility(s,a,e.actorId));
}

// A deliberate paid native search may establish a trace on a known route.
// The search target describes a hypothesis, not a guaranteed departure.
// Only actual recent departure receipts can answer that hypothesis.
export function trackingDefinition(s,t){
 const c=t.combat,a=t.context?.actorId,r=s.targets[c?.route];
 if(c?.kind!=='track'||Object.keys(c).some(k=>!['kind','opponent','route'].includes(k))||
    c.opponent===a||!s.actors[c.opponent]?.living||!r?.travel||r.secret||r.location!==t.location||t.context.successFacts.length)return null;
 if(t.arcaneUse?.application==='track')return {system:'arcane',opponent:c.opponent,route:c.route};
 if(['projection','domain'].includes(t.soulAccess?.form))return {system:'soul',opponent:c.opponent,route:c.route};
 return null;
}
export function prepareTracking(s,q,t,plans){
 const d=trackingDefinition(s,t),a=q.actorId,bad={reason:'tracking-capability'};
 if(!d)return bad;
 const r=s.targets[d.route].travel,actor=s.actors[a];
 if(r.knowledge&&!actor.knowledge.includes(r.knowledge))return bad;
 let strength=0;
 if(d.system==='arcane'){
  const m=s.arcane?.[a],l=s.arcaneLaws?.[m?.law];
  if(!l?.refinementLaw||!plans.arcaneUse||m.circle<1||!m.stability)return bad;
  const eyes=actor.living.development?.constitutions?.some(x=>x.id==='eyes-first-arcana'&&x.nativeLaw==='arcane-v1'&&x.origin==='inherited'&&x.expression==='expressed'&&s.inheritanceCatalog?.[x.id]?.grade==='supreme'&&l.identity?.traits[x.id]?.gift==='eyes');
  strength=Math.floor((2*m.circle+(eyes?4+2*(m.architecture?.['eyes-first-arcana']??0):0))*Math.min(1,m.stability/l.stability));
 }else{
  const m=s.souls?.[a],l=s.soulLaws?.[m?.law];
  if(!l?.refinementLaw||!plans.soulAccess||m.perception!==l.perception)return bad;
  strength=Math.floor((m.proofs.length+soulPerceptionContribution(l,m))*Math.min(100,m.coherence,m.integrity,m.consciousness)/100);
 }
 return {kind:'track',...d,strength:Math.floor(strength*architectureCondition(s,a,d.system)/100)};
}
export function applyTracking(s,n,q,p,success){
 const report={kind:'track',system:p.system,found:false};
 if(!success)return report;
 // Compare the most recent actual movement of the subject FROM this site,
 // never its current location or a later movement from a different site.
 const departures=Object.values(s.history).map(h=>h.result).filter(r=>r.departure?.actorId===p.opponent&&r.movement?.from===s.actors[q.actorId].location&&n.time-r.departure.time<=WINDOW).sort((a,b)=>b.revision-a.revision);
 const d=departures[0]?.departure,route=s.targets[p.route].travel;
 if(!d||d.targetId!==p.route||p.strength<(d.screened?12:route.concealed?8:2))return report;
 const actor=n.actors[q.actorId];
 if(actor.agency?.combatTactics&&knownHostility(s,q.actorId,p.opponent))
  remember(n,q.actorId,p.opponent,p.route,'native-trail');
 return {...report,found:true,route:p.route,opponent:p.opponent,observedAt:d.time};
}
