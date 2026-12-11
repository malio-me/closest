import {protectedCultivationLoss} from './native-trauma.mjs';
import {martialPreparationLearning} from './martial-refinement.mjs';
import {nativeWound,restoreNativeWound} from './native-trauma.mjs';
import {validateAppliedMastery,validateMemoryTarget,prepareMemoryTransfer,applyMemoryTransfer,appliedMasteryView,prepareMasteryTrial,applyMasteryTrial} from './martial-mastery.mjs';
import {validateMartialRefinementLaw,refinedCapacity,validateLinkedOpening,prepareLinkedOpening,linkedOpeningLimit,validateMartialFeats,prepareMartialFeat,applyMartialFeat,martialRefinementView} from './martial-refinement.mjs';
import {meridians,gates,martialAscensionMultiplier} from './martial-mc01.mjs';
import {architectureKinds,validateArchitectureLaw,validateArchitectureActor,validateArchitectureTarget,prepareArchitecture,applyArchitecture,architecturePathAllowed,architectureReserve,architectureView} from './martial-architecture.mjs';
import {validateHeritageTrait} from './martial-heritage.mjs';
import {validateSupremeAccess,supremeAccess,consumeTransfer} from './martial-supreme.mjs';
import {validateIdentityLaw,validateIdentityActor,enrollAptitudes,aptitudeGrade,martialTraitBonuses as bonuses,supremeMartialReserve,supremeMartialFlow,martialInheritedPractice,activeFunctions,circulationBonus,validateGiftTarget,prepareGift,applyGift,giftReserve,identityView} from './martial-identity.mjs';
import {validateApexTechniques,validateApexWorld} from './martial-apex.mjs';
import {validateEmbodimentTechniques} from './martial-embodiment.mjs';
import {mcKinds,newMC01,mcRealm,validateMC01Law,validateMC01Actor,validateMC01Target,prepareMC01,applyMC01,mcReserve,mcView} from './martial-mc01.mjs';
import {highKinds,validateHigh,validateHighTarget,prepareHigh,applyHigh,highReserve,highView} from './martial-high.mjs';
import {deepKinds,validateDepthLaw,validateTechniques,validateDepth,seaReserve,validateDepthTarget,prepareDepth,applyDepth,bladeProfile,reliquaryLimit,personalBladeReceipt,bladeConceptReady,bladeExpressions,bladeExpression,bladeOccupied,bladeControlLimit,independentBlade,bladeManifestationPresence,bodyRoleWitness} from './martial-depth.mjs';
import {advanceHealth} from './living-actor.mjs';
// Martial anatomy is a native law, not a general CP or character-level ladder.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const int=(x,min=0,max=1000000)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const ids=x=>Array.isArray(x)&&x.every(id)&&new Set(x).size===x.length;
const tissues=['flesh','tendon','bone','marrow','organ'];
// One correlated profile per talent group. No grade imposes a realm ceiling.
const profiles={F:[1,0,400],E:[2,0,250],D:[3,1,150],C:[5,2,100],B:[8,3,60],A:[12,5,30],S:[20,8,9],SS:[32,12,1]};
const grade=(s,a)=>s.actors[a].living.development?.potential.find(g=>g.disciplines.includes('martial'))?.profile;
const profile=(s,a)=>profiles[grade(s,a)]??profiles.F;
const trait=(s,a,k)=>s.actors[a].living.development?.constitutions.find(c=>c.id===k&&c.nativeLaw==='martial-v1');
const lawFor=(s,a)=>s.martialLaws[s.martial[a].law];

export const martialCapacity=(s,a,m=s.martial[a])=>m.awake?supremeMartialReserve(s,a,lawFor(s,a),m,refinedCapacity(lawFor(s,a),lawFor(s,a).baseReserve+m.open.reduce((n,k)=>n+lawFor(s,a).pathways[k].capacity,0)+bonuses(s,a,lawFor(s,a)).reserve+seaReserve(lawFor(s,a),m)+highReserve(s,m)+mcReserve(lawFor(s,a),m)+giftReserve(lawFor(s,a),m)+architectureReserve(lawFor(s,a),m),grade(s,a)))*martialAscensionMultiplier(s,m):0;
const kinds=['condition','prove','awaken-vital','open-pathway','circulate','reinforce','awaken-trait','assess','express-gift','open-linked-pathways','transfer-weapon-memory','restore-meridian','raise-personal-blades','refine-personal-blades','develop-personal-blades','mature-personal-blades',...architectureKinds,...deepKinds,...highKinds,...mcKinds];
export const martialIntent='cultivate-martial';
function validateLaw(l){
 if(!only(l,['name','benchmarks','healthGains','baseReserve','pathways','traits','depth','mc01','aptitudes','anatomyFunctions','refinementLaw','groupedAptitude'])||l.groupedAptitude!==undefined&&(l.groupedAptitude!==true||!l.aptitudes)||typeof l.name!=='string'||!l.name.trim()||!only(l.benchmarks,tissues)||!tissues.every(k=>int(l.benchmarks[k],1))||!only(l.healthGains,tissues)||!tissues.every(k=>int(l.healthGains[k]))||!int(l.baseReserve,1)||!rec(l.pathways)||!rec(l.traits)||Object.keys(l.pathways).length>1000||Object.keys(l.traits).length>4096)throw Error('invalid martial law');
 for(const [k,r] of Object.entries(l.traits))if(!id(k)||!only(r,['learning','control','reserve','requires','gift','specialties','resistance','architecture'])||!int(r.learning,0,100)||!int(r.control,0,100)||!int(r.reserve)||!ids(r.requires)||!r.requires.every(x=>tissues.includes(x)))throw Error('invalid martial trait');
 for(const r of Object.values(l.traits))validateHeritageTrait(r);
 for(const [k,p] of Object.entries(l.pathways))if(!id(k)||!only(p,['requires','capacity','trait','architecture'])||!ids(p.requires)||!p.requires.every(x=>own(l.pathways,x))||!int(p.capacity,1)||p.trait!==undefined&&!own(l.traits,p.trait))throw Error('invalid martial pathway');
 validateMartialRefinementLaw(l);validateDepthLaw(l);validateMC01Law(l);validateIdentityLaw(l);validateArchitectureLaw(l);
 const pending=new Set(Object.keys(l.pathways)),done=new Set();while(pending.size){let moved=false;for(const k of pending)if(l.pathways[k].requires.every(x=>done.has(x))){pending.delete(k);done.add(k);moved=true;}if(!moved)throw Error('cyclic martial anatomy');}
}
// Historical creation derives existing bodily gains from the same native
// law fields that live Martial advancement uses. The actor has not trained
// in the current campaign; these are initial capacities, not rewards.
export function initializeHistoricalMartialHealth(s,a){
 const m=s.martial?.[a];if(!m)return;
 const l=lawFor(s,a),h=s.actors[a].living.health;
 let gain=m.proofs.reduce((n,k)=>n+l.healthGains[k],0);
 if(m.high?.physique)gain+=s.martialHigh[m.law].physique.hp;
 for(const k of m.mc01?.embodiment??[])gain+=l.mc01.embodiment[k].hp??0;
 for(const k of m.mc01?.apex?.completed??[])gain+=l.mc01.apex[k].hp??0;
 for(const [k,stage] of Object.entries(m.architecture??{}))gain+=l.traits[k].architecture.stages.slice(0,stage).reduce((n,b)=>n+b.hp,0);
 if(!Number.isSafeInteger(gain)||gain<0||!Number.isSafeInteger(h.maxHp+gain))throw Error('invalid historical Martial health');
 if(gain)s.actors[a].living=advanceHealth(s.actors[a].living,h.maxHp+gain,s);
}
export function validateMartial(s){
 if(s.martialLaws!==undefined&&!rec(s.martialLaws)||s.martial!==undefined&&!rec(s.martial))throw Error('invalid martial registry');
 for(const [k,l] of Object.entries(s.martialLaws??{})){if(!id(k))throw Error('invalid martial law identity');validateLaw(l);}
 for(const [a,m] of Object.entries(s.martial??{})){
  if(!own(s.actors,a)||!s.actors[a].living||!only(m,['law','training','proofs','awake','open','vital','assessed','depth','high','mc01','gifts','architecture','appliedMastery','personalBlades','parallelBlades'])||!own(s.martialLaws,m.law)||!own(profiles,grade(s,a))||!only(m.training,tissues)||!ids(m.proofs)||!ids(m.open)||typeof m.awake!=='boolean'||typeof m.assessed!=='boolean')throw Error('invalid martial actor');
  const l=lawFor(s,a);if(!tissues.every(k=>int(m.training[k],0,l.benchmarks[k]))||!m.proofs.every(k=>tissues.includes(k)&&m.training[k]>=l.benchmarks[k])||m.awake&&m.proofs.length!==tissues.length||!m.awake&&m.open.length||!int(m.vital,0,martialCapacity(s,a,m)))throw Error('invalid martial development');
  for(const k of Object.keys(m.depth?.techniques??{}))if(s.martialTechniques[k]?.personalBlade&&s.martialTechniques[k].personalBlade!==a)throw Error('invalid personal blade owner');
  if(own(m,'personalBlades')&&!rec(m.personalBlades))throw Error('invalid personal blade expression');
  if(own(m,'parallelBlades')&&(!Array.isArray(m.parallelBlades)||!m.parallelBlades.every(rec)||!m.personalBlades||m.parallelBlades.length<1||m.parallelBlades.length>2||bladeExpressions(m).length>bladeControlLimit(s,a)||new Set(bladeExpressions(m).map(b=>b.technique)).size!==bladeExpressions(m).length||!bladeExpressions(m).every(b=>independentBlade(s,a,b.technique))))throw Error('invalid parallel personal blades');
  for(const b of bladeExpressions(m)){if(s.martialTechniques?.[b.technique]?.bladeConcept?.shared||!only(b,['technique','location','until','remaining','captured','turned'])||own(b,'turned')&&(b.turned!==true||!s.martialTechniques?.[b.technique]?.bodyForm?.evolves||b.remaining>=bladeProfile(m.depth.techniques[b.technique],s.martialTechniques[b.technique]).count)||own(b,'captured')&&(s.martialTechniques?.[b.technique]?.bladeConcept?.form?.kind!=='reliquary'||!int(b.captured,0,reliquaryLimit))||s.martialTechniques?.[b.technique]?.personalBlade!==a||!m.depth?.techniques[b.technique]?.proven||!id(b.location)||!int(b.until,1,Number.MAX_SAFE_INTEGER)||b.until-s.time>bladeProfile(m.depth.techniques[b.technique],s.martialTechniques[b.technique]).duration||!int(b.remaining,0,bladeProfile(m.depth.techniques[b.technique],s.martialTechniques[b.technique]).count))throw Error('invalid personal blade expression');}
  validateDepth(s,m);validateMC01Actor(l,m);validateIdentityActor(s,a,l,m,m.mc01?mcRealm(m):0);validateArchitectureActor(s,a,l,m,m.mc01?mcRealm(m):0);
  const seen=new Set();for(const k of m.open){const p=own(l.pathways,k)?l.pathways[k]:null;if(!p||!architecturePathAllowed(m,p)||!p.requires.every(x=>seen.has(x))||p.trait&&trait(s,a,p.trait)?.expression!=='expressed')throw Error('invalid opened pathway');seen.add(k);}
 }
 validateMartialFeats(s);validateAppliedMastery(s);validateTechniques(s);validateHigh(s);validateEmbodimentTechniques(s);validateApexTechniques(s);validateApexWorld(s);
 for(const t of Object.values(s.targets))if(own(t,'martialAccess')){const r=t.martialAccess,l=s.martialLaws?.[r?.law];if(!only(r,['law','proofs','pathways','awake','realm','functions','supreme'])||!own(s.martialLaws,r.law)||!ids(r.proofs)||!r.proofs.every(k=>tissues.includes(k))||!ids(r.pathways)||!r.pathways.every(k=>own(l.pathways,k))||typeof r.awake!=='boolean'||r.functions!==undefined&&(!ids(r.functions)||!r.functions.every(k=>own(l.anatomyFunctions,k)))||r.realm!==undefined&&(!l.mc01||!int(r.realm,1,24)))throw Error('invalid martial access');validateSupremeAccess(s,t,l,r);}
 for(const t of Object.values(s.targets))if(own(t,'martial')){
  const p=t.martial,l=s.martialLaws?.[p?.law];if(!only(p,['law','kind','seconds','cost','dc','vitalCost','effort','subject','step','injury','pathways','from','application'])||!own(s.martialLaws,p.law)||!kinds.includes(p.kind)||!int(p.seconds,1)||!int(p.cost)||!int(p.dc,1,1000)||!int(p.vitalCost)||['nativePractice','nativeChallenge','travel','healthCare','social','context','profession','goods','organisation','political','estate','ascension'].some(k=>own(t,k)))throw Error('invalid martial target');
  if(['raise-personal-blades','refine-personal-blades','develop-personal-blades','mature-personal-blades'].includes(p.kind)){if(!l.refinementLaw||!l.mc01||s.martialTechniques?.[p.subject]?.law!==p.law||!s.martialTechniques[p.subject].personalBlade||p.cost!==0||p.vitalCost!==({'raise-personal-blades':10,'refine-personal-blades':6,'develop-personal-blades':200,'mature-personal-blades':160})[p.kind]||p.seconds!==({'raise-personal-blades':3,'refine-personal-blades':12,'develop-personal-blades':60,'mature-personal-blades':60})[p.kind]||Object.keys(p).some(k=>!['law','kind','seconds','cost','dc','vitalCost','subject'].includes(k)))throw Error('invalid personal blade target');continue;}
  if(p.kind==='restore-meridian'){if(!l.refinementLaw||!id(p.subject)||p.vitalCost!==12||p.cost!==4||p.seconds<8||Object.keys(p).some(k=>!['law','kind','seconds','cost','dc','vitalCost','subject'].includes(k)))throw Error('invalid meridian restoration');continue;}
  if(p.kind==='transfer-weapon-memory'){validateMemoryTarget(s,p);continue;}if(own(p,'from')||own(p,'application'))throw Error('invalid martial target fields');
  if(p.kind==='open-linked-pathways'){validateLinkedOpening(l,p,meridians,gates);continue;}if(own(p,'pathways'))throw Error('invalid martial target fields');
  if(architectureKinds.includes(p.kind)){validateArchitectureTarget(l,p);continue;}if(own(p,'step')||own(p,'injury'))throw Error('invalid martial target fields');
  validateMC01Target(l,p);if(mcKinds.includes(p.kind))continue;
  if(p.kind==='express-gift'){validateGiftTarget(l,p);continue;}
  if(highKinds.includes(p.kind)){validateHighTarget(s,p);continue;}
  if(deepKinds.includes(p.kind)){validateDepthTarget(s,p,l);continue;}
  if(['condition','prove'].includes(p.kind)?!tissues.includes(p.subject):p.kind==='open-pathway'?!own(l.pathways,p.subject):p.kind==='awaken-trait'?!own(l.traits,p.subject):own(p,'subject'))throw Error('invalid martial subject');
  if(['condition','circulate'].includes(p.kind)?!int(p.effort,1,100):own(p,'effort'))throw Error('invalid martial effort');
  if(['open-pathway','reinforce'].includes(p.kind)?p.vitalCost<1:p.vitalCost!==0)throw Error('invalid martial resource cost');
 }
}
function draw(s){let x;do{s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;x=s.rng;}while(x>=4294967000);let n=x%1000;for(const [k,p] of Object.entries(profiles)){if(n<p[2])return k;n-=p[2];}throw Error('invalid talent draw');}
export function registerMartial(s,inputs){
 if(own(inputs,'martialLaws')){const ls=s.martialLaws??={};for(const [k,l] of Object.entries(inputs.martialLaws)){if(!id(k)||own(ls,k))throw Error('duplicate martial law');validateLaw(l);ls[k]=structuredClone(l);}}
 if(own(inputs,'martialEnroll')){const ms=s.martial??={};for(const [a,p] of Object.entries(inputs.martialEnroll)){
  const l=own(s.actors,a)?s.actors[a].living:null;if(!l||own(ms,a)||!only(p,['law','talent','focus'])||!own(s.martialLaws,p.law))throw Error('invalid martial enrollment');
  const existing=grade(s,a);if(existing!==undefined){if(own(p,'talent')||!own(profiles,existing))throw Error('existing martial potential');}
  else{const t=p.talent;if(!only(t,['group','disciplines','profile'])||!id(t.group)||!ids(t.disciplines)||!t.disciplines.includes('martial')||t.profile!==undefined&&!own(profiles,t.profile))throw Error('invalid martial talent group');const d=l.development??={ancestry:{lineages:[]},constitutions:[],potential:[]};if(d.potential.some(g=>g.group===t.group||g.disciplines.some(x=>t.disciplines.includes(x))))throw Error('overlapping talent group');d.potential.push({group:t.group,disciplines:[...t.disciplines],profile:t.profile??draw(s)});}
  enrollAptitudes(s,a,s.martialLaws[p.law],p.focus);
  ms[a]={law:p.law,training:Object.fromEntries(tissues.map(k=>[k,0])),proofs:[],awake:false,open:[],vital:0,assessed:false,...(s.martialLaws[p.law].mc01?{mc01:newMC01()}:{})};
 }}
}
// Separate conventional meridian and gate unit costs. Dependencies must
// be present or opened earlier in the same paid native commitment.
export function martialLinkedCandidates(s,a){
 const m=s.martial?.[a],actor=s.actors[a],l=s.martialLaws?.[m?.law];
 if(!actor?.living?.health.hp||!m?.awake||!l?.groupedAptitude)return [];
 const limit=linkedOpeningLimit(l,m,aptitudeGrade(s,a,{kind:'open-pathway'})??grade(s,a),supremeMartialFlow(s,a,l,m).batch),out=[];
 for(const [ids,vitalCost] of [[meridians,2],[gates,1]]){
  const seen=new Set(m.open),pathways=[];
  for(const id of ids){
   const p=l.pathways[id];if(!p||seen.has(id)||p.trait||p.architecture||!p.requires.every(k=>seen.has(k)))continue;
   pathways.push(id);seen.add(id);if(pathways.length===limit)break;
  }
  for(let n=pathways.length;n>=2;n--){
   const target={location:actor.location,progress:0,martial:{law:m.law,kind:'open-linked-pathways',seconds:30*n,cost:0,dc:1,vitalCost,pathways:pathways.slice(0,n)}};
   if(!prepareMartial(s,{actorId:a},target).reason){out.push(target);break;}
  }
 }
 return out;
}
export function prepareMartial(s,q,t){
 const p=t.martial,m=s.martial?.[q.actorId],a=q.actorId;if(!m||m.law!==p.law)return {reason:'martial-law'};
 const l=lawFor(s,a),b=bonuses(s,a,l,p),[learning,control]=profiles[aptitudeGrade(s,a,p)]??profile(s,a);let gain=0,transfer=null,sustainedRemaining=0;
 const practice=martialPreparationLearning(l,learning,b.learning)*martialInheritedPractice(s,a,l,m,p);
 if(p.kind==='transfer-weapon-memory'){const memory=prepareMemoryTransfer(s,a,m,p);if(memory.reason)return memory;if(m.vital<p.vitalCost)return {reason:'vital-force'};return {p,gain,transfer,memory,modifier:control+b.control,action:{cost:p.cost,seconds:p.seconds,dc:p.dc}};}
 if(p.kind==='open-linked-pathways'){const linked=prepareLinkedOpening(l,m,p,aptitudeGrade(s,a,{kind:'open-pathway'})??grade(s,a),supremeMartialFlow(s,a,l,m).batch);if(linked.reason)return linked;return {p:{...p,vitalCost:linked.vitalCost},gain,transfer,opened:linked.opened,modifier:control+b.control,action:{cost:p.cost,seconds:p.seconds,dc:p.dc}};}
 if(architectureKinds.includes(p.kind)){const r=prepareArchitecture(s,a,l,m,p,mcRealm(m));if(r?.reason)return r;}
 if(p.kind==='express-gift'){const g=prepareGift(s,a,l,m,p,mcRealm(m));if(g?.reason)return g;}
 const mc=prepareMC01(s,a,l,m,p);if(mc?.reason)return mc;
 if(deepKinds.includes(p.kind)){const d=prepareDepth(s,m,p,practice,a);if(d.reason)return d;gain=d.gain;transfer=d.transfer;sustainedRemaining=d.sustainedRemaining??0;}
 if(highKinds.includes(p.kind)){const h=prepareHigh(s,a,m,p);if(h.reason)return h;}
 switch(p.kind){
 case 'raise-personal-blades':{if(s.martialTechniques?.[p.subject]?.bladeConcept?.shared)return {reason:'martial-capability'};const active=bladeExpressions(m).filter(b=>bladeOccupied(s,a,b));if(!m.awake||!s.embodiedAscension||s.martialTechniques?.[p.subject]?.personalBlade!==a||!m.depth?.techniques[p.subject]?.proven||!bladeConceptReady(s,a,s.martialTechniques[p.subject])||active.length&&(active.some(b=>b.technique===p.subject)||active.length>=bladeControlLimit(s,a)||!independentBlade(s,a,p.subject)||!active.every(b=>independentBlade(s,a,b.technique)))||s.time>Number.MAX_SAFE_INTEGER-p.seconds-bladeProfile(m.depth.techniques[p.subject],s.martialTechniques[p.subject]).duration)return {reason:'martial-capability'};break;}
 case 'refine-personal-blades':{
  const b=bladeExpression(m,p.subject),v=m.depth?.techniques[p.subject];
  if(!m.awake||!s.embodiedAscension||s.martialTechniques?.[p.subject]?.personalBlade!==a||!v?.proven||v.bladeRefined||b?.technique!==p.subject||!Object.entries(m.depth.refined).some(([k,n])=>n===l.depth.refinement[k]))return {reason:'martial-capability'};
  const technique=s.martialTechniques[p.subject];
  if(technique.bodyForm){if(bladeOccupied(s,a,b)||!bodyRoleWitness(s,a,p.subject,bladeProfile(v,technique).stage,b.until))return {reason:'martial-capability'};break;}
  if(b.remaining!==0)return {reason:'martial-capability'};
  // Full complement actually deployed against opposition, not five timer ticks.
  const contacts=new Set();for(const {result:r} of Object.values(s.history)){const x=r.techniqueUse?.personalManifestation;if(r.techniqueUse?.technique===p.subject&&x?.until===b.until&&r.combat?.hit===true&&s.targets[r.combat.targetId]?.context?.actorId===a)contacts.add(x.remaining);}
  if(contacts.size!==bladeProfile(v,s.martialTechniques[p.subject]).count)return {reason:'martial-capability'};break;
 }
 case 'develop-personal-blades':case 'mature-personal-blades':{
  const v=m.depth?.techniques[p.subject],develop=p.kind==='develop-personal-blades';
  if(!s.embodiedAscension||s.martialTechniques?.[p.subject]?.personalBlade!==a||!v?.bladeRefined||!m.mc01?.embodiment?.includes(develop?'external':'intent')||(develop?!!v.bladeDevelopment:v.bladeDevelopment!=='developed')||bladeExpressions(m).some(b=>bladeOccupied(s,a,b)))return {reason:'martial-capability'};
  // A bodily expression develops through its actual role, not mandatory
  // external weapon projection. Native embodiment gates above still apply.
  if(s.martialTechniques[p.subject].bodyForm){if(!bodyRoleWitness(s,a,p.subject,develop?'Emerging · Stabilised':'Developed'))return {reason:'martial-capability'};break;}
  // Earn the projected expression in actual opposition before expanding or refining it.
  if(!Object.values(s.history).some(({result:r})=>r.techniqueUse?.technique===p.subject&&r.techniqueUse.personalManifestation?.application==='projection'&&r.techniqueUse.personalManifestation.stage===(develop?'Emerging · Stabilised':'Developed')&&r.combat?.hit===true))return {reason:'martial-capability'};break;
 }
 case 'restore-meridian':if(!l.refinementLaw||!m.mc01||mcRealm(m)<12||!nativeWound(s,a,'martial',p.subject))return {reason:'martial-capability'};break;
 case 'condition':gain=Math.min(l.benchmarks[p.subject]-m.training[p.subject],p.effort*practice);if(!gain)return {reason:'benchmark-ready'};break;
 case 'prove':if(m.proofs.includes(p.subject)||m.training[p.subject]<l.benchmarks[p.subject])return {reason:'martial-capability'};if(s.actors[a].living.health.maxHp>Number.MAX_SAFE_INTEGER-l.healthGains[p.subject])return {reason:'overflow'};break;
 case 'awaken-vital':if(m.awake||m.proofs.length!==tissues.length)return {reason:'martial-capability'};break;
 case 'open-pathway':{const r=l.pathways[p.subject];if(!m.awake||m.open.includes(p.subject)||!architecturePathAllowed(m,r)||!r.requires.every(k=>m.open.includes(k))||r.trait&&trait(s,a,r.trait)?.expression!=='expressed')return {reason:'martial-capability'};break;}
 case 'circulate':gain=Math.min(martialCapacity(s,a)-m.vital,(p.effort*(learning+b.learning)+circulationBonus(l,m))*supremeMartialFlow(s,a,l,m).factor*Math.floor(Math.sqrt(martialAscensionMultiplier(s,m))));if(!m.awake||!gain)return {reason:'martial-capability'};break;
 case 'reinforce':if(!m.awake||!m.open.length)return {reason:'martial-capability'};break;
 case 'awaken-trait':if(!m.awake||trait(s,a,p.subject)?.expression!=='dormant'||!l.traits[p.subject].requires.every(k=>m.proofs.includes(k)))return {reason:'martial-capability'};break;
 case 'assess':if(m.assessed)return {reason:'already-assessed'};break;
 }
 const actual=p.kind==='raise-personal-blades'?{...p,vitalCost:bladeProfile(m.depth.techniques[p.subject],s.martialTechniques[p.subject]).cost}:p;
 if(m.vital<actual.vitalCost)return {reason:'vital-force'};
 return {p:actual,gain,transfer,...(p.kind==='condition'?{sustainedRemaining:l.benchmarks[p.subject]-m.training[p.subject]}:sustainedRemaining&&!transfer?{sustainedRemaining}:p.kind==='circulate'&&l.benchmarks.flesh>=14400&&!p.vitalCost?{sustainedRemaining:martialCapacity(s,a,m)-m.vital,sustainedStop:'reserve-full'}:{}),modifier:control+b.control,action:{cost:p.cost,seconds:p.seconds,dc:p.dc}};
}
export function applyMartial(s,q,{p,gain,transfer,opened,memory,intensiveCultivation,cultivationProtection},success){
 const a=q.actorId,m=s.martial[a],before=m.vital;m.vital-=p.vitalCost;
 const h=s.actors[a].living.health,backlash=!success&&intensiveCultivation?(p.kind==='refine-pathway'?{vital:protectedCultivationLoss(Math.min(m.vital,Math.ceil(martialCapacity(s,a,m)/20)),cultivationProtection)}:Number.isSafeInteger(h.stamina)?{stamina:protectedCultivationLoss(Math.min(h.stamina,Math.ceil(h.maxStamina/20)),cultivationProtection)}:{}):null;
 if(backlash?.vital)m.vital-=backlash.vital;if(backlash?.stamina)h.stamina-=backlash.stamina;
 consumeTransfer(s,a,transfer);
 const inheritedMastery=success&&memory?applyMemoryTransfer(m,p,memory):null;
 if(success&&opened)m.open.push(...opened);
 const architecture=success&&architectureKinds.includes(p.kind)?applyArchitecture(s,a,lawFor(s,a),m,p):null;
 const gift=success&&p.kind==='express-gift'?applyGift(s,a,lawFor(s,a),m,p):null;
 if(success&&mcKinds.includes(p.kind))applyMC01(s,a,lawFor(s,a),m,p);
 if(success&&highKinds.includes(p.kind))applyHigh(s,a,m,p);
 if(success&&deepKinds.includes(p.kind))applyDepth(m,p,gain);
 if(success&&p.kind==='refine-personal-blades')m.depth.techniques[p.subject].bladeRefined=true;
 if(success&&['develop-personal-blades','mature-personal-blades'].includes(p.kind)){m.depth.techniques[p.subject].bladeDevelopment=p.kind==='develop-personal-blades'?'developed':'mature';delete m.personalBlades;delete m.parallelBlades;}
 if(success&&p.kind==='raise-personal-blades'){const profile=bladeProfile(m.depth.techniques[p.subject],s.martialTechniques[p.subject]),active=bladeExpressions(m).filter(b=>bladeOccupied(s,a,b));active.push({technique:p.subject,location:s.actors[a].location,until:s.time+profile.duration,remaining:profile.count,...(s.martialTechniques[p.subject].bladeConcept?.form?.kind==='reliquary'?{captured:0}:{})});m.personalBlades=active[0];if(active.length>1)m.parallelBlades=active.slice(1);else delete m.parallelBlades;}
 if(success)switch(p.kind){case 'restore-meridian':restoreNativeWound(s,a,'martial',p.subject);break;case 'condition':m.training[p.subject]+=gain;break;case 'prove':m.proofs.push(p.subject);s.actors[a].living=advanceHealth(s.actors[a].living,s.actors[a].living.health.maxHp+lawFor(s,a).healthGains[p.subject],s);break;case 'awaken-vital':m.awake=true;break;case 'open-pathway':m.open.push(p.subject);break;case 'circulate':m.vital+=gain;break;case 'awaken-trait':trait(s,a,p.subject).expression='expressed';break;case 'assess':m.assessed=true;break;}
 return {kind:p.kind,success,...(backlash?{backlash}:{}),...(success&&p.kind==='restore-meridian'?{restoredInjury:p.subject}:{}),...(success&&['raise-personal-blades','refine-personal-blades','develop-personal-blades','mature-personal-blades'].includes(p.kind)?{personalManifestation:{...personalBladeReceipt(s,a,p.subject),...(p.kind==='raise-personal-blades'?{until:bladeExpression(m,p.subject).until}:{})}}:{}),...(inheritedMastery?{inheritedMastery}:{}),...(success&&opened?{opened}:{}),...(gift?{gift}:{}),...(architecture?{architecture}:{}),...(transfer?{transfer}:{}),...(p.subject?{subject:p.subject}:{}),...(success&&p.kind==='condition'?{trainingDelta:gain}:{}),...(success&&p.kind==='refine-pathway'?{refinementDelta:gain}:{}),...(success&&p.kind==='study-technique'?{practiceDelta:gain}:{}),...(success&&p.kind==='prove'?{maxHpGain:lawFor(s,a).healthGains[p.subject]}:{}),vitalDelta:m.vital-before,vital:m.vital,capacity:martialCapacity(s,a),...mcView(lawFor(s,a),m),...martialRefinementView(lawFor(s,a),m,grade(s,a),aptitudeGrade(s,a,{kind:'open-pathway'})??grade(s,a),aptitudeGrade(s,a,{kind:'condition'})??grade(s,a)),...identityView(s,a,lawFor(s,a),m),...architectureView(s,a,lawFor(s,a),m),...(success&&p.kind==='assess'?{potential:grade(s,a)}:{})};
}
// A conceptual blade may consume existing free Vital Force, never HP, anatomy or prepaid manifestations.
// The native owner settles both balances once, after the opposed action and its actual cost.
export function devourVital(s,a,b){
 const own=s.martial?.[a],other=s.martial?.[b];if(a===b||!own?.awake||!other?.awake||!s.actors[a]?.living?.health.hp||!s.actors[b]?.living?.health.hp||s.actors[a].location!==s.actors[b].location)return {drained:0,absorbed:0,dissipated:0};
 const drained=Math.min(48,other.vital),absorbed=Math.min(Math.floor(drained*2/3),Math.max(0,martialCapacity(s,a)-own.vital));
 other.vital-=drained;own.vital+=absorbed;return {drained,absorbed,dissipated:drained-absorbed};
}
export function martialView(s,a){const m=s.martial?.[a],visible=m&&structuredClone(m);if(visible){delete visible.personalBlades;delete visible.parallelBlades;const expressions=Object.entries(s.martialTechniques??{}).filter(([k,t])=>t.personalBlade===a&&!t.bladeConcept?.shared&&s.actors[a].knowledge.includes(t.knowledge)).map(([k,t])=>{const proof=m.depth?.techniques[k],b=bladeExpression(m,k),active=!!b&&bladeOccupied(s,a,b);const applications=Object.entries(s.martialTechniques??{}).filter(([id,x])=>x.personalBlade===a&&x.bladeConcept?.shared&&x.bladeConcept.parent===k&&s.actors[a].knowledge.includes(x.knowledge)).map(([id,x])=>{const p=m.depth?.techniques[id];return {id,name:x.name,effect:x.bladeConcept.effect,...(x.bladeConcept.appearance?{appearance:x.bladeConcept.appearance}:{}),practice:p?.practice??0,benchmark:x.benchmark,proven:!!p?.proven,demonstrated:!!p?.bladeWitness};});return {id:k,name:t.name,...(t.bodyForm?{bodyForm:structuredClone(t.bodyForm),...(active?{activeFocus:b.turned?'stride':t.bodyForm.focus}:{})}:{}),...(applications.length?{developedApplications:applications}:{}),stage:proof?.proven?bladeProfile(proof,t).stage:'Foundation',...(t.bladeConcept?{concept:t.bladeConcept.effect,parent:t.bladeConcept.parent,demonstrated:proof?.bladeWitness===true,...(t.bladeConcept.components?{components:t.bladeConcept.components}:{}),...(t.bladeConcept.form?{form:t.bladeConcept.form,stored:active?b.captured??0:0}:{})}:{}),...(proof?.proven?{...(t.bodyForm?{maximumDeployments:bladeProfile(proof,t).count}:{maximumBlades:t.bladeConcept?1:bladeProfile(proof,t).count,...(t.bladeConcept?{maximumDeployments:bladeProfile(proof,t).count}:{})}),activationCost:bladeProfile(proof,t).cost,duration:bladeProfile(proof,t).duration}:{}),practice:proof?.practice??0,benchmark:t.benchmark,active,remaining:active?b.remaining:0,...(active?{until:b.until}:{})};});if(expressions.length){visible.personalManifestations=expressions;const presence=bladeManifestationPresence(s,a);if(presence)visible.activeManifestationPresence=presence;visible.manifestationControl={active:bladeExpressions(m).filter(b=>bladeOccupied(s,a,b)).length,capacity:bladeControlLimit(s,a)};}}if(visible?.gifts){for(const [k,v] of Object.entries(visible.gifts))if(v.natural===true&&trait(s,a,k)?.expression!=='expressed')delete visible.gifts[k];if(!Object.keys(visible.gifts).length)delete visible.gifts;}const tissue=m?.mc01?tissues[m.proofs.length]:undefined;return m?{martial:{...visible,...(tissue?{conditioning:{tissue,current:m.training[tissue],required:lawFor(s,a).benchmarks[tissue]}}:{}),...(lMasteryEnabled(s,m)?{techniqueMastery:appliedMasteryView(m)}:{}),capacity:martialCapacity(s,a),...highView(s,m),...mcView(lawFor(s,a),m),...martialRefinementView(lawFor(s,a),m,grade(s,a),aptitudeGrade(s,a,{kind:'open-pathway'})??grade(s,a),aptitudeGrade(s,a,{kind:'condition'})??grade(s,a)),...identityView(s,a,lawFor(s,a),m),...architectureView(s,a,lawFor(s,a),m),...(m.assessed?{potential:grade(s,a)}:{})}}:{};}
export function prepareMartialAccess(s,t,a){const r=t.martialAccess;if(!r)return null;const m=s.martial?.[a];return !m||m.law!==r.law||r.awake&&!m.awake||r.proofs.some(k=>!m.proofs.includes(k))||r.pathways.some(k=>!m.open.includes(k))||r.functions?.some(k=>!activeFunctions(s.martialLaws[m.law],m).includes(k))||r.realm!==undefined&&(!m.mc01||mcRealm(m)<r.realm)||!supremeAccess(s,t,a)?{reason:'martial-capability'}:null;}

export function prepareMartialConditioning(s,q,t){if(!t.martialFeat)return null;if(!s.martial?.[q.actorId])return {reason:'martial-capability'};const a=q.actorId,p={kind:'condition'};return prepareMartialFeat(s,q,t,aptitudeGrade(s,a,p)??grade(s,a),bonuses(s,a,lawFor(s,a),p).learning);}
export {applyMartialFeat};

const lMasteryEnabled=(s,m)=>!!s.martialLaws[m.law].refinementLaw;
export function prepareMartialTrial(s,q,t){if(!t.martialTrial)return null;if(!s.martial?.[q.actorId])return {reason:'technique-capability'};const a=q.actorId,p={kind:'study-technique'};return prepareMasteryTrial(s,q,t,aptitudeGrade(s,a,p)??grade(s,a),bonuses(s,a,lawFor(s,a),p).learning);}
export {applyMasteryTrial};
