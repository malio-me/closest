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
export const heritageDefinition=key=>Object.hasOwn(catalog,key)?structuredClone(catalog[key]):undefined;
export function validBeastHeritage(w){const h=heritageDefinition(w.heritage);return !!h&&h.species===w.species&&h.aptitude===w.potential&&w.anatomy?.includes(h.ability.part);}
export function inheritedSpec(key){if(typeof key!=='string'||!key.startsWith('heritage-'))return;return heritageDefinition(key.slice(9));}
export const inheritedKey=w=>w?.heritage?'heritage-'+w.heritage:undefined;
export function beastTalent(s,a,t){return t.biologicalTrial||t.biologicalEvolution?heritageDefinition(s.actors[a]?.wildlife?.heritage)?.talent??0:0;}
export function heritageResistance(w,kind){const h=heritageDefinition(w?.heritage);return h?.[kind]??0;}
export function heritageHazards(w,p){const h=heritageDefinition(w?.heritage);if(!h)return p;return {...p,hazards:Object.fromEntries(Object.entries(p.hazards).map(([k,n])=>[k,Math.min(8,n+(h.hazards[k]??0))]))};}
export function heritageView(w){const h=heritageDefinition(w?.heritage);if(!h)return;return {id:w.heritage,bloodline:h.bloodline,constitution:h.constitution,talent:h.talent,aptitude:h.aptitude,resistances:Object.fromEntries(['kinetic','magical','environment'].filter(k=>h[k]).map(k=>[k,h[k]])),ability:{...h.ability}};}
