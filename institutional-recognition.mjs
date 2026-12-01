import {createHash} from 'node:crypto';
import {deceased} from './lifecycle.mjs';
// Prestige is recognition from a specific authority for demonstrated
// service, not a universal rank or a new source of personal power.
export const recognitionIntents=['petition-recognition','grant-recognition','refuse-recognition','revoke-recognition'];
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const uint=x=>Number.isSafeInteger(x)&&x>=0;
const stamp=(s,x)=>uint(x)&&x>0&&x<=s.revision;
const only=(x,ks)=>rec(x)&&Object.keys(x).every(k=>ks.includes(k));
const role=(s,org,a)=>s.organisations[org]?.roles[s.organisations[org].members[a]?.role];
const authority=(s,org,a)=>role(s,org,a)?.permissions.includes('appoint')??false;
const alive=(s,a)=>!!s.actors[a]?.living?.health.hp&&!deceased(s,a);
const localAuthority=(s,org,location,exclude)=>Object.keys(s.organisations[org].members).some(a=>a!==exclude&&alive(s,a)&&authority(s,org,a)&&s.actors[a].location===location&&!own(s.organisations[exclude]?.members,a));
const factId=(org,key)=>'fact-recognition-'+createHash('sha256').update(JSON.stringify([org,key])).digest('hex').slice(0,32);
const keyTarget=(key,kind)=>'recognition-'+createHash('sha256').update(JSON.stringify([key,kind])).digest('hex').slice(0,32);
const decisions=['grant-recognition','refuse-recognition','revoke-recognition'];
const sourceProof=(s,p,a)=>alive(s,a)&&authority(s,p.org,a)&&!own(s.organisations[p.issuer].members,a)&&s.organisations[p.org].objectives[p.objective]?.required===s.organisations[p.org].objectives[p.objective]?.progress&&s.organisations[p.org].members[a].standing>=p.minimumStanding;
const rivals=(s,a,b)=>(s.politics?.rivalries??[]).some(r=>r.from===a&&r.to===b||r.from===b&&r.to===a);
export function validRecognitionTarget(s,p,t){
 if(p.kind==='petition-recognition')return id(p.recognition)&&id(p.issuer)&&p.issuer!==p.org&&own(s.organisations,p.issuer)&&id(p.objective)&&own(s.organisations[p.org].objectives,p.objective)&&uint(p.minimumStanding)&&p.minimumStanding<=100&&typeof p.title==='string'&&p.title.trim().length>0&&p.title.length<=80&&s.world?.facts[p.knowledge]?.entityId===p.issuer&&s.world.facts[p.knowledge].kind==='fact'&&!t.secret;
 const x=s.politics?.recognitions?.[p.recognition];
 return id(p.recognition)&&!!x&&x.issuer===p.org&&t.location===x.location&&p.uses<=1&&!t.secret;
}
export function recognised(s,key,org,issuer){
 const x=s.politics?.recognitions?.[key];return x?.status==='granted'&&x.applicant===org&&(issuer===undefined||x.issuer===issuer);
}
export function validateRecognitions(s,d){
 if(d.recognitions===undefined)return;
 if(!rec(d.recognitions))throw Error('invalid institutional recognition');
 for(const [key,x] of Object.entries(d.recognitions)){
  if(!id(key)||!only(x,['applicant','issuer','objective','minimumStanding','title','knowledge','location','representative','revision','changed','status','decisionBy','fact'])||!own(s.organisations,x.applicant)||!own(s.organisations,x.issuer)||x.applicant===x.issuer||!own(s.actors,x.representative)||!stamp(s,x.revision)||!stamp(s,x.changed)||x.changed<x.revision||!['pending','granted','refused','revoked'].includes(x.status)||!validRecognitionTarget(s,{org:x.applicant,kind:'petition-recognition',recognition:key,issuer:x.issuer,objective:x.objective,minimumStanding:x.minimumStanding,title:x.title,knowledge:x.knowledge},{location:x.location}))throw Error('invalid recognition record');
  if(x.status==='pending'?x.decisionBy!==null||x.changed!==x.revision:!own(s.actors,x.decisionBy)||x.decisionBy===x.representative||x.changed<=x.revision)throw Error('invalid recognition decision');
  const issued=['granted','revoked'].includes(x.status);
  if(issued?(x.fact!==factId(x.applicant,key)||s.world.facts[x.fact]?.entityId!==x.applicant||s.world.facts[x.fact]?.kind!=='fact'):x.fact!==null)throw Error('invalid recognition fact');
  for(const kind of decisions){const t=s.targets[keyTarget(key,kind)],p=t?.political,uses=kind==='revoke-recognition'?Number(!['refused','revoked'].includes(x.status)):Number(x.status==='pending');if(p?.kind!==kind||p.org!==x.issuer||p.recognition!==key||t.location!==x.location||p.uses!==uses)throw Error('invalid recognition controls');}
 }
}
export function prepareRecognition(s,a,t,q,p){
 const actor=q.actorId,action={cost:p.cost,seconds:p.seconds,dc:0},key=p.recognition;
 if(!alive(s,actor)||!p.uses||!authority(s,p.org,actor))return {reason:'organisation-authority'};
 const x=s.politics?.recognitions?.[key];
 if(p.kind==='petition-recognition'){
  if(x||!a.knowledge.includes(p.knowledge)||!sourceProof(s,p,actor)||!Object.keys(s.organisations[p.issuer].members).some(b=>b!==actor&&alive(s,b)&&authority(s,p.issuer,b)&&s.actors[b].location===t.location&&!own(s.organisations[p.org].members,b)))return {reason:'recognition-unavailable'};
  if(decisions.some(kind=>own(s.targets,keyTarget(key,kind)))||own(s.world.facts,factId(p.org,key)))return {reason:'recognition-unavailable'};
 }else{
  if(!x||x.issuer!==p.org||x.representative===actor||own(s.organisations[x.applicant].members,actor))return {reason:'recognition-unavailable'};
  if(p.kind==='revoke-recognition'?x.status!=='granted':x.status!=='pending')return {reason:'recognition-unavailable'};
  if(p.kind==='grant-recognition'&&(!sourceProof(s,{...x,org:x.applicant},x.representative)||rivals(s,x.applicant,x.issuer)||own(s.world.facts,factId(x.applicant,key))))return {reason:'recognition-unavailable'};
 }
 return {p,action};
}
export function applyRecognition(s,q,p){
 const d=s.politics,ledger=d.recognitions??={},key=p.recognition,actor=q.actorId,location=s.targets[q.targetId].location,result={kind:p.kind,org:p.org,recognition:key};
 if(p.kind==='petition-recognition'){
  ledger[key]={applicant:p.org,issuer:p.issuer,objective:p.objective,minimumStanding:p.minimumStanding,title:p.title,knowledge:p.knowledge,location,representative:actor,revision:s.revision,changed:s.revision,status:'pending',decisionBy:null,fact:null};
  for(const kind of decisions)s.targets[keyTarget(key,kind)]={location,progress:0,political:{org:p.issuer,kind,recognition:key,seconds:3,cost:0,uses:1}};
 }else{
  const x=ledger[key];x.status=p.kind==='grant-recognition'?'granted':p.kind==='refuse-recognition'?'refused':'revoked';x.changed=s.revision;x.decisionBy=actor;
  for(const kind of decisions)s.targets[keyTarget(key,kind)].political.uses=Number(kind==='revoke-recognition'&&x.status==='granted');
  if(x.status==='granted'){
   x.fact=factId(x.applicant,key);
   s.world.facts[x.fact]={entityId:x.applicant,kind:'fact',discovery:'narrative',revision:s.revision,text:s.world.entities[x.issuer].name+' awarded '+s.world.entities[x.applicant].name+' the recognition "'+x.title+'" at revision '+s.revision+'.'};
   for(const a of [actor,x.representative])if(alive(s,a)&&s.actors[a].location===location&&!s.actors[a].knowledge.includes(x.fact))s.actors[a].knowledge.push(x.fact);
  }
 }
 const x=ledger[key];return {...result,applicant:x.applicant,issuer:x.issuer,title:x.title,status:x.status,...(x.fact?{fact:x.fact}:{})};
}
export function recognitionVisible(s,a,p){
 if(p.kind==='petition-recognition')return own(s.organisations[p.org].members,a)&&s.actors[a].knowledge.includes(p.knowledge);
 const x=s.politics?.recognitions?.[p.recognition];
 return !!x&&authority(s,x.issuer,a)&&!own(s.organisations[x.applicant].members,a);
}
export function recognitionView(s,a){
 const rows=Object.entries(s.politics?.recognitions??{}).filter(([,x])=>own(s.organisations[x.applicant].members,a)||own(s.organisations[x.issuer].members,a)||x.fact&&s.actors[a].knowledge.includes(x.fact)).map(([id,x])=>({id,...structuredClone(x)}));
 return rows.length?{recognitions:rows}:{};
}
export function recognitionGoals(s,a){
 const actor=s.actors[a],n=actor.agency;if(!n?.politicalStrategy||!alive(s,a))return [];
 const out=[];
 for(const [key,x] of Object.entries(s.politics?.recognitions??{})){
  if(x.status!=='pending'||x.location!==actor.location||!authority(s,x.issuer,a)||own(s.organisations[x.applicant].members,a))continue;
  const rel=n.relationships[x.representative],p=n.personality,disposition=(rel?.trust??0)+(rel?.respect??0)-(rel?.resentment??0);
  const grant=s.targets[keyTarget(key,'grant-recognition')],eligible=!prepareRecognition(s,actor,grant,{actorId:a},grant.political).reason;
  const intent=eligible&&p.diligence+p.sociability+disposition>=p.caution+30?'grant-recognition':'refuse-recognition',targetId=keyTarget(key,intent);
  out.push({id:targetId,targetId,intent,source:'recognition',motive:'duty',priority:65,repeat:false,done:false});
 }
 return out;
}
