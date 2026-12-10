import {arcaneLayerSuppressed} from './arcane-world-layer.mjs';
import {architectureCondition} from './native-trauma.mjs';
import {covenantFieldPressure} from './covenant-apex.mjs';
import {soulManifestationPresence} from './soul-manifestation.mjs';
import {divineEdictPresence} from './godhood-advanced.mjs';
// Persistent native fields are owned by their existing manifestations and
// clock. This module reads them; it neither creates fields nor spends uses.
// Only participants in a hostile combat application are compared, never
// bystanders, allies, or unseen remote sources.
const live=(s,a)=>!!s.actors[a]?.living?.health.hp&&!s.lifecycles?.[a]?.death&&!s.reincarnations?.[a];
const timed=(s,v,n)=>!!v&&v.until>s.time&&v.until-s.time>=n;
const local=(s,a,loc)=>live(s,a)&&s.actors[a].location===loc;
const scale=(v,condition,max)=>Number.isSafeInteger(v)&&v>0&&condition>0&&max>0?Math.floor(Math.min(100,v)*Math.min(1,condition/max)):0;
const cap=x=>Math.min(6,Math.max(0,Math.floor(x)));
export function localAuthorities(s,a,loc,seconds,kind){
 if(!local(s,a,loc))return [];
 const fields=[],add=(system,form,strength,personal=0)=>{const condition=architectureCondition(s,a,system);if(strength>0||personal>0)fields.push({system,form,strength:cap(strength*condition/100)+Math.floor(Math.min(6,Math.max(0,personal))*condition/100)});};
 if(kind==='magical'){
  const m=s.arcane?.[a],l=s.arcaneLaws?.[m?.law],w=m?.apex?.world,d=m?.advanced?.domain;
  if(l?.refinementLaw&&m.stability>0){
   if(m.circle>=15&&timed(s,w,seconds)&&w.location===loc)add('arcane','arcane-world',scale(l.apex?.worldBonus,m.stability,l.stability)/2);
   else if(m.circle>=14&&timed(s,d,seconds)&&d.location===loc&&!arcaneLayerSuppressed(s,a,'domain',d)){const signature=m.advanced?.personalDomains?.[d.signature],witnessed=signature?.witnessed??[];const personal=s.embodiedAscension===true&&witnessed.includes(d.signature)?Math.min(6,2+witnessed.length)*m.stability/l.stability:0;add('arcane','arcane-domain',scale(l.advanced?.domainBonus,m.stability,l.stability)/2,personal);}
  }
 }
 if(kind==='spiritual'){
  const m=s.souls?.[a],l=s.soulLaws?.[m?.law],d=m?.manifestations?.domain;
  if(l?.refinementLaw&&m.proofs.length>=12&&timed(s,d,seconds)&&d.location===loc)
   add('soul','soul-domain',scale(m.authority,Math.min(m.integrity,m.coherence,m.consciousness),100)/2,Math.floor((soulManifestationPresence(s,a,seconds)?.control??0)/2));
  }
 if(['kinetic','magical','spiritual'].includes(kind))add('covenant','covenant-resonance',covenantFieldPressure(s,a,seconds,kind));
 if(kind==='magical'||kind==='kinetic'){
  const m=s.dimensional?.[a],l=s.dimensionalLaws?.[m?.law],d=m?.authority,anchor=s.dimensionalAnchors?.[d?.anchor];
  if(l?.refinementLaw&&m.proofs.length>=13&&timed(s,d,seconds)&&m.anchors.includes(d.anchor)&&anchor?.law===m.law&&anchor.location===loc&&m.integrity>0&&m.strain<l.strain)
   add('dimensional','spatial-authority',scale(m.inner?.primordial?8:4,m.integrity,l.integrity)*(1-m.strain/l.strain));
 }
 if(kind==='magical'||kind==='spiritual'){
  const m=s.mysticism?.[a],l=s.mysticismLaws?.[m?.law],d=m?.domain,site=s.mysticismSites?.[d?.site];
  if(l?.refinementLaw&&m.proofs.length>=10&&live(s,m.patron)&&timed(s,d,seconds)&&d.remaining>0&&site?.law===m.law&&site.patron===m.patron&&site.location===loc)
   add('mysticism','sacred-domain',3);
  const g=s.divineFirmaments?.[a],law=s.divineFirmamentLaws?.[g?.law],v=g?.manifestation,domain=s.divineDomains?.[g?.domain];
  if(law?.refinementLaw&&g.proofs.length>=7&&timed(s,v,seconds)&&v.remaining>0&&domain?.law===g.law&&domain.location===loc)
   add('godhood','divine-manifestation',5);
 }
 const edict=divineEdictPresence(s,a,seconds),record=s.divineFirmaments?.[a]?.personalEdicts?.[edict?.foundation];if(edict&&record?.channels.includes(kind))add('godhood','personal-divine-edict',0,edict.control);
 return fields.filter(x=>x.strength>0);
}
const strongest=fields=>fields.reduce((best,x)=>!best||x.strength>best.strength?x:best,null);
// A field protects its owner against a matching incoming channel. To exert
// offensive pressure the attacker must deliver a paid native application
// of that field's own discipline. Multiple fields do not stack.
export function domainContest(s,a,b,t,seconds,offense,refined){
 const kind=t.combat.damageKind,loc=t.location;
 const defend=strongest(localAuthorities(s,b,loc,seconds,kind));
 const own=localAuthorities(s,a,loc,seconds,kind);
 const attack=strongest(own),offensive=refined&&offense?strongest(own.filter(x=>x.system===offense.system)):null;
 const suppression=Math.max(0,(defend?.strength??0)-(attack?.strength??0));
 const penetration=Math.max(0,(offensive?.strength??0)-(defend?.strength??0));
 if(!defend&&!offensive)return null;
 const adjustment=suppression-penetration;
 return {adjustment,report:{outcome:adjustment>0?'suppressed':adjustment<0?'dominant':'contested',...(defend?{defending:defend.form}:{}),...((adjustment<0?offensive:attack)?{attacking:(adjustment<0?offensive:attack).form}:{})}};
}
// Neither a domain nor a one-use guard stacks without bound. Opposed
// pressures cancel, while coincident pressures take the stronger value.
export function combinedAuthorityPressure(counter,domain){
 const a=counter?.adjustment??0,b=domain?.adjustment??0;
 return Math.max(a,b,0)+Math.min(a,b,0);
}
