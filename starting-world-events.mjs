// A local shortage opens a finite paid delivery, using actual exchange stock.
export function eventBatch(h){
 const {batch,entity,fact,link}=h,b=batch();
 const market='market-valedorn',location='valedorn-capital',item='highmere-grain',key='highmere-shortage',info='fact-'+key,response='highmere-emergency-delivery';
 b.entities[key]=entity('event-notice','Highmere Emergency Grain Order','A standing public notice describing a conditional relief purchase.',[link('entity',market)]);
 b.facts[info]=fact(key,'The Highmere exchange opens a limited emergency grain order when its available grain falls to eight units or fewer. The first successful delivery of two units within three days receives eight coins from its real treasury.');
 b.targets[response]={location,progress:0,goods:{kind:'sell',cost:0,seconds:300,dc:0,uses:1,item,quantity:2,vendor:market,price:8,requiresKnowledge:[info]}};
 b.worldEventLaws={[key]:{name:'Highmere Emergency Grain Order',location,fact:info,stockOwner:market,item,threshold:8,duration:259200,response}};
 const npc='merchant-grain-road';
 b.targets['read-'+key]={location,progress:0,social:{npc,kind:'request-knowledge',topic:info,seconds:60}};
 return {b,npc,info};
}

// Local service definitions reuse the existing settlement, institution,
// profession, market, event and ordinary action owners.
export function stonepineServiceBatch(h){
 const {entity,link,fact}=h,settlement='ironwatch-relief-district',org='power-passkeepers',location='dravaryn-capital',market='market-dravaryn',food='highmere-grain',material='tidehaven-salt',info='fact-ironwatch-relief-district',event='ironwatch-sanitation-call',service='ironwatch-sanitation',purchase='ironwatch-sanitation-supply-quote',provisions='ironwatch-provision-quote';
 const order=(kind,fields,description,seconds=300)=>({location,progress:0,militaryRoutine:true,context:{description,seconds,cost:0,dc:1,uses:1,requiresKnowledge:[info],successFacts:[]},warfare:{kind,settlement,org,...fields}});
 const quote=(item,quantity,price)=>({location,progress:0,goods:{kind:'buy',item,quantity,price,vendor:market,cost:0,seconds:300,dc:0,uses:24,requiresKnowledge:[info]}});
 const inputs={
  entities:{[settlement]:entity('settlement','Ironwatch Relief District','A small shelter district entrusted to the Stonepine Relief Fellowship, dependent on local production and incoming provisions.',[link('entity',location),link('entity',org),link('entity',market)])},
  facts:{[info]:fact(settlement,'The Fellowship administers a shelter district. Its members can qualify in civil service to earn four coins for daily sanitation work using two units of salt. Authorised stewards may fund the district, purchase supplies and grain, or collect a limited levy only when reserves permit. A public sanitation call opens when recorded grievances reach six. A separate return-and-resettlement call opens if at least ten residents are displaced; an authorised steward may resettle five residents when shelter, stability and food permit. A provisioning call opens when the district has five or fewer units of grain; ordinary authorised purchases and deliveries remain available independently of the call.')},
  accounts:[settlement],stocks:{[settlement]:{[food]:20,[material]:4}},
  civilianSettlements:{[settlement]:{name:'Ironwatch Relief District',location,founder:org,food,population:100,storage:200,productivity:5,governance:true,fiscal:{reserveCoins:20,levyPercent:10,dailyCap:5}}},
  targets:{
   'read-ironwatch-relief-notice':{location,progress:0,context:{publicNotice:true,description:'Read the shelter district’s public relief and provisioning notice.',seconds:60,cost:0,dc:1,uses:1,requiresKnowledge:[],successFacts:[info]}},
   [service]:order('civic-service',{service:'sanitation',credential:{profession:'civil-service',qualification:'civil-service-competency'},item:material,amount:2,wage:4},'Perform the shelter district sanitation duties.',1800),
   [purchase]:quote(material,2,3),
   [provisions]:quote(food,2,7),
   'ironwatch-resettle':order('resettle',{count:5},'Arrange the safe return of five displaced residents.',1800),
   'ironwatch-fund-district':order('fund-settlement',{amount:30},'Fund the district treasury.'),
   'ironwatch-district-levy':order('collect-levy',{amount:2},'Collect a limited district levy.'),
   'ironwatch-buy-provisions':order('purchase-provisions',{purchase:provisions},'Purchase locally available imported grain for the district.'),
   'ironwatch-buy-sanitation-supplies':order('purchase-service-supplies',{purchase,serviceOrder:service},'Purchase sanitation materials for the district.')
  },
  worldEventLaws:{[event]:{name:'Ironwatch Shelter Sanitation Call',location,fact:info,settlement,threshold:6,duration:3*86400,response:service},'ironwatch-return-call':{name:'Ironwatch Return and Resettlement Call',location,fact:info,settlement,condition:'displacement',threshold:10,duration:7*86400,response:'ironwatch-resettle'},'ironwatch-provision-call':{name:'Ironwatch Provisioning Call',location,fact:info,settlement,condition:'provisions',threshold:5,duration:3*86400,response:'ironwatch-buy-provisions'}}
 };
 return {inputs,info,settlement,actors:[org+'-leader',org+'-worker']};
}
