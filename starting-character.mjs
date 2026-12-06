import {localHistoricalFacts,initialEraPotential} from './historical-eras.mjs';
import {racialProfile,validSubtype,validMixedHeritage,mortalBody,mortalDescent,raceOf,localMortalWeights,localMortalSubtypeWeights} from './species.mjs';
import {regionAt,annihilatedLocation} from './world-scope.mjs';
import {registeredOpeningTraining,openingTrainingReady} from './engine.mjs';
import {houseHeritages} from './starting-world-heritage.mjs';
import {transmitNewDescendants} from './families.mjs';
import {generateInitialInheritance} from './inheritance.mjs';
import {nativePool} from './world-inheritance.mjs';
import {registerBackgrounds} from './character-history.mjs';
import {drawPopulation,populationName} from './population.mjs';
import {mortalCommunities,YEAR} from './starting-world-data.mjs';
import {regionalPowers} from './starting-world-powers.mjs';
import {academyPolicies} from './starting-world-academy-prestige.mjs';
import {openingHousehold} from './starting-household.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const origins=['commoner','prospective-scholar','noble-descendant','experienced-worker'];
// Fresh worlds support living noble families across mortal ancestries; the
// authored fixed foundation retains its original identities and age bounds.
const nobleAgeLimit=p=>Math.min(p.typicalLifespan-p.adultYears-5,p.startingAgeLimit-2*p.adultYears-8);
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
 if(generatedWorld&&creation===undefined)creation={origin:'commoner',discipline:'none',family:'random'};
 const randomAll=creation?.randomize===true;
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
  const eligible=regions.filter(r=>(!creation?.priorInstitution||['random','none'].includes(creation.priorInstitution)||institutionChoice(creation.priorInstitution)?.[1]===r.id)&&(!creation?.house||r.houses.some(h=>'house-'+h[0]===creation.house))&&(!creation?.profession||creation.profession==='random'||localCareers(r.id).some(j=>j.profession===creation.profession&&(!creation.skill||j.skill===creation.skill))));
  if(!eligible.length)throw Error('no compatible starting region');region=choose(eligible).id;
 }
 if(!regions.some(r=>r.id===region))throw Error('invalid starting identity');
 if(playerName==='random')playerName=populationName(rng);
 if(creation?.race==='random'){
  if(creation.subtype!==undefined)throw Error('random race requires explicit primary ancestry for subtype');
  const working=creation.origin==='experienced-worker'||creation.profession||creation.years!==undefined;
  const eligible=[{race:'human'},{race:'human'},...mortalCommunities.filter(c=>c.region===region).map(c=>c.resident)].filter(x=>{
   const p=racialProfile(x.race);
   return (generatedWorld||!(creation.origin==='noble-descendant'||creation.house)||x.race==='human')&&(!creation.mixedHeritage||validMixedHeritage(x.race,x.subtype,creation.mixedHeritage))&&(playerAge==='random'||Number.isSafeInteger(playerAge)&&playerAge<=p.startingAgeLimit&&(!working||playerAge>=p.adultYears+(creation.years??2)))&&(!working||p.typicalLifespan>p.adultYears+(creation.years??2));
  });
  if(!eligible.length)throw Error('no compatible starting ancestry');const local=choose(eligible);creation.race=local.race;if(local.subtype)creation.subtype=local.subtype;
 }
 if(generatedWorld&&creation&&(creation.origin==='noble-descendant'||creation.house)&&creation.race===undefined&&region==='elaris')creation.race='elf';
 const profile=racialProfile(creation?.race??'human');if(!profile)throw Error('invalid starting race');
 if(playerAge==='random'){
  const min=profile.adultYears+(creation?.origin==='experienced-worker'||creation?.profession||creation?.years!==undefined?creation.years??2:0);
  const max=creation?.origin==='noble-descendant'||creation?.house?generatedWorld?Math.min(nobleAgeLimit(profile),min+9):27:Math.min(profile.typicalLifespan-1,min+30);
  if(!Number.isSafeInteger(min)||min<profile.adultYears||max<min)throw Error('invalid starting lineage or parental age');
  playerAge=min+drawPopulation(rng,max-min+1);
 }
 if(creation?.origin==='random'){
  const choices=['commoner','prospective-scholar',...(playerAge>=profile.adultYears+2?['experienced-worker']:[])];
  if((generatedWorld?playerAge>=profile.adultYears&&playerAge<=Math.min(nobleAgeLimit(profile),profile.adultYears+9):(creation.race??'human')==='human'&&!creation.mixedHeritage&&playerAge>=18&&playerAge<=27)&&drawPopulation(rng,100)<2)choices.push('noble-descendant');
  creation.origin=creation.house?'noble-descendant':creation.profession||creation.years!==undefined?'experienced-worker':choose(choices);
 }
 if(creation?.origin==='noble-descendant'&&creation.house===undefined)creation.house='house-'+choose(regions.find(r=>r.id===region).houses)[0];
 if(creation?.discipline==='random')creation.discipline=creation.origin==='noble-descendant'?'none':choose(randomAll?['none','none','none',...disciplines]:disciplines);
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
 if(generatedWorld&&creation&&creation.family===undefined&&creation.origin!=='noble-descendant')creation.family='random';
 if(creation?.family==='random'){if(generatedWorld&&creation.origin==='noble-descendant')delete creation.family;else creation.family=creation.parentNames!==undefined?'local':creation.origin!=='noble-descendant'&&possibleParent&&drawPopulation(rng,3)!==0?'local':'none';}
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
 if(!rec(creation)||Object.keys(creation).some(k=>!['origin','house','discipline','persona','race','subtype','mixedHeritage','upbringing','profession','skill','gender','years','family','possessions','parentNames','priorInstitution','priorPractice','nativeHistory'].includes(k))||creation.race!==undefined&&!racialProfile(creation.race)||creation.subtype!==undefined&&!validSubtype(creation.race,creation.subtype)||creation.mixedHeritage!==undefined&&!validMixedHeritage(creation.race,creation.subtype,creation.mixedHeritage)||creation.upbringing!==undefined&&!regions.some(r=>r.id===creation.upbringing)||!origins.includes(creation.origin)||creation.discipline!==undefined&&!disciplines.includes(creation.discipline))throw Error('invalid character creation');
 if(creation.origin==='noble-descendant'){
  if(generatedWorld&&creation.mixedHeritage&&creation.family==='none')throw Error('mixed noble ancestry requires a recorded second parent');
  if(!regions.find(r=>r.id===region)?.houses.some(h=>'house-'+h[0]===creation.house)||(!generatedWorld?(creation.race!==undefined&&creation.race!=='human'||creation.mixedHeritage!==undefined||age>27):age>nobleAgeLimit(racialProfile(creation.race??'human'))||creation.mixedHeritage&&Math.max(age,racialProfile(creation.race??'human').adultYears+9)+racialProfile(creation.mixedHeritage.race).adultYears+3>racialProfile(creation.mixedHeritage.race).startingAgeLimit))throw Error('invalid starting lineage or parental age');
 }else if(own(creation,'house'))throw Error('family requires noble origin');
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
// Staged creation derives its options from the already registered campaign,
// not from the representative opening catalogue. These are choices, not
// newly generated institutions or substituted relatives.
const ageAt=(s,id)=>{const l=s.lifecycles?.[id];return l?Math.floor((l.ageSeconds+s.time-l.registeredAt)/YEAR):0;};
const resident=(s,id)=>s.actors[id]?.living?.origin==='mortal'&&s.actors[id].living.health.hp>0&&!s.lifecycles?.[id]?.death;
const narrative=(s,id)=>s.world.facts[id]?.kind==='fact'&&s.world.facts[id].discovery==='narrative';
const placeKinds=new Set(['city','settlement','estate','village','town']);
export function establishedOpeningOptions(s){
 // An inhabited settlement can be represented by a civilian cohort without
 // requiring a named actor merely to make it eligible for an opening. Dead
 // residents, the reserved player and destroyed worlds do not qualify.
 const inhabited=new Set(Object.entries(s.actors).filter(([id,a])=>id!=='a'&&a.agency&&resident(s,id)).map(([,a])=>a.location));
 for(const c of Object.values(s.civilianSettlements??{}))if(c.resident>0)inhabited.add(c.location);
 const locations=Object.entries(s.world.entities).filter(([id,e])=>placeKinds.has(e.kind)&&inhabited.has(id)&&!annihilatedLocation(s,id)).map(([id,e])=>({id,name:e.name,region:regionAt(s,id)??s.expandedSettlements?.[id]?.region??id.replace(/-capital$/,''),ancestry:localMortalWeights(s,id)}));
 const where=new Set(locations.map(x=>x.id)),jobs=new Map();
 for(const t of Object.values(s.targets)){
  const p=t.profession,org=p&&s.organisations?.[p.employer],role=org?.entryRole;
  if(!where.has(t.location)||p?.kind!=='work'||!org||!role||org.roles[role]?.permissions.length!==0||org.roles[role].credential||t.affiliation&&!t.affiliation.roles.includes(role)||org.academy)continue;
  const info=[org.entryFact,'fact-'+p.employer,...Object.keys(s.world.facts).filter(k=>s.world.facts[k].entityId===p.employer)].find(k=>narrative(s,k));
  if(!info)continue;
  // Ordinary work records name skills in requiresSkills/development; a
  // single skill field is optional. A background with one skill must
  // cover every mandatory skill of the particular work opportunity.
  const required=p.requiresSkills??[],skills=[...new Set([...(p.skill?[p.skill]:[]),...required,...(p.development?.skills??[])])].filter(k=>s.economy?.professions[p.profession]?.skills.includes(k)&&required.every(r=>r===k));
  for(const skill of skills){
   const colleague=Object.keys(org.members).find(id=>resident(s,id)&&s.actors[id].agency&&s.actors[id].location===t.location&&s.actors[id].career?.[p.profession]?.skills.includes(skill)&&s.actors[id].knowledge.some(k=>narrative(s,k)&&s.world.entities[s.world.facts[k].entityId]?.links.some(l=>l.kind==='actor'&&l.id===id)));
   if(!colleague)continue;
   const contact=s.actors[colleague].knowledge.find(k=>narrative(s,k)&&s.world.entities[s.world.facts[k].entityId]?.links.some(l=>l.kind==='actor'&&l.id===colleague));
   const x={location:t.location,id:p.employer,profession:p.profession,skill,role,info,colleague,contact};
   jobs.set([x.location,x.id,x.profession,x.skill].join(':'),x);
  }
 }
 const families=[];
 for(const [id,f] of Object.entries(s.families??{})){
  const candidates=Object.keys(s.kinship??{}).filter(a=>resident(s,a)&&s.kinship[a].houses.includes(id)&&where.has(s.actors[a].location)&&ageAt(s,a)>=racialProfile(raceOf(s.actors[a].living),s).adultYears+1);
  if(!candidates.length)continue;
  families.push({id,name:s.world.entities[id].name,noble:['house','noble-house','royal-house'].includes(s.world.entities[id].kind)&&!!f.succession,parents:candidates.map(a=>({id:a,name:s.actors[a].living.name,location:s.actors[a].location,age:ageAt(s,a),race:raceOf(s.actors[a].living)}))});
 }
 return {locations,jobs:[...jobs.values()],families,training:locations.flatMap(x=>registeredOpeningTraining(s,x.id).map(t=>({...t,location:x.id})))};
}
// Optional opening supplies come from the established community, not a
// globally registered native material or a distant market's inventory.
function localOpeningFood(s,location){
 const food=k=>s.goods?.items[k]?.kind==='food';
 const local=Object.values(s.civilianSettlements??{}).find(c=>c.location===location&&c.resident>0&&food(c.food));
 if(local)return local.food;
 return Object.values(s.targets).find(t=>t.location===location&&!t.secret&&t.goods?.kind==='buy'&&food(t.goods.item)&&!t.affiliation&&!t.treatyAccess&&!t.opportunity&&!t.goods.requiresKnowledge?.length)?.goods.item;
}
export function resolveEstablishedIdentity(s,{playerName,region,location,playerAge,creation}={},seed,canonicalRegions,authoredWorld=false){
 if(creation!==undefined&&!rec(creation))throw Error('invalid character creation');
 const o=structuredClone(creation??{origin:'commoner',discipline:'none',family:'random'}),rng={rng:seed},draw=n=>drawPopulation(rng,n),choose=xs=>{if(!xs.length)throw Error('no compatible established opening options');return xs[draw(xs.length)];},randomAll=o.randomize===true;
 delete o.randomize;
 if(Object.keys(o).some(k=>!['origin','house','familyId','parents','discipline','persona','race','subtype','mixedHeritage','upbringing','profession','skill','gender','years','family','possessions','parentNames','priorInstitution','priorPractice','nativeHistory','nativeLaw','nativeTraining','historicalAttainment'].includes(k)))throw Error('invalid established character options');
 const catalog=establishedOpeningOptions(s);
 if(randomAll){playerName??='random';region??='random';playerAge??='random';for(const k of ['origin','race','discipline','gender','persona','family','possessions'])o[k]??='random';}
 if(playerName==='random'||playerName===undefined)playerName=populationName(rng);
 if(typeof playerName!=='string'||!playerName.trim())throw Error('invalid character name');
 // A region may be given as an actual inhabited settlement ID for
 // convenience. A separately specified location must agree with region.
 if(region&&region!=='random'&&catalog.locations.some(x=>x.id===region)){if(location&&location!==region)throw Error('conflicting opening location');location=region;region=undefined;}
 const familyId=o.house??o.familyId;
 if(o.house&&o.familyId||o.parents!==undefined&&(!Array.isArray(o.parents)||!o.parents.length||o.parents.length>2||new Set(o.parents).size!==o.parents.length)||o.parents&&!familyId)throw Error('invalid established family selection');
 const family=familyId?catalog.families.find(f=>f.id===familyId):null;
 if(familyId&&!family||o.house&&!family.noble)throw Error('unknown established family');
 if(family){if(o.origin&&o.origin!=='random'&&((o.origin==='noble-descendant')!==!!o.house))throw Error('incompatible established origin');o.origin=o.house?'noble-descendant':o.origin==='random'||!o.origin?'commoner':o.origin;}
 if(o.priorInstitution&& !['random','none'].includes(o.priorInstitution)||o.profession&&o.profession!=='random'||o.years!==undefined){if(o.origin&& !['random','experienced-worker'].includes(o.origin))throw Error('profession requires experienced background');o.origin='experienced-worker';}
 const jobsAt=loc=>catalog.jobs.filter(j=>j.location===loc&&(!o.priorInstitution||['random','none'].includes(o.priorInstitution)||j.id===o.priorInstitution)&&(!o.profession||o.profession==='random'||j.profession===o.profession)&&(!o.skill||o.skill==='random'||j.skill===o.skill));
 let places=catalog.locations.filter(x=>(!location||location==='random'||x.id===location)&&(!region||region==='random'||x.region===region||x.id===region+'-capital')&&(!family||family.parents.some(p=>p.location===x.id&&(!o.parents||o.parents.includes(p.id))))&&(o.origin!=='experienced-worker'||jobsAt(x.id).length));
 if(!places.length)throw Error('no compatible established settlement');
 // Preserve the customary explicit kingdom-capital selection; random or
 // family/occupation-constrained selection may use all actual settlements.
 const fixed=places.find(x=>x.id===(region&&region!=='random'?region+'-capital':'valedorn-capital'));
 const place=location&&location!=='random'?places[0]:(!randomAll&&region!=='random'&&!family&&!o.priorInstitution&&fixed?fixed:choose(places));
 const loc=place.id;region=place.region;
 let parents=[],ancestry,chosenFamily=family;
 if(!chosenFamily&&o.origin==='noble-descendant'){
  const available=catalog.families.filter(f=>f.noble&&f.parents.some(p=>p.location===loc));chosenFamily=choose(available);o.house=chosenFamily.id;
 }
 if(chosenFamily){
  const local=chosenFamily.parents.filter(p=>p.location===loc),selected=o.parents??[local.find(p=>p.id===s.families[chosenFamily.id].succession?.descendantOf)?.id??local[0]?.id];
  if(selected.some(p=>!resident(s,p)||s.actors[p].location!==loc||!s.kinship[p]||!s.kinship[p].houses.includes(chosenFamily.id)&&!selected.some(q=>s.kinship[q]?.houses.includes(chosenFamily.id)))||!selected.some(p=>s.kinship[p]?.houses.includes(chosenFamily.id)))throw Error('incompatible established parents');
  parents=selected;
  ancestry=mortalDescent(parents.map(p=>s.actors[p].living),s);
  if(o.race&&o.race!=='random'&&o.race!==ancestry.race||o.subtype!==undefined&&o.subtype!==ancestry.subtype||o.mixedHeritage!==undefined&&JSON.stringify(o.mixedHeritage)!==JSON.stringify(ancestry.mixedHeritage))throw Error('ancestry conflicts with established parents');
  Object.assign(o,ancestry);delete o.parents;delete o.familyId;
  if(o.family==='local'||o.parentNames)throw Error('established parents cannot be regenerated');
  o.family='none';
 }else if(o.race==='random'){
  const weighted=entries=>{const pairs=Object.entries(entries).filter(([,v])=>v>0);let n=draw(pairs.reduce((a,[,v])=>a+v,0));for(const [k,v] of pairs){if(n<v)return k;n-=v;}};
  const weights=Object.fromEntries(Object.entries(place.ancestry).filter(([race])=>{const p=racialProfile(race,s);return p&&(!Number.isSafeInteger(playerAge)||playerAge<=p.startingAgeLimit)&&(!o.mixedHeritage||validMixedHeritage(race,undefined,o.mixedHeritage,s));}));
  if(!Object.keys(weights).length)throw Error('no compatible local ancestry');
  o.race=weighted(weights);const subtype=weighted(localMortalSubtypeWeights(s,loc,o.race));if(subtype)o.subtype=subtype;
 }
 o.race??='human';
 const profile=racialProfile(o.race,s);if(!profile||o.subtype!==undefined&&!validSubtype(o.race,o.subtype,s)||o.mixedHeritage&&!validMixedHeritage(o.race,o.subtype,o.mixedHeritage,s))throw Error('invalid established ancestry');
 const siblings=Object.entries(s.kinship??{}).filter(([,k])=>k.parents.some(p=>parents.includes(p))).map(([id,k])=>({id,age:ageAt(s,id),birthOrder:k.birthOrder}));
 const maxAge=parents.length?Math.min(profile.startingAgeLimit,...parents.map(p=>ageAt(s,p)-racialProfile(raceOf(s.actors[p].living),s).adultYears),...siblings.map(k=>k.age-1)):profile.startingAgeLimit;
 if(playerAge==='random'){const min=parents.length?1:profile.adultYears+(o.origin==='experienced-worker'?(o.years??2):0),max=Math.min(maxAge,min+30);if(max<min)throw Error('no compatible starting age');playerAge=min+draw(max-min+1);}
 playerAge??=profile.adultYears;
 if(!Number.isSafeInteger(playerAge)||playerAge<1||playerAge>maxAge)throw Error('invalid established lineage or age');
 if(o.origin==='random')o.origin=choose(['commoner','prospective-scholar',...(playerAge>=profile.adultYears+2&&jobsAt(loc).length?['experienced-worker']:[])]);
 o.origin??='commoner';if(!origins.includes(o.origin)||o.origin==='noble-descendant'&&!chosenFamily)throw Error('invalid established origin');
 let institution,job;
 if(o.origin==='experienced-worker'){
  if(playerAge<profile.adultYears+2)throw Error('invalid experienced background');
  job=choose(jobsAt(loc));o.profession=job.profession;o.skill=job.skill;
  if(randomAll&&o.years===undefined)o.years=2+draw(Math.min(11,playerAge-profile.adultYears-1));o.years??=2;
  if(!Number.isSafeInteger(o.years)||o.years<2||o.years>playerAge-profile.adultYears)throw Error('invalid experienced years');
  if(o.priorInstitution!=='none'&&(o.priorInstitution!=='random'&&o.priorInstitution!==undefined||randomAll&&draw(2)===0||o.priorInstitution==='random'&&draw(2)===0)){institution=job;o.priorInstitution=job.id;}else o.priorInstitution='none';
  if(o.priorPractice==='random'||randomAll&&o.priorPractice===undefined)o.priorPractice=choose(['routine','skilled']);
  if(o.priorPractice!==undefined&&!['routine','skilled'].includes(o.priorPractice))throw Error('invalid historical practice');
 }else if(['profession','skill','years','priorInstitution','priorPractice'].some(k=>own(o,k)))throw Error('profession requires experienced background');
 if(o.discipline==='random')o.discipline=o.origin==='noble-descendant'?'none':choose(['none','none',...disciplines]);if(o.discipline!==undefined&&!disciplines.includes(o.discipline))throw Error('invalid discipline');
 if(o.gender==='random')o.gender=choose(['woman','man','nonbinary']);if(o.gender!==undefined&&(typeof o.gender!=='string'||!o.gender.trim()||o.gender.length>80))throw Error('invalid gender');
 if(o.persona==='random'||o.persona===undefined)o.persona=randomPersona(choose);
 if(o.upbringing==='random')o.upbringing=choose(catalog.locations).id;
 if(o.upbringing!==undefined&&!s.world.entities[o.upbringing])throw Error('invalid upbringing');
 if(o.possessions==='random')o.possessions=authoredWorld&&!localOpeningFood(s,loc)?'none':choose(['none','provisions']);if(o.possessions!==undefined&&!['none','provisions'].includes(o.possessions))throw Error('invalid possessions');
 const secondary=o.mixedHeritage&&racialProfile(o.mixedHeritage.race,s),possible=[profile,...(secondary?[secondary]:[])].every(p=>playerAge+p.adultYears+3<=p.typicalLifespan);
 if(o.family==='random')o.family=possible&&draw(3)!==0?'local':'none';
 if(o.family==='local'){if(!possible)throw Error('invalid living parent history');o.parentNames??=Array.from({length:secondary?2:1+draw(2)},()=>populationName(rng));if(!Array.isArray(o.parentNames)||(secondary?o.parentNames.length!==2:![1,2].includes(o.parentNames.length))||o.parentNames.some(n=>typeof n!=='string'||!n.trim()))throw Error('invalid parent names');}
 else if(o.parentNames!==undefined||o.family!==undefined&&o.family!=='none')throw Error('invalid family choice');
 const canonical=!authoredWorld&&canonicalRegions.some(r=>r.id===region)&&loc===region+'-capital';
 const localTraining=catalog.training.filter(t=>t.location===loc&&t.discipline===o.discipline&&(!t.institution||institution?.id===t.institution)&&(!t.family||chosenFamily?.id===t.family));
 if(o.nativeTraining!==undefined&&(!Array.isArray(o.nativeTraining)||!o.nativeTraining.length||o.nativeTraining.length>12||o.nativeTraining.some(id=>typeof id!=='string'||!localTraining.some(t=>t.targetId===id))))throw Error('invalid established training sequence');
 const nativeLaw=o.nativeLaw??(o.nativeTraining?localTraining.find(t=>t.targetId===o.nativeTraining[0]).law:'foundation-'+o.discipline);
 // An established practitioner may have learned a registered law before arriving here. Local instruction remains necessary for simulated opening training, not a directly authored biography.
 const lawRegistry={martial:'martialLaws',arcane:'arcaneLaws',soul:'soulLaws',runic:'runicLaws',dimensional:'dimensionalLaws',transmutation:'transmutationLaws',covenant:'covenantLaws',mysticism:'mysticismLaws'}[o.discipline],directLaw=!!o.historicalAttainment?.native?.[o.discipline]&&!!lawRegistry&&own(s[lawRegistry],nativeLaw);
 if(o.nativeLaw!==undefined&&!localTraining.some(t=>t.law===nativeLaw)&&!directLaw||o.nativeTraining?.some(id=>!localTraining.some(t=>t.targetId===id&&t.law===nativeLaw)))throw Error('invalid local native law');
 if(o.historicalAttainment!==undefined){
  const p=o.historicalAttainment;
  if(!rec(p)||Object.keys(p).some(k=>!['native','mana','stock','coins','biography','knownFacts'].includes(k))||p.biography!==undefined&&(typeof p.biography!=='string'||!p.biography.trim())||p.knownFacts!==undefined&&(!Array.isArray(p.knownFacts)||new Set(p.knownFacts).size!==p.knownFacts.length||p.knownFacts.some(k=>typeof k!=='string'||!narrative(s,k)))||p.native!==undefined&&(!rec(p.native)||Object.keys(p.native).length!==1||!own(p.native,o.discipline)||!disciplines.includes(o.discipline)||o.discipline==='none')||p.native===undefined&&(p.mana!==undefined||p.stock===undefined&&p.coins===undefined)||p.stock!==undefined&&(!rec(p.stock)||o.possessions==='provisions')||o.nativeTraining!==undefined||o.nativeHistory!==undefined&&o.nativeHistory!=='none')throw Error('invalid direct historical character attainment');
 }
 const available=localTraining.filter(t=>t.law===nativeLaw);
 const legacy=canonical&&!chosenFamily&&!o.nativeLaw&&!o.nativeTraining&&openingNativeTargets(o.discipline,region).length>0;
 if(o.nativeTraining&&o.nativeHistory===undefined)o.nativeHistory=o.nativeTraining.length>3?'experienced':'introductory';
 if(o.nativeHistory==='random')o.nativeHistory=playerAge>=profile.adultYears&&(available.length||legacy)?choose(['none','introductory','experienced']):'none';
 if(o.nativeHistory!==undefined&&(!['none','introductory','experienced'].includes(o.nativeHistory)||o.nativeHistory!=='none'&&(playerAge<profile.adultYears||!available.length&&!legacy))||o.nativeTraining&&o.nativeHistory==='none'||o.nativeTraining&&o.nativeHistory==='introductory'&&o.nativeTraining.length>3)throw Error('invalid local native history');
 const training=o.nativeHistory&&o.nativeHistory!=='none'&&(o.nativeTraining||!legacy)?{law:nativeLaw,targets:available.map(t=>t.targetId),sequence:o.nativeTraining}:undefined;
 const facts=[...new Set([...localHistoricalFacts(s,loc),...(o.upbringing&&(s.worldScopes?.[o.upbringing]?.kind==='region'||s.worldScopes?.[o.upbringing]?.kind==='world'||regionAt(s,o.upbringing))?localHistoricalFacts(s,o.upbringing):[]),...Object.values(s.targets).filter(t=>t.location===loc&&t.context?.publicNotice).flatMap(t=>t.context.successFacts),s.expandedSettlements?.[loc]?.fact,s.worldScopes?.[region]?.fact,'fact-'+region+'-public',...(canonical?['fact-'+region+'-academy',...mortalCommunities.filter(c=>c.region===region).map(c=>'fact-'+c.id)]:[])].filter(k=>narrative(s,k)))];
 const familyFact=chosenFamily?[...Object.keys(s.world.facts).filter(k=>s.world.facts[k].entityId===chosenFamily.id&&narrative(s,k))][0]:undefined;
 return {playerName,region,playerAge,creation:o,openingStats:randomAll?{attribute:10+draw(7),coins:6+draw(19)}:undefined,context:{location:loc,...(authoredWorld?{authoredWorld:true}:{}),parents,family:chosenFamily?.id,familyFact,birthOrder:1+Math.max(0,...siblings.map(k=>k.birthOrder)),institution,facts,training,...(o.nativeLaw||training?{nativeLaw}:{})}};
}
export function initializeCharacter(s,creation,region,age,register,worldSeed,established,era){
 if(!creation)return s;
 const a=s.actors.a,origin=creation.origin,house=creation.house??established?.family,slug=!established?.authoredWorld&&house?.startsWith('house-')?house.slice(6):null,parent=established?established.parents[0]:slug?slug+'-head':null,place=established?.location??(parent?s.actors[parent].location:a.location),heritage=slug?houseHeritages[slug]:null,discipline=creation.discipline??heritage?.system??'none',nativeLaw=established?.nativeLaw??'foundation-'+discipline;
 initialEraPotential(s,a.living,worldSeed,era,creation.upbringing??place,place);
 const job=origin==='experienced-worker'?{profession:creation.profession,skill:creation.skill,years:creation.years??2}:null;
 if(creation.gender!==undefined)a.living.gender=creation.gender.trim();
 const bio='fact-player-origin',person='person-player',description=(job?a.living.name+' has worked for '+job.years+' years in '+job.profession.replaceAll('-',' ')+' in '+s.world.entities[place].name+', learning '+job.skill+'. No licence, office or native rank is conferred.':origin==='noble-descendant'?a.living.name+' is a recognised child of '+s.actors[parent].living.name+' of '+s.world.entities[house].name+'. Family descent confers no appointed office, licence or achieved cultivation rank.':origin==='prospective-scholar'?a.living.name+' arrives in '+s.world.entities[place].name+' seeking an education. Admission and training must be earned.':a.living.name+' begins as an ordinary resident of '+s.world.entities[place].name+'.')+(creation.upbringing?' Raised among the communities of '+s.world.entities[creation.upbringing].name+'.':'');
 const entity={kind:'person',name:a.living.name,summary:description,links:[{kind:'actor',id:'a'},{kind:'entity',id:place},...(creation.upbringing&&creation.upbringing!==place?[{kind:'entity',id:creation.upbringing}]:[]),...(house?[{kind:'entity',id:house}]:[])]};
 const batch={entities:{[person]:entity},facts:{[bio]:{entityId:person,text:description,kind:'fact',discovery:'narrative'}}};
 const historyFacts=[],careerEvents=[],memberships={};
 if(creation.historicalAttainment){
  const fact='fact-player-native-attainment';batch.facts[fact]={entityId:person,text:creation.historicalAttainment.biography?.trim()??(creation.historicalAttainment.native?a.living.name+' developed established '+discipline+' capabilities before the present story.':a.living.name+' acquired personal savings or belongings before the present story.'),kind:'fact',discovery:'narrative'};historyFacts.push(fact,...(creation.historicalAttainment.knownFacts??[]));careerEvents.push({fact,ageSeconds:age*YEAR});
 }
 const institution=job&&creation.priorInstitution&&creation.priorInstitution!=='none'?creation.priorInstitution:null;
 const skilled=job&&creation.priorPractice==='skilled';
 if(skilled){const fact='fact-player-practice';batch.facts[fact]={entityId:person,text:a.living.name+' demonstrated reliable ordinary '+job.skill+' through earlier practical work. This is not a professional examination or native attainment.',kind:'fact',discovery:'narrative'};historyFacts.push(fact);careerEvents.push({fact,ageSeconds:age*YEAR});}
 if(institution){
  const org=s.organisations[institution],colleague=s.actors[established?.institution?.colleague??institution+'-worker'],info=established?.institution?.info??'fact-'+institution,contact=established?.institution?.contact??'fact-'+institution+'-worker-biography',fact='fact-player-affiliation';
  if(!org||!colleague||!s.world.facts[info]||!s.world.facts[contact])throw Error('historical institution unavailable');
  batch.facts[fact]={entityId:person,text:a.living.name+' worked as an ordinary member of '+s.world.entities[institution].name+' and knows fellow member '+colleague.living.name+'. No office, examination result or special authority is conferred.',kind:'fact',discovery:'narrative'};
  historyFacts.push(fact,info,contact);careerEvents.push({fact,ageSeconds:(age-job.years)*YEAR});memberships[institution]={fact,role:established?.institution?.role??'member',standing:1};
 }
 const contextual=!established&&worldSeed!==undefined?openingHousehold(s,creation,region,age,worldSeed,batch):null;
 if(contextual)historyFacts.push(...contextual.facts);
 if(creation.family==='local'&&!contextual){
  const family='family-player',home=established?.location??region+'-capital',familyFact='fact-player-family',parents=[],primary={race:creation.race??'human',subtype:creation.subtype},profiles=[primary,...(creation.mixedHeritage?[creation.mixedHeritage]:creation.parentNames.length===2?[primary]:[])];
  batch.entities[family]={kind:'family',name:a.living.name.split(' ').at(-1)+' family',summary:'An ordinary local family, with no hereditary office.',links:[{kind:'entity',id:home}]};
  batch.families={[family]:{law:[]}};batch.kinship={};batch.actors={};batch.targets={};batch.lifecycles={};batch.accounts=[];batch.stocks={};
  for(const [i,p] of profiles.entries()){
   const id='player-parent-'+(i+1),name=creation.parentNames[i],key='person-'+id,fact='fact-'+id+'-biography',story=name+' is a parent of '+a.living.name+' and resides in '+s.world.entities[home].name+'.';
   parents.push(id);historyFacts.push(fact);
   batch.entities[key]={kind:'person',name,summary:story,links:[{kind:'actor',id},{kind:'entity',id:home},{kind:'entity',id:family}]};
   batch.facts[fact]={entityId:key,text:story,kind:'fact',discovery:'narrative'};
   batch.actors[id]={controller:'world',location:home,mana:60,attribute:14,proficiency:1,knowledge:[fact,bio,familyFact],living:mortalBody(name,p.race,p.subtype,undefined,s),agency:{personality:{ambition:40,diligence:65,caution:60,compassion:65,sociability:50},relationships:{a:{trust:35,respect:15,affection:35,fear:0,resentment:0,loyalty:15,dependence:0,compatibility:0}},goals:[],memory:[],consents:[],shareable:[fact,familyFact],carePolicy:'trusted',routine:{interval:3600,nextAt:s.time+3600}}};
   batch.accounts.push(id);batch.stocks[id]={};batch.lifecycles[id]={ageSeconds:(age+racialProfile(p.race,s).adultYears+3)*YEAR};
   batch.kinship[id]={houses:[family],parents:[],birthOrder:1,legitimacy:'recognised',fact};
   batch.targets['greet-'+id]={location:home,progress:0,social:{npc:id,kind:'greet',seconds:60}};
  }
  batch.facts[familyFact]={entityId:person,text:a.living.name+' grew up with '+creation.parentNames.join(' and ')+'.',kind:'fact',discovery:'narrative'};
  batch.kinship.a={houses:[family],parents,birthOrder:1,legitimacy:'recognised',fact:familyFact};historyFacts.push(familyFact);
 }
 if(creation.possessions==='provisions'){
  // Ordinary genesis belongings, never a runtime grant or duplicate stock owner.
  const item=established?.authoredWorld?localOpeningFood(s,place):'highmere-grain';if(!s.goods?.items[item])throw Error('starting provisions unavailable');
  s.goods.stocks.a[item]=2;
  const fact='fact-player-possessions';batch.facts[fact]={entityId:person,text:a.living.name+' carries two portions of grain from earlier household supplies.',kind:'fact',discovery:'narrative'};historyFacts.push(fact);
 }
 if(established?.parents.length){const familyFact='fact-player-family';batch.facts[familyFact]={entityId:person,text:a.living.name+' belongs to '+s.world.entities[house].name+'. Recorded parents: '+established.parents.map(id=>s.actors[id].living.name).join(' and ')+'. No office follows automatically.',kind:'fact',discovery:'narrative'};batch.kinship={a:{houses:[house],parents:established.parents,birthOrder:established.birthOrder,legitimacy:'recognised',fact:familyFact}};historyFacts.push(familyFact,...established.parents.map(id=>s.kinship[id].fact),...(established.familyFact?[established.familyFact]:[]));}
 else if(parent&&!contextual){batch.kinship={a:{houses:[house],parents:[parent],birthOrder:worldSeed!==undefined&&age>s.lifecycles[slug+'-heir'].ageSeconds/YEAR?1:1+Math.max(0,...Object.values(s.kinship).filter(k=>k.parents.includes(parent)).map(k=>k.birthOrder)),legitimacy:'recognised',fact:bio}};}
 if(creation.persona!==undefined)batch.personas={a:{profile:creation.persona,historyFacts:[...new Set([bio,...historyFacts])]}};
 if(discipline==='arcane')batch.arcaneEnroll={a:{law:nativeLaw,talent:{group:'arcane',disciplines:['arcane']}}};
 for(const system of ['dimensional','transmutation','covenant'])if(discipline===system)batch[system+'Enroll']={a:{law:nativeLaw,talent:{group:system,disciplines:[system]}}};
 if(!established?.authoredWorld&&discipline==='covenant'&&nativeLaw==='foundation-covenant')batch.targets={...batch.targets,'root-offer-player-song':{location:'elaris-capital',progress:0,covenant:{law:'foundation-covenant',kind:'offer-communion',seconds:30,dc:1,subject:'a',fact:'fact-root-echo-observance'}}};
 if(discipline==='martial')batch.martialEnroll={a:{law:nativeLaw,talent:{group:'martial',disciplines:['martial']}}};
 if(discipline==='soul')batch.soulEnroll={a:{law:nativeLaw,talent:{group:'soul',disciplines:['soul']}}};
 if(discipline==='mysticism'){
  batch.mysticismEnroll={a:{law:nativeLaw,talent:{group:'sacred',disciplines:['mysticism']}}};
  if(!established?.authoredWorld&&nativeLaw==='foundation-mysticism'){batch.targets??={};for(const [slug,region] of [['hearth','valedorn'],['stars','asteria'],['tides','lythria']])for(const [suffix,site] of [['','sacred-site-'+slug],['-field','wild-'+region+'-sacred-site']])batch.targets[slug+'-answer-player'+suffix]={location:'divine-heavens',progress:0,mysticism:{law:'foundation-mysticism',kind:'answer',seconds:30,dc:1,site,subject:'a'}};}
 }
 if(discipline==='runic')batch.runicEnroll={a:{law:nativeLaw}};
 // The native owner derives its correlated sub-aptitudes from the already
 // established latent potential. It must not draw or replace that base.
 for(const system of ['martial','arcane','soul','dimensional','transmutation','covenant','mysticism'])if(batch[system+'Enroll']&&a.living.development?.potential.some(g=>g.disciplines.includes(system)))delete batch[system+'Enroll'].a.talent;
 s=register(s,batch,'player-origin');
 if(contextual){for(const id of contextual.all){const npc=s.actors[id];npc.knowledge=[...new Set([...npc.knowledge,...contextual.known])];if(contextual.relationships[id])Object.assign(npc.agency.relationships,contextual.relationships[id]);if(!contextual.existing.includes(id))s.economy.balances[id]=10;}}
 // This constructor is the only special case: the fixture actor is new to
 // this campaign but already registered. Use the same historical owner as
 // new NPCs, without exposing an existing-actor GM history overwrite.
 {s.actors.a.knowledge=[...new Set([...s.actors.a.knowledge,bio,...historyFacts])];const events=[...(job?[{fact:bio,ageSeconds:(age-job.years)*YEAR}]:[{fact:bio,ageSeconds:age*YEAR}]),...careerEvents,...historyFacts.filter(k=>k==='fact-player-family'||k==='fact-player-possessions').map(fact=>({fact,ageSeconds:fact==='fact-player-family'?0:age*YEAR}))].sort((a,b)=>a.ageSeconds-b.ageSeconds);registerBackgrounds(s,{actors:{a:s.actors.a},backgrounds:{a:{events,careers:job?{[job.profession]:{fact:bio,record:{cp:Math.min(job.years,12),skills:[job.skill],qualifications:[],reputation:0,...(skilled?{mastery:{[job.skill]:20}}:{})}}}:{},proofs:[],memberships}}});}
 if(institution){
  // Genesis establishes only the NPC's prior acquaintance, never the player's feelings or future assent.
  const colleague=s.actors[established?.institution?.colleague??institution+'-worker'];colleague.knowledge=[...new Set([...colleague.knowledge,bio,'fact-player-affiliation'])];colleague.agency.relationships.a={trust:15,respect:15,affection:5,fear:0,resentment:0,loyalty:0,dependence:0,compatibility:0};
 }
 if(discipline==='mysticism'&&!established?.authoredWorld&&nativeLaw==='foundation-mysticism')for(const slug of ['hearth','stars','tides'])for(const suffix of ['','-field'])s.actors['deity-'+slug].agency.goals.push({id:'answer-player'+suffix,intent:'cultivate-mysticism',targetId:slug+'-answer-player'+suffix,motive:'social',priority:100,repeat:true,done:false,cooldown:30});
 if(!established?.authoredWorld&&discipline==='covenant'&&nativeLaw==='foundation-covenant')s.actors['root-echo'].agency.goals.push({id:'share-player-song',intent:'cultivate-covenant',targetId:'root-offer-player-song',motive:'social',priority:81,repeat:true,done:false,cooldown:30});
 // The player already exists as the constructor's fixture actor. Invoke the
 // very same parent-first transmission routine exactly once at genesis.
 if(parent)transmitNewDescendants(s,['a']);
 if(established?.parents.length)for(const id of established.parents){const npc=s.actors[id];npc.knowledge=[...new Set([...npc.knowledge,bio,'fact-player-family'])];}
 // An adult starting character has no new birth event. Family law remains first;
 // the shared draw records even an ordinary outcome and cannot retry it.
 if(discipline!=='none'&&s.inheritancePools?.[nativePool(discipline)])generateInitialInheritance(s,'a',[nativePool(discipline)]);
 s.actors.a.location=place;
 const facts=[bio,...historyFacts,...(creation.upbringing?['fact-'+creation.upbringing+'-public'].filter(k=>narrative(s,k)):[]),...(parent&&!established?[s.kinship[parent].fact,'fact-'+house]:[])];
 return {state:s,facts};
}

// Genesis only: the ordinary resolver remains the sole owner of the actions,
// costs, native evidence, time, RNG and outcomes. No backdated action receipts.
export function resolveOpeningNativeHistory(s,creation,region,age,register,resolve,established){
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
 if(established?.training){
  const plan=established.training,counts=new Map(),budget=experienced?12:3;
  for(let i=0;i<budget;i++){
   const target=plan.sequence?plan.sequence[i]:plan.targets.find(id=>(counts.get(id)??0)<(experienced?3:1)&&openingTrainingReady(s,'a',id,discipline,plan.law,'player'));
   if(!target||!openingTrainingReady(s,'a',target,discipline,plan.law,'player'))break;
   counts.set(target,(counts.get(target)??0)+1);if(!act(target,'cultivate-'+discipline).success)break;
  }
 }else if(discipline==='arcane'){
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
