import {beastMaterial} from './hunt-crafting.mjs';
import {installWildlifeInstinct} from './wildlife-instinct-authoring.mjs';
import {installBeastUtility} from './beast-utility.mjs';
import {installBeastPowers} from './beast-power-authoring.mjs';
import {fieldProfile} from './wildlife-field-guide.mjs';
// Opening wilderness geography and living populations. No Beastbound canon.
export const wildRegions=[
 ['valedorn','Willowfen March','Mara Fenwick','reedhart','Reedhart','ungulate','fen-reed','Fen silverreed','plant','reedhart-hide','Reedhart hide',38,80,90],
 ['asteria','Glasswind Escarpment','Teren Vale','glasswing','Glasswing drake','drake','star-thistle','Star thistle','plant','glasswing-scale','Glasswing scale',22,64,80],
 ['dravaryn','Whitefang Pass','Bryn Keld','frostmaw','Frostmaw wolf','wolf','winter-moss','Winter moss','plant','frostmaw-pelt','Frostmaw pelt',24,80,120],
 ['lythria','Saltglass Coast','Iona Gull','tideclaw','Tideclaw crab','crustacean','salt-kelp','Salt kelp','plant','tideclaw-shell','Tideclaw shell',44,90,100],
 ['elaris','Elderroot Wilds','Sera Ashleaf','thornstag','Thornstag','ungulate','moonleaf','Moonleaf','plant','thornstag-antler','Thornstag antler',30,100,110]
];
// HP, attribute, proficiency, attack damage, anatomy, aggression.
const anatomy={
 reedhart:[45,14,2,9,['head','torso','legs','antlers'],false],
 glasswing:[72,22,4,16,['head','torso','wings','tail','scales'],true],
 frostmaw:[60,20,3,14,['head','torso','legs','jaws'],true],
 tideclaw:[50,16,2,11,['carapace','claws','legs'],false],
 thornstag:[68,19,3,13,['head','torso','legs','antlers'],false]
};
const fieldProfiles={
 reedhart:fieldProfile('grazer','herd',1,2,1,0,0),
 glasswing:fieldProfile('predator','solitary',3,4,3,3,1),
 frostmaw:fieldProfile('predator','pack',3,3,2,3,2),
 tideclaw:fieldProfile('omnivore','colony',2,1,1,0,1),
 thornstag:fieldProfile('grazer','herd',2,2,2,0,1)
};
// Distinct daily feeding schedules and retreat/return conditions.
const survival={
 reedhart:{mealInterval:43200,mealSize:1,feedCost:1,feedSeconds:300,retreatBelow:45,returnAbove:80,warningSeconds:0,restHp:12,restSeconds:1200,travelSeconds:90,feedDescription:'Browse available fen silverreed from the sheltered marsh.'},
 frostmaw:{mealInterval:64800,mealSize:1,feedCost:3,feedSeconds:600,retreatBelow:30,returnAbove:65,warningSeconds:0,restHp:16,restSeconds:1800,travelSeconds:180,feedDescription:'Hunt an available snow hare in the sheltered pass.'},
 tideclaw:{mealInterval:57600,mealSize:1,feedCost:1,feedSeconds:480,retreatBelow:25,returnAbove:60,warningSeconds:0,restHp:14,restSeconds:1500,travelSeconds:120,feedDescription:'Graze on available salt kelp at the coastal shelter.'}
};
export function wildernessBatches(h){
 const {batch,entity,link,fact,person,career,route}=h;
 const empty=()=>({...batch(),items:{},worldScopes:{},wildSpecies:{},biospheres:{}});let b=empty();const batches=[b];
 for(const [id,name,kind,parent] of [['elyndra-realm','Mortal Realm','realm'],['elyndra-world','Elyndra','world','elyndra-realm']]){
  b.entities[id]=entity(kind,name,'Shared ecological scope of the mortal world.');const info='fact-'+id;b.facts[info]=fact(id,name+' contains distinct regional ecologies.');
  b.worldScopes[id]={kind,...(parent?{parent}:{}),fact:info,resistance:2,...(kind==='realm'?{realmProfile:{stratum:'mortal',category:'mortal',aether:'ordinary',fabric:'stable'}}:{})};
 }
 for(const [region,name,guide,animal,animalName,family,plant,plantName,plantFamily,drop,dropName,n,m,cap] of wildRegions){
  b=empty();batches.push(b);
  const scope='wild-'+region,place=scope+'-site',capital=region+'-capital',guideId='guide-'+region,info='fact-'+scope,market='market-'+region,animalFact='fact-species-'+animal,plantFact='fact-species-'+plant;
  b.entities[scope]=entity('region',name,'A wilderness district with independently tracked wildlife and plant populations.',[link('entity',region),link('entity',place),link('entity',region+'-ruin')]);
  b.entities[place]=entity('wilderness',name+' trail','A known access route into the wilderness district.',[link('entity',scope)]);
  b.facts[info]=fact(scope,'The '+name+' trail provides access to local wilderness resources and the neighbouring ruin. Population numbers are not automatically public.');
  for(const [species,label,fam,description] of [[animal,animalName,family,'A local wild animal; hunting depends on a viable population.'],[plant,plantName,plantFamily,'A local living plant resource; collection removes actual specimens.']]){
   const id='species-'+species,f='fact-'+id;b.entities[id]=entity('species',label,description,[link('entity',scope)]);b.facts[f]=fact(id,label+': '+description);b.wildSpecies[id]={fact:f,family:fam,...(fieldProfiles[species]?{fieldProfile:fieldProfiles[species]}:{}),...(species==='reedhart'?{mount:{part:'legs',minimumHp:30,secondsPercent:65,manaCost:4}}:species==='thornstag'?{mount:{part:'legs',minimumHp:45,secondsPercent:55,manaCost:5}}:{})};
  }
  b.worldScopes[scope]={kind:'region',parent:'elyndra-world',locations:[place,region+'-ruin'],fact:info,resistance:2};
  b.biospheres[scope]={capacity:n+m+cap,populations:{['species-'+animal]:n,['species-'+plant]:m},reproduction:{['species-'+animal]:1,['species-'+plant]:2}};
  const sp='species-'+animal,plantSp='species-'+plant,creature='wildlife-'+region,prey=region==='asteria'?'species-glass-hare':region==='dravaryn'?'species-snow-hare':plantSp;
  if(prey!==plantSp){const label=region==='asteria'?'Glass hare':'Snow hare',f='fact-'+prey;b.entities[prey]=entity('species',label,'Small native prey animal.',[link('entity',scope)]);b.facts[f]=fact(prey,label+' is a local prey species.');b.wildSpecies[prey]={fact:f,family:'hare'};b.biospheres[scope].populations[prey]=12;b.biospheres[scope].reproduction[prey]=2;b.biospheres[scope].diet={[prey]:{prey:plantSp,daily:1}};}
  b.biospheres[scope].diet={...b.biospheres[scope].diet,[sp]:{prey,daily:1}};
  b.wildSpecies[sp].provisionPrey=prey;
  const [hp,attribute,proficiency,damage,parts,aggressive]=anatomy[animal];
  person(b,{id:creature,name:animalName+' of '+name,location:place,age:4,story:'An individually embodied '+animalName+' inhabiting '+name+'.',traits:[45,65,80,30,15],share:[animalFact]});
  const beast=b.actors[creature];beast.living.origin='wildlife';beast.living.health={hp,maxHp:hp,injuries:[]};beast.attribute=attribute;beast.proficiency=proficiency;beast.wildlife={species:sp,region:scope,anatomy:parts,aggressive};
  delete b.targets['greet-'+creature];beast.agency.shareable=[];beast.agency.carePolicy='never';
  const attack=(actorId,opponent,damage,knowledge)=>({location:place,progress:0,context:{actorId,description:'A direct strike during a wilderness encounter.',dc:1,cost:2,seconds:5,uses:1,requiresKnowledge:knowledge,successFacts:[]},combat:{kind:'strike',opponent,damage,damageKind:'kinetic',fatal:true,repeatable:true}});
  for(const hunter of ['a',guideId]){
   b.targets[scope+'-strike-'+hunter]=attack(hunter,creature,18,[animalFact]);
   b.targets[scope+'-retaliate-'+hunter]=attack(creature,hunter,damage,[]);
   beast.agency.goals.push({id:'defend-'+hunter,intent:'attempt',targetId:scope+'-retaliate-'+hunter,motive:'survival',priority:95,repeat:true,done:false,cooldown:5});
  }
  installBeastPowers(b,{actor:creature,species:sp,scope,place,opponents:['a',guideId],attack,potential:animal+'-versatile',heritage:h.beastHeritages?.[creature],innatePriority:h.detailedWildlife?94:96});
  // Ordinary local handling and coaching reuse finite professional actions.
  // An opportunity to approach is not consent or safety. Dangerous beasts
  // require established specialist familiarity before accepting a bond.
  b.targets['greet-'+creature]={location:place,progress:0,social:{npc:creature,kind:'greet',seconds:3}};
  const training=(trial)=>({location:place,progress:0,profession:{kind:trial?'work':'apprentice',profession:'beast-training',minimumCP:0,cost:1,seconds:300,dc:1,cp:1,uses:trial?6:24,requiresSkills:trial?['handling']:[],requiresQualifications:[],...(!trial?{skill:'handling'}:{}),requiresKnowledge:[animalFact],wage:0,fee:0,employer:'guild-adventurers',reputation:0,development:{skills:['handling'],challenge:40},beastTraining:{actor:creature,...(trial?{trial}:{})}}});
  if(!aggressive)b.targets[scope+'-handling']=training();
  for(const [targetId,t] of Object.entries(b.targets))if(t.biologicalTrial?.actor===creature){
   b.targets[targetId+'-coaching']=training(targetId);
   if(!aggressive){const session=training(targetId);session.profession={...session.profession,specialisation:'biological-conditioning',minimumMastery:{handling:20},development:{skills:['handling'],challenge:60},beastTraining:{actor:creature,trial:targetId,material:plant}};b.targets[targetId+'-conditioning']=session;}
  }
  if(!h.detailedWildlife){
   if(animal==='frostmaw')b.facts['fact-frostmaw-scent-trail']={...fact(scope,'A hidden animal trail runs beneath the wind-scoured ledge; scent reveals the passage.'),discovery:'resolved'};
   installBeastUtility(b,creature,scope,place);
  }
  if(h.detailedWildlife&&survival[animal]){
   const refuge=scope+'-refuge';b.entities[refuge]=entity('wilderness',animalName+' refuge','A sheltered native wildlife refuge.',[link('entity',scope)]);
   b.worldScopes[scope].locations.push(refuge);
   installWildlifeInstinct(b,creature,scope,place,refuge,route,survival[animal]);
  }
  const trophy='trophy-'+animal;b.items[trophy]={name:'Verified '+animalName+' trophy',kind:'material'};
  b.targets[scope+'-recover-trophy']={location:place,progress:0,goods:{kind:'gather',cost:0,seconds:60,dc:0,uses:1,item:trophy,quantity:1,carcass:{actor:creature,species:sp},requiresKnowledge:[animalFact]}};
  b.targets[scope+'-contract']={location:capital,progress:0,goods:{kind:'sell',cost:0,seconds:300,dc:0,uses:1,item:trophy,quantity:1,vendor:'guild-adventurers',price:12,requiresKnowledge:[animalFact]}};
  b.items[drop]={name:dropName,kind:'material',...beastMaterial(drop,h.progressionDifficulty)};b.items[plant]={name:plantName,kind:'material',...beastMaterial(plant)};
  const harvest=(id,species,item,dc)=>({location:place,progress:0,goods:{kind:'gather',cost:2,seconds:1800,dc,uses:100,item,quantity:1,harvest:{species:'species-'+species,individuals:1},requiresKnowledge:['fact-species-'+species]}});
  b.targets[scope+'-hunt']=harvest(scope+'-hunt',animal,drop,12);b.targets[scope+'-forage']=harvest(scope+'-forage',plant,plant,8);
  if(aggressive&&prey!==plantSp){
   const provision=prey.slice(8)+'-provision';
   b.items[provision]={name:(region==='asteria'?'Glass hare':'Snow hare')+' food portions',kind:'material'};
   // One harvested animal supplies two portions; retain a living prey reserve.
   b.targets[scope+'-provision']={location:place,progress:0,goods:{kind:'gather',cost:2,seconds:900,dc:10,uses:100,item:provision,quantity:2,harvest:{species:prey,individuals:1,...(h.detailedWildlife?{reserve:2}:{})},requiresKnowledge:['fact-'+prey]}};
   const session=training();
   session.profession={...session.profession,kind:'work',cost:0,seconds:600,dc:12,requiresSkills:['handling'],minimumMastery:{handling:20},specialisation:'dangerous-beast-handling',requiresKnowledge:[animalFact,'fact-'+prey],development:{skills:['handling'],challenge:65},beastTraining:{actor:creature,material:provision}};
   delete session.profession.skill;
   b.targets[scope+'-approach']=session;
  }
  const feeding=training();
  feeding.profession={...feeding.profession,kind:'work',cost:0,seconds:120,cp:0,uses:100,requiresSkills:['handling'],requiresKnowledge:[animalFact,'fact-'+prey],beastTraining:{actor:creature,material:prey===plantSp?plant:prey.slice(8)+'-provision',feeding:true}};
  delete feeding.profession.skill;b.targets[scope+'-feed-companion']=feeding;
  const sell=(item,price)=>({location:capital,progress:0,goods:{kind:'sell',cost:0,seconds:300,dc:0,uses:100,item,quantity:1,vendor:market,price}});
  b.targets[scope+'-sell-hide']=sell(drop,5);b.targets[scope+'-sell-plant']=sell(plant,2);
  b.targets['road-'+scope]=route(capital,place,3600);b.targets['road-'+scope+'-return']=route(place,capital,3600);
  // A representative nonlethal field contract. The survey is shared;
  // the existing forage action supplies the specimen and the guild pays
  // only for the documented report. No new inventory or quest ledger.
  if(region==='dravaryn'){
   const survey=scope+'-botanical-survey',finding='fact-'+survey,report=scope+'-botanical-report',guild='guild-adventurers';
   b.facts[finding]={...fact(scope,'A field survey records winter moss on the sheltered Whitefang trail and identifies a viable collection site.'),discovery:'resolved'};
   b.targets[survey]={location:place,progress:0,context:{description:'Survey winter moss habitat from safe footing.',dc:1,cost:2,seconds:1800,uses:1,requiresKnowledge:[],successFacts:[info,plantFact,finding],sharedSurvey:true,siteSurvey:scope}};
   b.targets[report]={location:capital,progress:0,profession:{kind:'work',profession:'adventuring',minimumCP:2,cost:1,seconds:600,dc:1,cp:2,uses:1,requiresSkills:['fieldcraft'],requiresQualifications:['field-license'],wage:6,fee:0,employer:guild,reputation:2,development:{skills:['fieldcraft'],challenge:40},surveyReport:{survey,sample:plant,collection:scope+'-forage'}},affiliation:{id:guild,roles:['member','leader'],standing:1}};
  }
  b.targets['road-'+scope+'-ruin']=route(place,region+'-ruin',1800);b.targets['road-'+scope+'-ruin-return']=route(region+'-ruin',place,1800);
  person(b,{id:guideId,name:guide,location:capital,age:29,story:guide+' surveys '+name+' and trades recovered local materials.',traits:[75,84,81,65,59],job:career('surveying',['survey'],9,8),org:'guild-adventurers',share:[info,animalFact,plantFact]});
  const a=b.actors[guideId].agency;
  // Sale is preferred when stock exists; the same actor must travel to collect
  // and deliver. No duplicate vendor inventory stands in for living populations.
  a.goals.push(...[['sell-hide','sell',99,animalFact],['hunt','gather',85,animalFact],['sell-plant','sell',75,plantFact],['forage','gather',70,plantFact]].map(([k,intent,priority,requiresKnowledge])=>({id:k,intent,targetId:scope+'-'+k,motive:'growth',priority,repeat:true,done:false,cooldown:3600,requiresKnowledge})));
  for(const topic of [info,animalFact,plantFact])b.targets['read-'+guideId+'-'+topic]={location:capital,progress:0,social:{npc:guideId,kind:'request-knowledge',topic,seconds:300}};
 }
 return batches;
}
