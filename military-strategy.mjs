import {opposingSides,militaryHostile} from './military-territory.mjs';
// Fictional campaign deliberation: own formation readiness and explicitly
// observed reports. No inspection of hidden opponent strength in scoring.
const own=(o,k)=>!!o&&Object.hasOwn(o,k),DAY=86400;
const integer=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const objectives=['defend','conquer','preserve'];
export const recurringOrders=['muster','resupply','stock-depot','draw-depot','convoy','march','withdraw','rally','recover-wounded','recon','engage','battle','breach','repair-wall','demobilize','requisition','supply-prisoners','relief','rebuild','resettle','release-surplus','repatriate','civilian-convoy','collect-levy','fund-settlement','purchase-provisions','sell-provisions','civic-service','purchase-service-supplies'];
const militaryOrder=t=>t.warfare??(t.combat?.kind==='battlefield'?t.combat:null);
const known=(s,a,t)=>t.context?.actorId===a&&t.context.requiresKnowledge.every(k=>s.actors[a].knowledge.includes(k));
export function validateMilitaryStrategy(s,a){
 const n=s.actors[a].agency,p=n.militaryStrategy;
 if(!own(n,'militaryStrategy'))return;
 if(!p||typeof p!=='object'||Array.isArray(p)||Object.keys(p).length!==2||!objectives.includes(p.objective)||!Array.isArray(p.campaigns)||!p.campaigns.length||new Set(p.campaigns).size!==p.campaigns.length||p.campaigns.some(k=>typeof k!=='string'||!own(s.militaryCampaigns,k)))throw Error('invalid military strategy');
}
export function validateMilitaryIntel(s,k,u){
 if(!own(u,'intel'))return;
 const x=u.intel;
 if(!x||typeof x!=='object'||Array.isArray(x)||Object.keys(x).some(k=>!['front','time','revision','estimate','formations','target','nativeSignals','nativeThreat'].includes(k))||x.nativeThreat!==undefined&&!['limited','formidable','overwhelming'].includes(x.nativeThreat)||x.nativeSignals!==undefined&&!integer(x.nativeSignals,0,Number.MAX_SAFE_INTEGER)||!own(s.militaryFronts,x.front)||!s.militaryCampaigns[s.militaryFronts[x.front].campaign].sides.includes(u.org)||!integer(x.time,0,s.time)||!integer(x.revision,1,s.revision)||!['none','small','substantial','vast'].includes(x.estimate)||!integer(x.formations,0,Number.MAX_SAFE_INTEGER)||typeof x.target!=='string'||s.targets[x.target]?.warfare?.kind!=='recon'||s.targets[x.target].warfare.unit!==k||s.targets[x.target].warfare.front!==x.front)throw Error('invalid military intelligence');
}
export function freshIntel(s,u,front){const x=u.intel;return x&&x.front===front&&s.time-x.time<3*DAY?x:null;}
export function prepareRecon(s,p){
 const u=s.militaryUnits[p.unit],f=s.militaryFronts[p.front];
 if(u.intel?.front===p.front&&s.time-u.intel.time<DAY)return {reason:'military-intelligence-current'};
 // Resolve an explicit local observation; only coarse anonymous counts emerge.
 const w=s.militaryCampaigns[p.campaign],seen=Object.values(s.militaryUnits).filter(v=>opposingSides(w,u.org,v.org)&&(!w.coalitions||militaryHostile(s,w,u.org,v.org))&&v.location===f.location&&v.active>0);
 const total=seen.reduce((n,v)=>n+BigInt(v.active),0n),estimate=total===0n?'none':total<100n?'small':total<1000n?'substantial':'vast';
 const visible=seen.flatMap(v=>['nativeWard','nativeSupport'].flatMap(key=>{const x=v[key];return x?[x,...(x.additional??[])].filter(r=>r.front===p.front&&r.until>s.time&&s.targets[r.target]?.location===v.location&&!s.targets[r.target]?.secret):[];}));
 const nativeSignals=visible.length,output=visible.reduce((n,r)=>n+BigInt(r.power.potentialDamage??r.power.capacity??0),0n),baseline=BigInt(Math.max(1,u.active))*BigInt(4+Math.floor(u.training/25));
 const nativeThreat=output>=baseline*4n?'overwhelming':output>=baseline?'formidable':'limited';
 return {p,certain:true,estimate,formations:seen.length,...(nativeSignals?{nativeSignals,nativeThreat}:{})};
}
export function applyRecon(s,q,z){
 const p=z.p,u=s.militaryUnits[p.unit],spent=Math.max(1,Math.ceil(u.active/10));
 u.supplies-=spent;u.revision=s.revision;u.intel={front:p.front,time:s.time,revision:s.revision,estimate:z.estimate,formations:z.formations,target:q.targetId,...(z.nativeSignals?{nativeSignals:z.nativeSignals,nativeThreat:z.nativeThreat}:{})};
 return {kind:p.kind,campaign:p.campaign,unit:p.unit,intelligence:{...u.intel},suppliesSpent:spent};
}
export function militaryGoals(s,a){
 const actor=s.actors[a],policy=actor.agency.militaryStrategy;if(!policy)return [];
 return Object.entries(s.targets).filter(([id,t])=>militaryOrder(t)&&t.context.uses===1&&known(s,a,t)&&t.location===actor.location&&policy.campaigns.includes(militaryOrder(t).campaign)&&!actor.agency.goals.some(g=>g.targetId===id&&g.intent==='attempt'&&!g.done)).map(([targetId,t])=>({id:targetId,source:'military',targetId,intent:'attempt',motive:['withdraw','rally','recover-wounded','resupply','draw-depot','offer-surrender','release-prisoners','demobilize'].includes(militaryOrder(t).kind)||t.combat?.mode==='protect'?'survival':'duty',priority:35,repeat:true,done:false}));
}
export function strategicAdjustment(s,a,g,planned){
 const actor=s.actors[a],policy=actor.agency.militaryStrategy,t=s.targets[g.targetId],p=militaryOrder(t);
 if(!policy||!p||!policy.campaigns.includes(p.campaign))return 0;
 if(['relief','rebuild','resettle','release-surplus','repatriate'].includes(p.kind)){
  const c=s.civilianSettlements[p.settlement],traits=actor.agency.personality;
  if(p.kind==='relief')return (s.goods.stocks[p.settlement][c.food]??0)<Math.ceil((c.resident+c.displaced)/10)*3?50+Math.floor(traits.compassion/2):-20;
  if(p.kind==='rebuild')return 100-c.infrastructure+Math.floor(traits.diligence/3);
  if(p.kind==='resettle')return Math.floor(100*c.displaced/c.population)+Math.floor(traits.compassion/2);
  if(p.kind==='repatriate')return 50+Math.floor(traits.compassion/3);
  return 10;
 }
 if(p.kind==='battlefield')return strategicNative(s,a,p,planned,policy);
 const u=s.militaryUnits?.[p.unit],traits=actor.agency.personality,mode=policy.objective;
 if(p.kind==='supply-prisoners'){
  const c=u?.custody;if(!c)return -100;
  const need=Math.max(1,Math.ceil((c.active+c.wounded)/10)),days=Math.floor((c.supplies??0)/need);
  return days<3?70-days*15+Math.floor(traits.compassion/3):-40;
 }
 if(p.kind==='release-prisoners')return 20+Math.floor(traits.compassion/2)+(s.militaryCampaigns[p.campaign].status==='ended'?50:0);
 if(!u)return p.kind==='declare'?(mode==='conquer'?35:5):p.kind==='convoy'?25:0;
 const need=Math.max(1,Math.ceil((u.active+u.wounded)/10)),days=Math.floor(u.supplies/need),hurt=Math.floor(100*u.wounded/u.capacity),strength=Math.floor(100*u.active/u.capacity);
 const cautious=traits.caution,ambitious=traits.ambition,low=days<3?65-days*15:0;
 const report=freshIntel(s,u,p.front),danger=(report?.estimate==='vast'?40:report?.estimate==='substantial'?15:0)+(report?.nativeThreat==='overwhelming'?65:report?.nativeThreat==='formidable'?35:Math.min(20,(report?.nativeSignals??0)*5));
 const attack=mode==='conquer'?35+Math.floor(ambitious/4):mode==='defend'?10:-25;
 let score=0;
 switch(p.kind){
 case 'offer-surrender':score=(u.morale<20?95:0)+(days<1?45:0)+hurt+Math.floor(cautious/3)-70;break;
 case 'accept-surrender':score=70+Math.floor(traits.compassion/4);break;
 case 'cancel-surrender':score=mode==='conquer'&&u.morale>60?35:-50;break;
 case 'demobilize':score=60+Math.floor(cautious/4);break;
 case 'requisition':score=low+15;break;
 case 'muster':score=50-strength+Math.floor(ambitious/5)-(days<1&&u.active?35:0);break;
 case 'resupply':case 'draw-depot':score=low+Math.floor(cautious/5)-(days>=7?45:0);break;
 case 'stock-depot':score=days>=3?15:-10;break;
 case 'rally':score=80-u.morale+Math.floor(cautious/5);break;
 case 'recover-wounded':score=hurt*2+Math.floor(traits.compassion/3)-(days<2?40:0);break;
 case 'withdraw':score=(u.morale<30?80:0)+(days<1?55:0)+hurt+danger+Math.floor(cautious/4)+(mode==='preserve'?20:0)-65;break;
 case 'recon':score=report?0:40+Math.floor(cautious/5);break;
 case 'assemble':score=attack+(days>=3?20:-25)+(report?10:-15);break;
 case 'battle':case 'engage':case 'breach':score=attack+Math.floor(u.morale/4)-low-danger-Math.floor(hurt/2)-(report?0:35);break;
 case 'capture':score=attack+20-low;break;
 case 'repair-wall':score=(mode==='defend'?55:15)-low;break;
 case 'march':score=attack+15-low-(u.morale<40?35:0);break;
 }
 return Math.max(-150,Math.min(180,score-Math.min(20,Math.floor(planned.action.seconds/3600))));
}

function strategicNative(s,a,p,planned,policy){
 const actor=s.actors[a],traits=actor.agency.personality;
 const ownUnits=Object.values(s.militaryUnits??{}).filter(u=>u.org===p.org&&u.location===actor.location);
 const ownUnit=ownUnits.find(u=>u.commander===a),ally=['protect','empower'].includes(p.mode)?s.militaryUnits[p.unit]:null;
 const report=ownUnit&&freshIntel(s,ownUnit,p.front);
 const observed=report&&report.estimate!=='none';
 const caution=traits.caution,compassion=traits.compassion,ambition=traits.ambition;
 const ratios=[];
 const cost=(c,b)=>{if(Number.isFinite(c)&&c>0&&Number.isFinite(b)&&b>0)ratios.push(Math.min(1,c/b));};
 cost(planned.action.cost,actor.mana);
 cost(planned.technique?.cost,s.martial?.[a]?.vital);
 cost(planned.soulAccess?.su,s.souls?.[a]?.su);
 cost(planned.dimensional?.sru,s.dimensional?.[a]?.sru);
 cost(planned.transmutation?.gcu,s.transmutation?.[a]?.gcu);
 cost(planned.covenant?.cru,s.covenant?.[a]?.cru);
 cost(planned.mysticism?.charge,s.mysticism?.[a]?.charge);
 cost(planned.godhood?.deu,s.divineFirmaments?.[a]?.deu);
 const pressure=ratios.length?Math.floor(50*Math.max(...ratios)):0;
 const injury=Math.floor(100*(actor.living.health.maxHp-actor.living.health.hp)/actor.living.health.maxHp);
 let score;
 if(ally){
  const hurt=Math.floor(100*ally.wounded/ally.capacity);
  score=p.mode==='protect'?20+Math.floor((compassion+caution)/4)+hurt:20+Math.floor((ambition+traits.diligence)/4)+(ally.assembly?15:0);
 }else{
  // A target definition grants an eligible known action, not knowledge of
  // actual opposing troop counts, training, or secret wards.
  score=(policy.objective==='conquer'?45:policy.objective==='defend'?20:5)+Math.floor(ambition/4)+(observed?20:-15);
 }
 return Math.max(-150,Math.min(180,score-pressure-Math.floor(injury*caution/100)));
}
