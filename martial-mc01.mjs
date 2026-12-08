import {apexStages,apexAnatomyMinima,validateApexLaw,validateApexState,validateApexTarget,prepareApex,applyApex,apexReserve} from './martial-apex.mjs';
import {embodimentStages,anatomyBands,validateEmbodimentLaw,validateEmbodimentState,validateEmbodimentTarget,prepareEmbodiment,applyEmbodiment,embodimentReserve} from './martial-embodiment.mjs';
// MC-01 recovered anatomy and realm names. Connectivity and thresholds are configured, not recovered.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(x,min=0,max=1000000)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const tissues=['flesh','tendon','bone','marrow','organ'];
export const realms=Object.freeze(['Flesh Tempering','Tendon Refinement','Bone Forging','Marrow Purification','Organ Refinement','Vital Awakening','Meridian Opening','Meridian Expansion','Meridian Unification','Dantian Formation','Vital Sea','Vital Condensation','Vital Core','Physique Integration','Golden Body','External Force','Martial Intent','Intent Manifestation','Martial Domain','Martial Soul','Heavenly Physique','Martial Sovereignty','Worldborne Body','Primordial Physique']);
export const meridianGroups=Object.freeze({primary:12,extraordinary:8,organ:24,skeletal:24,muscular:48,peripheral:72,integration:28});
export const gateGroups=Object.freeze({foundation:48,distribution:72,organ:48,skeletal:48,peripheral:72,integration:48,sovereign:24});
const slots=(type,groups)=>Object.keys(groups).flatMap(g=>Array.from({length:groups[g]},(_,i)=>`${type}-${g}-${i+1}`));
export const meridians=Object.freeze(slots('meridian',meridianGroups)),gates=Object.freeze(slots('gate',gateGroups));
const chambers=Object.freeze({lower:'Sea of Vitality',middle:'Furnace of Life',upper:'Palace of Intent'});
const network=['opening','expansion','unification'];
export const mcKinds=['open-gate','prove-network','form-chamber','condense-vital','form-vital-core','advance-embodiment','advance-apex','raise-domain'];
export const newMC01=()=>({network:0,chambers:[],condensed:false,core:false});
export function mcRealm(m){let n=0;for(const k of tissues){if(!m.proofs.includes(k))return n;n++;}if(!m.awake)return n;n=6+m.mc01.network;if(n<9)return n;if(!m.mc01.chambers.includes('lower'))return n;n=10;if(!m.depth?.sea)return n;n=11;if(!m.mc01.condensed)return n;return m.mc01.core?13+(m.mc01.embodiment?.length??0)+(m.mc01.apex?.completed.length??0):12;}
// New embodied campaigns: successive native architecture changes increase
// the scale of already attained capabilities. The additional weights are
// specific to MC-01, not a cross-discipline progression ladder.
const revisedAscension=(s,m)=>s.embodiedAscension===true&&!!m?.mc01&&!!s.martialLaws?.[m.law]?.refinementLaw;
// Each completed realm has an explicit bodily scale. Early development
// accelerates into the established supernatural middle realms; later
// advancement adds increasingly substantial absolute capability without
// multiplying the entire body hundreds of times every six realms.
// Tendon Refinement (realm 2) now reaches the former Vital Awakening
// bodily reference. Flesh Tempering uses partial embodiment. Vital Force
// itself still requires the separately earned awakening at realm 6.
const bodyScales=[2,5,10,20,40,80,160,320,640,1280,2048,3584,5120,7168,9728,12800,16384,21504,27648,34816,44032,54272,65536];
export function martialBodyScale(s,m){
 if(!revisedAscension(s,m))return null;
 const realm=mcRealm(m);
 return realm>=2?bodyScales[realm-2]:null;
}
// Reserve/flow and the ordinary native delivery term have their own
// monotonic architecture curve; do not derive them from a ratio to
// the previous exponential bodily curve.
export function martialAscensionMultiplier(s,m){
 if(!revisedAscension(s,m))return 1;
 const realm=mcRealm(m);
 const reserves=[[6,4],[7,6],[8,8],[9,10],[10,12],[11,14],[12,16],[14,24],[16,40],[18,64],[21,96],[24,128]];
 return reserves.reduce((factor,[rank,value])=>realm>=rank?value:factor,1);
}
function counts(l,m){return {meridians:meridians.filter(k=>m.open.includes(k)).length,gates:gates.filter(k=>m.open.includes(k)).length,refined:meridians.filter(k=>own(l.depth.refinement,k)&&m.depth?.refined[k]===l.depth.refinement[k]).length};}
const satisfies=(l,m,b)=>{const c=counts(l,m);return c.meridians>=b.meridians&&c.gates>=b.gates&&c.refined>=b.refined;};
const refinementMinimum=(l,realm)=>l.mc01.refinementMinima?.[realm-12]??0;
const upgrade=b=>only(b,['cost','reserve'])&&int(b.cost,1)&&int(b.reserve,1);
export function validateMC01Law(l){if(l.mc01===undefined)return;const d=l.mc01;
 if(!l.depth||!only(d,['network','chambers','condensation','core','embodiment','apex','refinementMinima'])||!Array.isArray(d.network)||d.network.length!==3||!only(d.chambers,Object.keys(chambers))||!upgrade(d.condensation)||!upgrade(d.core))throw Error('invalid MC-01 law');
 if(own(d,'refinementMinima')){
  const v=d.refinementMinima;
  if(!Array.isArray(v)||v.length!==13||!v.every((n,i)=>int(n,0,meridians.length)&&(i===0?n>=d.network[2].refined:n>=v[i-1]))||v[12]!==meridians.length)throw Error('invalid MC-01 refinement minima');
 }
 validateEmbodimentLaw(l);validateApexLaw(l);
 for(const k of meridians.concat(gates))if(!own(l.pathways,k)||l.pathways[k].trait)throw Error('missing conventional MC-01 anatomy');
 for(const [k,p] of Object.entries(l.pathways))if(!meridians.includes(k)&&!gates.includes(k)&&!p.trait)throw Error('extra MC-01 anatomy requires trait');
 for(const k of gates)if(!l.pathways[k].requires.some(x=>meridians.includes(x)))throw Error('MC-01 gate requires a meridian');
 for(const [i,b] of d.network.entries()){if(!only(b,['meridians','gates','refined','cost'])||!int(b.meridians,1,216)||!int(b.gates,1,360)||!int(b.refined,0,b.meridians)||!int(b.cost,1)||b.refined>Object.keys(l.depth.refinement).filter(k=>meridians.includes(k)).length||i>0&&(!['meridians','gates','refined'].every(k=>b[k]>=d.network[i-1][k])||!['meridians','gates','refined'].some(k=>b[k]>d.network[i-1][k])))throw Error('invalid MC-01 network benchmark');}
 for(const k of Object.keys(chambers)){const c=d.chambers[k];if(!only(c,['requires','cost','reserve','minimumRealm'])||!Array.isArray(c.requires)||!c.requires.length||new Set(c.requires).size!==c.requires.length||!c.requires.every(x=>own(l.depth.refinement,x))||!int(c.cost,1)||!int(c.reserve,1)||!int(c.minimumRealm,9,13)||k==='lower'&&c.minimumRealm!==9)throw Error('invalid MC-01 chamber');}
}
export function validateMC01Actor(l,m){if(!l.mc01){if(own(m,'mc01'))throw Error('unexpected MC-01 state');return;}const d=m.mc01;
 if(!only(d,['network','chambers','condensed','core','embodiment','apex'])||!int(d.network,0,3)||!Array.isArray(d.chambers)||new Set(d.chambers).size!==d.chambers.length||!d.chambers.every(k=>own(chambers,k))||typeof d.condensed!=='boolean'||typeof d.core!=='boolean'||m.proofs.some((k,i)=>k!==tissues[i])||d.network>0&&!m.awake||d.network>0&&!satisfies(l,m,l.mc01.network[d.network-1])||d.chambers.length>0&&d.network!==3||m.depth?.sea&&!d.chambers.includes('lower')||d.condensed&&!m.depth?.sea||d.core&&!d.condensed)throw Error('invalid MC-01 development');
 for(const k of d.chambers){const c=l.mc01.chambers[k];if(mcRealm(m)<c.minimumRealm||!c.requires.every(x=>m.depth?.refined[x]===l.depth.refinement[x]))throw Error('invalid MC-01 chamber state');}
 const c=counts(l,m);if(c.refined<refinementMinimum(l,mcRealm(m)))throw Error('invalid MC-01 attained refinement');
 validateEmbodimentState(l,m,c);validateApexState(l,m,c);
 if(m.high&&mcRealm(m)<13)throw Error('MC-01 manifestation requires core');
}
export function validateMC01Target(l,p){if(mcKinds.includes(p.kind)){const d=l.mc01;if(!d||own(p,'effort'))throw Error('invalid MC-01 action');let cost;
  if(['advance-apex','raise-domain'].includes(p.kind)){validateApexTarget(l,p);return;}
  if(p.kind==='advance-embodiment'){validateEmbodimentTarget(l,p);return;}
  if(p.kind==='open-gate'){if(!gates.includes(p.subject)||p.vitalCost<1)throw Error('invalid MC-01 gate');return;}
  if(p.kind==='prove-network')cost=d.network[network.indexOf(p.subject)]?.cost;
  else if(p.kind==='form-chamber')cost=own(chambers,p.subject)?d.chambers[p.subject].cost:undefined;
  else if(!own(p,'subject'))cost=p.kind==='condense-vital'?d.condensation.cost:d.core.cost;
  if(cost!==p.vitalCost)throw Error('invalid MC-01 action cost');return;
 }if(l.mc01&&p.kind==='open-pathway'&&gates.includes(p.subject))throw Error('MC-01 gates require gate opening');}
export function prepareMC01(s,a,l,m,p){if(!l.mc01)return null;const d=m.mc01,rank=mcRealm(m),cfg=l.mc01;const fail={reason:'martial-capability'};
 // Breakthroughs require developed circulation, not just opened slots or
 // a proven art. Ordinary field activation is not a breakthrough.
 if(['condense-vital','form-vital-core','advance-embodiment','advance-apex'].includes(p.kind)&&counts(l,m).refined<refinementMinimum(l,rank+1))return fail;
 if(['advance-apex','raise-domain'].includes(p.kind))return prepareApex(s,a,l,m,p,counts(l,m),rank);
 if(p.kind==='advance-embodiment')return prepareEmbodiment(s,a,l,m,p,counts(l,m),rank);
 if(p.kind==='prove'&&p.subject!==tissues[m.proofs.length])return fail;
 if(p.kind==='open-gate'){const g=l.pathways[p.subject];if(!m.awake||m.open.includes(p.subject)||!g.requires.every(x=>m.open.includes(x)))return fail;}
 if(p.kind==='prove-network'){if(!m.awake||p.subject!==network[d.network]||!satisfies(l,m,cfg.network[d.network]))return fail;}
 if(p.kind==='form-chamber'){const c=cfg.chambers[p.subject];if(rank<c.minimumRealm||d.chambers.includes(p.subject)||!c.requires.every(x=>m.depth?.refined[x]===l.depth.refinement[x]))return fail;}
 if(p.kind==='form-dantian'&&rank!==10)return fail;
 if(p.kind==='condense-vital'&&rank!==11)return fail;
 if(p.kind==='form-vital-core'&&rank!==12)return fail;
 if(['prove-aura','raise-aura','manifest-intent','integrate-physique'].includes(p.kind)&&rank<13)return fail;
 return null;
}
// Describe only the next personal architectural completions; all
// anatomical, technique and realm evidence remains with prepareMartial.
export function mcCompletionCandidates(s,a){
 const m=s.martial?.[a],actor=s.actors[a],l=s.martialLaws?.[m?.law],cfg=l?.mc01;
 if(s.embodiedAscension!==true||!actor?.living?.health.hp||!m?.awake||!cfg)return [];
 const rank=mcRealm(m),out=[];
 const offer=(kind,vitalCost,subject)=>out.push({kind,vitalCost,...(subject===undefined?{}:{subject})});
 if(rank>=6&&rank<9)offer('prove-network',cfg.network[m.mc01.network].cost,network[m.mc01.network]);
 for(const [subject,c] of Object.entries(cfg.chambers))if(rank>=c.minimumRealm&&!m.mc01.chambers.includes(subject))offer('form-chamber',c.cost,subject);
 if(rank===10)offer('form-dantian',l.depth.dantian.cost);
 if(rank===11)offer('condense-vital',cfg.condensation.cost);
 if(rank===12)offer('form-vital-core',cfg.core.cost);
 if(rank>=13&&rank<18&&cfg.embodiment){const subject=embodimentStages[rank-13];offer('advance-embodiment',cfg.embodiment[subject].cost,subject);}
 if(rank>=18&&rank<24&&cfg.apex){const subject=apexStages[rank-18];offer('advance-apex',cfg.apex[subject].cost,subject);}
 return out;
}
export function applyMC01(s,a,l,m,p){const d=m.mc01;if(['advance-apex','raise-domain'].includes(p.kind))applyApex(s,a,l,m,p);if(p.kind==='advance-embodiment')applyEmbodiment(s,a,l,m,p);if(p.kind==='open-gate')m.open.push(p.subject);if(p.kind==='prove-network')d.network++;if(p.kind==='form-chamber')d.chambers.push(p.subject);if(p.kind==='condense-vital')d.condensed=true;if(p.kind==='form-vital-core')d.core=true;}
export function mcReserve(l,m){if(!l.mc01)return 0;const d=m.mc01;return d.chambers.reduce((n,k)=>n+l.mc01.chambers[k].reserve,0)+(d.condensed?l.mc01.condensation.reserve:0)+(d.core?l.mc01.core.reserve:0)+embodimentReserve(l,m)+apexReserve(l,m);}
// Compact historical MC-01 authoring: expand the selected native realm
// into the existing anatomical state, not simulated training or a second
// ladder. Explicit additional openings and mastery remain character choices.
export function historicalMC01(s,a,choice){
 const current=s.martial[a],l=s.martialLaws[current.law],d=l.mc01;
 if(!d||!only(choice,['realm','meridians','gates','refined','learnedTechniques','vital','adaptedRealm'])||!int(choice.realm,1,realms.length))throw Error('invalid historical Martial realm');
 const rank=choice.realm,proofs=tissues.slice(0,Math.min(5,rank)),body=newMC01(),open=[],refined={},techniques={};
 const needed=new Set(),add=k=>{
  if(needed.has(k))return;
  const p=l.pathways[k];if(!p||p.trait)throw Error('historical conventional pathway required');
  for(const dep of p.requires)add(dep);needed.add(k);open.push(k);
 };
 body.network=Math.min(3,Math.max(0,rank-6));
 const net=body.network?d.network[body.network-1]:{meridians:0,gates:0,refined:0};
 const emb=Math.max(0,Math.min(5,rank-13)),apex=Math.max(0,rank-18);
 if(emb&&!d.embodiment||apex&&!d.apex)throw Error('historical Martial realm unavailable');
 const band=emb?anatomyBands[emb-1]:[0,0,0],upper=apex?apexAnatomyMinima[apex-1]:[0,0];
 const minimumR=Math.max(rank===24?216:net.refined,refinementMinimum(l,rank));
 const countM=choice.meridians??Math.max(net.meridians,band[0],upper[0]),countG=choice.gates??Math.max(net.gates,band[2],upper[1]),countR=choice.refined??minimumR;
 if(!int(countM,Math.max(net.meridians,band[0],upper[0]),meridians.length)||!int(countG,Math.max(net.gates,band[2],upper[1]),gates.length)||!int(countR,minimumR,meridians.length)||rank<6&&(countM||countG||countR))throw Error('invalid historical Martial anatomy counts');
 for(const k of meridians.slice(0,countM))add(k);
 for(const k of gates.slice(0,countG))add(k);
 const refine=k=>{add(k);if(!own(l.depth.refinement,k))throw Error('historical refinement unavailable');refined[k]=l.depth.refinement[k];};
 for(const k of meridians.slice(0,countR))refine(k);
 if(rank>=10)body.chambers.push('lower');
 if(rank>=14)body.chambers.push('middle');
 if(rank>=17)body.chambers.push('upper');
 for(const k of body.chambers.flatMap(k=>d.chambers[k].requires))refine(k);
 if(rank>=11)for(const k of l.depth.dantian.requires)refine(k);
 body.condensed=rank>=12;body.core=rank>=13;
 if(emb)body.embodiment=embodimentStages.slice(0,emb);
 if(apex){body.apex={completed:apexStages.slice(0,apex)};if(rank>=23){if(!choice.adaptedRealm)throw Error('historical worldborne adaptation realm required');body.apex.adaptedRealm=choice.adaptedRealm;}}
 if(choice.adaptedRealm!==undefined&&rank<23)throw Error('unexpected historical adapted realm');
 const learned=choice.learnedTechniques??[];
 if(!Array.isArray(learned)||new Set(learned).size!==learned.length||learned.some(k=>typeof k!=='string'))throw Error('invalid historical Martial repertoire');
 // Only the native techniques intrinsic to an authored realm are implied.
 // All other personal techniques must be chosen by the GM.
 const required=[...(body.embodiment??[]).map(k=>d.embodiment[k].technique),...(body.apex?.completed??[]).map(k=>d.apex[k].technique)].filter(Boolean);
 for(const k of new Set([...required,...learned])){
  const t=s.martialTechniques?.[k];if(!t||t.law!==current.law||t.knowledge&&!s.actors[a].knowledge.includes(t.knowledge))throw Error('unknown historical Martial technique');
  for(const p of t.pathways)add(p);
  techniques[k]={practice:t.benchmark,proven:true};
 }
 if(rank<6&&open.length)throw Error('historical pathways require awakening');
 return {training:Object.fromEntries(tissues.map(k=>[k,proofs.includes(k)?l.benchmarks[k]:0])),proofs,awake:rank>=6,open,vital:choice.vital??0,mc01:body,...(rank>=6?{depth:{refined,sea:rank>=11,techniques}}:{})};
}
export function mcView(l,m){if(!l.mc01)return {};const rank=mcRealm(m);return {realm:{number:rank,name:realms[rank-1]??'Uncultivated',next:realms[rank]??null},...(refinementMinimum(l,rank+1)?{nextRefinement:{required:refinementMinimum(l,rank+1),current:counts(l,m).refined}}:{}),anatomy:{...counts(l,m),totalMeridians:216,totalGates:360,dantians:Object.entries(chambers).map(([id,name])=>({id,name,formed:m.mc01.chambers.includes(id)}))}};}
