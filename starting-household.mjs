// Fresh generated campaigns only. Use the contextual registration input,
 // not a second genealogy, profession, or life-history owner.
import {drawPopulation,populationName} from './population.mjs';
import {racialProfile,raceOf,localMortalWeights,localMortalSubtypeWeights} from './species.mjs';
import {regionalPowers} from './starting-world-powers.mjs';
import {YEAR} from './starting-world-data.mjs';
const pick=(rng,x)=>x[drawPopulation(rng,x.length)];
function stream(seed,key){let x=seed^0x819aec75;for(const c of key)x=Math.imul(x^c.charCodeAt(0),16777619);return {rng:x>>>0};}
const gender=rng=>{const n=drawPopulation(rng,100);return n<49?'woman':n<98?'man':'nonbinary';};
const dimensions=(rng,close=false)=>({trust:(close?30:0)+drawPopulation(rng,41),respect:10+drawPopulation(rng,51),affection:(close?25:0)+drawPopulation(rng,46),fear:0,resentment:drawPopulation(rng,6)===0?10:0,loyalty:close?20+drawPopulation(rng,31):0,dependence:0,compatibility:drawPopulation(rng,41)});
// Informal tuition uses the same consent-backed apprenticeship as faculty
// instruction. The mentor must remain present, competent and willing.
function homeLesson(location,actor,profession,skill,employer,fact,mastery,fee=0){
 return {location,progress:0,profession:{kind:'apprentice',profession,minimumCP:0,cost:1,seconds:1800,dc:1,cp:1,uses:40,requiresSkills:[],requiresQualifications:[],skill,wage:0,fee,employer,reputation:0,development:{skills:[skill],challenge:Math.min(50,mastery+10)},mentor:{actor,fact,mastery:{[skill]:mastery}}}};
}
const traitNames=['ambition','diligence','caution','compassion','sociability'];
const traits=rng=>Object.fromEntries(traitNames.map(k=>[k,25+drawPopulation(rng,51)]));
const ageOf=(s,id)=>Math.floor((s.lifecycles[id].ageSeconds+s.time-s.lifecycles[id].registeredAt)/YEAR);
const localPowers=region=>regionalPowers.filter(p=>p[1]===region);
const setting={
 valedorn:['river trade and estate obligations','seasonal markets and bridge disputes','the grain stores and roads'],
 asteria:['workshop standards and tower maintenance','scholarly instruction and civic engineering','the workshops and observation towers'],
 dravaryn:['winter supplies and pass safety','convoy duties and relief work','the sheltered roads and medicine stores'],
 lythria:['shipping, contracts and maritime trade','harbour work and merchant negotiations','the cargo yards and coastal routes'],
 elaris:['grove customs and forest stewardship','herbal supplies and sanctuary obligations','the woodland markets and grove paths']
};
export function variedNobleOpening(seed,slug,name,playerAge,ancestry={race:'human'}){
 const r=stream(seed,'noble-'+slug),surname=name.replace(/^House /,'');
 const headName=populationName(r,surname),heirName=populationName(r,surname);
 const adult=racialProfile(ancestry.race??'human').adultYears,heirAge=adult+1+drawPopulation(r,9),headAge=Math.max(adult+27,Math.max(heirAge,playerAge)+adult)+drawPopulation(r,5);
 const headGender=gender(r),heirGender=gender(r);
 return {headName,heirName:heirName===headName?populationName(r,surname):heirName,headAge,heirAge,headGender,heirGender,
 headTraits:Object.values(traits(r)),heirTraits:Object.values(traits(r)),heirBirthOrder:playerAge>heirAge?2:1,
 reason:pick(r,['the household council values demonstrated estate service','the family recognises the heir after earlier administrative service','the family maintains its established succession agreement'])};
}
// The GM can author further characters later using the same input. This
// generator supplies a small relevant cast, not the entire local population.
export function openingHousehold(s,creation,region,age,seed,batch){
 const a=s.actors.a,house=creation.house,noble=!!house;
 // An explicitly foreign-raised arriving scholar has a home distinct
 // from the place of study. Do not move their family to the new city.
 const homeRegion=!noble&&creation.origin==='prospective-scholar'&&creation.upbringing?creation.upbringing:region,place=noble?s.actors[house.slice(6)+'-head'].location:homeRegion+'-capital',family=house??'family-player',rng=stream(seed,'opening-family-'+region+'-'+(house??'ordinary')),d=n=>drawPopulation(rng,n),surname=noble?s.world.entities[house].name.replace(/^House /,''):a.living.name.split(' ').at(-1),culture=setting[homeRegion],bio='fact-player-origin',familyFact='fact-player-family',publicFact='fact-'+homeRegion+'-public',members=[],parents=[],facts=[],existing=[];
 if(!noble&&creation.family!=='local')return null;
 if(noble&&creation.family==='none')return null;
 batch.targets??={};
 const add=m=>{members.push(m);facts.push('fact-'+m.id+'-biography');return m;};
 const member=(id,name,years,story,extra={})=>({id,name,age:years,story,gender:gender(rng),traits:traits(rng),relationships:{a:dimensions(rng,true)},...extra});
 const livelihood=(m,p)=>{
  const [slug,,,,,,profession,skill]=p,org='power-'+slug,info='fact-'+org,adult=racialProfile(m.race??'human',s).adultYears;
  if(m.age<adult+2)return m;
  const start=adult+d(Math.max(1,m.age-adult-1));
  m.history=[{key:'training',age:start,text:m.name+' began learning '+skill+' through '+s.world.entities[org].name+'.',shareable:true}];
  const mastery=Math.min(40,10+2*(m.age-start));
  m.careers={[profession]:{event:'training',cp:Math.min(12,1+d(Math.max(1,m.age-start))),skills:[skill],reputation:d(9),mastery:{[skill]:mastery}}};
  m.story+=' Their established livelihood includes '+skill+' through '+s.world.entities[org].name+'.';
  if(mastery>=20)batch.targets[m.id+'-family-lesson']=homeLesson(place,m.id,profession,skill,org,'fact-'+m.id+'-biography',20);
  m.memberships={[org]:{event:'training',role:'member',standing:1}};
  m.knowledge=[...(m.knowledge??[]),info];
  m.goals=[['assignment','work',95,true],['exam','qualify',85,false],['training','apprentice',70,true]].map(([key,intent,priority,repeat])=>({id:key,intent,targetId:org+'-'+key,motive:'duty',priority,repeat,done:false,requiresKnowledge:info,...(repeat?{cooldown:3600}:{})}));
  return m;
 };
 if(noble){
  const slug=house.slice(6),head=slug+'-head',heir=slug+'-heir',heirAge=ageOf(s,heir),headAge=ageOf(s,head);
  parents.push(head);existing.push(head,heir);
  const governance=s.actors[head].career?.governance;
  if(governance?.skills.includes('administration'))batch.targets[head+'-family-lesson']=homeLesson(place,head,'governance','administration',house,s.kinship[head].fact,Math.min(20,governance.mastery?.administration??10));
  const primary={race:raceOf(s.actors[head].living),...(s.actors[head].living.subtype?{subtype:s.actors[head].living.subtype}:{})},secondary=creation.mixedHeritage??primary,adult=racialProfile(primary.race,s).adultYears,otherProfile=racialProfile(secondary.race,s);
  if(creation.mixedHeritage||d(4)!==0){
   const id='player-co-parent',name=populationName(rng),minimum=Math.ceil(Math.max(...['a',heir].map(k=>s.lifecycles[k].ageSeconds+s.time-s.lifecycles[k].registeredAt))/YEAR)+otherProfile.adultYears,years=minimum+d(Math.max(1,Math.min(8,otherProfile.startingAgeLimit-minimum+1)));
   const p=add(member(id,name,years,name+' is a parent of the children of '+s.world.entities[house].name+'. Their personal interests concern '+pick(rng,culture)+', rather than an automatic hereditary office.',{race:secondary.race,...(secondary.subtype?{subtype:secondary.subtype}:{}),houses:[]}));
   parents.push(id);
   const f='fact-player-co-parentage';batch.facts[f]={entityId:'person-player',text:name+' is also a parent of '+s.actors[heir].living.name+'.',kind:'fact',discovery:'narrative'};
   batch.kinshipParents={[heir]:{[id]:f}};facts.push(f);
   p.relationships[head]=dimensions(rng,true);p.relationships[heir]=dimensions(rng,true);if(d(2)===0)livelihood(p,pick(rng,localPowers(homeRegion)));
  }
  const oldest=Math.min(age,heirAge),count=oldest>2?d(3):0;
  let prior=oldest;
  for(let i=0;i<count&&prior>1;i++){
   const years=Math.max(1,prior-1-d(Math.min(4,prior-1)));prior=years;
   const id='player-sibling-'+(i+1),name=populationName(rng,surname);
   add(member(id,name,years,name+' is a younger member of '+s.world.entities[house].name+' with an interest in '+pick(rng,culture)+'. No office or cultivation achievement follows from descent.',{parents:[...parents],birthOrder:i+3,...primary,...(creation.mixedHeritage?{mixedHeritage:creation.mixedHeritage}:{})}));
  }
  const extended=stream(seed,'extended-household-'+house),ed=n=>drawPopulation(extended,n);
  // A younger child of a separate relationship may share the house head.
  // Neither marriage nor succession follows from this historical detail.
  if(parents.length===2&&ed(3)===0){
   const youngest=Math.min(age,heirAge,...members.filter(m=>m.parents?.includes(head)).map(m=>m.age)),years=youngest-1;
   if(years>=1){
    const id='player-half-sibling',name=populationName(extended,surname);
    const m=add(member(id,name,years,name+' is a younger child of '+s.actors[head].living.name+' from a separate relationship. Their interests concern '+pick(extended,culture)+'. The recognised successor remains '+s.actors[heir].living.name+'.',{parents:[head],...primary,birthOrder:3+members.filter(m=>m.parents?.includes(head)).length}));
    m.knowledge=[s.kinship[head].fact];
   }
  }
  const wardStream=stream(seed,'household-ward-'+house);
  if(drawPopulation(wardStream,4)===0){
   const years=5+drawPopulation(wardStream,8),name=populationName(wardStream),id='opening-household-ward';
   const m=add(member(id,name,years,name+' was taken into the estate household after family circumstances changed. '+s.actors[head].living.name+' acts as their guardian, not their biological parent. They have no hereditary claim to the house.',{race:'human',houses:[],parents:[],caregivers:{[head]:{kind:'guardian',fact:'fact-'+id+'-biography',sinceAge:years-1}}}));
   m.relationships[head]=dimensions(wardStream,true);m.knowledge=[s.kinship[head].fact];
  }
  // The actual selected head/heir chronology is already registered.
  batch.kinship={a:{houses:[house],parents,birthOrder:age>heirAge?1:2,legitimacy:'recognised',fact:bio}};
  if(headAge-Math.max(age,heirAge)<adult)throw Error('invalid generated noble chronology');
 }else{
  const primary={race:creation.race??'human',...(creation.subtype?{subtype:creation.subtype}:{})},profiles=[primary,...(creation.mixedHeritage?[creation.mixedHeritage]:creation.parentNames.length===2?[primary]:[])];
  batch.entities[family]={kind:'family',name:surname+' family',summary:'An ordinary household connected to '+culture[0]+'.',links:[{kind:'entity',id:place}]};
  batch.families={[family]:{law:[]}};
  for(const [i,p] of profiles.entries()){
   const id='player-parent-'+(i+1),name=creation.parentNames[i],profile=racialProfile(p.race,s),min=age+profile.adultYears+3,years=min+d(Math.max(1,Math.min(12,profile.typicalLifespan-min+1)));
   const m=add(member(id,name,years,name+' is a parent of '+a.living.name+' whose life in '+s.world.entities[place].name+' has been shaped by '+pick(rng,culture)+'.',{race:p.race,...(p.subtype?{subtype:p.subtype}:{})}));
   parents.push(id);if(d(4)!==0)livelihood(m,pick(rng,localPowers(homeRegion)));
  }
  const count=d(4),parentLimit=Math.min(...members.map(m=>m.age-racialProfile(m.race,s).adultYears)),available=Array.from({length:Math.max(0,Math.min(parentLimit,age+8))},(_,i)=>i+1).filter(x=>x!==age),siblings=[];
  for(let i=0;i<count&&available.length;i++){const years=available.splice(d(available.length),1)[0];siblings.push({id:'player-sibling-'+(i+1),years});}
  const ordered=[{id:'a',years:age},...siblings].sort((x,y)=>y.years-x.years);
  for(const sibling of siblings){
   const name=populationName(rng,surname),m=add(member(sibling.id,name,sibling.years,name+' grew up alongside '+a.living.name+' and has developed a separate interest in '+pick(rng,culture)+'.',{parents:[...parents],birthOrder:1+ordered.findIndex(x=>x.id===sibling.id),...primary,...(creation.mixedHeritage?{mixedHeritage:creation.mixedHeritage}:{})}));
   if(m.age>=racialProfile(primary.race,s).adultYears+2&&d(2)===0)livelihood(m,pick(rng,localPowers(homeRegion)));
  }
  batch.kinship={a:{houses:[family],parents,birthOrder:1+ordered.findIndex(x=>x.id==='a'),legitimacy:'recognised',fact:familyFact}};
 }
 const names=parents.map(p=>members.find(m=>m.id===p)?.name??s.actors[p].living.name),text=a.living.name+' belongs to '+(noble?s.world.entities[house].name:'the '+surname+' household')+'. Known parents: '+names.join(' and ')+'. '+(members.some(m=>m.id.startsWith('player-sibling-'))?'The household includes other children with independent interests. ':'')+'Family circumstances are connected to '+culture[0]+'.'+(homeRegion!==region?' The household remains in '+s.world.entities[place].name+' while '+a.living.name+' seeks education elsewhere.':'');
 batch.facts[familyFact]={entityId:'person-player',text,kind:'fact',discovery:'narrative'};facts.push(familyFact);
 const all=[...existing,...members.map(m=>m.id)],known=[bio,familyFact,...facts,...existing.map(id=>s.kinship[id].fact)];
 for(const m of members){
  m.knowledge=[...new Set([...(m.knowledge??[]),publicFact,...known])];
  for(const other of all)if(other!==m.id&&!m.relationships[other])m.relationships[other]=dimensions(rng,true);
 }
 if(members.length)batch.household={family,location:place,context:[publicFact,...(noble?['fact-'+house]:[])],surname,members};
 return {facts:[...new Set([...facts,...existing.map(id=>s.kinship[id].fact)])],existing,all,known,relationships:Object.fromEntries(existing.map(id=>[id,Object.fromEntries(['a',...members.map(m=>m.id)].map(other=>[other,dimensions(rng,true)]))]))};
}
export function openingCommunity(s,region,seed,creation={}){
 const location=s.actors.a.location,r=stream(seed,'opening-community-'+region+'-'+location),d=n=>drawPopulation(r,n),culture=setting[region],context=['fact-'+region+'-public'],members=[],targets={},facts=[],noble=s.world.entities[location]?.kind==='estate';
 const house=noble?s.kinship.a?.houses[0]:null;
 if(house)context.push('fact-'+house);
 // An arriving scholar is a stranger unless an earlier relationship was
 // actually established. Sample existing local ancestry, not personality.
 const acquaintance=creation.origin!=='prospective-scholar'&&(creation.upbringing===undefined||creation.upbringing===region||!!house);
 const demography=stream(seed,'opening-neighbour-ancestry-'+location),weights=localMortalWeights(s,location);
 const weighted=entries=>{let n=drawPopulation(demography,Object.values(entries).reduce((a,b)=>a+b,0));for(const [k,v] of Object.entries(entries)){if(n<v)return k;n-=v;}throw Error('invalid local population weights');};
 const count=2+d(2);
 for(let i=0;i<count;i++){
  const id='opening-neighbour-'+(i+1),name=populationName(r),race=weighted(weights),subtype=weighted(localMortalSubtypeWeights(s,location,race)),adult=racialProfile(race,s).adultYears,age=adult+4+d(29),power=pick(r,localPowers(region)),[slug,,,,,,profession,skill]=power,org='power-'+slug;
  const localOrg=house??org,job=house?'governance':profession,ability=house?'administration':skill,info='fact-'+localOrg;
  const familiar=i===0&&acquaintance,story=name+' lives near the opening household and is involved in '+pick(r,culture)+'. '+(familiar?'They have met '+s.actors.a.living.name+' before.':'Their own plans need not involve the player.');
  const m={id,name,race,...(subtype?{subtype}:{}),gender:gender(r),age,story,traits:traits(r),knowledge:[...new Set([...context,info,...(familiar?['fact-player-origin']:[])])],relationships:familiar?{a:dimensions(r,false)}:{},history:[{key:'work',age:adult+d(age-adult),text:name+' learned '+ability+' through ordinary service with '+s.world.entities[localOrg].name+'.',shareable:true}],careers:{[job]:{event:'work',cp:2+d(7),skills:[ability],mastery:{[ability]:20+d(16)}}},memberships:{[localOrg]:{event:'work',role:'member',standing:1}}};
  if(house){
   const t=id+'-estate-work';targets[t]={location,progress:0,profession:{kind:'work',profession:job,minimumCP:0,cost:1,seconds:3600,dc:8,cp:1,uses:120,requiresSkills:[ability],requiresQualifications:[],wage:1,fee:0,employer:house,reputation:1,development:{skills:[ability],challenge:40}},affiliation:{id:house,roles:['member'],standing:1}};
   m.goals=[{id:'estate-work',intent:'work',targetId:t,motive:'duty',priority:70+d(21),repeat:true,done:false,cooldown:86400}];
  }else m.goals=[['assignment','work',95,true],['exam','qualify',85,false],['training','apprentice',70,true]].map(([key,intent,priority,repeat])=>({id:key,intent,targetId:org+'-'+key,motive:'duty',priority,repeat,done:false,...(repeat?{cooldown:3600}:{})}));
  targets[id+'-private-lesson']=homeLesson(location,id,job,ability,localOrg,'fact-'+id+'-biography',20,1);
  members.push(m);if(familiar)facts.push('fact-'+id+'-biography');
 }
 return {batch:{characters:{location,context,members},targets},facts,members:members.map(m=>m.id)};
}
