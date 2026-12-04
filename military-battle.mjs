import {militaryAllied,militaryHostile} from './military-territory.mjs';
// Fantasy formation contests. Individual actors are not members of these
// anonymous rosters, and every offensive participant authorizes its own support.
import {oppositionDC,impactBudget,distributeImpact,moraleImpact} from './military-balance.mjs';
import {consumeNativeSupport,formationPressure,protectFormationChannels} from './military-native.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),int=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x)),ration=u=>Math.max(1,Math.ceil(u.active/10));
const ready=u=>u.active>0&&u.morale>=20;
const kinds=['infantry','cavalry','ranged','arcane','guardian','mixed'];
const base=u=>Math.max(1,Math.floor(u.active*(50+u.training)*(50+u.morale)/10000));
export function validateFormationSupport(s,k,u){
 const x=u.assembly;if(x===undefined)return;
 const t=s.targets[x?.target],p=t?.warfare;
 if(!x||Object.keys(x).length!==4||p?.kind!=='assemble'||p.unit!==k||p.front!==x.front||t.context.uses!==0||t.progress!==1||!int(x.until,1,Number.MAX_SAFE_INTEGER)||x.until-s.time>86400||!int(x.revision,1,s.revision))throw Error('invalid military assembly');
}
export function assembled(s,k,front,seconds=0){
 const u=s.militaryUnits[k],x=u.assembly,a=s.actors[u.commander],role=s.organisations[u.org]?.roles[s.organisations[u.org]?.members[u.commander]?.role];
 return x?.front===front&&x.until>s.time&&x.until-s.time>=seconds&&ready(u)&&u.supplies>=ration(u)&&a?.location===u.location&&a.living?.health.hp>0&&!s.lifecycles?.[u.commander]?.death&&role?.permissions.some(p=>p==='command'||p==='appoint');
}
function composition(units){
 const total=units.reduce((v,u)=>v+u.active,0);
 return kinds.filter(k=>k!=='mixed'&&units.filter(u=>u.kind===k).reduce((v,u)=>v+u.active,0)>=Math.max(1,Math.ceil(total/10))).length;
}
function ordinaryPower(u,terrain,defending){
  // These fictional unit types express broad native roles, not real-world tactics.
  let terrainFactor=100;
  if(terrain==='fortified'&&u.kind==='guardian'&&defending)terrainFactor=115;
  if(u.kind==='arcane')terrainFactor=110;
  if(terrain==='highland'&&u.kind==='guardian')terrainFactor=110;
  if(u.supplies<ration(u))terrainFactor=Math.floor(terrainFactor*75/100);
 return Math.max(1,Math.floor(base(u)*terrainFactor/100));
}
function power(s,units,terrain,defending,front){
 const diversity=composition(units),bonus=100+Math.min(15,Math.max(0,diversity-1)*5);
 const sum=Object.values(formationPressure(s,units,front,u=>ordinaryPower(u,terrain,defending))).reduce((n,x)=>n+x,0n);
 const power=sum*BigInt(bonus)/100n,max=BigInt(Number.MAX_SAFE_INTEGER);
 return Number(power>max?max:power);
}
export function prepareFormationBattle(s,p,seconds){
 const u=s.militaryUnits[p.unit],f=s.militaryFronts[p.front],w=s.militaryCampaigns[p.campaign];
 const local=Object.entries(s.militaryUnits).filter(([,v])=>v.location===f.location&&ready(v));
 const defenders=local.filter(([,v])=>militaryHostile(s,w,u.org,v.org)).map(([k])=>k).sort();
 const allies=local.filter(([k,v])=>k!==p.unit&&militaryAllied(s,w,u.org,v.org)&&assembled(s,k,p.front,0)&&defenders.every(d=>militaryHostile(s,w,v.org,s.militaryUnits[d].org))).map(([k])=>k).sort();
 const attackers=[p.unit,...allies];
 if(!defenders.length)return {reason:'military-opponent-unavailable'};
 if(attackers.length+defenders.length>10000)return {reason:'military-formation-limit'};
 const a=attackers.map(k=>s.militaryUnits[k]),b=defenders.map(k=>s.militaryUnits[k]),attack=power(s,a,f.terrain,false,p.front),defend=power(s,b,f.terrain,true,p.front);
 const ward=militaryHostile(s,w,u.org,f.owner)?Math.ceil((f.fortification??0)/25):0;
 const dc=oppositionDC(attack,defend,ward);
 const weighted=key=>Math.floor(a.reduce((v,u)=>v+u.active*u[key],0)/a.reduce((v,u)=>v+u.active,0));
 return {p,certain:false,dc,modifier:Math.floor((weighted('training')-50)/10)+Math.floor((weighted('morale')-50)/20),attackers,defenders,attack,defend};
}
function impact(s,k,count,morale,front,pressure){
 const u=s.militaryUnits[k],spent=Math.min(u.supplies,ration(u));u.supplies-=spent;
 const protection=protectFormationChannels(s,u,front,count,pressure),total=protection.count,dead=Math.floor(total/4),wounded=total-dead;
 morale=moraleImpact(morale,total,u.active);
 u.active-=total;u.dead+=dead;u.wounded+=wounded;u.morale=clamp(u.morale+morale,0,100);u.revision=s.revision;delete u.assembly;delete u.surrenderOffer;consumeNativeSupport(s,u,front);
 return {unit:k,dead,wounded,suppliesSpent:spent,routed:!ready(u),...(protection.prevented?{wardPrevented:protection.prevented}:{}),...(protection.channels?{channels:protection.channels}:{})};
}
export function applyFormationBattle(s,z,success){
 const a=z.attackers.map(k=>s.militaryUnits[k]),b=z.defenders.map(k=>s.militaryUnits[k]),population=us=>us.reduce((n,u)=>n+u.active,0);
 const lossesA=distributeImpact(a,impactBudget(z.defend,population(a),success?4:12)),lossesB=distributeImpact(b,impactBudget(z.attack,population(b),success?14:3)),terrain=s.militaryFronts[z.p.front].terrain,kindA=formationPressure(s,a,z.p.front,u=>ordinaryPower(u,terrain,false)),kindB=formationPressure(s,b,z.p.front,u=>ordinaryPower(u,terrain,true));
 return {kind:'battle',campaign:z.p.campaign,unit:z.p.unit,front:z.p.front,victory:success,attackers:z.attackers.map((k,i)=>impact(s,k,lossesA[i],success?5:-18,z.p.front,kindB)),defenders:z.defenders.map((k,i)=>impact(s,k,lossesB[i],success?-20:4,z.p.front,kindA))};
}
export function prepareSiege(s,p){
 const u=s.militaryUnits[p.unit],f=s.militaryFronts[p.front],wall=f.fortification??0;
 if(p.kind==='repair-wall'){
  if(f.owner!==u.org||wall>=100)return {reason:'military-fortification'};
  return {p,certain:true,amount:Math.min(100-wall,10)};
 }
 if(!militaryHostile(s,s.militaryCampaigns[p.campaign],u.org,f.owner)||wall<=0)return {reason:'military-fortification'};
 const dc=clamp(10+Math.ceil(wall/20)-Math.floor(u.training/20),3,25);
 return {p,certain:false,dc,modifier:Math.floor((u.morale-50)/20)+(u.kind==='arcane'?2:0),amount:Math.min(wall,Math.max(1,Math.floor(u.training/10)))};
}
export function applySiege(s,z,success){
 const p=z.p,u=s.militaryUnits[p.unit],f=s.militaryFronts[p.front],spent=ration(u);u.supplies-=spent;u.revision=s.revision;delete u.assembly;
 const before=f.fortification??0;
 if(success){f.fortification=before+(p.kind==='repair-wall'?z.amount:-z.amount);f.revision=s.revision;}
 return {kind:p.kind,campaign:p.campaign,unit:p.unit,front:p.front,fortification:f.fortification??0,change:(f.fortification??0)-before,suppliesSpent:spent};
}
