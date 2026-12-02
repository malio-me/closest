// Seeded civilisation content, using ordinary civilian, goods, political
// and ancestral owners. Opening stocks are finite assets; later exchanges
// and all native events must resolve through the engine.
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
  // A producer must be able to replenish its exchange even when the
  // district is solvent. Preserve the existing protected surplus floor.
  if(i===0)b.targets[id+'-civic-sell'].context.uses=100;
  b.targets[id+'-civic-fund']=order('fund-settlement',{amount:30},'Fund the public treasury.');
  b.targets[id+'-civic-levy']=order('collect-levy',{amount:2},'Collect a limited levy when reserves and confidence permit.');
  b.targets[id+'-civic-notice']={location,progress:0,context:{publicNotice:true,description:'Read the public granary and historical charter notice.',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:[info,history]}};
  b.worldEventLaws={[id+'-supply-call']:{name:name+' Provisioning Call',location,fact:info,settlement,condition:'provisions',threshold:need*2,duration:3*86400,response:id+'-civic-buy'}};
  stewards[id+'-steward']={settlement,facts:[info,history,'fact-'+id+'-charter']};
  batches.push(b);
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
 const bio=person(b,{id:head,name:adult,location,age:48+draw(8),story:adult+' administers the family household after years of local public service.',traits:[65,80,60,75,55],job:career('governance',['administration'],10,12),org:house,goal:slug+'-house-duty',share:[charter]});
 const childBio=person(b,{id:heir,name:child,location,age:21+draw(6),story:child+' is a younger family member considering the household’s future independently.',traits:[80,65,55,60,70],job:career('governance',['administration'],3,4),org:house,share:[charter]});
 b.accounts.push(house);b.stocks[house]={};b.organisations[house]=institution(leaderRoles('House steward','Family member'),[[head,'leader'],[heir,'member']]);
 b.families[house]={law:[],organisation:house,succession:{legitimacy:['recognised'],descendantOf:head}};
 b.kinship[head]={houses:[house],parents:[],birthOrder:1,legitimacy:'recognised',fact:bio};b.kinship[heir]={houses:[house],parents:[head],birthOrder:1,legitimacy:'recognised',fact:childBio};
 relation(b,head,heir,45,45);work(b,slug+'-house-duty',location,house,'governance','administration',['leader']);
 addAncestralPrelude(b,slug,house,location,head,h,legacy);
 return {batch:b,slug,legacy};
}
