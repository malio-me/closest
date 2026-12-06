// Seeded civilisation content, using ordinary civilian, goods, political
// and ancestral owners. Opening stocks are finite assets; later exchanges
// and all native events must resolve through the engine.
import {eraCulture,regionalEra} from './historical-eras.mjs';
import {drawPopulation,populationName} from './population.mjs';
import {addAncestralPrelude} from './starting-world-ancestors.mjs';
const frontiers=s=>Object.keys(s.worldScopes).filter(k=>k.startsWith('seeded-frontier-')).sort();
export function seededCivilisation(s,seed,h){
 const {batch,entity,link,fact,person,career}=h,rng={rng:(seed^0x2af63571)>>>0},draw=n=>drawPopulation(rng,n),regions=frontiers(s),food='highmere-grain',batches=[],stewards={};
 for(const [i,id] of regions.entries()){
  const b=batch(),location=id+'-town',name=s.world.entities[location].name,org=id+'-council',settlement=id+'-civilian',market='market-'+id+'-grain',info='fact-'+settlement,history='fact-'+id+'-civic-history',population=80+draw(81),need=Math.ceil(population/10),productivity=i===0?17+draw(5):i===1?4+draw(3):10+draw(6);
  b.entities[settlement]=entity('settlement',name+' Civilian District','Household economy and public granary under the local authority.',[link('entity',location),link('entity',org),link('entity',market)]);
  b.entities[market]=entity('market',name+' Grain Exchange','Finite provision stocks and published purchase orders.',[link('entity',location),link('entity',settlement)]);
  b.facts[info]=fact(settlement,'The public granary serves '+population+' residents at foundation. Harvests, reserves, purchases and public finances determine future provision and civic confidence.');
  const years=12+draw(38);
  b.facts[history]=fact(settlement,name+' households established a common granary '+years+' years before the current era after repeated seasonal supply failures. '+(i===0?'Local farms now have stronger production.':'The district remains dependent on seasonal trade.')+' Its present authorities negotiate new supply arrangements independently.');
  b.accounts.push(settlement,market);b.stocks[settlement]={[food]:need*(i===1?2:8)};b.stocks[market]=i===0?{[food]:need*3}:{};
  b.civilianSettlements={[settlement]:{name,location,founder:org,food,population,storage:need*30,productivity,governance:true,fiscal:{reserveCoins:20,levyPercent:10,dailyCap:5}}};
  const quote=(kind,price,quantity=4)=>({location,progress:0,goods:{kind,item:food,quantity,price,vendor:market,cost:0,seconds:300,dc:0,uses:80,requiresKnowledge:[info]}});
  b.targets[id+'-grain-buy']=quote('buy',i===0?4:8);
  b.targets[id+'-grain-sell']=quote('sell',i===0?2:6);
  const order=(kind,fields,description)=>({location,progress:0,militaryRoutine:true,context:{description,seconds:300,cost:0,dc:1,uses:1,requiresKnowledge:[info],successFacts:[]},warfare:{kind,settlement,org,...fields}});
  b.targets[id+'-civic-buy']=order('purchase-provisions',{purchase:id+'-grain-buy'},'Purchase grain for the public granary.');
  b.targets[id+'-civic-sell']=order('sell-provisions',{purchase:id+'-grain-sell'},'Sell only grain above the protected reserve.');
  // militaryRoutine retains context.uses=1 across executions; the
  // finite goods quotation, treasury and protected surplus limit trade.
  b.targets[id+'-civic-fund']=order('fund-settlement',{amount:30},'Fund the public treasury.');
  b.targets[id+'-civic-levy']=order('collect-levy',{amount:2},'Collect a limited levy when reserves and confidence permit.');
  b.targets[id+'-civic-notice']={location,progress:0,context:{publicNotice:true,description:'Read the public granary and historical charter notice.',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:[info,history]}};
  b.worldEventLaws={[id+'-supply-call']:{name:name+' Provisioning Call',location,fact:info,settlement,condition:'provisions',threshold:need*2,duration:3*86400,response:id+'-civic-buy'}};
  stewards[id+'-steward']={settlement,facts:[info,history,'fact-'+id+'-charter']};
  batches.push(b);
  // Keep each satellite registration within the existing transaction bound.
  const satellite=seededSatellite(s,seed,id,i,h);
  batches.push(satellite.batch);
  stewards[satellite.leader]={settlement:satellite.settlement,facts:satellite.facts};
  stewards[id+'-steward'].facts.push(satellite.charter);
 }
 // One real cross-regional commercial route. A merchant's existing
 // livelihood planner purchases, travels and sells only if stock and funds
 // make the journey viable, rather than creating goods at the destination.
 const from=regions[0],to=regions[1],b=batch(),actor='seeded-grain-merchant',source=from+'-town',dest=to+'-town',sourceMarket='market-'+from+'-grain',destMarket='market-'+to+'-grain',info='fact-seeded-grain-road',buy='seeded-grain-road-buy',sell='seeded-grain-road-sell',treaty='seeded-provision-charter',fromOrg=from+'-council',toOrg=to+'-council',name=populationName(rng);
 b.facts[info]=fact(sourceMarket,'The source exchange offers four measures of grain for four coins; the receiving exchange offers six coins per lot. Actual supplies, prices and available funds govern each sale.');
 const base={cost:0,seconds:300,dc:0,uses:40,item:food,quantity:4};
 b.targets[buy]={location:source,progress:0,goods:{...base,kind:'buy',vendor:sourceMarket,price:4,tradeStudy:{profession:'commerce',skill:'accounting',challenge:30}}};
 b.targets[sell]={location:dest,progress:0,goods:{...base,kind:'sell',vendor:destMarket,price:6,tradeStudy:{profession:'commerce',skill:'accounting',challenge:40}}};
 person(b,{id:actor,name,location:source,age:29+draw(18),story:name+' learned regional accounting and trades surplus grain along the frontier roads.',traits:[70+draw(21),75,65,55,70],job:career('commerce',['accounting'],9,8),org:sourceMarket,share:[info,'fact-'+from,'fact-'+to]});
 b.actors[actor].agency.livelihood={coinReserve:2,stock:{},opportunities:{[buy]:info,[sell]:info},commerce:[{buy,sell,margin:2}]};
 const charter='fact-'+treaty;
 b.facts[charter]=fact(fromOrg,'A proposed interregional grain charter offers reciprocal access to a published bulk quotation. Either authority may refuse; neither is bound by the other’s decision.');
 const political=(location,org,kind,extra={})=>({location,progress:0,political:{org,kind,seconds:300,cost:0,uses:1,treaty,...extra},opportunity:{intent:kind,motive:'duty',priority:95,knowledge:charter,opensAt:0,closesAt:Number.MAX_SAFE_INTEGER,uses:1}});
 b.targets[treaty+'-propose']=political(source,fromOrg,'propose-treaty',{other:toOrg,type:'trade',terms:'Reciprocal bulk grain access at published prices, subject to finite stock and funds.'});
 b.targets[treaty+'-ratify']=political(dest,toOrg,'ratify-treaty');
 b.targets[treaty+'-refuse']=political(dest,toOrg,'reject-treaty');
 b.targets[treaty+'-purchase']={location:source,progress:0,treatyAccess:{treaty,org:toOrg},goods:{...base,kind:'buy',vendor:sourceMarket,price:3,requiresKnowledge:[charter]}};
 for(const id of [from,to])stewards[id+'-steward'].facts.push(charter);
 for(const [id,loc] of [[from,source],[to,dest]])b.targets[id+'-grain-road-notice']={location:loc,progress:0,context:{publicNotice:true,description:'Read the interregional trade quotations and pending charter.',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:[info,charter]}};
 // The earlier local guild proposals now receive independent responses
 // through political strategy, rather than staying permanently unanswered.
 for(const id of regions){
  const location=id+'-town',org=id+'-council',policy='fact-'+id+'-charter';
  for(const kind of ['ratify-treaty','reject-treaty']){
   b.targets[id+'-civic-'+kind]={location,progress:0,political:{org,kind,seconds:300,cost:0,uses:1,treaty:id+'-charter'},opportunity:{intent:kind,motive:'duty',priority:90,knowledge:policy,opensAt:0,closesAt:Number.MAX_SAFE_INTEGER,uses:1}};
  }
 }
 batches.push(b);return {batches,stewards};
}
export function seededAncestralHouse(s,seed,h){
 const rng={rng:(seed^0xc2b2ae35)>>>0},draw=n=>drawPopulation(rng,n),{batch,entity,link,fact,person,career,institution,leaderRoles,relation,work}=h;
 const regions=frontiers(s),id=regions[draw(regions.length)],location=id+'-town',slug='seeded-lineage',house='house-'+slug,head=slug+'-head',heir=slug+'-heir',surname=populationName(rng).split(' ').at(-1),elder=populationName(rng).split(' ')[0]+' '+surname,adult=populationName(rng).split(' ')[0]+' '+surname,child=populationName(rng).split(' ')[0]+' '+surname,aspect=['Safe roads and returning kin','Household provision and stewardship','Memory and community service'][draw(3)],legacy={name:elder,title:elder.split(' ')[0]+' of the '+s.world.entities[id].name+' Line',age:84+draw(7),aspect,custodian:draw(2)?'custodian-hearth':'custodian-stars',profile:['C','B','A'][draw(3)]},b=batch(),charter='fact-'+house;
 b.entities[house]=entity('house','House '+surname,'A family institution distinct from the local governing council, with an elder’s closing lifetime recorded through existing ascension laws.',[link('entity',location),link('actor',head),link('actor',heir)]);
 b.facts[charter]=fact(house,'House '+surname+' traces its recorded family service to '+elder+'. The family maintains its own treasury, voluntary faith and succession; no divine office is inherited automatically.');
 const local=s.world.entities[id].summary,service=local.includes('river marsh')?'maintaining ferry schedules and flood relief':local.includes('upland woodland')?'negotiating commons and harvest claims':local.includes('windswept plateau')?'coordinating caravan passage and winter stores':'organising harbour provisions and storm relief';
 const localHistory='fact-'+id+'-civic-history',context=[charter,'fact-'+id,...(s.world.facts[localHistory]?[localHistory]:[])];
 const headAge=48+draw(8),heirAge=21+draw(6);
 // Independent substream: additional family details must not change the
 // generated geography, wildlife, existing legacy identity or other draws.
 const familyRng={rng:(seed^0x6c8e9cf5)>>>0},fd=n=>drawPopulation(familyRng,n),gender=()=>{const x=fd(100);return x<49?'woman':x<98?'man':'nonbinary';},traits=()=>Array.from({length:5},()=>25+fd(51));
 const bio=person(b,{id:head,name:adult,location,age:headAge,story:adult+' administers the family household after years '+service+'.',traits:traits(),job:career('governance',['administration'],10,12),org:house,goal:slug+'-house-duty',share:context});
 const childBio=person(b,{id:heir,name:child,location,age:heirAge,story:child+' has experience '+service+' and is considering the household’s future independently.',traits:traits(),job:career('governance',['administration'],3,4),org:house,share:context});
 b.actors[head].living.gender=gender();b.actors[heir].living.gender=gender();
 const hereditary=local.includes('windswept plateau'),designated=hereditary||fd(3)!==0;
 b.accounts.push(house);b.stocks[house]={};b.organisations[house]=institution({...leaderRoles('House steward','Family member'),heir:{title:'Recognised heir',rank:1,permissions:[]}},[[head,'leader'],[heir,designated?'heir':'member']]);
 b.facts[charter].text+=' The household’s service centres on '+service+'. '+(hereditary?'The house follows recognised senior descent.':designated?'Its present heir was recognised for household service; office is not guaranteed.':'No successor is presently recognised.');
 if(designated)b.facts[charter].text+=' '+child+' is the recognised heir.';
 b.families[house]={law:[],organisation:house,succession:{legitimacy:['recognised'],descendantOf:head,...(hereditary?{vacancy:'seniority'}:{})}};
 b.kinship[head]={houses:[house],parents:[],birthOrder:1,legitimacy:'recognised',fact:bio};b.kinship[heir]={houses:[house],parents:[head],birthOrder:1,legitimacy:'recognised',fact:childBio};
 relation(b,head,heir,35+fd(36),30+fd(36));work(b,slug+'-house-duty',location,house,'governance','administration',['leader']);
 // A second known parent is not synonymous with marriage, office or shared
 // ancestry. Some households have one recorded parent, others two.
 const parents=[head];
 if(fd(3)!==0){
  const p=slug+'-co-parent',name=populationName(familyRng),age=heirAge+18+fd(15),story=name+' is a parent of '+child+'; their own history includes '+service+'.';
  const pf=person(b,{id:p,name,location,age,story,traits:traits(),share:context});
  b.actors[p].living.gender=gender();b.kinship[p]={houses:[],parents:[],birthOrder:1,legitimacy:'recognised',fact:pf};
  parents.push(p);b.kinship[heir].parents.push(p);relation(b,p,head,10+fd(61),20+fd(61));relation(b,p,heir,25+fd(61),25+fd(51));
 }
 // Keep the established adult child ID; vary younger siblings, their names,
 // age, gender, attitudes and whether their other parent is recorded.
 const siblings=fd(3);
 for(let i=0;i<siblings;i++){
  const a=slug+'-sibling-'+(i+1),name=populationName(familyRng,surname),age=Math.max(4,heirAge-2-i*4-fd(3)),story=name+' is a younger member of the household living among the communities concerned with '+service+'.';
  const af=person(b,{id:a,name,location,age,story,traits:traits(),share:context});
  b.actors[a].living.gender=gender();b.kinship[a]={houses:[house],parents:[...parents],birthOrder:i+2,legitimacy:'recognised',fact:af};
  relation(b,head,a,25+fd(61),20+fd(51));relation(b,heir,a,20+fd(61),20+fd(51));if(parents[1])relation(b,parents[1],a,25+fd(61),20+fd(51));
 }
 // The family knows its actual biographies, while outsiders still learn
 // them through existing disclosure/dialogue.
 const members=[head,heir,...(parents[1]?[parents[1]]:[]),...Array.from({length:siblings},(_,i)=>slug+'-sibling-'+(i+1))],bios=members.map(a=>b.kinship[a].fact);
 for(const a of members){const npc=b.actors[a].agency;b.actors[a].knowledge=[...new Set([...b.actors[a].knowledge,...bios])];npc.shareable=[...new Set([...npc.shareable,...bios])];}

 addAncestralPrelude(b,slug,house,location,head,h,legacy);
 return {batch:b,slug,legacy};
}

/** Contextual settlement authoring. These records describe existing societies,
 * not pre-resolved political decisions. All subsequent acts use normal owners. */
function seededSatellite(s,seed,id,index,h){
 const {batch,entity,link,fact,person,career,institution,leaderRoles,relation,work}=h,b=batch();
 const rng={rng:(seed^Math.imul(index+1,0x85ebca6b)^0x4f1c89a3)>>>0},d=n=>drawPopulation(rng,n),pick=a=>a[d(a.length)];
 const location=id+'-satellite',town=id+'-town',council=id+'-council',place=s.world.entities[location],name=place.name,local=s.world.entities[id].summary,origin=place.links[2].id,kingdom=s.world.entities[origin].name;
 const culture=local.includes('river marsh')?{livelihood:'ferry maintenance and grain exchange',founding:['a series of washed-out ferry landings','disagreement over bridge and mill fees','the relocation of flood-prone households'],work:['commerce','accounting'],titles:['Ferry Cooperative','Mill Association'],issue:'reliable ferry supply'}:local.includes('upland woodland')?{livelihood:'herb gardens and woodland supply',founding:['a negotiated commons boundary','the relocation of families after failed harvests','a dispute over woodland access'],work:['civil-service','relief'],titles:['Commons Fellowship','Garden Cooperative'],issue:'seasonal provision and access to commons'}:local.includes('windswept plateau')?{livelihood:'caravan supply and shelter maintenance',founding:['repeated winter convoy losses','the establishment of a protected supply road','a dispute over caravan tolls'],work:['field-service','patrol'],titles:['Road Fellowship','Provision Council'],issue:'winter stores and road access'}:{livelihood:'landing repairs and coastal commerce',founding:['storm damage to earlier quays','a relocation of fishing households','a disagreement over landing fees'],work:['commerce','accounting'],titles:['Landing Cooperative','Cargo Association'],issue:'supply during storm seasons'};
 const noble=index===0||d(3)===0,org=id+'-satellite-authority',family=org,leader=id+'-satellite-leader',member=id+'-satellite-member',surname=populationName(rng).split(' ').at(-1),orgName=noble?'House '+surname:name+' '+pick(culture.titles);
 const headName=populationName(rng,noble?surname:undefined),memberName=populationName(rng,noble?surname:undefined),headGender=pick(['woman','man']),memberGender=pick(['woman','man']),title=noble?(headGender==='woman'?'Baroness':'Baron'):'Convenor',memberTitle=noble?'Recognised heir':'Associate';
 const info='fact-'+org,history='fact-'+location+'-history',charter='fact-'+location+'-charter',settlement=location+'-civilian',market='market-'+location,food='highmere-grain',years=35+d(76),population=45+d(76),need=Math.ceil(population/10),productive=d(3)!==0,productivity=productive?13+d(10):4+d(5),buyPrice=productive?4:7;
 b.entities[org]=entity(noble?'noble-house':'organisation',orgName,noble?'A locally chartered baronial household with civil responsibilities.':'An independent association administering local supplies.',[link('entity',location),link('entity',id),link('entity',origin),link('actor',leader),link('actor',member)]);
 b.entities[settlement]=entity('settlement',name+' district','Ordinary households and finite local provisions.',[link('entity',location),link('entity',org)]);
 b.entities[market]=entity('market',name+' Exchange','A local exchange supplied by actual regional production and trade.',[link('entity',location),link('entity',settlement)]);
 const cause=pick(culture.founding);
 b.facts[history]=fact(location,name+' grew around '+culture.livelihood+' '+years+' years ago following '+cause+'. '+(noble?'A historical charter recognised '+orgName+' under the civil obligations of '+kingdom+'.':'Residents established '+orgName+' to manage shared resources without hereditary office.')+' The locality now faces '+culture.issue+'.');
 b.facts[info]=fact(org,noble?orgName+' administers the local district under an existing baronial charter. Its hereditary office does not confer an offensive cultivation licence. '+memberName+' is the currently recognised heir.':orgName+' administers local supply and civic duties through appointed members; there is no hereditary succession.');
 b.facts[charter]=fact(org,'A proposed agreement with '+s.world.entities[council].name+' concerns '+culture.issue+' and reciprocal grain access. Neither authority has accepted the new agreement.');
 const headAge=43+d(15),childAge=19+d(Math.min(9,headAge-36)),genderTraits=()=>Array.from({length:5},()=>25+d(51)),headWork=location+'-administration',memberWork=location+'-service';
 const [profession,skill]=noble?['governance','administration']:culture.work;
 const headBio=person(b,{id:leader,name:headName,location,age:headAge,story:headName+' directs '+orgName+' and considers '+culture.issue+' a priority.',traits:genderTraits(),job:career('governance',['administration'],8+d(15),8+d(14)),org,goal:headWork,share:['fact-'+location]});
 const memberBio=person(b,{id:member,name:memberName,location,age:childAge,story:memberName+(noble?' is the recognised successor but has independent ambitions.':' joined through ordinary local work.')+' Their experience concerns '+culture.livelihood+'.',traits:genderTraits(),job:career(profession,[skill],2+d(8),2+d(6)),org,goal:memberWork,share:[info,history,'fact-'+location]});
 b.actors[leader].living.gender=headGender;b.actors[member].living.gender=memberGender;
 b.accounts.push(org,settlement,market);b.stocks[org]={};b.stocks[settlement]={[food]:need*(productive?6:3)};b.stocks[market]=productive?{[food]:need*2}:{};
 b.organisations[org]=institution({...leaderRoles(title,noble?'House retainer':memberTitle),...(noble?{heir:{title:memberTitle,rank:1,permissions:[]}}:{})},[[leader,'leader'],[member,noble?'heir':'member']]);
 b.organisations[org].entryFact=info;
 if(noble){
  b.families[family]={law:[],organisation:org,succession:{legitimacy:['recognised'],descendantOf:leader,vacancy:'seniority'}};
  b.kinship[leader]={houses:[family],parents:[],birthOrder:1,legitimacy:'recognised',fact:headBio};
  b.kinship[member]={houses:[family],parents:[leader],birthOrder:1,legitimacy:'recognised',fact:memberBio};
  relation(b,leader,member,25+d(51),25+d(51));
 }else{b.organisations[org].open=true;relation(b,leader,member,5+d(41),15+d(41));}
 work(b,headWork,location,org,'governance','administration',['leader']);
 work(b,memberWork,location,org,profession,skill,[noble?'heir':'member']);
 b.civilianSettlements={[settlement]:{name,location,founder:org,food,population,storage:need*20,productivity,governance:true,fiscal:{reserveCoins:12,levyPercent:5+d(11),dailyCap:3}}};
 const quote=(kind,price)=>({location,progress:0,goods:{kind,item:food,quantity:4,price,vendor:market,cost:0,seconds:300,dc:0,uses:60,requiresKnowledge:[info]}});
 b.targets[location+'-buy']=quote('buy',buyPrice);b.targets[location+'-sell']=quote('sell',buyPrice-2);
 const order=(kind,fields,description)=>({location,progress:0,militaryRoutine:true,context:{description,seconds:300,cost:0,dc:1,uses:1,requiresKnowledge:[info],successFacts:[]},warfare:{kind,settlement,org,...fields}});
 b.targets[location+'-civic-buy']=order('purchase-provisions',{purchase:location+'-buy'},'Buy provisions for the district.');
 b.targets[location+'-civic-sell']=order('sell-provisions',{purchase:location+'-sell'},'Release available surplus provisions.');
 b.targets[location+'-civic-fund']=order('fund-settlement',{amount:20},'Fund the district treasury.');
 b.targets[location+'-civic-levy']=order('collect-levy',{amount:2},'Collect a bounded local levy.');
 b.worldEventLaws={[location+'-supply-call']:{name:name+' Provision Call',location,fact:info,settlement,condition:'provisions',threshold:need*2,duration:3*86400,response:location+'-civic-buy'}};
 const treaty=location+'-agreement',political=(at,owner,kind,extra={})=>({location:at,progress:0,political:{org:owner,kind,seconds:300,cost:0,uses:1,treaty,...extra},opportunity:{intent:kind,motive:'duty',priority:85,knowledge:charter,opensAt:0,closesAt:Number.MAX_SAFE_INTEGER,uses:1}});
 b.targets[treaty+'-propose']=political(location,org,'propose-treaty',{other:council,type:'trade',terms:'Reciprocal grain access and cooperation on '+culture.issue+'; no transfer of authority.'});
 for(const kind of ['ratify-treaty','reject-treaty'])b.targets[treaty+'-'+kind]=political(town,council,kind);
 b.targets[treaty+'-end-local']={location,progress:0,political:{org,kind:'end-treaty',seconds:300,cost:0,uses:1,treaty}};
 b.targets[treaty+'-end-council']={location:town,progress:0,political:{org:council,kind:'end-treaty',seconds:300,cost:0,uses:1,treaty}};
 // An agreement makes an actual additional quotation accessible, but only
 // after acceptance and only for its institutional members.
 b.targets[treaty+'-purchase']={...quote('buy',Math.max(1,buyPrice-1)),treatyAccess:{treaty,org:council}};
 for(const [suffix,at] of [['approach',town],['local',location]])b.targets[location+'-notice-'+suffix]={location:at,progress:0,context:{publicNotice:true,description:'Read the settlement’s history and current charter notice.',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:['fact-'+location,history,info,charter]}};
 b.targets['mana-rest-'+location]={location,progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}};
 return {batch:b,leader,settlement,charter,facts:[info,history,charter]};
}

// Culture is authored through existing world facts, independent people,
// institutions, work and political opportunities. Beliefs are not facts
// about divine existence; religious affiliation is not native enrollment.
export function seededRegionalTraditions(s,seed,h,mainEra){
 const {batch,entity,link,fact,person,career,institution,leaderRoles,relation,work}=h;
 return frontiers(s).map((id,index)=>{
  const era=regionalEra(s,seed,mainEra,id);
  const rng={rng:(seed^Math.imul(index+1,0xd168aaad)^0x53c59a1b)>>>0},d=n=>drawPopulation(rng,n),pick=x=>x[d(x.length)],b=batch();
  const town=id+'-town',village=id+'-satellite',council=id+'-council',guild=id+'-guild',org=id+'-observance',keeper=org+'-keeper',attendant=org+'-attendant',local=s.world.entities[id].summary,place=s.world.entities[town].name,hamlet=s.world.entities[village].name;
  const culture=local.includes('river marsh')?{names:['Lanterns of the Ford','Remembered Crossings'],events:['a flood separated the riverside settlements','a ferry crossing was lost during high water'],customs:['leave a lantern for returning travellers','read the names of those who helped maintain the crossings'],belief:'The river carries the remembered obligations of the living.',issue:'custody of the crossing records'}:local.includes('upland woodland')?{names:['Keepers of the First Grove','Circle of the Shared Bough'],events:['a failed harvest brought the woodland households together','a dispute over a common woodland boundary divided the settlements'],customs:['share the first garden harvest with neighbours','recite the names of former commons stewards'],belief:'The living grove remembers hospitality and broken promises.',issue:'stewardship of the commons records'}:local.includes('windswept plateau')?{names:['The Returning Road','Hearths of the High Pass'],events:['a winter convoy failed to reach the upland road','an unusually severe winter cut off the settlements'],customs:['set aside a portion of grain for stranded travellers','read the names of absent household members before winter'],belief:'A traveller’s safe return honours the ancestors who kept the roads.',issue:'custody of the winter supply registers'}:{names:['Keepers of the Returning Tide','The Shore Lantern Fellowship'],events:['a storm interrupted supply between the coastal settlements','a damaged landing forced households to share their stores'],customs:['light a shore lantern in memory of absent mariners','share provisions in remembrance of storm relief'],belief:'The returning tide symbolises the obligations of those who wait.',issue:'control of the harbour memorial registers'};
  const name=pick(culture.names),history='fact-'+id+'-shared-history',info='fact-'+org,belief=info+'-belief',rumour=info+'-rumour',dispute=info+'-dispute',charter=info+'-charter',event=pick(culture.events),custom=pick(era&&(era.culture!=='concord'||era.customCulture)?[...culture.customs,...eraCulture(era).customs]:culture.customs),years=15+d(20),contested=era?.conflict==='abundant'?d(5)!==0:era?.conflict==='scarce'?d(5)===0:d(2)===0;
  const keeperName=populationName(rng),attendantName=populationName(rng),traits=()=>Array.from({length:5},()=>25+d(51));
  b.entities[org]=entity('religious-order',name,'A local voluntary tradition concerned with remembrance, ordinary service and household provisions.',[link('entity',town),link('entity',village),link('entity',guild),link('entity',council)]);
  b.facts[history]=fact(id,years+' years before the current era, '+event+'. Households in '+place+' and '+hamlet+' coordinated relief. The later observance preserves this shared episode; the surviving registers are held by different institutions.');
  b.facts[info]=fact(org,name+' maintains a voluntary communal observance: residents may '+custom+'. '+(era&&(era.culture!=='concord'||era.customCulture)?'The fellowship debates '+eraCulture(era).pressures[index%2]+' in a society influenced by '+eraCulture(era).value+'. ':'')+'Membership and ceremony do not establish supernatural ability, patronage or divine favour.');
  b.facts[belief]={entityId:org,text:culture.belief,kind:'belief',discovery:'narrative'};
  b.facts[rumour]={entityId:org,text:'Some residents claim that an unnamed presence guided relief during the old crisis. The claim has not been verified.',kind:'rumour',discovery:'narrative'};
  b.facts[dispute]=fact(org,contested?'The fellowship and '+s.world.entities[guild].name+' dispute '+culture.issue+'. Their current leaders may pursue a settlement or formal rivalry.':'The fellowship and '+s.world.entities[guild].name+' maintain separate copies of the old registers and are discussing cooperative access.');
  b.facts[charter]=fact(org,'A proposed agreement concerns access to the historical registers and respect for independent observances. Neither side has accepted it.');
  const bio=person(b,{id:keeper,name:keeperName,location:town,age:years+22+d(10),story:keeperName+' keeps the fellowship records and remembers the consequences of the old crisis through personal and household accounts.',traits:traits(),job:career('ritual-service',['ritual'],8,9),org,goal:org+'-work',share:[history,info,belief,dispute,charter]});
  const junior=person(b,{id:attendant,name:attendantName,location:town,age:19+d(10),story:attendantName+' helps maintain the records and provision store, with an interest in the differing accounts of the past.',traits:traits(),job:career('ritual-service',['ritual'],2,3),org,goal:org+'-work',share:[info,belief,rumour]});
  const a=b.actors[keeper],j=b.actors[attendant];
  const gender=()=>{const n=d(100);return n<49?'woman':n<98?'man':'nonbinary';};
  a.living.gender=gender();j.living.gender=gender();relation(b,keeper,attendant,20+d(51),25+d(51));
  b.accounts.push(org);b.stocks[org]={'highmere-grain':12+d(13)};
  b.organisations[org]=institution(leaderRoles('Observance keeper','Attendant'),[[keeper,'leader'],[attendant,'member']]);b.organisations[org].open=true;b.organisations[org].entryFact=info;
  work(b,org+'-work',town,org,'ritual-service','ritual',['leader','member']);
  b.targets[org+'-join']={location:town,progress:0,organisation:{id:org,kind:'join',seconds:120,cost:0,uses:40}};
  for(const [suffix,at] of [['town',town],['village',village]])b.targets[org+'-notice-'+suffix]={location:at,progress:0,context:{publicNotice:true,description:'Read the local history and observance notice.',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:[history,info,dispute]}};
  for(const [key,npc,topic] of [['belief',keeper,belief],['rumour',attendant,rumour]])b.targets[org+'-ask-'+key]={location:town,progress:0,social:{npc,kind:'request-knowledge',topic,seconds:180}};
  // The fellowship's grain is an actual finite stock. A local official may
  // purchase it into the granary in response to the existing supply call.
  const buy=org+'-provisions',settlement=id+'-civilian',civicInfo='fact-'+settlement;
  b.targets[buy]={location:town,progress:0,goods:{kind:'buy',item:'highmere-grain',quantity:4,price:3,vendor:org,cost:0,seconds:300,dc:0,uses:20,requiresKnowledge:[info]}};
  b.targets[org+'-civic-purchase']={location:town,progress:0,militaryRoutine:true,context:{description:'Buy provisions from the fellowship for the public granary.',dc:1,cost:0,seconds:300,uses:1,requiresKnowledge:[info,civicInfo],successFacts:[]},warfare:{kind:'purchase-provisions',settlement,org:council,purchase:buy}};
  const treaty=org+'-accord',political=(owner,kind,extra)=>({location:town,progress:0,political:{org:owner,kind,seconds:300,cost:0,uses:1,...extra}});
  b.targets[treaty+'-propose']=political(org,'propose-treaty',{treaty,other:guild,type:contested?'truce':'trade',terms:'Independent access to historical records and mutual respect for local observance; no transfer of office or faith.'});
  for(const kind of ['ratify-treaty','reject-treaty']){
   const t=political(guild,kind,{treaty});t.opportunity={intent:kind,motive:'duty',priority:90,knowledge:charter,opensAt:0,closesAt:Number.MAX_SAFE_INTEGER,uses:1};b.targets[treaty+'-'+kind]=t;
  }
  if(contested){
   b.targets[org+'-rivalry']=political(org,'declare-rivalry',{other:guild});
   // The present keeper may prefer confrontation; this is a motive, not
   // a pre-resolved political state or a universal cultural rule.
   if(a.agency.personality.ambition>a.agency.personality.compassion)a.agency.goals.push({id:'record-rivalry',intent:'declare-rivalry',targetId:org+'-rivalry',motive:'growth',priority:85,repeat:false,done:false});
  }
  a.agency.goals.push({id:'negotiate-records',intent:'propose-treaty',targetId:treaty+'-propose',motive:'duty',priority:80,repeat:false,done:false});
  const counterpart=id+'-guildmaster',steward=id+'-steward',villageLeader=id+'-satellite-leader';
  return {batch:b,keeper,attendant,org,history,info,belief,rumour,dispute,charter,contested,contacts:{[counterpart]:[history,info,dispute,charter],[steward]:[history,info,dispute],[villageLeader]:[history,info]},counterpart};
 });
}
