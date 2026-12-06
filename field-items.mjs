// Portable actions are narrowly limited to real inventory-backed self-care
// and equipment fitting/repair. No remote access to workshops or other actors.
import {contextualFitting,prepareEquipment} from './crafted-equipment.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const only=(o,keys)=>!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>keys.includes(k));
export const fieldMedicines={
 'moonleaf-draught':{hp:20,seconds:30},
 'wintermoss-salve':{hp:14,seconds:30},
 'stonebreak-elixir':{hp:0,seconds:45,site:'legs',block:'walk',descriptions:['Stone-stiffened joints','Mineralized leg joints']},
 'venomclearing-tonic':{hp:6,seconds:45,site:'arm',block:'grip',descriptions:['Venomous puncture','Envenomed arm wound','Deep venomous puncture']}
};
export function fieldRemedy(c,h){
 const m=fieldMedicines[c.medicine?.item];if(!m?.site)return;
 return h.injuries.find(i=>i.site===m.site&&i.blocks?.includes(m.block)&&m.descriptions.includes(i.description))?.id;
}
// Newly prepared medicines use the actual component-derived potency.
 // Fixed legacy remedies keep their original authored laws. Zero-potency
 // products are still physical items but cannot restore health.
export function craftedMedicine(s,key){
 const item=s.goods?.items[key],x=item?.creationRecord,m=x&&s.goods.recipes[x.design]?.creation?.medicine;
 if(item?.kind!=='medicine'||!m)return null;
 const hp=Math.min(m.maximum,Math.floor((x.properties[m.property]??0)/m.divisor));
 return hp>0?{hp,seconds:m.seconds}:null;
}
// A registered design identifies the advertised medicine class; ownership
// and the individual derived potency decide which real dose is supplied.
export function validMedicineSupply(s,item,design,minimumPotency){
 const r=s.goods?.recipes?.[design];
 return !!r?.creation?.medicine&&Object.keys(r.outputs).length===1&&Object.hasOwn(r.outputs,item)&&Number.isSafeInteger(minimumPotency)&&minimumPotency>=1&&minimumPotency<=r.creation.medicine.maximum;
}
export function selectMedicineDose(s,owner,design,minimumPotency){
 const stock=s.goods?.stocks?.[owner]??{};
 return Object.keys(stock).sort().find(k=>stock[k]>0&&s.goods.items[k]?.creationRecord?.design===design&&(craftedMedicine(s,k)?.hp??0)>=minimumPotency);
}
export function installCraftedMedicine(s,key,location){
 const m=craftedMedicine(s,key);if(!m)return;
 const id='use-'+key;
 if(own(s.targets,id))throw Error('duplicate crafted medicine action');
 s.targets[id]={location,progress:0,portableItem:true,healthCare:{kind:'treat',hp:m.hp,cost:0,seconds:m.seconds,uses:1,medicine:{item:key,amount:1}}};
}
export function craftedManuscript(s,key){
 const item=s.goods?.items[key],x=item?.creationRecord;
 return x&&['book','manuscript','manual'].includes(item.kind)?s.goods.recipes[x.design]?.creation?.manuscript:null;
}
export function installCraftedManuscript(s,key,location){
 const b=craftedManuscript(s,key);if(!b)return;
 const id='read-'+key;
 if(own(s.targets,id))throw Error('duplicate crafted manuscript action');
 s.targets[id]={location,progress:0,portableItem:true,goods:{kind:'read',item:key,cost:0,seconds:b.seconds,dc:0,uses:1}};
}
export function validManuscriptRead(s,p){
 const b=craftedManuscript(s,p.item);
 return !!b&&only(p,['kind','item','cost','seconds','dc','uses'])&&p.kind==='read'&&p.cost===0&&p.dc===0&&p.seconds===b.seconds&&p.uses===1;
}
export function validateFieldItem(s,t){
 if(!own(t,'portableItem'))return;
 if(t.portableItem!==true||!only(t,['location','progress','goods','healthCare','portableItem'])||!!t.goods===!!t.healthCare)throw Error('invalid portable item action');
 if(t.goods){
  const p=t.goods;if(p.kind==='read'){if(!validManuscriptRead(s,p))throw Error('invalid portable manuscript action');return;}
  const record=s.goods?.items[p.item]?.creationRecord;
  if(!record||!s.goods.recipes[record.design]?.creation?.equipment||!['equip','unequip','repair'].includes(p.kind)||!only(p,['kind','item','cost','seconds','dc','uses','repair'])||p.kind==='repair'&&(!p.repair||s.goods.items[p.repair.tool]?.kind!=='tool')||p.kind!=='repair'&&(p.repair!==undefined||p.dc!==0||p.cost!==0))throw Error('invalid portable equipment action');
 }else{
  const c=t.healthCare,m=own(fieldMedicines,c.medicine?.item)?fieldMedicines[c.medicine.item]:craftedMedicine(s,c.medicine?.item);
  if(!m||s.goods?.items[c.medicine.item]?.kind!=='medicine'||!only(c,['kind','hp','cost','seconds','uses','medicine','remedy'])||c.kind!=='treat'||c.hp!==m.hp||c.cost!==0||c.seconds!==m.seconds||c.medicine.amount!==1||s.goods.items[c.medicine.item].creationRecord&&c.uses>1||!only(c.medicine,['item','amount'])||(m.site?c.remedy!==true:c.remedy!==undefined))throw Error('invalid portable medicine action');
 }
}
export function portableFieldAction(t){return t.portableItem===true;}
export function fieldItemView(s,a){
 const stock=s.goods?.stocks[a]??{},options=[];
 for(const [target,t] of Object.entries(s.targets)){
  if(!t.portableItem)continue;
  const item=t.goods?.item??t.healthCare?.medicine?.item;if(!(stock[item]>0)||!(t.goods?.uses??t.healthCare?.uses))continue;
  if(t.goods?.kind==='read'){const b=craftedManuscript(s,item),known=s.actors[a].knowledge;if(b.facts.every(k=>known.includes(k)))continue;}
  if(['equip','unequip'].includes(t.goods?.kind)&&prepareEquipment(s,a,t.goods).reason)continue;
  options.push({target,item,name:s.goods.items[item].name,intent:t.goods?.kind??'treat',...(t.healthCare?{hp:t.healthCare.hp,...(t.healthCare.remedy?{injury:fieldMedicines[item].site}: {})}:{})});
 }
 // Existing authored actions take precedence; new compatible objects
 // are projected from actual inventory without changing world state.
 for(const [item,quantity] of Object.entries(stock))if(quantity>0){
  for(const intent of ['equip','unequip']){
   const fitting=contextualFitting(s,a,item,intent);
   if(fitting)options.push({target:fitting.targetId,item,name:s.goods.items[item].name,intent});
  }
 }
 return options.length?{portableItems:options}:{};
}
