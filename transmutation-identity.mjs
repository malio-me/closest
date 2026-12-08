import {groupedAptitudeGrade,planAptitudeImprovement} from './aptitude-profiles.mjs';
import {innateGenesis} from './transmutation-refinement.mjs';
// A-CON-04 candidate native inheritance architecture. Shared potential and constitution owners.
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const grades=['F','E','D','C','B','A','S','SS'],tiers=['common','uncommon','rare','exceptional','legendary','heavenly','divine'];
export const genesisAptitudes=['perception','architecture','regulation','regeneration','adaptation','heredity','innovation','integration','authority'];
const names=['Biological Perception','Genesis Architecture','Regulatory Control','Regeneration','Adaptation','Hereditary Comprehension','Biological Innovation','System Integration','Life Authority'];
const native='transmutation-v1';
const specs=[
 ['origin-genesis-body','Origin Genesis Body','architecture',1,7,16,'integration','genesis','Integrated Origin','World Genesis Architecture','A luminous branching matrix of living stars unfolds across the heavens.'],
 ['eyes-of-the-eternal-living-codex','Eyes of the Eternal Living Codex','perception',1,3,10,'cellular','heredity','Living Script Vision','Eternal Codex Sight','A pair of luminous eyes opens within a vast celestial living script.'],
 ['primordial-adaptive-bloodline','Primordial Adaptive Bloodline','adaptation',3,8,12,'adaptation','metamorphosis','Adaptive Origin','Primordial Adaptive Form','A radiant living silhouette changes shape beneath a thousand shifting skies.'],
 ['heart-of-unending-renewal','Heart of Unending Renewal','regeneration',2,5,13,'organ','architecture','Renewal Core','Unending Living Spring','An immense beating heart of emerald light illuminates the horizon.']
];
export function genesisHeritage(){
 const traits={},inheritanceCatalog={},supremeInheritances={};
 for(const [i,f] of genesisAptitudes.entries())for(const [j,g] of tiers.entries()){
 const k='genesis-'+f+'-'+g,lineage='genesis-line-'+f,def={family:f,strength:j+1,minimum:Math.max(1,j-1)};
 if(j>=4)def.stages=[{name:'Awakened '+names[i],minimum:6,proof:'modification',cost:8},{name:'Ascendant '+names[i],minimum:10,proof:'heredity',cost:12}];
 traits[k]=def;inheritanceCatalog[k]={name:g[0].toUpperCase()+g.slice(1)+' '+names[i],nativeLaw:native,grade:g,lineage,weight:1};
 }
 for(const [k,name,f,min,a,b,x,y,n1,n2,apparition] of specs){
 traits[k]={family:f,gift:f,minimum:min,stages:[{name:n1,minimum:a,proof:x,cost:12},{name:n2,minimum:b,proof:y,cost:20}]};
 inheritanceCatalog[k]={name,nativeLaw:native,grade:'supreme',lineage:k,weight:1};supremeInheritances[k]={nativeLaw:native,apparition};
 }return {traits,inheritanceCatalog,supremeInheritances};
}
export function withGenesisIdentity(l){if(l.maxStage!==17||own(l,'identity'))throw Error('invalid Genesis identity builder');return {...structuredClone(l),identity:{traits:genesisHeritage().traits}};}
const canon=x=>rec(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canon(x[k])])):Array.isArray(x)?x.map(canon):x;
export function validateGenesisIdentityLaw(l){if(!own(l,'identity'))return;if(l.maxStage!==17||!only(l.identity,['traits'])||JSON.stringify(canon(l.identity.traits))!==JSON.stringify(canon(genesisHeritage().traits)))throw Error('invalid Genesis identity law');}
const dev=(s,a)=>s.actors[a]?.living?.development;
const trait=(s,a,k)=>dev(s,a)?.constitutions.find(c=>c.id===k&&c.nativeLaw===native&&c.origin==='inherited');
const profile=(s,a,k)=>dev(s,a)?.potential.find(p=>p.disciplines.includes(k))?.profile;
const key=f=>'genesis-'+f;
const aptitudeClusters=[[0,1,6],[1,2,7],[2,3,4],[3,4,5],[5,7,8],[6,7]];
const focused=(b,i,j,l)=>l.groupedAptitude?groupedAptitudeGrade(grades,b,i,j,aptitudeClusters):grades[Math.max(0,Math.min(7,b+(i===j?1:i===(j+1)%genesisAptitudes.length?-1:0)))];
export function enrollGenesisIdentity(s,a,l,p){
 if(!l.identity){if(own(p,'focus'))throw Error('Genesis identity law required');return;}
 const d=dev(s,a),b=grades.indexOf(profile(s,a,'transmutation')),families=genesisAptitudes.map(key);
 if(b<0||own(p,'focus')&&!genesisAptitudes.includes(p.focus)||d.potential.some(g=>families.includes(g.group)||g.disciplines.some(k=>families.includes(k))))throw Error('invalid Genesis aptitude enrollment');
 let j=genesisAptitudes.indexOf(p.focus);if(j<0){do{s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;}while(s.rng>=4294967292);j=s.rng%9;}
 d.potential.push(...genesisAptitudes.map((f,i)=>({group:key(f),disciplines:[key(f)],profile:focused(b,i,j,l)})));
}
export function validGenesisIdentity(s,a,l,m){
 const cs=(dev(s,a)?.constitutions??[]).filter(c=>c.nativeLaw===native&&c.origin==='inherited');
 if(!l.identity)return !own(m,'evolutions')&&!cs.length;
 const b=grades.indexOf(profile(s,a,'transmutation')),ps=dev(s,a).potential;
 if(b<0||!genesisAptitudes.every(f=>ps.some(g=>g.group===key(f)&&g.disciplines.length===1&&g.disciplines[0]===key(f)))||!genesisAptitudes.some((_,j)=>genesisAptitudes.every((f,i)=>profile(s,a,key(f))===focused(b,i,j,l))))return false;
 const defs=genesisHeritage().inheritanceCatalog;
 for(const c of cs){const t=l.identity.traits[c.id],cat=s.inheritanceCatalog?.[c.id],d=defs[c.id];
 if(!t||!cat||cat.nativeLaw!==native||cat.grade!==d.grade||cat.lineage!==d.lineage||c.lineage!==cat.lineage||c.expression==='expressed'&&m.proofs.length<t.minimum||t.gift&&s.supremeInheritances?.[c.id]?.nativeLaw!==native)return false;}
 if(own(m,'evolutions')){if(!rec(m.evolutions)||!Object.keys(m.evolutions).length)return false;for(const [k,x] of Object.entries(m.evolutions)){const t=l.identity.traits[k];if(trait(s,a,k)?.expression!=='expressed'||!t?.stages||!Array.isArray(x)||x.length<1||x.length>2||!x.every((p,i)=>p===t.stages[i].proof&&m.proofs.includes(p)&&m.proofs.length>=t.stages[i].minimum))return false;}}
 return true;
}
const expressed=(s,a,l)=>Object.entries(l.identity?.traits??{}).filter(([k])=>trait(s,a,k)?.expression==='expressed');
export function genesisGift(s,a,l,m,f){const x=expressed(s,a,l).find(([,t])=>t.gift===f);return x?1+(m.evolutions?.[x[0]]?.length??0):0;}
const family=(k,p)=>['assess','perceive'].includes(k)?'perception':k==='study'?({'vital':'regulation','cellular':'perception','tissue':'regeneration','organ':'regeneration','modification':'innovation','integration':'integration','adaptation':'adaptation','refinement':'architecture','heredity':'heredity','symbiosis':'integration','metamorphosis':'adaptation','architecture':'innovation','species':'heredity','dominion':'authority','genesis':'innovation','primordial':'authority'}[p.subject]??'perception'):['open-position','align-genesis-pair','attune','refine-constitution'].includes(k)?'architecture':['nourish','generate-charge','convert-vital','regulate'].includes(k)?'regulation':['reconstruct-tissue','restore-organ','restore-genesis-core','renew-tissue'].includes(k)?'regeneration':['activate-adaptation','activate-metamorphosis','metamorphic'].includes(k)?'adaptation':['imprint-heredity','reconstruct-species'].includes(k)?'heredity':['modify-organ','grow-architecture','cultivate-architecture','harvest-architecture','form-biosphere'].includes(k)?'innovation':['integrate-systems','offer-symbiosis','accept-symbiosis','withdraw-symbiosis','share-genesis'].includes(k)?'integration':['assert-life-dominion','unify-primordial','unmake-biosphere','release-life-dominion'].includes(k)?'authority':'perception';
const strength=(s,a,l,m,f)=>expressed(s,a,l).reduce((n,[id,t])=>n+(t.family===f&&t.strength?t.strength+2*(m.evolutions?.[id]?.length??0):0),0);
export function genesisIdentityEffects(s,a,l,m,k,p){
 if(!l.identity)return {modifier:0,learning:0,gcu:0,strain:0,material:0,heal:0};
 const f=family(k,p),b=grades.indexOf(profile(s,a,'transmutation')),apt=grades.indexOf(profile(s,a,key(f))),mods=[0,0,1,2,3,5,8,12],n=strength(s,a,l,m,f),g=genesisGift(s,a,l,m,f),origin=genesisGift(s,a,l,m,'architecture'),eye=genesisGift(s,a,l,m,'perception'),heart=genesisGift(s,a,l,m,'regeneration'),adaptive=genesisGift(s,a,l,m,'adaptation');
 const architecture=['open-position','align-genesis-pair','integrate-systems','refine-constitution','grow-architecture','form-biosphere','unify-primordial'].includes(k),renew=['reconstruct-tissue','restore-organ','restore-genesis-core','renew-tissue'].includes(k);
 return {modifier:mods[apt]-mods[b]+Math.min(6,Math.ceil(n/2))+2*g+(k==='study'?eye:0),studyProfile:k==='study'?grades[apt]:undefined,learning:k==='study'?Math.min(3,Math.floor(n/3))+2*eye:0,
 gcu:architecture?origin:renew?heart:0,strain:architecture?Math.max(0,origin-1):renew?Math.max(0,heart-1):f==='adaptation'?Math.max(0,adaptive-1):0,material:renew?Math.max(0,heart-1):architecture&&['grow-architecture','form-biosphere','unify-primordial'].includes(k)?origin:0,heal:renew?3*heart:0};
}
export function genesisAdaptationBonus(s,a,l,m){return l.identity?Math.max(4*genesisGift(s,a,l,m,'adaptation'),innateGenesis(s,a,l,'primordial-adaptive-bloodline','adaptation')?8+Math.floor(m.proofs.length/3):0):0;}
export function genesisAuthorityResistance(s,a){const m=s.transmutation?.[a],l=m&&s.transmutationLaws[m.law];if(!l?.identity)return 0;const apt=grades.indexOf(profile(s,a,key('authority'))),b=grades.indexOf(profile(s,a,'transmutation'));return Math.max(0,apt-b)+Math.min(6,Math.ceil(strength(s,a,l,m,'authority')/2));}
export const genesisIdentityKinds=['awaken-genesis-trait','evolve-genesis-trait','align-genesis-pair','renew-tissue'];
export function validateGenesisIdentityTarget(l,p){
 const base=['law','kind','seconds','dc','subject'];if(!l.identity)throw Error('invalid Genesis identity target');
 if(p.kind==='align-genesis-pair'){if(!only(p,[...base,'other'])||p.subject===p.other||![p.subject,p.other].every(k=>own(l.positions,k)&&!['genesis-core','sanctuary-seed'].includes(k))||p.seconds<4)throw Error('invalid Genesis identity target');return;}
 if(p.kind==='renew-tissue'){if(!only(p,[...base,'amount'])||p.subject!=='heart-of-unending-renewal'||![1,2,3,4].includes(p.amount)||p.seconds<2*p.amount)throw Error('invalid Genesis identity target');return;}
 const t=l.identity.traits[p.subject];if(!t||p.seconds<2||!(p.kind==='awaken-genesis-trait'?only(p,base):only(p,[...base,'stage'])&&[1,2].includes(p.stage)&&t.stages?.[p.stage-1]))throw Error('invalid Genesis identity target');
}
export function prepareGenesisIdentity(s,q,l,m,plan,spend,consume){
 const a=q.actorId,p=plan.p,k=p.kind,r=m.proofs.length,bad={reason:'genesis-capability'},h=s.actors[a].living.health;
 if(k==='align-genesis-pair'){const x=l.positions[p.subject],y=l.positions[p.other];if(genesisGift(s,a,l,m,'architecture')<2&&!innateGenesis(s,a,l,'origin-genesis-body','architecture')||!x||!y||r<x.minimum||r<y.minimum||m.open.includes(p.subject)||m.open.includes(p.other)||!x.requires.every(k=>m.open.includes(k))||!y.requires.every(k=>k===p.subject||m.open.includes(k)))return bad;return spend(4,1,2,{pair:[p.subject,p.other],action:{...plan.action,cost:3}});}
 if(k==='renew-tissue'){const natural=innateGenesis(s,a,l,'heart-of-unending-renewal','regeneration');if((!natural||r<2)&&(genesisGift(s,a,l,m,'regeneration')!==3||r<13)||h.hp>=h.maxHp)return bad;const item=consume(l.substrate,p.amount);if(!item)return {reason:'substrate'};return spend(5*p.amount,p.amount,2*p.amount,{consume:item,heal:Math.min(h.maxHp-h.hp,(natural?20+Math.floor(r/3)*4:16)*p.amount),action:{...plan.action,cost:2*p.amount}});}
 const t=l.identity?.traits[p.subject],c=trait(s,a,p.subject);if(!t||!c||r<t.minimum)return bad;
 if(k==='awaken-genesis-trait')return c.expression==='dormant'?spend(2,1,1,{action:{...plan.action,cost:4}}):bad;
 const stage=t.stages?.[p.stage-1];if(c.expression!=='expressed'||!stage||p.stage!==(m.evolutions?.[p.subject]?.length??0)+1||r<stage.minimum||!m.proofs.includes(stage.proof))return bad;
 return spend(stage.cost,2*p.stage,2*p.stage,{evolution:stage.proof,action:{...plan.action,cost:stage.cost}});
}
export function applyGenesisIdentity(s,a,m,p){if(p.pair)m.open.push(...p.pair);else if(p.kind==='awaken-genesis-trait')trait(s,a,p.p.subject).expression='expressed';else if(p.evolution)( (m.evolutions??={})[p.p.subject]??=[]).push(p.evolution);}
export function genesisIdentityView(s,a,l,m){if(!l.identity)return {};return {inheritedArchitectures:expressed(s,a,l).map(([id,t])=>({id,family:t.family,stage:m.evolutions?.[id]?.length??0,...(t.gift?{gift:t.gift}:{}),...(t.stages?{evolutions:t.stages.map((e,i)=>({name:e.name,minimum:e.minimum,earned:(m.evolutions?.[id]?.length??0)>i}))}:{})})),...(m.assessed?{aptitudes:Object.fromEntries(genesisAptitudes.map(f=>[f,profile(s,a,key(f))]))}:{})};}

export function potentialImprovement(s,a,l){return l.groupedAptitude?planAptitudeImprovement(s,a,'transmutation',genesisAptitudes,(b,i,j)=>focused(b,i,j,l),key):null;}
