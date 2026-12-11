import {refinedStore} from './godhood-refinement.mjs';
import {applyEquipment} from './crafted-equipment.mjs';
import {divineNetworkCapacity,divineGrantCost} from './godhood-identity.mjs';
// Ranks IX–XII: recognised satellite jurisdiction, conserved network and scoped kingdom law.
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b,MAX=Number.MAX_SAFE_INTEGER;
const mFor=(s,a)=>s.divineFirmaments?.[a],rank=m=>m?.proofs.length??0,domain=(s,k)=>s.divineDomains?.[k],live=(s,a)=>!!s.actors[a]?.living&&s.actors[a].living.health.hp>0&&!s.lifecycles?.[a]?.death,known=(s,a,k)=>s.actors[a]?.knowledge.includes(k),local=(s,a,k)=>live(s,a)&&s.actors[a].location===domain(s,k)?.location;
export const advancedPositions={
 'axis-integration':[8,500000,['axis-jurisdiction','axis-connection']], 'facet-6':[8,600000,['axis-integration']], 'channel-10':[8,800000,['facet-6']], 'node-10':[8,1000000,['channel-10']], 'interface-6':[8,1200000,['node-10']], 'anchor-5':[8,1500000,['interface-6']], 'legacy-2':[8,1800000,['anchor-5']], 'essence-5':[8,2000000,['legacy-2']],
 'facet-7':[9,1000000,['facet-6']], 'channel-11':[9,1500000,['facet-7']], 'node-11':[9,2000000,['channel-11']], 'interface-7':[9,2500000,['node-11','interface-6']], 'anchor-6':[9,3000000,['interface-7']], 'legacy-3':[9,3500000,['anchor-6']], 'essence-6':[9,4000000,['legacy-3']], 'channel-12':[9,4500000,['essence-6']],
 'facet-8':[10,2000000,['facet-7']], 'channel-13':[10,3000000,['facet-8']], 'node-12':[10,4000000,['channel-13']], 'interface-8':[10,5000000,['node-12','channel-12']], 'anchor-7':[10,6000000,['interface-8']], 'legacy-4':[10,7000000,['anchor-7']], 'essence-7':[10,8000000,['legacy-4']], 'node-13':[10,9000000,['essence-7']],
 'facet-9':[11,5000000,['facet-8']], 'channel-14':[11,6000000,['facet-9']], 'node-14':[11,7000000,['channel-14']], 'interface-9':[11,8000000,['node-14','node-13']], 'anchor-8':[11,9000000,['interface-9']], 'legacy-5':[11,10000000,['anchor-8']], 'essence-8':[11,12000000,['legacy-5']], 'interface-10':[11,15000000,['essence-8','axis-integration']]
};
const ready=(m,r)=>Object.entries(advancedPositions).filter(([,z])=>z[0]<=r).every(([k])=>m.open.includes(k));
export function withAdvancedGodhood(l){if(l.maxRank!==8||own(l,'advanced'))throw Error('invalid Godhood advanced builder');return {...structuredClone(l),name:'Divine Firmament advanced candidate',maxRank:12,sourceDrawMax:100000000,advanced:{networkCapacity:2000000,grantSeconds:180}};}
export function validAdvancedLaw(l){return ![12,16].includes(l.maxRank)?!own(l,'advanced'):only(l.advanced,['networkCapacity','grantSeconds'])&&int(l.advanced.networkCapacity,200000,100000000)&&int(l.advanced.grantSeconds,10,3600);}
export const advancedKinds=['manifest-personal-edict','dismiss-personal-edict','develop-personal-edict','invoke-personal-edict','restore-edict-rule','contest-personal-edict','petition-jurisdiction','acknowledge-jurisdiction','decline-jurisdiction','form-network','deposit-network','withdraw-network','route-essence','found-kingdom','grant-kingdom','revoke-kingdom'];
export const advancedModes=['jurisdiction','kingdom','personal-law'];
const compatible=(s,m,k)=>{const a=domain(s,m?.domain),b=domain(s,k);return !!a&&!!b&&a.law===b.law&&a.concept===b.concept&&a.location!==b.location;};
export const domainOccupied=(s,k,a)=>Object.entries(s.divineFirmaments??{}).some(([x,m])=>x!==a&&(m.domain===k||m.satellite===k));
function mission(s,id,a,k,mode,source){const t=s.targets[id],p=t?.godhoodUse;return t?.context?.actorId===a&&p?.domain===k&&p.mode===mode&&(mode!=='kingdom'||p.source===source);}
// A personally authored divine presence inscribes a real rule in a
// recognised jurisdiction. Here armed aggression has a material price:
// the weapon leaves the hand, without changing its legal owner or stock.
const id=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(k)&&!['__proto__','constructor','prototype'].includes(k);
const label=(x,n)=>typeof x==='string'&&x.trim().length>0&&x.length<=n;
const channels=['kinetic','magical','spiritual'];
const edictDesign=x=>only(x,['id','name','appearance','channels'])&&id(x.id)&&label(x.name,80)&&label(x.appearance,240)&&Array.isArray(x.channels)&&x.channels.length>0&&x.channels.length<=3&&new Set(x.channels).size===x.channels.length&&x.channels.every(k=>channels.includes(k));
const edictApplication=x=>only(x,['id','name','channel','mode'])&&id(x.id)&&label(x.name,80)&&channels.includes(x.channel)&&['levy','fatigue'].includes(x.mode)&& (x.mode!=='fatigue'||x.channel==='kinetic');
const sameDesign=(x,y)=>x.name===y.name&&x.appearance===y.appearance&&x.channels.length===y.channels.length&&x.channels.every(k=>y.channels.includes(k));
const edictReady=(s,m,l)=>s.embodiedAscension===true&&!!l?.refinementLaw&&rank(m)>=12&&!!m.personalLaw&&!!m.kingdom&&!!m.network;
function validEdicts(s,a,m,l){if(!own(m,'personalEdicts'))return !own(m,'edict');if(!edictReady(s,m,l)||!rec(m.personalEdicts)||!Object.keys(m.personalEdicts).length)return false;
 for(const [k,x] of Object.entries(m.personalEdicts))if(!only(x,['name','appearance','channels','enforcements','applications'])||!edictDesign({id:k,name:x.name,appearance:x.appearance,channels:x.channels})||!int(x.enforcements,0,MAX)||own(x,'applications')&&(!rec(x.applications)||!Object.entries(x.applications).every(([key,v])=>only(v,['name','channel','mode','uses'])&&edictApplication({id:key,name:v.name,channel:v.channel,mode:v.mode})&&x.channels.includes(v.channel)&&int(v.uses,0,x.enforcements))))return false;
 const x=m.edict;return !own(m,'edict')||only(x,['id','domain','until','remaining','application'])&&own(m.personalEdicts,x.id)&&[m.domain,m.satellite].includes(x.domain)&&int(x.until,1,MAX)&&x.until-s.time<=300&&int(x.remaining,0,4)&&(!own(x,'application')||own(m.personalEdicts[x.id].applications,x.application));}
function liveEdict(s,a,m,loc){const x=m?.edict,d=domain(s,x?.domain);return !!x&&x.until>s.time&&x.remaining>0&&live(s,a)&&d?.location===loc&&edictReady(s,m,s.divineFirmamentLaws[m.law])&&known(s,a,d.fact);}
export function divineEdictPresence(s,a,seconds=0){const m=mFor(s,a),x=m?.edict;if(!liveEdict(s,a,m,s.actors[a]?.location)||x.until-s.time<seconds)return null;const record=m.personalEdicts[x.id],mature=record.enforcements>0,mastery=Object.values(record.applications??{}).filter(v=>v.uses>0).length;return {foundation:x.id,control:(mature?5:3)+Math.min(4,mastery*2),outputPercent:(mature?15:8)+Math.min(30,mastery*15),until:x.until};}
export function enforceDivineEdict(s,a,b,weapon,channel,success){
 if(!success||a===b||!weapon?.item||!channels.includes(channel)||!live(s,a)||s.actors[a].location!==s.actors[b]?.location||s.goods?.equipment?.[a]?.weapon!==weapon.item||!s.goods.stocks?.[a]?.[weapon.item])return null;
 const loc=s.actors[a].location,choices=Object.entries(s.divineFirmaments??{}).filter(([owner,m])=>owner!==a&&liveEdict(s,owner,m,loc)&&m.personalEdicts[m.edict.id].channels.includes(channel)&&m.personalEdicts[m.edict.id].enforcements<MAX).filter(([,m])=>{
 const method=m.personalEdicts[m.edict.id].applications?.[m.edict.application],h=s.actors[a].living.health;
 if(method?.channel!==channel)return true;
 if(method.mode==='levy')return s.actors[a].mana>0;
 if(method.mode==='fatigue')return Number.isSafeInteger(h.stamina)&&h.stamina>0;
 return true;
 }).sort(([a,m],[b,n])=>rank(n)-rank(m)||a.localeCompare(b));
 const entry=choices[0];if(!entry)return null;const [owner,m]=entry,x=m.edict,record=m.personalEdicts[x.id];
 const method=record.applications?.[x.application];let levy,fatigue;if(method?.channel===channel&&method.mode==='levy'){levy=Math.min(s.actors[a].mana,10*rank(m));s.actors[a].mana-=levy;method.uses++;}else if(method?.channel===channel&&method.mode==='fatigue'&&Number.isSafeInteger(s.actors[a].living.health.stamina)){const h=s.actors[a].living.health;fatigue=Math.min(h.stamina,Math.max(1,Math.ceil(h.maxStamina/5)),10*rank(m));h.stamina-=fatigue;method.uses++;}else applyEquipment(s,a,{kind:'unequip',slot:'weapon',item:weapon.item});x.remaining--;record.enforcements++;
 return {owner,id:x.id,name:record.name,domain:x.domain,attacker:a,weapon:weapon.item,channel,...(levy!==undefined?{application:x.application,mode:'levy',manaLost:levy}:{}),...(fatigue!==undefined?{application:x.application,mode:'fatigue',staminaLost:fatigue}:{}),remaining:x.remaining,enforcements:record.enforcements};
}
const grantActive=(s,g,n=0)=>g?.status==='ready'&&g.until>s.time&&g.until-s.time>=n;
export function validAdvancedActor(s,a,m,l){const r=rank(m),j=m.jurisdiction,n=m.network,k=m.kingdom,g=k?.grant;
 if(!l.advanced)return !['jurisdiction','satellite','network','kingdom','personalLaw','personalEdicts','edict'].some(x=>own(m,x));
 if(!validEdicts(s,a,m,l))return false;
 if(own(m,'jurisdiction')&&(!only(j,['domain','until','status'])||r<8||!ready(m,8)||!compatible(s,m,j.domain)||domain(s,j.domain).custodian===a||!int(j.until,1,MAX)||j.until-s.time>l.claimSeconds||!['pending','acknowledged','declined','spent'].includes(j.status)||(r>=9)!==(j.status==='spent')))return false;
 if(r>=9?(!j||m.satellite!==j.domain):own(m,'satellite'))return false;
 if(own(m,'network')?(!only(n,['balance','routed'])||r<9||!ready(m,9)||!int(n.balance,0,refinedStore(s,a,l,m,'network',divineNetworkCapacity(m,l.advanced.networkCapacity,s,a)))||typeof n.routed!=='boolean'||n.routed!==(r>=10)):r>=10)return false;
 if(r>=11?(!only(k,['site','grant'])||k.site!==m.satellite||!ready(m,10)):own(m,'kingdom'))return false;
 if(own(k,'grant')&&(!only(g,['recipient','mission','until','status'])||!s.actors[g.recipient]?.living||g.recipient===a||!mission(s,g.mission,g.recipient,m.satellite,'kingdom',a)||!int(g.until,1,MAX)||g.until-s.time>l.advanced.grantSeconds||!['ready','revoked','spent'].includes(g.status)))return false;
 if(r>=12?(!only(m.personalLaw,['mission','concept'])||m.personalLaw.concept!==domain(s,m.domain)?.concept||!mission(s,m.personalLaw.mission,a,m.satellite,'personal-law')):own(m,'personalLaw'))return false;return true;}
export function validAdvancedTarget(s,l,t,p,fields){const d=domain(s,p.subject);if(!l.advanced||d?.law!==p.law||d.location!==t.location)return false;
 if(p.kind==='manifest-personal-edict')return !!l.refinementLaw&&fields(['subject','expression'])&&edictDesign(p.expression)&&p.seconds>=4;
 if(p.kind==='develop-personal-edict')return !!l.refinementLaw&&fields(['subject','expression'])&&edictApplication(p.expression)&&p.seconds>=4;
 if(p.kind==='invoke-personal-edict')return !!l.refinementLaw&&fields(['subject','expression'])&&id(p.expression)&&p.seconds>=4;
 if(p.kind==='contest-personal-edict')return !!l.refinementLaw&&fields(['subject','rival'])&&mFor(s,p.rival)?.law===p.law&&p.seconds>=4;
 if(p.kind==='restore-edict-rule')return !!l.refinementLaw&&fields(['subject'])&&p.seconds>=4;
 if(p.kind==='dismiss-personal-edict')return !!l.refinementLaw&&fields(['subject']);
 if(['acknowledge-jurisdiction','decline-jurisdiction'].includes(p.kind))return fields(['subject','claimant'])&&mFor(s,p.claimant)?.law===p.law&&p.claimant!==d.custodian;
 if(['deposit-network','withdraw-network','route-essence'].includes(p.kind))return fields(['subject','amount'])&&int(p.amount,1,100000000);
 if(['grant-kingdom','revoke-kingdom'].includes(p.kind)){const x=s.targets[p.mission];return fields(['subject','mission'])&&x?.godhoodUse?.mode==='kingdom'&&x.godhoodUse.domain===p.subject&&x.location===t.location;}
 return fields(['subject']);}
export function validAdvancedUse(s,l,t,p){return !!l?.advanced&&advancedModes.includes(p.mode)&&(p.mode==='kingdom'?only(p,['law','domain','mode','source'])&&mFor(s,p.source)?.law===p.law&&p.source!==t.context.actorId:only(p,['law','domain','mode']));}
export function prepareAdvanced(s,q,t,m,l,plan,pay,certain,cap){const a=q.actorId,p=plan.p,k=plan.kind,key=p.subject??p.domain,d=domain(s,key),seconds=plan.action.seconds,bad={reason:'divine-capability'};
 if(!d||!local(s,a,key)||!known(s,a,d.fact))return bad;
 if(['acknowledge-jurisdiction','decline-jurisdiction'].includes(k)){const x=mFor(s,p.claimant),j=x?.jurisdiction;if(a!==d.custodian||!live(s,p.claimant)||j?.domain!==key||j.until<=s.time||j.until-s.time<seconds||!['pending','acknowledged'].includes(j.status)||k==='acknowledge-jurisdiction'&&(j.status!=='pending'||domainOccupied(s,key,p.claimant)))return bad;return certain({claimant:p.claimant});}
 if(k==='use-kingdom'){const x=mFor(s,p.source),g=x?.kingdom?.grant,cost=divineGrantCost(x,rank(x)>=12?25000:50000,s,p.source);return live(s,p.source)&&x?.satellite===key&&g?.recipient===a&&g.mission===q.targetId&&t.context.actorId===a&&t.context.uses===1&&grantActive(s,g,seconds)&&x.network.balance>=cost?{...plan,source:p.source,reserveSpent:cost,modifier:rank(x)>=12?12:9}:bad;}
 if(!m||!l?.advanced||m.law!==p.law)return bad;const r=rank(m),j=m.jurisdiction,n=m.network;
 if(k==='petition-jurisdiction')return r===8&&ready(m,8)&&compatible(s,m,key)&&d.custodian!==a&&live(s,d.custodian)&&!domainOccupied(s,key,a)&&(!j||j.until<=s.time||j.status==='declined')&&s.time<=MAX-seconds-l.claimSeconds?pay(100000):bad;
 if(k==='use-jurisdiction')return r===8&&j?.domain===key&&j.status==='acknowledged'&&j.until>s.time&&j.until-s.time>=seconds&&live(s,d.custodian)&&!domainOccupied(s,key,a)&&t.context.actorId===a&&t.context.uses===1?pay(1000000,{modifier:plan.modifier+10}):bad;
 if(k==='manifest-personal-edict'){const x=p.expression,prior=m.personalEdicts?.[x.id];if(!edictReady(s,m,l)||![m.domain,m.satellite].includes(key)||!edictDesign(x)||prior&&!sameDesign(prior,x)||m.edict?.remaining&&m.edict.until>s.time||m.network.balance<100000||s.time>MAX-seconds-300)return bad;
 return pay(30000000,{edictDesign:x,edict:{id:x.id,domain:key,until:s.time+seconds+300,remaining:4},reserveSpent:100000});}
 if(k==='develop-personal-edict'){const record=m.personalEdicts?.[m.edict?.id],x=p.expression;return edictReady(s,m,l)&&m.edict?.domain===key&&record?.enforcements>0&&record.channels.includes(x.channel)&&!own(record.applications,x.id)?pay(1000000,{developedEdict:x}):bad;}
 if(k==='invoke-personal-edict')return liveEdict(s,a,m,t.location)&&m.edict.domain===key&&m.edict.until-s.time>=seconds&&own(m.personalEdicts[m.edict.id].applications,p.expression)&&m.edict.application!==p.expression?pay(500000,{selectedEdict:p.expression}):bad;
 if(k==='restore-edict-rule')return liveEdict(s,a,m,t.location)&&m.edict.domain===key&&m.edict.until-s.time>=seconds&&own(m.edict,'application')?pay(500000,{restoredEdictRule:true}):bad;
 // Established divine opposition extends to a local rival's personal law.
 // Spend an ordinary manifestation use; only a successful contest erodes
 // the rival's active rule. Neither action grants a new rank or jurisdiction.
 if(k==='contest-personal-edict'){
  const x=mFor(s,p.rival),v=m.manifestation,other=domain(s,x?.edict?.domain);
  if(s.embodiedAscension!==true||!l.refinementLaw||r<8||m.domain!==key||p.rival===a||x?.law!==m.law||other?.concept!==d.concept||!known(s,a,other?.fact)||!liveEdict(s,p.rival,x,t.location)||x.edict.until-s.time<seconds||!v?.remaining||v.until<=s.time||v.until-s.time<seconds)return bad;
  return pay(100000,{contestedEdict:{owner:p.rival,id:x.edict.id},action:{...plan.action,dc:plan.action.dc+rank(x)}});
 }
 if(k==='dismiss-personal-edict')return m.edict?.domain===key&&m.edict.remaining&&m.edict.until>s.time?certain({}):bad;
 if(key!==m.satellite)return bad;
 if(k==='form-network')return r===9&&ready(m,9)&&!n?pay(2000000):bad;
 if(k==='deposit-network')return n&&p.amount<=refinedStore(s,a,l,m,'network',divineNetworkCapacity(m,l.advanced.networkCapacity,s,a))-n.balance?pay(p.amount,{action:{...plan.action,dc:0}}):bad;
 if(k==='withdraw-network')return n&&p.amount<=n.balance&&p.amount<=cap-m.deu?certain({gain:p.amount}):bad;
 if(k==='route-essence')return n&&p.amount<=n.balance&&p.amount<=refinedStore(s,a,l,m,'reservoir',l.middle.reserveCapacity)-m.reservoir.balance?certain({}):bad;
 if(k==='found-kingdom')return r===10&&ready(m,10)&&!m.kingdom?pay(10000000):bad;
 if(k==='grant-kingdom'){const x=s.targets[p.mission],b=x?.context.actorId;return r>=11&&m.kingdom&&x?.godhoodUse?.source===a&&x.context.uses===1&&local(s,b,key)&&known(s,b,d.fact)&&!grantActive(s,m.kingdom.grant)&&s.time<=MAX-seconds-l.advanced.grantSeconds?pay(10000,{recipient:b}):bad;}
 if(k==='revoke-kingdom')return m.kingdom?.grant?.mission===p.mission&&grantActive(s,m.kingdom.grant,seconds)?certain({}):bad;
 if(k==='use-personal-law')return r>=11&&ready(m,11)&&m.kingdom&&t.context.actorId===a&&t.context.uses===1&&n.balance>=100000?pay(30000000,{modifier:plan.modifier+14,reserveSpent:100000,mission:q.targetId}):bad;
 return bad;}
export function applyAdvanced(s,q,m,l,plan,success,earn){const {kind:k,p}=plan;if(k==='use-kingdom'){const x=mFor(s,plan.source);x.network.balance-=plan.reserveSpent;x.kingdom.grant.status='spent';return {source:plan.source,reserveSpent:plan.reserveSpent};}
 if(k==='use-jurisdiction'&&!success)m.jurisdiction.status='declined';
 if(k==='use-personal-law'||k==='manifest-personal-edict')m.network.balance-=plan.reserveSpent;
 if(k==='contest-personal-edict'){
  m.manifestation.remaining--;
  const x=plan.contestedEdict,v=mFor(s,x.owner).edict;
  const suppressed=success&&v?.id===x.id&&v.remaining>0&&v.until>=s.time?1:0;
  if(suppressed)v.remaining--;
  return {contestedEdict:{...x,suppressed,remaining:v.remaining},manifestationUsesSpent:1};
 }
 if(!success)return {};
 if(k==='develop-personal-edict'){const x=plan.developedEdict;(m.personalEdicts[m.edict.id].applications??={})[x.id]={name:x.name,channel:x.channel,mode:x.mode,uses:0};return {developedApplication:x};}
 if(k==='invoke-personal-edict'){m.edict.application=plan.selectedEdict;return {edict:structuredClone(m.edict)};}
 if(k==='restore-edict-rule'){delete m.edict.application;return {edict:structuredClone(m.edict),restoredRule:true};}
 if(k==='manifest-personal-edict'){const x=plan.edictDesign,records=m.personalEdicts??={};records[x.id]??={name:x.name,appearance:x.appearance,channels:[...x.channels],enforcements:0};m.edict=structuredClone(plan.edict);return {edict:{...structuredClone(m.edict),...structuredClone(records[x.id])},reserveSpent:plan.reserveSpent};}
 if(k==='dismiss-personal-edict'){m.edict.remaining=0;return {edict:{id:m.edict.id,remaining:0}};}
 if(k==='petition-jurisdiction')m.jurisdiction={domain:p.subject,status:'pending',until:s.time+l.claimSeconds};
 else if(['acknowledge-jurisdiction','decline-jurisdiction'].includes(k))mFor(s,plan.claimant).jurisdiction.status=k==='acknowledge-jurisdiction'?'acknowledged':'declined';
 else if(k==='use-jurisdiction'){m.jurisdiction.status='spent';m.satellite=p.domain;earn(9);}
 else if(k==='form-network')m.network={balance:0,routed:false};
 else if(k==='deposit-network')m.network.balance+=p.amount;
 else if(k==='withdraw-network'){m.network.balance-=plan.gain;m.deu+=plan.gain;}
 else if(k==='route-essence'){m.network.balance-=p.amount;m.reservoir.balance+=p.amount;if(rank(m)===9){m.network.routed=true;earn(10);}}
 else if(k==='found-kingdom'){m.kingdom={site:p.subject};earn(11);}
 else if(k==='grant-kingdom')m.kingdom.grant={recipient:plan.recipient,mission:p.mission,until:s.time+l.advanced.grantSeconds,status:'ready'};
 else if(k==='revoke-kingdom')m.kingdom.grant.status='revoked';
 else if(k==='use-personal-law'&&rank(m)===11){m.personalLaw={mission:plan.mission,concept:domain(s,m.domain).concept};earn(12);}
 return {...(k==='withdraw-network'?{deuGained:plan.gain}:{}),...(k==='route-essence'?{routed:p.amount}:{}),...(k==='use-personal-law'?{reserveSpent:plan.reserveSpent}:{})};}
export function advancedView(s,a,m){return {...(divineEdictPresence(s,a)?{activeManifestationPresence:divineEdictPresence(s,a)}:{}),...(m?.personalEdicts?{personalEdicts:Object.entries(m.personalEdicts).map(([id,x])=>({id,...structuredClone(x),...(m.edict?.id===id?{presence:{...structuredClone(m.edict),active:liveEdict(s,a,m,domain(s,m.edict.domain)?.location)}}:{})}))}:{}),...(m?.jurisdiction?{jurisdiction:{...m.jurisdiction}}:{}),...(m?.satellite?{satellite:m.satellite}:{}),...(m?.network?{network:{...m.network}}:{}),...(m?.kingdom?{kingdom:structuredClone(m.kingdom)}:{}),...(m?.personalLaw?{personalLaw:{...m.personalLaw}}:{})};}
export function incomingAdvanced(s,a){const petitions=[],grants=[];for(const [source,m] of Object.entries(s.divineFirmaments??{})){const j=m.jurisdiction,g=m.kingdom?.grant;if(j?.status==='pending'&&j.until>s.time&&domain(s,j.domain)?.custodian===a&&live(s,source))petitions.push({claimant:source,...j});if(g?.recipient===a&&grantActive(s,g)&&live(s,source))grants.push({source,...g});}return {...(petitions.length?{divineJurisdictionPetitions:petitions}:{}),...(grants.length?{divineKingdomGrants:grants}:{})};}
