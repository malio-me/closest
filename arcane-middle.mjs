import {arcaneLayerSuppressed} from './arcane-world-layer.mjs';
import {bornSupreme} from './inheritance.mjs';
import {supremeArcaneLimits,supremeSpellComplexity} from './arcane-identity.mjs';
// Intermediate Arcane candidates: one mana balance, local timed fields, earned spell capabilities.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const only=(o,ks)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
export const middleKinds=['attune-field','sustain-spell','refine-spell','guide-projection','coordinate-projection','temper-projection','develop-projection','sever-projection','restore-projection-outlet','divide-projection','dismiss-sustained'];
export const middleConfig=()=>({fieldCost:8,fieldDuration:60,sustainCost:4,sustainDuration:30,refineCost:10,efficiency:2,fieldBonus:3});
export function validateMiddleLaw(l){if(l.middle===undefined)return;const d=l.middle;if(!only(d,['fieldCost','fieldDuration','sustainCost','sustainDuration','refineCost','efficiency','fieldBonus'])||!['fieldCost','sustainCost','refineCost','efficiency'].every(k=>int(d[k],1,1000000))||!['fieldDuration','sustainDuration'].every(k=>int(d[k],2,1000))||!int(d.fieldBonus,1,100))throw Error('invalid intermediate arcane law');}
export const circleLimit=l=>l.apex?20:l.advanced?15:l.middle?10:5;
const spell=(s,m,k)=>s.arcaneSpells?.[k]?.law===m.law&&m.spells[k]?.proven?s.arcaneSpells[k]:null;
const active=(s,a,v,seconds=0)=>!!v&&v.location===s.actors[a].location&&v.until>s.time&&v.until-s.time>=seconds;
// A second independently paid circuit requires the congenital architecture.
// Keep the existing primary record for compatibility; neither presence
// grants another action, extends its neighbour, or supplies extra mana.
const perfect=(s,a,l)=>s.embodiedAscension===true&&l.identity?.traits['heavens-perfect-circuit']?.gift==='circuit'&&bornSupreme(s,a,'arcane-v1','heavens-perfect-circuit');
const slots=['sustained','parallelSustained'];
const point=p=>only(p,['x','y'])&&int(p.x,-1000000,1000000)&&int(p.y,-1000000,1000000);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const design=x=>only(x,['mode','name','appearance','evolves'])&&['seed','projection'].includes(x.mode)&&(!own(x,'evolves')||x.mode==='projection'&&typeof x.evolves==='string')&&typeof x.name==='string'&&x.name.trim().length>0&&x.name.length<=80&&typeof x.appearance==='string'&&x.appearance.trim().length>0&&x.appearance.length<=240;
const authored=(s,a,k)=>k.startsWith('original-spell-')&&s.world?.entities?.[k]?.links?.some(x=>x.kind==='actor'&&x.id===a)&&s.actors[a].knowledge.includes(s.arcaneSpells[k].manual);
// At native shaping capability, a small personal seed may temporarily
// embody an ordinary original formula. This is not a sustained spell
// or evidence for Circle VIII. Mature projections retain their old law.
export const seedFormula=(id,p)=>typeof id==='string'&&id.startsWith('original-spell-')&&!!p&&!p.sustained&&p.components.includes('shape');
const seedDuration=12;
const eligibleProjection=(s,a,l,m,k,x)=>{
 const p=spell(s,m,k);
 if(s.embodiedAscension!==true||!l.refinementLaw||!p||!authored(s,a,k)||!p.components.includes('shape')||!design(x))return false;
 if(x.mode==='seed')return m.circle>=2&&seedFormula(k,p);
 if(m.circle<7||!p.sustained||!p.components.includes('persist'))return false;
 if(!own(x,'evolves'))return true;
 const parent=m.middle?.personalProjections?.[x.evolves];
 return p.evolves===x.evolves&&parent?.mode==='seed'&&parent.uses>0;
};
const projectionDesign=x=>({mode:x.mode,name:x.name,appearance:x.appearance,...(own(x,'evolves')?{evolves:x.evolves}:{})});
const projectionMember=(s,l,m,root,key)=>{const a=spell(s,m,root),b=spell(s,m,key);return root!==key&&!!a?.sustained&&!!b&&!b.sustained&&a.components.some(k=>l.principles[k].kind==='essence'&&b.components.includes(k));};
const memberDesign=(s,p)=>only(p.expression,['parent'])&&typeof p.expression.parent==='string'&&p.expression.parent!==p.subject&&s.arcaneSpells[p.expression.parent]?.law===p.law&&s.arcaneSpells[p.subject]?.law===p.law;
// A division is a transformation of one sustained apparatus, not a
// second independently acting creature. Its echo consumes real control.
const divisionDesign=x=>only(x,['name','appearance','offset'])&&typeof x.name==='string'&&x.name.trim().length>0&&x.name.length<=80&&typeof x.appearance==='string'&&x.appearance.trim().length>0&&x.appearance.length<=240&&point(x.offset)&&Math.hypot(x.offset.x,x.offset.y)>0&&Math.hypot(x.offset.x,x.offset.y)<=21;
const echoPoint=(pos,x)=>({x:pos.x+x.offset.x,y:pos.y+x.offset.y});
const outletPoint=(v,i)=>i===1?v.echo:v.projection;
// Coordinated guidance is an earned manipulation of two paid outlets,
 // not a second attack or independent actor.
const coordinatedDesign=x=>only(x,['primary','echo'])&&point(x.primary)&&point(x.echo)&&distance(x.primary,x.echo)>0;
const temperAxes=['reach','guidance'];
const temperDesign=x=>only(x,['focus'])&&temperAxes.includes(x.focus);
const temperEvidence=x=>!!x?.uses&&Object.values(x.applications??{}).some(n=>n>0);
const tempered=(m,k,axis)=>m.middle?.personalProjections?.[k]?.tempering?.includes(axis);
const guidanceReach=(s,a,l,m,k)=>m.circle*(tempered(m,k,'guidance')?3:2)*(perfect(s,a,l)?2:1);
const sameDesign=(a,b)=>a.mode===b.mode&&a.name===b.name&&a.appearance===b.appearance&&a.evolves===b.evolves;
const position=(s,a)=>{const p=s.actors[a].combatCoordinates;return p?.location===s.actors[a].location?{x:p.x,y:p.y}:null;};
const tether=(s,a,l,m,k)=>m.circle*(tempered(m,k,'reach')?4:3)*(perfect(s,a,l)?2:1);
export function projectionLimits(s,a,k){const m=s.arcane?.[a],l=m&&s.arcaneLaws[m.law];return l&&m.middle?.personalProjections?.[k]?{tether:tether(s,a,l,m,k),guidance:guidanceReach(s,a,l,m,k)}:null;}
const projected=(s,a,m,k,seconds=0,outlet=0)=>{const v=activeSustainedCircuits(s,a,m,seconds).find(x=>x.spell===k&&x.projection),pos=position(s,a),p=v&&outletPoint(v,outlet);return p&&pos&&m.stability&&s.actors[a].living?.health.hp&&distance(pos,p)<=tether(s,a,s.arcaneLaws[m.law],m,k)?v:null;};
const fundedSustainedCircuits=(s,a,m,seconds=0)=>slots.map(k=>m?.middle?.[k]).filter(v=>active(s,a,v,seconds));
export function activeSustainedCircuits(s,a,m,seconds=0){return fundedSustainedCircuits(s,a,m,seconds).filter(v=>!arcaneLayerSuppressed(s,a,'sustained',v));}
// A paid change of bodily position can physically overextend a live
// tether. Arcane owns the resulting outlet loss; it never wounds the
// body, erases learned design, or introduces another combatant.
export function reconcileProjectionDisplacement(s,a,from){
 const m=s.arcane?.[a],pos=s.actors[a]&&position(s,a),losses=[];
 if(s.embodiedAscension!==true||!m?.middle||!pos||!from||distance(from,pos)===0)return losses;
 const l=s.arcaneLaws[m.law];
 for(const v of fundedSustainedCircuits(s,a,m)){
  if(!v.projection||!m.middle.personalProjections?.[v.spell])continue;
  const limit=tether(s,a,l,m,v.spell);
  if(distance(from,v.projection)<=limit&&distance(pos,v.projection)>limit){
   const outlets=v.echo?[0,1]:[0];v.until=s.time;
   losses.push({actorId:a,spell:v.spell,outlets,reason:'tether-overextended'});
  }else if(v.echo&&distance(from,v.echo)<=limit&&distance(pos,v.echo)>limit){
   v.echo=null;losses.push({actorId:a,spell:v.spell,outlets:[1],reason:'tether-overextended'});
  }
 }
 return losses;
}
function sustainSlot(s,a,l,m,subject){
 const d=m.middle??{},sp=s.arcaneSpells[subject],parallel=perfect(s,a,l);
 const same=slots.find(k=>d[k]?.spell===subject);
 if(same&&active(s,a,d[same]))return null;
 const parent=parallel&&sp.evolves&&slots.find(k=>d[k]?.spell===sp.evolves&&active(s,a,d[k]));
 if(same)return same;
 if(parent)return parent;
 return (parallel?slots:slots.slice(0,1)).find(k=>!active(s,a,d[k]))??null;
}
function fitsControl(s,a,l,m,sp,others,metrics,copies=1){
 const load=p=>supremeSpellComplexity(s,a,l,m,p,metrics(l,p).complexity);
 return copies*load(sp)+others.reduce((n,v)=>n+load(s.arcaneSpells[v.spell])*(own(v,'echo')?2:1),0)<=supremeArcaneLimits(s,a,l,m).control;
}
export function validateMiddleState(s,a,l,m,metrics){const d=m.middle;if(d===undefined){if(m.circle>=6)throw Error('missing intermediate arcane evidence');return;}if(!l.middle||!only(d,['field','sustained','parallelSustained','sustainProofs','refined','fieldProofs','personalProjections']))throw Error('invalid intermediate arcane state');const validPresence=(v,duration,keys)=>only(v,keys)&&typeof v.location==='string'&&v.location.length>0&&int(v.until,1,Number.MAX_SAFE_INTEGER)&&v.until-s.time<=duration;
 if(d.field!==undefined&&(!validPresence(d.field,l.middle.fieldDuration,['location','until'])||m.circle<5||!m.open.includes('formation-6')))throw Error('invalid arcane field');
 for(const k of slots)if(d[k]!==undefined){
  const v=d[k],x=d.personalProjections?.[v.spell],seed=x?.mode==='seed';
  if(!validPresence(v,seed?seedDuration:l.middle.sustainDuration,['location','until','spell','projection','echo'])||
    (seed?m.circle<2||!seedFormula(v.spell,spell(s,m,v.spell))||!point(v.projection)||own(v,'echo'):m.circle<7||!spell(s,m,v.spell)?.sustained)||
    own(v,'projection')&&(!point(v.projection)||!x)||own(v,'echo')&&(!v.projection||!x?.division||v.echo!==null&&(!point(v.echo)||distance(v.echo,v.projection)===0)))throw Error('invalid sustained spell');
 }
 if(own(d,'personalProjections')&&(!only(d.personalProjections,Object.keys(s.arcaneSpells))||!Object.keys(d.personalProjections).length||!Object.entries(d.personalProjections).every(([k,x])=>only(x,['mode','name','appearance','uses','applications','division','outletWitnesses','tempering','evolves'])&&eligibleProjection(s,a,l,m,k,projectionDesign(x))&&int(x.uses,0,Number.MAX_SAFE_INTEGER)&&(x.mode==='seed'?!['applications','division','tempering'].some(key=>own(x,key)):x.uses===0||d.sustainProofs?.includes(k))&&(!own(x,'tempering')||temperEvidence(x)&&Array.isArray(x.tempering)&&x.tempering.length>0&&new Set(x.tempering).size===x.tempering.length&&x.tempering.every(k=>temperAxes.includes(k)))&&(!own(x,'outletWitnesses')||Array.isArray(x.outletWitnesses)&&x.outletWitnesses.length>0&&new Set(x.outletWitnesses).size===x.outletWitnesses.length&&x.outletWitnesses.every(i=>i===0||i===1&&!!x.division)&&x.uses+Object.values(x.applications??{}).reduce((n,v)=>n+v,0)>=x.outletWitnesses.length)&&(!own(x,'division')||divisionDesign(x.division)&&Object.values(x.applications??{}).some(n=>n>0))&&(!own(x,'applications')||x.uses>0&&only(x.applications,Object.keys(s.arcaneSpells))&&Object.keys(x.applications).length>0&&Object.entries(x.applications).every(([id,n])=>projectionMember(s,l,m,k,id)&&int(n,0,Number.MAX_SAFE_INTEGER))))))throw Error('invalid personal Arcane projection');
 if(d.parallelSustained&&(!perfect(s,a,l)||!d.sustained||d.sustained.spell===d.parallelSustained.spell))throw Error('invalid parallel sustained circuit');
 const present=fundedSustainedCircuits(s,a,m);
 if((present.length>1||present.some(v=>own(v,'echo')))&&!fitsControl(s,a,l,m,s.arcaneSpells[present[0].spell],present.slice(1),metrics,own(present[0],'echo')?2:1))throw Error('sustained circuits exceed control');
 for(const [k,min,check] of [['sustainProofs',7,p=>p.sustained],['refined',8,()=>true],['fieldProofs',9,(p,id)=>d.field&&d.refined?.includes(id)&&metrics(l,p).complexity>=11]])if(own(d,k)&&(!Array.isArray(d[k])||!d[k].length||new Set(d[k]).size!==d[k].length||m.circle<min||!d[k].every(id=>{const p=spell(s,m,id);return p&&check(p,id); })))throw Error('invalid intermediate arcane proof');}
export function validateMiddleTarget(s,l,p){if(p.kind==='dismiss-sustained'){if(!l.middle||!l.refinementLaw||!only(p,['law','kind','seconds','dc','subject'])||p.seconds<3||s.arcaneSpells[p.subject]?.law!==p.law||!s.arcaneSpells[p.subject].sustained&&!seedFormula(p.subject,s.arcaneSpells[p.subject]))throw Error('invalid sustained dismissal');return;}if(p.kind==='restore-projection-outlet'){if(!l.refinementLaw||!only(p,['law','kind','seconds','dc','subject','expression'])||!only(p.expression,['outlet'])||p.expression.outlet!==1||s.arcaneSpells[p.subject]?.law!==p.law||!s.arcaneSpells[p.subject].sustained||p.seconds<6)throw Error('invalid projection restoration');return;}if(p.kind==='divide-projection'){if(!l.refinementLaw||!only(p,['law','kind','seconds','dc','subject','expression'])||!divisionDesign(p.expression)||s.arcaneSpells[p.subject]?.law!==p.law||p.seconds<8)throw Error('invalid projection division');return;}if(p.kind==='sever-projection'){const x=p.expression;if(!l.refinementLaw||!only(p,['law','kind','seconds','dc','subject','expression'])||!only(x,['owner','point'])||typeof x.owner!=='string'||s.arcane?.[x.owner]?.law!==p.law||!point(x.point)||s.arcaneSpells[p.subject]?.law!==p.law||p.seconds<3)throw Error('invalid projection severance');return;}if(p.kind==='develop-projection'){if(!l.refinementLaw||!only(p,['law','kind','seconds','dc','subject','expression'])||!memberDesign(s,p)||p.seconds<6)throw Error('invalid projected application');return;}if(p.kind==='temper-projection'){if(!l.refinementLaw||!only(p,['law','kind','seconds','dc','subject','expression'])||!temperDesign(p.expression)||s.arcaneSpells[p.subject]?.law!==p.law||!s.arcaneSpells[p.subject].sustained||p.seconds<8)throw Error('invalid projection tempering');return;}if(p.kind==='coordinate-projection'){if(!l.refinementLaw||!only(p,['law','kind','seconds','dc','subject','expression'])||!coordinatedDesign(p.expression)||s.arcaneSpells[p.subject]?.law!==p.law||!s.arcaneSpells[p.subject].sustained||p.seconds<4)throw Error('invalid coordinated projection guidance');return;}if(p.kind==='guide-projection'){if(!l.refinementLaw||!only(p,['law','kind','seconds','dc','subject','expression'])||!only(p.expression,['x','y','outlet'])||!point({x:p.expression.x,y:p.expression.y})||own(p.expression,'outlet')&&p.expression.outlet!==1||p.seconds<3||s.arcaneSpells?.[p.subject]?.law!==p.law)throw Error('invalid projection guidance');return;}if(own(p,'expression')&&!(p.kind==='sustain-spell'&&l.refinementLaw&&design(p.expression)))throw Error('invalid projection design');if(!l.middle||own(p,'effort')||(p.kind==='attune-field'?own(p,'subject'):s.arcaneSpells?.[p.subject]?.law!==p.law||p.kind==='sustain-spell'&&!s.arcaneSpells[p.subject].sustained&&!(p.expression?.mode==='seed'&&seedFormula(p.subject,s.arcaneSpells[p.subject]))))throw Error('invalid intermediate arcane target');}
export function prepareMiddle(s,a,l,m,p,metrics){const d=m.middle??{},bad={reason:'arcane-capability'},c=l.middle;if(!c)return bad;let cost,slot;if(p.kind==='dismiss-sustained'){slot=slots.find(k=>d[k]?.spell===p.subject&&active(s,a,d[k],p.seconds));return s.embodiedAscension===true&&l.refinementLaw&&slot?{cost:2,slot}:bad;}if(p.kind==='temper-projection'){const x=d.personalProjections?.[p.subject],sp=spell(s,m,p.subject);if(!l.refinementLaw||!temperDesign(p.expression)||!sp||!temperEvidence(x)||x.tempering?.includes(p.expression.focus)||m.stability<Math.ceil(l.stability/2)||active(s,a,d.sustained)&&d.sustained.spell===p.subject||active(s,a,d.parallelSustained)&&d.parallelSustained.spell===p.subject)return bad;return {cost:c.refineCost+metrics(l,sp).mu};}if(p.kind==='restore-projection-outlet'){const x=d.personalProjections?.[p.subject],v=projected(s,a,m,p.subject,p.seconds),pos=position(s,a),sp=spell(s,m,p.subject);if(!x?.division||!v||v.echo!==null||!sp||!pos)return bad;const echo=echoPoint(pos,x.division);if(!point(echo)||distance(pos,echo)>tether(s,a,l,m,p.subject)||distance(echo,v.projection)===0||!fitsControl(s,a,l,m,sp,fundedSustainedCircuits(s,a,m,p.seconds).filter(w=>w!==v),metrics,2))return bad;return {cost:metrics(l,sp).mu};}if(p.kind==='divide-projection'){const x=d.personalProjections?.[p.subject],v=projected(s,a,m,p.subject,p.seconds),pos=position(s,a),sp=spell(s,m,p.subject);if(!v||!x||x.division||!Object.values(x.applications??{}).some(n=>n>0)||!divisionDesign(p.expression)||!sp||!fitsControl(s,a,l,m,sp,fundedSustainedCircuits(s,a,m,p.seconds).filter(w=>w!==v),metrics,2))return bad;const echo=echoPoint(pos,p.expression);if(!point(echo)||distance(pos,echo)>tether(s,a,l,m,p.subject)||distance(echo,v.projection)===0)return bad;return {cost:c.refineCost+2*metrics(l,sp).mu};}if(p.kind==='sever-projection'){
 const x=p.expression,other=s.arcane?.[x.owner],v=other&&[0,1].map(i=>projected(s,x.owner,other,p.subject,p.seconds,i)).find((w,i)=>w&&distance(x.point,outletPoint(w,i))===0),pos=position(s,a);
 if(x.owner===a||!Object.entries(s.world?.facts??{}).some(([k,f])=>s.actors[a].knowledge.includes(k)&&s.world.entities[f.entityId]?.links?.some(link=>link.kind==='actor'&&link.id===x.owner))||!other||other.law!==m.law||(other.middle?.personalProjections?.[p.subject]?.mode==='seed'?m.circle<2||!m.open.includes('formation-2')||!m.study.shape:m.circle<7||!m.open.includes('formation-7'))||!v||s.actors[x.owner].location!==s.actors[a].location||!pos||!point(x.point)||distance(pos,x.point)>m.circle*3)return bad;
 return {cost:c.refineCost+other.circle,opposition:other.circle};
 }if(p.kind==='develop-projection'){const root=p.expression.parent,x=d.personalProjections?.[root];if(!x?.uses||!memberDesign(s,p)||!projectionMember(s,l,m,root,p.subject)||own(x.applications,p.subject))return bad;return {cost:c.refineCost+metrics(l,s.arcaneSpells[p.subject]).mu};}if(p.kind==='coordinate-projection'){
 const x=d.personalProjections?.[p.subject],v=projected(s,a,m,p.subject,p.seconds),echo=projected(s,a,m,p.subject,p.seconds,1),pos=position(s,a),to=p.expression;
 if(!x?.division||!x.outletWitnesses?.includes(0)||!x.outletWitnesses.includes(1)||!v||v!==echo||!coordinatedDesign(to)||!pos)return bad;
 for(const [from,dest] of [[v.projection,to.primary],[v.echo,to.echo]])if(distance(pos,dest)>tether(s,a,l,m,p.subject)||distance(from,dest)>guidanceReach(s,a,l,m,p.subject)||distance(from,dest)===0)return bad;
 return {cost:2*Math.ceil(metrics(l,s.arcaneSpells[p.subject]).mu/3)};
 }if(p.kind==='guide-projection'){const i=p.expression.outlet??0,to={x:p.expression.x,y:p.expression.y},v=projected(s,a,m,p.subject,p.seconds,i),pos=position(s,a),from=v&&outletPoint(v,i),other=v&&outletPoint(v,1-i);if(!v||!point(to)||distance(pos,to)>tether(s,a,l,m,p.subject)||distance(from,to)>guidanceReach(s,a,l,m,p.subject)||distance(from,to)===0||other&&distance(other,to)===0)return bad;return {cost:Math.ceil(metrics(l,s.arcaneSpells[p.subject]).mu/3)};}if(p.kind==='attune-field'){if(m.circle<5||!m.open.includes('formation-6')||active(s,a,d.field)||s.time>Number.MAX_SAFE_INTEGER-p.seconds-c.fieldDuration)return bad;cost=c.fieldCost;}else{const sp=spell(s,m,p.subject);if(!sp)return bad;if(p.kind==='sustain-spell'){
 const prior=d.personalProjections?.[p.subject],x=p.expression??(prior&&projectionDesign(prior)),pos=position(s,a),seed=x?.mode==='seed';
 slot=sustainSlot(s,a,l,m,p.subject);
 if((seed?m.circle<2||!seedFormula(p.subject,sp):m.circle<7||!sp.sustained)||p.seconds<sp.seconds||!slot||s.time>Number.MAX_SAFE_INTEGER-p.seconds-(seed?seedDuration:c.sustainDuration)||!fitsControl(s,a,l,m,sp,fundedSustainedCircuits(s,a,m).filter(v=>v!==d[slot]&&v.until>s.time+p.seconds),metrics))return bad;
 if(x&&(!eligibleProjection(s,a,l,m,p.subject,x)||!pos||prior&&!sameDesign(prior,x)))return bad;if(prior?.division&&(!point(echoPoint(pos,prior.division))||!fitsControl(s,a,l,m,sp,fundedSustainedCircuits(s,a,m).filter(v=>v!==d[slot]&&v.until>s.time+p.seconds),metrics,2)))return bad;cost=metrics(l,sp).mu+c.sustainCost+(x?metrics(l,sp).mu:0)+(prior?.division?metrics(l,sp).mu:0);}else{if(m.circle<8||d.refined?.includes(p.subject))return bad;cost=c.refineCost;}}return {cost,...(slot?{slot}:{})};}
export function applyMiddle(s,a,l,m,p,slot){const d=m.middle??={};if(p.kind==='dismiss-sustained'){d[slot].until=s.time;return;}if(p.kind==='temper-projection'){(d.personalProjections[p.subject].tempering??=[]).push(p.expression.focus);return;}if(p.kind==='restore-projection-outlet'){const v=slots.map(k=>d[k]).find(v=>v?.spell===p.subject&&v.projection);v.echo=echoPoint(position(s,a),d.personalProjections[p.subject].division);return;}if(p.kind==='divide-projection'){const v=slots.map(k=>d[k]).find(v=>v?.spell===p.subject&&v.projection);d.personalProjections[p.subject].division=structuredClone(p.expression);v.echo=echoPoint(position(s,a),p.expression);return;}if(p.kind==='sever-projection'){const other=s.arcane[p.expression.owner].middle,v=slots.map(k=>other[k]).find(v=>v?.spell===p.subject&&v.projection&&v.until>s.time- p.seconds);if(v.echo&&distance(v.echo,p.expression.point)===0)v.echo=null;else v.until=s.time;return;}if(p.kind==='develop-projection'){(d.personalProjections[p.expression.parent].applications??={})[p.subject]=0;return;}if(p.kind==='coordinate-projection'){const v=slots.map(k=>d[k]).find(v=>v?.spell===p.subject&&v.projection);v.projection=structuredClone(p.expression.primary);v.echo=structuredClone(p.expression.echo);return;}if(p.kind==='guide-projection'){const v=slots.map(k=>d[k]).find(v=>v?.spell===p.subject&&v.projection);v[p.expression.outlet===1?'echo':'projection']={x:p.expression.x,y:p.expression.y};return;}if(p.kind==='attune-field')d.field={location:s.actors[a].location,until:s.time+l.middle.fieldDuration};else if(p.kind==='sustain-spell'){if(!slots.includes(slot))throw Error('invalid prepared sustained slot');const prior=d.personalProjections?.[p.subject],x=p.expression??prior;if(x)(d.personalProjections??={})[p.subject]??={...structuredClone(x),uses:0};d[slot]={spell:p.subject,location:s.actors[a].location,until:s.time+(x?.mode==='seed'?seedDuration:l.middle.sustainDuration),...(x?{projection:position(s,a)}:{}),...(prior?.division?{echo:echoPoint(position(s,a),prior.division)}:{})};}else (d.refined??=[]).push(p.subject);}
export function middleEvidence(s,l,m,c,metrics,eligible){const d=m.middle??{},has=(ids,predicate)=>Object.entries(m.spells).some(([k,v])=>v.proven&&(!ids||ids.includes(k))&&predicate(s.arcaneSpells[k])&&metrics(l,s.arcaneSpells[k]).complexity>=c+1&&eligible(l,{...m,circle:c-1},s.arcaneSpells[k]));switch(c){case 6:return !!d.field&&has(null,()=>true);case 7:return has(null,p=>p.components.filter(k=>l.principles[k].kind==='essence').length===2);case 8:return !!d.sustainProofs?.length&&has(d.sustainProofs,p=>p.sustained);case 9:return !!d.refined?.length&&has(d.refined,()=>true);case 10:return !!d.fieldProofs?.length&&has(d.fieldProofs,()=>true);default:return false;}}
export function middleUse(s,a,l,m,p,r,seconds,mu,metrics){const d=m.middle??{},bad={reason:'arcane-capability'};let cost=mu,modifier=0,projection,foundation;if(r.projection){
 foundation=r.projection===true?r.spell:r.projection;
 const outlet=r.outlet??0,v=projected(s,a,m,foundation,seconds,outlet),x=d.personalProjections?.[foundation],member=foundation!==r.spell;
 if(!v||!x||x.mode==='seed'&&member||member&&(!own(x.applications,r.spell)||x.applications[r.spell]===Number.MAX_SAFE_INTEGER||!fitsControl(s,a,l,m,p,fundedSustainedCircuits(s,a,m,seconds),metrics))||!member&&x.uses===Number.MAX_SAFE_INTEGER)return bad;
 if(member)cost+=2;
 projection={index:outlet,origin:{...outletPoint(v,outlet)}};
 }if(p.sustained){if(!activeSustainedCircuits(s,a,m,seconds).some(v=>v.spell===r.spell))return bad;cost=Math.ceil(cost/2);}if(r.field){if(m.circle<6||!active(s,a,d.field,seconds))return bad;modifier=l.middle.fieldBonus;}if(d.refined?.includes(r.spell))cost=Math.max(1,cost-l.middle.efficiency);return {cost,modifier,field:!!r.field,sustained:!!p.sustained,...(projection?{relay:projection,personalProjection:foundation}:{})};}
export function recordMiddleUse(s,a,l,m,p,metrics){if(!l.middle)return;const d=m.middle;if(p.sustained&&m.circle>=7&&!(d.sustainProofs??=[]).includes(p.spell))d.sustainProofs.push(p.spell);if(p.personalProjection){const x=d.personalProjections[p.personalProjection];if(p.spell===p.personalProjection)x.uses++;else x.applications[p.spell]++;const index=p.relay?.index;if([0,1].includes(index)&&!(x.outletWitnesses??=[]).includes(index))x.outletWitnesses.push(index);}if(p.field&&m.circle>=9&&d.refined?.includes(p.spell)&&metrics(l,s.arcaneSpells[p.spell]).complexity>=11&&!(d.fieldProofs??=[]).includes(p.spell))d.fieldProofs.push(p.spell);}
export function middleView(s,a,m){const d=m.middle;if(!d)return {};return {intermediate:{...structuredClone(d),...(d.personalProjections?{projections:Object.entries(d.personalProjections).map(([spell,x])=>({spell,...structuredClone(x),limits:projectionLimits(s,a,spell),active:!!(projected(s,a,m,spell)||projected(s,a,m,spell,0,1)),...(projected(s,a,m,spell)?{point:{...projected(s,a,m,spell).projection}}:{}),...(projected(s,a,m,spell,0,1)?{echo:{...projected(s,a,m,spell,0,1).echo}}:{})}))}:{}),...(d.field?{field:{...d.field,active:active(s,a,d.field)}}:{}),...(d.sustained?{sustained:{...d.sustained,active:active(s,a,d.sustained)&&!arcaneLayerSuppressed(s,a,'sustained',d.sustained),...(arcaneLayerSuppressed(s,a,'sustained',d.sustained)?{suppressed:true}:{})}}:{}),...(d.parallelSustained?{parallelSustained:{...d.parallelSustained,active:active(s,a,d.parallelSustained)&&!arcaneLayerSuppressed(s,a,'sustained',d.parallelSustained),...(arcaneLayerSuppressed(s,a,'sustained',d.parallelSustained)?{suppressed:true}:{})}}:{})}};}
