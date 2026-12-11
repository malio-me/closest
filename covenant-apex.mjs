import {artifactSpiritActive} from './runic-host.mjs';
import {personalGuardian} from './covenant-middle.mjs';
import {covenantAuthorityResistance} from './covenant-identity.mjs';
import {covenantAscension} from './covenant-refinement.mjs';
// Native apex Covenant. Persistent regional resonance, shared world scopes, independent spirit consent.
import {scopeLeaves,scopeContains,regionAt} from './world-scope.mjs';
import {prepareTravel,validRouteCompletion} from './travel-law.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b,MAX=Number.MAX_SAFE_INTEGER;
const live=(s,a)=>!!s.actors[a]?.living&&s.actors[a].living.health.hp>0&&!s.lifecycles?.[a]?.death&&artifactSpiritActive(s,a);
const rank=(s,a)=>s.covenant?.[a]?.proofs.length??0,known=(s,a,f)=>s.actors[a]?.knowledge.includes(f);
const network=(s,k)=>s.covenantNetworks?.[k],pact=(s,k)=>s.covenantPacts?.[k];
const level={region:13,world:14,realm:15};
const effects=['assert-spirit-domain','manifest-world-covenant','manifest-realm-covenant','unmake-resonance'];
const proofs=['sovereignty','world-manifestation','realm-manifestation'];
const keys=['sovereignScope','worldManifestation','realmManifestation'];
export const apexNames=['Spiritual Sovereignty','World Covenant Manifestation','Primordial Covenant Authority'];
export const apexProofs=proofs;
export const apexPrinciples=['sovereignty','world-manifestation','realm-manifestation'];
export function withApexCovenant(l){if(l.maxGrade!==12)throw Error('invalid apex Covenant builder');return {...structuredClone(l),maxGrade:15};}
export function apexCovenantReady(l,m,n){const count=g=>m.open.filter(k=>l.positions[k]?.group===g).length;
 return n===13?count('chamber')>=11&&count('node')>=108&&count('link')>=144:n===14?count('chamber')===12&&count('channel')===96&&count('node')>=132&&count('link')>=216:n===15&&m.open.length===538&&m.open.includes('sovereignty');}
function operational(s,n,end){return !!n?.state?.formed&&n.state.uses>0&&live(s,n.owner)&&s.actors[n.owner].location===n.location&&n.pacts.every(k=>{const p=pact(s,k);return p?.state?.status==='fulfilled'&&p.state.channeled&&p.state.until>=end&&own(n.state.joined,k)&&live(s,p.spirit)&&s.actors[p.spirit].location===n.location;});}
function effectTarget(s,k,n){const t=s.targets[k],p=t?.covenant;return p&&effects.includes(p.kind)&&p.network===n?t:null;}
const inScope=(s,outer,inner)=>scopeLeaves(s,inner).length>0&&scopeLeaves(s,inner).every(k=>scopeLeaves(s,outer).includes(k));
// The partners consent to a specific personal expression and actual route,
// not a generic permission to transport or command them. The ordinary
// travel owner still checks disclosure, health, terrain and destination.
const textLabel=(x,max)=>typeof x==='string'&&x.trim().length>0&&x.length<=max;
const passageRoutes=x=>[x.route,...(x.applications??[]).map(v=>v.route)];
function passageDesign(s,x,scope){const validRoute=key=>{const t=s.targets[key];return typeof key==='string'&&!!t?.travel?.requiresCompletion&&!t.secret&&!t.opportunity&&validRouteCompletion(s,t)&&scopeContains(s,scope,t.location)&&scopeContains(s,scope,t.travel.to);};return only(x,['name','appearance','route','applications','ward'])&&textLabel(x.name,80)&&textLabel(x.appearance,240)&&validRoute(x.route)&&(!own(x,'ward')||['kinetic','magical'].includes(x.ward))&&(!own(x,'applications')||Array.isArray(x.applications)&&x.applications.length>0&&x.applications.length<=6&&x.applications.every(v=>only(v,['name','route'])&&textLabel(v.name,80)&&validRoute(v.route))&&new Set(passageRoutes(x)).size===passageRoutes(x).length);}
const samePassage=(x,y)=>x?.name===y?.name&&x?.appearance===y?.appearance&&x?.route===y?.route&&x?.ward===y?.ward&&JSON.stringify(x?.applications??[])===JSON.stringify(y?.applications??[]);
// A revised Procession adds routes to a previously demonstrated foundation.
 // The exact revised mission is still what each spirit must approve.
function processionRevision(s,p){
 if(!own(p,'foundation'))return true;
 const root=s.targets[p.foundation]?.covenant,x=root?.expression,y=p.expression;
 return typeof p.foundation==='string'&&root?.kind==='assert-spirit-domain'&&!own(root,'foundation')&&root.law===p.law&&root.network===p.network&&root.subject===p.subject&&passageDesign(s,x,p.subject)&&passageDesign(s,y,p.subject)&&x.name===y.name&&x.appearance===y.appearance&&x.route===y.route&&x.ward===y.ward&&(y.applications?.length??0)>(x.applications?.length??0)&&(x.applications??[]).every(v=>y.applications.some(z=>z.route===v.route&&z.name===v.name));
}
const processionMission=(s,a,k)=>{const p=s.targets[k]?.covenant,n=network(s,p?.network);return p?.kind==='assert-spirit-domain'&&n?.owner===a&&passageDesign(s,p.expression,p.subject)&&processionRevision(s,p)?p:null;};
const processionRoot=(s,a,k)=>processionMission(s,a,k)?.foundation??k;
function validProcessions(s,a,l,m){
 if(!own(m,'personalProcessions'))return true;
 return s.embodiedAscension===true&&!!l.refinementLaw&&rank(s,a)>=13&&rec(m.personalProcessions)&&Object.keys(m.personalProcessions).length>0&&Object.entries(m.personalProcessions).every(([k,x])=>{
  const p=processionMission(s,a,k);
  if(!p||own(p,'foundation')||p.law!==m.law||!only(x,['crossings','routes','designs'])||!int(x.crossings,0,MAX)||!rec(x.routes))return false;
  const designs=x.designs??[];
  if(own(x,'designs')&&(!Array.isArray(designs)||!designs.length||!x.crossings||new Set(designs).size!==designs.length||!designs.every(id=>processionMission(s,a,id)?.foundation===k)))return false;
  const routes=new Set([k,...designs].flatMap(id=>passageRoutes(processionMission(s,a,id).expression)));
  return Object.entries(x.routes).every(([route,n])=>routes.has(route)&&int(n,1,x.crossings))&&Object.values(x.routes).reduce((n,v)=>n+v,0)<=x.crossings;
 });
}
function passageHistory(s,f){const p=f.passage,mission=processionMission(s,f.owner,p.mission),root=mission&&processionRoot(s,f.owner,p.mission),record=s.covenant[f.owner]?.personalProcessions?.[root];return record&&(!mission.foundation||record.designs?.includes(p.mission))?record:null;}
function validPassage(s,f){const p=f.passage;return f.mode==='resonant'&&s.embodiedAscension===true&&!!s.covenantLaws[network(s,f.network)?.law]?.refinementLaw&&only(p,['name','appearance','route','applications','ward','until','remaining','crossings','mission'])&&(!own(p,'mission')||!!processionMission(s,f.owner,p.mission)&&processionMission(s,f.owner,p.mission).network===f.network&&processionMission(s,f.owner,p.mission).subject===f.scope&&samePassage(p,processionMission(s,f.owner,p.mission).expression)&&passageHistory(s,f)?.crossings===p.crossings)&&passageDesign(s,{name:p.name,appearance:p.appearance,route:p.route,...(p.ward?{ward:p.ward}:{}),...(p.applications?{applications:p.applications}:{})},f.scope)&&int(p.until,1,MAX)&&p.until-s.time<=180&&int(p.remaining,0,2)&&int(p.crossings,0,MAX);}
export function prepareCovenantPassage(s,a,targetId,t){
 const f=covenantField(s,t.location),p=f?.passage,n=f&&network(s,f.network),actor=s.actors[a];
 if(!p||!passageRoutes(p).includes(targetId)||!p.remaining||p.crossings===MAX||p.until<=s.time||!live(s,a)||actor.location!==t.location||!validPassage(s,f)||s.targets[targetId]!==t||s.targets[t.travel.requiresCompletion].progress>0||!operational(s,n,s.time+t.travel.seconds)||p.until-s.time<t.travel.seconds||covenantField(s,t.travel.to)?.network!==f.network)return null;
 const {requiresCompletion,...route}=t.travel,travel=prepareTravel(actor,{...t,travel:route},s);if(travel.reason)return null;
 return {...travel,covenantPassage:{region:regionAt(s,t.location),network:f.network,route:targetId,name:p.applications?.find(x=>x.route===targetId)?.name??p.name}};
}
export function consumeCovenantPassage(s,receipt){const f=s.covenantFields[receipt.region],p=f.passage;p.remaining--;p.crossings++;if(p.mission){const record=passageHistory(s,f);record.crossings++;record.routes[receipt.route]=(record.routes[receipt.route]??0)+1;}return {...receipt,remaining:p.remaining,crossings:p.crossings,...(p.mission?{manifestation:processionRoot(s,f.owner,p.mission),approvedDesign:p.mission,routeDemonstrations:passageHistory(s,f).routes[receipt.route]}:{})};}
export function covenantManifestationPresence(s,a,seconds=0){const m=s.covenant?.[a],f=covenantField(s,s.actors[a]?.location),p=f?.passage;if(!m||f?.owner!==a||!p?.remaining||p.until<=s.time||p.until-s.time<seconds||!validPassage(s,f)||m.integration!==f.network||!operational(s,network(s,f.network),s.time+seconds)||!m.cru)return null;const mature=p.crossings>0;return {foundation:p.name,control:mature?4:2,strainRelief:mature?2:1,outputPercent:mature?12:6,...(p.ward?{ward:p.ward}:{}),until:p.until};}
export function covenantField(s,loc){return s.covenantFields?.[regionAt(s,loc)];}
export function validateApexActor(s,a,l,m){const r=rank(s,a);if(l.maxGrade<15)return ![...keys,'personalProcessions'].some(k=>own(m,k));
 if(!validProcessions(s,a,l,m))return false;
 for(const [i,k] of keys.entries()){const scope=s.worldScopes?.[m[k]],kind=['region','world','realm'][i];if(own(m,k)?r<13+i||scope?.kind!==kind||!m.integration||!known(s,a,scope.fact):r>=13+i)return false;}
 if(r>=14&&!inScope(s,m.worldManifestation,m.sovereignScope)||r>=15&&!inScope(s,m.realmManifestation,m.worldManifestation))return false;
 return true;}
export function validateCovenantFields(s){
 for(const k of ['covenantFields','covenantSovereignPermissions'])if(own(s,k)&&!rec(s[k]))throw Error('invalid Covenant field registry');
 for(const [k,x] of Object.entries(s.covenantFields??{})){const n=network(s,x?.network),scope=s.worldScopes?.[x?.scope];
 if(!only(x,['owner','network','scope','mode','shelter','passage'])||own(x,'passage')&&!validPassage(s,x)||own(x,'shelter')&&(x.shelter!==true||x.mode!=='resonant')||s.worldScopes?.[k]?.kind!=='region'||!scope||!inScope(s,x.scope,k)||!n||n.owner!==x.owner||s.covenantLaws?.[n.law]?.maxGrade!==15||!n.state?.uses||rank(s,x.owner)<level[scope.kind]||!['resonant','silent'].includes(x.mode)||x.mode==='silent'&&scope.kind==='region')throw Error('invalid Covenant field');}
 for(const [k,d] of Object.entries(s.covenantSovereignPermissions??{})){const n=network(s,k);if(!n||s.covenantLaws?.[n.law]?.maxGrade!==15||!rec(d)||!n.state?.uses)throw Error('invalid sovereign permissions');
 for(const [j,x] of Object.entries(d)){const p=pact(s,j),t=effectTarget(s,x?.target,k);if(!n.pacts.includes(j)||!own(n.state.joined,j)||!only(x,['target','until','source'])||!t||x.source!==n.location||!int(x.until,1,p?.state?.until)||x.until-s.time>120)throw Error('invalid sovereign permission');}}
}
export const apexKinds=[...effects,'authorize-sovereignty','revoke-sovereignty'];
export function validateApexTarget(s,l,t){const p=t.covenant,k=p.kind,n=network(s,p.network),base=['law','kind','seconds','dc','network'];let ok=l.maxGrade===15&&n?.law===p.law&&p.seconds>=4;
 if(k==='authorize-sovereignty')ok=ok&&only(p,[...base,'target'])&&!!effectTarget(s,p.target,p.network)&&n.location===t.location;
 else if(k==='revoke-sovereignty')ok=ok&&only(p,base);
 else {const x=s.worldScopes?.[p.subject];ok=ok&&only(p,[...base,'subject','shelter','expression','foundation'])&&(!own(p,'foundation')||k==='assert-spirit-domain'&&own(p,'expression')&&processionRevision(s,p))&&(!own(p,'expression')||k==='assert-spirit-domain'&&!!l.refinementLaw&&passageDesign(s,p.expression,p.subject))&&(!own(p,'shelter')||p.shelter===true&&k!=='unmake-resonance')&&p.seconds>=12&&!!x&&scopeContains(s,p.subject,t.location)&&n.location===t.location&&(k==='assert-spirit-domain'?x.kind==='region':k==='manifest-world-covenant'?x.kind==='world':k==='manifest-realm-covenant'?x.kind==='realm':x.kind!=='region');}
 if(!ok)throw Error('invalid apex Covenant target');}
function contested(s,a,scope,end){const leaves=scopeLeaves(s,scope);let dc=12+(s.worldScopes[scope].resistance??0);const rivals=new Set();
 for(const k of leaves){const x=s.covenantFields?.[k];dc=Math.max(dc,12+(s.worldScopes[k].resistance??0));if(x&&x.owner!==a&&operational(s,network(s,x.network),end)){rivals.add(x.owner);dc=Math.max(dc,15+3*(rank(s,x.owner)-12)+(s.worldScopes[k].resistance??0)+covenantAuthorityResistance(s,x.owner));}}
 return {dc:dc+Math.min(4,Math.max(0,rivals.size-1)),rivals:[...rivals].sort()};}
export function prepareApexCovenant(s,q,t,l,m,plan,spend,certain,ready){
 const a=q.actorId,p=plan.p,k=p.kind,r=rank(s,a),n=network(s,p.network),end=s.time+plan.action.seconds,bad={reason:'covenant-capability'},gate=v=>r>=v-1&&(r>=v||ready(l,m,v)),j=n?.pacts.find(k=>pact(s,k)?.spirit===a),d=s.covenantSovereignPermissions?.[p.network];
 if(l.maxGrade!==15||!n||!known(s,a,n.fact))return bad;
 if(k==='revoke-sovereignty')return j&&own(d,j)?certain({sovereignNetwork:p.network,revokeSovereign:j}):bad;
 if(!operational(s,n,end)||t.location!==n.location)return bad;
 if(k==='authorize-sovereignty'){const target=effectTarget(s,p.target,p.network);if(!j||!target||rank(s,n.owner)<12||!known(s,a,s.worldScopes[target.covenant.subject]?.fact)||d?.[j]?.until>s.time||s.time>MAX-plan.action.seconds-120)return bad;
 const until=Math.min(end+120,...n.pacts.map(k=>pact(s,k).state.until));if(until<end+target.covenant.seconds)return bad;
 return spend(10,3,{sovereignNetwork:p.network,sovereignPermit:{j,target:p.target,until,source:n.location},action:{...plan.action,cost:5}});}
 const scope=p.subject,x=s.worldScopes?.[scope],leaves=scopeLeaves(s,scope),silent=k==='unmake-resonance',nGrade=x&&level[x.kind];
 if(a!==n.owner||m.integration!==p.network||s.targets[q.targetId]!==t||!x||!known(s,a,x.fact)||!leaves.length||!gate(nGrade)||silent&&r<nGrade||typeof q.targetId!=='string'||!n.pacts.every(j=>d?.[j]?.target===q.targetId&&d[j].until>=end&&d[j].source===n.location))return bad;
 if(x.kind==='world'&&(!m.sovereignScope||!inScope(s,scope,m.sovereignScope))||x.kind==='realm'&&(!m.worldManifestation||!inScope(s,scope,m.worldManifestation)||Object.keys(s.worldScopes).filter(k=>s.worldScopes[k].parent===scope&&scopeLeaves(s,k).length).length<2))return bad;
 if(p.expression&&(s.embodiedAscension!==true||r<13||!passageDesign(s,p.expression,scope)||!passageRoutes(p.expression).every(key=>known(s,a,s.targets[key].travel.knowledge??x.fact))||s.time>MAX-plan.action.seconds-180||leaves.some(k=>{const f=s.covenantFields?.[k];return f?.passage?.remaining&&f.passage.until>s.time;})))return bad;
 if(!silent&&!p.expression&&leaves.every(k=>{const f=s.covenantFields?.[k];return f?.owner===a&&f.mode==='resonant'&&f.scope===scope&&f.network===p.network&&!!f.shelter===!!p.shelter&&(!p.expression||samePassage(f.passage,p.expression)&&f.passage.remaining&&f.passage.until>s.time);})||silent&&leaves.every(k=>s.covenantFields?.[k]?.mode==='silent'))return bad;
 const c=contested(s,a,scope,end),cost=x.kind==='region'?36:x.kind==='world'?46:58;
 const previous=s.covenantFields?.[scope],root=p.foundation??q.targetId,remembered=m.personalProcessions?.[root],legacy=previous?.owner===a&&previous.network===p.network&&!previous.passage?.mission&&samePassage(previous.passage,p.expression)?previous.passage:null;
 const crossings=remembered?.crossings??legacy?.crossings??0;
 if(p.expression&&(crossings===MAX||p.foundation&&(!processionRevision(s,p)||!remembered?.crossings)))return bad;
 return spend((silent?cost+4:cost)+(p.expression?12+4*(p.expression.applications?.length??0)+(p.expression.ward?8:0):0),(x.kind==='region'?10:x.kind==='world'?14:18)+(p.expression?2:0),{sovereignNetwork:p.network,consumeSovereign:true,fieldEffect:{scope,mode:silent?'silent':'resonant',regions:leaves,rivals:c.rivals,...(p.shelter?{shelter:true}:{}),...(p.expression?{passage:{...p.expression,until:Math.min(end+180,...n.pacts.map(k=>pact(s,k).state.until)),remaining:2,crossings,mission:q.targetId}}:{})},proof:!silent&&r===nGrade-1?proofs[nGrade-13]:null,modifier:plan.modifier+12+2*(r-12),action:{...plan.action,cost:x.kind==='region'?18:x.kind==='world'?28:40,dc:Math.max(plan.action.dc,c.dc)}});
}
export function consumeSovereignPermission(s,p){if(p.consumeSovereign)delete s.covenantSovereignPermissions[p.sovereignNetwork];}
export function applyApexCovenant(s,a,m,p){
 if(p.leave&&own(s.covenantSovereignPermissions,p.networkId))delete s.covenantSovereignPermissions[p.networkId];
 if((p.withdraw||p.settle)&&p.pactId)for(const [k,n] of Object.entries(s.covenantNetworks??{}))if(n.pacts.includes(p.pactId)&&own(s.covenantSovereignPermissions,k))delete s.covenantSovereignPermissions[k];
 if(p.revokeSovereign)delete s.covenantSovereignPermissions[p.sovereignNetwork][p.revokeSovereign];
 if(p.sovereignPermit){const {j,...x}=p.sovereignPermit,d=(s.covenantSovereignPermissions??={});(d[p.sovereignNetwork]??={})[j]=x;}
 if(p.fieldEffect){const x=p.fieldEffect,d=s.covenantFields??={};if(x.passage?.mission){const records=m.personalProcessions??={},mission=x.passage.mission,root=processionRoot(s,a,mission),record=records[root]??={crossings:x.passage.crossings,routes:{}};if(root!==mission&&!(record.designs??=[]).includes(mission))record.designs.push(mission);}for(const k of x.regions)d[k]={owner:a,network:p.sovereignNetwork,scope:x.scope,mode:x.mode,...(x.shelter?{shelter:true}:{}),...(x.passage?{passage:structuredClone(x.passage)}:{})};if(p.proof)m[keys[proofs.indexOf(p.proof)]]=x.scope;}
}
export function apexCovenantView(s,a,l,m){const loc=s.actors[a].location,region=regionAt(s,loc),field=covenantField(s,loc);
 return {...(covenantManifestationPresence(s,a)?{activeManifestationPresence:covenantManifestationPresence(s,a)}:{}),...(m?.personalProcessions?{personalProcessions:Object.entries(m.personalProcessions).map(([mission,record])=>({mission,...structuredClone(processionMission(s,a,mission).expression),...structuredClone(record),approvedDesigns:(record.designs??[]).map(id=>({mission:id,...structuredClone(processionMission(s,a,id).expression)})),active:field?.owner===a&&!!field.passage?.mission&&processionRoot(s,a,field.passage.mission)===mission&&!!covenantManifestationPresence(s,a)}))}:{}),...(field?{localResonance:{region,mode:field.mode,...(known(s,a,s.worldScopes[region].fact)?{source:field.scope}: {})}}:{}),...(l?.maxGrade===15?{sovereignFields:Object.entries(s.covenantFields??{}).filter(([,x])=>x.owner===a).map(([region,x])=>({region,...x})),sovereignPermissions:Object.entries(s.covenantSovereignPermissions??{}).filter(([k])=>{const n=network(s,k);return n.owner===a||n.pacts.some(j=>pact(s,j).spirit===a);}).map(([network,permissions])=>({network,permissions:structuredClone(permissions)}))}:{})};}

// Autonomous spirits consider currently meaningful scope proposals. This is
// an agency decision filter, not a new restriction on the native permission law.
export function sovereignConsentRelevant(s,authorization){
 const p=authorization?.covenant;
 if(p?.kind!=='authorize-sovereignty')return true;
 const n=network(s,p.network),t=effectTarget(s,p.target,p.network),m=s.covenant?.[n?.owner],l=m&&s.covenantLaws[m.law],scope=t?.covenant.subject,x=s.worldScopes?.[scope],g=x&&level[x.kind];
 if(!n||!m||!l||!g||m.integration!==p.network||!known(s,n.owner,x.fact))return false;
 const r=rank(s,n.owner),silent=t.covenant.kind==='unmake-resonance',leaves=scopeLeaves(s,scope);
 if(r<g-1||r===g-1&&(!apexCovenantReady(l,m,g)||m.study[apexPrinciples[g-13]]!==(l.studyRequirements?.[apexPrinciples[g-13]]??l.study))||silent&&r<g||!leaves.length)return false;
 if(x.kind==='world'&&(!m.sovereignScope||!inScope(s,scope,m.sovereignScope))||x.kind==='realm'&&(!m.worldManifestation||!inScope(s,scope,m.worldManifestation)||Object.keys(s.worldScopes).filter(k=>s.worldScopes[k].parent===scope&&scopeLeaves(s,k).length).length<2))return false;
 // A previously established lower scope is not an automatic request to
 // overwrite a broader field. Reconsider only a genuine upcoming proof,
 // a lost/silent field, or an explicitly proposed silent manifestation.
 if(t.covenant.expression)return (!t.covenant.foundation||processionRevision(s,t.covenant)&&!!m.personalProcessions?.[t.covenant.foundation]?.crossings)&&r>=13&&s.embodiedAscension===true&&!!l.refinementLaw&&passageDesign(s,t.covenant.expression,scope)&&!leaves.some(k=>{const p=s.covenantFields?.[k]?.passage;return p?.remaining&&p.until>s.time;});
 if(!silent&&r>=g&&leaves.every(k=>s.covenantFields?.[k]?.owner===n.owner&&s.covenantFields[k].mode==='resonant'&&!!s.covenantFields[k].shelter===!!t.covenant.shelter))return false;
 return !silent||leaves.some(k=>s.covenantFields?.[k]?.mode!=='silent');
}


// An earned, jointly established field supports the wielder's own
// defensive resonance. This spends only personal CRU and strain; it
// does not invoke a spirit, debit a pact or reuse a sovereign permission.
function covenantProtection(s,a,channel,t={},seconds=0){
 const m=s.covenant?.[a],l=s.covenantLaws?.[m?.law],loc=s.actors[a]?.location,f=covenantField(s,loc);
 const presence=covenantManifestationPresence(s,a,seconds);if(s.embodiedAscension!==true||channel!=='spiritual'&&presence?.ward!==channel||!l||rank(s,a)<13||f?.owner!==a||f.mode!=='resonant'||!operational(s,network(s,f.network),s.time+seconds)||m.integration!==f.network)return null;
 const links=m.open.filter(k=>l.positions[k]?.group==='link').length;
 const available=Math.max(0,m.cru-(t.committedContactCRU??0)),strain=Math.max(0,l.maxStrain-m.strain-(t.committedContactCovenantStrain??0));
 const flow=covenantAscension(s,l,m),efficiency=Math.floor(Math.sqrt(flow))*(presence?.ward===channel&&f.passage.crossings>0?2:1);
 return {m,f,efficiency,capacity:Math.min(Math.floor(links/4)*flow,available*2*efficiency,strain*12*efficiency)};
}
export function covenantProtectionCapacity(s,a,channel){return covenantProtection(s,a,channel)?.capacity||(covenantField(s,s.actors[a]?.location)?.mode!=='silent'?personalGuardian(s,a,channel)?.capacity??0:0);}
// The established jointly held field may contest spiritual delivery while
// its actual pact network remains operational for the whole application.
// Pressure is bounded like other native fields, not an additional ward or
// independent spirit attack. A depleted personal conduit cannot exert it.
export function covenantFieldPressure(s,a,seconds,channel='spiritual'){
 const p=covenantProtection(s,a,channel,{},seconds);if(!p?.capacity)return 0;
 const l=s.covenantLaws[p.m.law];
 return Math.floor((rank(s,a)-10)*(l.maxStrain-p.m.strain)/l.maxStrain);
}
export function protectCovenantExposure(s,a,t,physical,success){
 const key=success?'onSuccess':'onFailure',e=physical?.[key];
 if(!t.combatImpact||t.location!==s.actors[a]?.location||!e?.damage)return {plan:physical};
 let p=covenantProtection(s,a,e.damageKind,t),protector=a;
 // A prepaid local guardian is a single alternative to an unfunded
 // sovereign ward, not an extra stacked shield or a second spirit action.
 if(!p?.capacity&&covenantField(s,t.location)?.mode!=='silent'){
  const g=personalGuardian(s,a,e.damageKind);
  if(g){const absorbed=Math.min(e.damage,g.capacity);s.covenantPacts[g.pact].state.guardian.remaining--;
   return {plan:{...physical,[key]:{...e,damage:e.damage-absorbed,...(absorbed===e.damage?{injury:undefined,fatal:false}:{})}},report:{absorbed,cruSpent:0,strain:0,manifestation:g.name,guardian:true,pact:g.pact,spirit:g.spirit,remaining:g.remaining-1}};}
 }
 if(!p?.capacity){const f=covenantField(s,t.location),owner=f?.owner;if(f?.shelter&&owner!==a&&live(s,a)&&live(s,owner)&&scopeContains(s,f.scope,t.location)&&covenantField(s,s.actors[owner].location)?.network===f.network){p=covenantProtection(s,owner,e.damageKind);protector=owner;}}
 if(!p?.capacity)return {plan:physical};
 const {m,f,efficiency}=p,absorbed=Math.min(e.damage,p.capacity);
 const cru=Math.ceil(absorbed/(2*efficiency)),stress=Math.ceil(absorbed/(12*efficiency));
 m.cru-=cru;m.strain+=stress;
 return {plan:{...physical,[key]:{...e,damage:e.damage-absorbed,...(absorbed===e.damage?{injury:undefined,fatal:false}:{})}},report:{absorbed,cruSpent:cru,strain:stress,scope:f.scope,...(protector!==a?{protector,shelter:true}:{}),...(f.passage?.ward===e.damageKind?{manifestation:f.passage.name}:{})}};
}
