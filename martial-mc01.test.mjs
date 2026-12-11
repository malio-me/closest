import {deepenMartialLaw,deepenSupremeLaw,architectureTechniqueCost} from './martial-architecture.mjs';
import {martialHeritage} from './martial-heritage.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fixture,currentRulesReason,resolve,resolveEncounter,validate,view,nativeProgressionOptions} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {realms,meridians,gates,meridianGroups,gateGroups} from './martial-mc01.mjs';
import {prepare,reconcile} from './bridge.mjs';
import {decode} from './cloud-adapter.mjs';
const tissues=['flesh','tendon','bone','marrow','organ'];
const root=meridians[0],branch=meridians[1],third=meridians[2],gate=gates[0],gate2=gates[1],gate3=gates[2];
function law(){const pathways=Object.fromEntries(meridians.map(k=>[k,{requires:[],capacity:1}]));for(const [i,k] of gates.entries())pathways[k]={requires:[meridians[i%216]],capacity:1};return {name:'MC-01 test anatomy',benchmarks:Object.fromEntries(tissues.map(k=>[k,2])),healthGains:Object.fromEntries(tissues.map(k=>[k,1])),baseReserve:30,pathways,traits:{},depth:{refinement:{[root]:2,[branch]:2,[third]:2},dantian:{requires:[root],cost:2,reserve:10}},mc01:{network:[{meridians:1,gates:1,refined:0,cost:1},{meridians:2,gates:2,refined:1,cost:2},{meridians:3,gates:3,refined:3,cost:3}],chambers:{lower:{requires:[root],cost:2,reserve:5,minimumRealm:9},middle:{requires:[branch],cost:3,reserve:7,minimumRealm:13},upper:{requires:[third],cost:4,reserve:9,minimumRealm:13}},condensation:{cost:3,reserve:11},core:{cost:4,reserve:13}}};}
const t=(kind,extra={})=>({location:'yard',progress:0,martial:{law:'mc',kind,seconds:1,cost:0,dc:1,vitalCost:0,...extra}});
const gm=(s,inputs)=>resolve(s,{requestId:`gm-${s.revision}`,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs},'gm');
const base=()=>{const s=fixture();s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Practitioner');s.actors.a.attribute=50;return s;};
function setup(advanced=false,heritage=null,embodied=false,current=false){const s=base();if(current)s.embodiedAscension=true;if(embodied)Object.assign(s.actors.a.living.health,{stamina:100,maxStamina:100});const targets={awake:t('awaken-vital'),fill:t('circulate',{effort:100}),opening:t('prove-network',{subject:'opening',vitalCost:1}),expansion:t('prove-network',{subject:'expansion',vitalCost:2}),unification:t('prove-network',{subject:'unification',vitalCost:3}),lower:t('form-chamber',{subject:'lower',vitalCost:2}),middle:t('form-chamber',{subject:'middle',vitalCost:3}),upper:t('form-chamber',{subject:'upper',vitalCost:4}),sea:t('form-dantian',{vitalCost:2}),condense:t('condense-vital',{vitalCost:3}),core:t('form-vital-core',{vitalCost:4}),restricted:{location:'yard',progress:0,martialAccess:{law:'mc',proofs:[],pathways:[],awake:true,realm:13}},future:{location:'yard',progress:0,martialAccess:{law:'mc',proofs:[],pathways:[],awake:true,realm:14}}};for(const [i,k] of [root,branch,third].entries()){targets[`m${i}`]=t('open-pathway',{subject:k,vitalCost:1});targets[`r${i}`]=t('refine-pathway',{subject:k,effort:2,vitalCost:1});}for(const [i,k] of [gate,gate2,gate3].entries())targets[`g${i}`]=t('open-gate',{subject:k,vitalCost:1});for(const k of tissues){targets[`train-${k}`]=t('condition',{subject:k,effort:2});targets[`prove-${k}`]=t('prove',{subject:k});}let l=law();if(heritage){l=architectureLaw(l);s.actors.a.living.development={ancestry:{lineages:['celestial']},constitutions:heritage.map(id=>({id,nativeLaw:'martial-v1',origin:'inherited',lineage:'celestial',expression:'dormant'})),potential:[]};}if(advanced)l.mc01.embodiment=embodiment;if(advanced===2){l.mc01.apex=apex;for(const k of meridians)l.depth.refinement[k]=2;}if(current)l=withMartialRefinement(l);const r=gm(s,{...(advanced?{martialTechniques:advanced===2?{...techniques,...apexTechniques}:techniques,entities:{manual:{kind:'manual',name:'Intent manual',summary:'Instruction',links:[]}},facts:{'fact-success':{entityId:'manual',text:'Seal moved',kind:'fact',discovery:'resolved'}}}:{}),martialLaws:{mc:l},martialEnroll:{a:{law:'mc',talent:{group:'body',disciplines:['martial'],profile:'F'}}},targets});assert.equal(r.result.status,'committed',r.result.detail);return r.state;}
const q=(s,targetId,intent='cultivate-martial')=>({requestId:`act-${s.revision}`,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent,targetId,actorId:'a'});
const act=(s,k,intent)=>resolve(s,q(s,k,intent),'player');
const step=(s,k,intent)=>{const r=act(s,k,intent);assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);validate(r.state);return r.state;};
const reject=(s,k,why='martial-capability',intent)=>{const r=act(s,k,intent);assert.equal(r.result.reason,why);assert.equal(r.state,s);};
const rank=s=>view(s,'a','player').martial.realm.number;
const awake=(advanced=false,heritage=null,embodied=false,current=false)=>{let s=setup(advanced,heritage,embodied,current);for(const k of tissues){s=step(s,`train-${k}`);s=step(s,`prove-${k}`);}return step(step(s,'awake'),'fill');};
const unified=(advanced=false,heritage=null,embodied=false,current=false)=>{let s=awake(advanced,heritage,embodied,current);for(const k of ['m0','g0','opening','r0','m1','g1','expansion','r1','m2','g2','r2','unification'])s=step(s,k);return s;};
test('MC-01 contains all 24 recovered realm names and distinct conventional anatomy groups',()=>{assert.equal(realms.length,24);assert.equal(realms[23],'Primordial Physique');assert.equal(meridians.length,216);assert.equal(gates.length,360);assert.equal(new Set([...meridians,...gates]).size,576);assert.equal(meridianGroups.integration,28);assert.equal(gateGroups.sovereign,24);const s=setup();assert.deepEqual(view(s,'a','player').martial.anatomy.dantians.map(x=>x.name),['Sea of Vitality','Furnace of Life','Palace of Intent']);assert.equal(rank(s),0);});
test('early MC-01 realms follow sequential demonstrated physiological capabilities, not training time',()=>{let s=setup();s.time=1000000;s=step(s,'train-bone');reject(s,'prove-bone');reject(s,'awake');assert.equal(rank(s),0);for(const [i,k] of tissues.entries()){if(k!=='bone')s=step(s,`train-${k}`);s=step(s,`prove-${k}`);assert.equal(rank(s),i+1);}s=step(s,'awake');assert.equal(rank(s),6);});
test('gates are distinct from meridians and network advancement requires explicit evidence and paid proof',()=>{let s=awake();reject(s,'g0');reject(s,'opening');s=step(s,'m0');assert.equal(view(s,'a','player').martial.anatomy.gates,0);s=step(s,'g0');assert.equal(rank(s),6);const before=s.martial.a.vital;s=step(s,'opening');assert.equal(rank(s),7);assert.equal(s.martial.a.vital,before-1);reject(s,'opening');reject(s,'expansion');assert.equal(rank(unified()),9);});
test('separate dantian formation, Vital Sea, condensation and core consume force and expand reserves without free refill',()=>{let s=unified();reject(s,'sea');reject(s,'core');reject(s,'upper');for(const [i,k] of ['lower','sea','condense','core'].entries()){const before=s.martial.a.vital,cap=view(s,'a','player').martial.capacity;s=step(s,k);assert.equal(rank(s),10+i);assert.ok(s.martial.a.vital<before);assert.ok(view(s,'a','player').martial.capacity>cap);}reject(s,'core');s=step(s,'fill');s=step(s,'middle');s=step(s,'upper');assert.equal(rank(s),13);assert.equal(view(s,'a','player').martial.anatomy.dantians.every(x=>x.formed),true);assert.equal(view(s,'a','player').martial.realm.next,'Physique Integration');});
test('realm gates use actual capability and do not grant unfinished higher realms',()=>{let s=unified();reject(s,'restricted','martial-capability','practice');for(const k of ['lower','sea','condense','core'])s=step(s,k);s=step(s,'restricted','practice');reject(s,'future','martial-capability','practice');});
test('invalid anatomy and missing conventional paths reject atomically',()=>{for(const change of [l=>delete l.pathways[root],l=>l.pathways[gate].requires=[],l=>l.mc01.network[1].gates=0,l=>l.mc01.chambers.lower.minimumRealm=13]){const s=base(),l=law();change(l);const r=gm(s,{martialLaws:{mc:l}});assert.equal(r.result.reason,'world-definition');assert.equal(r.state,s);}const s=setup();assert.equal(gm(s,{targets:{bad:t('open-pathway',{subject:gate,vitalCost:1})}}).result.reason,'world-definition');});
test('failed MC-01 network proof pays force without granting rank and exact replay preserves it',()=>{const s=step(step(awake(),'m0'),'g0');s.actors.a.attribute=10;s.actors.a.proficiency=0;s.targets.opening.martial.dc=20;const request=q(s,'opening'),r=resolve(s,request,'player');assert.equal(r.result.status,'committed');assert.equal(r.result.success,false);assert.equal(rank(r.state),6);assert.equal(r.state.martial.a.vital,s.martial.a.vital-1);assert.deepEqual(resolve(r.state,request,'player'),{state:r.state,result:r.result});});
test('MC-01 progression persists through bridge and rejects fabricated network evidence',()=>{const s=unified(false,null,true,true),request=q(s,'lower'),p=prepare({revision:'one',text:JSON.stringify(s)},request,'player');assert.equal(p.kind,'write');const n=decode(p.after,'disposable');assert.deepEqual(reconcile({text:p.after},request,'player'),resolve(s,request,'player').result);assert.equal(rank(n),10);n.martial.a.mc01.core=true;assert.throws(()=>validate(n),/invalid MC-01 development/);});

const embodiment={physique:{cost:5,hp:20,reserve:30},golden:{cost:6,resistance:10},external:{cost:7,technique:'external'},intent:{cost:8,technique:'intent'},manifestation:{cost:9,technique:'manifestation'}};
const stages=Object.keys(embodiment);
const techniques=Object.fromEntries(stages.slice(2).map((k,i)=>[k,{law:'mc',name:k,pathways:[root],sea:true,benchmark:2,vitalCost:3+i,modifier:5+i,applications:[k,...(k==='external'?['projection']:[])]}]));
function coreReady(advanced=true,embodied=false,current=false,start){let s=start??unified(advanced,null,embodied,current);for(const k of ['lower','sea','condense','core','fill','middle','upper'])s=step(s,k);const targets={};for(const k of stages)targets[k]=t('advance-embodiment',{subject:k,vitalCost:embodiment[k].cost});for(const k of stages.slice(2)){targets['study-'+k]=t('study-technique',{subject:k,effort:2,vitalCost:techniques[k].vitalCost});targets['prove-'+k]=t('prove-technique',{subject:k,vitalCost:techniques[k].vitalCost});targets['use-'+k]={location:'yard',progress:0,context:{actorId:'a',description:'Apply '+k+' to a seal',dc:26,cost:0,seconds:1,uses:1,requiresKnowledge:[],successFacts:['fact-success']},martialUse:{law:'mc',technique:k,application:k}};}for(const [k,damage,damageKind] of [['hit',8,'kinetic'],['heavy',18,'kinetic'],['spell',8,'magical']])targets[k]={location:'yard',progress:0,physical:{onSuccess:{damage,damageKind,injury:{site:'arm',description:'Impact'}},onFailure:{damage,damageKind,injury:{site:'arm',description:'Impact'}}}};const r=gm(s,{targets});assert.equal(r.result.status,'committed',r.result.detail);return r.state;}
// Seed only conventional opened anatomy in an isolated test fixture to exercise the
// recovered high count minima without hundreds of repetitive opening transactions.
function anatomy(s,m,g){s.martial.a.open=[...meridians.slice(0,m),...gates.filter((_,i)=>i%216<m).slice(0,g)];assert.equal(view(s,'a','player').martial.anatomy.gates,g);return s;}
// Apex contact is not a seeded-anatomy unit test: actually open every
// missing conventional position and refine every required meridian.
function earnAnatomy(s){
 assert.equal(currentRulesReason(s),null);
 for(const k of [...meridians,...gates]){
  if(s.martial.a.open.includes(k))continue;
  if(s.martial.a.vital<1)s=step(s,'fill');
  s.targets['earned-opening']=t(gates.includes(k)?'open-gate':'open-pathway',{subject:k,vitalCost:1});
  s=step(s,'earned-opening');
 }
 for(const k of meridians){
  if((s.martial.a.depth.refined[k]??0)>=s.martialLaws.mc.depth.refinement[k])continue;
  if(s.martial.a.vital<1)s=step(s,'fill');
  s.targets['earned-refinement']=t('refine-pathway',{subject:k,effort:2,vitalCost:1});
  s=step(s,'earned-refinement');
 }
 assert.equal(s.martial.a.open.length,576);return step(s,'fill');
}
function physiqueReady(current=false){return anatomy(coreReady(true,current,current),216,360);}
function goldenReady(current=false){return step(step(physiqueReady(current),'physique'),'golden');}
function learn(s,k){return step(step(s,'study-'+k),'prove-'+k);}
function advance(s,k){return step(learn(s,k),k);}
test('recovered physique benchmark requires both conventional counts, core and middle chamber',()=>{let s=coreReady();reject(s,'physique');s=anatomy(s,216,239);reject(s,'physique');s=anatomy(s,143,240);reject(s,'physique');s=physiqueReady();s.martial.a.mc01.chambers=s.martial.a.mc01.chambers.filter(x=>x!=='middle');reject(s,'physique');s=physiqueReady();s.actors.a.living.health.hp-=9;const cap=view(s,'a','player').martial.capacity,v=s.martial.a.vital,h=s.actors.a.living.health.maxHp;s=step(s,'physique');assert.equal(rank(s),14);assert.equal(s.actors.a.living.health.hp,h+11);assert.equal(view(s,'a','player').martial.capacity,cap+30);assert.equal(s.martial.a.vital,v-5);reject(s,'physique');});
test('Golden Body reduces actual kinetic damage without supernatural immunity or free healing',()=>{let s=goldenReady();assert.equal(rank(s),15);const hp=s.actors.a.living.health.hp;let r=act(s,'hit','practice');assert.equal(r.result.health.bodyAbsorbed,8);assert.equal(r.result.health.hp,hp);assert.deepEqual(r.state.actors.a.living.health.injuries,[]);r=act(r.state,'heavy','practice');assert.equal(r.result.health.bodyAbsorbed,10);assert.equal(r.result.health.hp,hp-8);assert.equal(r.state.actors.a.living.health.injuries.length,1);r=act(r.state,'spell','practice');assert.equal(r.result.health.bodyAbsorbed,undefined);assert.equal(r.result.health.hp,hp-16);});
test('external force needs separate technique mastery and earned advancement before paid application',()=>{let s=goldenReady();reject(s,'external');reject(s,'study-intent');s=learn(s,'external');reject(s,'use-external','technique-capability','attempt');s=step(s,'external');assert.equal(rank(s),16);const v=s.martial.a.vital,r=act(s,'use-external','attempt');assert.equal(r.result.success,true);assert.equal(r.result.techniqueUse.technique,'external');assert.equal(r.state.martial.a.vital,v-3);assert.deepEqual(r.result.discovery.learned,['fact-success']);});
test('martial intent and manifestation require upper chamber and distinct mastery, preserve higher realm names',()=>{let s=advance(goldenReady(),'external');s=learn(s,'intent');s.martial.a.mc01.chambers.pop();reject(s,'intent');s=step(s,'upper');s=step(s,'intent');assert.equal(rank(s),17);reject(s,'manifestation');s=step(s,'fill');s=advance(s,'manifestation');assert.equal(rank(s),18);assert.equal(view(s,'a','player').martial.realm.next,'Martial Domain');const r=act(s,'use-manifestation','attempt');assert.equal(r.result.success,true);assert.equal(r.result.techniqueUse.vitalDelta,-5);});
test('failed embodiment spends force without granting physique; replay is exact',()=>{const s=physiqueReady();s.actors.a.attribute=10;s.actors.a.proficiency=0;s.targets.physique.martial.dc=20;const req=q(s,'physique'),r=resolve(s,req,'player');assert.equal(r.result.success,false);assert.equal(rank(r.state),13);assert.equal(r.state.martial.a.vital,s.martial.a.vital-5);assert.deepEqual(r.state.actors.a.living,s.actors.a.living);assert.deepEqual(resolve(r.state,req,'player'),{state:r.state,result:r.result});});
test('embodiment state and definitions reject skipped stages and incompatible techniques',()=>{let s=physiqueReady();s.martial.a.mc01.embodiment=['golden'];assert.throws(()=>validate(s),/embodiment state/);s=coreReady();const l=structuredClone(s.martialLaws.mc);l.mc01.embodiment.external.technique='intent';assert.equal(gm(s,{martialLaws:{bad:l}}).result.reason,'world-definition');});
test('advanced embodiment persists in bridge and higher realm access remains unavailable',()=>{let s=advance(goldenReady(true),'external');s=advance(s,'intent');s=step(s,'fill');s=learn(s,'manifestation');const request=q(s,'manifestation'),p=prepare({revision:'one',text:JSON.stringify(s)},request,'player');assert.equal(p.kind,'write');const n=decode(p.after,'disposable');assert.equal(rank(n),18);assert.deepEqual(reconcile({text:p.after},request,'player'),resolve(s,request,'player').result);const r=gm(n,{targets:{domain:{location:'yard',progress:0,martialAccess:{law:'mc',proofs:[],pathways:[],awake:true,realm:19}}}});assert.equal(r.result.status,'committed');reject(r.state,'domain','martial-capability','practice');});
test('each higher realm checks its own recovered lower bounds rather than only the previous rank',()=>{let s=step(physiqueReady(),'physique');for(const [k,m,g] of [['golden',156,264],['external',168,276],['intent',180,288],['manifestation',192,300]]){s=anatomy(s,216,360);s=step(s,'fill');if(k!=='golden')s=learn(s,k);const shortM=anatomy(structuredClone(s),m-1,g);reject(shortM,k);const shortG=anatomy(structuredClone(s),216,g-1);reject(shortG,k);s=step(s,k);}assert.equal(rank(s),18);});

const apex={domain:{cost:10,technique:'domain',activationCost:4,duration:10},soul:{cost:11,technique:'soul',resistance:8},heavenly:{cost:12,technique:'heavenly',hp:30,reserve:40},sovereignty:{cost:13,technique:'sovereignty',modifier:6},worldborne:{cost:14,technique:'worldborne',resistance:12},primordial:{cost:15,technique:'primordial',hp:60,reserve:80}};
const apexNames=Object.keys(apex);
const apexTechniques=Object.fromEntries(apexNames.map(k=>[k,{law:'mc',name:k,pathways:[root],sea:true,benchmark:2,vitalCost:3,modifier:5,applications:[k]}]));
function apexReady(current=false,earn=false){let s=coreReady(2,current,current);s=earn?earnAnatomy(s):anatomy(s,216,360);s=step(s,'physique');s=step(s,'golden');for(const k of stages.slice(2)){s=step(s,'fill');s=advance(s,k);}const targets={raiseDomain:t('raise-domain',{vitalCost:4})};for(const k of apexNames){targets[k]=t('advance-apex',{subject:k,vitalCost:apex[k].cost});targets['study-'+k]=t('study-technique',{subject:k,effort:2,vitalCost:3});targets['prove-'+k]=t('prove-technique',{subject:k,vitalCost:3});targets['use-'+k]={location:'yard',progress:0,context:{actorId:'a',description:'Apply '+k+' to a seal',dc:26,cost:0,seconds:1,uses:1,requiresKnowledge:[],successFacts:['fact-success']},martialUse:{law:'mc',technique:k,application:k}};}for(const [k,damageKind] of [['spiritHit','spiritual'],['realmHazard','environment']])targets[k]={location:'yard',progress:0,physical:{onSuccess:{damage:10,damageKind},onFailure:{damage:10,damageKind}}};const r=gm(s,{targets});assert.equal(r.result.status,'committed',r.result.detail);return r.state;}
function apexAdvance(s,k){s=step(s,'fill');return advance(s,k);}
function toSovereignty(current=false,earn=false){let s=apexReady(current,earn);for(const k of apexNames.slice(0,4))s=apexAdvance(s,k);return s;}
function worldReady(current=false,earn=false){let s=toSovereignty(current,earn);const r=gm(s,{entities:{yard:{kind:'realm',name:'Test realm',summary:'Isolated realm fixture',links:[]}}});assert.equal(r.result.status,'committed',r.result.detail);return apexAdvance(r.state,'worldborne');}
test('domain needs separate proof and activation; domain expires and cannot be used elsewhere',()=>{let s=apexReady();reject(s,'raiseDomain');reject(s,'study-soul');s=apexAdvance(s,'domain');assert.equal(rank(s),19);reject(s,'use-domain','domain-inactive','attempt');s=step(s,'raiseDomain');reject(s,'raiseDomain','domain-active');let r=act(s,'use-domain','attempt');assert.equal(r.result.success,true);assert.equal(r.result.techniqueUse.vitalDelta,-3);let n=structuredClone(s);n.time=n.martial.a.mc01.apex.field.until;reject(n,'use-domain','domain-inactive','attempt');n=structuredClone(s);n.actors.a.location='elsewhere';n.targets['use-domain'].location='elsewhere';reject(n,'use-domain','domain-inactive','attempt');n=structuredClone(s);n.targets['use-domain'].context.seconds=11;reject(n,'use-domain','domain-inactive','attempt');});
test('martial soul protects only against classified spiritual damage, then heavenly physique grows shared health',()=>{let s=apexAdvance(apexReady(),'domain');s=apexAdvance(s,'soul');assert.equal(rank(s),20);let r=act(s,'spiritHit','practice');assert.equal(r.result.health.apexAbsorbed,8);assert.equal(r.result.health.hp,s.actors.a.living.health.hp-2);s=r.state;const h=s.actors.a.living.health.maxHp,cap=view(s,'a','player').martial.capacity;s=apexAdvance(s,'heavenly');assert.equal(rank(s),21);assert.equal(s.actors.a.living.health.maxHp,h+30);assert.equal(s.actors.a.living.health.hp,h+28);assert.equal(view(s,'a','player').martial.capacity,cap+40);});
test('sovereignty application requires live domain and adds its configured authority modifier',()=>{let s=toSovereignty();assert.equal(rank(s),22);reject(s,'use-sovereignty','domain-inactive','attempt');s=step(s,'fill');s=step(s,'raiseDomain');const r=act(s,'use-sovereignty','attempt');assert.equal(r.result.techniqueUse.modifier,11);assert.equal(r.result.techniqueUse.vitalDelta,-3);});
test('worldborne adaptation requires established realm and protects only at the adapted location',()=>{let s=toSovereignty();s=step(s,'fill');s=learn(s,'worldborne');reject(s,'worldborne');s=worldReady();assert.equal(rank(s),23);assert.equal(s.martial.a.mc01.apex.adaptedRealm,'yard');let r=act(s,'realmHazard','practice');assert.equal(r.result.health.apexAbsorbed,10);let n=structuredClone(s);n.actors.a.location='elsewhere';n.targets.realmHazard.location='elsewhere';r=act(n,'realmHazard','practice');assert.equal(r.result.health.apexAbsorbed,undefined);assert.equal(r.result.health.hp,n.actors.a.living.health.hp-10);});
test('primordial physique requires full conventional refinement and cannot be awarded by elapsed time',()=>{let s=worldReady();s=step(s,'fill');s=learn(s,'primordial');reject(s,'primordial');for(const k of meridians)s.martial.a.depth.refined[k]=2;validate(s);const h=s.actors.a.living.health.maxHp,cap=view(s,'a','player').martial.capacity,v=s.martial.a.vital;s=step(s,'primordial');assert.equal(rank(s),24);assert.equal(view(s,'a','player').martial.realm.next,null);assert.equal(s.actors.a.living.health.maxHp,h+60);assert.equal(view(s,'a','player').martial.capacity,cap+80);assert.equal(s.martial.a.vital,v-15);reject(s,'primordial');});
test('apex state validation rejects skipped realms and fabricated adaptation',()=>{let s=apexAdvance(apexReady(),'domain');s.martial.a.mc01.apex.completed.push('heavenly');assert.throws(()=>validate(s),/apex state/);s=worldReady();s.martial.a.mc01.apex.adaptedRealm='fake';assert.throws(()=>validate(s),/apex world state/);});
test('apex advancement obeys recovered minima and spends force on failure without awarding a realm',()=>{let s=apexReady();s=step(s,'fill');s=learn(s,'domain');let n=anatomy(structuredClone(s),197,312);reject(n,'domain');n=anatomy(structuredClone(s),216,311);reject(n,'domain');s.actors.a.attribute=10;s.actors.a.proficiency=0;s.targets.domain.martial.dc=20;const req=q(s,'domain'),r=resolve(s,req,'player');assert.equal(r.result.status,'committed');assert.equal(r.result.success,false);assert.equal(rank(r.state),18);assert.equal(r.state.martial.a.vital,s.martial.a.vital-10);assert.deepEqual(resolve(r.state,req,'player'),{state:r.state,result:r.result});});
test('domain activation persists exactly once through bridge',()=>{const s=apexAdvance(apexReady(true),'domain'),request=q(s,'raiseDomain'),p=prepare({revision:'one',text:JSON.stringify(s)},request,'player');assert.equal(p.kind,'write');const n=decode(p.after,'disposable');assert.deepEqual(reconcile({text:p.after},request,'player'),resolve(s,request,'player').result);assert.equal(n.martial.a.mc01.apex.field.location,'yard');assert.deepEqual(resolve(n,request,'player').state,n);});

function architectureLaw(l){l.traits=martialHeritage().traits;for(const k of ['phoenix','nine','thousandfold'])l.traits[k]={learning:0,control:0,reserve:0,requires:['flesh']};l.traits.phoenix.gift={kind:'renewal',cost:3,realm:6,hp:8,cooldown:10};l.traits.nine.gift={kind:'chambers',cost:4,realm:6,count:6,reserve:7};for(const [k,g] of Object.entries(evolvedGifts))l.traits[k]={learning:0,control:0,reserve:0,requires:['flesh'],gift:{cost:3,realm:6,duration:20,...g}};return deepenSupremeLaw(deepenMartialLaw(l,{root,phoenix:'phoenix',nine:'nine',thousandfold:'thousandfold'}),{root,bindings:evolvedBindings});}
function architectureReady(heritage,current=false){let s=unified(false,heritage,current,current);for(const k of ['lower','sea','condense','core','fill','middle','upper'])s=step(s,k);const targets={repair:t('restore-structure',{subject:'phoenix',injury:'old',vitalCost:25}),repairWrong:t('restore-structure',{subject:'phoenix',injury:'wrong',vitalCost:25}),extraChamber:t('express-gift',{subject:'nine',vitalCost:4})};for(const [k,v] of Object.entries(s.martialLaws.mc.traits)){if(!v.architecture)continue;targets['awaken-'+k]=t('awaken-trait',{subject:k});for(const [i,b] of v.architecture.stages.entries())targets[k+'-'+(i+1)]=t('evolve-constitution',{subject:k,step:i+1,vitalCost:b.cost});}for(let i=1;i<=12;i++)targets['extra-'+i]=t('open-pathway',{subject:'thousandfold-branch-'+i,vitalCost:1});const r=gm(s,{targets});assert.equal(r.result.status,'committed',r.result.detail);return step(r.state,'fill');}
const awakenArchitecture=(s,k)=>{s=step(s,'awaken-'+k);return s.martial.a.vital<view(s,'a','player').martial.capacity?step(s,'fill'):s;};
test('divine mountain lattice grows actual health without granting realm or clearing injury and deficit',()=>{let s=architectureReady(['heritage-bone-divine']);reject(s,'heritage-bone-divine-1');s=awakenArchitecture(s,'heritage-bone-divine');s.actors.a.living.health.hp-=9;s.actors.a.living.health.injuries=[{id:'old',site:'arm',description:'Fracture'}];const h=s.actors.a.living.health.maxHp,v=s.martial.a.vital;s=step(s,'heritage-bone-divine-1');assert.equal(s.actors.a.living.health.maxHp,h+40);assert.equal(s.actors.a.living.health.hp,h+31);assert.equal(s.actors.a.living.health.injuries.length,1);assert.equal(s.martial.a.vital,v-15);assert.equal(rank(s),13);reject(s,'heritage-bone-divine-1');});
test('divine solar furnace forms permanent reserve without refilling it',()=>{let s=awakenArchitecture(architectureReady(['heritage-marrow-divine']),'heritage-marrow-divine');const cap=view(s,'a','player').martial.capacity,v=s.martial.a.vital;s=step(s,'heritage-marrow-divine-1');assert.equal(view(s,'a','player').martial.capacity,cap+60);assert.equal(s.martial.a.vital,v-20);});
test('Phoenix regeneration gains distinct structural reconstruction only through both anatomical transformations',()=>{let s=awakenArchitecture(architectureReady(['phoenix']),'phoenix');s.actors.a.living.health.hp-=10;s.actors.a.living.health.injuries=[{id:'old',site:'arm',description:'Fracture',blocks:['grip']},{id:'wrong',site:'soul',description:'Spiritual injury'}];reject(s,'phoenix-2');reject(s,'repair');s=step(s,'phoenix-1');reject(s,'repair');s=step(step(s,'fill'),'phoenix-2');s=step(s,'fill');const h=s.actors.a.living.health.hp,v=s.martial.a.vital;reject(s,'repairWrong');s=step(s,'repair');assert.equal(s.actors.a.living.health.hp,h);assert.equal(s.martial.a.vital,v-25);assert.deepEqual(s.actors.a.living.health.injuries.map(i=>i.id),['wrong']);reject(s,'repair','injury-absent');});
test('Nine-Sea Confluence requires all six additional chambers and three conventional chambers',()=>{let s=awakenArchitecture(architectureReady(['nine']),'nine');reject(s,'nine-1');for(let i=0;i<6;i++)s=step(s,'extraChamber');const n=structuredClone(s);n.martial.a.mc01.chambers.pop();reject(n,'nine-1');s=step(s,'fill');const cap=view(s,'a','player').martial.capacity;s=step(s,'nine-1');assert.equal(view(s,'a','player').martial.capacity,cap+180);assert.equal(rank(s),13);});
test('Thousandfold architecture unlocks new pathways in stages without changing conventional counts',()=>{let s=awakenArchitecture(architectureReady(['thousandfold']),'thousandfold');reject(s,'extra-1');s=step(s,'thousandfold-1');s=step(s,'extra-1');reject(s,'extra-5');s=step(step(s,'fill'),'thousandfold-2');s=step(s,'extra-5');assert.equal(view(s,'a','player').martial.anatomy.meridians,3);assert.equal(rank(s),13);const n=structuredClone(s);n.martial.a.architecture.thousandfold=1;assert.throws(()=>validate(n),/invalid opened pathway/);});
test('constitutional circulation reduces actual compatible technique expenditure but never makes it free',()=>{let s=awakenArchitecture(architectureReady(['heritage-breath-heavenly']),'heritage-breath-heavenly');s=step(s,'heritage-breath-heavenly-1');const targets={study:t('study-technique',{subject:'wave',effort:2,vitalCost:5}),prove:t('prove-technique',{subject:'wave',vitalCost:5}),use:{location:'yard',progress:0,context:{actorId:'a',description:'Move seal',dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},martialUse:{law:'mc',technique:'wave',application:'projection'}}};const r=gm(s,{targets,martialTechniques:{wave:{law:'mc',name:'Wave',pathways:[root],sea:true,benchmark:2,vitalCost:5,modifier:1,applications:['projection']}}});assert.equal(r.result.status,'committed',r.result.detail);s=step(step(step(r.state,'fill'),'study'),'prove');const v=s.martial.a.vital,result=act(s,'use','attempt');assert.equal(result.result.success,true);assert.equal(result.result.techniqueUse.vitalDelta,-3);assert.equal(result.state.martial.a.vital,v-3);});
test('architecture failed proof consumes force and successful evolution is persisted exactly once',()=>{const s=awakenArchitecture(architectureReady(['phoenix'],true),'phoenix'),n=structuredClone(s);n.actors.a.attribute=10;n.actors.a.proficiency=0;n.targets['phoenix-1'].martial.dc=20;const r=act(n,'phoenix-1');assert.equal(r.result.success,false);assert.equal(r.state.martial.a.vital,n.martial.a.vital-25);assert.equal(r.state.martial.a.architecture,undefined);const request=q(s,'phoenix-1'),p=prepare({revision:'one',text:JSON.stringify(s)},request,'player');assert.equal(p.kind,'write');const after=decode(p.after,'disposable');assert.equal(after.martial.a.architecture.phoenix,1);assert.deepEqual(reconcile({text:p.after},request,'player'),resolve(s,request,'player').result);assert.deepEqual(resolve(after,request,'player').state,after);});
test('Nine-Sea circulation is broader than Heavenly Breath, discounts do not stack and cost remains positive',()=>{let s=awakenArchitecture(architectureReady(['nine','heritage-breath-heavenly']),'nine');for(let i=0;i<6;i++)s=step(s,'extraChamber');s=step(step(s,'fill'),'nine-1');s=awakenArchitecture(s,'heritage-breath-heavenly');s=step(s,'heritage-breath-heavenly-1');const l=s.martialLaws.mc,m=s.martial.a;assert.equal(architectureTechniqueCost(l,m,'projection',12),4);assert.equal(architectureTechniqueCost(l,m,'intent',5),1);assert.equal(architectureTechniqueCost(l,m,'unrelated',12),12);});
test('architecture definitions and earned state reject invalid prerequisites and unearned structure',()=>{let s=architectureReady(['phoenix']);s.martial.a.architecture={phoenix:1};assert.throws(()=>validate(s),/constitution architecture state/);s=awakenArchitecture(architectureReady(['phoenix']),'phoenix');const l=structuredClone(s.martialLaws.mc);l.traits.phoenix.architecture.stages[0].refined=['missing'];assert.equal(gm(s,{martialLaws:{invalid:l}}).result.reason,'world-definition');s.martial.a.architecture={phoenix:3};assert.throws(()=>validate(s),/constitution architecture state/);});

const evolvedGifts={war:{kind:'war-furnace',limit:8},titan:{kind:'titan-load',load:1000},eyes:{kind:'origin-sight'},void:{kind:'void-mantle',capacity:12},weapon:{kind:'weapon-resonance',practice:10},adaptive:{kind:'adaptive-body',resistance:6},unbroken:{kind:'integrity',limit:12}};
const evolvedBindings={'endless-furnace':'war','world-bearing-frame':'titan','origin-perception':'eyes','void-assimilation':'void','weapon-memory':'weapon','persistent-adaptation':'adaptive','unbroken-law':'unbroken'};
function evolvedReady(k,current=false){let s=awakenArchitecture(architectureReady([k],current),k);const targets={activate:t('express-gift',{subject:k,vitalCost:3})};for(const [name,damageKind] of [['hit','kinetic'],['spell','magical'],['hazard','environment'],['spirit','spiritual']])targets[name]={location:'yard',progress:0,physical:{onSuccess:{damage:8,damageKind,injury:{site:'arm',description:'Impact'}},onFailure:{damage:8,damageKind,injury:{site:'arm',description:'Impact'}}}};const r=gm(s,{targets});assert.equal(r.result.status,'committed',r.result.detail);return r.state;}
const evolve=(s,k)=>step(step(step(s,k+'-1'),'fill'),k+'-2');
test('Endless War Furnace reacts repeatedly to surviving kinetic and magical damage without activation',()=>{let s=evolvedReady('war');s=step(s,'war-1');let r=act(s,'hit','practice');assert.equal(r.result.health.supremeReactions,undefined);s=evolve(evolvedReady('war'),'war');const v=s.martial.a.vital;for(const k of ['hit','spell']){r=act(s,k,'practice');assert.equal(r.result.health.supremeReactions[0].vitalDelta,8);s=r.state;}assert.equal(s.martial.a.vital,v+16);});
function evolvedAccessReady(k){let s=evolvedReady(k);const target={location:'yard',progress:0,context:{actorId:'a',description:'Apply native law',dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:k==='eyes'?['fact-observed']:[],successFacts:k==='eyes'?['fact-analysis']:[]},martialAccess:{law:'mc',proofs:[],pathways:[],awake:true,supreme:{trait:k,evolved:true,...(k==='titan'?{load:900}:{})}}};const r=gm(s,{targets:{invoke:target},entities:{manual:{kind:'manual',name:'Form',summary:'Observed form',links:[]}},facts:{'fact-observed':{entityId:'manual',text:'Observed form',kind:'fact',discovery:'narrative'},'fact-analysis':{entityId:'manual',text:'Analysed form',kind:'fact',discovery:'resolved'}}});assert.equal(r.result.status,'committed',r.result.detail);return r.state;}
test('World-Bearing Frame grants paid direct load capability only after completed evolution',()=>{let s=evolvedAccessReady('titan');reject(s,'invoke','martial-capability','attempt');s=evolve(s,'titan');const v=s.martial.a.vital,r=act(s,'invoke','attempt');assert.equal(r.result.success,true);assert.equal(r.result.techniqueUse.vitalDelta,-3);assert.equal(r.state.martial.a.vital,v-3);});
test('Origin Perception still requires observed knowledge and paid actual resolution',()=>{let s=evolve(evolvedAccessReady('eyes'),'eyes');reject(s,'invoke','capability','attempt');const r=resolve(s,{requestId:'observe',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-observed']}},'gm');assert.equal(r.result.status,'committed');const n=act(r.state,'invoke','attempt');assert.equal(n.result.success,true);assert.deepEqual(n.result.discovery.learned,['fact-analysis']);assert.equal(n.result.techniqueUse.vitalDelta,-3);});
test('Void Assimilation converts only magic actually absorbed by its own finite mantle',()=>{let s=evolve(evolvedReady('void'),'void');s=step(s,'activate');const v=s.martial.a.vital,r=act(s,'spell','practice');assert.equal(r.result.health.supremeReactions[0].vitalDelta,8);assert.equal(r.state.martial.a.vital,v+8);assert.equal(r.state.martial.a.gifts.void.remaining,4);});
test('Myriad Weapon Memory transfers practice on first study of a compatible technique without activation',()=>{let s=evolve(evolvedReady('weapon'),'weapon');const techs=Object.fromEntries(['sword','blade','spear'].map(k=>[k,{law:'mc',name:k,pathways:[root],sea:true,benchmark:20,vitalCost:1,modifier:1,applications:[k==='spear'?'thrust':'cut']}]));const targets={};for(const k of Object.keys(techs)){targets['study-'+k]=t('study-technique',{subject:k,effort:1,vitalCost:1});targets['prove-'+k]=t('prove-technique',{subject:k,vitalCost:1});}const r=gm(s,{martialTechniques:techs,targets});assert.equal(r.result.status,'committed',r.result.detail);s=step(r.state,'fill');for(let i=0;i<20;i++)s=step(s,'study-sword');s=step(s,'prove-sword');s=step(s,'study-spear');assert.equal(s.martial.a.depth.techniques.spear.practice,1);s=step(s,'study-blade');assert.equal(s.martial.a.depth.techniques.blade.practice,11);s=step(s,'study-blade');assert.equal(s.martial.a.depth.techniques.blade.practice,12);reject(s,'prove-blade');});
test('Ever-Adapting Body preserves actual learned adaptation beyond expiry at a force cost',()=>{let s=evolve(evolvedReady('adaptive'),'adaptive');s=step(s,'activate');s=step(s,'hazard','practice');s.time=s.martial.a.gifts.adaptive.until+1;const v=s.martial.a.vital,r=act(s,'hazard','practice');assert.equal(r.result.health.supremeProtection[0].absorbed,6);assert.equal(r.state.martial.a.vital,v-6);s=step(r.state,'activate');assert.equal(s.martial.a.gifts.adaptive.adapted,'environment');const n=act(s,'spirit','practice');assert.equal(n.result.health.supremeProtection,undefined);});
test('Law of Unbroken Form automatically pays force to preserve structure, not health',()=>{let s=evolve(evolvedReady('unbroken'),'unbroken');const v=s.martial.a.vital,h=s.actors.a.living.health.hp,r=act(s,'hit','practice');assert.equal(r.result.health.injuryPreventedBy,'unbroken');assert.equal(r.result.health.integrityVitalDelta,-3);assert.equal(r.state.martial.a.vital,v-3);assert.equal(r.result.health.hp,h-8);const n=structuredClone(r.state);n.martial.a.vital=0;assert.equal(act(n,'hit','practice').result.health.injuryPreventedBy,undefined);});
test('final Supreme architecture is persisted and cannot be bound to an incompatible gift',()=>{let s=evolvedReady('war',true);s=step(step(s,'war-1'),'fill');const request=q(s,'war-2'),p=prepare({revision:'one',text:JSON.stringify(s)},request,'player');assert.equal(p.kind,'write');const n=decode(p.after,'disposable');assert.equal(view(n,'a','player').martial.constitutionArchitecture[0].law,'endless-furnace');assert.deepEqual(reconcile({text:p.after},request,'player'),resolve(s,request,'player').result);const l=structuredClone(s.martialLaws.mc);l.traits.war.architecture.law='void-assimilation';assert.equal(gm(s,{martialLaws:{bad:l}}).result.reason,'world-definition');});

import {withMartialRefinement} from './martial-refinement.mjs';
test('attained Vital Core practitioner repairs one meridian injury through a paid native action',()=>{
 let s=coreReady(2);s.martialLaws.mc=withMartialRefinement(s.martialLaws.mc);
 s.actors.a.living.health.injuries.push({id:'fracture',site:'meridian',description:'Damaged meridian'});
 s.targets.repairMeridian=t('restore-meridian',{subject:'fracture',cost:4,vitalCost:12,seconds:8});
 s=step(s,'fill');const before=s.martial.a.vital,hp=s.actors.a.living.health.hp,rankBefore=rank(s);
 s=step(s,'repairMeridian');assert.equal(s.martial.a.vital,before-12);assert.equal(s.actors.a.living.health.hp,hp);assert.equal(s.actors.a.living.health.injuries.length,0);assert.equal(rank(s),rankBefore);
 assert.equal(act(s,'repairMeridian').result.reason,'martial-capability');
});

import {candidateRunicLaw} from './runic.mjs';
import {withRunicIdentity} from './runic-identity.mjs';
import {withRunicRefinement} from './runic-refinement.mjs';
test('attained Martial anatomy resists kinetic harm without absorbing an independently mastered Runic magical discharge',()=>{
 let s=anatomy(coreReady(2),216,360);s=step(step(s,'physique'),'golden');s=advance(s,'external');
 s.martialLaws.mc=withMartialRefinement(s.martialLaws.mc);s.actors.a.attribute=10;
 s.actors.b={controller:'defender',location:'yard',mana:1000,attribute:200,proficiency:0,knowledge:[],living:ordinaryHuman('Artificer')};
 const l=candidateRunicLaw(2);l.materials={plate:{tolerance:20,durability:20,families:['thermal']}};l.cores={};
 const refined=withRunicRefinement(withRunicIdentity(l));
 const ctx={actorId:'b',description:'Native application',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]};
 const use={location:'yard',progress:0,context:{...ctx},runicUse:{site:'inscription',application:'warm'}};
 const r=gm(s,{items:{plate:{name:'Metal plate',kind:'material'}},stocks:{b:{},supplier:{plate:2}},entities:{supplier:{kind:'object',name:'Supply depot',summary:'Training materials',links:[]},inscription:{kind:'object',name:'Inscription',summary:'Training rune',links:[]}},runicLaws:{ra:refined},runicPatterns:{pattern:{law:'ra',name:'Thermal pattern',glyphs:['thermal-warm'],material:'plate'}},runicSites:{inscription:{location:'yard',pattern:'pattern'}},runicEnroll:{b:{law:'ra',talent:'F',focus:'glyph-comprehension'}},targets:{proveRune:use,gatherPlate:{location:'yard',progress:0,goods:{kind:'gather',item:'plate',vendor:'supplier',quantity:2,price:0,cost:0,seconds:1,dc:0,uses:1}}}});
 assert.equal(r.result.status,'committed',r.result.detail);s=r.state;
 const b=(id,intent='attempt')=>resolve(s,{...q(s,id,intent),actorId:'b'},'defender');
 function train(kind,subject){s.targets.runeTrain={location:'yard',progress:0,runic:{law:'ra',kind,subject,seconds:2,dc:1}};const out=b('runeTrain','cultivate-runic');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);s=out.state;validate(s);}
 const gather=b('gatherPlate','gather');assert.equal(gather.result.status,'committed',JSON.stringify(gather.result));s=gather.state;validate(s);
 while((s.runic.b.study['thermal-warm']??0)<refined.glyphs['thermal-warm'].study)train('study-glyph','thermal-warm');
 train('draft-pattern','pattern');while(s.runic.b.patterns.pattern<refined.mastery)train('practice-pattern','pattern');train('inscribe','inscription');
 const proof=b('proveRune');assert.equal(proof.result.success,true);s=proof.state;validate(s);
 train('advance-order',1);
 const strike={...structuredClone(use),combat:{kind:'strike',opponent:'a',damage:10,damageKind:'magical',scaling:'native'}};
 s.targets.runeStrike=strike;
 s.targets.kinetic={location:'yard',progress:0,context:{...ctx,cost:1},combat:{kind:'strike',opponent:'a',damage:10,damageKind:'kinetic'}};
 const hp=s.actors.a.living.health.hp,vital=s.martial.a.vital;
 const physical=b('kinetic');assert.equal(physical.result.status,'committed',JSON.stringify(physical.result));assert.equal(physical.result.combat.damage,0);assert.equal(physical.state.actors.a.living.health.hp,hp);
 const artifact=s.runicArtifacts.inscription;
 const magical=b('runeStrike');assert.equal(magical.result.status,'committed',JSON.stringify(magical.result));assert.equal(magical.result.success,true);validate(magical.state);
 assert.ok(magical.result.combat.damage>0);assert.equal(magical.result.combat.offense.system,'runic');assert.equal(magical.result.combat.impact.nativeAbsorbed,0);
 assert.equal(magical.state.martial.a.vital,vital);assert.equal(magical.state.actors.a.living.health.hp,hp-magical.result.combat.damage);
 assert.ok(magical.state.runicArtifacts.inscription.integrity<artifact.integrity);assert.ok(magical.state.actors.b.mana<s.actors.b.mana);
});


test('earned Vital Core martial peers can deliberately suppress bodily output without losing their anatomy or spending Vital Force',async ctx=>{
 const {inspectComposition}=await import('./gameplay.mjs');
 const {embodiedCapability}=await import('./native-durability.mjs');
 let s=coreReady(true,true,true);s.actors.a.living.health.stamina=s.actors.a.living.health.maxStamina;assert.ok(s.actors.a.living.health.maxHp>300);assert.ok(s.actors.a.living.health.maxStamina>100);
 s.actors.a.attribute=80;s.actors.a.mana=0;s.martial.a.vital=0;
 s.actors.b={...structuredClone(s.actors.a),controller:'defender'};s.actors.b.living.name='Peer';s.martial.b=structuredClone(s.martial.a);
 s.actors.c={controller:'mortal',location:'yard',mana:0,attribute:10,proficiency:0,knowledge:[],living:ordinaryHuman('Mortal')};
 const target=(actorId,opponent)=>({location:'yard',progress:0,context:{actorId,description:'Known partner',dc:1,cost:1,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent,damage:10,damageKind:'kinetic',repeatable:true}});
 s.targets.peerA=target('a','b');s.targets.peerB=target('b','a');s.targets.mortalA=target('a','c');validate(s);
 const force=embodiedCapability(s,'a').force;assert.equal(rank(s),13);assert.ok(force>=8);
 const inspect=(state,id,opponent,cap)=>inspectComposition({text:JSON.stringify(state)},state.campaignId,state.actors[id].controller,id,{unarmed:{opponent,tempo:'committed',...(cap===undefined?{}:{forceCap:cap})}});
 const weak=inspect(s,'a','c',1),full=inspect(s,'a','c');assert.ok(weak.ready&&full.ready);assert.equal(weak.controlledForce.output,12);assert.equal(weak.expenditure[0].amount,5);assert.ok(full.expenditure[0].amount>5);
 for(const cap of [0,-1,1.5])assert.equal(inspect(s,'a','c',cap).ready,false);
 const action=(state,id,opponent,cap)=>{const p=inspect(state,id,opponent,cap);assert.ok(p.ready,JSON.stringify(p));const req={...q(state,p.targetId,'attempt'),actorId:id,inputs:p.inputs};const out=resolve(state,req,state.actors[id].controller);assert.equal(out.result.status,'committed',JSON.stringify(out.result));validate(out.state);assert.deepEqual(resolve(out.state,req,state.actors[id].controller),out);return out;};
 const mild=action(s,'a','c',1),hard=action(s,'a','c',force*2);
 assert.equal(mild.result.combat.damage,12);assert.equal(hard.result.combat.damage,100);assert.equal(hard.result.combat.controlledForce.expressed,force);
 assert.equal(mild.state.actors.a.living.health.stamina,s.actors.a.living.health.stamina-5);assert.equal(mild.state.martial.a.vital,0);assert.equal(embodiedCapability(mild.state,'a').force,force);
 const before=s.actors.b.living.health.hp,softPeer=action(s,'a','b',1);assert.equal(softPeer.result.combat.damage,0);assert.equal(softPeer.state.actors.b.living.health.hp,before);
 let damage=0,hits=0;const start=s.time;
 for(let i=0;i<4;i++){
  const id=i%2?'b':'a',other=id==='a'?'b':'a',out=action(s,id,other,force);
  assert.equal(out.result.manaDelta,0);assert.equal(out.state.martial[id].vital,0);
  assert.equal(out.state.actors[other].living.health.hp,s.actors[other].living.health.hp-out.result.combat.damage);
  damage+=out.result.combat.damage;hits+=Number(out.result.combat.hit);s=out.state;
 }
 assert.ok(hits>0&&damage>0);assert.equal(s.time-start,20);assert.ok(s.actors.a.living.health.hp>0&&s.actors.b.living.health.hp>0);
 ctx.diagnostic('Vital Core controlled combat '+JSON.stringify({force,mortalModerated:mild.result.combat.damage,mortalFull:hard.result.combat.damage,peerModerated:softPeer.result.combat.damage,damage,hits,elapsed:s.time-start,stamina:{a:s.actors.a.living.health.stamina,b:s.actors.b.living.health.stamina}}));
});


test('completed Phoenix regenerative anatomy enhances resting vitality without waiving paid reconstruction',async()=>{
 const {embodiedVitality}=await import('./native-durability.mjs');
 // Disposable attained fixture, using actual expressed and evolved
 // architecture; the new rule only selects the recovery policy here.
 let s=architectureReady(['phoenix']);s.embodiedAscension=true;
 const baseline=embodiedVitality(s,'a').recoveryPerHour;
 assert.ok(baseline>0);s=awakenArchitecture(s,'phoenix');assert.equal(embodiedVitality(s,'a').recoveryPerHour,baseline);
 s=step(s,'phoenix-1');assert.equal(embodiedVitality(s,'a').recoveryPerHour,baseline);
 s=step(step(s,'fill'),'phoenix-2');s=step(s,'fill');assert.equal(embodiedVitality(s,'a').recoveryPerHour,baseline+6);
 s.actors.a.living.health.hp-=30;s.actors.a.living.health.injuries.push({id:'old',site:'arm',description:'Fracture',blocks:['grip']});
 s.targets.repose={location:'yard',progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}};
 const vital=s.martial.a.vital,old=s.actors.a.living.health.hp,out=act(s,'repose','rest');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.ok(out.result.health.hpDelta>0);assert.equal(out.state.actors.a.living.health.hp,old+out.result.health.hpDelta);
 assert.equal(out.state.martial.a.vital,vital);assert.ok(out.state.actors.a.living.health.injuries.some(x=>x.id==='old'));validate(out.state);
 s=step(out.state,'repair');assert.equal(s.martial.a.vital,vital-25);assert.ok(!s.actors.a.living.health.injuries.some(x=>x.id==='old'));
});


test('earned Martial core funds a bounded extraordinary load through native reinforce without altering permanent force',async()=>{
 const {embodiedCapability}=await import('./native-durability.mjs');
 let s=coreReady(true,true);s.embodiedAscension=true;s=step(s,'fill');s.actors.a.mana=0;s.actors.a.attribute=80;
 const body=embodiedCapability(s,'a'),v=s.martial.a.vital;assert.equal(body.force,16);assert.equal(body.loadKg,1175);
 const load=body.loadKg+100,feat={loadKg:load,stamina:5};
 s.targets.unfunded={location:'yard',progress:0,context:{actorId:'a',description:'Raise obstruction without reinforcement',dc:1,cost:1,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},physical:{feat}};
 s.targets.funded={...t('reinforce',{seconds:5,vitalCost:4}),physical:{feat}};
 validate(s);assert.equal(act(s,'unfunded','attempt').result.reason,'embodied-capability');
 const empty=structuredClone(s);empty.martial.a.vital=0;assert.equal(act(empty,'funded').result.reason,'vital-force');
 const req=q(s,'funded'),out=resolve(s,req,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(out.state.martial.a.vital,v-4);assert.equal(out.result.staminaDelta,-5);assert.equal(out.result.manaDelta,0);assert.equal(out.result.embodiedFeat.reinforcement.addedLoadKg,200);assert.equal(out.state.targets.funded.progress,1);assert.equal(out.state.time-s.time,5);assert.deepEqual(embodiedCapability(out.state,'a'),body);assert.deepEqual(resolve(out.state,req,'player'),out);validate(out.state);
});


test('earned proven Martial reinforcement funds one contact or movement and existing native counter, without changing innate capacity',async()=>{
 const {embodiedCapability}=await import('./native-durability.mjs');
 let s=coreReady(true,true);s.embodiedAscension=true;s.actors.a.attribute=80;s=step(s,'fill');
 const def={law:'mc',name:'Circulating reinforcement',pathways:[root],sea:true,benchmark:2,vitalCost:4,modifier:1,applications:['reinforcement']};
 const targets={studyBody:t('study-technique',{subject:'body-flow',effort:2,vitalCost:4}),proveBody:t('prove-technique',{subject:'body-flow',vitalCost:4})};
 const g=gm(s,{martialTechniques:{'body-flow':def},targets});assert.equal(g.result.status,'committed',JSON.stringify(g.result));s=g.state;
 s=step(s,'studyBody');s=step(s,'proveBody');s=step(s,'fill');
 s.actors.b={...structuredClone(s.actors.a),controller:'defender'};s.actors.b.living.name='Peer';s.martial.b=structuredClone(s.martial.a);
 s.actors.a.combatCoordinates={location:'yard',x:0,y:0};s.actors.b.combatCoordinates={location:'yard',x:1,y:0};
 const body=embodiedCapability(s,'a'),vital=s.martial.a.vital;
 const use={law:'mc',technique:'body-flow',application:'reinforcement'};
 const make=(actorId,combat,paid=false,seconds=5)=>({location:'yard',progress:0,context:{actorId,description:'Local physical action',dc:1,cost:1,seconds,uses:1,requiresKnowledge:[],successFacts:[]},combat:{...combat,repeatable:true},...(paid?{martialUse:use}:{})});
 const blow={kind:'strike',opponent:'b',damage:12,damageKind:'kinetic',requires:['grip','movement']};
 s.targets.normal=make('a',blow);s.targets.reinforced=make('a',{...blow,reinforcement:true},true);
 s.targets.nativeBlow=make('a',{...blow,scaling:'native'},true);
 s.targets.nativeRange=make('a',{...blow,scaling:'native',reach:10},true);
 const move={kind:'reposition',from:{x:0,y:0},to:{x:60,y:0},requires:['movement']};
 s.targets.walk=make('a',move,false,1);s.targets.dash=make('a',{...move,reinforcement:true},true,1);
 s.targets.counter=make('b',{kind:'guard',mode:'counter',against:'kinetic',scaling:'native'},true,2);
 s.targets.sustainA=make('a',{kind:'reinforce',reinforcement:true,requires:['movement','reinforcement']},true,2);
 s.targets.sustainB=make('b',{kind:'reinforce',reinforcement:true,requires:['movement','reinforcement']},true,2);
 validate(s);const bad=structuredClone(s);delete bad.targets.reinforced.martialUse;assert.throws(()=>validate(bad),/invalid combat strike/);
 const empty=structuredClone(s);empty.martial.a.vital=0;assert.equal(act(empty,'reinforced','attempt').result.reason,'vital-force');
 const known=view(s,'a','player').combatOptions,ordinary=known.find(x=>x.targetId==='normal'),paid=known.find(x=>x.targetId==='reinforced');
 assert.ok(ordinary.ready&&paid.ready);assert.equal(paid.delivery.amount,ordinary.delivery.amount+48);assert.equal(paid.reinforcement.vitalCost,4);
 // The native strike delivers the same attained bodily carrier plus its
 // separately paid technique. It cannot be used as a cheap ordinary blow.
 const native=view(s,'a','player').combatOptions.find(x=>x.targetId==='nativeBlow');
 assert.ok(native.ready,JSON.stringify(native));assert.ok(native.delivery.amount>ordinary.delivery.amount);
 // The same earned Martial motor coordination follows a comparable peer
 // whether the carrier is an ordinary blow or a funded contact technique.
 assert.equal(native.dc,ordinary.dc);
 const ranged=view(s,'a','player').combatOptions.find(x=>x.targetId==='nativeRange');assert.ok(ranged.ready,JSON.stringify(ranged));assert.equal(native.delivery.amount-ranged.delivery.amount,12*(body.force-1));assert.equal(ranged.expenditure.find(x=>x.resource==='stamina').amount,5);
 assert.equal(native.expenditure.find(x=>x.resource==='stamina').amount,ordinary.expenditure.find(x=>x.resource==='stamina').amount);
 const nativeReq=q(s,'nativeBlow','attempt'),nativeOut=resolve(s,nativeReq,'player');
 assert.equal(nativeOut.result.status,'committed',JSON.stringify(nativeOut.result));assert.equal(nativeOut.result.success,true);
 assert.equal(nativeOut.state.martial.a.vital,vital-4);assert.equal(nativeOut.result.staminaDelta,-ordinary.expenditure.find(x=>x.resource==='stamina').amount);
 assert.equal(nativeOut.result.combat.offense.potentialDamage,native.delivery.amount);
 assert.deepEqual(embodiedCapability(nativeOut.state,'a'),body);assert.deepEqual(resolve(nativeOut.state,nativeReq,'player'),nativeOut);validate(nativeOut.state);
 // One local sweep carries the same paid native output and bodily effort
 // as the single contact, split among the original footprint. Reuse this
 // earned trajectory and an independently owned disposable peer.
 const sweep=structuredClone(s);
 sweep.actors.c={...structuredClone(sweep.actors.b),controller:'other-defender'};
 sweep.actors.c.living.name='Second Peer';sweep.actors.c.combatCoordinates={location:'yard',x:0,y:1};
 sweep.martial.c=structuredClone(sweep.martial.b);
 sweep.targets.sweep=make('a',{kind:'area',opponents:['b','c'],damage:12,damageKind:'kinetic',scaling:'native',tempo:'committed',reach:2,requires:['grip','movement']},true);
 validate(sweep);
 const exhausted=structuredClone(sweep);exhausted.actors.a.living.health.stamina=ordinary.expenditure.find(x=>x.resource==='stamina').amount-1;
 assert.equal(act(exhausted,'sweep','attempt').result.reason,'stamina');
 const sweepRequest=q(sweep,'sweep','attempt'),swept=resolve(sweep,sweepRequest,'player');
 assert.equal(swept.result.status,'committed',JSON.stringify(swept.result));assert.equal(swept.result.success,true);
 assert.equal(swept.result.combat.offense.potentialDamage,native.delivery.amount);
 assert.equal(swept.result.combat.bodilyForce,body.force);assert.equal(swept.result.staminaDelta,nativeOut.result.staminaDelta);
 assert.equal(swept.state.martial.a.vital,vital-4);assert.equal(swept.state.actors.a.living.health.stamina,sweep.actors.a.living.health.stamina+nativeOut.result.staminaDelta);
 assert.equal(swept.result.combat.impacts.length,2);
 for(const hit of swept.result.combat.impacts)assert.equal(swept.state.actors[hit.opponent].living.health.hp,sweep.actors[hit.opponent].living.health.hp-hit.damage);
 assert.ok(swept.result.combat.impacts.reduce((n,x)=>n+x.damage,0)<=native.delivery.amount);
 const absent=structuredClone(sweep);absent.actors.c.location='annex';delete absent.actors.c.combatCoordinates;
 const partial=act(absent,'sweep','attempt');assert.equal(partial.result.status,'committed',JSON.stringify(partial.result));assert.equal(partial.result.combat.impacts.length,1);
 assert.equal(partial.result.combat.offense.potentialDamage,native.delivery.amount);assert.equal(partial.result.combat.impacts[0].damage,swept.result.combat.impacts[0].damage);
 assert.equal(partial.result.staminaDelta,nativeOut.result.staminaDelta);
 validate(swept.state);assert.deepEqual(resolve(swept.state,sweepRequest,'player'),swept);
 assert.equal(act(empty,'nativeBlow','attempt').result.reason,'vital-force');
 const tired=structuredClone(s);tired.actors.a.living.health.stamina=1;assert.equal(act(tired,'nativeBlow','attempt').result.reason,'stamina');
 const req=q(s,'reinforced','attempt'),out=resolve(s,req,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.state.martial.a.vital,vital-4);assert.equal(out.result.combat.reinforcement.addedForce,4);assert.deepEqual(embodiedCapability(out.state,'a'),body);assert.deepEqual(resolve(out.state,req,'player'),out);
 const walk=act(s,'walk','attempt'),dash=act(s,'dash','attempt');assert.equal(dash.result.status,'committed',JSON.stringify(dash.result));assert.ok(dash.result.elapsed<walk.result.elapsed);assert.equal(dash.state.martial.a.vital,vital-4);assert.equal(dash.state.actors.a.combatCoordinates.x,60);assert.deepEqual(embodiedCapability(dash.state,'a'),body);validate(dash.state);
 const guard=resolve(s,{...q(s,'counter','attempt'),actorId:'b'},'defender');assert.equal(guard.result.status,'committed',JSON.stringify(guard.result));assert.equal(guard.result.success,true);assert.equal(guard.state.martial.b.vital,vital-4);assert.equal(guard.result.combat.counter.system,'martial');
 const guarded=act(guard.state,'reinforced','attempt');assert.equal(guarded.result.status,'committed',JSON.stringify(guarded.result));assert.equal(guarded.state.martial.a.vital,vital-4);assert.equal(guarded.state.martial.b.vital,vital-4);assert.equal(guarded.state.actors.b.combatGuard,undefined);validate(guarded.state);
 // Prepay a bounded duration, then use the ordinary contact and movement
 // owners repeatedly without paying for the same effect twice.
 const activation=act(s,'sustainA','attempt');assert.equal(activation.result.status,'committed',JSON.stringify(activation.result));assert.equal(activation.result.success,true);
 assert.equal(activation.state.martial.a.vital,vital-12);assert.equal(activation.result.staminaDelta,-5);assert.equal(activation.result.combat.until,activation.state.time+12);
 let active=activation.state;validate(active);assert.deepEqual(embodiedCapability(active,'a'),body);
 assert.equal(view(active,'a','player').combatReinforcement.prepaid,true);
 assert.equal(act(active,'sustainA','attempt').result.reason,'combat-reinforcement-active');
 assert.equal(act(active,'reinforced','attempt').result.reason,'combat-reinforcement-active');
 const forged=structuredClone(active);forged.actors.a.combatReinforcement.effect.addedForce++;assert.throws(()=>validate(forged),/reinforcement evidence/);
 const low=structuredClone(s);low.martial.a.vital=4;assert.equal(act(low,'sustainA','attempt').result.reason,'vital-force');
 const prepaidMove=act(active,'walk','attempt');assert.equal(prepaidMove.result.status,'committed',JSON.stringify(prepaidMove.result));assert.ok(prepaidMove.result.elapsed<walk.result.elapsed);assert.equal(prepaidMove.state.martial.a.vital,vital-12);
 for(let i=0;i<2;i++){
  const strike=act(active,'normal','attempt');assert.equal(strike.result.status,'committed',JSON.stringify(strike.result));assert.equal(strike.result.combat.reinforcement.prepaid,true);assert.equal(strike.state.martial.a.vital,vital-12);active=strike.state;validate(active);
 }
 const late=act(active,'normal','attempt');assert.equal(late.result.status,'committed',JSON.stringify(late.result));assert.equal(late.result.combat.reinforcement,undefined);assert.equal(late.state.actors.a.combatReinforcement,undefined);assert.equal(late.state.martial.a.vital,vital-12);
 const defensive=resolve(s,{...q(s,'sustainB','attempt'),actorId:'b'},'defender');assert.equal(defensive.result.success,true);
 const reactive=act(defensive.state,'normal','attempt'),plain=act(s,'normal','attempt');assert.equal(reactive.result.dc,plain.result.dc+4);assert.equal(reactive.state.martial.b.vital,vital-12);
 const wounded=structuredClone(defensive.state);wounded.actors.b.living.health.injuries.push({id:'blocked',site:'leg',description:'Immobile leg',blocks:['movement']});
 assert.equal(act(wounded,'normal','attempt').result.dc,plain.result.dc);
 const replay=q(s,'sustainA','attempt');assert.deepEqual(resolve(activation.state,replay,'player'),activation);
 // Actual attained matched peers may exchange prepaid blows in one
 // contact window, without charging the established circulation again.
 let tie=structuredClone(activation.state);
 const second=resolve(tie,{...q(tie,'sustainB','attempt'),actorId:'b'},'defender');assert.equal(second.result.success,true);tie=second.state;
 tie.actors.b.controller='world';
 tie.targets.normal.combat.damage=1;
 tie.targets.reply=make('b',{...blow,opponent:'a',damage:1});
 tie.targets.probe=make('a',{...blow,damage:1},false,1);
 tie.actors.b.agency={personality:{ambition:80,diligence:60,caution:20,compassion:20,sociability:10},relationships:{},goals:[{id:'reply',intent:'attempt',targetId:'reply',motive:'survival',priority:100,repeat:true,done:false}],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true};
 tie=step(tie,'probe','attempt');
 // Prepaid bodily defence is another independently owned contact effect.
 // No extra native allocation or pair-specific resolver is needed.
 tie.targets.brace=make('a',{kind:'guard',mode:'brace'},false,1);
 tie=step(tie,'brace','attempt');
 const request=q(tie,'normal','attempt'),sim=resolveEncounter(tie,request,'player');
 assert.equal(sim.result.status,'committed',JSON.stringify(sim.result));validate(sim.state);
 assert.equal(sim.result.combat.exchange?.simultaneous,true,JSON.stringify(sim.result));
 assert.equal(sim.result.combat.reinforcement.prepaid,true);assert.equal(sim.result.combat.reinforcement.vitalCost,0);
 assert.equal(sim.state.time,tie.time+5);assert.equal(sim.state.actors.a.combatGuard,undefined);
 for(const id of ['a','b']){assert.equal(sim.state.martial[id].vital,vital-12);assert.ok(sim.state.actors[id].living.health.stamina<tie.actors[id].living.health.stamina);}
 assert.deepEqual(resolveEncounter(sim.state,request,'player'),{state:sim.state,result:sim.result});
 assert.deepEqual(decode(JSON.stringify(sim.state),sim.state.campaignId),sim.state);
});


test('independently invented Martial routing is demonstrated, taught and applied without a predecessor technique or authored attack',async()=>{
 const {inspectTechniqueDesign,inspectShareFormula,inspectOfferedFormulas,inspectComposition,executeGameplay}=await import('./gameplay.mjs');
 const {nextNpcTurn}=await import('./engine.mjs');
 let s=coreReady(true,true,true);s.actors.a.living.health.stamina=s.actors.a.living.health.maxStamina;s.actors.a.attribute=100;s=step(s,'fill');
 s.actors.b={...structuredClone(s.actors.a),living:structuredClone(s.actors.a.living)};s.actors.b.living.name='Peer';s.martial.b=structuredClone(s.martial.a);
 s.actors.b.attribute=30;
 s.actors.a.combatCoordinates={location:'yard',x:0,y:0};s.actors.b.combatCoordinates={location:'yard',x:1,y:0};
 const g=gm(s,{entities:{peer:{kind:'person',name:'Peer',summary:'A recognised practitioner',links:[{kind:'actor',id:'b'}]}},facts:{'fact-peer':{entityId:'peer',kind:'fact',discovery:'narrative',text:'The peer is known.'}}});assert.equal(g.result.status,'committed');s=g.state;
 const reveal=resolve(s,{requestId:'reveal-peer',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-peer']}},'gm');assert.equal(reveal.result.status,'committed');s=reveal.state;
 const snap=n=>({text:JSON.stringify(n)}),design={name:'Twin Meridian Pulse',pathways:[root,branch],application:'reinforcement'};
 const inspect=(n,x=design)=>inspectTechniqueDesign(snap(n),n.campaignId,'player','a',x);
 assert.equal(inspect(s,{...design,pathways:['unopened']}).ready,false);
 const p=inspect(s);assert.ok(p.ready,JSON.stringify(p));const id=p.techniqueId;
 const attempt={...q(s,p.targetId,p.intent),inputs:p.inputs},first=resolve(s,attempt,'player');assert.equal(first.result.status,'committed',JSON.stringify(first.result));assert.equal(first.result.success,true);s=first.state;validate(s);
 assert.ok(!s.martial.a.depth.techniques[id].proven);
 const composition={unarmed:{opponent:'b',tempo:'quick',technique:id}};
 assert.equal(inspectComposition(snap(s),s.campaignId,'player','a',composition).ready,false);
 assert.equal(inspectShareFormula(snap(s),s.campaignId,'player','a',{technique:id,recipient:'b'}).ready,false);
 const method=s.martialTechniques[id];assert.equal(method.vitalCost,4);
 while(s.martial.a.depth.techniques[id].practice<method.benchmark)s=step(step(s,'fill'),id+'-study');
 s=step(step(s,'fill'),id+'-prove');assert.equal(s.martial.a.depth.techniques[id].proven,true);
 // An independent teacher may offer the very same demonstrated manual.
 const autonomous=structuredClone(s);autonomous.actors.a.controller='world';
 autonomous.actors.a.agency={personality:{ambition:20,diligence:40,caution:20,compassion:90,sociability:60},relationships:{b:{trust:75,respect:40,affection:20,fear:0,resentment:0,loyalty:20,dependence:0,compatibility:30}},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted',routine:{interval:1,nextAt:0}};
 const turn=nextNpcTurn(autonomous,'world');assert.ok(turn);const taught=resolve(autonomous,turn,'world');assert.equal(taught.result.formulaShare?.offered,true,JSON.stringify(taught.result));validate(taught.state);
 assert.equal(inspectOfferedFormulas(snap(taught.state),s.campaignId,'player','b').length,1);
 assert.ok(!taught.state.actors.b.knowledge.includes(method.knowledge));
 const distrust=structuredClone(autonomous);distrust.actors.a.agency.relationships.b.trust=0;
 // Refusing to share is not a refusal to pursue unrelated personal study.
 const independent=nextNpcTurn(distrust,'world');if(independent){const response=resolve(distrust,independent,'world');assert.equal(response.result.status,'committed');assert.equal(response.result.formulaShare,undefined);assert.equal(inspectOfferedFormulas(snap(response.state),s.campaignId,'player','b').length,0);assert.deepEqual(response.state.actors.b.knowledge,distrust.actors.b.knowledge);validate(response.state);}
 // Reuse the invented route as a sustained capability; no authored
 // reinforcement target and no new expenditure on each prepaid use.
 const ready=step(s,'fill'),sustain=inspectComposition(snap(ready),s.campaignId,'player','a',{reinforce:id});assert.ok(sustain.ready,JSON.stringify(sustain));
 const raised=resolve(ready,{...q(ready,sustain.targetId,sustain.intent),inputs:sustain.inputs},'player');assert.equal(raised.result.success,true);validate(raised.state);
 assert.equal(raised.result.combat.reinforcement.technique,id);assert.equal(raised.result.techniqueUse.vitalDelta,-12);
 const plain={unarmed:{opponent:'b',tempo:'quick'}},blow=inspectComposition(snap(raised.state),s.campaignId,'player','a',plain);assert.ok(blow.ready,JSON.stringify(blow));
 const paid=resolve(raised.state,{...q(raised.state,blow.targetId,blow.intent),inputs:blow.inputs},'player');assert.equal(paid.result.status,'committed');assert.equal(paid.result.combat.reinforcement.prepaid,true);assert.equal(paid.state.martial.a.vital,raised.state.martial.a.vital);
 const offer=inspectShareFormula(snap(s),s.campaignId,'player','a',{technique:id,recipient:'b'});assert.ok(offer.ready,JSON.stringify(offer));
 const shared=resolve(s,{...q(s,offer.targetId,offer.intent),inputs:offer.inputs},'player');assert.equal(shared.result.formulaShare.offered,true);s=shared.state;
 assert.ok(!s.actors.b.knowledge.includes(method.knowledge));assert.ok(!s.martial.b.depth.techniques[id]);
 const offers=inspectOfferedFormulas(snap(s),s.campaignId,'player','b');assert.equal(offers.length,1);
 const read=resolve(s,{...q(s,offers[0].targetId,'attempt'),actorId:'b'},'player');assert.equal(read.result.success,true);s=read.state;assert.ok(s.actors.b.knowledge.includes(method.knowledge));assert.ok(!s.martial.b.depth.techniques[id]);
 const peerStep=(n,k)=>{const out=resolve(n,{...q(n,k),actorId:'b'},'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);validate(out.state);return out.state;};
 while((s.martial.b.depth.techniques[id]?.practice??0)<method.benchmark){if(s.martial.b.vital<method.vitalCost)s=peerStep(s,'fill');s=peerStep(s,id+'-study');}
 if(s.martial.b.vital<method.vitalCost)s=peerStep(s,'fill');s=peerStep(s,id+'-prove');assert.equal(s.martial.b.depth.techniques[id].proven,true);
 s=step(s,'fill');const combat=inspectComposition(snap(s),s.campaignId,'player','a',composition);assert.ok(combat.ready,JSON.stringify(combat));assert.ok(combat.expenditure.some(x=>x.resource==='vital'&&x.amount>0));
 let state=s,writes=0;const provider={read:async()=>({revision:String(writes),text:JSON.stringify(state)}),replace:async(rev,before,after)=>{assert.equal(rev,String(writes));assert.equal(before,JSON.stringify(state));state=decode(after,state.campaignId);writes++;}};
 const request={...q(s,combat.targetId,combat.intent),inputs:combat.inputs},out=await executeGameplay(provider,request,'player',{worldTurns:0});
 assert.equal(out.status,'committed');assert.equal(out.success,true);assert.ok(state.martial.a.vital<s.martial.a.vital);const receipt=state.history[request.requestId].result.combat,impact=receipt.impact;
 assert.equal(receipt.hit,true);assert.ok(impact.output>0);assert.equal(impact.output,impact.guardAndCover+impact.nativeAbsorbed+impact.delivered);
 assert.equal(receipt.damage,s.actors.b.living.health.hp-state.actors.b.living.health.hp);
 assert.equal(impact.delivered,receipt.damage+impact.excess);assert.equal(state.targets[combat.targetId].martialUse.technique,id);
 assert.deepEqual(await executeGameplay(provider,request,'player',{worldTurns:0}),out);assert.equal(writes,1);
});


test('Primordial Physique delivers a funded direct fortress breach and a peer can preserve the settlement with its own paid ward',async()=>{
 const {embodiedCapability}=await import('./native-durability.mjs');
 let s=worldReady();s.embodiedAscension=true;s=step(s,'fill');s=learn(s,'primordial');for(const k of meridians)s.martial.a.depth.refined[k]=2;s=step(s,'primordial');s=step(s,'fill');
 assert.equal(rank(s),24);s.actors.a.attribute=1000;const health=s.actors.a.living.health;health.stamina=health.maxStamina;
 const org=founder=>({entryRole:'member',open:true,roles:{member:{title:'Member',rank:0,permissions:[]},leader:{title:'Leader',rank:2,permissions:['appoint','treasury']}},members:{[founder]:{role:'leader'}},objectives:{}});
 const entity=name=>({kind:'guild',name,summary:'Independent fixture institution',links:[]});
 const context=actorId=>({actorId,description:'Local deliberate fortress engagement',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]});
 const order=(actorId,warfare)=>({location:'yard',progress:0,context:context(actorId),warfare:{campaign:'war',...warfare}});
 const npc={controller:'world',location:'yard',mana:100,attribute:1000,proficiency:0,knowledge:[],living:ordinaryHuman('Defending practitioner'),agency:{personality:{ambition:50,diligence:80,caution:70,compassion:50,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}}};
 const x=gm(s,{entities:{east:entity('Eastern institution'),west:entity('Western institution'),town:entity('Town')},actors:{b:npc,c:{...structuredClone(npc),living:ordinaryHuman('Eastern founder')}},accounts:['east','west'],organisations:{east:org('c'),west:org('b')},items:{rations:{name:'Rations',kind:'food'}},stocks:{east:{rations:100},west:{rations:100},town:{rations:100}},civilianSettlements:{town:{name:'Town',location:'yard',founder:'west',food:'rations',population:1000,storage:500,productivity:10}},militaryCampaigns:{war:{name:'Fortress conflict',sides:['east','west']}},militaryUnits:{guard:{org:'west',commander:'b',name:'West Guard',kind:'guardian',location:'yard',capacity:100,training:20,supplyItem:'rations'}},militaryFronts:{front:{campaign:'war',location:'yard',terrain:'fortified',owner:'west'}},targets:{rival:{location:'yard',progress:0,political:{org:'east',kind:'declare-rivalry',other:'west',cost:0,seconds:3,uses:1}},joinEast:{location:'yard',progress:0,organisation:{id:'east',kind:'join',seconds:1,cost:0,uses:1}},declare:order('c',{kind:'declare',org:'east'}),muster:order('b',{kind:'muster',unit:'guard',count:100,coins:100})}});
 assert.equal(x.result.status,'committed',JSON.stringify(x.result));s=x.state;s.economy.balances.west=200;s=step(s,'joinEast','join');
 const npcAction=(state,id,actor='b',intent='attempt')=>{state.actors[actor].agency.goals=[{id:'goal',intent,targetId:id,motive:'duty',priority:100,repeat:false,done:false}];state.actors[actor].agency.routine.nextAt=state.time;return resolve(state,{...q(state,actor,'npc-turn'),actorId:actor},'world');};
 for(const [id,intent] of [['rival','declare-rivalry'],['declare','attempt']]){const out=npcAction(s,id,'c',intent);assert.equal(out.result.status,'committed',JSON.stringify(out.result));s=out.state;}
 const muster=npcAction(s,'muster');assert.equal(muster.result.status,'committed',JSON.stringify(muster.result));s=muster.state;assert.equal(s.militaryUnits.guard.active,100);
 // A separate peer fixture possesses the same actually advanced technique.
 s.actors.b.living=structuredClone(s.actors.a.living);s.actors.b.living.name='Peer defender';s.martial.b=structuredClone(s.martial.a);
 const target=(actorId,mode,org)=>({location:'yard',progress:0,context:context(actorId),martialUse:{law:'mc',technique:'primordial',application:'primordial'},combat:{kind:'battlefield',mode,campaign:'war',front:'front',unit:'guard',org,damageKind:'kinetic',scaling:'native',damage:1}});
 const z=gm(s,{targets:{breachApex:target('a','breach','east'),wardApex:target('b','protect','west')}});assert.equal(z.result.status,'committed',JSON.stringify(z.result));s=z.state;validate(s);
 const force=embodiedCapability(s,'a').force,vital=s.martial.a.vital,stamina=s.actors.a.living.health.stamina;
 assert.ok(force>1000);const empty=structuredClone(s);empty.martial.a.vital=0;assert.equal(act(empty,'breachApex','attempt').result.reason,'vital-force');const tired=structuredClone(s);tired.actors.a.living.health.stamina=0;assert.equal(act(tired,'breachApex','attempt').result.reason,'stamina');
 const req=q(s,'breachApex','attempt'),hit=resolve(s,req,'player');assert.equal(hit.result.status,'committed',JSON.stringify(hit.result));assert.equal(hit.result.success,true);
 assert.equal(hit.state.militaryFronts.front.fortification,0);assert.equal(hit.state.civilianSettlements.town.infrastructure,0);assert.equal(hit.state.civilianSettlements.town.displaced,500);assert.equal(hit.state.militaryUnits.guard.active,100);
 assert.equal(hit.state.martial.a.vital,vital-3);assert.ok(hit.state.actors.a.living.health.stamina<stamina);assert.equal(hit.result.manaDelta,0);assert.deepEqual(resolve(hit.state,req,'player'),hit);validate(hit.state);
 const ward=npcAction(structuredClone(s),'wardApex');assert.equal(ward.result.status,'committed',JSON.stringify(ward.result));assert.equal(ward.result.success,true);assert.ok(ward.state.martial.b.vital<s.martial.b.vital);assert.ok(ward.state.actors.b.living.health.stamina<s.actors.b.living.health.stamina);
 const guarded=act(ward.state,'breachApex','attempt');assert.equal(guarded.result.status,'committed',JSON.stringify(guarded.result));assert.equal(guarded.result.success,true);assert.equal(guarded.state.militaryFronts.front.fortification,100);assert.equal(guarded.state.civilianSettlements.town.infrastructure,100);assert.equal(guarded.state.militaryUnits.guard.nativeWard,undefined);validate(guarded.state);

 // Geography is not a war-only target. Use the same living settlement,
 // actual native technique and independent defender in a new branch.
 const fact=entityId=>({entityId,text:'Observed geography',kind:'fact',discovery:'narrative'}),geoEntity=(kind,name)=>({kind,name,summary:name,links:[]});
 const scopeTarget=(actorId,scope,guard=false)=>({location:'yard',progress:0,context:{...context(actorId),seconds:12,requiresKnowledge:['fact-'+scope]},martialUse:{law:'mc',technique:'primordial',application:'primordial',scope},...(guard?{combat:{kind:'guard',mode:'counter',against:'kinetic',scaling:'native'}}:{})});
 const geo=gm(s,{entities:{worldGeo:geoEntity('world','World'),regionGeo:geoEntity('region','Local terrain'),remoteGeo:geoEntity('region','Remote terrain')},facts:{'fact-realmGeo':fact('yard'),'fact-worldGeo':fact('worldGeo'),'fact-regionGeo':fact('regionGeo'),'fact-remoteGeo':fact('remoteGeo')},worldScopes:{yard:{kind:'realm',fact:'fact-realmGeo',resistance:0},worldGeo:{kind:'world',parent:'yard',fact:'fact-worldGeo',resistance:0},regionGeo:{kind:'region',parent:'worldGeo',fact:'fact-regionGeo',resistance:0,locations:['yard']},remoteGeo:{kind:'region',parent:'worldGeo',fact:'fact-remoteGeo',resistance:0,locations:['elsewhere']}},biospheres:{regionGeo:{capacity:100,populations:{}},remoteGeo:{capacity:100,populations:{}}},targets:{fractureEarth:scopeTarget('a','worldGeo'),holdEarth:scopeTarget('b','regionGeo',true),annihilateEarth:{...scopeTarget('a','worldGeo'),martialUse:{...scopeTarget('a','worldGeo').martialUse,annihilate:true}}}});
 assert.equal(geo.result.status,'committed',JSON.stringify(geo.result));let earth=geo.state;
 for(const actorId of ['a','b']){const reveal=resolve(earth,{requestId:'reveal-'+actorId,campaignId:earth.campaignId,expectedRevision:earth.revision,rulesVersion:earth.rulesVersion,intent:'gm-reveal',inputs:{actorId,facts:['fact-realmGeo','fact-worldGeo','fact-regionGeo']}},'gm');assert.equal(reveal.result.status,'committed',JSON.stringify(reveal.result));earth=reveal.state;}
 const exhausted=structuredClone(earth);exhausted.actors.a.living.health.stamina=0;assert.equal(act(exhausted,'fractureEarth','attempt').result.reason,'stamina');
 const cast=q(earth,'fractureEarth','attempt'),broken=resolve(earth,cast,'player');assert.equal(broken.result.status,'committed',JSON.stringify(broken.result));assert.equal(broken.result.success,true);
 const geographyOutput=embodiedCapability(earth,'a').force+120,contactDamage=Math.min(geographyOutput,Math.floor(geographyOutput/100)*10);assert.deepEqual(broken.result.techniqueUse.terrainEffect.contacts,[{region:'regionGeo',damage:contactDamage,damageKind:'kinetic'}]);assert.ok(contactDamage>=1000);
 assert.equal(broken.state.worldScopes.regionGeo.terrainIntegrity,0);assert.equal(broken.state.biospheres.regionGeo.capacity,0);assert.equal(broken.state.biospheres.regionGeo.habitatMaximum,100);assert.equal(broken.state.biospheres.remoteGeo.capacity,100);assert.equal(broken.state.worldScopes.remoteGeo.terrainIntegrity,undefined);assert.equal(broken.state.civilianSettlements.town.infrastructure,0);assert.equal(broken.state.civilianSettlements.town.displaced,500);assert.equal(broken.state.actors.b.living.health.hp,earth.actors.b.living.health.hp);assert.equal(broken.result.techniqueUse.terrainEffect.inhabitants.find(x=>x.actor==='b').damage,0);assert.equal(broken.result.techniqueUse.vitalDelta,-12);assert.ok(broken.result.staminaDelta<0);assert.deepEqual(resolve(broken.state,cast,'player'),broken);validate(broken.state);
 const held=npcAction(structuredClone(earth),'holdEarth');assert.equal(held.result.status,'committed',JSON.stringify(held.result));assert.equal(held.result.success,true);assert.ok(held.result.staminaDelta<0);assert.ok(held.state.actors.b.combatGuard.counter.capacity>1000);
 const heldAttack=act(held.state,'fractureEarth','attempt');assert.equal(heldAttack.result.status,'committed',JSON.stringify(heldAttack.result));assert.equal(heldAttack.result.success,true);
 assert.equal(heldAttack.state.worldScopes.regionGeo.terrainIntegrity,undefined);assert.equal(heldAttack.state.biospheres.regionGeo.capacity,100);assert.deepEqual(heldAttack.result.techniqueUse.terrainEffect.inhabitants,[]);assert.equal(heldAttack.state.civilianSettlements.town.infrastructure,100);assert.equal(heldAttack.state.actors.b.combatGuard,undefined);assert.equal(heldAttack.result.techniqueUse.terrainEffect.defences[0].owner,'b');validate(heldAttack.state);
 assert.equal(act(earth,'annihilateEarth','attempt').result.reason,'technique-capability');
 const known=resolve(earth,{requestId:'whole-world-reveal',campaignId:earth.campaignId,expectedRevision:earth.revision,rulesVersion:earth.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-remoteGeo']}},'gm');assert.equal(known.result.status,'committed');let whole=known.state;whole.worldScopes.regionGeo.terrainIntegrity=0;validate(whole);
 const drained=structuredClone(whole);drained.martial.a.vital=0;assert.equal(act(drained,'annihilateEarth','attempt').result.reason,'vital-force');const tiredWorld=structuredClone(whole);tiredWorld.actors.a.living.health.stamina=0;assert.equal(act(tiredWorld,'annihilateEarth','attempt').result.reason,'stamina');
 const request=q(whole,'annihilateEarth','attempt'),gone=resolve(whole,request,'player');assert.equal(gone.result.status,'committed',JSON.stringify(gone.result));assert.equal(gone.result.success,true);const effect=gone.result.techniqueUse.terrainEffect;assert.equal(effect.annihilated,true);assert.equal(gone.state.worldScopes.worldGeo.annihilated,true);assert.equal(gone.state.worldScopes.remoteGeo.terrainIntegrity,0);assert.equal(effect.habitatCapacityAfter,0);assert.equal(gone.state.civilianSettlements.town.deceased,1000);assert.equal(gone.state.militaryUnits.guard.dead,100);assert.equal(gone.result.techniqueUse.vitalDelta,-48);assert.ok(gone.result.staminaDelta<0);assert.equal(gone.result.manaDelta,0);validate(gone.state);assert.deepEqual(resolve(gone.state,request,'player'),gone);
});


test('earned Primordial Physique and Absolute Magus exchange funded native attacks and a separately paid cross-channel interception',async ctx=>{
 const {currentApexSetup,apexReady,renewWorld,step:arcStep,fill:arcFill}=await import('./arcane-test-fixture.mjs');
 // Both characters earn their anatomy under current laws from enrollment.
 const mageStart=currentApexSetup();
 let mage=renewWorld(apexReady(20,mageStart));mage=arcStep(arcStep(mage,'unity'),'circle-20');mage=arcFill(mage);
 assert.equal(mage.actors.a.living.health.maxHp,336075);assert.equal(mage.actors.a.living.health.maxStamina,1209610);
 let s=worldReady(true,true);s=step(s,'fill');
 const available=state=>nativeProgressionOptions(state,'a','player').find(x=>x.kind==='advance-apex'&&x.subject==='primordial');
 const incomplete=structuredClone(s);delete incomplete.targets.primordial;assert.equal(available(incomplete),undefined);
 s=learn(s,'primordial');assert.equal(available(s).targetId,'primordial');delete s.targets.primordial;validate(s);
 const before=JSON.stringify(s),option=available(s);assert.ok(option);assert.equal(option.source,'contextual');assert.equal(JSON.stringify(s),before);
 const drainedBreakthrough=structuredClone(s);drainedBreakthrough.martial.a.vital=0;assert.equal(available(drainedBreakthrough),undefined);
 const request=q(s,option.targetId),earned=resolve(s,request,'player');assert.equal(earned.result.status,'committed',JSON.stringify(earned.result));assert.equal(earned.result.success,true);assert.equal(rank(earned.state),24);assert.equal(earned.state.martial.a.vital,s.martial.a.vital-apex.primordial.cost);assert.deepEqual(resolve(earned.state,request,'player'),earned);validate(earned.state);s=step(earned.state,'fill');
 assert.equal(currentRulesReason(s),null);assert.equal(currentRulesReason(mage),null);
 assert.equal(s.martial.a.open.length,576);assert.ok(s.actors.a.living.health.maxHp>mage.actors.a.living.health.maxHp);
 // Join the two independently advanced disposable participants, retaining
 // their earned structures, definitions, knowledge and resources. No rank
 // is inferred from the other discipline; copied timestamps cannot be future.
 const entities={},facts={};for(const [k,v] of Object.entries(mage.world.entities))if(!s.world.entities[k]){const {revision,...rest}=v;entities[k]=rest;}
 for(const [k,v] of Object.entries(mage.world.facts))if(!s.world.facts[k]){const {revision,...rest}=v;facts[k]=rest;}
 const reg=gm(s,{entities,facts,arcaneLaws:mage.arcaneLaws,arcaneSpells:mage.arcaneSpells});assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;s.time=Math.max(s.time,mage.time);
 s.actors.b={...structuredClone(mage.actors.a),controller:'defender',attribute:1000};s.arcane={b:structuredClone(mage.arcane.a)};
 s.actors.a.attribute=1000;s.actors.a.living.health.stamina=s.actors.a.living.health.maxStamina;
 const ctxFor=actorId=>({actorId,description:'Deliberate native exchange',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]});
 const martialUse={law:'mc',technique:'primordial',application:'primordial'};
 const target=(actorId,combat,use)=>({location:'yard',progress:0,context:ctxFor(actorId),combat,...use});
 s.targets.bodyStrike=target('a',{kind:'strike',opponent:'b',damage:1,damageKind:'kinetic',scaling:'native',repeatable:true},{martialUse});
 s.targets.mageStrike=target('b',{kind:'strike',opponent:'a',damage:1,damageKind:'magical',scaling:'native',repeatable:true},{arcaneUse:{spell:'spell-20',application:'heat'}});
 s.targets.intercept=target('a',{kind:'guard',mode:'counter',against:'magical',scaling:'native',embodiedWard:true,repeatable:true},{martialUse});
 validate(s);assert.equal(view(s,'a','player').martial.realm.number,24);assert.equal(view(s,'b','defender').arcane.circle.number,20);
 const mageStrike=state=>resolve(state,{...q(state,'mageStrike','attempt'),actorId:'b'},'defender');
 const raw=mageStrike(s);assert.equal(raw.result.status,'committed',JSON.stringify(raw.result));assert.equal(raw.result.success,true);assert.ok(raw.result.combat.damage>0);
 const empty=structuredClone(s);empty.martial.a.vital=0;assert.equal(act(empty,'intercept','attempt').result.reason,'vital-force');
 const tired=structuredClone(s);tired.actors.a.living.health.stamina=0;assert.equal(act(tired,'intercept','attempt').result.reason,'stamina');
 const ward=act(s,'intercept','attempt');assert.equal(ward.result.status,'committed',JSON.stringify(ward.result));assert.equal(ward.result.success,true);assert.equal(ward.state.martial.a.vital,s.martial.a.vital-3);assert.ok(ward.result.staminaDelta<0);
 const guarded=mageStrike(ward.state);assert.equal(guarded.result.status,'committed',JSON.stringify(guarded.result));assert.ok(guarded.result.combat.damage<raw.result.combat.damage);assert.ok(guarded.result.combat.counter.absorbed>0);assert.equal(guarded.state.actors.a.combatGuard,undefined);assert.equal(guarded.result.manaDelta,raw.result.manaDelta);validate(guarded.state);
 // A GM can now request the same proven native defence without a bespoke
 // counter target. Check preview, actual expenditure and exact replay.
 const {inspectComposition}=await import('./gameplay.mjs');const free=structuredClone(s);delete free.targets.intercept;const inspect=(state,composition)=>inspectComposition({text:JSON.stringify(state)},state.campaignId,'player','a',composition),choice={martialCounter:{technique:'primordial',against:'magical'}};
 const plan=inspect(free,choice);assert.equal(plan.ready,true,JSON.stringify(plan));assert.equal(plan.seconds,5);assert.ok(plan.expenditure.some(x=>x.resource==='vital-force'&&x.amount===3)||plan.expenditure.some(x=>x.resource==='vital'&&x.amount===3));assert.equal(inspect(free,{martialCounter:{technique:'unknown',against:'magical'}}).ready,false);assert.equal(inspect(free,{martialCounter:{technique:'primordial',against:'spiritual'}}).ready,false);
 // The direct attack uses the same proven technique, not a copied
 // authored combat target. The mage is explicitly known locally.
 {
  const direct=structuredClone(free);delete direct.targets.bodyStrike;
  direct.world.entities['local-mage']={kind:'person',name:'Local Magus',summary:'A known opponent',links:[{kind:'actor',id:'b'}],revision:direct.revision};
  direct.world.facts['fact-local-mage']={entityId:'local-mage',kind:'fact',text:'The local mage is present.',discovery:'narrative',revision:direct.revision};direct.actors.a.knowledge.push('fact-local-mage');
  const choice={martialStrike:{technique:'primordial',application:'primordial',opponent:'b',tempo:'committed',investment:1}};
  assert.equal(inspect(direct,choice).reason,'combat-position-unknown');
  direct.actors.a.combatCoordinates={location:'yard',x:0,y:0};direct.actors.b.combatCoordinates={location:'yard',x:3,y:0};
  assert.equal(inspect(direct,choice).reason,'combat-out-of-reach');
  direct.actors.b.combatCoordinates.x=1;
  const p=inspect(direct,choice);
  assert.equal(p.ready,true,JSON.stringify(p));assert.equal(direct.targets[p.targetId],undefined);
  assert.equal(inspect(direct,{martialStrike:{...choice.martialStrike,application:'worldborne'}}).ready,false);
  const empty=structuredClone(direct);empty.martial.a.vital=0;assert.equal(inspect(empty,choice).reason,'vital-force');
  const tired=structuredClone(direct);tired.actors.a.living.health.stamina=0;assert.equal(inspect(tired,choice).reason,'stamina');
  const req={...q(direct,p.targetId,'attempt'),inputs:p.inputs},out=resolve(direct,req,'player');
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));assert.equal(out.result.combat.opponent,'b');assert.equal(out.state.martial.a.vital,direct.martial.a.vital-3);assert.ok(out.result.staminaDelta<0);assert.equal(out.state.actors.b.living.health.hp,direct.actors.b.living.health.hp-out.result.combat.damage);assert.deepEqual(out.state.martial.a.mc01,direct.martial.a.mc01);validate(out.state);assert.deepEqual(resolve(out.state,req,'player'),out);
 }
 const kinetic={martialCounter:{technique:'primordial',against:'kinetic'}},kineticPlan=inspect(free,kinetic);
 assert.equal(kineticPlan.ready,true,JSON.stringify(kineticPlan));assert.ok(kineticPlan.expenditure.some(x=>x.resource==='stamina'&&x.amount>0));
 const exhausted=structuredClone(free);exhausted.actors.a.living.health.stamina=0;assert.equal(inspect(exhausted,kinetic).reason,'stamina');
 const kineticReq={...q(free,kineticPlan.targetId,'attempt'),inputs:kineticPlan.inputs},kineticOut=resolve(free,kineticReq,'player');assert.equal(kineticOut.result.status,'committed',JSON.stringify(kineticOut.result));assert.equal(kineticOut.result.success,true);assert.equal(kineticOut.result.staminaDelta,ward.result.staminaDelta);assert.equal(kineticOut.state.martial.a.vital,free.martial.a.vital-3);assert.equal(kineticOut.state.actors.a.combatGuard.counter.against,'kinetic');validate(kineticOut.state);assert.deepEqual(resolve(kineticOut.state,kineticReq,'player'),kineticOut);
 const unfunded=structuredClone(free);unfunded.martial.a.vital=0;assert.equal(inspect(unfunded,choice).reason,'vital-force');const outOfBreath=structuredClone(free);outOfBreath.actors.a.living.health.stamina=0;assert.equal(inspect(outOfBreath,choice).reason,'stamina');
 const directReq={...q(free,plan.targetId,'attempt'),inputs:plan.inputs},direct=resolve(free,directReq,'player');assert.equal(direct.result.status,'committed',JSON.stringify(direct.result));assert.equal(direct.result.success,true);assert.equal(direct.state.martial.a.vital,ward.state.martial.a.vital);assert.equal(direct.result.staminaDelta,ward.result.staminaDelta);assert.deepEqual(direct.state.actors.a.combatGuard.counter,ward.state.actors.a.combatGuard.counter);const directHit=mageStrike(direct.state);assert.equal(directHit.result.combat.damage,guarded.result.combat.damage);assert.equal(directHit.state.actors.a.combatGuard,undefined);validate(directHit.state);assert.deepEqual(resolve(direct.state,directReq,'player'),direct);
 // No authored Martial attack or counter remains on this independent
 // branch. An observed magical assault justifies an actual native ward.
 {
  let independent=structuredClone(s);delete independent.targets.bodyStrike;delete independent.targets.intercept;
  independent.actors.a.controller='world';independent.actors.a.agency={personality:{ambition:0,diligence:50,caution:100,compassion:20,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},combatTactics:true};
  const attack=mageStrike(independent);assert.equal(attack.result.status,'committed',JSON.stringify(attack.result));independent=attack.state;
  const request={...q(independent,'a','npc-turn'),actorId:'a'},before=independent.martial.a.vital;
  const defended=resolve(independent,request,'world');assert.equal(defended.result.status,'committed',JSON.stringify(defended.result));assert.equal(defended.result.success,true,JSON.stringify(defended.result));
  assert.equal(defended.result.combat.kind,'guard');assert.equal(defended.state.actors.a.combatGuard.counter.system,'martial');assert.equal(defended.state.actors.a.combatGuard.counter.against,'magical');assert.equal(defended.state.martial.a.vital,before-3);assert.ok(defended.result.staminaDelta<0);
  validate(defended.state);assert.deepEqual(resolve(defended.state,request,'world'),defended);
  const next=mageStrike(defended.state);assert.equal(next.result.status,'committed',JSON.stringify(next.result));assert.ok(next.result.combat.counter.absorbed>0);assert.equal(next.state.actors.a.combatGuard,undefined);validate(next.state);
 }
 let encounter=structuredClone(s),damage={a:0,b:0};
 // Comparable apex anatomy can stop a routine release. Test a deliberately
 // amplified contact with its real threefold native investment instead.
 encounter.targets.bodyStrike.combat.investment=3;validate(encounter);
 for(let i=0;i<4;i++){const actorId=i%2?'b':'a',opponent=actorId==='a'?'b':'a',req={...q(encounter,actorId==='a'?'bodyStrike':'mageStrike','attempt'),actorId},out=resolve(encounter,req,encounter.actors[actorId].controller);assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);damage[opponent]+=out.result.combat.damage;assert.equal(out.state.actors[opponent].living.health.hp,encounter.actors[opponent].living.health.hp-out.result.combat.damage);assert.ok(out.state.actors.a.living.health.hp>0&&out.state.actors.b.living.health.hp>0);assert.deepEqual(resolve(out.state,req,encounter.actors[actorId].controller),out);encounter=out.state;validate(encounter);}
 assert.ok(damage.a>0&&damage.b>0);assert.equal(encounter.time-s.time,20);assert.equal(encounter.martial.a.vital,s.martial.a.vital-18);assert.ok(encounter.actors.a.living.health.stamina<s.actors.a.living.health.stamina);assert.ok(encounter.actors.b.mana<s.actors.b.mana);
 ctx.diagnostic('Cross-native apex contact '+JSON.stringify({damage,rawMagical:raw.result.combat.damage,intercepted:guarded.result.combat.counter.absorbed,initialHp:{martial:s.actors.a.living.health.hp,arcane:s.actors.b.living.health.hp},remaining:{martial:encounter.actors.a.living.health.hp,arcane:encounter.actors.b.living.health.hp},staminaSpent:s.actors.a.living.health.stamina-encounter.actors.a.living.health.stamina,manaSpent:s.actors.b.mana-encounter.actors.b.mana,elapsed:encounter.time-s.time}));
 // Continue the same actually earned encounter through independent physical
 // and native recovery, then a renewed paid attack and defence. Do not
 // reset HP, replenish reserves by fixture mutation, or award new proofs.
 const {embodiedCapability}=await import('./native-durability.mjs');
 const {naturalRecovery,staminaRecovery}=await import('./physical-health.mjs');
 const snap=n=>({time:n.time,martial:{hp:n.actors.a.living.health.hp,stamina:n.actors.a.living.health.stamina,vital:n.martial.a.vital},arcane:{hp:n.actors.b.living.health.hp,stamina:n.actors.b.living.health.stamina,mana:n.actors.b.mana}});
 const start=snap(encounter),recovery=[];
 for(const [id,name] of [['a','breathA'],['b','breathB']]){
  encounter.targets[name]={location:'yard',progress:0,context:{...ctxFor(id),description:'Recover physical endurance',seconds:10},combat:{kind:'recover',repeatable:true}};
 }
 encounter.targets.mageFill=structuredClone(mage.targets.fill);
 validate(encounter);
 const transact=(n,id,targetId,intent='attempt')=>{
  const req={...q(n,targetId,intent),actorId:id},principal=n.actors[id].controller,out=resolve(n,req,principal);
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));
  validate(out.state);assert.deepEqual(resolve(out.state,req,principal),out);
  recovery.push({actor:id,targetId,seconds:out.result.elapsed,stamina:out.result.staminaDelta??0,mana:out.result.manaDelta,hp:out.state.actors[id].living.health.hp-n.actors[id].living.health.hp,vital:id==='a'?out.state.martial.a.vital-n.martial.a.vital:0});
  return out;
 };
 for(const [id,name] of [['a','breathA'],['b','breathB']]){
  const n=encounter,h=n.actors[id].living.health,expectedStamina=staminaRecovery(h,5,true),expectedHp=naturalRecovery(n,id,10),body=embodiedCapability(n,id);
  const out=transact(n,id,name);encounter=out.state;
  assert.equal(out.result.elapsed,10);assert.equal(encounter.actors[id].living.health.stamina,h.stamina+expectedStamina);
  assert.equal(encounter.actors[id].living.health.hp,h.hp+expectedHp);assert.equal(out.result.manaDelta,0);
  assert.equal(encounter.martial.a.vital,n.martial.a.vital);assert.deepEqual(embodiedCapability(encounter,id),body);
 }
 const beforeVital=encounter.martial.a.vital,bodyStamina=encounter.actors.a.living.health.stamina;
 encounter=transact(encounter,'a','fill','cultivate-martial').state;
 assert.ok(encounter.martial.a.vital>beforeVital);assert.equal(encounter.actors.a.living.health.stamina,bodyStamina);
 const beforeMana=encounter.actors.b.mana,mageStamina=encounter.actors.b.living.health.stamina;
 encounter=transact(encounter,'b','mageFill','cultivate-arcane').state;
 assert.ok(encounter.actors.b.mana>beforeMana);assert.equal(encounter.actors.b.living.health.stamina,mageStamina);
 const restored=snap(encounter);
 const brace=transact(encounter,'a','intercept');assert.equal(brace.state.martial.a.vital,encounter.martial.a.vital-3);assert.ok(brace.result.staminaDelta<0);
 const resumed=transact(brace.state,'b','mageStrike');assert.ok(resumed.result.combat.counter.absorbed>0);assert.equal(resumed.state.actors.a.combatGuard,undefined);
 assert.equal(resumed.state.actors.a.living.health.hp,brace.state.actors.a.living.health.hp-resumed.result.combat.damage);
 assert.equal(view(resumed.state,'a','player').martial.realm.number,24);assert.equal(view(resumed.state,'b','defender').arcane.circle.number,20);
 ctx.diagnostic('Earned apex recovery and renewed combat '+JSON.stringify({start,restored,recovery,final:snap(resumed.state)}));
 // A declared functional wound tests the existing recovery-block contract
 // on an isolated copy, not a claimed naturally inflicted injury.
 const wounded=structuredClone(encounter);
 wounded.actors.a.living.health.hp-=Math.min(10,wounded.actors.a.living.health.hp-1);
 wounded.actors.a.living.health.stamina=Math.max(0,wounded.actors.a.living.health.stamina-10);
 wounded.actors.a.living.health.injuries.push({id:'recovery-wound',site:'chest',description:'Recuperation obstructed',blocks:['recovery']});
 delete wounded.actors.a.combatRecovery;
 validate(wounded);
 assert.equal(naturalRecovery(wounded,'a',10),0);
 const denied=act(wounded,'breathA','attempt');assert.equal(denied.result.reason,'combat-recovery-unneeded');assert.equal(denied.state,wounded);

});


test('earned External Force projects a bounded kinetic release without multiplying contact strength',async()=>{
 const {inspectCombatComposition}=await import('./engine.mjs');
 let s=anatomy(coreReady(true,true),216,360);s.embodiedAscension=true;s=step(step(s,'physique'),'golden');s=learn(s,'external');
 s.actors.b={...structuredClone(s.actors.a),controller:'defender',attribute:10,living:ordinaryHuman('Known opponent'),knowledge:[]};
 s.actors.a.attribute=1000;s.actors.a.combatCoordinates={location:'yard',x:0,y:0};s.actors.b.combatCoordinates={location:'yard',x:6,y:0};
 s.world.entities['projection-peer']={kind:'person',name:'Known opponent',summary:'Local opponent',links:[{kind:'actor',id:'b'}],revision:s.revision};
 s.world.facts['fact-projection-peer']={entityId:'projection-peer',kind:'fact',text:'Known local opponent',discovery:'narrative',revision:s.revision};s.actors.a.knowledge.push('fact-projection-peer');
 const choice={martialStrike:{technique:'external',application:'projection',opponent:'b',tempo:'quick',investment:1}},inspect=n=>inspectCombatComposition(n,'a','player',choice);
 assert.equal(inspect(s).ready,false);s=step(s,'external');s=step(s,'fill');
 const far=structuredClone(s);far.actors.b.combatCoordinates.x=11;assert.equal(inspect(far).reason,'combat-out-of-reach');
 const empty=structuredClone(s);empty.martial.a.vital=0;assert.equal(inspect(empty).reason,'vital-force');
 const p=inspect(s);assert.equal(p.ready,true,JSON.stringify(p));assert.equal(p.expenditure.find(x=>x.resource==='stamina').amount,2);
 const req={...q(s,p.targetId,'attempt'),inputs:p.inputs},out=resolve(s,req,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));assert.equal(out.result.techniqueUse.vitalDelta,-3);assert.equal(out.result.staminaDelta,-2);assert.equal(out.state.actors.b.living.health.hp,s.actors.b.living.health.hp-out.result.combat.damage);assert.equal(rank(out.state),16);validate(out.state);assert.deepEqual(resolve(out.state,req,'player'),out);
 // Projection remains a release even when the recipient is adjacent.
 const close=structuredClone(s);close.actors.b.combatCoordinates.x=1;const cp=inspect(close);assert.equal(cp.ready,true);assert.equal(cp.expenditure.find(x=>x.resource==='stamina').amount,2);
 const near=resolve(close,{...q(close,cp.targetId,'attempt'),inputs:cp.inputs},'player');assert.equal(near.result.status,'committed',JSON.stringify(near.result));assert.equal(near.result.combat.damage,out.result.combat.damage);assert.equal(near.result.staminaDelta,-2);
 // The same paid external release can cover a footprint; it is not a
 // second release per target and does not become a bodily contact attack.
 const spread=structuredClone(s);
 spread.actors.c={...structuredClone(spread.actors.b),controller:'second-defender'};
 spread.actors.c.living.name='Second opponent';spread.actors.c.combatCoordinates={location:'yard',x:5,y:1};
 const target={location:'yard',progress:0,context:{actorId:'a',description:'Release external force',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},martialUse:{law:'mc',technique:'external',application:'projection'}};
 const delivery={damage:12,damageKind:'kinetic',scaling:'native',tempo:'committed',reach:10};
 spread.targets.projectOne={...target,combat:{...delivery,kind:'strike',opponent:'b'}};
 spread.targets.projectArea={...structuredClone(target),combat:{...delivery,kind:'area',opponents:['b','c']}};
 validate(spread);
 const one=act(spread,'projectOne','attempt'),many=act(spread,'projectArea','attempt');
 assert.equal(one.result.status,'committed',JSON.stringify(one.result));assert.equal(many.result.status,'committed',JSON.stringify(many.result));
 assert.equal(one.result.success,true);assert.equal(many.result.success,true);
 assert.equal(many.result.combat.offense.potentialDamage,one.result.combat.offense.potentialDamage);
 assert.equal(many.result.techniqueUse.vitalDelta,one.result.techniqueUse.vitalDelta);
 assert.equal(many.result.staminaDelta,one.result.staminaDelta);assert.equal(many.result.combat.bodilyForce,undefined);
 assert.equal(many.result.combat.impacts.length,2);
 for(const hit of many.result.combat.impacts)assert.equal(many.state.actors[hit.opponent].living.health.hp,spread.actors[hit.opponent].living.health.hp-hit.damage);
 assert.ok(many.result.combat.impacts.reduce((sum,x)=>sum+x.damage,0)<=one.result.combat.offense.potentialDamage);
 validate(many.state);assert.deepEqual(resolve(many.state,q(spread,'projectArea','attempt'),'player'),many);
});


test('earned External Force can test a material using a learned technique without granting advancement',async()=>{
 const {inspectTechniqueApplication}=await import('./engine.mjs');
 let s=step(step(learn(goldenReady(),'external'),'external'),'fill');
 const r=gm(s,{entities:{lab:{kind:'site',name:'Force testing bench',summary:'A local material experiment.',links:[]}},facts:{'fact-force-method':{entityId:'lab',kind:'fact',text:'Apply controlled force to the sample.',discovery:'narrative'},'fact-force-result':{entityId:'lab',kind:'fact',text:'The sample resists the tested force.',discovery:'resolved'}},items:{sample:{name:'Test mineral',kind:'material'}},stocks:{"a":{},lab:{sample:2}},targets:{sampleGather:{location:'yard',progress:0,goods:{kind:'gather',item:'sample',vendor:'lab',quantity:2,price:0,cost:0,seconds:1,dc:0,uses:1}},assay:{location:'yard',progress:0,context:{actorId:'a',description:'Test a mineral using External Force',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:['fact-force-method'],successFacts:['fact-force-result'],research:{tools:{},samples:{sample:1}}},martialUse:{law:'mc',technique:'external',application:'external'}}}});
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;s=step(s,'sampleGather','gather');
 const reveal=resolve(s,{requestId:'read-force-method',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-force-method']}},'gm');assert.equal(reveal.result.status,'committed');s=reveal.state;
 const inspect=n=>inspectTechniqueApplication(n,'a','player','assay','external'),p=inspect(s);assert.ok(p.ready,JSON.stringify(p));assert.ok(p.vitalCost>0);
 const empty=structuredClone(s);empty.martial.a.vital=0;assert.equal(inspect(empty).ready,false);
 const req={...q(s,'assay','attempt'),inputs:p.inputs},out=resolve(s,req,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(out.state.goods.stocks.a.sample,1);assert.equal(out.state.martial.a.vital,s.martial.a.vital-p.vitalCost);assert.equal(rank(out.state),rank(s));assert.ok(out.state.actors.a.knowledge.includes('fact-force-result'));validate(out.state);assert.deepEqual(resolve(out.state,req,'player'),out);
});


test('attained Martial peers pay expressed physical control effort without spending native force or harming a weaker captive',async()=>{
 const {embodiedCapability}=await import('./native-durability.mjs');
 const {controlProfile,prepareCombat}=await import('./combat.mjs');
 // Start under the refined native law before earning any realm.
 const s=coreReady(true,true,true);
 s.actors.a.attribute=80;
 s.actors.b={...structuredClone(s.actors.a),controller:'defender',attribute:10};s.actors.b.living.name='Peer';s.martial.b=structuredClone(s.martial.a);
 s.actors.a.combatCoordinates={location:'yard',x:0,y:0};s.actors.b.combatCoordinates={location:'yard',x:1,y:0};
 for(const actor of Object.values(s.actors))if(actor.living?.health.maxStamina)actor.living.health.stamina=actor.living.health.maxStamina;
 const make=(mode,actorId='a',opponent='b')=>{const p=controlProfile(mode);return {location:'yard',progress:0,context:{actorId,description:'Local physical contest',dc:1,cost:p.cost,seconds:p.seconds,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'control',mode,opponent,requires:p.requires,repeatable:true}};};
 for(const mode of ['grapple','pin','maintain','release','capture'])s.targets[mode]=make(mode);
 s.targets.escape=make('escape','b','a');s.targets.surrender=make('surrender','b','a');
 validate(s);
 const force=embodiedCapability(s,'a').force;assert.ok(force>1);assert.equal(force,embodiedCapability(s,'b').force);
 const cost=Math.ceil(5*(force+9)/10);assert.ok(cost>5);
 const vital=s.martial.a.vital,hp=s.actors.b.living.health.hp,stamina=s.actors.a.living.health.stamina;
 const low=structuredClone(s);low.actors.a.living.health.stamina=cost-1;
 const denied=act(low,'grapple','attempt');assert.equal(denied.result.reason,'stamina');assert.equal(denied.state,low);
 const request=q(s,'grapple','attempt'),held=resolve(s,request,'player');assert.equal(held.result.status,'committed',JSON.stringify(held.result));assert.equal(held.result.success,true);
 assert.equal(held.result.combat.bodilyForce,force);assert.equal(held.result.staminaDelta,-cost);assert.equal(held.state.actors.a.living.health.stamina,stamina-cost);
 assert.equal(held.state.martial.a.vital,vital);assert.equal(held.state.actors.b.living.health.hp,hp);assert.deepEqual(resolve(held.state,request,'player'),held);validate(held.state);
 const escape=prepareCombat(held.state,{actorId:'b',intent:'attempt',targetId:'escape'},held.state.targets.escape,3);assert.equal(escape.bodilyForce,force);
 const pinned=act(held.state,'pin','attempt');assert.equal(pinned.result.status,'committed',JSON.stringify(pinned.result));assert.equal(pinned.result.success,true);assert.equal(pinned.result.staminaDelta,-cost);assert.equal(pinned.state.martial.a.vital,vital);
 const maintained=act(pinned.state,'maintain','attempt');assert.equal(maintained.result.status,'committed',JSON.stringify(maintained.result));assert.equal(maintained.result.success,true);assert.equal(maintained.result.staminaDelta,-cost);
 const released=act(maintained.state,'release','attempt');assert.equal(released.result.status,'committed',JSON.stringify(released.result));assert.equal(released.result.success,true);assert.equal(released.state.actors.a.living.health.stamina,maintained.state.actors.a.living.health.stamina);assert.equal(released.state.actors.b.combatHold,undefined);validate(released.state);
 // A willing surrender does not require full peer-strength resistance.
 const offered=resolve(s,{...q(s,'surrender','attempt'),actorId:'b'},'defender');assert.equal(offered.result.success,true);
 const accepted=act(offered.state,'capture','attempt');assert.equal(accepted.result.status,'committed',JSON.stringify(accepted.result));assert.equal(accepted.result.combat.acceptedSurrender,true);assert.equal(accepted.result.staminaDelta,-5);
 // The same trained body can use proportionately little effort against
 // an ordinary target without involuntarily dealing lethal strike damage.
 const weak=structuredClone(s);delete weak.martial.b;weak.actors.b.living=ordinaryHuman('Ordinary opponent');Object.assign(weak.actors.b.living.health,{stamina:100,maxStamina:100});validate(weak);
 const restrained=act(weak,'grapple','attempt');assert.equal(restrained.result.status,'committed',JSON.stringify(restrained.result));assert.equal(restrained.result.success,true);assert.equal(restrained.result.staminaDelta,-5);assert.equal(restrained.state.actors.b.living.health.hp,weak.actors.b.living.health.hp);assert.equal(restrained.state.martial.a.vital,vital);validate(restrained.state);
});

test('ordinary bracing at attained strength pays physical exertion and cannot absorb unlimited overwhelming output',async()=>{
 const {embodiedCapability}=await import('./native-durability.mjs');
 let s=coreReady(true,true,true);
 s.actors.a.attribute=1000;s.actors.a.mana=0;s.martial.a.vital=0;
 s.actors.a.living.health.stamina=s.actors.a.living.health.maxStamina;
 s.actors.b={...structuredClone(s.actors.a),controller:'defender',attribute:10};
 s.actors.b.living.name='Peer';s.martial.b=structuredClone(s.martial.a);
 s.actors.c={controller:'mortal',location:'yard',attribute:10,proficiency:0,mana:0,knowledge:[],living:ordinaryHuman('Ordinary fighter')};
 Object.assign(s.actors.c.living.health,{stamina:100,maxStamina:100});
 const target=(actorId,combat)=>({location:'yard',progress:0,context:{actorId,description:'Local combat exchange',cost:1,seconds:5,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{...combat,repeatable:true}});
 s.targets.bracePeer=target('b',{kind:'guard',mode:'brace'});
 s.targets.braceMortal=target('c',{kind:'guard',mode:'brace'});
 s.targets.hitPeer=target('a',{kind:'strike',opponent:'b',damage:20,damageKind:'kinetic'});
 s.targets.hitMortal=target('a',{kind:'strike',opponent:'c',damage:20,damageKind:'kinetic'});
 validate(s);
 const force=embodiedCapability(s,'b').force,cost=Math.ceil(5*(force+9)/10);
 assert.ok(force>1&&cost>5);
 const request=(n,targetId,actorId)=>({...q(n,targetId,'attempt'),actorId});
 const perform=(n,targetId,actorId)=>{
  const req=request(n,targetId,actorId),principal=n.actors[actorId].controller;
  const out=resolve(n,req,principal);assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));
  validate(out.state);assert.deepEqual(resolve(out.state,req,principal),out);return out;
 };
 const tired=structuredClone(s);tired.actors.b.living.health.stamina=cost-1;
 const denied=resolve(tired,request(tired,'bracePeer','b'),'defender');assert.equal(denied.result.reason,'stamina');assert.equal(denied.state,tired);
 const peer=perform(s,'bracePeer','b');
 assert.equal(peer.result.staminaDelta,-cost);assert.equal(peer.result.manaDelta,0);assert.equal(peer.state.martial.b.vital,0);
 const raw=perform(s,'hitPeer','a'),guarded=perform(peer.state,'hitPeer','a');
 const impact=guarded.result.combat.impact;
 assert.equal(impact.output,20*force);
 assert.equal(impact.guardAndCover,Math.floor(Math.min(impact.output,s.actors.b.living.health.maxHp)/3));
 assert.ok(guarded.result.combat.damage<raw.result.combat.damage);
 assert.ok(guarded.state.actors.b.living.health.hp>0);assert.equal(guarded.state.actors.b.combatGuard,undefined);
 assert.equal(guarded.state.actors.b.living.health.stamina,s.actors.b.living.health.stamina-cost);
 const mortal=perform(s,'braceMortal','c');assert.equal(mortal.result.staminaDelta,-5);
 const overwhelming=perform(mortal.state,'hitMortal','a'),weak=overwhelming.result.combat.impact;
 assert.ok(weak.output>s.actors.c.living.health.maxHp);
 assert.equal(weak.guardAndCover,Math.floor(s.actors.c.living.health.maxHp/3));
 assert.equal(overwhelming.state.actors.c.living.health.hp,0);
 assert.equal(overwhelming.state.actors.c.combatGuard,undefined);
 assert.equal(overwhelming.state.martial.a.vital,0);
});

test('current original Martial projection uses earned External Force and scales through later embodiment',async ctx=>{
 const {inspectOriginalTechnique,inspectCombatComposition}=await import('./engine.mjs');
 const {runGmBatch,reconcileGmBatch}=await import('./gm-turn.mjs');
 const {martialBodyScale,martialAscensionMultiplier}=await import('./martial-mc01.mjs');
 let s=earnAnatomy(coreReady(2,true,true));
 assert.equal(currentRulesReason(s),null);
 const host=(state,action)=>{
  const batch={campaignId:state.campaignId,actorId:'a',expectedRevision:state.revision,steps:[{principal:'player',action,options:{worldTurns:0}}]};
  const out=runGmBatch(state,batch);assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.steps[0].success,true,JSON.stringify(out.result));
  assert.deepEqual(reconcileGmBatch(out.state,batch,'gm').steps,out.result.steps);assert.equal(runGmBatch(out.state,batch).state,out.state);validate(out.state);return out;
 };
 const design={name:'Returning River',pathways:[branch],application:'projection'},p=inspectOriginalTechnique(s,'a','player',design);assert.ok(p.ready,JSON.stringify(p));
 s=host(s,{...q(s,p.targetId,p.intent),inputs:p.inputs}).state;
 const id=p.techniqueId,method=s.martialTechniques[id];
 while(s.martial.a.depth.techniques[id].practice<method.benchmark){s=step(s,'fill');s=host(s,q(s,id+'-study')).state;}
 s=step(s,'fill');s=host(s,q(s,id+'-prove')).state;assert.equal(s.martial.a.depth.techniques[id].proven,true);
 const lower=unified(2,null,true,true);assert.equal(rank(lower),9);
 s.actors.b={...structuredClone(lower.actors.a),controller:'defender',attribute:10,knowledge:[]};
 s.actors.b.living.name='Known opponent';s.martial.b=structuredClone(lower.martial.a);
 s.actors.a.combatCoordinates={location:'yard',x:0,y:0};s.actors.b.combatCoordinates={location:'yard',x:6,y:0};
 s.world.entities['river-peer']={kind:'person',name:'Known opponent',summary:'Local opponent',links:[{kind:'actor',id:'b'}],revision:s.revision};
 s.world.facts['fact-river-peer']={entityId:'river-peer',kind:'fact',text:'Known local opponent',discovery:'narrative',revision:s.revision};s.actors.a.knowledge.push('fact-river-peer');
 const inspect=(state,investment=1,technique=id)=>inspectCombatComposition(state,'a','player',{martialStrike:{technique,application:'projection',opponent:'b',tempo:'committed',investment}});
 assert.equal(inspect(s).ready,false);s=step(step(s,'physique'),'golden');assert.equal(inspect(s).ready,false);
 s=step(s,'fill');s=step(learn(s,'external'),'external');s=step(s,'fill');assert.equal(rank(s),16);
 // Compare the same opening, same actual energy and same delivery mechanism.
 // The personal technique is proven but does not acquire a new application.
 const cast=(state,investment=1,technique=id)=>{
  const before=JSON.stringify(state),plan=inspect(state,investment,technique);assert.ok(plan.ready,JSON.stringify(plan));assert.equal(JSON.stringify(state),before);
  const request={...q(state,plan.targetId,plan.intent),inputs:plan.inputs},out=host(state,request),receipt=out.state.history[request.requestId].result;
  assert.equal(receipt.techniqueUse.technique,technique);assert.equal(receipt.techniqueUse.vitalDelta,-plan.expenditure.find(x=>x.resource==='vital').amount);
  assert.equal(out.state.martial.a.vital,state.martial.a.vital+receipt.techniqueUse.vitalDelta);
  assert.equal(receipt.staminaDelta,-plan.expenditure.find(x=>x.resource==='stamina').amount);
  assert.equal(out.state.actors.b.living.health.hp,Math.max(0,state.actors.b.living.health.hp-receipt.combat.damage));
  assert.equal(receipt.combat.bodilyForce,undefined);return {output:receipt.combat.offense.potentialDamage,damage:receipt.combat.damage,vital:-receipt.techniqueUse.vitalDelta,stamina:-receipt.staminaDelta};
 };
 const normal=cast(s,1,'external'),original=cast(s),invested=cast(s,2);
 assert.equal(normal.vital,original.vital);assert.ok(original.output>=Math.floor(method.vitalCost*(martialBodyScale(s,s.martial.a)-martialAscensionMultiplier(s,s.martial.a))/12),JSON.stringify({normal,original}));
 assert.ok(original.damage>0);assert.ok(normal.output>original.output); 
 assert.equal(invested.vital,original.vital*2);assert.ok(invested.output>original.output);assert.ok(invested.damage>original.damage);
 const empty=structuredClone(s);empty.martial.a.vital=0;assert.equal(inspect(empty).reason,'vital-force');
 const far=structuredClone(s);far.actors.b.combatCoordinates.x=11;assert.equal(inspect(far).reason,'combat-out-of-reach');
 s=step(s,'fill');s=step(learn(s,'intent'),'intent');s=step(s,'fill');s=step(learn(s,'manifestation'),'manifestation');s=step(s,'fill');assert.equal(rank(s),18);
 const later=cast(s);assert.ok(later.output>original.output,JSON.stringify({original,later}));assert.equal(later.vital,original.vital);assert.deepEqual(s.martialTechniques[id],method);
 ctx.diagnostic(JSON.stringify({external:normal,originalAt16:original,investedAt16:invested,originalAt18:later}));
});

test('a personal blade manifestation begins at earned Vital Awakening, with paid proof, finite contact blades and no automatic realm gain',async()=>{
 const {inspectOriginalTechnique,inspectCombatComposition,inspectFormulaShare}=await import('./engine.mjs');
 const {contextualWindows,actionWindows}=await import('./system-windows.mjs');
 const design={name:'Funeral of a Thousand Blades',application:'strike',pathways:[],manifestation:'blade'};
 assert.equal(inspectOriginalTechnique(setup(false,null,true,true),'a','player',design).ready,false);
 let s=awake(true,null,true,true);assert.equal(rank(s),6);assert.equal(s.martial.a.open.length,0);
 const before=JSON.stringify(s),p=inspectOriginalTechnique(s,'a','player',design);assert.ok(p.ready,JSON.stringify(p));assert.equal(JSON.stringify(s),before);
 const r=resolve(s,{...q(s,p.targetId),inputs:p.inputs},'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);s=r.state;
 const k=p.techniqueId,options=n=>nativeProgressionOptions(n,'a','player'),raise=n=>options(n).find(x=>x.kind==='raise-personal-blades'&&x.subject===k),record=n=>view(n,'a','player').martial.personalManifestations[0];
 assert.equal(record(s).stage,'Foundation');assert.equal(raise(s),undefined);
 while(s.martial.a.depth.techniques[k].practice<4)s=step(s,k+'-study');s=step(s,k+'-prove');assert.equal(record(s).stage,'Emerging');assert.equal(record(s).remaining,0);
 // A durable sparring opponent isolates the finite deployment and tempo law.
 s.actors.b={controller:'defender',location:'yard',mana:10,attribute:10,proficiency:0,living:ordinaryHuman('Known rival'),knowledge:[],combatCoordinates:{location:'yard',x:1,y:0}};
 s.actors.b.living.health.hp=s.actors.b.living.health.maxHp=100000;s.actors.a.combatCoordinates={location:'yard',x:0,y:0};
 s=gm(s,{entities:{rival:{kind:'person',name:'Known rival',summary:'Local opponent',links:[{kind:'actor',id:'b'}]}},facts:{'fact-rival':{entityId:'rival',kind:'fact',discovery:'narrative',text:'Known rival'}}}).state;
 s.actors.a.knowledge.push('fact-rival');validate(s);
 assert.equal(inspectFormulaShare(s,'a','player',{technique:k,recipient:'b'}).ready,false);
 const cast=(n,extra={})=>inspectCombatComposition(n,'a','player',{martialStrike:{technique:k,application:'strike',opponent:'b',tempo:'quick',investment:1,...extra}});
 assert.equal(cast(s).ready,false);s=step(s,'fill');const activation=raise(s);assert.ok(activation,JSON.stringify(options(s)));const vital=s.martial.a.vital;
 const req=q(s,activation.targetId),out=resolve(s,req,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);s=out.state;assert.equal(s.martial.a.vital,vital-10);assert.equal(record(s).remaining,5);assert.equal(raise(s),undefined);assert.equal(resolve(s,req,'player').state,s);
 const window=contextualWindows(view(s,'a','player'),{records:['martial']}).windows.find(x=>x.kind==='martial');assert.ok(window.sections.some(x=>x.title===design.name&&x.rows.some(r=>r.label==='Condensed blades remaining'&&r.value===5)));assert.ok(actionWindows(out.result).windows.some(x=>x.title==='Personal manifestation · '+design.name));
 // Join a separately earned Arcane peer to this disposable Martial
 // journey, preserving native definitions, evidence and exact deployment.
 // A matched completion instant must not privilege magical delivery over
 // the already committed personal blade or spend its reserve twice.
 {
  const {ready:arcReady,currentArcaneSetup,step:arcStep,fill:arcFill}=await import('./arcane-test-fixture.mjs');
  let mage=arcReady(currentArcaneSetup());
  for(const group of ['channel','node','junction','affinity','formation'])mage=arcStep(mage,group+'-1');
  mage=arcFill(arcStep(mage,'circle-1'));
  let duel=structuredClone(s);
  const entities={},facts={};
  for(const [id,v] of Object.entries(mage.world.entities))if(!duel.world.entities[id]){const {revision,...rest}=v;entities[id]=rest;}
  for(const [id,v] of Object.entries(mage.world.facts))if(!duel.world.facts[id]){const {revision,...rest}=v;facts[id]=rest;}
  const joined=gm(duel,{entities,facts,arcaneLaws:mage.arcaneLaws,arcaneSpells:mage.arcaneSpells});assert.equal(joined.result.status,'committed',JSON.stringify(joined.result));duel=joined.state;
  duel.time=Math.max(duel.time,mage.time);
  duel.actors.b={...structuredClone(mage.actors.a),controller:'world',combatCoordinates:{location:'yard',x:1,y:0},agency:{personality:{ambition:90,diligence:60,caution:20,compassion:20,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true}};
  duel.arcane={b:structuredClone(mage.arcane.a)};
  for(const id of ['a','b']){const h=duel.actors[id].living.health;h.hp=h.maxHp;h.stamina=h.maxStamina;}
  if(!record(duel).active){duel=step(duel,'fill');duel=step(duel,raise(duel).targetId);}
  duel=step(duel,'fill');
  duel.targets['blade-mage-probe']={location:'yard',progress:0,context:{actorId:'a',description:'Observe the opponent through a probing contact',dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'b',damage:1,damageKind:'kinetic',repeatable:true}};
  const observed=act(duel,'blade-mage-probe','attempt');assert.equal(observed.result.status,'committed',JSON.stringify(observed.result));duel=observed.state;
  const preview=cast(duel,{tempo:'committed'});assert.ok(preview.ready,JSON.stringify(preview));
  duel.targets['blade-mage-response']={location:'yard',progress:0,context:{actorId:'b',description:'Respond with a proven flame circuit',dc:1,cost:0,seconds:preview.seconds,uses:1,requiresKnowledge:['fact-manual'],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:1,damageKind:'magical',scaling:'native',repeatable:true,reach:2},arcaneUse:{spell:'spell-1',application:'heat'}};
  duel.actors.b.agency.goals=[{id:'blade-mage-response',intent:'attempt',targetId:'blade-mage-response',motive:'survival',priority:100,repeat:true,done:false}];
  validate(duel);
  const remaining=record(duel).remaining,vital=duel.martial.a.vital,mu=duel.actors.b.mana,request={...q(duel,preview.targetId,'attempt'),inputs:preview.inputs},clash=resolveEncounter(duel,request,'player');
  assert.equal(clash.result.status,'committed',JSON.stringify(clash.result));const exchange=clash.result.combat.exchange;
  assert.equal(exchange?.simultaneous,true,JSON.stringify(clash.result));assert.equal(exchange.reaction.kind,'strike');assert.equal(clash.state.time,duel.time+preview.seconds);assert.equal(clash.state.revision,duel.revision+2);
  assert.equal(clash.state.martial.a.vital,vital+clash.result.techniqueUse.vitalDelta);assert.equal(record(clash.state).remaining,remaining-1);
  assert.ok(clash.state.actors.b.mana<mu);assert.equal(clash.state.actors.a.living.health.hp,duel.actors.a.living.health.hp-exchange.reaction.damage);
  assert.deepEqual(resolveEncounter(clash.state,request,'player'),{state:clash.state,result:clash.result});validate(clash.state);
 }
 assert.equal(cast(s,{investment:2}).ready,false);assert.equal(cast(s,{application:'projection'}).ready,false);assert.equal(cast(s,{weapon:true}).ready,false);
 const distant=structuredClone(s);distant.actors.b.combatCoordinates.x=20;assert.equal(cast(distant).ready,false);
 const expired=structuredClone(s);expired.time=expired.martial.a.personalBlades.until;assert.equal(cast(expired).ready,false);assert.equal(record(expired).remaining,0);
 for(let i=0;i<5;i++){if(i){const breath=view(s,'a','player').combatOptions.find(x=>x.kind==='recover'&&x.ready);assert.ok(breath);s=step(s,breath.targetId,'attempt');}const plan=cast(s);assert.ok(plan.ready,JSON.stringify(plan));const strike={...q(s,plan.targetId,'attempt'),inputs:plan.inputs},hit=resolve(s,strike,'player');assert.equal(hit.result.status,'committed',JSON.stringify(hit.result));assert.equal(hit.result.combat.hit,true);s=hit.state;assert.equal(hit.result.techniqueUse.personalManifestation.remaining,4-i);assert.equal(record(s).remaining,4-i);assert.equal(resolve(s,strike,'player').state,s);}
 assert.equal(cast(s).ready,false);assert.equal(rank(s),6);assert.equal(s.martial.a.open.length,0);validate(s);
 const refine=n=>options(n).find(x=>x.kind==='refine-personal-blades'&&x.subject===k);
 assert.equal(refine(s),undefined); // Real control anatomy, not elapsed time or rank alone.
 s=step(s,'m0');s=step(s,'r0');s=step(s,'fill');const refinement=refine(s);assert.ok(refinement,JSON.stringify(s.martial.a));
 const refined=resolve(s,q(s,refinement.targetId),'player');assert.equal(refined.result.status,'committed',JSON.stringify(refined.result));assert.equal(refined.result.success,true);assert.equal(refined.result.cultivation.vitalDelta,-6);s=refined.state;
 assert.equal(record(s).stage,'Emerging · Stabilised');assert.equal(refine(s),undefined);assert.equal(rank(s),6);
 const next=raise(s);assert.ok(next);assert.equal(next.expenditure.find(x=>x.resource==='vital').amount,8);const again=resolve(s,q(s,next.targetId),'player');assert.equal(again.result.status,'committed',JSON.stringify(again.result));assert.equal(again.result.success,true);assert.equal(again.result.cultivation.vitalDelta,-8);assert.equal(record(again.state).until-again.state.time,90);assert.equal(record(again.state).remaining,5);validate(again.state);
 // Continue this same personal expression through the existing high-realm fixture.
 // Conventional large anatomy is isolated as in goldenReady; the advances and
 // personal capabilities themselves must be earned by actual transactions.
 s=again.state;for(const target of ['g0','opening','m1','g1','expansion','r1','m2','g2','r2','unification'])s=step(s,target);
 s=anatomy(coreReady(true,true,true,s),216,360);s=step(s,'fill');s=step(s,'physique');s=step(s,'golden');s=step(s,'fill');s=advance(s,'external');assert.equal(rank(s),16);
 const option=(n,kind)=>options(n).find(x=>x.kind===kind&&x.subject===k);
 const apply=(n,kind)=>{const p=option(n,kind);assert.ok(p,kind);return step(n,p.targetId);};
 const hitWith=(n,application)=>{const breath=view(n,'a','player').combatOptions.find(x=>x.kind==='recover'&&x.ready);if(breath)n=step(n,breath.targetId,'attempt');const p=cast(n,{application});assert.ok(p.ready,JSON.stringify(p));const req={...q(n,p.targetId,'attempt'),inputs:p.inputs},r=resolve(n,req,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.combat.hit,true);assert.equal(resolve(r.state,req,'player').state,r.state);validate(r.state);return r;};
 // Actual external projection is required, not merely the attained realm.
 assert.equal(option(s,'develop-personal-blades'),undefined);s=step(s,'fill');if(!record(s).active)s=apply(s,'raise-personal-blades');
 s.actors.b.combatCoordinates.x=5;const trial=hitWith(s,'projection');s=trial.state;assert.equal(trial.result.techniqueUse.personalManifestation.application,'projection');assert.ok(trial.result.techniqueUse.personalManifestation.remaining<5);
 const expire=n=>{const breath=view(n,'a','player').combatOptions.find(x=>x.kind==='recover'&&x.ready);if(breath)n=step(n,breath.targetId,'attempt');while(record(n).active){const r=resolve(n,q(n,'wait-60','wait'),'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));n=r.state;}return n;};
 s=expire(s);s=step(s,'fill');s=apply(s,'develop-personal-blades');assert.equal(record(s).stage,'Developed');assert.equal(record(s).maximumBlades,1000);assert.equal(rank(s),16);s=step(s,'fill');s=apply(s,'raise-personal-blades');assert.equal(record(s).remaining,1000);
 const volley=hitWith(s,'projection');s=volley.state;assert.equal(record(s).remaining,990);assert.ok(-volley.result.techniqueUse.vitalDelta> -trial.result.techniqueUse.vitalDelta);
 const recovery=view(s,'a','player').combatOptions.find(x=>x.kind==='recover'&&x.ready);if(recovery)s=step(s,recovery.targetId,'attempt');const guard=inspectCombatComposition(s,'a','player',{martialCounter:{technique:k,against:'kinetic'}});assert.ok(guard.ready,JSON.stringify(guard));const prepared=resolve(s,{...q(s,guard.targetId,'attempt'),inputs:guard.inputs},'player');assert.equal(prepared.result.status,'committed',JSON.stringify(prepared.result));assert.equal(prepared.result.combat.established,true);s=prepared.state;assert.equal(record(s).remaining,980);assert.ok(prepared.result.combat.counter.capacity>0);assert.equal(inspectCombatComposition(s,'a','player',{martialCounter:{technique:k,against:'magical'}}).ready,false);
 // Incoming attack uses the real defender's own controller and ordinary counter owner.
 s.actors.b.combatCoordinates.x=1;s.actors.b.attribute=1000;s=gm(s,{targets:{'blade-opposition':{location:'yard',progress:0,context:{actorId:'b',description:'Sparring blow',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:30,damageKind:'kinetic'}}}}).state;const opposed=resolve(s,{...q(s,'blade-opposition','attempt'),actorId:'b'},'defender');assert.equal(opposed.result.status,'committed',JSON.stringify(opposed.result));assert.ok(opposed.result.combat.counter?.absorbed>0,JSON.stringify(opposed.result.combat));s=opposed.state;assert.equal(record(s).remaining,980);s.actors.b.attribute=10;validate(s);
 assert.equal(option(s,'mature-personal-blades'),undefined);s=expire(s);s=step(s,'fill');s=advance(s,'intent');s=step(s,'fill');s=apply(s,'mature-personal-blades');assert.equal(rank(s),17);assert.equal(record(s).stage,'Mature');assert.equal(record(s).activationCost,160);s=step(s,'fill');s=apply(s,'raise-personal-blades');assert.equal(record(s).until-s.time,300);
 const {bladeManifestationPresence,prepareTechniqueUse}=await import('./martial-depth.mjs'),{nativeOffense}=await import('./combat-offense.mjs');
 const ordinaryIntent=s.martialLaws.mc.mc01.embodiment.intent.technique,ordinaryAttack={location:'yard',progress:0,context:{seconds:2},combat:{kind:'strike',scaling:'native',damageKind:'kinetic',damage:1,reach:2},martialUse:{law:'mc',technique:ordinaryIntent,application:'intent'}};
 const expiredPresence=structuredClone(s);expiredPresence.time=expiredPresence.martial.a.personalBlades.until;
 const basePresence=prepareTechniqueUse(expiredPresence,{actorId:'a'},ordinaryAttack),boostPresence=prepareTechniqueUse(s,{actorId:'a'},ordinaryAttack);assert.equal(basePresence.reason,undefined);assert.equal(boostPresence.reason,undefined);assert.equal(basePresence.cost,boostPresence.cost);assert.equal(boostPresence.presence.foundation,k);assert.equal(basePresence.presence,undefined);assert.ok(nativeOffense(s,'a',ordinaryAttack,{technique:boostPresence}).bonus>nativeOffense(expiredPresence,'a',ordinaryAttack,{technique:basePresence}).bonus);
 assert.equal(view(s,'a','player').martial.activeManifestationPresence.foundation,k);
 const {manifestationLocomotion,prepareCombat,manifestationResistance}=await import('./combat.mjs'),{embodiedCapability,intrinsicDurability,applyIntrinsicDurability}=await import('./native-durability.mjs'),{nativeEvasion}=await import('./native-combat-delivery.mjs');
 const kineticWard=manifestationResistance(s,'a','kinetic');assert.ok(kineticWard?.resistance>intrinsicDurability(s,'a').kinetic);assert.equal(manifestationResistance(expiredPresence,'a','kinetic'),null);assert.equal(manifestationResistance(s,'a','magical'),null);const hit={onSuccess:{damage:kineticWard.resistance+1,damageKind:'kinetic'}};assert.equal(applyIntrinsicDurability(s,'a',{combatImpact:true},hit,true,kineticWard).report.manifestation.foundation,k);
 // Resolve an actual incoming contact against the earned active manifestation,
 // not only the pure protection planner. The sparring fixture is separate.
 const wardFixture=structuredClone(s);wardFixture.actors.b.combatCoordinates.x=1;wardFixture.actors.b.attribute=Math.max(1000,4*(embodiedCapability(s,'a').reflexes??0)+1000);
 const wardRegistered=gm(wardFixture,{targets:{'mature-blade-impact':{location:'yard',progress:0,context:{actorId:'b',description:'A registered heavy test impact against the manifested body',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:Math.min(Number.MAX_SAFE_INTEGER,kineticWard.resistance*10),damageKind:'kinetic'}}}});assert.equal(wardRegistered.result.status,'committed',JSON.stringify(wardRegistered.result));
 const impactRequest={...q(wardRegistered.state,'mature-blade-impact','attempt'),actorId:'b'},impactReceipt=resolve(wardRegistered.state,impactRequest,'defender');assert.equal(impactReceipt.result.status,'committed',JSON.stringify(impactReceipt.result));assert.ok(impactReceipt.result.combat.hit,JSON.stringify(impactReceipt.result));assert.equal(impactReceipt.result.combat.intrinsicProtection?.manifestation?.foundation,k);assert.deepEqual(resolve(impactReceipt.state,impactRequest,'defender'),impactReceipt);validate(impactReceipt.state);
 const noWard=structuredClone(wardRegistered.state);noWard.time=noWard.martial.a.personalBlades.until;const unreinforced=resolve(noWard,impactRequest,'defender');assert.equal(unreinforced.result.status,'committed',JSON.stringify(unreinforced.result));assert.ok(unreinforced.result.combat.hit);assert.equal(unreinforced.result.combat.intrinsicProtection?.manifestation,undefined);assert.ok(impactReceipt.result.combat.impact.delivered<unreinforced.result.combat.impact.delivered);validate(unreinforced.state);
 const motor=manifestationLocomotion(s,'a').find(x=>x.system==='martial');assert.ok(motor.speed>embodiedCapability(s,'a').speed);assert.deepEqual(manifestationLocomotion(expiredPresence,'a'),[]);
 const position=s.actors.a.combatCoordinates,route={location:'yard',context:{actorId:'a',seconds:2,cost:1,dc:1},combat:{kind:'reposition',from:{x:position.x,y:position.y},to:{x:position.x+Math.min(900000,motor.speed*10),y:position.y},requires:['movement'],repeatable:true}};
 const fast=prepareCombat(s,{actorId:'a',intent:'attempt'},route,2),slow=prepareCombat(expiredPresence,{actorId:'a',intent:'attempt'},route,2);assert.equal(fast.reason,undefined);assert.equal(slow.reason,undefined);assert.ok(fast.seconds<slow.seconds);assert.equal(fast.staminaCost,slow.staminaCost);assert.equal(fast.manifestationMotion.foundation,k);
 assert.ok(nativeEvasion(s,'a','kinetic','martial','martial')>nativeEvasion(expiredPresence,'a','kinetic','martial','martial'));assert.equal(nativeEvasion(s,'a','kinetic','martial','martial',0,301),nativeEvasion(expiredPresence,'a','kinetic','martial','martial'));
 const wounded=structuredClone(s);wounded.actors.a.living.health.injuries.push({id:'motion-test',site:'leg',description:'Restricted motion',blocks:['movement']});assert.deepEqual(manifestationLocomotion(wounded,'a'),[]);
 const spentPresence=structuredClone(s);spentPresence.martial.a.personalBlades.remaining=0;assert.equal(bladeManifestationPresence(spentPresence,'a'),null);assert.equal(bladeManifestationPresence(s,'a',301),null);
 s.actors.b.combatCoordinates.x=12;assert.equal(cast(s,{application:'projection'}).ready,false);const mature=hitWith(s,'intent');assert.equal(record(mature.state).remaining,994);assert.equal(mature.result.techniqueUse.personalManifestation.application,'intent');
 // An independent practitioner can choose activation in response to an actual
 // threat, rather than having a manifestation raised every routine turn.
 let npc=step(expire(mature.state),'fill');npc.actors.a.agency={combatTactics:true,personality:{ambition:100,diligence:90,caution:20,compassion:20,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted'};
 const {reactiveCombatGoals}=await import('./npc-combat.mjs');assert.deepEqual(reactiveCombatGoals(npc,'a'),[]);
 npc.actors.b.combatCoordinates.x=1;npc.actors.b.attribute=1000;
 const registered=gm(npc,{targets:{'blade-npc-threat':{location:'yard',progress:0,context:{actorId:'b',description:'Observed hostile blow',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:30,damageKind:'kinetic'}}}});assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));npc=registered.state;
 const threat=resolve(npc,{...q(npc,'blade-npc-threat','attempt'),actorId:'b'},'defender');assert.equal(threat.result.status,'committed');npc=threat.state;npc.actors.b.attribute=10;npc.actors.b.combatCoordinates.x=12;validate(npc);
 const chosen=resolve(npc,q(npc,'a','npc-turn'),'player');assert.equal(chosen.result.status,'committed',JSON.stringify(chosen.result));assert.equal(chosen.result.cultivation?.kind,'raise-personal-blades',JSON.stringify(chosen.result));assert.equal(record(chosen.state).remaining,1000);assert.equal(chosen.result.cultivation.vitalDelta,-160);validate(chosen.state);
 // A GM can portray a world-owned practitioner devising their own expression,
 // but a player cannot originate or inspect another actor's personal concept.
 let independent=step(expire(mature.state),'fill');independent.actors.a.controller='world';independent.actors.a.agency={combatTactics:true,personality:{ambition:100,diligence:90,caution:20,compassion:20,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted'};
 const personalChoice={name:'Crescent of the Silent Moon',template:k,manifestation:'concept',application:'sweep'};assert.throws(()=>inspectOriginalTechnique(independent,'a','player',personalChoice),/unauthorized/);
 const npcDesign=inspectOriginalTechnique(independent,'a','gm',personalChoice);assert.ok(npcDesign.ready,JSON.stringify(npcDesign));const npcRequest={...q(independent,npcDesign.targetId),inputs:npcDesign.inputs};assert.equal(resolve(independent,npcRequest,'player').result.reason,'unauthorized');
 const npcCreated=resolve(independent,npcRequest,'gm');assert.equal(npcCreated.result.status,'committed',JSON.stringify(npcCreated.result));assert.ok(npcCreated.result.npcAction);assert.equal(npcCreated.result.success,true);assert.equal(resolve(npcCreated.state,npcRequest,'gm').state,npcCreated.state);assert.equal(npcCreated.state.martialTechniques[npcDesign.techniqueId].name,personalChoice.name);assert.equal(npcCreated.state.martial.a.depth.techniques[npcDesign.techniqueId].proven,false);validate(npcCreated.state);
 // Individually named branches reuse the original owner and paid native proof.
 s=step(expire(mature.state),'fill');
 const sweepDesign={name:'Wrath of the Returning Tide',template:k,manifestation:'concept',application:'sweep'},wardDesign={name:'Stillness of the Closed Gate',template:k,manifestation:'concept',application:'ward'};
 const create=(n,design)=>{n=step(n,'fill');const plan=inspectOriginalTechnique(n,'a','player',design);assert.ok(plan.ready,JSON.stringify(plan));const request={...q(n,plan.targetId),inputs:plan.inputs},made=resolve(n,request,'player');assert.equal(made.result.status,'committed',JSON.stringify(made.result));assert.equal(made.result.success,true);assert.equal(resolve(made.state,request,'player').state,made.state);n=made.state;while(n.martial.a.depth.techniques[plan.techniqueId].practice<8){n=step(n,'fill');n=step(n,plan.techniqueId+'-study');}n=step(n,'fill');n=step(n,plan.techniqueId+'-prove');return {state:n,id:plan.techniqueId};};
 let made=create(s,sweepDesign);s=made.state;const sweep=made.id;made=create(s,wardDesign);s=made.state;const ward=made.id;
 const fusionDesign={name:'Sword of the Balanced Tide',template:k,manifestation:'fusion',application:'concord',components:[sweep,ward]};
 assert.equal(inspectOriginalTechnique(s,'a','player',fusionDesign).ready,false);
 assert.equal(inspectOriginalTechnique(s,'a','player',{...sweepDesign,name:'Another name'}).ready,false);
 s.actors.c={controller:'third',location:'yard',mana:10,attribute:10,proficiency:0,living:ordinaryHuman('Second rival'),knowledge:[],combatCoordinates:{location:'yard',x:8,y:1}};s.actors.c.living.health.hp=s.actors.c.living.health.maxHp=100000000;s.actors.b.living.health.hp=s.actors.b.living.health.maxHp=100000000;
 s=gm(s,{entities:{'second-rival':{kind:'person',name:'Second rival',summary:'Local opponent',links:[{kind:'actor',id:'c'}]}},facts:{'fact-second-rival':{entityId:'second-rival',kind:'fact',discovery:'narrative',text:'Second rival'}}}).state;s.actors.a.knowledge.push('fact-second-rival');validate(s);
 const conceptRecord=(n,id)=>view(n,'a','player').martial.personalManifestations.find(x=>x.id===id);
 const raiseConcept=(n,id)=>{n=step(n,'fill');const o=options(n).find(x=>x.kind==='raise-personal-blades'&&x.subject===id);assert.ok(o,JSON.stringify(options(n)));return step(n,o.targetId);};
 const sweepPlan=(n,id,opponents=['b','c'])=>inspectCombatComposition(n,'a','player',{martialSweep:{technique:id,opponents,tempo:'committed'}});
 const wardPlan=(n,id)=>inspectCombatComposition(n,'a','player',{martialCounter:{technique:id,against:'kinetic'}});
 const use=(n,p)=>{assert.ok(p.ready,JSON.stringify(p));const request={...q(n,p.targetId,'attempt'),inputs:p.inputs},out=resolve(n,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(resolve(out.state,request,'player').state,out.state);validate(out.state);return out;};
 const endConcept=(n,id)=>{const breath=view(n,'a','player').combatOptions.find(x=>x.kind==='recover'&&x.ready);if(breath)n=step(n,breath.targetId,'attempt');while(conceptRecord(n,id).active)n=step(n,'wait-60','wait');return n;};
 // The same mature manifestation can learn multiple applications without
 // raising separate entities or undergoing an evolution. Use a branch of
 // this actual earned history, leaving legacy standalone coverage intact.
 {
  let n=structuredClone(s);const fanDesign={name:'Imperial Court Fan',template:k,manifestation:'application',application:'sweep',appearance:'A fan of condensed jade blades'},shellDesign={name:'Feather Mantle',template:k,manifestation:'application',application:'ward',appearance:'Interlocking feather armour'};
  const fanCreated=create(n,fanDesign);n=fanCreated.state;const fan=fanCreated.id;const shellCreated=create(n,shellDesign);n=shellCreated.state;const shell=shellCreated.id;
  const bindingCreated=create(n,{name:'Jade Palace Prison',template:k,manifestation:'application',application:'binding',appearance:'A lattice of intertwined jade blades'});n=bindingCreated.state;const prison=bindingCreated.id;
  const root=x=>conceptRecord(x,k);
  assert.equal(conceptRecord(n,fan),undefined);assert.equal(conceptRecord(n,shell),undefined);assert.ok(root(n).developedApplications.every(x=>x.proven));assert.equal(root(n).developedApplications.length,3);
  assert.equal(options(n).some(x=>x.kind==='raise-personal-blades'&&[fan,shell].includes(x.subject)),false);assert.equal(sweepPlan(n,fan).ready,false);assert.equal(wardPlan(n,shell).ready,false);
  n=raiseConcept(n,k);const expiry=root(n).until;assert.equal(root(n).remaining,1000);assert.equal(bladeManifestationPresence(n,'a').outputPercent,18);assert.equal(bladeManifestationPresence(n,'a').kineticEvasion,8);n.actors.b.combatCoordinates.x=12;
  const sweepResult=use(n,sweepPlan(n,fan));assert.ok(sweepResult.result.combat.impacts.every(x=>x.hit&&x.damage>0));assert.equal(sweepResult.result.techniqueUse.personalManifestation.name,design.name);assert.equal(sweepResult.result.techniqueUse.personalManifestation.developedApplication.id,fan);n=sweepResult.state;assert.equal(root(n).remaining,994);assert.equal(root(n).until,expiry);assert.ok(root(n).developedApplications.find(x=>x.id===fan).demonstrated);assert.equal(bladeManifestationPresence(n,'a').outputPercent,22);assert.equal(bladeManifestationPresence(n,'a').kineticEvasion,8);
  const breath=view(n,'a','player').combatOptions.find(x=>x.kind==='recover'&&x.ready);if(breath)n=step(n,breath.targetId,'attempt');const guardResult=use(n,wardPlan(n,shell));assert.equal(guardResult.result.techniqueUse.personalManifestation.developedApplication.id,shell);n=guardResult.state;assert.equal(root(n).remaining,988);assert.equal(root(n).until,expiry);assert.equal(n.martial.a.personalBlades.technique,k);assert.equal(n.martial.a.parallelBlades,undefined);
  n.actors.b.combatCoordinates.x=1;n.actors.b.attribute=1000;n=gm(n,{targets:{'shared-application-opposition':{location:'yard',progress:0,context:{actorId:'b',description:'Sparring blow',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:30,damageKind:'kinetic'}}}}).state;const attack=resolve(n,{...q(n,'shared-application-opposition','attempt'),actorId:'b'},'defender');assert.equal(attack.result.status,'committed',JSON.stringify(attack.result));assert.ok(attack.result.combat.counter?.absorbed>0);n=attack.state;assert.ok(root(n).developedApplications.find(x=>x.id===shell).demonstrated);assert.equal(root(n).remaining,988);assert.equal(bladeManifestationPresence(n,'a').kineticEvasion,10);
  // Binding is a learned application of this same deployment, not a
  // second independently raised blade. Its hold survives expenditure of
  // the last six blades, but not expiration of the actual parent.
  const bindingBranch=structuredClone(n);bindingBranch.actors.b.attribute=10;bindingBranch.actors.b.combatCoordinates.x=8;
  Object.assign(bindingBranch.actors.a.living.health,{stamina:100,maxStamina:100});
  Object.assign(bindingBranch.actors.b.living.health,{stamina:100,maxStamina:100});
  bindingBranch.martial.a.personalBlades.remaining=6;
  const bind=inspectCombatComposition(bindingBranch,'a','player',{martialBind:{technique:prison,opponent:'b'}});assert.ok(bind.ready,JSON.stringify(bind));
  const bindingHp=bindingBranch.actors.b.living.health.hp,held=use(bindingBranch,bind);
  assert.equal(held.result.combat.phase,'bound');assert.equal(held.result.techniqueUse.personalManifestation.developedApplication.id,prison);
  assert.equal(root(held.state).remaining,0);assert.equal(held.state.actors.b.living.health.hp,bindingHp);
  assert.equal(view(held.state,'b','defender').combatHold.phase,'bound');
  assert.ok(root(held.state).developedApplications.find(x=>x.id===prison).demonstrated);
  const released=use(held.state,inspectCombatComposition(held.state,'a','player',{control:{mode:'release',opponent:'b'}}));assert.equal(released.state.actors.b.combatHold,undefined);
  const expiredHold=structuredClone(held.state);expiredHold.time=expiry;assert.equal(view(expiredHold,'b','defender').combatHold,undefined);
  const exhausted=structuredClone(n);exhausted.martial.a.personalBlades.remaining=5;assert.equal(wardPlan(exhausted,shell).ready,false);assert.equal(sweepPlan(exhausted,fan).ready,false);validate(n);
  const expired=structuredClone(n);expired.time=expiry;assert.equal(sweepPlan(expired,fan).ready,false);assert.equal(wardPlan(expired,shell).ready,false);
 }
 assert.equal(sweepPlan(s,sweep).ready,false);s=raiseConcept(s,sweep);assert.equal(conceptRecord(s,sweep).maximumBlades,1);assert.equal(conceptRecord(s,sweep).remaining,2);assert.equal(wardPlan(s,sweep).ready,false);assert.equal(sweepPlan(s,ward).ready,false);assert.equal(sweepPlan(s,sweep,['b','b']).ready,false);assert.equal(sweepPlan(s,sweep,['b','missing']).ready,false);assert.equal(options(s).find(x=>x.kind==='raise-personal-blades'&&x.subject===ward),undefined);
 s.actors.b.combatCoordinates.x=12;let attack=use(s,sweepPlan(s,sweep));assert.equal(attack.result.combat.impacts.length,2);assert.ok(attack.result.combat.impacts.every(x=>x.hit&&x.damage>0),JSON.stringify(attack.result.combat));s=attack.state;assert.equal(conceptRecord(s,sweep).demonstrated,true);assert.equal(conceptRecord(s,sweep).remaining,1);s=endConcept(s,sweep);
 s=raiseConcept(s,ward);assert.equal(sweepPlan(s,ward).ready,false);let defense=use(s,wardPlan(s,ward));s=defense.state;assert.equal(conceptRecord(s,ward).demonstrated,false);
 const oppose=n=>{n.actors.b.combatCoordinates.x=1;n.actors.b.attribute=1000;const id='concept-opposition-'+n.revision;n=gm(n,{targets:{[id]:{location:'yard',progress:0,context:{actorId:'b',description:'Sparring blow',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:30,damageKind:'kinetic'}}}}).state;const out=resolve(n,{...q(n,id,'attempt'),actorId:'b'},'defender');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.ok(out.result.combat.counter?.absorbed>0,JSON.stringify(out.result.combat));out.state.actors.b.attribute=10;return out.state;};
 s=oppose(s);assert.equal(conceptRecord(s,ward).demonstrated,true);s=endConcept(s,ward);assert.equal(inspectOriginalTechnique(s,'a','player',fusionDesign).ready,false);s=step(s,'fill');s=advance(s,'manifestation');assert.equal(rank(s),18);
 made=create(s,fusionDesign);s=made.state;const fusion=made.id;s=raiseConcept(s,fusion);assert.equal(conceptRecord(s,fusion).stage,'Ultimate');assert.equal(conceptRecord(s,fusion).maximumBlades,1);assert.equal(conceptRecord(s,fusion).remaining,4);assert.equal(options(s).find(x=>x.kind==='raise-personal-blades'&&x.subject===sweep),undefined);
 s.actors.b.combatCoordinates.x=12;attack=use(s,sweepPlan(s,fusion));s=attack.state;assert.equal(conceptRecord(s,fusion).remaining,3);const rest=view(s,'a','player').combatOptions.find(x=>x.kind==='recover'&&x.ready);if(rest)s=step(s,rest.targetId,'attempt');defense=use(s,wardPlan(s,fusion));s=defense.state;assert.equal(conceptRecord(s,fusion).remaining,2);s=oppose(s);assert.equal(conceptRecord(s,fusion).remaining,2);assert.equal(rank(s),18);validate(s);
 // A third blade cuts the binding of an existing kinetic guard rather than health.
 s=endConcept(s,fusion);const severDesign={name:'Pride of the Uncrowned Sky',template:k,manifestation:'concept',application:'sever'};
 made=create(s,severDesign);s=made.state;const sever=made.id;
 const three={name:'Sword of the Threefold Horizon',template:k,manifestation:'fusion',application:'concord',components:[sweep,ward,sever]};
 const severPlan=(n,id)=>inspectCombatComposition(n,'a','player',{martialSever:{technique:id,opponent:'b'}});
 assert.equal(inspectOriginalTechnique(s,'a','player',three).ready,false);
 assert.equal(severPlan(s,sever).ready,false);s=raiseConcept(s,sever);
 assert.equal(severPlan(s,sever).ready,false);
 const guarded=n=>{n.actors.b.combatCoordinates.x=12;Object.assign(n.actors.b.living.health,{stamina:100,maxStamina:100});const p=inspectCombatComposition(n,'b','defender',{stance:'brace'});assert.ok(p.ready,JSON.stringify(p));const out=resolve(n,{...q(n,p.targetId,'attempt'),actorId:'b',inputs:p.inputs},'defender');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.combat.established,true);return out.state;};
 s=guarded(s);const distantSever=structuredClone(s);distantSever.actors.b.combatCoordinates.x=16;assert.equal(severPlan(distantSever,sever).ready,false);
 assert.equal(sweepPlan(s,sever).ready,false);assert.equal(wardPlan(s,sever).ready,false);
 const hp=s.actors.b.living.health.hp,cut=use(s,severPlan(s,sever));s=cut.state;
 assert.equal(cut.result.combat.severedGuard,'brace',JSON.stringify(cut.result));assert.equal(s.actors.b.living.health.hp,hp);assert.equal(s.actors.b.combatGuard,undefined);assert.equal(conceptRecord(s,sever).remaining,1);assert.equal(conceptRecord(s,sever).demonstrated,true);assert.equal(severPlan(s,sever).ready,false);
 {const {prepareTechniqueUse,applyTechniqueUse}=await import('./martial-depth.mjs');const {nativeCreationReady,prepareCreationPrecision}=await import('./creation-convergence.mjs');
  const n=structuredClone(s),recipe={native:[{system:'martial',subject:sever,minimum:0,application:'intent'}]};
  const task={location:n.actors.a.location,goods:{seconds:2,dc:1}},q={actorId:'a',intent:'craft'};
  n.goods??={};n.goods.recipes??={};n.goods.recipes['personal-blade-work']={creation:recipe};
  assert.equal(nativeCreationReady(n,'a',recipe),true);const p=prepareCreationPrecision(n,q,task,{recipe:'personal-blade-work'},{prepareTechniqueUse});assert.ok(p.technique,JSON.stringify(p));
  const before=n.martial.a.vital,receipt=applyTechniqueUse(n,q,p.technique);assert.equal(n.martial.a.vital,before-p.technique.cost);assert.equal(receipt.personalManifestation.remaining,0);
  assert.equal(prepareCreationPrecision(n,q,task,{recipe:'personal-blade-work'},{prepareTechniqueUse}).reason,'personal-blades-inactive');
 }
 s=endConcept(s,sever);made=create(s,three);s=made.state;const crown=made.id;
 s=raiseConcept(s,crown);assert.equal(conceptRecord(s,crown).remaining,6);s=guarded(s);const combined=use(s,severPlan(s,crown));s=combined.state;assert.equal(combined.result.combat.severedGuard,'brace');assert.equal(conceptRecord(s,crown).remaining,5);
 s=endConcept(s,crown);s=raiseConcept(s,fusion);s=guarded(s);assert.equal(severPlan(s,fusion).ready,false);assert.equal(conceptRecord(s,fusion).remaining,4);validate(s);
 // Hunger feeds on actual native resources, not health or other disciplines.
 s=endConcept(s,fusion);const hungerDesign={name:'Hunger of the Hollow Star',template:k,manifestation:'concept',application:'hunger'};
 made=create(s,hungerDesign);s=made.state;const hunger=made.id;
 const four={name:'The Star That Swallows Dawn',template:k,manifestation:'fusion',application:'concord',components:[sweep,ward,sever,hunger]};
 const hungerPlan=(n,id,opponent='b')=>inspectCombatComposition(n,'a','player',{martialDevour:{technique:id,opponent}});
 assert.equal(inspectOriginalTechnique(s,'a','player',four).ready,false);
 assert.equal(inspectOriginalTechnique(s,'a','player',{...three,components:four.components}).ready,false); // Same name cannot substitute a different fusion.
 // An independent practitioner actually awakens and circulates their own force.
 s.actors.b.attribute=1000;const enrollment=gm(s,{martialEnroll:{b:{law:'mc',talent:{group:'body',disciplines:['martial'],profile:'F'}}}});assert.equal(enrollment.result.status,'committed',JSON.stringify(enrollment.result));s=enrollment.state;
 const trainRival=(n,id)=>{const out=resolve(n,{...q(n,id),actorId:'b'},'defender');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);validate(out.state);return out.state;};
 for(const tissue of tissues){s=trainRival(s,'train-'+tissue);s=trainRival(s,'prove-'+tissue);}s=trainRival(s,'awake');s=trainRival(s,'fill');s.actors.b.attribute=10;s.actors.b.combatCoordinates.x=6;
 s=raiseConcept(s,hunger);const farHunger=structuredClone(s);farHunger.actors.b.combatCoordinates.x=9;assert.equal(hungerPlan(farHunger,hunger).ready,false);
 s.actors.c.combatCoordinates={location:'yard',x:6,y:1};const futile=use(s,hungerPlan(s,hunger,'c'));s=futile.state;assert.equal(conceptRecord(s,hunger).demonstrated,false);assert.equal(futile.result.combat.established,false);assert.equal(conceptRecord(s,hunger).remaining,1);
 const priorA=s.martial.a.vital,priorB=s.martial.b.vital,priorHp=s.actors.b.living.health.hp,drain=use(s,hungerPlan(s,hunger));s=drain.state;
 const transfer=drain.result.combat.vitalTransfer;assert.ok(transfer?.absorbed>0,JSON.stringify(drain.result));assert.equal(transfer.drained,Math.min(priorB,48));assert.equal(transfer.drained,transfer.absorbed+transfer.dissipated);assert.equal(s.martial.b.vital,priorB-transfer.drained);assert.equal(s.martial.a.vital,priorA+drain.result.techniqueUse.vitalDelta+transfer.absorbed);assert.equal(s.actors.b.living.health.hp,priorHp);assert.equal(conceptRecord(s,hunger).demonstrated,true);assert.equal(conceptRecord(s,hunger).remaining,0);
 const hungerWindow=actionWindows(drain.result).windows.find(x=>x.kind==='combat-control');assert.ok(hungerWindow.rows.some(row=>row.label==='Vital Force consumed'&&row.value===transfer.drained));
 s=endConcept(s,hunger);made=create(s,four);s=made.state;const eclipse=made.id;s=raiseConcept(s,eclipse);assert.equal(conceptRecord(s,eclipse).remaining,8);
 if(s.martial.b.vital===0)s=trainRival(s,'fill');const integrated=use(s,hungerPlan(s,eclipse));s=integrated.state;assert.ok(integrated.result.combat.vitalTransfer?.drained>0);assert.equal(conceptRecord(s,eclipse).remaining,7);
 assert.equal(inspectOriginalTechnique(s,'a','player',{...four,name:'Duplicate expression'}).ready,false);validate(s);
 // A fifth concept weaves blade intent into a temporary prison rather than a wound.
 s=endConcept(s,eclipse);const bindingDesign={name:'Edict of the Unmoving Heavens',template:k,manifestation:'concept',application:'binding'};
 made=create(s,bindingDesign);s=made.state;const binding=made.id;
 const bindPlan=(n,id,opponent='b')=>inspectCombatComposition(n,'a','player',{martialBind:{technique:id,opponent}});
 const five={name:'Crown of the Falling Firmament',template:k,manifestation:'fusion',application:'concord',components:[sweep,ward,sever,hunger,binding]};
 assert.equal(inspectOriginalTechnique(s,'a','player',five).ready,false);assert.equal(bindPlan(s,binding).ready,false);
 s=raiseConcept(s,binding);s.actors.b.combatCoordinates.x=8;
 const farBind=structuredClone(s);farBind.actors.b.combatCoordinates.x=11;assert.equal(bindPlan(farBind,binding).ready,false);
 const lateBind=structuredClone(s);lateBind.time=lateBind.martial.a.personalBlades.until-20;assert.equal(bindPlan(lateBind,binding).ready,false);
 const bindHp=s.actors.b.living.health.hp,bound=use(s,bindPlan(s,binding));s=bound.state;
 assert.equal(bound.result.combat.phase,'bound',JSON.stringify(bound.result));assert.equal(s.actors.b.living.health.hp,bindHp);assert.equal(s.actors.b.combatHold.until-s.time,18);assert.equal(conceptRecord(s,binding).remaining,1);assert.equal(conceptRecord(s,binding).demonstrated,true);
 assert.equal(view(s,'a','player').combatHold.phase,'bound');assert.equal(view(s,'b','defender').combatHold.role,'held');assert.equal(bindPlan(s,binding,'c').ready,false);
 assert.equal(inspectCombatComposition(s,'a','player',{control:{mode:'pin',opponent:'b'}}).ready,false);
 assert.equal(inspectCombatComposition(s,'a','player',{control:{mode:'maintain',opponent:'b'}}).ready,false);
 // The victim can oppose the actual intent remotely, without a false consent.
 const escapeCopy=structuredClone(s);escapeCopy.actors.b.attribute=1000;
 const escapePlan=inspectCombatComposition(escapeCopy,'b','defender',{control:{mode:'escape',opponent:'a'}});assert.ok(escapePlan.ready,JSON.stringify(escapePlan));
 const escaped=resolve(escapeCopy,{...q(escapeCopy,escapePlan.targetId,'attempt'),actorId:'b',inputs:escapePlan.inputs},'defender');assert.equal(escaped.result.combat.established,true,JSON.stringify(escaped.result));assert.equal(escaped.state.actors.b.combatHold,undefined);validate(escaped.state);
 const releasePlan=inspectCombatComposition(s,'a','player',{control:{mode:'release',opponent:'b'}});s=use(s,releasePlan).state;assert.equal(s.actors.b.combatHold,undefined);
 s=use(s,bindPlan(s,binding)).state;assert.equal(conceptRecord(s,binding).remaining,0);assert.equal(view(s,'b','defender').combatHold.phase,'bound');
 const waited=resolve(s,{...q(s,'wait-60','wait'),actorId:'c'},'third');assert.equal(waited.result.status,'committed',JSON.stringify(waited.result));s=waited.state;assert.equal(view(s,'b','defender').combatHold,undefined);validate(s);
 made=create(s,five);s=made.state;const firmament=made.id;s=raiseConcept(s,firmament);assert.equal(conceptRecord(s,firmament).remaining,10);const integratedBind=use(s,bindPlan(s,firmament));s=integratedBind.state;assert.equal(integratedBind.result.combat.phase,'bound');assert.equal(conceptRecord(s,firmament).remaining,9);validate(s);
 // A blade of dominion over motion draws and repels bodies along known local space.
 s=use(s,inspectCombatComposition(s,'a','player',{control:{mode:'release',opponent:'b'}})).state;s=endConcept(s,firmament);
 const motionDesign={name:'Judgement of the Wandering Moon',template:k,manifestation:'concept',application:'displacement'};
 made=create(s,motionDesign);s=made.state;const motion=made.id;
 const six={name:'Sovereign of the Six Horizons',template:k,manifestation:'fusion',application:'concord',components:[sweep,ward,sever,hunger,binding,motion]};
 const motionPlan=(n,id,route='moon-out',direction='push',opponent='b')=>inspectCombatComposition(n,'a','player',{martialDisplace:{technique:id,opponent,route,direction}});
 assert.equal(inspectOriginalTechnique(s,'a','player',six).ready,false);
 const corridor=(from,to)=>({location:'yard',progress:0,context:{actorId:'a',description:'Known open combat corridor',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'reposition',from:{x:from,y:0},to:{x:to,y:0},requires:['movement'],repeatable:true}});
 const routes=gm(s,{targets:{'moon-out':corridor(6,10),'moon-in':corridor(10,6),'moon-long':corridor(6,14),'moon-secret':{...corridor(6,10),secret:true}}});assert.equal(routes.result.status,'committed',JSON.stringify(routes.result));s=routes.state;s.actors.b.combatCoordinates={location:'yard',x:6,y:0};
 assert.equal(motionPlan(s,motion).ready,false);s=raiseConcept(s,motion);
 assert.equal(motionPlan(s,motion,'moon-long').ready,false);assert.equal(motionPlan(s,motion,'moon-secret').ready,false);assert.equal(motionPlan(s,motion,'moon-out','pull').ready,false);
 const occupiedMoon=structuredClone(s);occupiedMoon.actors.c.combatCoordinates={location:'yard',x:10,y:0};assert.equal(motionPlan(occupiedMoon,motion).ready,false);
 const offMoon=structuredClone(s);offMoon.actors.b.combatCoordinates.y=1;assert.equal(motionPlan(offMoon,motion).ready,false);
 const failedMoon=structuredClone(s);failedMoon.actors.b.attribute=100000;assert.equal(motionPlan(failedMoon,motion).reason,'capability');assert.equal(failedMoon.actors.b.combatCoordinates.x,6);assert.equal(conceptRecord(failedMoon,motion).demonstrated,false);assert.equal(conceptRecord(failedMoon,motion).remaining,2);
 const moonHp=s.actors.b.living.health.hp,moonMana=s.actors.b.mana,moonPush=use(s,motionPlan(s,motion));s=moonPush.state;
 assert.deepEqual(moonPush.result.combat.displacement,{from:{x:6,y:0},to:{x:10,y:0},distance:4,direction:'push'});assert.equal(s.actors.b.combatCoordinates.x,10);assert.equal(s.actors.b.living.health.hp,moonHp);assert.equal(s.actors.b.mana,moonMana);assert.equal(conceptRecord(s,motion).demonstrated,true);
 const moonPull=use(s,motionPlan(s,motion,'moon-in','pull'));s=moonPull.state;assert.equal(s.actors.b.combatCoordinates.x,6);assert.equal(conceptRecord(s,motion).remaining,0);
 assert.ok(actionWindows(moonPull.result).windows.find(x=>x.kind==='combat-control').rows.some(row=>row.label==='Displacement'&&row.value===4));
 made=create(s,six);s=made.state;const horizons=made.id;s=raiseConcept(s,horizons);assert.equal(conceptRecord(s,horizons).remaining,12);const integratedMoon=use(s,motionPlan(s,horizons));s=integratedMoon.state;assert.equal(s.actors.b.combatCoordinates.x,10);assert.equal(conceptRecord(s,horizons).remaining,11);validate(s);
 // Historical composed targets remain valid when their caster leaves the scene.
 const departedMoon=structuredClone(s);departedMoon.actors.a.location='elsewhere';delete departedMoon.actors.a.combatCoordinates;validate(departedMoon);assert.equal(motionPlan(departedMoon,horizons).ready,false);
 // Return an actually intercepted attack, not an invented strike.
 s=endConcept(s,horizons);const mirrorDesign={name:'Mirror of the Returning Heaven',template:k,manifestation:'concept',application:'redirection'};
 made=create(s,mirrorDesign);s=made.state;const mirror=made.id;
 const seven={name:'Sovereign of the Shattered Sky',template:k,manifestation:'fusion',application:'concord',components:[sweep,ward,sever,hunger,binding,motion,mirror]};
 const mirrorPlan=(n,id,against='kinetic')=>inspectCombatComposition(n,'a','player',{martialCounter:{technique:id,against,redirect:true}});
 assert.equal(inspectOriginalTechnique(s,'a','player',seven).ready,false);assert.equal(mirrorPlan(s,mirror).ready,false);s=raiseConcept(s,mirror);
 assert.equal(wardPlan(s,mirror).ready,false);assert.equal(mirrorPlan(s,ward).ready,false);assert.equal(mirrorPlan(s,mirror,'magical').ready,false);
 s=use(s,mirrorPlan(s,mirror)).state;assert.equal(conceptRecord(s,mirror).remaining,1);assert.equal(conceptRecord(s,mirror).demonstrated,false);
 const mirrorBlow=n=>{n.actors.b.combatCoordinates.x=1;n.actors.b.attribute=1000;const id='mirror-opposition-'+n.revision;n=gm(n,{targets:{[id]:{location:'yard',progress:0,context:{actorId:'b',description:'Opposing kinetic blow',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:80,damageKind:'kinetic'}}}}).state;const request={...q(n,id,'attempt'),actorId:'b'},prior=n.actors.b.living.health.hp,out=resolve(n,request,'defender');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.ok(out.result.combat.reflection?.damage>0,JSON.stringify(out.result.combat));assert.equal(out.result.combat.reflection.output,Math.floor(out.result.combat.counter.absorbed/2));assert.equal(out.state.actors.b.living.health.hp,prior-out.result.combat.reflection.damage);assert.equal(resolve(out.state,request,'defender').state,out.state);out.state.actors.b.attribute=10;validate(out.state);return out.state;};
 s=mirrorBlow(s);assert.equal(conceptRecord(s,mirror).remaining,1);assert.equal(conceptRecord(s,mirror).demonstrated,true);assert.equal(s.actors.a.combatGuard,undefined);
 s=endConcept(s,mirror);made=create(s,seven);s=made.state;const shattered=made.id;s=raiseConcept(s,shattered);assert.equal(conceptRecord(s,shattered).remaining,14);s=use(s,mirrorPlan(s,shattered)).state;s=mirrorBlow(s);assert.equal(conceptRecord(s,shattered).remaining,13);validate(s);
 // A mature practitioner may control two distinct demonstrated concepts,
 // rather than combine them. No shared deployment pool or extra action.
 s=endConcept(s,shattered);s=raiseConcept(s,sweep);const firstUntil=conceptRecord(s,sweep).until;s=raiseConcept(s,ward);assert.equal(view(s,'a','player').martial.manifestationControl.active,2);assert.equal(conceptRecord(s,sweep).until,firstUntil);assert.equal(conceptRecord(s,ward).remaining,2);assert.equal(options(s).find(x=>x.kind==='raise-personal-blades'&&x.subject===mirror),undefined);assert.equal(options(s).find(x=>x.kind==='raise-personal-blades'&&x.subject===sweep),undefined);assert.equal(options(s).find(x=>x.kind==='raise-personal-blades'&&x.subject===shattered),undefined);
 s.actors.b.combatCoordinates.x=12;const swept=use(s,sweepPlan(s,sweep));s=swept.state;assert.equal(conceptRecord(s,sweep).remaining,1);assert.equal(conceptRecord(s,ward).remaining,2);const parallelRecovery=view(s,'a','player').combatOptions.find(x=>x.kind==='recover'&&x.ready);if(parallelRecovery)s=step(s,parallelRecovery.targetId,'attempt');const guardedTogether=use(s,wardPlan(s,ward));s=guardedTogether.state;assert.equal(conceptRecord(s,sweep).remaining,1);assert.equal(conceptRecord(s,ward).remaining,1);s=oppose(s);validate(s);
 const expiredTogether=structuredClone(s);expiredTogether.time=firstUntil;assert.equal(conceptRecord(expiredTogether,sweep).active,false);assert.equal(conceptRecord(expiredTogether,ward).active,true);assert.equal(sweepPlan(expiredTogether,sweep).ready,false);validate(expiredTogether);
});

test('distinct body-bound Martial foundations specialise actual kinetic resistance or locomotion rather than condensing blades',async()=>{
 const {inspectOriginalTechnique}=await import('./engine.mjs');
 const {bladeManifestationPresence}=await import('./martial-depth.mjs');
 const {manifestationResistance,manifestationLocomotion}=await import('./combat.mjs');
 const {intrinsicDurability}=await import('./native-durability.mjs');
 const initial=awake(true,null,true,true);
 for(const focus of ['guard','stride']){
  let s=structuredClone(initial);
  const design={name:focus==='guard'?'The Mountain Tortoise':'The White Stag',manifestation:'body',application:'strike',pathways:[],bodyForm:{focus,appearance:focus==='guard'?'A layered shell of condensed Vital Force':'Pale antlers and swift spectral legs'}};
  const p=inspectOriginalTechnique(s,'a','player',design);assert.ok(p.ready,JSON.stringify(p));
  const request={...q(s,p.targetId),inputs:p.inputs},out=resolve(s,request,'player');assert.ok(out.result.success,JSON.stringify(out.result));assert.deepEqual(resolve(out.state,request,'player'),out);s=out.state;
  const k=p.techniqueId;
  while(s.martial.a.depth.techniques[k].practice<4)s=step(s,k+'-study');s=step(s,k+'-prove');s=step(s,'fill');
  const option=n=>nativeProgressionOptions(n,'a','player').find(x=>x.kind==='raise-personal-blades'&&x.subject===k);
  assert.equal(bladeManifestationPresence(s,'a'),null);
  const activation=option(s);assert.ok(activation);const vital=s.martial.a.vital,act=resolve(s,q(s,activation.targetId),'player');assert.ok(act.result.success,JSON.stringify(act.result));s=act.state;validate(s);
  assert.equal(s.martial.a.vital,vital-12);assert.equal(rank(s),6);
  const record=view(s,'a','player').martial.personalManifestations.find(x=>x.id===k);
  assert.equal(record.maximumBlades,undefined);assert.equal(record.maximumDeployments,3);assert.equal(record.remaining,3);assert.deepEqual(record.bodyForm,design.bodyForm);
  const presence=bladeManifestationPresence(s,'a');assert.equal(presence.foundation,k);assert.equal(presence.outputPercent,0);
  const locomotion=manifestationLocomotion(s,'a').find(x=>x.system==='martial');assert.ok(locomotion);
  if(focus==='guard'){assert.equal(presence.structuralPercent,25);assert.equal(presence.motionPercent,0);assert.ok(manifestationResistance(s,'a','kinetic').resistance>intrinsicDurability(s,'a').kinetic);}
  else{assert.equal(presence.structuralPercent,0);assert.equal(presence.motionPercent,25);assert.equal(manifestationResistance(s,'a','kinetic'),null);}
  assert.equal(manifestationResistance(s,'a','magical'),null);
  const expired=structuredClone(s);expired.time=expired.martial.a.personalBlades.until;assert.equal(bladeManifestationPresence(expired,'a'),null);assert.equal(manifestationResistance(expired,'a','kinetic'),null);assert.equal(manifestationLocomotion(expired,'a').some(x=>x.foundation===k),false);
  assert.equal(option(s),undefined);
  const duplicate={...design,name:'A renamed copy'};assert.equal(inspectOriginalTechnique(s,'a','player',duplicate).ready,false);
  if(focus==='guard'){
   // A shell that learns to shed protection and become swift after
   // absorbing a genuinely supernormal impact. This is a different
   // operation, not a larger constant or an extra energy pool.
   const evolution={name:'The Tortoise that Became the Wind',manifestation:'body',application:'strike',pathways:[],bodyForm:{focus:'guard',appearance:'A shell unfolding into streams of condensed Vital Force',evolves:k,response:'stride'}};
   assert.equal(inspectOriginalTechnique(s,'a','player',evolution).ready,false);
   const {embodiedCapability}=await import('./native-durability.mjs');
   s.actors.a.combatCoordinates={location:'yard',x:0,y:0};
   s.actors.b={controller:'defender',location:'yard',mana:10,attribute:Math.max(1000,4*(embodiedCapability(s,'a').reflexes??0)+1000),proficiency:0,living:ordinaryHuman('Independent sparring partner'),knowledge:[],combatCoordinates:{location:'yard',x:1,y:0}};
   const resistance=manifestationResistance(s,'a','kinetic').resistance;
   const blow=(name,damage,kind='kinetic')=>({location:'yard',progress:0,context:{actorId:'b',description:name,dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage,damageKind:kind}});
   const reg=gm(s,{targets:{'shell-contact':blow('Real shell contact',resistance),'shell-turn':blow('Actual responsive shell contact',resistance),'shell-faint':blow('Ordinary light contact',1),'shell-magic':blow('Unmatched magical contact',1,'magical'),'shell-repeat':blow('Second kinetic contact',1)}});
   assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
   const hit=(state,id)=>{const request={...q(state,id,'attempt'),actorId:'b'},out=resolve(state,request,'defender');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.ok(out.result.combat.hit,JSON.stringify(out.result));assert.deepEqual(resolve(out.state,request,'defender'),out);validate(out.state);return out;};
   const contact=hit(s,'shell-contact');s=contact.state;assert.equal(contact.result.combat.intrinsicProtection?.manifestation?.foundation,k);
   assert.ok(contact.result.combat.intrinsicProtection.manifestation.extraAbsorbed>0);
   const {bodyRoleWitness}=await import('./martial-depth.mjs');
   assert.equal(bodyRoleWitness(s,'a',k,'Emerging',record.until),true);
   // Exercise a separate trajectory of the same original defensive form.
   // It earns native embodiment and role-specific maturity without any
   // personal blade strikes or forced change of identity.
   let advanced=structuredClone(s);
   const opt=(state,kind)=>nativeProgressionOptions(state,'a','player').find(x=>x.kind===kind&&x.subject===k);
   const doOption=(state,kind)=>{const p=opt(state,kind);assert.ok(p,JSON.stringify({kind,martial:state.martial.a}));return step(state,p.targetId);};
   advanced.time=advanced.martial.a.personalBlades.until;
   advanced=step(advanced,'fill');advanced=step(advanced,'m0');advanced=step(advanced,'r0');advanced=step(advanced,'fill');
   advanced=doOption(advanced,'refine-personal-blades');assert.equal(advanced.martial.a.depth.techniques[k].bladeRefined,true);assert.equal(rank(advanced),6);
   for(const target of ['g0','opening','m1','g1','expansion','r1','m2','g2','r2','unification'])advanced=step(advanced,target);
   advanced=anatomy(coreReady(true,true,true,advanced),216,360);advanced=step(advanced,'fill');advanced=step(advanced,'physique');advanced=step(advanced,'golden');advanced=step(advanced,'fill');advanced=advance(advanced,'external');assert.equal(rank(advanced),16);
   assert.equal(opt(advanced,'develop-personal-blades'),undefined);
   const demonstrate=(state,stage)=>{
    state=step(state,'fill');state=doOption(state,'raise-personal-blades');
    const resistance=manifestationResistance(state,'a','kinetic').resistance;
    state.actors.a.living.health.hp=state.actors.a.living.health.maxHp=Math.max(state.actors.a.living.health.maxHp,1000000000);
    state.actors.b.attribute=Math.max(1000,4*(embodiedCapability(state,'a').reflexes??0)+1000);
    const id='body-proof-'+state.revision,registered=gm(state,{targets:{[id]:blow('Independent kinetic pressure',Math.min(100000000,resistance*10))}});
    assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));const out=hit(registered.state,id);
    assert.ok(out.result.combat.intrinsicProtection?.manifestation?.extraAbsorbed>0,JSON.stringify(out.result.combat));assert.equal(bodyRoleWitness(out.state,'a',k,stage),true);
    const n=out.state;n.time=n.martial.a.personalBlades.until;return step(n,'fill');
   };
   advanced=demonstrate(advanced,'Emerging · Stabilised');advanced=doOption(advanced,'develop-personal-blades');assert.equal(rank(advanced),16);
   advanced=step(advanced,'fill');advanced=advance(advanced,'intent');advanced=step(advanced,'fill');assert.equal(opt(advanced,'mature-personal-blades'),undefined);
   advanced=demonstrate(advanced,'Developed');advanced=doOption(advanced,'mature-personal-blades');assert.equal(rank(advanced),17);
   advanced=step(advanced,'fill');advanced=doOption(advanced,'raise-personal-blades');assert.equal(bladeManifestationPresence(advanced,'a').structuralPercent,120);assert.equal(advanced.martial.a.personalBlades.remaining,24);validate(advanced);
   assert.equal(inspectOriginalTechnique(s,'a','player',evolution).ready,false);
   s.time=s.martial.a.personalBlades.until;s=step(s,'fill');s=step(s,'m0');s=step(s,'r0');s=step(s,'fill');
   const learned=inspectOriginalTechnique(s,'a','player',evolution);assert.ok(learned.ready,JSON.stringify(learned));
   const made=resolve(s,{...q(s,learned.targetId),inputs:learned.inputs},'player');assert.ok(made.result.success,JSON.stringify(made.result));s=made.state;const child=learned.techniqueId;
   while(s.martial.a.depth.techniques[child].practice<4)s=step(s,child+'-study');s=step(s,child+'-prove');s=step(s,'fill');
   const raise=n=>nativeProgressionOptions(n,'a','player').find(x=>x.kind==='raise-personal-blades'&&x.subject===child),current=n=>view(n,'a','player').martial.personalManifestations.find(x=>x.id===child);
   const activation=raise(s);assert.ok(activation);const before=s.martial.a.vital;s=step(s,activation.targetId);assert.equal(s.martial.a.vital,before-18);const expiry=current(s).until;
   assert.equal(current(s).activeFocus,'guard');assert.equal(current(s).remaining,3);
   // Insufficient or unmatched contact cannot trigger the change.
   const weak=hit(s,'shell-faint');assert.equal(weak.result.combat.intrinsicProtection?.transition,undefined);assert.equal(current(weak.state).activeFocus,'guard');
   const magic=hit(s,'shell-magic');assert.equal(magic.result.combat.intrinsicProtection?.transition,undefined);assert.equal(current(magic.state).activeFocus,'guard');
   // A committed attack has first claim on the last pulse of this exact
   // deployment. An unrelated deployment must not reserve it.
   {const {turnBodyForm}=await import('./martial-depth.mjs');const scarce=structuredClone(s);scarce.martial.a.personalBlades.remaining=1;const baseline=1,report={manifestation:{foundation:child},absorbed:2};assert.equal(turnBodyForm(scarce,'a',report,baseline,{root:child,uses:1}),null);assert.equal(scarce.martial.a.personalBlades.remaining,1);assert.equal(turnBodyForm(scarce,'a',report,baseline,{root:k,uses:1}).remaining,0);}
   const turned=hit(s,'shell-turn');s=turned.state;assert.deepEqual(turned.result.combat.intrinsicProtection.transition,{foundation:child,from:'guard',to:'stride',remaining:2,until:expiry});
   assert.equal(current(s).activeFocus,'stride');assert.equal(current(s).remaining,2);assert.equal(current(s).until,expiry);assert.equal(manifestationResistance(s,'a','kinetic'),null);assert.ok(bladeManifestationPresence(s,'a').motionPercent>0);assert.equal(rank(s),6);
   const repeated=hit(s,'shell-repeat');s=repeated.state;assert.equal(repeated.result.combat.intrinsicProtection?.transition,undefined);assert.equal(current(s).remaining,2);
   s.time=expiry;s=step(s,'fill');s=step(s,raise(s).targetId);assert.equal(current(s).activeFocus,'guard');assert.equal(current(s).remaining,3);assert.equal(s.martialTechniques[child].bodyForm.evolves,k);validate(s);
  }
 }
});

test('independent Martial courier originates a personal movement expression and earns its role evidence through scheduled duty',async()=>{
 const {inspectOriginalTechnique,nextNpcTurn}=await import('./engine.mjs');
 const {bodyRoleWitness}=await import('./martial-depth.mjs');
 const {manifestationLocomotion,prepareCombat}=await import('./combat.mjs');
 let s=awake(true,null,true,true);
 s.actors.a.controller='world';s.actors.a.combatCoordinates={location:'yard',x:0,y:0};
 s.actors.a.agency={personality:{ambition:35,diligence:90,caution:65,compassion:60,sociability:25},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted',routine:{interval:1,nextAt:s.time}};
 const design={name:'Thread of the Returning Road',application:'strike',pathways:[],manifestation:'body',bodyForm:{focus:'stride',appearance:'Silver threads of condensed Vital Force following the courier’s footsteps'}};
 assert.throws(()=>inspectOriginalTechnique(s,'a','player',design),/unauthorized/);
 const p=inspectOriginalTechnique(s,'a','gm',design);assert.ok(p.ready,JSON.stringify(p));
 const request={...q(s,p.targetId),inputs:p.inputs},created=resolve(s,request,'gm');assert.ok(created.result.success,JSON.stringify(created.result));assert.deepEqual(resolve(created.state,request,'gm'),created);s=created.state;
 const k=p.techniqueId;assert.equal(s.martial.a.depth.techniques[k].proven,false);
 const add=(state,id,intent='cultivate-martial')=>{state.actors.a.agency.goals.push({id:'courier-'+state.revision+'-'+id,targetId:id,intent,motive:'duty',priority:100,repeat:false,done:false});};
 const turn=(state,id)=>{state.time=Math.max(state.time,state.actors.a.agency.routine.nextAt);validate(state);const request=nextNpcTurn(state,'world');assert.ok(request,JSON.stringify({id,time:state.time,next:state.actors.a.agency.routine.nextAt}));const out=resolve(state,request,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.ok(out.result.success,JSON.stringify(out.result));assert.equal(out.result.npcAction.targetId,id);assert.deepEqual(resolve(out.state,request,'world'),out);validate(out.state);return out;};
 while(s.martial.a.depth.techniques[k].practice<4){add(s,k+'-study');s=turn(s,k+'-study').state;}
 add(s,k+'-prove');s=turn(s,k+'-prove').state;assert.ok(s.martial.a.depth.techniques[k].proven);
 add(s,'fill');s=turn(s,'fill').state;
 const reg=gm(s,{targets:{'courier-raise':t('raise-personal-blades',{subject:k,vitalCost:10,seconds:3,dc:8})}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 add(s,'courier-raise');const before=s.martial.a.vital;s=turn(s,'courier-raise').state;assert.equal(s.martial.a.vital,before-12);
 const expiry=s.martial.a.personalBlades.until,motor=manifestationLocomotion(s,'a').find(x=>x.foundation===k);assert.ok(motor);
 const route={location:'yard',progress:0,context:{actorId:'a',description:'Carry a time-sensitive dispatch along the known road',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'reposition',from:{x:0,y:0},to:{x:motor.speed*10,y:0},requires:['movement'],repeatable:true}};
 const plan=prepareCombat(s,{actorId:'a',intent:'attempt'},route,2);assert.equal(plan.manifestationMotion?.foundation,k,JSON.stringify(plan));
 const registered=gm(s,{targets:{'courier-road':route}});assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;
 add(s,'courier-road','attempt');const arrived=turn(s,'courier-road');s=arrived.state;
 assert.equal(arrived.result.combat.moved,true);assert.equal(arrived.result.combat.targetId,'courier-road');assert.equal(arrived.result.combat.manifestationMotion?.foundation,k);assert.equal(s.actors.a.combatCoordinates.x,route.combat.to.x);
 assert.ok(bodyRoleWitness(s,'a',k,'Emerging',expiry));assert.equal(s.martial.a.personalBlades.remaining,3);assert.equal(s.martial.a.personalBlades.until,expiry);assert.equal(s.martial.a.depth.techniques[k].bladeRefined,undefined);validate(s);
});
