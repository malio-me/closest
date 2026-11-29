// Fictional commercial restrictions, enforced only by independently resolved cases.
export function justiceBatch(h){
 const {batch,entity,link,fact,person,career,institution,leaderRoles}=h,b=batch(),loc='lythria-capital',court='lythria-customs',officer='customs-inspector',judge='customs-magistrate',syndicate='power-quietledger',worker=syndicate+'-worker',law='lythria-sealed-cargo',info='fact-'+law,lead='fact-lythria-cargo-audit',contact='fact-'+syndicate,item='sealed-cargo-token',offense='quietledger-cargo-sale';
 b.entities[court]=entity('customs-office','Tidehaven Customs Court','Independent cargo inspector and magistrate enforce sealed cargo restrictions.',[link('entity',loc),link('entity','lythria')]);
 b.facts[info]=fact(court,'Unlicensed sealed cargo sales and purchases in Tidehaven are prohibited. An independently investigated and adjudicated transaction carries a six-coin fine. The offender may petition the Crown once for statutory mitigation to three coins; the original offense remains on record. An authorised inspector may collect the outstanding fine after three days, only from a present offender with sufficient coins above a protected three-coin reserve or their larger livelihood reserve. A pending petition suspends collection; a new ruling starts a fresh grace period.');
 b.facts[lead]=fact(court,'The Quietledger sealed cargo register is subject to a local customs audit. The register does not establish that a prohibited sale has taken place.');
 b.items={[item]:{name:'Sealed cargo token',kind:'material'}};
 b.accounts.push(court);b.stocks[court]={};b.stocks[worker]={[item]:1};
 // Worker already exists; stock grant is handled at fresh world setup, not registration.
 delete b.stocks[worker];
 person(b,{id:officer,name:'Inspector Tessa Rill',location:loc,age:34,story:'Tessa investigates disputed cargo records for the Customs Court.',traits:[65,92,78,65,52],job:career('archive-service',['interpretation'],12,15),org:court,share:[info,lead]});
 person(b,{id:judge,name:'Magistrate Oren Vell',location:loc,age:47,story:'Oren adjudicates documented cargo violations independently of the investigating officer.',traits:[71,89,82,68,41],job:career('governance',['administration'],18,25),org:court,share:[info]});
 b.organisations[court]=institution({...leaderRoles('Magistrate','Court clerk'),inspector:{title:'Inspector',rank:1,permissions:['command']}},[[judge,'leader'],[officer,'inspector']]);
 b.justiceLaws={[law]:{jurisdiction:court,location:loc,fact:info,fine:6,review:{jurisdiction:'lythria',fine:3},enforcement:{graceSeconds:3*86400,reserveCoins:3}}};
 b.targets[offense]={location:loc,progress:0,goods:{kind:'sell',cost:0,seconds:300,dc:0,uses:1,item,quantity:1,vendor:syndicate,price:8,requiresKnowledge:[contact]}};
 // The same local law can apply to another actual transaction; merely
 // knowing the contact or audit lead never creates a criminal case.
 b.targets['quietledger-cargo-purchase']={location:loc,progress:0,goods:{kind:'buy',cost:0,seconds:300,dc:0,uses:1,item,quantity:1,vendor:syndicate,price:10,requiresKnowledge:[contact]}};
 b.justiceActions={[offense]:{law,kind:'offense',lead},'quietledger-cargo-purchase':{law,kind:'offense',lead}};
 const procedure=(id,kind,description,seconds)=>{b.targets[id]={location:loc,progress:0,context:{sharedJustice:true,description,seconds,dc:1,cost:0,uses:1,requiresKnowledge:[info],successFacts:[]}};b.justiceActions[id]={law,kind};};
 procedure('customs-investigate','investigate','Examine the cargo receipt and establish the actual seller.',900);
 procedure('customs-adjudicate','adjudicate','Review the independent investigation and assess the statutory fine.',900);
 procedure('customs-pay','pay','Settle an assessed cargo fine.',60);
 procedure('customs-collect-fine','collect-fine','Collect an overdue assessed fine from available unprotected coins.',300);
 procedure('customs-petition-relief','petition-relief','Petition the Crown for statutory fine mitigation.',120);
 procedure('customs-grant-relief','grant-relief','Independently review and grant statutory mitigation.',900);
 procedure('customs-deny-relief','deny-relief','Independently review and deny statutory mitigation.',900);
 b.targets['read-customs-law']={location:loc,progress:0,social:{npc:officer,kind:'request-knowledge',topic:info,seconds:60}};
 return {b,worker,info,item,goals:[{id:'illicit-cargo-sale',intent:'sell',targetId:offense,motive:'growth',priority:100,repeat:false,done:false}]};
}
