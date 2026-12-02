// Guild fieldwork uses existing careers, inventory, payment, knowledge and
// combat. No separate quest ledger, experience pool or encounter simulator.
import {beastSenseSignal} from './beast-utility.mjs';
import {prepareTravel} from './travel-law.mjs';
import {managedBreedingReady} from './families.mjs';
import {wildlifeRelocation} from './world-scope.mjs';
export const guild='guild-adventurers';
export const license={profession:'adventuring',qualification:'field-license'};
export const advancedLicense={profession:'adventuring',qualification:'hazard-license'};
export const hunterKits={
 'resonance-flare':{name:'Resonance Flare',channel:'magical',damage:24,cost:4,price:5,qualification:'hazard-license',families:['elemental','mimic']},
 'spirit-seal':{name:'Spirit Seal',channel:'spiritual',damage:24,cost:4,price:6,qualification:'hazard-license',families:['undead','spirit-beast']},
 'hardened-bolt':{name:'Hardened Bolt',channel:'kinetic',damage:28,cost:2,price:3,qualification:'field-license',families:['basilisk','manticore','leviathan']}
};
const has=(a,q)=>a.career?.adventuring?.qualifications.includes(q)===true;
const member=(s,a)=>!!s.organisations?.[guild]?.members[a];
export function validateHuntContract(s,t){
 const p=t.goods,h=p.huntContract;if(h===undefined)return;
 const animal=s.actors[h?.actor],trophy=s.targets[h?.trophy]?.goods;
 if(!h||Object.keys(h).some(k=>!['actor','trophy','qualification'].includes(k))||p.kind!=='sell'||p.vendor!==guild||p.quantity!==1||p.uses>1||!animal?.wildlife||!animal.wildlife.aggressive||!trophy||trophy.carcass?.actor!==h.actor||trophy.item!==p.item||!['field-license','hazard-license'].includes(h.qualification)||!s.economy.professions.adventuring?.qualifications.includes(h.qualification))throw Error('invalid hunt contract');
}
// The action journal records only actual positive damage in a co-located
// accepted party. An invitation, an attempted miss or mere presence is not
// combat contribution. No additional kill ledger or loot owner.
export function recordHuntContribution(s,q,t,result){
 const c=result.combat,animal=s.actors[c?.opponent];
 // A cover must actually absorb damage, or an opening must be consumed
 // by a landed damaging strike. Establishing an unused stance earns nothing.
 const support=c?.coordination,cover=support?.cover,opening=support?.opening;
 if(result.success===true&&c?.kind==='strike'&&c.hit===true&&t.context?.actorId===q.actorId&&t.combat?.opponent===c.opponent){
  const evidence=[];
  for(const [kind,provider,beneficiary,creature,amount] of [
   ['cover',cover,c.opponent,q.actorId,support?.absorbed],
   ['opening',opening,q.actorId,c.opponent,c.damage]
  ]){
   if(!provider||!Number.isSafeInteger(amount)||amount<=0||!s.actors[creature]?.wildlife?.aggressive)continue;
   const agreements=partyAgreements(s,provider).filter(p=>p.rewardShare>0&&[p.leader,p.companion].includes(beneficiary)&&provider!==beneficiary&&together(s,p)&&s.actors[provider].location===t.location&&s.actors[creature].location===t.location).map(p=>p.id);
   if(agreements.length)evidence.push({kind,actor:provider,beneficiary,creature,target:q.targetId,agreements});
  }
  if(evidence.length)result.huntSupport=evidence;
 }
 if(result.success!==true||c?.kind!=='strike'||c.hit!==true||!Number.isSafeInteger(c.damage)||c.damage<=0||!animal?.wildlife?.aggressive||t.context?.actorId!==q.actorId||t.combat?.opponent!==c.opponent)return;
 const agreements=partyAgreements(s,q.actorId).filter(p=>p.rewardShare>0&&together(s,p)&&s.actors[q.actorId].location===t.location&&animal.location===t.location).map(p=>p.id);
 if(agreements.length)result.huntContribution={actor:q.actorId,target:q.targetId,creature:c.opponent,agreements};
}
function huntEvidence(s,receipt,p,actor,creature,death){
 const r=receipt?.result,x=r?.huntContribution,c=r?.combat,t=s.targets[x?.target];
 return r?.status==='committed'&&r.success===true&&r.revision>p.revision&&r.revision<=death.revision&&x?.actor===actor&&x.creature===creature&&x.agreements?.includes(p.id)&&t?.context?.actorId===actor&&t.combat?.opponent===creature&&c?.kind==='strike'&&c.opponent===creature&&c.hit===true&&Number.isSafeInteger(c.damage)&&c.damage>0;
}
function huntSupportEvidence(s,receipt,p,actor,creature,death){
 const r=receipt?.result,c=r?.combat;
 if(r?.status!=='committed'||r.success!==true||r.revision<=p.revision||r.revision>death.revision||c?.kind!=='strike'||c.hit!==true)return false;
 return (r.huntSupport??[]).some(x=>{
  if(x.actor!==actor||x.beneficiary!==p.companion||x.creature!==creature||!x.agreements?.includes(p.id))return false;
  const t=s.targets[x.target],b=t?.combat;
  if(b?.kind!=='strike'||b.opponent!==c.opponent)return false;
  return x.kind==='cover'?c.coordination?.cover===actor&&Number.isSafeInteger(c.coordination.absorbed)&&c.coordination.absorbed>0&&t.context?.actorId===creature&&b.opponent===p.companion:x.kind==='opening'&&c.coordination?.opening===actor&&Number.isSafeInteger(c.damage)&&c.damage>0&&t.context?.actorId===p.companion&&b.opponent===creature;
 });
}
// Solo recovery remains unchanged. Cooperative recovery requires a
// companion's fatal strike and actual damage or consumed support.
export function cooperativeHunt(s,leader,creature){
 const death=s.lifecycles?.[creature]?.death,t=s.targets[death?.targetId],killer=t?.context?.actorId;
 if(!death||!killer||killer===leader||t.combat?.kind!=='strike'||t.combat.opponent!==creature||t.combat.fatal!==true)return;
 const p=partyAgreements(s,leader).find(p=>p.leader===leader&&p.companion===killer&&p.rewardShare>0&&p.revision<death.revision);
 if(!p)return;
 const entries=Object.entries(s.history??{});
 const finish=entries.find(([,h])=>h.result?.revision===death.revision&&h.result?.combat?.fatal===true&&h.result?.huntContribution?.target===death.targetId&&huntEvidence(s,h,p,killer,creature,death));
 const contribution=entries.find(([,h])=>h.result?.revision<death.revision&&huntEvidence(s,h,p,leader,creature,death)||huntSupportEvidence(s,h,p,leader,creature,death));
 return finish&&contribution?{agreement:p.id,leader,killer,contribution:contribution[0],finish:finish[0]}:undefined;
}
export function prepareHuntContract(s,q,t){
 const h=t.goods.huntContract;if(!h)return null;
 const a=s.actors[q.actorId],death=s.lifecycles[h.actor]?.death,strike=s.targets[death?.targetId];
 if(!member(s,q.actorId)||!has(a,h.qualification))return {reason:'hunt-license'};
 if(!death||strike?.combat?.opponent!==h.actor||strike.combat.fatal!==true||s.targets[h.trophy].goods.uses!==0)return {reason:'hunt-evidence'};
 let cooperative;
 if(strike.context?.actorId!==q.actorId){
  cooperative=cooperativeHunt(s,q.actorId,h.actor);
  if(!cooperative||s.actors[cooperative.killer].location!==a.location||!Object.values(s.history??{}).some(h0=>{const r=h0.result,x=r?.inventory?.cooperativeHunt;return r?.success===true&&r.revision>death.revision&&r.inventory?.carcass===h.actor&&x?.agreement===cooperative.agreement&&x.leader===q.actorId&&x.contribution===cooperative.contribution&&x.finish===cooperative.finish;}))return {reason:'hunt-evidence'};
 }
 if(cooperative){const p=partyEntry(s,cooperative.agreement),balance=s.economy.balances[cooperative.killer],share=portion(t.goods.price,p.rewardShare);if(!Number.isSafeInteger(balance)||!Number.isSafeInteger(balance+share))return {reason:'overflow'};}
 return {actor:q.actorId,target:q.targetId,creature:h.actor,qualification:h.qualification,...(cooperative?{cooperative}: {})};
}
export function validateHuntReport(s,t){
 const p=t.profession;if(p.huntReport===undefined)return;
 const contract=s.targets[p.huntReport]?.goods?.huntContract;
 if(!contract||p.kind!=='work'||p.profession!=='adventuring'||p.employer!==guild||p.uses>1||!p.requiresQualifications.includes(contract.qualification)||t.location!==s.targets[p.huntReport].location)throw Error('invalid hunt report');
}
export function prepareHuntReport(s,q,t){
 const target=t.profession.huntReport;if(target===undefined)return null;
 if(!member(s,q.actorId)||!Object.values(s.history).some(x=>x.result?.status==='committed'&&x.result.success===true&&x.result.inventory?.huntContract?.actor===q.actorId&&x.result.inventory.huntContract.target===target))return {reason:'hunt-report-evidence'};
 return {target};
}
// A posted survey contract pays for field evidence, not a travel right.
// Site reports preserve their sample rule. Aperture reports use an actual
// personal survey receipt and need no manufactured physical trophy.
const apertureReport=(s,r)=>!!s.targets[r?.survey]?.context?.riftSurvey;
const surveyed=(s,actor,target,after=-1)=>Object.values(s.history??{}).some(h=>{const x=h.result;return x?.success===true&&x.revision>after&&x.discovery?.survey?.actor===actor&&x.discovery.survey.target===target;});
export function validateSurveyReport(s,t){
 const p=t.profession,r=p.surveyReport;if(r===undefined)return;
 const survey=s.targets[r?.survey],item=s.goods?.items[r?.sample];
 if(!r||Object.keys(r).some(k=>!['survey','sample','collection','companion','agreement','wageShare','feeShare'].includes(k))||p.kind!=='work'||p.profession!=='adventuring'||p.uses>1||!p.requiresSkills.includes('fieldcraft')||!survey?.context?.sharedSurvey||!survey.context.successFacts.length)throw Error('invalid survey report');
 const aperture=apertureReport(s,r);
 if(aperture){if(Object.hasOwn(r,'sample')||Object.hasOwn(r,'collection')||!survey.context.riftSurvey)throw Error('invalid aperture report');}
 else if(!survey.context.siteSurvey||survey.location===t.location||item?.kind!=='material')throw Error('invalid survey report');
 // A site-specific collection target can establish a local material's
 // provenance when its existing material profile names the region rather
 // than the location ID. Preserve the original frontier mineral rule.
 if(Object.hasOwn(r,'collection')){
  const source=s.targets[r.collection],g=source?.goods;
  if(source?.location!==survey.location||g?.kind!=='gather'||g.item!==r.sample||!g.harvest||s.wildSpecies?.[g.harvest.species]?.family!=='plant'||!survey.context.successFacts.includes(s.wildSpecies[g.harvest.species].fact)||p.employer!==guild||!p.requiresQualifications.includes('field-license')||t.affiliation?.id!==guild)throw Error('invalid survey collection');
 }else if(!aperture&&item.material?.origin!==survey.location)throw Error('invalid survey report');
 const joint=['companion','agreement','wageShare','feeShare'].some(k=>Object.hasOwn(r,k));
 if(joint){const a=s.targets[r.agreement]?.social,report=Object.keys(s.targets).find(k=>s.targets[k]===t);
  if(!a||a.kind!=='expedition-agreement'||a.report!==report||a.npc!==r.companion||!s.actors[a.leader]?.living||a.leader===a.npc||!Object.hasOwn(s.economy.balances,r.companion)||!Number.isSafeInteger(r.wageShare)||r.wageShare<=0||r.wageShare>=p.wage||!Number.isSafeInteger(r.feeShare)||r.feeShare<0||r.feeShare>p.fee)throw Error('invalid cooperative survey terms');
 }
}
// The existing action journal records explicit agreement identity and
// survey contribution. Retain the original memory evidence for old saves;
// no parallel party membership, contract balance or shared inventory.
export function expeditionDecision(s,agreementId){
 const p=s.targets[agreementId]?.social;
 if(p?.kind!=='expedition-agreement')return;
 const legacy=s.actors[p.npc].agency.memory.filter(e=>e.actorId===p.leader&&e.targetId===agreementId&&e.intent==='interact').at(-1);
 let latest=legacy;
 for(const h of Object.values(s.history??{})){
  const r=h.result,x=r?.social?.expeditionRecord;
  if(r?.success===true&&x?.agreement===agreementId&&x.leader===p.leader&&x.companion===p.npc&&['accepted','declined','withdrawn'].includes(r.social.outcome)&&(!latest||r.revision>=latest.revision))latest={revision:r.revision,time:x.time,actorId:p.leader,targetId:agreementId,intent:'interact',outcome:r.social.outcome};
 }
 return latest;
}
export function expeditionWithdrawalWilling(s,agreementId){
 const p=s.targets[agreementId]?.social;
 if(p?.kind!=='expedition-agreement'||expeditionDecision(s,agreementId)?.outcome!=='accepted'||!s.targets[p.report].profession.uses)return false;
 const a=s.actors[p.npc],leader=s.actors[p.leader],r=a.agency.relationships[p.leader],h=a.living.health;
 return a.location===leader.location&&h.hp>0&&leader.living.health.hp>0&&(h.hp*2<h.maxHp||(r?.trust??0)-(r?.resentment??0)<-20);
}
const activePerson=(s,a)=>!!s.actors[a]?.living?.health.hp&&!s.lifecycles?.[a]?.death&&!s.reincarnations?.[a];
function willingFieldwork(s,a,leader){
 const x=s.actors[a],n=x.agency,r=n.relationships[leader],h=x.living.health;
 return activePerson(s,a)&&h.hp*2>=h.maxHp&&(r?.trust??0)-(r?.resentment??0)>=-20&&n.personality.ambition+n.personality.diligence>=100&&x.career?.adventuring?.skills.includes('fieldcraft');
}
// Accepted terms create a candidate for independent fieldwork, not an
// obligation to travel, fight or spend resources regardless of danger.
export function expeditionGoals(s,actorId,allowSurvey=true){
 const a=s.actors[actorId];if(!a?.agency)return [];
 const goals=partyGoals(s,actorId,allowSurvey);
 for(const [agreementId,t] of Object.entries(s.targets)){
  const p=t.social;if(p?.kind!=='expedition-agreement'||p.npc!==actorId)continue;
  if(expeditionWithdrawalWilling(s,agreementId)){
   goals.push({id:agreementId,source:'expedition',targetId:agreementId,intent:'interact',motive:'survival',priority:100,repeat:false,done:false});continue;
  }
  const job=s.targets[p.report],r=job?.profession?.surveyReport,targetId=r?.survey,survey=s.targets[targetId],c=survey?.context;
  if(!allowSurvey||!job?.profession.uses||expeditionDecision(s,agreementId)?.outcome!=='accepted'||!willingFieldwork(s,actorId,p.leader)||!c?.sharedSurvey||survey.secret||survey.opportunity||!c.requiresKnowledge.every(k=>a.knowledge.includes(k))||c.successFacts.every(k=>a.knowledge.includes(k)))continue;
  goals.push({id:'fieldwork-'+agreementId,source:'expedition',targetId,intent:'attempt',motive:'duty',priority:83,repeat:false,done:false});
 }
 return goals;
}
export function localExpeditionOptions(s,actorId){
 const a=s.actors[actorId],out=[];
 if(!a.living?.health.hp)return out;
 for(const [targetId,t] of Object.entries(s.targets)){
  const p=t.social;if(p?.kind!=='expedition-agreement'||![p.leader,p.npc].includes(actorId)||t.secret||t.opportunity)continue;
  const leader=p.leader===actorId,other=leader?p.npc:p.leader,b=s.actors[other],job=s.targets[p.report],r=job.profession.surveyReport,decision=expeditionDecision(s,targetId);
  const completed=Object.values(s.history??{}).find(h=>h.result?.success===true&&h.result.occupation?.surveyReport?.agreement===targetId&&h.result.occupation.surveyReport.leader===p.leader&&h.result.occupation.surveyReport.companion===p.npc);
  if(completed){const receipt=completed.result.occupation;out.push({targetId,companion:p.npc,name:b.living.name,role:leader?'leader':'companion',status:'completed',wageShare:r.wageShare,feeShare:r.feeShare,personalCoinDelta:leader?receipt.coinDelta:receipt.companionCoinDelta});continue;}
  if(b.location!==a.location||!activePerson(s,other)||!job.profession.uses||(!decision&&(!leader||a.location!==job.location)))continue;
  out.push({targetId,companion:p.npc,name:b.living.name,role:leader?'leader':'companion',status:decision?.outcome??'available',wageShare:r.wageShare,feeShare:r.feeShare,...(leader&&a.location===job.location?(!decision?{intent:'interact'}:decision.outcome==='accepted'?{intent:'interact',inputs:{purpose:'withdraw-expedition',utterance:'I withdraw from our expedition agreement.'}}:{}):{})});
 }
 return out;
}
export function prepareSurveyReport(s,q,t){
 const r=t.profession.surveyReport;if(!r)return null;
 const a=s.actors[q.actorId],survey=s.targets[r.survey];
 const aperture=apertureReport(s,r);
 if(!survey.context.successFacts.every(k=>a.knowledge.includes(k))||(aperture?!surveyed(s,q.actorId,r.survey):!(s.goods?.stocks?.[q.actorId]?.[r.sample]>0)))return {reason:'survey-report-evidence'};
 if(r.companion){
  const b=s.actors[r.companion],agreement=s.targets[r.agreement].social;
  const acceptance=expeditionDecision(s,r.agreement);
  const after=acceptance?.revision??Number.MAX_SAFE_INTEGER;
  const contribution=surveyed(s,r.companion,r.survey,after)||(!aperture&&b.agency.memory.some(e=>e.actorId===r.companion&&e.targetId===r.survey&&e.intent==='attempt'&&e.outcome==='success'&&e.revision>after));
  if(agreement.leader!==q.actorId||acceptance?.outcome!=='accepted'||!contribution||!activePerson(s,r.companion)||b.location!==t.location||!survey.context.successFacts.every(k=>b.knowledge.includes(k)))return {reason:'expedition-agreement'};
  if(s.economy.balances[r.companion]<r.feeShare)return {reason:'funds'};
  if(s.economy.balances[r.companion]-r.feeShare>Number.MAX_SAFE_INTEGER-r.wageShare)return {reason:'overflow'};
  return {survey:r.survey,...(aperture?{rift:survey.context.riftSurvey}:{sample:r.sample}),companion:r.companion,wageShare:r.wageShare,feeShare:r.feeShare,agreement:r.agreement,leader:q.actorId,...(r.collection?{collection:r.collection}:{})};
 }
 return {survey:r.survey,...(aperture?{rift:survey.context.riftSurvey}:{sample:r.sample}),...(r.collection?{collection:r.collection}:{})};
}
export function validateHunterCounter(s,t){
 const key=t.combat.hunterKit;if(key===undefined)return;
 const k=Object.hasOwn(hunterKits,key)?hunterKits[key]:undefined,w=s.actors[t.combat.opponent]?.wildlife;
 if(!k||!w||!k.families.includes(s.wildSpecies[w.species]?.family)||s.goods?.items[key]?.kind!=='hunter-kit'||t.combat.kind!=='strike'||t.combat.damage!==k.damage||t.combat.damageKind!==k.channel||t.context.cost!==k.cost||t.combat.weapon||t.combat.scaling||t.combat.naturalForm||t.combat.injury||t.context.seconds!==5||!t.combat.repeatable||!t.context.requiresKnowledge.includes(s.wildSpecies[w.species].fact))throw Error('invalid hunter counter');
}
export function prepareHunterCounter(s,q,t){
 const key=t.combat.hunterKit;if(key===undefined)return null;
 const kit=hunterKits[key],a=s.actors[q.actorId];
 if(!member(s,q.actorId)||!has(a,kit.qualification))return {reason:'hunt-license'};
 if(!(s.goods.stocks[q.actorId]?.[key]>0))return {reason:'hunter-kit-unavailable'};
 return {item:key,name:kit.name,channel:kit.channel};
}
export function spendHunterCounter(s,a,plan){
 if(!plan)return null;const stock=s.goods.stocks[a],key=plan.item;stock[key]--;if(!stock[key])delete stock[key];return {...plan,consumed:1};
}
export function adventurerProfession(){return {skills:['fieldcraft','monster-lore'],qualifications:['field-license','hazard-license'],levels:[{cp:0,title:'Recruit'},{cp:4,title:'Licensed Adventurer',recognition:{qualifications:['field-license']}},{cp:12,title:'Hazard Specialist',recognition:{qualifications:['hazard-license'],mastery:{'monster-lore':20}}},{cp:30,title:'Veteran Hunter',recognition:{qualifications:['hazard-license'],reputation:25}}]};}
export function adventurerFoundation(h){
 const {batch,entity,link}=h,b=batch(),store='adventurer-outfitter',loc='dravaryn-capital';
 b.entities[store]=entity('shop','Guild Field Outfitter','Finite stocks of mundane bolts and prepared one-use resonance devices.',[link('entity',guild),link('entity',loc)]);
 b.accounts.push(store);b.stocks[store]={};b.items={};
 for(const [id,k] of Object.entries(hunterKits)){b.items[id]={name:k.name,kind:'hunter-kit'};b.stocks[store][id]=20;b.targets['buy-'+id]={location:loc,progress:0,goods:{kind:'buy',cost:0,seconds:60,dc:0,uses:20,item:id,quantity:1,vendor:store,price:k.price}};}
 const prof=(kind,extra)=>({location:loc,progress:0,profession:{kind,profession:'adventuring',minimumCP:0,cost:1,seconds:600,dc:1,cp:0,uses:100,requiresSkills:[],requiresQualifications:[],wage:0,fee:0,employer:guild,reputation:0,...extra}});
 b.targets['adventurer-fieldcraft']=prof('apprentice',{skill:'fieldcraft',cp:1,development:{skills:['fieldcraft'],challenge:40}});
 b.targets['adventurer-monster-lore']=prof('apprentice',{skill:'monster-lore',cp:1,development:{skills:['monster-lore'],challenge:45}});
 b.targets['adventurer-field-license']=prof('qualify',{minimumCP:2,requiresSkills:['fieldcraft','monster-lore'],qualification:'field-license',fee:1,seconds:1200});
 b.targets['adventurer-hazard-license']=prof('qualify',{minimumCP:6,requiresSkills:['fieldcraft','monster-lore'],requiresQualifications:['field-license'],minimumMastery:{'monster-lore':20},qualification:'hazard-license',fee:2,seconds:1800});
 b.targets['adventurer-survey-duty']=prof('work',{minimumCP:2,requiresSkills:['fieldcraft'],requiresQualifications:['field-license'],cp:1,wage:2,reputation:1,seconds:3600,development:{skills:['fieldcraft'],challenge:45}});
 return b;
}
export function installHuntWork(b,x,attack){
 const {key,actor,kingdom,species,place}=x,capital=kingdom+'-capital',spFact='fact-'+species;
 const qualification=x.legendary||['elemental','undead','mimic'].includes(x.family)?'hazard-license':'field-license';
 if(x.material){const target=key+'-contract';b.targets[target].goods.huntContract={actor,trophy:key+'-trophy',qualification};
 b.targets[key+'-report']={location:capital,progress:0,profession:{kind:'work',profession:'adventuring',minimumCP:0,cost:1,seconds:600,dc:1,cp:x.legendary?8:4,uses:1,requiresSkills:['monster-lore'],requiresQualifications:[qualification],wage:0,fee:0,employer:guild,reputation:x.legendary?10:4,development:{skills:['monster-lore'],challenge:x.legendary?80:50},huntReport:target}};}
 for(const [id,k] of Object.entries(hunterKits))if(k.families.includes(x.family)){
 const t=attack('a',actor,k.damage,[spFact]);t.context.cost=k.cost;t.combat.damageKind=k.channel;t.combat.hunterKit=id;t.combat.requires=['grip'];b.targets[key+'-counter-'+id]=t;}
}

// Open travelling parties use the same social receipt and expedition goal
// owners. No shared inventory, automatic transport or permanent allegiance.
export function partyEntry(s,id){
 const r=s.history?.[id]?.result,p=r?.social?.party;
 return r?.success===true&&p?.kind==='accepted'&&p.id===id&&p.revision===r.revision?p:undefined;
}
export function partyAgreements(s,a){
 const active=[],ended=new Set();
 for(const [id,h] of Object.entries(s.history??{})){
  const p=h.result?.social?.party;if(h.result?.success!==true||!p||![p.leader,p.companion].includes(a))continue;
  if(p.kind==='accepted'&&p.id===id&&p.revision===h.result.revision){
   if(p.supersedes!==undefined){
    // A voluntary enduring bond replaces the same pair's active ordinary
    // agreement. Historical receipts stay intact; no duplicate party slot.
    const prior=partyEntry(s,p.supersedes);
    if(!prior||prior.beastBond||!p.beastBond||prior.leader!==p.leader||prior.companion!==p.companion||prior.revision>=p.revision||ended.has(prior.id)||!active.some(x=>x.id===prior.id))continue;
    ended.add(prior.id);
   }
   active.push(p);
  }
  else if(p.kind==='left'){const entry=partyEntry(s,p.id);if(entry?.leader===p.leader&&entry.companion===p.companion&&h.result.revision>entry.revision&&[p.leader,p.companion].includes(p.by))ended.add(p.id);}
 }
 return active.filter(p=>!ended.has(p.id)&&activePerson(s,p.leader)&&activePerson(s,p.companion));
}
function partyWithdrawalWilling(s,p){
 const a=s.actors[p.companion],r=a.agency.relationships[p.leader],h=a.living.health;
 return !p.beastBond&&h.hp*2<h.maxHp||(r?.trust??0)-(r?.resentment??0)<-20||!!a.wildlife&&((r?.trust??0)-(r?.resentment??0)<20||(r?.fear??0)>40);
}
export function partyActive(s,id){
 const p=partyEntry(s,id);
 return p&&partyAgreements(s,p.leader).some(x=>x.id===id)?p:undefined;
}
export function partyCanSupport(s,id){
 const p=partyActive(s,id);
 return p&&!partyWithdrawalWilling(s,p)&&(!p.beastBond||s.actors[p.companion].living.health.hp*2>=s.actors[p.companion].living.health.maxHp)?p:undefined;
}
// Existing accepted relationships prevent ordinary predatory targeting of
// a companion. This is not immunity from retaliation or a control transfer.
export function beastCompanionTruce(s,a,other){
 if(!s.actors[a]?.wildlife)return false;
 return partyAgreements(s,a).some(p=>p.companion===a&&p.leader===other&&!partyWithdrawalWilling(s,p));
}
// Licensed fieldworkers may judge a proposed professional collaboration by
// earned guild reputation as well as personal history. This is not friendship,
// does not modify trust, and never overrides hostility, health or commitments.
function fieldConfidence(s,leader,companion){
 const c=s.actors[leader]?.career?.adventuring,b=s.actors[companion];
 return member(s,leader)&&member(s,companion)&&has(s.actors[leader],'field-license')&&b.career?.adventuring?.skills.includes('fieldcraft')&&(c?.reputation??0)>=2?45:0;
}
export function preparePartyDialogue(s,q,npcId,disposition,seconds){
 const p=q.inputs,a=q.actorId,b=s.actors[npcId];
 if(!['invite-party','bond-beast','leave-party','share-party-expense','read-beast-signals','request-mount','request-combat-mount','plan-beast-breeding'].includes(p?.purpose))return null;
 const reply=(outcome,text,party)=>({outcome,...(party?{party}:{}),dialogue:{speaker:a,npc:npcId,utterance:p.utterance,purpose:p.purpose,...(text?{reply:text}:{})}});
 if(p.purpose==='plan-beast-breeding'){
  const other=s.actors[p.partner],law=s.wildSpecies?.[b.wildlife?.species]?.breeding;
  if(!law||!trainedInterpreter(s.actors[a])||!other?.wildlife||!managedBreedingReady(s,npcId,p.partner,law)||s.actors[a].location!==law.nursery)return {reason:'breeding-capability'};
  const willing=partyAgreements(s,a).some(x=>x.beastBond&&x.leader===a&&x.companion===npcId&&partyCanSupport(s,x.id));
  if(!willing||disposition<55||(b.agency.relationships[a]?.fear??0)>15)return reply('declined');
  if(s.time>Number.MAX_SAFE_INTEGER-seconds)return {reason:'overflow'};
  return {...reply('accepted'),beastBreeding:{trainer:a,parent:npcId,partner:p.partner,nursery:law.nursery,species:b.wildlife.species,at:s.time+seconds}};
 }
 if(['request-mount','request-combat-mount'].includes(p.purpose)){
  const bond=partyAgreements(s,a).find(x=>x.beastBond&&x.leader===a&&x.companion===npcId);
  if(!bond||!trainedInterpreter(s.actors[a]))return {reason:'mount-capability'};
  const tactical=p.purpose==='request-combat-mount';
  const plan=tactical?combatMountFeasibility(s,a,bond,p.route):mountFeasibility(s,a,bond,p.route);
  if(plan.reason||tactical&&(disposition<45||(b.agency.relationships[a]?.fear??0)>20))return reply('declined');
  if(s.time>Number.MAX_SAFE_INTEGER-seconds-120)return {reason:'overflow'};
  return {...reply('accepted'),mount:{agreement:bond.id,beast:npcId,rider:a,route:p.route,expiresAt:s.time+seconds+120,...(tactical?{mode:'combat'}:{})}};
 }
 if(p.purpose==='read-beast-signals'){
  const bond=partyAgreements(s,a).find(x=>x.beastBond&&x.leader===a&&x.companion===npcId);
  if(!bond||!together(s,bond)||!trainedInterpreter(s.actors[a]))return {reason:'beast-sense-capability'};
  const topic=partyCanSupport(s,bond.id)&&beastSenseSignal(s,npcId,a);
  return topic?{...reply('shared'),topic}:reply('declined');
 }
 if(p.purpose==='share-party-expense'){
  // The companion may voluntarily pay their own already documented share.
  // Never allow this path to debit the leader or imply the leader consented.
  if(a===npcId){
   const x=partyAgreements(s,a).find(x=>x.id===p.agreement&&x.companion===a&&x.targetId===q.targetId);
   const expense=x&&partyExpenseClaim(s,x,p.receipt);
   if(!expense||expense.from!==a||!together(s,x))return {reason:'party-expense'};
   if(!willingPartyExpense(s,x,expense))return {reason:'party-expense-funds'};
   return {outcome:'accepted',dialogue:{speaker:a,npc:x.leader,utterance:p.utterance,purpose:p.purpose},support:{from:a,to:x.leader,amount:expense.amount,partyExpense:{agreement:x.id,receipt:p.receipt}}};
  }
  const x=partyAgreements(s,a).find(x=>x.id===p.agreement&&x.leader===a&&x.companion===npcId&&x.targetId===q.targetId);
  const expense=x&&partyExpenseClaim(s,x,p.receipt);
  if(!expense||s.actors[a].location!==b.location)return {reason:'party-expense'};
  const balances=s.economy?.balances,from=expense.from,to=expense.to,amount=expense.amount;
  if(p.npcDecision!==undefined&&from!==npcId)return {reason:'unsupported'};
  if(from===npcId&&(!(p.npcDecision??(!partyWithdrawalWilling(s,x)&&disposition>=20&&b.agency.personality.diligence+b.agency.personality.compassion>=70))||!Number.isSafeInteger(balances?.[from])||balances[from]-amount<(b.agency.livelihood?.coinReserve??0)))return reply('declined','I cannot contribute to that expense now.');
  if(!Number.isSafeInteger(balances?.[from])||!Number.isSafeInteger(balances?.[to])||balances[from]<amount||!Number.isSafeInteger(balances[to]+amount))return {reason:'party-expense-funds'};
  return {...reply('accepted','Our agreed share of the field expense is settled.'),support:{from,to,amount,partyExpense:{agreement:x.id,receipt:p.receipt}}};
 }
 if(p.purpose==='leave-party'){
  const x=partyAgreements(s,a).find(x=>x.id===p.agreement&&x.companion===npcId&&x.targetId===q.targetId);
  if(!x)return {reason:'party-agreement'};
  return reply('withdrawn',a===npcId||b.wildlife?undefined:'Then our travelling agreement ends.',{...x,kind:'left',by:a});
 }
 if(a===npcId||!activePerson(s,a)||!activePerson(s,npcId)||s.actors[a].living.origin!=='mortal'||s.actors[a].wildlife||!b.wildlife&&b.living.origin!=='mortal'||s.actors[a].location!==b.location)return {reason:'party-capability'};
 if(p.purpose==='bond-beast'&&(!b.wildlife||!s.actors[a].career?.['beast-training']?.skills.includes('handling')))return {reason:'beast-bond-capability'};
 const existing=partyAgreements(s,npcId),prior=p.purpose==='bond-beast'&&b.wildlife&&existing.length===1&&existing[0].leader===a&&existing[0].companion===npcId&&!existing[0].beastBond?existing[0]:null;
 if(partyAgreements(s,a).some(x=>x.companion===a)||existing.length&&!prior)return reply('declined',b.wildlife?undefined:'I already have a travelling commitment.');
 const terms={rewardShare:p.rewardShare??0,expenseShare:p.expenseShare??0};
 const active=partyAgreements(s,a).filter(x=>x.leader===a);
 if(['rewardShare','expenseShare'].some(k=>active.reduce((sum,x)=>sum+(x[k]??0),0)+terms[k]>100))return {reason:'party-terms'};
 if((terms.rewardShare||terms.expenseShare)&&![a,npcId].every(id=>Number.isSafeInteger(s.economy?.balances?.[id])))return {reason:'party-account'};
 const n=b.agency,person=n.personality,h=b.living.health;
 // A familiar beast can voluntarily accompany a person within its existing
 // habitat. This is nonverbal cooperation, not ownership or a native bond.
 if(b.wildlife){
  if(p.npcDecision!==undefined)return {reason:'unsupported'};
  if(terms.rewardShare||terms.expenseShare)return {reason:'party-terms'};
  const r=n.relationships[a];
  if(disposition<40+Math.floor(person.caution/4)||(r?.fear??0)>20||h.hp*2<h.maxHp)return reply('declined');
  return reply('accepted',undefined,{kind:'accepted',id:q.requestId,revision:s.revision+1,leader:a,companion:npcId,targetId:q.targetId,...(p.purpose==='bond-beast'?{beastBond:true,...(prior?{supersedes:prior.id}:{})}:{})});
 }
 if(!(p.npcDecision??(disposition>=-20&&disposition+fieldConfidence(s,a,npcId)>=25+Math.floor(person.caution/4)&&person.ambition+person.diligence>=100))||h.hp*2<h.maxHp)return reply('declined','I am not willing to travel with you.');
 return reply('accepted','We can travel together, but my decisions and belongings remain my own.',{kind:'accepted',id:q.requestId,revision:s.revision+1,leader:a,companion:npcId,targetId:q.targetId,...(terms.rewardShare||terms.expenseShare?terms:{})});
}
// Only companions actually present at a leader's movement or combat contact
// can receive the existing NPC memory observation. No remote tracking.
export function partyWitnesses(s,leader){
 return partyAgreements(s,leader).filter(p=>p.leader===leader&&s.actors[p.companion].location===s.actors[leader].location&&!s.actors[p.companion].living.health.injuries.some(i=>i.blocks?.includes('perception'))).map(p=>p.companion);
}
function partyGoals(s,a,allowTravel){
 const actor=s.actors[a],n=actor.agency,out=[];
 for(const p of partyAgreements(s,a)){
  if(p.companion!==a)continue;
  if(partyWithdrawalWilling(s,p)){
   out.push({id:p.id,source:'expedition',targetId:p.targetId,intent:'interact',inputs:{purpose:'leave-party',agreement:p.id,utterance:'I am leaving this travelling agreement.'},motive:'survival',priority:100,repeat:false,done:false});continue;
  }
  // An accepted travelling agreement does not suppress personal work or
  // growth goals. Paying a known actual debt competes with those goals.
  if(together(s,p)&&s.targets[p.targetId]?.location===actor.location){
   for(const receipt of Object.keys(s.history??{})){
    const expense=partyExpenseClaim(s,p,receipt);
    if(!expense||expense.from!==a||!willingPartyExpense(s,p,expense))continue;
    out.push({id:'expense-'+receipt,source:'expedition',targetId:p.targetId,intent:'interact',inputs:{purpose:'share-party-expense',agreement:p.id,receipt,utterance:'Here is my agreed share of the field expense.'},motive:'duty',priority:88,repeat:false,done:false});
    break;
   }
  }
  // A paid, successful local coaching session can invite one independent
  // native trial. The normal planner still checks anatomy, proof, cost and
  // health; a cue does not award evidence or compel an attempt.
  if(actor.wildlife&&partyCanSupport(s,p.id)&&together(s,p)&&n.personality.ambition+n.personality.diligence>=70){
   const cue=Object.values(s.history??{}).findLast(h=>{
    const r=h.result,x=r?.occupation?.beastTraining;
    return r?.success===true&&r.revision>p.revision&&x?.actor===a&&x.trainer===p.leader&&x.trial&&s.targets[x.trial]?.location===actor.location;
   })?.result;
   const trial=cue?.occupation.beastTraining.trial;
   const r=n.relationships[p.leader];
   if(trial&&(r?.fear??0)<=20&&!n.memory.some(m=>m.actorId===a&&m.targetId===trial&&m.revision>cue.revision)&&!actor.living.evidence?.some(e=>e.kind==='demonstrate'&&e.targetId===trial))
    out.push({id:trial,source:'expedition',targetId:trial,intent:'demonstrate',motive:'growth',priority:90,repeat:false,done:false});
  }
  if(!allowTravel||p.beastBond&&!partyCanSupport(s,p.id))continue;
  const m=n.memory.findLast(e=>e.actorId===p.leader&&e.outcome==='party-departure'&&e.revision>p.revision);
  if(!m||n.memory.some(e=>e.actorId===a&&e.intent==='move'&&e.revision>m.revision))continue;
  const t=s.targets[m.targetId],route=t?.travel;
  // Witnessing a departure is not discovery. A concealed route may be
  // followed only when the companion already knows its actual access fact.
  if(!route||t.location!==actor.location||t.secret||route.concealed&&!route.knowledge||route.knowledge&&!actor.knowledge.includes(route.knowledge))continue;
  out.push({id:p.id,source:'expedition',targetId:m.targetId,intent:'move',motive:'duty',priority:85,repeat:false,done:false});
 }
 return out;
}
// Only the latest relevant successful provision supports one actual local
// trial. A resolved attempt, even failure, exhausts that preparation.
export function beastConditioningBonus(s,a,t){
 if(t.biologicalTrial?.actor!==a)return 0;
 const actor=s.actors[a];
 for(const p of partyAgreements(s,a)){
  if(!p.beastBond||p.companion!==a||!partyCanSupport(s,p.id)||!together(s,p))continue;
  const cue=Object.values(s.history).findLast(h=>{const r=h.result,x=r?.occupation?.beastTraining;return r?.success===true&&r.revision>p.revision&&x?.actor===a&&x.trainer===p.leader&&s.targets[x.trial]===t;})?.result;
  if(cue?.occupation.beastTraining.material&&!actor.agency.memory.some(m=>m.actorId===a&&s.targets[m.targetId]===t&&m.revision>cue.revision))return 2;
 }
 return 0;
}
const trainedInterpreter=a=>a?.career?.['beast-training']?.skills.includes('handling')&&(a.career['beast-training'].mastery?.handling??10)>=20;
// Mounted travel is an ordinary route, explicitly permitted for this leg
// by the independently willing companion. No new mount state or currency.
function mountCapability(s,rider,bond){
 const b=s.actors[bond.companion],a=s.actors[rider],p=s.wildSpecies?.[b?.wildlife?.species]?.mount;
 if(!p||!partyCanSupport(s,bond.id)||!together(s,bond)||!trainedInterpreter(a)||!b.wildlife.anatomy.includes(p.part)||b.living.health.hp<p.minimumHp||b.living.health.injuries.some(i=>i.blocks?.includes(p.part))||a.living.health.injuries.some(i=>i.blocks?.includes('grip')||i.blocks?.includes('walk'))||b.mana<p.manaCost)return {reason:'mount-capability'};
 return p;
}
function mountFeasibility(s,rider,bond,routeId){
 const b=s.actors[bond.companion],a=s.actors[rider],t=s.targets[routeId],p=mountCapability(s,rider,bond);if(p.reason)return p;
 if(!t?.travel||t.location!==a.location||t.secret||t.beastUtility||t.wildlifeInstinct||t.dimensionalGateAccess||t.travel.rift||t.travel.natural?.length||prepareTravel(a,t,s).reason||prepareTravel(b,t,s).reason)return {reason:'mount-route'};
 const relocation=wildlifeRelocation(s,bond.companion,t.travel.to);if(relocation?.reason)return relocation;
 const seconds=Number((BigInt(t.travel.seconds)*BigInt(p.secondsPercent)+99n)/100n);
 return {beast:bond.companion,cost:p.manaCost,seconds:Math.max(1,seconds),agreement:bond.id,...(relocation?{relocation}:{})};
}
// An unmounted creature follows only a witnessed departure through its
// independently selected existing NPC action.
export function prepareBondedRelocation(s,q,t){
 const a=s.actors[q.actorId],r=t.travel;
 if(!a?.wildlife||!r||t.secret||t.beastUtility||t.wildlifeInstinct||t.dimensionalGateAccess||r.rift||r.natural?.length)return {reason:'wildlife-region'};
 const bond=partyAgreements(s,q.actorId).find(p=>p.companion===q.actorId&&p.beastBond&&partyCanSupport(s,p.id)&&trainedInterpreter(s.actors[p.leader])&&s.actors[p.leader].location===r.to&&a.agency.memory.some(m=>m.actorId===p.leader&&m.targetId===q.targetId&&m.outcome==='party-departure'&&m.revision>p.revision));
 if(!bond)return {reason:'wildlife-region'};
 return wildlifeRelocation(s,q.actorId,r.to);
}
// A combat manoeuvre is a distinct, explicitly accepted local movement.
// It is not permission to attack, a permanent mount state or a control transfer.
function combatMountFeasibility(s,rider,bond,routeId){
 const a=s.actors[rider],b=s.actors[bond.companion],p=mountCapability(s,rider,bond),t=s.targets[routeId],c=t?.combat,x=a.combatCoordinates,y=b.combatCoordinates;
 if(p.reason)return p;
 if(!t||t.secret||t.location!==a.location||t.context?.actorId!==rider||c?.kind!=='reposition'||!c.repeatable||Object.keys(t).some(k=>!['location','progress','context','combat'].includes(k))||t.context.requiresKnowledge.some(k=>!a.knowledge.includes(k))||t.context.successFacts.length||!x||!y||x.x!==y.x||x.y!==y.y||x.x!==c.from.x||x.y!==c.from.y||b.living.health.injuries.some(i=>i.blocks?.some(k=>['movement',...(c.requires??[])].includes(k))))return {reason:'mount-combat-route'};
 return {beast:bond.companion,agreement:bond.id,cost:p.manaCost,seconds:Math.max(1,Math.ceil(t.context.seconds*p.secondsPercent/100))};
}
export function prepareCombatMount(s,q){
 const permission=q.inputs?.mount,r=s.history?.[permission]?.result,m=r?.social?.mount,bond=m&&partyCanSupport(s,m.agreement);
 if(r?.success!==true||r.social.outcome!=='accepted'||m?.mode!=='combat'||!bond?.beastBond||m.rider!==q.actorId||m.beast!==bond.companion||bond.leader!==q.actorId||m.route!==q.targetId||m.expiresAt<s.time||Object.values(s.history).some(h=>h.result?.combat?.mount?.permission===permission))return {reason:'mount-permission'};
 const p=combatMountFeasibility(s,q.actorId,bond,q.targetId);
 return p.reason?p:{...p,permission,expiresAt:m.expiresAt};
}
export function prepareMountedTravel(s,q){
 if(!q.inputs?.mount)return null;
 const r=s.history?.[q.inputs.mount]?.result,m=r?.social?.mount,bond=m&&partyCanSupport(s,m.agreement);
 if(r?.success!==true||r.social.outcome!=='accepted'||m?.mode||!bond?.beastBond||m.rider!==q.actorId||m.beast!==bond.companion||bond.leader!==q.actorId||m.route!==q.targetId||m.expiresAt<s.time||Object.values(s.history).some(h=>h.result?.movement?.mount?.permission===q.inputs.mount))return {reason:'mount-permission'};
 const plan=mountFeasibility(s,q.actorId,bond,q.targetId);
 return plan.reason?plan:{...plan,permission:q.inputs.mount};
}
export function partyView(s,a){
 return partyAgreements(s,a).map(p=>{
  const other=p.leader===a?p.companion:p.leader,together=s.actors[other].location===s.actors[a].location;
  return {agreement:p.id,role:p.leader===a?'leader':'companion',other,name:s.actors[other].living.name,together,...(p.beastBond?{beastBond:true,ready:!!partyCanSupport(s,p.id),...(p.leader===a&&together&&trainedInterpreter(s.actors[a])&&s.targets[p.targetId]?.location===s.actors[a].location?{senseRequest:{targetId:p.targetId,intent:'interact',inputs:{purpose:'read-beast-signals',utterance:'I watch for what my companion is trying to show me.'}}}:{})}:{}),...(p.rewardShare||p.expenseShare?{rewardShare:p.rewardShare,expenseShare:p.expenseShare}:{}),...(p.leader===a&&together?{targetId:p.targetId,intent:'interact',inputs:{purpose:'leave-party',agreement:p.id,utterance:'I am ending our travelling agreement.'}}:{})};
 });
}

// Agreed percentages are applied to actual personal guild proceeds, not
// hypothetical loot or institutional funds. Existing joint survey settlement
// remains authoritative and is never split twice.
const portion=(amount,percent)=>Number(BigInt(amount)*BigInt(percent)/100n);
const together=(s,p)=>s.actors[p.leader].location===s.actors[p.companion].location;
export function settlePartyProceeds(s,n,q,t,occupation,inventory){
 const a=q.actorId,b=n.economy?.balances;
 const source=inventory?.huntContract?inventory:t.profession?.profession==='adventuring'&&t.profession.employer===guild&&!occupation?.surveyReport?.agreement&&occupation?.companionCoinDelta===undefined?occupation:null;
 const gross=source?.coinDelta;
 if(!Number.isSafeInteger(gross)||gross<=0)return null;
 const payments=[],unpaid=[];
 for(const p of partyAgreements(s,a)){
  if(p.leader!==a||!p.rewardShare||!together(s,p))continue;
  const amount=portion(gross,p.rewardShare);if(!amount)continue;
  if(!Number.isSafeInteger(b?.[p.companion])||!Number.isSafeInteger(b[p.companion]+amount)||b[a]<amount){unpaid.push({agreement:p.id,companion:p.companion,amount,reason:'funds'});continue;}
  b[a]-=amount;b[p.companion]+=amount;payments.push({agreement:p.id,companion:p.companion,amount});
 }
 if(!payments.length&&!unpaid.length)return null;
 source.coinDelta=gross-payments.reduce((sum,p)=>sum+p.amount,0);
 return {leader:a,gross,retained:source.coinDelta,payments,...(unpaid.length?{unpaid}:{})};
}
// Only an actual personal purchase of an existing hunter kit qualifies as
// a witnessed shared field expense. Reimbursement still requires dialogue.
export function recordPartyExpense(s,q,t,inventory){
 if(t.goods?.kind!=='buy'||t.goods.institution||s.goods?.items[t.goods.item]?.kind!=='hunter-kit'||!Number.isSafeInteger(inventory?.coinDelta)||inventory.coinDelta>=0)return null;
 const agreements=partyAgreements(s,q.actorId).filter(p=>p.expenseShare&&together(s,p)).map(p=>p.id);
 return agreements.length?{payer:q.actorId,item:t.goods.item,amount:-inventory.coinDelta,agreements}:null;
}
function partyExpenseClaim(s,p,receipt){
 const r=s.history?.[receipt]?.result,x=r?.partyExpense;
 if(r?.success!==true||!x?.agreements.includes(p.id)||r.revision<=p.revision||![p.leader,p.companion].includes(x.payer))return null;
 if(Object.values(s.history).some(h=>{const a=h.result?.social?.support?.partyExpense;return h.result?.success===true&&a?.agreement===p.id&&a.receipt===receipt;}))return null;
 const amount=portion(x.amount,p.expenseShare??0);if(!amount)return null;
 return {receipt,agreement:p.id,item:x.item,amount,from:x.payer===p.leader?p.companion:p.leader,to:x.payer};
}
// Same willingness and finite-account restrictions used for requested
// contributions. No new debt, reward, or relationship ledger.
function willingPartyExpense(s,p,expense){
 const a=s.actors[p.companion],n=a.agency,r=n.relationships[p.leader],b=s.economy?.balances;
 return !partyWithdrawalWilling(s,p)&&(r?.trust??0)-(r?.resentment??0)>=20&&n.personality.diligence+n.personality.compassion>=70&&Number.isSafeInteger(b?.[expense.from])&&Number.isSafeInteger(b?.[expense.to])&&b[expense.from]-expense.amount>=(n.livelihood?.coinReserve??0)&&Number.isSafeInteger(b[expense.to]+expense.amount);
}
export function partyExpenseOptions(s,a){
 const out=[];
 for(const p of partyAgreements(s,a)){
  if(p.leader!==a||!p.expenseShare||!together(s,p))continue;
  for(const id of Object.keys(s.history??{})){
   const x=partyExpenseClaim(s,p,id);if(!x)continue;
   out.push({...x,targetId:p.targetId,intent:'interact',inputs:{purpose:'share-party-expense',agreement:p.id,receipt:id,utterance:x.from===a?'I will cover my agreed share of this purchase.':'Can we settle your agreed share of this field expense?'}});
  }
 }
 return out;
}
