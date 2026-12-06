// WG-02: contextual genesis authoring through existing owners.
import {drawPopulation,populationName} from './population.mjs';
import {eraCulture,regionalEra} from './historical-eras.mjs';
const active=e=>e&&(e.culture!=='concord'||e.customCulture||e.technical!=='ordinary'||e.ecology!=='ordinary'||e.conflict!=='ordinary');
const fronts=s=>Object.keys(s.worldScopes).filter(k=>k.startsWith('seeded-frontier-')).sort();
export function frontierEra(b,era){
 if(!active(era))return b;
 for(const [id,habitat] of Object.entries(b.biospheres??{})){
  if(era.ecology==='abundant'){
   for(const key of Object.keys(habitat.populations)){
    const species=b.wildSpecies[key];
    habitat.populations[key]*=species.family==='plant'?8:key.endsWith('-predator')?5:8;
   }
   habitat.capacity=Math.max(habitat.capacity*8,Object.values(habitat.populations).reduce((a,n)=>a+n,0));
  }
  const council=id+'-council',entity=b.entities[council],org=b.organisations[council];
  if(!entity||!org)continue;
  const titles={war:['Garrison Provision Council','Defence convenor','Quarter clerk'],brutal:['Household Protection Assembly','Protection steward','Household delegate'],beasts:['Territorial Passage Council','Habitat convenor','Boundary recorder'],cultivation:['Lineage and Commons Assembly','Assembly steward','Lineage delegate'],enlightenment:['Works and Discovery Council','Works convenor','Technical delegate'],divine:['Council of Sacred Households','Civic custodian','Household delegate'],geniuses:['Merit and Commons Council','Assembly convenor','Assessment clerk'],heroes:['Expedition and Service Assembly','Service convenor','Expedition delegate']};
  if(titles[era.culture]){
   const [name,leader,member]=titles[era.culture];
   // Preserve locally established succession law; do not falsely label a
   // hereditary office as elective. Political powers remain real roles.
   entity.name=b.entities[id+'-town'].name+' '+name;
   const hereditary=Object.values(b.families??{}).some(f=>f.organisation===council);
   org.roles.leader.title=hereditary?'Hereditary '+leader:leader;
   org.roles.member.title=member;
   b.facts['fact-'+council].text+=' In the present age its public priorities concern '+eraCulture(era).value+'. The current office is '+org.roles.leader.title+'.';
  }
  if(era.conflict==='abundant')b.stocks[council]['highmere-grain']=Math.max(10,Math.ceil(habitat.capacity/5));
  if(era.ecology==='abundant'){
   b.facts['fact-'+id].text+=' Extensive herds and predator territories affect settlement access and the importance of local wildlife knowledge.';
  }
 }
 // Infrastructure and route conditions affect ordinary paid travel, not
 // movement speed in combat or an actor's permanent capabilities.
 for(const t of Object.values(b.targets??{}))if(t.travel){
  if(era.technical==='abundant')t.travel.seconds=Math.max(60,Math.ceil(t.travel.seconds/4));
  else if(era.conflict==='abundant')t.travel.seconds*=3;
 }
 return b;
}
export function eraCivicInstitutions(s,seed,mainEra,h){
 if(!mainEra)return [];
 const specs={
 cultivation:['Lineage Study Exchange','scholarship','instruction','Comparative instruction and access to local masters'],
 withering:['Archive of Preserved Methods','archive-service','interpretation','Preservation and controlled copying of inherited knowledge'],
 enlightenment:['Public Works Atelier','workshop-service','inspection','Inspection, innovation and maintenance of engineered infrastructure'],
 geniuses:['Independent Research Collegium','scholarship','research','Competition and cooperation on original methods'],
 war:['Supply and Evacuation Office','civil-service','relief','Displaced households, provisions and defence logistics'],
 beasts:['Habitat Survey Fellowship','surveying','survey','Creature territories, seasonal migrations and safe routes'],
 divine:['Sacred Records Assembly','ritual-service','ritual','Competing interpretations, household observances and patronage records'],
 heroes:['Expedition Registry','field-service','patrol','Exploration, public service and accounts of recognised feats'],
 brutal:['Mutual Protection House','civil-service','relief','Household protection arrangements, hardship and mutual aid']
 };
 const {batch,entity,link,fact,person,career,institution,leaderRoles,work}=h;
 return fronts(s).flatMap((region,i)=>{
  const era=regionalEra(s,seed,mainEra,region),spec=specs[era.culture];if(!spec)return [];
  const [title,profession,skill,purpose]=spec;
  const rng={rng:Math.imul(seed^Math.imul(i+1,0x74c192b1),0x9e3779b1)>>>0},d=n=>drawPopulation(rng,n),b=batch(),loc=region+'-town',id=region+'-era-institution',leader=id+'-leader',worker=id+'-worker',info='fact-'+id;
  b.entities[id]=entity('organisation',s.world.entities[loc].name+' '+title,purpose,[link('entity',loc)]);
  b.facts[info]=fact(id,purpose+'. Membership is voluntary; each officer and employee retains independent interests.');
  for(const [a,age,role] of [[leader,35+d(20),'leader'],[worker,20+d(10),'member']]){
   const name=populationName(rng),bio=person(b,{id:a,name,location:loc,age,story:name+' works on '+purpose.toLowerCase()+'. Earlier experiences included '+eraCulture(era).pressures[d(2)]+'.',traits:Array.from({length:5},()=>20+d(61)),job:career(profession,[skill],role==='leader'?10:3,role==='leader'?10:3),org:id,goal:id+'-work',share:[info]});
   b.backgrounds[a].memberships={[id]:{fact:bio,role,standing:1}};
   // Leadership is established by the institution record below, not
   // historical membership attachment to a second office.
   delete b.backgrounds[a].memberships;
   b.actors[a].agency.goals[0].motive=eraCulture(era).motives[d(eraCulture(era).motives.length)];
  }
  b.accounts.push(id);b.stocks[id]={};
  b.organisations[id]=institution(leaderRoles('Convener','Associate'),[[leader,'leader'],[worker,'member']]);
  b.organisations[id].open=true;b.organisations[id].entryFact=info;
  work(b,id+'-work',loc,id,profession,skill,['leader','member']);
  const pay=b.targets[id+'-work'].profession;
  pay.wage=era.technical==='abundant'?6:era.provisions==='scarce'?1:3;
  b.targets[id+'-join']={location:loc,progress:0,organisation:{id,kind:'join',seconds:120,cost:0,uses:100}};
  b.targets[id+'-notice']={location:loc,progress:0,context:{publicNotice:true,description:'Read the '+title+' charter and employment notice.',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:[info]}};
  return b;
 });
}
// Formations allocate actual anonymous residents; political rivalry,
// declaration, mobilization and supplies must be resolved by their owners.
export function eraConflictBatch(s,era,h,seed){
 if(!era)return null;
 const regions=fronts(s),local=id=>regionalEra(s,seed??0,era,id),pressure=id=>local(id).conflict==='abundant';
 // Choose a real same-world frontier pair with local conflict pressure.
 // A quiet neighbour can prepare a reserve without adopting its rival's culture.
 const stressed=regions.find(pressure);if(!stressed)return null;
 const other=regions.find(id=>id!==stressed&&s.worldScopes[id].parent===s.worldScopes[stressed].parent);
 if(!other)return null;const ids=[stressed,other];
 const {batch,fact}=h,b=batch(),campaign='era-frontier-conflict',orgs=ids.map(id=>id+'-council'),goals={},knowledge={};
 b.militaryCampaigns={[campaign]:{name:'Frontier Provision and Authority Dispute',sides:orgs}};
 b.militaryUnits={};b.militaryFronts={};
 for(const [i,id] of ids.entries()){
  const org=orgs[i],loc=id+'-town',commander=id+'-steward',unit=id+'-era-formation',settlement=id+'-civilian',info='fact-'+unit,front=id+'-era-front',count=Math.max(2,Math.floor(s.civilianSettlements[settlement].resident/4));
  b.facts[info]=fact(org,'The council has allocated '+count+' residents to its defence reserve amid a dispute over provisioning and territorial authority. Mobilisation and hostilities depend on independent decisions.');
  b.militaryUnits[unit]={org,commander,name:s.world.entities[loc].name+' Defence Formation',kind:'mixed',location:loc,capacity:count,training:local(id).culture==='war'?75:45,supplyItem:'highmere-grain',sourceSettlement:settlement};
  b.militaryFronts[front]={campaign,location:loc,terrain:'fortified',owner:org};
  const rivalry=unit+'-rivalry';
  b.targets[rivalry]={location:loc,progress:0,political:{org,kind:'declare-rivalry',other:orgs[1-i],seconds:300,cost:0,uses:1}};
  const order=(kind,fields={},seconds=300)=>({location:loc,progress:0,context:{actorId:commander,description:'Issue '+kind+' order for the local defence formation.',dc:1,cost:0,seconds,uses:1,requiresKnowledge:[info],successFacts:[]},warfare:{kind,campaign,...fields}});
  b.targets[unit+'-declare']=order('declare',{org});
  b.targets[unit+'-muster']=order('muster',{unit,count,coins:count});
  b.targets[unit+'-supply']=order('resupply',{unit,amount:Math.max(2,Math.ceil(count/5))});
  const goal=(suffix,intent,motive,priority)=>({id:unit+'-'+suffix,targetId:unit+'-'+suffix,intent,motive,priority,repeat:false,done:false});
  // A threatened neighbour prepares supplies and defenders, but does not
  // acquire an offensive agenda from another region's historical conditions.
  goals[commander]=[...(pressure(id)?[goal('rivalry','declare-rivalry','survival',98)]:[]),goal('muster','attempt','duty',97),goal('supply','attempt','duty',96),...(pressure(id)?[goal('declare','attempt','growth',90)]:[])];
  knowledge[commander]=[info];
  b.targets[unit+'-notice']={location:loc,progress:0,context:{publicNotice:true,description:'Read the local defence and provisioning notice.',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:[info]}};
 }
 return {batch:b,goals,knowledge,campaign};
}
