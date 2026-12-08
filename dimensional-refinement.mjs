import {fundedInterception,applyIntrinsicDurability} from './native-durability.mjs';
import {bornSupreme} from './inheritance.mjs';
// DA-01 refinement: spatial resonance remains separate from shared mana and lattice integrity.
const own=(o,k)=>!!o&&Object.hasOwn(o,k),only=(o,ks)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>ks.includes(k));
const grades={F:[100,100,0,0],E:[110,110,3,2],D:[125,125,5,4],C:[145,145,8,6],B:[170,170,12,9],A:[200,200,16,12],S:[250,250,20,16],SS:[300,300,25,20]};
const grade=(s,a,k)=>s.actors[a]?.living?.development?.potential?.find(g=>g.disciplines.includes('dimensional-'+k))?.profile??s.actors[a]?.living?.development?.potential?.find(g=>g.disciplines.includes('dimensional'))?.profile??'F';
const profile=(s,a,k)=>grades[grade(s,a,k)]??grades.F;
const rank=m=>m.proofs.length,band=r=>r<4?1:r<7?2:r<10?3:r<13?5:r<16?8:r<19?12:16;
// DA-01 lattice milestones develop a distinct bodily and resonance curve.
// Spatial aptitude and the inherited resonance vessel remain independent.
const latticeBody=[2,5,10,24,56,120,240,480,800,1280,1792,2432,3200,4160,5248,6528,7936,9472,11264];
const resonanceFlow=[1,2,3,4,6,8,12,16,20,24,30,36,44,52,60,68,76,88,100];
export function dimensionalBodyScale(s,l,m){return s?.embodiedAscension===true&&l?.refinementLaw&&m?.open?.includes('nucleus-1')&&rank(m)>0?latticeBody[rank(m)-1]??null:null;}
export function dimensionalAscension(s,l,m){return dimensionalBodyScale(s,l,m)!==null?resonanceFlow[rank(m)-1]??1:1;}
export function withDimensionalRefinement(l){if(l.maxAttainment!==19||!l.identity||own(l,'refinementLaw'))throw Error('Dimensional refinement requires a fresh complete identity law');return {...structuredClone(l),refinementLaw:{version:1}};}
export function validateDimensionalRefinementLaw(l){if(own(l,'refinementLaw')&&(l.maxAttainment!==19||!l.identity||!only(l.refinementLaw,['version'])||l.refinementLaw.version!==1))throw Error('invalid dimensional refinement law');}
// Congenital spatial anatomy uses the existing resonance balance.
export function innateDimensional(s,a,l,id,g){
 return s.embodiedAscension===true&&l.identity?.traits[id]?.gift===g&&bornSupreme(s,a,'dimensional-v1',id);
}
export function spatialCapacity(s,a,l,m){const r=rank(m);if(!r)return 0;const n=l.reserve+r*l.reserveGain+m.open.filter(k=>l.positions[k].group==='chamber').length*4+(m.inner?.primordial?36:0);const base=l.refinementLaw?Math.floor(n*band(r)*profile(s,a,'resonance')[0]/100)*dimensionalAscension(s,l,m):n;return innateDimensional(s,a,l,'origin-resonance-vessel','resonance')?base*(3+Math.floor(r/5)+(m.architecture?.['origin-resonance-vessel']?.length??0)):base;}
export function spatialRecovery(s,a,l,m,gain){const natural=innateDimensional(s,a,l,'origin-resonance-vessel','resonance')?3:1;if(!l.refinementLaw)return gain*natural;const cap=spatialCapacity(s,a,l,m);return Math.min(Math.floor(gain*natural*band(rank(m))*profile(s,a,'resonance')[1]/100)*Math.floor(Math.sqrt(dimensionalAscension(s,l,m))),rank(m)>=7?Math.max(1,Math.floor(cap/6)):cap);}
export function spatialStabilization(s,a,l,m,relief,repair){if(!l.refinementLaw)return {relief,repair};const scale=Math.max(1,Math.ceil(band(rank(m))/2))*Math.floor(Math.sqrt(dimensionalAscension(s,l,m))),apt=profile(s,a,'lattice')[1];return {relief:Math.floor(relief*scale*apt/100),repair:Math.floor(repair*scale*apt/100)};}
// Only already-earned, ordinary local passage and navigation receive this discount.
// Rift crossing, institutional gates, world corridors and advancement keep native prices.
export function refinedPassage(s,a,l,m,k,sru,proof){return l.refinementLaw&&!proof&&['traverse','navigate'].includes(k)?Math.max(1,Math.ceil(sru*(100-profile(s,a,'anchoring')[2])/100)):sru;}
export function refinedBoundary(s,a,l,m,strength){if(!l.refinementLaw)return {strength};return {strength:strength*Math.max(1,Math.floor(band(rank(m))/2))*dimensionalAscension(s,l,m),refined:true,percent:Math.min(80,35+rank(m)*2+profile(s,a,'boundary')[3])};}
export function resolveRefinedBoundary(s,a,l,m,p,physical,success,scene={}){const k=success?'onSuccess':'onFailure',e=physical?.[k];if(!p?.refined||!l.refinementLaw||!m.boundary||m.boundary.until<s.time||!m.integrity||m.sru-(p.committedSru??0)<3||m.strain+(p.committedStrain??0)+2>l.strain||!(s.actors[a]?.living?.health.hp>0)||s.lifecycles?.[a]?.death||!e?.damage||!['kinetic','environment','magical'].includes(e.damageKind))return {plan:physical};// Unlike hazards, an attained and fully funded combat boundary can stop a weak contact completely. Reserve any simultaneous application and avoid spending against damage already stopped by personal anatomy.
 const combat=s.embodiedAscension===true&&scene.combatImpact===true;
 // A wounded lattice cannot channel its prepared maximum indefinitely.
 // The integrity fraction is an upper bound; strain still limits actual
 // contact expenditure, and a recovery action restores only native state.
 const strength=combat?Number(BigInt(p.strength)*BigInt(Math.min(m.integrity,l.integrity))/BigInt(l.integrity)):p.strength;
 const funded=Math.min(strength,Math.floor((m.sru-(p.committedSru??0))/2));
 const residual=combat?applyIntrinsicDurability(s,a,scene,physical,success).plan[k].damage:e.damage;
 const absorbed=Math.min(residual,fundedInterception(e.damage,p.percent,funded,combat&&rank(m)>=7));if(absorbed<=0)return {plan:physical};const spent=Math.max(3,2*absorbed);m.sru-=spent;m.strain+=2;return {plan:{...physical,[k]:{...e,damage:e.damage-absorbed,...(absorbed===e.damage?{injury:undefined,fatal:false}:{})}},report:{absorbed,sruDelta:-spent,strainDelta:2}};}
export function refinementView(s,a,l,m){return l.refinementLaw?{enduranceRefinement:{reserveBand:band(rank(m)),...(s.embodiedAscension===true?{attainedResonanceFactor:dimensionalAscension(s,l,m)}:{}),...(m.assessed?{reservePotentialPercent:profile(s,a,'resonance')[0],establishedPassageDiscount:profile(s,a,'anchoring')[2],constructionLimit:latticeBatchLimit(s,a,l,m)}:{})}}:{};}

// Ordinary multi-position alignment is limited to independent positions of one lattice group.
// Infinite Lattice Body retains its distinct dependent-pair alignment and low strain.
const batchLimits={F:1,E:1,D:1,C:1,B:2,A:3,S:5,SS:8};
export function validateLatticeBatch(l,p){return !!l.refinementLaw&&only(p,['law','kind','seconds','dc','positions'])&&Array.isArray(p.positions)&&p.positions.length>=2&&p.positions.length<=(l.groupedAptitude?32:8)&&new Set(p.positions).size===p.positions.length&&p.seconds>=2*p.positions.length&&p.positions.every(k=>own(l.positions,k)&&!['nucleus','authority'].includes(l.positions[k].group)&&l.positions[k].group===l.positions[p.positions[0]].group);}
const latticeEvolution=(s,a,l,m)=>l.groupedAptitude&&rank(m)>0&&innateDimensional(s,a,l,'infinite-lattice-body','lattice')?1+(m.architecture?.['infinite-lattice-body']?.length??0):0;
// Learned construction throughput follows attained native architecture;
// aptitude retains its early advantage and evolved congenital architecture
// widens parallel formation without bypassing a single prerequisite.
export function latticeBatchLimit(s,a,l,m){
 const talent=batchLimits[grade(s,a,'lattice')]??1,r=rank(m),e=latticeEvolution(s,a,l,m);
 if(!l.groupedAptitude)return r>=4?talent:1;
 const capacity=Math.min(32,Math.max(talent,band(rank(m)),e?(2+2*e)*band(rank(m)):0));
 return r>=(e?1:capacity>=2?2:4)?capacity:1;
}
export function prepareLatticeBatch(s,a,l,m,p,spend){const bad={reason:'dimensional-capability'};const e=latticeEvolution(s,a,l,m),n=p.positions?.length??0,limit=latticeBatchLimit(s,a,l,m);if(!validateLatticeBatch(l,p)||n>limit||!p.positions.every(k=>!m.open.includes(k)&&l.positions[k].minimum<=rank(m)&&l.positions[k].requires.every(x=>m.open.includes(x))))return bad;return spend(e?Math.ceil((l.openCost*n)*[0,75,65,50][e]/100):l.openCost*n,e?Math.ceil(n/(e+1)):n,{batch:[...p.positions]});}
