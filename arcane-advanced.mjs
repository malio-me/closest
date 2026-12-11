import {arcaneLayerSuppressed,arcaneLayerOverwriter,arcaneLayer,arcaneLayers} from './arcane-world-layer.mjs';
// Candidate advanced Arcane laws: reusable spell circuits and local Sovereign Manifestations.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const only=(o,ks)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
export const advancedKinds=['integrate-circuit','raise-release','evolve-release','raise-domain','evolve-domain','develop-application','develop-domain-screen','sever-domain-screen','resist-world-layer','sever-release-outlet','restore-release-outlet','guide-release-outlet','dismiss-release','dismiss-domain','lower-domain-screen','mature-manifestation'];
export const advancedConfig=()=>({integrationCost:12,releaseCost:15,domainCost:25,releaseDuration:40,domainDuration:60,releaseBonus:5,domainBonus:8,efficiency:1});
export function validateAdvancedLaw(l){if(l.advanced===undefined)return;const d=l.advanced;if(!l.middle||!only(d,Object.keys(advancedConfig()))||!Object.keys(advancedConfig()).every(k=>int(d[k],1,k.endsWith('Bonus')?100:1000000))||d.domainBonus<d.releaseBonus)throw Error('invalid advanced arcane law');}
// Independent refinement axes use the existing witnessed foundation.
export const manifestationRecord=(m,form,id)=> (form==='world'?m.apex?.personalWorlds:form==='release'?m.advanced?.personalReleases:form==='domain'?m.advanced?.personalDomains:null)?.[id];
const maturityMin={release:13,domain:15,world:16};
const maturityAxes=['endurance','efficiency'];
export function validManifestationMaturity(m,form,id,x){
 return !own(x,'maturation')||m.circle>=maturityMin[form]&&x.witnessed?.includes(id)&&Array.isArray(x.maturation)&&x.maturation.length>0&&new Set(x.maturation).size===x.maturation.length&&x.maturation.every(k=>maturityAxes.includes(k));
}
export function arcaneManifestationDuration(m,l,form,id){
 const base=form==='world'?l.apex.worldDuration:l.advanced[form+'Duration'];
 return manifestationRecord(m,form,id)?.maturation?.includes('endurance')?Math.floor(base*3/2):base;
}
export function arcaneManifestationActivationCost(m,form,id,cost){
 return manifestationRecord(m,form,id)?.maturation?.includes('efficiency')?Math.max(1,Math.ceil(cost*3/4)):cost;
}
const maturityDesign=x=>only(x,['form','focus'])&&Object.hasOwn(maturityMin,x.form)&&maturityAxes.includes(x.focus);
const proven=(s,m,k)=>own(s.arcaneSpells,k)&&s.arcaneSpells[k].law===m.law&&m.spells[k]?.proven?s.arcaneSpells[k]:null;
const active=(s,a,v,seconds=0)=>!!v&&v.location===s.actors[a].location&&v.until>s.time&&v.until-s.time>=seconds;
const authored=(s,a,k)=>k?.startsWith('original-spell-')&&s.world.entities[k]?.links?.some(x=>x.kind==='actor'&&x.id===a)&&s.actors[a].knowledge.includes(s.arcaneSpells[k].manual);
const point=(x,limit)=>only(x,['x','y'])&&int(x.x,-limit,limit)&&int(x.y,-limit,limit);
const relayDesign=x=>only(x,['mode','form','anchors','evolves','outletSpells','precursor'])&&x.mode==='relay'&&typeof x.form==='string'&&x.form.trim().length>0&&x.form.length<=160&&Array.isArray(x.anchors)&&int(x.anchors.length,1,6)&&x.anchors.every(p=>point(p,60)&&(p.x!==0||p.y!==0))&&new Set(x.anchors.map(p=>p.x+','+p.y)).size===x.anchors.length&&(!own(x,'outletSpells')||Array.isArray(x.outletSpells)&&x.outletSpells.length===x.anchors.length&&x.outletSpells.every(id=>typeof id==='string')&&new Set(x.outletSpells).size>1);
const sameRelayGeometry=(a,b)=>a.anchors.length===b.anchors.length&&a.anchors.every((p,i)=>p.x===b.anchors[i].x&&p.y===b.anchors[i].y);
const sameRelay=(a,b)=>a.form===b.form&&sameRelayGeometry(a,b)&&JSON.stringify(a.outletSpells)===JSON.stringify(b.outletSpells);
const relayPoints=(origin,x)=>x.anchors.map(p=>({x:origin.x+p.x,y:origin.y+p.y}));
// The learned arrangement and the presently guided apertures are distinct.
export const deployedRelayPoints=(v,x)=>v.outletPositions??relayPoints(v.origin,x);
const expressionValid=(s,p,x)=>(relayDesign(x)||only(x,['mode','secondary','evolves','precursor'])&&['mantle','confluence'].includes(x.mode)&&(x.mode==='mantle'?!own(x,'secondary'):typeof x.secondary==='string'&&x.secondary!==p&&s.arcaneSpells[x.secondary]?.law===s.arcaneSpells[p]?.law))&&(!own(x,'evolves')||typeof x.evolves==='string'&&s.arcaneSpells[p]?.evolves===x.evolves)&&(!own(x,'precursor')||typeof x.precursor==='string'&&s.arcaneSpells[x.precursor]?.law===s.arcaneSpells[p]?.law&&s.arcaneSpells[x.precursor].sustained===true)&&(!own(x,'outletSpells')||x.outletSpells.includes(p)&&x.outletSpells.every(id=>s.arcaneSpells[id]?.law===s.arcaneSpells[p]?.law));
const mobileRelease=x=>x.mode==='mantle'||x.mode==='confluence'&&!!x.evolves;
// A refracting screen is a learned geometric application of a personal
// Domain, not a separate ward pool. Its boundary is fixed at deployment.
const text=(v,n)=>typeof v==='string'&&v.trim().length>0&&v.length<=n;
const span=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
// A learned plane may close into a convex boundary. Geometry is authored,
// not a catalogue of predefined Domain identities. Each real edge is funded.
const screenVertices=x=>[x.from,x.to,...(x.enclosure??[])];
const cross=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
const edges=vs=>vs.map((p,i)=>[p,vs[(i+1)%vs.length]]);
function validEnclosure(x){
 if(!own(x,'enclosure'))return true;
 if(!Array.isArray(x.enclosure)||!int(x.enclosure.length,1,4)||!x.enclosure.every(p=>point(p,30)))return false;
 const vs=screenVertices(x),es=edges(vs);
 if(new Set(vs.map(p=>p.x+','+p.y)).size!==vs.length||es.some(([a,b])=>span(a,b)>30))return false;
 const sign=Math.sign(cross(vs[0],vs[1],vs[2]));
 return sign!==0&&es.every(([a,b])=>vs.every(p=>p===a||p===b||sign*cross(a,b,p)>0));
}
const screenDesign=x=>only(x,['name','appearance','from','to','enclosure'])&&text(x.name,80)&&text(x.appearance,240)&&point(x.from,30)&&point(x.to,30)&&span(x.from,x.to)>0&&span(x.from,x.to)<=30&&validEnclosure(x);
const screenSpec=x=>({name:x.name,appearance:x.appearance,from:x.from,to:x.to,...(own(x,'enclosure')?{enclosure:x.enclosure}:{})});
const endpoints=(origin,x)=>screenVertices(x).map(p=>({x:origin.x+p.x,y:origin.y+p.y}));
const screenEdges=(origin,x)=>{const vs=endpoints(origin,x);return x.enclosure?edges(vs):[vs];};
const onEdge=(a,b,p)=>cross(a,b,p)===0&&p.x>=Math.min(a.x,b.x)&&p.x<=Math.max(a.x,b.x)&&p.y>=Math.min(a.y,b.y)&&p.y<=Math.max(a.y,b.y);
// Strictly inside, outside, or on the closed boundary itself.
function enclosureSide(es,p){
 const sign=Math.sign(cross(es[0][0],es[0][1],es[1][1])),values=es.map(([a,b])=>sign*cross(a,b,p));
 return values.some(v=>v<0)?-1:values.some(v=>v===0)?0:1;
}
function screenContact(origin,x,from,to){
 const es=screenEdges(origin,x);
 if(!x.enclosure)return es.find(([a,b])=>intersection(from,to,a,b));
 // An evolved enclosure opposes ingress only. Internal magic and egress
 // remain ordinary delivery; an origin on the boundary is not a crossing.
 if(enclosureSide(es,from)!==-1||enclosureSide(es,to)!==1)return null;
 return es.find(([a,b])=>intersection(from,to,a,b)||onEdge(from,to,a)||onEdge(from,to,b));
}
const screenEligible=(s,l,id,x)=>x.witnessed.includes(id)&&x.witnessed.includes(x.secondary)&&x.witnessed.some(k=>s.arcaneSpells[k]?.components.includes('light')&&s.arcaneSpells[k].components.includes('shape'))&&!!l.principles.light;
// Strict intersections exclude endpoints and collinear paths; walking
// through a magical plane is not a spell contact.
function intersection(a,b,c,d){return cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0;}
export function refractDomainContact(s,attacker,recipient,origin,physical,reservedMana=0){
 const effect=physical?.onSuccess,from=origin??s.actors[attacker]?.combatCoordinates,to=s.actors[recipient]?.combatCoordinates,location=s.actors[recipient]?.location;
 if(s.embodiedAscension!==true||effect?.damageKind!=='magical'||!effect.damage||!from||!to||s.actors[attacker]?.location!==location||to.location!==location)return {physical};
 let remaining=effect.damage;const screens=[];
 for(const [owner,m] of Object.entries(s.arcane??{}).sort(([a],[b])=>a.localeCompare(b))){
  const v=m.advanced?.domain,x=m.advanced?.personalDomains?.[v?.signature]?.screen,actor=s.actors[owner],l=s.arcaneLaws[m.law];
  if(owner===attacker||!x||!v.screenOrigin||v.until<s.time||arcaneLayerSuppressed(s,owner,'domain',v)||v.location!==location||actor.location!==location||!m.stability||!actor.living?.health.hp||s.lifecycles?.[owner]?.death||!remaining||x.contacts===Number.MAX_SAFE_INTEGER)continue;
  const edge=screenContact(v.screenOrigin,x,from,to);if(!edge)continue;const [a,b]=edge;
  const percent=x.contacts?60:40,limit=Math.floor(Math.max(0,actor.mana-(owner===recipient?reservedMana:0))/2),absorbed=Math.min(Math.floor(remaining*percent/100),limit);
  if(!absorbed)continue;
  actor.mana-=2*absorbed;remaining-=absorbed;x.contacts++;
  screens.push({owner,foundation:v.signature,name:x.name,absorbed,manaSpent:2*absorbed,contacts:x.contacts,from:a,to:b,...(x.enclosure?{boundary:'ingress'}:{})});
  // Different Domains cannot stack their geometric interception on one contact.
  break;
 }
 return screens.length?{physical:{...physical,onSuccess:{...effect,damage:remaining,...(!remaining?{injury:undefined,fatal:false}:{})}},screens}:{physical};
}
// Counter-magic disrupts the deployed geometry, not the learned Domain.
const severScreenDesign=(s,p)=>{const x=p.expression;return only(x,['owner','foundation','point'])&&typeof x.owner==='string'&&s.arcane?.[x.owner]?.law===p.law&&s.arcaneSpells[x.foundation]?.law===p.law&&point(x.point,1000000);};
function prepareScreenSeverance(s,a,l,m,p,sp,metrics){
 const x=p.expression,other=s.arcane?.[x.owner],actor=s.actors[a],target=s.actors[x.owner],v=other?.advanced?.domain,screen=other?.advanced?.personalDomains?.[x.foundation]?.screen,pos=actor.combatCoordinates;
 if(s.embodiedAscension!==true||!l.refinementLaw||!severScreenDesign(s,p)||x.owner===a||m.circle<10||!m.open.includes('formation-11')||!sp.components.includes('light')||!sp.components.includes('shape')||!v?.screenOrigin||v.signature!==x.foundation||!screen||!other.stability||!target.living?.health.hp||s.lifecycles?.[x.owner]?.death||actor.location!==target.location||!active(s,x.owner,v,p.seconds+1)||arcaneLayerSuppressed(s,x.owner,'domain',v)||pos?.location!==actor.location||span(pos,x.point)>m.circle*3)return {reason:'arcane-capability'};
 if(!Object.entries(s.world?.facts??{}).some(([k,f])=>actor.knowledge.includes(k)&&s.world.entities[f.entityId]?.links?.some(link=>link.kind==='actor'&&link.id===x.owner))||!actor.knowledge.includes(s.arcaneSpells[x.foundation].manual))return {reason:'arcane-capability'};
 if(!screenEdges(v.screenOrigin,screen).some(([u,w])=>onEdge(u,w,x.point)))return {reason:'arcane-capability'};
 return {cost:l.advanced.integrationCost+metrics(l,sp).mu,opposition:other.circle+(screen.contacts?3:0)};
}
// A suppressed practitioner can use a distinct integrated formula to
// contest the specific foreign World inscription. No free immunity, new
// reserve, universal dispel or destruction of the suppressor's World.
const resistDesign=(s,p)=>{const x=p.expression;return only(x,['owner','foundation','form','spell'])&&typeof x.owner==='string'&&s.arcane?.[x.owner]?.law===p.law&&s.arcaneSpells[x.foundation]?.law===p.law&&arcaneLayers.includes(x.form)&&s.arcaneSpells[x.spell]?.law===p.law;};
function prepareLayerResistance(s,a,l,m,p,sp,metrics){
 const x=p.expression,other=s.arcane?.[x.owner],w=other?.apex?.world,rule=other?.apex?.personalWorlds?.[x.foundation]?.layerLaw,actor=s.actors[a],v=arcaneLayer(s,a,x.form,x.spell,p.seconds+1);
 if(s.embodiedAscension!==true||!l.refinementLaw||!resistDesign(s,p)||x.owner===a||m.circle<10||!m.open.includes('formation-11')||!m.advanced?.integrated?.includes(p.subject)||sp.sustained||p.subject===x.spell||w?.signature!==x.foundation||rule?.form!==x.form||!sp.components.includes(rule.essence)||!v||!arcaneLayerOverwriter(s,a,x.form,v,x.owner,p.seconds))return {reason:'arcane-capability'};
 if(!Object.entries(s.world?.facts??{}).some(([k,f])=>actor.knowledge.includes(k)&&s.world.entities[f.entityId]?.links?.some(link=>link.kind==='actor'&&link.id===x.owner))||!actor.knowledge.includes(s.arcaneSpells[x.foundation].manual))return {reason:'arcane-capability'};
 return {cost:l.advanced.integrationCost+metrics(l,sp).mu,opposition:other.circle+(rule.uses>1?3:0)};
}
// A relay is an actual deployed casting aperture. A counterspell can
// collapse one identified aperture without erasing the entire Release;
// reweaving its structure costs the owner mana, but does not renew it.
const outletTarget=(s,p)=>{const x=p.expression;return p.kind==='sever-release-outlet'?only(x,['owner','foundation','index','point'])&&typeof x.owner==='string'&&s.arcane?.[x.owner]?.law===p.law&&s.arcaneSpells[x.foundation]?.law===p.law&&int(x.index,0,5)&&point(x.point,1000000):p.kind==='guide-release-outlet'?only(x,['index','point'])&&int(x.index,0,5)&&point(x.point,1000000):only(x,['index'])&&int(x.index,0,5);};
function prepareOutlet(s,a,l,m,p,sp,metrics){
 const cut=p.kind==='sever-release-outlet',x=p.expression,owner=cut?x.owner:a,other=s.arcane?.[owner],v=other?.advanced?.release,root=cut?x.foundation:p.subject,design=other?.advanced?.personalReleases?.[root],actor=s.actors[a],pos=actor.combatCoordinates,bad={reason:'arcane-capability'};
 if(s.embodiedAscension!==true||!l.refinementLaw||!outletTarget(s,p)||m.circle<10||!m.open.includes('formation-11')||!sp.components.includes('shape')||v?.signature!==root||design?.mode!=='relay'||!int(x.index,0,design.anchors.length-1)||!other.stability||!s.actors[owner]?.living?.health.hp||s.lifecycles?.[owner]?.death||!releaseActive(s,owner,v,p.seconds+1)||actor.location!==s.actors[owner].location)return bad;
 const disabled=v.disabledOutlets??[];
 if(cut){
  if(owner===a||disabled.includes(x.index)||!pos||pos.location!==actor.location||span(pos,x.point)>m.circle*3||span(deployedRelayPoints(v,design)[x.index],x.point)!==0||!actor.knowledge.includes(s.arcaneSpells[root].manual))return bad;
  return {cost:l.advanced.integrationCost+metrics(l,sp).mu,opposition:other.circle+(design.relayWitnesses.includes(x.index)?3:0)};
 }
 // A witnessed aperture may be guided using the signature's actual motion
 // and shaping principles; this spends time/mana, not a new caster or lifetime.
 if(p.kind==='guide-release-outlet'){
  const points=deployedRelayPoints(v,design),from=points[x.index],reach=2*m.circle;
  if(!sp.components.includes('motion')||!design.relayWitnesses.includes(x.index)||disabled.includes(x.index)||!pos||pos.location!==actor.location||span(pos,from)>reach||span(pos,x.point)>reach||span(v.origin,x.point)>reach||span(from,x.point)>reach||span(from,x.point)===0||span(v.origin,x.point)===0||points.some((p,i)=>i!==x.index&&span(p,x.point)===0))return bad;
  return {cost:Math.ceil(metrics(l,sp).mu/3)};
 }
 return disabled.includes(x.index)?{cost:metrics(l,sp).mu}:bad;
}
const domainExpressionValid=(s,p,x)=>only(x,['mode','secondary'])&&x.mode==='lattice'&&typeof x.secondary==='string'&&x.secondary!==p&&s.arcaneSpells[x.secondary]?.law===s.arcaneSpells[p]?.law;
function eligibleDomain(s,a,l,m,id,x,metrics){const d=m.advanced??{},p=proven(s,m,id),second=proven(s,m,x?.secondary);return !!(l.refinementLaw&&m.circle>=14&&domainExpressionValid(s,id,x)&&p&&second&&!p.sustained&&!second.sustained&&authored(s,a,id)&&authored(s,a,x.secondary)&&d.integrated?.includes(id)&&d.integrated.includes(x.secondary)&&metrics(l,p).complexity>=16&&metrics(l,second).complexity>=16&&p.components.some(k=>l.principles[k].kind==='essence'&&second.components.includes(k))&&metrics(l,second).applications.some(k=>!metrics(l,p).applications.includes(k)));}
const fundedRelease=(s,a,v,seconds=0)=>!!v&&v.until>s.time&&v.until-s.time>=seconds&&(v.signature&&s.arcane[a].advanced.personalReleases?.[v.signature]?.mobile===true||v.location===s.actors[a].location);
const releaseActive=(s,a,v,seconds=0)=>fundedRelease(s,a,v,seconds)&&!arcaneLayerSuppressed(s,a,'release',v);
// A prepaid personal expression reinforces the casting apparatus while active,
// even when the caster uses an ordinary spell rather than a signature technique.
export function arcaneManifestationPresence(s,a,m=s.arcane?.[a],seconds=0,spell=null,defence=false,requiredForm=null){
 if(s.embodiedAscension!==true||!m?.stability||!s.actors[a]?.living?.health?.hp)return null;
 const d=m.advanced??{},choices=[];
 for(const form of ['release','domain']){
  const v=d[form],x=(form==='release'?d.personalReleases:d.personalDomains)?.[v?.signature];
  if(!x||!(form==='release'?releaseActive(s,a,v,seconds):active(s,a,v,seconds)&&!arcaneLayerSuppressed(s,a,'domain',v)))continue;
  const l=s.arcaneLaws[m.law],root=s.arcaneSpells[v.signature],essences=[...new Set([root,s.arcaneSpells[x.secondary]].filter(Boolean).flatMap(p=>p.components.filter(k=>l.principles[k].kind==='essence')))],matched=!!spell?.components.some(k=>essences.includes(k)),mastered=x.witnessed.includes(v.signature),breadth=x.witnessed.filter(k=>k!==v.signature).length;
  const control=(form==='domain'?Math.floor(m.circle/3):x.mobile?Math.floor(m.circle/4):Math.floor(m.circle/5))+(matched&&mastered?2+Math.min(4,breadth):0);
  const base=form==='domain'?20:x.mode==='confluence'?15:x.mode==='relay'?8:10;
  const outputPercent=base+(matched?(mastered?25+Math.min(20,5*breadth):10):0);
  choices.push({foundation:v.signature,form,control,outputPercent,essences,matched,magicalEvasion:x.mobile?control+(mastered?3:0):form==='domain'?2:0,until:v.until});
 }
 // A personal World is anchored to its actual realm, not an equipped mobile
 // release. Its authority reinforces only its own essence-compatible magic.
 const w=m.apex?.world,world=m.apex?.personalWorlds?.[w?.signature];
 if(world&&active(s,a,w,seconds)&&world.witnessed.includes(w.signature)){
  const l=s.arcaneLaws[m.law],essences=[...new Set(world.witnessed.flatMap(id=>s.arcaneSpells[id].components.filter(k=>l.principles[k].kind==='essence')))],matched=!!spell?.components.some(k=>essences.includes(k)),breadth=world.witnessed.filter(k=>k!==w.signature).length;
  const control=l.apex.worldBonus+Math.min(4,breadth);
  if(!spell||matched)choices.push({foundation:w.signature,form:'world',control,outputPercent:35+Math.min(20,5*breadth),essences,matched,magicalEvasion:0,structuralPercent:40+Math.min(20,5*breadth),until:w.until});
 }
 const resistance=x=>x.structuralPercent??(x.magicalEvasion?Math.min(75,x.magicalEvasion*5):x.form==='domain'?25:0);
 // Explicit environmental operations use their selected architecture;
 // ordinary casting and defence still choose one strongest presence.
 return choices.filter(x=>!requiredForm||x.form===requiredForm).sort((x,y)=>(defence?resistance(y)-resistance(x):0)||y.outputPercent-x.outputPercent||y.control-x.control)[0]??null;
}
const members=(id,x)=>[id,...(x.secondary?[x.secondary]:[]),...(x.applications??[])];
// A differentiated constellation must already know and have witnessed
// its constituent circuits and apertures; naming an outlet is not proof.
const outletAssignmentValid=(id,expression,record)=>!own(expression,'outletSpells')||record?.mode==='relay'&&Array.isArray(expression.outletSpells)&&Array.isArray(record.witnessed)&&Array.isArray(record.relayWitnesses)&&expression.outletSpells.every((spell,i)=>members(id,record).includes(spell)&&record.witnessed.includes(spell)&&record.relayWitnesses.includes(i));
const applicationExpression=(s,id,x)=>only(x,['mode','parent','form'])&&x.mode==='application'&&['release','domain'].includes(x.form)&&typeof x.parent==='string'&&x.parent!==id&&s.arcaneSpells[x.parent]?.law===s.arcaneSpells[id]?.law;
const signatures=(d,form)=>form==='release'?d.personalReleases:d.personalDomains;
// Ordinary reactivation of a personal foundation reconstructs the same
// architecture. It cannot quietly substitute the cheaper generic form.
function expressionFor(d,form,p){
 if(p.expression)return p.expression;
 const x=signatures(d,form)?.[p.subject];
 if(!x)return null;
 if(x.mode==='relay')return {mode:x.mode,form:x.form,anchors:structuredClone(x.anchors),...(x.outletSpells?{outletSpells:[...x.outletSpells]}:{}),...(x.evolves?{evolves:x.evolves}:{}),...(x.precursor?{precursor:x.precursor}:{})};
 return {mode:x.mode,...(x.secondary?{secondary:x.secondary}:{}),...(x.evolves?{evolves:x.evolves}:{}),...(x.precursor?{precursor:x.precursor}:{})};
}
function compatibleApplication(s,a,l,m,parent,id,form,metrics){
 const d=m.advanced??{},root=proven(s,m,parent),spell=proven(s,m,id);
 return !!(root&&spell&&id!==parent&&!spell.sustained&&authored(s,a,id)&&d.integrated?.includes(id)&&m.middle?.refined?.includes(id)&&metrics(l,spell).complexity>=(form==='release'?14:16)&&root.components.some(k=>l.principles[k].kind==='essence'&&spell.components.includes(k)));
}
function validApplications(s,a,l,m,parent,x,form,metrics){
 if(!own(x,'applications'))return true;
 const xs=x.applications;
 return Array.isArray(xs)&&xs.length>0&&new Set(xs).size===xs.length&&x.witnessed?.includes(parent)&&xs.every(id=>id!==x.secondary&&compatibleApplication(s,a,l,m,parent,id,form,metrics));
}
function prepareApplication(s,a,l,m,p,metrics){
 const x=p.expression,d=m.advanced??{},form=x?.form,root=signatures(d,form)?.[x?.parent];
 if(!l.refinementLaw||s.embodiedAscension!==true||!applicationExpression(s,p.subject,x)||!root?.witnessed?.includes(x.parent)||members(x.parent,root).includes(p.subject)||!compatibleApplication(s,a,l,m,x.parent,p.subject,form,metrics))return {reason:'arcane-capability'};
 return {cost:l.advanced.integrationCost};
}
function eligibleSignature(s,a,l,m,id,x,metrics){const d=m.advanced??{},p=proven(s,m,id);if(!l.refinementLaw||!p||p.sustained||!expressionValid(s,id,x)||!authored(s,a,id)||!d.integrated?.includes(id)||metrics(l,p).complexity<14)return false;
 if(x.mode==='relay'&&(!p.components.includes('shape')||x.anchors.length>Math.min(6,m.circle-10)||x.anchors.some(p=>Math.hypot(p.x,p.y)>2*m.circle)))return false;
 if(x.mode==='confluence'){const second=proven(s,m,x.secondary);if(m.circle<14||!second||second.sustained||!authored(s,a,x.secondary)||!d.integrated.includes(x.secondary)||metrics(l,second).complexity<14||!p.components.some(k=>l.principles[k].kind==='essence'&&second.components.includes(k))||!metrics(l,second).applications.some(k=>!metrics(l,p).applications.includes(k)))return false;}
 // A personal sustained figure can be reworked into a Release, but its
 // actual proven circuit and demonstrated embodiment must be retained.
 if(x.precursor){const parent=m.middle?.personalProjections?.[x.precursor],formula=proven(s,m,x.precursor);if(!formula?.sustained||parent?.mode!=='projection'||!parent.uses||!m.middle.sustainProofs?.includes(x.precursor)||!formula.components.every(k=>p.components.includes(k)))return false;}
 if(x.evolves){const parent=d.personalReleases?.[x.evolves];if(!parent||!parent.witnessed.includes(x.evolves)||!d.releaseProofs?.includes(x.evolves))return false;}return true;}
export function validateAdvancedTarget(s,l,p){if(['evolve-release','evolve-domain'].includes(p.kind)){if(!l.advanced||!l.refinementLaw||!only(p,['law','kind','seconds','dc','subject','expression'])||p.seconds<8||s.arcaneSpells[p.subject]?.law!==p.law||!(p.kind==='evolve-release'?expressionValid(s,p.subject,p.expression):domainExpressionValid(s,p.subject,p.expression)))throw Error('invalid Arcane manifestation evolution');return;}if(p.kind==='lower-domain-screen'){if(!l.advanced||!l.refinementLaw||!only(p,['law','kind','seconds','dc','subject'])||p.seconds<3||s.arcaneSpells[p.subject]?.law!==p.law)throw Error('invalid Domain screen dismissal');return;}if(p.kind==='mature-manifestation'){if(!l.advanced||!l.refinementLaw||!only(p,['law','kind','seconds','dc','subject','expression'])||p.seconds<8||s.arcaneSpells[p.subject]?.law!==p.law||!maturityDesign(p.expression)||p.expression.form==='world'&&!l.apex)throw Error('invalid Arcane manifestation maturation');return;}if(['dismiss-release','dismiss-domain'].includes(p.kind)){if(!l.advanced||!l.refinementLaw||!only(p,['law','kind','seconds','dc','subject'])||p.seconds<3||s.arcaneSpells[p.subject]?.law!==p.law)throw Error('invalid personal manifestation dismissal');return;}if(['sever-release-outlet','restore-release-outlet','guide-release-outlet'].includes(p.kind)){if(!l.advanced||!l.refinementLaw||!only(p,['law','kind','seconds','dc','subject','expression'])||p.seconds<6||s.arcaneSpells[p.subject]?.law!==p.law||!outletTarget(s,p))throw Error('invalid Release outlet action');return;}if(p.kind==='resist-world-layer'){if(!l.advanced||!l.refinementLaw||!only(p,['law','kind','seconds','dc','subject','expression'])||p.seconds<6||s.arcaneSpells[p.subject]?.law!==p.law||!resistDesign(s,p))throw Error('invalid World layer resistance');return;}if(p.kind==='sever-domain-screen'){if(!l.advanced||!l.refinementLaw||!only(p,['law','kind','seconds','dc','subject','expression'])||p.seconds<6||s.arcaneSpells[p.subject]?.law!==p.law||!severScreenDesign(s,p))throw Error('invalid Domain screen severance');return;}if(p.kind==='develop-domain-screen'){if(!l.advanced||!l.refinementLaw||!only(p,['law','kind','seconds','dc','subject','expression'])||p.seconds<6||!screenDesign(p.expression)||s.arcaneSpells[p.subject]?.law!==p.law)throw Error('invalid refracting Domain screen');return;}if(p.kind==='develop-application'){if(!l.advanced||!l.refinementLaw||own(p,'effort')||!applicationExpression(s,p.subject,p.expression)||s.arcaneSpells[p.subject]?.law!==p.law)throw Error('invalid personal Arcane application');return;}if(own(p,'expression')&&(!l.refinementLaw||!(['raise-release','evolve-release'].includes(p.kind)?expressionValid(s,p.subject,p.expression):p.kind==='raise-domain'&&domainExpressionValid(s,p.subject,p.expression))))throw Error('invalid personal Release expression');if(!l.advanced||own(p,'effort')||!own(s.arcaneSpells,p.subject)||s.arcaneSpells[p.subject].law!==p.law)throw Error('invalid advanced arcane target');}
export function validateAdvancedState(s,a,l,m,metrics){const d=m.advanced;if(!d){if(m.circle>=11)throw Error('missing advanced arcane evidence');return;}if(!l.advanced||!only(d,['integrated','release','domain','releaseProofs','convergenceProofs','domainProofs','personalReleases','personalDomains']))throw Error('invalid advanced arcane state');
 if(own(d,'personalReleases')){if(!only(d.personalReleases,Object.keys(s.arcaneSpells))||!Object.keys(d.personalReleases).length)throw Error('invalid personal Releases');for(const [id,x] of Object.entries(d.personalReleases)){if(!only(x,['mode','secondary','evolves','mobile','witnessed','form','anchors','relayWitnesses','applications','maturation','outletSpells','precursor'])||!validManifestationMaturity(m,'release',id,x)||!validApplications(s,a,l,m,id,x,'release',metrics)||!outletAssignmentValid(id,x,x)||!eligibleSignature(s,a,l,m,id,x.mode==='relay'?{mode:x.mode,form:x.form,anchors:x.anchors,...(own(x,'outletSpells')?{outletSpells:x.outletSpells}:{}),...(x.evolves?{evolves:x.evolves}:{}),...(x.precursor?{precursor:x.precursor}:{})}:{mode:x.mode,...(x.secondary?{secondary:x.secondary}:{}),...(x.evolves?{evolves:x.evolves}:{}),...(x.precursor?{precursor:x.precursor}:{})},metrics)||x.mode==='relay'&&(!Array.isArray(x.relayWitnesses)||new Set(x.relayWitnesses).size!==x.relayWitnesses.length||!x.relayWitnesses.every(i=>int(i,0,x.anchors.length-1))||x.relayWitnesses.length>0&&!x.witnessed.length)||x.mode!=='relay'&&['form','anchors','relayWitnesses','outletSpells'].some(k=>own(x,k))||x.mobile!==mobileRelease(x)||!Array.isArray(x.witnessed)||new Set(x.witnessed).size!==x.witnessed.length||!x.witnessed.every(k=>members(id,x).includes(k)&&d.releaseProofs?.includes(k)))throw Error('invalid personal Release identity');}}
 if(own(d,'personalDomains')){if(!only(d.personalDomains,Object.keys(s.arcaneSpells))||!Object.keys(d.personalDomains).length)throw Error('invalid personal Domains');for(const [id,x] of Object.entries(d.personalDomains)){if(!only(x,['mode','secondary','witnessed','applications','screen','maturation'])||!validManifestationMaturity(m,'domain',id,x)||!validApplications(s,a,l,m,id,x,'domain',metrics)||!eligibleDomain(s,a,l,m,id,{mode:x.mode,secondary:x.secondary},metrics)||own(x,'screen')&&(!only(x.screen,['name','appearance','from','to','contacts','enclosure'])||!screenDesign(screenSpec(x.screen))||!int(x.screen.contacts,x.screen.enclosure?1:0,Number.MAX_SAFE_INTEGER)||!Array.isArray(x.witnessed)||!screenEligible(s,l,id,x))||!Array.isArray(x.witnessed)||new Set(x.witnessed).size!==x.witnessed.length||!x.witnessed.every(k=>members(id,x).includes(k)&&d.domainProofs?.includes(k)))throw Error('invalid personal Domain identity');}}
 for(const [k,min,structures,duration] of [['release',12,'formation-13',l.advanced.releaseDuration],['domain',14,'formation-15',l.advanced.domainDuration]])if(own(d,k)){const v=d[k];if(!only(v,['spell','location','until','signature','origin','screenOrigin','disabledOutlets','outletPositions'])||own(v,'signature')&&(v.signature!==v.spell||!(k==='release'?d.personalReleases:d.personalDomains)?.[v.signature])||!proven(s,m,v.spell)||typeof v.location!=='string'||!v.location||!int(v.until,1,Number.MAX_SAFE_INTEGER)||v.until-s.time>arcaneManifestationDuration(m,l,k,v.signature)||m.circle<min||!m.open.includes(structures)||!d.integrated?.includes(v.spell))throw Error('invalid arcane manifestation');const x=k==='release'&&d.personalReleases?.[v.signature];if(x?.mode==='relay'?(!point(v.origin,1000000)||!relayPoints(v.origin,x).every(p=>point(p,1000000))):own(v,'origin'))throw Error('invalid Arcane relay position');if(own(v,'outletPositions')&&(x?.mode!=='relay'||!s.arcaneSpells[v.signature].components.includes('motion')||!Array.isArray(v.outletPositions)||v.outletPositions.length!==x.anchors.length||!v.outletPositions.every((p,i)=>point(p,1000000)&&span(p,v.origin)>0&&span(p,v.origin)<=2*m.circle&&(span(p,relayPoints(v.origin,x)[i])===0||x.relayWitnesses.includes(i)))||new Set(v.outletPositions.map(p=>p.x+','+p.y)).size!==v.outletPositions.length))throw Error('invalid guided Arcane outlets');if(own(v,'disabledOutlets')&&(x?.mode!=='relay'||!Array.isArray(v.disabledOutlets)||!v.disabledOutlets.length||new Set(v.disabledOutlets).size!==v.disabledOutlets.length||!v.disabledOutlets.every(i=>int(i,0,x.anchors.length-1))))throw Error('invalid disabled Arcane outlets');if(own(v,'screenOrigin')&&(k!=='domain'||!d.personalDomains?.[v.signature]?.screen||!point(v.screenOrigin,1000000)||!endpoints(v.screenOrigin,d.personalDomains[v.signature].screen).every(p=>point(p,1000000))))throw Error('invalid Arcane screen position');}
 for(const [k,min,complexity] of [['integrated',10,12],['releaseProofs',12,14],['convergenceProofs',13,15],['domainProofs',14,16]])if(own(d,k)&&(!Array.isArray(d[k])||!d[k].length||new Set(d[k]).size!==d[k].length||m.circle<min||!d[k].every(id=>{const p=proven(s,m,id);return p&&metrics(l,p).complexity>=complexity&&m.middle?.refined?.includes(id)&&(k==='integrated'||d.integrated?.includes(id))&&(k!=='releaseProofs'&&k!=='convergenceProofs'||!!d.release)&&(k!=='domainProofs'||!!d.domain); })))throw Error('invalid advanced arcane proof');}
export function prepareAdvanced(s,a,l,m,p,metrics){const d=m.advanced??{},c=l.advanced,sp=proven(s,m,p.subject),bad={reason:'arcane-capability'};if(!c||!sp||!m.middle?.refined?.includes(p.subject))return bad;if(p.kind==='lower-domain-screen'){const v=d.domain;return s.embodiedAscension===true&&l.refinementLaw&&v?.signature===p.subject&&v.screenOrigin&&arcaneLayer(s,a,'domain',p.subject,p.seconds)?{cost:2}:bad;}if(p.kind==='mature-manifestation'){const x=p.expression,record=manifestationRecord(m,x?.form,p.subject);if(s.embodiedAscension!==true||!l.refinementLaw||!maturityDesign(x)||!record?.witnessed.includes(p.subject)||record.maturation?.includes(x.focus)||m.circle<maturityMin[x.form]||m.stability<Math.ceil(l.stability/2)||!authored(s,a,p.subject)||!d.integrated?.includes(p.subject))return bad;return {cost:c.integrationCost+metrics(l,sp).mu};}if(['dismiss-release','dismiss-domain'].includes(p.kind)){const form=p.kind.slice(8),v=d[form];return s.embodiedAscension===true&&l.refinementLaw&&v?.signature===p.subject&&arcaneLayer(s,a,form,p.subject,p.seconds)?{cost:2}:bad;}if(['sever-release-outlet','restore-release-outlet','guide-release-outlet'].includes(p.kind))return prepareOutlet(s,a,l,m,p,sp,metrics);if(p.kind==='resist-world-layer')return prepareLayerResistance(s,a,l,m,p,sp,metrics);if(p.kind==='sever-domain-screen')return prepareScreenSeverance(s,a,l,m,p,sp,metrics);if(p.kind==='develop-domain-screen'){
 const v=d.domain,x=d.personalDomains?.[p.subject],pos=s.actors[a].combatCoordinates,design=p.expression,prior=x?.screen;
 if(s.embodiedAscension!==true||!x||!screenEligible(s,l,p.subject,x)||!active(s,a,v,p.seconds)||arcaneLayerSuppressed(s,a,'domain',v)||v.signature!==p.subject||!pos||pos.location!==s.actors[a].location||!screenDesign(design)||!endpoints(pos,design).every(p=>point(p,1000000)))return bad;
 const evolving=!!(design.enclosure&&!prior?.enclosure);
 if(evolving){
  if(!prior?.contacts||v.screenOrigin||span(prior.from,design.from)!==0||span(prior.to,design.to)!==0||m.stability<Math.ceil(l.stability/2))return bad;
 }else if(v.screenOrigin&&(!prior?.contacts||span(v.screenOrigin,pos)===0)||prior&&JSON.stringify(screenSpec(prior))!==JSON.stringify(screenSpec(design)))return bad;
 const edgesCount=design.enclosure?screenVertices(design).length:1;
 return {cost:c.integrationCost+edgesCount*metrics(l,sp).mu+(evolving?c.integrationCost:0)};
}if(p.kind==='develop-application')return prepareApplication(s,a,l,m,p,metrics);const complexity=metrics(l,sp).complexity;if(p.kind==='integrate-circuit'){if(m.circle<10||complexity<12||!m.open.includes('formation-11')||d.integrated?.includes(p.subject))return bad;return {cost:c.integrationCost};}const evolving=['evolve-release','evolve-domain'].includes(p.kind),release=['evolve-release','raise-release'].includes(p.kind),k=release?'release':'domain',duration=arcaneManifestationDuration(m,l,k,p.subject),expression=expressionFor(d,k,p);if(m.circle<(release?12:14)||complexity<(release?14:16)||!m.open.includes(release?'formation-13':'formation-15')||!d.integrated?.includes(p.subject)||d[k]?.signature&&d[k].until>s.time||(release?fundedRelease(s,a,d[k]):active(s,a,d[k]))&&(d[k].spell===p.subject||!!expression||arcaneLayerSuppressed(s,a,k,d[k]))||s.time>Number.MAX_SAFE_INTEGER-p.seconds-duration)return bad;if(!release&&!d.convergenceProofs?.length)return bad;
 if(evolving&&!p.expression)return bad;
 if(expression){const x=expression,prior=(release?d.personalReleases:d.personalDomains)?.[p.subject];if(s.embodiedAscension!==true||!(release?eligibleSignature(s,a,l,m,p.subject,x,metrics):eligibleDomain(s,a,l,m,p.subject,x,metrics)))return bad;
  // Evolution is a paid re-expression of an earned architecture, not
  // an alternative initial activation or a cosmetic rename. The old
  // Release must have ended; its demonstrated repertoire is retained.
  if(evolving){
   if(!prior?.witnessed.includes(p.subject)||m.stability<Math.ceil(l.stability/2))return bad;
   const differentiated=release&&prior.mode==='relay'&&x.mode==='relay'&&own(x,'outletSpells')&&sameRelayGeometry(prior,x)&&JSON.stringify(prior.outletSpells)!==JSON.stringify(x.outletSpells)&&outletAssignmentValid(p.subject,x,prior);
   if(release?(prior.mode===x.mode&&!differentiated||prior.evolves!==x.evolves||prior.precursor!==x.precursor||own(x,'outletSpells')&&!differentiated):prior.secondary===x.secondary||!prior.witnessed.includes(x.secondary))return bad;
   if(prior.secondary&&prior.secondary!==x.secondary&&!compatibleApplication(s,a,l,m,p.subject,prior.secondary,k,metrics))return bad;
  }else if(!prior&&own(x,'outletSpells')||prior&&(prior.mode!==x.mode||prior.secondary!==x.secondary||prior.evolves!==x.evolves||prior.precursor!==x.precursor||x.mode==='relay'&&!sameRelay(prior,x)))return bad;
 const transforming=release&&!prior&&x.precursor;
 if(transforming){const v=arcaneLayer(s,a,'sustained',x.precursor,p.seconds);if(!v?.projection||arcaneLayerSuppressed(s,a,'sustained',v))return bad;}
 if(x.mode==='relay'){const pos=s.actors[a].combatCoordinates;if(!pos||pos.location!==s.actors[a].location||!relayPoints(pos,x).every(p=>point(p,1000000)))return bad;}return {cost:arcaneManifestationActivationCost(m,k,p.subject,c[k+'Cost']+(x.outletSpells?x.outletSpells.reduce((sum,id)=>sum+metrics(l,s.arcaneSpells[id]).mu,0):metrics(l,sp).mu*(x.mode==='relay'?x.anchors.length:1))+(x.secondary?metrics(l,s.arcaneSpells[x.secondary]).mu:0))+(evolving||transforming?c.integrationCost:0)};}return {cost:c[k+'Cost']};}
export function applyAdvanced(s,a,l,m,p){const d=m.advanced??={};if(p.kind==='lower-domain-screen'){delete d.domain.screenOrigin;return;}if(p.kind==='mature-manifestation'){const x=manifestationRecord(m,p.expression.form,p.subject);(x.maturation??=[]).push(p.expression.focus);return;}if(['dismiss-release','dismiss-domain'].includes(p.kind)){d[p.kind.slice(8)].until=s.time;return;}if(p.kind==='sever-release-outlet'){const v=s.arcane[p.expression.owner].advanced.release;(v.disabledOutlets??=[]).push(p.expression.index);return;}if(p.kind==='guide-release-outlet'){const v=d.release,x=d.personalReleases[p.subject];v.outletPositions=structuredClone(deployedRelayPoints(v,x));v.outletPositions[p.expression.index]=structuredClone(p.expression.point);return;}if(p.kind==='restore-release-outlet'){const v=d.release;v.disabledOutlets=v.disabledOutlets.filter(i=>i!==p.expression.index);if(!v.disabledOutlets.length)delete v.disabledOutlets;return;}if(p.kind==='resist-world-layer'){delete s.arcane[p.expression.owner].apex.world.overwritten;return;}if(p.kind==='sever-domain-screen'){delete s.arcane[p.expression.owner].advanced.domain.screenOrigin;return;}if(p.kind==='develop-domain-screen'){const x=d.personalDomains[p.subject],pos=s.actors[a].combatCoordinates;if(!x.screen||p.expression.enclosure&&!x.screen.enclosure)x.screen={...structuredClone(p.expression),contacts:x.screen?.contacts??0};d.domain.screenOrigin={x:pos.x,y:pos.y};return;}if(p.kind==='develop-application'){const x=p.expression,root=signatures(d,x.form)[x.parent];(root.applications??=[]).push(p.subject);return;}if(p.kind==='integrate-circuit'){(d.integrated??=[]).push(p.subject);return;}const k=['raise-release','evolve-release'].includes(p.kind)?'release':'domain',expression=expressionFor(d,k,p);if(expression){const x=expression,signatures=k==='release'?(d.personalReleases??={}):(d.personalDomains??={});if(['evolve-release','evolve-domain'].includes(p.kind)){
 const prior=signatures[p.subject],applications=[...new Set([...(prior.applications??[]),...(prior.secondary?[prior.secondary]:[])])].filter(id=>id!==x.secondary);
 signatures[p.subject]={...structuredClone(x),...(k==='release'?{mobile:mobileRelease(x)}:{}),witnessed:[...prior.witnessed],...(applications.length?{applications}:{}),...(prior.maturation?{maturation:[...prior.maturation]}:{}),...(prior.screen?{screen:structuredClone(prior.screen)}:{}),...(x.mode==='relay'?{relayWitnesses:prior.mode==='relay'&&sameRelayGeometry(prior,x)?[...prior.relayWitnesses]:[]}:{})};
 }else {if(k==='release'&&!signatures[p.subject]&&x.precursor){const v=[m.middle.sustained,m.middle.parallelSustained].find(v=>v?.spell===x.precursor&&v.projection&&v.until>=s.time);v.until=s.time;}signatures[p.subject]??={...structuredClone(x),...(k==='release'?{mobile:mobileRelease(x)}:{}),witnessed:[],...(x.mode==='relay'?{relayWitnesses:[]}:{})};}}d[k]={spell:p.subject,location:s.actors[a].location,until:s.time+arcaneManifestationDuration(m,l,k,p.subject),...(expression?{signature:p.subject}:{}),...(expression?.mode==='relay'?{origin:{x:s.actors[a].combatCoordinates.x,y:s.actors[a].combatCoordinates.y}}:{})};}
export function advancedEvidence(s,l,m,c,metrics,eligible){const d=m.advanced??{},has=(ids,predicate=()=>true)=>!!ids?.length&&ids.some(k=>{const p=proven(s,m,k);return p&&predicate(p)&&metrics(l,p).complexity>=c+1&&eligible(l,{...m,circle:c-1},p);});switch(c){case 11:return has(d.integrated);case 12:return has(Object.keys(m.spells),p=>p.components.filter(k=>l.principles[k].kind==='essence').length===3);case 13:return has(d.releaseProofs);case 14:return has(d.convergenceProofs);case 15:return has(d.domainProofs);default:return false;}}
export function advancedUse(s,a,l,m,p,r,seconds,use,metrics){const d=m.advanced??{},c=l.advanced;if(!c)return use;let cost=use.cost,modifier=use.modifier,relay; if(own(r,'relay')){const v=d.release,x=d.personalReleases?.[v?.signature];if(r.manifestation!=='release'||x?.mode!=='relay'||!members(v.signature,x).includes(r.spell)||!releaseActive(s,a,v,seconds)||(!int(r.relay,0,x.anchors.length-1)||v.disabledOutlets?.includes(r.relay))||x.outletSpells&&x.outletSpells[r.relay]!==r.spell)return {reason:'arcane-capability'};relay={index:r.relay,origin:deployedRelayPoints(v,x)[r.relay]};}const integrated=d.integrated?.includes(r.spell);if(integrated)cost=Math.max(1,cost-c.efficiency);if(relay&&d.personalReleases[d.release.signature].outletSpells)cost=Math.max(1,Math.ceil(cost*3/4));if(r.manifestation){const k=r.manifestation,v=d[k];if(!(k==='release'?releaseActive(s,a,v,seconds):active(s,a,v,seconds)&&!arcaneLayerSuppressed(s,a,'domain',v))||!integrated||m.circle<(k==='release'?12:14))return {reason:'arcane-capability'};if(k==='release'?(v.signature?!members(v.signature,d.personalReleases[v.signature]).includes(r.spell):v.spell!==r.spell):v.signature?!members(v.signature,d.personalDomains[v.signature]).includes(r.spell)||!metrics(l,p).applications.includes(r.application):!metrics(l,s.arcaneSpells[v.spell]).applications.includes(r.application))return {reason:'arcane-capability'};modifier=Math.max(modifier,c[k+'Bonus']);}const presence=arcaneManifestationPresence(s,a,m,seconds,p);
 if(presence&&!r.manifestation&&!r.origin&&!p.sustained)modifier+=presence.control;
 return {...use,cost,modifier,manifestation:r.manifestation,...(presence&&!r.origin&&!p.sustained?{presence}:{}),...(relay?{relay}:{}),...(r.manifestation==='release'&&d.release.signature?{personalRelease:d.release.signature}:{}),...(r.manifestation==='domain'&&d.domain.signature?{personalDomain:d.domain.signature}:{})};}
export function recordAdvancedUse(s,l,m,p,metrics){if(!l.advanced||!p.manifestation)return;const d=m.advanced,complexity=metrics(l,s.arcaneSpells[p.spell]).complexity;const add=k=>{if(!(d[k]??=[]).includes(p.spell))d[k].push(p.spell);};if(p.manifestation==='release'&&complexity>=14){add('releaseProofs');if(p.personalRelease){const x=d.personalReleases[p.personalRelease];if(!x.witnessed.includes(p.spell))x.witnessed.push(p.spell);if(p.relay&&!x.relayWitnesses.includes(p.relay.index))x.relayWitnesses.push(p.relay.index);}}if(p.manifestation==='release'&&p.field&&m.circle>=13&&complexity>=15)add('convergenceProofs');if(p.manifestation==='domain'&&complexity>=16){add('domainProofs');if(p.personalDomain){const x=d.personalDomains[p.personalDomain];if(!x.witnessed.includes(p.spell))x.witnessed.push(p.spell);}}}
export function advancedView(s,a,m){const d=m.advanced;if(!d)return {};return {advanced:{...structuredClone(d),...(arcaneManifestationPresence(s,a,m)?{activePresence:arcaneManifestationPresence(s,a,m)}:{}),...Object.fromEntries(['release','domain'].filter(k=>d[k]).map(k=>[k,{...d[k],active:k==='release'?releaseActive(s,a,d[k]):active(s,a,d[k])&&!arcaneLayerSuppressed(s,a,k,d[k]),...(arcaneLayerSuppressed(s,a,k,d[k])?{suppressed:true}:{}),...(k==='release'&&d.personalReleases?.[d[k].signature]?.mode==='relay'?{anchors:deployedRelayPoints(d[k],d.personalReleases[d[k].signature])}:{})}]))}};}
