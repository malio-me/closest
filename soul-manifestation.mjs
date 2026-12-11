import {apexAuthority} from './soul-apex.mjs';
// SC-01 candidate manifestations: local presences share one actor, resource pool and clock.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const pos=x=>Number.isSafeInteger(x)&&x>0&&x<=1000000;
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
// Personal spiritual resonance: each hostile link is earned by actual
// spiritual contact, and a later contact divides one finite pressure
// among the linked souls. No copied HP hit, second action or cloned soul.
const label=(x,n)=>typeof x==='string'&&x.trim().length>0&&x.length<=n;
const living=(s,a)=>s.actors[a]?.living?.health.hp>0&&!s.lifecycles?.[a]?.death;
const functional=m=>m?.coherence>0&&m.integrity>0&&m.consciousness>0;
const design=x=>only(x,['id','owner','name','appearance'])&&id(x.id)&&id(x.owner)&&label(x.name,80)&&label(x.appearance,240);
export const chorusKind='manifest-soul-chorus',chorusDevelopmentKind='develop-soul-chorus',chorusReleaseKind='release-soul-chorus';
export const chorusKinds=[chorusKind,chorusDevelopmentKind,chorusReleaseKind];
const applicationDesign=x=>only(x,['id','name','mode'])&&id(x.id)&&label(x.name,80)&&['focus','dispersion'].includes(x.mode);
const releaseDesign=x=>only(x,['id','owner','link'])&&id(x.id)&&id(x.owner)&&(!own(x,'link')||id(x.link)&&x.link!==x.owner);
const developmentDesign=x=>only(x,['id','owner','application'])&&id(x.id)&&id(x.owner)&&applicationDesign(x.application);
export function chorusApplication(s,a,key,application){return s.souls?.[a]?.manifestations?.personalChoruses?.[key]?.applications?.[application]??null;}
export function soulManifestationPresence(s,a,seconds=0){
 const m=s.souls?.[a],c=m?.manifestations?.chorus;
 if(!c||!activeSoulChorus(s,a,c.id,seconds))return null;
 const x=m.manifestations.personalChoruses[c.id],mature=x.contacts>0,condition=Math.min(100,m.coherence,m.integrity,m.consciousness),methods=Object.values(x.applications??{}),focus=methods.some(v=>v.mode==='focus'&&v.contacts>0),dispersion=methods.some(v=>v.mode==='dispersion'&&v.contacts>0),links=c.links.filter(b=>linked(s,a,b,c)).length;
 return {foundation:c.id,control:Math.floor((focus?8:mature?5:3)*condition/100),outputPercent:Math.floor((mature?12+links*5:8)*condition/100),spiritualEvasion:Math.floor((dispersion?8+links:mature?4:2)*condition/100),until:c.until};
}
export function validateChorusTarget(s,l,p){if(!l.refinementLaw||!l.manifestation||!only(p,['law','kind','seconds','cost','dc','su','expression'])||p.su!==(p.kind===chorusReleaseKind?2:p.kind===chorusDevelopmentKind?8:18)||p.cost!==0||p.seconds<3||!(p.kind===chorusReleaseKind?releaseDesign(p.expression):p.kind===chorusDevelopmentKind?developmentDesign(p.expression):design(p.expression))||s.souls?.[p.expression.owner]?.law!==p.law)throw Error('invalid personal Soul chorus');}
function validateChoruses(s,a,l,m,d){if(!own(d,'personalChoruses'))return !own(d,'chorus');if(!s.embodiedAscension||!l.refinementLaw||m.proofs.length<12||!rec(d.personalChoruses)||!Object.keys(d.personalChoruses).length)return false;
 for(const [k,x] of Object.entries(d.personalChoruses))if(!id(k)||!only(x,['name','appearance','contacts','transmissions','applications'])||!label(x.name,80)||!label(x.appearance,240)||!Number.isSafeInteger(x.contacts)||x.contacts<0||!Number.isSafeInteger(x.transmissions)||x.transmissions<0||own(x,'applications')&&(!rec(x.applications)||!Object.keys(x.applications).length||x.contacts<1||!Object.entries(x.applications).every(([key,v])=>id(key)&&only(v,['name','mode','contacts'])&&label(v.name,80)&&['focus','dispersion'].includes(v.mode)&&Number.isSafeInteger(v.contacts)&&v.contacts>=0&&v.contacts<=x.contacts)))return false;
 const c=d.chorus;return !own(d,'chorus')||only(c,['id','location','until','links'])&&own(d.personalChoruses,c.id)&&id(c.location)&&Number.isSafeInteger(c.until)&&c.until>0&&c.until-s.time<=l.manifestation.duration&&Array.isArray(c.links)&&c.links.length<=3&&new Set(c.links).size===c.links.length&&c.links.every(b=>b!==a&&own(s.souls,b)&&own(s.actors,b));}
export function activeSoulChorus(s,a,key,seconds=0){const m=s.souls?.[a],d=m?.manifestations,c=d?.chorus;if(!m||!living(s,a)||!functional(m)||c?.id!==key||!active(s,a,c,seconds)||!active(s,a,d.domain,seconds)||c.until!==d.domain.until)return null;return c;}
// A successfully formed native Soul Ward closes currently established hostile
// resonance links. It does not erase the attacker's learned manifestation,
// refund prior pressure or prevent a later real damaging contact from linking.
export function severChorusLinks(s,a){
 let count=0;
 for(const [owner,m] of Object.entries(s.souls??{})){
  const c=m.manifestations?.chorus;
  // A bearer can close its own latent link even while the source is away.
  if(!c?.links.includes(a)||c.until<=s.time||c.until!==m.manifestations?.domain?.until)continue;
  c.links=c.links.filter(id=>id!==a);count++;
 }
 return count;
}
export function prepareChorus(s,a,l,m,p){const x=p.expression,d=m.manifestations,prior=d?.personalChoruses?.[x.id],bad={reason:'soul-capability'};if(p.kind===chorusReleaseKind){const c=activeSoulChorus(s,a,x.id,p.seconds);return s.embodiedAscension===true&&l.refinementLaw&&x.owner===a&&c&&(!own(x,'link')||c.links.includes(x.link))?null:bad;}if(p.kind===chorusDevelopmentKind)return s.embodiedAscension===true&&l.refinementLaw&&m.proofs.length>=12&&living(s,a)&&functional(m)&&x.owner===a&&prior?.contacts>0&&!own(prior.applications,x.application.id)?null:bad;
 if(s.embodiedAscension!==true||!l.refinementLaw||m.proofs.length<12||!living(s,a)||!functional(m)||x.owner!==a||!active(s,a,d?.domain,p.seconds+1)||d.chorus?.until>s.time||prior&&(prior.name!==x.name||prior.appearance!==x.appearance))return bad;return null;}
export function applyChorus(s,a,m,p){const d=m.manifestations,x=p.expression,records=d.personalChoruses??={};if(p.kind===chorusReleaseKind){const c=d.chorus,released=own(x,'link')?[x.link]:[...c.links];if(own(x,'link'))c.links=c.links.filter(b=>b!==x.link);else delete d.chorus;return {id:x.id,released,dismissed:!own(x,'link'),remaining:d.chorus?.links.length??0};}if(p.kind===chorusDevelopmentKind){const v=x.application;(records[x.id].applications??={})[v.id]={name:v.name,mode:v.mode,contacts:0};return;}
 records[x.id]??={name:x.name,appearance:x.appearance,contacts:0,transmissions:0};d.chorus={id:x.id,location:s.actors[a].location,until:d.domain.until,links:[]};}
const linked=(s,a,b,c)=>b!==a&&living(s,b)&&s.actors[b].location===c.location&&s.souls[b]?.integrity>0&&s.souls[b]?.consciousness>0&&(()=>{const x=s.actors[a].combatCoordinates,y=s.actors[b].combatCoordinates;return !x&&!y||!!x&&!!y&&Math.hypot(x.x-y.x,x.y-y.y)<=30;})();
// The same native link geometry governs potential secondary exposure and
// actual transmission. This query never establishes a link or deals damage.
const echoRecipients=(s,a,b,c,mode)=>mode!=='focus'&&c.links.includes(b)?c.links.filter(v=>v!==b&&linked(s,a,v,c)).sort():[];
export function chorusEchoRecipients(s,a,b,key,application,seconds=0){
 const c=activeSoulChorus(s,a,key,seconds);
 if(!c||!linked(s,a,b,c))return [];
 const method=application?chorusApplication(s,a,key,application):null;
 if(application&&!method)return [];
 return echoRecipients(s,a,b,c,method?.mode);
}
export function planChorusContact(s,a,b,key,pressure,application){const m=s.souls?.[a],d=m?.manifestations,c=d?.chorus;if(!c||c.id!==key||!living(s,a)||!functional(m)||c.location!==s.actors[a].location||c.until<s.time||c.until!==d.domain?.until||d.domain.location!==c.location||!linked(s,a,b,c)||!Number.isSafeInteger(pressure)||pressure<1)return null;const x=s.souls[a].manifestations.personalChoruses[key];if(x.contacts===Number.MAX_SAFE_INTEGER||x.transmissions===Number.MAX_SAFE_INTEGER)return null;
 const method=application?x.applications?.[application]:null;if(application&&!method||method?.contacts===Number.MAX_SAFE_INTEGER)return null;
 const others=echoRecipients(s,a,b,c,method?.mode),share=others.length?Math.floor(pressure*(method?.mode==='dispersion'?0.75:0.5)/others.length):0;
 return {c,x,primary:pressure-share*others.length,others:share?others.map(actorId=>({actorId,pressure:share})):[],...(method?{method,application}:{})};}
export function witnessChorusContact(plan,b,report){if(report.coherenceDelta>=0&&report.integrityDelta>=0)return;plan.x.contacts++;if(plan.method)plan.method.contacts++;if(!plan.c.links.includes(b)&&plan.c.links.length<3)plan.c.links.push(b);}
export const manifestationStages=['projection','incarnation','multiplicity','dominion'];
export const manifestationKinds=['project-soul','incarnate-soul','split-soul','raise-soul-domain'];
export const manifestationConfig=()=>({costs:[6,8,10,12],duration:30,authority:4});
export function validateManifestationLaw(l){const d=l.manifestation;if(d===undefined)return;if(!only(d,['costs','duration','authority'])||!Array.isArray(d.costs)||d.costs.length!==4||!d.costs.every(pos)||!pos(d.duration)||!pos(d.authority)||d.authority>100)throw Error('invalid soul manifestation law');}
const active=(s,a,p,seconds=0)=>!!p&&p.location===s.actors[a].location&&p.until>s.time&&p.until-s.time>=seconds;
const anchor=(m,k)=>typeof k==='string'&&k.startsWith('anchor-')&&m.open.includes(k);
export function manifestationEvidence(m,i){return m.manifestations?.trials.includes(manifestationStages[i])===true;}
export function validateManifestationState(s,a,l,m){const d=m.manifestations,r=m.proofs.length;if(d===undefined){if(r>8||m.authority!==0)throw Error('missing soul manifestation');return;}if(!l.manifestation||!m.open.includes('veil-1')||!only(d,['trials','projection','incarnation','split','domain','personalChoruses','chorus','personalVessels','vessel','parallelVessel'])||!validateChoruses(s,a,l,m,d)||!Array.isArray(d.trials)||!d.trials.length||d.trials.length>4||!d.trials.every((k,i)=>k===manifestationStages[i]&&r>=8+i)||m.authority!==apexAuthority(l,m))throw Error('invalid soul manifestation state');
 for(const [i,k] of ['projection','incarnation','split','domain'].entries()){const p=d[k];if(p===undefined){if(d.trials.length>i)throw Error('missing soul presence');continue;}if(d.trials.length<=i||!only(p,i===3?['location','until']:['location','until','anchor'])||!id(p.location)||!Number.isSafeInteger(p.until)||p.until<1||p.until-s.time>l.manifestation.duration||i<3&&!anchor(m,p.anchor))throw Error('invalid soul presence');}}
export function validateManifestationTarget(l,p){const i=manifestationKinds.indexOf(p.kind);if(!l.manifestation||p.su!==l.manifestation.costs[i]||(i===3?own(p,'subject'):typeof p.subject!=='string'||!/^anchor-(?:[1-9]|[1-9][0-9]|1[0-3][0-9]|14[0-4])$/.test(p.subject)))throw Error('invalid soul manifestation target');}
export function prepareManifestation(s,a,l,m,p){const i=manifestationKinds.indexOf(p.kind),d=m.manifestations??{},k=['projection','incarnation','split','domain'][i],bad={reason:'soul-capability'},r=m.proofs.length;
 if(r<8+i||i<3&&!anchor(m,p.subject)||s.time>Number.MAX_SAFE_INTEGER-p.seconds-l.manifestation.duration)return bad;
 if(active(s,a,d[k]))return {reason:'soul-presence-active'};
 if(i<3&&['projection','incarnation','split'].some(x=>x!==k&&active(s,a,d[x],p.seconds)&&d[x].anchor===p.subject))return bad;
 if(i===0&&!m.open.includes('veil-1'))return bad;
 if(i===1&&(!active(s,a,d.projection,p.seconds)||d.projection.anchor===p.subject))return bad;
 if(i===2&&(!active(s,a,d.projection,p.seconds)||!active(s,a,d.incarnation,p.seconds)||[d.projection.anchor,d.incarnation.anchor].includes(p.subject)))return bad;
 if(i===3&&(!active(s,a,d.incarnation,p.seconds)||!active(s,a,d.split,p.seconds)||d.incarnation.anchor===d.split.anchor))return bad;
 return null;
}
export function applyManifestation(s,a,l,m,p){const i=manifestationKinds.indexOf(p.kind),d=m.manifestations??={trials:[]};if(d.trials.length===i)d.trials.push(manifestationStages[i]);d[['projection','incarnation','split','domain'][i]]={location:s.actors[a].location,until:s.time+l.manifestation.duration,...(i<3?{anchor:p.subject}:{})};}
export function manifestationAccess(s,a,m,r,seconds){if(!r.form)return {modifier:0};const d=m.manifestations??{},p=d[r.form];if(!active(s,a,p,seconds))return {reason:'soul-presence-inactive'};return {modifier:r.form==='domain'?m.authority:0};}
export function validateManifestationAccess(l,r){const i=['projection','incarnation','split','domain'].indexOf(r.form);if(r.form!==undefined&&(!l.manifestation||i<0||r.minimum<9+i))throw Error('invalid soul manifestation access');}
export function manifestationView(s,a,m){const d=m.manifestations;if(!d)return {};return {...(soulManifestationPresence(s,a)?{activeManifestationPresence:soulManifestationPresence(s,a)}:{}),...(d.personalChoruses?{personalChoruses:Object.entries(d.personalChoruses).map(([id,x])=>({id,...structuredClone(x),...(d.chorus?.id===id?{presence:{...structuredClone(d.chorus),active:!!activeSoulChorus(s,a,id)}}:{})}))}:{}),...(d.personalVessels?{personalVessels:Object.entries(d.personalVessels).map(([method,x])=>{const candidates=[d.vessel,d.parallelVessel].filter(v=>v?.method===method),ready=v=>!!v.remaining&&v.until>s.time&&(v.embodied||v.location===s.actors[a].location),v=candidates.find(ready)??candidates.sort((a,b)=>b.until-a.until)[0];return {method,...structuredClone(x),...(v?{presence:{...structuredClone(v),active:living(s,a)&&functional(m)&&ready(v)}}:{})};})}:{}),manifestations:Object.fromEntries(['projection','incarnation','split','domain'].filter(k=>d[k]).map(k=>[k,{...d[k],active:active(s,a,d[k])}]))};}
