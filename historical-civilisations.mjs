// WG-02: distinct inhabited polities authored into the existing world.
// Profiles are examples for genesis, not a new sovereignty or race engine.
import {routeToward} from './world-routines.mjs';
import {regionAt} from './world-scope.mjs';
import {drawPopulation,populationName} from './population.mjs';
import {mortalBody,racialProfile} from './species.mjs';
import {eraCulture,eraTalent,scopedEra} from './historical-eras.mjs';
import {attachDivineTradition} from './starting-world-divine.mjs';
const YEAR=365*86400;
// Existing historical owners, not a parallel list of ranks or abilities.
const mortalPaths=['martial','soul','runic','arcane','dimensional','transmutation','covenant','mysticism'];
const examplePaths=['martial','soul','runic'];
const profiles={
 cultivation:{title:'Lineage Confederacy',race:'elf',secondary:'human',government:'dynastic',office:'Lineage regent',profession:'lineage-instruction',skill:'method-comparison',job:'Method examiner',purpose:'comparing schools of cultivation and maintaining recognised lineage archives',origin:'mutual protection agreements between independent cultivation families',population:3400,production:32,travel:1800,ancient:'soul'},
 withering:{title:'Archive Protectorate',race:'dwarf',secondary:'halfling',government:'appointed',office:'Chief conservator',profession:'relic-conservation',skill:'text-preservation',job:'Relic conservator',purpose:'recovering damaged manuals and cataloguing dwindling materials',origin:'an alliance of displaced archive households after successive shortages',population:560,production:4,travel:21600,ancient:'soul'},
 enlightenment:{title:'Works Republic',race:'dwarf',secondary:'goblin',government:'divided',office:'Works director',profession:'aether-engineering',skill:'apparatus-inspection',job:'Aether engineer',purpose:'inspecting engineered apparatus and maintaining transport and heating works',origin:'a compact between independent workshops and transport associations',population:7200,production:55,travel:900,ancient:'runic'},
 geniuses:{title:'Merit Collegiate',race:'human',secondary:'elf',government:'appointed',office:'Chief examiner',profession:'method-research',skill:'comparative-analysis',job:'Method researcher',purpose:'comparing original methods and administering public technical evaluations',origin:'a federation of independent research schools after a dispute over hereditary access',population:4800,production:26,travel:3600,ancient:'runic'},
 war:{title:'March Confederation',race:'orc',secondary:'human',government:'divided',office:'March marshal',profession:'convoy-logistics',skill:'supply-routing',job:'Convoy planner',purpose:'arranging convoy routes and provisions for defensive formations',origin:'mutual defence and evacuation compacts among vulnerable settlements',population:2100,production:6,travel:28800,ancient:'martial'},
 beasts:{title:'Kin-Territory Compact',race:'era-velari',secondary:'beastfolk',government:'dynastic',office:'Territorial elder',profession:'territory-stewardship',skill:'migration-records',job:'Territory surveyor',purpose:'recording migrations, negotiating passage and maintaining habitat boundaries',origin:'an agreement among native sapient lineages and neighbouring migrant communities',population:1900,production:22,travel:10800,ancient:'martial'},
 divine:{title:'Sacred Household League',race:'elf',secondary:'human',government:'divided',office:'Household speaker',profession:'sacred-jurisprudence',skill:'charter-interpretation',job:'Sacred charter interpreter',purpose:'interpreting obligations between independent sacred houses and civic authorities',origin:'a truce between competing ancestral observances and ordinary civic communities',population:3900,production:21,travel:7200,ancient:'soul'},
 heroes:{title:'Expedition League',race:'beastfolk',secondary:'human',government:'appointed',office:'Expedition convener',profession:'expedition-cartography',skill:'route-recording',job:'Expedition cartographer',purpose:'surveying routes and maintaining independent exploration records',origin:'cooperative expeditions that established safe routes between isolated communities',population:2500,production:25,travel:2700,ancient:'martial'},
 brutal:{title:'Fortress Dominion',race:'orc',secondary:'dwarf',government:'dynastic',office:'Fortress lord',profession:'shelter-logistics',skill:'reserve-accounting',job:'Reserve assessor',purpose:'accounting for protection dues, reserves and refuge arrangements',origin:'the consolidation of refuge settlements under an influential protection household',population:780,production:5,travel:25200,ancient:'martial'}
};
const makeRng=(seed,salt)=>({rng:Math.imul(seed^salt,0x9e3779b1)>>>0});
const ids=prefix=>({region:prefix+'-region',capital:prefix+'-capital',village:prefix+'-village',wild:prefix+'-wilds',stateId:prefix,authority:prefix+'-authority',houseId:prefix+'-house',service:prefix+'-service',elder:prefix+'-elder',lead:prefix+'-leader',child:prefix+'-heir',officer:prefix+'-officer',artisan:prefix+'-artisan'});
const politySeed=(seed,prefix)=>{if(prefix==='era-polity')return seed;let h=seed;for(const c of prefix)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;};
const label=(v,n=300)=>typeof v==='string'&&v.trim().length>0&&v.length<=n;
const identifier=v=>typeof v==='string'&&/^[a-z][a-z0-9-]{0,30}$/.test(v)&&!['constructor','prototype'].includes(v);
const int=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
// Optional finite institutional instruction is an ordinary opportunity, not
// a new native progression or teacher-consent mechanism.
const validLesson=t=>t&&typeof t==='object'&&!Array.isArray(t)&&!Object.hasOwn(t,'law')&&label(t.kind,80)&&(t.at===undefined||['capital','village'].includes(t.at))&&(t.opportunity===undefined||t.opportunity&&typeof t.opportunity==='object'&&!Array.isArray(t.opportunity)&&Object.keys(t.opportunity).every(k=>['opensAt','closesAt','uses','priority'].includes(k))&&int(t.opportunity.opensAt,0,Number.MAX_SAFE_INTEGER)&&int(t.opportunity.closesAt,t.opportunity.opensAt+1,Number.MAX_SAFE_INTEGER)&&int(t.opportunity.uses,1,Number.MAX_SAFE_INTEGER)&&int(t.opportunity.priority,0,100));
// Representative traditions, not a compulsory roster or a native rank ladder.
// Authored polities can replace or omit all of these institutions.
const exampleTraditions={
 cultivation:[
  {id:'lattice',system:'dimensional',name:'School of the Open Lattice',race:'elf',age:140,history:'Generations of surveyors developed a distinct tradition of spatial orientation and perception.',native:{attainment:2},curriculum:[{kind:'awaken',seconds:60,dc:8}]},
  {id:'living',system:'transmutation',name:'Living Architecture Fellowship',race:'human',age:62,history:'Independent healers preserved methods of personal cellular and regenerative development.',native:{stage:4},curriculum:[{kind:'assess',seconds:60,dc:8}]}
 ],
 enlightenment:[
  {id:'geometry',system:'dimensional',name:'College of Applied Geometry',race:'human',age:57,history:'Transport surveyors developed a school of spatial orientation through practical work.',native:{attainment:2},curriculum:[{kind:'awaken',seconds:60,dc:8}]}
 ]
};
// A historical bloodline may survive outside political power. The existing
// hereditary owner resolves each descendant; the public history is not a
// disclosure of an individual's dormant constitution.
const exampleLineages={
 cultivation:[{id:'stillwater',name:'House Stillwater',race:'human',founderAge:76,descendantAge:43,history:'A surviving household descended from independent teachers of an earlier spiritual tradition.',constitution:'soul-heritage-essence-legendary',chance:6500}]
};
// Established divine beings and present-day mortal worship are separate.
const exampleSacredTraditions={
 divine:[{id:'lantern',name:'Serath of the Last Lantern',aspect:'Remembrance of vanished communities',concept:'remembrance',custodian:'Keeper of the Old Annals',age:1500,history:'Serath developed divine existence and established a domain during the age of the old sanctuaries. The former mortal community no longer exists; the present fellowship must decide its own relationship.',rank:4,deu:500}]
};
function validSacredTraditions(v){
 if(v===undefined)return true;
 if(!Array.isArray(v)||v.length>8)return false;
 const seen=new Set();
 return v.every(t=>{
  if(!t||typeof t!=='object'||Array.isArray(t)||Object.keys(t).some(k=>!['id','name','aspect','concept','custodian','age','history','rank','deu','at','temple'].includes(k))||!identifier(t.id)||t.id.length>12||seen.has(t.id)||!label(t.name,100)||!label(t.aspect,150)||!identifier(t.concept)||!label(t.custodian,100)||!int(t.age,1,1000000)||!label(t.history,1000)||!int(t.rank,1,4)||!int(t.deu,0,1000000)||t.at!==undefined&&!['capital','village'].includes(t.at))return false;
  if(t.temple!==undefined&&(!record(t.temple)||Object.keys(t.temple).some(k=>!['history','capacity','charge'].includes(k))||!label(t.temple.history,1000)||!int(t.temple.capacity,16,1000)||!int(t.temple.charge,0,18)))return false;
  seen.add(t.id);return true;
 });
}
// The history of a region may have left a wholly different ecosystem.
 // Extinct species remain registered for historical knowledge but have no
 // living population and cannot reproduce from zero. No secondary census.
function validPolityEcology(v){
 if(v===undefined)return true;
 if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).some(k=>!['description','capacity','species'].includes(k))||!label(v.description,1000)||!int(v.capacity,1,1000000000)||!Array.isArray(v.species)||v.species.length>20)return false;
 const seen=new Set();
 for(const x of v.species){
  if(!x||typeof x!=='object'||Array.isArray(x)||Object.keys(x).some(k=>!['id','name','history','family','population','reproduction','prey','daily'].includes(k))||!identifier(x.id)||x.id.length>16||seen.has(x.id)||!label(x.name,100)||!label(x.history,1000)||!identifier(x.family)||!int(x.population,0,v.capacity)||x.reproduction!==undefined&&!int(x.reproduction,1,1000)||x.prey!==undefined&&(!identifier(x.prey)||x.prey===x.id||!int(x.daily,1,100))||x.prey===undefined&&x.daily!==undefined)return false;
  seen.add(x.id);
 }
 return v.species.reduce((sum,x)=>sum+x.population,0)<=v.capacity&&v.species.every(x=>x.prey===undefined||seen.has(x.prey));
}
// Historical conditions are authored separately for each inhabited district.
function validDistricts(v){
 if(v===undefined)return true;
 if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).some(k=>!['capital','village'].includes(k)))return false;
 return Object.values(v).every(d=>d&&typeof d==='object'&&!Array.isArray(d)&&Object.entries(d).every(([k,x])=>k==='history'?label(x,1500):k==='population'?int(x,20,100000):k==='production'?int(x,1,100):k==='reserveDays'||k==='marketDays'?int(x,0,40):k==='displaced'?int(x,0,100000):['infrastructure','stability','confidence','grievances'].includes(k)&&int(x,0,100)));
}
function validReconstruction(v){return v===undefined||v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).every(k=>['material','stock','reclaim'].includes(k))&&label(v.material,80)&&int(v.stock,0,1000000)&&(v.reclaim===undefined||typeof v.reclaim==='boolean');}
function validLineages(v){
 if(v===undefined)return true;
 if(!Array.isArray(v)||v.length>8)return false;
 const seen=new Set();
 return v.every(t=>{
  if(!t||typeof t!=='object'||Array.isArray(t)||Object.keys(t).some(k=>!['id','name','race','founderAge','descendantAge','history','constitution','chance','at'].includes(k))||!identifier(t.id)||t.id.length>16||seen.has(t.id)||!label(t.name,100)||!identifier(t.race)||!int(t.founderAge,1,1000000)||!int(t.descendantAge,1,1000000)||t.founderAge<=t.descendantAge||!label(t.history,1000)||!label(t.constitution,80)||t.chance!==undefined&&!int(t.chance,1,9999)||t.at!==undefined&&!['capital','village'].includes(t.at))return false;
  seen.add(t.id);return true;
 });
}
// Recovered designs are ordinary native definitions gated by the actual
// archaeological finding. The diagram is neither learned mastery nor an artifact.
function validRecoveredDesign(r){
 return r===undefined||r&&typeof r==='object'&&!Array.isArray(r)&&Object.keys(r).every(k=>['name','glyphs','material','core'].includes(k))&&label(r.name,100)&&Array.isArray(r.glyphs)&&r.glyphs.length>=1&&r.glyphs.length<=12&&new Set(r.glyphs).size===r.glyphs.length&&r.glyphs.every(k=>label(k,80))&&label(r.material,80)&&(r.core===undefined||label(r.core,80));
}
// Lost methods use native definition validators; only historical authoring
// fields are checked here. Knowledge is attached to the actual finding.
const record=v=>v&&typeof v==='object'&&!Array.isArray(v);
const textKeys=(v,max)=>Array.isArray(v)&&v.length>0&&v.length<=max&&new Set(v).size===v.length&&v.every(k=>label(k,80));
function validArcaneManual(v){return v===undefined||record(v)&&Object.keys(v).every(k=>['name','components','seconds','sustained'].includes(k))&&label(v.name,100)&&textKeys(v.components,24)&&v.components.length>=2&&int(v.seconds,1,1000)&&(v.sustained===undefined||v.sustained===true);}
function validMartialManual(v){return v===undefined||record(v)&&Object.keys(v).every(k=>['name','pathways','sea','benchmark','vitalCost','modifier','applications'].includes(k))&&label(v.name,100)&&textKeys(v.pathways,100)&&typeof v.sea==='boolean'&&int(v.benchmark,1,1000000)&&int(v.vitalCost,1,1000000)&&int(v.modifier,1,100)&&textKeys(v.applications,24);}
function validManufacture(v){
 return v===undefined||record(v)&&Object.keys(v).every(k=>['recipe','items','at','seconds','dc','cost'].includes(k))&&record(v.recipe)&&Object.keys(v.recipe).every(k=>['inputs','outputs','failure','tools','credential','creation'].includes(k))&&(v.items===undefined||record(v.items)&&Object.keys(v.items).length<=12&&Object.entries(v.items).every(([k,x])=>label(k,80)&&record(x)&&label(x.name,100)&&label(x.kind,80)))&&['inputs','outputs','failure','tools'].every(k=>record(v.recipe[k]))&&(v.at===undefined||['site','capital','village'].includes(v.at))&&int(v.seconds,1,86400)&&int(v.dc,1,1000)&&int(v.cost,0,1000000);
}
// An optional living survivor belongs to a real local species population.
function validSurvivor(g){
 return g===undefined||g&&typeof g==='object'&&!Array.isArray(g)&&Object.keys(g).every(k=>['name','speciesName','speciesHistory','family','population','age','history','anatomy','hp','mana','attribute','personality','system','native','focus','talent'].includes(k))&&label(g.name,100)&&label(g.speciesName,100)&&label(g.speciesHistory,1000)&&identifier(g.family)&&int(g.population,1,100000)&&int(g.age,1,1000000)&&label(g.history,1000)&&Array.isArray(g.anatomy)&&g.anatomy.length>=1&&g.anatomy.length<=20&&new Set(g.anatomy).size===g.anatomy.length&&g.anatomy.every(identifier)&&int(g.hp,1,1000000)&&int(g.mana,0,1000000)&&int(g.attribute,1,1000000)&&Array.isArray(g.personality)&&g.personality.length===5&&g.personality.every(x=>int(x,0,100))&&(g.system===undefined?g.native===undefined&&g.focus===undefined&&g.talent===undefined:mortalPaths.includes(g.system)&&g.native&&typeof g.native==='object'&&!Array.isArray(g.native)&&(g.focus===undefined||label(g.focus,80))&&(g.talent===undefined||['F','E','D','C','B','A','S','SS'].includes(g.talent)));
}
function validRemnants(v){
 if(v===undefined)return true;
 if(!Array.isArray(v)||v.length>8)return false;
 const seen=new Set();
 return v.every(r=>{
  if(!r||typeof r!=='object'||Array.isArray(r)||Object.keys(r).some(k=>!['id','name','period','history','finding','travel','dc','salvage','runicManual','arcaneManual','martialManual','manufacture','exercises','survivor'].includes(k))||!identifier(r.id)||r.id.length>16||seen.has(r.id)||!label(r.name,100)||!label(r.period,100)||!label(r.history,1500)||!label(r.finding,1500)||!int(r.travel,60,86400)||!int(r.dc,1,100)||!validSurvivor(r.survivor)||!validRecoveredDesign(r.runicManual)||!validArcaneManual(r.arcaneManual)||!validMartialManual(r.martialManual)||!validManufacture(r.manufacture)||r.exercises!==undefined&&(!Array.isArray(r.exercises)||r.exercises.length>12||r.exercises.some(x=>!x||!mortalPaths.includes(x.system)||Object.keys(x).some(k=>!['system','practice'].includes(k))||!validLesson(x.practice)||x.practice.at!==undefined||x.practice.opportunity!==undefined))||r.salvage!==undefined&&(!r.salvage||typeof r.salvage!=='object'||Array.isArray(r.salvage)||Object.keys(r.salvage).some(k=>!['item','quantity'].includes(k))||!identifier(r.salvage.item)||!int(r.salvage.quantity,1,10000)))return false;
  seen.add(r.id);return true;
 });
}
// A surviving installation is an actual inscription of a living tradition,
// not a technology score or a passive regional bonus.
function validIndustryCommerce(x){
 if(!record(x)||Object.keys(x).some(k=>!['buys','sales'].includes(k)))return false;
 const quotes=a=>Array.isArray(a)&&a.length<=8&&a.every(q=>record(q)&&Object.keys(q).every(k=>['vendor','item','amount','price'].includes(k))&&label(q.vendor,80)&&label(q.item,80)&&int(q.amount,1,10000)&&int(q.price,1,1000000));
 return quotes(x.buys)&&quotes(x.sales)&&x.sales.length>0;
}
function validInstallations(t){
 if(t.installations===undefined)return true;
 if(t.system!=='runic'||!Array.isArray(t.installations)||t.installations.length>6)return false;
 const seen=new Set();
 return t.installations.every(x=>{
  if(!record(x)||Object.keys(x).some(k=>!['id','name','history','pattern','application','integrity','charge','repairStock','repairPrice','industry'].includes(k))||!identifier(x.id)||x.id.length>12||seen.has(x.id)||!label(x.name,100)||!label(x.history,1000)||!label(x.pattern,80)||!label(x.application,80)||x.integrity!==undefined&&!int(x.integrity,0,1000000)||x.charge!==undefined&&!int(x.charge,0,1000000)||x.repairStock!==undefined&&!int(x.repairStock,0,1000000)||x.repairPrice!==undefined&&(!int(x.repairPrice,1,1000000)||!x.repairStock))return false;
  if(x.industry!==undefined){const d=x.industry;if(t.native?.order<13||!record(d)||Object.keys(d).some(k=>!['operator','manager','recipe','batch','wage','commerce'].includes(k))||!identifier(d.operator)||!identifier(d.manager)||d.operator===d.manager||!t.members?.some(m=>m.id===d.operator)||!t.members?.some(m=>m.id===d.manager)||!label(d.recipe,80)||!int(d.batch,1,4)||!int(d.wage,0,1000)||d.commerce!==undefined&&!validIndustryCommerce(d.commerce))return false;}
  seen.add(x.id);return true;
 });
}
// Native legacies attach to the institution that actually preserves them.
// Each definition uses its own native resource and access law.
function validNativeLegacies(t){
 const sites=t.anchors??t.essenceSources;
 if(t.anchors!==undefined&&t.system!=='dimensional'||t.essenceSources!==undefined&&t.system!=='soul')return false;
 if(sites!==undefined){
  const seen=new Set();
  if(!Array.isArray(sites)||sites.length>6||!sites.every(x=>{
   const extra=t.system==='dimensional'?['attuned']:['stock','effort'];
   if(!record(x)||Object.keys(x).some(k=>!['id','name','history',...extra].includes(k))||!identifier(x.id)||x.id.length>12||seen.has(x.id)||!label(x.name,100)||!label(x.history,1000))return false;
   seen.add(x.id);
   return t.system==='dimensional'?x.attuned===undefined||typeof x.attuned==='boolean':int(x.stock,0,1000000)&&int(x.effort,1,100);
  }))return false;
 }
 if(t.spirit!==undefined){
  const x=t.spirit;
  if(t.system!=='covenant'||!record(x)||Object.keys(x).some(k=>!['name','age','history','axis','nature','teaching','pastPact'].includes(k))||!label(x.name,100)||!int(x.age,1,1000000)||!label(x.history,1000)||!int(x.axis,1,8)||!identifier(x.nature)||!label(x.teaching,1000))return false;
  if(x.pastPact!==undefined&&(!record(x.pastPact)||Object.keys(x.pastPact).some(k=>!['history','duration','initiator','spirit'].includes(k))||!label(x.pastPact.history,1000)||!int(x.pastPact.duration,30,3600)||!int(x.pastPact.initiator,1,6)||!int(x.pastPact.spirit,1,6)))return false;
 }
 if(t.livingSite!==undefined){const x=t.livingSite;if(t.system!=='transmutation'||t.native?.stage!==13||!record(x)||Object.keys(x).some(k=>!['id','name','history','output','partner','cycles','stock','substrate'].includes(k))||!identifier(x.id)||x.id.length>12||!label(x.name,100)||!label(x.history,1000)||!label(x.output,80)||!identifier(x.partner)||!t.members?.some(m=>m.id===x.partner&&m.native?.stage>=1)||!int(x.cycles,1,1000000)||!int(x.stock,0,24)||x.stock>6*x.cycles||!int(x.substrate,0,10000))return false;}
 if(t.care!==undefined&&(t.system!=='transmutation'||!record(t.care)||Object.keys(t.care).some(k=>!['patients','stock'].includes(k))||!textKeys(t.care.patients,6)||!int(t.care.stock,0,10000)))return false;
 return t.sacredSite===undefined||t.system==='mysticism'&&label(t.sacredSite,80);
}
// An institution can preserve an actual profession and productive method
// independent of its political surroundings. Ordinary economy owns all flows.
function validTraditionalEconomy(t){
 const j=t.profession,w=t.workshop;
 if(j!==undefined&&(!record(j)||Object.keys(j).some(k=>!['id','skill','cp','reputation'].includes(k))||!identifier(j.id)||!identifier(j.skill)||!int(j.cp,0,1000000)||!int(j.reputation,0,100)))return false;
 if(w!==undefined){
  if(!record(w)||Object.keys(w).some(k=>!['recipe','stock','reserve','coinReserve','wage','seconds','dc','sales','supplies','wholesale','premises','hires'].includes(k))||!label(w.recipe,80)||!record(w.stock)||!record(w.reserve)||![w.stock,w.reserve].every(o=>Object.keys(o).length<=12&&Object.entries(o).every(([k,n])=>label(k,80)&&int(n,1,1000000)))||!int(w.coinReserve,0,800)||!int(w.wage,0,1000)||!int(w.seconds,1,86400)||!int(w.dc,1,1000))return false;
  if(w.premises!==undefined&&(!Array.isArray(w.premises)||!w.premises.length||w.premises.length>2||w.premises[0]?.office!=='headquarters'||new Set(w.premises.map(x=>x.at)).size!==w.premises.length||w.premises.some(x=>!record(x)||Object.keys(x).some(k=>!['at','name','office','supply'].includes(k))||!['capital','village'].includes(x.at)||!label(x.name,80)||!['headquarters','branch'].includes(x.office))||w.premises.slice(1).some(x=>x.office!=='branch')))return false;
  if(w.hires!==undefined&&(!Array.isArray(w.hires)||!w.hires.length||w.hires.length>6||new Set(w.hires.map(x=>x?.id)).size!==w.hires.length||w.hires.some(x=>!record(x)||Object.keys(x).some(k=>!['id','name','race','age','history','role','bonus','knownFacts'].includes(k))||!identifier(x.id)||x.id.length>12||!label(x.name,100)||!identifier(x.race)||!int(x.age,1,1000000)||!label(x.history,1000)||!['member','steward'].includes(x.role)||!int(x.bonus,0,1000)||x.knownFacts!==undefined&&!textKeys(x.knownFacts,20))))return false;
  for(const kind of ['sales','supplies','wholesale']){
   const a=w[kind]??[],seen=new Set();
   if(!Array.isArray(a)||a.length>6||!a.every(x=>{
    if(!record(x)||Object.keys(x).some(k=>!(kind==='sales'?['item','price','quantity','uses']:['item','price','quantity','uses','vendor']).includes(k))||!label(x.item,80)||seen.has(x.item)||!int(x.price,1,1000000)||!int(x.quantity,1,1000)||!int(x.uses,1,1000000)||kind!=='sales'&&!label(x.vendor,80))return false;
    seen.add(x.item);return true;
   }))return false;
  }
 }
 return t.civicService===undefined||record(t.civicService)&&Object.keys(t.civicService).every(k=>['installation','title'].includes(k))&&label(t.civicService.title,80)&&(t.civicService.installation===undefined?!!w:!!t.installations?.some(x=>x.id===t.civicService.installation));
}
// A successor institution may retain its property and title while losing
// its original native repertoire. Members have independently authored lives.
function validContinuity(t){
 if(t.treasury!==undefined&&!int(t.treasury,0,1000000))return false;
 if(t.native===null&&(t.installations?.length||t.anchors?.some(x=>x.attuned)||t.spirit||t.care||t.sacredSite||t.focus!==undefined))return false;
 const members=t.members??[],seen=new Set();
 if(!Array.isArray(members)||members.length>6||!members.every(x=>{
  if(!record(x)||Object.keys(x).some(k=>!['id','name','race','age','history','native','focus','knownFacts','shareFacts','profession'].includes(k))||!identifier(x.id)||x.id.length>12||seen.has(x.id)||!label(x.name,100)||!identifier(x.race)||!int(x.age,1,1000000)||!label(x.history,1000)||x.native!==undefined&&!record(x.native)||x.focus!==undefined&&(!x.native||!label(x.focus,80))||x.knownFacts!==undefined&&!textKeys(x.knownFacts,20)||x.shareFacts!==undefined&&(!textKeys(x.shareFacts,20)||!x.shareFacts.every(k=>x.knownFacts?.includes(k)))||!validTraditionalEconomy(x))return false;
  seen.add(x.id);return true;
 }))return false;
 return t.nominee===undefined||seen.has(t.nominee)||t.workshop?.hires?.some(x=>x.id===t.nominee);
}
function validTraditions(v){
 if(v===undefined)return true;
 if(!Array.isArray(v)||v.length>8)return false;
 const seen=new Set();
 return v.every(t=>{
  if(!t||typeof t!=='object'||Array.isArray(t)||Object.keys(t).some(k=>!['id','system','name','mentor','race','age','history','native','knownFacts','shareFacts','focus','curriculum','at','open','installations','anchors','essenceSources','spirit','care','sacredSite','profession','workshop','civicService','members','nominee','treasury','livingSite'].includes(k))||!identifier(t.id)||t.id.length>16||seen.has(t.id)||!mortalPaths.includes(t.system)||!validInstallations(t)||!validNativeLegacies(t)||!validTraditionalEconomy(t)||!validContinuity(t)||t.shareFacts!==undefined&&(!textKeys(t.shareFacts,20)||!t.shareFacts.every(k=>Array.isArray(t.knownFacts)&&t.knownFacts.includes(k)))||!label(t.name,100)||t.mentor!==undefined&&!label(t.mentor,100)||!identifier(t.race)||!int(t.age,1,1000000)||!label(t.history,1500)||t.native!==null&&!record(t.native)||t.at!==undefined&&!['capital','village'].includes(t.at)||t.open!==undefined&&typeof t.open!=='boolean'||t.focus!==undefined&&!label(t.focus,80)||t.knownFacts!==undefined&&(!Array.isArray(t.knownFacts)||new Set(t.knownFacts).size!==t.knownFacts.length||t.knownFacts.some(k=>!label(k,80)))||t.curriculum!==undefined&&(!Array.isArray(t.curriculum)||t.curriculum.length>12||t.curriculum.some(l=>!validLesson(l))))return false;
  seen.add(t.id);return true;
 });
}
export function eraCivilisationPlans(era){
 if(!era)return [];
 if(era.civilisations===undefined)return Object.hasOwn(profiles,era.culture)?[{prefix:'era-polity',profile:structuredClone({...profiles[era.culture],traditions:exampleTraditions[era.culture]??[],lineages:exampleLineages[era.culture]??[],sacredTraditions:exampleSacredTraditions[era.culture]??[]})}]:[];
 const seen=new Set();
 return era.civilisations.map(c=>{
  if(!c||typeof c!=='object'||Array.isArray(c)||!identifier(c.id)||seen.has(c.id)||c.base!==undefined&&!Object.hasOwn(profiles,c.base))throw Error('invalid authored polity identity');
  const defaults=c.base?profiles[c.base]:{},p={...defaults,...c};
  const allowed=['id','base','title','race','secondary','government','office','profession','skill','job','purpose','origin','population','production','travel','ancient','technology','name','capitalName','villageName','weights','species','border','borderLocation','culture','elder','civicRecognition','traditions','remnants','lineages','sacredTraditions','ecology','food','crop','districts','reconstruction'];
  if(p.elder!==undefined&&(!p.elder||typeof p.elder!=='object'||Array.isArray(p.elder)||Object.keys(p.elder).some(k=>!['name','race','age','history','native','knownFacts','focus','curriculum'].includes(k))||!label(p.elder.name,100)||!identifier(p.elder.race)||!int(p.elder.age,1,1000000)||!label(p.elder.history,1500)||!p.elder.native||typeof p.elder.native!=='object'||Array.isArray(p.elder.native)||p.ancient==='none'||p.elder.focus!==undefined&&!label(p.elder.focus,80)||p.elder.knownFacts!==undefined&&(!Array.isArray(p.elder.knownFacts)||new Set(p.elder.knownFacts).size!==p.elder.knownFacts.length||p.elder.knownFacts.some(k=>!label(k,80)))||p.elder.curriculum!==undefined&&(!Array.isArray(p.elder.curriculum)||p.elder.curriculum.length>12||p.elder.curriculum.some(t=>!validLesson(t)))))throw Error('invalid authored elder');
  if(!validDistricts(p.districts)||!validReconstruction(p.reconstruction)||!validPolityEcology(p.ecology)||p.food!==undefined&&!label(p.food,80)||p.crop!==undefined&&(!p.crop||typeof p.crop!=='object'||Array.isArray(p.crop)||Object.keys(p.crop).some(k=>!['name','history'].includes(k))||!label(p.crop.name,100)||!label(p.crop.history,1000)||p.food!==undefined)||!validSacredTraditions(p.sacredTraditions)||!validLineages(p.lineages)||!validRemnants(p.remnants)||!validTraditions(p.traditions)||Object.keys(c).some(k=>!allowed.includes(k))||p.civicRecognition!==undefined&&typeof p.civicRecognition!=='boolean'||!['title','office','job','purpose','origin'].every(k=>label(p[k]))||!['name','capitalName','villageName'].every(k=>p[k]===undefined||label(p[k],100))||!['race','secondary','profession','skill'].every(k=>identifier(p[k]))||p.race===p.secondary||!['dynastic','appointed','divided'].includes(p.government)||!int(p.population,20,100000)||!int(p.production,1,100)||!int(p.travel,60,86400)||!['none',...mortalPaths].includes(p.ancient)||p.ancient!=='none'&&!examplePaths.includes(p.ancient)&&!p.elder||p.technology!==undefined&&(typeof p.technology!=='boolean'||p.technology&&p.ancient!=='runic')||p.weights!==undefined&&(!Array.isArray(p.weights)||p.weights.length!==2||p.weights.some(x=>!int(x,1,10000)))||p.border!==undefined&&!identifier(p.border)||p.borderLocation!==undefined&&!identifier(p.borderLocation)||p.culture!==undefined&&(!p.culture||!label(p.culture.value)||!Array.isArray(p.culture.pressures)||p.culture.pressures.length<2||p.culture.pressures.some(x=>!label(x))||!Array.isArray(p.culture.motives)||!p.culture.motives.length||p.culture.motives.some(x=>!['growth','survival','duty','aid','social'].includes(x))||Object.keys(p.culture).some(k=>!['value','pressures','motives'].includes(k))) )throw Error('invalid authored civilisation profile');
  seen.add(c.id);return {prefix:'era-polity-'+c.id,profile:structuredClone(p)};
 });
}
const racialNames={elf:'Elven',human:'Human',dwarf:'Dwarven',halfling:'Halfling',goblin:'Goblin',orc:'Orc',beastfolk:'Beastfolk','era-velari':'Velari'};
export function eraCivilisationLand(s,seed,era,h,plan=eraCivilisationPlans(era)[0]){
 if(!plan)return null;const {prefix,profile:p}=plan,{region,capital,village,wild,stateId,authority,houseId,service,elder,lead,child,officer,artisan}=ids(prefix);
 const {batch,entity,link,fact}=h,rng=makeRng(politySeed(seed,prefix),0x391827ad),d=n=>drawPopulation(rng,n),b=batch(),name=p.name??populationName(rng).split(' ').at(-1),border=p.border??Object.keys(s.worldScopes).filter(k=>k.startsWith('seeded-frontier-')).sort().at(-1),parent=s.worldScopes[border]?.parent;
 const boundary=s.worldScopes[border],settled=id=>['city','town','village','settlement','estate'].includes(s.world.entities[id]?.kind);
 const approach=p.borderLocation??(boundary?.locations?.includes(border+'-town')?border+'-town':boundary?.locations?.find(settled));
 if(boundary?.kind!=='region'||s.worldScopes[parent]?.kind!=='world'||!s.biospheres[border]||!boundary.locations.includes(approach)||!settled(approach))throw Error('invalid polity border or local approach');
 const localEra=scopedEra(era,seed,region,parent),culture=p.culture??eraCulture(localEra);
 const title=name+' '+p.title,city=p.capitalName??name+' '+['Hall','Terrace','Gate','Ward'][d(4)],hamlet=p.villageName??populationName(rng).split(' ').at(-1)+' Crossing';
 b.entities[stateId]=entity('kingdom',title,'A historically independent regional polity established through '+p.origin+'.',[link('entity',region),link('entity',authority)]);
 b.entities[region]=entity('region',name+' Country','Settled territory shaped by '+p.origin+'.',[link('entity',parent),link('entity',stateId),link('entity',capital),link('entity',village),link('entity',wild)]);
 b.entities[capital]=entity('city',city,'The principal settlement of '+title+'.',[link('entity',region),link('entity',stateId)]);
 b.entities[village]=entity('village',hamlet,'An outlying settlement with independent households and local employment.',[link('entity',region),link('entity',capital)]);
 b.entities[wild]=entity('wilderness',name+' Borderlands',p.ecology?.description??'Contiguous habitat with the neighbouring frontier.',[link('entity',region),link('entity',border)]);
 // Same adjoining ecosystem, with its own population ledger. No duplicated
 // embodied animals or copied claims. Distant ecology is abstract.
 const pop=p.ecology?{}:Object.fromEntries(Object.entries(s.biospheres[border].populations).map(([k,n])=>[k,Math.max(1,Math.floor(n*(localEra?.ecology==='abundant'?1:localEra?.ecology==='scarce'?.25:.5)))]));
 b.worldScopes={[region]:{kind:'region',parent,locations:[capital,village,wild],fact:'fact-'+region,resistance:2+d(3)}};
 b.biospheres={[region]:{capacity:Math.max(1,Object.values(pop).reduce((a,n)=>a+n,0)*2),populations:pop,abstract:true}};
 if(p.ecology){
  const eco=p.ecology,habitat={capacity:eco.capacity,populations:pop},key=id=>prefix+'-eco-'+id;
  b.biospheres[region]=habitat;
  for(const x of eco.species){const k=key(x.id),f='fact-'+k;b.entities[k]=entity('species',x.name,x.history,[link('entity',parent),link('entity',region)]);b.facts[f]=fact(k,x.history);(b.wildSpecies??={})[k]={fact:f,family:x.family};if(x.population)pop[k]=x.population;if(x.reproduction!==undefined)(habitat.reproduction??={})[k]=x.reproduction;if(x.prey!==undefined)(habitat.diet??={})[k]={prey:key(x.prey),daily:x.daily};}
 }
 if(p.crop){const item=prefix+'-crop',record='fact-'+item;b.items={[item]:{name:p.crop.name,kind:'food'}};b.entities[item]=entity('object',p.crop.name,p.crop.history,[link('entity',region)]);b.facts[record]=fact(item,p.crop.history);}
 if(p.food!==undefined&&s.goods?.items[p.food]?.kind!=='food')throw Error('unknown polity food');
 for(const r of p.remnants??[])if(r.survivor){const g=r.survivor,k=prefix+'-rem-'+r.id+'-species',f='fact-'+k;b.entities[k]=entity('species',g.speciesName,g.speciesHistory,[link('entity',parent),link('entity',region)]);b.facts[f]=fact(k,g.speciesHistory);(b.wildSpecies??={})[k]={fact:f,family:g.family};pop[k]=g.population;if(!p.ecology)b.biospheres[region].capacity+=g.population*2;}
 b.facts['fact-'+region]=fact(region,title+' occupies a distinct settled region beyond '+s.world.entities[border].name+'. Its cultural life is influenced by '+culture.value+'.'+(p.ecology?' '+p.ecology.description:'')+(p.crop?' '+p.crop.history:''));
 b.facts['fact-'+stateId]=fact(stateId,title+' developed through '+p.origin+'. It maintains an independent treasury, local offices, professions and recognised household histories.');
 b.facts['fact-'+capital]=fact(capital,city+' is the administrative and commercial centre of '+title+'.');
 b.facts['fact-'+village]=fact(village,hamlet+' is linked by a maintained road to '+city+'.');
 // Documented community weights, not a census of represented actors.
 // Standard races use local ancestry variants with no invented talent effects.
 b.mortalSubtypes={};
 const weights=p.weights??[72,22];
 for(const [race,weight] of [[p.race,weights[0]],[p.secondary,weights[1]]]){
  if(race===p.race&&!racialProfile(race,s)&&(race==='era-velari'||p.species))continue;
  if(!racialProfile(race,s))throw Error('unregistered polity species');
  const key=prefix+'-'+race,description=(racialNames[race]??racialProfile(race,s).name)+' families of '+name;
  b.mortalSubtypes[key]={race,name:description,functions:[],settlements:{[capital]:weight,[village]:Math.ceil(weight*.8)}};
 }
 if(!racialProfile(p.race,s)&&(p.race==='era-velari'||p.species)){
  const key=p.race,f='fact-'+key;
  const spec=p.species??{name:'Velari',adultYears:26,typicalLifespan:240,startingAgeLimit:400,baseHP:135,kinetic:15,environment:20,functions:['climb-rock'],history:'The Velari are a native sapient people whose own lineages and settlements long predate this compact.'};
  const {history,...body}=spec;
  if(!label(history)||!label(body.name,100)||Object.keys(body).some(k=>!['name','adultYears','typicalLifespan','startingAgeLimit','baseHP','kinetic','environment','functions'].includes(k)))throw Error('invalid authored polity species');
  b.entities[key]=entity('species',body.name,history,[link('entity',parent),link('entity',region)]);
  b.facts[f]=fact(key,history);
  b.mortalSpecies={[key]:{...structuredClone(body),nativeWorld:parent,fact:f,settlements:{[capital]:weights[0],[village]:Math.ceil(weights[0]*.8)}}};
 }
 const route=(from,to,seconds)=>({location:from,progress:0,travel:{to,cost:0,seconds,requires:['walk']}});
 b.targets[(prefix+'-approach')]=route(approach,capital,p.travel*2);
 b.targets[(prefix+'-return')]=route(capital,approach,p.travel*2);
 b.targets[(prefix+'-village-road')]=route(capital,village,p.travel);
 b.targets[(prefix+'-village-return')]=route(village,capital,p.travel);
 b.targets[(prefix+'-wild-road')]=route(village,wild,1800);
 b.targets[(prefix+'-wild-return')]=route(wild,village,1800);
 // Authority link is resolved by the later society registration; do not
 // reference an entity that does not yet exist in this transaction.
 b.entities[stateId].links.pop();
 return {batch:b,profile:p,name,title,prefix};
}

// Each surviving tradition is an ordinary local institution with its own
// mentor, material accounts, historical attainment and disclosed lessons.
// Native registration validates every compact history; no rank or permission
// is inferred from the institution's age, prestige or historical label.
// Material remnants of former societies are places and finite resources,
// not a surviving government, living master or automatic new technique.
export function eraRemnantBatches(s,land,h){
 const {prefix,profile:p}=land,{region,capital,village}=ids(prefix),{batch,entity,link,fact,person}=h,out=[];
 for(const r of p.remnants??[]){
  const b=batch(),site=prefix+'-rem-'+r.id,info='fact-'+site,found=info+'-finding';
  b.entities[site]=entity('ruin',r.name,r.history,[link('entity',region),link('entity',village)]);
  b.facts[info]=fact(site,'Local records date '+r.name+' to '+r.period+'. '+r.history);
  b.facts[found]={entityId:site,text:r.finding,kind:'fact',discovery:'resolved'};
  b.regionalLocations={[site]:region};
  b.targets[site+'-notice']={location:village,progress:0,context:{publicNotice:true,description:'Read the preserved account of '+r.name+'.',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:[info]}};
  b.targets[site+'-road']={location:village,progress:0,travel:{to:site,cost:0,seconds:r.travel,requires:['walk'],knowledge:info}};
  b.targets[site+'-return']={location:site,progress:0,travel:{to:village,cost:0,seconds:r.travel,requires:['walk']}};
  b.targets[site+'-survey']={location:site,progress:0,context:{description:'Examine the remains of '+r.name+'.',dc:r.dc,cost:1,seconds:600,uses:1,requiresKnowledge:[info],successFacts:[found],sharedSurvey:true}};
  if(r.survivor){
   const g=r.survivor,guardian=site+'-survivor',species=site+'-species',warning=info+'-warning',permission=info+'-permission',pass=site+'-pass',survey=site+'-survey';
   b.facts[warning]=fact(site,g.name+' independently watches over the site. Historical exploration requires their permission.');
   b.facts[permission]=fact(site,g.name+' may personally grant temporary permission to examine the historical remains.');
   const bio=person(b,{id:guardian,name:g.name,location:site,age:g.age,story:g.history,traits:g.personality,share:[warning,permission,'fact-'+species,'fact-'+region]});
   const a=b.actors[guardian];a.living={name:g.name,origin:'wildlife',health:{hp:g.hp,maxHp:g.hp,injuries:[]}};a.wildlife={species,region,anatomy:[...g.anatomy],aggressive:false};a.mana=g.mana;a.attribute=g.attribute;
   b.backgrounds[guardian]={events:[{fact:bio,ageSeconds:Math.floor(g.age/2)*YEAR}],careers:{},proofs:[]};
   b.targets[pass]={location:site,progress:0,social:{npc:guardian,kind:'request-knowledge',topic:permission,seconds:60}};
   b.targets[site+'-notice'].context.successFacts.push(warning);
   Object.assign(b.targets[survey].context,{siteSurvey:region,requiresKnowledge:[info,warning,permission],successFacts:['fact-'+region,found]});
   b.creatureTerritories={[guardian]:{location:site,warning,permission,request:pass,peaceful:true,survey,grace:300,duration:7200}};
   if(g.system){const law='foundation-'+g.system,profile=g.talent??'A',enrollment=g.system==='runic'?{law,talent:profile}:{law,talent:{group:g.system==='mysticism'?'sacred':g.system,disciplines:[g.system],profile}};if(g.focus!==undefined)enrollment.focus=g.focus;b[g.system+'Enroll']={[guardian]:enrollment};b.historicalAttainment={[guardian]:{fact:bio,native:{[g.system]:structuredClone(g.native)}}};}
  }
  if(r.salvage){
   const {item,quantity}=r.salvage;if(!s.goods?.items[item])throw Error('unknown historical remnant material');
   b.stocks[site]={[item]:quantity};
   b.targets[site+'-salvage']={location:site,progress:0,goods:{kind:'gather',vendor:site,item,quantity:1,price:0,cost:1,seconds:120,dc:0,uses:quantity,requiresKnowledge:[found]}};
  }
  // The existing opportunity owner limits discovery to characters who
  // actually know the finding; the native planner still requires every
  // prerequisite, cost and earned proof. Surviving texts are not consumed
  // globally when one character succeeds in reading or practising them.
  const exercise=(id,system,practice,uses=Number.MAX_SAFE_INTEGER)=>{
   b.targets[id]={location:site,progress:0,[system]:{law:'foundation-'+system,...practice},opportunity:{intent:'cultivate-'+system,motive:'growth',priority:65,knowledge:found,opensAt:0,closesAt:Number.MAX_SAFE_INTEGER,uses}};
  };
  for(const [i,x] of (r.exercises??[]).entries())exercise(site+'-exercise-'+(i+1),x.system,structuredClone(x.practice));
  if(r.runicManual){
   const pattern=site+'-design',surface=site+'-surface',law='foundation-runic';
   b.runicPatterns={[pattern]:{law,...structuredClone(r.runicManual),manual:found}};
   b.entities[surface]=entity('object',r.runicManual.name+' restoration surface','An uninscribed surface suitable for reconstructing the recovered design with new materials.',[link('entity',site)]);
   b.runicSites={[surface]:{location:site,pattern}};
   for(const [i,glyph] of r.runicManual.glyphs.entries())exercise(site+'-glyph-'+(i+1),'runic',{kind:'study-glyph',subject:glyph,seconds:300,dc:8});
   for(const kind of ['draft-pattern','practice-pattern'])exercise(site+'-'+kind,'runic',{kind,subject:pattern,seconds:300,dc:8});
   exercise(site+'-inscribe','runic',{kind:'inscribe',subject:surface,seconds:300,dc:8},1);
  }
  if(r.arcaneManual){
   const spell=site+'-spell',law='foundation-arcane',manual=structuredClone(r.arcaneManual);
   b.arcaneSpells={[spell]:{law,...manual,manual:found}};
   for(const [i,subject] of manual.components.entries())exercise(site+'-principle-'+(i+1),'arcane',{kind:'study-principle',subject,effort:10,seconds:300,dc:8});
   for(const kind of ['weave-spell','practice-spell','prove-spell'])exercise(site+'-'+kind,'arcane',{kind,subject:spell,seconds:Math.max(300,manual.seconds),dc:8,...(kind==='practice-spell'?{effort:10}:{})});
  }
  if(r.martialManual){
   const technique=site+'-technique',law='foundation-martial',manual=structuredClone(r.martialManual);
   b.martialTechniques={[technique]:{law,...manual,knowledge:found}};
   for(const kind of ['study-technique','prove-technique'])exercise(site+'-'+kind,'martial',{kind,subject:technique,seconds:300,dc:8,cost:0,vitalCost:manual.vitalCost,...(kind==='study-technique'?{effort:10}:{})});
  }
  if(r.manufacture){
   const {recipe,items,at,seconds,dc,cost}=structuredClone(r.manufacture),key=site+'-manufacture';
   if(items)b.items=items;
   b.recipes={[key]:{...recipe,manual:found}};
   b.targets[key]={location:at==='capital'?capital:at==='site'?site:village,progress:0,goods:{kind:'craft',recipe:key,cost,seconds,dc,uses:Number.MAX_SAFE_INTEGER,requiresKnowledge:[found]}};
  }
  out.push(b);
 }
 return out;
}
// Independent households preserve actual native ancestry through the same
// parent-first transmission law as any other family. A survivor may have
// no cultivation, wealth, office or known expression at all.
export function eraLineageBatches(s,seed,land,h){
 const {prefix,profile:p}=land,{capital,village}=ids(prefix),{batch,entity,link,fact,person,relation}=h,rng=makeRng(politySeed(seed,prefix),0x6819da37),d=n=>drawPopulation(rng,n),out=[];
 for(const t of p.lineages??[]){
  const b=batch(),house=prefix+'-lineage-'+t.id,ancestor=house+'-elder',descendant=house+'-child',info='fact-'+house,loc=t.at==='capital'?capital:village,rp=racialProfile(t.race,s),trait=s.inheritanceCatalog?.[t.constitution];
  if(!rp||t.descendantAge<rp.adultYears||t.founderAge-t.descendantAge<rp.adultYears||!trait||trait.nativeLaw==='godhood-v1')throw Error('invalid historical lineage ancestry');
  b.entities[house]=entity('house',t.name,t.history,[link('entity',loc),link('entity',prefix)]);
  b.facts[info]=fact(house,t.history+' The household maintains its own genealogical records; descent confers no political office or attained native capability.');
  b.families[house]={law:[{constitution:t.constitution,lineage:trait.lineage,nativeLaw:trait.nativeLaw,parentExpression:'any',transmission:t.chance===undefined?'certain':'chance',...(t.chance!==undefined?{chance:t.chance}:{})}]};
  for(const [id,age,parents] of [[ancestor,t.founderAge,[]],[descendant,t.descendantAge,[ancestor]]]){
   const name=populationName(rng),bio=person(b,{id,name,location:loc,age,story:name+' belongs to '+t.name+'. '+(parents.length?'Their own future and profession remain independent of ancestral reputation.':'They preserve an older branch of the family history.'),traits:Array.from({length:5},()=>20+d(61)),share:[info]});
   b.actors[id].living=mortalBody(name,t.race,undefined,undefined,s);
   b.kinship[id]={houses:[house],parents,birthOrder:1,legitimacy:'recognised',fact:bio};
  }
  b.actors[ancestor].living.development={ancestry:{lineages:[trait.lineage]},constitutions:[{id:t.constitution,nativeLaw:trait.nativeLaw,origin:'inherited',lineage:trait.lineage,expression:'dormant'}],potential:[]};
  relation(b,ancestor,descendant,30+d(51),25+d(51));
  b.targets[house+'-notice']={location:loc,progress:0,context:{publicNotice:true,description:'Read the household genealogy.',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:[info]}};
  out.push(b);
 }
 return out;
}
// Reuse the existing divine, patronage and Mysticism construction rather
// than inventing historical worship state. Native history is separate from
// contemporary assent, affiliation, DP and sacred permissions.
export function eraSacredBatches(s,seed,era,land,h){
 const {prefix,profile:p}=land,{capital,village}=ids(prefix),{batch,entity,link,fact,person,career,institution,leaderRoles,work}=h,rng=makeRng(politySeed(seed,prefix),0x6598c11b),d=n=>drawPopulation(rng,n),out=[];
 for(const t of p.sacredTraditions??[]){
  const b=batch(),slug=prefix+'-sac-'+t.id,org='power-'+slug,god='deity-'+slug,leader=org+'-leader',worker=org+'-worker',loc=t.at==='village'?village:capital,info='fact-'+org;
  b.entities[org]=entity('organisation',t.name+' Fellowship','An independent local sacred tradition.',[link('entity',loc),link('entity',prefix)]);
  b.facts[info]=fact(org,t.history+' The present fellowship decides its own relationship with this deity independently of the civil government.');
  for(const [id,role] of [[leader,'leader'],[worker,'member']]){
   const name=populationName(rng);
   person(b,{id,name,location:loc,age:35+d(12),story:name+' serves the local fellowship and has an independent view of its history and future.',traits:Array.from({length:5},()=>20+d(61)),job:career('ritual-service',['ritual'],7,8),org,goal:org+'-work-'+role,share:[info]});
   work(b,org+'-work-'+role,loc,org,'ritual-service','ritual',[role]);
  }
  b.accounts.push(org);b.stocks[org]={};
  b.organisations[org]=institution(leaderRoles('Fellowship keeper','Attendant'),[[leader,'leader'],[worker,'member']]);b.organisations[org].open=true;b.organisations[org].entryFact=info;
  attachDivineTradition(b,[slug,'unused'],h,{location:loc,tradition:[t.name,t.aspect,t.concept,t.custodian,eraTalent(rng,era)],focus:'legacy',mysticProfile:eraTalent(rng,era)});
  const domain='domain-'+slug,source='essence-'+slug,bio='fact-'+god+'-biography';
  b.lifecycles[god].ageSeconds=t.age*YEAR;
  b.facts[bio].text=t.history;b.entities['person-'+god].summary=t.history;
  b.backgrounds[god]={events:[{fact:bio,ageSeconds:Math.floor(t.age/2)*YEAR}],careers:{},proofs:[]};
  if(t.rank>=3){
   b.entities[domain].summary='An independently recognised historical native domain.';
   b.facts['fact-'+domain].text='Earlier recognition of '+t.name+' in the domain of '+t.aspect+' is preserved in the historical record. Present patronage and sacred permission remain independent.';
  }
  b.historicalAttainment={[god]:{fact:bio,native:{godhood:{rank:t.rank,deu:t.deu,...(t.rank>=3?{domain}:{})}}}};
  b.divineEssenceSources[source].capacity=era.devotion==='abundant'?5000000:era.devotion==='scarce'?200000:1000000;
  if(t.temple){
   const site='sacred-site-'+slug,law='foundation-mysticism',siteFact='fact-'+site,leg=slug+'-past-legate',miracle=slug+'-past-miracle',commission=slug+'-commission-temple';
   const rite=(key,kind,extra={},location=loc,seconds=8)=>b.targets[slug+'-'+key]={location,progress:0,mysticism:{law,site,kind,seconds,dc:1,...extra}};
   const biography='fact-'+worker+'-biography';
   b.facts[biography].text+=' '+t.temple.history;
   b.entities['person-'+worker].summary+=' '+t.temple.history;
   b.targets[leg]={location:loc,progress:0,context:{actorId:worker,description:'Exercise an individually authorized legate capability.',dc:8,cost:0,seconds:4,uses:1,requiresKnowledge:[siteFact],successFacts:[]},mysticismUse:{law,site,mode:'legate'}};
   rite('past-miracle','perform-miracle',{subject:worker,patient:leader,purpose:'miracle'});
   b.historicalAttainment[worker]={fact:biography,native:{mysticism:{consecration:9,site,charge:t.temple.charge,legateMission:leg,miracleMission:miracle}}};
   // Actual qualifications and membership are separate from native proof.
   const credential={profession:'ritual-service',qualification:'ritual-service-competency'};
   if(!s.economy.professions[credential.profession]?.qualifications.includes(credential.qualification))throw Error('unknown temple professional qualification');
   const career=b.backgrounds[worker].careers[credential.profession].record;
   career.cp=Math.max(career.cp,30);career.qualifications=[credential.qualification];
   b.organisations[org].roles.keeper={title:'Qualified temple keeper',rank:1,permissions:['treasury']};
   b.organisations[org].members[worker].role='keeper';
   b.targets[org+'-work-member'].affiliation.roles=['keeper'];
   b.mysticismTemples={[site]:{organisation:org,credential,capacity:t.temple.capacity}};
   rite('commission-temple','commission-temple');
   rite('petition-temple','petition',{purpose:'temple-charter',mission:commission},loc,30);
   rite('contribute-temple','contribute-temple',{amount:12});
   rite('prepare-temple','prepare-rite',{amount:6});
   rite('suspend-temple','suspend-temple',{},'divine-heavens');
   rite('decline-request','decline',{subject:worker},'divine-heavens',30);
   // No automatic petition or agreement. A later local patient service
   // is authored through the existing sacredServiceActions owner.
   b.actors[worker].agency.goals=b.actors[worker].agency.goals.filter(g=>!['petition-communion','commune','consecrate'].includes(g.id));
   b.actors[god].agency.goals=b.actors[god].agency.goals.filter(g=>g.id!=='answer-communion');
  }
  const publicTargets={
   [slug+'-notice']:{location:loc,progress:0,context:{publicNotice:true,description:'Read the historical fellowship charter.',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:[info]}},
   [slug+'-join']:{location:loc,progress:0,organisation:{id:org,kind:'join',seconds:120,cost:0,uses:30}}
  };
  // Keep each registration within the existing 100-entry limit. No
  // independent NPC goal references these optional player-facing actions.
  for(const key of ['read-'+god,'read-sacred-site-'+slug,slug+'-assess-sacred',slug+'-prepare-rite',slug+'-petition-benediction',slug+'-benediction']){publicTargets[key]=b.targets[key];delete b.targets[key];}
  // Historical proof targets must exist during direct attainment. Later
  // live rites and other non-goal actions need not share that registration.
  if(t.temple){
   const required=new Set(Object.values(b.actors).flatMap(a=>a.agency.goals.map(g=>g.targetId)));
   required.add(slug+'-past-legate');required.add(slug+'-past-miracle');
   for(const [key,target] of Object.entries(b.targets))if(!required.has(key)){publicTargets[key]=target;delete b.targets[key];}
  }
  out.push(b,{targets:publicTargets});
 }
 return out;
}
export function eraTraditionBatches(s,seed,era,land,h){
 const {prefix,profile:p}=land,{capital,village}=ids(prefix),{batch,entity,link,fact,person,career,institution,leaderRoles,work}=h,rng=makeRng(politySeed(seed,prefix),0xb713c985),d=n=>drawPopulation(rng,n),out=[];
 for(const t of p.traditions??[]){const b=batch();
  const org=prefix+'-trad-'+t.id,mentor=org+'-mentor',info='fact-'+org,loc=t.at==='village'?village:capital,law='foundation-'+t.system,rp=racialProfile(t.race,s);
  if(!rp||t.age<rp.adultYears)throw Error('invalid historical tradition mentor');
  b.entities[org]=entity(t.workshop?.premises||t.workshop?.hires?'guild':'academy',t.name,t.history,[link('entity',loc),link('entity',prefix),link('actor',mentor)]);
  b.facts[info]=fact(org,t.history+' This institution preserves '+t.system+' instruction independently of the local government. Admission and personal achievement do not follow from historical prestige.');
  const profession=t.profession?.id??p.profession,skill=t.profession?.skill??p.skill;
  if(!s.economy.professions[profession]?.skills.includes(skill))throw Error('unknown historical tradition profession');
  const name=t.mentor??populationName(rng),bio=person(b,{id:mentor,name,location:loc,age:t.age,story:name+(t.native===null?' maintains the institution after the loss of its former native expertise. ':' has attained personal capabilities through the tradition of '+t.name+'. ')+t.history,traits:Array.from({length:5},()=>20+d(61)),job:career(profession,[skill],t.profession?.cp??15,t.profession?.reputation??24),org,goal:org+'-work',share:[info,'fact-'+prefix]});
  b.actors[mentor].living=mortalBody(name,t.race,undefined,undefined,s);
  for(const key of t.knownFacts??[]){if(!s.world.facts[key])throw Error('unknown historical tradition fact');if(!b.actors[mentor].knowledge.includes(key))b.actors[mentor].knowledge.push(key);}
  b.organisations[org]=institution(leaderRoles('Tradition keeper','Student'),[[mentor,'leader']]);
  b.organisations[org].open=t.open!==false;b.organisations[org].entryFact=info;
  b.accounts.push(org);b.stocks[org]={};
  work(b,org+'-work',loc,org,profession,skill,['leader','member']);
  if(t.open!==false)b.targets[org+'-join']={location:loc,progress:0,organisation:{id:org,kind:'join',seconds:120,cost:0,uses:100}};
  b.targets[org+'-notice']={location:loc,progress:0,context:{publicNotice:true,description:'Read the history and available instruction of '+t.name+'.',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:[info]}};
  const profile=eraTalent(rng,era),enrollment=t.system==='runic'?{law,talent:profile}:{law,talent:{group:t.system==='mysticism'?'sacred':t.system,disciplines:[t.system],profile}};
  if(t.focus!==undefined)enrollment.focus=t.focus;
  const native=structuredClone(t.native);
  if(native!==null){
   (b[t.system+'Enroll']??={})[mentor]=enrollment;
   (b.historicalAttainment??={})[mentor]={fact:bio,native:{[t.system]:native}};
  }
  // A title is not personal power. Surviving employees can hold a method
  // which their leader does not know, or none may retain it.
  for(const x of t.members??[]){
   const id=org+'-member-'+x.id,r=racialProfile(x.race,s),j=x.profession??t.profession,prof=j?.id??profession,sk=j?.skill??skill;
   if(!r||x.age<r.adultYears||!s.economy.professions[prof]?.skills.includes(sk))throw Error('invalid historical institution member');
   const f=person(b,{id,name:x.name,location:loc,age:x.age,story:x.history,traits:Array.from({length:5},()=>20+d(61)),job:career(prof,[sk],j?.cp??10,j?.reputation??10),org,share:[info,'fact-'+prefix]});
   b.actors[id].living=mortalBody(x.name,x.race,undefined,undefined,s);
   b.organisations[org].members[id]={role:'member'};
   for(const key of x.knownFacts??[]){
    if(!s.world.facts[key])throw Error('unknown historical member fact');
    if(!b.actors[id].knowledge.includes(key))b.actors[id].knowledge.push(key);
   }
   for(const [i,key] of (x.shareFacts??[]).entries()){
    if(!b.actors[id].agency.shareable.includes(key))b.actors[id].agency.shareable.push(key);
    b.targets[id+'-share-'+(i+1)]={location:loc,progress:0,social:{npc:id,kind:'request-knowledge',topic:key,seconds:60}};
   }
   if(x.native){
    const talent=eraTalent(rng,era),enroll=t.system==='runic'?{law,talent}:{law,talent:{group:t.system==='mysticism'?'sacred':t.system,disciplines:[t.system],profile:talent}};
    if(x.focus!==undefined)enroll.focus=x.focus;
    (b[t.system+'Enroll']??={})[id]=enroll;
    (b.historicalAttainment??={})[id]={fact:f,native:{[t.system]:structuredClone(x.native)}};
   }
  }
  // Applicants start as independent nonmembers. Their biographies and the
  // institution's vacancy are disclosed, not their consent or appointment.
  const hires=new Map();
  for(const x of t.workshop?.hires??[]){
   const id=org+'-hire-'+x.id,r=racialProfile(x.race,s);if(!r||x.age<r.adultYears)throw Error('invalid historical applicant');
   const bio=person(b,{id,name:x.name,location:loc,age:x.age,story:x.history,traits:Array.from({length:5},()=>20+d(61)),job:career(profession,[skill],10,10),share:[info,'fact-'+prefix]});
   b.actors[id].living=mortalBody(x.name,x.race,undefined,undefined,s);for(const key of x.knownFacts??[]){if(!s.world.facts[key])throw Error('unknown historical applicant fact');if(!b.actors[id].knowledge.includes(key))b.actors[id].knowledge.push(key);}b.actors[mentor].knowledge.push(bio);b.actors[mentor].agency.shareable.push(bio);
   if(x.role==='steward')b.organisations[org].roles.steward??={title:'Financial steward',rank:1,permissions:['treasury']};
   const job=id+'-work';work(b,job,loc,org,profession,skill,[x.role]);hires.set(x.id,{id,bio,job,role:x.role,bonus:x.bonus});
  }
  if(t.nominee){
   const successor=hires.get(t.nominee)?.id??org+'-member-'+t.nominee;
   const nomination=org+'-nominate',accept=org+'-accept',reject=org+'-reject';
   b.targets[nomination]={location:loc,progress:0,political:{org,kind:'nominate-successor',incoming:successor,fallback:'member',seconds:60,cost:0,uses:1}};
   for(const [id,kind] of [[accept,'accept-succession'],[reject,'reject-succession']])b.targets[id]={location:loc,progress:0,political:{org,kind,seconds:60,cost:0,uses:1}};
   b.actors[mentor].agency.goals.push({id:'nominate-successor',targetId:nomination,intent:'nominate-successor',motive:'duty',priority:75,repeat:false,done:false});
   b.actors[successor].agency.politicalStrategy=true;
   for(const [id,kind] of [[accept,'accept-succession'],[reject,'reject-succession']])b.actors[successor].agency.goals.push({id:kind,targetId:id,intent:kind,motive:'duty',priority:85,repeat:false,done:false});
  }
  // Explicitly transmissible knowledge is distinct from the private repertoire.
  // The ordinary social owner transfers it, not admission or an advancement.
  for(const [i,key] of (t.shareFacts??[]).entries()){
   b.actors[mentor].agency.shareable.push(key);
   b.targets[org+'-share-'+(i+1)]={location:loc,progress:0,social:{npc:mentor,kind:'request-knowledge',topic:key,seconds:60}};
  }
  for(const x of t.installations??[]){
   const site=org+'-works-'+x.id,pattern=s.runicPatterns?.[x.pattern],f='fact-'+site,use=site+'-operate';
   if(!pattern||pattern.law!==law||!native.learnedPatterns?.includes(x.pattern)||Object.hasOwn(native.inscriptions??{},site))throw Error('historical installation requires known native pattern');
   b.entities[site]=entity('object',x.name,x.history,[link('entity',loc),link('entity',org),link('actor',mentor)]);
   b.facts[f]=fact(site,x.history+' The surviving inscription is maintained by the local tradition; use and repair require its actual native capability.');
   b.actors[mentor].knowledge.push(f);b.actors[mentor].agency.shareable.push(f);
   (b.runicSites??={})[site]={location:loc,pattern:x.pattern};
   (native.inscriptions??={})[site]={...(x.integrity!==undefined?{integrity:x.integrity}:{}),...(x.charge!==undefined?{charge:x.charge}:{})};
   b.targets[site+'-notice']={location:loc,progress:0,context:{publicNotice:true,description:'Read the installation record.',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:[f]}};
   b.targets[use]={location:loc,progress:0,context:{actorId:mentor,description:'Operate '+x.name+'.',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:[f],successFacts:[]},runicUse:{site,application:x.application}};
   b.actors[mentor].agency.goals.push({id:'operate-'+x.id,intent:'attempt',targetId:use,motive:'duty',priority:72,repeat:false,done:false});
   b.targets[site+'-repair']={location:loc,progress:0,runic:{law,kind:'repair-artifact',subject:site,seconds:120,dc:8}};
   if(x.industry){
    const d=x.industry,l=s.runicLaws[law],recipe=s.goods.recipes[d.recipe],operator=org+'-member-'+d.operator,manager=org+'-member-'+d.manager;
    if(!l.industry||!l.enterprise||!pattern.core||!recipe||native.order<13||!pattern.glyphs.some(k=>l.glyphs[k].kind==='root'&&l.glyphs[k].application===x.application))throw Error('invalid historical Runic industrial method');
    // The historical record identifies a completed construct and its former
    // operator, not an active enterprise or present willingness to work.
    b.actors[operator].knowledge.push(f);b.actors[operator].agency.shareable.push(f);
    native.inscriptions[site].construct={operator,fact:f};
    b.stocks[site]={};
    // Separate institutional financial authority from the artifact owner.
    b.organisations[org].roles.steward??={title:'Industrial steward',rank:1,permissions:['treasury']};
    b.organisations[org].members[manager].role='steward';
    if(!b.targets[org+'-work'].affiliation.roles.includes('steward'))b.targets[org+'-work'].affiliation.roles.push('steward');
    const terms={organisation:org,role:'member',wage:d.wage,...(d.commerce?{sales:d.commerce.sales.map((_,i)=>site+'-sell-'+(i+1))}:{})},method={other:d.recipe,application:x.application,amount:d.batch};
    const action=(kind,extra={},seconds=8)=>({location:loc,progress:0,runic:{law,kind,subject:site,seconds,dc:1,...extra}});
    b.targets[site+'-authorize']=action('authorize-production',method);
    b.targets[site+'-offer']=action('offer-enterprise',terms);
    b.targets[site+'-accept']=action('accept-enterprise',terms);
    b.targets[site+'-produce']=action('enterprise-produce',method,Math.max(8,2*d.batch));
    b.targets[site+'-close']=action('close-enterprise');
    b.targets[site+'-maintain']=action('enterprise-maintain');
    b.targets[site+'-charge']=action('enterprise-charge',{amount:1});
    for(const [i,item] of [...new Set([...Object.keys(recipe.inputs),...Object.keys(recipe.tools),pattern.material])].entries())b.targets[site+'-deposit-'+(i+1)]=action('enterprise-deposit',{item,amount:1});
    for(const [i,item] of Object.keys(recipe.outputs).entries())b.targets[site+'-withdraw-'+(i+1)]=action('enterprise-withdraw',{item,amount:1});
    if(d.commerce){
     // Disclosed market opportunities and independent motives, never accepted agreements or free stock.
     const duty=(actor,target,priority,repeat)=>{const n=b.actors[actor];if(!n.knowledge.includes(f))n.knowledge.push(f);n.agency.goals.push({id:target,intent:'cultivate-runic',targetId:target,motive:'duty',priority,repeat,done:false,requiresKnowledge:f});};
     for(const [kind,quotes] of [['buy',d.commerce.buys],['sell',d.commerce.sales]])for(const [i,q] of quotes.entries()){
      const v=s.world.entities[q.vendor];if(!v?.links.some(k=>k.kind==='entity'&&k.id===loc)||!s.goods.stocks[q.vendor]||!Object.hasOwn(s.economy.balances,q.vendor)||s.actors[q.vendor]||s.organisations[q.vendor]||s.runicSites?.[q.vendor]||!s.goods.items[q.item]||(kind==='sell'?!Object.hasOwn(recipe.outputs,q.item):!Object.hasOwn(recipe.inputs,q.item)&&!Object.hasOwn(recipe.tools,q.item)&&q.item!==pattern.material))throw Error('invalid local historical industry market');
      const target=site+'-'+kind+'-'+(i+1);b.targets[target]=action('enterprise-'+kind,{other:q.vendor,item:q.item,amount:q.amount,price:q.price});duty(manager,target,kind==='sell'?95:85,true);
     }
     duty(mentor,site+'-authorize',98,false);duty(mentor,site+'-offer',97,false);duty(manager,site+'-accept',98,false);
     duty(operator,site+'-produce',90,true);duty(operator,site+'-charge',85,true);duty(mentor,site+'-maintain',94,true);
    }
    b.facts[f]=fact(site,x.history+' A completed construct was previously operated by '+b.actors[operator].living.name+'. Its present production and institutional agreement must be authorised separately.');
   }
   if(x.repairStock){
    const material=pattern.material;
    if(s.goods.items[material]?.kind!=='material')throw Error('unknown historical repair supply');
    b.stocks[org][material]=(b.stocks[org][material]??0)+x.repairStock;
    b.targets[site+'-supplies']={location:loc,progress:0,goods:{kind:'buy',item:material,vendor:org,quantity:1,price:x.repairPrice??2,cost:0,seconds:60,dc:0,uses:x.repairStock}};
   }
  }
  for(const x of t.installations??[])if(x.industry&&b.organisations[org].members[org+'-member-'+x.industry.operator].role!=='member')throw Error('historical Runic operator cannot also be industrial steward');
  if(t.workshop){
   const w=t.workshop,recipe=s.goods.recipes[w.recipe],craft=org+'-craft',roles=['leader','member'];
   if(!recipe)throw Error('unknown historical workshop recipe');
   for(const item of [...Object.keys(w.stock),...Object.keys(w.reserve)])if(!s.goods.items[item]||s.goods.items[item].creationRecord)throw Error('unknown historical workshop stock');
   for(const [item,n] of Object.entries(w.stock))b.stocks[org][item]=(b.stocks[org][item]??0)+n;
   b.targets[craft]={location:loc,progress:0,goods:{kind:'craft',recipe:w.recipe,seconds:w.seconds,cost:1,dc:w.dc,uses:Number.MAX_SAFE_INTEGER,institution:{id:org,wage:w.wage},requiresKnowledge:[info,...(recipe.manual?[recipe.manual]:[])]},affiliation:{id:org,roles}};
   const policy={coinReserve:w.coinReserve,stock:structuredClone(w.reserve),opportunities:{[craft]:info}};
   if(hires.size){const control=org+'-invite-worker';b.targets[control]={location:loc,progress:0,organisation:{id:org,kind:'invite-member',variable:true,seconds:60,cost:0,uses:hires.size}};policy.staffing=[...hires.values()].map(x=>({control,fact:x.bio,subject:x.id,role:x.role,bonus:x.bonus,work:x.job}));}
   if(w.premises){
    if(!recipe.creation?.facility||w.premises[0].at!==(t.at??'capital'))throw Error('invalid historical construction plan');
    const output=Object.keys(recipe.outputs)[0];if(!policy.stock[output])policy.stock[output]=1;policy.premises={};
    for(const [i,x] of w.premises.entries()){
     const build=i?org+'-build-'+(i+1):craft,control=org+'-open-premises-'+(i+1),location=x.at==='village'?village:capital;
     if(i)b.targets[build]={...structuredClone(b.targets[craft]),location};b.targets[control]={location,progress:0,organisation:{id:org,kind:'establish-office',variable:true,seconds:300,cost:0,uses:1}};
     policy.opportunities[build]=info;policy.premises[build]={control,name:x.name,office:x.office,...(x.supply?{supply:x.supply.map(q=>q.courier===undefined?structuredClone(q):{...structuredClone(q),courier:hires.get(q.courier)?.id??q.courier})}:{})};
    }
   }
   for(const [i,x] of (w.supplies??[]).entries()){
    // Vendor and stock already belong to another real entity. The quote
    // cannot fabricate inventory and ordinary trade validates every purchase.
    if(!s.goods.items[x.item]||!s.goods.stocks[x.vendor]||!Object.hasOwn(s.economy.balances,x.vendor))throw Error('unknown historical workshop supplier');
    const id=org+'-supply-'+(i+1);
    b.targets[id]={location:loc,progress:0,goods:{kind:'buy',...x,seconds:60,cost:0,dc:0,institution:{id:org,wage:0},requiresKnowledge:[info]},affiliation:{id:org,roles}};
    policy.opportunities[id]=info;
   }
   for(const [i,x] of (w.sales??[]).entries()){
    if(!Object.hasOwn(recipe.outputs,x.item)||recipe.creation)throw Error('historical retail requires ordinary recipe output');
    b.targets[org+'-retail-'+(i+1)]={location:loc,progress:0,goods:{kind:'buy',vendor:org,...x,seconds:60,cost:0,dc:0,requiresKnowledge:[info]}};
   }
   for(const [i,x] of (w.wholesale??[]).entries()){
    const market=s.world.entities[x.vendor];if(!market?.links.some(k=>k.kind==='entity'&&k.id===loc)||!s.goods.stocks[x.vendor]||!Object.hasOwn(s.economy.balances,x.vendor)||!Object.hasOwn(recipe.outputs,x.item)||recipe.creation)throw Error('invalid local historical wholesale outlet');
    const id=org+'-wholesale-'+(i+1);b.targets[id]={location:loc,progress:0,goods:{kind:'sell',...x,seconds:60,cost:0,dc:0,institution:{id:org,wage:0},requiresKnowledge:[info]},affiliation:{id:org,roles}};
    policy.opportunities[id]=info;(policy.sales??=[]).push(id);
   }
   b.organisations[org].livelihood=policy;
  }
  if(t.civicService){
   const x=t.civicService,key=org+'-recognition',policy='fact-'+key,authority=prefix+'-authority',task=org+'-civic-service';
   const source=x.installation?org+'-works-'+x.installation+'-operate':org+'-craft';
   b.organisations[org].objectives['civic-service']={description:'Demonstrate the tradition’s actual productive or native capability.',required:1,progress:0};
   b.targets[task]={...structuredClone(b.targets[source]),affiliation:{id:org,roles:['leader','member'],objective:'civic-service',progress:1,standing:2}};
   b.facts[policy]=fact(authority,'The civil authority may independently recognise demonstrated service by '+t.name+'. Historical prestige or personal attainment is not an award.');
   b.actors[mentor].knowledge.push(policy);b.actors[mentor].agency.shareable.push(policy);
   b.actors[mentor].agency.politicalStrategy=true;
   b.actors[mentor].agency.goals.push({id:'civic-service',intent:x.installation?'attempt':'craft',targetId:task,motive:'duty',priority:85,repeat:false,done:false});
   b.targets[key+'-petition']={location:capital,progress:0,political:{org,kind:'petition-recognition',recognition:key,issuer:authority,objective:'civic-service',minimumStanding:0,title:x.title,knowledge:policy,seconds:300,cost:0,uses:1},opportunity:{intent:'petition-recognition',motive:'duty',priority:90,knowledge:policy,opensAt:0,closesAt:Number.MAX_SAFE_INTEGER,uses:1}};
   b.targets[key+'-notice']={location:capital,progress:0,context:{publicNotice:true,description:'Read the civil recognition terms.',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:[policy]}};
  }
  const nativeSite=(x,kind)=>{
   const site=org+'-'+kind+'-'+x.id,f='fact-'+site;
   b.entities[site]=entity('site',x.name,x.history,[link('entity',org),link('entity',loc)]);
   b.facts[f]=fact(site,x.history);
   b.actors[mentor].knowledge.push(f);b.actors[mentor].agency.shareable.push(f);
   b.targets[site+'-notice']={location:loc,progress:0,context:{publicNotice:true,description:'Read the local record of '+x.name+'.',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:[f]}};
   return {site,f};
  };
  for(const x of t.anchors??[]){
   const {site,f}=nativeSite(x,'anchor');
   (b.dimensionalAnchors??={})[site]={law,location:loc,fact:f};
   if(x.attuned){const anchors=native.anchors??=[];if(anchors.includes(site))throw Error('duplicate historical attunement');anchors.push(site);}
   b.targets[site+'-attune']={location:loc,progress:0,dimensional:{law,kind:'attune-anchor',subject:site,seconds:60,dc:8}};
  }
  for(const x of t.essenceSources??[]){
   const {site,f}=nativeSite(x,'essence');
   b.targets[site+'-gather']={location:loc,progress:0,soul:{law,kind:'gather-essence',stock:x.stock,effort:x.effort,su:0,cost:1,seconds:60,dc:8},opportunity:{knowledge:f,intent:'cultivate-soul',motive:'growth',priority:60,opensAt:0,closesAt:Number.MAX_SAFE_INTEGER,uses:Number.MAX_SAFE_INTEGER}};
  }
  if(t.spirit){
   const x=t.spirit,peer=org+'-spirit',teaching='fact-'+peer+'-teaching';
   const sf=person(b,{id:peer,name:x.name,location:loc,age:x.age,story:x.history,traits:Array.from({length:5},()=>20+d(61)),share:[info]});
   b.actors[peer].living.origin='spirit';
   b.facts[teaching]=fact('person-'+peer,x.teaching);
   b.actors[peer].knowledge.push(teaching);b.actors[peer].agency.shareable.push(teaching);
   b.actors[mentor].knowledge.push(sf,teaching);
   b.spirits={[peer]:{fact:sf,axis:x.axis,nature:x.nature}};
   b.covenantEnroll[peer]={law,talent:{group:'covenant',disciplines:['covenant'],profile:eraTalent(rng,era)}};
   if(native.spirit!==undefined||native.communionFact!==undefined||native.completedPact!==undefined)throw Error('historical spirit references must not conflict');
   native.spirit=peer;if(native.grade>=2)native.communionFact=teaching;
   if(x.pastPact){
    if(native.grade<4)throw Error('historical pact requires appropriate Covenant attainment');
    const pact=org+'-past-pact',f='fact-'+pact;
    b.entities[pact]=entity('object','Historical covenant',x.pastPact.history,[link('actor',mentor),link('actor',peer)]);
    b.facts[f]=fact(pact,x.pastPact.history);b.actors[mentor].knowledge.push(f);b.actors[peer].knowledge.push(f);
    b.covenantPacts={[pact]:{law,initiator:mentor,spirit:peer,fact:f,duration:x.pastPact.duration,terms:{initiator:x.pastPact.initiator,spirit:x.pastPact.spirit}}};
    native.completedPact=pact;
   }
   b.targets[org+'-perceive']={location:loc,progress:0,covenant:{law,kind:'perceive-spirit',subject:peer,seconds:60,dc:8},opportunity:{knowledge:info,intent:'cultivate-covenant',motive:'growth',priority:60,opensAt:0,closesAt:Number.MAX_SAFE_INTEGER,uses:Number.MAX_SAFE_INTEGER}};
  }
  if(t.livingSite){
   const x=t.livingSite,{site,f}=nativeSite(x,'living'),peer=org+'-member-'+x.partner,l=s.transmutationLaws[law];
   if(!['food','material'].includes(s.goods.items[x.output]?.kind)||x.output===l.substrate||!l.infrastructure||native.legacy!==undefined)throw Error('invalid historical Genesis architecture output');
   b.genesisSites={[site]:{owner:mentor,law,location:loc,fact:f,output:x.output}};b.stocks[site]={};
   b.actors[peer].knowledge.push(f);b.actors[peer].agency.shareable.push(f);
   native.legacy={fact:f,partner:peer,site,cycles:x.cycles,stock:x.stock};
   if(x.substrate)b.historicalAttainment[mentor].stock={[l.substrate]:x.substrate};
   for(const [kind,seconds,extra] of [['cultivate-architecture',8,{}],['harvest-architecture',2,{amount:1}],['commission-genesis-site',8,{organisation:org}],['dispatch-genesis-stock',8,{amount:1}]]){
    const target=site+'-'+kind;
    b.targets[target]={location:loc,progress:0,transmutation:{law,kind,subject:site,seconds,dc:8,...extra}};
   }
  }
  if(t.care){
   const substrate=s.transmutationLaws[law]?.substrate;
   if(!substrate||!s.goods.items[substrate])throw Error('unknown Genesis care substrate');
   if(t.care.stock){const stock=b.historicalAttainment[mentor].stock??={};stock[substrate]=(stock[substrate]??0)+t.care.stock;}
   for(const [i,patient] of t.care.patients.entries()){
    if(!s.actors[patient]?.living||s.actors[patient].location!==loc)throw Error('historical care patient must be local');
    const target=org+'-care-'+(i+1);
    b.targets[target]={location:loc,progress:0,transmutation:{law,kind:'treat-genesis-tissue',patient,amount:1,seconds:6,dc:8}};
    for(const kind of ['authorize-genesis-care','revoke-genesis-care'])b.targets[target+'-'+kind]={location:loc,progress:0,transmutation:{law,kind,subject:target,healer:mentor,seconds:2,dc:1}};
   }
  }
  if(t.sacredSite){
   const site=s.mysticismSites?.[t.sacredSite];
   if(!site||site.law!==law||site.location!==loc||native.site!==undefined&&native.site!==t.sacredSite)throw Error('historical sacred site must be local');
   native.site=t.sacredSite;
   if(!b.actors[mentor].knowledge.includes(site.fact))b.actors[mentor].knowledge.push(site.fact);
   for(const [kind,extra] of [['petition',{purpose:'benediction'}],['prepare-rite',{amount:1}],['benediction',{}]])b.targets[org+'-'+kind]={location:loc,progress:0,mysticism:{law,site:t.sacredSite,kind,seconds:8,dc:8,...extra}};
   for(const kind of ['answer','decline'])b.targets[org+'-'+kind]={location:s.actors[site.patron].location,progress:0,mysticism:{law,site:t.sacredSite,kind,subject:mentor,seconds:30,dc:1}};
  }
  for(const [i,lesson] of (t.curriculum??[]).entries()){
   const {at,opportunity,...practice}=structuredClone(lesson),restricted=['arcane','runic','martial','soul'].includes(t.system);
   // Some native laws admit only ordinary disclosed opportunities, not
   // affiliation metadata. Preserve their exact target grammar.
   if(!restricted&&t.open===false)throw Error('closed tradition requires a native institutional access law');
   const window=opportunity??{opensAt:0,closesAt:Number.MAX_SAFE_INTEGER,uses:era.education==='abundant'?12:era.education==='scarce'?1:4,priority:60};
   b.targets[org+'-lesson-'+(i+1)]={location:at==='village'?village:at==='capital'?capital:loc,progress:0,[t.system]:{law,...practice},...(restricted?{affiliation:{id:org,roles:['leader','member']}}:{}),opportunity:{...window,intent:'cultivate-'+t.system,motive:'growth',knowledge:info}};
  }
  out.push(b);
 }
 return out;
}
export function eraCivilisationSociety(s,seed,era,land,h){
 const {profile:p,name,title,prefix}=land,{region,capital,village,wild,stateId,authority,houseId,service,elder,lead,child,officer,artisan}=ids(prefix),culture=p.culture??eraCulture(era),{batch,entity,link,fact,person,career,institution,leaderRoles,work,relation}=h,b=batch(),rng=makeRng(politySeed(seed,prefix),0x911c08eb),d=n=>drawPopulation(rng,n),info='fact-'+authority,history='fact-'+houseId,jobInfo='fact-'+service,profession=p.profession,skill=p.skill,dynastic=p.government==='dynastic',divided=p.government==='divided',family=dynastic?authority:houseId,traits=()=>Array.from({length:5},()=>15+d(71));
 const form=dynastic?'Authority passes through recognised descent and the recorded succession law.':divided?'Appointment, finance and command are divided between independent office holders; no single office possesses all three permissions.':'Office is not hereditary; ordinary membership and appointment use the recognised institutional succession rules.';
 b.entities[authority]=entity(dynastic?'noble-house':'organisation',title+' Government',form,[link('entity',stateId),link('entity',capital)]);
 b.facts[info]=fact(authority,form+' The senior office is '+p.office+'. Public responsibilities include provision and local administration.');
 if(!dynastic)b.entities[family]=entity('house','House '+name,'A household whose members have independent occupations and loyalties.',[link('entity',capital)]);
 const familyFact=dynastic?'fact-'+authority+'-lineage':history;
 b.facts[familyFact]=fact(family,'House '+name+' preserves accounts of '+p.origin+'. Its younger generations disagree about '+culture.pressures[d(2)]+'.');
 b.entities[service]=entity('guild',title+' '+p.job+' Guild',p.purpose,[link('entity',capital),link('entity',stateId)]);
 b.facts[jobInfo]=fact(service,'The guild employs workers in '+p.purpose+'. Its instruction, work and finances are independent from the governing house.');
 const knownProfession=s.economy.professions[profession];
 if(knownProfession){if(!knownProfession.skills.includes(skill))throw Error('polity profession requires a registered compatible skill');}
 else b.professions={[profession]:{skills:[skill],qualifications:[],levels:[{cp:0,title:'Junior '+p.job},{cp:20,title:p.job},{cp:60,title:'Senior '+p.job}]}};
 const race=p.race,rp=racialProfile(race,s),baseAge=rp.adultYears,leaderAge=baseAge+34+d(10),heirAge=baseAge+3+d(5),elderRace=p.elder?.race??(p.ancient==='soul'?'elf':race),ep=racialProfile(elderRace,s),elderAge=p.elder?.age??(elderRace==='elf'?210+d(65):Math.min(ep.typicalLifespan-3,ep.adultYears+37+d(12)));
 if(!ep||elderAge<ep.adultYears)throw Error('invalid historical elder identity');
 const names={};
 for(const [id,loc,ancestry,age,job,org,goal,role] of [
  [lead,capital,race,leaderAge,career('governance',['administration'],20,20),authority,authority+'-work','leader'],
  [child,capital,race,heirAge,career('governance',['administration'],4,3),authority,authority+'-work','member'],
  [officer,capital,p.secondary,racialProfile(p.secondary,s).adultYears+15+d(18),career('governance',['administration'],13,12),authority,authority+'-work','officer'],
  [artisan,village,p.secondary,racialProfile(p.secondary,s).adultYears+8+d(12),career(profession,[skill],10,12),service,service+'-village-work','member'],
  [elder,capital,elderRace,elderAge,career(profession,[skill],30,40),service,service+'-work','leader']
 ]){
  const given=populationName(rng).split(' ')[0],nameHere=id===elder&&p.elder?p.elder.name:[lead,child].includes(id)?given+' '+name:populationName(rng);
  names[id]=nameHere;
  const pressure=culture.pressures[d(2)],view=['supports the prevailing tradition but questions its administration','prefers practical cooperation to ideological disputes','opposes some inherited expectations and seeks independent opportunity'][d(3)];
  const bio=person(b,{id,name:nameHere,location:loc,age,story:nameHere+' has lived through local changes arising from '+p.origin+'. Their experience of '+pressure+' matters to them; they '+view+'.',traits:traits(),job,org,goal,share:[info,familyFact,jobInfo,'fact-'+stateId,'fact-'+region]});
  // The registered species owner supplies actual physiology. Local variants
  // carry community affiliation, never a compulsory temperament.
  const subtype=!s.mortalSubtypes[prefix+'-'+ancestry]?undefined:prefix+'-'+ancestry;
  b.actors[id].living=mortalBody(nameHere,ancestry,subtype,undefined,s);
  b.actors[id].living.gender=['woman','man','nonbinary'][d(3)];
  b.actors[id].agency.goals[0].motive=culture.motives[d(culture.motives.length)];
  const event='fact-'+id+'-formative';
  b.facts[event]=fact('person-'+id,nameHere+' learned their occupation within '+title+' and developed an individual response to '+pressure+'.');
  b.actors[id].knowledge.push(event);b.actors[id].agency.shareable.push(event);
  b.backgrounds[id].events.unshift({fact:event,ageSeconds:(racialProfile(ancestry,s).adultYears-1)*YEAR});
  if(id===lead||id===child)b.kinship[id]={houses:[family],parents:id===child?[lead]:[],birthOrder:1,legitimacy:'recognised',fact:bio};
 }
 relation(b,lead,child,15+d(66),20+d(61));relation(b,lead,officer,10+d(71),15+d(66));
 b.families[family]={law:[],...(dynastic?{organisation:authority,succession:{legitimacy:['recognised'],descendantOf:lead,vacancy:'seniority'}}:{})};
 const roles=leaderRoles(p.office,'Resident associate');
 if(divided){
  roles.leader.permissions=['appoint'];roles.finance={title:'Treasury commissioner',rank:1,permissions:['treasury']};roles.command={title:'Defence delegate',rank:1,permissions:['command']};
 }
 b.organisations[authority]=institution(roles,[[lead,'leader'],[child,divided?'command':'member'],[officer,divided?'finance':'member']]);
 b.organisations[authority].open=true;b.organisations[authority].entryFact=info;
 b.organisations[service]=institution(leaderRoles('Guild convenor','Guild worker'),[[elder,'leader'],[artisan,'member']]);
 b.organisations[service].open=true;b.organisations[service].entryFact=jobInfo;
 b.accounts.push(authority,service);b.stocks[authority]={};b.stocks[service]={};
 if(p.reconstruction){const {material,stock}=p.reconstruction;if(s.goods.items[material]?.kind!=='material')throw Error('unknown historical reconstruction material');if(stock)b.stocks[authority][material]=stock;}
 work(b,authority+'-work',capital,authority,'governance','administration',Object.keys(roles));
 for(const [suffix,loc] of [['',capital],['-village',village]]){
  const target=service+suffix+'-work';work(b,target,loc,service,profession,skill,['leader','member']);
  b.targets[target].profession.wage=era.technical==='abundant'?8:era.provisions==='scarce'?2:4;
  const trainee=structuredClone(b.targets[target]);trainee.profession.kind='apprentice';trainee.profession.requiresSkills=[];trainee.profession.skill=skill;trainee.profession.wage=0;trainee.profession.dc=6;
  b.targets[service+suffix+'-apprentice']=trainee;
 }
 for(const [id,loc] of [[authority,capital],[service,capital],[service,village]])b.targets[id+'-join-'+(prefix==='era-polity'?loc:loc===capital?'capital':'village')]={location:loc,progress:0,organisation:{id,kind:'join',seconds:120,cost:0,uses:100}};
 if(dynastic)b.targets[authority+'-join']=structuredClone(b.targets[authority+'-join-'+(prefix==='era-polity'?capital:'capital')]);
 // Explicit lawful succession actions, not a guarantee of acceptance.
 b.targets[authority+'-nominate']={location:capital,progress:0,political:{org:authority,kind:'nominate-successor',incoming:child,fallback:'member',seconds:300,cost:0,uses:1}};
 for(const kind of ['accept-succession','reject-succession'])b.targets[authority+'-'+kind]={location:capital,progress:0,political:{org:authority,kind,seconds:300,cost:0,uses:1}};
 // A living polity owns its actual civilian needs, reserves, local market,
 // independently authored work and ordinary fiscal capabilities.
 const c=batch(),steward=divided?officer:lead,stewardship={settlements:[],facts:[]};
 const food=p.crop?prefix+'-crop':p.food??'highmere-grain';
 c.civilianSettlements={};c.worldEventLaws={};
 b.actors[lead].agency.politicalStrategy=true;
 for(const [suffix,loc,defaultPopulation] of [['capital',capital,p.population],['village',village,Math.ceil(p.population/5)]]){
  const district=p.districts?.[suffix]??{},number=district.population??defaultPopulation;
  if((district.displaced??0)>number)throw Error('historical displacement exceeds district population');
  const id=(prefix+'-civilian-')+suffix,market=id+'-market',f='fact-'+id,need=Math.ceil(number/10);
  c.entities[id]=entity('settlement',s.world.entities[loc].name+' Provision District','Local household economy and finite reserves.',[link('entity',loc),link('entity',authority)]);
  c.entities[market]=entity('market',s.world.entities[loc].name+' Provisions Market','Finite local trade.',[link('entity',loc)]);
  c.facts[f]=fact(id,'The district contains '+number+' people including displaced households. Provision and fiscal outcomes depend on actual production, reserves and expenditure.'+(district.history?' '+district.history:''));
  const reserve=need*(district.reserveDays??(era.provisions==='scarce'?2:era.provisions==='abundant'?24:8)),marketStock=need*(district.marketDays??(era.provisions==='scarce'?1:8));
  c.accounts.push(id,market);c.stocks[id]=reserve?{[food]:reserve}:{};c.stocks[market]=marketStock?{[food]:marketStock}:{};
  const initialCondition=Object.fromEntries(['displaced','infrastructure','stability','confidence','grievances'].filter(k=>district[k]!==undefined).map(k=>[k,district[k]]));
  c.civilianSettlements[id]={name:s.world.entities[loc].name,location:loc,founder:authority,food,population:number,storage:need*40,productivity:district.production??p.production,governance:true,fiscal:{reserveCoins:50,levyPercent:dynastic?20:8,dailyCap:20},...(Object.keys(initialCondition).length?{initialCondition}:{})};
  for(const [kind,price] of [['buy',era.provisions==='scarce'?18:4],['sell',era.provisions==='scarce'?10:2]])c.targets[market+'-'+kind]={location:loc,progress:0,goods:{kind,item:food,quantity:4,vendor:market,price,cost:0,seconds:60,dc:0,uses:400,requiresKnowledge:[f]}};
  c.targets[id+'-notice']={location:loc,progress:0,context:{publicNotice:true,description:'Read the regional charter, livelihood and provision notices.',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:[info,familyFact,jobInfo,'fact-'+stateId,'fact-'+region,f]}};
  // The civilian owner handles funding, actual stock purchases and fiscal
  // reserves. Both public quotes and bulk orders use the same finite market.
  const lot=Math.max(4,Math.min(100,Math.ceil(need/4)));
  for(const kind of ['buy','sell']){
   const key=market+'-bulk-'+kind,quote=c.targets[market+'-'+kind];
   c.targets[key]={...structuredClone(quote),goods:{...quote.goods,quantity:lot,price:Math.ceil(quote.goods.price*lot/4)}};
  }
  const order=(kind,fields,description)=>({location:loc,progress:0,militaryRoutine:true,context:{description,seconds:300,cost:0,dc:1,uses:1,requiresKnowledge:[f],successFacts:[]},warfare:{kind,settlement:id,org:authority,...fields}});
  c.targets[id+'-provision']=order('purchase-provisions',{purchase:market+'-bulk-buy'},'Purchase provisions for the district reserve.');
  // The existing event owner opens an actual local provisioning call when
  // supplies reach the threshold. A real purchase or inbound convoy can
  // answer it; a notice itself neither creates grain nor restores reserves.
  c.worldEventLaws[id+'-supply-call']={name:s.world.entities[loc].name+' Provisioning Call',location:loc,fact:f,settlement:id,condition:'provisions',threshold:need*2,duration:3*86400,response:id+'-provision'};
  c.targets[id+'-surplus']=order('sell-provisions',{purchase:market+'-bulk-sell'},'Sell only surplus provisions above protected subsistence.');
  c.targets[id+'-fund']=order('fund-settlement',{amount:50},'Transfer government funds to the public district.');
  c.targets[id+'-levy']=order('collect-levy',{amount:5},'Collect a limited lawful levy from an adequately supplied district.');
  // No free recovery: ordinary treasury permission, finite materials,
  // subsistence stocks and infrastructure requirements remain authoritative.
  if(p.reconstruction?.reclaim&&suffix==='capital'){
   const task=order('reclaim-terrain',{item:p.reconstruction.material,amount:10},'Coordinate regional land reclamation using labour, construction materials and provisions.');
   task.context.seconds=3600;c.targets[id+'-reclaim']=task;
  }
  if(p.reconstruction&&(district.infrastructure??100)<100){
   const missing=100-district.infrastructure,amount=Math.min(10,missing);
   c.targets[id+'-rebuild']=order('rebuild',{item:p.reconstruction.material,amount},'Rebuild damaged public infrastructure with actual construction materials.');
  }
  if(district.displaced){
   const count=Math.min(10,district.displaced);
   c.targets[id+'-resettle']=order('resettle',{count},'Resettle displaced residents when shelter, stability and food permit.');
  }
  stewardship.settlements.push(id);stewardship.facts.push(f);

 }
 // Capital and outlying settlements share a government, not one ledger.
 // An actual convoy consumes travel time and transfers existing provisions.
 for(const [from,to,road] of [['capital','village','village-road'],['village','capital','village-return']]){
  const src=prefix+'-civilian-'+from,dst=prefix+'-civilian-'+to,route=prefix+'-'+road,location=c.civilianSettlements[src].location,journey=s.targets[route].travel,amount=Math.max(1,Math.ceil(c.civilianSettlements[dst].population/10));
  c.targets[src+'-convoy']={location,progress:0,militaryRoutine:true,context:{actorId:steward,description:'Carry protected surplus to the other district.',seconds:journey.seconds,cost:journey.cost,dc:1,uses:1,requiresKnowledge:[...stewardship.facts],successFacts:[]},warfare:{kind:'civilian-convoy',settlement:src,org:authority,destination:dst,route,amount}};
 }
 const result={batch:b,civilian:c,stewards:{[steward]:stewardship}};
 // Optional civic recognition is earned by collective service, never by age,
 // native rank or assumed allegiance. Ordinary work remains independent.
 const civicProof=p.civicRecognition?{id:service,roles:['leader','member'],objective:'civic-service',progress:1,standing:2}:null;
 const historicWorks=p.ancient==='runic'&&p.technology!==false&&!p.elder;
 if(civicProof){
  const key=prefix+'-civic-recognition',petition=key+'-petition',policy='fact-'+key,task=service+'-civic-service';
  b.organisations[service].objectives['civic-service']={description:historicWorks?'Demonstrate the actual thermal inscription in civic service.':'Complete a documented assignment in the guild’s established profession.',required:1,progress:0};
  b.facts[policy]=fact(authority,'The civic authority may recognise the independent guild for demonstrated public service. Recognition requires completed work and a separately considered petition; it conveys no government office or personal native rank.');
  for(const a of [lead,elder,artisan]){b.actors[a].knowledge.push(policy);b.actors[a].agency.shareable.push(policy);}
  b.actors[elder].agency.politicalStrategy=true;
  if(!historicWorks){
   b.targets[task]={...structuredClone(b.targets[service+'-work']),affiliation:structuredClone(civicProof)};
   b.actors[elder].agency.goals.push({id:'civic-service',intent:'work',targetId:task,motive:'duty',priority:85,repeat:false,done:false});
  }
  b.targets[petition]={location:capital,progress:0,political:{org:service,kind:'petition-recognition',recognition:key,issuer:authority,objective:'civic-service',minimumStanding:0,title:'Recognised civic service',knowledge:policy,seconds:300,cost:0,uses:1},opportunity:{intent:'petition-recognition',motive:'duty',priority:90,knowledge:policy,opensAt:0,closesAt:Number.MAX_SAFE_INTEGER,uses:1}};
  // Public editions follow actual grants and revocations; old editions remain
  // historical records. Publishing cannot itself establish recognition.
  b.targets[key+'-publish']={location:capital,progress:0,political:{org:authority,kind:'publish-prestige',category:'guild',knowledge:policy,seconds:300,cost:0,uses:Number.MAX_SAFE_INTEGER},opportunity:{intent:'publish-prestige',motive:'duty',priority:80,knowledge:policy,opensAt:0,closesAt:Number.MAX_SAFE_INTEGER,uses:Number.MAX_SAFE_INTEGER}};
  b.targets[key+'-notice']={location:capital,progress:0,context:{publicNotice:true,description:'Read the public service recognition charter.',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:[policy]}};
 }
 if(p.ancient==='none')return result;
 const law='foundation-'+p.ancient,profile=eraTalent(rng,era),focus=p.elder?.focus??{martial:'physical-architecture',soul:'spiritual-perception',runic:'glyph-comprehension'}[p.ancient],f='fact-'+elder+'-biography';
 // A separate living master, not the ruler, preserves the noble offensive
 // restriction. Historical attainment is validated by the native owner.
 const native=p.elder?structuredClone(p.elder.native):p.ancient==='martial'?{realm:19,vital:100}:p.ancient==='soul'?{stage:8,su:20,essence:12}:{order:5,learnedPatterns:['continental-warm-pattern-1','continental-warm-pattern-3'],learnedGlyphs:['structure-bind','light-illuminate']};
 b.facts[f].text+=p.elder?' '+p.elder.history:' This person has established '+(p.ancient==='martial'?'Martial embodiment':p.ancient==='soul'?'Soul Refinement':'Fifth Order inscription practice')+' through earlier personal study. Their age and knowledge confer no civic authority.';
 b.entities['person-'+elder].summary=b.facts[f].text;
 // Known historical references may be private; do not publish or grant them
 // to other actors merely because a master uses them.
 for(const key of p.elder?.knownFacts??[]){if(!s.world.facts[key])throw Error('unknown authored elder fact');if(!b.actors[elder].knowledge.includes(key))b.actors[elder].knowledge.push(key);}
 const enrollment=p.ancient==='runic'?{law,talent:profile}:{law,talent:{group:p.ancient,disciplines:[p.ancient],profile}};
 if(focus!==undefined)enrollment.focus=focus;
 (b[p.ancient+'Enroll']??={})[elder]=enrollment;
 (b.historicalAttainment??={})[elder]={fact:f,native:{[p.ancient]:native}};
 // Explicit contextual curriculum, not an automatic entitlement to the
 // master's abilities. Shared native planners enforce the actual proof,
 // knowledge, resource and affiliation requirements for each learner.
 for(const [i,lesson] of (p.elder?.curriculum??[]).entries()){
  const {at,opportunity,...practice}=structuredClone(lesson);
  b.targets[service+'-native-lesson-'+(i+1)]={location:at==='village'?village:capital,progress:0,[p.ancient]:{law,...practice},affiliation:{id:service,roles:['leader','member']},...(opportunity?{opportunity:{...opportunity,intent:'cultivate-'+p.ancient,motive:'growth',knowledge:jobInfo}}:{})};
 }
 if(historicWorks){
  const site=(prefix+'-thermal-works'),pattern='continental-warm-pattern-3',uses=(prefix+'-thermal-use');
  b.entities[site]=entity('object',title+' Thermal and Light Works','A historically established, working inscription owned by its artisan.',[link('entity',capital),link('actor',elder)]);
  b.facts['fact-'+site]=fact(site,'The artisan maintains a combined thermal and light inscription; operation requires actual mana and integrity.');
  b.runicSites={[site]:{location:capital,pattern}};
  native.inscriptions={[site]:{}};
  b.actors[elder].knowledge.push('fact-'+site);b.actors[elder].agency.shareable.push('fact-'+site);
  b.targets[uses]={location:capital,progress:0,context:{actorId:elder,description:'Operate the thermal inscription.',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:['fact-'+site],successFacts:[]},runicUse:{site,application:'warm'},...(civicProof?{affiliation:structuredClone(civicProof)}:{})};
  b.actors[elder].agency.goals.push({id:'operate-works',intent:'attempt',targetId:uses,motive:'duty',priority:72,repeat:false,done:false});
  b.targets[(prefix+'-thermal-repair')]={location:capital,progress:0,runic:{law,kind:'repair-artifact',subject:site,seconds:120,dc:8}};
  b.stocks[service]['continental-inscription-plate']=era.technical==='abundant'?120:20;
  b.targets[(prefix+'-plate-buy')]={location:capital,progress:0,goods:{kind:'buy',item:'continental-inscription-plate',vendor:service,quantity:1,price:2,cost:0,seconds:60,dc:0,uses:120}};
 }
 return result;
}


// Derive an optional commercial relationship from actual public markets,
// not era labels. No treaty or shipment exists until ordinary actions commit.
// Only public, ordinary land routes are considered by this genesis example;
// contextual authors may use the existing owners for other routes and goods.
export function eraCommercialBatches(s,seed,prefixes,h,era){
 const {batch,fact,person,career}=h,out=[];
 const districts=prefixes.map(prefix=>{const settlement=prefix+'-civilian-capital',market=settlement+'-market',loc=s.civilianSettlements[settlement].location;return {prefix,settlement,market,loc,org:prefix+'-authority',leader:prefix+'-leader',buy:s.targets[market+'-buy'].goods,sell:s.targets[market+'-sell'].goods,world:s.worldScopes[regionAt(s,loc)]?.parent};});
 const publicRoads=Object.fromEntries(Object.entries(s.targets).filter(([,t])=>t.travel&&!t.secret&&!t.travel.concealed&&!t.travel.knowledge&&!t.travel.rift&&!t.dimensionalGateAccess&&!t.treatyAccess&&!t.beastUtility&&!t.wildlifeInstinct&&!t.affiliation));
 const roadState={...s,targets:publicRoads};
 const plans=districts.map((dest,i)=>({key:'era-commerce-'+(i+1),dest,food:dest.sell.item,candidates:districts.filter(src=>src!==dest&&src.world===dest.world&&src.buy.item===dest.sell.item&&src.buy.quantity===dest.sell.quantity&&src.buy.price<dest.sell.price&&(s.goods.stocks[src.market][dest.sell.item]??0)>=src.buy.quantity&&s.economy.balances[dest.market]>=dest.sell.price).sort((a,b)=>a.buy.price-b.buy.price||a.prefix.localeCompare(b.prefix))}));
 const seen=new Set();
 for(const x of era?.industryTrade??[]){
  if(!record(x)||Object.keys(x).some(k=>!['id','source','destination','item','quantity','buyPrice','sellPrice','retailPrice'].includes(k))||!identifier(x.id)||x.id.length>16||seen.has(x.id)||!identifier(x.source)||!identifier(x.destination)||!label(x.item,80)||!s.goods.items[x.item]||!int(x.quantity,1,10000)||!int(x.buyPrice,1,1000000)||!int(x.sellPrice,x.buyPrice+1,1000000)||!int(x.retailPrice,x.sellPrice+1,1000000))throw Error('invalid industrial distribution charter');
  const src=districts.find(d=>d.prefix==='era-polity-'+x.source),dest=districts.find(d=>d.prefix==='era-polity-'+x.destination);
  if(!src||!dest||src===dest||src.world!==dest.world)throw Error('invalid industrial trade geography');
  // A published quote may precede production, but it must refer to a real
  // industry outlet at the actual source market. No opening stock is created.
  const outlet=Object.values(s.targets).find(t=>t.location===src.loc&&(t.runic?.kind==='enterprise-sell'&&t.runic.other===src.market&&t.runic.item===x.item&&t.runic.price*x.quantity<x.buyPrice*t.runic.amount||t.goods?.kind==='sell'&&t.goods.vendor===src.market&&t.goods.item===x.item&&t.goods.institution&&t.goods.price*x.quantity<x.buyPrice*t.goods.quantity&&s.organisations[t.goods.institution.id]?.livelihood?.sales?.some(k=>s.targets[k]===t)));
  if(!outlet)throw Error('industrial trade requires a real source outlet');
  const quote=(market,kind,price)=>({kind,vendor:market,item:x.item,quantity:x.quantity,price,cost:0,seconds:60,dc:0,uses:400});
  plans.push({key:'era-industry-'+x.id,food:x.item,candidates:[{...src,buy:quote(src.market,'buy',x.buyPrice)}],dest:{...dest,sell:quote(dest.market,'sell',x.sellPrice)},retail:quote(dest.market,'buy',x.retailPrice)});seen.add(x.id);
 }
 for(const [i,plan] of plans.entries()){
  const {key,dest,food,candidates,retail}=plan,commodity=s.goods.items[food].name;
  if(!candidates.length)continue;
  const id=key+'-merchant',charter='fact-'+key,buy=key+'-buy',sell=key+'-sell',rng=makeRng(seed,0x491b2d+i),name=populationName(rng);
  // A real two-way public path is required. The ordinary movement planner
  // remains authoritative at runtime, including collapse and changing access.
  const src=candidates.find(src=>{const traveler={...s.actors[dest.leader],location:src.loc};const reverse={...traveler,location:dest.loc};return routeToward(roadState,traveler,dest.loc).length&&routeToward(roadState,reverse,src.loc).length;});
  if(!src){if(retail)throw Error('industrial trade requires a public two-way route');continue;}
  const b=batch(),terms='Mutual permission for the receiving authority’s registered merchants to buy '+commodity+' at '+s.world.entities[src.loc].name+' and sell it at '+s.world.entities[dest.loc].name+'. Existing stock, lawful travel and available funds govern every exchange.';
  b.facts[charter]=fact(src.org,'A proposed commercial charter: '+terms+' Either authority can refuse or end the arrangement.');
  const political=(location,org,kind,extra={})=>({location,progress:0,political:{org,kind,treaty:key,seconds:300,cost:0,uses:1,...extra},opportunity:{intent:kind,motive:'duty',priority:95,knowledge:charter,opensAt:0,closesAt:Number.MAX_SAFE_INTEGER,uses:1}});
  b.targets[key+'-propose']=political(src.loc,src.org,'propose-treaty',{other:dest.org,type:'trade',terms});
  b.targets[key+'-ratify']=political(dest.loc,dest.org,'ratify-treaty');
  b.targets[key+'-refuse']=political(dest.loc,dest.org,'reject-treaty');
  b.worldEventLaws={[key+'-negotiation']:{name:'Commercial charter deliberation',location:dest.loc,fact:charter,duration:7*86400,treaty:key}};
  for(const x of [src,dest])b.targets[key+'-end-'+(x===src?'source':'destination')]={location:x.loc,progress:0,political:{org:x.org,kind:'end-treaty',treaty:key,seconds:300,cost:0,uses:1}};
  for(const [target,x,quote] of [[buy,src,src.buy],[sell,dest,dest.sell]])b.targets[target]={location:x.loc,progress:0,goods:{...structuredClone(quote),requiresKnowledge:[charter],tradeStudy:{profession:'commerce',skill:'accounting',challenge:40}},treatyAccess:{treaty:key,org:dest.org}};
  if(retail)b.targets[key+'-retail']={location:dest.loc,progress:0,goods:{...retail,requiresKnowledge:[charter]}};
  const biography=person(b,{id,name,location:src.loc,age:30+drawPopulation(rng,20),story:name+' is a registered resident of '+s.world.entities[dest.loc].name+' working abroad as an independent merchant. A proposed charter may allow trade in '+commodity+'.',traits:[65,80,65,45,70],job:career('commerce',['accounting'],8,8),org:dest.org,share:[charter]});
  b.backgrounds[id].memberships={[dest.org]:{fact:biography,role:'member',standing:1}};
  b.actors[id].agency.livelihood={coinReserve:2,stock:{},opportunities:{[buy]:charter,[sell]:charter},commerce:[{buy,sell,margin:1}]};
  for(const [suffix,x] of [['source',src],['destination',dest]])b.targets[key+'-notice-'+suffix]={location:x.loc,progress:0,context:{publicNotice:true,description:'Read the proposed trade charter and published quotations.',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:[charter]}};
  out.push({batch:b,merchant:id,coins:Math.max(25,src.buy.price+2),contacts:[src.leader,dest.leader],charter});
 }
 return out;
}

// Shared predecessors are historical records, not live sovereigns. Present
// successors retain their separate territories, accounts and political agency.
export function eraTransitionBatches(s,era,h){
 const {batch,entity,link,fact}=h,out=[],seen=new Set();
 for(const x of era?.transitions??[]){
  if(!record(x)||Object.keys(x).some(k=>!['id','name','history','successors','community','agreements'].includes(k))||!identifier(x.id)||x.id.length>16||seen.has(x.id)||!label(x.name,100)||!label(x.history,1500)||!Array.isArray(x.successors)||x.successors.length<2||x.successors.length>8)throw Error('invalid historical transition');
  seen.add(x.id);const key='era-transition-'+x.id,shared='fact-'+key,b=batch(),members=new Map(),contacts=[];
  for(const y of x.successors){
   if(!record(y)||Object.keys(y).some(k=>!['polity','history','capitalWeight','villageWeight'].includes(k))||!identifier(y.polity)||members.has(y.polity)||!label(y.history,1500)||['capitalWeight','villageWeight'].some(k=>y[k]!==undefined&&(!x.community||!int(y[k],1,10000))))throw Error('invalid historical successor');
   const p='era-polity-'+y.polity,idsHere=ids(p);
   if(!era.civilisations.some(c=>c.id===y.polity)||!s.organisations[idsHere.authority]||!s.civilianSettlements[p+'-civilian-capital'])throw Error('unknown historical successor');
   members.set(y.polity,{...idsHere,p,history:y.history,capitalWeight:y.capitalWeight,villageWeight:y.villageWeight});
  }
  b.entities[key]=entity('archive',x.name,x.history,[...members.values()].map(y=>link('entity',y.stateId)));
  b.facts[shared]=fact(key,x.history);
  const notice=(location,description,facts)=>({location,progress:0,context:{publicNotice:true,description,dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:facts}});
  if(x.community!==undefined){
   const c=x.community,settlements={};
   if(!record(c)||Object.keys(c).some(k=>!['name','race','history'].includes(k))||!label(c.name,100)||!identifier(c.race)||!racialProfile(c.race,s)||!label(c.history,1500))throw Error('invalid historical diaspora');
   for(const y of members.values())for(const district of ['capital','village'])if(y[district+'Weight'])settlements[y[district]]=y[district+'Weight'];
   if(!Object.keys(settlements).length)throw Error('historical diaspora requires established communities');
   // Population weights are not new bodies or duplicated headcounts.
   b.mortalSubtypes={[key+'-community']:{race:c.race,name:c.name,functions:[],settlements}};
   b.facts[shared+'-community']=fact(key,c.history);
  }
  for(const y of members.values()){
   const f=shared+'-'+y.p.slice('era-polity-'.length);
   b.facts[f]=fact(y.stateId,y.history);
   const facts=[shared,f,...(x.community?[shared+'-community']:[])];
   for(const district of ['capital','village'])b.targets[key+'-'+y.p.slice('era-polity-'.length)+'-'+district]={...notice(y[district],'Read the local account of the predecessor and its successor.',facts)};
   contacts.push({actor:y.lead,facts},{actor:y.officer,facts});
  }
  const agreements=x.agreements??[],pairs=new Set();
  if(!Array.isArray(agreements)||agreements.length>8)throw Error('invalid historical successor agreements');
  for(const [i,a] of agreements.entries()){
   if(!record(a)||Object.keys(a).some(k=>!['from','to','type','terms','roadSeconds','relocation'].includes(k))||!members.has(a.from)||!members.has(a.to)||a.from===a.to||!['trade','alliance','truce'].includes(a.type)||!label(a.terms,1000)||a.roadSeconds!==undefined&&!int(a.roadSeconds,60,86400))throw Error('invalid historical successor agreement');
   if(a.relocation!==undefined&&(!a.roadSeconds||!record(a.relocation)||Object.keys(a.relocation).some(k=>!['count','history'].includes(k))||!int(a.relocation.count,1,100000)||!label(a.relocation.history,1000)))throw Error('invalid voluntary historical relocation');
   const pair=[a.from,a.to].sort().join(':')+':'+a.type;if(pairs.has(pair))throw Error('duplicate historical agreement');pairs.add(pair);
   const from=members.get(a.from),to=members.get(a.to),id=key+'-agreement-'+(i+1),f='fact-'+id;
   if(a.roadSeconds&&s.worldScopes[from.region].parent!==s.worldScopes[to.region].parent)throw Error('historical border road requires a shared world');
   const terms=a.terms+(a.relocation?' Admission of the documented willing cohort of '+a.relocation.count+' displaced people is included.':'');
   b.facts[f]=fact(key,'Proposed '+a.type+' terms between '+s.world.entities[from.stateId].name+' and '+s.world.entities[to.stateId].name+': '+terms);
   const political=(y,kind,extra={})=>({location:y.capital,progress:0,political:{org:y.authority,kind,treaty:id,seconds:300,cost:0,uses:1,...extra},opportunity:{intent:kind,motive:'duty',priority:85,knowledge:f,opensAt:0,closesAt:Number.MAX_SAFE_INTEGER,uses:1}});
   b.targets[id+'-propose']=political(from,'propose-treaty',{other:to.authority,type:a.type,terms});
   b.targets[id+'-ratify']=political(to,'ratify-treaty');b.targets[id+'-refuse']=political(to,'reject-treaty');
   for(const [suffix,y,other] of [['from',from,to],['to',to,from]]){
    b.targets[id+'-end-'+suffix]=political(y,'end-treaty');
    b.targets[id+'-notice-'+suffix]=notice(y.capital,'Read the proposed successor agreement.',[f]);
    contacts.push({actor:y.lead,facts:[f]});
    if(a.roadSeconds)b.targets[id+'-road-'+suffix]={location:y.capital,progress:0,travel:{to:other.capital,cost:0,seconds:a.roadSeconds,requires:['walk'],knowledge:f},treatyAccess:{treaty:id,org:y.authority}};
   }
   if(a.relocation){
    const move=id+'-relocate',record='fact-'+move,steward=s.organisations[from.authority].roles.leader.permissions.includes('treasury')?from.lead:from.officer;
    b.facts[record]=fact(key,a.relocation.history+' The proposed voluntary relocation covers '+a.relocation.count+' displaced people; admission depends on ratification of the accompanying agreement.');
    b.targets[move]={location:from.capital,progress:0,context:{actorId:steward,description:'Escort the documented willing displaced households to the receiving district.',dc:1,cost:0,seconds:a.roadSeconds,uses:1,requiresKnowledge:[f,record],successFacts:[]},warfare:{kind:'relocate-displaced',settlement:from.p+'-civilian-capital',org:from.authority,destination:to.p+'-civilian-capital',destinationOrg:to.authority,route:id+'-road-from',count:a.relocation.count}};
    for(const actor of new Set([steward,from.lead,to.lead]))contacts.push({actor,facts:[f,record]});
    b.targets[move+'-notice']=notice(from.capital,'Read the voluntary relocation register.',[f,record]);
   }
  }
  out.push({batch:b,contacts});
 }
 return out;
}
