import {dimensionalWardBonus} from './dimensional-identity.mjs';
import {prepareWorldWard,applyWorldWard} from './dimensional-apex.mjs';
import {prepareSanctuaryWard,applySanctuaryWard} from './dimensional-advanced.mjs';
import {innateDimensional,refinedBoundary,resolveRefinedBoundary} from './dimensional-refinement.mjs';
// DA-01 intermediate structures: anchored wards, shared-ledger pockets, directed spatial journeys.
import {prepareTravel} from './travel-law.mjs';
import {validRiftWindow,canCrossRift,riftStress} from './rift-window.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b;
const MAX=Number.MAX_SAFE_INTEGER;
const id=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(k)&&!['__proto__','constructor','prototype'].includes(k);
const anchor=(s,k,law)=>own(s.dimensionalAnchors,k)&&s.dimensionalAnchors[k].law===law?s.dimensionalAnchors[k]:null;
const known=(s,a,k,m)=>{const d=anchor(s,k,m.law);return d&&s.actors[a].knowledge.includes(d.fact)?d:null;};
const local=(s,a,k,m,loc)=>m.anchors.includes(k)&&known(s,a,k,m)?.location===loc;
const count=(l,m,g)=>m.open.filter(k=>l.positions[k].group===g).length;
const stock=(s,k)=>s.goods?.stocks[k];
const quantity=(s,k,item)=>stock(s,k)?.[item]??0;
const total=x=>Object.values(x??{}).reduce((n,v)=>n+v,0);
const pocketCapacity=(l,m)=>Math.min(64,8*count(l,m,'chamber'));
const pocket=(s,k,a,law)=>{const p=s.dimensionalPockets?.[k];return p?.owner===a&&p.law===law?p:null;};
const activeBoundary=(s,m,loc,seconds)=>m.boundary&&m.boundary.until>s.time&&seconds<=m.boundary.until-s.time&&anchor(s,m.boundary.anchor,m.law)?.location===loc&&m.anchors.includes(m.boundary.anchor);
export const intermediateKinds=['raise-boundary','release-boundary','form-pocket','store-pocket','retrieve-pocket','navigate','cross-rift'];
export function validateIntermediateRegistry(s){
 for(const k of ['dimensionalPockets','dimensionalRifts'])if(own(s,k)&&!rec(s[k]))throw Error('invalid dimensional intermediate registry');
 const owners=new Set();
 for(const [k,p] of Object.entries(s.dimensionalPockets??{})){
  const m=s.dimensional?.[p?.owner],l=m&&s.dimensionalLaws[m.law];
  if(!id(k)||!only(p,['owner','law'])||!m||m.law!==p.law||l.maxAttainment<10||owners.has(p.owner)||!own(s.world?.entities,k)||own(s.actors,k)||own(s.organisations,k)||own(s.runicSites,k)||own(s.economy?.balances,k)||!own(s.goods?.stocks,k)||(!m.pocket&&Object.keys(stock(s,k)).length))throw Error('invalid dimensional pocket');
  owners.add(p.owner);
 }
 for(const [k,r] of Object.entries(s.dimensionalRifts??{})){
  const x=anchor(s,r?.from,r?.law),y=anchor(s,r?.to,r?.law),f=s.world?.facts[r?.fact];
  if(!id(k)||!only(r,['law','from','to','fact','opensAt','closesAt','period','stability','requires','mana','severedAt'])||own(r,'severedAt')&&!int(r.severedAt,0,s.time)||!((s.dimensionalLaws?.[r.law]?.maxAttainment??0)>=10)||!x||!y||x.location===y.location||!own(s.world?.entities,k)||!f||f.entityId!==k||f.kind!=='fact'||!validRiftWindow(r)||!Array.isArray(r.requires)||!r.requires.every(id)||new Set(r.requires).size!==r.requires.length||!int(r.mana,0,1000))throw Error('invalid dimensional rift');
 }
}
// A native boundary constitution can stabilize a small anchored ward before
// conventional boundary attainment. Its ordinary advancement evidence is separate.
const congenitalBoundary=(s,a,l,m)=>m.proofs.length>=3&&innateDimensional(s,a,l,'absolute-boundary-body','boundary');
export function validIntermediateActor(s,a,l,m){
 const r=m.proofs.length;
 if(own(m,'boundary')){const b=m.boundary;if(l.maxAttainment<10||r<7&&!congenitalBoundary(s,a,l,m)||!only(b,['anchor','until','strength'])||!m.anchors.includes(b.anchor)||!anchor(s,b.anchor,m.law)||!int(b.until,1,MAX)||b.until-s.time>60||!int(b.strength,1,6))return false;}
 if(own(m,'pocket')){if(l.maxAttainment<10||r<8||!pocket(s,m.pocket,a,m.law)||!stock(s,m.pocket)||!Number.isSafeInteger(total(stock(s,m.pocket)))||total(stock(s,m.pocket))>pocketCapacity(l,m))return false;}
 if(r>=8&&!m.pocket)return false;
 return true;
}
function routeChain(s,p,loc){if(!Array.isArray(p.routes)||p.routes.length<2||p.routes.length>3||new Set(p.routes).size!==p.routes.length)return null;
 const x=anchor(s,p.subject,p.law),y=anchor(s,p.other,p.law);if(!x||!y||x.location!==loc||x.location===y.location)return null;
 let here=loc;const seen=new Set([here]),legs=[];
 for(const k of p.routes){const t=s.targets[k];if(!t||!only(t,['location','progress','travel','secret'])||t.location!==here||!t.travel||seen.has(t.travel.to))return null;legs.push(t);here=t.travel.to;seen.add(here);}
 return here===y.location?legs:null;
}
export function validateIntermediateTarget(s,l,t){const p=t.dimensional,k=p.kind,base=['law','kind','seconds','dc'],fields=xs=>only(p,[...base,...xs]);let ok=false;
 if(l.maxAttainment<10)throw Error('invalid intermediate dimensional law');
 if(['raise-boundary','release-boundary'].includes(k))ok=fields(['subject'])&&anchor(s,p.subject,p.law)?.location===t.location&&p.seconds>=2;
 else if(k==='form-pocket')ok=fields(['subject','anchor'])&&s.dimensionalPockets?.[p.subject]?.law===p.law&&anchor(s,p.anchor,p.law)?.location===t.location&&p.seconds>=4;
 else if(['store-pocket','retrieve-pocket'].includes(k))ok=fields(['subject','anchor','item','amount'])&&s.dimensionalPockets?.[p.subject]?.law===p.law&&anchor(s,p.anchor,p.law)?.location===t.location&&own(s.goods?.items,p.item)&&int(p.amount,1,8)&&p.seconds>=2;
 else if(k==='navigate')ok=fields(['subject','other','routes'])&&!!routeChain(s,p,t.location)&&p.seconds>=4*p.routes.length;
 else if(k==='cross-rift'){const r=s.dimensionalRifts?.[p.subject];ok=fields(['subject'])&&r?.law===p.law&&anchor(s,r.from,p.law)?.location===t.location&&p.seconds>=6;}
 if(!ok)throw Error('invalid intermediate dimensional action');
}
export function prepareIntermediate(s,q,t,l,m,plan,spend,ready,loadCapacity){const a=q.actorId,p=t.dimensional,k=p.kind,r=m.proofs.length,loc=t.location,bad={reason:'dimensional-capability'},gate=(n)=>r>=n-1&&(r>=n||ready(l,m,n)),load=n=>loadCapacity(l,m)>=n;
 if(l.maxAttainment<10)return bad;
 if(k==='raise-boundary'){
  const conventional=gate(7)&&load(5),natural=congenitalBoundary(s,a,l,m)&&load(4);
  if(!conventional&&!natural||!local(s,a,p.subject,m,loc)||m.boundary?.until>s.time||s.time>MAX-p.seconds-60)return bad;
  return spend(12,5,{proof:conventional&&r===6?'boundary':null,wear:2,boundary:{anchor:p.subject,until:s.time+p.seconds+60,strength:6}});
 }
 if(k==='release-boundary')return m.boundary?.anchor===p.subject&&local(s,a,p.subject,m,loc)?{...plan,action:{...plan.action,dc:0}}:bad;
 if(k==='form-pocket'){
  if(!gate(8)||m.pocket||!pocket(s,p.subject,a,m.law)||!stock(s,p.subject)||Object.keys(stock(s,p.subject)).length||!local(s,a,p.anchor,m,loc)||!activeBoundary(s,m,loc,p.seconds)||!load(6))return bad;
  return spend(14,6,{proof:'pocket',wear:2,pocket:p.subject});
 }
 if(['store-pocket','retrieve-pocket'].includes(k)){
  if(r<8||m.pocket!==p.subject||!pocket(s,p.subject,a,m.law)||!local(s,a,p.anchor,m,loc)||!stock(s,a)||!stock(s,p.subject))return bad;
  const store=k==='store-pocket',from=store?a:p.subject,to=store?p.subject:a;
  if(quantity(s,from,p.item)<p.amount||quantity(s,to,p.item)>MAX-p.amount||store&&total(stock(s,to))>pocketCapacity(l,m)-p.amount)return {reason:'stock'};
  return spend(2+Math.ceil(p.amount/2),2,{transfer:{from,to,item:p.item,amount:p.amount}});
 }
 if(k==='navigate'){
  if(!gate(9)||!local(s,a,p.subject,m,loc)||!m.anchors.includes(p.other)||!known(s,a,p.other,m)||!load(6))return bad;
  const legs=routeChain(s,p,loc);if(!legs)return bad;let mana=0;
  for(const leg of legs){const step=prepareTravel(s.actors[a],leg);if(step.reason)return step;mana+=step.action.cost;if(!Number.isSafeInteger(mana))return {reason:'overflow'};}
  return spend(6+3*legs.length,6,{proof:r===8?'navigation':null,wear:2,travel:{to:legs.at(-1).travel.to},action:{...plan.action,cost:mana}});
 }
 if(k==='cross-rift'){
  const d=s.dimensionalRifts?.[p.subject],from=d&&known(s,a,d.from,m),to=d&&known(s,a,d.to,m);
  if(!gate(10)||!d||d.law!==m.law||!from||!to||!local(s,a,d.from,m,loc)||!s.actors[a].knowledge.includes(d.fact)||!canCrossRift(d,s.time,p.seconds)||!load(8))return bad;
  const leg=prepareTravel(s.actors[a],{travel:{to:to.location,cost:d.mana,seconds:p.seconds,requires:d.requires,knowledge:d.fact}});if(leg.reason)return leg;
  const stress=riftStress(d,s.time,p.seconds);if(!load(8+stress))return bad;
  return spend(20,8+stress,{proof:r===9?'rift':null,wear:3,travel:{to:leg.to},rift:p.subject,action:{...plan.action,cost:leg.action.cost}});
 }
 return bad;
}
export function applyIntermediate(s,m,p){
 if(p.kind==='raise-boundary')m.boundary={...p.boundary};
 else if(p.kind==='release-boundary')delete m.boundary;
 else if(p.kind==='form-pocket')m.pocket=p.pocket;
 else if(p.transfer){const {from,to,item,amount}=p.transfer,x=stock(s,from),y=stock(s,to);x[item]-=amount;if(!x[item])delete x[item];y[item]=(y[item]??0)+amount;}
}
export function intermediateView(s,a,l,m){return {...(m.boundary?{boundary:{...m.boundary,active:!!activeBoundary(s,m,s.actors[a].location,0)&&m.integrity>0&&m.sru>=3&&m.strain+2<=l.strain}}:{}),...(m.pocket?{pocket:{id:m.pocket,capacity:pocketCapacity(l,m),used:total(stock(s,m.pocket)),items:{...stock(s,m.pocket)}}}:{})};}
// Personal anchored ward: only eligible damage, paid once, no injury removal.
export function prepareDimensionalWard(s,a,t,seconds){const world=prepareWorldWard(s,a,t,seconds);if(world)return world;const shelter=prepareSanctuaryWard(s,a,t,seconds);if(shelter)return shelter;const m=s.dimensional?.[a],l=m&&s.dimensionalLaws[m.law];
 if(!l||!m.boundary||!activeBoundary(s,m,t.location,seconds)||s.actors[a].location!==t.location||!s.actors[a].knowledge.includes(anchor(s,m.boundary.anchor,m.law).fact)||m.integrity<=0||m.sru<3||m.strain+2>l.strain)return null;
 return refinedBoundary(s,a,l,m,m.boundary.strength+dimensionalWardBonus(s,a));
}
export function applyDimensionalWard(s,a,p,physical,success,scene={}){if(p?.worldBoundary)return applyWorldWard(s,a,p,physical,success);if(p?.sanctuary)return p.beneficiary===a?applySanctuaryWard(s,p,physical,success):{plan:physical};if(!p||!physical)return {plan:physical};const k=success?'onSuccess':'onFailure',effect=physical[k];
 if(!effect||!['kinetic','environment','magical'].includes(effect.damageKind)||!effect.damage)return {plan:physical};
 const m=s.dimensional?.[a],l=m&&s.dimensionalLaws[m.law];
 // A prepared ward is not a prepaid defence. Recheck at actual contact,
 // reserving any already committed simultaneous personal application.
 if(!l||!m.boundary||m.boundary.until<s.time||!m.integrity||!s.actors[a]?.living?.health.hp||m.sru-(p.committedSru??0)<3||m.strain+(p.committedStrain??0)+2>l.strain)return {plan:physical};
 if(p.refined)return resolveRefinedBoundary(s,a,l,m,p,physical,success,scene);const absorbed=Math.min(p.strength,effect.damage);m.sru-=3;m.strain+=2;
 return {plan:{...physical,[k]:{...effect,damage:effect.damage-absorbed}},report:{absorbed,sruDelta:-3,strainDelta:2}};
}
