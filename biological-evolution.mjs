import {wildlifeDefenceOpponents} from './wildlife-instincts.mjs';
// Distinct biological morphs, not a shared cultivation ladder. Wildlife
// retains the original species, actor, ecological reservation and history.
import {advanceHealth} from './living-actor.mjs';
import {threatRank,beastPowerRank} from './wildlife-field-guide.mjs';
import {supernaturalForms,supernaturalInnate,supernaturalPotential,supernaturalHazards,creatureNature} from './supernatural-creatures.mjs';
import {utilitySpec,validateBeastUtility,prepareBeastUtility,utilityOutcome,utilityReceipt,utilityView,manifestationReceipt,activeBeastManifestation} from './beast-utility.mjs';
import {inheritedSpec,inheritedKey,heritageResistance,heritageHazards,heritageView,speciesDefinitionOwner,speciesDefinitionKey} from './beast-heritage.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),only=(o,k)=>rec(o)&&Object.keys(o).every(x=>k.includes(x)),id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const forms={
 ...supernaturalForms,
 "stonevein-basilisk":{"species":"species-ashglass-basilisk","name":"Stonevein Basilisk","proofs":["scale-mineralization","gaze-focus"],"hp":26,"attack":5,"minimumHp":62,"cost":12,"seconds":900,"ability":{"name":"Stonevein Gaze","damage":32,"channel":"magical","cost":9,"recovery":40,"part":"eyes","injury":{"site":"legs","description":"Stone-stiffened joints","blocks":["walk"]}},"resistance":25},
 "monolith-basilisk":{"species":"species-ashglass-basilisk","parent":"stonevein-basilisk","name":"Monolith Basilisk","proofs":["deep-mineral-core","sustained-stone-gaze"],"hp":42,"attack":8,"minimumHp":85,"cost":19,"seconds":1500,"ability":{"name":"Monolith Curse","damage":48,"channel":"magical","cost":14,"recovery":60,"part":"eyes","injury":{"site":"legs","description":"Mineralized leg joints","blocks":["walk"]}},"resistance":40},
 "venomcrown-manticore":{"species":"species-redspire-manticore","name":"Venomcrown Manticore","proofs":["venom-concentration","tail-precision"],"hp":18,"attack":6,"minimumHp":75,"cost":13,"seconds":900,"ability":{"name":"Venomcrown Sting","damage":36,"channel":"kinetic","cost":8,"recovery":35,"part":"tail","injury":{"site":"arm","description":"Envenomed arm wound","blocks":["grip"]}}},
 "dreadspine-manticore":{"species":"species-redspire-manticore","parent":"venomcrown-manticore","name":"Dreadspine Manticore","proofs":["venom-stability","piercing-tail-load"],"hp":26,"attack":10,"minimumHp":90,"cost":20,"seconds":1500,"ability":{"name":"Dreadspine Impale","damage":54,"channel":"kinetic","cost":12,"recovery":50,"part":"tail","injury":{"site":"arm","description":"Deep venomous puncture","blocks":["grip"]}}},
 "galeclaw-manticore":{"species":"species-redspire-manticore","name":"Galeclaw Manticore","proofs":["wing-torsion","aerial-claw-control"],"hp":30,"attack":8,"minimumHp":75,"cost":15,"seconds":1200,"ability":{"name":"Galeclaw Rake","damage":42,"channel":"kinetic","cost":9,"recovery":30,"part":"claws"},"environment":20},
 "heartwood-warden":{"species":"species-elderwood-treant","name":"Heartwood Warden","proofs":["root-anchoring","heartwood-resonance"],"hp":48,"attack":6,"minimumHp":105,"cost":15,"seconds":1200,"ability":{"name":"Heartwood Rebuke","damage":35,"channel":"spiritual","cost":10,"recovery":45,"part":"branches"},"resistance":30},
 "ancient-grovekeeper":{"species":"species-elderwood-treant","parent":"heartwood-warden","name":"Ancient Grovekeeper","proofs":["deep-root-memory","canopy-resonance"],"hp":72,"attack":10,"minimumHp":145,"cost":22,"seconds":2100,"ability":{"name":"Grovekeeper Judgement","damage":58,"channel":"spiritual","cost":16,"recovery":70,"part":"branches"},"resistance":45},
 "abyssal-leviathan":{"species":"species-tidevault-leviathan","name":"Abyssal Leviathan","proofs":["pressure-core","current-resonance"],"hp":80,"attack":12,"minimumHp":180,"cost":22,"seconds":1800,"ability":{"name":"Abyssal Undertow","damage":70,"channel":"magical","cost":18,"recovery":65,"part":"fins"},"environment":40},
 "worldtide-leviathan":{"species":"species-tidevault-leviathan","parent":"abyssal-leviathan","name":"Worldtide Leviathan","proofs":["deep-pressure-mastery","sustained-tide-core"],"hp":110,"attack":20,"minimumHp":250,"cost":32,"seconds":2700,"ability":{"name":"Worldtide Rupture","damage":96,"channel":"magical","cost":26,"recovery":90,"part":"fins"},"environment":55},
 'prismatic-glasswing':{species:'species-glasswing',name:'Prismatic Glasswing',proofs:['wing-load','scale-resonance'],hp:24,attack:5,minimumHp:50,cost:12,seconds:900,ability:{name:'Prism Discharge',damage:26,channel:'magical',cost:8,recovery:45,part:'scales'}},
 'rimefang':{species:'species-frostmaw',name:'Rimefang Wolf',proofs:['cold-endurance','predatory-control'],hp:18,attack:4,minimumHp:45,cost:10,seconds:600,ability:{name:'Rime Pulse',damage:22,channel:'magical',cost:7,recovery:30,part:'jaws'}},
 'basalt-glasswing':{species:'species-glasswing',name:'Basalt Glasswing',proofs:['impact-bracing','scale-density'],hp:40,attack:2,minimumHp:55,cost:14,seconds:1200,resistance:20,ability:{name:'Basalt Ram',damage:24,channel:'kinetic',cost:5,recovery:20,part:'scales'}},
 'shadowfang':{species:'species-frostmaw',name:'Shadowfang Wolf',proofs:['silent-pursuit','precision-bite'],hp:8,attack:9,minimumHp:40,cost:11,seconds:720,ability:{name:'Shadowfang Pounce',damage:30,channel:'kinetic',cost:6,recovery:25,part:'legs'}},
 'mist-reedhart':{species:'species-reedhart',name:'Mistveil Reedhart',proofs:['marsh-balance','mist-resonance'],hp:12,attack:2,minimumHp:32,cost:9,seconds:600,environment:25,ability:{name:'Mist Antler Pulse',damage:16,channel:'magical',cost:5,recovery:35,part:'antlers'}},
 'iron-reedhart':{species:'species-reedhart',name:'Ironhorn Reedhart',proofs:['horn-bracing','charge-control'],hp:24,attack:5,minimumHp:36,cost:11,seconds:900,resistance:15,ability:{name:'Ironhorn Charge',damage:22,channel:'kinetic',cost:4,recovery:25,part:'antlers'}},
 'salt-tideclaw':{species:'species-tideclaw',name:'Saltglass Tideclaw',proofs:['salt-endurance','shell-resonance'],hp:15,attack:2,minimumHp:38,cost:10,seconds:720,environment:30,ability:{name:'Brine Resonance',damage:20,channel:'magical',cost:6,recovery:35,part:'carapace'}},
 'iron-tideclaw':{species:'species-tideclaw',name:'Ironplate Tideclaw',proofs:['shell-bracing','claw-control'],hp:32,attack:4,minimumHp:42,cost:13,seconds:1000,resistance:30,ability:{name:'Ironplate Crush',damage:25,channel:'kinetic',cost:5,recovery:30,part:'claws'}},
 'moon-thornstag':{species:'species-thornstag',name:'Moonbloom Thornstag',proofs:['forest-balance','moon-resonance'],hp:20,attack:2,minimumHp:50,cost:12,seconds:900,environment:20,ability:{name:'Moonthorn Arc',damage:24,channel:'magical',cost:8,recovery:40,part:'antlers'}},
 'briar-thornstag':{species:'species-thornstag',name:'Briarcrest Thornstag',proofs:['antler-density','defensive-charge'],hp:32,attack:6,minimumHp:55,cost:14,seconds:1200,resistance:15,ability:{name:'Briarcrest Impact',damage:28,channel:'kinetic',cost:6,recovery:30,part:'antlers'}},
 'aurora-glasswing':{species:'species-glasswing',parent:'prismatic-glasswing',name:'Aurora Glasswing',proofs:['sustained-prism','aerial-resonance'],hp:30,attack:8,minimumHp:80,cost:20,seconds:1800,ability:{name:'Aurora Cascade',damage:38,channel:'magical',cost:14,recovery:60,part:'scales'}},
 'obsidian-glasswing':{species:'species-glasswing',parent:'basalt-glasswing',name:'Obsidian Glasswing',proofs:['layered-bracing','flight-load'],hp:45,attack:5,minimumHp:90,cost:22,seconds:2100,resistance:30,ability:{name:'Obsidian Impact',damage:36,channel:'kinetic',cost:10,recovery:35,part:'scales'}},
 'winterheart-wolf':{species:'species-frostmaw',parent:'rimefang',name:'Winterheart Wolf',proofs:['sustained-rime','winter-resonance'],hp:26,attack:7,minimumHp:65,cost:18,seconds:1500,environment:35,ability:{name:'Winterheart Surge',damage:34,channel:'magical',cost:12,recovery:50,part:'jaws'}},
 'nightfang-wolf':{species:'species-frostmaw',parent:'shadowfang',name:'Nightfang Wolf',proofs:['sustained-pursuit','pounce-control'],hp:16,attack:14,minimumHp:55,cost:17,seconds:1500,ability:{name:'Nightfang Rend',damage:42,channel:'kinetic',cost:11,recovery:40,part:'legs'}},
 'veilheart-reedhart':{species:'species-reedhart',parent:'mist-reedhart',name:'Veilheart Reedhart',proofs:['deep-fen-balance','sustained-mist'],hp:18,attack:4,minimumHp:47,cost:16,seconds:1200,environment:40,ability:{name:'Veilheart Wave',damage:27,channel:'magical',cost:9,recovery:45,part:'antlers'}},
 'steelcrest-reedhart':{species:'species-reedhart',parent:'iron-reedhart',name:'Steelcrest Reedhart',proofs:['sustained-charge','crown-bracing'],hp:28,attack:8,minimumHp:55,cost:17,seconds:1500,resistance:25,ability:{name:'Steelcrest Ram',damage:32,channel:'kinetic',cost:8,recovery:35,part:'antlers'}},
 'pearltide-tideclaw':{species:'species-tideclaw',parent:'salt-tideclaw',name:'Pearltide Tideclaw',proofs:['deep-current','sustained-brine'],hp:22,attack:4,minimumHp:53,cost:18,seconds:1500,environment:45,ability:{name:'Pearltide Burst',damage:32,channel:'magical',cost:10,recovery:50,part:'carapace'}},
 'fortress-tideclaw':{species:'species-tideclaw',parent:'iron-tideclaw',name:'Fortress Tideclaw',proofs:['plate-load','sustained-crush'],hp:38,attack:7,minimumHp:65,cost:20,seconds:1800,resistance:40,ability:{name:'Fortress Crush',damage:37,channel:'kinetic',cost:9,recovery:40,part:'claws'}},
 'silverroot-thornstag':{species:'species-thornstag',parent:'moon-thornstag',name:'Silverroot Thornstag',proofs:['root-resonance','sustained-moonlight'],hp:28,attack:4,minimumHp:70,cost:19,seconds:1800,environment:35,ability:{name:'Silverroot Arc',damage:36,channel:'magical',cost:12,recovery:55,part:'antlers'}},
 'elderbriar-thornstag':{species:'species-thornstag',parent:'briar-thornstag',name:'Elderbriar Thornstag',proofs:['crown-density','sustained-defense'],hp:40,attack:10,minimumHp:80,cost:22,seconds:2100,resistance:25,ability:{name:'Elderbriar Impact',damage:41,channel:'kinetic',cost:11,recovery:45,part:'antlers'}},
 'stormcrest-griffin':{species:'species-crownwind-griffin',name:'Stormcrest Griffin',proofs:['gale-lift','storm-conduction'],hp:32,attack:6,minimumHp:90,cost:16,seconds:1200,environment:25,ability:{name:'Tempest Talon',damage:42,channel:'magical',cost:12,recovery:45,part:'wings'}},
 'sunmane-griffin':{species:'species-crownwind-griffin',name:'Sunmane Griffin',proofs:['claw-load','sunward-guard'],hp:44,attack:9,minimumHp:95,cost:18,seconds:1500,resistance:25,ability:{name:'Solar Pounce',damage:46,channel:'kinetic',cost:10,recovery:35,part:'claws'}},
 'tempest-sovereign':{species:'species-crownwind-griffin',parent:'stormcrest-griffin',name:'Tempest Sovereign',proofs:['sustained-gale','lightning-control'],hp:42,attack:10,minimumHp:125,cost:24,seconds:1800,environment:40,ability:{name:'Sovereign Thunder',damage:62,channel:'magical',cost:18,recovery:65,part:'wings'}},
 'dawnward-griffin':{species:'species-crownwind-griffin',parent:'sunmane-griffin',name:'Dawnward Griffin',proofs:['solar-endurance','aerial-impact'],hp:58,attack:14,minimumHp:135,cost:25,seconds:2100,resistance:40,ability:{name:'Dawnfall Strike',damage:68,channel:'kinetic',cost:16,recovery:50,part:'claws'}}
};
// Native abilities exist before any morph. They occupy the same natural
// recovery slot as evolved abilities, rather than adding another resource.
const innate={
 ...supernaturalInnate,
 "innate-ashglass-basilisk":{"species":"species-ashglass-basilisk","ability":{"name":"Ashglass Gaze","damage":23,"channel":"magical","cost":7,"recovery":40,"part":"eyes","injury":{"site":"legs","description":"Stone-stiffened joints","blocks":["walk"]}}},
 "innate-redspire-manticore":{"species":"species-redspire-manticore","ability":{"name":"Redspire Sting","damage":27,"channel":"kinetic","cost":6,"recovery":30,"part":"tail","injury":{"site":"arm","description":"Venomous puncture","blocks":["grip"]}}},
 "innate-elderwood-treant":{"species":"species-elderwood-treant","ability":{"name":"Rootspirit Rebuke","damage":24,"channel":"spiritual","cost":6,"recovery":35,"part":"branches"}},
 "innate-tidevault-leviathan":{"species":"species-tidevault-leviathan","ability":{"name":"Tidevault Surge","damage":48,"channel":"magical","cost":12,"recovery":55,"part":"fins"}},
 'innate-reedhart':{species:'species-reedhart',ability:{name:'Reedveil Pulse',damage:14,channel:'magical',cost:4,recovery:25,part:'antlers'}},
 'innate-glasswing':{species:'species-glasswing',ability:{name:'Glasswind Shard',damage:20,channel:'magical',cost:6,recovery:30,part:'scales'}},
 'innate-frostmaw':{species:'species-frostmaw',ability:{name:'Frostbite Howl',damage:19,channel:'magical',cost:5,recovery:25,part:'jaws'}},
 'innate-tideclaw':{species:'species-tideclaw',ability:{name:'Brine Claw',damage:17,channel:'magical',cost:4,recovery:25,part:'claws'}},
 'innate-thornstag':{species:'species-thornstag',ability:{name:'Briar Antler',damage:20,channel:'magical',cost:5,recovery:30,part:'antlers'}},
 'innate-crownwind-griffin':{species:'species-crownwind-griffin',ability:{name:'Sky Shear',damage:33,channel:'magical',cost:8,recovery:40,part:'wings'}}
};
// Newly discovered species may define an innate attack using the existing
// delivery channels and shared recovery. Built-in and hereditary laws cannot
// be shadowed by new content. No executable code is supplied by registration.
export function validSpeciesNaturalAbility(species,definition){
 const a=definition.naturalAbility,positive=(v,max)=>Number.isSafeInteger(v)&&v>0&&v<=max;
 return !own(definition,'naturalAbility')||(!own(forms,species)&&!own(innate,species)&&!inheritedSpec(species)&&!utilitySpec(species)&&!Object.values(innate).some(x=>x.species===species)&&!['plant','frontier-producer'].includes(definition.family)&&only(a,['name','damage','channel','cost','recovery','part'])&&typeof a.name==='string'&&a.name.trim().length>0&&['kinetic','magical','spiritual'].includes(a.channel)&&positive(a.damage,1000000)&&positive(a.cost,1000000)&&positive(a.recovery,86400)&&id(a.part));
}
const formSpec=(k,s)=>own(forms,k)?forms[k]:s?.wildSpecies?.[speciesDefinitionOwner(k)]?.evolutionForms?.[k];
const naturalSpec=(k,s)=>formSpec(k,s)??(own(innate,k)?innate[k]:inheritedSpec(k,s)??(own(s?.wildSpecies,k)&&s.wildSpecies[k].naturalAbility?{species:k,ability:s.wildSpecies[k].naturalAbility}:undefined));
const innateKey=(species,s)=>Object.keys(innate).find(k=>innate[k].species===species)??(own(s?.wildSpecies,species)&&s.wildSpecies[species].naturalAbility?species:undefined);
export const innateBeastAbility=(species,s)=>{const key=innateKey(species,s);return key?{key,...structuredClone(naturalSpec(key,s).ability)}:undefined;};
const activeNatural=(s,a)=>s.biologicalForms?.[a]?.form??innateKey(s.actors[a]?.wildlife?.species,s);
const naturalAllowed=(s,a,key)=>!!key&&(activeNatural(s,a)===key||inheritedKey(s.actors[a]?.wildlife)===key);
// Threat dimensions are authored per attained morph, not a fixed increase
// per stage. Physical defence and magical range can produce different ranks.
const morphHazards={
 ...supernaturalHazards,
 "stonevein-basilisk":[4,2,5,4,3],
 "monolith-basilisk":[5,2,6,5,4],
 "venomcrown-manticore":[5,4,5,4,3],
 "dreadspine-manticore":[6,4,6,5,4],
 "galeclaw-manticore":[5,6,3,4,3],
 "heartwood-warden":[5,1,5,1,3],
 "ancient-grovekeeper":[6,1,7,1,5],
 "abyssal-leviathan":[7,5,7,5,6],
 "worldtide-leviathan":[8,6,8,5,7],
 'prismatic-glasswing':[3,4,5,3,3],'basalt-glasswing':[5,3,3,3,1],
 'aurora-glasswing':[4,5,6,3,4],'obsidian-glasswing':[6,3,3,4,2],
 'rimefang':[3,3,4,3,2],'shadowfang':[4,4,2,4,2],
 'winterheart-wolf':[4,4,5,3,3],'nightfang-wolf':[5,5,2,5,3],
 'mist-reedhart':[1,3,3,0,1],'iron-reedhart':[4,2,1,1,1],
 'veilheart-reedhart':[2,4,5,0,3],'steelcrest-reedhart':[5,3,1,2,2],
 'salt-tideclaw':[2,1,3,1,1],'iron-tideclaw':[4,1,1,2,1],
 'pearltide-tideclaw':[3,2,5,1,3],'fortress-tideclaw':[5,1,2,2,1],
 'moon-thornstag':[2,3,4,0,2],'briar-thornstag':[4,3,2,2,1],
 'silverroot-thornstag':[3,4,5,1,3],'elderbriar-thornstag':[5,3,3,2,2],
 'stormcrest-griffin':[5,6,6,4,5],'sunmane-griffin':[6,5,3,5,3],
 'tempest-sovereign':[6,7,7,5,6],'dawnward-griffin':[7,6,4,6,4]
};
export function beastThreat(s,a){
 const w=s.actors[a]?.wildlife,base=s.wildSpecies?.[w?.species]?.fieldProfile;if(!base)return;
 const form=s.biologicalForms?.[a]?.form,h=morphHazards[form]??formSpec(form,s)?.hazards;
 const p=heritageHazards(w,h?{...base,hazards:Object.fromEntries(['force','mobility','special','temperament','reach'].map((k,i)=>[k,h[i]]))}:base,s);
 return {rank:threatRank(p),powerRank:beastPowerRank(p),assessment:w.heritage?'individual-heritage':h?'attained-form':'typical-species',hazards:{...p.hazards}};
}
const potential={
 ...supernaturalPotential,
 "basilisk-stone":{"species":"species-ashglass-basilisk","forms":["stonevein-basilisk"]},
 "manticore-versatile":{"species":"species-redspire-manticore","forms":["venomcrown-manticore","galeclaw-manticore"]},
 "manticore-venom":{"species":"species-redspire-manticore","forms":["venomcrown-manticore"]},
 "manticore-gale":{"species":"species-redspire-manticore","forms":["galeclaw-manticore"]},
 "treant-heartwood":{"species":"species-elderwood-treant","forms":["heartwood-warden"]},
 "leviathan-tide":{"species":"species-tidevault-leviathan","forms":["abyssal-leviathan"]},
 'glasswing-versatile':{species:'species-glasswing',forms:['prismatic-glasswing','basalt-glasswing']},
 'glasswing-resonant':{species:'species-glasswing',forms:['prismatic-glasswing']},
 'glasswing-dense':{species:'species-glasswing',forms:['basalt-glasswing']},
 'frostmaw-versatile':{species:'species-frostmaw',forms:['rimefang','shadowfang']},
 'frostmaw-rime':{species:'species-frostmaw',forms:['rimefang']},
 'frostmaw-stalker':{species:'species-frostmaw',forms:['shadowfang']},
 'reedhart-versatile':{species:'species-reedhart',forms:['mist-reedhart','iron-reedhart']},
 'reedhart-mist':{species:'species-reedhart',forms:['mist-reedhart']},
 'reedhart-iron':{species:'species-reedhart',forms:['iron-reedhart']},
 'tideclaw-versatile':{species:'species-tideclaw',forms:['salt-tideclaw','iron-tideclaw']},
 'tideclaw-salt':{species:'species-tideclaw',forms:['salt-tideclaw']},
 'tideclaw-iron':{species:'species-tideclaw',forms:['iron-tideclaw']},
 'thornstag-versatile':{species:'species-thornstag',forms:['moon-thornstag','briar-thornstag']},
 'thornstag-moon':{species:'species-thornstag',forms:['moon-thornstag']},
 'thornstag-briar':{species:'species-thornstag',forms:['briar-thornstag']},
 'griffin-versatile':{species:'species-crownwind-griffin',forms:['stormcrest-griffin','sunmane-griffin']},
 'griffin-storm':{species:'species-crownwind-griffin',forms:['stormcrest-griffin']},
 'griffin-solar':{species:'species-crownwind-griffin',forms:['sunmane-griffin']}
};
// Species-local immutable definitions extend the same form and aptitude
// owners. A bounded acyclic single-parent graph allows arbitrary depth,
// branching and coherent root aptitude without a universal stage ladder.
const potentialSpec=(k,s)=>own(potential,k)?potential[k]:s?.wildSpecies?.[speciesDefinitionOwner(k)]?.potentialGroups?.[k];
export function validSpeciesEvolution(species,d){
 const fs=d.evolutionForms,ps=d.potentialGroups;
 if(!own(d,'evolutionForms')&&!own(d,'potentialGroups'))return true;
 const int=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max, label=x=>typeof x==='string'&&x.trim().length>0&&x.length<=160;
 if(!rec(fs)||!Object.keys(fs).length||Object.keys(fs).length>24||!rec(ps)||!Object.keys(ps).length||Object.keys(ps).length>16||!d.naturalAbility||Object.values(forms).some(x=>x.species===species)||['plant','frontier-producer'].includes(d.family))return false;
 const fresh=k=>speciesDefinitionKey(k,species)&&!own(forms,k)&&!own(innate,k)&&!own(potential,k)&&!own(d.heritages,k)&&!own(d.manifestations,k);
 const usedProofs=new Set();
 for(const [k,x] of Object.entries(fs)){
  const p=x?.ability;
  if(!fresh(k)||!only(x,['species','name','parent','proofs','hp','attack','minimumHp','cost','seconds','ability','resistance','environment','hazards'])||x.species!==species||!label(x.name)||own(x,'parent')&&(!own(fs,x.parent)||x.parent===k)||!Array.isArray(x.proofs)||x.proofs.length<1||x.proofs.length>6||x.proofs.some(v=>!id(v)||usedProofs.has(v))||new Set(x.proofs).size!==x.proofs.length||!int(x.hp,1,1000000)||!int(x.attack,0,1000000)||!int(x.minimumHp,1,1000000)||!int(x.cost,1,1000000)||!int(x.seconds,1,86400)||!['resistance','environment'].every(v=>!own(x,v)||int(x[v],0,90))||own(x,'hazards')&&(!Array.isArray(x.hazards)||x.hazards.length!==5||!x.hazards.every(v=>int(v,0,8)))||!only(p,['name','damage','channel','cost','recovery','part'])||!label(p.name)||!['kinetic','magical','spiritual'].includes(p.channel)||!int(p.damage,1,1000000)||!int(p.cost,1,1000000)||!int(p.recovery,1,86400)||!id(p.part))return false;
  x.proofs.forEach(v=>usedProofs.add(v));
  const seen=new Set([k]);for(let parent=x.parent;parent!==undefined;parent=fs[parent]?.parent){if(!own(fs,parent)||seen.has(parent))return false;seen.add(parent);}
 }
 const roots=Object.keys(fs).filter(k=>!own(fs[k],'parent')),covered=new Set();
 for(const [k,p] of Object.entries(ps)){
  if(!fresh(k)||own(fs,k)||!only(p,['species','forms'])||p.species!==species||!Array.isArray(p.forms)||!p.forms.length||new Set(p.forms).size!==p.forms.length||p.forms.some(v=>!roots.includes(v)))return false;
  p.forms.forEach(v=>covered.add(v));
 }
 return roots.every(k=>covered.has(k));
}
export function validBiologicalPotential(w,s){return potentialSpec(w.potential,s)?.species===w.species;}
function rootForm(form,s){let key=form;const seen=new Set();while(formSpec(key,s)?.parent){if(seen.has(key))return;seen.add(key);key=formSpec(key,s).parent;}return key;}
const eligible=(a,form,s)=>!a.wildlife.potential||potentialSpec(a.wildlife.potential,s)?.forms.includes(rootForm(form,s));
export const speciesBiologicalForms=(species,s)=>[...Object.keys(forms).filter(k=>forms[k].species===species),...Object.keys(s?.wildSpecies?.[species]?.evolutionForms??{})];
const currentParent=(s,a,f)=>(s.biologicalForms?.[a]?.form??null)===(f.parent??null);
export const biologicalForm=(id,s)=>formSpec(id,s)?structuredClone(formSpec(id,s)):undefined;
const matches=(s,a,f)=>s.actors[a]?.wildlife?.species===f?.species&&!!f&&s.actors[a]?.living?.origin==='wildlife';
const proved=(s,a,key,cap)=>s.actors[a].living.evidence?.some(x=>x.kind==='demonstrate'&&x.law==='guided-practice-v1'&&x.discipline==='biology-'+key&&x.capability===cap&&s.targets[x.targetId]?.biologicalTrial?.actor===a&&s.targets[x.targetId]?.biologicalTrial?.form===key);
export function validateEvolution(s){
 for(const [target,t] of Object.entries(s.targets)){
  validateBeastUtility(s,t);
  if(own(t.combat,'naturalForm')){const key=t.combat.naturalForm,f=naturalSpec(key,s),x=f?.ability,a=t.context?.actorId;if(!f||!x||!matches(s,a,f)||inheritedSpec(key,s)&&inheritedKey(s.actors[a].wildlife)!==key||!s.actors[a].wildlife.anatomy.includes(x.part)||t.combat.kind!=='strike'||t.combat.damage!==x.damage||t.combat.damageKind!==x.channel||JSON.stringify(t.combat.injury??null)!==JSON.stringify(x.injury??null)||t.context.cost!==x.cost||t.context.seconds!==5||!t.combat.repeatable||t.combat.scaling||t.combat.weapon||!t.combat.requires?.includes(x.part))throw Error('invalid evolved ability');}
  if(!own(t,'biologicalTrial')&&!own(t,'biologicalEvolution'))continue;
  const trial=own(t,'biologicalTrial'),z=t[trial?'biologicalTrial':'biologicalEvolution'],f=formSpec(z?.form,s);
  if(!only(z,['actor','form'])||!id(z.actor)||!f||!matches(s,z.actor,f)||!s.actors[z.actor].wildlife.anatomy.includes(f.ability.part)||own(t,trial?'biologicalEvolution':'biologicalTrial')||['combat','goods','ascension','opportunity','nativePractice','healthCare','travel','profession','social','martial','arcane','soul','runic','dimensional','transmutation','covenant','mysticism','godhood','patronage'].some(k=>own(t,k)))throw Error('invalid biological target');
  if(trial){const p=t.nativeChallenge;if(!p||t.context||p.kind!=='demonstrate'||p.discipline!=='biology-'+z.form||!f.proofs.includes(p.capability)||p.cost<2||p.minimumCP!==0||!t.physical?.onFailure?.damage)throw Error('invalid biological trial');}
  else if(t.nativeChallenge||t.context?.actorId!==z.actor||t.context.cost!==f.cost||t.context.seconds!==f.seconds||t.context.uses>1||t.context.successFacts.length||!t.physical?.onFailure?.damage)throw Error('invalid biological evolution');
 }
 if(own(s,'biologicalForms')&&!rec(s.biologicalForms))throw Error('invalid biological forms');
 function validateRecord(a,x){
  const f=formSpec(x?.form,s),receipt=s.history?.[x?.receipt]?.result,t=s.targets[x?.targetId];
  if(!only(x,['form','receipt','targetId','revision','prior'])||!f||!matches(s,a,f)||!id(x.receipt)||!Number.isSafeInteger(x.revision)||x.revision<1||x.revision>s.revision||t?.biologicalEvolution?.actor!==a||t.biologicalEvolution.form!==x.form||t.context.uses!==0||!receipt?.success||receipt.revision!==x.revision||receipt.evolution?.actor!==a||receipt.evolution?.form!==x.form||!eligible(s.actors[a],x.form,s)||!f.proofs.every(k=>proved(s,a,x.form,k)))throw Error('invalid biological evolution receipt');
  if(f.parent){if(!rec(x.prior)||x.prior.form!==f.parent||!Number.isSafeInteger(x.prior.revision)||x.prior.revision>=x.revision)throw Error('invalid biological lineage');validateRecord(a,x.prior);}
  else if(own(x,'prior'))throw Error('invalid biological lineage');
 }
 for(const [a,x] of Object.entries(s.biologicalForms??{}))validateRecord(a,x);
 if(own(s,'evolvedAbilities')&&!rec(s.evolvedAbilities))throw Error('invalid evolved abilities');
 for(const [a,x] of Object.entries(s.evolvedAbilities??{})){const receipt=s.history?.[x?.receipt]?.result,key=receipt?.evolvedAbility?.form,f=naturalSpec(key,s),u=utilitySpec(key,s),recovery=u?.recovery??f?.ability.recovery;if(u?!utilityReceipt(s,a,key,receipt):!f||!naturalAllowed(s,a,key)||receipt?.combat?.kind!=='strike')throw Error('invalid evolved ability receipt');if(!only(x,['receipt','at','readyAt','manifestationReceipt'])||own(x,'manifestationReceipt')&&(!id(x.manifestationReceipt)||!manifestationReceipt(s,a,x.manifestationReceipt))||u?.kind==='manifest'&&x.manifestationReceipt!==x.receipt||!id(x.receipt)||!Number.isSafeInteger(x.at)||x.at<0||x.at>s.time||x.readyAt!==x.at+recovery||!Number.isSafeInteger(x.readyAt)||receipt?.evolvedAbility?.actor!==a||receipt.evolvedAbility.readyAt!==x.readyAt||receipt.evolvedAbility.form!==key )throw Error('invalid evolved ability receipt');}
}
// A natural attack derives from the creature's actual current form or
// inherited ability. No opponent-specific curriculum or player-provided damage.
export function naturalEncounterAttacks(s,a,opponent){
 const actor=s.actors[a],b=s.actors[opponent];
 if(!actor?.wildlife||!actor.living.health.hp||a===opponent||!b?.living?.health.hp||actor.location!==b.location)return [];
 if(!wildlifeDefenceOpponents(s,a).includes(opponent))return [];
 return [...new Set([activeNatural(s,a),inheritedKey(actor.wildlife)].filter(Boolean))].flatMap(key=>{
  const f=naturalSpec(key,s),p=f?.ability;if(!p||!matches(s,a,f)||!naturalAllowed(s,a,key)||!actor.wildlife.anatomy.includes(p.part))return [];
  return [{location:actor.location,progress:0,context:{actorId:a,description:p.name,dc:1,cost:p.cost,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent,damage:p.damage,damageKind:p.channel,requires:[p.part],naturalForm:key,repeatable:true,fatal:false,...(p.injury?{injury:structuredClone(p.injury)}:{})}}];
 });
}
export function prepareEvolution(s,q,t){
 const utility=prepareBeastUtility(s,q,t);if(utility?.reason)return utility;
 if(own(t.combat,'naturalForm')){const key=t.combat.naturalForm,f=naturalSpec(key,s),a=s.actors[q.actorId];if(t.context.actorId!==q.actorId||!naturalAllowed(s,q.actorId,key)||!matches(s,q.actorId,f))return {reason:'biological-capability'};if((s.evolvedAbilities?.[q.actorId]?.readyAt??0)>s.time)return {reason:'natural-recovery'};if(s.time>Number.MAX_SAFE_INTEGER-t.context.seconds-f.ability.recovery)return {reason:'overflow'};}
 const z=t.biologicalTrial??t.biologicalEvolution;if(!z)return null;const f=formSpec(z.form,s),a=s.actors[q.actorId];
 if(z.actor!==q.actorId||!matches(s,q.actorId,f)||!eligible(a,z.form,s)||!currentParent(s,q.actorId,f)||s.lifecycles?.[q.actorId]?.death||a.living.health.hp<f.minimumHp)return {reason:'biological-capability'};
 if(t.biologicalTrial)return q.intent==='demonstrate'?null:{reason:'biological-capability'};
 if(q.intent!=='attempt'||activeBeastManifestation(s,q.actorId)||(s.evolvedAbilities?.[q.actorId]?.readyAt??0)>s.time||!f.proofs.every(k=>proved(s,q.actorId,z.form,k))||a.living.health.maxHp>Number.MAX_SAFE_INTEGER-f.hp)return {reason:'biological-capability'};
 return null;
}
export function applyEvolution(s,q,t,success){
 if(!t.biologicalEvolution||!success||s.actors[q.actorId].living.health.hp===0||s.lifecycles?.[q.actorId]?.death)return null;
 const form=t.biologicalEvolution.form,f=formSpec(form,s),a=s.actors[q.actorId],before=a.living.health.maxHp;
 a.living=advanceHealth(a.living,before+f.hp,s);
 const prior=s.biologicalForms?.[q.actorId];
 (s.biologicalForms??={})[q.actorId]={form,receipt:q.requestId,targetId:q.targetId,revision:s.revision,...(prior?{prior}: {})};
 // Recovery cannot be evaded by transformation; prepareEvolution requires it to have elapsed.
 if(s.evolvedAbilities)delete s.evolvedAbilities[q.actorId];
 return {actor:q.actorId,form,name:f.name,maxHpDelta:f.hp,naturalAttackBonus:f.attack,...(prior?{previousForm:prior.form}:{})};
}
export function evolvedAttack(s,a,t){
 const form=s.biologicalForms?.[a]?.form,f=formSpec(form,s);
 const ordinary=f&&s.actors[a].wildlife&&t.combat?.kind==='strike'&&!t.combat.naturalForm&&t.combat.damageKind==='kinetic'&&!t.combat.scaling&&!t.combat.weapon&&t.context?.actorId===a?f.attack:0;
 const m=t.combat?.naturalForm&&t.context?.actorId===a?activeBeastManifestation(s,a):null;
 return ordinary+(m&&t.combat.damageKind===m.channel?m.attackBonus:0);
}
export function applyEvolvedAbility(s,q,t,result){const key=t.beastUtility?.key??t.combat?.naturalForm,u=utilitySpec(key,s),f=naturalSpec(key,s);if(!key||(u?!utilityOutcome(u,result):result.combat?.kind!=='strike'))return;const p=u??f.ability,x={receipt:q.requestId,at:s.time,readyAt:s.time+p.recovery},manifest=u?.kind==='manifest',prior=s.evolvedAbilities?.[q.actorId]?.manifestationReceipt;if(manifest||prior)x.manifestationReceipt=manifest?q.requestId:prior;(s.evolvedAbilities??={})[q.actorId]=x;result.evolvedAbility={actor:q.actorId,form:key,name:p.name,readyAt:x.readyAt,...(u?{utility:u.kind}:{}),...(manifest?{until:s.time+p.duration}:{})};}
export function evolvedProtection(s,a,plan,success){
 const f=formSpec(s.biologicalForms?.[a]?.form,s),key=success?'onSuccess':'onFailure',x=plan?.[key],w=s.actors[a]?.wildlife,nature=creatureNature(w?.species);
 const morph=x?.damageKind==='kinetic'?f?.resistance:x?.damageKind==='environment'?f?.environment:0,heritage=heritageResistance(w,x?.damageKind,s),innate=nature?.resistances[x?.damageKind]??0,weak=nature?.vulnerabilities[x?.damageKind]??0,manifest=activeBeastManifestation(s,a),release=x?.damageKind==='magical'?manifest?.resistance??0:x?.damageKind==='environment'?manifest?.environment??0:0,rate=Math.max(morph??0,heritage,innate,release);
 if(!Number.isSafeInteger(x?.damage)||x.damage<=0)return {plan};
 // Nature is intrinsic to the manifested body, even after transformation.
 // Same-channel resistances use the strongest, not additive stacking.
 if(weak){const amplified=Math.min(Number.MAX_SAFE_INTEGER-x.damage,Number(BigInt(x.damage)*BigInt(weak)/100n));return amplified?{plan:{...plan,[key]:{...x,damage:x.damage+amplified}},report:{nature:nature.existence,amplified,channel:x.damageKind}}:{plan};}
 if(!rate||x.damage<=1)return {plan};
 const absorbed=Math.min(x.damage-1,Number(BigInt(x.damage)*BigInt(rate)/100n));
 return absorbed?{plan:{...plan,[key]:{...x,damage:x.damage-absorbed}},report:{...(s.biologicalForms?.[a]?{form:s.biologicalForms[a].form}:{}),...(heritage>=rate&&heritage?{heritage:w.heritage}:{}),...(innate>=rate&&innate?{nature:nature.existence,channel:x.damageKind}:{}),...(release>=rate&&release?{manifestation:manifest.name}:{}),absorbed}}:{plan};
}
export function evolutionView(s,a){const w=s.actors[a]?.wildlife,x=s.biologicalForms?.[a],p=w?.potential;const aptitude=p?{biologicalPotential:{profile:p,possibleForms:[...potentialSpec(p,s).forms]}}:{};const spec=naturalSpec(activeNatural(s,a),s),threat=beastThreat(s,a),heritage=heritageView(w,s),profile=w?{beastPower:{species:w.species,stage:x?formSpec(x.form,s).name:s.world?.entities[w.species]?.name??w.species,utilities:utilityView(s,a),...(activeBeastManifestation(s,a)?{manifestation:activeBeastManifestation(s,a)}:{}),...(creatureNature(w.species)?{nature:creatureNature(w.species)}:{}),...(heritage?{heritage:{...heritage,ability:{...heritage.ability,readyAt:s.evolvedAbilities?.[a]?.readyAt??0}}}:{}),...(threat?{threat,powerRank:threat.powerRank}:{}),...(spec?{ability:{...spec.ability,readyAt:s.evolvedAbilities?.[a]?.readyAt??0}}:{})}}:{};if(!x)return {...aptitude,...profile};const f=formSpec(x.form,s);return {...aptitude,...profile,biologicalForm:{id:x.form,name:f.name,naturalAttackBonus:f.attack,...(f.resistance?{kineticResistance:f.resistance}:{}),...(f.environment?{environmentResistance:f.environment}:{}),...(x.prior?{previousForm:formSpec(x.prior.form,s).name}:{}),nextForms:speciesBiologicalForms(f.species,s).filter(k=>formSpec(k,s).parent===x.form),ability:{...f.ability,readyAt:s.evolvedAbilities?.[a]?.readyAt??0}}};}
