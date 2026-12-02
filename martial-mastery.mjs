// Applied martial mastery: evidence belongs to the actor and the actual resolved application.
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k)),int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
const grade=(s,a)=>s.actors[a]?.living?.development?.potential?.find(g=>g.disciplines.includes('martial'))?.profile;
const learning={F:1,E:2,D:3,C:5,B:8,A:12,S:20,SS:32};
const limits=[0,10,30,60],names=['Proven','Practised','Refined','Mastered'];
const law=(s,m)=>s.martialLaws?.[m?.law],tech=(s,k)=>s.martialTechniques?.[k],entry=(m,k,a)=>m.appliedMastery?.[k]?.[a];
const stage=n=>n>=60?3:n>=30?2:n>=10?1:0;
const weapon=(s,a,m)=>Object.entries(law(s,m)?.traits??{}).filter(([k,t])=>t.gift?.kind==='weapon-resonance'&&t.architecture?.law==='weapon-memory'&&m.architecture?.[k]===t.architecture.stages.length&&s.actors[a].living.development?.constitutions.some(c=>c.id===k&&c.nativeLaw==='martial-v1'&&c.expression==='expressed')).sort(([a],[b])=>a<b?-1:a>b?1:0)[0];
const compatible=(x,y)=>x&&y&&x.law===y.law&&x.pathways.some(p=>y.pathways.includes(p));
export function validateAppliedMastery(s){for(const [k,t] of Object.entries(s.targets)){if(!own(t,'martialTrial'))continue;const p=t.martialTrial,u=t.martialUse,m=s.martial?.[t.context?.actorId];if(!only(p,['intensity','training'])||!int(p.intensity,1,10)||!u||!m||m.law!==u.law||!law(s,m)?.refinementLaw||!t.context||!int(t.context.uses,0,1)||own(p,'training')&&p.training!==true||(p.training===true?(!only(t,['location','progress','context','martialUse','martialTrial','physical','secret'])||!only(u,['law','technique','application'])||!only(t.context,['actorId','description','dc','cost','seconds','uses','requiresKnowledge','minimumAttribute','successFacts'])||t.context.uses!==1||t.context.successFacts?.length!==0||t.physical!==undefined&&(!only(t.physical,['onFailure'])||!int(t.physical.onFailure?.damage,1,1000))):!int(t.physical?.onFailure?.damage,1,1000))||t.martialFeat)throw Error('invalid martial mastery trial');}
 for(const [a,m] of Object.entries(s.martial??{})){if(!own(m,'appliedMastery'))continue;if(!law(s,m)?.refinementLaw||!rec(m.appliedMastery))throw Error('invalid applied mastery registry');const seen=new Set();for(const [k,apps] of Object.entries(m.appliedMastery)){const t=tech(s,k);if(!t||t.law!==m.law||!m.depth?.techniques[k]?.proven||!rec(apps)||!Object.keys(apps).length)throw Error('invalid applied mastery technique');for(const [application,v] of Object.entries(apps)){if(!t.applications.includes(application)||!only(v,['trials','transfer','practice'])||!rec(v.trials)||!Object.keys(v.trials).length&&!v.practice)throw Error('invalid applied mastery application');for(const [id,n] of Object.entries(v.trials)){const x=s.targets[id];if(seen.has(id)||!int(n,1,32)||!x?.martialTrial||x.martialTrial.training===true||x.context?.actorId!==a||x.context.uses!==0||x.progress!==1||x.martialUse?.technique!==k||x.martialUse.application!==application||x.martialUse.law!==m.law||n>x.martialTrial.intensity*32)throw Error('invalid applied mastery evidence');seen.add(id);}
 if(own(v,'practice')){const p=v.practice;if(!only(p,['points','experience'])||!int(p.points,0,60)||!int(p.experience,0,60)||!p.points&&!p.experience||p.points>0&&!Object.values(s.targets).some(x=>x.martialTrial?.training===true&&x.progress>0&&x.context.actorId===a&&x.martialUse.technique===k&&x.martialUse.application===application))throw Error('invalid martial practice');}
 if(own(v,'transfer')){const r=v.transfer,from=entry(m,r?.from,application),f=tech(s,r?.from);if(!only(r,['from','amount','trait'])||r.from===k||!compatible(t,f)||!f.applications.includes(application)||!m.depth?.techniques[r.from]?.proven||!from||earned(from)<30||!int(r.amount,1,20)||r.amount>law(s,m).traits[r.trait]?.gift?.practice||weapon(s,a,m)?.[0]!==r.trait)throw Error('invalid inherited mastery transfer');}
 }} }}
const earned=v=>Math.min(60,Object.values(v?.trials??{}).reduce((n,x)=>n+x,0)+(v?.practice?.points??0));
export function masteryPoints(v){return Math.min(60,earned(v)+(v?.transfer?.amount??0));}
export function appliedTechniqueBenefit(s,a,u){const m=s.martial?.[a],v=entry(m,u.technique,u.application);if(!law(s,m)?.refinementLaw||!v)return {modifier:0,discount:0};const n=stage(masteryPoints(v));return {modifier:[0,2,4,8][n],discount:[0,10,20,30][n],stage:n};}
export function prepareMasteryTrial(s,q,t,g,inheritedLearning=0){if(!t.martialTrial)return null;const u=t.martialUse,m=s.martial?.[q.actorId],v=entry(m??{},u?.technique,u?.application);if(q.intent!=='attempt'||t.context?.actorId!==q.actorId||t.context.uses!==1||!law(s,m)?.refinementLaw||m.law!==u?.law||!m.depth?.techniques[u.technique]?.proven||own(v?.trials,q.targetId)||masteryPoints(v)>=60)return {reason:'technique-capability'};
 const aptitude=(learning[g??grade(s,q.actorId)]??1)+inheritedLearning, intensity=t.martialTrial.intensity;
 const points=Math.min(32,60-masteryPoints(v),intensity*aptitude);
 return {technique:u.technique,application:u.application,points,...(t.martialTrial.training===true?{training:true,intensity,aptitude}: {})};}
export function applyMasteryTrial(s,q,p,success,resolution={}){
 if(!p||s.actors[q.actorId].living.health.hp<=0||s.lifecycles?.[q.actorId]?.death)return null;
 const near=!success&&!resolution.interrupted&&Number.isSafeInteger(resolution.total)&&Number.isSafeInteger(resolution.dc)&&resolution.dc-resolution.total>=1&&resolution.dc-resolution.total<=5;
 if(!success&&!near)return null;
 const m=s.martial[q.actorId],all=m.appliedMastery??={},apps=all[p.technique]??={},v=apps[p.application]??={trials:{}};
 const before=masteryPoints(v),old=v.practice?.experience??0;
 if(p.training||!success){
  // Intensity sets the demonstrated ceiling; familiarity can still bank
  // learning. Paid practice is technique/application-specific, not cultivation.
  const intensity=p.intensity??s.targets[q.targetId].martialTrial.intensity;
  const rate=Math.max(1,Math.min(8,Math.floor(p.training?p.aptitude*intensity/4:p.points/3)));
  const credit=success?rate:Math.max(1,Math.floor(rate/3));
  const cost=stage(before)+1;
  const gain=success?Math.max(0,Math.min(6,Math.floor((old+credit)/cost),intensity*6-before,60-before)):0;
  const experience=before+gain>=60?0:Math.min(60,old+credit-gain*cost);
  const points=(v.practice?.points??0)+gain;
  if(points||experience)v.practice={points,experience};
  if(!gain&&experience===old)return null;
  return {technique:p.technique,application:p.application,points:masteryPoints(v),stage:names[stage(masteryPoints(v))],practice:{gain,experience,...(!success?{learnedFromFailure:true}:{})}};
 }
 if(own(v.trials,q.targetId))throw Error('duplicate martial trial');
 // A demanding successful trial can turn previously banked learning into
 // demonstrated refinement, without exceeding the original trial ceiling.
 const bonus=Math.min(old,32-p.points,60-before-p.points);
 v.trials[q.targetId]=p.points+bonus;
 if(v.practice){v.practice.experience=masteryPoints(v)>=60?0:old-bonus;if(!v.practice.points&&!v.practice.experience)delete v.practice;}
 return {technique:p.technique,application:p.application,points:masteryPoints(v),stage:names[stage(masteryPoints(v))]};
}
export function validateMemoryTarget(s,p){const t=tech(s,p.subject),f=tech(s,p.from);if(!only(p,['law','kind','seconds','cost','dc','vitalCost','subject','from','application'])||!law(s,{law:p.law})?.refinementLaw||!t||t.law!==p.law||p.from===p.subject||!compatible(t,f)||!t.applications.includes(p.application)||!f.applications.includes(p.application)||!int(p.vitalCost,1,1000000))throw Error('invalid weapon memory target');}
export function prepareMemoryTransfer(s,a,m,p){const w=weapon(s,a,m),v=entry(m,p.subject,p.application),from=entry(m,p.from,p.application);if(!w||!m.depth?.techniques[p.subject]?.proven||!m.depth?.techniques[p.from]?.proven||!v||!earned(v)||v.transfer||earned(from)<30||masteryPoints(v)>=60||p.vitalCost!==w[1].gift.cost)return {reason:'martial-capability'};return {from:p.from,amount:Math.min(20,w[1].gift.practice,60-masteryPoints(v)),trait:w[0]};}
export function applyMemoryTransfer(m,p,v){entry(m,p.subject,p.application).transfer=v;return {technique:p.subject,application:p.application,from:v.from,points:masteryPoints(entry(m,p.subject,p.application)),trait:v.trait};}
export function appliedMasteryView(m){return Object.entries(m.appliedMastery??{}).flatMap(([technique,apps])=>Object.entries(apps).map(([application,v])=>({technique,application,points:masteryPoints(v),earned:earned(v),stage:names[stage(masteryPoints(v))],next:limits[stage(masteryPoints(v))+1]??null,...(v.transfer?{inherited:v.transfer.amount}:{}),...(v.practice?{training:{...v.practice}}:{})})));}
