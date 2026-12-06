import {regionalEra} from './historical-eras.mjs';
// Regional educational institutions use the established academy, profession,
// cultivation, mentorship and sponsorship owners. No attained spell, rank,
// qualification or consent is supplied by enrollment.
import {drawPopulation,populationName,drawPopulationPotential} from './population.mjs';
import {nativePool} from './world-inheritance.mjs';
import {YEAR} from './starting-world-data.mjs';
const profiles={
 'river marsh':{title:'Crossing School',profession:'commerce',skill:'accounting',systems:['arcane','runic'],purpose:'waterway infrastructure and household commerce'},
 'upland woodland':{title:'Grove School',profession:'civil-service',skill:'relief',systems:['soul','arcane'],purpose:'woodland stewardship and community relief'},
 'windswept plateau':{title:'Pass School',profession:'field-service',skill:'patrol',systems:['martial','soul'],purpose:'caravan safety and physical preparedness'},
 'coastal heath':{title:'Navigation School',profession:'surveying',skill:'survey',systems:['runic','arcane'],purpose:'navigation, local surveys and safe landing facilities'}
};
// An established teacher has an actual personal history, distinct from
// enrollment or professional office. Keep the existing student and world
// draws unchanged by using a separate contextual seed for this biography.
function establishedTeacher(s,b,id,system,seed,age,fact){
 let hash=seed^0x3812bc49;for(const x of id)hash=Math.imul(hash^x.charCodeAt(0),16777619);
 const rng={rng:hash>>>0},d=n=>drawPopulation(rng,n),law='foundation-'+system,profile=drawPopulationPotential(rng),focus={arcane:'comprehension',runic:'glyph-comprehension',martial:'physical-architecture',soul:'spiritual-perception'}[system];
 let native,description;
 if(system==='arcane'){
  const spells=['academy-luminous-lance',...(d(2)?['academy-flame-lance']:[])];
  native={circle:1,learnedSpells:spells};description='established a First Circle practice and learned '+spells.map(k=>s.arcaneSpells[k].name).join(' and ');
 }else if(system==='runic'){
  const order=2+d(2),patterns=['continental-warm-pattern-1'];
  native={order,learnedPatterns:patterns,learnedGlyphs:['structure-bind','light-illuminate'].filter(k=>s.runicLaws[law].glyphs[k]?.minimum<=order)};
  description='established personal inscription practice and learned the warming design and foundational glyphs';
 }else if(system==='martial'){
  native={realm:6+d(2),vital:10};description='completed bodily conditioning and awakened personal vital energy before taking up instruction';
 }else{
  native={stage:2+d(2),su:0,essence:0};description='developed personal soul perception through earlier spiritual practice';
 }
 const actor=b.actors[id],key='fact-'+id+'-native-history';
 b[system+'Enroll'][id]=system==='runic'?{law,talent:profile,focus}:{law,talent:{group:system,disciplines:[system],profile},focus};
 b.facts[key]=fact('person-'+id,actor.living.name+' '+description+'. This was established before the current story.');
 actor.knowledge.push(key);actor.agency.shareable.push(key);
 b.backgrounds[id].events.push({fact:key,ageSeconds:(age-3)*YEAR});b.backgrounds[id].events.sort((a,b)=>a.ageSeconds-b.ageSeconds);
 (b.historicalAttainment??={})[id]={fact:key,native:{[system]:native}};
}
export function seededSchools(s,seed,h,mainEra){
 const {batch,entity,link,fact,person,career,institution,leaderRoles,work,relation,route}=h;
 return Object.keys(s.worldScopes).filter(k=>k.startsWith('seeded-frontier-')).sort().map((id,index)=>{
  const era=regionalEra(s,seed,mainEra,id);
  const rng={rng:(seed^Math.imul(index+1,0x4b1d27eb)^0x17a832c9)>>>0},d=n=>drawPopulation(rng,n),pick=x=>x[d(x.length)],b=batch(),academy=id+'-school',town=id+'-town',village=id+'-satellite',local=s.world.entities[id].summary,profile=Object.entries(profiles).find(([k])=>local.includes(k))[1],{profession,skill,purpose}=profile,system=pick(profile.systems),law='foundation-'+system;
  const faculty=academy+'-faculty',student=academy+'-student',sponsor=id+'-satellite-authority',issuer=id+'-satellite-leader',info='fact-'+academy,history=info+'-history',name=s.world.entities[village].name+' '+profile.title;
  const open=era?.education==='abundant'?d(5)!==0:era?.education==='scarce'?d(5)===0:index===0||d(2)===0,baseTuition=open?1+d(2):3+d(4),baseCapacity=3+d(6),tuition=era?.education==='abundant'?Math.max(1,Math.floor(baseTuition/2)):era?.education==='scarce'?baseTuition*4:baseTuition,capacity=era?.education==='abundant'?baseCapacity*4:era?.education==='scarce'?Math.max(2,Math.ceil(baseCapacity/3)):baseCapacity,minimum=20+d(3)*5;
  const paths=open?[{kind:'open'}]:[{kind:'professional',profession,subject:skill,minimum},...(system==='arcane'?[{kind:'arcane',subject:'academy-luminous-lance'}]:system==='runic'?[{kind:'runic',law,subject:'structure-bind'}]:system==='martial'?[{kind:'martial',law,proofs:['flesh'],awake:false}]:[{kind:'soul',law,minimum:2}])];
  const facultyName=populationName(rng),studentName=populationName(rng),traits=()=>Array.from({length:5},()=>25+d(51)),age=19+d(9),facultyAge=37+d(17);
  const affiliation={id:academy,roles:['member'],standing:1};
  b.entities[academy]=entity('academy',name,'A regional school of '+purpose+' with a '+system+' training path.',[link('entity',village),link('entity',town),link('entity',sponsor),link('actor',faculty),link('actor',student)]);
  b.facts[info]=fact(academy,name+' offers instruction in '+skill+' and '+system+'. '+(open?'Open admission is available.':'Admission requires demonstrated professional mastery of '+minimum+' or the published native capability.')+' Capacity '+capacity+'; tuition '+tuition+' coins. Membership does not establish personal attainment.');
  b.facts[history]=fact(academy,'Local households founded the school to improve '+purpose+' following the difficulties recorded in the regional history. The faculty and '+s.world.entities[sponsor].name+' retain separate treasuries; education grants require independent offers and acceptance.');
  const fb=person(b,{id:faculty,name:facultyName,location:academy,age:facultyAge,story:facultyName+' teaches '+skill+' and evaluates local training opportunities.',traits:traits(),job:career(profession,[skill],12+d(8),14+d(7)),org:academy,goal:academy+'-faculty-duty',share:[info,history,'fact-'+id+'-shared-history']});
  const sb=person(b,{id:student,name:studentName,location:academy,age,story:studentName+' comes from the local community and seeks a career in '+purpose+' alongside '+system+' study.',traits:traits(),job:career(profession,[skill],2+d(5),2+d(5)),org:academy,goal:academy+'-work',share:[info,history,'fact-'+id+'-shared-history']});
  const gender=()=>{const n=d(100);return n<49?'woman':n<98?'man':'nonbinary';};
  b.actors[faculty].living.gender=gender();b.actors[student].living.gender=gender();relation(b,faculty,student,15+d(36),25+d(36));
  // Historical professional experience, including the relevant prior
  // entry competence of the already admitted student in selective schools.
  b.backgrounds[faculty].careers[profession].record.mastery={[skill]:40+d(21)};
  if(!open)b.backgrounds[student].careers[profession].record.mastery={[skill]:minimum};
  b.accounts.push(academy);b.stocks[academy]={};
  b.organisations[academy]=institution(leaderRoles('Faculty chair','Student'),[[faculty,'leader'],[student,'member']]);b.organisations[academy].open=true;b.organisations[academy].entryFact=info;
  // Published historical institutional audit, not a derived measurement
  // of current NPC cultivation. It has no authority over private aptitude.
  b.organisations[academy].academy={capacity,tuition,paths,audit:{faculty:42+d(25),training:40+d(25),resources:35+d(25),opportunities:45+d(25),studentSupport:50+d(31)}};
  b.targets[academy+'-road']=route(village,academy,600);b.targets[academy+'-return']=route(academy,village,600);
  for(const [suffix,location] of [['village',village],['school',academy]])b.targets[academy+'-notice-'+suffix]={location,progress:0,context:{publicNotice:true,description:'Read the local school charter and admissions notice.',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:[info,history]}};
  b.targets[academy+'-join']={location:academy,progress:0,organisation:{id:academy,kind:'join',seconds:300,cost:0,uses:50}};
  b.targets[academy+'-leave']={location:academy,progress:0,organisation:{id:academy,kind:'leave',seconds:300,cost:0,uses:50}};
  work(b,academy+'-faculty-duty',academy,academy,profession,skill,['leader']);
  work(b,academy+'-work',academy,academy,profession,skill,['member']);
  const lesson={kind:'apprentice',profession,minimumCP:0,cost:1,seconds:1800,dc:1,cp:1,uses:100,requiresSkills:[],requiresQualifications:[],skill,wage:0,fee:0,employer:academy,reputation:0,development:{skills:[skill],challenge:35}};
  b.targets[academy+'-preparation']={location:village,progress:0,profession:structuredClone(lesson)};
  b.targets[academy+'-lesson']={location:academy,progress:0,profession:{...structuredClone(lesson),fee:1,development:{skills:[skill],challenge:50}},affiliation};
  b.targets[academy+'-mentorship']={location:academy,progress:0,profession:{...structuredClone(lesson),development:{skills:[skill],challenge:65},mentor:{actor:faculty,fact:info,mastery:{[skill]:30}}},affiliation:{...affiliation,minimumStanding:3}};
  b.targets[academy+'-sponsored-lesson']={location:academy,progress:0,profession:{...structuredClone(lesson),development:{skills:[skill],challenge:60}},affiliation,sponsorshipAccess:{academy,sponsor}};
  b.targets['mana-rest-'+academy]={location:academy,progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}};
  const potential=drawPopulationPotential(rng);
  b[system+'Enroll']={[student]:system==='runic'?{law,talent:potential,focus:'glyph-comprehension'}:{law,talent:{group:system,disciplines:[system],profile:potential},focus:system==='martial'?'physical-architecture':system==='soul'?'spiritual-perception':'comprehension'}};
  b.inheritanceGenerate={[student]:[nativePool(system)]};
  const curriculum=system==='arcane'?[['ignite',{},false],['study-principle',{subject:'light',effort:1},true],['study-principle',{subject:'lance',effort:1},true],['weave-spell',{subject:'academy-luminous-lance'},false],['practice-spell',{subject:'academy-luminous-lance',effort:1},true],['prove-spell',{subject:'academy-luminous-lance'},false],['circulate',{effort:3},true]]:system==='runic'?[['study-glyph',{subject:'structure-bind'},true],['study-glyph',{subject:'light-illuminate'},true]]:system==='martial'?[['assess',{},false],['condition',{subject:'flesh'},true],['prove',{subject:'flesh'},false],['awaken-vital',{},false]]:[['assess',{},false],['awaken',{},false],['meditate',{},true],['study-perception',{},true],['perceive',{},false]];
  for(const [i,[kind,extra,repeat]] of curriculum.entries()){
   const targetId=academy+'-native-'+i;
   let action={law,kind,seconds:300,dc:8,...extra};
   if(['martial','soul'].includes(system)){
    const source=Object.values(s.targets).find(t=>t[system]?.law===law&&t[system].kind===kind&&Object.entries(extra).every(([k,v])=>t[system][k]===v));
    if(!source)throw Error('missing school native template '+system+' '+kind);action=structuredClone(source[system]);
   }
   b.targets[targetId]={location:academy,progress:0,[system]:action,affiliation};
   b.actors[student].agency.goals.push({id:'native-'+i,intent:'cultivate-'+system,targetId,motive:'growth',priority:70-i,repeat,done:false,...(repeat?{cooldown:3600}:{})});
  }
  // Finite grants from competing treasuries, offered and accepted by the
  // ordinary sponsorship planner. No pre-funded grants or automatic loyalty.
  b.academySponsorships={};
  for(const [key,source,donor,initial,award] of [['local',sponsor,issuer,8+d(5),10+d(5)],['faculty',academy,faculty,5+d(3),7+d(4)]]){
   const id=academy+'-grant-'+key,actions={},purpose=key==='local'?'Local authority education grant for '+profile.purpose:'Independent faculty scholarship';
   for(const kind of ['issue','accept','decline','retract','claim','withdraw']){
    const target=id+'-'+kind;actions[kind]=target;
    b.targets[target]={location:academy,progress:0,context:{actorId:['issue','retract'].includes(kind)?donor:student,description:kind+' '+purpose,dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:[]}};
   }
   b.academySponsorships[id]={sponsor:source,issuer:donor,student,academy,initial,award,minimumStanding:1,milestoneGain:3,opensAt:3600,offerUntil:30*86400,endsAt:90*86400,purpose,actions};
  }
  establishedTeacher(s,b,faculty,system,seed,facultyAge,fact);
  // Local students have actual optional work, study and mentorship rather
  // than automatic advancement. Historical access is discoverable, not global.
  return {batch:b,academy,faculty,student,issuer,sponsor,info,history,contacts:[issuer,id+'-steward',id+'-guildmaster']};
 });
}

// Independent cultivation communities offer a different route to learning,
// outside academy enrollment. Membership, professional instruction and
// native advancement remain distinct.
export function seededIndependentOrders(s,seed,h){
 const {batch,entity,link,fact,person,career,institution,leaderRoles,work,relation}=h;
 return Object.keys(s.worldScopes).filter(k=>k.startsWith('seeded-frontier-')).sort().map((id,index)=>{
  const r={rng:(seed^Math.imul(index+1,0x62a9d9ed)^0x5728c0af)>>>0},d=n=>drawPopulation(r,n),b=batch(),location=id+'-satellite',academy=id+'-school',org=id+'-sect',leader=org+'-keeper',student=org+'-disciple',info='fact-'+org,local=s.world.entities[id].summary,profile=Object.entries(profiles).find(([k])=>local.includes(k))[1];
  const schoolSystem=profile.systems.find(system=>s[system==='soul'?'souls':system]?.[academy+'-student']),system=profile.systems.find(k=>k!==schoolSystem)??profile.systems[0],law='foundation-'+system;
  const name=s.world.entities[location].name+' '+(system==='martial'?'Wayfarer Sect':system==='soul'?'Quiet Mind Sect':system==='runic'?'Inscription Sect':'Lantern Sect'),headName=populationName(r),studentName=populationName(r),traits=()=>Array.from({length:5},()=>25+d(51)),{profession,skill}=profile,affiliation={id:org,roles:['member'],standing:1};
  b.entities[org]=entity('sect',name,'An independent local cultivation community, distinct from the formal school.',[link('entity',location),link('entity',academy),link('entity',id+'-satellite-authority'),link('actor',leader),link('actor',student)]);
  b.facts[info]=fact(org,name+' welcomes ordinary disciples without academy tuition. It supports '+system+' practice and '+skill+' work through its own finite treasury. Membership is voluntary and grants no achieved native rank.');
  const leaderAge=34+d(22);
  person(b,{id:leader,name:headName,location,age:leaderAge,story:headName+' maintains the sect’s shared instruction and practical service opportunities.',traits:traits(),job:career(profession,[skill],12,14),org,goal:org+'-work',share:[info,'fact-'+id+'-shared-history','fact-'+academy]});
  person(b,{id:student,name:studentName,location,age:18+d(12),story:studentName+' chose independent training in '+system+' rather than formal school enrollment.',traits:traits(),job:career(profession,[skill],2,3),org,share:[info,'fact-'+academy]});
  const gender=()=>{const n=d(100);return n<49?'woman':n<98?'man':'nonbinary';};b.actors[leader].living.gender=gender();b.actors[student].living.gender=gender();
  b.backgrounds[leader].careers[profession].record.mastery={[skill]:30+d(11)};
  relation(b,leader,student,20+d(31),20+d(31));
  b.accounts.push(org);b.stocks[org]={};b.organisations[org]=institution(leaderRoles('Sect keeper','Disciple'),[[leader,'leader'],[student,'member']]);b.organisations[org].entryFact=info;b.organisations[org].open=true;
  work(b,org+'-work',location,org,profession,skill,['leader','member']);
  b.actors[student].agency.goals.push({id:'sect-livelihood',intent:'work',targetId:org+'-work',motive:'duty',priority:65,repeat:true,done:false,cooldown:86400});
  b.targets[org+'-notice']={location,progress:0,context:{publicNotice:true,description:'Read the independent sect charter.',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:[info]}};
  b.targets[org+'-join']={location,progress:0,organisation:{id:org,kind:'join',seconds:120,cost:0,uses:50}};
  b.targets[org+'-leave']={location,progress:0,organisation:{id:org,kind:'leave',seconds:120,cost:0,uses:50}};
  b.targets[org+'-lesson']={location,progress:0,profession:{kind:'apprentice',profession,minimumCP:0,cost:1,seconds:1800,dc:1,cp:1,uses:60,requiresSkills:[],requiresQualifications:[],skill,wage:0,fee:0,employer:org,reputation:0,development:{skills:[skill],challenge:45},mentor:{actor:leader,fact:info,mastery:{[skill]:30}}},affiliation};
  const potential=drawPopulationPotential(r);
  b[system+'Enroll']={[student]:system==='runic'?{law,talent:potential,focus:'glyph-comprehension'}:{law,talent:{group:system,disciplines:[system],profile:potential},focus:system==='martial'?'physical-architecture':system==='soul'?'spiritual-perception':'comprehension'}};
  b.inheritanceGenerate={[student]:[nativePool(system)]};
  // Use already authored ordinary native exercises, preserving all native
  // prerequisites, resource charges and demonstration requirements.
  const source='seeded-native-'+system;
  const candidates=s.actors[source].agency.goals.filter(g=>g.intent==='cultivate-'+system&&s.targets[g.targetId]?.[system]);
  for(const [i,g] of candidates.entries()){
   const targetId=org+'-native-'+i;
   b.targets[targetId]={location,progress:0,[system]:structuredClone(s.targets[g.targetId][system]),affiliation};
   b.actors[student].agency.goals.push({id:'native-'+i,intent:g.intent,targetId,motive:'growth',priority:g.priority,repeat:g.repeat,done:false,...(g.repeat?{cooldown:3600}:{})});
  }
  establishedTeacher(s,b,leader,system,seed,leaderAge,fact);
  return {batch:b,org,info,contacts:[id+'-satellite-leader',academy+'-faculty']};
 });
}
