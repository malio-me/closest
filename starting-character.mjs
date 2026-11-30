import {racialProfile,validSubtype,validMixedHeritage} from './species.mjs';
import {houseHeritages} from './starting-world-heritage.mjs';
import {transmitNewDescendants} from './families.mjs';
import {generateInitialInheritance} from './inheritance.mjs';
import {nativePool} from './world-inheritance.mjs';
import {registerBackgrounds} from './character-history.mjs';
import {drawPopulation,populationName} from './population.mjs';
import {mortalCommunities,YEAR} from './starting-world-data.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const origins=['commoner','prospective-scholar','noble-descendant','experienced-worker'];
const disciplines=['none','arcane','runic','soul','dimensional','transmutation','covenant','martial','mysticism'];
// Fresh identity choices use the existing saved RNG, before world registration.
const localCareers=region=>[...new Map([{profession:'scholarship',skill:'research'},...mortalCommunities.filter(c=>c.region===region).map(({profession,skill})=>({profession,skill}))].map(x=>[x.profession+':'+x.skill,x])).values()];
export function resolveStartingIdentity({playerName,region,playerAge,seed,creation},regions){
 const rng={rng:seed},choose=xs=>xs[drawPopulation(rng,xs.length)];
 if(creation!==undefined&&!rec(creation))throw Error('invalid character creation');
 if(creation)creation=structuredClone(creation);
 const randomAll=creation?.randomize===true;
 if(randomAll){
  delete creation.randomize;
  playerName??='random';region??='random';playerAge??='random';
  for(const key of ['origin','race','discipline','upbringing','gender','persona'])creation[key]??='random';
  if(creation.subtype!==undefined||creation.mixedHeritage!==undefined)if(creation.race==='random')throw Error('random race requires unspecified ancestry');
 }
 region??='valedorn';playerAge??=18;
 if(region==='random')region=choose(regions).id;
 if(!regions.some(r=>r.id===region))throw Error('invalid starting identity');
 if(playerName==='random')playerName=populationName(rng);
 if(creation?.race==='random'){
  if(creation.subtype!==undefined||creation.mixedHeritage!==undefined)throw Error('random race requires unspecified ancestry');
  if(creation.origin==='noble-descendant'||creation.house)creation.race='human';
  else {const local=choose([null,null,...mortalCommunities.filter(c=>c.region===region)]);creation.race=local?.resident.race??'human';if(local?.resident.subtype)creation.subtype=local.resident.subtype;}
 }
 const profile=racialProfile(creation?.race??'human');if(!profile)throw Error('invalid starting race');
 if(playerAge==='random'){
  const min=profile.adultYears+(creation?.origin==='experienced-worker'||creation?.profession?2:0);
  const max=creation?.origin==='noble-descendant'||creation?.house?27:Math.min(profile.typicalLifespan-1,min+30);
  if(max<min)throw Error('invalid starting lineage or parental age');
  playerAge=min+drawPopulation(rng,max-min+1);
 }
 if(creation?.origin==='random'){
  const choices=['commoner','prospective-scholar',...(playerAge>=profile.adultYears+2?['experienced-worker']:[])];
  if((creation.race??'human')==='human'&&!creation.mixedHeritage&&playerAge>=18&&playerAge<=27&&drawPopulation(rng,100)<2)choices.push('noble-descendant');
  creation.origin=creation.house?'noble-descendant':creation.profession?'experienced-worker':choose(choices);
 }
 if(creation?.origin==='noble-descendant'&&creation.house===undefined)creation.house='house-'+choose(regions.find(r=>r.id===region).houses)[0];
 if(creation?.discipline==='random')creation.discipline=creation.origin==='noble-descendant'?'none':choose(randomAll?['none','none','none',...disciplines]:disciplines);
 if(creation?.gender==='random')creation.gender=choose(['woman','man','nonbinary']);
 if(creation?.persona==='random')creation.persona={traits:[choose(['curious','reserved','outgoing','patient']),choose(['practical','idealistic','cautious','determined'])],speech:choose(['Direct','Measured','Warm']),autonomy:'manual'};
 if(creation?.upbringing==='random')creation.upbringing=choose(regions).id;
 if(creation?.origin==='experienced-worker'&&(creation.profession===undefined||creation.profession==='random')){const job=choose(localCareers(region));creation.profession=job.profession;creation.skill??=job.skill;}
 if(creation?.origin==='experienced-worker'&&creation.skill===undefined)creation.skill=localCareers(region).find(x=>x.profession===creation.profession)?.skill;
 if(randomAll&&creation.origin==='experienced-worker'&&creation.years===undefined)creation.years=2+drawPopulation(rng,Math.min(11,playerAge-profile.adultYears-1));
 const openingStats=randomAll?{attribute:10+drawPopulation(rng,7),coins:6+drawPopulation(rng,19)}:undefined;
 return {playerName,region,playerAge,seed:rng.rng,creation,openingStats};
}
export function validateCreation(creation,region,age,regions){
 if(creation===undefined)return;
 if(!rec(creation)||Object.keys(creation).some(k=>!['origin','house','discipline','persona','race','subtype','mixedHeritage','upbringing','profession','skill','gender','years'].includes(k))||creation.race!==undefined&&!racialProfile(creation.race)||creation.subtype!==undefined&&!validSubtype(creation.race,creation.subtype)||creation.mixedHeritage!==undefined&&!validMixedHeritage(creation.race,creation.subtype,creation.mixedHeritage)||creation.upbringing!==undefined&&!regions.some(r=>r.id===creation.upbringing)||!origins.includes(creation.origin)||creation.discipline!==undefined&&!disciplines.includes(creation.discipline))throw Error('invalid character creation');
 if(creation.origin==='noble-descendant'){
  if(creation.race!==undefined&&creation.race!=='human'||creation.mixedHeritage!==undefined||!regions.find(r=>r.id===region)?.houses.some(h=>'house-'+h[0]===creation.house)||age>27)throw Error('invalid starting lineage or parental age');
 }else if(own(creation,'house'))throw Error('family requires noble origin');
 if(creation.gender!==undefined&&(typeof creation.gender!=='string'||!creation.gender.trim()||creation.gender.length>80))throw Error('invalid gender');
 if(creation.origin==='experienced-worker'){
  if(creation.years!==undefined&&(!Number.isSafeInteger(creation.years)||creation.years<2||creation.years>age-racialProfile(creation.race??'human').adultYears))throw Error('invalid experienced years');
  if(age<racialProfile(creation.race??'human').adultYears+2||!localCareers(region).some(x=>x.profession===creation.profession&&x.skill===creation.skill))throw Error('invalid experienced background');
 }else if(own(creation,'profession')||own(creation,'skill')||own(creation,'years'))throw Error('profession requires experienced background');
}
export function initializeCharacter(s,creation,region,age,register){
 if(!creation)return s;
 const a=s.actors.a,origin=creation.origin,house=creation.house,slug=house?.slice(6),parent=slug?slug+'-head':null,place=parent?s.actors[parent].location:a.location,heritage=slug?houseHeritages[slug]:null,discipline=creation.discipline??heritage?.system??'none';
 const job=origin==='experienced-worker'?{profession:creation.profession,skill:creation.skill,years:creation.years??2}:null;
 if(creation.gender!==undefined)a.living.gender=creation.gender.trim();
 const bio='fact-player-origin',person='person-player',description=(job?a.living.name+' has worked for '+job.years+' years in '+job.profession.replaceAll('-',' ')+' in '+s.world.entities[place].name+', learning '+job.skill+'. No licence, office or native rank is conferred.':origin==='noble-descendant'?a.living.name+' is a recognised younger child of '+s.actors[parent].living.name+' of '+s.world.entities[house].name+'. Family descent confers no appointed office, licence or achieved cultivation rank.':origin==='prospective-scholar'?a.living.name+' arrives in '+s.world.entities[place].name+' seeking an education. Admission and training must be earned.':a.living.name+' begins as an ordinary resident of '+s.world.entities[place].name+'.')+(creation.upbringing?' Raised among the communities of '+s.world.entities[creation.upbringing].name+'.':'');
 const entity={kind:'person',name:a.living.name,summary:description,links:[{kind:'actor',id:'a'},{kind:'entity',id:place},...(creation.upbringing&&creation.upbringing!==place?[{kind:'entity',id:creation.upbringing}]:[]),...(house?[{kind:'entity',id:house}]:[])]};
 const batch={entities:{[person]:entity},facts:{[bio]:{entityId:person,text:description,kind:'fact',discovery:'narrative'}}};
 if(parent){batch.kinship={a:{houses:[house],parents:[parent],birthOrder:1+Math.max(0,...Object.values(s.kinship).filter(k=>k.parents.includes(parent)).map(k=>k.birthOrder)),legitimacy:'recognised',fact:bio}};}
 if(creation.persona!==undefined)batch.personas={a:{profile:creation.persona,historyFacts:[bio]}};
 if(discipline==='arcane')batch.arcaneEnroll={a:{law:'foundation-arcane',talent:{group:'arcane',disciplines:['arcane']}}};
 for(const system of ['dimensional','transmutation','covenant'])if(discipline===system)batch[system+'Enroll']={a:{law:'foundation-'+system,talent:{group:system,disciplines:[system]}}};
 if(discipline==='covenant')batch.targets={'root-offer-player-song':{location:'elaris-capital',progress:0,covenant:{law:'foundation-covenant',kind:'offer-communion',seconds:30,dc:1,subject:'a',fact:'fact-root-echo-observance'}}};
 if(discipline==='martial')batch.martialEnroll={a:{law:'foundation-martial',talent:{group:'martial',disciplines:['martial']}}};
 if(discipline==='soul')batch.soulEnroll={a:{law:'foundation-soul',talent:{group:'soul',disciplines:['soul']}}};
 if(discipline==='mysticism'){
  batch.mysticismEnroll={a:{law:'foundation-mysticism',talent:{group:'sacred',disciplines:['mysticism']}}};
  batch.targets={};for(const [slug,region] of [['hearth','valedorn'],['stars','asteria'],['tides','lythria']])for(const [suffix,site] of [['','sacred-site-'+slug],['-field','wild-'+region+'-sacred-site']])batch.targets[slug+'-answer-player'+suffix]={location:'divine-heavens',progress:0,mysticism:{law:'foundation-mysticism',kind:'answer',seconds:30,dc:1,site,subject:'a'}};
 }
 if(discipline==='runic')batch.runicEnroll={a:{law:'foundation-runic'}};
 s=register(s,batch,'player-origin');
 // This constructor is the only special case: the fixture actor is new to
 // this campaign but already registered. Use the same historical owner as
 // new NPCs, without exposing an existing-actor GM history overwrite.
 if(job){s.actors.a.knowledge.push(bio);registerBackgrounds(s,{actors:{a:s.actors.a},backgrounds:{a:{events:[{fact:bio,ageSeconds:(age-job.years)*YEAR}],careers:{[job.profession]:{fact:bio,record:{cp:Math.min(job.years,12),skills:[job.skill],qualifications:[],reputation:0}}},proofs:[]}}});}
 if(discipline==='mysticism')for(const slug of ['hearth','stars','tides'])for(const suffix of ['','-field'])s.actors['deity-'+slug].agency.goals.push({id:'answer-player'+suffix,intent:'cultivate-mysticism',targetId:slug+'-answer-player'+suffix,motive:'social',priority:100,repeat:true,done:false,cooldown:30});
 if(discipline==='covenant')s.actors['root-echo'].agency.goals.push({id:'share-player-song',intent:'cultivate-covenant',targetId:'root-offer-player-song',motive:'social',priority:81,repeat:true,done:false,cooldown:30});
 // The player already exists as the constructor's fixture actor. Invoke the
 // very same parent-first transmission routine exactly once at genesis.
 if(parent)transmitNewDescendants(s,['a']);
 // An adult starting character has no new birth event. Family law remains first;
 // the shared draw records even an ordinary outcome and cannot retry it.
 if(discipline!=='none'&&s.inheritancePools?.[nativePool(discipline)])generateInitialInheritance(s,'a',[nativePool(discipline)]);
 s.actors.a.location=place;
 const facts=[bio,...(creation.upbringing?['fact-'+creation.upbringing+'-public']:[]),...(parent?[s.kinship[parent].fact,'fact-'+house]:[])];
 return {state:s,facts};
}
