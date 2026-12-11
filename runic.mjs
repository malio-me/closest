import {scopeContains,worldAnnihilated} from './world-scope.mjs';
import {protectedCultivationLoss} from './native-trauma.mjs';
import {academyCultivationEnvironment} from './academy-sponsorship.mjs';
import {constructServicePermission} from './dialogue.mjs';
import {validRunicHost,validHostRecord,hostPossessed,hostSound,hostUse,validateHostArchitecture,portableSpiritUse,mobileArtifact} from './runic-host.mjs';
import {validInscriptionMaterials,inscriptionMaterials,prepareInscriptionMaterials,validInscriptionRecord,validRepairMaterial,prepareRunicRepairMaterial} from './runic-materials.mjs';
import {validateRefinementLaw,validateCalibration,validateCalibrationTarget,prepareCalibration,applyCalibration,calibratedMetrics,refinedStudyGain,runicPracticeCost,validateRunicTrials,runicDesignMinimum,patternPracticeRequired} from './runic-refinement.mjs';
import {machineryKinds,validateMachineryTarget,validMachineryArtifact,prepareMachinery,applyMachinery,advanceMachinery,machineryView} from './runic-machinery.mjs';
import {masterworkKinds,validateMasterworkTarget,validMasterworkArtifact,prepareMasterwork,applyMasterwork,masterworkView} from './runic-masterworks.mjs';
import {grandKinds,validFormationArtifact,validateGrandTarget,prepareGrand,applyGrand,validateGrandAccess,prepareGrandAccess,grandView,protectFormationTerrain} from './runic-grand.mjs';
import {infrastructureKinds,validUtilityArtifact,validateInfrastructureTarget,prepareInfrastructure,applyInfrastructure,validateUtilityAccess,infrastructureView} from './runic-infrastructure.mjs';
import {enterpriseKinds,validEnterpriseArtifact,validateEnterpriseTarget,prepareEnterprise,applyEnterprise,enterpriseView,enterpriseRoutineRelevant} from './runic-enterprise.mjs';
import {industryKinds,validIndustryArtifact,validateIndustryTarget,prepareIndustry,applyIndustry,industryView} from './runic-industry.mjs';
import {lesserRepair,lesserPractice,lesserDirectCost} from './runic-lesser.mjs';
import {evolvedGift,runicEvolutionCandidates as evolutionCandidates} from './runic-evolution.mjs';
import {validateIdentityLaw,validateIdentity,enrollIdentity,hasGift,innateRunicGift,identityModifier,identityGain,inheritedStudyBonus,identityKinds,validateIdentityTarget,prepareIdentity,applyIdentity,identityView} from './runic-identity.mjs';
// RA-01 candidate foundations. The recovered counts are authoritative; names and values are provisional.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
const only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const int=(x,a=0,b=1000000)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
const unique=x=>Array.isArray(x)&&new Set(x).size===x.length;
export const runicIntent='cultivate-runic';
export function runicEvolutionCandidates(s,a,options){return evolutionCandidates(s,a,metrics,coreCapacity,options);}
export const orderNames=['Glyph Initiate','Rune Scribe','Circuit Artisan','Core Artificer','Array Architect','Restoration Architect','Relic Artificer','Network Architect','Greater Formation Architect','Infrastructure Architect','Network Sovereign','Array Sovereign','Construct Architect','Realm Architect','Authority Architect','Supreme Architect'];
export const orderCount=16;
const roots={thermal:'warm cool ignite quench insulate radiate temper thaw frost condense vaporize equalize',light:'illuminate dim reflect refract tint scatter concentrate shade shimmer trace signal reveal',motion:'push pull rotate lift lower guide slow hasten vibrate balance redirect suspend',structure:'bind brace seal join separate harden soften flex reinforce align shape anchor',water:'draw drain filter disperse collect channel humidify dry settle flow purify retain',air:'ventilate compress release cushion circulate deflect whistle silence diffuse gust calm aerate',earth:'compact sift grind loosen settle-dust mold polish excavate level support aggregate separate-grain',metal:'magnetize demagnetize conduct isolate alloy refine anneal forge resonate weld etch restore',life:'nurture irrigate preserve germinate ripen regulate protect-root aerate-soil compost nourish stabilize-growth pollinate',sense:'detect measure count compare record locate identify mark monitor indicate map register',space:'orient distance boundary route direction position interval passage perimeter coordinate partition threshold',energy:'store discharge transfer regulate-energy limit-energy distribute convert-energy buffer synchronize isolate-energy ground pulse'};
const modifiers=['precision','efficiency','reinforcement','range','duration','capacity','balance','stability'];
export function candidateRunicLaw(intermediate=false){const glyphs={};for(const [family,words] of Object.entries(roots))for(const [i,application] of words.split(' ').entries())glyphs[family+'-'+application]={kind:'root',family,application,minimum:Math.floor(i/2),load:2+Math.floor(i/3),mu:3+i,study:2+Math.floor(i/3)};for(const family of modifiers)for(let i=1;i<=8;i++)glyphs[family+'-'+i]={kind:'modifier',family,minimum:['range','duration','capacity'].includes(family)?i+5:i,load:i,mu:i,study:i+1,bonus:family==='precision'||family==='balance'?i:0,discount:family==='efficiency'?i+1:0,guard:family==='reinforcement'||family==='stability'?i:0};return {name:'RA-01 candidate foundations',glyphs,materials:{},cores:{},mastery:4,maxOrder:intermediate===2?16:intermediate?10:5,studyCost:1,designCost:2,orderCost:3};}
const apexKinds=['route-charge','commission-construct','link-realm','raise-authority'];
const kinds=()=>['develop-lattice-reserve','evolve-personal-lattice','develop-personal-lattice','raise-personal-lattice','inscribe-personal-threshold','arm-personal-formation','calibrate-artifact','study-glyph','draft-pattern','practice-pattern','inscribe','charge-core','advance-order','repair-artifact','offer-artifact','accept-artifact','link-core','transfer-charge',...apexKinds,...identityKinds,...industryKinds,...enterpriseKinds,...infrastructureKinds,...grandKinds,...masterworkKinds,...machineryKinds];
const lawFor=(s,m)=>s.runicLaws[m.law];
function validLaw(s,l){if(!only(l,['name','glyphs','materials','cores','mastery','maxOrder','studyCost','designCost','orderCost','identity','industry','enterprise','infrastructure','grandFormations','formationWarfare','supremeDomains','masterworks','crossSupport','machinery','refinementLaw','groupedAptitude'])||l.groupedAptitude!==undefined&&(l.groupedAptitude!==true||!l.identity)||typeof l.name!=='string'||!l.name.trim()||!rec(l.glyphs)||!rec(l.materials)||!rec(l.cores)||![5,10,16].includes(l.maxOrder)||!['mastery','studyCost','designCost','orderCost'].every(k=>int(l[k],1,1000)))throw Error('invalid runic law');if(own(l,'industry')&&(l.industry!==true||l.maxOrder!==16))throw Error('invalid runic industry law');if(own(l,'enterprise')&&(l.enterprise!==true||l.industry!==true))throw Error('invalid Runic enterprise law');if(own(l,'infrastructure')&&(l.infrastructure!==true||l.enterprise!==true))throw Error('invalid Runic infrastructure law');if(own(l,'grandFormations')&&(l.grandFormations!==true||l.infrastructure!==true))throw Error('invalid grand formation law');if(own(l,'formationWarfare')&&(l.formationWarfare!==true||l.grandFormations!==true))throw Error('invalid formation warfare law');if(own(l,'supremeDomains')&&(l.supremeDomains!==true||l.formationWarfare!==true))throw Error('invalid supreme domain law');if(own(l,'masterworks')&&(l.masterworks!==true||l.supremeDomains!==true||l.identity?.foundry!==true))throw Error('invalid masterworks law');if(own(l,'crossSupport')&&(l.crossSupport!==true||l.infrastructure!==true))throw Error('invalid Runic cross-support law');if(own(l,'machinery')&&(l.machinery!==true||l.infrastructure!==true))throw Error('invalid Runic machinery law');validateRefinementLaw(l);validateIdentityLaw(l);for(const [k,g] of Object.entries(l.glyphs)){if(!id(k)||!only(g,['kind','family','application','minimum','load','mu','study','bonus','discount','guard'])||!id(g.family)||!int(g.minimum,0,15)||!int(g.load,1,100)||!int(g.mu,1,100)||!int(g.study,1,l.refinementLaw?1000000:100)|| (g.kind==='root'?!id(g.application)||['bonus','discount','guard'].some(x=>own(g,x)):g.kind!=='modifier'||own(g,'application')||!['bonus','discount','guard'].every(x=>int(g[x],0,10))))throw Error('invalid glyph');}for(const [k,v] of Object.entries(l.materials))if(!own(s.goods?.items,k)||!only(v,['tolerance','durability','families'])||!int(v.tolerance,1,100)||!int(v.durability,1,1000)||!unique(v.families)||!v.families.length||!v.families.every(id))throw Error('invalid runic material');for(const [k,v] of Object.entries(l.cores))if(!own(s.goods?.items,k)||own(l.materials,k)||!only(v,['capacity','throughput'])||!int(v.capacity,1,10000)||!int(v.throughput,1,v.capacity))throw Error('invalid runic core');}
function metrics(l,p){const gs=p.glyphs.map(k=>l.glyphs[k]),rs=gs.filter(g=>g.kind==='root'),ms=gs.filter(g=>g.kind==='modifier');return {roots:rs.length,modifiers:ms.length,minimum:runicDesignMinimum(gs,rs.length,ms.length,p.core),load:gs.reduce((n,g)=>n+g.load,0)+(p.adapted===2?4:p.adapted?2:0),mu:Math.max(1,gs.reduce((n,g)=>n+g.mu-(g.discount??0),0)),bonus:ms.reduce((n,g)=>n+g.bonus,0),wear:Math.max(1,gs.length-ms.reduce((n,g)=>n+g.guard,0))+(p.adapted===2?2:p.adapted?1:0),applications:[...new Set(rs.map(g=>g.application))]};}
function validPattern(s,p){const l=s.runicLaws?.[p?.law];if(!l||!only(p,['law','name','glyphs','material','core','manual','adapted','personal','evolves'])||own(p,'personal')&&(!id(p.personal)||!s.runic?.[p.personal]||s.runic[p.personal].law!==p.law||s.runic[p.personal].order<2)||own(p,'adapted')&&(!([true,2].includes(p.adapted))||!Object.values(l.identity?.traits??{}).some(t=>t.gift==='material'&&(p.adapted===true||t.architecture)))||typeof p.name!=='string'||!p.name.trim()||!unique(p.glyphs)||!int(p.glyphs.length,1,l.maxOrder===16?12:l.maxOrder===10?11:6)||!p.glyphs.every(k=>own(l.glyphs,k))||!own(l.materials,p.material)||own(p,'core')&&!own(l.cores,p.core)||own(p,'manual')&&!own(s.world?.facts,p.manual))throw Error('invalid runic pattern');const gs=p.glyphs.map(k=>l.glyphs[k]),v=metrics(l,p),mat=l.materials[p.material];if(v.roots<1||v.roots>(l.maxOrder===16?4:l.maxOrder===10?3:2)||gs.slice(0,v.roots).some(g=>g.kind!=='root')||!unique(gs.filter(g=>g.kind==='modifier').map(g=>g.family))||new Set(gs.filter(g=>g.kind==='root'&&!mat.families.includes(g.family)).map(g=>g.family)).size!==(p.adapted===2?2:p.adapted?1:0)||v.load>mat.tolerance||v.wear>mat.durability||p.core&&v.mu>l.cores[p.core].throughput)throw Error('incompatible runic grammar or material');if(own(p,'evolves')&&!signatureEvolution(s,p,l))throw Error('invalid personal Runic evolution');}
// Qualitative branches retain root applications and add a new root, a charged core, or a genuinely incompatible substrate.
// Existing pattern, artifact and receipt ownership remain authoritative.
function signatureEvolution(s,p,l){
 const parent=s.runicPatterns?.[p.evolves];if(!p.personal||!id(p.evolves)||parent?.personal!==p.personal||parent.law!==p.law)return false;
 const before=metrics(l,parent).applications,after=metrics(l,p).applications;
 const roots=parent.glyphs.filter(k=>l.glyphs[k].kind==='root');
 const newCapacity=!parent.core&&!!p.core,newSubstrate=parent.material!==p.material&&!!p.adapted&&roots.every(k=>p.glyphs.includes(k))&&roots.some(k=>!l.materials[p.material].families.includes(l.glyphs[k].family));
 // Strictly add a capability; don't allow a chain of equivalent re-housings
 // or a return to an already available material merely for a new name.
 const change=after.length>before.length||newCapacity||newSubstrate&&!parent.adapted;
 return before.every(x=>after.includes(x))&&(!parent.core||!!p.core)&&change&&Object.entries(s.runicArtifacts??{}).some(([site,v])=>s.runicSites[site]?.pattern===p.evolves&&v.owner===p.personal&&v.proven&&before.every(x=>v.personalApplications?.includes(x)));
}
// The congenital vessel can integrate a second alien family into its own
// already demonstrated adapted signature before completing the ordinary
// Myriad Material Crucible architecture. The substrate still pays both penalties.
function innateAdaptedSignature(s,a,l,p){
 const parent=s.runicPatterns?.[p.evolves];
 return p.personal===a&&p.adapted===2&&innateRunicGift(s,a,l,'material')&&parent?.adapted===true&&parent.material===p.material&&parent.glyphs.filter(k=>l.glyphs[k].kind==='root').every(k=>p.glyphs.includes(k))&&signatureEvolution(s,p,l);
}
const eligible=(s,a,l,m,p)=>(!p.personal||p.personal===a)&&(!p.adapted||(hasGift(s,a,l,'material')||innateRunicGift(s,a,l,'material'))&&(p.adapted!==2||evolvedGift(s,a,l,'material')||innateAdaptedSignature(s,a,l,p)))&&m.order>=metrics(l,p).minimum&&p.glyphs.every(k=>m.study[k]===l.glyphs[k].study)&&(!p.manual||s.actors[a].knowledge.includes(p.manual));
const pattern=(s,m,k)=>own(s.runicPatterns,k)&&s.runicPatterns[k].law===m.law?s.runicPatterns[k]:null;
function evidence(s,a,l,m,n){return Object.entries(s.runicArtifacts??{}).some(([site,v])=>{if((v.creator??v.owner)!==a||!v.proven)return false;const p=pattern(s,m,s.runicSites[site].pattern);if(!p)return false;const d=metrics(l,p);return d.minimum<n&&(n>10?apexEvidence(v,n,d):n>5?middleEvidence(s,l,p,v,n):n===1?d.roots===1&&!d.modifiers&&!p.core:n===2?d.modifiers>=1&&!p.core:n===3?d.roots===2&&!p.core:n===4?!!p.core:!!p.core&&d.roots===2&&d.modifiers>=2);});}
// A congenital Inscription Hand can carry a personally sustained single-root
// workpiece. Mana still flows on every use; no portable stored energy or transfer.
export function personalPortableRunic(s,a,l,m,p){return l?.maxOrder>=10&&m?.order>=2&&p?.personal===a&&!p.core&&metrics(l,p).roots===1&&innateRunicGift(s,a,l,'precision');}
function siteValid(s,v){if(!only(v,['location','pattern','portable','components','host'])||!validInscriptionMaterials(s,v)||s.runicPatterns[v.pattern]?.personal&&v.host||own(v,'portable')&&(v.portable!==true||s.runicLaws[s.runicPatterns[v.pattern]?.law]?.maxOrder<10||!s.runicPatterns[v.pattern]?.core&&!personalPortableRunic(s,s.runicPatterns[v.pattern]?.personal,s.runicLaws[s.runicPatterns[v.pattern]?.law],s.runic?.[s.runicPatterns[v.pattern]?.personal],s.runicPatterns[v.pattern]))||!id(v.location)||!own(s.runicPatterns,v.pattern)||!validRunicHost(s,v))throw Error('invalid runic site');}
const conflicts=['arcane','arcaneUse','martial','martialUse','martialIntentUse','martialAccess','soul','soulAccess','nativePractice','nativeChallenge','physical','healthCare','social','travel','profession','goods','organisation','political','estate','ascension'];
function validTarget(s,t){const p=t.runic,l=s.runicLaws?.[p?.law];if(!l||!only(p,['law','kind','seconds','dc','subject','amount','other','fact','application',...(['study-glyph','practice-pattern'].includes(p.kind)&&l.mastery>=960?['effort']:[]),...(p.kind==='inscribe-personal-threshold'?['appearance','point','relay','direction','mode']:[]),...(p.kind==='repair-artifact'?['repairMaterial']:[]),...(p.kind==='calibrate-artifact'?['pact','calibrationMaterial']:[]),...(enterpriseKinds.includes(p.kind)?['organisation','role','wage','item','price','route','commissionFee','procurement','sales']:infrastructureKinds.includes(p.kind)?['price']:grandKinds.includes(p.kind)||masterworkKinds.includes(p.kind)?['nodes']:machineryKinds.includes(p.kind)?['interval']:[])])||!kinds().includes(p.kind)||!int(p.seconds,1)||!int(p.dc,1,1000)||conflicts.some(k=>own(t,k))||own(t,'context')||own(t,'runicUse'))throw Error('invalid runic target');const k=p.kind;if(own(p,'effort')&&(!int(p.effort,1,8)||p.seconds<30*p.effort))throw Error('invalid Runic study effort');if(s.runicSites?.[p.subject]?.host&&!['inscribe','charge-core','repair-artifact','calibrate-artifact'].includes(k))throw Error('invalid bound inscription action');if(['develop-lattice-reserve','evolve-personal-lattice','develop-personal-lattice','raise-personal-lattice'].includes(k)){
 const z=s.runicSites?.[p.subject],sp=z&&s.runicPatterns[z.pattern],other=s.runicSites?.[p.other],op=other&&s.runicPatterns[other.pattern];
 if(!l.refinementLaw||!only(p,['law','kind','seconds','dc','subject',...(['develop-personal-lattice','develop-lattice-reserve'].includes(k)?['other']:[])])||p.seconds<4||!sp?.personal||sp.law!==p.law||!sp.core||z.portable||z.host||z.location!==t.location||['develop-personal-lattice','develop-lattice-reserve'].includes(k)&&(!op?.core||op.law!==p.law||other.portable||other.host||other.location!==t.location||p.other===p.subject))throw Error('invalid personal Runic lattice');return;
 }if(k==='inscribe-personal-threshold'){const z=s.runicSites?.[p.subject],sp=z&&s.runicPatterns[z.pattern];if(!l.refinementLaw||!only(p,['law','kind','seconds','dc','subject','amount','appearance','point','relay','direction','mode'])||!sp?.personal||sp.law!==p.law||!sp.core||z.portable||z.host||z.location!==t.location||!metrics(l,sp).applications.includes('bind')||!thresholdPoint(p.point)||!thresholdAppearance(p.appearance)||own(p,'relay')&&!validThresholdRelay(s,p.subject,p.relay)||!validThresholdProgram(p)||!int(p.amount,1,3)||p.seconds<4)throw Error('invalid personal Runic threshold');return;}if(k==='arm-personal-formation'){const z=s.runicSites?.[p.subject],sp=z&&s.runicPatterns[z.pattern];if(!l.refinementLaw||!only(p,['law','kind','seconds','dc','subject','amount','fact','application'])||!sp?.personal||sp.law!==p.law||!sp.core||z.portable||z.host||z.location!==t.location||!['brace','reinforce','anchor'].includes(p.application)||!metrics(l,sp).applications.includes(p.application)||!int(p.amount,1,100)||p.seconds<4||s.worldScopes?.[s.world.facts[p.fact]?.entityId]?.kind!=='region'||!scopeContains(s,s.world.facts[p.fact].entityId,z.location))throw Error('invalid personal terrain formation');return;}
 if(k==='calibrate-artifact'){validateCalibrationTarget(s,l,t);return;}if(machineryKinds.includes(k)){validateMachineryTarget(s,l,t);return;}if(masterworkKinds.includes(k)){validateMasterworkTarget(s,l,t);return;}if(grandKinds.includes(k)){validateGrandTarget(s,l,t);return;}if(infrastructureKinds.includes(k)){validateInfrastructureTarget(s,l,t);return;}if(enterpriseKinds.includes(k)){validateEnterpriseTarget(s,l,t);return;}if(industryKinds.includes(k)){validateIndustryTarget(s,l,t);return;}if(identityKinds.includes(k)){validateIdentityTarget(s,l,p);return;}if(apexKinds.includes(k)){validateApexTarget(s,l,p,t);return;}if(own(p,'fact')||own(p,'application'))throw Error('invalid runic subject');if(middleKinds.includes(k)){validateMiddleTarget(s,l,p,t);return;}if(own(p,'other'))throw Error('invalid runic subject');if(k==='study-glyph'?!own(l.glyphs,p.subject):['draft-pattern','practice-pattern'].includes(k)?s.runicPatterns?.[p.subject]?.law!==p.law:k==='advance-order'?!int(p.subject,1,l.maxOrder):!own(s.runicSites,p.subject)||s.runicPatterns[s.runicSites[p.subject].pattern].law!==p.law||!s.runicSites[p.subject].portable&&s.runicSites[p.subject].location!==t.location||k==='inscribe'&&s.runicSites[p.subject].location!==t.location)throw Error('invalid runic subject');if(k==='charge-core'?(!s.runicPatterns[s.runicSites[p.subject].pattern].core||!int(p.amount,1,10000)):own(p,'amount'))throw Error('invalid runic amount');}
export function validateRunic(s){for(const k of ['runicLaws','runicPatterns','runicSites','runic','runicArtifacts'])if(own(s,k)&&!rec(s[k]))throw Error('invalid runic registry');for(const [k,l] of Object.entries(s.runicLaws??{})){if(!id(k))throw Error('invalid runic identity');validLaw(s,l);}for(const [k,p] of Object.entries(s.runicPatterns??{})){if(!id(k))throw Error('invalid runic identity');validPattern(s,p);}for(const [k,v] of Object.entries(s.runicSites??{})){if(!id(k)||!own(s.world?.entities,k))throw Error('invalid runic site identity');siteValid(s,v);}validateHostArchitecture(s,metrics);
 for(const [a,m] of Object.entries(s.runic??{})){const l=s.runicLaws?.[m?.law];if(!l||!s.actors[a]?.living||!only(m,['law','order','study','patterns','assessed','architecture','foundry','historicalOrder'])||!int(m.order,0,l.maxOrder)||!rec(m.study)||!rec(m.patterns))throw Error('invalid runic state');validateIdentity(s,a,l,m);for(const [k,v] of Object.entries(m.study))if(!own(l.glyphs,k)||l.glyphs[k].minimum>m.order||!int(v,1,l.glyphs[k].study))throw Error('invalid glyph study');for(const [k,v] of Object.entries(m.patterns)){const p=pattern(s,m,k);if(!p||!eligible(s,a,l,m,p)||!int(v,0,patternPracticeRequired(l,p)))throw Error('invalid runic mastery');}}
 for(const [k,v] of Object.entries(s.runicArtifacts??{})){const site=s.runicSites?.[k],m=s.runic?.[v?.creator??v?.owner],p=site&&m&&pattern(s,m,site.pattern),l=m&&lawFor(s,m);if(!p||!only(v,['owner','integrity','charge','proven','creator','offer','donor','repaired','transferred','networked','extended','expanded','apex','production','salePrice','enterprise','utility','formation','masterwork','machinery','calibration','components','personalApplications','personalFormation','personalThreshold','personalLattice'])||own(v,'personalLattice')&&!validPersonalLattice(s,k,v,p,l)||own(v,'personalThreshold')&&!validPersonalThreshold(s,k,v,p,l)||own(v,'personalFormation')&&!validPersonalFormation(s,k,v,p,l)||p.personal&&(p.personal!==(v.creator??v.owner)||v.owner!==p.personal||own(v,'offer')||own(v,'salePrice')||own(v,'transferred'))||own(v,'personalApplications')&&(!p.personal||!v.proven||!unique(v.personalApplications)||!v.personalApplications.length||!v.personalApplications.every(x=>metrics(l,p).applications.includes(x)))||p.personal&&v.proven&&!v.personalApplications?.length||!validInscriptionRecord(s,site,v)||!validHostRecord(s,site,v)||!s.actors[v.owner]?.living||!validateCalibration(s,l,v,m)||!validMiddleArtifact(s,l,site,v,m,p)||!validApexArtifact(s,l,k,v,m,p)||!validIndustryArtifact(s,l,site,v,m,p)||!validEnterpriseArtifact(s,l,k,v)||!validUtilityArtifact(s,l,k,v)||!validFormationArtifact(s,l,k,v)||!validMasterworkArtifact(s,l,k,v)||!validMachineryArtifact(s,l,k,v)||m.patterns[site.pattern]!==patternPracticeRequired(l,p)||!int(v.integrity,0,l.materials[p.material].durability)||!int(v.charge,0,p.core?coreCapacity(l,p):0)||typeof v.proven!=='boolean')throw Error('invalid runic artifact');}
 // Initial historical attainment is a starting condition, not an
 // in-play advancement proof. Later orders still need actual work.
 for(const [a,m] of Object.entries(s.runic??{})){
  const h=m.historicalOrder;
  if(h!==undefined&&(!only(h,['order','fact'])||!int(h.order,0,m.order)||!known(s,a,h.fact)||s.world.facts[h.fact].kind!=='fact'||s.world.facts[h.fact].discovery!=='narrative'||!s.world.entities[s.world.facts[h.fact].entityId]?.links.some(x=>x.kind==='actor'&&x.id===a)))throw Error('invalid historical Runic order');
  for(let n=(h?.order??0)+1;n<=m.order;n++)if(!evidence(s,a,lawFor(s,m),m,n))throw Error('unearned runic order');
 }
 validateRunicTrials(s);
 for(const t of Object.values(s.targets)){validateUtilityAccess(s,t);validateGrandAccess(s,t);if(own(t,'runic'))validTarget(s,t);if(own(t,'runicUse')){const r=t.runicUse,site=s.runicSites?.[r?.site],p=site&&s.runicPatterns[site.pattern];if(!p||site.host&&(!only(r,['site','application'])||t.combat&&(t.combat.kind!=='strike'||t.combat.weapon!==true))||!only(r,['site','application','network','array','construct','relay','authority'])||!validApexUse(s,t,p)||own(r,'network')&&(r.network!==true||s.runicLaws[p.law].maxOrder<10)||!metrics(s.runicLaws[p.law],p).applications.includes(r.application)||!site.portable&&site.location!==t.location&&!extension(s.runicLaws[p.law],p).range&&!r.relay||!t.context||t.context.cost!==0||conflicts.some(k=>k!=='physical'&&own(t,k))||own(t,'physical')&&(!only(t,['location','progress','context','runicUse','physical'])||!only(r,['site','application'])||site.host)||own(t,'runic'))throw Error('invalid runic use');}}}
// Established designs and optional existing inscriptions of a new artisan.
export function historicalRunic(s,a,choice,world,fact){
 const m=s.runic[a],l=lawFor(s,m);
 if(!only(choice,['order','learnedPatterns','learnedGlyphs','inscriptions','architecture','foundry'])||!int(choice.order,0,l.maxOrder)||!unique(choice.learnedPatterns)||!unique(choice.learnedGlyphs??[])||!rec(choice.inscriptions??{}))throw Error('invalid historical Runic repertoire');
 const {learnedPatterns,learnedGlyphs,inscriptions,...rest}=choice,study={},patterns={};
 const learn=k=>{const g=l.glyphs[k];if(!g||g.minimum>choice.order)throw Error('invalid historical glyph');study[k]=g.study;};
 for(const k of learnedGlyphs??[])learn(k);
 for(const k of learnedPatterns){const p=pattern(s,m,k);if(!p||p.manual&&!known(s,a,p.manual))throw Error('unknown historical pattern');for(const g of p.glyphs)learn(g);patterns[k]=patternPracticeRequired(l,p);}
 for(const [k,condition] of Object.entries(inscriptions??{})){
  const site=s.runicSites?.[k],p=site&&pattern(s,m,site.pattern);
  if(!world.registered.runicSites.includes(k)||!world.registered.entities.includes(k)||site?.host||!p||!own(patterns,site.pattern)||own(s.runicArtifacts,k)||!only(condition,['integrity','charge','construct'])||!s.world.entities[k].links.some(x=>x.kind==='actor'&&x.id===a))throw Error('invalid historical inscription');
  const c=condition.construct;
  if(c!==undefined&&(!only(c,['operator','fact'])||choice.order<13||l.maxOrder!==16||!p.core||site.portable||c.operator===a||!world.registered.actors.includes(c.operator)||s.actors[c.operator]?.controller!=='world'||!world.registered.facts.includes(c.fact)||s.world.facts[c.fact]?.entityId!==k||!known(s,a,c.fact)||!known(s,c.operator,c.fact)))throw Error('invalid historical construct proof');
  (s.runicArtifacts??={})[k]={owner:a,integrity:condition.integrity??l.materials[p.material].durability,charge:condition.charge??0,proven:true,...(l.maxOrder>=10?{creator:a}:{}),...(site.components?{components:inscriptionMaterials(s,site)}:{}),...(c?{apex:{operator:c.operator,construct:true}}:{})};
 }
 return {...rest,study,patterns,historicalOrder:{order:choice.order,fact}};
}
export function registerRunic(s,inputs){for(const k of ['runicLaws','runicPatterns','runicSites'])if(own(inputs,k)){const dest=s[k]??={};for(const [key,v] of Object.entries(inputs[k])){if(!id(key)||own(dest,key))throw Error('duplicate runic identity');dest[key]=structuredClone(v);}}if(own(inputs,'runicEnroll')){const dest=s.runic??={};for(const [a,p] of Object.entries(inputs.runicEnroll)){if(!s.actors[a]?.living||own(dest,a)||!only(p,['law','talent','focus'])||!own(s.runicLaws,p.law))throw Error('invalid runic enrollment');const l=s.runicLaws[p.law];enrollIdentity(s,a,l,p);dest[a]={law:p.law,order:0,study:{},patterns:{},...(l.identity?{assessed:false}:{})};}}}
// New grammar uses the same studied glyphs, Order and material rules as
// existing diagrams; the caller registers a manual only after feasibility.
export function originalRunicPattern(s,a,design){
 const m=s.runic?.[a],l=s.runicLaws?.[m?.law];
 if(!l||!design||typeof design.name!=='string'||!design.name.trim()||design.name.length>80)return null;
 if(design.personal&&m.order<2)return null;
 const p={law:m.law,name:design.name.trim(),glyphs:[...design.glyphs],material:design.material,...(design.core?{core:design.core}:{}),...(design.personal?{personal:a}:{}),...(design.adapted?{adapted:design.adapted}:{}),...(design.evolves?{evolves:design.evolves}:{})};
 try{validPattern(s,p);}catch{return null;}
 if(!eligible(s,a,l,m,p))return null;
 const d=metrics(l,p);
 return {pattern:p,applications:d.applications,charge:p.core?d.mu:0};
}
export function prepareRunic(s,q,t){const result=prepareRunicBase(s,q,t);if(!result.reason){const a=q.actorId,l=s.runicLaws[t.runic.law],k=t.runic.kind;result.modifier+=identityModifier(s,a,l,k);
 const environment=['study-glyph','practice-pattern'].includes(k)?academyCultivationEnvironment(s,a,t,l,t.runic.seconds):null,quality=environment?.factor??1;
 if(environment)result.trainingEnvironment=environment;
 if(['study-glyph','practice-pattern'].includes(k))result.action.cost=runicPracticeCost(s,a,l,k,result.action.cost);
 if(k==='study-glyph'){const remaining=l.glyphs[t.runic.subject].study-(s.runic[a].study[t.runic.subject]??0);result.sustainedRemaining=remaining;result.gain=Math.min(remaining,(t.runic.effort??1)*quality*refinedStudyGain(s,a,l,k,identityGain(s,a,l,k,false),inheritedStudyBonus(s,a,l,k)));}
 if(k==='practice-pattern'){const remaining=patternPracticeRequired(l,s.runicPatterns[t.runic.subject])-s.runic[a].patterns[t.runic.subject];result.sustainedRemaining=remaining;result.gain=Math.min(remaining,innateRunicGift(s,a,l,'precision')?remaining:(t.runic.effort??1)*quality*(refinedStudyGain(s,a,l,k,identityGain(s,a,l,k,false),inheritedStudyBonus(s,a,l,k))+lesserPractice(s,a,l,s.runicPatterns[t.runic.subject])));}}
 return result;}
// Locomotion is the native powered body's own expenditure on the ordinary
// world route. It uses the full calibrated circuit at the normal two-second
// rate, so exhausted or worn cores cannot move for free.
// Body-owned charging is not artisan advancement. Offer an exact payable
// recharge for a known locomotion need, not an arbitrary idle refill.
export function mobileChargeForTravel(s,a,seconds,routeMana=0){
 const body=mobileArtifact(s,a),actor=s.actors[a];if(!body||!actor?.living?.health.hp||!Number.isSafeInteger(seconds)||seconds<1)return null;
 const {id,site,v}=body,p=s.runicPatterns[site.pattern],l=s.runicLaws[p.law],d=calibratedMetrics(l,v,metrics(l,p)),scale=Math.ceil(seconds/2),need=d.mu*scale-v.charge;
 if(!Number.isSafeInteger(need)||need<1||need>actor.mana-routeMana||need>coreCapacity(l,p)-v.charge||v.integrity<d.wear*scale||d.mu>l.cores[p.core].throughput)return null;
 const local=Object.entries(s.targets).filter(([key,t])=>!key.startsWith('native-training-')&&t.location===actor.location&&t.runic?.kind==='charge-core'&&t.runic.subject===id);
 if(local.length)return local.filter(([,t])=>t.runic.amount<=actor.mana-routeMana).map(([targetId,target])=>({targetId,target}));
 const target={location:actor.location,progress:0,runic:{law:p.law,kind:'charge-core',subject:id,amount:Math.min(need,l.cores[p.core].throughput),seconds:10,dc:8}};
 return [{target}];
}
export function prepareMobileRunicTravel(s,a,seconds){
 const body=mobileArtifact(s,a);if(!body)return {reason:'runic-capability'};
 const {id,site,v}=body,p=s.runicPatterns[site.pattern],l=s.runicLaws[p.law],d=calibratedMetrics(l,v,metrics(l,p)),scale=Math.ceil(seconds/2),charge=d.mu*scale,wear=d.wear*scale;
 if(!Number.isSafeInteger(charge)||!Number.isSafeInteger(wear)||v.charge<charge||v.integrity<wear||d.mu>l.cores[p.core].throughput)return {reason:'runic-capability'};
 return {site:id,actor:a,cost:0,charge,wear,modifier:0};
}
// A personal inscription makes a real point on a known local path
// behave like a physical threshold. It does not add a new actor, roll,
// movement owner, or automatically harm whoever crosses it.
const thresholdPoint=x=>only(x,['x','y'])&&Object.keys(x).length===2&&int(x.x,-1000000,1000000)&&int(x.y,-1000000,1000000);
// A witnessed inscription may discriminate actual travel direction and transmit without binding.
const validThresholdProgram=f=>(!own(f,'direction')||thresholdPoint(f.direction)&&(f.direction.x!==0||f.direction.y!==0))&&(!own(f,'mode')||f.mode==='signal'&&!!f.relay);
const thresholdAppearance=x=>typeof x==='string'&&x.trim().length>0&&x.length<=240;
const thresholdLive=(s,a)=>s.actors[a]?.living?.health.hp>0&&!s.lifecycles?.[a]?.death;
// Program a conditional transfer along an existing, demonstrated native
// core link. This is an operation of the inscription, not a new charge pool.
function validThresholdRelay(s,source,relay){
 const z=s.runicSites[source],sp=z&&s.runicPatterns[z.pattern],l=s.runicLaws[sp?.law],dest=s.runicSites[relay?.site],dp=dest&&s.runicPatterns[dest.pattern];
 return only(relay,['site','amount'])&&id(relay.site)&&relay.site!==source&&!!sp?.core&&!!dp?.core&&dp.law===sp.law&&dest.location===z.location&&!dest.portable&&!dest.host&&int(relay.amount,1,Math.min(l.cores[sp.core].throughput,l.cores[dp.core].throughput));
}
function thresholdRelayPlan(s,source,relay){
 if(!validThresholdRelay(s,source,relay))return null;
 const v=s.runicArtifacts[source],receiver=s.runicArtifacts[relay.site],z=s.runicSites[source],m=s.runic[v.owner],l=s.runicLaws[m.law];
 if(receiver?.donor!==source||!receiver.networked||receiver.owner!==v.owner||!thresholdLive(s,v.owner)||s.actors[v.owner].location!==z.location)return null;
 const p={law:m.law,kind:'transfer-charge',subject:relay.site,other:source,amount:relay.amount,seconds:2,dc:1};
 const plan=prepareMiddle(s,{actorId:v.owner},{location:z.location,runic:p},l,m);
 return plan.reason?null:plan;
}
function validPersonalThreshold(s,k,v,p,l){const f=v.personalThreshold,z=s.runicSites[k],m=s.runic[v.owner];return s.embodiedAscension===true&&!!l.refinementLaw&&m.order>=7&&p.personal===v.owner&&!!p.core&&!z.portable&&!z.host&&v.proven&&v.personalApplications.includes('bind')&&only(f,['appearance','point','until','remaining','contacts','relay','direction','mode'])&&validThresholdProgram(f)&&(!own(f,'direction')||f.contacts>0)&&(!own(f,'relay')||f.contacts>0&&validThresholdRelay(s,k,f.relay)&&s.runicArtifacts[f.relay.site]?.donor===k&&s.runicArtifacts[f.relay.site]?.owner===v.owner&&s.runicArtifacts[f.relay.site]?.networked)&&thresholdAppearance(f.appearance)&&thresholdPoint(f.point)&&int(f.until,1,Number.MAX_SAFE_INTEGER)&&f.until-s.time<=180&&int(f.remaining,0,3)&&int(f.contacts,0,Number.MAX_SAFE_INTEGER);}
function crossingDistance(from,to,point){const x=to.x-from.x,y=to.y-from.y,px=point.x-from.x,py=point.y-from.y,dot=px*x+py*y;return px*y===py*x&&dot>0&&dot<x*x+y*y?dot:null;}
// Trigger only at successful real traversals, strictly inside the route.
// The traveler can move away from the seal on their next action. No
// repeated trigger at their starting point or endpoint, and no bypass
// through artificial additional actor movement.
export function interceptRunicThreshold(s,a,from,to){
 if(!thresholdLive(s,a)||!thresholdPoint(from)||!thresholdPoint(to))return null;
 const loc=s.actors[a].location,candidates=[];
 for(const [site,v] of Object.entries(s.runicArtifacts??{})){const f=v.personalThreshold,z=s.runicSites[site];if(!f||!f.remaining||f.until<s.time||f.contacts===Number.MAX_SAFE_INTEGER||!v.integrity||v.owner===a||z.location!==loc)continue;const distance=crossingDistance(from,to,f.point);if(distance!==null&&(!f.direction||(to.x-from.x)*f.direction.x+(to.y-from.y)*f.direction.y>0))candidates.push({site,v,f,distance});}
 candidates.sort((a,b)=>a.distance-b.distance||a.site.localeCompare(b.site));const signals=[];
 for(const x of candidates){
  // Only contacts on the actually traversed segment are resolved.
  x.f.remaining--;x.f.contacts++;
  const relay=x.f.relay,plan=relay&&thresholdRelayPlan(s,x.site,relay),transfer=plan&&applyMiddle(s,{actorId:x.v.owner},plan,true);
  const contact={site:x.site,point:{...x.f.point},remaining:x.f.remaining,appearance:x.f.appearance,...(relay?{relay:{site:relay.site,requested:relay.amount,transferred:transfer?.chargeDelta??0,...(transfer?{sourceChargeDelta:transfer.donorChargeDelta}:{})}}:{})};
  if(x.f.mode==='signal'){signals.push(contact);continue;}
  return {...contact,...(signals.length?{signals}:{})};
 }
 return signals.length?{...signals[0],passThrough:true,signals}:null;
}
// Congenital resonance coordinates proven cores at the first stored-energy Order.
export function personalLatticeAccess(s,a,l){const m=s.runic?.[a];return s.embodiedAscension===true&&!!l?.refinementLaw&&!!m&&(m.order>=7||m.order>=4&&innateRunicGift(s,a,l,'network'));}
// One personal core coordinates separately learned, physical inscriptions.
// Their own charge, wear, local permissions and grammar remain authoritative.
function validPersonalLattice(s,k,v,p,l){
 const f=v.personalLattice,z=s.runicSites[k];
 return personalLatticeAccess(s,v.owner,l)&&p.personal===v.owner&&!!p.core&&!z.portable&&!z.host&&v.proven&&only(f,['members','until','demonstrated','conduit','witnessedApplications','reserve'])&&(!own(f,'reserve')||f.conduit===true&&f.witnessedApplications?.[f.reserve]?.length>0&&f.members.includes(f.reserve))&&unique(f.members)&&(!own(f,'demonstrated')||unique(f.demonstrated)&&f.demonstrated.every(key=>f.members.includes(key)))&&(!own(f,'witnessedApplications')||rec(f.witnessedApplications)&&Object.keys(f.witnessedApplications).length>0&&Object.entries(f.witnessedApplications).every(([key,apps])=>f.demonstrated?.includes(key)&&unique(apps)&&apps.length>0&&!!s.runicSites[key]&&apps.every(x=>metrics(l,s.runicPatterns[s.runicSites[key].pattern]).applications.includes(x))))&&(!own(f,'conduit')||f.conduit===true&&!!v.calibration&&f.demonstrated?.length>0)&&f.members.every(key=>{const q=s.runicSites[key],sp=q&&s.runicPatterns[q.pattern];return key!==k&&!!sp?.core&&sp.law===p.law&&!q.portable&&!q.host&&q.location===z.location;})&&(!own(f,'until')||int(f.until,1,Number.MAX_SAFE_INTEGER)&&f.until-s.time<=120);
}
function activePersonalLattice(s,a,k,v,seconds=0){
 const z=s.runicSites[k],f=v.personalLattice;
 return !!(f&&v.owner===a&&v.proven&&v.integrity>0&&v.charge>0&&z.location===s.actors[a]?.location&&thresholdLive(s,a)&&f.until>s.time&&f.until-s.time>=seconds);
}
export function runicManifestationPresence(s,a,site,seconds=0,funding=0,application){
 if(s.embodiedAscension!==true)return null;
 const m=s.runic?.[a],l=s.runicLaws?.[m?.law],target=s.runicSites?.[site],artifact=s.runicArtifacts?.[site];
 if(!l?.refinementLaw||!thresholdLive(s,a)||site&&(!target||target.location!==s.actors[a].location||target.portable||target.host||artifact?.owner!==a||!artifact.proven||s.runicPatterns[target.pattern]?.law!==m.law||!s.runicPatterns[target.pattern]?.core))return null;
 const candidates=[];
 for(const [k,v] of Object.entries(s.runicArtifacts??{})){
  if(!activePersonalLattice(s,a,k,v,seconds))continue;
  const f=v.personalLattice,member=site===k||f.members.includes(site),maturity=v.calibration?.level??0,witnessed=member&&f.demonstrated?.includes(site),specific=!!(witnessed&&application&&f.witnessedApplications?.[site]?.includes(application)),control=(member?3:1)+maturity+(witnessed?2:0)+(specific?1:0);
  // The supplying lattice must itself possess the learned connection,
  // remaining charge and actual throughput for this contact. A stronger
  // unrelated field cannot mask a viable conduit or borrow its funding.
  let supplySite;
  if(funding){
   const root=s.runicPatterns[s.runicSites[k].pattern],scale=Math.ceil(seconds/2);
   if(!member||!f.conduit)continue;
   if(k!==site&&v.charge>=funding&&l.cores[root.core].throughput*scale>=funding)supplySite=k;
   else if(witnessed&&specific){
    // Congenital resonance perceives alternate paths through witnessed
    // members. No automatic connection, proof or pooled charge.
    const routes=[...new Set([...(f.reserve?[f.reserve]:[]),...(innateRunicGift(s,a,l,'network')?Object.keys(f.witnessedApplications??{}).sort():[])])];
    for(const candidate of routes){
     if(candidate===site||candidate===k)continue;
     const reserve=s.runicArtifacts[candidate],z=s.runicSites[candidate],pattern=z&&s.runicPatterns[z.pattern];
     if(reserve?.owner===a&&reserve.creator===a&&reserve.proven&&reserve.integrity>0&&reserve.charge>=funding&&pattern?.core&&z.location===s.actors[a].location&&l.cores[pattern.core].throughput*scale>=funding&&l.cores[root.core].throughput*scale>=funding){supplySite=candidate;break;}
    }
   }
   if(!supplySite)continue;
  }
  candidates.push({foundation:k,member,control,...(supplySite&&supplySite!==k?{supplySite}:{}),outputPercent:(member?12:6)+3*maturity+(witnessed?15:0)+(specific?5:0),...(specific?{masteredApplication:application}:{}),conduit:!!f.conduit,until:f.until});
 }
 return candidates.sort((a,b)=>b.outputPercent-a.outputPercent||a.foundation.localeCompare(b.foundation))[0]??null;
}
// An amplified contact reuses the same witnessed native supply grammar.
// This is one contact, with increased total energy and ordinary supplier
// wear; never multiply an empty receiver while retaining the old deficit.
// A charged inscription delivers through its receiving core, regardless
// of whether the charge was already stored or supplied by a live lattice.
// Throughput is per ordinary two-second native application interval.
export function runicConcentrationFits(s,t,p,f){
 const site=s.runicSites?.[p.site],pattern=s.runicPatterns?.[site?.pattern],core=s.runicLaws?.[pattern?.law]?.cores?.[pattern?.core];
 if(!core)return true;
 const charge=(BigInt(p.charge)+BigInt(p.latticeSupply?.charge??0))*BigInt(f);
 return charge<=BigInt(core.throughput)*BigInt(Math.ceil(t.context.seconds/2));
}
export function amplifyLatticeFunding(s,a,t,p,f){
 const bad={reason:'runic-capability'},u=t.runicUse,v=s.runicArtifacts?.[p.site];
 if(!u||u.site!==p.site||!v||!int(f,2,4)||p.apex||p.donor||!runicConcentrationFits(s,t,p,f))return bad;
 const total=(BigInt(p.charge)+BigInt(p.latticeSupply?.charge??0))*BigInt(f);
 if(total>BigInt(Number.MAX_SAFE_INTEGER))return {reason:'overflow'};
 const charge=Math.min(v.charge,Number(total)),deficit=Number(total)-charge;
 if(!deficit)return bad;
 const presence=runicManifestationPresence(s,a,p.site,t.context.seconds,deficit,u.application);
 if(!presence)return bad;
 return {charge,latticeSupply:{site:presence.supplySite??presence.foundation,charge:deficit},presence,modifier:p.modifier-(p.presence?.control??0)+presence.control,...(presence.member&&presence.foundation!==p.site?{latticeApplication:u.application}:{})};
}
// A faster hostile response can exhaust or damage a prepared supplier.
// Settle only the still available committed source, never a replacement
// conduit or a negative reserve. No successful application is witnessed.
export function interruptedRunicUse(s,a,p,cost,permitted=false){
 const v=s.runicArtifacts?.[p?.site];
 if(!v||v.owner!==a&&!permitted||p.apex)return null;
 const next={...p,cost,charge:Math.min(v.charge,p.charge),wear:Math.min(v.integrity,p.wear)};
 if(p.latticeSupply){const r=s.runicArtifacts[p.latticeSupply.site];if(r?.owner===a&&r.integrity>0&&r.charge>0)next.latticeSupply={...p.latticeSupply,charge:Math.min(r.charge,p.latticeSupply.charge)};else delete next.latticeSupply;}
 if(p.donor){const d=s.runicArtifacts[p.donor];if(d?.owner===a&&d.integrity>0&&d.charge>0)next.donorCharge=Math.min(d.charge,p.donorCharge);else{delete next.donor;delete next.donorCharge;}}
 return next;
}
// Interrupted personal formation settles only the originally committed
// local core and actual still-available supplies. No replacement route,
// successful deployment, renewed expiry or additional proof is granted.
export function interruptedRunicPreparation(s,a,p,cost){
 if(!p)return null;
 if(p.latticeDebit){
  const v=s.runicArtifacts?.[p.p.subject];
  if(!v||v.owner!==a)return null;
  return {...p,latticeDebit:{charge:Math.min(v.charge,p.latticeDebit.charge),wear:Math.min(v.integrity,p.latticeDebit.wear)}};
 }
 for(const field of ['thresholdUse','formationUse'])if(p[field]){
  const use=interruptedRunicUse(s,a,p[field],cost);
  return use?{...p,[field]:use}:null;
 }
 return p;
}
function validPersonalFormation(s,k,v,p,l){const f=v.personalFormation,z=s.runicSites[k];return !!l.refinementLaw&&!!p.personal&&v.owner===p.personal&&v.proven&&v.networked&&!!v.donor&&!z.portable&&!z.host&&only(f,['region','minimumPressure','application','until'])&&s.worldScopes?.[f.region]?.kind==='region'&&scopeContains(s,f.region,z.location)&&int(f.minimumPressure,1,100)&&int(f.until,1,Number.MAX_SAFE_INTEGER)&&f.until-s.time<=180&&['brace','reinforce','anchor'].includes(f.application)&&v.personalApplications.includes(f.application);}
function prepareRunicBase(s,q,t){const a=q.actorId,m=s.runic?.[a],p=t.runic,bad={reason:'runic-capability'};const l=s.runicLaws[p.law],k=p.kind,hostSite=s.runicSites?.[p.subject];const body=mobileArtifact(s,a),signature=hostSite&&s.runicPatterns[hostSite.pattern]?.personal;
 if(signature&&(signature!==a||!['inscribe','charge-core','repair-artifact','calibrate-artifact','link-core','transfer-charge','arm-personal-formation','inscribe-personal-threshold','develop-personal-lattice','raise-personal-lattice','evolve-personal-lattice','develop-lattice-reserve'].includes(k)))return bad;
 if(k==='develop-lattice-reserve'){
  const v=s.runicArtifacts?.[p.subject],f=v?.personalLattice,other=s.runicArtifacts?.[p.other];
  if(!personalLatticeAccess(s,a,l)||m.law!==p.law||signature!==a||v?.owner!==a||!f?.conduit||f.reserve===p.other||!f.witnessedApplications?.[p.other]?.length||other?.owner!==a||other.creator!==a||!other.proven||!other.integrity||v.charge<4||v.integrity<=1||s.actors[a].location!==hostSite.location||!thresholdLive(s,a))return bad;
  return {p,consume:[],latticeDebit:{charge:4,wear:1},action:{cost:6,seconds:p.seconds,dc:p.dc},modifier:0};
 }
 if(k==='evolve-personal-lattice'){const v=s.runicArtifacts?.[p.subject],f=v?.personalLattice;if(!personalLatticeAccess(s,a,l)||m.law!==p.law||signature!==a||v?.owner!==a||!v.calibration||!f?.demonstrated?.length||f.conduit||v.charge<6||v.integrity<=2||s.actors[a].location!==hostSite.location||!thresholdLive(s,a))return bad;return {p,consume:[],latticeDebit:{charge:6,wear:2},action:{cost:8,seconds:p.seconds,dc:p.dc},modifier:0};}
 if(['develop-personal-lattice','raise-personal-lattice'].includes(k)){
 const v=s.runicArtifacts?.[p.subject],sp=hostSite&&s.runicPatterns[hostSite.pattern],f=v?.personalLattice,develop=k==='develop-personal-lattice',other=s.runicArtifacts?.[p.other];
 if(!personalLatticeAccess(s,a,l)||m.law!==p.law||sp?.personal!==a||!v?.proven||v.owner!==a||!thresholdLive(s,a)||s.actors[a].location!==hostSite.location||v.integrity<=1||v.charge<(develop?2:4)||develop&&(!other?.proven||other.owner!==a||other.creator!==a||!other.integrity||f?.members.includes(p.other))||!develop&&(f?.until>s.time||s.time>Number.MAX_SAFE_INTEGER-p.seconds-120))return bad;
 return {p,consume:[],latticeDebit:{charge:develop?2:4,wear:1},action:{cost:develop?6:4,seconds:p.seconds,dc:p.dc},modifier:0};
 }if(k==='inscribe-personal-threshold'){const v=s.runicArtifacts?.[p.subject],sp=hostSite&&s.runicPatterns[hostSite.pattern],pos=s.actors[a].combatCoordinates,prior=v?.personalThreshold;if(s.embodiedAscension!==true||!l.refinementLaw||m?.law!==p.law||m.order<7||sp?.personal!==a||!v?.proven||!v.personalApplications?.includes('bind')||!thresholdLive(s,a)||pos?.location!==t.location||pos.x!==p.point.x||pos.y!==p.point.y||s.actors[a].location!==hostSite.location||prior&&(prior.appearance!==p.appearance||prior.until>s.time&&prior.remaining)||s.time>Number.MAX_SAFE_INTEGER-p.seconds-180)return bad;
 const use=prepareRunicUse(s,q,{location:t.location,context:{actorId:a,seconds:2,cost:0,requiresKnowledge:[]},runicUse:{site:p.subject,application:'bind'}});if(use.reason)return use;const charge=use.charge*p.amount,wear=use.wear*p.amount;if(p.direction&&!prior?.contacts)return bad;if(p.relay&&(!prior?.contacts||!thresholdRelayPlan(s,p.subject,p.relay)||v.charge<charge+p.relay.amount))return bad;if(use.cost||use.donor||use.latticeSupply||!charge||v.charge<charge||v.integrity<=wear)return {reason:'runic-capability'};return {p,consume:[],thresholdUse:{...use,charge,wear},personalThreshold:{appearance:p.appearance,point:{...p.point},until:s.time+p.seconds+180,remaining:p.amount,contacts:prior?.contacts??0,...(p.relay?{relay:structuredClone(p.relay)}:{}),...(p.direction?{direction:{...p.direction}}:{}),...(p.mode?{mode:p.mode}:{})},action:{cost:p.relay||p.direction?6:4,seconds:p.seconds,dc:p.dc},modifier:use.modifier};}
 if(k==='arm-personal-formation'){const v=s.runicArtifacts?.[p.subject],sp=hostSite&&s.runicPatterns[hostSite.pattern],region=s.world.facts[p.fact]?.entityId;if(s.embodiedAscension!==true||!l.refinementLaw||!m||m.law!==p.law||m.order<7||sp?.personal!==a||!v?.networked||!v.proven||!v.personalApplications?.includes(p.application)||v.personalFormation?.until>s.time||s.actors[a].location!==hostSite.location||!known(s,a,p.fact)||worldAnnihilated(s,region)||s.time>Number.MAX_SAFE_INTEGER-p.seconds-180)return bad;
 const use=prepareRunicUse(s,q,{location:hostSite.location,context:{actorId:a,seconds:2,cost:0,requiresKnowledge:[p.fact]},runicUse:{site:p.subject,application:p.application,network:true}});if(use.reason)return use;return {p,consume:[],formationUse:use,personalFormation:{region,minimumPressure:p.amount,application:p.application,until:s.time+p.seconds+180},action:{cost:4,seconds:p.seconds,dc:p.dc},modifier:use.modifier};}
 if(k==='charge-core'){const service=body?.id===p.subject?null:constructServicePermission(s,q,t),recipient=service?mobileArtifact(s,service.beneficiary):body;if(recipient?.id===p.subject){const sp=s.runicPatterns[recipient.site.pattern];return recipient.v.integrity&&sp.law===p.law&&s.actors[a].location===t.location&&p.amount<=coreCapacity(l,sp)-recipient.v.charge?{p,consume:[],mobileCharge:true,...(service?{patient:service.beneficiary}:{}),action:{cost:p.amount,seconds:p.seconds,dc:p.dc},modifier:0}:bad;}}if(hostSite?.host&&(!['inscribe','charge-core','repair-artifact','calibrate-artifact'].includes(k)||!(k==='repair-artifact'?hostPossessed(s,a,hostSite):hostSound(s,a,hostSite))))return bad;if(k==='calibrate-artifact')return prepareCalibration(s,q,t,l,m);if(machineryKinds.includes(k))return prepareMachinery(s,q,t,l);if(masterworkKinds.includes(k))return prepareMasterwork(s,q,t,l,metrics,eligible);if(grandKinds.includes(k))return prepareGrand(s,q,t,l,metrics);if(infrastructureKinds.includes(k))return prepareInfrastructure(s,q,t,l,metrics,coreCapacity);if(enterpriseKinds.includes(k))return prepareEnterprise(s,q,t,l,metrics,coreCapacity);if(industryKinds.includes(k))return prepareIndustry(s,q,t,l,metrics);if(identityKinds.includes(k))return prepareIdentity(s,q,t,l,m,metrics,coreCapacity);if(apexKinds.includes(k))return prepareApex(s,q,t,l,m);if(middleKinds.includes(k))return prepareMiddle(s,q,t,l,m);if(!m||m.law!==p.law)return bad;let cost=0,consume=[];if(k==='study-glyph'){const g=l.glyphs[p.subject];if(g.minimum>m.order||m.study[p.subject]===g.study)return bad;cost=l.studyCost*Math.ceil((p.effort??1)/4);}else if(k==='advance-order'){if(p.subject!==m.order+1||!evidence(s,a,l,m,p.subject))return bad;cost=l.orderCost;}else if(k==='draft-pattern'||k==='practice-pattern'){const sp=pattern(s,m,p.subject);if(!eligible(s,a,l,m,sp)||(k==='draft-pattern'?own(m.patterns,p.subject):!own(m.patterns,p.subject)||m.patterns[p.subject]>=patternPracticeRequired(l,sp)))return bad;cost=k==='draft-pattern'?l.designCost:metrics(l,sp).mu*Math.ceil((p.effort??1)/4);}else{const site=s.runicSites[p.subject],sp=pattern(s,m,site.pattern),v=s.runicArtifacts?.[p.subject];if(k==='inscribe'){if(v||site.portable&&m.order<6&&!personalPortableRunic(s,a,l,m,sp)||m.patterns[site.pattern]!==patternPracticeRequired(l,sp))return bad;consume=prepareInscriptionMaterials(s,a,site);if(!consume)return {reason:'materials-or-tools'};cost=innateRunicGift(s,a,l,'precision')?Math.max(1,Math.ceil(metrics(l,sp).mu/2)):metrics(l,sp).mu;}else{if(!v||v.owner!==a||!v.integrity||p.amount>coreCapacity(l,sp)-v.charge||!atSite(s,a,site,v,t.location))return bad;cost=p.amount;}}return {p,consume,action:{cost,seconds:p.seconds,dc:p.dc},modifier:0};}
// An Order recognises actual demonstrated inscriptions, not attendance at
// a particular venue. The native evidence check still owns qualification.
export function contextualRunicOrder(s,a){
 const actor=s.actors[a],m=s.runic?.[a],l=s.runicLaws?.[m?.law];
 if(s.embodiedAscension!==true||!actor?.living?.health.hp||!l||m.order>=l.maxOrder)return null;
 const subject=m.order+1;
 if(Object.values(s.targets).some(t=>t.location===actor.location&&t.runic?.law===m.law&&t.runic.kind==='advance-order'&&t.runic.subject===subject))return null;
 const target={location:actor.location,progress:0,runic:{law:m.law,kind:'advance-order',subject,seconds:30,dc:8}};
 validTarget(s,target);const p=prepareRunic(s,{actorId:a},target);
 return !p.reason&&actor.mana>=p.action.cost?target:null;
}
export function applyRunic(s,q,plan,success){const a=q.actorId,m=s.runic?.[a],p=plan.p,k=p.kind;if(plan.mobileCharge){if(success)s.runicArtifacts[p.subject].charge+=p.amount;return {kind:k,success,order:m?.order??0,consumed:[],site:p.subject,...(plan.patient?{patient:plan.patient}:{}),chargeDelta:success?p.amount:0};}if(plan.latticeDebit){const v=s.runicArtifacts[p.subject],debit=plan.latticeDebit;v.charge-=debit.charge;v.integrity-=debit.wear;if(success){const f=v.personalLattice??={members:[]};if(k==='develop-personal-lattice')f.members.push(p.other);else if(k==='evolve-personal-lattice')f.conduit=true;else if(k==='develop-lattice-reserve')f.reserve=p.other;else f.until=s.time+120;}return {kind:k,success,order:m.order,site:p.subject,chargeDelta:-debit.charge,integrityDelta:-debit.wear,...(success?{personalLattice:structuredClone(v.personalLattice)}:{})};}if(k==='inscribe-personal-threshold'){const paid=applyRunicUse(s,plan.thresholdUse,success);if(success)s.runicArtifacts[p.subject].personalThreshold=structuredClone(plan.personalThreshold);return {kind:k,success,order:m.order,site:p.subject,thresholdWork:paid,...(success?{personalThreshold:structuredClone(plan.personalThreshold)}:{})};}if(k==='arm-personal-formation'){const paid=applyRunicUse(s,plan.formationUse,success);if(success)s.runicArtifacts[p.subject].personalFormation={...plan.personalFormation};return {kind:k,success,order:m.order,site:p.subject,formationWork:paid,...(success?{personalFormation:{...plan.personalFormation}}:{})};}if(k==='calibrate-artifact')return applyCalibration(s,q,plan,success);if(machineryKinds.includes(k))return applyMachinery(s,q,plan,success);if(masterworkKinds.includes(k))return applyMasterwork(s,q,plan,success);if(grandKinds.includes(k))return applyGrand(s,q,plan,success);if(infrastructureKinds.includes(k))return applyInfrastructure(s,q,plan,success);if(enterpriseKinds.includes(k))return applyEnterprise(s,q,plan,success);if(industryKinds.includes(k))return applyIndustry(s,q,plan,success);if(identityKinds.includes(k))return applyIdentity(s,q,plan,success);if(apexKinds.includes(k))return applyApex(s,q,plan,success);if(middleKinds.includes(k))return applyMiddle(s,q,plan,success);const l=lawFor(s,m),backlash=!success&&plan.intensiveCultivation?protectedCultivationLoss(Math.min(s.actors[a].mana,Math.max(1,plan.action.cost)),plan.cultivationProtection):0;s.actors[a].mana-=backlash;for(const x of plan.consume){const stock=s.goods.stocks[a];if(--stock[x]===0)delete stock[x];}if(success){if(k==='study-glyph')m.study[p.subject]=Math.min(l.glyphs[p.subject].study,(m.study[p.subject]??0)+plan.gain);else if(k==='draft-pattern')m.patterns[p.subject]=0;else if(k==='practice-pattern')m.patterns[p.subject]=Math.min(patternPracticeRequired(l,s.runicPatterns[p.subject]),m.patterns[p.subject]+plan.gain);else if(k==='advance-order')m.order=p.subject;else if(k==='inscribe'){const sp=s.runicPatterns[s.runicSites[p.subject].pattern];(s.runicArtifacts??={})[p.subject]={owner:a,integrity:l.materials[sp.material].durability,charge:0,proven:false,...(l.maxOrder>=10?{creator:a}:{}),...(s.runicSites[p.subject].components?{components:inscriptionMaterials(s,s.runicSites[p.subject])}:{})};}else {const v=s.runicArtifacts[p.subject],sp=s.runicPatterns[s.runicSites[p.subject].pattern];v.charge+=p.amount;if(l.maxOrder>=10&&v.charge>l.cores[sp.core].capacity&&v.creator===a&&m.order>=9)v.expanded=true;}}return {kind:k,success,order:m.order,consumed:plan.consume,...(backlash?{backlash:{mana:backlash}}:{})};}
export function prepareRunicUse(s,q,t){
 if(!t.runicUse)return null;
 const u=t.runicUse,site=s.runicSites[u.site],p=s.runicPatterns[site.pattern];
 if(p.personal&&(p.personal!==q.actorId||Object.keys(u).some(k=>!['site','application','network'].includes(k))||u.network&&(!s.runicArtifacts[u.site]?.proven||site.portable||site.host||site.location!==t.location)))return {reason:'runic-capability'};
 const result=prepareRunicUseBase(s,q,t);if(!result.reason){if(p.personal)result.personalApplication=u.application;const presence=runicManifestationPresence(s,q.actorId,u.site,t.context.seconds,result.latticeSupply?.charge??0,u.application);if(presence&&!result.apex){result.presence=presence;result.modifier+=presence.control;if(presence.member&&presence.foundation!==u.site)result.latticeApplication=u.application;}}return result;
}
function prepareRunicUseBase(s,q,t){if(!t.runicUse)return null;const r=t.runicUse,site=s.runicSites[r.site],v=s.runicArtifacts?.[r.site],m=s.runic?.[q.actorId],p=s.runicPatterns[site.pattern],l=s.runicLaws[p.law],d=metrics(l,p);const self=portableSpiritUse(s,q.actorId,t);if(mobileArtifact(s,q.actorId)?.id===r.site&&!self)return {reason:'runic-capability'};if(!self&&!hostUse(s,q.actorId,t,site))return {reason:'runic-capability'};if(l.maxOrder===16&&[r.array,r.construct,r.relay,r.authority].some(Boolean))return prepareApexUse(s,q,t,site,v,m,p,l,r.construct?calibratedMetrics(l,v,d):d);if(!r.network)Object.assign(d,calibratedMetrics(l,v,d));if(l.maxOrder>=10){if(r.network){if(innateRunicGift(s,q.actorId,l,'network'))d.mu=Math.max(1,Math.ceil(d.mu/2));else if(hasGift(s,q.actorId,l,'network'))d.mu=Math.max(1,d.mu-2);}const result=prepareMiddleUse(s,q,t,site,v,m,p,l,d,self);if(!result.reason){result.modifier+=identityModifier(s,q.actorId,l,'activate');result.cost=lesserDirectCost(s,q.actorId,l,p,result.cost);}return result;}if(!v||v.owner!==q.actorId||!m||m.law!==p.law||v.integrity<d.wear||p.core&&v.charge<d.mu)return {reason:'runic-capability'};return {site:r.site,cost:p.core?0:d.mu,charge:p.core?d.mu:0,wear:d.wear,modifier:d.bonus};}
export function applyRunicUse(s,p,success){if(p.apex)return applyApexUse(s,p,success);const v=s.runicArtifacts[p.site];v.charge-=p.charge;v.integrity-=p.wear;if(p.latticeSupply){const root=s.runicArtifacts[p.latticeSupply.site];root.charge-=p.latticeSupply.charge;root.integrity--;}if(p.donor){s.runicArtifacts[p.donor].charge-=p.donorCharge;s.runicArtifacts[p.donor].integrity--;}if(success&&(!p.actor||p.actor===v.creator)){v.proven=true;if(p.personalApplication){const applications=v.personalApplications??=[];if(!applications.includes(p.personalApplication))applications.push(p.personalApplication);}if(p.donor)v.networked=true;if(p.extended)v.extended=true;if(p.presence?.member&&p.presence.foundation!==p.site){const f=s.runicArtifacts[p.presence.foundation].personalLattice;if(!(f.demonstrated??=[]).includes(p.site))f.demonstrated.push(p.site);if(p.latticeApplication){const applications=(f.witnessedApplications??={})[p.site]??=[];if(!applications.includes(p.latticeApplication))applications.push(p.latticeApplication);}}}return {site:p.site,chargeDelta:p.charge?-p.charge:0,integrityDelta:-p.wear,proven:v.proven,...(p.personalApplication?{personalManifestation:personalRunicRecord(s,s.runicSites[p.site].pattern)}:{}),...(p.presence?{manifestationPresence:p.presence}:{}),...(p.latticeSupply?{latticeSupply:{site:p.latticeSupply.site,chargeDelta:-p.latticeSupply.charge,integrityDelta:-1}}:{}),...(p.donor?{donor:p.donor,donorChargeDelta:-p.donorCharge,donorIntegrityDelta:-1}:{})};}
function personalRunicRecord(s,id){const p=s.runicPatterns[id],l=s.runicLaws[p.law],m=s.runic[p.personal],required=metrics(l,p).applications,artifact=Object.entries(s.runicArtifacts??{}).find(([k,v])=>s.runicSites[k].pattern===id&&v.owner===p.personal)?.[1],demonstrated=artifact?.personalApplications??[],complete=required.every(x=>demonstrated.includes(x));return {id,name:p.name,stage:!demonstrated.length?'Foundation':!complete?'Emerging':artifact?.calibration?'Mature':p.evolves?'Evolved':'Developed',...(p.evolves?{evolvesFrom:p.evolves}:{}),applications:required,demonstrated:[...demonstrated],practice:m.patterns[id]??0,requiredPractice:patternPracticeRequired(l,p),...(artifact?{integrity:artifact.integrity,charge:artifact.charge,...(artifact.donor?{linkedCore:artifact.donor,networkDemonstrated:!!artifact.networked}:{})}:{}),...(artifact?.calibration?{calibration:artifact.calibration.level}:{}),...(artifact?.personalLattice?{lattice:{...structuredClone(artifact.personalLattice),active:!!activePersonalLattice(s,p.personal,Object.entries(s.runicArtifacts).find(([k,v])=>v===artifact)?.[0],artifact),applications:artifact.personalLattice.members.map(site=>({site,name:s.runicPatterns[s.runicSites[site].pattern].name,applications:metrics(l,s.runicPatterns[s.runicSites[site].pattern]).applications,demonstrated:[...(artifact.personalLattice.witnessedApplications?.[site]??[])]}))}}:{}),...(artifact?.personalThreshold?{threshold:{...structuredClone(artifact.personalThreshold),active:artifact.integrity>0&&artifact.personalThreshold.remaining>0&&artifact.personalThreshold.until>s.time}}:{}),...(artifact?.personalFormation?{formation:{...artifact.personalFormation,active:artifact.personalFormation.until>s.time}}:{})};}
export function runicView(s,a){const m=s.runic?.[a];if(!m)return {...portableView(s,a),...industryView(s,a),...enterpriseView(s,a),...infrastructureView(s,a),...machineryView(s,a),...grandView(s,a,metrics)};const l=lawFor(s,m);return {...portableView(s,a),...industryView(s,a),...enterpriseView(s,a),...infrastructureView(s,a),...machineryView(s,a),...grandView(s,a,metrics),runic:{...identityView(s,a,l,m),...masterworkView(s,a,l),...(runicManifestationPresence(s,a)?{activeManifestationPresence:runicManifestationPresence(s,a)}:{}),personalManifestations:Object.entries(s.runicPatterns??{}).filter(([,p])=>p.personal===a).map(([id])=>personalRunicRecord(s,id)),order:{number:m.order,name:orderNames[m.order-1]??null,next:m.order<l.maxOrder?orderNames[m.order]??null:null},study:{...m.study},studyRequirements:Object.fromEntries(Object.keys(m.study).map(k=>[k,l.glyphs[k].study])),patterns:Object.fromEntries(Object.entries(m.patterns).map(([k,v])=>[k,{practice:v,requiredPractice:patternPracticeRequired(l,s.runicPatterns[k]),...metrics(l,s.runicPatterns[k]),...(l.maxOrder>=10?extension(l,s.runicPatterns[k]):{})}])),artifacts:Object.fromEntries(Object.entries(s.runicArtifacts??{}).filter(([k,v])=>v.owner===a&&hostPossessed(s,a,s.runicSites[k])&&s.runicPatterns[s.runicSites[k].pattern].law===m.law).map(([k,v])=>[k,{...v,...(v.components?{components:{...v.components}}:{}),...(s.runicSites[k].host?{host:{...s.runicSites[k].host}}:{}),pattern:s.runicSites[k].pattern,location:s.runicSites[k].portable?s.actors[v.owner].location:s.runicSites[k].location,...(l.maxOrder>=10?{grade:artifactGrade(l,s.runicPatterns[s.runicSites[k].pattern]),capacity:coreCapacity(l,s.runicPatterns[s.runicSites[k].pattern])}:{})}]))}};}

// Intermediate laws are opt-in. The creator's proofs survive ownership changes.
const middleKinds=['repair-artifact','offer-artifact','accept-artifact','link-core','transfer-charge'];
const extension=(l,p)=>{const mod=f=>p.glyphs.map(k=>l.glyphs[k]).find(g=>g.kind==='modifier'&&g.family===f)?.load??0;return l.maxOrder>=10?{range:mod('range')*10,duration:mod('duration')*10,capacity:mod('capacity')*10}:{range:0,duration:0,capacity:0};};
const coreCapacity=(l,p)=>p.core?l.cores[p.core].capacity+extension(l,p).capacity:0;
// A carried core can receive the owner's mana without a fixed workshop.
// Repair, construction, host access and transfers retain their own rules.
// Owner-local workshop work can be declared without a bespoke target, including
// a proven fixed inscription at its actual location. Respect authored opportunities;
// never synthesize a pact or special workshop.
export function portableMaintenanceCandidates(s,a){
 const actor=s.actors[a],m=s.runic?.[a],l=s.runicLaws?.[m?.law];if(!actor?.living?.health.hp||!l?.refinementLaw)return [];
 const out=[];
 for(const [subject,v] of Object.entries(s.runicArtifacts??{})){
  const site=s.runicSites[subject],p=s.runicPatterns[site.pattern];
  if(!site.portable&&site.location!==actor.location||v.owner!==a||v.creator!==a||!v.proven||p.law!==m.law||p.manual&&!actor.knowledge.includes(p.manual)||!hostPossessed(s,a,site))continue;
  for(const kind of site.portable?['repair-artifact','calibrate-artifact','charge-core']:['repair-artifact']){
   if(kind==='charge-core'&&(!site.host||!p.core))continue;
   if(Object.entries(s.targets).some(([id,t])=>t.runic?.law===m.law&&t.runic.kind===kind&&t.runic.subject===subject&&(t.location===actor.location||!id.startsWith('native-training-')&&kind!=='charge-core')))continue;
   const extra={};if(kind==='charge-core'){extra.amount=Math.min(10000,coreCapacity(l,p)-v.charge,l.cores[p.core].throughput,actor.mana);if(extra.amount<1)continue;}
   else if(site.components?.substrate){const b=site.components.substrate;if(s.goods?.stocks[a]?.[b.item]>=b.quantity)extra[kind==='repair-artifact'?'repairMaterial':'calibrationMaterial']=structuredClone(b);}
   const t={location:actor.location,progress:0,runic:{law:m.law,kind,subject,seconds:10,dc:8,...extra}};
   const plan=prepareRunic(s,{actorId:a},t);if(!plan.reason&&actor.mana>=plan.action.cost)out.push(t);
  }
 }
 return out;
}
export function portableChargeCandidates(s,a){
 const actor=s.actors[a],m=s.runic?.[a],l=s.runicLaws?.[m?.law];
 if(s.embodiedAscension!==true||!actor?.living?.health.hp||!l)return [];
 return Object.entries(s.runicArtifacts??{}).flatMap(([subject,v])=>{
  const site=s.runicSites[subject],p=s.runicPatterns[site.pattern];
  if(v.owner!==a||!v.proven||!v.integrity||!site.portable&&(!l.refinementLaw||site.location!==actor.location)||site.host||p.law!==m.law||!p.core||p.manual&&!actor.knowledge.includes(p.manual))return [];
  const amount=Math.min(10000,coreCapacity(l,p)-v.charge,l.cores[p.core].throughput,actor.mana);
  if(amount<1)return [];
  return [{location:actor.location,progress:0,runic:{law:m.law,kind:'charge-core',subject,amount,seconds:10,dc:8}}];
 });
}
const artifactGrade=(l,p)=>{const d=metrics(l,p);return d.minimum>=15?'sovereign':d.minimum>=9?'masterwork':d.minimum>=6?'advanced':d.minimum>=3?'refined':'foundation';};
const atSite=(s,a,site,v,location)=>s.actors[a].location===location&&(site.portable?v.owner===a:site.location===location);
function middleEvidence(s,l,p,v,n){switch(n){case 6:return !!v.repaired;case 7:return !!v.transferred&&!!p.core;case 8:return !!v.networked;case 9:return !!v.extended;case 10:return !!v.expanded&&!!v.networked&&metrics(l,p).roots===3;default:return false;}}
function validMiddleArtifact(s,l,site,v,m,p){const fields=['creator','offer','donor','repaired','transferred','networked','extended','expanded'];if(l.maxOrder===5)return !fields.some(k=>own(v,k));if(v.creator===undefined||!s.actors[v.creator]?.living||!site.portable&&v.creator!==v.owner||site.portable&&m.order<6&&!personalPortableRunic(s,v.creator,l,m,p))return false;
 if(own(v,'offer')&&(!site.portable||!s.actors[v.offer]?.living||v.offer===v.owner||m.order<6))return false;
 if(own(v,'donor')){const ds=s.runicSites[v.donor],dv=s.runicArtifacts[v.donor],dp=ds&&s.runicPatterns[ds.pattern];if(!ds||!dv||!dp?.core||!p.core||site.portable||ds.portable||ds===site||ds.location!==site.location||dp.law!==p.law||dv.owner!==v.owner||m.order<7)return false;}
 for(const [k,min] of [['repaired',5],['transferred',6],['networked',7],['extended',8],['expanded',9]])if(own(v,k)&&(v[k]!==true||m.order<min||k!=='expanded'&&!v.proven||k==='transferred'&&!site.portable||k==='networked'&&!v.donor||k==='extended'&&(!extension(l,p).range&&!extension(l,p).duration)||k==='expanded'&&!extension(l,p).capacity))return false;return true;}
function validateMiddleTarget(s,l,p,t){const site=s.runicSites?.[p.subject],sp=site&&s.runicPatterns[site.pattern],other=s.runicSites?.[p.other],op=other&&s.runicPatterns[other.pattern];if(l.maxOrder<10||!sp||sp.law!==p.law||(!site.portable&&site.location!==t.location))throw Error('invalid intermediate runic target');const k=p.kind,link=k==='link-core'||k==='transfer-charge';if(p.repairMaterial!==undefined&&(k!=='repair-artifact'||!validRepairMaterial(s,l,sp,p.repairMaterial)))throw Error('invalid runic repair material');if(link?(!sp.core||!op?.core||op.law!==p.law||site.portable||other.portable||site===other||site.location!==other.location):k==='offer-artifact'?(!site.portable||!s.actors[p.other]?.living):own(p,'other')||k==='accept-artifact'&&!site.portable)throw Error('invalid intermediate runic target');if(k==='transfer-charge'?!int(p.amount,1,10000):own(p,'amount'))throw Error('invalid intermediate runic amount');}
function prepareMiddle(s,q,t,l,m){const a=q.actorId,p=t.runic,k=p.kind,site=s.runicSites[p.subject],sp=s.runicPatterns[site.pattern],v=s.runicArtifacts?.[p.subject],bad={reason:'runic-capability'};if(!v||!s.actors[a]?.living)return bad;const cost=0,plan={p,consume:[],action:{cost,seconds:p.seconds,dc:p.dc},modifier:0};
 if(k==='accept-artifact')return site.portable&&!own(v,'salePrice')&&v.offer===a&&v.owner!==a&&s.actors[v.owner].location===t.location&&s.actors[v.owner].living.health.hp>0?plan:bad;
 const service=k==='repair-artifact'&&constructServicePermission(s,q,t);
 if(!service&&(v.owner!==a||!atSite(s,a,site,v,t.location)))return bad;
 if(k==='offer-artifact')return site.portable&&!own(v,'salePrice')&&p.other!==a&&v.offer!==p.other&&s.actors[p.other].location===t.location&&s.actors[p.other].living.health.hp>0&&v.proven?plan:bad;
 if(!m||m.law!==p.law)return bad;
 if(k==='repair-artifact'){if(m.order<5||v.integrity>=l.materials[sp.material].durability||m.patterns[site.pattern]!==patternPracticeRequired(l,sp))return bad;const consume=prepareRunicRepairMaterial(s,a,sp,p.repairMaterial);if(!consume)return {reason:'materials-or-tools'};plan.consume=consume;plan.action.cost=lesserRepair(s,a,l).cost;if(service)plan.patient=service.beneficiary;return plan;}
 const donor=s.runicArtifacts?.[p.other],dp=s.runicPatterns[s.runicSites[p.other].pattern];if(m.order<7||!v.proven||!donor?.proven||donor.owner!==a||!v.integrity||!donor.integrity)return bad;
 if(k==='link-core')return !v.donor&&v.creator===a?{...plan,action:{...plan.action,cost:3}}:bad;
 return v.donor===p.other&&p.amount<=donor.charge&&p.amount<=l.cores[dp.core].throughput&&p.amount<=l.cores[sp.core].throughput&&p.amount<=coreCapacity(l,sp)-v.charge?plan:bad;}
function applyMiddle(s,q,plan,success){const a=q.actorId,p=plan.p,v=s.runicArtifacts[p.subject],m=s.runic?.[a],l=s.runicLaws[p.law],sp=s.runicPatterns[s.runicSites[p.subject].pattern];for(const k of plan.consume){if(--s.goods.stocks[a][k]===0)delete s.goods.stocks[a][k];}let chargeDelta=0;if(success)switch(p.kind){case 'repair-artifact':v.integrity=Math.min(l.materials[sp.material].durability,v.integrity+lesserRepair(s,a,l).restore);if(v.creator===a&&v.proven)v.repaired=true;break;case 'offer-artifact':v.offer=p.other;break;case 'accept-artifact':v.owner=a;delete v.offer;v.transferred=true;break;case 'link-core':v.donor=p.other;break;case 'transfer-charge':s.runicArtifacts[p.other].charge-=p.amount;v.charge+=p.amount;chargeDelta=p.amount;if(v.creator===a&&v.charge>l.cores[sp.core].capacity&&m.order>=9)v.expanded=true;break;}return {kind:p.kind,success,order:m?.order??0,consumed:plan.consume,...(plan.patient?{site:p.subject,patient:plan.patient}:{}),...(chargeDelta?{chargeDelta,donorChargeDelta:-chargeDelta}:{})};}
function prepareMiddleUse(s,q,t,site,v,m,p,l,d,self=false){const a=q.actorId,r=t.runicUse,bad={reason:'runic-capability'},ext=extension(l,p),remote=!site.portable&&site.location!==t.location;const seconds=t.context.seconds;if(!v||v.owner!==a&&!self||(!site.portable&&(!m||m.law!==p.law))||v.integrity<d.wear||seconds>2+ext.duration)return bad;
 if(remote&&(!ext.range||!Object.values(s.targets).some(x=>x.location===t.location&&x.travel?.to===site.location&&x.travel.seconds<=ext.range&&(!x.travel.knowledge||s.actors[a].knowledge.includes(x.travel.knowledge)))))return bad;
 const scale=Math.ceil(seconds/2),mu=d.mu*scale,wear=d.wear*scale;if(v.integrity<wear||p.core&&d.mu>l.cores[p.core].throughput)return bad;let donor=null,donorCharge=0,charge=p.core?mu:0;
 if(r.network){donor=v.donor;const dv=s.runicArtifacts?.[donor],dp=dv&&s.runicPatterns[s.runicSites[donor].pattern];if(!p.core||!dv||!dp?.core||dv.owner!==a||!dv.integrity||!m||m.order<7)return bad;donorCharge=Math.min(mu, dv.charge,l.cores[dp.core].throughput*scale);if(!donorCharge)return bad;charge-=donorCharge;}
 let latticeSupply;if(v.charge<charge&&!r.network&&p.core&&!remote&&!site.portable&&!site.host){const deficit=charge-v.charge,presence=runicManifestationPresence(s,a,r.site,seconds,deficit,r.application);if(presence){charge-=deficit;latticeSupply={site:presence.supplySite??presence.foundation,charge:deficit};}}
 if(v.charge<charge)return bad;return {site:r.site,actor:a,cost:p.core?0:mu,charge,wear,modifier:d.bonus,...(latticeSupply?{latticeSupply}:{}),...(donor?{donor,donorCharge}:{}),extended:m?.order>=8&&(remote||seconds>2)};}
function portableView(s,a){const artifacts=Object.entries(s.runicArtifacts??{}).filter(([k,v])=>s.runicSites[k].portable&&hostPossessed(s,a,s.runicSites[k])&&(v.owner===a||v.offer===a)).map(([k,v])=>[k,{...v,...(v.components?{components:{...v.components}}:{}),...(s.runicSites[k].host?{host:{...s.runicSites[k].host}}:{}),pattern:s.runicSites[k].pattern,location:s.actors[v.owner].location,grade:artifactGrade(s.runicLaws[s.runicPatterns[s.runicSites[k].pattern].law],s.runicPatterns[s.runicSites[k].pattern]),capacity:coreCapacity(s.runicLaws[s.runicPatterns[s.runicSites[k].pattern].law],s.runicPatterns[s.runicSites[k].pattern])}]);return artifacts.length?{portableRunes:Object.fromEntries(artifacts)}:{};}

// Advanced RA-01: bounded routing, coordinated applications, delegated constructs and scoped authority.
const fixed=(s,k)=>{const site=s.runicSites?.[k],v=s.runicArtifacts?.[k],p=site&&s.runicPatterns[site.pattern];return site&&!site.portable&&v&&p?.core?{site,v,p}:null;};
const known=(s,a,f)=>own(s.world?.facts,f)&&s.actors[a].knowledge.includes(f);
const authorityDuration=(s,a,l)=>innateRunicGift(s,a,l,'authority')?360:hasGift(s,a,l,'authority')?180:120;
const authorityMinimum=(s,a,l)=>innateRunicGift(s,a,l,'authority')?10:14;
const realm=(s,k)=>s.world?.entities[k]?.kind==='realm';
function chain(s,start,end){const path=[],seen=new Set();for(let k=start;k&&!seen.has(k)&&path.length<16;k=s.runicArtifacts[k]?.donor){seen.add(k);path.push(k);if(k===end)return path;}return null;}
function apexEvidence(v,n,d){const x=v.apex;return !!x&&(n===11?!!x.route:n===12?!!x.array:n===13?!!x.construct:n===14?!!x.realmUsed:n===15?!!x.authorityUsed:!!x.unified&&d.roots===4);}
function validApexArtifact(s,l,k,v,m,p){const x=v.apex;if(x===undefined)return true;if(l.maxOrder!==16||!fixed(s,k)||!v.proven||!only(x,['route','array','operator','construct','realm','realmUsed','authority','authorityUsed','unified']))return false;
 for(const [key,min] of [['route',10],['array',11],['construct',12],['realmUsed',13],['authorityUsed',14],['unified',15]])if(own(x,key)&&(x[key]!==true||m.order<min))return false;
 if(x.route&&!v.donor||x.array&&!v.donor||x.construct&&!x.operator||x.realmUsed&&!x.realm||x.authorityUsed&&!x.authority||x.unified&&(!x.authorityUsed||!x.array||metrics(l,p).roots!==4))return false;
 if(own(x,'operator')&&(m.order<12||x.operator===v.owner||!s.actors[x.operator]?.living||s.actors[x.operator].controller!=='world'))return false;
 if(own(x,'realm')){const y=x.realm,z=fixed(s,y?.site);if(m.order<13||!only(y,['site','fact'])||!z||z.v.owner!==v.owner||z.p.law!==p.law||!realm(s,z.site.location)||!realm(s,s.runicSites[k].location)||z.site.location===s.runicSites[k].location||!known(s,v.owner,y.fact)||s.world.facts[y.fact].entityId!==z.site.location)return false;}
 if(own(x,'authority')&&(m.order<authorityMinimum(s,v.creator,l)||!only(x.authority,['application','until'])||!metrics(l,p).applications.includes(x.authority.application)||!int(x.authority.until,1,Number.MAX_SAFE_INTEGER)||x.authority.until-s.time>authorityDuration(s,v.creator,l)))return false;return true;}
function validateApexTarget(s,l,p,t){const site=s.runicSites?.[p.subject],sp=site&&s.runicPatterns[site.pattern],other=s.runicSites?.[p.other],op=other&&s.runicPatterns[other.pattern];if(l.maxOrder!==16||!sp?.core||site.portable||site.location!==t.location||sp.law!==p.law)throw Error('invalid advanced runic target');let ok=false;switch(p.kind){case 'route-charge':ok=!!op?.core&&!other.portable&&other.location===site.location&&other!==site&&op.law===p.law&&int(p.amount,1,10000)&&!own(p,'fact')&&!own(p,'application');break;case 'commission-construct':ok=s.actors[p.other]?.controller==='world'&&!['amount','fact','application'].some(k=>own(p,k));break;case 'link-realm':ok=!!op?.core&&!other.portable&&op.law===p.law&&realm(s,site.location)&&realm(s,other.location)&&site.location!==other.location&&s.world.facts[p.fact]?.entityId===other.location&&!own(p,'amount')&&!own(p,'application');break;case 'raise-authority':ok=metrics(l,sp).applications.includes(p.application)&&!['other','amount','fact'].some(k=>own(p,k));}if(!ok)throw Error('invalid advanced runic target');}
function prepareApex(s,q,t,l,m){const a=q.actorId,p=t.runic,z=fixed(s,p.subject),bad={reason:'runic-capability'};if(!m||m.law!==p.law||!z||z.v.owner!==a||z.v.creator!==a||!z.v.proven||!z.v.integrity)return bad;const v=z.v,x=v.apex??{},plan={p,consume:[],action:{cost:0,seconds:p.seconds,dc:p.dc},modifier:0};
 if(p.kind==='route-charge'){const path=chain(s,p.subject,p.other);if(m.order<10||!path||path.length<3||p.amount>coreCapacity(l,z.p)-v.charge||!path.every(k=>{const n=fixed(s,k);return n&&n.v.owner===a&&n.v.proven&&n.v.integrity&&n.site.location===z.site.location&&n.p.law===p.law&&l.cores[n.p.core].throughput>=p.amount;})||s.runicArtifacts[p.other].charge<p.amount)return bad;return {...plan,path};}
 if(p.kind==='commission-construct'){if(m.order<12||x.operator||p.other===a||s.actors[p.other].location!==t.location||s.actors[p.other].living?.health.hp<=0)return bad;plan.action.cost=hasGift(s,a,l,'construct')?3:6;return plan;}
 if(p.kind==='link-realm'){const o=fixed(s,p.other);if(m.order<13||x.realm||!o||o.v.owner!==a||!o.v.proven||!o.v.integrity||!known(s,a,p.fact))return bad;plan.action.cost=10;return plan;}
 if(m.order<authorityMinimum(s,a,l)||!innateRunicGift(s,a,l,'authority')&&!x.realmUsed&&!Object.values(s.runicArtifacts).some(o=>o.creator===a&&o.apex?.realmUsed)||x.authority?.until>s.time||s.time>Number.MAX_SAFE_INTEGER-p.seconds-authorityDuration(s,a,l))return bad;plan.action.cost=12;return plan;}
function applyApex(s,q,plan,success){const p=plan.p,v=s.runicArtifacts[p.subject],m=s.runic[q.actorId];if(plan.path)for(const k of plan.path)s.runicArtifacts[k].integrity--;if(success){const x=v.apex??={};switch(p.kind){case 'route-charge':s.runicArtifacts[p.other].charge-=p.amount;v.charge+=p.amount;x.route=true;break;case 'commission-construct':x.operator=p.other;break;case 'link-realm':x.realm={site:p.other,fact:p.fact};break;case 'raise-authority':x.authority={application:p.application,until:s.time+authorityDuration(s,q.actorId,s.runicLaws[p.law])};break;}}return {kind:p.kind,success,order:m.order,consumed:[],...(plan.path?{path:plan.path,chargeDelta:success?p.amount:0}: {})};}
function validApexUse(s,t,p){const r=t.runicUse,advanced=['array','construct','relay','authority'].filter(k=>own(r,k));if(!advanced.length)return true;const l=s.runicLaws[p.law],site=s.runicSites[r.site];return l.maxOrder===16&&only(t,['location','progress','context','runicUse','combat'])&&(!t.combat||!r.relay)&&!!p.core&&!site.portable&&!r.network&&advanced.every(k=>k==='relay'?id(r[k])&&own(s.runicSites,r[k]):r[k]===true)&&(!r.construct||advanced.length===1)&&(!r.relay||advanced.length===1&&t.context?.requiresKnowledge.length>0&&t.context?.successFacts.length>0);}
function prepareApexUse(s,q,t,site,v,m,p,l,d){const a=q.actorId,r=t.runicUse,bad={reason:'runic-capability'},seconds=t.context.seconds,x=v?.apex??{},scale=Math.ceil(seconds/2),owner=v?.owner,master=s.runic?.[owner];if(!v?.proven||!master||master.law!==p.law||seconds>2+extension(l,p).duration||(!r.construct&&owner!==a)||(!r.relay&&site.location!==t.location))return bad;const costs=[],add=(k,charge,wear)=>{const z=fixed(s,k);if(!z||z.v.owner!==owner||!z.v.proven||z.v.integrity<wear||z.v.charge<charge||z.p.law!==p.law||charge>l.cores[z.p.core].throughput*scale||costs.some(c=>c.site===k))return false;costs.push({site:k,charge,wear});return true;};
 if(!add(r.site,d.mu*scale,d.wear*scale))return bad;let modifier=d.bonus+identityModifier(s,a,l,r.authority?'authority':'activate'),proofs=[];
 if(r.array){const o=fixed(s,v.donor);if(master.order<11||!o||o.site.location!==site.location||!metrics(l,o.p).applications.includes(r.application)||seconds>2+extension(l,o.p).duration)return bad;const e=metrics(l,o.p);if(!add(v.donor,e.mu*scale,e.wear*scale))return bad;modifier+=Math.min(4,e.bonus+1);proofs.push('array');}
 if(r.construct){const awakened=s.spirits?.[a]?.artifact?.site===r.site&&x.construct;
 if(master.order<12||(!awakened&&x.operator!==a)||s.actors[a].controller!=='world'||t.context.actorId!==a)return bad;if(hasGift(s,owner,l,'construct'))modifier+=4;proofs.push('construct');}
 if(r.relay){const anchor=fixed(s,r.relay),link=anchor?.v.apex?.realm;if(master.order<13||!anchor||anchor.site.location!==t.location||link?.site!==r.site||!known(s,a,link.fact)||!t.context.requiresKnowledge.includes(link.fact)||!t.context.successFacts.every(f=>s.world.facts[f]?.entityId===site.location)||!add(r.relay,4*scale,1))return bad;proofs.push('realmUsed');}
 if(r.authority){const natural=innateRunicGift(s,owner,l,'authority'),extra=natural?2:4;if(master.order<authorityMinimum(s,owner,l)||x.authority?.application!==r.application||x.authority.until<s.time+seconds||x.authority.until<=s.time||costs[0].charge+extra>v.charge||costs[0].charge+extra>l.cores[p.core].throughput*scale)return bad;costs[0].charge+=extra;modifier+=natural?8:hasGift(s,a,l,'authority')?8:6;if(master.order>=14)proofs.push('authorityUsed');if(r.array&&master.order>=15&&d.roots===4)proofs.push('unified');}
 return {apex:true,site:r.site,actor:a,proofSite:r.relay??r.site,cost:0,costs,proofs,modifier};}
function applyApexUse(s,p,success){for(const c of p.costs){const v=s.runicArtifacts[c.site];v.charge-=c.charge;v.integrity-=c.wear;}if(success){const v=s.runicArtifacts[p.proofSite],x=v.apex??={};for(const proof of p.proofs)x[proof]=true;}return {site:p.site,apex:true,charges:p.costs.map(c=>({site:c.site,chargeDelta:-c.charge,integrityDelta:-c.wear})),proofs:success?p.proofs:[]};}

export function protectRunicTerrain(s,a,region,amount,structural=false){
 const ordinary=protectFormationTerrain(s,a,region,amount,metrics,structural);let remaining=ordinary.amount;const defences=ordinary.defences;
 if(s.embodiedAscension!==true)return ordinary;
 for(const [site,v] of Object.entries(s.runicArtifacts??{}).sort(([a],[b])=>a.localeCompare(b))){const f=v.personalFormation;if(!f||v.owner===a||f.region!==region||f.until<=s.time||remaining<f.minimumPressure||!s.actors[v.owner]?.living?.health.hp||s.lifecycles?.[v.owner]?.death)continue;const z=s.runicSites[site],owner=v.owner,p=s.runicPatterns[z.pattern],l=s.runicLaws[p.law];if(!validPersonalFormation(s,site,v,p,l))continue;
  const use=prepareRunicUse(s,{actorId:owner},{location:z.location,context:{actorId:owner,seconds:2,cost:0,requiresKnowledge:[s.worldScopes[region].fact]},runicUse:{site,application:f.application,network:true}});if(use.reason||use.cost!==0||!use.donor)continue;
  const absorbed=Math.min(remaining,2+metrics(l,p).roots*2+p.glyphs.reduce((n,k)=>n+(l.glyphs[k].guard??0),0));if(!Number.isSafeInteger(absorbed)||absorbed<=0)continue;
  const paid=applyRunicUse(s,use,true);remaining-=absorbed;defences.push({region,site,system:'runic',terrainPrevented:absorbed,personalFormation:true,...paid});
 }return {amount:remaining,defences};
}
export function prepareRunicFormationAccess(s,q,t,seconds){return prepareGrandAccess(s,q,t,seconds,metrics);}

export function advanceRunicMachinery(s,priorTime,observer){return advanceMachinery(s,priorTime,metrics,observer);}

export function runicRoutineRelevant(s,g){return enterpriseRoutineRelevant(s,g,metrics);}

// Fixed inscriptions are exposed structures. Portable and host-bound
// inscriptions remain with their existing bearer and equipment damage laws.
export function damageFixedRunes(s,location,pressure){
 if(!Number.isSafeInteger(pressure)||pressure<=0)return [];
 const result=[];
 for(const [site,v] of Object.entries(s.runicArtifacts??{})){
  const d=s.runicSites[site];if(d.location!==location||d.portable||d.host||!v.integrity)continue;
  const p=s.runicPatterns[d.pattern],max=s.runicLaws[p.law].materials[p.material].durability;
  const loss=Math.min(v.integrity,Number((BigInt(max)*BigInt(Math.min(100,pressure))+99n)/100n));
  if(loss){v.integrity-=loss;result.push({site,integrityLoss:loss,integrity:v.integrity});}
 }
 return result;
}
