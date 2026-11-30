// Exams reuse the profession action, actor mastery and lifecycle. A mark
// measures demonstrated pre-exam mastery, not native combat strength.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(o,keys)=>rec(o)&&Object.keys(o).every(k=>keys.includes(k));
const int=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const year=31536000n;
function age(s,a,time=s.time){const l=s.lifecycles?.[a];return l? (BigInt(l.ageSeconds)+BigInt(Math.min(time,l.death?.time??time)-l.registeredAt))/year:null;}
const key=(p,a)=>JSON.stringify([p.edition,a]);
export function validateAssessmentTarget(s,t){
 const p=t.profession,x=p.assessment;
 if(x===undefined)return;
 const org=s.organisations?.[p.employer],d=s.economy.professions[p.profession];
 if(!only(x,['edition','fact','skill','maximumAge','opensAt','closesAt'])||typeof x.edition!=='string'||!x.edition.length||!own(s.world?.facts,x.fact)||s.world.facts[x.fact].kind!=='fact'||!d.skills.includes(x.skill)||!p.requiresSkills.includes(x.skill)||!int(x.maximumAge,1,100)||!int(x.opensAt,0,Number.MAX_SAFE_INTEGER)||!int(x.closesAt,x.opensAt+1,Number.MAX_SAFE_INTEGER)||p.kind!=='qualify'||p.dc<1||p.development||p.wage!==0||!org||t.affiliation?.id!==p.employer||t.location!==p.employer||s.world.entities[p.employer]?.kind!=='academy')throw Error('invalid academy assessment');
}
export function prepareAssessment(s,a,t){
 const p=t.profession,x=p.assessment;if(!x)return null;
 const yrs=age(s,a),end=s.time+p.seconds;
 if(yrs===null||yrs>BigInt(x.maximumAge)||age(s,a,end)>BigInt(x.maximumAge)||s.time<x.opensAt||end>x.closesAt||s.lifecycles[a].death||!s.actors[a].knowledge.includes(x.fact))return {reason:'assessment-ineligible'};
 if(own(s.academicAssessments,key(x,a)))return {reason:'assessment-completed'};
 return {edition:x.edition,fact:x.fact,academy:p.employer,mastery:s.actors[a].career?.[p.profession]?.mastery?.[x.skill]??10};
}
export function applyAssessment(s,q,plan,success){
 if(!plan)return null;
 const entry={...plan,actor:q.actorId,target:q.targetId,revision:s.revision,time:s.time,success,score:success?plan.mastery:0};
 (s.academicAssessments??={})[key(plan,q.actorId)]=entry;
 return {...entry};
}
export function validateAcademicAssessments(s){
 if(s.academicAssessments===undefined)return;
 if(!rec(s.academicAssessments))throw Error('invalid academic assessments');
 for(const [k,v] of Object.entries(s.academicAssessments)){
  const p=s.targets[v?.target]?.profession,x=p?.assessment,yrs=s.actors[v?.actor]&&age(s,v.actor,v.time);
  if(!only(v,['edition','fact','academy','mastery','actor','target','revision','time','success','score'])||!x||v.edition!==x.edition||v.fact!==x.fact||v.academy!==p.employer||k!==key(v,v.actor)||yrs===null||yrs===undefined||yrs>BigInt(x.maximumAge)||!int(v.mastery,10,100)||!int(v.revision,1,s.revision)||!int(v.time,x.opensAt,x.closesAt)||v.time>s.time||typeof v.success!=='boolean'||v.score!==(v.success?v.mastery:0)||!s.actors[v.actor].knowledge.includes(x.fact))throw Error('invalid academic assessment record');
 }
}
export function assessmentView(s,a){
 const actor=s.actors[a],records=Object.values(s.academicAssessments??{}),mine=records.filter(v=>v.actor===a).map(v=>({...v}));
 // Reading the local bulletin is distinct from knowing the historical register.
 const local=Object.values(s.targets).filter(t=>t.location===actor.location&&t.profession?.assessment&&actor.knowledge.includes(t.profession.assessment.fact));
 const editions=[...new Set(local.map(t=>t.profession.assessment.edition))];
 const boards=editions.map(edition=>{
  const entries=records.filter(v=>v.edition===edition&&v.success).sort((a,b)=>b.score-a.score||a.revision-b.revision).map((v,i)=>({rank:i+1,actor:v.actor,name:s.actors[v.actor].living.name,academy:v.academy,score:v.score,revision:v.revision}));
  return {edition,basis:'Successful assessed research mastery; ties ordered by examination completion.',entries};
 });
 return {...(mine.length?{academicAssessments:mine}:{}),...(boards.length?{academicBoards:boards}:{})};
}
