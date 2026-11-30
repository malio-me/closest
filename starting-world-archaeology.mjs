// Archaeological evidence is earned and does not grant native power.
export const ruinExpeditions=[
 ['valedorn','Lower Sluice Chamber','Liora Trent','crownfall-seal','Bronze sluice seal','A dated maintenance inscription names the First Empire hydraulic office.','The inscription establishes a civic maintenance office, not royal descent.','unstable masonry',16,10],
 ['asteria','Broken Meridian Gallery','Corvin Saye','astral-ring-fragment','Astral orientation ring fragment','Engraved orientation marks describe observation intervals.','The marks establish an Astral observation instrument, not a functioning dimensional gate.','falling ring fragment',20,12],
 ['dravaryn','Buried Assembly Hall','Hedra Korr','iron-kings-stamp','Iron Kings workshop stamp','A maker stamp identifies an assembly inspection division.','The evidence establishes specialised industrial inspection; no operative construct is proven.','collapsed iron support',24,14],
 ['lythria','Sealed Quay Store','Nessa Voss','quay-ledger-tablet','First Empire quay ledger tablet','An impressed cargo register records dues on inbound ships.','The tablet establishes historical cargo duty, not a modern right to levy taxation.','tidal surge',18,11],
 ['elaris','Root-Enclosed Antechamber','Aren Briar','rootbound-carving','Rootbound carved tablet','An undeciphered botanical motif lies beside a sealed recess.','The motif documents botanical symbolism; the original builders remain unidentified.','dislodged root-bound stone',22,13]
];
export function archaeologyBatches(h){
 const {batch,entity,link,fact,person,career,route}=h;
 return ruinExpeditions.map(([region,chamberName,scholarName,relic,relicName,evidence,interpretation,hazard,damage,dc])=>{
  const b=batch(),ruin=region+'-ruin',capital=region+'-capital',academy=region+'-academy',chamber=ruin+'-chamber',scholar='archaeologist-'+region,cache=ruin+'-cache',access='fact-'+chamber+'-access',notes='fact-'+chamber+'-evidence',analysis='fact-'+chamber+'-interpretation';
  b.items={[relic]:{name:relicName,kind:'relic'}};
  b.entities[chamber]=entity('ruin-chamber',chamberName,'A concealed chamber whose access must be established by survey.',[link('entity',ruin)]);
  b.entities[cache]=entity('relic-cache',chamberName+' recovery deposit','A finite archaeological recovery deposit.',[link('entity',chamber)]);
  b.stocks[cache]={[relic]:1};
  const resolved=(id,description)=>({...fact(id,description),discovery:'resolved'});
  b.facts[access]=resolved(chamber,'A survey identifies a viable entrance to '+chamberName+'.');
  b.facts[notes]=resolved(chamber,evidence);
  b.facts[analysis]=resolved(chamber,interpretation);
  const entrance=route(ruin,chamber,900);entrance.travel={...entrance.travel,concealed:true,knowledge:access};
  b.targets[ruin+'-enter']=entrance;b.targets[ruin+'-exit']=route(chamber,ruin,900);
  // Optional anatomically accessible alternatives to the regular surveyed route.
  if(region!=='elaris'){
   const natural={valedorn:'compact-frame',asteria:'low-light-vision',dravaryn:'climb-rock',lythria:'swim-current'}[region];
   const shortcut=route(ruin,chamber,300);shortcut.travel={...shortcut.travel,concealed:true,knowledge:access,natural:[natural]};
   b.targets[ruin+'-natural-passage']=shortcut;
  }
  const attempt=(actorId,location,description,seconds,dc,cost,requiresKnowledge,successFacts)=>({location,progress:0,context:{actorId,description,seconds,dc,cost,uses:1,requiresKnowledge,successFacts}});
  for(const actor of ['a',scholar]){
   const key=ruin+'-'+actor;
   b.targets[key+'-survey']=attempt(actor,ruin,'Inspect the unstable access route.',1800,dc,3,[],[access]);
   b.targets[key+'-survey'].physical={requires:['walk'],onFailure:{damage,damageKind:'environment',injury:{site:'arm',description:'An expedition injury caused by '+hazard+'.'}}};
   b.targets[key+'-careful']=attempt(actor,ruin,'Conduct a longer survey from safe footing.',7200,Math.max(1,dc-4),2,[],[access]);
   b.targets[key+'-record']=attempt(actor,chamber,'Document the surviving inscription or carving in situ.',1800,8,2,[access],[notes]);
   b.targets[key+'-interpret']=attempt(actor,capital,'Compare recovered field notes against existing scholarly records.',3600,10,2,[notes],[analysis]);
  }
  b.targets[ruin+'-recover']={location:chamber,progress:0,goods:{kind:'gather',cost:1,seconds:600,dc:0,uses:1,item:relic,quantity:1,vendor:cache,price:0,requiresKnowledge:[notes]}};
  b.targets[ruin+'-deposit']={location:capital,progress:0,goods:{kind:'sell',cost:0,seconds:300,dc:0,uses:1,item:relic,quantity:1,vendor:academy,price:18,requiresKnowledge:[notes]}};
  person(b,{id:scholar,name:scholarName,location:capital,age:35,story:scholarName+' investigates the surviving remains of '+region+' and seeks independently documented historical evidence.',traits:[87,94,77,66,55],job:career('scholarship',['research'],12,14),org:academy,share:['fact-'+ruin]});
  const a=b.actors[scholar].agency;
  const goal=(id,intent,targetId,priority,requiresKnowledge)=>({id,intent,targetId,motive:'growth',priority,repeat:false,done:false,...(requiresKnowledge?{requiresKnowledge}:{})});
  a.goals.push(goal('deposit','sell',ruin+'-deposit',99,notes),goal('interpret','attempt',ruin+'-'+scholar+'-interpret',80,notes),goal('recover','gather',ruin+'-recover',95,notes),goal('record','attempt',ruin+'-'+scholar+'-record',92,access),goal('survey','attempt',ruin+'-'+scholar+'-careful',88));
  return b;
 });
}
