// Existing native laws, not new power or resource owners.
import {candidateDimensionalLaw,withDimensionalProgressionDifficulty,withIntermediateDimensional,withAdvancedDimensional,withApexDimensional} from './dimensional.mjs';
import {withDimensionalIdentity} from './dimensional-identity.mjs';
import {withDimensionalRefinement} from './dimensional-refinement.mjs';
import {withDimensionalInfrastructure} from './dimensional-infrastructure.mjs';
import {candidateTransmutationLaw,withGenesisProgressionDifficulty} from './transmutation.mjs';
import {withIntermediateTransmutation} from './transmutation-middle.mjs';
import {withAdvancedTransmutation} from './transmutation-advanced.mjs';
import {withApexTransmutation} from './transmutation-apex.mjs';
import {withGenesisIdentity} from './transmutation-identity.mjs';
import {withGenesisRefinement} from './transmutation-refinement.mjs';
import {withGenesisInfrastructure} from './transmutation-infrastructure.mjs';
const spatial='foundation-dimensional',genesis='foundation-transmutation',food='genesis-nutrient-fruit',substrate='genesis-living-substrate';
export function spatialLifeFoundation({progressionDifficulty='standard'}={}){return {
 items:{[food]:{name:'Cultivated nutrient fruit',kind:'food'},[substrate]:{name:'Prepared living substrate',kind:'material'}},
 dimensionalLaws:{[spatial]:{...withDimensionalProgressionDifficulty(withDimensionalInfrastructure(withDimensionalRefinement(withDimensionalIdentity(withApexDimensional(withAdvancedDimensional(withIntermediateDimensional(candidateDimensionalLaw())))))),progressionDifficulty),name:'Continental Dimensional Arts'}},
 transmutationLaws:{[genesis]:{...withGenesisProgressionDifficulty(withGenesisInfrastructure(withGenesisRefinement(withGenesisIdentity(withApexTransmutation(withAdvancedTransmutation(withIntermediateTransmutation(candidateTransmutationLaw(food,substrate))))))),progressionDifficulty),name:'Continental Living Transmutation'}}
};}
const context=(description,seconds=4)=>({actorId:'a',description,dc:8,cost:1,seconds,uses:1,requiresKnowledge:[],successFacts:[]});
export function spatialTraining(h){
 const {batch,entity,link,fact}=h,b=batch(),location='asteria-capital';
 b.dimensionalAnchors={};
 const add=(key,kind,extra={},loc=location)=>{b.targets['spatial-'+key]={location:loc,progress:0,dimensional:{law:spatial,kind,seconds:30,dc:8,...extra}};};
 add('awaken','awaken');add('assess','assess');add('recover','recover',{effort:2});add('stabilize','stabilize',{effort:2});add('recover-deep','recover',{effort:6});add('stabilize-deep','stabilize',{effort:6});
 for(const [family,n] of [['axis',6],['facet',6],['pathway',6],['anchor',4]])for(let i=1;i<=n;i++)add(family+'-'+i,'open-position',{subject:family+'-'+i});
 for(const principle of ['orientation','anchoring','fabric','folding','passage','boundary'])add('study-'+principle,'study',{subject:principle,effort:6});
 b.targets['spatial-orient']={location,progress:0,context:context('Demonstrate spatial orientation using the actual lattice.'),dimensionalUse:{law:spatial,application:'orient'}};
 for(const kingdom of ['asteria','valedorn']){
  const id='continental-spatial-anchor-'+kingdom,loc=kingdom+'-capital',f='fact-'+id;
  b.entities[id]=entity('object','Surveyed spatial landmark','A measured geographic landmark; its existence does not provide a personal attunement.',[link('entity',loc)]);
  b.facts[f]={...fact(id,'The surveyed landmark can be used for a genuine native anchor attunement.'),discovery:'resolved'};
  b.dimensionalAnchors[id]={law:spatial,location:loc,fact:f};
  b.targets['survey-spatial-'+kingdom]={location:loc,progress:0,context:{...context('Survey the local landmark.'),successFacts:[f]}};
  add('attune-'+kingdom,'attune-anchor',{subject:id},loc);
  add('release-'+kingdom,'release-anchor',{subject:id},loc);
  add('boundary-'+kingdom,'raise-boundary',{subject:id},loc);
  add('release-boundary-'+kingdom,'release-boundary',{subject:id},loc);
  const other=kingdom==='asteria'?'valedorn':'asteria';
  add('passage-'+kingdom,'traverse',{subject:id,other:'continental-spatial-anchor-'+other,route:'road-'+kingdom+'-'+other},loc);
  if(kingdom!=='asteria'){add('recover-'+kingdom,'recover',{effort:6},loc);add('stabilize-'+kingdom,'stabilize',{effort:6},loc);}
  for(const [application,seconds] of [['weave',3],['fold',4]])b.targets['spatial-'+application+'-'+kingdom]={location:loc,progress:0,context:context('Demonstrate spatial '+application+'.',seconds),dimensionalUse:{law:spatial,application,anchor:id}};
 }
 return b;
}
export function spatialAdvancedTraining(s){
 const targets={},l=s.dimensionalLaws[spatial];
 for(const [family,n] of [['facet',12],['pathway',48],['anchor',72],['junction',216],['boundary',108],['chamber',9],['authority',1]])for(let i=1;i<=n;i++){
  const subject=family+'-'+i,id='spatial-'+subject;
  if(!Object.hasOwn(s.targets,id)&&Object.hasOwn(l.positions,subject))targets[id]={location:'asteria-capital',progress:0,dimensional:{law:spatial,kind:'open-position',subject,seconds:30,dc:8}};
 }
 for(const principle of ['containment','navigation','rift','sanctuary','realmwalking','authority','dominion','inner-world','world-boundary','worldweaving','genesis','primordial'])targets['spatial-study-'+principle]={location:'asteria-capital',progress:0,dimensional:{law:spatial,kind:'study',subject:principle,effort:6,seconds:30,dc:8}};
 const entries=Object.entries(targets),batches=[];for(let i=0;i<entries.length;i+=50)batches.push({targets:Object.fromEntries(entries.slice(i,i+50))});
 return batches;
}
export function genesisTraining(h){
 const {batch,entity,link}=h,b=batch(),location='elaris-capital',store='genesis-garden-supply';
 b.entities[store]=entity('shop','Genesis garden supply','Cultivated fruit and prepared substrate supplied in finite quantities.',[link('entity',location)]);
 b.accounts.push(store);b.stocks[store]={[food]:800,[substrate]:160};
 for(const [item,price,quantity,uses] of [[food,2,4,200],[substrate,2,1,100]])b.targets['buy-'+item]={location,progress:0,goods:{kind:'buy',item,vendor:store,quantity,price,cost:0,seconds:60,dc:0,uses}};
 b.targets['buy-genesis-substrate-bulk']={location,progress:0,goods:{kind:'buy',item:substrate,vendor:store,quantity:4,price:8,cost:0,seconds:60,dc:0,uses:40}};
 const add=(key,kind,extra={})=>{b.targets['genesis-'+key]={location,progress:0,transmutation:{law:genesis,kind,seconds:30,dc:8,...extra}};};
 add('assess','assess');add('nourish','nourish',{amount:4});add('charge','generate-charge',{amount:2});add('regulate','regulate',{amount:2});add('charge-deep','generate-charge',{amount:4});add('regulate-deep','regulate',{amount:4});
 for(const [axis,n] of [['cellular',4],['metabolic',2],['regenerative',4]]){
  add(axis+'-axis','open-position',{subject:axis+'-axis'});
  for(let i=1;i<=n;i++){add(axis+'-channel-'+i,'open-position',{subject:axis+'-channel-'+i});if(axis!=='metabolic')add(axis+'-node-'+i,'open-position',{subject:axis+'-node-'+i});if(axis==='regenerative')add(axis+'-locus-'+i,'open-position',{subject:axis+'-locus-'+i});}
 }
 for(const principle of ['vital','cellular','tissue','organ','modification','integration','adaptation','refinement','heredity','symbiosis','metamorphosis','architecture','species','dominion','genesis','primordial'])add('study-'+principle,'study',{subject:principle,effort:6});
 b.targets['genesis-perceive']={location,progress:0,context:context('Demonstrate perception of the living Genesis core.'),transmutationUse:{law:genesis,application:'perceive'}};
 b.targets['genesis-cellular-proof']={location,progress:0,context:context('Demonstrate native cellular regulation.'),transmutationUse:{law:genesis,application:'cellular'}};
 add('attune','attune');add('reconstruct','reconstruct-tissue',{amount:2});
 return b;
}

export function genesisAdvancedTraining(s){
 const l=s.transmutationLaws[genesis],targets={},location='elaris-capital';
 const add=(key,kind,extra={})=>{const id='genesis-'+key;if(!Object.hasOwn(s.targets,id))targets[id]={location,progress:0,transmutation:{law:genesis,kind,seconds:30,dc:8,...extra}};};
 for(const key of Object.keys(l.positions)){
  if(key==='genesis-core')continue;
  add(key,'open-position',{subject:key});
 }
 for(const [organ,axis] of [['heart','circulatory'],['lung','respiratory'],['bone','skeletal'],['muscle','muscular'],['brain','neural'],['immune','immune']]){add('restore-'+organ,'restore-organ',{organ});add('modify-'+organ,'modify-organ',{subject:organ});}
 for(const [mode,a,b,channel] of [['endurance','heart','lung','environment'],['resilience','bone','muscle','kinetic'],['regulation','brain','immune','magical']]){
  add('integrate-'+mode,'integrate-systems',{subject:a,other:b});add('adapt-'+channel,'activate-adaptation',{subject:channel});add('refine-'+mode,'refine-constitution',{subject:mode});add('imprint-'+mode,'imprint-heredity',{subject:mode});add('form-'+mode,'activate-metamorphosis',{subject:mode});
 }
 // Optional physical stress trials. The real adaptation resolver pays and
 // records proof only if an eligible active form absorbs the matching harm.
 // No forced injury, scripted success, rank award or automatic recovery.
 for(const channel of ['environment','kinetic','magical'])for(let i=1;i<=3;i++){
  const harm={damage:20,damageKind:channel};
  targets['genesis-adaptation-trial-'+channel+'-'+i]={location,progress:0,context:{...context('Optional controlled '+channel+' stress trial; exposes the participant to up to 20 nonfatal harm.',2),dc:8,cost:0},physical:{onSuccess:{...harm},onFailure:{...harm}}};
 }
 // Voluntary hazardous field sample: a genuine injury is resolved by the
 // physical owner, never seeded or automatically healed as a promotion.
 const exposure={damage:18,damageKind:'environment',injury:{site:'lung',description:'Spore-induced respiratory injury',blocks:['exertion']}};
 targets['genesis-spore-sampling']={location,progress:0,context:{...context('Collect a specimen in the unsealed spore chamber. Known risk: respiratory injury and physical harm even on a successful collection. Optional; healing and avoidance are separate choices.',10),cost:0},physical:{onSuccess:{...exposure},onFailure:{...exposure}}};
 targets['genesis-metamorphic-proof']={location,progress:0,context:context('Demonstrate an active, paid native metamorphic form.',4),transmutationUse:{law:genesis,application:'metamorphic'}};
 const entries=Object.entries(targets),batches=[];for(let i=0;i<entries.length;i+=60)batches.push({targets:Object.fromEntries(entries.slice(i,i+60))});return batches;
}

// Existing sanctuary custodian Eira Fern pursues an independently resolved
// introductory Genesis discipline. The player receives no partner, proof or
// transferred energy until both actors actually fulfil the native actions.
export function genesisPartnerTraining(s,{playerOnly=false}={}){
 const a='power-grovekeepers-worker',location='elaris-capital',factId='fact-genesis-partner-interest',targets={};
 if(!s.actors[a]?.agency||Boolean(s.transmutation?.[a])!==playerOnly)throw Error('missing Genesis training partner');
 const b=playerOnly?{targets}:{facts:{[factId]:{entityId:'person-'+a,text:'Eira Fern is studying biological perception and is interested in discussing voluntary mutual Genesis research. Any symbiosis requires both participants to act and may be withdrawn.',kind:'fact',discovery:'narrative'}},transmutationEnroll:{[a]:{law:genesis,talent:{group:'genesis-steward',disciplines:['transmutation'],profile:'B'}}},targets};
 if(!playerOnly)targets['genesis-eira-perceive']={location,progress:0,context:{...context('Eira independently demonstrates biological perception.',4),actorId:a},transmutationUse:{law:genesis,application:'perceive'}};
 if(!playerOnly)targets['genesis-eira-discuss']={location,progress:0,social:{npc:a,kind:'request-knowledge',topic:factId,seconds:30}};
 const goals=playerOnly?[]:[{id:'genesis-perception',intent:'attempt',targetId:'genesis-eira-perceive',motive:'growth',priority:88,repeat:false,done:false}];
 if(s.transmutation?.a){
  for(const [key,kind,subject,extra] of [['offer','offer-symbiosis',a,{}],['accept','accept-symbiosis','a',{}],['withdraw','withdraw-symbiosis',a,{}],['eira-withdraw','withdraw-symbiosis','a',{}],['share','share-genesis',a,{amount:4}]]){
   targets['genesis-symbiosis-'+key]={location,progress:0,transmutation:{law:genesis,kind,subject,seconds:8,dc:8,...extra}};
  }
  goals.push({id:'genesis-symbiosis-consideration',intent:'cultivate-transmutation',targetId:'genesis-symbiosis-accept',motive:'growth',priority:100,repeat:true,done:false,cooldown:3600});
 }
 return {batch:b,actor:a,fact:factId,goals};
}
export function playerGenesisGarden(s){
 if(!s.transmutation?.a)return null;
 const location='elaris-capital',site='genesis-player-plot',factId='fact-'+site;
 const b={entities:{[site]:{kind:'object',name:'Living architecture research plot',summary:'An empty cultivation plot assigned for native Genesis research. No structure or output has been formed.',links:[{kind:'entity',id:location},{kind:'actor',id:'a'}]}},facts:{[factId]:{entityId:site,text:'The empty research plot can support a real living structure only after its practitioner has earned the requisite biological architecture.',kind:'fact',discovery:'resolved'}},stocks:{[site]:{}},genesisSites:{[site]:{owner:'a',law:genesis,location,fact:factId,output:food}},targets:{}};
 b.targets['genesis-survey-plot']={location,progress:0,context:{...context('Inspect the empty living architecture plot.',30),successFacts:[factId]}};
 for(const [key,kind,extra] of [['grow','grow-architecture',{}],['cultivate','cultivate-architecture',{}],['harvest','harvest-architecture',{amount:4}]]){
  b.targets['genesis-plot-'+key]={location,progress:0,transmutation:{law:genesis,kind,subject:site,seconds:30,dc:8,...extra}};
 }
 return b;
}

// A real directed natural rift pair, a finite geological resource and a
// conventional three-city navigation proof. Existing travel, goods and native
// laws own all movements, resource costs, discoveries and stock transfers.
const riftHome='asteria-capital',riftFar='glassreach-basin',third='dravaryn-capital';
const homeAnchor='continental-spatial-anchor-asteria',farAnchor='glassreach-lattice',thirdAnchor='continental-spatial-anchor-dravaryn';
const courtAnchor='asteria-court-lattice';
const outward='glassreach-rift-outward',inward='glassreach-rift-return',ore='glassreach-resonant-quartz',vein='glassreach-quartz-vein';
const localSurvey=(description,facts,location)=>({location,progress:0,context:{...context(description,30),cost:0,successFacts:facts}});
const spatialAction=(location,kind,extra={},seconds=30)=>({location,progress:0,dimensional:{law:spatial,kind,seconds,dc:8,...extra}});
export function spatialRiftFoundation(s,{entity,link}){
 const entities={},facts={},targets={},dimensionalAnchors={},dimensionalRifts={};
 const addFact=(id,name,kind,summary,loc)=>{entities[id]=entity(kind,name,summary,loc?[link('entity',loc)]:[]);facts['fact-'+id]={entityId:id,text:summary,kind:'fact',discovery:'resolved'};};
 addFact(riftFar,'Glassreach Basin','realm','An isolated quartz basin reached by a natural seasonal rift. A sheltered survey camp provides ordinary rest.',null);
 addFact(farAnchor,'Glassreach lattice landmark','object','A mapped lattice landmark in the Glassreach Basin; local attunement is not granted by knowing its position.',riftFar);
 addFact(thirdAnchor,'Dravaryn survey landmark','object','A measured anchor on the continental road network.',third);
 addFact(outward,'Glassreach outward rift','rift','A directed natural passage from Asteria to Glassreach, open for 180 days of each 360-day lattice cycle.',riftHome);
 addFact(inward,'Glassreach return rift','rift','A separately mapped return passage. It closes with the same 180-day opening phase and reopens with the next 360-day lattice cycle; return requires knowledge and local attunement.',riftFar);
 addFact(courtAnchor,'Asterian secondary court lattice','object','A separately surveyed local lattice for two-anchor spatial dominion.',riftHome);
 addFact(vein,'Glassreach quartz vein','object','A finite accessible deposit of resonant quartz; extraction removes actual stock.',riftFar);
 for(const [id,location] of [[farAnchor,riftFar],[thirdAnchor,third],[courtAnchor,riftHome]])dimensionalAnchors[id]={law:spatial,location,fact:'fact-'+id};
 // Independent natural source at the existing court landmark. The actual
 // frontier is registered only once the campaign crosses its formation time.
 dimensionalAnchors[courtAnchor].emergence={key:'opal-mist',opensAt:s.time+30*86400,closesAt:s.time+44*86400,period:90*86400,stability:{initial:90,loss:15,interval:2*86400},profile:{stratum:'higher',category:'opal-mist',categories:['elemental','fractured-light'],aether:'rich',fabric:'variable'},ecology:{producer:'Opal mist frond',grazer:'Prismback grazer',exposure:12,embodied:true}};
 for(const [id,from,to] of [[outward,homeAnchor,farAnchor],[inward,farAnchor,homeAnchor]])dimensionalRifts[id]={law:spatial,from,to,fact:'fact-'+id,opensAt:s.time,closesAt:s.time+180*86400,period:360*86400,requires:['walk'],mana:5};
 targets['spatial-survey-glassreach']=localSurvey('Survey the natural rift and map its distant landmark.', ['fact-'+outward,'fact-'+farAnchor,'fact-'+riftFar],riftHome);
 targets['spatial-survey-glassreach-return']=localSurvey('Locate the separate return passage and inspect the accessible vein.',['fact-'+inward,'fact-'+vein],riftFar);
 targets['survey-spatial-dravaryn']=localSurvey('Survey the Dravaryn landmark.',['fact-'+thirdAnchor],third);
 for(const [loc,suffix,anchor] of [[third,'dravaryn',thirdAnchor],[riftFar,'glassreach',farAnchor]]){
  targets['spatial-attune-'+suffix]=spatialAction(loc,'attune-anchor',{subject:anchor});
  targets['spatial-recover-'+suffix]=spatialAction(loc,'recover',{effort:6});
  targets['spatial-stabilize-'+suffix]=spatialAction(loc,'stabilize',{effort:6});
 }
 targets['spatial-navigate-dravaryn']=spatialAction(riftHome,'navigate',{subject:homeAnchor,other:thirdAnchor,routes:['road-asteria-valedorn','road-valedorn-dravaryn']},8);
 targets['spatial-navigate-asteria']=spatialAction(third,'navigate',{subject:thirdAnchor,other:homeAnchor,routes:['road-dravaryn-valedorn','road-valedorn-asteria']},8);
 targets['spatial-survey-court-lattice']=localSurvey('Measure the secondary court lattice.', ['fact-'+courtAnchor],riftHome);
 targets['spatial-attune-court']=spatialAction(riftHome,'attune-anchor',{subject:courtAnchor},4);
 for(const [loc,suffix,anchor] of [[riftHome,'asteria',homeAnchor],[riftFar,'glassreach',farAnchor]]){
  for(const [kind,seconds] of [['establish-sanctuary',4],['release-sanctuary',2],['assert-spatial-authority',4],['release-spatial-authority',2]])targets['spatial-'+kind+'-'+suffix]=spatialAction(loc,kind,{subject:anchor},seconds);
  targets['spatial-recover-rapid-'+suffix]=spatialAction(loc,'recover',{effort:6},6);
  targets['spatial-stabilize-rapid-'+suffix]=spatialAction(loc,'stabilize',{effort:6},6);
  targets['spatial-realmwalk-'+suffix]=spatialAction(loc,'realmwalk',{subject:outward,anchor},6);
 }
 targets['spatial-boundary-glassreach']=spatialAction(riftFar,'raise-boundary',{subject:farAnchor},4);
 targets['spatial-release-boundary-glassreach']=spatialAction(riftFar,'release-boundary',{subject:farAnchor},2);
 targets['spatial-boundary-rapid-asteria']=spatialAction(riftHome,'raise-boundary',{subject:homeAnchor},4);
 targets['spatial-authority-weave-asteria']={location:riftHome,progress:0,context:context('Channel an active spatial authority through a real weaving application.',3),dimensionalUse:{law:spatial,application:'weave',anchor:homeAnchor,authority:true}};
 targets['spatial-authority-weave-renewal']={...structuredClone(targets['spatial-authority-weave-asteria']),context:context('Re-establish demonstrable authority for inner-world formation.',3)};
 targets['spatial-establish-dominion']=spatialAction(riftHome,'establish-dominion',{subject:homeAnchor,other:courtAnchor},6);
 targets['spatial-cross-glassreach']=spatialAction(riftHome,'cross-rift',{subject:outward},6);
 targets['spatial-return-glassreach']=spatialAction(riftFar,'cross-rift',{subject:inward},6);
 targets['mana-rest-'+riftFar]={location:riftFar,progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}};
 targets['gather-glassreach-quartz']={location:riftFar,progress:0,goods:{kind:'gather',item:ore,vendor:vein,quantity:2,price:0,cost:1,seconds:120,dc:0,uses:12,rift:outward,requiresKnowledge:['fact-'+vein]}};
 return {entities,facts,targets,dimensionalAnchors,dimensionalRifts,items:{[ore]:{name:'Glassreach resonant quartz',kind:'material',material:{grade:3,rarity:'uncommon',purity:76,condition:100,origin:riftFar,properties:{resonance:35,hardness:20},traits:['spatially resonant'],form:'crystal',unit:'piece'}}},stocks:{[vein]:{[ore]:24}}};
}
export function spatialPlayerPocket(s){
 if(!s.dimensional?.a)return null;
 const id='spatial-player-pocket',targets={};
 for(const [loc,suffix,anchor] of [[riftHome,'asteria',homeAnchor],[riftFar,'glassreach',farAnchor]]){
  if(loc===riftHome)targets['spatial-form-pocket']=spatialAction(loc,'form-pocket',{subject:id,anchor},4);
  for(const kind of ['store','retrieve'])targets['spatial-'+kind+'-quartz-'+suffix]=spatialAction(loc,kind+'-pocket',{subject:id,anchor,item:ore,amount:2},2);
 }
 // Optional local trials use the same physical damage and prepaid ward
 // owners as other gameplay actions, never grant proof or restore HP.
 for(const [key,location,anchor,damageKind] of [['sanctuary-trial',riftFar,farAnchor,'environment'],['dominion-trial',riftHome,homeAnchor,'magical']]){
  const harm={damage:15,damageKind};
  targets['spatial-'+key]={location,progress:0,context:{...context('Optional controlled '+damageKind+' exposure; real nonfatal harm if not absorbed.',2),cost:0},physical:{onSuccess:{...harm},onFailure:{...harm}},sanctuaryAccess:{owner:'a',anchor}};
 }
 // The seed reserves identifiers, not actual locations. Native apex resolution
 // alone creates the entry and region after consuming owned rift substrate.
 const seed='spatial-player-world-seed',entry='spatial-player-inner-world',region='spatial-player-genesis-region';
 const apex=(key,location,kind,extra={},seconds=6)=>{targets['spatial-'+key]=spatialAction(location,kind,{subject:seed,...extra},seconds);};
 for(const [kind,loc] of [['form-inner-world',riftHome],['enter-inner-world',riftHome],['leave-inner-world',entry],['raise-world-boundary',entry],['genesis-space',entry],['enter-genesis',entry],['leave-genesis',region],['unify-space',region]])apex(kind,loc,kind);
 apex('weave-world-corridor',entry,'weave-world-corridor',{rift:outward,anchor:farAnchor});
 apex('cross-world-corridor-out',entry,'cross-world-corridor',{rift:outward,anchor:farAnchor});
 apex('cross-world-corridor-back',riftFar,'cross-world-corridor',{rift:outward,anchor:farAnchor});
 for(const [loc,suffix] of [[entry,'inner'],[region,'genesis-region']]){
  targets['spatial-recover-rapid-'+suffix]=spatialAction(loc,'recover',{effort:6},6);
  targets['spatial-stabilize-rapid-'+suffix]=spatialAction(loc,'stabilize',{effort:6},6);
  targets['mana-rest-'+loc]={location:loc,progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}};
 }
 const harm={damage:20,damageKind:'environment'};
 targets['spatial-inner-boundary-trial']={location:entry,progress:0,context:{...context('Optional internal boundary stress trial; actual nonfatal environmental damage.',2),cost:0},physical:{onSuccess:{...harm},onFailure:{...harm}}};
 return {entities:{
  [id]:{kind:'object',name:'Personal pocket lattice',summary:'An unformed personal pocket identity. It contains no space or items until the native proof succeeds.',links:[{kind:'actor',id:'a'}]},
  [seed]:{kind:'object',name:'Personal spatial world seed',summary:'Reserved architecture for a private inner world; no realm exists until the native material-backed proof succeeds.',links:[{kind:'actor',id:'a'}]}
 },stocks:{[id]:{}},dimensionalPockets:{[id]:{law:spatial,owner:'a'}},dimensionalWorldSeeds:{[seed]:{law:spatial,owner:'a',anchor:homeAnchor,entry,region,name:'Inner World',regionName:'First Genesis Region',substrate:ore}},targets};
}

// Isolated conservation grounds: existing hierarchical biosphere ownership,
// not duplicate ecology or alteration of inhabited continental wildlife.
export function genesisConservationGrounds({entity,link,route}){
 const home='elaris-capital',loc='genesis-conservation-grove',remote='genesis-conservation-isle';
 const realm='genesis-conservation-realm',world='genesis-conservation-world',other='genesis-conservation-other-world',region='genesis-conservation-region',region2='genesis-conservation-region-two';
 const seed='species-genesis-silver-reed',variant='species-genesis-crystal-reed',colonist='species-genesis-star-moss';
 const entities={},facts={},worldScopes={},wildSpecies={},biospheres={},targets={};
 const record=(id,kind,name,summary,links=[])=>{entities[id]=entity(kind,name,summary,links);const f='fact-'+id;facts[f]={entityId:id,text:summary,kind:'fact',discovery:'resolved'};return f;};
 record(loc,'location','Conservation Grove','A surveyed isolated biological reserve with no resident mortal settlement.',[link('entity',home)]);
 record(remote,'location','Conservation Isle','A separately bounded reserve in a second small world.',[link('entity',loc)]);
 for(const [id,kind,parent,name,locations] of [[realm,'realm',null,'Twin Conservation Realm'],[world,'world',realm,'Verdant Conservation World'],[other,'world',realm,'Isle Conservation World'],[region,'region',world,'Silver Reed Reserve',[loc]],[region2,'region',other,'Moss Isle Reserve',[remote]]]){
  worldScopes[id]={kind,...(parent?{parent}:{}),...(locations?{locations}:{}),fact:record(id,kind,name,'A separately registered conservation scope: '+name,parent?[link('entity',parent)]:[]),resistance:2};
 }
 for(const [id,name,family] of [[seed,'Silver reed','genesis-reed'],[variant,'Crystal reed','genesis-reed'],[colonist,'Star moss','genesis-moss']])wildSpecies[id]={fact:record(id,'species',name,'Documented non-sapient plant of the conservation reserve: '+name),family};
 biospheres[region]={capacity:240,populations:{[seed]:60},abstract:true};
 biospheres[region2]={capacity:180,populations:{[seed]:30},abstract:true};
 targets['genesis-survey-conservation']=localSurvey('Read the mapped conservation boundaries and the known threshold from Elaris.',['fact-'+loc],home);
 targets['road-genesis-conservation']={...route(home,loc,600),travel:{...route(home,loc,600).travel,knowledge:'fact-'+loc}};
 targets['road-genesis-conservation-return']=route(loc,home,600);
 targets['genesis-survey-conservation-scopes']=localSurvey('Survey the regional reserve, world boundaries and documented related plant species.',[...Object.keys(worldScopes),...Object.keys(wildSpecies),remote].map(x=>'fact-'+x),loc);
 targets['road-genesis-conservation-isle']={...route(loc,remote,600),travel:{...route(loc,remote,600).travel,knowledge:'fact-'+remote}};
 targets['road-genesis-conservation-isle-return']=route(remote,loc,600);
 const add=(key,kind,extra)=>{targets['genesis-'+key]={location:loc,progress:0,transmutation:{law:genesis,kind,seconds:12,dc:8,...extra}};};
 add('reconstruct-reed','reconstruct-species',{subject:region,from:seed,to:variant});
 add('claim-conservation-region','assert-life-dominion',{subject:region});
 add('claim-conservation-world','assert-life-dominion',{subject:world});
 add('form-conservation-biosphere','form-biosphere',{subject:world,species:colonist});
 add('unify-conservation-realm','unify-primordial',{subject:realm,species:colonist});
 // The apex destructive route is available as an actual contextual action,
 // not an automatic outcome of attainment. The reserve has no mortal towns.
 add('unmake-conservation-world','unmake-biosphere',{subject:world});
 add('unmake-conservation-realm','unmake-biosphere',{subject:realm});
 for(const [id,place] of [['grove',loc],['isle',remote]])targets['genesis-harvest-moss-'+id]={location:place,progress:0,goods:{kind:'gather',item:food,quantity:1,cost:0,seconds:60,dc:1,uses:1,requiresKnowledge:['fact-'+colonist],harvest:{species:colonist,individuals:1}}};
 for(const [key,subject] of [['region',region],['world',world],['realm',realm]])add('release-conservation-'+key,'release-life-dominion',{subject});
 for(const [key,kind,extra] of [['nourish','nourish',{amount:4}],['charge','generate-charge',{amount:4}],['regulate','regulate',{amount:4}]])add('conservation-'+key,kind,extra);
 targets['mana-rest-'+loc]={location:loc,progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}};
 return {entities,facts,worldScopes,wildSpecies,biospheres,targets};
}
