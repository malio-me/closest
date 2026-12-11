import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,resolveWithinTime,validate,view,nativeProgressionOptions} from './engine.mjs';
import {meridians,gates} from './martial-mc01.mjs';
import {martialProductionFoundation,martialWorldLaw} from './world-martial-law.mjs';
const fresh=()=>createStartingWorld({campaignId:'mc01-world',playerName:'Mira',region:'dravaryn',creation:{origin:'commoner',discipline:'martial'}});
function harness(s){s.actors.a.attribute=100;return {get state(){return s;},act(targetId,intent='cultivate-martial'){const q={requestId:'mc-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId};const r=resolve(s,q,'player');if(r.result.status==='committed'){s=r.state;validate(s);}return r.result;},step(k,intent){const r=this.act(k,intent);assert.equal(r.status,'committed',k+': '+JSON.stringify(r));assert.equal(r.success,true,k+': '+JSON.stringify(r));return r;}};}
test('production MC-01 has all conventional anatomy, genuine nontrivial dependencies, refinement and 24 realm definitions',()=>{
 const f=martialProductionFoundation(),l=f.martialLaws[martialWorldLaw];assert.equal(meridians.length,216);assert.equal(gates.length,360);
 for(const k of meridians){assert.ok(l.pathways[k]);assert.ok(l.depth.refinement[k]>2);}
 for(const k of gates)assert.ok(l.pathways[k].requires.some(x=>meridians.includes(x)));
 assert.equal(l.pathways['meridian-primary-1'].requires.length,0);assert.ok(l.pathways['meridian-primary-12'].requires.length);assert.ok(l.pathways['meridian-integration-28'].requires.length);
 assert.equal(l.mc01.network[2].meridians,108);assert.equal(Object.keys(l.mc01.embodiment).length,5);assert.equal(Object.keys(l.mc01.apex).length,6);assert.equal(Object.keys(f.martialTechniques).length,9);
 assert.equal(l.refinementLaw.version,1);assert.equal(Object.keys(f.supremeInheritances).length,10);
});
test('normal Martial character earns physiological realms and awakening, not elapsed time or free Vital Force',()=>{
 const h=harness(fresh()),l=h.state.martialLaws[martialWorldLaw];
 assert.equal(view(h.state,'a','player').martial.realm.number,0);assert.equal(h.state.martial.a.vital,0);
 assert.equal(h.act('mc-awaken').status,'rejected');assert.equal(h.act('mc-prove-organ').status,'rejected');assert.equal(h.act('road-stillstone','move').status,'rejected');
 const hp=h.state.actors.a.living.health.maxHp;
 for(const [i,tissue] of ['flesh','tendon','bone','marrow','organ'].entries()){
  for(let j=0;h.state.martial.a.training[tissue]<l.benchmarks[tissue]&&j<10;j++)h.step('mc-condition-'+tissue);
  h.step('mc-prove-'+tissue);assert.equal(view(h.state,'a','player').martial.realm.number,i+1);
 }
 assert.equal(h.state.actors.a.living.health.maxHp,hp+529);h.step('mc-awaken');assert.equal(view(h.state,'a','player').martial.realm.number,6);assert.equal(h.state.martial.a.vital,0);
 assert.equal(h.state.embodiedAscension,true);assert.ok(h.state.actors.a.living.health.maxStamina>100);assert.equal(h.state.actors.a.living.health.stamina,100);
 assert.equal(view(h.state,'a','player').embodiedCapability.force,40);assert.equal(view(h.state,'a','player').embodiedCapability.speed,16);
 assert.equal(h.act('mc-open-meridian-primary-1').reason,'vital-force');h.step('mc-circulate');const v=h.state.martial.a.vital;
 assert.equal(h.act('mc-open-meridian-primary-2').reason,'martial-capability');
 const before=JSON.stringify(h.state),options=nativeProgressionOptions(h.state,'a','player');assert.ok(options.some(x=>x.targetId==='mc-open-meridian-primary-1'));assert.ok(!options.some(x=>x.targetId==='mc-open-meridian-primary-2'));assert.equal(JSON.stringify(h.state),before);assert.throws(()=>nativeProgressionOptions(h.state,'a','other'),/unauthorized/);assert.equal(h.act('mc-open-gate-foundation-1').reason,'martial-capability');
 h.step('mc-open-meridian-primary-1');assert.equal(h.state.martial.a.vital,v-2);
 h.step('mc-open-gate-foundation-1');h.step('mc-refine-meridian-primary-1');assert.equal(h.act('mc-prove-opening').reason,'martial-capability');
 assert.equal(view(h.state,'a','player').martial.realm.number,6);assert.equal(h.state.actors.a.living.development.potential.filter(x=>x.group.startsWith('martial')).length,6);
 const paid=(id)=>{const cost=h.state.targets[id].martial.vitalCost;while(h.state.martial.a.vital<cost)h.step('mc-circulate');return h.step(id);};
 for(let i=2;i<=12;i++)paid('mc-open-meridian-primary-'+i);
 for(let i=2;i<=4;i++)paid('mc-refine-meridian-primary-'+i);
 for(let i=2;i<48;i++)paid('mc-open-gate-foundation-'+i);
 assert.equal(h.act('mc-prove-opening').reason,'martial-capability');
 paid('mc-open-gate-foundation-48');paid('mc-prove-opening');
 const v7=view(h.state,'a','player').martial;
 assert.equal(v7.realm.number,7);assert.equal(v7.anatomy.meridians,12);assert.equal(v7.anatomy.gates,48);assert.equal(v7.anatomy.refined,4);assert.equal(h.act('mc-prove-expansion').reason,'martial-capability');
});
test('all conventional positions and later realm actions are reachable through registered world targets without grant',()=>{
 const s=fresh(),l=s.martialLaws[martialWorldLaw];
 for(const k of [...meridians,...gates])assert.equal(s.targets['mc-open-'+k].martial.subject,k);
 for(const k of meridians)assert.equal(s.targets['mc-refine-'+k].martial.subject,k);
 for(const [k,v] of Object.entries({...l.mc01.embodiment,...l.mc01.apex}))assert.equal(s.targets['mc-advance-'+k].martial.vitalCost,v.cost);
 assert.equal(s.targets['mc-advance-worldborne'].location,'martial-stillstone-realm');assert.equal(s.targets['road-stillstone'].martialAccess.realm,22);assert.equal(s.martial.a.mc01.core,false);
 assert.ok(s.actors.a.living.development.constitutions.every(c=>c.expression==='dormant'));validate(s);
});

import {prepareMartial} from './martial.mjs';
function inheritedFixture(id){
 const s=fresh(),d=s.actors.a.living.development;
 if(!d.ancestry.lineages.includes(id))d.ancestry.lineages.push(id);
 if(!d.constitutions.some(c=>c.id===id))d.constitutions.push({id,nativeLaw:'martial-v1',origin:'inherited',lineage:id,expression:'dormant'});
 validate(s);return s;
}
function awakenFixture(s){
 const h=harness(s),l=h.state.martialLaws[martialWorldLaw];
 for(const tissue of ['flesh','tendon','bone','marrow','organ']){
  while(h.state.martial.a.training[tissue]<l.benchmarks[tissue])h.step('mc-condition-'+tissue);
  h.step('mc-prove-'+tissue);
 }
 h.step('mc-awaken');return h;
}
test('Nine Heavenly Dantian creates threefold real reserve immediately upon earned awakening without filling it',()=>{
 const ordinary=awakenFixture(fresh()),born=awakenFixture(inheritedFixture('nine-heavenly-dantian'));
 const a=view(ordinary.state,'a','player').martial,b=view(born.state,'a','player').martial;
 assert.equal(b.capacity,a.capacity*3);assert.equal(b.vital,0);assert.equal(b.realm.number,6);assert.equal(born.state.martial.a.gifts,undefined);
 assert.equal(view(born.state,'a','player').inheritances,undefined);
 const original=born.state.martial.a.vital;born.step('mc-circulate');assert.ok(born.state.martial.a.vital>original);assert.ok(born.state.martial.a.vital<=b.capacity);validate(born.state);
});
test('Thousandfold Heavenly Meridian supports parallel conventional openings before expression while retaining dependencies and individual costs',()=>{
 const h=awakenFixture(inheritedFixture('thousandfold-heavenly-meridian')),ordinary=awakenFixture(fresh());
 const s=h.state,n=ordinary.state,actorId='a',q={actorId},p={...structuredClone(s.targets['mc-circulate']),martial:{...structuredClone(s.targets['mc-circulate'].martial),effort:1}};
 const base=prepareMartial(n,q,p),innate=prepareMartial(s,q,p);assert.equal(innate.gain,base.gain*3);assert.deepEqual(innate.action,base.action);
 h.step('mc-circulate');while(h.state.martial.a.vital<24)h.step('mc-circulate');
 const target={location:h.state.targets['mc-open-meridian-primary-1'].location,progress:0,martial:{law:martialWorldLaw,kind:'open-linked-pathways',seconds:12,cost:0,dc:1,vitalCost:2,pathways:Array.from({length:12},(_,i)=>'meridian-primary-'+(i+1))}};
 const rejected=prepareMartial(n,q,target);assert.ok(rejected.reason);
 const missing=structuredClone(target);missing.martial.pathways.reverse();assert.equal(prepareMartial(h.state,q,missing).reason,'martial-capability');
 const plan=prepareMartial(h.state,q,target);assert.equal(plan.p.vitalCost,24);assert.equal(plan.opened.length,12);assert.deepEqual(h.state.martial.a.open,[]);
 const before=h.state,registered=resolve(before,{requestId:'register-thousandfold',campaignId:before.campaignId,expectedRevision:before.revision,rulesVersion:before.rulesVersion,intent:'gm-register',inputs:{targets:{'thousandfold-open':target}}},'gm');assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));
 const next=harness(registered.state),v=next.state.martial.a.vital;next.step('thousandfold-open');assert.equal(next.state.martial.a.vital,v-24);assert.equal(view(next.state,'a','player').martial.anatomy.meridians,12);assert.equal(view(next.state,'a','player').martial.realm.number,6);assert.equal(view(next.state,'a','player').inheritances,undefined);validate(next.state);
});

import {supremeAfter,supremeAccess} from './martial-supreme.mjs';
import {integrityProtection} from './martial-identity.mjs';
test('Unbroken Body naturally prevents bounded kinetic structural injury without negating HP damage or fatal impacts',()=>{
 const s=inheritedFixture('heavens-unbroken-body'),p={onSuccess:{damage:20,damageKind:'kinetic',injury:{site:'arm',description:'Impact'}}};
 const n=integrityProtection(s,'a',{},p,true);assert.equal(n.constitution,'heavens-unbroken-body');assert.equal(n.plan.onSuccess.damage,20);assert.equal(n.plan.onSuccess.injury,undefined);assert.ok(p.onSuccess.injury);assert.equal(s.martial.a.vital,0);
 for(const patch of [{damage:26},{fatal:true},{damageKind:'magical'}]){const x={onSuccess:{...p.onSuccess,...patch}};assert.equal(integrityProtection(s,'a',{},x,true).constitution,undefined);}
 assert.equal(integrityProtection(fresh(),'a',{},p,true).constitution,undefined);validate(s);
});
test('War Body converts actual surviving kinetic loss into existing Vital Force without active furnace',()=>{
 const h=awakenFixture(inheritedFixture('primordial-heavenly-war-body')),s=h.state,cap=view(s,'a','player').martial.capacity;
 const impact={onSuccess:{damage:8,damageKind:'kinetic'}};
 assert.deepEqual(supremeAfter(s,'a',{},impact,true,{hp:0,hpDelta:-8},cap),[]);assert.equal(s.martial.a.vital,0);
 assert.deepEqual(supremeAfter(s,'a',{},impact,true,{hp:80,hpDelta:0},cap),[]);
 assert.deepEqual(supremeAfter(s,'a',{},impact,true,{hp:80,hpDelta:-8},cap),[{constitution:'primordial-heavenly-war-body',vitalDelta:4}]);assert.equal(s.martial.a.vital,4);assert.equal(s.martial.a.gifts,undefined);validate(s);
});
test('Origin Eyes permit native analysis without activating a timed gift but respect sensory injury',()=>{
 const s=awakenFixture(inheritedFixture('eyes-of-martial-origin')).state,t={context:{seconds:2,requiresKnowledge:['observed'],successFacts:['inferred']},martialAccess:{law:martialWorldLaw,supreme:{trait:'eyes-of-martial-origin'}}};
 assert.equal(supremeAccess(s,t,'a'),true);assert.equal(s.martial.a.gifts,undefined);
 const n=structuredClone(s);n.actors.a.living.health.injuries.push({id:'blind',site:'eye',description:'Obscured vision',blocks:['sight']});assert.equal(supremeAccess(n,t,'a'),false);
 assert.equal(supremeAccess(awakenFixture(fresh()).state,t,'a'),false);
});
test('Myriad Weapon Sovereign realizes compatible proven technique relationships in one paid practice without granting proof',()=>{
 let h=awakenFixture(inheritedFixture('myriad-weapon-sovereign'));h.step('mc-circulate');h.step('mc-open-meridian-primary-1');
 const s=h.state,base={law:martialWorldLaw,pathways:['meridian-primary-1'],sea:false,benchmark:40,vitalCost:1,modifier:1};
 const martialTechniques={sword:{...base,name:'Sword form',applications:['cut']},blade:{...base,name:'Blade form',applications:['cut']},spear:{...base,name:'Spear form',applications:['thrust']}},targets={};
 for(const id of Object.keys(martialTechniques))for(const kind of ['study-technique','prove-technique'])targets[kind+'-'+id]={location:s.targets['mc-circulate'].location,progress:0,martial:{law:martialWorldLaw,kind,subject:id,seconds:2,dc:1,cost:0,vitalCost:1,...(kind==='study-technique'?{effort:1}:{})}};
 const r=resolve(s,{requestId:'weapon-register',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{martialTechniques,targets}},'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));h=harness(r.state);
 while((h.state.martial.a.depth?.techniques.sword?.practice??0)<40){if(!h.state.martial.a.vital)h.step('mc-circulate');h.step('study-technique-sword');}h.step('prove-technique-sword');
 if(h.state.martial.a.vital<2)h.step('mc-circulate');
 const v=h.state.martial.a.vital;h.step('study-technique-blade');assert.equal(h.state.martial.a.vital,v-1);assert.deepEqual(h.state.martial.a.depth.techniques.blade,{practice:40,proven:false});h.step('study-technique-spear');assert.ok(h.state.martial.a.depth.techniques.spear.practice<40);assert.equal(h.state.martial.a.gifts,undefined);validate(h.state);
});

import {supremeProtection} from './martial-supreme.mjs';
test('Void Emperor Physique naturally disperses magical delivery and converts a portion into awakened Vital Force',()=>{
 const h=awakenFixture(inheritedFixture('void-emperor-physique')),s=h.state,cap=view(s,'a','player').martial.capacity;
 const impact={onSuccess:{damage:24,damageKind:'magical'}},p=supremeProtection(s,'a',{},impact,true);
 assert.equal(p.absorbed,12);assert.equal(p.plan.onSuccess.damage,12);assert.equal(s.martial.a.vital,0);
 const events=supremeAfter(s,'a',{},p.plan,true,{hp:80,hpDelta:-12,supremeProtection:p.effects},cap);
 assert.deepEqual(events,[{constitution:'void-emperor-physique',vitalDelta:6,source:'absorbed-magic'}]);assert.equal(s.martial.a.vital,6);
 assert.equal(supremeProtection(s,'a',{}, {onSuccess:{damage:24,damageKind:'kinetic'}},true).absorbed,0);
 assert.equal(supremeProtection(fresh(),'a',{},impact,true).absorbed,0);
 const unenrolled=structuredClone(s);delete unenrolled.martial.a;assert.equal(supremeProtection(unenrolled,'a',{},impact,true).absorbed,12);
 assert.equal(s.martial.a.gifts,undefined);validate(s);
});
test('Adaptive War Body develops a bounded natural resistance only after actual survived exposure',()=>{
 const h=awakenFixture(inheritedFixture('primordial-adaptive-war-body')),s=h.state,cap=view(s,'a','player').martial.capacity,id='primordial-adaptive-war-body';
 const hazard={onSuccess:{damage:20,damageKind:'environment'}},spirit={onSuccess:{damage:20,damageKind:'spiritual'}};
 assert.equal(supremeProtection(s,'a',{},hazard,true).absorbed,0);
 assert.deepEqual(supremeAfter(s,'a',{},hazard,true,{hp:80,hpDelta:0},cap),[]);
 assert.deepEqual(supremeAfter(s,'a',{},hazard,true,{hp:0,hpDelta:-20},cap),[]);
 assert.equal(s.martial.a.gifts,undefined);
 assert.deepEqual(supremeAfter(s,'a',{},hazard,true,{hp:80,hpDelta:-20},cap),[{constitution:id,adapted:'environment',natural:true}]);validate(s);
 assert.equal(view(s,'a','player').martial.gifts,undefined);assert.equal(supremeProtection(s,'a',{},hazard,true).absorbed,10);
 assert.equal(supremeProtection(s,'a',{},spirit,true).absorbed,0);
 const other=supremeAfter(s,'a',{},spirit,true,{hp:60,hpDelta:-20},cap);assert.deepEqual(other,[]);assert.equal(s.martial.a.gifts[id].adapted,'environment');
 const expired=structuredClone(s);expired.time=expired.martial.a.gifts[id].until+1;assert.equal(supremeProtection(expired,'a',{},hazard,true).absorbed,0);
 assert.equal(supremeAfter(expired,'a',{},spirit,true,{hp:60,hpDelta:-20},cap)[0].adapted,'spiritual');assert.equal(supremeProtection(expired,'a',{},spirit,true).absorbed,10);
 const forged=structuredClone(s);forged.actors.a.living.development.constitutions=forged.actors.a.living.development.constitutions.filter(c=>c.id!==id);assert.throws(()=>validate(forged),/constitution gift state/);
 assert.equal(s.martial.a.vital,0);assert.equal(view(s,'a','player').martial.realm.number,6);validate(expired);
});

test('high-workload Martial foundation preserves native law, proof gates and meaningful actual conditioning time',()=>{
 const base=martialProductionFoundation(),high=martialProductionFoundation({progressionDifficulty:'high'}),l=high.martialLaws[martialWorldLaw];
 assert.deepEqual(Object.values(l.benchmarks),[14400,20160,28224,39514,55319]);
 assert.deepEqual(l.healthGains,base.martialLaws[martialWorldLaw].healthGains);
 assert.equal(Object.keys(l.pathways).length,Object.keys(base.martialLaws[martialWorldLaw].pathways).length);
 assert.ok(l.depth.refinement['meridian-integration-1']>l.depth.refinement['meridian-primary-1']*10);
 const techniques=Object.values(high.martialTechniques);
 for(let i=1;i<techniques.length;i++)assert.ok(techniques[i].benchmark>techniques[i-1].benchmark*1.6);
 assert.throws(()=>martialProductionFoundation({progressionDifficulty:'invalid'}),/difficulty/);
 const s=createStartingWorld({campaignId:'mc01-high',playerName:'Mira',region:'dravaryn',creation:{origin:'commoner',discipline:'martial'},progressionDifficulty:'high'});
 assert.deepEqual(s.martialLaws[martialWorldLaw].benchmarks,l.benchmarks);
 s.actors.a.attribute=100;
 const request=targetId=>({requestId:'high-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'cultivate-martial',targetId});
 const initial=view(s,'a','player').martial;
 assert.deepEqual(initial.conditioning,{tissue:'flesh',current:0,required:14400});
 assert.equal(resolve(s,request('mc-prove-flesh'),'player').result.status,'rejected');
 const q=request('mc-condition-flesh'),plan=prepareMartial(s,q,s.targets[q.targetId]);
 assert.ok(plan.gain>0&&plan.gain<14400);
 const r=resolveWithinTime(s,{...q,inputs:{sustainedSessions:30}},'player',s.time+3600,true);
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));
 const n=r.state,spent=r.result.sustained.sessions;
 assert.ok(spent>0&&spent<=30);assert.equal(r.result.elapsed,spent*120);
 assert.equal(n.martial.a.training.flesh,Math.min(l.benchmarks.flesh,spent*plan.gain));
 assert.equal(n.actors.a.living.health.stamina,s.actors.a.living.health.stamina-4*spent);
 assert.equal(r.result.staminaDelta,-4*spent);
 assert.equal(view(n,'a','player').martial.realm.number,0);
 assert.equal(view(n,'a','player').martial.conditioning.current,n.martial.a.training.flesh);
 validate(n);
 const next={...request('mc-prove-flesh'),expectedRevision:n.revision,requestId:'high-proof-after-training'};
 if(n.martial.a.training.flesh<l.benchmarks.flesh||n.actors.a.living.health.stamina<12)assert.equal(resolve(n,next,'player').result.status,'rejected');
 else assert.equal(resolve(n,next,'player').result.status,'committed');
});

test('high-workload physical training stops at actual stamina, and ordinary rest restores the same reserve',()=>{
 const s=createStartingWorld({campaignId:'mc01-fatigue',playerName:'Mira',region:'dravaryn',creation:{origin:'commoner',discipline:'martial'},progressionDifficulty:'high'});
 // Isolated tired actor, not an attained-rank or training fixture.
 s.actors.a.attribute=100;s.actors.a.living.health.stamina=9;
 const q={requestId:'fatigue-session',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'cultivate-martial',targetId:'mc-condition-flesh',inputs:{sustainedSessions:20}};
 const out=resolveWithinTime(s,q,'player',s.time+2400,true);
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));
 assert.equal(out.result.sustained.sessions,2);assert.equal(out.result.sustained.stop,'stamina');
 assert.equal(out.result.staminaDelta,-8);assert.equal(out.state.actors.a.living.health.stamina,1);
 assert.equal(out.result.elapsed,240);assert.equal(out.state.martial.a.proofs.length,0);
 const retry={...q,requestId:'fatigue-retry',expectedRevision:out.state.revision};delete retry.inputs;
 assert.equal(resolve(out.state,retry,'player').result.reason,'stamina');
 const n=out.state,rest=Object.entries(n.targets).find(([,t])=>t.location===n.actors.a.location&&t.healthCare?.kind==='rest'&&t.healthCare.manaRecovery&&t.healthCare.uses>0&&!t.healthCare.patient&&!t.healthCare.knowledge);
 assert.ok(rest,'ordinary public recovery must exist');
 const rested=resolve(n,{...retry,requestId:'fatigue-rest',intent:'rest',targetId:rest[0]},'player');
 assert.equal(rested.result.status,'committed',JSON.stringify(rested.result));
 assert.ok(rested.state.actors.a.living.health.stamina>1);
 assert.equal(rested.state.martial.a.training.flesh,n.martial.a.training.flesh);
 validate(rested.state);
});

test('Thousandfold innate parallel flow sustains separately earned bodily manifestations with independent funding and expiry',async()=>{
 const {inspectOriginalTechnique}=await import('./engine.mjs');
 const {bladeManifestationPresence,bladeControlLimit}=await import('./martial-depth.mjs');
 const {manifestationResistance,manifestationLocomotion}=await import('./combat.mjs');
 const request=(s,targetId,intent='cultivate-martial',inputs)=>({requestId:'parallel-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId,...(inputs?{inputs}:{})});
 const pay=(s,targetId,inputs)=>{const q=request(s,targetId,'cultivate-martial',inputs),out=resolve(s,q,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));assert.deepEqual(resolve(out.state,q,'player'),out);validate(out.state);return out.state;};
 const fill=s=>{while(s.martial.a.vital<view(s,'a','player').martial.capacity)s=pay(s,'mc-circulate');return s;};
 const learn=(s,focus)=>{
  s=fill(s);const design={name:focus==='guard'?'Iron-root Mantle':'River-step Mantle',application:'strike',pathways:[],manifestation:'body',bodyForm:{focus,appearance:focus==='guard'?'Root-shaped armour along the torso':'Flowing ribbons of Vital Force around the legs'}};
  const p=inspectOriginalTechnique(s,'a','player',design);assert.ok(p.ready,JSON.stringify(p));s=pay(s,p.targetId,p.inputs);const id=p.techniqueId;
  while(s.martial.a.depth.techniques[id].practice<4)s=pay(fill(s),id+'-study');
  s=pay(fill(s),id+'-prove');return [s,id];
 };
 const option=(s,k)=>nativeProgressionOptions(s,'a','player').find(x=>x.kind==='raise-personal-blades'&&x.subject===k);
 const records=s=>view(s,'a','player').martial.personalManifestations;
 for(const inherited of [false,true]){
  let s=awakenFixture(inherited?inheritedFixture('thousandfold-heavenly-meridian'):fresh()).state,guard,stride;
  [s,guard]=learn(s,'guard');[s,stride]=learn(s,'stride');s=fill(s);
  assert.equal(bladeControlLimit(s,'a'),inherited?2:1);
  const initial=s.martial.a.vital;s=pay(s,option(s,guard).targetId);assert.equal(s.martial.a.vital,initial-12);
  const first=records(s).find(x=>x.id===guard),expiry=first.until;
  assert.equal(first.remaining,3);assert.ok(manifestationResistance(s,'a','kinetic'));
  if(!inherited){assert.equal(option(s,stride),undefined);continue;}
  const second=option(s,stride);assert.ok(second,JSON.stringify(nativeProgressionOptions(s,'a','player')));
  s=pay(s,second.targetId);assert.equal(s.martial.a.vital,initial-24);
  assert.equal(view(s,'a','player').martial.manifestationControl.active,2);
  assert.equal(records(s).find(x=>x.id===guard).until,expiry);
  assert.equal(records(s).find(x=>x.id===stride).remaining,3);
  assert.equal(bladeManifestationPresence(s,'a',0,'resistance').foundation,guard);
  assert.equal(bladeManifestationPresence(s,'a',0,'motion').foundation,stride);
  assert.equal(manifestationResistance(s,'a','kinetic').foundation,guard);
  assert.equal(manifestationLocomotion(s,'a').find(x=>x.system==='martial').foundation,stride);
  assert.equal(option(s,guard),undefined);assert.equal(option(s,stride),undefined);
  const expired=structuredClone(s);expired.time=expiry;assert.equal(records(expired).find(x=>x.id===guard).active,false);assert.equal(records(expired).find(x=>x.id===stride).active,true);assert.equal(manifestationResistance(expired,'a','kinetic'),null);validate(expired);
  // An independent practitioner may select a registered protective
  // expression as an ordinary duty, not a free GM activation.
  s.time=records(s).find(x=>x.id===stride).until;s=fill(s);
  const raise=option(s,guard);assert.ok(raise);
  const target={location:s.actors.a.location,progress:0,martial:{law:martialWorldLaw,kind:'raise-personal-blades',subject:guard,seconds:3,cost:0,dc:8,vitalCost:10}};
  const reg=resolve(s,{requestId:'npc-body-registration-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{targets:{'npc-root-mantle':target}}},'gm');
  assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
  // Disposable fixture changes control; player-only persona cannot follow it.
  delete s.personas.a;
  s.actors.a.controller='world';s.actors.a.agency={personality:{ambition:30,diligence:90,caution:70,compassion:60,sociability:20},relationships:{},goals:[{id:'protect-self',targetId:'npc-root-mantle',intent:'cultivate-martial',motive:'duty',priority:100,repeat:false,done:false}],memory:[],consents:[],shareable:[],carePolicy:'trusted',routine:{interval:1,nextAt:s.time}};
  // Resolve this actor's own due turn; the global scheduler may choose
  // another resident of the production world first.
  validate(s);const turn=request(s,'a','npc-turn');
  const out=resolve(s,turn,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.ok(out.result.success,JSON.stringify(out.result));assert.equal(out.result.npcAction.targetId,'npc-root-mantle');assert.equal(out.state.martial.a.vital,s.martial.a.vital-12);assert.deepEqual(resolve(out.state,turn,'world'),out);validate(out.state);
 }
});
