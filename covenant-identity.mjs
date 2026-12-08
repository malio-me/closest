import {groupedAptitudeGrade,planAptitudeImprovement} from './aptitude-profiles.mjs';
import {innateCovenant} from './covenant-refinement.mjs';
// Recovered Covenant aptitude families and Supreme names; candidate executable effects.
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const grades=['F','E','D','C','B','A','S','SS'],tiers=['common','uncommon','rare','exceptional','legendary','heavenly','divine'];
export const covenantAptitudes=['perception','communication','flexibility','architecture','conduit','manifestation','coordination','integration','network','environment','creativity','sovereignty','resilience'];
const names=['Spiritual Perception','Communication','Resonance Flexibility','Connection Architecture','Conduit','Manifestation','Harmonic Coordination','Integration','Network','Environmental Resonance','Covenant Creativity','Sovereign Resonance','Structural Resilience'];
const native='covenant-v1';
const specs=[
 ['throne-of-ten-thousand-spirits','Throne of Ten Thousand Spirits','network',3,7,11,'coordination','network','Harmonic Throne','Throne Beyond Distance','Ten thousand luminous spirit silhouettes gather around a celestial throne.'],
 ['eyes-of-the-primordial-spirit','Eyes of the Primordial Spirit','perception',1,3,6,'attunement','refinement','Primordial Sight','Nexus of Clear Vision','Two brilliant eyes open across a sky of interwoven spiritual currents.'],
 ['eternal-harmonic-heart','Eternal Harmonic Heart','resilience',1,5,10,'harmony','transformation','Harmonic Core','Everlasting Resonance','A heart of golden light sends concentric waves through the heavens.'],
 ['primordial-elemental-covenant-bloodline','Primordial Elemental Covenant Bloodline','environment',2,8,12,'projection','integration','Elemental Concord','Primordial Elemental Union','Eight streams of elemental light converge into a single celestial spiral.'],
 ['worldbound-covenant-soul','Worldbound Covenant Soul','sovereignty',3,13,15,'sovereignty','realm-manifestation','World Resonance','Realmbound Sovereignty','Luminous spiritual threads connect distant worlds beneath an immense celestial canopy.']
];
export function covenantHeritage(){
 const traits={},inheritanceCatalog={},supremeInheritances={};
 for(const [i,f] of covenantAptitudes.entries())for(const [j,g] of tiers.entries()){const k='covenant-'+f+'-'+g,lineage='covenant-line-'+f;
 const def={family:f,strength:j+1,minimum:Math.max(1,j-1)};
 if(j>=4)def.stages=[{name:'Awakened '+names[i],minimum:6,proof:'refinement',cost:8},{name:'Ascendant '+names[i],minimum:10,proof:'transformation',cost:12}];
 traits[k]=def;inheritanceCatalog[k]={name:g[0].toUpperCase()+g.slice(1)+' '+names[i],nativeLaw:native,grade:g,lineage,weight:1};}
 for(const [k,name,f,min,a,b,x,y,n1,n2,apparition] of specs){traits[k]={family:f,gift:f,minimum:min,stages:[{name:n1,minimum:a,proof:x,cost:12},{name:n2,minimum:b,proof:y,cost:20}]};inheritanceCatalog[k]={name,nativeLaw:native,grade:'supreme',lineage:k,weight:1};supremeInheritances[k]={nativeLaw:native,apparition};}
 return {traits,inheritanceCatalog,supremeInheritances};}
export function withCovenantIdentity(l){if(l.maxGrade!==15||own(l,'identity'))throw Error('invalid Covenant identity builder');return {...structuredClone(l),identity:{traits:covenantHeritage().traits}};}
const canon=x=>rec(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canon(x[k])])):Array.isArray(x)?x.map(canon):x;
export function validateCovenantIdentityLaw(l){if(!own(l,'identity'))return;if(l.maxGrade!==15||!only(l.identity,['traits'])||JSON.stringify(canon(l.identity.traits))!==JSON.stringify(canon(covenantHeritage().traits)))throw Error('invalid Covenant identity law');}
const dev=(s,a)=>s.actors[a]?.living?.development;
const trait=(s,a,k)=>dev(s,a)?.constitutions.find(c=>c.id===k&&c.nativeLaw===native&&c.origin==='inherited');
const profile=(s,a,k)=>dev(s,a)?.potential.find(g=>g.disciplines.includes(k))?.profile;
const key=f=>'covenant-'+f;
const aptitudeClusters=[[0,1,2],[2,3,4],[4,5,12],[1,6,7],[7,8,11],[8,9,11],[3,10],[9,12]];
const focused=(b,i,j,l)=>l.groupedAptitude?groupedAptitudeGrade(grades,b,i,j,aptitudeClusters):grades[Math.max(0,Math.min(7,b+(i===j?1:i===(j+1)%13?-1:0)))];
export function enrollCovenantIdentity(s,a,l,p){if(!l.identity){if(own(p,'focus'))throw Error('Covenant identity required');return;}
 const d=dev(s,a),b=grades.indexOf(profile(s,a,'covenant')),families=covenantAptitudes.map(key);
 if(b<0||own(p,'focus')&&!covenantAptitudes.includes(p.focus)||d.potential.some(g=>families.includes(g.group)||g.disciplines.some(k=>families.includes(k))))throw Error('invalid Covenant aptitude enrollment');
 let j=covenantAptitudes.indexOf(p.focus);if(j<0){do{s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;}while(s.rng>=4294967287);j=s.rng%13;}
 d.potential.push(...covenantAptitudes.map((f,i)=>({group:key(f),disciplines:[key(f)],profile:focused(b,i,j,l)})));}
export function validCovenantIdentity(s,a,l,m){const cs=(dev(s,a)?.constitutions??[]).filter(c=>c.nativeLaw===native&&c.origin==='inherited');
 if(!l.identity)return !own(m,'evolutions')&&!cs.length;
 const b=grades.indexOf(profile(s,a,'covenant')),ps=dev(s,a).potential;
 if(b<0||!covenantAptitudes.every(f=>ps.some(g=>g.group===key(f)&&g.disciplines.length===1&&g.disciplines[0]===key(f)))||!covenantAptitudes.some((_,j)=>covenantAptitudes.every((f,i)=>profile(s,a,key(f))===focused(b,i,j,l))))return false;
 const defs=covenantHeritage().inheritanceCatalog;
 for(const c of cs){const t=l.identity.traits[c.id],cat=s.inheritanceCatalog?.[c.id],d=defs[c.id];if(!t||!cat||cat.nativeLaw!==native||cat.grade!==d.grade||cat.lineage!==d.lineage||c.lineage!==cat.lineage||c.expression==='expressed'&&m.proofs.length<t.minimum||t.gift&&s.supremeInheritances?.[c.id]?.nativeLaw!==native)return false;}
 if(own(m,'evolutions')){if(!rec(m.evolutions)||!Object.keys(m.evolutions).length)return false;for(const [k,x] of Object.entries(m.evolutions)){const t=l.identity.traits[k];if(trait(s,a,k)?.expression!=='expressed'||!t?.stages||!Array.isArray(x)||x.length<1||x.length>2||!x.every((p,i)=>p===t.stages[i].proof&&m.proofs.includes(p)&&m.proofs.length>=t.stages[i].minimum))return false;}}
 return true;}
const expressed=(s,a,l)=>Object.entries(l?.identity?.traits??{}).filter(([k])=>trait(s,a,k)?.expression==='expressed');
export function covenantGift(s,a,f){const m=s.covenant?.[a],l=s.covenantLaws?.[m?.law],x=expressed(s,a,l).find(([,t])=>t.gift===f);return x?1+(m.evolutions?.[x[0]]?.length??0):0;}
export function remoteCovenantNetwork(s,a){const m=s.covenant?.[a],l=s.covenantLaws?.[m?.law];return covenantGift(s,a,'network')===3||!!m?.proofs.length&&innateCovenant(s,a,l,'throne-of-ten-thousand-spirits','network');}
export function covenantSilenceResistance(s,a){const m=s.covenant?.[a],l=s.covenantLaws?.[m?.law];return covenantGift(s,a,'sovereignty')===3?3:m?.proofs.length>=3&&innateCovenant(s,a,l,'worldbound-covenant-soul','sovereignty')?2:1;}
const strength=(s,a,l,m,f)=>expressed(s,a,l).reduce((n,[id,t])=>n+(t.family===f&&t.strength?t.strength+2*(m.evolutions?.[id]?.length??0):0),0);
const family=(k,p)=>k==='study'?({communication:'communication',resonance:'flexibility',reciprocity:'architecture',harmony:'conduit',specificity:'creativity',coordination:'coordination',projection:'manifestation',embodiment:'manifestation',transformation:'integration',network:'network',integration:'integration',sovereignty:'sovereignty','world-manifestation':'environment','realm-manifestation':'sovereignty'}[p.subject]??'perception'):['assess','perceive-spirit','align-nexus-pair'].includes(k)?'perception':k.includes('communion')?'communication':k.includes('attune')?'flexibility':['open-position','open-nexus-batch','seal-pact'].includes(k)?'architecture':k==='contribute-resonance'?'conduit':k.includes('amendment')?'creativity':k.includes('network')||p.mode==='network'?'network':k.includes('sovereign')||k.includes('domain')||k.includes('manifest-')||k==='unmake-resonance'?'sovereignty':k==='resonate'?'environment':k==='regulate'?'resilience':k.includes('transform')||k.includes('integrate')?'integration':k.includes('project')||k.includes('embody')||['projection','embodiment'].includes(p.mode)?'manifestation':'coordination';
export function covenantIdentityEffects(s,a,l,m,k,p){if(!l.identity)return {modifier:0,learning:0,cru:0,strain:0,gain:0,relief:0};
 const f=family(k,p),b=grades.indexOf(profile(s,a,'covenant')),apt=grades.indexOf(profile(s,a,key(f))),mods=[0,0,1,2,3,5,8,12],n=strength(s,a,l,m,f),g=covenantGift(s,a,f),eye=covenantGift(s,a,'perception'),heart=covenantGift(s,a,'resilience'),element=covenantGift(s,a,'environment'),throne=covenantGift(s,a,'network'),world=covenantGift(s,a,'sovereignty');
 // Never discount transfers, membership or separately prepaid permissions. Gift discounts pay only the actor's own technique costs.
 const r=m.proofs.length,naturalHeart=r&&innateCovenant(s,a,l,'eternal-harmonic-heart','resilience'),naturalElement=r&&innateCovenant(s,a,l,'primordial-elemental-covenant-bloodline','environment'),naturalThrone=r&&innateCovenant(s,a,l,'throne-of-ten-thousand-spirits','network'),naturalWorld=r&&innateCovenant(s,a,l,'worldbound-covenant-soul','sovereignty');
 const technique=k==='channel-harmony',scope=['assert-spirit-domain','manifest-world-covenant','manifest-realm-covenant','unmake-resonance'].includes(k);
 return {modifier:mods[apt]-mods[b]+Math.min(6,Math.ceil(n/2))+2*g,studyProfile:k==='study'?grades[apt]:undefined,learning:k==='study'?Math.min(3,Math.floor(n/3))+2*eye:0,cru:technique?(p.mode==='network'?Math.max(throne,naturalThrone?6:0):['projection','embodiment'].includes(p.mode)?Math.max(element,naturalElement?6:0):0):scope?Math.max(world,naturalWorld?8:0):0,strain:technique||scope?Math.max(0,heart-1,naturalHeart?3:0):0,gain:Math.max(heart,naturalHeart?8:0)+Math.max(0,element-1,naturalElement?4:0),relief:Math.max(heart,naturalHeart?6:0)};}
export function covenantAuthorityResistance(s,a){const m=s.covenant?.[a],l=s.covenantLaws?.[m?.law];return l?.identity?Math.min(6,Math.ceil(strength(s,a,l,m,'sovereignty')/2))+Math.max(2*covenantGift(s,a,'sovereignty'),innateCovenant(s,a,l,'worldbound-covenant-soul','sovereignty')?8+Math.floor(m.proofs.length/3):0):0;}
export const identityKinds=['awaken-covenant-trait','evolve-covenant-trait','align-nexus-pair'];
export function validateIdentityTarget(l,p){const base=['law','kind','seconds','dc','subject'];let ok=l.identity&&p.seconds>=2;
 if(p.kind==='align-nexus-pair')ok=ok&&only(p,[...base,'other'])&&p.subject!==p.other&&[p.subject,p.other].every(k=>own(l.positions,k)&&!['core','sovereignty'].includes(k))&&p.seconds>=4;
 else {const t=l.identity?.traits[p.subject];ok=ok&&t&&(p.kind==='awaken-covenant-trait'?only(p,base):only(p,[...base,'stage'])&&[1,2].includes(p.stage)&&t.stages?.[p.stage-1]);}if(!ok)throw Error('invalid Covenant identity target');}
export function prepareIdentity(s,q,l,m,plan,spend){const a=q.actorId,p=plan.p,r=m.proofs.length,bad={reason:'covenant-capability'};
 if(!l.identity)return bad;
 if(p.kind==='align-nexus-pair'){const x=l.positions[p.subject],y=l.positions[p.other];if(covenantGift(s,a,'perception')<2&&!innateCovenant(s,a,l,'eyes-of-the-primordial-spirit','perception')||!x||!y||r<x.minimum||r<y.minimum||m.open.includes(p.subject)||m.open.includes(p.other)||!x.requires.every(k=>m.open.includes(k))||!y.requires.every(k=>k===p.subject||m.open.includes(k)))return bad;return spend(3,2,{pair:[p.subject,p.other],action:{...plan.action,cost:2}});}
 const t=l.identity.traits[p.subject],c=trait(s,a,p.subject);if(!t||!c||r<t.minimum)return bad;
 if(p.kind==='awaken-covenant-trait')return c.expression==='dormant'?spend(2,1,{action:{...plan.action,cost:4}}):bad;
 const stage=t.stages?.[p.stage-1];if(c.expression!=='expressed'||!stage||p.stage!==(m.evolutions?.[p.subject]?.length??0)+1||r<stage.minimum||!m.proofs.includes(stage.proof))return bad;
 return spend(stage.cost,2*p.stage,{evolution:stage.proof,action:{...plan.action,cost:stage.cost}});}
export function applyIdentity(s,a,m,p){if(p.pair)m.open.push(...p.pair);else if(p.kind==='awaken-covenant-trait')trait(s,a,p.p.subject).expression='expressed';else if(p.evolution)((m.evolutions??={})[p.p.subject]??=[]).push(p.evolution);}
export function covenantIdentityView(s,a,l,m){return l.identity?{inheritedArchitectures:expressed(s,a,l).map(([id,t])=>({id,family:t.family,stage:m.evolutions?.[id]?.length??0,...(t.gift?{gift:t.gift}:{}),...(t.stages?{evolutions:t.stages.map((e,i)=>({name:e.name,minimum:e.minimum,earned:(m.evolutions?.[id]?.length??0)>i}))}:{})})),...(m.assessed?{aptitudes:Object.fromEntries(covenantAptitudes.map(f=>[f,profile(s,a,key(f))]))}:{})}:{};}

export function potentialImprovement(s,a,l){return l.groupedAptitude?planAptitudeImprovement(s,a,'covenant',covenantAptitudes,(b,i,j)=>focused(b,i,j,l)):null;}
