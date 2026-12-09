import {refinedStore,firmamentOpeningInvestment} from './godhood-refinement.mjs';
import {divineOpeningCost,divineContinuityCapacity,divineRecovery,innateDivineContinuity,innateJurisdictionSight} from './godhood-identity.mjs';
import {godhoodAscension} from './godhood-refinement.mjs';
// Reconstructed conventional Firmament completion and ranks XIII–XVI.
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b,MAX=Number.MAX_SAFE_INTEGER;
const mFor=(s,a)=>s.divineFirmaments?.[a],rank=m=>m?.proofs.length??0,domain=(s,k)=>s.divineDomains?.[k],source=(s,k)=>s.divineEssenceSources?.[k],live=(s,a)=>!!s.actors[a]?.living&&s.actors[a].living.health.hp>0&&!s.lifecycles?.[a]?.death,known=(s,a,k)=>s.actors[a]?.knowledge.includes(k),local=(s,a,k)=>live(s,a)&&s.actors[a].location===domain(s,k)?.location;
const holds=(m,k)=>!!m&&[m.domain,m.satellite].includes(k)&&!!k;
const groups=[['facet',9,24,'axis-integration',2],['channel',14,144,'facet',1],['node',14,288,'channel',1],['interface',10,432,'node',2],['anchor',8,216,'interface',3],['legacy',5,36,'anchor',3],['essence',8,24,'legacy',4]];
export const apexGroups=groups.map(g=>g[0]);
const edge=(g,r)=>g[1]+Math.floor((g[2]-g[1])*(r-11)/4);
export const apexPositions=(()=>{const p={};for(let r=12;r<=15;r++)for(const [i,g] of groups.entries()){const [name,start,,parent,weight]=g;for(let j=edge(g,r-1)+1;j<=edge(g,r);j++){const deps=[name+'-'+(j-1),i===0?parent:parent+'-'+edge(groups[i-1],r)];p[name+'-'+j]=[r,1000000*4**(r-12)*weight,deps];}}p.sovereignty=[15,1000000000,groups.map(g=>g[0]+'-'+g[2])];return p;})();
const ready=(m,r)=>{const open=new Set(m.open);return Object.entries(apexPositions).every(([k,v])=>v[0]>r||open.has(k));};
// An anchored and manifested divine origin can bind its own finite reserve
// before the conventional apex constellation is complete.
const nativeContinuity=(s,a,m)=>rank(m)>=7&&innateDivineContinuity(s,a,m);
export function withApexGodhood(l){if(l.maxRank!==12||own(l,'apex'))throw Error('invalid Godhood apex builder');return {...structuredClone(l),name:'Divine Firmament complete candidate',maxRank:16,sourceDrawMax:10000000000,apex:{continuityCapacity:1000000000,recoveryCost:10000000,recoveryHP:40,accordSeconds:300,batchMax:64}};}
export function validApexLaw(l){return l.maxRank!==16?!own(l,'apex'):only(l.apex,['continuityCapacity','recoveryCost','recoveryHP','accordSeconds','batchMax'])&&int(l.apex.continuityCapacity,10000000,100000000000)&&int(l.apex.recoveryCost,1,l.apex.continuityCapacity)&&int(l.apex.recoveryHP,1,1000)&&int(l.apex.accordSeconds,10,3600)&&int(l.apex.batchMax,1,64);}
export function divineMethodProven(s,a,id){
 const actor=s.actors[a],proof='fact-'+id+'-proven',method=s.targets[id+'-prove'],shaping=method?.godhoodUse?.shaping;
 return Number.isSafeInteger(shaping)&&method.context?.actorId===a&&!!actor?.knowledge.includes('fact-'+id)&&actor.knowledge.includes(proof)&&Object.entries(s.targets).some(([k,t])=>k.startsWith(id+'-')&&t.context?.actorId===a&&t.progress>0&&t.context.uses===0&&t.context.successFacts.includes(proof)&&t.godhoodUse?.law===method.godhoodUse.law&&t.godhoodUse.domain===method.godhoodUse.domain&&t.godhoodUse.mode==='anchor'&&t.godhoodUse.shaping===shaping);
}
export const apexKinds=['open-constellation','bind-continuity','deposit-continuity','restore-continuity','restore-essence-source','offer-accord','accept-accord','decline-accord','revoke-accord','deliver-accord','integrate-sovereignty'];
const sourceAt=(s,m,k,site)=>holds(m,site)&&source(s,k)?.law===m.law&&source(s,k).location===domain(s,site)?.location;
const compatible=(s,m,x,from,to)=>holds(m,from)&&holds(x,to)&&m!==x&&m.law===x.law&&rank(x)>=3&&domain(s,from)?.concept===domain(s,to)?.concept&&domain(s,from).location!==domain(s,to).location;
const accordActive=(s,c,n=0)=>!!c&&['offered','accepted'].includes(c.status)&&c.until>s.time&&c.until-s.time>=n;
const proofTarget=(s,id,k)=>s.targets[id]?.godhood?.kind===k?s.targets[id].godhood:null;
export function validApexActor(s,a,m,l){const r=rank(m),z=m.continuity,c=m.accord;if(!l.apex)return !['continuity','primordial','accord','reciprocity','sovereigntyProof'].some(k=>own(m,k));
 if(own(m,'continuity')?(!only(z,['balance','restored'])||!(r>=12&&ready(m,12)||nativeContinuity(s,a,m))||!int(z.balance,0,refinedStore(s,a,l,m,'continuity',divineContinuityCapacity(m,l.apex.continuityCapacity,s,a)))||z.restored!==(r>=13)):r>=13)return false;
 const p=m.primordial,t=proofTarget(s,p?.mission,'restore-essence-source');if(r>=14?(!only(p,['mission','source'])||t?.source!==p.source||!sourceAt(s,m,p.source,t.subject)):own(m,'primordial'))return false;
 if(own(m,'accord')&&(!only(c,['recipient','from','to','amount','status','until'])||r<14||!ready(m,14)||!compatible(s,m,mFor(s,c.recipient),c.from,c.to)||!int(c.amount,1,1000000000)||!['offered','accepted','declined','revoked','spent'].includes(c.status)||!int(c.until,1,MAX)||c.until-s.time>l.apex.accordSeconds))return false;
 const v=m.reciprocity,u=proofTarget(s,v?.mission,'deliver-accord');if(r>=15?(!only(v,['mission','recipient'])||u?.recipient!==v.recipient||!compatible(s,m,mFor(s,v.recipient),u.subject,u.destination)):own(m,'reciprocity'))return false;
 const f=m.sovereigntyProof,w=proofTarget(s,f?.mission,'integrate-sovereignty');if(r>=16?(!only(f,['mission'])||!w||!sourceAt(s,m,w.primary,m.domain)||!sourceAt(s,m,w.satellite,m.satellite)||!holds(m,w.subject)||!m.open.includes('sovereignty')):own(m,'sovereigntyProof'))return false;return true;}
export function validApexTarget(s,l,t,p,fields){if(!l.apex)return false;
 if(p.kind==='open-constellation')return fields(['subject','amount'])&&apexGroups.includes(p.subject)&&int(p.amount,1,l.apex.batchMax);
 const d=domain(s,p.subject);if(d?.law!==p.law||d.location!==t.location)return false;
 if(p.kind==='restore-continuity'&&own(p,'amount'))return fields(['subject','amount'])&&int(p.amount,2,64)&&p.seconds>=12;
 if(p.kind==='deposit-continuity')return fields(['subject','amount'])&&int(p.amount,1,(l.identity?3:1)*l.apex.continuityCapacity);
 if(p.kind==='restore-essence-source')return (own(p,'method')?fields(['subject','source','amount','method'])&&typeof p.method==='string'&&/^original-divine-[a-f0-9]{32}$/.test(p.method)&&s.targets[p.method+'-prove']?.godhoodUse?.mode==='anchor':fields(['subject','source','amount']))&&source(s,p.source)?.law===p.law&&source(s,p.source).location===t.location&&int(p.amount,1,1000000000);
 if(['offer-accord','deliver-accord'].includes(p.kind))return fields(['subject','recipient','destination','amount'])&&mFor(s,p.recipient)?.law===p.law&&domain(s,p.destination)?.law===p.law&&int(p.amount,1,1000000000);
 if(['accept-accord','decline-accord'].includes(p.kind))return fields(['subject','source'])&&mFor(s,p.source)?.law===p.law;
 if(p.kind==='integrate-sovereignty')return fields(['subject','primary','satellite','amount'])&&p.primary!==p.satellite&&source(s,p.primary)?.law===p.law&&source(s,p.satellite)?.law===p.law&&int(p.amount,1,1000000000);
 return fields(['subject']);}
export function prepareApex(s,q,t,m,l,plan,pay,certain,capacity){const a=q.actorId,p=plan.p,k=plan.kind,r=rank(m),n=plan.action.seconds,bad={reason:'divine-capability'};
 if(k==='open-constellation'){if(!l?.apex||r<12||r>15||m.law!==p.law||!holds(m,m.domain)||![m.domain,m.satellite].some(key=>domain(s,key)?.location===t.location&&known(s,a,domain(s,key).fact)))return bad;const open=new Set(m.open),positions=[];let cost=0;for(const [key,v] of Object.entries(apexPositions))if(key.startsWith(p.subject+'-')&&v[0]===r&&!open.has(key)){if(!v[2].every(x=>open.has(x)))return bad;positions.push(key);open.add(key);cost+=v[1];if(positions.length===p.amount)break;}return positions.length===p.amount?pay(divineOpeningCost(s,a,m,firmamentOpeningInvestment(l,r,cost)),{positions}):bad;}
 const d=domain(s,p.subject);if(!d||!local(s,a,p.subject)||!known(s,a,d.fact))return bad;
 if(['accept-accord','decline-accord'].includes(k)){const x=mFor(s,p.source),c=x?.accord;if(!compatible(s,x,m,c?.from,p.subject)||c?.recipient!==a||c.to!==p.subject||!live(s,p.source)||!accordActive(s,c,n))return bad;if(k==='accept-accord'&&(c.status!=='offered'||m.deu>capacity(a,m)-c.amount))return bad;return certain({source:p.source});}
 if(!m||!l?.apex||m.law!==p.law||!holds(m,p.subject))return bad;const z=m.continuity,c=m.accord;
 if(k==='bind-continuity')return !z&&(r===12&&ready(m,12)||nativeContinuity(s,a,m))?pay(20000000):bad;
 if(k==='deposit-continuity')return z&&p.amount<=refinedStore(s,a,l,m,'continuity',divineContinuityCapacity(m,l.apex.continuityCapacity,s,a))-z.balance?pay(p.amount,{action:{...plan.action,dc:0}}):bad;
 if(k==='restore-continuity'){const h=s.actors[a].living.health,units=p.amount??1;if(own(p,'amount')&&(s.embodiedAscension!==true||r<13||!z?.restored||units>4*(r-12)))return bad;const per=divineRecovery(m,l.apex.recoveryHP,s,a)*godhoodAscension(s,l,m),heal=Math.min(per*units,h.maxHp-h.hp),reserveSpent=l.apex.recoveryCost*units;return z&&heal>0&&z.balance>=reserveSpent&&(!own(p,'amount')||Math.ceil(heal/per)===units)?{...plan,heal,reserveSpent}:bad;}
 if(k==='restore-essence-source'){const x=source(s,p.source);
  if(own(p,'method')){const method=s.targets[p.method+'-prove']?.godhoodUse,limit=1000*(method?.shaping??0)*(innateJurisdictionSight(s,a,m)?3:1);
   if(s.embodiedAscension!==true||r<4||m.domain!==p.subject||m.anchor?.domain!==p.subject||m.anchor.location!==t.location||!method||method.law!==m.law||method.domain!==p.subject||!divineMethodProven(s,a,p.method)||!sourceAt(s,m,p.source,p.subject)||!known(s,a,x.fact)||p.amount>limit||p.amount>x.capacity-x.remaining||s.targets[q.targetId]!==t)return bad;
   return pay(p.amount+2000+1000*method.shaping,{mission:q.targetId});
  }
  return r>=13&&ready(m,13)&&sourceAt(s,m,p.source,p.subject)&&known(s,a,x.fact)&&p.amount<=x.capacity-x.remaining&&s.targets[q.targetId]===t?pay(p.amount,{mission:q.targetId}):bad;}
 if(k==='offer-accord'||k==='deliver-accord'){const x=mFor(s,p.recipient);if(r<14||!ready(m,14)||!compatible(s,m,x,p.subject,p.destination)||!local(s,p.recipient,p.destination)||!known(s,a,domain(s,p.destination).fact)||!known(s,p.recipient,domain(s,p.destination).fact)||x.deu>capacity(p.recipient,x)-p.amount)return bad;if(k==='offer-accord')return !accordActive(s,c)&&m.deu>=p.amount+1000000&&s.time<=MAX-n-l.apex.accordSeconds?pay(1000000):bad;return c?.status==='accepted'&&c.recipient===p.recipient&&c.from===p.subject&&c.to===p.destination&&c.amount===p.amount&&accordActive(s,c,n)&&s.targets[q.targetId]===t?pay(p.amount,{mission:q.targetId}):bad;}
 if(k==='revoke-accord')return c?.from===p.subject&&accordActive(s,c,n)?certain({}):bad;
 if(k==='integrate-sovereignty'){const x=source(s,p.primary),y=source(s,p.satellite);return r>=15&&ready(m,15)&&m.open.includes('sovereignty')&&sourceAt(s,m,p.primary,m.domain)&&sourceAt(s,m,p.satellite,m.satellite)&&known(s,a,x.fact)&&known(s,a,y.fact)&&p.amount<=x.capacity-x.remaining&&p.amount<=y.capacity-y.remaining&&m.reservoir.balance>=100000&&m.network.balance>=1000000&&s.targets[q.targetId]===t?pay(2*p.amount+50000000,{mission:q.targetId}):bad;}
 return bad;}
export function applyApex(s,q,m,l,plan,success,earn){const {kind:k,p}=plan;if(k==='restore-continuity')m.continuity.balance-=plan.reserveSpent;if(k==='deliver-accord')m.accord.status='spent';if(k==='integrate-sovereignty'){m.reservoir.balance-=100000;m.network.balance-=1000000;}
 if(!success)return k==='restore-continuity'?{reserveSpent:plan.reserveSpent}:k==='integrate-sovereignty'?{primaryReserveSpent:100000,networkReserveSpent:1000000}:{};
 if(k==='open-constellation')m.open.push(...plan.positions);
 else if(k==='bind-continuity')m.continuity={balance:0,restored:false};
 else if(k==='deposit-continuity')m.continuity.balance+=p.amount;
 else if(k==='restore-continuity'){s.actors[q.actorId].living.health.hp+=plan.heal;if(rank(m)===12&&ready(m,12)){m.continuity.restored=true;earn(13);}}
 else if(k==='restore-essence-source'){source(s,p.source).remaining+=p.amount;if(rank(m)===13&&!own(p,'method')){m.primordial={mission:plan.mission,source:p.source};earn(14);}}
 else if(k==='offer-accord')m.accord={recipient:p.recipient,from:p.subject,to:p.destination,amount:p.amount,status:'offered',until:s.time+l.apex.accordSeconds};
 else if(k==='accept-accord'||k==='decline-accord')mFor(s,plan.source).accord.status=k==='accept-accord'?'accepted':'declined';
 else if(k==='revoke-accord')m.accord.status='revoked';
 else if(k==='deliver-accord'){mFor(s,p.recipient).deu+=p.amount;if(rank(m)===14){m.reciprocity={mission:plan.mission,recipient:p.recipient};earn(15);}}
 else if(k==='integrate-sovereignty'){source(s,p.primary).remaining+=p.amount;source(s,p.satellite).remaining+=p.amount;if(rank(m)===15){m.sovereigntyProof={mission:plan.mission};earn(16);}}
 return {...(k==='open-constellation'?{opened:plan.positions}:{}),...(k==='restore-continuity'?{hpRestored:plan.heal,reserveSpent:plan.reserveSpent}:{}),...(k==='deliver-accord'?{recipient:p.recipient,transferred:p.amount}:{}),...(k==='restore-essence-source'?{source:p.source,restored:p.amount,...(p.method?{method:p.method}:{})}:{}),...(k==='integrate-sovereignty'?{restored:2*p.amount,primaryReserveSpent:100000,networkReserveSpent:1000000}: {})};}
export function apexView(s,a,m){return Object.fromEntries(['continuity','primordial','accord','reciprocity','sovereigntyProof'].filter(k=>own(m,k)).map(k=>[k,structuredClone(m[k])]));}
export function incomingAccords(s,a){const incoming=Object.entries(s.divineFirmaments??{}).flatMap(([source,m])=>m.accord?.recipient===a&&accordActive(s,m.accord)&&live(s,source)?[{source,...m.accord}]:[]);return incoming.length?{divineAccords:incoming}:{};}
