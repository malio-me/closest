import {publishedPrestige} from './institutional-recognition.mjs';
import {academyRegister} from './academy-admission.mjs';
import {registerDefinitions,YEAR} from './starting-world-data.mjs';
// Published snapshots are knowledge-gated. Aging does not rewrite the historical
// publication, but current eligibility is evaluated using the shared lifecycle.
export function publishedRegisters(s,a){
 const actor=s.actors[a];if(!actor)return {};
 const registers=registerDefinitions.filter(r=>actor.knowledge.includes(r.fact)&&s.world?.facts[r.fact]?.entityId==='continental-registers').map(r=>({
  id:r.id,title:r.title,basis:r.basis,entries:r.id==='academies'&&Object.values(s.organisations??{}).some(o=>o.academy)?academyRegister(s):r.entries.map((e,i)=>{
   const entry={...e,rank:i+1};
   if(r.id==='youth'){const l=s.lifecycles?.[e.id];if(l){const age=Math.floor((l.ageSeconds+(l.death?.time??s.time)-l.registeredAt)/YEAR);entry.age=age;entry.eligible=age<21&&!l.death;}}
   return entry;
  })
 }));
 const prestige=publishedPrestige(s,a);
 return {...(registers.length?{publishedRegisters:registers}:{}),...(prestige.length?{institutionalPrestige:prestige}:{})};
}
