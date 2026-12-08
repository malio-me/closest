import {deepenRunicLaw} from './runic-evolution.mjs';
import {withArcaneRefinement} from './arcane-refinement.mjs';
import {withRunicRefinement} from './runic-refinement.mjs';
import {withRunicIndustry} from './runic-industry.mjs';
import {withRunicEnterprise} from './runic-enterprise.mjs';
import {candidateArcaneLaw} from './arcane.mjs';
import {arcaneHeritage,withArcaneIdentity,deepenArcaneLaw} from './arcane-identity.mjs';
import {candidateRunicLaw} from './runic.mjs';
import {runicHeritage,withRunicIdentity} from './runic-identity.mjs';
import {martialHeritage} from './martial-heritage.mjs';
import {soulHeritage} from './soul-identity.mjs';
// Authored family-specific transmission probabilities. Native trait definitions
// are reused verbatim; potential is separate and no offensive licence is granted.
export const houseHeritages={
 aurevane:{system:'arcane',trait:'arcane-heritage-mana-architecture-legendary',chance:10000,parent:'A',child:'S',focus:'mana-architecture',story:'A guarded lineage known for unusually deep mana reserves; its custodians concentrate on civil infrastructure and non-offensive service.'},
 veyr:{system:'arcane',trait:'arcane-heritage-comprehension-exceptional',chance:7500,parent:'A',child:'A',focus:'comprehension',story:'The Starwater archives record an inherited affinity for understanding formulae; the presence of this trait in any individual is confidential.'},
 ardent:{system:'runic',trait:'runic-heritage-material-resonance-legendary',chance:10000,parent:'S',child:'A',focus:'material-resonance',story:'The family glassworks preserve a hereditary sensitivity to inscription materials, distinct from learned engineering skill.'},
 solmere:{system:'runic',trait:'runic-heritage-energy-circulation-exceptional',chance:6500,parent:'B',child:'A',focus:'energy-circulation',story:'The maritime branch prizes precise core management for navigational beacons and other licensed civil works.'},
 kestrel:{system:'martial',trait:'heritage-bone-legendary',chance:10000,parent:'A',child:'A',focus:'physical-architecture',story:'The Stonepine household preserves a rare structural constitution associated with enduring physical burdens and rescue work. No hereditary offensive licence follows.'},
 velmar:{system:'soul',trait:'soul-heritage-essence-legendary',chance:10000,parent:'B',child:'A',focus:'essence-architecture',story:'The Saltwind household preserves a hereditary spiritual reservoir, traditionally cultivated for patient navigation and memorial service rather than authority over others.'},
 moonveil:{system:'arcane',trait:'arcane-heritage-affinity-exceptional',chance:8000,parent:'B',child:'S',focus:'affinity',story:'The grove branch preserves a hereditary affinity for essence studies; individuals must still earn awakening and mastery.'}
};
const catalog={...arcaneHeritage().inheritanceCatalog,...runicHeritage().inheritanceCatalog,...martialHeritage().inheritanceCatalog,...soulHeritage(2).inheritanceCatalog};
export function heritageFoundation({progressionDifficulty='standard'}={}){
 if(!['standard','high'].includes(progressionDifficulty))throw Error('invalid progression difficulty');
 const high=progressionDifficulty==='high';
 const runic=deepenRunicLaw(withRunicIdentity(candidateRunicLaw(2)),true);
 runic.cores['continental-inscription-core']={capacity:80,throughput:40};
 runic.materials['continental-inscription-plate']={tolerance:40,durability:20,families:['thermal','light','structure']};
 const arcane=withArcaneRefinement(deepenArcaneLaw(withArcaneIdentity(candidateArcaneLaw(3)),true));
 if(high){
  arcane.groupedAptitude=true;runic.groupedAptitude=true;
  // Comprehension follows each principle's own minimum circle. Formula
  // practice remains a separately earned, mana-funded requirement.
  for(const p of Object.values(arcane.principles))p.study=Math.round(720*1.38**p.minimum*Math.max(1,p.complexity/2));
  arcane.mastery=720;
  // Glyph load and native minimum Order govern inscription comprehension.
  // Keep pattern accuracy, actual substrate and proof of function separate.
  for(const g of Object.values(runic.glyphs))g.study=Math.round(960*1.48**g.minimum*Math.max(1,g.load/4));
  runic.mastery=960;
 }
 return {items:{'continental-inscription-core':{name:'Continental inscription core',kind:'material'},'continental-inscription-plate':{name:'Continental inscription plate',kind:'material'}},inheritanceCatalog:Object.fromEntries(Object.values(houseHeritages).filter(h=>['arcane','runic'].includes(h.system)).map(h=>[h.trait,catalog[h.trait]])),arcaneLaws:{'foundation-arcane':{...arcane,name:'Continental Arcane disciplines'}},runicLaws:{'foundation-runic':{...withRunicEnterprise(withRunicIndustry(withRunicRefinement(runic))),name:'Continental Runic disciplines'}}};
}
export function addHouseHeritage(b,slug,house,place,leader,heir,progressionDifficulty='standard'){
 const h=houseHeritages[slug];if(!h)return;
 if(progressionDifficulty==='high')b.stocks[house]['ancestral-'+h.system+'-focus']=1;
 const d=catalog[h.trait],fact='fact-'+slug+'-ancestral-archive',native=d.nativeLaw;
 b.facts[fact]={entityId:house,text:h.story,kind:'fact',discovery:'narrative'};
 b.actors[leader].knowledge.push(fact); // not automatically shareable, nor exposed to public rankings
 b.actors[leader].living.development={ancestry:{lineages:[d.lineage]},constitutions:[{id:h.trait,nativeLaw:native,origin:'inherited',lineage:d.lineage,expression:'dormant'}],potential:[]};
 b.families[house].law=[{constitution:h.trait,lineage:d.lineage,nativeLaw:native,parentExpression:'any',...(h.chance===10000?{transmission:'certain'}:{transmission:'chance',chance:h.chance})}];
 const law='foundation-'+h.system,arcane=h.system==='arcane',enroll=b[h.system+'Enroll']??={};
 // No manually supplied trait on the descendant: registerFamilies owns transmission.
 for(const [actor,profile] of [[leader,h.parent],[heir,h.child]]){
  enroll[actor]=h.system==='runic'?{law,talent:profile,focus:h.focus}:{law,talent:{group:h.system,disciplines:[h.system],profile},focus:h.focus};
  const p=b.actors[actor].agency;
  const training=(id,kind,priority,repeat=false)=>p.goals.push({id,intent:'cultivate-'+h.system,targetId:slug+'-'+kind,motive:'growth',priority,repeat,done:false,...(repeat?{cooldown:86400}:{})});
  if(h.system==='martial'){
   const tissues=['flesh','tendon','bone','marrow','organ'];
   training('vital','vital',99);training('awaken-lineage','awaken',98);
   for(const [i,tissue] of tissues.entries()){training('prove-'+tissue,'prove-'+tissue,95-i*2);training('condition-'+tissue,'condition-'+tissue,94-i*2,true);}
   training('circulate','circulate',55,true);continue;
  }
  if(h.system==='soul'){training('initiation','initiation',95);training('awaken-lineage','awaken',90);if(progressionDifficulty==='high')training('perception-study','study-perception',70,true);training('meditate','meditate',55,true);continue;}
  if(arcane)training('ignite','ignite',95);
  training('awaken-lineage','awaken',90);
  training('civil-study','study',70,true);
  if(arcane)training('circulate','circulate',55,true);
 }
 const target=(kind,extra={})=>({location:place,progress:0,[h.system]:{law,kind,seconds:60,dc:1,...extra},kinshipAccess:{family:house}});
 if(arcane){b.targets[slug+'-ignite']=target('ignite');b.targets[slug+'-awaken']=target('awaken-arcane-trait',{subject:h.trait});b.targets[slug+'-study']=target('study-principle',{subject:'light',effort:1});b.targets[slug+'-circulate']=target('circulate',{effort:3});}
 else if(h.system==='runic'){b.targets[slug+'-awaken']=target('awaken-runic-trait',{subject:h.trait});b.targets[slug+'-study']=target('study-glyph',{subject:'light-illuminate'});}
 else if(h.system==='martial'){
  const add=(id,kind,extra={})=>b.targets[slug+'-'+id]=target(kind,{cost:0,vitalCost:0,...extra});
  for(const tissue of ['flesh','tendon','bone','marrow','organ']){add('condition-'+tissue,'condition',{subject:tissue,effort:12,seconds:120});add('prove-'+tissue,'prove',{subject:tissue,dc:8});}
  add('vital','awaken-vital',{dc:8,seconds:120});add('awaken','awaken-trait',{subject:h.trait});add('circulate','circulate',{effort:24});
 }else if(h.system==='soul'){
  const add=(id,kind,extra={})=>b.targets[slug+'-'+id]=target(kind,{cost:0,su:0,seconds:120,...extra});
  add('initiation','awaken');add('awaken','awaken-trait',{subject:h.trait});add('meditate','meditate',{effort:10});
  if(progressionDifficulty==='high')for(const subject of ['perception','resonance','refinement'])add('study-'+subject,'study-'+subject,{effort:4,su:1,seconds:120});
 }
}
