import {prepareTravel} from './travel-law.mjs';
import {prepareTreatyAccess} from './politics.mjs';
import {advanceCivilians} from './civilian-economy.mjs';
import {advanceCustody} from './military-settlement.mjs';
const DAY=86400,MAX=1000000,STOCK=1000000000;
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=x=>x&&typeof x==='object'&&!Array.isArray(x),only=(x,ks)=>rec(x)&&Object.keys(x).every(k=>ks.includes(k));
const int=(x,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const member=(s,o,a)=>s.organisations[o]?.members[a],permitted=(s,o,a,p)=>s.organisations[o]?.roles[member(s,o,a)?.role]?.permissions.includes(p);
export function registerLogistics(s,inputs){
 if(!own(inputs,'militaryDepots'))return;
 const dest=s.militaryDepots??={};
 for(const [k,d] of Object.entries(inputs.militaryDepots)){
  if(!id(k)||own(dest,k)||!only(d,['org','location','capacity'])||!own(inputs.entities,k)||!own(s.goods?.stocks,k))throw Error('invalid new military depot');
  dest[k]={...structuredClone(d),revision:s.revision};
 }
}
export function validateLogistics(s){
 if(own(s,'militaryDepots')&&!rec(s.militaryDepots))throw Error('invalid military depots');
 for(const [k,d] of Object.entries(s.militaryDepots??{})){
  if(!id(k)||!only(d,['org','location','capacity','revision'])||!own(s.organisations,d.org)||!own(s.world?.entities,k)||!id(d.location)||!int(d.capacity,1,STOCK)||!int(d.revision,0,s.revision)||!own(s.goods?.stocks,k)||Object.entries(s.goods.stocks[k]).some(([item])=>s.goods.items[item].kind!=='food')||Object.values(s.goods.stocks[k]).reduce((a,b)=>a+BigInt(b),0n)>BigInt(d.capacity))throw Error('invalid military depot');
 }
}
export function dailyNeed(u){return Math.ceil((u.active+u.wounded)/10);}
export function advanceMilitary(s,n){
 const days=Math.floor(n.time/DAY)-Math.floor(s.time/DAY);
 if(!days)return;
 advanceCivilians(s,n);if(!s.militaryUnits)return;
 // Bounded by changing state rather than elapsed days. After morale and
 // population have reached zero, no more per-day iterations are needed.
 for(const [k,before] of Object.entries(s.militaryUnits)){
  const u=n.militaryUnits[k];advanceCustody(u,days,n.revision);if(!dailyNeed(before))continue;
  let remaining=days,need=dailyNeed(u);
  const fed=Math.min(remaining,Math.floor(u.supplies/need));
  u.supplies-=fed*need;remaining-=fed;
  while(remaining>0&&(u.active||u.wounded)){
   need=dailyNeed(u);const paid=Math.min(need,u.supplies);u.supplies-=paid;
   if(paid<need){
    u.morale=Math.max(0,u.morale-10);
    // Underfed formations lose personnel through desertion and untreated wounds,
    // preserving the same finite roster. This is not named-actor damage.
    const gone=Math.min(u.active,Math.max(1,Math.ceil(u.active/100))),lost=Math.min(u.wounded,Math.max(1,Math.ceil(u.wounded/50)));
    u.active-=gone;u.deserted+=gone;u.wounded-=lost;u.dead+=lost;
   }
   remaining--;
  }
  u.revision=n.revision;
 }
}
export function projectedMilitary(s,seconds){
 if(!s.militaryUnits&&!s.civilianSettlements||!Number.isSafeInteger(s.time+seconds))return s;
 if(Math.floor((s.time+seconds)/DAY)===Math.floor(s.time/DAY))return {...s,time:s.time+seconds};
 const n={...s,time:s.time+seconds,revision:s.revision+1,militaryUnits:structuredClone(s.militaryUnits),civilianSettlements:structuredClone(s.civilianSettlements),...(s.civilianSettlements?{goods:{...s.goods,stocks:{...s.goods.stocks,...Object.fromEntries(Object.keys(s.civilianSettlements).map(k=>[k,{...s.goods.stocks[k]}]))}}}:{})};
 advanceMilitary(s,n);return n;
}
import {ownerAt} from './military-territory.mjs';
export function depotAccess(s,u,depot){
 return depot?.org===u.org&&depot.location===u.location&&(!ownerAt(s,depot.location)||ownerAt(s,depot.location)===u.org);
}
export function prepareDepot(s,q,t,u){
 const p=t.warfare,d=s.militaryDepots?.[p.depot],stock=s.goods?.stocks[p.depot],a=q.actorId;
 if(!d||!depotAccess(s,u,d)||!permitted(s,u.org,a,'treasury'))return {reason:'military-depot-access'};
 if(p.kind==='stock-depot'){
  if(u.home!==undefined&&d.location!==u.home)return {reason:'military-supply-location'};
  const source=s.goods?.stocks[u.org],used=Object.values(stock).reduce((a,b)=>a+b,0);
  if((source?.[u.supplyItem]??0)<p.amount||used>d.capacity-p.amount)return {reason:'military-supply'};
 }else if((stock[u.supplyItem]??0)<p.amount||u.supplies>STOCK-p.amount)return {reason:'military-supply'};
 return {p,certain:true};
}
function debit(stock,item,n){const left=stock[item]-n;if(left)stock[item]=left;else delete stock[item];}
export function applyDepot(s,u,p){
 const stock=s.goods.stocks[p.depot],item=u.supplyItem;
 if(p.kind==='stock-depot'){
  debit(s.goods.stocks[u.org],item,p.amount);stock[item]=(stock[item]??0)+p.amount;
 }else{debit(stock,item,p.amount);u.supplies+=p.amount;}
 s.militaryDepots[p.depot].revision=s.revision;
 return {depot:p.depot,transferred:p.amount};
}
export function depotView(s,a){return Object.entries(s.militaryDepots??{}).filter(([,d])=>member(s,d.org,a)).map(([id,d])=>({id,...d,stock:{...s.goods.stocks[id]}}));}

export function validConvoy(s,t){
 const p=t.warfare,a=s.militaryDepots?.[p.source],b=s.militaryDepots?.[p.destination],r=s.targets[p.route];
 return only(p,['kind','campaign','source','destination','route','item','amount'])&&own(s.militaryDepots,p.source)&&own(s.militaryDepots,p.destination)&&p.source!==p.destination&&a.org===b.org&&s.militaryCampaigns[p.campaign].sides.includes(a.org)&&r?.travel&&!r.dimensionalGateAccess&&r.location===a.location&&t.location===a.location&&r.travel.to===b.location&&t.context.seconds>=r.travel.seconds&&t.context.cost>=r.travel.cost&&s.goods?.items[p.item]?.kind==='food'&&int(p.amount,1,STOCK);
}
export function prepareConvoy(s,q,t,departure=s){
 const p=t.warfare,a=s.militaryDepots[p.source],b=s.militaryDepots[p.destination],actor=s.actors[q.actorId],route=s.targets[p.route];
 if(!permitted(s,a.org,q.actorId,'treasury')||actor.location!==a.location||[a,b].some(d=>ownerAt(s,d.location)&&ownerAt(s,d.location)!==d.org))return {reason:'military-depot-access'};
 const access=prepareTreatyAccess(s,route,q.actorId);if(access?.reason)return access;
 const travel=prepareTravel(actor,route,departure);if(travel.reason)return travel;
 const from=s.goods.stocks[p.source],to=s.goods.stocks[p.destination],used=Object.values(to).reduce((x,y)=>x+y,0);
 if((from[p.item]??0)<p.amount||used>b.capacity-p.amount)return {reason:'military-supply'};
 return {p,certain:true,travel};
}
export function applyConvoy(s,p){
 const from=s.goods.stocks[p.source],to=s.goods.stocks[p.destination];
 debit(from,p.item,p.amount);to[p.item]=(to[p.item]??0)+p.amount;
 s.militaryDepots[p.source].revision=s.revision;s.militaryDepots[p.destination].revision=s.revision;
 return {kind:p.kind,campaign:p.campaign,source:p.source,destination:p.destination,item:p.item,transferred:p.amount};
}
