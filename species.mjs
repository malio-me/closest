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
export const validSubtype=(race,subtype)=>Object.hasOwn(subtypes,subtype)&&subtypes[subtype].race===race;
const baseFunctions=(race,subtype)=>[...new Set([...(Object.hasOwn(anatomy,race)?anatomy[race]:[]),...(validSubtype(race,subtype)?subtypes[subtype].functions:[])])];
// Secondary ancestry is a bounded anatomical expression, not a second
// health pool, a native constitution, a personality, or a talent package.
export function validMixedHeritage(race,subtype,h){
 return !!h&&typeof h==='object'&&!Array.isArray(h)&&Object.keys(h).every(k=>['race','subtype','expression'].includes(k))&&!!racialProfile(race)&&!!racialProfile(h.race)&&race!==h.race&&(!Object.hasOwn(h,'subtype')||validSubtype(h.race,h.subtype))&&(!Object.hasOwn(h,'expression')||baseFunctions(h.race,h.subtype).includes(h.expression)&&!baseFunctions(race,subtype).includes(h.expression));
}
export const naturalCapabilities=l=>[...baseFunctions(raceOf(l),l?.subtype),...(validMixedHeritage(raceOf(l),l?.subtype,l?.mixedHeritage)&&l.mixedHeritage.expression?[l.mixedHeritage.expression]:[])];
// Preserve the existing primary-body law for same-race births. In a mixed
// recorded birth the first recorded parent supplies the primary profile.
// At most one secondary anatomical expression is inherited, in stable
// profile order; neither parent's injuries are inherited.
export function mortalDescent(parents){
 const first=parents[0],race=raceOf(first),different=parents.find(p=>raceOf(p)!==race);
 const subtype=different?first.subtype:parents.every(p=>p.subtype===first.subtype)?first.subtype:undefined;
 let mixedHeritage;
 if(different){
  const other=raceOf(different),otherSubtype=different.subtype;
  const expression=baseFunctions(other,otherSubtype).find(k=>!baseFunctions(race,subtype).includes(k));
  mixedHeritage={race:other,...(otherSubtype?{subtype:otherSubtype}:{}),...(expression?{expression}:{})};
 }else{
  const inherited=parents.find(p=>p.mixedHeritage)?.mixedHeritage;
  if(inherited){const {expression,...ancestry}=inherited;mixedHeritage={...ancestry,...(expression&&!baseFunctions(race,subtype).includes(expression)?{expression}:{})};}
 }
 return {race,...(subtype?{subtype}:{}),...(mixedHeritage?{mixedHeritage}:{})};
}
export const validNaturalRequirement=k=>['low-light-vision','compact-frame','swim-current','climb-rock'].includes(k);
export const naturalAccess=(l,required)=>required.every(k=>naturalCapabilities(l).includes(k)&&!l.health.injuries.some(i=>i.blocks?.includes(k)));
export const YEAR=31536000;
export const racialProfile=id=>Object.hasOwn(profiles,id)?{...profiles[id]}:undefined;
export const raceOf=l=>l?.race??(l?.origin==='mortal'?'human':undefined);
export const racialAdultYears=l=>racialProfile(raceOf(l))?.adultYears??18;
export function mortalBody(name,race,subtype,mixedHeritage){
 const p=racialProfile(race);if(typeof name!=='string'||!name.trim()||!p||subtype!==undefined&&!validSubtype(race,subtype)||mixedHeritage!==undefined&&!validMixedHeritage(race,subtype,mixedHeritage))throw Error('invalid mortal race, subtype or mixed heritage');
 return {name,origin:'mortal',race,...(subtype?{subtype}:{}),...(mixedHeritage?{mixedHeritage:structuredClone(mixedHeritage)}:{}),health:{hp:p.baseHP,maxHp:p.baseHP,injuries:[]}};
}
export function validateRace(l){if(Object.hasOwn(l,'race')&&(!racialProfile(l.race)||l.origin!=='mortal'))throw Error('invalid racial identity');if(Object.hasOwn(l,'subtype')&&(!Object.hasOwn(l,'race')||!validSubtype(l.race,l.subtype)))throw Error('invalid racial subtype');if(Object.hasOwn(l,'mixedHeritage')&&(!Object.hasOwn(l,'race')||l.origin!=='mortal'||!validMixedHeritage(l.race,l.subtype,l.mixedHeritage)))throw Error('invalid mixed heritage');}
export function raceView(l){
 const id=raceOf(l),p=racialProfile(id);
 return p?{race:{id,name:p.name,...(l.subtype?{subtype:l.subtype,subtypeName:subtypes[l.subtype].name}:{}),...(l.mixedHeritage?{mixedHeritage:{...structuredClone(l.mixedHeritage),name:racialProfile(l.mixedHeritage.race).name,...(l.mixedHeritage.subtype?{subtypeName:subtypes[l.mixedHeritage.subtype].name}:{})}}:{}),adultYears:p.adultYears,typicalLifespan:p.typicalLifespan,baseHP:p.baseHP,kineticResistance:p.kinetic,environmentResistance:p.environment,naturalCapabilities:naturalCapabilities(l)}}:{};
}
// One bounded passive reduction on ordinary kinetic/environment damage only.
// No mitigation of spiritual/magical harm or backlash, no free healing and
// no automatic wound cancellation. Positive damage always remains positive.
export function racialProtection(l,plan,success){
 const p=racialProfile(raceOf(l)),key=success?'onSuccess':'onFailure',x=plan?.[key],rate=p?.[x?.damageKind]??0;
 if(!x||!['kinetic','environment'].includes(x.damageKind)||!Number.isSafeInteger(x.damage)||x.damage<=1||!rate)return {plan};
 const absorbed=Math.min(x.damage-1,Math.floor(x.damage*rate/100));if(!absorbed)return {plan};
 return {plan:{...plan,[key]:{...x,damage:x.damage-absorbed}},report:{race:raceOf(l),absorbed,channel:x.damageKind}};
}
