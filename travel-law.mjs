import {naturalAccess} from './species.mjs';
import {prepareSacredTraversal} from './mysticism-middle.mjs';
import {canCrossRift} from './rift-window.mjs';
import {regionAt,terrainCondition,annihilatedLocation} from './world-scope.mjs';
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
// Ordinary route access can depend on a real completed local task, such
// as clearing an obstruction. This is not a key, permission or native gate.
export function validRouteCompletion(s,t){
 const r=t.travel,source=s?.targets?.[r?.requiresCompletion],c=source?.context;
 return typeof r?.requiresCompletion==='string'&&!!c&&[t.location,r.to].includes(source.location)&&!r.rift&&!r.natural&&!t.dimensionalGateAccess&&!t.secret&&!source.secret&&!c.sharedSurvey&&!c.sharedJustice&&!c.research&&!c.publicNotice&&Object.keys(source).every(k=>['location','progress','context','physical','opportunity','affiliation'].includes(k));
}
export function prepareTravel(a,t,s){
 const r=t.travel;if(!r)return {reason:'unsupported'};
 if(r.knowledge&&!a.knowledge.includes(r.knowledge))return {reason:'route-unknown'};
 if(r.requiresCompletion!==undefined&&(!validRouteCompletion(s,t)||s.targets[r.requiresCompletion].progress<1))return {reason:'route-obstructed'};
 if(s&&(annihilatedLocation(s,r.to)||annihilatedLocation(s,t.location)&&!r.rift&&!t.dimensionalGateAccess&&!r.natural?.includes('flight')))return {reason:'world-annihilated'};
 if(r.rift!==undefined&&(!validNaturalPassage(s,t)||!canCrossRift(s.dimensionalRifts[r.rift],s.time,r.seconds)))return {reason:'rift-closed'};
 if(s&&!r.rift&&!t.dimensionalGateAccess&&!r.natural?.includes('flight')&&[t.location,r.to].some(loc=>terrainCondition(s,regionAt(s,loc))===0))return {reason:'terrain-collapsed'};
 if(r.natural?.length&&!naturalAccess(a.living,r.natural,s))return {reason:'racial-capability'};
 if(a.living?.health.hp===0||r.requires?.length&&(!a.living||a.living.health.injuries.some(i=>i.blocks?.some(k=>r.requires.includes(k)))))return {reason:'physical-capability'};
 return {to:r.to,action:{cost:r.cost,seconds:r.seconds,dc:0}};
}


// Ordinary movement remains authoritative. Only the particular temporary
// granted function may substitute for the missing anatomical function.
export function prepareManifestedTravel(a,t,s){
 const ordinary=prepareTravel(a,t,s);
 if(!['racial-capability','route-obstructed'].includes(ordinary.reason)||!s)return ordinary;
 const actorId=Object.keys(s.actors).find(k=>s.actors[k]===a),form=actorId&&prepareSacredTraversal(s,actorId,t);
 if(!form)return ordinary;
 const {requiresCompletion,...unblocked}=t.travel;
 if(form.capability==='bridge'&&!validRouteCompletion(s,t))return ordinary;
 const route=prepareTravel(a,{...t,travel:form.capability==='bridge'?unblocked:{...t.travel,natural:t.travel.natural.filter(k=>k!==form.capability)}},s);
 return route.reason?route:{...route,sacredTraversal:form};
}
// Known alternative physical passages use the ordinary movement planner.
// Do not disclose secret routes, unfamiliar maps or another actor's body.
export function localNaturalRoutes(s,actorId,ready=()=>true){
 const a=s.actors[actorId];if(!a?.living?.health.hp)return [];
 return Object.entries(s.targets).flatMap(([targetId,t])=>{
  const p=t.travel;if(!p?.natural?.length||t.location!==a.location||t.secret||t.opportunity||!p.knowledge||!a.knowledge.includes(p.knowledge))return [];
  const plan=prepareManifestedTravel(a,t,s),reason=plan.reason??(a.mana<p.cost?'mana':null);
  const available=!reason&&ready({actorId,targetId,intent:'move'});
  return [{targetId,to:p.to,seconds:p.seconds,cost:p.cost,natural:[...p.natural],...(plan.sacredTraversal?{sacredTraversal:plan.sacredTraversal}:{}),available,...(!available?{reason:reason??'unavailable'}:{})}];
 });
}
