// Group support and local positioning are separate, actor-owned contextual actions.
import {nativeEvasion} from './native-combat-delivery.mjs';
import {completedCombat} from './combat-routine.mjs';
import {expeditionDecision,expeditionWithdrawalWilling,partyAgreements,partyEntry,partyCanSupport} from './adventurer-contracts.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),only=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>keys.includes(k));
const int=(x,min,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const kinds=['kinetic','magical','spiritual'],WINDOW=30;
const live=(s,a)=>own(s.actors,a)&&!!s.actors[a].living&&s.actors[a].living.health.hp>0&&!s.lifecycles?.[a]?.death&&!s.reincarnations?.[a];
const local=(s,a,b)=>live(s,a)&&live(s,b)&&s.actors[a].location===s.actors[b].location;
const other=(s,a,b)=>typeof b==='string'&&b!==a&&own(s.actors,b)&&!!s.actors[b].living;
// Accepted fieldwork is the existing source of cooperation. Never infer
// permanent allegiance or compel an independent companion to fight.
function expeditionCoverActive(s,a,leader,agreement){
 if(agreement.startsWith('party:')){const p=partyCanSupport(s,agreement.slice(6));return p?.companion===a&&p.leader===leader&&(!s.actors[a].wildlife||p.beastBond===true)&&local(s,a,leader);}
 const p=s.targets[agreement]?.social;
 return p?.kind==='expedition-agreement'&&p.npc===a&&p.leader===leader&&local(s,a,leader)&&s.targets[p.report]?.profession?.uses>0&&expeditionDecision(s,agreement)?.outcome==='accepted';
}
function observedChannels(s,a,leader,revision){
 const loc=s.actors[a].location,channels=new Set();
 for(const [id,b] of Object.entries(s.actors)){
  if(id===a||id===leader||!local(s,a,id))continue;
  for(const m of b.agency?.memory??[]){
   if(m.actorId!==id||m.intent!=='attempt'||m.revision<=revision||s.time-m.time>90)continue;
   const t=s.targets[m.targetId],c=t?.combat;
   if(t?.location===loc&&t.context?.actorId===id&&c?.kind==='strike'&&c.opponent===leader&&kinds.includes(c.damageKind)&&['success','failure','combat-hit','combat-miss','combat-countered','combat-suppressed','combat-staggered'].includes(m.outcome))channels.add(c.damageKind);
  }
 }
 return [...channels].sort();
}
function partyChannels(s,a,leader,revision){
 const actor=s.actors[a],channels=new Set();
 for(const m of actor.agency.memory){
  if(!['party-witness-hit','party-witness-miss'].includes(m.outcome)||m.revision<=revision||s.time-m.time>90||!local(s,a,m.actorId))continue;
  const t=s.targets[m.targetId],c=t?.combat;
  if(t?.location===actor.location&&t.context?.actorId===m.actorId&&c?.kind==='strike'&&c.opponent===leader&&kinds.includes(c.damageKind))channels.add(c.damageKind);
 }
 return [...channels].sort();
}
export function expeditionCoverTargets(s,a){
 const actor=s.actors[a],n=actor.agency;
 if(!n||!actor.living?.health.hp||n.personality.compassion<40||active(s,a,'team'))return [];
 const out=[];
 for(const p of partyAgreements(s,a)){
  const agreement='party:'+p.id;
  if(p.companion!==a||actor.wildlife&&!p.beastBond||!expeditionCoverActive(s,a,p.leader,agreement))continue;
  for(const against of partyChannels(s,a,p.leader,p.revision))out.push({location:actor.location,progress:0,context:{actorId:a,description:'Cover a travelling companion against an observed attack.',dc:1,cost:1,seconds:3,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'team',mode:'cover',ally:p.leader,against,agreement,requires:['movement'],repeatable:true}});
 }
 if(actor.wildlife)return out;
 for(const [agreement,t] of Object.entries(s.targets)){
  const p=t.social;
  if(p?.kind!=='expedition-agreement'||p.npc!==a||!expeditionCoverActive(s,a,p.leader,agreement)||expeditionWithdrawalWilling(s,agreement))continue;
  const decision=expeditionDecision(s,agreement);
  for(const against of observedChannels(s,a,p.leader,decision.revision)){
   out.push({location:actor.location,progress:0,context:{actorId:a,description:'Cover a consenting expedition partner against an observed attack.',dc:1,cost:1,seconds:3,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'team',mode:'cover',ally:p.leader,against,agreement,requires:['movement'],repeatable:true}});
  }
 }
 return out;
}
export function groupDefinition(s,t){
 const c=t.combat,a=t.context.actorId;
 if(c.kind==='team'){
  if(c.mode==='opening'){
   const m=s.targets[c.mission],b=m?.context?.actorId,foe=m?.combat?.opponent;
   if(!only(c,['kind','mode','mission','requires'])||!own(s.targets,c.mission)||m.combat?.kind!=='strike'||!other(s,a,b)||!other(s,a,foe)||b===foe||m.location!==t.location)return null;
   return {kind:'team',mode:c.mode,ally:b,opponent:foe,mission:c.mission};
  }
  if(c.mode==='withdrawal'&&only(c,['kind','mode','ally','mission','requires'])&&other(s,a,c.ally)&&own(s.targets,c.mission)){
   const route=s.targets[c.mission];
   if(route.travel&&!route.secret&&route.location===t.location)return {kind:'team',mode:c.mode,ally:c.ally,mission:c.mission};
  }
  if(c.mode==='cover'&&only(c,['kind','mode','ally','against','requires','agreement','repeatable'])&&other(s,a,c.ally)&&kinds.includes(c.against)){
   if(own(c,'agreement')||own(c,'repeatable')){
    const p=typeof c.agreement==='string'&&c.agreement.startsWith('party:')?partyEntry(s,c.agreement.slice(6)):s.targets[c.agreement]?.social;
    if(!p||s.actors[a].wildlife&&(p.kind!=='accepted'||!p.beastBond)||!(p.kind==='expedition-agreement'&&p.npc===a||p.kind==='accepted'&&p.companion===a)||p.leader!==c.ally||c.repeatable!==true||t.context.cost!==1||t.context.seconds!==3||t.context.dc!==1||JSON.stringify(c.requires)!==JSON.stringify(['movement']))return null;
   }
   return {kind:'team',mode:c.mode,ally:c.ally,against:c.against,...(c.agreement?{agreement:c.agreement}:{})};
  }
 }else if(c.kind==='position'){
  if(c.mode==='intercept'&&only(c,['kind','mode','opponent','mission','requires'])&&other(s,a,c.opponent)&&own(s.targets,c.mission)){
   const route=s.targets[c.mission];if(route.travel&&!route.secret&&route.location===t.location)return {kind:'position',mode:c.mode,opponent:c.opponent,mission:c.mission};
  }
  if(c.mode==='soul-veiled'&&only(c,['kind','mode','requires','repeatable'])&&t.soulAccess?.form==='projection'&&t.soulAccess.minimum>=9&&t.soulAccess.su>=3&&s.soulLaws?.[t.soulAccess.law]?.refinementLaw)return {kind:'position',mode:c.mode};
  if(c.mode==='sheltered'&&only(c,['kind','mode','requires']))return {kind:'position',mode:c.mode};
  if(c.mode==='flanking'&&only(c,['kind','mode','opponent','requires'])&&other(s,a,c.opponent))return {kind:'position',mode:c.mode,opponent:c.opponent};
 }
 return null;
}
const field=k=>k==='team'?'combatTeam':'combatPosition';
function active(s,a,k,seconds=0){
 const x=s.actors[a]?.[field(k)],t=s.targets[x?.targetId];
 if(!x||!t||!live(s,a)||x.until<=s.time||x.until-s.time<seconds||t.location!==s.actors[a].location)return null;
 const d=groupDefinition(s,t);
 if(!d||d.kind!==k||d.ally&&!local(s,a,d.ally)||d.opponent&&!local(s,a,d.opponent)||d.mode==='opening'&&s.targets[d.mission].context.uses!==1)return null;
 if(d.agreement&&!expeditionCoverActive(s,a,d.ally,d.agreement))return null;
 if(d.mode==='soul-veiled'){
  const m=s.souls?.[a],presence=m?.manifestations?.projection;
  if(!m?.coherence||!m.integrity||!m.consciousness||presence?.location!==s.actors[a].location||presence.until<=s.time||presence.until-s.time<seconds||!nativeEvasion(s,a,'spiritual')||s.actors[a].living.health.injuries.some(i=>i.blocks?.some(k=>['perception','soul-projection'].includes(k))))return null;
 }
 return {...d,until:x.until,provider:a,revision:x.revision};
}
export function validateGroupState(s,a){
 for(const kind of ['team','position']){
  const key=field(kind),actor=s.actors[a];if(!own(actor,key))continue;
  const x=actor[key],t=s.targets[x?.targetId],r=typeof x?.receipt==='string'&&s.history?.[x.receipt]?.result,e=r?.combat;
  if(!only(x,['targetId','until','revision','receipt'])||!actor.living||t?.combat?.kind!==kind||t.context.actorId!==a||!completedCombat(t,true)||!groupDefinition(s,t)||!int(x.until,1)||x.until-s.time>WINDOW||!int(x.revision,1,s.revision)||r?.revision!==x.revision||r?.status!=='committed'||r?.success!==true||e?.kind!==kind||e.established!==true||e.actorId!==a||e.targetId!==x.targetId||e.until!==x.until||e.mode!==t.combat.mode||t.combat.mode==='soul-veiled'&&!(r.soulUse?.suDelta<=-3))throw Error('invalid combat group evidence');
 }
}
export function prepareGroup(s,q,t,seconds){
 const d=groupDefinition(s,t),a=q.actorId,bad={reason:'combat-group-capability'};
 if(!d||s.time>Number.MAX_SAFE_INTEGER-seconds-WINDOW||seconds>WINDOW||d.ally&&!local(s,a,d.ally)||d.opponent&&!local(s,a,d.opponent)||d.mode==='opening'&&s.targets[d.mission].context.uses!==1)return bad;
 if(d.agreement){
  if(!expeditionCoverActive(s,a,d.ally,d.agreement)||s.actors[a].agency.personality.compassion<40)return bad;
  if(d.agreement.startsWith('party:')){const p=partyCanSupport(s,d.agreement.slice(6));if(!p||!partyChannels(s,a,d.ally,p.revision).includes(d.against))return bad;}
  else if(expeditionWithdrawalWilling(s,d.agreement)||!observedChannels(s,a,d.ally,expeditionDecision(s,d.agreement).revision).includes(d.against))return bad;
 }
 if(d.mode==='soul-veiled'){
  const m=s.souls?.[a],p=m?.manifestations?.projection;
  if(s.embodiedAscension!==true||!m?.proofs.includes('projection')||!m.open.includes('veil-1')||!p||p.location!==s.actors[a].location||p.until<=s.time+seconds||nativeEvasion(s,a,'spiritual')<2)return bad;
 }
 if(d.mode==='intercept'){
  const route=s.targets[d.mission].travel;if(route.knowledge&&!s.actors[a].knowledge.includes(route.knowledge))return bad;
  const foe=s.actors[d.opponent];return {...d,dc:Math.max(1,10+Math.floor((foe.attribute-10)/2)+foe.proficiency)};
 }
 if(d.kind==='team'&&active(s,a,'team'))return bad;
 const pos=active(s,a,'position');if(d.kind==='position'&&pos?.mode===d.mode&&pos.opponent===d.opponent)return bad;
 return d;
}
export function applyGroup(s,q,p,success){
 if(!success)return {kind:p.kind,established:false};
 const actor=s.actors[q.actorId],until=p.mode==='soul-veiled'?Math.min(s.time+WINDOW,s.souls[q.actorId].manifestations.projection.until):s.time+WINDOW;
 actor[field(p.kind)]={targetId:q.targetId,until,revision:s.revision,receipt:q.requestId};
 return {kind:p.kind,mode:p.mode,actorId:q.actorId,targetId:q.targetId,established:true,until,...(p.ally?{ally:p.ally}:{}),...(p.opponent?{opponent:p.opponent}:{}),...(p.mission?{mission:p.mission}:{}),...(p.against?{against:p.against}:{})};
}
export function prepareGroupStrike(s,q,t,seconds){
 const a=q.actorId,b=t.combat.opponent,k=t.combat.damageKind,positions=[active(s,a,'position',seconds),active(s,b,'position',seconds)];
 const candidates=Object.keys(s.actors).filter(id=>id!==a&&id!==b&&local(s,a,id)).map(id=>active(s,id,'team',seconds)).filter(Boolean).sort((x,y)=>x.revision-y.revision||(x.provider<y.provider?-1:x.provider>y.provider?1:0));
 const opening=candidates.find(x=>x.mode==='opening'&&x.mission===q.targetId&&x.ally===a&&x.opponent===b);
 const cover=candidates.find(x=>x.mode==='cover'&&x.ally===b&&x.against===k);
 const [attacker,defender]=positions.map(p=>p?.mode==='soul-veiled'?null:p);
 let adjustment=opening?-3:0;
 if(attacker?.mode==='flanking'&&attacker.opponent===b)adjustment-=2;
 if(attacker?.mode==='sheltered'&&k==='kinetic')adjustment+=2;
 if(defender?.mode==='sheltered'&&k!=='spiritual')adjustment+=2;
 if(defender?.mode==='flanking'&&k==='kinetic')adjustment-=2;
 if(!opening&&!cover&&!attacker&&!defender)return null;
 return {adjustment,...(opening?{opening:opening.provider}:{}),...(cover?{cover:cover.provider}:{}),...(attacker?{attackerPosition:attacker.mode}:{}),...(defender?{defenderPosition:defender.mode}:{})};
}
export function consumeGroup(s,p){
 if(p?.opening)delete s.actors[p.opening].combatTeam;
 if(p?.cover)delete s.actors[p.cover].combatTeam;
}
export function coverAbsorption(p,damage){return p?.cover?Math.min(12,Math.floor(damage/4)):0;}
export function clearGroupMovement(s,a){
 delete s.actors[a].combatPosition;delete s.actors[a].combatTeam;
 for(const [id,actor] of Object.entries(s.actors)){
  if(id===a)continue;
  for(const kind of ['team','position']){
   const key=field(kind),t=s.targets[actor[key]?.targetId];
   if(!t)continue;
   const d=groupDefinition(s,t);if(d?.ally===a||d?.opponent===a)delete actor[key];
  }
 }
}
// An active paid spiritual veil masks a preparation, not an actor's known
// identity, position or past attacks. No unrelated channel is affected.
export function spiritualConcealment(s,a){
 const p=active(s,a,'position');
 return p?.mode==='soul-veiled'?Math.max(1,Math.floor(nativeEvasion(s,a,'spiritual')/2)):0;
}
export function groupView(s,a){
 const team=active(s,a,'team'),position=active(s,a,'position');
 const view=x=>{const {provider,revision,...v}=x;return v;};
 return {...(team?{combatTeam:view(team)}:{}),...(position?{combatPosition:view(position)}:{})};
}

export function withdrawalSupport(s,a,targetId,seconds){
 return Object.keys(s.actors).filter(id=>id!==a&&local(s,a,id))
  .map(id=>active(s,id,'team',seconds)).filter(x=>x?.mode==='withdrawal'&&x.ally===a&&x.mission===targetId)
  .sort((x,y)=>x.revision-y.revision||(x.provider<y.provider?-1:x.provider>y.provider?1:0))[0]??null;
}

export function interceptionSupport(s,a,targetId,seconds){
 const candidates=Object.keys(s.actors).filter(id=>id!==a&&local(s,a,id))
  .map(id=>active(s,id,'position',seconds)).filter(x=>x?.mode==='intercept'&&x.opponent===a&&x.mission===targetId)
  .sort((x,y)=>x.revision-y.revision||(x.provider<y.provider?-1:x.provider>y.provider?1:0));
 const x=candidates[0];return x?{provider:x.provider,delay:3}:null;
}
