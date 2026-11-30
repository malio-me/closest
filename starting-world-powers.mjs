// Regional institutions beyond the academy system. Opening personnel, assets
// and charters are authored world history, not mechanically earned native power.
export const regionalPowers=[
 ['bridgewardens','valedorn','military-order','Order of the River Standard','Captain Elric Dane','Mara Wren','field-service','patrol','Captain','Warden','Maintain river crossings and escort authorised travellers.','Inspect six crossing approaches and report hazards.','house-aurevane',[72,86,79,56,48]],
 ['graincompact','valedorn','merchant-house','Highmere Granary Compact','Matron Jessa Vane','Corin Flint','commerce','accounting','Factor','Clerk','Represent independent granaries in the contested bridge charter.','Complete six verified grain and toll inventories.','house-thornefield',[84,78,61,46,82]],
 ['towerconclave','asteria','research-society','Luminspire Survey Conclave','Archivist Soren Pell','Lysa Finch','surveying','survey','Convener','Surveyor','Investigate ancient infrastructure without claiming unverified discoveries.','Catalogue six local observational records.','guild-mages',[88,93,74,43,49]],
 ['glassleague','asteria','craft-association','Emberglass Free Artisans','Master Dena Korr','Rian Holt','workshop-service','inspection','Master examiner','Inspector','Represent independent workshops in standards and licensing disputes.','Complete six workmanship inspection records.','house-ardent',[74,91,67,62,55]],
 ['winterwatch','dravaryn','military-order','Winterwatch Company','Commander Ylva Rook','Bren Sedge','field-service','patrol','Commander','Scout','Serve northern supply convoys through publicly contracted patrols.','Complete six convoy approach inspections.','house-dravenhart',[77,88,91,53,31]],
 ['passkeepers','dravaryn','relief-order','Stonepine Relief Fellowship','Warden Hessa Vale','Torin Reed','civil-service','relief','Warden','Relief worker','Organise winter medicine and shelter access independent of martial command.','Complete six public relief inventory checks.','house-kestrel',[53,87,77,95,67]],
 ['tidecompact','lythria','merchant-house','Tidehaven Independent Carriers','Factor Elian Shore','Nessa Gale','commerce','accounting','Factor','Broker','Represent independent carriers in maritime insurance negotiations.','Complete six verified cargo-account reviews.','house-solmere',[91,78,62,51,86]],
 ['chartkeepers','lythria','research-society','Society of the Three Charts','Cartographer Orel Fen','Dara Crest','surveying','survey','Chief chartkeeper','Cartographer','Preserve navigational records and examine dangerous route reports.','Catalogue six verified harbour observations.','guild-merchants',[73,94,84,65,54]],
 ['grovekeepers','elaris','stewardship-order','Silvergrove Covenant Stewards','Elder Sael Rowan','Eira Fern','civil-service','relief','Steward','Custodian','Maintain sanctuary access and coordinate lawful woodland stewardship; membership is not a spirit pact.','Complete six sanctuary access and supply reviews.','house-moonveil',[62,89,75,94,58]],
 ['herbalcompact','elaris','craft-association','Ferncross Independent Herbalists','Master Talia Moss','Nilan Birch','workshop-service','inspection','Master examiner','Herbal inspector','Support licensed herbalists and inspect ordinary supplies without inventing medicinal effects.','Complete six ingredient provenance inspections.','guild-alchemists',[75,87,69,83,71]]
];
export const regionalCareers={
 'field-service':['patrol','Field recruit','Field specialist'],
 commerce:['accounting','Commercial apprentice','Chartered factor'],
 surveying:['survey','Survey apprentice','Survey specialist'],
 'workshop-service':['inspection','Workshop apprentice','Registered examiner'],
 'civil-service':['relief','Service apprentice','Relief coordinator']
};
export function regionalPowerProfessions(prof){
 return Object.fromEntries(Object.entries(regionalCareers).map(([id,[skill,first,next]])=>{
  const qualification=id+'-competency';
  const d=prof([skill],first,next);d.qualifications=[qualification];d.levels[1].recognition.qualifications=[qualification];return [id,d];
 }));
}
export function buildRegionalPower(spec,h){
 const [slug,region,kind,name,chiefName,workerName,profession,skill,title,memberTitle,summary,objective,partner,traits]=spec;
 const {batch,entity,link,fact,person,career,institution,leaderRoles,work,relation}=h,b=batch(),id='power-'+slug,location=region+'-capital',chief=id+'-leader',worker=id+'-worker',info='fact-'+id,qualification=profession+'-competency';
 b.entities[id]=entity(kind,name,summary,[link('entity',region),link('entity',location),link('entity',partner),link('actor',chief),link('actor',worker)]);
 b.facts[info]=fact(id,summary+' Charter objective: '+objective+' Members can undertake supervised training and a competency examination; qualified members receive wages for completed assignments.');
 person(b,{id:chief,name:chiefName,location,age:43,story:chiefName+' directs '+name+'. '+summary,traits,job:career(profession,[skill],22,24),org:id,goal:id+'-administration',share:[info]});
 person(b,{id:worker,name:workerName,location,age:24,story:workerName+' is a member of '+name+' seeking independent professional recognition.',traits:[82,85,63,68,61],job:career(profession,[skill],4,2),org:id,share:[info]});
 relation(b,chief,worker,42,58);
 b.accounts.push(id);b.stocks[id]={};
 b.organisations[id]=institution(leaderRoles(title,memberTitle),[[chief,'leader'],[worker,'member']]);b.organisations[id].open=true;
 b.organisations[id].objectives.charter={description:objective,required:6,progress:0};
 work(b,id+'-administration',location,id,profession,skill,['leader']);
 const base={location,progress:0},membership={id,roles:['member','leader'],standing:1},action={profession,minimumCP:0,cost:1,seconds:1800,dc:1,cp:1,uses:120,requiresSkills:[],requiresQualifications:[],wage:0,fee:0,employer:id,reputation:0};
 b.targets[id+'-training']={...base,profession:{...action,kind:'apprentice',skill,development:{skills:[skill],challenge:40}},affiliation:membership};
 b.targets[id+'-exam']={...base,profession:{...action,kind:'qualify',cp:0,requiresSkills:[skill],minimumMastery:{[skill]:20},qualification,reputation:2},affiliation:membership};
 b.targets[id+'-assignment']={...base,profession:{...action,kind:'work',seconds:3600,dc:8,uses:30,requiresSkills:[skill],requiresQualifications:[qualification],minimumMastery:{[skill]:20},wage:3,reputation:1,development:{skills:[skill],challenge:55}},affiliation:{...membership,objective:'charter',progress:1,standing:2}};
 b.targets['join-'+id]={...base,organisation:{id,kind:'join',seconds:300,cost:0,uses:100}};
 b.targets['leave-'+id]={...base,organisation:{id,kind:'leave',seconds:300,cost:0,uses:100}};
 b.targets['read-'+id]={...base,social:{npc:chief,kind:'request-knowledge',topic:info,seconds:300}};
 b.targets['notice-'+id]={...base,context:{publicNotice:true,description:'Read the public charter of '+name,dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:[info]}};
 const goal=(key,intent,priority,repeat)=>({id:key,intent,targetId:id+'-'+key,motive:'growth',priority,repeat,done:false,requiresKnowledge:info,...(repeat?{cooldown:3600}:{})});
 // Assignment is preferred, followed by the examination; training remains
 // available when the next requirement is not yet met. All outcomes use resolve.
 b.actors[worker].agency.goals.push(goal('assignment','work',99,true),goal('exam','qualify',90,false),goal('training','apprentice',75,true));
 return b;
}
