import {legacyInvestmentIncome,legacyHallPrice} from './patronage-refinement.mjs';
// DP accounting is attached to existing divine identities; never an alternative DEU balance.
import {divineWorldKinds,registerDivineWorlds,validateDivineWorlds,divineWorldSpending,validDivineWorldTarget,prepareDivineWorld,applyDivineWorld,endDivineWorldOffers,divineWorldView} from './divine-worlds.mjs';
import {divinePoliticsKinds,registerDivinePolitics,validateDivinePolitics,territoryIncome,validDivinePoliticsTarget,prepareDivinePolitics,applyDivinePolitics,endDivinePoliticalOffers,divinePoliticsView} from './divine-politics.mjs';
import {seaKinds,registerSea,validateSea,seaSpending,validSeaTarget,prepareSea,applySea,seaView,endSeaOffers,seaSoulAction,acceptedSeaAscension} from './sea-of-souls.mjs';
import {kingdomKinds,registerKingdomServices,validateKingdomServices,kingdomSpending,validKingdomTarget,prepareKingdomAction,applyKingdomAction,kingdomServiceView,endKingdomServices} from './patronage-kingdom.mjs';
import {hasCredential} from './professions.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const MAX=Number.MAX_SAFE_INTEGER,DAY=86400,int=(n,a=0,b=MAX)=>Number.isSafeInteger(n)&&n>=a&&n<=b,id=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(k)&&!['__proto__','constructor','prototype'].includes(k);
const live=(s,a)=>!!s.actors[a]?.living&&s.actors[a].living.health.hp>0&&!s.lifecycles?.[a]?.death,known=(s,a,f)=>s.actors[a]?.knowledge.includes(f),acct=(s,a)=>s.patronages?.[a],site=(s,k)=>s.patronageShrines?.[k],firm=(s,a)=>s.divineFirmaments?.[a],rank=(s,a)=>firm(s,a)?.proofs.length??0;
const active=(s,a)=>live(s,a)&&acct(s,a)?.status==='recognised';
const officer=(s,a,o,p)=>{const org=s.organisations?.[o],r=org?.roles?.[org.members?.[a]?.role];return live(s,a)&&r?.permissions.includes(p)&&(!r.credential||hasCredential(s.actors[a],r.credential));};
const descendant=(s,a,m)=>{const pending=[...(s.kinship?.[a]?.parents??[])],seen=new Set();while(pending.length){const x=pending.pop();if(x===m)return true;if(!seen.has(x)){seen.add(x);pending.push(...(s.kinship?.[x]?.parents??[]));}}return false;};
const lineage=(s,a,p)=>!!acct(s,p)?.family&&live(s,a)&&!own(s.divinities,a)&&s.kinship?.[a]?.houses.includes(acct(s,p).family)&&descendant(s,a,s.divinities[p].mortal);
const believer=(s,a,p)=>live(s,a)&&!own(s.divinities,a)&&s.patronageFaith?.[a]===p;
// The hall is an actual educational institution, not a passive talent grant.
// The profession owner supplies the lesson, finite places, fee, wage and proof.
export function validLegacyHallTraining(s,t){
 const p=t.profession,z=s.patronageInvestments?.[p?.legacyHall],d=acct(s,z?.patron);
 return !!z&&z.kind==='legacy-hall'&&!!d?.refinement&&p.employer===d.organisation&&['apprentice','qualify'].includes(p.kind)&&s.mysticismSites?.[z.site]?.location===t.location;
}
export function legacyHallAccess(s,a,t){
 if(!validLegacyHallTraining(s,t))return false;
 const z=s.patronageInvestments[t.profession.legacyHall],g=z.patron,d=acct(s,g),v=s.mysticismSites[z.site];
 return z.status==='built'&&active(s,g)&&site(s,z.site)?.status==='built'&&live(s,a)&&s.actors[a].location===v.location&&known(s,a,v.fact)&&known(s,a,d.fact)&&own(s.organisations[d.organisation]?.members,a)&&(lineage(s,a,g)||believer(s,a,g))&&Object.keys(s.actors).some(teacher=>teacher!==a&&teacher!==g&&s.actors[teacher].location===v.location&&known(s,teacher,v.fact)&&officer(s,teacher,d.organisation,'treasury'));
}
export const patronageIntent='patronage';
export const patronageKinds=['offer-patronage','recognise-patronage','end-patronage','profess-faith','renounce-faith','fund-shrine','build-shrine','offer-warning','receive-warning','decline-warning','revoke-warning','offer-dream','receive-dream','decline-dream','revoke-dream',...['offer-blessing','accept-blessing','decline-blessing','revoke-blessing'],'fund-investment','build-investment',...kingdomKinds,...seaKinds,...divinePoliticsKinds,...divineWorldKinds];
export function incomeRate(s,p){if(!active(s,p))return {lineage:0,territory:0,faith:0,total:0};const n=Object.keys(s.actors).filter(a=>lineage(s,a,p)).length,f=Object.keys(s.patronageFaith??{}).filter(a=>believer(s,a,p)).length,m=firm(s,p),t=territoryIncome(s,p)??new Set([m?.domain,m?.satellite].filter(k=>s.divineDomains?.[k]?.location).map(k=>s.divineDomains[k].location)).size;const investments=legacyInvestmentIncome(s,p,lineage,believer,officer);return {lineage:n,territory:t,faith:f,...(acct(s,p).refinement?{investments}:{}),total:n+10*t+f+investments.total};}
const room=p=>MAX-p.opening-p.passive-p.events;
function credit(s,a,kind,n){const p=acct(s,a),v=Math.min(room(p),n);p[kind]+=v;s.divinities[a].dp+=v;return v;}
// Pay elapsed boundaries using the pre-action state; changes at completion affect later days only.
export function advancePatronage(before,s){for(const [a,p] of Object.entries(s.patronages??{})){const day=Math.floor(s.time/DAY),days=day-p.day,rate=incomeRate(before,a).total;if(days<0)throw Error('patronage chronology');if(days&&rate){const amount=Number(BigInt(days)*BigInt(rate)>BigInt(room(p))?BigInt(room(p)):BigInt(days)*BigInt(rate));credit(s,a,'passive',amount);}p.day=day;}}
// A named accomplishment is a single authored opportunity, not an
// unlimited conversion of professional CP, goods or practice into DP.
function achievementIntent(t){
 if(t?.context)return 'attempt';
 if(t?.nativeChallenge?.kind==='demonstrate')return 'demonstrate';
 if(['work','qualify'].includes(t?.profession?.kind))return t.profession.kind;
 if(t?.goods?.kind==='craft')return 'craft';
 return null;
}
function validAchievement(s,k,p,opening=false){
 const t=s.targets[k],intent=achievementIntent(t);
 if(!intent||!s.actors[p?.actor]?.living||!only(p,['actor','shares','minimumQuality'])||t.context&&t.context.actorId!==p.actor||!rec(p.shares)||!Object.keys(p.shares).length||!Object.entries(p.shares).every(([a,n])=>acct(s,a)&&int(n,1,1000000)))return false;
 const action=t.context??t.profession??t.goods;
 if(action&&(opening?action.uses!==1:!int(action.uses,0,1)))return false;
 if(intent==='craft'&&(!s.goods?.recipes[t.goods.recipe]?.creation||s.goods.recipes[t.goods.recipe].creation.process||!int(p.minimumQuality,1,100)))return false;
 if(intent!=='craft'&&own(p,'minimumQuality'))return false;
 return true;
}
export function registerPatronage(s,inputs){for(const [a,p] of Object.entries(inputs.patronages??{})){const d=s.patronages??={};if(!id(a)||own(d,a)||!own(s.divinities,a)||!only(p,['organisation','location','fact','family','refinement','strategy'])||own(p,'strategy')&&p.strategy!==true||own(p,'refinement')&&p.refinement!==true)throw Error('invalid patronage registration');d[a]={...structuredClone(p),status:'unrecognised',opening:s.divinities[a].dp,passive:0,events:0,spent:0,day:Math.floor(s.time/DAY)};}
 for(const [k,p] of Object.entries(inputs.patronageShrines??{})){const d=s.patronageShrines??={};if(!id(k)||own(d,k)||!only(p,['patron','materials','labour']))throw Error('invalid shrine registration');d[k]={...structuredClone(p),status:'unfunded'};}
 for(const [k,p] of Object.entries(inputs.patronageAchievements??{})){const d=s.patronageAchievements??={};if(!id(k)||own(d,k)||!validAchievement(s,k,p,true)||s.targets[k]?.progress!==0)throw Error('invalid achievement registration');d[k]=structuredClone(p);}registerInvestments(s,inputs);registerKingdomServices(s,inputs);registerSea(s,inputs);registerDivinePolitics(s,inputs);registerDivineWorlds(s,inputs);}
export function validatePatronage(s){for(const k of ['patronages','patronageShrines','patronageFaith','patronageAchievements','patronageAwards','patronageWarnings','patronageBlessings','patronageInvestments'])if(own(s,k)&&!rec(s[k]))throw Error('invalid patronage registry');
 for(const [a,p] of Object.entries(s.patronages??{})){const d=s.divinities?.[a];if(!d||!only(p,['organisation','location','fact','family','status','opening','passive','events','spent','day','refinement','strategy'])||own(p,'strategy')&&p.strategy!==true||own(p,'refinement')&&p.refinement!==true||!own(s.organisations,p.organisation)||!id(p.location)||s.world?.facts?.[p.fact]?.entityId!==p.organisation||s.world.facts[p.fact].kind!=='fact'||own(p,'family')&&(!d.mortal||!s.kinship?.[d.mortal]?.houses.includes(p.family)||s.families?.[p.family]?.organisation!==p.organisation)||!['unrecognised','offered','recognised','ended'].includes(p.status)||![p.opening,p.passive,p.events,p.spent].every(v=>int(v))||room(p)<0||p.spent>p.opening+p.passive+p.events||d.dp!==p.opening+p.passive+p.events-p.spent||p.day!==Math.floor(s.time/DAY))throw Error('invalid patronage account');}
 for(const [a,p] of Object.entries(s.patronageFaith??{}))if(!s.actors[a]?.living||own(s.divinities,a)||!acct(s,p))throw Error('invalid patronage faith');
 for(const [k,z] of Object.entries(s.patronageShrines??{})){const v=s.mysticismSites?.[k],p=acct(s,z?.patron);if(!p||v?.patron!==z.patron||!only(z,['patron','materials','labour','status','builder'])||!own(s.goods?.stocks,p.organisation)||!rec(z.materials)||!Object.keys(z.materials).length||!Object.entries(z.materials).every(([i,n])=>own(s.goods.items,i)&&int(n,1,1000000))||!int(z.labour,60,86400)||!['unfunded','funded','built'].includes(z.status)||(z.status==='built'?(!s.actors[z.builder]?.living||z.builder===z.patron):own(z,'builder')))throw Error('invalid patronage shrine');}
 const sums={};for(const [k,p] of Object.entries(s.patronageAchievements??{})){const t=s.targets[k],award=s.patronageAwards?.[k];if(!validAchievement(s,k,p))throw Error('invalid patronage achievement');if(own(s.patronageAwards,k)){if(!only(award,['revision','credits'])||!int(award.revision,1,s.revision)||!rec(award.credits)||!Object.entries(award.credits).every(([a,n])=>own(p.shares,a)&&int(n,0,p.shares[a])))throw Error('invalid patronage award');for(const [a,n] of Object.entries(award.credits))sums[a]=(sums[a]??0)+n;}}
 if(Object.keys(s.patronageAwards??{}).some(k=>!own(s.patronageAchievements,k))||Object.entries(s.patronages??{}).some(([a,p])=>p.events!==(sums[a]??0)))throw Error('invalid patronage award totals');
 for(const [k,w] of Object.entries(s.patronageWarnings??{})){const p=s.targets[k]?.patronage;if(!messageOffer(p?.kind)||!only(w,['status','until'])||!['offered','received','declined','revoked'].includes(w.status)||!int(w.until,1,MAX)||w.until-s.time>300)throw Error('invalid patronage warning');}
 validateBlessings(s);validateInvestments(s);validateKingdomServices(s);validateSea(s);validateDivinePolitics(s);validateDivineWorlds(s);for(const [a,p] of Object.entries(s.patronages??{})){const spent=500*Object.values(s.patronageShrines??{}).filter(z=>z.patron===a&&z.status!=='unfunded').length+Object.keys(s.patronageWarnings??{}).filter(k=>s.targets[k].patronage.patron===a).reduce((n,k)=>n+messageCost(s.targets[k].patronage),0)+Object.keys(s.patronageBlessings??{}).filter(k=>blessOffer(s,k).patron===a).reduce((n,k)=>n+blessingCosts[blessOffer(s,k).effect][0],0)+Object.values(s.patronageInvestments??{}).filter(z=>z.patron===a&&z.status!=='unfunded').reduce((n,z)=>n+investmentCosts[z.kind][0],0)+kingdomSpending(s,a)+seaSpending(s,a)+divineWorldSpending(s,a);if(p.spent!==spent)throw Error('invalid patronage expenditure totals');}
 for(const t of Object.values(s.targets))if(own(t,'patronage'))validatePatronageTarget(s,t);}
export function validatePatronageTarget(s,t){const p=t.patronage,d=acct(s,p?.patron),fields=ks=>only(p,['kind','patron','seconds',...ks]);if(!d||!only(t,['location','progress','patronage','secret','opportunity'])||!patronageKinds.includes(p.kind)||!int(p.seconds,1,86400))throw Error('invalid patronage target');let ok;
 if(divineWorldKinds.includes(p.kind))ok=validDivineWorldTarget(s,t,p,fields);
 else if(divinePoliticsKinds.includes(p.kind))ok=validDivinePoliticsTarget(s,t,p,fields);
 else if(seaKinds.includes(p.kind))ok=validSeaTarget(s,t,p,fields);
 else if(kingdomKinds.includes(p.kind))ok=validKingdomTarget(s,t,p,fields);
 else if(['fund-shrine','build-shrine'].includes(p.kind)){const z=site(s,p.site);ok=fields(['site'])&&z?.patron===p.patron&&(p.kind==='fund-shrine'||t.location===s.mysticismSites[p.site].location&&p.seconds===z.labour);}
 else if(investmentKinds.includes(p.kind)){const z=investment(s,p.investment);ok=fields(['investment'])&&z?.patron===p.patron&&(p.kind==='fund-investment'||t.location===s.mysticismSites[z.site].location&&p.seconds===z.labour);}
 else if(messageOffer(p.kind))ok=fields(['site','recipient','fact'])&&site(s,p.site)?.patron===p.patron&&s.actors[p.recipient]?.living&&p.recipient!==p.patron&&s.world.facts[p.fact]?.kind==='fact';
 else if(['receive-warning','decline-warning','revoke-warning','receive-dream','decline-dream','revoke-dream'].includes(p.kind)){const w=s.targets[p.offer]?.patronage;ok=fields(['offer'])&&messageOffer(w?.kind)&&p.kind.split('-')[1]===w.kind.split('-')[1]&&w.patron===p.patron&&(p.kind.startsWith('revoke-')||t.location===s.mysticismSites[w.site].location);}
 else if(p.kind==='offer-blessing')ok=fields(['site','recipient','mission','effect'])&&validBlessingOffer(s,p);
 else if(blessingKinds.includes(p.kind)){const w=blessOffer(s,p.offer);ok=fields(['offer'])&&w?.kind==='offer-blessing'&&w.patron===p.patron&&(p.kind==='revoke-blessing'||t.location===s.mysticismSites[w.site].location);}
 else ok=fields([])&&(!['recognise-patronage','profess-faith'].includes(p.kind)||t.location===d.location);if(!ok)throw Error('invalid patronage action');}
const waiting=(s,k,n)=>s.patronageWarnings?.[k]?.status==='offered'&&s.patronageWarnings[k].until>s.time&&s.patronageWarnings[k].until-s.time>=n;
export function preparePatronage(s,q,t){const p=t.patronage,a=q.actorId,g=p?.patron,d=acct(s,g),k=p?.kind,bad={reason:'patronage-capability'};if(!p||!d||(!live(s,a)||!known(s,a,d.fact))&&!seaSoulAction(s,q,t)&&!divinePoliticsKinds.includes(k)&&!divineWorldKinds.includes(k)||s.actors[a].location!==t.location)return bad;const plan={p,action:{cost:0,seconds:p.seconds,dc:0},dp:0,deu:0};const pay=(dp,deu)=>s.divinities[g].dp>=dp&&rank(s,g)>=3&&firm(s,g).deu>=deu?{...plan,dp,deu}:bad;
 if(divineWorldKinds.includes(k))return prepareDivineWorld(s,q,t,plan,pay);
 if(divinePoliticsKinds.includes(k))return prepareDivinePolitics(s,q,t,plan);
 if(seaKinds.includes(k))return prepareSea(s,q,t,plan,pay);
 if(kingdomKinds.includes(k))return prepareKingdomAction(s,q,t,plan,pay);
 if(investmentKinds.includes(k))return prepareInvestment(s,q,plan,pay);
 if(blessingKinds.includes(k))return prepareBlessing(s,q,t,plan,pay);
 if(k==='offer-patronage')return a===g&&['unrecognised','ended'].includes(d.status)?plan:bad;
 if(k==='recognise-patronage')return a!==g&&d.status==='offered'&&live(s,g)&&officer(s,a,d.organisation,'appoint')?plan:bad;
 if(k==='end-patronage')return ['offered','recognised'].includes(d.status)&&(a===g||officer(s,a,d.organisation,'appoint')&&t.location===d.location)?plan:bad;
 if(k==='renounce-faith')return s.patronageFaith?.[a]===g?plan:bad;
 if(k==='profess-faith')return active(s,g)&&!own(s.divinities,a)&&!own(s.patronageFaith,a)?plan:bad;
 const z=site(s,p.site),v=s.mysticismSites?.[p.site];if(k==='fund-shrine')return a===g&&active(s,g)&&z?.status==='unfunded'&&known(s,a,v.fact)?pay(500,1000):bad;
 if(k==='build-shrine'){const stock=s.goods.stocks[d.organisation];return active(s,g)&&a!==g&&z?.status==='funded'&&known(s,a,v.fact)&&officer(s,a,d.organisation,'treasury')&&Object.entries(z.materials).every(([i,n])=>(stock[i]??0)>=n)&&s.actors[a].mana>=2?{...plan,action:{...plan.action,cost:2}}:bad;}
 if(messageOffer(k))return a===g&&active(s,g)&&z?.status==='built'&&known(s,a,v.fact)&&known(s,a,p.fact)&&live(s,p.recipient)&&known(s,p.recipient,v.fact)&&!known(s,p.recipient,p.fact)&&(lineage(s,p.recipient,g)||believer(s,p.recipient,g))&&!own(s.patronageWarnings,q.targetId)&&s.time<=MAX-p.seconds-300?pay(messageCost(p),k==='offer-dream'?50:100):bad;
 const w=s.targets[p.offer]?.patronage,sh=site(s,w?.site);if(!w||!waiting(s,p.offer,p.seconds))return bad;
 if(k.startsWith('revoke-'))return a===g?plan:bad;
 if(a!==w.recipient||!known(s,a,s.mysticismSites[w.site].fact))return bad;
 if(k.startsWith('decline-'))return plan;
 return k.startsWith('receive-')&&active(s,g)&&sh.status==='built'&&(lineage(s,a,g)||believer(s,a,g))&&!known(s,a,w.fact)?plan:bad;}
export function applyPatronage(s,q,plan,success=true){const {p,dp,deu}=plan,a=q.actorId,g=p.patron,d=acct(s,g),k=p.kind;d.spent+=dp;s.divinities[g].dp-=dp;if(deu)firm(s,g).deu-=deu;
 if(divineWorldKinds.includes(k))return {kind:k,dpSpent:dp,deuSpent:deu,...applyDivineWorld(s,q,plan)};
 if(divinePoliticsKinds.includes(k))return {kind:k,dpSpent:dp,deuSpent:deu,...applyDivinePolitics(s,q,plan)};
 if(seaKinds.includes(k))return {kind:k,dpSpent:dp,deuSpent:deu,...applySea(s,q,plan)};
 if(kingdomKinds.includes(k))return {kind:k,dpSpent:dp,deuSpent:deu,...applyKingdomAction(s,q,plan,success)};
 if(investmentKinds.includes(k))applyInvestment(s,q,p);else if(blessingKinds.includes(k))applyBlessing(s,q,p);else if(k==='offer-patronage')d.status='offered';else if(k==='recognise-patronage')d.status='recognised';else if(k==='end-patronage'){d.status='ended';endKingdomServices(s,g);endSeaOffers(s,g);endDivinePoliticalOffers(s,g);endDivineWorldOffers(s,g);for(const [id,w] of Object.entries(s.patronageWarnings??{}))if(s.targets[id].patronage.patron===g&&w.status==='offered')w.status='revoked';for(const [id,b] of Object.entries(s.patronageBlessings??{}))if(blessOffer(s,id).patron===g&&['offered','accepted'].includes(b.status))b.status='revoked';}else if(k==='profess-faith')(s.patronageFaith??={})[a]=g;else if(k==='renounce-faith')delete s.patronageFaith[a];else if(k==='fund-shrine')site(s,p.site).status='funded';else if(k==='build-shrine'){const z=site(s,p.site),stock=s.goods.stocks[d.organisation];for(const [i,n] of Object.entries(z.materials)){stock[i]-=n;if(!stock[i])delete stock[i];}z.status='built';z.builder=a;}else if(messageOffer(k))(s.patronageWarnings??={})[q.targetId]={status:'offered',until:s.time+300};else {s.patronageWarnings[p.offer].status=k.startsWith('receive-')?'received':k.startsWith('decline-')?'declined':'revoked';if(k.startsWith('receive-'))s.actors[a].knowledge.push(s.targets[p.offer].patronage.fact);}
 return {kind:k,dpSpent:dp,deuSpent:deu,...(k.startsWith('receive-')?{learned:s.targets[p.offer].patronage.fact}:{})};}
export function awardPatronage(s,q,result){const p=s.patronageAchievements?.[q.targetId];if(!p||p.actor!==q.actorId||!result.success||q.intent!==achievementIntent(s.targets[q.targetId])||own(s.patronageAwards,q.targetId)||q.intent==='craft'&&(!result.inventory?.creation||result.inventory.creation.quality<p.minimumQuality))return;const credits={};for(const [a,n] of Object.entries(p.shares))if(active(s,a)&&(lineage(s,q.actorId,a)||believer(s,q.actorId,a)))credits[a]=credit(s,a,'events',n);(s.patronageAwards??={})[q.targetId]={revision:s.revision,credits};return {...credits};}
// Optional independent stewardship of an existing patron's institutions.
 // Only publicly known local actions are proposed. Normal preparation
 // remains the authority for rank, DP, DEU, material and officer gates.
// A candidate's own opportunities are independent of a patron's
// strategy flag. No decision on behalf of a player or another soul.
export function seaContinuityGoals(s,a){
 const actor=s.actors[a],n=actor?.agency;if(!n)return [];
 const p=n.personality,goals=[],disposition=other=>{const r=n.relationships[other];return (r?.trust??0)-(r?.resentment??0);};
 // Accepted Sea sponsorship enables the candidate to choose its existing
 // ascension action; no new transition type or transfer of authority.
 for(const id of Object.keys(s.seaTransitions??{})){
  const offer=s.targets[id]?.patronage,targetId=offer?.mission,t=s.targets[targetId];
  if(!acceptedSeaAscension(s,a,id)||t.secret||p.ambition<65||p.caution>60||disposition(offer.patron)<20||n.goals.some(g=>!g.done&&g.targetId===targetId))continue;
  goals.push({id:targetId,targetId,intent:'ascend',source:'sea-continuity',motive:'survival',priority:85,repeat:false,done:false});
 }
 for(const [targetId,t] of Object.entries(s.targets)){
  const k=t.patronage?.kind,q={actorId:a,targetId,intent:patronageIntent};
  if(!k||t.secret||t.location!==actor.location||n.goals.some(g=>!g.done&&g.targetId===targetId)||!seaSoulAction(s,q,t))continue;
  let priority=0,motive='growth';
  if(['awaken-sea-candidate','stabilize-sea-candidate'].includes(k)&&p.ambition+p.diligence>=100)priority=45;
  if(k==='offer-sea-mentorship'&&t.patronage.teacher&&p.compassion>=60&&p.diligence>=50){priority=45;motive='aid';}
  if(['receive-sea-mentorship','decline-sea-mentorship'].includes(k)){
   const offer=s.targets[t.patronage.offer]?.patronage,teacher=offer?.teacher?s.seaCandidates?.[offer.teacher]?.actor:offer?.patron;
   if(k==='receive-sea-mentorship'&&p.diligence>=50&&disposition(teacher)>=10)priority=50;
   if(k==='decline-sea-mentorship'&&disposition(teacher)<=-20)priority=55;
  }
  if(k==='decline-preservation'&&disposition(t.patronage.patron)<=-30){priority=95;motive='survival';}
  if(k==='accept-preservation'&&p.caution>=50&&disposition(t.patronage.patron)>-30){priority=90;motive='survival';}
  if(k==='renew-preservation'&&p.caution>=50&&s.seaPreservations?.[a]?.until-s.time<=300){priority=95;motive='survival';}
  if(k==='accept-transition'){
   const r=n.relationships[t.patronage.patron];
   if(p.ambition>=65&&p.caution<=60&&(r?.trust??0)-(r?.resentment??0)>=20){priority=80;motive='survival';}
  }
  // The candidate's own prior acceptance is checked by the native
  // planner. No automatic ascension or forced new incarnation.
  if(k==='decline-transition'&&disposition(t.patronage.patron)<=-30){priority=95;motive='survival';}
  if(k==='complete-reincarnation'&&p.ambition>=65&&p.caution<=60&&disposition(t.patronage.patron)>=20){priority=85;motive='survival';}
  if(!priority||preparePatronage(s,q,t).reason)continue;
  goals.push({id:targetId,targetId,intent:patronageIntent,source:'sea-continuity',motive,priority,repeat:false,done:false});
 }
 return goals;
}
export function patronageGoals(s,a){
 const actor=s.actors[a],n=actor?.agency;if(!n||!live(s,a))return [];
 const out=[];
 for(const [targetId,t] of Object.entries(s.targets)){
  const p=t.patronage,d=acct(s,p?.patron);
  if(!d||t.secret||t.location!==actor.location||n.goals.some(g=>!g.done&&g.targetId===targetId))continue;
  const god=a===p.patron,kind=p.kind,personality=n.personality;
  // A deity's own opt-in strategy governs personal political replies even
  // when the sender has not opted into automated stewardship. The owner
  // checks actual council/world knowledge rather than unrelated patron facts.
  const political=divinePoliticsKinds.includes(kind)||divineWorldKinds.includes(kind);
  const personalReply=['accept-pantheon','decline-pantheon','accept-pantheon-aid','decline-pantheon-aid'].includes(kind);
  if(!d.strategy&&!(personalReply&&acct(s,a)?.strategy)||!political&&!known(s,a,d.fact))continue;
  const disposition=other=>{const r=n.relationships[other];return (r?.trust??0)-(r?.resentment??0);};
  const friendly=other=>disposition(other)>=20;
  let priority=0,motive='duty';
  if(god&&personality.ambition+personality.diligence>=100){
   if(kind==='offer-patronage')priority=35;
   if(['offer-territory','offer-pantheon','propose-world-anchor','release-kingdom-world','consecrate-kingdom-world'].includes(kind))priority=38;
   if(kind==='invite-deity'&&friendly(p.recipient))priority=35;
   if(kind==='offer-pantheon-aid'&&friendly(p.recipient)&&personality.compassion>=60){priority=40;motive='aid';}
   if(kind==='offer-world-supply'&&personality.compassion>=50){priority=42;motive='aid';}
   if(kind==='search-sea'&&personality.ambition>=65&&personality.caution<=60&&s.divinities[a].dp>=200*p.count){priority=25;motive='growth';}
   if(kind==='offer-sea-mentorship'&&!p.teacher&&personality.compassion>=60&&firm(s,a)?.deu>=500){priority=35;motive='aid';}
   if(['offer-transition','offer-preservation'].includes(kind)&&personality.compassion>=65){priority=35;motive='aid';}
   // Voluntary, prospective aid uses a known recipient and an actual
   // authored opportunity. Preparation still owns all knowledge, rank,
   // eligibility, cost and consent restrictions.
   if(['offer-warning','offer-dream','offer-blessing'].includes(kind)&&personality.compassion>=60&&(friendly(p.recipient)||lineage(s,p.recipient,a))){priority=45;motive='aid';}
   if(kind==='fund-shrine'||kind==='fund-investment'||kind==='fund-sanctuary'){
    const z=kind==='fund-shrine'?site(s,p.site):kind==='fund-sanctuary'?s.patronageSanctuaries?.[p.sanctuary]:investment(s,p.investment);
    const materials=s.goods?.stocks?.[d.organisation];
    // Avoid funding projects that the mortal estate cannot currently
    // supply. No stock transfer, builder assignment or forced worship.
    if(z?.status==='unfunded'&&Object.entries(z.materials).every(([k,v])=>(materials?.[k]??0)>=v))priority=kind==='fund-shrine'?40:kind==='fund-sanctuary'?38:z.kind==='legacy-hall'?38:30;
   }
  }else if(!god&&personality.diligence>=50){
   if(kind==='recognise-patronage'){
    const r=n.relationships[p.patron];
    if((r?.trust??0)-(r?.resentment??0)>=0&&personality.compassion>=35)priority=35;
   }
   if(['build-shrine','build-investment','build-sanctuary'].includes(kind))priority=45;
   if(['recognise-territory','ratify-pantheon','accept-world-anchor','recognise-kingdom-domain','resume-kingdom-world'].includes(kind)&&friendly(p.patron))priority=40;
   if(kind==='build-kingdom-settlement')priority=45;
   if(kind==='petition-world-residence'&&friendly(p.patron)&&personality.ambition>=60){priority=35;motive='growth';}
   if(kind==='accept-world-residence'&&personality.compassion>=50&&friendly(s.targets[p.offer]?.patronage?.resident)){priority=42;motive='aid';}
   if(kind==='receive-world-supply'&&friendly(p.patron))priority=45;
   if(['accept-pantheon','accept-pantheon-aid'].includes(kind)&&friendly(p.patron))priority=40;
   if(['decline-pantheon','decline-pantheon-aid','reject-territory','decline-world-anchor','reject-kingdom-domain','decline-world-supply'].includes(kind)&&disposition(p.patron)<=-20)priority=50;
   if(kind==='decline-world-residence'&&disposition(s.targets[p.offer]?.patronage?.resident)<=-20)priority=50;
   if(kind==='dissolve-pantheon'&&s.divinePantheons?.[p.pantheon]?.status==='offered'&&disposition(p.patron)<=-30)priority=55;
   if(kind==='end-patronage'&&d.status==='offered'&&disposition(p.patron)<=-30)priority=55;
  }
  // Personal decisions do not depend on holding office or being diligent.
  // Actual authority, consent, locality and deadlines are checked below.
  if(!god&&personalReply&&acct(s,a)?.strategy){
   if(['accept-pantheon','accept-pantheon-aid'].includes(kind)&&friendly(p.patron))priority=40;
   if(['decline-pantheon','decline-pantheon-aid'].includes(kind)&&disposition(p.patron)<=-20)priority=55;
  }
  if(!god&&['withdraw-world-residence','leave-world-residence'].includes(kind)&&disposition(p.patron)<=-30){priority=60;motive='social';}
  // A member can independently leave a hostile divine council. The
  // political owner still checks membership and authority and revokes offers.
  if(god&&kind==='leave-pantheon'){const c=s.divinePantheons?.[p.pantheon];if(c&&disposition(c.founder)<=-30)priority=55;}
  // Belief and personal acceptance are independent of office or diligence.
  // Hysteresis prevents neutral relationships from causing faith churn.
  if(!god&&!own(s.divinities,a)){
   if(kind==='profess-faith'&&disposition(p.patron)>=40){priority=30;motive='social';}
   if(kind==='renounce-faith'&&disposition(p.patron)<=-30){priority=55;motive='social';}
  }
  if(!god){
   if(['receive-warning','receive-dream','accept-blessing'].includes(kind)&&friendly(p.patron)){priority=65;motive='duty';}
   if(['decline-warning','decline-dream','decline-blessing'].includes(kind)&&disposition(p.patron)<=-20){priority=65;motive='duty';}
   if(kind==='offer-kingdom-care'&&personality.compassion>=50||kind==='deliver-kingdom-care'&&personality.compassion>=35){priority=55;motive='aid';}
   if(kind==='accept-kingdom-care'&&friendly(s.patronageCare?.[p.service]?.provider)){priority=65;motive='survival';}
  }
  if(!priority)continue;
  const plan=preparePatronage(s,{actorId:a,targetId,intent:patronageIntent},t);
  if(plan.reason)continue;
  // Keep a discretionary reserve rather than consume the last DP/DEU on
  // autonomous gifts. Explicit authored goals retain ordinary legal costs.
  if(god&&['offer-warning','offer-dream','offer-blessing'].includes(kind)&&(s.divinities[a].dp-plan.dp<plan.dp||firm(s,a).deu-plan.deu<plan.deu))continue;
  out.push({id:targetId,targetId,intent:patronageIntent,source:'patronage-strategy',motive,priority,repeat:false,done:false});
 }
 return out;
}
export function patronageView(s,a){const p=acct(s,a),warnings=Object.entries(s.patronageWarnings??{}).flatMap(([id,w])=>{const t=s.targets[id].patronage;return t.recipient===a&&waiting(s,id,0)?[{id,patron:t.patron,site:t.site,until:w.until,...(t.kind==='offer-dream'?{kind:'dream'}:{})}]:[];});const offers=Object.entries(s.patronages??{}).filter(([god,d])=>d.status==='offered'&&live(s,god)&&known(s,a,d.fact)&&officer(s,a,d.organisation,'appoint')).map(([god,d])=>({patron:god,organisation:d.organisation}));const blessings=blessingView(s,a);return {...divineWorldView(s,a),...divinePoliticsView(s,a),...seaView(s,a),...kingdomServiceView(s,a),...(blessings.length?{patronageBlessings:blessings}:{}),...(offers.length?{patronageOffers:offers}:{}),...(p?{patronage:{organisation:p.organisation,status:p.status,opening:p.opening,passive:p.passive,events:p.events,spent:p.spent,rate:incomeRate(s,a),investments:Object.entries(s.patronageInvestments??{}).filter(([,z])=>z.patron===a).map(([id,z])=>({id,kind:z.kind,status:z.status})),shrines:Object.entries(s.patronageShrines??{}).filter(([,z])=>z.patron===a).map(([id,z])=>({id,status:z.status}))}}:{}),...(own(s.patronageFaith,a)?{faith:s.patronageFaith[a]}:{}),...(warnings.length?{patronageWarnings:warnings}:{})};}

// Scoped prospective blessings: one accepted grant per named contextual feat.
const blessingCosts=Object.freeze({fate:[100,500,3,3],fortune:[300,2000,6,5],aegis:[250,1500,0,4],'greater-fortune':[1500,50000,12,9],'sovereign-aegis':[6000,1000000,0,12]});
const protective=effect=>['aegis','sovereign-aegis'].includes(effect);
const higher=effect=>['greater-fortune','sovereign-aegis'].includes(effect);
export const blessingCapacity=p=>p.effect==='sovereign-aegis'?(p.array?240:180):(p.array?20:12);
const messageCost=p=>p.kind==='offer-dream'?25:50;
const messageOffer=k=>['offer-warning','offer-dream'].includes(k);
const blessingKinds=['offer-blessing','accept-blessing','decline-blessing','revoke-blessing'];
const eligible=(s,a,g)=>lineage(s,a,g)||believer(s,a,g);
const blessOffer=(s,id)=>s.targets[id]?.patronage;
const blessActive=(s,id,n=0)=>{const b=s.patronageBlessings?.[id],p=blessOffer(s,id);return !!b&&['offered','accepted'].includes(b.status)&&b.until>s.time&&b.until-s.time>=n&&active(s,p.patron);};
function validBlessingOffer(s,p){const t=s.targets[p.mission],v=s.mysticismSites?.[p.site];return own(blessingCosts,p.effect)&&(!higher(p.effect)||acct(s,p.patron)?.refinement===true)&&site(s,p.site)?.patron===p.patron&&p.recipient!==p.patron&&!!s.actors[p.recipient]?.living&&t?.context?.actorId===p.recipient&&t.location===v?.location&&(!protective(p.effect)||!!t.physical||(t.combat?.kind==='guard'&&t.combat.mode==='counter'||t.combat?.kind==='battlefield'&&t.combat.mode==='protect')&&t.combat.scaling==='patronage');}
function validateBlessings(s){for(const [k,b] of Object.entries(s.patronageBlessings??{})){const p=blessOffer(s,k);if(p?.kind!=='offer-blessing'||!validBlessingOffer(s,p)||!only(b,['status','until','array'])||!['offered','accepted','declined','revoked','spent'].includes(b.status)||!int(b.until,1,MAX)||b.until-s.time>(b.array?1200:600)||own(b,'array')&&(b.array!==true||!Object.values(s.patronageInvestments??{}).some(z=>z.kind==='array'&&z.status==='built'&&z.site===p.site&&z.patron===p.patron)))throw Error('invalid patronage blessing');}const accepted=new Set();for(const [k,b] of Object.entries(s.patronageBlessings??{}))if(b.status==='accepted'&&blessActive(s,k)){const p=blessOffer(s,k);if(accepted.has(p.mission))throw Error('duplicate accepted blessing');accepted.add(p.mission);}}
function prepareBlessing(s,q,t,plan,pay){const p=plan.p,a=q.actorId,g=p.patron,bad={reason:'patronage-capability'},n=p.seconds;
 if(p.kind==='offer-blessing'){const v=s.mysticismSites[p.site],task=s.targets[p.mission],price=blessingCosts[p.effect];return a===g&&active(s,g)&&validBlessingOffer(s,p)&&site(s,p.site).status==='built'&&known(s,a,v.fact)&&known(s,p.recipient,v.fact)&&eligible(s,p.recipient,g)&&task.context.uses===1&&rank(s,g)>=price[3]&&!own(s.patronageBlessings,q.targetId)&&s.time<=MAX-n-1200?pay(price[0],price[1]):bad;}
 const x=blessOffer(s,p.offer),b=s.patronageBlessings?.[p.offer];if(!x||!blessActive(s,p.offer,n))return bad;
 if(p.kind==='revoke-blessing')return a===g?plan:bad;
 if(a!==x.recipient||!known(s,a,s.mysticismSites[x.site].fact))return bad;
 if(p.kind==='decline-blessing')return plan;
 return b.status==='offered'&&eligible(s,a,g)&&s.targets[x.mission].context.uses===1&&!Object.keys(s.patronageBlessings??{}).some(k=>k!==p.offer&&blessOffer(s,k).mission===x.mission&&s.patronageBlessings[k].status==='accepted'&&blessActive(s,k))?plan:bad;}
function applyBlessing(s,q,p){if(p.kind==='offer-blessing')(s.patronageBlessings??={})[q.targetId]={status:'offered',until:s.time+(arrayActive(s,p)?1200:600),...(arrayActive(s,p)?{array:true}:{})};else s.patronageBlessings[p.offer].status=p.kind==='accept-blessing'?'accepted':p.kind==='decline-blessing'?'declined':'revoked';}
export function preparePatronageEffect(s,q,t,seconds){if(q.intent!=='attempt'||t.context?.actorId!==q.actorId||t.context.uses!==1)return null;for(const [id,b] of Object.entries(s.patronageBlessings??{})){const p=blessOffer(s,id);if(b.status==='accepted'&&p.mission===q.targetId&&p.recipient===q.actorId&&blessActive(s,id,seconds)&&eligible(s,q.actorId,p.patron)&&known(s,q.actorId,s.mysticismSites[p.site].fact)&&s.actors[q.actorId].location===t.location)return {id,effect:p.effect,modifier:blessingCosts[p.effect][2]+(b.array&&arrayActive(s,p)&&!protective(p.effect)?2:0),...(b.array&&arrayActive(s,p)?{array:true}:{})};}return null;}
// Called on the final physical plan, after other protection. Never removes injury/fatal metadata.
export function applyPatronageEffect(s,plan,physical,success){if(!plan)return {plan:physical};s.patronageBlessings[plan.id].status='spent';let absorbed=0;const key=success?'onSuccess':'onFailure',e=physical?.[key];if(protective(plan.effect)&&e?.damage>0){absorbed=Math.min(blessingCapacity(plan),e.damage);const damage=e.damage-absorbed;physical={...physical,[key]:{...e,damage,...(plan.effect==='sovereign-aegis'&&!damage?{injury:undefined,fatal:false}:{})}};}return {plan:physical,report:{effect:plan.effect,modifier:plan.modifier,absorbed}};}
function blessingView(s,a){return Object.entries(s.patronageBlessings??{}).flatMap(([id,b])=>{const p=blessOffer(s,id);return (p.patron===a||p.recipient===a)&&blessActive(s,id)?[{id,patron:p.patron,recipient:p.recipient,mission:p.mission,effect:p.effect,status:b.status,until:b.until}]:[];});}

// Investment does not create essence or grant inherited traits. Real institutions build the assets.
const investmentCosts=Object.freeze({vein:[2000,5000,5],array:[5000,10000,6],'legacy-hall':legacyHallPrice});
const investmentKinds=['fund-investment','build-investment'];
const investment=(s,k)=>s.patronageInvestments?.[k];
function registerInvestments(s,inputs){for(const [k,v] of Object.entries(inputs.patronageInvestments??{})){const d=s.patronageInvestments??={};if(!id(k)||own(d,k)||!only(v,['patron','site','kind','materials','labour','source','increase']))throw Error('invalid patronage investment registration');d[k]={...structuredClone(v),status:'unfunded'};}}
const ownedSource=(s,z)=>{const m=firm(s,z.patron),v=s.mysticismSites[z.site],x=s.divineEssenceSources?.[z.source];return !!x&&x.law===m?.law&&x.location===v.location&&[m.domain,m.satellite].some(k=>s.divineDomains?.[k]?.location===x.location);};
function validateInvestments(s){const sources=new Set(),arrays=new Set(),halls=new Set();for(const [k,z] of Object.entries(s.patronageInvestments??{})){const p=acct(s,z?.patron),x=s.divineEssenceSources?.[z?.source];if(!id(k)||!p||!only(z,['patron','site','kind','materials','labour','source','increase','status','builder','baseCapacity'])||!own(investmentCosts,z.kind)||site(s,z.site)?.patron!==z.patron||!own(s.goods?.stocks,p.organisation)||!rec(z.materials)||!Object.keys(z.materials).length||!Object.entries(z.materials).every(([i,n])=>own(s.goods.items,i)&&int(n,1,1000000))||!int(z.labour,60,86400)||!['unfunded','funded','built'].includes(z.status)||(z.status==='built'?(!s.actors[z.builder]?.living||z.builder===z.patron):own(z,'builder')))throw Error('invalid patronage investment');
 if(z.kind==='vein'){if(!ownedSource(s,z)||sources.has(z.source)||!int(z.increase,1,1000000000)||(z.status==='built'?(!int(z.baseCapacity,1,MAX-z.increase)||x.capacity!==z.baseCapacity+z.increase):own(z,'baseCapacity')||x.capacity>MAX-z.increase))throw Error('invalid spiritual vein');sources.add(z.source);}else if(z.kind==='array'){if(!p.family||arrays.has(z.site)||own(z,'source')||own(z,'increase')||own(z,'baseCapacity'))throw Error('invalid lineage array');arrays.add(z.site);}else{if(!p.refinement||halls.has(z.site)||own(z,'source')||own(z,'increase')||own(z,'baseCapacity'))throw Error('invalid legacy hall');halls.add(z.site);}}}
const arrayActive=(s,p)=>Object.values(s.patronageInvestments??{}).some(z=>z.kind==='array'&&z.status==='built'&&z.site===p.site&&z.patron===p.patron)&&lineage(s,p.recipient,p.patron);
function prepareInvestment(s,q,plan,pay){const p=plan.p,z=investment(s,p.investment),a=q.actorId,g=p.patron,bad={reason:'patronage-capability'},d=acct(s,g);if(!z||z.patron!==g||z.kind==='legacy-hall'&&!d.refinement||!active(s,g)||site(s,z.site)?.status!=='built'||!known(s,a,s.mysticismSites[z.site].fact))return bad;
 if(z.kind==='vein'&&(!ownedSource(s,z)||!known(s,a,s.divineEssenceSources[z.source].fact)))return bad;
 if(p.kind==='fund-investment'){const c=investmentCosts[z.kind];return a===g&&z.status==='unfunded'&&rank(s,g)>=c[2]?pay(c[0],c[1]):bad;}
 const stock=s.goods.stocks[d.organisation];return a!==g&&z.status==='funded'&&officer(s,a,d.organisation,'treasury')&&Object.entries(z.materials).every(([i,n])=>(stock[i]??0)>=n)&&s.actors[a].mana>=2?{...plan,action:{...plan.action,cost:2}}:bad;}
function applyInvestment(s,q,p){const z=investment(s,p.investment);if(p.kind==='fund-investment'){z.status='funded';return;}const stock=s.goods.stocks[acct(s,p.patron).organisation];for(const [i,n] of Object.entries(z.materials)){stock[i]-=n;if(!stock[i])delete stock[i];}z.status='built';z.builder=q.actorId;if(z.kind==='vein'){const x=s.divineEssenceSources[z.source];z.baseCapacity=x.capacity;x.capacity+=z.increase;}}
