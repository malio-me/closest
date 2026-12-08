import {beastMaterial} from './hunt-crafting.mjs';
import {installHuntWork} from './adventurer-contracts.mjs';
import {installBeastPowers} from './beast-power-authoring.mjs';
import {installBeastUtility} from './beast-utility.mjs';
import {supernaturalEncounters} from './supernatural-creatures.mjs';
import {fieldProfile} from './wildlife-field-guide.mjs';
// Encounter-first authoring. One persistent actor per relevant encounter;
// baseline habitat counts exist only for the shared life-scope laws.
export const bestiaryEncounters=[
 {key:'ashglass',kingdom:'dravaryn',region:'ashglass-gorge',place:'ashglass-cavern',species:'species-ashglass-basilisk',name:'Ashglass Basilisk',family:'basilisk',actor:'wildlife-ashglass',individual:'The Ashglass Basilisk',description:'A mineral-scaled cavern predator whose gaze stiffens living joints. Avoid meeting its gaze.',hp:85,attribute:24,proficiency:3,mana:100,age:22,anatomy:['head','torso','eyes','scales','tail'],aggressive:true,damage:17,parts:['tail'],potential:'basilisk-stone',hazards:[3,2,4,4,2],niche:'predator',social:'solitary',travel:5400,material:'ashglass-eye',reward:25},
 {key:'redspire',kingdom:'valedorn',region:'redspire-crags',place:'redspire-ledge',species:'species-redspire-manticore',name:'Redspire Manticore',family:'manticore',actor:'wildlife-redspire',individual:'The Redspire Manticore',description:'A winged predator with a venom-bearing tail. Its sting can impair an opponent’s grip.',hp:95,attribute:26,proficiency:4,mana:110,age:18,anatomy:['head','torso','wings','claws','tail'],aggressive:true,damage:21,parts:['claws'],potential:'manticore-versatile',hazards:[4,4,4,4,3],niche:'predator',social:'solitary',travel:7200,material:'redspire-stinger',reward:35},
 {key:'elderwood',kingdom:'elaris',region:'elderwood-sanctuary',place:'elderwood-clearing',species:'species-elderwood-treant',name:'Elderwood Treant',family:'treant',actor:'treant-ithral',individual:'Ithral, Keeper of the Grove',description:'An ancient intelligent tree-spirit with independent judgment, knowledge of the sanctuary, and power to mend its heartwood.',hp:138,attribute:28,proficiency:4,mana:130,age:280,anatomy:['trunk','branches','roots','heartwood'],aggressive:false,damage:22,parts:['branches'],potential:'treant-heartwood',hazards:[5,1,4,1,3],niche:'territorial',social:'solitary',travel:3600,intelligent:true},
 {key:'tidevault',kingdom:'lythria',region:'tidevault-abyss',place:'tidevault-shore',species:'species-tidevault-leviathan',name:'Tidevault Leviathan',family:'leviathan',actor:'leviathan-nhalor',individual:'Nhalor, the Tidevault Leviathan',description:'A legendary marine colossus whose surge reaches the shore. Its lair is accessible only after learning the coastal warning.',hp:240,attribute:38,proficiency:6,mana:220,age:410,anatomy:['head','torso','fins','scales','jaws','tail'],aggressive:true,damage:35,parts:['tail'],potential:'leviathan-tide',hazards:[7,5,7,5,6],niche:'territorial',social:'solitary',travel:10800,material:'tidevault-scale',reward:90,legendary:true}
 ,...supernaturalEncounters
];
export function greatBestiary(h,encounters=bestiaryEncounters){
 const {batch,entity,link,fact,person,route}=h,batches=[];
 for(const x of encounters){
  const b=batch();b.worldScopes={};b.wildSpecies={};b.biospheres={};b.items={};batches.push(b);
  const {key,kingdom,region,place,species,actor}=x,capital=kingdom+'-capital',info='fact-'+region,spFact='fact-'+species,warning='fact-'+key+'-warning';
  const publicDescription=x.disguised?'An abandoned vault with an ornate coffer. Unexplained marks suggest caution.':x.description;
  b.entities[region]=entity('region',x.disguised?'Gilded Vault':x.name+' territory',publicDescription,[link('entity',kingdom),link('entity',place)]);
  b.entities[place]=entity('wilderness',place.split('-').map(w=>w[0].toUpperCase()+w.slice(1)).join(' '),publicDescription,[link('entity',region)]);
  b.entities[species]=entity('species',x.name,x.description,[link('entity',region)]);
  b.facts[info]=fact(region,publicDescription);b.facts[spFact]={...fact(species,x.description),...(x.disguised?{discovery:'resolved'}:{})};
  b.facts[warning]=fact(region,publicDescription+' '+(x.legendary?'Only prepared adventurers should approach this legendary threat.':'The local approach is marked on the adventurers’ notice.'));
  b.worldScopes[region]={kind:'region',parent:'elyndra-world',locations:[place],fact:info,resistance:x.legendary?5:3};
  b.wildSpecies[species]={fact:spFact,family:x.family,fieldProfile:fieldProfile(x.niche,x.social,...x.hazards)};
  b.biospheres[region]={capacity:20,populations:{[species]:x.legendary||x.family==='elemental'||x.family==='spirit-beast'||x.family==='undead'||x.family==='mimic'?1:3},abstract:true};
  person(b,{id:actor,name:x.individual,location:place,age:x.age,story:x.description,traits:x.intelligent?[72,65,80,70,45]:[45,65,80,25,10],share:[spFact,info]});
  const a=b.actors[actor];a.living.origin='wildlife';a.living.health={hp:x.hp,maxHp:x.hp,injuries:[]};a.attribute=x.attribute;a.proficiency=x.proficiency;a.mana=x.mana;
  a.wildlife={species,region,anatomy:x.anatomy,aggressive:x.aggressive};
  if(!x.intelligent){delete b.targets['greet-'+actor];a.agency.shareable=[];a.agency.carePolicy='never';}
  else{
   const secret=x.privateFact?'fact-'+key+'-memory':'fact-ithral-grove-memory';b.facts[secret]=fact(place,x.privateFact??'Ithral remembers the old grove sanctuary and knows that its living roots are not ordinary timber.');
   a.knowledge.push(secret);a.agency.shareable.push(secret);
   b.targets[x.privateFact?'ask-'+key+'-memory':'ask-ithral-grove-memory']={location:place,progress:0,social:{npc:actor,kind:'request-knowledge',topic:secret,seconds:120}};
   // A negotiated, non-extractive survey is distinct from asking for lore.
   // These guardians remain nonaggressive unless actually attacked.
   if(['treant','spirit-beast'].includes(x.family)){
    const permission='fact-'+key+'-survey-conduct',request='request-'+key+'-survey-conduct',survey=key+'-sanctuary-survey',finding='fact-'+survey;
    b.facts[permission]=fact(place,x.individual+' may personally grant temporary permission for a non-extractive survey of this sanctuary. Knowing the rule does not grant access.');
    b.facts[finding]={...fact(place,x.family==='treant'?'The sanctuary’s living roots form a continuous network around the clearing. A respectful survey records the surface growth without removing heartwood.':'The crossing’s veil fluctuates along a narrow seam. Its surface can be studied without crossing or extracting spiritual essence.'),discovery:'resolved'};
    a.knowledge.push(permission);a.agency.shareable.push(permission);
    b.targets[request]={location:place,progress:0,social:{npc:actor,kind:'request-knowledge',topic:permission,seconds:60}};
    b.targets[survey]={location:place,progress:0,context:{description:'Conduct a non-extractive survey with the guardian’s personal permission.',dc:1,cost:2,seconds:600,uses:1,requiresKnowledge:[warning,permission],successFacts:[info,finding],sharedSurvey:true,siteSurvey:region}};
    b.creatureTerritories={[actor]:{location:place,warning,permission,request,peaceful:true,survey,grace:300,duration:7200}};
   }
  }
  b.targets['notice-'+key]={location:capital,progress:0,context:{publicNotice:true,description:'Read the local adventurers’ encounter notice.',dc:1,cost:0,seconds:30,uses:1,requiresKnowledge:[],successFacts:x.disguised?[info,warning]:[info,spFact,warning]}};
  if(x.disguised)b.targets['inspect-'+key+'-coffer']={location:place,progress:0,context:{actorId:'a',description:'Examine the coffer for living seams without touching it.',dc:1,cost:1,seconds:15,uses:1,requiresKnowledge:[warning],successFacts:[spFact]}};
  b.targets['road-'+key]={...route(capital,place,x.travel)};b.targets['road-'+key].travel.knowledge=warning;
  b.targets['road-'+key+'-return']=route(place,capital,x.travel);
  // A surviving visitor with stiffened legs can withdraw slowly by crawling.
  // It is not an injury cure; the ordinary route still requires walking.
  if(key==='ashglass')b.targets['road-ashglass-crawl']={location:place,progress:0,travel:{to:capital,cost:4,seconds:x.travel*3,requires:['grip']}};
  const attack=(actorId,opponent,damage,knowledge=[])=>({location:place,progress:0,context:{actorId,description:'A direct encounter with '+x.name+'.',dc:1,cost:2,seconds:5,uses:1,requiresKnowledge:knowledge,successFacts:[]},combat:{kind:'strike',opponent,damage,damageKind:'kinetic',fatal:true,repeatable:true}});
  b.targets[key+'-strike']=attack('a',actor,18,[spFact]);b.targets[key+'-retaliate']=attack(actor,'a',x.damage);b.targets[key+'-retaliate'].combat.requires=x.parts;
  a.agency.goals.push({id:'defend-player',intent:'attempt',targetId:key+'-retaliate',motive:'survival',priority:95,repeat:true,done:false,cooldown:5});
  installBeastPowers(b,{actor,species,scope:key,place,opponents:['a'],attack,potential:x.potential});
  if(!h.detailedWildlife)installBeastUtility(b,actor,key,place);
  if(x.material){b.items[x.material]={name:x.name+' verified trophy',kind:'material',...beastMaterial(x.material,h.progressionDifficulty)};
   b.targets[key+'-trophy']={location:place,progress:0,goods:{kind:'gather',cost:0,seconds:60,dc:0,uses:1,item:x.material,quantity:1,carcass:{actor,species},requiresKnowledge:[spFact]}};
   b.targets[key+'-contract']={location:capital,progress:0,goods:{kind:'sell',cost:0,seconds:60,dc:0,uses:1,item:x.material,quantity:1,vendor:'guild-adventurers',price:x.reward,requiresKnowledge:[spFact]}};
  }
  installHuntWork(b,x,attack);
 }
 return batches;
}
