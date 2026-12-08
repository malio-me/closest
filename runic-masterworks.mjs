import {patternPracticeRequired} from './runic-refinement.mjs';
// Distinct, earned Supreme masterworks. All resources belong to existing actors and artifacts.
import {evolvedGift} from './runic-evolution.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const only=(o,ks)=>o!==null&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
const MAX=Number.MAX_SAFE_INTEGER;
const live=(s,a)=>!!s.actors[a]?.living&&s.actors[a].living.health.hp>0&&!s.lifecycles?.[a]?.death;
const giftFor={'synthesise-masterwork':'codex','transmute-substrate':'material','retrofit-construct':'construct'};
export function withRunicMasterworks(l){if(l.maxOrder!==16||l.supremeDomains!==true||!l.identity?.foundry||own(l,'masterworks'))throw Error('invalid Runic masterworks builder');return {...structuredClone(l),masterworks:true};}
export const masterworkKinds=Object.keys(giftFor);
const pattern=(s,k,law)=>own(s.runicPatterns,k)&&s.runicPatterns[k].law===law?s.runicPatterns[k]:null;
const definition=(s,k,law,loc)=>{const site=s.runicSites?.[k],p=site&&pattern(s,site.pattern,law);return site&&!site.portable&&site.location===loc&&p?.core?{site,p,key:k}:null;};
const local=(s,a,k,law,loc)=>{const d=definition(s,k,law,loc),v=s.runicArtifacts?.[k];return d&&v?.owner===a&&v.creator===a&&v.proven?{...d,v}:null;};
const mastered=(m,l,z)=>m.patterns[z.site.pattern]===patternPracticeRequired(l,z.p);
const available=(z,l,charge,wear)=>z&&z.v.integrity>=wear&&z.v.charge>=charge&&l.cores[z.p.core].throughput>=charge;
const foundry=(s,a,m,loc,seconds)=>{const f=m.foundry,z=f&&local(s,a,f.site,m.law,loc);return z&&z.v.apex?.construct&&f.until>s.time&&seconds<=f.until-s.time?z:null;};
const count=(s,a,k)=>s.goods?.stocks[a]?.[k]??0;
const enough=(s,a,items)=>items.every(k=>count(s,a,k)>=items.filter(x=>x===k).length);
const has=(l,g)=>Object.values(l.identity?.traits??{}).some(t=>t.gift===g&&t.architecture);
export function validateMasterworkTarget(s,l,t){const p=t.runic,k=p.kind,base=['law','kind','seconds','dc','subject'],site=k=>definition(s,k,p.law,t.location);let ok=false;
 if(l.masterworks!==true||!has(l,giftFor[k]))throw Error('invalid masterwork law');
 if(k==='synthesise-masterwork'){const dst=pattern(s,p.subject,p.law);ok=only(p,[...base,'nodes'])&&!!dst?.core&&Array.isArray(p.nodes)&&p.nodes.length===2&&new Set(p.nodes).size===2&&p.nodes.every(x=>!!site(x))&&p.seconds>=4;}
 if(k==='transmute-substrate')ok=only(p,[...base,'other','amount'])&&!!site(p.subject)&&own(l.materials,p.other)&&p.other!==site(p.subject).p.material&&int(p.amount,1,4)&&p.seconds>=2*p.amount;
 if(k==='retrofit-construct')ok=only(p,base)&&!!site(p.subject)&&p.seconds>=4;
 if(!ok)throw Error('invalid masterwork target');
}
export function validMasterworkArtifact(s,l,k,v){if(!own(v,'masterwork'))return true;const site=s.runicSites[k],p=s.runicPatterns[site.pattern],m=s.runic?.[v.creator],d=v.masterwork;
 if(!l.masterworks||!only(d,['foundry'])||!m||m.order<13||site.portable||!p.core||!v.proven||!v.apex?.construct||v.owner!==v.creator||!evolvedGift(s,v.creator,l,'construct')||d.foundry===k)return false;
 const z=local(s,v.creator,d.foundry,p.law,site.location);return !!z&&z.v.apex?.construct===true&&mastered(m,l,z)&&mastered(m,l,{site});
}
export function productionWear(s,l,v,metric){return l.masterworks===true&&own(v,'masterwork')?Math.max(1,Math.ceil(metric.wear/2)):metric.wear;}
export function prepareMasterwork(s,q,t,l,metrics,eligible){
 const a=q.actorId,p=t.runic,k=p.kind,m=s.runic?.[a],bad={reason:'masterwork-capability'},loc=t.location;
 if(!l.masterworks||!live(s,a)||s.actors[a].location!==loc||m?.law!==p.law||!evolvedGift(s,a,l,giftFor[k]))return bad;
 const plan={p,consume:[],modifier:0,action:{cost:0,seconds:p.seconds,dc:p.dc}};
 if(k==='synthesise-masterwork'){
  const dst=pattern(s,p.subject,p.law),zs=p.nodes.map(id=>local(s,a,id,p.law,loc));
  if(m.order<9||!dst||own(m.patterns,p.subject)||!eligible(s,a,l,m,dst)||metrics(l,dst).roots<3||zs.some(z=>!z||!mastered(m,l,z)||z.site.pattern===p.subject)||zs[0].site.pattern===zs[1].site.pattern)return bad;
  const [x,y]=zs.map(z=>z.p.glyphs);if(!dst.glyphs.every(k=>x.includes(k)||y.includes(k))||!dst.glyphs.some(k=>x.includes(k)&&!y.includes(k))||!dst.glyphs.some(k=>y.includes(k)&&!x.includes(k)))return bad;
  if(zs.some(z=>!available(z,l,2,1)))return {reason:'masterwork-energy'};
  return {...plan,cores:zs.map(z=>({site:z.key,charge:2,wear:1})),practice:patternPracticeRequired(l,dst)-1,action:{...plan.action,cost:metrics(l,dst).mu+6,dc:Math.max(p.dc,14)}};
 }
 const z=foundry(s,a,m,loc,p.seconds);if(!z||!mastered(m,l,z))return bad;
 if(k==='transmute-substrate'){
  const src=z.p.material,dst=p.other,n=p.amount,from=l.materials[src],to=l.materials[dst];
  if(m.order<13||z.key!==p.subject||!z.p.adapted||!to||src===dst||to.tolerance>2*from.tolerance||to.durability>2*from.durability)return bad;
  if(count(s,a,src)<2*n)return {reason:'materials-or-tools'};
  if(count(s,a,dst)>MAX-n)return {reason:'stock-overflow'};
  if(!available(z,l,4*n,n))return {reason:'masterwork-energy'};
  return {...plan,consume:Array(2*n).fill(src),output:{item:dst,count:n},cores:[{site:z.key,charge:4*n,wear:n}],action:{...plan.action,cost:6*n,dc:Math.max(p.dc,14)}};
 }
 if(k==='retrofit-construct'){
  const d=local(s,a,p.subject,p.law,loc);
  if(m.order<13||!d||d.key===z.key||!d.v.apex?.construct||!d.v.production||d.v.masterwork||!mastered(m,l,d))return bad;
  const items=[d.p.material,d.p.material,d.p.core];if(!enough(s,a,items))return {reason:'materials-or-tools'};
  if(!available(z,l,6,1)||!available(d,l,4,1))return {reason:'masterwork-energy'};
  return {...plan,consume:items,cores:[{site:z.key,charge:6,wear:1},{site:d.key,charge:4,wear:1}],foundry:z.key,action:{...plan.action,cost:12,dc:Math.max(p.dc,16)}};
 }
 return bad;
}
export function applyMasterwork(s,q,plan,success){const a=q.actorId,p=plan.p,k=p.kind,m=s.runic[a],stock=s.goods?.stocks[a];
 for(const item of plan.consume){if(--stock[item]===0)delete stock[item];}
 for(const c of plan.cores){const v=s.runicArtifacts[c.site];v.charge-=c.charge;v.integrity-=c.wear;}
 const result={kind:k,success,order:m.order,consumed:[...plan.consume],cores:plan.cores.map(c=>({site:c.site,chargeDelta:-c.charge,integrityDelta:-c.wear}))};
 if(success){if(k==='synthesise-masterwork'){m.patterns[p.subject]=plan.practice;result.pattern=p.subject;result.practice=plan.practice;}
 else if(k==='transmute-substrate'){const {item,count}=plan.output;stock[item]=(stock[item]??0)+count;result.output={item,count};}
 else {s.runicArtifacts[p.subject].masterwork={foundry:plan.foundry};result.site=p.subject;result.masterwork='construct';}}
 return result;
}
export function masterworkView(s,a,l){if(!l.masterworks)return {};return {masterworkCapabilities:masterworkKinds.filter(k=>evolvedGift(s,a,l,giftFor[k])),masterworkInstallations:Object.entries(s.runicArtifacts??{}).filter(([k,v])=>v.creator===a&&v.masterwork).map(([site,v])=>({site,...v.masterwork}))};}
