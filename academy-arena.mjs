// Supervised point bouts use the existing contextual action and combat owners.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const alive=(s,a)=>s.actors[a]?.living?.health.hp>0&&!s.lifecycles?.[a]?.death&&!s.reincarnations?.[a];
const kinds=['accept','strike','withdraw'];
function status(m){return m.withdrawn?'cancelled':Object.keys(m.exchanges).length===2?'complete':Object.keys(m.accepted).length===2?'ready':'offered';}
function outcome(m){if(status(m)!=='complete')return null;const [a,b]=m.participants,delta=m.exchanges[a].damage-m.exchanges[b].damage;return delta===0?'draw':delta>0?a:b;}
function matchAction(s,target){for(const [id,m] of Object.entries(s.arenaMatches??{}))for(const [actor,actions] of Object.entries(m.actions))for(const kind of kinds)if(actions[kind]===target)return {id,m,actor,kind};return null;}
export function registerArenaMatches(s,inputs){
 if(!own(inputs,'arenaMatches'))return;
 const matches=s.arenaMatches??={};
 for(const [k,d] of Object.entries(inputs.arenaMatches)){if(!id(k)||own(matches,k)||!only(d,['academy','season','fact','supervisor','participants','actions','opensAt','closesAt','maximumDamage']))throw Error('invalid new arena match');matches[k]={...structuredClone(d),accepted:{},exchanges:{}};}
}
function invalid(){throw Error('invalid arena match');}
export function validateArenaMatches(s){
 if(s.arenaMatches===undefined)return;
 if(!rec(s.arenaMatches))invalid();
 const used=new Set(),pairs=new Set();
 for(const [k,m] of Object.entries(s.arenaMatches)){
  const o=s.organisations?.[m.academy],p=m.participants;
  if(!id(k)||!only(m,['academy','season','fact','supervisor','participants','actions','opensAt','closesAt','maximumDamage','accepted','exchanges','withdrawn'])||!o?.academy||!id(m.season)||!own(s.world?.facts,m.fact)||!s.actors[m.supervisor]?.living||!Array.isArray(p)||p.length!==2||p[0]===p[1]||p.includes(m.supervisor)||!p.every(a=>s.actors[a]?.living)||!only(m.actions,p)||!p.every(a=>own(m.actions,a))||!int(m.opensAt,0,Number.MAX_SAFE_INTEGER)||!int(m.closesAt,m.opensAt+1,Number.MAX_SAFE_INTEGER)||!int(m.maximumDamage,1,10)||!only(m.accepted,p)||!only(m.exchanges,p))invalid();
  const pair=JSON.stringify([m.season,...[...p].sort()]);if(pairs.has(pair))invalid();pairs.add(pair);
  for(const a of p){
   const actions=m.actions[a];if(!only(actions,kinds)||!kinds.every(kind=>id(actions[kind])))invalid();
   for(const kind of kinds){
    const target=actions[kind],t=s.targets[target],c=t?.context;
    if(used.has(target)||t?.location!==m.academy||c?.actorId!==a||!c.requiresKnowledge.includes(m.fact)||c.successFacts.length)invalid();used.add(target);
    if(kind==='strike'){
     const x=t.combat;if(x?.kind!=='strike'||x.opponent!==p.find(b=>b!==a)||x.fatal||x.injury||x.repeatable||x.weaponPower||x.damage>m.maximumDamage)invalid();
    }else if(t.combat||Object.keys(t).some(k=>!['location','progress','context'].includes(k))||c.cost!==0||c.dc!==1)invalid();
   }
   if(own(m.accepted,a)){
    const receipt=m.accepted[a],r=s.history?.[receipt]?.result;
    if(r?.arena?.match!==k||r.arena.actor!==a||r.arena.kind!=='accept'||!r.success||s.targets[actions.accept].context.uses!==0)invalid();
   }
   if(own(m.exchanges,a)){
    const receipt=m.exchanges[a],r=s.history?.[receipt.receipt]?.result;
    if(!only(receipt,['receipt','damage'])||Object.keys(m.accepted).length!==2||!int(receipt.damage,0,m.maximumDamage)||r?.arena?.match!==k||r.arena.actor!==a||r.arena.kind!=='strike'||r.combat?.damage!==receipt.damage||s.targets[actions.strike].context.uses!==0)invalid();
   }
  }
  if(m.withdrawn!==undefined){const v=m.withdrawn,r=s.history?.[v.receipt]?.result;if(!only(v,['actor','receipt'])||!p.includes(v.actor)||r?.arena?.match!==k||r.arena.actor!==v.actor||r.arena.kind!=='withdraw'||!r.success||Object.keys(m.exchanges).length===2)invalid();}
 }
}
export function prepareArena(s,q,t,combat,seconds){
 const v=matchAction(s,q.targetId);if(!v)return null;
 const {id,m,actor,kind}=v,o=s.organisations[m.academy];
 if(q.actorId!==actor||status(m)==='complete'||status(m)==='cancelled'||s.time<m.opensAt||s.time+seconds>m.closesAt)return {reason:'arena-unavailable'};
 if(kind==='withdraw')return {id,kind,actor};
 if(!m.participants.every(a=>alive(s,a)&&s.actors[a].location===m.academy&&o.members[a]?.role===o.entryRole)||!alive(s,m.supervisor)||s.actors[m.supervisor].location!==m.academy||!['leader','assistant'].includes(o.members[m.supervisor]?.role))return {reason:'arena-supervision'};
 if(kind==='accept')return own(m.accepted,actor)?{reason:'arena-unavailable'}:{id,kind,actor};
 if(status(m)!=='ready'||own(m.exchanges,actor))return {reason:'arena-consent'};
 const damage=combat?.physical?.onSuccess?.damage,b=combat?.opponent;
 if(!int(damage,1,m.maximumDamage)||s.actors[b].living.health.hp<=damage+10)return {reason:'arena-safety'};
 return {id,kind,actor};
}
export function applyArena(s,q,p,combat,success){
 if(!p)return null;
 const m=s.arenaMatches[p.id];
 if(p.kind==='accept'&&success)m.accepted[p.actor]=q.requestId;
 if(p.kind==='withdraw'&&success)m.withdrawn={actor:p.actor,receipt:q.requestId};
 if(p.kind==='strike')m.exchanges[p.actor]={receipt:q.requestId,damage:combat.damage};
 const standings={};
 if(p.kind==='strike'&&status(m)==='complete'){const winner=outcome(m),o=s.organisations[m.academy];for(const a of m.participants){const member=o.members[a],before=member.standing;member.standing=Math.min(100,before+(winner==='draw'?2:winner===a?5:1));standings[a]=member.standing-before;}}
 return {match:p.id,actor:p.actor,kind:p.kind,status:status(m),...(p.kind==='strike'?{damage:combat.damage}:{}),...(status(m)==='complete'?{winner:outcome(m),standingAwards:standings}:{})};
}
// Registered bouts are actual opportunities, not scripts requiring a new
// goal for every participant. Explicit character plans still take precedence.
export function arenaGoals(s,a){
 const actor=s.actors[a],n=actor?.agency;if(!n||!alive(s,a))return [];
 const out=[],p=n.personality,h=actor.living.health;
 for(const [match,m] of Object.entries(s.arenaMatches??{})){
  const actions=m.actions[a],state=status(m);
  if(!actions||actor.location!==m.academy||!actor.knowledge.includes(m.fact)||s.time<m.opensAt||s.time>=m.closesAt||!['offered','ready'].includes(state)||n.goals.some(g=>Object.values(actions).includes(g.targetId)))continue;
  const willing=p.ambition+p.diligence>=100&&p.ambition>=p.caution&&h.hp*2>=h.maxHp;
  let kind,motive,priority;
  if(own(m.accepted,a)&&!willing){kind='withdraw';motive='survival';priority=95;}
  else if(!willing)continue;
  else if(!own(m.accepted,a)){kind='accept';motive='growth';priority=80;}
  else if(state==='ready'&&!own(m.exchanges,a)){kind='strike';motive='growth';priority=79;}
  else continue;
  const targetId=actions[kind],t=s.targets[targetId];if(!t||own(t,'secret'))continue;
  out.push({id:targetId,source:'arena-competition',targetId,intent:'attempt',motive,priority,repeat:false,done:false});
 }
 return out;
}
export function arenaView(s,a,ready=()=>false){
 const actor=s.actors[a],matches=Object.entries(s.arenaMatches??{}).filter(([,m])=>actor.knowledge.includes(m.fact)&&actor.location===m.academy);
 if(!matches.length)return {};
 const contests=matches.map(([id,m])=>({id,season:m.season,participants:m.participants.map(a=>({id:a,name:s.actors[a].living.name})),status:status(m)==='offered'||status(m)==='ready'?s.time>=m.closesAt?'expired':status(m):status(m),...(status(m)==='complete'?{winner:outcome(m)}:{}),...(m.participants.includes(a)?{actions:{...m.actions[a]},accepted:own(m.accepted,a),exchanged:own(m.exchanges,a)}:{})}));
 const boards=[];for(const season of new Set(matches.map(([,m])=>m.season))){const rows=new Map();
 for(const [,m] of matches)if(m.season===season&&status(m)==='complete')for(const a of m.participants){const r=rows.get(a)??{actor:a,name:s.actors[a].living.name,wins:0,draws:0,losses:0,damage:0,points:0};const w=outcome(m);if(w==='draw'){r.draws++;r.points++;}else if(w===a){r.wins++;r.points+=3;}else r.losses++;r.damage+=m.exchanges[a].damage;rows.set(a,r);}
 boards.push({season,entries:[...rows.values()].sort((a,b)=>b.points-a.points||b.damage-a.damage||(a.actor<b.actor?-1:1)).map((r,i)=>({...r,rank:i+1}))});}
 const options=matches.flatMap(([match,m])=>m.participants.includes(a)?Object.entries(m.actions[a]).flatMap(([kind,targetId])=>!own(s.targets[targetId],'secret')&&ready(targetId)?[{match,kind,targetId,intent:'attempt'}]:[]):[]);
 return {arenaContests:contests,arenaBoards:boards,...(boards.length===1?{arenaRanking:boards[0].entries}:{}),...(options.length?{arenaOptions:options}:{})};
}
