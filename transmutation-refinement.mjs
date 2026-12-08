import {fundedInterception} from './native-durability.mjs';
import {bornSupreme} from './inheritance.mjs';
// Opt-in Genesis endurance; existing native resource owners remain authoritative.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const values={F:[100,1],E:[110,1],D:[125,1],C:[145,1],B:[170,2],A:[200,3],S:[250,5],SS:[300,8]};
const aptitude=(s,a,k)=>s.actors[a]?.living?.development?.potential?.find(x=>x.disciplines.includes('genesis-'+k))?.profile??s.actors[a]?.living?.development?.potential?.find(x=>x.disciplines.includes('transmutation'))?.profile;
const p=(s,a,k)=>values[aptitude(s,a,k)]??values.F;
const rank=m=>m.proofs.length;
export const genesisBand=r=>r<4?1:r<7?2:r<10?3:r<13?5:r<16?8:r<17?12:16;
// Biological development is physically specialized. Integrated bone and
// muscle add permanent structural capacity; organ health is evaluated at
// expression, not by deleting an earned stage or its resource reservoir.
const genesisBody=[2,6,16,40,96,224,480,896,1536,2304,3328,4608,6144,8192,10752,13824,17408];
const genesisFlow=[1,2,3,4,6,8,12,16,20,26,32,40,48,60,72,84,96];
export function genesisBodyScale(s,l,m){
 if(s?.embodiedAscension!==true||!l?.refinementLaw||!m?.open?.includes('genesis-core')||!rank(m))return null;
 const base=genesisBody[rank(m)-1];
 return base===undefined?null:base+(['bone','muscle'].every(k=>m.integrated?.includes(k))?Math.floor(base/4):0);
}
export function genesisAscension(s,l,m){return genesisBodyScale(s,l,m)!==null?genesisFlow[rank(m)-1]??1:1;}
export function withGenesisRefinement(l){if(l.maxStage!==17||!l.identity||own(l,'refinementLaw'))throw Error('Genesis refinement requires a fresh complete identity law');return {...structuredClone(l),refinementLaw:{version:1}};}
export function validateGenesisRefinement(l){if(own(l,'refinementLaw')&&(l.maxStage!==17||!l.identity||!l.refinementLaw||Object.keys(l.refinementLaw).length!==1||l.refinementLaw.version!==1))throw Error('invalid Genesis refinement law');}
export function innateGenesis(s,a,l,id,g){return s.embodiedAscension===true&&l.identity?.traits[id]?.gift===g&&bornSupreme(s,a,'transmutation-v1',id);}
const originScale=(s,a,l,m)=>rank(m)&&innateGenesis(s,a,l,'origin-genesis-body','architecture')?3+(m.evolutions?.['origin-genesis-body']?.length??0):1;
export function genesisCapacity(s,a,l,m){const r=rank(m);if(!r)return 0;const n=l.charge+r*l.chargeGain;return (l.refinementLaw?Math.floor(n*genesisBand(r)*p(s,a,'regulation')[0]/100)*genesisAscension(s,l,m):n)*originScale(s,a,l,m);}
export function metabolicCapacity(s,a,l,m){return (l.refinementLaw&&rank(m)?Math.floor(l.metabolic*genesisBand(rank(m))*p(s,a,'integration')[0]/100)*genesisAscension(s,l,m):l.metabolic)*originScale(s,a,l,m);}
export function genesisGain(s,a,l,m,kind,base){if(!l.refinementLaw)return base;const band=genesisBand(rank(m))*Math.floor(Math.sqrt(genesisAscension(s,l,m)));if(kind==='nutrition')return Math.floor(base*Math.max(1,Math.ceil(band/2))*p(s,a,'integration')[0]/100);if(kind==='regulation')return Math.floor(base*Math.max(1,Math.ceil(band/2))*p(s,a,'regulation')[0]/100);if(kind==='charge')return Math.min(Math.floor(base*band*p(s,a,'regulation')[0]/100),rank(m)>=7?Math.max(1,Math.floor(genesisCapacity(s,a,l,m)/6)):genesisCapacity(s,a,l,m));return base;}
export function tissueYield(s,a,l,m,base){if(!l.refinementLaw||rank(m)<4)return base;return Math.floor(base*Math.max(1,Math.ceil(genesisBand(rank(m))/2))*Math.floor(Math.sqrt(genesisAscension(s,l,m)))*p(s,a,'regeneration')[0]/100);}
export function validateGenesisBatch(l,t){const x=t.positions;return !!l.refinementLaw&&Object.keys(t).every(k=>['law','kind','seconds','dc','positions'].includes(k))&&Array.isArray(x)&&x.length>=2&&x.length<=(l.groupedAptitude?32:8)&&new Set(x).size===x.length&&t.seconds>=2*x.length&&x.every(k=>own(l.positions,k)&&l.positions[k].axis!=='core'&&l.positions[k].axis===l.positions[x[0]].axis);}
const genesisEvolution=(s,a,l,m)=>l.groupedAptitude&&rank(m)>0&&innateGenesis(s,a,l,'origin-genesis-body','architecture')?1+(m.evolutions?.['origin-genesis-body']?.length??0):0;
// Learned construction throughput follows attained native architecture;
// aptitude retains its early advantage and evolved congenital architecture
// widens parallel formation without bypassing a single prerequisite.
export function genesisBatchLimit(s,a,l,m){
 const talent=p(s,a,'architecture')[1],r=rank(m),e=genesisEvolution(s,a,l,m);
 if(!l.groupedAptitude)return r>=4?talent:1;
 const capacity=Math.min(32,Math.max(talent,genesisBand(rank(m)),e?(2+2*e)*genesisBand(rank(m)):0));
 return r>=(e?1:capacity>=2?2:4)?capacity:1;
}
export function prepareGenesisBatch(s,a,l,m,t,spend){const bad={reason:'genesis-capability'};const e=genesisEvolution(s,a,l,m),n=t.positions?.length??0,limit=genesisBatchLimit(s,a,l,m);if(!validateGenesisBatch(l,t)||n>limit||!t.positions.every(k=>!m.open.includes(k)&&l.positions[k].minimum<=rank(m)&&l.positions[k].requires.every(x=>m.open.includes(x))))return bad;return spend(e?Math.ceil((2*n)*[0,75,60,50][e]/100):2*n,0,e?Math.ceil(n/(e+1)):n,{batch:[...t.positions]});}
// Only already demonstrated adaptation receives scaled absorption. Stage VIII proof keeps native price.
export function refinedAdaptation(s,a,l,m,remaining,base,combat=false,residual=remaining){if(!l.refinementLaw||rank(m)<8)return null;const flow=genesisAscension(s,l,m),unit=Math.max(1,Math.floor(Math.sqrt(flow)));const max=Math.floor(base*Math.max(1,Math.ceil(genesisBand(rank(m))/2))*flow*p(s,a,'adaptation')[0]/100);const funded=Math.min(max,m.gcu*4*unit,m.metabolic*8*unit,(l.strain-m.strain)*8*unit);const absorbed=Math.min(residual,fundedInterception(remaining,80,funded,combat));if(!absorbed||m.gcu<2)return {absorbed:0,gcu:0,metabolic:0,strain:0};return {absorbed,gcu:Math.max(2,Math.ceil(absorbed/(4*unit))),metabolic:Math.ceil(absorbed/(8*unit)),strain:Math.ceil(absorbed/(8*unit))};}
export function genesisRefinementView(s,a,l,m){return l.refinementLaw?{enduranceRefinement:{band:genesisBand(rank(m)),...(s.embodiedAscension===true?{attainedBiologicalFactor:genesisAscension(s,l,m)}:{}),...(m.assessed?{chargePotentialPercent:p(s,a,'regulation')[0],metabolicPotentialPercent:p(s,a,'integration')[0],regenerationPotentialPercent:p(s,a,'regeneration')[0],alignmentLimit:p(s,a,'architecture')[1],constructionLimit:genesisBatchLimit(s,a,l,m)}:{})}}:{};}
