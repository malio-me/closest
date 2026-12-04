// Fresh-campaign family content: existing genealogy, lifecycle, organisation,
// population RNG and civilian owners remain authoritative. No save migration.
import {mortalBody,mortalDescent,racialProfile} from './species.mjs';
import {drawPopulation,populationName} from './population.mjs';
import {YEAR,regions} from './starting-world-data.mjs';
export const generatedHouse='house-generated-noble';
export const localNobleCustom=region=>['elaris','lythria'].includes(region)?'permitted':'restricted';
export function nobleAgeLimit(race){const p=racialProfile(race);return Math.min(p.startingAgeLimit,p.typicalLifespan-p.adultYears-5);}
const knownGender=name=>/^(Queen|Princess|Countess|Duchess|Marchioness|Lady)\b/.test(name)?'woman':/^(King|Prince|Count|Duke|Marquis|Lord)\b/.test(name)?'man':null;
const gender=draw=>draw(2)?'woman':'man';
const ageOf=(b,id)=>b.lifecycles[id].ageSeconds/YEAR;
const customText=mode=>mode==='restricted'?'Hereditary households traditionally restrict personal cultivation; theoretical study and contracted specialists remain distinct. This is a cultural and legal rule, not a physical barrier.':'Hereditary households may personally cultivate under the ordinary native laws. Titles confer neither native attainment nor an automatic licence to exercise public authority.';
// Only the fresh constructor calls these helpers. No registration after play
// may rewrite an existing genealogy or silently reroll a descendant.
export function expandOpeningFamily(b,{house,parents,children=[],playerAge,playerBody,surname,location,seed,person,link,allowElder=true}){
 const rng={rng:seed>>>0},draw=n=>drawPopulation(rng,n),names=new Set([...Object.values(b.actors).map(a=>a.living.name),playerBody.name]);
 const uniqueName=()=>{let name;do{name=populationName(rng).split(' ')[0]+' '+surname;}while(names.has(name));names.add(name);return name;};
 const kin=(id,ps,fact,order=1)=>{b.kinship[id]={houses:[house],parents:ps,birthOrder:order,legitimacy:'recognised',fact};};
 const add=(id,age,body,description,ps=[])=>{
  const name=uniqueName(),sex=gender(draw),bio=person(b,{id,name,location,age,story:name+' '+description,traits:Array.from({length:5},()=>30+draw(61)),race:body.race??'human',subtype:body.subtype,share:[]});
  if(body.mixedHeritage)b.actors[id].living=mortalBody(name,body.race,body.subtype,body.mixedHeritage);
  b.actors[id].living.gender=sex;kin(id,ps,bio);b.entities[house].links.push(link('actor',id));return id;
 };
 for(const id of [...parents,...children])b.actors[id].living.gender??=knownGender(b.actors[id].living.name)??gender(draw);
 // Ages and birth order derive from the same parental generation; siblings
 // can be younger or older, including infants, and an only child is possible.
 const maximum=Math.min(...parents.map(id=>ageOf(b,id)-racialProfile(b.actors[id].living.race??'human').adultYears));
 const minimum=children.length?Math.max(playerAge??0,...children.map(id=>ageOf(b,id))):playerAge??0;
 if(maximum<minimum)throw Error('incompatible opening parental ages');
 const used=new Set([playerAge,...children.map(id=>ageOf(b,id))]);
 const count=draw(6),childBody=mortalDescent(parents.map(id=>b.actors[id].living));
 for(let i=0;i<count;i++){
  const candidates=Array.from({length:maximum+1},(_,a)=>a).filter(a=>!used.has(a));if(!candidates.length)break;
  const age=candidates[draw(candidates.length)];used.add(age);children.push(add(house+'-child-'+(i+1),age,childBody,'is a child of the household.',parents));
 }
 // A living elder and a collateral branch are optional, not guaranteed.
 const head=parents[0],headBody=b.actors[head].living,p=racialProfile(headBody.race??'human');
 if(allowElder&&!b.kinship[head].parents.length&&ageOf(b,head)+p.adultYears+3<p.typicalLifespan&&draw(3)!==0){
  const elder=add(house+'-elder',ageOf(b,head)+p.adultYears+3,headBody,'is a parent of '+headBody.name+' and belongs to the elder generation.');
  b.kinship[head].parents=[elder];
  if(ageOf(b,head)>p.adultYears+4&&draw(2)){
   const aunt=add(house+'-collateral',ageOf(b,head)-3,headBody,'is a sibling of '+headBody.name+'.',[elder]);b.kinship[head].birthOrder=1;b.kinship[aunt].birthOrder=2;
   if(ageOf(b,aunt)>p.adultYears+3)add(house+'-cousin',draw(ageOf(b,aunt)-p.adultYears),headBody,'is a child of '+b.actors[aunt].living.name+'.',[aunt]);
  }
 }
 const ordered=[...children.map(id=>({id,age:ageOf(b,id)})),...(playerAge===undefined?[]:[{id:'a',age:playerAge}])].sort((a,c)=>c.age-a.age||(a.id==='a'?1:c.id==='a'?-1:a.id.localeCompare(c.id)));
 for(const [i,c] of ordered.entries())if(c.id!=='a'){b.kinship[c.id].birthOrder=i+1;b.kinship[c.id].parents=[...parents];}
 const members=Object.keys(b.kinship).filter(id=>b.kinship[id].houses.includes(house));
 const facts=members.map(id=>b.kinship[id].fact);
 for(const id of members){const actor=b.actors[id];if(!actor?.agency)continue;
  actor.knowledge=[...new Set([...actor.knowledge,...facts])];actor.agency.shareable=[...new Set([...actor.agency.shareable,...facts])];
  for(const other of [...members,...(playerAge===undefined?[]:['a'])])if(other!==id&&!actor.agency.relationships[other])actor.agency.relationships[other]={trust:20+draw(51),respect:15+draw(51),affection:15+draw(61),fear:0,resentment:draw(16),loyalty:20+draw(51),dependence:0,compatibility:draw(61)};
 }
 return {parents:[...parents],birthOrder:1+ordered.findIndex(c=>c.id==='a'),facts,children:[...children]};
}
export function generatedNobleBatch({creation,region,age,playerName,seed,ambient=false,prefix='generated-noble'},h){
 const {batch,entity,link,fact,person,career,institution,leaderRoles,work,route}=h,b=batch(),rng={rng:(seed^0x1a77c345)>>>0},draw=n=>drawPopulation(rng,n),key=s=>prefix+'-'+s,surname=playerName.split(' ').at(-1),house='house-'+prefix,head=key('head'),seat=key('estate'),parentBody={race:creation.race??'human',subtype:creation.subtype},p=racialProfile(parentBody.race),secondary=creation.mixedHeritage,independent=creation.noblePolity==='independent',kingdom=independent?key('kingdom'):region,capital=independent?key('capital'):region+'-capital',charter='fact-'+house,policy=creation.nobleCustom;
 const name='House '+surname,seatName=surname+' Hold',appointed=creation.newlyAppointed,history=appointed?'The Crown granted this baronial estate '+(7+draw(52))+' days before the campaign opening in recognition of public service.':'A hereditary baronial estate with an established tradition of household stewardship.';
 b.entities[house]=entity('noble-house',name,history,[link('entity',kingdom),link('entity',seat),link('actor',head)]);
 b.entities[seat]=entity('estate',seatName,'An inhabited estate with a public granary and a road to its capital.',[link('entity',house),link('entity',kingdom)]);
 b.facts[charter]=fact(house,history+' '+customText(policy));
 const names=new Set([playerName]);const named=()=>{let name;do{name=populationName(rng).split(' ')[0]+' '+surname;}while(names.has(name));names.add(name);return name;};
 const parentAge=age+p.adultYears+3+draw(Math.min(12,p.typicalLifespan-age-p.adultYears-3));
 const hb=person(b,{id:head,name:named(),location:seat,age:parentAge,story:'The head of '+name+' administers '+seatName+' under its recognised charter.',traits:[60+draw(31),70,65,50,55],job:career('governance',['administration'],12,10),org:house,goal:key('duty'),share:[charter],...parentBody});
 b.actors[head].living.gender=gender(draw);b.kinship[head]={houses:[house],parents:[],birthOrder:1,legitimacy:'recognised',fact:hb};
 const parents=[head];
 if(secondary||draw(5)!==0){const id=key('parent'),body=secondary??parentBody,profile=racialProfile(body.race),partnerAge=age+profile.adultYears+3+draw(Math.min(10,profile.typicalLifespan-age-profile.adultYears-3));
  const pb=person(b,{id,name:named(),location:seat,age:partnerAge,story:ambient?'A co-parent and member of '+name+'.':'A parent of '+playerName+' and member of '+name+'.',traits:[40+draw(51),75,60,65,55],share:[charter],race:body.race,subtype:body.subtype});
  b.actors[id].living.gender=b.actors[head].living.gender==='man'?'woman':'man';b.kinship[id]={houses:[house],parents:[],birthOrder:1,legitimacy:'recognised',fact:pb};parents.push(id);b.entities[house].links.push(link('actor',id));
 }
 b.accounts.push(house);b.stocks[house]={};b.organisations[house]=institution(leaderRoles('Baronial head','House member'),[[head,'leader']]);
 b.families[house]={law:[],organisation:house,succession:{legitimacy:['recognised'],descendantOf:head,vacancy:'seniority'},cultivationCustom:{mode:policy,fact:charter}};
 work(b,key('duty'),seat,house,'governance','administration',['leader']);
 const opening=expandOpeningFamily(b,{house,parents,playerAge:ambient?undefined:age,playerBody:mortalBody(playerName,parentBody.race,parentBody.subtype,secondary),surname,location:seat,seed:(seed^0x85ebca6b)>>>0,person,link});
 b.targets['road-'+prefix]=route(capital,seat,7200);b.targets['road-'+prefix+'-return']=route(seat,capital,7200);
 // The existing succession owner determines legal descent. Appoint only a
 // recorded adult elder child at genesis; a player's descent is not an office.
 const oldest=opening.children.sort((x,y)=>ageOf(b,y)-ageOf(b,x))[0];
 if(oldest&&ageOf(b,oldest)>=p.adultYears&&(ambient||ageOf(b,oldest)>age)){
  b.organisations[house].roles.heir={title:'Recognised heir',rank:1,permissions:[]};b.organisations[house].members[oldest]={role:'heir'};
  b.facts[charter].text+=' '+b.actors[oldest].living.name+' is the recognised heir; succession remains subject to the house law.';
 }
 const district=key('district'),food='highmere-grain',population=70+draw(91),need=Math.ceil(population/10);
 b.entities[district]=entity('settlement',seatName+' District','Civilian households served by the estate granary.',[link('entity',seat),link('entity',house)]);b.facts['fact-'+district]=fact(district,'The estate granary serves '+population+' residents. Its harvest and reserves are finite.');
 b.accounts.push(district);b.actors[head].agency.civilianStewardship=[district];b.stocks[district]={[food]:need*8};b.civilianSettlements={[district]:{name:seatName,location:seat,founder:house,food,population,storage:need*30,productivity:need+2,governance:true,fiscal:{reserveCoins:20,levyPercent:10,dailyCap:5}}};
 const fund=key('fund-district');b.targets[fund]={location:seat,progress:0,militaryRoutine:true,context:{description:'Allocate public provision funds from the estate treasury.',seconds:300,cost:0,dc:1,uses:1,requiresKnowledge:['fact-'+district],successFacts:[]},warfare:{kind:'fund-settlement',settlement:district,org:house,amount:10}};
 b.actors[head].knowledge.push('fact-'+district);b.actors[head].agency.shareable.push('fact-'+district);
 if(!independent)b.facts[charter].text+=' The recognised sovereign is '+regions.find(r=>r.id===region).ruler+'.';
 const batches=[];
 if(independent){
  const courtBatch=batch(),geography=batch();
  const royal=key('royal-house'),ruler=key('ruler'),royalName=populationName(rng),kingdomName=royalName.split(' ').at(-1)+' Crownlands',capitalName=royalName.split(' ')[0]+'seat',scope=key('region'),publicFact='fact-'+kingdom;
  courtBatch.entities[kingdom]=entity('kingdom',kingdomName,'An independent neighbouring realm with its own sovereign and local customs.',[link('entity',capital),link('entity',royal)]);courtBatch.entities[capital]=entity('city',capitalName,'Seat of the independent Crown.',[link('entity',kingdom)]);courtBatch.entities[royal]=entity('royal-house','House '+royalName.split(' ').at(-1),'Recognised ruling dynasty.',[link('entity',kingdom),link('actor',ruler)]);
  courtBatch.facts[publicFact]=fact(kingdom,'An independent '+p.name.toLowerCase()+'-led polity whose inhabitants include other mortal peoples. '+customText(policy)+' '+name+' holds its estate by the Crown charter.');
  const rb=person(courtBatch,{id:ruler,name:royalName,location:capital,age:p.adultYears+20,story:royalName+' serves as sovereign of '+kingdomName+'.',traits:[75,75,65,50,60],job:career('governance',['administration','diplomacy'],20,25),org:kingdom,goal:key('court-duty'),share:[publicFact],...parentBody});courtBatch.actors[ruler].living.gender=gender(draw);b.facts[charter].text+=' The grant is recognised by '+royalName+', sovereign of '+kingdomName+'.';
  courtBatch.accounts.push(kingdom);courtBatch.stocks[kingdom]={};courtBatch.organisations[kingdom]=institution(leaderRoles('Sovereign','Court retainer'),[[ruler,'leader']]);courtBatch.families[royal]={law:[],organisation:kingdom,succession:{legitimacy:['recognised'],descendantOf:ruler},cultivationCustom:{mode:policy,fact:'fact-'+royal}};courtBatch.facts['fact-'+royal]=fact(royal,customText(policy));courtBatch.kinship[ruler]={houses:[royal],parents:[],birthOrder:1,legitimacy:'recognised',fact:rb};work(courtBatch,key('court-duty'),capital,kingdom,'governance','administration',['leader']);
  const resident=key('resident'),residentName=populationName(rng),otherRace=parentBody.race==='human'?'dwarf':'human';
  person(courtBatch,{id:resident,name:residentName,location:capital,age:racialProfile(otherRace).adultYears+12,race:otherRace,story:residentName+' is an independent clerk in the capital, part of its mixed communities.',traits:[45,80,65,60,70],job:career('governance',['administration'],3,5),share:[publicFact]});courtBatch.actors[resident].living.gender=gender(draw);
  geography.targets[key('public-notice')]={location:region+'-capital',progress:0,context:{publicNotice:true,description:'Read the neighbouring Crownlands charter and travel notice.',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:[publicFact,'fact-'+scope]}};
  geography.targets['road-'+prefix+'-kingdom']=route(region+'-capital',capital,14400);geography.targets['road-'+prefix+'-kingdom-return']=route(capital,region+'-capital',14400);
  geography.entities[scope]=entity('region',kingdomName+' Lands','A charted region of the mortal world.',[link('entity',kingdom),link('entity',capital),link('entity',seat)]);geography.facts['fact-'+scope]=fact(scope,'The Crownlands occupy a distinct inhabited region connected to '+region+' by road.');geography.worldScopes={[scope]:{kind:'region',parent:'elyndra-world',locations:[capital,seat],fact:'fact-'+scope,resistance:2}};geography.biospheres={[scope]:{capacity:1000,populations:{},abstract:true}};
  opening.facts.push(publicFact,'fact-'+scope);b.actors[head].knowledge.push(publicFact);b.actors[head].agency.shareable.push(publicFact);
  batches.push(courtBatch,b,geography);
 }
 opening.facts.push(charter,'fact-'+district);
 return {batches:independent?batches:[b],opening};
}

// A fresh world may expose an independently ruled non-human culture even
// when the player chooses an ordinary origin elsewhere. These are examples,
// not exhaustive racial kingdoms or a race-to-culture assignment.
export function ambientNobleBatch(region,seed,h){
 const rng={rng:(seed^0x532e91a7)>>>0},draw=n=>drawPopulation(rng,n),race=['elf','dwarf','beastfolk','halfling','orc','goblin','dragonkin'][draw(7)];
 return generatedNobleBatch({creation:{race,noblePolity:'independent',nobleCustom:['restricted','permitted'][draw(2)],newlyAppointed:draw(3)===0},region,age:8+draw(8),playerName:populationName(rng),seed:rng.rng,ambient:true,prefix:'seeded-noble'},h).batches;
}
