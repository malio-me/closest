import {protectedCultivationLoss} from './native-trauma.mjs';
import {innateGenesis,genesisCapacity,metabolicCapacity,genesisGain,genesisAscension,tissueYield,validateGenesisRefinement,validateGenesisBatch,prepareGenesisBatch,genesisRefinementView} from './transmutation-refinement.mjs';
import {consentKinds,infrastructureKinds,validateGenesisInfrastructure,validateGenesisInfrastructureTarget,prepareGenesisConsent,applyGenesisConsent,prepareGenesisInfrastructure,consumeGenesisConsent,applyGenesisInfrastructure,spendSanctuaryWards,genesisInfrastructureView} from './transmutation-infrastructure.mjs';
import {genesisGift,genesisIdentityKinds,validateGenesisIdentityLaw,enrollGenesisIdentity,validGenesisIdentity,genesisIdentityEffects,validateGenesisIdentityTarget,prepareGenesisIdentity,applyGenesisIdentity,genesisIdentityView} from './transmutation-identity.mjs';
import {registerWorldScopes,validateWorldScopes,scopeView,scopeLeaves,worldAnnihilated} from './world-scope.mjs';
import {apexKinds,apexReady,validApexTransmutation,validateLifeDominions,validateApexTarget,prepareApexTransmutation,applyApexTransmutation,apexTransmutationView} from './transmutation-apex.mjs';
import {genesisManifestationPresence,advancedKinds,advancedReady,validAdvancedTransmutation,validateGenesisSites,validateAdvancedTarget,prepareAdvancedTransmutation,prepareMetamorphicUse,applyAdvancedTransmutation,advancedTransmutationView} from './transmutation-advanced.mjs';
import {intermediateKinds,intermediateReady,validIntermediateTransmutation,validateIntermediateTarget,prepareIntermediateTransmutation,applyIntermediateTransmutation,biologicalEffects,intermediateTransmutationView} from './transmutation-middle.mjs';
// Living Transmutation: candidate early Genesis law, shared health and inventory.
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
const id=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(k)&&!['__proto__','constructor','prototype'].includes(k);
const unique=x=>Array.isArray(x)&&new Set(x).size===x.length;
const live=(s,a)=>!!s.actors[a]?.living&&s.actors[a].living.health.hp>0&&!s.lifecycles?.[a]?.death;
export const transmutationIntent='cultivate-transmutation';
export const genesisStages=Object.freeze(['Biological Perception','Vital Attunement','Cellular Manipulation','Tissue Reconstruction','Organ Restoration','Organ Modification','System Integration','Adaptive Physiology','Constitution Refinement','Hereditary Manipulation','Symbiotic Integration','Biological Metamorphosis','Living Architecture','Species Reconstruction','Life Dominion','Genesis Formation','Primordial Life Architecture']);
export const genesisAxes=Object.freeze(['cellular','skeletal','muscular','circulatory','respiratory','neural','endocrine','immune','metabolic','regenerative','hereditary','integrative']);
const proofs=['perception','attunement','cellular','tissue','organ','modification','integration','adaptation','refinement','heredity','symbiosis','metamorphosis','architecture','species','dominion','genesis','primordial'];
const principles=['vital','cellular','tissue','organ','modification','integration','adaptation','refinement','heredity','symbiosis','metamorphosis','architecture','species','dominion','genesis','primordial'];
// Persist native per-principle workloads in new laws only. Legacy scalar
// requirements remain valid; neither time nor enrollment grants attainment.
const studyRequired=(l,k)=>l.studyRequirements?.[k]??l.study;
export function withGenesisProgressionDifficulty(l,mode='standard'){
 if(!['standard','high'].includes(mode))throw Error('invalid progression difficulty');
 if(mode==='standard')return l;
 return {...l,groupedAptitude:true,studyRequirements:Object.fromEntries(principles.slice(0,l.maxStage-1).map((k,i)=>[k,Math.round(28800*1.48**i)])),foundationMatrix:[4,8,12,8]};
}
function validStudyRequirements(l){
 const ks=principles.slice(0,l.maxStage-1),v=l.studyRequirements;
 return v===undefined||!!l.refinementLaw&&only(v,ks)&&Object.keys(v).length===ks.length&&ks.every((k,i)=>int(v[k],1,100000000)&&(i===0||v[k]>v[ks[i-1]]));
}
const grade=(s,a)=>s.actors[a]?.living?.development?.potential?.find(g=>g.disciplines.includes('transmutation'))?.profile;
const profiles={F:[1,0,400],E:[2,0,250],D:[3,1,150],C:[4,2,100],B:[6,3,60],A:[9,5,30],S:[14,8,9],SS:[20,12,1]};
function draw(s){let x;do{s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;x=s.rng;}while(x>=4294967000);let n=x%1000;for(const [k,v] of Object.entries(profiles)){if(n<v[2])return k;n-=v[2];}throw Error('invalid transmutation potential');}
function topology(){
 const p={'genesis-core':{axis:'core',minimum:1,requires:[]},'sanctuary-seed':{axis:'core',minimum:16,requires:genesisAxes.map(a=>a+'-integration')}};
 for(const a of genesisAxes){const min=['cellular','metabolic','regenerative'].includes(a)?1:['skeletal','muscular','circulatory','respiratory','neural','immune'].includes(a)?3:a==='endocrine'?5:7;
 p[a+'-axis']={axis:a,minimum:min,requires:['genesis-core']};
 for(let j=1;j<=4;j++)p[a+'-channel-'+j]={axis:a,minimum:min,requires:[a+'-axis']};
 for(let j=1;j<=12;j++)p[a+'-node-'+j]={axis:a,minimum:Math.max(min,2),requires:[a+'-channel-'+(1+(j-1)%4)]};
 for(let j=1;j<=32;j++)p[a+'-locus-'+j]={axis:a,minimum:Math.max(min,3),requires:[a+'-node-'+(1+(j-1)%12)]};
 p[a+'-integration']={axis:a,minimum:Math.max(min,7),requires:Array.from({length:32},(_,j)=>a+'-locus-'+(j+1))};
 }return p;
}
export function candidateTransmutationLaw(nutrient,substrate){return {name:'A-CON-04 early candidate',maxStage:5,nutrient,substrate,charge:24,chargeGain:4,metabolic:24,strain:30,study:6,positions:topology()};}
function validLaw(s,l){if(!only(l,['name','maxStage','nutrient','substrate','charge','chargeGain','metabolic','strain','study','positions','identity','infrastructure','refinementLaw','studyRequirements','foundationMatrix','groupedAptitude'])||l.groupedAptitude!==undefined&&(l.groupedAptitude!==true||!l.identity)||typeof l.name!=='string'||!l.name.trim()||![5,9,13,17].includes(l.maxStage)||!['charge','chargeGain','metabolic','strain','study'].every(k=>int(l[k],1,1000))||l.nutrient===l.substrate||!['food','material'].includes(s.goods?.items[l.nutrient]?.kind)||s.goods?.items[l.substrate]?.kind!=='material'||!rec(l.positions)||Object.keys(l.positions).length!==602)throw Error('invalid Genesis law');
 if(own(l,'infrastructure')&&(l.infrastructure!==true||l.maxStage!==17))throw Error('invalid Genesis infrastructure law');
 if(!validStudyRequirements(l))throw Error('invalid native principle workload');
 if(own(l,'foundationMatrix')&&(!Array.isArray(l.foundationMatrix)||l.foundationMatrix.length!==4||!l.foundationMatrix.every((n,i)=>int(n,[2,4,4,4][i],i===0?4:12))))throw Error('invalid Genesis foundation matrix');
 validateGenesisIdentityLaw(l);validateGenesisRefinement(l);
 for(const [k,d] of Object.entries(topology())){const v=l.positions[k];if(!only(v,['axis','minimum','requires'])||v.axis!==d.axis||v.minimum!==d.minimum||!unique(v.requires)||v.requires.length!==d.requires.length||!d.requires.every(x=>v.requires.includes(x)))throw Error('invalid Genesis Matrix');}}
const rank=m=>m.proofs.length;

const axesForOrgan={heart:'circulatory',lung:'respiratory',brain:'neural',bone:'skeletal',muscle:'muscular',immune:'immune'};
const required=(m,axis,n)=>m.open.includes(axis+'-axis')&&Array.from({length:n},(_,j)=>axis+'-channel-'+(j+1)).every(k=>m.open.includes(k));
const nodes=(m,axis,n)=>Array.from({length:n},(_,j)=>axis+'-node-'+(j+1)).every(k=>m.open.includes(k));
const loci=(m,axis,n)=>Array.from({length:n},(_,j)=>axis+'-locus-'+(j+1)).every(k=>m.open.includes(k));
const foundationMatrix=l=>l.foundationMatrix??[2,4,4,4];
const organMatrix=(l,m,a)=>required(m,a,4)&&nodes(m,a,foundationMatrix(l)[3])&&loci(m,a,foundationMatrix(l)[3]);
function ready(l,m,next){if(next===1)return true;if(m.study[principles[next-2]]!==studyRequired(l,principles[next-2]))return false;
 const [channels,cellular,regenerative]=foundationMatrix(l);
 if(next===2)return required(m,'cellular',channels)&&required(m,'metabolic',channels);
 if(next===3)return required(m,'cellular',4)&&nodes(m,'cellular',cellular);
 if(next===4)return required(m,'regenerative',4)&&nodes(m,'regenerative',regenerative)&&loci(m,'regenerative',regenerative);
 if(next>13)return apexReady(m,next);
 if(next>9)return advancedReady(m,next);
 if(next>5)return intermediateReady(l,m,next);
 return organMatrix(l,m,'circulatory')&&Object.values(axesForOrgan).some(a=>organMatrix(l,m,a));}
const kinds=['assess','open-position','open-genesis-batch','study','nourish','generate-charge','convert-vital','regulate','attune','reconstruct-tissue','restore-organ','restore-genesis-core',...intermediateKinds,...advancedKinds,...apexKinds,...genesisIdentityKinds,...consentKinds,...infrastructureKinds];
const base=['law','kind','seconds','dc'];
export function validateTransmutationTarget(s,t){
 if(own(t,'transmutation')){const p=t.transmutation,l=s.transmutationLaws?.[p?.law];if(!l||!only(t,['location','progress','transmutation','secret','opportunity','cultivationAid'])||!kinds.includes(p.kind)||!int(p.seconds,1,3600)||!int(p.dc,1,1000))throw Error('invalid transmutation target');
 if(consentKinds.includes(p.kind)||infrastructureKinds.includes(p.kind)){validateGenesisInfrastructureTarget(s,l,t);return;}
 if(genesisIdentityKinds.includes(p.kind)){validateGenesisIdentityTarget(l,p);return;}
 if(apexKinds.includes(p.kind)){validateApexTarget(s,l,t);return;}
 if(advancedKinds.includes(p.kind)){validateAdvancedTarget(s,l,t);return;}
 if(intermediateKinds.includes(p.kind)){validateIntermediateTarget(l,p);return;}
 const fields=xs=>only(p,[...base,...xs]);let ok=false;
 if(['assess','attune'].includes(p.kind))ok=fields([]);
 else if(p.kind==='open-genesis-batch')ok=validateGenesisBatch(l,p);
 else if(p.kind==='open-position')ok=fields(['subject'])&&own(l.positions,p.subject)&&p.subject!=='genesis-core';
 else if(p.kind==='study')ok=fields(['subject','effort'])&&principles.indexOf(p.subject)>=0&&principles.indexOf(p.subject)<l.maxStage-1&&int(p.effort,1,10)&&p.seconds>=p.effort;
 else if(['nourish','generate-charge','convert-vital','regulate','reconstruct-tissue'].includes(p.kind))ok=fields(['amount'])&&int(p.amount,1,4)&&p.seconds>=2*p.amount;
 else if(p.kind==='restore-genesis-core')ok=!!l.refinementLaw&&fields(['subject'])&&id(p.subject)&&p.seconds>=8;
 else if(p.kind==='restore-organ')ok=fields(['subject','organ'])&&(p.subject===undefined||id(p.subject))&&own(axesForOrgan,p.organ)&&p.seconds>=6;
 if(!ok)throw Error('invalid transmutation action');}
 if(own(t,'transmutationUse')){const u=t.transmutationUse;if(!only(u,['law','application','coupling','personal'])||own(u,'personal')&&(!u.coupling||u.personal!==t.context?.actorId||s.transmutation?.[u.personal]?.law!==u.law)||!own(s.transmutationLaws,u.law)||!['perceive','cellular','metamorphic'].includes(u.application)||u.application==='metamorphic'&&s.transmutationLaws[u.law].maxStage<13||!only(t,['location','progress','context','secret','transmutationUse','combat','physical'])||own(t,'physical')&&(u.application!=='cellular'||!only(t,['location','progress','context','transmutationUse','physical']))||!t.context||t.context.seconds<2)throw Error('invalid transmutation use');if(own(u,'coupling')&&(!['cellular',...(u.personal?['perceive','metamorphic']:[])].includes(u.application)||!only(t,['location','progress','context','transmutationUse','physical',...(u.personal&&u.application==='metamorphic'?['combat']:[])])||t.combat&&!['guard','strike'].includes(t.combat.kind)||!only(u.coupling,['node','channel'])||!/^cellular-node-[0-9]+$/.test(u.coupling.node??'')||!/^metabolic-channel-[0-9]+$/.test(u.coupling.channel??'')||!own(s.transmutationLaws[u.law].positions,u.coupling.node)||!own(s.transmutationLaws[u.law].positions,u.coupling.channel)))throw Error('invalid personal Genesis coupling');}
}
export function validateTransmutation(s){
 for(const k of ['transmutationLaws','transmutation'])if(own(s,k)&&!rec(s[k]))throw Error('invalid transmutation registry');
 for(const [k,l] of Object.entries(s.transmutationLaws??{})){if(!id(k))throw Error('invalid Genesis law identity');validLaw(s,l);}
 validateWorldScopes(s);validateLifeDominions(s);validateGenesisSites(s);validateGenesisInfrastructure(s);
 for(const [a,m] of Object.entries(s.transmutation??{})){const l=s.transmutationLaws?.[m?.law];
 if(!s.actors[a]?.living||!l||!own(profiles,grade(s,a))||!only(m,['law','proofs','open','study','gcu','metabolic','strain','assessed','modifications','integrated','adaptation','parallelAdaptation','adaptationProof','refinement','hereditary','bond','symbioticProof','form','personalForms','metamorphicProof','architectureProof','speciesProof','dominionProof','genesisProof','primordialProof','evolutions'])||!unique(m.proofs)||rank(m)>l.maxStage||!m.proofs.every((p,i)=>p===proofs[i])||!unique(m.open)||!m.open.every(k=>own(l.positions,k)&&l.positions[k].minimum<=rank(m)&&l.positions[k].requires.every(x=>m.open.includes(x)))||m.open.includes('genesis-core')!==(rank(m)>0)||!only(m.study,principles)||Object.entries(m.study).some(([k,v])=>!int(v,1,studyRequired(l,k))||principles.indexOf(k)+1>rank(m))||!int(m.gcu,0,genesisCapacity(s,a,l,m))||!int(m.metabolic,0,metabolicCapacity(s,a,l,m))||!int(m.strain,0,l.strain)||typeof m.assessed!=='boolean'||m.proofs.some((_,i)=>!ready(l,m,i+1))||!validIntermediateTransmutation(s,a,l,m)||!validAdvancedTransmutation(s,a,l,m)||!validApexTransmutation(s,a,l,m)||!validGenesisIdentity(s,a,l,m))throw Error('invalid Genesis actor');}
 for(const t of Object.values(s.targets))validateTransmutationTarget(s,t);
}
// Foundational and integrated Genesis attainment, with actual organ choices
// rather than a generic automatic grant of every biological modification.
export function historicalGenesis(s,a,choice,world){
 const m=s.transmutation[a],l=s.transmutationLaws[m.law],n=choice.stage;
 if(!only(choice,['stage','organ','modifications','integrated','adaptationProof','refinement','gcu','metabolic','strain','legacy'])||!int(n,1,l.maxStage)||n<=9&&own(choice,'legacy')||n>9&&!rec(choice.legacy))throw Error('invalid historical Genesis stage');
 const {stage,organ,legacy,...rest}=choice,open=[],seen=new Set(),add=k=>{if(seen.has(k))return;const p=l.positions[k];if(!p||p.minimum>n)throw Error('invalid historical Genesis structure');for(const x of p.requires)add(x);seen.add(k);open.push(k);};
 const axis=(k,c,nodes=0,loci=0)=>{add(k+'-axis');for(let i=1;i<=c;i++)add(k+'-channel-'+i);for(let i=1;i<=nodes;i++)add(k+'-node-'+i);for(let i=1;i<=loci;i++)add(k+'-locus-'+i);};
 const complete=(k,num)=>axis(k,4,Math.min(12,num),num);
 add('genesis-core');
 const [channels,cellular,regenerative,organDepth]=foundationMatrix(l);
 if(n>=2){axis('cellular',channels);axis('metabolic',channels);}
 if(n>=3)axis('cellular',4,cellular);
 if(n>=4)complete('regenerative',regenerative);
 if(n>=5){if(!own(axesForOrgan,organ))throw Error('historical Genesis organ required');complete('circulatory',organDepth);complete(axesForOrgan[organ],organDepth);}
 if(n>=6){if(!unique(choice.modifications)||!choice.modifications.length||choice.modifications.some(k=>!own(axesForOrgan,k)))throw Error('historical Genesis modifications required');for(const k of choice.modifications)complete(axesForOrgan[k],8);}
 if(n>=7){complete('cellular',12);complete('metabolic',12);}
 if(n>=8){complete('regenerative',12);complete('immune',12);}
 if(n>=9){complete('endocrine',16);complete('integrative',16);}
 if(n>=10){
  if(!world||!only(legacy,['fact',...(n>=11?['partner']:[]),...(n>=13?['site','cycles','stock']:[]),...(n>=14?['apex']:[])])||!world.registered.facts.includes(legacy.fact)||!s.actors[a].knowledge.includes(legacy.fact)||s.world.facts[legacy.fact]?.kind!=='fact'||!['endurance','resilience','regulation'].includes(choice.refinement))throw Error('invalid historical Genesis legacy');
  complete('hereditary',20);complete('endocrine',20);
  const imprint='genesis-imprint-'+choice.refinement,development=s.actors[a].living.development;
  if(own(s.inheritanceCatalog,imprint)||development.constitutions.some(c=>c.id===imprint))throw Error('conflicting historical Genesis imprint');
  development.constitutions.push({id:imprint,nativeLaw:'transmutation-v1',origin:'acquired',expression:'expressed'});
  rest.hereditary=choice.refinement;
 }
 if(n>=11){
  const peer=legacy.partner;
  if(peer===a||!world.registered.actors.includes(peer)||s.transmutation?.[peer]?.law!==m.law||!s.actors[peer].knowledge.includes(legacy.fact))throw Error('historical symbiosis requires independent new practitioner and shared record');
  complete('immune',24);complete('integrative',24);rest.symbioticProof=peer;
 }
 if(n>=12){complete('cellular',28);complete('regenerative',28);rest.metamorphicProof=choice.refinement;}
 if(n>=13){
  const site=s.genesisSites?.[legacy.site],stock=s.goods?.stocks[legacy.site];
  if(!site||site.owner!==a||site.law!==m.law||site.fact!==legacy.fact||!world.registered.entities.includes(legacy.site)||site.growth||!stock||Object.keys(stock).length||!int(legacy.cycles,1,Number.MAX_SAFE_INTEGER)||!int(legacy.stock,0,24)||BigInt(legacy.stock)>6n*BigInt(legacy.cycles))throw Error('invalid historical living architecture');
  complete('hereditary',32);complete('integrative',32);complete('cellular',32);complete('regenerative',32);add('cellular-integration');add('regenerative-integration');
  site.growth={cycles:legacy.cycles};if(legacy.stock)stock[site.output]=legacy.stock;rest.architectureProof=legacy.site;
 }
 if(n>=14){
  const x=legacy.apex,fields=['speciesMission','dominionMission','genesisMission','primordialMission'].slice(0,n-13);
  if(!only(x,fields)||fields.some(k=>!own(x,k)))throw Error('invalid historical Genesis apex record');
  const mission=(key,kind,scopeKind)=>{
   const t=s.targets[x[key]],p=t?.transmutation,scope=s.worldScopes?.[p?.subject],known=s.actors[a].knowledge;
   if(!world.registered.targets.includes(x[key])||p?.kind!==kind||p.law!==m.law||scope?.kind!==scopeKind||!known.includes(scope.fact)||worldAnnihilated(s,p.subject))throw Error('invalid historical Genesis apex mission');
   validateApexTarget(s,l,t);
   for(const species of [p.from,p.to,p.species].filter(Boolean))if(!known.includes(s.wildSpecies[species]?.fact))throw Error('historical Genesis species knowledge required');
   return p.subject;
  };
  const integrate=axes=>{for(const k of axes){complete(k,32);add(k+'-integration');}};
  integrate(['hereditary','immune','endocrine']);rest.speciesProof=mission('speciesMission','reconstruct-species','region');
  if(n>=15){integrate(['neural','metabolic','circulatory']);rest.dominionProof=mission('dominionMission','assert-life-dominion','region');}
  if(n>=16){
   integrate(genesisAxes);add('sanctuary-seed');
   rest.genesisProof=mission('genesisMission','form-biosphere','world');
   if(!scopeLeaves(s,rest.genesisProof).includes(rest.dominionProof))throw Error('historical Genesis formation requires prior regional dominion in the world');
  }
  if(n>=17){
   rest.primordialProof=mission('primordialMission','unify-primordial','realm');
   const regions=scopeLeaves(s,rest.primordialProof);
   if(!scopeLeaves(s,rest.genesisProof).every(k=>regions.includes(k))||Object.values(s.worldScopes).filter(k=>k.parent===rest.primordialProof&&k.kind==='world').length<2)throw Error('historical primordial formation requires multiple worlds');
  }
  // These are completed personal achievements, not present dominions,
  // changes to living populations, or ongoing sanctuary effects.
 }
 return {...rest,proofs:proofs.slice(0,n),open,study:Object.fromEntries(principles.slice(0,n-1).map(k=>[k,studyRequired(l,k)]))};
}
export function registerTransmutation(s,inputs){
 registerWorldScopes(s,inputs);
 if(own(inputs,'transmutationLaws')){const d=s.transmutationLaws??={};for(const [k,l] of Object.entries(inputs.transmutationLaws)){if(!id(k)||own(d,k))throw Error('duplicate Genesis law');validLaw(s,l);d[k]=structuredClone(l);}}
 for(const [a,p] of Object.entries(inputs.transmutationEnroll??{})){const actor=s.actors[a],l=s.transmutationLaws?.[p?.law],dest=s.transmutation??={};if(!actor?.living||!l||own(dest,a)||!only(p,['law','talent','focus']))throw Error('invalid Genesis enrollment');
 const old=grade(s,a);if(old!==undefined){if(own(p,'talent')||!own(profiles,old))throw Error('existing transmutation potential');}else{const t=p.talent;if(!only(t,['group','disciplines','profile'])||!id(t.group)||!unique(t.disciplines)||!t.disciplines.includes('transmutation')||!t.disciplines.every(id)||own(t,'profile')&&!own(profiles,t.profile))throw Error('invalid transmutation potential');const d=actor.living.development??={ancestry:{lineages:[]},constitutions:[],potential:[]};if(d.potential.some(g=>g.group===t.group||g.disciplines.some(k=>t.disciplines.includes(k))))throw Error('overlapping potential');d.potential.push({...t,profile:t.profile??draw(s)});}
 enrollGenesisIdentity(s,a,l,p);
 dest[a]={law:p.law,proofs:[],open:[],study:{},gcu:0,metabolic:0,strain:0,assessed:false};}
 if(own(inputs,'genesisSites')){const d=s.genesisSites??={};for(const [k,x] of Object.entries(inputs.genesisSites)){if(!id(k)||own(d,k)||own(x,'growth')||own(x,'nursery'))throw Error('invalid Genesis site registration');d[k]=structuredClone(x);}}
}
export function prepareTransmutation(s,q,t){
 const a=q.actorId,actor=s.actors[a],m=s.transmutation?.[a],p=t.transmutation??t.transmutationUse,l=m&&s.transmutationLaws[m.law],bad={reason:'genesis-capability'};
 if(!p)return null;if(consentKinds.includes(p.kind))return prepareGenesisConsent(s,q,t);if(!l||p.law!==m.law||!live(s,a)||actor.location!==t.location)return bad;
 const [learning,modifier]=profiles[grade(s,a)],r=rank(m),k=p.kind??p.application,h=actor.living.health;
 const effects=biologicalEffects(s,a,m),identity=genesisIdentityEffects(s,a,l,m,k,p);
 const presence=['cellular','metamorphic','reconstruct-tissue','restore-organ','regulate','use-personal-form'].includes(k)?genesisManifestationPresence(s,a,t.context?.seconds??p.seconds):null;
 const plan={p,kind:k,gcu:0,metabolic:0,strain:0,...(presence?{presence}:{}),modifier:modifier+identity.modifier+(presence?.control??0),action:t.transmutationUse?{cost:t.context.cost,seconds:t.context.seconds,dc:t.context.dc}:{cost:0,seconds:p.seconds,dc:p.dc}};
 const spend=(gcu,metabolic,strain,extra={})=>{const cost=Math.max(gcu?1:0,gcu-identity.gcu),stress=Math.max(0,strain-identity.strain-(presence?.strainRelief??0));metabolic=Math.max(metabolic?1:0,metabolic-(presence?.metabolicRelief??0));return m.gcu<cost?{reason:'genesis-charge'}:m.metabolic<metabolic?{reason:'metabolic-reserve'}:m.strain+stress>l.strain?{reason:'regulatory-strain'}:{...plan,...extra,gcu:cost,metabolic,strain:stress};};
 const stock=s.goods?.stocks[a],consume=(item,n)=>{const units=Math.max(1,n-(item===l.substrate?identity.material:0));return stock?.[item]>=units?{item,amount:units}:null;};
 const gate=n=>r>=n-1&&(r>=n||ready(l,m,n));
 if(k==='assess')return !m.assessed?{...plan,action:{...plan.action,cost:1}}:bad;
 if(p.personal&&p.personal!==a)return bad;
 if(k==='perceive'&&p.coupling)return p.personal===a&&r>=2&&m.open.includes(p.coupling.node)&&m.open.includes(p.coupling.channel)?spend(3,1,1,{modifier:plan.modifier+2}):bad;
 if(k==='perceive')return {...plan,proof:r===0?'perception':null,action:{...plan.action,cost:plan.action.cost+1}};
 if(!r)return bad;
 if(infrastructureKinds.includes(k))return prepareGenesisInfrastructure(s,q,t,l,m,plan,spend,consume);
 if(genesisIdentityKinds.includes(k))return prepareGenesisIdentity(s,q,l,m,plan,spend,consume);
 if(apexKinds.includes(k))return prepareApexTransmutation(s,q,t,l,m,plan,spend,ready,consume);
 if(advancedKinds.includes(k))return prepareAdvancedTransmutation(s,q,t,l,m,plan,spend,ready,consume);
 if(k==='metamorphic')return prepareMetamorphicUse(s,a,t,l,m,plan,spend,ready);
 if(intermediateKinds.includes(k))return prepareIntermediateTransmutation(s,q,t,l,m,plan,spend,ready,consume);
 if(k==='open-genesis-batch')return prepareGenesisBatch(s,a,l,m,p,spend);
 if(k==='nourish'){const item=consume(l.nutrient,p.amount),gain=Math.min(metabolicCapacity(s,a,l,m)-m.metabolic,genesisGain(s,a,l,m,'nutrition',(4+effects.nutrition)*p.amount));return !item?{reason:'substrate'}:gain>0?{...plan,consume:item,metabolicGain:gain}:bad;}
 if(k==='generate-charge'){const gain=Math.min(genesisCapacity(s,a,l,m)-m.gcu,genesisGain(s,a,l,m,'charge',(4+effects.charge)*p.amount));return gain>0?spend(0,Math.max(1,p.amount-effects.metabolicDiscount),1,{chargeGain:gain,...(l.studyRequirements?{sustainedGainField:'chargeGain',sustainedRemaining:genesisCapacity(s,a,l,m)-m.gcu,sustainedStop:'reserve-full'}:{}),action:{...plan.action,cost:p.amount}}):bad;}
 if(k==='convert-vital'){const v=s.martial?.[a],gain=Math.min(genesisCapacity(s,a,l,m)-m.gcu,2*p.amount);return !v?.awake||v.vital<p.amount?{reason:'vital-force'}:gain>0?spend(0,0,1,{vital:p.amount,chargeGain:gain,action:{...plan.action,cost:p.amount}}):bad;}
 if(k==='regulate'){const relief=Math.min(m.strain,genesisGain(s,a,l,m,'regulation',(3+effects.regulation)*p.amount));return relief?spend(0,Math.max(1,p.amount-effects.regulatoryDiscount),0,{relief,...(l.studyRequirements?{sustainedGainField:'relief',sustainedRemaining:m.strain,sustainedStop:'strain-relieved'}:{}),action:{...plan.action,cost:p.amount}}):bad;}
 // An earned, functioning living structure supplies a concrete biological
 // subject for its creator's research. Unformed sites and remote sites do not.
 if(k==='study'){const inherited=l.groupedAptitude&&['adaptation','metamorphosis'].includes(p.subject)&&innateGenesis(s,a,l,'primordial-adaptive-bloodline','adaptation')?4+(m.evolutions?.['primordial-adaptive-bloodline']?.length??0):l.groupedAptitude&&['vital','cellular','integration','architecture','genesis'].includes(p.subject)&&innateGenesis(s,a,l,'origin-genesis-body','architecture')?3+(m.evolutions?.['origin-genesis-body']?.length??0):1;const environment=l.studyRequirements&&Object.values(s.genesisSites??{}).some(x=>x.owner===a&&x.law===m.law&&x.location===t.location&&x.growth?.cycles>0)?3:1;const j=principles.indexOf(p.subject),required=studyRequired(l,p.subject),aptitude=profiles[identity.studyProfile]?.[0]??learning,gain=Math.min(required-(m.study[p.subject]??0),innateGenesis(s,a,l,'eyes-of-the-eternal-living-codex','perception')?required:Math.max(1,aptitude+effects.comprehension+identity.learning)*p.effort*(l.studyRequirements?Math.max(1,Math.floor(Math.sqrt(aptitude))):1)*environment*inherited*(l.studyRequirements?Math.max(1,Math.floor(Math.sqrt(genesisAscension(s,l,m)))):1));return j>=0&&r>=j+1&&gain>0?spend(1,0,0,{studyGain:gain,sustainedRemaining:required-(m.study[p.subject]??0),...(environment>1?{trainingEnvironment:{kind:'living-structure',factor:environment}}:{})}):bad;}
 if(k==='open-position'){const d=l.positions[p.subject];return d&&r>=d.minimum&&!m.open.includes(p.subject)&&d.requires.every(x=>m.open.includes(x))?spend(2,0,1):bad;}
 if(k==='attune')return r===1&&gate(2)?spend(4,2,2,{proof:'attunement'}):bad;
 if(k==='cellular'){
  // Couple cellular control to a separately opened metabolic channel.
  // More charge and nutrition fund finer control and lower regulatory strain.
  if(p.coupling)return r>=3&&m.open.includes(p.coupling.node)&&m.open.includes(p.coupling.channel)?spend(7,2,1,{modifier:plan.modifier+2}):bad;
  return gate(3)?spend(5,1,2,{proof:r===2?'cellular':null}):bad;
 }
 if(k==='reconstruct-tissue'){if(!gate(4)||h.hp>=h.maxHp)return bad;const item=consume(l.substrate,p.amount);return !item?{reason:'substrate'}:spend(3*p.amount,p.amount,2*p.amount,{consume:item,heal:Math.min(h.maxHp-h.hp,Math.floor(tissueYield(s,a,l,m,(5+effects.heal+identity.heal)*p.amount)*(100+(presence?.tissuePercent??0))/100)),proof:r===3?'tissue':null});}
 if(k==='restore-genesis-core'){
  const heart=genesisGift(s,a,l,m,'regeneration'),minimum=heart>=2?8:13;
  if(!l.refinementLaw||r<minimum||!h.hp||!h.injuries.some(i=>i.id===p.subject&&i.site==='genesis-core'))return bad;
  const item=consume(l.substrate,heart>=3?2:4);if(!item)return {reason:'substrate'};
  return spend(18,4,8,{consume:item,injury:p.subject,action:{...plan.action,cost:4}});
 }
 if(k==='restore-organ'){const axis=axesForOrgan[p.organ],injury=h.injuries.find(i=>i.site===p.organ&&(p.subject===undefined||i.id===p.subject));if(!gate(5)||!injury||!(r===4?organMatrix(l,m,axis):required(m,axis,4)&&nodes(m,axis,4)&&loci(m,axis,4)))return bad;const item=consume(l.substrate,3);return !item?{reason:'substrate'}:spend(12,3,6,{consume:item,injury:injury.id,proof:r===4?'organ':null});}
 return bad;
}
export function applyTransmutation(s,q,p,success){
 if(consentKinds.includes(p.kind))return applyGenesisConsent(s,p,success);
 const a=q.actorId,m=s.transmutation[a],l=s.transmutationLaws[m.law],h=s.actors[a].living.health,before={gcu:m.gcu,metabolic:m.metabolic,strain:m.strain,hp:h.hp};
 m.gcu-=p.gcu;m.metabolic-=p.metabolic;m.strain+=p.strain;
 const backlash=!success&&p.intensiveCultivation?{strain:protectedCultivationLoss(Math.min(l.strain-m.strain,Math.ceil(l.strain/20)),p.cultivationProtection),metabolic:protectedCultivationLoss(Math.min(m.metabolic,Math.ceil(metabolicCapacity(s,a,l,m)/20)),p.cultivationProtection)}:null;
 if(backlash){m.strain+=backlash.strain;m.metabolic-=backlash.metabolic;}
 if(p.consume){const stock=s.goods.stocks[a];stock[p.consume.item]-=p.consume.amount;if(!stock[p.consume.item])delete stock[p.consume.item];}
 if(p.vital)s.martial[a].vital-=p.vital;
 if(p.metamorph)m.form.remaining--;
 if(p.graft){const spares=p.graft.site?s.genesisSites[p.graft.site].nursery.spares:m.form.spares;for(const organ of p.graft.organs)spares.splice(spares.indexOf(organ),1);}
 consumeGenesisConsent(s,p);spendSanctuaryWards(s,p);
 let fieldCare;
 if(success){if(infrastructureKinds.includes(p.kind))fieldCare=applyGenesisInfrastructure(s,a,p);if(genesisIdentityKinds.includes(p.kind))applyGenesisIdentity(s,a,m,p);if(apexKinds.includes(p.kind))applyApexTransmutation(s,a,m,p);if(advancedKinds.includes(p.kind)||p.metamorph)applyAdvancedTransmutation(s,a,m,p);if(intermediateKinds.includes(p.kind))applyIntermediateTransmutation(m,p);if(p.kind==='perceive'&&!rank(m))m.open.push('genesis-core');if(p.kind==='assess')m.assessed=true;if(p.kind==='open-position')m.open.push(p.p.subject);if(p.batch)m.open.push(...p.batch);if(p.studyGain)m.study[p.p.subject]=(m.study[p.p.subject]??0)+p.studyGain;
 m.gcu+=p.chargeGain??0;m.metabolic+=p.metabolicGain??0;m.strain-=p.relief??0;h.hp+=p.heal??0;if(p.injury)h.injuries=h.injuries.filter(i=>i.id!==p.injury);if(p.proof)m.proofs.push(p.proof);}
 return {kind:p.kind,success,...(backlash?{backlash}:{}),stage:rank(m),...(p.presence?{manifestationPresence:p.presence}:{}),...(success&&p.developedForm?{developedApplication:p.developedForm}:{}),...(success&&p.formApplication?{formApplication:p.formApplication}:{}),gcuDelta:m.gcu-before.gcu,metabolicDelta:m.metabolic-before.metabolic,strainDelta:m.strain-before.strain,hpDelta:h.hp-before.hp,...(p.consume?{consumed:{...p.consume}}:{}),...(p.vital?{vitalDelta:-p.vital}:{}),...(success&&p.injury?{restoredInjury:p.injury}:{}),...(success&&p.renewal?{metamorphicRenewal:{...p.renewal,id:m.form.signature,spares:[...m.form.spares]}}:{}),...(success&&p.dismissedForm?{dismissedForm:p.dismissedForm}:{}),...(success&&p.personalDesign?{personalForm:{id:p.personalDesign.id,name:p.personalDesign.name,...(p.personalDesign.response?{response:p.personalDesign.response}:{}),spares:[...m.form.spares],until:m.form.until}}:{}),...(success&&p.proof?{proof:p.proof}:{}),...(success&&p.share?{shared:{...p.share}}:{}),...(success&&p.harvest?{harvest:{...p.harvest}}:{}),...(success&&p.grow?{formedSite:p.grow}:{}),...(success&&p.implant?{implantedReserve:{patient:p.treatment.patient,...structuredClone(p.implant)}}:{}),...(success&&p.livingNursery?{livingNursery:{site:p.p.subject,...structuredClone(p.livingNursery)}}:{}),...(success&&p.scopeEffect?{scopeEffect:{...p.scopeEffect}}:{}),...(success&&p.claim?{lifeDominion:p.claim,displaced:p.displace??[]}:{}),...(success&&p.release?{releasedDominion:p.release}:{}),...(p.treatment?{treatment:{patient:p.treatment.patient,hpDelta:success?p.treatment.hp:0,...(success&&p.treatment.injury?{restoredInjury:p.treatment.injury}:{}),...(success&&p.treatment.injuries?{restoredInjuries:[...p.treatment.injuries]}:{}),...(p.graft?{graft:{id:p.graft.id,consumed:[...p.graft.organs],remaining:[...(p.graft.site?s.genesisSites[p.graft.site].nursery.spares:m.form.spares)],...(p.graft.site?{site:p.graft.site}:{})}}:{})}}:{}),...(success&&p.restore?{restoredEcology:{...p.restore}}:{}),...(success&&p.dispatch?{dispatched:{...p.dispatch}}:{}),...(fieldCare?{fieldCare}:{}),...(p.sanctuaryWards?.length?{sanctuaryWards:[...p.sanctuaryWards]}:{})};
}
export function transmutationView(s,a){const m=s.transmutation?.[a];if(!m){const scopes=scopeView(s,a);return {...(scopes.length?{worldScopes:scopes}:{}),...genesisInfrastructureView(s,a)};}const l=s.transmutationLaws[m.law],r=rank(m);return {worldScopes:scopeView(s,a),...genesisInfrastructureView(s,a),transmutation:{stage:{number:r,name:genesisStages[r-1]??null,next:genesisStages[r]??null,implementedThrough:l.maxStage},charge:{current:m.gcu,capacity:genesisCapacity(s,a,l,m)},metabolic:{current:m.metabolic,capacity:metabolicCapacity(s,a,l,m)},strain:{current:m.strain,maximum:l.strain},...(l.foundationMatrix&&r>=1&&r<5?{nextMatrix:r===1?{cellular:{channels:l.foundationMatrix[0]},metabolic:{channels:l.foundationMatrix[0]}}:r===2?{cellular:{channels:4,nodes:l.foundationMatrix[1]}}:r===3?{regenerative:{channels:4,nodes:l.foundationMatrix[2],loci:l.foundationMatrix[2]}}:{circulatory:{channels:4,nodes:l.foundationMatrix[3],loci:l.foundationMatrix[3]},targetOrgan:{channels:4,nodes:l.foundationMatrix[3],loci:l.foundationMatrix[3]}}}:{}),matrix:{open:m.open.length,total:602,axes:Object.fromEntries(genesisAxes.map(k=>[k,m.open.filter(x=>l.positions[x].axis===k).length]))},open:[...m.open],study:{...m.study},studyRequirements:Object.fromEntries(principles.slice(0,Math.min(r,l.maxStage-1)).map(k=>[k,studyRequired(l,k)])),proofs:[...m.proofs],...intermediateTransmutationView(s,a,l,m),...advancedTransmutationView(s,a,l,m),...apexTransmutationView(s,a,l,m),...genesisIdentityView(s,a,l,m),...genesisRefinementView(s,a,l,m),...(m.assessed?{potential:grade(s,a)}:{})}};}

// Only the actor's own existing injuries are shown. Preparing an option never
// spends resources, selects another patient, resolves an action or creates proof.
export function genesisRestorationOptions(s,a,prepare){
 const actor=s.actors[a],m=s.transmutation?.[a];if(!m||!actor?.living?.health.hp||s.lifecycles?.[a]?.death)return [];
 const out=[];
 for(const [targetId,t] of Object.entries(s.targets)){
  const p=t.transmutation;if(t.secret||t.location!==actor.location||p?.law!==m.law||!['restore-organ','reconstruct-tissue'].includes(p.kind))continue;
  const h=actor.living.health,injury=p.kind==='restore-organ'?h.injuries.find(i=>i.site===p.organ&&(p.subject===undefined||i.id===p.subject)):null;
  if(p.kind==='restore-organ'&&!injury||p.kind==='reconstruct-tissue'&&h.hp===h.maxHp)continue;
  const plan=prepare(targetId,'cultivate-transmutation'),ready=!plan.reason;
  out.push({targetId,intent:'cultivate-transmutation',kind:p.kind,ready,seconds:p.seconds,...(injury?{injuryId:injury.id,organ:injury.site}:{}),...(ready?{gcu:plan.transmutation.gcu,metabolic:plan.transmutation.metabolic,strain:plan.transmutation.strain,substrate:plan.transmutation.consume.amount}: {})});
 }
 return out.sort((x,y)=>x.targetId.localeCompare(y.targetId));
}
