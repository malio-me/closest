// MC-01 capability refinement: correlated aptitude, real pathway dependencies, and demonstrated physical practice.
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k)),int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
const tissues=['flesh','tendon','bone','marrow','organ'];
// [linked openings per attempt, capacity percent, opening-cost percent, applied-feat learning]
export const martialRefinementProfiles=Object.freeze(Object.fromEntries(Object.entries({F:[1,100,100,1],E:[2,110,95,2],D:[3,125,90,3],C:[4,145,85,5],B:[6,170,80,8],A:[8,200,70,12],S:[12,250,60,20],SS:[16,300,50,32]}).map(([k,v])=>[k,Object.freeze(v)])));
export function withMartialRefinement(l){if(!l.mc01||own(l,'refinementLaw'))throw Error('MC-01 refinement requires a fresh law');return {...structuredClone(l),refinementLaw:{version:1}};}
export function validateMartialRefinementLaw(l){if(own(l,'refinementLaw')&&(!l.mc01||!only(l.refinementLaw,['version'])||l.refinementLaw.version!==1))throw Error('invalid martial refinement law');}
const baseGrade=(s,a)=>s.actors[a]?.living?.development?.potential?.find(p=>p.disciplines.includes('martial'))?.profile;
const profile=g=>martialRefinementProfiles[g]??martialRefinementProfiles.F;
export function refinedCapacity(l,n,g){return l.refinementLaw?Math.floor(n*profile(g)[1]/100):n;}
export function linkedOpeningCost(l,p,g){return l.refinementLaw?Math.max(1,Math.ceil(p.vitalCost*profile(g)[2]/100)):p.vitalCost;}
export function validateLinkedOpening(l,p,meridians,gates){if(!l.refinementLaw||!Array.isArray(p.pathways)||!p.pathways.length||p.pathways.length>16||new Set(p.pathways).size!==p.pathways.length||!p.pathways.every(k=>typeof k==='string'&&(meridians.includes(k)||gates.includes(k))&&own(l.pathways,k)&&!l.pathways[k].trait&&!l.pathways[k].architecture)||!int(p.vitalCost,1,1000000)||!only(p,['law','kind','seconds','cost','dc','vitalCost','pathways']))throw Error('invalid linked opening');}
// Attained circulation removes the lifelong single-opening bottleneck.
export function linkedOpeningLimit(l,m,g,innateBatch=0){
 const body=m.mc01;
 const learned=l.groupedAptitude&&body?1+body.network+(body.core?2:0)+Math.floor((body.embodiment?.length??0)/2)+Math.floor((body.apex?.completed.length??0)/2):1;
 return Math.min(16,Math.max(profile(g)[0],innateBatch,learned));
}
export function prepareLinkedOpening(l,m,p,g,innateBatch=0){if(!l.refinementLaw||!m.awake||p.pathways.length>linkedOpeningLimit(l,m,g,innateBatch))return {reason:'martial-capability'};const seen=new Set(m.open);for(const k of p.pathways){const x=l.pathways[k];if(!x||x.trait||x.architecture||seen.has(k)||!x.requires.every(k=>seen.has(k)))return {reason:'martial-capability'};seen.add(k);}const vitalCost=linkedOpeningCost(l,p,g)*p.pathways.length;return m.vital>=vitalCost?{vitalCost,opened:[...p.pathways]}:{reason:'vital-force'};}
export function validateMartialFeats(s){for(const t of Object.values(s.targets)){if(!own(t,'martialFeat'))continue;const f=t.martialFeat,c=t.context,l=s.martialLaws?.[f?.law];if(!only(f,['law','tissue','intensity'])||!l?.refinementLaw||!tissues.includes(f.tissue)||!int(f.intensity,1,100)||!c||!s.actors[c.actorId]?.living||s.martial?.[c.actorId]?.law!==f.law||!int(c.uses,0,1)||!t.physical||!int(t.physical.onFailure?.damage,1,1000)||t.martial)throw Error('invalid martial conditioning feat');}}
// Physical conditioning responds strongly to motor/structural aptitude and
// expressed inherited learning. This is not a damage or HP multiplier.
export function martialPreparationLearning(l,base,inherited=0){
 const n=base+inherited;
 return l.benchmarks.flesh>=14400?n*Math.max(1,base):n;
}
export function prepareMartialFeat(s,q,t,g,inheritedLearning=0){const f=t.martialFeat;if(!f)return null;const m=s.martial?.[q.actorId],l=s.martialLaws?.[m?.law];if(q.intent!=='attempt'||t.context?.actorId!==q.actorId||t.context.uses!==1||m?.law!==f.law||!l?.refinementLaw||m.proofs.includes(f.tissue)||m.training[f.tissue]>=l.benchmarks[f.tissue])return {reason:'martial-capability'};return {tissue:f.tissue,gain:Math.min(l.benchmarks[f.tissue]-m.training[f.tissue],f.intensity*martialPreparationLearning(l,profile(g??baseGrade(s,q.actorId))[3],inheritedLearning))};}
export function applyMartialFeat(s,q,p,success){if(!p||!success||s.actors[q.actorId].living.health.hp<=0||s.lifecycles?.[q.actorId]?.death)return null;const m=s.martial[q.actorId],l=s.martialLaws[m.law],gain=Math.min(p.gain,l.benchmarks[p.tissue]-m.training[p.tissue]);m.training[p.tissue]+=gain;return {tissue:p.tissue,trainingDelta:gain,benchmark:l.benchmarks[p.tissue],training:m.training[p.tissue]};}
export function martialRefinementView(l,m,g,openingGrade=g,featGrade=g){if(!l.refinementLaw)return {};return {capabilityRefinement:{enabled:true,...(m.assessed?{linkedOpeningLimit:linkedOpeningLimit(l,m,openingGrade),capacityPercent:profile(g)[1],openingCostPercent:profile(openingGrade)[2],featLearning:profile(featGrade)[3]}:{})}};}
