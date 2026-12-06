import {createHash} from 'node:crypto';
import {deceased} from './lifecycle.mjs';
// Prestige is recognition from a specific authority for demonstrated
// service, not a universal rank or a new source of personal power.
export const recognitionIntents=['petition-recognition','grant-recognition','refuse-recognition','revoke-recognition','publish-prestige'];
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
// A representative can decide to travel on a disclosed charter using only
// their own institution's completed service and standing. The foreign
// authority's current whereabouts are checked only at the actual petition.
export function recognitionPetitionReady(s,a,t){
 const p=t?.political,actor=s.actors[a];
 return !!(p?.kind==='petition-recognition'&&p.uses&&actor?.knowledge.includes(p.knowledge)&&!s.politics?.recognitions?.[p.recognition]&&sourceProof(s,p,a));
}
const rivals=(s,a,b)=>(s.politics?.rivalries??[]).some(r=>r.from===a&&r.to===b||r.from===b&&r.to===a);
const categories=['guild','company','sect','clan','noble-house','academy'];
const editionKey=(org,category,revision)=>'prestige-'+createHash('sha256').update(JSON.stringify([org,category,revision])).digest('hex').slice(0,32);
const editionFact=key=>'fact-'+key;
function prestigeEntries(s,org,category){
 const groups=new Map();
 for(const [key,x] of Object.entries(s.politics?.recognitions??{})){
  if(x.issuer!==org||x.status!=='granted'||s.world.entities[x.applicant]?.kind!==category)continue;
  if(!groups.has(x.applicant))groups.set(x.applicant,[]);
  groups.get(x.applicant).push({recognition:key,objective:x.objective,title:x.title});
 }
 const rows=[...groups].map(([institution,awards])=>({institution,name:s.world.entities[institution].name,awards:awards.sort((a,b)=>a.recognition.localeCompare(b.recognition)),score:new Set(awards.map(a=>a.objective)).size})).sort((a,b)=>b.score-a.score||a.institution.localeCompare(b.institution));
 return rows.map((x,i)=>({...x,rank:rows.findIndex(y=>y.score===x.score)+1}));
}
const latestEdition=(s,org,category)=>Object.values(s.politics?.prestigeEditions??{}).filter(x=>x.issuer===org&&x.category===category).sort((a,b)=>b.revision-a.revision)[0];
export function validRecognitionTarget(s,p,t){
 if(p.kind==='publish-prestige')return categories.includes(p.category)&&s.world?.facts[p.knowledge]?.entityId===p.org&&s.world.facts[p.knowledge].kind==='fact'&&!t.secret;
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
 if(p.kind==='publish-prestige'){
  const entries=prestigeEntries(s,p.org,p.category),prior=latestEdition(s,p.org,p.category),edition=editionKey(p.org,p.category,s.revision+1);
  if(!a.knowledge.includes(p.knowledge))return {reason:'recognition-unavailable'};
  if((!prior&&!entries.length)||prior&&JSON.stringify(prior.entries)===JSON.stringify(entries)||own(s.world.facts,editionFact(edition))||own(s.targets,edition+'-read'))return {reason:'register-unchanged'};
  return {p,action};
 }
 const x=s.politics?.recognitions?.[key];
 if(p.kind==='petition-recognition'){
  if(!recognitionPetitionReady(s,actor,t)||!Object.keys(s.organisations[p.issuer].members).some(b=>b!==actor&&alive(s,b)&&authority(s,p.issuer,b)&&s.actors[b].location===t.location&&!own(s.organisations[p.org].members,b)))return {reason:'recognition-unavailable'};
  if(decisions.some(kind=>own(s.targets,keyTarget(key,kind)))||own(s.world.facts,factId(p.org,key)))return {reason:'recognition-unavailable'};
 }else{
  if(!x||x.issuer!==p.org||x.representative===actor||own(s.organisations[x.applicant].members,actor))return {reason:'recognition-unavailable'};
  if(p.kind==='revoke-recognition'?x.status!=='granted':x.status!=='pending')return {reason:'recognition-unavailable'};
  if(p.kind==='grant-recognition'&&(!sourceProof(s,{...x,org:x.applicant},x.representative)||rivals(s,x.applicant,x.issuer)||own(s.world.facts,factId(x.applicant,key))))return {reason:'recognition-unavailable'};
 }
 return {p,action};
}
export function applyRecognition(s,q,p){
 const d=s.politics,actor=q.actorId,location=s.targets[q.targetId].location;
 if(p.kind==='publish-prestige'){
  const key=editionKey(p.org,p.category,s.revision),fact=editionFact(key),entries=prestigeEntries(s,p.org,p.category);
  const edition={issuer:p.org,category:p.category,revision:s.revision,time:s.time,location,publisher:actor,fact,entries};
  (d.prestigeEditions??={})[key]=edition;
  const title=s.world.entities[p.org].name+' — '+p.category+' recognition register';
  s.world.facts[fact]={entityId:p.org,kind:'fact',discovery:'narrative',revision:s.revision,text:title+' (published revision '+s.revision+'). '+(entries.length?entries.map(x=>x.rank+'. '+x.name+' — '+x.score+' distinct recognised objectives: '+x.awards.map(a=>a.title).join(', ')).join('; '):'No active recognitions in this edition.')};
  s.targets[key+'-read']={location,progress:0,context:{publicNotice:true,description:'Read '+title,dc:1,cost:0,seconds:10,uses:1,requiresKnowledge:[],successFacts:[fact]}};
  s.actors[actor].knowledge.push(fact);
  return {kind:p.kind,org:p.org,edition:key,category:p.category,fact,entries:structuredClone(entries)};
 }
 const ledger=d.recognitions??={},key=p.recognition,result={kind:p.kind,org:p.org,recognition:key};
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
 if(p.kind==='publish-prestige')return authority(s,p.org,a)&&s.actors[a].knowledge.includes(p.knowledge);
 if(p.kind==='petition-recognition')return own(s.organisations[p.org].members,a)&&s.actors[a].knowledge.includes(p.knowledge);
 const x=s.politics?.recognitions?.[p.recognition];
 return !!x&&authority(s,x.issuer,a)&&!own(s.organisations[x.applicant].members,a);
}
export function recognitionView(s,a){
 const rows=Object.entries(s.politics?.recognitions??{}).flatMap(([id,x])=>{
  if(own(s.organisations[x.applicant].members,a)||own(s.organisations[x.issuer].members,a))return [{id,...structuredClone(x)}];
  return x.fact&&s.actors[a].knowledge.includes(x.fact)?[{id,applicant:x.applicant,issuer:x.issuer,title:x.title,fact:x.fact,status:'historically-granted',revision:s.world.facts[x.fact].revision}]:[];
 });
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

export function validatePrestigeEditions(s,d){
 if(d.prestigeEditions===undefined)return;
 if(!rec(d.prestigeEditions))throw Error('invalid prestige editions');
 for(const [key,x] of Object.entries(d.prestigeEditions)){
  if(!only(x,['issuer','category','revision','time','location','publisher','fact','entries'])||!own(s.organisations,x.issuer)||!categories.includes(x.category)||!stamp(s,x.revision)||key!==editionKey(x.issuer,x.category,x.revision)||x.fact!==editionFact(key)||s.world.facts[x.fact]?.entityId!==x.issuer||s.world.facts[x.fact].revision!==x.revision||!own(s.actors,x.publisher)||!uint(x.time)||x.time>s.time||!Array.isArray(x.entries))throw Error('invalid prestige edition');
  const receipt=Object.values(s.history??{}).find(h=>h.result?.revision===x.revision)?.result?.political;
  if(receipt?.kind!=='publish-prestige'||receipt.edition!==key||receipt.org!==x.issuer||receipt.category!==x.category||receipt.fact!==x.fact||JSON.stringify(receipt.entries)!==JSON.stringify(x.entries))throw Error('invalid prestige edition provenance');
  const notice=s.targets[key+'-read'];
  if(notice?.location!==x.location||notice.context?.publicNotice!==true||notice.context.successFacts.length!==1||notice.context.successFacts[0]!==x.fact)throw Error('invalid prestige notice');
  const institutions=new Set();let previous=Infinity,rank=0;
  for(const [i,row] of x.entries.entries()){
   if(!only(row,['institution','name','awards','score','rank'])||institutions.has(row.institution)||s.world.entities[row.institution]?.kind!==x.category||typeof row.name!=='string'||!Array.isArray(row.awards)||!row.awards.length||row.score!==new Set(row.awards.map(a=>a.objective)).size||row.score>previous||row.rank!==(row.score===previous?rank:i+1))throw Error('invalid prestige rank');
   institutions.add(row.institution);previous=row.score;rank=row.rank;
   const seen=new Set();
   for(const a of row.awards){const proof=d.recognitions?.[a.recognition];if(!only(a,['recognition','objective','title'])||seen.has(a.recognition)||proof?.issuer!==x.issuer||proof.applicant!==row.institution||proof.objective!==a.objective||proof.title!==a.title||!proof.fact||s.world.facts[proof.fact].revision>x.revision)throw Error('invalid prestige award');seen.add(a.recognition);}
  }
 }
}
export function publishedPrestige(s,a){
 const known=new Map();
 for(const [id,x] of Object.entries(s.politics?.prestigeEditions??{})){
  if(!s.actors[a]?.knowledge.includes(x.fact))continue;
  const k=JSON.stringify([x.issuer,x.category]);
  if(!known.has(k)||known.get(k).revision<x.revision)known.set(k,{id,...structuredClone(x),title:s.world.entities[x.issuer].name+' — '+x.category+' recognition register',basis:'Distinct institutional objectives publicly recognised by this issuer; equal scores share rank.'});
 }
 return [...known.values()];
}
