// Exceptional heritage is a coherent species-bound package, not independent
// random rolls for blood, body and aptitude. All effects use existing owners.
const catalog={
 'veilborn-reedhart':{species:'species-reedhart',aptitude:'reedhart-mist',bloodline:'Veilborn',constitution:'Mistwoven Antlers',talent:4,environment:35,hazards:{special:2,mobility:1},ability:{name:'Veilborn Reverberation',damage:30,channel:'magical',cost:8,recovery:40,part:'antlers'}},
 'starblood-glasswing':{species:'species-glasswing',aptitude:'glasswing-resonant',bloodline:'Starblood',constitution:'Astral Prism Scales',talent:5,magical:30,hazards:{special:2,reach:2},ability:{name:'Starlight Fracture',damage:48,channel:'magical',cost:12,recovery:55,part:'scales'}},
 'winterblood-frostmaw':{species:'species-frostmaw',aptitude:'frostmaw-rime',bloodline:'Winterblood',constitution:'Everfrost Heart',talent:5,environment:50,hazards:{special:2,reach:1},ability:{name:'White Winter',damage:46,channel:'magical',cost:11,recovery:50,part:'jaws'}},
 'abyssal-tideclaw':{species:'species-tideclaw',aptitude:'tideclaw-iron',bloodline:'Abyssal',constitution:'Abyssforged Carapace',talent:3,kinetic:45,hazards:{force:2},ability:{name:'Abyssal Vice',damage:44,channel:'kinetic',cost:9,recovery:35,part:'claws'}},
 'moonroot-thornstag':{species:'species-thornstag',aptitude:'thornstag-moon',bloodline:'Moonroot',constitution:'Lunar Heartwood',talent:4,magical:35,hazards:{special:2,reach:1},ability:{name:'Lunar Crown',damage:42,channel:'magical',cost:10,recovery:45,part:'antlers'}},
 'thunderblood-griffin':{species:'species-crownwind-griffin',aptitude:'griffin-storm',bloodline:'Thunderblood',constitution:'Skyfire Heart',talent:6,magical:40,hazards:{special:2,reach:2},ability:{name:'Skyfire Judgement',damage:78,channel:'magical',cost:20,recovery:75,part:'wings'}}
};
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,keys)=>rec(o)&&Object.keys(o).every(k=>keys.includes(k));
const id=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,70}$/.test(k)&&!['constructor','prototype','__proto__'].includes(k);
const int=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const label=x=>typeof x==='string'&&x.trim().length>0&&x.length<=160;
// Campaign-specific definitions live on the already persistent species.
// Namespaced keys prevent cross-species collisions and avoid scanning the world.
export const speciesDefinitionOwner=key=>typeof key==='string'&&key.includes('--')?key.slice(0,key.indexOf('--')):undefined;
export const speciesDefinitionKey=(key,species)=>id(key)&&speciesDefinitionOwner(key)===species&&key.length>species.length+2;
export function validSpeciesHeritages(species,d){
 if(!own(d,'heritages'))return true;
 const entries=d.heritages;
 return rec(entries)&&Object.keys(entries).length<=16&&!['plant','frontier-producer','undead','elemental','spirit-beast'].includes(d.family)&&Object.entries(entries).every(([key,h])=>{
  const a=h?.ability;
  return speciesDefinitionKey(key,species)&&!own(catalog,key)&&only(h,['species','aptitude','bloodline','constitution','talent','kinetic','magical','environment','hazards','ability'])&&h.species===species&&(!own(h,'aptitude')||id(h.aptitude))&&label(h.bloodline)&&label(h.constitution)&&int(h.talent,0,20)&&['kinetic','magical','environment'].every(k=>!own(h,k)||int(h[k],0,90))&&only(h.hazards,['force','mobility','special','temperament','reach'])&&Object.values(h.hazards).every(n=>int(n,0,8))&&only(a,['name','damage','channel','cost','recovery','part'])&&label(a.name)&&['kinetic','magical','spiritual'].includes(a.channel)&&int(a.damage,1,1000000)&&int(a.cost,1,1000000)&&int(a.recovery,1,86400)&&id(a.part);
 });
}
export function heritageDefinition(key,s){
 const generated=s?.wildSpecies?.[speciesDefinitionOwner(key)]?.heritages;
 const h=own(catalog,key)?catalog[key]:own(generated,key)?generated[key]:undefined;
 return h?structuredClone(h):undefined;
}
export function validBeastHeritage(w,s){const h=heritageDefinition(w.heritage,s);return !!h&&h.species===w.species&&(!own(h,'aptitude')||h.aptitude===w.potential)&&w.anatomy?.includes(h.ability.part);}
export function inheritedSpec(key,s){if(typeof key!=='string'||!key.startsWith('heritage-'))return;return heritageDefinition(key.slice(9),s);}
export const inheritedKey=w=>w?.heritage?'heritage-'+w.heritage:undefined;
export function beastTalent(s,a,t){return t.biologicalTrial||t.biologicalEvolution?heritageDefinition(s.actors[a]?.wildlife?.heritage,s)?.talent??0:0;}
export function heritageResistance(w,kind,s){const h=heritageDefinition(w?.heritage,s);return h?.[kind]??0;}
export function heritageHazards(w,p,s){const h=heritageDefinition(w?.heritage,s);if(!h)return p;return {...p,hazards:Object.fromEntries(Object.entries(p.hazards).map(([k,n])=>[k,Math.min(8,n+(h.hazards[k]??0))]))};}
export function heritageView(w,s){const h=heritageDefinition(w?.heritage,s);if(!h)return;return {id:w.heritage,bloodline:h.bloodline,constitution:h.constitution,talent:h.talent,...(h.aptitude?{aptitude:h.aptitude}:{}),resistances:Object.fromEntries(['kinetic','magical','environment'].filter(k=>h[k]).map(k=>[k,h[k]])),ability:{...h.ability}};}
