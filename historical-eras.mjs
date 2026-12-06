// WG-02: fresh-world historical authorship. Existing native, calendar,
// goods and civilian owners receive ordinary definitions, not global buffs.
import {drawPopulation,drawPopulationPotential,populationName} from './population.mjs';
import {regionAt} from './world-scope.mjs';
const own=(o,k)=>Object.hasOwn(o,k);
const levels=['scarce','ordinary','abundant'];
const defaults={aether:'ordinary',spiritual:'ordinary',technical:'ordinary',provisions:'ordinary',talent:'ordinary',masters:'ordinary'};
const profiles={
 concord:{name:'Concord Era',year:742,...defaults},
 cultivation:{name:'Golden Age of Cultivation',year:316,...defaults,aether:'abundant',spiritual:'abundant',provisions:'abundant',masters:'abundant'},
 withering:{name:'Age of Withering',year:187,...defaults,aether:'scarce',spiritual:'scarce',provisions:'scarce',masters:'scarce'},
 enlightenment:{name:'Age of Enlightenment',year:224,...defaults,technical:'abundant',provisions:'abundant'},
 geniuses:{name:'Age of Geniuses',year:93,...defaults,talent:'abundant'}
};
export function chooseHistoricalEra(seed,choice){
 if(choice===undefined)return null; // legacy fixtures retain exact foundations
 if(choice==='random'){const rng={rng:Math.imul(seed^0xc1785739,0x9e3779b1)>>>0};choice=Object.keys(profiles)[drawPopulation(rng,Object.keys(profiles).length)];}
 if(typeof choice==='string'){if(!own(profiles,choice))throw Error('unknown historical era');return {...profiles[choice]};}
 if(!choice||typeof choice!=='object'||Array.isArray(choice)||Object.keys(choice).some(k=>!['name','year',...Object.keys(defaults)].includes(k))||typeof choice.name!=='string'||!choice.name.trim()||choice.name.length>100||!Number.isSafeInteger(choice.year)||choice.year<1||choice.year>1000000000)throw Error('invalid authored historical era');
 const out={...defaults,...choice};
 if(Object.keys(defaults).some(k=>!levels.includes(out[k])))throw Error('invalid historical conditions');
 return out;
}
export function eraTalent(rng,era){
 if(!era||era.talent==='ordinary')return drawPopulationPotential(rng);
 // Provisional grouped potential distribution, not a rank or entitlement.
 const weights=era.talent==='abundant'?[280,210,170,140,100,65,30,5]:[530,250,120,60,25,12,2,1];
 let n=drawPopulation(rng,1000);
 for(const [i,w] of weights.entries()){if(n<w)return ['F','E','D','C','B','A','S','SS'][i];n-=w;}
 throw Error('invalid historical talent distribution');
}
const scale=(n,level,hi=2,lo=.5)=>Math.max(1,Math.round(n*(level==='abundant'?hi:level==='scarce'?lo:1)));
const duration=(n,level)=>scale(n,level,.5,2);
// Only alter newly authored definitions before registration. No changes to
// live actors, native thresholds, evidence, combat, finite use accounting or
// personal reserve capacity. Named institutions and actual resources remain.
export function applyEraDefinitions(batch,era,{inheritedCurriculum=false}={}){
 if(!era)return batch;
 for(const t of Object.values(batch.targets??{})){
  const a=t.arcane;if(!inheritedCurriculum&&a&&['study-principle','circulate'].includes(a.kind))a.seconds=duration(a.seconds,era.aether);
  const soul=t.soul;if(!inheritedCurriculum&&soul&&['study-perception','study-resonance','study-refinement','meditate'].includes(soul.kind))soul.seconds=duration(soul.seconds,era.spiritual);
  const r=t.runic;if(!inheritedCurriculum&&r&&r.kind==='study-glyph')r.seconds=duration(r.seconds,era.technical);
  const p=t.profession;if(p?.kind==='apprentice'&&p.profession==='scholarship')p.seconds=duration(p.seconds,era.technical);
 }
 for(const [owner,stock] of Object.entries(batch.stocks??{})){
  if(!batch.entities?.[owner]||batch.actors?.[owner])continue;
  if(stock['genesis-nutrient-fruit'])stock['genesis-nutrient-fruit']=scale(stock['genesis-nutrient-fruit'],era.provisions);
  if(stock['highmere-grain'])stock['highmere-grain']=scale(stock['highmere-grain'],era.provisions);
 }
 for(const [id,c] of Object.entries(batch.civilianSettlements??{})){
  c.productivity=scale(c.productivity,era.technical,1.5,.75);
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
export function historicalWorldBatch(s,seed,main){
 const b={entities:{},facts:{},calendars:{}};
 if(!main)return b;
 const rng={rng:(seed^0x64fe2781)>>>0},calendar=s.calendars.common;
 for(const [world,w] of Object.entries(s.worldScopes).filter(([,w])=>w.kind==='world').sort(([a],[b])=>a.localeCompare(b))){
  const era=world==='elyndra-world'?main:chooseHistoricalEra(drawPopulation(rng,65536),'random');
  const [age,tradition]=ancient[drawPopulation(rng,ancient.length)],id='era-history-'+world,name=s.world.entities[world].name;
  b.entities[id]={kind:'archive',name:name+' Historical Annals',summary:'Local chronological traditions and the presently recognised period.',links:[{kind:'entity',id:world}]};
  b.facts['fact-'+id]={entityId:id,kind:'fact',discovery:'narrative',text:name+' uses the '+era.name+' calendar; its opening year is '+era.year+'. Earlier local traditions refer to the '+age+'. Their earliest chronology is disputed.'};
  b.facts['fact-'+id+'-tradition']={entityId:id,kind:'belief',discovery:'narrative',text:tradition};
  if(world==='elyndra-world')b.facts['fact-'+id+'-conditions']={entityId:id,kind:'fact',discovery:'narrative',text:'Current regional conditions: Arcane study and circulation '+era.aether+'; spiritual study and recovery '+era.spiritual+'; technical instruction '+era.technical+'; provisions '+era.provisions+'. These describe local material conditions and teaching, not universal native laws or guaranteed attainment.'};
  else b.calendars[id]={...structuredClone(calendar),name:name+' calendar',era:era.name,year:era.year};
 }
 return b;
}
export function localHistoricalFacts(s,location){
 const r=regionAt(s,location),world=s.worldScopes?.[r]?.parent??'elyndra-world',id='fact-era-history-'+world;
 return [id,id+'-conditions'].filter(k=>s.world?.facts[k]?.kind==='fact');
}

// Historical specialists are new people, not upgrades to live characters.
// One represented survivor remains possible in a diminished era; the wider
// population is abstract. No era imposes a ceiling on individual attainment.
export function eraMasterBatches(s,seed,era,h){
 if(!era||era.masters==='ordinary')return [];
 const rng={rng:Math.imul(seed^0x17cf58a9,0x9e3779b1)>>>0},d=n=>drawPopulation(rng,n),{batch,person,career}=h;
 const paths=['martial','arcane','soul','runic'],count=era.masters==='abundant'?4+d(3):1;
 const out=[];
 for(let i=0;i<count;i++){
  const system=paths[(i+(seed>>>0)%paths.length)%paths.length],source='seeded-native-'+system,peer=s.actors[source],target=s.targets[source+'-livelihood'];
  if(!peer||!target?.profession)throw Error('missing historical specialist context');
  const b=batch(),id='era-master-'+(i+1),loc=peer.location,job=target.profession,org=job.employer,law='foundation-'+system,name=populationName(rng),race=d(2)?'elf':'human',age=race==='elf'?65+d(116):28+d(49),profile=eraTalent(rng,era);
  const focus={martial:'physical-architecture',arcane:'comprehension',soul:'spiritual-perception',runic:'glyph-comprehension'}[system];
  const native=system==='martial'?{realm:18+d(3),vital:100}:system==='arcane'?{circle:4+d(2),learnedSpells:['academy-luminous-lance','academy-flame-lance','academy-focused-lance','academy-extended-lance','academy-shaped-lance','academy-stable-lance']}:system==='soul'?{stage:8,su:20,essence:12}:{order:5,learnedPatterns:['continental-warm-pattern-1'],learnedGlyphs:['structure-bind','light-illuminate']};
  const attainment=system==='martial'?'advanced Martial cultivation through the intent and embodiment disciplines':system==='arcane'?'an established Circle '+native.circle+' Arcane repertoire':system==='soul'?'personal Soul Refinement':'an established Fifth Order Runic practice';
  const story=name+' developed '+attainment+' through earlier independent practice and now works with the local guild. '+(era.masters==='scarce'?'Their practice preserves teachings from more favourable conditions before the present scarcity.':'The current concentration of practitioners offers peers, instruction and serious competition.');
  const bio=person(b,{id,name,location:loc,age,race,story,traits:Array.from({length:5},()=>30+d(61)),job:career(job.profession,[job.requiresSkills[0]],12+d(14),14+d(16)),org,goal:source+'-livelihood',share:[...peer.knowledge.filter(k=>s.world.facts[k]?.entityId===org)]});
  b.backgrounds[id].memberships={[org]:{fact:bio,role:'member',standing:2}};
  b[system+'Enroll']={[id]:system==='runic'?{law,talent:profile,focus}:{law,talent:{group:system,disciplines:[system],profile},focus}};
  b.historicalAttainment={[id]:{fact:bio,native:{[system]:native}}};
  out.push(b);
 }
 return out;
}
