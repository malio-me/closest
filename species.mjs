// Provisional mortal racial profiles for Campaign Bible §152.
// Racial identity does not assign personality, talent, profession, or rank.
// Spirits retain the separate native soul/covenant identity owners.
const profiles={
 human:{name:'Human',adultYears:18,typicalLifespan:80,startingAgeLimit:150,baseHP:100,kinetic:0,environment:0},
 elf:{name:'Elf',adultYears:30,typicalLifespan:350,startingAgeLimit:600,baseHP:95,kinetic:0,environment:10},
 dwarf:{name:'Dwarf',adultYears:25,typicalLifespan:200,startingAgeLimit:350,baseHP:115,kinetic:10,environment:10},
 beastfolk:{name:'Beastfolk',adultYears:18,typicalLifespan:90,startingAgeLimit:150,baseHP:105,kinetic:0,environment:15},
 halfling:{name:'Halfling',adultYears:20,typicalLifespan:120,startingAgeLimit:200,baseHP:90,kinetic:0,environment:10},
 orc:{name:'Orc',adultYears:16,typicalLifespan:80,startingAgeLimit:140,baseHP:120,kinetic:10,environment:0},
 goblin:{name:'Goblin',adultYears:14,typicalLifespan:65,startingAgeLimit:120,baseHP:80,kinetic:0,environment:10},
 dragonkin:{name:'Dragonkin',adultYears:35,typicalLifespan:400,startingAgeLimit:700,baseHP:125,kinetic:15,environment:15}
};
const anatomy={human:[],elf:['low-light-vision'],dwarf:['low-light-vision'],beastfolk:[],halfling:['compact-frame'],orc:[],goblin:['compact-frame','low-light-vision'],dragonkin:[]};
const subtypes={
 'river-beastfolk':{race:'beastfolk',name:'River Beastfolk',functions:['swim-current']},
 'cliff-beastfolk':{race:'beastfolk',name:'Cliff Beastfolk',functions:['climb-rock']},
 'cave-dragonkin':{race:'dragonkin',name:'Cave Dragonkin',functions:['low-light-vision']},
 'ridge-dragonkin':{race:'dragonkin',name:'Ridge Dragonkin',functions:['climb-rock']},
 'highland-dwarf':{race:'dwarf',name:'Highland Dwarf',functions:['climb-rock']},
 'marsh-halfling':{race:'halfling',name:'Marsh Halfling',functions:['swim-current']}
};
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,keys)=>rec(o)&&Object.keys(o).every(k=>keys.includes(k)),id=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(k)&&!['__proto__','constructor','prototype','random'].includes(k),label=x=>typeof x==='string'&&x.trim().length>0,int=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const subtypeDefinition=(key,s)=>own(subtypes,key)?subtypes[key]:own(s?.mortalSubtypes,key)?s.mortalSubtypes[key]:undefined;
export const validSubtype=(race,subtype,s)=>subtypeDefinition(subtype,s)?.race===race&&typeof race==='string';
const baseFunctions=(race,subtype,s)=>[...new Set([...(own(anatomy,race)?anatomy[race]:s?.mortalSpecies?.[race]?.functions??[]),...(validSubtype(race,subtype,s)?subtypeDefinition(subtype,s).functions:[])])];
// Data-only extension of the existing physiology owner. A new population
// definition may express existing anatomical laws, never arbitrary code.
export function validateMortalSpecies(s){
 const species=s.mortalSpecies??{},variants=s.mortalSubtypes??{};
 if(!rec(species)||!rec(variants)||(!s.world&&(Object.keys(species).length||Object.keys(variants).length)))throw Error('invalid mortal species catalogue');
 const funcs=x=>Array.isArray(x)&&new Set(x).size===x.length&&x.every(validNaturalRequirement);
 const settlements=x=>rec(x)&&Object.entries(x).every(([loc,w])=>['city','estate','settlement','village','town'].includes(s.world.entities[loc]?.kind)&&int(w,1,10000));
 for(const [k,p] of Object.entries(species)){
  if(!id(k)||own(profiles,k)||!only(p,['name','adultYears','typicalLifespan','startingAgeLimit','baseHP','kinetic','environment','functions','nativeWorld','fact','settlements'])||!label(p.name)||!int(p.adultYears,1,10000)||!int(p.typicalLifespan,p.adultYears+1,1000000)||!int(p.startingAgeLimit,p.typicalLifespan,1000000)||!int(p.baseHP,1,1000000)||!int(p.kinetic,0,99)||!int(p.environment,0,99)||!funcs(p.functions)||s.world.entities[k]?.kind!=='species'||s.world.facts[p.fact]?.entityId!==k||s.world.facts[p.fact]?.kind!=='fact'||s.worldScopes?.[p.nativeWorld]?.kind!=='world'||!settlements(p.settlements))throw Error('invalid mortal species definition');
 }
 for(const [k,p] of Object.entries(variants))if(!id(k)||own(subtypes,k)||!only(p,['race','name','functions','settlements'])||!racialProfile(p.race,s)||!label(p.name)||!funcs(p.functions)||p.settlements!==undefined&&!settlements(p.settlements))throw Error('invalid mortal subtype definition');
}
// Local population counts and explicitly established communities determine
// the distribution. Absent peoples are not sampled merely because they exist.
function localLivingMortals(s,location){
 return Object.entries(s.actors).filter(([id,a])=>a.location===location&&a.living?.origin==='mortal'&&a.living.health.hp>0&&!s.lifecycles?.[id]?.death).map(([,a])=>a.living);
}
// Declared weights describe additional community presence, not counted individuals.
// A subtype contributes to its parent race's local weight; its distribution is
// conditional on that race. An untyped resident represents the base profile.
function localMortalDistribution(s,location){
 const distribution={};
 const add=(race,subtype,n)=>{const row=distribution[race]??={};row[subtype??'']=(row[subtype??'']??0)+n;};
 for(const l of localLivingMortals(s,location))add(raceOf(l),l.subtype,1);
 for(const [race,p] of Object.entries(s.mortalSpecies??{}))if(own(p.settlements,location))add(race,undefined,p.settlements[location]);
 for(const [subtype,p] of Object.entries(s.mortalSubtypes??{}))if(own(p.settlements,location))add(p.race,subtype,p.settlements[location]);
 return Object.keys(distribution).length?distribution:{human:{'':1}};
}
export function localMortalWeights(s,location){
 return Object.fromEntries(Object.entries(localMortalDistribution(s,location)).map(([race,variants])=>[race,Object.values(variants).reduce((n,w)=>n+w,0)]));
}
export function localMortalSubtypeWeights(s,location,race){
 return localMortalDistribution(s,location)[race]??{'':1};
}
// Secondary ancestry is a bounded anatomical expression, not a second
// health pool, a native constitution, a personality, or a talent package.
export function validMixedHeritage(race,subtype,h,s){
 return !!h&&typeof h==='object'&&!Array.isArray(h)&&Object.keys(h).every(k=>['race','subtype','expression'].includes(k))&&!!racialProfile(race,s)&&!!racialProfile(h.race,s)&&race!==h.race&&(!Object.hasOwn(h,'subtype')||validSubtype(h.race,h.subtype,s))&&(!Object.hasOwn(h,'expression')||baseFunctions(h.race,h.subtype,s).includes(h.expression)&&!baseFunctions(race,subtype,s).includes(h.expression));
}
export const naturalCapabilities=(l,s)=>[...baseFunctions(raceOf(l),l?.subtype,s),...(validMixedHeritage(raceOf(l),l?.subtype,l?.mixedHeritage,s)&&l.mixedHeritage.expression?[l.mixedHeritage.expression]:[])];
// Preserve the existing primary-body law for same-race births. In a mixed
// recorded birth the first recorded parent supplies the primary profile.
// At most one secondary anatomical expression is inherited, in stable
// profile order; neither parent's injuries are inherited.
export function mortalDescent(parents,s){
 const first=parents[0],race=raceOf(first),different=parents.find(p=>raceOf(p)!==race);
 const subtype=different?first.subtype:parents.every(p=>p.subtype===first.subtype)?first.subtype:undefined;
 let mixedHeritage;
 if(different){
  const other=raceOf(different),otherSubtype=different.subtype;
  const expression=baseFunctions(other,otherSubtype,s).find(k=>!baseFunctions(race,subtype,s).includes(k));
  mixedHeritage={race:other,...(otherSubtype?{subtype:otherSubtype}:{}),...(expression?{expression}:{})};
 }else{
  const inherited=parents.find(p=>p.mixedHeritage)?.mixedHeritage;
  if(inherited){const {expression,...ancestry}=inherited;mixedHeritage={...ancestry,...(expression&&!baseFunctions(race,subtype,s).includes(expression)?{expression}:{})};}
 }
 return {race,...(subtype?{subtype}:{}),...(mixedHeritage?{mixedHeritage}:{})};
}
export const validNaturalRequirement=k=>['low-light-vision','compact-frame','swim-current','climb-rock'].includes(k);
// An anatomical route or task cannot be attempted without a functioning
// body. General organ injuries also disable the relevant specialised function.
const anatomyBlocks={'low-light-vision':['sight','vision','perception'],'compact-frame':['movement'],'swim-current':['movement','exertion'],'climb-rock':['movement','grip','exertion']};
export const naturalAccess=(l,required,s)=>!!l?.health?.hp&&required.every(k=>naturalCapabilities(l,s).includes(k)&&!l.health.injuries.some(i=>i.blocks?.some(b=>b===k||anatomyBlocks[k]?.includes(b))));
export const YEAR=31536000;
export const racialProfile=(id,s)=>own(profiles,id)?{...profiles[id]}:own(s?.mortalSpecies,id)?{...s.mortalSpecies[id]}:undefined;
export const raceOf=l=>l?.race??(l?.origin==='mortal'?'human':undefined);
export const racialAdultYears=(l,s)=>racialProfile(raceOf(l),s)?.adultYears??18;
export function mortalBody(name,race,subtype,mixedHeritage,s){
 const p=racialProfile(race,s);if(typeof name!=='string'||!name.trim()||!p||subtype!==undefined&&!validSubtype(race,subtype,s)||mixedHeritage!==undefined&&!validMixedHeritage(race,subtype,mixedHeritage,s))throw Error('invalid mortal race, subtype or mixed heritage');
 return {name,origin:'mortal',race,...(subtype?{subtype}:{}),...(mixedHeritage?{mixedHeritage:structuredClone(mixedHeritage)}:{}),health:{hp:p.baseHP,maxHp:p.baseHP,injuries:[]}};
}
export function validateRace(l,s){if(Object.hasOwn(l,'race')&&(!racialProfile(l.race,s)||l.origin!=='mortal'))throw Error('invalid racial identity');if(Object.hasOwn(l,'subtype')&&(!Object.hasOwn(l,'race')||!validSubtype(l.race,l.subtype,s)))throw Error('invalid racial subtype');if(Object.hasOwn(l,'mixedHeritage')&&(!Object.hasOwn(l,'race')||l.origin!=='mortal'||!validMixedHeritage(l.race,l.subtype,l.mixedHeritage,s)))throw Error('invalid mixed heritage');}
export function raceView(l,s){
 const id=raceOf(l),p=racialProfile(id,s);
 return p?{race:{id,name:p.name,...(l.subtype?{subtype:l.subtype,subtypeName:subtypeDefinition(l.subtype,s).name}:{}),...(l.mixedHeritage?{mixedHeritage:{...structuredClone(l.mixedHeritage),name:racialProfile(l.mixedHeritage.race,s).name,...(l.mixedHeritage.subtype?{subtypeName:subtypeDefinition(l.mixedHeritage.subtype,s).name}:{})}}:{}),adultYears:p.adultYears,typicalLifespan:p.typicalLifespan,baseHP:p.baseHP,kineticResistance:p.kinetic,environmentResistance:p.environment,naturalCapabilities:naturalCapabilities(l,s)}}:{};
}
// One bounded passive reduction on ordinary kinetic/environment damage only.
// No mitigation of spiritual/magical harm or backlash, no free healing and
// no automatic wound cancellation. Positive damage always remains positive.
export function racialProtection(l,plan,success,s){
 const p=racialProfile(raceOf(l),s),key=success?'onSuccess':'onFailure',x=plan?.[key],rate=p?.[x?.damageKind]??0;
 if(!x||!['kinetic','environment'].includes(x.damageKind)||!Number.isSafeInteger(x.damage)||x.damage<=1||!rate)return {plan};
 const absorbed=Math.min(x.damage-1,Math.floor(x.damage*rate/100));if(!absorbed)return {plan};
 return {plan:{...plan,[key]:{...x,damage:x.damage-absorbed}},report:{race:raceOf(l),absorbed,channel:x.damageKind}};
}
