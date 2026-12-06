// WG-02: distinct inhabited polities authored into the existing world.
// Profiles are examples for genesis, not a new sovereignty or race engine.
import {drawPopulation,populationName} from './population.mjs';
import {mortalBody,racialProfile} from './species.mjs';
import {eraCulture,eraTalent} from './historical-eras.mjs';
const YEAR=365*86400;
const profiles={
 cultivation:{title:'Lineage Confederacy',race:'elf',secondary:'human',government:'dynastic',office:'Lineage regent',profession:'lineage-instruction',skill:'method-comparison',job:'Method examiner',purpose:'comparing schools of cultivation and maintaining recognised lineage archives',origin:'mutual protection agreements between independent cultivation families',population:3400,production:32,travel:1800,ancient:'soul'},
 withering:{title:'Archive Protectorate',race:'dwarf',secondary:'halfling',government:'appointed',office:'Chief conservator',profession:'relic-conservation',skill:'text-preservation',job:'Relic conservator',purpose:'recovering damaged manuals and cataloguing dwindling materials',origin:'an alliance of displaced archive households after successive shortages',population:560,production:4,travel:21600,ancient:'soul'},
 enlightenment:{title:'Works Republic',race:'dwarf',secondary:'goblin',government:'divided',office:'Works director',profession:'aether-engineering',skill:'apparatus-inspection',job:'Aether engineer',purpose:'inspecting engineered apparatus and maintaining transport and heating works',origin:'a compact between independent workshops and transport associations',population:7200,production:55,travel:900,ancient:'runic'},
 geniuses:{title:'Merit Collegiate',race:'human',secondary:'elf',government:'appointed',office:'Chief examiner',profession:'method-research',skill:'comparative-analysis',job:'Method researcher',purpose:'comparing original methods and administering public technical evaluations',origin:'a federation of independent research schools after a dispute over hereditary access',population:4800,production:26,travel:3600,ancient:'runic'},
 war:{title:'March Confederation',race:'orc',secondary:'human',government:'divided',office:'March marshal',profession:'convoy-logistics',skill:'supply-routing',job:'Convoy planner',purpose:'arranging convoy routes and provisions for defensive formations',origin:'mutual defence and evacuation compacts among vulnerable settlements',population:2100,production:6,travel:28800,ancient:'martial'},
 beasts:{title:'Kin-Territory Compact',race:'era-velari',secondary:'beastfolk',government:'dynastic',office:'Territorial elder',profession:'territory-stewardship',skill:'migration-records',job:'Territory surveyor',purpose:'recording migrations, negotiating passage and maintaining habitat boundaries',origin:'an agreement among native sapient lineages and neighbouring migrant communities',population:1900,production:22,travel:10800,ancient:'martial'},
 divine:{title:'Sacred Household League',race:'elf',secondary:'human',government:'divided',office:'Household speaker',profession:'sacred-jurisprudence',skill:'charter-interpretation',job:'Sacred charter interpreter',purpose:'interpreting obligations between independent sacred houses and civic authorities',origin:'a truce between competing ancestral observances and ordinary civic communities',population:3900,production:21,travel:7200,ancient:'soul'},
 heroes:{title:'Expedition League',race:'beastfolk',secondary:'human',government:'appointed',office:'Expedition convener',profession:'expedition-cartography',skill:'route-recording',job:'Expedition cartographer',purpose:'surveying routes and maintaining independent exploration records',origin:'cooperative expeditions that established safe routes between isolated communities',population:2500,production:25,travel:2700,ancient:'martial'},
 brutal:{title:'Fortress Dominion',race:'orc',secondary:'dwarf',government:'dynastic',office:'Fortress lord',profession:'shelter-logistics',skill:'reserve-accounting',job:'Reserve assessor',purpose:'accounting for protection dues, reserves and refuge arrangements',origin:'the consolidation of refuge settlements under an influential protection household',population:780,production:5,travel:25200,ancient:'martial'}
};
const makeRng=(seed,salt)=>({rng:Math.imul(seed^salt,0x9e3779b1)>>>0});
const region='era-polity-region',capital='era-polity-capital',village='era-polity-village',wild='era-polity-wilds',stateId='era-polity',authority='era-polity-authority',houseId='era-polity-house',service='era-polity-service',elder='era-polity-elder',lead='era-polity-leader',child='era-polity-heir',officer='era-polity-officer',artisan='era-polity-artisan';
const racialNames={elf:'Elven',human:'Human',dwarf:'Dwarven',halfling:'Halfling',goblin:'Goblin',orc:'Orc',beastfolk:'Beastfolk','era-velari':'Velari'};
export function eraCivilisationLand(s,seed,era,h){
 const p=profiles[era?.culture];if(!p)return null;
 const {batch,entity,link,fact}=h,rng=makeRng(seed,0x391827ad),d=n=>drawPopulation(rng,n),b=batch(),name=populationName(rng).split(' ').at(-1),border=Object.keys(s.worldScopes).filter(k=>k.startsWith('seeded-frontier-')).sort().at(-1),parent=s.worldScopes[border].parent;
 const title=name+' '+p.title,city=name+' '+['Hall','Terrace','Gate','Ward'][d(4)],hamlet=populationName(rng).split(' ').at(-1)+' Crossing';
 b.entities[stateId]=entity('kingdom',title,'A historically independent regional polity established through '+p.origin+'.',[link('entity',region),link('entity',authority)]);
 b.entities[region]=entity('region',name+' Country','Settled territory shaped by '+p.origin+'.',[link('entity',parent),link('entity',stateId),link('entity',capital),link('entity',village),link('entity',wild)]);
 b.entities[capital]=entity('city',city,'The principal settlement of '+title+'.',[link('entity',region),link('entity',stateId)]);
 b.entities[village]=entity('village',hamlet,'An outlying settlement with independent households and local employment.',[link('entity',region),link('entity',capital)]);
 b.entities[wild]=entity('wilderness',name+' Borderlands','Contiguous habitat with the neighbouring frontier.',[link('entity',region),link('entity',border)]);
 // Same adjoining ecosystem, with its own population ledger. No duplicated
 // embodied animals or copied claims. Distant ecology is abstract.
 const pop=Object.fromEntries(Object.entries(s.biospheres[border].populations).map(([k,n])=>[k,Math.max(1,Math.floor(n/2))]));
 b.worldScopes={[region]:{kind:'region',parent,locations:[capital,village,wild],fact:'fact-'+region,resistance:2+d(3)}};
 b.biospheres={[region]:{capacity:Math.max(1,Object.values(pop).reduce((a,n)=>a+n,0)*2),populations:pop,abstract:true}};
 b.facts['fact-'+region]=fact(region,title+' occupies a distinct settled region beyond '+s.world.entities[border].name+'. Its cultural life is influenced by '+eraCulture(era).value+'.');
 b.facts['fact-'+stateId]=fact(stateId,title+' developed through '+p.origin+'. It maintains an independent treasury, local offices, professions and recognised household histories.');
 b.facts['fact-'+capital]=fact(capital,city+' is the administrative and commercial centre of '+title+'.');
 b.facts['fact-'+village]=fact(village,hamlet+' is linked by a maintained road to '+city+'.');
 // Documented community weights, not a census of represented actors.
 // Standard races use local ancestry variants with no invented talent effects.
 b.mortalSubtypes={};
 for(const [race,weight] of [[p.race,72],[p.secondary,22]]){
  if(race==='era-velari')continue;
  const key='era-polity-'+race,description=racialNames[race]+' families of '+name;
  b.mortalSubtypes[key]={race,name:description,functions:[],settlements:{[capital]:weight,[village]:Math.ceil(weight*.8)}};
 }
 if(p.race==='era-velari'){
  const key=p.race,f='fact-'+key;
  b.entities[key]=entity('species','Velari','Sapient horned native people with durable bodies and adapted climbing anatomy.',[link('entity',parent),link('entity',region)]);
  b.facts[f]=fact(key,'The Velari are a native sapient people whose own lineages and settlements long predate this compact. Their climbing anatomy and durability are physiological, not an acquired cultivation rank.');
  b.mortalSpecies={[key]:{name:'Velari',adultYears:26,typicalLifespan:240,startingAgeLimit:400,baseHP:135,kinetic:15,environment:20,functions:['climb-rock'],nativeWorld:parent,fact:f,settlements:{[capital]:72,[village]:60}}};
 }
 const route=(from,to,seconds)=>({location:from,progress:0,travel:{to,cost:0,seconds,requires:['walk']}});
 b.targets['era-polity-approach']=route(border+'-town',capital,p.travel*2);
 b.targets['era-polity-return']=route(capital,border+'-town',p.travel*2);
 b.targets['era-polity-village-road']=route(capital,village,p.travel);
 b.targets['era-polity-village-return']=route(village,capital,p.travel);
 b.targets['era-polity-wild-road']=route(village,wild,1800);
 b.targets['era-polity-wild-return']=route(wild,village,1800);
 // Authority link is resolved by the later society registration; do not
 // reference an entity that does not yet exist in this transaction.
 b.entities[stateId].links.pop();
 return {batch:b,profile:p,name,title};
}

export function eraCivilisationSociety(s,seed,era,land,h){
 const {profile:p,name,title}=land,{batch,entity,link,fact,person,career,institution,leaderRoles,work,relation}=h,b=batch(),rng=makeRng(seed,0x911c08eb),d=n=>drawPopulation(rng,n),info='fact-'+authority,history='fact-'+houseId,jobInfo='fact-'+service,profession=p.profession,skill=p.skill,dynastic=p.government==='dynastic',divided=p.government==='divided',family=dynastic?authority:houseId,traits=()=>Array.from({length:5},()=>15+d(71));
 const form=dynastic?'Authority passes through recognised descent and the recorded succession law.':divided?'Appointment, finance and command are divided between independent office holders; no single office possesses all three permissions.':'Office is not hereditary; ordinary membership and appointment use the recognised institutional succession rules.';
 b.entities[authority]=entity(dynastic?'noble-house':'organisation',title+' Government',form,[link('entity',stateId),link('entity',capital)]);
 b.facts[info]=fact(authority,form+' The senior office is '+p.office+'. Public responsibilities include provision and local administration.');
 if(!dynastic)b.entities[family]=entity('house','House '+name,'A household whose members have independent occupations and loyalties.',[link('entity',capital)]);
 const familyFact=dynastic?'fact-'+authority+'-lineage':history;
 b.facts[familyFact]=fact(family,'House '+name+' preserves accounts of '+p.origin+'. Its younger generations disagree about '+eraCulture(era).pressures[d(2)]+'.');
 b.entities[service]=entity('organisation',title+' '+p.job+' Guild',p.purpose,[link('entity',capital),link('entity',stateId)]);
 b.facts[jobInfo]=fact(service,'The guild employs workers in '+p.purpose+'. Its instruction, work and finances are independent from the governing house.');
 b.professions={[profession]:{skills:[skill],qualifications:[],levels:[{cp:0,title:'Junior '+p.job},{cp:20,title:p.job},{cp:60,title:'Senior '+p.job}]}};
 const race=p.race,rp=racialProfile(race,s),baseAge=rp.adultYears,leaderAge=baseAge+34+d(10),heirAge=baseAge+3+d(5),elderRace=p.ancient==='soul'?'elf':race,ep=racialProfile(elderRace,s),elderAge=elderRace==='elf'?210+d(65):Math.min(ep.typicalLifespan-3,ep.adultYears+37+d(12));
 const names={};
 for(const [id,loc,ancestry,age,job,org,goal,role] of [
  [lead,capital,race,leaderAge,career('governance',['administration'],20,20),authority,authority+'-work','leader'],
  [child,capital,race,heirAge,career('governance',['administration'],4,3),authority,authority+'-work','member'],
  [officer,capital,p.secondary,racialProfile(p.secondary,s).adultYears+15+d(18),career('governance',['administration'],13,12),authority,authority+'-work','officer'],
  [artisan,village,p.secondary,racialProfile(p.secondary,s).adultYears+8+d(12),career(profession,[skill],10,12),service,service+'-village-work','member'],
  [elder,capital,elderRace,elderAge,career(profession,[skill],30,40),service,service+'-work','leader']
 ]){
  const given=populationName(rng).split(' ')[0],nameHere=[lead,child].includes(id)?given+' '+name:populationName(rng);
  names[id]=nameHere;
  const pressure=eraCulture(era).pressures[d(2)],view=['supports the prevailing tradition but questions its administration','prefers practical cooperation to ideological disputes','opposes some inherited expectations and seeks independent opportunity'][d(3)];
  const bio=person(b,{id,name:nameHere,location:loc,age,story:nameHere+' has lived through local changes arising from '+p.origin+'. Their experience of '+pressure+' matters to them; they '+view+'.',traits:traits(),job,org,goal,share:[info,familyFact,jobInfo,'fact-'+stateId,'fact-'+region]});
  // The registered species owner supplies actual physiology. Local variants
  // carry community affiliation, never a compulsory temperament.
  const subtype=ancestry==='era-velari'||!s.mortalSubtypes['era-polity-'+ancestry]?undefined:'era-polity-'+ancestry;
  b.actors[id].living=mortalBody(nameHere,ancestry,subtype,undefined,s);
  b.actors[id].living.gender=['woman','man','nonbinary'][d(3)];
  b.actors[id].agency.goals[0].motive=eraCulture(era).motives[d(eraCulture(era).motives.length)];
  const event='fact-'+id+'-formative';
  b.facts[event]=fact('person-'+id,nameHere+' learned their occupation within '+title+' and developed an individual response to '+pressure+'.');
  b.actors[id].knowledge.push(event);b.actors[id].agency.shareable.push(event);
  b.backgrounds[id].events.unshift({fact:event,ageSeconds:(racialProfile(ancestry,s).adultYears-1)*YEAR});
  if(id===lead||id===child)b.kinship[id]={houses:[family],parents:id===child?[lead]:[],birthOrder:1,legitimacy:'recognised',fact:bio};
 }
 relation(b,lead,child,15+d(66),20+d(61));relation(b,lead,officer,10+d(71),15+d(66));
 b.families[family]={law:[],...(dynastic?{organisation:authority,succession:{legitimacy:['recognised'],descendantOf:lead,vacancy:'seniority'}}:{})};
 const roles=leaderRoles(p.office,'Resident associate');
 if(divided){
  roles.leader.permissions=['appoint'];roles.finance={title:'Treasury commissioner',rank:1,permissions:['treasury']};roles.command={title:'Defence delegate',rank:1,permissions:['command']};
 }
 b.organisations[authority]=institution(roles,[[lead,'leader'],[child,divided?'command':'member'],[officer,divided?'finance':'member']]);
 b.organisations[authority].open=true;b.organisations[authority].entryFact=info;
 b.organisations[service]=institution(leaderRoles('Guild convenor','Guild worker'),[[elder,'leader'],[artisan,'member']]);
 b.organisations[service].open=true;b.organisations[service].entryFact=jobInfo;
 b.accounts.push(authority,service);b.stocks[authority]={};b.stocks[service]={};
 work(b,authority+'-work',capital,authority,'governance','administration',Object.keys(roles));
 for(const [suffix,loc] of [['',capital],['-village',village]]){
  const target=service+suffix+'-work';work(b,target,loc,service,profession,skill,['leader','member']);
  b.targets[target].profession.wage=era.technical==='abundant'?8:era.provisions==='scarce'?2:4;
  const trainee=structuredClone(b.targets[target]);trainee.profession.kind='apprentice';trainee.profession.requiresSkills=[];trainee.profession.skill=skill;trainee.profession.wage=0;trainee.profession.dc=6;
  b.targets[service+suffix+'-apprentice']=trainee;
 }
 for(const [id,loc] of [[authority,capital],[service,capital],[service,village]])b.targets[id+'-join-'+loc]={location:loc,progress:0,organisation:{id,kind:'join',seconds:120,cost:0,uses:100}};
 if(dynastic)b.targets[authority+'-join']=structuredClone(b.targets[authority+'-join-'+capital]);
 // Explicit lawful succession actions, not a guarantee of acceptance.
 b.targets[authority+'-nominate']={location:capital,progress:0,political:{org:authority,kind:'nominate-successor',incoming:child,fallback:'member',seconds:300,cost:0,uses:1}};
 for(const kind of ['accept-succession','reject-succession'])b.targets[authority+'-'+kind]={location:capital,progress:0,political:{org:authority,kind,seconds:300,cost:0,uses:1}};
 // A living polity owns its actual civilian needs, reserves, local market,
 // independently authored work and ordinary fiscal capabilities.
 const c=batch();
 c.civilianSettlements={};
 for(const [suffix,loc,number] of [['capital',capital,p.population],['village',village,Math.ceil(p.population/5)]]){
  const id='era-polity-civilian-'+suffix,market=id+'-market',f='fact-'+id,need=Math.ceil(number/10);
  c.entities[id]=entity('settlement',s.world.entities[loc].name+' Provision District','Local household economy and finite reserves.',[link('entity',loc),link('entity',authority)]);
  c.entities[market]=entity('market',s.world.entities[loc].name+' Provisions Market','Finite local trade.',[link('entity',loc)]);
  c.facts[f]=fact(id,'The district serves '+number+' residents. Provision and fiscal outcomes depend on actual production, reserves and expenditure.');
  c.accounts.push(id,market);c.stocks[id]={'highmere-grain':need*(era.provisions==='scarce'?2:era.provisions==='abundant'?24:8)};c.stocks[market]={'highmere-grain':need*(era.provisions==='scarce'?1:8)};
  c.civilianSettlements[id]={name:s.world.entities[loc].name,location:loc,founder:authority,food:'highmere-grain',population:number,storage:need*40,productivity:p.production,governance:true,fiscal:{reserveCoins:50,levyPercent:dynastic?20:8,dailyCap:20}};
  for(const [kind,price] of [['buy',era.provisions==='scarce'?18:4],['sell',era.provisions==='scarce'?10:2]])c.targets[market+'-'+kind]={location:loc,progress:0,goods:{kind,item:'highmere-grain',quantity:4,vendor:market,price,cost:0,seconds:60,dc:0,uses:400,requiresKnowledge:[f]}};
  c.targets[id+'-notice']={location:loc,progress:0,context:{publicNotice:true,description:'Read the regional charter, livelihood and provision notices.',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:[info,familyFact,jobInfo,'fact-'+stateId,'fact-'+region,f]}};
 }
 const law='foundation-'+p.ancient,profile=eraTalent(rng,era),focus={martial:'physical-architecture',soul:'spiritual-perception',runic:'glyph-comprehension'}[p.ancient],f='fact-'+elder+'-biography';
 // A separate living master, not the ruler, preserves the noble offensive
 // restriction. Historical attainment is validated by the native owner.
 const native=p.ancient==='martial'?{realm:19,vital:100}:p.ancient==='soul'?{stage:8,su:20,essence:12}:{order:5,learnedPatterns:['continental-warm-pattern-1','continental-warm-pattern-3'],learnedGlyphs:['structure-bind','light-illuminate']};
 b.facts[f].text+=' This person has established '+(p.ancient==='martial'?'Martial embodiment':p.ancient==='soul'?'Soul Refinement':'Fifth Order inscription practice')+' through earlier personal study. Their age and knowledge confer no civic authority.';
 b.entities['person-'+elder].summary=b.facts[f].text;
 b[p.ancient+'Enroll']={[elder]:p.ancient==='runic'?{law,talent:profile,focus}:{law,talent:{group:p.ancient,disciplines:[p.ancient],profile},focus}};
 b.historicalAttainment={[elder]:{fact:f,native:{[p.ancient]:native}}};
 if(p.ancient==='runic'){
  const site='era-polity-thermal-works',pattern='continental-warm-pattern-3',uses='era-polity-thermal-use';
  b.entities[site]=entity('object',title+' Thermal and Light Works','A historically established, working inscription owned by its artisan.',[link('entity',capital),link('actor',elder)]);
  b.facts['fact-'+site]=fact(site,'The artisan maintains a combined thermal and light inscription; operation requires actual mana and integrity.');
  b.runicSites={[site]:{location:capital,pattern}};
  native.inscriptions={[site]:{}};
  b.actors[elder].knowledge.push('fact-'+site);b.actors[elder].agency.shareable.push('fact-'+site);
  b.targets[uses]={location:capital,progress:0,context:{actorId:elder,description:'Operate the thermal inscription.',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:['fact-'+site],successFacts:[]},runicUse:{site,application:'warm'}};
  b.actors[elder].agency.goals.push({id:'operate-works',intent:'attempt',targetId:uses,motive:'duty',priority:72,repeat:false,done:false});
  b.targets['era-polity-thermal-repair']={location:capital,progress:0,runic:{law,kind:'repair-artifact',subject:site,seconds:120,dc:8}};
  b.stocks[service]['continental-inscription-plate']=era.technical==='abundant'?120:20;
  b.targets['era-polity-plate-buy']={location:capital,progress:0,goods:{kind:'buy',item:'continental-inscription-plate',vendor:service,quantity:1,price:2,cost:0,seconds:60,dc:0,uses:120}};
 }
 return {batch:b,civilian:c};
}
