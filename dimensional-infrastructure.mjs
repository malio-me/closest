// DA-01 institutional spatial transit. Prepaid capacity, shared goods and treasury; no alternate clock.
import {prepareTravel} from './travel-law.mjs';
import {hasCredential} from './professions.mjs';
import {ownerAt} from './military-territory.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b,MAX=Number.MAX_SAFE_INTEGER;
const id=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(k)&&!['__proto__','constructor','prototype'].includes(k);
const live=(s,a)=>!!s.actors[a]?.living&&s.actors[a].living.health.hp>0&&!s.lifecycles?.[a]?.death;
const known=(s,a,k)=>s.actors[a]?.knowledge.includes(k);
const stock=(s,k)=>s.goods?.stocks[k],balance=(s,k)=>s.economy?.balances?.[k];
const manager=(s,g,a)=>{const o=s.organisations?.[g.organisation],r=o?.roles?.[o?.members?.[a]?.role];return live(s,a)&&r?.permissions.includes('treasury')&&(!r.credential||hasCredential(s.actors[a],r.credential));};
const definition=(s,k)=>{const g=s.dimensionalGates?.[k],m=g&&s.dimensional?.[g.owner],l=m&&s.dimensionalLaws[m.law],x=g&&s.dimensionalAnchors?.[g.from],y=g&&s.dimensionalAnchors?.[g.to];return g&&m&&l?.infrastructure===true&&x&&y?{g,m,l,x,y,key:k}:null;};
const route=(s,z)=>{const {g,x,y}=z;if(own(g,'route')){const t=s.targets[g.route];return t&&only(t,['location','progress','travel','secret'])&&t.location===x.location&&t.travel?.to===y.location?t.travel:null;}
 const r=s.dimensionalRifts?.[g.rift];return r?.law===g.law&&r.from===g.from&&r.to===g.to?{to:y.location,cost:r.mana,seconds:6,knowledge:r.fact,requires:r.requires}:null;};
const attuned=(s,z)=>z.m.anchors.includes(z.g.from)&&z.m.anchors.includes(z.g.to)&&known(s,z.g.owner,z.x.fact)&&known(s,z.g.owner,z.y.fact);
const severed=(s,z)=>own(s.dimensionalRifts?.[z.g.rift],'severedAt');
const active=(s,z,seconds)=>!severed(s,z)&&z.g.supply&&z.g.supply.until>s.time&&seconds<=z.g.supply.until-s.time&&z.g.supply.remaining>0;
const warehouse=(s,k,org,loc)=>{const site=s.runicSites?.[k],v=s.runicArtifacts?.[k],p=site&&s.runicPatterns?.[site.pattern],l=p&&s.runicLaws?.[p.law];return site&&!site.portable&&site.location===loc&&p?.core&&l?.enterprise===true&&v?.proven&&v.apex?.construct&&v.enterprise?.accepted&&v.enterprise.organisation===org&&v.integrity>0&&stock(s,k);};
// A freight endpoint can be an existing institutional warehouse or a
// military depot. Depot ownership and territory remain military laws.
function freightEndpoint(s,k,org,loc,item,amount=0){
 const d=s.militaryDepots?.[k];
 if(d){
  if(d.org!==org||d.location!==loc||s.goods?.items[item]?.kind!=='food'||!stock(s,k)||ownerAt(s,loc)&&ownerAt(s,loc)!==org)return false;
  return Object.values(stock(s,k)).reduce((n,x)=>n+BigInt(x),0n)+BigInt(amount)<=BigInt(d.capacity);
 }
 return !!warehouse(s,k,org,loc);
}
const freightLocation=(s,k)=>s.militaryDepots?.[k]?.location??s.runicSites?.[k]?.location;
export function withDimensionalInfrastructure(l){if(l.maxAttainment!==19||own(l,'infrastructure'))throw Error('invalid dimensional infrastructure builder');return {...structuredClone(l),infrastructure:true};}
// An engineered brace sustains the gate's independent aperture rather than
// rewriting the natural rift or its historical closure. Its substrate is
// taken from an actual commissioned local Runic warehouse.
const validBrace=(s,z)=>{const b=z.g.brace;return own(z.g,'rift')&&only(b,['site','item','amount','duration'])&&id(b.site)&&s.runicSites?.[b.site]?.location===z.x.location&&id(b.item)&&s.goods?.items?.[b.item]?.kind==='material'&&int(b.amount,1,8)&&int(b.duration,180,3600);};
export const infrastructureKinds=['open-transit-gate','replenish-transit-gate','close-transit-gate','gate-freight','brace-transit-gate'];
export function validateDimensionalGates(s){
 if(own(s,'dimensionalGates')&&!rec(s.dimensionalGates))throw Error('invalid dimensional gates');
 for(const [k,g] of Object.entries(s.dimensionalGates??{})){const z=definition(s,k),f=s.world?.facts[g?.fact];
 if(!id(k)||!only(g,['owner','law','from','to','organisation','fact','price','route','rift','supply','brace'])||!z||z.m.law!==g.law||z.x.law!==g.law||z.y.law!==g.law||z.x.location===z.y.location||!own(s.world?.entities,k)||!f||f.entityId!==k||f.kind!=='fact'||!own(s.organisations,g.organisation)||!int(balance(s,g.organisation),0,MAX)||!int(g.price,0,1000)||own(g,'route')===own(g,'rift')||!route(s,z)||Object.values(s.dimensionalWorldSeeds??{}).some(d=>[d.entry,d.region].some(loc=>loc===z.x.location||loc===z.y.location)))throw Error('invalid dimensional gate');
 if(own(g,'brace')&&!validBrace(s,z))throw Error('invalid gate brace');
 if(own(g,'supply')&&(!only(g.supply,['until','remaining','braced'])||own(g.supply,'braced')&&(g.supply.braced!==true||!g.brace)||!int(g.supply.until,1,MAX)||g.supply.until-s.time>(g.supply.braced?g.brace.duration:120)||!int(g.supply.remaining,0,6)||z.m.proofs.length<12||!attuned(s,z)||own(g,'rift')&&!z.m.riftHistory?.includes(g.rift)))throw Error('invalid gate supply');
 }}
export function validateGateTarget(s,l,t){const p=t.dimensional,z=definition(s,p.subject),base=['law','kind','seconds','dc','subject'];if(!z||z.l!==l||z.x.location!==t.location||p.seconds<2)throw Error('invalid gate target');
 let ok=p.kind==='close-transit-gate'?only(p,base):['open-transit-gate','replenish-transit-gate','brace-transit-gate'].includes(p.kind)?only(p,[...base,'amount'])&&int(p.amount,1,6)&&p.seconds>=2*p.amount&&(p.kind!=='brace-transit-gate'||!!z.g.brace&&p.seconds>=12):p.kind==='gate-freight'&&only(p,[...base,'fromSite','toSite','item','amount'])&&p.fromSite!==p.toSite&&freightLocation(s,p.fromSite)===z.x.location&&freightLocation(s,p.toSite)===z.y.location&&own(s.goods?.items,p.item)&&int(p.amount,1,8)&&p.seconds>=4;
 if(!ok)throw Error('invalid gate target');}
export function validateGateAccess(s,t){if(!own(t,'dimensionalGateAccess'))return;const z=definition(s,t.dimensionalGateAccess),r=z&&route(s,z);
 if(!z||!r||!only(t,['location','progress','travel','secret','dimensionalGateAccess'])||t.location!==z.x.location||t.travel?.to!==z.y.location||t.travel.cost!==0||t.travel.seconds<4||t.travel.knowledge!==z.g.fact||JSON.stringify(t.travel.requires??[])!==JSON.stringify(r.requires??[]))throw Error('invalid gate access');}
export function prepareGateAction(s,q,t,l,m,plan,spend){const p=t.dimensional,z=definition(s,p.subject),a=q.actorId,bad={reason:'dimensional-gate-access'};
 if(!z||z.l!==l||z.g.owner!==a||z.x.location!==t.location||!manager(s,z.g,a)||m.proofs.length<12||!attuned(s,z)||!known(s,a,z.g.fact))return bad;
 const r=route(s,z);if(!r||r.knowledge&&!known(s,a,r.knowledge)||own(z.g,'rift')&&!m.riftHistory?.includes(z.g.rift))return bad;
 if(p.kind==='close-transit-gate')return z.g.supply?{...plan,action:{...plan.action,dc:0}}:bad;
 if(severed(s,z))return bad;
 if(p.kind==='gate-freight'){
 if(!active(s,z,p.seconds)||!freightEndpoint(s,p.fromSite,z.g.organisation,z.x.location,p.item)||!freightEndpoint(s,p.toSite,z.g.organisation,z.y.location,p.item,p.amount))return bad;
 if((stock(s,p.fromSite)[p.item]??0)<p.amount||(stock(s,p.toSite)[p.item]??0)>MAX-p.amount)return {reason:'stock'};
 return spend(4+Math.ceil(p.amount/2),3,{freight:{from:p.fromSite,to:p.toSite,item:p.item,amount:p.amount}});}
 const prior=z.g.supply?.until>s.time+p.seconds?z.g.supply.remaining:0;
 if(prior+p.amount>6)return bad;
 if(p.kind==='brace-transit-gate'){
  const b=z.g.brace;if(!b||!validBrace(s,z)||!warehouse(s,b.site,z.g.organisation,z.x.location)||s.time>MAX-p.seconds-b.duration)return bad;
  if((stock(s,b.site)[b.item]??0)<b.amount)return {reason:'stock'};
  return spend(12+4*p.amount+2*b.amount,4+p.amount,{gateSupply:{remaining:prior+p.amount,until:s.time+p.seconds+b.duration,braced:true},gateBrace:{site:b.site,item:b.item,amount:b.amount}});
 }
 if(s.time>MAX-p.seconds-120||p.kind==='open-transit-gate'&&z.g.supply||p.kind==='replenish-transit-gate'&&!z.g.supply)return bad;
 // Ordinary replenishment cannot renew a longer engineered deadline for
 // free. It can add capacity within that already paid interval.
 const until=s.time+p.seconds+120,keepBrace=z.g.supply?.braced&&z.g.supply.until>until;
 return spend(6+4*p.amount,2+p.amount,{gateSupply:{remaining:prior+p.amount,until:keepBrace?z.g.supply.until:until,...(keepBrace?{braced:true}:{})}});
}
export function applyGateAction(s,p){const g=s.dimensionalGates[p.p.subject];if(p.kind==='close-transit-gate')delete g.supply;else if(p.freight){const {from,to,item,amount}=p.freight;const x=stock(s,from),y=stock(s,to);x[item]-=amount;if(!x[item])delete x[item];y[item]=(y[item]??0)+amount;g.supply.remaining--;for(const k of [from,to])if(s.militaryDepots?.[k])s.militaryDepots[k].revision=s.revision;}else {if(p.gateBrace){const {site,item,amount}=p.gateBrace,x=stock(s,site);x[item]-=amount;if(!x[item])delete x[item];}g.supply={...p.gateSupply};}}
export function gateAnchorFree(s,a,k){return !Object.values(s.dimensionalGates??{}).some(g=>g.owner===a&&g.supply&&(g.from===k||g.to===k));}
export function prepareGateTravel(s,a,t,seconds=t.travel?.seconds){if(!own(t,'dimensionalGateAccess'))return null;const z=definition(s,t.dimensionalGateAccess),bad={reason:'dimensional-gate-access'};
 if(!z||!live(s,a)||s.actors[a].location!==t.location||!active(s,z,seconds)||!known(s,a,z.g.fact))return bad;
 const p=prepareTravel(s.actors[a],t);if(p.reason)return p;
 const fee=z.g.price;if(fee&&(!int(balance(s,a),fee,MAX)||!int(balance(s,z.g.organisation),0,MAX-fee)))return {reason:'funds'};
 return {site:z.key,organisation:z.g.organisation,fee,to:p.to};}
export function applyGateTravel(s,a,p){const g=s.dimensionalGates[p.site];g.supply.remaining--;if(p.fee){s.economy.balances[a]-=p.fee;s.economy.balances[p.organisation]+=p.fee;}return {site:p.site,remaining:g.supply.remaining,coinDelta:p.fee===0?0:-p.fee};}
export function gateView(s,a){const loc=s.actors[a]?.location,entries=Object.keys(s.dimensionalGates??{}).sort().map(k=>definition(s,k)).filter(z=>z&&known(s,a,z.g.fact)&&(z.x.location===loc||z.g.owner===a||manager(s,z.g,a))).map(z=>({id:z.key,from:z.x.location,to:z.y.location,organisation:z.g.organisation,price:z.g.price,available:!!active(s,z,Math.min(...Object.values(s.targets).filter(t=>t.dimensionalGateAccess===z.key).map(t=>t.travel.seconds).concat([Number.MAX_SAFE_INTEGER]))),remaining:z.g.supply?.remaining??0,until:z.g.supply?.until??0,...(z.g.brace?{stabilisation:{funded:!!z.g.supply?.braced&&z.g.supply.until>s.time,duration:z.g.brace.duration}}:{})}));return entries.length?{dimensionalTransit:entries}:{};}
