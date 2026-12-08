// Shared grade arithmetic only; each native identity owns its own
// semantically related families, enrollment, validation and applications.
export function groupedAptitudeGrade(grades,b,i,j,clusters){
 const peak=b>=4?2:1;
 const linked=clusters.some(group=>group.includes(j)&&group.includes(i));
 return grades[Math.min(grades.length-1,b+(i===j?peak:linked?1:0))];
}
