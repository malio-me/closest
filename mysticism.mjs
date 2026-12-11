import {protectedCultivationLoss} from './native-trauma.mjs';
import {sacredCapacity,ritePreparation,repeatedRiteCost,validMysticismRefinement,sacredRefinementView,sacredBand,mysticismAscension} from './mysticism-refinement.mjs';
export {withMysticismRefinement} from './mysticism-refinement.mjs';
import {infrastructureKinds,infrastructurePurposes,validInfrastructureLaw,registerMysticismInfrastructure,validateMysticismInfrastructure,infrastructurePetition,validInfrastructureTarget,prepareInfrastructure,applyInfrastructure,infrastructureView} from './mysticism-infrastructure.mjs';
export {withMysticismInfrastructure} from './mysticism-infrastructure.mjs';
import {validMysticismIdentityLaw,validMysticismIdentity,enrollMysticismIdentity,innateMystic,mysticCapacityBonus,mysticRiteGain,mysticIdentityModifier,mysticIdentityKinds,validMysticIdentityTarget,prepareMysticIdentity,applyMysticIdentity,mysticIdentityView} from './mysticism-identity.mjs';
export {withMysticismIdentity,mysticismHeritage} from './mysticism-identity.mjs';
import {transcendentNames,transcendentPurposes,transcendentKinds,transcendentModes,validTranscendentLaw,validTranscendentActor,validTranscendentTarget,validTranscendentUse,transcendentPetition,prepareTranscendent,applyTranscendent,transcendentView} from './mysticism-transcendent.mjs';
export {withTranscendentMysticism} from './mysticism-transcendent.mjs';
import {votivePresence,apexNames,apexPurposes,apexKinds,apexModes,validApexLaw,validApexActor,validateApexWorld,validApexTarget,validApexUse,apexPetition,prepareApex,applyApex,apexView} from './mysticism-apex.mjs';
export {withApexMysticism} from './mysticism-apex.mjs';
import {advancedNames,advancedPurposes,advancedKinds,advancedModes,validAdvancedLaw,validAdvancedActor,validAdvancedRequest,validateAdvancedWorld,validAdvancedTarget,validAdvancedUse,advancedPetition,prepareAdvanced,applyAdvanced,advancedView} from './mysticism-advanced.mjs';
export {withAdvancedMysticism} from './mysticism-advanced.mjs';
import {middleNames,middlePurposes,middleKinds,middleModes,validMiddleLaw,validMiddleRequest,validMiddleActor,validateMiddleWorld,validMiddleTarget,validMiddleUse,validSacredRadianceUse,middlePetition,prepareMiddle,applyMiddle,middleView} from './mysticism-middle.mjs';
export {withMiddleMysticism} from './mysticism-middle.mjs';
// Divine Mysticism: provisional early native Consecrations, not recovered numerical canon.
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const id=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(k)&&!['__proto__','constructor','prototype'].includes(k);
const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b,MAX=Number.MAX_SAFE_INTEGER;
const live=(s,a)=>!!s.actors[a]?.living&&s.actors[a].living.health.hp>0&&!s.lifecycles?.[a]?.death;
const known=(s,a,f)=>s.actors[a]?.knowledge.includes(f),local=(s,a,b)=>live(s,a)&&live(s,b)&&s.actors[a].location===s.actors[b].location;
export const mysticismIntent='cultivate-mysticism',mysticismTotal=18;
export const mysticismNames=Object.freeze(['Communion','Consecration','Benediction','Intercession',...middleNames,...advancedNames,...apexNames,...transcendentNames]);
const profiles={F:[1,0,400],E:[1,0,250],D:[2,1,150],C:[2,2,100],B:[3,3,60],A:[4,5,30],S:[5,8,9],SS:[6,12,1]};
const mFor=(s,a)=>s.mysticism?.[a],lawFor=(s,a)=>s.mysticismLaws?.[mFor(s,a)?.law],potential=(s,a)=>s.actors[a]?.living?.development?.potential?.find(g=>g.disciplines.includes('mysticism'))?.profile;
const grade=m=>m.proofs.length,cap=(s,a,l,m)=>sacredCapacity(s,a,l,m,l.capacity+mysticCapacityBonus(s,a,l,m,'vessel'));
const purposes=['communion','benediction','intercession',...middlePurposes,...advancedPurposes,...apexPurposes,...transcendentPurposes,...infrastructurePurposes],kinds=['assess','petition','answer','decline','commune','consecrate','prepare-rite','study-liturgy','benediction','offer-intercession','accept-intercession','decline-intercession',...middleKinds,...advancedKinds,...apexKinds,...transcendentKinds,...mysticIdentityKinds,...infrastructureKinds];
const active=(r,s)=>r&&r.until>s.time,finishes=(r,s,n)=>r&&r.until-s.time>=n;
// Liturgy competence is earned for the next particular sacred rite. It
// cannot grant divine assent, a blessing, an independent patient's consent,
// or the proof of a Consecration.
export function withMysticismProgressionDifficulty(l,mode='standard'){
 if(!['standard','high'].includes(mode))throw Error('invalid progression difficulty');
 return mode==='high'?{...l,groupedAptitude:true,liturgyRequirements:Array.from({length:l.maxConsecration},(_,i)=>Math.round(1800*1.45**i)),breakthroughChargePercent:[0,0,30,35,40,42,44,46,48,50,52,54,56,58,60,62,64,66].slice(0,l.maxConsecration)}:l;
}
const liturgyReady=(l,m)=>!l?.liturgyRequirements||!m||grade(m)>=l.maxConsecration||(m.liturgy?.[grade(m)]??0)===l.liturgyRequirements[grade(m)];
function validLiturgy(l,m){
 if(!l.liturgyRequirements)return m.liturgy===undefined;
 const r=grade(m),v=m.liturgy??[];
 return Array.isArray(v)&&v.length<=Math.min(r+1,l.maxConsecration)&&v.every((x,i)=>int(x,0,l.liturgyRequirements[i]))&&l.liturgyRequirements.slice(0,r).every((n,i)=>v[i]===n);
}
const sacredProofs=['commune','consecrate','benediction','offer-intercession','form-vessel','manifest','use-legate','sanctify','perform-miracle','establish-domain','use-mandate','perform-miracle','restore-injury','incarnate','use-sovereign','link-sanctum','use-concord','use-theophany'];
const sacredPetitions=['communion',null,'benediction','intercession','vessel','manifestation','legate','sanctification','miracle','domain','mandate','ministry','restoration','incarnation','sovereignty','sanctum','concord','theophany'];
export function candidateMysticismLaw(){return {name:'Divine Mysticism early candidate',maxConsecration:4,capacity:18,permissionSeconds:180,blessingSeconds:120};}
function validateLaw(l){if(!only(l,['name','maxConsecration','capacity','permissionSeconds','blessingSeconds','middle','advanced','apex','transcendent','identity','infrastructure','refinementLaw','liturgyRequirements','breakthroughChargePercent','groupedAptitude'])||l.groupedAptitude!==undefined&&(l.groupedAptitude!==true||!l.identity)||typeof l.name!=='string'||!l.name.trim()||!validMiddleLaw(l)||!validAdvancedLaw(l)||!validApexLaw(l)||!validTranscendentLaw(l)||!validMysticismIdentityLaw(l)||!validMysticismRefinement(l)||!validInfrastructureLaw(l)||!int(l.capacity,6,1000)||!int(l.permissionSeconds,10,3600)||!int(l.blessingSeconds,10,3600)||l.liturgyRequirements!==undefined&&(!l.refinementLaw||!Array.isArray(l.liturgyRequirements)||l.liturgyRequirements.length!==l.maxConsecration||!l.liturgyRequirements.every((n,i)=>int(n,1,100000000)&&(i===0||n>l.liturgyRequirements[i-1]))))throw Error('invalid Mysticism law');if(own(l,'breakthroughChargePercent')&&(!l.liturgyRequirements||!Array.isArray(l.breakthroughChargePercent)||l.breakthroughChargePercent.length!==l.maxConsecration||!l.breakthroughChargePercent.every((n,i)=>i<2?n===0:int(n,1,100)&&n>=l.breakthroughChargePercent[i-1])))throw Error('invalid sacred breakthrough investment');}
function draw(s){let x;do{s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;x=s.rng;}while(x>=4294967000);let n=x%1000;for(const [k,v] of Object.entries(profiles)){if(n<v[2])return k;n-=v[2];}throw Error('invalid Mysticism potential');}
function validSite(s,k,v){return id(k)&&only(v,['law','patron','location','fact'])&&own(s.mysticismLaws,v.law)&&own(s.divinities,v.patron)&&!!s.actors[v.patron]?.living&&id(v.location)&&s.world?.facts[v.fact]?.kind==='fact'&&s.world.facts[v.fact].entityId===k&&known(s,v.patron,v.fact);}
function validRequest(s,a,r){const site=s.mysticismSites?.[r?.site],m=mFor(s,a),l=lawFor(s,a);return only(r,['site','purpose','beneficiary','status','until','mission'])&&site&&m&&site.law===m.law&&purposes.includes(r.purpose)&&['pending','approved','declined','spent'].includes(r.status)&&!!s.actors[r.beneficiary]?.living&&(r.purpose==='intercession'?a!==r.beneficiary:a===r.beneficiary)&&int(r.until,1,MAX)&&r.until-s.time<=l.permissionSeconds&&(infrastructurePurposes.includes(r.purpose)?infrastructurePetition(s,a,m,l,r):transcendentPurposes.includes(r.purpose)?transcendentPetition(s,a,m,l,r):apexPurposes.includes(r.purpose)?apexPetition(s,a,m,l,r):advancedPurposes.includes(r.purpose)?validAdvancedRequest(s,a,r,m,l):validMiddleRequest(s,a,r,m,l));}
function validBlessing(s,a,b){const site=s.mysticismSites?.[b?.site],m=mFor(s,b?.source),l=lawFor(s,b?.source);return only(b,['site','source','status','until','modifier'])&&site&&m&&site.law===m.law&&!!s.actors[a]?.living&&['offered','ready','spent','declined'].includes(b.status)&&int(b.until,1,MAX)&&b.until-s.time<=l.blessingSeconds&&int(b.modifier,1,6)&&grade(m)>=3&&(b.source===a?!['offered','declined'].includes(b.status):b.status!=='ready'||grade(m)>=4);}
export function validateMysticism(s){
 for(const k of ['mysticismLaws','mysticism','mysticismSites','mysticismRequests','mysticismBlessings'])if(own(s,k)&&!rec(s[k]))throw Error('invalid Mysticism registry');
 for(const [k,l] of Object.entries(s.mysticismLaws??{})){if(!id(k))throw Error('invalid Mysticism law id');validateLaw(l);}
 for(const [k,v] of Object.entries(s.mysticismSites??{}))if(!validSite(s,k,v))throw Error('invalid Mysticism site');
 for(const [a,m] of Object.entries(s.mysticism??{})){const l=lawFor(s,a);if(!s.actors[a]?.living||!l||!own(profiles,potential(s,a))||!only(m,['law','proofs','assessed','charge','patron','site','vessel','manifestation','legate','sanctification','miracle','domain','mandate','ministry','miracleOffer','restoration','restorationOffer','incarnation','sovereignty','sanctum','concord','theophany','concordOffer','evolutions','liturgy','votive','personalVotives'])||!Array.isArray(m.proofs)||!validLiturgy(l,m)||!validMiddleActor(s,a,m,l)||!validAdvancedActor(s,a,m,l)||!validApexActor(s,a,m,l)||!validTranscendentActor(s,a,m,l)||!validMysticismIdentity(s,a,l,m)||grade(m)>l.maxConsecration||!m.proofs.every((p,i)=>p===mysticismNames[i])||typeof m.assessed!=='boolean'||!int(m.charge,0,cap(s,a,l,m))||(grade(m)>0?(!own(s.divinities,m.patron)||s.mysticismSites?.[m.site]?.patron!==m.patron||s.mysticismSites[m.site].law!==m.law):own(m,'patron')||own(m,'site')))throw Error('invalid Mysticism actor');}
 for(const [a,r] of Object.entries(s.mysticismRequests??{}))if(!validRequest(s,a,r))throw Error('invalid Mysticism petition');
 for(const [a,b] of Object.entries(s.mysticismBlessings??{}))if(!validBlessing(s,a,b))throw Error('invalid Mysticism blessing');
 validateMysticismInfrastructure(s);validateMiddleWorld(s);validateAdvancedWorld(s);validateApexWorld(s);
 for(const t of Object.values(s.targets))validateMysticismTarget(s,t);
}
// Historical religious attainment is independent of a currently approved
// petition or usable blessing. Patron and site are established identities.
export function historicalMysticism(s,a,choice,world){
 const l=lawFor(s,a),n=choice.consecration,site=s.mysticismSites?.[choice.site];
 if(!only(choice,['consecration','site','charge',...(n>=7?['legateMission']:[]),...(n>=9?['miracleMission']:[])])||!int(n,1,Math.min(9,l.maxConsecration))||!site||site.law!==mFor(s,a).law||!known(s,a,site.fact))throw Error('invalid historical sacred attainment');
 const patch={proofs:mysticismNames.slice(0,n),site:choice.site,patron:site.patron,charge:choice.charge??0,...(l.liturgyRequirements?{liturgy:l.liturgyRequirements.slice(0,n)}:{})},spent={site:choice.site,until:Math.max(1,s.time),remaining:0};
 if(n>=5)patch.vessel={site:choice.site};
 if(n>=6)patch.manifestation={...spent};
 if(n>=7){
  const t=s.targets[choice.legateMission];
  if(!world?.registered.targets.includes(choice.legateMission)||t?.context?.actorId!==a||t.mysticismUse?.site!==choice.site||t.mysticismUse?.law!==site.law||t.mysticismUse?.mode!=='legate')throw Error('invalid historical sacred legate proof');
  patch.legate={site:choice.site,mission:choice.legateMission};
 }
 if(n>=8)patch.sanctification={...spent};
 if(n>=9){
  const t=s.targets[choice.miracleMission],p=t?.mysticism;
  if(!world?.registered.targets.includes(choice.miracleMission)||p?.kind!=='perform-miracle'||p.site!==choice.site||p.law!==site.law||p.subject!==a||p.purpose!=='miracle'||p.patient===a||!world.registered.actors.includes(p.patient)||!known(s,p.patient,site.fact))throw Error('historical miracle requires independent newly authored patient and shared sacred record');
  patch.miracle={site:choice.site,mission:choice.miracleMission};
 }
 // Prior consecration does not establish current faith, petitions, blessings,
 // patient consent, manifestation, sanctification, or a temple charter.
 return patch;
}
export function registerMysticism(s,inputs){
 for(const [k,l] of Object.entries(inputs.mysticismLaws??{})){const d=s.mysticismLaws??={};if(!id(k)||own(d,k))throw Error('duplicate Mysticism law');validateLaw(l);d[k]=structuredClone(l);}
 for(const [k,v] of Object.entries(inputs.mysticismSites??{})){const d=s.mysticismSites??={};if(own(d,k)||!validSite(s,k,v))throw Error('invalid Mysticism site');d[k]=structuredClone(v);}
 for(const [a,p] of Object.entries(inputs.mysticismEnroll??{})){const actor=s.actors[a],l=s.mysticismLaws?.[p?.law],d=s.mysticism??={};if(!actor?.living||!l||own(d,a)||!only(p,['law','talent','focus']))throw Error('invalid Mysticism enrollment');const old=potential(s,a);
 if(old!==undefined){if(own(p,'talent')||!own(profiles,old))throw Error('existing Mysticism potential');}else{const t=p.talent;if(!only(t,['group','disciplines','profile'])||!id(t.group)||!Array.isArray(t.disciplines)||new Set(t.disciplines).size!==t.disciplines.length||!t.disciplines.includes('mysticism')||!t.disciplines.every(id)||own(t,'profile')&&!own(profiles,t.profile))throw Error('invalid Mysticism potential');const dev=actor.living.development??={ancestry:{lineages:[]},constitutions:[],potential:[]};if(dev.potential.some(g=>g.group===t.group||g.disciplines.some(k=>t.disciplines.includes(k))))throw Error('overlapping potential');dev.potential.push({...t,profile:t.profile??draw(s)});}
 d[a]={law:p.law,proofs:[],assessed:false,charge:0};enrollMysticismIdentity(s,a,l,p);}
 registerMysticismInfrastructure(s,inputs);
}
export function validateMysticismTarget(s,t){
 if(own(t,'mysticism')){const p=t.mysticism,l=s.mysticismLaws?.[p?.law],base=['law','kind','seconds','dc'],fields=x=>only(p,[...base,...x]);if(!l||!only(t,['location','progress','mysticism','secret','opportunity','cultivationAid'])||!kinds.includes(p.kind)||!int(p.seconds,1,3600)||!int(p.dc,1,1000))throw Error('invalid Mysticism target');
 if(mysticIdentityKinds.includes(p.kind)){if(!validMysticIdentityTarget(s,l,t,p,fields))throw Error('invalid Mysticism identity target');return;}
 if(p.kind==='assess'){if(!fields([]))throw Error('invalid Mysticism assessment');return;}
 const site=s.mysticismSites?.[p.site];if(!site||site.law!==p.law)throw Error('invalid Mysticism target site');
 if(infrastructureKinds.includes(p.kind)){if(!validInfrastructureTarget(s,l,t,p,fields))throw Error('invalid Mysticism infrastructure target');return;}
 if(transcendentKinds.includes(p.kind)){if(!validTranscendentTarget(s,l,t,p,fields))throw Error('invalid Mysticism transcendent target');return;}
 if(apexKinds.includes(p.kind)){if(!validApexTarget(s,l,t,p,fields))throw Error('invalid Mysticism apex target');return;}
 if(advancedKinds.includes(p.kind)){if(!validAdvancedTarget(s,l,t,p,fields))throw Error('invalid Mysticism advanced target');return;}
 if(middleKinds.includes(p.kind)){if(!validMiddleTarget(s,l,t,p,fields))throw Error('invalid Mysticism middle target');return;}
 let ok=false;if(p.kind==='petition')ok=fields(['site','purpose','beneficiary','mission'])&&purposes.includes(p.purpose)&&(infrastructurePurposes.includes(p.purpose)?!!l.infrastructure&&!own(p,'beneficiary')&&typeof p.mission==='string'&&own(s.targets,p.mission):transcendentPurposes.includes(p.purpose)?!!l.transcendent&&!own(p,'beneficiary')&&typeof p.mission==='string'&&own(s.targets,p.mission):apexPurposes.includes(p.purpose)?!!l.apex&&!own(p,'beneficiary')&&(p.purpose==='incarnation'?!own(p,'mission'):typeof p.mission==='string'&&own(s.targets,p.mission)):advancedPurposes.includes(p.purpose)?!!l.advanced&&!own(p,'beneficiary')&&(p.purpose==='domain'?!own(p,'mission'):typeof p.mission==='string'&&own(s.targets,p.mission)):middlePurposes.includes(p.purpose)?!!l.middle&&!own(p,'beneficiary')&&(p.purpose==='legate'?typeof p.mission==='string'&&s.targets[p.mission]?.mysticismUse?.mode==='legate':p.purpose==='manifestation'&&own(p,'mission')?!!l.refinementLaw&&typeof p.mission==='string'&&s.targets[p.mission]?.mysticism?.kind==='manifest'&&!!s.targets[p.mission].mysticism.expression:!own(p,'mission')):!own(p,'mission')&&(p.purpose==='intercession'?!!s.actors[p.beneficiary]?.living:!own(p,'beneficiary')));
 else if(['answer','decline'].includes(p.kind))ok=fields(['site','subject'])&&!!mFor(s,p.subject);
 else if(['prepare-rite','study-liturgy'].includes(p.kind))ok=fields(['site','amount'])&&int(p.amount,1,6)&&p.seconds>=p.amount;
 else ok=fields(['site']);
 if(!ok||!['answer','decline','accept-intercession','decline-intercession'].includes(p.kind)&&site.location!==t.location)throw Error('invalid Mysticism action');}
 if(own(t,'mysticismUse')){const p=t.mysticismUse;
  if(own(p,'personal')){const x=p.personal,site=s.mysticismSites?.[p.site];if(!only(p,['law','site','personal'])||!only(t,['location','progress','context','mysticismUse'])||!t.context||!site||site.law!==p.law||!only(x,['owner','name','focus'])||x.owner!==t.context.actorId||mFor(s,x.owner)?.law!==p.law||typeof x.name!=='string'||!x.name.trim()||x.name.length>80||!int(x.focus,1,3))throw Error('invalid personal benediction');return;}
  if(!only(t,['location','progress','context','secret','mysticismUse','combat','physical'])||own(t,'physical')&&(p.mode!=='manifestation'||!only(t,['location','progress','context','mysticismUse','physical']))||!only(p,['law','site','mode','focus','embodiment'])||own(p,'embodiment')&&!validSacredRadianceUse(s,p,t)||own(p,'focus')&&(!['manifestation','incarnation'].includes(p.mode)||p.mode==='incarnation'&&(own(t,'physical')||own(t,'combat'))||!int(p.focus,1,3)||t.combat&&!['guard','strike'].includes(t.combat.kind)||!only(t,['location','progress','context','mysticismUse','physical','combat']))||s.mysticismSites?.[p.site]?.law!==p.law||!t.context||own(p,'mode')&&!validMiddleUse(s,p,t)&&!validAdvancedUse(s,p,t)&&!validApexUse(s,p,t)&&!validTranscendentUse(s,p,t))throw Error('invalid Mysticism use');}
}
// The conventional vessel sets the reference investment, not the actor's
// larger inherited reserve. Gifted vessels keep their extra headroom.
const breakthroughCharge=(s,l,m)=>Math.ceil(l.capacity*sacredBand(grade(m))*mysticismAscension(s,l,m)*(l.breakthroughChargePercent?.[grade(m)]??0)/100);
export function prepareMysticism(s,q,t){
 const plan=prepareNativeMysticism(s,q,t),a=q.actorId,m=mFor(s,a),l=lawFor(s,a);
 if(!plan||plan.reason||!m)return plan;
 const r=grade(m),proof=sacredProofs[r]===plan.kind&&(plan.kind!=='perform-miracle'||(r===11?plan.p.purpose==='ministry':plan.p.purpose==='miracle'));
 if(!liturgyReady(l,m)&&(proof||plan.kind==='petition'&&sacredPetitions[r]===plan.p.purpose))return {reason:'sacred-liturgy'};
 if(proof&&l.breakthroughChargePercent){
  const charge=Math.max(plan.charge,breakthroughCharge(s,l,m));
  if(m.charge<charge)return {reason:'mysticism-charge'};
  plan.charge=charge;
 }
 if(plan.action.dc!==0)plan.modifier+=mysticIdentityModifier(s,a,l,m,plan.kind,plan.p);
 if(t.mysticismUse&&t.mysticismUse.mode!=='sanctum'&&(!plan.source||plan.source===a)&&plan.kind!=='use-blessing'){const presence=votivePresence(s,a,plan.action.seconds);if(presence){plan.presence=presence;plan.modifier+=presence.control;}}
 return plan;
}
function prepareNativeMysticism(s,q,t){
 const a=q.actorId,m=mFor(s,a),l=lawFor(s,a),p=t.mysticism??t.mysticismUse,bad={reason:'mysticism-capability'};if(!p)return null;
 if(!live(s,a)||s.actors[a].location!==t.location)return bad;
 const site=s.mysticismSites?.[p.site],k=p.kind??'use-blessing',plan={p,kind:k,charge:0,modifier:0,action:t.mysticismUse?{cost:t.context.cost,seconds:t.context.seconds,dc:t.context.dc}:{cost:0,seconds:p.seconds,dc:p.dc}};
 const cost=(n,extra={})=>({...plan,...extra,action:{...plan.action,cost:n}}),certain=extra=>({...plan,...extra,action:{...plan.action,dc:0}});
 const spend=(n,extra={})=>{const actual=repeatedRiteCost(s,a,l,m,k,n);return m.charge<actual?{reason:'mysticism-charge'}:{...plan,charge:actual,...extra};};
 const req=s.mysticismRequests?.[a],approved=purpose=>req?.site===p.site&&req.purpose===purpose&&req.status==='approved'&&finishes(req,s,plan.action.seconds);
 if(infrastructureKinds.includes(k)){if(m&&own(profiles,potential(s,a)))plan.modifier=profiles[potential(s,a)][1];return prepareInfrastructure(s,q,t,m,l,plan,spend,certain,approved);}
 if(mysticIdentityKinds.includes(k))return prepareMysticIdentity(s,a,l,m,plan);
 if(transcendentKinds.includes(k)||transcendentModes.includes(t.mysticismUse?.mode)){if(m&&own(profiles,potential(s,a)))plan.modifier=profiles[potential(s,a)][1];return prepareTranscendent(s,q,t,m,l,plan,spend,certain,approved);}
 if(apexKinds.includes(k)||apexModes.includes(t.mysticismUse?.mode)){if(m&&own(profiles,potential(s,a)))plan.modifier=profiles[potential(s,a)][1];return prepareApex(s,q,t,m,l,plan,spend,certain,approved);}
 if(advancedKinds.includes(k)||advancedModes.includes(t.mysticismUse?.mode)){if(m&&own(profiles,potential(s,a)))plan.modifier=profiles[potential(s,a)][1];return prepareAdvanced(s,q,t,m,l,plan,spend,certain,approved);}
 if(middleKinds.includes(k)||t.mysticismUse?.mode){if(m&&own(profiles,potential(s,a)))plan.modifier=profiles[potential(s,a)][1];return prepareMiddle(s,q,t,m,l,plan,spend,certain,approved);}
 if(k==='use-blessing'){const b=s.mysticismBlessings?.[a];if(t.context.actorId!==a||b?.site!==p.site||b.status!=='ready'||!finishes(b,s,plan.action.seconds))return bad;
  if(p.personal){const x=p.personal;if(!m||grade(m)<3||m.law!==p.law||x.owner!==a||b.source!==a||m.patron!==site?.patron||!known(s,a,site.fact))return bad;
   // The blessing is consumed normally; additional sacred concentration is
   // the practitioner's paid contribution, not another act of divine assent.
   return spend(2*x.focus,{modifier:b.modifier+x.focus,personalBenediction:{owner:a,name:x.name,site:p.site,focus:x.focus,patron:m.patron}});
  }
  return {...plan,modifier:b.modifier};}
 if(['answer','decline'].includes(k)){const r=s.mysticismRequests?.[p.subject];return a===site.patron&&live(s,p.subject)&&r?.site===p.site&&(r.status==='pending'||k==='decline'&&r.status==='approved')&&finishes(r,s,p.seconds)?certain({subject:p.subject}):bad;}
 if(['accept-intercession','decline-intercession'].includes(k)){const b=s.mysticismBlessings?.[a];return b?.site===p.site&&b.status==='offered'&&finishes(b,s,p.seconds)&&live(s,b.source)&&mFor(s,b.source)?.patron===site.patron?certain({source:b.source}):bad;}
 if(!m||!l||m.law!==p.law)return bad;
 const r=grade(m),[efficiency,modifier]=profiles[potential(s,a)];plan.modifier=modifier;
 if(k==='assess')return m.assessed?bad:cost(1);
 if(!site||!known(s,a,site.fact)||r&&m.patron!==site.patron||!live(s,site.patron))return bad;
 const free=b=>!active(s.mysticismBlessings?.[b],s)||['spent','declined'].includes(s.mysticismBlessings[b].status);
 if(k==='study-liturgy'){const inherited=l.groupedAptitude&&innateMystic(s,a,l,'eyes-of-the-sacred-word','liturgy')?4+(m.evolutions?.['eyes-of-the-sacred-word']??0):1;const required=l.liturgyRequirements?.[r];if(!required)return bad;const aptitude=profiles[s.actors[a].living.development?.potential?.find(g=>g.disciplines.includes('mysticism-liturgy'))?.profile]?.[0]??efficiency;const temple=s.mysticismTemples?.[p.site],environment=temple?.charter?.active&&live(s,site.patron)&&temple.organisation&&s.organisations[temple.organisation]?.members[a]?3:1;const remaining=required-(m.liturgy?.[r]??0),gain=Math.min(remaining,p.amount*Math.max(1,aptitude+mysticRiteGain(s,a,l,m))*Math.max(1,aptitude)*environment*inherited*Math.max(1,Math.floor(Math.sqrt(mysticismAscension(s,l,m)))));return gain>0?cost(2*p.amount,{gain,...(environment>1?{trainingEnvironment:{kind:'chartered-temple',factor:environment}}:{sustainedRemaining:remaining})}):bad;}
 if(k==='petition'){const b=p.beneficiary??a;return (!active(req,s)||['declined','spent'].includes(req.status))&&(infrastructurePurposes.includes(p.purpose)?infrastructurePetition(s,a,m,l,p):transcendentPurposes.includes(p.purpose)?transcendentPetition(s,a,m,l,p):apexPurposes.includes(p.purpose)?apexPetition(s,a,m,l,p):advancedPurposes.includes(p.purpose)?advancedPetition(s,a,m,l,p):middlePurposes.includes(p.purpose)?middlePetition(s,a,m,l,p):p.purpose==='communion'?!r:p.purpose==='benediction'?r>=2:r>=3&&a!==b&&local(s,a,b))&&s.time<=MAX-p.seconds-l.permissionSeconds?cost(2,{beneficiary:b}):bad;}
 if(k==='commune')return !r&&approved('communion')?cost(3):bad;
 if(k==='consecrate')return r===1?cost(6):bad;
 if(k==='prepare-rite'){const gain=Math.min(cap(s,a,l,m)-m.charge,ritePreparation(s,a,l,m,((profiles[s.actors[a]?.living?.development?.potential?.find(g=>g.disciplines.includes('mysticism-vessel'))?.profile]?.[0]??efficiency)+mysticRiteGain(s,a,l,m))*p.amount,cap(s,a,l,m)));return r>=2&&gain>0?cost(2*p.amount,{gain,sustainedRemaining:cap(s,a,l,m)-m.charge,...(l.liturgyRequirements?{sustainedStop:'reserve-full'}:{})}):bad;}
 if(k==='benediction')return r>=2&&approved('benediction')&&free(a)&&s.time<=MAX-p.seconds-l.blessingSeconds?spend(4,{beneficiary:a,blessingModifier:Math.min(6,2+Math.floor(modifier/3))}):bad;
 if(k==='offer-intercession'){const b=req?.beneficiary;return r>=3&&approved('intercession')&&local(s,a,b)&&free(b)&&s.time<=MAX-p.seconds-l.blessingSeconds?spend(6,{beneficiary:b,blessingModifier:Math.min(6,2+Math.floor(modifier/3))}):bad;}
 return bad;
}
export function applyMysticism(s,q,plan,success){
 const a=q.actorId,m=mFor(s,a),l=lawFor(s,a),{p,kind}=plan,site=s.mysticismSites?.[p.site];
 if(plan.charge)m.charge-=plan.charge;
 const earn=(actor,n)=>{const v=mFor(s,actor);if(grade(v)===n-1)v.proofs.push(mysticismNames[n-1]);};
 if(infrastructureKinds.includes(kind))return {kind,success,chargeSpent:plan.charge,...applyInfrastructure(s,q,plan,success)};
 if(mysticIdentityKinds.includes(kind))return {kind,success,chargeSpent:plan.charge,consecration:grade(m),...applyMysticIdentity(s,a,m,plan,success)};
 if(transcendentKinds.includes(kind)||['use-concord','use-theophany'].includes(kind)){const result=applyTranscendent(s,q,plan,success,earn);return {kind,success,chargeSpent:plan.charge,...(m?{consecration:grade(m),charge:m.charge}:{}),...(kind.startsWith('use-')?{modifier:plan.modifier}:{}),...(plan.presence?{manifestationPresence:plan.presence}:{}),...result};}
 if(apexKinds.includes(kind)||['use-incarnation','use-sovereign','use-sanctum'].includes(kind)){const result=applyApex(s,q,plan,success,earn);return {kind,success,chargeSpent:plan.charge,...(m?{consecration:grade(m),charge:m.charge}:{}),...(kind.startsWith('use-')?{modifier:plan.modifier}:{}),...(plan.presence?{manifestationPresence:plan.presence}:{}),...result};}
 if(advancedKinds.includes(kind)||['use-domain','use-mandate'].includes(kind)){const result=applyAdvanced(s,q,plan,success,earn);return {kind,success,chargeSpent:plan.charge,...(m?{consecration:grade(m),charge:m.charge}:{}),...(kind.startsWith('use-')?{modifier:plan.modifier}:{}),...(plan.presence?{manifestationPresence:plan.presence}:{}),...result};}
 if(middleKinds.includes(kind)||['use-manifestation','use-legate','use-sanctified'].includes(kind)){applyMiddle(s,q,plan,success,earn);return {kind,success,chargeSpent:plan.charge,...(m?{consecration:grade(m),charge:m.charge}:{}),...(plan.radiance?{radiance:{...plan.radiance,remaining:m.manifestation.remaining}}:{}),...(success&&plan.personalManifestation?{personalManifestation:{mission:plan.personalManifestation,...structuredClone(s.targets[plan.personalManifestation].mysticism.expression),remaining:m.manifestation.remaining,until:m.manifestation.until}}:{}),...(kind.startsWith('use-')?{modifier:plan.modifier}:{})};}
 if(kind==='use-blessing'){s.mysticismBlessings[a].status='spent';return {kind,success,modifier:plan.modifier,...(plan.personalBenediction?{chargeSpent:plan.charge,charge:m.charge,...(success?{personalBenediction:structuredClone(plan.personalBenediction)}:{})}:{})};}
 if(!success){const backlash=plan.intensiveCultivation?protectedCultivationLoss(Math.min(m.charge,Math.ceil(cap(s,a,l,m)/20)),plan.cultivationProtection):0;if(backlash)m.charge-=backlash;return {kind,success,chargeSpent:plan.charge+backlash,...(backlash?{backlash:{charge:backlash},charge:m.charge}:{})};}
 if(kind==='assess')m.assessed=true;
 else if(kind==='petition')(s.mysticismRequests??={})[a]={site:p.site,purpose:p.purpose,beneficiary:plan.beneficiary,status:'pending',until:s.time+l.permissionSeconds,...(p.mission?{mission:p.mission}:{})};
 else if(kind==='answer'||kind==='decline')s.mysticismRequests[plan.subject].status=kind==='answer'?'approved':'declined';
 else if(kind==='commune'){s.mysticismRequests[a].status='spent';m.patron=site.patron;m.site=p.site;earn(a,1);}
 else if(kind==='consecrate')earn(a,2);
 else if(kind==='prepare-rite')m.charge+=plan.gain;
 else if(kind==='study-liturgy'){const r=grade(m);(m.liturgy??=[])[r]=(m.liturgy[r]??0)+plan.gain;}
 else if(kind==='benediction'||kind==='offer-intercession'){s.mysticismRequests[a].status='spent';if(kind==='benediction')earn(a,3);(s.mysticismBlessings??={})[plan.beneficiary]={site:p.site,source:a,status:kind==='benediction'?'ready':'offered',until:s.time+l.blessingSeconds,modifier:plan.blessingModifier};}
 else if(kind==='accept-intercession'){s.mysticismBlessings[a].status='ready';earn(plan.source,4);}
 else if(kind==='decline-intercession')s.mysticismBlessings[a].status='declined';
 return {kind,success,...(success&&kind==='study-liturgy'?{liturgyGain:plan.gain}:{}),...(m?{consecration:grade(m),charge:m.charge}:{}),...(kind==='assess'?{potential:potential(s,a)}:{})};
}
function personalBenedictions(s,a){const expressions=new Map();for(const t of Object.values(s.targets??{})){const p=t.mysticismUse,x=p?.personal;if(x?.owner!==a||t.secret||!t.context.requiresKnowledge.every(k=>known(s,a,k))||!known(s,a,s.mysticismSites[p.site].fact))continue;const key=JSON.stringify([x.name,p.site,x.focus]);if(!expressions.has(key))expressions.set(key,{name:x.name,site:p.site,focus:x.focus,stage:'Foundation',demonstrations:0});}for(const h of Object.values(s.history??{})){const x=h.result?.mysticism?.personalBenediction;if(!h.result.success||x?.owner!==a)continue;const v=expressions.get(JSON.stringify([x.name,x.site,x.focus]));if(v){v.stage='Emerging';v.demonstrations++;}}return [...expressions.values()];}
export function mysticismView(s,a){const m=mFor(s,a),l=lawFor(s,a),b=s.mysticismBlessings?.[a],r=s.mysticismRequests?.[a],incoming=Object.entries(s.mysticismRequests??{}).filter(([,x])=>s.mysticismSites?.[x.site]?.patron===a&&active(x,s)&&x.status==='pending').map(([petitioner,x])=>({petitioner,...x}));return {...infrastructureView(s,a),...(m?{mysticism:{...(personalBenedictions(s,a).length?{personalBenedictions:personalBenedictions(s,a)}:{}),consecration:{number:grade(m),name:mysticismNames[grade(m)-1]??'Uninitiated',total:mysticismTotal,implementedThrough:l.maxConsecration},charge:{current:m.charge,capacity:cap(s,a,l,m)},...(l.liturgyRequirements?.[grade(m)]?{liturgy:{rite:mysticismNames[grade(m)],current:m.liturgy?.[grade(m)]??0,required:l.liturgyRequirements[grade(m)]}}:{}),...(l.breakthroughChargePercent?.[grade(m)]?{breakthroughCharge:{minimum:breakthroughCharge(s,l,m),current:m.charge}}:{}),...(m.assessed?{potential:potential(s,a)}:{}),...(m.patron?{patron:m.patron,site:m.site}:{}),...mysticIdentityView(s,a,l,m),...sacredRefinementView(s,a,l,m),...middleView(s,m),...advancedView(s,a,m),...apexView(s,a,m),...transcendentView(s,a,m),...(active(r,s)?{petition:{...r}}:{})}}:{}),...(active(b,s)&&['ready','offered'].includes(b.status)?{mysticBlessing:{...b}}:{}),...(incoming.length?{mysticismPetitions:incoming}:{}),...(!m?advancedView(s,a,m):{}),...(!m?apexView(s,a,m):{}),...(!m?transcendentView(s,a,m):{}),...(m&&transcendentView(s,a,m).incomingConcords?{incomingConcords:transcendentView(s,a,m).incomingConcords}:{}),...(m&&apexView(s,a,m).incomingRestorations?{incomingRestorations:apexView(s,a,m).incomingRestorations}:{}),...(m&&advancedView(s,a,m).incomingMiracles?{incomingMiracles:advancedView(s,a,m).incomingMiracles}:{}),...(m&&advancedView(s,a,m).incomingMinistry?{incomingMinistry:advancedView(s,a,m).incomingMinistry}:{})};}
