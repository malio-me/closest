const regions=['valedorn','asteria','dravaryn','lythria','elaris'];
const runic='foundation-runic',spatial='foundation-dimensional',genesis='foundation-transmutation';
const context=(description,seconds,requiresKnowledge=[],cost=0)=>({actorId:'a',description,dc:8,cost,seconds,uses:1,requiresKnowledge,successFacts:[]});
export function expandedFieldBatches(s){
 const batches=[];
 for(const region of regions){
  const prefix='wild-'+region,base=s.targets[prefix+'-strike-a'],location=base.location,knowledge=base.context.requiresKnowledge;
  const anchor=prefix+'-spatial-landmark',af='fact-'+anchor,site=prefix+'-runic-emplacement',pattern='continental-field-ignition';
  const b={entities:{},facts:{},dimensionalAnchors:{},runicSites:{},targets:{}};
  b.entities[anchor]={kind:'object',name:'Surveyed field landmark',summary:'An established geographic feature suitable for spatial attunement.',links:[{kind:'entity',id:location}]};
  b.facts[af]={entityId:anchor,text:'This geographic landmark can support a native spatial attunement after the required lattice development.',kind:'fact',discovery:'resolved'};
  b.dimensionalAnchors[anchor]={law:spatial,location,fact:af};
  b.entities[site]={kind:'object',name:'Field inscription emplacement',summary:'An empty prepared stone emplacement. Its inscription must be supplied, crafted and proven.',links:[{kind:'entity',id:location}]};
  b.runicSites[site]={location,pattern};
  if(region==='valedorn')b.runicPatterns={[pattern]:{law:runic,name:'Field ignition inscription',glyphs:['thermal-ignite'],material:'continental-inscription-plate'}};
  const add=(key,system,kind,extra={})=>b.targets[prefix+'-'+key]={location,progress:0,[system]:{law:({runic,dimensional:spatial,transmutation:genesis})[system],kind,seconds:30,dc:8,...extra}};
  const strike=(key,description,channel,application,seconds,tempo,requires=knowledge,investment=1)=>b.targets[prefix+'-'+key]={location,progress:0,context:context(description,seconds,requires),...application,combat:{kind:'strike',opponent:base.combat.opponent,damage:1,damageKind:channel,fatal:base.combat.fatal,repeatable:true,scaling:'native',tempo,...(investment>1?{investment}:{})}};
  const counter=(key,description,channel,application,seconds,requires=knowledge)=>b.targets[prefix+'-'+key]={location,progress:0,context:context(description,seconds,requires),...application,combat:{kind:'guard',mode:'counter',against:channel,repeatable:true,scaling:'native'}};
  add('field-rune-study','runic','study-glyph',{subject:'thermal-ignite'});
  add('field-rune-draft','runic','draft-pattern',{subject:pattern});
  add('field-rune-practice','runic','practice-pattern',{subject:pattern});
  add('field-rune-inscribe','runic','inscribe',{subject:site});
  b.targets[prefix+'-field-rune-prove']={location,progress:0,context:context('Demonstrate the functioning inscription before combat.',2),runicUse:{site,application:'ignite'}};
  add('field-rune-calibrate','runic','calibrate-artifact',{subject:site});
  add('field-rune-repair','runic','repair-artifact',{subject:site});
  const rune={runicUse:{site,application:'ignite'}};
  strike('native-rune','Discharge the proven field ignition inscription.','magical',rune,2,'quick');
  strike('native-rune-amplified','Increase discharge from a calibrated field inscription.','magical',rune,2,'quick',knowledge,2);
  counter('native-rune-counter','Prepare a paid runic counter.','magical',rune,2);
  const coreSite=prefix+'-charged-emplacement',corePattern='continental-field-core-ignition';
  b.entities[coreSite]={kind:'object',name:'Core-fed field emplacement',summary:'A fixed empty substrate mount for a crafted and charged core inscription.',links:[{kind:'entity',id:location}]};
  b.runicSites[coreSite]={location,pattern:corePattern};
  if(region==='valedorn')b.runicPatterns[corePattern]={law:runic,name:'Core-fed ignition inscription',glyphs:['thermal-ignite','light-illuminate','precision-1','reinforcement-1'],material:'continental-inscription-plate',core:'continental-inscription-core'};
  for(const [key,kind,subject,extra] of [['draft','draft-pattern',corePattern,{}],['practice','practice-pattern',corePattern,{}],['inscribe','inscribe',coreSite,{}],['charge','charge-core',coreSite,{amount:20}],['calibrate','calibrate-artifact',coreSite,{}],['repair','repair-artifact',coreSite,{}]])add('field-core-'+key,'runic',kind,{subject,...extra});
  b.targets[prefix+'-field-core-prove']={location,progress:0,context:context('Prove an actual charged ignition circuit.',2),runicUse:{site:coreSite,application:'ignite'}};
  const coreRune={runicUse:{site:coreSite,application:'ignite'}};
  strike('native-core-rune','Discharge the proven core-fed field inscription.','magical',coreRune,2,'quick');
  strike('native-core-rune-amplified','Commit twice the calibrated core discharge and wear.','magical',coreRune,2,'quick',knowledge,2);
  counter('native-core-rune-counter','Prepare a charged inscription counter.','magical',coreRune,2);
  b.targets[prefix+'-field-survey']={location,progress:0,context:{...context('Survey the local spatial landmark.',30,[],1),successFacts:[af]}};
  add('field-attune','dimensional','attune-anchor',{subject:anchor});
  add('field-release','dimensional','release-anchor',{subject:anchor});
  add('field-spatial-recover','dimensional','recover',{effort:2});
  add('field-spatial-stabilize','dimensional','stabilize',{effort:2});
  // The unarmed spatial application is available as a separate proof;
  // the offensive resolver remains gated by the same local anchor and lattice.
  for(const [mode,seconds] of [['weave',3],['fold',4]]){
   const spatialUse={dimensionalUse:{law:spatial,application:mode,anchor}};
   b.targets[prefix+'-field-'+mode]={location,progress:0,context:context('Demonstrate spatial '+mode+'.',seconds,[af],1),...spatialUse};
   strike('native-'+mode,'Apply a local spatial '+mode+' against the creature.','magical',spatialUse,5,'committed',[...knowledge,af]);
   if(mode==='fold')strike('native-fold-amplified','Commit twice the spatial resonance to an already proven fold.','magical',spatialUse,8,'heavy',[...knowledge,af],2);
   counter('native-'+mode+'-counter','Prepare a paid spatial '+mode+' counter.','magical',spatialUse,4,[...knowledge,af]);
  }
  for(const [kind,extra] of [['nourish',{amount:4}],['generate-charge',{amount:2}],['regulate',{amount:2}]])add('field-genesis-'+kind,'transmutation',kind,extra);
  for(const form of ['resilience','endurance'])add('field-genesis-'+form,'transmutation','activate-metamorphosis',{subject:form});
  const metamorph={transmutationUse:{law:genesis,application:'metamorphic'}};
  strike('native-genesis','Apply an earned, active physical metamorphosis.','kinetic',metamorph,5,'committed');
  strike('native-genesis-amplified','Invest further Genesis charge and metabolic reserve.','kinetic',metamorph,8,'heavy',knowledge,2);
  counter('native-genesis-counter','Prepare a self-directed metamorphic counter.','kinetic',metamorph,5);
  batches.push(b);
 }
 return batches;
}
export function sacredFieldDefinitions(s){
 const batches=[];
 for(const [region,slug] of [['valedorn','hearth'],['asteria','stars'],['lythria','tides']]){
  const prefix='wild-'+region,base=s.targets[prefix+'-strike-a'],location=base.location,site=prefix+'-sacred-site',fact='fact-'+site,patron='deity-'+slug;
  batches.push({region,slug,site,fact,patron,location,definitions:{entities:{[site]:{kind:'sacred-site',name:'Wayside communion shrine',summary:'A local sanctuary for voluntary petition; no response or blessing is guaranteed.',links:[{kind:'entity',id:location}]}},facts:{[fact]:{entityId:site,text:'A wayside shrine for petitioning '+s.actors[patron].living.name+'.',kind:'fact',discovery:'narrative'}}}});
 }
 return batches;
}
export function sacredFieldActions(s,d){
 const {region,site,fact,patron,location}=d,prefix='wild-'+region,base=s.targets[prefix+'-strike-a'],law='foundation-mysticism',targets={};
 for(const [kind,fields] of [['prepare-rite',{amount:1}],['petition',{purpose:'benediction'}],['benediction',{}]])targets[prefix+'-sacred-'+kind]={location,progress:0,mysticism:{law,kind,site,seconds:30,dc:8,...fields}};
 const use={mysticismUse:{law,site}},knowledge=[...base.context.requiresKnowledge,fact];
 targets[prefix+'-native-sacred']={location,progress:0,context:context('Discharge a real, unspent benediction.',5,knowledge),...use,combat:{kind:'strike',opponent:base.combat.opponent,damage:1,damageKind:'spiritual',fatal:base.combat.fatal,repeatable:true,scaling:'native',tempo:'committed'}};
 targets[prefix+'-native-sacred-counter']={location,progress:0,context:context('Invoke a real, unspent benediction to counter spiritual harm.',5,knowledge),...use,combat:{kind:'guard',mode:'counter',against:'spiritual',repeatable:true,scaling:'native'}};
 return {mysticismSites:{[site]:{law,patron,location,fact}},targets};
}
export function divineDefences(s){
 const targets={};
 for(const [id,d] of Object.entries(s.divineDomains??{})){
  // Only registered native claimants who have a real domain demonstration
  // receive the anchor application. A custodian is not made an enemy.
  const proof=Object.values(s.targets).find(t=>t.godhoodUse?.domain===id&&t.godhoodUse.mode==='domain');
  if(!proof)continue;
  const a=proof.context.actorId;
  for(const against of ['magical','spiritual','kinetic'])targets[id+'-native-counter-'+against]={location:d.location,progress:0,context:{...context('Defend through an established divine existence anchor.',5,[d.fact]),actorId:a},godhoodUse:{law:d.law,domain:id,mode:'anchor'},combat:{kind:'guard',mode:'counter',against,scaling:'native',repeatable:true}};
 }
 return {targets};
}
