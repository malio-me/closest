import {sacredUses} from './mysticism-refinement.mjs';
import {naturalAccess} from './species.mjs';
import {innateMystic,mysticCapacityBonus} from './mysticism-identity.mjs';
import {linkedSanctumAt} from './mysticism-apex.mjs';
import {domainAt} from './mysticism-advanced.mjs';
// Candidate middle Consecrations: finite sacred embodiment, scoped authority and local sanctification.
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b,MAX=Number.MAX_SAFE_INTEGER;
const grade=m=>m?.proofs?.length??0,live=(s,a)=>!!s.actors[a]?.living&&s.actors[a].living.health.hp>0&&!s.lifecycles?.[a]?.death;
const known=(s,a,f)=>s.actors[a]?.knowledge.includes(f),mFor=(s,a)=>s.mysticism?.[a],siteFor=(s,k)=>s.mysticismSites?.[k];
const active=(x,s,n=0)=>!!x&&x.remaining>0&&x.until>s.time&&x.until-s.time>=n;
export const middleNames=['Sacred Vessel','Divine Manifestation','Divine Legate','Sanctification'];
export const middlePurposes=['vessel','manifestation','legate','sanctification'];
export const middleKinds=['form-vessel','manifest','dismiss-manifestation','sanctify','revoke-authority'];
export const middleModes=['manifestation','legate','sanctified'];
export function withMiddleMysticism(l){if(l.maxConsecration!==4||own(l,'middle'))throw Error('invalid Mysticism middle builder');return {...structuredClone(l),name:'Divine Mysticism middle candidate',maxConsecration:8,middle:{manifestSeconds:180,manifestUses:3,sanctifySeconds:240,sanctifyUses:4}};}
export function validMiddleLaw(l){return l.maxConsecration===4?!own(l,'middle'):[8,12,16,18].includes(l.maxConsecration)&&only(l.middle,['manifestSeconds','manifestUses','sanctifySeconds','sanctifyUses'])&&int(l.middle.manifestSeconds,10,3600)&&int(l.middle.manifestUses,1,12)&&int(l.middle.sanctifySeconds,10,3600)&&int(l.middle.sanctifyUses,1,12)&&l.capacity>=12;}
const siteMatches=(s,m,k)=>{const v=siteFor(s,k);return !!v&&v.law===m.law&&v.patron===m.patron;};
function missionMatches(s,a,site,target){const t=s.targets[target];return !!t&&t.context?.actorId===a&&t.mysticismUse?.site===site&&t.mysticismUse?.mode==='legate';}
const naturalSanctuary=(s,a,l,m)=>grade(m)>=6&&innateMystic(s,a,l,'crown-of-the-boundless-sanctuary','sanctuary');
// The Sanctuary Crown can embody an existing vessel at another known shrine
// of the same patron, but each manifestation still needs its own local grant.
const vesselAt=(s,a,l,m,site)=>m.vessel?.site===site||!!m.vessel&&grade(m)>=5&&innateMystic(s,a,l,'crown-of-the-boundless-sanctuary','sanctuary');
// A personal embodiment is a specific patron-approved design, not a
// general permission to invent a new capability after assent.
const passageForm=x=>only(x,['owner','name','appearance','capability','evolves','route','channel'])&&typeof x.owner==='string'&&typeof x.name==='string'&&x.name.trim().length>0&&x.name.length<=80&&typeof x.appearance==='string'&&x.appearance.trim().length>0&&x.appearance.length<=240&&(x.capability==='radiance'?['magical','spiritual'].includes(x.channel)&&!own(x,'evolves')&&!own(x,'route'):!own(x,'channel')&&(['swim-current','climb-rock'].includes(x.capability)&&!own(x,'evolves')&&!own(x,'route')||x.capability==='bridge'&&typeof x.evolves==='string'&&typeof x.route==='string'));
function bridgeDesign(s,p){
 const x=p.expression,parent=s.targets[x.evolves]?.mysticism,t=s.targets[x.route],r=t?.travel;
 return parent?.kind==='manifest'&&parent.law===p.law&&parent.site===p.site&&passageForm(parent.expression)&&parent.expression.owner===x.owner&&['swim-current','climb-rock'].includes(parent.expression.capability)&&!!r?.requiresCompletion&&!r.natural&&!r.rift&&!t.secret&&!t.dimensionalGateAccess&&!t.opportunity&&Object.keys(t).every(k=>['location','progress','travel'].includes(k))&&!!r.knowledge;
}
function bridgeReady(s,a,l,m,p){
 if(p.expression.capability!=='bridge')return true;
 const x=p.expression;
 return (grade(m)>=7||grade(m)>=6&&innateMystic(s,a,l,'seraphic-incarnation-bloodline','manifestation'))&&known(s,a,s.targets[x.route].travel.knowledge)&&Object.values(s.history??{}).some(h=>h.result?.success&&h.result.movement?.sacredTraversal?.mission===x.evolves);
}
export function personalSacredMission(s,a,k,id){
 const t=s.targets[id],p=t?.mysticism,l=s.mysticismLaws?.[p?.law];
 return !!l?.refinementLaw&&s.embodiedAscension===true&&p.kind==='manifest'&&p.site===k&&passageForm(p.expression)&&p.expression.owner===a&&mFor(s,a)?.law===p.law&&!t.secret&&(p.expression.capability!=='bridge'||bridgeDesign(s,p));
}
// A personal radiance is a portable, channel-bound projected expression.
 // It uses the ordinary strike owner and one existing manifestation use;
 // neither an arbitrary authored reach nor a new resource is granted.
export function sacredRadiance(s,a,mission,seconds=0){
 const m=mFor(s,a),v=m?.manifestation,x=s.targets[mission]?.mysticism?.expression;
 if(!v||v.mission!==mission||x?.capability!=='radiance'||grade(m)<6||!active(v,s,seconds)||!live(s,a)||!live(s,m.patron)||!personalSacredMission(s,a,v.site,mission))return null;
 return {mission,name:x.name,channel:x.channel,reach:60,site:v.site};
}
export function validSacredRadianceUse(s,p,t){
 const x=s.targets[p.embodiment]?.mysticism?.expression,c=t.combat,a=t.context?.actorId;
 return s.embodiedAscension===true&&p.mode==='manifestation'&&typeof p.embodiment==='string'&&x?.capability==='radiance'&&personalSacredMission(s,a,p.site,p.embodiment)&&mFor(s,a)?.law===p.law&&c?.kind==='strike'&&c.damageKind===x.channel&&c.reach===60&&c.scaling==='native'&&!c.weapon&&!own(p,'focus')&&!t.secret&&!t.physical&&t.context.successFacts.length===0;
}
export function prepareSacredTraversal(s,a,t){
 const m=mFor(s,a),v=m?.manifestation,r=t.travel,x=s.targets[v?.mission]?.mysticism?.expression,actor=s.actors[a];
 if(!r||t.secret||r.rift||t.dimensionalGateAccess||t.opportunity||!r.knowledge||!known(s,a,r.knowledge)||actor?.location!==t.location||grade(m)<6||!v?.mission||!active(v,s,r.seconds)||!live(s,a)||!live(s,m.patron)||!personalSacredMission(s,a,v.site,v.mission))return null;
 if(x.capability==='bridge'){
  if(s.targets[x.route]!==t||!r.requiresCompletion||s.targets[r.requiresCompletion]?.progress!==0||actor.living.health.injuries.some(i=>i.blocks?.includes('movement')))return null;
  return {mission:v.mission,name:x.name,capability:x.capability,route:x.route};
 }
 if(!r.natural?.length||r.requiresCompletion||!r.natural.includes(x.capability)||naturalAccess(actor.living,[x.capability],s)||!r.natural.filter(k=>k!==x.capability).every(k=>naturalAccess(actor.living,[k],s)))return null;
 const blocked=x.capability==='climb-rock'?['movement','exertion','grip','climb-rock']:['movement','exertion','swim-current'];
 if(actor.living.health.injuries.some(i=>i.blocks?.some(k=>blocked.includes(k))))return null;
 return {mission:v.mission,name:x.name,capability:x.capability};
}
export function consumeSacredTraversal(s,a,receipt){
 const v=mFor(s,a)?.manifestation;
 if(v?.mission!==receipt.mission||v.remaining<1)throw Error('sacred traversal exhausted');
 v.remaining--;return {...receipt,remaining:v.remaining};
}
const middleMinimum=(s,a,l,m,purpose)=>purpose==='sanctification'&&naturalSanctuary(s,a,l,m)?6:{vessel:4,manifestation:5,legate:6,sanctification:7}[purpose];
export function validMiddleRequest(s,a,r,m,l){return middlePurposes.includes(r.purpose)?!!l.middle&&r.beneficiary===a&&siteMatches(s,m,r.site)&&grade(m)>=middleMinimum(s,a,l,m,r.purpose)&&(r.purpose==='legate'?missionMatches(s,a,r.site,r.mission):r.purpose==='manifestation'&&own(r,'mission')?personalSacredMission(s,a,r.site,r.mission):!own(r,'mission')):!own(r,'mission');}
export function validMiddleActor(s,a,m,l){
 const n=grade(m);if(!l.middle)return !['vessel','manifestation','legate','sanctification'].some(k=>own(m,k));
 if(n>=5?(!only(m.vessel,['site'])||!siteMatches(s,m,m.vessel.site)):own(m,'vessel'))return false;
 const finite=(x,duration,uses,personal=false)=>only(x,personal?['site','until','remaining','mission']:['site','until','remaining'])&&(!own(x,'mission')||personal&&personalSacredMission(s,a,x.site,x.mission))&&siteMatches(s,m,x.site)&&int(x.until,1,MAX)&&x.until-s.time<=duration&&int(x.remaining,0,uses);
 if(n>=6?!finite(m.manifestation,l.middle.manifestSeconds,sacredUses(s,a,l,m,'manifestation',l.middle.manifestUses,mysticCapacityBonus(s,a,l,m,'manifestation')),true):own(m,'manifestation'))return false;
 if(n>=7?(!only(m.legate,['site','mission'])||!siteMatches(s,m,m.legate.site)||!missionMatches(s,a,m.legate.site,m.legate.mission)):own(m,'legate'))return false;
 if(own(m,'sanctification')?(!naturalSanctuary(s,a,l,m)&&n<8||!finite(m.sanctification,l.middle.sanctifySeconds,sacredUses(s,a,l,m,'sanctification',l.middle.sanctifyUses,mysticCapacityBonus(s,a,l,m,'sanctuary')))):n>=8)return false;
 return true;
}
export function validateMiddleWorld(s){const sites=new Set();for(const m of Object.values(s.mysticism??{})){const x=m.sanctification;if(active(x,s)){if(sites.has(x.site))throw Error('overlapping Mysticism sanctification');sites.add(x.site);}}}
export function validMiddleTarget(s,l,t,p,fields){if(!l.middle)return false;
 if(p.kind==='revoke-authority')return fields(['site','subject'])&&mFor(s,p.subject)?.law===p.law;
 if(p.kind==='dismiss-manifestation')return fields(['site']);
 if(p.kind==='manifest'&&own(p,'expression'))return s.embodiedAscension===true&&!!l.refinementLaw&&fields(['site','expression'])&&passageForm(p.expression)&&mFor(s,p.expression.owner)?.law===p.law&&siteFor(s,p.site).location===t.location&&!t.secret&&(p.expression.capability!=='bridge'||bridgeDesign(s,p));
 return fields(['site'])&&siteFor(s,p.site).location===t.location;
}
export function validMiddleUse(s,p,t){const l=s.mysticismLaws?.[p.law];return !!l?.middle&&middleModes.includes(p.mode)&&!!t.context&&(p.mode!=='sanctified'||siteFor(s,p.site)?.location===t.location);}
export function middlePetition(s,a,m,l,p){if(!middlePurposes.includes(p.purpose)||!l.middle)return false;return grade(m)>=middleMinimum(s,a,l,m,p.purpose)&&siteMatches(s,m,p.site)&&(p.purpose==='legate'?missionMatches(s,a,p.site,p.mission):p.purpose==='manifestation'&&own(p,'mission')?personalSacredMission(s,a,p.site,p.mission)&&bridgeReady(s,a,l,m,s.targets[p.mission].mysticism):!own(p,'mission'));}
const field=(s,k)=>Object.entries(s.mysticism??{}).find(([,m])=>m.sanctification?.site===k&&active(m.sanctification,s));
export function prepareMiddle(s,q,t,m,l,plan,spend,certain,approved){
 const a=q.actorId,p=plan.p,k=plan.kind,site=siteFor(s,p.site),bad={reason:'mysticism-capability'};
 if(k==='revoke-authority'){const x=mFor(s,p.subject);return site?.patron===a&&x?.patron===a&&[x.manifestation,x.sanctification].some(v=>v?.site===p.site&&active(v,s))?certain({subject:p.subject}):bad;}
 if(k==='dismiss-manifestation')return m?.manifestation?.site===p.site&&active(m.manifestation,s)?certain({}):bad;
 if(!m||!l?.middle||!siteMatches(s,m,p.site)||!live(s,site.patron)||!known(s,a,site.fact))return bad;
 const n=grade(m),seconds=plan.action.seconds;
 if(k==='form-vessel')return n===4&&approved('vessel')?spend(10):bad;
 if(k==='manifest'){
  const request=s.mysticismRequests?.[a],personal=p.expression;
  if(n<5||!vesselAt(s,a,l,m,p.site)||!approved('manifestation')||active(m.manifestation,s)||s.time>MAX-seconds-l.middle.manifestSeconds)return bad;
  if(personal){if(request.mission!==q.targetId||s.targets[q.targetId]!==t||!personalSacredMission(s,a,p.site,q.targetId)||!bridgeReady(s,a,l,m,p))return bad;return spend(personal.capability==='bridge'?20:personal.capability==='radiance'?16:12,{personalManifestation:q.targetId});}
  return own(request,'mission')?bad:spend(8);
 }
 if(k==='sanctify')return (n>=7||naturalSanctuary(s,a,l,m))&&approved('sanctification')&&active(m.manifestation,s,seconds)&&m.manifestation.site===p.site&&!field(s,p.site)&&!domainAt(s,p.site)&&!linkedSanctumAt(s,p.site)&&!active(m.sanctification,s)&&s.time<=MAX-seconds-l.middle.sanctifySeconds?spend(12):bad;
 if(t.mysticismUse?.mode){if(t.context.actorId!==a)return bad;
  if(p.mode==='sanctified'){const f=field(s,p.site);return n>=2&&f&&live(s,f[0])&&active(f[1].sanctification,s,seconds)?{...plan,kind:'use-sanctified',source:f[0],modifier:3}:bad;}
  if(n<6||m.manifestation.site!==p.site||!active(m.manifestation,s,seconds))return bad;
  if(p.mode==='legate'){const r=s.mysticismRequests?.[a];return approved('legate')&&r.mission===q.targetId?{...plan,kind:'use-legate',modifier:5}:bad;}
  if(own(p,'embodiment')){const radiance=sacredRadiance(s,a,p.embodiment,seconds);if(!radiance||!validSacredRadianceUse(s,p,t))return bad;return spend(3,{kind:'use-manifestation',modifier:4,radiance});}
  if(own(p,'focus'))return spend(p.focus,{kind:'use-manifestation',modifier:4+p.focus});
  return {...plan,kind:'use-manifestation',modifier:4};
 }
 return bad;
}
export function applyMiddle(s,q,plan,success,earn){const a=q.actorId,m=mFor(s,a),l=s.mysticismLaws?.[m?.law],{p,kind}=plan;
 if(kind==='use-sanctified'){mFor(s,plan.source).sanctification.remaining-=plan.combatUses??1;return true;}
 if(['use-manifestation','use-legate','sanctify'].includes(kind))m.manifestation.remaining-=plan.combatUses??1;
 if(kind==='use-legate'){s.mysticismRequests[a].status='spent';if(success){if(grade(m)===6)m.legate={site:p.site,mission:q.targetId};earn(a,7);}return true;}
 if(kind==='use-manifestation')return true;
 if(!success){if(kind==='manifest'&&plan.personalManifestation)s.mysticismRequests[a].status='spent';return false;}
 if(kind==='form-vessel'){m.vessel={site:p.site};earn(a,5);}
 else if(kind==='manifest'){m.manifestation={site:p.site,until:s.time+l.middle.manifestSeconds,remaining:sacredUses(s,a,l,m,'manifestation',l.middle.manifestUses,mysticCapacityBonus(s,a,l,m,'manifestation')),...(plan.personalManifestation?{mission:plan.personalManifestation}:{})};earn(a,6);}
 else if(kind==='sanctify'){m.sanctification={site:p.site,until:s.time+l.middle.sanctifySeconds,remaining:sacredUses(s,a,l,m,'sanctification',l.middle.sanctifyUses,mysticCapacityBonus(s,a,l,m,'sanctuary'))};earn(a,8);}
 else if(kind==='dismiss-manifestation'){m.manifestation.remaining=0;return true;}
 else if(kind==='revoke-authority'){const x=mFor(s,plan.subject);for(const v of [x.manifestation,x.sanctification])if(v?.site===p.site)v.remaining=0;return true;}
 else return false;
 s.mysticismRequests[a].status='spent';return true;
}
export function middleView(s,m){return {...(m.vessel?{vessel:{...m.vessel}}:{}),...(m.manifestation?{manifestation:{...m.manifestation,...(m.manifestation.mission?{personal:structuredClone(s.targets[m.manifestation.mission].mysticism.expression)}:{}),active:active(m.manifestation,s)&&live(s,m.patron)}}:{}),...(m.legate?{legate:{...m.legate}}:{}),...(m.sanctification?{sanctification:{...m.sanctification,active:active(m.sanctification,s)&&live(s,m.patron)}}:{})};}
