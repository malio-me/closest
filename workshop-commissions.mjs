// A local commission authorises a fixed price, not a withdrawal or a loan.
// Settlement and delivery occur atomically on successful individual manufacture.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const positive=x=>Number.isSafeInteger(x)&&x>0;
const alive=(s,a)=>s.actors[a]?.living?.health.hp>0;
const local=(s,a,loc)=>alive(s,a)&&s.actors[a].location===loc;
function definition(s,id){const t=s.targets[id],p=t?.goods;return p?.kind==='commission'?{t,p,work:s.targets[p.commission?.work]}:null;}
function invalid(){throw Error('invalid workshop commission');}
export function validateCommissions(s){
 for(const [id,t] of Object.entries(s.targets)){
  const p=t.goods;if(!p)continue;
  if(p.kind==='commission'){
   const c=p.commission,w=s.targets[c?.work],g=w?.goods,r=s.goods?.recipes[g?.recipe];
   if(!only(c,['work','price','minimumQuality'])||c.minimumQuality!==undefined&&(!positive(c.minimumQuality)||c.minimumQuality>100)||typeof c.work!=='string'||!positive(c.price)||g?.kind!=='craft'||g.order!==id||!g.institution||w.location!==t.location||!r?.creation||r.creation.process||r.creation.facility||p.dc!==0||p.uses>1||t.affiliation||['institution','item','vendor','recipe','quantity','price','order'].some(k=>own(p,k)))invalid();
  }else if(own(p,'commission'))invalid();
  if(p.kind==='cancel-commission'||own(p,'order')){
   const d=definition(s,p.order);
   if(!d||t.location!==d.t.location||!(p.kind==='craft'&&d.p.commission.work===id&&p.institution||p.kind==='cancel-commission'&&p.dc===0&&!t.affiliation&&!['institution','item','vendor','recipe','quantity','price'].some(k=>own(p,k))))invalid();
  }
 }
 const ledger=s.goods?.commissions;if(ledger===undefined)return;
 if(!rec(ledger))invalid();
 const delivered=new Set();
 for(const [id,x] of Object.entries(ledger)){
  const d=definition(s,id);
  if(!d||!only(x,['customer','placed','status','item','maker','completed'])||!s.actors[x.customer]?.living||!own(s.economy?.balances,x.customer)||!own(s.goods.stocks,x.customer)||!positive(x.placed)||x.placed>s.revision||!['open','cancelled','complete'].includes(x.status)||d.p.uses!==0)invalid();
  if(x.status==='complete'){
   const cr=s.goods.items[x.item]?.creationRecord;
   if(!cr||cr.design!==d.work.goods.recipe||cr.maker!==x.maker||cr.institution!==d.work.goods.institution.id||cr.quality<(d.p.commission.minimumQuality??1)||x.maker===x.customer||cr.revision!==x.completed||x.completed<=x.placed||delivered.has(x.item))invalid();
   delivered.add(x.item);
  }else if(['item','maker','completed'].some(k=>own(x,k)))invalid();
 }
}
export function prepareCommission(s,q,t){
 const p=t.goods,a=q.actorId;
 if(!own(s.goods.stocks,a)||!own(s.economy?.balances,a))return {reason:'inventory-unavailable'};
 if(p.kind==='commission'){
  if(s.goods.commissions?.[q.targetId])return {reason:'commission-unavailable'};
  if(s.economy.balances[a]<p.commission.price)return {reason:'funds'};
  return {commissionAction:{kind:p.kind,id:q.targetId,customer:a}};
 }
 const x=s.goods.commissions?.[p.order];
 if(x?.status!=='open'||x.customer!==a)return {reason:'commission-unavailable'};
 return {commissionAction:{kind:p.kind,id:p.order,customer:a}};
}
export function prepareCommissionSale(s,q,t){
 const p=t.goods;if(p.order===undefined)return null;
 const d=definition(s,p.order),x=s.goods.commissions?.[p.order],worker=q.actorId,org=p.institution.id,wage=p.institution.wage,price=d.p.commission.price,b=s.economy.balances;
 if(x?.status!=='open'||x.customer===worker||!local(s,x.customer,t.location))return {reason:'commission-unavailable'};
 if(b[x.customer]<price||b[org]<wage||!Number.isSafeInteger(b[org]-wage+price)||!own(b,worker)||!Number.isSafeInteger(b[worker]+wage))return {reason:'funds'};
 return {id:p.order,customer:x.customer,price,minimumQuality:d.p.commission.minimumQuality??1};
}
export function applyCommissionAction(s,plan){
 const {kind,id,customer}=plan;
 const ledger=s.goods.commissions??={};
 if(kind==='commission')ledger[id]={customer,placed:s.revision,status:'open'};else ledger[id].status='cancelled';
 return {id,...ledger[id]};
}
export function settleCommission(s,q,plan,made,org){
 const {id,customer,price,minimumQuality}=plan;
 if(made.record.quality<minimumQuality)return {id,customer,status:'open',declinedItem:made.key,quality:made.record.quality,minimumQuality};
 s.economy.balances[customer]-=price;s.economy.balances[org]+=price;
 s.goods.stocks[customer][made.key]=made.quantity;
 const x=s.goods.commissions[id];Object.assign(x,{status:'complete',item:made.key,maker:q.actorId,completed:s.revision});
 return {id,...x,price};
}
export function commissionView(s,a){
 const orders=Object.entries(s.goods?.commissions??{}).filter(([id,x])=>{
  const d=definition(s,id),o=s.organisations[d.work.goods.institution.id],role=o.members[a]?.role;
  return x.customer===a||d.work.affiliation.roles.includes(role);
 }).map(([id,x])=>({id,...x,price:s.targets[id].goods.commission.price,minimumQuality:s.targets[id].goods.commission.minimumQuality??1,work:s.targets[id].goods.commission.work}));
 return orders.length?{commissions:orders}:{};
}
