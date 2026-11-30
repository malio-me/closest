// Advanced world curricula connect existing native laws. No new power, resource
// or progression owner; all action preparation and proof remain in native modules.
const arcane='foundation-arcane',runic='foundation-runic',plate='continental-inscription-plate',core='continental-inscription-core';
const arcHome='arcane-prism-realm',arcRemote='arcane-mirror-realm',annex='continental-runic-annex',relayRealm='continental-runic-relay-realm';
const operator='guild-artificers-leader',capital='asteria-capital',academy='asteria-academy';
const context=(description,seconds=5,actorId='a',requiresKnowledge=[],successFacts=[])=>({actorId,description,seconds,dc:8,cost:0,uses:1,requiresKnowledge,successFacts});
const rest=location=>({location,progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}});
const arcSpell=i=>'academy-circuit-'+i;
export function arcaneApexCurriculum(s,h){
 const {entity,link,route}=h,entities={},facts={},arcaneSpells={},targets={};
 const homeFact='fact-'+arcHome,remoteFact='fact-'+arcRemote,traceFact='fact-arcane-astral-observation',lawFact='fact-arcane-law-demonstration';
 for(const [key,name,summary] of [[arcHome,'Prism Court','A bounded Arcane research realm containing stable heat, light and motion test apparatus.'],[arcRemote,'Mirror Court','A separately located realm whose known response can be examined through a genuine Astral link.']])entities[key]=entity('realm',name,summary,[link('entity',academy)]);
 for(const [key,entityId,text] of [[homeFact,arcHome,'The Prism Court threshold has been located from the academy through a proven Domain.'],[remoteFact,arcRemote,'The Mirror Court is a distinct mapped Arcane research realm.'],[traceFact,arcRemote,'A remote Arcane observation has resolved the Mirror Court response.'],[lawFact,arcHome,'A unified heat-scoped Personal Law has been demonstrated on local test apparatus.']])facts[key]={entityId,text,kind:'fact',discovery:'resolved'};
 const components=[...s.arcaneSpells[arcSpell(15)].components],principles=['sovereignty','astral','realm','axiom','unity'],names=['World Circuit','Astral Circuit','Realm Circuit','Personal Law Circuit','Unified Law Circuit'];
 for(let i=16;i<=20;i++){components.push(principles[i-16]);arcaneSpells[arcSpell(i)]={law:arcane,name:names[i-16],components:[...components],seconds:5};}
 const gate=(from,to,knowledge)=>({...route(from,to,600),travel:{...route(from,to,600).travel,...(knowledge?{knowledge}:{})}});
 targets['arcane-discover-prism']={location:academy,progress:0,context:context('Locate the Prism Court through a proven Domain.',5,'a',[],[homeFact]),arcaneUse:{spell:arcSpell(15),application:'illuminate',manifestation:'domain'}};
 targets['road-arcane-prism']=gate(academy,arcHome,homeFact);
 targets['road-arcane-prism-return']=gate(arcHome,academy);
 targets['arcane-map-mirror']={location:arcHome,progress:0,context:context('Map the separate Mirror Court from its local threshold.',30,'a',[homeFact],[remoteFact])};
 targets['road-arcane-mirror']=gate(arcHome,arcRemote,remoteFact);
 targets['road-arcane-mirror-return']=gate(arcRemote,arcHome);
 const add=(key,kind,extra={},seconds=30)=>{targets['arcane-apex-'+key]={location:arcHome,progress:0,arcane:{law:arcane,kind,seconds,dc:8,...extra}};};
 add('circulate','circulate',{effort:30},60);add('stabilize','stabilize',{effort:6},60);
 add('domain','raise-domain',{subject:arcSpell(15)},3);
 add('world','raise-world',{subject:arcSpell(16)},3);
 add('trace','trace-astral',{subject:remoteFact},3);
 add('bond','bind-realm',{subject:arcSpell(18)},3);
 add('personal','forge-personal-law',{subject:arcSpell(19),application:'heat'},3);
 add('unify','unify-law',{subject:arcSpell(20)},3);
 for(let i=16;i<=20;i++){
  const spell=arcSpell(i),subject=principles[i-16];
  add('study-'+i,'study-principle',{subject,effort:6});
  for(const family of ['channel','node','junction','affinity','formation'])add(family+'-'+i,'open-structure',{subject:family+'-'+i});
  for(const kind of ['weave','practice','prove','refine'])add(kind+'-'+i,kind+'-spell',{subject:spell,...(kind==='practice'?{effort:6}:{})});
  add('integrate-'+i,'integrate-circuit',{subject:spell});add('circle-'+i,'advance-circle',{subject:i},3);
 }
 targets['arcane-apex-world-proof']={location:arcHome,progress:0,context:context('Demonstrate a paid local World manifestation.'),arcaneUse:{spell:arcSpell(16),application:'heat',manifestation:'world'}};
 targets['arcane-apex-astral-proof']={location:arcRemote,progress:0,context:context('Resolve the known Mirror Court response remotely.',5,'a',[remoteFact],[traceFact]),arcaneUse:{spell:arcSpell(17),application:'illuminate',manifestation:'astral'}};
 targets['arcane-apex-personal-proof']={location:arcHome,progress:0,context:context('Prove the earned heat-scoped Personal Law.'),arcaneUse:{spell:arcSpell(19),application:'heat',manifestation:'personal'}};
 targets['arcane-apex-unified-use']={location:arcHome,progress:0,context:context('Apply unified Personal Law to the local thermal apparatus.',5,'a',[homeFact],[lawFact]),arcaneUse:{spell:arcSpell(20),application:'heat',manifestation:'personal'}};
 targets['arcane-apex-world-counter']={location:arcHome,progress:0,context:context('Prepare local defence through the active World manifestation.'),arcaneUse:{spell:arcSpell(16),application:'heat',manifestation:'world'},combat:{kind:'guard',mode:'counter',against:'magical',scaling:'native'}};
 targets['arcane-apex-personal-counter']={location:arcHome,progress:0,context:context('Prepare local defence through the scoped Personal Law.'),arcaneUse:{spell:arcSpell(20),application:'heat',manifestation:'personal'},combat:{kind:'guard',mode:'counter',against:'magical',scaling:'native'}};
 const batches=[{entities,facts,arcaneSpells}],entries=Object.entries(targets);
 for(let i=0;i<entries.length;i+=50)batches.push({targets:Object.fromEntries(entries.slice(i,i+50))});
 return batches;
}
export function runicApexWorkshop(h){
 const {entity,link,route}=h,entities={},facts={},targets={},runicPatterns={},runicSites={};
 const remoteFact='fact-'+relayRealm,proofFact='fact-runic-relay-observation';
 entities[relayRealm]=entity('realm','Inscription relay court','A separate empty research realm for cross-realm energy-backed observations.',[link('entity',annex)]);
 facts[remoteFact]={entityId:relayRealm,text:'The separate relay court has been mapped from the workshop annex.',kind:'fact',discovery:'resolved'};
 facts[proofFact]={entityId:relayRealm,text:'The remote inscription response was resolved through a working paid realm relay.',kind:'fact',discovery:'resolved'};
 const add=(key,kind,subject,extra={},loc=capital,seconds=120)=>{targets['runic-apex-'+key]={location:loc,progress:0,runic:{law:runic,kind,subject,seconds,dc:8,...extra}};};
 const use=(key,site,application='warm',extra={},loc=capital,actor='a',knowledge=[],learned=[])=>{targets['runic-apex-'+key]={location:loc,progress:0,context:context('Demonstrate the inscription through '+application+'.',2,actor,knowledge,learned),runicUse:{site,application,...extra}};};
 const create=(key,pattern,location=capital)=>{const id='continental-runic-apex-'+key;entities[id]=entity('object','Runic '+key+' station','An empty site for actual artifact construction and subsequent charged use.',[link('entity',location)]);runicSites[id]={location,pattern};add('build-'+key,'inscribe',id,{},location);add('charge-'+key,'charge-core',id,{amount:50},location);add('repair-'+key,'repair-artifact',id,{},location);use('prove-'+key,id,'warm',{},location);return id;};
 const base='continental-warm-pattern-4',receiver='continental-runic-site-expanded',donor='continental-inscription-bench-4';
 const source=create('source',base),anchor=create('anchor',base,annex),remote=create('remote',base,relayRealm);
 add('link-source','link-core',donor,{other:source});
 add('route','route-charge',receiver,{other:source,amount:10});
 use('array',receiver,'warm',{array:true});
 add('commission','commission-construct',receiver,{other:operator});
 use('operate',receiver,'warm',{construct:true},capital,operator);
 targets['runic-map-relay']={location:annex,progress:0,context:context('Map the separate relay court.',30,'a',[],[remoteFact])};
 targets['road-runic-relay']={...route(annex,relayRealm,600),travel:{...route(annex,relayRealm,600).travel,knowledge:remoteFact}};
 targets['road-runic-relay-return']=route(relayRealm,annex,600);
 targets['mana-rest-'+annex]=rest(annex);targets['mana-rest-'+relayRealm]=rest(relayRealm);
 add('link-realm','link-realm',anchor,{other:remote,fact:remoteFact},annex);
 use('relay',remote,'warm',{relay:anchor},annex,'a',[remoteFact],[proofFact]);
 add('authority','raise-authority',receiver,{application:'warm'},capital,3);
 use('authority-use',receiver,'warm',{authority:true});
 const finalPattern='continental-runic-unified-pattern';
 runicPatterns[finalPattern]={law:runic,name:'Four-root unified thermal and light formation',glyphs:['thermal-warm','thermal-cool','light-illuminate','light-dim'],material:plate,core};
 const final=create('unified',finalPattern);
 add('study-dim','study-glyph','light-dim');add('draft-unified','draft-pattern',finalPattern);add('practice-unified','practice-pattern',finalPattern);
 add('link-unified','link-core',final,{other:receiver});
 add('authority-unified','raise-authority',final,{application:'warm'},capital,3);
 use('unified',final,'warm',{authority:true,array:true});
 for(let i=11;i<=16;i++)add('order-'+i,'advance-order',i);
 return {entities,facts,targets,runicPatterns,runicSites};
}
