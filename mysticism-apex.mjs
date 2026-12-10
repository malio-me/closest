import {sacredUses,mysticismAscension,sacredCapacity} from './mysticism-refinement.mjs';
import {mysticCapacityBonus} from './mysticism-identity.mjs';
// Candidate apex Consecrations: targeted restoration, incarnation and shared sanctum links.
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b,MAX=Number.MAX_SAFE_INTEGER;
const grade=m=>m?.proofs?.length??0,actor=(s,a)=>s.actors[a],mFor=(s,a)=>s.mysticism?.[a],siteFor=(s,k)=>s.mysticismSites?.[k];
const live=(s,a)=>!!actor(s,a)?.living&&actor(s,a).living.health.hp>0&&!s.lifecycles?.[a]?.death;
const local=(s,a,b)=>live(s,a)&&live(s,b)&&actor(s,a).location===actor(s,b).location;
const active=(x,s,n=0)=>!!x&&x.remaining>0&&x.until>s.time&&x.until-s.time>=n;
const matches=(s,m,k)=>!!m&&siteFor(s,k)?.law===m.law&&siteFor(s,k)?.patron===m.patron;
const target=(s,k)=>s.targets[k],known=(s,a,k)=>actor(s,a)?.knowledge.includes(siteFor(s,k)?.fact);
const ownDomain=(s,m,k,n=0)=>m?.domain?.site===k&&active(m.domain,s,n);
const incarnation=(s,m,n=0)=>active(m.incarnation,s,n)&&ownDomain(s,m,m.incarnation.site,n)&&m.incarnation.domainUntil===m.domain.until;
// A personal votive embodiment is a prepaid, carried sacred presence,
// not an additional HP pool or an ongoing action by its donor.
const label=(x,n)=>typeof x==='string'&&x.trim().length>0&&x.length<=n;
const votiveDesign=x=>only(x,['name','appearance','applications'])&&label(x.name,80)&&label(x.appearance,240)&&(!own(x,'applications')||Array.isArray(x.applications)&&x.applications.length>0&&x.applications.length<=3&&new Set(x.applications.map(v=>v.mode)).size===x.applications.length&&x.applications.every(v=>only(v,['name','mode'])&&label(v.name,80)&&['succor','clarity','ward'].includes(v.mode)));
const votiveMission=(s,a,k,mission)=>{const p=target(s,mission)?.mysticism;return p?.kind==='consecrate-votive'&&p.site===k&&p.subject===a;};
const votiveCapacity=(s,l,m)=>20*mysticismAscension(s,l,m);
// Personal mastery belongs to the consecrator's exact approved design,
// not to a particular temporary gift, bearer, or another patron's rite.
const votiveMastery=(m,v,mode)=>m.personalVotives?.[v.mission]?.[mode]??0;
function witnessVotive(m,v,mode){const records=m.personalVotives??={},record=records[v.mission]??={};record[mode]=Math.min(MAX,(record[mode]??0)+1);}
function validPersonalVotives(s,a,m,l){return !own(m,'personalVotives')||s.embodiedAscension===true&&!!l.refinementLaw&&grade(m)>=13&&rec(m.personalVotives)&&Object.keys(m.personalVotives).length>0&&Object.entries(m.personalVotives).every(([mission,methods])=>{const p=target(s,mission)?.mysticism;return p&&votiveMission(s,a,p.site,mission)&&matches(s,m,p.site)&&votiveDesign(p.expression)&&rec(methods)&&Object.entries(methods).every(([mode,n])=>int(n,1,MAX)&&(mode==='sacrifice'||p.expression.applications?.some(x=>x.mode===mode)));});}
const votiveLive=(s,a,m)=>m?.votive?.status==='active'&&m.votive.until>s.time&&live(s,m.patron)&&live(s,m.votive.recipient);
export function votivePresence(s,a,seconds=0){const m=mFor(s,a),l=s.mysticismLaws?.[m?.law];if(!l?.refinementLaw||!live(s,a)||!m.charge)return null;const entry=Object.entries(s.mysticism??{}).find(([source,x])=>x.votive?.recipient===a&&x.patron===m.patron&&votiveLive(s,source,x)&&x.votive.until-s.time>=seconds&&x.votive.applications?.length);if(!entry)return null;const [source,x]=entry;const v=x.votive,remaining=v.capacity-v.absorbed,ward=v.applications.some(z=>z.mode==='ward');const mastery=v.applications.filter(z=>votiveMastery(x,v,z.mode)>0).length;return {foundation:v.name,source,control:(ward?4:2)+Math.min(3,mastery),outputPercent:(ward?16:8)+5*mastery,wardCapacity:ward?remaining:0,until:v.until};}
const thresholds={restoration:12,incarnation:13,sovereignty:14,sanctum:15,votive:13};
export const apexNames=['Greater Restoration','Sacred Incarnation','Sacred Sovereignty','World Sanctum'];
export const apexPurposes=Object.keys(thresholds);
export const apexKinds=['offer-restoration','accept-restoration','refuse-restoration','restore-injury','incarnate','dismiss-incarnation','link-sanctum','revoke-sanctum','consecrate-votive','accept-votive','refuse-votive','revoke-votive','invoke-votive'];
export const apexModes=['incarnation','sovereign','sanctum'];
export function withApexMysticism(l){if(l.maxConsecration!==12||own(l,'apex'))throw Error('invalid Mysticism apex builder');return {...structuredClone(l),name:'Divine Mysticism apex candidate',maxConsecration:16,apex:{incarnationSeconds:180,incarnationUses:3,consentSeconds:120}};}
export function validApexLaw(l){return ![16,18].includes(l.maxConsecration)?!own(l,'apex'):only(l.apex,['incarnationSeconds','incarnationUses','consentSeconds'])&&int(l.apex.incarnationSeconds,10,3600)&&int(l.apex.incarnationUses,1,12)&&int(l.apex.consentSeconds,10,3600)&&l.capacity>=16;}
function restoration(s,a,k,mission){const p=target(s,mission)?.mysticism;return p?.kind==='restore-injury'&&p.site===k&&p.subject===a;}
function sovereignty(s,a,k,mission){const t=target(s,mission);return t?.context?.actorId===a&&t.mysticismUse?.site===k&&t.mysticismUse?.mode==='sovereign';}
function sanctum(s,k,mission){const p=target(s,mission)?.mysticism;return p?.kind==='link-sanctum'&&p.site===k;}
export function apexPetition(s,a,m,l,p){return !!l?.apex&&grade(m)>=thresholds[p.purpose]&&matches(s,m,p.site)&&(p.purpose==='incarnation'?!own(p,'mission'):p.purpose==='votive'?!!l.refinementLaw&&votiveMission(s,a,p.site,p.mission):p.purpose==='restoration'?restoration(s,a,p.site,p.mission):p.purpose==='sovereignty'?sovereignty(s,a,p.site,p.mission):sanctum(s,p.site,p.mission));}
export function validApexTarget(s,l,t,p,fields){if(!l.apex)return false;const site=siteFor(s,p.site);
 if(p.kind==='consecrate-votive')return !!l.refinementLaw&&fields(['site','subject','patient','expression'])&&mFor(s,p.subject)?.law===p.law&&!!actor(s,p.patient)?.living&&p.subject!==p.patient&&p.patient!==site.patron&&votiveDesign(p.expression)&&p.seconds>=4&&t.location===site.location;
 if(p.kind==='invoke-votive'){const x=target(s,p.mission)?.mysticism;return !!l.refinementLaw&&fields(['site','mission','application'])&&x?.kind==='consecrate-votive'&&x.site===p.site&&x.expression.applications?.some(v=>v.mode===p.application&&v.mode!=='ward');}
 if(['accept-votive','refuse-votive','revoke-votive'].includes(p.kind)){const x=target(s,p.mission)?.mysticism;return !!l.refinementLaw&&fields(['site','mission'])&&x?.kind==='consecrate-votive'&&x.site===p.site;}
 if(p.kind==='restore-injury')return fields(['site','subject','patient','injury'])&&!!actor(s,p.subject)?.living&&!!actor(s,p.patient)?.living&&p.subject!==p.patient&&typeof p.injury==='string'&&p.injury.trim().length>0&&t.location===site.location;
 if(p.kind==='link-sanctum'){const dest=siteFor(s,p.destination);return fields(['site','destination'])&&p.destination!==p.site&&dest?.patron===site.patron&&dest?.law===site.law&&dest.location!==site.location&&t.location===site.location;}
 if(p.kind==='revoke-sanctum')return fields(['site','subject'])&&mFor(s,p.subject)?.law===p.law;
 if(p.kind==='dismiss-incarnation')return fields(['site']);
 if(p.kind==='incarnate')return fields(['site'])&&t.location===site.location;
 const x=target(s,p.mission)?.mysticism;return fields(['site','mission'])&&x?.kind==='restore-injury'&&x.site===p.site&&t.location===site.location;
}
export function validApexUse(s,p,t){return !!s.mysticismLaws?.[p.law]?.apex&&apexModes.includes(p.mode)&&(p.mode==='incarnation'||t.location===siteFor(s,p.site)?.location);}
export function validApexActor(s,a,m,l){const n=grade(m);if(!l.apex)return !['restoration','restorationOffer','incarnation','sovereignty','sanctum','votive','personalVotives'].some(k=>own(m,k));
 if(!validPersonalVotives(s,a,m,l))return false;
 const proof=(k,check)=>only(m[k],['site','mission'])&&matches(s,m,m[k].site)&&check(s,a,m[k].site,m[k].mission);
 if(n>=13?!proof('restoration',restoration):own(m,'restoration'))return false;
 const i=m.incarnation;if(n>=14?(!only(i,['site','until','remaining','domainUntil'])||!matches(s,m,i.site)||!int(i.until,1,MAX)||!int(i.domainUntil,i.until,MAX)||i.until-s.time>l.apex.incarnationSeconds||!int(i.remaining,0,sacredUses(s,a,l,m,'incarnation',l.apex.incarnationUses,mysticCapacityBonus(s,a,l,m,'manifestation')))):own(m,'incarnation'))return false;
 if(n>=15?!proof('sovereignty',sovereignty):own(m,'sovereignty'))return false;
 const z=m.sanctum;if(n>=16?(!only(z,['site','mission','destination','domainUntil','revoked'])||!matches(s,m,z.site)||!matches(s,m,z.destination)||!sanctum(s,z.site,z.mission)||target(s,z.mission).mysticism.destination!==z.destination||!int(z.domainUntil,1,MAX)||typeof z.revoked!=='boolean'):own(m,'sanctum'))return false;
 const v=m.votive;if(own(m,'votive')){const x=target(s,v?.mission)?.mysticism;if(!l.refinementLaw||s.embodiedAscension!==true||n<13||!only(v,['mission','recipient','name','appearance','until','capacity','status','absorbed','applications','invocation'])||!votiveMission(s,a,x?.site,v.mission)||!matches(s,m,x.site)||v.recipient!==x.patient||v.name!==x.expression.name||v.appearance!==x.expression.appearance||JSON.stringify(v.applications??[])!==JSON.stringify(x.expression.applications??[])||own(v,'invocation')&&(!v.applications?.some(z=>z.mode===v.invocation)||v.status!=='spent')||!int(v.until,1,MAX)||v.until-s.time>600||!int(v.capacity,1,votiveCapacity(s,l,m))||!['offered','active','spent','refused','revoked'].includes(v.status)||!int(v.absorbed,0,v.capacity)||(v.status==='spent'?v.absorbed<1:v.absorbed>=v.capacity||v.absorbed>0&&!v.applications?.some(z=>z.mode==='ward')))return false;}
 const o=m.restorationOffer;if(own(m,'restorationOffer')&&(!only(o,['mission','status','until'])||n<12||!restoration(s,a,target(s,o.mission)?.mysticism?.site,o.mission)||!matches(s,m,target(s,o.mission).mysticism.site)||!['offered','accepted','refused','spent'].includes(o.status)||!int(o.until,1,MAX)||o.until-s.time>l.apex.consentSeconds))return false;
 return true;
}
export function linkedSanctumAt(s,k){return Object.entries(s.mysticism??{}).find(([,m])=>m.sanctum&&m.sanctum.destination===k&&!m.sanctum.revoked&&ownDomain(s,m,m.sanctum.site)&&m.sanctum.domainUntil===m.domain.until);}
const occupied=(s,k)=>!!linkedSanctumAt(s,k)||Object.values(s.mysticism??{}).some(m=>['domain','sanctification'].some(x=>m[x]?.site===k&&active(m[x],s)));
export function validateApexWorld(s){const seen=new Set(Object.values(s.mysticism??{}).flatMap(m=>['domain','sanctification'].filter(x=>active(m[x],s)).map(x=>m[x].site)));for(const m of Object.values(s.mysticism??{})){const z=m.sanctum;if(z&&!z.revoked&&ownDomain(s,m,z.site)&&z.domainUntil===m.domain.until){if(seen.has(z.destination))throw Error('overlapping Mysticism sanctum');seen.add(z.destination);}}}
export function prepareApex(s,q,t,m,l,plan,spend,certain,approved){const a=q.actorId,p=plan.p,k=plan.kind,site=siteFor(s,p.site),bad={reason:'mysticism-capability'},seconds=plan.action.seconds;
 if(k==='invoke-votive'){const x=target(s,p.mission)?.mysticism,source=mFor(s,x?.subject),v=source?.votive,method=v?.applications?.find(z=>z.mode===p.application);if(!method||v.mission!==p.mission||method.mode==='ward'||v.recipient!==a||!votiveLive(s,x.subject,source)||v.until-s.time<seconds)return bad;const h=actor(s,a).living.health;if(method.mode==='succor'){const heal=Math.min(h.maxHp-h.hp,v.capacity-v.absorbed,20+(votiveMastery(source,v,'succor')?5:0));return heal>0?certain({subject:x.subject,votiveInvocation:{...method,heal}}):bad;}if(!m||m.patron!==source.patron||m.law!==source.law)return bad;const gain=Math.min(votiveMastery(source,v,'clarity')?5:4,v.capacity-v.absorbed,Math.max(0,sacredCapacity(s,a,l,m,l.capacity+mysticCapacityBonus(s,a,l,m,'vessel'))-m.charge));return gain>0?certain({subject:x.subject,votiveInvocation:{...method,gain}}):bad;}
 if(['accept-votive','refuse-votive','revoke-votive'].includes(k)){const x=target(s,p.mission)?.mysticism,source=mFor(s,x?.subject),v=source?.votive;if(!x||v?.mission!==p.mission||v.until-s.time<seconds||!['offered','active'].includes(v.status))return bad;
 if(k==='revoke-votive')return a===site?.patron?certain({subject:x.subject}):bad;
 if(a!==v.recipient||!live(s,source.patron)||k==='accept-votive'&&(v.status!=='offered'||!local(s,a,x.subject)||Object.values(s.mysticism??{}).some(y=>y.votive?.recipient===a&&y.votive.status==='active'&&y.votive.until>s.time)))return bad;
 return certain({subject:x.subject});}
 if(k==='revoke-sanctum'){const x=mFor(s,p.subject);return a===site?.patron&&x?.patron===a&&x.sanctum?.site===p.site&&linkedSanctumAt(s,x.sanctum.destination)?.[0]===p.subject?certain({subject:p.subject}):bad;}
 if(k==='dismiss-incarnation')return m?.incarnation?.site===p.site&&incarnation(s,m)?certain({}):bad;
 if(['accept-restoration','refuse-restoration'].includes(k)){const x=target(s,p.mission)?.mysticism,o=mFor(s,x?.subject)?.restorationOffer;return x?.patient===a&&o?.mission===p.mission&&['offered','accepted'].includes(o.status)&&(k==='refuse-restoration'||o.status==='offered')&&o.until-s.time>=seconds&&local(s,a,x.subject)?certain({subject:x.subject}):bad;}
 if(!m||!l?.apex||!matches(s,m,p.site)||!live(s,site.patron)||!known(s,a,p.site))return bad;
 const n=grade(m),req=s.mysticismRequests?.[a],domain=ownDomain(s,m,p.site,seconds);
 if(k==='consecrate-votive'){const v=m.votive;if(s.embodiedAscension!==true||!l.refinementLaw||n<13||a!==p.subject||!domain||!approved('votive')||req.mission!==q.targetId||!local(s,a,p.patient)||v&&['offered','active'].includes(v.status)&&v.until>s.time||s.time>MAX-seconds-600)return bad;
 return spend(20,{votive:{mission:q.targetId,recipient:p.patient,...p.expression,until:s.time+seconds+600,capacity:votiveCapacity(s,l,m),status:'offered',absorbed:0}});}
 if(k==='offer-restoration'){const x=target(s,p.mission)?.mysticism,o=m.restorationOffer;return n>=12&&restoration(s,a,p.site,p.mission)&&approved('restoration')&&req.mission===p.mission&&local(s,a,x.patient)&&actor(s,x.patient).living.health.injuries.some(i=>i.id===x.injury)&&(!o||o.until<=s.time||['spent','refused'].includes(o.status))&&s.time<=MAX-seconds-l.apex.consentSeconds?{...plan,action:{...plan.action,cost:2}}:bad;}
 if(k==='restore-injury'){const o=m.restorationOffer;return n>=12&&a===p.subject&&domain&&approved('restoration')&&req.mission===q.targetId&&o?.mission===q.targetId&&o.status==='accepted'&&o.until-s.time>=seconds&&local(s,a,p.patient)&&actor(s,p.patient).living.health.injuries.some(i=>i.id===p.injury)?spend(16,{mission:q.targetId}):bad;}
 if(k==='incarnate')return n>=13&&domain&&m.domain.remaining>=2&&m.domain.until-s.time>seconds&&approved('incarnation')&&!incarnation(s,m)&&s.time<=MAX-seconds-l.apex.incarnationSeconds?spend(14):bad;
 if(k==='link-sanctum')return n>=15&&domain&&m.domain.remaining>=2&&approved('sanctum')&&req.mission===q.targetId&&known(s,a,p.destination)&&!occupied(s,p.destination)&&!linkedSanctumAt(s,m.sanctum?.destination)?spend(16,{mission:q.targetId}):bad;
 if(t.mysticismUse?.mode&&t.context.actorId===a){if(p.mode==='sanctum'){const f=linkedSanctumAt(s,p.site);return n>=2&&f&&live(s,f[0])&&ownDomain(s,f[1],f[1].sanctum.site,seconds)?{...plan,kind:'use-sanctum',source:f[0],modifier:8}:bad;}
  if(n<14||!incarnation(s,m,seconds)||m.incarnation.site!==p.site)return bad;
  if(p.mode==='sovereign')return domain&&approved('sovereignty')&&req.mission===q.targetId?spend(10,{kind:'use-sovereign',modifier:10}):bad;
  if(p.mode==='incarnation')return own(p,'focus')?spend(p.focus,{kind:'use-incarnation',modifier:9+p.focus}):{...plan,kind:'use-incarnation',modifier:9};}
 return bad;
}
export function applyApex(s,q,plan,success,earn){const a=q.actorId,m=mFor(s,a),l=s.mysticismLaws?.[m?.law],{p,kind}=plan;
 if(kind==='invoke-votive'){if(!success)return {};const v=mFor(s,plan.subject).votive,x=plan.votiveInvocation;v.status='spent';v.invocation=x.mode;v.absorbed+=x.heal??x.gain;witnessVotive(mFor(s,plan.subject),v,x.mode);if(x.heal)actor(s,a).living.health.hp+=x.heal;if(x.gain)m.charge+=x.gain;return {votive:structuredClone(v),votiveInvocation:x};}
 if(kind==='consecrate-votive'){m.domain.remaining--;s.mysticismRequests[a].status='spent';if(success){m.votive=structuredClone(plan.votive);(m.personalVotives??={})[m.votive.mission]??={};return {votive:structuredClone(m.votive)};}return;}
 if(['accept-votive','refuse-votive','revoke-votive'].includes(kind)){if(success){const v=mFor(s,plan.subject).votive;v.status={ 'accept-votive':'active','refuse-votive':'refused','revoke-votive':'revoked'}[kind];return {votive:structuredClone(v)};}return;}
 if(kind==='use-sanctum'){mFor(s,plan.source).domain.remaining-=plan.combatUses??1;return;}
 if(['use-incarnation','use-sovereign'].includes(kind)){m.incarnation.remaining-=plan.combatUses??1;m.domain.remaining-=plan.combatUses??1;if(kind==='use-sovereign'){s.mysticismRequests[a].status='spent';if(success&&grade(m)===14){m.sovereignty={site:p.site,mission:q.targetId};earn(a,15);}}return;}
 if(kind==='restore-injury'){m.domain.remaining--;m.restorationOffer.status='spent';s.mysticismRequests[a].status='spent';if(success){const h=actor(s,p.patient).living.health;h.injuries=h.injuries.filter(i=>i.id!==p.injury);if(grade(m)===12){m.restoration={site:p.site,mission:plan.mission};earn(a,13);}return {patient:p.patient,treatedInjury:p.injury};}return;}
 if(['incarnate','link-sanctum'].includes(kind))m.domain.remaining--;if(!success)return;
 if(kind==='offer-restoration')m.restorationOffer={mission:p.mission,status:'offered',until:s.time+l.apex.consentSeconds};
 else if(['accept-restoration','refuse-restoration'].includes(kind))mFor(s,plan.subject).restorationOffer.status=kind==='accept-restoration'?'accepted':'refused';
 else if(kind==='incarnate'){m.incarnation={site:p.site,until:Math.min(s.time+l.apex.incarnationSeconds,m.domain.until),remaining:sacredUses(s,a,l,m,'incarnation',l.apex.incarnationUses,mysticCapacityBonus(s,a,l,m,'manifestation')),domainUntil:m.domain.until};s.mysticismRequests[a].status='spent';earn(a,14);}
 else if(kind==='dismiss-incarnation')m.incarnation.remaining=0;
 else if(kind==='link-sanctum'){m.sanctum={site:p.site,mission:plan.mission,destination:p.destination,domainUntil:m.domain.until,revoked:false};s.mysticismRequests[a].status='spent';earn(a,16);}
 else if(kind==='revoke-sanctum')mFor(s,plan.subject).sanctum.revoked=true;
}
export function apexView(s,a,m){const votives=Object.entries(s.mysticism??{}).filter(([source,x])=>x.votive&&(source===a||x.votive.recipient===a||x.patron===a)).map(([source,x])=>({source,...structuredClone(x.votive),active:votiveLive(s,source,x)}));const offers=Object.entries(s.mysticism??{}).flatMap(([source,x])=>{const o=x.restorationOffer,p=target(s,o?.mission)?.mysticism;return p?.patient===a&&o.until>s.time&&['offered','accepted'].includes(o.status)?[{source,...o,injury:p.injury}]:[];});return {...(m?.personalVotives?{personalVotives:Object.entries(m.personalVotives).map(([mission,methods])=>({mission,...structuredClone(target(s,mission).mysticism.expression),demonstrated:{...methods},active:m.votive?.mission===mission&&votiveLive(s,a,m)}))}:{}),...(votivePresence(s,a)?{activeManifestationPresence:votivePresence(s,a)}:{}),...(votives.length?{votives}:{}),...(m?.restoration?{restoration:{...m.restoration}}:{}),...(m?.restorationOffer?{restorationOffer:{...m.restorationOffer}}:{}),...(m?.incarnation?{incarnation:{...m.incarnation,active:incarnation(s,m)&&live(s,a)&&live(s,m.patron)}}:{}),...(m?.sovereignty?{sovereignty:{...m.sovereignty}}:{}),...(m?.sanctum?{sanctum:{...m.sanctum,active:linkedSanctumAt(s,m.sanctum.destination)?.[0]===a&&live(s,a)&&live(s,m.patron)}}:{}),...(offers.length?{incomingRestorations:offers}:{})};}


// A consecrated practitioner can draw their own deliberately established
// sacred field into a defensive contact, including at its authorised
// linked sanctum. A guest's presence alone never spends the owner's uses.
// No new permission, charge source, healing or progression is inferred.
function sacredProtection(s,a,channel,t={}){
 const m=mFor(s,a),l=s.mysticismLaws?.[m?.law],d=m?.domain,loc=actor(s,a)?.location;
 if(s.embodiedAscension!==true||!['magical','spiritual','environment'].includes(channel)||!l?.middle||grade(m)<6||!live(s,a)||!live(s,m.patron))return null;
 const z=m.sanctum,linked=!!d&&grade(m)>=16&&z&&!z.revoked&&z.domainUntil===d.until&&z.site===d.site&&siteFor(s,z.destination)?.location===loc&&known(s,a,z.destination),atSite=x=>siteFor(s,x.site)?.location===loc&&known(s,a,x.site);
 const domain=grade(m)>=10&&l.advanced&&active(d,s)&&d.remaining>(t.committedContactSacredUses??0)&&(atSite(d)||linked);
 const sanctification=m.sanctification,field=domain?d:active(sanctification,s)&&sanctification.remaining>(t.committedContactSanctificationUses??0)&&atSite(sanctification)?sanctification:null;
 if(!field)return null;
 // The earlier approved sanctuary also protects its owner. A valid
 // congenital Crown field is already admitted by the native actor law.
 // A single contact spends one existing field, never both.
 const capacity=(domain?l.advanced.heal*(1+Math.floor((grade(m)-10)/2)):5*Math.min(grade(m),9))*mysticismAscension(s,l,m);
 return {field,domain,linked,z,capacity};
}
export function sacredProtectionCapacity(s,a,channel){return sacredProtection(s,a,channel)?.capacity??0;}
export function protectSacredExposure(s,a,t,physical,success){
 const key=success?'onSuccess':'onFailure',e=physical?.[key];
 if(!t.combatImpact||t.location!==actor(s,a)?.location||!e?.damage)return {plan:physical};
 const p=sacredProtection(s,a,e.damageKind,t);if(!p?.capacity)return {plan:physical};
 const {field,domain,linked,z,capacity}=p,absorbed=Math.min(e.damage,capacity);
 field.remaining--;
 return {plan:{...physical,[key]:{...e,damage:e.damage-absorbed,...(absorbed===e.damage?{injury:undefined,fatal:false}:{})}},report:{owner:a,site:domain&&linked?z.destination:field.site,absorbed,remaining:field.remaining,...(!domain?{field:'sanctification'}:{})}};
}

// Last-contact embodiment: the icon manifests between bearer and impact
// only when ordinary protections have failed to prevent incapacitation.
// It sacrifices its entire remaining existence to leave one actual HP;
// wounds remain, and damage beyond its paid sacred capacity still lands.
export function protectVotiveContact(s,a,t,physical,success){
 const key=success?'onSuccess':'onFailure',e=physical?.[key],hp=actor(s,a)?.living?.health.hp;
 if(!t.combatImpact||t.location!==actor(s,a)?.location||!['kinetic','magical','spiritual','environment'].includes(e?.damageKind)||!live(s,a)||!e.damage)return {plan:physical};
 const ward=Object.entries(s.mysticism??{}).sort(([a],[b])=>a.localeCompare(b)).find(([source,m])=>m.votive?.recipient===a&&votiveLive(s,source,m)&&m.votive.applications?.some(z=>z.mode==='ward')&&m.votive.capacity>m.votive.absorbed);
 if(ward){const [source,m]=ward,v=m.votive,available=v.capacity-v.absorbed,ordinary=Math.ceil(e.damage/2)+(votiveMastery(m,v,'ward')?Math.floor(e.damage/10):0),absorbed=Math.min(available,e.damage,e.damage>=hp?Math.max(e.damage-hp+1,ordinary):ordinary);v.absorbed+=absorbed;witnessVotive(m,v,'ward');if(v.absorbed===v.capacity)v.status='spent';return {plan:{...physical,[key]:{...e,damage:e.damage-absorbed,...(absorbed===e.damage?{injury:undefined,fatal:false}:{})}},report:{source,patron:m.patron,name:v.name,mission:v.mission,absorbed,remaining:v.capacity-v.absorbed,shattered:v.status==='spent',application:v.applications.find(z=>z.mode==='ward').name}};}
 if(hp<2||e.damage<hp)return {plan:physical};
 const excess=e.damage-hp+1,entry=Object.entries(s.mysticism??{}).sort(([a],[b])=>a.localeCompare(b)).find(([source,m])=>m.votive?.recipient===a&&votiveLive(s,source,m)&&m.votive.capacity-m.votive.absorbed>=excess);
 if(!entry)return {plan:physical};const [source,m]=entry,v=m.votive;v.status='spent';v.absorbed+=excess;witnessVotive(m,v,'sacrifice');
 return {plan:{...physical,[key]:{...e,damage:hp-1}},report:{source,patron:m.patron,name:v.name,mission:v.mission,absorbed:excess,shattered:true}};
}
