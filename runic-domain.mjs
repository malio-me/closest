// Supreme Order domain specialisation; uses earned constitutional architecture, not a second rank.
import {evolvedGift} from './runic-evolution.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const only=(o,ks)=>o!==null&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>ks.includes(k));
const specs={
 citadel:{mode:'ward',roots:['brace','reinforce','anchor'],gift:'authority',name:'Citadel of the First Architect'},
 loom:{mode:'engineering',roots:['align','measure','shape'],gift:'precision',name:'Heavenly Inscription Loom'},
 resonance:{mode:null,roots:['ground','regulate-energy'],gift:'network',name:'Resonant Meridian of Runes'}
};
export function withSupremeDomains(l){if(l.maxOrder!==16||l.formationWarfare!==true||own(l,'supremeDomains'))throw Error('invalid supreme domain builder');return {...structuredClone(l),supremeDomains:true};}
export {domainKinds} from './runic-kinds.mjs';
export function domainCompatible(z,mode,kind){const d=own(specs,kind)?specs[kind]:null;return !!d&&(!d.mode||d.mode===mode)&&z.p.glyphs.some(k=>z.l.glyphs[k].kind==='root'&&d.roots.includes(z.l.glyphs[k].application));}
export function validDomain(s,z,f){if(!own(f,'domain'))return true;const d=f.domain,m=s.runic?.[z.v.creator];return z.l.supremeDomains===true&&only(d,['kind','until'])&&domainCompatible(z,f.mode,d.kind)&&m?.law===z.p.law&&m.order===16&&z.v.apex?.authorityUsed===true&&Number.isSafeInteger(d.until)&&d.until>0&&d.until<=f.until&&d.until<=z.v.apex.authority?.until&&d.until-s.time<=90;}
export function domainEffect(s,z,seconds=0){const f=z.v.formation,d=f?.domain;if(!d||!validDomain(s,z,f)||d.until<=s.time||seconds>d.until-s.time||f.suppressedUntil>s.time)return null;
 const enhanced=evolvedGift(s,z.v.creator,z.l,specs[d.kind].gift);
 if(d.kind==='citadel')return {kind:d.kind,name:specs[d.kind].name,absorb:enhanced?5:3,resistance:enhanced?3:1,extra:2,discount:0,modifier:0};
 if(d.kind==='loom')return {kind:d.kind,name:specs[d.kind].name,absorb:0,resistance:0,extra:2,discount:0,modifier:enhanced?4:2};
 return {kind:d.kind,name:specs[d.kind].name,absorb:0,resistance:0,extra:0,discount:enhanced?2:1,modifier:0};
}
export function domainCosts(cs,d){return cs.map((c,i)=>({...c,charge:Math.max(1,c.charge-d.discount)+(i===0?d.extra:0)}));}
export function domainDuration(s,z,kind){return evolvedGift(s,z.v.creator,z.l,specs[kind].gift)?90:60;}
