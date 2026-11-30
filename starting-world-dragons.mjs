import {fieldProfile} from './wildlife-field-guide.mjs';
// A distinct intelligent creature, not a tamed companion or mortal dynasty.
export function dragonTerritory(h){
 const {batch,entity,link,fact,person,route}=h,b=batch(),region='auroral-reach',place='auroral-roost',dragon='dragon-veyrath',species='species-auroral-dragon',prey='species-cloud-ibex',plant='species-star-thistle',warning='fact-auroral-warning',permission='fact-auroral-conduct',request='request-auroral-conduct',breath='auroral-breath-player';
 b.entities[region]=entity('region','Auroral Reach','An isolated highland ecology inhabited by an intelligent dragon.',[link('entity','asteria')]);
 b.entities[place]=entity('wilderness','Auroral Roost','A highland basin under the independent jurisdiction of Veyrath.',[link('entity',region)]);
 b.facts['fact-'+region]=fact(region,'Auroral Reach is a distinct highland ecological district.');
 b.facts[warning]=fact(place,'Veyrath permits visitors a short period to identify themselves and request safe conduct. Uninvited visitors who remain risk retaliation.');
 b.facts[permission]=fact(place,'Veyrath may personally grant a visitor temporary safe conduct. Conduct is personal, expires and is forfeited by assault.');
 b.worldScopes={[region]:{kind:'region',parent:'elyndra-world',locations:[place],fact:'fact-'+region,resistance:4}};
 b.wildSpecies={};
 for(const [id,name,family] of [[species,'Auroral dragon','dragon'],[prey,'Cloud ibex','ungulate']]){
  b.entities[id]=entity('species',name,'A native species of the highlands.',[link('entity',region)]);
  b.facts['fact-'+id]=fact(id,name+' inhabits the highlands of Auroral Reach.');
  b.wildSpecies[id]={fact:'fact-'+id,family,...(id===species?{fieldProfile:fieldProfile('territorial','solitary',5,5,6,3,5)}:{})};
 }
 b.biospheres={[region]:{capacity:180,populations:{[species]:1,[prey]:32,[plant]:100},reproduction:{[prey]:2,[plant]:4},diet:{[species]:{prey,daily:1},[prey]:{prey:plant,daily:2}}}};
 person(b,{id:dragon,name:'Veyrath of the Auroral Reach',location:place,age:190,story:'Veyrath is an independently minded auroral dragon who guards the highland roost and negotiates temporary access with visitors.',traits:[62,72,60,55,45],share:[warning,permission,'fact-'+species]});
 const x=b.actors[dragon];x.living.origin='wildlife';x.living.health={hp:220,maxHp:220,injuries:[]};x.attribute=34;x.proficiency=5;x.wildlife={species,region,anatomy:['head','torso','wings','tail','claws','breath-organ','scales'],aggressive:true};
 b.targets['road-auroral-reach']=route('asteria-capital',place,14400);b.targets['road-auroral-return']=route(place,'asteria-capital',14400);
 b.targets['read-auroral-warning']={location:place,progress:0,context:{actorId:'a',description:'Read the territorial warning at the approach.',dc:1,cost:0,seconds:30,uses:1,requiresKnowledge:[],successFacts:[warning,'fact-'+species]}};
 b.targets[request]={location:place,progress:0,social:{npc:dragon,kind:'request-knowledge',topic:permission,seconds:60}};
 const strike=(actorId,opponent,damage,kind,cost,requires=[],fatal=true)=>({location:place,progress:0,context:{actorId,description:'A direct encounter at the dragon roost.',dc:1,cost,seconds:5,uses:1,requiresKnowledge:actorId==='a'?['fact-'+species]:[],successFacts:[]},combat:{kind:'strike',opponent,damage,damageKind:kind,fatal,requires,repeatable:true}});
 b.targets[breath]=strike(dragon,'a',34,'magical',12,['breath-organ']);
 b.targets['auroral-claws-player']=strike(dragon,'a',22,'kinetic',2,['claws']);
 b.targets['auroral-strike-dragon']=strike('a',dragon,18,'kinetic',2);
 x.agency.goals.push({id:'defend-breath',intent:'attempt',targetId:breath,motive:'survival',priority:99,repeat:true,done:false,cooldown:60},{id:'defend-claws',intent:'attempt',targetId:'auroral-claws-player',motive:'survival',priority:90,repeat:true,done:false,cooldown:5});
 b.creatureTerritories={[dragon]:{location:place,warning,permission,request,breath,grace:300,duration:86400,recovery:60}};
 return b;
}
