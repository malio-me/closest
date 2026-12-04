import {racialProfile,validSubtype,validMixedHeritage,mortalBody} from './species.mjs';
import {houseHeritages} from './starting-world-heritage.mjs';
import {transmitNewDescendants} from './families.mjs';
import {generateInitialInheritance} from './inheritance.mjs';
import {nativePool} from './world-inheritance.mjs';
import {registerBackgrounds} from './character-history.mjs';
import {drawPopulation,populationName} from './population.mjs';
import {mortalCommunities,YEAR} from './starting-world-data.mjs';
import {regionalPowers} from './starting-world-powers.mjs';
import {academyPolicies} from './starting-world-academy-prestige.mjs';
import {generatedHouse,localNobleCustom,nobleAgeLimit,expandOpeningFamily} from './starting-family.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const origins=['commoner','prospective-scholar','noble-descendant','experienced-worker'];
const disciplines=['none','arcane','runic','soul','dimensional','transmutation','covenant','martial','mysticism'];
const randomPersona=choose=>({traits:[choose(['curious','reserved','outgoing','patient']),choose(['practical','idealistic','cautious','determined'])],speech:choose(['Direct','Measured','Warm']),autonomy:'mundane'});
// Fresh identity choices use the existing saved RNG, before world registration.
const localInstitutions=region=>regionalPowers.filter(p=>p[1]===region).map(p=>({id:'power-'+p[0],region:p[1],profession:p[6],skill:p[7]}));
const localCareers=region=>[...new Map([{profession:'scholarship',skill:'research'},...localInstitutions(region).map(({profession,skill})=>({profession,skill}))].map(x=>[x.profession+':'+x.skill,x])).values()];
const institutionChoice=id=>regionalPowers.find(p=>'power-'+p[0]===id);
// These are existing public training opportunities, not imported ranks or a
// shared native advancement law. A prelude pays and resolves each action once.
const sacredOrigin={valedorn:'hearth',asteria:'stars',lythria:'tides'};
export function openingNativeTargets(discipline,region,experienced=false){
 if(discipline==='arcane')return [region+'-arcane-ignite',region+'-arcane-essence',region+'-arcane-form',...(experienced?[region+'-arcane-essence',region+'-arcane-form',region+'-arcane-weave',region+'-arcane-practice',region+'-arcane-prove']:[])];
 if(discipline==='mysticism'&&own(sacredOrigin,region)){const k=sacredOrigin[region];return [k+'-pilgrim-survey',k+'-petition-communion',k+'-commune',...(experienced?[k+'-consecrate',k+'-prepare-rite']:[])];}
 if(discipline==='soul')return [region+'-soul-awaken',region+'-soul-facet-1',region+'-soul-meditate',...(experienced?[...Array.from({length:5},(_,i)=>region+'-soul-facet-'+(i+2)),region+'-soul-study-perception',region+'-soul-perceive']:[])];
 if(discipline==='martial'&&region==='dravaryn')return [...Array(experienced?6:2).fill('mc-condition-flesh'),'mc-prove-flesh',...(experienced?['mc-condition-tendon','mc-condition-tendon','mc-prove-tendon']:[])];
 if(discipline==='runic'&&region==='asteria')return ['continental-runic-warm','continental-runic-warm','continental-runic-precision'];
 if(discipline==='dimensional'&&region==='asteria')return ['spatial-awaken','spatial-axis-1','spatial-recover',...(experienced?['spatial-axis-2','spatial-study-orientation']:[])];
 if(discipline==='transmutation'&&region==='elaris')return ['genesis-perceive','genesis-study-vital','genesis-cellular-axis','genesis-attune'];
 if(discipline==='covenant'&&region==='elaris')return ['root-perceive','root-communication','root-axis-1'];
 return [];
}
export function resolveStartingIdentity({playerName,region,playerAge,seed,creation,generatedWorld=false},regions){
 const rng={rng:seed},choose=xs=>xs[drawPopulation(rng,xs.length)];
 if(creation!==undefined&&!rec(creation))throw Error('invalid character creation');
 if(creation)creation=structuredClone(creation);
 const randomAll=creation?.randomize===true;
 const randomRegion=region===undefined&&randomAll||region==='random';
 const newLineage=()=>creation?.house===generatedHouse||creation?.house==='new'||!creation?.house&&(generatedWorld||creation?.origin==='noble-descendant'&&creation.race!==undefined&&creation.race!=='human');
 if(randomAll){
  delete creation.randomize;
  playerName??='random';region??='random';playerAge??='random';
  for(const key of ['origin','race','discipline','upbringing','gender','persona'])creation[key]??='random';
  if(creation.subtype!==undefined&&creation.race==='random')throw Error('random race requires explicit primary ancestry for subtype');
  creation.family??='random';creation.possessions??='random';
 }
 if(creation?.priorInstitution!==undefined&&!['random','none'].includes(creation.priorInstitution)){
  const p=institutionChoice(creation.priorInstitution);if(!p||creation.profession!==undefined&&creation.profession!=='random'&&creation.profession!==p[6]||creation.skill!==undefined&&creation.skill!==p[7])throw Error('invalid historical institution');
  creation.profession=p[6];creation.skill=p[7];region??=p[1];if(region!=='random'&&region!==p[1])throw Error('historical institution requires local origin');
 }
 region??='valedorn';playerAge??=18;
 if(region==='random'){
  const eligible=regions.filter(r=>(!creation?.priorInstitution||['random','none'].includes(creation.priorInstitution)||institutionChoice(creation.priorInstitution)?.[1]===r.id)&&(!creation?.house||newLineage()||r.houses.some(h=>'house-'+h[0]===creation.house))&&(!creation?.profession||creation.profession==='random'||localCareers(r.id).some(j=>j.profession===creation.profession&&(!creation.skill||j.skill===creation.skill))));
  if(!eligible.length)throw Error('no compatible starting region');region=choose(eligible).id;
 }
 if(!regions.some(r=>r.id===region))throw Error('invalid starting identity');
 if(playerName==='random')playerName=populationName(rng);
 if(creation?.race==='random'){
  if(creation.subtype!==undefined)throw Error('random race requires explicit primary ancestry for subtype');
  const working=creation.origin==='experienced-worker'||creation.profession||creation.years!==undefined;
  const eligible=[{race:'human'},{race:'human'},...mortalCommunities.filter(c=>c.region===region).map(c=>c.resident)].filter(x=>{
   const p=racialProfile(x.race);
   return (!(creation.origin==='noble-descendant'||creation.house)||newLineage()||x.race==='human')&&(!creation.mixedHeritage||validMixedHeritage(x.race,x.subtype,creation.mixedHeritage))&&(playerAge==='random'||Number.isSafeInteger(playerAge)&&playerAge<=((creation.origin==='noble-descendant'||creation.house)&&newLineage()?Math.min(nobleAgeLimit(x.race),creation.mixedHeritage?nobleAgeLimit(creation.mixedHeritage.race):Infinity):p.startingAgeLimit)&&(!working||playerAge>=p.adultYears+(creation.years??2)))&&(!working||p.typicalLifespan>p.adultYears+(creation.years??2));
  });
  if(!eligible.length)throw Error('no compatible starting ancestry');const local=choose(eligible);creation.race=local.race;if(local.subtype)creation.subtype=local.subtype;
 }
 const profile=racialProfile(creation?.race??'human');if(!profile)throw Error('invalid starting race');
 if(playerAge==='random'){
  const min=profile.adultYears+(creation?.origin==='experienced-worker'||creation?.profession||creation?.years!==undefined?creation.years??2:0);
  const max=creation?.origin==='noble-descendant'||creation?.house?(newLineage()?Math.min(nobleAgeLimit(creation.race??'human'),creation.mixedHeritage?nobleAgeLimit(creation.mixedHeritage.race):Infinity,profile.adultYears+15):27):Math.min(profile.typicalLifespan-1,min+30);
  if(!Number.isSafeInteger(min)||min<profile.adultYears||max<min)throw Error('invalid starting lineage or parental age');
  playerAge=min+drawPopulation(rng,max-min+1);
 }
 if(creation?.origin==='random'){
  const choices=['commoner','prospective-scholar',...(playerAge>=profile.adultYears+2?['experienced-worker']:[])];
  if((newLineage()?playerAge<=Math.min(nobleAgeLimit(creation.race??'human'),creation.mixedHeritage?nobleAgeLimit(creation.mixedHeritage.race):Infinity):((creation.race??'human')==='human'&&!creation.mixedHeritage&&playerAge>=18&&playerAge<=27))&&drawPopulation(rng,100)<2)choices.push('noble-descendant');
  creation.origin=creation.house?'noble-descendant':creation.profession||creation.years!==undefined?'experienced-worker':choose(choices);
 }
 if(creation?.origin==='noble-descendant'){
  if(newLineage()){
   creation.house=generatedHouse;creation.noblePolity??=randomRegion?'independent':'local';
   creation.nobleCustom??=creation.noblePolity==='independent'?choose(['restricted','permitted']):localNobleCustom(region);
   creation.newlyAppointed??=drawPopulation(rng,3)===0;
  }else creation.house??='house-'+choose(regions.find(r=>r.id===region).houses)[0];
 }
 if(creation?.discipline==='random')creation.discipline=creation.origin==='noble-descendant'&&(creation.nobleCustom??(generatedWorld?localNobleCustom(region):'restricted'))!=='permitted'?'none':choose(randomAll?['none','none','none',...disciplines]:disciplines);
 if(creation?.gender==='random')creation.gender=choose(['woman','man','nonbinary']);
 if(creation?.persona==='random')creation.persona=randomPersona(choose);
 if(creation?.upbringing==='random')creation.upbringing=choose(regions).id;
 if(creation?.origin==='experienced-worker'&&(creation.profession===undefined||creation.profession==='random')){const jobs=localCareers(region).filter(j=>!creation.skill||j.skill===creation.skill);if(!jobs.length)throw Error('no compatible starting profession');const job=choose(jobs);creation.profession=job.profession;creation.skill??=job.skill;}
 if(creation?.origin==='experienced-worker'&&creation.skill===undefined)creation.skill=localCareers(region).find(x=>x.profession===creation.profession)?.skill;
 if(randomAll&&creation.origin==='experienced-worker'&&creation.years===undefined){
  const available=playerAge-profile.adultYears;if(available<2)throw Error('invalid experienced background');
  creation.years=2+drawPopulation(rng,Math.min(11,available-1));
 }
 if(creation?.origin==='experienced-worker'){
  if(creation.priorInstitution==='random'||randomAll&&creation.priorInstitution===undefined)creation.priorInstitution=choose(['none',...localInstitutions(region).filter(x=>x.profession===creation.profession&&x.skill===creation.skill).map(x=>x.id)]);
  if(creation.priorPractice==='random'||randomAll&&creation.priorPractice===undefined)creation.priorPractice=choose(['routine','skilled']);
 }
 if(creation?.nativeHistory==='random'){
  creation.nativeHistory=creation.origin!=='noble-descendant'&&playerAge>=profile.adultYears&&openingNativeTargets(creation.discipline,region).length?choose(['none','introductory',...(playerAge>profile.adultYears?['experienced']:[])]):'none';
 }
 const secondary=creation?.mixedHeritage&&racialProfile(creation.mixedHeritage.race);
 const possibleParent=playerAge+profile.adultYears+3<=profile.typicalLifespan&&(!creation?.mixedHeritage||!!secondary&&playerAge+secondary.adultYears+3<=secondary.typicalLifespan);
 if(generatedWorld&&creation)creation.family??='random';
 if(creation?.family==='random')creation.family=creation.parentNames!==undefined?'local':creation.origin!=='noble-descendant'&&possibleParent&&(generatedWorld&&playerAge<profile.adultYears||drawPopulation(rng,3)!==0)?'local':'none';
 if(creation?.possessions==='random')creation.possessions=choose(['none','provisions']);
 if(creation?.family==='local'&&creation.parentNames===undefined){const count=creation.mixedHeritage?2:randomAll||generatedWorld?1+drawPopulation(rng,2):1;creation.parentNames=Array.from({length:count},()=>populationName(rng));}
 const openingStats=randomAll?{attribute:10+drawPopulation(rng,7),coins:6+drawPopulation(rng,19)}:undefined;
 // A selected identity still needs a narrative voice. Use a local copy of
 // the completed identity RNG for the default so it cannot change the
 // established mechanical opening draws; explicit manual profiles remain valid.
 if(creation&&creation.persona===undefined){const voice={rng:rng.rng};creation.persona=randomPersona(xs=>xs[drawPopulation(voice,xs.length)]);}
 return {playerName,region,playerAge,seed:rng.rng,creation,openingStats};
}
export function validateCreation(creation,region,age,regions,generatedWorld=false){
 if(creation===undefined)return;
 if(!rec(creation)||Object.keys(creation).some(k=>!['origin','house','discipline','persona','race','subtype','mixedHeritage','upbringing','profession','skill','gender','years','family','possessions','parentNames','priorInstitution','priorPractice','nativeHistory','noblePolity','nobleCustom','newlyAppointed'].includes(k))||creation.race!==undefined&&!racialProfile(creation.race)||creation.subtype!==undefined&&!validSubtype(creation.race,creation.subtype)||creation.mixedHeritage!==undefined&&!validMixedHeritage(creation.race,creation.subtype,creation.mixedHeritage)||creation.upbringing!==undefined&&!regions.some(r=>r.id===creation.upbringing)||!origins.includes(creation.origin)||creation.discipline!==undefined&&!disciplines.includes(creation.discipline))throw Error('invalid character creation');
 if(creation.origin==='noble-descendant'){
  if(creation.house===generatedHouse){
   if(age>nobleAgeLimit(creation.race??'human')||creation.mixedHeritage&&age>nobleAgeLimit(creation.mixedHeritage.race)||!['local','independent'].includes(creation.noblePolity)||!['restricted','permitted'].includes(creation.nobleCustom)||typeof creation.newlyAppointed!=='boolean'||creation.noblePolity==='local'&&creation.nobleCustom!==localNobleCustom(region))throw Error('invalid generated lineage, culture or parental age');
  }else if(creation.race!==undefined&&creation.race!=='human'||creation.mixedHeritage!==undefined||!regions.find(r=>r.id===region)?.houses.some(h=>'house-'+h[0]===creation.house)||age>27||['noblePolity','nobleCustom','newlyAppointed'].some(k=>own(creation,k)))throw Error('invalid selected lineage or parental age');
 }else if(['house','noblePolity','nobleCustom','newlyAppointed'].some(k=>own(creation,k)))throw Error('family requires noble origin');
 if(creation.nativeHistory!==undefined&&(!['none','introductory','experienced'].includes(creation.nativeHistory)||creation.nativeHistory!=='none'&&(creation.origin==='noble-descendant'||age<racialProfile(creation.race??'human').adultYears||!openingNativeTargets(creation.discipline,region).length)))throw Error('invalid local native history');
 if(creation.family!==undefined&&!['none','local'].includes(creation.family)||creation.possessions!==undefined&&!['none','provisions'].includes(creation.possessions))throw Error('invalid starting household or possessions');
 if(creation.family==='local'){
  const primary=racialProfile(creation.race??'human'),secondary=creation.mixedHeritage&&racialProfile(creation.mixedHeritage.race);
  if(creation.origin==='noble-descendant'||[primary,...(secondary?[secondary]:[])].some(p=>age+p.adultYears+3>p.typicalLifespan)||!Array.isArray(creation.parentNames)||(secondary?creation.parentNames.length!==2:![1,2].includes(creation.parentNames.length))||creation.parentNames.some(n=>typeof n!=='string'||!n.trim()))throw Error('invalid living parent history');
 }else if(own(creation,'parentNames'))throw Error('parent names require family');
 if(creation.gender!==undefined&&(typeof creation.gender!=='string'||!creation.gender.trim()||creation.gender.length>80))throw Error('invalid gender');
 if(creation.origin==='experienced-worker'){
  if(creation.years!==undefined&&(!Number.isSafeInteger(creation.years)||creation.years<2||creation.years>age-racialProfile(creation.race??'human').adultYears))throw Error('invalid experienced years');
  if(age<racialProfile(creation.race??'human').adultYears+2||!localCareers(region).some(x=>x.profession===creation.profession&&x.skill===creation.skill))throw Error('invalid experienced background');
  if(creation.priorInstitution!==undefined&&creation.priorInstitution!=='none'&&!localInstitutions(region).some(x=>x.id===creation.priorInstitution&&x.profession===creation.profession&&x.skill===creation.skill))throw Error('invalid historical institution');
  if(creation.priorPractice!==undefined&&!['routine','skilled'].includes(creation.priorPractice))throw Error('invalid historical practice');
 }else if(['profession','skill','years','priorInstitution','priorPractice'].some(k=>own(creation,k)))throw Error('profession requires experienced background');
}
export function initializeCharacter(s,creation,region,age,register,openingFamily,helpers){
 if(!creation)return s;
 const a=s.actors.a,origin=creation.origin,house=creation.house,slug=house?.slice(6),parent=slug?slug+'-head':null,place=parent?s.actors[parent].location:a.location,heritage=slug?houseHeritages[slug]:null,discipline=creation.discipline??heritage?.system??'none';
 const job=origin==='experienced-worker'?{profession:creation.profession,skill:creation.skill,years:creation.years??2}:null;
 if(creation.gender!==undefined)a.living.gender=creation.gender.trim();
 const bio='fact-player-origin',person='person-player',description=(job?a.living.name+' has worked for '+job.years+' years in '+job.profession.replaceAll('-',' ')+' in '+s.world.entities[place].name+', learning '+job.skill+'. No licence, office or native rank is conferred.':origin==='noble-descendant'?a.living.name+' is a recognised child of '+s.actors[parent].living.name+' of '+s.world.entities[house].name+'. Family descent confers no appointed office, licence or achieved cultivation rank.':origin==='prospective-scholar'?a.living.name+' arrives in '+s.world.entities[place].name+' seeking an education. Admission and training must be earned.':a.living.name+' begins as an ordinary resident of '+s.world.entities[place].name+'.')+(creation.upbringing?' Raised among the communities of '+s.world.entities[creation.upbringing].name+'.':'');
 const entity={kind:'person',name:a.living.name,summary:description,links:[{kind:'actor',id:'a'},{kind:'entity',id:place},...(creation.upbringing&&creation.upbringing!==place?[{kind:'entity',id:creation.upbringing}]:[]),...(house?[{kind:'entity',id:house}]:[])]};
 const batch={entities:{[person]:entity},facts:{[bio]:{entityId:person,text:description,kind:'fact',discovery:'narrative'}}};
 const historyFacts=[],careerEvents=[],memberships={};
 const institution=job&&creation.priorInstitution&&creation.priorInstitution!=='none'?creation.priorInstitution:null;
 const skilled=job&&creation.priorPractice==='skilled';
 if(skilled){const fact='fact-player-practice';batch.facts[fact]={entityId:person,text:a.living.name+' demonstrated reliable ordinary '+job.skill+' through earlier practical work. This is not a professional examination or native attainment.',kind:'fact',discovery:'narrative'};historyFacts.push(fact);careerEvents.push({fact,ageSeconds:age*YEAR});}
 if(institution){
  const org=s.organisations[institution],colleague=s.actors[institution+'-worker'],info='fact-'+institution,contact='fact-'+institution+'-worker-biography',fact='fact-player-affiliation';
  if(!org||!colleague||!s.world.facts[info]||!s.world.facts[contact])throw Error('historical institution unavailable');
  batch.facts[fact]={entityId:person,text:a.living.name+' worked as an ordinary member of '+s.world.entities[institution].name+' and knows fellow member '+colleague.living.name+'. No office, examination result or special authority is conferred.',kind:'fact',discovery:'narrative'};
  historyFacts.push(fact,info,contact);careerEvents.push({fact,ageSeconds:(age-job.years)*YEAR});memberships[institution]={fact,role:'member',standing:1};
 }
 if(creation.family==='local'){
  const family='family-player',home=region+'-capital',familyFact='fact-player-family',parents=[],primary={race:creation.race??'human',subtype:creation.subtype},profiles=[primary,...(creation.mixedHeritage?[creation.mixedHeritage]:creation.parentNames.length===2?[primary]:[])];
  batch.entities[family]={kind:'family',name:a.living.name.split(' ').at(-1)+' family',summary:'An ordinary local family, with no hereditary office.',links:[{kind:'entity',id:home}]};
  batch.families={[family]:{law:[]}};batch.kinship={};batch.actors={};batch.targets={};batch.lifecycles={};batch.accounts=[];batch.stocks={};
  for(const [i,p] of profiles.entries()){
   const id='player-parent-'+(i+1),name=creation.parentNames[i],key='person-'+id,fact='fact-'+id+'-biography',story=name+' is a parent of '+a.living.name+' and resides in '+s.world.entities[home].name+'.';
   parents.push(id);historyFacts.push(fact);
   batch.entities[key]={kind:'person',name,summary:story,links:[{kind:'actor',id},{kind:'entity',id:home},{kind:'entity',id:family}]};
   batch.facts[fact]={entityId:key,text:story,kind:'fact',discovery:'narrative'};
   batch.actors[id]={controller:'world',location:home,mana:60,attribute:14,proficiency:1,knowledge:[fact,bio,familyFact],living:mortalBody(name,p.race,p.subtype),agency:{personality:{ambition:40,diligence:65,caution:60,compassion:65,sociability:50},relationships:{a:{trust:35,respect:15,affection:35,fear:0,resentment:0,loyalty:15,dependence:0,compatibility:0}},goals:[],memory:[],consents:[],shareable:[fact,familyFact],carePolicy:'trusted',routine:{interval:3600,nextAt:s.time+3600}}};
   batch.accounts.push(id);batch.stocks[id]={};batch.lifecycles[id]={ageSeconds:(age+racialProfile(p.race).adultYears+3)*YEAR};
   batch.kinship[id]={houses:[family],parents:[],birthOrder:1,legitimacy:'recognised',fact};
   batch.targets['greet-'+id]={location:home,progress:0,social:{npc:id,kind:'greet',seconds:60}};
  }
  batch.facts[familyFact]={entityId:person,text:a.living.name+' grew up with '+creation.parentNames.join(' and ')+'.',kind:'fact',discovery:'narrative'};
  batch.kinship.a={houses:[family],parents,birthOrder:1,legitimacy:'recognised',fact:familyFact};historyFacts.push(familyFact);
  if(helpers){
   const opening=expandOpeningFamily(batch,{house:family,parents,playerAge:age,playerBody:a.living,surname:a.living.name.split(' ').at(-1),location:home,seed:(s.rng^0x9b71612d)>>>0,...helpers});
   batch.kinship.a.birthOrder=opening.birthOrder;historyFacts.push(...opening.facts.filter(f=>!historyFacts.includes(f)));
  }
 }
 if(creation.possessions==='provisions'){
  // Ordinary genesis belongings, never a runtime grant or duplicate stock owner.
  const item='highmere-grain';if(!s.goods?.items[item])throw Error('starting provisions unavailable');
  s.goods.stocks.a[item]=2;
  const fact='fact-player-possessions';batch.facts[fact]={entityId:person,text:a.living.name+' carries two portions of grain from earlier household supplies.',kind:'fact',discovery:'narrative'};historyFacts.push(fact);
 }
 if(parent){batch.kinship={a:{houses:[house],parents:openingFamily?.parents??[parent],birthOrder:openingFamily?.birthOrder??1+Math.max(0,...Object.values(s.kinship).filter(k=>k.parents.includes(parent)).map(k=>k.birthOrder)),legitimacy:'recognised',fact:bio}};}
 if(creation.persona!==undefined)batch.personas={a:{profile:creation.persona,historyFacts:[...new Set([bio,...historyFacts])]}};
 if(discipline==='arcane')batch.arcaneEnroll={a:{law:'foundation-arcane',talent:{group:'arcane',disciplines:['arcane']}}};
 for(const system of ['dimensional','transmutation','covenant'])if(discipline===system)batch[system+'Enroll']={a:{law:'foundation-'+system,talent:{group:system,disciplines:[system]}}};
 if(discipline==='covenant')batch.targets={...batch.targets,'root-offer-player-song':{location:'elaris-capital',progress:0,covenant:{law:'foundation-covenant',kind:'offer-communion',seconds:30,dc:1,subject:'a',fact:'fact-root-echo-observance'}}};
 if(discipline==='martial')batch.martialEnroll={a:{law:'foundation-martial',talent:{group:'martial',disciplines:['martial']}}};
 if(discipline==='soul')batch.soulEnroll={a:{law:'foundation-soul',talent:{group:'soul',disciplines:['soul']}}};
 if(discipline==='mysticism'){
  batch.mysticismEnroll={a:{law:'foundation-mysticism',talent:{group:'sacred',disciplines:['mysticism']}}};
  batch.targets??={};for(const [slug,region] of [['hearth','valedorn'],['stars','asteria'],['tides','lythria']])for(const [suffix,site] of [['','sacred-site-'+slug],['-field','wild-'+region+'-sacred-site']])batch.targets[slug+'-answer-player'+suffix]={location:'divine-heavens',progress:0,mysticism:{law:'foundation-mysticism',kind:'answer',seconds:30,dc:1,site,subject:'a'}};
 }
 if(discipline==='runic')batch.runicEnroll={a:{law:'foundation-runic'}};
 s=register(s,batch,'player-origin');
 // This constructor is the only special case: the fixture actor is new to
 // this campaign but already registered. Use the same historical owner as
 // new NPCs, without exposing an existing-actor GM history overwrite.
 {s.actors.a.knowledge=[...new Set([...s.actors.a.knowledge,bio,...historyFacts])];const events=[...(job?[{fact:bio,ageSeconds:(age-job.years)*YEAR}]:[{fact:bio,ageSeconds:age*YEAR}]),...careerEvents,...historyFacts.filter(k=>k==='fact-player-family'||k==='fact-player-possessions').map(fact=>({fact,ageSeconds:fact==='fact-player-family'?0:age*YEAR}))].sort((a,b)=>a.ageSeconds-b.ageSeconds);registerBackgrounds(s,{actors:{a:s.actors.a},backgrounds:{a:{events,careers:job?{[job.profession]:{fact:bio,record:{cp:Math.min(job.years,12),skills:[job.skill],qualifications:[],reputation:0,...(skilled?{mastery:{[job.skill]:20}}:{})}}}:{},proofs:[],memberships}}});}
 if(institution){
  // Genesis establishes only the NPC's prior acquaintance, never the player's feelings or future assent.
  const colleague=s.actors[institution+'-worker'];colleague.knowledge=[...new Set([...colleague.knowledge,bio,'fact-player-affiliation'])];colleague.agency.relationships.a={trust:15,respect:15,affection:5,fear:0,resentment:0,loyalty:0,dependence:0,compatibility:0};
 }
 if(discipline==='mysticism')for(const slug of ['hearth','stars','tides'])for(const suffix of ['','-field'])s.actors['deity-'+slug].agency.goals.push({id:'answer-player'+suffix,intent:'cultivate-mysticism',targetId:slug+'-answer-player'+suffix,motive:'social',priority:100,repeat:true,done:false,cooldown:30});
 if(discipline==='covenant')s.actors['root-echo'].agency.goals.push({id:'share-player-song',intent:'cultivate-covenant',targetId:'root-offer-player-song',motive:'social',priority:81,repeat:true,done:false,cooldown:30});
 // The player already exists as the constructor's fixture actor. Invoke the
 // very same parent-first transmission routine exactly once at genesis.
 if(parent)transmitNewDescendants(s,['a']);
 // An adult starting character has no new birth event. Family law remains first;
 // the shared draw records even an ordinary outcome and cannot retry it.
 if(discipline!=='none'&&s.inheritancePools?.[nativePool(discipline)])generateInitialInheritance(s,'a',[nativePool(discipline)]);
 else if(creation.house===generatedHouse){const rng={rng:(s.rng^0x7f531d9b)>>>0},latent=disciplines[1+drawPopulation(rng,disciplines.length-1)];generateInitialInheritance(s,'a',[nativePool(latent)]);}
 s.actors.a.location=place;
 const facts=[bio,...historyFacts,...(openingFamily?.facts??[]),...(creation.upbringing?['fact-'+creation.upbringing+'-public']:[]),...(parent?[s.kinship[parent].fact,'fact-'+house]:[])];
 return {state:s,facts};
}

// Genesis only: the ordinary resolver remains the sole owner of the actions,
// costs, native evidence, time, RNG and outcomes. No backdated action receipts.
export function resolveOpeningNativeHistory(s,creation,region,age,register,resolve){
 if(!['introductory','experienced'].includes(creation?.nativeHistory))return s;
 const discipline=creation.discipline,experienced=creation.nativeHistory==='experienced',targets=openingNativeTargets(discipline,region,experienced),facts={},events=[];
 let sequence=0;
 // Only real committed player actions become biographical events. The NPC
 // routine remains independently selected; unrelated divine actions stay private.
 const act=(targetId,intent)=>{
  const t=s.targets[targetId];if(!t||t.location!==s.actors.a.location)throw Error('missing local native prelude target '+targetId);
  intent??=t[discipline]?'cultivate-'+discipline:t[discipline+'Use']||t.context?'attempt':null;
  if(!intent)throw Error('invalid native prelude target '+targetId);
  const i=sequence++,q={requestId:'foundation-player-native-'+i,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId};
  const out=resolve(s,q,'player');if(out.result.status!=='committed')return {committed:false,success:false,reason:out.result.reason};
  s=out.state;
  const fact='fact-player-native-'+i,kind=t[discipline]?.kind??t[discipline+'Use']?.application??intent;
  facts[fact]={entityId:'person-player',text:s.actors.a.living.name+' '+(out.result.success?'successfully completed':'attempted but did not succeed in')+' opening '+discipline+' training ('+kind+'). Recorded action: '+q.requestId+'.',kind:'fact',discovery:'narrative'};
  events.push({fact,ageSeconds:age*YEAR});return {committed:true,success:out.result.success};
 };
 const runTargets=()=>{
  for(const targetId of targets){
   // Do not repeat capped conditioning/study or full recovery as if it
   // were a successful action. Ordinary rejection still grants nothing.
   const t=s.targets[targetId],kind=t?.[discipline]?.kind;
   if(discipline==='mysticism'&&kind==='commune'){
    const god='deity-'+sacredOrigin[region];
    for(let j=0;j<3&&s.mysticismRequests?.a?.status==='pending';j++){
     const q={requestId:'foundation-native-patron-'+j,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:god,intent:'npc-turn',targetId:god};
     const r=resolve(s,q,'world');if(r.result.status!=='committed')break;s=r.state;
    }
    if(s.mysticismRequests?.a?.status!=='approved')break;
   }
   const r=act(targetId);
   if(!r.committed&&['condition','study-principle','meditate','recover','prepare-rite'].includes(kind))continue;
   if(!r.success)break;
  }
 };
 if(discipline==='arcane'){
  const academy=region+'-academy',policy=academyPolicies[region],minimum=policy.paths.find(p=>p.kind==='professional'&&p.profession==='scholarship')?.minimum??0;
  // Real public preparation is optional effort selected at creation, not
  // a free credential. Stop after twelve lessons or once eligible.
  for(let i=0;i<12&&minimum>0;i++){
   const c=s.actors.a.career?.scholarship;
   if((c?.mastery?.research??(c?.skills.includes('research')?10:0))>=minimum)break;
   if(!act(region+'-public-preparation','apprentice').success)break;
  }
  if(act('road-'+region+'-academy','move').success){
   if(act('join-'+academy,'join').success)runTargets();
   // Retain actual membership and costs, return to chosen home by the
   // ordinary route even if admission or a training attempt failed.
   if(s.actors.a.location===academy)act('road-'+region+'-academy-return','move');
  }
 }else runTargets();
 if(!events.length)return s;
 s=register(s,{facts},'player-native-history');
 const q={requestId:'foundation-player-native-knowledge',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:Object.keys(facts)}};
 const out=resolve(s,q,'gm');if(out.result.status!=='committed')throw Error('native history knowledge '+JSON.stringify(out.result));s=out.state;
 if(s.backgrounds?.a)s.backgrounds.a.events.push(...events);
 else registerBackgrounds(s,{actors:{a:s.actors.a},backgrounds:{a:{events,careers:{},proofs:[]}}});
 return s;
}
