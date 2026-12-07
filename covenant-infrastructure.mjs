import {artifactSpiritActive} from './runic-host.mjs';
import {resonanceCapacity} from './covenant-refinement.mjs';
// Covenant continuity and voluntary institutional service. One actor, one death, one treasury.
import {hasCredential} from './professions.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b,MAX=Number.MAX_SAFE_INTEGER;
const id=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(k)&&!['__proto__','constructor','prototype'].includes(k);
const live=(s,a)=>!!s.actors[a]?.living&&s.actors[a].living.health.hp>0&&!s.lifecycles?.[a]?.death&&artifactSpiritActive(s,a);
const linked=(s,a)=>!!s.reincarnations?.[a]||Object.entries(s.divinities??{}).some(([k,d])=>k===a||d.mortal===a);
const mFor=(s,a)=>s.covenant?.[a],law=(s,a)=>s.covenantLaws?.[mFor(s,a)?.law],rank=(s,a)=>mFor(s,a)?.proofs.length??0;
const known=(s,a,f)=>s.actors[a]?.knowledge.includes(f);
const local=(s,a,b)=>live(s,a)&&live(s,b)&&s.actors[a].location===s.actors[b].location;
const manager=(s,a,o)=>{const org=s.organisations?.[o],role=org?.roles?.[org?.members?.[a]?.role];return live(s,a)&&role?.permissions.includes('treasury')&&(!role.credential||hasCredential(s.actors[a],role.credential));};
const shareable=(s,a,f)=>known(s,a,f)&&(!s.actors[a].agency||s.actors[a].agency.shareable.includes(f));
export function withCovenantInfrastructure(l){if(l.maxGrade!==15||own(l,'infrastructure'))throw Error('invalid Covenant infrastructure builder');return {...structuredClone(l),infrastructure:true};}
export const infrastructureKinds=['anchor-spirit','release-spirit-anchor','echo-message','receive-echo','commission-covenant-site','offer-spirit-service','accept-spirit-service','cancel-spirit-service','perform-spirit-service'];
const afterlifeKinds=['echo-message','release-spirit-anchor'];
const surviving=(s,a)=>{const x=s.covenantContinuity?.[a];return !!x?.survival&&x.survival.remaining>0&&!!s.lifecycles?.[a]?.death&&!linked(s,a)&&s.actors[a].location===x.location;};
export function disembodiedCovenantAction(s,q,t){return q.intent==='cultivate-covenant'&&afterlifeKinds.includes(t.covenant?.kind)&&surviving(s,q.actorId);}
export function retainCovenantSpirit(s,a,death,survivingSoul){const x=s.covenantContinuity?.[a];if(!death||s.lifecycles?.[a]?.death?.revision!==death.revision||s.actors[a]?.living?.health.hp!==0||survivingSoul||!x||x.survival||linked(s,a)||s.actors[a].location!==x.location||!mFor(s,a)?.aspect)return null;
 x.survival={revision:death.revision,remaining:3};return {location:x.location,remaining:3};}
export function validateCovenantInfrastructure(s){
 for(const k of ['covenantContinuity','covenantEchoes','covenantSites','covenantServices'])if(own(s,k)&&!rec(s[k]))throw Error('invalid Covenant infrastructure registry');
 for(const [a,x] of Object.entries(s.covenantContinuity??{})){const m=mFor(s,a),death=s.lifecycles?.[a]?.death;if(!only(x,['location','survival'])||!law(s,a)?.infrastructure||!s.spirits?.[a]||!m?.aspect||!s.lifecycles?.[a]||typeof x.location!=='string'||!x.location)throw Error('invalid continuity anchor');
 if(own(x,'survival')&&(!death||!only(x.survival,['revision','remaining'])||x.survival.revision!==death.revision||!int(x.survival.remaining,0,3)||s.actors[a].location!==x.location))throw Error('invalid spiritual continuity');}
 for(const [a,x] of Object.entries(s.covenantEchoes??{})){if(!only(x,['spirit','fact','location','until'])||!mFor(s,a)||a===x.spirit||!s.covenantContinuity?.[x.spirit]?.survival||!known(s,x.spirit,x.fact)||s.world?.facts[x.fact]?.kind!=='fact'||x.location!==s.covenantContinuity[x.spirit].location||!int(x.until,1,MAX)||x.until-s.time>120)throw Error('invalid spirit echo');}
 for(const [k,x] of Object.entries(s.covenantSites??{})){if(!id(k)||!only(x,['law','organisation','location','fact','commissioned'])||!s.covenantLaws?.[x.law]?.infrastructure||!own(s.organisations,x.organisation)||!own(s.economy?.balances,x.organisation)||!s.world?.entities[k]||s.world.facts[x.fact]?.entityId!==k||s.world.facts[x.fact].kind!=='fact'||typeof x.location!=='string'||!x.location||own(x,'commissioned')&&x.commissioned!==true)throw Error('invalid Covenant site');}
 for(const [k,x] of Object.entries(s.covenantServices??{})){const d=s.covenantSites?.[x?.site];if(!id(k)||!only(x,['site','spirit','recipient','fact','amount','fee','state'])||!d||!s.spirits?.[x.spirit]||x.spirit===x.recipient||mFor(s,x.spirit)?.law!==d.law||mFor(s,x.recipient)?.law!==d.law||!own(s.economy?.balances,x.spirit)||!int(x.amount,1,12)||!int(x.fee,1,1000000)||!s.world?.entities[k]||s.world.facts[x.fact]?.entityId!==k||s.world.facts[x.fact].kind!=='fact'||own(x,'state')&&(!d.commissioned||!only(x.state,['status','until'])||!['offered','accepted','completed','cancelled','expired'].includes(x.state.status)||!int(x.state.until,1,MAX)||x.state.until-s.time>180||x.state.status==='expired'&&s.time<x.state.until))throw Error('invalid Covenant service');}
}
export function registerCovenantInfrastructure(s,inputs){for(const [key,state] of [['covenantSites','commissioned'],['covenantServices','state']])for(const [k,v] of Object.entries(inputs[key]??{})){const d=s[key]??={};if(!id(k)||own(d,k)||own(v,state))throw Error('invalid Covenant infrastructure registration');d[k]=structuredClone(v);}}
export function validateInfrastructureTarget(s,l,t){const p=t.covenant,k=p.kind,base=['law','kind','seconds','dc'];let ok=l.infrastructure===true&&p.seconds>=2;
 if(['anchor-spirit','release-spirit-anchor'].includes(k))ok=ok&&only(p,base);
 else if(k==='echo-message')ok=ok&&only(p,[...base,'subject','fact'])&&mFor(s,p.subject)?.law===p.law&&s.world?.facts[p.fact]?.kind==='fact';
 else if(k==='receive-echo')ok=ok&&only(p,[...base,'subject'])&&own(s.spirits,p.subject);
 else if(k==='commission-covenant-site'){const d=s.covenantSites?.[p.subject];ok=ok&&only(p,[...base,'subject'])&&d?.law===p.law&&d.location===t.location;}
 else{const x=s.covenantServices?.[p.subject],d=s.covenantSites?.[x?.site];ok=ok&&only(p,[...base,'subject'])&&d?.law===p.law&&d.location===t.location;}
 if(!ok)throw Error('invalid Covenant infrastructure target');}
export function prepareInfrastructure(s,q,t,l,m,plan,spend,certain){const a=q.actorId,p=plan.p,k=p.kind,bad={reason:'covenant-capability'},x=s.covenantContinuity?.[a],end=s.time+p.seconds;
 if(!l.infrastructure)return bad;
 if(k==='anchor-spirit')return live(s,a)&&s.spirits?.[a]&&m.aspect&&s.lifecycles?.[a]&&!linked(s,a)&&(!x||x.location!==t.location)?spend(16,5,{anchor:t.location,action:{...plan.action,cost:8}}):bad;
 if(k==='release-spirit-anchor')return x&&(live(s,a)||surviving(s,a))?certain({releaseAnchor:true}):bad;
 if(k==='echo-message'){const b=p.subject;if(!surviving(s,a)||!live(s,b)||a===b||s.actors[b].location!==t.location||!shareable(s,a,p.fact)||s.covenantEchoes?.[b]?.until>s.time||end>MAX-120)return bad;
 return spend(2,0,{echo:{recipient:b,spirit:a,fact:p.fact,location:t.location,until:end+120}});}
 if(k==='receive-echo'){const z=s.covenantEchoes?.[a];if(!live(s,a)||z?.spirit!==p.subject||z.location!==t.location||z.until<end)return bad;return spend(2,1,{receiveEcho:z.fact,action:{...plan.action,cost:1}});}
 if(!live(s,a))return bad;
 if(k==='commission-covenant-site'){const d=s.covenantSites?.[p.subject];return d&&!d.commissioned&&rank(s,a)>=11&&manager(s,a,d.organisation)&&known(s,a,d.fact)?spend(20,5,{commission:p.subject,action:{...plan.action,cost:10}}):bad;}
 const z=s.covenantServices?.[p.subject],d=s.covenantSites?.[z?.site],st=z?.state;if(!z||!d?.commissioned||!known(s,a,z.fact)||!known(s,a,d.fact))return bad;
 const buyer=z.recipient,spirit=z.spirit,balances=s.economy.balances,authorized=manager(s,buyer,d.organisation);
 if(k==='cancel-spirit-service')return (a===buyer||a===spirit)&&['offered','accepted'].includes(st?.status)?certain({service:p.subject,serviceStatus:end>=st.until?'expired':'cancelled'}):bad;
 if(!local(s,buyer,spirit)||!authorized||!known(s,buyer,z.fact)||!known(s,spirit,z.fact)||!known(s,buyer,d.fact)||!known(s,spirit,d.fact)||balances[d.organisation]<z.fee||balances[spirit]>MAX-z.fee)return bad;
 if(k==='offer-spirit-service')return a===buyer&&rank(s,a)>=11&&!st&&end<=MAX-180?certain({service:p.subject,offerService:{status:'offered',until:end+180}}):bad;
 if(k==='accept-spirit-service')return a===spirit&&st?.status==='offered'&&st.until>=end?certain({service:p.subject,serviceStatus:'accepted'}):bad;
 if(k==='perform-spirit-service'){const other=mFor(s,buyer),l2=law(s,buyer),cap=resonanceCapacity(s,buyer,l2,other);if(a!==spirit||st?.status!=='accepted'||st.until<end||cap-other.cru<z.amount)return bad;
 return spend(z.amount+2,2,{service:p.subject,serviceTransfer:{recipient:buyer,spirit,organisation:d.organisation,amount:z.amount,fee:z.fee},action:{...plan.action,cost:2}});}
 return bad;}
export function consumeInfrastructure(s,a,p){if(p.kind==='echo-message')s.covenantContinuity[a].survival.remaining--;}
export function applyInfrastructure(s,a,p){if(p.anchor)(s.covenantContinuity??={})[a]={location:p.anchor};
 if(p.releaseAnchor){const x=s.covenantContinuity[a];if(x.survival)x.survival.remaining=0;else delete s.covenantContinuity[a];}
 if(p.echo){const {recipient,...x}=p.echo;(s.covenantEchoes??={})[recipient]=x;}
 if(p.receiveEcho){if(!known(s,a,p.receiveEcho))s.actors[a].knowledge.push(p.receiveEcho);delete s.covenantEchoes[a];}
 if(p.commission)s.covenantSites[p.commission].commissioned=true;
 if(p.offerService)s.covenantServices[p.service].state={...p.offerService};
 if(p.serviceStatus)s.covenantServices[p.service].state.status=p.serviceStatus;
 if(p.serviceTransfer){const z=p.serviceTransfer;mFor(s,z.recipient).cru+=z.amount;s.economy.balances[z.organisation]-=z.fee;s.economy.balances[z.spirit]+=z.fee;s.covenantServices[p.service].state.status='completed';}}
export function covenantInfrastructureView(s,a){const x=s.covenantContinuity?.[a],echo=s.covenantEchoes?.[a];return {...(x?{continuity:{...structuredClone(x),active:surviving(s,a)}}:{}),...(echo?{echo:{spirit:echo.spirit,until:echo.until}}:{}),sites:Object.entries(s.covenantSites??{}).filter(([,d])=>known(s,a,d.fact)).map(([id,d])=>({id,...d})),services:Object.entries(s.covenantServices??{}).filter(([,z])=>[z.recipient,z.spirit].includes(a)&&known(s,a,z.fact)).map(([id,z])=>({id,...structuredClone(z)}))};}
