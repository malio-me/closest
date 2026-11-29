import {naturalAccess} from './species.mjs';
import {canCrossRift} from './rift-window.mjs';
// Natural public passage is opt-in at the originating source. Bind the
// route to its real directed endpoints, disclosure, cost and duration.
// A route cannot turn a native-only or private spatial law into free travel.
export function validNaturalPassage(s,t){
 const p=t.travel,r=s?.dimensionalRifts?.[p?.rift];if(!r)return false;
 const x=s.dimensionalAnchors[r.from],y=s.dimensionalAnchors[r.to];if(!x||!y)return false;
 // Identify the source by its exact directed rift identity, even if both
 // endpoints independently have natural emergence policies.
 const out=x.emergence?.walkable&&p.rift==='natural-'+x.emergence.key+'-out',back=y.emergence?.walkable&&p.rift==='natural-'+y.emergence.key+'-back';
 if(!out&&!back)return false;
 const e=(out?x:y).emergence,destination=e.destination??('natural-'+e.key+'-anchor');
 return (out?r.to:r.from)===destination&&t.location===x.location&&p.to===y.location&&p.knowledge===r.fact&&p.cost===r.mana&&p.seconds===6&&JSON.stringify(p.requires)===JSON.stringify(r.requires)&&!p.natural&&!t.dimensionalGateAccess;
}
export function prepareTravel(a,t,s){
 const r=t.travel;if(!r)return {reason:'unsupported'};
 if(r.knowledge&&!a.knowledge.includes(r.knowledge))return {reason:'route-unknown'};
 if(r.rift!==undefined&&(!validNaturalPassage(s,t)||!canCrossRift(s.dimensionalRifts[r.rift],s.time,r.seconds)))return {reason:'rift-closed'};
 if(r.natural?.length&&!naturalAccess(a.living,r.natural,s))return {reason:'racial-capability'};
 if(a.living?.health.hp===0||r.requires?.length&&(!a.living||a.living.health.injuries.some(i=>i.blocks?.some(k=>r.requires.includes(k)))))return {reason:'physical-capability'};
 return {to:r.to,action:{cost:r.cost,seconds:r.seconds,dc:0}};
}
