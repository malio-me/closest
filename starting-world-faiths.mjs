import {buildRegionalPower} from './starting-world-powers.mjs';
import {candidateCovenantLaw,withCovenantProgressionDifficulty} from './covenant.mjs';
import {withIntermediateCovenant} from './covenant-middle.mjs';
import {withAdvancedCovenant} from './covenant-advanced.mjs';
import {withApexCovenant} from './covenant-apex.mjs';
import {withCovenantIdentity} from './covenant-identity.mjs';
import {withCovenantRefinement} from './covenant-refinement.mjs';
// Local traditions are authored beliefs, not assertions that their revered
// beings exist or that ceremonial service grants native supernatural power.
export const faiths=[
 ['hearth','valedorn','church','Church of the Open Hearth','Priestess Elara Fenn','Tomas Brook','ritual-service','ritual','First priest','Acolyte','Maintains communal rites, refuge records and memorial observances.','Complete six local household service registers.','power-graincompact',[52,87,61,95,75],'The hearth flame symbolises a sacred duty of hospitality to strangers and kin.'],
 ['stars','asteria','religious-order','Observance of the Seven Lights','Precentor Caelis Renn','Ona Mire','ritual-service','ritual','Precentor','Observant','Studies celestial observance, ritual calendars and the limits of mortal knowledge.','Complete six ceremonial calendar observations.','power-towerconclave',[76,94,82,58,45],'The stars are revered as signs of a greater celestial order, not as Arcane spell components.'],
 ['ancestors','dravaryn','ancestral-order','Hall of the Remembered Names','Keeper Hilda Frost','Eren Stone','ritual-service','ritual','Name keeper','Memorial attendant','Records family and company memorials and supports bereaved households.','Complete six verified memorial registers.','power-passkeepers',[55,92,78,90,56],'Honouring ancestors preserves the obligations of the living; an ancestor is not automatically an ascended patron.'],
 ['tides','lythria','church','Sanctuary of the Returning Tide','Cantor Ilyse Venn','Soren Bay','ritual-service','ritual','Cantor','Lay attendant','Serves mariners and their families through communal observances.','Complete six harbour household service records.','power-tidecompact',[61,83,68,91,84],'The tide symbolises departure, return and the debt owed to those who wait.'],
 ['roots','elaris','spirit-order','Circle of the Living Root','Custodian Elaren Dew','Nym Alder','ritual-service','ritual','Custodian','Initiate','Maintains sanctuary observances and seeks peaceful contact with independent spirits.','Complete six sanctuary observance records.','power-grovekeepers',[65,89,78,95,56],'Spirits are neighbours with their own will, not possessions or automatic sources of power.']
];
export const independentOrders=[
 ['mirror','asteria','cultivation-order','Mirror Lantern Society','Maelin Ors','Evin Glass','archive-service','interpretation','Reader superior','Independent reader','Provides private scholarly instruction outside academy membership.','Catalogue six documented principle studies.','guild-mages',[83,92,70,54,50]],
 ['lattice','lythria','cultivation-order','Independent Lattice Fellowship','Ivara Silt','Nero Vale','archive-service','interpretation','Senior inscriber','Independent apprentice','Studies civil inscriptions and navigational principles outside the academies.','Complete six documented inscription surveys.','guild-artificers',[77,92,73,63,57]]
];
const concealed=[
 ['quietledger','lythria','criminal-syndicate','Quiet Ledger','Kest Varo','Lena Quill','archive-service','interpretation','Factor','Associate','A clandestine syndicate dealing in disputed cargo records and illicit commercial contacts.','Review six internal account records.','market-lythria',[84,85,91,35,63]],
 ['asharchive','dravaryn','ancient-society','Ash Archive','Sable Norr','Tess Flint','archive-service','interpretation','Custodian','Associate','A closed circle preserving fragmentary records of the Iron Kings; its claims require verification.','Catalogue six private archive records.','dravaryn-ruin',[80,94,89,48,40]]
];
export const faithCount=faiths.length;
export function faithProfessions(prof){
 const d={};for(const [id,skill,first,next] of [['ritual-service','ritual','Lay attendant','Recognised ritual officiant'],['archive-service','interpretation','Archive apprentice','Accredited interpreter']]){
  d[id]=prof([skill],first,next);d[id].qualifications=[id+'-competency'];d[id].levels[1].recognition.qualifications=[id+'-competency'];
 }return d;
}
export function faithFoundation({progressionDifficulty='standard'}={}){return {covenantLaws:{'foundation-covenant':{...withCovenantProgressionDifficulty(withCovenantRefinement(withCovenantIdentity(withApexCovenant(withAdvancedCovenant(withIntermediateCovenant(candidateCovenantLaw()))))),progressionDifficulty),name:'Continental Spirit Covenant Arts'}}};}
export function buildFaith(spec,h){
 const b=buildRegionalPower(spec,h),id='power-'+spec[0];
 b.facts['fact-'+id+'-doctrine']={entityId:id,text:spec[14],kind:'belief',discovery:'narrative'};
 for(const role of ['leader','worker']){
  const a=b.actors[id+'-'+role];a.knowledge.push('fact-'+id+'-doctrine');a.agency.shareable.push('fact-'+id+'-doctrine');
 }
 b.targets['read-'+id+'-doctrine']={location:spec[1]+'-capital',progress:0,social:{npc:id+'-leader',kind:'request-knowledge',topic:'fact-'+id+'-doctrine',seconds:300}};
 if(spec[0]==='roots'){
  const spirit=buildRootSpirit(h);
  for(const k of ['entities','facts','actors','targets','stocks','lifecycles','backgrounds'])Object.assign(b[k],spirit[k]);
  b.accounts.push(...spirit.accounts);b.spirits=spirit.spirits;b.covenantEnroll=spirit.covenantEnroll;
  b.actors[id+'-worker'].agency.goals.unshift(...rootPractitionerGoals());
 }
 return b;
}
export function buildIndependentOrder(spec,h){
 const b=buildRegionalPower(spec,h),id='power-'+spec[0],actor=id+'-worker',location=spec[1]+'-capital',arc=spec[0]==='mirror',system=arc?'arcane':'runic',law='foundation-'+system;
 b[system+'Enroll']={[actor]:arc?{law,talent:{group:'arcane',disciplines:['arcane'],profile:'A'},focus:'comprehension'}:{law,talent:'B',focus:'glyph-comprehension'}};
 const target=(kind,extra={})=>({location,progress:0,[system]:{law,kind,seconds:300,dc:1,...extra},affiliation:{id,roles:['member','leader'],standing:1}});
 if(arc){b.targets[id+'-ignite']=target('ignite');b.targets[id+'-light']=target('study-principle',{subject:'light',effort:1});}
 else {b.targets[id+'-light']=target('study-glyph',{subject:'light-illuminate'});b.targets[id+'-structure']=target('study-glyph',{subject:'structure-bind'});}
 const goals=b.actors[actor].agency.goals;
 for(const [key,priority,repeat] of arc?[['ignite',99,false],['light',96,true]]:[['light',99,true],['structure',96,true]])goals.push({id:'native-'+key,intent:'cultivate-'+system,targetId:id+'-'+key,motive:'growth',priority,repeat,done:false,...(repeat?{cooldown:3600}:{})});
 return b;
}
export function clandestineBatches(h){
 return concealed.map(spec=>{
  const b=buildRegionalPower(spec,h),id='power-'+spec[0],info='fact-'+id,chief=id+'-leader',worker=id+'-worker';
  b.organisations[id].entryFact=info;
  // Biographies and public-facing person links must not disclose the secret
  // membership. The contact can disclose the charter by normal social consent.
  for(const a of [chief,worker]){
   const publicStory=b.actors[a].living.name+' is a local records clerk.';
   const e=b.entities['person-'+a];e.summary=publicStory;e.links=e.links.filter(l=>l.id!==id);
   b.facts['fact-'+a+'-biography'].text=publicStory;
  }
  b.actors[worker].agency.shareable=b.actors[worker].agency.shareable.filter(f=>f!==info);
  // The clandestine link is deliberately not a normal recruitment opportunity.
  // Knowledge must be independently shared or discovered by the authorised GM.
  return b;
 });
}
export function buildRootSpirit(h){
 const {batch,entity,link,fact,person}=h,b=batch(),location='elaris-capital',spirit='root-echo',practitioner='power-roots-worker',law='foundation-covenant',info='fact-root-echo-nature',song='fact-root-echo-observance';
 person(b,{id:spirit,name:'Syll of the Rootwater',location,age:48,story:'A manifested woodland presence with a quiet but independent disposition.',traits:[49,76,83,69,44]});
 b.entities['spirit-root-echo']=entity('spirit','Syll of the Rootwater','A registered independent spirit presence.',[link('actor',spirit),link('entity',location)]);
 b.facts[info]=fact('spirit-root-echo','Syll is an independent spirit of living roots and flowing water.');
 b.facts[song]=fact('spirit-root-echo','Syll observes the memory of waters passing beneath old roots.');
 b.actors[spirit].knowledge.push(info,song);b.actors[spirit].agency.shareable.push(song);
 b.spirits={[spirit]:{fact:info,axis:1,nature:'rootwater'}};
 b.covenantEnroll={[spirit]:{law,talent:{group:'spiritual',disciplines:['covenant'],profile:'B'}},[practitioner]:{law,talent:{group:'covenant',disciplines:['covenant'],profile:'A'}}};
 const target=(kind,extra={})=>({location,progress:0,covenant:{law,kind,seconds:30,dc:1,...extra}});
 b.targets['root-perceive']=target('perceive-spirit',{subject:spirit});
 b.targets['root-resonate']=target('resonate',{amount:2});b.targets['root-regulate']=target('regulate',{amount:2});
 b.targets['root-communication']=target('study',{subject:'communication',effort:6});
 b.targets['root-assess']=target('assess');
 b.targets['root-resonance-study']=target('study',{subject:'resonance',effort:6});
 b.targets['root-attune']=target('attune-spirit',{subject:spirit});
 for(let i=1;i<=8;i++)b.targets['root-axis-'+i]=target('open-position',{subject:'axis-'+i});
 for(const i of [1,2,3,4,5,6,7,8,13])b.targets['root-channel-'+i]=target('open-position',{subject:'channel-'+i});
 for(let i=1;i<=8;i++)b.targets['root-facet-'+i]=target('open-position',{subject:'facet-'+i});
 b.targets['root-offer-song']=target('offer-communion',{subject:practitioner,fact:song});b.targets['root-receive-song']=target('receive-communion',{subject:spirit});
 // Same shared actor and native proof ownership. No automatic communion.
 b.actors[spirit].agency.goals.push({id:'perceive-self',intent:'cultivate-covenant',targetId:'root-perceive',motive:'growth',priority:95,repeat:false,done:false},{id:'share-song',intent:'cultivate-covenant',targetId:'root-offer-song',motive:'social',priority:80,repeat:true,done:false,cooldown:3600});
 return b;
}
export function rootPractitionerGoals(){
 const goal=(id,priority,repeat=false)=>({id,intent:'cultivate-covenant',targetId:id,motive:'growth',priority,repeat,done:false,...(repeat?{cooldown:3600}:{})});
 return [goal('root-perceive',99),goal('root-receive-song',98),...Array.from({length:8},(_,i)=>goal('root-facet-'+(i+1),90-i)),goal('root-communication',80,true),goal('root-regulate',79,true),goal('root-resonate',78,true)];
}
