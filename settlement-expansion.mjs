// Atomic settlement introduction, with finite assets transferred from an
// existing exchange. Neither geography nor opening wealth is invented by trade.
import {populationInputs} from './population.mjs';
import {regionAt,worldAnnihilated,terrainCondition} from './world-scope.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),only=(o,k)=>rec(o)&&Object.keys(o).every(x=>k.includes(x)),id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x),int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
const regions=['valedorn','asteria','dravaryn','lythria','elaris'];
const types={
 farming:{names:['Alderfield','Barleycross','Greenford','Wheatbrook'],culture:'Seasonal field labour, communal granaries and market-day gatherings.'},
 artisan:{names:['Glassbrook','Emberford','Stonebridge','Copperwell'],culture:'Workshop apprenticeships, craft traditions and cooperative supply purchases.'},
 coastal:{names:['Saltbrook','Reedhaven','Pearlford','Gullcross'],culture:'Waterborne commerce, seasonal cargo work and shared navigational customs.'},
 woodland:{names:['Fernwell','Briarbrook','Mossford','Willowcross'],culture:'Woodland stewardship, herb gathering and locally negotiated use of forest resources.'}
};
function draw(s,n){s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;return Math.floor(s.rng/4294967296*n);}
const label=(v,max)=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
const localSupplier=(s,source,hub)=>!!s.world?.entities[source]&&(s.world.entities[source].links.some(l=>l.kind==='entity'&&l.id===hub)||Object.values(s.targets).some(t=>t.location===hub&&t.goods?.vendor===source));
export function expandSettlement(s,p,register){
 if(!only(p,['region','type','item','residents','hub','source','name','culture','profession','skill','civic'])||!id(p.region)||!id(p.type)||!id(p.item)||!int(p.residents,2,5)||!own(s.goods?.items,p.item)||!['material','food'].includes(s.goods.items[p.item].kind)||s.goods.items[p.item].creationRecord)throw Error('invalid settlement expansion');
 const contextual=own(p,'hub')||own(p,'source'),hub=p.hub??p.region+'-capital',source=p.source??'market-'+p.region,scope=regionAt(s,hub),professionId=p.profession??'commerce',skill=p.skill??'accounting';
 if(contextual?(!id(p.hub)||!id(p.source)||scope!==p.region||!localSupplier(s,source,hub)):!regions.includes(p.region))throw Error('invalid settlement supply geography');
 if(scope&&(worldAnnihilated(s,scope)||terrainCondition(s,scope)===0))throw Error('settlement ground unavailable');
 if(!s.economy?.professions?.[professionId]?.skills.includes(skill)||own(p,'profession')!==own(p,'skill')||!own(types,p.type)&&(!contextual||!p.name||!p.culture)||own(p,'name')&&!label(p.name,100)||own(p,'culture')&&!label(p.culture,1000))throw Error('invalid settlement community');
 const place='settlement-'+s.revision,shop=place+'-exchange',notice='fact-'+place,kind=types[p.type],name=p.name??kind.names[draw(s,kind.names.length)]+' '+s.revision,culture=p.culture??kind.culture,seconds=3600+draw(s,5)*1800;
 if(!own(s.world?.entities,hub)||!own(s.world.entities,p.region)||!own(s.goods.stocks,source)||(s.goods.stocks[source][p.item]??0)<4||(s.economy.balances[source]??0)<20||own(s.world.entities,place))throw Error('settlement supplies unavailable');
 const civic=p.civic,cohort=place+'-civilians';
 // A civic founding is optional for legacy introductions. Its anonymous residents
 // are additional to the named actors; provisions and treasury come from real assets.
 if(own(p,'civic')&&(!only(civic,['founder','population','food','storage','productivity','provisions','coins','fiscal','funding','levy'])||!id(civic.founder)||!id(civic.food)||!own(s.organisations,civic.founder)||s.goods.items[civic.food]?.kind!=='food'||!int(civic.population,1,1000000)||!int(civic.storage,1,1000000000)||!int(civic.productivity,1,100)||!int(civic.provisions,0,civic.storage)||!int(civic.coins,0,Number.MAX_SAFE_INTEGER-20)||(s.goods.stocks[source][civic.food]??0)<civic.provisions+(civic.food===p.item?4:0)||s.economy.balances[source]-20<civic.coins||own(civic,'fiscal')&&(!only(civic.fiscal,['reserveCoins','levyPercent','dailyCap'])||!int(civic.fiscal.reserveCoins,0,Number.MAX_SAFE_INTEGER)||!int(civic.fiscal.levyPercent,1,25)||!int(civic.fiscal.dailyCap,1,1000000000)||!own(s.economy.balances,civic.founder))))throw Error('civilian founding supplies unavailable');
 if(civic&&((own(civic,'funding')||own(civic,'levy'))&&!civic.fiscal||own(civic,'funding')&&!int(civic.funding,1,1000000000)||own(civic,'levy')&&!int(civic.levy,1,civic.fiscal?.dailyCap??0)))throw Error('invalid civic fiscal orders');
 const entity=(kind,name,summary,links)=>({kind,name,summary,links}),link=id=>({kind:'entity',id}),fact={entityId:place,text:name+' is a '+p.type+' settlement connected to '+s.world.entities[hub].name+'. '+culture+' Its exchange offers paid '+skill+' apprenticeships and finite trade.',kind:'fact',discovery:'narrative'};
 const route=(from,to,hidden=false)=>({location:from,progress:0,travel:{to,seconds,cost:0,requires:['walk'],...(hidden?{concealed:true,knowledge:notice}:{})}});
 const trade=(location,kind,vendor,price,item=p.item)=>({location,progress:0,goods:{kind,vendor,price,item,quantity:2,cost:0,seconds:300,dc:0,uses:12,requiresKnowledge:[notice]}});
 const profession=(kind,extra)=>({location:place,progress:0,profession:{kind,profession:professionId,minimumCP:0,cost:0,seconds:3600,dc:1,cp:1,uses:30,requiresSkills:[],requiresQualifications:[],wage:1,fee:0,employer:shop,reputation:1,...extra}});
 const targets={
 [place+'-enter']:route(hub,place,true),[place+'-return']:route(place,hub),
 [place+'-supply']:trade(hub,'buy',source,3),[place+'-deliver']:trade(place,'sell',shop,5),[place+'-buy']:trade(place,'buy',shop,6),
 [place+'-apprentice']:profession('apprentice',{skill,development:{skills:[skill],challenge:40}}),
 [place+'-work']:profession('work',{requiresSkills:[skill],development:{skills:[skill],challenge:55}})
 };
 // Fiscal civic districts use the existing protected-reserve trade orders.
 // A distinct staple has its own real supply route rather than consuming the
 // settlement's trade speciality as if it were food.
 let foodRoute=null,eventLaws;
 if(civic?.fiscal){
  const separate=civic.food!==p.item,feed=separate?place+'-food-buy':place+'-buy',deliver=separate?place+'-food-deliver':place+'-deliver',supply=separate?place+'-food-supply':place+'-supply';
  if(separate){targets[feed]=trade(place,'buy',shop,6,civic.food);targets[deliver]=trade(place,'sell',shop,5,civic.food);targets[supply]=trade(hub,'buy',source,3,civic.food);foodRoute={buy:supply,sell:deliver,margin:2};}
  const order=(kind,fields,description)=>({location:place,progress:0,militaryRoutine:true,context:{description,seconds:300,cost:0,dc:1,uses:1,requiresKnowledge:[notice],successFacts:[]},warfare:{kind,settlement:cohort,org:civic.founder,...fields}});
  targets[place+'-civic-buy']=order('purchase-provisions',{purchase:feed},'Purchase provisions for the public granary.');
  targets[place+'-civic-sell']=order('sell-provisions',{purchase:deliver},'Release surplus above the protected reserve.');
  // Explicit public finance orders use the same treasury owner as all
  // other districts. A charter does not itself transfer a single coin.
  if(civic.funding)targets[place+'-civic-fund']=order('fund-settlement',{amount:civic.funding},'Allocate institutional funds to the communal treasury.');
  if(civic.levy)targets[place+'-civic-levy']=order('collect-levy',{amount:civic.levy},'Collect a limited levy only when reserves and confidence permit.');
  eventLaws={[place+'-provision-call']:{name:name+' Provisioning Call',location:place,fact:notice,settlement:cohort,condition:'provisions',threshold:Math.min(civic.storage-1,Math.ceil(civic.population/10)*2),duration:3*86400,response:place+'-civic-buy'}};
 }
 register(s,{entities:{[place]:entity('settlement',name,culture,[link(p.region),link(hub)]),[shop]:entity('market',name+' Exchange','Finite local stock and employment.',[link(place)]),...(civic?{[cohort]:entity('organisation',name+' Civil Community','Local civilian community and communal provisions.',[link(place),link(civic.founder)])}:{})},facts:{[notice]:fact},accounts:[shop,...(civic?[cohort]:[])],stocks:{[shop]:{},...(civic?{[cohort]:{}}:{})},...(civic?{civilianSettlements:{[cohort]:{name,location:place,founder:civic.founder,food:civic.food,population:civic.population,storage:civic.storage,productivity:civic.productivity,governance:true,...(civic.fiscal?{fiscal:civic.fiscal}:{})}}}:{}),targets,...(eventLaws?{worldEventLaws:eventLaws}:{}),...(scope?{regionalLocations:{[place]:scope}}:{})});
 // Use the same generator and native registration, not a duplicate actor store.
 const pop=populationInputs(s,{location:place,count:p.residents,knownFacts:[notice],...(contextual?{race:'random'}:{})});
 for(const [i,[a,x]] of Object.entries(pop.batch.actors).entries()){
  x.agency.shareable.push(notice);
  x.agency.goals.push({id:'local-apprenticeship',intent:'apprentice',targetId:place+'-apprentice',motive:'growth',priority:95,repeat:false,done:false});
  if(i===0)x.agency.livelihood={coinReserve:0,stock:{},opportunities:{[place+'-work']:notice,[place+'-supply']:notice,[place+'-deliver']:notice},commerce:[{buy:place+'-supply',sell:place+'-deliver',margin:2}]};
  else if(i===1&&foodRoute)x.agency.livelihood={coinReserve:0,stock:{},opportunities:{[place+'-work']:notice,[foodRoute.buy]:notice,[foodRoute.sell]:notice},commerce:[foodRoute]};
  else x.agency.goals.push({id:'local-duty',intent:'work',targetId:place+'-work',motive:'duty',priority:75,repeat:true,done:false,cooldown:86400});
 }
 register(s,pop.batch);Object.assign(s.populationOrigins??={},pop.records);
 s.economy.balances[source]-=20;s.economy.balances[shop]=20;
 s.goods.stocks[source][p.item]-=4;if(!s.goods.stocks[source][p.item])delete s.goods.stocks[source][p.item];s.goods.stocks[shop][p.item]=4;
 if(civic){s.economy.balances[source]-=civic.coins;s.economy.balances[cohort]=civic.coins;if(civic.provisions){s.goods.stocks[source][civic.food]-=civic.provisions;if(!s.goods.stocks[source][civic.food])delete s.goods.stocks[source][civic.food];s.goods.stocks[cohort][civic.food]=civic.provisions;}}
 const record={region:p.region,type:p.type,hub,source,shop,item:p.item,fact:notice,residents:Object.keys(pop.records),revision:s.revision,time:s.time,seconds,...(contextual?{contextual:true}:{})};
 (s.expandedSettlements??={})[place]=record;return {settlement:place,name,residents:record.residents,openingTransfer:{from:source,to:shop,coins:20,item:p.item,quantity:4},...(civic?{civilianSettlement:cohort,civicTransfer:{from:source,to:cohort,coins:civic.coins,item:civic.food,quantity:civic.provisions}}:{})};
}
export function validateSettlements(s){
 if(own(s,'expandedSettlements')&&!rec(s.expandedSettlements))throw Error('invalid settlements');
 for(const [place,r] of Object.entries(s.expandedSettlements??{})){
  const enter=s.targets[place+'-enter'],exit=s.targets[place+'-return'];
  if(!id(place)||!only(r,['region','type','hub','source','shop','item','fact','residents','revision','time','seconds','contextual'])||own(r,'contextual')&&r.contextual!==true||(r.contextual?(!id(r.type)||regionAt(s,r.hub)!==r.region||regionAt(s,place)!==r.region||!localSupplier(s,r.source,r.hub)):!regions.includes(r.region)||!own(types,r.type)||r.hub!==r.region+'-capital'||r.source!=='market-'+r.region)||r.shop!==place+'-exchange'||s.world?.entities[place]?.kind!=='settlement'||s.world.facts[r.fact]?.entityId!==place||!own(s.goods?.stocks,r.shop)||!own(s.economy?.balances,r.shop)||!own(s.goods.items,r.item)||!int(r.revision,1,s.revision)||!int(r.time,0,s.time)||!int(r.seconds,3600,10800)||enter?.location!==r.hub||enter.travel?.to!==place||enter.travel?.knowledge!==r.fact||enter.travel?.seconds!==r.seconds||exit?.location!==place||exit.travel?.to!==r.hub||!Array.isArray(r.residents)||r.residents.length<2||r.residents.length>5||new Set(r.residents).size!==r.residents.length||r.residents.some(a=>s.populationOrigins?.[a]?.location!==place||s.populationOrigins[a].revision!==r.revision))throw Error('invalid expanded settlement');
 }
}
export function settlementView(s,a){
 const actor=s.actors[a],list=Object.entries(s.expandedSettlements??{}).filter(([,r])=>actor.knowledge.includes(r.fact)).map(([id,r])=>({id,name:s.world.entities[id].name,region:r.region,type:r.type,hub:r.hub,travelSeconds:r.seconds,...(actor.location===id?{exchange:r.shop,stock:s.goods.stocks[r.shop][r.item]??0,item:r.item,buy:id+'-buy',apprentice:id+'-apprentice',work:id+'-work'}:{})}));return list.length?{settlements:list}:{};
}
