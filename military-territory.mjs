// A physical territory may outlast any individual campaign. Historical fronts
// retain their records; a single terminal front owns its present-day condition.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
export function currentFront(s,location){
 const fronts=s.militaryFronts??{},entries=Object.entries(fronts).filter(([,f])=>f?.location===location);
 const superseded=new Set(entries.map(([,f])=>f.supersedes).filter(Boolean));
 return entries.find(([k])=>!superseded.has(k))??null;
}
export function ownerAt(s,location){return currentFront(s,location)?.[1].owner;}
export function isCurrentFront(s,k){const f=s.militaryFronts?.[k];return !!f&&currentFront(s,f.location)?.[0]===k;}
export function newFront(s,k,v){
 const existing=currentFront(s,v.location);
 if(!existing){
  if(own(v,'supersedes'))throw Error('invalid predecessor front');
  return {...structuredClone(v),...(v.terrain==='fortified'?{fortification:100}:{}),revision:s.revision};
 }
 const [prior,f]=existing;
 if(v.supersedes!==prior||s.militaryCampaigns[f.campaign]?.status!=='ended'||f.campaign===v.campaign||v.owner!==f.owner||v.terrain!==f.terrain||s.militaryCampaigns[v.campaign]?.status!=='planned')throw Error('territorial continuity required');
 return {...structuredClone(v),...(v.terrain==='fortified'?{fortification:f.fortification??0}:{}),revision:s.revision};
}
export function validateTerritorialContinuity(s){
 const fronts=s.militaryFronts??{},wars=s.militaryCampaigns??{},successors=new Map(),roots=new Map();
 for(const [k,f] of Object.entries(fronts)){
  if(!own(f,'supersedes')){
   if(roots.has(f.location))throw Error('duplicate territorial root');
   roots.set(f.location,k);continue;
  }
  const prior=fronts[f.supersedes],originalOwner=f.occupations?.[0]?.from??f.owner;
  if(!own(fronts,f.supersedes)||f.supersedes===k||!prior||successors.has(f.supersedes)||prior.location!==f.location||prior.terrain!==f.terrain||prior.campaign===f.campaign||wars[prior.campaign]?.status!=='ended'||prior.owner!==originalOwner)throw Error('invalid territorial continuity');
  successors.set(f.supersedes,k);
 }
 const visited=new Set();
 for(const root of roots.values()){
  let k=root;
  while(k!==undefined){if(visited.has(k))throw Error('cyclic territory');visited.add(k);k=successors.get(k);}
 }
 if(visited.size!==Object.keys(fronts).length)throw Error('unrooted territorial chain');
}

// An optional pair of coalitions partitions the existing organisation list.
// The original two-organisation campaign remains the default. Lead parties
// declare as before; each additional party must separately enter.
export function warGroups(w){return w?.coalitions??(w?.sides??[]).map(o=>[o]);}
export function warGroup(w,o){return warGroups(w).find(g=>g.includes(o));}
export function opposingSides(w,a,b){const g=warGroup(w,a),h=warGroup(w,b);return !!g&&!!h&&!g.includes(b);}
export function validCoalitions(w){
 if(!Array.isArray(w?.sides)||new Set(w.sides).size!==w.sides.length)return false;
 if(w.coalitions===undefined)return w.sides.length===2&&w.joined===undefined;
 const g=w.coalitions;
 if(!Array.isArray(g)||g.length!==2||!g.every(x=>Array.isArray(x)&&x.length>0)||w.sides.length<3||w.sides.length>32)return false;
 const flat=g.flat();if(flat.length!==w.sides.length||new Set(flat).size!==flat.length||flat.some(o=>!w.sides.includes(o)))return false;
 const joined=w.joined??[];
 return Array.isArray(joined)&&new Set(joined).size===joined.length&&joined.every(o=>flat.includes(o)&&!g.some(x=>x[0]===o));
}
const bilateral=(x,a,b)=>x.from===a&&x.to===b||x.from===b&&x.to===a;
export function militaryTreaty(s,a,b,kind){return Object.values(s.politics?.treaties??{}).some(x=>x.kind===kind&&x.status==='active'&&bilateral(x,a,b));}
export function militaryRivalry(s,a,b){return (s.politics?.rivalries??[]).some(x=>bilateral(x,a,b));}
export function militaryParticipant(w,o){const g=warGroup(w,o);return !!g&&(!w.coalitions||g[0]===o||(w.joined??[]).includes(o));}
export function militaryHostile(s,w,a,b){
 return w?.status==='active'&&opposingSides(w,a,b)&&militaryParticipant(w,a)&&militaryParticipant(w,b)&&militaryRivalry(s,a,b)&&!militaryTreaty(s,a,b,'truce');
}
export function militaryEnemies(s,w,a){return (w?.sides??[]).filter(b=>militaryHostile(s,w,a,b));}
export function militaryAllied(s,w,a,b){
 const g=warGroup(w,a);if(!g||!g.includes(b)||!militaryParticipant(w,a)||!militaryParticipant(w,b))return false;
 return a===b||[a,b].every(o=>o===g[0]||militaryTreaty(s,o,g[0],'alliance'));
}
export function militaryCanDeclare(s,w,o){
 const g=warGroup(w,o);if(!g)return false;
 if(w.status==='planned'){
  const [a,b]=warGroups(w).map(x=>x[0]);return g[0]===o&&militaryRivalry(s,a,b)&&!militaryTreaty(s,a,b,'truce');
 }
 return w.status==='active'&&!!w.coalitions&&!militaryParticipant(w,o)&&militaryTreaty(s,o,g[0],'alliance')&&w.sides.some(b=>opposingSides(w,o,b)&&militaryParticipant(w,b)&&militaryRivalry(s,o,b)&&!militaryTreaty(s,o,b,'truce'));
}
export function militaryPeace(s,w){
 if(w.coalitions)return !w.sides.some(a=>militaryEnemies(s,w,a).length);
 return militaryTreaty(s,w.sides[0],w.sides[1],'truce');
}
