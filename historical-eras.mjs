// WG-02: fresh-world historical authorship. Existing native, calendar,
// goods and civilian owners receive ordinary definitions, not global buffs.
import {drawPopulation,drawPopulationPotential,populationName} from './population.mjs';
import {regionAt,scopeContains} from './world-scope.mjs';
import {mortalBody,racialProfile,YEAR} from './species.mjs';
const own=(o,k)=>Object.hasOwn(o,k);
const levels=['scarce','ordinary','abundant'];
const defaults={aether:'ordinary',spiritual:'ordinary',technical:'ordinary',provisions:'ordinary',talent:'ordinary',masters:'ordinary',education:'ordinary',conflict:'ordinary',vitality:'ordinary',spatial:'ordinary',ecology:'ordinary',devotion:'ordinary',culture:'concord'};
// Cultural patterns describe institutions and common pressures, not universal
// morality, innate racial traits or a prescribed player personality.
export const eraCultures={
 concord:{value:'negotiated duties, trade and civic service',customs:['witness public agreements','honour dependable public service','debate local obligations'],pressures:['conflicting obligations to family and public office','access to stable employment'],motives:['duty','social','growth']},
 cultivation:{value:'personal mastery, lineages of instruction and spiritual achievement',customs:['exchange accounts of breakthroughs','honour founding teachers','hold public demonstrations of learned arts'],pressures:['competition for distinguished mentors','expectations of family attainment'],motives:['growth','growth','duty','social']},
 withering:{value:'preservation, resource stewardship and contested access to fading traditions',customs:['recite preserved teachings','record the use of scarce supplies','share or petition for reserve provisions'],pressures:['scarce supplies and inaccessible instruction','disagreement over preserving or sharing lost methods'],motives:['survival','duty','aid','growth']},
 enlightenment:{value:'invention, empirical scholarship, craftsmanship and public infrastructure',customs:['exhibit new designs','debate practical discoveries','recognise excellent craftsmanship'],pressures:['competition for workshop access','disagreement over control of inventions'],motives:['growth','social','duty','aid']},
 geniuses:{value:'innovation, individual distinction and intense competition for recognition',customs:['compare original methods','recognise unusual discoveries','debate assessments of ability'],pressures:['comparison with unusually accomplished peers','expectations of early distinction'],motives:['growth','growth','social','survival']},
 war:{value:'security, discipline, loyalty and contested allegiances',customs:['remember absent soldiers','hold household provisioning assemblies','debate obligations to local protectors'],pressures:['the cost of defence and insecurity of travel','divided loyalties between communities'],motives:['survival','duty','aid','growth']},
 beasts:{value:'knowledge of powerful creatures, territorial customs and negotiated coexistence',customs:['record seasonal creature movements','maintain boundary observances','honour successful wildlife stewardship'],pressures:['dangerous creature territories','disputes over hunting and habitat access'],motives:['survival','growth','duty','aid']},
 divine:{value:'competing sacred traditions, ancestry, patronage and independent obligations',customs:['honour ancestral services','debate rival sacred interpretations','commemorate contested religious histories'],pressures:['competing obligations to patrons and kin','disagreement over religious authority'],motives:['duty','growth','social','survival']},
 heroes:{value:'remarkable public achievements, exploration and disputed ideals of heroism',customs:['retell accounts of public feats','recognise local service','debate the obligations of the powerful'],pressures:['expectations of personal sacrifice','rival accounts of celebrated achievements'],motives:['aid','growth','duty','social']},
 brutal:{value:'survival, contested authority and the tension between coercion and mutual aid',customs:['remember households lost to hardship','negotiate mutual protection','record debts and obligations'],pressures:['insecurity and exploitation','conflicts between self-preservation and solidarity'],motives:['survival','survival','growth','aid']}
};
export function eraCulture(era){return era?.customCulture??eraCultures[era?.culture]??eraCultures.concord;}
const textValue=(v,max=400)=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
const textList=(v,min=1,max=12)=>Array.isArray(v)&&v.length>=min&&v.length<=max&&v.every(x=>textValue(x));
function validCustomCulture(c){return c&&typeof c==='object'&&!Array.isArray(c)&&Object.keys(c).length===4&&textValue(c.value)&&textList(c.customs)&&textList(c.pressures,2)&&Array.isArray(c.motives)&&c.motives.length>0&&c.motives.length<=12&&c.motives.every(m=>['growth','survival','duty','aid','social'].includes(m));}
const profiles={
 concord:{name:'Concord Era',year:742,...defaults},
 cultivation:{name:'Golden Age of Cultivation',year:316,...defaults,aether:'abundant',spiritual:'abundant',provisions:'abundant',vitality:'abundant',spatial:'abundant',masters:'abundant',education:'abundant',culture:'cultivation'},
 withering:{name:'Age of Withering',year:187,...defaults,aether:'scarce',spiritual:'scarce',provisions:'scarce',vitality:'scarce',spatial:'scarce',masters:'scarce',education:'scarce',culture:'withering'},
 enlightenment:{name:'Age of Enlightenment',year:224,...defaults,technical:'abundant',spatial:'abundant',provisions:'abundant',education:'abundant',culture:'enlightenment'},
 geniuses:{name:'Age of Geniuses',year:93,...defaults,talent:'abundant',education:'abundant',culture:'geniuses'},
 war:{name:'Age of Endless War',year:81,...defaults,conflict:'abundant',provisions:'scarce',education:'scarce',culture:'war'},
 beasts:{name:'Age of Beast Supremacy',year:462,...defaults,conflict:'abundant',ecology:'abundant',vitality:'abundant',culture:'beasts'},
 divine:{name:'Age of Divine Wars',year:133,...defaults,conflict:'abundant',spiritual:'abundant',devotion:'abundant',culture:'divine'},
 heroes:{name:'Age of Heroes',year:207,...defaults,masters:'abundant',culture:'heroes'},
 brutal:{name:'Age of Brutality',year:56,...defaults,conflict:'abundant',provisions:'scarce',education:'scarce',culture:'brutal'}
};
export function chooseHistoricalEra(seed,choice){
 if(choice===undefined)return null; // legacy fixtures retain exact foundations
 if(choice==='random'){const rng={rng:Math.imul(seed^0xc1785739,0x9e3779b1)>>>0};choice=Object.keys(profiles)[drawPopulation(rng,Object.keys(profiles).length)];}
 if(typeof choice==='string'){if(!own(profiles,choice))throw Error('unknown historical era');return {...profiles[choice]};}
 if(!choice||typeof choice!=='object'||Array.isArray(choice)||Object.keys(choice).some(k=>!['name','year','customCulture','civilisations','histories','localEras','transitions','originRecords','industryTrade',...Object.keys(defaults)].includes(k))||typeof choice.name!=='string'||!choice.name.trim()||choice.name.length>100||!Number.isSafeInteger(choice.year)||choice.year<1||choice.year>1000000000)throw Error('invalid authored historical era');
 const out={...defaults,...choice};
 if(Object.keys(defaults).some(k=>k==='culture'?!own(eraCultures,out[k]):!levels.includes(out[k])))throw Error('invalid historical conditions');
 if(out.customCulture!==undefined&&!validCustomCulture(out.customCulture))throw Error('invalid authored culture');
 if(out.civilisations!==undefined&&(!Array.isArray(out.civilisations)||out.civilisations.length>8))throw Error('invalid authored civilisation list');
 if(out.industryTrade!==undefined&&(!Array.isArray(out.industryTrade)||out.industryTrade.length>12||!Array.isArray(out.civilisations)))throw Error('invalid historical industry trade');
 if(out.transitions!==undefined&&(!Array.isArray(out.transitions)||out.transitions.length>8||!Array.isArray(out.civilisations)))throw Error('invalid authored civilisation transitions');
 if(out.histories!==undefined&&(!out.histories||typeof out.histories!=='object'||Array.isArray(out.histories)||Object.values(out.histories).some(h=>!h||typeof h!=='object'||Object.keys(h).some(k=>!['era','year','periods','traditions'].includes(k))||!textList(h.periods,1)||!textList(h.traditions,1)||h.era!==undefined&&!textValue(h.era,100)||h.year!==undefined&&(!Number.isSafeInteger(h.year)||h.year<1||h.year>1000000000))))throw Error('invalid authored historical annals');
 if(out.originRecords!==undefined){
  const key=v=>typeof v==='string'&&/^[a-z][a-z0-9-]{0,55}$/.test(v),rec=v=>v&&typeof v==='object'&&!Array.isArray(v);
  if(!Array.isArray(out.originRecords)||out.originRecords.length>32)throw Error('invalid historical origin records');
  const seen=new Set();
  for(const r of out.originRecords){
   if(!rec(r)||Object.keys(r).some(k=>!['id','scope','name','account','kind','subjects','location','evidence','ancestralSpecies','witness','lineage','habitat','anchor','receptions'].includes(k))||!key(r.id)||seen.has(r.id)||!key(r.scope)||!textValue(r.name,100)||!textValue(r.account,1500)||!['fact','belief','rumour'].includes(r.kind)||r.subjects!==undefined&&(!Array.isArray(r.subjects)||r.subjects.length>12||new Set(r.subjects).size!==r.subjects.length||r.subjects.some(k=>!key(k)||k===r.scope))||r.location!==undefined&&!key(r.location))throw Error('invalid historical origin record');
   const x=r.evidence;if(x!==undefined&&(!rec(x)||Object.keys(x).some(k=>!['location','text','dc','seconds','relic'].includes(k))||!key(x.location)||!textValue(x.text,1500)||!Number.isSafeInteger(x.dc)||x.dc<1||x.dc>1000||!Number.isSafeInteger(x.seconds)||x.seconds<1||x.seconds>86400))throw Error('invalid historical origin evidence');
   const relic=x?.relic;
   if(relic!==undefined&&(!rec(relic)||Object.keys(relic).some(k=>!['name','quantity'].includes(k))||!textValue(relic.name,100)||!Number.isSafeInteger(relic.quantity)||relic.quantity<1||relic.quantity>10000))throw Error('invalid origin relic');
   const sp=r.ancestralSpecies;
   if(sp!==undefined&&(!rec(sp)||Object.keys(sp).some(k=>!['name','history','family'].includes(k))||!textValue(sp.name,100)||!textValue(sp.history,1500)||!key(sp.family)))throw Error('invalid ancestral species');
   const v=r.witness,integer=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
   if(v!==undefined&&(!rec(v)||Object.keys(v).some(k=>!['name','history','age','location','race','wildlife','spirit','divine','personality','native','talent'].includes(k))||!textValue(v.name,100)||!textValue(v.history,1500)||!integer(v.age,1,1000000)||!key(v.location)||!Array.isArray(v.personality)||v.personality.length!==5||!v.personality.every(n=>integer(n,0,100))||['race','wildlife','spirit','divine'].filter(k=>v[k]!==undefined).length!==1||v.race!==undefined&&!key(v.race)||v.native!==undefined&&(!rec(v.native)||Object.keys(v.native).length<1||Object.keys(v.native).length>8||Object.keys(v.native).some(k=>!['martial','arcane','soul','runic','dimensional','transmutation','covenant','mysticism','godhood'].includes(k)))||v.talent!==undefined&&(!v.native||!['F','E','D','C','B','A','S','SS'].includes(v.talent))))throw Error('invalid ancient witness');
   if(v?.wildlife!==undefined){const a=v.wildlife;if(!rec(a)||Object.keys(a).some(k=>!['species','anatomy','hp','mana','attribute','guarded'].includes(k))||!key(a.species)||!Array.isArray(a.anatomy)||!a.anatomy.length||a.anatomy.length>20||new Set(a.anatomy).size!==a.anatomy.length||!a.anatomy.every(key)||!integer(a.hp,1,1000000)||!integer(a.mana,0,1000000)||!integer(a.attribute,1,1000000)||a.guarded!==undefined&&typeof a.guarded!=='boolean')throw Error('invalid ancient wildlife witness');}
   if(v?.spirit!==undefined&&(!rec(v.spirit)||Object.keys(v.spirit).some(k=>!['axis','nature'].includes(k))||!integer(v.spirit.axis,1,8)||!key(v.spirit.nature)))throw Error('invalid ancient spirit witness');
   if(v?.divine!==undefined&&v.divine!==true||v?.native&&(own(v.native,'godhood')!==(v.divine===true)))throw Error('invalid ancient divine witness');
   const habitat=r.habitat;
   if(habitat!==undefined&&(!r.ancestralSpecies||!rec(habitat)||Object.keys(habitat).some(k=>!['name','history','approach','travel','capacity','population'].includes(k))||!textValue(habitat.name,100)||!textValue(habitat.history,1500)||!key(habitat.approach)||!integer(habitat.travel,60,86400)||!integer(habitat.capacity,1,1000000000)||!integer(habitat.population,1,habitat.capacity)))throw Error('invalid primordial habitat');
   const anchor=r.anchor;if(anchor!==undefined&&(!rec(anchor)||Object.keys(anchor).some(k=>!['name','history','location','attuned'].includes(k))||!textValue(anchor.name,100)||!textValue(anchor.history,1500)||!key(anchor.location)||anchor.attuned!==undefined&&typeof anchor.attuned!=='boolean'||anchor.attuned&&(!v?.native?.dimensional||v.location!==anchor.location)))throw Error('invalid primordial anchor');
   if(v?.wildlife?.guarded&&(!x||x.location!==v.location||!r.location))throw Error('guarded origin requires a local survey and public warning');
   const receptions=r.receptions;
   if(receptions!==undefined&&(!Array.isArray(receptions)||receptions.length>8||new Set(receptions.map(y=>y?.location)).size!==receptions.length||receptions.some(y=>!rec(y)||Object.keys(y).some(k=>!['location','subject','account','kind','sourceKnown'].includes(k))||!key(y.location)||!key(y.subject)||!textValue(y.account,1500)||!['fact','belief','rumour'].includes(y.kind)||y.sourceKnown!==undefined&&typeof y.sourceKnown!=='boolean')))throw Error('invalid historical reception');
   const f=r.lineage;
   if(f!==undefined&&(!v?.race||!rec(f)||Object.keys(f).some(k=>!['name','history','constitution','chance','descendants'].includes(k))||!textValue(f.name,100)||!textValue(f.history,1500)||!key(f.constitution)||f.chance!==undefined&&!integer(f.chance,1,9999)||!Array.isArray(f.descendants)||!f.descendants.length||f.descendants.length>4||f.descendants.some((d,i)=>!rec(d)||Object.keys(d).some(k=>!['name','age','location','history','personality'].includes(k))||!textValue(d.name,100)||!integer(d.age,1,1000000)||!key(d.location)||!textValue(d.history,1500)||!Array.isArray(d.personality)||d.personality.length!==5||!d.personality.every(n=>integer(n,0,100))||d.age>=(i?f.descendants[i-1].age:v.age))))throw Error('invalid primordial lineage');
   seen.add(r.id);
  }
 }
 if(out.localEras!==undefined){
  if(!out.localEras||typeof out.localEras!=='object'||Array.isArray(out.localEras)||Object.keys(out.localEras).length>12)throw Error('invalid local era definitions');
  for(const [key,value] of Object.entries(out.localEras)){
   if(!/^[a-z][a-z0-9-]{0,55}$/.test(key)||key==='elyndra-world'||value===undefined||value===null||typeof value==='object'&&Object.keys(value).some(k=>['localEras','civilisations','histories','transitions','originRecords','industryTrade'].includes(k)))throw Error('invalid local era');
   chooseHistoricalEra(seed,value);
  }
 }
 return structuredClone(out);
}
// A single deterministic context selection serves material authoring and annals.
export function scopedEra(main,seed,scope,world='elyndra-world'){
 if(!main)return null;
 const local=main.localEras?.[scope]??main.localEras?.[world];
 let h=seed^0x64fe2781;for(const c of world)h=Math.imul(h^c.charCodeAt(0),16777619);
 return local!==undefined?chooseHistoricalEra(h>>>0,local):world==='elyndra-world'?main:chooseHistoricalEra(h>>>0,'random');
}
export function regionalEra(s,seed,main,scope){
 return scopedEra(main,seed,scope,s.worldScopes?.[scope]?.kind==='world'?scope:s.worldScopes?.[scope]?.parent??'elyndra-world');
}
export function eraAt(s,seed,main,location){return regionalEra(s,seed,main,regionAt(s,location));}
// Only newly authored definitions; travel, trade and resources remain owned
// by their ordinary laws. A batch can contain multiple local opportunities.
export function applyLocalEraDefinitions(s,batch,seed,main,options={}){
 if(!main)return batch;
 const scopes={...s.worldScopes,...batch.worldScopes},at=loc=>Object.keys(scopes).find(k=>scopes[k].kind==='region'&&scopes[k].locations.includes(loc));
 const local=loc=>{const r=at(loc);return scopedEra(main,seed,r,scopes[r]?.parent??'elyndra-world');};
 for(const [id,t] of Object.entries(batch.targets??{}))applyEraDefinitions({targets:{[id]:t}},local(t.location),options);
 const location=id=>batch.civilianSettlements?.[id]?.location??s.civilianSettlements?.[id]?.location??(batch.entities?.[id]?.links??s.world?.entities?.[id]?.links??[]).find(l=>l.kind==='entity'&&at(l.id))?.id??Object.values(batch.targets??{}).find(t=>t.goods?.vendor===id)?.location;
 for(const [id,stock] of Object.entries(batch.stocks??{})){
  const c=batch.civilianSettlements?.[id],entities=batch.entities?.[id]?{[id]:batch.entities[id]}:{};
  applyEraDefinitions({entities,actors:batch.actors,stocks:{[id]:stock},...(c?{civilianSettlements:{[id]:c}}:{})},local(location(id)),options);
 }
 for(const [id,c] of Object.entries(batch.civilianSettlements??{}))if(!Object.hasOwn(batch.stocks??{},id))applyEraDefinitions({civilianSettlements:{[id]:c}},local(c.location),options);
 for(const [id,v] of Object.entries(batch.divineEssenceSources??{}))applyEraDefinitions({divineEssenceSources:{[id]:v}},local(v.location??Object.values(batch.actors??{})[0]?.location),options);
 return batch;
}
export function eraTalent(rng,era){
 if(!era||era.talent==='ordinary')return drawPopulationPotential(rng);
 // Provisional grouped potential distribution, not a rank or entitlement.
 const weights=era.talent==='abundant'?[95,125,150,170,180,160,95,25]:[530,250,120,60,25,12,2,1];
 let n=drawPopulation(rng,1000);
 for(const [i,w] of weights.entries()){if(n<w)return ['F','E','D','C','B','A','S','SS'][i];n-=w;}
 throw Error('invalid historical talent distribution');
}
// Fresh-character construction only. No native enrolment, proof, rank or
// constitution is granted here; future enrolment consumes these same bases.
export function initialEraPotential(s,living,seed,main,upbringing,opening){
 if(!main)return;
 const region=['region','world'].includes(s.worldScopes?.[upbringing]?.kind)?upbringing:regionAt(s,upbringing)??regionAt(s,opening);
 const conditions=regionalEra(s,seed,main,region);
 if(conditions.talent==='ordinary')return;
 let salt=seed^0x287a5cf1;for(const c of region??opening)salt=Math.imul(salt^c.charCodeAt(0),16777619);
 const rng={rng:salt>>>0},dev=living.development??={ancestry:{lineages:[]},constitutions:[],potential:[]};
 for(const system of ['martial','arcane','soul','runic','dimensional','transmutation','covenant','mysticism']){
  if(dev.potential.some(p=>p.disciplines.includes(system)))continue;
  dev.potential.push({group:system==='mysticism'?'sacred':system,disciplines:[system],profile:eraTalent(rng,conditions)});
 }
}
const scale=(n,level,hi=5,lo=.2)=>Math.max(1,Math.round(n*(level==='abundant'?hi:level==='scarce'?lo:1)));
const duration=(n,level)=>scale(n,level,.2,5);
// Only alter newly authored definitions before registration. No changes to
// live actors, native thresholds, evidence, combat, finite use accounting or
// personal reserve capacity. Named institutions and actual resources remain.
export function applyEraDefinitions(batch,era,{inheritedCurriculum=false}={}){
 if(!era)return batch;
 for(const t of Object.values(batch.targets??{})){
  const a=t.arcane;if(!inheritedCurriculum&&a&&['study-principle','circulate'].includes(a.kind))a.seconds=duration(a.seconds,era.aether);
  const soul=t.soul;if(!inheritedCurriculum&&soul&&['study-perception','study-resonance','study-refinement','meditate'].includes(soul.kind))soul.seconds=duration(soul.seconds,era.spiritual);
  const r=t.runic;if(!inheritedCurriculum&&r&&r.kind==='study-glyph')r.seconds=duration(r.seconds,era.technical);
  // Personal exercises use the appropriate local conditions; no proof,
  // spell casting, divine assent, battle or paid material cost is changed.
  if(!inheritedCurriculum){
   const exercises=[['martial',['condition','circulate'],era.vitality],['dimensional',['study','recover','stabilize'],era.spatial],['transmutation',['study','regulate'],era.vitality],['covenant',['study','resonate','regulate'],era.spiritual],['mysticism',['prepare-rite'],era.devotion],['godhood',['draw-essence','stabilize-circulation'],era.devotion]];
   for(const [system,kinds,condition] of exercises){const q=t[system];if(q&&kinds.includes(q.kind))q.seconds=Math.min(3600,duration(q.seconds,condition));}
  }
  const p=t.profession;if(p?.kind==='apprentice'&&p.profession==='scholarship')p.seconds=duration(p.seconds,era.technical);
 }
 for(const [owner,stock] of Object.entries(batch.stocks??{})){
  if(!batch.entities?.[owner]||batch.actors?.[owner])continue;
  if(stock['genesis-nutrient-fruit'])stock['genesis-nutrient-fruit']=scale(stock['genesis-nutrient-fruit'],era.provisions);
  if(stock['highmere-grain'])stock['highmere-grain']=scale(stock['highmere-grain'],era.provisions);
 }
 for(const source of Object.values(batch.divineEssenceSources??{}))source.capacity=scale(source.capacity,era.devotion,5,.2);
 for(const [id,c] of Object.entries(batch.civilianSettlements??{})){
  c.productivity=Math.min(100,scale(scale(c.productivity,era.technical,3,.4),era.provisions,2,.35));
  if(batch.stocks?.[id]?.[c.food])batch.stocks[id][c.food]=Math.min(c.storage,batch.stocks[id][c.food]);
 }
 return batch;
}
const ancient=[
 ['Age of Root and Stone','Old traditions describe immense living forests and stone-bodied wanderers; scholars dispute whether the accounts concern distinct species or manifestations.'],
 ['Age of the Deep','Coastal and cavern traditions speak of ancient leviathans and buried settlements; their dates and relationship remain uncertain.'],
 ['Age of First Light','Early religious traditions describe independent luminous spirits and primordial sanctuaries; no universal origin is established.'],
 ['Age of the Lost Artificers','Fragmentary traditions attribute ancient structures to vanished engineers and nonmortal constructs; the makers remain disputed.'],
 ['Age of the Old Beasts','Early accounts remember powerful native beasts and forgotten mortal communities; no single species is known to have ruled every world.'],
 ['Age of the Long Migration','Oral histories recount ancestral migrations, abandoned settlements and encounters with unfamiliar peoples; the earliest chronology remains incomplete.']
];
export function historicalWorldBatch(s,seed,main,{authoredOnly=false}={}){
 const b={entities:{},facts:{},calendars:{},targets:{}};
 if(!main)return b;
 const rng={rng:(seed^0x64fe2781)>>>0},calendar=s.calendars?.common;
 for(const [id,h] of Object.entries(main.histories??{}))if(!['region','world'].includes(s.worldScopes?.[id]?.kind)||id==='elyndra-world'&&(h.era!==undefined&&h.era!==main.name||h.year!==undefined&&h.year!==main.year))throw Error('invalid authored history world or main calendar');
 for(const key of Object.keys(main.localEras??{}))if(!['region','world'].includes(s.worldScopes?.[key]?.kind))throw Error('unknown local era scope '+key);
 // A polity's public founding history does not require an independent calendar.
 const polityAt=k=>{if(!k.startsWith('era-polity-')||!k.endsWith('-region'))return undefined;const p=k.slice(0,-7);return s.world.entities[p]?.kind==='kingdom'&&s.world.facts['fact-'+p]?p:undefined;};
 const explicit=k=>Object.hasOwn(main.localEras??{},k)||Object.hasOwn(main.histories??{},k);
 for(const [world,w] of Object.entries(s.worldScopes??{}).filter(([k,w])=>(!authoredOnly&&w.kind==='world')||['world','region'].includes(w.kind)&&(explicit(k)||polityAt(k))).sort(([a],[b])=>a.localeCompare(b))){
  const authored=main.histories?.[world],era={...regionalEra(s,seed,main,world)},polity=polityAt(world),profile=main.civilisations?.find(c=>'era-polity-'+c.id===polity),culture=profile?.culture??eraCulture(era);
  const reckoning=authored??(w.kind==='region'&&!explicit(world)?main.histories?.[w.parent]:undefined);
  if(reckoning&&world!=='elyndra-world'){era.name=reckoning.era??era.name;era.year=reckoning.year??era.year;}
  const pool=[...ancient],past=!authoredOnly&&(!polity||explicit(world))?Array.from({length:3},()=>pool.splice(drawPopulation(rng,pool.length),1)[0]):[],id='era-history-'+world,name=s.world.entities[world].name;
  const founding=polity?s.world.facts['fact-'+polity].text:undefined;
  const earlier=authored?'Earlier local traditions refer to '+authored.periods.join('; ')+'. Their earliest chronology is disputed.':founding?founding+' Earlier chronology remains incomplete.':past.length?'Earlier local traditions refer to '+past.map(x=>x[0]).join('; ')+'. Their earliest chronology is disputed.':'No earlier chronology has been authored.';
  b.entities[id]={kind:'archive',name:name+' Historical Annals',summary:'Local chronological traditions and the presently recognised period.',links:[{kind:'entity',id:world},...Object.entries(s.world.entities).filter(([k,x])=>k.startsWith('origin-')&&x.kind==='archive'&&x.links.some(l=>l.kind==='entity'&&l.id===world)).map(([id])=>({kind:'entity',id}))]};
  b.facts['fact-'+id]={entityId:id,kind:'fact',discovery:'narrative',text:name+(calendar?' at campaign opening uses the '+era.name+' calendar; its opening year is '+era.year+'. ':' records the opening period as '+era.name+', year '+era.year+'. ')+earlier};
  b.facts['fact-'+id+'-tradition']={entityId:id,kind:'belief',discovery:'narrative',text:authored?authored.traditions.join(' '):founding?'Local accounts differ about events preceding the recorded foundation. No complete earlier chronology is established.':past.length?past.map(x=>x[1]).join(' '):'No earlier tradition has been authored.'};
  b.facts['fact-'+id+'-culture']={entityId:id,kind:'fact',discovery:'narrative',text:'Influential local traditions emphasise '+culture.value+'. Individual households, institutions and dissenters have differing views.'};
  b.facts['fact-'+id+'-conditions']={entityId:id,kind:'fact',discovery:'narrative',text:'Current regional conditions: Arcane study and circulation '+era.aether+'; spiritual study and recovery '+era.spiritual+'; technical instruction '+era.technical+'; provisions '+era.provisions+'; embodied conditions '+era.vitality+'; spatial conditions '+era.spatial+'; ecological abundance '+era.ecology+'; divine resources '+era.devotion+'. These describe local material conditions and teaching, not universal native laws or guaranteed attainment.'};
  if(calendar&&world!=='elyndra-world'&&(w.kind==='world'||explicit(world)))b.calendars[id]={...structuredClone(calendar),name:name+' calendar',era:era.name,year:era.year};
  if(polity){
   const records=['fact-'+id,'fact-'+id+'-culture','fact-'+id+'-conditions','fact-'+polity,'fact-'+polity+'-authority','fact-'+polity+'-service'].filter(k=>Object.hasOwn(b.facts,k)||Object.hasOwn(s.world.facts,k));
   for(const suffix of ['capital','village']){const location=polity+'-'+suffix;if(!w.locations.includes(location))continue;
    b.targets[id+'-read-'+suffix]={location,progress:0,context:{publicNotice:true,description:'Read the local founding, civic and historical records.',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:records}};
   }
  }
 }
 if(!Object.keys(b.calendars).length)delete b.calendars;
 return b;
}
// World-specific origins are ordinary historical records, not a compulsory
// creation myth or a source of native powers. An account may remain disputed
// even when a separate material finding is established by an actual survey.
export function historicalOriginBatches(s,main,h){
 return (main?.originRecords??[]).map(r=>{
  if(!['world','region'].includes(s.worldScopes?.[r.scope]?.kind)||!s.world.entities[r.scope]||(r.subjects??[]).some(k=>!s.world.entities[k]))throw Error('unknown historical origin scope or subject');
  const id='origin-'+r.id,notice='fact-'+id,account=notice+'-account',finding=notice+'-finding',site=id+'-site',habitatRegion=id+'-region';
  if(r.habitat&&(s.worldScopes[r.scope].kind!=='world'||!scopeContains(s,r.scope,r.habitat.approach)||!s.world.entities[r.habitat.approach]))throw Error('invalid primordial habitat approach');
  for(const loc of [r.location,r.evidence?.location,r.witness?.location,r.anchor?.location].filter(Boolean))if(!(r.habitat&&loc===site)&&!scopeContains(s,r.scope,loc))throw Error('historical origin location outside its scope');
  const b={entities:{[id]:{kind:'archive',name:r.name,summary:'A local record of early existence and its historical interpretation.',links:[...new Set([r.scope,...(r.subjects??[]),...[r.location,r.evidence?.location].filter(Boolean)])].map(id=>({kind:'entity',id}))}},facts:{
   [notice]:{entityId:id,kind:'fact',discovery:'narrative',text:r.name+' preserves '+(r.kind==='fact'?'an established historical account':r.kind==='belief'?'a local belief':'an unverified report')+'. '+r.account},
   [account]:{entityId:id,kind:r.kind,discovery:'narrative',text:r.account}
  },targets:{}};
  // A documented extinct or otherwise unrepresented species is a normal
  // taxonomy entry. Its registration creates no current population.
  if(r.ancestralSpecies){
   const x=r.ancestralSpecies,species=id+'-species',f='fact-'+species;
   b.entities[species]={kind:'species',name:x.name,summary:x.history,links:[{kind:'entity',id:r.scope}]};
   b.facts[f]={entityId:species,kind:'fact',discovery:'narrative',text:x.history};
   b.wildSpecies={[species]:{fact:f,family:x.family}};
   b.entities[id].links.push({kind:'entity',id:species});
  }
  // A surviving population may occupy an independently authored refuge,
  // rather than requiring a modern polity. Existing habitats are untouched.
  if(r.habitat){
   const x=r.habitat,species=id+'-species',rf='fact-'+habitatRegion;
   b.entities[habitatRegion]=h.entity('region',x.name,x.history,[h.link('entity',r.scope),h.link('entity',site)]);
   b.entities[site]=h.entity('wilderness',x.name+' refuge',x.history,[h.link('entity',habitatRegion)]);
   b.facts[rf]=h.fact(habitatRegion,x.history);
   b.worldScopes={[habitatRegion]:{kind:'region',parent:r.scope,locations:[site],fact:rf,resistance:3}};
   b.biospheres={[habitatRegion]:{capacity:x.capacity,populations:{[species]:x.population},abstract:true}};
   b.targets[id+'-approach']={location:x.approach,progress:0,travel:{to:site,cost:0,seconds:x.travel,requires:['walk'],knowledge:notice}};
   b.targets[id+'-return']={location:site,progress:0,travel:{to:x.approach,cost:0,seconds:x.travel,requires:['walk']}};
   b.entities[id].links.push(h.link('entity',habitatRegion));
  }
  const anchor=id+'-anchor',anchorFact='fact-'+anchor;
  if(r.anchor){
   const x=r.anchor;
   b.entities[anchor]=h.entity('site',x.name,x.history,[h.link('entity',id),h.link('entity',x.location)]);
   b.facts[anchorFact]=h.fact(anchor,x.history);
   b.dimensionalAnchors={[anchor]:{law:'foundation-dimensional',location:x.location,fact:anchorFact}};
   b.targets[anchor+'-attune']={location:x.location,progress:0,dimensional:{law:'foundation-dimensional',kind:'attune-anchor',subject:anchor,seconds:60,dc:8}};
  }
  if(r.witness){
   const v=r.witness,who=id+'-witness',personal=h.batch();
   const bio=h.person(personal,{id:who,name:v.name,location:v.location,age:v.age,story:v.history,traits:v.personality,share:[notice,account]});
   const a=personal.actors[who];
   if(v.race){const p=racialProfile(v.race,s);if(!p||v.age<p.adultYears)throw Error('invalid ancient witness race or age');a.living=mortalBody(v.name,v.race,undefined,undefined,s);}
   else if(v.spirit){a.living.origin='spirit';personal.spirits={[who]:{fact:bio,axis:v.spirit.axis,nature:v.spirit.nature}};}
   else if(v.divine){a.living.origin='divine';personal.divinities={[who]:{origin:'traditional'}};}
   else{
    const x=v.wildlife,region=r.habitat&&v.location===site?habitatRegion:regionAt(s,v.location);
    if(!(b.wildSpecies?.[x.species]??s.wildSpecies?.[x.species])||!((b.biospheres?.[region]??s.biospheres?.[region])?.populations[x.species]>0))throw Error('ancient witness needs a living species population');
    a.living={name:v.name,origin:'wildlife',health:{hp:x.hp,maxHp:x.hp,injuries:[]}};
    a.wildlife={species:x.species,region,anatomy:[...x.anatomy],aggressive:false};a.mana=x.mana;a.attribute=x.attribute;
   }
   personal.backgrounds[who]={events:[{fact:bio,ageSeconds:Math.floor(v.age/2)*YEAR}],careers:{},proofs:[]};
   if(r.lineage){
    const f=r.lineage,house=id+'-house',genealogy='fact-'+house,trait=s.inheritanceCatalog?.[f.constitution],p=racialProfile(v.race,s);
    if(!trait||trait.nativeLaw==='godhood-v1')throw Error('unknown mortal primordial inheritance');
    personal.entities[house]=h.entity('house',f.name,f.history,[h.link('entity',id),h.link('entity',v.location)]);
    personal.facts[genealogy]=h.fact(house,f.history+' The recorded descendants inherit only through the household law, not through historical reputation.');
    personal.families[house]={law:[{constitution:f.constitution,lineage:trait.lineage,nativeLaw:trait.nativeLaw,parentExpression:'any',transmission:f.chance===undefined?'certain':'chance',...(f.chance!==undefined?{chance:f.chance}:{})}]};
    personal.kinship[who]={houses:[house],parents:[],birthOrder:1,legitimacy:'recognised',fact:bio};
    a.living.development={ancestry:{lineages:[trait.lineage]},constitutions:[{id:f.constitution,nativeLaw:trait.nativeLaw,origin:'inherited',lineage:trait.lineage,expression:'dormant'}],potential:[]};
    a.knowledge.push(genealogy);a.agency.shareable.push(genealogy);
    let parent=who,age=v.age;
    for(const [i,d] of f.descendants.entries()){
     if(d.age<p.adultYears||age-d.age<p.adultYears||!regionAt(s,d.location)||!s.world.entities[d.location])throw Error('invalid primordial descendant chronology or location');
     const child=id+'-descendant-'+(i+1),df=h.person(personal,{id:child,name:d.name,location:d.location,age:d.age,story:d.history,traits:d.personality,share:[genealogy]});
     personal.actors[child].living=mortalBody(d.name,v.race,undefined,undefined,s);
     personal.kinship[child]={houses:[house],parents:[parent],birthOrder:1,legitimacy:'recognised',fact:df};
     h.relation(personal,parent,child,50,50);
     parent=child;age=d.age;
    }
    b.entities[id].links.push(h.link('entity',house));
   }
   for(const [k,values] of Object.entries(personal))if(Array.isArray(values))b[k]=[...(b[k]??[]),...values];else b[k]={...(b[k]??{}),...values};
   b.entities[id].links.push({kind:'actor',id:who});
   b.targets[id+'-ask']={location:v.location,progress:0,social:{npc:who,kind:'request-knowledge',topic:account,seconds:120}};
   if(v.native){const native=structuredClone(v.native),profile=v.talent??'A';for(const system of Object.keys(native)){const law='foundation-'+system;b[system==='godhood'?'divineFirmamentEnroll':system+'Enroll']={[who]:system==='runic'?{law,talent:profile}:{law,talent:{group:system==='mysticism'?'sacred':system==='godhood'?'divine':system,disciplines:[system],profile}}};}
    if(r.anchor?.attuned){a.knowledge.push(anchorFact);const anchors=native.dimensional.anchors??=[];if(anchors.includes(anchor))throw Error('duplicate primordial anchor');anchors.push(anchor);}
    b.historicalAttainment={[who]:{fact:bio,native}};
   }
  }
  if(r.location)b.targets[id+'-read']={location:r.location,progress:0,context:{publicNotice:true,description:'Read '+r.name+'.',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:r.kind==='fact'?[notice,account]:[notice]}};
  if(r.anchor&&!r.evidence&&r.location)b.targets[id+'-read'].context.successFacts.push(anchorFact);
  if(r.evidence){
   const x=r.evidence;b.facts[finding]={entityId:id,kind:'fact',discovery:'resolved',text:x.text};
   b.targets[id+'-survey']={location:x.location,progress:0,context:{sharedSurvey:true,description:'Investigate the surviving evidence associated with '+r.name+'.',dc:x.dc,cost:1,seconds:x.seconds,uses:1,requiresKnowledge:[notice],successFacts:[finding]}};
   if(r.anchor&&r.anchor.location===x.location&&r.witness?.wildlife?.guarded)b.targets[id+'-survey'].context.successFacts.push(anchorFact);
   else if(r.anchor&&r.location)b.targets[id+'-read'].context.successFacts.push(anchorFact);
   if(r.witness?.wildlife?.guarded){
    const who=id+'-witness',region=r.habitat&&x.location===site?habitatRegion:regionAt(s,x.location),rf=(b.worldScopes?.[region]??s.worldScopes[region]).fact,warning=notice+'-warning',permission=notice+'-permission',request=id+'-pass';
    b.facts[warning]=h.fact(id,r.witness.name+' independently watches over these remains. Visitors must obtain permission to survey.');
    b.facts[permission]=h.fact(id,r.witness.name+' may personally grant temporary permission to examine the remains.');
    b.actors[who].knowledge.push(warning,permission);b.actors[who].agency.shareable.push(warning,permission);
    b.targets[id+'-read'].context.successFacts.push(warning);
    b.targets[request]={location:x.location,progress:0,social:{npc:who,kind:'request-knowledge',topic:permission,seconds:60}};
    Object.assign(b.targets[id+'-survey'].context,{siteSurvey:region,requiresKnowledge:[notice,warning,permission],successFacts:[rf,...b.targets[id+'-survey'].context.successFacts]});
    b.creatureTerritories={[who]:{location:x.location,warning,permission,request,peaceful:true,survey:id+'-survey',grace:300,duration:7200}};
   }
   if(x.relic){
    const item=id+'-relic';
    b.items={[item]:{name:x.relic.name,kind:'material'}};
    b.stocks={...(b.stocks??{}),[id]:{[item]:x.relic.quantity}};
    b.targets[id+'-recover']={location:x.location,progress:0,goods:{kind:'gather',vendor:id,item,quantity:1,price:0,cost:1,seconds:120,dc:0,uses:x.relic.quantity,requiresKnowledge:[finding]}};
   }
  }
  // Later societies can remember the same origin differently. Their
  // locally public account is a fact about a tradition, not proof of it.
  for(const [i,x] of (r.receptions??[]).entries()){
   const subject=s.world.entities[x.subject],local=s.world.entities[x.location],region=regionAt(s,x.location);
   if(!subject||!['kingdom','organisation','house','archive','region','world','city','town','village','settlement'].includes(subject.kind)||!local||!['city','town','village','settlement','estate'].includes(local.kind)||!region)throw Error('invalid later historical reception location or subject');
   // Connect to an actual local community; no inferred jurisdiction or
   // permission, and no requirement that the source and reader share a world.
   const links=[...new Set([id,x.subject,x.location])],archive=id+'-reception-'+(i+1),f='fact-'+archive,interpretation=f+'-account';
   b.entities[archive]=h.entity('archive',local.name+' account of '+r.name,'A later interpretation of an earlier historical tradition.',links.map(k=>h.link('entity',k)));
   b.facts[f]=h.fact(archive,subject.name+' preserves '+(x.kind==='fact'?'an established account':x.kind==='belief'?'a local belief':'an unverified report')+'. '+x.account);
   b.facts[interpretation]={entityId:archive,kind:x.kind,discovery:'narrative',text:x.account};
   b.targets[archive+'-read']={location:x.location,progress:0,context:{publicNotice:true,description:'Read the local historical interpretation.',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:[f,...(x.kind==='fact'?[interpretation]:[]),...(x.sourceKnown?[notice]:[])]}};
  }
  return b;
 });
}
export function localHistoricalFacts(s,location){
 const r=s.worldScopes?.[location]?.kind==='region'?location:regionAt(s,location),world=s.worldScopes?.[r]?.parent??(s.worldScopes?.[location]?.kind==='world'?location:'elyndra-world'),local='fact-era-history-'+r,parent='fact-era-history-'+world;
 const ids=s.world.facts[local]?[local,parent]:[parent];
 return [...new Set(ids.flatMap(id=>[id,id+'-conditions',id+'-culture']))].filter(k=>s.world?.facts[k]?.kind==='fact');
}

// Historical specialists are new people, not upgrades to live characters.
// One represented survivor remains possible in a diminished era; the wider
// population is abstract. No era imposes a ceiling on individual attainment.
export function eraMasterBatches(s,seed,era,h){
 if(!era)return [];
 const rng={rng:Math.imul(seed^0x17cf58a9,0x9e3779b1)>>>0},d=n=>drawPopulation(rng,n),{batch,person,career}=h;
 const paths=['martial','arcane','soul','runic'],cohorts=[];
 // The existing specialist occupations are anchor points, not a cap on
 // GM-authored masters. Each local region supplies its own conditions.
 if(!Object.keys(era.localEras??{}).length){
  const count=era.masters==='abundant'?12+d(7):era.masters==='scarce'?1:0;
  for(let i=0;i<count;i++)cohorts.push({system:paths[(i+(seed>>>0)%paths.length)%paths.length],conditions:era,rng});
 }else{
  const locations=[...new Set(paths.map(system=>s.actors['seeded-native-'+system]?.location).filter(Boolean))].sort();
  for(const loc of locations){
   const conditions=eraAt(s,seed,era,loc),localPaths=paths.filter(system=>s.actors['seeded-native-'+system]?.location===loc);
   let salt=seed^0x17cf58a9;for(const c of loc)salt=Math.imul(salt^c.charCodeAt(0),16777619);
   const localRng={rng:salt>>>0},count=conditions.masters==='abundant'?localPaths.length*3+drawPopulation(localRng,localPaths.length+1):conditions.masters==='scarce'?1:0;
   for(let i=0;i<count;i++)cohorts.push({system:localPaths[i%localPaths.length],conditions,rng:localRng});
  }
 }
 const out=[];
 for(const [i,cohort] of cohorts.entries()){
  const {system,conditions,rng}=cohort,d=n=>drawPopulation(rng,n),source='seeded-native-'+system,peer=s.actors[source],target=s.targets[source+'-livelihood'];
  if(!peer||!target?.profession)throw Error('missing historical specialist context');
  const b=batch(),id='era-master-'+(i+1),loc=peer.location,job=target.profession,org=job.employer,law='foundation-'+system,name=populationName(rng),race=d(2)?'elf':'human',age=race==='elf'?65+d(116):28+d(49),profile=eraTalent(rng,conditions);
  const focus={martial:'physical-architecture',arcane:'comprehension',soul:'spiritual-perception',runic:'glyph-comprehension'}[system];
  const native=system==='martial'?{realm:18+d(3),vital:100}:system==='arcane'?{circle:4+d(2),learnedSpells:['academy-luminous-lance','academy-flame-lance','academy-focused-lance','academy-extended-lance','academy-shaped-lance','academy-stable-lance']}:system==='soul'?{stage:8,su:20,essence:12}:{order:5,learnedPatterns:['continental-warm-pattern-1'],learnedGlyphs:['structure-bind','light-illuminate']};
  const attainment=system==='martial'?'advanced Martial cultivation through the intent and embodiment disciplines':system==='arcane'?'an established Circle '+native.circle+' Arcane repertoire':system==='soul'?'personal Soul Refinement':'an established Fifth Order Runic practice';
  const story=name+' developed '+attainment+' through earlier independent practice and now works with the local guild. '+(conditions.masters==='scarce'?'Their practice preserves teachings from more favourable conditions before the present scarcity.':'The current concentration of practitioners offers peers, instruction and serious competition.');
  const bio=person(b,{id,name,location:loc,age,race,story,traits:Array.from({length:5},()=>30+d(61)),job:career(job.profession,[job.requiresSkills[0]],12+d(14),14+d(16)),org,goal:source+'-livelihood',share:[...peer.knowledge.filter(k=>s.world.facts[k]?.entityId===org)]});
  b.backgrounds[id].memberships={[org]:{fact:bio,role:'member',standing:2}};
  b[system+'Enroll']={[id]:system==='runic'?{law,talent:profile,focus}:{law,talent:{group:system,disciplines:[system],profile},focus}};
  b.historicalAttainment={[id]:{fact:bio,native:{[system]:native}}};
  out.push(b);
 }
 return out;
}
