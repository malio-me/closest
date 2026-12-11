import {scopeContains,scopeLeaves,terrainCondition,worldAnnihilated} from './world-scope.mjs';
import {embodiedCapability} from './native-durability.mjs';
import {appliedTechniqueBenefit} from './martial-mastery.mjs';
import {aptitudeGrade,martialTraitBonuses,innateMartialGift} from './martial-identity.mjs';
import {architectureTechniqueCost} from './martial-architecture.mjs';
import {weaponTransfer} from './martial-supreme.mjs';
import {apexStudyAllowed,apexUse} from './martial-apex.mjs';
import {embodimentStudyAllowed,embodimentUseAllowed} from './martial-embodiment.mjs';
// Advanced martial anatomy and techniques build on the existing Vital Force owner.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const int=(x,min=0,max=1000000)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const ids=x=>Array.isArray(x)&&x.every(id)&&new Set(x).size===x.length;
const empty=()=>({refined:{},sea:false,techniques:{}});
// This profile belongs only to the personal blade expression, not to other manifestations.
export const bladeConceptEffects=['sweep','ward','sever','hunger','binding','displacement','redirection'];
const conceptCosts={sweep:12,ward:12,sever:16,hunger:20,binding:18,displacement:22,redirection:24};
export function bladeConceptCost(s,t){const c=t.bladeConcept;return c?.effect==='concord'?Math.max(12,...(c.components??[]).map(k=>conceptCosts[s.martialTechniques[k]?.bladeConcept?.effect]??12)):conceptCosts[c?.effect]??12;}
export function validBodyForm(x){return only(x,['focus','appearance','evolves','response'])&&['guard','stride'].includes(x.focus)&&(!own(x,'evolves')&&!own(x,'response')||x.focus==='guard'&&id(x.evolves)&&x.response==='stride')&&typeof x.appearance==='string'&&x.appearance.trim().length>0&&x.appearance.length<=240;}
export function bladeProfile(v,t){
 // A body-bound expression channels finite pulses, not a complement
 // of weapons. Its passive reinforcement is specialised below.
 if(t?.bodyForm?.evolves)return v?.bladeDevelopment==='mature'?{stage:'Mature',count:24,cost:180,duration:300,volley:1}:v?.bladeDevelopment==='developed'?{stage:'Developed',count:12,cost:220,duration:180,volley:1}:{stage:v?.bladeRefined?'Emerging · Stabilised':'Evolved',count:3,cost:18,duration:60,volley:1};
 if(t?.bodyForm)return v?.bladeDevelopment==='mature'?{stage:'Mature',count:24,cost:160,duration:300,volley:1}:v?.bladeDevelopment==='developed'?{stage:'Developed',count:12,cost:200,duration:180,volley:1}:{stage:v?.bladeRefined?'Emerging · Stabilised':'Emerging',count:3,cost:v?.bladeRefined?10:12,duration:v?.bladeRefined?90:60,volley:1};
 if(t?.bladeConcept?.form?.kind==='reliquary')return {stage:'Transformed',count:4,cost:220,duration:180,volley:1};if(t?.bladeConcept)return t.bladeConcept.effect==='concord'?{stage:'Ultimate',count:2*t.bladeConcept.components.length,cost:90*t.bladeConcept.components.length,duration:180,volley:1}:{stage:'Evolved',count:2,cost:t.bladeConcept.effect==='redirection'?150:t.bladeConcept.effect==='displacement'?140:t.bladeConcept.effect==='binding'?130:t.bladeConcept.effect==='hunger'?120:t.bladeConcept.effect==='sever'?110:100,duration:120,volley:1};return v?.bladeDevelopment==='mature'?{stage:'Mature',count:1000,cost:160,duration:300,volley:6}:v?.bladeDevelopment==='developed'?{stage:'Developed',count:1000,cost:200,duration:180,volley:10}:{stage:v?.bladeRefined?'Emerging · Stabilised':'Emerging',count:5,cost:v?.bladeRefined?8:10,duration:v?.bladeRefined?90:60,volley:1};}
export function bladeConceptAllows(s,t,effect){const c=t?.bladeConcept;if(c?.form?.kind==='reliquary')return effect==='ward';return c?.effect===effect||c?.effect==='concord'&&Array.isArray(c.components)&&c.components.some(k=>s.martialTechniques[k]?.bladeConcept?.effect===effect);}
export function bladeConceptReady(s,a,t){const m=s.martial?.[a],c=t?.bladeConcept;if(!c)return true;return m?.depth?.techniques[c.parent]?.bladeDevelopment==='mature'&&m.mc01?.embodiment?.includes(c.effect==='concord'?'manifestation':'intent')&&(c.effect!=='concord'||Array.isArray(c.components)&&c.components.every(k=>m.depth.techniques[k]?.proven&&m.depth.techniques[k]?.bladeWitness===true));}
export function witnessBladeConcept(s,a,k,effect){const t=s.martialTechniques?.[k],v=s.martial?.[a]?.depth?.techniques[k];if(t?.personalBlade===a&&t.bladeConcept?.effect===effect&&v?.proven)v.bladeWitness=true;}
export function bladeApplication(s,a,k,application){const m=s.martial?.[a],v=m?.depth?.techniques[k],t=s.martialTechniques?.[k];if(t?.bladeConcept?.form?.kind==='reliquary')return t.personalBlade===a&&v?.proven&&application==='intent'&&bladeConceptReady(s,a,t);return s.martialTechniques?.[k]?.personalBlade===a&&v?.proven&&!s.martialTechniques[k].bladeConcept&&(application==='strike'||application==='projection'&&v.bladeRefined&&m.mc01?.embodiment?.includes('external')||application==='intent'&&v.bladeDevelopment==='mature'&&m.mc01?.embodiment?.includes('intent'));}
// A transformed fusion no longer carries its component attacks. It
// retains only actual intercepted force in one finite chamber, then
// spends that reserve on a separately paid intent strike.
export const reliquaryLimit=1000000;
export function validBladeForm(s,c){return c?.effect==='concord'&&only(c.form,['kind','appearance'])&&c.form.kind==='reliquary'&&typeof c.form.appearance==='string'&&c.form.appearance.trim().length>0&&c.form.appearance.length<=240&&Array.isArray(c.components)&&['ward','redirection'].every(effect=>c.components.some(k=>s.martialTechniques[k]?.bladeConcept?.effect===effect));}
export function captureBladeForce(s,a,k,absorbed,capacity){
 const t=s.martialTechniques?.[k],m=s.martial?.[a],b=bladeExpression(m,k);
 if(t?.personalBlade!==a||!validBladeForm(s,t.bladeConcept)||!b||!bladeOccupied(s,a,b)||b.remaining<1||b.captured||!Number.isSafeInteger(absorbed)||absorbed<1||!Number.isSafeInteger(capacity)||capacity<1||!s.actors[a]?.living?.health.hp)return null;
 const retained=Math.min(absorbed,capacity,reliquaryLimit);b.captured=retained;return {technique:k,retained,stored:retained};}
// Developed applications remain techniques of one manifestation, with
// a single physical deployment ledger and expiry. Standalone historical
// concepts retain their existing semantics; only explicit applications share.
export function bladeApplicationParent(s,k){const c=s.martialTechniques?.[k]?.bladeConcept;return c?.shared===true?c.parent:k;}
export function bladeDeployment(s,m,k){return bladeExpression(m,bladeApplicationParent(s,k));}
export function bladeExpressions(m){return [m?.personalBlades,...(m?.parallelBlades??[])].filter(Boolean);}
// Surrounding condensed intent supports ordinary paid kinetic methods.
// Existing specialised blade applications retain their own costs and effects.
export function bladeManifestationPresence(s,a,seconds=0,purpose='offense'){
 const m=s.martial?.[a];
 if(s.embodiedAscension!==true||!m?.awake||!s.actors[a]?.living?.health?.hp)return null;
 const candidates=bladeExpressions(m).filter(b=>b.remaining>0&&b.location===s.actors[a].location&&b.until>s.time&&b.until-s.time>=seconds&&!s.martialTechniques[b.technique]?.bladeConcept&&(s.martialTechniques[b.technique]?.bodyForm||['developed','mature'].includes(m.depth?.techniques[b.technique]?.bladeDevelopment)));
 const presences=candidates.map(b=>{
  const mature=m.depth.techniques[b.technique].bladeDevelopment==='mature';
  const fullness=Math.min(1,b.remaining/Math.max(1,bladeProfile(m.depth.techniques[b.technique],s.martialTechniques[b.technique]).count));
  const method=s.martialTechniques[b.technique],form=method.bodyForm;
  if(form){const developed=m.depth.techniques[b.technique].bladeDevelopment==='developed',strength=mature?120:developed?65:25,guard=form.focus==='guard'&&!b.turned;return {foundation:b.technique,stage:bladeProfile(m.depth.techniques[b.technique],method).stage,bodyForm:structuredClone(form),activeFocus:guard?'guard':'stride',control:0,outputPercent:0,kineticEvasion:0,motionPercent:guard?0:Math.floor(strength*fullness),structuralPercent:guard?Math.floor(strength*fullness):0,until:b.until};}
  // Demonstrated techniques refine the same condensed intent. Learning
  // without actual contact grants nothing; separate conceptual blades
  // never contribute to this foundation's inherent reinforcement.
  const witnessed=new Set(Object.entries(m.depth.techniques).filter(([k,v])=>{const t=s.martialTechniques[k];return v.bladeWitness===true&&t?.personalBlade===a&&t.bladeConcept?.shared===true&&t.bladeConcept.parent===b.technique;}).map(([k])=>s.martialTechniques[k].bladeConcept.effect));
  const count=effects=>effects.filter(k=>witnessed.has(k)).length;
  return {foundation:b.technique,stage:mature?'Mature':'Developed',control:Math.ceil(((mature?5:3)+count(['binding','sever']))*fullness),outputPercent:Math.ceil(((mature?18:10)+4*count(['sweep','hunger']))*fullness),kineticEvasion:Math.ceil(((mature?8:4)+2*count(['ward','redirection']))*fullness),motionPercent:Math.floor(((mature?100:50)+20*count(['displacement']))*fullness),until:b.until};
 });
 const priority=x=>purpose==='resistance'?(x.structuralPercent??x.motionPercent):purpose==='motion'?x.motionPercent:x.outputPercent;
 return presences.sort((x,y)=>priority(y)-priority(x)||y.outputPercent-x.outputPercent||y.control-x.control||y.kineticEvasion-x.kineticEvasion||y.motionPercent-x.motionPercent||x.foundation.localeCompare(y.foundation))[0]??null;
}
// The actual extra absorption, not an attempted attack or ordinary anatomy,
// drives this learned one-way change of bodily expression. No new energy.
export function turnBodyForm(s,a,report,baseline,committed){
 const k=report?.manifestation?.foundation,t=s.martialTechniques?.[k],b=bladeExpression(s.martial?.[a],k);
 if(t?.personalBlade!==a||!t.bodyForm?.evolves||!b||b.turned||!bladeOccupied(s,a,b)||report.absorbed<=baseline||b.remaining<=(committed?.root===k?committed.uses:0))return null;
 b.turned=true;b.remaining--;return {foundation:k,from:'guard',to:'stride',remaining:b.remaining,until:b.until};
}
// Role evidence is the actual resolved protection or accelerated arrival,
 // not the presence's activation, an inspection or a generic hit.
export function bodyRoleWitness(s,a,k,stage,until){
 const t=s.martialTechniques?.[k];
 if(t?.personalBlade!==a||!t.bodyForm)return false;
 return Object.values(s.history).some(({result:r})=>{
  const c=r.combat,ward=c?.intrinsicProtection?.manifestation,motion=c?.manifestationMotion;
  const same=x=>x?.foundation===k&&x.bodyStage===stage&&(until===undefined||x.until===until);
  return c?.hit===true&&c.opponent===a&&same(ward)&&ward.extraAbsorbed>0||
   c?.moved===true&&s.targets[c.targetId]?.context?.actorId===a&&same(motion);
 });
}
export function bodyEvolutionReady(s,a,form){
 if(!form?.evolves)return true;
 const t=s.martialTechniques?.[form.evolves],m=s.martial?.[a];
 return t?.personalBlade===a&&t.bodyForm?.focus==='guard'&&!t.bodyForm.evolves&&m?.depth?.techniques[form.evolves]?.proven&&Object.entries(m.depth.refined).some(([k,n])=>n===s.martialLaws[m.law].depth.refinement[k]);
}
export function bladeExpression(m,k){return bladeExpressions(m).find(b=>b.technique===k);}
export function bladeOccupied(s,a,b){return b.location===s.actors[a].location&&b.until>s.time&&(b.remaining>0||Object.values(s.actors).some(v=>v.location===b.location&&v.combatHold?.holder===a&&v.combatHold.phase==='bound'&&v.combatHold.until>s.time&&bladeApplicationParent(s,s.targets[v.combatHold.targetId]?.martialUse?.technique)===b.technique));}
export function bladeControlLimit(s,a){const m=s.martial?.[a],l=s.martialLaws?.[m?.law];if(!m||!l||!s.embodiedAscension)return 1;const parallel=innateMartialGift(s,a,l,'thousandfold-heavenly-meridian');return m.mc01?.embodiment?.includes('manifestation')?(parallel?3:2):parallel&&m.awake?2:1;}
export function independentBlade(s,a,k){const t=s.martialTechniques?.[k],m=s.martial?.[a],v=m?.depth?.techniques[k];return !!(t?.personalBlade===a&&(t.bodyForm&&v?.proven&&innateMartialGift(s,a,s.martialLaws[m.law],'thousandfold-heavenly-meridian')||t.bladeConcept&&t.bladeConcept.effect!=='concord'&&!t.bladeConcept.shared&&v?.bladeWitness===true&&bladeConceptReady(s,a,t)));}
export function personalBladeReceipt(s,a,k,application){const m=s.martial[a],root=bladeApplicationParent(s,k),b=bladeExpression(m,root),p=bladeProfile(m.depth.techniques[root],s.martialTechniques[root]),concept=s.martialTechniques[k].bladeConcept;if(root!==k)return {id:root,name:s.martialTechniques[root].name,stage:p.stage,developedApplication:{id:k,name:s.martialTechniques[k].name,effect:concept.effect,...(concept.appearance?{appearance:concept.appearance}:{})},remaining:b?.remaining??0,...(application?{application,until:b?.until}:{})};return {name:s.martialTechniques[k].name,stage:p.stage,...(s.martialTechniques[k].bodyForm?{bodyForm:structuredClone(s.martialTechniques[k].bodyForm),...(b&&bladeOccupied(s,a,b)?{activeFocus:b.turned?'stride':s.martialTechniques[k].bodyForm.focus}:{})}:{}),...(concept?{concept:concept.effect,...(concept.form?{form:structuredClone(concept.form),stored:b?.captured??0}:{})}:{}),remaining:b?.technique===k?b.remaining:0,...(application?{application,until:b.until}:{} )};}
export const deepKinds=['refine-pathway','form-dantian','study-technique','prove-technique'];
export function validateDepthLaw(l){
 if(l.depth===undefined)return;const d=l.depth;
 if(!only(d,['refinement','dantian'])||!rec(d.refinement)||!only(d.dantian,['requires','reserve','cost'])||!ids(d.dantian.requires)||!d.dantian.requires.length||!int(d.dantian.reserve,1)||!int(d.dantian.cost,1))throw Error('invalid dantian law');
 for(const [k,v] of Object.entries(d.refinement))if(!own(l.pathways,k)||!int(v,1))throw Error('invalid refinement benchmark');
 if(!d.dantian.requires.every(k=>own(d.refinement,k)))throw Error('invalid dantian prerequisites');
}
export function registerTechniques(s,inputs){
 if(!own(inputs,'martialTechniques'))return;const ts=s.martialTechniques??={};
 for(const [k,t] of Object.entries(inputs.martialTechniques)){if(!id(k)||own(ts,k))throw Error('duplicate martial technique');ts[k]=structuredClone(t);}
}
function tech(s,k,l){const t=own(s.martialTechniques,k)?s.martialTechniques[k]:null;return t?.law===l?t:null;}
function eligible(m,t){return m.awake&&(!t.sea||m.depth?.sea)&&t.pathways.every(k=>m.open.includes(k));}
export function validateTechniques(s){
 if(s.martialTechniques!==undefined&&!rec(s.martialTechniques))throw Error('invalid martial techniques');
 for(const [k,t] of Object.entries(s.martialTechniques??{}))if(!id(k)||!only(t,['law','name','pathways','sea','benchmark','vitalCost','modifier','applications','knowledge','personalBlade','bladeConcept','bodyForm'])||!own(s.martialLaws,t.law)||typeof t.name!=='string'||!t.name.trim()||!ids(t.pathways)||(!t.pathways.length&&!t.personalBlade)||!t.pathways.every(p=>own(s.martialLaws[t.law].pathways,p))||typeof t.sea!=='boolean'||t.sea&&!s.martialLaws[t.law].depth||!int(t.benchmark,1)||!int(t.vitalCost,1)||!int(t.modifier,1,100)||!ids(t.applications)||!t.applications.length||t.knowledge!==undefined&&(!id(t.knowledge)||!own(s.world?.facts,t.knowledge)))throw Error('invalid martial technique');
 for(const [k,t] of Object.entries(s.martialTechniques??{}))if(own(t,'personalBlade')&&(!id(t.personalBlade)||!s.actors[t.personalBlade]||!k.startsWith('original-technique-')||!s.embodiedAscension||!s.martialLaws[t.law].refinementLaw||!s.martialLaws[t.law].mc01||t.pathways.length||t.sea||(t.bladeConcept?t.benchmark!==8||t.vitalCost!==bladeConceptCost(s,t)||t.modifier!==1||t.applications.join(',')!=='projection,intent':t.benchmark!==4||t.vitalCost!==2||t.modifier!==1||t.applications.join(',')!=='strike')||t.knowledge!=='fact-'+k||!s.world?.entities[k]?.links.some(x=>x.kind==='actor'&&x.id===t.personalBlade)))throw Error('invalid personal blade foundation');
 for(const t of Object.values(s.martialTechniques??{}))if(own(t,'bodyForm')&&(!t.personalBlade||t.bladeConcept||!validBodyForm(t.bodyForm)||!bodyEvolutionReady(s,t.personalBlade,t.bodyForm)))throw Error('invalid body-bound Martial manifestation');
 for(const [k,t] of Object.entries(s.martialTechniques??{}))if(own(t,'bladeConcept')){const c=t.bladeConcept,p=s.martialTechniques[c?.parent];if(!t.personalBlade||!only(c,['parent','effect','components','form','shared','appearance'])||own(c,'shared')&&(c.shared!==true||!bladeConceptEffects.includes(c.effect)||own(c,'form')||own(c,'components'))||own(c,'appearance')&&(!c.shared||typeof c.appearance!=='string'||!c.appearance.trim()||c.appearance.length>240)||own(c,'form')&&!validBladeForm(s,c)||!id(c.parent)||p?.personalBlade!==t.personalBlade||p.bladeConcept||p.law!==t.law||![...bladeConceptEffects,'concord'].includes(c.effect)||!bladeConceptReady(s,t.personalBlade,t)||c.effect==='concord'&&(!ids(c.components)||c.components.length<2||c.components.length>bladeConceptEffects.length||new Set(c.components.map(j=>s.martialTechniques[j]?.bladeConcept?.effect)).size!==c.components.length||!c.components.every(j=>{const x=s.martialTechniques[j];return x?.personalBlade===t.personalBlade&&x.bladeConcept?.parent===c.parent&&bladeConceptEffects.includes(x.bladeConcept.effect);}))||c.effect!=='concord'&&own(c,'components'))throw Error('invalid personal blade concept');}
 for(const t of Object.values(s.targets))if(own(t,'martialUse')){const u=t.martialUse,x=tech(s,u?.technique,u?.law);if(!only(u,['law','technique','application','scope','annihilate'])||!x||(!x.applications.includes(u.application)&&!(x.personalBlade&&['projection','intent'].includes(u.application)))||!t.context||t.martial)throw Error('invalid martial application');if(own(u,'annihilate')&&(u.annihilate!==true||!own(u,'scope')||t.combat||s.worldScopes?.[u.scope]?.kind!=='world'||u.application!=='primordial'))throw Error('invalid martial annihilation');if(own(u,'scope')){const scope=s.worldScopes?.[u.scope],guard=t.combat; if(!scope||!['region','world'].includes(scope.kind)||!['worldborne','primordial'].includes(u.application)||s.martialLaws[u.law].mc01?.apex?.[u.application]?.technique!==u.technique||scope.kind==='world'&&u.application!=='primordial'||!scopeContains(s,u.scope,t.location)||t.context.seconds<12||t.context.successFacts.length||!t.context.requiresKnowledge.includes(scope.fact)||!only(t,['location','progress','context','martialUse','secret','combat'])||guard&&!(scope.kind==='region'&&guard.kind==='guard'&&guard.mode==='counter'&&guard.scaling==='native'&&guard.against==='kinetic'&&!guard.investment))throw Error('invalid geographical martial application');}}
}
export function validateDepth(s,m){
 if(m.depth===undefined)return;const d=m.depth,l=s.martialLaws[m.law];
 if(!only(d,['refined','sea','techniques'])||!rec(d.refined)||typeof d.sea!=='boolean'||!rec(d.techniques)||!m.awake)throw Error('invalid martial depth');
 for(const [k,v] of Object.entries(d.refined))if(!m.open.includes(k)||!own(l.depth?.refinement,k)||!int(v,1,l.depth.refinement[k]))throw Error('invalid pathway refinement');
 if(d.sea&&(!l.depth||!l.depth.dantian.requires.every(k=>d.refined[k]===l.depth.refinement[k])))throw Error('invalid dantian state');
 for(const [k,v] of Object.entries(d.techniques)){const t=tech(s,k,m.law);if(!t||!eligible(m,t)||!embodimentStudyAllowed(l,m,k)||!apexStudyAllowed(l,m,k)||!only(v,['practice','proven','bladeRefined','bladeDevelopment','bladeWitness'])||own(v,'bladeWitness')&&(v.bladeWitness!==true||!v.proven||!bladeConceptEffects.includes(t.bladeConcept?.effect))||own(v,'bladeDevelopment')&&(!t.personalBlade||!v.bladeRefined||!['developed','mature'].includes(v.bladeDevelopment)||!m.mc01?.embodiment?.includes('external')||v.bladeDevelopment==='mature'&&!m.mc01.embodiment.includes('intent'))||own(v,'bladeRefined')&&(v.bladeRefined!==true||!t.personalBlade||!v.proven||!Object.entries(d.refined).some(([k,n])=>n===l.depth.refinement[k]))||!int(v.practice,1,t.benchmark)||typeof v.proven!=='boolean'||v.proven&&v.practice!==t.benchmark)throw Error('invalid technique mastery');}
}
export const seaReserve=(l,m)=>m.depth?.sea?l.depth.dantian.reserve:0;
export function validateDepthTarget(s,p,l){
 if(p.kind==='refine-pathway'){if(!own(l.depth?.refinement,p.subject)||!int(p.effort,1,100)||!int(p.vitalCost,1))throw Error('invalid refinement target');}
 else if(p.kind==='form-dantian'){if(!l.depth||own(p,'subject')||own(p,'effort')||p.vitalCost!==l.depth.dantian.cost)throw Error('invalid dantian target');}
 else{const t=tech(s,p.subject,p.law);if(!t||p.vitalCost!==t.vitalCost||(p.kind==='study-technique'?!int(p.effort,1,100):own(p,'effort')))throw Error('invalid technique target');}
}
export function prepareDepth(s,m,p,learning,a){
 const d=m.depth??empty(),l=s.martialLaws[m.law];let gain=0,transfer=null,sustainedRemaining=0;
 if(!m.awake)return {reason:'martial-capability'};
 if(p.kind==='refine-pathway'){if(!m.open.includes(p.subject))return {reason:'martial-capability'};sustainedRemaining=l.depth.refinement[p.subject]-(d.refined[p.subject]??0);gain=Math.min(sustainedRemaining,p.effort*learning);if(!gain)return {reason:'benchmark-ready'};}
 else if(p.kind==='form-dantian'){if(d.sea||!l.depth.dantian.requires.every(k=>d.refined[k]===l.depth.refinement[k]))return {reason:'martial-capability'};}
 else{const t=tech(s,p.subject,m.law),v=d.techniques[p.subject];if(t.personalBlade&&(t.personalBlade!==a||!bladeConceptReady(s,a,t))||!eligible(m,t)||!embodimentStudyAllowed(l,m,p.subject)||!apexStudyAllowed(l,m,p.subject)||t.knowledge&&!s.actors[a].knowledge.includes(t.knowledge))return {reason:'martial-capability'};
  if(p.kind==='study-technique'){transfer=weaponTransfer(s,a,p.subject,p.seconds);sustainedRemaining=t.benchmark-(v?.practice??0);gain=Math.min(sustainedRemaining,p.effort*learning+(transfer?.practice??0));if(!gain)return {reason:'benchmark-ready'};}
  if(p.kind==='prove-technique'&&(v?.practice!==t.benchmark||v.proven))return {reason:'martial-capability'};
 }
 return {gain,transfer,sustainedRemaining};
}
export function applyDepth(m,p,gain){const d=m.depth??=empty();if(p.kind==='refine-pathway')d.refined[p.subject]=(d.refined[p.subject]??0)+gain;else if(p.kind==='form-dantian')d.sea=true;else if(p.kind==='study-technique'){const v=d.techniques[p.subject]??={practice:0,proven:false};v.practice+=gain;}else if(p.kind==='prove-technique')d.techniques[p.subject].proven=true;}
export function prepareTechniqueUse(s,q,t,creationWork=false){
 const u=t.martialUse;if(!u)return null;const m=s.martial?.[q.actorId],x=tech(s,u.technique,u.law);
 if(!m||m.law!==u.law||!m.depth?.techniques[u.technique]?.proven||!eligible(m,x)||!embodimentUseAllowed(s.martialLaws[m.law],m,u.technique,u.application))return {reason:'technique-capability'};
 let bladeUses=0;
 if(x.personalBlade){if(x.personalBlade!==q.actorId)return {reason:'personal-blades-inactive'};const b=bladeDeployment(s,m,u.technique),c=t.combat,v=m.depth.techniques[u.technique],profile=bladeProfile(v,x),projected=u.application!=='strike',guard=c?.kind==='guard';bladeUses=projected?profile.volley:1;
  if(x.bladeConcept?.form?.kind==='reliquary'){bladeUses=1;if(creationWork||!c||!bladeConceptReady(s,q.actorId,x)||!b||b.location!==s.actors[q.actorId].location||b.until-s.time<t.context.seconds+(guard?30:0)||b.remaining<1||c.weapon||c.investment||u.scope||!(guard&&u.application==='projection'&&c.mode==='counter'&&c.against==='kinetic'&&!c.redirect&&!b.captured||c.kind==='strike'&&u.application==='intent'&&c.damageKind==='kinetic'&&(c.reach??2)<=15&&b.captured>0))return {reason:'personal-blades-inactive'};}
  else if(x.bladeConcept&&creationWork){bladeUses=x.bladeConcept.shared?6:1;if(c||x.bladeConcept.effect!=='sever'||u.application!=='intent'||x.personalBlade!==q.actorId||!v.bladeWitness||!bladeConceptReady(s,q.actorId,x)||!b||b.location!==s.actors[q.actorId].location||b.until-s.time<t.context.seconds||b.remaining<bladeUses||u.scope)return {reason:'personal-blades-inactive'};}
  else if(x.bladeConcept){bladeUses=x.bladeConcept.shared?6:1;if(!c||!bladeConceptReady(s,q.actorId,x)||!b||b.technique!==bladeApplicationParent(s,u.technique)||b.location!==s.actors[q.actorId].location||b.until-s.time<t.context.seconds+(guard?30:c.mode==='bind-intent'?18:0)||b.remaining<bladeUses||c.weapon||c.investment||u.scope||!(guard&&bladeConceptAllows(s,x,c.redirect===true?'redirection':'ward')&&u.application==='projection'&&c.mode==='counter'&&c.against==='kinetic'||c.kind==='area'&&bladeConceptAllows(s,x,'sweep')&&u.application==='intent'&&c.damageKind==='kinetic'&&c.opponents.length<=3&&(c.reach??2)<=15||c.kind==='control'&&((c.mode==='sever-guard'&&bladeConceptAllows(s,x,'sever'))||(c.mode==='devour-vital'&&bladeConceptAllows(s,x,'hunger'))||(c.mode==='bind-intent'&&bladeConceptAllows(s,x,'binding'))||(c.mode==='displace-intent'&&bladeConceptAllows(s,x,'displacement')))&&u.application==='intent'))return {reason:'personal-blades-inactive'};}
  else if(c?.redirect||!bladeApplication(s,q.actorId,u.technique,u.application)||!b||b.technique!==u.technique||b.location!==s.actors[q.actorId].location||b.until-s.time<t.context.seconds+(guard?30:0)||b.remaining<bladeUses||(!guard&&c?.kind!=='strike')||guard&&(!v.bladeDevelopment||u.application!=='projection'||c.mode!=='counter'||c.against!=='kinetic')||(!guard&&(c.reach??2)>(u.application==='intent'?15:projected?10:2))||c.weapon||c.investment||u.scope)return {reason:'personal-blades-inactive'};
 }
 const apex=apexUse(s,q.actorId,s.martialLaws[m.law],m,u,t.context.seconds);if(apex.reason)return apex;
 const mastery=appliedTechniqueBenefit(s,q.actorId,u);const cost=Math.max(1,Math.ceil(architectureTechniqueCost(s.martialLaws[m.law],m,u.application,x.vitalCost*(bladeUses>1&&!x.bladeConcept?.shared?10:1))*(100-mastery.discount)/100));if(m.vital<cost)return {reason:'vital-force'};// Proven application benefits from actual motor coordination, without buying proof or force.
 const aptitude=aptitudeGrade(s,q.actorId,{kind:'study-technique'});const precision={F:0,E:0,D:1,C:2,B:3,A:5,S:8,SS:12}[aptitude]??0;
 const l=s.martialLaws[m.law],inherited=l.aptitudes||l.refinementLaw?martialTraitBonuses(s,q.actorId,l,{kind:'study-technique'}).control:0;
 const presence=!x.personalBlade&&!u.scope&&['strike','area','guard'].includes(t.combat?.kind)?bladeManifestationPresence(s,q.actorId,t.context.seconds):null;
 const result={technique:u.technique,cost,modifier:x.modifier+apex.modifier+mastery.modifier+precision+inherited+(presence?.control??0),...(presence?{presence}:{}),...(x.personalBlade?{personalBlade:true,bladeRoot:bladeDeployment(s,m,u.technique).technique,bladeUses,bladeApplication:u.application,...(x.bladeConcept?.form?.kind==='reliquary'&&t.combat?.kind==='strike'?{capturedForce:bladeExpression(m,u.technique).captured}:{})}:{})};
 if(!own(u,'scope'))return result;
 const a=q.actorId,scope=s.worldScopes[u.scope],guard=t.combat?.kind==='guard',force=embodiedCapability(s,a).force;
 if(s.embodiedAscension!==true||!scope||!scopeContains(s,u.scope,t.location)||!s.actors[a].knowledge.includes(scope.fact)||force<=1||!m.mc01?.apex?.completed.includes(u.application))return {reason:'technique-capability'};
 const structural=u.annihilate===true,leaves=scopeLeaves(s,u.scope),regions=leaves.filter(j=>!worldAnnihilated(s,j)&&s.actors[a].knowledge.includes(s.worldScopes[j].fact)&&(structural||guard||terrainCondition(s,j)>0));
 if(!regions.length||structural&&regions.length!==leaves.length)return {reason:'technique-capability'};
 const units=regions.length,perLeaf=cost*(structural?8:4),output=force*(structural?2:1)+10*perLeaf,stamina=Math.ceil(5*(force+9)/10)*units*(structural?2:1),paid=perLeaf*units;
 if(structural&&regions.some(j=>Math.floor(output/(100+20*s.worldScopes[j].resistance))<200+20*scope.resistance))return {reason:'technique-capability'};
 if(![output,stamina,paid].every(Number.isSafeInteger))return {reason:'overflow'};
 if(m.vital<paid)return {reason:'vital-force'};
 return {...result,cost:paid,geography:{scope:u.scope,regions,guard,output,stamina,...(structural?{annihilation:true}:{})}};

}
export function applyTechniqueUse(s,q,p){const m=s.martial[q.actorId];m.vital-=p.cost;let personal;if(p.personalBlade){const b=bladeDeployment(s,m,p.technique);b.remaining-=p.bladeUses;if(p.capturedForce)b.captured=0;personal=personalBladeReceipt(s,q.actorId,p.technique,p.bladeApplication);}return {...(p.intent?{intent:p.intent}:{technique:p.technique}),vitalDelta:-p.cost,modifier:p.modifier,...(personal?{personalManifestation:personal}:{}),...(p.presence?{manifestationPresence:p.presence}:{}),...(p.capturedForce?{capturedForceSpent:p.capturedForce}:{})};}
