import {protectedCultivationLoss} from './native-trauma.mjs';
import {validArtifactSpirit,artifactSpiritActive,bindMobileArtifact} from './runic-host.mjs';
import {innateCovenant,resonanceCapacity,resonanceRecovery,resonanceRelief,covenantAscension,manifestationCost,validateCovenantRefinement,validateNexusBatch,prepareNexusBatch,covenantRefinementView} from './covenant-refinement.mjs';
import {infrastructureKinds,validateCovenantInfrastructure,registerCovenantInfrastructure,validateInfrastructureTarget,prepareInfrastructure,consumeInfrastructure,applyInfrastructure,covenantInfrastructureView,disembodiedCovenantAction} from './covenant-infrastructure.mjs';
import {covenantSilenceResistance,validateCovenantIdentityLaw,enrollCovenantIdentity,validCovenantIdentity,covenantGift,covenantIdentityEffects,identityKinds,validateIdentityTarget,prepareIdentity,applyIdentity,covenantIdentityView} from './covenant-identity.mjs';
import {covenantManifestationPresence,apexNames,apexProofs,apexPrinciples,apexKinds,apexCovenantReady,validateApexActor,validateCovenantFields,validateApexTarget,prepareApexCovenant,consumeSovereignPermission,applyApexCovenant,apexCovenantView,covenantField} from './covenant-apex.mjs';
import {advancedNames,advancedProofs,advancedPrinciples,advancedCovenantReady,validateAdvancedActor,validateCovenantNetworks,registerCovenantNetworks,advancedKinds,validateAdvancedTarget,validNetworkUse,prepareAdvancedCovenant,consumeAdvancedPermission,applyAdvancedCovenant,advancedCovenantView} from './covenant-advanced.mjs';
import {middleNames,middleProofs,middlePrinciples,covenantCapacity,intermediateCovenantReady,validMiddleActor,validMiddlePact,middleKinds,validateMiddleTarget,validMiddleUse,validCooperativeMethod,validGuardianUse,guardianView,prepareMiddleCovenant,consumeMiddlePermission,applyMiddleCovenant,middleCovenantView} from './covenant-middle.mjs';
// Spirit Covenant Arts: early reconstructed native laws. Independent actors, not owned summons.
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const id=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(k)&&!['__proto__','constructor','prototype'].includes(k);
const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b,MAX=Number.MAX_SAFE_INTEGER;
const unique=a=>Array.isArray(a)&&new Set(a).size===a.length;
const live=(s,a)=>!!s.actors[a]?.living&&s.actors[a].living.health.hp>0&&!s.lifecycles?.[a]?.death&&artifactSpiritActive(s,a);
const local=(s,a,b)=>live(s,a)&&live(s,b)&&s.actors[a].location===s.actors[b].location;
const known=(s,a,f)=>s.actors[a]?.knowledge.includes(f);
const grade=m=>m.proofs.length;
const profiles={F:[1,0,400],E:[2,0,250],D:[3,1,150],C:[4,2,100],B:[6,3,60],A:[9,5,30],S:[14,8,9],SS:[20,12,1]};
const potential=(s,a)=>s.actors[a]?.living?.development?.potential?.find(g=>g.disciplines.includes('covenant'))?.profile;
const names=['Spiritual Perception','Spirit Communion','Resonant Attunement','Covenant Formation','Harmonic Channeling',...middleNames,...advancedNames,...apexNames];
export const covenantGrades=Object.freeze(names);
export const covenantIntent='cultivate-covenant';
export const nexusCounts=Object.freeze({core:1,facet:12,axis:8,channel:96,node:144,link:264,chamber:12,sovereignty:1});
const proofs=['perception','communion','attunement','binding','harmony',...middleProofs,...advancedProofs,...apexProofs],principles=['communication','resonance','reciprocity','harmony',...middlePrinciples,...advancedPrinciples,...apexPrinciples];
// Persist native per-principle workloads in new laws only. Legacy scalar
// requirements remain valid; neither time nor enrollment grants attainment.
const studyRequired=(l,k)=>l.studyRequirements?.[k]??l.study;
export function withCovenantProgressionDifficulty(l,mode='standard'){
 if(!['standard','high'].includes(mode))throw Error('invalid progression difficulty');
 if(mode==='standard')return l;
 return {...l,groupedAptitude:true,studyRequirements:Object.fromEntries(principles.slice(0,l.maxGrade-1).map((k,i)=>[k,Math.round(14400*1.43**i)])),foundationNexus:[{facet:8},{axis:4,channel:12},{node:12,chamber:1},{node:24,link:24}]};
}
function validStudyRequirements(l){
 const ks=principles.slice(0,l.maxGrade-1),v=l.studyRequirements;
 return v===undefined||!!l.refinementLaw&&only(v,ks)&&Object.keys(v).length===ks.length&&ks.every((k,i)=>int(v[k],1,100000000)&&(i===0||v[k]>v[ks[i-1]]));
}
function topology(){const p={core:{group:'core',minimum:1,requires:[]}};
 for(let j=1;j<=12;j++)p['facet-'+j]={group:'facet',minimum:1,requires:['core']};
 for(let j=1;j<=8;j++)p['axis-'+j]={group:'axis',minimum:2,requires:['facet-'+j]};
 for(let j=1;j<=96;j++)p['channel-'+j]={group:'channel',minimum:2,requires:['axis-'+(1+(j-1)%8)]};
 for(let j=1;j<=144;j++)p['node-'+j]={group:'node',minimum:3,requires:['channel-'+(1+(j-1)%96)]};
 for(let j=1;j<=264;j++)p['link-'+j]={group:'link',minimum:4,requires:['node-'+(1+(j-1)%144)]};
 for(let j=1;j<=12;j++)p['chamber-'+j]={group:'chamber',minimum:j===1?3:5,requires:['node-'+j,'node-'+(j+12)]};
 p.sovereignty={group:'sovereignty',minimum:14,requires:Array.from({length:12},(_,i)=>'chamber-'+(i+1))};return p;
}
export function candidateCovenantLaw(){return {name:'Spirit Covenant Arts early candidate',maxGrade:5,reserve:20,reserveGain:4,maxStrain:24,study:6,positions:topology()};}
function validLaw(l){if(!only(l,['name','maxGrade','reserve','reserveGain','maxStrain','study','positions','identity','infrastructure','refinementLaw','studyRequirements','foundationNexus','groupedAptitude'])||l.groupedAptitude!==undefined&&(l.groupedAptitude!==true||!l.identity)||typeof l.name!=='string'||!l.name.trim()||![5,9,12,15].includes(l.maxGrade)||!['reserve','reserveGain','maxStrain','study'].every(k=>int(l[k],1,1000))||!rec(l.positions)||Object.keys(l.positions).length!==538)throw Error('invalid Covenant law');
 if(own(l,'infrastructure')&&(l.infrastructure!==true||l.maxGrade!==15))throw Error('invalid Covenant infrastructure law');
 if(!validStudyRequirements(l))throw Error('invalid native principle workload');
 if(own(l,'foundationNexus')&&(!Array.isArray(l.foundationNexus)||l.foundationNexus.length!==4||!l.foundationNexus.every((v,i)=>only(v,Object.keys(legacyNexus[i]))&&Object.entries(legacyNexus[i]).every(([k,n])=>int(v[k],n,k==='chamber'?1:nexusCounts[k])))))throw Error('invalid Covenant foundation nexus');
 validateCovenantIdentityLaw(l);validateCovenantRefinement(l);
 for(const [k,p] of Object.entries(topology())){const v=l.positions[k];if(!only(v,['group','minimum','requires'])||v.group!==p.group||v.minimum!==p.minimum||!unique(v.requires)||v.requires.length!==p.requires.length||!p.requires.every(x=>v.requires.includes(x)))throw Error('invalid Covenant Nexus');}}

const counts=(l,m,g)=>m.open.filter(k=>l.positions[k]?.group===g).length;
const legacyNexus=[{facet:4},{axis:2,channel:4},{node:4,chamber:1},{node:8,link:8}];
const nexusRequirement=(l,n)=>(l.foundationNexus??legacyNexus)[n-2]??{};
const ready=(l,m,n)=>n===1||m.study[principles[n-2]]===studyRequired(l,principles[n-2])&&(n<=5?Object.entries(nexusRequirement(l,n)).every(([k,v])=>counts(l,m,k)>=v):n<=9?intermediateCovenantReady(l,m,n):n<=12?advancedCovenantReady(l,m,n):apexCovenantReady(l,m,n));
const spirit=(s,k)=>s.spirits?.[k];
const mFor=(s,a)=>s.covenant?.[a];
const lawFor=(s,a)=>s.covenantLaws?.[mFor(s,a)?.law];
const attuned=(s,a,b)=>mFor(s,a)?.attuned===b||mFor(s,a)?.additionalAttunement===b;
// Additional communion channels are lawful only through earned attunement or
// congenital sight of an already disclosed spirit. Neither substitutes consent.
function communionChannel(s,a,b){const m=mFor(s,a),d=spirit(s,b),l=lawFor(s,a);if(!m||!d)return null;if(m.perceived===b)return 'perceived';if(grade(m)<2||!known(s,a,d.fact))return null;if(attuned(s,a,b))return 'attuned';return innateCovenant(s,a,l,'eyes-of-the-primordial-spirit','perception')?'primordial-sight':null;}
// Expanded attention is native Nexus control, not consent or a second spirit's power.
const communionFacetLimit=(s,a,l,m)=>grade(m)>=7||innateCovenant(s,a,l,'eternal-harmonic-heart','resilience')?4:grade(m)>=3||innateCovenant(s,a,l,'eyes-of-the-primordial-spirit','perception')?3:2;
function priorPersonalCommunion(s,a,b,x){return Object.values(s.history??{}).some(({result:r})=>{const y=r.covenant?.personalCommunion;return r.success&&y?.owner===a&&y.spirit!==b&&y.name===x.name&&y.facets.length<=x.facets.length&&y.facets.every(k=>x.facets.includes(k));});}
const reserved=c=>['offered','accepted','active','fulfilled'].includes(c?.status);
const burden=(s,a)=>Object.entries(s.covenantPacts??{}).filter(([,p])=>reserved(p.state)&&(p.initiator===a||p.spirit===a&&p.state.status!=='offered')).length;
const member=(p,a)=>p.initiator===a||p.spirit===a;
const other=(p,a)=>p.initiator===a?p.spirit:p.initiator;
const share=(p,a)=>p.initiator===a?'initiator':'spirit';
const termsDone=(p,c)=>c.paid.initiator===p.terms.initiator&&c.paid.spirit===p.terms.spirit;
function draw(s){let x;do{s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;x=s.rng;}while(x>=4294967000);let n=x%1000;for(const [k,v] of Object.entries(profiles)){if(n<v[2])return k;n-=v[2];}throw Error('invalid Covenant potential');}
function validPact(s,k,p){
 if(!id(k)||!only(p,['law','initiator','spirit','fact','duration','terms','state'])||p.initiator===p.spirit||!spirit(s,p.spirit)||!mFor(s,p.initiator)||!mFor(s,p.spirit)||mFor(s,p.initiator).law!==p.law||mFor(s,p.spirit).law!==p.law||s.world?.facts[p.fact]?.entityId!==k||s.world.facts[p.fact].kind!=='fact'||!own(s.world.entities,k)||!int(p.duration,30,3600)||!only(p.terms,['initiator','spirit'])||!int(p.terms.initiator,1,6)||!int(p.terms.spirit,1,6))throw Error('invalid Covenant pact');
 if(!own(p,'state'))return;
 const c=p.state;if(!only(c,['status','paid','until','channeled','amendment','extended','permission','coordinated','projected','embodied','embodimentUsed','renewal','guardian'])||!['offered','accepted','active','fulfilled','withdrawn','breached','closed'].includes(c.status)||!only(c.paid,['initiator','spirit'])||!int(c.paid.initiator,0,p.terms.initiator)||!int(c.paid.spirit,0,p.terms.spirit)||typeof c.channeled!=='boolean'||!attuned(s,p.initiator,p.spirit)||grade(mFor(s,p.initiator))<3)throw Error('invalid Covenant pact state');
 const sealed=own(c,'until');
 if(sealed&&(!int(c.until,0,MAX)||c.until-s.time>p.duration+(c.extended??0)||grade(mFor(s,p.initiator))<4)||['active','fulfilled','breached','closed'].includes(c.status)&&!sealed||['offered','accepted'].includes(c.status)&&sealed||!sealed&&(c.paid.initiator||c.paid.spirit||c.channeled)||c.channeled&&(!termsDone(p,c)||grade(mFor(s,p.initiator))<5)||c.status==='active'&&termsDone(p,c)||['fulfilled','closed'].includes(c.status)&&!termsDone(p,c)||c.status==='breached'&&(termsDone(p,c)||s.time<c.until))throw Error('invalid Covenant settlement');
 if(!validMiddlePact(s,k,p))throw Error('invalid intermediate Covenant pact');
}
export function validateCovenant(s){
 for(const k of ['covenantLaws','covenant','spirits','covenantPacts','spiritMessages'])if(own(s,k)&&!rec(s[k]))throw Error('invalid Covenant registry');
 for(const [k,l] of Object.entries(s.covenantLaws??{})){if(!id(k))throw Error('invalid Covenant law identity');validLaw(l);}
 for(const [a,d] of Object.entries(s.spirits??{})){if(!id(a)||!s.actors[a]?.living||!only(d,['fact','axis','nature','artifact'])||own(d,'artifact')&&!validArtifactSpirit(s,a,d.artifact)||!int(d.axis,1,8)||!id(d.nature)||s.world?.facts[d.fact]?.kind!=='fact'||!s.world.entities[s.world.facts[d.fact].entityId]?.links?.some(x=>x.kind==='actor'&&x.id===a)||!known(s,a,d.fact))throw Error('invalid independent spirit');}
 for(const [a,m] of Object.entries(s.covenant??{})){const l=lawFor(s,a);if(!s.actors[a]?.living||!l||!own(profiles,potential(s,a))||!only(m,['law','proofs','open','study','cru','strain','assessed','perceived','communion','attuned','binding','harmony','refinement','coordination','projection','embodiment','additionalAttunement','attunementOffer','aspect','transformation','network','integration','sovereignScope','worldManifestation','realmManifestation','personalProcessions','evolutions'])||!unique(m.proofs)||grade(m)>l.maxGrade||!m.proofs.every((p,i)=>p===proofs[i]&&ready(l,m,i+1))||!unique(m.open)||m.open.includes('core')!==(grade(m)>0)||!m.open.every(k=>own(l.positions,k)&&l.positions[k].minimum<=grade(m)&&l.positions[k].requires.every(x=>m.open.includes(x)))||!only(m.study,principles)||Object.entries(m.study).some(([k,v])=>!int(v,1,studyRequired(l,k))||principles.indexOf(k)+1>grade(m))||!int(m.cru,0,resonanceCapacity(s,a,l,m))||!int(m.strain,0,l.maxStrain)||typeof m.assessed!=='boolean'||burden(s,a)>covenantCapacity(l,m)||!validMiddleActor(s,a,l,m)||!validateAdvancedActor(s,a,l,m)||!validateApexActor(s,a,l,m)||!validCovenantIdentity(s,a,l,m))throw Error('invalid Covenant actor');
 if(grade(m)>0?(!spirit(s,m.perceived)||!known(s,a,spirit(s,m.perceived).fact)):own(m,'perceived'))throw Error('invalid Covenant perception');
 if(grade(m)>=2?(!only(m.communion,['spirit','fact'])||m.communion.spirit!==m.perceived||!known(s,a,m.communion.fact)||s.world?.facts[m.communion.fact]?.kind!=='fact'):own(m,'communion'))throw Error('invalid Covenant communion');
 if(grade(m)>=3?(m.attuned!==m.perceived||!m.open.includes('axis-'+spirit(s,m.attuned).axis)):own(m,'attuned'))throw Error('invalid Covenant attunement');
 const b=s.covenantPacts?.[m.binding],h=s.covenantPacts?.[m.harmony];
 if(grade(m)>=4?(!b||b.initiator!==a||!own(b.state,'until')):own(m,'binding'))throw Error('invalid Covenant binding');
 if(grade(m)>=5?(!h||h.initiator!==a||!h.state?.channeled):own(m,'harmony'))throw Error('invalid Covenant harmony');}
 for(const [k,p] of Object.entries(s.covenantPacts??{}))validPact(s,k,p);
 for(const [a,c] of Object.entries(s.spiritMessages??{})){if(!only(c,['spirit','fact','until'])||!mFor(s,a)||a===c.spirit||!spirit(s,c.spirit)||!known(s,c.spirit,c.fact)||s.world?.facts[c.fact]?.kind!=='fact'||!int(c.until,1,MAX)||c.until-s.time>120)throw Error('invalid spirit message');}
 validateCovenantNetworks(s);validateCovenantFields(s);validateCovenantInfrastructure(s);
 for(const t of Object.values(s.targets))validateCovenantTarget(s,t);
}
// An established spiritual acquaintance and a completed historical pact
// are not current consent. Only newly authored parties and a newly authored
// pact may be initialized together; no live permission is manufactured.
export function historicalCovenant(s,a,choice,world){
 const m=mFor(s,a),l=lawFor(s,a),n=choice.grade,peer=spirit(s,choice.spirit);
 if(!only(choice,['grade','spirit','communionFact','completedPact','cru','strain'])||!int(n,1,Math.min(5,l.maxGrade))||!peer||!known(s,a,peer.fact))throw Error('invalid historical Covenant attainment');
 const {grade:level,spirit:other,communionFact,completedPact,...rest}=choice,open=[],seen=new Set(),add=k=>{if(seen.has(k))return;const p=l.positions[k];if(!p||p.minimum>n)throw Error('invalid historical Covenant position');for(const x of p.requires)add(x);seen.add(k);open.push(k);};
 add('core');
 if(l.foundationNexus)for(let level=2;level<=n;level++)for(const [group,count] of Object.entries(nexusRequirement(l,level)))for(let i=1;i<=count;i++)add(group+'-'+i);
 const patch={...rest,proofs:proofs.slice(0,n),open,study:Object.fromEntries(principles.slice(0,n-1).map(k=>[k,studyRequired(l,k)])),perceived:other};
 if(n>=2){if(!known(s,a,communionFact)||!known(s,other,communionFact)||s.world.facts[communionFact]?.kind!=='fact')throw Error('historical communion requires known shared teaching');for(let i=1;i<=4;i++)add('facet-'+i);patch.communion={spirit:other,fact:communionFact};}
 if(n>=3){add('axis-'+peer.axis);for(let i=1;i<=4;i++)add('channel-'+i);patch.attuned=other;}
 if(n>=4){
  const p=s.covenantPacts?.[completedPact];
  if(!p||p.state||p.initiator!==a||p.spirit!==other||!world.registered.actors.includes(other)||!world.registered.covenantPacts.includes(completedPact)||!known(s,a,p.fact)||!known(s,other,p.fact))throw Error('historical completed pact requires newly authored parties');
  for(let i=1;i<=4;i++)add('node-'+i);add('chamber-1');patch.binding=completedPact;
  // Completed and closed before the current story; no active permission.
  p.state={status:'closed',paid:{...p.terms},until:s.time,channeled:n>=5};
  if(n>=5){for(let i=1;i<=8;i++)add('link-'+i);patch.harmony=completedPact;}
 }
 return patch;
}
export function registerCovenant(s,inputs){
 for(const [k,l] of Object.entries(inputs.covenantLaws??{})){const d=s.covenantLaws??={};if(!id(k)||own(d,k))throw Error('duplicate Covenant law');validLaw(l);d[k]=structuredClone(l);}
 for(const [a,p] of Object.entries(inputs.covenantEnroll??{})){const actor=s.actors[a],l=s.covenantLaws?.[p?.law],d=s.covenant??={};if(!actor?.living||!l||own(d,a)||!only(p,['law','talent','focus']))throw Error('invalid Covenant enrollment');const old=potential(s,a);
 if(old!==undefined){if(own(p,'talent')||!own(profiles,old))throw Error('existing Covenant potential');}else{const t=p.talent;if(!only(t,['group','disciplines','profile'])||!id(t.group)||!unique(t.disciplines)||!t.disciplines.includes('covenant')||!t.disciplines.every(id)||own(t,'profile')&&!own(profiles,t.profile))throw Error('invalid Covenant potential');const dev=actor.living.development??={ancestry:{lineages:[]},constitutions:[],potential:[]};if(dev.potential.some(g=>g.group===t.group||g.disciplines.some(k=>t.disciplines.includes(k))))throw Error('overlapping potential');dev.potential.push({...t,profile:t.profile??draw(s)});}
 enrollCovenantIdentity(s,a,l,p);
 d[a]={law:p.law,proofs:[],open:[],study:{},cru:0,strain:0,assessed:false};}
 for(const k of ['spirits','covenantPacts'])for(const [i,v] of Object.entries(inputs[k]??{})){const d=s[k]??={};if(!id(i)||own(d,i)||k==='covenantPacts'&&own(v,'state'))throw Error('invalid Covenant registration');d[i]=structuredClone(v);if(k==='spirits'&&v.artifact){if(!own(inputs.actors,i))throw Error('invalid artifact awakening');bindMobileArtifact(s,i,v.artifact);if(!artifactSpiritActive(s,i))throw Error('invalid artifact awakening');}}
 registerCovenantNetworks(s,inputs);registerCovenantInfrastructure(s,inputs);
}
const kinds=['assess','perceive-spirit','open-position','open-nexus-batch','study','resonate','regulate','offer-communion','receive-communion','attune-spirit','offer-pact','accept-pact','seal-pact','contribute-resonance','withdraw-pact','settle-pact',...middleKinds,...advancedKinds,...apexKinds,...identityKinds,...infrastructureKinds];
export function validateCovenantTarget(s,t){
 if(own(t,'covenant')){const p=t.covenant,l=s.covenantLaws?.[p?.law],base=['law','kind','seconds','dc'],fields=x=>only(p,[...base,...x]);if(!l||!only(t,['location','progress','covenant','secret','opportunity','cultivationAid'])||!kinds.includes(p.kind)||!int(p.seconds,1,3600)||!int(p.dc,1,1000))throw Error('invalid Covenant target');if(infrastructureKinds.includes(p.kind)){validateInfrastructureTarget(s,l,t);return;}if(identityKinds.includes(p.kind)){validateIdentityTarget(l,p);return;}if(apexKinds.includes(p.kind)){validateApexTarget(s,l,t);return;}if(advancedKinds.includes(p.kind)){validateAdvancedTarget(s,l,t);return;}if(middleKinds.includes(p.kind)){validateMiddleTarget(s,l,t);return;}let ok=false;
 if(p.kind==='assess')ok=fields([]);
 else if(p.kind==='receive-communion'&&own(p,'personal')){const x=p.personal;ok=fields(['subject','personal'])&&own(s.spirits,p.subject)&&only(x,['owner','name','facets'])&&s.covenant?.[x.owner]?.law===p.law&&typeof x.name==='string'&&x.name.trim().length>0&&x.name.length<=80&&unique(x.facets)&&int(x.facets.length,1,4)&&x.facets.every(k=>/^facet-(?:[1-9]|1[012])$/.test(k)&&own(l.positions,k));}
 else if(['perceive-spirit','receive-communion','attune-spirit'].includes(p.kind))ok=fields(['subject'])&&own(s.spirits,p.subject);
 else if(p.kind==='offer-communion')ok=fields(['subject','fact'])&&own(s.covenant,p.subject)&&s.world?.facts[p.fact]?.kind==='fact'&&p.seconds>=2;
 else if(p.kind==='open-nexus-batch')ok=validateNexusBatch(l,p);
 else if(p.kind==='open-position')ok=fields(['subject'])&&own(l.positions,p.subject)&&p.subject!=='core';
 else if(p.kind==='study')ok=fields(['subject','effort'])&&principles.indexOf(p.subject)>=0&&principles.indexOf(p.subject)<l.maxGrade-1&&int(p.effort,1,10)&&p.seconds>=p.effort;
 else if(['resonate','regulate'].includes(p.kind))ok=fields(['amount'])&&int(p.amount,1,4)&&p.seconds>=2*p.amount;
 else ok=fields(['subject'])&&s.covenantPacts?.[p.subject]?.law===p.law&&p.seconds>=2;
 if(!ok)throw Error('invalid Covenant action');}
 if(own(t,'covenantUse')){const p=t.covenantUse;if(p?.mode==='network'){if(!only(t,['location','progress','context','secret','covenantUse','combat'])||!validNetworkUse(s,t))throw Error('invalid network use');return;}if(!only(t,['location','progress','context','secret','covenantUse','combat'])||!only(p,['law','pact','mode','method','focus','source','guardian'])||own(p,'guardian')&&!validGuardianUse(s,t)||(own(p,'method')||own(p,'focus')||own(p,'source'))&&!validCooperativeMethod(s,t)||own(p,'mode')&&!validMiddleUse(s,s.covenantLaws?.[p.law]??{},p)||!own(s.covenantLaws,p.law)||!own(s.covenantPacts,p.pact)||s.covenantPacts[p.pact].law!==p.law||!t.context||t.context.seconds<4)throw Error('invalid Covenant use');}
}
export function prepareCovenant(s,q,t){
 const a=q.actorId,m=mFor(s,a),l=lawFor(s,a),p=t.covenant??t.covenantUse,bad={reason:'covenant-capability'};
 if(!p)return null;if(!m||!l||m.law!==p.law||(!live(s,a)&&!disembodiedCovenantAction(s,q,t))||s.actors[a].location!==t.location)return bad;
 const r=grade(m),[learning,modifier]=profiles[potential(s,a)],k=p.kind??'channel-harmony',identity=covenantIdentityEffects(s,a,l,m,k,p),plan={p,kind:k,cru:0,strain:0,modifier:modifier+identity.modifier,action:t.covenantUse?{cost:t.context.cost,seconds:t.context.seconds,dc:t.context.dc}:{cost:0,seconds:p.seconds,dc:p.dc}};
 const presence=t.covenantUse?covenantManifestationPresence(s,a,plan.action.seconds):null;if(presence){plan.presence=presence;plan.modifier+=presence.control;}
 const spend=(cru,strain,extra={})=>{const cost=manifestationCost(s,a,l,m,extra,Math.max(cru?1:0,cru-identity.cru)),stress=Math.max(0,strain-identity.strain-(presence?.strainRelief??0));return m.cru<cost?{reason:'covenant-resonance'}:m.strain+stress>l.maxStrain?{reason:'covenant-strain'}:{...plan,...extra,cru:cost,strain:stress};};
 const certain=extra=>({...plan,...extra,action:{...plan.action,dc:0}});
 const gate=n=>r>=n-1&&(r>=n||ready(l,m,n));
 if(k==='assess')return !m.assessed?{...plan,action:{...plan.action,cost:1}}:bad;
 if(k==='perceive-spirit'){const d=spirit(s,p.subject);if(r||!d||!local(s,a,p.subject))return bad;return {...plan,perceive:p.subject,proof:'perception',action:{...plan.action,cost:2}};}
 if(!r)return bad;
 if(infrastructureKinds.includes(k))return prepareInfrastructure(s,q,t,l,m,plan,spend,certain);
 if(identityKinds.includes(k))return prepareIdentity(s,q,l,m,plan,spend);
 const field=covenantField(s,t.location);if(t.covenantUse&&field?.mode==='silent'&&covenantSilenceResistance(s,a)===1)return {reason:'covenant-silence'};
 if(apexKinds.includes(k))return prepareApexCovenant(s,q,t,l,m,plan,spend,certain,ready);
 if(advancedKinds.includes(k)||p.mode==='network')return prepareAdvancedCovenant(s,q,t,l,m,plan,spend,certain,ready);
 if(middleKinds.includes(k)||k==='channel-harmony'&&p.mode)return prepareMiddleCovenant(s,q,t,l,m,plan,spend,certain,ready);
 if(k==='open-nexus-batch')return prepareNexusBatch(s,a,l,m,p,spend);
 if(k==='resonate'){const gain=Math.min(resonanceCapacity(s,a,l,m)-m.cru,resonanceRecovery(s,a,l,m,(field?.mode==='silent'?covenantSilenceResistance(s,a):(m.aspect?6:4)+(field?.mode==='resonant'?2:0)+identity.gain)*p.amount,field?.mode));return gain?spend(0,1,{gain,...(l.studyRequirements&&!field?{sustainedGainField:'gain',sustainedRemaining:resonanceCapacity(s,a,l,m)-m.cru,sustainedStop:'reserve-full'}:{}),action:{...plan.action,cost:2*p.amount}}):bad;}
 if(k==='regulate'){const relief=Math.min(m.strain,resonanceRelief(s,a,l,m,(3+identity.relief)*p.amount));return relief?spend(0,0,{relief,...(l.studyRequirements?{sustainedGainField:'relief',sustainedRemaining:m.strain,sustainedStop:'strain-relieved'}:{}),action:{...plan.action,cost:p.amount}}):bad;}
 if(k==='open-position'){const x=l.positions[p.subject];return x&&r>=x.minimum&&!m.open.includes(p.subject)&&x.requires.every(k=>m.open.includes(k))?spend(2,1):bad;}
 // A sovereign field alters actual spirit perception in its region.
 // The field may change through independent agency, so do not batch its effect.
 if(k==='study'){
  const inherited=l.groupedAptitude&&['resonance','harmony','refinement'].includes(p.subject)&&innateCovenant(s,a,l,'eternal-harmonic-heart','resilience')?3+(m.evolutions?.['eternal-harmonic-heart']?.length??0):1;
  // The peer is present under an already fulfilled, mutually funded pact.
  // Study is personal; no new consent, contribution or peer action is assumed.
  const peer=l.groupedAptitude&&!field&&Object.values(s.covenantPacts??{}).some(b=>b.law===m.law&&member(b,a)&&b.state?.status==='fulfilled'&&b.state.until>=s.time+p.seconds&&known(s,a,b.fact)&&known(s,other(b,a),b.fact)&&local(s,a,other(b,a)));
  const environment=l.studyRequirements?(field?.mode==='resonant'?4:field?.mode==='silent'?0.25:peer?2:1):1;const j=principles.indexOf(p.subject),required=studyRequired(l,p.subject),aptitude=profiles[identity.studyProfile]?.[0]??learning,gain=Math.min(required-(m.study[p.subject]??0),innateCovenant(s,a,l,'eyes-of-the-primordial-spirit','perception')?required:Math.max(1,Math.floor(Math.max(1,aptitude+identity.learning)*p.effort*(l.studyRequirements?Math.max(1,Math.ceil(aptitude/3)):1)*environment*inherited*(l.studyRequirements?Math.max(1,Math.floor(Math.sqrt(covenantAscension(s,l,m)))):1))));return j>=0&&r>=j+1&&gain>0?spend(1,0,{studyGain:gain,...(l.studyRequirements&&(field||peer)?{trainingEnvironment:{kind:field?'spirit-field':'fulfilled-pact',factor:environment}}:{sustainedRemaining:required-(m.study[p.subject]??0)})}):bad;}
 if(k==='offer-communion'){
 if(!spirit(s,a)||a===p.subject||!local(s,a,p.subject)||!known(s,a,p.fact)||s.actors[a].agency&&!s.actors[a].agency.shareable.includes(p.fact)||mFor(s,p.subject)?.law!==m.law||!communionChannel(s,p.subject,a)||s.spiritMessages?.[p.subject]?.until>s.time||s.time>MAX-p.seconds-120)return bad;
 return certain({message:{recipient:p.subject,spirit:a,fact:p.fact,until:s.time+p.seconds+120}});}
 if(k==='receive-communion'){const c=s.spiritMessages?.[a],channel=communionChannel(s,a,p.subject),available=!!channel&&c?.spirit===p.subject&&local(s,a,p.subject)&&c.until>=s.time+p.seconds;
  if(p.personal){const x=p.personal,peer=s.actors[p.subject];if(r<2||x.owner!==a||x.facets.length>communionFacetLimit(s,a,l,m)||!available||channel!=='perceived'&&!priorPersonalCommunion(s,a,p.subject,x)||x.facets.some(k=>!m.open.includes(k))||known(s,a,c.fact)||!known(s,p.subject,c.fact)||peer.agency&&!peer.agency.shareable.includes(c.fact))return bad;
   return spend(3+x.facets.length,1,{modifier:plan.modifier+x.facets.length,personalCommunion:{owner:a,name:x.name,facets:[...x.facets],spirit:p.subject,fact:c.fact,...(channel!=='perceived'?{channel}: {})}});
  }
  return r===1&&gate(2)&&available&&channel==='perceived'?spend(3,1,{communion:{spirit:c.spirit,fact:c.fact},proof:'communion'}):bad;
 }
 if(k==='attune-spirit'){const d=spirit(s,p.subject);return r===2&&gate(3)&&m.perceived===p.subject&&local(s,a,p.subject)&&m.open.includes('axis-'+d?.axis)?spend(6,3,{attune:p.subject,proof:'attunement'}):bad;}
 const pactId=p.subject??p.pact,b=s.covenantPacts?.[pactId],c=b?.state;
 if(!b||!member(b,a)||!known(s,a,b.fact))return bad;
 const peer=other(b,a);
 if(k==='withdraw-pact')return reserved(c)&&(!own(c,'until')||s.time+p.seconds<c.until)?certain({pactId,withdraw:true}):bad;
 if(k==='settle-pact')return c&&['active','fulfilled'].includes(c.status)&&s.time>=c.until?certain({pactId,settle:termsDone(b,c)?'closed':'breached'}):bad;
 if(!local(s,a,peer))return bad;
 if(k==='offer-pact')return a===b.initiator&&r>=3&&attuned(s,a,b.spirit)&&known(s,peer,b.fact)&&!c&&burden(s,a)<covenantCapacity(l,m)&&burden(s,peer)<covenantCapacity(l,mFor(s,peer))&&grade(mFor(s,peer))>=1?certain({pactId,offer:true}):bad;
 if(k==='accept-pact')return a===b.spirit&&c?.status==='offered'&&burden(s,a)<covenantCapacity(l,m)?certain({pactId,accept:true}):bad;
 if(k==='seal-pact')return a===b.initiator&&gate(4)&&c?.status==='accepted'&&grade(mFor(s,peer))>=1&&s.time<=MAX-p.seconds-b.duration?spend(8,3,{pactId,seal:s.time+p.seconds+b.duration,proof:r===3?'binding':null}):bad;
 if(k==='contribute-resonance'){if(c?.status!=='active'||c.until<s.time+p.seconds)return bad;const side=share(b,a),amount=b.terms[side]-c.paid[side],otherM=mFor(s,peer);if(!amount||resonanceCapacity(s,peer,l,otherM)-otherM.cru<amount)return bad;return spend(amount+1,1,{pactId,contribute:{side,amount,peer}});}
 if(k==='channel-harmony')return a===b.initiator&&gate(5)&&c?.status==='fulfilled'&&!c.channeled&&c.until>=s.time+plan.action.seconds?spend(8,3,{pactId,channel:true,modifier:plan.modifier+4,proof:r===4?'harmony':null}):bad;
 return bad;
}
export function applyCovenant(s,q,p,success){
 const a=q.actorId,m=mFor(s,a),before=m.cru;m.cru-=p.cru;m.strain+=p.strain;
 const limit=lawFor(s,a).maxStrain,backlash=!success&&p.intensiveCultivation?protectedCultivationLoss(Math.min(limit-m.strain,Math.ceil(limit/20)),p.cultivationProtection):0;m.strain+=backlash;consumeMiddlePermission(s,p);consumeAdvancedPermission(s,p);consumeSovereignPermission(s,p);consumeInfrastructure(s,a,p);
 if(success){
 if(p.kind==='assess')m.assessed=true;
 if(p.perceive){m.perceived=p.perceive;m.open.push('core');const f=spirit(s,p.perceive).fact;if(!known(s,a,f))s.actors[a].knowledge.push(f);}
 if(p.kind==='open-position')m.open.push(p.p.subject);if(p.batch)m.open.push(...p.batch);
 if(p.studyGain)m.study[p.p.subject]=(m.study[p.p.subject]??0)+p.studyGain;
 m.cru+=p.gain??0;m.strain-=p.relief??0;
 if(p.message){const {recipient,...msg}=p.message;(s.spiritMessages??={})[recipient]=msg;}
 if(p.communion){m.communion={...p.communion};if(!known(s,a,p.communion.fact))s.actors[a].knowledge.push(p.communion.fact);delete s.spiritMessages[a];}
 if(p.personalCommunion){if(!known(s,a,p.personalCommunion.fact))s.actors[a].knowledge.push(p.personalCommunion.fact);delete s.spiritMessages[a];}
 if(p.attune)m.attuned=p.attune;
 if(p.pactId){const b=s.covenantPacts[p.pactId],c=b.state;
 if(p.offer)b.state={status:'offered',paid:{initiator:0,spirit:0},channeled:false};
 else if(p.accept)c.status='accepted';
 else if(p.seal){c.status='active';c.until=p.seal;if(p.proof)m.binding=p.pactId;}
 else if(p.contribute){const {side,amount,peer}=p.contribute;c.paid[side]+=amount;mFor(s,peer).cru+=amount;if(termsDone(b,c))c.status='fulfilled';}
 else if(p.withdraw)c.status='withdrawn';
 else if(p.settle)c.status=p.settle;
 else if(p.channel){c.channeled=true;if(p.proof)m.harmony=p.pactId;}
 }
 applyMiddleCovenant(s,a,m,p);applyAdvancedCovenant(s,a,m,p);applyApexCovenant(s,a,m,p);if(identityKinds.includes(p.kind))applyIdentity(s,a,m,p);if(infrastructureKinds.includes(p.kind))applyInfrastructure(s,a,p);
 if(p.proof)m.proofs.push(p.proof);}
 return {kind:p.kind,success,...(p.presence?{manifestationPresence:p.presence}:{}),...(backlash?{backlash:{strain:backlash}}:{}),grade:grade(m),cruDelta:m.cru-before,strain:m.strain,...(success&&p.proof?{proof:p.proof}:{}),...(success&&p.pactId?{pact:p.pactId,status:s.covenantPacts[p.pactId].state.status}:{}),...(success&&p.contribute?{transferred:p.contribute.amount,recipient:p.contribute.peer}:{}),...(success&&p.communion?{learned:p.communion.fact}:{}),...(success&&p.personalCommunion?{learned:p.personalCommunion.fact,personalCommunion:structuredClone(p.personalCommunion)}:{}),...(success&&p.manifestation?{manifestation:p.manifestation}:{}),...(success&&p.guardian?{guardian:{pact:p.pactId,...structuredClone(s.targets[p.guardian.target].covenantUse.guardian),...p.guardian}}:{}),...(success&&p.clearGuardian?{dismissedGuardian:p.pactId}:{}),...(success&&p.extend?{extendedBy:120}:{}),...(success&&p.renewUntil?{renewedUntil:p.renewUntil}:{}),...(success&&p.travel?{destination:p.travel.to}:{}),...(success&&p.networkId?{network:p.networkId}:{}),...(success&&p.aspect?{aspect:{...p.aspect}}:{}),...(success&&p.fieldEffect?{fieldEffect:{...p.fieldEffect}}:{}),...(success&&p.serviceTransfer?{service:{...p.serviceTransfer}}:{}),...(success&&p.receiveEcho?{learned:p.receiveEcho}:{})};
}
function personalCommunionView(s,a){const expressions=new Map();for(const t of Object.values(s.targets??{})){const p=t.covenant,x=p?.personal;if(p?.kind!=='receive-communion'||x?.owner!==a)continue;const key=JSON.stringify([x.name,p.subject,[...x.facets].sort()]);if(!expressions.has(key))expressions.set(key,{name:x.name,spirit:p.subject,facets:[...x.facets],stage:'Foundation',teachings:0});}const facts=new Map();for(const h of Object.values(s.history??{})){const x=h.result?.covenant?.personalCommunion;if(!h.result.success||x?.owner!==a)continue;const key=JSON.stringify([x.name,x.spirit,[...x.facets].sort()]),v=expressions.get(key);if(v){const known=facts.get(key)??new Set();known.add(x.fact);facts.set(key,known);v.teachings=known.size;v.stage=x.channel?'Evolved':'Emerging';if(x.channel)v.channel=x.channel;}}return [...expressions.values()];}
export function covenantView(s,a){const m=mFor(s,a);if(!m)return {};const l=lawFor(s,a),r=grade(m);return {covenant:{personalGuardians:guardianView(s,a),personalCommunions:personalCommunionView(s,a),grade:{number:r,name:names[r-1]??null,next:names[r]??null,total:15,implementedThrough:l.maxGrade},resonance:{current:m.cru,capacity:resonanceCapacity(s,a,l,m)},strain:{current:m.strain,maximum:l.maxStrain},...(l.foundationNexus&&r>=1&&r<5?{nextNexus:Object.fromEntries(Object.entries(nexusRequirement(l,r+1)).map(([group,required])=>[group,{required,current:counts(l,m,group)}]))}:{}),nexus:{open:m.open.length,total:538,groups:Object.fromEntries(Object.keys(nexusCounts).map(k=>[k,counts(l,m,k)]))},open:[...m.open],study:{...m.study},studyRequirements:Object.fromEntries(principles.slice(0,Math.min(r,l.maxGrade-1)).map(k=>[k,studyRequired(l,k)])),proofs:[...m.proofs],...middleCovenantView(l,m),...advancedCovenantView(s,a,l,m),...apexCovenantView(s,a,l,m),...covenantIdentityView(s,a,l,m),...covenantRefinementView(s,a,l,m),...(l.infrastructure?covenantInfrastructureView(s,a):{}),...(m.assessed?{potential:potential(s,a)}:{}),...(m.perceived?{perceived:m.perceived}:{}),...(m.attuned?{attuned:m.attuned}:{}),pacts:Object.entries(s.covenantPacts??{}).filter(([,p])=>member(p,a)&&known(s,a,p.fact)).map(([id,p])=>({id,other:other(p,a),terms:{...p.terms},duration:p.duration,...(p.state?{state:structuredClone(p.state),overdue:['active','fulfilled'].includes(p.state.status)&&s.time>=p.state.until}:{})})),...(s.spiritMessages?.[a]?{message:{spirit:s.spiritMessages[a].spirit,until:s.spiritMessages[a].until}}:{})}};}
