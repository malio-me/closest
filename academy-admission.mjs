import {soulLimit} from './soul-apex.mjs';
// A published institutional audit is not a census of private student potential.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
export const auditWeights=Object.freeze({faculty:25,training:25,resources:20,opportunities:20,studentSupport:10});
export function auditScore(a){return Object.entries(auditWeights).reduce((n,[k,w])=>n+w*a[k],0);}
export function validateAcademy(s,id,o){
 const x=o.academy;if(x===undefined)return;
 if(s.world.entities[id]?.kind!=='academy'||!only(x,['audit','capacity','tuition','paths'])||!only(x.audit,Object.keys(auditWeights))||!Object.keys(auditWeights).every(k=>int(x.audit[k],0,100))||!int(x.capacity,1,100000)||!int(x.tuition,0,1000000)||!Array.isArray(x.paths)||!x.paths.length||x.paths.length>8)throw Error('invalid academy policy');
 const seen=new Set();
 for(const p of x.paths){
  const key=JSON.stringify([p.kind,p.profession??null,p.subject??null,...(['martial','soul'].includes(p.kind)?[p.law]:[])]);if(!only(p,['kind','subject','minimum','profession','law','additional','proofs','awake'])||seen.has(key))throw Error('invalid academy admission path');seen.add(key);
  if(p.kind==='open'){if(Object.keys(p).length!==1)throw Error('invalid open admission');}
  else if(p.kind==='professional'){const d=s.economy.professions[p.profession];if(!only(p,['kind','subject','minimum','profession'])||!own(s.economy.professions,p.profession)||!d?.skills.includes(p.subject)||!int(p.minimum,10,100))throw Error('invalid academy professional path');}
  else if(p.kind==='arcane'){if(!only(p,['kind','subject','additional'])||!own(s.arcaneSpells,p.subject)||p.additional!==undefined&&(!Array.isArray(p.additional)||!p.additional.length||p.additional.length>4||new Set([p.subject,...p.additional]).size!==p.additional.length+1||!p.additional.every(k=>own(s.arcaneSpells,k)&&s.arcaneSpells[k].law===s.arcaneSpells[p.subject].law)))throw Error('invalid academy arcane path');}
  else if(p.kind==='runic'){const l=s.runicLaws?.[p.law];if(!only(p,['kind','law','subject','additional'])||!own(s.runicLaws,p.law)||!own(l?.glyphs,p.subject)||p.additional!==undefined&&(!Array.isArray(p.additional)||!p.additional.length||p.additional.length>4||new Set([p.subject,...p.additional]).size!==p.additional.length+1||!p.additional.every(k=>own(l.glyphs,k))))throw Error('invalid academy runic path');}
  else if(p.kind==='martial'){const l=s.martialLaws?.[p.law];if(!only(p,['kind','law','proofs','awake'])||!l||!Array.isArray(p.proofs)||!p.proofs.length||new Set(p.proofs).size!==p.proofs.length||!p.proofs.every(k=>own(l.benchmarks,k))||typeof p.awake!=='boolean')throw Error('invalid academy martial path');}
  else if(p.kind==='soul'){const l=s.soulLaws?.[p.law];if(!only(p,['kind','law','minimum'])||!l||!int(p.minimum,1,soulLimit(l)))throw Error('invalid academy soul path');}
  else throw Error('invalid academy admission path');
 }
 if(Object.values(o.members).filter(m=>m.role===o.entryRole).length>x.capacity)throw Error('academy capacity exceeded');
}
function meets(s,a,p){
 if(p.kind==='open')return true;
 if(p.kind==='professional'){const c=s.actors[a].career?.[p.profession];return !!c?.skills.includes(p.subject)&&(c.mastery?.[p.subject]??10)>=p.minimum;}
 if(p.kind==='arcane'){const m=s.arcane?.[a];return !!m&&m.law===s.arcaneSpells[p.subject].law&&m.stability>0&&[p.subject,...(p.additional??[])].every(k=>m.spells[k]?.proven===true);}
 if(p.kind==='martial'){const m=s.martial?.[a];return !!m&&m.law===p.law&&(!p.awake||m.awake)&&p.proofs.every(k=>m.proofs.includes(k));}
 if(p.kind==='soul'){const m=s.souls?.[a];return !!m&&m.law===p.law&&m.proofs.length>=p.minimum&&m.coherence>0&&m.integrity>0&&m.consciousness>0;}
 const m=s.runic?.[a],l=s.runicLaws?.[m?.law];return !!m&&m.law===p.law&&[p.subject,...(p.additional??[])].every(k=>(m.study[k]??0)>=l.glyphs[k].study);
}
export function prepareAcademyAdmission(s,a,id){
 const o=s.organisations[id],x=o.academy;if(!x)return null;
 const enrolled=Object.values(o.members).filter(m=>m.role===o.entryRole).length;
 if(enrolled>=x.capacity)return {reason:'academy-full'};
 if(Object.entries(s.organisations).some(([k,v])=>k!==id&&v.academy&&v.members[a]?.role===v.entryRole))return {reason:'academy-already-enrolled'};
 const path=x.paths.find(p=>meets(s,a,p));if(!path)return {reason:'academy-admission-capability'};
 const b=s.economy.balances;if(!own(b,a)||b[a]<x.tuition||b[id]>Number.MAX_SAFE_INTEGER-x.tuition)return {reason:'funds'};
 return {path:path.kind,tuition:x.tuition};
}
export function academyRegister(s){
 return Object.entries(s.organisations??{}).filter(([,o])=>o.academy).map(([id,o])=>({id,name:s.world.entities[id].name,score:auditScore(o.academy.audit)/100,audit:{...o.academy.audit},capacity:o.academy.capacity,tuition:o.academy.tuition,paths:structuredClone(o.academy.paths)})).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id)).map((v,i)=>({...v,rank:i+1}));
}
