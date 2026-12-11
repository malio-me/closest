import {dimensionalWardBonus} from './dimensional-identity.mjs';
import {prepareWorldWard,applyWorldWard,spatialMethodProven} from './dimensional-apex.mjs';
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
// The personal aperture is an expression of the already formed pocket.
// Goods remain in its ordinary ledger; a mobile opening carries no second stock.
const textLabel=(v,n)=>typeof v==='string'&&v.trim().length>0&&v.length<=n;
const pocketDesign=x=>only(x,['name','appearance','method','mode'])&&textLabel(x.name,80)&&textLabel(x.appearance,240)&&typeof x.method==='string'&&/^original-spatial-[a-f0-9]{32}$/.test(x.method)&&['mobile','interior'].includes(x.mode);
const foldProof=(s,a,m,method)=>{const u=s.targets[method+'-prove']?.dimensionalUse;return u?.personal===a&&u.law===m.law&&u.application==='fold'&&u.routing.every(k=>m.open.includes(k))&&spatialMethodProven(s,a,method);};
const insideOwnWorld=(s,a,m,loc)=>{const d=s.dimensionalWorldSeeds?.[m.inner?.seed];return d?.owner===a&&(loc===d.entry||m.inner.genesis&&loc===d.region);};
const interiorReady=(s,a,m,loc,seconds)=>insideOwnWorld(s,a,m,loc)&&m.proofs.length>=16&&m.inner.boundary?.until>s.time&&m.inner.boundary.until-s.time>=seconds;
const apertureReady=(s,a,m,loc,seconds)=>{const p=m.pocketAperture;return p?.remaining>0&&p.until>s.time&&p.until-s.time>=seconds&&(p.mode==='interior'?interiorReady(s,a,m,loc,seconds)&&p.boundaryUntil===m.inner.boundary.until:!insideOwnWorld(s,a,m,loc))&&foldProof(s,a,m,m.pocketForm.method);};
export const intermediateKinds=['raise-boundary','release-boundary','form-pocket','shape-pocket-aperture','dismiss-pocket-aperture','store-pocket','retrieve-pocket','navigate','cross-rift'];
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
 if(own(m,'pocketForm')){
  const f=m.pocketForm;
  if(s.embodiedAscension!==true||!l.refinementLaw||r<8||!m.pocket||!only(f,['name','appearance','method','transfers','interior'])||!textLabel(f.name,80)||!textLabel(f.appearance,240)||typeof f.method!=='string'||!/^original-spatial-[a-f0-9]{32}$/.test(f.method)||!foldProof(s,a,m,f.method)||!int(f.transfers,0,MAX)||own(f,'interior')&&(f.interior!==true||r<16||!f.transfers))return false;
 }
 if(own(m,'pocketAperture')){
  const p=m.pocketAperture;
  if(!m.pocketForm||!only(p,['mode','until','remaining','boundaryUntil'])||!['mobile','interior'].includes(p.mode)||p.mode==='interior'&&(!m.pocketForm.interior||!int(p.boundaryUntil,1,MAX)||p.until>p.boundaryUntil)||p.mode==='mobile'&&own(p,'boundaryUntil')||!int(p.until,1,MAX)||p.until-s.time>180||!int(p.remaining,0,p.mode==='interior'?4:3))return false;
 }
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
 else if(k==='shape-pocket-aperture')ok=!!l.refinementLaw&&pocketDesign(p.expression)&&s.dimensionalPockets?.[p.subject]?.law===p.law&&s.targets[p.expression.method+'-prove']?.dimensionalUse?.application==='fold'&&p.seconds>=4&&(p.expression.mode==='mobile'?fields(['subject','anchor','expression'])&&anchor(s,p.anchor,p.law)?.location===t.location:fields(['subject','expression']));
 else if(k==='dismiss-pocket-aperture')ok=!!l.refinementLaw&&fields(['subject'])&&s.dimensionalPockets?.[p.subject]?.law===p.law&&p.seconds>=2;
 else if(['store-pocket','retrieve-pocket'].includes(k))ok=(own(p,'aperture')?!!l.refinementLaw&&fields(['subject','aperture','item','amount'])&&p.aperture===true:fields(['subject','anchor','item','amount'])&&anchor(s,p.anchor,p.law)?.location===t.location)&&s.dimensionalPockets?.[p.subject]?.law===p.law&&own(s.goods?.items,p.item)&&int(p.amount,1,8)&&p.seconds>=2;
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
 if(k==='shape-pocket-aperture'){
  const x=p.expression,f=m.pocketForm,interior=x.mode==='interior';
  if(s.embodiedAscension!==true||!l.refinementLaw||r<8||m.pocket!==p.subject||!pocket(s,p.subject,a,m.law)||!foldProof(s,a,m,x.method)||m.pocketAperture?.remaining&&m.pocketAperture.until>s.time||f&&(f.name!==x.name||f.appearance!==x.appearance||f.method!==x.method)||s.time>MAX-p.seconds-180)return bad;
  if(interior?(!f?.transfers||!interiorReady(s,a,m,loc,p.seconds)||m.inner.boundary.remaining<1):(!local(s,a,p.anchor,m,loc)||!activeBoundary(s,m,loc,p.seconds)||m.boundary.anchor!==p.anchor))return bad;
  const until=interior?Math.min(m.inner.boundary.until,s.time+p.seconds+180):s.time+p.seconds+120;
  if(until<=s.time+p.seconds)return bad;
  return spend(interior?24:16,interior?6:4,{wear:2,pocketDesign:x,pocketAperture:{mode:x.mode,until,remaining:interior?4:3,...(interior?{boundaryUntil:m.inner.boundary.until}:{})},...(interior?{consumePocketBoundary:true}:{})});
 }
 if(k==='dismiss-pocket-aperture')return m.pocket===p.subject&&m.pocketAperture?.remaining&&m.pocketAperture.until>s.time?spend(2,0,{dismissPocket:true,action:{...plan.action,dc:0}}):bad;
 if(['store-pocket','retrieve-pocket'].includes(k)){
  if(r<8||m.pocket!==p.subject||!pocket(s,p.subject,a,m.law)||(p.aperture?(!apertureReady(s,a,m,loc,p.seconds)||m.pocketForm.transfers===MAX):!local(s,a,p.anchor,m,loc))||!stock(s,a)||!stock(s,p.subject))return bad;
  const store=k==='store-pocket',from=store?a:p.subject,to=store?p.subject:a;
  if(quantity(s,from,p.item)<p.amount||quantity(s,to,p.item)>MAX-p.amount||store&&total(stock(s,to))>pocketCapacity(l,m)-p.amount)return {reason:'stock'};
  return spend(2+Math.ceil(p.amount/2)+(p.aperture?4:0),p.aperture?4:2,{transfer:{from,to,item:p.item,amount:p.amount},...(p.aperture?{pocketAccess:true}:{})});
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
 else if(p.pocketAperture){const x=p.pocketDesign;m.pocketForm??={name:x.name,appearance:x.appearance,method:x.method,transfers:0};if(x.mode==='interior')m.pocketForm.interior=true;m.pocketAperture={...p.pocketAperture};}
 else if(p.dismissPocket)m.pocketAperture.remaining=0;
 else if(p.transfer){if(p.pocketAccess)m.pocketForm.transfers++;const {from,to,item,amount}=p.transfer,x=stock(s,from),y=stock(s,to);x[item]-=amount;if(!x[item])delete x[item];y[item]=(y[item]??0)+amount;}
}
export function intermediateView(s,a,l,m){return {...(m.boundary?{boundary:{...m.boundary,active:!!activeBoundary(s,m,s.actors[a].location,0)&&m.integrity>0&&m.sru>=3&&m.strain+2<=l.strain}}:{}),...(m.pocket?{pocket:{id:m.pocket,capacity:pocketCapacity(l,m),used:total(stock(s,m.pocket)),items:{...stock(s,m.pocket)},...(m.pocketForm?{personalForm:{...m.pocketForm,...(m.pocketAperture?{presence:{...m.pocketAperture,active:!!apertureReady(s,a,m,s.actors[a].location,0)}}:{})}}:{})}}:{})};}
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
