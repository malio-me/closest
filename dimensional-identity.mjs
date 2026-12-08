import {groupedAptitudeGrade,planAptitudeImprovement} from './aptitude-profiles.mjs';
import {spatialCapacity,spatialRecovery,innateDimensional} from './dimensional-refinement.mjs';
// DA-01 identity: correlated aptitude, inherited native architecture, and earned evolution.
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const grades=['F','E','D','C','B','A','S','SS'],tiers=['common','uncommon','rare','exceptional','legendary','heavenly','divine'];
export const dimensionalAptitudes=['perception','lattice','resonance','anchoring','boundary','realmwalking','worldmaking','authority'];
const names=['Spatial Eye','Lattice Heart','Resonant Vein','Anchor Sense','Boundary Skin','Realmwalker Blood','World Seed','Authority Mark'];
const specs=[
 ['heavens-spatial-eye','Heaven’s Spatial Eye','perception',1,2,5,'orient','fold','Celestial Parallax','All-Seeing Spatial Horizon','A thousand luminous horizons converge into a single eye.'],
 ['infinite-lattice-body','Infinite Lattice Body','lattice',1,3,8,'anchor','pocket','Self-Aligning Lattice','Infinite Spatial Loom','A vast interlocking lattice unfolds across the heavens.'],
 ['origin-resonance-vessel','Origin Resonance Vessel','resonance',1,3,10,'anchor','rift','Resonant Spring','Origin Spatial Sea','Waves of silver light surge from a silent spatial nucleus.'],
 ['eternal-anchor-heart','Eternal Anchor Heart','anchoring',2,6,12,'passage','realmwalk','Twin Horizon Heart','Eternal Waypoint','Two distant stars become linked by an unbroken luminous thread.'],
 ['absolute-boundary-body','Absolute Boundary Body','boundary',6,7,14,'boundary','dominion','Living Spatial Shell','Sovereign Boundary Heart','A translucent firmament encircles a radiant newborn star.'],
 ['riftborn-traveller','Riftborn Traveller','realmwalking',5,10,17,'rift','worldweaver','Rift-Singing Veins','Astral Corridor Soul','A procession of luminous rifts opens across the sky.'],
 ['primordial-world-seed','Primordial World Seed','worldmaking',8,15,18,'inner-world','genesis','Living Inner Seed','Genesis Heart','A tiny golden world unfolds within a celestial lotus.'],
 ['first-space-sigil','First Space Sigil','authority',10,13,19,'sovereign','primordial','Sovereign Spatial Seal','Primordial Mandate','A luminous crown of space encompasses the visible heavens.']
];
const native='dimensional-v1';
export function dimensionalHeritage(){const traits={},inheritanceCatalog={},supremeInheritances={};
 for(const [i,family] of dimensionalAptitudes.entries())for(const [j,grade] of tiers.entries()){
  const k='dimensional-'+family+'-'+grade,lineage='dimensional-line-'+family;
  const t={family,strength:j+1,minimum:Math.max(1,j-1)};
  if(j>=4)t.stages=[{name:'Awakened '+names[i],minimum:6,proof:'passage',cost:8},{name:'Ascendant '+names[i],minimum:10,proof:'rift',cost:12}];
  traits[k]=t;inheritanceCatalog[k]={name:grade[0].toUpperCase()+grade.slice(1)+' '+names[i],nativeLaw:native,grade,lineage,weight:1};
 }
 for(const [k,name,family,minimum,a,b,x,y,n1,n2,apparition] of specs){
 traits[k]={family,gift:family,minimum,stages:[{name:n1,minimum:a,proof:x,cost:12},{name:n2,minimum:b,proof:y,cost:20}]};
 inheritanceCatalog[k]={name,nativeLaw:native,grade:'supreme',lineage:k,weight:1};supremeInheritances[k]={nativeLaw:native,apparition};
 }return {traits,inheritanceCatalog,supremeInheritances};}
export function withDimensionalIdentity(l){if(l.maxAttainment!==19||own(l,'identity'))throw Error('invalid dimensional identity builder');return {...structuredClone(l),identity:{traits:dimensionalHeritage().traits}};}
const canon=x=>rec(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canon(x[k])])):Array.isArray(x)?x.map(canon):x;
export function validateDimensionalIdentityLaw(l){if(!own(l,'identity'))return;if(l.maxAttainment!==19||!only(l.identity,['traits'])||JSON.stringify(canon(l.identity.traits))!==JSON.stringify(canon(dimensionalHeritage().traits)))throw Error('invalid dimensional identity law');}
const dev=(s,a)=>s.actors[a]?.living?.development;
const trait=(s,a,k)=>dev(s,a)?.constitutions.find(c=>c.id===k&&c.nativeLaw===native);
const profile=(s,a,k)=>dev(s,a)?.potential.find(p=>p.disciplines.includes(k))?.profile;
const key=f=>'dimensional-'+f;
const aptitudeClusters=[[0,1,2],[1,2,4],[3,5],[4,6,7],[5,6]];
const focused=(b,i,j,l)=>l.groupedAptitude?groupedAptitudeGrade(grades,b,i,j,aptitudeClusters):grades[Math.max(0,Math.min(7,b+(i===j?1:i===(j+1)%dimensionalAptitudes.length?-1:0)))];
export function enrollDimensionalIdentity(s,a,l,p){
 if(!l.identity){if(own(p,'focus'))throw Error('dimensional identity law required');return;}
 const d=dev(s,a),b=grades.indexOf(profile(s,a,'dimensional')),families=dimensionalAptitudes.map(key);
 if(b<0||own(p,'focus')&&!dimensionalAptitudes.includes(p.focus)||d.potential.some(g=>families.includes(g.group)||g.disciplines.some(k=>families.includes(k))))throw Error('invalid dimensional aptitude enrollment');
 let j=dimensionalAptitudes.indexOf(p.focus);if(j<0){s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;j=s.rng%8;}
 d.potential.push(...dimensionalAptitudes.map((f,i)=>({group:key(f),disciplines:[key(f)],profile:focused(b,i,j,l)})));
}
export function validDimensionalIdentity(s,a,l,m){
 const cs=(dev(s,a)?.constitutions??[]).filter(c=>c.nativeLaw===native);
 if(!l.identity)return !own(m,'architecture')&&!cs.length;
 const b=grades.indexOf(profile(s,a,'dimensional')),ps=dev(s,a).potential;
 if(b<0||!dimensionalAptitudes.every(f=>ps.some(g=>g.group===key(f)&&g.disciplines.length===1&&g.disciplines[0]===key(f)))||!dimensionalAptitudes.some((_,j)=>dimensionalAptitudes.every((f,i)=>profile(s,a,key(f))===focused(b,i,j,l))))return false;
 for(const c of cs){const t=l.identity.traits[c.id],cat=s.inheritanceCatalog?.[c.id],def=dimensionalHeritage().inheritanceCatalog[c.id];
 if(!t||!cat||cat.nativeLaw!==native||cat.grade!==def.grade||cat.lineage!==def.lineage||c.origin!=='inherited'||c.lineage!==cat.lineage||c.expression==='expressed'&&m.proofs.length<t.minimum||t.gift&&s.supremeInheritances?.[c.id]?.nativeLaw!==native)return false;}
 if(own(m,'architecture')){if(!rec(m.architecture)||!Object.keys(m.architecture).length)return false;
 for(const [k,proofs] of Object.entries(m.architecture)){const t=l.identity.traits[k];if(trait(s,a,k)?.expression!=='expressed'||!t?.stages||!Array.isArray(proofs)||proofs.length<1||proofs.length>2||!proofs.every((p,i)=>p===t.stages[i].proof&&m.proofs.includes(p)&&m.proofs.length>=t.stages[i].minimum))return false;}}
 return true;
}
const expressed=(s,a,l)=>Object.entries(l.identity?.traits??{}).filter(([k])=>trait(s,a,k)?.expression==='expressed');
const gift=(s,a,l,m,f)=>{const x=expressed(s,a,l).find(([,t])=>t.gift===f);return x?1+(m.architecture?.[x[0]]?.length??0):0;};
const family=(k,p)=>k==='study'||k==='orient'||k==='assess'?'perception':['open-position','align-lattice-pair'].includes(k)?'lattice':['recover','stabilize','awaken','harmonize-resonance'].includes(k)?'resonance':['attune-anchor','release-anchor','traverse','navigate','echo-attune'].includes(k)?'anchoring':['raise-boundary','release-boundary','establish-sanctuary','release-sanctuary','establish-dominion','raise-world-boundary','replenish-sanctuary'].includes(k)?'boundary':['cross-rift','realmwalk','weave-world-corridor','cross-world-corridor'].includes(k)?'realmwalking':['form-pocket','store-pocket','retrieve-pocket','form-inner-world','enter-inner-world','leave-inner-world','genesis-space','enter-genesis','leave-genesis'].includes(k)?'worldmaking':p?.authority||['assert-spatial-authority','release-spatial-authority','unify-space','renew-spatial-authority'].includes(k)?'authority':'lattice';
export function dimensionalIdentityEffects(s,a,l,m,k,p){
 if(!l.identity)return {modifier:0,learning:0,recovery:0,sru:0,strain:0,wear:0,material:0};
 const f=family(k,p),base=grades.indexOf(profile(s,a,'dimensional')),apt=grades.indexOf(profile(s,a,key(f))),mods=[0,0,1,2,3,5,8,12];
 const strength=expressed(s,a,l).reduce((n,[id,t])=>n+(t.family===f&&t.strength?t.strength+(m.architecture?.[id]?.length??0)*2:0),0);
 const g=gift(s,a,l,m,f);
 const r=m.proofs.length,natural=(id,g)=>r>0&&innateDimensional(s,a,l,id,g);
 const rift=natural('riftborn-traveller','realmwalking')&&['cross-rift','realmwalk','cross-world-corridor'].includes(k),
 seed=natural('primordial-world-seed','worldmaking')&&['form-inner-world','genesis-space'].includes(k);
 const travelCost=rift?8+Math.floor(r/4):0,worldCost=seed?10+Math.floor(r/4):0;
 const normalCost=g&&['open-position','traverse','navigate','cross-rift','realmwalk','cross-world-corridor','form-inner-world','genesis-space'].includes(k)?g+(g===3?2:0):0;
 return {modifier:mods[apt]-mods[base]+Math.min(6,Math.ceil(strength/2))+(g&&!(p?.authority&&f==='authority')?2*g:0),studyProfile:k==='study'?grades[apt]:undefined,learning:k==='study'?Math.min(3,Math.floor(strength/3))+2*g:0,recovery:k==='recover'||k==='stabilize'?g:0,
 sru:Math.max(normalCost,travelCost,worldCost),
 strain:Math.max(rift?4:0,seed?4:0,g>=2&&['open-position','traverse','navigate','cross-rift','realmwalk','cross-world-corridor'].includes(k)?g-1:0),
 wear:Math.max(rift||seed?2:0,g>=2&&['traverse','navigate','cross-rift','realmwalk','cross-world-corridor','form-inner-world','genesis-space'].includes(k)?g-1:0),
 material:Math.max(seed?4:0,g&&['form-inner-world','genesis-space'].includes(k)?g:0)};
}
export function dimensionalWardBonus(s,a){const m=s.dimensional?.[a],l=m&&s.dimensionalLaws[m.law];return l?Math.max(2*gift(s,a,l,m,'boundary'),innateDimensional(s,a,l,'absolute-boundary-body','boundary')?8+Math.floor(m.proofs.length/3):0):0;}
export function dimensionalAuthorityBonus(s,a,l,m){return Math.max(2*gift(s,a,l,m,'authority'),innateDimensional(s,a,l,'first-space-sigil','authority')?8+Math.floor(m.proofs.length/4):0);}
export const dimensionalIdentityKinds=['awaken-dimensional-trait','evolve-dimensional-trait','align-lattice-pair','echo-attune','replenish-sanctuary','harmonize-resonance','renew-spatial-authority'];
export function validateDimensionalIdentityTarget(s,l,tgt){const p=tgt.dimensional,base=['law','kind','seconds','dc','subject'];if(!l.identity)throw Error('invalid dimensional identity target');
 if(p.kind==='harmonize-resonance'){if(!only(p,[...base,'amount'])||p.subject!=='origin-resonance-vessel'||![1,2,3,4].includes(p.amount)||p.seconds<2*p.amount)throw Error('invalid dimensional identity target');return;}
 if(p.kind==='renew-spatial-authority'){if(!only(p,base)||s.dimensionalAnchors?.[p.subject]?.law!==p.law||s.dimensionalAnchors[p.subject].location!==tgt.location||p.seconds<4)throw Error('invalid dimensional identity target');return;}
 if(p.kind==='align-lattice-pair'){if(!only(p,[...base,'other'])||p.subject===p.other||!own(l.positions,p.subject)||!own(l.positions,p.other)||[p.subject,p.other].includes('nucleus-1')||p.seconds<4)throw Error('invalid dimensional identity target');return;}
 if(p.kind==='echo-attune'){const r=s.dimensionalRifts?.[p.subject],a=s.dimensionalAnchors?.[p.other];if(!only(p,[...base,'other'])||r?.law!==p.law||![r.from,r.to].includes(p.other)||!a||s.dimensionalAnchors[p.other===r.from?r.to:r.from]?.location!==tgt.location||p.seconds<4)throw Error('invalid dimensional identity target');return;}
 if(p.kind==='replenish-sanctuary'){if(!only(p,[...base,'amount'])||s.dimensionalAnchors?.[p.subject]?.law!==p.law||s.dimensionalAnchors[p.subject].location!==tgt.location||![1,2].includes(p.amount)||p.seconds<2*p.amount)throw Error('invalid dimensional identity target');return;}
 const t=l.identity.traits[p.subject];if(!t||p.seconds<2||!(p.kind==='awaken-dimensional-trait'?only(p,base):only(p,[...base,'stage'])&&[1,2].includes(p.stage)&&t.stages?.[p.stage-1]))throw Error('invalid dimensional identity target');}
export function prepareDimensionalIdentity(s,q,l,m,plan,spend){
 const p=plan.p,c=trait(s,q.actorId,p.subject),t=l.identity?.traits[p.subject],r=m.proofs.length,bad={reason:'dimensional-capability'};
 const a=q.actorId,loc=s.actors[a].location;
 if(p.kind==='harmonize-resonance'){if(gift(s,a,l,m,'resonance')!==3&&!innateDimensional(s,a,l,'origin-resonance-vessel','resonance')||m.integrity<=0||!m.strain||!m.proofs.length)return bad;const capacity=spatialCapacity(s,a,l,m),gain=Math.min(capacity-m.sru,spatialRecovery(s,a,l,m,6*p.amount)),relief=Math.min(m.strain,4*p.amount);if(!gain||!relief)return bad;return {...plan,harmony:{gain,relief},action:{...plan.action,cost:4*p.amount}};}
 if(p.kind==='renew-spatial-authority'){const b=m.authority;if(gift(s,a,l,m,'authority')!==3&&!innateDimensional(s,a,l,'first-space-sigil','authority')||!b?.used||b.anchor!==p.subject||!m.anchors.includes(p.subject)||!s.actors[a].knowledge.includes(s.dimensionalAnchors[p.subject]?.fact)||b.until<=s.time+p.seconds||s.time>Number.MAX_SAFE_INTEGER-p.seconds-120)return bad;const until=Math.min(b.until+60,s.time+p.seconds+120);if(until<=b.until)return bad;return spend(12,4,{renew:until});}
 if(p.kind==='align-lattice-pair'){const x=l.positions[p.subject],y=l.positions[p.other],opened=m.open;if(gift(s,a,l,m,'lattice')!==3&&!innateDimensional(s,a,l,'infinite-lattice-body','lattice')||!x||!y||p.subject===p.other||opened.includes(p.subject)||opened.includes(p.other)||r<x.minimum||r<y.minimum||!x.requires.every(k=>opened.includes(k))||!y.requires.every(k=>k===p.subject||opened.includes(k)))return bad;return spend(Math.max(1,2*l.openCost-1),1,{pair:[p.subject,p.other]});}
 if(p.kind==='echo-attune'){const rift=s.dimensionalRifts?.[p.subject],dest=s.dimensionalAnchors?.[p.other],src=rift&&s.dimensionalAnchors[rift.from===p.other?rift.to:rift.from],source=rift&&(rift.from===p.other?rift.to:rift.from);const knowledge=s.actors[a].knowledge;if(gift(s,a,l,m,'anchoring')!==3&&!innateDimensional(s,a,l,'eternal-anchor-heart','anchoring')||!rift||rift.law!==m.law||!m.riftHistory?.includes(p.subject)||![rift.from,rift.to].includes(p.other)||!src||!dest||src.location!==loc||!m.anchors.includes(source)||m.anchors.includes(p.other)||![src.fact,dest.fact,rift.fact].every(k=>knowledge.includes(k))||m.anchors.length>=Math.floor(m.open.filter(k=>l.positions[k].group==='anchor').length/2))return bad;return spend(8,3,{echo:p.other});}
 if(p.kind==='replenish-sanctuary'){const b=m.sanctuary,d=s.dimensionalAnchors?.[p.subject];if(gift(s,a,l,m,'boundary')!==3&&!innateDimensional(s,a,l,'absolute-boundary-body','boundary')||!b||b.anchor!==p.subject||!m.anchors.includes(p.subject)||!s.actors[a].knowledge.includes(d?.fact)||d.location!==loc||b.until<=s.time+p.seconds||b.remaining+p.amount>(b.mode==='dominion'?6:4))return bad;return spend(8*p.amount,3*p.amount,{replenish:p.amount});}
 if(!t||!c||r<t.minimum)return bad;
 if(p.kind==='awaken-dimensional-trait')return c.expression==='dormant'?spend(2,1,{action:{...plan.action,cost:4}}):bad;
 const stage=t.stages?.[p.stage-1];if(c.expression!=='expressed'||!stage||p.stage!==(m.architecture?.[p.subject]?.length??0)+1||r<stage.minimum||!m.proofs.includes(stage.proof))return bad;
 return spend(stage.cost,2*p.stage,{evolution:stage.proof,action:{...plan.action,cost:stage.cost}});
}
export function applyDimensionalIdentity(s,a,m,p){if(p.harmony){m.sru+=p.harmony.gain;m.strain-=p.harmony.relief;}else if(p.renew)m.authority.until=p.renew;else if(p.pair)m.open.push(...p.pair);else if(p.echo)m.anchors.push(p.echo);else if(p.replenish)m.sanctuary.remaining+=p.replenish;else if(p.kind==='awaken-dimensional-trait')trait(s,a,p.p.subject).expression='expressed';else {const ar=m.architecture??={};(ar[p.p.subject]??=[]).push(p.evolution);}}
export function dimensionalIdentityView(s,a,l,m){if(!l.identity)return {};return {constitutions:expressed(s,a,l).map(([id,t])=>({id,family:t.family,...(t.gift?{gift:t.gift}:{}),stage:m.architecture?.[id]?.length??0,...(t.stages?{evolutions:t.stages.map((e,i)=>({name:e.name,minimum:e.minimum,earned:(m.architecture?.[id]?.length??0)>i}))}:{})})),...(m.assessed?{aptitudes:Object.fromEntries(dimensionalAptitudes.map(f=>[f,profile(s,a,key(f))]))}:{})};}

export function potentialImprovement(s,a,l){return l.groupedAptitude?planAptitudeImprovement(s,a,'dimensional',dimensionalAptitudes,(b,i,j)=>focused(b,i,j,l)):null;}
