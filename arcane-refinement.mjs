import {fundedInterception,applyIntrinsicDurability} from './native-durability.mjs';
// Optional Arcane refinement: actual shared mana, distinct spell grammar and paid barriers.
const own=(o,k)=>!!o&&Object.hasOwn(o,k),only=(o,ks)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>ks.includes(k)),int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
const profiles={F:[100,0,0],E:[110,3,2],D:[125,5,4],C:[145,8,6],B:[170,12,9],A:[200,16,12],S:[250,20,16],SS:[300,25,20]};
const profile=g=>profiles[g]??profiles.F;
const band=c=>c<3?1:c<6?2:c<9?3:c<12?5:c<15?8:c<18?12:c<20?16:20;
// Completed mana-circuit stages reshape the body and enlarge shared mana
// and paid delivery. Neither is an enrollment bonus.
// Ignition is attained circuit architecture, not mere enrollment. Each
// early circle now materially develops the body; retain the advanced curve.
const arcaneBody=[2,4,8,16,32,64,128,256,384,768,1280,1920,2688,3584,4608,5760,7040,8448,9984,11648,13440];
const arcaneFlow=[1,2,3,4,5,6,8,10,12,14,16,20,24,32,40,48,56,64,72,80,96];
export function arcaneBodyScale(s,l,m){return s?.embodiedAscension===true&&l?.refinementLaw&&m?.open?.includes('core')&&m.circle>=0?arcaneBody[m.circle]??null:null;}
export function arcaneAscension(s,l,m){return arcaneBodyScale(s,l,m)!==null?arcaneFlow[m.circle]??1:1;}
export function withArcaneRefinement(l){if(!l.apex||own(l,'refinementLaw'))throw Error('Arcane refinement requires a fresh complete law');return {...structuredClone(l),refinementLaw:{version:1}};}
export function validateArcaneRefinementLaw(l){if(own(l,'refinementLaw')&&(!l.apex||!only(l.refinementLaw,['version'])||l.refinementLaw.version!==1))throw Error('invalid Arcane refinement law');}
export const refinedManaCapacity=(l,m,n,g)=>l.refinementLaw&&m.circle>=0?Math.floor(n*band(m.circle)*profile(g)[0]/100):n;
export const refinedCirculation=(l,m,gain,cap)=>l.refinementLaw?Math.min(gain*band(m.circle),m.circle>=6?Math.max(1,Math.floor(cap/8)):cap):gain;
export function refinedSpellCost(l,p,r,cost,g){return l.refinementLaw&&!p.sustained&&!r.field&&!r.manifestation&&!r.origin?Math.max(1,Math.ceil(cost*(100-profile(g)[1])/100)):cost;}
export const barrierCapacity=(m,s,l)=>(40+20*m.circle)*Math.max(1,Math.floor(band(m.circle)/2))*arcaneAscension(s,l,m);
const circuit='heavens-perfect-circuit';
const perfectCircuit=(s,a,l,m)=>m.circle>=8&&l.identity?.traits[circuit]?.gift==='circuit'&&l.identity.traits[circuit].architecture?.stages.length===2&&m.architecture?.[circuit]===2&&s?.actors[a]?.living?.development?.constitutions?.some(c=>c.id===circuit&&c.nativeLaw==='arcane-v1'&&c.expression==='expressed');
export const barrierKinds=['form-mana-barrier','dismiss-mana-barrier','reweave-mana-barrier'];
export function validateBarrierTarget(l,p){if(!l.refinementLaw||!only(p,['law','kind','seconds','dc'])||!barrierKinds.includes(p.kind)||p.kind==='reweave-mana-barrier'&&!l.identity?.traits[circuit]?.architecture)throw Error('invalid mana barrier target');}
export function validateBarrier(l,m,time,s){if(!own(m,'barrier'))return;const b=m.barrier;if(!l.refinementLaw||m.circle<2||!only(b,['until','remaining'])||!int(b.until,1,Number.MAX_SAFE_INTEGER)||b.until-time>300||!int(b.remaining,0,barrierCapacity(m,s,l)))throw Error('invalid mana barrier state');}
const active=(m,time)=>!!m.barrier&&m.barrier.until>=time&&m.barrier.remaining>0;
export function prepareBarrier(l,m,p,time,s,a){if(!l.refinementLaw||m.circle<2||!m.stability)return {reason:'arcane-capability'};if(p.kind==='dismiss-mana-barrier')return m.barrier?{cost:0}:{reason:'arcane-capability'};if(p.kind==='reweave-mana-barrier'){if(!perfectCircuit(s,a,l,m)||!active(m,time)||m.barrier.until-time<p.seconds||m.barrier.remaining>=barrierCapacity(m,s,l))return {reason:'arcane-capability'};const gain=Math.min(barrierCapacity(m,s,l)-m.barrier.remaining,Math.max(1,Math.floor(barrierCapacity(m,s,l)/4)));return {cost:gain*3,gain};}if(active(m,time)||time>Number.MAX_SAFE_INTEGER-p.seconds-300)return {reason:'arcane-capability'};return {cost:(12+4*m.circle)*Math.floor(Math.sqrt(arcaneAscension(s,l,m)))};}
export function applyBarrier(m,p,time,gain=0,s,l){if(p.kind==='reweave-mana-barrier'){m.barrier.remaining+=Math.min(gain,barrierCapacity(m,s,l)-m.barrier.remaining);return {...m.barrier};}if(p.kind==='dismiss-mana-barrier'){delete m.barrier;return {dismissed:true};}m.barrier={until:time+300,remaining:barrierCapacity(m,s,l)};return {...m.barrier};}
const grade=(s,a,f)=>s.actors[a]?.living?.development?.potential?.find(g=>g.disciplines.includes('arcane-'+f))?.profile??s.actors[a]?.living?.development?.potential?.find(g=>g.disciplines.includes('arcane'))?.profile;
export const barrierPercent=(m,g)=>Math.min(75,25+2*m.circle+profile(g)[2]);
export function applyManaBarrier(s,a,t,plan,success,g){const m=s.arcane?.[a],l=s.arcaneLaws?.[m?.law],e=success?plan?.onSuccess:plan?.onFailure,actor=s.actors[a];if(!l?.refinementLaw||!active(m,s.time)||!m.stability||t.arcane||s.lifecycles?.[a]?.death||!(actor?.living?.health.hp>0)||e?.damageKind!=='magical'||!e.damage)return {plan};// An embodied practitioner need not fund protection for contact already
 // stopped by intact native anatomy. Preview the existing intrinsic owner
 // without mutation; retain ordinary barrier strength for meaningful output
 // and let that owner settle the remaining impact once as usual.
 // A territorial barrier protects the landscape, not the practitioner's
 // body. Their personal circuit resilience cannot absorb regional output.
 const residual=s.embodiedAscension===true&&t.combatImpact===true&&!t.regionalProtection?applyIntrinsicDurability(s,a,t,plan,success).plan[success?'onSuccess':'onFailure'].damage:e.damage;
 // Stored barrier capacity is not the same as currently controllable interception.
 const funded=Math.min(m.barrier.remaining,Math.floor(Math.max(0,actor.mana-(t.committedContactMana??0))/2));
 const controllable=s.embodiedAscension===true&&t.combatImpact===true&&!t.regionalProtection?Number(BigInt(funded)*BigInt(Math.min(m.stability,l.stability))/BigInt(l.stability)):funded;
 const absorbed=Math.min(residual,fundedInterception(e.damage,barrierPercent(m,g??grade(s,a,'resilience')),controllable,t.combatImpact===true&&m.circle>=10));if(absorbed<=0)return {plan};actor.mana-=absorbed*2;m.barrier.remaining-=absorbed;return {plan:{...plan,[success?'onSuccess':'onFailure']:{...e,damage:e.damage-absorbed,...(absorbed===e.damage?{injury:undefined,fatal:false}:{})}},report:{absorbed,manaSpent:absorbed*2,remaining:m.barrier.remaining}};}
// Successful applied formula experiments improve a component's study, not circle evidence.
// The cast spell must already be proven; the new principle is a different, compatible extension.
export function validateArcaneExperiments(s){for(const t of Object.values(s.targets)){if(!own(t,'arcaneExperiment'))continue;const e=t.arcaneExperiment,u=t.arcaneUse,p=s.arcaneSpells?.[u?.spell],l=s.arcaneLaws?.[p?.law],m=s.arcane?.[t.context?.actorId],d=l?.principles[e?.principle];if(!only(e,['principle','intensity'])||!l?.refinementLaw||!p||!m||m.law!==p.law||!d||d.kind!=='modifier'||p.components.includes(e.principle)||!int(e.intensity,1,10)||!int(t.context?.uses,0,1)||u.field||u.manifestation||u.origin||p.sustained||t.martialFeat||t.martialTrial||t.soulInsight)throw Error('invalid Arcane experiment');}}
export function prepareExperiment(s,q,t,learning){if(!t.arcaneExperiment)return null;const e=t.arcaneExperiment,p=s.arcaneSpells[t.arcaneUse.spell],m=s.arcane?.[q.actorId],l=s.arcaneLaws?.[m?.law],d=l?.principles[e.principle];if(q.intent!=='attempt'||t.context?.actorId!==q.actorId||t.context.uses!==1||!l?.refinementLaw||!m.spells[t.arcaneUse.spell]?.proven||!m.stability||!d||m.circle<d.minimum||!p||p.law!==m.law||(m.study[e.principle]??0)>=d.study)return {reason:'arcane-capability'};return {principle:e.principle,gain:Math.min(d.study-(m.study[e.principle]??0),e.intensity*learning)};}
export function applyExperiment(s,q,p,success,resolution={}){
 if(!p||s.lifecycles?.[q.actorId]?.death||!(s.actors[q.actorId]?.living?.health.hp>0))return null;
 const near=!success&&!resolution.interrupted&&Number.isSafeInteger(resolution.total)&&Number.isSafeInteger(resolution.dc)&&resolution.dc-resolution.total>=1&&resolution.dc-resolution.total<=5;
 if(!success&&!near)return null;
 const m=s.arcane[q.actorId],t=s.targets[q.targetId],l=s.arcaneLaws[m.law];if(!m.stability||t.context.uses!==0||t.progress!==(success?1:0))return null;
 const n=Math.min(success?p.gain:Math.max(1,Math.floor(p.gain/3)),l.principles[p.principle].study-(m.study[p.principle]??0)-(success?0:1));
 if(n<=0)return null;m.study[p.principle]=(m.study[p.principle]??0)+n;
 return {principle:p.principle,gain:n,study:m.study[p.principle],...(!success?{learnedFromFailure:true}:{})};
}
export function arcaneRefinementView(l,m,time,g,cast,resilience){return l.refinementLaw?{enduranceRefinement:{circleFactor:band(m.circle),...(m.assessed?{capacityPercent:profile(g)[0],ordinarySpellDiscount:profile(cast)[1],barrierPercent:barrierPercent(m,resilience)}:{}),...(m.barrier?{barrier:{...m.barrier,active:active(m,time)}}:{})}}:{};}
