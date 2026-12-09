// Cross-discipline manufacturing depends on earned native capabilities and
// independently manufactured components, not on invented assistant consent.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
export function contributorDesign(s,key,component=false){
 const r=s.goods?.recipes[key],d=r?.creation;
 return !!d&&(component?!d.process&&!d.facility&&s.goods.items[Object.keys(r.outputs)[0]]?.kind==='component':!!d.process);
}
export function validConvergence(s,r){
 const d=r.creation,n=d.native,cs=d.contributors;
 if(n!==undefined&&(!Array.isArray(n)||!n.length||n.length>8||new Set(n.map(x=>x?.system+':'+x?.subject)).size!==n.length||!n.every(x=>{
  if(!only(x,['system','subject','minimum','application','manifestation'])||own(x,'manifestation')&&(!own(x,'application')||!(x.system==='arcane'&&['release','domain','world','personal'].includes(x.manifestation)||x.system==='runic'&&x.manifestation==='network'))||typeof x.subject!=='string'||own(x,'application')&&!['arcane','runic','soul','dimensional','transmutation','martial','mysticism','godhood','covenant'].includes(x.system))return false;
  if(x.system==='martial'){
   const p=s.martialTechniques?.[x.subject],l=s.martialLaws?.[p?.law];
   // Minimum counts the actual refined routing of this technique, not a universal rank.
   return !!l?.depth&&(p.personalBlade?x.minimum===0&&x.application==='intent'&&p.bladeConcept?.effect==='sever':int(x.minimum,1,p.pathways.length)&&(!own(x,'application')||x.application==='focus'&&p.applications.includes('focus')));
  }
  if(x.system==='arcane'){
   const p=s.arcaneSpells?.[x.subject],l=s.arcaneLaws?.[p?.law];
   return !!l&&(!x.manifestation||p.manual&&x.subject.startsWith('original-spell-')&&int(x.minimum,{release:12,domain:14,world:16,personal:18}[x.manifestation],l.circleCosts.length-1)&&(x.manifestation==='release'||x.manifestation==='domain'?!!l.advanced:!!l.apex))&&int(x.minimum,0,l.circleCosts.length-1)&&(!own(x,'application')||typeof x.application==='string'&&!p.sustained&&p.components.some(k=>l.principles[k]?.kind==='essence'&&l.principles[k].applications.includes(x.application)));
  }
  if(x.system==='runic'){
   const p=s.runicPatterns?.[x.subject],l=s.runicLaws?.[p?.law];
   return !!l&&(!x.manifestation||p.personal&&p.core&&int(x.minimum,7,l.maxOrder))&&int(x.minimum,0,l.maxOrder)&&(!own(x,'application')||typeof x.application==='string'&&p.glyphs.some(k=>l.glyphs[k]?.kind==='root'&&l.glyphs[k].application===x.application));
  }
  if(x.system==='dimensional'){const r=s.dimensionalRifts?.[x.subject],l=s.dimensionalLaws?.[r?.law];return !!l&&int(x.minimum,10,l.maxAttainment)&&(!own(x,'application')||x.application==='weave');}
  // These are native qualification gates, not another shared rank ladder.
  // Soul resonance and cellular control have different earned evidence.
  if(x.system==='soul'){const l=s.soulLaws?.[x.subject];return !!l&&int(x.minimum,4,l.stageCosts.length)&&(!own(x,'application')||x.application==='resonance');}
  if(x.system==='transmutation'){const l=s.transmutationLaws?.[x.subject];return !!l&&int(x.minimum,3,l.maxStage)&&(!own(x,'application')||x.application==='cellular-control');}
  if(x.system==='covenant'){const b=s.covenantPacts?.[x.subject],l=s.covenantLaws?.[b?.law];return !!l&&['cooperative','projection','embodiment'].includes(x.application)&&int(x.minimum,{cooperative:7,projection:8,embodiment:9}[x.application],l.maxGrade);}
  if(x.system==='mysticism'){const z=s.mysticismSites?.[x.subject],l=s.mysticismLaws?.[z?.law];return !!l?.middle&&int(x.minimum,6,l.maxConsecration)&&(!own(x,'application')||x.application==='manifestation');}
  if(x.system==='godhood'){const z=s.divineDomains?.[x.subject],l=s.divineFirmamentLaws?.[z?.law];return !!l&&int(x.minimum,4,l.maxRank)&&(!own(x,'application')||x.application==='anchor');}
  return false;
 })))return false;
 const paid=(n??[]).filter(x=>x.application);if(new Set(paid.map(x=>x.system)).size!==paid.length)return false;
 if(cs!==undefined&&(!rec(cs)||!Object.keys(cs).length||!Object.entries(cs).every(([slot,c])=>own(r.inputs,slot)&&(s.goods.items[slot]?.material||own(d.alternatives?.[slot],'unit')||d.alternatives?.[slot]?.component===true)&&only(c,['design','minimumQuality'])&&contributorDesign(s,c.design,d.alternatives?.[slot]?.component===true)&&int(c.minimumQuality,1,100))))return false;
 return true;
}
export function nativeCreationReady(s,a,d){
 return (d.native??[]).every(x=>{
  if(x.system==='martial'){
   const p=s.martialTechniques[x.subject],m=s.martial?.[a],l=s.martialLaws[p.law];
   return !!m?.depth&&m.awake&&m.law===p.law&&m.depth.techniques[x.subject]?.proven===true&&(!p.knowledge||s.actors[a].knowledge.includes(p.knowledge))&&(p.personalBlade?p.personalBlade===a&&p.bladeConcept?.effect==='sever'&&m.depth.techniques[x.subject].bladeWitness===true:p.pathways.every(k=>m.open.includes(k))&&p.pathways.filter(k=>m.depth.refined[k]===l.depth.refinement[k]&&Object.hasOwn(l.depth.refinement,k)).length>=x.minimum);
  }
  if(x.system==='arcane'){
   const m=s.arcane?.[a],p=s.arcaneSpells[x.subject];
   return !!m&&m.law===p.law&&m.circle>=x.minimum&&m.stability>0&&m.spells[x.subject]?.proven===true&&(!x.manifestation||s.world?.entities?.[x.subject]?.links?.some(v=>v.kind==='actor'&&v.id===a)&&s.actors[a].knowledge.includes(p.manual));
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
  if(x.system==='covenant'){const b=s.covenantPacts[x.subject],m=s.covenant?.[a];return b.initiator===a&&!!m&&m.law===b.law&&m.proofs.length>=x.minimum&&b.state?.coordinated===true&&(x.application==='cooperative'||x.application==='projection'&&b.state.projected===true||x.application==='embodiment'&&b.state.embodimentUsed===true)&&b.state.status==='fulfilled'&&b.state.until>s.time&&s.actors[a].knowledge.includes(b.fact);}
  if(x.system==='mysticism'){const m=s.mysticism?.[a],z=s.mysticismSites[x.subject];return !!m&&m.law===z.law&&m.patron===z.patron&&m.proofs.length>=x.minimum&&s.actors[a].knowledge.includes(z.fact);}
  if(x.system==='godhood'){const m=s.divineFirmaments?.[a],z=s.divineDomains[x.subject];return !!m&&m.law===z.law&&m.proofs.length>=x.minimum&&m.domain===x.subject&&m.anchor?.domain===x.subject&&s.actors[a].knowledge.includes(z.fact);}
  if(x.system!=='runic')return false;
  const m=s.runic?.[a],p=s.runicPatterns[x.subject],l=s.runicLaws[p.law];
  return !!m&&m.law===p.law&&m.order>=x.minimum&&m.patterns[x.subject]===l.mastery&&(!x.manifestation||p.personal===a)&&Object.entries(s.runicArtifacts??{}).some(([site,v])=>(v.creator??v.owner)===a&&v.proven&&s.runicSites[site].pattern===x.subject&&(!x.manifestation||v.owner===a&&v.networked===true&&!!v.donor));
 });
}
export function contributorMatches(s,d,slot,key,a){
 const c=d.contributors?.[slot];if(!c)return true;
 const x=s.goods.items[key]?.creationRecord;
 return !!x&&!x.residue&&x.design===c.design&&x.quality>=c.minimumQuality&&x.maker!==a;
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

// A qualified manufacturing design can require a real compatible cast as
// part of the same crafting attempt. The existing Arcane owner supplies
// refined costs, capability, modifier and stability; no manufacturing mana pool.
export function prepareCreationArcane(s,q,t,creation,prepareArcaneUse){
 const d=s.goods?.recipes[creation?.recipe]?.creation,x=d?.native?.find(x=>x.system==='arcane'&&x.application);
 if(!x)return null;
 if(q.intent!=='craft'||t.goods.seconds<s.arcaneSpells[x.subject].seconds)return {reason:'creation-native-duration'};
 return prepareArcaneUse(s,q,{location:t.location,context:{actorId:q.actorId,seconds:t.goods.seconds,cost:0,requiresKnowledge:d.knowledge??[]},arcaneUse:{spell:x.subject,application:x.application,...(x.manifestation?{manifestation:x.manifestation}:{})}});
}
// Runic manufacturing uses an independently proven, owned and locally
// accessible inscription. The pattern is reusable; no recipe binds a
// particular workstation or manufactures an artifact for free.
export function prepareCreationRunic(s,q,t,creation,prepareRunicUse){
 const d=s.goods?.recipes[creation?.recipe]?.creation,x=d?.native?.find(x=>x.system==='runic'&&x.application);
 if(!x)return null;
 const a=q.actorId,p=s.runicPatterns[x.subject];
 if(p.manual&&!s.actors[a].knowledge.includes(p.manual))return {reason:'creation-native-capability'};
 const plans=[];
 for(const id of Object.keys(s.runicArtifacts??{}).sort()){
  const v=s.runicArtifacts[id],site=s.runicSites[id];
  if(v.owner!==a||!v.proven||site?.pattern!==x.subject||site.host||(!site.portable&&site.location!==t.location))continue;
  const plan=prepareRunicUse(s,q,{location:t.location,context:{actorId:a,seconds:t.goods.seconds,cost:0,requiresKnowledge:d.knowledge??[]},runicUse:{site:id,application:x.application,...(x.manifestation==='network'?{network:true}:{})}});
  if(!plan.reason)plans.push(plan);
 }
 if(!plans.length)return {reason:'creation-runic-workshop'};
 return plans.sort((a,b)=>a.cost-b.cost)[0];
}
// Paid precision work uses the native perception, spatial weave and
// cellular-control owners. It does not create a new item's supernatural
// ability or grant mastery; the ordinary material/creation law still applies.
// Project the exact registered craft opportunity into the existing
// cooperative authorization contract. No extra target or permission owner.
// Adapt one exact native workshop opportunity to the existing Covenant permission.
export function covenantCalibrationTarget(s,t){
 const p=t?.runic,b=s.covenantPacts?.[p?.pact],site=s.runicSites?.[p?.subject],v=s.runicArtifacts?.[p?.subject];
 if(p?.kind!=='calibrate-artifact'||!b||p.seconds<4||!site||!(site.host||!site.portable&&v?.apex?.construct)||!v?.proven||v.creator!==b.initiator||s.spirits?.[b.spirit]?.artifact?.site!==p.subject)return null;
 return {location:t.location,progress:t.progress,context:{actorId:b.initiator,seconds:p.seconds,cost:0,dc:p.dc,uses:t.progress?0:1,requiresKnowledge:[b.fact],successFacts:[]},covenantUse:{law:b.law,pact:p.pact,mode:'cooperative'}};
}
export function covenantCreationTarget(s,t){
 const g=t?.goods,d=s.goods?.recipes[g?.recipe]?.creation;
 if(g?.kind!=='craft'||g.seconds<4||g.uses>1)return null;
 const x=d?.native?.find(v=>v.system==='covenant'&&['cooperative','projection','embodiment'].includes(v.application)),b=s.covenantPacts?.[x?.subject];
 if(!b)return null;
 return {location:t.location,progress:t.progress,context:{actorId:b.initiator,seconds:g.seconds,cost:0,dc:g.dc,uses:g.uses,requiresKnowledge:d.knowledge??[],successFacts:[]},covenantUse:{law:b.law,pact:x.subject,mode:x.application}};
}
export function prepareCreationPrecision(s,q,t,creation,{prepareSoulAccess,prepareDimensional,prepareTransmutation,prepareTechniqueUse,prepareMysticism,prepareGodhood,prepareCovenant}){
 const d=s.goods?.recipes[creation?.recipe]?.creation,paid=d?.native?.filter(x=>x.application)??[],out={};
 const context={actorId:q.actorId,seconds:t.goods.seconds,cost:0,dc:t.goods.dc,requiresKnowledge:d?.knowledge??[],successFacts:[]};
 for(const x of paid){
  let p;
  if(x.system==='martial'){
   const technique=s.martialTechniques[x.subject];
   p=prepareTechniqueUse(s,q,{location:t.location,context,martialUse:{law:technique.law,technique:x.subject,application:x.application}},true);
   if(p?.reason)return p;out.technique=p;
  }else if(x.system==='soul'){
   p=prepareSoulAccess(s,q,{location:t.location,context,soulAccess:{law:x.subject,minimum:x.minimum,su:4}});
   if(p?.reason)return p;out.soulAccess=p;
  }else if(x.system==='dimensional'){
   if(context.seconds<3)return {reason:'creation-native-duration'};
   const m=s.dimensional[q.actorId],r=s.dimensionalRifts[x.subject];
   const anchors=m.anchors.filter(k=>s.dimensionalAnchors[k]?.location===t.location&&s.actors[q.actorId].knowledge.includes(s.dimensionalAnchors[k].fact)).sort();
   if(!anchors.length)return {reason:'creation-spatial-workshop'};
   p=prepareDimensional(s,q,{location:t.location,context,dimensionalUse:{law:r.law,application:'weave',anchor:anchors[0]}});
   if(p?.reason)return p;out.dimensional=p;
  }else if(x.system==='transmutation'){
   if(context.seconds<2)return {reason:'creation-native-duration'};
   p=prepareTransmutation(s,q,{location:t.location,context,transmutationUse:{law:x.subject,application:'cellular'}});
   if(p?.reason)return p;out.transmutation=p;
  }else if(x.system==='covenant'){
   const work=covenantCreationTarget(s,t);
   if(!work||work.context.actorId!==q.actorId||work.context.uses!==1)return {reason:'creation-covenant-workshop'};
   p=prepareCovenant(s,q,work);
   if(!p||p.reason||p.proof)return p?.reason?p:{reason:'creation-native-capability'};
   out.covenant=p;
  }else if(x.system==='mysticism'){
   if(context.seconds<5)return {reason:'creation-native-duration'};
   const z=s.mysticismSites[x.subject];
   p=prepareMysticism(s,q,{location:t.location,context,mysticismUse:{law:z.law,site:x.subject,mode:'manifestation',focus:1}});
   if(p?.reason)return p;out.mysticism=p;
  }else if(x.system==='godhood'){
   if(context.seconds<5)return {reason:'creation-native-duration'};
   const z=s.divineDomains[x.subject];
   p=prepareGodhood(s,q,{location:t.location,context,godhoodUse:{law:z.law,domain:x.subject,mode:'anchor'}});
   if(p?.reason)return p;out.godhood=p;
  }
 }
 return out;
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
  if(!rec(v)||v.receipt!==works[0].receipt||v.application!==p.application)return false;
  if(p.system==='martial')return only(v,['receipt','application','technique','vital'])&&v.technique===p.subject&&int(v.vital,1,Number.MAX_SAFE_INTEGER)&&r.techniqueUse?.technique===v.technique&&r.techniqueUse.vitalDelta===-v.vital;
  if(p.system==='soul')return only(v,['receipt','application','su'])&&int(v.su,1,Number.MAX_SAFE_INTEGER)&&r.soulUse?.suDelta===-v.su;
  if(p.system==='dimensional')return only(v,['receipt','application','sru','strain'])&&int(v.sru,1,Number.MAX_SAFE_INTEGER)&&int(v.strain,0,Number.MAX_SAFE_INTEGER)&&r.dimensional?.kind==='weave'&&r.dimensional.sruDelta===-v.sru&&r.dimensional.strainDelta===v.strain;
  if(p.system==='transmutation')return only(v,['receipt','application','gcu','metabolic','strain'])&&int(v.gcu,1,Number.MAX_SAFE_INTEGER)&&int(v.metabolic,1,Number.MAX_SAFE_INTEGER)&&int(v.strain,0,Number.MAX_SAFE_INTEGER)&&r.transmutation?.kind==='cellular'&&r.transmutation.gcuDelta===-v.gcu&&r.transmutation.metabolicDelta===-v.metabolic&&r.transmutation.strainDelta===v.strain;
  if(p.system==='covenant')return only(v,['receipt','application','pact','cru'])&&v.pact===p.subject&&int(v.cru,1,Number.MAX_SAFE_INTEGER)&&r.covenant?.kind==='channel-harmony'&&r.covenant.pact===v.pact&&r.covenant.manifestation===p.application&&r.covenant.cruDelta===-v.cru;
  if(p.system==='mysticism')return only(v,['receipt','application','site','charge'])&&v.site===p.subject&&int(v.charge,1,Number.MAX_SAFE_INTEGER)&&r.mysticism?.kind==='use-manifestation'&&r.mysticism.chargeSpent===v.charge;
  if(p.system==='godhood')return only(v,['receipt','application','domain','deu'])&&v.domain===p.subject&&int(v.deu,1,Number.MAX_SAFE_INTEGER)&&r.godhood?.kind==='use-anchor'&&r.godhood.deuSpent===v.deu;
  if(!int(v.mana,p.system==='arcane'?1:0,Number.MAX_SAFE_INTEGER))return false;
  if(p.system==='arcane')return only(v,['receipt','spell','application','mana',...(p.manifestation?['manifestation']:[])])&&v.spell===p.subject&&r.spellUse?.spell===v.spell&&r.spellUse.manaDelta===-v.mana&&(!p.manifestation||v.manifestation===p.manifestation&&r.spellUse.manifestation===p.manifestation);
  return only(v,['receipt','site','application','mana','charge','wear',...(p.manifestation==='network'?['donor','donorCharge','donorWear']:[])])&&s.runicSites?.[v.site]?.pattern===p.subject&&int(v.charge,0,Number.MAX_SAFE_INTEGER)&&int(v.wear,1,Number.MAX_SAFE_INTEGER)&&r.runeUse?.site===v.site&&r.runeUse.manaDelta===-v.mana&&r.runeUse.chargeDelta===-v.charge&&r.runeUse.integrityDelta===-v.wear&&(!p.manifestation||typeof v.donor==='string'&&v.donor===r.runeUse.donor&&int(v.donorCharge,1,Number.MAX_SAFE_INTEGER)&&v.donorCharge===-r.runeUse.donorChargeDelta&&v.donorWear===1&&r.runeUse.donorIntegrityDelta===-v.donorWear);
 });
}
