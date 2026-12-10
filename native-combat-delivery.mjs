// Combat conversion for explicitly refined native laws. No additional resource
// owner, generic cultivation rank or unearned inheritance is introduced here.
import {mcRealm} from './martial-mc01.mjs';
import {arcaneManifestationPresence} from './arcane-advanced.mjs';
import {soulManifestationPresence} from './soul-manifestation.mjs';
import {bladeManifestationPresence} from './martial-depth.mjs';
import {architectureCondition} from './native-trauma.mjs';
import {bornSupreme} from './inheritance.mjs';
const grades={F:100,E:110,D:125,C:145,B:170,A:200,S:250,SS:300};
const apt=(s,a,discipline,family)=>{const p=s.actors[a]?.living?.development?.potential??[];return grades[p.find(x=>x.disciplines.includes(family))?.profile??p.find(x=>x.disciplines.includes(discipline))?.profile]??100;};
const expressed=(s,a,native)=> (s.actors[a]?.living?.development?.constitutions??[]).filter(x=>x.nativeLaw===native&&x.expression==='expressed');
const stage=x=>Array.isArray(x)?x.length:Number.isSafeInteger(x)&&x>0?x:0;
const max=(xs)=>Math.max(0,...xs);
function familyInheritance(s,a,l,m,native,family){
 return max(expressed(s,a,native).map(c=>{
  const t=l.identity?.traits[c.id];
  if(t?.family!==family)return 0;
  const earned=stage(m.evolutions?.[c.id]??m.architecture?.[c.id]);
  const catalog=s.inheritanceCatalog?.[c.id];
  // Supreme family gifts are authored without ordinary strength in several
  // native laws. Their unique expression is not a zero-strength lesser trait.
  const supreme=c.origin==='inherited'&&catalog?.grade==='supreme'&&catalog.nativeLaw===native;
  return supreme?Math.max(12,t.strength??0)+6*earned:(t.strength??0)+2*earned;
 }));
}
function specialty(s,a,l,m,native,family){
 return max(expressed(s,a,native).map(c=>{const t=(l.identity?.traits??l.traits??{})[c.id];return (t?.specialties?.[family]??0)+ (t?.specialties?.[family]?4*stage(m.architecture?.[c.id]):0);}));
}
// Congenital perception improves control of a prepared native action,
// not its raw output, cost, proof or ownership.
const innate=(s,a,l,native,id,g)=>s.embodiedAscension===true&&bornSupreme(s,a,native,id)&&!!(l.identity?.traits??l.traits)?.[id]&&g((l.identity?.traits??l.traits)[id]);
const sightFunctional=(s,a)=>!(s.actors[a]?.living?.health?.injuries??[]).some(i=>i.blocks?.some(k=>['sight','vision','perception'].includes(k)));
const arcaneSight=(s,a,l,m)=>m.circle>=0&&sightFunctional(s,a)&&innate(s,a,l,'arcane-v1','eyes-first-arcana',t=>t.gift==='eyes')?6+3*stage(m.architecture?.['eyes-first-arcana']):0;
// Spiritual sight is not physical eyesight; only a functional spiritual
// perception injury suppresses the congenital spiritual sense.
const soulSight=(s,a,l,m)=>proofCount(m)>0&&!(s.actors[a]?.living?.health?.injuries??[]).some(i=>['soul-anchor','soul-core'].includes(i.site)&&i.blocks?.includes('perception'))&&innate(s,a,l,'soul-v1','eternal-eyes',t=>t.gift?.kind==='eyes')?10+4*stage(m.architecture?.['eternal-eyes']):0;
const spatialSight=(s,a,l,m)=>proofCount(m)>0&&sightFunctional(s,a)&&innate(s,a,l,'dimensional-v1','heavens-spatial-eye',t=>t.gift==='perception')?6+2*stage(m.architecture?.['heavens-spatial-eye']):0;
const count=(m,p)=>(m.open??[]).filter(p).length;
const proofCount=m=>m.proofs?.length??0;
export function soulPerceptionContribution(l,m){return l.groupedAptitude?Number(comprehensionContribution(m.perception,l.perception,400))/100:(m.perception??0);}
// High-law study counters measure preparation workload, not damage units.
// Keep the full comprehension contribution at its original native weight;
// attained anatomy, reserve expenditure, aptitude and heritage scale output
// independently. Integer arithmetic retains proportional partial study.
export function comprehensionContribution(value,required,weight){
 const v=BigInt(value??0),r=BigInt(required),w=BigInt(weight);
 return (v>r?r:v)*w/r;
}
function pair(s,system,a,t,plans){
 if(system==='martial')return [s.martial?.[a],s.martialLaws];
 if(system==='arcane')return [s.arcane?.[a],s.arcaneLaws];
 if(system==='soul')return [s.souls?.[a],s.soulLaws];
 if(system==='runic'){const site=s.runicSites[t.runicUse.site],pattern=s.runicPatterns[site.pattern];return [pattern,s.runicLaws];}
 if(system==='dimensional')return [s.dimensional?.[a],s.dimensionalLaws];
 if(system==='transmutation')return [s.transmutation?.[a],s.transmutationLaws];
 if(system==='covenant')return [s.covenant?.[a],s.covenantLaws];
 if(system==='mysticism'){const source=plans.mysticism?.source??((t.mysticismUse.mode??'blessing')==='blessing'?s.mysticismBlessings?.[a]?.source:a);return [s.mysticism?.[source],s.mysticismLaws,source];}
 if(system==='godhood'){const source=plans.godhood?.source??a;return [s.divineFirmaments?.[source],s.divineFirmamentLaws,source];}
 return [];
}
export function refinedNative(s,a,t,system,plans={}){
 const [m,laws,source=a]=pair(s,system,a,t,plans),l=laws?.[m?.law];
 if(!l?.refinementLaw)return null;
 let architecture=100,talent=100,heritage=0,precisionGift=0;
 if(system==='martial'){
  // Proven tissues, connected gates and actual reservoir construction.
  architecture+=12*proofCount(m)+6*(m.mc01?.chambers?.length??0)+(m.mc01?.core?60:0)+(m.depth?.sea?25:0);
  const realm=m.mc01?mcRealm(m):0,integrated=Math.max(0,realm-13);
  architecture+=integrated*(integrated+3)*5;
  heritage=max(expressed(s,a,'martial-v1').map(c=>{const x=l.traits?.[c.id];return 5*(x?.specialties?.reinforce?.control??0)+4*(x?.specialties?.['study-technique']?.control??0);}));
 }else if(system==='arcane'){
  const circle=Math.max(0,m.circle);
  architecture+=8*circle+Math.floor(circle*circle/2)+2*count(m,k=>k.startsWith('formation-'));
  talent=apt(s,a,'arcane','arcane-magical-control');
  heritage=3*specialty(s,a,l,m,'arcane-v1','magical-control');
  const essence=s.arcaneSpells[t.arcaneUse.spell].components.filter(k=>l.principles[k].kind==='essence');
  // Only an actual completed constitution architecture aligned to this cast.
  if(essence.length===1&&m.attunedEssence===essence[0])heritage+=25;
  if(plans.arcaneUse?.origin)heritage+=50;
  // The inherited circuit and eyes improve handling, not raw mana output.
  // Element-origin architecture only amplifies its actually attuned essence.
  for(const c of expressed(s,a,'arcane-v1')){
   const trait=l.identity?.traits[c.id],catalog=s.inheritanceCatalog?.[c.id];
   if(c.origin!=='inherited'||catalog?.grade!=='supreme'||catalog.nativeLaw!=='arcane-v1')continue;
   const earned=stage(m.architecture?.[c.id]);
   if(trait?.gift==='circuit')precisionGift=Math.max(precisionGift,3+3*earned);
   if(trait?.gift==='eyes'&&sightFunctional(s,a))precisionGift=Math.max(precisionGift,2+2*earned);
   if(trait?.gift==='elements'&&essence.length===1&&m.attunedEssence===essence[0])heritage+=25+15*earned;
  }
  if(m.circle>=0&&innate(s,a,l,'arcane-v1','heavens-perfect-circuit',t=>t.gift==='circuit'))precisionGift=Math.max(precisionGift,6+3*stage(m.architecture?.['heavens-perfect-circuit']));
  precisionGift=Math.max(precisionGift,arcaneSight(s,a,l,m));
 }else if(system==='soul'){
  const form=t.soulAccess.form,depth={projection:20,incarnation:45,split:65,domain:100,world:180,primordial:300}[form]??0;
  architecture+=depth+7*proofCount(m)+Math.floor(count(m,k=>k.startsWith('anchor-'))/2);
  // Resonance grade already participates in the base formula.
  heritage=2*specialty(s,a,l,m,'soul-v1','authority-potential');
  precisionGift=Math.floor(soulSight(s,a,l,m)/2);
 }else if(system==='runic'){
  // Power belongs to the proven artifact, not a wielder's unrelated talent.
  const artifact=s.runicArtifacts[t.runicUse.site],u=t.runicUse;
  architecture+=15*(artifact.calibration?.level??0)+(u.array?45:0)+(u.construct?65:0)+(u.authority?100:0);
  heritage=0;
 }else if(system==='dimensional'){
  const family=t.dimensionalUse.authority?'authority':'lattice';
  architecture+=3*count(m,k=>l.positions[k].group==='junction')+2*count(m,k=>l.positions[k].group==='boundary')+(t.dimensionalUse.authority?80:0);
  talent=apt(s,a,'dimensional','dimensional-'+family);
  heritage=8*familyInheritance(s,a,l,m,'dimensional-v1',family);
  precisionGift=spatialSight(s,a,l,m);
 }else if(system==='transmutation'){
  architecture+=3*count(m,k=>['skeletal','muscular','circulatory','respiratory'].includes(l.positions[k].axis))+10*proofCount(m);
  talent=apt(s,a,'transmutation','genesis-adaptation');
  heritage=8*familyInheritance(s,a,l,m,'transmutation-v1','adaptation');
 }else if(system==='covenant'){
  const mode=t.covenantUse.mode,family=mode==='network'?'network':mode==='cooperative'?'coordination':mode?'manifestation':'conduit';
  architecture+=8*proofCount(m)+Math.floor(m.open.length/3)+({cooperative:20,projection:45,embodiment:75,network:110}[mode]??0);
  talent=apt(s,a,'covenant','covenant-'+family);
  heritage=8*familyInheritance(s,a,l,m,'covenant-v1',family);
 }else if(system==='mysticism'){
  const mode=t.mysticismUse.mode??'blessing',family=['manifestation','legate','incarnation','sovereign'].includes(mode)?'manifestation':['domain','sanctified','sanctum','mandate'].includes(mode)?'sanctuary':['concord','theophany'].includes(mode)?'concord':'liturgy';
  architecture+=12*proofCount(m)+({incarnation:65,sovereign:100,concord:120,theophany:200}[mode]??0);
  talent=apt(s,source,'mysticism','mysticism-'+family);
  heritage=8*familyInheritance(s,source,l,m,'mysticism-v1',family);
 }else if(system==='godhood'){
  const mode=t.godhoodUse.mode,family=mode==='personal-law'?'sovereignty':mode==='manifestation'?'manifestation':mode==='delegated'||mode==='kingdom'?'legacy':mode==='anchor'?'construction':mode==='authority'?'authority':'affinity';
  const sovereign=Math.max(0,proofCount(m)-8);
  architecture+=15*proofCount(m)+Math.floor(m.open.length/4)+sovereign*sovereign*5+({jurisdiction:80,kingdom:110,'personal-law':250}[mode]??0);
  talent=apt(s,source,'godhood','godhood-'+family);
  heritage=8*familyInheritance(s,source,l,m,'godhood-v1',family);
 }
 // Bounded calculation from validated native anatomy. No dormant trait,
 // unproven form or stored-but-unspent resource adds delivery.
 // Refined Arcane output and control previously remained at full strength
 // until stability reached zero, unlike its resistance and domain pressure.
 // A lawfully prepared origin cast is the distinct evolved exception.
 let condition=architectureCondition(s,source,system);
 if(system==='arcane'&&!plans.arcaneUse?.origin&&Number.isSafeInteger(m.stability)&&Number.isSafeInteger(l.stability)&&l.stability>0){
  condition=Number(BigInt(condition)*BigInt(Math.min(l.stability,Math.max(0,m.stability)))/BigInt(l.stability));
 }
 return {architecture:Math.min(2000,architecture),talent,heritage:Math.min(400,heritage),...(condition<100?{condition}:{}),...(precisionGift?{precisionGift}:{})};
}
export function scaleNativeBonus(bonus,profile){
 return profile?bonus*BigInt(profile.architecture+profile.heritage)*BigInt(profile.talent)*BigInt(profile.condition??100)/1000000n:bonus;
}

// Native output already accounts for several kinds of wear and strain.
 // Accuracy must also reflect the actual delivery apparatus, without
 // applying that same energy penalty a second time or comparing ranks.
const fraction=(value,limit)=>Number.isSafeInteger(value)&&Number.isSafeInteger(limit)&&limit>0?Math.min(100,Math.max(0,Math.floor(100*value/limit))):100;
function deliveryControlCondition(s,a,t,system){
 const hp=s.actors[a]?.living?.health;
 if(system==='martial')return Math.max(50,fraction(hp?.hp,hp?.maxHp));
 if(system==='soul'){
  const m=s.souls[a];return Math.min(100,m.coherence??100,m.integrity??100,m.consciousness??100);
 }
 if(system==='runic'){
  const site=s.runicSites[t.runicUse.site],p=s.runicPatterns[site.pattern],l=s.runicLaws[p.law];
  return fraction(s.runicArtifacts[t.runicUse.site].integrity,l.materials?.[p.material]?.durability);
 }
 if(system==='dimensional'){
  const m=s.dimensional[a],l=s.dimensionalLaws[m.law];
  return Math.floor(fraction(m.integrity,l.integrity)*((m.strain===undefined||!l.strain?100:100-fraction(m.strain,l.strain)))/100);
 }
 if(system==='transmutation'){
  const m=s.transmutation[a],l=s.transmutationLaws[m.law];
  return Math.floor(Math.max(50,fraction(hp?.hp,hp?.maxHp))*((m.strain===undefined||!l.strain?100:100-fraction(m.strain,l.strain)))/100);
 }
 if(system==='covenant'){
  const m=s.covenant[a],l=s.covenantLaws[m.law];
  return m.strain===undefined||!l.maxStrain?100:100-fraction(m.strain,l.maxStrain);
 }
 return 100;
}
export function deliveryPrecision(s,a,t,system,plans){
 const p=refinedNative(s,a,t,system,plans);
 if(!p)return 0;
 // Accuracy and energy are separate: additional investment does not grant
 // automatic accuracy. Control, manifested structure and lineage do.
 return Math.floor(Math.min(30,Math.floor((p.architecture-100)/30)+Math.floor((p.talent-100)/40)+Math.floor(p.heritage/40)+(p.precisionGift??0))*(p.condition??100)*deliveryControlCondition(s,a,t,system)/10000);
}
export function nativeEvasion(s,a,kind,incomingSystem,onlySystem,tracking=0,seconds=0){
 const hp=s.actors[a]?.living?.health;if(!hp?.hp)return 0;
 const candidates=[0],condition=Math.max(50,Math.floor(100*hp.hp/hp.maxHp));
 // Apply matched tracking only to the defence it actually follows. A
 // hybrid may still evade with another intact native apparatus; the two
 // are alternatives, not additive defences or a shared accuracy pool.
 const add=(system,value,active=0)=>candidates.push(Math.max(0,Math.min(30,Math.floor(value*condition/100))+Math.floor(active*condition/100)-(system===incomingSystem?tracking:0)));
 if(kind==='kinetic'){
  const m=s.martial?.[a],l=s.martialLaws?.[m?.law];
  if((!onlySystem||onlySystem==='martial')&&l?.refinementLaw&&m.awake){
   const anatomy=proofCount(m)*2+Math.floor((m.open?.length??0)/24)+3*(m.mc01?.chambers?.length??0)+(m.mc01?.core?6:0);
   const motor=apt(s,a,'martial','martial-motor-coordination');
   add('martial',Math.floor(architectureCondition(s,a,'martial')/100*(anatomy*motor/200)),Math.floor(architectureCondition(s,a,'martial')*(bladeManifestationPresence(s,a,seconds)?.kineticEvasion??0)/100));
  }
  const g=s.transmutation?.[a],law=s.transmutationLaws?.[g?.law];
  if((!onlySystem||onlySystem==='transmutation')&&law?.refinementLaw&&g.form?.remaining>0&&g.form.kind==='resilience'&&g.form.until>s.time&&g.strain<law.strain){
   add('transmutation',Math.floor(architectureCondition(s,a,'transmutation')/100*((proofCount(g)+count(g,k=>['skeletal','muscular'].includes(law.positions[k].axis))/10)*apt(s,a,'transmutation','genesis-adaptation')/200)));
  }
 }else if(kind==='magical'){
  const m=s.arcane?.[a],l=s.arcaneLaws?.[m?.law];
  if((!onlySystem||onlySystem==='arcane')&&l?.refinementLaw&&m.circle>=0&&m.stability){
   const formed=count(m,k=>k.startsWith('affinity-')||k.startsWith('formation-'));
   const sight=sightFunctional(s,a)?Math.max(arcaneSight(s,a,l,m),max(expressed(s,a,'arcane-v1').map(c=>{
    const t=l.identity?.traits[c.id],catalog=s.inheritanceCatalog?.[c.id];
    return c.origin==='inherited'&&catalog?.nativeLaw==='arcane-v1'&&catalog.grade==='supreme'&&t?.gift==='eyes'?3+3*stage(m.architecture?.[c.id]):0;
   }))):0;
   // Seeing the opposing spell's weave aids evasion, not passive absorption.
   const stability=Math.min(100,Math.floor(100*m.stability/(l.stability??100)));
   add('arcane',Math.floor(architectureCondition(s,a,'arcane')/100*((Math.floor((m.circle+formed/3)*apt(s,a,'arcane','arcane-magical-control')/200)+sight)*stability/100)),Math.floor(architectureCondition(s,a,'arcane')*stability*(arcaneManifestationPresence(s,a,m,seconds)?.magicalEvasion??0)/10000));
  }
  // A spatial distortion and an ordinary spell share a damage channel,
  // but only actual dimensional delivery exposes a lattice to Spatial Eye.
  // Use the existing delivery condition, not a free teleport or ward.
  if(incomingSystem==='dimensional'&&(!onlySystem||onlySystem==='dimensional')){
   const space=s.dimensional?.[a],law=s.dimensionalLaws?.[space?.law];
   if(law?.refinementLaw&&space.integrity>0){
    const sight=spatialSight(s,a,law,space);
    add('dimensional',Math.floor(sight*architectureCondition(s,a,'dimensional')*deliveryControlCondition(s,a,{},'dimensional')/10000));
   }
  }
 }else if(kind==='spiritual'){
  const m=s.souls?.[a],l=s.soulLaws?.[m?.law];
  if((!onlySystem||onlySystem==='soul')&&l?.refinementLaw&&m.coherence&&m.integrity&&m.consciousness){
   const control=apt(s,a,'soul','soul-spiritual-perception');
   const perception=Math.max(soulSight(s,a,l,m),max(expressed(s,a,'soul-v1').map(c=>l.traits?.[c.id]?.specialties?.['spiritual-perception']??0)));
   // A high workload is not thousands of additional evasion points.
   // Preserve the ordinary four-unit perception coefficient at full
   // comprehension while keeping the actual attained transformations,
   // specialty, spiritual condition and independent tracking intact.
   const learned=soulPerceptionContribution(l,m)/2;
   add('soul',Math.floor(architectureCondition(s,a,'soul')/100*((proofCount(m)+learned+perception)*control*Math.min(100,m.integrity,m.consciousness,m.coherence)/20000)),Math.floor(architectureCondition(s,a,'soul')*(soulManifestationPresence(s,a,seconds)?.spiritualEvasion??0)/100));
  }
 }
 // Do not stack several disciplines into a synthetic universal defence rank.
 return Math.max(...candidates);
}
