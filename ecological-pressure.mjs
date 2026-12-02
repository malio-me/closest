// Optional, bounded cohort ecology. No extra actor, stock or population owner.
// A daily step is identical whether time advances in one action or several.
// Only unembodied populations are consumed, migrated or lost to starvation.
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),only=(o,k)=>rec(o)&&Object.keys(o).every(x=>k.includes(x)),int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
const entries=o=>Object.entries(o??{}).sort(([a],[b])=>a.localeCompare(b));
const total=b=>Object.values(b.populations).reduce((n,v)=>n+v,0);
const set=(b,k,n)=>{if(n)b.populations[k]=n;else delete b.populations[k];};
export function validatePressure(s){
 for(const [region,b] of entries(s.biospheres)){
  if(!own(b,'pressure')){if(own(b,'shortages'))throw Error('invalid ecological shortages');continue;}
  const p=b.pressure;
  if(!only(p,['cohorts','starveAfter','loss','migration'])||(b.habitatMaximum??b.capacity)>1000||!rec(p.cohorts)||!int(p.starveAfter,1,30)||!int(p.loss,1,100)||!Array.isArray(p.migration)||p.migration.length>12||Object.keys(b.diet??{}).length>12||Object.keys(p.cohorts).length!==Object.keys(b.diet??{}).length||Object.entries(p.cohorts).some(([k,v])=>!own(b.diet,k)||!int(v,1,100)))throw Error('invalid ecological pressure policy');
  const seen=new Set();
  for(const x of p.migration){
   const dst=s.biospheres[x?.to],key=x?.species+'|'+x?.to;
   if(!only(x,['species','to','rate','after','reserve'])||x.to===region||!own(b.diet,x.species)||!dst?.pressure||!own(dst.diet,x.species)||!int(x.rate,1,100)||!int(x.after,1,p.starveAfter)||!int(x.reserve,0,1000)||seen.has(key))throw Error('invalid ecological migration');
   seen.add(key);
  }
  if(own(b,'shortages')&&(!rec(b.shortages)||Object.entries(b.shortages).some(([k,v])=>!own(b.diet,k)||!int(v,1,p.starveAfter))))throw Error('invalid ecological shortages');
 }
}
function day(s,regions,available){
 const fed={};
 // One shared food stock per species; deterministic allocation by species ID.
 for(const [region,b] of regions){
  const p=b.pressure,short=b.shortages??={},f=fed[region]=new Set();
  for(const [species,d] of entries(b.diet)){
   const n=available(s,region,species);
   // Explicitly embodied wildlife has its own paid feeding action.
   // A solitary reserved actor does not create an abstract cohort demand.
   if(!n){delete short[species];continue;}
   const need=Math.ceil(n/p.cohorts[species])*d.daily,food=available(s,region,d.prey),take=Math.min(need,food);
   if(take)set(b,d.prey,b.populations[d.prey]-take);
   if(take===need){delete short[species];f.add(species);}
   else short[species]=Math.min(p.starveAfter,(short[species]??0)+1);
  }
 }
 // Snapshot migration eligibility and outgoing population. A cohort cannot
 // migrate through two corridors on the same day or consume a reserved actor.
 const moves=[];
 for(const [region,b] of regions)for(const x of b.pressure.migration){
  if((b.shortages[x.species]??0)>=x.after)moves.push({region,...x,left:Math.max(0,available(s,region,x.species)-x.reserve)});
 }
 const sent={};
 for(const x of moves){
  const src=s.biospheres[x.region],dst=s.biospheres[x.to],d=dst.diet[x.species],key=x.region+'|'+x.species;
  if((dst.shortages[x.species]??0)>0)continue;
  const present=available(s,x.to,x.species),food=available(s,x.to,d.prey);
  // Destination must have enough remaining food for its next daily demand.
  const supported=Math.floor(food/d.daily)*dst.pressure.cohorts[x.species];
  const n=Math.min(x.rate,Math.max(0,x.left-(sent[key]??0)),available(s,x.region,x.species),dst.capacity-total(dst),Math.max(0,supported-present));
  if(n<=0)continue;
  set(src,x.species,src.populations[x.species]-n);set(dst,x.species,(dst.populations[x.species]??0)+n);sent[key]=(sent[key]??0)+n;
 }
 for(const [region,b] of regions){
  const p=b.pressure;
  for(const [species,days] of entries(b.shortages)){
   if(days>=p.starveAfter){const loss=Math.min(p.loss,available(s,region,species));if(loss)set(b,species,b.populations[species]-loss);}
   if(!available(s,region,species))delete b.shortages[species];
  }
  let room=b.capacity-total(b);
  for(const [species,rate] of entries(b.reproduction)){
   if(!room||!b.populations[species]||b.diet?.[species]&&!fed[region].has(species))continue;
   const n=Math.min(room,rate);set(b,species,b.populations[species]+n);room-=n;
  }
  if(!Object.keys(b.shortages).length)delete b.shortages;
 }
}
export function advancePressure(s,days,available,selection){
 const regions=entries(s.biospheres).filter(([k,b])=>b.pressure&&(!selection||selection.has(k)));
 // Partial advancement is only safe for isolated newly formed habitats.
 if(selection&&regions.some(([,b])=>b.pressure.migration.length))throw Error('partial ecology requires isolated habitat');
 if(!regions.length||days<=0)return;
 // The opt-in model is a finite deterministic state machine. Skip repeated
 // states exactly, rather than multiplying a transient first-day shortage.
 const seen=new Map();
 for(let i=0;i<days;){
  const key=JSON.stringify(regions.map(([k,b])=>[k,entries(b.populations),entries(b.shortages)]));
  const prior=seen.get(key);
  if(prior!==undefined){const period=i-prior,skip=Math.floor((days-i)/period)*period;if(skip){i+=skip;continue;}}
  else seen.set(key,i);
  day(s,regions,available);i++;
 }
}
