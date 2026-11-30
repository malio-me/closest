// Each founding region has two competing, initially unissued offers for
// one established commoner. The house and faculty must act independently.
export function regionalSponsorships(r){
 const academy=r.id+'-academy',student=r.id+'-student-1',house=r.houses[0][0],b={targets:{},academySponsorships:{}};
 for(const [slug,sponsor,issuer,initial,award,minimumStanding,milestoneGain,purpose] of [
  ['house','house-'+house,house+'-head',12,18,2,5,'House-funded development grant; the second payment rewards further academy contributions.'],
  ['independent',academy,r.id+'-professor',7,10,1,3,'Independent academy scholarship; second payment rewards further academy contributions.']
 ]){
  const id=r.id+'-grant-'+slug,actions={};
  for(const kind of ['issue','accept','decline','retract','claim','withdraw']){
   const target=id+'-'+kind;actions[kind]=target;
   b.targets[target]={location:academy,progress:0,context:{actorId:['issue','retract'].includes(kind)?issuer:student,description:kind+' '+purpose,dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:[]}};
  }
  b.academySponsorships[id]={sponsor,issuer,student,academy,initial,award,minimumStanding,milestoneGain,opensAt:3600,offerUntil:30*86400,endsAt:90*86400,purpose,actions};
 }
 return b;
}
