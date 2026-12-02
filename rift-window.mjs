// Pure schedule arithmetic for the existing dimensional rift registry.
// No independent clock, mutable connection state or scheduler.
const MAX=Number.MAX_SAFE_INTEGER;
const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
// Instability is a property of a connection, not a cultivation rank.
function validStability(p){return !!p&&typeof p==='object'&&!Array.isArray(p)&&Object.keys(p).length===3&&['initial','loss','interval'].every(k=>Object.hasOwn(p,k))&&int(p.initial,1,100)&&int(p.loss,1,100)&&int(p.interval,1,Math.floor(MAX/100));}
const openDuration=r=>Math.min(r.closesAt-r.opensAt,r.stability?Math.ceil(r.stability.initial/r.stability.loss)*r.stability.interval:MAX);
export function validRiftWindow(r){
 return !!r&&int(r.opensAt,0,MAX)&&int(r.closesAt,r.opensAt+1,MAX)&&
  (!Object.hasOwn(r,'period')||int(r.period,r.closesAt-r.opensAt+1,MAX-r.closesAt))&&
  (!Object.hasOwn(r,'stability')||validStability(r.stability));
}
export function riftWindow(r,time){
 if(r.severedAt!==undefined&&r.severedAt<=time)return {schedule:'closed',windowOpensAt:null,windowClosesAt:r.severedAt,nextOpensAt:null};
 const {opensAt,closesAt,period}=r;
 if(time<opensAt)return {schedule:'not-yet-open',windowOpensAt:null,windowClosesAt:null,nextOpensAt:opensAt};
 const duration=openDuration(r);
 if(period===undefined){const end=opensAt+duration;return {schedule:time<end?'open':'closed',windowOpensAt:opensAt,windowClosesAt:end,nextOpensAt:null};}
 const phase=(time-opensAt)%period,start=time-phase;
 // Only whole, representable windows can open; no overflowing timestamps.
 if(start>MAX-duration)return {schedule:'closed',windowOpensAt:start-period,windowClosesAt:start-period+duration,nextOpensAt:null};
 const end=start+duration,next=start<=MAX-duration-period?start+period:null;
 return {schedule:time<end?'open':'closed',windowOpensAt:start,windowClosesAt:end,nextOpensAt:next};
}
export function canCrossRift(r,time,seconds){
 const w=riftWindow(r,time);
 return w.schedule==='open'&&int(seconds,1,MAX)&&seconds<=w.windowClosesAt-time;
}
export function riftDisrupted(r,time){
 return r.severedAt!==undefined&&r.severedAt<=time||time>=r.opensAt+openDuration(r)&&riftWindow(r,time).schedule==='closed';
}

// Compute stability from the actual phase; a closed rift has no traversable
// aperture. Cycles recover their authored starting stability when they form.
export function riftStability(r,time){
 const w=riftWindow(r,time);
 if(w.schedule!=='open')return 0;
 const p=r.stability;if(!p)return 100;
 return Math.max(0,p.initial-Math.floor((time-w.windowOpensAt)/p.interval)*p.loss);
}
export function riftStress(r,time,seconds){
 // Only use after canCrossRift. Assess the worst stability during the action,
 // not the next instant at which the aperture has already closed.
 return r.stability?Math.ceil((100-riftStability(r,time+seconds-1))/25):0;
}
