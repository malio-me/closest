// A portable inscription bound to a unique crafted object is not a second
// transferable object. The goods stock is authoritative for physical possession.
import {equipmentCondition} from './crafted-equipment.mjs';
import {inscriptionMaterials} from './runic-materials.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
export function validRunicHost(s,site){
 const h=site.host;if(h===undefined)return true;
 if(!site.portable||!rec(h)||Object.keys(h).length!==3||!['item','property','minimum'].every(k=>own(h,k))||typeof h.item!=='string'||typeof h.property!=='string'||!Number.isSafeInteger(h.minimum)||h.minimum<1)return false;
 const x=s.goods?.items[h.item]?.creationRecord,e=x&&s.goods.recipes[x.design]?.creation?.equipment;
 return !!e&&own(x.properties,h.property)&&x.properties[h.property]>=h.minimum&&!own(inscriptionMaterials(s,site),h.item);
}
export function hostPossessed(s,a,site){return !site?.host||s.goods?.stocks[a]?.[site.host.item]===1;}
export function hostSound(s,a,site){
 if(!hostPossessed(s,a,site))return false;
 return !site?.host||equipmentCondition(s,site.host.item)?.remaining!==0;
}
function actorOwner(s,item){return Object.keys(s.actors).find(a=>s.actors[a].living&&s.goods?.stocks[a]?.[item]===1);}
export function validHostRecord(s,site,v){
 if(!site?.host)return true;
 const a=actorOwner(s,site.host.item);
 return (!a||v.owner===a)&&!['offer','salePrice','transferred'].some(k=>own(v,k));
}
export function reconcileRunicHosts(s){
 for(const [k,v] of Object.entries(s.runicArtifacts??{})){
  const h=s.runicSites[k]?.host;if(!h)continue;
  const a=actorOwner(s,h.item);if(a)v.owner=a;
 }
}
export function hostUse(s,a,t,site){
 if(!site?.host)return true;
 if(!hostSound(s,a,site))return false;
 if(!t.combat)return true;
 return t.combat.kind==='strike'&&t.combat.weapon===true&&s.goods.equipment?.[a]?.weapon===site.host.item;
}
export function hostInventoryView(s,a,item){
 return Object.entries(s.runicArtifacts??{}).filter(([k,v])=>s.runicSites[k]?.host?.item===item&&v.owner===a&&hostPossessed(s,a,s.runicSites[k])).map(([site,v])=>({site,pattern:s.runicSites[site].pattern,integrity:v.integrity,charge:v.charge,proven:v.proven}));
}

function architecture(s,item){
 const record=s.goods.items[item].creationRecord,e=s.goods.recipes[record.design].creation.equipment;
 const d=e.inscription;if(!d)return null;
 return {maximumLayers:d.maximumLayers,capacity:Math.floor(record.properties[d.property]/d.divisor)};
}
export function validateHostArchitecture(s,metrics){
 const hosts=new Map();
 for(const site of Object.values(s.runicSites??{}))if(site.host){
  const item=site.host.item,p=s.runicPatterns[site.pattern],l=s.runicLaws[p.law],entry=hosts.get(item)??{layers:0,load:0};
  entry.layers++;entry.load+=metrics(l,p).load;hosts.set(item,entry);
 }
 for(const [item,x] of hosts){
  const profile=architecture(s,item);
  if(!profile&&x.layers>1)throw Error('duplicate bound inscription');
  if(profile&&(x.layers>profile.maximumLayers||x.load>profile.capacity))throw Error('inscription architecture capacity');
 }
}

// Exceptional awakened consciousness is an independent Covenant spirit
// tethered to one actual portable host. Possession is not consent.
// A separately constructed mobile body is a standalone native portable
// artifact, not a held weapon or a fixed installation. Its creator's
// earned pattern and calibration remain the provenance.
function mobileArchitecture(s,site,v){
 const p=site&&s.runicPatterns?.[site.pattern],l=s.runicLaws?.[p?.law],m=s.runic?.[v?.creator];
 return !!(site?.portable&&!site.host&&p?.core&&l?.refinementLaw&&m?.law===p.law&&m.order>=12&&['motion','structure'].every(f=>p.glyphs.some(k=>l.glyphs[k]?.kind==='root'&&l.glyphs[k].family===f)));
}
export function mobileArtifact(s,a){
 const b=s.spirits?.[a]?.artifact,site=s.runicSites?.[b?.site],v=s.runicArtifacts?.[b?.site];
 return b?.mobile===true&&v?.owner===a&&mobileArchitecture(s,site,v)?{id:b.site,site,v}:null;
}
export function bindMobileArtifact(s,a,b){
 if(b.mobile!==true)return;
 const site=s.runicSites?.[b.site],v=s.runicArtifacts?.[b.site],creator=s.actors[v?.creator];
 if(!mobileArchitecture(s,site,v)||v.owner!==v.creator||v.offer||v.salePrice!==undefined||!v.integrity||!creator?.living?.health.hp||creator.location!==s.actors[a]?.location)throw Error('invalid mobile construct awakening');
 // The body belongs to the newly awakened actor, not to its maker.
 v.owner=a;
 if(!validArtifactSpirit(s,a,b))throw Error('invalid mobile construct evidence');
}
export function artifactSpiritActive(s,a){
 const binding=s.spirits?.[a]?.artifact;if(!binding)return true;
 if(binding.mobile===true)return !!mobileArtifact(s,a)?.v.integrity;
 const site=s.runicSites?.[binding.site],holder=site?.host&&actorOwner(s,site.host.item);
 if(site&&!site.portable)return !!s.runicArtifacts?.[binding.site]?.integrity&&s.actors[a]?.location===site.location;
 return !!holder&&!!s.runicArtifacts?.[binding.site]?.integrity&&hostSound(s,holder,site)&&s.actors[a]?.location===s.actors[holder].location;
}
// Direct combat applications retain their existing native root compatibility.
export function runicCombatApplication(p,l,application,guard,against){
 const thermal=['warm','cool','ignite','quench','radiate','frost','vaporize'],motion=['push','pull','vibrate','redirect'],structural=['brace','harden','reinforce'];
 return p.glyphs.some(k=>{const g=l.glyphs[k];return g?.kind==='root'&&g.application===application&&(guard&&against==='kinetic'?g.family==='structure'&&structural.includes(application):g.family==='thermal'&&thermal.includes(application)||g.family==='motion'&&motion.includes(application));});
}
// A portable awakened mind may express an existing charged root itself.
// This is neither the bearer's attack nor movement of a separate body.
export function portableSpiritUse(s,a,t){
 const b=s.spirits?.[a]?.artifact,r=t?.runicUse,site=s.runicSites?.[b?.site],v=s.runicArtifacts?.[b?.site],p=site&&s.runicPatterns?.[site.pattern];
 const mobile=mobileArtifact(s,a),c=t?.combat,l=p&&s.runicLaws[p.law];
 // Only a separately embodied mobile construct, never a carried voice,
 // can employ its own actual roots in ordinary actor-targeted combat.
 const combat=!c||!!(mobile&&c.scaling==='native'&&!c.weapon&&!c.embodiedWard&&(c.kind==='strike'&&c.damageKind==='magical'||c.kind==='guard'&&c.mode==='counter')&&p&&l&&runicCombatApplication(p,l,r?.application,c.kind==='guard',c.against));
 return !!(b&&r&&site?.portable&&(site.host||mobile)&&v?.proven&&v.calibration?.level>=2&&p?.core&&r.site===b.site&&Object.keys(r).every(k=>['site','application'].includes(k))&&Object.keys(t).every(k=>['location','progress','context','runicUse','combat'].includes(k))&&combat&&t.context?.actorId===a&&t.location===s.actors[a]?.location&&s.actors[a]?.controller==='world'&&artifactSpiritActive(s,a));
}
export function validArtifactSpirit(s,a,binding){
 if(!rec(binding)||Object.keys(binding).length!==(binding.mobile===true?3:2)||Object.keys(binding).some(k=>!['site','receipt','mobile'].includes(k))||own(binding,'mobile')&&binding.mobile!==true||typeof binding.site!=='string'||typeof binding.receipt!=='string')return false;
 const site=s.runicSites?.[binding.site],v=s.runicArtifacts?.[binding.site],receipt=s.history[binding.receipt]?.result,x=receipt?.runicCultivation,actor=s.actors[a];
 if(!site||!(site.host&&site.portable||!site.portable&&v?.apex?.construct||binding.mobile===true&&mobileArtifact(s,a))||!v?.proven||!(v.calibration?.level>=2)||receipt?.success!==true||x?.kind!=='calibrate-artifact'||x.site!==binding.site||x.creator!==v.creator||!(x.calibration?.level>=2)||!actor?.agency||actor.living.origin!=='spirit'||a===v.creator||actor.controller!=='world')return false;
 if(Object.entries(s.spirits??{}).some(([other,d])=>other!==a&&d.artifact&&(d.artifact.site===binding.site||site.host&&s.runicSites[d.artifact.site]?.host?.item===site.host.item)))return false;
 if(binding.mobile===true)return !!mobileArtifact(s,a)&&!v.offer&&v.salePrice===undefined;
 if(!site.portable)return actor.location===site.location;
 const holder=actorOwner(s,site.host.item);
 return !holder||actor.location===s.actors[holder].location;
}
export function reconcileArtifactSpirits(s){
 for(const [a,d] of Object.entries(s.spirits??{})){
  if(!d.artifact||d.artifact.mobile)continue;
  const site=s.runicSites[d.artifact.site];if(!site.portable)continue;
  const holder=actorOwner(s,site.host.item);
  if(holder)s.actors[a].location=s.actors[holder].location;
 }
}
