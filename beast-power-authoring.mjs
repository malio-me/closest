import {heritageDefinition} from './beast-heritage.mjs';
import {biologicalForm,speciesBiologicalForms,innateBeastAbility} from './biological-evolution.mjs';
// Author innate and evolved powers through the same actor-owned context and
// combat actions. Every morph still requires its own native evidence.
export function installBeastPowers(b,{actor,species,scope,place,opponents,attack,potential,heritage,innatePriority=96}){
 const beast=b.actors[actor],base=innateBeastAbility(species,b);
 let abilityIndex=0;
 function ability(key,p,priority){
  const index=++abilityIndex;
  for(const opponent of opponents){
   const full=scope+'-ability-'+key+'-'+opponent,targetId=full.length<=80?full:scope+'-ability-slot-'+index+'-'+opponent,t=attack(actor,opponent,p.damage,[]);
   if(targetId.length>80||Object.hasOwn(b.targets,targetId))throw Error('invalid authored beast ability target');
   t.context.cost=p.cost;t.combat={...t.combat,damageKind:p.channel,requires:[p.part],naturalForm:key,...(p.injury?{injury:structuredClone(p.injury)}:{})};b.targets[targetId]=t;
   beast.agency.goals.push({id:('ability-'+key+'-'+opponent).length<=80?'ability-'+key+'-'+opponent:'ability-slot-'+index+'-'+opponent,intent:'attempt',targetId,motive:'survival',priority,repeat:true,done:false,cooldown:p.recovery});
  }
 }
 if(base)ability(base.key,base,innatePriority);
 const forms=speciesBiologicalForms(species,b);
 if(forms.length&&potential!==undefined)beast.wildlife.potential=potential;
 if(heritage!==undefined){const h=heritageDefinition(heritage,b);if(!h||h.species!==species)throw Error('invalid authored beast heritage');beast.wildlife.heritage=heritage;if(h.aptitude)beast.wildlife.potential=h.aptitude;ability('heritage-'+heritage,h.ability,99);}
 for(const [branch,form] of forms.entries()){
  const f=biologicalForm(form,b),tag={actor,form};
  for(const [i,capability] of f.proofs.entries()){
   const targetId=scope+'-biology-'+capability;
   b.targets[targetId]={location:place,progress:0,biologicalTrial:tag,nativeChallenge:{kind:'demonstrate',law:'guided-practice-v1',discipline:'biology-'+form,capability,minimumCP:0,cost:3,seconds:120,dc:8,prerequisites:i?[f.proofs[0]]:[]},physical:{onFailure:{damage:5,damageKind:'environment'}}};
   beast.agency.goals.push({id:'biology-'+capability,intent:'demonstrate',targetId,motive:'growth',priority:f.parent?61:branch?58:60,repeat:false,done:false});
  }
  const targetId=scope+'-evolve'+(branch?'-'+form:'');
  b.targets[targetId]={location:place,progress:0,biologicalEvolution:tag,context:{actorId:actor,description:'Undergo a capability-earned biological transformation.',dc:8,cost:f.cost,seconds:f.seconds,uses:1,requiresKnowledge:[],successFacts:[]},physical:{onFailure:{damage:8,damageKind:'environment'}}};
  beast.agency.goals.push({id:'evolve-'+form,intent:'attempt',targetId,motive:'growth',priority:65,repeat:false,done:false});
  ability(form,f.ability,98);
 }
}
