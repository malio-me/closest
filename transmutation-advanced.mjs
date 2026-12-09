import {genesisCapacity} from './transmutation-refinement.mjs';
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
 if(!id(k)||!only(x,['owner','law','location','fact','output','growth'])||!m||l.maxStage<13||m.law!==x.law||!own(s.world?.entities,k)||!id(x.location)||!f||f.entityId!==k||f.kind!=='fact'||!['food','material'].includes(s.goods?.items[x.output]?.kind)||x.output===l.substrate||!stock(s,k)||own(s.actors,k)||own(s.organisations,k)||own(s.runicSites,k)||own(s.dimensionalPockets,k)||own(s.economy?.balances,k))throw Error('invalid Genesis site');
 if(own(x,'growth')){const y=x.growth;if(m.proofs.length<13||!only(y,['cycles'])||!int(y.cycles,1,MAX)||Object.keys(stock(s,k)).some(i=>i!==x.output)||(stock(s,k)[x.output]??0)>24)throw Error('invalid Genesis growth');}
 else if(Object.keys(stock(s,k)).length)throw Error('unformed Genesis stock');
 }}
export function validAdvancedTransmutation(s,a,l,m){
 const r=m.proofs.length;
 if(l.maxStage<13)return !['hereditary','bond','symbioticProof','form','metamorphicProof','architectureProof'].some(k=>own(m,k));
 if(own(m,'hereditary')&&(r<10||m.hereditary!==m.refinement||!imprinted(s,a,m)))return false;
 if(r>=10&&!m.hereditary)return false;
 if(own(m,'bond')){const b=m.bond,o=s.transmutation?.[b?.other];if(!only(b,['other','status'])||b.other===a||!o||o.law!==m.law||!['offered','active'].includes(b.status)||b.status==='offered'&&r<10||b.status==='active'&&(o.bond?.other!==a||o.bond.status!=='active'||r<1))return false;}
 if(own(m,'symbioticProof')&&(r<11||!own(s.transmutation,m.symbioticProof)||m.symbioticProof===a||s.transmutation[m.symbioticProof].law!==m.law))return false;
 if(r>=11&&!m.symbioticProof)return false;
 if(own(m,'form')){const f=m.form;if(r<11||!only(f,['kind','until','remaining'])||f.kind!==m.refinement||!int(f.until,1,MAX)||f.until-s.time>120||!int(f.remaining,0,3))return false;}
 if(own(m,'metamorphicProof')&&(r<12||m.metamorphicProof!==m.refinement))return false;
 if(r>=12&&!m.metamorphicProof)return false;
 if(own(m,'architectureProof')&&(r<13||!site(s,m.architectureProof,a,m)?.growth))return false;
 return r<13||!!m.architectureProof;
}
export const advancedKinds=['imprint-heredity','offer-symbiosis','accept-symbiosis','withdraw-symbiosis','share-genesis','activate-metamorphosis','grow-architecture','cultivate-architecture','harvest-architecture'];
export function validateAdvancedTarget(s,l,t){const p=t.transmutation,k=p.kind,base=['law','kind','seconds','dc','subject'];let ok=false;
 if(l.maxStage<13)throw Error('invalid advanced Genesis law');
 if(k==='imprint-heredity'||k==='activate-metamorphosis')ok=only(p,base)&&own(forms,p.subject)&&p.seconds>=6;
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
 if(k==='activate-metamorphosis'){
 if(!gate(12)||p.subject!==m.refinement||!healthy(s,a,m)||m.form?.until>s.time&&m.form.remaining||s.time>MAX-p.seconds-120)return bad;
 return spend(24,6,8,{form:{kind:p.subject,until:s.time+p.seconds+120,remaining:3},action:{...plan.action,cost:10}});}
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
 if(p.form)m.form={...p.form};
 if(p.metamorph&&p.proof)m.metamorphicProof=m.refinement;
 if(p.grow){const x=s.genesisSites[p.grow];x.growth={cycles:1};stock(s,p.grow)[x.output]=6;if(p.proof)m.architectureProof=p.grow;}
 if(p.cultivate){const x=s.genesisSites[p.cultivate];x.growth.cycles++;stock(s,p.cultivate)[x.output]=(stock(s,p.cultivate)[x.output]??0)+6;}
 if(p.harvest){const x=s.genesisSites[p.harvest.site],st=stock(s,p.harvest.site),dst=stock(s,a);st[x.output]-=p.harvest.amount;if(!st[x.output])delete st[x.output];dst[x.output]=(dst[x.output]??0)+p.harvest.amount;}
}
export function advancedTransmutationView(s,a,l,m){if(l.maxStage<13)return {};return {...(m.hereditary?{hereditaryImprint:{id:traitId(m),kind:m.hereditary,transmissible:false}}:{}),...(m.bond?{symbiosis:{...m.bond}}:{}),...(m.form?{metamorphosis:{...m.form,active:m.form.until>s.time&&m.form.remaining>0&&!!healthy(s,a,m)}}:{}),livingStructures:Object.entries(s.genesisSites??{}).filter(([,x])=>x.owner===a).map(([id,x])=>({id,location:x.location,output:x.output,formed:!!x.growth,...(x.growth?{cycles:x.growth.cycles,stock:stock(s,id)[x.output]??0}:{})}))};}
