import {protectedCultivationLoss} from './native-trauma.mjs';
import {refinedDivineCapacity,refinedDraw,refinedAuthorityCost,validGodhoodRefinement,validFirmamentBatch,prepareFirmamentBatch,divineRefinementView,firmamentOpeningInvestment,godhoodAscension,firmamentBatchLimit} from './godhood-refinement.mjs';
export {withGodhoodRefinement} from './godhood-refinement.mjs';
import {validGodhoodIdentityLaw,validGodhoodIdentity,enrollGodhoodIdentity,godhoodCapacity,divineOpeningCost,divineDrawFactor,divineAlignmentFactor,divineConstructionLimit,godhoodIdentityModifier,innateJurisdictionSight,identityKinds,validIdentityTarget,prepareIdentity,applyIdentity,identityView} from './godhood-identity.mjs';
export {withGodhoodIdentity,godhoodHeritage} from './godhood-identity.mjs';
import {apexGroups,apexPositions,validApexLaw,validApexActor,apexKinds,validApexTarget,prepareApex,applyApex,apexView,incomingAccords} from './godhood-apex.mjs';
export {withApexGodhood} from './godhood-apex.mjs';
import {divineEdictPresence,advancedPositions,validAdvancedLaw,validAdvancedActor,advancedKinds,advancedModes,validAdvancedTarget,validAdvancedUse,prepareAdvanced,applyAdvanced,advancedView,incomingAdvanced,domainOccupied} from './godhood-advanced.mjs';
export {withAdvancedGodhood} from './godhood-advanced.mjs';
import {middlePositions,validMiddleLaw,validMiddleActor,middleKinds,middleModes,validMiddleTarget,validMiddleUse,prepareMiddle,applyMiddle,middleView,incomingDelegations} from './godhood-middle.mjs';
export {withMiddleGodhood} from './godhood-middle.mjs';
// A-CON-04 reconstructed Divine Firmament: early executable ranks, later positions reserved.
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b,MAX=Number.MAX_SAFE_INTEGER,id=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(k)&&!['__proto__','constructor','prototype'].includes(k);
const live=(s,a)=>!!s.actors[a]?.living&&s.actors[a].living.health.hp>0&&!s.lifecycles?.[a]?.death,known=(s,a,k)=>s.actors[a]?.knowledge.includes(k);
const mFor=(s,a)=>s.divineFirmaments?.[a],lawFor=(s,a)=>s.divineFirmamentLaws?.[mFor(s,a)?.law],rank=m=>m.proofs.length;
export const godhoodIntent='cultivate-godhood';
export const divineRanks=Object.freeze(['Divine Spark','Nascent God','Lesser Divinity','Established Divinity','Minor God','True God','Greater God','High God','Divine Lord','Divine King','Divine Emperor','Divine Sovereign','Ancient God','Primordial God','Primordial Sovereign','Supreme Divinity']);
export const divineReferenceDEU=Object.freeze([10000,50000,250000,1000000,4000000,16000000,60000000,220000000,800000000,3000000000,11000000000,40000000000,150000000000,550000000000,2000000000000,7500000000000]);
export const firmamentCounts=Object.freeze({origin:1,spark:1,facet:24,axis:12,channel:144,node:288,interface:432,anchor:216,legacy:36,essence:24,sovereignty:1});
export const divineAxes=Object.freeze(['perception','identity','essence','manifestation','domain','jurisdiction','connection','delegation','anchoring','continuity','opposition','integration']);
export function firmamentPositions(){const p={};for(const [group,n] of Object.entries(firmamentCounts))for(let i=1;i<=n;i++){const k=group==='axis'?'axis-'+divineAxes[i-1]:n===1?group:group+'-'+i;p[k]={group,ordinal:i};}return p;}
const catalogue=firmamentPositions();
const early={
 ...middlePositions,...advancedPositions,...apexPositions,
 'axis-identity':[1,100,['spark']], 'axis-essence':[1,100,['spark']], 'channel-1':[1,150,['axis-identity']], 'channel-2':[1,150,['axis-essence']], 'node-1':[1,200,['channel-1']], 'node-2':[1,200,['channel-2']], 'essence-1':[1,300,['node-2']],
 'axis-domain':[2,500,['axis-identity']], 'facet-1':[2,1000,['axis-domain']], 'channel-3':[2,600,['facet-1']], 'node-3':[2,800,['channel-3']],
 'axis-anchoring':[3,2000,['axis-domain']], 'channel-4':[3,2500,['axis-anchoring']], 'node-4':[3,3000,['channel-4']], 'interface-1':[3,5000,['node-3','node-4']], 'anchor-1':[3,10000,['interface-1']]
};
const required=(n)=>Object.keys(early).filter(k=>early[k][0]<=n);
// Divine essence is still finite, and the reference DEU capacity remains
// canonical. Alignment refines the current Firmament's ability to support
// the next structure/authority, rather than making capacity itself a proof.
export function withGodhoodProgressionDifficulty(l,mode='standard'){
 if(!['standard','high'].includes(mode))throw Error('invalid progression difficulty');
 return mode==='high'?{...l,groupedAptitude:true,alignmentRequirements:Array.from({length:l.maxRank},(_,i)=>Math.round(2400*1.5**i)),openingMultipliers:[2,2,2,3,3,3,3,4,4,4,4,5,5,5,5].slice(0,l.maxRank-1)}:l;
}
const alignmentReady=(l,m)=>!l?.alignmentRequirements||!m||rank(m)>=l.maxRank||(m.alignment?.[rank(m)]??0)===l.alignmentRequirements[rank(m)];
function validAlignment(l,m){
 if(!l.alignmentRequirements)return m.alignment===undefined;
 const r=rank(m),v=m.alignment??[];
 return Array.isArray(v)&&v.length<=Math.min(r+1,l.maxRank)&&v.every((x,i)=>int(x,0,l.alignmentRequirements[i]))&&l.alignmentRequirements.slice(0,r).every((n,i)=>v[i]===n);
}
const divineProofs=['ignite-spark','stabilize-circulation','use-domain','anchor-existence','withdraw-domain','use-authority','manifest-authority','oppose-manifestation','use-jurisdiction','route-essence','found-kingdom','use-personal-law','restore-continuity','restore-essence-source','deliver-accord','integrate-sovereignty'];
export function candidateGodhoodLaw(){return {name:'Divine Firmament early candidate',maxRank:4,sourceDrawMax:100000,claimSeconds:180};}
function validLaw(l){return only(l,['name','maxRank','sourceDrawMax','claimSeconds','middle','advanced','apex','identity','refinementLaw','alignmentRequirements','openingMultipliers','groupedAptitude'])&&(l.groupedAptitude===undefined||l.groupedAptitude===true&&!!l.identity)&&typeof l.name==='string'&&l.name.trim()&&validMiddleLaw(l)&&validAdvancedLaw(l)&&validApexLaw(l)&&validGodhoodIdentityLaw(l)&&validGodhoodRefinement(l)&&int(l.sourceDrawMax,1,l.apex?10000000000:l.advanced?100000000:1000000)&&int(l.claimSeconds,10,3600)&&(l.openingMultipliers===undefined||!!l.alignmentRequirements&&Array.isArray(l.openingMultipliers)&&l.openingMultipliers.length===l.maxRank-1&&l.openingMultipliers.every((n,i)=>int(n,1,10)&&(i===0||n>=l.openingMultipliers[i-1])))&&(l.alignmentRequirements===undefined||!!l.refinementLaw&&Array.isArray(l.alignmentRequirements)&&l.alignmentRequirements.length===l.maxRank&&l.alignmentRequirements.every((n,i)=>int(n,1,100000000)&&(i===0||n>l.alignmentRequirements[i-1])));}
const profiles={F:[1,0,400],E:[1,0,250],D:[2,1,150],C:[2,2,100],B:[3,3,60],A:[4,5,30],S:[5,8,9],SS:[6,12,1]};
const potential=(s,a)=>s.actors[a]?.living?.development?.potential.find(g=>g.disciplines.includes('godhood'))?.profile;
function draw(s){let x;do{s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;x=s.rng;}while(x>=4294967000);let n=x%1000;for(const [k,v] of Object.entries(profiles)){if(n<v[2])return k;n-=v[2];}throw Error('invalid divine potential');}
const cap=(s,a,m)=>refinedDivineCapacity(s,a,lawFor(s,a),m,godhoodCapacity(s,m,divineReferenceDEU[Math.max(0,rank(m)-1)],a));
const fact=(s,k,entity)=>s.world?.facts?.[k]?.kind==='fact'&&s.world.facts[k].entityId===entity;
const domain=(s,k)=>s.divineDomains?.[k],source=(s,k)=>s.divineEssenceSources?.[k];
function validClaim(s,a,m){const c=m.claim,d=domain(s,c?.domain),l=lawFor(s,a);return only(c,['domain','status','until'])&&d?.law===m.law&&d.custodian!==a&&rank(m)>=2&&required(2).every(k=>m.open.includes(k))&&(rank(m)>=3)===(c.status==='spent')&&['pending','acknowledged','declined','spent'].includes(c.status)&&int(c.until,1,MAX)&&c.until-s.time<=l.claimSeconds;}
function holds(s,a,k){const d=domain(s,k),m=mFor(s,a);return m?.domain===k&&!!d&&m.claim?.domain===k&&m.claim.status==='spent';}
export function validateGodhood(s){
 for(const k of ['divineFirmamentLaws','divineFirmaments','divineEssenceSources','divineDomains'])if(own(s,k)&&!rec(s[k]))throw Error('invalid Divine Firmament registry');
 for(const [k,l] of Object.entries(s.divineFirmamentLaws??{}))if(!id(k)||!validLaw(l))throw Error('invalid Divine Firmament law');
 for(const [k,v] of Object.entries(s.divineEssenceSources??{}))if(!id(k)||!only(v,['law','location','fact','capacity','remaining'])||!own(s.divineFirmamentLaws,v.law)||!id(v.location)||!fact(s,v.fact,k)||!int(v.capacity,1,MAX)||!int(v.remaining,0,v.capacity))throw Error('invalid divine essence source');
 for(const [k,v] of Object.entries(s.divineDomains??{}))if(!id(k)||!only(v,['law','location','fact','custodian','concept'])||!own(s.divineFirmamentLaws,v.law)||!id(v.location)||!fact(s,v.fact,k)||!s.actors[v.custodian]?.living||!known(s,v.custodian,v.fact)||!id(v.concept))throw Error('invalid divine domain');
 const held=new Set();for(const [a,m] of Object.entries(s.divineFirmaments??{})){const l=lawFor(s,a),r=rank(m),opened=m.open,open=new Set(Array.isArray(opened)?opened:[]);
  if(!own(s.divinities,a)||!s.actors[a]?.living||!l||!own(profiles,potential(s,a))||!only(m,['law','proofs','open','deu','assessed','claim','domain','anchor','reservoir','authority','manifestation','delegation','opposition','jurisdiction','satellite','network','kingdom','personalLaw','continuity','primordial','accord','reciprocity','sovereigntyProof','evolutions','inheritedOpen','alignment','personalEdicts','edict'])||!validMiddleActor(s,a,m,l)||!validAdvancedActor(s,a,m,l)||!validApexActor(s,a,m,l)||!validGodhoodIdentity(s,a,l,m)||!Array.isArray(m.proofs)||!validAlignment(l,m)||r>l.maxRank||!m.proofs.every((x,i)=>x===divineRanks[i])||!Array.isArray(opened)||open.size!==opened.length||!open.has('origin')||open.has('spark')!==(r>=1)||!opened.every(k=>['origin','spark'].includes(k)||own(early,k)&&early[k][0]<l.maxRank&&early[k][0]<=r&&early[k][2].every(p=>open.has(p)))||r>=2&&!required(r-1).every(k=>open.has(k))||!int(m.deu,0,cap(s,a,m))||typeof m.assessed!=='boolean'||own(m,'claim')&&!validClaim(s,a,m))throw Error('invalid Divine Firmament actor');
  if(r>=3){if(!domain(s,m.domain)||m.claim?.domain!==m.domain||m.claim.status!=='spent'||held.has(m.domain))throw Error('invalid divine domain proof');held.add(m.domain);}else if(own(m,'domain'))throw Error('invalid divine domain proof');
  if(m.satellite){if(held.has(m.satellite))throw Error('invalid divine domain proof');held.add(m.satellite);}
  if(r>=4?(!only(m.anchor,['domain','location'])||m.anchor.domain!==m.domain||m.anchor.location!==domain(s,m.domain)?.location):own(m,'anchor'))throw Error('invalid divine existence anchor');
 }
 for(const t of Object.values(s.targets))validateGodhoodTarget(s,t);
}
// Initialize a genuinely divine new person. Historical recognition of a
// newly authored domain may be recorded, but never seize an existing domain
// or manufacture a pending custodian response.
export function historicalGodhood(s,a,choice,world){
 const m=mFor(s,a),l=lawFor(s,a),n=choice.rank;
 const fields={domain:3,reservoir:5,authorityMission:6,oppositionMission:8,satellite:9,network:10,personalLawMission:12,continuity:13,restorationMission:14,reciprocityMission:15,sovereigntyMission:16};
 if(!only(choice,['rank','deu',...Object.keys(fields)])||!int(n,1,l.maxRank)||Object.entries(fields).some(([k,min])=>own(choice,k)&&n<min))throw Error('invalid historical Divine Firmament rank');
 const open=['origin','spark'],seen=new Set(open),add=k=>{if(seen.has(k))return;const p=early[k];if(!p||p[0]>=l.maxRank)throw Error('invalid historical firmament position');for(const x of p[2])add(x);seen.add(k);open.push(k);};
 for(const k of required(n-1))add(k);
 const patch={proofs:divineRanks.slice(0,n),open,deu:choice.deu??0,...(l.alignmentRequirements?{alignment:l.alignmentRequirements.slice(0,n)}:{})};
 const fresh=(key,id)=>world.registered[key]?.includes(id);
 const recognised=k=>{const d=domain(s,k);if(!d||d.law!==m.law||!fresh('divineDomains',k)||!fresh('actors',d.custodian)||d.custodian===a||!known(s,a,d.fact))throw Error('historical divine domain requires newly authored recognition');return d;};
 const target=(k,kind)=>{const t=s.targets[k];if(!fresh('targets',k)||t?.godhood?.kind!==kind||t.godhood.law!==m.law)throw Error('historical divine proof requires newly authored native target');return t.godhood;};
 const mission=(k,mode,domainId)=>{const t=s.targets[k];if(!fresh('targets',k)||t?.context?.actorId!==a||t.godhoodUse?.mode!==mode||t.godhoodUse.domain!==domainId||t.godhoodUse.law!==m.law)throw Error('historical divine proof requires a personal native application');return {mission:k};};
 const spent=k=>({domain:k,status:'spent',until:Math.max(1,s.time)});
 if(n>=3){const d=recognised(choice.domain);patch.domain=choice.domain;patch.claim=spent(choice.domain);if(n>=4)patch.anchor={domain:choice.domain,location:d.location};}
 if(n>=5)patch.reservoir={balance:choice.reservoir??0,returned:true};
 if(n>=6)patch.authority=mission(choice.authorityMission,'authority',patch.domain);
 // Historical attainment does not start a live manifestation or grant.
 if(n>=7)patch.manifestation={until:Math.max(1,s.time),remaining:0,guard:false};
 if(n>=8){const p=target(choice.oppositionMission,'oppose-manifestation');if(p.subject!==patch.domain||p.rival===a||!fresh('actors',p.rival))throw Error('historical opposition requires independent new rival');patch.opposition={mission:choice.oppositionMission,rival:p.rival};}
 if(n>=9){const d=recognised(choice.satellite),primary=domain(s,patch.domain);if(d.concept!==primary.concept||d.location===primary.location)throw Error('invalid historical satellite');patch.satellite=choice.satellite;patch.jurisdiction=spent(choice.satellite);}
 if(n>=10)patch.network={balance:choice.network??0,routed:true};
 if(n>=11)patch.kingdom={site:patch.satellite};
 if(n>=12)patch.personalLaw={...mission(choice.personalLawMission,'personal-law',patch.satellite),concept:domain(s,patch.domain).concept};
 if(n>=13)patch.continuity={balance:choice.continuity??0,restored:true};
 if(n>=14){const p=target(choice.restorationMission,'restore-essence-source');if(!fresh('divineEssenceSources',p.source)||![patch.domain,patch.satellite].includes(p.subject))throw Error('invalid historical restoration source');patch.primordial={mission:choice.restorationMission,source:p.source};}
 if(n>=15){const p=target(choice.reciprocityMission,'deliver-accord');if(!fresh('actors',p.recipient)||p.recipient===a||!fresh('divineDomains',p.destination)||![patch.domain,patch.satellite].includes(p.subject))throw Error('invalid historical reciprocity');patch.reciprocity={mission:choice.reciprocityMission,recipient:p.recipient};}
 if(n>=16){const p=target(choice.sovereigntyMission,'integrate-sovereignty');if(!fresh('divineEssenceSources',p.primary)||!fresh('divineEssenceSources',p.satellite))throw Error('invalid historical sovereignty sources');patch.sovereigntyProof={mission:choice.sovereigntyMission};}
 // The native validators check all references, resource capacities and
 // independent peers together after all historical participants are initialized.
 return patch;
}
export function registerGodhood(s,inputs){
 for(const [k,l] of Object.entries(inputs.divineFirmamentLaws??{})){const d=s.divineFirmamentLaws??={};if(!id(k)||own(d,k)||!validLaw(l))throw Error('invalid Divine Firmament registration');d[k]=structuredClone(l);}
 for(const [key,state] of [['divineEssenceSources','remaining'],['divineDomains',null]])for(const [k,v] of Object.entries(inputs[key]??{})){const d=s[key]??={};if(!id(k)||own(d,k)||state&&own(v,state))throw Error('invalid divine world registration');d[k]=state?{...structuredClone(v),remaining:v.capacity}:structuredClone(v);}
 for(const [a,p] of Object.entries(inputs.divineFirmamentEnroll??{})){const d=s.divineFirmaments??={},l=s.divineFirmamentLaws?.[p?.law],actor=s.actors[a];if(!own(s.divinities,a)||!actor?.living||!l||own(d,a)||!only(p,['law','talent','focus']))throw Error('invalid Divine Firmament enrollment');const old=potential(s,a);if(old!==undefined){if(own(p,'talent')||!own(profiles,old))throw Error('existing divine potential');}else{const t=p.talent;if(!only(t,['group','disciplines','profile'])||!id(t.group)||!Array.isArray(t.disciplines)||!t.disciplines.includes('godhood')||!t.disciplines.every(id)||new Set(t.disciplines).size!==t.disciplines.length||own(t,'profile')&&!own(profiles,t.profile))throw Error('invalid divine potential');const dev=actor.living.development??={ancestry:{lineages:[]},constitutions:[],potential:[]};if(dev.potential.some(g=>g.group===t.group||g.disciplines.some(k=>t.disciplines.includes(k))))throw Error('overlapping divine potential');dev.potential.push({...t,profile:t.profile??draw(s)});}d[a]={law:p.law,proofs:[],open:['origin'],deu:0,assessed:false};enrollGodhoodIdentity(s,a,l,p);}
}
const kinds=['assess','draw-essence','refine-firmament','ignite-spark','open-position','open-firmament-batch','stabilize-circulation','petition-domain','acknowledge-domain','decline-domain','anchor-existence',...middleKinds,...advancedKinds,...apexKinds,...identityKinds];
export function validateGodhoodTarget(s,t){if(own(t,'godhood')){const p=t.godhood,l=s.divineFirmamentLaws?.[p?.law],fields=x=>only(p,['law','kind','seconds','dc',...x]);if(!l||!only(t,['location','progress','godhood','secret','opportunity','cultivationAid'])||!kinds.includes(p.kind)||!int(p.seconds,1,3600)||!int(p.dc,1,1000))throw Error('invalid Godhood target');let ok;
 if(identityKinds.includes(p.kind)){if(!validIdentityTarget(s,l,t,p,fields))throw Error('invalid Godhood identity target');return;}
 if(apexKinds.includes(p.kind)){if(!validApexTarget(s,l,t,p,fields))throw Error('invalid Godhood apex target');return;}
 if(advancedKinds.includes(p.kind)){if(!validAdvancedTarget(s,l,t,p,fields))throw Error('invalid Godhood advanced target');return;}
 if(middleKinds.includes(p.kind)){if(!validMiddleTarget(s,l,t,p,fields))throw Error('invalid Godhood middle target');return;}
 if(p.kind==='draw-essence'){const z=source(s,p.subject);ok=fields(['subject','amount'])&&z?.law===p.law&&z.location===t.location&&int(p.amount,1,l.sourceDrawMax);}
 else if(p.kind==='refine-firmament')ok=fields(['amount'])&&int(p.amount,1,6)&&p.seconds>=p.amount;
 else if(p.kind==='open-firmament-batch')ok=validFirmamentBatch(l,p,early,catalogue,apexPositions);
 else if(p.kind==='open-position')ok=fields(['subject'])&&own(early,p.subject)&&early[p.subject][0]<l.maxRank;
 else if(['petition-domain','anchor-existence'].includes(p.kind)){const d=domain(s,p.subject);ok=fields(['subject'])&&d?.law===p.law&&d.location===t.location;}
 else if(['acknowledge-domain','decline-domain'].includes(p.kind)){const d=domain(s,p.subject);ok=fields(['subject','claimant'])&&d?.law===p.law&&d.location===t.location&&mFor(s,p.claimant)?.law===p.law&&p.claimant!==d.custodian;}
 else ok=fields([]);if(!ok)throw Error('invalid Godhood action');}
 if(own(t,'godhoodUse')){const p=t.godhoodUse,d=domain(s,p?.domain);
  if(p?.mode==='spark'){const x=p.personal,z=source(s,p.source);if(!only(p,['law','mode','source','personal'])||!only(t,['location','progress','context','godhoodUse'])||!t.context||!z||z.law!==p.law||z.location!==t.location||!own(s.divineFirmamentLaws,p.law)||!only(x,['owner','name','investment','reference'])||own(x,'reference')&&!id(x.reference)||x.owner!==t.context.actorId||mFor(s,x.owner)?.law!==p.law||typeof x.name!=='string'||!x.name.trim()||x.name.length>80||!int(x.investment,1,3)||!t.context.requiresKnowledge.includes(z.fact))throw Error('invalid personal divine resonance');return;}
  if(!only(t,['location','progress','context','secret','godhoodUse','combat','physical'])||own(t,'physical')&&(p.mode!=='anchor'||!only(t,['location','progress','context','godhoodUse','physical']))||d?.law!==p.law||!t.context||t.location!==d.location||!(['domain','anchor'].includes(p.mode)&&only(p,['law','domain','mode','shaping'])&&(!own(p,'shaping')||p.mode==='anchor'&&int(p.shaping,1,3)&&(!t.combat||['guard','strike'].includes(t.combat.kind))&&only(t,['location','progress','context','godhoodUse','physical','combat']))||validMiddleUse(s,s.divineFirmamentLaws[p.law],t,p)||validAdvancedUse(s,s.divineFirmamentLaws[p.law],t,p))||!own(s.divineFirmamentLaws,p.law))throw Error('invalid Godhood use');}}
const occupied=domainOccupied;
export function prepareGodhood(s,q,t){const a=q.actorId,p=t.godhood??t.godhoodUse;if(!p)return null;const m=mFor(s,a),l=lawFor(s,a),bad={reason:'divine-capability'};if(!live(s,a)||s.actors[a].location!==t.location)return bad;const k=p.kind??'use-'+p.mode,action=t.godhoodUse?{cost:t.context.cost,seconds:t.context.seconds,dc:t.context.dc}:{cost:0,seconds:p.seconds,dc:p.dc},plan={kind:k,p,action,deu:0,modifier:m?profiles[potential(s,a)][1]+godhoodIdentityModifier(s,a,m,l,k,p):0};
 const presence=t.godhoodUse&&['domain','anchor','authority','manifestation','personal-law'].includes(p.mode)&&p.domain===m?.edict?.domain?divineEdictPresence(s,a,action.seconds):null;if(presence){plan.presence=presence;plan.modifier+=presence.control;}
 const pay=(n,extra={})=>{const cost=refinedAuthorityCost(s,a,l,m,k,n);return m.deu<cost?{reason:'divine-essence'}:{...plan,deu:cost,...extra};},certain=extra=>({...plan,...extra,action:{...action,dc:0}}),r=m?rank(m):0;
 if(['acknowledge-domain','decline-domain'].includes(k)){const d=domain(s,p.subject),x=mFor(s,p.claimant),c=x?.claim;if(a!==d?.custodian||!live(s,p.claimant)||!known(s,a,d.fact)||c?.domain!==p.subject||c.until-s.time<action.seconds||!['pending','acknowledged'].includes(c.status)||k==='acknowledge-domain'&&(c.status!=='pending'||occupied(s,p.subject,p.claimant)))return bad;return certain({claimant:p.claimant});}
 if(m&&l&&!alignmentReady(l,m)&&(divineProofs[r]===k||r===2&&k==='petition-domain'))return {reason:'firmament-alignment'};
 if(identityKinds.includes(k))return prepareIdentity(s,a,m,l,plan,pay);
 if(apexKinds.includes(k))return prepareApex(s,q,t,m,l,plan,pay,certain,(id,x)=>cap(s,id,x));
 if(advancedKinds.includes(k)||advancedModes.includes(p.mode))return prepareAdvanced(s,q,t,m,l,plan,pay,certain,m?cap(s,a,m):0);
 if(middleKinds.includes(k)||middleModes.includes(p.mode))return prepareMiddle(s,q,t,m,l,plan,pay,certain,m?cap(s,a,m):0);
 if(!m||!l||m.law!==p.law)return bad;
 if(k==='assess')return m.assessed?bad:plan;
 if(k==='refine-firmament'){const required=l.alignmentRequirements?.[r];if(!required)return bad;const aptitude=profiles[s.actors[a].living.development?.potential?.find(g=>g.disciplines.includes('godhood-construction'))?.profile]?.[0]??profiles[potential(s,a)][0];const primary=holds(s,a,m.domain)&&domain(s,m.domain)?.location===t.location;const satellite=l.groupedAptitude&&m.satellite&&m.jurisdiction?.domain===m.satellite&&m.jurisdiction.status==='spent'&&domain(s,m.satellite)?.location===t.location&&known(s,a,domain(s,m.satellite).fact);const environment=primary||satellite?3:1;const gain=Math.min(required-(m.alignment?.[r]??0),p.amount*Math.max(1,aptitude)*Math.max(1,Math.ceil(aptitude/2))*environment*divineAlignmentFactor(s,a,l,m)*Math.max(1,Math.floor(Math.sqrt(godhoodAscension(s,l,m)))));return gain>0?pay(Math.max(1,Math.floor(divineReferenceDEU[Math.max(0,r-1)]/100000))*p.amount,{gain,sustainedRemaining:required-(m.alignment?.[r]??0),...(environment>1?{trainingEnvironment:{kind:'claimed-domain',factor:environment}}:{})}):bad;}
 if(k==='draw-essence'){const z=source(s,p.subject),gain=Math.min(z?.remaining??0,cap(s,a,m)-m.deu,p.amount,refinedDraw(s,a,l,m,10000*(profiles[s.actors[a]?.living?.development?.potential?.find(g=>g.disciplines.includes('godhood-affinity'))?.profile]?.[0]??profiles[potential(s,a)][0])*divineDrawFactor(m,s,a)*(l.middle?10**Math.min(6,Math.max(0,r-3)):1)));return z?.law===m.law&&known(s,a,z.fact)&&gain>0?{...plan,gain,...(l.alignmentRequirements?{sustainedRemaining:Math.min(z.remaining,cap(s,a,m)-m.deu),sustainedStop:z.remaining<cap(s,a,m)-m.deu?'source-exhausted':'reserve-full'}:{})}:bad;}
 if(k==='ignite-spark')return r===0?pay(100):bad;
 if(k==='open-firmament-batch')return prepareFirmamentBatch(s,a,l,m,p,early,catalogue,apexPositions,pay,(n,stage)=>divineOpeningCost(s,a,m,firmamentOpeningInvestment(l,stage,n)),divineConstructionLimit(s,a,l,m));
 if(k==='open-position'){const z=early[p.subject];return z&&z[0]<l.maxRank&&r>=z[0]&&(!own(apexPositions,p.subject)||[m.domain,m.satellite].some(k=>domain(s,k)?.location===t.location&&known(s,a,domain(s,k).fact)))&&!m.open.includes(p.subject)&&z[2].every(x=>m.open.includes(x))?pay(divineOpeningCost(s,a,m,firmamentOpeningInvestment(l,z[0],z[1]))):bad;}
 if(k==='stabilize-circulation')return r===1&&required(1).every(x=>m.open.includes(x))?pay(500):bad;
 if(k==='petition-domain'){const d=domain(s,p.subject),c=m.claim;return r===2&&required(2).every(x=>m.open.includes(x))&&d?.law===m.law&&d.custodian!==a&&live(s,d.custodian)&&known(s,a,d.fact)&&!occupied(s,p.subject,a)&&(!c||c.until<=s.time||c.status==='declined')&&s.time<=MAX-action.seconds-l.claimSeconds?pay(100):bad;}
 if(k==='use-spark'){const x=p.personal,z=source(s,p.source);if(r<2||x?.owner!==a||t.context.actorId!==a||!z||z.law!==m.law||z.location!==t.location||!known(s,a,z.fact)||!['axis-identity','axis-essence','node-1','node-2','essence-1'].every(k=>m.open.includes(k)))return bad;
  // An expression of one's own stable essence. Higher investment funds
  // more precise sensing; success reads the actual source, never draws it.
  let comparison;
  if(own(x,'reference')){
   // A gifted eye can distinguish two actual readings, not read a remote
   // source's present balance. Ordinary gods gain the same control at an
   // established existence anchor. Require the owner's successful receipt.
   const h=s.history?.[x.reference]?.result,prior=h?.godhood?.personalResonance,old=prior&&source(s,prior.source);
   if((r<4&&!innateJurisdictionSight(s,a,m))||!h?.success||prior?.owner!==a||prior.name!==x.name||old?.law!==m.law||!known(s,a,old.fact)||!int(prior.remaining,0,old.capacity)||prior.capacity!==old.capacity)return bad;
   comparison={reference:x.reference,source:prior.source,observed:prior.remaining,capacity:prior.capacity};
  }
  return pay(500*x.investment+(comparison?500:0),{modifier:plan.modifier+2*x.investment,personalResonance:{owner:a,name:x.name,source:p.source,investment:x.investment,...(comparison?{comparison}:{})}});
 }
 if(k==='use-domain'){const d=domain(s,p.domain),c=m.claim;return t.context.actorId===a&&d?.law===m.law&&known(s,a,d.fact)&&!occupied(s,p.domain,a)&&(r===2&&c?.domain===p.domain&&c.status==='acknowledged'&&c.until-s.time>=action.seconds&&live(s,d.custodian)||r>=3&&holds(s,a,p.domain))?pay(1000,{modifier:plan.modifier+4}):bad;}
 if(k==='anchor-existence')return r===3&&holds(s,a,p.subject)&&required(3).every(x=>m.open.includes(x))?pay(20000):bad;
 if(k==='use-anchor'){const shaping=p.shaping??0;return r>=4&&t.context.actorId===a&&holds(s,a,p.domain)&&m.anchor?.domain===p.domain&&m.anchor.location===t.location&&(!shaping||m.open.includes('interface-1')&&m.open.includes('anchor-1'))?pay(2000+1000*shaping,{modifier:plan.modifier+6+2*shaping}):bad;}
 return bad;
}
export function applyGodhood(s,q,plan,success){const a=q.actorId,m=mFor(s,a),l=lawFor(s,a),{kind,p}=plan;if(plan.deu)m.deu-=plan.deu;
 if(identityKinds.includes(kind))return {kind,success,deuSpent:plan.deu,rank:rank(m),deu:m.deu,...applyIdentity(s,a,m,plan,success)};
 if(apexKinds.includes(kind)){const result=applyApex(s,q,m,l,plan,success,n=>{if(rank(m)===n-1)m.proofs.push(divineRanks[n-1]);});return {kind,success,deuSpent:plan.deu,...(m?{rank:rank(m),deu:m.deu}:{}),...result};}
 if(advancedKinds.includes(kind)||['use-jurisdiction','use-kingdom','use-personal-law'].includes(kind)){const result=applyAdvanced(s,q,m,l,plan,success,n=>{if(rank(m)===n-1)m.proofs.push(divineRanks[n-1]);});return {kind,success,deuSpent:plan.deu,...(m?{rank:rank(m),deu:m.deu}:{}),...(kind.startsWith('use-')?{modifier:plan.modifier}:{}),...(plan.presence?{manifestationPresence:plan.presence}:{}),...result};}
 if(middleKinds.includes(kind)||['use-authority','use-manifestation','use-delegated'].includes(kind)){const result=applyMiddle(s,q,m,l,plan,success,n=>{if(rank(m)===n-1)m.proofs.push(divineRanks[n-1]);});return {kind,success,deuSpent:plan.deu,...(m?{rank:rank(m),deu:m.deu}:{}),...(kind.startsWith('use-')?{modifier:plan.modifier}:{}),...result};}
 if(kind==='use-domain'&&rank(m)===2&&!success)m.claim.status='declined';
 const backlash=!success&&plan.intensiveCultivation?protectedCultivationLoss(Math.min(m.deu,Math.max(1,plan.deu)),plan.cultivationProtection):0;if(backlash)m.deu-=backlash;
 if(success){if(kind==='assess')m.assessed=true;else if(kind==='draw-essence'){source(s,p.subject).remaining-=plan.gain;m.deu+=plan.gain;}else if(kind==='refine-firmament'){const r=rank(m);(m.alignment??=[])[r]=(m.alignment[r]??0)+plan.gain;}else if(kind==='ignite-spark'){m.open.push('spark');m.proofs.push(divineRanks[0]);}else if(kind==='open-position')m.open.push(p.subject);else if(kind==='open-firmament-batch')m.open.push(...plan.batch);else if(kind==='stabilize-circulation')m.proofs.push(divineRanks[1]);else if(kind==='petition-domain')m.claim={domain:p.subject,status:'pending',until:s.time+l.claimSeconds};else if(['acknowledge-domain','decline-domain'].includes(kind))mFor(s,plan.claimant).claim.status=kind==='acknowledge-domain'?'acknowledged':'declined';else if(kind==='use-domain'&&rank(m)===2){m.claim.status='spent';m.domain=p.domain;m.proofs.push(divineRanks[2]);}else if(kind==='anchor-existence'){m.anchor={domain:p.subject,location:domain(s,p.subject).location};m.proofs.push(divineRanks[3]);}}
 return {kind,success,deuSpent:plan.deu+backlash,...(backlash?{backlash:{deu:backlash}}:{}),...(m?{rank:rank(m),deu:m.deu}:{}),...(kind.startsWith('use-')?{modifier:plan.modifier}:{}),...(success&&plan.personalResonance?{personalResonance:{...plan.personalResonance,remaining:source(s,plan.personalResonance.source).remaining,capacity:source(s,plan.personalResonance.source).capacity,...(plan.personalResonance.comparison?{comparison:{...plan.personalResonance.comparison,delta:source(s,plan.personalResonance.source).remaining-plan.personalResonance.comparison.observed}}:{})}}:{}),...(success&&plan.gain?(kind==='refine-firmament'?{alignmentGain:plan.gain}:{deuGained:plan.gain}):{})};
}
function personalResonances(s,a){const expressions=new Map();for(const t of Object.values(s.targets??{})){const p=t.godhoodUse,x=p?.personal;if(p?.mode!=='spark'||x?.owner!==a||t.secret||!t.context.requiresKnowledge.every(k=>known(s,a,k)))continue;const key=JSON.stringify([x.name,x.investment]);if(!expressions.has(key))expressions.set(key,{name:x.name,investment:x.investment,stage:'Foundation',sourcesExamined:0});}const seen=new Map();for(const h of Object.values(s.history??{})){const x=h.result?.godhood?.personalResonance;if(!h.result.success||x?.owner!==a)continue;const key=JSON.stringify([x.name,x.investment]),v=expressions.get(key);if(v){const set=seen.get(key)??new Set();set.add(x.source);seen.set(key,set);v.sourcesExamined=set.size;v.stage='Emerging';}}return [...expressions.values()];}
export function godhoodView(s,a){const m=mFor(s,a),l=lawFor(s,a),incoming=Object.entries(s.divineFirmaments??{}).flatMap(([claimant,x])=>x.claim?.status==='pending'&&x.claim.until>s.time&&domain(s,x.claim.domain)?.custodian===a?[{claimant,...x.claim}]:[]);return {...incomingDelegations(s,a),...incomingAdvanced(s,a),...incomingAccords(s,a),...(m?{godhood:{...(personalResonances(s,a).length?{personalResonances:personalResonances(s,a)}:{}),rank:{number:rank(m),name:divineRanks[rank(m)-1]??'Unawakened Firmament',total:16,implementedThrough:l.maxRank},essence:{current:m.deu,capacity:cap(s,a,m)},...(l.alignmentRequirements?.[rank(m)]?{alignment:{rank:divineRanks[rank(m)],current:m.alignment?.[rank(m)]??0,required:l.alignmentRequirements[rank(m)]}}:{}),...(l.openingMultipliers&&rank(m)>0&&rank(m)<l.maxRank?{nextConstruction:{multiplier:l.openingMultipliers[rank(m)-1],remaining:required(rank(m)).filter(k=>!m.open.includes(k)).length}}:{}),firmament:{opened:m.open.length,total:1179,groups:Object.fromEntries(Object.keys(firmamentCounts).map(k=>[k,{opened:m.open.filter(x=>catalogue[x]?.group===k).length,total:firmamentCounts[k]}]))},...(m.assessed?{potential:potential(s,a)}:{}),...(m.claim?{claim:{...m.claim}}:{}),...(m.domain?{domain:m.domain}:{}),...(m.anchor?{anchor:{...m.anchor}}:{}),...middleView(s,a,m),...advancedView(s,a,m),...apexView(s,a,m),...identityView(s,a,m,l),...divineRefinementView(s,a,l,m)}}:{}),...(incoming.length?{divineDomainPetitions:incoming}:{})};}

// Pure contextual training discovery. No new progression owner or action
// resolution: the same native planner checks rank, prerequisites and costs.
// A host can register only the selected definition via ordinary gm-register.
export function firmamentTrainingOptions(s,actorId){
 const m=mFor(s,actorId),a=s.actors[actorId],l=lawFor(s,actorId);
 if(!m||!l||!live(s,actorId))return [];
 const r=rank(m),result=[],open=new Set(m.open);
 const consider=(p)=>{
  const target={location:a.location,progress:0,godhood:{law:m.law,seconds:30,dc:1,...p}};
  validateGodhoodTarget(s,target);
  const plan=prepareGodhood(s,{actorId},target);
  if(plan&&!plan.reason)result.push({target,intent:godhoodIntent,deuCost:plan.deu,gain:plan.gain??0,...(plan.positions?{positions:[...plan.positions]}:{})});
 };
 // Internal progression is a personal capability, not a requirement to
 // return to a particular temple or training catalogue. Existing local
 // authored actions retain priority, including any special restrictions.
 const offer=p=>{
  if(Object.values(s.targets??{}).some(t=>t.location===a.location&&t.godhood?.law===m.law&&t.godhood.kind===p.kind&&t.godhood.subject===p.subject))return;
  consider(p);
 };
 if(l.alignmentRequirements&&!alignmentReady(l,m))offer({kind:'refine-firmament',amount:6,seconds:300});
 if(r===0)offer({kind:'ignite-spark'});
 if(r===1)offer({kind:'stabilize-circulation'});
 if(r===2)for(const [subject,d] of Object.entries(s.divineDomains??{})){
  if(d.location===a.location&&d.law===m.law&&known(s,actorId,d.fact))offer({kind:'petition-domain',subject});
 }
 if(r===3&&m.domain&&domain(s,m.domain)?.location===a.location&&known(s,actorId,domain(s,m.domain).fact))offer({kind:'anchor-existence',subject:m.domain});
 for(const [key,v] of Object.entries(early))if(v[0]===r&&r<l.maxRank&&!open.has(key)&&v[2].every(k=>open.has(k))&&!own(apexPositions,key))consider({kind:'open-position',subject:key});
 if(l.groupedAptitude&&r>0&&r<l.maxRank){
  const groups={};
  for(const [key,v] of Object.entries(early))if(v[0]<=r&&!open.has(key)&&!own(apexPositions,key)&&v[2].every(k=>open.has(k)))(groups[catalogue[key].group]??=[]).push(key);
  for(const positions of Object.values(groups))for(let n=Math.min(firmamentBatchLimit(s,actorId,l,m,divineConstructionLimit(s,actorId,l,m)),positions.length);n>=2;n--){
   const before=result.length;consider({kind:'open-firmament-batch',positions:positions.slice(0,n),seconds:Math.max(30,2*n)});
   if(result.length>before)break;
  }
 }
 if(l.apex&&r>=12&&r<16){
  for(const group of apexGroups){
   const pending=Object.entries(apexPositions).filter(([key,v])=>key.startsWith(group+'-')&&v[0]===r&&!open.has(key));
   // Only one useful batch per group; choose the largest affordable valid
   // prefix, with native dependencies checked by prepareGodhood.
   for(let count=Math.min(pending.length,l.apex.batchMax);count>0;count--){
    const before=result.length;consider({kind:'open-constellation',subject:group,amount:count,seconds:Math.max(30,2*count)});
    if(result.length>before)break;
   }
  }
  if(r===15&&!open.has('sovereignty')&&apexPositions.sovereignty[2].every(k=>open.has(k)))consider({kind:'open-position',subject:'sovereignty'});
 }
 for(const [key,z] of Object.entries(s.divineEssenceSources??{}))if(z.law===m.law&&z.location===a.location&&known(s,actorId,z.fact)&&z.remaining>0)consider({kind:'draw-essence',subject:key,amount:l.sourceDrawMax});
 return result;
}
