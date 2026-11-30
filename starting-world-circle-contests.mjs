export const CIRCLE_CONTEST_FACT='fact-concord-742-circle-contest';
export function regionalCircleContest(r){
 const academy=r.id+'-academy',entries={},targets={};
 for(const kind of ['patron','free']){
  const circle=r.id+'-circle-'+kind,delegate=circle+'-leader',claim=circle+'-award';
  entries[circle]={objective:'project',delegate,claim};
  targets[claim]={location:academy,progress:0,context:{actorId:delegate,description:'Receive the academy project competition award into the circle treasury',dc:1,cost:0,seconds:300,uses:1,requiresKnowledge:[CIRCLE_CONTEST_FACT],successFacts:[]}};
 }
 return {targets,circleContests:{[r.id+'-circle-race']:{academy,season:'concord-742-opening',fact:CIRCLE_CONTEST_FACT,opensAt:3600,closesAt:60*86400,prize:25,entries}}};
}
