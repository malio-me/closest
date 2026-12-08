import {bornSupreme} from './inheritance.mjs';
// Covenant endurance is personal resonance, never ownership of another spirit.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const profiles={F:[100,0,1],E:[110,3,1],D:[125,5,1],C:[145,8,1],B:[170,12,2],A:[200,16,3],S:[250,20,5],SS:[300,25,8]};
const apt=(s,a,k)=>s.actors[a]?.living?.development?.potential?.find(g=>g.disciplines.includes('covenant-'+k))?.profile??s.actors[a]?.living?.development?.potential?.find(g=>g.disciplines.includes('covenant'))?.profile;
const profile=(s,a,k)=>profiles[apt(s,a,k)]??profiles.F;
const rank=m=>m.proofs.length;
export const resonanceBand=r=>r<4?1:r<7?2:r<10?3:r<13?5:r<15?8:12;
// Actual nexus formation develops the practitioner's own resonance,
// never ownership, permission or automatic access to a spirit's power.
const nexusBody=[2,4,9,20,44,96,192,352,608,960,1472,2176,3072,4352,6144];
const nexusFlow=[1,2,3,4,6,8,12,16,20,28,36,44,56,72,90];
export function covenantBodyScale(s,l,m){return s?.embodiedAscension===true&&l?.refinementLaw&&m?.open?.includes('core')&&rank(m)>0?nexusBody[rank(m)-1]??null:null;}
export function covenantAscension(s,l,m){return covenantBodyScale(s,l,m)!==null?nexusFlow[rank(m)-1]??1:1;}
export function withCovenantRefinement(l){if(l.maxGrade!==15||!l.identity||own(l,'refinementLaw'))throw Error('Covenant refinement requires a fresh complete identity law');return {...structuredClone(l),refinementLaw:{version:1}};}
export function validateCovenantRefinement(l){if(own(l,'refinementLaw')&&(l.maxGrade!==15||!l.identity||!l.refinementLaw||typeof l.refinementLaw!=='object'||Array.isArray(l.refinementLaw)||Object.keys(l.refinementLaw).length!==1||l.refinementLaw.version!==1))throw Error('invalid Covenant refinement law');}
export function innateCovenant(s,a,l,id,g){return s.embodiedAscension===true&&l?.identity?.traits[id]?.gift===g&&bornSupreme(s,a,'covenant-v1',id);}
export function resonanceCapacity(s,a,l,m){const r=rank(m);if(!r)return 0;const n=l.reserve+r*l.reserveGain;const base=l.refinementLaw?Math.floor(n*resonanceBand(r)*profile(s,a,'conduit')[0]/100)*covenantAscension(s,l,m):n;return innateCovenant(s,a,l,'eternal-harmonic-heart','resilience')?base*(3+(m.evolutions?.['eternal-harmonic-heart']?.length??0)):base;}
export function resonanceRecovery(s,a,l,m,base,field){if(!l.refinementLaw||field==='silent')return base;const n=Math.floor(base*resonanceBand(rank(m))*profile(s,a,'environment')[0]/100)*Math.floor(Math.sqrt(covenantAscension(s,l,m)));return rank(m)>=7?Math.min(n,Math.max(1,Math.floor(resonanceCapacity(s,a,l,m)/6))):n;}
export function resonanceRelief(s,a,l,m,base){return l.refinementLaw?Math.floor(base*Math.max(1,Math.ceil(resonanceBand(rank(m))/2))*Math.floor(Math.sqrt(covenantAscension(s,l,m)))*profile(s,a,'resilience')[0]/100):base;}
// Only previously demonstrated personal manifestations. No discounts for transferred CRU,
// consent/authorization, first evidence, network uses, or authority effects.
export function manifestationCost(s,a,l,m,extra,cost){if(!l.refinementLaw||extra.proof||!['cooperative','projection','embodiment'].includes(extra.manifestation))return cost;const n={cooperative:7,projection:8,embodiment:9}[extra.manifestation];if(rank(m)<n)return cost;return Math.max(1,Math.ceil(cost*(100-profile(s,a,extra.manifestation==='cooperative'?'coordination':'manifestation')[1])/100));}
export function validateNexusBatch(l,t){const x=t.positions;return !!l.refinementLaw&&Object.keys(t).every(k=>['law','kind','seconds','dc','positions'].includes(k))&&Array.isArray(x)&&x.length>=2&&x.length<=(l.groupedAptitude?32:8)&&new Set(x).size===x.length&&t.seconds>=2*x.length&&x.every(k=>own(l.positions,k)&&!['core','sovereignty'].includes(l.positions[k].group)&&l.positions[k].group===l.positions[x[0]].group);}
const nexusEvolution=(s,a,l,m)=>l.groupedAptitude&&rank(m)>0&&innateCovenant(s,a,l,'eyes-of-the-primordial-spirit','perception')?1+(m.evolutions?.['eyes-of-the-primordial-spirit']?.length??0):0;
// Learned construction throughput follows attained native architecture;
// aptitude retains its early advantage and evolved congenital architecture
// widens parallel formation without bypassing a single prerequisite.
export function nexusBatchLimit(s,a,l,m){
 const talent=profile(s,a,'architecture')[2],r=rank(m),e=nexusEvolution(s,a,l,m);
 if(!l.groupedAptitude)return r>=4?talent:1;
 const capacity=Math.min(32,Math.max(talent,resonanceBand(rank(m)),e?(2+2*e)*resonanceBand(rank(m)):0));
 return r>=(e?1:capacity>=2?2:4)?capacity:1;
}
export function prepareNexusBatch(s,a,l,m,t,spend){const bad={reason:'covenant-capability'};const e=nexusEvolution(s,a,l,m),n=t.positions?.length??0,limit=nexusBatchLimit(s,a,l,m);if(!validateNexusBatch(l,t)||n>limit||!t.positions.every(k=>!m.open.includes(k)&&l.positions[k].minimum<=rank(m)&&l.positions[k].requires.every(x=>m.open.includes(x))))return bad;return spend(e?Math.ceil((2*n)*[0,75,60,50][e]/100):2*n,e?Math.ceil(n/(e+1)):n,{batch:[...t.positions]});}
export function covenantRefinementView(s,a,l,m){return l.refinementLaw?{enduranceRefinement:{band:resonanceBand(rank(m)),...(s.embodiedAscension===true?{attainedResonanceFactor:covenantAscension(s,l,m)}:{}),...(m.assessed?{conduitPotentialPercent:profile(s,a,'conduit')[0],recoveryPotentialPercent:profile(s,a,'environment')[0],alignmentLimit:profile(s,a,'architecture')[2],constructionLimit:nexusBatchLimit(s,a,l,m),cooperativeDiscountPercent:profile(s,a,'coordination')[1],manifestationDiscountPercent:profile(s,a,'manifestation')[1]}:{})}}:{};}
