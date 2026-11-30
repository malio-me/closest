// Collective competitions use existing organisation objective progress.
// A completed project is evidence, not a substitute for native skill.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const fields=['academy','season','fact','opensAt','closesAt','prize','entries'];
const live=(s,a)=>s.actors[a]?.living?.health.hp>0&&!s.lifecycles?.[a]?.death&&!s.reincarnations?.[a];
const status=(s,c)=>c.claim?'awarded':c.finish?'won':s.time>=c.closesAt?'expired':s.time<c.opensAt?'scheduled':'open';
export function registerCircleContests(s,inputs){
 if(!own(inputs,'circleContests'))return;
 const all=s.circleContests??={};
 for(const [k,c] of Object.entries(inputs.circleContests)){if(!id(k)||own(all,k)||!only(c,fields))throw Error('invalid new circle contest');for(const [circle,e] of Object.entries(c.entries??{}))if(s.organisations[circle]?.objectives[e?.objective]?.progress!==0)throw Error('circle competition requires fresh objectives');all[k]=structuredClone(c);}
}
export function validateCircleContests(s){
 if(s.circleContests===undefined)return;
 if(!rec(s.circleContests))throw Error('invalid circle contests');
 const objectives=new Set(),targets=new Set([...Object.values(s.arenaMatches??{}).flatMap(x=>Object.values(x.actions).flatMap(Object.values)),...Object.values(s.academySponsorships??{}).flatMap(x=>Object.values(x.actions))]);
 const fail=()=>{throw Error('invalid circle contest');};
 for(const [k,c] of Object.entries(s.circleContests)){
  if(!id(k)||!only(c,[...fields,'finish','claim'])||!s.organisations?.[c.academy]?.academy||!id(c.season)||!own(s.world?.facts,c.fact)||!int(c.opensAt,0,Number.MAX_SAFE_INTEGER)||!int(c.closesAt,c.opensAt+1,Number.MAX_SAFE_INTEGER)||!int(c.prize,1,1000000)||!rec(c.entries)||Object.keys(c.entries).length<2||Object.keys(c.entries).length>12)fail();
  let requirement;
  for(const [circle,e] of Object.entries(c.entries)){
   const o=s.organisations[circle],v=o?.objectives[e?.objective],t=s.targets[e?.claim],ctx=t?.context,key=JSON.stringify([circle,e?.objective]);
   if(!only(e,['objective','claim','delegate'])||o?.circle?.academy!==c.academy||!v||!own(s.actors,e.delegate)||!id(e.claim)||targets.has(e.claim)||objectives.has(key)||!only(t,['location','progress','context'])||t.location!==c.academy||ctx?.actorId!==e.delegate||ctx.cost!==0||ctx.dc!==1||ctx.successFacts.length||!ctx.requiresKnowledge.includes(c.fact)||ctx.uses!==(c.claim&&c.finish?.circle===circle?0:1))fail();
   if(requirement!==undefined&&v.required!==requirement)fail();requirement=v.required;targets.add(e.claim);objectives.add(key);
  }
  if(c.finish!==undefined){
   const x=c.finish,e=c.entries[x?.circle],r=s.history?.[x?.receipt]?.result;
   if(!only(x,['circle','receipt','time'])||!e||!int(x.time,c.opensAt,c.closesAt)||x.time>s.time||r?.status!=='committed'||!r.success||r.affiliation?.id!==x.circle||r.affiliation.objective!==e.objective||!r.affiliation.complete||r.circleContest?.id!==k||r.circleContest.kind!=='finish'||r.circleContest.circle!==x.circle||r.circleContest.time!==x.time||s.organisations[x.circle].objectives[e.objective].progress!==requirement)fail();
  }
  if(c.claim!==undefined){
   const r=s.history?.[c.claim]?.result,e=c.entries[c.finish?.circle];
   if(typeof c.claim!=='string'||!e||r?.status!=='committed'||!r.success||r.circleContest?.id!==k||r.circleContest.kind!=='claim'||r.circleContest.circle!==c.finish.circle||r.circleContest.actor!==e.delegate||r.circleContest.amount!==c.prize||r.revision<=s.history[c.finish.receipt].result.revision)fail();
  }
 }
}
function contestAction(s,target){for(const [id,c] of Object.entries(s.circleContests??{}))for(const [circle,e] of Object.entries(c.entries))if(e.claim===target)return {id,c,circle,e};return null;}
export function prepareCirclePrize(s,q){
 const x=contestAction(s,q.targetId);if(!x)return null;
 const {id,c,circle,e}=x,o=s.organisations[circle],m=o.members[q.actorId];
 if(c.finish?.circle!==circle||c.claim||q.actorId!==e.delegate||!live(s,q.actorId)||!o.roles[m?.role]?.permissions.includes('treasury'))return {reason:'circle-prize-unavailable'};
 const b=s.economy.balances;
 if(b[c.academy]<c.prize||b[circle]>Number.MAX_SAFE_INTEGER-c.prize)return {reason:'funds'};
 return {id,kind:'claim',circle,actor:q.actorId};
}
export function applyCirclePrize(s,q,p,success){
 if(!p||!success)return null;
 const c=s.circleContests[p.id];s.economy.balances[c.academy]-=c.prize;s.economy.balances[p.circle]+=c.prize;c.claim=q.requestId;return {...p,amount:c.prize};
}
export function recordCircleFinish(s,q,result){
 const v=result.affiliation;if(!result.success||!v?.complete)return null;
 for(const [id,c] of Object.entries(s.circleContests??{})){
  if(c.finish||s.time<c.opensAt||s.time>c.closesAt||c.entries[v.id]?.objective!==v.objective)continue;
  c.finish={circle:v.id,receipt:q.requestId,time:s.time};
  return {id,kind:'finish',circle:v.id,time:s.time,prize:c.prize};
 }
 return null;
}
export function circleContestView(s,a){
 const actor=s.actors[a],rows=Object.entries(s.circleContests??{}).filter(([,c])=>actor.location===c.academy&&actor.knowledge.includes(c.fact)).map(([id,c])=>({id,season:c.season,academy:c.academy,opensAt:c.opensAt,closesAt:c.closesAt,prize:c.prize,status:status(s,c),winner:c.finish?.circle??null,entries:Object.entries(c.entries).map(([circle,e])=>({circle,name:s.world.entities[circle].name,...s.organisations[circle].objectives[e.objective],...(c.finish?.circle===circle&&e.delegate===a&&!c.claim?{claim:e.claim}:{})}))}));
 const boards=[];for(const season of new Set(rows.map(r=>r.season))){const scores=new Map();for(const r of rows.filter(r=>r.season===season))for(const e of r.entries){const v=scores.get(e.circle)??{circle:e.circle,name:e.name,wins:0,completed:0,contributions:0};v.wins+=Number(r.winner===e.circle);v.completed+=Number(e.progress===e.required);v.contributions+=e.progress;scores.set(e.circle,v);}boards.push({season,basis:'Verified project victories, completed projects, then contributions.',entries:[...scores.values()].sort((a,b)=>b.wins-a.wins||b.completed-a.completed||b.contributions-a.contributions||a.circle.localeCompare(b.circle)).map((v,i)=>({...v,rank:i+1}))});}
 return rows.length?{circleContests:rows,circleBoards:boards}:{};
}
export function circleCompetitionGoals(s,a){
 const actor=s.actors[a],p=actor.agency.personality,goals=[];
 for(const [id,c] of Object.entries(s.circleContests??{})){
  if(!actor.knowledge.includes(c.fact))continue;
  for(const [circle,e] of Object.entries(c.entries)){
   const o=s.organisations[circle],school=s.organisations[c.academy],m=school.members[a];
   if(e.delegate===a&&c.finish?.circle===circle&&!c.claim)goals.push({id:e.claim,source:'circle-competition',intent:'attempt',targetId:e.claim,motive:'duty',priority:95,repeat:false,done:false});
   const target='join-'+circle;
   if(!c.finish&&s.time<c.closesAt&&m?.role===school.entryRole&&m.standing>=o.circle.minimumStanding&&actor.knowledge.includes(o.circle.fact)&&!Object.values(s.organisations).some(v=>v.circle?.academy===c.academy&&own(v.members,a))&&s.targets[target]&&p.sociability>=55){
    const priority=o.circle.sponsor?(p.ambition>=75&&p.caution<75?45:12):p.compassion>=65?48:28;
    goals.push({id:target,source:'circle-competition',intent:'join',targetId:target,motive:'social',priority,repeat:false,done:false});
   }
   const project=Object.entries(s.targets).find(([,t])=>t.affiliation?.id===circle&&t.affiliation.objective===e.objective&&t.profession?.kind==='work');
   if(o.members[a]&&project&&!c.finish&&s.time>=c.opensAt&&s.time<c.closesAt)goals.push({id:project[0],source:'circle-competition',intent:'work',targetId:project[0],motive:'duty',priority:72,repeat:true,done:false});
  }
 }
 return goals;
}
