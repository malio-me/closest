import {potentialImprovement as martialPotential} from './martial-identity.mjs';
import {potentialImprovement as soulPotential} from './soul-identity.mjs';
import {potentialImprovement as arcanePotential} from './arcane-identity.mjs';
import {potentialImprovement as runicPotential} from './runic-identity.mjs';
import {potentialImprovement as dimensionalPotential} from './dimensional-identity.mjs';
import {potentialImprovement as transmutationPotential} from './transmutation-identity.mjs';
import {potentialImprovement as covenantPotential} from './covenant-identity.mjs';
import {potentialImprovement as mysticismPotential} from './mysticism-identity.mjs';
import {potentialImprovement as godhoodPotential} from './godhood-identity.mjs';
import {facilityOwner} from './facility-title.mjs';
import {localFacilities,effectiveFacilityProperty} from './material-creation.mjs';
import {equipmentCondition,spendEquipmentWear} from './crafted-equipment.mjs';
import {craftedMedicine} from './field-items.mjs';
import {prepareKinship} from './families.mjs';
import {applyRecipeBatch} from './goods.mjs';
import {annihilatedLocation} from './world-scope.mjs';
// Native law owns progress and proof. Goods own physical stock, quality,
// provenance and wear. An assisted session is an explicit alternative.
const specs={martial:['martial','martialLaws',['condition','refine-pathway','study-technique']],soul:['souls','soulLaws',['study-perception','study-resonance','study-refinement']],arcane:['arcane','arcaneLaws',['study-principle','practice-spell']],runic:['runic','runicLaws',['study-glyph','practice-pattern']],dimensional:['dimensional','dimensionalLaws',['study']],transmutation:['transmutation','transmutationLaws',['study']],covenant:['covenant','covenantLaws',['study']],mysticism:['mysticism','mysticismLaws',['study-liturgy']],godhood:['divineFirmaments','divineFirmamentLaws',['refine-firmament']]};
// Only explicit personal transitions are supported. External applications,
 // new permissions, pacts and world claims never become aided shortcuts.
const transitions={
 martial:['prove','awaken-vital','prove-network','form-dantian','condense-vital','form-vital-core','advance-embodiment','advance-apex'],
 soul:['awaken','perceive','fortify','resonate','condense','core','palace','refine','projection','incarnation','multiplicity','dominion','true-soul','undying-soul','sovereign-soul','world-soul','astral-soul','primordial-soul'],
 arcane:['advance-circle'],runic:['advance-order'],
 dimensional:['awaken','attune-anchor','raise-boundary','form-pocket','establish-sanctuary','assert-spatial-authority','establish-dominion','raise-world-boundary','unify-space'],
 transmutation:['attune','cellular','reconstruct-tissue','restore-organ','modify-organ','integrate-systems','refine-constitution','imprint-heredity','grow-architecture'],
 covenant:['attune-spirit'],mysticism:['commune','consecrate','benediction','form-vessel','manifest'],
 godhood:['ignite-spark','stabilize-circulation','anchor-existence','manifest-authority']
};
// Replenishment and repair are separate material properties, not a general
// cultivation bonus. Only actions with a native recovery owner qualify.
const recoveryKinds={
 martial:{circulate:'recovery','restore-meridian':'reconstruction'},soul:{meditate:'recovery',stabilize:'stabilization','restore-soul-anchor':'reconstruction'},
 arcane:{circulate:'recovery',stabilize:'stabilization','restore-circuit':'reconstruction'},runic:{},
 dimensional:{recover:'recovery',stabilize:'stabilization','restore-lattice':'reconstruction'},
 transmutation:{'generate-charge':'recovery',regulate:'stabilization','restore-genesis-core':'reconstruction'},
 covenant:{resonate:'recovery',regulate:'stabilization'},
 mysticism:{'prepare-rite':'recovery'},godhood:{'draw-essence':'recovery'}
};
// Only native internal construction and genuine inherited expressions.
const structureKinds={
 martial:['open-pathway','open-gate','open-linked-pathways','form-chamber'],
 soul:['open-structure'],arcane:['open-structure'],runic:[],
 dimensional:['open-position','open-lattice-batch'],
 transmutation:['open-position','open-genesis-batch'],
 covenant:['open-position','open-nexus-batch'],mysticism:[],
 godhood:['open-position','open-firmament-batch','open-inherited-anatomy']
};
const heritageKinds={
 martial:['awaken-trait','evolve-constitution'],soul:['awaken-trait','evolve-soul-constitution'],
 arcane:['awaken-arcane-trait','evolve-arcane-trait'],runic:['awaken-runic-trait','evolve-runic-trait'],
 dimensional:['awaken-dimensional-trait','evolve-dimensional-trait'],
 transmutation:['awaken-genesis-trait','evolve-genesis-trait'],
 covenant:['awaken-covenant-trait','evolve-covenant-trait'],
 mysticism:['awaken-mysticism-trait','evolve-mysticism-trait'],
 godhood:['awaken-divine-trait','evolve-divine-trait']
};
const improvePotential={martial:martialPotential,soul:soulPotential,arcane:arcanePotential,runic:runicPotential,dimensional:dimensionalPotential,transmutation:transmutationPotential,covenant:covenantPotential,mysticism:mysticismPotential,godhood:godhoodPotential};
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const property=(k,mode)=>mode?'native-'+mode+'-'+k:'cultivation-'+k;
const hasCultivationProperty=x=>Object.entries(x?.creationRecord?.properties??x?.material?.properties??{}).some(([k,v])=>/^(cultivation-|native-recovery-|native-stabilization-|native-protection-|native-reconstruction-|native-structure-|native-heritage-|native-insight-|native-potential-)/.test(k)&&v>=40);
const aidFactor=(x,kind,v)=>1+Math.min(kind==='material'&&(x.material?.grade??0)>=5?5:3,Math.floor(v/40));
// Concentrated absorption is an explicit risky use of two compatible rare
// trophies. Affinity is derived from actual material properties, not rank.
const concentrated=(x,k,v)=>x.kind==='material'&&x.material?.grade>=5&&v>=160&&x.material.properties[property(k)]===Math.max(...Object.entries(x.material.properties).filter(([p])=>p.startsWith('cultivation-')).map(([,n])=>n));
// Describe the native failure exposure to the GM and player before commitment.
const hazards={martial:'physical-exhaustion-or-vital-loss',soul:'coherence-loss',arcane:'stability-loss',runic:'mana-loss',dimensional:'strain-and-lattice-wear',transmutation:'regulatory-strain-and-metabolic-loss',covenant:'resonance-strain',mysticism:'sacred-charge-loss',godhood:'divine-essence-loss'};
function practice(s,t){
 const key=Object.keys(specs).find(k=>t[k]),p=key&&t[key],l=p&&s[specs[key][1]]?.[p.law];
 const recovery=p&&(recoveryKinds[key][p.kind]??(structureKinds[key].includes(p.kind)?'structure':heritageKinds[key].includes(p.kind)?'heritage':undefined));
 const insight=p&&specs[key][2].includes(p.kind)?(key==='soul'?p.kind.slice(6):p.subject):undefined;
 return l?.groupedAptitude&&(specs[key][2].includes(p.kind)||transitions[key].includes(p.kind)||recovery)?{key,p,l,breakthrough:transitions[key].includes(p.kind),recovery,insight}:null;
}
function value(s,item,key,kind,mode){
 const x=s.goods?.items[item],prop=property(key,mode);
 if(!x)return 0;
 if(kind==='facility')return x.creationRecord?.facility?effectiveFacilityProperty(s,item,prop):0;
 if(kind==='medicine')return x.kind==='medicine'&&craftedMedicine(s,item)?x.creationRecord.properties[prop]??0:0;
 if(kind==='treasure'&&x.kind==='tool'&&x.creationRecord)return x.creationRecord.properties[prop]??0;
 if(x.kind!==(kind==='treasure'?'tool':'material')||!x.material)return 0;
 const m=x.material;return Number(BigInt(m.properties[prop]??0)*BigInt(m.purity)*BigInt(m.condition)/10000n);
}
export function validCultivationAid(s,t){
 const a=t.cultivationAid,k=practice(s,t);
 if(!a||typeof a!=='object'||Array.isArray(a)||!k||!['material','medicine','facility','treasure'].includes(a.kind)||typeof a.item!=='string'||!own(s.goods?.items,a.item)||Object.keys(a).some(k=>!['kind','item','intensive','protection','insight','potential','lesson'].includes(k))||a.intensive!==undefined&&(a.intensive!==true||a.kind!=='material'||k.breakthrough||k.recovery)||a.lesson!==undefined&&(typeof a.lesson!=='string'||!a.lesson||a.intensive||a.insight||a.potential||k.breakthrough||k.recovery)||a.potential!==undefined&&(a.potential!==true||a.kind!=='material'||a.insight||a.intensive||k.recovery||k.breakthrough)||a.insight!==undefined&&(a.insight!==true||!k.insight||a.intensive||!['material','medicine'].includes(a.kind))||a.protection!==undefined&&(!a.intensive||typeof a.protection!=='string'||a.protection===a.item||s.goods.items[a.protection]?.kind!=='medicine'||!s.goods.items[a.protection]?.creationRecord)||!Object.keys(t).every(k=>['location','progress', 'affiliation','kinshipAccess','sponsorshipAccess','cultivationAid',...Object.keys(specs)].includes(k))||Object.keys(specs).filter(k=>t[k]).length!==1)return false;
 const x=s.goods.items[a.item];return a.kind==='material'?x.kind==='material'&&!!x.material:a.kind==='medicine'?x.kind==='medicine'&&!!x.creationRecord:a.kind==='facility'?!!x.creationRecord?.facility:x.kind==='tool';
}
function access(s,a,t,k,modeOverride){
 const d=t.cultivationAid,x=s.goods.items[d.item],actor=s.actors[a];
 if(actor.location!==t.location||annihilatedLocation(s,t.location))return null;
 if(t.kinshipAccess&&prepareKinship(s,t,a)?.reason)return null;
 const descriptor=practice(s,t),mode=modeOverride??(d.potential?'potential':d.insight?'insight-'+descriptor.insight:descriptor?.recovery),v=value(s,d.item,k,d.kind,mode);
 if(v<40||d.potential&&(x.material?.grade<9||x.material?.rarity!=='heavenly'||!x.material?.source||v<600)||Object.values(x.appraisal??{}).some(f=>!actor.knowledge.includes(f))||d.intensive&&!concentrated(x,k,v))return null;
 if(d.kind==='facility'){
  const owner=facilityOwner(x),o=s.organisations?.[owner];
  // Private facilities require personal title or the exact known
  // affiliated institution; merely knowing the owner is insufficient.
  const institution=o&&o.members[a]&&actor.knowledge.includes(o.entryFact??'fact-'+owner)&&((t.affiliation?.id===owner)||(t.kinshipAccess?.family===owner))?owner:a;
  if(!localFacilities(s,a,institution).some(([id])=>id===d.item))return null;
  const integrity=equipmentCondition(s,d.item),wear=s.goods.recipes[x.creationRecord.design].creation.facility.durability?.wear??0;
  if(integrity&&integrity.remaining<wear)return null;
  return {kind:d.kind,item:d.item,owner,value:v,factor:aidFactor(x,d.kind,v),...(wear?{wear}:{})};
 }
 const family=d.kind==='treasure'&&t.kinshipAccess?.family,owner=family||a;
 if(family&&(!s.organisations?.[family]?.members[a]||!actor.knowledge.includes(s.organisations[family].entryFact??'fact-'+family)))return null;
 const amount=d.intensive?2:1;
 if(!((s.goods.stocks[owner]?.[d.item]??0)>=amount))return null;
 // Ordinary autonomous practice may not consume protected livelihood stock.
 if(['material','medicine'].includes(d.kind)&&actor.agency&&(s.goods.stocks[owner][d.item]-amount)<(actor.agency.livelihood?.stock?.[d.item]??0))return null;
 if(d.kind==='medicine'&&t[k].seconds<craftedMedicine(s,d.item).seconds)return null;
 return {kind:d.kind,item:d.item,owner,value:v,factor:aidFactor(x,d.kind,v)*(d.intensive?2:1),...(['medicine','material'].includes(d.kind)?{amount}:{}),...(d.intensive?{intensive:true,difficultyIncrease:8}:{})};
}
// A shared potential group is one existing innate grade. Recompute all
// its native families atomically, preserving their separate focus and
// requiring the same real heavenly specimen to resonate with every path.
// No implicit improvement of professions or unassessed/legacy families.
function potentialChanges(s,a,key,item){
 const entries=s.actors[a].living.development?.potential??[];
 const group=entries.find(g=>g.disciplines.includes(key));
 if(!group)return null;
 const changes=new Map();
 for(const system of group.disciplines){
  if(!own(specs,system)||value(s,item,system,'material','potential')<600)return null;
  const [registry,laws]=specs[system],m=s[registry]?.[a],l=s[laws]?.[m?.law];
  if(!m?.assessed||!l?.groupedAptitude)return null;
  const native=improvePotential[system](s,a,l);
  if(!native?.length)return null;
  for(const change of native){
   const prior=changes.get(change.group);
   if(prior&&(prior.before!==change.before||prior.after!==change.after))return null;
   if(!prior)changes.set(change.group,change);
  }
 }
 return [...changes.values()];
}
export function prepareCultivationAid(s,q,t,plans){
 if(!t.cultivationAid)return null;
 if(!validCultivationAid(s,t))return {reason:'cultivation-aid'};
 const {key,p,l,breakthrough,recovery}=practice(s,t),m=s[specs[key][0]]?.[q.actorId],plan=plans[key],support=access(s,q.actorId,t,key);
 if(!m||!plan||plan.reason||!support)return {reason:'cultivation-aid'};
 // Native substrate and the supplemental material are distinct portions.
 // Applies to all eligible preparation, heritage, construction and proof
 // actions, including a Genesis organ modification or hereditary imprint.
 if(support.amount&&plan.consume?.item===support.item&&(s.goods.stocks[support.owner]?.[support.item]??0)<plan.consume.amount+support.amount+(s.actors[q.actorId].agency?.livelihood?.stock?.[support.item]??0))return {reason:'cultivation-aid'};
 if(t.cultivationAid.potential){
  // Only an assessed practitioner can attempt this rare irreversible
  // refinement. The actual specimen is spent even if absorption fails.
  if(!m.assessed||p.seconds<60||plan.action.dc<=0)return {reason:'cultivation-aid'};
  const changes=potentialChanges(s,q.actorId,key,support.item);
  if(!changes?.length||!Number.isSafeInteger(plan.action.dc+12))return {reason:'cultivation-aid'};
  plan.action={...plan.action,dc:plan.action.dc+12};
  plan.intensiveCultivation=true;
  const {factor,...paid}=support;
  return {...paid,system:key,mode:'potential',difficultyIncrease:12,hazard:hazards[key],changes};
 }
 if(recovery==='structure'||recovery==='heritage'){
  if(!['material','medicine'].includes(support.kind)||support.value<120)return {reason:'cultivation-aid'};
  // The ordinary native planner has already established eligibility,
  // including original reserve, sequence, rank and inherited identity.
  // Exceptional catalysts ease construction stress and its investment;
  // they cannot create extra positions or an unowned constitution.
  const discount=Math.min(60,Math.floor(support.value/40)*10);
  const fields={martial:[['p','vitalCost']],soul:[['p','su']],arcane:[['action','cost']],runic:[['action','cost']],dimensional:[[null,'sru'],[null,'strain']],transmutation:[[null,'gcu'],[null,'strain']],covenant:[[null,'cru'],[null,'strain']],mysticism:[[null,'charge']],godhood:[[null,'deu']]}[key];
  const effects=[];
  for(const [container,field] of fields){
   const base=container?plan[container]?.[field]:plan[field];
   if(!Number.isSafeInteger(base)||base<=0)continue;
   const cost=Number((BigInt(base)*BigInt(100-discount)+99n)/100n);
   // Structural strain may be absorbed entirely when it is one unit.
   const actual=field==='strain'?Math.floor(base*(100-discount)/100):Math.max(1,cost);
   if(actual>=base)continue;
   if(container)plan[container]={...plan[container],[field]:actual};else plan[field]=actual;
   effects.push({field,base,cost:actual});
  }
  // A zero-cost native awakening still has a real resolution hurdle.
  // Catalyst affects that roll only when no native investment is reduced.
  const proofModifier=effects.length?0:Math.min(5,Math.floor(support.value/40));
  if(proofModifier&&(!Number.isSafeInteger(plan.modifier+proofModifier)||plan.action.dc<=0))return {reason:'cultivation-aid'};
  plan.modifier+=proofModifier;
  const {factor,...paid}=support;
  return {...paid,system:key,mode:recovery,...(p.subject!==undefined?{subject:p.subject}:p.group!==undefined?{group:p.group}:{}),...(effects.length?{effects}:{proofModifier})};
 }
 if(recovery==='reconstruction'){
  // A real, already eligible native reconstruction is supported by a
  // compatible regenerative substrate. Do not remove injury gates or
  // replace ordinary Genesis substrate, time, or strain.
  if(!['medicine','material'].includes(support.kind))return {reason:'cultivation-aid'};
  const discount=Math.min(50,Math.floor(support.value/40)*10);
  const field={martial:'vitalCost',soul:'su',arcane:'cost',dimensional:'sru',transmutation:'gcu'}[key];
  const container=key==='arcane'?'action':['martial','soul'].includes(key)?'p':null;
  const base=container?plan[container][field]:plan[field];
  if(!Number.isSafeInteger(base)||base<2)return {reason:'cultivation-aid'};
  const cost=Math.max(1,Math.ceil(base*(100-discount)/100));
  if(cost>=base)return {reason:'cultivation-aid'};
  if(container)plan[container]={...plan[container],[field]:cost};else plan[field]=cost;
  const {factor,...paid}=support;
  return {...paid,system:key,mode:recovery,injury:p.subject,resource:{field,base,cost}};
 }
 if(recovery){
  // Each field is still resolved by its native apply function, at normal
  // expenditure and time. Finite sources and existing recovery ceilings
  // cannot be overdrawn; no replenishment of an unopened reserve.
  const factor=1+Math.min(3,Math.floor(support.value/40));
  const fields=key==='dimensional'&&p.kind==='stabilize'
   ?[['relief',m.strain],['repair',l.integrity-m.integrity]]
   :[[plan.sustainedGainField??'gain',key==='godhood'?Math.min(p.amount,plan.sustainedRemaining??0):plan.sustainedRemaining]];
  const effects=[];
  for(const [field,remaining] of fields){
   const base=plan[field];if(!Number.isSafeInteger(base)||base<=0||!Number.isSafeInteger(remaining)||remaining<=base)continue;
   const gain=Number([BigInt(remaining),BigInt(base)*BigInt(factor)].reduce((a,b)=>a<b?a:b));
   if(gain>base)effects.push({field,base,planned:gain});
  }
  if(!effects.length)return {reason:'cultivation-aid'};
  for(const effect of effects)plan[effect.field]=effect.planned;
  delete plan.sustainedRemaining;
  return {...support,system:key,mode:recovery,factor,effects};
 }
 if(breakthrough){
  // The caller has already obtained the normal, payable native proof plan.
  // Certain repeated spatial/Genesis applications are not first breakthroughs.
  if(['dimensional','transmutation','covenant'].includes(key)&&!plan.proof||plan.action.dc<=0||!Number.isSafeInteger(plan.modifier))return {reason:'cultivation-aid'};
  // A recurrent sacred/divine application may have the same native kind
  // as a first proof. The existing rank determines which one is advancing.
  // All patron permissions, owned architecture and resource checks have
  // already passed in the native planner; none is supplied by the aid.
  if(key==='mysticism'&&({commune:0,consecrate:1,benediction:2,'form-vessel':4,manifest:5}[p.kind]!==m.proofs.length))return {reason:'cultivation-aid'};
  if(key==='godhood'&&({'ignite-spark':0,'stabilize-circulation':1,'anchor-existence':3,'manifest-authority':6}[p.kind]!==m.proofs.length))return {reason:'cultivation-aid'};
  const {factor,...paid}=support,proofModifier=Math.min(5,factor-1);
  if(!Number.isSafeInteger(plan.modifier+proofModifier))return {reason:'cultivation-aid'};
  plan.modifier+=proofModifier;
  return {...paid,system:key,mode:'breakthrough',proofModifier};
 }
 const field=plan.sustainedGainField??(['transmutation','covenant'].includes(key)?'studyGain':'gain');
 const remaining=plan.sustainedRemaining??(key==='mysticism'?l.liturgyRequirements?.[m.proofs.length]-(m.liturgy?.[m.proofs.length]??0):key==='godhood'?l.alignmentRequirements?.[m.proofs.length]-(m.alignment?.[m.proofs.length]??0):key==='covenant'?l.studyRequirements?.[p.subject]-(m.study[p.subject]??0):undefined);
 if(!Number.isSafeInteger(remaining)||remaining<=0||!Number.isSafeInteger(plan[field])||plan[field]<=0)return {reason:'cultivation-aid'};
 // Preparation quality never changes native proof or capacity.
 // Preserve environmental suppression and costs; consume the exact portions.
 // Do not expose an intensive session when ordinary absorption would
 // already finish the preparation. The native action owns the roll and
 // its failure effects; both portions are spent even on failure.
 if(t.cultivationAid.insight){
  // A specifically resonant treasure contains a finite insight, not a
  // universal learning multiplier. It adds bounded native preparation.
  if(support.value<120)return {reason:'cultivation-aid'};
  const base=plan[field],gain=Number([BigInt(remaining),BigInt(base)+BigInt(support.value)*10n].reduce((a,b)=>a<b?a:b));
  if(gain<=base)return {reason:'cultivation-aid'};
  plan[field]=gain;delete plan.sustainedRemaining;
  const {factor,...paid}=support;
  return {...paid,system:key,mode:'insight',subject:p.subject??p.kind.slice(6),insightGain:gain-base};
 }
 let protection;
 if(support.intensive){
  if(t.cultivationAid.protection){
   const medicine=access(s,q.actorId,{...t,cultivationAid:{kind:'medicine',item:t.cultivationAid.protection}},key,'protection');
   if(!medicine)return {reason:'cultivation-aid'};
   protection={item:medicine.item,owner:medicine.owner,amount:1,reduction:Math.min(75,Math.floor(medicine.value/40)*25)};
   plan.cultivationProtection=protection.reduction;
  }
  if(BigInt(plan[field])*BigInt(support.factor/2)>=BigInt(remaining)||!Number.isSafeInteger(plan.action.dc+support.difficultyIncrease))return {reason:'cultivation-aid'};
  plan.action={...plan.action,dc:plan.action.dc+support.difficultyIncrease};
  plan.intensiveCultivation=true;
 }
 const assisted=Number([BigInt(remaining),BigInt(plan[field])*BigInt(support.factor)].reduce((a,b)=>a<b?a:b));
 if(t.cultivationAid.lesson&&assisted<=plan[field])return {reason:'cultivation-aid'};
 plan[field]=assisted;
 // Preserve a native repeatable preparation bound only for ordinary
 // stable aids. Never manufacture a sustained bound for a changing
 // environment, finite lesson, risky absorption, insight or worn facility.
 if(support.intensive||t.cultivationAid.lesson||support.kind==='facility')delete plan.sustainedRemaining;
 return {...support,system:key,...(support.intensive?{hazard:hazards[key]}:{}),...(protection?{protection}:{})};
}
export function applyCultivationAid(s,p,success=false){
 if(!p)return null;
 if(p.amount)applyRecipeBatch(s,p.owner,{success:{[p.item]:-p.amount}},true);
 if(p.protection)applyRecipeBatch(s,p.protection.owner,{success:{[p.protection.item]:-p.protection.amount}},true);
 const condition=p.wear?spendEquipmentWear(s,p):null;
 if(p.mode==='potential'){
  if(success){
   const entries=s.actors[p.owner].living.development.potential;
   for(const change of p.changes){
    const g=entries.find(x=>x.group===change.group);
    if(!g||g.profile!==change.before)throw Error('stale aptitude improvement');
    g.profile=change.after;
   }
  }
  const {changes,...receipt}=p;
  return {...receipt,improved:success,...(success?{changes}:{})};
 }
 return {...p,...(condition?{condition}:{})};
}
// Only authored or already derived local exercises are cloned, with all their
// institutional or household restrictions intact. A consumed or transferred
// item makes a previously registered assisted option unusable.
export function cultivationAidCandidates(s,a,contextual=[],lessons=[]){
 const actor=s.actors[a];if(!actor||!s.goods)return [];
 const stock=Object.entries(s.goods.stocks[a]??{}).filter(([id,n])=>n>0&&hasCultivationProperty(s.goods.items[id])).map(([id])=>id);
 const facilities=localFacilities(s,a).filter(([,x])=>hasCultivationProperty(x)).map(([id])=>id);
 const groups=Object.keys(s.organisations??{}).filter(id=>s.organisations[id].members[a]);
 for(const owner of groups)for(const [id] of localFacilities(s,a,owner))if(!facilities.includes(id)&&hasCultivationProperty(s.goods.items[id]))facilities.push(id);
 const household=groups.filter(id=>s.families?.[id]&&!prepareKinship(s,{kinshipAccess:{family:id}},a)?.reason&&Object.keys(s.goods.stocks[id]??{}).some(k=>hasCultivationProperty(s.goods.items[k])));
 if(!stock.some(id=>['material','medicine','tool'].includes(s.goods.items[id]?.kind))&&!facilities.length&&!household.length)return [];
 const result=[];
 for(const t of [...Object.values(s.targets),...contextual]){
  if(t.location!==actor.location||t.cultivationAid||!Object.keys(t).every(k=>['location','progress','affiliation','kinshipAccess','sponsorshipAccess',...Object.keys(specs)].includes(k)))continue;
  const d=practice(s,t);if(!d||s[specs[d.key][0]]?.[a]?.law!==d.p.law)continue;
  const family=t.kinshipAccess?.family,items=family&&household.includes(family)?Object.keys(s.goods.stocks[family]??{}):stock;
  for(const [kind,ids] of [['material',stock],['medicine',stock],['facility',facilities],['treasure',items]]){
   const best=ids.map(item=>({item,kind,value:value(s,item,d.key,kind,d.recovery)})).filter(x=>x.value>=40).sort((x,y)=>y.value-x.value||x.item.localeCompare(y.item)).find(x=>access(s,a,{...t,cultivationAid:{item:x.item,kind}},d.key));
   if(best){
    const target={...structuredClone(t),progress:0,cultivationAid:{kind,item:best.item}};
    result.push({key:d.key,target});
    // Only a genuine active accepted lesson on this registered exercise.
    if(!d.breakthrough&&!d.recovery)for(const lesson of lessons.filter(x=>x.native&&x.student===a&&x.status==='active'&&s.targets[x.target]===t)){
     result.push({key:d.key,target:{...target,cultivationAid:{...target.cultivationAid,lesson:lesson.id}}});
    }
   }
   if(kind==='material'&&!actor.agency&&!d.breakthrough&&!d.recovery&&d.p.seconds>=60&&s[specs[d.key][0]][a].assessed){
    for(const item of ids.filter(item=>value(s,item,d.key,kind,'potential')>=600&&access(s,a,{...t,cultivationAid:{kind,item,potential:true}},d.key)))result.push({key:d.key,target:{...structuredClone(t),progress:0,cultivationAid:{kind,item,potential:true}}});
   }
   if(d.insight&&['material','medicine'].includes(kind)){
    const insight=ids.map(item=>({item,value:value(s,item,d.key,kind,'insight-'+d.insight)})).filter(x=>x.value>=120).sort((x,y)=>y.value-x.value||x.item.localeCompare(y.item)).find(x=>access(s,a,{...t,cultivationAid:{kind,item:x.item,insight:true}},d.key));
    if(insight)result.push({key:d.key,target:{...structuredClone(t),progress:0,cultivationAid:{kind,item:insight.item,insight:true}}});
   }
   // Autonomous actors do not silently choose a risky alternative to their
   // existing ordinary practice. Explicit authored goals still use the planner.
   if(kind==='material'&&!actor.agency&&!d.breakthrough&&!d.recovery){
    const intensive=ids.map(item=>({item,kind,intensive:true,value:value(s,item,d.key,kind)})).filter(x=>x.value>=160).sort((x,y)=>y.value-x.value||x.item.localeCompare(y.item)).find(x=>access(s,a,{...t,cultivationAid:{item:x.item,kind,intensive:true}},d.key));
    if(intensive){
     const base={kind,item:intensive.item,intensive:true};
     result.push({key:d.key,target:{...structuredClone(t),progress:0,cultivationAid:base}});
     const guard=stock.filter(item=>s.goods.items[item].kind==='medicine').map(item=>({item,value:value(s,item,d.key,'medicine','protection')})).filter(x=>x.value>=40).sort((x,y)=>y.value-x.value||x.item.localeCompare(y.item)).find(x=>access(s,a,{...t,cultivationAid:{kind:'medicine',item:x.item}},d.key,'protection'));
     if(guard)result.push({key:d.key,target:{...structuredClone(t),progress:0,cultivationAid:{...base,protection:guard.item}}});
    }
   }
  }
 }
 return result;
}
// Opening stock and recipes use the same finite market/creation laws as
// every other object. These are material properties, not new resources.
const material=(origin,form,properties,grade=3)=>({grade,rarity:grade>3?'rare':'uncommon',purity:90,condition:100,origin,form,unit:'piece',properties,traits:['cultivation-assist']});
export function cultivationGoods(){
 const items={
  'verdan-root':{name:'Verdan marrow root',kind:'material',material:material('Silvergrove','herb',{'cultivation-martial':90,'cultivation-transmutation':100,'native-recovery-martial':100,'native-stabilization-transmutation':100,medicine:120})},
  'lucent-quartz':{name:'Lucent resonance quartz',kind:'material',material:material('Luminspire','crystal',{'cultivation-arcane':120,'cultivation-runic':100,'cultivation-soul':80,'cultivation-dimensional':70,'native-recovery-arcane':100,'native-recovery-dimensional':80,'native-stabilization-arcane':80,hardness:160})},
  'votive-amber':{name:'Votive amber',kind:'material',material:material('Highmere','resin',{'cultivation-covenant':100,'cultivation-mysticism':90,'cultivation-godhood':70,'native-recovery-covenant':90,'native-recovery-mysticism':90})},
  'verdan-cultivation-tonic':{name:'Prepared Verdan cultivation tonic',kind:'medicine'},
  'lucent-practice-chamber':{name:'Lucent practice chamber',kind:'facility'},
  'verdan-conditioning-pavilion':{name:'Verdan conditioning pavilion',kind:'facility'},
  'votive-contemplation-sanctum':{name:'Votive contemplation sanctum',kind:'facility'}
 };
 for(const k of ['martial','soul','arcane','runic'])items['ancestral-'+k+'-focus']={name:'Ancestral '+k+' cultivation focus',kind:'tool',material:material('Ancestral household treasury','heirloom',{[property(k)]:180},6)};
 return items;
}
