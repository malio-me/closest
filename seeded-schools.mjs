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
export function seededSchools(s,seed,h){
 const {batch,entity,link,fact,person,career,institution,leaderRoles,work,relation,route}=h;
 return Object.keys(s.worldScopes).filter(k=>k.startsWith('seeded-frontier-')).sort().map((id,index)=>{
  const rng={rng:(seed^Math.imul(index+1,0x4b1d27eb)^0x17a832c9)>>>0},d=n=>drawPopulation(rng,n),pick=x=>x[d(x.length)],b=batch(),academy=id+'-school',town=id+'-town',village=id+'-satellite',local=s.world.entities[id].summary,profile=Object.entries(profiles).find(([k])=>local.includes(k))[1],{profession,skill,purpose}=profile,system=pick(profile.systems),law='foundation-'+system;
  const faculty=academy+'-faculty',student=academy+'-student',sponsor=id+'-satellite-authority',issuer=id+'-satellite-leader',info='fact-'+academy,history=info+'-history',name=s.world.entities[village].name+' '+profile.title;
  const open=index===0||d(2)===0,tuition=open?1+d(2):3+d(4),capacity=3+d(6),minimum=20+d(3)*5;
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
  // Historical professional experience only, including the relevant prior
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
  // Local students have actual optional work, study and mentorship rather
  // than automatic advancement. Historical access is discoverable, not global.
  return {batch:b,academy,faculty,student,issuer,sponsor,info,history,contacts:[issuer,id+'-steward',id+'-guildmaster']};
 });
}
