// A genuinely independent spirit is not an equipped weapon. A local pact
// remains a proposed agreement until the two actual owners resolve it.
const location='elaris-capital',law='foundation-covenant',spirit='root-echo',pact='root-player-pact',fact='fact-'+pact;
export function playerCovenantAgreement(s,{entity,link,route,person,batch}){
 if(!s.covenant?.a||!s.covenant?.[spirit])return null;
 const b={entities:{[pact]:{kind:'covenant',name:'Rootwater mutual defence agreement',summary:'Proposed reciprocal spiritual assistance, limited to actual consent and paid contributions.',links:[{kind:'actor',id:'a'},{kind:'actor',id:spirit}]}},facts:{[fact]:{entityId:pact,text:'The proposed Rootwater agreement requires both parties to contribute one unit of resonance, independently accept its terms and renew any further technique permissions.',kind:'fact',discovery:'narrative'}},covenantPacts:{[pact]:{law,initiator:'a',spirit,fact,duration:3600,terms:{initiator:1,spirit:1}}},targets:{}};
 const add=(id,kind,extra={})=>b.targets['root-player-'+id]={location,progress:0,covenant:{law,kind,seconds:10,dc:8,subject:pact,...extra}};
 for(const [id,kind] of [['offer','offer-pact'],['accept','accept-pact'],['seal','seal-pact'],['contribute','contribute-resonance'],['withdraw','withdraw-pact'],['settle','settle-pact'],['amend','propose-amendment'],['accept-amend','accept-amendment'],['seal-amend','seal-amendment'],['revoke','revoke-technique'],['renew','propose-renewal'],['accept-renew','accept-renewal'],['reject-renew','reject-renewal'],['seal-renew','seal-renewal']])add(id,kind);
 b.targets['root-player-read-terms']={location,progress:0,social:{npc:spirit,kind:'request-knowledge',topic:fact,seconds:30}};
 // The written proposed terms are public to a practitioner who has actually
 // perceived Syll. Reading is not disclosure of private memory or consent.

 b.targets['root-inspect-terms']={location,progress:0,context:{actorId:'a',description:'Examine the written proposed reciprocal terms.',dc:1,cost:0,seconds:6,uses:1,requiresKnowledge:['fact-root-echo-nature'],successFacts:[fact]}};
 const guard=(id,description,mode)=>b.targets[id]={location,progress:0,context:{actorId:'a',description,dc:8,cost:0,seconds:5,uses:1,requiresKnowledge:[fact],successFacts:[]},covenantUse:{law,pact,...(mode?{mode}:{})},combat:{kind:'guard',mode:'counter',against:'spiritual',scaling:'native',...(mode?{repeatable:true}:{})}};
 guard('root-player-harmony-counter','Channel a fulfilled pact into a spiritual counter.');
 guard('root-player-cooperative-counter','Invoke an independently authorized cooperative spiritual counter.','cooperative');
 add('authorize-counter','authorize-technique',{target:'root-player-cooperative-counter'});
 const annex='rootwater-echo-annex',second='mist-echo',pact2='mist-player-pact',network='rootwater-twin-accord',secondFact='fact-'+pact2,networkFact='fact-'+network;
 const extra=batch();person(extra,{id:second,name:'Neris of the Reedmist',location:annex,age:36,story:'An independent mist spirit who studies the edges of manifested places and considers reciprocal agreements on their merits.',traits:[63,81,73,65,70]});
 const annexFact='fact-'+annex,nature='fact-mist-echo-nature';
 b.entities[annex]=entity('location','Rootwater Echo Annex','A quiet neighbouring threshold used for consensual projection practice.',[link('entity',location)]);
 b.facts[annexFact]={entityId:annex,text:'A short surveyed threshold leads from Elaris to the Rootwater Echo Annex.',kind:'fact',discovery:'narrative'};
 b.entities['spirit-'+second]=entity('spirit','Neris of the Reedmist','An independent mist presence.',[link('actor',second),link('entity',annex)]);
 b.facts[nature]={entityId:'spirit-'+second,text:'Neris is an independent spirit of river mist.',kind:'fact',discovery:'narrative'};
 b.entities[pact2]=entity('covenant','Reedmist reciprocal agreement','Proposed reciprocal cooperation; neither participant is bound before actual acceptance.',[link('actor','a'),link('actor',second)]);
 b.facts[secondFact]={entityId:pact2,text:'Each party contributes one resonance unit; further permissions are separate and revocable.',kind:'fact',discovery:'narrative'};
 b.entities[network]=entity('covenant','Twin Rootwater Accord','A proposed cooperative network, requiring both independent spirits to join.',[link('actor','a'),link('actor',spirit),link('actor',second)]);
 b.facts[networkFact]={entityId:network,text:'Both fulfilled agreements must remain operational. Each joint application requires both partners to authorize the exact use.',kind:'fact',discovery:'narrative'};
 Object.assign(b.entities,extra.entities);Object.assign(b.facts,extra.facts);Object.assign(b.targets,extra.targets);
 b.actors=extra.actors;b.accounts=extra.accounts;b.stocks=extra.stocks;b.lifecycles=extra.lifecycles;
 b.actors[second].knowledge.push(nature,secondFact,networkFact);b.actors[second].agency.shareable.push(nature,secondFact);
 b.spirits={[second]:{fact:nature,axis:2,nature:'reedmist'}};
 b.covenantEnroll={[second]:{law,talent:{group:'spiritual',disciplines:['covenant'],profile:'B'}}};
 b.covenantPacts[pact2]={law,initiator:'a',spirit:second,fact:secondFact,duration:3600,terms:{initiator:1,spirit:1}};
 b.covenantNetworks={[network]:{law,owner:'a',pacts:[pact,pact2],fact:networkFact,location:annex}};
 b.targets['root-survey-annex']={location,progress:0,context:{actorId:'a',description:'Survey the echo threshold and study the proposed network.',dc:1,cost:0,seconds:4,uses:1,requiresKnowledge:[],successFacts:[annexFact,networkFact]}};
 b.targets['road-root-annex']={...route(location,annex,8),travel:{...route(location,annex,8).travel,knowledge:annexFact}};
 b.targets['road-root-annex-return']=route(annex,location,8);
 const native=(id,loc,kind,extra={},seconds=8)=>b.targets[id]={location:loc,progress:0,covenant:{law,kind,seconds,dc:1,...extra}};
 const contextUse=(id,loc,pactId,mode,required)=>b.targets[id]={location:loc,progress:0,context:{actorId:'a',description:'Demonstrate '+mode+' through a willing spirit partner.',dc:8,cost:0,seconds:4,uses:1,requiresKnowledge:[required],successFacts:[]},covenantUse:{law,pact:pactId,mode}};
 contextUse('root-player-projection',annex,pact,'projection',fact);
 contextUse('root-player-embodiment',annex,pact,'embodiment',fact);
 native('root-player-project',location,'project-spirit',{subject:pact,target:'root-player-projection'});
 native('root-player-embody',location,'embody-spirit',{subject:pact,route:'road-root-annex'});
 native('root-player-authorize-embodiment',annex,'authorize-technique',{subject:pact,target:'root-player-embodiment'});
 native('root-player-transform',annex,'transform-spirit',{subject:pact});
 native('root-player-integrate',annex,'integrate-spirit',{subject:pact});
 for(const [key,kind] of [['renew','propose-renewal'],['accept-renew','accept-renewal'],['reject-renew','reject-renewal'],['seal-renew','seal-renewal'],['withdraw','withdraw-pact'],['settle','settle-pact'],['revoke','revoke-technique']])native('root-annex-'+key,annex,kind,{subject:pact});
 for(const [key,kind] of [['offer','offer-pact'],['accept','accept-pact'],['seal','seal-pact'],['contribute','contribute-resonance'],['withdraw','withdraw-pact'],['settle','settle-pact'],['renew','propose-renewal'],['accept-renew','accept-renewal'],['reject-renew','reject-renewal'],['seal-renew','seal-renewal']])native('mist-player-'+key,annex,kind,{subject:pact2});
 native('mist-perceive',annex,'perceive-spirit',{subject:second});
 native('mist-offer-attunement',annex,'offer-attunement',{subject:'a'});
 native('mist-accept-attunement',annex,'accept-attunement',{subject:second});
 b.targets['mist-read-terms']={location:annex,progress:0,social:{npc:second,kind:'request-knowledge',topic:secondFact,seconds:30}};
 b.targets['mist-read-nature']={location:annex,progress:0,social:{npc:second,kind:'request-knowledge',topic:nature,seconds:30}};
 
 b.targets['mist-inspect-terms']={location:annex,progress:0,context:{actorId:'a',description:'Read the public introduction and proposed Reedmist terms at the annex.',dc:1,cost:0,seconds:6,uses:1,requiresKnowledge:[networkFact],successFacts:[nature,secondFact]}};
 b.targets['mist-player-harmony']={location:annex,progress:0,context:{actorId:'a',description:'Channel the fulfilled reciprocal Reedmist agreement.',dc:8,cost:0,seconds:4,uses:1,requiresKnowledge:[secondFact],successFacts:[]},covenantUse:{law,pact:pact2}};
 for(const [key,kind] of [['join','join-network'],['leave','leave-network'],['form','form-network'],['revoke','revoke-network']])native('root-network-'+key,annex,kind,{subject:network});
 b.targets['root-network-use']={location:annex,progress:0,context:{actorId:'a',description:'Channel the two independently authorized partners in a single harmonic integration.',dc:8,cost:0,seconds:4,uses:1,requiresKnowledge:[networkFact],successFacts:[]},covenantUse:{law,network,mode:'network'}};
 native('root-network-authorize',annex,'authorize-network',{subject:network,target:'root-network-use'});
 for(const [key,kind] of [['resonate','resonate'],['regulate','regulate']])native('root-annex-'+key,annex,kind,{amount:4});
 b.targets['mana-rest-'+annex]={location:annex,progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}};
 // A shorter real rest is useful between independent time-bound pact duties.
 // Same recovery rate and ceiling as the established long rest.
 b.targets['mana-rest-'+annex+'-brief']={location:annex,progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:720,uses:1,manaRecovery:{amount:10,ceiling:100}}};
 // Small native recovery efforts retain the existing per-unit cost.
 for(const kind of ['resonate','regulate'])native('root-annex-'+kind+'-small',annex,kind,{amount:1},2);
 b.targets['mana-rest-'+annex+'-short']={location:annex,progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:360,uses:1,manaRecovery:{amount:5,ceiling:100}}};
 const goal=(id,targetId,priority,repeat=true)=>({id,intent:'cultivate-covenant',targetId,motive:'social',priority,repeat,done:false,...(repeat?{cooldown:8}:{})});
 b.actors[second].agency.routine={interval:8,nextAt:s.time};
 b.actors[second].agency.goals.push(goal('mist-perceive','mist-perceive',100,false),goal('mist-attune-offer','mist-offer-attunement',96),goal('mist-accept','mist-player-accept',95),goal('mist-contribute','mist-player-contribute',94),goal('mist-renew','mist-player-accept-renew',93),goal('mist-join','root-network-join',92),goal('mist-authorize','root-network-authorize',91),goal('mist-resonate','root-annex-resonate',55),goal('mist-regulate','root-annex-regulate',54),goal('mist-resonate-small','root-annex-resonate-small',40),goal('mist-regulate-small','root-annex-regulate-small',39),{id:'mist-rest-short',intent:'rest',targetId:'mana-rest-'+annex+'-short',motive:'survival',priority:9,repeat:true,done:false,cooldown:8},{id:'mist-rest-brief',intent:'rest',targetId:'mana-rest-'+annex+'-brief',motive:'survival',priority:11,repeat:true,done:false,cooldown:8},{id:'mist-rest',intent:'rest',targetId:'mana-rest-'+annex,motive:'survival',priority:10,repeat:true,done:false,cooldown:8});
 return {batch:b,spirit,fact,extraFacts:[annexFact,networkFact],goals:[
  goal('player-communion','root-offer-player-song',100),
  goal('player-renew','root-player-accept-renew',95),
  goal('player-annex-renew','root-annex-accept-renew',95),
  goal('player-project','root-player-project',94),
  goal('player-embody','root-player-embody',93),
  goal('player-embodiment-permission','root-player-authorize-embodiment',92),
  goal('player-transform','root-player-transform',91,false),
  goal('player-network-join','root-network-join',90),
  goal('player-network-permission','root-network-authorize',89),
  goal('player-annex-resonate','root-annex-resonate',60),
  goal('player-annex-regulate','root-annex-regulate',59),
  goal('player-annex-resonate-small','root-annex-resonate-small',40),
  goal('player-annex-regulate-small','root-annex-regulate-small',39),
  {id:'root-rest-annex-short',intent:'rest',targetId:'mana-rest-'+annex+'-short',motive:'survival',priority:9,repeat:true,done:false,cooldown:8},
  {id:'root-rest-home',intent:'rest',targetId:'mana-rest-'+location,motive:'survival',priority:10,repeat:true,done:false,cooldown:8},
  {id:'root-rest-annex-brief',intent:'rest',targetId:'mana-rest-'+annex+'-brief',motive:'survival',priority:11,repeat:true,done:false,cooldown:8},
  {id:'root-rest-annex',intent:'rest',targetId:'mana-rest-'+annex,motive:'survival',priority:10,repeat:true,done:false,cooldown:8},
  {id:'player-pact-accept',intent:'cultivate-covenant',targetId:'root-player-accept',motive:'social',priority:90,repeat:false,done:false},
  {id:'player-pact-contribute',intent:'cultivate-covenant',targetId:'root-player-contribute',motive:'social',priority:89,repeat:false,done:false},
  {id:'player-pact-amend',intent:'cultivate-covenant',targetId:'root-player-accept-amend',motive:'social',priority:88,repeat:false,done:false},
  {id:'player-pact-authorize',intent:'cultivate-covenant',targetId:'root-player-authorize-counter',motive:'social',priority:87,repeat:true,done:false,cooldown:10},
  {id:'player-pact-resonate',intent:'cultivate-covenant',targetId:'root-resonate',motive:'growth',priority:65,repeat:true,done:false,cooldown:10},
  {id:'player-pact-regulate',intent:'cultivate-covenant',targetId:'root-regulate',motive:'growth',priority:64,repeat:true,done:false,cooldown:10}
 ]};
}
export function covenantCurriculum(s){
 const targets={},l=s.covenantLaws[law];
 const add=(id,kind,extra={})=>{if(!Object.hasOwn(s.targets,id))targets[id]={location,progress:0,covenant:{law,kind,seconds:30,dc:8,...extra}};};
 for(const id of Object.keys(l.positions))if(id!=='core')add('root-'+id,'open-position',{subject:id,seconds:4});
 for(const subject of ['reciprocity','harmony','specificity','coordination','projection','embodiment','transformation','network','integration','sovereignty','world-manifestation','realm-manifestation'])add('root-study-'+subject,'study',{subject,effort:6,seconds:6});
 for(const [key,kind] of [['resonate-deep','resonate'],['regulate-deep','regulate']])add('root-'+key,kind,{amount:4,seconds:8});
 const entries=Object.entries(targets),batches=[];for(let i=0;i<entries.length;i+=50)batches.push({targets:Object.fromEntries(entries.slice(i,i+50))});return batches;
}

// Training at the annex preserves the same native positions and study owner,
// not a second curriculum or additional advancement track.
export function covenantAnnexCurriculum(s){
 if(!s.covenant?.a)return [];
 const targets={};
 for(const [id,t] of Object.entries(s.targets))if(id.startsWith('root-')&&t.location===location&&t.covenant?.law===law&&['open-position','study'].includes(t.covenant.kind)){
  targets['annex-'+id]={...structuredClone(t),location:'rootwater-echo-annex',covenant:{...t.covenant,seconds:t.covenant.kind==='study'?6:4}};
 }
 const entries=Object.entries(targets),batches=[];for(let i=0;i<entries.length;i+=50)batches.push({targets:Object.fromEntries(entries.slice(i,i+50))});return batches;
}

// Separate bounded worlds use the shared world-scope registry. No resonance
// field, permission, rank, population transformation or network state is seeded.
export function covenantApexGrounds(s,{entity,link,route}){
 if(!s.covenant?.a)return null;
 const annex='rootwater-echo-annex',isle='rootwater-distant-echo',realm='rootwater-echo-realm',world='rootwater-echo-world',other='rootwater-distant-world',region='rootwater-echo-region',far='rootwater-distant-region',network='rootwater-twin-accord';
 const entities={},facts={},worldScopes={},biospheres={},targets={},goals=[];
 const record=(id,kind,name,summary,links=[])=>{entities[id]=entity(kind,name,summary,links);const f='fact-'+id;facts[f]={entityId:id,text:summary,kind:'fact',discovery:'narrative'};return f;};
 const isleFact=record(isle,'location','Distant Echo Isle','A separately bounded threshold in a second echo world.',[link('entity',annex)]);
 for(const [id,kind,parent,name,locations] of [[realm,'realm',null,'Rootwater Echo Realm'],[world,'world',realm,'Near Echo World'],[other,'world',realm,'Distant Echo World'],[region,'region',world,'Rootwater Echo Region',[annex]],[far,'region',other,'Distant Echo Region',[isle]]]){
  worldScopes[id]={kind,...(parent?{parent}:{}),...(locations?{locations}:{}),fact:record(id,kind,name,'Mapped spiritual scope: '+name,parent?[link('entity',parent)]:[]),resistance:2};
 }
 // Abstract biological capacity remains distinct from spiritual resonance.
 for(const k of [region,far])biospheres[k]={capacity:40,populations:{'species-genesis-silver-reed':10},abstract:true};
 const scopeFacts=Object.keys(worldScopes).map(k=>'fact-'+k);
 targets['root-survey-echo-scopes']={location:annex,progress:0,context:{actorId:'a',description:'Survey the actual near and distant echo world boundaries.',seconds:8,cost:0,dc:1,uses:1,requiresKnowledge:['fact-'+network],successFacts:[...scopeFacts,isleFact]}};
 targets['road-root-distant-echo']={...route(annex,isle,30),travel:{...route(annex,isle,30).travel,knowledge:isleFact}};
 targets['road-root-distant-echo-return']=route(isle,annex,30);
 for(const [key,kind,subject] of [['region','assert-spirit-domain',region],['world','manifest-world-covenant',world],['realm','manifest-realm-covenant',realm]]){
  const target='root-manifest-'+key,permit='root-authorize-'+key;
  targets[target]={location:annex,progress:0,covenant:{law,kind,network,subject,seconds:12,dc:8}};
  targets[permit]={location:annex,progress:0,covenant:{law,kind:'authorize-sovereignty',network,target,seconds:4,dc:1}};
  goals.push({id:'echo-authorize-'+key,intent:'cultivate-covenant',targetId:permit,motive:'social',priority:98,repeat:true,done:false,cooldown:8});
 }
 targets['root-revoke-sovereignty']={location:annex,progress:0,covenant:{law,kind:'revoke-sovereignty',network,seconds:4,dc:1}};
 return {batch:{entities,facts,worldScopes,biospheres,targets},facts:scopeFacts,goals,spirits:[spirit,'mist-echo']};
}
