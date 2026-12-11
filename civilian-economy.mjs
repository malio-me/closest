// Anonymous civilian cohorts, distinct from named actors and military rosters.
const own=(o,k)=>!!o&&Object.hasOwn(o,k),int=(x,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const only=(o,k)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(f=>k.includes(f));
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const DAY=86400,MAX=1000000,STOCK=1000000000;
const fields=['name','location','founder','food','population','storage','productivity'];
const validFiscal=(s,k,c)=>only(c.fiscal,['reserveCoins','levyPercent','dailyCap'])&&int(c.fiscal.reserveCoins)&&int(c.fiscal.levyPercent,1,25)&&int(c.fiscal.dailyCap,1,STOCK)&&own(s.economy?.balances,k);
const permission=(s,org,a,p)=>s.organisations[org]?.roles[s.organisations[org]?.members[a]?.role]?.permissions.includes(p);
import {prepareTravel} from './travel-law.mjs';
import {regionAt,habitatMaximum,terrainCondition,annihilatedLocation,changeTerrain} from './world-scope.mjs';
import {damageFixedRunes} from './runic.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {validateCredential,hasCredential} from './professions.mjs';
import {prepareTrade,applyTrade,marketPrice} from './goods.mjs';
import {prepareTreatyAccess} from './politics.mjs';
import {ownerAt} from './military-territory.mjs';
import {facilitiesAt,effectiveFacilityProperty} from './material-creation.mjs';
import {facilityOwner} from './facility-title.mjs';
import {equipmentCondition,spendEquipmentWear} from './crafted-equipment.mjs';
const owner=(s,c)=>ownerAt(s,c.location)??c.founder;
// Cross-border civic shipments are explicitly authored finite agreements.
// An ordinary treaty-gated road alone never gives a steward foreign stock access.
function civicTreaty(s,route,from,to){const access=route?.treatyAccess,t=s.politics?.treaties?.[access?.treaty];return access?.org===from&&t?.status==='active'&&['trade','alliance'].includes(t.kind)&&[t.from,t.to].includes(from)&&[t.from,t.to].includes(to);}
const serviceKinds=['sanitation','education','public-health','public-safety'];
// Resolve after module initialization; living actor and civic owners share dependencies.
// Ordinary anonymous cohorts share the existing ordinary-human health baseline.
export const lethalOrdinaryContact=damage=>int(damage,ordinaryHuman('Ordinary resident').health.maxHp);
const bounded=x=>Math.max(0,Math.min(100,x));
const confidence=(s,c)=>c.governance?.confidence[owner(s,c)]??35;
function civicChange(s,c,trust,grievance){
 if(!c.governance)return;
 const g=c.governance,o=owner(s,c);g.confidence[o]=bounded(confidence(s,c)+trust);g.grievances=bounded(g.grievances+grievance);
}
function civicReport(s,c){return c.governance?{authority:owner(s,c),confidence:confidence(s,c),grievances:c.governance.grievances,services:{...c.governance.serviceDays}}:undefined;}
// A contextually public incident affects the existing civic measures only
// when actually investigated. A completed response restores some confidence.
export function civicJusticeImpact(s,settlement,jurisdiction,kind){
 const c=s.civilianSettlements?.[settlement];
 if(!c?.governance||owner(s,c)!==jurisdiction||!c.resident&&!c.displaced)return;
 const delta=kind==='investigate'?-2:kind==='adjudicate'||kind==='return-property'?1:0;
 if(!delta)return;
 const before=civicReport(s,c);civicChange(s,c,delta,-delta);c.revision=s.revision;
 const governance=civicReport(s,c);return {settlement,confidenceDelta:governance.confidence-before.confidence,grievanceDelta:governance.grievances-before.grievances,governance};
}
const stockAmount=(s,k,item)=>s.goods.stocks[k][item]??0;
function canServe(s,a,p){return own(s.organisations[p.org]?.members,a)&&hasCredential(s.actors[a],p.credential);}
export function registerCivilians(s,inputs){
 if(!own(inputs,'civilianSettlements'))return;
 const dest=s.civilianSettlements??={};
 for(const [k,c] of Object.entries(inputs.civilianSettlements)){
  if(!id(k)||own(dest,k)||!only(c,[...fields,'fiscal','governance','initialCondition'])||fields.some(f=>!own(c,f))||!own(inputs.entities,k)||!own(s.goods?.stocks,k)||!int(c.population,1,MAX)||c.governance!==undefined&&c.governance!==true)throw Error('invalid new civilian settlement');
  // A newly registered district can have a real pre-existing historical condition.
  // The declaration is consumed at registration; ongoing state remains here.
  const {initialCondition:initial,...definition}=c;
  if(initial!==undefined&&(!only(initial,['displaced','infrastructure','stability','confidence','grievances'])||Object.entries(initial).some(([f,v])=>!int(v,0,f==='displaced'?c.population:100))||!c.governance&&(own(initial,'confidence')||own(initial,'grievances'))))throw Error('invalid initial civilian condition');
  const displaced=initial?.displaced??0;
  dest[k]={...structuredClone(definition),resident:c.population-displaced,displaced,allocated:0,infrastructure:initial?.infrastructure??100,stability:initial?.stability??80,shortageDays:0,revision:s.revision,...(c.governance?{governance:{confidence:{[c.founder]:initial?.confidence??60},grievances:initial?.grievances??0,serviceDays:{}}}:{})};
 }
}
export function allocateRecruits(s,u){
 if(!own(u,'sourceSettlement'))return;
 const c=s.civilianSettlements?.[u.sourceSettlement];
 if(!c||c.location!==u.location||c.founder!==u.org||owner(s,c)!==u.org||!int(u.capacity,1,MAX)||c.resident<u.capacity)throw Error('civilian recruitment pool exhausted');
 c.resident-=u.capacity;c.allocated+=u.capacity;c.revision=s.revision;
}
export function validateCivilians(s){
 if(own(s,'civilianSettlements')&&(!only(s.civilianSettlements,Object.keys(s.civilianSettlements??{}))||!s.world))throw Error('invalid civilian registry');
 const places=new Set(),allocated=new Map();
 for(const u of Object.values(s.militaryUnits??{})){
  if(own(u,'sourceSettlement')){
   const c=s.civilianSettlements?.[u.sourceSettlement];
   if(!c||c.founder!==u.org||c.location!==u.home||!int(u.released??0,0,u.capacity))throw Error('invalid civilian military allocation');
   allocated.set(u.sourceSettlement,(allocated.get(u.sourceSettlement)??0)+u.capacity-(u.released??0));
  }else if(own(u,'released'))throw Error('invalid released personnel');
 }
 for(const [k,c] of Object.entries(s.civilianSettlements??{})){
  const stock=s.goods?.stocks[k];
  if(!id(k)||!only(c,[...fields,'resident','displaced','allocated','deceased','infrastructure','stability','shortageDays','revision','fiscal','lastLevyDay','governance'])||typeof c.name!=='string'||!c.name.trim()||!id(c.location)||places.has(c.location)||!own(s.world?.entities,k)||!own(s.organisations,c.founder)||own(s.organisations,k)||own(s.militaryDepots,k)||!own(s.goods?.stocks,k)||s.goods.items[c.food]?.kind!=='food'||!int(c.population,1,MAX)||!int(c.storage,1,STOCK)||!int(c.productivity,1,100)||!['resident','displaced','allocated'].every(f=>int(c[f],0,c.population))||own(c,'deceased')&&!int(c.deceased,1,c.population)||c.resident+c.displaced+c.allocated+(c.deceased??0)!==c.population||c.allocated!==(allocated.get(k)??0)||!int(c.infrastructure,0,100)||!int(c.stability,0,100)||!int(c.shortageDays,0,Math.floor(s.time/DAY))||!int(c.revision,0,s.revision)||(stock[c.food]??0)>c.storage)throw Error('invalid civilian settlement');
  if(c.fiscal!==undefined&&!validFiscal(s,k,c)||c.lastLevyDay!==undefined&&(!c.fiscal||!int(c.lastLevyDay,0,Math.floor(s.time/DAY))))throw Error('invalid civilian fiscal policy');
  if(c.governance!==undefined){
   const g=c.governance;
   if(!only(g,['confidence','grievances','serviceDays'])||!only(g.confidence,Object.keys(g.confidence??{}))||!only(g.serviceDays,serviceKinds)||!int(g.grievances,0,100)||Object.entries(g.confidence).some(([o,v])=>!own(s.organisations,o)||!int(v,0,100))||Object.values(g.serviceDays).some(v=>!int(v,0,Math.floor(s.time/DAY))))throw Error('invalid civilian governance');
  }
  places.add(c.location);
 }
}
// Food production continues to belong to the civilian economy. Physical
// facilities provide a bounded efficiency bonus to the existing labour,
// not additional people, a free food source or another daily scheduler.
function productionSupport(s,c){
 if(!s)return 0;
 const authority=owner(s,c);let bonus=0;
 for(const [key,item] of facilitiesAt(s,c.location)){
  const x=item.creationRecord,d=s.goods.recipes[x.design].creation.facility,p=d.production;
  if(!p||d.access!=='public'&&facilityOwner(item)!==authority)continue;
  bonus=Math.min(100,bonus+Math.min(100,Math.floor(effectiveFacilityProperty(s,key,p.property)/p.divisor)));
  if(bonus===100)break;
 }
 return bonus;
}
export function dailyCivilian(c,s){
 const capacity=s?Math.min(c.infrastructure,terrainCondition(s,regionAt(s,c.location))):c.infrastructure;
 const base=Math.floor(c.resident*c.productivity*capacity/10000),bonus=productionSupport(s,c);
 const production=base+Math.floor(base*bonus/100),habitat=s&&s.biospheres?.[regionAt(s,c.location)];
 // Local ordinary food production relies on the actual habitat. Imports,
 // stored provisions and native goods retain their separate owners.
 const sustainable=habitat?Number(BigInt(production)*BigInt(habitat.capacity)/BigInt(habitatMaximum(habitat))):production;
 return {need:Math.ceil((c.resident+c.displaced)/10),production:sustainable};
}
export function advanceCivilians(s,n,onlySettlements){
 const days=Math.floor(n.time/DAY)-Math.floor(s.time/DAY);
 if(!days)return;
 for(const [k,c] of Object.entries(n.civilianSettlements??{})){
  if(onlySettlements&&!onlySettlements.has(k))continue;
  const {need,production}=dailyCivilian(c,s),stock=n.goods.stocks[k],food=BigInt(stock[c.food]??0),delta=BigInt(production-need),span=BigInt(days);
  let remaining,shortage=0;
  if(delta>=0n){const next=food+delta*span;remaining=Number(next>BigInt(c.storage)?BigInt(c.storage):next);}
  else{const deficit=-delta,fullyFed=food/deficit,missed=span>fullyFed?span-fullyFed:0n;shortage=Number(missed);remaining=Number(food>deficit*span?food-deficit*span:0n);}
  if(remaining)stock[c.food]=remaining;else delete stock[c.food];
  // All fed days precede shortage days under the constant daily net supply.
  // Applying bounded phases yields the same result as daily advancement.
  if(c.governance&&c.resident+c.displaced>0){
   const fed=days-shortage,adequate=c.infrastructure>=60&&c.displaced*5<=c.population;
   if(fed)civicChange(n,c,adequate?Math.min(100,fed):-Math.min(100,fed),adequate?-Math.min(100,fed):Math.min(100,fed));
   // A self-sustaining, adequately housed community can gradually recover
   // stability once its actual reserve reaches three days. Count only days
   // above the threshold, identically for daily and coarse quiet passage.
   const reserve=BigInt(need*3);
   if(adequate&&need>0&&delta>=0n&&BigInt(c.storage)>=reserve){
    const first=food>=reserve?1n:delta>0n?(reserve-food+delta-1n)/delta:span+1n;
    if(first<=span)c.stability=Math.min(100,c.stability+Number(span-first+1n>100n?100n:span-first+1n));
   }
   if(shortage)civicChange(n,c,-Math.min(100,3*shortage),Math.min(100,3*shortage));
  }
  c.shortageDays+=shortage;c.stability=Math.max(0,c.stability-Math.min(100,shortage));c.revision=n.revision;
 }
}
export function civilianPressure(s,front,amount){
 const f=s.militaryFronts?.[front];return f?civilianPressureAt(s,f.location,amount):null;
}
export function civilianPressureAt(s,location,amount){
 if(!amount)return null;
 const runicDamage=damageFixedRunes(s,location,amount);
 const entry=Object.entries(s.civilianSettlements??{}).find(([,c])=>c.location===location);
 const [settlement,c]=entry??[],damage=c?Math.min(c.infrastructure,Math.max(0,amount)):0,moved=c?Math.min(c.resident,Math.ceil(c.resident*damage/200)):0;
 if(c){c.infrastructure-=damage;c.stability=Math.max(0,c.stability-damage);c.resident-=moved;c.displaced+=moved;c.revision=s.revision;civicChange(s,c,-damage,damage);}
 const facilityDamage=[];
 // The same resolved pressure damages individual structures in the affected
 // settlement. Use their actual maximum integrity, not arbitrary item deletion.
 for(const [item] of facilitiesAt(s,location)){
  const integrity=equipmentCondition(s,item);if(!integrity?.remaining)continue;
  const wear=Number((BigInt(integrity.maximum)*BigInt(Math.min(100,Math.max(0,amount)))+99n)/100n);
  if(wear)facilityDamage.push(spendEquipmentWear(s,{item,wear}));
 }
 if(!c&&!facilityDamage.length&&!runicDamage.length)return null;
 return {...(c?{settlement,infrastructureLoss:damage,displaced:moved}:{location}),...(facilityDamage.length?{facilityDamage}:{}),...(runicDamage.length?{runicDamage}:{})};
}
// Anonymous residents are an ordinary exposed cohort, not a second copy
// of named actors or allocated military personnel. Only an actual lethal
// Genesis contact invokes this owner; physical surface collapse remains
// displacement rather than an invented civilian death count. Displaced
// people lack exact current positions and are not assumed to be present.
export function unmakeCivilianResidents(s,region,damage,observerLocation){
 const locations=s.worldScopes?.[region]?.locations;
 if(s.embodiedAscension!==true||!locations||!lethalOrdinaryContact(damage))return [];
 const local=[],remote={region,deceased:0};
 for(const [settlement,c] of Object.entries(s.civilianSettlements??{})){
  if(!c.resident||!locations.includes(c.location))continue;
  const deceased=c.resident;c.resident=0;c.deceased=(c.deceased??0)+deceased;c.stability=0;c.revision=s.revision;civicChange(s,c,-100,100);
  if(c.location===observerLocation)local.push({settlement,region,deceased});else remote.deceased+=deceased;
 }
 if(remote.deceased)local.push(remote);
 return local;
}
// The contextual owner permits finite repeated uses only for a named
// foreign civilian convoy, never for arbitrary narrative attempts.
export const finiteCivicConvoy=t=>t?.warfare?.kind==='civilian-convoy'&&own(t.warfare,'destinationOrg')&&!own(t.warfare,'campaign')&&!t.militaryRoutine;
export const civilianKinds=['relief','rebuild','resettle','release-surplus','repatriate','civilian-convoy','collect-levy','fund-settlement','purchase-provisions','sell-provisions','civic-service','purchase-service-supplies','relocate-displaced','relocate-residents','reclaim-terrain'];
export const sharedCivicOrder=t=>t?.militaryRoutine===true&&t.context&&!own(t.context,'actorId')&&civilianKinds.includes(t.warfare?.kind)&&!own(t.warfare,'campaign')&&!['repatriate','civilian-convoy','relocate-displaced','relocate-residents'].includes(t.warfare.kind);
export function validCivilianOrder(s,t){
 const p=t.warfare,c=s.civilianSettlements?.[p.settlement],w=s.militaryCampaigns?.[p.campaign],a=t.context.actorId;
 if(!c||!own(s.organisations,p.org)||c.location!==t.location||(own(p,'campaign')?!w?.sides.includes(p.org):p.kind==='repatriate'))return false;
 const keys=['kind','campaign','settlement','org'];
 if(p.kind==='civic-service'){
  if(own(p,'campaign')||!c.governance||!own(s.economy?.balances,p.settlement)||(!sharedCivicOrder(t)&&!own(s.economy?.balances,a))||!only(p,[...keys,'service','credential','item','amount','wage'])||!serviceKinds.includes(p.service)||!own(s.goods?.items,p.item)||!['material','medicine'].includes(s.goods.items[p.item].kind)||!int(p.amount,1,100)||!int(p.wage,1,STOCK))return false;
  validateCredential(s,p.credential);return true;
 }
 if(p.kind==='purchase-service-supplies'){
  const t2=s.targets[p.purchase],x=t2?.goods,service=s.targets[p.serviceOrder]?.warfare;
  return !own(p,'campaign')&&c.governance&&own(s.economy?.balances,p.settlement)&&only(p,[...keys,'purchase','serviceOrder'])&&service?.kind==='civic-service'&&service.org===p.org&&service.settlement===p.settlement&&t2?.location===c.location&&!t2.secret&&!t2.opportunity&&!t2.affiliation&&!t2.treatyAccess&&x?.kind==='buy'&&!x.institution&&x.item===service.item&&x.vendor!==p.org&&x.vendor!==p.settlement&&t.context.seconds>=x.seconds&&t.context.cost>=x.cost;
 }
 if(['collect-levy','fund-settlement','purchase-provisions','sell-provisions'].includes(p.kind)){
  if(own(p,'campaign')||!c.fiscal||!own(s.economy?.balances,p.org))return false;
  if(['purchase-provisions','sell-provisions'].includes(p.kind)){
   const t2=s.targets[p.purchase],x=t2?.goods;
   return only(p,[...keys,'purchase'])&&t2?.location===c.location&&!t2.secret&&!t2.opportunity&&!t2.affiliation&&!t2.treatyAccess&&x?.kind===(p.kind==='purchase-provisions'?'buy':'sell')&&!x.institution&&x.item===c.food&&x.vendor!==p.org&&x.vendor!==p.settlement&&t.context.seconds>=x.seconds&&t.context.cost>=x.cost;
  }
  return only(p,[...keys,'amount'])&&int(p.amount,1,STOCK);
 }
 if(['relocate-displaced','relocate-residents'].includes(p.kind)){
  const d=s.civilianSettlements[p.destination],route=s.targets[p.route],r=route?.travel;
  // Explicitly authored willing anonymous cohort; no forced transfer of
  // named residents, military recruits or an entire cultural group.
  return !own(p,'campaign')&&only(p,[...keys,'destination','destinationOrg','route','count'])&&d&&p.destination!==p.settlement&&own(s.organisations,p.destinationOrg)&&int(p.count,1,MAX)&&t.context.uses<=1&&t.context.requiresKnowledge.length>0&&r&&route.location===c.location&&r.to===d.location&&t.context.seconds===r.seconds&&t.context.cost>=r.cost&&!route.secret&&!route.opportunity&&!route.affiliation&&!route.dimensionalGateAccess&&!r.rift&&!r.natural&&!r.concealed&&Array.isArray(r.requires)&&r.requires.every(k=>k==='walk')&&s.worldScopes?.[regionAt(s,c.location)]?.parent!==undefined&&s.worldScopes[regionAt(s,c.location)]?.parent===s.worldScopes[regionAt(s,d.location)]?.parent&&(p.org===p.destinationOrg||route.treatyAccess?.org===p.org);
 }
 if(p.kind==='civilian-convoy'){
  const d=s.civilianSettlements[p.destination],route=s.targets[p.route];
  return !own(p,'campaign')&&only(p,[...keys,'destination','destinationOrg','route','amount'])&&d&&p.destination!==p.settlement&&d.food===c.food&&route?.travel&&!route.dimensionalGateAccess&&route.location===c.location&&route.travel.to===d.location&&t.context.seconds>=route.travel.seconds&&t.context.cost>=route.travel.cost&&int(p.amount,1,STOCK)&&(!own(p,'destinationOrg')||p.destinationOrg!==p.org&&own(s.organisations,p.destinationOrg)&&route.treatyAccess?.org===p.org&&!t.militaryRoutine&&int(t.context.uses,0,100)&&t.context.requiresKnowledge.length>0&&!route.secret&&!route.opportunity&&!route.affiliation);
 }
 if(p.kind==='repatriate'){
  const u=s.militaryUnits?.[p.unit];return only(p,[...keys,'unit','count'])&&u?.sourceSettlement===p.settlement&&u.org===p.org&&u.commander===a&&int(p.count,1,MAX);
 }
 if(p.kind==='resettle')return only(p,[...keys,'count'])&&int(p.count,1,MAX);
 if(p.kind==='reclaim-terrain')return !own(p,'campaign')&&only(p,[...keys,'item','amount'])&&!!regionAt(s,c.location)&&s.goods?.items[p.item]?.kind==='material'&&int(p.amount,10,50)&&p.amount%10===0&&t.context.seconds>=360*p.amount&&t.context.requiresKnowledge.length>0;
 if(p.kind==='rebuild')return only(p,[...keys,'item','amount'])&&own(s.goods?.items,p.item)&&s.goods.items[p.item].kind==='material'&&int(p.amount,1,100);
 return only(p,[...keys,'amount'])&&int(p.amount,1,STOCK);
}
export function prepareCivilian(s,q,t,departure=s){
 const p=t.warfare,c=s.civilianSettlements[p.settlement],a=q.actorId,org=p.org,stock=s.goods.stocks[p.settlement],ownStock=s.goods.stocks[org],bad={reason:'civilian-capability'};
 if(!validCivilianOrder(s,t)||owner(s,c)!==org||(p.kind==='civic-service'?!canServe(s,a,p):!permission(s,org,a,'treasury')))return bad;
 const count=stock[c.food]??0;
 if(p.kind==='civic-service'){
  const day=Math.floor(s.time/DAY),b=s.economy.balances;
  if(c.resident+c.displaced===0||c.governance.serviceDays[p.service]===day||confidence(s,c)===100&&c.governance.grievances===0||(stock[p.item]??0)<p.amount||b[p.settlement]<p.wage||!Number.isSafeInteger(b[a]+p.wage))return {reason:'civilian-service-capability'};
  return {p,certain:true,day,worker:a};
 }
 if(p.kind==='collect-levy'){
  const b=s.economy.balances,day=Math.floor(s.time/DAY),surplus=Math.max(0,b[p.settlement]-c.fiscal.reserveCoins);
  const cap=Math.min(c.fiscal.dailyCap,Number(BigInt(surplus)*BigInt(c.fiscal.levyPercent)/100n));
  if(c.lastLevyDay===day||c.governance&&(confidence(s,c)<40||c.governance.grievances>=60)||c.stability<50||count<dailyCivilian(c).need*3||p.amount>cap||!Number.isSafeInteger(b[org]+p.amount))return {reason:'civilian-fiscal-capability'};
  return {p,certain:true,day};
 }
 if(p.kind==='fund-settlement'){
  const b=s.economy.balances,reserve=s.organisations[org].livelihood?.coinReserve??0;
  if(b[org]-p.amount<reserve||!Number.isSafeInteger(b[p.settlement]+p.amount))return {reason:'funds'};
  return {p,certain:true};
 }
 if(p.kind==='purchase-service-supplies'){
  const x=s.targets[p.purchase].goods,service=s.targets[p.serviceOrder];
  if(!x.uses||!service.context.uses||c.governance.serviceDays[service.warfare.service]===Math.floor(s.time/DAY)||(stock[x.item]??0)>=service.warfare.amount)return bad;
  const trade=prepareTrade(s,p.settlement,x);return trade.reason?trade:{p,certain:true,trade};
 }
 if(['purchase-provisions','sell-provisions'].includes(p.kind)){
  const x=s.targets[p.purchase].goods;
  if(!x.uses||(p.kind==='purchase-provisions'?count>c.storage-x.quantity:count-dailyCivilian(c).need*3<x.quantity))return bad;
  const trade=prepareTrade(s,p.settlement,x);
  return trade.reason?trade:{p,certain:true,trade};
 }
 if(['relocate-displaced','relocate-residents'].includes(p.kind)){
  const d=s.civilianSettlements[p.destination],route=s.targets[p.route],r=route.travel;
  const food=Math.ceil(p.count/10)*Math.max(1,Math.ceil(r.seconds/DAY));
  // Check departure and arrival. Foreign permission must still bind the
  // present territorial owners, rather than former governments.
  if(owner(s,d)!==p.destinationOrg||owner(departure,c)!==org||owner(departure,d)!==p.destinationOrg||(p.kind==='relocate-residents'?c.resident:c.displaced)<p.count||c.population<=p.count||d.population+p.count>MAX||Math.min(d.infrastructure,terrainCondition(s,regionAt(s,d.location)))<50||d.stability<30||count<food||(departure.goods.stocks[p.settlement][c.food]??0)<food)return bad;
  if((s.goods.stocks[p.destination][d.food]??0)<3*Math.ceil((d.resident+d.displaced+p.count)/10))return bad;
  // Settled voluntary migration requires a destination able to support
  // the new residents, not a grant of shelter or automatic resettlement.
  if(p.kind==='relocate-residents'&&(d.infrastructure<60||d.stability<50||d.displaced*5>d.population))return bad;
  if(org!==p.destinationOrg){
   const treaty=s.politics?.treaties?.[route.treatyAccess?.treaty];
   if(treaty?.status!=='active'||![treaty.from,treaty.to].includes(org)||![treaty.from,treaty.to].includes(p.destinationOrg))return {reason:'treaty-access'};
  }
  const access=prepareTreatyAccess(s,route,a);if(access?.reason)return access;
  const travel=prepareTravel(departure.actors[a],route,departure);if(travel.reason)return travel;
  return {p,certain:true,travel,food};
 }
 if(p.kind==='civilian-convoy'){
  const d=s.civilianSettlements[p.destination],to=s.goods.stocks[p.destination];
  const route=s.targets[p.route],receiver=p.destinationOrg??org;
  if(owner(s,d)!==receiver||owner(departure,c)!==org||owner(departure,d)!==receiver||count-dailyCivilian(c).need*3<p.amount||(to[d.food]??0)>d.storage-p.amount)return bad;
  // Recheck the agreement at departure and arrival, as with displaced cohorts.
  if(receiver!==org&&(!civicTreaty(s,route,org,receiver)||!civicTreaty(departure,route,org,receiver)))return {reason:'treaty-access'};
  const access=prepareTreatyAccess(s,route,a);if(access?.reason)return access;
  const travel=prepareTravel(s.actors[a],route,departure);if(travel.reason)return travel;
  return {p,certain:true,travel};
 }
 if(p.kind==='relief'){if((ownStock?.[c.food]??0)<p.amount||count>c.storage-p.amount)return bad;}
 else if(p.kind==='release-surplus'){
  if(!ownStock||count-dailyCivilian(c).need*3<p.amount||!Number.isSafeInteger((ownStock[c.food]??0)+p.amount))return bad;
 }else if(p.kind==='reclaim-terrain'){
  const region=regionAt(s,c.location),gain=p.amount/10,scope=s.worldScopes[region];
  // Regional reclamation is coordinated ordinary work, not a supernatural
  // reversal of annihilation or a means to seize another authority's land.
  if(!scope||annihilatedLocation(s,c.location)||terrainCondition(s,region)+gain>100||c.resident<10*gain||c.stability<30||(ownStock?.[p.item]??0)<p.amount||count<dailyCivilian(c).need*3+gain)return bad;
  if(scope.locations.some(loc=>ownerAt(s,loc)&&ownerAt(s,loc)!==org)||Object.values(s.civilianSettlements).some(d=>regionAt(s,d.location)===region&&owner(s,d)!==org))return bad;
  return {p,certain:true,region,gain};
 }else if(p.kind==='rebuild'){if(annihilatedLocation(s,c.location)||c.infrastructure>=terrainCondition(s,regionAt(s,c.location))||(ownStock?.[p.item]??0)<p.amount)return bad;}
 else if(p.kind==='resettle'){
  if(annihilatedLocation(s,c.location)||Math.min(c.infrastructure,terrainCondition(s,regionAt(s,c.location)))<50||c.stability<30||c.displaced<p.count||count<Math.ceil(p.count/10))return bad;
 }else{
  const u=s.militaryUnits[p.unit];if(s.militaryCampaigns[p.campaign].status!=='ended'||u.location!==c.location||u.custody||u.reserve<p.count)return bad;
 }
 return {p,certain:true};
}
function debit(stock,k,n){const left=stock[k]-n;if(left)stock[k]=left;else delete stock[k];}
export function applyCivilian(s,z){
 const p=z.p,c=s.civilianSettlements[p.settlement],stock=s.goods.stocks[p.settlement],org=s.goods.stocks[p.org],r={kind:p.kind,...(p.campaign?{campaign:p.campaign}:{}),settlement:p.settlement};
 if(p.kind==='civic-service'){
  debit(stock,p.item,p.amount);s.economy.balances[p.settlement]-=p.wage;s.economy.balances[z.worker]+=p.wage;c.governance.serviceDays[p.service]=z.day;
  civicChange(s,c,3,-3);r.service=p.service;r.wage=p.wage;r.worker=z.worker;r.material=p.item;r.consumed=p.amount;
 }else if(p.kind==='collect-levy'||p.kind==='fund-settlement'){
  const b=s.economy.balances,levy=p.kind==='collect-levy',from=levy?p.settlement:p.org,to=levy?p.org:p.settlement;
  b[from]-=p.amount;b[to]+=p.amount;if(levy)c.lastLevyDay=z.day;
  r.coinsTransferred=p.amount;r.from=from;r.to=to;if(levy)civicChange(s,c,-1,1);
 }else if(['purchase-provisions','sell-provisions','purchase-service-supplies'].includes(p.kind)){
  applyTrade(s,p.settlement,z.trade);s.targets[p.purchase].goods.uses--;
  const item=s.targets[p.purchase].goods.item;r.transferred=Math.abs(z.trade.success[item]);if(p.kind==='purchase-service-supplies')r.item=item;
  if(p.kind==='purchase-provisions'&&stock[c.food]-r.transferred<dailyCivilian(c).need*3)civicChange(s,c,2,-2);if(z.trade.coin<0)r.coinsSpent=-z.trade.coin;else r.coinsReceived=z.trade.coin;r.vendor=z.trade.vendor;
 }else if(['relocate-displaced','relocate-residents'].includes(p.kind)){
  const d=s.civilianSettlements[p.destination];
  debit(stock,c.food,z.food);
  const cohort=p.kind==='relocate-residents'?'resident':'displaced';
  c.population-=p.count;c[cohort]-=p.count;
  d.population+=p.count;d[cohort]+=p.count;d.revision=s.revision;
  r.destination=p.destination;r.relocated=p.count;r.provisionsConsumed=z.food;
  r.destinationResident=d.resident;r.destinationDisplaced=d.displaced;
 }else if(p.kind==='civilian-convoy'){
  const d=s.civilianSettlements[p.destination],to=s.goods.stocks[p.destination];
  debit(stock,c.food,p.amount);to[d.food]=(to[d.food]??0)+p.amount;d.revision=s.revision;
  r.destination=p.destination;if(p.destinationOrg)r.destinationOrg=p.destinationOrg;r.transferred=p.amount;if((to[d.food]??0)-p.amount<dailyCivilian(d).need*3)civicChange(s,d,2,-2);
 }else if(p.kind==='relief'){debit(org,c.food,p.amount);stock[c.food]=(stock[c.food]??0)+p.amount;r.transferred=p.amount;c.stability=Math.min(100,c.stability+5);if((stock[c.food]??0)-p.amount<dailyCivilian(c).need*3)civicChange(s,c,2,-2);}
 else if(p.kind==='release-surplus'){debit(stock,c.food,p.amount);org[c.food]=(org[c.food]??0)+p.amount;r.transferred=p.amount;}
 else if(p.kind==='reclaim-terrain'){
  debit(org,p.item,p.amount);debit(stock,c.food,z.gain);
  r.terrain=changeTerrain(s,z.region,z.gain);r.materialConsumed=p.amount;r.provisionsConsumed=z.gain;
 }else if(p.kind==='rebuild'){debit(org,p.item,p.amount);const change=Math.min(terrainCondition(s,regionAt(s,c.location))-c.infrastructure,p.amount);c.infrastructure+=change;c.stability=Math.min(100,c.stability+change);r.rebuilt=change;civicChange(s,c,Math.min(5,change),-Math.min(5,change));}
 else if(p.kind==='resettle'){const food=Math.ceil(p.count/10);debit(stock,c.food,food);c.displaced-=p.count;c.resident+=p.count;r.resettled=p.count;civicChange(s,c,2,-2);}
 else{const u=s.militaryUnits[p.unit];u.reserve-=p.count;u.released=(u.released??0)+p.count;u.revision=s.revision;c.allocated-=p.count;c.resident+=p.count;r.repatriated=p.count;}
 c.revision=s.revision;return {...r,resident:c.resident,displaced:c.displaced,infrastructure:c.infrastructure,stability:c.stability,...(c.governance?{governance:civicReport(s,c)}:{})};
}
function foodReport(s,id,c){
 const food=s.goods.stocks[id][c.food]??0,{need,production}=dailyCivilian(c,s),facilityProductionBonus=productionSupport(s,c);
 return {food,need,production,...(facilityProductionBonus?{facilityProductionBonus}:{}),netFoodPerDay:production-need,foodReserveDays:need?Math.floor(food/need):null,protectedReserve:need*3,shortageDays:c.shortageDays,...(c.fiscal?{fiscal:{coins:s.economy.balances[id],reserveCoins:c.fiscal.reserveCoins,levyPercent:c.fiscal.levyPercent,dailyCap:c.fiscal.dailyCap,lastLevyDay:c.lastLevyDay??null}}:{})};
}
export function civilianView(s,a){
 return Object.entries(s.civilianSettlements??{}).filter(([,c])=>own(s.organisations[owner(s,c)]?.members,a)||c.location===s.actors[a].location).map(([id,c])=>({id,name:c.name,location:c.location,owner:owner(s,c),resident:c.resident,displaced:c.displaced,...(c.deceased?{deceased:c.deceased}:{}),infrastructure:c.infrastructure,stability:c.stability,...(c.governance?{governance:civicReport(s,c)}:{}),...(own(s.organisations[owner(s,c)]?.members,a)?{allocated:c.allocated,...foodReport(s,id,c)}:{})}));
}

 // Opt-in stewardship uses known local orders and the owning institution's
 // administrative stock reports, not private stock of foreign settlements.
export function validateStewardship(s,a){
 const p=s.actors[a].agency.civilianStewardship;
 if(p===undefined)return;
 if(!Array.isArray(p)||!p.length||new Set(p).size!==p.length||p.some(k=>!own(s.civilianSettlements,k)))throw Error('invalid civilian stewardship');
}
export function civilianGoals(s,a){
 const actor=s.actors[a],policy=actor.agency.civilianStewardship;
 if(!policy||!actor.living.health.hp)return [];
 const out=[];
 for(const [targetId,t] of Object.entries(s.targets)){
  const p=t.warfare,c=s.civilianSettlements?.[p?.settlement],ctx=t.context;
  if(!c||!civilianKinds.includes(p.kind)||p.campaign!==undefined||!policy.includes(p.settlement)||t.location!==actor.location&&!['relocate-displaced','relocate-residents','civilian-convoy'].includes(p.kind)||(!sharedCivicOrder(t)&&ctx?.actorId!==a)||!ctx.uses||!ctx.requiresKnowledge.every(k=>actor.knowledge.includes(k))||owner(s,c)!==p.org||(p.kind==='civic-service'?!canServe(s,a,p):!permission(s,p.org,a,'treasury'))||actor.agency.goals.some(g=>!g.done&&g.targetId===targetId&&g.intent==='attempt'))continue;
  const count=s.goods.stocks[p.settlement][c.food]??0,need=dailyCivilian(c).need;
  let priority=0,motive='duty';
  if(p.kind==='civic-service'&&c.governance.serviceDays[p.service]!==Math.floor(s.time/DAY)&&(confidence(s,c)<80||c.governance.grievances>0)){priority=45+Math.floor(c.governance.grievances/4);motive='aid';}
  else if(p.kind==='purchase-service-supplies'&&c.governance&&(confidence(s,c)<80||c.governance.grievances>0)){const order=s.targets[p.serviceOrder];if(order.context.uses&&(stockAmount(s,p.settlement,order.warfare.item)<order.warfare.amount))priority=40;}
  else if(p.kind==='collect-levy'&&c.fiscal&&count>=need*3&&c.stability>=50&&c.lastLevyDay!==Math.floor(s.time/DAY))priority=20;
  else if(p.kind==='fund-settlement'&&c.fiscal){
   const coins=s.economy.balances[p.settlement];
   // An adequate nominal reserve can still be too small for a real local
   // staple purchase. A steward may fund that purchase if it is known,
   // stocked, fits the granary and is blocked by the district's own cash.
   // No inspection of distant/private suppliers or automatic capital grant.
   const blocked=count<need*3&&Object.values(s.targets).some(x=>{const q=x.warfare,b=s.targets[q?.purchase]?.goods;return q?.kind==='purchase-provisions'&&q.settlement===p.settlement&&q.org===p.org&&x.location===actor.location&&x.context?.uses&&(sharedCivicOrder(x)||x.context.actorId===a)&&x.context.requiresKnowledge.every(f=>actor.knowledge.includes(f))&&b?.uses&&b.quantity<=c.storage-count&&coins<marketPrice(s,b,'local',p.settlement)&&prepareTrade(s,p.settlement,b).reason==='funds';});
   if(blocked){priority=70;motive='aid';}else if(coins<c.fiscal.reserveCoins)priority=50;
  }
  else if(p.kind==='sell-provisions'&&count>need*6){
   const quote=s.targets[p.purchase]?.goods;
   // Solvent producing settlements may replenish a depleted local exchange,
   // but never sell protected subsistence stock or invent market inventory.
   if(s.economy.balances[p.settlement]<c.fiscal.reserveCoins||quote&&(s.goods.stocks[quote.vendor][quote.item]??0)<quote.quantity)priority=55;
  }
  else if(p.kind==='purchase-provisions'&&count<need*3){priority=65;motive='aid';}
  else if(p.kind==='relief'&&count<need*3){priority=60+Math.floor(20*(need*3-count)/Math.max(1,need*3));motive='aid';}
  else if(p.kind==='reclaim-terrain'&&terrainCondition(s,regionAt(s,c.location))<100&&prepareCivilian(s,{actorId:a},t).reason===undefined)priority=45+Math.floor((100-terrainCondition(s,regionAt(s,c.location)))/2);
  else if(p.kind==='rebuild'&&c.infrastructure<terrainCondition(s,regionAt(s,c.location)))priority=30+Math.floor((100-c.infrastructure)/2);
  else if(p.kind==='resettle'&&c.displaced)priority=40+Math.floor(30*c.displaced/c.population);
  else if(['relocate-displaced','relocate-residents'].includes(p.kind)){
   // An authored one-time willing cohort is not a general migration policy.
   // The existing planner checks transport, food, shelter and authority.
   if(!policy.includes(p.destination)||(p.kind==='relocate-residents'?c.resident:c.displaced)<p.count||owner(s,s.civilianSettlements[p.destination])!==p.destinationOrg)continue;
   priority=p.kind==='relocate-residents'?55:70+Math.floor(15*c.displaced/c.population);motive='aid';
  }else if(p.kind==='civilian-convoy'){
   const d=s.civilianSettlements[p.destination],receiver=p.destinationOrg??p.org;
   if(!policy.includes(p.destination)||owner(s,d)!==receiver||count-need*3<p.amount)continue;
   if(receiver!==p.org){
    // A known explicit foreign delivery is sufficient motivation; do not
    // derive a candidate from the foreign district's private reserve.
    if(!civicTreaty(s,s.targets[p.route],p.org,receiver))continue;
   }else{
    const missing=dailyCivilian(d).need*3-(s.goods.stocks[p.destination][d.food]??0);
    if(missing<=0)continue;
   }
   priority=55;motive='aid';
  }else if(p.kind==='release-surplus'&&count>need*6)priority=15;
  if(priority)out.push({id:targetId,source:'civilian',targetId,intent:'attempt',motive,priority,repeat:!['relocate-displaced','relocate-residents'].includes(p.kind),done:false});
 }
 return out;
}

// Explicit administrative inspection: only locally known, currently executable
// orders. Actual amounts, credentials and authority stay with the existing owner.
export function civicOptions(s,a,ready){
 const actor=s.actors[a];if(!actor?.living?.health.hp)return [];
 return Object.entries(s.targets).filter(([id,t])=>sharedCivicOrder(t)&&t.location===actor.location&&t.context.requiresKnowledge.every(k=>actor.knowledge.includes(k))&&ready(id)).map(([targetId,t])=>({targetId,intent:'attempt',settlement:t.warfare.settlement,kind:t.warfare.kind,description:t.context.description,seconds:t.context.seconds,...(t.warfare.amount?{amount:t.warfare.amount}:{}),...(t.warfare.service?{service:t.warfare.service,wage:t.warfare.wage}:{})}));
}
