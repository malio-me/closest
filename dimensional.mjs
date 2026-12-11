import {protectedCultivationLoss} from './native-trauma.mjs';
import {nativeWound,restoreNativeWound} from './native-trauma.mjs';
import {innateDimensional,validateDimensionalRefinementLaw,spatialCapacity,spatialRecovery,spatialStabilization,dimensionalAscension,refinedPassage,refinementView,validateLatticeBatch,prepareLatticeBatch} from './dimensional-refinement.mjs';
import {infrastructureKinds,validateDimensionalGates,validateGateTarget,validateGateAccess,prepareGateAction,applyGateAction,gateAnchorFree} from './dimensional-infrastructure.mjs';
import {validateDimensionalIdentityLaw,enrollDimensionalIdentity,validDimensionalIdentity,dimensionalIdentityEffects,dimensionalIdentityKinds,validateDimensionalIdentityTarget,prepareDimensionalIdentity,applyDimensionalIdentity,dimensionalIdentityView} from './dimensional-identity.mjs';
import {apexKinds,validateApexRegistry,validApexActor,validateApexTarget,prepareApex,applyApex,apexAnchorFree,apexView} from './dimensional-apex.mjs';
import {advancedKinds,validAdvancedActor,validateAdvancedTarget,prepareAdvanced,authorityApplication,applyAdvanced,advancedView,validateSanctuaryAccess} from './dimensional-advanced.mjs';
import {intermediateKinds,validateIntermediateRegistry,validIntermediateActor,validateIntermediateTarget,prepareIntermediate,applyIntermediate,intermediateView} from './dimensional-middle.mjs';
// DA-01: native Spatial Resonance, lattice anatomy and capability-derived attainment.
import {prepareTravel} from './travel-law.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b;
const id=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(k)&&!['__proto__','constructor','prototype'].includes(k);
const unique=x=>Array.isArray(x)&&new Set(x).size===x.length;
const live=(s,a)=>!!s.actors[a]?.living&&s.actors[a].living.health.hp>0&&!s.lifecycles?.[a]?.death;
export const dimensionalIntent='cultivate-dimensional';
export const attainments=Object.freeze(['Spatial Awakening','Axis Initiation','Anchor Formation','Spatial Weaving','Fold Attainment','Passage Attainment','Boundary Attainment','Pocket Dimension Attainment','Dimensional Navigation','Rift Attainment','Dimensional Sanctuary','Realmwalker Attainment','Spatial Sovereign','Dimensional Dominion','Inner World Attainment','World Boundary Attainment','Astral Worldweaver','Genesis of Space','Primordial Spatial Existence']);
export const latticeCounts=Object.freeze({nucleus:1,axis:6,facet:12,pathway:48,anchor:72,boundary:108,junction:216,chamber:9,authority:1});
const profiles={F:[1,0,400],E:[2,0,250],D:[3,1,150],C:[4,2,100],B:[6,3,60],A:[9,5,30],S:[14,8,9],SS:[20,12,1]};
// Persist native per-principle workloads in new laws only. Legacy scalar
// requirements remain valid; neither time nor enrollment grants attainment.
const studyRequired=(l,k)=>l.studyRequirements?.[k]??l.study;
export function withDimensionalProgressionDifficulty(l,mode='standard'){
 if(!['standard','high'].includes(mode))throw Error('invalid progression difficulty');
 if(mode==='standard')return l;
 return {...l,groupedAptitude:true,studyRequirements:Object.fromEntries(principles.slice(0,l.maxAttainment-1).map((k,i)=>[k,Math.round(21600*1.45**i)])),latticeRequirements:gates.slice(0,l.maxAttainment).map((gate,i)=>Object.fromEntries(Object.entries(gate).map(([group,n])=>[group,Math.min(latticeCounts[group],Math.ceil(n*(i===1&&group==='facet'?2:i<6?2:1.35)))])))};
}
function validStudyRequirements(l){
 const ks=principles.slice(0,l.maxAttainment-1),v=l.studyRequirements;
 return v===undefined||!!l.refinementLaw&&only(v,ks)&&Object.keys(v).length===ks.length&&ks.every((k,i)=>int(v[k],1,100000000)&&(i===0||v[k]>v[ks[i-1]]));
}
const grade=(s,a)=>s.actors[a]?.living?.development?.potential.find(g=>g.disciplines.includes('dimensional'))?.profile;
function draw(s){let x;do{s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;x=s.rng;}while(x>=4294967000);let n=x%1000;for(const [k,v] of Object.entries(profiles)){if(n<v[2])return k;n-=v[2];}throw Error('invalid dimensional potential');}
const proofNames=['awaken','orient','anchor','weave','fold','passage','boundary','pocket','navigation','rift','sanctuary','realmwalk','sovereign','dominion','inner-world','world-boundary','worldweaver','genesis','primordial'];
const principles=['orientation','anchoring','fabric','folding','passage','boundary','containment','navigation','rift','sanctuary','realmwalking','authority','dominion','inner-world','world-boundary','worldweaving','genesis','primordial'];
const gates=[{}, {axis:6,facet:6},{pathway:6,anchor:4},{pathway:12,junction:6},{boundary:6,junction:12},{boundary:12,chamber:1},{boundary:24,junction:24},{boundary:30,chamber:2},{pathway:36,anchor:8,junction:36},{boundary:48,junction:48,chamber:3},{boundary:60,junction:60,chamber:4},{anchor:16,junction:72,chamber:4},{boundary:72,junction:96,chamber:5},{anchor:24,boundary:84,junction:108,chamber:6},{junction:120,boundary:90,chamber:7},{junction:144,boundary:96,chamber:7},{anchor:48,junction:168,chamber:8},{junction:192,boundary:108,chamber:9},{nucleus:1,axis:6,facet:12,pathway:48,anchor:72,boundary:108,junction:216,chamber:9,authority:1}];
const levels={nucleus:0,axis:1,facet:1,pathway:2,anchor:2,junction:3,boundary:4,chamber:5,authority:18};
const sid=(g,i)=>g+'-'+i;
export function candidateDimensionalLaw(){return {name:'DA-01 early candidate',maxAttainment:6,reserve:24,reserveGain:6,strain:40,integrity:30,study:6,openCost:2,recovery:3,positions:Object.fromEntries(Object.entries(latticeCounts).flatMap(([g,n])=>Array.from({length:n},(_,i)=>{const j=i+1,dep=g==='nucleus'?[]:g==='axis'?[sid('nucleus',1)]:g==='facet'?[sid('axis',1+(i%6))]:g==='pathway'?[sid('facet',1+(i%12))]:g==='anchor'?[sid('pathway',1+(i%48))]:g==='junction'?[sid('pathway',1+(i%48))]:g==='boundary'?[sid('junction',1+(i%216))]:g==='chamber'?[sid('boundary',1+(i%108))]:[sid('chamber',9)];return [sid(g,j),{group:g,minimum:levels[g],requires:dep}];}))) };}
export function withIntermediateDimensional(l){if(l.maxAttainment!==6)throw Error('invalid intermediate dimensional builder');return {...structuredClone(l),maxAttainment:10};}
export function withAdvancedDimensional(l){if(l.maxAttainment!==10)throw Error('invalid advanced dimensional builder');return {...structuredClone(l),maxAttainment:14};}
export function withApexDimensional(l){if(l.maxAttainment!==14)throw Error('invalid apex dimensional builder');return {...structuredClone(l),maxAttainment:19};}
function validLaw(l){
 if(!only(l,['name','maxAttainment','reserve','reserveGain','strain','integrity','study','openCost','recovery','positions','identity','infrastructure','refinementLaw','studyRequirements','latticeRequirements','groupedAptitude'])||l.groupedAptitude!==undefined&&(l.groupedAptitude!==true||!l.identity)||typeof l.name!=='string'||!l.name.trim()||![6,10,14,19].includes(l.maxAttainment)||!['reserve','reserveGain','strain','integrity','study','openCost','recovery'].every(k=>int(l[k],1,1000))||!rec(l.positions))throw Error('invalid dimensional law');
 if(own(l,'infrastructure')&&(l.infrastructure!==true||l.maxAttainment!==19))throw Error('invalid dimensional infrastructure law');
 if(!validStudyRequirements(l))throw Error('invalid native principle workload');
 if(own(l,'latticeRequirements')&&(!Array.isArray(l.latticeRequirements)||l.latticeRequirements.length!==l.maxAttainment||!l.latticeRequirements.every((v,i)=>only(v,Object.keys(gates[i]))&&Object.entries(gates[i]).every(([group,n])=>int(v[group],n,latticeCounts[group])))))throw Error('invalid dimensional lattice requirements');
 validateDimensionalRefinementLaw(l);validateDimensionalIdentityLaw(l);
 const expected=candidateDimensionalLaw().positions;
 if(Object.keys(l.positions).length!==473)throw Error('invalid dimensional lattice count');
 for(const [k,d] of Object.entries(expected)){const v=l.positions[k];if(!only(v,['group','minimum','requires'])||v.group!==d.group||v.minimum!==d.minimum||!unique(v.requires)||v.requires.length!==d.requires.length||!d.requires.every(x=>v.requires.includes(x)))throw Error('invalid dimensional lattice topology');}
}
const rank=m=>m.proofs.length;
const count=(l,m,g)=>m.open.filter(k=>l.positions[k].group===g).length;
const anchorCapacity=(l,m)=>Math.floor(count(l,m,'anchor')/2);
const latticeRequirement=(l,next)=>(l.latticeRequirements??gates)[next-1]??{};
const ready=(l,m,next)=>Object.entries(latticeRequirement(l,next)).every(([g,n])=>count(l,m,g)>=n)&&(next===1||m.study[principles[next-2]]===studyRequired(l,principles[next-2]));
const anchorDef=(s,k,law)=>own(s.dimensionalAnchors,k)&&s.dimensionalAnchors[k].law===law?s.dimensionalAnchors[k]:null;
const knownAnchor=(s,a,k,m)=>{const d=anchorDef(s,k,m.law);return d&&s.actors[a].knowledge.includes(d.fact)?d:null;};
const localAnchor=(s,a,m,k,loc)=>m.anchors.includes(k)&&knownAnchor(s,a,k,m)?.location===loc;
// A personally shaped marker occupies a previously witnessed position.
// Exchange relocates the real actor through the shared reposition owner;
// the marker takes the vacated position, rather than making a second actor.
const spatialPoint=p=>only(p,['x','y'])&&int(p.x,-1000000,1000000)&&int(p.y,-1000000,1000000);
const sameSpatialPoint=(a,b)=>a?.x===b?.x&&a?.y===b?.y;
const markLabel=(x,n)=>typeof x==='string'&&x.trim().length>0&&x.length<=n;
const markDesign=x=>only(x,['id','owner','name','appearance'])&&id(x.id)&&id(x.owner)&&markLabel(x.name,80)&&markLabel(x.appearance,240);
const markGift=(s,a,l,m)=>innateDimensional(s,a,l,'eternal-anchor-heart','anchoring');
const markDuration=(s,a,l,m)=>markGift(s,a,l,m)?360:180;
const markCapacity=(s,a,l,m)=>markGift(s,a,l,m)?6:3;
const markRange=(s,a,l,m)=>rank(m)*(markGift(s,a,l,m)?20:10);
const markReady=(s,a,l,m)=>s.embodiedAscension===true&&!!l.refinementLaw&&rank(m)>=(markGift(s,a,l,m)?6:7);
const markApplication=x=>only(x,['id','name','mode'])&&id(x.id)&&markLabel(x.name,80)&&['distance','stability'].includes(x.mode);
const markSlots=['spatialMark','parallelSpatialMark'];
const parallelMarks=(s,a,l,m)=>markGift(s,a,l,m)&&rank(m)>=7;
export const markAt=(m,key)=>markSlots.map(slot=>m?.[slot]).find(v=>v?.id===key);
const reservedMark=(s,v)=>!!v?.remaining&&v.until>s.time;
// The marker is fixed in space. A temporarily absent owner loses active
// reinforcement, but the remaining spatial reference can still be contested.
function liveSpatialMark(s,a,seconds=0,key){
 const m=s.dimensional?.[a],l=m&&s.dimensionalLaws[m.law],v=markAt(m,key);
 return l&&markReady(s,a,l,m)&&live(s,a)&&reservedMark(s,v)&&v.until-s.time>=seconds&&localAnchor(s,a,m,v.anchor,v.location)&&operational(m,l,0)?v:null;
}
export function spatialManifestationPresence(s,a,seconds=0){
 const m=s.dimensional?.[a];
 // Parallel anchors are separate positions and reserves. Shared native
 // reinforcement uses a single intact profile, never summed bonuses.
 const profiles=markSlots.flatMap(slot=>{
  const v=m?.[slot]&&liveSpatialMark(s,a,seconds,m[slot].id);
  if(!v||v.location!==s.actors[a].location)return [];
  const record=m.personalMarks[v.id],mature=record.exchanges>0,methods=Object.values(record.applications??{}),distance=methods.some(x=>x.mode==='distance'&&x.uses>0),stability=methods.some(x=>x.mode==='stability'&&x.uses>0);
  return [{foundation:v.id,control:stability?5:mature?3:1,strainRelief:stability?3:mature?2:1,outputPercent:mature?12:6,motionPercent:distance?100:mature?40:20,until:v.until}];
 });
 return profiles.sort((a,b)=>b.control-a.control||b.motionPercent-a.motionPercent||b.until-a.until)[0]??null;
}
function validPersonalMarks(s,a,l,m){
 if(!own(m,'personalMarks'))return !markSlots.some(slot=>own(m,slot));
 if(!markReady(s,a,l,m)||!rec(m.personalMarks)||!Object.keys(m.personalMarks).length)return false;
 for(const [k,v] of Object.entries(m.personalMarks))if(!id(k)||!only(v,['name','appearance','exchanges','applications'])||!markLabel(v.name,80)||!markLabel(v.appearance,240)||!int(v.exchanges,0,Number.MAX_SAFE_INTEGER)||own(v,'applications')&&(!rec(v.applications)||v.exchanges<1||!Object.keys(v.applications).length||!Object.entries(v.applications).every(([key,x])=>markApplication({id:key,name:x.name,mode:x.mode})&&only(x,['name','mode','uses'])&&int(x.uses,0,v.exchanges))))return false;
 if(own(m,'parallelSpatialMark')&&(!parallelMarks(s,a,l,m)||!m.spatialMark||m.spatialMark.id===m.parallelSpatialMark?.id))return false;
 return markSlots.every(slot=>{const v=m[slot];return !own(m,slot)||only(v,['id','anchor','location','point','until','remaining'])&&own(m.personalMarks,v.id)&&anchorDef(s,v.anchor,m.law)?.location===v.location&&spatialPoint(v.point)&&int(v.until,1,Number.MAX_SAFE_INTEGER)&&v.until-s.time<=360&&int(v.remaining,0,6);});
}
export function spatialMarkDestination(s,a,key,seconds=4,application){
 const actor=s.actors[a],m=s.dimensional?.[a],l=m&&s.dimensionalLaws[m.law],v=markAt(m,key),pos=actor?.combatCoordinates;
 const method=application&&m?.personalMarks?.[key]?.applications?.[application];if(application&&!method)return null;
 if(!l||!markReady(s,a,l,m)||!live(s,a)||v?.id!==key||v.location!==actor.location||!v.remaining||v.until<=s.time||seconds>v.until-s.time||!localAnchor(s,a,m,v.anchor,v.location)||pos?.location!==v.location||sameSpatialPoint(pos,v.point)||Math.hypot(pos.x-v.point.x,pos.y-v.point.y)>markRange(s,a,l,m)*(method?.mode==='distance'?2:1)||Object.entries(s.actors).some(([b,x])=>b!==a&&live(s,b)&&x.location===v.location&&sameSpatialPoint(x.combatCoordinates,v.point)))return null;
 return {id:key,anchor:v.anchor,from:{x:pos.x,y:pos.y},to:{...v.point},...(method?{application,mode:method.mode,name:method.name}:{})};
}
const applications={orient:{minimum:1,proof:2,load:1,cost:3,seconds:2},weave:{minimum:3,proof:4,load:2,cost:5,seconds:3},fold:{minimum:4,proof:5,load:3,cost:7,seconds:4}};
const actions=()=>['awaken','assess','open-position','open-lattice-batch','study','attune-anchor','release-anchor','recover','stabilize','restore-lattice','traverse','manifest-spatial-mark','develop-spatial-mark','disrupt-spatial-mark','dismiss-spatial-mark',...intermediateKinds,...advancedKinds,...apexKinds,...dimensionalIdentityKinds,...infrastructureKinds];
const base=['law','kind','seconds','dc'];
export function validateDimensionalTarget(s,t){
 validateSanctuaryAccess(s,t);validateGateAccess(s,t);
 if(own(t,'dimensional')){const p=t.dimensional,l=s.dimensionalLaws?.[p?.law];if(!l||!only(t,['location','progress','dimensional','secret','opportunity','cultivationAid'])||!actions().includes(p.kind)||!int(p.seconds,1,3600)||!int(p.dc,1,1000))throw Error('invalid dimensional target');
  if(infrastructureKinds.includes(p.kind)){validateGateTarget(s,l,t);return;}
  if(dimensionalIdentityKinds.includes(p.kind)){validateDimensionalIdentityTarget(s,l,t);return;}
  if(apexKinds.includes(p.kind)){validateApexTarget(s,l,t);return;}
  if(advancedKinds.includes(p.kind)){validateAdvancedTarget(s,l,t);return;}
  if(intermediateKinds.includes(p.kind)){validateIntermediateTarget(s,l,t);return;}
  const fields=ks=>only(p,[...base,...ks]);let ok=false;
  if(['awaken','assess'].includes(p.kind))ok=fields([]);
  else if(p.kind==='open-lattice-batch')ok=validateLatticeBatch(l,p);
  else if(p.kind==='open-position')ok=fields(['subject'])&&own(l.positions,p.subject)&&p.subject!=='nucleus-1';
  else if(p.kind==='study')ok=fields(['subject','effort'])&&principles.indexOf(p.subject)>=0&&principles.indexOf(p.subject)<l.maxAttainment-1&&int(p.effort,1,10)&&p.seconds>=p.effort;
  else if(p.kind==='dismiss-spatial-mark')ok=!!l.refinementLaw&&fields(['subject','mark'])&&p.seconds>=4&&id(p.mark)&&anchorDef(s,p.subject,p.law)?.location===t.location;
  else if(p.kind==='develop-spatial-mark')ok=!!l.refinementLaw&&fields(['subject','expression'])&&id(p.subject)&&markApplication(p.expression)&&p.seconds>=4;
  else if(p.kind==='disrupt-spatial-mark')ok=!!l.refinementLaw&&fields(['subject','other','mark','point','fact'])&&p.seconds>=4&&id(p.mark)&&spatialPoint(p.point)&&anchorDef(s,p.subject,p.law)?.location===t.location&&s.dimensional?.[p.other]?.law===p.law&&s.world?.entities?.[s.world.facts?.[p.fact]?.entityId]?.links?.some(x=>x.kind==='actor'&&x.id===p.other);
  else if(p.kind==='manifest-spatial-mark')ok=!!l.refinementLaw&&fields(['subject','expression'])&&p.seconds>=4&&markDesign(p.expression)&&s.dimensional?.[p.expression.owner]?.law===p.law&&anchorDef(s,p.subject,p.law)?.location===t.location;
  else if(p.kind==='restore-lattice')ok=!!l.refinementLaw&&fields(['subject'])&&id(p.subject)&&p.seconds>=8;
  else if(['recover','stabilize'].includes(p.kind))ok=fields(['effort'])&&int(p.effort,1,10)&&p.seconds>=p.effort;
  else if(['attune-anchor','release-anchor'].includes(p.kind))ok=fields(['subject'])&&anchorDef(s,p.subject,p.law)?.location===t.location&&p.seconds>=2;
  else if(p.kind==='traverse'){const x=anchorDef(s,p.subject,p.law),y=anchorDef(s,p.other,p.law),r=s.targets[p.route];ok=fields(['subject','other','route'])&&!!x&&!!y&&x.location===t.location&&x.location!==y.location&&!!r&&only(r,['location','progress','travel','secret'])&&r.location===x.location&&r.travel?.to===y.location&&p.seconds>=4;}
  if(!ok)throw Error('invalid dimensional action');
 }
 if(own(t,'dimensionalUse')){const u=t.dimensionalUse,l=s.dimensionalLaws?.[u?.law],d=own(applications,u?.application)?applications[u.application]:null;
  if(!l||!d||!only(t,['location','progress','context','dimensionalUse','secret','combat','physical'])||own(t,'physical')&&(!only(t,['location','progress','context','dimensionalUse','physical'])||own(u,'authority')||!['weave','fold'].includes(u.application))||!t.context||t.context.seconds<d.seconds||!only(u,['law','application','anchor','authority','routing','personal','returnMark','markApplication'])||own(u,'markApplication')&&(!own(u,'returnMark')||!id(u.markApplication))||own(u,'returnMark')&&(!l.refinementLaw||!id(u.returnMark)||u.application!=='fold'||!only(u,['law','application','anchor','returnMark','markApplication'])||t.combat?.kind!=='reposition'||own(t.combat,'reinforcement')||!spatialPoint(t.combat.from)||!spatialPoint(t.combat.to)||t.context.cost!==1)||own(u,'personal')&&(!u.routing||u.personal!==t.context?.actorId||!s.dimensional?.[u.personal])||own(u,'authority')&&(u.authority!==true||l.maxAttainment<14)||(u.application==='orient'?own(u,'anchor'):anchorDef(s,u.anchor,u.law)?.location!==t.location))throw Error('invalid dimensional use');
  if(own(u,'routing')&&(!only(t,['location','progress','context','dimensionalUse','physical',...(u.personal&&u.application!=='orient'?['combat']:[])])||t.combat&&!['guard','strike'].includes(t.combat.kind)||own(u,'authority')||!(u.personal?['orient','weave','fold']:['weave','fold']).includes(u.application)||!unique(u.routing)||(u.personal?u.routing.length<2||u.routing.length>personalRoutingLimit(s,u.personal,l,s.dimensional[u.personal]):u.routing.length!==2)||u.routing.some(k=>!(u.application==='orient'?/^axis-[1-6]$/:/^junction-[0-9]+$/).test(k)||!own(l.positions,k))))throw Error('invalid personal spatial routing');
 }
}
export function validateDimensional(s){
 for(const k of ['dimensionalLaws','dimensionalAnchors','dimensional'])if(own(s,k)&&!rec(s[k]))throw Error('invalid dimensional registry');
 for(const [k,l] of Object.entries(s.dimensionalLaws??{})){if(!id(k))throw Error('invalid dimensional law identity');validLaw(l);}
 for(const [k,d] of Object.entries(s.dimensionalAnchors??{})){const f=s.world?.facts[d?.fact];if(!id(k)||!own(s.world?.entities,k)||!only(d,['law','location','fact','emergence'])||!own(s.dimensionalLaws,d.law)||!id(d.location)||!f||f.entityId!==k||f.kind!=='fact')throw Error('invalid dimensional anchor');}
 validateIntermediateRegistry(s);validateApexRegistry(s);validateDimensionalGates(s);
 for(const [a,m] of Object.entries(s.dimensional??{})){const l=s.dimensionalLaws?.[m?.law];
  if(!s.actors[a]?.living||!l||!own(profiles,grade(s,a))||!only(m,['law','proofs','open','study','anchors','sru','strain','integrity','assessed','boundary','pocket','riftHistory','sanctuary','authority','authorityUsed','inner','architecture','pocketForm','pocketAperture','personalMarks','spatialMark','parallelSpatialMark'])||!unique(m.proofs)||m.proofs.length>l.maxAttainment||!m.proofs.every((p,i)=>p===proofNames[i])||!unique(m.open)||!m.open.every(k=>own(l.positions,k)&&l.positions[k].minimum<=rank(m)&&l.positions[k].requires.every(x=>m.open.includes(x)))||m.open.includes('nucleus-1')!==(rank(m)>0)||!only(m.study,principles)||Object.entries(m.study).some(([k,v])=>!int(v,1,studyRequired(l,k))||principles.indexOf(k)+1>rank(m))||!unique(m.anchors)||m.anchors.length>anchorCapacity(l,m)||!m.anchors.every(k=>!!anchorDef(s,k,m.law))||!int(m.sru,0,spatialCapacity(s,a,l,m))||!int(m.strain,0,l.strain)||!int(m.integrity,0,l.integrity)||typeof m.assessed!=='boolean'||m.proofs.some((_,i)=>!ready(l,m,i+1))||!validIntermediateActor(s,a,l,m)||!validAdvancedActor(s,a,l,m)||!validApexActor(s,a,l,m)||!validDimensionalIdentity(s,a,l,m)||!validPersonalMarks(s,a,l,m))throw Error('invalid dimensional actor');
 }
 for(const t of Object.values(s.targets))validateDimensionalTarget(s,t);
}
// Derive the conventional lattice from native gates and retain personally
// known anchors. Advanced owned constructs can be specified explicitly.
export function historicalDimensional(s,a,choice){
 const m=s.dimensional[a],l=s.dimensionalLaws[m.law],n=choice.attainment;
 if(!only(choice,['attainment','anchors','sru','strain','integrity','architecture','pocket','riftHistory','sanctuary','authority','inner'])||!int(n,1,l.maxAttainment)||!unique(choice.anchors??[]))throw Error('invalid historical Dimensional attainment');
 const {attainment,...rest}=choice,open=[],seen=new Set(),add=k=>{if(seen.has(k))return;const p=l.positions[k];if(!p||p.minimum>n)throw Error('invalid historical spatial position');for(const x of p.requires)add(x);seen.add(k);open.push(k);};
 add('nucleus-1');
 for(const gate of (l.latticeRequirements??gates).slice(0,n))for(const [g,count] of Object.entries(gate))for(let i=1;i<=count;i++)add(sid(g,i));
 const anchors=choice.anchors??[];
 for(const k of anchors){const anchor=anchorDef(s,k,m.law);if(!anchor||!s.actors[a].knowledge.includes(anchor.fact))throw Error('unknown historical spatial anchor');}
 for(let i=1;i<=2*anchors.length;i++)add(sid('anchor',i));
 return {...rest,anchors,proofs:proofNames.slice(0,n),open,study:Object.fromEntries(principles.slice(0,n-1).map(k=>[k,studyRequired(l,k)]))};
}
export function registerDimensional(s,inputs){
 for(const k of ['dimensionalLaws','dimensionalAnchors','dimensionalPockets','dimensionalRifts','dimensionalWorldSeeds','dimensionalGates'])if(own(inputs,k)){const dest=s[k]??={};for(const [key,v] of Object.entries(inputs[k])){if(!id(key)||own(dest,key))throw Error('duplicate dimensional identity');if(k==='dimensionalGates'&&own(v,'supply'))throw Error('gate supply must be earned');if(k==='dimensionalRifts'&&own(v,'severedAt'))throw Error('rift severance must be earned');dest[key]=structuredClone(v);}}
 if(own(inputs,'dimensionalEnroll')){const dest=s.dimensional??={};for(const [a,p] of Object.entries(inputs.dimensionalEnroll)){
  const actor=s.actors[a],l=s.dimensionalLaws?.[p?.law];if(!actor?.living||!l||own(dest,a)||!only(p,['law','talent','focus']))throw Error('invalid dimensional enrollment');
  const old=grade(s,a);if(old!==undefined){if(own(p,'talent')||!own(profiles,old))throw Error('existing dimensional potential');}
  else {const t=p.talent;if(!only(t,['group','disciplines','profile'])||!id(t.group)||!unique(t.disciplines)||!t.disciplines.includes('dimensional')||!t.disciplines.every(id)||own(t,'profile')&&!own(profiles,t.profile))throw Error('invalid dimensional potential');const d=actor.living.development??={ancestry:{lineages:[]},constitutions:[],potential:[]};if(d.potential.some(g=>g.group===t.group||g.disciplines.some(k=>t.disciplines.includes(k))))throw Error('overlapping dimensional potential');d.potential.push({...t,profile:t.profile??draw(s)});}
  enrollDimensionalIdentity(s,a,l,p);
  dest[a]={law:p.law,proofs:[],open:[],study:{},anchors:[],sru:0,strain:0,integrity:l.integrity,assessed:false};
 }}
}
const bad={reason:'dimensional-capability'};
const operational=(m,l,load)=>m.integrity>0&&m.strain+load<=l.strain;
const loadCapacity=(l,m)=>rank(m)+Math.floor(count(l,m,'pathway')/6);
// Native lattice redundancy is attainable conventionally at Boundary
// Attainment, or earlier through an actual congenital Infinite Lattice.
const personalRoutingLimit=(s,a,l,m)=>rank(m)>=7||innateDimensional(s,a,l,'infinite-lattice-body','lattice')?3:2;
export function prepareDimensional(s,q,t){
 const a=q.actorId,m=s.dimensional?.[a],p=t.dimensional??t.dimensionalUse,l=m&&s.dimensionalLaws[m.law];
 if(!p)return null;if(!l||m.law!==p.law||!live(s,a)||s.actors[a].location!==t.location)return bad;
 const [learning,modifier]=profiles[grade(s,a)],r=rank(m),use=!!t.dimensionalUse;
 const action=use?{cost:t.context.cost,seconds:t.context.seconds,dc:t.context.dc}:{cost:0,seconds:p.seconds,dc:p.dc};
 const k0=use?p.application:p.kind,effects=dimensionalIdentityEffects(s,a,l,m,k0,p);
 const presence=use&&!p.returnMark&&!p.authority&&p.application!=='orient'?spatialManifestationPresence(s,a,action.seconds):null;
 const plan={p,kind:k0,sru:0,strain:0,gain:0,modifier:modifier+effects.modifier+(presence?.control??0),action,...(presence?{presence}:{})};
 const spend=(sru,strain,extra={})=>{const nativeCost=Math.max(sru?1:0,sru-effects.sru),cost=refinedPassage(s,a,l,m,k0,nativeCost,extra.proof),stress=Math.max(0,strain-effects.strain-(presence?.strainRelief??0));return m.sru<cost?{reason:'spatial-resonance'}:!operational(m,l,stress)?{reason:'dimensional-strain'}:{...plan,...extra,sru:cost,strain:stress,...(extra.wear?{wear:Math.max(0,extra.wear-effects.wear)}:{})};};
 if(use){const d=applications[p.application];if(!d||r<d.minimum||r===d.minimum&&!ready(l,m,d.proof)||d.load>loadCapacity(l,m)||p.application!=='orient'&&!localAnchor(s,a,m,p.anchor,t.location))return bad;
  if(own(p,'returnMark')){const exchange=spatialMarkDestination(s,a,p.returnMark,action.seconds,p.markApplication),record=m.personalMarks?.[p.returnMark];if(!exchange||p.anchor!==exchange.anchor||!t.combat||!sameSpatialPoint(t.combat.from,exchange.from)||!sameSpatialPoint(t.combat.to,exchange.to)||record.exchanges===Number.MAX_SAFE_INTEGER)return bad;return spend(12+Math.ceil(Math.hypot(exchange.to.x-exchange.from.x,exchange.to.y-exchange.from.y)/20)+(exchange.mode==='distance'?6:exchange.mode==='stability'?3:0),exchange.mode==='stability'?1:exchange.mode==='distance'?6:4,{spatialExchange:exchange,wear:exchange.mode==='stability'?0:1});}
  if(p.routing){
   // A mastered application distributes stress through opened positions.
   // A third personal route buffers fold collapse without granting proof.
   if(p.personal&&(p.personal!==a||p.routing.length>personalRoutingLimit(s,a,l,m))||r<=d.minimum||p.routing.some(k=>!m.open.includes(k))||loadCapacity(l,m)<d.load+1)return bad;
   const redundant=p.routing.length===3;
   return spend(d.cost+(redundant?4:2),Math.max(0,d.load-(redundant?2:1)),{modifier:plan.modifier+2,wear:p.application==='fold'&&!redundant?1:0});
  }
  return authorityApplication(s,a,t,l,m,spend(d.cost,d.load,{proof:r===d.minimum?proofNames[d.proof-1]:null,wear:p.application==='fold'?1:0}));}
 const k=p.kind;
 if(k==='dismiss-spatial-mark'){
  const v=liveSpatialMark(s,a,p.seconds,p.mark);
  if(!v||v.id!==p.mark||v.anchor!==p.subject||v.location!==t.location)return bad;
  return spend(2,0,{dismissedMark:{id:v.id,anchor:v.anchor,point:{...v.point},released:v.remaining},action:{...action,dc:0}});
 }
 if(k==='develop-spatial-mark'){const x=p.expression,prior=m.personalMarks?.[p.subject];if(!markReady(s,a,l,m)||!prior?.exchanges||own(prior.applications,x.id))return bad;return spend(10,2,{developedMark:{foundation:p.subject,...x}});}
 // Interference requires an actually observed hostile marker, its current
 // position and the practitioner's own attuned spatial reference. Each
 // successful funded contact unravels one finite remaining exchange.
 if(k==='disrupt-spatial-mark'){
  const other=s.dimensional?.[p.other],v=markAt(other,p.mark),pos=s.actors[a].combatCoordinates;
  if(s.embodiedAscension!==true||!l.refinementLaw||r<7||p.other===a||!s.actors[a].knowledge.includes(p.fact)||!localAnchor(s,a,m,p.subject,t.location)||!liveSpatialMark(s,p.other,p.seconds,p.mark)||v.id!==p.mark||v.anchor!==p.subject||v.location!==t.location||!sameSpatialPoint(v.point,p.point)||pos?.location!==t.location||!sameSpatialPoint(pos,p.point))return bad;
  return spend(12,4,{modifier:plan.modifier+Math.max(-20,Math.min(20,r-rank(other))),markDisruption:{owner:p.other,id:p.mark,point:{...p.point}},wear:1});
 }
 if(k==='manifest-spatial-mark'){const x=p.expression,prior=m.personalMarks?.[x?.id],pos=s.actors[a].combatCoordinates,duration=markDuration(s,a,l,m),slots=parallelMarks(s,a,l,m)?markSlots:[markSlots[0]],slot=slots.find(k=>m[k]?.id===x?.id)??slots.find(k=>!reservedMark(s,m[k]));if(!markReady(s,a,l,m)||!markDesign(x)||x.owner!==a||prior&&(prior.name!==x.name||prior.appearance!==x.appearance)||!slot||reservedMark(s,m[slot])||!localAnchor(s,a,m,p.subject,t.location)||pos?.location!==t.location||!spatialPoint({x:pos.x,y:pos.y})||s.time>Number.MAX_SAFE_INTEGER-p.seconds-duration)return bad;return spend(18,5,{markDesign:x,spatialMarkSlot:slot,spatialMark:{id:x.id,anchor:p.subject,location:t.location,point:{x:pos.x,y:pos.y},until:s.time+p.seconds+duration,remaining:markCapacity(s,a,l,m)},wear:2});}
 if(infrastructureKinds.includes(k))return prepareGateAction(s,q,t,l,m,plan,spend);
 if(dimensionalIdentityKinds.includes(k))return prepareDimensionalIdentity(s,q,l,m,plan,spend);
 if(apexKinds.includes(k))return prepareApex(s,q,t,l,m,plan,spend,ready,loadCapacity);
 if(advancedKinds.includes(k))return prepareAdvanced(s,q,t,l,m,plan,spend,ready,loadCapacity);
 if(intermediateKinds.includes(k))return prepareIntermediate(s,q,t,l,m,plan,spend,ready,loadCapacity);
 if(k==='assess')return !m.assessed?{...plan,action:{...action,cost:1}}:bad;
 if(k==='awaken')return !r?{...plan,proof:'awaken',action:{...action,cost:2}}:bad;
 if(!r)return bad;
 if(k==='recover'){const gain=Math.min(spatialCapacity(s,a,l,m)-m.sru,spatialRecovery(s,a,l,m,p.effort*(l.recovery+effects.recovery)));return gain>0&&m.integrity>0&&m.strain<l.strain?{...plan,gain,...(l.studyRequirements?{sustainedRemaining:spatialCapacity(s,a,l,m)-m.sru,sustainedStop:'reserve-full'}:{}),action:{...action,cost:p.effort}}:bad;}
 if(k==='stabilize'){const restored=spatialStabilization(s,a,l,m,p.effort*(2+effects.recovery),p.effort*(1+effects.recovery)),relief=Math.min(m.strain,restored.relief),repair=Math.min(l.integrity-m.integrity,restored.repair);return relief||repair?{...plan,relief,repair,action:{...action,cost:2*p.effort}}:bad;}
 if(k==='restore-lattice'){if(!l.refinementLaw||r<10||m.integrity<Math.ceil(l.integrity/2)||!nativeWound(s,a,'dimensional',p.subject))return bad;return spend(12,4,{action:{...action,cost:4}});}
 if(k==='release-anchor')return localAnchor(s,a,m,p.subject,t.location)&&m.boundary?.anchor!==p.subject&&m.sanctuary?.anchor!==p.subject&&m.sanctuary?.other!==p.subject&&m.authority?.anchor!==p.subject&&apexAnchorFree(s,m,p.subject)&&gateAnchorFree(s,a,p.subject)?{...plan,action:{...action,dc:0}}:bad;
 // A real, known spatial anchor provides a stable reference frame. A
 // personally attuned anchor improves that frame further, not cumulatively.
 if(k==='study'){const inherited=l.groupedAptitude&&['orientation','fabric','containment','world-boundary'].includes(p.subject)&&innateDimensional(s,a,l,'infinite-lattice-body','lattice')?3+(m.architecture?.['infinite-lattice-body']?.length??0):1;const anchors=l.studyRequirements?Object.keys(s.dimensionalAnchors??{}).filter(id=>knownAnchor(s,a,id,m)?.location===t.location):[],environment=anchors.some(id=>m.anchors.includes(id))?4:anchors.length?2:1;const i=principles.indexOf(p.subject),required=studyRequired(l,p.subject),aptitude=profiles[effects.studyProfile]?.[0]??learning,gain=Math.min(required-(m.study[p.subject]??0),innateDimensional(s,a,l,'heavens-spatial-eye','perception')?required:p.effort*Math.max(1,aptitude+effects.learning)*(l.studyRequirements?Math.max(1,Math.ceil(aptitude/2)):1)*environment*inherited*(l.studyRequirements?Math.max(1,Math.floor(Math.sqrt(dimensionalAscension(s,l,m)))):1));return i>=0&&r>=i+1&&gain>0?spend(1,0,{gain,sustainedRemaining:required-(m.study[p.subject]??0),...(environment>1?{trainingEnvironment:{kind:'spatial-anchor',factor:environment}}:{})}):bad;}
 if(k==='open-lattice-batch')return prepareLatticeBatch(s,a,l,m,p,spend);
 if(k==='open-position'){const d=l.positions[p.subject];return d&&r>=d.minimum&&!m.open.includes(p.subject)&&d.requires.every(x=>m.open.includes(x))?spend(l.openCost,1):bad;}
 if(k==='attune-anchor'){if(r<2||r===2&&!ready(l,m,3)||m.anchors.length>=anchorCapacity(l,m)||m.anchors.includes(p.subject)||knownAnchor(s,a,p.subject,m)?.location!==t.location)return bad;
  return spend(4,2,{proof:r===2?'anchor':null});}
 if(k==='traverse'){
  if(r<5||r===5&&!ready(l,m,6)||loadCapacity(l,m)<4||!localAnchor(s,a,m,p.subject,t.location)||!m.anchors.includes(p.other)||!knownAnchor(s,a,p.other,m))return bad;
  const route=s.targets[p.route],d=knownAnchor(s,a,p.other,m);if(!route||route.location!==t.location||route.travel?.to!==d.location)return bad;const leg=prepareTravel(s.actors[a],route);if(leg.reason)return leg;
  return spend(10,4,{proof:r===5?'passage':null,wear:2,travel:{to:leg.to},action:{...action,cost:leg.action.cost}});
 }
 return bad;
}
export function applyDimensional(s,q,p,success){
 const a=q.actorId,m=s.dimensional[a],l=s.dimensionalLaws[m.law],k=p.kind,before=m.sru,old=m.strain,integrity=m.integrity;let disruptedMark,dismissedMark;
 m.sru-=p.sru;m.strain+=p.strain;
 // A prepared opening or transfer spends its finite contact even on failure.
 if(p.consumePocketBoundary)m.inner.boundary.remaining--;
 if(p.pocketAccess)m.pocketAperture.remaining--;
 if(apexKinds.includes(k))applyApex(s,a,m,p,success);
 if(success){
  if(p.dismissedMark){const v=markAt(m,p.dismissedMark.id);if(v?.id===p.dismissedMark.id&&v.remaining>0){v.remaining=0;dismissedMark={...p.dismissedMark,remaining:0};}}
  if(p.markDisruption){const x=p.markDisruption,v=markAt(s.dimensional[x.owner],x.id);if(v?.id===x.id&&v.remaining>0&&v.until>=s.time&&sameSpatialPoint(v.point,x.point)){v.remaining--;disruptedMark={...x,remaining:v.remaining};}}
  if(p.spatialMark){const x=p.markDesign,records=m.personalMarks??={};records[x.id]??={name:x.name,appearance:x.appearance,exchanges:0};m[p.spatialMarkSlot]=structuredClone(p.spatialMark);}
  if(p.developedMark){const x=p.developedMark;(m.personalMarks[x.foundation].applications??={})[x.id]={name:x.name,mode:x.mode,uses:0};}
  if(p.spatialExchange){const x=p.spatialExchange,v=markAt(m,x.id);v.point={...x.from};v.remaining--;m.personalMarks[x.id].exchanges++;if(x.application)m.personalMarks[x.id].applications[x.application].uses++;}
  if(k==='awaken'){m.open.push('nucleus-1');m.proofs.push('awaken');m.sru=innateDimensional(s,a,l,'origin-resonance-vessel','resonance')?Math.floor(spatialCapacity(s,a,l,m)/3):spatialCapacity(s,a,l,m);}
  else {if(infrastructureKinds.includes(k))applyGateAction(s,p);else if(dimensionalIdentityKinds.includes(k))applyDimensionalIdentity(s,a,m,p);else if(advancedKinds.includes(k))applyAdvanced(s,m,p);else if(intermediateKinds.includes(k))applyIntermediate(s,m,p);else if(k==='assess')m.assessed=true;else if(k==='study')m.study[p.p.subject]=(m.study[p.p.subject]??0)+p.gain;else if(k==='open-position')m.open.push(p.p.subject);else if(k==='open-lattice-batch')m.open.push(...p.batch);else if(k==='attune-anchor')m.anchors.push(p.p.subject);else if(k==='release-anchor'){m.anchors=m.anchors.filter(x=>x!==p.p.subject);for(const slot of markSlots)if(m[slot]?.anchor===p.p.subject)m[slot].remaining=0;}else if(k==='recover')m.sru+=p.gain;else if(k==='stabilize'){m.strain-=p.relief;m.integrity+=p.repair;}else if(k==='restore-lattice')restoreNativeWound(s,a,'dimensional',p.p.subject);if(k==='cross-rift'&&l.maxAttainment>=14){const h=m.riftHistory??=[];if(!h.includes(p.rift))h.push(p.rift);}if(p.authorityUsed){m.authorityUsed=p.authorityUsed;m.authority.used=true;}if(p.proof)m.proofs.push(p.proof);}
 }else if(p.wear)m.integrity=Math.max(0,m.integrity-p.wear);
 const backlash=!success&&p.intensiveCultivation?{strain:protectedCultivationLoss(Math.min(l.strain-m.strain,Math.ceil(l.strain/20)),p.cultivationProtection),integrity:protectedCultivationLoss(Math.min(m.integrity,Math.ceil(l.integrity/20)),p.cultivationProtection)}:null;
 if(backlash){m.strain+=backlash.strain;m.integrity-=backlash.integrity;}
 return {kind:k,success,...(backlash?{backlash}:{}),...(success&&k==='restore-lattice'?{restoredInjury:p.p.subject}:{}),attainment:rank(m),...(disruptedMark?{disruptedMark}:{}),...(dismissedMark?{dismissedMark}:{}),...(p.presence?{manifestationPresence:p.presence}:{}),...(success&&p.developedMark?{developedApplication:p.developedMark}:{}),sruDelta:m.sru-before,strainDelta:m.strain-old,integrityDelta:m.integrity-integrity,...(success&&p.spatialMark?{spatialMark:structuredClone(m[p.spatialMarkSlot])}:{}),...(success&&p.spatialExchange?{spatialExchange:{...structuredClone(p.spatialExchange),remaining:markAt(m,p.spatialExchange.id).remaining}}:{}),...(success&&p.proof?{proof:p.proof}:{}),...(success&&p.travel?{destination:p.travel.to}:{}),...(success&&p.transfer?{transfer:{...p.transfer}}:{}),...((success&&p.pocketAperture||success&&p.dismissPocket||p.pocketAccess)?{pocketManifestation:{...m.pocketForm,presence:{...m.pocketAperture}}}:{}),...(success&&p.rift?{rift:p.rift}:{}),...(success&&p.riftEffect?{riftEffect:{...p.riftEffect}}:{}),...(success&&p.alternate?{alternateCorridor:{...p.alternate}}:{}),...(success&&p.alternateCrossing?{alternateCorridor:{...m.inner.alternate}}:{}),...(p.consume?{substrateConsumed:p.consume}:{}),...(success&&p.freight?{freight:{...p.freight}}:{}),...(success&&p.gateBrace?{gateBrace:{...p.gateBrace,gate:p.p.subject,until:p.gateSupply.until,remaining:p.gateSupply.remaining}}:{})};
}
export function dimensionalView(s,a){const m=s.dimensional?.[a];if(!m)return {};const l=s.dimensionalLaws[m.law],r=rank(m);
 return {dimensional:{attainment:{number:r,name:attainments[r-1]??null,next:attainments[r]??null,implementedThrough:l.maxAttainment},resonance:{current:m.sru,capacity:spatialCapacity(s,a,l,m)},strain:{current:m.strain,maximum:l.strain},integrity:{current:m.integrity,maximum:l.integrity},anchorCapacity:anchorCapacity(l,m),loadCapacity:loadCapacity(l,m),...(l.latticeRequirements&&r<l.maxAttainment?{nextLattice:Object.fromEntries(Object.entries(latticeRequirement(l,r+1)).map(([group,required])=>[group,{required,current:count(l,m,group)}]))}:{}),lattice:Object.fromEntries(Object.entries(latticeCounts).map(([k,n])=>[k,{open:count(l,m,k),total:n}])),open:[...m.open],study:{...m.study},studyRequirements:Object.fromEntries(principles.slice(0,Math.min(r,l.maxAttainment-1)).map(k=>[k,studyRequired(l,k)])),anchors:[...m.anchors],proofs:[...m.proofs],...(spatialManifestationPresence(s,a)?{activeManifestationPresence:spatialManifestationPresence(s,a)}:{}),...(m.personalMarks?{personalMarks:Object.entries(m.personalMarks).map(([id,x])=>{const mark=markAt(m,id);return {id,...structuredClone(x),...(mark?{manifested:{...structuredClone(mark),active:!!liveSpatialMark(s,a,0,id)&&mark.location===s.actors[a].location,reachable:!!spatialMarkDestination(s,a,id)}}:{})};})}:{}),...intermediateView(s,a,l,m),...advancedView(s,a,l,m),...apexView(s,a,m),...dimensionalIdentityView(s,a,l,m),...refinementView(s,a,l,m),...(m.assessed?{potential:grade(s,a)}:{})}};
}
