import {fundedInterception,applyIntrinsicDurability} from './native-durability.mjs';
// SC-01 optional endurance law. Soul units, coherence and identity remain different resources.
import {recordResonanceAbsorption} from './soul-expressions.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k)),int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
const MAX=Number.MAX_SAFE_INTEGER,rank=m=>m.proofs.length;
const profiles=Object.freeze({F:[100,100,0],E:[110,105,2],D:[125,110,4],C:[145,120,6],B:[170,135,9],A:[200,150,12],S:[250,175,16],SS:[300,200,20]});
const profile=g=>profiles[g]??profiles.F;
const tiers=r=>r<3?1:r<6?2:r<9?3:r<12?4:r<15?6:r<18?8:12;
const coherenceTier=r=>r<3?1:r<6?2:r<9?3:r<12?4:r<15?5:r<18?6:8;
// SC-01 transformations strengthen embodied identity and soul-unit
// circulation on distinct curves. Coherence, integrity and consciousness
// remain their existing native state, not additional health pools.
// Awakened identity already changes the living body. Subsequent early
// transformations gain real capacity without granting manifestation early.
const soulBody=[2,4,8,16,32,64,96,160,512,896,1408,2048,2816,3712,4736,5888,7168,8576];
const soulFlow=[1,2,3,4,5,6,7,8,12,16,20,26,32,40,48,60,72,84];
export function soulBodyScale(s,l,m){return s?.embodiedAscension===true&&l?.refinementLaw&&(m?.proofs?.length??0)>=1?soulBody[m.proofs.length-1]??null:null;}
export function soulAscension(s,l,m){return soulBodyScale(s,l,m)!==null?soulFlow[m.proofs.length-1]??1:1;}
// Coherence and identity measure the condition of a formed soul, not raw
// bodily HP. Only delivered combat harm passes through this native scale.
// Training hazards and historical laws retain their authored unit costs.
export function soulContactPressure(s,l,m,hpLoss){
 const scale=soulBodyScale(s,l,m);
 return scale===null?hpLoss:Math.ceil(hpLoss/Math.max(1,Math.floor(Math.sqrt(scale))));
}
export function withSoulRefinement(l){if(!l.apex||own(l,'refinementLaw'))throw Error('SC-01 refinement requires a fresh complete law');return {...structuredClone(l),refinementLaw:{version:1}};}
export function validateSoulRefinementLaw(l){if(own(l,'refinementLaw')&&(!l.apex||!only(l.refinementLaw,['version'])||l.refinementLaw.version!==1))throw Error('invalid soul refinement law');}
export const refinedSoulReserve=(l,m,n,g)=>l.refinementLaw?Math.floor(n*tiers(rank(m))*profile(g)[0]/100):n;
export const refinedCoherence=(l,m,n,g)=>l.refinementLaw&&rank(m)>=3?Math.floor(n*coherenceTier(rank(m))*profile(g)[1]/100):n;
export const recoveryScale=(l,m)=>l.refinementLaw?tiers(rank(m)):1;
// Advanced recovery is substantial but cannot refill an entire reserve in one ordinary action.
export const refinedRecoveryLimit=(l,m,cap)=>l.refinementLaw&&rank(m)>=6?Math.max(1,Math.floor(cap/6)):cap;
// Perception is ordinary expenditure; manifestations and origin/apex abilities retain native prices.
export function refinedAccessCost(l,r,cost,g){return l.refinementLaw&&!r.form?Math.max(1,Math.ceil(cost*(100-profile(g)[2])/100)):cost;}
export const wardKinds=['raise-soul-ward','lower-soul-ward'];
const wardCost=m=>4+2*rank(m);
export function validateSoulWardTarget(l,p){if(!l.refinementLaw||!only(p,['law','kind','seconds','cost','dc','su'])||!wardKinds.includes(p.kind)||p.su!==(p.kind==='raise-soul-ward'?10:0))throw Error('invalid soul ward target');}
export function validateSoulWard(l,m,time){if(!own(m,'ward'))return;if(!l.refinementLaw||rank(m)<3||!only(m.ward,['until'])||!int(m.ward.until,1,MAX)||m.ward.until-time>300)throw Error('invalid soul ward state');}
const wardActive=(m,time)=>!!m.ward&&m.ward.until>=time;
export function prepareSoulWard(l,m,p,time,s){if(!l.refinementLaw||rank(m)<3||!m.coherence||!m.integrity||!m.consciousness)return {reason:'soul-capability'};if(p.kind==='lower-soul-ward')return wardActive(m,time)?{su:0}:{reason:'soul-capability'};if(wardActive(m,time)||time>MAX-p.seconds-300)return {reason:'soul-capability'};const cost=wardCost(m)*Math.floor(Math.sqrt(soulAscension(s,l,m)));return m.su>=cost?{su:cost}:{reason:'soul-units'};}
export function applySoulWard(m,p,time,success){if(!success)return null;delete m.resonanceWard;if(p.kind==='raise-soul-ward'){m.ward={until:time+300};return {until:m.ward.until};}delete m.ward;return {lowered:true};}
const grade=(s,a)=>s.actors[a]?.living?.development?.potential?.find(g=>g.disciplines.includes('soul'))?.profile;
const adaptation=(s,a)=>s.actors[a]?.living?.development?.potential?.find(g=>g.disciplines.includes('soul-spiritual-adaptation'))?.profile??grade(s,a);
export function wardStrength(m,g){return Math.min(70,20+2*rank(m)+profile(g)[2]);}
export function applySpiritualWard(s,a,t,plan,success,g){const m=s.souls?.[a],l=s.soulLaws?.[m?.law],e=success?plan?.onSuccess:plan?.onFailure;if(!l?.refinementLaw||t.soul||!m.coherence||!m.integrity||!m.consciousness||!wardActive(m,s.time)||s.lifecycles?.[a]?.death||!(s.actors[a]?.living?.health.hp>0)||e?.damageKind!=='spiritual'||!e.damage)return {plan};const residual=s.embodiedAscension===true&&t.combatImpact===true?applyIntrinsicDurability(s,a,t,plan,success).plan[success?'onSuccess':'onFailure'].damage:e.damage;
 // An intact reserve cannot substitute for damaged spiritual control.
 // Only the portion actually intercepted is charged; recovery of coherence
 // or native identity restores capability without refilling the reserve.
 const funded=Math.floor(Math.max(0,m.su-(t.committedContactSU??0))/2);
 const controllable=s.embodiedAscension===true&&t.combatImpact===true?Number(BigInt(funded)*BigInt(Math.min(100,m.coherence,m.integrity,m.consciousness))/100n):funded;
 const percent=wardStrength(m,g??adaptation(s,a)),absorbed=Math.min(residual,fundedInterception(e.damage,percent,controllable,t.combatImpact===true&&rank(m)>=9));if(absorbed<=0)return {plan};m.su-=absorbed*2;const resonance=recordResonanceAbsorption(s,a,m,l,absorbed);return {plan:{...plan,[success?'onSuccess':'onFailure']:{...e,damage:e.damage-absorbed,...(absorbed===e.damage?{injury:undefined,fatal:false}:{})}},report:{absorbed,suSpent:absorbed*2,remaining:m.su,...(resonance?{resonanceStored:resonance}:{})}};}
export function soulRefinementView(l,m,time,g,adaptationGrade=g){return l.refinementLaw?{enduranceRefinement:{reserveRankFactor:tiers(rank(m)),coherenceRankFactor:coherenceTier(rank(m)),...(m.assessed?{reservePotentialPercent:profile(g)[0],coherencePotentialPercent:profile(adaptationGrade)[1],wardPercent:wardStrength(m,adaptationGrade)}:{}),...(m.ward?{wardUntil:m.ward.until,wardActive:wardActive(m,time)}:{})}}:{};}

// Applied insight advances existing study benchmarks, never identity integrity or a transformation.
const studies={resonance:3,refinement:7};
export function validateSoulInsights(s){for(const t of Object.values(s.targets)){if(!own(t,'soulInsight'))continue;const f=t.soulInsight,c=t.context,r=t.soulAccess,m=s.souls?.[c?.actorId],l=s.soulLaws?.[m?.law];if(!only(f,['study','intensity'])||!own(studies,f.study)||!int(f.intensity,1,10)||!l?.refinementLaw||!r||r.law!==m.law||r.minimum<studies[f.study]||!int(c.uses,0,1)||t.physical?.onFailure?.damageKind!=='spiritual'||!int(t.physical.onFailure.damage,1,1000)||t.martialFeat||t.martialTrial||t.soul)throw Error('invalid Soul insight trial');}}
export function prepareSoulInsight(s,q,t,learning){const f=t.soulInsight;if(!f)return null;const m=s.souls?.[q.actorId],l=s.soulLaws?.[m?.law];if(q.intent!=='attempt'||t.context?.actorId!==q.actorId||t.context.uses!==1||!l?.refinementLaw||t.soulAccess?.law!==m.law||rank(m)<studies[f.study]||m[f.study]>=l[f.study]||!m.integrity||!m.consciousness||!m.coherence)return {reason:'soul-capability'};return {study:f.study,gain:Math.min(l[f.study]-m[f.study],f.intensity*learning)};}
export function applySoulInsight(s,q,p,success){if(!p||!success||!(s.actors[q.actorId].living.health.hp>0)||s.lifecycles?.[q.actorId]?.death)return null;const m=s.souls[q.actorId],l=s.soulLaws[m.law],t=s.targets[q.targetId];if(!m.integrity||!m.consciousness||!m.coherence||t.context.uses!==0||t.progress!==1)return null;const gain=Math.min(p.gain,l[p.study]-m[p.study]);if(gain<=0)return null;m[p.study]+=gain;return {study:p.study,gain,value:m[p.study],benchmark:l[p.study]};}
