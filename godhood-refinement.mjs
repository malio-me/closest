// Divine Firmament refinement: retain the native reference DEU curve and finite source ownership.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const profiles={F:[100,0,0,1],E:[110,3,0,1],D:[125,5,1,1],C:[145,8,1,1],B:[170,12,2,2],A:[200,16,2,3],S:[250,20,3,5],SS:[300,25,4,8]};
const profile=(s,a,k)=>profiles[s.actors[a]?.living?.development?.potential?.find(g=>g.disciplines.includes('godhood-'+k))?.profile??s.actors[a]?.living?.development?.potential?.find(g=>g.disciplines.includes('godhood'))?.profile]??profiles.F;
const rank=m=>m.proofs.length;
// The reference DEU curve remains canonical. Formed firmament embodiment
// and applied divine authority are separate from finite essence stock.
const divineBody=[4,12,32,96,256,640,1536,3072,5120,8192,12288,18432,28672,40960,57344,81920];
const divineFlow=[2,3,5,8,12,18,26,38,54,76,104,140,184,240,320,400];
export function godhoodBodyScale(s,l,m){return s?.embodiedAscension===true&&l?.refinementLaw&&m?.open?.includes('spark')&&rank(m)>0?divineBody[rank(m)-1]??null:null;}
export function godhoodAscension(s,l,m){return godhoodBodyScale(s,l,m)!==null?divineFlow[rank(m)-1]??1:1;}
export function withGodhoodRefinement(l){if(l.maxRank!==16||!l.identity||own(l,'refinementLaw'))throw Error('Godhood refinement requires a fresh complete identity law');return {...structuredClone(l),refinementLaw:{version:1}};}
export function validGodhoodRefinement(l){return !own(l,'refinementLaw')||l.maxRank===16&&!!l.identity&&!!l.refinementLaw&&typeof l.refinementLaw==='object'&&!Array.isArray(l.refinementLaw)&&Object.keys(l.refinementLaw).length===1&&l.refinementLaw.version===1;}
const scale=(n,p)=>Math.floor(n/100)*p+Math.floor((n%100)*p/100);
export function refinedDivineCapacity(s,a,l,m,base){return l?.refinementLaw&&rank(m)>0?scale(base,profile(s,a,'essence')[0]):base;}
export function refinedDraw(s,a,l,m,base){return l?.refinementLaw&&rank(m)>0?scale(base,profile(s,a,'affinity')[0]):base;}
export function refinedStore(s,a,l,m,kind,base){if(!l?.refinementLaw)return base;return scale(base,profile(s,a,{reservoir:'construction',network:'legacy',continuity:'essence'}[kind])[0]);}
export function refinedManifestUses(s,a,l,m){return l.middle.manifestUses+(l.refinementLaw?profile(s,a,'manifestation')[2]+Math.floor(Math.max(0,rank(m)-7)/3):0);}
export function refinedAuthorityCost(s,a,l,m,k,n){if(!l?.refinementLaw||!m)return n;const d={'use-domain':[3,'affinity'],'use-anchor':[4,'construction'],'use-authority':[6,'authority'],'manifest-authority':[7,'manifestation'],'use-manifestation':[7,'manifestation']}[k];return d&&rank(m)>=d[0]?Math.max(1,Math.ceil(n*(100-profile(s,a,d[1])[1])/100)):n;}
// Each conventional position has a law-owned construction investment by its native minimum rank.
// A late practitioner does not pay a higher rate for an unfinished early position.
export const firmamentOpeningInvestment=(l,stage,base)=>base*(l.openingMultipliers?.[stage-1]??1);
// Ordinary independent early openings; apex sequential constellation formation is separate.
export function validFirmamentBatch(l,p,early,catalogue,apex){const x=p.positions;return !!l.refinementLaw&&Object.keys(p).every(k=>['law','kind','seconds','dc','positions'].includes(k))&&Array.isArray(x)&&x.length>=2&&x.length<=8&&new Set(x).size===x.length&&p.seconds>=2*x.length&&x.every(k=>own(early,k)&&!own(apex,k)&&early[k][0]<l.maxRank&&catalogue[k]?.group===catalogue[x[0]]?.group);}
// Independent conventional axes are distinct from sequential apex
// constellations. Earned structural development improves learned
// throughput without changing the innate profile or unit investment.
export function firmamentBatchLimit(s,a,l,m,inheritedLimit=0){
 const learned=l.groupedAptitude?(m.network?4:m.reservoir?3:m.anchor?2:1):1;
 return Math.min(8,Math.max(profile(s,a,'construction')[3],inheritedLimit,learned));
}
export function prepareFirmamentBatch(s,a,l,m,p,early,catalogue,apex,pay,cost,inheritedLimit=0){const bad={reason:'divine-capability'};if(rank(m)<1||!validFirmamentBatch(l,p,early,catalogue,apex)||p.positions.length>firmamentBatchLimit(s,a,l,m,inheritedLimit)||!p.positions.every(k=>!m.open.includes(k)&&early[k][0]<=rank(m)&&early[k][2].every(x=>m.open.includes(x))))return bad;return pay(p.positions.reduce((n,k)=>n+cost(early[k][1],early[k][0]),0),{batch:[...p.positions]});}
export function divineRefinementView(s,a,l,m){return l.refinementLaw?{enduranceRefinement:{...(s.embodiedAscension===true?{attainedAuthorityFactor:godhoodAscension(s,l,m)}:{}),...(m.assessed?{essencePotentialPercent:profile(s,a,'essence')[0],sourceAffinityPercent:profile(s,a,'affinity')[0],constructionAlignmentLimit:firmamentBatchLimit(s,a,l,m),manifestationExtraUses:profile(s,a,'manifestation')[2]}:{})}}:{};}
