// Campaign Bible §§69–71: published monster threat is not a power rank.
// Dimensions are authored typical adult hazard assessments, never hidden actor stats.
const dimensions=['force','mobility','special','temperament','reach'];
const ranks=['F','E','D','C','B','A','S','SS','SSS'];
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const niches=['grazer','predator','scavenger','omnivore','territorial','producer'];
export function validFieldProfile(p){
 return rec(p)&&Object.keys(p).length===3&&Object.keys(p).every(k=>['niche','hazards','social'].includes(k))&&niches.includes(p.niche)&&['solitary','herd','pack','colony','variable'].includes(p.social)&&rec(p.hazards)&&Object.keys(p.hazards).length===dimensions.length&&dimensions.every(k=>Object.hasOwn(p.hazards,k)&&Number.isSafeInteger(p.hazards[k])&&p.hazards[k]>=0&&p.hazards[k]<=8);
}
export function threatRank(p){
 if(!validFieldProfile(p))throw Error('invalid wildlife field profile');
 // A singular severe hazard cannot be averaged away. Broad hazards can raise
 // the classification one band, but not beyond the highest defined band.
 const scores=dimensions.map(k=>p.hazards[k]),peak=Math.max(...scores),breadth=peak>0&&scores.filter(x=>x>=peak-1&&x>0).length>=3?1:0;
 return ranks[Math.min(8,peak+breadth)];
}
// A provisional comparative strength assessment, not a cultivation stage,
// combat multiplier or promise of victory. Temperament and mobility remain
// tactical threat dimensions; they do not award raw supernatural strength.
// The same authored force, special and reach assessments already change
// with attained morph and inherited expression. No second rank ledger.
export function beastPowerRank(p){
 if(!validFieldProfile(p))throw Error('invalid wildlife field profile');
 const {force,special,reach}=p.hazards;
 return ranks[Math.max(force,special,reach)];
}
export const fieldProfile=(niche,social,force,mobility,special,temperament,reach)=>({niche,social,hazards:{force,mobility,special,temperament,reach}});
export function fieldGuideView(s,a){
 const knowledge=s.actors[a]?.knowledge??[];
 const entries=Object.entries(s.wildSpecies??{}).filter(([,x])=>x.fieldProfile&&knowledge.includes(x.fact)).sort(([a],[b])=>a.localeCompare(b)).map(([id,x])=>({id,name:s.world.entities[id].name??id,family:x.family,rank:threatRank(x.fieldProfile),powerRank:beastPowerRank(x.fieldProfile),assessment:'typical-species',...structuredClone(x.fieldProfile)}));
 return entries.length?{fieldGuide:entries}:{};
}
