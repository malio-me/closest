import {createHash} from 'node:crypto';
import {equipmentCondition} from './crafted-equipment.mjs';
import {annihilatedLocation} from './world-scope.mjs';
import {deceased} from './lifecycle.mjs';
// Stocks remain in the existing goods ledger. A shipment has custody, not
// a second inventory or an independent source of goods.
export const freightManagement=['dispatch-freight','issue-stock','store-stock','offer-freight','recover-freight','configure-supply'];
export const freightResponses=['deliver-freight','accept-freight','decline-freight'];
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const positive=x=>Number.isSafeInteger(x)&&x>0;
const uint=x=>Number.isSafeInteger(x)&&x>=0;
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
const supplyKey=x=>'supply-'+hash([x.from,x.to,x.item]);
function validSupplyInput(x){
 return only(x,['from','to','item','desired','reserve','batch','courier','wage'])&&id(x.from)&&id(x.to)&&x.from!==x.to&&id(x.item)&&uint(x.desired)&&uint(x.reserve)&&positive(x.batch)&&uint(x.wage)&&(x.courier===null?x.wage===0:id(x.courier)&&x.wage>0);
}
function validSupply(s,o,x){
 return validSupplyInput(x)&&own(o.offices,x.from)&&own(o.offices,x.to)&&validItem(s,x.item)&&(x.courier===null||own(s.actors,x.courier)&&own(s.economy.balances,x.courier));
}
export function validFreightInputs(intent,x){
 if(intent==='configure-supply')return validSupplyInput(x);
 if(intent==='offer-freight')return only(x,['from','to','item','quantity','courier','wage'])&&id(x.from)&&id(x.to)&&x.from!==x.to&&id(x.item)&&positive(x.quantity)&&id(x.courier)&&positive(x.wage);
 if(intent==='recover-freight')return only(x,['shipment'])&&id(x.shipment);
 return intent==='dispatch-freight'?only(x,['from','to','item','quantity'])&&id(x.from)&&id(x.to)&&x.from!==x.to&&id(x.item)&&positive(x.quantity):freightManagement.includes(intent)&&only(x,['depot','item','quantity'])&&id(x.depot)&&id(x.item)&&positive(x.quantity);
}
export function validateFreight(s,org,o){
 const l=o.logistics;if(l===undefined)return;
 if(!rec(l)||Object.keys(l).some(k=>!['depots','shipments','offers','supply'].includes(k))||!rec(l.depots)||!rec(l.shipments)||l.offers!==undefined&&!rec(l.offers)||l.supply!==undefined&&!rec(l.supply))throw Error('invalid institutional logistics');
 if(Object.keys(l.supply??{}).length>32)throw Error('too many supply policies');
 for(const [key,x] of Object.entries(l.supply??{})){
  const {revision,...terms}=x;
  if(!validSupply(s,o,terms)||!terms.desired||key!==supplyKey(terms)||!positive(revision)||revision>s.revision)throw Error('invalid supply policy');
  const result=receipt(s,revision);
  if(result?.kind!=='configure-supply'||result.id!==org||result.route!==key||JSON.stringify(result.policy)!==JSON.stringify(terms))throw Error('invalid supply policy provenance');
 }
 for(const [office,key] of Object.entries(l.depots)){
  if(o.offices?.[office]?.office!=='branch'||key!==depotId(org,office)||s.world.entities[key]?.kind!=='branch-depot'||!own(s.goods?.stocks,key)||own(s.economy.balances,key))throw Error('invalid branch depot');
 }
 for(const [key,x] of Object.entries(l.offers??{})){
  if(!only(x,['from','to','item','quantity','courier','wage','manager','revision','status','changed'])||key!=='freight-offer-'+hash([org,x.manager,x.revision])||!own(o.offices,x.from)||!own(o.offices,x.to)||x.from===x.to||!validItem(s,x.item)||!positive(x.quantity)||!positive(x.wage)||!own(s.actors,x.courier)||!own(s.actors,x.manager)||x.courier===x.manager||!positive(x.revision)||x.revision>s.revision||!['offered','accepted','declined','withdrawn'].includes(x.status))throw Error('invalid freight offer');
  const original=receipt(s,x.revision);
  if(original?.kind!=='offer-freight'||original.id!==org||original.offer!==key||original.courier!==x.courier||original.wage!==x.wage||original.from!==x.from||original.to!==x.to||original.item!==x.item||original.quantity!==x.quantity)throw Error('invalid freight offer provenance');
  if(x.status==='offered'?x.changed!==null:!positive(x.changed)||x.changed<=x.revision||x.changed>s.revision)throw Error('invalid freight offer decision');
  if(x.status!=='offered'){const change=receipt(s,x.changed);if(change?.id!==org||change.offer!==key||change.kind!==(x.status==='accepted'?'accept-freight':x.status==='declined'?'decline-freight':'recover-freight'))throw Error('invalid freight offer receipt');}
  for(const kind of ['accept-freight','decline-freight']){const t=s.targets[key+'-'+kind];if(t?.location!==o.offices[x.from].location||t.organisation?.kind!==kind||t.organisation.id!==org||t.organisation.offer!==key||t.organisation.uses!==(x.status==='offered'?1:0))throw Error('invalid freight offer control');}
 }
 for(const [key,x] of Object.entries(l.shipments)){
  if(!id(key)||!rec(x)||Object.keys(x).some(k=>!['from','to','item','quantity','carrier','revision','status','delivered','offer','wage','recovered'].includes(k))||key!=='freight-'+hash([org,x.carrier,x.revision])||!own(o.offices,x.from)||!own(o.offices,x.to)||x.from===x.to||!validItem(s,x.item)||!positive(x.quantity)||!own(s.actors,x.carrier)||!positive(x.revision)||x.revision>s.revision||!['in-transit','delivered','recovered'].includes(x.status)||s.world.entities[key]?.kind!=='institutional-freight'||!own(s.goods.stocks,key)||own(s.economy.balances,key))throw Error('invalid shipment');
  const dispatch=receipt(s,x.revision);
  if(dispatch?.kind!==(x.offer?'accept-freight':'dispatch-freight')||dispatch.id!==org||dispatch.shipment!==key||dispatch.item!==x.item||dispatch.quantity!==x.quantity||dispatch.from!==x.from||dispatch.to!==x.to||dispatch.carrier!==x.carrier)throw Error('invalid shipment provenance');
  if(x.offer){const offer=l.offers?.[x.offer];if(!offer||offer.status!=='accepted'||offer.changed!==x.revision||offer.courier!==x.carrier||offer.wage!==x.wage||dispatch.offer!==x.offer||!positive(x.wage))throw Error('invalid hired shipment');}else if(own(x,'wage'))throw Error('invalid freight wage');
  const cargo=s.goods.stocks[key],target=s.targets[key+'-deliver'];
  if(target?.location!==o.offices[x.to].location||target.organisation?.kind!=='deliver-freight'||target.organisation.id!==org||target.organisation.shipment!==key)throw Error('invalid freight delivery');
  if(x.status==='in-transit'){
   if(x.delivered!==null||Object.keys(cargo).length!==1||cargo[x.item]!==x.quantity||target.organisation.uses!==1)throw Error('invalid shipment cargo');
  }else if(x.status==='recovered'){
   const recovered=receipt(s,x.recovered);
   if(x.delivered!==null||!positive(x.recovered)||x.recovered<=x.revision||x.recovered>s.revision||recovered?.kind!=='recover-freight'||recovered.id!==org||recovered.shipment!==key||Object.keys(cargo).length||target.organisation.uses!==0)throw Error('invalid recovered cargo');
  }else{
   const delivered=receipt(s,x.delivered);
   if(!positive(x.delivered)||x.delivered<=x.revision||x.delivered>s.revision||delivered?.kind!=='deliver-freight'||delivered.shipment!==key||delivered.id!==org||Object.keys(cargo).length||target.organisation.uses!==0)throw Error('invalid delivered shipment');
  }
 }
}
export function prepareFreight(s,q,p,o,location){
 const org=p.id,a=q.actorId,action={cost:p.cost,seconds:p.seconds,dc:0},role=o.roles[o.members[a]?.role];
 if(['accept-freight','decline-freight'].includes(p.kind)){
  const x=o.logistics?.offers?.[p.offer];
  if(!x||x.status!=='offered'||x.courier!==a||!alive(s,a)||o.offices[x.from].location!==location)return {reason:'freight-unavailable'};
  if(p.kind==='decline-freight')return {p,action,freight:{kind:p.kind,key:p.offer}};
  const manager=o.roles[o.members[x.manager]?.role],source=storage(s,org,o,x.from),key='freight-'+hash([org,a,s.revision+1]),b=s.economy.balances;
  if(!alive(s,x.manager)||!manager?.permissions.includes('appoint')||!manager.permissions.includes('treasury')||!usable(s,o,x.from)||!usable(s,o,x.to)||!available(s,key)||!available(s,key+'-deliver')||balance(s,source,x.item)<x.quantity)return {reason:'freight-unavailable'};
  if(!own(b,a)||b[org]<x.wage||!Number.isSafeInteger(b[a]+x.wage))return {reason:'funds'};
  return {p,action,freight:{kind:p.kind,key,source}};
 }
 if(p.kind==='deliver-freight'){
  const x=o.logistics?.shipments[p.shipment];
  if(!x||x.status!=='in-transit'||x.carrier!==a||!alive(s,a)||!usable(s,o,x.to)||o.offices[x.to].location!==location)return {reason:'freight-unavailable'};
  const to=storage(s,org,o,x.to),b=s.economy.balances;
  if(x.wage&&(!own(b,a)||b[org]<x.wage||!Number.isSafeInteger(b[a]+x.wage)))return {reason:'funds'};
  if(!own(s.goods.stocks,to)&&!available(s,to)||!Number.isSafeInteger(balance(s,to,x.item)+x.quantity))return {reason:'stock'};
  return {p,action,freight:{kind:p.kind,key:p.shipment}};
 }
 if(!role?.permissions.includes('treasury')||!role.permissions.includes('appoint'))return {reason:'organisation-authority'};
 if(p.kind==='configure-supply'){
  const {from,to,item,desired,reserve,batch,courier,wage}=p,terms={from,to,item,desired,reserve,batch,courier,wage},key=supplyKey(terms);
  if(!validSupply(s,o,terms)||!usable(s,o,from)||o.offices[from].location!==location||courier===a||(!desired&&!own(o.logistics?.supply,key))||desired&&!own(o.logistics?.supply,key)&&Object.keys(o.logistics?.supply??{}).length>=32)return {reason:'supply-policy'};
  return {p,action,freight:{kind:p.kind,key,terms}};
 }
 if(p.kind==='recover-freight'){
  const offer=o.logistics?.offers?.[p.shipment],x=o.logistics?.shipments[p.shipment];
  if(offer?.status==='offered'&&o.offices[offer.from].location===location)return {p,action,freight:{kind:p.kind,key:p.shipment,withdraw:true}};
  if(!x||x.status!=='in-transit'||!(x.carrier===a||!alive(s,x.carrier))||s.actors[x.carrier].location!==location)return {reason:'freight-unavailable'};
  const office=Object.keys(o.offices).find(k=>o.offices[k].location===location&&usable(s,o,k));
  if(!office)return {reason:'freight-unavailable'};
  const depot=storage(s,org,o,office);
  if(!own(s.goods.stocks,depot)&&!available(s,depot)||!Number.isSafeInteger(balance(s,depot,x.item)+x.quantity))return {reason:'stock'};
  return {p,action,freight:{kind:p.kind,key:p.shipment,office}};
 }
 if(!validItem(s,p.item))return {reason:'stock'};
 if(p.kind==='offer-freight'){
  if(!usable(s,o,p.from)||!usable(s,o,p.to)||o.offices[p.from].location!==location||p.courier===a||!alive(s,p.courier)||s.actors[p.courier].location!==location||!own(s.economy.balances,p.courier))return {reason:'freight-unavailable'};
  const key='freight-offer-'+hash([org,a,s.revision+1]),source=storage(s,org,o,p.from);
  if(own(o.logistics?.offers,key)||['accept-freight','decline-freight'].some(kind=>!available(s,key+'-'+kind))||balance(s,source,p.item)<p.quantity)return {reason:'stock'};
  if(s.economy.balances[org]<p.wage)return {reason:'funds'};
  return {p,action,freight:{kind:p.kind,key}};
 }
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
 if(p.kind==='configure-supply'){
  const l=o.logistics??={depots:{},shipments:{}},policies=l.supply??={};
  if(f.terms.desired)policies[f.key]={...f.terms,revision:s.revision};else delete policies[f.key];
  return {...result,route:f.key,policy:f.terms};
 }
 if(p.kind==='offer-freight'){
  const l=o.logistics??={depots:{},shipments:{}},key=f.key;
  (l.offers??={})[key]={from:p.from,to:p.to,item:p.item,quantity:p.quantity,courier:p.courier,wage:p.wage,manager:a,revision:s.revision,status:'offered',changed:null};
  for(const kind of ['accept-freight','decline-freight'])s.targets[key+'-'+kind]={location:o.offices[p.from].location,progress:0,organisation:{id:org,kind,offer:key,seconds:3,cost:0,uses:1}};
  return {...result,offer:key,from:p.from,to:p.to,item:p.item,quantity:p.quantity,courier:p.courier,wage:p.wage};
 }
 if(p.kind==='recover-freight'&&f.withdraw||p.kind==='decline-freight'||p.kind==='accept-freight'){
  const offer=p.kind==='recover-freight'?f.key:p.offer,x=o.logistics.offers[offer];
  x.status=p.kind==='accept-freight'?'accepted':p.kind==='decline-freight'?'declined':'withdrawn';x.changed=s.revision;
  for(const kind of ['accept-freight','decline-freight'])s.targets[offer+'-'+kind].organisation.uses=0;
  if(p.kind!=='accept-freight')return {...result,offer,status:x.status};
  const key=f.key;
  createStorage(s,key,'institutional-freight','Hired freight shipment',org);
  transfer(s,f.source,key,x.item,x.quantity);
  o.logistics.shipments[key]={from:x.from,to:x.to,item:x.item,quantity:x.quantity,carrier:a,revision:s.revision,status:'in-transit',delivered:null,offer,wage:x.wage};
  s.targets[key+'-deliver']={location:o.offices[x.to].location,progress:0,organisation:{id:org,kind:'deliver-freight',shipment:key,seconds:3,cost:0,uses:1}};
  return {...result,offer,shipment:key,item:x.item,quantity:x.quantity,from:x.from,to:x.to,carrier:a,wage:x.wage};
 }
 if(p.kind==='recover-freight'){
  const x=o.logistics.shipments[f.key],depot=ensureStorage(s,org,o,f.office);
  transfer(s,f.key,depot,x.item,x.quantity);x.status='recovered';x.recovered=s.revision;s.targets[f.key+'-deliver'].organisation.uses=0;
  return {...result,shipment:f.key,item:x.item,quantity:x.quantity,depot:f.office};
 }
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
  if(x.wage){s.economy.balances[org]-=x.wage;s.economy.balances[a]+=x.wage;}
  return {...result,shipment:f.key,item:x.item,quantity:x.quantity,depot:x.to,...(x.wage?{coinDelta:x.wage,treasuryDelta:-x.wage}:{})};
 }
 ensureStorage(s,org,o,p.depot);transfer(s,f.from,f.to,p.item,p.quantity);
 return {...result,depot:p.depot,item:p.item,quantity:p.quantity};
}
// Shared institutional stock/dispatch records are used only by authorised
// managers, and only on explicitly configured routes. No general remote
// inventory or hidden vendor inspection is introduced.
function routeDemand(s,org,o,x){
 const pending=Object.values(o.logistics?.offers??{}).filter(y=>y.status==='offered'),transit=Object.values(o.logistics?.shipments??{}).filter(y=>y.status==='in-transit');
 const inbound=[...pending,...transit].filter(y=>y.to===x.to&&y.item===x.item).reduce((sum,y)=>sum+y.quantity,0);
 const reserved=pending.filter(y=>y.from===x.from&&y.item===x.item).reduce((sum,y)=>sum+y.quantity,0);
 const source=balance(s,storage(s,org,o,x.from),x.item),destination=balance(s,storage(s,org,o,x.to),x.item);
 const quantity=Math.max(0,Math.min(x.batch,source-x.reserve-reserved,x.desired-destination-inbound));
 return {source,destination,inbound,reserved,quantity};
}
export function freightView(s,org,o,a,manager){
 const local=s.actors[a].location;
 return {supply:manager?Object.entries(o.logistics?.supply??{}).map(([route,x])=>({route,...structuredClone(x),...routeDemand(s,org,o,x)})):[],offers:Object.entries(o.logistics?.offers??{}).filter(([,x])=>manager||x.courier===a).map(([offer,x])=>({offer,...structuredClone(x)})),depots:manager?Object.entries(o.offices??{}).filter(([,x])=>x.location===local).map(([office,x])=>({office,name:x.name,stock:structuredClone(s.goods?.stocks[storage(s,org,o,office)]??{})})):[],shipments:Object.entries(o.logistics?.shipments??{}).filter(([,x])=>manager||x.carrier===a).map(([shipment,x])=>({shipment,...structuredClone(x),deliveryTarget:shipment+'-deliver'}))};
}
export function freightGoals(s,a){
 const actor=s.actors[a];if(!actor?.agency||!alive(s,a))return [];
 const out=[];
 for(const [org,o] of Object.entries(s.organisations??{})){
  for(const [key,x] of Object.entries(o.logistics?.offers??{})){
   if(x.status!=='offered'||x.courier!==a||o.offices[x.from].location!==actor.location)continue;
   const p=actor.agency.personality,rel=actor.agency.relationships[x.manager],willing=p.diligence+p.ambition+Math.min(30,x.wage*5)+Math.max(0,rel?.trust??0)>=p.caution+65+Math.max(0,rel?.resentment??0);
   const target=s.targets[key+'-accept-freight'],feasible=!prepareFreight(s,{actorId:a},target.organisation,o,target.location).reason;
   const intent=willing&&feasible?'accept-freight':'decline-freight';
   out.push({id:key+'-'+intent,targetId:key+'-'+intent,intent,source:'freight',motive:'duty',priority:60,repeat:false,done:false});
  }
  for(const [key,x] of Object.entries(o.logistics?.shipments??{}))if(x.status==='in-transit'&&x.carrier===a&&usable(s,o,x.to))out.push({id:key,targetId:key+'-deliver',intent:'deliver-freight',source:'freight',motive:'duty',priority:70,repeat:false,done:false});
  const role=o.roles[o.members[a]?.role];
  if(!role?.permissions.includes('appoint')||!role.permissions.includes('treasury'))continue;
  // A declared expansion plan may establish an ordinary supply policy
  // after real branch premises and headquarters exist. No stock is moved here.
  const hq=Object.entries(o.offices??{}).find(([,x])=>x.office==='headquarters');
  if(hq&&usable(s,o,hq[0]))for(const [build,project] of Object.entries(o.livelihood?.premises??{})){
   if(!project.supply?.length||!actor.knowledge.includes(o.livelihood.opportunities[build]))continue;
   const branch=Object.entries(o.offices).find(([,x])=>x.office==='branch'&&x.location===s.targets[build].location);if(!branch||!usable(s,o,branch[0]))continue;
   const control=Object.entries(s.targets).find(([,t])=>t.location===hq[1].location&&!t.secret&&t.organisation?.id===org&&t.organisation.kind==='configure-supply'&&t.organisation.variable&&t.organisation.uses);
   if(!control)continue;
   for(const x of project.supply){const inputs={from:hq[0],to:branch[0],...x,courier:x.courier??null,wage:x.wage??0},key=supplyKey(inputs);if(own(o.logistics?.supply,key))continue;out.push({id:key,targetId:control[0],intent:'configure-supply',inputs,source:'freight',motive:'duty',priority:70,repeat:false,done:false});}
  }
  // Do not repeatedly dispatch while already carrying an active shipment.
  if(Object.values(o.logistics?.shipments??{}).some(x=>x.status==='in-transit'&&x.carrier===a))continue;
  for(const [key,x] of Object.entries(o.logistics?.supply??{})){
   if(!usable(s,o,x.from)||!usable(s,o,x.to)||o.offices[x.from].location!==actor.location)continue;
   const {quantity}=routeDemand(s,org,o,x);if(!quantity)continue;
   const intent=x.courier===null?'dispatch-freight':'offer-freight';
   if(x.courier!==null){
    if(x.courier===a||!alive(s,x.courier)||s.actors[x.courier].location!==actor.location)continue;
    // A refused offer is not repeated until a manager revises the policy.
    if(Object.values(o.logistics?.offers??{}).some(y=>y.from===x.from&&y.to===x.to&&y.item===x.item&&y.courier===x.courier&&(y.status==='offered'||y.status==='declined'&&y.revision>=x.revision)))continue;
    if(Object.values(o.logistics?.shipments??{}).some(y=>y.status==='in-transit'&&y.carrier===x.courier))continue;
    const liabilities=[...Object.values(o.logistics?.offers??{}).filter(y=>y.status==='offered'),...Object.values(o.logistics?.shipments??{}).filter(y=>y.status==='in-transit')].reduce((sum,y)=>sum+(y.wage??0),0);
    if(s.economy.balances[org]-liabilities-x.wage<(o.livelihood?.coinReserve??0))continue;
   }
   const inputs={from:x.from,to:x.to,item:x.item,quantity,...(x.courier===null?{}:{courier:x.courier,wage:x.wage})};
   const control=Object.entries(s.targets).find(([,t])=>t.location===actor.location&&!t.secret&&t.organisation?.id===org&&t.organisation.kind===intent&&t.organisation.variable&&t.organisation.uses&&(!t.organisation.office||usable(s,o,t.organisation.office)));
   if(!control||prepareFreight(s,{actorId:a},{...control[1].organisation,...inputs},o,actor.location).reason)continue;
   out.push({id:key,targetId:control[0],intent,inputs,source:'freight',motive:'duty',priority:45,repeat:true,done:false});
  }
 }
 return out;
}
export function protectedFreightStock(s,key){return ['branch-depot','institutional-freight'].includes(s.world?.entities?.[key]?.kind);}
