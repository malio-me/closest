import {createHash} from 'node:crypto';
import {middlePositions} from './godhood-middle.mjs';
import {advancedPositions} from './godhood-advanced.mjs';
import {validateGodhoodTarget,firmamentTrainingOptions} from './godhood.mjs';
import {candidateGodhoodLaw,withGodhoodProgressionDifficulty,withMiddleGodhood,withAdvancedGodhood,withApexGodhood,withGodhoodIdentity,withGodhoodRefinement} from './godhood.mjs';
import {candidateMysticismLaw,withMysticismProgressionDifficulty,withMiddleMysticism,withAdvancedMysticism,withApexMysticism,withTranscendentMysticism,withMysticismIdentity,withMysticismInfrastructure,withMysticismRefinement} from './mysticism.mjs';
// Newly authored traditional divine inhabitants, not invented mortal ancestors.
export const divineTraditions={
 hearth:['Aureth','Hospitality and the hearth','hearth','Veyra of the Threshold','A'],
 stars:['Nysara','Observation and the night sky','stars','Orien of the Meridian','S'],
 tides:['Thalor','Voyages and safe return','tides','Miren of the Shoals','B']
};
const law='foundation-godhood',mystic='foundation-mysticism';
export function divineFoundation(h,{progressionDifficulty='standard'}={}){
 const {batch,entity,fact}=h,b=batch();
 b.entities['divine-heavens']=entity('divine-realm','Divine Heavens','A separate realm of independently embodied divine inhabitants.');
 b.facts['fact-divine-heavens']=fact('divine-heavens','The Divine Heavens are an independent divine realm.');
 b.divineFirmamentLaws={[law]:{...withGodhoodProgressionDifficulty(withGodhoodRefinement(withGodhoodIdentity(withApexGodhood(withAdvancedGodhood(withMiddleGodhood(candidateGodhoodLaw()))))),progressionDifficulty),name:'Divine Firmament',claimSeconds:3600}};
 b.mysticismLaws={[mystic]:{...withMysticismProgressionDifficulty(withMysticismRefinement(withMysticismInfrastructure(withMysticismIdentity(withTranscendentMysticism(withApexMysticism(withAdvancedMysticism(withMiddleMysticism(candidateMysticismLaw()))))))),progressionDifficulty),name:'Divine Mysticism',permissionSeconds:3600,blessingSeconds:120}};
 return b;
}
export function attachDivineTradition(b,spec,h,options={}){
 const [slug,region]=spec,data=options.tradition??divineTraditions[slug];if(!data)return b;
 const [name,aspect,concept,custodianName,profile]=data,{entity,link,fact,person,institution,leaderRoles}=h;
 const realm='divine-heavens',org='power-'+slug,god='deity-'+slug,custodian='custodian-'+slug,leader=org+'-leader',worker=org+'-worker',location=options.location??region+'-capital',charter='fact-'+org,source='essence-'+slug,sourceFact='fact-'+source,domain='domain-'+slug,domainFact='fact-'+domain,site='sacred-site-'+slug,siteFact='fact-'+site,identityFact='fact-'+god,pantheon='pantheon-'+slug,pantheonFact='fact-'+pantheon;
 b.entities[source]=entity('divine-source',name+' essence well','A finite Divine Essence source.',[link('entity',realm)]);
 b.entities[domain]=entity('divine-domain',aspect,'A potential domain, not a pre-granted divine authority.',[link('entity',realm)]);
 b.entities[site]=entity('sacred-site',name+' communion site','A site of petition and independent divine response.',[link('entity',org),link('entity',location)]);
 b.facts[sourceFact]=fact(source,'A finite divine essence well is accessible in the Divine Heavens.');
 b.facts[domainFact]=fact(domain,'The domain of '+aspect+' requires a custodian’s acknowledgment and a demonstrated native application.');
 b.facts[siteFact]=fact(site,'The sacred site permits a prepared practitioner to petition '+name+'; no answer is guaranteed.');
 b.facts[identityFact]=fact('person-'+god,name+' is an independent traditional deity associated with '+aspect+'.');
 b.entities[pantheon]=entity('divine-council',name+' proposed divine council','A proposed divine council with no ratified pantheon membership.',[link('entity',realm)]);
 b.facts[pantheonFact]=fact(pantheon,'A charter proposal requires actual domain capability and independent ratification.');
 person(b,{id:god,name,location:realm,age:180,story:name+' is a divine inhabitant seeking to develop '+aspect+' and establish voluntary mortal patronage.',traits:[82,87,61,78,57],share:[charter,sourceFact,domainFact,siteFact,identityFact,pantheonFact]});
 person(b,{id:custodian,name:custodianName,location:realm,age:200,story:custodianName+' safeguards access to the proposed domain and evaluates its claimant independently.',traits:[56,90,83,69,45],share:[domainFact,pantheonFact]});
 for(const a of [god,custodian]){b.actors[a].living.origin='divine';b.actors[a].agency.routine={interval:30,nextAt:30};}
 b.actors[god].attribute=26;b.actors[god].proficiency=3;
 b.divinities={[god]:{origin:'traditional'},[custodian]:{origin:'traditional'}};
 b.divineFirmamentEnroll={[god]:{law,talent:{group:'divine',disciplines:['godhood'],profile},focus:options.focus??{hearth:'legacy',stars:'affinity',tides:'construction'}[slug]}};
 b.divineEssenceSources={[source]:{law,location:realm,fact:sourceFact,capacity:1000000}};
 b.divineDomains={[domain]:{law,location:realm,fact:domainFact,concept,custodian}};
 b.patronages={[god]:{organisation:org,location,fact:charter,refinement:true}};
 b.mysticismSites={[site]:{law:mystic,patron:god,location,fact:siteFact}};
 b.mysticismEnroll={[worker]:{law:mystic,talent:{group:'sacred',disciplines:['mysticism'],profile:options.mysticProfile??'A'},focus:'liturgy'}};
 b.accounts.push(pantheon);b.stocks[pantheon]={};b.organisations[pantheon]=institution(leaderRoles('Charter custodian','Council observer'),[[custodian,'leader'],[god,'member']]);
 b.divinePantheons={[pantheon]:{founder:god,location:realm,fact:pantheonFact}};
 for(const a of [leader,worker]){b.actors[a].knowledge.push(siteFact,identityFact);b.actors[a].agency.shareable.push(siteFact,identityFact);}
 const goal=(actor,id,intent,priority,repeat=false,motive='growth')=>b.actors[actor].agency.goals.push({id,intent,targetId:slug+'-'+id,motive,priority,repeat,done:false,...(repeat?{cooldown:30}:{})});
 const pat=(id,kind,loc,extra={})=>b.targets[slug+'-'+id]={location:loc,progress:0,patronage:{kind,patron:god,seconds:30,...extra}};
 pat('offer','offer-patronage',realm);pat('recognise','recognise-patronage',location);pat('faith','profess-faith',location);pat('renounce','renounce-faith',location);
 pat('council-offer','offer-pantheon',realm,{pantheon});pat('council-ratify','ratify-pantheon',realm,{pantheon});
 goal(god,'offer','patronage',100);goal(leader,'recognise','patronage',100);goal(worker,'faith','patronage',100);goal(god,'council-offer','patronage',99);goal(custodian,'council-ratify','patronage',99);
 const divine=(id,kind,extra={})=>b.targets[slug+'-'+id]={location:realm,progress:0,godhood:{law,kind,seconds:30,dc:1,...extra}};
 divine('draw','draw-essence',{subject:source,amount:100000});goal(god,'draw','cultivate-godhood',50,true);
 divine('assess','assess');goal(god,'assess','cultivate-godhood',49);divine('anchor','anchor-existence',{subject:domain});goal(god,'anchor','cultivate-godhood',98);
 if(options.progressionDifficulty==='high'){divine('align','refine-firmament',{amount:6,seconds:300});goal(god,'align','cultivate-godhood',96,true);}
 divine('ignite','ignite-spark');goal(god,'ignite','cultivate-godhood',98);
 const positions=['axis-identity','axis-essence','channel-1','channel-2','node-1','node-2','essence-1','axis-domain','facet-1','channel-3','node-3','axis-anchoring','channel-4','node-4','interface-1','anchor-1'];
 for(const [j,subject] of positions.entries()){divine('open-'+subject,'open-position',{subject});goal(god,'open-'+subject,'cultivate-godhood',90-j);}
 divine('stabilise','stabilize-circulation');goal(god,'stabilise','cultivate-godhood',95);
 divine('petition-domain','petition-domain',{subject:domain});goal(god,'petition-domain','cultivate-godhood',97,true);
 divine('acknowledge-domain','acknowledge-domain',{subject:domain,claimant:god});goal(custodian,'acknowledge-domain','cultivate-godhood',100,true);
 b.targets[slug+'-prove-domain']={location:realm,progress:0,context:{actorId:god,description:'Demonstrate a bounded native domain capability.',dc:1,cost:2,seconds:30,uses:1,requiresKnowledge:[domainFact],successFacts:[]},godhoodUse:{law,domain,mode:'domain'}};
 goal(god,'prove-domain','attempt',98);
 const rite=(id,kind,loc,extra={})=>b.targets[slug+'-'+id]={location:loc,progress:0,mysticism:{law:mystic,kind,seconds:30,dc:1,site,...extra}};
 if(options.progressionDifficulty==='high'){rite('study-liturgy','study-liturgy',location,{amount:6,seconds:300});goal(worker,'study-liturgy','cultivate-mysticism',98,true);}
 rite('petition-communion','petition',location,{purpose:'communion'});rite('answer-communion','answer',realm,{subject:worker});rite('commune','commune',location);rite('consecrate','consecrate',location);
 b.targets[slug+'-assess-sacred']={location,progress:0,mysticism:{law:mystic,kind:'assess',seconds:30,dc:1}};
 rite('prepare-rite','prepare-rite',location,{amount:1});rite('petition-benediction','petition',location,{purpose:'benediction'});rite('benediction','benediction',location);
 goal(worker,'petition-communion','cultivate-mysticism',99,true);goal(god,'answer-communion','cultivate-mysticism',100,true);goal(worker,'commune','cultivate-mysticism',100);goal(worker,'consecrate','cultivate-mysticism',99);
 b.actors[worker].agency.routine={interval:300,nextAt:300};
 b.targets['read-'+god]={location,progress:0,social:{npc:leader,kind:'request-knowledge',topic:identityFact,seconds:300}};
 b.targets['read-'+site]={location,progress:0,social:{npc:leader,kind:'request-knowledge',topic:siteFact,seconds:300}};
 return b;
}

// Higher sacred opportunities remain proposals and real paid rites. No
// Consecration, healing, divine assent, treasury transfer or field is seeded.
export function sacredCurriculum(s,player=false){
 const batches=[];
 for(const [slug,region] of [['hearth','valedorn'],['stars','asteria'],['tides','lythria']]){
  const loc=region+'-capital',site='sacred-site-'+slug,siteFact='fact-'+site,patron='deity-'+slug,worker='power-'+slug+'-worker',leader='power-'+slug+'-leader',org='power-'+slug;
  const actor=player?'a':worker,patient=player?worker:leader,prefix=slug+'-'+(player?'pilgrim':'initiate');
  if(!s.mysticism?.[actor])continue;
  const targets={},goals={};
  const goal=(who,id,intent='cultivate-mysticism',priority=100,repeat=true,motive='growth')=>(goals[who]??=[]).push({id:prefix+'-'+id,intent,targetId:prefix+'-'+id,motive,priority,repeat,done:false,...(repeat?{cooldown:8}:{})});
  const rite=(id,kind,extra={},location=loc,seconds=8)=>targets[prefix+'-'+id]={location,progress:0,mysticism:{law:mystic,kind,site,seconds,dc:1,...extra}};
  const use=(id,mode,description)=>targets[prefix+'-'+id]={location:loc,progress:0,context:{actorId:actor,description,dc:8,cost:0,seconds:4,uses:1,requiresKnowledge:[siteFact],successFacts:[]},mysticismUse:{law:mystic,site,...(mode?{mode}:{})}};
  targets[prefix+'-survey']={location:loc,progress:0,context:{actorId:actor,description:'Read the public sacred-site charter and permitted ritual practices.',dc:1,cost:0,seconds:8,uses:1,requiresKnowledge:[],successFacts:[siteFact]}};
  rite('prepare','prepare-rite',{amount:6},loc,8);
  rite('petition-intercession','petition',{purpose:'intercession',beneficiary:patient},loc,30);rite('offer-intercession','offer-intercession');rite('accept-intercession','accept-intercession');rite('decline-intercession','decline-intercession');
  use('blessing-work',null,'Discharge a prepared benediction in a local sacred observation.');
  use('manifestation-use','manifestation','Apply a finite manifestation to a local sacred observation.');
  use('legate-work','legate','Complete a specifically sanctioned sacred archive mission.');
  use('sanctified-work','sanctified','Use the shared sanctification for a genuine local application.');
  use('domain-work','domain','Use the shared sacred domain for a genuine local application.');
  use('mandate-work','mandate','Discharge a specifically authorized domain mandate.');
  for(const [purpose,mission] of [['vessel'],['manifestation'],['legate','legate-work'],['sanctification'],['miracle','miracle'],['domain'],['mandate','mandate-work'],['ministry','ministry']])rite('petition-'+purpose,'petition',{purpose,...(mission?{mission:prefix+'-'+mission}:{})},loc,30);
  for(const [id,kind] of [['vessel','form-vessel'],['manifest','manifest'],['dismiss','dismiss-manifestation'],['sanctify','sanctify'],['domain','establish-domain']])rite(id,kind);
  for(const purpose of ['miracle','ministry']){
   const mission=prefix+'-'+purpose;
   rite(purpose,'perform-miracle',{subject:actor,patient,purpose,...(purpose==='ministry'?{organisation:org,fee:3}:{})});
   rite('offer-'+purpose,'offer-miracle',{mission});rite('accept-'+purpose,'accept-miracle',{mission});rite('refuse-'+purpose,'refuse-miracle',{mission});
   goal(patient,'accept-'+purpose,'cultivate-mysticism',100,true,'growth');
  }
  rite('approve-ministry','approve-ministry',{mission:prefix+'-ministry'});goal(leader,'approve-ministry');
  rite('revoke-authority','revoke-authority',{subject:actor},'divine-heavens');rite('revoke-domain','revoke-domain',{subject:actor},'divine-heavens');
  goal(patient,'accept-intercession','cultivate-mysticism',100,true,'growth');
  // NPC initiates can prepare and petition through the same native owner.
  // A pending offer is never treated as acceptance.
  if(!player){
   for(const [id,priority,repeat] of [['vessel',100,false],['offer-intercession',100,true],['petition-vessel',99,true],['petition-intercession',99,true],['manifest',98,true],['petition-manifestation',97,true],['sanctify',96,true],['petition-sanctification',95,true],['petition-legate',94,true],['prepare',70,true]])goal(actor,id,'cultivate-mysticism',priority,repeat);
   goal(actor,'legate-work','attempt',100,false);
   goal(actor,'blessing-work','attempt',99,false);
   (goals[actor]??=[]).push({id:prefix+'-rest',intent:'rest',targetId:'mana-rest-'+loc,motive:'survival',priority:20,repeat:true,done:false,cooldown:30});
   // Existing early benediction targets need goals to be usable by faithful NPCs.
   (goals[actor]??=[]).push(...[['benediction',100,false],['petition-benediction',98,true]].map(([id,priority,repeat])=>({id:prefix+'-'+id,intent:'cultivate-mysticism',targetId:slug+'-'+id,motive:'growth',priority,repeat,done:false,...(repeat?{cooldown:8}:{})})));
  }
  // Existing institutional ownership and professional qualification rules
  // govern the temple. No charter or contributed reserve is granted.
  const temple={organisation:org,credential:{profession:'ritual-service',qualification:'ritual-service-competency'},capacity:60};
  rite('commission-temple','commission-temple');rite('petition-temple','petition',{purpose:'temple-charter',mission:prefix+'-commission-temple'},loc,30);
  rite('contribute-temple','contribute-temple',{amount:12});rite('suspend-temple','suspend-temple',{},'divine-heavens');
  if(player){
   const destination='sacred-site-'+slug+'-chapel',chapel=slug+'-quiet-chapel',destinationFact='fact-'+destination;
   use('incarnation-use','incarnation','Exercise an actual finite sacred incarnation.');
   use('sovereignty-work','sovereign','Complete a specifically authorized sovereign sacred application.');
   use('concord-work','concord','Channel a mutually accepted link between two sacred sites.');
   use('theophany-work','theophany','Channel the jointly accepted and separately sealed divine theophany.');
   rite('incarnate','incarnate');rite('dismiss-incarnation','dismiss-incarnation');rite('link-sanctum','link-sanctum',{destination});
   rite('revoke-sanctum','revoke-sanctum',{subject:actor},'divine-heavens');
   for(const [purpose,mission] of [['incarnation'],['sovereignty','sovereignty-work'],['sanctum','link-sanctum'],['concord','concord-work'],['theophany','theophany-work']])rite('petition-'+purpose,'petition',{purpose,...(mission?{mission:prefix+'-'+mission}:{})},loc,30);
   for(const key of ['concord','theophany']){
    const mission=prefix+'-'+key+'-work',fields={mission,partner:worker};
    rite('offer-'+key,'offer-concord',fields);
    rite('accept-'+key,'accept-concord',fields,chapel);rite('withdraw-'+key,'withdraw-concord',fields,chapel);
    rite('cancel-'+key,'withdraw-concord',fields,loc);
    goal(worker,'accept-'+key,'cultivate-mysticism',100,true,'growth');
    if(key==='theophany'){rite('seal-theophany','seal-theophany',fields,'divine-heavens',30);goal(patron,'seal-theophany','cultivate-mysticism',100,true,'growth');}
   }
   targets[prefix+'-chapel-survey']={location:loc,progress:0,context:{actorId:actor,description:'Examine the charter of the nearby associated chapel.',dc:1,cost:0,seconds:8,uses:1,requiresKnowledge:[siteFact],successFacts:[destinationFact]}};
   targets[prefix+'-chapel-use']={location:chapel,progress:0,context:{actorId:actor,description:'Use the linked sanctum at its actual destination.',dc:8,cost:0,seconds:4,uses:1,requiresKnowledge:[destinationFact],successFacts:[]},mysticismUse:{law:mystic,site:destination,mode:'sanctum'}};
   targets[prefix+'-chapel-prepare']={location:chapel,progress:0,mysticism:{law:mystic,kind:'prepare-rite',site:destination,seconds:8,dc:1,amount:6}};
   (goals[worker]??=[]).push({id:prefix+'-chapel-visit',intent:'move',targetId:'road-'+chapel,motive:'growth',priority:96,repeat:true,done:false,cooldown:30,requiresKnowledge:destinationFact});
   goal(worker,'chapel-prepare','cultivate-mysticism',80,true,'growth');
  }
  batches.push({batch:{targets,...(!player?{mysticismTemples:{[site]:temple}}:{})},goals,patron,actor,patient,slug});
 }
 return batches;
}

// A secondary site is an ordinary local chapel, not another realm or
// separate progression system. Only the relevant player's campaign needs it.
export function sacredChapelDefinitions(s,{entity,link,fact,route},all=false){
 if(!all&&!s.mysticism?.a)return [];
 return [['hearth','valedorn'],['stars','asteria'],['tides','lythria']].map(([slug,region])=>{
  const location=slug+'-quiet-chapel',capital=region+'-capital',site='sacred-site-'+slug+'-chapel',siteFact='fact-'+site,patron='deity-'+slug,worker='power-'+slug+'-worker';
  return {slug,patron,worker,fact:siteFact,definition:{entities:{
   [location]:entity('location','Quiet chapel of '+divineTraditions[slug][0],'A small separate chapel adjoining the capital, accessible by an ordinary short walk.',[link('entity',capital)]),
   [site]:entity('sacred-site','Associated chapel','A separate sacred site of the same patron, with no active sanctum granted.',[link('entity',location)])},
   facts:{[siteFact]:fact(site,'The nearby chapel is associated with '+divineTraditions[slug][0]+'. Its rites require real preparation and permission.')},
   targets:{['road-'+location]:route(capital,location,30),['road-'+location+'-return']:route(location,capital,30),
   ['mana-rest-'+location]:{location,progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}}}},
   registration:{mysticismSites:{[site]:{law:mystic,patron,location,fact:siteFact}}}};
 });
}

// Trusted contextual authoring: bind an existing specific injury, not a
// fictional patient or hardcoded wound. The ordinary gm-register transaction
// registers the proposed targets; the native law owns approval and healing.
export function sacredRestorationActions(s,{site,practitioner,patient,injury}){
 const v=s.mysticismSites?.[site],m=s.mysticism?.[practitioner],a=s.actors[practitioner],b=s.actors[patient];
 if(!v||!m||m.law!==v.law||m.patron!==v.patron||m.proofs.length<12||practitioner===patient||a?.location!==v.location||b?.location!==v.location||!a.living.health.hp||!b.living.health.hp||!a.knowledge.includes(v.fact)||!b.living.health.injuries.some(x=>x.id===injury))throw Error('no eligible local sacred restoration');
 const key='sacred-restore-'+createHash('sha256').update(JSON.stringify([site,practitioner,patient,injury])).digest('hex').slice(0,24),targets={};
 const rite=(id,kind,extra,location=v.location,seconds=8)=>targets[id]={location,progress:0,mysticism:{law:v.law,site,kind,seconds,dc:8,...extra}};
 rite(key,'restore-injury',{subject:practitioner,patient,injury});
 rite(key+'-petition','petition',{purpose:'restoration',mission:key},v.location,30);
 for(const kind of ['offer','accept','refuse'])rite(key+'-'+kind,kind+'-restoration',{mission:key});
 rite(key+'-answer','answer',{subject:practitioner},s.actors[v.patron].location,30);
 rite(key+'-decline','decline',{subject:practitioner},s.actors[v.patron].location,30);
 // Idempotent preparation of definitions, not repetition of resolved actions.
 for(const [id,target] of Object.entries(targets))if(s.targets[id]){
  if(JSON.stringify(s.targets[id])!==JSON.stringify(target))throw Error('conflicting sacred restoration definition');
  delete targets[id];
 }
 return {mission:key,inputs:{targets}};
}

// Generate a specific proposed treatment contract only when there is a real
// local need. Reuse the native temple charter and its existing service owner.
export function sacredServiceActions(s,{site,provider,patient,manager,injury,fee=3}){
 const v=s.mysticismSites?.[site],temple=s.mysticismTemples?.[site],m=s.mysticism?.[provider],a=s.actors[provider],b=s.actors[patient],f=s.actors[manager],kind=injury===undefined?'heal':'injury',h=b?.living?.health;
 if(!v||!temple||!m||m.law!==v.law||m.patron!==v.patron||m.proofs.length<(kind==='heal'?9:13)||provider===patient||provider===manager||!a||!b||!f||[a,b,f].some(x=>x.location!==v.location||!x.living?.health.hp)||![a,b,f].every(x=>x.knowledge.includes(v.fact))||!Number.isSafeInteger(fee)||fee<1||fee>1000000||(kind==='heal'?h.hp>=h.maxHp:!h.injuries.some(x=>x.id===injury)))throw Error('no eligible local sacred service');
 const current=Object.entries(s.mysticismServices??{}).find(([id,z])=>id.startsWith('sacred-service-')&&z.site===site&&z.provider===provider&&z.patient===patient&&z.kind===kind&&z.injury===injury&&(!z.state||['offered','accepted'].includes(z.state.status)&&z.state.until>s.time));
 if(current)return {service:current[0],mission:current[0]+'-deliver',inputs:{targets:{}}};
 const id='sacred-service-'+createHash('sha256').update(JSON.stringify([site,provider,patient,injury??null,s.revision])).digest('hex').slice(0,24),fact='fact-'+id,mission=id+'-deliver',targets={};
 const rite=(key,kind,extra={},location=v.location,seconds=8)=>targets[id+'-'+key]={location,progress:0,mysticism:{law:v.law,site,kind,seconds,dc:8,...extra}};
 for(const [key,k] of [['offer','offer-temple-service'],['accept','accept-temple-service'],['fund','fund-temple-service'],['cancel','cancel-temple-service'],['deliver','deliver-temple-service']])rite(key,k,{subject:id});
 rite('petition','petition',{purpose:'temple-service',mission},v.location,30);
 rite('answer','answer',{subject:provider},s.actors[v.patron].location,30);
 for(const who of new Set([provider,patient,manager])){
  const key=id+'-inspect-'+createHash('sha256').update(who).digest('hex').slice(0,12);
  targets[key]={location:v.location,progress:0,context:{actorId:who,description:'Read the proposed temple treatment and its fee, without accepting it.',dc:1,cost:0,seconds:6,uses:1,requiresKnowledge:[v.fact],successFacts:[fact]}};
 }
 return {service:id,mission,inputs:{
  entities:{[id]:{kind:'service',name:'Proposed sacred treatment',summary:'A proposed local temple service; delivery requires separate acceptance, funding and sacred approval.',links:[{kind:'entity',id:site},{kind:'actor',id:provider},{kind:'actor',id:patient}]}},
  facts:{[fact]:{entityId:id,kind:'fact',discovery:'narrative',text:'A proposed temple treatment for '+fee+' coins. No payment or consent has been recorded.'}},
  mysticismServices:{[id]:{site,provider,patient,fact,kind,fee,...(kind==='injury'?{injury}:{})}},targets}};
}

// The three existing gods can draw on a finite common deep well. One shared
// secondary divine location supplies distinct jurisdictions, not new ranks
// or three duplicate realm simulations.
export function divineJurisdictionDefinitions(s,{entity,link,fact,route}){
 const realm='divine-heavens',outpost='divine-heavens-outskirts',well='essence-heavens-deep',outerWell='essence-heavens-outskirts',entities={},facts={},targets={},divineEssenceSources={},divineDomains={},knowledge={};
 const add=(id,kind,name,description,links=[])=>{entities[id]=entity(kind,name,description,links);const f='fact-'+id;facts[f]=fact(id,description);return f;};
 const locationFact=add(outpost,'location','Outer Divine Court','A separate court within the Divine Heavens where compatible secondary jurisdictions may be sought.',[link('entity',realm)]);
 targets['road-divine-outskirts']=route(realm,outpost,30);targets['road-divine-outskirts-return']=route(outpost,realm,30);
 for(const [id,location] of [[well,realm],[outerWell,outpost]]){
  const f=add(id,'divine-source','Deep divine essence well','A finite shared natural Divine Essence reserve; no automatic replenishment.',[link('entity',location)]);
  divineEssenceSources[id]={law,location,fact:f,capacity:10000000000000};
  targets['draw-'+id]={location,progress:0,godhood:{law,kind:'draw-essence',subject:id,amount:10000000000,seconds:30,dc:1}};
 }
 for(const slug of Object.keys(divineTraditions)){
  const god='deity-'+slug,custodian='custodian-'+slug,primary='domain-'+slug,satellite=primary+'-outer';
  const f=add(satellite,'divine-domain',divineTraditions[slug][1]+' — Outer Court','A compatible but unclaimed secondary jurisdiction, subject to independent acknowledgment.',[link('entity',outpost)]);
  divineDomains[satellite]={law,location:outpost,fact:f,concept:s.divineDomains[primary].concept,custodian};
  knowledge[god]=[locationFact,'fact-'+well,'fact-'+outerWell,f];
  knowledge[custodian]=[locationFact,'fact-'+well,'fact-'+outerWell,f];
 }
 // Existing independent custodians may cultivate genuinely competing
 // jurisdictions. Each tradition has an actual possible opposition peer.
 const divineFirmamentEnroll={};
 for(const slug of Object.keys(divineTraditions)){
  const rival='custodian-'+slug,god='deity-'+slug,rivalDomain='domain-'+slug+'-threshold';
  const rf=add(rivalDomain,'divine-domain','Threshold of '+divineTraditions[slug][1],'A separate jurisdiction sharing the existing concept, not a granted domain or scheduled victory.',[link('entity',realm)]);
  divineDomains[rivalDomain]={law,location:realm,fact:rf,concept:s.divineDomains['domain-'+slug].concept,custodian:god};
  knowledge[rival].push(rf);knowledge[god].push(rf);
  divineFirmamentEnroll[rival]={law,talent:{group:'divine',disciplines:['godhood'],profile:'B'},focus:'authority'};
 }
 return {definition:{entities,facts,targets:Object.fromEntries(Object.entries(targets).filter(([,t])=>!t.godhood))},knowledge,registration:{targets:Object.fromEntries(Object.entries(targets).filter(([,t])=>t.godhood)),divineDomains,divineEssenceSources,divineFirmamentEnroll}};
}

// Small reusable progression curriculum, shared native definitions and
// actual independently selected NPC goals. No apex position catalogue here.
export function divineProgressionCurricula(s){
 const result=[],realm='divine-heavens';
 const basic=['axis-identity','axis-essence','channel-1','channel-2','node-1','node-2','essence-1','axis-domain','facet-1','channel-3','node-3','axis-anchoring','channel-4','node-4','interface-1','anchor-1'];
 for(const [actor,primary,satellite,rival] of [
  ...Object.keys(divineTraditions).map(slug=>['deity-'+slug,'domain-'+slug,'domain-'+slug+'-outer','custodian-'+slug]),
  ...Object.keys(divineTraditions).map(slug=>['custodian-'+slug,'domain-'+slug+'-threshold',null,'deity-'+slug])
 ]){
  const prefix='firmament-'+actor,targets={},goals={};
  const goal=(who,key,intent='cultivate-godhood',priority=90,repeat=false)=>(goals[who]??=[]).push({id:prefix+'-'+key,intent,targetId:prefix+'-'+key,motive:'growth',priority,repeat,done:false,...(repeat?{cooldown:30}:{})});
  const rite=(key,kind,subject,extra={},location=realm)=>targets[prefix+'-'+key]={location,progress:0,godhood:{law,kind,seconds:30,dc:1,...(subject?{subject}:{}),...extra}};
  const use=(key,mode,domain,who=actor,extra={})=>targets[prefix+'-'+key]={location:s.divineDomains[domain].location,progress:0,context:{actorId:who,description:'Demonstrate '+mode+' through the actual Divine Firmament.',dc:8,cost:0,seconds:8,uses:1,requiresKnowledge:[s.divineDomains[domain].fact],successFacts:[]},godhoodUse:{law,domain,mode,...extra}};
  if(actor.startsWith('custodian-')){
   for(const [key,kind,subject] of [['ignite','ignite-spark'],['stabilise','stabilize-circulation'],['petition','petition-domain',primary],['anchor','anchor-existence',primary]]){rite(key,kind,subject);goal(actor,key,'cultivate-godhood',98,key==='petition');}
   for(const key of basic){rite('open-'+key,'open-position',key);goal(actor,'open-'+key);}
   rite('acknowledge','acknowledge-domain',primary,{claimant:actor});goal(rival,'acknowledge','cultivate-godhood',99,true);
   use('prove-domain','domain',primary);goal(actor,'prove-domain','attempt',98);
  }
  for(const [key,v] of Object.entries({...middlePositions,...advancedPositions})){
   rite('open-'+key,'open-position',key,{},v[0]>=9&&satellite?s.divineDomains[satellite].location:realm);
   goal(actor,'open-'+key);
  }
  for(const [key,kind,extra] of [['reservoir','form-reservoir',{}],['deposit','deposit-domain',{amount:100000}],['withdraw','withdraw-domain',{amount:20000}],['manifest','manifest-authority',{}]]){
   rite(key,kind,primary,extra);goal(actor,key,'cultivate-godhood',98,key==='manifest');
  }
  rite('dismiss','dismiss-authority',primary);rite('fortify','fortify-manifestation',primary);
  use('authority','authority',primary);goal(actor,'authority','attempt',98);
  use('manifestation','manifestation',primary);
  if(rival){rite('opposition','oppose-manifestation',primary,{rival});goal(actor,'opposition','cultivate-godhood',100);}
  if(satellite){
   const loc=s.divineDomains[satellite].location;
   rite('petition-jurisdiction','petition-jurisdiction',satellite,{},loc);goal(actor,'petition-jurisdiction','cultivate-godhood',97,true);
   rite('acknowledge-jurisdiction','acknowledge-jurisdiction',satellite,{claimant:actor},loc);goal(s.divineDomains[satellite].custodian,'acknowledge-jurisdiction','cultivate-godhood',99,true);
   rite('decline-jurisdiction','decline-jurisdiction',satellite,{claimant:actor},loc);
   use('jurisdiction','jurisdiction',satellite);goal(actor,'jurisdiction','attempt',98);
   for(const [key,kind,extra] of [['network','form-network',{}],['network-deposit','deposit-network',{amount:1000000}],['network-withdraw','withdraw-network',{amount:100000}],['network-route','route-essence',{amount:100000}],['kingdom','found-kingdom',{}],['continuity','bind-continuity',{}],['continuity-deposit','deposit-continuity',{amount:10000000}],['continuity-restore','restore-continuity',{}],['restore-source','restore-essence-source',{source:'essence-heavens-outskirts',amount:1000000}],['sovereignty','integrate-sovereignty',{primary:'essence-heavens-deep',satellite:'essence-heavens-outskirts',amount:1000000}]]){
    rite(key,kind,satellite,extra,loc);
    if(['network','network-deposit','network-route','kingdom'].includes(key))goal(actor,key,'cultivate-godhood',98);
   }
   use('personal-law','personal-law',satellite);goal(actor,'personal-law','attempt',98);
  }
  for(const key of ['essence-heavens-deep','essence-heavens-outskirts']){
   (goals[actor]??=[]).push({id:prefix+'-draw-'+key,intent:'cultivate-godhood',targetId:'draw-'+key,motive:'growth',priority:40,repeat:true,done:false,cooldown:30});
  }
  result.push({actor,batch:{targets},goals});
 }
 return result;
}

// Trusted host requests the selected feasible training action, not an
// arbitrary mutation. Stable IDs avoid accumulating identical definitions.
export function divineTrainingAction(s,{actorId,kind,subject,amount}){
 const option=firmamentTrainingOptions(s,actorId).find(x=>x.target.godhood.kind===kind&&x.target.godhood.subject===subject&&(amount===undefined||x.target.godhood.amount===amount));
 if(!option)throw Error('no feasible Firmament training action');
 const id='firmament-training-'+createHash('sha256').update(JSON.stringify(option.target)).digest('hex').slice(0,24);
 return {targetId:id,intent:option.intent,inputs:{targets:s.targets[id]?{}:{[id]:option.target}}};
}

// Contextual divine cooperation binds named actual participants and an
// existing domain. The generated offer is not consent; native laws own
// all capability gates, exact terms, finite uses, withdrawals and costs.
export function divineCooperationActions(s,{source,recipient,domain,mode,amount}){
 const m=s.divineFirmaments?.[source],v=s.divineDomains?.[domain],a=s.actors[source],b=s.actors[recipient];
 if(!m||!v||m.law!==v.law||source===recipient||!a?.living?.health.hp||!b?.living?.health.hp||!a.knowledge.includes(v.fact)||!b.knowledge.includes(v.fact)||!['delegated','kingdom','accord'].includes(mode))throw Error('no eligible divine cooperation');
 const targetDomain=mode==='accord'?s.divineFirmaments?.[recipient]?.domain:domain,other=s.divineDomains[targetDomain];
 if(!other||!a.knowledge.includes(other.fact)||!b.knowledge.includes(other.fact)||a.location!==v.location||b.location!==other.location||mode==='delegated'&&m.domain!==domain||mode==='kingdom'&&m.satellite!==domain||mode==='accord'&&(![m.domain,m.satellite].includes(domain)||v.concept!==other.concept||v.location===other.location||!Number.isSafeInteger(amount)||amount<1||amount>1000000000))throw Error('no eligible divine cooperation');
 const id='divine-cooperation-'+createHash('sha256').update(JSON.stringify([source,recipient,domain,mode,amount??null,s.revision])).digest('hex').slice(0,24),targets={};
 const rite=(key,kind,subject,extra,location=v.location)=>targets[id+'-'+key]={location,progress:0,godhood:{law:m.law,kind,subject,seconds:8,dc:8,...extra}};
 if(mode==='accord'){
  const fields={recipient,destination:targetDomain,amount};
  rite('offer','offer-accord',domain,fields);rite('deliver','deliver-accord',domain,fields);
  rite('accept','accept-accord',targetDomain,{source},other.location);rite('decline','decline-accord',targetDomain,{source},other.location);rite('revoke','revoke-accord',domain,{});
 }else{
  const mission=id+'-use';
  targets[mission]={location:v.location,progress:0,context:{actorId:recipient,description:'Apply the specifically delegated divine capability.',seconds:8,cost:0,dc:8,uses:1,requiresKnowledge:[v.fact],successFacts:[]},godhoodUse:{law:m.law,domain,mode,source}};
  if(mode==='delegated')for(const key of ['offer','accept','decline','revoke'])rite(key,key+'-delegation',domain,{mission});
  else for(const key of ['grant','revoke'])rite(key,key+'-kingdom',domain,{mission});
 }
 // Validate cross-references against proposed definitions before handing
 // them to the existing trusted registration transaction.
 const proposed={...s,targets:{...s.targets,...targets}};
 for(const x of Object.values(targets))validateGodhoodTarget(proposed,x);
 return {id,inputs:{targets}};
}
