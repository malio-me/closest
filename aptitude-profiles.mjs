// Shared grade arithmetic only; each native identity owns its own
// semantically related families, enrollment, validation and applications.
export function groupedAptitudeGrade(grades,b,i,j,clusters){
 const peak=b>=4?2:1;
 const linked=clusters.some(group=>group.includes(j)&&group.includes(i));
 return grades[Math.min(grades.length-1,b+(i===j?peak:linked?1:0))];
}

// A permanent improvement uses the existing broad and correlated family
// entries. Preserve every possible original focus; if ambiguity would change
// the result, refuse rather than inventing a different talent distribution.
export function planAptitudeImprovement(s,a,system,families,focused,familyKey=k=>system+'-'+k){
 const ps=s.actors[a]?.living?.development?.potential??[],grades=['F','E','D','C','B','A','S','SS'];
 const broad=ps.find(g=>g.disciplines.includes(system));
 // This returns the native portion of a plan. The cultivation owner
 // must combine every affected discipline before changing a shared group.
 if(!broad)return null;
 const b=grades.indexOf(broad.profile);if(b<0||b>=grades.length-1)return null;
 const entries=families.map(k=>ps.find(g=>g.group===familyKey(k)&&g.disciplines.length===1&&g.disciplines[0]===familyKey(k)));
 if(entries.some(g=>!g))return null;
 const possible=families.map((_,j)=>j).filter(j=>entries.every((g,i)=>g.profile===focused(b,i,j)));
 if(!possible.length)return null;
 const next=entries.map((g,i)=>focused(b+1,i,possible[0]));
 if(possible.some(j=>entries.some((g,i)=>next[i]!==focused(b+1,i,j)))||entries.some((g,i)=>grades.indexOf(next[i])<grades.indexOf(g.profile)))return null;
 return [{group:broad.group,before:broad.profile,after:grades[b+1]},...entries.map((g,i)=>({group:g.group,before:g.profile,after:next[i]})).filter(g=>g.before!==g.after)];
}
