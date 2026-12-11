import {genesisCapacity,tissueYield,innateGenesis} from './transmutation-refinement.mjs';
import {genesisEnterpriseManager} from './transmutation-infrastructure.mjs';
import {ecologyDepleted} from './world-scope.mjs';
// Advanced Genesis laws: acquired imprint, mutually agreed symbiosis, metamorphosis, living sites.
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b,MAX=Number.MAX_SAFE_INTEGER;
const id=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(k)&&!['__proto__','constructor','prototype'].includes(k);
const live=(s,a)=>!!s.actors[a]?.living&&s.actors[a].living.health.hp>0&&!s.lifecycles?.[a]?.death;

const complete=(m,a,n)=>m.open.includes(a+'-axis')&&Array.from({length:4},(_,j)=>a+'-channel-'+(j+1)).every(k=>m.open.includes(k))&&Array.from({length:Math.min(n,12)},(_,j)=>a+'-node-'+(j+1)).every(k=>m.open.includes(k))&&Array.from({length:n},(_,j)=>a+'-locus-'+(j+1)).every(k=>m.open.includes(k));
const forms={endurance:['heart','lung'],resilience:['bone','muscle'],regulation:['brain','immune']};
const healthy=(s,a,m)=>forms[m.refinement]?.every(k=>m.integrated.includes(k)&&!s.actors[a].living.health.injuries.some(i=>i.site===k));
// Actual replacement anatomy: every exchange destroys one prepaid organ.
// The shared health owner still resolves all HP damage and death.
const organNames=['heart','lung','brain','immune','bone','muscle'];
const organList=x=>Array.isArray(x)&&int(x.length,1,3)&&x.every(k=>organNames.includes(k));
const count=(xs,k)=>xs.filter(x=>x===k).length;
const label=(s,max)=>typeof s==='string'&&s.trim().length>0&&s.length<=max;
const expressionValid=x=>only(x,['id','owner','name','appearance','organs','evolves','response'])&&(!own(x,'response')||x.response==='ablative'&&!own(x,'evolves')&&Array.isArray(x.organs)&&x.organs.every(k=>k==='bone'))&&(!own(x,'evolves')||id(x.evolves)&&x.evolves!==x.id)&&id(x.id)&&id(x.owner)&&label(x.name,80)&&label(x.appearance,240)&&organList(x.organs);
const sameDesign=(x,y)=>x.owner===y.owner&&x.name===y.name&&x.appearance===y.appearance&&x.organs.join(',')===y.organs.join(',')&&x.evolves===y.evolves&&x.response===y.response;
const cultivated=(m,x)=>x.organs.every(k=>m.integrated?.includes(k)&&m.modifications?.includes(k));
// A personal reserve does not itself confer full Metamorphosis.
const seedAllowed=(s,a,l,m,x)=>!x.evolves&&x.organs.length===1&&cultivated(m,x)&&(m.proofs.length>=9&&!!m.refinement||m.proofs.length>=7&&x.organs[0]==='heart'&&innateGenesis(s,a,l,'heart-of-unending-renewal','regeneration')||x.response==='ablative'&&m.proofs.length>=8&&m.adaptationProof==='kinetic'&&innateGenesis(s,a,l,'primordial-adaptive-bloodline','adaptation'));
const reserveAllowed=(s,a,l,m,x)=>cultivated(m,x)&&(m.proofs.length>=12&&x.organs.length<=Math.min(3,m.proofs.length-10)||seedAllowed(s,a,l,m,x));
const healthySeed=(s,a,m)=>m.integrated?.length===2&&m.integrated.every(k=>!s.actors[a].living.health.injuries.some(i=>i.site===k));
const healthyForm=(s,a,m)=>m.form?.kind==='renewal-seed'?healthySeed(s,a,m):healthy(s,a,m);
const graftDesign=(m,x)=>!own(x,'evolves')||m.proofs.length>=13&&!!m.personalForms?.[x.evolves]&&!m.personalForms[x.evolves].evolves&&!m.personalForms[x.evolves].response&&m.personalForms[x.evolves].witnessed.length>0&&x.organs.some(k=>m.personalForms[x.evolves].witnessed.includes(k));
const renewalLive=(s,a,m,seconds=0)=>!!m.form?.signature&&!!m.personalForms?.[m.form.signature]&&live(s,a)&&m.form.until>s.time&&m.form.until-s.time>=seconds;
// Actual reserve anatomy supports ordinary biological work while expressed.
// A graft nursery is a distinct outward-facing form, not a self-buff.
const formApplication=x=>only(x,['id','name','mode','organ'])&&id(x.id)&&label(x.name,80)&&['circulation','renewal'].includes(x.mode)&&['heart','lung','immune','brain','bone','muscle'].includes(x.organ);
export function genesisManifestationPresence(s,a,seconds=0){
 const m=s.transmutation?.[a],l=s.transmutationLaws?.[m?.law],f=m?.form,x=m?.personalForms?.[f?.signature];
 if(!l?.refinementLaw||!x||x.evolves||x.response==='ablative'||!renewalLive(s,a,m,seconds)||!f.spares.length||!healthyForm(s,a,m)||m.strain>=l.strain)return null;
 // Mastery belongs to the organ and application actually demonstrated.
 // An unexpressed or sacrificed organ cannot supply its passive benefits.
 const spares=f.spares,has=ks=>spares.some(k=>ks.includes(k)),witnessed=ks=>spares.some(k=>ks.includes(k)&&x.witnessed.includes(k)),methods=Object.values(x.applications??{}).filter(v=>v.uses>0&&spares.includes(v.organ)),mastered=(mode,ks)=>methods.some(v=>v.mode===mode&&ks.includes(v.organ));
 const circulation=['heart','lung'],regulation=['brain','immune'],structure=['bone','muscle'],mature=witnessed(organNames),flow=mastered('circulation',circulation),regulated=mastered('circulation',regulation),motion=mastered('circulation',structure),renewal=methods.some(v=>v.mode==='renewal');
 return {foundation:f.signature,control:methods.length?4:mature?3:1,metabolicRelief:has(circulation)?flow?3:witnessed(circulation)?2:1:0,strainRelief:has(regulation)?regulated?2:1:0,outputPercent:has(structure)?motion?35:witnessed(structure)?25:12:0,motionPercent:has(structure)?motion?80:witnessed(structure)?60:30:0,locomotionEfficiency:has(circulation)?flow?65:witnessed(circulation)?50:25:0,tissuePercent:renewal?20:0,until:f.until};
}
function spendOrgan(m,organ){const f=m.form,record=m.personalForms[f.signature];f.spares.splice(f.spares.indexOf(organ),1);if(!record.witnessed.includes(organ))record.witnessed.push(organ);return {id:f.signature,name:record.name,organ,remaining:count(f.spares,organ),spares:[...f.spares]};}
export function replaceInjuredOrgan(s,a,physical,success){
 const m=s.transmutation?.[a],f=m?.form,k=success?'onSuccess':'onFailure',e=physical?.[k],h=s.actors[a]?.living?.health;
 if(!live(s,a)||!e?.damage||e.fatal)return {plan:physical};
 const design=m?.personalForms?.[f?.signature],l=s.transmutationLaws?.[m?.law];
 // Ablative forms express cultivated bone as breakaway plates rather than
 // spare internal organs. Only substantial delivered kinetic contact can
 // consume a plate; damage and any injury still belong to shared health.
 if(design?.response==='ablative'&&l?.refinementLaw&&renewalLive(s,a,m)&&healthyForm(s,a,m)&&f.spares.includes('bone')&&e.damageKind==='kinetic'&&e.damage>=Math.max(3,Math.ceil(h.maxHp/20))){
  const absorbed=Math.min(Math.floor(e.damage/3),Math.max(1,Math.floor(h.maxHp/10)));
  const report=spendOrgan(m,'bone');
  return {plan:{...physical,[k]:{...e,damage:e.damage-absorbed}},report:{...report,kind:'ablation',absorbed}};
 }
 if(!e.injury||e.damage>=h.hp||['spiritual','backlash'].includes(e.damageKind)||h.injuries.some(i=>i.site===e.injury.site))return {plan:physical};
 // Prefer an actually expressed native reserve. A consented implant is
 // the recipient's anatomy, not a remotely controlled donor ability.
 let report;
 if(m&&f?.signature&&m.personalForms?.[f.signature]&&!m.personalForms[f.signature].evolves&&!m.personalForms[f.signature].response&&f.until>=s.time&&f.spares.includes(e.injury.site))report=spendOrgan(m,e.injury.site);
 else{
  const implant=s.genesisImplants?.[a];
  if(implant?.status!=='active'||implant.organ!==e.injury.site)return {plan:physical};
  implant.status='spent';
  report={id:implant.foundation,name:s.genesisSites[implant.site].nursery.name,organ:implant.organ,remaining:0,spares:[],implanted:true,site:implant.site,healer:implant.healer};
 }
 return {plan:{...physical,[k]:{...e,injury:undefined}},report:{...report,kind:'sacrifice',prevented:e.injury.site}};
}
const traitId=m=>'genesis-imprint-'+m.refinement;
const imprinted=(s,a,m)=>s.actors[a].living.development.constitutions.some(c=>c.id===traitId(m)&&c.nativeLaw==='transmutation-v1'&&c.origin==='acquired'&&c.expression==='expressed');
const partner=(s,a,m,b)=>a!==b&&live(s,b)&&s.actors[a].location===s.actors[b].location&&s.transmutation?.[b]?.law===m.law&&s.transmutation[b].proofs.length>=1;
const stock=(s,k)=>s.goods?.stocks[k];
const site=(s,k,a,m)=>{const x=s.genesisSites?.[k];return x?.owner===a&&x.law===m.law?x:null;};
export function withAdvancedTransmutation(l){if(l.maxStage!==9)throw Error('invalid advanced Genesis builder');return {...structuredClone(l),maxStage:13};}
export function advancedReady(m,n){
 if(n===10)return complete(m,'hereditary',20)&&complete(m,'endocrine',20)&&!!m.refinement;
 if(n===11)return complete(m,'immune',24)&&complete(m,'integrative',24)&&!!m.hereditary;
 if(n===12)return complete(m,'cellular',28)&&complete(m,'regenerative',28)&&!!m.symbioticProof;
 if(n===13)return complete(m,'hereditary',32)&&complete(m,'integrative',32)&&m.open.includes('cellular-integration')&&m.open.includes('regenerative-integration')&&!!m.metamorphicProof;
 return false;
}
export function validateGenesisSites(s){
 if(own(s,'genesisSites')&&!rec(s.genesisSites))throw Error('invalid Genesis sites');
 for(const [k,x] of Object.entries(s.genesisSites??{})){
 const m=s.transmutation?.[x?.owner],l=m&&s.transmutationLaws[m.law],f=s.world?.facts[x?.fact];
 if(!id(k)||!only(x,['owner','law','location','fact','output','growth','nursery'])||!m||l.maxStage<13||m.law!==x.law||!own(s.world?.entities,k)||!id(x.location)||!f||f.entityId!==k||f.kind!=='fact'||!['food','material'].includes(s.goods?.items[x.output]?.kind)||x.output===l.substrate||!stock(s,k)||own(s.actors,k)||own(s.organisations,k)||own(s.runicSites,k)||own(s.dimensionalPockets,k)||own(s.economy?.balances,k))throw Error('invalid Genesis site');
 if(own(x,'growth')){const y=x.growth;if(m.proofs.length<13||!only(y,['cycles'])||!int(y.cycles,1,MAX)||Object.keys(stock(s,k)).some(i=>i!==x.output)||(stock(s,k)[x.output]??0)>24)throw Error('invalid Genesis growth');}
 else if(Object.keys(stock(s,k)).length)throw Error('unformed Genesis stock');
 if(own(x,'nursery')){
  const n=x.nursery,form=m.personalForms?.[n?.foundation];
  if(!s.embodiedAscension||!l.refinementLaw||!l.infrastructure||!x.growth||m.proofs.length<13||!only(n,['foundation','name','appearance','spares','cycles'])||!form?.evolves||!form.grafts||!label(n.name,80)||!label(n.appearance,240)||!Array.isArray(n.spares)||!n.spares.every(k=>form.organs.includes(k))||form.organs.some(k=>count(n.spares,k)>count(form.organs,k))||!int(n.cycles,1,MAX))throw Error('invalid personal living nursery');
 }
 }}
export function validAdvancedTransmutation(s,a,l,m){
 const r=m.proofs.length;
 if(l.maxStage<13)return !['hereditary','bond','symbioticProof','form','metamorphicProof','architectureProof','personalForms'].some(k=>own(m,k));
 if(own(m,'hereditary')&&(r<10||m.hereditary!==m.refinement||!imprinted(s,a,m)))return false;
 if(r>=10&&!m.hereditary)return false;
 if(own(m,'bond')){const b=m.bond,o=s.transmutation?.[b?.other];if(!only(b,['other','status'])||b.other===a||!o||o.law!==m.law||!['offered','active'].includes(b.status)||b.status==='offered'&&r<10||b.status==='active'&&(o.bond?.other!==a||o.bond.status!=='active'||r<1))return false;}
 if(own(m,'symbioticProof')&&(r<11||!own(s.transmutation,m.symbioticProof)||m.symbioticProof===a||s.transmutation[m.symbioticProof].law!==m.law))return false;
 if(r>=11&&!m.symbioticProof)return false;
 if(own(m,'personalForms')){if(!s.embodiedAscension||!l.refinementLaw||!rec(m.personalForms)||!Object.keys(m.personalForms).length)return false;for(const [key,x] of Object.entries(m.personalForms)){if(!only(x,['id','owner','name','appearance','organs','witnessed','evolves','grafts','applications','response'])||!expressionValid({id:x.id,owner:x.owner,name:x.name,appearance:x.appearance,organs:x.organs,...(own(x,'evolves')?{evolves:x.evolves}:{}),...(own(x,'response')?{response:x.response}:{})})||key!==x.id||x.owner!==a||!reserveAllowed(s,a,l,m,x)||!graftDesign(m,x)||own(x,'evolves')&&(!l.infrastructure||!int(x.grafts,0,MAX)||x.witnessed.length!==0)||!own(x,'evolves')&&own(x,'grafts')||!Array.isArray(x.witnessed)||new Set(x.witnessed).size!==x.witnessed.length||!x.witnessed.every(k=>x.organs.includes(k))||own(x,'applications')&&(x.evolves||x.response||!rec(x.applications)||!Object.keys(x.applications).length||!Object.entries(x.applications).every(([key,v])=>only(v,['name','mode','organ','uses'])&&formApplication({id:key,name:v.name,mode:v.mode,organ:v.organ})&&x.witnessed.includes(v.organ)&&int(v.uses,0,MAX))))return false;}}
 if(own(m,'form')){const f=m.form,x=m.personalForms?.[f.signature];if(!only(f,['kind','until','remaining','signature','spares'])||(f.kind==='renewal-seed'?(!x||!seedAllowed(s,a,l,m,x)||f.remaining!==0):r<11||f.kind!==m.refinement)||!int(f.until,1,MAX)||f.until-s.time>120||!int(f.remaining,0,3)||own(f,'signature')&&(!x||x.evolves&&f.remaining!==0||!Array.isArray(f.spares)||!f.spares.every(k=>x.organs.includes(k))||x.organs.some(k=>count(f.spares,k)>count(x.organs,k)))||!own(f,'signature')&&own(f,'spares'))return false;}
 if(own(m,'metamorphicProof')&&(r<12||m.metamorphicProof!==m.refinement))return false;
 if(r>=12&&!m.metamorphicProof)return false;
 if(own(m,'architectureProof')&&(r<13||!site(s,m.architectureProof,a,m)?.growth))return false;
 return r<13||!!m.architectureProof;
}
export const advancedKinds=['imprint-heredity','offer-symbiosis','accept-symbiosis','withdraw-symbiosis','share-genesis','activate-metamorphosis','grow-renewal-form','dismiss-personal-form','replace-organ','regrow-organ','develop-personal-form','use-personal-form','grow-architecture','cultivate-architecture','harvest-architecture'];
export function validateAdvancedTarget(s,l,t){const p=t.transmutation,k=p.kind,base=['law','kind','seconds','dc','subject'];let ok=false;
 if(l.maxStage<13)throw Error('invalid advanced Genesis law');
 if(k==='imprint-heredity'||k==='activate-metamorphosis')ok=only(p,k==='activate-metamorphosis'?[...base,'expression']:base)&&own(forms,p.subject)&&p.seconds>=6&&(!own(p,'expression')||!!l.refinementLaw&&expressionValid(p.expression)&&s.transmutation?.[p.expression.owner]?.law===p.law);
 else if(k==='grow-renewal-form')ok=!!l.refinementLaw&&only(p,[...base,'expression'])&&p.subject==='renewal-seed'&&p.seconds>=6&&expressionValid(p.expression)&&!p.expression.evolves&&p.expression.organs.length===1&&s.transmutation?.[p.expression.owner]?.law===p.law;
 else if(k==='dismiss-personal-form')ok=!!l.refinementLaw&&only(p,base)&&id(p.subject)&&p.seconds>=6;
 else if(k==='develop-personal-form')ok=!!l.refinementLaw&&only(p,[...base,'expression'])&&id(p.subject)&&formApplication(p.expression)&&p.seconds>=6;
 else if(k==='use-personal-form')ok=!!l.refinementLaw&&only(p,[...base,'method'])&&id(p.subject)&&id(p.method)&&p.seconds>=6;
 else if(['replace-organ','regrow-organ'].includes(k))ok=!!l.refinementLaw&&only(p,[...base,'organ'])&&id(p.subject)&&organNames.includes(p.organ)&&p.seconds>=6;
 else if(['offer-symbiosis','accept-symbiosis','withdraw-symbiosis','share-genesis'].includes(k))ok=own(s.actors,p.subject)&&p.seconds>=2&&(k==='share-genesis'?only(p,[...base,'amount'])&&int(p.amount,1,6)&&p.seconds>=p.amount:only(p,base));
 else{const x=s.genesisSites?.[p.subject];ok=x?.law===p.law&&x.location===t.location&&(k==='harvest-architecture'?only(p,[...base,'amount'])&&int(p.amount,1,8)&&p.seconds>=2:only(p,base)&&p.seconds>=8);}
 if(!ok)throw Error('invalid advanced Genesis target');
}
export function prepareAdvancedTransmutation(s,q,t,l,m,plan,spend,ready,consume){
 const a=q.actorId,p=t.transmutation,k=p.kind,r=m.proofs.length,gate=n=>r>=n-1&&(r>=n||ready(l,m,n)),bad={reason:'genesis-capability'};
 if(l.maxStage<13)return bad;
 if(k==='imprint-heredity'){
 if(r!==9||!gate(10)||m.hereditary||p.subject!==m.refinement||!healthy(s,a,m)||s.actors[a].living.development.constitutions.some(c=>c.id===traitId(m))||own(s.inheritanceCatalog,traitId(m)))return bad;
 const item=consume(l.substrate,10);return !item?{reason:'substrate'}:spend(32,8,12,{consume:item,imprint:p.subject,proof:'heredity',action:{...plan.action,cost:14}});}
 if(k==='offer-symbiosis'){
 if(r<10||!partner(s,a,m,p.subject)||m.bond||s.transmutation[p.subject].bond)return bad;
 return {...plan,bond:{other:p.subject,status:'offered'},action:{...plan.action,dc:0}};}
 if(k==='accept-symbiosis'){
 const o=s.transmutation?.[p.subject];if(!partner(s,a,m,p.subject)||m.bond||o.bond?.other!==a||o.bond.status!=='offered'||o.proofs.length<10)return bad;
 return {...plan,accept:p.subject,action:{...plan.action,dc:0}};}
 if(k==='withdraw-symbiosis'){
 if(m.bond?.other!==p.subject)return bad;
 return {...plan,withdraw:p.subject,action:{...plan.action,dc:0}};}
 if(k==='share-genesis'){
 const o=s.transmutation?.[p.subject];if(r<10||!gate(11)||!partner(s,a,m,p.subject)||m.bond?.status!=='active'||m.bond.other!==p.subject||o.bond?.other!==a||o.bond.status!=='active'||genesisCapacity(s,p.subject,l,o)-o.gcu<p.amount)return bad;
 return spend(p.amount+2,1,2,{share:{other:p.subject,amount:p.amount},proof:r===10?'symbiosis':null});}
 if(k==='grow-renewal-form'){
  const x=p.expression,prior=m.personalForms?.[x?.id];
  if(s.embodiedAscension!==true||!l.refinementLaw||x?.owner!==a||!seedAllowed(s,a,l,m,x)||!healthySeed(s,a,m)||prior&&!sameDesign(prior,x)||m.form?.until>s.time&&(m.form.remaining||m.form.signature)||s.time>MAX-p.seconds-90)return bad;
  const item=consume(l.substrate,4);if(!item)return {reason:'substrate'};
  return spend(16,5,5,{consume:item,personalDesign:x,form:{kind:'renewal-seed',until:s.time+p.seconds+90,remaining:0,signature:x.id,spares:[...x.organs]},action:{...plan.action,cost:6}});
 }
 if(k==='activate-metamorphosis'){
 if(!gate(12)||p.subject!==m.refinement||!healthy(s,a,m)||m.form?.until>s.time&&(m.form.remaining||m.form.signature)||s.time>MAX-p.seconds-120)return bad;
 if(p.expression){const x=p.expression,prior=m.personalForms?.[x.id];if(s.embodiedAscension!==true||!l.refinementLaw||x.owner!==a||r<12||!reserveAllowed(s,a,l,m,x)||!graftDesign(m,x)||x.evolves&&!l.infrastructure||prior&&!sameDesign(prior,x))return bad;
 const n=x.organs.length,item=consume(l.substrate,4*n);if(!item)return {reason:'substrate'};
 return spend(24+8*n,6+2*n,8+2*n,{consume:item,personalDesign:x,form:{kind:p.subject,until:s.time+p.seconds+120,remaining:x.evolves?0:3,signature:x.id,spares:[...x.organs]},action:{...plan.action,cost:10}});}
 return spend(24,6,8,{form:{kind:p.subject,until:s.time+p.seconds+120,remaining:3},action:{...plan.action,cost:10}});}
 if(k==='dismiss-personal-form'){
 if(!renewalLive(s,a,m,p.seconds)||m.form.signature!==p.subject)return bad;
 return {...plan,dismissedForm:{id:p.subject,name:m.personalForms[p.subject].name,discarded:[...m.form.spares]},action:{...plan.action,dc:0}};
 }
 if(k==='develop-personal-form'){
 const x=p.expression,record=m.personalForms?.[p.subject];if(!record||record.evolves||record.response||!record.witnessed.includes(x.organ)||own(record.applications,x.id)||!(m.proofs.length>=12?healthy(s,a,m):seedAllowed(s,a,l,m,record)&&healthySeed(s,a,m)))return bad;
 return spend(10,3,2,{developedForm:{foundation:p.subject,...x}});
 }
 if(k==='use-personal-form'){
 const record=m.personalForms?.[p.subject],method=record?.applications?.[p.method],h=s.actors[a].living.health;
 if(!method||method.uses===MAX||!renewalLive(s,a,m,p.seconds)||m.form.signature!==p.subject||!m.form.spares.includes(method.organ)||!healthyForm(s,a,m))return bad;
 const formApplication={foundation:p.subject,id:p.method,name:method.name,mode:method.mode};
 if(method.mode==='circulation'){const relief=Math.min(m.strain,8);return relief?spend(6,3,0,{relief,formApplication}):bad;}
 if(h.hp>=h.maxHp)return bad;const item=consume(l.substrate,2);return !item?{reason:'substrate'}:spend(8,3,2,{consume:item,heal:Math.min(h.maxHp-h.hp,tissueYield(s,a,l,m,12)),formApplication});
 }
 if(['replace-organ','regrow-organ'].includes(k)){
 if(!renewalLive(s,a,m,p.seconds)||m.form.signature!==p.subject)return bad;
 const organ=p.organ,spares=m.form.spares,design=m.personalForms[p.subject];
 if(k==='replace-organ'){if(design.evolves||design.response)return bad;const injury=s.actors[a].living.health.injuries.find(i=>i.site===organ);if(!injury||!spares.includes(organ))return bad;return spend(4,2,2,{injury:injury.id,renewal:{organ,kind:'exchange'}});}
 if(!design.organs.includes(organ)||count(spares,organ)>=count(design.organs,organ))return bad;
 const item=consume(l.substrate,4);return !item?{reason:'substrate'}:spend(8,2,3,{consume:item,renewal:{organ,kind:'regrow'}});}

 const x=site(s,p.subject,a,m),stored=x&&stock(s,p.subject);if(!x||!stored||x.location!==t.location||!s.actors[a].knowledge.includes(x.fact))return bad;
 if(k==='grow-architecture'){
 if(!gate(13)||x.growth||Object.keys(stored).length||ecologyDepleted(s,x.location))return bad;
 const item=consume(l.substrate,12);return !item?{reason:'substrate'}:spend(40,8,12,{consume:item,grow:p.subject,proof:r===12?'architecture':null,action:{...plan.action,cost:18}});}
 if(r<13||!x.growth)return bad;
 if(k==='cultivate-architecture'){
 if(s.genesisEnterprises?.[p.subject]&&!genesisEnterpriseManager(s,a,s.genesisEnterprises[p.subject].organisation))return bad;
 if(x.growth.cycles===MAX||(stored[x.output]??0)>18||ecologyDepleted(s,x.location))return bad;
 const item=consume(l.substrate,4);return !item?{reason:'substrate'}:spend(14,4,4,{consume:item,cultivate:p.subject,action:{...plan.action,cost:6}});}
 if(k==='harvest-architecture'){
 if(own(s.genesisEnterprises,p.subject))return bad;
 if(!stock(s,a)||(stored[x.output]??0)<p.amount||(stock(s,a)[x.output]??0)>MAX-p.amount)return {reason:'stock'};
 return {...plan,harvest:{site:p.subject,amount:p.amount},action:{...plan.action,dc:0}};}
 return bad;
}
export function prepareMetamorphicUse(s,a,t,l,m,plan,spend,ready){
 if(l.maxStage<13||m.proofs.length<11||m.proofs.length===11&&!ready(l,m,12)||!m.form||m.form.remaining<1||m.form.until<=s.time||plan.action.seconds>m.form.until-s.time||!healthy(s,a,m))return {reason:'genesis-capability'};
 const coupling=t.transmutationUse.coupling;
 if(coupling){
  if(t.transmutationUse.personal!==a||m.proofs.length<12||!m.open.includes(coupling.node)||!m.open.includes(coupling.channel))return {reason:'genesis-capability'};
  return spend(9,3,1,{modifier:plan.modifier+6,metamorph:true});
 }
 return spend(6,2,2,{modifier:plan.modifier+6,metamorph:true,proof:m.proofs.length===11?'metamorphosis':null});
}
export function applyAdvancedTransmutation(s,a,m,p){
 if(p.imprint){m.hereditary=p.imprint;s.actors[a].living.development.constitutions.push({id:traitId(m),nativeLaw:'transmutation-v1',origin:'acquired',expression:'expressed'});}
 if(p.bond)m.bond={...p.bond};
 if(p.accept){m.bond={other:p.accept,status:'active'};s.transmutation[p.accept].bond.status='active';}
 if(p.withdraw){const other=s.transmutation[p.withdraw];if(other.bond?.other===a)delete other.bond;delete m.bond;}
 if(p.share){s.transmutation[p.share.other].gcu+=p.share.amount;if(p.proof)m.symbioticProof=p.share.other;}
 if(p.personalDesign){const x=p.personalDesign,records=m.personalForms??={};records[x.id]??={...structuredClone(x),witnessed:[],...(x.evolves?{grafts:0}:{})};}
 if(p.developedForm){const x=p.developedForm;(m.personalForms[x.foundation].applications??={})[x.id]={name:x.name,mode:x.mode,organ:x.organ,uses:0};}
 if(p.formApplication)m.personalForms[p.formApplication.foundation].applications[p.formApplication.id].uses++;
 if(p.dismissedForm){m.form.until=s.time;m.form.remaining=0;m.form.spares=[];}
 if(p.form)m.form=structuredClone(p.form);
 if(p.renewal){const {organ,kind}=p.renewal;if(kind==='exchange')spendOrgan(m,organ);else m.form.spares.push(organ);}
 if(p.metamorph&&p.proof)m.metamorphicProof=m.refinement;
 if(p.grow){const x=s.genesisSites[p.grow];x.growth={cycles:1};stock(s,p.grow)[x.output]=6;if(p.proof)m.architectureProof=p.grow;}
 if(p.cultivate){const x=s.genesisSites[p.cultivate];x.growth.cycles++;stock(s,p.cultivate)[x.output]=(stock(s,p.cultivate)[x.output]??0)+6;}
 if(p.harvest){const x=s.genesisSites[p.harvest.site],st=stock(s,p.harvest.site),dst=stock(s,a);st[x.output]-=p.harvest.amount;if(!st[x.output])delete st[x.output];dst[x.output]=(dst[x.output]??0)+p.harvest.amount;}
}
export function advancedTransmutationView(s,a,l,m){if(l.maxStage<13)return {};return {...(genesisManifestationPresence(s,a)?{activeManifestationPresence:genesisManifestationPresence(s,a)}:{}),...(m.hereditary?{hereditaryImprint:{id:traitId(m),kind:m.hereditary,transmissible:false}}:{}),...(m.bond?{symbiosis:{...m.bond}}:{}),...(m.form?{metamorphosis:{...structuredClone(m.form),active:m.form.until>s.time&&(m.form.remaining>0||m.form.kind==='renewal-seed'&&m.form.spares.length>0)&&!!healthyForm(s,a,m)}}:{}),...(m.personalForms?{personalForms:Object.values(m.personalForms).map(x=>({...structuredClone(x),active:m.form?.signature===x.id&&renewalLive(s,a,m),...(m.form?.signature===x.id?{expressionKind:m.form.kind==='renewal-seed'?'renewal-seed':'metamorphic'}:{}),spares:m.form?.signature===x.id&&renewalLive(s,a,m)?[...m.form.spares]:[]}))}:{}),livingStructures:Object.entries(s.genesisSites??{}).filter(([,x])=>x.owner===a).map(([id,x])=>({id,location:x.location,output:x.output,formed:!!x.growth,...(x.growth?{cycles:x.growth.cycles,stock:stock(s,id)[x.output]??0,...(x.nursery?{nursery:structuredClone(x.nursery)}:{})}:{})}))};}
