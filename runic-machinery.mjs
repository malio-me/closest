import {patternPracticeRequired} from './runic-refinement.mjs';
// Deterministic, bounded mechanical operations on committed shared-clock advances.
import {prepareRecipeBatch,applyRecipeBatch} from './goods.mjs';
import {hasCredential} from './professions.mjs';
import {productionWear} from './runic-masterworks.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const only=(o,ks)=>o!==null&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
const MAX=Number.MAX_SAFE_INTEGER;
const live=(s,a)=>!!s.actors[a]?.living&&s.actors[a].living.health.hp>0&&!s.lifecycles?.[a]?.death;
const definition=(s,k)=>{const site=s.runicSites?.[k],p=site&&s.runicPatterns?.[site.pattern],l=p&&s.runicLaws?.[p.law];return site&&!site.portable&&p?.core&&l?.machinery===true?{site,p,l,key:k}:null;};
const facility=(s,k)=>{const z=definition(s,k),v=s.runicArtifacts?.[k],m=s.runic?.[v?.creator];return z&&v?.proven&&v.apex?.construct&&v.production&&v.enterprise?.accepted===true&&m?.law===z.p.law&&m.order>=13?{...z,v,m,org:v.enterprise.organisation}:null;};
const role=(s,z,a)=>{const o=s.organisations?.[z.org],id=o?.members?.[a]?.role,r=o?.roles?.[id];return live(s,a)&&r&&(!r.credential||hasCredential(s.actors[a],r.credential))?{id,r}:null;};
const manager=(s,z,a)=>role(s,z,a)?.r.permissions.includes('treasury')===true;
const qualified=(s,z,a)=>{const m=s.runic?.[a];return m?.law===z.p.law&&m.order>=13&&m.patterns[z.site.pattern]===patternPracticeRequired(z.l,z.p);};
const roots=(z)=>z.p.glyphs.filter(k=>z.l.glyphs[k].kind==='root').map(k=>z.l.glyphs[k].application);
const capable=(s,z,mode,units)=>mode==='produce'?int(units,1,z.v.production.maxBatch)&&!!s.goods?.recipes[z.v.production.recipe]&&!s.goods.recipes[z.v.production.recipe].credential:mode==='maintain'&&units===1&&roots(z).some(x=>['restore','reinforce','align'].includes(x));
const outcomes=['produced','maintained','idle','integrity','energy','materials-or-tools','overflow','recipe-unavailable'];
export function withRunicMachinery(l){if(l.maxOrder!==16||l.infrastructure!==true||own(l,'machinery'))throw Error('invalid Runic machinery builder');return {...structuredClone(l),machinery:true};}
export const machineryKinds=['program-machinery','halt-machinery'];
export function validateMachineryTarget(s,l,t){const p=t.runic,z=definition(s,p.subject),base=['law','kind','seconds','dc','subject'];
 if(!z||z.l!==l||z.site.location!==t.location||p.seconds<2)throw Error('invalid machinery target');
 const ok=p.kind==='halt-machinery'?only(p,base):p.kind==='program-machinery'&&only(p,[...base,'application','amount','interval'])&&['produce','maintain'].includes(p.application)&&int(p.amount,1,p.application==='produce'?4:1)&&int(p.interval,10,3600)&&p.interval>=2*p.amount&&(p.application!=='maintain'||roots(z).some(x=>['restore','reinforce','align'].includes(x)));
 if(!ok)throw Error('invalid machinery target');}
export function validMachineryArtifact(s,l,k,v){if(!own(v,'machinery'))return true;const z=facility(s,k),d=v.machinery;
 return !!z&&z.l===l&&only(d,['mode','units','interval','nextAt','lastAt','last','completed'])&&capable(s,z,d.mode,d.units)&&int(d.interval,10,3600)&&d.interval>=2*d.units&&int(d.nextAt,1,MAX)&&d.nextAt-s.time<=d.interval&&int(d.completed,0,MAX)&&(!own(d,'lastAt')&&!own(d,'last')&&d.completed===0||int(d.lastAt,0,s.time)&&outcomes.includes(d.last)&&d.nextAt>=d.lastAt);}
export function prepareMachinery(s,q,t,l){const a=q.actorId,p=t.runic,z=facility(s,p.subject),bad={reason:'machinery-access'};
 if(!z||z.l!==l||!live(s,a)||s.actors[a].location!==t.location||z.site.location!==t.location||!manager(s,z,a))return bad;
 const plan={p,consume:[],modifier:0,action:{cost:0,seconds:p.seconds,dc:0}};
 if(p.kind==='halt-machinery')return z.v.machinery?plan:bad;
 if(p.kind!=='program-machinery'||z.v.machinery||!qualified(s,z,a)||!capable(s,z,p.application,p.amount)||!z.v.integrity||s.time>MAX-p.seconds-p.interval)return bad;
 if(z.v.charge<4||z.v.integrity<2||l.cores[z.p.core].throughput<4)return {reason:'machinery-energy'};
 return {...plan,charge:4,wear:1,action:{...plan.action,cost:8,dc:Math.max(12,p.dc)}};
}
export function applyMachinery(s,q,plan,success){const p=plan.p,v=s.runicArtifacts[p.subject],result={kind:p.kind,success,site:p.subject,order:s.runic?.[q.actorId]?.order??0,consumed:[]};
 if(p.kind==='halt-machinery'){if(success)delete v.machinery;return result;}
 v.charge-=plan.charge;v.integrity-=plan.wear;
 if(success)v.machinery={mode:p.application,units:p.amount,interval:p.interval,nextAt:s.time+p.interval,completed:0};
 return {...result,chargeDelta:-plan.charge,integrityDelta:-plan.wear,...(v.machinery?{machinery:{...v.machinery}}:{})};}
function cycle(s,z,metrics){const v=z.v,d=v.machinery,base={site:z.key,mode:d.mode,at:s.time};
 if(!v.integrity)return {...base,outcome:'integrity'};
 if(d.mode==='maintain'){
  const max=z.l.materials[z.p.material].durability,restore=Math.min(3,max-v.integrity);
  if(!restore)return {...base,outcome:'idle'};
  if(v.charge<4||z.l.cores[z.p.core].throughput<4)return {...base,outcome:'energy'};
  const stock=s.goods?.stocks[z.key],item=z.p.material;
  if(!(stock?.[item]>=1))return {...base,outcome:'materials-or-tools'};
  if(--stock[item]===0)delete stock[item];v.charge-=4;v.integrity+=restore;
  return {...base,outcome:'maintained',chargeDelta:-4,integrityDelta:restore,items:{[item]:-1}};
 }
 if(!capable(s,z,d.mode,d.units))return {...base,outcome:'recipe-unavailable'};
 const m=metrics(z.l,z.p),charge=m.mu*d.units,wear=productionWear(s,z.l,v,m)*d.units;
 if(v.integrity<wear)return {...base,outcome:'integrity'};
 if(v.charge<charge||m.mu>z.l.cores[z.p.core].throughput)return {...base,outcome:'energy'};
 // Credentialed recipes are excluded above: a machine cannot impersonate a professional.
 const batch=prepareRecipeBatch(s,v.creator,v.production.recipe,d.units,z.key);
 if(batch.reason)return {...base,outcome:['materials-or-tools','overflow'].includes(batch.reason)?batch.reason:'recipe-unavailable'};
 v.charge-=charge;v.integrity-=wear;
 const items=applyRecipeBatch(s,v.creator,batch,true,z.key);
 return {...base,outcome:'produced',recipe:v.production.recipe,units:d.units,chargeDelta:-charge,integrityDelta:-wear,items};
}
// At most one cycle per machine per actual time-advancing transaction. No missed-cycle catch-up.
// Each machine is processed in stable site order. No RNG, actors, wages or clock mutations.
export function advanceMachinery(s,priorTime,metrics,observer){if(!(s.time>priorTime))return [];
 const visible=[];
 for(const k of Object.keys(s.runicArtifacts??{}).sort()){
  const z=facility(s,k),d=z?.v.machinery;if(!d||d.nextAt>s.time)continue;
  const event=cycle(s,z,metrics);d.lastAt=s.time;d.last=event.outcome;d.nextAt=Math.min(MAX,s.time+d.interval);
  if(event.outcome==='produced'||event.outcome==='maintained')d.completed=Math.min(MAX,d.completed+1);
  if(z.v.owner===observer||role(s,z,observer))visible.push(event);
 }
 return visible;
}
export function machineryView(s,a){const machines=Object.keys(s.runicArtifacts??{}).sort().map(k=>facility(s,k)).filter(z=>z?.v.machinery&&(z.v.owner===a||role(s,z,a))).map(z=>({site:z.key,location:z.site.location,organisation:z.org,...z.v.machinery,charge:z.v.charge,integrity:z.v.integrity}));return machines.length?{runicMachinery:machines}:{};}
