import {installBeastUtility} from './beast-utility.mjs';
import {installBeastPowers} from './beast-power-authoring.mjs';
import {installWildlifeInstinct} from './wildlife-instinct-authoring.mjs';
import {fieldProfile} from './wildlife-field-guide.mjs';
// Additional habitat, independent of the five opening wildlife districts.
export function griffinHighlands(h){
 const {batch,entity,link,fact,person,route,career}=h,b=batch(),region='crownwind-ridge',place='crownwind-trail',capital='asteria-capital',guide='guide-crownwind',griffin='wildlife-crownwind',sp='species-crownwind-griffin',ibex='species-sunhorn-ibex',grass='species-goldgrass',beetle='species-bronze-beetle',info='fact-'+region;
 b.entities[region]=entity('region','Crownwind Ridge','A highland grassland and nesting range.',[link('entity','asteria'),link('entity',place)]);
 b.entities[place]=entity('wilderness','Crownwind Trail','The lower approach to the ridge.',[link('entity',region)]);
 const refuge='crownwind-eerie',foothills='crownwind-foothills',low='crownwind-low-pasture';b.entities[refuge]=entity('wilderness','Crownwind Eyrie','A sheltered highland nesting ledge.',[link('entity',region)]);
 b.entities[foothills]=entity('region','Crownwind Foothills','A lower grazing basin connected to the ridge by seasonal animal paths.',[link('entity',region),link('entity',low)]);
 b.entities[low]=entity('wilderness','Low Crownwind Pasture','A sheltered lower grazing ground.',[link('entity',foothills)]);b.facts['fact-'+foothills]=fact(foothills,'Sunhorn ibex can descend from Crownwind Ridge when highland forage fails.');
 b.facts[info]=fact(region,'Crownwind Ridge supports griffins, ibex, beetles and hardy goldgrass.');
 b.worldScopes={[region]:{kind:'region',parent:'elyndra-world',locations:[place,refuge],fact:info,resistance:3},[foothills]:{kind:'region',parent:'elyndra-world',locations:[low],fact:'fact-'+foothills,resistance:2}};
 b.wildSpecies={};
 const specs=[
 [sp,'Crownwind griffin','griffin','A territorial aerial predator of the ridge.',fieldProfile('predator','solitary',4,5,3,4,3)],
 [ibex,'Sunhorn ibex','ungulate','A herd grazer of highland slopes.',fieldProfile('grazer','herd',2,3,0,1,0)],
 [grass,'Goldgrass','plant','Hardy highland vegetation.',null],
 [beetle,'Bronze beetle','insect','A ground-dwelling grazer of goldgrass.',fieldProfile('grazer','colony',0,1,0,0,0)]
 ];
 for(const [id,name,family,description,profile] of specs){b.entities[id]=entity('species',name,description,[link('entity',region)]);b.facts['fact-'+id]=fact(id,name+': '+description);b.wildSpecies[id]={fact:'fact-'+id,family,...(profile?{fieldProfile:profile}:{})};}
 b.biospheres={[region]:{capacity:260,populations:{[sp]:8,[ibex]:36,[grass]:120,[beetle]:30},reproduction:{[sp]:1,[ibex]:2,[grass]:5,[beetle]:3},diet:{[sp]:{prey:ibex,daily:2},[ibex]:{prey:grass,daily:2},[beetle]:{prey:grass,daily:1}},pressure:{cohorts:{[sp]:8,[ibex]:12,[beetle]:20},starveAfter:3,loss:2,migration:[{species:ibex,to:foothills,rate:4,after:1,reserve:4}]}},[foothills]:{capacity:220,populations:{[ibex]:18,[grass]:100,[beetle]:15},reproduction:{[ibex]:2,[grass]:8,[beetle]:2},diet:{[ibex]:{prey:grass,daily:2},[beetle]:{prey:grass,daily:1}},pressure:{cohorts:{[ibex]:12,[beetle]:20},starveAfter:3,loss:2,migration:[]}}};
 person(b,{id:griffin,name:'Crownwind griffin of the lower ridge',location:place,age:8,story:'A territorial griffin hunting independently in the highlands.',traits:[40,70,75,20,10],share:['fact-'+sp]});
 const a=b.actors[griffin];a.living.origin='wildlife';a.living.health={hp:112,maxHp:112,injuries:[]};a.attribute=27;a.proficiency=4;a.wildlife={species:sp,region,anatomy:['head','torso','wings','legs','claws','beak'],aggressive:true};a.agency.shareable=[];a.agency.carePolicy='never';delete b.targets['greet-'+griffin];
 person(b,{id:guide,name:'Liora Windmere',location:capital,age:32,story:'A highland surveyor who studies animal territories and renewable materials.',traits:[72,86,82,65,57],job:career('surveying',['survey'],10,9),org:'guild-adventurers',share:[info,'fact-'+foothills,...specs.map(x=>'fact-'+x[0])]});
 for(const topic of [info,'fact-'+foothills,...specs.map(x=>'fact-'+x[0])])b.targets['read-'+guide+'-'+topic]={location:capital,progress:0,social:{npc:guide,kind:'request-knowledge',topic,seconds:300}};
 b.targets['road-crownwind-low']=route(place,low,3600);b.targets['road-crownwind-high']=route(low,place,3600);
 b.targets['road-crownwind']=route(capital,place,7200);b.targets['road-crownwind-return']=route(place,capital,7200);
 const attack=(actorId,opponent,damage,cost,requires=[])=>({location:place,progress:0,context:{actorId,description:'A direct encounter on Crownwind Ridge.',dc:1,cost,seconds:5,uses:1,requiresKnowledge:actorId==='a'?['fact-'+sp]:[],successFacts:[]},combat:{kind:'strike',opponent,damage,damageKind:'kinetic',fatal:true,repeatable:true,requires}});
 b.targets['crownwind-dive']=attack(griffin,'a',30,7,['wings','claws']);b.targets['crownwind-claw']=attack(griffin,'a',19,2,['claws']);b.targets['crownwind-strike']=attack('a',griffin,18,2);
 for(const [id,priority,cooldown] of [['crownwind-dive',97,30],['crownwind-claw',90,5]])a.agency.goals.push({id,intent:'attempt',targetId:id,motive:'survival',priority,repeat:true,done:false,cooldown});
 installBeastPowers(b,{actor:griffin,species:sp,scope:'crownwind',place,opponents:['a'],attack:(a,o,damage)=>attack(a,o,damage,2),potential:'griffin-versatile',heritage:h.beastHeritages?.[griffin],innatePriority:96});
 if(!h.detailedWildlife)installBeastUtility(b,griffin,'crownwind',place);
 if(h.detailedWildlife)installWildlifeInstinct(b,griffin,'crownwind',place,refuge,route,{mealInterval:14400,mealSize:2,feedCost:3,feedSeconds:600,retreatBelow:35,returnAbove:75,warningSeconds:180,restHp:24,restSeconds:1800,travelSeconds:120,feedDescription:'Hunt available untracked ibex within the highland habitat.'});
 b.items={'crownwind-feather':{name:'Crownwind griffin feather',kind:'material'},'goldgrass-bundle':{name:'Goldgrass bundle',kind:'material'}};
 b.targets['crownwind-trophy']={location:place,progress:0,goods:{kind:'gather',cost:0,seconds:60,dc:0,uses:1,item:'crownwind-feather',quantity:1,carcass:{actor:griffin,species:sp},requiresKnowledge:['fact-'+sp]}};
 b.targets['crownwind-forage']={location:place,progress:0,goods:{kind:'gather',cost:2,seconds:1800,dc:8,uses:100,item:'goldgrass-bundle',quantity:1,harvest:{species:grass,individuals:1},requiresKnowledge:['fact-'+grass]}};
 b.targets['crownwind-sell']={location:capital,progress:0,goods:{kind:'sell',cost:0,seconds:300,dc:0,uses:100,item:'goldgrass-bundle',quantity:1,vendor:'market-asteria',price:3}};
 return b;
}
