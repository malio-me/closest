import {racialProfile,validSubtype,validMixedHeritage} from './species.mjs';
import {houseHeritages} from './starting-world-heritage.mjs';
import {transmitNewDescendants} from './families.mjs';
import {generateInitialInheritance} from './inheritance.mjs';
import {nativePool} from './world-inheritance.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const origins=['commoner','prospective-scholar','noble-descendant'];
const disciplines=['none','arcane','runic','soul','dimensional','transmutation','covenant','martial','mysticism'];
export function validateCreation(creation,region,age,regions){
 if(creation===undefined)return;
 if(!rec(creation)||Object.keys(creation).some(k=>!['origin','house','discipline','persona','race','subtype','mixedHeritage','upbringing'].includes(k))||creation.race!==undefined&&!racialProfile(creation.race)||creation.subtype!==undefined&&!validSubtype(creation.race,creation.subtype)||creation.mixedHeritage!==undefined&&!validMixedHeritage(creation.race,creation.subtype,creation.mixedHeritage)||creation.upbringing!==undefined&&!regions.some(r=>r.id===creation.upbringing)||!origins.includes(creation.origin)||creation.discipline!==undefined&&!disciplines.includes(creation.discipline))throw Error('invalid character creation');
 if(creation.origin==='noble-descendant'){
  if(creation.race!==undefined&&creation.race!=='human'||creation.mixedHeritage!==undefined||!regions.find(r=>r.id===region)?.houses.some(h=>'house-'+h[0]===creation.house)||age>27)throw Error('invalid starting lineage or parental age');
 }else if(own(creation,'house'))throw Error('family requires noble origin');
}
export function initializeCharacter(s,creation,region,age,register){
 if(!creation)return s;
 const a=s.actors.a,origin=creation.origin,house=creation.house,slug=house?.slice(6),parent=slug?slug+'-head':null,place=parent?s.actors[parent].location:a.location,heritage=slug?houseHeritages[slug]:null,discipline=creation.discipline??heritage?.system??'none';
 const bio='fact-player-origin',person='person-player',description=(origin==='noble-descendant'?a.living.name+' is a recognised younger child of '+s.actors[parent].living.name+' of '+s.world.entities[house].name+'. Family descent confers no appointed office, licence or achieved cultivation rank.':origin==='prospective-scholar'?a.living.name+' arrives in '+s.world.entities[place].name+' seeking an education. Admission and training must be earned.':a.living.name+' begins as an ordinary resident of '+s.world.entities[place].name+'.')+(creation.upbringing?' Raised among the communities of '+s.world.entities[creation.upbringing].name+'.':'');
 const entity={kind:'person',name:a.living.name,summary:description,links:[{kind:'actor',id:'a'},{kind:'entity',id:place},...(creation.upbringing&&creation.upbringing!==place?[{kind:'entity',id:creation.upbringing}]:[]),...(house?[{kind:'entity',id:house}]:[])]};
 const batch={entities:{[person]:entity},facts:{[bio]:{entityId:person,text:description,kind:'fact',discovery:'narrative'}}};
 if(parent){batch.kinship={a:{houses:[house],parents:[parent],birthOrder:1+Math.max(0,...Object.values(s.kinship).filter(k=>k.parents.includes(parent)).map(k=>k.birthOrder)),legitimacy:'recognised',fact:bio}};}
 if(creation.persona!==undefined)batch.personas={a:{profile:creation.persona,historyFacts:[bio]}};
 if(discipline==='arcane')batch.arcaneEnroll={a:{law:'foundation-arcane',talent:{group:'arcane',disciplines:['arcane']}}};
 for(const system of ['dimensional','transmutation','covenant'])if(discipline===system)batch[system+'Enroll']={a:{law:'foundation-'+system,talent:{group:system,disciplines:[system]}}};
 if(discipline==='covenant')batch.targets={'root-offer-player-song':{location:'elaris-capital',progress:0,covenant:{law:'foundation-covenant',kind:'offer-communion',seconds:30,dc:1,subject:'a',fact:'fact-root-echo-observance'}}};
 if(discipline==='martial')batch.martialEnroll={a:{law:'foundation-martial',talent:{group:'martial',disciplines:['martial']}}};
 if(discipline==='soul')batch.soulEnroll={a:{law:'foundation-soul',talent:{group:'soul',disciplines:['soul']}}};
 if(discipline==='mysticism'){
  batch.mysticismEnroll={a:{law:'foundation-mysticism',talent:{group:'sacred',disciplines:['mysticism']}}};
  batch.targets={};for(const [slug,region] of [['hearth','valedorn'],['stars','asteria'],['tides','lythria']])for(const [suffix,site] of [['','sacred-site-'+slug],['-field','wild-'+region+'-sacred-site']])batch.targets[slug+'-answer-player'+suffix]={location:'divine-heavens',progress:0,mysticism:{law:'foundation-mysticism',kind:'answer',seconds:30,dc:1,site,subject:'a'}};
 }
 if(discipline==='runic')batch.runicEnroll={a:{law:'foundation-runic'}};
 s=register(s,batch,'player-origin');
 if(discipline==='mysticism')for(const slug of ['hearth','stars','tides'])for(const suffix of ['','-field'])s.actors['deity-'+slug].agency.goals.push({id:'answer-player'+suffix,intent:'cultivate-mysticism',targetId:slug+'-answer-player'+suffix,motive:'social',priority:100,repeat:true,done:false,cooldown:30});
 if(discipline==='covenant')s.actors['root-echo'].agency.goals.push({id:'share-player-song',intent:'cultivate-covenant',targetId:'root-offer-player-song',motive:'social',priority:81,repeat:true,done:false,cooldown:30});
 // The player already exists as the constructor's fixture actor. Invoke the
 // very same parent-first transmission routine exactly once at genesis.
 if(parent)transmitNewDescendants(s,['a']);
 // An adult starting character has no new birth event. Family law remains first;
 // the shared draw records even an ordinary outcome and cannot retry it.
 if(discipline!=='none'&&s.inheritancePools?.[nativePool(discipline)])generateInitialInheritance(s,'a',[nativePool(discipline)]);
 s.actors.a.location=place;
 const facts=[bio,...(creation.upbringing?['fact-'+creation.upbringing+'-public']:[]),...(parent?[s.kinship[parent].fact,'fact-'+house]:[])];
 return {state:s,facts};
}
