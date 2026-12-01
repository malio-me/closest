import {createHash} from 'node:crypto';
import {validateCircle,validateCircleMemberships,prepareCircleMembership} from './academy-circles.mjs';
import {validateAcademy,prepareAcademyAdmission} from './academy-admission.mjs';
import {deceased} from './lifecycle.mjs';
import {validateInstitutionalLivelihood} from './npc-livelihood.mjs';
import {familyEligible} from './families.mjs';
// Organisations own membership and collective objectives; money stays in economy.
import {hasCredential,validateCredential} from './professions.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const uint=x=>Number.isSafeInteger(x)&&x>=0;
const positive=x=>uint(x)&&x>0;
const text=x=>typeof x==='string'&&x.trim().length>0;
const kinds=['join','leave','appoint','contribute','withdraw','found'];
const permissions=['appoint','treasury','command'];
const keys=(o,allowed)=>rec(o)&&Object.keys(o).every(k=>allowed.includes(k));
const member=(o,a)=>own(o.members,a)?o.members[a]:null;
const role=(o,a)=>o.roles[member(o,a)?.role];
const permits=(o,a,p)=>role(o,a)?.permissions.includes(p)??false;
const managers=o=>Object.keys(o.members).filter(a=>permits(o,a,'appoint'));
function validateRoles(s,roles,entryRole){
 if(!rec(roles)||!own(roles,entryRole))throw Error('invalid organisation roles');
 for(const [r,d] of Object.entries(roles))if(!id(r)||!keys(d,['title','rank','permissions','credential'])||!text(d.title)||!uint(d.rank)||!Array.isArray(d.permissions)||!d.permissions.every(p=>permissions.includes(p))||new Set(d.permissions).size!==d.permissions.length)throw Error('invalid organisation role');else if(d.credential!==undefined)validateCredential(s,d.credential);
 if(roles[entryRole].permissions.length)throw Error('privileged entry role');
}
function validCharter(s,p){
 const c=p.founding;
 if(!keys(c,['kind','knowledge','minimumCapital','fee','roles','entryRole','leaderRole'])||!['guild','company','sect','clan'].includes(c.kind)||s.world?.facts[c.knowledge]?.entityId!==p.id||s.world.facts[c.knowledge].kind!=='fact'||!positive(c.minimumCapital)||!uint(c.fee)||!Number.isSafeInteger(c.minimumCapital+c.fee)||!rec(c.roles)||!own(c.roles,c.leaderRole))return false;
 validateRoles(s,c.roles,c.entryRole);
 const leader=c.roles[c.leaderRole];return leader.permissions.includes('appoint')&&leader.permissions.includes('treasury')&&Object.entries(c.roles).every(([k,r])=>k===c.leaderRole||r.rank<leader.rank);
}
export function validOrganisationInputs(intent,x){
 if(intent==='found'){const f=x?.founding;return keys(x,['founding'])&&keys(f,['name','capital','open'])&&text(f.name)&&f.name.trim().length<=80&&positive(f.capital)&&typeof f.open==='boolean';}
 if(['contribute','withdraw'].includes(intent))return keys(x,['amount'])&&positive(x.amount);
 return intent==='appoint'&&keys(x,['subject','role'])&&id(x.subject)&&id(x.role);
}
function foundingPlan(s,a,p,q){
 const c=p.founding,f=q.inputs?.founding;
 if(!validOrganisationInputs('found',q.inputs))return {reason:'organisation-charter-input'};
 if(!a.knowledge.includes(c.knowledge))return {reason:'organisation-knowledge'};
 if(c.roles[c.leaderRole].credential&&!hasCredential(a,c.roles[c.leaderRole].credential))return {reason:'professional-capability'};
 const name=f.name.trim(),org='chartered-'+createHash('sha256').update(JSON.stringify([q.actorId,name.toLowerCase()])).digest('hex').slice(0,32),fact='fact-'+org;
 const ids=['join','leave','appoint','contribute','withdraw'].map(k=>org+'-'+k);
 if(Object.keys(s.organisations??{}).some(k=>s.world.entities[k].name.trim().toLowerCase()===name.toLowerCase())||own(s.world.entities,org)||own(s.actors,org)||own(s.economy.balances,org)||own(s.goods?.stocks,org)||own(s.world.facts,fact)||Object.values(s.actors).some(x=>x.knowledge.includes(fact))||ids.some(k=>own(s.targets,k)))return {reason:'organisation-name-unavailable'};
 const b=s.economy.balances,total=f.capital+c.fee;
 if(f.capital<c.minimumCapital)return {reason:'organisation-capital'};
 if(!Number.isSafeInteger(total)||!own(b,q.actorId)||b[q.actorId]<total||b[p.id]>Number.MAX_SAFE_INTEGER-c.fee)return {reason:'funds'};
 return {p,founding:{org,fact,name,capital:f.capital,open:f.open},action:{cost:p.cost,seconds:p.seconds,dc:0}};
}
export function validateOrganisations(s){
 const orgs=s.organisations;
 if(orgs!==undefined){
  if(!rec(orgs))throw Error('invalid organisations');
  for(const [k,o] of Object.entries(orgs)){
   if(!id(k)||!own(s.world?.entities,k)||own(s.actors,k)||!own(s.economy?.balances,k)||!keys(o,['roles','members','entryRole','open','objectives','livelihood','academy','circle','entryFact'])||!rec(o.roles)||!rec(o.members)||!rec(o.objectives)||typeof o.open!=='boolean'||!own(o.roles,o.entryRole))throw Error('invalid organisation');
   validateRoles(s,o.roles,o.entryRole);
   if(o.entryFact!==undefined&&(!id(o.entryFact)||s.world?.facts[o.entryFact]?.entityId!==k||s.world.facts[o.entryFact].kind!=='fact'))throw Error('invalid organisation entry fact');
 
   for(const [a,m] of Object.entries(o.members))if(!own(s.actors,a)||!s.actors[a].living||!keys(m,['role','joinedAt','standing'])||!own(o.roles,m.role)||!uint(m.joinedAt)||m.joinedAt>s.revision||!Number.isSafeInteger(m.standing)||Math.abs(m.standing)>100)throw Error('invalid organisation member');
   validateInstitutionalLivelihood(s,k,o.livelihood);validateAcademy(s,k,o);validateCircle(s,k,o);
   if(!managers(o).length)throw Error('organisation requires manager');
   for(const [j,v] of Object.entries(o.objectives))if(!id(j)||!keys(v,['description','required','progress'])||!text(v.description)||!positive(v.required)||!uint(v.progress)||v.progress>v.required)throw Error('invalid organisation objective');
  }
 }
 validateCircleMemberships(s);
 for(const t of Object.values(s.targets)){
  if(own(t,'organisation')){
   const p=t.organisation,o=orgs?.[p?.id];
   if(!keys(p,['id','kind','seconds','cost','uses','subject','role','amount','founding','variable'])||!own(orgs,p.id)||!kinds.includes(p.kind)||!positive(p.seconds)||!uint(p.cost)||!uint(p.uses)||['travel','social','healthCare','nativePractice','nativeChallenge','profession','context','goods'].some(k=>own(t,k)))throw Error('invalid organisation target');
   if(p.kind==='found'?(!validCharter(s,p)||own(p,'variable')||t.secret||Object.keys(t).some(k=>!['location','progress','organisation'].includes(k))):own(p,'founding'))throw Error('invalid organisation charter');
   if(own(p,'variable')&&(p.variable!==true||!['appoint','contribute','withdraw'].includes(p.kind)))throw Error('invalid variable organisation target');
   if(p.kind==='appoint'&&!p.variable?(!own(s.actors,p.subject)||!own(o.roles,p.role)||own(p,'amount')):own(p,'subject')||own(p,'role'))throw Error('invalid appointment target');
   if(['contribute','withdraw'].includes(p.kind)&&!p.variable?!positive(p.amount):own(p,'amount'))throw Error('invalid organisation transfer');
  }
  if(own(t,'affiliation')){
   const f=t.affiliation,o=orgs?.[f?.id];
   if(!keys(f,['id','roles','objective','progress','standing','minimumStanding'])||!own(orgs,f.id)||!Array.isArray(f.roles)||!f.roles.length||!f.roles.every(r=>own(o.roles,r))||new Set(f.roles).size!==f.roles.length||own(t,'organisation')||!Number.isSafeInteger(f.standing??0)||Math.abs(f.standing??0)>100||f.minimumStanding!==undefined&&(!Number.isSafeInteger(f.minimumStanding)||Math.abs(f.minimumStanding)>100))throw Error('invalid affiliation requirement');
   if(own(f,'objective')?(!own(o.objectives,f.objective)||!positive(f.progress)):own(f,'progress'))throw Error('invalid objective contribution');
  }
 }
}
export function registerOrganisations(s,inputs){
 if(!own(inputs,'organisations'))return;
 const orgs=s.organisations??={};
 for(const [k,o] of Object.entries(inputs.organisations)){
  if(!id(k)||own(orgs,k)||!own(inputs.entities,k)||!rec(o)||!rec(o.members)||!rec(o.objectives))throw Error('invalid new organisation');
  const n=structuredClone(o);
  for(const [a,m] of Object.entries(n.members)){if(!own(inputs.actors,a)||!keys(m,['role']))throw Error('founders must be new NPCs');n.members[a]={role:m.role,joinedAt:s.revision,standing:0};}
  if(Object.values(n.objectives).some(v=>v.progress!==0))throw Error('new objective must be uncompleted');
  orgs[k]=n;
 }
}
export function prepareAffiliation(s,t,actorId){
 const f=t.affiliation;if(!f)return null;const o=s.organisations[f.id],m=member(o,actorId);
 if(!m||!f.roles.includes(m.role))return {reason:'organisation-access'};
 if(m.standing<(f.minimumStanding??-100))return {reason:'organisation-standing'};
 if(f.objective&&o.objectives[f.objective].progress===o.objectives[f.objective].required)return {reason:'objective-complete'};
 return f;
}
export function applyAffiliation(s,actorId,f){
 const o=s.organisations[f.id],m=o.members[actorId];m.standing=Math.max(-100,Math.min(100,m.standing+(f.standing??0)));
 const v=f.objective?o.objectives[f.objective]:null;
 if(v)v.progress+=Math.min(f.progress,v.required-v.progress);
 return {id:f.id,standing:m.standing,...(v?{objective:f.objective,progress:v.progress,complete:v.progress===v.required}:{})};
}
export function prepareOrganisation(s,a,t,q){
 let p=t.organisation;if(!p||p.kind!==q.intent)return {reason:'unsupported'};
 const o=s.organisations[p.id],m=member(o,q.actorId);
 if(!a.living)return {reason:'organisation-access'};
 if(!p.uses)return {reason:'organisation-unavailable'};
 if(p.kind==='found')return foundingPlan(s,a,p,q);
 if(p.variable){if(!validOrganisationInputs(p.kind,q.inputs))return {reason:'organisation-management-input'};p={...p,...q.inputs};}
 else if(q.inputs!=null)return {reason:'organisation-management-input'};
 const circle=prepareCircleMembership(s,q.actorId,p.id,p.kind);if(circle?.reason)return circle;
 let admission=null;
 if(p.kind==='join'){
  if(m||!o.open)return {reason:'membership-unavailable'};
  if(o.entryFact!==undefined&&!a.knowledge.includes(o.entryFact))return {reason:'organisation-knowledge'};
  const r=o.roles[o.entryRole];if(r.credential&&!hasCredential(a,r.credential))return {reason:'professional-capability'};
  admission=prepareAcademyAdmission(s,q.actorId,p.id);if(admission?.reason)return admission;
 }else{
  if(!m)return {reason:'organisation-access'};
  if(p.kind==='leave'&&permits(o,q.actorId,'appoint')&&managers(o).filter(a=>!deceased(s,a)).length===1)return {reason:'last-manager'};
  if(p.kind==='appoint'){
   const other=member(o,p.subject),r=o.roles[p.role];
   if(!r||deceased(s,p.subject)||!permits(o,q.actorId,'appoint')||p.subject===q.actorId||!other||other.role===p.role||role(o,q.actorId).rank<=Math.max(o.roles[other.role].rank,r.rank))return {reason:'organisation-authority'};
   if(r.permissions.includes('appoint')&&!familyEligible(s,p.id,p.subject))return {reason:'succession-unavailable'};
   if(o.academy&&other.role===o.entryRole&&p.role!==o.entryRole&&Object.values(s.organisations).some(v=>v.circle?.academy===p.id&&own(v.members,p.subject)))return {reason:'circle-membership-active'};
   if(r.credential&&!hasCredential(s.actors[p.subject],r.credential))return {reason:'professional-capability'};
   if(permits(o,p.subject,'appoint')&&!r.permissions.includes('appoint')&&managers(o).filter(a=>!deceased(s,a)).length===1)return {reason:'last-manager'};
  }
  if(['contribute','withdraw'].includes(p.kind)){
   if(p.kind==='withdraw'&&!permits(o,q.actorId,'treasury'))return {reason:'organisation-authority'};
   const b=s.economy.balances,from=p.kind==='withdraw'?p.id:q.actorId,to=p.kind==='withdraw'?q.actorId:p.id;
   if(!own(b,from)||!own(b,to)||b[from]<p.amount||b[to]>Number.MAX_SAFE_INTEGER-p.amount)return {reason:'funds'};
  }
 }
 return {p,admission,action:{cost:p.cost,seconds:p.seconds,dc:0}};
}
export function applyOrganisation(s,q,{p,admission,founding}){
 const o=s.organisations[p.id];s.targets[q.targetId].organisation.uses--;
 if(founding){
  const {org,fact,name,capital,open}=founding,c=p.founding,a=q.actorId,location=s.actors[a].location,b=s.economy.balances;
  s.world.entities[org]={kind:c.kind,name,summary:'An independently founded '+c.kind+' chartered by '+s.world.entities[p.id].name+'.',links:[{kind:'entity',id:p.id},{kind:'actor',id:a}],revision:s.revision};
  s.world.facts[fact]={entityId:org,text:name+' is a recognised '+c.kind+'.',kind:'fact',discovery:'narrative',revision:s.revision};
  s.actors[a].knowledge.push(fact);
  b[a]-=capital+c.fee;b[p.id]+=c.fee;b[org]=capital;
  (s.goods??={items:{},recipes:{},stocks:{}}).stocks[org]={};
  s.organisations[org]={roles:structuredClone(c.roles),members:{[a]:{role:c.leaderRole,joinedAt:s.revision,standing:0}},entryRole:c.entryRole,open,objectives:{},entryFact:fact};
  for(const kind of ['join','leave','appoint','contribute','withdraw'])s.targets[org+'-'+kind]={location,progress:0,organisation:{id:org,kind,seconds:3,cost:0,uses:Number.MAX_SAFE_INTEGER,...(['appoint','contribute','withdraw'].includes(kind)?{variable:true}:{})}};
  return {id:org,kind:'found',role:c.leaderRole,coinDelta:-(capital+c.fee),capital,fee:c.fee,registrar:p.id};
 }
 let coinDelta=0;
 if(p.kind==='join'){o.members[q.actorId]={role:o.entryRole,joinedAt:s.revision,standing:0};if(admission){coinDelta=-admission.tuition;s.economy.balances[q.actorId]+=coinDelta;s.economy.balances[p.id]-=coinDelta;}}
 else if(p.kind==='leave')delete o.members[q.actorId];
 else if(p.kind==='appoint')o.members[p.subject].role=p.role;
 else{coinDelta=p.kind==='withdraw'?p.amount:-p.amount;s.economy.balances[q.actorId]+=coinDelta;s.economy.balances[p.id]-=coinDelta;}
 return {id:p.id,kind:p.kind,role:member(o,q.actorId)?.role??null,coinDelta,...(admission?{admission}:{}),...(p.kind==='appoint'?{subject:p.subject,appointedRole:p.role}:{})};
}
export function organisationView(s,actorId){
 if(!s.organisations)return {};
 return {memberships:Object.entries(s.organisations).filter(([,o])=>member(o,actorId)).map(([id,o])=>({id,name:s.world.entities[id].name,role:o.members[actorId].role,title:role(o,actorId).title,standing:o.members[actorId].standing}))};
}

// An explicit local institutional record. Disclosed opportunities, current
// memberships and known institutional facts establish visibility; the ordinary
// planner decides feasibility. This catalogue grants no permission or outcome.
export function institutionalOptions(s,actorId,plan){
 const a=s.actors[actorId],knowledge=new Set(a.knowledge),known=new Set();
 for(const k of knowledge){const f=s.world?.facts[k];if(f?.kind==='fact')known.add(f.entityId);}
 const belongs=id=>own(s.organisations?.[id]?.members,actorId);
 const out=[];
 for(const [targetId,t] of Object.entries(s.targets)){
  if(t.location!==a.location||own(t,'secret'))continue;
  const p=t.political,o=t.organisation,f=t.profession,g=t.goods,access=t.treatyAccess;
  const disclosed=t.opportunity&&knowledge.has(t.opportunity.knowledge);
  let org,intent,details={};
  if(p){
   org=p.org;intent=p.kind;
   const treaty=s.politics?.treaties[p.treaty],nomination=s.politics?.nominations[org];
   const knownDecision=p.vacancy!==undefined&&belongs(org)&&knowledge.has(p.knowledge)||treaty&&[treaty.from,treaty.to].some(belongs)&&['ratify-treaty','reject-treaty','end-treaty'].includes(intent)||nomination?.incoming===actorId&&['accept-succession','reject-succession'].includes(intent);
   if(!disclosed&&!knownDecision)continue;
   details={...(p.other?{counterparty:p.other}:{}),...(p.terms?{terms:p.terms}:{}),...(treaty?{terms:treaty.terms,treaty:treaty.status}:{}),...(p.incoming?{incoming:p.incoming}:{}),...(p.vacancy!==undefined?{predecessor:p.vacancy}:{}),...(nomination?.incoming===actorId&&knownDecision?{outgoing:nomination.outgoing}:{})};
  }else if(o){
   org=o.id;intent=o.kind;if(o.kind==='found'||o.variable||!belongs(org)&&!known.has(org)&&!disclosed)continue;
   // A particular appointment is not inferred from ordinary membership.
   if(intent==='appoint'&&!disclosed)continue;
   details={...(o.amount?{amount:o.amount}:{}),...(o.subject?{subject:o.subject,role:o.role}:{})};
  }else if(f&&t.affiliation){
   org=t.affiliation.id;intent=f.kind;if(!belongs(org)&&!disclosed)continue;
   details={profession:f.profession,wage:f.wage,fee:f.fee,...(f.skill?{skill:f.skill}:{}),...(f.qualification?{qualification:f.qualification}:{})};
  }else if(g&&access&&['buy','sell'].includes(g.kind)){
   org=access.org;intent=g.kind;
   if(!belongs(org)||!g.requiresKnowledge?.length||!g.requiresKnowledge.every(k=>knowledge.has(k)))continue;
   details={item:g.item,quantity:g.quantity,price:g.price};
  }else continue;
  const ready=plan(targetId,intent);if(ready.reason)continue;
  out.push({targetId,intent,organisation:org,name:s.world.entities[org].name,seconds:ready.action.seconds,mana:ready.action.cost,...details,...(ready.organisation?.admission?{tuition:ready.organisation.admission.tuition}:{})});
 }
 return out;
}

// Explicit local charter catalogue and role-scoped administrative records.
export function organisationAdministration(s,a){
 const actor=s.actors[a],charters=[],management=[];
 for(const [targetId,t] of Object.entries(s.targets)){const p=t.organisation;if(p?.kind!=='found'||!p.uses||t.secret||t.location!==actor.location||!actor.knowledge.includes(p.founding.knowledge))continue;const c=p.founding;charters.push({targetId,intent:'found',registrar:p.id,kind:c.kind,minimumCapital:c.minimumCapital,fee:c.fee,seconds:p.seconds,roles:structuredClone(c.roles),entryRole:c.entryRole,leaderRole:c.leaderRole});}
 for(const [id,o] of Object.entries(s.organisations??{})){const appoint=permits(o,a,'appoint'),treasury=permits(o,a,'treasury');if(!appoint&&!treasury)continue;
  const controls=Object.entries(s.targets).filter(([,t])=>t.organisation?.id===id&&t.organisation.variable&&t.organisation.uses&&t.location===actor.location&&!t.secret&&(t.organisation.kind==='appoint'?appoint:t.organisation.kind==='withdraw'?treasury:true)).map(([targetId,t])=>({targetId,intent:t.organisation.kind}));
  management.push({id,name:s.world.entities[id].name,role:o.members[a].role,open:o.open,roles:structuredClone(o.roles),objectives:structuredClone(o.objectives),...(appoint?{members:Object.entries(o.members).map(([actorId,m])=>({actorId,name:s.actors[actorId].living.name,role:m.role,standing:m.standing}))}:{}),...(treasury?{coins:s.economy.balances[id],stock:structuredClone(s.goods?.stocks[id]??{})}:{}),controls});
 }
 return {charters,management};
}
