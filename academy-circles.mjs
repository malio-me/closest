// Student circles are shared organisations, not automatically assigned clans.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
export function validateCircle(s,id,o){
 const c=o.circle;if(c===undefined)return;
 if(!only(c,['academy','sponsor','capacity','minimumStanding','fact'])||o.academy||!s.organisations[c.academy]?.academy||s.world.entities[id]?.kind!=='student-circle'||c.sponsor!==undefined&&(!s.organisations[c.sponsor]||c.sponsor===id||s.organisations[c.sponsor].circle)||!int(c.capacity,1,1000)||!int(c.minimumStanding,0,100)||s.world.facts[c.fact]?.entityId!==id||Object.keys(o.members).length>c.capacity)throw Error('invalid student circle');
}
export function validateCircleMemberships(s){
 const seen=new Set();
 for(const o of Object.values(s.organisations??{}))if(o.circle){
  const a=s.organisations[o.circle.academy];
  for(const actor of Object.keys(o.members)){
   const key=JSON.stringify([actor,o.circle.academy]);
   if(a.members[actor]?.role!==a.entryRole||seen.has(key))throw Error('invalid student circle membership');seen.add(key);
  }
 }
}
export function prepareCircleMembership(s,a,id,kind){
 const o=s.organisations[id],c=o.circle;
 if(kind==='leave'&&o.academy&&Object.values(s.organisations).some(v=>v.circle?.academy===id&&own(v.members,a)))return {reason:'circle-membership-active'};
 if(kind!=='join'||!c)return null;
 const school=s.organisations[c.academy],m=school.members[a];
 if(m?.role!==school.entryRole||m.standing<c.minimumStanding||!s.actors[a].knowledge.includes(c.fact))return {reason:'circle-eligibility'};
 if(Object.keys(o.members).length>=c.capacity)return {reason:'circle-full'};
 if(Object.values(s.organisations).some(v=>v.circle?.academy===c.academy&&own(v.members,a)))return {reason:'circle-already-joined'};
 return null;
}
export function circleView(s,a){
 const actor=s.actors[a],rows=Object.entries(s.organisations??{}).filter(([id,o])=>o.circle&&(own(o.members,a)||actor.location===o.circle.academy&&actor.knowledge.includes(o.circle.fact))).map(([id,o])=>({id,name:s.world.entities[id].name,academy:o.circle.academy,sponsor:o.circle.sponsor??null,members:Object.keys(o.members).length,capacity:o.circle.capacity,minimumStanding:o.circle.minimumStanding,role:o.members[a]?.role??null,objectives:Object.entries(o.objectives).map(([id,v])=>({id,...v}))}));
 return rows.length?{studentCircles:rows}:{};
}
