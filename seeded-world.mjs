// WGEN-01: seeded content authoring, not a second world or action owner.
// The fixed founding kingdoms and native laws remain intact. A private
// independent genesis RNG avoids changing character/native inheritance draws.
import {drawPopulation,populationName} from './population.mjs';
import {fieldProfile} from './wildlife-field-guide.mjs';
const archetypes=[
 {terrain:'river marsh',prefix:'Reed',settlement:'Crossing',culture:'ferry households and elected water stewards',issue:'seasonal flood damage',beast:'Fenrunner',family:'stag',part:'antlers',plant:'Silver reed',ability:'Mist pulse',channel:'magical',forms:['Mistcrest','Ironcrown'],hazards:[2,3,2,0,1]},
 {terrain:'upland woodland',prefix:'Briar',settlement:'Hollow',culture:'forest commons and herbalist circles',issue:'competing harvest claims',beast:'Barkhorn',family:'stag',part:'antlers',plant:'Amber fern',ability:'Bark resonance',channel:'magical',forms:['Rootward','Briarplate'],hazards:[3,2,2,1,1]},
 {terrain:'windswept plateau',prefix:'Wind',settlement:'Hold',culture:'caravan families and pass wardens',issue:'exposed caravan routes',beast:'Cliffstrider',family:'ibex',part:'horns',plant:'Cloudgrass',ability:'Gale horn',channel:'kinetic',forms:['Skybound','Stonehorn'],hazards:[3,4,1,1,2]},
 {terrain:'coastal heath',prefix:'Salt',settlement:'Quay',culture:'fishing cooperatives and tide-watch councils',issue:'storm damage to the landing',beast:'Dunestrider',family:'stag',part:'antlers',plant:'Salt clover',ability:'Brine wave',channel:'magical',forms:['Tideveil','Saltcrest'],hazards:[2,3,3,1,2]}
];
export function seededFrontierBatches(seed,origin,h,{detailedWildlife=false}={}){
 if(!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff)throw Error('invalid world seed');
 const rng={rng:(seed^0x91e10da5)>>>0},draw=n=>drawPopulation(rng,n),pool=[...archetypes];
 const {batch,entity,link,fact,person,career,institution,leaderRoles,work,relation,route}=h;
 const result=[],count=2+draw(2),network=draw(2)===0?'hub':'chain',root=origin+'-capital';
 for(let i=1;i<=count;i++){
  const a=pool.splice(draw(pool.length),1)[0],id='seeded-frontier-'+i,town=id+'-town',range=id+'-range',council=id+'-council',market='market-'+id,guide=id+'-steward',heir=id+'-apprentice',house=id+'-house',beast=id+'-beast';
  const name=a.prefix+['mere','watch','reach','fall','ward'][draw(5)],townName=name+' '+a.settlement,sp='species-'+id+'-beast',plant='species-'+id+'-plant',food=id+'-forage';
  const parent=network==='chain'&&i>1?'seeded-frontier-'+(i-1)+'-town':root;
  const roadTime=3600*(2+draw(7)),localTime=600*(1+draw(4)),animals=6+draw(12),plants=animals*3+draw(30),capacity=animals+plants+20+draw(25);
  const b=batch();b.worldScopes={};b.biospheres={};b.wildSpecies={};b.items={};
  b.entities[id]=entity('region',name,'A '+a.terrain+' frontier shaped by '+a.culture+'.',[link('entity','elyndra-world'),link('entity',town),link('entity',range)]);
  b.entities[town]=entity('settlement',townName,'A local settlement facing '+a.issue+'.',[link('entity',id),link('entity',council),link('entity',market)]);
  b.entities[range]=entity('wilderness',name+' grazing grounds','Native '+a.terrain+' with harvestable '+a.plant.toLowerCase()+'.',[link('entity',id)]);
  b.entities[council]=entity('organisation',townName+' Council','Local authority formed through '+a.culture+'.',[link('entity',town)]);
  b.entities[market]=entity('market',townName+' Exchange','A finite local supply of gathered forage.',[link('entity',town)]);
  b.entities[house]=entity('house',townName+' Steward Household','Recorded family of local stewards.',[link('entity',town)]);
  b.entities[sp]=entity('species',name+' '+a.beast,'A herd grazer adapted to '+a.terrain+'.',[link('entity',id)]);
  b.entities[plant]=entity('species',a.plant,'A native renewable forage plant.',[link('entity',id)]);
  const regionalFact='fact-'+id,plantFact='fact-'+plant,beastFact='fact-'+sp,councilFact='fact-'+council;
  b.facts[regionalFact]=fact(id,name+' is reached from '+parent+'. Its inhabitants rely on '+a.culture+'; the current concern is '+a.issue+'.');
  b.facts[plantFact]=fact(plant,a.plant+' feeds native '+a.beast.toLowerCase()+' herds and is locally gathered.');
  b.facts[beastFact]=fact(sp,'Typical '+a.beast+' are herd grazers, with '+a.part+' adapted to '+a.terrain+'.');
  b.facts[councilFact]=fact(council,'The council administers the settlement and its local supplies; its authority does not confer personal offensive power.');
  b.worldScopes[id]={kind:'region',parent:'elyndra-world',locations:[town,range],fact:regionalFact,resistance:1+draw(3)};
  b.biospheres[id]={capacity,populations:{[sp]:animals,[plant]:plants},...(i===1||detailedWildlife?{reproduction:{[sp]:1,[plant]:2},diet:{[sp]:{prey:plant,daily:1}}}:{abstract:true})};
  b.wildSpecies[plant]={fact:plantFact,family:'plant'};
  const ability=(label,damage,channel=a.channel)=>({name:label,damage,channel,cost:4,recovery:25,part:a.part});
  const key=x=>sp+'--'+x,form=(name,proof,damage,channel,hp)=>({species:sp,name,proofs:[proof],hp,attack:3,minimumHp:30,cost:8,seconds:600,ability:ability(name+' strike',damage,channel)});
  const first=key('resonant'),second=key('armoured'),potential=key(draw(2)?'resonant-potential':'armoured-potential');
  b.wildSpecies[sp]={fact:beastFact,family:a.family,fieldProfile:fieldProfile('grazer','herd',...a.hazards),provisionPrey:plant,naturalAbility:ability(a.ability,14+draw(5)),mount:{part:'legs',minimumHp:30,secondsPercent:65,manaCost:4},evolutionForms:{[first]:form(a.forms[0]+' '+a.beast,id+'-resonance',24,a.channel,14),[second]:form(a.forms[1]+' '+a.beast,id+'-bracing',26,'kinetic',22)},potentialGroups:{[key('resonant-potential')]:{species:sp,forms:[first]},[key('armoured-potential')]:{species:sp,forms:[second]}}};
  const surname=populationName(rng).split(' ').at(-1),adult=populationName(rng).split(' ')[0]+' '+surname,younger=populationName(rng).split(' ')[0]+' '+surname;
  const traits=()=>Array.from({length:5},()=>25+draw(51));
  const bio=person(b,{id:guide,name:adult,location:town,age:43+draw(12),story:adult+' coordinates local supplies and responds to '+a.issue+'.',traits:traits(),job:career('governance',['administration'],10,8),org:council,goal:id+'-council-work',share:[regionalFact,councilFact,plantFact,beastFact]});
  const childBio=person(b,{id:heir,name:younger,location:town,age:19+draw(6),story:younger+' assists with the local harvest register.',traits:traits(),job:career('governance',['administration'],3,2),org:council,goal:id+'-council-work',share:[regionalFact,plantFact]});
  b.families[house]={law:[]};b.kinship[guide]={houses:[house],parents:[],birthOrder:1,legitimacy:'recognised',fact:bio};b.kinship[heir]={houses:[house],parents:[guide],birthOrder:1,legitimacy:'recognised',fact:childBio};relation(b,guide,heir,45,45);
  b.accounts.push(council,market);b.stocks[council]={};b.stocks[market]={[food]:4+draw(9)};
  b.organisations[council]=institution(leaderRoles('Steward','Assistant'),[[guide,'leader'],[heir,'member']]);
  work(b,id+'-council-work',town,council,'governance','administration',['leader','member']);
  b.items[food]={name:a.plant+' forage',kind:'material'};
  b.targets[id+'-road']=route(parent,town,roadTime);b.targets[id+'-return']=route(town,parent,roadTime);
  b.targets[id+'-trail']=route(town,range,localTime);b.targets[id+'-trail-return']=route(range,town,localTime);
  for(const [suffix,location] of [['approach',parent],['town',town]]){
   b.targets[id+'-notice-'+suffix]={location,progress:0,context:{publicNotice:true,description:'Read the local frontier notice',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:[regionalFact,...(suffix==='town'?[plantFact,beastFact,councilFact]:[])]}};
  }
  b.targets[id+'-forage']={location:range,progress:0,goods:{kind:'gather',cost:1,seconds:600,dc:6,uses:40,item:food,quantity:1,harvest:{species:plant,individuals:1,...(b.biospheres[id].abstract?{}:{reserve:3})},requiresKnowledge:[plantFact]}};
  for(const [kind,price] of [['buy',3],['sell',1]])b.targets[id+'-'+kind]={location:town,progress:0,goods:{kind,cost:0,seconds:60,dc:0,uses:30,item:food,quantity:1,vendor:market,price,requiresKnowledge:[plantFact]}};
  // Only the nearby encounter is individually embodied at genesis. Distant
  // fauna remain in the shared aggregate until an actual encounter is needed.
  if(i===1){
   person(b,{id:beast,name:name+' '+a.beast,location:range,age:4,story:'A native individual in its grazing grounds.',traits:[45,65,65,35,30]});
   const x=b.actors[beast];x.living.origin='wildlife';x.wildlife={species:sp,region:id,anatomy:['head','torso','legs',a.part],aggressive:false,potential};x.agency.shareable=[];x.agency.carePolicy='never';
   const formKey=b.wildSpecies[sp].potentialGroups[potential].forms[0],f=b.wildSpecies[sp].evolutionForms[formKey],tag={actor:beast,form:formKey};
   b.targets[id+'-proof']={location:range,progress:0,biologicalTrial:tag,nativeChallenge:{kind:'demonstrate',law:'guided-practice-v1',discipline:'biology-'+formKey,capability:f.proofs[0],minimumCP:0,cost:2,seconds:30,dc:5},physical:{onFailure:{damage:1,damageKind:'environment'}}};
   b.targets[id+'-evolve']={location:range,progress:0,biologicalEvolution:tag,context:{actorId:beast,description:'Express the earned biological adaptation',dc:1,cost:f.cost,seconds:f.seconds,uses:1,requiresKnowledge:[],successFacts:[]},physical:{onFailure:{damage:1,damageKind:'environment'}}};
   x.agency.goals.push({id:'prove-adaptation',intent:'demonstrate',targetId:id+'-proof',motive:'growth',priority:65,repeat:false,done:false},{id:'evolve-adaptation',intent:'attempt',targetId:id+'-evolve',motive:'growth',priority:60,repeat:false,done:false});
   b.targets[id+'-handling']={location:range,progress:0,profession:{kind:'apprentice',profession:'beast-training',minimumCP:0,cost:1,seconds:300,dc:1,cp:1,uses:24,requiresSkills:[],requiresQualifications:[],skill:'handling',requiresKnowledge:[beastFact],wage:0,fee:0,employer:council,reputation:0,development:{skills:['handling'],challenge:40},beastTraining:{actor:beast}}};
   b.targets[id+'-feeding']={location:range,progress:0,profession:{kind:'work',profession:'beast-training',minimumCP:0,cost:0,seconds:120,dc:1,cp:0,uses:30,requiresSkills:['handling'],requiresQualifications:[],requiresKnowledge:[beastFact,plantFact],wage:0,fee:0,employer:council,reputation:0,development:{skills:['handling'],challenge:40},beastTraining:{actor:beast,material:food,feeding:true}}};
  }
  result.push(b);
 }
 return result;
}

// Reserve source identities at genesis; the existing world clock materialises
// their destinations only once a real aperture forms. No destination reroll.
const beyond=[
 {name:'Emberfen',category:'thermal-wetlands',categories:['elemental','marsh'],aether:'rich',fabric:'variable',producer:'Cinder reed',grazer:'Coalhide fen ox',town:'Ashwater',vein:'Redstone seam',exposure:5},
 {name:'Lumenweald',category:'luminous-forest',categories:['living','refraction'],aether:'rich',fabric:'stable',producer:'Luminous fern',grazer:'Glass-antler deer',town:'Lantern Grove',vein:'Moonstone seam',exposure:4},
 {name:'Zephyrstep',category:'aerial-plateau',categories:['elemental','wind'],aether:'ordinary',fabric:'variable',producer:'Windroot',grazer:'Cloudhoof ibex',town:'Highwind',vein:'Skyiron seam',exposure:6},
 {name:'Duskmarrow',category:'twilight-caverns',categories:['mineral','shadow'],aether:'rich',fabric:'dense',producer:'Duskmoss',grazer:'Cavern hornback',town:'Hollowlight',vein:'Blackglass seam',exposure:5}
];
export function seededRiftSources(seed,frontiers,h){
 const rng={rng:(seed^0xb5297a4d)>>>0},draw=n=>drawPopulation(rng,n),pool=[...beyond],{entity,link,fact}=h;
 const b={entities:{},facts:{},dimensionalAnchors:{}},law='foundation-dimensional',day=86400;
 function anchor(id,location,name,emergence){
  b.entities[id]=entity('object',name,'A local lattice landmark; a natural aperture may form here.',[link('entity',location)]);
  b.facts['fact-'+id]=fact(id,'This landmark can be surveyed in person; its distant destination is not automatically known.');
  b.dimensionalAnchors[id]={law,location,fact:'fact-'+id,...(emergence?{emergence}:{})};
 }
 for(let i=0;i<2;i++){
  const a=pool.splice(draw(pool.length),1)[0],loc=frontiers[i],id='seeded-lattice-'+(i+1),key='wgen-'+seed.toString(16)+'-'+(i+1);
  const opensAt=(1+draw(3))*3600,days=4+draw(4),period=(12+draw(9))*day;
  const schedule={opensAt,closesAt:opensAt+days*day,period,stability:{initial:95,loss:5,interval:day}};
  const e={key,name:a.name,seed,walkable:true,...schedule,profile:{stratum:i===0?'greater-mortal':'higher',category:a.category,categories:a.categories,aether:a.aether,fabric:a.fabric},ecology:{producer:a.producer,grazer:a.grazer,exposure:a.exposure,...(i===1?{embodied:true}:{})}};
  // One inhabited trade frontier and one wilder expedition frontier.
  // Community and ecology share the existing atomic registration budget.
  if(i===0)e.community={name:a.town,steward:populationName(rng),population:80+draw(121),productivity:20+draw(21)};
  else e.secondaryVein=a.vein;
  anchor(id,loc,a.name+' Lattice',e);
 }
 // A later local aperture joins two already established settlements.
 // Both endpoints exist in this same registration; no new population or world.
 const opensAt=2*day,localKey='wgen-'+seed.toString(16)+'-local';
 anchor('seeded-lattice-local',frontiers[0],'Frontier shortcut lattice',{key:localKey,name:'Frontier shortcut',seed,walkable:true,destination:'seeded-lattice-2',opensAt,closesAt:opensAt+3*day,period:10*day});
 return b;
}
