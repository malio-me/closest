// Atomic settlement introduction, with finite assets transferred from an
// existing exchange. Neither geography nor opening wealth is invented by trade.
import {populationInputs} from './population.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),only=(o,k)=>rec(o)&&Object.keys(o).every(x=>k.includes(x)),id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x),int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
const regions=['valedorn','asteria','dravaryn','lythria','elaris'];
const types={
 farming:{names:['Alderfield','Barleycross','Greenford','Wheatbrook'],culture:'Seasonal field labour, communal granaries and market-day gatherings.'},
 artisan:{names:['Glassbrook','Emberford','Stonebridge','Copperwell'],culture:'Workshop apprenticeships, craft traditions and cooperative supply purchases.'},
 coastal:{names:['Saltbrook','Reedhaven','Pearlford','Gullcross'],culture:'Waterborne commerce, seasonal cargo work and shared navigational customs.'},
 woodland:{names:['Fernwell','Briarbrook','Mossford','Willowcross'],culture:'Woodland stewardship, herb gathering and locally negotiated use of forest resources.'}
};
function draw(s,n){s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;return Math.floor(s.rng/4294967296*n);}
export function expandSettlement(s,p,register){
 if(!only(p,['region','type','item','residents'])||!regions.includes(p.region)||!own(types,p.type)||!id(p.item)||!int(p.residents,2,5)||!own(s.goods?.items,p.item)||!['material','food'].includes(s.goods.items[p.item].kind)||s.goods.items[p.item].creationRecord||!s.economy?.professions?.commerce?.skills.includes('accounting'))throw Error('invalid settlement expansion');
 const hub=p.region+'-capital',source='market-'+p.region,place='settlement-'+s.revision,shop=place+'-exchange',notice='fact-'+place,kind=types[p.type],name=kind.names[draw(s,kind.names.length)]+' '+s.revision,seconds=3600+draw(s,5)*1800;
 if(!own(s.world?.entities,hub)||!own(s.world.entities,p.region)||!own(s.goods.stocks,source)||(s.goods.stocks[source][p.item]??0)<4||(s.economy.balances[source]??0)<20||own(s.world.entities,place))throw Error('settlement supplies unavailable');
 const entity=(kind,name,summary,links)=>({kind,name,summary,links}),link=id=>({kind:'entity',id}),fact={entityId:place,text:name+' is a '+p.type+' settlement connected to '+s.world.entities[hub].name+'. '+kind.culture+' Its exchange offers paid accounting apprenticeships and finite trade.',kind:'fact',discovery:'narrative'};
 const route=(from,to,hidden=false)=>({location:from,progress:0,travel:{to,seconds,cost:0,requires:['walk'],...(hidden?{concealed:true,knowledge:notice}:{})}});
 const trade=(location,kind,vendor,price)=>({location,progress:0,goods:{kind,vendor,price,item:p.item,quantity:2,cost:0,seconds:300,dc:0,uses:12,requiresKnowledge:[notice]}});
 const profession=(kind,extra)=>({location:place,progress:0,profession:{kind,profession:'commerce',minimumCP:0,cost:0,seconds:3600,dc:1,cp:1,uses:30,requiresSkills:[],requiresQualifications:[],wage:1,fee:0,employer:shop,reputation:1,...extra}});
 const targets={
 [place+'-enter']:route(hub,place,true),[place+'-return']:route(place,hub),
 [place+'-supply']:trade(hub,'buy',source,3),[place+'-deliver']:trade(place,'sell',shop,5),[place+'-buy']:trade(place,'buy',shop,6),
 [place+'-apprentice']:profession('apprentice',{skill:'accounting',development:{skills:['accounting'],challenge:40}}),
 [place+'-work']:profession('work',{requiresSkills:['accounting'],development:{skills:['accounting'],challenge:55}})
 };
 register(s,{entities:{[place]:entity('settlement',name,kind.culture,[link(p.region),link(hub)]),[shop]:entity('market',name+' Exchange','Finite local stock and employment.',[link(place)])},facts:{[notice]:fact},accounts:[shop],stocks:{[shop]:{}},targets});
 // Use the same generator and native registration, not a duplicate actor store.
 const pop=populationInputs(s,{location:place,count:p.residents});
 for(const [i,[a,x]] of Object.entries(pop.batch.actors).entries()){
  x.knowledge.push(notice);x.agency.shareable.push(notice);
  x.agency.goals.push({id:'local-apprenticeship',intent:'apprentice',targetId:place+'-apprentice',motive:'growth',priority:95,repeat:false,done:false});
  if(i===0)x.agency.livelihood={coinReserve:0,stock:{},opportunities:{[place+'-work']:notice,[place+'-supply']:notice,[place+'-deliver']:notice},commerce:[{buy:place+'-supply',sell:place+'-deliver',margin:2}]};
  else x.agency.goals.push({id:'local-duty',intent:'work',targetId:place+'-work',motive:'duty',priority:75,repeat:true,done:false,cooldown:86400});
 }
 register(s,pop.batch);Object.assign(s.populationOrigins??={},pop.records);
 s.economy.balances[source]-=20;s.economy.balances[shop]=20;
 s.goods.stocks[source][p.item]-=4;if(!s.goods.stocks[source][p.item])delete s.goods.stocks[source][p.item];s.goods.stocks[shop][p.item]=4;
 const record={region:p.region,type:p.type,hub,source,shop,item:p.item,fact:notice,residents:Object.keys(pop.records),revision:s.revision,time:s.time,seconds};
 (s.expandedSettlements??={})[place]=record;return {settlement:place,name,residents:record.residents,openingTransfer:{from:source,to:shop,coins:20,item:p.item,quantity:4}};
}
export function validateSettlements(s){
 if(own(s,'expandedSettlements')&&!rec(s.expandedSettlements))throw Error('invalid settlements');
 for(const [place,r] of Object.entries(s.expandedSettlements??{})){
  const enter=s.targets[place+'-enter'],exit=s.targets[place+'-return'];
  if(!id(place)||!only(r,['region','type','hub','source','shop','item','fact','residents','revision','time','seconds'])||!regions.includes(r.region)||!own(types,r.type)||r.hub!==r.region+'-capital'||r.source!=='market-'+r.region||r.shop!==place+'-exchange'||s.world?.entities[place]?.kind!=='settlement'||s.world.facts[r.fact]?.entityId!==place||!own(s.goods?.stocks,r.shop)||!own(s.economy?.balances,r.shop)||!own(s.goods.items,r.item)||!int(r.revision,1,s.revision)||!int(r.time,0,s.time)||!int(r.seconds,3600,10800)||enter?.location!==r.hub||enter.travel?.to!==place||enter.travel?.knowledge!==r.fact||enter.travel?.seconds!==r.seconds||exit?.location!==place||exit.travel?.to!==r.hub||!Array.isArray(r.residents)||r.residents.length<2||r.residents.length>5||new Set(r.residents).size!==r.residents.length||r.residents.some(a=>s.populationOrigins?.[a]?.location!==place||s.populationOrigins[a].revision!==r.revision))throw Error('invalid expanded settlement');
 }
}
export function settlementView(s,a){
 const actor=s.actors[a],list=Object.entries(s.expandedSettlements??{}).filter(([,r])=>actor.knowledge.includes(r.fact)).map(([id,r])=>({id,name:s.world.entities[id].name,region:r.region,type:r.type,hub:r.hub,travelSeconds:r.seconds,...(actor.location===id?{exchange:r.shop,stock:s.goods.stocks[r.shop][r.item]??0,item:r.item,buy:id+'-buy',apprentice:id+'-apprentice',work:id+'-work'}:{})}));return list.length?{settlements:list}:{};
}
