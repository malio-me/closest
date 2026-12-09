import {dimensionalIdentityEffects,dimensionalWardBonus} from './dimensional-identity.mjs';
import {dimensionalAscension,innateDimensional} from './dimensional-refinement.mjs';
// DA-01 apex: persistent private spatial locations, real material investment and earned creation.
import {prepareTravel} from './travel-law.mjs';
import {scopeContains} from './world-scope.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b,MAX=Number.MAX_SAFE_INTEGER;
const id=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(k)&&!['__proto__','constructor','prototype'].includes(k);
const label=x=>typeof x==='string'&&x.trim().length>0&&x.length<=120;
const anchor=(s,k,law)=>own(s.dimensionalAnchors,k)&&s.dimensionalAnchors[k].law===law?s.dimensionalAnchors[k]:null;
const known=(s,a,m,k)=>{const d=anchor(s,k,m.law);return d&&s.actors[a].knowledge.includes(d.fact)&&m.anchors.includes(k)?d:null;};
const local=(s,a,m,k,loc)=>known(s,a,m,k)?.location===loc;
const window=(s,b,seconds)=>!!b&&b.until>s.time&&seconds<=b.until-s.time;
const inside=(d,loc)=>loc===d.entry||loc===d.region;
const entity=(s,a,k,name,kind)=>({kind,name,summary:'Created spatial location',links:[{kind:'actor',id:a}],revision:s.revision??0});
const matches=(s,a,k,name,kind)=>{const x=s.world?.entities[k];return x?.kind===kind&&x.name===name&&x.links?.length===1&&x.links[0].kind==='actor'&&x.links[0].id===a;};
const seed=(s,k,a,law)=>{const d=s.dimensionalWorldSeeds?.[k];return d?.owner===a&&d.law===law?d:null;};
const available=(s,a,d,n)=>s.goods?.stocks[a]?.[d.substrate]>=n;
const consume=(s,a,d,n)=>{const stock=s.goods.stocks[a];stock[d.substrate]-=n;if(!stock[d.substrate])delete stock[d.substrate];};
export function spatialMethodProven(s,a,id){
 const actor=s.actors[a],proof='fact-'+id+'-proven',method=s.targets[id+'-prove'];
 return !!method?.dimensionalUse?.routing&&!!actor?.knowledge.includes('fact-'+id)&&actor.knowledge.includes(proof)&&Object.entries(s.targets).some(([k,t])=>k.startsWith(id+'-')&&t.context?.actorId===a&&t.progress>0&&t.context.successFacts.includes(proof)&&t.dimensionalUse?.law===method.dimensionalUse.law&&t.dimensionalUse.application===method.dimensionalUse.application&&JSON.stringify(t.dimensionalUse.routing)===JSON.stringify(method.dimensionalUse.routing));
}
export const apexKinds=['form-inner-world','enter-inner-world','leave-inner-world','raise-world-boundary','weave-world-corridor','cross-world-corridor','genesis-space','enter-genesis','leave-genesis','unify-space','sever-rift','rejoin-rift','sever-scope-rifts'];
export function validateApexRegistry(s){
 if(own(s,'dimensionalWorldSeeds')&&!rec(s.dimensionalWorldSeeds))throw Error('invalid dimensional world registry');
 const owners=new Set(),locations=new Set();
 for(const [k,d] of Object.entries(s.dimensionalWorldSeeds??{})){
 const m=s.dimensional?.[d?.owner],l=m&&s.dimensionalLaws[m.law],i=m?.inner;
 if(!id(k)||!only(d,['owner','law','anchor','entry','region','name','regionName','substrate'])||!m||m.law!==d.law||l.maxAttainment!==19||owners.has(d.owner)||!own(s.world?.entities,k)||!anchor(s,d.anchor,d.law)||!id(d.entry)||!id(d.region)||d.entry===d.region||!label(d.name)||!label(d.regionName)||s.goods?.items[d.substrate]?.kind!=='material')throw Error('invalid dimensional world seed');
 owners.add(d.owner);
 for(const [loc,created,name,kind] of [[d.entry,!!i,d.name,'inner-world'],[d.region,!!i?.genesis,d.regionName,'inner-region']]){
 if(locations.has(loc)||own(s.actors,loc)||own(s.goods?.stocks,loc)||own(s.organisations,loc)||own(s.runicSites,loc)||own(s.economy?.balances,loc)||Object.values(s.dimensionalAnchors??{}).some(x=>x.location===loc)|| (created?!matches(s,d.owner,loc,name,kind):own(s.world?.entities,loc)))throw Error('invalid reserved spatial location');
 locations.add(loc);
 if(Object.entries(s.actors).some(([a,v])=>v.location===loc&&(!created||a!==d.owner)))throw Error('unauthorized inner world occupant');
 }
 }
}
export function validApexActor(s,a,l,m){
 const r=m.proofs.length,i=m.inner;
 if(!own(m,'inner'))return r<15;
 const d=seed(s,i?.seed,a,m.law);
 if(l.maxAttainment!==19||r<15||!d||!only(i,['seed','boundary','corridor','alternate','genesis','visited','primordial'])||!m.anchors.includes(d.anchor))return false;
 if(own(i,'boundary')){const b=i.boundary;if(r<16||!only(b,['until','remaining'])||!int(b.until,1,MAX)||b.until-s.time>180||!int(b.remaining,0,4))return false;}
 if(r>=16&&!i.boundary)return false;
 if(own(i,'corridor')){const c=i.corridor,rift=s.dimensionalRifts?.[c?.rift];if(r<16||!only(c,['rift','anchor','used'])||!rift||rift.law!==m.law||!m.riftHistory?.includes(c.rift)||![rift.from,rift.to].includes(c.anchor)||!m.anchors.includes(c.anchor)||anchor(s,c.anchor,m.law)?.location===anchor(s,d.anchor,m.law).location||typeof c.used!=='boolean'||c.used!==(r>=17))return false;}
 if(r>=17&&!i.corridor?.used)return false;
 if(own(i,'alternate')){const c=i.alternate,rift=s.dimensionalRifts?.[c?.rift],method=s.targets[c?.method+'-prove']?.dimensionalUse;if(r<17||!only(c,['rift','anchor','method','used'])||typeof c.used!=='boolean'||rift?.law!==m.law||![rift.from,rift.to].includes(c.anchor)||!m.anchors.includes(c.anchor)||!m.riftHistory?.includes(c.rift)||anchor(s,c.anchor,m.law)?.location===anchor(s,d.anchor,m.law).location||anchor(s,c.anchor,m.law)?.location===anchor(s,i.corridor.anchor,m.law).location||method?.personal!==a||method.law!==m.law||method.application!=='fold'||!spatialMethodProven(s,a,c.method))return false;}
 if(own(i,'genesis')&&(r<18||i.genesis!==true)||r>=18&&i.genesis!==true||own(i,'visited')&&(r<18||i.visited!==true)||own(i,'primordial')&&(r!==19||i.primordial!==true)||r===19&&(!i.primordial||!i.visited))return false;
 return true;
}
export function validateApexTarget(s,l,t){const p=t.dimensional,k=p.kind,d=s.dimensionalWorldSeeds?.[p.subject],base=['law','kind','seconds','dc','subject'],fields=xs=>only(p,[...base,...xs]);let ok=false;
 if(['sever-rift','rejoin-rift','sever-scope-rifts'].includes(k)){
  const r=s.dimensionalRifts?.[p.subject],scope=s.worldScopes?.[p.subject];
  const target=k==='sever-scope-rifts'?scope&&['world','realm'].includes(scope.kind)&&scopeContains(s,p.subject,t.location):r?.law===p.law&&[r.from,r.to].some(j=>anchor(s,j,p.law)?.location===t.location);
  if(l.maxAttainment!==19||!(k==='rejoin-rift'&&own(p,'method')?fields(['method'])&&typeof p.method==='string'&&/^original-spatial-[a-f0-9]{32}$/.test(p.method)&&s.targets[p.method+'-prove']?.dimensionalUse?.application==='fold':fields([]))||!target||p.seconds<12)throw Error('invalid spatial severance target');return;
 }
 if(l.maxAttainment!==19||d?.law!==p.law)throw Error('invalid apex dimensional law');
 const outside=anchor(s,d.anchor,d.law)?.location;
 if(k==='form-inner-world'||k==='enter-inner-world')ok=fields([])&&t.location===outside&&p.seconds>=4;
 else if(k==='leave-inner-world'||k==='raise-world-boundary'||k==='genesis-space'||k==='enter-genesis')ok=fields([])&&t.location===d.entry&&p.seconds>=4;
 else if(k==='leave-genesis'||k==='unify-space')ok=fields([])&&t.location===d.region&&p.seconds>=4;
 else if(k==='weave-world-corridor'||k==='cross-world-corridor'){const r=s.dimensionalRifts?.[p.rift],a=anchor(s,p.anchor,p.law);ok=(k==='weave-world-corridor'&&own(p,'method')?fields(['rift','anchor','method'])&&typeof p.method==='string'&&/^original-spatial-[a-f0-9]{32}$/.test(p.method)&&s.targets[p.method+'-prove']?.dimensionalUse?.application==='fold':fields(['rift','anchor']))&&r?.law===p.law&&[r.from,r.to].includes(p.anchor)&&!!a&&a.location!==outside&&(t.location===d.entry||k==='cross-world-corridor'&&t.location===a.location)&&p.seconds>=6;}
 if(!ok)throw Error('invalid apex dimensional action');
}
export function prepareApex(s,q,t,l,m,plan,spend,ready,loadCapacity){const a=q.actorId,p=t.dimensional,k=p.kind,r=m.proofs.length,loc=t.location,d=seed(s,p.subject,a,m.law),i=m.inner,bad={reason:'dimensional-capability'},gate=n=>r>=n-1&&(r>=n||ready(l,m,n)),load=n=>loadCapacity(l,m)>=n;
 if(['sever-rift','rejoin-rift','sever-scope-rifts'].includes(k)){
  if(s.embodiedAscension!==true||l.maxAttainment!==19)return bad;
  // The ordinary Primordial repair remains unchanged. A personally
  // demonstrated fold may mend a previously traversed known connection
  // through an active local dominion, or the innate Eternal Anchor Heart.
  const signature=k==='rejoin-rift'&&own(p,'method');
  if(signature){const method=s.targets[p.method+'-prove']?.dimensionalUse,b=m.sanctuary,rift=s.dimensionalRifts?.[p.subject],natural=innateDimensional(s,a,l,'eternal-anchor-heart','anchoring');
   if(r<(natural?12:14)||!method||method.personal!==a||method.law!==m.law||method.application!=='fold'||!spatialMethodProven(s,a,p.method)||method.routing.some(j=>!m.open.includes(j))||!rift||!m.riftHistory?.includes(p.subject)||!b||!window(s,b,p.seconds)||b.remaining<1||!natural&&b.mode!=='dominion'||![rift.from,rift.to].includes(b.anchor)||!local(s,a,m,b.anchor,loc))return bad;
  }else if(!i?.corridor?.used||r<(k==='sever-rift'?17:19))return bad;
  const scoped=k==='sever-scope-rifts',repair=k==='rejoin-rift',scope=s.worldScopes?.[p.subject];
  if(scoped&&(!i.primordial||!scope||!s.actors[a].knowledge.includes(scope.fact)||!scopeContains(s,p.subject,loc)||!m.anchors.some(j=>local(s,a,m,j,loc))))return bad;
  const candidates=(scoped?Object.entries(s.dimensionalRifts??{}):[[p.subject,s.dimensionalRifts?.[p.subject]]]).filter(([j,x])=>x?.law===m.law&&s.actors[a].knowledge.includes(x.fact)&&known(s,a,m,x.from)&&known(s,a,m,x.to)&&(repair?own(x,'severedAt'):!own(x,'severedAt'))&&(scoped?[x.from,x.to].some(v=>scopeContains(s,p.subject,anchor(s,v,m.law).location)):[x.from,x.to].some(v=>local(s,a,m,v,loc)))).sort(([a],[b])=>a.localeCompare(b));
  if(!candidates.length||!load(16+candidates.length))return bad;
  // Existing funded dominion can preserve connections at its endpoint.
  // Each connection spends one distinct available ward use; no rank conversion.
  const wards=[],protectedRifts=[],used=new Map();
  if(!repair)for(const [j,x] of candidates){
   const protector=Object.entries(s.dimensional??{}).sort(([a],[b])=>a.localeCompare(b)).find(([owner,n])=>owner!==a&&n.law===m.law&&n.proofs.length>=r&&n.sanctuary?.mode==='dominion'&&[x.from,x.to].includes(n.sanctuary.anchor)&&window(s,n.sanctuary,p.seconds)&&n.sanctuary.remaining>(used.get(owner)??0)&&s.actors[owner]?.living?.health.hp>0&&!s.lifecycles?.[owner]?.death&&local(s,owner,n,n.sanctuary.anchor,s.actors[owner].location));
   if(protector){const owner=protector[0];used.set(owner,(used.get(owner)??0)+1);wards.push(owner);protectedRifts.push(j);}
  }
  const count=candidates.length;
  return spend((repair?48:30)+10*count,10+4*count,{wear:4,...(signature?{repairWard:true}:{}),riftEffect:{kind:k,rifts:candidates.map(([j])=>j).filter(j=>!protectedRifts.includes(j)),protectedRifts,...(signature?{method:p.method}:{})},severanceWards:wards,action:{...plan.action,cost:12+4*count,dc:Math.max(plan.action.dc,10+count)}});
 }
 if(l.maxAttainment!==19||!d)return bad;
 const out=anchor(s,d.anchor,m.law).location;
 const move=(to,cost,requires=[])=>{const leg=prepareTravel(s.actors[a],{travel:{to,cost,seconds:p.seconds,requires}});return leg.reason?leg:{travel:{to},action:{...plan.action,cost}};};
 if(k==='form-inner-world'){
 if(!gate(15)||i||!local(s,a,m,d.anchor,loc)||m.sanctuary?.mode!=='dominion'||m.sanctuary.anchor!==d.anchor||!window(s,m.sanctuary,p.seconds)||!load(14)||own(s.world.entities,d.entry))return bad;
 const units=8-dimensionalIdentityEffects(s,a,l,m,k,p).material;
 if(!available(s,a,d,units))return {reason:'materials-or-tools'};
 return spend(36,14,{proof:'inner-world',wear:4,seed:p.subject,consume:units,action:{...plan.action,cost:12}});}
 if(!i||i.seed!==p.subject)return bad;
 if(k==='leave-inner-world'||k==='leave-genesis'){if(loc!==(k==='leave-inner-world'?d.entry:d.region)||k==='leave-genesis'&&!i.genesis)return bad;return {...plan,travel:{to:k==='leave-inner-world'?out:d.entry},action:{...plan.action,dc:0}};}
 if(k==='enter-inner-world'||k==='enter-genesis'){
 if(k==='enter-inner-world'&&!local(s,a,m,d.anchor,loc)||k==='enter-genesis'&&(!i.genesis||loc!==d.entry))return bad;
 const step=move(k==='enter-inner-world'?d.entry:d.region,2);return step.reason?step:spend(8,3,{...step,wear:1});}
 if(k==='raise-world-boundary'){
 if(!gate(16)||loc!==d.entry||window(s,i.boundary,0)||!load(15)||s.time>MAX-p.seconds-180)return bad;
 return spend(30,15,{proof:r===15?'world-boundary':null,wear:4,boundary:{until:s.time+p.seconds+180,remaining:4}});}
 if(k==='weave-world-corridor'||k==='cross-world-corridor'){
 const rift=s.dimensionalRifts?.[p.rift],dest=known(s,a,m,p.anchor);
 if(!gate(17)||!rift||own(rift,'severedAt')||!dest||!m.riftHistory?.includes(p.rift)||!s.actors[a].knowledge.includes(rift.fact)||!load(16))return bad;
 if(k==='weave-world-corridor'){
 if(loc!==d.entry||!window(s,i.boundary,p.seconds))return bad;
 if(p.method){const method=s.targets[p.method+'-prove']?.dimensionalUse;if(s.embodiedAscension!==true||r<17||!i.corridor?.used||i.alternate||dest.location===anchor(s,i.corridor.anchor,m.law).location||method?.personal!==a||method.law!==m.law||method.application!=='fold'||!spatialMethodProven(s,a,p.method)||!method.routing.every(k=>m.open.includes(k))||i.boundary.remaining<1)return bad;
  const units=4;if(!available(s,a,d,units))return {reason:'materials-or-tools'};return spend(36,16,{wear:4,consume:units,alternate:{rift:p.rift,anchor:p.anchor,method:p.method,used:false},consumeWorldBoundary:true});}
 if(i.corridor)return bad;return spend(32,16,{wear:4,corridor:{rift:p.rift,anchor:p.anchor,used:false}});}
 const alternate=i.alternate?.rift===p.rift&&i.alternate.anchor===p.anchor;if(!alternate&&(i.corridor?.rift!==p.rift||i.corridor.anchor!==p.anchor)||loc!==d.entry&&loc!==dest.location)return bad;
 const step=move(loc===d.entry?dest.location:d.entry,rift.mana+6,rift.requires);return step.reason?step:spend(28,12,{...step,proof:r===16?'worldweaver':null,wear:4,...(alternate?{alternateCrossing:true}:{})});}
 if(k==='genesis-space'){
 if(!gate(18)||loc!==d.entry||!i.corridor?.used||i.genesis||!window(s,i.boundary,p.seconds)||!load(18)||own(s.world.entities,d.region))return bad;
 const units=12-dimensionalIdentityEffects(s,a,l,m,k,p).material;
 if(!available(s,a,d,units))return {reason:'materials-or-tools'};
 return spend(44,18,{proof:'genesis',wear:5,consume:units,action:{...plan.action,cost:18}});}
 if(k==='unify-space'){
 if(r!==18||!ready(l,m,19)||loc!==d.region||!i.genesis||!i.visited||!i.corridor?.used||!window(s,i.boundary,p.seconds)||!load(20))return bad;
 return spend(50,20,{proof:'primordial',wear:6,action:{...plan.action,cost:20}});}
 return bad;
}
export function applyApex(s,a,m,p,success){
 if(p.riftEffect){if(p.repairWard)m.sanctuary.remaining--;for(const owner of p.severanceWards??[])s.dimensional[owner].sanctuary.remaining--;if(success){let interruptedGates=0;for(const j of p.riftEffect.rifts){const x=s.dimensionalRifts[j];if(p.kind==='rejoin-rift')delete x.severedAt;else {x.severedAt=s.time;for(const g of Object.values(s.dimensionalGates??{}))if(g.rift===j&&g.supply){delete g.supply;interruptedGates++;}}}p.riftEffect.interruptedGates=interruptedGates;}return;}
 const d=seed(s,p.p.subject,a,m.law);if(p.consume)consume(s,a,d,p.consume);if(p.consumeWorldBoundary)m.inner.boundary.remaining--;if(!success)return;
 const k=p.kind;
 if(k==='form-inner-world'){s.world.entities[d.entry]=entity(s,a,d.entry,d.name,'inner-world');m.inner={seed:p.seed};}
 else if(k==='raise-world-boundary')m.inner.boundary={...p.boundary};
 else if(k==='weave-world-corridor'){if(p.alternate)m.inner.alternate={...p.alternate};else m.inner.corridor={...p.corridor};}
 else if(k==='cross-world-corridor'){if(p.alternateCrossing)m.inner.alternate.used=true;else m.inner.corridor.used=true;}
 else if(k==='genesis-space'){s.world.entities[d.region]=entity(s,a,d.region,d.regionName,'inner-region');m.inner.genesis=true;}
 else if(k==='enter-genesis')m.inner.visited=true;
 else if(k==='unify-space')m.inner.primordial=true;
}
export function apexAnchorFree(s,m,k){const i=m.inner,d=i&&s.dimensionalWorldSeeds?.[i.seed];return !i||d?.anchor!==k&&i.corridor?.anchor!==k&&i.alternate?.anchor!==k;}
export function spatialTravelAllowed(s,a,from,to,plan){for(const [k,d] of Object.entries(s.dimensionalWorldSeeds??{}))if(inside(d,from)||inside(d,to)){if(d.owner!==a||plan?.p?.subject!==k||!['enter-inner-world','leave-inner-world','cross-world-corridor','enter-genesis','leave-genesis'].includes(plan.kind)||plan.travel?.to!==to)return false;}return true;}
export function apexView(s,a,m){const i=m.inner,d=i&&seed(s,i.seed,a,m.law);return d?{innerWorld:{seed:i.seed,location:d.entry,name:d.name,...(i.genesis?{region:d.region,regionName:d.regionName}:{}),...(i.boundary?{boundary:{...i.boundary,active:window(s,i.boundary,0)&&i.boundary.remaining>0}}:{}),...(i.corridor?{corridor:{...i.corridor}}:{}),...(i.alternate?{alternate:{...i.alternate}}:{}),primordial:!!i.primordial}}:{};}
export function prepareWorldWard(s,a,t,seconds){const m=s.dimensional?.[a],i=m?.inner,d=i&&seed(s,i.seed,a,m.law);if(!d||!inside(d,t.location)||s.actors[a].location!==t.location||!window(s,i.boundary,seconds)||!i.boundary.remaining)return null;return {worldBoundary:true,owner:a,seed:i.seed,location:t.location,until:i.boundary.until,strength:((i.primordial?16:12)+dimensionalWardBonus(s,a))*dimensionalAscension(s,s.dimensionalLaws[m.law],m)};}
export function applyWorldWard(s,a,p,physical,success){const k=success?'onSuccess':'onFailure',e=physical?.[k],m=s.dimensional?.[a],i=m?.inner,b=i?.boundary,d=i&&seed(s,i.seed,a,m.law);if(!b?.remaining||p.owner!==a||p.seed!==i.seed||b.until!==p.until||b.until<s.time||!d||!inside(d,p.location)||s.actors[a]?.location!==p.location||!s.actors[a]?.living?.health.hp||s.lifecycles?.[a]?.death||!e?.damage||!['kinetic','environment','magical'].includes(e.damageKind))return {plan:physical};const absorbed=Math.min(p.strength,e.damage);b.remaining--;return {plan:{...physical,[k]:{...e,damage:e.damage-absorbed}},report:{worldBoundary:true,absorbed,remaining:b.remaining}};}
