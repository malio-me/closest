// WGEN-01: generation into existing native, history, population and faith owners.
// Established personal attainment is authored from biography; contracts,
// permissions and divine favour still require their independent owners.
import {drawPopulation,populationName} from './population.mjs';
import {eraTalent,eraCulture,eraAt} from './historical-eras.mjs';
import {racialAdultYears} from './species.mjs';
import {attachDivineTradition} from './starting-world-divine.mjs';
import {nativePool} from './world-inheritance.mjs';
const races=[['human'],['elf'],['dwarf','highland-dwarf'],['beastfolk','river-beastfolk'],['halfling','marsh-halfling'],['orc'],['goblin'],['dragonkin','ridge-dragonkin']];
const paths=[
 ['martial','field-service','patrol','physical-architecture'],
 ['soul','scholarship','research','spiritual-perception'],
 ['arcane','scholarship','research','comprehension'],
 ['runic','workshop-service','inspection','glyph-comprehension'],
 ['dimensional','surveying','survey','perception'],
 ['transmutation','civil-service','relief','regulation'],
 ['covenant','archive-service','interpretation','communication']
];
export function seededPopulationBatches(s,seed,h,era){
 const rng={rng:(seed^0x734f210b)>>>0},draw=n=>drawPopulation(rng,n),pool=races.map(x=>[...x]),{batch,entity,link,fact,person,career,institution,leaderRoles,relation,work}=h;
 const towns=Object.keys(s.worldScopes).filter(k=>k.startsWith('seeded-frontier-')).sort().map(k=>k+'-town');
 const out=[],year=365*86400,realm='divine-heavens';
 const aptitude=loc=>eraTalent(rng,eraAt(s,seed,era,loc));
 const traits=()=>Array.from({length:5},()=>25+draw(51));
 const origin=()=>pool.splice(draw(pool.length),1)[0];
 const nativeGoal=(b,a,system,targetId,priority,repeat=false)=>b.actors[a].agency.goals.push({id:targetId,intent:'cultivate-'+system,targetId,motive:'growth',priority,repeat,done:false,...(repeat?{cooldown:3600}:{})});
 // Copy the existing, validated native action payload only; no existing
 // site's affiliation, target progress, stock depletion or actor access.
 function native(b,a,system,loc,suffix,kind,extra={},priority=80,repeat=false){
  const id=a+'-'+suffix,law='foundation-'+system;
  b.targets[id]={location:loc,progress:0,[system]:{law,kind,seconds:300,dc:8,...extra}};
  nativeGoal(b,a,system,id,priority,repeat);return id;
 }
 function fromExisting(b,a,system,loc,suffix,kind,match=()=>true,priority=80,repeat=false){
  const t=Object.values(s.targets).find(t=>t[system]?.law==='foundation-'+system&&t[system].kind===kind&&match(t[system]));
  if(!t)throw Error('missing native generation template '+system+' '+kind);
  const id=a+'-'+suffix;b.targets[id]={location:loc,progress:0,[system]:structuredClone(t[system])};nativeGoal(b,a,system,id,priority,repeat);return id;
 }
 function history(b,a,loc,bio,job,age){
  // Independent local context stream leaves earlier region, racial and
  // inheritance generation intact. No profession dictates gender or motive.
  let hash=seed^0xb745ca21;for(const c of a)hash=Math.imul(hash^c.charCodeAt(0),16777619);
  const localRng={rng:hash>>>0},d=n=>drawPopulation(localRng,n),actor=b.actors[a],name=actor.living.name,region=loc.slice(0,-5),local=s.world.entities[region].summary,place=s.world.entities[loc].name;
  const issue=local.includes('river marsh')?'seasonal flooding and ferry traffic':local.includes('upland woodland')?'competing commons and harvest claims':local.includes('windswept plateau')?'exposed trade routes and winter provision':'storms and harbour supplies';
  const origins=['grew up in '+place+' among households affected by '+issue,'settled in '+place+' after moving from another community for work','came to '+place+' through an earlier local apprenticeship','returned to '+place+' after working elsewhere'];
  const paths=['learned through a local mentor','began with ordinary paid assignments','learned alongside household duties','sought instruction to improve independent prospects'];
  const motives=[
   ['duty','wants to make a dependable living and fulfil local obligations'],
   ['growth','seeks greater professional independence and technical skill'],
   ['aid','hopes to help households dealing with '+issue],
   ['social','values working with others and becoming trusted locally']
  ];
  const origin=d(origins.length),path=d(paths.length),[motive,ambition]=motives[d(motives.length)],g=d(100);
  const localEra=eraAt(s,seed,era,loc),culture=eraCulture(localEra),influenced=localEra&&(localEra.culture!=='concord'||localEra.customCulture)&&d(4)!==0;
  const preferred=influenced?culture.motives[d(culture.motives.length)]:motive;
  if(influenced){
   const pressure=culture.pressures[d(culture.pressures.length)];
   b.facts[bio].text+=' Their upbringing was affected by '+pressure+'. Their own response is shaped by personal priorities rather than a universal cultural obligation.';
  }
  actor.living.gender=g<49?'woman':g<98?'man':'nonbinary';
  const f='fact-'+a+'-arrival',begin='fact-'+a+'-apprenticeship',adult=racialAdultYears(actor.living,s),elapsed=age-adult;
  const start=adult+d(Math.max(1,elapsed-2)),settled=origin===0?0:origin===2?start:adult+d(Math.max(1,elapsed));
  b.facts[f]=fact('person-'+a,name+' '+origins[origin]+'.');
  b.facts[begin]=fact('person-'+a,name+' '+paths[path]+' in '+job.replaceAll('-',' ')+'.');
  b.facts[bio].text+=' '+name+' '+ambition+'.';
  b.entities['person-'+a].summary=b.facts[bio].text;
  actor.knowledge.push(f,begin);actor.agency.shareable.push(f,begin);
  b.backgrounds[a].events=[{fact:begin,ageSeconds:start*year},{fact:f,ageSeconds:settled*year},{fact:bio,ageSeconds:age*year}].sort((x,y)=>x.ageSeconds-y.ageSeconds);
  b.backgrounds[a].careers[job].fact=begin;
  return {motive:preferred,priority:65+d(26)};
 }
 for(const [i,[system,job,skill,focus]] of paths.entries()){
  const loc=towns[i%towns.length],id='seeded-native-'+system,[race,subtype]=origin(),name=populationName(rng),age=racialAdultYears({race})+6+draw(24),b=batch(),profile=aptitude(loc),guild=loc.slice(0,-5)+'-guild',guildFact='fact-'+guild;
  const bio=person(b,{id,name,location:loc,age,race,subtype,story:name+' is an independent '+job+' worker pursuing '+system+' training outside hereditary political office.',traits:traits(),job:career(job,[skill],2+draw(8),2+draw(7)),share:[guildFact,'fact-'+loc.slice(0,-5)]});
  const motivation=history(b,id,loc,bio,job,age);
  const assignment=id+'-livelihood';work(b,assignment,loc,guild,job,skill,['member']);
  b.actors[id].agency.goals.push({id:'earn-livelihood',intent:'work',targetId:assignment,motive:motivation.motive,priority:motivation.priority,repeat:true,done:false,cooldown:86400});
  // Existing historical membership owner grants only a permissionless role.
  b.backgrounds[id].memberships={[guild]:{fact:bio,role:'member',standing:1}};
  const law='foundation-'+system;
  b[system+'Enroll']={[id]:system==='runic'?{law,talent:profile,focus}:{law,talent:{group:system,disciplines:[system],profile},focus}};
  b.inheritanceGenerate={[id]:[nativePool(system)]};
  // Experienced local specialists retain their own pre-play capabilities.
  // Earlier-stage peers are still learners. No live permissions or external
  // spatial/biological constructs follow from this personal attainment.
  if(system==='dimensional'||system==='transmutation'){
   const key='fact-'+id+'-native-history',actor=b.actors[id],years=age-racialAdultYears(actor.living,s);
   const native=system==='dimensional'?{attainment:2,sru:0}:{stage:years>=15?3:2,gcu:0,metabolic:0};
   const experience=system==='dimensional'?'developed spatial orientation during earlier survey work, learning to sense and orient their own lattice':native.stage===3?'developed cellular control through earlier personal Genesis practice':'established personal Genesis attunement through earlier biological practice';
   b.facts[key]=fact('person-'+id,name+' '+experience+'. They continue to develop their own capabilities; no authority over other people follows from this history.');
   actor.knowledge.push(key);actor.agency.shareable.push(key);
   b.backgrounds[id].events.push({fact:key,ageSeconds:(age-2)*year});b.backgrounds[id].events.sort((a,b)=>a.ageSeconds-b.ageSeconds);
   b.historicalAttainment={[id]:{fact:key,native:{[system]:native}}};
  }
  if(system==='martial'){
   fromExisting(b,id,system,loc,'assess','assess',()=>true,99);
   for(const [j,subject] of ['flesh','tendon','bone','marrow','organ'].entries()){
    fromExisting(b,id,system,loc,'condition-'+subject,'condition',p=>p.subject===subject,90-j*2,true);
    fromExisting(b,id,system,loc,'prove-'+subject,'prove',p=>p.subject===subject,91-j*2);
   }
   fromExisting(b,id,system,loc,'awaken','awaken-vital',()=>true,98);
  }else if(system==='soul'){
   for(const [j,[kind,suffix,repeat]] of [['assess','assess',false],['awaken','awaken',false],['meditate','meditate',true],['study-perception','perception',true],['perceive','perceive',false],['fortify','fortify',false]].entries())fromExisting(b,id,system,loc,suffix,kind,()=>true,99-j*2,repeat);
  }else if(system==='arcane'){
   for(const [j,[kind,extra,repeat]] of [['ignite',{},false],['study-principle',{subject:'light',effort:1},true],['study-principle',{subject:'lance',effort:1},true],['weave-spell',{subject:'academy-luminous-lance'},false],['practice-spell',{subject:'academy-luminous-lance',effort:1},true],['prove-spell',{subject:'academy-luminous-lance'},false],['circulate',{effort:3},true]].entries())native(b,id,system,loc,'step-'+j,kind,extra,99-j*2,repeat);
  }else if(system==='runic'){
   for(const [j,subject] of ['structure-bind','light-illuminate'].entries())native(b,id,system,loc,'glyph-'+j,'study-glyph',{subject},99-j,true);
  }else if(system==='dimensional'){
   for(const [j,[kind,extra,repeat]] of [['assess',{},false],['awaken',{},false],['recover',{effort:6},true],['stabilize',{effort:6},true]].entries())native(b,id,system,loc,'step-'+j,kind,extra,99-j*2,repeat);
  }else if(system==='transmutation'){
   const market='market-'+id,item='genesis-nutrient-fruit',buy=id+'-buy-food';
   b.entities[market]=entity('market','Local Genesis supply','A finite stock of existing compatible nutrient material.',[link('entity',loc)]);
   b.accounts.push(market);b.stocks[market]={[item]:20+draw(21)};
   b.targets[buy]={location:loc,progress:0,goods:{kind:'buy',item,vendor:market,quantity:4,price:2,cost:0,seconds:60,dc:0,uses:10}};
   b.actors[id].agency.goals.push({id:'buy-nutrients',intent:'buy',targetId:buy,motive:'growth',priority:76,repeat:true,done:false,cooldown:86400});
   for(const [j,[kind,extra,repeat]] of [['assess',{},false],['nourish',{amount:4},true],['generate-charge',{amount:2},true],['regulate',{amount:2},true],['open-position',{subject:'cellular-axis'},false]].entries())native(b,id,system,loc,'step-'+j,kind,extra,99-j*2,repeat);
   const t=structuredClone(s.targets['genesis-perceive']);t.location=loc;t.context.actorId=id;b.targets[id+'-perceive']=t;
   b.actors[id].agency.goals.push({id:'perceive',intent:'attempt',targetId:id+'-perceive',motive:'growth',priority:98,repeat:false,done:false});
  }else if(system==='covenant'){
   const spirit='seeded-local-spirit',spiritEntity='spirit-'+spirit,info='fact-'+spirit,song='fact-'+spirit+'-memory',name=populationName(rng)+' of the Crossing';
   person(b,{id:spirit,name,location:loc,age:48,story:name+' is a manifested local spirit with its own wishes and recollections.',traits:traits()});
   b.entities[spiritEntity]=entity('spirit',name,'An independent spirit presence.',[link('actor',spirit),link('entity',loc)]);
   b.facts[info]=fact(spiritEntity,'An independent local presence. Awareness does not grant consent.');
   b.facts[song]=fact(spiritEntity,'A remembered encounter at the local crossing.');
   b.actors[spirit].knowledge.push(info,song);b.actors[spirit].agency.shareable.push(song);
   b.spirits={[spirit]:{fact:info,axis:1,nature:'rootwater'}};
   b.covenantEnroll[spirit]={law,talent:{group:'spiritual',disciplines:['covenant'],profile:aptitude(loc)},focus:'communication'};
   native(b,id,system,loc,'perceive','perceive-spirit',{subject:spirit},99);
   native(b,spirit,system,loc,'perceive','perceive-spirit',{subject:spirit},99);
   native(b,spirit,system,loc,'offer','offer-communion',{subject:id,fact:song},98,true);
   native(b,id,system,loc,'receive','receive-communion',{subject:spirit},98);
   native(b,id,system,loc,'study','study',{subject:'communication',effort:6},90,true);
   native(b,id,system,loc,'resonate','resonate',{amount:2},89,true);
   native(b,id,system,loc,'regulate','regulate',{amount:2},88,true);
  }
  out.push(b);
 }
 // New traditional divine inhabitants are genuinely separate from mortal
 // ancestry. No historical ascension or family relationship is fabricated.
 // The existing divine tradition authoring owns both sides of the relation.
 const sacredTowns=Object.keys(era?.localEras??{}).length?towns.filter(loc=>eraAt(s,seed,era,loc)?.culture==='divine'):[];
 const expanded=era?.culture==='divine'||sacredTowns.length>0;
 for(let j=0;j<(expanded?3:1);j++){
 const loc=sacredTowns.length?sacredTowns[j%sacredTowns.length]:towns[draw(towns.length)],slug=j?'seeded-tradition-'+(j+1):'seeded-tradition',org='power-'+slug,god='deity-'+slug,leader=org+'-leader',worker=org+'-worker',b=batch(),[race,subtype]=j?races[draw(races.length)]:origin(),age=racialAdultYears({race})+6+draw(25),[name,aspect,concept,custodian]=[
  ['Elariseth','Safe crossings and returning travellers','crossings','Aven of the Threshold'],
  ['Veylora','Remembrance and careful stewardship','remembrance','Iren of the Quiet Archive'],
  ['Mareth','Hearths and winter provisions','provision','Saren of the Granary']
 ][expanded?j:draw(3)];
 b.entities[org]=entity('organisation',name+' Fellowship','An independent mortal tradition whose members decide whether to recognise patronage.',[link('entity',loc)]);
 b.facts['fact-'+org]=fact(org,'A voluntary tradition associated with '+aspect+'. Its proposed patronage grants no automatic blessings.');
 const headName=populationName(rng),workerName=populationName(rng),bio=person(b,{id:leader,name:headName,location:loc,age:38+draw(10),story:headName+' maintains the fellowship and evaluates proposed divine ties.',traits:traits(),job:career('ritual-service',['ritual'],7,8),org,share:['fact-'+org]});
 const workerBio=person(b,{id:worker,name:workerName,location:loc,age,race,subtype,story:workerName+' studies sacred rites and independently chooses whether to profess faith.',traits:traits(),job:career('ritual-service',['ritual'],2,3),org,share:['fact-'+org]});
 const motivation=history(b,worker,loc,workerBio,'ritual-service',age);
 const assignment=worker+'-livelihood';work(b,assignment,loc,org,'ritual-service','ritual',['member']);
 b.actors[worker].agency.goals.push({id:'earn-livelihood',intent:'work',targetId:assignment,motive:motivation.motive,priority:motivation.priority,repeat:true,done:false,cooldown:86400});
 b.accounts.push(org);b.stocks[org]={};b.organisations[org]=institution(leaderRoles('Fellowship steward','Attendant'),[[leader,'leader'],[worker,'member']]);b.organisations[org].open=true;b.organisations[org].entryFact='fact-'+org;
 attachDivineTradition(b,[slug,'unused'],h,{location:loc,tradition:[name,aspect,concept,custodian,aptitude(loc)],focus:'legacy',mysticProfile:aptitude(loc)});
 b.inheritanceGenerate={[worker]:[nativePool('mysticism')],[god]:[nativePool('godhood')]};
 // Separate public actions fit the existing atomic registration limit;
 // no NPC goals reference these optional player-facing targets yet.
 const publicTargets={
  [slug+'-notice']:{location:loc,progress:0,context:{publicNotice:true,description:'Read the fellowship charter',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:['fact-'+org]}},
  [slug+'-join']:{location:loc,progress:0,organisation:{id:org,kind:'join',seconds:120,cost:0,uses:30}}
 };
 for(const id of ['read-'+god,'read-sacred-site-'+slug,slug+'-assess-sacred',slug+'-prepare-rite',slug+'-petition-benediction',slug+'-benediction']){
  publicTargets[id]=b.targets[id];delete b.targets[id];
 }
 out.push(b,{targets:publicTargets});
 }
 return out;
}
