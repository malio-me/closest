export const ARENA_FACT='fact-concord-742-arena';
export function addFoundationArena(b,id,academy,students,professor){
 const match=id+'-opening-bout',participants=students.slice(0,2),actions={};
 for(const [i,a] of participants.entries()){
  const p=b.actors[a];p.knowledge.push(ARENA_FACT);
  actions[a]={accept:match+'-accept-'+(i+1),strike:match+'-strike-'+(i+1),withdraw:match+'-withdraw-'+(i+1)};
  for(const [kind,target] of Object.entries(actions[a])){
   const context={actorId:a,description:kind==='strike'?'Controlled unarmed scoring exchange':kind==='accept'?'Voluntarily enter the supervised bout':'Withdraw from the bout',dc:1,cost:kind==='strike'?1:0,seconds:kind==='strike'?3:60,uses:1,requiresKnowledge:[ARENA_FACT],successFacts:[]};
   b.targets[target]={location:academy,progress:0,context,...(kind==='strike'?{combat:{kind:'strike',opponent:participants[1-i],damage:5,damageKind:'kinetic',fatal:false}}:{})};
  }
  for(const [kind,priority] of [['accept',80],['strike',79]])p.agency.goals.push({id:'arena-'+kind,intent:'attempt',targetId:actions[a][kind],motive:'growth',priority,repeat:false,done:false});
 }
 b.arenaMatches={[match]:{academy,season:'concord-742-opening',fact:ARENA_FACT,supervisor:professor,participants,actions,opensAt:3600,closesAt:60*86400,maximumDamage:10}};
}
