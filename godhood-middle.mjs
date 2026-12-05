import {refinedStore,refinedManifestUses,godhoodAscension} from './godhood-refinement.mjs';
// Candidate ranks V–VIII. All transfers and manifestations use existing actors and DEU.
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b,MAX=Number.MAX_SAFE_INTEGER;
const mFor=(s,a)=>s.divineFirmaments?.[a],rank=m=>m?.proofs.length??0,domain=(s,k)=>s.divineDomains?.[k],live=(s,a)=>!!s.actors[a]?.living&&s.actors[a].living.health.hp>0&&!s.lifecycles?.[a]?.death,known=(s,a,k)=>s.actors[a]?.knowledge.includes(k),local=(s,a,k)=>live(s,a)&&s.actors[a].location===domain(s,k)?.location;
const active=(s,m,n=0)=>!!m?.manifestation&&m.manifestation.remaining>0&&m.manifestation.until>s.time&&m.manifestation.until-s.time>=n;
export const middlePositions={
 'axis-perception':[4,5000,['axis-identity']], 'facet-2':[4,8000,['axis-perception']], 'channel-5':[4,10000,['facet-2']], 'node-5':[4,12000,['channel-5']], 'interface-2':[4,15000,['node-5','interface-1']], 'essence-2':[4,20000,['interface-2']], 'channel-6':[4,10000,['essence-2']], 'node-6':[4,12000,['channel-6']],
 'axis-jurisdiction':[5,20000,['axis-domain']], 'axis-connection':[5,20000,['axis-perception']], 'facet-3':[5,30000,['axis-jurisdiction']], 'channel-7':[5,35000,['facet-3']], 'node-7':[5,40000,['channel-7']], 'interface-3':[5,50000,['node-7','axis-connection']], 'anchor-2':[5,60000,['interface-3']], 'legacy-1':[5,80000,['anchor-2']],
 'axis-manifestation':[6,50000,['axis-connection']], 'axis-delegation':[6,50000,['axis-jurisdiction']], 'facet-4':[6,60000,['axis-manifestation']], 'channel-8':[6,80000,['facet-4']], 'node-8':[6,100000,['channel-8']], 'interface-4':[6,120000,['node-8','axis-delegation']], 'anchor-3':[6,150000,['interface-4']], 'essence-3':[6,180000,['anchor-3']],
 'axis-opposition':[7,100000,['axis-manifestation']], 'axis-continuity':[7,100000,['axis-anchoring']], 'channel-9':[7,150000,['axis-opposition']], 'node-9':[7,200000,['channel-9']], 'interface-5':[7,250000,['node-9','axis-continuity']], 'anchor-4':[7,300000,['interface-5']], 'facet-5':[7,350000,['anchor-4']], 'essence-4':[7,400000,['facet-5']]
};
const ready=(m,r)=>Object.entries(middlePositions).filter(([,z])=>z[0]<=r).every(([k])=>m.open.includes(k));
export function withMiddleGodhood(l){if(l.maxRank!==4||own(l,'middle'))throw Error('invalid Godhood middle builder');return {...structuredClone(l),name:'Divine Firmament middle candidate',maxRank:8,sourceDrawMax:1000000,middle:{reserveCapacity:200000,manifestSeconds:300,manifestUses:4,grantSeconds:120}};}
export function validMiddleLaw(l){return l.maxRank===4?!own(l,'middle'):[8,12,16].includes(l.maxRank)&&only(l.middle,['reserveCapacity','manifestSeconds','manifestUses','grantSeconds'])&&int(l.middle.reserveCapacity,10000,10000000)&&int(l.middle.manifestSeconds,10,3600)&&int(l.middle.manifestUses,2,20)&&int(l.middle.grantSeconds,10,3600);}
export const middleKinds=['form-reservoir','deposit-domain','withdraw-domain','manifest-authority','dismiss-authority','offer-delegation','accept-delegation','decline-delegation','revoke-delegation','fortify-manifestation','oppose-manifestation'];
export const middleModes=['authority','manifestation','delegated'];
function mission(s,id,a,k,mode,source){const t=s.targets[id],p=t?.godhoodUse;return t?.context?.actorId===a&&p?.domain===k&&p.mode===mode&&(mode!=='delegated'||p.source===source);}
export function validMiddleActor(s,a,m,l){const r=rank(m),z=m.reservoir,v=m.manifestation,g=m.delegation;if(!l.middle)return !['reservoir','authority','manifestation','delegation','opposition'].some(k=>own(m,k));
 if(own(m,'reservoir')?(!only(z,['balance','returned'])||r<4||!ready(m,4)||!int(z.balance,0,refinedStore(s,a,l,m,'reservoir',l.middle.reserveCapacity))||typeof z.returned!=='boolean'||z.returned!==(r>=5)):r>=5)return false;
 if(r>=6?!only(m.authority,['mission'])||!mission(s,m.authority.mission,a,m.domain,'authority'):own(m,'authority'))return false;
 if(r>=7?(!only(v,['until','remaining','guard'])||!int(v.until,1,MAX)||v.until-s.time>l.middle.manifestSeconds||!int(v.remaining,0,refinedManifestUses(s,a,l,m))||typeof v.guard!=='boolean'):own(m,'manifestation'))return false;
 if(own(m,'delegation')&&(!only(g,['mission','recipient','until','generation','status'])||r<7||!s.actors[g.recipient]?.living||g.recipient===a||!mission(s,g.mission,g.recipient,m.domain,'delegated',a)||!int(g.generation,1,MAX)||!int(g.until,1,g.generation)||g.until-s.time>l.middle.grantSeconds||!['offered','accepted','declined','revoked','spent'].includes(g.status)))return false;
 const o=m.opposition,t=s.targets[o?.mission]?.godhood;if(r>=8?(!only(o,['mission','rival'])||t?.kind!=='oppose-manifestation'||t.subject!==m.domain||t.rival!==o.rival||o.rival===a||rank(mFor(s,o.rival))<7):own(m,'opposition'))return false;return true;
}
export function validMiddleTarget(s,l,t,p,fields){if(!l.middle)return false;const d=domain(s,p.subject);if(!d||d.law!==p.law||d.location!==t.location)return false;
 if(['deposit-domain','withdraw-domain'].includes(p.kind))return fields(['subject','amount'])&&int(p.amount,1,1000000);
 if(['offer-delegation','accept-delegation','decline-delegation','revoke-delegation'].includes(p.kind)){const x=s.targets[p.mission],u=x?.godhoodUse;return fields(['subject','mission'])&&u?.mode==='delegated'&&u.domain===p.subject&&u.law===p.law&&x.location===t.location;}
 if(p.kind==='oppose-manifestation'){const x=mFor(s,p.rival);return fields(['subject','rival'])&&!!x&&x.law===p.law;}
 return fields(['subject']);}
export function validMiddleUse(s,l,t,p){return !!l.middle&&middleModes.includes(p.mode)&&(p.mode==='delegated'?only(p,['law','domain','mode','source'])&&!!mFor(s,p.source)&&mFor(s,p.source).law===p.law&&t.context.actorId!==p.source:only(p,['law','domain','mode']));}
const grantActive=(s,m,g,n)=>active(s,m,n)&&g&&g.generation===m.manifestation.until&&g.until>s.time&&g.until-s.time>=n&&['offered','accepted'].includes(g.status);
export function prepareMiddle(s,q,t,m,l,plan,pay,certain,cap){const a=q.actorId,p=plan.p,k=plan.kind,key=p.subject??p.domain,d=domain(s,key),n=plan.action.seconds,bad={reason:'divine-capability'};
 if(['accept-delegation','decline-delegation','use-delegated'].includes(k)){const task=k==='use-delegated'?t:s.targets[p.mission],u=task?.godhoodUse,source=u?.source,x=mFor(s,source),g=x?.delegation;if(!u||u.domain!==key||task.context.actorId!==a||x?.domain!==key||!local(s,source,key)||!local(s,a,key)||!known(s,a,d.fact)||g?.recipient!==a||g.mission!==(k==='use-delegated'?q.targetId:p.mission)||!grantActive(s,x,g,n))return bad;
  if(k==='accept-delegation')return task.context.uses===1&&g.status==='offered'?certain({source}):bad;if(k==='decline-delegation')return certain({source});return task.context.uses===1&&g.status==='accepted'&&x.deu>=5000?{...plan,source,sourceDeu:5000,modifier:8}:bad;}
 if(!m||!l?.middle||m.domain!==key||!known(s,a,d.fact))return bad;const r=rank(m),z=m.reservoir,v=m.manifestation;
 if(k==='form-reservoir')return r===4&&!z&&ready(m,4)?pay(40000):bad;
 if(k==='deposit-domain')return z&&p.amount<=refinedStore(s,a,l,m,'reservoir',l.middle.reserveCapacity)-z.balance?pay(p.amount,{action:{...plan.action,dc:0}}):bad;
 if(k==='withdraw-domain')return z&&p.amount<=z.balance&&p.amount<=cap-m.deu?certain({gain:p.amount}):bad;
 if(k==='use-authority')return r>=5&&ready(m,5)&&t.context.actorId===a&&mission(s,q.targetId,a,key,'authority')?pay(25000,{modifier:plan.modifier+7,mission:q.targetId}):bad;
 if(k==='manifest-authority')return r>=6&&ready(m,6)&&!active(s,m)&&s.time<=MAX-n-l.middle.manifestSeconds?pay(200000):bad;
 if(k==='dismiss-authority')return active(s,m)?certain({}):bad;
 if(k==='use-manifestation')return r>=7&&active(s,m,n)&&t.context.actorId===a?pay(5000,{modifier:plan.modifier+10}):bad;
 if(k==='revoke-delegation')return m.delegation?.mission===p.mission&&grantActive(s,m,m.delegation,n)?certain({}):bad;
 if(k==='offer-delegation'){const task=s.targets[p.mission],b=task?.context.actorId;return r>=7&&task?.context?.uses===1&&task.godhoodUse?.source===a&&local(s,b,key)&&known(s,b,d.fact)&&active(s,m,n)&&v.until-s.time>n&&!grantActive(s,m,m.delegation,0)?pay(1000,{recipient:b}):bad;}
 if(k==='fortify-manifestation')return active(s,m,n)&&!v.guard?pay(25000,{action:{...plan.action,dc:0}}):bad;
 if(k==='oppose-manifestation'){const x=mFor(s,p.rival),other=domain(s,x?.domain);return r>=7&&ready(m,7)&&p.rival!==a&&x?.law===m.law&&x.domain!==key&&other?.concept===d.concept&&other.location===d.location&&local(s,p.rival,x.domain)&&known(s,a,other.fact)&&active(s,m,n)&&active(s,x,n)&&s.targets[q.targetId]===t?pay(100000,{rival:p.rival,mission:q.targetId,action:{...plan.action,dc:plan.action.dc+rank(x)+(x.manifestation.guard?6:0)}}):bad;}
 return bad;}
export function applyMiddle(s,q,m,l,plan,success,earn){const {kind:k,p}=plan;if(k==='use-delegated'){const x=mFor(s,plan.source);x.deu-=plan.sourceDeu;x.manifestation.remaining--;x.delegation.status='spent';return {source:plan.source,sourceDeuSpent:plan.sourceDeu};}
 if(k==='use-manifestation')m.manifestation.remaining-=plan.combatUses??1;
 if(k==='oppose-manifestation'){const x=mFor(s,plan.rival);m.manifestation.remaining--;x.manifestation.guard=false;if(success){x.manifestation.remaining--;if(rank(m)===7){m.opposition={mission:plan.mission,rival:plan.rival};earn(8);}}return {rival:plan.rival,suppressedUses:success?1:0};}
 if(!success)return {};
 if(k==='form-reservoir')m.reservoir={balance:0,returned:false};else if(k==='deposit-domain')m.reservoir.balance+=p.amount;else if(k==='withdraw-domain'){m.reservoir.balance-=plan.gain;m.deu+=plan.gain;if(rank(m)===4){m.reservoir.returned=true;earn(5);}}
 else if(k==='use-authority'&&rank(m)===5){m.authority={mission:plan.mission};earn(6);}
 else if(k==='manifest-authority'){m.manifestation={until:s.time+l.middle.manifestSeconds,remaining:refinedManifestUses(s,q.actorId,l,m),guard:false};earn(7);}
 else if(k==='dismiss-authority')m.manifestation.remaining=0;
 else if(k==='offer-delegation')m.delegation={mission:p.mission,recipient:plan.recipient,until:Math.min(s.time+l.middle.grantSeconds,m.manifestation.until),generation:m.manifestation.until,status:'offered'};
 else if(k==='accept-delegation'||k==='decline-delegation')mFor(s,plan.source).delegation.status=k==='accept-delegation'?'accepted':'declined';
 else if(k==='revoke-delegation')m.delegation.status='revoked';
 else if(k==='fortify-manifestation')m.manifestation.guard=true;
 return k==='withdraw-domain'?{deuGained:plan.gain}:{};}
export function middleView(s,a,m){return {...(m?.reservoir?{reservoir:{...m.reservoir}}:{}),...(m?.authority?{authority:{...m.authority}}:{}),...(m?.manifestation?{manifestation:{...m.manifestation,active:active(s,m)&&live(s,a)}}:{}),...(m?.delegation?{delegation:{...m.delegation,active:grantActive(s,m,m.delegation,0)&&live(s,a)}}:{}),...(m?.opposition?{opposition:{...m.opposition}}:{})};}
export function incomingDelegations(s,a){const incoming=Object.entries(s.divineFirmaments??{}).flatMap(([source,m])=>m.delegation?.recipient===a&&grantActive(s,m,m.delegation,0)&&live(s,source)?[{source,...m.delegation}]:[]);return incoming.length?{divineDelegations:incoming}:{};}

// Fortification is already an explicit DEU-funded action. Its single guard
// may intercept real magical/spiritual contact within the owner's primary
// domain; the same manifestation use and guard cannot also fund opposition.
function divineProtection(s,a,channel,t={}){
 const m=mFor(s,a),v=m?.manifestation,d=domain(s,m?.domain);
 if(s.embodiedAscension!==true||!['magical','spiritual'].includes(channel)||rank(m)<7||!v?.guard||!active(s,m)||v.remaining<=(t.committedContactDivineUses??0)||!local(s,a,m.domain)||!known(s,a,d?.fact))return null;
 const anchors=m.open.filter(k=>k.startsWith('anchor-')).length,l=s.divineFirmamentLaws[m.law];
 return {m,v,capacity:(6*rank(m)+anchors)*godhoodAscension(s,l,m)};
}
export function divineProtectionCapacity(s,a,channel){return divineProtection(s,a,channel)?.capacity??0;}
export function protectDivineManifestation(s,a,t,physical,success){
 const key=success?'onSuccess':'onFailure',e=physical?.[key];
 if(!t.combatImpact||t.location!==s.actors[a]?.location||!e?.damage)return {plan:physical};
 const p=divineProtection(s,a,e.damageKind,t);if(!p?.capacity)return {plan:physical};
 const {m,v}=p,absorbed=Math.min(e.damage,p.capacity);
 v.guard=false;v.remaining--;
 return {plan:{...physical,[key]:{...e,damage:e.damage-absorbed,...(absorbed===e.damage?{injury:undefined,fatal:false}:{})}},report:{domain:m.domain,absorbed,remaining:v.remaining}};
}
