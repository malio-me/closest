// WGEN-01: seeded content authoring, not a second world or action owner.
// The fixed founding kingdoms and native laws remain intact. A private
// independent genesis RNG avoids changing character/native inheritance draws.
import {drawPopulation,populationName} from './population.mjs';
import {fieldProfile} from './wildlife-field-guide.mjs';
import {installBeastPowers} from './beast-power-authoring.mjs';
import {installBeastUtility} from './beast-utility.mjs';
const archetypes=[
 {terrain:'river marsh',prefix:'Reed',settlement:'Crossing',culture:'ferry households and elected water stewards',issue:'seasonal flood damage',beast:'Fenrunner',family:'stag',part:'antlers',plant:'Silver reed',ability:'Mist pulse',channel:'magical',forms:['Mistcrest','Ironcrown'],hazards:[2,3,2,0,1]},
 {terrain:'upland woodland',prefix:'Briar',settlement:'Hollow',culture:'forest commons and herbalist circles',issue:'competing harvest claims',beast:'Barkhorn',family:'stag',part:'antlers',plant:'Amber fern',ability:'Bark resonance',channel:'magical',forms:['Rootward','Briarplate'],hazards:[3,2,2,1,1]},
 {terrain:'windswept plateau',prefix:'Wind',settlement:'Hold',culture:'caravan families and pass wardens',issue:'exposed caravan routes',beast:'Cliffstrider',family:'ibex',part:'horns',plant:'Cloudgrass',ability:'Gale horn',channel:'kinetic',forms:['Skybound','Stonehorn'],hazards:[3,4,1,1,2]},
 {terrain:'coastal heath',prefix:'Salt',settlement:'Quay',culture:'fishing cooperatives and tide-watch councils',issue:'storm damage to the landing',beast:'Dunestrider',family:'stag',part:'antlers',plant:'Salt clover',ability:'Brine wave',channel:'magical',forms:['Tideveil','Saltcrest'],hazards:[2,3,3,1,2]}
];
// Habitat-linked anatomy, distinct natural delivery and coherent branching
// groups. A rare inherited advantage always carries its compatible aptitude.
const predators={
 'river marsh':{name:'Reedcoil',family:'serpent',part:'jaws',anatomy:['head','torso','jaws','tail'],ability:'Mist venom',channel:'magical',forms:['Mistfang','Deepcoil'],hazards:[3,2,3,2,1]},
 'upland woodland':{name:'Briarcat',family:'feline',part:'claws',anatomy:['head','torso','legs','claws'],ability:'Briar rake',channel:'kinetic',forms:['Shadeclaw','Ironpelt'],hazards:[3,4,1,2,1]},
 'windswept plateau':{name:'Galeshrike',family:'raptor',part:'wings',anatomy:['head','torso','wings','claws'],ability:'Gale shear',channel:'magical',forms:['Stormwing','Stoneplume'],hazards:[2,4,3,2,2]},
 'coastal heath':{name:'Tidejaw',family:'canid',part:'jaws',anatomy:['head','torso','legs','jaws'],ability:'Salt bite',channel:'kinetic',forms:['Foamfang','Reefhide'],hazards:[3,3,2,2,1]}
};
export function generatedBeastDefinition(sp,a,draw,{prey,predator=false,mount=false}={}){
 const key=x=>sp+'--'+x,first=key('resonant'),second=key('armoured'),deep=key('resonant-deep'),fork=key('resonant-swift'),ward=key('armoured-deep');
 const ability=(name,damage,channel=a.channel,cost=4)=>({name,damage,channel,cost,recovery:25+cost,part:a.part});
 const form=(name,proof,damage,channel,hp,parent,extra={})=>({species:sp,name,proofs:[proof],hp,attack:parent?6:3,minimumHp:parent?40:30,cost:parent?12:8,seconds:parent?900:600,ability:ability(name+' strike',damage,channel,parent?7:5),...(parent?{parent}:{}),...extra});
 const label=a.beast??a.name,trait=key('ancient-line'),manifest=key('ancestral-release'),resonant=key('resonant-potential'),armoured=key('armoured-potential'),versatile=key('dual-potential');
 const definition={fact:'fact-'+sp,family:a.family,fieldProfile:fieldProfile(predator?'predator':'grazer',predator?'solitary':'herd',...a.hazards),provisionPrey:prey,naturalAbility:ability(a.ability,14+draw(5)),...(mount?{mount:{part:'legs',minimumHp:30,secondsPercent:65,manaCost:4}}:{}),
 evolutionForms:{
  [first]:form(a.forms[0]+' '+label,'resonance-focus',24,a.channel,14),
  [second]:form(a.forms[1]+' '+label,'impact-bracing',26,'kinetic',22,undefined,{resistance:12}),
  [deep]:form('Crowned '+a.forms[0]+' '+label,'sustained-resonance',39,a.channel,27,first,{environment:25}),
  [fork]:form('Swift '+a.forms[0]+' '+label,'precision-release',33,a.channel,18,first,{hazards:[0,2,1,0,1]}),
  [ward]:form('Greater '+a.forms[1]+' '+label,'deep-armour',40,'kinetic',38,second,{resistance:30})
 },
 potentialGroups:{[resonant]:{species:sp,forms:[first]},[armoured]:{species:sp,forms:[second]},[versatile]:{species:sp,forms:[first,second]}},
 heritages:{[trait]:{species:sp,aptitude:resonant,bloodline:'Ancient '+a.forms[0]+' Line',constitution:a.forms[0]+' Heart',talent:5,magical:35,environment:30,hazards:{special:2,reach:1},ability:ability('Ancestral '+a.ability,52,a.channel,12)}},
 manifestations:{[manifest]:{species:sp,kind:'manifest',name:'Ancestral '+a.forms[0]+' Manifestation',part:a.part,proof:'ancestral-resonance',form:deep,heritage:trait,cost:15,seconds:5,recovery:30,duration:90,channel:a.channel,attackBonus:22,resistance:40,environment:25}}
 };
 const inherited=draw(100)<2,roll=draw(100),potential=inherited?resonant:roll<45?resonant:roll<90?armoured:versatile;
 return {definition,potential,...(inherited?{heritage:trait}:{})};
}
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
  // The surrounding settled countryside is part of this actual habitat.
  // Separate local stream preserves the original geography/ecology draws.
  const rural={rng:(seed^Math.imul(i,0x27d4eb2d))>>>0},rd=n=>drawPopulation(rural,n),village=id+'-satellite';
  const names={'river marsh':['Ford','Mill','Banks'],'upland woodland':['Grove','Glade','Orchard'],'windswept plateau':['Post','Pass','Rest'],'coastal heath':['Landing','Cove','Haven']}[a.terrain];
  const villageName=populationName(rural).split(' ').at(-1)+' '+names[rd(names.length)];
  b.entities[village]=entity('settlement',villageName,'A smaller settlement connected to '+townName+' through '+a.culture+'.',[link('entity',id),link('entity',town),link('entity',origin)]);
  b.entities[id].links.push(link('entity',village));
  b.facts['fact-'+village]=fact(village,villageName+' is connected by a local road to '+townName+'. Residents share the region’s customs, but maintain their own households and institutions.');
  const ruralRoad=900*(2+rd(7));
  b.targets[id+'-satellite-road']=route(town,village,ruralRoad);b.targets[id+'-satellite-return']=route(village,town,ruralRoad);
  b.worldScopes[id]={kind:'region',parent:'elyndra-world',locations:[town,range,village,id+'-school'],fact:regionalFact,resistance:1+draw(3)};
  b.biospheres[id]={capacity,populations:{[sp]:animals,[plant]:plants},...(i===1||detailedWildlife?{reproduction:{[sp]:1,[plant]:2},diet:{[sp]:{prey:plant,daily:1}}}:{abstract:true})};
  b.wildSpecies[plant]={fact:plantFact,family:'plant'};
  const beastRng={rng:(seed^Math.imul(i,0x9e3779b9))>>>0},beastDraw=n=>drawPopulation(beastRng,n);
  const {definition,potential,heritage}=generatedBeastDefinition(sp,a,beastDraw,{prey:plant,mount:true});
  b.wildSpecies[sp]=definition;
  const predator=predators[a.terrain],pred='species-'+id+'-predator',predFact='fact-'+pred;
  b.entities[pred]=entity('species',name+' '+predator.name,'A native '+predator.family+' predator hunting local herds.',[link('entity',id)]);
  b.facts[predFact]=fact(pred,'A '+predator.name+' hunts '+a.beast+' using '+predator.part+'.');
  b.wildSpecies[pred]=generatedBeastDefinition(pred,predator,beastDraw,{prey:sp,predator:true}).definition;
  b.biospheres[id].populations[pred]=2+beastDraw(3);
  if(!b.biospheres[id].abstract){b.biospheres[id].diet[pred]={prey:sp,daily:1};}
  // Preserve the existing regional/character draws independent of new species content.
  draw(2);draw(5);
  const surname=populationName(rng).split(' ').at(-1),adult=populationName(rng).split(' ')[0]+' '+surname,younger=populationName(rng).split(' ')[0]+' '+surname;
  const traits=()=>Array.from({length:5},()=>25+draw(51));
  const bio=person(b,{id:guide,name:adult,location:town,age:43+draw(12),story:adult+' coordinates local supplies and responds to '+a.issue+'.',traits:traits(),job:career('governance',['administration'],10,8),org:council,goal:id+'-council-work',share:[regionalFact,councilFact,plantFact,beastFact]});
  const childBio=person(b,{id:heir,name:younger,location:town,age:19+draw(6),story:younger+' assists with the local harvest register.',traits:traits(),job:career('governance',['administration'],3,2),org:council,goal:id+'-council-work',share:[regionalFact,plantFact]});
  b.families[house]={law:[]};b.kinship[guide]={houses:[house],parents:[],birthOrder:1,legitimacy:'recognised',fact:bio};b.kinship[heir]={houses:[house],parents:[guide],birthOrder:1,legitimacy:'recognised',fact:childBio};relation(b,guide,heir,45,45);
  b.accounts.push(council,market);b.stocks[council]={};b.stocks[market]={[food]:4+draw(9)};
  // Different government forms operate through the same office and
  // succession laws; heritage does not itself grant cultivation.
  const polity={
   'river marsh':['Elected Water Steward','Water Clerk',false],
   'upland woodland':['Commons Speaker','Commons Recorder',false],
   'windswept plateau':['Hereditary Pass Warden','Deputy Warden',true],
   'coastal heath':['Harbour Convenor','Quay Delegate',false]
  }[a.terrain];
  b.organisations[council]=institution(leaderRoles(polity[0],polity[1]),[[guide,'leader'],[heir,'member']]);
  if(polity[2])Object.assign(b.families[house],{organisation:council,succession:{legitimacy:['recognised'],descendantOf:guide,vacancy:'seniority'}});
  b.facts[councilFact].text+=' The local office is '+polity[0]+(polity[2]?'; recognised family succession follows recorded genealogy.':'; office is not inherited automatically.');
  work(b,id+'-council-work',town,council,'governance','administration',['leader','member']);
  b.items[food]={name:a.plant+' forage',kind:'material'};
  b.targets[id+'-road']=route(parent,town,roadTime);b.targets[id+'-return']=route(town,parent,roadTime);
  b.targets[id+'-trail']=route(town,range,localTime);b.targets[id+'-trail-return']=route(range,town,localTime);
  // Settled recovery uses the same bounded ordinary mana rest as the
  // founding capitals. No wilderness sanctuary or native reserve grant.
  b.targets['mana-rest-'+town]={location:town,progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}};
  for(const [suffix,location] of [['approach',parent],['town',town]]){
   b.targets[id+'-notice-'+suffix]={location,progress:0,context:{publicNotice:true,description:'Read the local frontier notice',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:[regionalFact,...(suffix==='town'?[plantFact,beastFact,councilFact,predFact]:[])]}};
  }
  b.targets[id+'-forage']={location:range,progress:0,goods:{kind:'gather',cost:1,seconds:600,dc:6,uses:40,item:food,quantity:1,harvest:{species:plant,individuals:1,...(b.biospheres[id].abstract?{}:{reserve:3})},requiresKnowledge:[plantFact]}};
  for(const [kind,price] of [['buy',3],['sell',1]])b.targets[id+'-'+kind]={location:town,progress:0,goods:{kind,cost:0,seconds:60,dc:0,uses:30,item:food,quantity:1,vendor:market,price,requiresKnowledge:[plantFact]}};
  // Only the nearby encounter is individually embodied at genesis. Distant
  // fauna remain in the shared aggregate until an actual encounter is needed.
  if(i===1){
   person(b,{id:beast,name:name+' '+a.beast,location:range,age:4,story:'A native individual in its grazing grounds.',traits:[45,65,65,35,30]});
   b.targets['greet-'+beast].social.seconds=3;
   const x=b.actors[beast];x.living.origin='wildlife';x.wildlife={species:sp,region:id,anatomy:['head','torso','legs',a.part],aggressive:false,potential};x.agency.shareable=[];x.agency.carePolicy='never';
   // All eligible branches use existing proof, evolution and natural combat
   // authoring. A trainer cannot execute these independent world actions.
   const attack=(actor,opponent,damage)=>({location:range,progress:0,context:{actorId:actor,description:'Express the native defence',dc:8,cost:1,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent,damage,damageKind:'kinetic',repeatable:true,fatal:false}});
   installBeastPowers(b,{actor:beast,species:sp,scope:id+'-b',place:range,opponents:['a'],attack,potential,heritage});
   if(heritage){
    const manifest=Object.values(definition.manifestations)[0];
    b.targets[id+'-ancestral-proof']={location:range,progress:0,nativeChallenge:{kind:'demonstrate',law:'guided-practice-v1',discipline:'biology-'+sp,capability:manifest.proof,minimumCP:0,cost:3,seconds:60,dc:8},physical:{onFailure:{damage:2,damageKind:'environment'}}};
    x.agency.goals.push({id:'ancestral-proof',intent:'demonstrate',targetId:id+'-ancestral-proof',motive:'growth',priority:55,repeat:false,done:false});
    installBeastUtility(b,beast,id+'-b',range);
   }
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
  const e={key,name:a.name,seed,walkable:true,measuredMinerals:true,mineralAppraisal:{profession:'surveying',skill:'survey',support:{property:'resonance',minimum:10}},...schedule,profile:{stratum:i===0?'greater-mortal':'higher',category:a.category,categories:a.categories,aether:a.aether,fabric:a.fabric},ecology:{producer:a.producer,grazer:a.grazer,exposure:a.exposure,...(i===1?{embodied:true}:{})}};
  // One inhabited trade frontier and one wilder expedition frontier.
  // Community and ecology share the existing atomic registration budget.
  if(i===0)e.community={name:a.town,steward:populationName(rng),population:80+draw(121),productivity:20+draw(21),civic:true,workshop:true,commerce:true,artisan:populationName({rng:(seed^0x7f4a7c15)>>>0})};
  else e.secondaryVein=a.vein;
  anchor(id,loc,a.name+' Lattice',e);
 }
 // A later local aperture joins two already established settlements.
 // Both endpoints exist in this same registration; no new population or world.
 const opensAt=2*day,localKey='wgen-'+seed.toString(16)+'-local';
 anchor('seeded-lattice-local',frontiers[0],'Frontier shortcut lattice',{key:localKey,name:'Frontier shortcut',seed,walkable:true,destination:'seeded-lattice-2',opensAt,closesAt:opensAt+3*day,period:10*day});
 return b;
}

// Generate a second independent institution within each settled region.
// Native entrants have real goals and aptitudes, not pre-awarded proofs.
export function seededInstitutionBatches(seed,frontiers,h){
 const rng={rng:(seed^0x63d83595)>>>0},draw=n=>drawPopulation(rng,n),{batch,entity,link,fact,person,career,institution,leaderRoles,work}=h;
 const grades=['F','E','D','C','B','A','S','SS'],weights=[400,250,150,100,60,30,9,1];
 function aptitude(){let n=draw(1000);for(let i=0;i<grades.length;i++){if(n<weights[i])return grades[i];n-=weights[i];}}
 return frontiers.map((frontier,index)=>{
  const id='seeded-frontier-'+(index+1),town=id+'-town',council=id+'-council',org=id+'-guild',leader=id+'-guildmaster',student=id+'-student',workId=id+'-guild-work',info='fact-'+org,policy='fact-'+id+'-charter',system=draw(2)?'arcane':'runic',guildName=frontier.entities[town].name+(system==='arcane'?' Lantern Society':' Inscription Cooperative'),profession=system==='arcane'?'scholarship':'guild-service',skill=system==='arcane'?'research':'assessment';
  const b=batch(),name=populationName(rng),studentName=populationName(rng),traits=()=>Array.from({length:5},()=>30+draw(51));
  b.entities[org]=entity('guild',guildName,'An independent local institution negotiating its relationship with the governing council.',[link('entity',town),link('entity',council)]);
  b.facts[info]=fact(org,guildName+' maintains a local learning and work register. Members may train voluntarily; office conveys no cultivation attainment.');
  b.facts[policy]=fact(org,'A proposed local training and supply charter: shared access to professional instruction, with each institution retaining its own treasury and consent.');
  person(b,{id:leader,name,location:town,age:36+draw(18),story:name+' administers the society and has worked in its profession for years.',traits:traits(),job:career(profession,[skill],15,12+draw(8)),org,goal:workId,share:[info,policy,'fact-'+id]});
  person(b,{id:student,name:studentName,location:town,age:18+draw(8),story:studentName+' joined as a junior '+profession+' worker and hopes to earn '+system+' capabilities.',traits:traits(),job:career(profession,[skill],2,1+draw(3)),org,share:[info,'fact-'+id]});
  b.accounts.push(org);b.stocks[org]={};b.organisations[org]=institution(leaderRoles('Guildmaster','Associate'),[[leader,'leader'],[student,'member']]);b.organisations[org].open=true;b.organisations[org].entryFact=info;
  work(b,workId,town,org,profession,skill,['leader','member']);
  b.targets[id+'-guild-join']={location:town,progress:0,organisation:{id:org,kind:'join',seconds:120,cost:0,uses:50}};
  b.targets[id+'-guild-notice']={location:town,progress:0,context:{publicNotice:true,description:'Read the local society register',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:[info,policy]}};
  const arc=system==='arcane',law='foundation-'+system,essence=draw(2)?'flame':'light',spell=essence==='flame'?'academy-flame-lance':'academy-luminous-lance';
  if(arc)b.arcaneEnroll={[student]:{law,talent:{group:'arcane',disciplines:['arcane'],profile:aptitude()},focus:'comprehension'}};
  else b.runicEnroll={[student]:{law,talent:aptitude(),focus:'glyph-comprehension'}};
  const curriculum=arc?[['ignite',{},99,false],['study-principle',{subject:essence,effort:1},95,true],['study-principle',{subject:'lance',effort:1},94,true],['weave-spell',{subject:spell},90,false],['practice-spell',{subject:spell,effort:1},88,true],['prove-spell',{subject:spell},86,false],['circulate',{effort:3},80,true]]:[['study-glyph',{subject:'structure-bind'},92,true],['study-glyph',{subject:'light-illuminate'},90,true]];
  for(const [n,[kind,extra,priority,repeat]] of curriculum.entries()){
   const targetId=id+'-native-'+n;
   b.targets[targetId]={location:town,progress:0,[system]:{law,kind,seconds:300,dc:8,...extra}};
   b.actors[student].agency.goals.push({id:'native-'+n,intent:'cultivate-'+system,targetId,motive:'growth',priority,repeat,done:false,...(repeat?{cooldown:3600}:{})});
  }
  // Actual bilateral politics, not a pre-established alliance.
  const treaty=id+'-charter';
  for(const [kind,owner,extra] of [['propose-treaty',org,{other:council,type:'trade',terms:'Local instruction and supply cooperation; no transfer of authority.'}],['ratify-treaty',council,{}],['reject-treaty',council,{}],['end-treaty',org,{}]]){
   b.targets[treaty+'-'+kind]={location:town,progress:0,political:{org:owner,kind,seconds:300,cost:0,uses:1,treaty,...extra}};
  }
  b.actors[leader].agency.goals.push({id:'propose-charter',intent:'propose-treaty',targetId:treaty+'-propose-treaty',motive:'duty',priority:85,repeat:false,done:false});
  return b;
 });
}
