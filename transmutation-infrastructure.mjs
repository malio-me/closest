// Genesis Sanctuary, patient-owned native care authorisation, institutional living production.
import {regionAt,scopeLeaves,scopeTotals,ecologyDepleted,habitatMaximum,restoreHabitat,worldAnnihilated} from './world-scope.mjs';
import {hasCredential} from './professions.mjs';
import {genesisGift} from './transmutation-identity.mjs';
import {ownerAt} from './military-territory.mjs';
import {projectedMilitary} from './military-logistics.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b,MAX=Number.MAX_SAFE_INTEGER;
const live=(s,a)=>!!s.actors[a]?.living&&s.actors[a].living.health.hp>0&&!s.lifecycles?.[a]?.death;
const local=(s,a,b)=>a!==b&&live(s,b)&&s.actors[a].location===s.actors[b].location;
const law=(s,a)=>s.transmutationLaws?.[s.transmutation?.[a]?.law];
const rank=(s,a)=>s.transmutation?.[a]?.proofs.length??0;
const known=(s,a,f)=>s.actors[a]?.knowledge.includes(f);
export const genesisEnterpriseManager=(s,a,o)=>{const org=s.organisations?.[o],role=org?.roles?.[org?.members?.[a]?.role];return live(s,a)&&role?.permissions.includes('treasury')&&(!role.credential||hasCredential(s.actors[a],role.credential));};
const stock=(s,k)=>s.goods?.stocks[k];
const organAxes={heart:'circulatory',lung:'respiratory',brain:'neural',bone:'skeletal',muscle:'muscular',immune:'immune'};
const developed=(m,axis)=>m.open.includes(axis+'-axis')&&Array.from({length:4},(_,j)=>j+1).every(j=>['channel','node','locus'].every(k=>m.open.includes(axis+'-'+k+'-'+j)));
export function withGenesisInfrastructure(l){if(l.maxStage!==17||own(l,'infrastructure'))throw Error('invalid Genesis infrastructure builder');return {...structuredClone(l),infrastructure:true};}
export const consentKinds=['authorize-genesis-care','revoke-genesis-care','discard-genesis-reserve'];
export const infrastructureKinds=['treat-genesis-tissue','treat-genesis-organ','implant-genesis-grafts','implant-genesis-reserve','shape-living-nursery','form-genesis-sanctuary','renew-sanctuary-ward','restore-sanctuary-life','commission-genesis-site','dispatch-genesis-stock','treat-genesis-formation'];
const careKinds=['treat-genesis-tissue','treat-genesis-organ','implant-genesis-grafts','implant-genesis-reserve'];
function treatmentTarget(s,k){const t=s.targets[k],p=t?.transmutation;return p&&careKinds.includes(p.kind)?p:null;}
export function validateGenesisInfrastructure(s){
 for(const k of ['genesisCare','genesisSanctuaries','genesisEnterprises','genesisImplants'])if(own(s,k)&&!rec(s[k]))throw Error('invalid Genesis infrastructure registry');
 for(const [a,c] of Object.entries(s.genesisCare??{})){const p=treatmentTarget(s,c?.target);if(!only(c,['healer','target','until'])||!s.actors[a]?.living||!s.actors[c.healer]?.living||a===c.healer||!p||p.patient!==a||!law(s,c.healer)?.infrastructure||s.transmutation[c.healer].law!==p.law||!int(c.until,1,MAX)||c.until-s.time>120)throw Error('invalid Genesis care consent');}
 for(const [patient,x] of Object.entries(s.genesisImplants??{})){
  const d=s.genesisSites?.[x?.site],p=treatmentTarget(s,x?.target),form=s.transmutation?.[x?.healer]?.personalForms?.[x?.foundation];
  if(!s.embodiedAscension||!only(x,['healer','site','foundation','organ','target','status'])||!s.actors[patient]?.living||patient===x.healer||!law(s,x.healer)?.refinementLaw||!law(s,x.healer)?.infrastructure||d?.owner!==x.healer||d.nursery?.foundation!==x.foundation||!form?.evolves||!form.grafts||!form.organs.includes(x.organ)||p?.kind!=='implant-genesis-reserve'||p.patient!==patient||p.site!==x.site||p.subject!==x.foundation||p.organ!==x.organ||p.law!==d.law||!['active','spent','discarded'].includes(x.status))throw Error('invalid implanted Genesis reserve');
 }
 for(const [k,x] of Object.entries(s.genesisSanctuaries??{})){const d=s.genesisSites?.[k],m=d&&s.transmutation[d.owner];
 if(!only(x,['region','ward'])||!d?.growth||!law(s,d.owner)?.infrastructure||rank(s,d.owner)<16||!m.open.includes('sanctuary-seed')||regionAt(s,d.location)!==x.region||!own(s.biospheres,x.region))throw Error('invalid Genesis sanctuary');
 if(own(x,'ward')&&(!only(x.ward,['until','remaining'])||!int(x.ward.until,1,MAX)||x.ward.until-s.time>180||!int(x.ward.remaining,0,3)))throw Error('invalid sanctuary ward');}
 for(const [k,x] of Object.entries(s.genesisEnterprises??{})){const d=s.genesisSites?.[k];if(!only(x,['organisation'])||!d?.growth||!law(s,d.owner)?.infrastructure||!own(s.organisations,x.organisation)||!stock(s,x.organisation))throw Error('invalid Genesis enterprise');}
}
export function validateGenesisInfrastructureTarget(s,l,t){const p=t.transmutation,k=p.kind,base=['law','kind','seconds','dc','subject'];let ok=l.infrastructure===true;
 if(consentKinds.includes(k)){const x=treatmentTarget(s,p.subject);ok=ok&&only(p,[...base,'healer'])&&x?.law===p.law&&own(s.actors,p.healer)&&p.healer!==x.patient&&p.seconds>=2;}
 else if(k==='implant-genesis-reserve'){ok=ok&&!!l.refinementLaw&&only(p,[...base,'patient','organ','site'])&&own(s.actors,p.patient)&&own(organAxes,p.organ)&&typeof p.subject==='string'&&s.genesisSites?.[p.site]?.law===p.law&&s.genesisSites[p.site].location===t.location&&p.seconds>=12;}
 else if(k==='implant-genesis-grafts'){ok=ok&&!!l.refinementLaw&&only(p,[...base,'patient','injuries','site'])&&(!own(p,'site')||s.genesisSites?.[p.site]?.law===p.law&&s.genesisSites[p.site].location===t.location)&&own(s.actors,p.patient)&&typeof p.subject==='string'&&Array.isArray(p.injuries)&&int(p.injuries.length,1,3)&&p.seconds>=6*p.injuries.length&&p.injuries.every(x=>only(x,['id','organ'])&&typeof x.id==='string'&&own(organAxes,x.organ))&&new Set(p.injuries.map(x=>x.id)).size===p.injuries.length;}
 else if(careKinds.includes(k)){ok=ok&&own(s.actors,p.patient)&&p.seconds>=6&&(k==='treat-genesis-tissue'?only(p,['law','kind','seconds','dc','patient','amount'])&&int(p.amount,1,4):only(p,[...base,'patient','organ'])&&own(organAxes,p.organ)&&typeof p.subject==='string');}
 else if(k==='treat-genesis-formation'){
  // A GM-authored, one-use opportunity records a specific willing anonymous
  // cohort, not general permission to treat every soldier or named actor.
  const o=t.opportunity;ok=ok&&only(p,['law','kind','seconds','dc','unit','healer','amount'])&&own(s.militaryUnits,p.unit)&&own(s.actors,p.healer)&&int(p.amount,1,24)&&p.seconds>=6*p.amount&&o?.intent==='cultivate-transmutation'&&o.motive==='aid'&&int(o.uses,0,1)&&o.closesAt-o.opensAt<=120&&own(s.world?.facts,o.knowledge);
 }
 else{const d=s.genesisSites?.[p.subject];ok=ok&&d?.law===p.law&&d.location===t.location&&p.seconds>=8;
 if(k==='shape-living-nursery')ok=ok&&!!l.refinementLaw&&only(p,[...base,'expression'])&&only(p.expression,['foundation','name','appearance'])&&typeof p.expression.foundation==='string'&&typeof p.expression.name==='string'&&p.expression.name.trim().length>0&&p.expression.name.length<=80&&typeof p.expression.appearance==='string'&&p.expression.appearance.trim().length>0&&p.expression.appearance.length<=240;
 else if(k==='restore-sanctuary-life')ok=ok&&only(p,[...base,'species'])&&own(s.wildSpecies,p.species);
 else if(k==='commission-genesis-site')ok=ok&&only(p,[...base,'organisation'])&&own(s.organisations,p.organisation)&&!!stock(s,p.organisation);
 else if(k==='dispatch-genesis-stock')ok=ok&&only(p,[...base,'amount','depot'])&&int(p.amount,1,24)&&(!own(p,'depot')||own(s.militaryDepots,p.depot)&&s.militaryDepots[p.depot].location===d.location&&s.goods?.items[d.output]?.kind==='food');
 else ok=ok&&only(p,base);}
 if(!ok)throw Error('invalid Genesis infrastructure target');}
export function prepareGenesisConsent(s,q,t){const a=q.actorId,p=t.transmutation,x=treatmentTarget(s,p.subject),bad={reason:'patient-consent-required'};
 if(!live(s,a)||s.actors[a].location!==t.location||x?.patient!==a||x.law!==p.law||!law(s,p.healer)?.infrastructure||s.transmutation[p.healer].law!==p.law)return bad;
 const old=s.genesisCare?.[a],plan={kind:p.kind,action:{cost:0,seconds:p.seconds,dc:0},modifier:0,patient:a};
 if(p.kind==='discard-genesis-reserve'){
  const reserve=s.genesisImplants?.[a];
  return reserve?.status==='active'&&reserve.healer===p.healer&&reserve.target===p.subject?{...plan,discardReserve:true}:bad;
 }
 if(p.kind==='revoke-genesis-care')return old?.healer===p.healer&&old.target===p.subject?{...plan,revoke:true}:bad;
 if(!local(s,a,p.healer)||s.targets[p.subject].location!==t.location||s.time>MAX-p.seconds-120||old?.until>s.time)return bad;
 return {...plan,authorization:{healer:p.healer,target:p.subject,until:s.time+p.seconds+120}};
}
export function applyGenesisConsent(s,p,success){if(p.discardReserve){if(success)s.genesisImplants[p.patient].status='discarded';return {kind:p.kind,success,patient:p.patient,...(success?{discardedReserve:true}:{})};}if(success){const d=s.genesisCare??={};if(p.revoke)delete d[p.patient];else d[p.patient]={...p.authorization};}return {kind:p.kind,success,patient:p.patient,...(success&&p.authorization?{authorized:{...p.authorization}}:{}),...(success&&p.revoke?{revoked:true}:{})};}
export function prepareGenesisInfrastructure(s,q,t,l,m,plan,spend,consume){const a=q.actorId,p=t.transmutation,k=p.kind,r=m.proofs.length,bad={reason:'genesis-capability'};
 if(!l.infrastructure)return bad;
 if(careKinds.includes(k)){
 const c=s.genesisCare?.[p.patient],h=s.actors[p.patient]?.living?.health;
 if(!local(s,a,p.patient)||c?.healer!==a||c.target!==q.targetId||c.until<s.time+p.seconds)return {reason:'patient-consent-required'};
 if(k==='implant-genesis-reserve'){
  const d=s.genesisSites?.[p.site],x=m.personalForms?.[p.subject],enterprise=s.genesisEnterprises?.[p.site];
  if(s.embodiedAscension!==true||!l.refinementLaw||r<13||d?.owner!==a||d.law!==m.law||d.location!==t.location||!d.growth||d.nursery?.foundation!==p.subject||!d.nursery.spares.includes(p.organ)||!known(s,a,d.fact)||ecologyDepleted(s,d.location)||enterprise&&!genesisEnterpriseManager(s,a,enterprise.organisation)||!x?.evolves||!x.grafts||x.grafts===MAX||s.genesisImplants?.[p.patient]?.status==='active'||h.injuries.some(w=>w.site===p.organ))return bad;
  const item=consume(l.substrate,4);if(!item)return {reason:'substrate'};
  return spend(18,4,6,{consume:item,graft:{id:p.subject,organs:[p.organ],site:p.site},treatment:{patient:p.patient,hp:0},implant:{healer:a,site:p.site,foundation:p.subject,organ:p.organ,target:q.targetId,status:'active'},action:{...plan.action,cost:10}});
 }
 if(k==='implant-genesis-grafts'){
 const f=m.form,x=m.personalForms?.[p.subject],organs=p.injuries.map(i=>i.organ),d=own(p,'site')?s.genesisSites?.[p.site]:null,nursery=d?.nursery,enterprise=d&&s.genesisEnterprises?.[p.site];
 const validSource=own(p,'site')?d?.owner===a&&d.law===m.law&&d.location===t.location&&d.growth&&nursery?.foundation===p.subject&&known(s,a,d.fact)&&!ecologyDepleted(s,d.location)&&(!enterprise||genesisEnterpriseManager(s,a,enterprise.organisation)):f?.signature===p.subject&&f.until>s.time&&f.until-s.time>=p.seconds;
 const available=[...(own(p,'site')?nursery?.spares??[]:f?.spares??[])];
 if(r<13||!x?.evolves||x.grafts>MAX-organs.length||!validSource||!p.injuries.every(i=>h.injuries.some(w=>w.id===i.id&&w.site===i.organ))||!organs.every(k=>{const j=available.indexOf(k);if(j<0)return false;available.splice(j,1);return true;}))return bad;
 const n=organs.length;return spend(6*n,2*n,3*n,{graft:{id:p.subject,organs,...(d?{site:p.site}:{})},treatment:{patient:p.patient,hp:0,injuries:p.injuries.map(i=>i.id)},action:{...plan.action,cost:4*n}});}
 if(k==='treat-genesis-tissue'){
 if(r<4||h.hp>=h.maxHp)return bad;const item=consume(l.substrate,p.amount);if(!item)return {reason:'substrate'};
 return spend(4*p.amount,p.amount,2*p.amount,{consume:item,treatment:{patient:p.patient,hp:Math.min(h.maxHp-h.hp,(5+3*genesisGift(s,a,l,m,'regeneration'))*p.amount)},action:{...plan.action,cost:2*p.amount}});}
 if(r<5||!developed(m,organAxes[p.organ])||!h.injuries.some(i=>i.id===p.subject&&i.site===p.organ))return bad;
 const item=consume(l.substrate,4);return !item?{reason:'substrate'}:spend(16,4,7,{consume:item,treatment:{patient:p.patient,injury:p.subject,hp:0},action:{...plan.action,cost:8}});}
 if(k==='treat-genesis-formation'){
  const o=t.opportunity,u=s.militaryUnits?.[p.unit];
  if(a!==p.healer||!o||o.uses!==1||t.progress!==0||s.time<o.opensAt||s.time>=o.closesAt||p.seconds>o.closesAt-s.time||!known(s,a,o.knowledge))return {reason:'patient-consent-required'};
  if(r<4||!u||u.location!==t.location||u.custody||u.wounded<p.amount)return bad;
  const projected=projectedMilitary(s,p.seconds).militaryUnits[p.unit];
  if(projected.wounded<p.amount)return bad;
  // One full tissue-treatment dose per ordinary consenting casualty. No
  // resurrection, personal HP change, rank conversion or free recovery.
  const n=p.amount,item=consume(l.substrate,4*n);
  return !item?{reason:'substrate'}:spend(16*n,4*n,8*n,{consume:item,fieldCare:{unit:p.unit,amount:n},action:{...plan.action,cost:8*n}});
 }
 const d=s.genesisSites?.[p.subject],x=s.genesisSanctuaries?.[p.subject],enterprise=s.genesisEnterprises?.[p.subject];
 if(!d?.growth||d.owner!==a||d.location!==t.location||!known(s,a,d.fact))return bad;
 if(k==='shape-living-nursery'){
 const z=p.expression,form=m.personalForms?.[z.foundation],prior=d.nursery;
 if(s.embodiedAscension!==true||!l.refinementLaw||r<13||!form?.evolves||!form.grafts||ecologyDepleted(s,d.location)||enterprise&&!genesisEnterpriseManager(s,a,enterprise.organisation)||prior&&(prior.foundation!==z.foundation||prior.name!==z.name||prior.appearance!==z.appearance||prior.cycles===MAX))return bad;
 const available=[...(prior?.spares??[])],missing=form.organs.filter(k=>{const j=available.indexOf(k);if(j<0)return true;available.splice(j,1);return false;});
 if(!missing.length)return bad;const n=missing.length,item=consume(l.substrate,6*n);
 return !item?{reason:'substrate'}:spend(12+8*n,4+2*n,4+2*n,{consume:item,livingNursery:{...z,spares:[...form.organs],cycles:(prior?.cycles??0)+1},action:{...plan.action,cost:8+4*n}});
 }
 if(k==='commission-genesis-site'){
 if(r<13||enterprise||!genesisEnterpriseManager(s,a,p.organisation)||!stock(s,p.organisation))return bad;
 return {...plan,commission:{organisation:p.organisation},action:{...plan.action,dc:0}};}
 if(k==='dispatch-genesis-stock'){
 const depot=own(p,'depot')?s.militaryDepots?.[p.depot]:null,dst=enterprise&&stock(s,p.depot??enterprise.organisation),src=stock(s,p.subject);if(!enterprise||!genesisEnterpriseManager(s,a,enterprise.organisation)||!dst)return bad;
 // Produce through the original living site, then transfer real local food.
 // A remote, captured or foreign depot cannot be supplied by this action.
 if(own(p,'depot')&&(!depot||depot.org!==enterprise.organisation||depot.location!==d.location||s.goods.items[d.output]?.kind!=='food'||ownerAt(s,d.location)&&ownerAt(s,d.location)!==depot.org))return bad;
 if((src[d.output]??0)<p.amount||(dst[d.output]??0)>MAX-p.amount||depot&&Object.values(dst).reduce((n,x)=>n+BigInt(x),0n)+BigInt(p.amount)>BigInt(depot.capacity))return {reason:'stock'};
 return {...plan,dispatch:{organisation:enterprise.organisation,item:d.output,amount:p.amount,...(depot?{depot:p.depot}:{})},action:{...plan.action,dc:0}};}
 const region=regionAt(s,d.location);if(r<16||!m.open.includes('sanctuary-seed')||!region||worldAnnihilated(s,region)||!known(s,a,s.worldScopes[region].fact))return bad;
 if(k==='form-genesis-sanctuary'){
 if(x)return bad;const item=consume(l.substrate,20);return !item?{reason:'substrate'}:spend(56,10,16,{consume:item,sanctuary:{region},action:{...plan.action,cost:28}});}
 if(!x)return bad;
 if(k==='renew-sanctuary-ward'){
 if(s.time>MAX-p.seconds-180||x.ward?.until>s.time&&x.ward.remaining>0)return bad;
 return spend(32,6,8,{ward:{until:s.time+p.seconds+180,remaining:3},action:{...plan.action,cost:16}});}
 if(k==='restore-sanctuary-life'){
 if(!known(s,a,s.wildSpecies[p.species].fact))return bad;const b=s.biospheres[region],maximum=habitatMaximum(b),step=Math.max(1,Math.floor(maximum/10)),capacityGain=Math.min(step,maximum-b.capacity),gap=b.capacity+capacityGain-scopeTotals(s,region).population,amount=Math.min(gap,step);
 if(!amount)return bad;const item=consume(l.substrate,12);return !item?{reason:'substrate'}:spend(36,8,10,{consume:item,restore:{region,species:p.species,amount,...(capacityGain?{capacityGain}:{})},action:{...plan.action,cost:18}});}
 return bad;
}
export function consumeGenesisConsent(s,p){if(p.treatment)delete s.genesisCare[p.treatment.patient];}
export function applyGenesisInfrastructure(s,a,p){const k=p.p.subject;
 if(p.treatment){const h=s.actors[p.treatment.patient].living.health;h.hp+=p.treatment.hp;if(p.treatment.injury)h.injuries=h.injuries.filter(i=>i.id!==p.treatment.injury);if(p.treatment.injuries)h.injuries=h.injuries.filter(i=>!p.treatment.injuries.includes(i.id));if(p.graft)s.transmutation[a].personalForms[p.graft.id].grafts+=p.graft.organs.length;}
 if(p.implant)(s.genesisImplants??={})[p.treatment.patient]=structuredClone(p.implant);
 if(p.livingNursery)s.genesisSites[k].nursery=structuredClone(p.livingNursery);
 if(p.commission)(s.genesisEnterprises??={})[k]={...p.commission};
 if(p.dispatch){const x=stock(s,k),y=stock(s,p.dispatch.depot??p.dispatch.organisation),i=p.dispatch.item,n=p.dispatch.amount;x[i]-=n;if(!x[i])delete x[i];y[i]=(y[i]??0)+n;if(p.dispatch.depot)s.militaryDepots[p.dispatch.depot].revision=s.revision;}
 if(p.sanctuary)(s.genesisSanctuaries??={})[k]={...p.sanctuary};
 if(p.ward)s.genesisSanctuaries[k].ward={...p.ward};
 if(p.restore){const b=s.biospheres[p.restore.region];if(p.restore.capacityGain)restoreHabitat(b,p.restore.capacityGain);const v=b.populations,i=p.restore.species;v[i]=(v[i]??0)+p.restore.amount;}
 if(p.fieldCare){const u=s.militaryUnits[p.fieldCare.unit],recovered=Math.min(u.wounded,p.fieldCare.amount);u.wounded-=recovered;u.active+=recovered;u.revision=s.revision;return {unit:p.fieldCare.unit,recovered};}
}
export function sanctuaryResistance(s,a,scope,seconds){const leaves=new Set(scopeLeaves(s,scope)),sites=[];
 for(const [k,x] of Object.entries(s.genesisSanctuaries??{}).sort(([a],[b])=>a.localeCompare(b))){const d=s.genesisSites[k];if(d.owner!==a&&live(s,d.owner)&&leaves.has(x.region)&&x.ward?.remaining>0&&x.ward.until>=s.time+seconds)sites.push(k);}
 return {sites,bonus:sites.length?Math.max(...sites.map(k=>4+Math.max(0,rank(s,s.genesisSites[k].owner)-16)*2)):0};
}
export function spendSanctuaryWards(s,p){for(const k of p.sanctuaryWards??[])s.genesisSanctuaries[k].ward.remaining--;}
export function genesisInfrastructureView(s,a){const c=s.genesisCare?.[a],ownSites=Object.entries(s.genesisSites??{}).filter(([,d])=>d.owner===a);
 const sanctuaries=ownSites.filter(([k])=>own(s.genesisSanctuaries,k)).map(([id])=>({id,...structuredClone(s.genesisSanctuaries[id])}));
 const enterprises=ownSites.filter(([k])=>own(s.genesisEnterprises,k)).map(([id])=>({id,...s.genesisEnterprises[id]}));
 return {...(s.genesisImplants?.[a]?{genesisImplant:structuredClone(s.genesisImplants[a])}:{}),...(c?{genesisCare:{...c,active:c.until>s.time}}:{}),...(sanctuaries.length?{genesisSanctuaries:sanctuaries}:{}),...(enterprises.length?{genesisEnterprises:enterprises}:{})};}
