import {artifactSpiritActive} from './runic-host.mjs';
import {covenantCreationTarget,covenantCalibrationTarget} from './creation-convergence.mjs';
// Intermediate Spirit Covenant Arts. Terms and permission are owned by independent actors.
import {prepareTravel} from './travel-law.mjs';
import {innateCovenant,covenantAscension} from './covenant-refinement.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b,MAX=Number.MAX_SAFE_INTEGER;
const live=(s,a)=>!!s.actors[a]?.living&&s.actors[a].living.health.hp>0&&!s.lifecycles?.[a]?.death&&artifactSpiritActive(s,a);
const local=(s,a,b)=>live(s,a)&&live(s,b)&&s.actors[a].location===s.actors[b].location;
const known=(s,a,f)=>s.actors[a]?.knowledge.includes(f);
const mFor=(s,a)=>s.covenant?.[a],rank=m=>m?.proofs.length??0;
const lawFor=(s,a)=>s.covenantLaws?.[mFor(s,a)?.law];
// A fulfilled, refined pact may project through congenital elemental
// compatibility before conventional coordination. Permission is unchanged.
export const naturalProjection=(s,a,l,m)=>rank(m)>=6&&innateCovenant(s,a,l,'primordial-elemental-covenant-bloodline','environment');
const member=(p,a)=>p.initiator===a||p.spirit===a;
export const middleNames=['Covenant Refinement','Harmonic Coordination','Spirit Projection','Spirit Embodiment'];
export const middleProofs=['refinement','coordination','projection','embodiment'];
export const middlePrinciples=['specificity','coordination','projection','embodiment'];
export function withIntermediateCovenant(l){if(l.maxGrade!==5)throw Error('invalid intermediate Covenant builder');return {...structuredClone(l),maxGrade:9};}
export const covenantCapacity=(l,m)=>l?.maxGrade>=9&&rank(m)>=6?2:1;
export function intermediateCovenantReady(l,m,n){const count=g=>m.open.filter(k=>l.positions[k]?.group===g).length;
 return n===6?count('chamber')>=2&&count('node')>=12&&count('link')>=16:n===7?count('axis')>=4&&count('chamber')>=3&&count('link')>=24:n===8?count('facet')>=10&&count('channel')>=24&&count('node')>=24&&count('chamber')>=4:n===9&&count('axis')>=8&&count('node')>=36&&count('link')>=36&&count('chamber')>=5;}
const middleActorKeys=['refinement','coordination','projection','embodiment','additionalAttunement','attunementOffer'];
const middlePactKeys=['amendment','extended','permission','coordinated','projected','embodied','embodimentUsed','renewal','guardian'];
const modes=['cooperative','projection','embodiment'];
function permissionTarget(s,k){const t=s.targets[k];return t?.covenantUse?t:covenantCreationTarget(s,t)??covenantCalibrationTarget(s,t);}
function targetUse(s,k,p,mode){const t=permissionTarget(s,k);return t?.covenantUse?.pact===p&&t.covenantUse.mode===mode?t:null;}
// A guardian is the jointly funded expression of an existing pact, not
// another creature or the spirit's captivity. The registered exact target
// carries the individual's freely authored appearance and defensive channel.
const label=(v,max)=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
export function validGuardianUse(s,t){
 const p=t.covenantUse,x=p?.guardian,b=s.covenantPacts?.[p?.pact],l=s.covenantLaws?.[p?.law];
 return s.embodiedAscension===true&&!!l?.refinementLaw&&['cooperative','projection'].includes(p.mode)&&b?.law===p.law&&t.context?.actorId===b.initiator&&!t.combat&&!t.secret&&only(p,['law','pact','mode','guardian'])&&only(x,['name','appearance','channel','enduring'])&&(!own(x,'enduring')||x.enduring===true)&&label(x.name,80)&&label(x.appearance,240)&&['kinetic','magical','spiritual'].includes(x.channel)&&only(t.context,['actorId','description','dc','cost','seconds','uses','requiresKnowledge','minimumAttribute','successFacts'])&&Array.isArray(t.context.successFacts)&&t.context.successFacts.length===0&&int(t.context.uses,0,1);
}
const guardianLimit=(s,a,l,m)=>12*covenantAscension(s,l,m);
const enduringGuardian=(s,a,l,m)=>rank(m)>=7&&innateCovenant(s,a,l,'eternal-harmonic-heart','resilience');
function guardianEligible(s,a,l,m,c,t){
 const p=t.covenantUse;
 return (p.mode==='projection'?rank(m)>=8&&c.projected||naturalProjection(s,a,l,m):rank(m)>=7&&c.coordinated)&&(!p.guardian.enduring||enduringGuardian(s,a,l,m));
}
export function repeatableGuardian(s,t){return !!t?.covenantUse?.guardian&&validGuardianUse(s,t);}
function guardianLive(s,k,b){
 const c=b.state,g=c?.guardian,t=s.targets[g?.target];
 return !!g&&g.remaining>0&&g.until>s.time&&c.status==='fulfilled'&&c.channeled&&c.until>s.time&&(t?.covenantUse?.mode==='projection'?live(s,b.initiator)&&live(s,b.spirit)&&s.actors[b.initiator].location===t.location&&s.actors[b.spirit].location===g.source&&g.source!==t.location:local(s,b.initiator,b.spirit))&&known(s,b.initiator,b.fact)&&known(s,b.spirit,b.fact)&&t?.covenantUse?.pact===k&&validGuardianUse(s,t);
}
export function personalGuardian(s,a,channel){
 const matches=Object.entries(s.covenantPacts??{}).flatMap(([k,b])=>{
  const g=b.state?.guardian,t=s.targets[g?.target];
  return b.initiator===a&&guardianLive(s,k,b)&&t.covenantUse.guardian.channel===channel?[{pact:k,spirit:b.spirit,...t.covenantUse.guardian,mode:t.covenantUse.mode,...g}]:[];
 });
 return matches.sort((a,b)=>b.capacity-a.capacity||a.pact.localeCompare(b.pact))[0]??null;
}
export function guardianView(s,a){
 return Object.entries(s.covenantPacts??{}).flatMap(([k,b])=>{
  const g=b.state?.guardian,t=s.targets[g?.target];
  return member(b,a)&&known(s,a,b.fact)&&g&&t?.covenantUse?.guardian?[{pact:k,owner:b.initiator,spirit:b.spirit,...structuredClone(t.covenantUse.guardian),mode:t.covenantUse.mode,...structuredClone(g),active:guardianLive(s,k,b)}]:[];
 });
}
export function validMiddleActor(s,a,l,m){const r=rank(m);
 if(l.maxGrade<9)return !middleActorKeys.some(k=>own(m,k));
 for(const [i,k] of middleProofs.entries()){const p=s.covenantPacts?.[m[k]],field=['extended','coordinated','projected','embodimentUsed'][i];if(own(m,k)?r<6+i||p?.initiator!==a||!p.state?.[field]:r>=6+i)return false;}
 if(own(m,'additionalAttunement')){const b=m.additionalAttunement,d=s.spirits?.[b];if(r<6||b===m.attuned||a===b||!d||mFor(s,b)?.law!==m.law||!known(s,a,d.fact)||!m.open.includes('axis-'+d.axis))return false;}
 if(own(m,'attunementOffer')){const o=m.attunementOffer;if(r<6||!only(o,['spirit','until'])||!own(s.spirits,o.spirit)||o.spirit===a||o.spirit===m.attuned||mFor(s,o.spirit)?.law!==m.law||!int(o.until,1,MAX)||o.until-s.time>120)return false;}
 return true;
}
export function validMiddlePact(s,k,p){const c=p.state;if(!c)return true;const l=s.covenantLaws[p.law];
 if(l.maxGrade<9)return !middlePactKeys.some(k=>own(c,k));
 const sealed=own(c,'until'),r=rank(mFor(s,p.initiator));
 if(own(c,'extended')&&(!sealed||r<6||c.extended!==120||!c.channeled))return false;
 if(own(c,'amendment')){const x=c.amendment;if(!sealed||c.status!=='fulfilled'||!c.channeled||c.extended||r<5||!only(x,['proposer','accepted'])||!member(p,x.proposer)||typeof x.accepted!=='boolean')return false;}
 if(own(c,'renewal')){const x=c.renewal;if(!sealed||c.status!=='fulfilled'||!c.channeled||r<6||!only(x,['proposer','accepted','until'])||!member(p,x.proposer)||typeof x.accepted!=='boolean'||!int(x.until,1,c.until)||x.until-s.time>120)return false;}
 if(own(c,'permission')){const x=c.permission;if(!sealed||c.status!=='fulfilled'||!c.channeled||!only(x,['mode','target','until','source'])||!modes.includes(x.mode)||!targetUse(s,x.target,k,x.mode)||typeof x.source!=='string'||!int(x.until,1,c.until)||x.until-s.time>120)return false;}
 if(own(c,'coordinated')&&(c.coordinated!==true||r<7||!c.channeled))return false;
 if(own(c,'projected')&&(c.projected!==true||r<8||!c.coordinated))return false;
 if(own(c,'embodied')&&(c.embodied!==true||r<8||!c.projected))return false;
 if(own(c,'embodimentUsed')&&(c.embodimentUsed!==true||r<9||!c.embodied))return false;
 if(own(c,'guardian')){const g=c.guardian,t=s.targets[g?.target];if(!sealed||c.status!=='fulfilled'||!c.channeled||!only(g,['target','until','remaining','capacity','source'])||!t||t.covenantUse?.pact!==k||!validGuardianUse(s,t)||!guardianEligible(s,p.initiator,l,mFor(s,p.initiator),c,t)||(t.covenantUse.mode==='projection'?typeof g.source!=='string'||g.source===t.location:own(g,'source'))||!int(g.until,1,c.until)||g.until-s.time>60||!int(g.remaining,0,t.covenantUse.guardian.enduring?2:1)||!int(g.capacity,1,guardianLimit(s,p.initiator,l,mFor(s,p.initiator))))return false;}
 return true;
}
export const middleKinds=['propose-amendment','accept-amendment','reject-amendment','seal-amendment','offer-attunement','accept-attunement','authorize-technique','project-spirit','revoke-technique','embody-spirit','propose-renewal','accept-renewal','reject-renewal','seal-renewal','dismiss-guardian'];
export function validateMiddleTarget(s,l,t){const p=t.covenant,base=['law','kind','seconds','dc','subject'],k=p.kind;let ok=l.maxGrade>=9&&p.seconds>=2;
 if(k==='offer-attunement')ok=ok&&only(p,base)&&mFor(s,p.subject)?.law===p.law;
 else if(k==='accept-attunement')ok=ok&&only(p,base)&&own(s.spirits,p.subject);
 else {const b=s.covenantPacts?.[p.subject];ok=ok&&b?.law===p.law;
 if(['authorize-technique','project-spirit'].includes(k)){const mode=permissionTarget(s,p.target)?.covenantUse?.mode;ok=ok&&only(p,[...base,'target'])&&targetUse(s,p.target,p.subject,mode)&& (k==='project-spirit'?mode==='projection':['cooperative','embodiment'].includes(mode));}
 else if(k==='embody-spirit'){const route=s.targets[p.route];ok=ok&&only(p,[...base,'route'])&&route&&only(route,['location','progress','travel','secret'])&&route.travel&&route.location===t.location&&route.travel.to!==t.location&&p.seconds>=route.travel.seconds;}
 else ok=ok&&only(p,base);}
 if(!ok)throw Error('invalid intermediate Covenant target');}
export function validMiddleUse(s,l,p){return l.maxGrade>=9&&modes.includes(p.mode);}
// A cooperative invention is immutable once registered. The first prototype
// owns the concentration, and each subsequent use still needs its own grant.
// The prepared application is an alternative execution of a single
// ordinary context, not an extra copy of its opportunity or rewards.
function validCooperativeSource(s,t){
 const p=t.covenantUse;if(!own(p,'source'))return true;
 const x=s.targets[p.source],r=x?.covenantUse,c=x?.context,v=t.context;
 if(!x||!only(x,['location','progress','context','covenantUse'])||!only(r,['law','pact','mode'])||r.mode!==p.mode||r.law!==p.law||r.pact!==p.pact||x.location!==t.location||!c||!v)return false;
 if(!only(c,['actorId','description','dc','cost','seconds','uses','requiresKnowledge','minimumAttribute','successFacts']))return false;
 return c.actorId===v.actorId&&c.dc===v.dc&&c.cost===v.cost&&c.seconds===v.seconds&&c.minimumAttribute===v.minimumAttribute&&JSON.stringify(c.successFacts)===JSON.stringify(v.successFacts)&&JSON.stringify([...new Set([...c.requiresKnowledge,'fact-'+p.method,'fact-'+p.method+'-proven'])])===JSON.stringify(v.requiresKnowledge);
}
export function validCooperativeMethod(s,t){
 const p=t.covenantUse,id=p?.method,root=s.targets[id+'-prove'],manual='fact-'+id,proof=manual+'-proven';
 return modes.includes(p?.mode)&&typeof id==='string'&&/^original-covenant-[a-f0-9]{32}$/.test(id)&&int(p.focus,1,3)&&s.world?.entities[id]?.kind==='manual'&&s.world.facts[manual]?.entityId===id&&s.world.facts[proof]?.entityId===id&&root?.covenantUse?.method===id&&root.covenantUse.focus===p.focus&&root.covenantUse.mode===p.mode&&root.covenantUse.law===p.law&&root.covenantUse.pact===p.pact&&root.context?.actorId===t.context?.actorId&&root.context?.successFacts.includes(proof)&&root.context.requiresKnowledge.includes(manual)&&t.context.requiresKnowledge.includes(manual)&& (t.context.successFacts.includes(proof)||t.context.requiresKnowledge.includes(proof))&&validCooperativeSource(s,t);
}
// Manuscript knowledge is distinct from the author's earned demonstration.
// The same proof predicate gates native reuse and voluntary transmission.
export function covenantMethodProven(s,a,id){
 if(typeof id!=='string'||!/^original-covenant-[a-f0-9]{32}$/.test(id))return false;
 const root=s.targets[id+'-prove'],manual='fact-'+id,proof=manual+'-proven';
 return !!(root?.context?.actorId===a&&validCooperativeMethod(s,root)&&known(s,a,manual)&&known(s,a,proof)&&Object.entries(s.targets).some(([key,x])=>key.startsWith(id+'-')&&x.context?.actorId===a&&x.covenantUse?.method===id&&validCooperativeMethod(s,x)&&x.context.successFacts.includes(proof)&&x.progress>0&&x.context.uses===0));
}
function methodFocus(s,t,m){
 const p=t.covenantUse;if(!own(p,'method')&&!own(p,'focus'))return 0;
 if(!validCooperativeMethod(s,t)||rank(m)<({cooperative:7,projection:8,embodiment:9}[p.mode])&&!(p.mode==='projection'&&naturalProjection(s,t.context.actorId,lawFor(s,t.context.actorId),m)))return null;
 const a=t.context.actorId,manual='fact-'+p.method,proof=manual+'-proven';
 if(!known(s,a,manual))return null;
 if(own(p,'source')&&(!s.targets[p.source]?.context.uses||!Object.entries(s.targets).some(([id,x])=>x===t&&s.targets[id+'-prepare']?.progress>0)))return null;
 if(!t.context.successFacts.includes(proof)&&!covenantMethodProven(s,a,p.method))return null;
 return p.focus;
}
export function prepareMiddleCovenant(s,q,t,l,m,plan,spend,certain,ready){
 const a=q.actorId,p=plan.p,k=plan.kind,r=rank(m),bad={reason:'covenant-capability'},gate=n=>r>=n-1&&(r>=n||ready(l,m,n));
 if(l.maxGrade<9)return bad;
 if(k==='offer-attunement'){
 const b=p.subject,o=mFor(s,b),d=s.spirits?.[a];if(!d||r<1||!o||rank(o)<6||o.additionalAttunement||o.attuned===a||o.attunementOffer?.until>s.time||!local(s,a,b)||!known(s,b,d.fact)||!o.open.includes('axis-'+d.axis)||s.time>MAX-p.seconds-120)return bad;
 return certain({attunementOffer:{recipient:b,spirit:a,until:s.time+p.seconds+120}});}
 if(k==='accept-attunement'){
 const b=p.subject,d=s.spirits?.[b],o=m.attunementOffer;if(r<6||m.additionalAttunement||!d||o?.spirit!==b||o.until<s.time+p.seconds||!local(s,a,b)||!known(s,a,d.fact)||!m.open.includes('axis-'+d.axis))return bad;
 return spend(6,2,{additional:b});}
 const pactId=p.subject??p.pact,b=s.covenantPacts?.[pactId],c=b?.state;if(!b||!member(b,a)||!known(s,a,b.fact)||c?.status!=='fulfilled'||!c.channeled||c.until<s.time+plan.action.seconds)return bad;
 const initiator=b.initiator,spirit=b.spirit,peer=a===initiator?spirit:initiator,im=mFor(s,initiator),ir=rank(im),am=c.amendment;
 if(k==='dismiss-guardian')return c.guardian?certain({pactId,clearGuardian:true}):bad;
 const renewal=c.renewal,renewalLive=renewal?.until>=s.time+plan.action.seconds;
 if(k==='propose-renewal')return ir>=6&&!renewalLive&&!am&&local(s,a,peer)&&s.time<=MAX-p.seconds-120?certain({pactId,renewal:{proposer:a,accepted:false,until:Math.min(c.until,s.time+p.seconds+120)}}):bad;
 if(k==='accept-renewal')return renewalLive&&!renewal.accepted&&renewal.proposer!==a&&local(s,a,peer)?spend(4,1,{pactId,acceptRenewal:true,action:{...plan.action,cost:2}}):bad;
 if(k==='reject-renewal')return renewal?certain({pactId,cancelRenewal:true}):bad;
 if(k==='seal-renewal')return a===initiator&&r>=6&&renewalLive&&renewal.accepted&&local(s,a,spirit)&&s.time<=MAX-p.seconds-b.duration&&s.time+p.seconds+b.duration>c.until?spend(10,3,{pactId,renewUntil:s.time+p.seconds+b.duration,action:{...plan.action,cost:4}}):bad;
 if(k==='reject-amendment')return am?certain({pactId,cancelAmendment:true}):bad;
 if(k==='revoke-technique')return a===spirit&&c.permission?certain({pactId,revokePermission:true}):bad;
 if(k==='propose-amendment')return ir>=5&&!c.extended&&!am&&!renewalLive&&local(s,a,peer)&&c.until<=MAX-120?certain({pactId,amendment:{proposer:a,accepted:false}}):bad;
 if(k==='accept-amendment')return am&&!am.accepted&&am.proposer!==a&&local(s,a,peer)?certain({pactId,acceptAmendment:true}):bad;
 if(k==='seal-amendment')return a===initiator&&gate(6)&&am?.accepted&&local(s,a,spirit)&&c.until<=MAX-120?spend(10,3,{pactId,extend:true,proof:r===5?'refinement':null,action:{...plan.action,cost:4}}):bad;
 if(k==='authorize-technique'||k==='project-spirit'){
 const mode=permissionTarget(s,p.target)?.covenantUse?.mode,target=targetUse(s,p.target,pactId,mode),remote=mode==='projection',natural=remote&&naturalProjection(s,initiator,l,im);
 if(a!==spirit||!target||target.context?.actorId!==initiator||target.context.uses!==1||!live(s,initiator)||target.location!==s.actors[initiator].location||remote===local(s,a,initiator)||c.permission?.until>s.time||ir<(remote&&!natural?7:mode==='embodiment'?8:6)||!c.extended||remote&&!natural&&!c.coordinated||mode==='embodiment'&&!c.embodied||s.time>MAX-p.seconds-120)return bad;
 if(p.target.startsWith('covenant-combat-')&&!s.targets[p.target+'-prepare']?.progress)return bad;
 const focus=methodFocus(s,target,im);if(focus===null)return bad;
 const guardian=target.covenantUse.guardian;if(guardian&&(!validGuardianUse(s,target)||!guardianEligible(s,initiator,l,im,c,target)||guardianLive(s,pactId,b)))return bad;
 const until=Math.min(c.until,s.time+p.seconds+120);if(until<s.time+p.seconds+target.context.seconds)return bad;
 return spend((remote?8:6)+focus+(guardian?4+(guardian.enduring?4:0):0),(remote?3:2)+focus+(guardian?1+(guardian.enduring?1:0):0),{pactId,permission:{mode,target:p.target,until,source:s.actors[a].location},action:{...plan.action,cost:remote?4:2}});}
 if(k==='embody-spirit'){
 const route=s.targets[p.route],leg=prepareTravel(s.actors[a],route??{});
 if(a!==spirit||s.spirits?.[a]?.artifact||ir<8||!c.projected||!live(s,initiator)||local(s,a,initiator)||route?.location!==s.actors[a].location||leg.reason||leg.to!==s.actors[initiator].location||plan.action.seconds<leg.action.seconds)return bad;
 return spend(12,4,{pactId,embody:true,travel:{to:leg.to},action:{...plan.action,cost:leg.action.cost+6}});}
 if(k==='channel-harmony'&&p.mode){
 const mode=p.mode,n=mode==='cooperative'?7:mode==='projection'?8:9,x=c.permission,remote=mode==='projection',natural=remote&&naturalProjection(s,a,l,m),conventional=gate(n)&&(!remote||c.coordinated);
 if(a!==initiator||!conventional&&!natural||!x||x.mode!==mode||x.target!==q.targetId||x.until<s.time+plan.action.seconds||!live(s,spirit)||s.actors[spirit].location!==x.source||remote===local(s,a,spirit)||!c.extended||remote&&!natural&&!c.coordinated||mode==='embodiment'&&!c.embodied)return bad;
 const focus=methodFocus(s,t,m);if(focus===null)return bad;
 if(p.guardian){if(!validGuardianUse(s,t)||!guardianEligible(s,a,l,m,c,t)||s.targets[q.targetId]!==t||guardianLive(s,pactId,b)||s.time>MAX-plan.action.seconds-60)return bad;
  const until=Math.min(c.until,s.time+plan.action.seconds+60);if(until<=s.time+plan.action.seconds)return bad;
  return spend((remote?24:18)+(p.guardian.enduring?12:0),(remote?8:6)+(p.guardian.enduring?3:0),{pactId,consumePermission:true,guardian:{target:q.targetId,until,remaining:p.guardian.enduring?2:1,capacity:guardianLimit(s,a,l,m),...(remote?{source:x.source}:{})}});}
 return spend((mode==='cooperative'?10:mode==='projection'?14:18)+2*focus,(mode==='cooperative'?4:mode==='projection'?5:6)+focus,{pactId,consumePermission:true,manifestation:mode,modifier:plan.modifier+2*focus+(mode==='cooperative'?6:mode==='projection'?8:10)+(m.transformation===pactId&&mFor(s,spirit)?.aspect?.pact===pactId?3:0),proof:conventional&&r===n-1?middleProofs[n-6]:null});}
 return bad;
}
export function consumeMiddlePermission(s,p){if(p.consumePermission)delete s.covenantPacts[p.pactId].state.permission;}
export function applyMiddleCovenant(s,a,m,p){
 if(p.attunementOffer){const {recipient,...o}=p.attunementOffer;mFor(s,recipient).attunementOffer=o;}
 if(p.additional){m.additionalAttunement=p.additional;delete m.attunementOffer;}
 if(!p.pactId)return;const c=s.covenantPacts[p.pactId].state;
 if(p.cancelRenewal)delete c.renewal;
 if(p.renewal)c.renewal={...p.renewal};
 if(p.acceptRenewal)c.renewal.accepted=true;
 if(p.renewUntil){c.until=p.renewUntil;delete c.renewal;delete c.permission;}
 if(p.cancelAmendment)delete c.amendment;
 if(p.amendment)c.amendment={...p.amendment};
 if(p.acceptAmendment)c.amendment.accepted=true;
 if(p.extend){delete c.amendment;c.until+=120;c.extended=120;if(p.proof)m.refinement=p.pactId;}
 if(p.permission)c.permission={...p.permission};
 if(p.revokePermission)delete c.permission;
 if(p.guardian)c.guardian={...p.guardian};
 if(p.clearGuardian)delete c.guardian;
 if(p.embody)c.embodied=true;
 if(p.manifestation){const field={cooperative:'coordinated',projection:'projected',embodiment:'embodimentUsed'}[p.manifestation];if(p.manifestation!=='projection'||c.coordinated&&(rank(m)>=8||p.proof))c[field]=true;if(p.proof)m[p.proof]=p.pactId;}
 if(p.withdraw||p.settle){delete c.amendment;delete c.permission;delete c.renewal;delete c.guardian;}
}
export function middleCovenantView(l,m){return l.maxGrade>=9?{capacity:covenantCapacity(l,m),...(m.additionalAttunement?{additionalAttunement:m.additionalAttunement}:{}),...(m.attunementOffer?{attunementOffer:{...m.attunementOffer}}:{})}:{};}
