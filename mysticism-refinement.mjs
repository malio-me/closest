import {innateMystic} from './mysticism-identity.mjs';
// Divine Mysticism refinement: sacred charge is personal; divine assent and shared fields remain independently owned.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const grades={F:[100,0,0],E:[110,0,3],D:[125,1,5],C:[145,1,8],B:[170,2,12],A:[200,2,16],S:[250,3,20],SS:[300,4,25]};
const aptitude=(s,a,k)=>s.actors[a]?.living?.development?.potential?.find(g=>g.disciplines.includes('mysticism-'+k))?.profile??s.actors[a]?.living?.development?.potential?.find(g=>g.disciplines.includes('mysticism'))?.profile;
const profile=(s,a,k)=>grades[aptitude(s,a,k)]??grades.F;
const rank=m=>m.proofs.length;
export const sacredBand=r=>r<5?1:r<9?2:r<13?3:r<17?5:8;
export function withMysticismRefinement(l){if(l.maxConsecration!==18||!l.identity||own(l,'refinementLaw'))throw Error('Mysticism refinement requires a fresh complete identity law');return {...structuredClone(l),refinementLaw:{version:1}};}
export function validMysticismRefinement(l){return !own(l,'refinementLaw')||l.maxConsecration===18&&!!l.identity&&!!l.refinementLaw&&typeof l.refinementLaw==='object'&&!Array.isArray(l.refinementLaw)&&Object.keys(l.refinementLaw).length===1&&l.refinementLaw.version===1;}
export function sacredCapacity(s,a,l,m,base){return rank(m)<2?0:l.refinementLaw?Math.floor(base*sacredBand(rank(m))*profile(s,a,'vessel')[0]/100):base;}
export function ritePreparation(s,a,l,m,base,capacity){if(!l.refinementLaw)return base;const n=Math.floor(base*Math.max(1,Math.ceil(sacredBand(rank(m))/2))*profile(s,a,'liturgy')[0]/100);return rank(m)>=9?Math.min(n,Math.max(1,Math.floor(capacity/6))):n;}
// Each finite grant has exactly one owner and one counter. A higher rank raises
// the ceiling for subsequent approved grants, never replenishes an active grant.
export function sacredUses(s,a,l,m,kind,base,inherited=0){if(!l.refinementLaw)return base+inherited;const threshold={manifestation:6,sanctification:8,domain:10,incarnation:14}[kind],family=['manifestation','incarnation'].includes(kind)?'manifestation':'sanctuary';return base+inherited+profile(s,a,family)[1]+Math.floor(Math.max(0,rank(m)-threshold)/3);}
export function repeatedRiteCost(s,a,l,m,k,n){if(!m)return n;const d={manifest:[6,'manifestation'],sanctify:[8,'sanctuary'],incarnate:[14,'manifestation']}[k];if(!d||rank(m)<d[0])return n;
 const innate=d[1]==='manifestation'?innateMystic(s,a,l,'seraphic-incarnation-bloodline','manifestation'):innateMystic(s,a,l,'crown-of-the-boundless-sanctuary','sanctuary');
 const discount=Math.max(l?.refinementLaw?profile(s,a,d[1])[2]:0,innate?40:0);
 return Math.max(1,Math.ceil(n*(100-discount)/100));}
// First miracle/ministry proof, structural injury restoration, and service fees remain native.
export function mercyYield(s,a,l,m,base,minimum){return l.refinementLaw&&rank(m)>=minimum?Math.floor(base*Math.max(1,Math.ceil(sacredBand(rank(m))/2))*profile(s,a,'mercy')[0]/100):base;}
export function sacredRefinementView(s,a,l,m){return l.refinementLaw?{enduranceRefinement:{band:sacredBand(rank(m)),...(m.assessed?{vesselPotentialPercent:profile(s,a,'vessel')[0],liturgyPotentialPercent:profile(s,a,'liturgy')[0],mercyPotentialPercent:profile(s,a,'mercy')[0],manifestationAdditionalUses:profile(s,a,'manifestation')[1],sanctuaryAdditionalUses:profile(s,a,'sanctuary')[1]}:{})}}:{};}
