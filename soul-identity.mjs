import {groupedAptitudeGrade,planAptitudeImprovement} from './aptitude-profiles.mjs';
import {bornSupreme} from './inheritance.mjs';
import {evolved,lesserCapacity} from './soul-architecture.mjs';
import {originKind,validOriginGift,extendOrigins} from './soul-origin.mjs';
import {extraGift,validExtraGift,extendSupremeSouls} from './soul-supreme.mjs';
// SC-01 recovered aptitude family names; candidate correlated generation and inherited capabilities.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(x,min=0,max=1000000)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const grades=['F','E','D','C','B','A','S','SS'];
export const soulAptitudes=Object.freeze(['origin-architecture','essence-architecture','resonance-control','spiritual-perception','cognitive-integration','spiritual-adaptation','spiritual-independence','authority-potential','spiritual-innovation']);
export const supremeSoulNames=Object.freeze(['Eternal Lotus Soul','Soul of Ten Thousand Minds','Primordial Unbroken Origin',"Heaven's Eternal Archive",'Boundless Astral Soul','Eyes of the Eternal Soul','Sovereign Resonance Heart','Myriad Incarnation Soul','Primordial Dream Sovereign','Heaven-Devouring Soul Core','Soul Beyond the Cycle','World Tree Origin Soul','First Spirit Sovereign Soul']);
const key=k=>'soul-'+k;
const potential=(s,a)=>s.actors[a].living.development.potential;
const find=(s,a,k)=>potential(s,a).find(g=>g.disciplines.includes(key(k)));
const broad=(s,a)=>grades.indexOf(potential(s,a).find(g=>g.disciplines.includes('soul'))?.profile);
const aptitudeClusters=[[0,1,2],[2,3,4],[4,5,8],[0,5,6],[6,7,8]];
const focused=(b,i,j,l)=>l.groupedAptitude?groupedAptitudeGrade(grades,b,i,j,aptitudeClusters):grades[Math.max(0,Math.min(7,b+(i===j?1:i===(j+1)%9?-1:0)))];
export function validateSoulAptitudes(s,a,l){if(!l.aptitudes)return;const b=broad(s,a),v=soulAptitudes.map(k=>find(s,a,k));if(b<0||v.some((g,i)=>!g||g.group!==key(soulAptitudes[i])||g.disciplines.length!==1)||!soulAptitudes.some((_,j)=>v.every((g,i)=>g.profile===focused(b,i,j,l))))throw Error('invalid correlated soul aptitude');}
export function enrollSoulAptitudes(s,a,l,focus){if(!l.aptitudes){if(focus!==undefined)throw Error('soul aptitude law required');return;}if(soulAptitudes.some(k=>find(s,a,k))){if(focus!==undefined)throw Error('existing soul aptitude');validateSoulAptitudes(s,a,l);return;}if(focus!==undefined&&!soulAptitudes.includes(focus))throw Error('invalid soul aptitude focus');if(focus===undefined){let x;do{s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;x=s.rng;}while(x>=4294967292);focus=soulAptitudes[x%9];}const b=broad(s,a),j=soulAptitudes.indexOf(focus);for(const [i,k] of soulAptitudes.entries())potential(s,a).push({group:key(k),disciplines:[key(k)],profile:focused(b,i,j,l)});validateSoulAptitudes(s,a,l);}
export function soulFamily(p){const k=p.kind;if(['awaken','fortify','integrate-identity','true-soul'].includes(k)||k==='open-structure'&&p.subject.startsWith('facet-'))return 'origin-architecture';if(['condense','core','meditate','gather-essence','devour-essence'].includes(k)||k==='open-structure'&&p.subject.startsWith('node-'))return 'essence-architecture';if(['resonate','study-resonance','attune-resonance-ward','discharge-resonance'].includes(k)||k==='open-structure'&&p.subject.startsWith('channel-'))return 'resonance-control';if(['perceive','study-perception','assess'].includes(k))return 'spiritual-perception';if(['multiplicity','split-soul','palace'].includes(k))return 'cognitive-integration';if(['stabilize','mend-identity','lotus-renewal','awaken-trait'].includes(k))return 'spiritual-adaptation';if(['renew-cycle-anchor','projection','project-soul','incarnation','incarnate-soul','anchor-existence','undying-soul','trace-astral','astral-soul'].includes(k)||k==='open-structure'&&p.subject.startsWith('veil-'))return 'spiritual-independence';if(['dominion','raise-soul-domain','prove-sovereignty','sovereign-soul','bind-world','world-soul'].includes(k))return 'authority-potential';return 'spiritual-innovation';}
export const aptitudeGrade=(s,a,l,p)=>l.aptitudes?find(s,a,soulFamily(p)).profile:undefined;
export const soulAptitudeView=(s,a,l,m)=>l.aptitudes&&m.assessed?{aptitudes:Object.fromEntries(soulAptitudes.map(k=>[k,find(s,a,k).profile]))}:{};
const expressed=(s,a,l)=>Object.entries(l.traits).filter(([k])=>s.actors[a].living.development?.constitutions.some(c=>c.nativeLaw==='soul-v1'&&c.id===k&&c.expression==='expressed'));
export function soulSpecialty(s,a,l,p){
 const family=soulFamily(p),trained=expressed(s,a,l).reduce((n,[,t])=>n+(t.specialties?.[family]??0),0);
 if(s.embodiedAscension!==true||!l.aptitudes)return trained;
 const innate=(id,g)=>l.traits[id]?.gift?.kind===g&&bornSupreme(s,a,'soul-v1',id);
 const k=p.kind;
 // Keep natural mental ability distinct from the paid special applications.
 const natural=Math.max(k==='study-perception'&&innate('eternal-eyes','eyes')?4:0,
  ['study-perception','study-resonance','study-refinement'].includes(k)&&innate('ten-thousand-minds','minds')?3:0,
  k==='study-resonance'&&innate('sovereign-resonance-heart','resonance-heart')?4:0,
  k==='stabilize'&&innate('eternal-lotus','lotus')?4:0);
 return trained+natural;
}
export const soulHeritageCapacity=(s,a,l,k)=>expressed(s,a,l).reduce((n,[,t])=>n+(t[k]??0),0);
export const innateSoulGift=(s,a,l,id,kind)=>s.embodiedAscension===true&&l.aptitudes===true&&l.traits[id]?.gift?.kind===kind&&bornSupreme(s,a,'soul-v1',id);
// Boundless origin architecture expands the existing reservoir, never
// creates an extra balance or fills it. Lotus layers expand coherence.
export function supremeSoulCapacity(s,a,l,m,base){
 if(!m.proofs.length||!innateSoulGift(s,a,l,'boundless-astral','boundless-astral'))return base;
 return base*(4+Math.floor(m.proofs.length/3)+(expressed(s,a,l).some(([k])=>k==='boundless-astral')?1:0)+(m.architecture?.['boundless-astral']??0));
}
export function supremeSoulCoherence(s,a,l,m,base){
 return m.proofs.length&&innateSoulGift(s,a,l,'eternal-lotus','lotus')?base*2:base;
}
// The Devouring Core uses the existing finite Essence and SU owners.
// Its storage and assimilation architecture grow without creating stock.
export function supremeEssenceCapacity(s,a,l,base){
 return innateSoulGift(s,a,l,'heaven-devouring-core','devour')?base*3:base;
}
export function supremeEssenceIntake(s,a,l,m,effort){
 return m.proofs.length&&innateSoulGift(s,a,l,'heaven-devouring-core','devour')?effort*3:effort;
}
export function innateLotus(s,a,l,m){return m.proofs.length>0&&innateSoulGift(s,a,l,'eternal-lotus','lotus');}
export function validateSoulIdentityLaw(l){if(l.aptitudes!==undefined&&l.aptitudes!==true)throw Error('invalid soul aptitude law');for(const t of Object.values(l.traits)){if(t.specialties!==undefined&&(!only(t.specialties,soulAptitudes)||!Object.values(t.specialties).every(x=>int(x,1,100)))||t.coherence!==undefined&&!int(t.coherence)||t.essence!==undefined&&!int(t.essence))throw Error('invalid soul inheritance specialty');const g=t.gift;if(g!==undefined&&(originKind(g)?!validOriginGift(g):extraGift(g)?!validExtraGift(g):(!only(g,['kind','su','essence','amount'])||!['lotus','devour','unbroken'].includes(g.kind)||!int(g.su)||!int(g.essence)||!int(g.amount,1,100)||!(g.kind==='lotus'?g.su>0&&g.essence>0:g.kind==='devour'?g.su===0&&g.essence>0:g.su>0&&g.essence===0))))throw Error('invalid Supreme Soul gift');}}
export const identityKinds=['lotus-renewal','devour-essence'];
export function validateSoulGiftTarget(l,p){const g=l.traits[p.subject]?.gift;if(!g||g.kind!==(p.kind==='lotus-renewal'?'lotus':'devour')||p.su!==g.su||own(p,'stock')||own(p,'effort'))throw Error('invalid soul gift target');}
export function prepareSoulGift(s,a,l,m,p,cap,coherenceCap){const g=l.traits[p.subject].gift;const innate=m.proofs.length>0&&innateSoulGift(s,a,l,p.subject,g.kind);if(!innate&&(!expressed(s,a,l).some(([k])=>k===p.subject)||m.proofs.length<l.traits[p.subject].minimum))return {reason:'soul-capability'};if(m.essence<g.essence)return {reason:'soul-essence'};if(g.kind==='lotus'?m.integrity===100&&m.consciousness===100&&(!innate&&!evolved(l,m,p.subject,'lotus-renewal')||m.coherence>=(coherenceCap??(100+(m.proofs.length>=3?l.fortification:0)+soulHeritageCapacity(s,a,l,'coherence')+lesserCapacity(l,m,'coherence')))):m.su===cap)return {reason:'soul-capability'};return null;}
export function applySoulGift(l,m,p,cap,success,s,a){const g=l.traits[p.subject].gift;m.essence-=g.essence;if(!success)return;if(g.kind==='lotus'){m.integrity=Math.min(100,m.integrity+g.amount);m.consciousness=Math.min(m.integrity,m.consciousness+g.amount);}else {const innate=s&&innateSoulGift(s,a,l,p.subject,'devour');const rate=innate?2+Math.floor(m.proofs.length/3):1;m.su=Math.min(cap,m.su+g.amount*rate);}}
// Origin protection applies to identity overflow only, after coherence and existing apex protection.
export function protectSoulIdentity(s,a,l,m,overflow,reserved=0){
 if(!overflow)return {resisted:0,cost:0};
 // Congenital origin continuity protects identity, not HP or coherence.
 // Paid expressed protection covers remaining overflow only.
 const innate=innateSoulGift(s,a,l,'unbroken-origin','unbroken')?Math.ceil(overflow/2):0,remaining=overflow-innate;
 const g=remaining&&expressed(s,a,l).map(([,t])=>t).filter(t=>t.gift?.kind==='unbroken'&&m.proofs.length>=t.minimum&&m.su-reserved>=t.gift.su).sort((a,b)=>b.gift.amount-a.gift.amount)[0]?.gift;
 if(!g)return {resisted:innate,cost:0};
 m.su-=g.su;return {resisted:innate+Math.min(g.amount,remaining),cost:g.su};
}
// Starter catalogue: seven grades and native spiritual specialisations, not recovered exact values.
export function soulHeritage(advanced=false){const traits={},inheritanceCatalog={},supremeInheritances={};const tiers=['common','uncommon','rare','exceptional','legendary','heavenly','divine'];const branches=[['origin','Steady Seed','Jade Seed','Radiant Seed','Ancient Origin','Celestial Origin','Divine Origin','First-Origin Vessel'],['essence','Clear Essence','Deep Essence','Silver Reservoir','Ocean Essence','Star Reservoir','Heavenly Essence','Divine Essence Sea'],['resonance','Gentle Resonance','Pure Resonance','Crystal Resonance','Harmonic Heart','Heavenly Harmony'],['perception','Sensitive Soul','Echo Sight','Spirit Lens','Oracle Facets'],['cognition','Clear Mind','Twin Awareness','Silver Memory'],['adaptation','Stable Spirit','Renewing Spirit','Verdant Soul'],['independence','Light Soul','Veil Affinity'],['authority','Firm Will','Dominant Will'],['innovation','Inventive Spirit']];for(const [i,[branch,...names]] of branches.entries())for(const [j,name] of names.entries()){const k='soul-heritage-'+branch+'-'+tiers[j],strength=[1,2,3,5,8,12,18][j];traits[k]={learning:0,reserve:i===1?strength*3:0,minimum:1,specialties:{[soulAptitudes[i]]:strength},...(i===0||i===5?{coherence:strength*2}:{}),...(i===1?{essence:strength*4}:{})};inheritanceCatalog[k]={name,nativeLaw:'soul-v1',grade:tiers[j],lineage:'soul-line-'+branch,weight:1};}for(const [k,name,gift,apparition] of [['eternal-lotus',supremeSoulNames[0],{kind:'lotus',su:8,essence:5,amount:20},'A luminous lotus unfolds across the sky.'],['unbroken-origin',supremeSoulNames[2],{kind:'unbroken',su:4,essence:0,amount:12},'A radiant unbroken ring appears above the horizon.'],['heaven-devouring-core',supremeSoulNames[9],{kind:'devour',su:0,essence:5,amount:30},'A vast spiral of spectral light gathers overhead.']]){traits[k]={learning:0,reserve:20,minimum:2,gift};inheritanceCatalog[k]={name,nativeLaw:'soul-v1',grade:'supreme',lineage:k,weight:1};supremeInheritances[k]={nativeLaw:'soul-v1',apparition};}const h={traits,inheritanceCatalog,supremeInheritances};return advanced===2?extendOrigins(extendSupremeSouls(h,supremeSoulNames),supremeSoulNames):advanced?extendSupremeSouls(h,supremeSoulNames):h;}

// Parallel contemplation is a native mental capability. Use the strongest
// relevant congenital effect, not an unrestricted multiplicative stack.
export function soulInheritedStudy(s,a,l,p){
 if(!l.groupedAptitude)return 1;
 const m=s.souls[a],stage=id=>m.architecture?.[id]??0;
 const minds=innateSoulGift(s,a,l,'ten-thousand-minds','minds')?3+stage('ten-thousand-minds'):1;
 const specific=p.kind==='study-perception'&&innateSoulGift(s,a,l,'eternal-eyes','eyes')?4+stage('eternal-eyes'):p.kind==='study-resonance'&&innateSoulGift(s,a,l,'sovereign-resonance-heart','resonance-heart')?4+stage('sovereign-resonance-heart'):1;
 return Math.max(minds,specific);
}

export function potentialImprovement(s,a,l){return l.groupedAptitude?planAptitudeImprovement(s,a,'soul',soulAptitudes,(b,i,j)=>focused(b,i,j,l)):null;}
