import {prepareArcaneUse} from './arcane.mjs';
import {prepareRunicUse} from './runic.mjs';
// Cross-discipline manufacturing depends on earned native capabilities and
// independently manufactured components, not on invented assistant consent.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
export function validConvergence(s,r){
 const d=r.creation,n=d.native,cs=d.contributors;
 if(n!==undefined&&(!Array.isArray(n)||!n.length||n.length>8||new Set(n.map(x=>x?.system+':'+x?.subject)).size!==n.length||!n.every(x=>{
  if(!only(x,['system','subject','minimum','application'])||typeof x.subject!=='string'||own(x,'application')&&!['arcane','runic'].includes(x.system))return false;
  if(x.system==='arcane'){
   const p=s.arcaneSpells?.[x.subject],l=s.arcaneLaws?.[p?.law];
   return !!l&&int(x.minimum,0,l.circleCosts.length-1)&&(!own(x,'application')||x.application==='heat'&&!p.sustained&&p.components.some(k=>l.principles[k]?.kind==='essence'&&l.principles[k].applications.includes('heat')));
  }
  if(x.system==='runic'){
   const p=s.runicPatterns?.[x.subject],l=s.runicLaws?.[p?.law];
   return !!l&&int(x.minimum,0,l.maxOrder)&&(!own(x,'application')||['warm','temper','anneal'].includes(x.application)&&p.glyphs.some(k=>l.glyphs[k]?.kind==='root'&&l.glyphs[k].application===x.application));
  }
  if(x.system==='dimensional'){const r=s.dimensionalRifts?.[x.subject],l=s.dimensionalLaws?.[r?.law];return !!l&&int(x.minimum,10,l.maxAttainment);}
  // These are native qualification gates, not another shared rank ladder.
  // Soul resonance and cellular control have different earned evidence.
  if(x.system==='soul'){const l=s.soulLaws?.[x.subject];return !!l&&int(x.minimum,4,l.stageCosts.length);}
  if(x.system==='transmutation'){const l=s.transmutationLaws?.[x.subject];return !!l&&int(x.minimum,3,l.maxStage);}
  return false;
 })))return false;
 const paid=(n??[]).filter(x=>x.application);if(new Set(paid.map(x=>x.system)).size!==paid.length)return false;
 if(cs!==undefined&&(!rec(cs)||!Object.keys(cs).length||!Object.entries(cs).every(([slot,c])=>own(r.inputs,slot)&&(s.goods.items[slot]?.material||own(d.alternatives?.[slot],'unit'))&&only(c,['design','minimumQuality'])&&s.goods.recipes[c.design]?.creation?.process&&int(c.minimumQuality,1,100))))return false;
 return true;
}
export function nativeCreationReady(s,a,d){
 return (d.native??[]).every(x=>{
  if(x.system==='arcane'){
   const m=s.arcane?.[a],p=s.arcaneSpells[x.subject];
   return !!m&&m.law===p.law&&m.circle>=x.minimum&&m.stability>0&&m.spells[x.subject]?.proven===true;
  }
  if(x.system==='dimensional'){const m=s.dimensional?.[a],r=s.dimensionalRifts[x.subject];return !!m&&m.law===r.law&&m.proofs.length>=x.minimum&&m.integrity>0&&m.riftHistory?.includes(x.subject)&&s.actors[a].knowledge.includes(r.fact);}
  if(x.system==='soul'){
   const m=s.souls?.[a],l=s.soulLaws?.[x.subject];
   return !!l&&!!m&&m.law===x.subject&&m.proofs.length>=x.minimum&&m.proofs.includes('resonate')&&m.resonance===l.resonance&&m.coherence>0&&m.integrity>0&&m.consciousness>0;
  }
  if(x.system==='transmutation'){
   const m=s.transmutation?.[a],l=s.transmutationLaws?.[x.subject];
   return !!l&&!!m&&m.law===x.subject&&m.proofs.length>=x.minimum&&m.proofs.includes('cellular')&&m.open.includes('genesis-core')&&m.strain<l.strain;
  }
  if(x.system!=='runic')return false;
  const m=s.runic?.[a],p=s.runicPatterns[x.subject],l=s.runicLaws[p.law];
  return !!m&&m.law===p.law&&m.order>=x.minimum&&m.patterns[x.subject]===l.mastery&&Object.entries(s.runicArtifacts??{}).some(([site,v])=>(v.creator??v.owner)===a&&v.proven&&s.runicSites[site].pattern===x.subject);
 });
}
export function contributorMatches(s,d,slot,key,a){
 const c=d.contributors?.[slot];if(!c)return true;
 const x=s.goods.items[key]?.creationRecord;
 return !!x&&x.design===c.design&&x.quality>=c.minimumQuality&&x.maker!==a;
}
export function creationContributors(s,r,selection,a){
 const out={};
 for(const slot of Object.keys(r.creation.contributors??{})){
  const item=selection[slot]??slot;
  if(!contributorMatches(s,r.creation,slot,item,a))return null;
  out[slot]={item,maker:s.goods.items[item].creationRecord.maker};
 }
 return out;
}
export function validContributorRecord(s,r,x){
 const expected=creationContributors(s,r,x.selection??{},x.maker);
 if(!expected)return false;
 return Object.keys(expected).length?JSON.stringify(expected)===JSON.stringify(x.contributors):x.contributors===undefined;
}

// A qualified heat-based manufacturing design can require a real cast as
// part of the same crafting attempt. The existing Arcane owner supplies
// refined costs, capability, modifier and stability; no manufacturing mana pool.
export function prepareCreationArcane(s,q,t,creation){
 const d=s.goods?.recipes[creation?.recipe]?.creation,x=d?.native?.find(x=>x.system==='arcane'&&x.application);
 if(!x)return null;
 if(q.intent!=='craft'||t.goods.seconds<s.arcaneSpells[x.subject].seconds)return {reason:'creation-native-duration'};
 return prepareArcaneUse(s,q,{location:t.location,context:{actorId:q.actorId,seconds:t.goods.seconds,cost:0,requiresKnowledge:d.knowledge??[]},arcaneUse:{spell:x.subject,application:x.application}});
}
// Runic manufacturing uses an independently proven, owned and locally
// accessible inscription. The pattern is reusable; no recipe binds a
// particular workstation or manufactures an artifact for free.
export function prepareCreationRunic(s,q,t,creation){
 const d=s.goods?.recipes[creation?.recipe]?.creation,x=d?.native?.find(x=>x.system==='runic'&&x.application);
 if(!x)return null;
 const a=q.actorId,p=s.runicPatterns[x.subject];
 if(p.manual&&!s.actors[a].knowledge.includes(p.manual))return {reason:'creation-native-capability'};
 const plans=[];
 for(const id of Object.keys(s.runicArtifacts??{}).sort()){
  const v=s.runicArtifacts[id],site=s.runicSites[id];
  if(v.owner!==a||!v.proven||site?.pattern!==x.subject||site.host||(!site.portable&&site.location!==t.location))continue;
  const plan=prepareRunicUse(s,q,{location:t.location,context:{actorId:a,seconds:t.goods.seconds,cost:0,requiresKnowledge:d.knowledge??[]},runicUse:{site:id,application:x.application}});
  if(!plan.reason)plans.push(plan);
 }
 if(!plans.length)return {reason:'creation-runic-workshop'};
 return plans.sort((a,b)=>a.cost-b.cost)[0];
}
export function validNativeWorkRecord(s,design,k,x){
 const paid=design.creation.native?.filter(x=>x.application)??[],w=x.nativeWork;
 if(!paid.length)return w===undefined;
 const works=paid.length===1?[w]:w;
 if(!Array.isArray(works)||works.length!==paid.length)return false;
 const r=s.history?.[works[0]?.receipt]?.result,c=r?.inventory?.creation;
 if(!(r?.status==='committed'&&r.success===true&&r.revision===x.revision&&c?.item===k&&c.maker===x.maker&&c.design===x.design&&JSON.stringify(c.nativeWork)===JSON.stringify(w)))return false;
 return paid.every((p,i)=>{
  const v=works[i];
  if(!rec(v)||v.receipt!==works[0].receipt||v.application!==p.application||!int(v.mana,p.system==='arcane'?1:0,Number.MAX_SAFE_INTEGER))return false;
  if(p.system==='arcane')return only(v,['receipt','spell','application','mana'])&&v.spell===p.subject&&r.spellUse?.spell===v.spell&&r.spellUse.manaDelta===-v.mana;
  return only(v,['receipt','site','application','mana','charge','wear'])&&s.runicSites?.[v.site]?.pattern===p.subject&&int(v.charge,0,Number.MAX_SAFE_INTEGER)&&int(v.wear,1,Number.MAX_SAFE_INTEGER)&&r.runeUse?.site===v.site&&r.runeUse.manaDelta===-v.mana&&r.runeUse.chargeDelta===-v.charge&&r.runeUse.integrityDelta===-v.wear;
 });
}
