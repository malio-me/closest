// Trusted continental training definitions; the existing native planners own
// every prerequisite, resource payment, awakening and evolution.
const sites={martial:'dravaryn-capital',soul:'valedorn-capital',arcane:'asteria-capital',runic:'asteria-capital',dimensional:'asteria-capital',transmutation:'elaris-capital',covenant:'elaris-capital',mysticism:'valedorn-capital',godhood:'divine-heavens'};
const kinds={martial:'awaken-trait',soul:'awaken-trait',arcane:'awaken-arcane-trait',runic:'awaken-runic-trait',dimensional:'awaken-dimensional-trait',transmutation:'awaken-genesis-trait',covenant:'awaken-covenant-trait',mysticism:'awaken-mysticism-trait',godhood:'awaken-divine-trait'};
const evolution={martial:'evolve-constitution',soul:'evolve-soul-constitution',arcane:'evolve-arcane-trait',dimensional:'evolve-dimensional-trait',transmutation:'evolve-genesis-trait',covenant:'evolve-covenant-trait',mysticism:'evolve-mysticism-trait',godhood:'evolve-divine-trait'};
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
function opportunities(s,a){
 const entries=[];
 for(const c of s.actors[a]?.living?.development?.constitutions??[]){
  const system=c.nativeLaw.replace(/-v1$/,'');if(!own(sites,system))continue;
  const p=s.inheritancePools?.['continental-'+system],index=p?.traits.indexOf(c.id)??-1;if(index<0)continue;
  const law='foundation-'+system,registry=system==='godhood'?s.divineFirmamentLaws:s[system+'Laws'],l=registry?.[law],trait=(l?.identity?.traits??l?.traits)?.[c.id];
  if(!trait)continue;
  const location=sites[system];if(!s.world?.entities[location])continue;
  const base='heritage-'+system+'-'+index,extra=system==='martial'?{cost:0,vitalCost:0}:system==='soul'?{cost:0,su:0}:{};
  const add=(suffix,kind,fields,phase)=>entries.push({id:base+'-'+suffix,system,phase,c,target:{location,progress:0,[system]:{law,kind,seconds:60,dc:8,subject:c.id,...extra,...fields}}});
  add('awaken',kinds[system],{},'awaken');
  // Runic evolution requires a particular proven artifact, not a generic
  // training token. Leave it to actual artifact-specific opportunities.
  if(system==='runic')continue;
  for(const [i,b] of (trait.architecture?.stages??trait.stages??[]).entries()){
   const step=i+1,fields=system==='martial'?{step,vitalCost:b.cost}:system==='soul'?{step,su:b.su}:system==='arcane'?{step}:{stage:step};
   add('evolve-'+step,evolution[system],fields,'evolve');
  }
 }
 return entries;
}
export function inheritanceTrainingTargets(s,actors){
 const targets={};
 for(const a of actors)for(const e of opportunities(s,a))if(!own(s.targets,e.id))targets[e.id]=e.target;
 if(Object.keys(targets).length>100)throw Error('too many inheritance training opportunities');
 return targets;
}
// Only a currently feasible opportunity for this owner is surfaced. Dormant
// identity is not named. The numeric catalogue slot is not a public catalogue.
export function inheritanceTrainingView(s,a,prepare){
 return opportunities(s,a).filter(e=>own(s.targets,e.id)&&s.actors[a].location===e.target.location&&(e.phase==='awaken'?e.c.expression==='dormant':e.c.expression==='expressed')&&!prepare(e.id,'cultivate-'+e.system).reason).map(e=>({targetId:e.id,intent:'cultivate-'+e.system,system:e.system,kind:e.phase,label:e.phase==='awaken'?'Attempt constitution awakening':'Develop '+s.inheritanceCatalog[e.c.id].name}));
}

// Personal, expressed abilities use the native owner's ordinary action law.
// No external target, source stock, artifact, partner or location-bound
// authority is manufactured. Native planners decide whether a gift is ready.
export function personalGiftCandidates(s,a){
 const actor=s.actors[a],out=[];
 if(!actor?.living?.health.hp)return out;
 const add=(key,m,kind,subject,fields)=>out.push({key,target:{location:actor.location,progress:0,[key]:{law:m.law,kind,subject,seconds:8,dc:8,...fields}}});
 for(const c of actor.living.development?.constitutions??[]){
  if(c.expression!=='expressed')continue;
  if(c.nativeLaw==='martial-v1'){
   const m=s.martial?.[a],g=s.martialLaws?.[m?.law]?.traits[c.id]?.gift;
   if(g)add('martial',m,'express-gift',c.id,{vitalCost:g.cost,cost:0});
  }else if(c.nativeLaw==='soul-v1'){
   const m=s.souls?.[a],g=s.soulLaws?.[m?.law]?.traits[c.id]?.gift;
   if(g&&['lotus','devour'].includes(g.kind))add('soul',m,g.kind==='lotus'?'lotus-renewal':'devour-essence',c.id,{su:g.su,cost:0});
  }else if(c.nativeLaw==='transmutation-v1'&&c.id==='heart-of-unending-renewal'){
   const m=s.transmutation?.[a],l=s.transmutationLaws?.[m?.law];
   if(l?.identity?.traits[c.id])for(const amount of [1,2,3,4])add('transmutation',m,'renew-tissue',c.id,{amount});
  }else if(c.nativeLaw==='dimensional-v1'&&c.id==='origin-resonance-vessel'){
   const m=s.dimensional?.[a],l=s.dimensionalLaws?.[m?.law];
   if(l?.identity?.traits[c.id])for(const amount of [1,2,3,4])add('dimensional',m,'harmonize-resonance',c.id,{amount});
  }
 }
 return out;
}
