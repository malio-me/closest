import {birthPlanAllowed} from './families.mjs';
import {mortalBody,racialProfile,raceOf,racialAdultYears,validSubtype,validMixedHeritage,mortalDescent,localMortalWeights,localMortalSubtypeWeights} from './species.mjs';
// GM-authorised population generation uses existing registration and inheritance.
import {ordinaryHuman} from './living-actor.mjs';
import {mortalDisciplines,nativePool} from './world-inheritance.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),only=(o,k)=>rec(o)&&Object.keys(o).every(x=>k.includes(x)),id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x),int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
const YEAR=365*86400,adultFor=(l,s)=>racialAdultYears(l,s)*YEAR;
// Open-ended authored naming traditions; these are examples, not cultural or racial restrictions.
// Keep personal and family names stylistically compatible, without assigning a race, gender or status.
const words=s=>s.trim().split(/\s+/),combine=(a,b)=>words(a).flatMap(x=>words(b).map(y=>x+y));
const nameTraditions=[
 ['Aren Bryn Celia Daren Eira Fen Hale Iona Joren Kael Liora Maren Neris Orin Rhea Sera Tavin Vera Wren Ysra Alden Ansel Briallen Carys Corin Edith Elowen Gareth Hester Isolde Jasper Kellan Lark Maeve Niall Oona Rowan Selby Tansy Una Vesper Wynn',
 'Ad Al An Ar Ash Av Ba Bel Ber Bran Bre Cal Car Ced Col Cor Dar Del Ed El En Er Ev Fa Fen Gal Gar Hal Har Iver Len Mer Nor Os Ren Ros Sel Tor Val Wen',
 'a ach ain an ard as ath ed el en er es eth ia ian ic id in is lyn on or os ric rin wen',
 'Ash Briar Cross Dale Fen Hale Linn Marr Pike Reed Rill Rook Shore Vale Voss Ward',
 'Ash Alder Amber Barrow Birch Black Bracken Briar Brook Cedar Clay Cloud Copper Elm Fern Flint Fox Frost Green Hazel Hawthorn Heather High Holly Iron Lark Low Meadow Moss Oak Pine Red River Rowan Silver Stone Thorn White Willow Wind Winter Yew',
 'bank beck borne brook burg by cliff court croft dale dell field ford grove hall haven hill holm land ley mere mill moor ridge shaw stead stone thorne wick wood worth'],
 ['Aelis Ameliane Anouk Aveline Bastien Benoit Camille Celeste Clovis Delphine Eliane Emeric Estelle Florent Gaspard Genevieve Heloise Iseult Jessamine Leonie Lucien Maelle Mireille Noemie Odette Pascal Perrin Remy Rosalie Sabine Severin Solene Sylvain Thibault Ysabeau',
 'Adel Alis Amel Ancel Armel Aub Aur Bell Bri Cami Cel Cer Clar Cor Da Del El Em Es Est Ev Flor Ga Is La Le Li Lo Lu Ma Mar Mel Mir No Odel Ori Per Ros Sel Sol Val Ys',
 'aire ais ale an ane ant ard ault e eau el elle en enne ent ette ien ienne ile in ine ion is ois on or ys',
 'Beaumont Bellecour Clairmont Delaunay Desrosiers Fontaine Lacroix Lavelle Montclair Moreau Renard Rivelle Rochefort Valcour',
 'Aube Belle Blanc Bois Bon Brise Clair Cour Croix Dore Fleur Font Garde Grand Lune Lys Mer Mont Noble Or Petit Pierre Pont Rive Roche Rose Saint Serein Soleil Tour Val Ver Verne Ville',
 'ac ail aine an ard ault aux beau bois chant clerc court eau el elle et ier in lier mon mont on or ot reau roche rosier val ville'],
 ['Aurelia Cassia Cato Claudia Dalia Decimus Enea Fabia Fausta Flavia Hadrian Helia Ilaria Julius Lavinia Leto Livia Lucia Maia Marcellus Mira Octavia Ovidia Petra Quintus Raffaela Remus Renata Salvia Sienna Silvana Tullia Valeria Vito Zeno',
 'Ael Aem Agn Alb Ambr Ant Aqu Ar Ast Aur Bal Cael Cass Cel Cla Cor Crisp Da Dec Dom El En Fab Fel Flor Gal Hon Ilar Jul Lael Laur Liv Luc Mar Max Ner Oct Pal Quint Ren Sab Sal Ser Sil Tar Ter Val Var Vit',
 'a acia alia ana ania aria ella ena ia ian iana iano ias iel ilia ina io ion is ius ona ora oris os ula us',
 'Alberti Aquila Bellaro Caruso Corvino Dangelo Ferrara Fiora Leone Marino Rossi Salvi Serra Valente Verri',
 'Alba Alber Alt Ambr Aquil Argent Bell Cael Camp Car Cast Cava Cel Cer Col Cor Cort Costa Dalm Del Ferr Fior Font Fort Luc Mal Mar Mont Ner Nov Pal Pian Pont Ros Sal Ser Sil Sol Terr Val Verd Vit',
 'aldi ano anti ara ari aro ati ello eni ero etti iani icci ini ino ioli is io olo one oni oro oso otti ucci'],
 ['Agnar Alfhild Alva Arvid Astrid Bjorn Dagmar Edda Einar Elin Freya Frida Gerd Gudrun Hakon Helga Hilde Ingrid Ivar Jarl Kari Leif Liv Mikkel Nanna Oskar Ragnhild Rune Sigrid Solveig Sten Svan Tora Trygve Vigdis Ylva',
 'Alf Arn As Aud Berg Bjorn Bod Brand Dag Eir Eld Er Fen Fjall Fol Frey Frid Geir Grim Gud Gunn Hald Hall Hel Holm Hraf Ing Ivar Jor Ket Kjel Knut Leif Lind Mjol Njord Odd Ragn Ran Sig Skar Sol Sten Sven Thal Thor Tor Ulf Vig Yng',
 'a ald ar as bert bjorn brand dis frid gar geir grim hild ild ing is ka leif lind na nar ne rik run sven tilda ulf unn vard veig vin y',
 'Ahl Bergson Eik Eklund Fjell Frostgard Haldorsen Holm Isaksen Lund Nord Skog Solberg Strand Vinter',
 'Aas Alder Berg Bjorn Bjor Bod Dal Eik Eld Falk Fjall Fjord Foss Frost Gran Grim Hall Haug Heim Holm Horn Hraf Hvid Is Jern Kald Klint Lind Lund Mo Nord Ravne Rime Sand Skar Skog Sol Sten Storm Strand Sund Svarth Tor Varg Vester Vinter',
 'berg bro by dal eide fall fjell foss gard heim holm land lid lund mark nes ro sen skog stad stein strand sund torp vaag vik voll'],
 ['Adara Aisha Akram Amara Anisa Arman Azra Bahram Basim Darya Farah Farid Hadi Idris Ilyas Jamil Kamila Karim Kian Laleh Leila Malik Meryem Mina Nadim Nasrin Navid Noor Omid Parisa Ramin Rana Reza Rima Roya Samir Soraya Tahir Yasmin Zahir Zayn',
 'Ad Af Al Am An Ar Az Bah Bar Bas Dal Dar Dil Esh Far Fer Gul Ham Har Hay Hil Il Is Jal Jam Jas Kam Kar Khai Khal Lah Lay Mah Mar Mehr Mir Mur Nad Nah Nas Nav Ne Nil Nur Om Par Rah Ram Ray Reh Ros Sah Sam Sar Shah Sir Tah Tar Yas Zah Zar Zay',
 'ad ah air al am an ara arin as at aya az dain elan esha ia il im in ir ish iya iz la lan man mir na nar nez ra rin sah yar yas',
 'Alami Ardashir Azadi Bahri Darvish Farzan Ghadir Hakimi Jamali Karimi Kaveh Mehran Navari Rahimi Sadeqi Shirin Zafari',
 'Adal Ahm Alim Amar Anvar Aram Arash Azad Bahar Baran Darya Del Ehsan Farah Farid Feroz Firuz Gul Hadi Hamid Hayat Idris Iman Jalal Jamil Karim Kashan Kavir Mahin Malik Marjan Mehr Mirza Nadir Nasim Navid Nur Omid Parvan Qamar Rahim Ramin Ravan Rayhan Roshan Sabir Sahar Samir Shah Shirin Tahir Zafar Zarin',
 'abad ad af ari as avi dar dian far gari i ian in ish iz khan lini mand mir nad nam nia par pur rah ran shad tan var zad zan'],
 ['Aki Amaya Anzu Asami Daichi Emi Hana Haru Hikari Hiro Hotaru Iori Isamu Jun Kaori Kenta Kiri Kohana Kyo Mai Mako Mariko Masao Mei Michi Mina Nao Natsuki Ren Riku Rin Saki Sora Suzu Taiki Toma Yori Yuki',
 'Ai Aka Aki Ama Ao Asa Aya Chi Dai E Haru Haya Hina Hiro Hoshi Ichi Iro Isa Itsu Kae Kaho Kai Kana Kazu Kei Kiri Kiyo Koh Koto Kyo Mai Masa Matsu Mi Mina Mio Miyo Nao Natsu No Rei Ren Ryo Saki Sana Shi Shino Sora Suzu Taka Tama Tera Toki Tomo Toyo Tsuki Yori Yoshi Yu Yuki',
 'a aki ame chi e ha hikari ho i ka ki ko ma mi mino na ne nori o ra ri ro sa se shi so ta to ya yo',
 'Amano Araki Endo Fujino Hayashi Hoshino Ishida Kagawa Kaneda Kimura Kuroda Matsui Morita Nakano Ogawa Sano Shimizu Takeda Yamane',
 'Abe Aki Ama Ao Asa Chiba Ena Fuji Hama Hara Haya Hira Hoshi Ichi Ike Ishi Ito Kawa Kiri Kita Kiyo Ko Kubo Kuro Matsu Mi Mina Mori Mura Naka Nishi O Oka Ono Ota Saka Sato Shima Shino Shira Sugi Taka Take Tani Tera Toki Tomi Ume Waka Yama Yana Yoshi Yuki',
 'bara bashi da gami gawa hara hashi i ichi kawa ki mata mi moto mura naka nami nishi no o oka saki sawa shima ta tani yama zaki'],
 ['Abeni Abioye Adeola Adjoa Akachi Amadi Amara Amina Anaya Asante Ayana Chidi Dara Ebele Efe Enitan Folami Imani Jabari Kato Kesi Kwame Lela Makena Malaika Mandla Nala Nia Nuru Obi Osei Sefu Simi Tari Tayo Thandi Uzoma Zola Zuri',
 'Aba Abe Abi Ada Ade Afi Aja Aka Ama Amani Anu Ari Asa Ayo Ba Beka Chi Dala Dara Ebe Efi Emi Eni Fara Fola Ife Ima Jaba Jali Kalu Kani Kato Kena Kesi Kofi Kola Lami Lani Lela Mala Mari Mena Moyo Nala Nami Nia Nuru Obi Oka Ola Omi Ona Osa Sefu Sira Tali Tari Tayo Temi Udo Uma Zala Zani Zola',
 'ba be bi da de di fa fi ga ha i ka ke ki la le li ma mi na ne ni ra re ri sa se ta te ti ya ye zi',
 'Abara Adeyemi Akande Anane Asare Ayele Dlamini Eze Fofana Kamara Keita Mensah Ndlovu Njeri Okafor Okeke Osei Owusu Sissoko Toure',
 'Aba Abi Ada Ade Afi Aka Aku Ala Ama Amani Anane Asa Ayo Badu Bafo Banda Chika Dala Dara Ebe Eze Fara Fola Gama Ibe Ife Ima Juma Kaba Kalu Kande Kani Kasa Kato Keita Kendi Kofi Kola Lami Langa Lela Maba Madi Mala Mansa Mari Mba Mena Moyo Nala Nami Nde Nia Nuru Obi Oda Oka Ola Omi Ona Osa Sali Seka Sira Tali Tari Tayo Temi Udo Uma Zala Zani',
 'ba da de di fa ga ha ka ki ko la le li lo ma mi na nde ne ni ra ri sa se si ta te wa ya ye zi']
].map(([given,roots,ends,family,familyRoots,familyEnds])=>({given:[...new Set([...words(given),...combine(roots,ends)])],family:[...new Set([...words(family),...combine(familyRoots,familyEnds)])]}));
const givenNames=[...new Map(nameTraditions.flatMap(t=>t.given.map(name=>[name,{name,tradition:t}]))).values()];
export function drawPopulation(s,n){const limit=Math.floor(4294967296/n)*n;let x;do{x=s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;}while(x>=limit);return x%n;}
// Preserve the established RNG consumption (including rejection) of the old name draws;
// use the full unsigned result rather than the low-bit modulo to select the larger vocabulary.
const nameRoll=(s,legacyBound)=>{drawPopulation(s,legacyBound);return s.rng;};
const nameAt=(items,roll)=>items[Math.floor(roll*items.length/4294967296)];
const formatPopulationName=(givenRoll,familyRoll,familyName)=>{
 const matching=familyName&&nameTraditions.find(t=>t.family.includes(familyName));
 const entry=matching?{name:nameAt(matching.given,givenRoll),tradition:matching}:nameAt(givenNames,givenRoll);
 return entry.name+' '+(familyName??nameAt(entry.tradition.family,familyRoll));
};
export const populationName=(s,surname)=>formatPopulationName(nameRoll(s,20),nameRoll(s,16),surname);
// Shared birth aptitude distribution for contextual generation. The profile
// represents potential only; each native owner still defines its own growth.
export function drawPopulationPotential(s){
 let n=drawPopulation(s,1000);
 for(const [i,w] of [400,250,150,100,60,30,9,1].entries()){if(n<w)return ['F','E','D','C','B','A','S','SS'][i];n-=w;}
 throw Error('invalid population potential draw');
}
const age=(s,a)=>{const l=s.lifecycles?.[a];return l?BigInt(l.ageSeconds)+BigInt((l.death?.time??s.time)-l.registeredAt):null;};
export function populationAdult(s,a){return !s.populationOrigins?.[a]||age(s,a)>=BigInt(adultFor(s.actors[a].living,s));}
// Generated newborns do not speak; older children can participate in ordinary conversation.
export function populationCanConverse(s,a){return populationAdult(s,a)||age(s,a)>=3n*BigInt(YEAR);}
export function populationInputs(s,p){
 if(!only(p,['location','count','birth','discipline','pools','race','subtype','mixedHeritage','nativeLaw','nativeTraining','livelihood','knownFacts'])||p.race!==undefined&&p.race!=='random'&&!racialProfile(p.race,s)||p.race==='random'&&(p.birth!==undefined||p.subtype!==undefined||p.mixedHeritage!==undefined)||!id(p.location)||!['city','estate','settlement','village','town'].includes(s.world?.entities[p.location]?.kind)||!int(p.count,1,5)||p.discipline!==undefined&&!mortalDisciplines.includes(p.discipline)||p.pools!==undefined&&(!Array.isArray(p.pools)||!p.pools.length||p.pools.length>4||new Set(p.pools).size!==p.pools.length||p.pools.some(k=>!own(s.inheritancePools,k)))||s.time>Number.MAX_SAFE_INTEGER-3600)throw Error('invalid population introduction');
 // Contextual introduction binds to actual local opportunities, not an invented
 // historical career or rank. A newborn cannot be assigned adult obligations.
 const law=p.discipline&&(p.nativeLaw??'foundation-'+p.discipline);
 if(p.nativeLaw!==undefined&&(!p.discipline||!id(p.nativeLaw))||law&&!own(s[p.discipline+'Laws'],law))throw Error('population native law unavailable');
 const list=(x,max)=>Array.isArray(x)&&x.length>0&&x.length<=max&&new Set(x).size===x.length&&x.every(id);
 if(p.birth&&(p.livelihood!==undefined||p.nativeTraining!==undefined||p.knownFacts!==undefined))throw Error('newborn contextual obligations');
 if(p.knownFacts!==undefined&&(!list(p.knownFacts,24)||p.knownFacts.some(k=>!own(s.world.facts,k))))throw Error('invalid resident knowledge');
 const localTraining=k=>{const t=s.targets[k];return t&&t.location===p.location&&!t.secret&&!t.context;};
 if(p.livelihood!==undefined&&!rec(p.livelihood))throw Error('invalid resident livelihood');
 if(p.nativeTraining!==undefined&&(!law||!list(p.nativeTraining,8)||p.nativeTraining.some(k=>!localTraining(k)||s.targets[k][p.discipline]?.law!==law)))throw Error('invalid local native training');
 const careers=new Set(Object.keys(p.livelihood?.opportunities??{}).map(k=>s.targets[k]?.profession?.profession).filter(Boolean));
 const goals=(p.nativeTraining??[]).map((targetId,i)=>({id:'native-training-'+i,intent:'cultivate-'+p.discipline,targetId,motive:'growth',priority:60,repeat:true,done:false}));
 let parents=[],houses=[],birthOrder=0,race=p.race??'human',subtype=p.subtype,mixedHeritage=p.mixedHeritage;
 if(p.birth!==undefined){
  if(p.count!==1||!only(p.birth,['parents','house','plan'])||!Array.isArray(p.birth.parents)||p.birth.parents.length<1||p.birth.parents.length>2||new Set(p.birth.parents).size!==p.birth.parents.length||!id(p.birth.house)||!own(s.families,p.birth.house))throw Error('invalid recorded birth');
  parents=p.birth.parents;
  if(parents.some(a=>!id(a)||!s.actors[a]?.living||s.actors[a].living.origin!=='mortal'||s.actors[a].location!==p.location||s.actors[a].living.health.hp===0||s.lifecycles?.[a]?.death||age(s,a)===null||age(s,a)<BigInt(adultFor(s.actors[a].living,s))||!own(s.kinship,a))||!parents.some(a=>s.kinship[a].houses.includes(p.birth.house)))throw Error('invalid birth parents');
  if(!birthPlanAllowed(s,parents,p.birth.house,p.birth.plan))throw Error('birth family plan unavailable');
  const descent=mortalDescent(parents.map(a=>s.actors[a].living),s);
  ({race,subtype,mixedHeritage}=descent);
  if(p.race!==undefined&&p.race!==race||p.subtype!==undefined&&p.subtype!==subtype||Object.hasOwn(p,'mixedHeritage'))throw Error('invalid racial descent');
  houses=[p.birth.house];birthOrder=1+Math.max(0,...Object.values(s.kinship).filter(k=>k.parents.some(a=>parents.includes(a))).map(k=>k.birthOrder));
 }
 if(subtype!==undefined&&!validSubtype(race,subtype,s)||mixedHeritage!==undefined&&!validMixedHeritage(race,subtype,mixedHeritage,s))throw Error('invalid racial subtype or mixed heritage');
 const b={entities:{},facts:{},actors:{},targets:{},accounts:[],stocks:{},lifecycles:{},kinship:{}},records={};
 const local=race==='random'?Object.entries(localMortalWeights(s,p.location)).sort(([a],[b])=>a<b?-1:a>b?1:0):null;
 for(let i=0;i<p.count;i++){
  if(local){let roll=drawPopulation(s,local.reduce((n,[,w])=>n+w,0));for(const [key,w] of local){if(roll<w){race=key;break;}roll-=w;}const variants=Object.entries(localMortalSubtypeWeights(s,p.location,race)).sort(([a],[b])=>a<b?-1:a>b?1:0);let variant=variants.length===1?0:drawPopulation(s,variants.reduce((n,[,w])=>n+w,0));for(const [key,w] of variants){if(variant<w){subtype=key||undefined;break;}variant-=w;}}
  const a='resident-'+s.revision+'-'+(i+1),entity='person-'+a,bio='fact-'+a+'-biography';
  if(own(s.actors,a))throw Error('population identity collision');
  const surname=p.birth?s.world.entities[p.birth.house].name.replace(/^House /,''):undefined,familyRoll=p.birth?undefined:nameRoll(s,16);
  const name=formatPopulationName(nameRoll(s,20),familyRoll,surname),years=p.birth?0:adultFor({race},s)/YEAR+drawPopulation(s,Math.max(1,Math.min(53,racialProfile(race,s).typicalLifespan-racialAdultYears({race},s)))),story=p.birth?name+' has been recorded as a newborn member of '+s.world.entities[p.birth.house].name+'.':name+' is a resident of '+s.world.entities[p.location].name+'.'+(careers.size?' Pursues local '+[...careers].join(' and ')+' opportunities.':'')+(p.nativeTraining?' Seeks instruction in an established local native tradition.':'');
  b.entities[entity]={kind:'person',name,summary:story,links:[{kind:'actor',id:a},{kind:'entity',id:p.location}]};
  b.facts[bio]={entityId:entity,text:story,kind:'fact',discovery:'narrative'};
  b.actors[a]={controller:'world',location:p.location,mana:p.birth?0:30+drawPopulation(s,41),attribute:p.birth?10:10+drawPopulation(s,13),proficiency:0,knowledge:[...new Set([bio,...(s.mortalSpecies?.[race]?.fact?[s.mortalSpecies[race].fact]:[]),...(p.knownFacts??[])])],living:race==='human'&&p.race===undefined&&!mixedHeritage?ordinaryHuman(name):mortalBody(name,race,subtype,mixedHeritage,s),agency:{personality:Object.fromEntries(['ambition','diligence','caution','compassion','sociability'].map(k=>[k,20+drawPopulation(s,61)])),relationships:{},goals:structuredClone(goals),...(p.livelihood?{livelihood:structuredClone(p.livelihood)}:{}),memory:[],consents:[],shareable:[bio],carePolicy:'trusted',routine:{interval:3600,nextAt:s.time+3600}}};
  // Preserve the fresh-campaign endurance choice for subsequent residents
  // and recorded births; no retrofit to existing actors.
  if(Object.hasOwn(s.actors.a?.living?.health??{},'stamina'))Object.assign(b.actors[a].living.health,{stamina:100,maxStamina:100});
  b.accounts.push(a);b.stocks[a]={};b.lifecycles[a]={ageSeconds:years*YEAR};
  if(p.birth)b.kinship[a]={houses,parents,birthOrder,legitimacy:'recognised',fact:bio};
  b.targets['greet-'+a]={location:p.location,progress:0,social:{npc:a,kind:'greet',seconds:60}};
  if(p.discipline==='arcane')(b.arcaneEnroll??={})[a]={law,talent:{group:'arcane',disciplines:['arcane']}};
  if(p.discipline==='runic')(b.runicEnroll??={})[a]={law};
  if(p.discipline&&p.discipline!=='arcane'&&p.discipline!=='runic'){
   const system=p.discipline;
   (b[system+'Enroll']??={})[a]={law,talent:{group:system==='mysticism'?'sacred':system,disciplines:[system]}};
  }
  const pools=p.pools??(p.discipline&&s.inheritancePools?.[nativePool(p.discipline)]?[nativePool(p.discipline)]:null);
  if(pools)(b.inheritanceGenerate??={})[a]=pools;
  records[a]={kind:p.birth?'birth':'arrival',location:p.location,revision:s.revision,time:s.time,...(p.birth?.plan?{plan:p.birth.plan}:{})};
 }
 return {batch:b,records};
}
export function validatePopulation(s){
 if(s.populationOrigins!==undefined&&!rec(s.populationOrigins))throw Error('invalid population origins');
 const usedPlans=new Set();
 for(const [a,p] of Object.entries(s.populationOrigins??{})){
  const l=s.lifecycles?.[a],k=s.kinship?.[a];
  if(!id(a)||!only(p,['kind','location','revision','time','plan'])||!['birth','arrival'].includes(p.kind)||!own(s.actors,a)||!l||!own(s.world?.entities,p.location)||!int(p.revision,1,s.revision)||!int(p.time,0,s.time)||l.registeredAt!==p.time||p.kind==='birth'&&(l.ageSeconds!==0||!k?.parents.length)||p.kind==='arrival'&&l.ageSeconds<adultFor(s.actors[a].living,s))throw Error('invalid population origin');
  if(own(p,'plan')){
   const plan=s.history?.[p.plan]?.result?.social?.familyPlan;
   if(p.kind!=='birth'||!id(p.plan)||usedPlans.has(p.plan)||plan?.kind!=='agreed'||plan.id!==p.plan||plan.revision>=p.revision||k.parents.length!==2||!k.parents.every(x=>plan.parties.includes(x))||!k.houses.includes(plan.house))throw Error('invalid population family plan');
   usedPlans.add(p.plan);
  }
 }
}
