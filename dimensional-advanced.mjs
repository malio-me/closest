import {dimensionalWardBonus,dimensionalAuthorityBonus} from './dimensional-identity.mjs';
import {dimensionalAscension} from './dimensional-refinement.mjs';
// DA-01 advanced spatial laws: witnessed realm corridors and finite prepaid shelters.
import {prepareTravel} from './travel-law.mjs';
import {scopeContains,terrainCondition} from './world-scope.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b,MAX=Number.MAX_SAFE_INTEGER;
const anchor=(s,k,law)=>own(s.dimensionalAnchors,k)&&s.dimensionalAnchors[k].law===law?s.dimensionalAnchors[k]:null;
const known=(s,a,k,m)=>{const d=anchor(s,k,m.law);return d&&s.actors[a].knowledge.includes(d.fact)?d:null;};
const local=(s,a,k,m,loc)=>m.anchors.includes(k)&&known(s,a,k,m)?.location===loc;
const live=(s,a)=>!!s.actors[a]?.living&&s.actors[a].living.health.hp>0&&!s.lifecycles?.[a]?.death;
const window=(s,b,seconds)=>!!b&&b.until>s.time&&seconds<=b.until-s.time;
const anchored=(s,m,b)=>!!b&&m.anchors.includes(b.anchor)&&!!anchor(s,b.anchor,m.law);
const active=(s,m,b,loc,seconds)=>window(s,b,seconds)&&anchored(s,m,b)&&anchor(s,b.anchor,m.law).location===loc;
const knownRift=(s,a,m,k)=>{const d=s.dimensionalRifts?.[k];return d?.law===m.law&&known(s,a,d.from,m)&&known(s,a,d.to,m)&&s.actors[a].knowledge.includes(d.fact)?d:null;};
export const advancedKinds=['establish-sanctuary','release-sanctuary','realmwalk','assert-spatial-authority','release-spatial-authority','establish-dominion'];
export function validAdvancedActor(s,a,l,m){const r=m.proofs.length;
 if(own(m,'riftHistory')){const h=m.riftHistory;if(l.maxAttainment<14||r<10||!Array.isArray(h)||!h.length||new Set(h).size!==h.length||!h.every(k=>s.dimensionalRifts?.[k]?.law===m.law))return false;}
 if(l.maxAttainment>=14&&r>=10&&!m.riftHistory?.length)return false;
 if(own(m,'sanctuary')){const b=m.sanctuary;if(l.maxAttainment<14||r<11||!only(b,['anchor','until','remaining','mode','other'])||!anchored(s,m,b)||!['sanctuary','dominion'].includes(b.mode)||!int(b.until,1,MAX)||b.until-s.time>120||!int(b.remaining,0,b.mode==='dominion'?6:4))return false;
 if(b.mode==='sanctuary'?own(b,'other'):r<14||b.other===b.anchor||!m.anchors.includes(b.other)||anchor(s,b.other,m.law)?.location!==anchor(s,b.anchor,m.law).location)return false;}
 if(own(m,'authority')){const b=m.authority;if(l.maxAttainment<14||r<13||!only(b,['anchor','until','used'])||!anchored(s,m,b)||!int(b.until,1,MAX)||b.until-s.time>120||typeof b.used!=='boolean'||b.used&&m.authorityUsed!==b.anchor)return false;}
 if(own(m,'authorityUsed')&&(l.maxAttainment<14||r<13||!anchor(s,m.authorityUsed,m.law)))return false;
 return r<14||!!m.authorityUsed;
}
export function validateAdvancedTarget(s,l,t){const p=t.dimensional,k=p.kind,base=['law','kind','seconds','dc','subject'],fields=xs=>only(p,[...base,...xs]);let ok=false;
 if(l.maxAttainment<14)throw Error('invalid advanced dimensional law');
 if(k==='realmwalk'){const d=s.dimensionalRifts?.[p.subject];ok=fields(['anchor'])&&d?.law===p.law&&[d.from,d.to].includes(p.anchor)&&anchor(s,p.anchor,p.law)?.location===t.location&&p.seconds>=6;}
 else if(k==='establish-dominion')ok=fields(['other'])&&p.other!==p.subject&&anchor(s,p.subject,p.law)?.location===t.location&&anchor(s,p.other,p.law)?.location===t.location&&p.seconds>=6;
 else ok=fields([])&&anchor(s,p.subject,p.law)?.location===t.location&&p.seconds>=(k.startsWith('release-')?2:4);
 if(!ok)throw Error('invalid advanced dimensional action');
}
export function prepareAdvanced(s,q,t,l,m,plan,spend,ready,loadCapacity){const a=q.actorId,p=t.dimensional,k=p.kind,r=m.proofs.length,loc=t.location,bad={reason:'dimensional-capability'},gate=n=>r>=n-1&&(r>=n||ready(l,m,n)),load=n=>loadCapacity(l,m)>=n;
 if(l.maxAttainment<14)return bad;
 if(k==='release-sanctuary')return m.sanctuary?.anchor===p.subject&&local(s,a,p.subject,m,loc)?{...plan,action:{...plan.action,dc:0}}:bad;
 if(k==='release-spatial-authority')return m.authority?.anchor===p.subject&&local(s,a,p.subject,m,loc)?{...plan,action:{...plan.action,dc:0}}:bad;
 if(k==='establish-sanctuary'){
 if(!gate(11)||!local(s,a,p.subject,m,loc)||!active(s,m,m.boundary,loc,p.seconds)||m.boundary.anchor!==p.subject||window(s,m.sanctuary,0)||!load(9)||s.time>MAX-p.seconds-120)return bad;
 return spend(22,9,{proof:r===10?'sanctuary':null,wear:3,sanctuary:{anchor:p.subject,mode:'sanctuary',remaining:4,until:s.time+p.seconds+120}});}
 if(k==='realmwalk'){
 const d=knownRift(s,a,m,p.subject),dest=d&&(p.anchor===d.from?d.to:p.anchor===d.to?d.from:null);
 if(!gate(12)||!d||own(d,'severedAt')||!dest||!m.riftHistory?.includes(p.subject)||!local(s,a,p.anchor,m,loc)||!m.anchors.includes(dest)||!load(10))return bad;
 const leg=prepareTravel(s.actors[a],{travel:{to:known(s,a,dest,m).location,cost:d.mana+4,seconds:p.seconds,requires:d.requires,knowledge:d.fact}});if(leg.reason)return leg;
 return spend(26,10,{proof:r===11?'realmwalk':null,wear:4,travel:{to:leg.to},rift:p.subject,action:{...plan.action,cost:leg.action.cost}});}
 if(k==='assert-spatial-authority'){
 if(!gate(13)||!local(s,a,p.subject,m,loc)||window(s,m.authority,0)||!load(11)||s.time>MAX-p.seconds-120)return bad;
 return spend(24,11,{proof:r===12?'sovereign':null,wear:3,authority:{anchor:p.subject,until:s.time+p.seconds+120,used:false}});}
 if(k==='establish-dominion'){
 const b=m.sanctuary,auth=m.authority;
 if(!gate(14)||!local(s,a,p.subject,m,loc)||!local(s,a,p.other,m,loc)||p.subject===p.other||!active(s,m,b,loc,p.seconds)||b.mode!=='sanctuary'||b.anchor!==p.subject||!active(s,m,auth,loc,p.seconds)||auth.anchor!==p.subject||!auth.used||m.authorityUsed!==p.subject||!load(12)||s.time>MAX-p.seconds-120||auth.until<=s.time+p.seconds)return bad;
 return spend(32,12,{proof:r===13?'dominion':null,wear:4,sanctuary:{anchor:p.subject,other:p.other,mode:'dominion',remaining:6,until:Math.min(auth.until,s.time+p.seconds+120)}});}
 return bad;
}
export function authorityApplication(s,a,t,l,m,plan){const u=t.dimensionalUse;if(!u?.authority||plan.reason)return plan;const auth=m.authority;
 if(l.maxAttainment<14||m.proofs.length<13||!active(s,m,auth,t.location,plan.action.seconds)||!local(s,a,auth.anchor,m,t.location)||u.anchor&&u.anchor!==auth.anchor)return {reason:'dimensional-capability'};
 if(m.sru<plan.sru+2)return {reason:'spatial-resonance'};if(m.strain+plan.strain+1>l.strain)return {reason:'dimensional-strain'};
 return {...plan,sru:plan.sru+2,strain:plan.strain+1,modifier:plan.modifier+(m.inner?.primordial?8:4)+dimensionalAuthorityBonus(s,a,l,m),authorityUsed:auth.anchor};
}
export function applyAdvanced(s,m,p){
 if(p.kind==='establish-sanctuary'||p.kind==='establish-dominion')m.sanctuary={...p.sanctuary};
 else if(p.kind==='release-sanctuary')delete m.sanctuary;
 else if(p.kind==='assert-spatial-authority')m.authority={...p.authority};
 else if(p.kind==='release-spatial-authority')delete m.authority;
}
export function advancedView(s,a,l,m){const loc=s.actors[a].location;
 return {...(m.riftHistory?{traversedRifts:[...m.riftHistory]}:{}),...(m.sanctuary?{sanctuary:{...m.sanctuary,active:window(s,m.sanctuary,0)&&m.sanctuary.remaining>0,local:!!active(s,m,m.sanctuary,loc,0)}}:{}),...(m.authority?{authority:{...m.authority,active:!!active(s,m,m.authority,loc,0)}}:{})};
}
export function validateSanctuaryAccess(s,t){
 if(!own(t,'sanctuaryAccess'))return;
 const u=t.sanctuaryAccess,m=s.dimensional?.[u?.owner],l=m&&s.dimensionalLaws[m.law];
 const forbidden=['dimensional','dimensionalUse','runic','runicUse','arcane','arcaneUse','martial','martialUse','martialIntentUse','martialAccess','soul','soulAccess','nativePractice','nativeChallenge','healthCare','social','travel','profession','goods','organisation','political','estate','ascension','utilityAccess','formationAccess'];
 if(!only(u,['owner','anchor'])||!l||l.maxAttainment<14||anchor(s,u.anchor,m.law)?.location!==t.location||!t.physical||forbidden.some(k=>own(t,k)))throw Error('invalid sanctuary access');
}
export function prepareSanctuaryWard(s,a,t,seconds){
 const u=t.sanctuaryAccess;if(!u)return null;const m=s.dimensional?.[u.owner],b=m?.sanctuary;
 if(!m||!b||b.anchor!==u.anchor||!active(s,m,b,t.location,seconds)||b.remaining<1||!live(s,a)||s.actors[a].location!==t.location)return null;
 return {sanctuary:true,owner:u.owner,beneficiary:a,location:t.location,until:b.until,anchor:u.anchor,mode:b.mode,strength:((b.mode==='dominion'?10:8)+dimensionalWardBonus(s,u.owner))*dimensionalAscension(s,s.dimensionalLaws[m.law],m)};
}
export function applySanctuaryWard(s,p,physical,success){
 const k=success?'onSuccess':'onFailure',effect=physical?.[k],m=s.dimensional?.[p.owner],b=m?.sanctuary;
 // Independent beneficiaries share the original prepaid pool. Recheck
 // its identity, location and lifetime at actual delivery; a stale plan
 // may not consume a replacement ward or protect someone who left.
 if(!b||b.anchor!==p.anchor||b.mode!==p.mode||b.until!==p.until||b.until<s.time||!anchored(s,m,b)||anchor(s,b.anchor,m.law).location!==p.location||!live(s,p.beneficiary)||s.actors[p.beneficiary].location!==p.location||b.remaining<1||!effect?.damage||!(p.mode==='dominion'?['kinetic','environment','magical']:['environment']).includes(effect.damageKind))return {plan:physical};
 const absorbed=Math.min(p.strength,effect.damage);b.remaining--;
 return {plan:{...physical,[k]:{...effect,damage:effect.damage-absorbed}},report:{sanctuary:p.mode,anchor:p.anchor,absorbed,remaining:b.remaining}};
}

// Existing prepaid spatial dominion holds local geometry together. Capacity
// is expressed in terrain integrity points, not a cross-system damage rank.
// One contact consumes one use; the actual lattice and integrity constrain it.
// Intercept the incoming pressure, not the remaining HP of the landscape.
// Clamping to damaged terrain before absorption creates fictitious protection.
export function protectTerrainDominion(s,attacker,region,amount,structural=false){
 const defences=[];let remaining=structural||terrainCondition(s,region)>0?amount:0;
 if(s.embodiedAscension!==true||remaining<=0)return {amount:remaining,defences};
 for(const [owner,m] of Object.entries(s.dimensional??{}).sort(([a],[b])=>a.localeCompare(b))){
  const b=m.sanctuary,l=s.dimensionalLaws[m.law],loc=s.actors[owner]?.location;
  if(!remaining||owner===attacker||!live(s,owner)||!m.integrity||!l||b?.mode!=='dominion'||b.remaining<1||!scopeContains(s,region,loc)||!active(s,m,b,loc,0)||!local(s,owner,b.anchor,m,loc)||!s.actors[owner].knowledge.includes(s.worldScopes[region].fact))continue;
  const boundaries=m.open.filter(k=>l.positions[k]?.group==='boundary').length;
  const capacity=Math.min(100,Math.floor((10+Math.floor(boundaries/2)+dimensionalWardBonus(s,owner)+(m.inner?.primordial?24:0))*m.integrity/l.integrity));
  const absorbed=Math.min(remaining,capacity);if(!absorbed)continue;
  remaining-=absorbed;b.remaining--;defences.push({region,owner,system:'dimensional',terrainPrevented:absorbed,remaining:b.remaining});
 }
 return {amount:remaining,defences};
}
