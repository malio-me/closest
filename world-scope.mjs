import {validatePressure,advancePressure} from './ecological-pressure.mjs';
import {validBeastHeritage,validSpeciesHeritages} from './beast-heritage.mjs';
import {validSpeciesManifestations} from './beast-utility.mjs';
import {validBiologicalPotential,validSpeciesNaturalAbility,validSpeciesEvolution,speciesBiologicalForms,biologicalForm} from './biological-evolution.mjs';
import {validFieldProfile,fieldGuideView} from './wildlife-field-guide.mjs';
import {riftWindow,riftStability} from './rift-window.mjs';
export {fieldGuideView};
// Shared world scale: leaf ecology is authoritative; ancestor aggregates are computed, never duplicated.
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const id=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(k)&&!['__proto__','constructor','prototype'].includes(k);
const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
const sizes={region:0,world:1,realm:2};
// Operational safety bounds, not world lore. Even if every scope is a
// maximum-capacity leaf, 8192 * 10^12 remains a safe integer. One shared
// admission check serves both authored registration and natural expansion.
export const worldScopeLimits=Object.freeze({scopes:8192,species:4096});
export function hasWorldScopeCapacity(s,addScopes=0,addSpecies=0){
 return Object.keys(s.worldScopes??{}).length+addScopes<=worldScopeLimits.scopes&&Object.keys(s.wildSpecies??{}).length+addSpecies<=worldScopeLimits.species;
}
// Cosmological stratum and realm environment are independent of native
// cultivation rank, threat classification and the scale of an effect.
const strata=['mortal','greater-mortal','higher','divine'];
// Categories are authored environment descriptors, not a closed canon enum.
// A primary label preserves existing saves; additional distinct descriptors
// allow hybrid and novel environments without assigning new native powers.
const environmentKind=k=>id(k)&&/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(k);
export function validRealmProfile(p){return only(p,['stratum','category','categories','aether','fabric'])&&strata.includes(p.stratum)&&environmentKind(p.category)&&(!own(p,'categories')||Array.isArray(p.categories)&&p.categories.length>0&&p.categories.length<=16&&p.categories.every(k=>environmentKind(k)&&k!==p.category)&&new Set(p.categories).size===p.categories.length)&&['sparse','ordinary','rich','extreme'].includes(p.aether)&&['stable','dense','variable','fractured'].includes(p.fabric);}
export function realmAt(s,loc){const r=regionAt(s,loc);return r?s.worldScopes[s.worldScopes[r].parent]?.parent:undefined;}
export function realmAtlasView(s,a){const actor=s.actors[a],local=realmAt(s,actor?.location);return Object.entries(s.worldScopes??{}).filter(([k,x])=>x.kind==='realm'&&x.realmProfile&&actor?.knowledge.includes(x.fact)).sort(([a],[b])=>a.localeCompare(b)).map(([id,x])=>({id,name:s.world.entities[id].name,...structuredClone(x.realmProfile),local:id===local}));}
// A charted rift and its endpoints are separate knowledge. Derive schedules
// from the existing directed rift owner, not a second connection registry.
export function riftAtlasView(s,a){
 const actor=s.actors[a],known=k=>actor?.knowledge.includes(k),endpoint=k=>{const x=s.dimensionalAnchors?.[k];return x&&known(x.fact)?{anchor:k,location:x.location,local:actor.location===x.location}:null;};
 return Object.entries(s.dimensionalRifts??{}).filter(([,r])=>known(r.fact)).sort(([a],[b])=>a.localeCompare(b)).map(([id,r])=>({
  id,name:s.world.entities[id].name,from:endpoint(r.from),to:endpoint(r.to),
  opensAt:r.opensAt,closesAt:r.closesAt,schedule:riftWindow(r,s.time).schedule,...(r.severedAt!==undefined?{severedAt:r.severedAt,nextOpensAt:null}:{}),...(r.period!==undefined?{period:r.period,...riftWindow(r,s.time)}:{}),...(r.stability?{...riftWindow(r,s.time),stability:riftStability(r,s.time)}:{})
 }));
}
export function scopeLeaves(s,k){
 const x=s.worldScopes?.[k];if(!x)return [];if(x.kind==='region')return [k];
 // Build an ephemeral adjacency map once per aggregate query, rather than
 // scanning the entire campaign again for every descendant world.
 const children=new Map();
 for(const [j,v] of Object.entries(s.worldScopes)){if(v.parent===undefined)continue;if(!children.has(v.parent))children.set(v.parent,[]);children.get(v.parent).push(j);}
 const leaves=[],visit=j=>{if(s.worldScopes[j].kind==='region'){leaves.push(j);return;}for(const child of (children.get(j)??[]).sort())visit(child);};
 visit(k);return leaves;
}
export function regionAt(s,loc){return Object.keys(s.worldScopes??{}).find(k=>s.worldScopes[k].kind==='region'&&s.worldScopes[k].locations.includes(loc));}
function localAncestry(s,loc){
 const ids=[];let k=regionAt(s,loc);
 while(k&&ids.length<3){ids.push(k);k=s.worldScopes[k]?.parent;}
 return ids;
}
export function scopeContains(s,k,loc){return localAncestry(s,loc).includes(k);}
// The physical surface belongs to the same geographical leaf as its ecology.
// Missing condition means intact. Repairs remove the optional damage field.
export const terrainCondition=(s,k)=>s.worldScopes?.[k]?.terrainIntegrity??100;
// A physically absent world retains historical coordinates, not a surface.
export function worldAnnihilated(s,k){const x=s.worldScopes?.[k];return x?.kind==='world'?x.annihilated===true:x?.kind==='region'&&s.worldScopes[x.parent]?.annihilated===true;}
export const annihilatedLocation=(s,loc)=>worldAnnihilated(s,regionAt(s,loc));
export function annihilateWorld(s,k){const x=s.worldScopes?.[k],leaves=scopeLeaves(s,k);if(x?.kind!=='world'||x.annihilated||!leaves.length||leaves.some(j=>terrainCondition(s,j)!==0))return false;x.annihilated=true;return true;}
export function changeTerrain(s,k,amount){const x=s.worldScopes?.[k];if(x?.kind!=='region'||worldAnnihilated(s,k)||!Number.isSafeInteger(amount))return null;const before=terrainCondition(s,k),after=Math.max(0,Math.min(100,before+amount));if(after===100)delete x.terrainIntegrity;else x.terrainIntegrity=after;return {region:k,before,after,change:after-before};}
// Surface integrity is bounded, but the actual residual incoming pressure is not.
// Both native geographical deliveries use the same health-contact conversion.
export function terrainImpact(s,region,pressure,output,damageKind,structural=false){
 const change=changeTerrain(s,region,-pressure);
 return change&&(change.change<0||structural&&pressure>0)?{change,contact:{region,damage:Math.min(output,pressure*10),damageKind}}:null;
}
export function scopeTotals(s,k,leaves=scopeLeaves(s,k)){let capacity=0,population=0;const species={};for(const j of leaves){const b=s.biospheres[j];capacity+=b.capacity;for(const [i,n] of Object.entries(b.populations)){population+=n;species[i]=(species[i]??0)+n;}}return {capacity,population,species};}
// Capacity belongs to the leaf habitat. Its recoverable original maximum
// is retained only while damaged; zero capacity cannot support migration,
// reproduction or gathering. No ancestor damage ledger is needed.
export const habitatMaximum=b=>b.habitatMaximum??b.capacity;
export function scopeHabitatMaximum(s,k,leaves=scopeLeaves(s,k)){return leaves.reduce((n,j)=>n+habitatMaximum(s.biospheres[j]),0);}
// Physical devastation removes available carrying capacity, never silently
// removes living populations. The original maximum belongs to the biosphere
// and Genesis restoration remains independent of physical reconstruction.
export function damageHabitatCapacity(s,region,percent){
 const b=s.biospheres?.[region];if(!b||!Number.isSafeInteger(percent)||percent<=0)return null;
 const population=Object.values(b.populations).reduce((n,x)=>n+x,0),before=b.capacity,maximum=habitatMaximum(b);
 const loss=Math.min(before-population,Math.floor(maximum*Math.min(100,percent)/100));
 if(loss<=0)return null;
 b.habitatMaximum=maximum;b.capacity-=loss;
 return {region,before,after:b.capacity,loss};
}
export function collapseHabitat(b,reserved={}){const floor=Object.values(reserved).reduce((n,x)=>n+x,0);if(b.capacity>floor){b.habitatMaximum=habitatMaximum(b);b.capacity=floor;}b.populations={...reserved};delete b.shortages;}
// Preserve the already counted individuals until the common contact owner
// determines whether each actually dies. No duplicate population or new pool.
export function reservedWildlife(s,regions){const result=new Map(regions.map(k=>[k,{}]));for(const [id,a] of Object.entries(s.actors??{})){const w=a.wildlife,cohort=w&&result.get(w.region);if(cohort&&!s.lifecycles?.[id]?.death)cohort[w.species]=(cohort[w.species]??0)+1;}return result;}
export function finishWildUnmaking(s,e){if(!e?.contacts||e.kind!=='unmake-biosphere'&&!e.annihilated)return;for(const k of e.regions){const b=s.biospheres[k],floor=Object.values(b.populations).reduce((n,x)=>n+x,0);if(b.capacity>floor){b.habitatMaximum=habitatMaximum(b);b.capacity=floor;}}
 const after=scopeTotals(s,e.scope);e.populationAfter=after.population;e.affected=e.populationBefore-after.population;if(own(e,'habitatCapacityBefore'))e.habitatCapacityAfter=after.capacity;
}
export function restoreHabitat(b,amount){if(!own(b,'habitatMaximum'))return 0;const gained=Math.min(amount,b.habitatMaximum-b.capacity);b.capacity+=gained;if(b.capacity===b.habitatMaximum)delete b.habitatMaximum;return gained;}
export function ecologyDepleted(s,loc){const k=regionAt(s,loc),b=s.biospheres?.[k];return !!k&&(worldAnnihilated(s,k)||!Object.keys(b.populations).length||s.embodiedAscension===true&&own(b,'habitatMaximum')&&Object.keys(b.populations).every(i=>untrackedPopulation(s,k,i)===0));}
export function validateWorldScopes(s){
 for(const k of ['worldScopes','biospheres','wildSpecies'])if(own(s,k)&&!rec(s[k]))throw Error('invalid world scope registry');
 const scopes=s.worldScopes??{},bios=s.biospheres??{},species=s.wildSpecies??{},locations=new Set();
 if(!hasWorldScopeCapacity(s))throw Error('world scope capacity');
 for(const [k,x] of Object.entries(species))if(!id(k)||!only(x,['fact','family','fieldProfile','naturalAbility','provisionPrey','heritages','manifestations','evolutionForms','potentialGroups','mount','breeding'])||own(x,'provisionPrey')&&(!id(x.provisionPrey)||x.provisionPrey===k||!own(species,x.provisionPrey))||own(x,'mount')&&(!only(x.mount,['part','minimumHp','secondsPercent','manaCost'])||!id(x.mount.part)||!Number.isSafeInteger(x.mount.minimumHp)||x.mount.minimumHp<1||!Number.isSafeInteger(x.mount.secondsPercent)||x.mount.secondsPercent<25||x.mount.secondsPercent>100||!Number.isSafeInteger(x.mount.manaCost)||x.mount.manaCost<1||['plant','frontier-producer'].includes(x.family))||own(x,'breeding')&&(!only(x.breeding,['nursery','minimumAge','gestation','recovery'])||!id(x.breeding.nursery)||!Object.values(scopes).some(r=>r.kind==='region'&&r.locations.includes(x.breeding.nursery))||!int(x.breeding.minimumAge,1,1000000000000)||!int(x.breeding.gestation,1,1000000000000)||!int(x.breeding.recovery,1,1000000000000)||['plant','frontier-producer','undead','elemental','spirit-beast'].includes(x.family))||!validSpeciesNaturalAbility(k,x)||!validSpeciesHeritages(k,x)||!validSpeciesEvolution(k,x)||Object.values(x.heritages??{}).some(h=>h.aptitude&&!validBiologicalPotential({species:k,potential:h.aptitude},s))||!validSpeciesManifestations(k,x,s)||own(x,'fieldProfile')&&!validFieldProfile(x.fieldProfile)||!id(x.family)||s.world?.facts[x.fact]?.entityId!==k||s.world.facts[x.fact].kind!=='fact'||s.world.entities[k]?.kind!=='species')throw Error('invalid wild species');
 for(const [k,x] of Object.entries(scopes)){
 if(!id(k)||!only(x,['kind','parent','locations','fact','resistance','realmProfile','terrainIntegrity','annihilated'])||own(x,'annihilated')&&(x.kind!=='world'||x.annihilated!==true)||own(x,'terrainIntegrity')&&(x.kind!=='region'||!int(x.terrainIntegrity,0,99))||!own(sizes,x.kind)||s.world?.entities[k]?.kind!==x.kind||s.world?.facts[x.fact]?.entityId!==k||s.world.facts[x.fact].kind!=='fact'||!int(x.resistance,0,12))throw Error('invalid world scope');
 if(own(x,'realmProfile')&&(x.kind!=='realm'||!validRealmProfile(x.realmProfile)))throw Error('invalid cosmological realm profile');
 if(x.kind==='realm'?own(x,'parent'):!own(scopes,x.parent)||sizes[scopes[x.parent].kind]!==sizes[x.kind]+1)throw Error('invalid scope hierarchy');
 if(x.kind==='region'){if(!Array.isArray(x.locations)||!x.locations.length||x.locations.some(loc=>!id(loc)||locations.has(loc)||(locations.add(loc),false))||!own(bios,k))throw Error('invalid regional locations');}
 else if(own(x,'locations')||own(bios,k))throw Error('invalid parent ecology');
 }
 for(const [k,b] of Object.entries(bios)){if(scopes[k]?.kind!=='region'||!only(b,['capacity','habitatMaximum','populations','reproduction','diet','pressure','shortages','abstract'])||own(b,'abstract')&&(b.abstract!==true||['diet','reproduction','pressure','shortages'].some(k=>own(b,k)))||!int(b.capacity,own(b,'habitatMaximum')?0:1,1000000000000)||own(b,'habitatMaximum')&&!int(b.habitatMaximum,b.capacity+1,1000000000000)||!rec(b.populations)||Object.entries(b.populations).some(([i,n])=>!own(species,i)||!int(n,1,b.capacity))||Object.values(b.populations).reduce((n,x)=>n+x,0)>b.capacity||b.reproduction!==undefined&&(!rec(b.reproduction)||Object.entries(b.reproduction).some(([i,n])=>!own(species,i)||!int(n,1,1000))))throw Error('invalid biosphere');
 if(b.diet!==undefined&&(!rec(b.diet)||Object.entries(b.diet).some(([predator,d])=>!own(species,predator)||!only(d,['prey','daily'])||!own(species,d.prey)||predator===d.prey||!int(d.daily,1,100))))throw Error('invalid ecological diet');}
 validatePressure(s);
 const reserved={};for(const [a,x] of Object.entries(s.actors??{})){if(!own(x,'wildlife'))continue;const w=x.wildlife;if(!only(w,['species','region','anatomy','aggressive','potential','instinct','meal','heritage'])||own(w,'potential')&&!validBiologicalPotential(w,s)||own(w,'heritage')&&!validBeastHeritage(w,s)||!own(species,w.species)||!own(bios,w.region)||!scopes[w.region]?.locations?.includes(x.location)||!Array.isArray(w.anatomy)||!w.anatomy.length||w.anatomy.some(k=>!id(k))||new Set(w.anatomy).size!==w.anatomy.length||species[w.species]?.naturalAbility&&!w.anatomy.includes(species[w.species].naturalAbility.part)||Object.values(species[w.species]?.evolutionForms??{}).some(f=>!w.anatomy.includes(f.ability.part))||typeof w.aggressive!=='boolean'||!x.living||!x.agency||!own(s.lifecycles,a))throw Error('invalid individual wildlife');if(!s.lifecycles[a].death){const k=w.region+'|'+w.species;reserved[k]=(reserved[k]??0)+1;if(reserved[k]>(bios[w.region].populations[w.species]??0))throw Error('wildlife exceeds population');}}
 for(const [k,x] of Object.entries(scopes))if(x.annihilated){const leaves=scopeLeaves(s,k);if(!leaves.length||leaves.some(j=>{const b=bios[j];return terrainCondition(s,j)!==0||b.capacity!==Object.values(b.populations).reduce((n,v)=>n+v,0)||Object.entries(b.populations).some(([i,n])=>n!==(reserved[j+'|'+i]??0));}))throw Error('invalid annihilated world');}
}
// Add a newly authored place to an existing habitat, not a new region,
// a transfer of sovereignty, or a restoration of destroyed terrain.
export function registerRegionalLocations(s,inputs){
 for(const [location,region] of Object.entries(inputs.regionalLocations??{})){
  const r=own(s.worldScopes,region)?s.worldScopes[region]:null,e=s.world.entities[location];
  if(!id(location)||!id(region)||r?.kind!=='region'||!own(inputs.entities,location)||!e||['realm','world','region','person','species'].includes(e.kind)||regionAt(s,location)||worldAnnihilated(s,region)||terrainCondition(s,region)===0||!e.links.some(l=>l.kind==='entity'&&(l.id===region||r.locations.includes(l.id))))throw Error('invalid regional location');
  // A new place within an existing claimed region is still part of that
  // same region; it must not expand the scope's size or habitat capacity.
  r.locations.push(location);
 }
}
export function registerWorldScopes(s,inputs){
 for(const k of ['worldScopes','wildSpecies','biospheres'])if(own(inputs,k)){const d=s[k]??={};for(const [i,v] of Object.entries(inputs[k])){if(!id(i)||own(d,i))throw Error('duplicate scope identity');if(k==='biospheres'&&!own(inputs.worldScopes,i))throw Error('biosphere requires new scope');if(k==='worldScopes'){if(own(v,'terrainIntegrity')||own(v,'annihilated'))throw Error('terrain damage must be resolved');let parent=v.parent;for(let depth=0;parent&&depth<3;depth++){if(own(s.lifeDominions,parent))throw Error('cannot extend claimed scope');if(worldAnnihilated(s,parent))throw Error('cannot extend annihilated scope');parent=(d[parent]??inputs.worldScopes?.[parent])?.parent;}}d[i]=structuredClone(v);}}
 validateWorldScopes(s);
}
export function scopeView(s,a){const knowledge=s.actors[a]?.knowledge??[],local=new Set(localAncestry(s,s.actors[a]?.location)),detailed=(s.transmutation?.[a]?.proofs.length??0)>=13;
 return Object.entries(s.worldScopes??{}).filter(([k,x])=>local.has(k)&&knowledge.includes(x.fact)).map(([id,x])=>{
  const habitat=x.kind==='region'&&own(s.biospheres[id],'habitatMaximum')?{habitat:s.biospheres[id].capacity?'damaged':'collapsed'}:{};
  const terrain={...(x.kind==='region'&&own(x,'terrainIntegrity')?{terrainIntegrity:x.terrainIntegrity}:{}),...(worldAnnihilated(s,id)?{annihilated:true}:{})};
  if(!detailed)return {id,kind:x.kind,...habitat,...terrain};
  const totals=scopeTotals(s,id),maximum=scopeHabitatMaximum(s,id);
  return {id,kind:x.kind,...habitat,...terrain,...totals,...(maximum>totals.capacity?{habitatMaximum:maximum}:{})};
 });
}

// Optional natural reproduction is applied once at world-day boundaries,
// before the action's own effects. Extinct populations never respawn.
export function advanceNaturalEcology(s,from,regions){
 const days=Math.floor(s.time/86400)-Math.floor(from/86400);if(days<=0)return;
 advancePressure(s,days,untrackedPopulation,regions);
 for(const [region,b] of Object.entries(s.biospheres??{})){
  if(regions&&!regions.has(region)||b.pressure||b.abstract)continue;
  const fed=new Set();for(const [predator,d] of Object.entries(b.diet??{}).sort(([a],[b])=>a.localeCompare(b))){if(!b.populations[predator])continue;const available=untrackedPopulation(s,region,d.prey),consumed=Math.min(available,days*d.daily);if(consumed){const left=b.populations[d.prey]-consumed;if(left)b.populations[d.prey]=left;else delete b.populations[d.prey];}if(consumed>=Math.min(days*d.daily,Number.MAX_SAFE_INTEGER))fed.add(predator);}
  let room=b.capacity-Object.values(b.populations).reduce((sum,n)=>sum+n,0);
  for(const [species,rate] of Object.entries(b.reproduction??{}).sort(([a],[b])=>a.localeCompare(b))){
   if(!room||!b.populations[species]||b.diet?.[species]&&!fed.has(species))continue;
   const growth=Math.min(room,days*rate);b.populations[species]+=growth;room-=growth;
  }
 }
}

// Ordinary bonded travel transfers the counted individual, not an
// untracked animal, and never creates extra aggregate population.
export function wildlifeRelocation(s,a,to){
 const w=s.actors[a]?.wildlife;if(!w)return null;
 const from=w.region,region=regionAt(s,to);
 if(region===from)return null;
 const b=s.biospheres?.[region],source=s.biospheres?.[from],species=w.species;
 if(!b||!source||s.lifecycles?.[a]?.death||!s.actors[a].living.health.hp||s.worldScopes[from].parent!==s.worldScopes[region].parent||worldAnnihilated(s,region)||terrainCondition(s,region)===0||!(source.populations[species]>0))return {reason:'wildlife-habitat'};
 const nursery=s.wildSpecies[species]?.breeding?.nursery;
 const knownHabitat=Object.values(s.history??{}).some(h=>{const r=h.result,m=r?.movement;return r?.success===true&&m?.relocation?.species===species&&(m.mount?.beast===a||r.departure?.actorId===a&&!m.mount)&&m.relocation.from===region;});
 if(!(b.populations[species]>0||b.reproduction?.[species]||b.diet?.[species]||nursery&&regionAt(s,nursery)===region||knownHabitat))return {reason:'wildlife-habitat'};
 if(Object.values(b.populations).reduce((n,x)=>n+x,0)>=b.capacity)return {reason:'wildlife-capacity'};
 return {from,to:region,species};
}
export function applyWildlifeRelocation(s,a,p){
 if(!p)return;
 const source=s.biospheres[p.from].populations,destination=s.biospheres[p.to].populations;
 if(source[p.species]===1)delete source[p.species];else source[p.species]--;
 destination[p.species]=(destination[p.species]??0)+1;
 s.actors[a].wildlife.region=p.to;
}
// Individually embodied wildlife is a subset, not an additional population.
export function untrackedPopulation(s,region,species){
 const count=s.biospheres?.[region]?.populations[species]??0;
 const reserved=Object.entries(s.actors??{}).filter(([id,a])=>a.wildlife?.region===region&&a.wildlife.species===species&&!s.lifecycles?.[id]?.death).length;
 return Math.max(0,count-reserved);
}
export function removeWildDeath(s,a){
 const w=s.actors[a]?.wildlife;if(!w)return;
 const b=s.biospheres[w.region],p=b.populations,n=p[w.species]??0;if(n>1)p[w.species]=n-1;else delete p[w.species];if(worldAnnihilated(s,w.region)){const floor=Object.values(p).reduce((sum,v)=>sum+v,0);if(b.capacity>floor){b.habitatMaximum=habitatMaximum(b);b.capacity=floor;}}
}
// Native mass effects already modify the aggregate. Reconcile its embodied
// subset without decrementing that population a second time.
export function reconcileWildScope(s,e,targetId){
 if(!e||!['unmake-biosphere','reconstruct-species'].includes(e.kind)||e.kind==='unmake-biosphere'&&e.contacts)return;
 const leaves=new Set(e.regions??scopeLeaves(s,e.scope));
 for(const [id,a] of Object.entries(s.actors)){
  const w=a.wildlife;if(!w||s.lifecycles[id].death||!leaves.has(w.region))continue;
  if(e.kind==='reconstruct-species'&&w.species===e.from)w.species=e.to;
  if(e.kind==='unmake-biosphere'){a.living.health.hp=0;delete a.combatGuard;delete a.combatRecovery;s.lifecycles[id].death={time:s.time,revision:s.revision,targetId};}
 }
}
