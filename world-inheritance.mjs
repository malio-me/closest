// Continental integration: native definitions are reused verbatim, not duplicated.
import {arcaneHeritage} from './arcane-identity.mjs';
import {runicHeritage} from './runic-identity.mjs';
import {dimensionalHeritage} from './dimensional-identity.mjs';
import {genesisHeritage} from './transmutation-identity.mjs';
import {covenantHeritage} from './covenant-identity.mjs';
import {mysticismHeritage} from './mysticism-identity.mjs';
import {godhoodHeritage} from './godhood-identity.mjs';
import {populationWeights} from './inheritance.mjs';
export const continentalDisciplines=['martial','soul','arcane','runic','dimensional','transmutation','covenant','mysticism','godhood'];
export const mortalDisciplines=continentalDisciplines.filter(k=>k!=='godhood');
export const nativePool=system=>'continental-'+system;
export const trainerInheritance=()=>({'wildheart-instinct':{name:'Wildheart Instinct',nativeLaw:'guided-practice-v1',grade:'exceptional',lineage:'wildheart',weight:1}});
// A professional inheritance is not a native cultivation discipline or pool.
export function trainerAwakeningTargets(location){
 const proof={law:'guided-practice-v1',kind:'demonstrate',discipline:'beast-handling',capability:'instinct-reading',minimumCP:0,cost:0,seconds:60,dc:12,professionalMastery:{profession:'beast-training',skill:'handling',minimum:30}};
 return {'beast-instinct-proof':{location,progress:0,nativeChallenge:proof},'wildheart-awakening':{location,progress:0,nativeChallenge:{...proof,kind:'awaken',constitution:'wildheart-instinct',cost:0,dc:15}}};
}
export function continentalCatalogueBatches(s){
 const trainer=Object.fromEntries(Object.entries(trainerInheritance()).filter(([k])=>!Object.hasOwn(s.inheritanceCatalog??{},k)));
 const batches=Object.keys(trainer).length?[{inheritanceCatalog:trainer}]:[];
 for(const h of [arcaneHeritage(),runicHeritage(),dimensionalHeritage(),genesisHeritage(),covenantHeritage(),mysticismHeritage(),godhoodHeritage()]){
  const entries=Object.entries(h.inheritanceCatalog).filter(([k])=>!Object.hasOwn(s.inheritanceCatalog??{},k));
  // Supreme classifications must be registered in the same transaction as the
  // corresponding catalogue definitions. Preserve the 100-entry limit.
  for(let i=0;i<entries.length;i+=40){
   const inheritanceCatalog=Object.fromEntries(entries.slice(i,i+40));
   const supremeInheritances=Object.fromEntries(Object.entries(h.supremeInheritances).filter(([k])=>Object.hasOwn(inheritanceCatalog,k)));
   batches.push({inheritanceCatalog,supremeInheritances});
  }
 }
 return batches;
}
export function continentalPools(s){
 return {inheritancePools:Object.fromEntries(continentalDisciplines.map(system=>{
  const nativeLaw=system+'-v1',traits=Object.keys(s.inheritanceCatalog).filter(k=>s.inheritanceCatalog[k].nativeLaw===nativeLaw).sort();
  return [nativePool(system),{nativeLaw,traits,weights:{...populationWeights}}];
 }))};
}
export function continentalBirthRegions(regions){
 const entities={},birthRegions={};
 for(const r of regions){
  const id='birth-region-'+r.id;
  entities[id]={kind:'region',name:r.name+' inhabited heartland',summary:'Regional visibility of exceptional birth phenomena in established settlements.',links:[{kind:'entity',id:r.id}]};
  birthRegions[id]=[r.id+'-capital',r.id+'-academy',...r.houses.map(h=>h[0]+'-estate')];
 }
 return {entities,birthRegions};
}
