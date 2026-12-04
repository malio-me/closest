import {middlePositions} from './godhood-middle.mjs';
// Fresh-world prelude only. Historical family identities are actual separate
// actors, with native demonstration, death and ascension resolved by the engine.
export const ancestralLegacies={
 thornefield:{name:'Oswin Thornefield',title:'Oswin of the Crossing',age:84,aspect:'River crossings and family stewardship',custodian:'custodian-hearth',profile:'A'},
 dravenhart:{name:'Rurik Dravenhart',title:'Rurik of the Winter March',age:89,aspect:'Winter provision and endurance',custodian:'custodian-stars',profile:'B'}
};
const proof={law:'guided-practice-v1',discipline:'soul',capability:'legacy-continuity'};
const realm='divine-heavens',law='foundation-godhood',mystic='foundation-mysticism';
export function addAncestralPrelude(b,slug,house,place,leader,h,z=ancestralLegacies[slug]){
 if(!z)return;
 const {person,link}=h,a=slug+'-ancestor',g=slug+'-patron',charter='fact-'+house;
 const bio=person(b,{id:a,name:z.name,location:place,age:z.age,race:z.race==='human'?undefined:z.race,subtype:z.subtype,story:z.name+' is the elder generation of '+house+' whose final lifetime has reached its recorded closing chapter.',traits:[75,90,65,85,40],share:[charter]});
 b.actors[a].attribute=50;b.actors[a].proficiency=3;b.actors[a].agency.routine={interval:1,nextAt:0};
 b.kinship[a]={houses:[house],parents:[],birthOrder:1,legitimacy:'recognised',fact:bio};
 b.kinship[leader].parents=[a];
 b.entities[house].links.push(link('actor',a));
 const at=(id,extra)=>b.targets[slug+'-prelude-'+id]={location:place,progress:0,...extra};
 at('proof',{nativeChallenge:{kind:'demonstrate',...proof,minimumCP:0,cost:1,seconds:1,dc:1}});
 at('death',{physical:{onSuccess:{damage:100,damageKind:'environment',fatal:true},onFailure:{damage:100,damageKind:'environment',fatal:true}}});
 at('ascend',{ascension:{mortal:a,divineId:g,mode:'postmortem',name:z.title,realm,maxHp:100,seconds:1,cost:0,proof,legacy:{organisation:house,location:place,fact:charter,family:house,refinement:true}}});
 for(const [id,intent,priority] of [['ascend','ascend',100],['proof','demonstrate',99],['death','practice',98]])b.actors[a].agency.goals.push({id,intent,targetId:slug+'-prelude-'+id,motive:'growth',priority,repeat:false,done:false});
}
export function legacyBatch(slug,s,h,z=ancestralLegacies[slug]){
 const {batch,entity,fact,link}=h,b=batch(),g=slug+'-patron',house='house-'+slug,location=s.actors[slug+'-head'].location,source=slug+'-legacy-source',sourceFact='fact-'+source,domain=slug+'-legacy-domain',domainFact='fact-'+domain,site=slug+'-ancestor-sanctuary',siteFact='fact-'+site,material=slug+'-sanctuary-stone',hall=slug+'-legacy-hall',head=slug+'-head',heir=slug+'-heir',charter='fact-'+house;
 b.entities[source]=entity('divine-source',z.title+' essence well','Finite native divine essence.',[link('entity',realm)]);
 b.entities[domain]=entity('divine-domain',z.aspect,'An unclaimed legacy domain.',[link('entity',realm)]);
 b.entities[site]=entity('sacred-site',z.title+' sanctuary','A proposed ancestral sanctuary requiring actual investment.',[link('entity',house)]);
 b.facts[sourceFact]=fact(source,'A finite source available to the ascended patron.');
 b.facts[domainFact]=fact(domain,'Domain authority requires independent acknowledgment and native demonstration.');
 b.facts[siteFact]=fact(site,'A family sanctuary may be funded and constructed from actual materials.');
 b.items={[material]:{name:'Prepared sanctuary stone',kind:'material'}};
 b.divineFirmamentEnroll={[g]:{law,talent:{group:'divine',disciplines:['godhood'],profile:z.profile},focus:'legacy'}};
 b.divineEssenceSources={[source]:{law,location:realm,fact:sourceFact,capacity:1000000}};
 b.divineDomains={[domain]:{law,location:realm,fact:domainFact,concept:slug,custodian:z.custodian}};
 b.mysticismSites={[site]:{law:mystic,patron:g,location,fact:siteFact}};
 b.patronageShrines={[site]:{patron:g,materials:{[material]:4},labour:60}};
 b.patronageInvestments={[hall]:{patron:g,site,kind:'legacy-hall',materials:{[material]:6},labour:120}};
 const pat=(id,kind,loc,extra={},seconds=30)=>b.targets[slug+'-legacy-'+id]={location:loc,progress:0,patronage:{kind,patron:g,seconds,...extra}};
 pat('offer','offer-patronage',realm);pat('recognise','recognise-patronage',location);pat('faith','profess-faith',location);pat('fund','fund-shrine',realm,{site});pat('build','build-shrine',location,{site},60);pat('fund-hall','fund-investment',realm,{investment:hall});pat('build-hall','build-investment',location,{investment:hall},120);
 const divine=(id,kind,extra={})=>b.targets[slug+'-legacy-'+id]={location:realm,progress:0,godhood:{law,kind,seconds:30,dc:1,...extra}};
 divine('draw','draw-essence',{subject:source,amount:100000});divine('assess','assess');divine('anchor','anchor-existence',{subject:domain});divine('ignite','ignite-spark');divine('stabilise','stabilize-circulation');divine('petition','petition-domain',{subject:domain});divine('acknowledge','acknowledge-domain',{subject:domain,claimant:g});
 // Ranks V–VII use the existing native anatomy and proof law, making
 // the legacy hall's actual rank-V investment requirement reachable.
 const positions=['axis-identity','axis-essence','channel-1','channel-2','node-1','node-2','essence-1','axis-domain','facet-1','channel-3','node-3','axis-anchoring','channel-4','node-4','interface-1','anchor-1',...Object.keys(middlePositions).filter(k=>middlePositions[k][0]<=6)];
 for(const subject of positions)divine('open-'+subject,'open-position',{subject});
 b.targets[slug+'-legacy-prove-domain']={location:realm,progress:0,context:{actorId:g,description:'Demonstrate a bounded native ancestral domain capability.',dc:1,cost:0,seconds:30,uses:1,requiresKnowledge:[domainFact],successFacts:[]},godhoodUse:{law,domain,mode:'domain'}};
 divine('reservoir','form-reservoir',{subject:domain});
 divine('deposit','deposit-domain',{subject:domain,amount:20000});
 divine('withdraw','withdraw-domain',{subject:domain,amount:20000});
 divine('manifest','manifest-authority',{subject:domain});
 b.targets[slug+'-legacy-prove-authority']={location:realm,progress:0,context:{actorId:g,description:'Demonstrate actual authority in the earned ancestral jurisdiction.',dc:1,cost:0,seconds:30,uses:1,requiresKnowledge:[domainFact],successFacts:[]},godhoodUse:{law,domain,mode:'authority'}};
 const feat=slug+'-legacy-service';
 b.targets[feat]={location,progress:0,context:{actorId:heir,description:'Demonstrate a new family stewardship achievement.',dc:1,cost:2,seconds:3600,uses:1,requiresKnowledge:[charter],successFacts:[]}};
 b.patronageAchievements={[feat]:{actor:heir,shares:{[g]:500}}};
 // These are authored initial knowledge records for actual independent actors;
 // no private memories or arbitrary powers are copied from the deceased.
 return {b,knowledge:{[g]:[sourceFact,domainFact,siteFact,'fact-essence-heavens-deep'],[z.custodian]:[domainFact],[head]:[siteFact],[heir]:[siteFact]},material,house,goals:{
 [g]:[['offer','patronage',100],['fund','patronage',99],['fund-hall','patronage',98],['prove-domain','attempt',97],['anchor','cultivate-godhood',97],['petition','cultivate-godhood',96,true],['ignite','cultivate-godhood',95],['stabilise','cultivate-godhood',94],['reservoir','cultivate-godhood',93],['deposit','cultivate-godhood',93],['withdraw','cultivate-godhood',93],['prove-authority','attempt',93],['manifest','cultivate-godhood',93],...positions.map((p,i)=>['open-'+p,'cultivate-godhood',90-i]),['draw','cultivate-godhood',50,true],['assess','cultivate-godhood',49],['deep-draw','cultivate-godhood',40,true,'draw-essence-heavens-deep']],
 [z.custodian]:[['acknowledge','cultivate-godhood',101,true]],[head]:[['recognise','patronage',100],['build','patronage',99],['build-hall','patronage',98]],[heir]:[['faith','patronage',100],['service','attempt',99]]
 }};
}
