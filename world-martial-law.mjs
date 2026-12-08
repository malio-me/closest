// MC-01 production candidate. Names, conventional group counts and recovered
// high-realm reference bands come from records/NATIVE-DESIGNS.md.
// Exact connectivity, early benchmarks, costs and outputs are NEW provisional
// world authoring. No change to the shared Martial resolver or existing saves.
import {meridians,gates,meridianGroups,gateGroups} from './martial-mc01.mjs';
import {withMartialRefinement} from './martial-refinement.mjs';
import {martialHeritage} from './martial-heritage.mjs';
import {deepenMartialLaw,deepenSupremeLaw} from './martial-architecture.mjs';
export const martialWorldLaw='foundation-martial';
export const trainingLocation='dravaryn-capital';
const tissues=['flesh','tendon','bone','marrow','organ'];
const slot=(kind,group,i)=>kind+'-'+group+'-'+i;
const at=(kind,group,i,n)=>slot(kind,group,1+(i-1)%n);
const m=(group,i)=>slot('meridian',group,i);
const first=m('primary',1);
const chambers={lower:{requires:[m('primary',1),m('primary',6),m('organ',1),m('organ',12)],cost:20,reserve:90,minimumRealm:9},middle:{requires:[m('organ',24),m('skeletal',12),m('muscular',24)],cost:40,reserve:140,minimumRealm:13},upper:{requires:[m('extraordinary',8),m('peripheral',36),m('integration',12)],cost:65,reserve:200,minimumRealm:13}};
const embodiment={physique:{cost:90,hp:60,reserve:150},golden:{cost:110,resistance:18},external:{cost:130,technique:'mc-external'},intent:{cost:150,technique:'mc-intent'},manifestation:{cost:180,technique:'mc-manifestation'}};
const apex={domain:{cost:210,technique:'mc-domain',activationCost:30,duration:120},soul:{cost:240,technique:'mc-soul',resistance:22},heavenly:{cost:280,technique:'mc-heavenly',hp:110,reserve:240},sovereignty:{cost:320,technique:'mc-sovereignty',modifier:18},worldborne:{cost:360,technique:'mc-worldborne',resistance:32},primordial:{cost:420,technique:'mc-primordial',hp:220,reserve:500}};
const supremeDefs=[
 ['primordial-heavenly-war-body','Primordial Heavenly War Body',{kind:'war-furnace',cost:20,realm:6,duration:120,limit:40},'A crimson war-star and ringing heavens'],
 ['nine-heavenly-dantian','Nine Heavenly Dantian Constitution',{kind:'chambers',cost:25,realm:6,count:6,reserve:70},'Nine luminous spheres rise across the sky'],
 ['eternal-phoenix-marrow','Eternal Phoenix Marrow',{kind:'renewal',cost:18,realm:6,hp:40,cooldown:90},'A phoenix-shaped aurora of golden flame'],
 ['world-bearing-titan-body','World-Bearing Titan Body',{kind:'titan-load',cost:22,realm:6,duration:120,load:10000},'A towering titan silhouette beneath the firmament'],
 ['thousandfold-heavenly-meridian','Thousandfold Heavenly Meridian Body',null,'A thousand threads of light cross the heavens'],
 ['eyes-of-martial-origin','Eyes of the Martial Origin',{kind:'origin-sight',cost:15,realm:6,duration:120},'Twin luminous eyes briefly appear in the sky'],
 ['void-emperor-physique','Void Emperor Physique',{kind:'void-mantle',cost:24,realm:6,duration:120,capacity:60},'A ring of silent darkness interrupts the starlight'],
 ['heavens-unbroken-body',"Heaven's Unbroken Body",{kind:'integrity',cost:20,realm:6,duration:120,limit:50},'Unbroken golden pillars appear above the horizon'],
 ['myriad-weapon-sovereign','Myriad Weapon Sovereign Constitution',{kind:'weapon-resonance',cost:16,realm:6,duration:120,practice:30},'Countless spectral weapons salute the newborn'],
 ['primordial-adaptive-war-body','Primordial Adaptive War Body',{kind:'adaptive-body',cost:20,realm:6,duration:120,resistance:30},'A shifting aurora changes through a multitude of forms']
];
// Candidate high-workload MC-01 foundation, selected before genesis.
// Persist actual native requirements in the ordinary law and techniques,
// not in an actor timer, rank conversion, or parallel progression record.
const highTissueBenchmarks=Object.freeze({flesh:14400,tendon:20160,bone:28224,marrow:39514,organ:55319});
const highMeridianBenchmarks=Object.freeze({primary:240,extraordinary:360,organ:540,skeletal:810,muscular:1215,peripheral:1823,integration:2734});
export function martialProductionFoundation({progressionDifficulty='standard'}={}){
 if(!['standard','high'].includes(progressionDifficulty))throw Error('invalid progression difficulty');
 const high=progressionDifficulty==='high';
 const pathways={},refinement={};
 for(const [group,n] of Object.entries(meridianGroups))for(let i=1;i<=n;i++){
  const k=m(group,i),requires=group==='primary'?(i===1?[]:[m('primary',i-1)]):group==='extraordinary'?[at('meridian','primary',i,12)]:group==='organ'?[at('meridian','primary',i,12)]:group==='skeletal'?[at('meridian','organ',i,24),at('meridian','extraordinary',i,8)]:group==='muscular'?[at('meridian','skeletal',i,24)]:group==='peripheral'?[at('meridian','muscular',i,48)]:[at('meridian','peripheral',i,72),at('meridian','extraordinary',i,8)];
  pathways[k]={requires,capacity:group==='primary'||group==='integration'?4:2};refinement[k]=high?highMeridianBenchmarks[group]:group==='primary'?12:group==='integration'?32:20;
 }
 const links={foundation:['primary',12],distribution:['primary',12],organ:['organ',24],skeletal:['skeletal',24],peripheral:['peripheral',72],integration:['integration',28],sovereign:['integration',28]};
 for(const [group,n] of Object.entries(gateGroups))for(let i=1;i<=n;i++){
  const [dep,count]=links[group],requires=[at('meridian',dep,i,count)];
  if(group==='distribution')requires.push(at('gate','foundation',i,48));
  if(group==='sovereign')requires.push(at('gate','integration',i,48));
  pathways[slot('gate',group,i)]={requires,capacity:1};
 }
 const {traits,inheritanceCatalog}=martialHeritage(),supremeInheritances={};
 for(const [id,name,gift,apparition] of supremeDefs){
  traits[id]={learning:0,control:0,reserve:id==='thousandfold-heavenly-meridian'?120:0,requires:['flesh','tendon','bone','marrow','organ'],...(gift?{gift}:{})};
  inheritanceCatalog[id]={name,nativeLaw:'martial-v1',grade:'supreme',lineage:id,weight:1};
  supremeInheritances[id]={nativeLaw:'martial-v1',apparition};
 }
 let law={name:'MC-01 Continental Martial Cultivation',benchmarks:high?{...highTissueBenchmarks}:{flesh:24,tendon:36,bone:48,marrow:60,organ:72},healthGains:{flesh:5,tendon:7,bone:10,marrow:14,organ:18},baseReserve:50,pathways,traits,aptitudes:true,anatomyFunctions:{
  foundation:{pathways:meridians.slice(0,12),refined:[first],circulation:6},
  'organ-circulation':{pathways:[m('organ',1),m('organ',2),m('organ',3),slot('gate','organ',1)],refined:[m('organ',1)],circulation:8},
  'skeletal-reinforcement':{pathways:[m('skeletal',1),m('skeletal',2),slot('gate','skeletal',1)],refined:[m('skeletal',1)],circulation:4},
  'peripheral-distribution':{pathways:[m('peripheral',1),m('peripheral',2),slot('gate','peripheral',1)],refined:[m('peripheral',1)],circulation:10},
  'unified-flow':{pathways:[m('integration',1),m('integration',2),slot('gate','integration',1)],refined:[m('integration',1)],circulation:15}
 },depth:{refinement,dantian:{requires:chambers.lower.requires,cost:30,reserve:130}},mc01:{network:[{meridians:12,gates:48,refined:4,cost:12},{meridians:48,gates:120,refined:20,cost:24},{meridians:108,gates:192,refined:48,cost:40}],chambers,condensation:{cost:45,reserve:160},core:{cost:65,reserve:220},embodiment,apex}};
 if(high)law.groupedAptitude=true;
 if(high)law.mc01.refinementMinima=[72,96,120,132,144,156,168,180,192,200,208,212,216];
 law=deepenMartialLaw(law,{root:first,phoenix:'eternal-phoenix-marrow',nine:'nine-heavenly-dantian',thousandfold:'thousandfold-heavenly-meridian'});
 law=deepenSupremeLaw(law,{root:first,bindings:{'endless-furnace':'primordial-heavenly-war-body','world-bearing-frame':'world-bearing-titan-body','origin-perception':'eyes-of-martial-origin','void-assimilation':'void-emperor-physique','weapon-memory':'myriad-weapon-sovereign','persistent-adaptation':'primordial-adaptive-war-body','unbroken-law':'heavens-unbroken-body'}});
 law=withMartialRefinement(law);
 const martialTechniques={};
 for(const [i,[stage,cfg]] of Object.entries({...embodiment,...apex}).filter(([,v])=>v.technique).entries()){
  martialTechniques[cfg.technique]={law:martialWorldLaw,name:stage[0].toUpperCase()+stage.slice(1)+' Art',pathways:[first,m('muscular',1),m('organ',1)],sea:true,benchmark:high?Math.round(720*1.65**i):24+8*i,vitalCost:8+4*i,modifier:4+2*i,applications:[stage,...(stage==='external'?['projection']:[])]};
 }
 return {martialLaws:{[martialWorldLaw]:law},martialTechniques,inheritanceCatalog,supremeInheritances};
}
// Register finite authored targets in bounded batches. No actor-specific
// progression state is pre-seeded, no new simulation or transaction bypass.
export function martialTrainingBatches(law,techniques,h){
 const {entity,link,fact,route}=h,targets={},location=trainingLocation,lawId=martialWorldLaw;
 const add=(key,kind,extra={},loc=location)=>{targets['mc-'+key]={location:loc,progress:0,martial:{law:lawId,kind,seconds:30,cost:0,dc:1,vitalCost:0,...extra}};};
 for(const tissue of tissues){add('condition-'+tissue,'condition',{subject:tissue,effort:12,seconds:120});add('prove-'+tissue,'prove',{subject:tissue,seconds:60,dc:8});}
 add('assess','assess');add('awaken','awaken-vital',{dc:8,seconds:120});add('circulate','circulate',{effort:24,seconds:60});
 add('reinforce','reinforce',{vitalCost:4});
 for(const k of [...meridians,...gates]){
  const isGate=k.startsWith('gate-');add('open-'+k,isGate?'open-gate':'open-pathway',{subject:k,vitalCost:isGate?1:2});
  if(!isGate)add('refine-'+k,'refine-pathway',{subject:k,effort:12,vitalCost:3});
 }
 // Small linked routes allow talented actors to use their native throughput
 // advantage without excluding F-grade actors from any conventional position.
 for(let i=1;i<=12;i+=2)add('linked-primary-'+i,'open-linked-pathways',{pathways:[m('primary',i),m('primary',i+1)],vitalCost:2});
 for(const [i,k] of ['opening','expansion','unification'].entries())add('prove-'+k,'prove-network',{subject:k,vitalCost:law.mc01.network[i].cost,dc:8});
 for(const [k,c] of Object.entries(law.mc01.chambers))add('chamber-'+k,'form-chamber',{subject:k,vitalCost:c.cost,dc:8});
 add('sea','form-dantian',{vitalCost:law.depth.dantian.cost,dc:8});add('condense','condense-vital',{vitalCost:law.mc01.condensation.cost,dc:8});add('core','form-vital-core',{vitalCost:law.mc01.core.cost,dc:8});
 const realm='martial-stillstone-realm';
 for(const [stage,cfg] of Object.entries(law.mc01.embodiment))add('advance-'+stage,'advance-embodiment',{subject:stage,vitalCost:cfg.cost,dc:8});
 for(const [stage,cfg] of Object.entries(law.mc01.apex))add('advance-'+stage,'advance-apex',{subject:stage,vitalCost:cfg.cost,dc:8},stage==='worldborne'||stage==='primordial'?realm:location);
 add('raise-domain','raise-domain',{vitalCost:law.mc01.apex.domain.activationCost});
 for(const [id,t] of Object.entries(techniques)){
  add('study-'+id,'study-technique',{subject:id,effort:12,vitalCost:t.vitalCost});
  add('prove-'+id,'prove-technique',{subject:id,vitalCost:t.vitalCost,dc:8});
 }
 for(const [id,t] of Object.entries(law.traits)){
  add('awaken-'+id,'awaken-trait',{subject:id});
  if(t.gift)add('gift-'+id,'express-gift',{subject:id,vitalCost:t.gift.cost});
  for(const [i,stage] of (t.architecture?.stages??[]).entries())add('evolve-'+id+'-'+(i+1),'evolve-constitution',{subject:id,step:i+1,vitalCost:stage.cost});
 }
 for(const [k,p] of Object.entries(law.pathways))if(p.trait)add('open-'+k,'open-pathway',{subject:k,vitalCost:6});
 // A real distinct location is required by the existing Worldborne resolver;
 // ordinary travel is permitted only after earned Sovereignty.
 const world={entities:{[realm]:entity('realm','Stillstone Realm','A bounded martial trial realm. Its existence does not grant adaptation or transcendence.',[link('entity',location)])},facts:{'fact-stillstone-realm':fact(realm,'Stillstone is a bounded trial realm accessible only to a Martial Sovereign.')},targets:{
  'road-stillstone':{...route(location,realm,600),martialAccess:{law:lawId,proofs:[],pathways:[],awake:true,realm:22}},
  'road-stillstone-return':route(realm,location,600)
 }};
 // Recovery and refinement remain possible at the final trial site.
 add('stillstone-circulate','circulate',{effort:24,seconds:60},realm);
 const entries=Object.entries(targets),batches=[world];
 for(let i=0;i<entries.length;i+=80)batches.push({targets:Object.fromEntries(entries.slice(i,i+80))});
 return batches;
}
