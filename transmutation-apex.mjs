import {sanctuaryResistance} from './transmutation-infrastructure.mjs';
import {genesisGift,genesisAuthorityResistance} from './transmutation-identity.mjs';
import {prepareMetamorphicUse} from './transmutation-advanced.mjs';
import {militaryPresentInScope} from './military-native.mjs';
// Apex Genesis: supernatural population-scale operations over registered shared world scopes.
import {scopeLeaves,scopeContains,scopeTotals,scopeHabitatMaximum,collapseHabitat,restoreHabitat,reservedWildlife,worldAnnihilated,terrainCondition,habitatMaximum} from './world-scope.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const live=(s,a)=>!!s.actors[a]?.living&&s.actors[a].living.health.hp>0&&!s.lifecycles?.[a]?.death;
const known=(s,a,f)=>s.actors[a].knowledge.includes(f);
const level={region:14,world:15,realm:17};
const rank=(s,a)=>s.transmutation?.[a]?.proofs.length??0;
const integrated=(m,axes)=>axes.every(a=>m.open.includes(a+'-integration'));
export function withApexTransmutation(l){if(l.maxStage!==13)throw Error('invalid apex Genesis builder');return {...structuredClone(l),maxStage:17};}
export function apexReady(m,n){
 if(n===14)return integrated(m,['hereditary','immune','endocrine'])&&!!m.architectureProof;
 if(n===15)return integrated(m,['neural','metabolic','circulatory'])&&!!m.speciesProof;
 if(n===16)return integrated(m,['skeletal','muscular','respiratory','integrative'])&&!!m.dominionProof;
 if(n===17)return m.open.length===602&&m.open.includes('sanctuary-seed')&&!!m.genesisProof;
 return false;
}
export function validateLifeDominions(s){if(own(s,'lifeDominions')&&!rec(s.lifeDominions))throw Error('invalid Life Dominion registry');
 for(const [k,d] of Object.entries(s.lifeDominions??{})){const x=s.worldScopes?.[k],m=s.transmutation?.[d?.owner];if(!x||!only(d,['owner'])||!m||s.transmutationLaws[m.law].maxStage!==17||rank(s,d.owner)<Math.max(15,level[x.kind]))throw Error('invalid Life Dominion');}}
export function validApexTransmutation(s,a,l,m){const r=m.proofs.length,keys=['speciesProof','dominionProof','genesisProof','primordialProof'];
 if(l.maxStage<17)return !keys.some(k=>own(m,k));
 for(const [i,k] of keys.entries()){const x=s.worldScopes?.[m[k]],kind=['region','region','world','realm'][i];if(own(m,k)?r<14+i||x?.kind!==kind:r>=14+i)return false;}return true;}
export function genesisMethodProven(s,a,id){
 const actor=s.actors[a],proof='fact-'+id+'-proven',method=s.targets[id+'-prove'],coupling=method?.transmutationUse?.coupling;
 return !!coupling&&!!actor?.knowledge.includes('fact-'+id)&&actor.knowledge.includes(proof)&&Object.entries(s.targets).some(([k,t])=>k.startsWith(id+'-')&&t.context?.actorId===a&&t.progress>0&&t.context.successFacts.includes(proof)&&t.transmutationUse?.law===method.transmutationUse.law&&t.transmutationUse.application===method.transmutationUse.application&&t.transmutationUse.coupling?.node===coupling.node&&t.transmutationUse.coupling?.channel===coupling.channel);
}
export const apexKinds=['restore-habitat','reconstruct-species','assert-life-dominion','release-life-dominion','form-biosphere','unify-primordial','unmake-biosphere'];
export function validateApexTarget(s,l,t){const p=t.transmutation,k=p.kind,x=s.worldScopes?.[p.subject],base=['law','kind','seconds','dc','subject'];let ok=l.maxStage===17&&x&&scopeContains(s,p.subject,t.location)&&p.seconds>=12;
 if(k==='restore-habitat')ok=ok&&x.kind==='region'&&only(p,[...base,'method','amount'])&&typeof p.method==='string'&&/^original-genesis-[a-f0-9]{32}$/.test(p.method)&&s.targets[p.method+'-prove']?.transmutationUse?.application==='metamorphic'&&Number.isSafeInteger(p.amount)&&p.amount>=1&&p.amount<=4;
 else if(k==='reconstruct-species')ok=ok&&(x.kind==='region'||l.identity)&&only(p,[...base,'from','to'])&&p.from!==p.to&&own(s.wildSpecies,p.from)&&own(s.wildSpecies,p.to)&&s.wildSpecies[p.from].family===s.wildSpecies[p.to].family;
 else if(k==='form-biosphere'||k==='unify-primordial')ok=ok&&x.kind===(k==='form-biosphere'?'world':'realm')&&only(p,[...base,'species'])&&own(s.wildSpecies,p.species);
 else ok=ok&&only(p,base);
 if(!ok)throw Error('invalid apex Genesis target');}
const overlaps=(s,a,b)=>{const xs=new Set(scopeLeaves(s,a));return scopeLeaves(s,b).some(k=>xs.has(k));};
function contest(s,a,k,r){let dc=8+s.worldScopes[k].resistance,conflicts=[];
 for(const [j,d] of Object.entries(s.lifeDominions??{}).sort(([a],[b])=>a.localeCompare(b)))if(d.owner!==a&&live(s,d.owner)&&overlaps(s,k,j)){dc=Math.max(dc,10+2*(rank(s,d.owner)-13)+s.worldScopes[j].resistance+genesisAuthorityResistance(s,d.owner));conflicts.push(j);}
 return {dc,conflicts};}
const claim=(s,a,k)=>Object.entries(s.lifeDominions??{}).some(([j,d])=>d.owner===a&&scopeLeaves(s,k).every(x=>scopeLeaves(s,j).includes(x)));
export function prepareApexTransmutation(s,q,t,l,m,plan,spend,ready,consume){
 const a=q.actorId,p=t.transmutation,k=p.kind,x=s.worldScopes?.[p.subject],r=m.proofs.length,bad={reason:'genesis-capability'},gate=n=>r>=n-1&&(r>=n||ready(l,m,n));
 if(l.maxStage!==17||!x||!scopeContains(s,p.subject,t.location)||!known(s,a,x.fact))return bad;
 const leaves=scopeLeaves(s,p.subject).filter(j=>!worldAnnihilated(s,j)),tot=scopeTotals(s,p.subject,leaves);if(!leaves.length&&k!=='release-life-dominion')return bad;
 const c=contest(s,a,p.subject,r),action=cost=>({...plan.action,cost,dc:Math.max(plan.action.dc,c.dc)}),mod=plan.modifier+2*Math.max(0,r-13);
 const extra=(cost,fields)=>({modifier:mod,action:action(cost),...fields});
 if(k==='restore-habitat'){
  // Reconstruct the damaged biological substrate, not new organisms or
  // the physical geography. An active, proven personal form must fund it.
  const method=s.targets[p.method+'-prove']?.transmutationUse,b=s.biospheres[p.subject];
  if(s.embodiedAscension!==true||r<12||x.kind!=='region'||!b||terrainCondition(s,p.subject)<=0||method?.personal!==a||method.law!==m.law||method.application!=='metamorphic'||!genesisMethodProven(s,a,p.method)||!own(b,'habitatMaximum')||b.capacity>=habitatMaximum(b)||c.conflicts.length&&!claim(s,a,p.subject))return bad;
  const form=prepareMetamorphicUse(s,a,{transmutationUse:method},l,m,plan,spend,ready);if(form.reason)return form;
  const item=consume(l.substrate,4*p.amount);if(!item)return {reason:'substrate'};
  const amount=Math.min(habitatMaximum(b)-b.capacity,Math.floor(habitatMaximum(b)*p.amount/20),Math.max(0,Math.floor(habitatMaximum(b)*terrainCondition(s,p.subject)/100)-b.capacity));if(!amount)return bad;
  return spend(9+5*p.amount,3+2*p.amount,1+2*p.amount,extra(4*p.amount,{consume:item,metamorph:true,scopeEffect:{kind:k,scope:p.subject,method:p.method,amount}}));
 }
 if(k==='release-life-dominion')return s.lifeDominions?.[p.subject]?.owner===a?{...plan,release:p.subject,action:{...plan.action,dc:0}}:bad;
 if(k==='reconstruct-species'){
 if(!gate(14)||x.kind!=='region'&&(genesisGift(s,a,l,m,'architecture')!==3||r<(x.kind==='realm'?17:16)||!claim(s,a,p.subject))||!known(s,a,s.wildSpecies[p.from].fact)||!known(s,a,s.wildSpecies[p.to].fact)||!tot.species[p.from])return bad;
 const item=consume(l.substrate,x.kind==='realm'?32:x.kind==='world'?24:16);return !item?{reason:'substrate'}:spend(x.kind==='realm'?80:x.kind==='world'?64:48,10,14,extra(x.kind==='realm'?44:x.kind==='world'?32:24,{consume:item,scopeEffect:{kind:k,scope:p.subject,from:p.from,to:p.to,affected:tot.species[p.from]},proof:r===13?'species':null}));}
 if(k==='assert-life-dominion'){
 if(!gate(15)||r<level[x.kind]||x.kind!=='region'&&r<15||s.lifeDominions?.[p.subject]?.owner===a||r===14&&x.kind!=='region')return bad;
 return spend(40,8,10,extra(20,{claim:p.subject,displace:c.conflicts.filter(j=>scopeLeaves(s,j).every(k=>leaves.includes(k))),proof:r===14?'dominion':null}));}
 if(k==='form-biosphere'||k==='unify-primordial'){
 const primordial=k==='unify-primordial',n=primordial?17:16,maximum=scopeHabitatMaximum(s,p.subject,leaves);
 if(!gate(n)||x.kind!==(primordial?'realm':'world')||!known(s,a,s.wildSpecies[p.species].fact)||tot.population>=maximum||!claim(s,a,primordial?m.genesisProof:p.subject)||primordial&&!scopeLeaves(s,m.genesisProof).every(j=>leaves.includes(j)))return bad;
 // A realm must actually contain multiple worlds, not a renamed single region.
 if(primordial&&Object.values(s.worldScopes).filter(j=>j.parent===p.subject&&j.kind==='world').length<2)return bad;
 const units=primordial?32:24,item=consume(l.substrate,units);
 return !item?{reason:'substrate'}:spend(primordial?72:60,12,18,extra(primordial?44:32,{consume:item,scopeEffect:{kind:k,scope:p.subject,species:p.species,affected:maximum-tot.population},...(primordial?{claim:p.subject,displace:c.conflicts.filter(j=>scopeLeaves(s,j).every(k=>leaves.includes(k)))}:{}),proof:r===n-1?(primordial?'primordial':'genesis'):null}));}
 if(k==='unmake-biosphere'){
 if(r<16||r<level[x.kind]||x.kind==='region'||!claim(s,a,p.subject))return bad;
 // Embodied unmaking targets actual habitat and living bodies, not merely
 // the wildlife census. A barren city or surviving people on a previously
 // unmade world remain valid targets; legacy ecology-only rules stay intact.
 const inhabited=s.embodiedAscension===true&&(tot.capacity>0||Object.entries(s.actors).some(([id,actor])=>id!==a&&!actor.wildlife&&live(s,id)&&!s.reincarnations?.[id]&&scopeContains(s,p.subject,actor.location))||Object.values(s.civilianSettlements??{}).some(c=>c.resident>0&&scopeContains(s,p.subject,c.location))||militaryPresentInScope(s,p.subject));
 if(!tot.population&&!inhabited)return bad;
 const ward=sanctuaryResistance(s,a,p.subject,p.seconds);
 // A completed same-discipline sanctuary can preserve its own region
 // against an otherwise successful mass release. The paid finite ward
 // is still consumed by the existing contact owner even on a failed cast.
 const protectedRegions=s.embodiedAscension===true?[...new Set(ward.sites.filter(k=>rank(s,s.genesisSites[k].owner)>=r).map(k=>s.genesisSanctuaries[k].region))]:[];
 return spend(x.kind==='realm'?80:64,14,20,extra(x.kind==='realm'?50:36,{scopeEffect:{kind:k,scope:p.subject,affected:tot.population,...(protectedRegions.length?{protectedRegions}:{})},sanctuaryWards:ward.sites,action:{...action(x.kind==='realm'?50:36),dc:Math.max(plan.action.dc,c.dc+ward.bonus)}}));}
 return bad;
}
export function applyApexTransmutation(s,a,m,p){
 if(p.release)delete s.lifeDominions[p.release];
 if(p.claim){const d=s.lifeDominions??={};const affected=new Set(scopeLeaves(s,p.claim));for(const k of p.displace??[])if(scopeLeaves(s,k).every(x=>affected.has(x)))delete d[k];d[p.claim]={owner:a};}
 const e=p.scopeEffect;
 // Record actual affected leaf populations, not an inflated combat HP
 // proxy. Ancestor totals remain derived from the authoritative ecology.
 if(e){const protectedSet=new Set(e.protectedRegions??[]),leaves=scopeLeaves(s,e.scope).filter(j=>!protectedSet.has(j)&&!worldAnnihilated(s,j)),before=scopeTotals(s,e.scope);
 const reserved=e.kind==='unmake-biosphere'&&s.embodiedAscension===true?reservedWildlife(s,leaves):null;
 for(const j of leaves){const b=s.biospheres[j],v=b.populations;
 if(e.kind==='reconstruct-species'){if(v[e.from]){v[e.to]=(v[e.to]??0)+v[e.from];delete v[e.from];}}
 else if(e.kind==='restore-habitat'){e.restored=restoreHabitat(b,e.amount);}
 else if(e.kind==='unmake-biosphere'){if(s.embodiedAscension===true)collapseHabitat(b,reserved.get(j));else b.populations={};}
 else {restoreHabitat(b,Number.MAX_SAFE_INTEGER);const gap=b.capacity-Object.values(v).reduce((n,x)=>n+x,0);if(gap)v[e.species]=(v[e.species]??0)+gap;}}
 const after=scopeTotals(s,e.scope);
 Object.assign(e,{regions:leaves,populationBefore:before.population,populationAfter:after.population});
 if(e.kind==='unmake-biosphere'){e.affected=before.population-after.population;
  // Actual unmaking is hostile to living bodies as well as aggregate flora
  // and fauna. Scope contact is environmental, not a second physical fracture.
  if(s.embodiedAscension===true){const damage=p.gcu*(1+Math.floor(m.open.length/60));e.contacts=leaves.map(region=>({region,damage,damageKind:'environment'}));}
 }
 if(before.capacity!==after.capacity||reserved)Object.assign(e,{habitatCapacityBefore:before.capacity,habitatCapacityAfter:after.capacity});
 }
 if(p.proof==='species')m.speciesProof=e.scope;
 if(p.proof==='dominion')m.dominionProof=p.claim;
 if(p.proof==='genesis')m.genesisProof=e.scope;
 if(p.proof==='primordial')m.primordialProof=e.scope;
}
export function apexTransmutationView(s,a,l,m){if(l.maxStage!==17)return {};return {sanctuarySeed:m.open.includes('sanctuary-seed'),...(m.primordialProof?{primordialRealm:m.primordialProof}:{}),lifeDominions:Object.entries(s.lifeDominions??{}).filter(([,d])=>d.owner===a).map(([id])=>({id,...scopeTotals(s,id)}))};}
