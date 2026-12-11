import {scopeContains,scopeLeaves,terrainCondition,changeTerrain,terrainImpact,worldAnnihilated,annihilateWorld} from './world-scope.mjs';
import {applyManaBarrier} from './arcane-refinement.mjs';
import {protectTerrainDominion} from './dimensional-advanced.mjs';
import {protectRunicTerrain} from './runic.mjs';
import {arcaneLayers,arcaneLayer,arcaneLayerSuppressed} from './arcane-world-layer.mjs';
import {arcaneManifestationPresence,arcaneManifestationDuration,arcaneManifestationActivationCost,validManifestationMaturity} from './arcane-advanced.mjs';
// Arcane apex candidates: realm-bound authority and scoped Personal Law, not unrestricted world creation.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const only=(o,ks)=>!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
export const apexKinds=['raise-world','dismiss-world','evolve-world-horizon','inscribe-world-layer','overwrite-world-layer','release-world-layer','trace-astral','bind-realm','forge-personal-law','unify-law','fracture-terrain','reconstruct-terrain','annihilate-world'];
export const apexForms=['world','astral','personal'];
export const apexConfig=()=>({worldCost:40,worldDuration:240,astralCost:20,realmCost:35,lawCost:45,unifyCost:60,worldBonus:12,personalBonus:16,astralSurcharge:8,lawEfficiency:3});
export function validateApexLaw(l){if(l.apex===undefined)return;const d=l.apex;if(!l.advanced||!only(d,Object.keys(apexConfig()))||!Object.keys(apexConfig()).every(k=>int(d[k],1,k.endsWith('Bonus')?100:1000000))||d.worldBonus<l.advanced.domainBonus||d.personalBonus<d.worldBonus)throw Error('invalid arcane apex law');}
const realm=(s,k)=>own(s.world?.entities,k)&&s.world.entities[k].kind==='realm';
const knows=(s,a,k)=>own(s.world?.facts,k)&&s.actors[a].knowledge.includes(k);
const integrated=(s,m,k)=>own(s.arcaneSpells,k)&&s.arcaneSpells[k].law===m.law&&m.spells[k]?.proven&&m.advanced?.integrated?.includes(k)?s.arcaneSpells[k]:null;
// Authorship is established by the existing original formula and native proof.
const authored=(s,a,id)=>typeof id==='string'&&id.startsWith('original-spell-')&&s.world?.entities?.[id]?.links.some(x=>x.kind==='actor'&&x.id===a)&&knows(s,a,s.arcaneSpells[id]?.manual);
const timed=(s,v,seconds=0)=>!!v&&v.until>s.time&&v.until-s.time>=seconds;
const local=(s,a,v,seconds=0)=>timed(s,v,seconds)&&s.actors[a].location===v.location;
// Personal Worlds retain their authored Domain lineage and individual formula repertoire.
export const worldApplicationTarget=p=>p.kind==='develop-application'&&p.expression?.form==='world';
const worldDesign=(s,p)=>only(p.expression,['mode','domain'])&&p.expression.mode==='world'&&typeof p.expression.domain==='string'&&s.arcaneSpells?.[p.expression.domain]?.law===p.law;
const worldAttachment=(s,p)=>only(p.expression,['mode','form','parent'])&&p.expression.mode==='application'&&p.expression.form==='world'&&typeof p.expression.parent==='string'&&p.subject!==p.expression.parent&&s.arcaneSpells?.[p.expression.parent]?.law===p.law;
const compatible=(s,a,l,m,root,id,metrics)=>{const r=integrated(s,m,root),p=integrated(s,m,id);return !!(r&&p&&!p.sustained&&authored(s,a,id)&&metrics(l,p).complexity>=17&&r.components.some(k=>l.principles[k].kind==='essence'&&p.components.includes(k)));};
const worldLineage=(s,a,l,m,id,domain,metrics)=>{const d=m.advanced?.personalDomains?.[domain],r=integrated(s,m,id),p=integrated(s,m,domain);return !!(l.refinementLaw&&r&&p&&!r.sustained&&authored(s,a,id)&&d?.witnessed?.includes(domain)&&m.advanced.domainProofs?.includes(domain)&&metrics(l,r).complexity>=17&&r.components.some(k=>l.principles[k].kind==='essence'&&p.components.includes(k)));};
const worldMembers=(id,x)=>[id,...(x.applications??[])];
// An astral link is not itself a second World. A learned horizon binds
// one demonstrated member circuit to the existing mapped destination.
const horizonDesign=(s,p)=>only(p.expression,['spell','realm'])&&s.arcaneSpells[p.expression.spell]?.law===p.law&&realm(s,p.expression.realm);
const horizonEligible=(s,m,id,x,h,metrics)=>!!(h&&m.circle>=18&&m.apex?.bond&&m.apex.link?.location===h.realm&&worldMembers(id,x).includes(h.spell)&&x.witnessed.includes(id)&&x.witnessed.includes(h.spell)&&x.astralWitnessed?.includes(h.spell)&&m.apex.astralProofs?.includes(h.spell)&&s.arcaneSpells[h.spell]?.components.includes('astral')&&s.arcaneSpells[h.spell].components.includes('shape')&&metrics(s.arcaneLaws[m.law],s.arcaneSpells[h.spell]).applications.includes('move'));
const named=(x,n)=>typeof x==='string'&&x.trim().length>0&&x.length<=n;
const layerDesign=(l,x)=>only(x,['name','appearance','essence','form'])&&named(x.name,80)&&named(x.appearance,240)&&l.principles[x.essence]?.kind==='essence'&&arcaneLayers.includes(x.form);
const layerSpec=x=>({name:x.name,appearance:x.appearance,essence:x.essence,form:x.form});
const layerProof=(s,id,x,essence)=>x.witnessed.includes(id)&&s.arcaneSpells[id].components.includes(essence)&&x.witnessed.some(k=>k!==id&&s.arcaneSpells[k]?.components.includes(essence));
const overwriteDesign=(s,p)=>only(p.expression,['owner','spell'])&&typeof p.expression.owner==='string'&&s.arcane?.[p.expression.owner]?.law===p.law&&s.arcaneSpells[p.expression.spell]?.law===p.law;
const disclosed=(s,a,b)=>Object.entries(s.world?.facts??{}).some(([id,f])=>knows(s,a,id)&&s.world.entities[f.entityId]?.links?.some(link=>link.kind==='actor'&&link.id===b));

const pure=t=>only(t,['location','progress','context','arcaneUse'])&&t.context?.cost===0&&t.context.requiresKnowledge?.length>0&&t.context.successFacts?.length>0&&!t.arcaneUse.field;
const validCondition=(s,v,application)=>only(v,['region','minimumPressure'])&&s.worldScopes?.[v.region]?.kind==='region'&&int(v.minimumPressure,1,100)&&['heat','move'].includes(application);
export function validateApexTarget(s,l,p){if(p.kind==='evolve-world-horizon'){if(!l.apex||!l.refinementLaw||!only(p,['law','kind','seconds','dc','subject','expression'])||p.seconds<8||s.arcaneSpells[p.subject]?.law!==p.law||!horizonDesign(s,p))throw Error('invalid World horizon evolution');return;}if(p.kind==='release-world-layer'){if(!l.apex||!l.refinementLaw||!only(p,['law','kind','seconds','dc','subject'])||p.seconds<3||s.arcaneSpells[p.subject]?.law!==p.law)throw Error('invalid World layer release');return;}if(['inscribe-world-layer','overwrite-world-layer'].includes(p.kind)){if(!l.apex||!l.refinementLaw||!only(p,['law','kind','seconds','dc','subject','expression'])||p.seconds<6||s.arcaneSpells[p.subject]?.law!==p.law||!(p.kind==='inscribe-world-layer'?layerDesign(l,p.expression):overwriteDesign(s,p)))throw Error('invalid personal World layer action');return;}if(p.kind==='dismiss-world'){if(!l.apex||!l.refinementLaw||!only(p,['law','kind','seconds','dc','subject'])||p.seconds<3||s.arcaneSpells?.[p.subject]?.law!==p.law)throw Error('invalid World dismissal');return;}if(worldApplicationTarget(p)){if(!l.apex||!l.refinementLaw||!worldAttachment(s,p)||s.arcaneSpells?.[p.subject]?.law!==p.law||!only(p,['law','kind','seconds','dc','subject','expression']))throw Error('invalid personal World application');return;}if(own(p,'expression')&&(p.kind!=='raise-world'||!l.refinementLaw||!worldDesign(s,p)))throw Error('invalid personal World design');if(own(p,'condition')&&(p.kind!=='forge-personal-law'||!l.refinementLaw||!validCondition(s,p.condition,p.application)))throw Error('invalid conditional personal law');if(['fracture-terrain','reconstruct-terrain','annihilate-world'].includes(p.kind)){const spell=s.arcaneSpells?.[p.subject],scope=s.worldScopes?.[p.scope],application=p.application;if(!l.apex||!only(p,['law','kind','seconds','dc','subject','scope','application','manifestation'])||own(p,'manifestation')&&!(p.manifestation==='world'&&l.refinementLaw||p.manifestation==='domain'&&p.kind==='reconstruct-terrain'&&scope?.kind==='region')||spell?.law!==p.law||spell.sustained||!scope||p.seconds<12||(p.kind==='annihilate-world'&&scope.kind!=='world')||!(p.kind!=='reconstruct-terrain'?['heat','move'].includes(application):application==='move')||!spell.components.some(k=>l.principles[k].applications?.includes(application)))throw Error('invalid geographical arcane action');return;}
 if(own(p,'scope')||own(p,'manifestation')||!l.apex||own(p,'effort')||(p.kind==='trace-astral'?(!own(s.world?.facts,p.subject)||own(p,'application')):!own(s.arcaneSpells,p.subject)||s.arcaneSpells[p.subject].law!==p.law|| (p.kind==='forge-personal-law'?typeof p.application!=='string'||!s.arcaneSpells[p.subject].components.some(k=>l.principles[k].applications?.includes(p.application)):own(p,'application'))))throw Error('invalid arcane apex target');}
export function validateApexState(s,a,l,m,metrics){const d=m.apex;if(d===undefined){if(m.circle>=16)throw Error('missing arcane apex evidence');return;}if(!l.apex||!only(d,['world','link','worldProofs','astralProofs','bond','personal','personalProofs','unified','personalWorlds']))throw Error('invalid arcane apex state');const w=d.world,check=(k,min)=>{const p=integrated(s,m,k);return !!p&&metrics(l,p).complexity>=min;};if(!only(w,['spell','location','until','signature','overwritten'])||m.circle<15||!m.open.includes('formation-16')||!realm(s,w.location)||!check(w.spell,17)||!int(w.until,1,Number.MAX_SAFE_INTEGER)||w.until-s.time>arcaneManifestationDuration(m,l,'world',w.signature))throw Error('invalid arcane world manifestation');
 if(own(d,'personalWorlds')){if(!only(d.personalWorlds,Object.keys(s.arcaneSpells))||!Object.keys(d.personalWorlds).length)throw Error('invalid personal Worlds');for(const [id,x] of Object.entries(d.personalWorlds)){if(!only(x,['domain','witnessed','applications','layerLaw','maturation','astralWitnessed','horizon'])||!validManifestationMaturity(m,'world',id,x)||!worldLineage(s,a,l,m,id,x.domain,metrics)||!Array.isArray(x.witnessed)||new Set(x.witnessed).size!==x.witnessed.length||!x.witnessed.every(k=>worldMembers(id,x).includes(k)&&d.worldProofs?.includes(k))||own(x,'applications')&&(!Array.isArray(x.applications)||!x.applications.length||new Set(x.applications).size!==x.applications.length||!x.witnessed.includes(id)||!x.applications.every(k=>k!==id&&compatible(s,a,l,m,id,k,metrics))))throw Error('invalid personal World identity');if(own(x,'astralWitnessed')&&(!Array.isArray(x.astralWitnessed)||!x.astralWitnessed.length||new Set(x.astralWitnessed).size!==x.astralWitnessed.length||!x.astralWitnessed.every(k=>x.witnessed.includes(k)&&d.astralProofs?.includes(k))))throw Error('invalid personal World astral evidence');if(own(x,'horizon')&&(!horizonDesign(s,{law:m.law,expression:x.horizon})||!horizonEligible(s,m,id,x,x.horizon,metrics)))throw Error('invalid personal World horizon');if(own(x,'layerLaw')&&(!only(x.layerLaw,['name','appearance','essence','form','uses'])||!layerDesign(l,layerSpec(x.layerLaw))||!layerProof(s,id,x,x.layerLaw.essence)||!int(x.layerLaw.uses,0,Number.MAX_SAFE_INTEGER)))throw Error('invalid personal World layer law');}}
 if(own(w,'signature')&&(w.signature!==w.spell||!d.personalWorlds?.[w.signature])||d.personalWorlds?.[w.spell]&&w.signature!==w.spell)throw Error('invalid active personal World');
 if(own(w,'overwritten')){const x=w.overwritten,rule=d.personalWorlds?.[w.signature]?.layerLaw;if(!rule?.uses||!only(x,['owner','form','spell','until'])||x.owner===a||s.arcane?.[x.owner]?.law!==m.law||x.form!==rule.form||s.arcaneSpells[x.spell]?.law!==m.law||!s.arcaneSpells[x.spell].components.includes(rule.essence)||!int(x.until,1,Number.MAX_SAFE_INTEGER))throw Error('invalid overwritten Arcane layer');}
 if(own(d,'link')&&(!only(d.link,['fact','location'])||m.circle<16||!m.open.includes('formation-17')||!knows(s,a,d.link.fact)||!realm(s,d.link.location)||d.link.location===w.location||s.world.facts[d.link.fact].entityId!==d.link.location))throw Error('invalid arcane astral link');
 for(const [key,c,min] of [['worldProofs',15,17],['astralProofs',16,18],['personalProofs',18,20]])if(own(d,key)&&(!Array.isArray(d[key])||!d[key].length||new Set(d[key]).size!==d[key].length||m.circle<c||!d[key].every(k=>check(k,min))||(key==='astralProofs'&&!d.link)||(key==='personalProofs'&&(!d.personal||!d[key].every(k=>metrics(l,s.arcaneSpells[k]).applications.includes(d.personal.application))))))throw Error('invalid arcane apex proof');
 if(own(d,'bond')&&(m.circle<17||!m.open.includes('formation-18')||!d.astralProofs?.length||!check(d.bond,19)))throw Error('invalid arcane realm binding');
 if(own(d,'personal')&&(!only(d.personal,['spell','application','condition'])||m.circle<18||!m.open.includes('formation-19')||!d.bond||!check(d.personal.spell,20)||!metrics(l,s.arcaneSpells[d.personal.spell]).applications.includes(d.personal.application)||own(d.personal,'condition')&&(!l.refinementLaw||!validCondition(s,d.personal.condition,d.personal.application)||!authored(s,a,d.personal.spell)||!s.arcaneSpells[d.personal.spell].components.includes('shape')||!knows(s,a,s.worldScopes[d.personal.condition.region].fact))))throw Error('invalid arcane personal law');
 if(own(d,'unified')&&(m.circle<19||!m.open.includes('formation-20')||!d.personalProofs?.length||!check(d.unified,21)||!metrics(l,s.arcaneSpells[d.unified]).applications.includes(d.personal.application)))throw Error('invalid arcane unified law');}
export function prepareApex(s,a,l,m,p,metrics){const d=m.apex??{},w=d.world,c=l.apex,k=p.kind,bad={reason:'arcane-capability'},location=s.actors[a].location,sp=integrated(s,m,p.subject),complexity=sp?metrics(l,sp).complexity:0;
 if(k==='evolve-world-horizon'){
  const x=d.personalWorlds?.[p.subject];if(s.embodiedAscension!==true||!x||x.horizon||w?.signature!==p.subject||!local(s,a,w,p.seconds)||!horizonDesign(s,p)||!horizonEligible(s,m,p.subject,x,p.expression,metrics)||m.stability<Math.ceil(l.stability/2))return bad;
  return {cost:c.realmCost+c.lawCost+metrics(l,s.arcaneSpells[p.expression.spell]).mu};
 }
 if(k==='release-world-layer')return s.embodiedAscension===true&&l.refinementLaw&&w?.signature===p.subject&&w.overwritten&&local(s,a,w,p.seconds)?{cost:2}:bad;
 if(k==='inscribe-world-layer'){
  const x=d.personalWorlds?.[p.subject];if(s.embodiedAscension!==true||!x||w?.signature!==p.subject||!local(s,a,w,p.seconds)||x.layerLaw||!layerDesign(l,p.expression)||!layerProof(s,p.subject,x,p.expression.essence))return bad;
  return {cost:c.lawCost+metrics(l,sp).mu};
 }
 if(k==='overwrite-world-layer'){
  const rule=d.personalWorlds?.[p.subject]?.layerLaw,x=p.expression,other=s.arcane?.[x.owner],target=s.actors[x.owner],formula=s.arcaneSpells[x.spell],v=arcaneLayer(s,x.owner,rule?.form,x.spell,p.seconds+1);
  if(s.embodiedAscension!==true||!rule||rule.uses===Number.MAX_SAFE_INTEGER||w?.signature!==p.subject||!local(s,a,w,p.seconds+1)||x.owner===a||other?.law!==m.law||target?.location!==location||!disclosed(s,a,x.owner)||!formula?.manual||!knows(s,a,formula.manual)||!formula.components.includes(rule.essence)||!v||arcaneLayerSuppressed(s,x.owner,rule.form,v))return bad;
  return {cost:c.lawCost+metrics(l,formula).mu,opposition:other.circle};
 }
 if(k==='dismiss-world')return s.embodiedAscension===true&&l.refinementLaw&&w?.signature===p.subject&&d.personalWorlds?.[p.subject]&&local(s,a,w,p.seconds)?{cost:2}:bad;
 if(worldApplicationTarget(p)){const x=p.expression,root=d.personalWorlds?.[x.parent];if(s.embodiedAscension!==true||m.circle<15||!worldAttachment(s,p)||!root?.witnessed.includes(x.parent)||worldMembers(x.parent,root).includes(p.subject)||!compatible(s,a,l,m,x.parent,p.subject,metrics))return bad;return {cost:l.advanced.integrationCost};}
 if(k==='raise-world'){
  if(m.circle<15||!realm(s,location)||!m.open.includes('formation-16')||!(local(s,a,m.advanced?.domain,p.seconds)&&!arcaneLayerSuppressed(s,a,'domain',m.advanced?.domain)||m.circle>=18&&d.bond&&w?.location===location)||complexity<17||w&&(w.location!==location||timed(s,w))||s.time>Number.MAX_SAFE_INTEGER-p.seconds-arcaneManifestationDuration(m,l,'world',p.subject))return bad;
  // A previously demonstrated World may be re-expressed through an
  // individually invented, integrated circuit. Keep its established
  // applications and law; the prior World must have ended.
  if(w&&w.spell!==p.subject){
   const previous=metrics(l,s.arcaneSpells[w.spell]).applications,next=metrics(l,sp).applications;
   if(m.circle<16||!d.worldProofs?.length||!authored(s,a,p.subject)||sp.sustained||!previous.every(x=>next.includes(x))||d.personal&&!next.includes(d.personal.application)||!local(s,a,m.advanced?.domain,p.seconds)||arcaneLayerSuppressed(s,a,'domain',m.advanced?.domain)||!m.advanced.domainProofs?.includes(m.advanced.domain.spell)||!metrics(l,s.arcaneSpells[m.advanced.domain.spell]).applications.every(x=>next.includes(x)))return bad;
  }
  const prior=d.personalWorlds?.[p.subject];
  if(prior&&(!local(s,a,m.advanced?.domain,p.seconds)||arcaneLayerSuppressed(s,a,'domain',m.advanced?.domain)||m.advanced.domain.signature!==prior.domain)&&!(m.circle>=18&&d.bond&&w?.location===location))return bad;
  if(p.expression){const domain=p.expression.domain;if(s.embodiedAscension!==true||!worldDesign(s,p)||!worldLineage(s,a,l,m,p.subject,domain,metrics)||prior&&prior.domain!==domain||!prior&&(!local(s,a,m.advanced?.domain,p.seconds)||arcaneLayerSuppressed(s,a,'domain',m.advanced?.domain)||m.advanced.domain.signature!==domain))return bad;return {cost:arcaneManifestationActivationCost(m,'world',p.subject,c.worldCost+(!prior?metrics(l,sp).mu:0))};}
  return {cost:arcaneManifestationActivationCost(m,'world',p.subject,c.worldCost)};
 }
 // An individually realised Domain can reconstruct existing local
 // physical terrain before the practitioner attains realm-wide authority.
 // The persistent result uses the existing geography owner, not a new
 // magical terrain or healing registry. No living habitat is generated.
 if(k==='reconstruct-terrain'&&p.manifestation==='domain'){
  const scope=s.worldScopes?.[p.scope],v=m.advanced?.domain;
  const personal=m.advanced?.personalDomains?.[v?.signature];
  const member=personal?personal.witnessed.includes(v.signature)&&personal.witnessed.includes(p.subject)&&[v.signature,personal.secondary,...(personal.applications??[])].includes(p.subject):v?.spell===p.subject;
  if(s.embodiedAscension!==true||m.circle<15||scope?.kind!=='region'||!sp||sp.sustained||complexity<16||!authored(s,a,p.subject)||!local(s,a,v,p.seconds)||arcaneLayerSuppressed(s,a,'domain',v)||!member||!m.advanced.domainProofs?.includes(p.subject)||!sp.components.includes('shape')||!metrics(l,sp).applications.includes('move')||!scopeContains(s,p.scope,location)||!knows(s,a,scope.fact)||worldAnnihilated(s,p.scope)||terrainCondition(s,p.scope)>=100)return bad;
  const presence=personal?arcaneManifestationPresence(s,a,m,p.seconds,sp,false,'domain'):null;
  const energy=metrics(l,sp).mu,base=energy*complexity,output=presence?Math.floor(base*(100+presence.outputPercent)/100):base,cost=4*energy;
  if(!Number.isSafeInteger(cost)||!Number.isSafeInteger(output)||Math.floor(output/(8+scope.resistance))<1)return bad;
  return {cost,geography:{scope:p.scope,repair:true,output,regions:[p.scope],manifestation:'domain',...(personal?{personalDomain:v.signature}:{}),...(presence?{presence}:{})}};
 }
 if(!local(s,a,w,p.seconds))return bad;
 if(['fracture-terrain','reconstruct-terrain','annihilate-world'].includes(k)){
  const repair=k==='reconstruct-terrain',annihilation=k==='annihilate-world',scope=s.worldScopes?.[p.scope],minimum=annihilation||scope?.kind==='realm'?20:scope?.kind==='world'?19:18;
  const personal=d.personalWorlds?.[w.signature],horizon=personal?.horizon;
  // Only the exact mapped destination region is reachable by the evolved
  // constructive circuit. No remote destruction, teleportation or free reach.
  const remote=repair&&p.manifestation==='world'&&scope?.kind==='region'&&horizon?.spell===p.subject&&horizon.realm===d.link?.location&&knows(s,a,d.link.fact)&&scopeContains(s,p.scope,horizon.realm)&&!scopeContains(s,p.scope,location);
  if(s.embodiedAscension!==true||!scope||!d.bond||m.circle<minimum||!sp||sp.sustained||complexity<minimum||!metrics(l,sp).applications.includes(p.application)||!knows(s,a,scope.fact)||!scopeContains(s,p.scope,location)&&!remote||!repair&&(d.personal?.application!==p.application||minimum===20&&!d.unified)||repair&&!sp.components.includes('shape'))return bad;
  // A chosen personal World is a distinct realised architecture. Its
  // own witnessed repertoire defines which formula can express the
  // geographic operation. Ordinary unexpressed apex work is unchanged.
  if(p.manifestation==='world'&&(!personal?.witnessed.includes(w.signature)||!personal.witnessed.includes(p.subject)||!worldMembers(w.signature,personal).includes(p.subject)))return bad;
  const leaves=scopeLeaves(s,p.scope),regions=leaves.filter(j=>!worldAnnihilated(s,j)&&knows(s,a,s.worldScopes[j].fact)&&(annihilation||(repair?terrainCondition(s,j)<100:terrainCondition(s,j)>0)));
  if(!regions.length||annihilation&&(scope.kind!=='world'||regions.length!==leaves.length||d.unified!==p.subject))return bad;
  const energy=metrics(l,sp).mu,base=energy*complexity*(annihilation?2:1),cost=(annihilation?8:4)*energy*regions.length+(remote?c.astralSurcharge:0);
  // Explicit personal World operations carry the same actually active,
  // matched manifestation reinforcement as ordinary Arcane delivery.
  // The regional defence owners still oppose the resulting real output.
  const presence=p.manifestation==='world'?arcaneManifestationPresence(s,a,m,p.seconds,sp,false,'world'):null;
  const output=presence?.form==='world'&&presence.foundation===w.signature?Math.floor(base*(100+presence.outputPercent)/100):base;
  // Material annihilation must overcome the complete actual world structure.
  if(annihilation&&regions.some(j=>Math.floor(output/(8+s.worldScopes[j].resistance))<200+20*scope.resistance))return bad;
  if(!Number.isSafeInteger(cost)||!Number.isSafeInteger(output))return bad;
  return {cost,geography:{scope:p.scope,repair,output,regions,...(remote?{horizon:horizon.realm}:{}),...(p.manifestation==='world'?{manifestation:'world',personalWorld:w.signature,...(presence?.form==='world'?{presence}: {})}:{}),...(annihilation?{annihilation:true}:{})}};
 }
 if(k==='trace-astral'){const destination=s.world.facts[p.subject]?.entityId;if(m.circle<16||d.link||!m.open.includes('formation-17')||!knows(s,a,p.subject)||!realm(s,destination)||destination===w.location)return bad;return {cost:c.astralCost};}
 if(k==='bind-realm'){if(m.circle<17||d.bond||!d.astralProofs?.length||!m.open.includes('formation-18')||complexity<19)return bad;return {cost:c.realmCost};}
 if(k==='forge-personal-law'){if(m.circle<18||!d.bond||d.personal||!m.open.includes('formation-19')||complexity<20||!metrics(l,sp).applications.includes(p.application)||!metrics(l,s.arcaneSpells[w.spell]).applications.includes(p.application))return bad;if(p.condition){const region=p.condition.region;if(s.embodiedAscension!==true||!authored(s,a,p.subject)||sp.sustained||!sp.components.includes('shape')||!scopeContains(s,region,location)||!knows(s,a,s.worldScopes[region].fact)||worldAnnihilated(s,region))return bad;return {cost:c.lawCost+metrics(l,sp).mu};}return {cost:c.lawCost};}
 if(m.circle<19||!d.personalProofs?.length||d.unified||!m.open.includes('formation-20')||complexity<21||!metrics(l,sp).applications.includes(d.personal.application))return bad;return {cost:c.unifyCost};}
// A personal law reacts only to a real matching regional contact. It
// pays from the owner's existing shared mana, not from another ward pool.
// Pressure is already converted by the attacking discipline's own law.
export function protectPersonalTerrain(s,attacker,region,amount,channel){
 const defences=[];for(const [owner,m] of Object.entries(s.arcane??{}).sort(([a],[b])=>a.localeCompare(b))){
  const actor=s.actors[owner],l=s.arcaneLaws[m.law],law=m.apex?.personal,c=law?.condition,spell=s.arcaneSpells?.[law?.spell];
  if(owner===attacker||s.embodiedAscension!==true||!l?.refinementLaw||m.circle<18||!m.stability||!actor?.living?.health.hp||s.lifecycles?.[owner]?.death||!c||c.region!==region||amount<c.minimumPressure||channel!==(law.application==='move'?'kinetic':'magical')||!local(s,owner,m.apex.world)||!scopeContains(s,region,actor.location)||!m.apex.personalProofs?.includes(law.spell)||!authored(s,owner,law.spell))continue;
  const unit=channel==='kinetic'?10:4,capacity=Math.floor(spell.components.length*2*m.stability/l.stability),absorbed=Math.min(amount,capacity,Math.floor(actor.mana/unit));
  if(absorbed<=0)continue;actor.mana-=absorbed*unit;amount-=absorbed;defences.push({region,owner,absorbed,manaSpent:absorbed*unit,personalLaw:law.spell,channel});
 }
 return {amount,defences};
}
export function applyApex(s,a,l,m,p,geography){
 if(geography){const changes=[],defences=[],contacts=[],structural=geography.annihilation===true;let breached=0;for(const region of geography.regions){let output=geography.output;if(!geography.repair){
  // Only an independently active local Arcane world can extend its paid
  // existing magical barrier to regional protection. Debit its real mana.
  for(const [owner,peer] of Object.entries(s.arcane??{}).sort(([a],[b])=>a.localeCompare(b))){if(owner===a||peer.circle<18||!peer.apex?.bond||!local(s,owner,peer.apex.world)||!scopeContains(s,region,s.actors[owner].location)||!output)continue;
   const response=applyManaBarrier(s,owner,{combatImpact:true,regionalProtection:true},{onSuccess:{damage:output,damageKind:'magical'}},true);if(response.report){output=response.plan.onSuccess.damage;defences.push({region,owner,...response.report});}
  }}
  const amount=Math.floor(output/(8+s.worldScopes[region].resistance));
  if(geography.repair){const change=changeTerrain(s,region,amount);if(change?.change)changes.push(change);}
  else {const conditional=protectPersonalTerrain(s,a,region,amount,'magical'),defended=protectTerrainDominion(s,a,region,conditional.amount,structural),formed=protectRunicTerrain(s,a,region,defended.amount,structural);defences.push(...conditional.defences,...defended.defences,...formed.defences);if(structural&&formed.amount>=200+20*s.worldScopes[geography.scope].resistance)breached++;const impact=terrainImpact(s,region,formed.amount,output,'magical',structural);if(impact){changes.push(impact.change);contacts.push(impact.contact);}}
 }const annihilated=structural&&breached===geography.regions.length&&annihilateWorld(s,geography.scope);return {scope:geography.scope,kind:p.kind,changes,defences,contacts,...(geography.manifestation?{manifestation:geography.manifestation,spell:p.subject}:{}),...(geography.personalWorld?{personalWorld:geography.personalWorld}:{}),...(geography.horizon?{horizon:geography.horizon}:{}),...(geography.personalDomain?{personalDomain:geography.personalDomain}:{}),...(geography.presence?{presence:geography.presence,preparedOutputPerRegion:geography.output}:{}),...(structural?{annihilated:!!annihilated,regions:geography.regions}: {})};}
 const d=m.apex??={};if(p.kind==='evolve-world-horizon'){d.personalWorlds[p.subject].horizon=structuredClone(p.expression);return;}if(p.kind==='release-world-layer'){delete d.world.overwritten;return;}if(p.kind==='inscribe-world-layer'){d.personalWorlds[p.subject].layerLaw={...structuredClone(p.expression),uses:0};return;}if(p.kind==='overwrite-world-layer'){const rule=d.personalWorlds[p.subject].layerLaw,x=p.expression,v=arcaneLayer(s,x.owner,rule.form,x.spell);d.world.overwritten={owner:x.owner,spell:x.spell,form:rule.form,until:v.until};rule.uses++;return;}if(worldApplicationTarget(p)){(d.personalWorlds[p.expression.parent].applications??=[]).push(p.subject);return;}switch(p.kind){case 'dismiss-world':d.world.until=s.time;break;case 'raise-world':if(p.expression)(d.personalWorlds??={})[p.subject]??={domain:p.expression.domain,witnessed:[]};d.world={spell:p.subject,location:s.actors[a].location,until:s.time+arcaneManifestationDuration(m,l,'world',p.subject),...(d.personalWorlds?.[p.subject]?{signature:p.subject}:{})};break;case 'trace-astral':d.link={fact:p.subject,location:s.world.facts[p.subject].entityId};break;case 'bind-realm':d.bond=p.subject;break;case 'forge-personal-law':d.personal={spell:p.subject,application:p.application,...(p.condition?{condition:structuredClone(p.condition)}:{})};break;case 'unify-law':d.unified=p.subject;}}
export function apexEvidence(s,l,m,c,metrics,eligible){const d=m.apex??{},has=ids=>!!ids?.length&&ids.some(k=>{const p=integrated(s,m,k);return p&&metrics(l,p).complexity>=c+1&&eligible(l,{...m,circle:c-1},p);});switch(c){case 16:return has(d.worldProofs);case 17:return has(d.astralProofs);case 18:return has(d.bond?[d.bond]:[]);case 19:return has(d.personalProofs);case 20:return has(d.unified?[d.unified]:[]);default:return false;}}
export function validateApexAccess(p,t){if(t.arcaneUse.manifestation==='astral'&&(!pure(t)||p.sustained))throw Error('invalid astral arcane use');}
export function remoteArcaneAction(s,q,t){const a=q.actorId,m=s.arcane?.[a],d=m?.apex,r=t.arcaneUse;if(q.intent!=='attempt'||r?.manifestation!=='astral'||!m||m.circle<16||!m.stability||!d?.link||!local(s,a,d.world,t.context?.seconds)||!pure(t)||t.location!==d.link.location||!knows(s,a,d.link.fact)||!t.context.requiresKnowledge.includes(d.link.fact)||!integrated(s,m,r.spell)||s.arcaneSpells[r.spell].sustained)return false;return true;}
export function apexUse(s,a,l,m,p,t,use,metrics){const r=t.arcaneUse,k=r.manifestation,d=m.apex,c=l.apex;if(!apexForms.includes(k))return use;const w=d?.world,bad={reason:'arcane-capability'};if(!c||!local(s,a,w,t.context.seconds)||!integrated(s,m,r.spell))return bad;const personal=d.personalWorlds?.[w.signature];if(k==='world'&&personal){if(!worldMembers(w.signature,personal).includes(r.spell)||!metrics(l,p).applications.includes(r.application))return bad;}else if(!metrics(l,s.arcaneSpells[w.spell]).applications.includes(r.application))return bad;
 if(k==='astral'&&!remoteArcaneAction(s,{actorId:a,intent:'attempt'},t))return bad;
 if(k==='personal'&&(m.circle<18||!d.personal||d.personal.application!==r.application))return bad;
 const cost=k==='astral'?use.cost+c.astralSurcharge:k==='personal'&&m.circle>=20&&d.unified?Math.max(1,use.cost-c.lawEfficiency):use.cost;return {...use,cost,modifier:Math.max(use.modifier,k==='personal'?c.personalBonus:c.worldBonus),manifestation:k,...(personal&&(k==='world'||k==='astral'&&personal.witnessed.includes(r.spell)&&worldMembers(w.signature,personal).includes(r.spell))?{personalWorld:w.signature}:{})};}
export function recordApexUse(s,l,m,p,metrics){if(!apexForms.includes(p.manifestation))return;const d=m.apex,complexity=metrics(l,s.arcaneSpells[p.spell]).complexity,k=p.manifestation==='world'&&complexity>=17?'worldProofs':p.manifestation==='astral'&&complexity>=18?'astralProofs':p.manifestation==='personal'&&complexity>=20?'personalProofs':null;if(k&&!(d[k]??=[]).includes(p.spell))d[k].push(p.spell);if(k==='worldProofs'&&p.personalWorld){const x=d.personalWorlds[p.personalWorld];if(!x.witnessed.includes(p.spell))x.witnessed.push(p.spell);}if(k==='astralProofs'&&p.personalWorld){const x=d.personalWorlds[p.personalWorld];if(!(x.astralWitnessed??=[]).includes(p.spell))x.astralWitnessed.push(p.spell);}}
export function apexView(s,a,m){return m.apex?{apex:{...structuredClone(m.apex),world:{...m.apex.world,active:local(s,a,m.apex.world)}}}:{};}
