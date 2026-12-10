import {prepareTreatyAccess} from './politics.mjs';
import {institutionalStockAt,localInstitutionalStorage} from './institutional-freight.mjs';
import {facilityOwner} from './facility-title.mjs';
import {chooseNpcCreationMaterials,resolveCreationMaterials} from './material-creation.mjs';
import {marketPrice,creationSupplyItem} from './goods.mjs';
import {craftedMedicine,selectMedicineDose} from './field-items.mjs';
import {equipmentCondition} from './crafted-equipment.mjs';
import {professionalStudyNeeded} from './professions.mjs';
// Opt-in personal livelihood policies create candidates, never transactions.
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const uint=x=>Number.isSafeInteger(x)&&x>=0;
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const intent=t=>t.profession?.kind??t.goods?.kind;
function validPolicy(s,owner,policy,institutional){
 if(!record(policy)||Object.keys(policy).some(k=>!['coinReserve','stock','opportunities','commerce','sales','premises','staffing'].includes(k))||
 !uint(policy.coinReserve)||!record(policy.stock)||!record(policy.opportunities)||!own(s.economy?.balances,owner)||
 Object.entries(policy.stock).some(([k,v])=>!own(s.goods?.items,k)||!uint(v)||!v)||
 Object.entries(policy.opportunities).some(([k,v])=>!own(s.targets,k)||!['work','gather','buy','sell','craft','repair',...(!institutional?['apprentice','qualify','appraise']:[])].includes(intent(s.targets[k]))||typeof v!=='string'||!v.trim()||
 (institutional?s.targets[k].goods?.institution?.id!==owner:!!s.targets[k].goods?.institution)))return false;
 // Staffing refers to disclosed individuals and actual invitation controls;
 // the organisation owner validates the role and job and resolves consent.
 if(policy.staffing!==undefined&&(!institutional||!Array.isArray(policy.staffing)||policy.staffing.length>16||new Set(policy.staffing.map(x=>x?.subject)).size!==policy.staffing.length||policy.staffing.some(x=>!record(x)||Object.keys(x).some(k=>!['control','fact','subject','role','bonus','work'].includes(k))||!own(s.actors,x.subject)||!own(s.world.facts,x.fact)||s.world.facts[x.fact].kind!=='fact'||!s.world.entities[s.world.facts[x.fact].entityId]?.links.some(y=>y.kind==='actor'&&y.id===x.subject)||!own(s.organisations[owner]?.roles,x.role)||!uint(x.bonus)||s.targets[x.control]?.organisation?.id!==owner||s.targets[x.control].organisation.kind!=='invite-member'||!s.targets[x.control].organisation.variable||s.targets[x.control].secret||x.work!==undefined&&(s.targets[x.work]?.profession?.kind!=='work'||s.targets[x.work].profession.employer!==owner||!s.targets[x.work].affiliation?.roles.includes(x.role)||s.targets[x.work].secret))))return false;
 // Explicit commercial commitments are finite existing sale offers, not
 // permission to sell communal reserves or a new source of demand.
 if(policy.premises!==undefined&&(!institutional||!record(policy.premises)||Object.keys(policy.premises).length>8||Object.values(policy.premises).filter(x=>x?.office==='headquarters').length!==1||new Set(Object.keys(policy.premises).map(k=>s.targets[k]?.location)).size!==Object.keys(policy.premises).length||Object.entries(policy.premises).some(([k,x])=>{const t=s.targets[k],c=s.targets[x?.control],recipe=s.goods.recipes[t?.goods?.recipe];return !record(x)||Object.keys(x).some(k=>!['control','name','office','supply'].includes(k))||!own(policy.opportunities,k)||t?.goods?.kind!=='craft'||!recipe?.creation?.facility||!['building','facility','structure'].includes(s.goods.items[Object.keys(recipe.outputs)[0]]?.kind)||!['headquarters','branch'].includes(x.office)||typeof x.name!=='string'||!x.name.trim()||x.name.length>80||c?.location!==t.location||c.organisation?.id!==owner||c.organisation.kind!=='establish-office'||!c.organisation.variable||c.secret||x.supply!==undefined&&(x.office!=='branch'||!Array.isArray(x.supply)||x.supply.length>8||new Set(x.supply.map(q=>q?.item)).size!==x.supply.length||x.supply.some(q=>!record(q)||Object.keys(q).some(k=>!['item','desired','reserve','batch','courier','wage'].includes(k))||!own(s.goods.items,q.item)||s.goods.items[q.item].creationRecord?.facility||!uint(q.desired)||!q.desired||!uint(q.reserve)||!uint(q.batch)||!q.batch||(q.courier===undefined?q.wage!==undefined:!own(s.actors,q.courier)||!uint(q.wage)||!q.wage)));})))return false;
 if(policy.sales!==undefined&&(!institutional||!Array.isArray(policy.sales)||policy.sales.length>32||new Set(policy.sales).size!==policy.sales.length||policy.sales.some(k=>{const x=s.targets[k]?.goods;return !own(policy.opportunities,k)||x?.kind!=='sell'||x.creationSupply||x.medicineSupply||!x.price;})))return false;
 if(policy.commerce!==undefined){
  if(institutional||!Array.isArray(policy.commerce)||policy.commerce.length>32||!own(s.goods?.stocks,owner))return false;
  const seen=new Set();
  for(const r of policy.commerce){
   if(!record(r)||Object.keys(r).some(k=>!['buy','sell','margin'].includes(k))||!uint(r.margin)||!r.margin||!own(policy.opportunities,r.buy)||!own(policy.opportunities,r.sell)||seen.has(r.buy)||seen.has(r.sell))return false;
   const b=s.targets[r.buy],x=s.targets[r.sell];
   if(b.goods?.kind!=='buy'||x.goods?.kind!=='sell'||b.goods.item!==x.goods.item||b.goods.quantity!==x.goods.quantity||b.goods.vendor===x.goods.vendor||b.location===x.location||b.secret||x.secret||b.opportunity||x.opportunity)return false;
   seen.add(r.buy);seen.add(r.sell);
  }
 }
 return !Object.keys(policy.stock).length||own(s.goods?.stocks,owner);
}
export function validateLivelihood(s,a){
 const policy=s.actors[a].agency.livelihood;
 if(policy!==undefined&&!validPolicy(s,a,policy,false))throw Error('invalid livelihood policy');
}
export function validateInstitutionalLivelihood(s,owner,policy){
 if(policy!==undefined&&(!own(s.goods?.stocks,owner)||!validPolicy(s,owner,policy,true)))throw Error('invalid institutional livelihood');
}
export function livelihoodGoals(s,a){
 const actor=s.actors[a],n=actor.agency;
 if(!actor.living.health.hp)return [];
 const out=n.livelihood?policyGoals(s,a,a,n.livelihood):[];
 for(const [owner,o] of Object.entries(s.organisations??{})){
  if(o.livelihood&&o.members[a])out.push(...policyGoals(s,a,owner,o.livelihood));
 }
 return out;
}
function policyGoals(s,a,owner,p){
 const actor=s.actors[a],n=actor.agency,institutional=owner!==a;
 const o=institutional?s.organisations[owner]:null,role=o?.roles[o.members[a]?.role];
 const stockOwner=institutional?institutionalStockAt(s,owner,actor.location):owner;
 const expansion=[];
 for(const [targetId,x] of Object.entries(p.premises??{})){
  const t=s.targets[targetId],control=s.targets[x.control],known=actor.knowledge.includes(p.opportunities[targetId])&&!t.goods.requiresKnowledge?.some(k=>!actor.knowledge.includes(k));
  if(!known||t.secret||t.opportunity||Object.values(o.offices??{}).some(y=>y.location===t.location)||x.office==='branch'&&!Object.values(o.offices??{}).some(y=>y.office==='headquarters'))continue;
  const built=Object.entries(s.goods.items).find(([,item])=>facilityOwner(item)===owner&&item.creationRecord?.facility?.target===targetId);
  if(built){if(role.permissions.includes('appoint')&&control.organisation.uses&&!built[1].facilitySale&&(equipmentCondition(s,built[0])?.remaining??1)>0)expansion.push({id:x.control,targetId:x.control,intent:'establish-office',inputs:{facility:built[0],name:x.name,office:x.office},source:'livelihood',motive:'duty',priority:85,repeat:false,done:false});continue;}
  const recipe=s.goods.recipes[t.goods.recipe];if(t.goods.uses&&t.affiliation?.roles.includes(o.members[a].role)&&stockOwner===owner&&institutionalStockAt(s,owner,t.location)===owner&&s.economy.balances[owner]-t.goods.institution.wage>=p.coinReserve&&Object.entries(recipe.inputs).every(([k,v])=>(s.goods.stocks[owner][k]??0)-v>=(p.stock[k]??0)))expansion.push({id:targetId,targetId,intent:'craft',source:'livelihood',motive:'duty',priority:75,repeat:false,done:false});
 }
 if(institutional&&(!s.goods?.stocks?.[stockOwner]||!localInstitutionalStorage(s,owner,actor.location)))return expansion;
 const coins=s.economy.balances[owner],stock=s.goods?.stocks?.[stockOwner]??{},wanted=k=>p.stock[k]??0,have=k=>stock[k]??0;
 const produced={};
 // Unique crafted items satisfy demand for their design's output type,
 // while inputs, purchases and sale quantities still require exact stock.
 for(const [k,quantity] of Object.entries(stock)){
  const creation=s.goods.items[k]?.creationRecord;
  if(!creation)continue;
  const output=Object.keys(s.goods.recipes[creation.design].outputs)[0];
  produced[output]=(produced[output]??0)+quantity;
 }
 // Fixed works satisfy construction demand at their own site, even when
 // damaged; they are never portable stock. Do not build a replacement
 // solely because an existing structure is missing from the inventory.
 const fixed=new Map();
 for(const item of Object.values(s.goods?.items??{})){
  const x=item.creationRecord;
  if(!x?.facility||facilityOwner(item)!==owner)continue;
  const output=Object.keys(s.goods.recipes[x.design].outputs)[0],key=x.facility.location+':'+output;
  fixed.set(key,(fixed.get(key)??0)+1);
 }
 // A disclosed, solvent local commercial outlet justifies one additional
 // sale lot above protected reserves. Workers need not hold treasury office
 // to produce, but the actual sale still requires that authority.
 const sales=new Map();
 for(const targetId of p.sales??[]){const t=s.targets[targetId],x=t.goods;if(t.location!==actor.location||t.secret||t.opportunity||!x.uses||!actor.knowledge.includes(p.opportunities[targetId])||x.requiresKnowledge?.some(k=>!actor.knowledge.includes(k))||prepareTreatyAccess(s,t,a)?.reason)continue;
  const buyer=s.economy.balances[x.vendor],price=marketPrice(s,x,'local',stockOwner);if(buyer===undefined||buyer<price||!price)continue;
  sales.set(x.item,Math.max(sales.get(x.item)??0,x.quantity));
 }
 const deficit=(k,t)=>Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,wanted(k)+(t.location===actor.location?sales.get(k)??0:0))-have(k)-(produced[k]??0)-(fixed.get(t.location+':'+k)??0));
 const maintenance=t=>{
  const x=t.goods;if(x?.kind!=='repair'||!x.uses||t.location!==actor.location)return false;
  const item=s.goods.items[x.item]?.creationRecord,r=x.repair,condition=equipmentCondition(s,x.item);
  if(!condition||!item)return false;
  if(item.facility?item.facility.location!==t.location||facilityOwner(s.goods.items[x.item])!==owner:!have(x.item))return false;
  const c=actor.career?.[r.profession];
  return !!c?.skills.includes(r.skill)&&(c.mastery?.[r.skill]??10)>=r.minimumMastery&&condition.maximum-condition.remaining>=Math.min(r.restore,condition.maximum);
 };
 // Known recipes create demand for inputs beyond protected reserves.
 const knowsGoods=t=>!t.goods?.requiresKnowledge?.some(k=>!actor.knowledge.includes(k));
 const eligible=Object.entries(p.opportunities).filter(([id,fact])=>(!institutional||stockOwner===owner&&institutionalStockAt(s,owner,s.targets[id].location)===owner||s.targets[id].location===actor.location)&&!s.targets[id].secret&&!s.targets[id].opportunity&&actor.knowledge.includes(fact)&&knowsGoods(s.targets[id]));
 const required={...p.stock},plans={};
 // A disclosed local creation offer exposes its actual purchasable lot.
 // Remote offers can satisfy explicit output-type demand but do not reveal
 // hidden lot identities or intrinsic compatibility before arrival.
 const offered=eligible.map(([id])=>s.targets[id]).filter(t=>t.goods?.uses&&['buy','gather'].includes(t.goods.kind)&&!t.goods.requiresKnowledge?.some(k=>!actor.knowledge.includes(k)));
 const suppliedItem=t=>t.goods.creationSupply||t.goods.medicineSupply?(t.location!==actor.location?undefined:t.goods.creationSupply?creationSupplyItem(s,t.goods):selectMedicineDose(s,t.goods.vendor,t.goods.medicineSupply.design,t.goods.medicineSupply.minimumPotency)):t.goods.item;
 const supplies=[...new Set(offered.map(suppliedItem).filter(Boolean))];
 for(const [id] of eligible){
  const t=s.targets[id],x=t.goods;
  if(maintenance(t)){const r=x.repair;required[r.material]=Math.max(required[r.material]??0,Math.min(Number.MAX_SAFE_INTEGER,wanted(r.material)+r.quantity));if(r.tool)required[r.tool]=Math.max(required[r.tool]??0,1);continue;}
  if(x?.kind!=='craft'||!x.uses||p.premises?.[id]&&(Object.values(o.offices??{}).some(y=>y.location===t.location)||p.premises[id].office==='branch'&&!Object.values(o.offices??{}).some(y=>y.office==='headquarters')))continue;
  const design=s.goods.recipes[x.recipe];
  if(!Object.keys(design.outputs).some(k=>deficit(k,t)>0))continue;
  const choice=chooseNpcCreationMaterials(s,design,stockOwner,a,{reserve:p.stock,supplies}),r=choice===null?design:resolveCreationMaterials(s,design,choice)?.recipe??design;
  plans[id]=r;
  for(const k of new Set([...Object.keys(r.inputs),...Object.keys(r.tools)])){
   if(r===design&&own(design.creation?.alternatives?.[k],'unit'))continue;
   const count=Math.min(Number.MAX_SAFE_INTEGER,(r.inputs[k]??0)+Math.max(wanted(k),r.tools[k]??0));
   required[k]=Math.max(required[k]??0,count);
  }
 }
 const shortage=k=>Math.max(0,(required[k]??0)-have(k)-Math.min(wanted(k),produced[k]??0));
 const supplyDemand=t=>{
  const k=suppliedItem(t),generic=t.goods.creationSupply||t.goods.medicineSupply?t.goods.item:k,m=t.goods.medicineSupply;
  // A reserve of a named medicinal design is met by doses that actually
  // meet the disclosed offer's potency floor, not its template or spent
  // or unsuitable doses. Only examine the buyer's own inventory.
  const qualifying=m?Object.entries(stock).reduce((n,[item,quantity])=>n+(s.goods.items[item]?.creationRecord?.design===m.design&&(craftedMedicine(s,item)?.hp??0)>=m.minimumPotency?quantity:0),0):0;
  return Math.max(k?shortage(k):0,m?Math.max(0,(required[generic]??0)-qualifying):generic?shortage(generic):0);
 };
 // Earn enough for the cheapest known needed purchase while preserving
 // savings. Do not inspect remote sellers' stock or wealth.
 const quote=(t,estimate='upper')=>marketPrice(s,t.goods,t.location===actor.location?'local':estimate,stockOwner);
 const prices=eligible.map(([id])=>s.targets[id]).filter(t=>t.goods?.kind==='buy'&&t.goods.uses&&supplyDemand(t)>0).map(t=>quote(t));
 const commerce=new Set((p.commerce??[]).flatMap(r=>[r.buy,r.sell]));
 const routes=(p.commerce??[]).filter(r=>actor.knowledge.includes(p.opportunities[r.buy])&&actor.knowledge.includes(p.opportunities[r.sell])&&knowsGoods(s.targets[r.buy])&&knowsGoods(s.targets[r.sell])&&!prepareTreatyAccess(s,s.targets[r.buy],a)?.reason&&!prepareTreatyAccess(s,s.targets[r.sell],a)?.reason);
 for(const r of routes){
  const b=s.targets[r.buy],x=s.targets[r.sell],lot=b.goods.quantity;
  if(!b.goods.uses||!x.goods.uses)continue;
  // Remote quotes are conservative published bounds, never hidden inventory.
  if(have(b.goods.item)-(required[b.goods.item]??0)<lot&&marketPrice(s,x.goods,'lower')-quote(b)>=r.margin)prices.push(quote(b));
 }
 const wages=institutional?eligible.map(([id])=>s.targets[id]).filter(t=>t.goods?.kind==='craft'&&t.goods.uses&&Object.keys(s.goods.recipes[t.goods.recipe].outputs).some(k=>deficit(k,t)>0)).map(t=>t.goods.institution.wage):[];
 const knownProfession=t=>!t.profession?.requiresKnowledge?.some(k=>!actor.knowledge.includes(k));
 const requirements=eligible.map(([id])=>s.targets[id]).filter(t=>t.profession?.uses&&['work','qualify'].includes(t.profession.kind)&&knownProfession(t)).map(t=>t.profession);
 const development=t=>{
  const x=t.profession;
  return !!x?.uses&&knownProfession(t)&&professionalStudyNeeded(actor.career?.[x.profession],x,requirements);
 };
 const tuition=institutional?[]:eligible.map(([id])=>s.targets[id]).filter(development).map(t=>t.profession.fee);
 const cashTarget=Math.min(Number.MAX_SAFE_INTEGER,p.coinReserve+(prices.length?Math.min(...prices):0)+(wages.length?Math.min(...wages):0)+(tuition.length?Math.min(...tuition):0)),cash=coins<cashTarget;
 const urgency=(missing,desired)=>Math.floor(30*missing/Math.max(1,desired));
 const out=[];
 for(const [targetId,knowledge] of Object.entries(p.opportunities)){
  const t=s.targets[targetId],k=intent(t);
  if(p.premises?.[targetId]||commerce.has(targetId)||t.secret||t.opportunity||!actor.knowledge.includes(knowledge)||!knowsGoods(t)||institutional&&(t.location!==actor.location||!t.affiliation?.roles.includes(o.members[a].role)||k!=='craft'&&!role.permissions.includes('treasury'))||n.goals.some(g=>!g.done&&g.targetId===targetId&&g.intent===k))continue;
  let priority=0,motive='duty';
  if(k==='work'){
   const x=t.profession;
   if(!cash||!x.uses||x.wage<=x.fee||coins<x.fee)continue;
   priority=35+urgency(cashTarget-coins,cashTarget);motive='survival';
  }else if(k==='appraise'){
   const x=t.goods;if(!x.uses||!have(x.item)||actor.knowledge.includes(x.appraisal.fact))continue;
   priority=55;motive='growth';
  }else if(['apprentice','qualify'].includes(k)){
   if(!development(t)||t.profession.fee>0&&coins-t.profession.fee<p.coinReserve)continue;
   priority=k==='qualify'?55:45;motive='growth';
  }else{
   const x=t.goods;
   if(!x.uses)continue;
   if(k==='sell'){
    const commercial=p.sales?.includes(targetId)&&sales.has(x.item);
    if(!cash&&!commercial)continue;
    if(x.medicineSupply){
     // The existing trade owner selects a specific eligible dose. Protect
     // both that exact lot and the generic manufactured-output reserve.
     const item=selectMedicineDose(s,stockOwner,x.medicineSupply.design,x.medicineSupply.minimumPotency);
     if(!item||have(item)-(required[item]??0)<x.quantity||have(x.item)+(produced[x.item]??0)-(required[x.item]??0)<x.quantity)continue;
    }else if(x.creationSupply){
     const item=creationSupplyItem(s,x,stockOwner);
     if(!item||have(item)-(required[item]??0)<x.quantity||have(x.item)+(produced[x.item]??0)-(required[x.item]??0)<x.quantity)continue;
    }else if(have(x.item)-(required[x.item]??0)<x.quantity)continue;
    priority=commercial?65:40+urgency(cashTarget-coins,cashTarget);motive='survival';
   }else if(k==='repair'){
    const r=x.repair;if(!maintenance(t)||have(r.material)-r.quantity<wanted(r.material)||r.tool&&!have(r.tool))continue;
    priority=60;
   }else if(k==='craft'){
    const r=plans[targetId]??s.goods.recipes[x.recipe];
    const missing=Object.keys(r.outputs).filter(k=>deficit(k,t)>0);
    if(!missing.length||institutional&&coins-(x.institution.wage??0)<p.coinReserve)continue;
    // Retain explicitly protected reserves, including reusable tools.
    if(Object.entries(r.inputs).some(([k,v])=>have(k)-v<wanted(k)))continue;
    priority=35+Math.max(...missing.map(k=>urgency(deficit(k,t),Math.min(Number.MAX_SAFE_INTEGER,wanted(k)+(sales.get(k)??0)))));
    if(institutional&&x.institution.wage>0&&n.livelihood&&s.economy.balances[a]<n.livelihood.coinReserve)priority+=20;
   }else{
    const missing=supplyDemand(t);if(!missing)continue;
    if(k==='buy'&&(coins<quote(t)||coins-quote(t)<p.coinReserve))continue;
    priority=(k==='gather'?25:15)+urgency(missing,Math.max(required[x.item]??0,required[suppliedItem(t)]??0));
   }
  }
  out.push({id:targetId,source:'livelihood',targetId,intent:k,motive:institutional?'duty':motive,priority,repeat:true,done:false});
 }
 for(const r of routes){
  const b=s.targets[r.buy],x=s.targets[r.sell],item=b.goods.item,lot=b.goods.quantity,carried=have(item)-(required[item]??0);
  let targetId,intent,priority;
  if(carried>=lot&&x.goods.uses){targetId=r.sell;intent='sell';priority=65;}
  else if(carried<lot&&b.goods.uses&&x.goods.uses&&coins-quote(b)>=p.coinReserve&&marketPrice(s,x.goods,'lower')-quote(b)>=r.margin){targetId=r.buy;intent='buy';priority=45;}
  else continue;
  if(n.goals.some(g=>!g.done&&g.targetId===targetId&&g.intent===intent))continue;
  out.push({id:targetId,source:'commerce',targetId,intent,motive:'duty',priority,repeat:true,done:false});
 }
 return [...expansion,...out];
}
