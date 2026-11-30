// Continental field applications reuse actual opponents, knowledge, native
// preparation, combat timing and damage owners; no new combat resolver.
const regions=['valedorn','asteria','dravaryn','lythria','elaris'];
export function nativeFieldBatches(s){
 const targets={};
 for(const region of regions){
  const prefix='wild-'+region,base=s.targets[prefix+'-strike-a'];
  if(!base?.combat?.repeatable||base.context.actorId!=='a')throw Error('missing continental field encounter');
  const location=base.location,knowledge=[...base.context.requiresKnowledge];
  const context=(description,seconds,cost=0)=>({actorId:'a',description,dc:1,cost,seconds,uses:1,requiresKnowledge:knowledge,successFacts:[]});
  function strike(id,description,channel,application,tempo,seconds,investment=1){
   targets[prefix+'-'+id]={location,progress:0,context:context(description,seconds),...application,combat:{kind:'strike',opponent:base.combat.opponent,damage:1,damageKind:channel,fatal:base.combat.fatal,repeatable:true,scaling:'native',tempo,...(investment>1?{investment}:{})}};
  }
  function counter(id,description,against,application,seconds){
   targets[prefix+'-'+id]={location,progress:0,context:context(description,seconds),...application,combat:{kind:'guard',mode:'counter',against,scaling:'native',repeatable:true}};
  }
  const flame={arcaneUse:{spell:'academy-flame-lance',application:'heat'}},focus={arcaneUse:{spell:'academy-focused-lance',application:'heat'}};
  strike('native-flame','Cast a proven Flame Lance at the local creature.','magical',flame,'quick',3);
  strike('native-focus','Release a proven Focused Flame Lance.','magical',focus,'committed',5);
  strike('native-focus-amplified','Invest twice the native energy in a Focused Flame Lance.','magical',focus,'heavy',8,2);
  for(const [key,seconds] of [['extended',4],['shaped',5],['stable',6]]){
   const use={arcaneUse:{spell:'academy-'+key+'-lance',application:'heat'}};
   strike('native-'+key+'-lance','Release a proven '+key+' Flame Lance.','magical',use,'committed',Math.max(5,seconds));
   counter('native-'+key+'-counter','Prepare a paid '+key+' Flame Lance counter.','magical',use,seconds);
  }
  counter('native-arcane-counter','Prepare a paid Arcane counter against magical harm.','magical',flame,3);
  const arcane=(key,kind,subject,seconds=3,extra={})=>{targets[prefix+'-arcane-'+key]={location,progress:0,arcane:{law:'foundation-arcane',kind,seconds,dc:8,...(subject?{subject}:{}),...extra}};};
  arcane('circulate','circulate',null,60,{effort:30});
  arcane('field','attune-field');
  for(const [i,form] of [[8,'sustain'],[13,'release'],[14,'release'],[15,'domain']]){
   const spell='academy-circuit-'+i;
   arcane('prepare-'+i,form==='sustain'?'sustain-spell':'raise-'+form,spell,5);
   const normal={arcaneUse:{spell,application:'heat'}};
   const use={arcaneUse:{spell,application:'heat',...(form==='sustain'?{}:{manifestation:form}),...(i===14?{field:true}:{})}};
   strike('native-arcane-circuit-'+i,'Deliver the proven '+form+' circuit under its actual native constraints.','magical',use,'committed',5);
   counter('native-arcane-circuit-'+i+'-counter','Prepare a paid '+form+' circuit counter.','magical',use,5);
   if(i===15)strike('native-arcane-circuit-15-plain','Deliver the proven integrated circuit without Domain authority.','magical',normal,'committed',5);
  }
  const projection={martialUse:{law:'foundation-martial',technique:'mc-external',application:'projection'}};
  strike('native-martial','Deliver a proven external Martial Art.','kinetic',projection,'committed',5);
  strike('native-martial-amplified','Invest additional Vital Force in an external Martial Art.','kinetic',projection,'heavy',8,2);
  counter('native-martial-counter','Prepare a paid Martial counter against kinetic harm.','kinetic',projection,5);
  for(const stage of ['intent','manifestation','domain','soul','heavenly','sovereignty','worldborne','primordial']){
   const use={martialUse:{law:'foundation-martial',technique:'mc-'+stage,application:stage}};
   strike('native-martial-'+stage,'Deliver the proven '+stage+' Martial Art.','kinetic',use,'committed',5);
   counter('native-martial-'+stage+'-counter','Counter through the proven '+stage+' Martial Art.','kinetic',use,5);
  }
  targets[prefix+'-native-martial-circulate']={location,progress:0,martial:{law:'foundation-martial',kind:'circulate',seconds:60,cost:0,dc:8,vitalCost:0,effort:24}};
  const soul={soulAccess:{law:'foundation-soul',minimum:9,su:6,form:'projection'}};
  const law=s.soulLaws['foundation-soul'];
  targets[prefix+'-native-project-soul']={location,progress:0,soul:{law:'foundation-soul',kind:'project-soul',seconds:3,dc:8,cost:0,su:law.manifestation.costs[0],subject:'anchor-1'}};
  strike('native-soul','Strike through an active, earned Soul Projection.','spiritual',soul,'committed',5);
  counter('native-soul-counter','Prepare a paid Soul counter against spiritual harm.','spiritual',soul,5);
  for(const [i,form,kind] of [[1,'incarnation','incarnate-soul'],[2,'split','split-soul'],[3,'domain','raise-soul-domain']]){
   targets[prefix+'-native-'+kind]={location,progress:0,soul:{law:'foundation-soul',kind,seconds:3,dc:8,cost:0,su:law.manifestation.costs[i],...(i<3?{subject:'anchor-'+(i+1)}:{})}};
   const use={soulAccess:{law:'foundation-soul',minimum:9+i,su:6,form}};
   strike('native-soul-'+form,'Deliver a spiritual strike through an active '+form+'.','spiritual',use,'committed',5);
   counter('native-soul-'+form+'-counter','Prepare a paid spiritual counter through an active '+form+'.','spiritual',use,5);
  }
  const primordial={soulAccess:{law:'foundation-soul',minimum:18,su:6,form:'primordial'}};
  strike('native-soul-primordial','Deliver a paid Primordial Soul application through fully integrated anatomy.','spiritual',primordial,'committed',5);
  counter('native-soul-primordial-counter','Prepare Primordial Soul defence.','spiritual',primordial,5);
  strike('native-soul-amplified','Invest further Soul Units into an earned projection.','spiritual',soul,'heavy',8,2);
  targets[prefix+'-native-soul-meditate']={location,progress:0,soul:{law:'foundation-soul',kind:'meditate',seconds:120,dc:8,cost:0,su:0,effort:10}};
  targets[prefix+'-native-recover']={location,progress:0,context:context('Recover from combat exertion or stagger.',10),combat:{kind:'recover',repeatable:true}};
 }
 const entries=Object.entries(targets),batches=[];
 for(let i=0;i<entries.length;i+=50)batches.push({targets:Object.fromEntries(entries.slice(i,i+50))});
 return batches;
}
