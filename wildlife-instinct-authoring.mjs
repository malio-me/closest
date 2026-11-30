// Shared authoring of the existing survival actions; species values are
// explicit and no new resolver or stat owner is introduced.
export function installWildlifeInstinct(b,actor,prefix,range,refuge,route,options){
 const a=b.actors[actor],{restHp,restSeconds,travelSeconds,feedDescription,...policy}=options;
 const p={range,refuge,retreat:prefix+'-retreat',return:prefix+'-return-range',feed:prefix+'-feed',rest:prefix+'-rest',...policy};
 a.wildlife.instinct=p;
 const tag=kind=>({actor,kind});
 b.targets[p.retreat]={...route(range,refuge,travelSeconds),wildlifeInstinct:tag('retreat')};
 b.targets[p.return]={...route(refuge,range,travelSeconds),wildlifeInstinct:tag('return')};
 b.targets[p.feed]={location:refuge,progress:0,wildlifeInstinct:tag('feed'),context:{actorId:actor,description:feedDescription,dc:1,cost:p.feedCost,seconds:p.feedSeconds,uses:1,requiresKnowledge:[],successFacts:[]}};
 b.targets[p.rest]={location:refuge,progress:0,wildlifeInstinct:tag('rest'),healthCare:{kind:'rest',hp:restHp,cost:0,seconds:restSeconds,uses:1000}};
 for(const [kind,intent,priority] of [['retreat','move',100],['rest','rest',99],['feed','attempt',98],['return','move',85]])a.agency.goals.push({id:'instinct-'+kind,intent,targetId:p[kind],motive:'survival',priority,repeat:true,done:false});
}
