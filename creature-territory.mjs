// Independent creature jurisdiction. Permission is a personal, expiring
// social result, not ownership, taming, or possession of a public fact.
import {scopeContains} from './world-scope.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),only=(o,k)=>rec(o)&&Object.keys(o).every(x=>k.includes(x)),id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x),int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
const hostile=(s,a,visitor,since=0)=>s.actors[a].agency.memory.some(m=>m.actorId===visitor&&m.revision>since&&['attacked-hit','attacked-miss'].includes(m.outcome));
const live=(s,a)=>s.actors[a]?.living?.health.hp>0&&!s.lifecycles?.[a]?.death;
export function registerCreatureTerritories(s,inputs){
 for(const [a,p] of Object.entries(inputs.creatureTerritories??{})){const d=s.creatureTerritories??={};if(!id(a)||own(d,a))throw Error('invalid territory registration');d[a]=structuredClone(p);}
}
export function validateCreatureTerritories(s){
 for(const k of ['creatureTerritories','creaturePassages','creatureBreaths'])if(own(s,k)&&!rec(s[k]))throw Error('invalid creature territory registry');
 for(const [a,p] of Object.entries(s.creatureTerritories??{})){
  const x=s.actors[a],social=s.targets[p?.request]?.social,breath=s.targets[p?.breath];
  const peaceful=p?.peaceful===true;
  if(!id(a)||!only(p,['location','warning','permission','request','breath','grace','duration','recovery','peaceful','survey'])||!x?.agency||!x.wildlife||!scopeContains(s,x.wildlife.region,p.location)||!own(s.world?.facts,p.warning)||!own(s.world?.facts,p.permission)||!x.knowledge.includes(p.permission)||!x.agency.shareable.includes(p.permission)||social?.npc!==a||social.kind!=='request-knowledge'||social.topic!==p.permission||s.targets[p.request].location!==p.location||!int(p.grace,60,3600)||!int(p.duration,600,86400))throw Error('invalid creature territory');
  // Territorial policy and innate attack capability are independent.
  // Explicit non-peaceful policies use the existing biological/native
  // combat owner, including its actual cost, anatomy and recovery.
  if(own(p,'peaceful')&&typeof p.peaceful!=='boolean')throw Error('invalid creature disposition');
  if(peaceful&&(x.wildlife.aggressive!==false||own(p,'breath')||own(p,'recovery')||!own(p,'survey')))throw Error('invalid peaceful creature territory');
  if(own(p,'survey')){
   const survey=s.targets[p.survey],c=survey?.context;
   if(!id(p.survey)||survey?.location!==p.location||c?.sharedSurvey!==true||c.siteSurvey!==x.wildlife.region||!c.requiresKnowledge.includes(p.warning)||!c.requiresKnowledge.includes(p.permission)||!c.successFacts.some(k=>s.world.facts[k]?.discovery==='resolved'))throw Error('invalid guarded survey');
  }
  if(!peaceful){
   if(own(p,'breath')||own(p,'recovery')||!own(p,'peaceful')){
    // Keep the established Auroral breath contract and receipt format for
    // older campaigns. New creatures use registered natural abilities.
    if(x.wildlife.species!=='species-auroral-dragon'||!x.wildlife.anatomy.includes('breath-organ')||!int(p.recovery,30,3600)||breath?.context?.actorId!==a||breath.location!==p.location||breath.context.cost<8||breath.combat?.kind!=='strike'||breath.combat.damageKind!=='magical'||!breath.combat.requires?.includes('breath-organ')||!breath.combat.repeatable||breath.combat.naturalForm)throw Error('invalid creature territory');
   }else if(p.peaceful!==false)throw Error('invalid creature territory');
  }
 }
 for(const [a,visitors] of Object.entries(s.creaturePassages??{})){
  const p=s.creatureTerritories?.[a];if(!p||!rec(visitors))throw Error('invalid creature passage');
  for(const [who,x] of Object.entries(visitors)){
   const result=s.history?.[x?.receipt]?.result;
   if(!own(s.actors,who)||a===who||!only(x,['receipt','revision','until','grantedAt'])||!id(x.receipt)||!int(x.revision,1,s.revision)||!int(x.grantedAt,0,s.time)||x.until!==x.grantedAt+p.duration||!int(x.until,1,Number.MAX_SAFE_INTEGER)||result?.revision!==x.revision||result.social?.outcome!=='shared'||result.social.npcId!==a||result.social.topic!==p.permission||result.creaturePassage?.visitor!==who||result.creaturePassage?.until!==x.until)throw Error('invalid creature passage receipt');
  }
 }
 for(const [a,x] of Object.entries(s.creatureBreaths??{})){const p=s.creatureTerritories?.[a],result=s.history?.[x?.receipt]?.result;if(!p?.breath||!only(x,['receipt','at','readyAt'])||!id(x.receipt)||!int(x.at,0,s.time)||x.readyAt!==x.at+p.recovery||!int(x.readyAt,1,Number.MAX_SAFE_INTEGER)||result?.naturalAttack?.actor!==a||result.naturalAttack.readyAt!==x.readyAt||result.combat?.kind!=='strike')throw Error('invalid breath receipt');}
}
export function passageActive(s,a,visitor){const x=s.creaturePassages?.[a]?.[visitor];return !!x&&live(s,a)&&s.time<x.until&&!hostile(s,a,visitor,x.revision);}
export function territoryConsent(s,q,npcId){
 const p=s.creatureTerritories?.[npcId];if(!p||p.request!==q.targetId)return null;
 const n=s.actors[npcId].agency,r=n.relationships[q.actorId],disposition=(r?.trust??0)-(r?.resentment??0);
 const welcomed=n.memory.some(m=>m.actorId===q.actorId&&m.outcome==='welcomed');
 return {allowed:welcomed&&!hostile(s,npcId,q.actorId)&&disposition>=0&&n.personality.caution<=80&&s.actors[q.actorId].knowledge.includes(p.warning)&&s.time<=Number.MAX_SAFE_INTEGER-s.targets[q.targetId].social.seconds-p.duration};
}
function arrival(s,who,loc){return Object.values(s.history).filter(h=>h.result.departure?.actorId===who&&h.result.movement?.to===loc).map(h=>h.result.departure.time).reduce((m,t)=>Math.max(m,t),-1);}
// A public permission fact is knowledge, not permission. The actual
// survey must fit inside the visitor's own living guardian's grant.
export function territorySurveyAllowed(s,who,targetId,seconds){
 for(const [guardian,p] of Object.entries(s.creatureTerritories??{})){
  if(p.survey!==targetId)continue;
  if(who===guardian)continue;
  if(s.actors[guardian].location!==p.location||!passageActive(s,guardian,who)||s.creaturePassages[guardian][who].until-s.time<seconds)return false;
 }
 return true;
}
// An area definition has a fixed footprint. Ignore departed or dead
// recipients as the combat planner does; do not retarget or concentrate
// the attack on the unprotected survivors.
export function territorialCombatRecipients(s,t){
 const c=t.combat;
 return c?.kind==='strike'?[c.opponent]:c?.kind==='area'?c.opponents.filter(who=>live(s,who)&&s.actors[who].location===t.location):[];
}
export function prepareCreatureTerritory(s,q,t){
 if(t.context?.sharedSurvey&&!territorySurveyAllowed(s,q.actorId,q.targetId,t.context.seconds))return {reason:'creature-permission'};
 const p=s.creatureTerritories?.[q.actorId];if(!p||!['strike','area'].includes(t.combat?.kind))return null;
 if(t.location!==p.location)return {reason:'creature-territory'};
 for(const who of territorialCombatRecipients(s,t)){
  if(hostile(s,q.actorId,who))continue;
  if(passageActive(s,q.actorId,who))return {reason:'creature-safe-conduct'};
  if(p.peaceful)return {reason:'creature-nonhostile'};
  const at=arrival(s,who,p.location);if(at<0||s.time-at<p.grace)return {reason:'creature-warning-period'};
 }
 if(q.targetId===p.breath&&(s.creatureBreaths?.[q.actorId]?.readyAt??0)>s.time)return {reason:'natural-recovery'};
 if(q.targetId===p.breath&&s.time>Number.MAX_SAFE_INTEGER-t.context.seconds-p.recovery)return {reason:'overflow'};
 return null;
}
export function applyCreatureTerritory(s,q,result){
 const a=result.social?.npcId,p=s.creatureTerritories?.[a];
 if(p&&p.request===q.targetId&&result.social.outcome==='shared'){
  const x={receipt:q.requestId,revision:s.revision,grantedAt:s.time,until:s.time+p.duration};
  ((s.creaturePassages??={})[a]??={})[q.actorId]=x;result.creaturePassage={creature:a,visitor:q.actorId,until:x.until};
 }
 const z=s.creatureTerritories?.[q.actorId];
 if(z&&q.targetId===z.breath&&result.combat?.kind==='strike'){
  const x={receipt:q.requestId,at:s.time,readyAt:s.time+z.recovery};(s.creatureBreaths??={})[q.actorId]=x;result.naturalAttack={actor:q.actorId,kind:'auroral-breath',readyAt:x.readyAt};
 }
}
export function creatureTerritoryView(s,who){
 const a=s.actors[who],known=Object.entries(s.creatureTerritories??{}).filter(([,p])=>a.knowledge.includes(p.warning)).map(([creature,p])=>{
  const active=passageActive(s,creature,who),local=a.location===p.location&&s.actors[creature].location===p.location&&live(s,creature);
  return {creature,name:s.actors[creature].living.name,location:p.location,warning:p.warning,safeConduct:active,...(active?{until:s.creaturePassages[creature][who].until}:{}),...(p.peaceful?{peaceful:true}:{}),...(local&&!active?{request:p.request}:{}),...(p.survey&&local&&territorySurveyAllowed(s,who,p.survey,s.targets[p.survey].context.seconds)&&s.targets[p.survey].context.requiresKnowledge.every(k=>a.knowledge.includes(k))&&s.targets[p.survey].context.successFacts.some(k=>!a.knowledge.includes(k))?{survey:p.survey}:{})};
 });
 return known.length?{creatureTerritories:known}:{};
}
