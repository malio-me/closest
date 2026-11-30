// Fresh-world activation of existing native refinement laws. All learning,
 // proofs, health, resource and action ownership remain in the native engine.
import {candidateSoulLaw,soulStructures} from './soul.mjs';
import {soulHeritage} from './soul-identity.mjs';
import {withSoulRefinement} from './soul-refinement.mjs';
export function soulFoundation(){
 const h=soulHeritage(2),law=withSoulRefinement({...candidateSoulLaw(2),name:'Continental Soul Cultivation',aptitudes:true,traits:h.traits});
 return [{inheritanceCatalog:h.inheritanceCatalog,supremeInheritances:h.supremeInheritances},{soulLaws:{'foundation-soul':law}}];
}
export function advancedArcaneSpells(){
 const spells={},components=['flame','lance','focus'];
 for(const [key,modifier,name,seconds] of [['extended','extend','Extended Flame Lance',4],['shaped','shape','Shaped Flame Lance',5],['stable','stabilize','Stabilized Flame Lance',6]]){
  components.push(modifier);spells['academy-'+key+'-lance']={law:'foundation-arcane',name,components:[...components],seconds};
 }
 const components2=['flame','lance','focus','extend','shape','stabilize','align','light','persist','harmonize','converge','integrate','motion','unfold','confluence','dominion'];
 const names=['Aligned Lance','Twin-Essence Lance','Persistent Circuit','Harmonized Circuit','Convergent Circuit','Integrated Circuit','Tri-Essence Circuit','Sovereign Release','Convergent Release','Sovereign Domain'];
 for(let i=6;i<=15;i++)spells['academy-circuit-'+i]={law:'foundation-arcane',name:names[i-6],components:components2.slice(0,i+1),seconds:5,...(i===8?{sustained:true}:{})};
 const apex=[...components2,'sovereignty','astral','realm','axiom','unity'];
 for(let i=16;i<=20;i++)spells['academy-circuit-'+i]={law:'foundation-arcane',name:['World Circuit','Astral Circuit','Realm Circuit','Personal Law Circuit','Unified Circuit'][i-16],components:apex.slice(0,i+1),seconds:5};
 return spells;
}
// Asteria's advanced laboratory is a real local curriculum, not a new
// progression owner. The existing laws validate every study and proof.
export function arcaneHigherCurriculum(s){
 const location='asteria-academy',law='foundation-arcane',affiliation={id:location,roles:['member','leader','assistant'],standing:1},targets={};
 const add=(key,kind,extra={},seconds=30)=>{targets['asteria-arcane-'+key]={location,progress:0,affiliation,arcane:{law,kind,seconds,dc:8,...extra}};};
 const proof=(i,application,extra={})=>{targets['asteria-arcane-application-'+i]={location,progress:0,affiliation,context:{actorId:'a',description:'Demonstrate the proven circuit through its actual '+application+' application.',dc:8,cost:0,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},arcaneUse:{spell:'academy-circuit-'+i,application,...extra}};};
 add('deep-circulate','circulate',{effort:30},60);
 add('attune-field','attune-field',{},3);
 const subjects=['align','light','persist','harmonize','converge','integrate','motion','unfold','confluence','dominion'];
 for(let i=6;i<=15;i++){
  const spell='academy-circuit-'+i;
  add('principle-'+subjects[i-6],'study-principle',{subject:subjects[i-6],effort:6});
  for(const g of ['channel','node','junction','affinity','formation'])add('open-'+g+'-'+i,'open-structure',{subject:g+'-'+i});
  for(const k of ['weave','practice','prove','refine'])add('circuit-'+i+'-'+k,k+'-spell',{subject:spell,...(k==='practice'?{effort:6}:{})});
  add('circle-'+i,'advance-circle',{subject:i},3);
  if(i>=11)add('integrate-'+i,'integrate-circuit',{subject:spell});
  if(i===8)add('sustain-8','sustain-spell',{subject:spell},5);
  if(i>=13)add('manifest-'+i,i===15?'raise-domain':'raise-release',{subject:spell},3);
  proof(i,i===7?'illuminate':i===12?'move':'heat',i===10?{field:true}:i===13?{manifestation:'release'}:i===14?{manifestation:'release',field:true}:i===15?{manifestation:'domain'}:{});
 }
 const entries=Object.entries(targets),batches=[];
 for(let i=0;i<entries.length;i+=50)batches.push({targets:Object.fromEntries(entries.slice(i,i+50))});
 return batches;
}
// Apex study must occur in an actual realm. The academy provides a known
// threshold only after a genuine Domain application, not a rank award.
// The second realm is a separate observation target; astral use stays pure
// inquiry with no travel, goods, combat or affiliation side effects.
export function arcaneApexCurriculum(){
 const academy='asteria-academy',location='arcane-world-observatory',remote='arcane-distant-echo',law='foundation-arcane',localFact='fact-'+location,remoteFact='fact-'+remote,echoFact='fact-arcane-observed-echo';
 const affiliation={id:academy,roles:['member','leader','assistant'],standing:1};
 const entity=(name,summary)=>({kind:'realm',name,summary,links:[{kind:'entity',id:academy}]}),fact=(entityId,text)=>({entityId,text,kind:'fact',discovery:'resolved'});
 const targets={},b={entities:{[location]:entity('World Observatory','A bounded independent realm used for advanced Arcane study.'),[remote]:entity('Distant Echo','A distinct realm whose observable thermal pattern can be traced from the World Observatory.')},facts:{[localFact]:fact(location,'The academy threshold leads to the World Observatory.'),[remoteFact]:fact(remote,'The Distant Echo is a separate known realm available for astral inquiry.'),[echoFact]:fact(remote,'A thermal pattern in the Distant Echo was actually observed through astral magic.')},targets};
 const ctx=(description,requiresKnowledge=[],successFacts=[],seconds=5)=>({actorId:'a',description,dc:8,cost:0,seconds,uses:1,requiresKnowledge,successFacts});
 const add=(id,kind,extra={},seconds=30)=>{targets['observatory-arcane-'+id]={location,progress:0,arcane:{law,kind,seconds,dc:8,...extra}};};
 targets['asteria-arcane-observatory-discovery']={location:academy,progress:0,affiliation,context:ctx('Demonstrate the Domain circuit to locate the known observatory threshold.'),arcaneUse:{spell:'academy-circuit-15',application:'heat',manifestation:'domain'}};
 targets['asteria-arcane-observatory-discovery'].context.successFacts=[localFact];
 targets['road-arcane-observatory']={location:academy,progress:0,travel:{to:location,cost:0,seconds:60,requires:['walk'],knowledge:localFact}};
 targets['road-arcane-observatory-return']={location,progress:0,travel:{to:academy,cost:0,seconds:60,requires:['walk']}};
 targets['observatory-survey-echo']={location,progress:0,context:ctx('Survey the established distant realm reference.',[localFact],[remoteFact])};
 add('circulate','circulate',{effort:100},30);add('stabilize','stabilize',{effort:20},30);
 add('domain','raise-domain',{subject:'academy-circuit-15'},3);
 add('world','raise-world',{subject:'academy-circuit-16'},3);
 add('trace','trace-astral',{subject:remoteFact},3);
 add('bond','bind-realm',{subject:'academy-circuit-18'},3);
 add('personal','forge-personal-law',{subject:'academy-circuit-19',application:'heat'},3);
 add('unity','unify-law',{subject:'academy-circuit-20'},3);
 for(let i=16;i<=20;i++){
  const spell='academy-circuit-'+i,subject=['sovereignty','astral','realm','axiom','unity'][i-16];
  add('principle-'+subject,'study-principle',{subject,effort:6});
  for(const g of ['channel','node','junction','affinity','formation'])add('open-'+g+'-'+i,'open-structure',{subject:g+'-'+i});
  for(const k of ['weave','practice','prove','refine'])add('circuit-'+i+'-'+k,k+'-spell',{subject:spell,...(k==='practice'?{effort:6}:{})});
  add('integrate-'+i,'integrate-circuit',{subject:spell},3);add('circle-'+i,'advance-circle',{subject:i},3);
  if([16,17,19,20].includes(i))targets['observatory-arcane-application-'+i]={location:i===17?remote:location,progress:0,context:ctx('Demonstrate a paid '+(i===17?'astral inquiry':i>=19?'Personal Law application':'World manifestation')+'.',i===17?[remoteFact]:[localFact],i===17?[echoFact]:[]),arcaneUse:{spell,application:'heat',manifestation:i===17?'astral':i>=19?'personal':'world'}};
 }
 const entries=Object.entries(targets),batches=[{...b,targets:Object.fromEntries(entries.slice(0,45))}];
 for(let i=45;i<entries.length;i+=45)batches.push({targets:Object.fromEntries(entries.slice(i,i+45))});
 return batches;
}
export function nativeAcademyExtension(region){
 const id=region.id,location=id+'-academy',affiliation={id:location,roles:['member','leader','assistant'],standing:1},targets={};
 function arc(key,kind,extra={}){targets[id+'-arcane-'+key]={location,progress:0,affiliation,arcane:{law:'foundation-arcane',kind,seconds:300,dc:8,...extra}};}
 for(let i=1;i<=5;i++){
  for(const family of ['channel','node','junction','affinity','formation'])arc('open-'+family+'-'+i,'open-structure',{subject:family+'-'+i});
  arc('circle-'+i,'advance-circle',{subject:i});
 }
 arc('focus','study-principle',{subject:'focus',effort:1});
 const spell='academy-focused-lance';
 for(const kind of ['weave','practice','prove'])arc('focused-'+kind,kind+'-spell',{subject:spell,...(kind==='practice'?{effort:1}:{})});
 for(const [key,subject] of [['extended','extend'],['shaped','shape'],['stable','stabilize']]){
  arc('principle-'+subject,'study-principle',{subject,effort:2});
  for(const kind of ['weave','practice','prove'])arc(key+'-'+kind,kind+'-spell',{subject:'academy-'+key+'-lance',...(kind==='practice'?{effort:2}:{})});
 }
 arc('barrier','form-mana-barrier');arc('dismiss-barrier','dismiss-mana-barrier');arc('assess','assess');arc('stabilize','stabilize',{effort:3});
 return {targets};
}
export function soulTraining(region,lawDef){
 const id=region.id,location=id+'-capital',law='foundation-soul',targets={};
 const add=(key,kind,su=0,extra={})=>{targets[id+'-soul-'+key]={location,progress:0,soul:{law,kind,seconds:120,cost:0,dc:8,su,...extra}};};
 add('awaken','awaken');add('meditate','meditate',0,{effort:10});add('assess','assess');add('stabilize','stabilize',1,{effort:10});
 for(let i=1;i<=6;i++)add('facet-'+i,'open-structure',1,{subject:'facet-'+i});
 for(let i=1;i<=6;i++)add('channel-'+i,'open-structure',1,{subject:'channel-'+i});
 add('study-perception','study-perception',1,{effort:4});add('perceive','perceive',2);add('fortify','fortify',3);
 add('study-resonance','study-resonance',1,{effort:4});add('resonate','resonate',4);
 add('ward','raise-soul-ward',10);add('lower-ward','lower-soul-ward');
 // These are native anatomy and finite sources, not awarded transformations.
 for(const family of ['node','anchor'])for(let i=1;i<=6;i++)add(family+'-'+i,'open-structure',lawDef.structureCost,{subject:family+'-'+i});
 add('veil-1','open-structure',lawDef.structureCost,{subject:'veil-1'});
 add('study-refinement','study-refinement',1,{effort:4});
 add('essence','gather-essence',0,{stock:180,effort:20});
 for(const [i,kind] of ['condense','core','palace','refine','projection','incarnation','multiplicity','dominion'].entries())add(kind,kind,lawDef.stageCosts[i+4],{seconds:3});
 for(const [i,kind] of ['project-soul','incarnate-soul','split-soul','raise-soul-domain'].entries())add(kind,kind,lawDef.manifestation.costs[i],{seconds:3,...(i<3?{subject:'anchor-'+(i+1)}:{})});
 return {targets};
}
export function runicWorkshop(h){
 const {batch,entity,link}=h,b=batch(),location='asteria-capital',store='continental-runic-supply',material='continental-inscription-plate',law='foundation-runic';
 b.entities[store]=entity('shop','Continental inscription supply','A finite stock of ordinary inscription plates for practical Runic instruction.',[link('entity',location),link('entity','guild-artificers')]);b.accounts.push(store);b.stocks[store]={[material]:24,'continental-inscription-core':12};
 b.targets['buy-continental-plate']={location,progress:0,goods:{kind:'buy',item:material,vendor:store,quantity:1,price:2,cost:0,seconds:60,dc:0,uses:24}};
 b.targets['buy-continental-core']={location,progress:0,goods:{kind:'buy',item:'continental-inscription-core',vendor:store,quantity:1,price:4,cost:0,seconds:60,dc:0,uses:12}};
 b.runicPatterns={};b.runicSites={};
 function action(key,kind,subject,extra={}){b.targets['continental-runic-'+key]={location,progress:0,runic:{law,kind,subject,seconds:120,dc:8,...extra}};}
 action('warm','study-glyph','thermal-warm');action('precision','study-glyph','precision-1');action('light','study-glyph','light-illuminate');action('reinforcement','study-glyph','reinforcement-1');
 for(const [i,glyphs] of [['1',['thermal-warm']],['2',['thermal-warm','precision-1']],['3',['thermal-warm','light-illuminate']],['4',['thermal-warm','light-illuminate']],['5',['thermal-warm','light-illuminate','precision-1','reinforcement-1']]]){
  const pattern='continental-warm-pattern-'+i,site='continental-inscription-bench-'+i;
  b.entities[site]=entity('object','Inscription bench '+i,'A fixed practical training substrate; no preexisting inscription or proven artifact.',[link('entity',location)]);
  b.runicPatterns[pattern]={law,name:['Warming inscription','Precision warming inscription','Combined warmth and light','Core-fed warmth and light','Reinforced core-fed inscription'][Number(i)-1],glyphs,material,...(Number(i)>=4?{core:'continental-inscription-core'}:{})};
  b.runicSites[site]={location,pattern};
  action('draft-'+i,'draft-pattern',pattern);action('practice-'+i,'practice-pattern',pattern);action('inscribe-'+i,'inscribe',site);
  b.targets['continental-runic-prove-'+i]={location,progress:0,context:{actorId:'a',description:'Demonstrate a working warming inscription.',dc:8,cost:0,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},runicUse:{site,application:'warm'}};
  action('order-'+i,'advance-order',Number(i));action('calibrate-'+i,'calibrate-artifact',site);
  if(Number(i)>=4)action('charge-'+i,'charge-core',site,{amount:20});
  action('repair-'+i,'repair-artifact',site);
 }
 return b;
}

// High Soul cultivation keeps the original anatomy and proof laws. Two
// separately located, mapped realms provide real world/astral binding targets;
// discovering their entrances is itself a paid local spiritual application.
export function soulApexCurriculum(s){
 const law='foundation-soul',l=s.soulLaws[law],capital='elaris-capital',first='soul-silver-echo-realm',second='soul-star-veil-realm',aFact='fact-'+first,bFact='fact-'+second,known='fact-elaris-public';
 const entity=(name,summary)=>({kind:'realm',name,summary,links:[{kind:'entity',id:capital}]}),fact=(entityId,text)=>({entityId,text,kind:'fact',discovery:'resolved'});
 const b={entities:{[first]:entity('Silver Echo Realm','A stable, bounded spiritual trial realm reached through a known threshold.'),[second]:entity('Star Veil Realm','A separate anchored trial realm for tracing the Silver Echo across space.')},facts:{[aFact]:fact(first,'The Silver Echo threshold can be reached from the Elaris capital.'),[bFact]:fact(second,'A second threshold leads from the Silver Echo to the Star Veil.'),'fact-soul-astral-echo':fact(first,'The remote Silver Echo remains identifiable from the Star Veil.')},targets:{}};
 const action=(location,kind,su,extra={})=>({location,progress:0,soul:{law,kind,seconds:3,cost:0,dc:8,su,...extra}});
 const context=(description,knowledge,successFacts,seconds=3)=>({actorId:'a',description,seconds,cost:0,dc:8,uses:1,requiresKnowledge:knowledge,successFacts});
 const road=(location,to,knowledge)=>({location,progress:0,travel:{to,cost:0,seconds:600,requires:['walk'],...(knowledge?{knowledge}:{})}});
 b.targets['soul-discover-silver-echo']={location:capital,progress:0,context:context('Trace the Silver Echo threshold through an active Sovereign Soul domain.',[known],[aFact]),soulAccess:{law,minimum:15,su:6,form:'domain'}};
 b.targets['road-silver-echo']=road(capital,first,aFact);
 b.targets['road-silver-echo-return']=road(first,capital);
 b.targets['soul-discover-star-veil']={location:first,progress:0,context:context('Use the bound World Soul to map a separate spiritual threshold.',[aFact],[bFact]),soulAccess:{law,minimum:16,su:6,form:'world'}};
 b.targets['road-star-veil']=road(first,second,bFact);
 b.targets['road-star-veil-return']=road(second,first);
 b.targets['soul-trace-remote-echo']={location:first,progress:0,context:context('Trace the actual bound realm from the Star Veil without bodily movement.',[aFact,bFact],['fact-soul-astral-echo']),soulAccess:{law,minimum:17,su:6,form:'astral'}};
 for(const [location,prefix] of [[capital,'elaris-soul'],[first,'silver-echo-soul'],[second,'star-veil-soul']]){
  // The capital already has its early manifestation and meditation targets.
  if(location!==capital){
   b.targets[prefix+'-meditate']=action(location,'meditate',0,{seconds:120,effort:20});
   b.targets[prefix+'-essence']=action(location,'gather-essence',0,{seconds:120,effort:20,stock:200});
   b.targets[prefix+'-stabilize']=action(location,'stabilize',1,{seconds:120,effort:20});
  }
  b.targets[prefix+'-mend-identity']=action(location,'mend-identity',l.apex.costs[6]);
 }
 // Capital reserves are finite, with one additional high-stage source.
 b.targets['elaris-soul-apex-essence']=action(capital,'gather-essence',0,{seconds:120,effort:20,stock:200});
 const stages=['true-soul','undying-soul','sovereign-soul','world-soul','astral-soul','primordial-soul'];
 const trials=['integrate-identity','anchor-existence','prove-sovereignty','bind-world','trace-astral','unify-origin'];
 for(let i=0;i<6;i++){
  const [location,prefix]=i<3?[capital,'elaris-soul']:i===3?[first,'silver-echo-soul']:[second,'star-veil-soul'];
  b.targets[prefix+'-'+stages[i]]=action(location,stages[i],l.stageCosts[12+i]);
  b.targets[prefix+'-'+trials[i]]=action(location,trials[i],l.apex.costs[i],i===4?{subject:aFact}:{});
 }
 b.targets['silver-echo-native-world-counter']={location:first,progress:0,context:context('Prepare spiritual defence through the locally bound World Soul.',[aFact],[],5),soulAccess:{law,minimum:16,su:6,form:'world'},combat:{kind:'guard',mode:'counter',against:'spiritual',scaling:'native',repeatable:true}};
 // Every missing conventional structure is accessible through existing
 // dependency-aware paid actions. No parallel anatomy or free structure grant.
 const targets={};
 for(const subject of soulStructures){const id='elaris-soul-'+subject;if(subject==='seed-1'||Object.hasOwn(s.targets,id))continue;targets[id]=action(capital,'open-structure',l.structureCost,{subject,seconds:120});}
 const entries=Object.entries(targets),batches=[b];
 for(let i=0;i<entries.length;i+=60)batches.push({targets:Object.fromEntries(entries.slice(i,i+60))});
 return batches;
}

export function runicHigherWorkshop(h){
 const {entity,link,route}=h,location='asteria-capital',annex='continental-runic-annex',law='foundation-runic',material='continental-inscription-plate',core='continental-inscription-core',recipient='guild-artificers-leader';
 const entities={[annex]:entity('realm','Inscription testing chamber','A bounded workshop chamber with a short ordinary threshold for testing inscription reach.',[link('entity',location)])},targets={},runicPatterns={},runicSites={};
 const add=(key,kind,subject,extra={},loc=location)=>{targets['continental-runic-'+key]={location:loc,progress:0,runic:{law,kind,subject,seconds:120,dc:8,...extra}};};
 const use=(key,site,application,extra={},loc=location,seconds=2,actorId='a')=>{targets['continental-runic-'+key]={location:loc,progress:0,context:{actorId,description:'Demonstrate the working inscription through '+application+'.',dc:8,cost:0,seconds,uses:1,requiresKnowledge:[],successFacts:[]},runicUse:{site,application,...extra}};};
 const site=(key,pattern,portable=false)=>{const id='continental-runic-site-'+key;entities[id]=entity('object','Runic '+key+' apparatus','An initially empty inscription substrate.',[link('entity',location)]);runicSites[id]={location,pattern,...(portable?{portable:true}:{})};return id;};
 const portable=site('portable','continental-warm-pattern-4',true);
 add('build-portable','inscribe',portable);add('charge-portable','charge-core',portable,{amount:20});use('prove-portable',portable,'warm');
 add('offer-portable','offer-artifact',portable,{other:recipient});add('accept-portable','accept-artifact',portable);
 use('recipient-portable-use',portable,'warm',{},location,2,recipient);
 const donor='continental-inscription-bench-4',receiver='continental-inscription-bench-5';
 add('link-benches','link-core',receiver,{other:donor});add('transfer-benches','transfer-charge',receiver,{other:donor,amount:3});use('prove-network',receiver,'warm',{network:true});
 targets['road-runic-annex']=route(location,annex,5);targets['road-runic-annex-return']=route(annex,location,5);
 for(const [key,glyphs,powered] of [['extended',['light-illuminate','range-1','duration-1'],false],['expanded',['thermal-warm','thermal-cool','light-illuminate','capacity-1'],true]]){
  const pattern='continental-runic-pattern-'+key,id=site(key,pattern);
  runicPatterns[pattern]={law,name:'Continental '+key+' circuit',glyphs,material,...(powered?{core}:{})};
  for(const g of glyphs)if(!['thermal-warm','light-illuminate'].includes(g))add('study-'+g,'study-glyph',g);
  add('draft-'+key,'draft-pattern',pattern);add('practice-'+key,'practice-pattern',pattern);add('build-'+key,'inscribe',id);
  add('repair-'+key,'repair-artifact',id);
  if(powered){add('charge-expanded','charge-core',id,{amount:90});add('charge-expanded-increment','charge-core',id,{amount:10});use('prove-expanded',id,'warm');add('link-expanded','link-core',id,{other:donor});use('prove-expanded-network',id,'cool',{network:true});}
  else use('prove-extended',id,'illuminate',{},annex,4);
 }
 for(let i=6;i<=10;i++)add('order-'+i,'advance-order',i);
 return {entities,targets,runicPatterns,runicSites};
}
