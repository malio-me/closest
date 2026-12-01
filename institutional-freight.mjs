import {createHash} from 'node:crypto';
import {equipmentCondition} from './crafted-equipment.mjs';
import {annihilatedLocation} from './world-scope.mjs';
import {deceased} from './lifecycle.mjs';
// Stocks remain in the existing goods ledger. A shipment has custody, not
// a second inventory or an independent source of goods.
export const freightManagement=['dispatch-freight','issue-stock','store-stock'];
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const positive=x=>Number.isSafeInteger(x)&&x>0;
const only=(x,ks)=>rec(x)&&Object.keys(x).length===ks.length&&Object.keys(x).every(k=>ks.includes(k));
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0,32);
const alive=(s,a)=>!!s.actors[a]?.living?.health.hp&&!deceased(s,a);
const usable=(s,o,office)=>!!o.offices?.[office]&&!annihilatedLocation(s,o.offices[office].location)&&(equipmentCondition(s,office)?.remaining??1)>0;
const validItem=(s,k)=>id(k)&&!!s.goods?.items[k]&&!s.goods.items[k].creationRecord?.facility;
const depotId=(org,office)=>'branch-depot-'+hash([org,office]);
const receipt=(s,revision)=>Object.values(s.history??{}).find(h=>h.result?.revision===revision)?.result?.institution;
const balance=(s,stock,item)=>s.goods?.stocks[stock]?.[item]??0;
const available=(s,k)=>!own(s.world.entities,k)&&!own(s.goods.stocks,k)&&!own(s.actors,k)&&!own(s.economy.balances,k)&&!own(s.targets,k);
function storage(s,org,o,office){
 if(o.offices?.[office]?.office==='headquarters')return org;
 return o.logistics?.depots[office]??depotId(org,office);
}
// Legacy unassigned worksites retain their existing stock account.
 // An established branch never silently draws on headquarters.
export function institutionalStockAt(s,org,location){
 const o=s.organisations?.[org];
 const office=Object.entries(o?.offices??{}).find(([,x])=>x.location===location);
 if(!office)return org;
 return storage(s,org,o,office[0]);
}
export function localInstitutionalStorage(s,org,location){
 const o=s.organisations?.[org],office=Object.entries(o?.offices??{}).find(([,x])=>x.location===location);
 return !office||usable(s,o,office[0]);
}
function transfer(s,from,to,item,quantity){
 const source=s.goods.stocks[from],destination=s.goods.stocks[to];
 const remainder=source[item]-quantity;if(remainder)source[item]=remainder;else delete source[item];
 destination[item]=(destination[item]??0)+quantity;
}
function createStorage(s,key,kind,name,org){
 s.world.entities[key]={kind,name,summary:'Institutional logistics custody for '+s.world.entities[org].name+'.',links:[{kind:'entity',id:org}],revision:s.revision};
 s.goods.stocks[key]={};
}
function ensureStorage(s,org,o,office){
 const key=storage(s,org,o,office);
 if(!own(s.goods.stocks,key)){
  createStorage(s,key,'branch-depot',o.offices[office].name+' stock',org);
  (o.logistics??={depots:{},shipments:{}}).depots[office]=key;
 }
 return key;
}
export function validFreightInputs(intent,x){
 return intent==='dispatch-freight'?only(x,['from','to','item','quantity'])&&id(x.from)&&id(x.to)&&x.from!==x.to&&id(x.item)&&positive(x.quantity):freightManagement.includes(intent)&&only(x,['depot','item','quantity'])&&id(x.depot)&&id(x.item)&&positive(x.quantity);
}
export function validateFreight(s,org,o){
 const l=o.logistics;if(l===undefined)return;
 if(!only(l,['depots','shipments'])||!rec(l.depots)||!rec(l.shipments))throw Error('invalid institutional logistics');
 for(const [office,key] of Object.entries(l.depots)){
  if(o.offices?.[office]?.office!=='branch'||key!==depotId(org,office)||s.world.entities[key]?.kind!=='branch-depot'||!own(s.goods?.stocks,key)||own(s.economy.balances,key))throw Error('invalid branch depot');
 }
 for(const [key,x] of Object.entries(l.shipments)){
  if(!id(key)||!only(x,['from','to','item','quantity','carrier','revision','status','delivered'])||key!=='freight-'+hash([org,x.carrier,x.revision])||!own(o.offices,x.from)||!own(o.offices,x.to)||x.from===x.to||!validItem(s,x.item)||!positive(x.quantity)||!own(s.actors,x.carrier)||!positive(x.revision)||x.revision>s.revision||!['in-transit','delivered'].includes(x.status)||s.world.entities[key]?.kind!=='institutional-freight'||!own(s.goods.stocks,key)||own(s.economy.balances,key))throw Error('invalid shipment');
  const dispatch=receipt(s,x.revision);
  if(dispatch?.kind!=='dispatch-freight'||dispatch.id!==org||dispatch.shipment!==key||dispatch.item!==x.item||dispatch.quantity!==x.quantity||dispatch.from!==x.from||dispatch.to!==x.to||dispatch.carrier!==x.carrier)throw Error('invalid shipment provenance');
  const cargo=s.goods.stocks[key],target=s.targets[key+'-deliver'];
  if(target?.location!==o.offices[x.to].location||target.organisation?.kind!=='deliver-freight'||target.organisation.id!==org||target.organisation.shipment!==key)throw Error('invalid freight delivery');
  if(x.status==='in-transit'){
   if(x.delivered!==null||Object.keys(cargo).length!==1||cargo[x.item]!==x.quantity||target.organisation.uses!==1)throw Error('invalid shipment cargo');
  }else{
   const delivered=receipt(s,x.delivered);
   if(!positive(x.delivered)||x.delivered<=x.revision||x.delivered>s.revision||delivered?.kind!=='deliver-freight'||delivered.shipment!==key||delivered.id!==org||Object.keys(cargo).length||target.organisation.uses!==0)throw Error('invalid delivered shipment');
  }
 }
}
export function prepareFreight(s,q,p,o,location){
 const org=p.id,a=q.actorId,action={cost:p.cost,seconds:p.seconds,dc:0},role=o.roles[o.members[a]?.role];
 if(p.kind==='deliver-freight'){
  const x=o.logistics?.shipments[p.shipment];
  if(!x||x.status!=='in-transit'||x.carrier!==a||!alive(s,a)||!usable(s,o,x.to)||o.offices[x.to].location!==location)return {reason:'freight-unavailable'};
  const to=storage(s,org,o,x.to);
  if(!own(s.goods.stocks,to)&&!available(s,to)||!Number.isSafeInteger(balance(s,to,x.item)+x.quantity))return {reason:'stock'};
  return {p,action,freight:{kind:p.kind,key:p.shipment}};
 }
 if(!role?.permissions.includes('treasury')||!role.permissions.includes('appoint'))return {reason:'organisation-authority'};
 if(!validItem(s,p.item))return {reason:'stock'};
 if(p.kind==='dispatch-freight'){
  if(!usable(s,o,p.from)||!usable(s,o,p.to)||o.offices[p.from].location!==location)return {reason:'freight-unavailable'};
  const source=storage(s,org,o,p.from),key='freight-'+hash([org,a,s.revision+1]);
  if(!available(s,key)||!available(s,key+'-deliver')||own(o.logistics?.shipments,key))return {reason:'freight-unavailable'};
  if(balance(s,source,p.item)<p.quantity)return {reason:'stock'};
  return {p,action,freight:{kind:p.kind,key,source}};
 }
 if(!usable(s,o,p.depot)||o.offices[p.depot].location!==location||!own(s.goods.stocks,a))return {reason:'freight-unavailable'};
 const depot=storage(s,org,o,p.depot),from=p.kind==='issue-stock'?depot:a,to=p.kind==='issue-stock'?a:depot;
 if(!own(s.goods.stocks,depot)&&!available(s,depot)||balance(s,from,p.item)<p.quantity||!Number.isSafeInteger(balance(s,to,p.item)+p.quantity))return {reason:'stock'};
 return {p,action,freight:{kind:p.kind,from,to}};
}
export function applyFreight(s,q,p,o,f){
 const org=p.id,a=q.actorId,result={id:org,kind:p.kind,coinDelta:0};
 if(p.kind==='dispatch-freight'){
  const l=o.logistics??={depots:{},shipments:{}},key=f.key;
  createStorage(s,key,'institutional-freight','Freight shipment',org);
  transfer(s,f.source,key,p.item,p.quantity);
  l.shipments[key]={from:p.from,to:p.to,item:p.item,quantity:p.quantity,carrier:a,revision:s.revision,status:'in-transit',delivered:null};
  s.targets[key+'-deliver']={location:o.offices[p.to].location,progress:0,organisation:{id:org,kind:'deliver-freight',shipment:key,seconds:3,cost:0,uses:1}};
  return {...result,shipment:key,item:p.item,quantity:p.quantity,from:p.from,to:p.to,carrier:a};
 }
 if(p.kind==='deliver-freight'){
  const x=o.logistics.shipments[f.key],depot=ensureStorage(s,org,o,x.to);
  transfer(s,f.key,depot,x.item,x.quantity);x.status='delivered';x.delivered=s.revision;
  return {...result,shipment:f.key,item:x.item,quantity:x.quantity,depot:x.to};
 }
 ensureStorage(s,org,o,p.depot);transfer(s,f.from,f.to,p.item,p.quantity);
 return {...result,depot:p.depot,item:p.item,quantity:p.quantity};
}
export function freightView(s,org,o,a,manager){
 const local=s.actors[a].location;
 return {depots:manager?Object.entries(o.offices??{}).filter(([,x])=>x.location===local).map(([office,x])=>({office,name:x.name,stock:structuredClone(s.goods?.stocks[storage(s,org,o,office)]??{})})):[],shipments:Object.entries(o.logistics?.shipments??{}).filter(([,x])=>manager||x.carrier===a).map(([shipment,x])=>({shipment,...structuredClone(x),deliveryTarget:shipment+'-deliver'}))};
}
export function freightGoals(s,a){
 const actor=s.actors[a];if(!actor?.agency||!alive(s,a))return [];
 return Object.values(s.organisations??{}).flatMap(o=>Object.entries(o.logistics?.shipments??{}).filter(([,x])=>x.status==='in-transit'&&x.carrier===a&&usable(s,o,x.to)).map(([key])=>({id:key,targetId:key+'-deliver',intent:'deliver-freight',source:'freight',motive:'duty',priority:70,repeat:false,done:false})));
}
export function protectedFreightStock(s,key){return ['branch-depot','institutional-freight'].includes(s.world?.entities?.[key]?.kind);}
