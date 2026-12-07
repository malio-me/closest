import {artifactSpiritActive} from './runic-host.mjs';
import {remoteCovenantNetwork} from './covenant-identity.mjs';
// Advanced native Covenant: self-owned spirit transformations and consent-based networks.
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b,MAX=Number.MAX_SAFE_INTEGER;
const live=(s,a)=>!!s.actors[a]?.living&&s.actors[a].living.health.hp>0&&!s.lifecycles?.[a]?.death&&artifactSpiritActive(s,a);
const known=(s,a,f)=>s.actors[a]?.knowledge.includes(f),rank=(s,a)=>s.covenant?.[a]?.proofs.length??0;
const local=(s,a,b)=>live(s,a)&&live(s,b)&&s.actors[a].location===s.actors[b].location;
const pact=(s,k)=>s.covenantPacts?.[k];
const current=(s,k,end)=>{const p=pact(s,k);return !!p&&p.state?.status==='fulfilled'&&p.state.channeled&&p.state.until>=end&&live(s,p.initiator)&&live(s,p.spirit);};
export const advancedNames=['Spiritual Transformation','Covenant Network','Harmonic Integration'];
export const advancedProofs=['transformation','network','integration'];
export const advancedPrinciples=['transformation','network','integration'];
export function withAdvancedCovenant(l){if(l.maxGrade!==9)throw Error('invalid advanced Covenant builder');return {...structuredClone(l),maxGrade:12};}
export function advancedCovenantReady(l,m,n){const count=g=>m.open.filter(k=>l.positions[k]?.group===g).length;
 return n===10?count('chamber')>=6&&count('node')>=48&&count('link')>=48:n===11?count('chamber')>=8&&count('channel')>=60&&count('link')>=64:n===12&&count('chamber')>=10&&count('node')>=84&&count('link')>=96;}
const networkTarget=(s,k,n)=>{const t=s.targets[k];return t?.covenantUse?.mode==='network'&&t.covenantUse.network===n?t:null;};
const members=(s,n)=>n.pacts.map(k=>pact(s,k).spirit);
const active=(s,n,end)=>!!n.state?.formed&&n.pacts.every(k=>current(s,k,end)&&own(n.state.joined,k));
const busy=(s,a,n)=>Object.entries(s.covenantNetworks??{}).some(([k,x])=>k!==n&&x.pacts.some(j=>pact(s,j).spirit===a&&current(s,j,s.time)&&own(x.state?.joined,j)));
export function validateAdvancedActor(s,a,l,m){const r=rank(s,a);
 if(l.maxGrade<12)return !['aspect','transformation','network','integration'].some(k=>own(m,k));
 if(own(m,'aspect')){const x=m.aspect,p=pact(s,x?.pact);if(!only(x,['pact','nature'])||p?.spirit!==a||!p.state?.embodimentUsed||x.nature!==s.spirits?.[a]?.nature||rank(s,p.initiator)<9)return false;}
 if(own(m,'transformation')?r<10||pact(s,m.transformation)?.initiator!==a||s.covenant[pact(s,m.transformation).spirit]?.aspect?.pact!==m.transformation:r>=10)return false;
 for(const [i,k] of ['network','integration'].entries()){const n=s.covenantNetworks?.[m[k]];if(own(m,k)?r<11+i||n?.owner!==a||!n.state?.formed||i===1&&!n.state.uses:r>=11+i)return false;}
 return true;
}
export function validateCovenantNetworks(s){
 if(own(s,'covenantNetworks')&&!rec(s.covenantNetworks))throw Error('invalid Covenant networks');
 for(const [k,n] of Object.entries(s.covenantNetworks??{})){
 if(!only(n,['law','owner','pacts','fact','location','state'])||!(s.covenantLaws?.[n.law]?.maxGrade>=12)||s.covenant?.[n.owner]?.law!==n.law||!Array.isArray(n.pacts)||n.pacts.length!==2||new Set(n.pacts).size!==2||!n.pacts.every(j=>pact(s,j)?.initiator===n.owner&&pact(s,j).law===n.law)||new Set(members(s,n)).size!==2||s.world?.facts[n.fact]?.entityId!==k||s.world.facts[n.fact].kind!=='fact'||!own(s.world.entities,k)||typeof n.location!=='string'||!n.location)throw Error('invalid Covenant network');
 if(!own(n,'state'))continue;const x=n.state;
 if(!only(x,['joined','formed','uses','permissions'])||!rec(x.joined)||Object.entries(x.joined).some(([j,v])=>!n.pacts.includes(j)||v!==true||!pact(s,j).state?.channeled||current(s,j,s.time)&&busy(s,pact(s,j).spirit,k))||typeof x.formed!=='boolean'||!int(x.uses,0,MAX)||!x.formed&&x.uses||x.formed&&rank(s,n.owner)<11||x.uses&&rank(s,n.owner)<12||!rec(x.permissions))throw Error('invalid network state');
 for(const [j,p] of Object.entries(x.permissions)){if(!x.formed||!own(x.joined,j)||!only(p,['target','until','source'])||!networkTarget(s,p.target,k)||!int(p.until,1,pact(s,j).state.until)||p.until-s.time>120||typeof p.source!=='string')throw Error('invalid network permission');}
 }}
export function registerCovenantNetworks(s,inputs){for(const [k,n] of Object.entries(inputs.covenantNetworks??{})){const d=s.covenantNetworks??={};if(own(d,k)||own(n,'state')||! /^[a-zA-Z0-9_-]{1,80}$/.test(k)||['__proto__','constructor','prototype'].includes(k))throw Error('invalid network registration');d[k]=structuredClone(n);}}
export const advancedKinds=['transform-spirit','integrate-spirit','join-network','leave-network','form-network','authorize-network','revoke-network'];
export function validateAdvancedTarget(s,l,t){const p=t.covenant,k=p.kind,base=['law','kind','seconds','dc','subject'];let ok=l.maxGrade>=12&&p.seconds>=4;
 if(['transform-spirit','integrate-spirit'].includes(k))ok=ok&&only(p,base)&&pact(s,p.subject)?.law===p.law;
 else {const n=s.covenantNetworks?.[p.subject];ok=ok&&n?.law===p.law&&(k==='authorize-network'?only(p,[...base,'target'])&&!!networkTarget(s,p.target,p.subject):only(p,base));}
 if(!ok)throw Error('invalid advanced Covenant target');}
export function validNetworkUse(s,t){const p=t.covenantUse,n=s.covenantNetworks?.[p.network];return only(p,['law','network','mode'])&&p.mode==='network'&&n?.law===p.law&&t.context?.actorId===n.owner&&t.location===n.location&&t.context.seconds>=4;}
export function prepareAdvancedCovenant(s,q,t,l,m,plan,spend,certain,ready){
 const a=q.actorId,p=plan.p,k=plan.kind,r=rank(s,a),end=s.time+plan.action.seconds,bad={reason:'covenant-capability'},gate=n=>r>=n-1&&(r>=n||ready(l,m,n));
 if(l.maxGrade<12)return bad;
 if(k==='transform-spirit'||k==='integrate-spirit'){const b=pact(s,p.subject);if(!b||!current(s,p.subject,end)||!b.state.embodimentUsed||!local(s,b.initiator,b.spirit)||!known(s,a,b.fact))return bad;
 if(k==='transform-spirit')return a===b.spirit&&!m.aspect&&rank(s,b.initiator)>=9?spend(16,5,{aspect:{pact:p.subject,nature:s.spirits[a].nature},action:{...plan.action,cost:8}}):bad;
 return a===b.initiator&&gate(10)&&r===9&&s.covenant[b.spirit].aspect?.pact===p.subject?spend(20,6,{transformation:p.subject,proof:'transformation',action:{...plan.action,cost:10}}):bad;}
 const key=p.network??p.subject,n=s.covenantNetworks?.[key],x=n?.state,j=n?.pacts.find(j=>pact(s,j).spirit===a);if(!n||!known(s,a,n.fact))return bad;
 if(k==='leave-network')return j&&own(x?.joined,j)?certain({networkId:key,leave:j}):bad;
 if(k==='revoke-network')return j&&own(x?.permissions,j)?certain({networkId:key,revoke:j}):bad;
 if(k==='join-network'){if(!j||own(x?.joined,j)||rank(s,n.owner)<10||!current(s,j,end)||busy(s,a,key)||!local(s,a,n.owner)||t.location!==n.location)return bad;return spend(8,2,{networkId:key,join:j,action:{...plan.action,cost:4}});}
 if(k==='form-network'){if(a!==n.owner||r!==10||!gate(11)||x?.formed||t.location!==n.location||!n.pacts.every(j=>current(s,j,end)&&own(x?.joined,j)&&local(s,a,pact(s,j).spirit)))return bad;return spend(24,8,{networkId:key,form:true,proof:'network',action:{...plan.action,cost:12}});}
 if(k==='authorize-network'){const target=networkTarget(s,p.target,key);if(!j||!active(s,n,end)||!target||target.context.uses!==1||target.context.actorId!==n.owner||(!remoteCovenantNetwork(s,n.owner)&&(!local(s,a,n.owner)||t.location!==n.location))||s.actors[n.owner].location!==n.location||x.permissions[j]?.until>s.time||s.time>MAX-plan.action.seconds-120)return bad;
 const until=Math.min(...n.pacts.map(j=>pact(s,j).state.until),end+120);if(until<end+target.context.seconds)return bad;return spend(6,2,{networkId:key,permit:{j,target:p.target,until,source:t.location},action:{...plan.action,cost:3}});}
 if(k==='channel-harmony'&&p.mode==='network'){if(a!==n.owner||!gate(12)||typeof q.targetId!=='string'||s.targets[q.targetId]!==t||t.context.uses!==1||t.location!==n.location||!active(s,n,end)||x.uses===MAX||!n.pacts.every(j=>{const z=x.permissions[j];return z?.target===q.targetId&&z.until>=end&&z.source===s.actors[pact(s,j).spirit].location&&(remoteCovenantNetwork(s,a)||local(s,a,pact(s,j).spirit));}))return bad;
 const interference=Object.entries(s.covenantNetworks??{}).filter(([k,z])=>k!==key&&z.location===n.location&&active(s,z,end)&&s.actors[z.owner].location===n.location&&members(s,z).every(b=>s.actors[b].location===n.location)).length;
 return spend(28,9,{networkId:key,networkUse:true,proof:r===11?'integration':null,modifier:plan.modifier+12,action:{...plan.action,dc:plan.action.dc+2*Math.min(6,interference)}});}
 return bad;
}
export function consumeAdvancedPermission(s,p){if(p.networkUse)s.covenantNetworks[p.networkId].state.permissions={};}
export function applyAdvancedCovenant(s,a,m,p){if(p.aspect)m.aspect={...p.aspect};if(p.transformation)m.transformation=p.transformation;
 if(!p.networkId)return;const n=s.covenantNetworks[p.networkId],x=n.state??={joined:{},formed:false,uses:0,permissions:{}};
 if(p.join)x.joined[p.join]=true;
 if(p.leave){delete x.joined[p.leave];delete x.permissions[p.leave];}
 if(p.revoke)delete x.permissions[p.revoke];
 if(p.form){x.formed=true;m.network=p.networkId;}
 if(p.permit){const {j,...z}=p.permit;x.permissions[j]=z;}
 if(p.networkUse){x.uses++;if(p.proof)m.integration=p.networkId;}
}
export function advancedCovenantView(s,a,l,m){return l.maxGrade>=12?{...(m.aspect?{spiritualAspect:{...m.aspect}}:{}),...(m.transformation?{integratedAspect:pact(s,m.transformation).spirit}:{}),networks:Object.entries(s.covenantNetworks??{}).filter(([,n])=>(n.owner===a||members(s,n).includes(a))&&known(s,a,n.fact)).map(([id,n])=>({id,owner:n.owner,pacts:[...n.pacts],active:active(s,n,s.time),...(n.state?{state:structuredClone(n.state)}:{})}))}:{};}
