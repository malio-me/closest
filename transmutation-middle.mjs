import {applyIntrinsicDurability} from './native-durability.mjs';
import {innateGenesis,refinedAdaptation} from './transmutation-refinement.mjs';
import {genesisAdaptationBonus} from './transmutation-identity.mjs';
// Acquired biological architectures. All consequences use the existing actor health and reserves.
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b,MAX=Number.MAX_SAFE_INTEGER;
const organAxes={heart:'circulatory',lung:'respiratory',brain:'neural',bone:'skeletal',muscle:'muscular',immune:'immune'};
const modes={kinetic:['bone','muscle'],environment:['lung','heart'],magical:['immune','brain']};
const refinements={endurance:['heart','lung'],resilience:['bone','muscle'],regulation:['brain','immune']};
const complete=(m,a,n)=>m.open.includes(a+'-axis')&&Array.from({length:4},(_,j)=>a+'-channel-'+(j+1)).every(k=>m.open.includes(k))&&Array.from({length:Math.min(n,12)},(_,j)=>a+'-node-'+(j+1)).every(k=>m.open.includes(k))&&Array.from({length:n},(_,j)=>a+'-locus-'+(j+1)).every(k=>m.open.includes(k));
const integrated=(m,pair)=>pair.every(k=>m.integrated?.includes(k));
// The congenital bloodline can coordinate an extra modified organ pair
// without rewriting the ordinary integrated pair or its attainment proof.
const parallelEligible=(s,a,l,m,mode)=>m.proofs.length>=8&&own(modes,mode)&&!integrated(m,modes[mode])&&modes[mode].every(k=>m.modifications?.includes(k))&&innateGenesis(s,a,l,'primordial-adaptive-bloodline','adaptation');
const adaptationLive=(s,x,seconds=0)=>!!x&&x.uses>0&&x.until>s.time&&x.until-s.time>=seconds;
const functional=(s,a,mode)=>modes[mode].every(k=>!s.actors[a].living.health.injuries.some(i=>i.site===k));
export function withIntermediateTransmutation(l){if(l.maxStage!==5)throw Error('invalid intermediate Genesis builder');return {...structuredClone(l),maxStage:9};}
export function intermediateReady(l,m,n){
 if(n===6)return Object.keys(organAxes).some(k=>complete(m,organAxes[k],8));
 if(n===7)return complete(m,'cellular',12)&&complete(m,'metabolic',12)&&Object.values(organAxes).filter(a=>complete(m,a,8)).length>=2;
 if(n===8)return complete(m,'regenerative',12)&&complete(m,'immune',12)&&m.integrated?.length===2;
 if(n===9)return complete(m,'endocrine',16)&&complete(m,'integrative',16)&&!!m.adaptationProof;
 return false;
}
export function validIntermediateTransmutation(s,a,l,m){
 const r=m.proofs.length;
 if(l.maxStage<9)return !['modifications','integrated','adaptation','parallelAdaptation','adaptationProof','refinement'].some(k=>own(m,k));
 const mods=m.modifications;
 if(own(m,'modifications')&&(r<6||!Array.isArray(mods)||!mods.length||mods.length>6||new Set(mods).size!==mods.length||!mods.every(k=>own(organAxes,k)&&complete(m,organAxes[k],8))))return false;
 if(r>=6&&!mods?.length)return false;
 if(own(m,'integrated')&&(r<7||!Array.isArray(m.integrated)||m.integrated.length!==2||new Set(m.integrated).size!==2||!m.integrated.every(k=>mods?.includes(k))))return false;
 if(r>=7&&!m.integrated)return false;
 if(own(m,'adaptation')){const x=m.adaptation;if(r<7||!only(x,['mode','until','uses'])||!own(modes,x.mode)||!integrated(m,modes[x.mode])||!int(x.until,1,MAX)||x.until-s.time>90||!int(x.uses,0,3))return false;}
 if(own(m,'parallelAdaptation')){const x=m.parallelAdaptation;if(!only(x,['mode','until','uses'])||!parallelEligible(s,a,l,m,x.mode)||!int(x.until,1,MAX)||x.until-s.time>90||!int(x.uses,0,3))return false;}
 if(own(m,'adaptationProof')&&(r<8||!own(modes,m.adaptationProof)||!integrated(m,modes[m.adaptationProof])))return false;
 if(r>=8&&!m.adaptationProof)return false;
 if(own(m,'refinement')&&(r<9||!own(refinements,m.refinement)||!integrated(m,refinements[m.refinement])))return false;
 return r<9||!!m.refinement;
}
export const intermediateKinds=['modify-organ','integrate-systems','activate-adaptation','refine-constitution'];
export function validateIntermediateTarget(l,p){
 const base=['law','kind','seconds','dc','subject'];
 const ok=l.maxStage>=9&&p.seconds>=6&&(p.kind==='modify-organ'?only(p,base)&&own(organAxes,p.subject):p.kind==='integrate-systems'?only(p,[...base,'other'])&&own(organAxes,p.subject)&&own(organAxes,p.other)&&p.subject!==p.other:p.kind==='activate-adaptation'?only(p,base)&&own(modes,p.subject):p.kind==='refine-constitution'&&only(p,base)&&own(refinements,p.subject));
 if(!ok)throw Error('invalid intermediate Genesis target');
}
export function prepareIntermediateTransmutation(s,q,t,l,m,plan,spend,ready,consume){
 const a=q.actorId,p=t.transmutation,k=p.kind,r=m.proofs.length,gate=n=>r>=n-1&&(r>=n||ready(l,m,n)),bad={reason:'genesis-capability'},h=s.actors[a].living.health;
 if(l.maxStage<9)return bad;
 const material=(n)=>consume(l.substrate,n);
 const healthy=organ=>!h.injuries.some(i=>i.site===organ);
 if(k==='modify-organ'){
 if(!gate(6)||m.modifications?.includes(p.subject)||!complete(m,organAxes[p.subject],8)||!healthy(p.subject))return bad;
 const item=material(4);return !item?{reason:'substrate'}:spend(16,4,7,{consume:item,modify:p.subject,proof:r===5?'modification':null,action:{...plan.action,cost:6}});}
 if(k==='integrate-systems'){
 if(r!==6||!gate(7)||m.integrated||![p.subject,p.other].every(k=>m.modifications?.includes(k)&&healthy(k)))return bad;
 const item=material(5);return !item?{reason:'substrate'}:spend(20,5,8,{consume:item,integrate:[p.subject,p.other],proof:'integration',action:{...plan.action,cost:8}});}
 if(k==='activate-adaptation'){
 const primary=integrated(m,modes[p.subject]),parallel=!primary&&parallelEligible(s,a,l,m,p.subject),slot=parallel?'parallelAdaptation':'adaptation';
 if(!gate(8)||!primary&&!parallel||!modes[p.subject].every(healthy)||adaptationLive(s,m[slot])||s.time>MAX-p.seconds-90)return bad;
 return spend(12,3,5,{[slot]:{mode:p.subject,uses:3,until:s.time+p.seconds+90},action:{...plan.action,cost:4}});}
 if(k==='refine-constitution'){
 if(r!==8||!gate(9)||m.refinement||!integrated(m,refinements[p.subject])||!refinements[p.subject].every(healthy))return bad;
 const item=material(8);return !item?{reason:'substrate'}:spend(28,8,10,{consume:item,refine:p.subject,proof:'refinement',action:{...plan.action,cost:12}});}
 return bad;
}
export function applyIntermediateTransmutation(m,p){
 if(p.modify)(m.modifications??=[]).push(p.modify);
 if(p.integrate)m.integrated=[...p.integrate];
 if(p.adaptation)m.adaptation={...p.adaptation};
 if(p.parallelAdaptation)m.parallelAdaptation={...p.parallelAdaptation};
 if(p.refine)m.refinement=p.refine;
}
// Every passive effect requires that the modified organ remains functional.
export function biologicalEffects(s,a,m){const h=s.actors[a].living.health,has=k=>m.modifications?.includes(k)&&!h.injuries.some(i=>i.site===k),pair=(p)=>integrated(m,p)&&p.every(has);
 return {nutrition:(has('lung')?1:0)+(m.refinement==='endurance'&&pair(refinements.endurance)?2:0)+(m.hereditary==='endurance'&&pair(refinements.endurance)?2:0),
 charge:(has('heart')?1:0)+(m.refinement==='endurance'&&pair(refinements.endurance)?2:0)+(m.hereditary==='endurance'&&pair(refinements.endurance)?2:0),
 regulation:(has('immune')?1:0)+(m.refinement==='regulation'&&pair(refinements.regulation)?2:0)+(m.hereditary==='regulation'&&pair(refinements.regulation)?2:0),
 comprehension:has('brain')?2:0,heal:(has('muscle')?2:0),kinetic:has('bone')?2:0,
 metabolicDiscount:pair(refinements.endurance)?1:0,regulatoryDiscount:pair(refinements.regulation)?1:0,
 resilience:(m.refinement==='resilience'&&pair(refinements.resilience)?4:0)+(m.hereditary==='resilience'&&pair(refinements.resilience)?4:0)};}
export function prepareBiologicalProtection(s,a,t,seconds){const m=s.transmutation?.[a],l=m&&s.transmutationLaws[m.law];
 if(!l||l.maxStage<9||!s.actors[a]?.living||s.actors[a].living.health.hp===0||s.actors[a].location!==t.location)return null;
 const usable=x=>adaptationLive(s,x,seconds)&&functional(s,a,x.mode)&&m.gcu>=2&&m.metabolic>=1&&m.strain<l.strain?x.mode:null;
 const adapt=usable(m.adaptation),parallel=usable(m.parallelAdaptation);
 const b=biologicalEffects(s,a,m),natural=m.proofs.length>=3&&innateGenesis(s,a,l,'primordial-adaptive-bloodline','adaptation');return adapt||parallel||b.kinetic||b.resilience||natural?{adapt,...(parallel?{parallelAdapt:parallel}:{}),kinetic:b.kinetic,resilience:b.resilience,...(natural?{natural:true}:{})}:null;
}
export function applyBiologicalProtection(s,a,p,physical,success,scene={}){if(!p||!physical)return {plan:physical};const k=success?'onSuccess':'onFailure',e=physical[k],m=s.transmutation[a],l=s.transmutationLaws[m.law];if(!e?.damage)return {plan:physical};
 // Prepared protection is an upper bound, not a promise that damaged
 // organs or an expired adaptation are still functional at contact.
 const current=biologicalEffects(s,a,m),h=s.actors[a].living.health;
 const available={...m,gcu:m.gcu-(p.committedGcu??0),metabolic:m.metabolic-(p.committedMetabolic??0),strain:m.strain+(p.committedStrain??0)};
 let absorb=e.damageKind==='kinetic'?Math.min(e.damage,Math.min(p.kinetic,current.kinetic)+Math.min(p.resilience,current.resilience)):0,adapted=false,cost={gcu:2,metabolic:1,strain:1};
 const selected=p.adapt===e.damageKind?m.adaptation:p.parallelAdapt===e.damageKind?m.parallelAdaptation:null;
 if(selected?.mode===e.damageKind&&e.damage>absorb&&selected.uses>0&&selected.until>=s.time&&h.hp>0&&!s.lifecycles?.[a]?.death&&functional(s,a,selected.mode)&&available.gcu>=2&&available.metabolic>=1&&available.strain<l.strain){
 const combat=s.embodiedAscension===true&&scene.combatImpact===true;
 const remaining=e.damage-absorb,base=8+genesisAdaptationBonus(s,a,l,m);
 const residual=combat?applyIntrinsicDurability(s,a,scene,{...physical,[k]:{...e,damage:remaining}},success).plan[k].damage:remaining;
 const refined=refinedAdaptation(s,a,l,available,remaining,base,combat,residual);
 if(refined&&(!refined.absorbed||selected.until<s.time||s.lifecycles?.[a]?.death||s.actors[a].living.health.hp<=0))return absorb?{plan:{...physical,[k]:{...e,damage:e.damage-absorb}},report:{absorbed:absorb}}:{plan:physical};
 if(refined)cost=refined;
 absorb+=refined?refined.absorbed:Math.min(e.damage-absorb,base);m.gcu-=cost.gcu;m.metabolic-=cost.metabolic;m.strain+=cost.strain;selected.uses--;adapted=true;
 if(selected===m.adaptation&&m.proofs.length===7&&intermediateReady(l,m,8)&&m.study.adaptation===(l.studyRequirements?.adaptation??l.study)){m.proofs.push('adaptation');m.adaptationProof=selected.mode;}
 }
 // A congenital response to actual contact spends existing native resources,
 // without recording conventional integrated adaptation proof. Kinetic and
 // magical responses require the corresponding functional ordinary organs;
 // environmental adaptation retains its original cellular response.
 let naturalReport;
 const channel=e.damageKind,congenitalChannel=channel==='environment'||(['kinetic','magical'].includes(channel)&&modes[channel].every(k=>!h.injuries.some(i=>i.site===k)));
 if(!adapted&&p.natural&&congenitalChannel&&h.hp>0&&!s.lifecycles?.[a]?.death&&innateGenesis(s,a,l,'primordial-adaptive-bloodline','adaptation')&&m.proofs.length>=3&&available.gcu>=2&&available.metabolic>=1&&available.strain<l.strain){
  const n=Math.min(Math.floor((e.damage-absorb)/2),8+Math.floor(m.proofs.length/3),available.gcu*4,available.metabolic*8);
  if(n>0){const gcu=Math.max(2,Math.ceil(n/4)),metabolic=Math.ceil(n/8);m.gcu-=gcu;m.metabolic-=metabolic;m.strain++;absorb+=n;naturalReport={natural:true,gcuDelta:-gcu,metabolicDelta:-metabolic,strainDelta:1};}
 }
 return absorb?{plan:{...physical,[k]:{...e,damage:e.damage-absorb,...(scene.combatImpact&&absorb===e.damage?{injury:undefined,fatal:false}:{})}},report:{absorbed:absorb,...naturalReport,...(adapted?{adaptation:selected.mode,gcuDelta:-cost.gcu,metabolicDelta:-cost.metabolic,strainDelta:cost.strain,remaining:selected.uses,stage:m.proofs.length}:{})}}:{plan:physical};
}
export function intermediateTransmutationView(s,a,l,m){return l.maxStage>=9?{modifications:[...(m.modifications??[])],integrated:[...(m.integrated??[])],...(m.adaptation?{adaptation:{...m.adaptation,active:m.adaptation.until>s.time&&m.adaptation.uses>0}}:{}),...(m.parallelAdaptation?{parallelAdaptation:{...m.parallelAdaptation,active:adaptationLive(s,m.parallelAdaptation)&&functional(s,a,m.parallelAdaptation.mode)}}:{}),...(m.adaptationProof?{adaptationProof:m.adaptationProof}:{}),...(m.refinement?{acquiredRefinement:m.refinement}:{}),biologicalEffects:biologicalEffects(s,a,m)}:{};}
