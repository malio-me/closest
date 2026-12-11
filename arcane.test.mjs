import {t,gm,q,act,step,reject,av,setup,know,fill,ready,middleSetup,firstFive,midReady,midProof,advancedSetup,advancedReady,advancedProof,apexSetup,currentArcaneSetup,currentApexSetup,renewWorld,apexProof,apexReady} from './arcane-test-fixture.mjs';
import {arcaneAptitudes,arcaneHeritage,withArcaneIdentity,deepenArcaneLaw} from './arcane-identity.mjs';
import {populationWeights} from './inheritance.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fixture,resolve,resolveEncounter,validate,view,worldView,nextNpcTurn,nativeProgressionOptions} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {candidateArcaneLaw,circles} from './arcane.mjs';
import {withArcaneRefinement} from './arcane-refinement.mjs';
import {prepare,reconcile} from './bridge.mjs';
import {decode} from './cloud-adapter.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';
test('recovered twenty-one Circle names and six implemented capability stages',()=>{assert.equal(circles.length,21);assert.equal(circles[20],'Absolute Magus');let s=ready();for(let i=1;i<=5;i++){s=fill(s);if(i>1){s=step(s,'study-'+['focus','extend','shape','stabilize'][i-2]);for(const k of ['weave','practice','prove'])s=step(s,k+'-'+i);}for(const g of ['channel','node','junction','affinity','formation'])s=step(s,g+'-'+i);s=step(s,'circle-'+i);}assert.equal(av(s).circle.number,5);assert.equal(av(s).circle.name,'High Magister');assert.equal(av(s).circle.next,'Grand Magister');assert.equal(av(s).capacity,300);assert.equal(av(s).structures.length,26);});
test('Circle advancement requires anatomy and proven complexity, not time or generic mastery',()=>{let s=setup();s.time=100000;reject(s,'circle-1');s=step(s,'ignite');reject(s,'node-1');reject(s,'circle-1');reject(s,'study-extend');for(const g of ['channel','node','junction','affinity','formation'])s=step(s,g+'-1');reject(s,'circle-1');reject(s,'weave-1');s=know(s);for(const k of ['flame','lance'])s=step(s,'study-'+k);s=step(s,'weave-1');reject(s,'prove-1');s=step(s,'practice-1');s=step(s,'prove-1');const before=s.actors.a.mana;s=step(s,'circle-1');assert.equal(s.actors.a.mana,before-4);assert.equal(av(s).capacity,120);reject(s,'circle-3');});
test('authorised repeated spell practice preserves preparation, resource cost and separate proof',()=>{
 let s=step(currentArcaneSetup('F'),'ignite');s=know(s);for(const k of ['flame','lance'])s=step(s,'study-'+k);s=step(s,'weave-1');
 s.targets['practice-1'].arcane.effort=1;
 const request=q(s,'practice-1'),opts={repeat:5,worldTurns:0};const batch=lockedGameplayOperation(s,request,'player',opts);
 assert.equal(batch.result.status,'committed',JSON.stringify(batch.result));assert.equal(batch.state.arcane.a.spells['spell-1'].proven,false);
 let individual=s;for(let i=0;i<batch.result.activity.completed;i++)individual=step(individual,'practice-1');
 assert.deepEqual(batch.state.arcane,individual.arcane);assert.equal(batch.state.rng,individual.rng);assert.equal(batch.state.time,individual.time);assert.equal(batch.state.actors.a.mana,individual.actors.a.mana);
 assert.equal(batch.result.activity.totals.rows.find(x=>x.label==='Arcane · spell-1 practice').value,'+'+batch.state.arcane.a.spells['spell-1'].practice);
 assert.equal(lockedGameplayOperation(batch.state,q(batch.state,'prove-1'),'player',{repeat:2,worldTurns:0}).result.reason,'activity-not-routine');
});
test('spell composition derives cost, complexity, application and native feasibility',()=>{let s=ready();assert.equal(av(s).spells['spell-1'].mu,6);assert.equal(av(s).spells['spell-1'].complexity,2);reject(s,'weave-2');const bad={...s.arcaneSpells['spell-1'],components:['flame','light']};assert.equal(gm(s,{arcaneSpells:{bad}}).result.reason,'world-definition');const access=structuredClone(s.targets.cast);access.arcaneUse.application='illuminate';assert.equal(gm(s,{targets:{bad:access}}).result.reason,'world-definition');});
test('actual spell use charges shared mana, respects context and journals knowledge',()=>{let s=ready();const v=s.actors.a.mana,r=act(s,'cast','attempt');assert.equal(r.result.success,true);assert.equal(r.result.manaDelta,-6);assert.equal(r.result.spellUse.manaDelta,-6);assert.equal(r.state.actors.a.mana,v-6);assert.deepEqual(r.result.discovery.learned,['fact-opened']);reject(r.state,'cast','attempt-exhausted','attempt');const n=structuredClone(s);n.actors.a.mana=5;reject(n,'cast','resource','attempt');});
test('independent arcanist can solve a known local problem using a proven alternative to an unlearned formula',()=>{
 let s=fill(ready());
 // The mechanism's authored heat application names a formula this actor
 // has not woven. A compatible proven lower-complexity spell is available.
 s.targets.cast.arcaneUse.spell='spell-2';
 s.actors.a.controller='world';
 s.actors.a.agency={personality:{ambition:90,diligence:90,caution:20,compassion:30,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}};
 assert.equal(s.arcane.a.spells['spell-2'],undefined);validate(s);
 // A less ambitious worker already has a practical duty. They need not
 // invent a new growth goal or learn the author's chosen formula.
 const duty=structuredClone(s);
 duty.actors.a.agency.personality.ambition=20;
 duty.actors.a.agency.personality.diligence=60;
 duty.actors.a.agency.goals=[{id:'repair-duty',intent:'attempt',targetId:'cast',motive:'duty',priority:80,repeat:false,done:false}];
 validate(duty);
 const unknown=structuredClone(duty);unknown.actors.a.knowledge=unknown.actors.a.knowledge.filter(k=>k!=='fact-mechanism');
 assert.equal(nextNpcTurn(unknown,'world'),null);
 const task=nextNpcTurn(duty,'world');assert.ok(task);
 const fulfilled=resolve(duty,task,'world');assert.equal(fulfilled.result.success,true,JSON.stringify(fulfilled.result));
 assert.equal(fulfilled.result.npcAction.targetId,'cast');assert.equal(fulfilled.result.spellUse.spell,'spell-1');
 assert.equal(fulfilled.state.actors.a.agency.goals[0].done,true);
 assert.equal(fulfilled.state.actors.a.mana,duty.actors.a.mana-6);
 assert.equal(fulfilled.state.targets.cast.context.uses,0);validate(fulfilled.state);
 assert.deepEqual(resolve(fulfilled.state,task,'world'),fulfilled);
 const hidden=structuredClone(s);hidden.actors.a.knowledge=hidden.actors.a.knowledge.filter(k=>k!=='fact-mechanism');
 const hiddenTurn=nextNpcTurn(hidden,'world');
 if(hiddenTurn){const r=resolve(hidden,hiddenTurn,'world');assert.notEqual(r.result.npcAction?.targetId,'cast');}
 const q=nextNpcTurn(s,'world');assert.ok(q);assert.equal(q.actorId,'a');
 const r=resolve(s,q,'world');assert.equal(r.result.success,true,JSON.stringify(r.result));assert.equal(r.result.npcAction.targetId,'cast');
 assert.equal(r.result.spellUse.spell,'spell-1');assert.equal(r.state.actors.a.mana,s.actors.a.mana-6);
 assert.deepEqual(r.result.discovery.learned,['fact-opened']);assert.equal(r.state.targets.cast.context.uses,0);
 assert.equal(r.state.targets.cast.arcaneUse.spell,'spell-2');assert.equal(r.state.arcane.a.spells['spell-2'],undefined);
 validate(r.state);assert.deepEqual(resolve(r.state,q,'world'),r);
});
test('failed casting pays mana and degrades stability without granting discovery',()=>{let s=ready();s.actors.a.attribute=10;s.actors.a.proficiency=0;s.targets.cast.context.dc=20;s.rng=0;const v=s.actors.a.mana,r=act(s,'cast','attempt');assert.equal(r.result.success,false);assert.equal(r.state.actors.a.mana,v-6);assert.equal(av(r.state).stability,99);assert.ok(!r.state.actors.a.knowledge.includes('fact-opened'));s=step(r.state,'stabilize');assert.equal(av(s).stability,100);});
test('shared mana circulation replenishes actual deficit; potential assessed privately, no reroll',()=>{let a=step(setup(),'ignite'),b=step(setup('B'),'ignite');a.actors.a.mana=b.actors.a.mana=50;const r=act(a,'small');assert.equal(r.result.manaDelta,1);b=step(b,'small');assert.equal(b.actors.a.mana,58);assert.equal(av(b).potential,undefined);b=step(b,'assess');assert.equal(av(b).potential,'B');assert.equal(worldView(b,'player','a').arcane,undefined);assert.equal(gm(b,{arcaneEnroll:{a:{law:'ac'}}}).result.reason,'world-definition');});
test('spell casting persistence and malformed state reject; no double charge on replay',()=>{const s=ready(currentArcaneSetup()),req=q(s,'cast','attempt'),p=prepare({revision:'one',text:JSON.stringify(s)},req,'player');assert.equal(p.kind,'write');const n=decode(p.after,'disposable'),r=resolve(s,req,'player');assert.deepEqual(reconcile({text:p.after},req,'player'),r.result);assert.deepEqual(resolve(n,req,'player'),{state:n,result:r.result});n.arcane.a.circle=5;assert.throws(()=>validate(n),/unearned arcane circle/);});
test('throughput and control constrain spells independently of available mana and knowledge',()=>{let s=ready();const l=s.arcaneLaws.ac;l.throughput[0]=2;assert.throws(()=>validate(s),/invalid arcane spell state/);s=know(step(setup(),'ignite'));for(const k of ['flame','lance'])s=step(s,'study-'+k);s.arcaneLaws.ac.throughput[0]=2;reject(s,'weave-1');s.arcaneLaws.ac.throughput[0]=12;s.arcaneLaws.ac.control[0]=1;reject(s,'weave-1');});
test('independent NPC ignites its mana core through the shared scheduler',()=>{const s=setup(),b={controller:'world',location:'yard',mana:100,attribute:50,proficiency:2,knowledge:[],living:ordinaryHuman('Rival'),agency:{personality:{ambition:80,diligence:70,caution:20,compassion:50,sociability:20},relationships:{},goals:[{id:'ignite',intent:'cultivate-arcane',targetId:'ignite',motive:'growth',priority:50,repeat:false,done:false}],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}}};const o=gm(s,{actors:{b},arcaneEnroll:{b:{law:'ac',talent:{group:'magic',disciplines:['arcane'],profile:'A'}}}});assert.equal(o.result.status,'committed',o.result.detail);const r=resolve(o.state,nextNpcTurn(o.state,'world'),'world');assert.equal(r.result.npcAction.intent,'cultivate-arcane');assert.equal(r.state.arcane.b.circle,0);assert.equal(r.state.arcane.a.circle,-1);assert.equal(r.state.time,s.time+2);validate(r.state);});
test('all eleven candidate Circles advance through distinct earned proofs and 51 structural positions',()=>{let s=midReady(10);reject(s,'circle-10');s=midProof(s,10);const mana=av(s).mana;s=step(s,'circle-10');assert.equal(av(s).circle.name,'High Sage');assert.equal(av(s).circle.next,'Grand Sage');assert.equal(av(s).structures.length,51);assert.equal(av(s).capacity,750);assert.equal(av(s).mana,mana-22);assert.equal(av(s).throughput,100);assert.equal(av(s).control,12);assert.equal(av(s).intermediate.fieldProofs[0],'spell-10');});
test('Grand Magister requires an actual paid field attunement, not merely an opened formation',()=>{let s=midReady(6);reject(s,'circle-6');const v=av(s).mana;s=step(s,'attune');assert.equal(av(s).mana,v-8);assert.equal(av(s).intermediate.field.until,s.time+60);reject(s,'attune');s=step(s,'circle-6');assert.equal(av(s).circle.number,6);const n=structuredClone(s);delete n.arcane.a.middle.field;assert.throws(()=>validate(n),/unearned arcane circle/);});
test('composite spell grammar is opt-in, two essences grant distinct applications at Circle 6',()=>{let s=midReady(6);s=step(s,'study-light');reject(s,'weave-7');s=step(midProof(s,6),'circle-6');s=fill(s);for(const k of ['weave','practice','prove'])s=step(s,k+'-7');assert.deepEqual(av(s).spells['spell-7'].applications,['heat','illuminate']);assert.equal(av(s).spells['spell-7'].minimum,6);assert.equal(av(s).spells['spell-7'].mu,28);const r=act(s,'cast-7','attempt');assert.equal(r.result.success,true);assert.equal(r.result.manaDelta,-28);const legacy=setup(),bad={law:'ac',name:'Invalid composite',components:['flame','light','lance'],seconds:2};assert.equal(gm(legacy,{arcaneSpells:{bad}}).result.reason,'world-definition');});
test('Grand Archmage sustain is prepaid, location and duration limited, and successful use earns proof',()=>{let s=midReady(8);reject(s,'circle-8');reject(s,'cast-8','arcane-capability','attempt');const mu=av(s).spells['spell-8'].mu,v=av(s).mana;s=step(s,'sustain');assert.equal(av(s).mana,v-mu-4);assert.equal(av(s).intermediate.sustained.until,s.time+30);reject(s,'sustain');reject(s,'circle-8');const n=structuredClone(s);n.time=n.arcane.a.middle.sustained.until;reject(n,'cast-8','arcane-capability','attempt');const other=structuredClone(s);other.actors.a.location=other.targets['cast-8'].location='elsewhere';reject(other,'cast-8','arcane-capability','attempt');const r=act(s,'cast-8','attempt');assert.equal(r.result.manaDelta,-Math.ceil(mu/2));assert.equal(r.result.spellUse.sustained,true);assert.deepEqual(r.state.arcane.a.middle.sustainProofs,['spell-8']);assert.equal(av(step(r.state,'circle-8')).circle.number,8);});
test('Sage refines a proven individual circuit at a cost and reduces only its casting mana',()=>{let s=midReady(9);reject(s,'circle-9');const v=av(s).mana,mu=av(s).spells['spell-9'].mu;s=step(s,'refine-9');assert.equal(av(s).mana,v-10);reject(s,'refine-9');const r=act(s,'cast-9','attempt');assert.equal(r.result.manaDelta,-(mu-2));assert.equal(av(step(s,'circle-9')).circle.number,9);assert.equal(act(s,'cast','attempt').result.manaDelta,-6);});
test('High Sage requires a successful field-assisted refined spell; failure pays mana and gives no proof',()=>{let s=midReady(10);s=step(s,'refine-10');if(av(s).intermediate.field.active){s.time=s.arcane.a.middle.field.until;}reject(s,'cast-10','arcane-capability','attempt');s=step(s,'attune');const n=structuredClone(s);n.actors.a.attribute=10;n.actors.a.proficiency=0;n.targets['cast-10'].context.dc=23;n.rng=0;const r=act(n,'cast-10','attempt');assert.equal(r.result.status,'committed');assert.equal(r.result.success,false);assert.equal(r.result.manaDelta,-(av(n).spells['spell-10'].mu-2));assert.equal(av(r.state).stability,99);assert.equal(r.state.arcane.a.middle.fieldProofs,undefined);reject(r.state,'circle-10');const a=act(s,'cast-10','attempt');assert.equal(a.result.success,true);assert.equal(a.result.spellUse.field,true);assert.deepEqual(a.state.arcane.a.middle.fieldProofs,['spell-10']);});
test('intermediate field preparation and proof replay exactly once; legacy and fabricated state reject',()=>{const s=midReady(6,currentApexSetup()),req=q(s,'attune'),p=prepare({revision:'one',text:JSON.stringify(s)},req,'player');assert.equal(p.kind,'write');const n=decode(p.after,'disposable'),r=resolve(s,req,'player');assert.deepEqual(reconcile({text:p.after},req,'player'),r.result);assert.deepEqual(resolve(n,req,'player'),{state:n,result:r.result});n.arcane.a.middle.refined=['spell-6'];assert.throws(()=>validate(n),/invalid intermediate arcane proof/);assert.equal(gm(setup(),{targets:{bad:t('attune-field')}}).result.reason,'world-definition');assert.equal(gm(setup(),{targets:{bad:t('open-structure',{subject:'channel-6'})}}).result.reason,'world-definition');});
test('earned composite Arcane formula can support ordinary precision manufacture through its illumination application',async()=>{
 const {inspectOriginalPhysical}=await import('./engine.mjs');
 let s=midReady(6);s=step(s,'study-light');s=step(midProof(s,6),'circle-6');s=fill(s);
 for(const k of ['weave','practice','prove'])s=step(s,k+'-7');
 s=fill(s);
 const material={name:'Workshop crystal',kind:'material',material:{grade:3,rarity:'common',purity:100,condition:100,origin:'yard',form:'crystal',unit:'piece',properties:{hardness:80},traits:[]}};
 const r=gm(s,{entities:{workshopSupply:{kind:'site',name:'Crystal supply',summary:'Finite components',links:[]}},professions:{smith:{skills:['forging'],qualifications:[],levels:[{cp:0,title:'Smith'}]}},accounts:['a'],items:{crystalStock:material,precisionTool:{name:'Precision instrument',kind:'tool'}},stocks:{a:{},workshopSupply:{crystalStock:2}},recipes:{precisionTool:{inputs:{crystalStock:1},outputs:{precisionTool:1},tools:{},failure:{},creation:{profession:'smith',skills:['forging'],challenge:30,properties:{hardness:['crystalStock']}}}},targets:{collectCrystal:{location:'yard',progress:0,goods:{kind:'gather',item:'crystalStock',vendor:'workshopSupply',quantity:1,price:0,cost:0,seconds:2,dc:0,uses:2}},shapeInstrument:{location:'yard',progress:0,goods:{kind:'craft',recipe:'precisionTool',cost:1,seconds:20,dc:1,uses:2}}}});
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;
 s.actors.a.career={smith:{cp:0,skills:['forging'],qualifications:[],reputation:0,mastery:{forging:70}}};
 s=step(s,'collectCrystal','gather');s=step(s,'shapeInstrument','craft');s=step(s,'collectCrystal','gather');
 const design={workshop:'shapeInstrument',name:'Illuminated precision process',native:{system:'arcane',subject:'spell-7',minimum:6,application:'illuminate'}};
 const inspect=(n,x=design)=>inspectOriginalPhysical(n,'a','player',x);
 assert.equal(inspect(s,{...design,native:{...design.native,application:'teleport'}}).ready,false);
 assert.equal(inspect(s,{...design,native:{...design.native,subject:'spell-1',minimum:0}}).ready,false);
 const before=JSON.stringify(s),p=inspect(s);assert.equal(p.ready,true,JSON.stringify(p));assert.equal(JSON.stringify(s),before);
 const dry=structuredClone(s);dry.actors.a.mana=0;assert.equal(inspect(dry).reason,'resource');
 const request={...q(s,p.targetId,'craft'),inputs:p.inputs},out=resolve(s,request,'player');
 assert.equal(out.result.success,true,JSON.stringify(out.result));validate(out.state);
 const item=out.result.inventory.creation;
 assert.deepEqual(item.components,{crystalStock:1});assert.deepEqual(Object.keys(item.properties),['hardness']);
 assert.equal(item.nativeWork.application,'illuminate');assert.equal(item.nativeWork.spell,'spell-7');assert.equal(item.nativeWork.mana,p.nativeWork.arcaneMana);
 assert.equal(out.state.actors.a.mana,s.actors.a.mana-p.manaCost);assert.equal(out.state.goods.stocks.a.crystalStock,undefined);
 assert.deepEqual(resolve(out.state,request,'player'),out);
});

test('Grand Sage integrates a refined high-complexity circuit and Mythic Magus proves a three-essence pattern',()=>{let s=advancedReady(11);reject(s,'circle-11');const v=av(s).mana;s=step(s,'integrate-11');assert.equal(av(s).mana,v-12);reject(s,'integrate-11');const r=act(s,'cast-11','attempt');assert.equal(r.result.manaDelta,-(av(s).spells['spell-11'].mu-3));s=step(s,'circle-11');assert.equal(av(s).circle.name,'Grand Sage');s=advancedReady(12);assert.equal(av(s).spells['spell-12'].minimum,11);assert.deepEqual(av(s).spells['spell-12'].applications,['heat','illuminate','move']);assert.equal(av(step(s,'circle-12')).circle.name,'Mythic Magus');});
test('Ascendant Magus earns Release by a successful paid application, not activation alone',()=>{let s=advancedReady(13);reject(s,'manifest-13');s=step(s,'integrate-13');reject(s,'cast-13','arcane-capability','attempt');const v=av(s).mana;s=step(s,'manifest-13');assert.equal(av(s).mana,v-15);assert.equal(av(s).advanced.release.until,s.time+40);reject(s,'circle-13');const n=structuredClone(s);n.time=n.arcane.a.advanced.release.until;reject(n,'cast-13','arcane-capability','attempt');const a=act(s,'cast-13','attempt');assert.equal(a.result.spellUse.manifestation,'release');assert.deepEqual(a.state.arcane.a.advanced.releaseProofs,['spell-13']);assert.equal(av(step(a.state,'circle-13')).circle.name,'Ascendant Magus');});
test('Transcendent Magus converges field and Release without stacking their modifiers',()=>{let s=advancedReady(14);s=step(s,'integrate-14');s=step(s,'manifest-14');if(!av(s).intermediate.field.active)s=step(s,'attune');s.targets['cast-14'].context.dc=30;const r=act(s,'cast-14','attempt');assert.equal(r.result.total,r.result.roll+Math.floor((s.actors.a.attribute-10)/2)+s.actors.a.proficiency+5);assert.equal(r.result.spellUse.field,true);assert.deepEqual(r.state.arcane.a.advanced.convergenceProofs,['spell-14']);assert.equal(av(step(r.state,'circle-14')).circle.name,'Transcendent Magus');});
test('Dominion Magus requires earned Domain use and complete 76-position candidate anatomy',()=>{let s=advancedReady(15);reject(s,'circle-15');s=step(s,'integrate-15');const v=av(s).mana;s=step(s,'manifest-15');assert.equal(av(s).mana,v-25);reject(s,'circle-15');const n=structuredClone(s);n.actors.a.location=n.targets['cast-15'].location='elsewhere';reject(n,'cast-15','arcane-capability','attempt');s.targets['cast-15'].context.dc=35;const r=act(s,'cast-15','attempt');assert.equal(r.result.total,r.result.roll+Math.floor((s.actors.a.attribute-10)/2)+s.actors.a.proficiency+8);s=step(r.state,'circle-15');assert.equal(av(s).circle.name,'Dominion Magus');assert.equal(av(s).circle.next,'Sovereign Magus');assert.equal(av(s).structures.length,76);assert.equal(av(s).capacity,1450);assert.equal(av(s).throughput,200);assert.equal(av(s).control,22);});
test('failed manifestation casting consumes mana without proof and malformed advanced evidence rejects',()=>{let s=advancedReady(13);s=step(step(s,'integrate-13'),'manifest-13');const n=structuredClone(s);n.actors.a.attribute=10;n.actors.a.proficiency=0;n.targets['cast-13'].context.dc=25;n.rng=0;const r=act(n,'cast-13','attempt');assert.equal(r.result.status,'committed');assert.equal(r.result.success,false);assert.equal(r.result.manaDelta,-(av(n).spells['spell-13'].mu-3));assert.equal(r.state.arcane.a.advanced.releaseProofs,undefined);reject(r.state,'circle-13');const bad=structuredClone(s);bad.arcane.a.advanced.domainProofs=['spell-13'];assert.throws(()=>validate(bad),/invalid advanced arcane proof/);});
test('advanced laws and runtime spell definitions remain opt-in; activation replay is idempotent',()=>{assert.equal(candidateArcaneLaw(true).capacityGains.length,11);assert.equal(candidateArcaneLaw(2).capacityGains.length,16);const old=middleSetup();assert.equal(gm(old,{targets:{bad:t('integrate-circuit',{subject:'spell-6'})}}).result.reason,'world-definition');let s=advancedReady(13,currentApexSetup());s=step(s,'integrate-13');const req=q(s,'manifest-13'),p=prepare({revision:'one',text:JSON.stringify(s)},req,'player');assert.equal(p.kind,'write');const n=decode(p.after,'disposable'),r=resolve(s,req,'player');assert.deepEqual(reconcile({text:p.after},req,'player'),r.result);assert.deepEqual(resolve(n,req,'player'),{state:n,result:r.result});});
test('a runtime-defined spell and contextual application can use earned Domain authority without a scenario-specific rule',()=>{let s=advancedReady(15);s=step(advancedProof(s,15),'circle-15');s=fill(s);const p={...structuredClone(s.arcaneSpells['spell-15']),name:'Workshop illumination',components:s.arcaneSpells['spell-15'].components.filter(k=>k!=='dominion')},targets={};for(const k of ['weave','practice','prove','refine'])targets[k+'-workshop']=t(k+'-spell',{subject:'workshop',...(k==='practice'?{effort:6}:{})});targets['integrate-workshop']=t('integrate-circuit',{subject:'workshop'});targets['workshop-use']={...structuredClone(s.targets.cast),context:{...s.targets.cast.context,description:'Illuminate a newly encountered mechanism',dc:35},arcaneUse:{spell:'workshop',application:'illuminate',manifestation:'domain'}};const r=gm(s,{arcaneSpells:{workshop:p},targets});assert.equal(r.result.status,'committed',r.result.detail);s=r.state;for(const k of ['weave','practice','prove','refine','integrate'])s=step(s,k+'-workshop');const a=act(s,'workshop-use','attempt');assert.equal(a.result.status,'committed');assert.equal(a.result.total,a.result.roll+Math.floor((s.actors.a.attribute-10)/2)+s.actors.a.proficiency+8);assert.equal(a.result.spellUse.manifestation,'domain');});
test('Sovereign Magus requires paid World manifestation and successful compatible application',()=>{let s=apexReady(16);reject(s,'circle-16');if(!av(s).advanced.domain.active)s=step(s,'manifest-15');const v=av(s).mana;s=step(s,'world');assert.equal(av(s).mana,v-40);assert.equal(av(s).apex.world.until,s.time+240);reject(s,'world');reject(s,'circle-16');s.targets['cast-16'].context.dc=40;const r=act(s,'cast-16','attempt');assert.equal(r.result.spellUse.manifestation,'world');assert.equal(r.result.total,r.result.roll+Math.floor((s.actors.a.attribute-10)/2)+s.actors.a.proficiency+12);assert.equal(av(step(r.state,'circle-16')).circle.name,'Sovereign Magus');});
test('Astral Magus uses a known realm link for pure remote inquiry without moving the actor',()=>{let s=renewWorld(apexReady(17));reject(s,'trace');reject(s,'cast-17','access','attempt');s=know(s,['fact-astral']);s=step(s,'trace');reject(s,'circle-17');const r=act(s,'cast-17','attempt');assert.equal(r.result.success,true);assert.equal(r.state.actors.a.location,'yard');assert.deepEqual(r.result.discovery.learned,['fact-trace']);assert.equal(r.result.manaDelta,-(av(s).spells['spell-17'].mu-3+8));assert.equal(av(step(r.state,'circle-17')).circle.name,'Astral Magus');const n=structuredClone(s);n.time=n.arcane.a.apex.world.until;reject(n,'cast-17','access','attempt');const other=structuredClone(s);other.targets['cast-17'].location='elsewhere';reject(other,'cast-17','access','attempt');});
test('World Magus binds an established realm through an earned integrated spell and preserves mana deficit',()=>{let s=renewWorld(apexReady(18));reject(s,'circle-18');const v=av(s).mana;s=step(s,'bond');assert.equal(av(s).mana,v-35);reject(s,'bond');s=step(s,'circle-18');assert.equal(av(s).circle.name,'World Magus');assert.equal(av(s).apex.bond,'spell-18');s.time=Math.max(s.arcane.a.apex.world.until,s.arcane.a.advanced.domain.until);assert.equal(av(s).advanced.domain.active,false);s=step(s,'world');assert.equal(av(s).apex.world.active,true);});
test('Realm Magus proves application-scoped Personal Law rather than automatic authority',()=>{let s=renewWorld(apexReady(19));reject(s,'cast-19','arcane-capability','attempt');s=step(s,'personal');reject(s,'circle-19');const wrong=structuredClone(s);wrong.targets['cast-19'].arcaneUse.application='illuminate';reject(wrong,'cast-19','arcane-capability','attempt');s.targets['cast-19'].context.dc=44;const r=act(s,'cast-19','attempt');assert.equal(r.result.total,r.result.roll+Math.floor((s.actors.a.attribute-10)/2)+s.actors.a.proficiency+16);assert.equal(av(step(r.state,'circle-19')).circle.name,'Realm Magus');});
test('Absolute Magus needs full earned architecture and law unification; efficiency applies only to personal casting',()=>{let s=renewWorld(apexReady(20));reject(s,'circle-20');s=step(s,'unity');s=step(s,'circle-20');assert.equal(av(s).circle.name,'Absolute Magus');assert.equal(av(s).circle.next,null);assert.equal(av(s).structures.length,101);assert.equal(av(s).capacity,2600);assert.equal(av(s).throughput,400);assert.equal(av(s).control,32);const r=act(s,'cast-20','attempt');assert.equal(r.result.manaDelta,-(av(s).spells['spell-20'].mu-6));assert.equal(act(s,'cast','attempt').result.manaDelta,-6);});
test('failed apex casting pays mana and does not earn proof; link and state definitions validate',()=>{let s=renewWorld(apexReady(16));const n=structuredClone(s);n.actors.a.attribute=10;n.actors.a.proficiency=0;n.targets['cast-16'].context.dc=30;n.rng=0;const r=act(n,'cast-16','attempt');assert.equal(r.result.status,'committed');assert.equal(r.result.success,false);assert.equal(r.result.manaDelta,-(av(n).spells['spell-16'].mu-3));assert.equal(r.state.arcane.a.apex.worldProofs,undefined);reject(r.state,'circle-16');const bad=structuredClone(s);bad.arcane.a.apex.link={fact:'fact-mechanism',location:'mechanism'};assert.throws(()=>validate(bad),/invalid arcane astral link/);});
test('new apex law is optional; preparation replay charges once and legacy targets reject',()=>{assert.equal(candidateArcaneLaw(2).capacityGains.length,16);assert.equal(candidateArcaneLaw(3).capacityGains.length,21);let s=apexReady(16,currentApexSetup());if(!av(s).advanced.domain.active)s=step(s,'manifest-15');const req=q(s,'world'),p=prepare({revision:'one',text:JSON.stringify(s)},req,'player');assert.equal(p.kind,'write');const n=decode(p.after,'disposable'),r=resolve(s,req,'player');assert.deepEqual(reconcile({text:p.after},req,'player'),r.result);assert.deepEqual(resolve(n,req,'player'),{state:n,result:r.result});assert.equal(gm(advancedSetup(),{targets:{bad:t('raise-world',{subject:'spell-15'})}}).result.reason,'world-definition');});
test('runtime-defined spell and context use the same scoped Personal Law; impure astral targets reject',()=>{let s=renewWorld(apexReady(19));s=step(apexProof(s,19),'circle-19');s=fill(s);s=renewWorld(s);const p={...structuredClone(s.arcaneSpells['spell-19']),name:'Glass kiln regulation',components:s.arcaneSpells['spell-19'].components.filter(k=>k!=='axiom')},targets={};for(const k of ['weave','practice','prove','refine'])targets[k+'-kiln']=t(k+'-spell',{subject:'kiln',...(k==='practice'?{effort:6}:{})});targets['integrate-kiln']=t('integrate-circuit',{subject:'kiln'});targets.kiln={...structuredClone(s.targets.cast),context:{...s.targets.cast.context,description:'Regulate temperature in a newly encountered kiln',dc:44},arcaneUse:{spell:'kiln',application:'heat',manifestation:'personal'}};const r=gm(s,{arcaneSpells:{kiln:p},targets});assert.equal(r.result.status,'committed',r.result.detail);s=r.state;for(const k of ['weave','practice','prove','refine','integrate'])s=step(s,k+'-kiln');const a=act(s,'kiln','attempt');assert.equal(a.result.status,'committed');assert.equal(a.result.total,a.result.roll+Math.floor((s.actors.a.attribute-10)/2)+s.actors.a.proficiency+16);assert.equal(a.result.spellUse.manifestation,'personal');const bad=structuredClone(s.targets['cast-17']);bad.arcaneUse.field=true;assert.equal(gm(s,{targets:{bad}}).result.reason,'world-definition');});
function identityReady(k){let s=ready(setup('F',true,{trait:k,focus:'circulation'}));for(const g of ['channel','node','junction','affinity','formation'])s=step(s,g+'-1');return step(s,'circle-1');}
test('seven correlated Arcane aptitudes are private until assessment and influence actual circulation',()=>{let s=setup('C',false,{focus:'circulation'});assert.equal(av(s).aptitudes,undefined);s=step(s,'ignite');s.actors.a.mana=40;s=step(s,'small');assert.equal(av(s).mana,48);s=step(s,'assess');assert.equal(av(s).potential,'C');assert.equal(av(s).aptitudes.circulation,'B');assert.equal(av(s).aptitudes['magical-control'],'D');assert.equal(Object.keys(av(s).aptitudes).length,7);const n=structuredClone(s);n.actors.a.living.development.potential.find(g=>g.group==='arcane-affinity').profile='SS';assert.throws(()=>validate(n),/correlated arcane aptitude/);assert.equal(av(setup()).aptitudes,undefined);});
test('Arcane starter catalogue uses seven lower grades plus five named Supreme birth definitions',()=>{const h=arcaneHeritage();assert.equal(Object.keys(h.traits).length,36);assert.equal(Object.keys(h.supremeInheritances).length,5);assert.equal(h.inheritanceCatalog['eyes-first-arcana'].name,'Eyes of the First Arcana');assert.equal(h.inheritanceCatalog['world-devouring-mana-core'].grade,'supreme');assert.equal(Object.values(h.inheritanceCatalog).filter(d=>d.grade==='divine').length,1);let s=setup('F',false,{focus:'circulation'});const r=gm(s,{inheritancePools:{arcane:{nativeLaw:'arcane-v1',traits:Object.keys(h.traits),weights:populationWeights}},entities:{region:{kind:'region',name:'Vale',summary:'Region',links:[]}},birthRegions:{region:['yard']}});assert.equal(r.result.status,'committed',r.result.detail);s=r.state;s.rng=Math.imul(999999-1013904223,4276115653)>>>0;const child={controller:'world',location:'yard',mana:100,attribute:10,proficiency:0,knowledge:[],living:ordinaryHuman('Child'),agency:{personality:{ambition:50,diligence:50,caution:20,compassion:50,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};const n=gm(s,{actors:{child},lifecycles:{child:{ageSeconds:0}},inheritanceGenerate:{child:['arcane']},arcaneEnroll:{child:{law:'ac',talent:{group:'magic',disciplines:['arcane'],profile:'F'},focus:'circulation'}}});assert.equal(n.result.status,'committed',n.result.detail);assert.equal(Object.keys(n.state.supremeBirths).length,1);assert.equal(n.state.actors.child.living.development.constitutions[0].expression,'dormant');assert.equal(view(n.state,'child','world').inheritances,undefined);assert.deepEqual(view(n.state,'child','world').arcane.constitutions,[]);});
test('Infinite Astral Mana Heart expands capacity without refill and increases paid-time circulation only after expression',()=>{const k='infinite-astral-mana-heart';let s=setup('F',true,{trait:k,focus:'circulation'});s=step(s,'ignite');reject(s,'express');s=identityReady(k);assert.equal(av(s).capacity,120);assert.deepEqual(av(s).constitutions,[]);const v=av(s).mana;s=step(s,'express');assert.equal(av(s).capacity,320);assert.equal(av(s).mana,v-4);assert.equal(av(s).circle.number,1);s=step(s,'small');assert.equal(av(s).mana,v-4+14);reject(s,'express');});
test('Heaven’s Perfect Circuit reduces proven spell cost, including failure, but never creates mana',()=>{let s=identityReady('heavens-perfect-circuit');s=step(s,'express');s.actors.a.attribute=10;s.actors.a.proficiency=0;s.targets.cast.context.dc=20;s.rng=0;const v=av(s).mana,r=act(s,'cast','attempt');assert.equal(r.result.success,false);assert.equal(r.result.manaDelta,-3);assert.equal(av(r.state).mana,v-3);assert.equal(av(r.state).stability,99);assert.ok(!r.state.actors.a.knowledge.includes('fact-opened'));});
test('Myriad Element Origin improves essence study and reduces only composite spell casting cost',()=>{let s=midReady(6,middleSetup(true,{trait:'myriad-element-origin',focus:'circulation'}));s=step(s,'express');s=step(midProof(s,6),'circle-6');s=fill(s);const r=gm(s,{targets:{'light-small':t('study-principle',{subject:'light',effort:1})}});assert.equal(r.result.status,'committed',r.result.detail);s=step(r.state,'light-small');assert.equal(av(s).principles.light,4);for(const k of ['weave','practice','prove'])s=step(s,k+'-7');assert.equal(act(s,'cast-7','attempt').result.manaDelta,-(av(s).spells['spell-7'].mu-2));assert.equal(act(s,'cast','attempt').result.manaDelta,-6);});
test('Eyes of the First Arcana improve known contextual inquiry without supplying missing knowledge',()=>{let s=identityReady('eyes-first-arcana');s=step(s,'express');const n=structuredClone(s);n.actors.a.knowledge=n.actors.a.knowledge.filter(k=>k!=='fact-mechanism');assert.notEqual(act(n,'cast','attempt').result.status,'committed');s.actors.a.attribute=30;s.actors.a.proficiency=0;s.targets.cast.context.dc=20;const r=act(s,'cast','attempt');assert.equal(r.result.total,r.result.roll+14);assert.equal(r.result.manaDelta,-6);});
test('World Devouring Mana Core uses finite registered stock, no second mana balance or repeated absorption',()=>{let s=identityReady('world-devouring-mana-core');reject(s,'absorb');s=step(s,'express');s.actors.a.mana=0;const v=av(s).capacity;assert.equal(v,170);s=step(s,'absorb');assert.equal(av(s).mana,60);assert.equal(s.targets.absorb.arcane.stock,15);s=step(s,'absorb');assert.equal(av(s).mana,75);assert.equal(s.targets.absorb.arcane.stock,0);reject(s,'absorb');});
test('lesser Arcane constitution expression changes only native capacity and retains grade, costs and replay',()=>{const k='arcane-heritage-mana-architecture-divine';let s=step(currentArcaneSetup('F',{trait:k,focus:'circulation'}),'ignite');const req=q(s,'express'),p=prepare({revision:'one',text:JSON.stringify(s)},req,'player');assert.equal(p.kind,'write');const n=decode(p.after,'disposable'),r=resolve(s,req,'player');assert.deepEqual(reconcile({text:p.after},req,'player'),r.result);assert.deepEqual(resolve(n,req,'player'),{state:n,result:r.result});assert.equal(av(n).capacity,190);assert.equal(av(n).mana,av(s).mana-4);assert.equal(view(n,'a','player').inheritances[0].grade,'divine');assert.equal(av(n).circle.number,0);});

function evolutionSetup(k){return {trait:k,focus:'circulation',evolution:true};}
function evolutionReady(k,n,identity=evolutionSetup(k),current=false){const initial=current?currentApexSetup(identity):middleSetup(3,identity);let s=n===5?firstFive(initial):midReady(n,initial);if(n>5)s=step(midProof(s,n),'circle-'+n);return evolutionTargets(s,k);}
function evolutionTargets(s,k){const r=gm(s,{targets:{evolve1:t('evolve-arcane-trait',{subject:k,step:1}),evolve2:t('evolve-arcane-trait',{subject:k,step:2})}});assert.equal(r.result.status,'committed',r.result.detail);return fill(step(r.state,'express'));}
function evolveBoth(s){reject(s,'evolve2');s=step(s,'evolve1');return step(s,'evolve2');}
test('five opt-in Supreme architectures require inherited expression, ordered anatomy and paid stages',()=>{const k='infinite-astral-mana-heart',old=withArcaneIdentity(candidateArcaneLaw(3)),l=deepenArcaneLaw(old);assert.equal(Object.values(l.identity.traits).filter(t=>t.architecture).length,5);assert.equal(Object.values(old.identity.traits).filter(t=>t.architecture).length,0);let s=evolutionReady(k,6);const v=av(s).mana,cap=av(s).capacity;s=step(s,'evolve1');assert.equal(av(s).mana,v-12);assert.equal(av(s).constitutions[0].architecture.stage,1);assert.equal(av(s).capacity,cap);s=step(s,'evolve2');assert.equal(av(s).mana,v-32);assert.equal(av(s).circle.number,6);assert.equal(av(s).constitutions[0].architecture.next,null);reject(s,'evolve2');const n=structuredClone(s);n.arcane.a.architecture[k]=3;assert.throws(()=>validate(n),/invalid arcane architecture evidence/);});
test('Perpetual Astral Circuit renews a live local field at paid cost without reviving expired fields',()=>{const k='infinite-astral-mana-heart';let s=evolveBoth(evolutionReady(k,6));const r=gm(s,{targets:{renew:t('renew-manifestation',{subject:'field'})}});assert.equal(r.result.status,'committed',r.result.detail);s=r.state;if(!av(s).intermediate.field.active)s=step(s,'attune');s.time+=20;const before=s.arcane.a.middle.field.until,v=av(s).mana;s=step(s,'renew');assert.ok(s.arcane.a.middle.field.until>before);assert.ok(s.arcane.a.middle.field.until<=s.time+60);assert.equal(av(s).mana,v-8);const n=structuredClone(s);n.time=n.arcane.a.middle.field.until;reject(n,'renew');const other=structuredClone(s);other.actors.a.location=other.targets.renew.location='elsewhere';reject(other,'renew');});
test('evolved Astral Heart renews an exact funded sustained circuit without recreating it',()=>{
 const k='infinite-astral-mana-heart';let s=evolveBoth(evolutionReady(k,8,evolutionSetup(k),true));
 if(s.arcane.a.middle.sustained.until>s.time)s.time=s.arcane.a.middle.sustained.until;
 s=step(fill(s),'sustain');
 const reg=gm(s,{targets:{'renew-sustained':t('renew-manifestation',{subject:'sustained',source:'spell-8'})}});assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 const original=structuredClone(s.arcane.a.middle.sustained);s.time=original.until-10;
 const before=s.actors.a.mana,request=q(s,'renew-sustained'),out=resolve(s,request,'player');assert.equal(out.result.success,true,JSON.stringify(out.result));
 const v=out.state.arcane.a.middle.sustained;assert.equal(v.until,Math.min(out.state.time+s.arcaneLaws.ac.middle.sustainDuration,original.until+30));assert.ok(v.until>original.until);assert.deepEqual({...v,until:original.until},original);assert.equal(out.state.actors.a.mana,before-8);assert.deepEqual(resolve(out.state,request,'player'),out);validate(out.state);
 const expired=structuredClone(s);expired.time=original.until;reject(expired,'renew-sustained');
 const dismissal=nativeProgressionOptions(out.state,'a','player').find(x=>x.kind==='dismiss-sustained'&&x.subject==='spell-8');assert.ok(dismissal);const dismissed=resolve(out.state,q(out.state,dismissal.targetId),'player');assert.ok(dismissed.result.success,JSON.stringify(dismissed.result));assert.equal(dismissed.state.arcane.a.middle.sustained.until,dismissed.state.time);assert.equal(dismissed.state.actors.a.mana,out.state.actors.a.mana-2);assert.deepEqual(dismissed.state.arcane.a.spells,out.state.arcane.a.spells);validate(dismissed.state);
});
test('Heavenly Circuit Concordance transmits compatible refinement between proven spells, not mastery',()=>{const k='heavens-perfect-circuit';let s=evolveBoth(evolutionReady(k,8));s=step(s,'refine-7');const r=gm(s,{targets:{transfer:t('transmit-circuit',{source:'spell-7',subject:'spell-1'}),unproven:t('transmit-circuit',{source:'spell-7',subject:'spell-9'})}});assert.equal(r.result.status,'committed',r.result.detail);s=r.state;reject(s,'unproven');const v=av(s).mana;s=step(s,'transfer');assert.equal(av(s).mana,v-6);assert.ok(av(s).intermediate.refined.includes('spell-1'));assert.equal(act(s,'cast','attempt').result.manaDelta,-1);reject(s,'transfer');assert.equal(av(s).circle.number,8);});
test('Myriad Essence Constellation comprehends multiple registered essences from a known manual, but still requires weaving and proof',()=>{const k='myriad-element-origin';let s=evolveBoth(evolutionReady(k,6));const r=gm(s,{arcaneSpells:{newpattern:{law:'ac',name:'Cooling breeze',components:['water','wind','lance'],seconds:2,manual:'fact-manual'}},targets:{studynew:t('study-constellation',{subject:'newpattern'}),weavenew:t('weave-spell',{subject:'newpattern'}),provenew:t('prove-spell',{subject:'newpattern'})}});assert.equal(r.result.status,'committed',r.result.detail);s=r.state;reject(s,'weavenew');const v=av(s).mana;s=step(s,'studynew');assert.equal(av(s).mana,v-5);assert.equal(av(s).principles.water,4);assert.equal(av(s).principles.wind,4);assert.equal(av(s).spells.newpattern,undefined);reject(s,'studynew');s=step(s,'weavenew');reject(s,'provenew');});
test('Living Formula Observatory deciphers multiple form and modifier principles only from known manuals',()=>{const k='eyes-first-arcana';let s=evolveBoth(evolutionReady(k,5));const r=gm(s,{arcaneSpells:{formula:{law:'ac',name:'Balanced curve',components:['flame','lance','balance','curve'],seconds:2,manual:'fact-mechanism'},unknown:{law:'ac',name:'Unknown formula',components:['flame','lance','balance','curve'],seconds:2,manual:'fact-opened'}},targets:{read:t('read-formula',{subject:'formula'}),unknown:t('read-formula',{subject:'unknown'})}});assert.equal(r.result.status,'committed',r.result.detail);s=r.state;reject(s,'unknown');const before=[...s.actors.a.knowledge];s=step(s,'read');assert.equal(av(s).principles.balance,4);assert.equal(av(s).principles.curve,4);assert.deepEqual(s.actors.a.knowledge,before);assert.equal(av(s).spells.formula,undefined);});
test('World Assimilation Crucible spends finite absorbed stock on stability even at full mana',()=>{const k='world-devouring-mana-core';let s=fill(evolveBoth(evolutionReady(k,6)));s.arcane.a.stability=90;const cap=av(s).capacity;s=step(s,'absorb');assert.equal(av(s).stability,98);assert.equal(av(s).mana,cap);assert.equal(s.targets.absorb.arcane.stock,59);s=step(s,'absorb');assert.equal(av(s).stability,100);assert.equal(s.targets.absorb.arcane.stock,55);reject(s,'absorb');s.actors.a.mana=cap-20;s=step(s,'absorb');assert.equal(av(s).mana,cap);assert.equal(s.targets.absorb.arcane.stock,35);});
test('failed evolution pays its mana cost without earning a stage; successful replay is idempotent',()=>{const k='infinite-astral-mana-heart',s=evolutionReady(k,6,evolutionSetup(k),true),n=structuredClone(s);n.actors.a.attribute=10;n.actors.a.proficiency=0;n.targets.evolve1.arcane.dc=20;n.rng=0;const r=act(n,'evolve1');assert.equal(r.result.success,false);assert.equal(av(r.state).mana,av(n).mana-12);assert.equal(r.state.arcane.a.architecture,undefined);const req=q(s,'evolve1'),p=prepare({revision:'one',text:JSON.stringify(s)},req,'player');assert.equal(p.kind,'write');const a=decode(p.after,'disposable');assert.deepEqual(resolve(a,req,'player').state,a);});
test('Perpetual Astral Circuit extends an earned World manifestation supporting existing Personal Law',()=>{const k='infinite-astral-mana-heart';let s=apexReady(19,apexSetup(evolutionSetup(k)));s=step(apexProof(s,19),'circle-19');s=evolveBoth(evolutionTargets(s,k));s=renewWorld(s);const r=gm(s,{targets:{renew:t('renew-manifestation',{subject:'world'}),repeatPersonal:{...structuredClone(s.targets['cast-19']),progress:0,context:{...structuredClone(s.targets['cast-19'].context),uses:1}}}});assert.equal(r.result.status,'committed',r.result.detail);s=r.state;s.time=s.arcane.a.apex.world.until-10;const before=s.arcane.a.apex.world.until;s=step(s,'renew');assert.equal(s.arcane.a.apex.world.until,before+30);s.time=before;const a=act(s,'repeatPersonal','attempt');assert.equal(a.result.success,true);assert.equal(a.result.spellUse.manifestation,'personal');assert.equal(a.state.arcane.a.circle,19);});
const lesserId=(family,grade)=>'arcane-heritage-'+family+'-'+grade;
const lesserReady=(k,n=5)=>evolutionReady(k,n,{...evolutionSetup(k),evolution:2});
test('five higher-grade lesser architectures are opt-in, retain catalogue grades and do not refill mana',()=>{const l=withArcaneIdentity(candidateArcaneLaw(3)),n=deepenArcaneLaw(l,true);assert.equal(Object.values(n.identity.traits).filter(t=>t.architecture).length,10);assert.equal(Object.values(deepenArcaneLaw(l).identity.traits).filter(t=>t.architecture).length,5);const k=lesserId('mana-architecture','legendary');let s=lesserReady(k);const c=av(s).capacity,v=av(s).mana;s=step(s,'evolve1');assert.equal(av(s).capacity,c+10);assert.equal(av(s).mana,v-12);s=step(s,'evolve2');assert.equal(av(s).capacity,c+20);assert.equal(av(s).mana,v-32);assert.equal(av(s).circle.number,5);assert.equal(view(s,'a','player').inheritances[0].grade,'legendary');});
test('Celestial Circulation Heart converts four actually circulated mana into one stability',()=>{const k=lesserId('mana-architecture','legendary');let s=evolveBoth(lesserReady(k));s.arcane.a.stability=90;s.actors.a.mana=10;const r=act(s,'fill');assert.equal(r.result.success,true);assert.equal(r.state.arcane.a.stability,91);assert.equal(r.state.actors.a.mana,206);const n=structuredClone(s);n.actors.a.mana=av(n).capacity-3;const b=act(n,'fill');assert.equal(b.state.arcane.a.stability,90);assert.equal(b.state.actors.a.mana,av(n).capacity);});
test('Heavenly Reclamation Sea ends a paid local field to reclaim bounded mana only once',()=>{const k=lesserId('mana-architecture','heavenly');let s=evolveBoth(lesserReady(k,6));s=gm(s,{targets:{reclaim:t('reclaim-field')}}).state;if(!av(s).intermediate.field.active)s=step(s,'attune');const v=av(s).mana,n=structuredClone(s);n.actors.a.location=n.targets.reclaim.location='elsewhere';reject(n,'reclaim');const a=act(s,'reclaim');assert.equal(a.result.manaDelta,3);assert.equal(a.state.actors.a.mana,v+3);assert.equal(av(a.state).intermediate.field.active,false);assert.equal(av(a.state).circle.number,6);reject(a.state,'reclaim');});
test('Divine Origin Anchor restores collapsed stability by spending shared mana without changing Circle',()=>{const k=lesserId('mana-architecture','divine');let s=evolveBoth(lesserReady(k));s=gm(s,{targets:{recenter:t('recenter-origin')}}).state;s.arcane.a.stability=0;const v=av(s).mana,r=act(s,'recenter');assert.equal(r.result.success,true);assert.equal(r.result.manaDelta,-8);assert.equal(av(r.state).stability,10);assert.equal(av(r.state).circle.number,5);const n=structuredClone(s);n.actors.a.mana=7;reject(n,'recenter','resource');assert.equal(av(s).mana,v);});
test('Heavenly Learning Current circulates mana and studies one eligible essence from known runtime manual',()=>{const k=lesserId('circulation','legendary');let s=evolveBoth(lesserReady(k));const p={law:'ac',name:'Cooling pattern',components:['water','lance'],seconds:2,manual:'fact-manual'},r=gm(s,{arcaneSpells:{cool:p},targets:{flow:t('flow-study',{subject:'cool',source:'water'}),weavecool:t('weave-spell',{subject:'cool'})}});assert.equal(r.result.status,'committed',r.result.detail);s=r.state;const u=gm(s,{arcaneSpells:{unknown:{...p,manual:'fact-opened'}},targets:{unknown:t('flow-study',{subject:'unknown',source:'water'})}});assert.equal(u.result.status,'committed',u.result.detail);s=u.state;reject(s,'unknown');const v=av(s).mana;s=step(s,'flow');assert.equal(av(s).mana,v+4);assert.equal(av(s).principles.water,1);reject(s,'weavecool');for(let i=0;i<3;i++)s=step(s,'flow');reject(s,'flow');s=step(s,'weavecool');assert.equal(av(s).spells.cool.proven,false);});
test('Sovereign Attunement Matrix tunes a proven essence and applies to runtime single-essence spell only',()=>{const k=lesserId('magical-control','legendary');let s=evolveBoth(lesserReady(k,6));const p={law:'ac',name:'New flame pattern',components:['flame','lance','focus'],seconds:2,manual:'fact-manual'},r=gm(s,{arcaneSpells:{newflame:p},targets:{attuneFlame:t('attune-essence',{subject:'flame'}),attuneWater:t('attune-essence',{subject:'water'}),weavenew:t('weave-spell',{subject:'newflame'}),practicenew:t('practice-spell',{subject:'newflame',effort:6}),provenew:t('prove-spell',{subject:'newflame'}),castnew:{...structuredClone(s.targets.cast),arcaneUse:{spell:'newflame',application:'heat'}},castfield:{...structuredClone(s.targets.cast),arcaneUse:{spell:'newflame',application:'heat',field:true}}}});assert.equal(r.result.status,'committed',r.result.detail);s=r.state;reject(s,'attuneWater');s=step(s,'attuneFlame');reject(s,'attuneFlame');assert.equal(av(s).attunedEssence,'flame');for(const k of ['weavenew','practicenew','provenew'])s=step(s,k);const a=act(s,'castnew','attempt');assert.equal(a.result.manaDelta,-7);if(!av(s).intermediate.field.active)s=step(s,'attune');assert.equal(act(s,'castfield','attempt').result.manaDelta,-8);const n=structuredClone(s);n.arcane.a.attunedEssence='water';assert.throws(()=>validate(n),/invalid arcane attunement/);});
test('lesser evolution failure is paid and successful action replay is idempotent',()=>{const k=lesserId('mana-architecture','divine'),s=evolutionReady(k,5,{...evolutionSetup(k),evolution:2},true),n=structuredClone(s);n.actors.a.attribute=10;n.actors.a.proficiency=0;n.targets.evolve1.arcane.dc=20;n.rng=0;const r=act(n,'evolve1');assert.equal(r.result.success,false);assert.equal(r.result.manaDelta,-12);assert.equal(r.state.arcane.a.architecture,undefined);const req=q(s,'evolve1'),p=prepare({revision:'one',text:JSON.stringify(s)},req,'player');assert.equal(p.kind,'write');const a=decode(p.after,'disposable');assert.deepEqual(resolve(a,req,'player').state,a);});
test('Divine Origin Anchor can explicitly cast a proven ordinary spell at zero stability for additional mana',()=>{const k=lesserId('mana-architecture','divine');let s=evolveBoth(lesserReady(k));const r=gm(s,{targets:{emergency:{...structuredClone(s.targets.cast),arcaneUse:{spell:'spell-1',application:'heat',origin:true}}}});assert.equal(r.result.status,'committed',r.result.detail);s=r.state;reject(s,'emergency','arcane-capability','attempt');s.arcane.a.stability=0;reject(s,'cast','arcane-capability','attempt');const a=act(s,'emergency','attempt');assert.equal(a.result.success,true);assert.equal(a.result.manaDelta,-14);assert.equal(a.result.spellUse.origin,true);assert.equal(av(a.state).stability,1);const n=structuredClone(s);n.actors.a.attribute=10;n.actors.a.proficiency=0;n.targets.emergency.context.dc=20;n.rng=0;const b=act(n,'emergency','attempt');assert.equal(b.result.success,false);assert.equal(b.result.manaDelta,-14);assert.equal(av(b.state).stability,0);assert.ok(!b.state.actors.a.knowledge.includes('fact-opened'));const poor=structuredClone(s);poor.actors.a.mana=13;reject(poor,'emergency','resource','attempt');});

const combatDummy=()=>({controller:'defender',location:'yard',mana:100,attribute:10,proficiency:0,knowledge:[],living:ordinaryHuman('Training opponent')});
test('native arcane strikes use actual woven spell and native aptitude; mana is paid once on hit or miss',()=>{
 function prepared(profile){let s=fill(ready(setup(profile)));s.actors.b=combatDummy();s.actors.a.attribute=80;s.targets.strike={...structuredClone(s.targets.cast),context:{...s.targets.cast.context,dc:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'b',damage:10,damageKind:'magical',scaling:'native'}};validate(s);return s;}
 const s=prepared('F'),high=prepared('SS'),r=act(s,'strike','attempt'),h=act(high,'strike','attempt');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(h.result.status,'committed',JSON.stringify(h.result));assert.equal(r.result.success,true);assert.equal(h.result.success,true);assert.equal(r.result.combat.offense.system,'arcane');assert.ok(h.result.combat.damage>r.result.combat.damage);assert.equal(r.state.actors.a.mana,s.actors.a.mana-6);assert.equal(r.state.actors.b.living.health.hp,100-r.result.combat.damage);validate(r.state);validate(h.state);
 const miss=structuredClone(s);miss.actors.a.attribute=10;miss.actors.a.proficiency=0;miss.actors.b.attribute=200;const m=act(miss,'strike','attempt');assert.equal(m.result.status,'committed',JSON.stringify(m.result));assert.equal(m.result.success,false);assert.equal(m.result.combat.damage,0);assert.equal(m.state.actors.a.mana,miss.actors.a.mana-6);assert.equal(m.state.actors.b.living.health.hp,100);validate(m.state);
 const over=structuredClone(s);over.targets.strike.combat.damage=Number.MAX_SAFE_INTEGER;const o=act(over,'strike','attempt');assert.equal(o.result.reason,'overflow');assert.equal(o.state,over);
});

test('inherited Arcane circuit efficiency preserves offensive output and scaled strikes traverse an opponent brace',()=>{
 let s=fill(identityReady('heavens-perfect-circuit'));s.actors.b=combatDummy();s.actors.a.attribute=80;s.targets.strike={...structuredClone(s.targets.cast),combat:{kind:'strike',opponent:'b',damage:10,damageKind:'magical',scaling:'native'}};
 const dormant=act(s,'strike','attempt');assert.equal(dormant.result.status,'committed',JSON.stringify(dormant.result));assert.equal(dormant.result.manaDelta,-6);
 s=fill(step(s,'express'));const awakened=act(s,'strike','attempt');assert.equal(awakened.result.status,'committed',JSON.stringify(awakened.result));assert.equal(awakened.result.manaDelta,-3);assert.ok(awakened.result.combat.damage>=dormant.result.combat.damage);
 s.targets.brace={location:'yard',progress:0,context:{actorId:'b',description:'Brace against an attack',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'guard',mode:'brace'}};
 s.actors.b.attribute=30;const g=resolve(s,{...q(s,'brace','attempt'),actorId:'b'},'defender');assert.equal(g.result.status,'committed',JSON.stringify(g.result));assert.equal(g.result.success,true);validate(g.state);
 const r=act(g.state,'strike','attempt');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);assert.equal(r.result.combat.offense.potentialDamage,awakened.result.combat.offense.potentialDamage);assert.equal(r.result.combat.damage,r.result.combat.offense.potentialDamage-Math.floor(r.result.combat.offense.potentialDamage/3));assert.equal(r.result.manaDelta,-3);assert.equal(r.state.actors.b.combatGuard,undefined);validate(r.state);
});
test('stronger woven Arcane formula increases actual offensive output after Circle advancement',()=>{
 let s=ready(setup('F'));s.actors.b=combatDummy();s.actors.a.attribute=80;s=fill(s);s.targets.strike={...structuredClone(s.targets.cast),combat:{kind:'strike',opponent:'b',damage:10,damageKind:'magical',scaling:'native'}};const early=act(s,'strike','attempt');assert.equal(early.result.status,'committed',JSON.stringify(early.result));assert.equal(early.result.success,true);
 for(const family of ['channel','node','junction','affinity','formation'])s=step(s,family+'-1');s=step(s,'circle-1');s=fill(s);s=step(s,'study-focus');for(const k of ['weave','practice','prove'])s=step(s,k+'-2');s.targets.strike.arcaneUse.spell='spell-2';s=fill(s);
 const later=act(s,'strike','attempt');assert.equal(later.result.status,'committed',JSON.stringify(later.result));assert.equal(later.result.success,true);assert.ok(later.result.combat.damage>early.result.combat.damage);assert.equal(later.result.manaDelta,-8);validate(later.state);
});

test('a native arcane counter is paid once, survives mismatched harm, and intercepts one matching strike with receipt evidence',()=>{
 let s=fill(ready(setup('F')));s.actors.a.attribute=80;s.actors.b={controller:'defender',location:'yard',mana:100,attribute:100,proficiency:0,knowledge:[],living:ordinaryHuman('Training opponent')};
 s.targets.counter={...structuredClone(s.targets.cast),combat:{kind:'guard',mode:'counter',against:'magical',scaling:'native'}};
 const hit=(kind)=>({location:'yard',progress:0,context:{actorId:'b',description:'Test attack',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:30,damageKind:kind}});
 s.targets.kinetic=hit('kinetic');s.targets.magical=hit('magical');s.targets.second=hit('magical');validate(s);
 const before=s.actors.a.mana,g=act(s,'counter','attempt');assert.equal(g.result.status,'committed',JSON.stringify(g.result));assert.equal(g.result.success,true);assert.equal(g.state.actors.a.mana,before-6);s=g.state;validate(s);
 const cap=s.actors.a.combatGuard.counter.capacity;assert.ok(cap>0);const forged=structuredClone(s);forged.actors.a.combatGuard.counter.capacity++;assert.throws(()=>validate(forged),/counter evidence/);
 function attack(state,k){const r=resolve(state,{...q(state,k,'attempt'),actorId:'b'},'defender');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);validate(r.state);return r;}
 const k=attack(s,'kinetic');assert.equal(k.result.combat.damage,30);assert.equal(k.state.actors.a.combatGuard.counter.capacity,cap);
 const r=attack(k.state,'magical');assert.equal(r.result.combat.counter.system,'arcane');assert.equal(r.result.combat.counter.absorbed,Math.min(cap,21));assert.equal(r.result.combat.damage,30-Math.min(cap,21));assert.equal(r.state.actors.a.combatGuard,undefined);assert.equal(r.state.actors.a.mana,before-6);
 const last=attack(r.state,'second');assert.equal(last.result.combat.damage,30);assert.equal(last.result.combat.counter,undefined);
});

test('a native area cast pays once, divides output, resolves separate defences and excludes absent targets',()=>{
 let s=fill(ready(setup('F')));s.actors.a.attribute=80;
 const opponent=(name,attribute,location='yard')=>({controller:name,location,mana:100,attribute,proficiency:0,knowledge:[],living:ordinaryHuman(name)});
 s.actors.b=opponent('defender',10);s.actors.c=opponent('resistant',200);s.actors.d=opponent('absent',10,'elsewhere');
 s.targets.area={...structuredClone(s.targets.cast),combat:{kind:'area',opponents:['b','c','d'],damage:30,damageKind:'magical',scaling:'native',tempo:'committed'}};s.targets.area.context.seconds=5;
 s.targets.brace={location:'yard',progress:0,context:{actorId:'b',description:'Brace',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'guard',mode:'brace'}};
 const guarded=resolve(s,{...q(s,'brace','attempt'),actorId:'b'},'defender');assert.equal(guarded.result.status,'committed',JSON.stringify(guarded.result));assert.equal(guarded.result.success,true);s=guarded.state;validate(s);
 const invalid=structuredClone(s);invalid.targets.area.combat.opponents=['b','b','d'];assert.throws(()=>validate(invalid),/invalid combat area/);
 const before=s.actors.a.mana,request=q(s,'area','attempt'),r=resolve(s,request,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);assert.ok(Number.isInteger(r.result.roll));assert.equal(r.state.actors.a.mana,before-6);assert.equal(r.state.time,s.time+5);
 const c=r.result.combat;assert.equal(c.kind,'area');assert.deepEqual(c.impacts.map(x=>x.opponent),['b','c']);const share=Math.ceil(c.offense.potentialDamage/3);assert.equal(c.impacts[0].damage,share-Math.floor(share/3));assert.equal(c.impacts[1].hit,false);assert.equal(r.state.actors.c.living.health.hp,100);assert.equal(r.state.actors.d.living.health.hp,100);assert.equal(r.state.actors.b.combatGuard,undefined);assert.equal(r.state.actors.a.combatRecovery.until,r.state.time+5);validate(r.state);assert.deepEqual(resolve(r.state,request,'player').result,r.result);
});

test('native battlefield casting changes anonymous formations, protects allies, and never spends or damages named actors twice',()=>{
 let s=fill(ready(setup('F')));s.actors.a.attribute=100;
 s.actors.b={controller:'enemy',location:'yard',mana:100,attribute:10,proficiency:0,knowledge:[],living:ordinaryHuman('Enemy commander')};
 for(const k of ['east','west'])s.world.entities[k]={kind:'guild',name:k,summary:'Military institution',links:[],revision:s.revision};
 s.economy={balances:{east:1000,west:1000},professions:{}};s.goods={items:{food:{kind:'food',name:'Rations'}},stocks:{},recipes:{}};
 const org=a=>({entryRole:'member',open:true,roles:{member:{title:'Member',rank:0,permissions:[]},leader:{title:'Leader',rank:2,permissions:['appoint','treasury']}},members:{[a]:{role:'leader',standing:0,joinedAt:0}},objectives:{}});
 s.organisations={east:org('a'),west:org('b')};s.politics={rivalries:[{from:'east',to:'west',revision:s.revision}],treaties:{},nominations:{}};
 const unit=(org,commander)=>({org,commander,name:org,kind:'mixed',location:'yard',capacity:100,training:10,supplyItem:'food',reserve:0,active:100,wounded:0,dead:0,deserted:0,morale:70,supplies:100,revision:s.revision});
 s.militaryUnits={eastUnit:unit('east','a'),westUnit:unit('west','b')};s.militaryCampaigns={war:{sides:['east','west'],name:'Fantasy campaign',status:'active',revision:s.revision}};s.militaryFronts={front:{campaign:'war',location:'yard',terrain:'plain',owner:'west',revision:s.revision}};
 const cast=(mode,unit)=>({...structuredClone(s.targets.cast),combat:{kind:'battlefield',mode,unit,org:'east',campaign:'war',front:'front',damageKind:'magical',scaling:'native',damage:1}});
 s.targets.field=cast('disrupt','westUnit');s.targets.protection=cast('protect','eastUnit');s.targets.boost=cast('empower','eastUnit');validate(s);
 const before=s.actors.a.mana,q1=q(s,'field','attempt'),r=resolve(s,q1,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);s=r.state;
 assert.equal(s.actors.a.mana,before-6);assert.equal(s.actors.b.living.health.hp,100);assert.equal(s.militaryUnits.westUnit.wounded,r.result.combat.disrupted);assert.equal(s.militaryUnits.westUnit.active+s.militaryUnits.westUnit.wounded,100);assert.deepEqual(resolve(s,q1,'player').result,r.result);
 s=step(s,'protection','attempt');assert.equal(s.militaryUnits.eastUnit.nativeWard.power.system,'arcane');s=step(s,'boost','attempt');assert.equal(s.militaryUnits.eastUnit.nativeSupport.power.system,'arcane');assert.equal(s.actors.a.mana,before-18);validate(s);
});

test('a genuinely attained eighth-circle refined Arcanist disperses weak magical combat but not ordinary kinetic harm',()=>{
 let s=midReady(8,middleSetup(3));s=step(midProof(s,8),'circle-8');
 // Use an attained fixture with the complete refined law. This is a test
 // fixture only; no campaign law is edited by the runtime action.
 s.arcaneLaws.ac=withArcaneRefinement(s.arcaneLaws.ac);
 s.actors.b={...combatDummy(),attribute:200};
 const strike=(damageKind,damage)=>({location:'yard',progress:0,context:{actorId:'b',description:'Test strike',dc:1,cost:3,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage,damageKind}});
 s.targets.weak=strike('magical',3);s.targets.physical=strike('kinetic',5);s.targets.strong=strike('magical',20);
 validate(s);
 const reserve=s.actors.a.mana,resistance=view(s,'a','player').intrinsicDurability.magical;
 assert.ok(resistance>=3);assert.equal(view(s,'b','defender').intrinsicDurability,undefined);
 const attack=id=>{const r=resolve(s,{...q(s,id,'attempt'),actorId:'b'},'defender');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);s=r.state;validate(s);return r.result.combat;};
 const weak=attack('weak');assert.equal(weak.damage,0);assert.equal(weak.intrinsicProtection.system,'arcane');assert.equal(weak.impact.nativeAbsorbed,3);assert.equal(s.actors.a.mana,reserve);
 assert.equal(attack('physical').damage,5);
 const strong=attack('strong');assert.equal(strong.damage,20-resistance);assert.equal(strong.impact.nativeAbsorbed,resistance);
 assert.equal(s.actors.a.living.health.hp,100-5-(20-resistance));assert.equal(s.actors.a.mana,reserve);assert.equal(s.actors.b.mana,91);
});

test('earned Arcane Domain authority opposes a local magical assault through a real paid guard, once only',()=>{
 let s=advancedReady(15,advancedSetup(3));s=step(advancedProof(s,15),'circle-15');s=fill(s);
 if(!av(s).advanced.domain.active)s=step(s,'manifest-15');
 s.arcaneLaws.ac=withArcaneRefinement(s.arcaneLaws.ac);
 s.actors.b={...combatDummy(),attribute:200};
 s.targets.authorityGuard={...structuredClone(s.targets['cast-15']),progress:0,context:{...s.targets['cast-15'].context,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'guard',mode:'counter',against:'magical',scaling:'native'}};
 const attack=(kind,damage)=>({location:'yard',progress:0,context:{actorId:'b',description:'Test attack',dc:1,cost:3,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damageKind:kind,damage}});
 s.targets.physical=attack('kinetic',3);s.targets.weak=attack('magical',3);s.targets.after=attack('magical',3);
 validate(s);const reserve=s.actors.a.mana;
 s=step(s,'authorityGuard','attempt');
 const cap=s.actors.a.combatGuard.counter.capacity,paid=s.actors.a.mana;assert.ok(cap>=12);assert.ok(paid<reserve);
 const hit=id=>resolve(s,{...q(s,id,'attempt'),actorId:'b'},'defender');
 const physical=hit('physical');assert.equal(physical.result.status,'committed');assert.equal(physical.result.combat.authorityContest,undefined);assert.equal(physical.result.combat.domainContest,undefined);s=physical.state;assert.equal(s.actors.a.combatGuard.counter.capacity,cap);
 const request={...q(s,'weak','attempt'),actorId:'b'},r=resolve(s,request,'defender');
 assert.equal(r.result.status,'committed');assert.deepEqual(r.result.combat.authorityContest,{outcome:'suppressed',defending:'arcane-domain'});
 assert.equal(r.result.combat.counter.absorbed,3);s=r.state;validate(s);assert.equal(s.actors.a.combatGuard,undefined);assert.equal(s.actors.a.mana,paid);assert.equal(s.actors.b.mana,94);
 assert.deepEqual(resolve(s,request,'defender').result,r.result);
 const after=hit('after');assert.equal(after.result.status,'committed');assert.equal(after.result.combat.authorityContest,undefined);assert.equal(after.state.actors.b.mana,91);
 assert.deepEqual(r.result.combat.domainContest,{outcome:'suppressed',defending:'arcane-domain'});
 assert.deepEqual(after.result.combat.domainContest,{outcome:'suppressed',defending:'arcane-domain'});
 assert.equal(after.state.actors.a.mana,paid);validate(after.state);
 // Advance time through ordinary paid actions, not a forged clock or new domain.
 s=after.state;
 // A second independent actor pays for a precise opening against the
 // established field. It reduces pressure but does not destroy the domain.
 s.actors.c={...combatDummy(),controller:'helper',attribute:200};
 s.targets.supported=attack('magical',3);
 s.targets.supportOpening={location:'yard',progress:0,context:{actorId:'c',description:'Distract the sovereign',dc:1,cost:3,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'team',mode:'opening',mission:'supported'}};
 const help=resolve(s,{...q(s,'supportOpening','attempt'),actorId:'c'},'helper');
 assert.equal(help.result.status,'committed',JSON.stringify(help.result));assert.equal(help.result.success,true);s=help.state;validate(s);
 const supported=hit('supported');assert.equal(supported.result.status,'committed',JSON.stringify(supported.result));
 assert.equal(supported.result.combat.authoritySupport,'opening');assert.equal(supported.result.combat.coordination.opening,'c');
 assert.equal(supported.result.combat.authorityPressure,'suppressed');
 s=supported.state;validate(s);assert.equal(s.actors.c.combatTeam,undefined);assert.equal(s.actors.c.mana,97);assert.equal(s.actors.b.mana,88);
 const expires=s.arcane.a.advanced.domain.until;
 for(let i=0;s.time<expires;i++){assert.ok(i<100);s.targets['wait-'+i]=attack('kinetic',1);s.targets['wait-'+i].context.seconds=5;s.targets['wait-'+i].context.cost=1;
 const tick=hit('wait-'+i);assert.equal(tick.result.status,'committed',JSON.stringify(tick.result));s=tick.state;}
 s.targets.expired=attack('magical',3);const expired=hit('expired');assert.equal(expired.result.status,'committed');assert.equal(expired.result.combat.domainContest,undefined);validate(expired.state);
});

test('attained Arcane architecture wounds survive rest and require wound treatment as well as native stabilization',()=>{
 let s=midReady(8,middleSetup(3));s=step(midProof(s,8),'circle-8');s=fill(s);
 s.arcaneLaws.ac=withArcaneRefinement(s.arcaneLaws.ac);
 s.actors.b={...combatDummy(),attribute:200};
 const strike=(damage,site)=>({location:'yard',progress:0,context:{actorId:'b',description:'Architecture strike',dc:1,cost:3,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage,damageKind:'magical',injury:{site,description:'Damaged structure'}}});
 s.targets.weak=strike(1,'mana-circuit');s.targets.trauma=strike(35,'mana-circuit');
 const initial=view(s,'a','player').intrinsicDurability.magical,stability=s.arcane.a.stability,attainment=s.arcane.a.circle;
 const attack=id=>{const r=resolve(s,{...q(s,id,'attempt'),actorId:'b'},'defender');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);s=r.state;validate(s);return r.result.combat;};
 const weak=attack('weak');assert.equal(weak.damage,0);assert.equal(weak.architectureTrauma,undefined);assert.equal(s.arcane.a.stability,stability);
 const hit=attack('trauma');assert.equal(hit.architectureTrauma.system,'arcane');assert.ok(hit.damage>0);
 assert.equal(s.arcane.a.stability,stability-Math.max(1,Math.floor(hit.damage/4)));
 const wound=s.actors.a.living.health.injuries[0].id;
 assert.deepEqual(view(s,'a','player').architectureWounds,[{system:'arcane',condition:80,injuries:[wound]}]);
 assert.ok(view(s,'a','player').intrinsicDurability.magical<initial);
 s.targets.restWound={location:'yard',progress:0,healthCare:{kind:'rest',hp:100,cost:0,seconds:2,uses:1}};
 s=step(s,'restWound','rest');assert.equal(s.actors.a.living.health.hp,100);assert.equal(s.actors.a.living.health.injuries.length,1);
 s.targets.repairCircuit=t('stabilize',{effort:100});s=step(s,'repairCircuit');
 assert.equal(s.arcane.a.stability,s.arcaneLaws.ac.stability);
 assert.equal(view(s,'a','player').architectureWounds[0].condition,80);
 // A separate native action uses the same wound and does not invent a cure.
 const native=structuredClone(s);
 native.targets.restoreCircuit=t('restore-circuit',{subject:wound,seconds:8});
 const beforeMana=native.actors.a.mana;
 const fixed=act(native,'restoreCircuit');assert.equal(fixed.result.status,'committed',JSON.stringify(fixed.result));assert.equal(fixed.result.success,true);validate(fixed.state);
 assert.equal(fixed.state.actors.a.mana,beforeMana-12);
 assert.equal(fixed.result.arcaneCultivation.restoredInjury,wound);
 assert.equal(view(fixed.state,'a','player').architectureWounds,undefined);
 assert.equal(fixed.state.arcane.a.circle,attainment);
 assert.equal(fixed.state.actors.a.living.health.hp,native.actors.a.living.health.hp);
 assert.equal(act(fixed.state,'restoreCircuit').result.reason,'arcane-capability');
 s.targets.treatWound={location:'yard',progress:0,healthCare:{kind:'treat',hp:0,injuryId:wound,cost:2,seconds:5,uses:1}};
 const request=q(s,'treatWound','treat'),r=resolve(s,request,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);
 assert.equal(r.result.health.treatedInjury,wound);assert.equal(view(s,'a','player').architectureWounds,undefined);
 assert.equal(view(s,'a','player').intrinsicDurability.magical,initial);assert.equal(s.arcane.a.circle,attainment);
 assert.deepEqual(resolve(s,request,'player').result,r.result);
});

test('refined Arcane combat calibration: actual attainment, stability, investment and repeated expenditure remain distinct',()=>{
 let advanced=midReady(8,middleSetup(3));advanced=step(midProof(advanced,8),'circle-8');
 const early=ready(setup('F',3));
 function prepared(s){
  s=fill(s);s.arcaneLaws.ac=withArcaneRefinement(s.arcaneLaws.ac);
  s.actors.a.attribute=200;s.actors.b=combatDummy();
  // A high-HP training opponent isolates delivered power from overkill.
  Object.assign(s.actors.b.living.health,{hp:10000,maxHp:10000});
  s.targets.repeated={...structuredClone(s.targets.cast),progress:0,context:{...s.targets.cast.context,dc:1,cost:0,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'b',damage:10,damageKind:'magical',scaling:'native',repeatable:true}};
  validate(s);return s;
 }
 advanced=prepared(advanced);const novice=prepared(early);
 const evaluate=s=>{const r=act(s,'repeated','attempt');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);validate(r.state);return r;};
 const e=evaluate(novice),a=evaluate(advanced);
 assert.ok(a.result.combat.offense.bonus>e.result.combat.offense.bonus);
 const unstable=structuredClone(advanced);unstable.arcane.a.stability=Math.floor(unstable.arcaneLaws.ac.stability/2);
 const u=evaluate(unstable);
 assert.ok(u.result.combat.offense.bonus<a.result.combat.offense.bonus);
 assert.equal(u.result.manaDelta,a.result.manaDelta);
 const invested=structuredClone(advanced);invested.targets.repeated.combat.investment=2;
 const x=evaluate(invested);assert.equal(x.result.manaDelta,2*a.result.manaDelta);
 assert.ok(x.result.combat.offense.bonus>a.result.combat.offense.bonus);
 const cost=-a.result.manaDelta;assert.ok(cost>0);
 let duel=structuredClone(advanced);duel.actors.a.mana=cost*2;
 assert.equal(view(duel,'a','player').combatOptions.find(x=>x.targetId==='repeated').funding.uses,2);
 for(let i=0;i<2;i++){
  const r=evaluate(duel),impact=r.result.combat.impact;
  assert.equal(impact.output,impact.guardAndCover+impact.nativeAbsorbed+impact.delivered);
  assert.equal(r.state.actors.a.mana,duel.actors.a.mana-cost);
  assert.equal(r.state.actors.b.living.health.hp,duel.actors.b.living.health.hp-r.result.combat.damage);
  duel=r.state;
 }
 const empty=act(duel,'repeated','attempt');assert.equal(empty.result.reason,'resource');assert.equal(empty.state,duel);
 duel=step(duel,'fill');assert.ok(duel.actors.a.mana>=cost);
 const resumed=evaluate(duel);assert.equal(resumed.result.manaDelta,-cost);
});

test('original formula is devised and woven through native knowledge and expenditure, then practiced, proven and used',async()=>{
 const {inspectFormula,inspectComposition,inspectApplication}=await import('./gameplay.mjs');
 let s=fill(firstFive(currentApexSetup()));
 const inspect=x=>inspectFormula({text:JSON.stringify(s)},s.campaignId,'player','a',x);
 assert.equal(inspect({name:'Impossible',components:['flame','unknown']}).ready,false);
 assert.equal(inspect({name:'Renamed Flame',components:['lance','flame']}).ready,false);
 const formula={name:'Ember Needle',components:['flame','lance','shape']},before=JSON.stringify(s),p=inspect(formula);
 assert.ok(!Object.values(s.arcaneSpells).some(x=>JSON.stringify([...x.components].sort())===JSON.stringify([...formula.components].sort())));
 assert.ok(p.ready);assert.equal(JSON.stringify(s),before);assert.equal(s.arcaneSpells[p.spellId],undefined);
 const request={...q(s,p.targetId,p.intent),inputs:p.inputs};
 const wrong=resolve(s,{...request,targetId:'forged'},'player');assert.equal(wrong.result.status,'rejected');assert.equal(wrong.state,s);
 const initial=s.actors.a.mana,out=resolve(s,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);s=out.state;validate(s);
 assert.equal(s.actors.a.mana,initial-p.manaCost);assert.equal(s.arcane.a.spells[p.spellId].proven,false);
 assert.equal(inspect({name:'Renamed Needle',components:formula.components}).ready,false);
 assert.deepEqual(resolve(s,request,'player'),out);
 const oldCircle=s.arcane.a.circle;while(s.arcane.a.spells[p.spellId].practice<s.arcaneLaws.ac.mastery)s=step(fill(s),p.spellId+'-practice');s=step(fill(s),p.spellId+'-prove');
 assert.equal(s.arcane.a.spells[p.spellId].proven,true);assert.equal(s.arcane.a.circle,oldCircle);
 assert.equal(av(s).spells[p.spellId].name,'Ember Needle');
 const application=spell=>inspectApplication({text:JSON.stringify(s)},s.campaignId,'player','a','cast',spell);
 assert.equal(application('unknown').ready,false);
 const originalTarget=structuredClone(s.targets.cast),use=application(p.spellId),unchanged=JSON.stringify(s);assert.ok(use.ready);
 assert.equal(JSON.stringify(s),unchanged);
 const useRequest={...q(s,use.targetId,use.intent),inputs:use.inputs};
 const wrongApplication=resolve(s,{...useRequest,targetId:'stone'},'player');assert.equal(wrongApplication.result.reason,'spell-application-capability');assert.equal(wrongApplication.state,s);
 // A real hazardous task accepts the same proven original formula, but
 // retains its authored injury gate and both outcome consequences.
 {
  const hazardous=structuredClone(s);
  hazardous.targets.cast.physical={requires:['grip'],onSuccess:{damage:3,damageKind:'backlash'},onFailure:{damage:9,damageKind:'backlash',injury:{site:'hand',description:'Burn',blocks:['grip']}}};
  const inspect=n=>inspectApplication({text:JSON.stringify(n)},n.campaignId,'player','a','cast',p.spellId);
  const blocked=structuredClone(hazardous);blocked.actors.a.living.health.injuries.push({id:'old',site:'hand',description:'Fracture',blocks:['grip']});assert.equal(inspect(blocked).reason,'physical-capability');
  const plan=inspect(hazardous);assert.equal(plan.ready,true,JSON.stringify(plan));const req={...q(hazardous,plan.targetId,plan.intent),inputs:plan.inputs},hit=resolve(hazardous,req,'player');
  assert.equal(hit.result.status,'committed',JSON.stringify(hit.result));assert.equal(hit.result.success,true);assert.equal(hit.result.spellUse.spell,p.spellId);assert.equal(hit.result.manaDelta,-plan.manaCost);assert.equal(hit.result.health.hpDelta,-3);assert.deepEqual(hit.state.targets.cast.physical,hazardous.targets.cast.physical);assert.equal(hit.state.targets.cast.context.uses,0);assert.deepEqual(resolve(hit.state,req,'player'),hit);validate(hit.state);
  // Pick the hardest actually feasible difficulty through the existing
  // planner. Impossible actions must not spend resources or roll dice.
  const difficult=structuredClone(hazardous);difficult.actors.a.attribute=10;difficult.actors.a.proficiency=0;
  difficult.targets.cast.context.dc=100;assert.equal(inspect(difficult).reason,'capability');
  while(difficult.targets.cast.context.dc>1&&!inspect(difficult).ready)difficult.targets.cast.context.dc--;
  assert.ok(difficult.targets.cast.context.dc>1);assert.equal(inspect(difficult).ready,true);
  let fail;for(let seed=1;seed<=50&&!fail;seed++){const n=structuredClone(difficult);n.rng=seed;const request={...q(n,plan.targetId,plan.intent),inputs:plan.inputs},out=resolve(n,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));if(!out.result.success)fail={n,request,out};}
  assert.ok(fail);assert.equal(fail.out.result.manaDelta,-plan.manaCost);assert.equal(fail.out.result.health.hpDelta,-9);assert.equal(fail.out.state.actors.a.living.health.injuries.at(-1).blocks[0],'grip');assert.equal(fail.out.state.targets.cast.progress,0);assert.deepEqual(resolve(fail.out.state,fail.request,'player'),fail.out);validate(fail.out.state);
 }
 const work=resolve(s,useRequest,'player');assert.equal(work.result.status,'committed',JSON.stringify(work.result));assert.equal(work.result.success,true);
 assert.equal(work.result.spellUse.spell,p.spellId);assert.equal(work.result.manaDelta,-use.manaCost);assert.deepEqual(work.result.discovery.learned,['fact-opened']);s=work.state;
 assert.ok(s.actors.a.knowledge.includes('fact-opened'));assert.equal(s.targets.cast.arcaneUse.spell,originalTarget.arcaneUse.spell);assert.equal(s.targets.cast.context.seconds,originalTarget.context.seconds);
 assert.equal(s.targets.cast.context.uses,0);assert.equal(s.targets.cast.progress,1);validate(s);
 assert.deepEqual(resolve(s,useRequest,'player'),work);assert.equal(application('spell-1').reason,'attempt-exhausted');
 s=fill(s);s.actors.b={...structuredClone(s.actors.a),controller:'defender',living:ordinaryHuman('Practice opponent'),attribute:10,proficiency:0,knowledge:[]};
 s.targets['known-lance']={location:'yard',progress:0,context:{actorId:'a',description:'Practiced flame lance',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'b',damage:3,damageKind:'magical',scaling:'native',repeatable:true},arcaneUse:{spell:'spell-1',application:'heat'}};
 // The same proven creation can also be adapted to a known defensive
 // application. This branch exercises an actual matching incoming strike.
 s.targets['known-counter']={...structuredClone(s.targets['known-lance']),combat:{kind:'guard',mode:'counter',against:'magical',scaling:'native',repeatable:true}};
 const wardState=structuredClone(s);wardState.actors.b.attribute=100;
 wardState.targets.incoming={location:'yard',progress:0,context:{actorId:'b',description:'Incoming magical attack',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:30,damageKind:'magical'}};
 const counter=x=>inspectComposition({text:JSON.stringify(wardState)},wardState.campaignId,'player','a',x);
 assert.equal(counter({template:'known-counter',investment:1,spell:'unknown'}).ready,false);
 assert.equal(counter({template:'known-lance',investment:1,spell:p.spellId}).ready,false);
 const ward=counter({template:'known-counter',investment:1,spell:p.spellId});assert.ok(ward.ready);
 const guardReq={...q(wardState,ward.targetId,ward.intent),inputs:ward.inputs},g=resolve(wardState,guardReq,'player');
 assert.equal(g.result.status,'committed',JSON.stringify(g.result));assert.equal(g.result.success,true);assert.equal(g.result.combat.kind,'guard');assert.equal(g.result.spellUse.spell,p.spellId);
 assert.equal(g.result.manaDelta,-ward.expenditure.find(x=>x.resource==='mana').amount);
 validate(g.state);assert.deepEqual(resolve(g.state,guardReq,'player'),g);
 const incoming=resolve(g.state,{...q(g.state,'incoming','attempt'),actorId:'b'},'defender');assert.equal(incoming.result.status,'committed',JSON.stringify(incoming.result));assert.equal(incoming.result.combat.hit,true);
 assert.ok(incoming.result.combat.counter.absorbed>0);assert.equal(incoming.result.combat.counter.system,'arcane');assert.ok(!incoming.state.actors.a.combatGuard);validate(incoming.state);
 const combat=inspectComposition({text:JSON.stringify(s)},s.campaignId,'player','a',{template:'known-lance',opponent:'b',tempo:'committed',investment:1,spell:p.spellId});assert.ok(combat.ready);
 const cast=resolve(s,{...q(s,combat.targetId,combat.intent),inputs:combat.inputs},'player');assert.equal(cast.result.status,'committed',JSON.stringify(cast.result));assert.ok(cast.result.combat.damage>0);assert.ok(cast.result.manaDelta<0);assert.equal(cast.state.arcane.a.circle,oldCircle);validate(cast.state);
});

test('earned Circle V embodied capability persists without mana and alters actual physical combat',async()=>{
 const {embodiedCapability}=await import('./native-durability.mjs');
 const {ordinaryHuman}=await import('./living-actor.mjs');
 let s=firstFive();Object.assign(s.actors.a.living.health,{stamina:100,maxStamina:100});s.actors.a.mana=0;
 s.actors.b={...structuredClone(s.actors.a),controller:'defender',living:ordinaryHuman('Ordinary opponent'),attribute:10,proficiency:0,mana:0,knowledge:[]};
 Object.assign(s.actors.b.living.health,{stamina:100,maxStamina:100});
 const before=embodiedCapability(s,'a');assert.equal(before.force,4);assert.equal(before.resistance,24);
 const strike=(actorId,opponent)=>({location:'yard',progress:0,context:{actorId,description:'Ordinary unarmed blow',dc:1,cost:3,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent,damage:10,damageKind:'kinetic',repeatable:true}});
 s.targets.blow=strike('a','b');s.targets.return=strike('b','a');
 const out=act(s,'blow','attempt');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.combat.damage,40);assert.equal(out.result.manaDelta,0);assert.equal(out.result.staminaDelta,-7);s=out.state;validate(s);
 s.actors.b.attribute=200;const reply=resolve(s,{...q(s,'return','attempt'),actorId:'b'},'defender');assert.equal(reply.result.status,'committed',JSON.stringify(reply.result));assert.equal(reply.result.success,true);assert.equal(reply.result.combat.damage,0);assert.equal(reply.state.actors.a.living.health.hp,100);assert.equal(reply.state.actors.a.mana,0);validate(reply.state);
});

test('original manuscript offer requires earned proof and independent reading and native mastery',async()=>{
 const {inspectFormula,inspectShareFormula,inspectOfferedFormulas,inspectProgression}=await import('./gameplay.mjs');
 let s=fill(firstFive(currentApexSetup()));
 // Independent learner fixture has ordinary native attainment, but no
 // knowledge of the subsequently invented formula or its personal circuit.
 s.actors.b={...structuredClone(s.actors.a),controller:'learner'};
 s.actors.b.living.name='Learner';
 s.arcane.b=structuredClone(s.arcane.a);
 s.targets.meet={location:'yard',progress:0,context:{actorId:'a',description:'Known practice partner',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'b',damage:1,damageKind:'kinetic'}};
 validate(s);
 const inspect=(fn,actor,principal,x)=>fn({text:JSON.stringify(s)},s.campaignId,principal,actor,x);
 const p=inspect(inspectFormula,'a','player',{name:'Needle of Cinders',components:['flame','lance','shape']});
 assert.ok(p.ready);
 const share={spell:p.spellId,recipient:'b'};
 assert.equal(inspect(inspectShareFormula,'a','player',share).ready,false);
 const r=resolve(s,{...q(s,p.targetId,p.intent),inputs:p.inputs},'player');assert.equal(r.result.success,true);s=r.state;
 assert.equal(inspect(inspectShareFormula,'a','player',share).ready,false);
 while(s.arcane.a.spells[p.spellId].practice<s.arcaneLaws.ac.mastery)s=step(fill(s),p.spellId+'-practice');
 s=step(fill(s),p.spellId+'-prove');
 const manual=s.arcaneSpells[p.spellId].manual,proposal=inspect(inspectShareFormula,'a','player',share),before=JSON.stringify(s);
 assert.ok(proposal.ready);assert.equal(JSON.stringify(s),before);assert.deepEqual(inspect(inspectOfferedFormulas,'b','learner'),[]);
 const req={...q(s,proposal.targetId,'attempt'),inputs:proposal.inputs};
 assert.equal(resolve(s,{...req,targetId:'forged'},'player').state,s);
 const offer=resolve(s,req,'player');assert.equal(offer.result.status,'committed',JSON.stringify(offer.result));assert.equal(offer.result.success,true);assert.equal(offer.result.elapsed,20);s=offer.state;validate(s);
 assert.deepEqual(resolve(s,req,'player'),offer);assert.ok(!s.actors.b.knowledge.includes(manual));assert.equal(s.arcane.b.spells[p.spellId],undefined);
 const options=inspect(inspectOfferedFormulas,'b','learner');assert.equal(options.length,1);
 const read={...q(s,options[0].targetId,'attempt'),actorId:'b'};
 assert.equal(resolve(s,read,'player').result.reason,'unauthorized');
 const learned=resolve(s,read,'learner');assert.equal(learned.result.status,'committed',JSON.stringify(learned.result));assert.equal(learned.result.success,true);assert.equal(learned.result.elapsed,12);s=learned.state;validate(s);
 assert.ok(s.actors.b.knowledge.includes(manual));assert.equal(s.arcane.b.spells[p.spellId],undefined);
 // The formula is portable knowledge, but never a transferred capability.
 s.actors.b.location='other-yard';
 const available=()=>inspect(inspectProgression,'b','learner').options.filter(x=>x.subject===p.spellId);
 const weave=available().find(x=>x.kind==='weave-spell');assert.ok(weave);assert.ok(!available().some(x=>x.kind==='prove-spell'));
 const cast=resolve(s,{...q(s,weave.targetId,weave.intent),actorId:'b'},'learner');assert.equal(cast.result.status,'committed',JSON.stringify(cast.result));assert.equal(cast.result.success,true);assert.ok(cast.result.manaDelta<0);s=cast.state;
 assert.equal(s.arcane.b.spells[p.spellId].proven,false);assert.equal(s.arcane.a.spells[p.spellId].proven,true);validate(s);
 const practice=available().find(x=>x.kind==='practice-spell');assert.ok(practice);assert.equal(practice.source,'contextual');
 const repeated={...q(s,practice.targetId,practice.intent),actorId:'b'},routine=lockedGameplayOperation(s,repeated,'learner',{repeat:3,worldTurns:0});
 assert.equal(routine.result.status,'committed',JSON.stringify(routine.result));assert.ok(routine.result.activity.completed>=1);assert.ok(routine.state.arcane.b.spells[p.spellId].practice>0);assert.equal(routine.state.arcane.b.spells[p.spellId].proven,false);assert.deepEqual(routine.state.arcane.a,s.arcane.a);assert.deepEqual(lockedGameplayOperation(routine.state,repeated,'learner',{repeat:3,worldTurns:0}),routine);validate(routine.state);
});

for(const quiet of [false,true])test('motivated independent arcanist originates and masters a genuinely new formula through ordinary turns'+(quiet?' (low ambition and diligence)':''),()=>{
 let s=fill(firstFive());
 // Prior attained capability comes from the real trajectory above. This
 // disposable fixture changes controller only to exercise NPC choices.
 s.actors.a.controller='world';s.actors.a.agency={personality:{ambition:quiet?15:90,diligence:quiet?35:90,caution:30,compassion:40,sociability:40},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted',routine:{interval:1,nextAt:0}};
 s.actors.b={controller:'player',location:'yard',attribute:50,proficiency:0,mana:100,knowledge:[],living:ordinaryHuman('Another resident')};
 const prior=new Set(Object.keys(s.arcaneSpells)),circle=s.arcane.a.circle,before=JSON.stringify(s);
 const turn=nextNpcTurn(s,'world');assert.ok(turn);assert.equal(JSON.stringify(s),before);
 const first=resolve(s,turn,'world');assert.equal(first.result.status,'committed',JSON.stringify(first.result));assert.equal(first.result.success,true);assert.ok(first.result.manaDelta<0);s=first.state;validate(s);
 const ids=Object.keys(s.arcaneSpells).filter(k=>!prior.has(k));assert.equal(ids.length,1);const id=ids[0],spell=s.arcaneSpells[id];
 assert.equal(first.result.npcAction.targetId,id+'-weave');assert.ok(![...prior].some(k=>JSON.stringify([...s.arcaneSpells[k].components].sort())===JSON.stringify(spell.components)));
 assert.equal(s.arcane.a.spells[id].proven,false);assert.ok(s.actors.a.knowledge.includes(spell.manual));assert.ok(!s.actors.b.knowledge.includes(spell.manual));
 assert.deepEqual(resolve(s,turn,'world'),first);
 for(let i=0;i<6&&!s.arcane.a.spells[id].proven;i++){
  const wait=resolve(s,{...q(s,'stone','practice'),actorId:'b'},'player');assert.equal(wait.result.status,'committed',JSON.stringify(wait.result));s=wait.state;
  const next=nextNpcTurn(s,'world');assert.ok(next);const out=resolve(s,next,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.ok(out.result.manaDelta<0);s=out.state;validate(s);
 }
 assert.equal(s.arcane.a.spells[id].proven,true);assert.equal(s.arcane.a.circle,circle);assert.equal(Object.keys(s.arcaneSpells).filter(k=>!prior.has(k)).length,1);
});

test('a faster competing attack can interrupt preparation of a proven original Arcane formula',async()=>{
 const {inspectFormula,inspectComposition,prepareGameplay,reconcileGameplay}=await import('./gameplay.mjs');
 const {runGmBatch,reconcileGmBatch}=await import('./gm-turn.mjs');
 let s=fill(firstFive(currentApexSetup()));
 const batchFor=(state,action,worldTurns=0)=>({campaignId:state.campaignId,actorId:'a',expectedRevision:state.revision,steps:[{principal:'player',action,options:{worldTurns}}]});
 const host=(state,action)=>{const batch=batchFor(state,action),out=runGmBatch(state,batch);assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.steps[0].success,true);assert.deepEqual(reconcileGmBatch(out.state,batch,'gm').steps,out.result.steps);assert.equal(runGmBatch(out.state,batch).state,out.state);validate(out.state);return out.state;};
 const original=inspectFormula({text:JSON.stringify(s)},s.campaignId,'player','a',{name:'Cinder Thread',components:['flame','lance','shape']});
 assert.ok(original.ready);const initialMana=s.actors.a.mana,rank=s.arcane.a.circle;
 s=host(s,{...q(s,original.targetId,original.intent),inputs:original.inputs});
 assert.equal(s.actors.a.mana,initialMana-original.manaCost);assert.equal(s.arcane.a.spells[original.spellId].proven,false);
 s=fill(s);s=host(s,q(s,original.spellId+'-practice'));assert.equal(s.arcane.a.spells[original.spellId].proven,false);
 s=fill(s);s=host(s,q(s,original.spellId+'-prove'));assert.equal(s.arcane.a.spells[original.spellId].proven,true);assert.equal(s.arcane.a.circle,rank);s=fill(s);
 s.actors.a.combatCoordinates={location:'yard',x:0,y:0};
 s.actors.b={...structuredClone(s.actors.a),controller:'world',attribute:50,proficiency:60,combatCoordinates:{location:'yard',x:2,y:0},agency:{personality:{ambition:90,diligence:60,caution:10,compassion:20,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted',routine:{interval:1,nextAt:0},combatTactics:true}};
 s.actors.b.living.name='Rival';s.arcane.b=structuredClone(s.arcane.a);
 s.targets.probe={location:'yard',progress:0,context:{actorId:'a',description:'Close probe',dc:1,cost:1,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'b',damage:1,damageKind:'kinetic',repeatable:true,reach:2}};
 s.targets.lance={location:'yard',progress:0,context:{actorId:'a',description:'Flame lance',dc:1,cost:0,seconds:12,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'b',damage:3,damageKind:'magical',scaling:'native',repeatable:true,reach:30,requires:['focus']},arcaneUse:{spell:'spell-1',application:'heat'}};
 s.targets.response={location:'yard',progress:0,context:{actorId:'b',description:'Disrupting native impact',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:10,damageKind:'magical',scaling:'native',repeatable:true,reach:2,injury:{site:'head',description:'Disorienting blow',blocks:['focus']}},arcaneUse:{spell:'spell-5',application:'heat'}};
 s.actors.b.agency.goals=[{id:'interrupt',targetId:'response',intent:'attempt',motive:'survival',priority:100,repeat:true,done:false}];
 const probe=act(s,'probe','attempt');assert.equal(probe.result.status,'committed',JSON.stringify(probe.result));s=fill(probe.state);
 const composition=inspectComposition({text:JSON.stringify(s)},s.campaignId,'player','a',{template:'lance',opponent:'b',tempo:'heavy',investment:1,spell:original.spellId});
 assert.ok(composition.ready);
 const req={...q(s,composition.targetId,composition.intent),inputs:composition.inputs},before=JSON.stringify(s),cost=composition.expenditure.find(x=>x.resource==='mana').amount;
 const write=prepareGameplay({revision:'one',text:before},req,'player',{worldTurns:1});assert.equal(write.kind,'write');
 assert.equal(JSON.stringify(s),before);const n=decode(write.after,s.campaignId),receipt=n.history[req.requestId].result;
 assert.equal(receipt.success,false);assert.equal(receipt.roll,null);assert.equal(receipt.combat.interrupted,'combat-capability');
 assert.equal(receipt.combat.exchange.reaction.kind,'strike');assert.equal(receipt.combat.exchange.reaction.hit,true);assert.equal(receipt.combat.exchange.reaction.at,s.time+2);
 assert.equal(n.time,s.time+2);assert.equal(n.actors.b.living.health.hp,s.actors.b.living.health.hp);
 assert.equal(receipt.manaDelta,-cost);assert.equal(receipt.spellUse.manaDelta,-cost);assert.equal(n.arcane.a.stability,s.arcane.a.stability-1);
 assert.equal(n.actors.a.living.health.injuries.at(-1).blocks[0],'focus');assert.equal(n.targets[composition.targetId].progress,0);
 assert.equal(reconcileGameplay({revision:'two',text:write.after},req,'player').status,'committed');
 assert.deepEqual(prepareGameplay({revision:'two',text:write.after},req,'player',{worldTurns:1}).result,receipt);
 const battle=batchFor(s,req,1);battle.steps.push({principal:'player',action:{...q(s,'wait-60','wait'),requestId:'after-original-cast'},options:{worldTurns:0}});
 const hosted=runGmBatch(s,battle);assert.equal(hosted.result.stop,'interruption');assert.equal(hosted.result.steps.length,1);assert.deepEqual(hosted.state,n);
 assert.deepEqual(reconcileGmBatch(hosted.state,battle,'gm').steps,hosted.result.steps);assert.equal(runGmBatch(hosted.state,battle).state,hosted.state);
 const wrong={...battle,expectedRevision:s.revision+1};assert.throws(()=>reconcileGmBatch(hosted.state,wrong,'gm'),/unconfirmed/);
});

test('an independently prepared native Arcane counter completes before a longer cast and absorbs its matching impact',async()=>{
 const {prepareGameplay,reconcileGameplay}=await import('./gameplay.mjs');
 let s=fill(ready(currentArcaneSetup('F')));s.actors.a.attribute=80;
 s.actors.a.combatCoordinates={location:'yard',x:0,y:0};
 // Both disposable participants have the actual earned Circle 0 and proven
 // spell from the trajectory; the rival independently controls its use.
 s.actors.b={...structuredClone(s.actors.a),controller:'world',attribute:10,combatCoordinates:{location:'yard',x:5,y:0},agency:{personality:{ambition:20,diligence:60,caution:90,compassion:20,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted',routine:{interval:1,nextAt:0},combatTactics:true}};
 s.actors.b.living.name='Counter practitioner';s.arcane.b=structuredClone(s.arcane.a);
 const target=(actorId,combat,seconds,cost)=>({location:'yard',progress:0,context:{actorId,description:'Local spell exchange',dc:1,cost,seconds,uses:1,requiresKnowledge:[],successFacts:[]},combat:{...combat,repeatable:true}});
 s.targets.probe=target('a',{kind:'strike',opponent:'b',damage:1,damageKind:'magical',reach:30},1,1);
 s.targets.lance={...target('a',{kind:'strike',opponent:'b',damage:10,damageKind:'magical',scaling:'native',reach:30,tempo:'heavy'},8,0),arcaneUse:{spell:'spell-1',application:'heat'}};
 s.targets.response={...target('b',{kind:'guard',mode:'counter',against:'magical',scaling:'native'},2,0),arcaneUse:{spell:'spell-1',application:'heat'}};
 validate(s);s=step(s,'probe','attempt');
 const req=q(s,'lance','attempt'),before=JSON.stringify(s),direct=resolve(s,req,'player');
 assert.equal(direct.result.status,'committed');assert.ok(direct.result.combat.damage>0);
 const write=prepareGameplay({revision:'one',text:before},req,'player',{worldTurns:1});assert.equal(write.kind,'write');
 const n=decode(write.after,s.campaignId),receipt=n.history[req.requestId].result,exchange=receipt.combat.exchange;
 assert.equal(exchange.reaction.kind,'guard');assert.equal(exchange.reaction.mode,'counter');assert.equal(exchange.reaction.established,true);
 assert.equal(exchange.reaction.at,s.time+2);assert.equal(receipt.combat.contact.at,s.time+8);assert.equal(n.time,s.time+8);
 assert.equal(receipt.elapsed,6);assert.equal(n.revision,s.revision+2);
 assert.ok(receipt.combat.counter.absorbed>0);assert.ok(receipt.combat.damage<direct.result.combat.damage);assert.equal(receipt.combat.counter.system,'arcane');
 assert.equal(n.actors.b.mana,s.actors.b.mana-6);assert.equal(n.actors.a.mana,s.actors.a.mana-6);assert.ok(!n.actors.b.combatGuard);
 const confirmed=reconcileGameplay({revision:'two',text:write.after},req,'player');assert.equal(confirmed.status,'committed');assert.equal(confirmed.action.elapsed,8);
 assert.deepEqual(prepareGameplay({revision:'two',text:write.after},req,'player',{worldTurns:1}).result,receipt);
});

test('newly earned embodied Circle V capacity supports sustained matched physical exchanges while reserves are empty',ctx=>{
 let initial=middleSetup();Object.assign(initial.actors.a.living.health,{stamina:100,maxStamina:100});
 let s=firstFive(initial);assert.equal(s.actors.a.living.health.maxHp,175);assert.equal(s.actors.a.living.health.hp,175);
 assert.equal(s.actors.a.living.health.maxStamina,130);
 // Two equally developed disposable participants, using the same actually
 // earned native structures as the trajectory above. No fabricated ranks.
 s.actors.a.attribute=80;s.actors.a.mana=0;
 s.actors.b={...structuredClone(s.actors.a),controller:'defender'};s.actors.b.living.name='Peer';s.arcane.b=structuredClone(s.arcane.a);
 const target=(actorId,opponent)=>({location:'yard',progress:0,context:{actorId,description:'Matched unarmed exchange',cost:3,seconds:5,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent,damage:10,damageKind:'kinetic',repeatable:true}});
 s.targets.strikeA=target('a','b');s.targets.strikeB=target('b','a');validate(s);
 const hits={a:0,b:0},start=s.time;
 for(let i=0;i<12;i++){
  const actorId=i%2?'b':'a',opponent=actorId==='a'?'b':'a',targetId=actorId==='a'?'strikeA':'strikeB';
  const req={...q(s,targetId,'attempt'),actorId},out=resolve(s,req,actorId==='a'?'player':'defender');
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.staminaDelta,-7);assert.equal(out.result.manaDelta,0);
  if(out.result.combat.hit){assert.equal(out.result.combat.damage,16);hits[actorId]++;}
  assert.equal(out.state.actors[opponent].living.health.hp,s.actors[opponent].living.health.hp-out.result.combat.damage);
  s=out.state;validate(s);
 }
 assert.ok(hits.a+hits.b>0);assert.equal(s.time,start+60);
 for(const [id,opponent] of [['a','b'],['b','a']]){assert.equal(s.actors[id].living.health.hp,175-16*hits[opponent]);assert.ok(s.actors[id].living.health.hp>0);assert.equal(s.actors[id].living.health.stamina,58);assert.equal(s.actors[id].mana,0);}
 ctx.diagnostic('Circle V matched bodily combat '+JSON.stringify({hits,elapsed:s.time-start,hp:{a:s.actors.a.living.health.hp,b:s.actors.b.living.health.hp},stamina:{a:s.actors.a.living.health.stamina,b:s.actors.b.living.health.stamina},mana:0}));
});

test('two independent direct foundational Arcane casts contact simultaneously, each spending mana once',async()=>{
 const {prepareGameplay,reconcileGameplay}=await import('./gameplay.mjs');
 let s=fill(ready(currentArcaneSetup('F')));s.actors.a.attribute=60;s.actors.a.combatCoordinates={location:'yard',x:0,y:0};
 s.actors.b={...structuredClone(s.actors.a),controller:'world',combatCoordinates:{location:'yard',x:5,y:0},agency:{personality:{ambition:90,diligence:60,caution:10,compassion:20,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},combatTactics:true}};
 s.actors.b.living.name='Arcane rival';s.arcane.b=structuredClone(s.arcane.a);
 const target=(actorId,opponent)=>({location:'yard',progress:0,context:{actorId,description:'Reciprocal flame cast',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent,damage:10,damageKind:'magical',scaling:'native',repeatable:true,reach:30},arcaneUse:{spell:'spell-1',application:'heat'}});
 s.targets.probe={location:'yard',progress:0,context:{actorId:'a',description:'Ranging application',dc:1,cost:1,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'b',damage:1,damageKind:'magical',repeatable:true,reach:30}};
 s.targets.clash=target('a','b');s.targets.response=target('b','a');
 // This fixture isolates a reciprocal prepared contact, not a preference
 // contest between its earlier newly available native interceptions.
 s.actors.b.agency.goals=[{id:'reply',targetId:'response',intent:'attempt',motive:'survival',priority:100,repeat:true,done:false}];
 const probe=act(s,'probe','attempt');assert.equal(probe.result.status,'committed');s=probe.state;validate(s);
 const req=q(s,'clash','attempt'),write=prepareGameplay({revision:'one',text:JSON.stringify(s)},req,'player',{worldTurns:1});assert.equal(write.kind,'write');
 const n=JSON.parse(write.after);validate(n);const receipt=n.history[req.requestId].result;
 assert.equal(receipt.combat.exchange.simultaneous,true);assert.equal(receipt.combat.exchange.reaction.at,s.time+5);assert.equal(receipt.combat.contact.at,s.time+5);assert.equal(n.time,s.time+5);
 assert.equal(n.revision,s.revision+2);assert.equal(receipt.manaDelta,-6);assert.equal(n.actors.a.mana,s.actors.a.mana-6);assert.equal(n.actors.b.mana,s.actors.b.mana-6);
 assert.equal(n.actors.a.living.health.hp,s.actors.a.living.health.hp-receipt.combat.exchange.reaction.damage);assert.equal(n.actors.b.living.health.hp,s.actors.b.living.health.hp-receipt.combat.damage);
 assert.equal(reconcileGameplay({revision:'two',text:write.after},req,'player').action.elapsed,5);
});

test('earned Absolute Magi can exchange real native impacts while an ordinary opponent is decisively outmatched',async ctx=>{
 const initial=currentApexSetup();
 let s=renewWorld(apexReady(20,initial));s=step(s,'unity');s=step(s,'circle-20');s=fill(s);
 assert.equal(s.actors.a.living.health.maxHp,336075);assert.equal(s.actors.a.living.health.maxStamina,1209610);
 const h=s.actors.a.living.health;
 assert.equal(s.arcane.a.circle,20);assert.ok(h.maxHp>1000);assert.ok(h.maxStamina>1000);
 s.actors.b={...structuredClone(s.actors.a),controller:'defender'};s.actors.b.living.name='Peer Absolute Magus';s.arcane.b=structuredClone(s.arcane.a);
 s.actors.c={controller:'mortal',location:'yard',attribute:10,proficiency:0,mana:100,knowledge:[],living:ordinaryHuman('Mortal opponent')};
 const strike=(actorId,opponent)=>({location:'yard',progress:0,context:{actorId,description:'Proven direct apex formula',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent,damage:10,damageKind:'magical',scaling:'native',repeatable:true},arcaneUse:{spell:'spell-20',application:'heat'}});
 s.targets.apexA=strike('a','b');s.targets.apexB=strike('b','a');s.targets.apexMortal=strike('a','c');
 validate(s);const before=JSON.stringify(s),start=s.time,initialHp=h.hp,initialMana=s.actors.a.mana;
 const modern=structuredClone(s),resistance=view(s,'a','player').intrinsicDurability.magical;
 assert.equal(resistance,89760);
 modern.actors.a.mana=0;modern.actors.b.mana=0;
 assert.equal(view(modern,'a','player').intrinsicDurability.magical,resistance);
 const weak={location:'yard',progress:0,context:{actorId:'c',description:'Ordinary hostile magical impact',dc:1,cost:1,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:Math.max(1,Math.floor(resistance/2)),damageKind:'magical'}};
 modern.actors.c.attribute=1000;modern.targets.weak=weak;
 const hit=resolve(modern,{...q(modern,'weak','attempt'),actorId:'c'},'mortal');
 assert.equal(hit.result.status,'committed',JSON.stringify(hit.result));assert.equal(hit.result.success,true);
 assert.equal(hit.result.combat.damage,0);assert.equal(hit.result.combat.intrinsicProtection.absorbed,weak.combat.damage);
 assert.equal(hit.state.actors.a.mana,0);assert.equal(hit.state.actors.a.living.health.hp,modern.actors.a.living.health.hp);validate(hit.state);
 const disparity=act(s,'apexMortal','attempt');assert.equal(disparity.result.status,'committed',JSON.stringify(disparity.result));assert.equal(disparity.result.success,true);assert.equal(disparity.state.actors.c.living.health.hp,0);assert.equal(JSON.stringify(s),before);
 let damage=0;
 for(let i=0;i<4;i++){
  const actorId=i%2?'b':'a',opponent=actorId==='a'?'b':'a',targetId=actorId==='a'?'apexA':'apexB',out=resolve(s,{...q(s,targetId,'attempt'),actorId},actorId==='a'?'player':'defender');
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.ok(out.result.manaDelta<0);
  if(out.result.combat.hit){const impact=out.result.combat.impact;assert.ok(impact.output>0);assert.equal(impact.output,impact.guardAndCover+impact.nativeAbsorbed+impact.delivered);damage+=out.result.combat.damage;}
  assert.equal(out.state.actors[opponent].living.health.hp,s.actors[opponent].living.health.hp-out.result.combat.damage);
  assert.ok(out.state.actors.a.living.health.hp>0&&out.state.actors.b.living.health.hp>0);
  s=out.state;validate(s);
 }
 assert.ok(damage>0);assert.equal(s.time,start+20);assert.ok(s.actors.a.mana<initialMana&&s.actors.b.mana<initialMana);
 assert.equal(s.actors.a.living.health.hp+s.actors.b.living.health.hp,2*initialHp-damage);
 ctx.diagnostic('Absolute Magi native exchanges '+JSON.stringify({exchanges:4,elapsed:s.time-start,initialHp,damage,remainingHp:{a:s.actors.a.living.health.hp,b:s.actors.b.living.health.hp},manaSpent:{a:initialMana-s.actors.a.mana,b:initialMana-s.actors.b.mana},mortalDamage:disparity.result.combat.damage}));
 // A branch of the same genuinely earned opening isolates embodied effort
 // from mana delivery. Recovery is executed, not a seeded stamina refill.
 let body=JSON.parse(before);body.actors.a.mana=body.actors.b.mana=0;
 const physical=(actorId,opponent)=>({location:'yard',progress:0,context:{actorId,description:'Full bodily strike',dc:1,cost:3,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent,damage:10,damageKind:'kinetic',repeatable:true}});
 const breath=actorId=>({location:'yard',progress:0,context:{actorId,description:'Catch breath',dc:1,cost:0,seconds:10,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'recover',repeatable:true}});
 body.targets.bodyA=physical('a','b');body.targets.bodyB=physical('b','a');body.targets.bodyMortal=physical('a','c');
 body.targets.breathA=breath('a');body.targets.breathB=breath('b');
 const doBody=(id,k,state=body)=>resolve(state,{...q(state,k,'attempt'),actorId:id},id==='a'?'player':'defender');
 const initialStamina=body.actors.a.living.health.stamina,capacity=body.actors.a.living.health.maxStamina;
 const bodyStart=body.time;
 assert.equal(doBody('a','bodyA').result.reason,'stamina');
 let gained=0;
 for(let i=0;i<4;i++)for(const [id,k] of [['a','breathA'],['b','breathB']]){
  const out=doBody(id,k);assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.ok(out.result.staminaDelta>0);assert.equal(out.result.manaDelta,0);
  assert.equal(out.state.actors[id].living.health.hp,body.actors[id].living.health.hp);gained+=out.result.staminaDelta;body=out.state;validate(body);
 }
 const option=view(body,'a','player').combatOptions.find(x=>x.targetId==='bodyA'),cost=option.expenditure.find(e=>e.resource==='stamina').amount;
 assert.ok(option.ready);assert.ok(option.delivery.amount>10000);assert.ok(cost>100);assert.equal(option.funding.uses,Math.floor(body.actors.a.living.health.stamina/cost));
 const mortal=doBody('a','bodyMortal');assert.equal(mortal.result.success,true);assert.equal(mortal.state.actors.c.living.health.hp,0);assert.equal(mortal.result.staminaDelta,-cost);
 let bodilyDamage=0,hits=0;
 for(let i=0;i<6;i++){
  const id=i%2?'b':'a',other=id==='a'?'b':'a',k=id==='a'?'bodyA':'bodyB',out=doBody(id,k);
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.staminaDelta,-cost);assert.equal(out.result.manaDelta,0);
  if(out.result.combat.hit){hits++;assert.equal(out.result.combat.impact.output,option.delivery.amount);assert.ok(out.result.combat.impact.nativeAbsorbed>0);bodilyDamage+=out.result.combat.damage;}
  assert.equal(out.state.actors[other].living.health.hp,body.actors[other].living.health.hp-out.result.combat.damage);body=out.state;validate(body);
 }
 assert.ok(hits>0&&bodilyDamage>0);assert.ok(body.actors.a.living.health.hp>0&&body.actors.b.living.health.hp>0);
 assert.equal(body.actors.a.living.health.hp+body.actors.b.living.health.hp,2*initialHp-bodilyDamage);
 assert.equal(body.actors.a.living.health.stamina+body.actors.b.living.health.stamina,2*initialStamina+gained-6*cost);
 assert.equal(body.time-bodyStart,110);
 ctx.diagnostic('Absolute Magi depleted bodily exchanges '+JSON.stringify({capacity,initialStamina,gained,cost,output:option.delivery.amount,hits,bodilyDamage,elapsed:body.time-bodyStart,remainingHp:{a:body.actors.a.living.health.hp,b:body.actors.b.living.health.hp},remainingStamina:{a:body.actors.a.living.health.stamina,b:body.actors.b.living.health.stamina},mana:0,mortalDamage:mortal.result.combat.damage}));
});


test('default embodied rule grants real permanent capacity at earned Circle milestones without optional mortal stamina',async()=>{
 const {embodiedCapability}=await import('./native-durability.mjs');
 const initial=middleSetup();initial.embodiedAscension=true;assert.equal(initial.actors.a.living.health.stamina,undefined);
 let s=firstFive(initial);assert.equal(s.arcane.a.circle,5);
 const h=s.actors.a.living.health;assert.equal(h.maxHp,175);assert.equal(h.hp,175);assert.equal(h.maxStamina,130);assert.equal(h.stamina,100);
 const before=embodiedCapability(s,'a');assert.equal(before.force,4);assert.equal(before.speed,5);assert.equal(before.acceleration,3);assert.equal(before.reflexes,4);assert.equal(before.perception,4);
 s.actors.a.mana=0;assert.deepEqual(embodiedCapability(s,'a'),before);
 const legacy=structuredClone(s);delete legacy.embodiedAscension;delete legacy.actors.a.living.health.stamina;delete legacy.actors.a.living.health.maxStamina;
 assert.equal(embodiedCapability(legacy,'a').force,1);
 const staminaFree=structuredClone(s);delete staminaFree.actors.a.living.health.stamina;delete staminaFree.actors.a.living.health.maxStamina;
 assert.equal(embodiedCapability(staminaFree,'a').force,4);
 s.actors.a.combatCoordinates={location:'yard',x:0,y:0};
 s.targets.run={location:'yard',progress:0,context:{actorId:'a',description:'Known unobstructed route',dc:1,cost:1,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'reposition',from:{x:0,y:0},to:{x:20,y:0},repeatable:true}};
 const q1=q(s,'run','attempt'),out=resolve(s,q1,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.elapsed,6);assert.equal(out.result.staminaDelta,-5);assert.equal(out.result.manaDelta,0);
 assert.equal(out.state.actors.a.combatCoordinates.x,20);assert.deepEqual(resolve(out.state,q1,'player'),out);assert.deepEqual(decode(JSON.stringify(out.state),s.campaignId),out.state);
});


test('earned Circle V resting physiology restores real HP with full mana and stamina, never repairs wounds or changes age chronology',async()=>{
 const initial=middleSetup();initial.embodiedAscension=true;let s=firstFive(initial);
 s.lifecycles={a:{ageSeconds:18*31536000,registeredAt:0}};
 const h=s.actors.a.living.health;h.hp-=20;h.stamina=h.maxStamina;s.actors.a.mana=av(s).capacity;
 h.injuries.push({id:'arm-wound',site:'arm',description:'Fracture',blocks:['grip']});
 s.targets.repose={location:'yard',progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}};
 const v=view(s,'a','player'),option=v.combatRecoveryOptions.find(x=>x.targetId==='repose');
 assert.equal(v.lifecycle.longevity.typicalLifespanYears,320);assert.equal(v.lifecycle.restRecoveryPerHour,4);
 assert.ok(option.ready);assert.equal(option.hpGain,3);assert.equal(option.gain,0);assert.equal(option.staminaGain,undefined);
 const q1=q(s,'repose','rest'),out=resolve(s,q1,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.health.hpDelta,3);
 assert.equal(out.result.manaDelta,0);assert.equal(out.state.actors.a.living.health.hp,h.hp+3);assert.deepEqual(out.state.actors.a.living.health.injuries,h.injuries);
 assert.equal(out.state.targets.repose.healthCare.uses,1);assert.equal(out.state.time-s.time,1800);assert.equal(view(out.state,'a','player').lifecycle.ageSeconds-v.lifecycle.ageSeconds,1800);
 assert.deepEqual(out.state.arcane.a,s.arcane.a);validate(out.state);assert.deepEqual(resolve(out.state,q1,'player'),out);
 const blocked=structuredClone(s);blocked.actors.a.living.health.injuries[0].blocks=['recovery'];assert.equal(act(blocked,'repose','rest').result.reason,'no-recovery-needed');
 const legacy=structuredClone(s);delete legacy.embodiedAscension;assert.equal(act(legacy,'repose','rest').result.reason,'no-recovery-needed');
});


test('earned depleted mage performs actual load and sensory feats through existing local actions',()=>{
 const initial=middleSetup();initial.embodiedAscension=true;let s=firstFive(initial);
 s.actors.a.mana=0;
 const target=(description,feat)=>({location:'yard',progress:0,context:{actorId:'a',description,dc:1,cost:1,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},physical:{feat}});
 s.targets.lift=target('Lift a 180 kg obstruction',{loadKg:180,stamina:5});
 s.targets.heavy=target('Lift a 201 kg obstruction',{loadKg:201,stamina:5});
 s.targets.observe=target('Discern a distant visible mark',{perception:4,stamina:1});
 s.targets.hidden=target('Unresolved distant mark',{perception:5,stamina:1});
 validate(s);
 for(const k of ['heavy','hidden']){const out=act(s,k,'attempt');assert.equal(out.result.reason,'embodied-capability');assert.equal(out.state,s);}
 const blinded=structuredClone(s);blinded.actors.a.living.health.injuries.push({id:'vision',site:'eye',description:'Impaired sight',blocks:['sight']});assert.equal(act(blinded,'observe','attempt').result.reason,'physical-capability');
 const q1=q(s,'lift','attempt'),out=resolve(s,q1,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(out.result.staminaDelta,-5);assert.equal(out.result.manaDelta,0);assert.equal(out.result.embodiedFeat.requirements.loadKg,180);assert.equal(out.state.targets.lift.progress,1);assert.equal(out.state.time-s.time,5);assert.deepEqual(resolve(out.state,q1,'player'),out);
 s=out.state;const observed=act(s,'observe','attempt');assert.equal(observed.result.success,true);assert.equal(observed.result.staminaDelta,-1);assert.equal(observed.state.targets.observe.progress,1);assert.equal(observed.state.actors.a.mana,0);validate(observed.state);
 const tired=structuredClone(s);tired.actors.a.living.health.stamina=0;assert.equal(act(tired,'observe','attempt').result.reason,'stamina');
});


test('earned Circle VII mage sustains a proven bodily enchantment, pays for each accelerated route and retains depleted innate strength',async()=>{
 const {embodiedCapability}=await import('./native-durability.mjs');
 const initial=middleSetup();initial.embodiedAscension=true;let s=midReady(8,initial);
 const spell={law:'ac',name:'Vigor weave',components:['vigor','lance','focus','persist'],seconds:2,sustained:true,manual:'fact-manual'};
 const targets={weaveVigor:t('weave-spell',{subject:'vigor-weave'}),practiceVigor:t('practice-spell',{subject:'vigor-weave',effort:6}),proveVigor:t('prove-spell',{subject:'vigor-weave'}),sustainVigor:t('sustain-spell',{subject:'vigor-weave'})};
 let defined=gm(s,{arcaneSpells:{'vigor-weave':spell},targets});assert.equal(defined.result.status,'committed',JSON.stringify(defined.result));s=defined.state;
 for(const k of ['study-vigor','weaveVigor','practiceVigor','proveVigor'])s=step(fill(s),k);
 s=fill(s);s.actors.a.combatCoordinates={location:'yard',x:0,y:0};
 const context={actorId:'a',description:'Known corridor',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat={kind:'reposition',from:{x:0,y:0},to:{x:60,y:0},requires:['movement'],repeatable:true};
 s.targets.walkVigor={location:'yard',progress:0,context,combat};
 s.targets.dashVigor={location:'yard',progress:0,context:{...context,cost:0},combat:{...combat,reinforcement:true},arcaneUse:{spell:'vigor-weave',application:'bodily-enchantment'}};
 validate(s);reject(s,'dashVigor','arcane-capability','attempt');
 const {inspectCombatComposition}=await import('./engine.mjs');
 const partial={movement:{template:'dashVigor',to:{x:30,y:0}}};
 const ordinary={movement:{template:'walkVigor',to:{x:30,y:0},spell:'vigor-weave'}};
 const inspect=(state,composition=partial)=>inspectCombatComposition(state,'a','player',composition);
 assert.equal(inspect(s).ready,false);assert.equal(inspect(s,ordinary).ready,false);
 s=step(s,'sustainVigor');const body=embodiedCapability(s,'a'),mana=s.actors.a.mana,walk=act(s,'walkVigor','attempt');
 const before=JSON.stringify(s),preview=inspect(s);
 assert.equal(preview.ready,true,JSON.stringify(preview));assert.equal(JSON.stringify(s),before);
 assert.equal(inspect(s,{movement:{...partial.movement,to:{x:30,y:1}}}).ready,false);
 const drainedPartial=structuredClone(s);drainedPartial.actors.a.mana=0;assert.equal(inspect(drainedPartial).ready,false);
 const partialRequest={...q(s,preview.targetId,'attempt'),inputs:preview.inputs},part=resolve(s,partialRequest,'player');
 assert.equal(part.result.status,'committed',JSON.stringify(part.result));assert.equal(part.result.success,true);
 assert.equal(part.result.combat.reinforcement.system,'arcane');assert.ok(part.result.manaDelta<0);
 assert.equal(part.state.actors.a.combatCoordinates.x,30);assert.equal(part.state.actors.a.mana,mana+part.result.manaDelta);
 assert.deepEqual(part.state.targets.dashVigor,s.targets.dashVigor);validate(part.state);
 assert.deepEqual(resolve(part.state,partialRequest,'player'),part);
 const freeform=inspect(s,ordinary);assert.equal(freeform.ready,true,JSON.stringify(freeform));
 assert.equal(inspect(s,{movement:{...ordinary.movement,spell:'spell-1'}}).ready,false);
 assert.equal(inspect(s,{movement:{...partial.movement,spell:'vigor-weave'}}).ready,false);
 assert.equal(inspect(drainedPartial,ordinary).ready,false);
 const newRequest={...q(s,freeform.targetId,'attempt'),inputs:freeform.inputs},newMove=resolve(s,newRequest,'player');
 assert.equal(newMove.result.status,'committed',JSON.stringify(newMove.result));assert.equal(newMove.result.success,true);
 assert.equal(newMove.result.combat.reinforcement.system,'arcane');assert.equal(newMove.result.manaDelta,part.result.manaDelta);
 assert.deepEqual(newMove.state.actors.a.combatCoordinates,part.state.actors.a.combatCoordinates);
 assert.deepEqual(newMove.state.targets.walkVigor,s.targets.walkVigor);
 validate(newMove.state);assert.deepEqual(resolve(newMove.state,newRequest,'player'),newMove);
 const req=q(s,'dashVigor','attempt'),dash=resolve(s,req,'player');assert.equal(dash.result.status,'committed',JSON.stringify(dash.result));assert.equal(dash.result.success,true);assert.ok(dash.result.elapsed<walk.result.elapsed);
 assert.equal(dash.result.combat.reinforcement.system,'arcane');assert.ok(dash.result.manaDelta<0);assert.equal(dash.state.actors.a.mana,mana+dash.result.manaDelta);assert.equal(dash.state.actors.a.combatCoordinates.x,60);assert.deepEqual(embodiedCapability(dash.state,'a'),body);assert.deepEqual(resolve(dash.state,req,'player'),dash);validate(dash.state);
 const expired=structuredClone(s);expired.time=expired.arcane.a.middle.sustained.until-2;reject(expired,'dashVigor','combat-reinforcement-expiring','attempt');
 const drained=structuredClone(s);drained.actors.a.mana=0;reject(drained,'dashVigor','resource','attempt');assert.deepEqual(embodiedCapability(drained,'a'),body);
});

// High-stage direct applications use the same common-contact transaction.
test('earned apex Arcane heart supports reciprocal independently chosen casts and funded barriers at a single contact instant',ctx=>{
 const trait='infinite-astral-mana-heart';
 const initial=currentApexSetup(evolutionSetup(trait));
 const mortalHp=initial.actors.a.living.health.maxHp;
 let s=renewWorld(apexReady(20,initial));s=step(s,'unity');s=step(s,'circle-20');s=evolveBoth(evolutionTargets(s,trait));s=fill(s);
 assert.equal(s.actors.a.living.health.maxHp,mortalHp+25*(13440-1),'earned Circle XX embodied health');
 assert.equal(s.actors.a.living.health.maxStamina,100+10*(13440-1)*Math.floor(Math.sqrt(96)),'earned Circle XX endurance');
 assert.equal(s.actors.a.living.health.hp,s.actors.a.living.health.maxHp);
 const reg=gm(s,{targets:{barrier:t('form-mana-barrier')}});assert.equal(reg.result.status,'committed',reg.result.detail);s=fill(step(reg.state,'barrier'));
 assert.equal(s.arcane.a.architecture[trait],2);assert.equal(s.arcane.a.circle,20);
 s.actors.a.attribute=100;s.actors.a.combatCoordinates={location:'yard',x:0,y:0};
 s.actors.b={...structuredClone(s.actors.a),controller:'world',combatCoordinates:{location:'yard',x:5,y:0},agency:{personality:{ambition:90,diligence:60,caution:10,compassion:20,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},combatTactics:true}};
 s.actors.b.living.name='Peer with inherited mana heart';s.arcane.b=structuredClone(s.arcane.a);
 s.actors.c={controller:'mortal',location:'yard',combatCoordinates:{location:'yard',x:1,y:0},attribute:10,proficiency:0,mana:100,knowledge:[],living:ordinaryHuman('Ordinary adversary')};
 const strike=(actorId,opponent)=>({location:'yard',progress:0,context:{actorId,description:'Direct proven apex cast',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent,damage:10,damageKind:'magical',scaling:'native',repeatable:true,reach:30},arcaneUse:{spell:'spell-20',application:'heat'}});
 s.targets.clash=strike('a','b');s.targets.response=strike('b','a');s.targets.mortal=strike('a','c');
 s.targets.probe={location:'yard',progress:0,context:{actorId:'a',description:'Ranging impact',dc:1,cost:1,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'b',damage:1,damageKind:'magical',repeatable:true,reach:30}};
 const probe=act(s,'probe','attempt');assert.equal(probe.result.status,'committed',JSON.stringify(probe.result));s=probe.state;validate(s);
 // An observed miss establishes awareness as well as a hit. Give the
 // independent peer an explicit intention to contest the next cast.
 s.actors.b.agency.goals.push({id:'apex-reply',intent:'attempt',targetId:'response',motive:'survival',priority:100,repeat:true,done:false});
 const cost=view(s,'a','player').combatOptions.find(x=>x.targetId==='clash').expenditure.find(x=>x.resource==='mana').amount;
 // A scarce but fully committed cast cannot be starved by its own barrier.
 const scarce=structuredClone(s);for(const id of ['a','b'])scarce.actors[id].mana=cost+20;
 const req=q(scarce,'clash','attempt'),out=resolveEncounter(scarce,req,'player');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));const n=out.state,ex=out.result.combat.exchange;
 assert.equal(ex?.simultaneous,true,JSON.stringify(out.result));assert.equal(ex.reaction.at,scarce.time+5);assert.equal(out.result.combat.contact.at,scarce.time+5);assert.equal(n.time,scarce.time+5);
 assert.equal(n.revision,scarce.revision+2);assert.equal(out.result.manaDelta,-cost);
 for(const id of ['a','b']){
  assert.ok(n.actors[id].mana>=0&&n.actors[id].mana<=20);assert.equal(n.arcane[id].architecture[trait],2);assert.equal(n.arcane[id].circle,20);assert.ok(n.actors[id].living.health.hp>0);
  const absorbed=scarce.arcane[id].barrier.remaining-n.arcane[id].barrier.remaining;assert.equal(cost+20-n.actors[id].mana,cost+2*absorbed);assert.ok(absorbed<=10);
 }
 assert.equal(n.actors.a.living.health.hp,scarce.actors.a.living.health.hp-ex.reaction.damage);
 assert.equal(n.actors.b.living.health.hp,scarce.actors.b.living.health.hp-out.result.combat.damage);
 assert.deepEqual(resolveEncounter(n,req,'player'),{state:n,result:out.result});validate(n);
 const disparity=act(s,'mortal','attempt');assert.equal(disparity.result.status,'committed',JSON.stringify(disparity.result));assert.equal(disparity.state.actors.c.living.health.hp,0);
 // Multiple full-reserve exchanges must each be decided independently.
 // A real one-second observation allows the NPC's routine to become due.
 for(let i=1;i<=11;i++)s.targets['pause-'+i]={location:'yard',progress:0,context:{actorId:'a',description:'Observe the opponent for a moment',dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]}};
 const initialHp=s.actors.a.living.health.hp,initialMana=s.actors.a.mana,start=s.time;
 let exchanges=0;const responses=[],contacts=[];
 const limit=64;let termination='trial-limit';
 for(let i=0;i<limit;i++){
  if(['a','b'].some(id=>!s.actors[id].living.health.hp)){termination='incapacitation';break;}
  if(s.actors.a.mana<cost){termination='cast-reserve';break;}
  if(!s.arcane.a.stability){termination='circuit-stability';break;}
  const request=q(s,'clash','attempt'),r=resolveEncounter(s,request,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));
  const exchange=r.result.combat.exchange,reaction=exchange?.reaction;
  const contact={at:r.state.time-start,a:{hit:r.result.combat.hit,damage:r.result.combat.damage,roll:r.result.roll,total:r.result.total,dc:r.result.dc},b:null};
  // The scarce-reserve case above requires simultaneous contact. This
  // sustained encounter must instead respect each independent tactical choice.
  const receipts=Object.entries(r.state.history).filter(([id])=>!Object.hasOwn(s.history,id)&&id!==request.requestId);
  assert.equal(receipts.length,reaction?1:0);assert.equal(r.state.revision,s.revision+1+receipts.length);
  if(reaction){
   const reply=receipts[0][1].result;assert.equal(reply.combat.kind,reaction.kind);assert.equal(reaction.actorId,'b');
   assert.equal(exchange.startedAt,s.time);assert.equal(exchange.scheduledAt,s.time+5);
   if(exchange.simultaneous){assert.equal(reaction.kind,'strike');assert.equal(reaction.at,s.time+5);}
   else assert.ok(reaction.at<s.time+5&&reaction.at>s.time);
   if(reaction.kind==='guard')assert.equal(reply.combat.mode,reaction.mode);
   contact.b={kind:reaction.kind,mode:reaction.mode,hit:reply.combat.hit,damage:reply.combat.damage??0,roll:reply.roll,total:reply.total,dc:reply.dc};
   responses.push({kind:reaction.kind,mode:reaction.mode,simultaneous:!!exchange.simultaneous});
   const spent=s.arcane.b.barrier.remaining-r.state.arcane.b.barrier.remaining;assert.ok(spent>=0);
   assert.equal(s.actors.b.mana-r.state.actors.b.mana,-reply.manaDelta+2*spent);
  }else{
   const spent=s.arcane.b.barrier.remaining-r.state.arcane.b.barrier.remaining;assert.ok(spent>=0);
   assert.equal(s.actors.b.mana-r.state.actors.b.mana,2*spent);
   responses.push({kind:'none'});
  }
  assert.ok(r.state.time>s.time&&r.state.time<=s.time+5);
  if(!exchange?.interrupted){assert.equal(r.state.time,s.time+5);assert.equal(r.result.manaDelta,-cost);}
  const spent=s.arcane.a.barrier.remaining-r.state.arcane.a.barrier.remaining;assert.ok(spent>=0);
  assert.equal(reaction?.ownManaDelta??0,-2*spent||0);
  assert.equal(s.actors.a.mana-r.state.actors.a.mana,-r.result.manaDelta+2*spent);
  for(const [id,attacker] of [['a','b'],['b','a']])assert.equal(s.actors[id].living.health.hp-r.state.actors[id].living.health.hp,contact[attacker]?.damage??0);
  contact.remaining={a:{hp:r.state.actors.a.living.health.hp,mana:r.state.actors.a.mana,barrier:r.state.arcane.a.barrier.remaining,stability:r.state.arcane.a.stability},b:{hp:r.state.actors.b.living.health.hp,mana:r.state.actors.b.mana,barrier:r.state.arcane.b.barrier.remaining,stability:r.state.arcane.b.stability}};
  contacts.push(contact);
  assert.deepEqual(resolveEncounter(r.state,request,'player'),{state:r.state,result:r.result});s=r.state;validate(s);exchanges++;
  // Preserve the original observation sequence, then continue the same
  // encounter without artificially waiting for the NPC's routine.
  if(i<11&&s.actors.a.living.health.hp&&s.actors.b.living.health.hp)s=step(s,'pause-'+(i+1),'attempt');
 }
 if(['a','b'].some(id=>!s.actors[id].living.health.hp))termination='incapacitation';
 else if(s.actors.a.mana<cost)termination='cast-reserve';
 else if(!s.arcane.a.stability)termination='circuit-stability';
 assert.ok(exchanges>=3);
 const counts={};for(const response of responses){const key=response.kind+(response.mode?':'+response.mode:'')+(response.simultaneous?':simultaneous':'');counts[key]=(counts[key]??0)+1;}
 const attacks=Object.fromEntries(['a','b'].map(id=>{const attempted=contacts.map(x=>x[id]).filter(x=>x&&typeof x.hit==='boolean');return [id,{attempts:attempted.length,hits:attempted.filter(x=>x.hit).length,damage:attempted.reduce((sum,x)=>sum+x.damage,0),dc:attempted.length?[Math.min(...attempted.map(x=>x.dc)),Math.max(...attempted.map(x=>x.dc))]:null}];}));
 ctx.diagnostic('Inherited apex common-contact '+JSON.stringify({circle:20,exchanges,termination,counts,attacks,initialHp,initialMana,castCost:cost,elapsed:s.time-start,hp:{a:s.actors.a.living.health.hp,b:s.actors.b.living.health.hp},mana:{a:s.actors.a.mana,b:s.actors.b.mana},scarce:{a:n.actors.a.mana,b:n.actors.b.mana},mortalDamage:disparity.result.combat.damage}));
 ctx.diagnostic('Apex encounter contacts '+JSON.stringify(contacts));
});

test('evolved Arcane inheritance exposes paid local personal abilities without GM-authored exercise targets',()=>{
 let s=evolveBoth(evolutionReady('infinite-astral-mana-heart',6));
 if(!av(s).intermediate.field.active)s=step(s,'attune');
 s.time+=10;const before=structuredClone(s),options=nativeProgressionOptions(s,'a','player');
 assert.deepEqual(s,before);const x=options.find(v=>v.kind==='renew-manifestation'&&v.subject==='field'&&v.source==='contextual');assert.ok(x);assert.equal(x.manaCost,8);
 const req=q(s,x.targetId,x.intent),r=resolve(s,req,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);assert.equal(r.state.actors.a.mana,s.actors.a.mana-8);assert.ok(r.state.arcane.a.middle.field.until>s.arcane.a.middle.field.until);assert.deepEqual(resolve(r.state,req,'player'),r);validate(r.state);
 const expired=structuredClone(s);expired.time=expired.arcane.a.middle.field.until;assert.ok(!nativeProgressionOptions(expired,'a','player').some(v=>v.kind==='renew-manifestation'&&v.subject==='field'));
 let peer=evolveBoth(evolutionReady('heavens-perfect-circuit',8));peer=step(peer,'refine-7');const y=nativeProgressionOptions(peer,'a','player').find(v=>v.kind==='transmit-circuit'&&v.subject==='spell-1'&&v.from==='spell-7');
 assert.ok(y);const outcome=resolve(peer,q(peer,y.targetId,y.intent),'player');assert.equal(outcome.result.status,'committed',JSON.stringify(outcome.result));assert.equal(outcome.result.success,true);assert.equal(outcome.state.actors.a.mana,peer.actors.a.mana-6);assert.ok(outcome.state.arcane.a.middle.refined.includes('spell-1'));assert.deepEqual(outcome.state.arcane.a.spells,peer.arcane.a.spells);validate(outcome.state);
});

test('innate First Arcana comprehension accelerates lawful formula study before expression without granting spell proof',()=>{for(const [id,expected] of [[undefined,1],['eyes-first-arcana',4]]){let s=setup('F',false,{trait:id,focus:'circulation'});s.embodiedAscension=true;s=step(s,'ignite');s.targets['study-lance'].arcane.effort=1;const before=av(s).mana;s=step(s,'study-lance');assert.equal(av(s).principles.lance,expected);assert.equal(av(s).mana,before-s.arcaneLaws.ac.studyCost);assert.equal(av(s).circle.number,0);assert.deepEqual(av(s).spells,{});assert.deepEqual(av(s).constitutions,[]);assert.equal(view(s,'a','player').inheritances,undefined);validate(s);}});

test('Astral Heart grants expanding actual mana architecture without free refill or premature Circle',()=>{let s=setup('F',true,{trait:'infinite-astral-mana-heart',focus:'circulation'});s.embodiedAscension=true;assert.equal(av(s).capacity,100);const mana=av(s).mana;s=step(s,'ignite');assert.equal(av(s).capacity,400);assert.equal(av(s).mana,mana);s=fill(s);assert.equal(av(s).mana,400);assert.equal(av(s).circle.number,0);reject(s,'express');s=readyHeart(s);assert.equal(av(s).capacity,480);const before=av(s).mana;s=step(s,'express');assert.equal(av(s).capacity,1600);assert.equal(av(s).mana,before-4);validate(s);});
function readyHeart(s){s=know(s);for(const k of ['flame','lance'])s=step(s,'study-'+k);for(const k of ['weave','practice','prove'])s=step(s,k+'-1');for(const g of ['channel','node','junction','affinity','formation'])s=step(s,g+'-1');return step(s,'circle-1');}
test('Perfect Circuit and Element Origin change actual possible spell architecture, not merely odds',()=>{for(const [trait,components,ordinary] of [['heavens-perfect-circuit',['flame','lance','focus'],false],['myriad-element-origin',['flame','light','lance'],false],[undefined,['flame','lance','focus'],true],[undefined,['flame','light','lance'],true]]){let s=setup('F',true,{trait,focus:'circulation'});s.embodiedAscension=true;s=know(step(s,'ignite'));const r=gm(s,{arcaneSpells:{complex:{law:'ac',name:'Composite experimental spell',components,seconds:2,manual:'fact-manual'}},targets:{weaveComplex:t('weave-spell',{subject:'complex'}),practiceComplex:t('practice-spell',{subject:'complex',effort:6}),proveComplex:t('prove-spell',{subject:'complex'}),castComplex:{...structuredClone(s.targets.cast),arcaneUse:{spell:'complex',application:'heat'}}}});assert.equal(r.result.status,'committed',r.result.detail);s=r.state;for(const k of components)s=step(s,'study-'+k);if(ordinary){reject(s,'weaveComplex');continue;}if(trait==='myriad-element-origin')assert.equal(av(s).circle.number,0);const circle=av(s).circle.number;s=step(s,'weaveComplex');reject(s,'castComplex','arcane-capability','attempt');s=step(s,'practiceComplex');s=step(s,'proveComplex');const before=av(s).mana,cast=act(s,'castComplex','attempt');assert.equal(cast.result.success,true);assert.equal(cast.result.manaDelta,trait==='heavens-perfect-circuit'?-4:-9);assert.equal(av(cast.state).mana,before+cast.result.manaDelta);assert.equal(av(cast.state).circle.number,circle);assert.deepEqual(av(cast.state).constitutions,[]);validate(cast.state);}});
test('World Devouring Mana Core can assimilate finite available mana before expression, with no free creation',()=>{let s=setup('F',true,{trait:'world-devouring-mana-core',focus:'circulation'});s.embodiedAscension=true;s=step(s,'ignite');s.actors.a.mana=0;const stock=s.targets.absorb.arcane.stock;s=step(s,'absorb');assert.equal(av(s).mana,60);assert.equal(s.targets.absorb.arcane.stock,stock-60);s=step(s,'absorb');assert.equal(av(s).mana,75);assert.equal(s.targets.absorb.arcane.stock,0);reject(s,'absorb');assert.equal(av(s).circle.number,0);assert.deepEqual(av(s).constitutions,[]);validate(s);});

test('First Arcana sees complete eligible formula relationships at ignition rather than learning each component separately',()=>{
 for(const trait of ['eyes-first-arcana',undefined]){
  let s=setup('F',true,{trait,focus:'circulation'});s.embodiedAscension=true;s=step(s,'ignite');
  const r=gm(s,{arcaneSpells:{formula:{law:'ac',name:'Flame focus',components:['flame','lance','focus'],seconds:2,manual:'fact-manual'}},targets:{readFormula:t('read-formula',{subject:'formula'}),weaveFormula:t('weave-spell',{subject:'formula'})}});
  assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;reject(s,'readFormula');s=know(s);reject(s,'weaveFormula');
  if(!trait){reject(s,'readFormula');continue;}
  const before=av(s).mana,known=[...s.actors.a.knowledge];s=step(s,'readFormula');assert.equal(av(s).mana,before-5);assert.equal(av(s).principles.lance,4);assert.equal(av(s).principles.focus,4);assert.equal(av(s).principles.flame,undefined);assert.equal(av(s).spells.formula,undefined);assert.deepEqual(s.actors.a.knowledge,known);reject(s,'weaveFormula');assert.deepEqual(av(s).constitutions,[]);assert.equal(av(s).circle.number,0);validate(s);
 }
});
test('Myriad Element Origin understands multiple eligible essences in one real known-manual action before expression',()=>{
 let s=setup('F',true,{trait:'myriad-element-origin',focus:'circulation'});s.embodiedAscension=true;s=know(step(s,'ignite'));
 const r=gm(s,{arcaneSpells:{dual:{law:'ac',name:'Flame and light',components:['flame','light','lance'],seconds:2,manual:'fact-manual'}},targets:{readElements:t('study-constellation',{subject:'dual'}),weaveDual:t('weave-spell',{subject:'dual'})}});
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;const before=av(s).mana;s=step(s,'readElements');assert.equal(av(s).mana,before-5);assert.equal(av(s).principles.flame,4);assert.equal(av(s).principles.light,4);assert.equal(av(s).principles.lance,undefined);reject(s,'weaveDual');assert.equal(av(s).circle.number,0);assert.deepEqual(av(s).constitutions,[]);validate(s);
});


test('congenital formula architecture permits original invention through normal contextual transactions',async()=>{
 const {inspectFormula,inspectApplication}=await import('./gameplay.mjs');
 for(const [trait,components] of [['heavens-perfect-circuit',['flame','lance','focus']],['myriad-element-origin',['flame','light','lance']]]){
  const make=id=>{let s=currentArcaneSetup('F',{trait:id,focus:'circulation'});s=step(s,'ignite');for(const k of components)s=step(s,'study-'+k);return fill(s);};
  const ordinary=make(undefined),formula={name:'Personal composite weave',components};
  const inspect=s=>inspectFormula({text:JSON.stringify(s)},s.campaignId,'player','a',formula);
  assert.equal(inspect(ordinary).ready,false);
  let s=make(trait);const before=JSON.stringify(s),p=inspect(s);assert.ok(p.ready,JSON.stringify(p));assert.equal(JSON.stringify(s),before);
  const req={...q(s,p.targetId,p.intent),inputs:p.inputs},out=resolve(s,req,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);
  s=out.state;validate(s);assert.equal(s.arcane.a.spells[p.spellId].proven,false);assert.equal(s.actors.a.mana,JSON.parse(before).actors.a.mana-p.manaCost);assert.deepEqual(resolve(s,req,'player'),out);
  s=know(s,['fact-mechanism']);const app=()=>inspectApplication({text:JSON.stringify(s)},s.campaignId,'player','a','cast',p.spellId);
  assert.equal(app().ready,false);
  while(s.arcane.a.spells[p.spellId].practice<s.arcaneLaws.ac.mastery)s=step(fill(s),p.spellId+'-practice');
  s=step(fill(s),p.spellId+'-prove');const use=app();assert.ok(use.ready,JSON.stringify(use));
  const cast=resolve(s,{...q(s,use.targetId,use.intent),inputs:use.inputs},'player');assert.equal(cast.result.status,'committed',JSON.stringify(cast.result));assert.equal(cast.result.success,true);assert.equal(cast.result.manaDelta,-use.manaCost);
  assert.equal(av(cast.state).circle.number,0);assert.deepEqual(av(cast.state).constitutions,[]);reject(cast.state,'circle-1');validate(cast.state);
 }
});

test('Perfect Circuit funds otherwise unavailable early amplified strikes and counters without granting Circle advancement',()=>{
 function make(trait){
  let s=setup('F',3,{trait,focus:'circulation'});s.embodiedAscension=true;s=fill(ready(s));s.arcaneLaws.ac=withArcaneRefinement(s.arcaneLaws.ac);
  s.actors.a.attribute=200;s.actors.b=combatDummy();Object.assign(s.actors.b.living.health,{hp:10000,maxHp:10000});
  const context={...s.targets.cast.context,dc:1,cost:0,uses:1,requiresKnowledge:[],successFacts:[]},arcaneUse={spell:'spell-1',application:'heat'};
  s.targets.basic={location:'yard',progress:0,context,arcaneUse,combat:{kind:'strike',opponent:'b',damage:10,damageKind:'magical',scaling:'native',repeatable:true}};
  s.targets.amplified={...structuredClone(s.targets.basic),combat:{...s.targets.basic.combat,investment:3}};
  s.targets.ward={...structuredClone(s.targets.basic),combat:{kind:'guard',mode:'counter',against:'magical',scaling:'native',repeatable:true}};
  s.targets.amplifiedWard={...structuredClone(s.targets.ward),combat:{...s.targets.ward.combat,investment:3}};
  validate(s);return s;
 }
 const ordinary=make(undefined),s=make('heavens-perfect-circuit');
 for(const k of ['amplified','amplifiedWard'])reject(ordinary,k,'combat-investment-capability','attempt');
 const cast=k=>{const req=q(s,k,'attempt'),out=resolve(s,req,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);validate(out.state);assert.deepEqual(resolve(out.state,req,'player'),out);return out;};
 const plain=cast('basic'),amplified=cast('amplified'),ward=cast('ward'),strong=cast('amplifiedWard');
 assert.equal(amplified.result.manaDelta,plain.result.manaDelta*3);assert.ok(amplified.result.combat.offense.bonus>plain.result.combat.offense.bonus);
 assert.equal(strong.result.manaDelta,ward.result.manaDelta*3);assert.ok(strong.state.actors.a.combatGuard.counter.capacity>ward.state.actors.a.combatGuard.counter.capacity);
 assert.equal(av(amplified.state).circle.number,0);assert.deepEqual(av(amplified.state).constitutions,[]);
 const empty=structuredClone(s);empty.actors.a.mana=-amplified.result.manaDelta-1;reject(empty,'amplified','resource','attempt');reject(empty,'amplifiedWard','resource','attempt');
 const forged=structuredClone(s);forged.actors.a.living.development.constitutions[0].lineage='forged';// Cannot turn a noncanonical identity into a legal character.
 assert.throws(()=>validate(forged));
});


test('Absolute Magus fractures real known geography, spends finite mana and restores terrain without inventing settlement recovery',async()=>{
 const {terrainCondition}=await import('./world-scope.mjs');
 const {inspectArcaneManifestation}=await import('./engine.mjs');
 const {prepareTravel}=await import('./travel-law.mjs');
 let s=renewWorld(apexReady(20,currentApexSetup()));s=step(s,'unity');s=step(s,'circle-20');s=fill(s);
 const entity=(kind,name)=>({kind,name,summary:name,links:[]}),fact=(entityId)=>({entityId,text:'Known geography',kind:'fact',discovery:'narrative'});
 const geo=(kind,scope,application)=>t(kind,{scope,subject:'spell-20',application,seconds:12});
 const reg=gm(s,{entities:{world1:entity('world','First world'),region1:entity('region','First region'),region2:entity('region','Second region')},facts:{'fact-yardscope':fact('yard'),'fact-world1':fact('world1'),'fact-region1':fact('region1'),'fact-region2':fact('region2')},worldScopes:{yard:{kind:'realm',fact:'fact-yardscope',resistance:0},world1:{kind:'world',parent:'yard',fact:'fact-world1',resistance:0},region1:{kind:'region',parent:'world1',fact:'fact-region1',resistance:0,locations:['yard']},region2:{kind:'region',parent:'world1',fact:'fact-region2',resistance:0,locations:['east']}},biospheres:{region1:{capacity:100,populations:{}},region2:{capacity:100,populations:{}}},targets:{fracture:geo('fracture-terrain','world1','heat'),annihilate:geo('annihilate-world','world1','heat'),restore:geo('reconstruct-terrain','region1','move'),barrier:t('form-mana-barrier')}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=know(reg.state,['fact-yardscope','fact-world1','fact-region1']);s=renewWorld(s);s=fill(s);
 const legacy=structuredClone(s);delete legacy.embodiedAscension;
 const {arcaneView}=await import('./arcane.mjs');
 legacy.actors.a.mana=Math.min(legacy.actors.a.mana,arcaneView(legacy,'a').arcane.capacity);reject(legacy,'fracture');
 const drained=structuredClone(s);drained.actors.a.mana=0;reject(drained,'fracture','resource');
 const route={location:'yard',travel:{to:'east',cost:1,seconds:6}};
 assert.equal(prepareTravel(s.actors.a,route,s).reason,undefined);
 s.actors.c={controller:'resident',location:'yard',attribute:1,proficiency:0,mana:100,knowledge:[],living:ordinaryHuman('Local inhabitant')};s.actors.d={...structuredClone(s.actors.c),location:'east',living:ordinaryHuman('Distant inhabitant')};s.lifecycles??={};s.lifecycles.c={ageSeconds:1000000,registeredAt:s.time};s.lifecycles.d={ageSeconds:1000000,registeredAt:s.time};validate(s);
 const req=q(s,'fracture'),out=resolve(s,req,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);
 const spell=av(s).spells['spell-20'],output=spell.mu*spell.complexity,damage=Math.min(output,Math.floor(output/8)*10);assert.ok(damage>1000);assert.deepEqual(out.result.arcaneCultivation.terrainEffect.contacts,[{region:'region1',damage,damageKind:'magical'}]);
 assert.equal(terrainCondition(out.state,'region1'),0);assert.equal(terrainCondition(out.state,'region2'),100);assert.deepEqual(out.result.arcaneCultivation.terrainEffect.changes,[{region:'region1',before:100,after:0,change:-100}]);
 assert.ok(out.result.manaDelta<0);assert.equal(prepareTravel(out.state.actors.a,route,out.state).reason,'terrain-collapsed');assert.equal(out.state.actors.c.living.health.hp,0);assert.equal(out.state.lifecycles.c.death.targetId,'fracture');assert.equal(out.state.actors.d.living.health.hp,100);assert.equal(out.state.lifecycles.d.death,undefined);assert.equal(out.result.arcaneCultivation.terrainEffect.inhabitants.find(x=>x.actor==='c').death.targetId,'fracture');assert.equal(out.state.biospheres.region1.capacity,0);assert.equal(out.state.biospheres.region1.habitatMaximum,100);assert.deepEqual(out.state.biospheres.region2,s.biospheres.region2);assert.deepEqual(out.result.arcaneCultivation.terrainEffect.habitat,[{region:'region1',before:100,after:0,loss:100}]);assert.deepEqual(resolve(out.state,req,'player'),out);validate(out.state);
 const restored=act(fill(out.state),'restore');assert.equal(restored.result.status,'committed',JSON.stringify(restored.result));assert.equal(restored.result.success,true);assert.equal(restored.state.worldScopes.region1.terrainIntegrity,undefined);assert.equal(restored.state.biospheres.region1.capacity,0);assert.equal(restored.state.actors.c.living.health.hp,0);assert.deepEqual(restored.state.lifecycles.c.death,out.state.lifecycles.c.death);assert.equal(prepareTravel(restored.state.actors.a,route,restored.state).reason,undefined);validate(restored.state);
 let defended=fill(step(s,'barrier'));defended.actors.b={...structuredClone(defended.actors.a),controller:'defender'};defended.actors.b.living.name='Independent Absolute Magus';defended.arcane.b=structuredClone(defended.arcane.a);delete defended.arcane.a.barrier;
 const before=defended.actors.b.mana,capacity=defended.arcane.b.barrier.remaining;const protectedResult=act(defended,'fracture');assert.equal(protectedResult.result.status,'committed',JSON.stringify(protectedResult.result));assert.equal(protectedResult.result.success,true);
 const effect=protectedResult.result.arcaneCultivation.terrainEffect;assert.equal(effect.defences.length,1);assert.ok(effect.defences[0].absorbed>0);const personal=effect.inhabitants.find(x=>x.actor==='b')?.health.manaBarrier;assert.equal(protectedResult.state.actors.b.mana,before-effect.defences[0].manaSpent-(personal?.manaSpent??0));assert.equal(protectedResult.state.arcane.b.barrier.remaining,capacity-effect.defences[0].absorbed-(personal?.absorbed??0));assert.ok(terrainCondition(protectedResult.state,'region1')>0);validate(protectedResult.state);
 // A nearly depleted regional barrier cannot make a vast release behave
 // like a 100-point surface strike merely because the ground is damaged.
 const weak=structuredClone(defended);weak.arcane.b.barrier.remaining=20;weak.worldScopes.region1.terrainIntegrity=5;validate(weak);const overwhelmed=act(weak,'fracture');assert.equal(overwhelmed.result.status,'committed',JSON.stringify(overwhelmed.result));assert.equal(overwhelmed.result.success,true);const receipt=overwhelmed.result.arcaneCultivation.terrainEffect,residual=output-receipt.defences[0].absorbed;assert.equal(receipt.defences[0].absorbed,20);assert.equal(terrainCondition(overwhelmed.state,'region1'),0);assert.deepEqual(receipt.changes,[{region:'region1',before:5,after:0,change:-5}]);assert.equal(receipt.contacts[0].damage,Math.min(residual,Math.floor(residual/8)*10));assert.ok(receipt.contacts[0].damage>1000);validate(overwhelmed.state);
 // Material annihilation requires all registered leaves and a distinct paid release.
 reject(s,'annihilate');let whole=fill(renewWorld(know(s,['fact-region2'])));whole.worldScopes.world1.resistance=12;whole.worldScopes.region1.terrainIntegrity=0;validate(whole);
 const unfunded=structuredClone(whole);unfunded.actors.a.mana=0;reject(unfunded,'annihilate','resource');
 const protectedWorld=fill(step(whole,'barrier'));protectedWorld.actors.b={...structuredClone(protectedWorld.actors.a),controller:'defender'};protectedWorld.actors.b.living.name='Territorial defender';protectedWorld.arcane.b=structuredClone(protectedWorld.arcane.a);delete protectedWorld.arcane.a.barrier;validate(protectedWorld);
 const stopped=act(protectedWorld,'annihilate');assert.equal(stopped.result.status,'committed',JSON.stringify(stopped.result));assert.equal(stopped.result.success,true);assert.equal(stopped.result.arcaneCultivation.terrainEffect.annihilated,false);assert.equal(stopped.state.worldScopes.world1.annihilated,undefined);assert.ok(stopped.result.arcaneCultivation.terrainEffect.defences[0].manaSpent>0);validate(stopped.state);
 const design={kind:'annihilate-world',subject:'spell-20',expression:{scope:'world1',application:'heat'}},preview=inspectArcaneManifestation(whole,'a','player',design);assert.ok(preview.ready,JSON.stringify(preview));assert.equal(inspectArcaneManifestation(s,'a','player',design).ready,false);assert.equal(inspectArcaneManifestation(unfunded,'a','player',design).ready,false);const attempt={...q(whole,preview.targetId,preview.intent),inputs:preview.inputs},gone=resolve(whole,attempt,'player');assert.equal(gone.result.status,'committed',JSON.stringify(gone.result));assert.equal(gone.result.success,true);const end=gone.result.arcaneCultivation.terrainEffect;assert.equal(end.annihilated,true);assert.equal(gone.state.worldScopes.world1.annihilated,true);assert.deepEqual(end.regions,['region1','region2']);assert.equal(end.habitatCapacityAfter,0);assert.equal(gone.result.manaDelta,-16*spell.mu);assert.equal(gone.state.lifecycles.c.death.targetId,preview.targetId);assert.equal(gone.state.lifecycles.d.death.targetId,preview.targetId);assert.equal(prepareTravel(gone.state.actors.a,route,gone.state).reason,'world-annihilated');reject(fill(gone.state),'restore');reject(fill(gone.state),'annihilate');validate(gone.state);assert.deepEqual(decode(JSON.stringify(gone.state),gone.state.campaignId),gone.state);assert.deepEqual(resolve(gone.state,attempt,'player'),gone);
 // A personally realised World at genuinely earned Circle XX performs
 // real geographical work through its own witnessed original formula.
 // Keep this disposable branch separate from the annihilation fixture.
 {
  const {inspectOriginalFormula}=await import('./engine.mjs');
  let n=fill(step(fill(s),'study-vigor'));
  const make=(name,components)=>{
   n=fill(n);const p=inspectOriginalFormula(n,'a','player',{name,components});assert.ok(p.ready,JSON.stringify(p));
   const made=resolve(n,{...q(n,p.targetId,p.intent),inputs:p.inputs},'player');assert.ok(made.result.success,JSON.stringify(made.result));n=made.state;
   const id=p.spellId;while(n.arcane.a.spells[id].practice<av(n).spells[id].requiredPractice)n=step(fill(n),id+'-practice');
   n=step(fill(n),id+'-prove');return id;
  };
  const grammar=n.arcaneSpells['spell-20'].components.filter(k=>k!=='focus'),root=make('The Stone Orchard',grammar),secondary=make('The Orchard of Living Lanterns',grammar.map(k=>k==='light'?'vigor':k));
  const work=(spell,application,manifestation)=>({...structuredClone(n.targets['cast-16']),progress:0,context:{...structuredClone(n.targets['cast-16'].context),uses:1},arcaneUse:{spell,application,manifestation}});
  const defs={'orchard-refine':t('refine-spell',{subject:root}),'orchard-integrate':t('integrate-circuit',{subject:root}),'lantern-refine':t('refine-spell',{subject:secondary}),'lantern-integrate':t('integrate-circuit',{subject:secondary}),'orchard-domain':t('raise-domain',{subject:root,expression:{mode:'lattice',secondary}}),'orchard-domain-proof':work(root,'move','domain'),'lantern-domain-proof':work(secondary,'move','domain'),'orchard-world':t('raise-world',{subject:root,expression:{mode:'world',domain:root}}),'orchard-world-proof':work(root,'move','world')};
  const registered=gm(n,{targets:defs});assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));n=registered.state;
  for(const id of ['orchard-refine','orchard-integrate','lantern-refine','lantern-integrate'])n=step(fill(n),id);
  n.time=Math.max(n.time,n.arcane.a.advanced.domain.until,n.arcane.a.apex.world.until);n=fill(n);
  n=step(n,'orchard-domain');n=step(n,'orchard-domain-proof','attempt');
  // Branch from the same earned Lattice: a secondary member cannot
  // perform actual geographic work before demonstrating its own use.
  {
   const design={kind:'reconstruct-terrain',subject:secondary,expression:{scope:'region1',application:'move',manifestation:'domain'}};
   let branch=structuredClone(n);branch.worldScopes.region1.terrainIntegrity=10;
   assert.equal(inspectArcaneManifestation(branch,'a','player',design).ready,false);
   branch=step(branch,'lantern-domain-proof','attempt');branch=fill(branch);
   if(!av(branch).advanced.domain.active)branch=step(branch,'orchard-domain');
   const p=inspectArcaneManifestation(branch,'a','player',design);assert.ok(p.ready,JSON.stringify(p));
   const metrics=av(branch).spells[secondary],expected=Math.floor(metrics.mu*metrics.complexity*(100+p.geography.presence.outputPercent)/100);
   assert.equal(p.geography.personalDomain,root);assert.equal(p.geography.presence.form,'domain');assert.equal(p.geography.preparedOutputPerRegion,expected);assert.deepEqual(p.geography.regions,['region1']);
   const request={...q(branch,p.targetId,p.intent),inputs:p.inputs},out=resolve(branch,request,'player');assert.ok(out.result.success,JSON.stringify(out.result));const receipt=out.result.arcaneCultivation.terrainEffect;
   assert.equal(receipt.personalDomain,root);assert.equal(receipt.preparedOutputPerRegion,expected);assert.equal(out.result.manaDelta,-p.manaCost);assert.equal(out.state.arcane.a.advanced.domain.until,branch.arcane.a.advanced.domain.until);assert.deepEqual(out.state.biospheres,branch.biospheres);assert.deepEqual(resolve(out.state,request,'player'),out);validate(out.state);
  }
  n=step(n,'orchard-world');
  n.worldScopes.region1.terrainIntegrity=10;
  const design={kind:'reconstruct-terrain',subject:root,expression:{scope:'region1',application:'move',manifestation:'world'}};
  assert.equal(inspectArcaneManifestation(n,'a','player',design).ready,false);
  n=step(n,'orchard-world-proof','attempt');
  const {arcaneManifestationPresence}=await import('./arcane-advanced.mjs');
  const selected=arcaneManifestationPresence(n,'a',n.arcane.a,0,n.arcaneSpells[root],false,'world');
  assert.equal(selected.form,'world');assert.equal(selected.outputPercent,35);
  if(av(n).advanced.domain.active){
   const ordinary=arcaneManifestationPresence(n,'a',n.arcane.a,0,n.arcaneSpells[root]);
   const selectedDomain=arcaneManifestationPresence(n,'a',n.arcane.a,0,n.arcaneSpells[root],false,'domain');
   assert.equal(ordinary.form,'domain');assert.equal(selectedDomain.form,'domain');assert.ok(selectedDomain.outputPercent>selected.outputPercent);
  }
  n=fill(n);const p=inspectArcaneManifestation(n,'a','player',design);assert.ok(p.ready,JSON.stringify(p));
  assert.equal(inspectArcaneManifestation(n,'a','player',{...design,subject:'spell-20'}).ready,false);
  const expiry=n.arcane.a.apex.world.until,stale=structuredClone(n);stale.time=expiry;assert.equal(inspectArcaneManifestation(stale,'a','player',design).ready,false);
  const req={...q(n,p.targetId,p.intent),inputs:p.inputs},result=resolve(n,req,'player');assert.ok(result.result.success,JSON.stringify(result.result));
  const receipt=result.result.arcaneCultivation.terrainEffect;assert.equal(receipt.personalWorld,root);assert.equal(receipt.manifestation,'world');assert.equal(receipt.presence.foundation,root);assert.equal(receipt.presence.outputPercent,35);assert.equal(receipt.preparedOutputPerRegion,p.geography.preparedOutputPerRegion);assert.equal(receipt.preparedOutputPerRegion,Math.floor(av(n).spells[root].mu*av(n).spells[root].complexity*135/100));assert.deepEqual(p.geography.regions,['region1']);assert.equal(result.state.actors.a.mana,n.actors.a.mana-p.manaCost);assert.equal(result.state.arcane.a.apex.world.until,expiry);assert.ok(terrainCondition(result.state,'region1')>10);assert.deepEqual(result.state.biospheres,n.biospheres);assert.deepEqual(resolve(result.state,req,'player'),result);validate(result.state);
  // Deliberate maturation is optional, identity-preserving and not a
  // requirement to develop an application or reach another Circle.
  let mature=fill(result.state);
  const maturation=focus=>({kind:'mature-manifestation',subject:root,expression:{form:'world',focus}});
  for(const focus of ['endurance','efficiency']){
   const preview=inspectArcaneManifestation(mature,'a','player',maturation(focus));assert.ok(preview.ready,JSON.stringify(preview));
   const prior=mature.arcane.a.apex.world.until,request={...q(mature,preview.targetId,preview.intent),inputs:preview.inputs},trained=resolve(mature,request,'player');
   assert.ok(trained.result.success,JSON.stringify(trained.result));assert.equal(trained.result.manaDelta,-preview.manaCost);assert.equal(trained.state.arcane.a.apex.world.until,prior);assert.deepEqual(resolve(trained.state,request,'player'),trained);mature=fill(trained.state);
   assert.equal(inspectArcaneManifestation(mature,'a','player',maturation(focus)).ready,false);
  }
  assert.deepEqual(mature.arcane.a.apex.personalWorlds[root].maturation,['endurance','efficiency']);
  mature.time=Math.max(mature.time,mature.arcane.a.apex.world.until);mature=fill(mature);
  const raise={kind:'raise-world',subject:root,expression:{mode:'world',domain:root}},preview=inspectArcaneManifestation(mature,'a','player',raise);assert.ok(preview.ready,JSON.stringify(preview));assert.equal(preview.manaCost,Math.ceil(mature.arcaneLaws.ac.apex.worldCost*3/4));
  const request={...q(mature,preview.targetId,preview.intent),inputs:preview.inputs},renewed=resolve(mature,request,'player');assert.ok(renewed.result.success,JSON.stringify(renewed.result));assert.equal(renewed.state.arcane.a.apex.world.until-renewed.state.time,Math.floor(mature.arcaneLaws.ac.apex.worldDuration*3/2));assert.deepEqual(renewed.state.arcane.a.apex.personalWorlds[root].witnessed,mature.arcane.a.apex.personalWorlds[root].witnessed);validate(renewed.state);
 }
});


test('conventional Arcane anatomy can be practised locally without transporting an academy lesson or awarding a Circle',()=>{
 let s=fixture();s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Travelling arcanist');s.actors.a.attribute=50;
 const law='foundation-arcane',exercise=(kind,extra={},location='yard')=>({location,progress:0,arcane:{law,kind,seconds:2,dc:1,...extra}});
 const l=candidateArcaneLaw();
 const reg=gm(s,{arcaneLaws:{[law]:l},arcaneEnroll:{a:{law,talent:{group:'magic',disciplines:['arcane'],profile:'F'}}},targets:{ignite:exercise('ignite'),localCirculation:exercise('circulate',{effort:10}),remoteChannel:exercise('open-structure',{subject:'channel-1'},'remote-study'),remoteNode:exercise('open-structure',{subject:'node-1'},'remote-study'),remoteCircle:exercise('advance-circle',{subject:1},'remote-study')}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=step(reg.state,'ignite');
 const original=structuredClone(s.targets.remoteChannel),before=JSON.stringify(s),options=nativeProgressionOptions(s,'a','player'),chosen=options.find(x=>x.kind==='open-structure'&&x.subject==='channel-1');
 assert.equal(JSON.stringify(s),before);assert.ok(chosen,JSON.stringify(options));assert.equal(chosen.source,'contextual');assert.equal(s.targets[chosen.targetId],undefined);
 assert.ok(!options.some(x=>x.kind==='open-structure'&&x.subject==='node-1'));assert.ok(!options.some(x=>x.kind==='advance-circle'));
 const without=structuredClone(s);delete without.targets.localCirculation;assert.ok(!nativeProgressionOptions(without,'a','player').some(x=>x.kind==='open-structure'));
 const mana=s.actors.a.mana,clock=s.time,req=q(s,chosen.targetId),out=resolve(s,req,'player');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(out.state.actors.a.mana,mana-l.structureCost);assert.ok(out.state.arcane.a.open.includes('channel-1'));assert.equal(out.state.arcane.a.circle,0);assert.equal(out.state.time,clock+chosen.seconds);assert.deepEqual(out.state.targets.remoteChannel,original);validate(out.state);assert.deepEqual(resolve(out.state,req,'player'),out);
 assert.ok(nativeProgressionOptions(out.state,'a','player').some(x=>x.kind==='open-structure'&&x.subject==='node-1'));
});

test('sustained certain Arcane study and spell practice reuse native caps, costs and proofs',()=>{
 let s=step(currentArcaneSetup('F'),'ignite');s=know(s);s.targets['study-flame'].arcane.effort=1;s.targets['study-flame'].arcane.seconds=3600;
 const request={...q(s,'study-flame'),inputs:{sustainedSessions:100}},opts={maxSeconds:86400,worldTurns:1};const batch=lockedGameplayOperation(s,request,'player',opts);assert.equal(batch.result.status,'committed',JSON.stringify(batch.result));const sessions=batch.state.history[request.requestId].result.sustained.sessions;
 let ordinary=s;for(let i=0;i<sessions;i++)ordinary=step(ordinary,'study-flame');assert.deepEqual(batch.state.arcane,ordinary.arcane);assert.deepEqual(batch.state.actors,ordinary.actors);assert.deepEqual(batch.state.targets,ordinary.targets);assert.equal(batch.state.time,ordinary.time);assert.equal(batch.state.rng,ordinary.rng);validate(batch.state);assert.deepEqual(lockedGameplayOperation(batch.state,request,'player',opts),batch);
 s=step(batch.state,'study-lance');s=step(s,'weave-1');s.targets['practice-1'].arcane.effort=1;const practice={...q(s,'practice-1'),inputs:{sustainedSessions:100}};const p=lockedGameplayOperation(s,practice,'player',opts);assert.equal(p.result.status,'committed',JSON.stringify(p.result));let repeated=s;for(let i=0;i<p.state.history[practice.requestId].result.sustained.sessions;i++)repeated=step(repeated,'practice-1');assert.deepEqual(p.state.arcane,repeated.arcane);assert.deepEqual(p.state.actors,repeated.actors);assert.equal(p.state.arcane.a.spells['spell-1'].proven,false);assert.equal(p.state.rng,repeated.rng);validate(p.state);
});

test('contextual GM native study remains local, funded, and restricted to independent NPCs',()=>{
 const s=setup();s.actors.a.controller='world';s.actors.a.agency={personality:{ambition:10,diligence:20,caution:75,compassion:70,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'};
 const request=q(s,'ignite');assert.equal(resolve(s,request,'player').result.reason,'unauthorized');assert.equal(resolve(s,request,'world').result.reason,'npc-autonomous');
 const remote=structuredClone(s);remote.actors.a.location='away';assert.equal(resolve(remote,request,'gm').result.reason,'unauthorized');
 assert.equal(resolve(s,q(s,'circle-1'),'gm').result.reason,'arcane-capability');
 const awake=resolve(s,request,'gm');assert.equal(awake.result.status,'committed',JSON.stringify(awake.result));assert.equal(awake.state.arcane.a.circle,0);assert.ok(awake.state.time>s.time);assert.deepEqual(resolve(awake.state,request,'gm'),awake);validate(awake.state);
 const controlled=setup();assert.equal(resolve(controlled,q(controlled,'ignite'),'gm').result.reason,'unauthorized');
});


test('earned Arcane middle and apex circles have moderated supernatural growth and paid circuit endurance',async ctx=>{
 const {embodiedCapability,embodiedVitality,intrinsicDurability}=await import('./native-durability.mjs');
 // Each specimen earns current anatomy from ignition through its own
 // progression. No retrospective health reconstruction.
 const early=firstFive(currentApexSetup()),middle=step(midProof(midReady(10,currentApexSetup()),10),'circle-10');
 // Compare real contextual breakthroughs with the original earned
 // specimens, without disturbing their authored route or RNG history.
 const contextualBreakthrough=(state,n)=>{
  const portable=structuredClone(state),target='circle-'+n;delete portable.targets[target];validate(portable);
  const before=JSON.stringify(portable),option=nativeProgressionOptions(portable,'a','player').find(x=>x.kind==='advance-circle'&&x.subject===n);
  assert.ok(option,JSON.stringify({n,options:nativeProgressionOptions(portable,'a','player')}));assert.equal(option.source,'contextual');assert.equal(JSON.stringify(portable),before);
  const empty=structuredClone(portable);empty.actors.a.mana=0;
  assert.ok(!nativeProgressionOptions(empty,'a','player').some(x=>x.kind==='advance-circle'&&x.subject===n));
  const request=q(portable,option.targetId),out=resolve(portable,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(av(out.state).circle.number,n);assert.equal(out.state.actors.a.mana,portable.actors.a.mana-option.manaCost);assert.deepEqual(resolve(out.state,request,'player'),out);validate(out.state);
 };
 let advanced=advancedReady(15,currentApexSetup());
 const unfinished=structuredClone(advanced);delete unfinished.targets['circle-15'];assert.ok(!nativeProgressionOptions(unfinished,'a','player').some(x=>x.kind==='advance-circle'&&x.subject===15));
 advanced=advancedProof(advanced,15);contextualBreakthrough(advanced,15);advanced=step(advanced,'circle-15');
 let apex=renewWorld(apexReady(20,currentApexSetup()));apex=step(apex,'unity');contextualBreakthrough(apex,20);apex=step(apex,'circle-20');
 const curve=[];
 for(let s of [early,middle,advanced,apex]){
  validate(s);
  const capacity=av(s).capacity;s.actors.a.mana=0;const body=embodiedCapability(s,'a'),resistance=intrinsicDurability(s,'a').magical;
  const recovered=act(s,'fill');assert.equal(recovered.result.status,'committed');assert.ok(recovered.result.manaDelta>0);assert.ok(recovered.state.actors.a.mana<=capacity);s=recovered.state;
  // The existing barrier is a real paid action; no expensive full refill
  // needed simply to compare actual capacity at all four circles.
  while(s.actors.a.mana<1000&&s.actors.a.mana<capacity)s=step(s,'fill');
  const registered=gm(s,{targets:{nativeWard:t('form-mana-barrier')}});assert.equal(registered.result.status,'committed');s=registered.state;
  const before=s.actors.a.mana,ward=act(s,'nativeWard');assert.equal(ward.result.status,'committed',JSON.stringify(ward.result));assert.ok(ward.state.arcane.a.barrier.remaining>0);assert.ok(ward.state.actors.a.mana<before);
  validate(ward.state);
  curve.push({circle:av(s).circle.number,force:body.force,hp:s.actors.a.living.health.maxHp,stamina:s.actors.a.living.health.maxStamina,capacity,resistance,barrier:ward.state.arcane.a.barrier.remaining,recovery:embodiedVitality(s,'a').recoveryPerHour,circulation:recovered.result.manaDelta});
 }
 for(const key of ['force','hp','stamina','capacity','resistance','barrier','circulation'])for(let i=1;i<curve.length;i++)assert.ok(curve[i][key]>curve[i-1][key],key+JSON.stringify(curve));
 assert.ok(curve[1].hp>30000);assert.ok(curve[3].hp<12*curve[1].hp);
 ctx.diagnostic(JSON.stringify({arcaneScaling:curve}));
});

test('ignition and each early Arcane circle develop the actual body and reserve without granting higher proof or refill',async ctx=>{
 const {embodiedCapability,embodiedVitality}=await import('./native-durability.mjs');
 let s=currentApexSetup();
 assert.equal(embodiedCapability(s,'a').force,1);
 const curve=[];
 const record=state=>{const h=state.actors.a.living.health,b=embodiedCapability(state,'a');curve.push({circle:av(state).circle.number,force:b.force,hp:h.maxHp,stamina:h.maxStamina,mana:state.actors.a.mana,capacity:av(state).capacity,perception:b.perception,recovery:embodiedVitality(state,'a').recoveryPerHour});};
 s=ready(s);record(s);
 for(let i=1;i<=5;i++){
  s=fill(s);
  if(i>1){s=step(s,'study-'+['focus','extend','shape','stabilize'][i-2]);for(const k of ['weave','practice','prove'])s=step(s,k+'-'+i);}
  for(const g of ['channel','node','junction','affinity','formation'])s=step(s,g+'-'+i);
  const before=s.actors.a.mana,req=q(s,'circle-'+i),out=resolve(s,req,'player');
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);
  assert.ok(out.state.actors.a.mana<before);assert.deepEqual(resolve(out.state,req,'player'),out);s=out.state;validate(s);record(s);
 }
 assert.deepEqual(curve.map(x=>x.force),[2,4,8,16,32,64]);
 for(const key of ['hp','stamina','capacity'])for(let i=1;i<curve.length;i++)assert.ok(curve[i][key]>curve[i-1][key],key+JSON.stringify(curve));
 for(const key of ['perception','recovery'])for(let i=1;i<curve.length;i++)assert.ok(curve[i][key]>=curve[i-1][key],key);
 assert.equal(av(s).circle.number,5);reject(s,'circle-6');ctx.diagnostic(JSON.stringify({earlyArcane:curve}));
});


test('known ordinary spell manual supports portable weaving, practice and proof without a local academy',()=>{
 let s=know(step(currentArcaneSetup('F'),'ignite'));for(const k of ['flame','lance'])s=step(s,'study-'+k);
 for(const k of ['weave','practice','prove'])s.targets[k+'-1'].location='remote-school';
 validate(s);
 const options=n=>nativeProgressionOptions(n,'a','player').filter(x=>x.subject==='spell-1'&&['weave-spell','practice-spell','prove-spell'].includes(x.kind)),before=JSON.stringify(s);
 const weave=options(s).find(x=>x.kind==='weave-spell');assert.ok(weave);assert.equal(weave.source,'contextual');assert.equal(options(s).length,1);assert.equal(JSON.stringify(s),before);
 const unknown=structuredClone(s);unknown.actors.a.knowledge=unknown.actors.a.knowledge.filter(x=>x!=='fact-manual');assert.equal(options(unknown).length,0);
 const drained=structuredClone(s);drained.actors.a.mana=0;assert.equal(options(drained).length,0);
 const restricted=structuredClone(s);restricted.targets['weave-1'].physical={requires:['grip']};assert.throws(()=>validate(restricted),/invalid arcane target/);
 const local=structuredClone(s);local.targets.localWeave={...structuredClone(local.targets['weave-1']),location:'yard'};validate(local);assert.equal(options(local)[0].targetId,'localWeave');
 const circle=s.arcane.a.circle,remote=structuredClone(s.targets['weave-1']);
 const perform=kind=>{const option=options(s).find(x=>x.kind===kind);assert.ok(option,kind);const request=q(s,option.targetId),out=resolve(s,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(out.state.actors.a.mana,s.actors.a.mana-option.manaCost);assert.equal(out.state.time,s.time+option.seconds);assert.deepEqual(resolve(out.state,request,'player'),out);validate(out.state);s=out.state;};
 perform('weave-spell');assert.equal(s.arcane.a.spells['spell-1'].proven,false);assert.ok(!options(s).some(x=>x.kind==='prove-spell'));
 while(s.arcane.a.spells['spell-1'].practice<s.arcaneLaws.ac.mastery){s=fill(s);perform('practice-spell');}
 s=fill(s);perform('prove-spell');assert.equal(s.arcane.a.spells['spell-1'].proven,true);assert.equal(s.arcane.a.circle,circle);assert.deepEqual(s.targets['weave-1'],remote);assert.equal(s.actors.a.location,'yard');assert.equal(options(s).length,0);
});

test('G01 original Arcane formula scales with earned circles and paid sustained circuits enter direct combat',async ctx=>{
 const {inspectFormula}=await import('./gameplay.mjs');
 const {inspectCombatComposition}=await import('./engine.mjs');
 const {runGmBatch,reconcileGmBatch}=await import('./gm-turn.mjs');
 let s=fill(firstFive(currentApexSetup()));
 const host=(state,action,worldTurns=0)=>{
  const batch={campaignId:state.campaignId,actorId:'a',expectedRevision:state.revision,steps:[{principal:'player',action,options:{worldTurns}}]};
  const out=runGmBatch(state,batch);assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.steps[0].success,true,JSON.stringify(out.result));
  assert.deepEqual(reconcileGmBatch(out.state,batch,'gm').steps,out.result.steps);assert.equal(runGmBatch(out.state,batch).state,out.state);validate(out.state);return out.state;
 };
 const original=inspectFormula({text:JSON.stringify(s)},s.campaignId,'player','a',{name:'Ember Spiral',components:['flame','lance','shape']});assert.ok(original.ready);
 const id=original.spellId;s=host(s,{...q(s,original.targetId,original.intent),inputs:original.inputs});
 while(s.arcane.a.spells[id].practice<s.arcaneLaws.ac.mastery){s=fill(s);s=host(s,q(s,id+'-practice'));}
 s=fill(s);s=host(s,q(s,id+'-prove'));assert.equal(s.arcane.a.spells[id].proven,true);const definition=structuredClone(s.arcaneSpells[id]);
 const opponent=firstFive(currentApexSetup());s.actors.b={...structuredClone(opponent.actors.a),controller:'defender',attribute:10,proficiency:0};s.actors.b.living.name='Known rival';s.arcane.b=structuredClone(opponent.arcane.a);
 s.actors.a.combatCoordinates={location:'yard',x:0,y:0};s.actors.b.combatCoordinates={location:'yard',x:1,y:0};
 s.world.entities.rival={kind:'person',name:'Known rival',summary:'Local practitioner',links:[{kind:'actor',id:'b'}],revision:s.revision};
 s.world.facts['fact-rival']={entityId:'rival',kind:'fact',text:'Known rival',discovery:'narrative',revision:s.revision};s.actors.a.knowledge.push('fact-rival');
 const inspect=(n,spell=id,investment=1)=>inspectCombatComposition(n,'a','player',{arcaneCast:{spell,application:'heat',opponent:'b',tempo:'committed',investment}});
 const cast=(n,spell=id,investment=1)=>{const before=JSON.stringify(n),p=inspect(n,spell,investment);assert.ok(p.ready,JSON.stringify(p));assert.equal(JSON.stringify(n),before);const req={...q(n,p.targetId,p.intent),inputs:p.inputs},out=host(n,req),r=out.history[req.requestId].result;assert.equal(r.spellUse.spell,spell);assert.equal(r.manaDelta,-p.expenditure.find(x=>x.resource==='mana').amount);assert.equal(out.actors.a.mana,n.actors.a.mana+r.manaDelta);assert.equal(out.actors.b.living.health.hp,Math.max(0,n.actors.b.living.health.hp-r.combat.damage));return {output:r.combat.offense.potentialDamage,damage:r.combat.damage,mana:-r.manaDelta,sustained:r.spellUse.sustained??false};};
 s=fill(s);const early=cast(s),invested=cast(s,id,2);assert.ok(invested.output>early.output);assert.equal(invested.mana,early.mana*2);
 for(let n=6;n<=8;n++){s=fill(s);s=step(s,'study-'+['align','light','persist'][n-6]);for(const k of ['weave','practice','prove'])s=step(s,k+'-'+n);for(const g of ['channel','node','junction','affinity','formation'])s=step(s,g+'-'+n);s=midProof(s,n);s=step(s,'circle-'+n);}
 s=fill(s);const later=cast(s);assert.equal(later.mana,early.mana);assert.ok(later.output>early.output);assert.deepEqual(s.arcaneSpells[id],definition);
 // The lawful prepared sustained circuit was already paid for while earning
 // Circle VIII. Renew via its existing owner if the preparation has expired.
 if(av(s).intermediate.sustained.active)s.time=s.arcane.a.middle.sustained.until;
 assert.equal(inspect(s,'spell-8').ready,false);const mana=s.actors.a.mana;s=host(s,q(s,'sustain'));assert.ok(s.actors.a.mana<mana);
 const sustained=cast(s,'spell-8');assert.equal(sustained.sustained,true);assert.ok(sustained.output>0);
 assert.equal(inspect(s,'spell-8',2).ready,false);const expired=structuredClone(s);expired.time=expired.arcane.a.middle.sustained.until;assert.equal(inspect(expired,'spell-8').ready,false);
 // Independent rival with the same actually earned circuit, not a scripted
 // combat target. Its own tactical planner selects and funds a response.
 let duel=structuredClone(s);duel.actors.b={...structuredClone(duel.actors.a),controller:'world',combatCoordinates:{location:'yard',x:1,y:0},agency:{personality:{ambition:100,diligence:60,caution:0,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true}};
 duel.actors.b.living.name='Prepared rival';duel.arcane.b=structuredClone(duel.arcane.a);
 // Disposable rested opponent opening, not an awarded recovery or rank.
 const health=duel.actors.b.living.health;health.hp=health.maxHp;health.stamina=health.maxStamina;
 duel.targets['sustained-probe']={location:'yard',progress:0,context:{actorId:'a',description:'Range finding contact',dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'b',damage:1,damageKind:'magical',repeatable:true}};
 const probe=act(duel,'sustained-probe','attempt');assert.equal(probe.result.status,'committed');duel=probe.state;
 const npcDesign={arcaneCast:{spell:'spell-8',application:'heat',opponent:'a',tempo:'quick',investment:1}};
 const npcPlan=inspectCombatComposition(duel,'b','gm',npcDesign);assert.ok(npcPlan.ready,JSON.stringify(npcPlan));
 const stale=structuredClone(duel);stale.time=stale.arcane.b.middle.sustained.until;assert.equal(inspectCombatComposition(stale,'b','gm',npcDesign).ready,false);
 const npcMana=duel.actors.b.mana,request=nextNpcTurn(duel,'world');assert.equal(request.actorId,'b');const reply=resolve(duel,request,'world');
 assert.equal(reply.result.status,'committed',JSON.stringify(reply.result));assert.ok(reply.result.spellUse);assert.equal(reply.state.actors.b.mana,npcMana+reply.result.manaDelta);assert.deepEqual(resolve(reply.state,request,'world'),{state:reply.state,result:reply.result});validate(reply.state);
 ctx.diagnostic(JSON.stringify({originalAt5:early,investedAt5:invested,originalAt8:later,sustained,preparation:mana-s.actors.a.mana,npcChoice:reply.result.spellUse.spell,npcMana:-reply.result.manaDelta}));
});

test('a personally invented proven Arcane formula can be developed into a paid native Release without a bespoke training target',async()=>{
 const {inspectFormula}=await import('./gameplay.mjs');
 const {runGmBatch,reconcileGmBatch}=await import('./gm-turn.mjs');
 let s=fill(advancedReady(13,currentApexSetup()));
 assert.equal(s.arcane.a.circle,12);s=step(s,'study-vigor');s=fill(s);
 const relayPeerBody=structuredClone(s.actors.a),relayPeerArcane=structuredClone(s.arcane.a);
 const components=s.arcaneSpells['spell-13'].components.map(k=>k==='light'?'vigor':k);
 const formula=inspectFormula({text:JSON.stringify(s)},s.campaignId,'player','a',{name:'Cinderblood Mantle',components});assert.ok(formula.ready,JSON.stringify(formula));
 const subject=formula.spellId;
 const choices=(n,kind)=>nativeProgressionOptions(n,'a','player').find(x=>x.subject===subject&&x.kind===kind);
 const host=(n,request)=>{
  const batch={campaignId:n.campaignId,actorId:'a',expectedRevision:n.revision,steps:[{principal:'player',action:request,options:{worldTurns:0}}]};
  const out=runGmBatch(n,batch);assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.steps[0].success,true,JSON.stringify(out.result));assert.deepEqual(reconcileGmBatch(out.state,batch,'gm').steps,out.result.steps);validate(out.state);return out.state;
 };
 s=host(s,{...q(s,formula.targetId),inputs:formula.inputs});assert.ok(!choices(s,'refine-spell'));
 while(!s.arcane.a.spells[subject].proven){s=fill(s);const r=act(s,subject+'-prove');if(r.result.status==='committed'){assert.ok(r.result.success);s=r.state;}else s=step(s,subject+'-practice');}
 s=fill(s);assert.ok(!choices(s,'raise-release'));assert.ok(!choices(s,'integrate-circuit'));
 const prepare=(n,kind)=>{const before=JSON.stringify(n),p=choices(n,kind);assert.ok(p,kind);assert.equal(JSON.stringify(n),before);assert.equal(p.source,'contextual');const req=q(n,p.targetId),out=host(n,req);assert.equal(out.actors.a.mana,n.actors.a.mana-p.manaCost);return out;};
 s=prepare(s,'refine-spell');s=prepare(s,'integrate-circuit');assert.ok(!choices(s,'raise-domain'));assert.ok(!choices(s,'raise-world'));s=prepare(s,'raise-release');
 assert.equal(s.arcane.a.advanced.release.spell,subject);assert.ok(av(s).advanced.release.active);assert.ok(!choices(s,'raise-release'));assert.equal(s.arcane.a.circle,12);
 const expired=structuredClone(s);expired.time=expired.arcane.a.advanced.release.until;assert.ok(choices(expired,'raise-release'));
 // The same attained original formula can become a first personal
 // manifestation through an independent combat routine, not GM registration.
 {
  let duel=fill(structuredClone(expired));
  // Start the disposable encounter rested, so the test is about a
  // manifestation decision rather than accumulated training exhaustion.
  const health=duel.actors.a.living.health;health.hp=health.maxHp;health.stamina=health.maxStamina;
  duel.actors.a.controller='world';duel.actors.a.combatCoordinates={location:'yard',x:0,y:0};
  duel.actors.a.agency={personality:{ambition:100,diligence:100,caution:0,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true};
  duel.actors.b={...structuredClone(relayPeerBody),controller:'defender',combatCoordinates:{location:'yard',x:5,y:0}};duel.arcane.b=structuredClone(relayPeerArcane);
  duel.world.entities.peer={kind:'person',name:'Known rival',summary:'Local rival',links:[{kind:'actor',id:'b'}],revision:duel.revision};
  duel.world.facts['fact-npc-peer']={entityId:'peer',kind:'fact',text:'Known rival',discovery:'narrative',revision:duel.revision};duel.actors.a.knowledge.push('fact-npc-peer');
  duel.targets['npc-manifestation-probe']={location:'yard',progress:0,context:{actorId:'b',description:'A probing magical strike',dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:1,damageKind:'magical',repeatable:true}};
  validate(duel);
  const probe=resolve(duel,{...q(duel,'npc-manifestation-probe','attempt'),actorId:'b'},'defender');assert.equal(probe.result.status,'committed',JSON.stringify(probe.result));duel=probe.state;
  const request=nextNpcTurn(duel,'world');assert.equal(request.actorId,'a');
  const before=duel.actors.a.mana,raised=resolve(duel,request,'world');assert.equal(raised.result.status,'committed',JSON.stringify(raised.result));
  assert.equal(raised.result.arcaneCultivation?.kind,'raise-release',JSON.stringify(raised.result));assert.ok(raised.result.success,JSON.stringify(raised.result));assert.equal(raised.state.arcane.a.advanced.release.signature,subject);
  assert.equal(raised.state.actors.a.mana,before-duel.arcaneLaws.ac.advanced.releaseCost-av(expired).spells[subject].mu);assert.deepEqual(raised.state.arcane.a.advanced.personalReleases[subject].witnessed,[]);assert.deepEqual(resolve(raised.state,request,'world'),raised);validate(raised.state);
  const {inspectCombatComposition}=await import('./engine.mjs');
  const follow=inspectCombatComposition(raised.state,'a','gm',{arcaneCast:{spell:subject,application:'heat',opponent:'b',tempo:'quick',investment:1,manifestation:'release'}});
  assert.ok(follow.ready,JSON.stringify(follow));
 }
 {const {inspectSpellApplication}=await import('./engine.mjs');let n=fill(expired);const target={...t('raise-release',{subject}),arcane:{...t('raise-release',{subject}).arcane,expression:{mode:'mantle'}}};
  const reg=gm(n,{targets:{mantle:target,'mantle-work':{...structuredClone(n.targets['cast-13']),progress:0,context:{...structuredClone(n.targets['cast-13'].context),uses:1},arcaneUse:{spell:subject,application:'heat',manifestation:'release'}}}});assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));n=reg.state;
  const before=n.actors.a.mana,request=q(n,'mantle');n=host(n,request);assert.equal(n.arcane.a.advanced.release.signature,subject);assert.equal(n.actors.a.mana,before-n.arcaneLaws.ac.advanced.releaseCost-av(n).spells[subject].mu);assert.deepEqual(n.arcane.a.advanced.personalReleases[subject].witnessed,[]);
  const app=inspectSpellApplication(n,'a','player','mantle-work',subject);assert.ok(app.ready,JSON.stringify(app));const req={...q(n,'mantle-work','attempt'),inputs:app.inputs};n=host(n,req);assert.equal(n.history[req.requestId].result.spellUse.personalRelease,subject);assert.deepEqual(n.arcane.a.advanced.personalReleases[subject].witnessed,[subject]);
  // The personally shaped release must enter the same real response
  // window as ordinary magic: earlier paid guard, or equal-time reciprocal
  // contact with the already committed MU reserved against protection.
  {
   const {inspectCombatComposition}=await import('./engine.mjs');
   let duel=structuredClone(n);const h=duel.actors.a.living.health;h.hp=h.maxHp;h.stamina=h.maxStamina;
   duel.actors.a.combatCoordinates={location:'yard',x:0,y:0};
   duel.actors.b={...structuredClone(relayPeerBody),controller:'world',combatCoordinates:{location:'yard',x:1,y:0},agency:{personality:{ambition:90,diligence:60,caution:20,compassion:20,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true}};
   duel.arcane.b=structuredClone(relayPeerArcane);duel.actors.b.living.health.hp=duel.actors.b.living.health.maxHp;duel.actors.b.living.health.stamina=duel.actors.b.living.health.maxStamina;
   duel.world.entities['release-peer']={kind:'person',name:'Known rival',summary:'Known local rival',links:[{kind:'actor',id:'b'}],revision:duel.revision};
   duel.world.facts['fact-release-peer']={entityId:'release-peer',kind:'fact',text:'Known rival',discovery:'narrative',revision:duel.revision};duel.actors.a.knowledge.push('fact-release-peer');
   duel.targets['release-probe']={location:'yard',progress:0,context:{actorId:'a',description:'Probe the rival',dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'b',damage:1,damageKind:'magical',repeatable:true}};
   duel=resolve(duel,q(duel,'release-probe','attempt'),'player').state;validate(duel);
   // The same witnessed mantle needs actual preparation time when
   // formed anew. A known independent rival can interrupt that work.
   {
    const {intrinsicDurability}=await import('./native-durability.mjs');
    let state=structuredClone(duel);state.time=state.arcane.a.advanced.release.until;state=fill(state);
    for(const id of ['a','b'])state.actors[id].living.health.stamina=state.actors[id].living.health.maxStamina;
    const registered=gm(state,{targets:{'renew-personal-mantle':t('raise-release',{subject,seconds:8,dc:1})}});
    assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));state=registered.state;
    state=resolve(state,q(state,'release-probe','attempt'),'player').state;
    state.targets['hostile-renewal-contact']={location:'yard',progress:0,context:{actorId:'b',description:'Strike during observed spiritual preparation',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:intrinsicDurability(state,'a').kinetic+20,damageKind:'kinetic',repeatable:true}};
    state.actors.b.agency.goals=[{id:'hostile-renewal-contact',targetId:'hostile-renewal-contact',intent:'attempt',motive:'survival',priority:100,repeat:true,done:false}];
    validate(state);
    const {prepareArcane}=await import('./arcane.mjs'),prepared=prepareArcane(state,{actorId:'a'},state.targets['renew-personal-mantle']);
    assert.equal(prepared.reason,undefined);const request=q(state,'renew-personal-mantle'),out=resolveEncounter(state,request,'player');
    assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,false);assert.equal(out.result.nativeExchange?.interrupted,'native-preparation-interrupted',JSON.stringify(out.result));assert.ok(out.result.nativeExchange.reaction.damage>0);
    assert.equal(out.state.time,state.time+2);assert.equal(out.state.actors.a.mana,state.actors.a.mana-prepared.action.cost);assert.equal(out.state.arcane.a.stability,Math.max(0,state.arcane.a.stability-1));
    assert.deepEqual(out.state.arcane.a.advanced.release,state.arcane.a.advanced.release);assert.deepEqual(out.state.arcane.a.advanced.personalReleases[subject],state.arcane.a.advanced.personalReleases[subject]);
    assert.equal(out.state.arcane.a.circle,state.arcane.a.circle);const replay=resolveEncounter(out.state,request,'player');assert.deepEqual(replay.state,out.state);assert.deepEqual(replay.result,out.result);validate(out.state);
   }
   const composition={arcaneCast:{spell:subject,application:'heat',opponent:'b',tempo:'heavy',investment:1,manifestation:'release'}};
   for(const mode of ['guard','reciprocal']){
    const state=structuredClone(duel),preview=inspectCombatComposition(state,'a','player',composition);assert.ok(preview.ready,JSON.stringify(preview));
    state.targets['release-response']={location:'yard',progress:0,context:{actorId:'b',description:'Respond to the observed release',dc:1,cost:mode==='guard'?1:0,seconds:mode==='guard'?1:preview.seconds,uses:1,requiresKnowledge:[],successFacts:[]},combat:mode==='guard'?{kind:'guard',mode:'brace',repeatable:true}:{kind:'strike',opponent:'a',damage:1,damageKind:'magical',scaling:'native',repeatable:true,reach:30},...(mode==='reciprocal'?{arcaneUse:{spell:'spell-12',application:'heat'}}:{})};
    state.actors.b.agency.goals=[{id:'release-response',intent:'attempt',targetId:'release-response',motive:'survival',priority:100,repeat:true,done:false}];
    validate(state);
    const request={...q(state,preview.targetId,'attempt'),inputs:preview.inputs},out=resolveEncounter(state,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));
    const ex=out.result.combat.exchange;assert.equal(ex?.reaction.kind,mode==='guard'?'guard':'strike',JSON.stringify(out.result));assert.equal(!!ex.simultaneous,mode==='reciprocal');assert.equal(out.state.time,state.time+preview.seconds);
    assert.equal(out.result.spellUse.personalRelease,subject);assert.equal(out.result.manaDelta,-preview.expenditure.find(x=>x.resource==='mana').amount);assert.deepEqual(resolveEncounter(out.state,request,'player'),{state:out.state,result:out.result});validate(out.state);
   }
  }
  const moved=structuredClone(n);moved.actors.a.location='astral';assert.equal(av(moved).advanced.release.active,true);const conventional=structuredClone(moved);delete conventional.arcane.a.advanced.release.signature;assert.equal(av(conventional).advanced.release.active,false);
  const stale=structuredClone(n);stale.time=stale.arcane.a.advanced.release.until;assert.equal(av(stale).advanced.release.active,false);assert.deepEqual(stale.arcane.a.advanced.personalReleases[subject].witnessed,[subject]);validate(n);
  // A proved mobile mantle can evolve into a fixed spatial array.
  {
   const {inspectArcaneManifestation}=await import('./engine.mjs');
   const design={kind:'evolve-release',subject,expression:{mode:'relay',form:'Twin brass flames suspended across a forge',anchors:[{x:24,y:0},{x:-12,y:0}]}};
   assert.equal(inspectArcaneManifestation(n,'a','player',design).ready,false);
   let state=fill(stale);state.actors.a.combatCoordinates={location:'yard',x:0,y:0};
   const unwitnessed=structuredClone(state);unwitnessed.arcane.a.advanced.personalReleases[subject].witnessed=[];
   assert.equal(inspectArcaneManifestation(unwitnessed,'a','player',design).ready,false);
   assert.equal(inspectArcaneManifestation(state,'a','player',{...design,kind:'raise-release'}).ready,false);
   assert.equal(inspectArcaneManifestation(state,'a','player',{...design,expression:{mode:'mantle'}}).ready,false);
   const far={...design,expression:{...design.expression,anchors:[{x:25,y:0}]}};
   assert.equal(inspectArcaneManifestation(state,'a','player',far).ready,false);
   const plan=inspectArcaneManifestation(state,'a','player',design);assert.ok(plan.ready,JSON.stringify(plan));assert.equal(plan.seconds,8);
   const law=state.arcaneLaws.ac;assert.equal(plan.manaCost,law.advanced.releaseCost+2*av(state).spells[subject].mu+law.advanced.integrationCost);
   const dry=structuredClone(state);dry.actors.a.mana=plan.manaCost-1;assert.equal(inspectArcaneManifestation(dry,'a','player',design).ready,false);
   const old=structuredClone(state.arcane.a.advanced.personalReleases[subject]),spells=structuredClone(state.arcane.a.spells);
   const request={...q(state,plan.targetId,plan.intent),inputs:plan.inputs},evolved=resolve(state,request,'player');assert.ok(evolved.result.success,JSON.stringify(evolved.result));
   assert.deepEqual(evolved.result.arcaneCultivation.evolvedRelease,{foundation:subject,mode:'relay'});assert.equal(evolved.result.manaDelta,-plan.manaCost);assert.equal(evolved.state.time,state.time+8);
   const learned=evolved.state.arcane.a.advanced.personalReleases[subject];assert.equal(learned.mobile,false);assert.deepEqual(learned.witnessed,old.witnessed);assert.deepEqual(learned.relayWitnesses,[]);
   assert.equal(evolved.state.arcane.a.advanced.release.signature,subject);assert.deepEqual(evolved.state.arcane.a.spells,spells);assert.equal(evolved.state.arcane.a.circle,state.arcane.a.circle);assert.equal(evolved.state.arcane.a.advanced.release.until,evolved.state.time+law.advanced.releaseDuration);
   assert.deepEqual(resolve(evolved.state,request,'player'),evolved);validate(evolved.state);
   const ordinary={location:'yard',progress:0,context:{actorId:'a',description:'Warm a distant furnace gate',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:['fact-mechanism'],successFacts:['fact-evolved-gate']},arcaneUse:{spell:'spell-13',application:'heat',point:{x:50,y:0}}};
   const reg=gm(evolved.state,{facts:{'fact-evolved-gate':{entityId:'mechanism',text:'The distant furnace gate warms',kind:'fact',discovery:'resolved'}},targets:{'evolved-gate':ordinary}});assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));state=reg.state;
   const selection={spell:subject,manifestation:'release',relay:0},p=inspectSpellApplication(state,'a','player','evolved-gate',selection);assert.ok(p.ready,JSON.stringify(p));assert.equal(inspectSpellApplication(state,'a','player','evolved-gate',subject).ready,false);
   const used=resolve(state,{...q(state,'evolved-gate','attempt'),inputs:p.inputs},'player');assert.ok(used.result.success,JSON.stringify(used.result));assert.deepEqual(used.result.spellUse.relay,{index:0,origin:{x:24,y:0}});assert.deepEqual(used.state.arcane.a.advanced.personalReleases[subject].relayWitnesses,[0]);
   const moved=structuredClone(used.state);moved.actors.a.location='astral';delete moved.actors.a.combatCoordinates;assert.equal(av(moved).advanced.release.active,false);
   validate(used.state);
  }
 }
 {const {inspectSpellApplication}=await import('./engine.mjs');
  const reg=gm(s,{targets:{'release-workshop':{...structuredClone(s.targets['cast-13']),progress:0,context:{...structuredClone(s.targets['cast-13'].context),uses:1,description:'Sustain the workshop kiln through an active Release'},arcaneUse:{spell:'spell-13',application:'heat',manifestation:'release'}}}});
  assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));const n=reg.state;
  const app=inspectSpellApplication(n,'a','player','release-workshop',subject);assert.ok(app.ready,JSON.stringify(app));
  const req={...q(n,app.targetId,'attempt'),inputs:app.inputs},out=host(n,req);assert.equal(out.history[req.requestId].result.spellUse.manifestation,'release');assert.equal(out.actors.a.mana,n.actors.a.mana-app.manaCost);
  const stale=structuredClone(n);stale.time=stale.arcane.a.advanced.release.until;assert.equal(inspectSpellApplication(stale,'a','player','release-workshop',subject).ready,false);
 }
 {
  const material={name:'Forge crystal',kind:'material',material:{grade:3,rarity:'uncommon',purity:100,condition:100,origin:'Local forge',form:'crystal',properties:{hardness:50},traits:[]}};
  const reg=gm(s,{entities:{personalForge:{kind:'site',name:'Personal forge',summary:'Local finite stock',links:[]}},professions:{smith:{skills:['forging'],qualifications:[],levels:[{cp:0,title:'Smith'}]}},accounts:['a'],items:{forgeCrystal:material,forgeTool:{name:'Tempered instrument',kind:'tool'}},stocks:{a:{},personalForge:{forgeCrystal:1}},recipes:{releaseForge:{inputs:{forgeCrystal:1},outputs:{forgeTool:1},tools:{},failure:{},creation:{profession:'smith',skills:['forging'],challenge:30,properties:{hardness:['forgeCrystal']},native:[{system:'arcane',subject,minimum:12,application:'heat',manifestation:'release'}]}}},targets:{gatherForge:{location:'yard',progress:0,goods:{kind:'gather',item:'forgeCrystal',vendor:'personalForge',quantity:1,price:0,cost:0,seconds:1,dc:0,uses:1}},workForge:{location:'yard',progress:0,goods:{kind:'craft',recipe:'releaseForge',cost:1,seconds:4,dc:1,uses:1}}}});
  assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));let n=reg.state;n.actors.a.career={smith:{cp:0,skills:['forging'],qualifications:[],reputation:0,mastery:{forging:70}}};
  n=step(n,'gatherForge','gather');const stale=structuredClone(n);stale.time=stale.arcane.a.advanced.release.until;reject(stale,'workForge','arcane-capability','craft');
  const request=q(n,'workForge','craft'),out=resolve(n,request,'player');assert.equal(out.result.success,true,JSON.stringify(out.result));const item=out.result.inventory.creation;assert.equal(item.nativeWork.manifestation,'release');assert.equal(item.nativeWork.spell,subject);assert.equal(out.result.spellUse.manifestation,'release');assert.equal(out.state.goods.stocks.a.forgeCrystal,undefined);assert.deepEqual(resolve(out.state,request,'player'),out);validate(out.state);
 }
 const {inspectCombatComposition}=await import('./engine.mjs');
 s.actors.b={controller:'defender',location:'yard',mana:10,attribute:10,proficiency:0,knowledge:[],living:ordinaryHuman('Known rival'),combatCoordinates:{location:'yard',x:1,y:0}};
 s.actors.a.combatCoordinates={location:'yard',x:0,y:0};
 s.world.entities.rival={kind:'person',name:'Known rival',summary:'Local opponent',links:[{kind:'actor',id:'b'}],revision:s.revision};
 s.world.facts['fact-rival']={entityId:'rival',kind:'fact',text:'Known rival',discovery:'narrative',revision:s.revision};s.actors.a.knowledge.push('fact-rival');validate(s);
 const compose=(n,options={})=>inspectCombatComposition(n,'a','player',{arcaneCast:{spell:subject,application:'heat',opponent:'b',tempo:'committed',investment:1,manifestation:'release',...options}});
 {let n=structuredClone(s);n.time=n.arcane.a.advanced.release.until;n=fill(n);n.actors.b.combatCoordinates.x=50;
  const raised=t('raise-release',{subject,expression:{mode:'relay',form:'Two floating lacquered lanterns with flame-shaped glass',anchors:[{x:24,y:0},{x:-12,y:0}]}});
  const strike=(relay)=>({location:'yard',progress:0,context:{actorId:'a',description:'Flame emerges from a manifested lantern',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:['fact-rival'],successFacts:[]},combat:{kind:'strike',opponent:'b',damage:3,damageKind:'magical',scaling:'native',repeatable:true,reach:30},arcaneUse:{spell:subject,application:'heat',manifestation:'release',...(relay===undefined?{}:{relay})}});
  const reg=gm(n,{targets:{'raise-lanterns':raised,'lantern-east':strike(0),'lantern-west':strike(1),'lantern-missing':strike(2),'lantern-direct':strike(undefined)}});assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));n=reg.state;
  reject(n,'lantern-east','arcane-capability','attempt');const mana=n.actors.a.mana,activation=q(n,'raise-lanterns');n=host(n,activation);assert.equal(n.actors.a.mana,mana-n.arcaneLaws.ac.advanced.releaseCost-2*av(n).spells[subject].mu);
  assert.deepEqual(av(n).advanced.release.anchors,[{x:24,y:0},{x:-12,y:0}]);reject(n,'lantern-direct','combat-out-of-reach','attempt');reject(n,'lantern-west','combat-out-of-reach','attempt');reject(n,'lantern-missing','arcane-capability','attempt');
  const choice=(relay)=>inspectCombatComposition(n,'a','player',{arcaneCast:{spell:subject,application:'heat',opponent:'b',tempo:'committed',investment:1,manifestation:'release',relay}});assert.equal(choice(1).ready,false);const preview=choice(0);assert.ok(preview.ready,JSON.stringify(preview));
  const request={...q(n,preview.targetId,'attempt'),inputs:preview.inputs},used=host(n,request),receipt=used.history[request.requestId].result;assert.deepEqual(receipt.spellUse.relay,{index:0,origin:{x:24,y:0}});assert.equal(receipt.combat.contact.distance,26);assert.deepEqual(used.actors.a.combatCoordinates,n.actors.a.combatCoordinates);assert.deepEqual(used.arcane.a.advanced.personalReleases[subject].relayWitnesses,[0]);assert.equal(used.actors.a.mana,n.actors.a.mana+receipt.manaDelta);validate(used);
  // One ordinary positioned task can be performed through the learned
  // spatial architecture; the GM does not register a bespoke relay task.
  {
   const {inspectSpellApplication,inspectNativeApplications}=await import('./engine.mjs');
   const ordinary={location:'yard',progress:0,context:{actorId:'a',description:'Heat a remote forge mechanism',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:['fact-mechanism'],successFacts:['fact-relay-forge']},arcaneUse:{spell:'spell-13',application:'heat',point:{x:50,y:0}}};
   const reg=gm(n,{facts:{'fact-relay-forge':{entityId:'mechanism',text:'The remote forge mechanism warms',kind:'fact',discovery:'resolved'}},targets:{'remote-forge':ordinary}});assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));const state=reg.state;
   const selection={spell:subject,manifestation:'release',relay:0},p=inspectSpellApplication(state,'a','player','remote-forge',selection);assert.ok(p.ready,JSON.stringify(p));
   assert.equal(inspectSpellApplication(state,'a','player','remote-forge',subject).ready,false);
   assert.equal(inspectSpellApplication(state,'a','player','remote-forge',{...selection,relay:1}).ready,false);
   const disabled=structuredClone(state);disabled.arcane.a.advanced.release.disabledOutlets=[0];assert.equal(inspectSpellApplication(disabled,'a','player','remote-forge',selection).ready,false);
   assert.ok(inspectNativeApplications(state,'a','player').options.some(x=>x.targetId==='remote-forge'&&x.relay===0&&x.inputs.spellApplication.spell===subject));
   const request={...q(state,'remote-forge','attempt'),inputs:p.inputs},out=resolve(state,request,'player');assert.ok(out.result.success,JSON.stringify(out.result));
   assert.deepEqual(out.result.spellUse.relay,{index:0,origin:{x:24,y:0}});assert.equal(out.result.spellUse.personalRelease,subject);assert.equal(out.result.manaDelta,-p.manaCost);
   assert.deepEqual(out.state.actors.a.combatCoordinates,state.actors.a.combatCoordinates);assert.equal(out.state.targets['remote-forge'].context.uses,0);assert.deepEqual(out.state.targets['remote-forge'].arcaneUse,ordinary.arcaneUse);
   assert.ok(out.state.actors.a.knowledge.includes('fact-relay-forge'));assert.deepEqual(resolve(out.state,request,'player'),out);validate(out.state);
  }
  // A rival with known grammar can collapse just one actual outlet.
  {
   const {inspectArcaneManifestation}=await import('./engine.mjs');
   let duel=structuredClone(used);duel.actors.b={...relayPeerBody,controller:'defender',combatCoordinates:{location:'yard',x:24,y:0}};duel.arcane.b=relayPeerArcane;
   duel.actors.b.knowledge.push(duel.arcaneSpells[subject].manual);
   const design={kind:'sever-release-outlet',subject:'spell-13',expression:{owner:'a',foundation:subject,index:0,point:{x:24,y:0}}};
   const p=inspectArcaneManifestation(duel,'b','defender',design);assert.ok(p.ready,JSON.stringify(p));
   const unseen=structuredClone(duel);unseen.actors.b.knowledge=unseen.actors.b.knowledge.filter(k=>k!==duel.arcaneSpells[subject].manual);assert.equal(inspectArcaneManifestation(unseen,'b','defender',design).ready,false);
   const until=duel.arcane.a.advanced.release.until,history=structuredClone(duel.arcane.a.advanced.personalReleases),request={...q(duel,p.targetId,p.intent),actorId:'b',inputs:p.inputs},cut=resolve(duel,request,'defender');
   assert.ok(cut.result.success,JSON.stringify(cut.result));duel=cut.state;assert.equal(duel.arcane.a.advanced.release.until,until);assert.deepEqual(duel.arcane.a.advanced.release.disabledOutlets,[0]);assert.deepEqual(duel.arcane.a.advanced.personalReleases,history);
   duel.actors.b.combatCoordinates.x=50;assert.equal(compose(duel,{relay:0}).ready,false);
   duel.actors.b.combatCoordinates.x=-30;assert.ok(compose(duel,{relay:1}).ready);assert.deepEqual(resolve(cut.state,request,'defender'),cut);
   // The same damaged relay can be repaired by an independent caster.
   {
    let npc=structuredClone(duel);
    for(const actor of Object.values(npc.actors)){const h=actor.living?.health;if(h){h.hp=h.maxHp;h.stamina=h.maxStamina;}}
    npc.actors.a.controller='world';npc.actors.a.agency={personality:{ambition:100,diligence:100,caution:0,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true};
    npc.actors.b.combatCoordinates.x=2;
    npc.targets['relay-repair-probe']={location:'yard',progress:0,context:{actorId:'b',description:'A probing strike',dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:1,damageKind:'kinetic',repeatable:true}};
    validate(npc);const contact=resolve(npc,{...q(npc,'relay-repair-probe','attempt'),actorId:'b'},'defender');assert.equal(contact.result.status,'committed',JSON.stringify(contact.result));npc=contact.state;
    npc.actors.b.combatCoordinates.x=50;npc.time=Math.max(npc.time,npc.actors.a.agency.routine.nextAt);
    const cast={arcaneCast:{spell:subject,application:'heat',opponent:'b',tempo:'quick',investment:1,manifestation:'release',relay:0}};
    assert.equal(inspectCombatComposition(npc,'a','gm',cast).ready,false);
    const plan=inspectArcaneManifestation(npc,'a','gm',{kind:'restore-release-outlet',subject,expression:{index:0}});assert.ok(plan.ready,JSON.stringify(plan));
    const request=nextNpcTurn(npc,'world');assert.ok(request);
    const result=resolve(npc,request,'world');assert.equal(result.result.status,'committed',JSON.stringify(result.result));assert.equal(result.result.arcaneCultivation?.kind,'restore-release-outlet',JSON.stringify(result.result));assert.ok(result.result.success,JSON.stringify(result.result));
    assert.equal(result.result.manaDelta,-plan.manaCost);assert.equal(result.state.time,npc.time+6);
    assert.equal(result.state.arcane.a.advanced.release.until,until);assert.equal(result.state.arcane.a.advanced.release.disabledOutlets,undefined);
    assert.deepEqual(result.state.arcane.a.advanced.personalReleases,history);assert.equal(result.state.actors.b.living.health.hp,npc.actors.b.living.health.hp);
    assert.ok(inspectCombatComposition(result.state,'a','gm',cast).ready);assert.deepEqual(resolve(result.state,request,'world'),result);validate(result.state);
   }
   const repair={kind:'restore-release-outlet',subject,expression:{index:0}},preview=inspectArcaneManifestation(duel,'a','player',repair);assert.ok(preview.ready,JSON.stringify(preview));
   const repairOption=nativeProgressionOptions(duel,'a','player').find(x=>x.kind===repair.kind&&x.subject===subject&&x.expression?.index===0);assert.ok(repairOption,JSON.stringify(nativeProgressionOptions(duel,'a','player')));assert.equal(repairOption.manaCost,preview.manaCost);
   const mana=duel.actors.a.mana,restored=resolve(duel,{...q(duel,preview.targetId,preview.intent),inputs:preview.inputs},'player');assert.ok(restored.result.success,JSON.stringify(restored.result));duel=restored.state;assert.equal(duel.actors.a.mana,mana-preview.manaCost);assert.equal(duel.arcane.a.advanced.release.until,until);assert.equal(duel.arcane.a.advanced.release.disabledOutlets,undefined);
   const dismiss=nativeProgressionOptions(duel,'a','player').find(x=>x.kind==='dismiss-release'&&x.subject===subject);assert.ok(dismiss);const released=resolve(duel,q(duel,dismiss.targetId),'player');assert.ok(released.result.success,JSON.stringify(released.result));assert.equal(released.state.arcane.a.advanced.release.until,released.state.time);assert.deepEqual(released.state.arcane.a.advanced.personalReleases,history);validate(released.state);
  }
  const stale=structuredClone(n);stale.time=stale.arcane.a.advanced.release.until;reject(stale,'lantern-east','arcane-capability','attempt');
  let renewed=structuredClone(used);renewed.time=renewed.arcane.a.advanced.release.until;renewed=fill(renewed);
  const generic=gm(renewed,{targets:{'raise-known-lanterns':t('raise-release',{subject})}});assert.equal(generic.result.status,'committed',JSON.stringify(generic.result));renewed=generic.state;
  const noOrigin=structuredClone(renewed);delete noOrigin.actors.a.combatCoordinates;reject(noOrigin,'raise-known-lanterns');
  renewed.actors.a.combatCoordinates={location:'yard',x:10,y:2};const reserve=renewed.actors.a.mana;
  renewed=host(renewed,q(renewed,'raise-known-lanterns'));
  assert.equal(renewed.actors.a.mana,reserve-renewed.arcaneLaws.ac.advanced.releaseCost-2*av(renewed).spells[subject].mu);
  assert.equal(av(renewed).advanced.release.signature,subject);assert.deepEqual(av(renewed).advanced.release.anchors,[{x:34,y:2},{x:-2,y:2}]);
  assert.deepEqual(renewed.arcane.a.advanced.personalReleases[subject].relayWitnesses,[0]);validate(renewed);
 }
 const cast=compose(s);assert.ok(cast.ready,JSON.stringify(cast));assert.equal(compose(s,{investment:2}).ready,false);assert.equal(compose(s,{spell:'spell-13'}).ready,false);
 const stale=structuredClone(s);stale.time=stale.arcane.a.advanced.release.until;assert.equal(compose(stale).ready,false);
 const req={...q(s,cast.targetId,'attempt'),inputs:cast.inputs},out=host(s,req),receipt=out.history[req.requestId].result;
 assert.equal(receipt.spellUse.manifestation,'release');assert.equal(receipt.manaDelta,-cast.expenditure.find(x=>x.resource==='mana').amount);assert.ok(receipt.combat.damage>0);assert.ok(out.arcane.a.advanced.releaseProofs.includes(subject));assert.equal(out.arcane.a.circle,12);
});


test('personal Arcane formula branches preserve demonstrated grammar and earn a genuinely new essence application',async()=>{
 const {inspectFormula,inspectApplication}=await import('./gameplay.mjs');
 let s=midReady(6,currentApexSetup());s=step(fill(s),'study-light');s=step(midProof(s,6),'circle-6');s=fill(s);
 const inspect=design=>inspectFormula({text:JSON.stringify(s)},s.campaignId,'player','a',design);
 const root={name:'Lanternheart Ember',components:['flame','lance','shape']};
 function weave(design){const p=inspect(design);assert.ok(p.ready,JSON.stringify(p));const req={...q(s,p.targetId,p.intent),inputs:p.inputs},out=resolve(s,req,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.ok(out.result.success);s=out.state;assert.deepEqual(resolve(s,req,'player'),out);return p.spellId;}
 function prove(id){while(s.arcane.a.spells[id].practice<av(s).spells[id].requiredPractice)s=step(fill(s),id+'-practice');s=step(fill(s),id+'-prove');}
 const parent=weave(root),child={name:'Lanternheart Guiding Flame',components:[...root.components,'light'],evolves:parent};
 assert.equal(inspect(child).ready,false);prove(parent);s=fill(s);assert.equal(inspect(child).ready,false);
 const use=inspectApplication({text:JSON.stringify(s)},s.campaignId,'player','a','cast',parent);assert.ok(use.ready,JSON.stringify(use));const useReq={...q(s,use.targetId,use.intent),inputs:use.inputs},used=resolve(s,useReq,'player');assert.ok(used.result.success);assert.equal(used.result.spellUse.actorId,'a');s=fill(used.state);
 assert.equal(inspect({...child,components:[...root.components,'focus']}).ready,false);assert.equal(inspect({...child,evolves:'original-spell-unknown'}).ready,false);
 const id=weave(child);prove(id);assert.equal(av(s).spells[id].evolvesFrom,parent);assert.deepEqual([...av(s).spells[id].applications].sort(),['heat','illuminate']);
 const target=structuredClone(s.targets['cast-7']);target.progress=0;target.context.uses=1;target.context.description='Illuminate the sheltered archive';target.arcaneUse.application='illuminate';const reg=gm(s,{targets:{'illuminate-archive':target}});assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=fill(reg.state);
 const light=inspectApplication({text:JSON.stringify(s)},s.campaignId,'player','a','illuminate-archive',id);assert.ok(light.ready,JSON.stringify(light));const req={...q(s,light.targetId,light.intent),inputs:light.inputs},out=resolve(s,req,'player');assert.ok(out.result.success,JSON.stringify(out.result));assert.equal(out.result.spellUse.spell,id);assert.equal(out.result.manaDelta,-light.manaCost);assert.equal(out.state.arcane.a.circle,6);assert.deepEqual(resolve(out.state,req,'player'),out);validate(out.state);
});

test('an original Arcane signature evolves from a successful cast into a prepaid persistent circuit with real local applications',async()=>{
 const {inspectOriginalFormula,inspectSpellApplication}=await import('./engine.mjs');
 let s=fill(midReady(8,middleSetup(3)));
 const inspect=x=>inspectOriginalFormula(s,'a','player',x);
 const root={name:'Everlight Ember',components:['flame','lance','shape']};
 const create=x=>{const p=inspect(x);assert.ok(p.ready,JSON.stringify(p));const req={...q(s,p.targetId,p.intent),inputs:p.inputs},r=resolve(s,req,'player');assert.equal(r.result.success,true,JSON.stringify(r.result));assert.deepEqual(resolve(r.state,req,'player'),r);s=r.state;return p.spellId;};
 const prove=id=>{while(s.arcane.a.spells[id].practice<av(s).spells[id].requiredPractice)s=step(fill(s),id+'-practice');s=step(fill(s),id+'-prove');};
 const parent=create(root),child={name:'Everlight Hearth',components:[...root.components,'persist'],sustained:true,evolves:parent};
 assert.equal(inspect(child).ready,false);prove(parent);s=fill(s);assert.equal(inspect(child).ready,false);
 const use=inspectSpellApplication(s,'a','player','cast',parent);assert.ok(use.ready,JSON.stringify(use));let r=resolve(s,{...q(s,use.targetId,use.intent),inputs:use.inputs},'player');assert.equal(r.result.success,true);s=fill(r.state);
 assert.equal(inspect({...child,components:root.components}).ready,false);
 assert.equal(inspect({...child,sustained:false}).ready,false);
 const id=create(child);prove(id);s=fill(s);
 assert.equal(av(s).spells[id].sustained,true);assert.equal(av(s).spells[id].evolvesFrom,parent);
 const task=structuredClone(s.targets.cast);task.progress=0;task.context.uses=1;task.context.description='Warm a second local mechanism';
 const registered=gm(s,{targets:{'warm-second':task}});assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=fill(registered.state);
 assert.equal(inspectSpellApplication(s,'a','player','warm-second',id).ready,false);
 const mana=av(s).mana,mu=av(s).spells[id].mu;s=step(s,id+'-sustain');assert.equal(av(s).mana,mana-mu-s.arcaneLaws.ac.middle.sustainCost);
 reject(s,id+'-sustain');
 const expired=structuredClone(s);expired.time=expired.arcane.a.middle.sustained.until;assert.equal(inspectSpellApplication(expired,'a','player','warm-second',id).ready,false);
 const long=structuredClone(s);long.targets['warm-second'].context.seconds=31;assert.equal(inspectSpellApplication(long,'a','player','warm-second',id).ready,false);
 const p=inspectSpellApplication(s,'a','player','warm-second',id);assert.ok(p.ready,JSON.stringify(p));const req={...q(s,p.targetId,p.intent),inputs:p.inputs},out=resolve(s,req,'player');assert.equal(out.result.success,true,JSON.stringify(out.result));assert.equal(out.result.spellUse.sustained,true);assert.equal(out.result.manaDelta,-Math.ceil(mu/2));assert.equal(out.state.arcane.a.circle,7);assert.ok(out.state.arcane.a.middle.sustainProofs.includes(id));assert.equal(out.state.arcane.a.middle.sustained.until,s.arcane.a.middle.sustained.until);assert.deepEqual(resolve(out.state,req,'player'),out);validate(out.state);
});

test("Heaven's Perfect Circuit can replace an active sustained original with its proved evolved circuit at full native cost",async()=>{
 const {inspectOriginalFormula,inspectSpellApplication}=await import('./engine.mjs');
 for(const innate of [false,true]){
  let initial=middleSetup(3,{trait:'heavens-perfect-circuit',focus:'circulation'});if(innate)initial.embodiedAscension=true;
  let s=fill(midReady(8,initial));
  const create=design=>{const p=inspectOriginalFormula(s,'a','player',design);assert.ok(p.ready,JSON.stringify(p));const out=resolve(s,{...q(s,p.targetId,p.intent),inputs:p.inputs},'player');assert.equal(out.result.success,true,JSON.stringify(out.result));s=out.state;const id=p.spellId;while(s.arcane.a.spells[id].practice<av(s).spells[id].requiredPractice)s=step(fill(s),id+'-practice');s=step(fill(s),id+'-prove');return id;};
  const root={name:'Perennial Ember',components:['flame','lance','shape','persist'],sustained:true};
  const parent=create(root);s=fill(s);s=step(s,parent+'-sustain');
  const applied=inspectSpellApplication(s,'a','player','cast',parent);assert.ok(applied.ready,JSON.stringify(applied));const out=resolve(s,{...q(s,applied.targetId,applied.intent),inputs:applied.inputs},'player');assert.equal(out.result.success,true);s=fill(out.state);
  const child=create({...root,name:'Perennial Twin Light',components:[...root.components,'light'],evolves:parent});
  if(av(s).intermediate.sustained.active)s.time=s.arcane.a.middle.sustained.until;
  s=fill(s);s=step(s,parent+'-sustain');
  reject(s,parent+'-sustain');const old=s.arcane.a.middle.sustained.until,before=av(s).mana;
  if(!innate){reject(s,child+'-sustain');s.time=old;s=step(s,child+'-sustain');assert.equal(s.arcane.a.middle.sustained.spell,child);continue;}
  const req=q(s,child+'-sustain'),r=resolve(s,req,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true,JSON.stringify(r.result));
  assert.equal(r.state.actors.a.mana,before-av(s).spells[child].mu-s.arcaneLaws.ac.middle.sustainCost);assert.equal(r.state.arcane.a.middle.sustained.spell,child);assert.equal(r.state.arcane.a.middle.sustained.until,r.state.time+s.arcaneLaws.ac.middle.sustainDuration);assert.equal(r.state.arcane.a.circle,7);assert.deepEqual(av(r.state).constitutions,[]);assert.deepEqual(resolve(r.state,req,'player'),r);validate(r.state);
 }
});

test('Perfect Circuit sustains two independent paid local expressions within shared control; each expires separately',async()=>{
 const {inspectOriginalFormula,inspectSpellApplication}=await import('./engine.mjs');
 for(const innate of [false,true]){
  let initial=middleSetup(3,{trait:'heavens-perfect-circuit',focus:'circulation'});if(innate)initial.embodiedAscension=true;
  let s=fill(midReady(8,initial));
  const create=design=>{const p=inspectOriginalFormula(s,'a','player',design);assert.ok(p.ready,JSON.stringify(p));const out=resolve(s,{...q(s,p.targetId,p.intent),inputs:p.inputs},'player');assert.equal(out.result.success,true,JSON.stringify(out.result));s=out.state;const id=p.spellId;while(s.arcane.a.spells[id].practice<av(s).spells[id].requiredPractice)s=step(fill(s),id+'-practice');s=step(fill(s),id+'-prove');return id;};
  const heat=create({name:'Quiet Furnace',components:['flame','lance','shape','persist'],sustained:true}),light=create({name:'Wandering Beacon',components:['light','lance','shape','persist'],sustained:true});
  const task=structuredClone(s.targets.cast);task.progress=0;task.context.uses=1;task.arcaneUse={spell:'spell-7',application:'illuminate'};
  const added=gm(s,{targets:{'parallel-light':task,'parallel-heat':{...structuredClone(s.targets.cast),progress:0,context:{...s.targets.cast.context,uses:1}}}});assert.equal(added.result.status,'committed',JSON.stringify(added.result));s=fill(added.state);
  s=step(s,heat+'-sustain');const end=s.arcane.a.middle.sustained.until;
  if(!innate){reject(s,light+'-sustain');continue;}
  const before=av(s).mana,req=q(s,light+'-sustain'),out=resolve(s,req,'player');assert.equal(out.result.success,true,JSON.stringify(out.result));assert.deepEqual(resolve(out.state,req,'player'),out);s=out.state;
  assert.equal(av(s).mana,before-av(s).spells[light].mu-s.arcaneLaws.ac.middle.sustainCost);assert.equal(s.arcane.a.middle.sustained.until,end);assert.equal(s.arcane.a.middle.parallelSustained.spell,light);assert.equal(av(s).intermediate.parallelSustained.active,true);
  reject(s,heat+'-sustain');reject(s,light+'-sustain');reject(s,'sustain');
  const p=inspectSpellApplication(s,'a','player','cast',heat);assert.ok(p.ready,JSON.stringify(p));const a=resolve(s,{...q(s,p.targetId,p.intent),inputs:p.inputs},'player');assert.equal(a.result.success,true,JSON.stringify(a.result));s=a.state;
  const later=structuredClone(s);later.time=end;assert.equal(inspectSpellApplication(later,'a','player','parallel-heat',heat).ready,false);
  const b=inspectSpellApplication(later,'a','player','parallel-light',light);assert.ok(b.ready,JSON.stringify(b));const used=resolve(later,{...q(later,b.targetId,b.intent),inputs:b.inputs},'player');assert.equal(used.result.success,true,JSON.stringify(used.result));assert.equal(used.result.manaDelta,-Math.ceil(av(later).spells[light].mu/2));assert.equal(used.state.arcane.a.middle.parallelSustained.until,s.arcane.a.middle.parallelSustained.until);assert.equal(used.state.arcane.a.circle,7);validate(used.state);
  const illegal=structuredClone(s);delete illegal.embodiedAscension;assert.throws(()=>validate(illegal));
 }
});

test('a personally demonstrated Domain restores known local physical terrain without world attainment or creating living habitat',async()=>{
 const {inspectOriginalFormula,inspectSpellApplication,inspectArcaneManifestation}=await import('./engine.mjs');
 const {terrainCondition}=await import('./world-scope.mjs');
 let s=advancedReady(15,currentApexSetup());s=step(advancedProof(s,15),'circle-15');s=step(fill(s),'study-vigor');s=fill(s);
 const design={name:'Living Stone Hearth',components:s.arcaneSpells['spell-15'].components.map(k=>k==='light'?'vigor':k)};
 const draft=inspectOriginalFormula(s,'a','player',design);assert.ok(draft.ready,JSON.stringify(draft));const made=resolve(s,{...q(s,draft.targetId,draft.intent),inputs:draft.inputs},'player');assert.equal(made.result.success,true,JSON.stringify(made.result));s=made.state;const id=draft.spellId;
 while(s.arcane.a.spells[id].practice<av(s).spells[id].requiredPractice)s=step(fill(s),id+'-practice');
 s=step(fill(s),id+'-prove');
 const entity=(kind,name)=>({kind,name,summary:name,links:[]}),fact=entityId=>({entityId,text:'Surveyed geography',kind:'fact',discovery:'narrative'});
 const repair=t('reconstruct-terrain',{subject:id,scope:'region1',application:'move',manifestation:'domain',seconds:12});
 const task={...structuredClone(s.targets['cast-15']),progress:0,context:{...structuredClone(s.targets['cast-15'].context),uses:1},arcaneUse:{spell:id,application:'move',manifestation:'domain'}};
 const reg=gm(s,{entities:{world1:entity('world','First world'),region1:entity('region','First region')},facts:{'fact-yardscope':fact('yard'),'fact-world1':fact('world1'),'fact-region1':fact('region1')},worldScopes:{yard:{kind:'realm',fact:'fact-yardscope',resistance:0},world1:{kind:'world',parent:'yard',fact:'fact-world1',resistance:0},region1:{kind:'region',parent:'world1',fact:'fact-region1',resistance:0,locations:['yard']}},biospheres:{region1:{capacity:100,populations:{}}},targets:{'refine-hearth':t('refine-spell',{subject:id}),'integrate-hearth':t('integrate-circuit',{subject:id}),'domain-hearth':t('raise-domain',{subject:id}),'domain-use':task,'domain-repair':repair,'borrowed-repair':{...repair,arcane:{...repair.arcane,subject:'spell-15'}}}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=know(reg.state,['fact-yardscope','fact-world1','fact-region1']);s.worldScopes.region1.terrainIntegrity=20;s.biospheres.region1.capacity=20;s.biospheres.region1.habitatMaximum=100;
 for(const target of ['refine-hearth','integrate-hearth','domain-hearth'])s=step(fill(s),target);
 reject(s,'domain-repair');s=step(s,'domain-use','attempt');s=fill(s);
 if(!av(s).advanced.domain.active)s=step(s,'domain-hearth');
 reject(s,'borrowed-repair');const stale=structuredClone(s);stale.time=stale.arcane.a.advanced.domain.until;reject(stale,'domain-repair');
 const unknown=structuredClone(s);unknown.actors.a.knowledge=unknown.actors.a.knowledge.filter(k=>k!=='fact-region1');reject(unknown,'domain-repair');
 const poor=structuredClone(s);poor.actors.a.mana=0;reject(poor,'domain-repair','resource');
 const designRepair={kind:'reconstruct-terrain',subject:id,expression:{scope:'region1',application:'move',manifestation:'domain'}},preview=inspectArcaneManifestation(s,'a','player',designRepair);assert.ok(preview.ready,JSON.stringify(preview));
 assert.equal(inspectArcaneManifestation(unknown,'a','player',designRepair).ready,false);assert.equal(inspectArcaneManifestation(poor,'a','player',designRepair).ready,false);assert.equal(inspectArcaneManifestation(s,'a','player',{...designRepair,expression:{...designRepair.expression,manifestation:'world'}}).ready,false);
 const req={...q(s,preview.targetId,preview.intent),inputs:preview.inputs},out=resolve(s,req,'player');assert.equal(out.result.success,true,JSON.stringify(out.result));assert.ok(terrainCondition(out.state,'region1')>20);
 assert.equal(out.result.arcaneCultivation.terrainEffect.manifestation,'domain');assert.equal(out.result.manaDelta,-4*av(s).spells[id].mu);assert.equal(out.state.arcane.a.circle,15);assert.equal(out.state.arcane.a.apex,undefined);assert.deepEqual(out.state.biospheres,s.biospheres);assert.deepEqual(resolve(out.state,req,'player'),out);validate(out.state);
 const expired=structuredClone(out.state);expired.time=expired.arcane.a.advanced.domain.until;assert.equal(terrainCondition(expired,'region1'),terrainCondition(out.state,'region1'));validate(expired);
});

test('a personally forged conditional move law pays to protect actual regional terrain only on matching hostile pressure',async()=>{
 const {inspectOriginalFormula,inspectArcaneManifestation}=await import('./engine.mjs');const {applyMartialTerrain}=await import('./combat.mjs');const {protectPersonalTerrain}=await import('./arcane-apex.mjs');
 let s=apexReady(19,currentApexSetup());s=step(fill(s),'study-vigor');s=fill(s);
 const draft=inspectOriginalFormula(s,'a','player',{name:'Stone Remembers',components:s.arcaneSpells['spell-19'].components.map(k=>k==='light'?'vigor':k)});assert.ok(draft.ready,JSON.stringify(draft));const made=resolve(s,{...q(s,draft.targetId,draft.intent),inputs:draft.inputs},'player');assert.equal(made.result.success,true,JSON.stringify(made.result));s=made.state;const id=draft.spellId;
 while(s.arcane.a.spells[id].practice<av(s).spells[id].requiredPractice)s=step(fill(s),id+'-practice');s=step(fill(s),id+'-prove');
 const entity=(kind,name)=>({kind,name,summary:name,links:[]}),fact=entityId=>({entityId,text:'Surveyed geography',kind:'fact',discovery:'narrative'});
 const use={...structuredClone(s.targets['cast-19']),progress:0,context:{...structuredClone(s.targets['cast-19'].context),uses:1},arcaneUse:{spell:id,application:'move',manifestation:'personal'}};
 const reg=gm(s,{entities:{world1:entity('world','First world'),region1:entity('region','First region')},facts:{'fact-yardscope':fact('yard'),'fact-world1':fact('world1'),'fact-region1':fact('region1')},worldScopes:{yard:{kind:'realm',fact:'fact-yardscope',resistance:0},world1:{kind:'world',parent:'yard',fact:'fact-world1',resistance:0},region1:{kind:'region',parent:'world1',fact:'fact-region1',resistance:0,locations:['yard']}},biospheres:{region1:{capacity:100,populations:{}}},targets:{'refine-law':t('refine-spell',{subject:id}),'integrate-law':t('integrate-circuit',{subject:id}),'conditional-law':t('forge-personal-law',{subject:id,application:'move',condition:{region:'region1',minimumPressure:20}}),'demonstrate-law':use}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=know(reg.state,['fact-yardscope','fact-world1','fact-region1']);for(const k of ['refine-law','integrate-law'])s=step(fill(s),k);s=renewWorld(fill(s));
 const design={kind:'forge-personal-law',subject:id,expression:{application:'move',condition:{region:'region1',minimumPressure:20}}};
 const before=JSON.stringify(s),preview=inspectArcaneManifestation(s,'a','player',design);assert.ok(preview.ready,JSON.stringify(preview));assert.equal(JSON.stringify(s),before);
 const unknown=structuredClone(s);unknown.actors.a.knowledge=unknown.actors.a.knowledge.filter(k=>k!=='fact-region1');assert.equal(inspectArcaneManifestation(unknown,'a','player',design).ready,false);
 assert.equal(inspectArcaneManifestation(s,'a','player',{...design,expression:{...design.expression,cost:0}}).ready,false);
 const request={...q(s,preview.targetId,preview.intent),inputs:preview.inputs},forged=resolve(s,request,'player');assert.ok(forged.result.success,JSON.stringify(forged.result));assert.equal(forged.state.actors.a.mana,s.actors.a.mana-preview.manaCost);assert.deepEqual(resolve(forged.state,request,'player'),forged);s=fill(forged.state);
 assert.equal(protectPersonalTerrain(s,'other','region1',50,'kinetic').amount,50);s=step(s,'demonstrate-law','attempt');s=fill(s);
 const impact=(n,output,attacker='other')=>applyMartialTerrain(n,attacker,{scope:'region1',regions:['region1'],output});
 const quiet=structuredClone(s),mana=quiet.actors.a.mana;assert.equal(impact(quiet,1000).defences.length,0);assert.equal(quiet.actors.a.mana,mana);assert.equal(quiet.worldScopes.region1.terrainIntegrity,90);
 const other=structuredClone(s);assert.equal(protectPersonalTerrain(other,'other','region1',50,'magical').amount,50);assert.equal(protectPersonalTerrain(other,'a','region1',50,'kinetic').amount,50);assert.equal(other.actors.a.mana,s.actors.a.mana);
 const contested=structuredClone(s),r=impact(contested,5000);assert.equal(r.defences[0].personalLaw,id);assert.equal(r.defences[0].absorbed,40);assert.equal(contested.actors.a.mana,s.actors.a.mana-400);assert.equal(contested.worldScopes.region1.terrainIntegrity,90);assert.deepEqual(contested.biospheres,s.biospheres);
 const dry=structuredClone(s);dry.actors.a.mana=30;const partial=impact(dry,5000);assert.equal(partial.defences[0].absorbed,3);assert.equal(dry.actors.a.mana,0);assert.equal(dry.worldScopes.region1.terrainIntegrity,53);
 const expired=structuredClone(s);expired.time=expired.arcane.a.apex.world.until;assert.equal(impact(expired,5000).defences.length,0);assert.equal(expired.worldScopes.region1.terrainIntegrity,50);validate(contested);
});


test('personal Arcane Confluence and Lattice Domain retain separate funded architecture and actual member proofs',async()=>{
 const {advancedConfig,prepareAdvanced,applyAdvanced,advancedUse,recordAdvancedUse,validateAdvancedState,validateAdvancedTarget,advancedView}=await import('./arcane-advanced.mjs');
 const one='original-spell-one',two='original-spell-two',other='original-spell-other',child='original-spell-child';
 const l={refinementLaw:{},advanced:advancedConfig(),principles:{fire:{kind:'essence'},wind:{kind:'essence'},light:{kind:'essence'},water:{kind:'essence'}}};
 const formula=(id,components,applications,extra={})=>({law:'ac',manual:'fact-'+id,components,applications,complexity:16,mu:7,...extra});
 const spells={[one]:formula(one,['fire'],['heat']),[two]:formula(two,['fire','wind'],['heat','move']),[other]:formula(other,['water'],['cool']),[child]:formula(child,['fire','light'],['heat','illuminate'],{evolves:one})};
 const ids=Object.keys(spells),metrics=(_l,p)=>p;
 const m={law:'ac',circle:14,open:['formation-13','formation-15'],spells:Object.fromEntries(ids.map(k=>[k,{proven:true}])),middle:{refined:ids},advanced:{integrated:ids}};
 const s={time:100,embodiedAscension:true,actors:{a:{location:'yard',knowledge:ids.map(k=>spells[k].manual)}},arcane:{a:m},arcaneSpells:spells,world:{entities:Object.fromEntries(ids.map(k=>[k,{links:[{kind:'actor',id:'a'}]}]))}};
 const d=m.advanced,target=(kind,subject,expression)=>({law:'ac',kind,subject,expression,seconds:2,dc:1}),prepare=p=>prepareAdvanced(s,'a',l,m,p,metrics);
 const activate=p=>{validateAdvancedTarget(s,l,p);assert.equal(prepare(p).cost,l.advanced[p.kind==='raise-domain'?'domainCost':'releaseCost']+7+(p.expression.secondary?7:0));applyAdvanced(s,'a',l,m,p);};
 const cast=(id,application,manifestation)=>advancedUse(s,'a',l,m,spells[id],{spell:id,application,manifestation},2,{cost:7,modifier:0},metrics);
 const mantle=target('raise-release',one,{mode:'mantle'}),evolved=target('raise-release',child,{mode:'confluence',secondary:two,evolves:one});
 activate(mantle);assert.equal(prepare(evolved).reason,'arcane-capability');assert.deepEqual(d.personalReleases[one].witnessed,[]);
 let u=cast(one,'heat','release');assert.equal(u.personalRelease,one);recordAdvancedUse(s,l,m,{...u,spell:one},metrics);s.time=d.release.until;
 activate(evolved);assert.equal(d.personalReleases[child].mobile,true);assert.equal(prepare(evolved).reason,'arcane-capability');
 s.actors.a.location='elsewhere';assert.equal(advancedView(s,'a',m).advanced.release.active,true);assert.equal(cast(other,'cool','release').reason,'arcane-capability');
 for(const [id,application] of [[child,'illuminate'],[two,'move']]){u=cast(id,application,'release');assert.equal(u.personalRelease,child);recordAdvancedUse(s,l,m,{...u,spell:id,field:true},metrics);}
 assert.deepEqual(d.personalReleases[child].witnessed,[child,two]);assert.equal(m.circle,14);
 const lattice=target('raise-domain',one,{mode:'lattice',secondary:two});
 assert.equal(prepare(target('raise-domain',one,{mode:'lattice',secondary:other})).reason,'arcane-capability');
 activate(lattice);assert.deepEqual(d.personalDomains[one].witnessed,[]);assert.equal(cast(other,'cool','domain').reason,'arcane-capability');
 u=cast(two,'move','domain');assert.equal(u.personalDomain,one);assert.equal(u.cost,6);recordAdvancedUse(s,l,m,{...u,spell:two},metrics);assert.deepEqual(d.personalDomains[one].witnessed,[two]);
 u=cast(one,'heat','domain');recordAdvancedUse(s,l,m,{...u,spell:one},metrics);assert.deepEqual(d.personalDomains[one].witnessed,[two,one]);
 validateAdvancedState(s,'a',l,m,metrics);s.actors.a.location='yard';assert.equal(cast(two,'move','domain').reason,'arcane-capability');assert.equal(prepare(lattice).reason,'arcane-capability');assert.equal(advancedView(s,'a',m).advanced.release.active,true);
 s.time=d.domain.until;assert.equal(advancedView(s,'a',m).advanced.domain.active,false);assert.deepEqual(d.personalDomains[one].witnessed,[two,one]);validateAdvancedState(s,'a',l,m,metrics);
 const attach=(id,parent,form)=>target('develop-application',id,{mode:'application',parent,form});
 const extend=attach(child,one,'domain');validateAdvancedTarget(s,l,extend);assert.equal(prepare(attach(other,one,'domain')).reason,'arcane-capability');assert.equal(prepare(attach(two,one,'domain')).reason,'arcane-capability');
 assert.equal(prepare(extend).cost,l.advanced.integrationCost);const oldExpiry=d.domain.until;applyAdvanced(s,'a',l,m,extend);assert.equal(d.domain.until,oldExpiry);assert.equal(prepare(extend).reason,'arcane-capability');assert.deepEqual(d.personalDomains[one].applications,[child]);assert.equal(cast(child,'illuminate','domain').reason,'arcane-capability');
 const {expression:ignored,...ordinaryLattice}=lattice;assert.equal(prepare(ordinaryLattice).cost,prepare(lattice).cost);applyAdvanced(s,'a',l,m,ordinaryLattice);assert.equal(d.domain.signature,one);u=cast(child,'illuminate','domain');assert.equal(u.personalDomain,one);recordAdvancedUse(s,l,m,{...u,spell:child},metrics);assert.deepEqual(d.personalDomains[one].witnessed,[two,one,child]);validateAdvancedState(s,'a',l,m,metrics);
 // A generic reactivation of an already learned mobile Confluence must
 // retain its secondary formula and never fall back to a generic Release.
 s.time=Math.max(s.time,d.release.until);const {expression:unused,...ordinaryConfluence}=evolved;
 assert.equal(prepare(ordinaryConfluence).cost,prepare(evolved).cost);assert.equal(prepare(ordinaryConfluence).cost,l.advanced.releaseCost+14);
 applyAdvanced(s,'a',l,m,ordinaryConfluence);assert.equal(d.release.signature,child);assert.equal(d.personalReleases[child].mobile,true);
 s.actors.a.location='far-shore';assert.equal(cast(two,'move','release').personalRelease,child);assert.equal(cast(other,'cool','release').reason,'arcane-capability');validateAdvancedState(s,'a',l,m,metrics);
 // Re-expression retains the prior secondary as a compatible member.
 s.time=d.release.until;s.actors.a.location='yard';
 const transform={...target('evolve-release',child,{mode:'mantle',evolves:one}),seconds:8};
 validateAdvancedTarget(s,l,transform);assert.equal(prepare(transform).cost,l.advanced.releaseCost+7+l.advanced.integrationCost);
 applyAdvanced(s,'a',l,m,transform);assert.equal(d.personalReleases[child].mode,'mantle');assert.equal(d.personalReleases[child].evolves,one);assert.deepEqual(d.personalReleases[child].applications,[two]);assert.deepEqual(d.personalReleases[child].witnessed,[child,two]);
 assert.equal(cast(two,'move','release').personalRelease,child);validateAdvancedState(s,'a',l,m,metrics);
 const invalid=structuredClone(s);invalid.arcane.a.advanced.personalDomains[one].applications.push(other);assert.throws(()=>validateAdvancedState(invalid,'a',l,invalid.arcane.a,metrics),/invalid personal Domain/);
});


test('an original Lattice Domain is actually raised, funded and witnessed through both personal formulas in the shared resolver',async()=>{
 const {inspectOriginalFormula,inspectSpellApplication,inspectArcaneManifestation}=await import('./engine.mjs');
 const inherited='infinite-astral-mana-heart';let s=advancedReady(15,currentApexSetup(evolutionSetup(inherited)));s=step(advancedProof(s,15),'circle-15');s=step(fill(s),'study-vigor');s=fill(s);
 const screenPeerBody=structuredClone(s.actors.a),screenPeerArcane=structuredClone(s.arcane.a);
 const base=s.arcaneSpells['spell-15'].components;
 const create=(name,components)=>{
  const p=inspectOriginalFormula(s,'a','player',{name,components});assert.ok(p.ready,JSON.stringify(p));
  const request={...q(s,p.targetId,p.intent),inputs:p.inputs},out=resolve(s,request,'player');assert.equal(out.result.success,true,JSON.stringify(out.result));assert.deepEqual(resolve(out.state,request,'player'),out);s=out.state;
  const id=p.spellId;while(s.arcane.a.spells[id].practice<av(s).spells[id].requiredPractice)s=step(fill(s),id+'-practice');s=step(fill(s),id+'-prove');s=fill(s);return id;
 };
 const one=create('Heart of the Ember Citadel',base.map(k=>k==='light'?'vigor':k)),two=create('Lantern of the Ember Citadel',base.map(k=>k==='motion'?'vigor':k));
 const task=(spell,application)=>({...structuredClone(s.targets['cast-15']),progress:0,context:{...structuredClone(s.targets['cast-15'].context),uses:1},arcaneUse:{spell,application,manifestation:'domain'}});
 const reg=gm(s,{targets:{'refine-lattice-one':t('refine-spell',{subject:one}),'integrate-lattice-one':t('integrate-circuit',{subject:one}),'refine-lattice-two':t('refine-spell',{subject:two}),'integrate-lattice-two':t('integrate-circuit',{subject:two}),'lattice-domain':t('raise-domain',{subject:one,expression:{mode:'lattice',secondary:two}}),'lattice-heat':task(one,'heat'),'lattice-light':task(two,'illuminate'),'lattice-foreign':task('spell-15','heat')}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;reject(s,'lattice-domain');
 const design={kind:'raise-domain',subject:one,expression:{mode:'lattice',secondary:two}};
 assert.equal(inspectArcaneManifestation(s,'a','player',design).ready,false);
 for(const k of ['refine-lattice-one','integrate-lattice-one','refine-lattice-two','integrate-lattice-two'])s=step(fill(s),k);
 if(av(s).advanced.domain.active)s.time=s.arcane.a.advanced.domain.until;s=fill(s);
 const before=s.actors.a.mana,initial=JSON.stringify(s),preview=inspectArcaneManifestation(s,'a','player',design);
 assert.ok(preview.ready,JSON.stringify(preview));assert.equal(JSON.stringify(s),initial);assert.equal(s.targets[preview.targetId],undefined);
 assert.equal(inspectArcaneManifestation(s,'a','player',{...design,manaCost:0}).ready,false);
 assert.equal(inspectArcaneManifestation(s,'a','player',{...design,expression:{mode:'lattice',secondary:one}}).ready,false);
 const snapshot={text:JSON.stringify(s),revision:'fixture'};
 const {inspectManifestation}=await import('./gameplay.mjs');assert.deepEqual(inspectManifestation(snapshot,s.campaignId,'player','a',design),preview);
 const activation={...q(s,preview.targetId,preview.intent),inputs:preview.inputs};
 const tampered={...activation,inputs:{arcaneExpression:{...design,expression:{mode:'lattice',secondary:'spell-15'}}}};
 assert.equal(resolve(s,tampered,'player').result.status,'rejected');
 const raised=resolve(s,activation,'player');assert.equal(raised.result.success,true,JSON.stringify(raised.result));
 assert.equal(raised.state.actors.a.mana,before-s.arcaneLaws.ac.advanced.domainCost-av(s).spells[one].mu-av(s).spells[two].mu);
 assert.deepEqual(resolve(raised.state,activation,'player'),raised);s=raised.state;assert.deepEqual(av(s).advanced.personalDomains[one].witnessed,[]);reject(s,'lattice-domain');
 assert.equal(resolve(s,q(s,preview.targetId),'player').result.reason,'manifestation-design-capability');
 assert.equal(inspectSpellApplication(s,'a','player','lattice-foreign','spell-15').ready,false);
 const refinement=(form,focus)=>({kind:'mature-manifestation',subject:one,expression:{form,focus}});
 assert.equal(inspectArcaneManifestation(s,'a','player',refinement('domain','endurance')).ready,false);
 for(const [target,spell] of [['lattice-heat',one],['lattice-light',two]]){
  const p=inspectSpellApplication(s,'a','player',target,spell);assert.ok(p.ready,JSON.stringify(p));const request={...q(s,p.targetId,p.intent),inputs:p.inputs},out=resolve(s,request,'player');assert.equal(out.result.success,true,JSON.stringify(out.result));assert.equal(out.result.spellUse.personalDomain,one);assert.equal(out.state.actors.a.mana,s.actors.a.mana-p.manaCost);assert.deepEqual(resolve(out.state,request,'player'),out);s=out.state;
 }
 assert.deepEqual(av(s).advanced.personalDomains[one].witnessed,[one,two]);assert.equal(s.arcane.a.circle,15);validate(s);
 // Refine one acquired architecture without changing its identity, active
 // duration, existing witnesses or either inherited or ordinary proof.
 const refine=(state,form,focus)=>{
  const design=refinement(form,focus),n=fill(state),before=n.arcane.a.advanced[form].until;
  const preview=inspectArcaneManifestation(n,'a','player',design);assert.ok(preview.ready,JSON.stringify(preview));
  assert.ok(nativeProgressionOptions(n,'a','player').some(x=>x.kind==='mature-manifestation'&&x.subject===one&&x.expression?.form===form&&x.expression.focus===focus));
  const req={...q(n,preview.targetId,preview.intent),inputs:preview.inputs},out=resolve(n,req,'player');assert.ok(out.result.success,JSON.stringify(out.result));
  assert.deepEqual(out.result.arcaneCultivation.maturedManifestation,{foundation:one,name:n.arcaneSpells[one].name,form,focus});
  assert.equal(out.result.manaDelta,-preview.manaCost);assert.equal(out.state.arcane.a.advanced[form].until,before);assert.deepEqual(resolve(out.state,req,'player'),out);assert.equal(inspectArcaneManifestation(out.state,'a','player',design).ready,false);validate(out.state);return out.state;
 };
 {
  let n=refine(s,'domain','endurance');n=refine(n,'domain','efficiency');
  assert.deepEqual(n.arcane.a.advanced.personalDomains[one].witnessed,[one,two]);assert.deepEqual(n.arcane.a.advanced.personalDomains[one].maturation,['endurance','efficiency']);
  // The inheritance is genuinely present before ignition; awakening and
  // both stages still consume their own existing native resources.
  n=fill(evolveBoth(evolutionTargets(n,inherited)));
  n.time=Math.max(n.time,n.arcane.a.advanced.domain.until);n=fill(n);
  const p=inspectArcaneManifestation(n,'a','player',design);assert.ok(p.ready,JSON.stringify(p));const law=n.arcaneLaws.ac.advanced;
  assert.equal(p.manaCost,Math.ceil((law.domainCost+av(n).spells[one].mu+av(n).spells[two].mu)*3/4));
  const req={...q(n,p.targetId,p.intent),inputs:p.inputs},raised=resolve(n,req,'player');assert.ok(raised.result.success,JSON.stringify(raised.result));n=raised.state;
  const duration=Math.floor(law.domainDuration*3/2),expiry=n.arcane.a.advanced.domain.until;assert.equal(expiry-n.time,duration);validate(n);
  // Renewal during the first few seconds must use the matured ceiling
  // instead of treating a remaining interval beyond the old cap as illegal.
  n.time+=5;const renewal=nativeProgressionOptions(n,'a','player').find(x=>x.kind==='renew-manifestation'&&x.subject==='domain');assert.ok(renewal,JSON.stringify(nativeProgressionOptions(n,'a','player')));
  const renew=q(n,renewal.targetId),out=resolve(n,renew,'player');assert.ok(out.result.success,JSON.stringify(out.result));
  assert.equal(out.result.manaDelta,-8);assert.equal(out.state.arcane.a.advanced.domain.until,Math.min(out.state.time+duration,expiry+30));assert.ok(out.state.arcane.a.advanced.domain.until>expiry);
  assert.deepEqual(out.state.arcane.a.advanced.personalDomains[one],n.arcane.a.advanced.personalDomains[one]);assert.deepEqual(resolve(out.state,renew,'player'),out);validate(out.state);
 }
 // A combat-trained practitioner can spend a peaceful turn refining
 // their own witnessed manifestation rather than waiting for a scripted goal.
 {
  const npc=fill(structuredClone(s));npc.actors.a.controller='world';npc.actors.a.agency={personality:{ambition:100,diligence:100,caution:20,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true};
  const expiry=npc.arcane.a.advanced.domain.until,before=npc.actors.a.mana;
  const request=nextNpcTurn(npc,'world');assert.ok(request,'Peaceful practitioner has no selected growth action');assert.equal(request.actorId,'a');
  const out=resolve(npc,request,'world');assert.ok(out.result.success,JSON.stringify(out.result));
  assert.equal(out.result.arcaneCultivation.kind,'mature-manifestation');assert.equal(out.result.arcaneCultivation.maturedManifestation.form,'domain');assert.equal(out.result.arcaneCultivation.maturedManifestation.foundation,one);
  assert.equal(out.state.actors.a.mana,before-npc.arcaneLaws.ac.advanced.integrationCost-av(s).spells[one].mu);assert.equal(out.state.arcane.a.advanced.domain.until,expiry);
  assert.deepEqual(out.state.arcane.a.advanced.personalDomains[one].witnessed,[one,two]);assert.equal(out.state.arcane.a.advanced.personalDomains[one].maturation.length,1);assert.deepEqual(resolve(out.state,request,'world'),out);validate(out.state);
 }
 // Dismissal is an actual paid action; the witnessed personal architecture
 // remains available for re-expression, even if its first activation was composed.
 {
  const choice=nativeProgressionOptions(s,'a','player').find(x=>x.kind==='dismiss-domain'&&x.subject===one);assert.ok(choice);
  const before=structuredClone(s.arcane.a.advanced.personalDomains),request=q(s,choice.targetId),out=resolve(s,request,'player');assert.ok(out.result.success,JSON.stringify(out.result));assert.equal(out.state.arcane.a.advanced.domain.until,out.state.time);
  assert.equal(out.state.actors.a.mana,s.actors.a.mana-2);assert.deepEqual(out.state.arcane.a.advanced.personalDomains,before);assert.deepEqual(resolve(out.state,request,'player'),out);validate(out.state);
  const n=fill(out.state),preview=inspectArcaneManifestation(n,'a','player',design);assert.ok(preview.ready,JSON.stringify(preview));
  const restored=resolve(n,{...q(n,preview.targetId,preview.intent),inputs:preview.inputs},'player');assert.ok(restored.result.success,JSON.stringify(restored.result));assert.deepEqual(restored.state.arcane.a.advanced.personalDomains,before);validate(restored.state);
 }
 // A mature personally authored light-bearing Domain develops a real
 // refracting boundary, not another generic resistance multiplier.
 {
  const {refractDomainContact}=await import('./arcane-advanced.mjs');
  let screen=structuredClone(s);screen.actors.a.combatCoordinates={location:'yard',x:0,y:0};
  screen.actors.b={controller:'defender',location:'yard',mana:10,attribute:10,proficiency:0,knowledge:[],living:ordinaryHuman('Known rival'),combatCoordinates:{location:'yard',x:20,y:0}};
  screen.actors.c={...structuredClone(screen.actors.b),controller:'friend',living:ordinaryHuman('Protected resident'),combatCoordinates:{location:'yard',x:-10,y:0}};
  screen.world.entities.c={kind:'person',name:'Protected resident',summary:'Local resident',links:[{kind:'actor',id:'c'}],revision:screen.revision};
  const expression={name:'Glass Orchard',appearance:'A translucent wall of suspended prismatic leaves',from:{x:5,y:-8},to:{x:5,y:8}};
  const reg=gm(screen,{targets:{'glass-orchard':t('develop-domain-screen',{subject:one,seconds:6,expression})}});assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));screen=reg.state;
  const remaining=screen.arcane.a.advanced.domain.until;
  const old=screen.actors.a.mana,screenDesign={kind:'develop-domain-screen',subject:one,expression};
  const beforeDesign=JSON.stringify(screen),p=inspectArcaneManifestation(screen,'a','player',screenDesign);assert.ok(p.ready,JSON.stringify(p));assert.equal(JSON.stringify(screen),beforeDesign);
  const screenRequest={...q(screen,p.targetId,p.intent),inputs:p.inputs},deployed=resolve(screen,screenRequest,'player');assert.ok(deployed.result.success,JSON.stringify(deployed.result));assert.deepEqual(resolve(deployed.state,screenRequest,'player'),deployed);screen=deployed.state;
  assert.equal(screen.actors.a.mana,old-screen.arcaneLaws.ac.advanced.integrationCost-av(screen).spells[one].mu);assert.equal(screen.arcane.a.advanced.domain.until,remaining);reject(screen,'glass-orchard');
  const impact={onSuccess:{damage:100,damageKind:'magical'}},mana=screen.actors.a.mana;
  const result=refractDomainContact(screen,'b','c',null,impact);assert.equal(result.physical.onSuccess.damage,60);assert.equal(result.screens[0].absorbed,40);assert.equal(screen.actors.a.mana,mana-80);assert.equal(screen.arcane.a.advanced.personalDomains[one].screen.contacts,1);
  const mastered=refractDomainContact(screen,'b','c',null,impact);assert.equal(mastered.physical.onSuccess.damage,40);assert.equal(screen.arcane.a.advanced.personalDomains[one].screen.contacts,2);
  const around=structuredClone(screen);around.actors.b.combatCoordinates.y=50;assert.deepEqual(refractDomainContact(around,'b','c',null,impact),{physical:impact});
  assert.deepEqual(refractDomainContact(screen,'a','c',null,impact),{physical:impact});
  const dry=structuredClone(screen);dry.actors.a.mana=10;assert.equal(refractDomainContact(dry,'b','c',null,impact).physical.onSuccess.damage,95);assert.equal(dry.actors.a.mana,0);
  const mundane={onSuccess:{damage:100,damageKind:'kinetic'}};assert.deepEqual(refractDomainContact(screen,'b','c',null,mundane),{physical:mundane});
  const dead=structuredClone(screen);dead.actors.a.living.health.hp=0;assert.deepEqual(refractDomainContact(dead,'b','c',null,impact),{physical:impact});
  const stale=structuredClone(screen);stale.time=remaining+1;assert.deepEqual(refractDomainContact(stale,'b','c',null,impact),{physical:impact});validate(screen);
  // An experienced screen is fixed until its owner pays to redeploy.
  // A fresh copy of the untested design cannot be moved mid-expression.
  {
   let moved=structuredClone(screen);moved.actors.a.combatCoordinates.x=2;
   const untouched=structuredClone(moved);untouched.arcane.a.advanced.personalDomains[one].screen.contacts=0;
   assert.equal(inspectArcaneManifestation(untouched,'a','player',screenDesign).ready,false);
   moved=fill(moved);const history=structuredClone(moved.arcane.a.advanced.personalDomains),until=moved.arcane.a.advanced.domain.until;
   const option=nativeProgressionOptions(moved,'a','player').find(x=>x.kind===screenDesign.kind&&x.subject===one);assert.ok(option,JSON.stringify(nativeProgressionOptions(moved,'a','player')));
   const plan=inspectArcaneManifestation(moved,'a','player',screenDesign);assert.ok(plan.ready,JSON.stringify(plan));assert.equal(plan.manaCost,moved.arcaneLaws.ac.advanced.integrationCost+av(moved).spells[one].mu);
   const different={...screenDesign,expression:{...expression,to:{x:5,y:9}}};assert.equal(inspectArcaneManifestation(moved,'a','player',different).ready,false);
   const dry=structuredClone(moved);dry.actors.a.mana=plan.manaCost-1;assert.equal(inspectArcaneManifestation(dry,'a','player',screenDesign).ready,false);
   const late=structuredClone(moved);late.time=until-5;assert.equal(inspectArcaneManifestation(late,'a','player',screenDesign).ready,false);
   const req={...q(moved,plan.targetId,plan.intent),inputs:plan.inputs},redeployed=resolve(moved,req,'player');assert.ok(redeployed.result.success,JSON.stringify(redeployed.result));
   assert.equal(redeployed.result.manaDelta,-plan.manaCost);assert.equal(redeployed.state.time,moved.time+6);assert.equal(redeployed.state.arcane.a.advanced.domain.until,until);
   assert.deepEqual(redeployed.state.arcane.a.advanced.domain.screenOrigin,{x:2,y:0});assert.deepEqual(redeployed.state.arcane.a.advanced.personalDomains,history);
   assert.equal(inspectArcaneManifestation(redeployed.state,'a','player',screenDesign).ready,false);assert.deepEqual(resolve(redeployed.state,req,'player'),redeployed);validate(redeployed.state);
   const contact=structuredClone(redeployed.state);contact.actors.b.combatCoordinates.x=6;
   assert.deepEqual(refractDomainContact(contact,'b','c',null,impact),{physical:impact});
   contact.actors.b.combatCoordinates.x=8;const blocked=refractDomainContact(contact,'b','c',null,impact);assert.equal(blocked.screens[0].from.x,7);assert.equal(blocked.physical.onSuccess.damage,40);validate(contact);
  }
  // The owner can lower the boundary independently of their Domain.
  {
   const state=fill(structuredClone(screen)),history=structuredClone(state.arcane.a.advanced.personalDomains);
   const option=nativeProgressionOptions(state,'a','player').find(x=>x.kind==='lower-domain-screen'&&x.subject===one);assert.ok(option);assert.equal(option.manaCost,2);
   const request=q(state,option.targetId),out=resolve(state,request,'player');assert.ok(out.result.success,JSON.stringify(out.result));
   assert.equal(out.result.manaDelta,-2);assert.equal(out.state.time,state.time+3);assert.deepEqual(out.result.arcaneCultivation.loweredDomainScreen,{foundation:one});
   assert.equal(out.state.arcane.a.advanced.domain.screenOrigin,undefined);assert.equal(out.state.arcane.a.advanced.domain.until,remaining);assert.deepEqual(out.state.arcane.a.advanced.personalDomains,history);
   assert.deepEqual(refractDomainContact(out.state,'b','c',null,impact),{physical:impact});assert.ok(!nativeProgressionOptions(out.state,'a','player').some(x=>x.kind==='lower-domain-screen'));
   assert.deepEqual(resolve(out.state,request,'player'),out);validate(out.state);
   const redeploy=nativeProgressionOptions(out.state,'a','player').find(x=>x.kind==='develop-domain-screen'&&x.subject===one);assert.ok(redeploy);
   const raised=step(out.state,redeploy.targetId);assert.equal(raised.arcane.a.advanced.domain.until,remaining);assert.deepEqual(raised.arcane.a.advanced.personalDomains,history);
   assert.equal(refractDomainContact(raised,'b','c',null,impact).physical.onSuccess.damage,40);validate(raised);
  }
  // A witnessed open plane can evolve into a one-way closed Domain:
  // external-to-internal spell contact is opposed on every actual edge.
  // The original plane must first be lowered and the new geometry paid.
  {
   let closed=fill(structuredClone(screen));
   const original=structuredClone(closed.arcane.a.advanced.personalDomains[one]),until=closed.arcane.a.advanced.domain.until;
   const expression2={...expression,name:'Orchard of the Sheltered Dawn',appearance:'A closed crown of prismatic living boughs',enclosure:[{x:-15,y:8},{x:-15,y:-8}]};
   const evolution={kind:'develop-domain-screen',subject:one,expression:expression2};
   const inspect=(state,design=evolution)=>inspectArcaneManifestation(state,'a','player',design);
   assert.equal(inspect(closed).ready,false);
   const lower=nativeProgressionOptions(closed,'a','player').find(x=>x.kind==='lower-domain-screen'&&x.subject===one);
   assert.ok(lower);closed=step(closed,lower.targetId);
   const unwitnessed=structuredClone(closed);unwitnessed.arcane.a.advanced.personalDomains[one].screen.contacts=0;
   assert.equal(inspect(unwitnessed).ready,false);
   assert.equal(inspect(closed,{...evolution,expression:{...expression2,enclosure:[{x:-15,y:-8},{x:-15,y:8}]}}).ready,false);
   assert.equal(inspect(closed,{...evolution,expression:{...expression2,from:{x:6,y:-8}}}).ready,false);
   const plan=inspect(closed);assert.ok(plan.ready,JSON.stringify(plan));assert.equal(plan.manaCost,2*closed.arcaneLaws.ac.advanced.integrationCost+4*av(closed).spells[one].mu);
   const poor=structuredClone(closed);poor.actors.a.mana=plan.manaCost-1;assert.equal(inspect(poor).ready,false);
   const request={...q(closed,plan.targetId,plan.intent),inputs:plan.inputs},formed=resolve(closed,request,'player');assert.ok(formed.result.success,JSON.stringify(formed.result));assert.equal(formed.result.manaDelta,-plan.manaCost);assert.deepEqual(resolve(formed.state,request,'player'),formed);closed=formed.state;
   const learned=closed.arcane.a.advanced.personalDomains[one];assert.deepEqual(learned.witnessed,original.witnessed);assert.equal(learned.screen.contacts,original.screen.contacts);assert.deepEqual(learned.screen.enclosure,expression2.enclosure);
   assert.equal(closed.arcane.a.advanced.domain.until,until);
   closed.actors.a.mana=av(closed).capacity;
   const east=refractDomainContact(closed,'b','c',null,impact);assert.equal(east.physical.onSuccess.damage,40);assert.equal(east.screens[0].boundary,'ingress');assert.equal(east.screens[0].from.x,5);
   closed.actors.b.combatCoordinates={location:'yard',x:-25,y:0};
   const west=refractDomainContact(closed,'b','c',null,impact);assert.equal(west.physical.onSuccess.damage,40);assert.equal(west.screens[0].from.x,-15);
   assert.deepEqual(refractDomainContact(closed,'c','b',null,impact),{physical:impact});
   closed.actors.b.combatCoordinates={location:'yard',x:-5,y:2};assert.deepEqual(refractDomainContact(closed,'b','c',null,impact),{physical:impact});
   closed.actors.b.combatCoordinates={location:'yard',x:20,y:0};closed.actors.c.combatCoordinates={location:'yard',x:-25,y:0};
   assert.deepEqual(refractDomainContact(closed,'b','c',null,impact),{physical:impact});
   closed.actors.c.combatCoordinates={location:'yard',x:-10,y:0};
   let counter=structuredClone(closed);
   counter.actors.b={...structuredClone(screenPeerBody),controller:'defender',combatCoordinates:{location:'yard',x:-20,y:0}};counter.arcane.b=structuredClone(screenPeerArcane);
   counter.world.entities.screenCaster={kind:'person',name:'Known screen caster',summary:'Local arcanist',links:[{kind:'actor',id:'a'}],revision:counter.revision};
   counter.world.facts['fact-screen-caster']={entityId:'screenCaster',kind:'fact',text:'Known screen caster',discovery:'narrative',revision:counter.revision};
   counter.actors.b.knowledge=[...new Set([...counter.actors.b.knowledge,'fact-screen-caster',counter.arcaneSpells[one].manual])];
   const sever={kind:'sever-domain-screen',subject:'spell-15',expression:{owner:'a',foundation:one,point:{x:-15,y:0}}};
   const cutPlan=inspectArcaneManifestation(counter,'b','defender',sever);assert.ok(cutPlan.ready,JSON.stringify(cutPlan));
   const cutRequest={...q(counter,cutPlan.targetId,cutPlan.intent),actorId:'b',inputs:cutPlan.inputs},cut=resolve(counter,cutRequest,'defender');assert.ok(cut.result.success,JSON.stringify(cut.result));assert.equal(cut.result.manaDelta,-cutPlan.manaCost);assert.deepEqual(resolve(cut.state,cutRequest,'defender'),cut);
   assert.equal(cut.state.arcane.a.advanced.domain.screenOrigin,undefined);assert.equal(cut.state.arcane.a.advanced.domain.until,until);assert.deepEqual(cut.state.arcane.a.advanced.personalDomains[one],closed.arcane.a.advanced.personalDomains[one]);
   const reweave=nativeProgressionOptions(cut.state,'a','player').find(x=>x.kind==='develop-domain-screen'&&x.subject===one);assert.ok(reweave);assert.deepEqual(reweave.expression,expression2);
   const restored=step(cut.state,reweave.targetId);assert.equal(restored.arcane.a.advanced.domain.until,until);assert.deepEqual(restored.arcane.a.advanced.personalDomains[one],closed.arcane.a.advanced.personalDomains[one]);validate(restored);
  }
  screen.time=remaining;screen=step(fill(screen),'lattice-domain');assert.equal(screen.arcane.a.advanced.domain.screenOrigin,undefined);assert.equal(screen.arcane.a.advanced.personalDomains[one].screen.contacts,2);
  screen=step(screen,'glass-orchard');assert.equal(refractDomainContact(screen,'b','c',null,impact).physical.onSuccess.damage,40);validate(screen);
  // An independently attained mage can disrupt the boundary through a
  // known, paid light-shaping formula without cancelling the whole Domain.
  const {prepareArcane}=await import('./arcane.mjs');
  let counter=structuredClone(screen);
  counter.actors.b={...structuredClone(screenPeerBody),controller:'defender',combatCoordinates:{location:'yard',x:20,y:0}};counter.arcane.b=structuredClone(screenPeerArcane);
  counter.world.entities.screenCaster={kind:'person',name:'Known screen caster',summary:'Local arcanist',links:[{kind:'actor',id:'a'}],revision:counter.revision};
  counter.world.facts['fact-screen-caster']={entityId:'screenCaster',kind:'fact',text:'Known screen caster',discovery:'narrative',revision:counter.revision};
  counter.actors.b.knowledge=[...new Set([...counter.actors.b.knowledge,'fact-screen-caster',counter.arcaneSpells[one].manual])];
  const target=t('sever-domain-screen',{subject:'spell-15',seconds:6,expression:{owner:'a',foundation:one,point:{x:5,y:0}}});
  const registered=gm(counter,{targets:{'sever-screen':target}});assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));counter=registered.state;
  const req={...q(counter,'sever-screen'),actorId:'b'},plan=prepareArcane(counter,req,target);assert.ok(!plan.reason,JSON.stringify(plan));assert.equal(plan.action.dc,target.arcane.dc+18);
  const unseen=structuredClone(counter);unseen.actors.b.knowledge=unseen.actors.b.knowledge.filter(k=>k!==counter.arcaneSpells[one].manual);assert.equal(prepareArcane(unseen,req,target).reason,'arcane-capability');
  const off=structuredClone(target);off.arcane.expression.point.x++;assert.equal(prepareArcane(counter,req,off).reason,'arcane-capability');
  const poor=structuredClone(counter);poor.actors.b.mana=plan.action.cost-1;assert.equal(resolve(poor,req,'defender').result.reason,'resource');
  const known=structuredClone(counter.arcane.a.advanced.personalDomains),oldMana=counter.actors.a.mana,peerMana=counter.actors.b.mana,until=counter.arcane.a.advanced.domain.until;
  const outcome=resolve(counter,req,'defender');assert.equal(outcome.result.success,true,JSON.stringify(outcome.result));counter=outcome.state;
  assert.equal(counter.actors.b.mana,peerMana-plan.action.cost);assert.equal(counter.actors.a.mana,oldMana);
  assert.equal(counter.arcane.a.advanced.domain.until,until);assert.equal(counter.arcane.a.advanced.domain.screenOrigin,undefined);assert.deepEqual(counter.arcane.a.advanced.personalDomains,known);
  assert.deepEqual(outcome.result.arcaneCultivation.severedDomainScreen,{owner:'a',foundation:one,point:{x:5,y:0}});
  assert.deepEqual(resolve(counter,req,'defender'),outcome);assert.deepEqual(refractDomainContact(counter,'b','c',null,impact),{physical:impact});assert.equal(prepareArcane(counter,req,target).reason,'arcane-capability');
  counter=fill(counter);const reweave=nativeProgressionOptions(counter,'a','player').find(x=>x.kind==='develop-domain-screen'&&x.subject===one);assert.ok(reweave);assert.deepEqual(reweave.expression,expression);
  counter=step(counter,reweave.targetId);assert.equal(counter.arcane.a.advanced.domain.until,until);assert.equal(refractDomainContact(counter,'b','c',null,impact).physical.onSuccess.damage,40);validate(counter);
 }
 const expired=structuredClone(s);expired.time=expired.arcane.a.advanced.domain.until;assert.equal(av(expired).advanced.domain.active,false);assert.deepEqual(av(expired).advanced.personalDomains[one].witnessed,[one,two]);validate(expired);
 s=expired;
 const releaseTask=(spell,application)=>({...task(spell,application),arcaneUse:{spell,application,manifestation:'release'}});
 const more=gm(s,{targets:{'mature-release':t('raise-release',{subject:one,expression:{mode:'mantle'}}),'develop-lantern':t('develop-application',{subject:two,expression:{mode:'application',parent:one,form:'release'}}),'release-heat':releaseTask(one,'heat'),'release-light':releaseTask(two,'illuminate')}});
 assert.equal(more.result.status,'committed',JSON.stringify(more.result));s=more.state;reject(s,'develop-lantern');
 if(av(s).advanced.release.active)s.time=s.arcane.a.advanced.release.until;s=step(fill(s),'mature-release');reject(s,'develop-lantern');
 const first=inspectSpellApplication(s,'a','player','release-heat',one);assert.ok(first.ready,JSON.stringify(first));s=step(s,first.targetId,first.intent,first.inputs);
 assert.deepEqual(av(s).advanced.personalReleases[one].witnessed,[one]);
 s=fill(s);const expiry=s.arcane.a.advanced.release.until,request=q(s,'develop-lantern'),developed=resolve(s,request,'player');assert.equal(developed.result.success,true,JSON.stringify(developed.result));assert.equal(developed.result.arcaneCultivation.developedApplication.parent,one);assert.equal(developed.state.arcane.a.advanced.release.until,expiry);assert.equal(developed.state.actors.a.mana,s.actors.a.mana-s.arcaneLaws.ac.advanced.integrationCost);assert.deepEqual(resolve(developed.state,request,'player'),developed);s=developed.state;reject(s,'develop-lantern');
 assert.deepEqual(av(s).advanced.personalReleases[one].applications,[two]);
 // An active foundation also reinforces ordinary independently paid magic.
 const {prepareArcaneUse}=await import('./arcane.mjs'),{nativeOffense}=await import('./combat-offense.mjs');
 const ordinaryCast={...releaseTask(two,'illuminate'),arcaneUse:{spell:two,application:'illuminate'},combat:{kind:'strike',scaling:'native',damageKind:'magical',damage:1}};
 if(av(s).advanced.release.active)s.time=s.arcane.a.advanced.release.until;s=step(fill(s),'mature-release');
 const activePresenceState=structuredClone(s),expiredPresenceState=structuredClone(s);expiredPresenceState.time=expiredPresenceState.arcane.a.advanced.release.until;
 const beforeUse=prepareArcaneUse(expiredPresenceState,{actorId:'a'},ordinaryCast),duringUse=prepareArcaneUse(activePresenceState,{actorId:'a'},ordinaryCast);
 assert.equal(beforeUse.presence,undefined);assert.equal(duringUse.presence.foundation,one);assert.equal(duringUse.cost,beforeUse.cost);assert.equal(duringUse.presence.matched,true);assert.ok(duringUse.modifier>beforeUse.modifier);const {arcaneManifestationPresence}=await import('./arcane-advanced.mjs');const unrelated=arcaneManifestationPresence(activePresenceState,'a',activePresenceState.arcane.a,2,{components:[]});assert.equal(unrelated.matched,false);assert.ok(duringUse.presence.outputPercent>unrelated.outputPercent);
 const baselinePresence=nativeOffense(expiredPresenceState,'a',ordinaryCast,{arcaneUse:beforeUse}),reinforcedPresence=nativeOffense(activePresenceState,'a',ordinaryCast,{arcaneUse:duringUse});assert.ok(reinforcedPresence.bonus>baselinePresence.bonus);assert.ok(av(activePresenceState).advanced.activePresence);assert.equal(av(expiredPresenceState).advanced.activePresence,undefined);
 const {manifestationResistance}=await import('./combat.mjs'),{intrinsicDurability,applyIntrinsicDurability}=await import('./native-durability.mjs');const activeWard=manifestationResistance(activePresenceState,'a','magical');assert.ok(activeWard?.resistance>intrinsicDurability(activePresenceState,'a').magical);assert.equal(manifestationResistance(expiredPresenceState,'a','magical'),null);assert.equal(manifestationResistance(activePresenceState,'a','kinetic'),null);const impact={onSuccess:{damage:activeWard.resistance+1,damageKind:'magical'}},warded=applyIntrinsicDurability(activePresenceState,'a',{combatImpact:true},impact,true,activeWard);assert.equal(warded.plan.onSuccess.damage,1);assert.equal(warded.report.manifestation.foundation,one);
 const deadPresence=structuredClone(activePresenceState);deadPresence.actors.a.living.health.hp=0;assert.equal(prepareArcaneUse(deadPresence,{actorId:'a'},ordinaryCast).presence,undefined);
 if(av(s).advanced.release.active)s.time=s.arcane.a.advanced.release.until;s=step(fill(s),'mature-release');
 const light=inspectSpellApplication(s,'a','player','release-light',two);assert.ok(light.ready,JSON.stringify(light));const use=resolve(s,{...q(s,light.targetId,light.intent),inputs:light.inputs},'player');assert.equal(use.result.success,true,JSON.stringify(use.result));assert.equal(use.result.spellUse.personalRelease,one);assert.equal(use.state.actors.a.mana,s.actors.a.mana-light.manaCost);assert.deepEqual(av(use.state).advanced.personalReleases[one].witnessed,[one,two]);validate(use.state);
 {
  let n=refine(use.state,'release','efficiency');n=refine(n,'release','endurance');n.time=Math.max(n.time,n.arcane.a.advanced.release.until);n=fill(n);
  const spec={kind:'raise-release',subject:one,expression:{mode:'mantle'}},p=inspectArcaneManifestation(n,'a','player',spec);assert.ok(p.ready,JSON.stringify(p));const law=n.arcaneLaws.ac.advanced;
  assert.equal(p.manaCost,Math.ceil((law.releaseCost+av(n).spells[one].mu)*3/4));
  const req={...q(n,p.targetId,p.intent),inputs:p.inputs},raised=resolve(n,req,'player');assert.ok(raised.result.success,JSON.stringify(raised.result));assert.equal(raised.result.manaDelta,-p.manaCost);
  assert.equal(raised.state.arcane.a.advanced.release.until-raised.state.time,Math.floor(law.releaseDuration*3/2));assert.deepEqual(raised.state.arcane.a.advanced.personalReleases[one].witnessed,[one,two]);assert.deepEqual(raised.state.arcane.a.advanced.personalReleases[one].applications,[two]);
  const moved=structuredClone(raised.state);moved.actors.a.location='astral';assert.equal(av(moved).advanced.release.active,true);validate(moved);
  assert.deepEqual(resolve(raised.state,req,'player'),raised);validate(raised.state);
 }
});


test('earned personal Arcane World preserves its individual Domain lineage and expands only through paid compatible applications',async()=>{
 const {inspectOriginalFormula,inspectSpellApplication}=await import('./engine.mjs');
 const {prepareArcaneUse}=await import('./arcane.mjs');
 let s=apexReady(16,currentApexSetup());s=step(fill(s),'study-vigor');s=fill(s);
 const peerBody=structuredClone(s.actors.a),peerArcane=structuredClone(s.arcane.a);
 const make=(name,components)=>{
  const p=inspectOriginalFormula(s,'a','player',{name,components});assert.ok(p.ready,JSON.stringify(p));
  const req={...q(s,p.targetId,p.intent),inputs:p.inputs},out=resolve(s,req,'player');assert.equal(out.result.success,true,JSON.stringify(out.result));s=out.state;
  const id=p.spellId;while(s.arcane.a.spells[id].practice<av(s).spells[id].requiredPractice)s=step(fill(s),id+'-practice');s=step(fill(s),id+'-prove');return id;
 };
 const base=s.arcaneSpells['spell-15'].components,apex=s.arcaneSpells['spell-16'].components;
 const domain=make('Ember Vessel Domain',base.map(k=>k==='light'?'vigor':k)),secondary=make('Ember Lantern Domain',base.map(k=>k==='motion'?'vigor':k));
 const root=make('World of Embodied Embers',apex.map(k=>k==='light'?'vigor':k)),member=make('World of Embodied Embers: Lantern',apex.map(k=>k==='motion'?'vigor':k));
 const task=(spell,application,manifestation)=>({...structuredClone(s.targets['cast-16']),progress:0,context:{...structuredClone(s.targets['cast-16'].context),uses:1},arcaneUse:{spell,application,manifestation}});
 const targets={};
 for(const id of [domain,secondary,root,member]){targets[id+'-world-refine']=t('refine-spell',{subject:id});targets[id+'-world-integrate']=t('integrate-circuit',{subject:id});}
 Object.assign(targets,{'personal-world-domain':t('raise-domain',{subject:domain,expression:{mode:'lattice',secondary}}),'personal-world-domain-proof':task(domain,'heat','domain'),'personal-world-raise':t('raise-world',{subject:root,expression:{mode:'world',domain}}),'personal-world-attach':t('develop-application',{subject:member,expression:{mode:'application',form:'world',parent:root}}),'personal-world-root':task(root,'heat','world'),'personal-world-member':task(member,'illuminate','world'),'personal-world-unrelated':task('spell-16','heat','world')});
 const reg=gm(s,{targets});assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 for(const id of [domain,secondary,root,member]){s=step(fill(s),id+'-world-refine');s=step(fill(s),id+'-world-integrate');}
 s=fill(s);reject(s,'personal-world-raise');reject(s,'personal-world-attach');
 if(av(s).advanced.domain.active)s.time=s.arcane.a.advanced.domain.until;
 s=step(s,'personal-world-domain');reject(s,'personal-world-raise');
 s=step(s,'personal-world-domain-proof','attempt');
 const compatibleDomain=nativeProgressionOptions(s,'a','player').find(x=>x.kind==='develop-application'&&x.subject===member&&x.expression?.form==='domain'&&x.expression.parent===domain);
 assert.ok(compatibleDomain,JSON.stringify(nativeProgressionOptions(s,'a','player')));assert.equal(compatibleDomain.source,'contextual');
 const domainBranch=step(s,compatibleDomain.targetId);assert.deepEqual(av(domainBranch).advanced.personalDomains[domain].applications,[member]);assert.equal(av(domainBranch).advanced.domain.until,av(s).advanced.domain.until);validate(domainBranch);
 // Recompose the existing Domain using an actually demonstrated
 // member; the old secondary remains a learned application.
 {
  const {inspectArcaneManifestation}=await import('./engine.mjs');
  const design={kind:'evolve-domain',subject:domain,expression:{mode:'lattice',secondary:member}};
  const registered=gm(domainBranch,{targets:{'domain-evolution-proof':task(member,'illuminate','domain')}});assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));
  let state=registered.state;const unwitnessed=structuredClone(state);unwitnessed.time=unwitnessed.arcane.a.advanced.domain.until;
  assert.equal(inspectArcaneManifestation(unwitnessed,'a','player',design).ready,false);
  state=step(state,'domain-evolution-proof','attempt');assert.equal(inspectArcaneManifestation(state,'a','player',design).ready,false);
  state.time=state.arcane.a.advanced.domain.until;state=fill(state);
  const old=structuredClone(state.arcane.a.advanced.personalDomains[domain]),p=inspectArcaneManifestation(state,'a','player',design);assert.ok(p.ready,JSON.stringify(p));assert.equal(p.seconds,8);
  const law=state.arcaneLaws.ac;assert.equal(p.manaCost,law.advanced.domainCost+av(state).spells[domain].mu+av(state).spells[member].mu+law.advanced.integrationCost);
  const request={...q(state,p.targetId,p.intent),inputs:p.inputs},out=resolve(state,request,'player');assert.ok(out.result.success,JSON.stringify(out.result));assert.deepEqual(out.result.arcaneCultivation.evolvedDomain,{foundation:domain,secondary:member});
  const learned=out.state.arcane.a.advanced.personalDomains[domain];assert.equal(learned.secondary,member);assert.deepEqual(learned.applications,[secondary]);assert.deepEqual(learned.witnessed,old.witnessed);assert.equal(out.state.arcane.a.advanced.domain.until,out.state.time+law.advanced.domainDuration);assert.equal(out.state.arcane.a.circle,state.arcane.a.circle);
  assert.equal(out.result.manaDelta,-p.manaCost);assert.deepEqual(resolve(out.state,request,'player'),out);validate(out.state);
 }
 // The GM registers a practical problem once, not once per expression.
 // The personally chosen architecture determines the actual spell route.
 {
  const {inspectNativeApplications,inspectSpellApplications}=await import('./engine.mjs');
  const ordinary={...structuredClone(s.targets['cast']),progress:0,context:{...structuredClone(s.targets.cast.context),description:'Open an unfamiliar heat-sensitive lock',uses:1,successFacts:['fact-new-lock-open']},arcaneUse:{spell:'spell-1',application:'heat'}};
  const reg=gm(s,{facts:{'fact-new-lock-open':{entityId:'mechanism',kind:'fact',text:'The unfamiliar lock opens',discovery:'resolved'}},targets:{'new-lock':ordinary}});assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));
  const state=reg.state,selection={spell:domain,manifestation:'domain'},plan=inspectSpellApplication(state,'a','player','new-lock',selection);
  assert.ok(plan.ready,JSON.stringify(plan));assert.deepEqual(plan.inputs,{spellApplication:selection});
  const offered=inspectNativeApplications(state,'a','player').options;assert.ok(offered.some(x=>x.targetId==='new-lock'&&x.inputs.spellApplication?.spell===domain&&x.manifestation==='domain'));
  assert.ok(inspectSpellApplications(state,'a','player').options.some(x=>x.targetId==='new-lock'&&x.manifestation==='domain'));
  assert.equal(inspectSpellApplication(state,'a','player','new-lock',{spell:'spell-1',manifestation:'domain'}).ready,false);
  assert.equal(inspectSpellApplication(state,'a','player','new-lock',{spell:domain,manifestation:'world'}).ready,false);
  const unknown=structuredClone(state);unknown.actors.a.knowledge=unknown.actors.a.knowledge.filter(k=>k!=='fact-mechanism');assert.equal(inspectSpellApplication(unknown,'a','player','new-lock',selection).ready,false);
  const dry=structuredClone(state);dry.actors.a.mana=plan.manaCost-1;assert.equal(inspectSpellApplication(dry,'a','player','new-lock',selection).ready,false);
  const stale=structuredClone(state);stale.time=stale.arcane.a.advanced.domain.until;assert.equal(inspectSpellApplication(stale,'a','player','new-lock',selection).ready,false);
  const request={...q(state,'new-lock','attempt'),inputs:plan.inputs},out=resolve(state,request,'player');assert.ok(out.result.success,JSON.stringify(out.result));
  assert.equal(out.result.spellUse.personalDomain,domain);assert.equal(out.result.manaDelta,-plan.manaCost);assert.equal(out.state.time,state.time+plan.seconds);
  assert.ok(out.state.actors.a.knowledge.includes('fact-new-lock-open'));assert.equal(out.state.targets['new-lock'].context.uses,0);
  assert.deepEqual(out.state.targets['new-lock'].arcaneUse,ordinary.arcaneUse);assert.deepEqual(Object.keys(out.state.targets),Object.keys(state.targets));
  assert.deepEqual(resolve(out.state,request,'player'),out);assert.equal(inspectSpellApplication(out.state,'a','player','new-lock',selection).ready,false);validate(out.state);
 }
 const raise=q(s,'personal-world-raise'),raised=resolve(s,raise,'player');assert.equal(raised.result.success,true,JSON.stringify(raised.result));assert.equal(raised.state.actors.a.mana,s.actors.a.mana-s.arcaneLaws.ac.apex.worldCost-av(s).spells[root].mu);assert.deepEqual(resolve(raised.state,raise,'player'),raised);s=raised.state;
 assert.equal(av(s).apex.world.signature,root);assert.equal(av(s).apex.personalWorlds[root].domain,domain);assert.deepEqual(av(s).apex.personalWorlds[root].witnessed,[]);
 reject(s,'personal-world-attach');reject(s,'personal-world-member','arcane-capability','attempt');reject(s,'personal-world-unrelated','arcane-capability','attempt');
 const proof=act(s,'personal-world-root','attempt');assert.equal(proof.result.success,true,JSON.stringify(proof.result));assert.equal(proof.result.spellUse.personalWorld,root);s=proof.state;
 assert.deepEqual(av(s).apex.personalWorlds[root].witnessed,[root]);const expiry=s.arcane.a.apex.world.until;
 const worldOptions=nativeProgressionOptions(s,'a','player');assert.ok(worldOptions.some(x=>x.kind==='develop-application'&&x.subject===member&&x.expression?.parent===root));
 const attach=q(s,'personal-world-attach'),developed=resolve(s,attach,'player');assert.equal(developed.result.success,true,JSON.stringify(developed.result));assert.equal(developed.result.arcaneCultivation.developedApplication.form,'world');assert.equal(developed.state.actors.a.mana,s.actors.a.mana-s.arcaneLaws.ac.advanced.integrationCost);assert.equal(developed.state.arcane.a.apex.world.until,expiry);assert.deepEqual(resolve(developed.state,attach,'player'),developed);s=developed.state;reject(s,'personal-world-attach');
 // The same ordinary disclosed lock can be solved through the learned
 // World instead of requiring a World-specific authored task.
 {
  const ordinary={...structuredClone(s.targets.cast),progress:0,context:{...structuredClone(s.targets.cast.context),uses:1,successFacts:['fact-world-lock-open']},arcaneUse:{spell:'spell-1',application:'heat'}};
  const reg=gm(s,{facts:{'fact-world-lock-open':{entityId:'mechanism',kind:'fact',text:'The lock responds to the manifested World',discovery:'resolved'}},targets:{'world-lock':ordinary}});assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));
  const state=reg.state,selection={spell:root,manifestation:'world'},p=inspectSpellApplication(state,'a','player','world-lock',selection);assert.ok(p.ready,JSON.stringify(p));
  assert.equal(inspectSpellApplication(state,'a','player','personal-world-member',{spell:member,manifestation:'domain'}).ready,false);
  const request={...q(state,'world-lock','attempt'),inputs:p.inputs},out=resolve(state,request,'player');assert.ok(out.result.success,JSON.stringify(out.result));
  assert.equal(out.result.spellUse.personalWorld,root);assert.equal(out.result.manaDelta,-p.manaCost);assert.equal(out.state.arcane.a.apex.world.until,state.arcane.a.apex.world.until);
  assert.equal(out.state.targets['world-lock'].context.uses,0);assert.deepEqual(out.state.targets['world-lock'].arcaneUse,ordinary.arcaneUse);assert.ok(out.state.actors.a.knowledge.includes('fact-world-lock-open'));
  assert.deepEqual(resolve(out.state,request,'player'),out);validate(out.state);
 }
 assert.ok(!av(s).spells[root].applications.includes('illuminate'));assert.ok(av(s).spells[member].applications.includes('illuminate'));
 const {arcaneManifestationPresence}=await import('./arcane-advanced.mjs');
 const worldLight=state=>arcaneManifestationPresence(state,'a',state.arcane.a,0,{components:['light']},false,'world');
 assert.equal(worldLight(s),null);
 const prepared=inspectSpellApplication(s,'a','player','personal-world-member',member);assert.ok(prepared.ready,JSON.stringify(prepared));const use=q(s,prepared.targetId,prepared.intent),used=resolve(s,{...use,inputs:prepared.inputs},'player');assert.equal(used.result.success,true,JSON.stringify(used.result));assert.equal(used.result.spellUse.personalWorld,root);assert.equal(used.state.actors.a.mana,s.actors.a.mana-prepared.manaCost);s=used.state;
 assert.deepEqual(av(s).apex.personalWorlds[root].witnessed,[root,member]);assert.equal(worldLight(s)?.matched,true);assert.ok(worldLight(s).essences.includes('light'));validate(s);
 // Local World authority is usable through the same freeform combat
 // composition as Release and Domain, with real contact and expenditure.
 {
  const {inspectCombatComposition}=await import('./engine.mjs');
  const {reactiveCombatGoals,arcaneTacticalForm}=await import('./npc-combat.mjs');
  let duel=structuredClone(s);
  duel.actors.a.combatCoordinates={location:'yard',x:0,y:0};
  duel.actors.b={...structuredClone(peerBody),controller:'defender',combatCoordinates:{location:'yard',x:5,y:0}};duel.arcane.b=structuredClone(peerArcane);
  duel.world.entities.worldRival={kind:'person',name:'World challenger',summary:'Known arcanist',links:[{kind:'actor',id:'b'}],revision:duel.revision};
  duel.world.facts['fact-world-rival']={entityId:'worldRival',kind:'fact',text:'Known challenger',discovery:'narrative',revision:duel.revision};duel.actors.a.knowledge.push('fact-world-rival');
  const spec={arcaneCast:{spell:root,application:'heat',opponent:'b',tempo:'quick',investment:1,manifestation:'world'}};
  const preview=inspectCombatComposition(duel,'a','player',spec);assert.ok(preview.ready,JSON.stringify(preview));
  const stale=structuredClone(duel);stale.time=expiry;assert.equal(inspectCombatComposition(stale,'a','player',spec).ready,false);
  assert.equal(inspectCombatComposition(duel,'a','player',{arcaneCast:{...spec.arcaneCast,spell:'spell-16'}}).ready,false);
  assert.equal(inspectCombatComposition(duel,'a','player',{arcaneCast:{...spec.arcaneCast,manifestation:'astral'}}).ready,false);
  assert.equal(inspectCombatComposition(duel,'a','player',{arcaneCast:{...spec.arcaneCast,manifestation:'personal'}}).ready,false);
  assert.equal(inspectCombatComposition(duel,'a','player',{arcaneCast:{...spec.arcaneCast,investment:2}}).ready,false);
  const guard=inspectCombatComposition(duel,'a','player',{arcaneCast:{spell:root,application:'heat',investment:1,manifestation:'world'}});assert.ok(guard.ready,JSON.stringify(guard));
  const req={...q(duel,preview.targetId,preview.intent),inputs:preview.inputs},cast=resolve(duel,req,'player');assert.ok(cast.result.success,JSON.stringify(cast.result));
  assert.equal(cast.result.spellUse.personalWorld,root);assert.equal(cast.result.spellUse.manifestation,'world');assert.equal(cast.state.actors.a.mana,duel.actors.a.mana-preview.expenditure.find(x=>x.resource==='mana').amount);assert.equal(cast.state.arcane.a.apex.world.until,expiry);assert.deepEqual(resolve(cast.state,req,'player'),cast);validate(cast.state);
  // Independently controlled practitioners can elect their own witnessed
  // manifestation rather than depend on a scripted combat cast.
  const ownWorld=t('raise-world',{subject:root,expression:{mode:'world',domain}});
  assert.equal(arcaneTacticalForm(duel,'a',ownWorld),'world');assert.equal(arcaneTacticalForm(duel,'b',ownWorld),null);
  const npc=structuredClone(duel);npc.actors.a.controller='world';npc.actors.a.agency={personality:{ambition:90,diligence:60,caution:20,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true};
  npc.targets['personal-world-response']=ownWorld;
  const goals=reactiveCombatGoals(npc,'a',{threats:new Map([['b',{kind:'magical'}]]),trails:[],history:[],recoveryApplications:[]});
  assert.ok(goals.some(x=>x.targetId==='personal-world-response'&&x.intent==='cultivate-arcane'));
 }
 // A personally mastered World can overlay one specific existing circuit.
 // It does not erase the rival's learning, replenish either side or alter
 // the original duration. All consequential actions run through resolve.
 {
  const {activeSustainedCircuits}=await import('./arcane-middle.mjs');
  const {arcaneLayerSuppressed}=await import('./arcane-world-layer.mjs');
  let n=fill(s);n.actors.b={...structuredClone(peerBody),controller:'defender'};n.arcane.b=structuredClone(peerArcane);
  n.world.entities.palimpsestPeer={kind:'person',name:'Known rival mage',summary:'A known practitioner',links:[{kind:'actor',id:'b'}],revision:n.revision};
  n.world.facts['fact-palimpsest-peer']={entityId:'palimpsestPeer',kind:'fact',text:'Known rival mage',discovery:'narrative',revision:n.revision};n.actors.a.knowledge.push('fact-palimpsest-peer');
  const expression={name:'The Overwritten Firmament',appearance:'Layers of luminous script conceal the old magical pattern',essence:'flame',form:'sustained'};
  const registered=gm(n,{targets:{'inscribe-layer':t('inscribe-world-layer',{subject:root,expression,seconds:6}),'overwrite-layer':t('overwrite-world-layer',{subject:root,expression:{owner:'b',spell:'spell-8'},seconds:6}),'wrong-layer':t('overwrite-world-layer',{subject:root,expression:{owner:'b',spell:'spell-7'},seconds:6})}});
  assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));n=registered.state;
  reject(n,'overwrite-layer');const oldWorld=n.arcane.a.apex.world.until;
  const inscribeMana=n.actors.a.mana;n=step(n,'inscribe-layer');assert.equal(n.actors.a.mana,inscribeMana-n.arcaneLaws.ac.apex.lawCost-av(n).spells[root].mu);assert.equal(n.arcane.a.apex.world.until,oldWorld);reject(n,'inscribe-layer');
  reject(n,'overwrite-layer');const funded=resolve(n,{...q(n,'sustain'),actorId:'b'},'defender');assert.ok(funded.result.success,JSON.stringify(funded.result));n=funded.state;validate(n);
  const original=structuredClone(n.arcane.b.middle.sustained),originalPeer=structuredClone(n.arcane.b),peerMana=n.actors.b.mana;
  const spellTask={...structuredClone(n.targets['cast-8']),context:{...n.targets['cast-8'].context,actorId:'b'}};
  assert.ok(!prepareArcaneUse(n,{actorId:'b'},spellTask).reason);reject(n,'wrong-layer');
  const unaware=structuredClone(n);unaware.actors.a.knowledge=unaware.actors.a.knowledge.filter(k=>k!=='fact-palimpsest-peer');reject(unaware,'overwrite-layer');
  // Independent World counterplay uses the observed spell's identity
  // and the same contest, not privileged inspection of the opponent.
  {
   const {combatAwareness}=await import('./npc-combat.mjs');
   const {inspectArcaneManifestation}=await import('./engine.mjs');
   let npc=structuredClone(n);
   for(const actor of Object.values(npc.actors)){const h=actor.living?.health;if(h){h.hp=h.maxHp;h.stamina=h.maxStamina;}}
   npc.actors.a.controller='world';npc.actors.a.agency={personality:{ambition:100,diligence:100,caution:0,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true};
   npc.actors.a.combatCoordinates={location:'yard',x:0,y:0};npc.actors.b.combatCoordinates={location:'yard',x:5,y:0};
   npc.targets['world-layer-probe']={location:'yard',progress:0,context:{actorId:'b',description:'An observed sustained magical application',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:['fact-manual'],successFacts:[]},arcaneUse:{spell:'spell-8',application:'heat'},combat:{kind:'strike',opponent:'a',damage:1,damageKind:'magical',scaling:'native',repeatable:true,reach:30}};
   validate(npc);assert.equal(combatAwareness(npc,'a').threats.size,0);
   const probe=resolve(npc,{...q(npc,'world-layer-probe','attempt'),actorId:'b'},'defender');assert.equal(probe.result.status,'committed',JSON.stringify(probe.result));npc=probe.state;
   const awareness=combatAwareness(npc,'a');assert.deepEqual(awareness.threats.get('b')?.arcaneLayerContact,{form:'sustained',spell:'spell-8'});
   const unrecognized=structuredClone(npc);unrecognized.actors.a.knowledge=unrecognized.actors.a.knowledge.filter(k=>k!=='fact-manual');assert.equal(combatAwareness(unrecognized,'a').threats.get('b')?.arcaneLayerContact,undefined);
   npc.time=Math.max(npc.time,npc.actors.a.agency.routine.nextAt);
   const plan=inspectArcaneManifestation(npc,'a','gm',{kind:'overwrite-world-layer',subject:root,expression:{owner:'b',spell:'spell-8'}});assert.ok(plan.ready,JSON.stringify(plan));
   const request=nextNpcTurn(npc,'world');assert.ok(request);
   const counter=resolve(npc,request,'world');assert.equal(counter.result.status,'committed',JSON.stringify(counter.result));assert.equal(counter.result.arcaneCultivation?.kind,'overwrite-world-layer',JSON.stringify(counter.result));assert.ok(counter.result.success,JSON.stringify(counter.result));
   assert.equal(counter.result.manaDelta,-plan.manaCost);assert.equal(counter.state.time,npc.time+6);assert.equal(counter.state.arcane.a.apex.world.until,oldWorld);
   assert.deepEqual(counter.state.arcane.b.middle.sustained,npc.arcane.b.middle.sustained);assert.equal(counter.state.actors.b.mana,npc.actors.b.mana);assert.equal(counter.state.actors.b.living.health.hp,npc.actors.b.living.health.hp);
   assert.ok(arcaneLayerSuppressed(counter.state,'b','sustained',counter.state.arcane.b.middle.sustained));assert.deepEqual(resolve(counter.state,request,'world'),counter);validate(counter.state);
  }
  const mana=n.actors.a.mana,req=q(n,'overwrite-layer'),out=resolve(n,req,'player');assert.ok(out.result.success,JSON.stringify(out.result));n=out.state;
  assert.equal(n.actors.a.mana,mana-n.arcaneLaws.ac.apex.lawCost-av(n).spells['spell-8'].mu);assert.equal(n.actors.b.mana,peerMana);assert.deepEqual(n.arcane.b,originalPeer);assert.equal(n.arcane.a.apex.world.until,oldWorld);
  assert.deepEqual(out.result.arcaneCultivation.overwrittenLayer,{owner:'b',form:'sustained',spell:'spell-8',until:original.until});
  assert.ok(arcaneLayerSuppressed(n,'b','sustained',n.arcane.b.middle.sustained));assert.deepEqual(activeSustainedCircuits(n,'b',n.arcane.b),[]);assert.equal(prepareArcaneUse(n,{actorId:'b'},spellTask).reason,'arcane-capability');
  assert.equal(n.arcane.a.apex.personalWorlds[root].layerLaw.uses,1);assert.deepEqual(resolve(n,req,'player'),out);reject(n,'overwrite-layer');validate(n);
  // Voluntary release restores the other mage's still-funded circuit
  // without dismissing the World or erasing the inscription's mastery.
  {
   const state=fill(structuredClone(n)),history=structuredClone(state.arcane.a.apex.personalWorlds),world=structuredClone(state.arcane.a.apex.world);delete world.overwritten;
   const option=nativeProgressionOptions(state,'a','player').find(x=>x.kind==='release-world-layer'&&x.subject===root);assert.ok(option);assert.equal(option.manaCost,2);
   const request=q(state,option.targetId),out=resolve(state,request,'player');assert.ok(out.result.success,JSON.stringify(out.result));assert.equal(out.result.manaDelta,-2);assert.equal(out.state.time,state.time+3);
   assert.deepEqual(out.result.arcaneCultivation.releasedOwnWorldLayer,{foundation:root});assert.deepEqual(out.state.arcane.a.apex.world,world);assert.deepEqual(out.state.arcane.a.apex.personalWorlds,history);
   assert.deepEqual(out.state.arcane.b,originalPeer);assert.equal(out.state.actors.b.mana,peerMana);assert.ok(!prepareArcaneUse(out.state,{actorId:'b'},spellTask).reason);
   assert.ok(!nativeProgressionOptions(out.state,'a','player').some(x=>x.kind==='release-world-layer'));assert.deepEqual(resolve(out.state,request,'player'),out);validate(out.state);
  }
  // Renewal retains the exact suppression identity, including when the
  // opposing World is temporarily absent. A new activation is distinct.
  {
   const {extendArcaneLayer}=await import('./arcane-world-layer.mjs');
   const renewed=structuredClone(n),layer=renewed.arcane.b.middle.sustained,old=layer.until;
   renewed.actors.a.location='astral';
   extendArcaneLayer(renewed,'b','sustained',layer,old+2);
   renewed.actors.a.location='yard';
   assert.equal(layer.until,old+2);assert.equal(renewed.arcane.a.apex.world.overwritten.until,layer.until);
   assert.ok(arcaneLayerSuppressed(renewed,'b','sustained',layer));assert.equal(prepareArcaneUse(renewed,{actorId:'b'},spellTask).reason,'arcane-capability');
   validate(renewed);
  }
  // The affected mage can contest the exact local inscription through a
  // separate mastered formula, without erasing the opposing World or its
  // learned law. Reuse the ordinary independent native action.
  {
   let duel=structuredClone(n);duel.actors.b.knowledge.push(duel.arcaneSpells[root].manual);
   const target=t('resist-world-layer',{subject:'spell-15',seconds:6,expression:{owner:'a',foundation:root,form:'sustained',spell:'spell-8'}});
   // The affected mage has no need for a bespoke registered exercise.
   const choices=state=>nativeProgressionOptions(state,'b','defender').filter(x=>x.kind==='resist-world-layer');
   const portable=choices(duel).find(x=>x.subject==='spell-15');assert.ok(portable,JSON.stringify(choices(duel)));assert.deepEqual(portable.expression,target.arcane.expression);
   const secret=structuredClone(duel);secret.actors.b.knowledge=secret.actors.b.knowledge.filter(k=>k!==duel.arcaneSpells[root].manual);assert.deepEqual(choices(secret),[]);
   const stale=structuredClone(duel);stale.actors.a.location='astral';assert.deepEqual(choices(stale),[]);
   const expiredLayer=structuredClone(duel);expiredLayer.time=original.until-5;assert.deepEqual(choices(expiredLayer),[]);
   const pReq={...q(duel,portable.targetId),actorId:'b'},pOut=resolve(duel,pReq,'defender');assert.ok(pOut.result.success,JSON.stringify(pOut.result));assert.equal(pOut.result.manaDelta,-portable.manaCost);
   assert.deepEqual(pOut.state.arcane.b.middle.sustained,original);assert.equal(pOut.state.arcane.a.apex.world.overwritten,undefined);assert.equal(pOut.state.arcane.a.apex.world.until,duel.arcane.a.apex.world.until);
   assert.ok(!prepareArcaneUse(pOut.state,{actorId:'b'},spellTask).reason);assert.deepEqual(resolve(pOut.state,pReq,'defender'),pOut);validate(pOut.state);
   // The affected independent practitioner can answer a known attacker
   // without being granted a restoration or a cast by the GM.
   {
    let npc=structuredClone(duel);
    for(const actor of Object.values(npc.actors)){const h=actor.living?.health;if(h){h.hp=h.maxHp;h.stamina=h.maxStamina;}}
    npc.actors.b.controller='world';npc.actors.b.agency={personality:{ambition:100,diligence:100,caution:0,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true};
    npc.actors.a.combatCoordinates={location:'yard',x:0,y:0};npc.actors.b.combatCoordinates={location:'yard',x:2,y:0};
    npc.targets['world-resistance-probe']={location:'yard',progress:0,context:{actorId:'a',description:'A probing strike from the suppressor',dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'b',damage:1,damageKind:'kinetic',repeatable:true}};
    validate(npc);const probe=resolve(npc,q(npc,'world-resistance-probe','attempt'),'player');assert.equal(probe.result.status,'committed',JSON.stringify(probe.result));npc=probe.state;
    npc.time=Math.max(npc.time,npc.actors.b.agency.routine.nextAt);
    const request=nextNpcTurn(npc,'world');assert.ok(request);assert.equal(request.actorId,'b');
    const result=resolve(npc,request,'world');assert.equal(result.result.status,'committed',JSON.stringify(result.result));assert.equal(result.result.arcaneCultivation?.kind,'resist-world-layer',JSON.stringify(result.result));assert.ok(result.result.success,JSON.stringify(result.result));
    assert.ok(result.result.manaDelta<0);assert.equal(result.state.time,npc.time+6);assert.equal(result.state.arcane.a.apex.world.overwritten,undefined);
    assert.equal(result.state.arcane.a.apex.world.until,oldWorld);assert.deepEqual(result.state.arcane.b.middle.sustained,original);assert.ok(!prepareArcaneUse(result.state,{actorId:'b'},spellTask).reason);
    assert.deepEqual(resolve(result.state,request,'world'),result);validate(result.state);
   }
   const reg=gm(duel,{targets:{'restore-own-layer':target}});assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));duel=reg.state;
   const {prepareArcane}=await import('./arcane.mjs');
   const request={...q(duel,'restore-own-layer'),actorId:'b'},plan=prepareArcane(duel,request,target);
   assert.ok(!plan.reason,JSON.stringify(plan));assert.equal(plan.action.dc,target.arcane.dc+duel.arcane.a.circle);
   const unknown=structuredClone(duel);unknown.actors.b.knowledge=unknown.actors.b.knowledge.filter(k=>k!==duel.arcaneSpells[root].manual);assert.equal(prepareArcane(unknown,request,target).reason,'arcane-capability');
   const wrong=structuredClone(target);wrong.arcane.expression.spell='spell-7';assert.equal(prepareArcane(duel,request,wrong).reason,'arcane-capability');
   const poor=structuredClone(duel);poor.actors.b.mana=plan.action.cost-1;assert.equal(resolve(poor,request,'defender').result.reason,'resource');
   const world=structuredClone(duel.arcane.a.apex.world),history=structuredClone(duel.arcane.a.apex.personalWorlds),before=duel.actors.b.mana;
   const restored=resolve(duel,request,'defender');assert.equal(restored.result.success,true,JSON.stringify(restored.result));const after=restored.state;
   assert.equal(after.actors.b.mana,before-plan.action.cost);assert.equal(after.actors.a.mana,duel.actors.a.mana);assert.equal(after.time,duel.time+6);
   delete world.overwritten;assert.deepEqual(after.arcane.a.apex.world,world);assert.deepEqual(after.arcane.a.apex.personalWorlds,history);
   assert.deepEqual(after.arcane.b.middle.sustained,original);assert.ok(!prepareArcaneUse(after,{actorId:'b'},spellTask).reason);
   assert.deepEqual(restored.result.arcaneCultivation.releasedWorldLayer,target.arcane.expression);assert.deepEqual(resolve(after,request,'defender'),restored);
   assert.equal(prepareArcane(after,request,target).reason,'arcane-capability');validate(after);
  }
 const absent=structuredClone(n);absent.actors.a.location='astral';assert.ok(!prepareArcaneUse(absent,{actorId:'b'},spellTask).reason);
  const dismissed=nativeProgressionOptions(n,'a','player').find(x=>x.kind==='dismiss-world'&&x.subject===root);assert.ok(dismissed);n=step(n,dismissed.targetId);
  assert.ok(!prepareArcaneUse(n,{actorId:'b'},spellTask).reason);assert.deepEqual(n.arcane.b.middle.sustained,original);assert.equal(n.arcane.a.apex.personalWorlds[root].layerLaw.uses,1);validate(n);
  n.time=original.until;assert.equal(prepareArcaneUse(n,{actorId:'b'},spellTask).reason,'arcane-capability');
  // The same conceptual mechanism must suppress actual combat authority,
  // not simply remove the ability to cast. Use an independently earned
  // advanced fixture and the real domain contest reader.
  const {localAuthorities}=await import('./combat-domains.mjs');
  const {prepareAdvanced}=await import('./arcane-advanced.mjs');
  const battle=structuredClone(s);battle.actors.b={...structuredClone(peerBody),controller:'defender'};battle.arcane.b=structuredClone(peerArcane);
  const bm=battle.arcane.b,law=battle.arcaneLaws.ac;
  bm.advanced.domain={spell:'spell-15',location:'yard',until:battle.time+30};
  const base=bm.advanced.domain.until;
  assert.ok(localAuthorities(battle,'b','yard',2,'magical').some(x=>x.form==='arcane-domain'));
  battle.arcane.a.apex.personalWorlds[root].layerLaw={name:'Sealed Domain',appearance:'Script across the horizon',essence:'flame',form:'domain',uses:1};
  battle.arcane.a.apex.world.overwritten={owner:'b',spell:'spell-15',form:'domain',until:base};
  assert.ok(arcaneLayerSuppressed(battle,'b','domain',bm.advanced.domain));
  assert.ok(!localAuthorities(battle,'b','yard',2,'magical').some(x=>x.form==='arcane-domain'));
  assert.equal(prepareAdvanced(battle,'b',law,bm,t('raise-domain',{subject:'spell-15'}).arcane,(_l,p)=>({complexity:p.components.reduce((n,k)=>n+law.principles[k].complexity,0),mu:1})).reason,'arcane-capability');
  battle.arcane.a.apex.world.until=battle.time;
  assert.ok(localAuthorities(battle,'b','yard',2,'magical').some(x=>x.form==='arcane-domain'));
  assert.equal(bm.advanced.domain.until,base);
  battle.time=base;assert.equal(arcaneLayerSuppressed(battle,'b','domain',bm.advanced.domain),false);

 }
 const worldOnly=structuredClone(s);worldOnly.time=Math.max(s.time,s.arcane.a.advanced.domain.until);assert.ok(worldOnly.time<expiry);
 const expired=structuredClone(worldOnly);expired.time=expiry;const ordinary={...task(member,'illuminate','world'),arcaneUse:{spell:member,application:'illuminate'}};
 const live=prepareArcaneUse(worldOnly,{actorId:'a'},ordinary),past=prepareArcaneUse(expired,{actorId:'a'},ordinary);
 assert.equal(live.presence.foundation,root);assert.equal(live.presence.form,'world');assert.equal(past.presence,undefined);assert.equal(live.cost,past.cost);
 const {manifestationResistance}=await import('./combat.mjs'),{intrinsicDurability,applyIntrinsicDurability}=await import('./native-durability.mjs');
 const resistance=manifestationResistance(worldOnly,'a','magical');assert.equal(resistance.foundation,root);assert.ok(resistance.resistance>intrinsicDurability(worldOnly,'a').magical);
 assert.equal(manifestationResistance(worldOnly,'a','kinetic'),null);assert.equal(manifestationResistance(expired,'a','magical'),null);
 const impact={onSuccess:{damage:resistance.resistance+1,damageKind:'magical'}},mitigated=applyIntrinsicDurability(worldOnly,'a',{combatImpact:true},impact,true,resistance);
 assert.equal(mitigated.plan.onSuccess.damage,1);assert.equal(mitigated.report.manifestation.foundation,root);

 // Dismiss the actual personal World without erasing the lineage or
 // freeing an additional action. Contextual controls use the same owner.
 const options=nativeProgressionOptions(worldOnly,'a','player'),dismiss=options.find(x=>x.kind==='dismiss-world'&&x.subject===root);assert.ok(dismiss,JSON.stringify(options));
 const request=q(worldOnly,dismiss.targetId),dismissed=resolve(worldOnly,request,'player');assert.equal(dismissed.result.success,true,JSON.stringify(dismissed.result));assert.equal(dismissed.state.time,worldOnly.time+3);assert.equal(dismissed.state.actors.a.mana,worldOnly.actors.a.mana-dismiss.manaCost);assert.equal(dismiss.manaCost,2);
 assert.equal(av(dismissed.state).apex.world.active,false);assert.deepEqual(dismissed.state.arcane.a.apex.personalWorlds,s.arcane.a.apex.personalWorlds);assert.deepEqual(resolve(dismissed.state,request,'player'),dismissed);
 assert.equal(prepareArcaneUse(dismissed.state,{actorId:'a'},ordinary).presence,undefined);
 reject(dismissed.state,'personal-world-raise');
 const replenished=fill(dismissed.state);const personalDomainOptions=nativeProgressionOptions(replenished,'a','player');const renewal=personalDomainOptions.find(x=>x.kind==='raise-domain'&&x.subject===domain);assert.ok(renewal,JSON.stringify(personalDomainOptions));
 let renewed=step(replenished,renewal.targetId);assert.equal(av(renewed).advanced.domain.signature,domain);
 const again=nativeProgressionOptions(renewed,'a','player').find(x=>x.kind==='raise-world'&&x.subject===root&&x.expression?.domain===domain);assert.ok(again,JSON.stringify(nativeProgressionOptions(renewed,'a','player')));
 renewed=step(renewed,again.targetId);assert.equal(av(renewed).apex.world.active,true);assert.deepEqual(renewed.arcane.a.apex.personalWorlds,s.arcane.a.apex.personalWorlds);assert.ok(renewed.arcane.a.apex.world.until>expiry);validate(renewed);
 assert.deepEqual(av(expired).apex.personalWorlds[root].applications,[member]);assert.equal(av(expired).apex.world.active,false);validate(expired);
 const remote=structuredClone(s);remote.actors.a.location='astral';assert.notEqual(prepareArcaneUse(remote,{actorId:'a'},ordinary).presence?.form,'world');
 const corrupt=structuredClone(s);corrupt.arcane.a.apex.personalWorlds[root].applications.push('spell-16');assert.throws(()=>validate(corrupt),/invalid personal World identity/);
});

test('an individually authored early Arcane projection guides a real remote casting position through paid sustained magic',async()=>{
 const {inspectOriginalFormula,inspectCombatComposition}=await import('./engine.mjs');
 let s=fill(midReady(8,currentApexSetup()));assert.equal(s.arcane.a.circle,7);const rivalBody=structuredClone(s.actors.a),rivalCircuit=structuredClone(s.arcane.a);
 const formula=inspectOriginalFormula(s,'a','player',{name:'The Lantern Marionette',components:['flame','lance','shape','persist'],sustained:true});assert.ok(formula.ready,JSON.stringify(formula));
 const id=formula.spellId,created=resolve(s,{...q(s,formula.targetId),inputs:formula.inputs},'player');assert.ok(created.result.success,JSON.stringify(created.result));s=created.state;
 while(!s.arcane.a.spells[id].proven){s=fill(s);const p=act(s,id+'-prove');if(p.result.status==='committed'){assert.ok(p.result.success);s=p.state;}else s=step(s,id+'-practice');}
 s=fill(s);s.actors.a.combatCoordinates={location:'yard',x:0,y:0};s.actors.b={...structuredClone(rivalBody),controller:'defender',combatCoordinates:{location:'yard',x:40,y:0}};s.arcane.b=structuredClone(rivalCircuit);
 s.world.entities.rival={kind:'person',name:'Known rival',summary:'Local opponent',links:[{kind:'actor',id:'b'}],revision:s.revision};s.world.facts['fact-rival']={entityId:'rival',kind:'fact',text:'Known rival',discovery:'narrative',revision:s.revision};s.actors.a.knowledge.push('fact-rival');
 // An independent owner can actually choose a first projected figure
 // from its own proven sustained grammar, without a registered lesson.
 {
  const {arcaneTacticalForm,reactiveCombatGoals}=await import('./npc-combat.mjs');
  const {inspectArcaneManifestation}=await import('./engine.mjs');
  let duel=structuredClone(s);
  // Both independent actors begin this encounter rested; the rival was copied from an earlier training state.
  for(const actor of Object.values(duel.actors)){const h=actor.living?.health;if(h){h.hp=h.maxHp;h.stamina=h.maxStamina;}}
  duel.actors.a.controller='world';duel.actors.a.agency={personality:{ambition:100,diligence:100,caution:0,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true};
  // A nearby known assailant supplies the ordinary independent threat.
  duel.actors.b.combatCoordinates.x=2; // Within the existing unarmed kinetic reach.
  duel.targets['projection-probe']={location:'yard',progress:0,context:{actorId:'b',description:'A probing strike',dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:1,damageKind:'kinetic',repeatable:true}};
  validate(duel);const probe=resolve(duel,{...q(duel,'projection-probe','attempt'),actorId:'b'},'defender');assert.equal(probe.result.status,'committed',JSON.stringify(probe.result));duel=probe.state;
  const request=nextNpcTurn(duel,'world');assert.equal(request.actorId,'a');
  const raised=resolve(duel,request,'world');assert.equal(raised.result.status,'committed',JSON.stringify(raised.result));
  assert.equal(raised.result.arcaneCultivation?.kind,'sustain-spell',JSON.stringify(raised.result));assert.ok(raised.result.success,JSON.stringify(raised.result));assert.equal(raised.state.arcane.a.middle.sustained.spell,id);
  assert.equal(raised.state.arcane.a.middle.personalProjections[id].uses,0);assert.equal(raised.result.manaDelta,-2*av(s).spells[id].mu-duel.arcaneLaws.ac.middle.sustainCost);assert.deepEqual(resolve(raised.state,request,'world'),raised);validate(raised.state);
  const follow=inspectCombatComposition(raised.state,'a','gm',{arcaneCast:{spell:id,application:'heat',opponent:'b',tempo:'quick',investment:1,projection:true}});assert.ok(follow.ready,JSON.stringify(follow));
  // A known opponent subsequently withdraws beyond ordinary magical
  // reach. Guiding the figure is its own paid turn; no free attack or
  // hidden repositioning is obtained from the projected geometry.
  let chase=structuredClone(raised.state);chase.actors.b.combatCoordinates.x=40;
  chase.time=Math.max(chase.time,chase.actors.a.agency.routine.nextAt);
  const castOption={arcaneCast:{spell:id,application:'heat',opponent:'b',tempo:'quick',investment:1,projection:true}};
  assert.equal(inspectCombatComposition(chase,'a','gm',castOption).ready,false);validate(chase);
  const guideRequest=nextNpcTurn(chase,'world');assert.ok(guideRequest,JSON.stringify(chase.actors.a.agency));
  const guided=resolve(chase,guideRequest,'world');assert.equal(guided.result.status,'committed',JSON.stringify(guided.result));
  assert.equal(guided.result.arcaneCultivation?.kind,'guide-projection',JSON.stringify(guided.result));assert.ok(guided.result.success,JSON.stringify(guided.result));
  assert.equal(guided.result.manaDelta,-Math.ceil(av(s).spells[id].mu/3));assert.equal(guided.state.time,chase.time+3);
  assert.deepEqual(guided.state.actors.a.combatCoordinates,chase.actors.a.combatCoordinates);
  assert.equal(guided.state.actors.b.living.health.hp,chase.actors.b.living.health.hp);
  assert.equal(guided.state.arcane.a.middle.sustained.until,chase.arcane.a.middle.sustained.until);
  assert.deepEqual(guided.state.arcane.a.middle.personalProjections,chase.arcane.a.middle.personalProjections);
  assert.ok(inspectCombatComposition(guided.state,'a','gm',castOption).ready);
  assert.deepEqual(resolve(guided.state,guideRequest,'world'),guided);validate(guided.state);
 }
 const expression={mode:'projection',name:'The Lantern Marionette',appearance:'A hollow paper figure lit by a copper flame'};
 const registered=gm(s,{targets:{puppet:t('sustain-spell',{subject:id,expression,seconds:8}),guide:t('guide-projection',{subject:id,expression:{x:14,y:0},seconds:3}),beyond:t('guide-projection',{subject:id,expression:{x:22,y:0},seconds:3})}});assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;
 const cast=(n,projection=true)=>inspectCombatComposition(n,'a','player',{arcaneCast:{spell:id,application:'heat',opponent:'b',tempo:'committed',investment:1,...(projection?{projection:true}:{})}});
 assert.equal(cast(s).ready,false);const mana=s.actors.a.mana,mu=av(s).spells[id].mu;s=step(s,'puppet');assert.equal(s.actors.a.mana,mana-2*mu-s.arcaneLaws.ac.middle.sustainCost);
 assert.equal(cast(s).ready,false);reject(s,'beyond');const expiry=s.arcane.a.middle.sustained.until,before=s.actors.a.mana;s=step(s,'guide');assert.equal(s.actors.a.mana,before-Math.ceil(mu/3));assert.equal(s.arcane.a.middle.sustained.until,expiry);
 assert.equal(cast(s,false).ready,false);const p=cast(s);assert.ok(p.ready,JSON.stringify(p));const request={...q(s,p.targetId,p.intent),inputs:p.inputs},hit=resolve(s,request,'player');assert.ok(hit.result.success,JSON.stringify(hit.result));assert.equal(hit.result.spellUse.personalProjection,id);assert.deepEqual(hit.result.combat.contact.origin,{x:14,y:0});assert.equal(hit.result.combat.contact.distance,26);
 assert.deepEqual(hit.state.actors.a.combatCoordinates,s.actors.a.combatCoordinates);assert.equal(hit.state.arcane.a.middle.personalProjections[id].uses,1);assert.deepEqual(resolve(hit.state,request,'player'),hit);validate(hit.state);
 // A shaped projection makes a real known task reachable without
 // changing the caster's location or rewriting the task's physical point.
 {
  const {inspectSpellApplication,inspectNativeApplications}=await import('./engine.mjs');
  const ordinary={location:'yard',progress:0,context:{actorId:'a',description:'Release a distant heat-sensitive catch',dc:1,cost:0,seconds:s.arcaneSpells[id].seconds,uses:1,requiresKnowledge:['fact-mechanism'],successFacts:['fact-project-catch']},arcaneUse:{spell:'spell-1',application:'heat',point:{x:40,y:0}}};
  const reg=gm(s,{facts:{'fact-project-catch':{entityId:'mechanism',text:'The distant catch releases',kind:'fact',discovery:'resolved'}},targets:{'project-catch':ordinary}});assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));const state=reg.state;
  const selection={spell:id,projection:true},p=inspectSpellApplication(state,'a','player','project-catch',selection);assert.ok(p.ready,JSON.stringify(p));
  assert.equal(inspectSpellApplication(state,'a','player','project-catch','spell-1').ready,false);
  assert.equal(inspectSpellApplication(state,'a','player','project-catch',{...selection,outlet:1}).ready,false);
  assert.ok(inspectNativeApplications(state,'a','player').options.some(x=>x.targetId==='project-catch'&&x.projection===true&&x.inputs.spellApplication.spell===id));
  const stale=structuredClone(state);stale.time=expiry;assert.equal(inspectSpellApplication(stale,'a','player','project-catch',selection).ready,false);
  const request={...q(state,'project-catch','attempt'),inputs:p.inputs},out=resolve(state,request,'player');assert.ok(out.result.success,JSON.stringify(out.result));
  assert.equal(out.result.spellUse.personalProjection,id);assert.deepEqual(out.result.spellUse.relay,{index:0,origin:{x:14,y:0}});assert.equal(out.result.manaDelta,-p.manaCost);assert.deepEqual(out.state.actors.a.combatCoordinates,state.actors.a.combatCoordinates);
  assert.equal(out.state.targets['project-catch'].context.uses,0);assert.deepEqual(out.state.targets['project-catch'].arcaneUse,ordinary.arcaneUse);assert.ok(out.state.actors.a.knowledge.includes('fact-project-catch'));assert.deepEqual(resolve(out.state,request,'player'),out);validate(out.state);
  // The same independently owned problem is feasible for an NPC through
  // its own learned spatial method, not an authored manifestation choice.
  const npc=structuredClone(state);npc.actors.a.controller='world';npc.actors.a.agency={personality:{ambition:100,diligence:100,caution:10,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:false};
  const h=npc.actors.a.living.health;h.hp=h.maxHp;h.stamina=h.maxStamina;
  const {inspectSpellApplication:inspect}=await import('./engine.mjs');assert.ok(inspect(npc,'a','gm','project-catch',selection).ready);
  validate(npc);
 }
 // The rival must survive the first contact; subsequent casts are not
 // allowed against a defeated target. Use its independently attained body.
 assert.ok(hit.state.actors.b.living.health.hp>0,JSON.stringify(hit.result.combat));
 // An already acquired expression is reconstructible in another local
 // scene without depending on the earlier bespoke training target.
 {
  let branch=fill(hit.state);branch.time=Math.max(branch.time,branch.arcane.a.middle.sustained.until);
  branch.actors.a.location='east';branch.actors.a.combatCoordinates={location:'east',x:0,y:0};
  const opt=nativeProgressionOptions(branch,'a','player').find(x=>x.kind==='sustain-spell'&&x.subject===id&&x.expression?.mode==='projection');assert.ok(opt,JSON.stringify(nativeProgressionOptions(branch,'a','player')));
  const old=structuredClone(branch.arcane.a.middle.personalProjections[id]),request=q(branch,opt.targetId),out=resolve(branch,request,'player');assert.ok(out.result.success,JSON.stringify(out.result));assert.equal(out.state.arcane.a.middle.sustained.location,'east');assert.deepEqual(out.state.arcane.a.middle.personalProjections[id],old);assert.equal(out.result.manaDelta,-opt.manaCost);validate(out.state);
 }
 // A genuinely demonstrated foundation can route additional compatible spells.
 const member={arcaneCast:{spell:'spell-1',application:'heat',opponent:'b',tempo:'quick',investment:1,projection:id}};
 assert.equal(inspectCombatComposition(hit.state,'a','player',member).ready,false);
 let n=fill(hit.state);const develop=nativeProgressionOptions(n,'a','player').find(x=>x.kind==='develop-projection'&&x.subject==='spell-1'&&x.expression?.parent===id);assert.ok(develop,JSON.stringify(nativeProgressionOptions(n,'a','player')));
 n=step(n,develop.targetId);assert.equal(n.arcane.a.middle.personalProjections[id].applications['spell-1'],0);
 if(n.arcane.a.middle.sustained.until>n.time)n.time=n.arcane.a.middle.sustained.until;
 n=step(fill(n),'puppet');n=step(n,'guide');
 const projectedMember=inspectCombatComposition(n,'a','player',member);assert.ok(projectedMember.ready,JSON.stringify(projectedMember));
 const used=resolve(n,{...q(n,projectedMember.targetId,projectedMember.intent),inputs:projectedMember.inputs},'player');assert.ok(used.result.success,JSON.stringify(used.result));assert.equal(used.result.spellUse.personalProjection,id);assert.equal(used.state.arcane.a.middle.personalProjections[id].applications['spell-1'],1);assert.ok(used.state.actors.b.living.health.hp>0,JSON.stringify(used.result.combat));validate(used.state);
 // The original projection can mature in two mechanically distinct
 // directions without acquiring a new Circle or requiring division.
 {
  const {inspectArcaneManifestation}=await import('./engine.mjs');
  const {projectionLimits}=await import('./arcane-middle.mjs');
  const temper=focus=>({kind:'temper-projection',subject:id,expression:{focus}});
  const guide=x=>({kind:'guide-projection',subject:id,expression:{x,y:0}});
  const unfinished=structuredClone(hit.state);unfinished.time=unfinished.arcane.a.middle.sustained.until;
  assert.equal(inspectArcaneManifestation(unfinished,'a','player',temper('reach')).ready,false);
  assert.equal(inspectArcaneManifestation(used.state,'a','player',temper('reach')).ready,false);
  let mature=structuredClone(used.state);mature.time=mature.arcane.a.middle.sustained.until;mature=fill(mature);
  const original=structuredClone(mature.arcane.a.middle.personalProjections[id]),circle=mature.arcane.a.circle;
  assert.deepEqual(projectionLimits(mature,'a',id),{tether:3*circle,guidance:2*circle});
  const local=nativeProgressionOptions(mature,'a','player').filter(x=>x.kind==='temper-projection'&&x.subject===id);assert.equal(local.length,2);
  const develop=(state,expression)=>{const p=inspectArcaneManifestation(state,'a','player',expression);assert.ok(p.ready,JSON.stringify(p));const req={...q(state,p.targetId,p.intent),inputs:p.inputs},out=resolve(state,req,'player');assert.ok(out.result.success,JSON.stringify(out.result));assert.equal(out.result.manaDelta,-p.manaCost);assert.equal(out.state.time,state.time+p.seconds);assert.deepEqual(resolve(out.state,req,'player'),out);validate(out.state);return out.state;};
  const reachPlan=inspectArcaneManifestation(mature,'a','player',temper('reach'));assert.ok(reachPlan.ready);assert.equal(reachPlan.manaCost,mature.arcaneLaws.ac.middle.refineCost+mu);
  const dry=structuredClone(mature);dry.actors.a.mana=reachPlan.manaCost-1;assert.equal(inspectArcaneManifestation(dry,'a','player',temper('reach')).ready,false);
  const distant=develop(mature,temper('reach'));assert.deepEqual(projectionLimits(distant,'a',id),{tether:4*circle,guidance:2*circle});assert.equal(inspectArcaneManifestation(distant,'a','player',temper('reach')).ready,false);
  const agile=develop(mature,temper('guidance'));assert.deepEqual(projectionLimits(agile,'a',id),{tether:3*circle,guidance:3*circle});
  mature=develop(fill(distant),temper('guidance'));assert.deepEqual(projectionLimits(mature,'a',id),{tether:4*circle,guidance:3*circle});
  assert.deepEqual(mature.arcane.a.middle.personalProjections[id],{...original,tempering:['reach','guidance']});
  assert.equal(mature.arcane.a.circle,circle);const invalid=structuredClone(mature);invalid.arcane.a.middle.personalProjections[id].tempering.push('reach');assert.throws(()=>validate(invalid),/invalid personal Arcane projection/);
  mature=step(fill(mature),'puppet');const end=mature.arcane.a.middle.sustained.until;
  assert.equal(inspectArcaneManifestation(mature,'a','player',guide(22)).ready,false);
  mature=develop(mature,guide(21));assert.deepEqual(mature.arcane.a.middle.sustained.projection,{x:21,y:0});
  assert.equal(inspectArcaneManifestation(mature,'a','player',guide(29)).ready,false);
  mature=develop(mature,guide(28));assert.deepEqual(mature.arcane.a.middle.sustained.projection,{x:28,y:0});
  assert.equal(mature.arcane.a.middle.sustained.until,end);assert.equal(av(mature).intermediate.projections[0].limits.tether,28);
  mature.actors.b.combatCoordinates.x=55;const remote=cast(mature);assert.ok(remote.ready,JSON.stringify(remote));assert.equal(cast(mature,false).ready,false);
  const before=structuredClone(mature.arcane.a.middle.personalProjections[id]),req={...q(mature,remote.targetId,remote.intent),inputs:remote.inputs},out=resolve(mature,req,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.deepEqual(out.result.combat.contact.origin,{x:28,y:0});assert.equal(out.state.arcane.a.middle.personalProjections[id].uses,before.uses+(out.result.success?1:0));assert.deepEqual(out.state.actors.a.combatCoordinates,mature.actors.a.combatCoordinates);validate(out.state);
 }
 // A disclosed rival may sever the actual tether, not strike the caster
 // by proxy, or erase their learned formula or proof.
 const {prepareArcane,applyArcane}=await import('./arcane.mjs');
 const counter=structuredClone(used.state);counter.actors.b={...rivalBody,controller:'defender',combatCoordinates:{location:'yard',x:25,y:0}};counter.arcane.b=rivalCircuit;
 counter.world.entities.caster={kind:'person',name:'Known caster',summary:'An arcanist',links:[{kind:'actor',id:'a'}],revision:counter.revision};counter.world.facts['fact-caster']={entityId:'caster',kind:'fact',text:'Known caster',discovery:'narrative',revision:counter.revision};counter.actors.b.knowledge.push('fact-caster');
 const target=t('sever-projection',{subject:id,expression:{owner:'a',point:{x:14,y:0}},seconds:3}),requestCounter={actorId:'b'};
 const cp=prepareArcane(counter,requestCounter,target);assert.ok(!cp.reason,JSON.stringify(cp));assert.equal(cp.action.dc,target.arcane.dc+7);
 const wrong=structuredClone(target);wrong.arcane.expression.point.x++;assert.equal(prepareArcane(counter,requestCounter,wrong).reason,'arcane-capability');
 const unobserved=structuredClone(counter);unobserved.actors.b.knowledge=unobserved.actors.b.knowledge.filter(k=>k!=='fact-caster');assert.equal(prepareArcane(unobserved,requestCounter,target).reason,'arcane-capability');
 const history=structuredClone(counter.arcane.a.middle.personalProjections),hp=counter.actors.a.living.health.hp;counter.actors.b.mana-=cp.action.cost;counter.time+=cp.action.seconds;
 const result=applyArcane(counter,requestCounter,cp,true);assert.equal(result.severedProjection.owner,'a');assert.equal(counter.arcane.a.middle.sustained.until,counter.time);assert.deepEqual(counter.arcane.a.middle.personalProjections,history);assert.equal(counter.actors.a.living.health.hp,hp);validate(counter);
 // The independent opponent learns an actual contact point from a
 // paid projected cast, not from the caster's private manifestation record.
 {
  const {combatAwareness}=await import('./npc-combat.mjs');
  let duel=structuredClone(s);
  duel.actors.b.combatCoordinates.x=25;duel.actors.b.controller='world';
  const health=duel.actors.b.living.health;health.hp=health.maxHp;health.stamina=health.maxStamina;
  duel.actors.b.agency={personality:{ambition:10,diligence:100,caution:80,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true};
  duel.world.entities.caster={...structuredClone(counter.world.entities.caster),revision:duel.revision};duel.world.facts['fact-caster']={...structuredClone(counter.world.facts['fact-caster']),revision:duel.revision};duel.actors.b.knowledge.push('fact-caster');
  validate(duel);assert.equal(combatAwareness(duel,'b').threats.size,0);
  const strike=cast(duel);assert.ok(strike.ready,JSON.stringify(strike));
  const attacked=resolve(duel,{...q(duel,strike.targetId,strike.intent),inputs:strike.inputs},'player');
  assert.equal(attacked.result.status,'committed',JSON.stringify(attacked.result));duel=attacked.state;
  const contact=combatAwareness(duel,'b').threats.get('a')?.projectionContact;
  assert.deepEqual(contact,{spell:id,index:0,point:{x:14,y:0}});assert.ok(duel.actors.b.living.health.hp);
  const stale=structuredClone(duel);stale.arcane.a.middle.sustained.projection.x=15;
  assert.equal(prepareArcane(stale,requestCounter,target).reason,'arcane-capability');
  const hidden=structuredClone(duel);delete hidden.actors.b.agency.memory.find(e=>e.projectionContact).projectionContact;
  assert.equal(combatAwareness(hidden,'b').threats.get('a')?.projectionContact,undefined);
  const forged=structuredClone(duel);forged.actors.b.agency.memory.find(e=>e.projectionContact).projectionContact.index=1;
  assert.throws(()=>validate(forged),/invalid observed projection contact/);
  const plan=prepareArcane(duel,requestCounter,target);assert.ok(!plan.reason,JSON.stringify(plan));
  // In a real contested release the same independently chosen native
  // counter can finish first. The interrupted cast pays its ordinary
  // failed-cast cost but has no contact, proof, or extra damage.
  {
   const battle=structuredClone(duel);
   // Allow the previous real contact's tempo recovery to finish; retain
   // the observed tether, its original expiry and the opponent's agency.
   battle.time=Math.max(battle.time,battle.actors.a.combatRecovery?.until??0);
   const spec={arcaneCast:{spell:id,application:'heat',opponent:'b',tempo:'heavy',investment:1,projection:true}};
   const preview=inspectCombatComposition(battle,'a','player',spec);assert.ok(preview.ready,JSON.stringify(preview));assert.ok(preview.seconds>plan.action.seconds);
   const history=structuredClone(battle.arcane.a.middle.personalProjections),hp=battle.actors.b.living.health.hp;
   const req={...q(battle,preview.targetId,'attempt'),inputs:preview.inputs},out=resolveEncounter(battle,req,'player');
   assert.equal(out.result.status,'committed',JSON.stringify(out.result));
   const exchange=out.result.combat.exchange;assert.equal(exchange?.reaction.kind,'projection-severance',JSON.stringify(out.result));assert.equal(exchange.reaction.established,true);
   assert.equal(out.result.combat.interrupted,'arcane-capability');assert.equal(out.result.combat.damage,0);assert.equal(out.state.actors.b.living.health.hp,hp);
   assert.equal(out.state.time,battle.time+plan.action.seconds);assert.equal(out.state.arcane.a.middle.sustained.until,out.state.time);
   assert.equal(out.state.actors.b.mana,battle.actors.b.mana-plan.action.cost);assert.equal(out.result.manaDelta,-preview.expenditure.find(x=>x.resource==='mana').amount);
   assert.deepEqual(out.state.arcane.a.middle.personalProjections,history);assert.deepEqual(resolveEncounter(out.state,req,'player'),{state:out.state,result:out.result});validate(out.state);
  }
  // An independently committed direct spell can meet an established
  // projected release at the same instant, without moving the caster or
  // consuming the projection itself. Earlier severance remains above.
  {
   const battle=structuredClone(duel);battle.time=Math.max(battle.time,battle.actors.a.combatRecovery?.until??0);
   const rival=battle.actors.b;rival.agency.personality={ambition:100,diligence:80,caution:0,compassion:10,sociability:10};
   // The rival witnessed the outlet but has no independently known
   // caster identity fact for a native severance operation in this branch.
   rival.knowledge=rival.knowledge.filter(k=>k!=='fact-caster');
   const spec={arcaneCast:{spell:id,application:'heat',opponent:'b',tempo:'quick',investment:1,projection:true}};
   const p=inspectCombatComposition(battle,'a','player',spec);assert.ok(p.ready,JSON.stringify(p));
   battle.targets['reciprocal-projection']={location:'yard',progress:0,context:{actorId:'b',description:'Return a prepared spell',dc:1,cost:0,seconds:p.seconds,uses:1,requiresKnowledge:['fact-manual'],successFacts:[]},arcaneUse:{spell:'spell-6',application:'heat'},combat:{kind:'strike',opponent:'a',damage:1,damageKind:'magical',scaling:'native',repeatable:true}};
   rival.agency.goals=[{id:'reciprocal',targetId:'reciprocal-projection',intent:'attempt',motive:'survival',priority:100,repeat:true,done:false}];
   validate(battle);const req={...q(battle,p.targetId,'attempt'),inputs:p.inputs},out=resolveEncounter(battle,req,'player');
   assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.combat.exchange?.simultaneous,true,JSON.stringify(out.result));assert.equal(out.result.combat.exchange.reaction.kind,'strike');
   assert.equal(out.state.time,battle.time+p.seconds);assert.equal(out.state.revision,battle.revision+2);assert.equal(out.result.manaDelta,-p.expenditure.find(x=>x.resource==='mana').amount);
   assert.deepEqual(out.state.actors.a.combatCoordinates,battle.actors.a.combatCoordinates);assert.equal(out.state.arcane.a.middle.sustained.until,battle.arcane.a.middle.sustained.until);
   assert.equal(out.state.arcane.a.middle.personalProjections[id].uses,battle.arcane.a.middle.personalProjections[id].uses+(out.result.success?1:0));
   assert.equal(out.state.actors.b.living.health.hp,battle.actors.b.living.health.hp-out.result.combat.damage);assert.equal(out.state.actors.a.living.health.hp,battle.actors.a.living.health.hp-out.result.combat.exchange.reaction.damage);
   assert.deepEqual(resolveEncounter(out.state,req,'player'),{state:out.state,result:out.result});validate(out.state);
  }
  const request=nextNpcTurn(duel,'world');assert.ok(request);
  const cut=resolve(duel,request,'world');assert.equal(cut.result.status,'committed',JSON.stringify(cut.result));
  assert.equal(cut.result.arcaneCultivation?.kind,'sever-projection',JSON.stringify(cut.result));assert.ok(cut.result.success,JSON.stringify(cut.result));
  assert.equal(cut.result.manaDelta,-plan.action.cost);
  assert.equal(cut.state.arcane.a.middle.sustained.until,cut.state.time);
  assert.equal(cut.state.actors.a.living.health.hp,duel.actors.a.living.health.hp);
  assert.deepEqual(cut.state.arcane.a.middle.personalProjections,duel.arcane.a.middle.personalProjections);
  assert.deepEqual(resolve(cut.state,request,'world'),cut);validate(cut.state);
 }
 // Once a distinct learned spell has actually been routed, the caster may
 // transform a single sustained figure into a divided apparatus.
 let divided=structuredClone(used.state);
 const dividedDesign={name:'Court of Two Lanterns',appearance:'Two paper figures share one luminous thread',offset:{x:-14,y:0}};
 if(divided.arcane.a.middle.sustained.until>divided.time)divided.time=divided.arcane.a.middle.sustained.until;
 divided=step(fill(divided),'puppet');divided=step(divided,'guide');
 const divTarget=t('divide-projection',{subject:id,expression:dividedDesign,seconds:8});
 const reg=gm(divided,{targets:{divide:divTarget,'guide-echo':t('guide-projection',{subject:id,expression:{x:-7,y:0,outlet:1},seconds:3})}});assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));divided=reg.state;
 const originalUntil=divided.arcane.a.middle.sustained.until;const beforeDivide=divided.actors.a.mana;
 divided=step(divided,'divide');assert.equal(divided.actors.a.mana,beforeDivide-2*mu-divided.arcaneLaws.ac.middle.refineCost);assert.equal(divided.arcane.a.middle.sustained.until,originalUntil);assert.deepEqual(divided.arcane.a.middle.sustained.echo,{x:-14,y:0});
 assert.equal(divided.arcane.a.middle.personalProjections[id].applications['spell-1'],1);reject(divided,'divide');
 divided=step(divided,'guide-echo');assert.deepEqual(divided.arcane.a.middle.sustained.echo,{x:-7,y:0});assert.deepEqual(divided.arcane.a.middle.sustained.projection,{x:14,y:0});
 const second={arcaneCast:{spell:id,application:'heat',opponent:'b',tempo:'quick',investment:1,projection:true,outlet:1}};
 assert.equal(inspectCombatComposition(divided,'a','player',second).ready,false);
 divided.actors.b.combatCoordinates.x=-30;const secondPlan=inspectCombatComposition(divided,'a','player',second);assert.ok(secondPlan.ready,JSON.stringify(secondPlan));const secondReq={...q(divided,secondPlan.targetId,secondPlan.intent),inputs:secondPlan.inputs},secondHit=resolve(divided,secondReq,'player');assert.equal(secondHit.result.status,'committed',JSON.stringify(secondHit.result));assert.equal(secondHit.state.actors.a.mana,divided.actors.a.mana-secondPlan.expenditure.find(x=>x.resource==='mana').amount);assert.equal(secondHit.state.arcane.a.middle.personalProjections[id].uses,divided.arcane.a.middle.personalProjections[id].uses+(secondHit.result.success?1:0));assert.deepEqual(secondHit.result.combat.contact.origin,{x:-7,y:0});assert.equal(secondHit.result.spellUse.relay.index,1);validate(secondHit.state);
 // Secondary severance destroys just that outlet and leaves the primary
 // circuit and the learned transformation intact.
 const severed=structuredClone(secondHit.state);severed.actors.b={...rivalBody,controller:'defender',combatCoordinates:{location:'yard',x:-10,y:0}};severed.arcane.b=structuredClone(rivalCircuit);
 severed.world.entities.caster=structuredClone(counter.world.entities.caster);severed.world.facts['fact-caster']=structuredClone(counter.world.facts['fact-caster']);severed.actors.b.knowledge.push('fact-caster');
 const echoTarget=t('sever-projection',{subject:id,expression:{owner:'a',point:{x:-7,y:0}},seconds:3}),echoPlan=prepareArcane(severed,requestCounter,echoTarget);assert.ok(!echoPlan.reason,JSON.stringify(echoPlan));severed.actors.b.mana-=echoPlan.action.cost;severed.time+=echoPlan.action.seconds;applyArcane(severed,requestCounter,echoPlan,true);assert.equal(severed.arcane.a.middle.sustained.echo,null);assert.equal(severed.arcane.a.middle.sustained.until,originalUntil);assert.equal(severed.arcane.a.middle.personalProjections[id].division.name,dividedDesign.name);validate(severed);
 // Restoring only the severed echo is a paid repair, not a new
 // manifestation. The same personal geometry remains part of its design.
 {
  const {inspectArcaneManifestation}=await import('./engine.mjs');
  const design={kind:'restore-projection-outlet',subject:id,expression:{outlet:1}};
  const local=nativeProgressionOptions(severed,'a','player').find(x=>x.kind===design.kind&&x.subject===id);
  assert.ok(local,JSON.stringify(nativeProgressionOptions(severed,'a','player')));
  const plan=inspectArcaneManifestation(severed,'a','player',design);
  assert.ok(plan.ready,JSON.stringify(plan));assert.equal(plan.manaCost,mu);
  const dry=structuredClone(severed);dry.actors.a.mana=mu-1;assert.equal(inspectArcaneManifestation(dry,'a','player',design).ready,false);
  const late=structuredClone(severed);late.time=originalUntil-5;assert.equal(inspectArcaneManifestation(late,'a','player',design).ready,false);
  const collision=structuredClone(severed);collision.actors.a.combatCoordinates.x=28;assert.equal(inspectArcaneManifestation(collision,'a','player',design).ready,false);
  assert.equal(inspectArcaneManifestation(secondHit.state,'a','player',design).ready,false);
  const request={...q(severed,plan.targetId,plan.intent),inputs:plan.inputs},out=resolve(severed,request,'player');assert.ok(out.result.success,JSON.stringify(out.result));
  assert.equal(out.result.manaDelta,-mu);assert.equal(out.state.time,severed.time+6);
  assert.deepEqual(out.result.arcaneCultivation.restoredProjectionOutlet,{spell:id,index:1,point:{x:-14,y:0}});
  assert.equal(out.state.arcane.a.middle.sustained.until,originalUntil);
  assert.deepEqual(out.state.arcane.a.middle.sustained.projection,severed.arcane.a.middle.sustained.projection);
  assert.deepEqual(out.state.arcane.a.middle.personalProjections,severed.arcane.a.middle.personalProjections);
  assert.deepEqual(out.state.actors.b.living.health,severed.actors.b.living.health);
  assert.equal(inspectArcaneManifestation(out.state,'a','player',design).ready,false);
  assert.deepEqual(resolve(out.state,request,'player'),out);validate(out.state);
 }
 severed.time=originalUntil;const rebuilt=step(fill(severed),'puppet');assert.deepEqual(rebuilt.arcane.a.middle.sustained.echo,{x:-14,y:0});assert.equal(rebuilt.arcane.a.middle.personalProjections[id].applications['spell-1'],1);validate(rebuilt);
 // An independent caster can choose a useful echo repair in combat.
 // Begin from a fresh divided circuit, then actually sever the echo.
 {
  let duel=step(structuredClone(rebuilt),'guide');
  duel.actors.b.combatCoordinates.x=-10;
  const cutPlan=prepareArcane(duel,requestCounter,t('sever-projection',{subject:id,expression:{owner:'a',point:{x:-14,y:0}},seconds:3}));
  assert.ok(!cutPlan.reason,JSON.stringify(cutPlan));
  duel.actors.b.mana-=cutPlan.action.cost;duel.time+=cutPlan.action.seconds;applyArcane(duel,requestCounter,cutPlan,true);
  assert.equal(duel.arcane.a.middle.sustained.echo,null);
  for(const actor of Object.values(duel.actors)){const h=actor.living?.health;if(h){h.hp=h.maxHp;h.stamina=h.maxStamina;}}
  duel.actors.a.controller='world';duel.actors.a.agency={personality:{ambition:100,diligence:100,caution:0,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true};
  duel.actors.b.combatCoordinates.x=2;
  duel.targets['repair-probe']={location:'yard',progress:0,context:{actorId:'b',description:'A probing strike',dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:1,damageKind:'kinetic',repeatable:true}};
  validate(duel);const probe=resolve(duel,{...q(duel,'repair-probe','attempt'),actorId:'b'},'defender');assert.equal(probe.result.status,'committed',JSON.stringify(probe.result));duel=probe.state;
  duel.actors.b.combatCoordinates.x=-40;
  duel.time=Math.max(duel.time,duel.actors.a.agency.routine.nextAt);
  const echoCast={arcaneCast:{spell:id,application:'heat',opponent:'b',tempo:'quick',investment:1,projection:true,outlet:1}};
  assert.equal(inspectCombatComposition(duel,'a','gm',echoCast).ready,false);
  const req=nextNpcTurn(duel,'world');assert.ok(req);
  const repair=resolve(duel,req,'world');assert.equal(repair.result.status,'committed',JSON.stringify(repair.result));assert.equal(repair.result.arcaneCultivation?.kind,'restore-projection-outlet',JSON.stringify(repair.result));assert.ok(repair.result.success,JSON.stringify(repair.result));
  assert.equal(repair.result.manaDelta,-mu);assert.equal(repair.state.time,duel.time+6);
  assert.deepEqual(repair.state.arcane.a.middle.sustained.echo,{x:-14,y:0});
  assert.equal(repair.state.arcane.a.middle.sustained.until,duel.arcane.a.middle.sustained.until);
  assert.deepEqual(repair.state.arcane.a.middle.personalProjections,duel.arcane.a.middle.personalProjections);
  assert.equal(repair.state.actors.b.living.health.hp,duel.actors.b.living.health.hp);
  assert.ok(inspectCombatComposition(repair.state,'a','gm',echoCast).ready);
  assert.deepEqual(resolve(repair.state,req,'world'),repair);validate(repair.state);
 }
 // A real bodily movement is capable of breaking a stretched magical
 // tether. Test the paid shared movement path, not a manufactured hit.
 {
  const movement=(from,to)=>({location:'yard',progress:0,context:{actorId:'a',description:'Traverse the disclosed yard',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'reposition',from:{x:from,y:0},to:{x:to,y:0},repeatable:true}});
  const exercise=(state,from,to)=>{const copy=structuredClone(state);copy.actors.a.living.health.stamina=copy.actors.a.living.health.maxStamina;
   const registered=gm(copy,{targets:{'tether-movement':movement(from,to)}});assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));
   const before=registered.state,req=q(before,'tether-movement','attempt'),out=resolve(before,req,'player');
   assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.combat.moved,true);assert.deepEqual(out.state.actors.a.combatCoordinates,{location:'yard',x:to,y:0});
   assert.equal(out.result.manaDelta,0);assert.ok(out.result.staminaDelta<0);assert.equal(out.state.actors.a.living.health.hp,before.actors.a.living.health.hp);
   assert.deepEqual(out.state.arcane.a.middle.personalProjections,before.arcane.a.middle.personalProjections);
   assert.deepEqual(resolve(out.state,req,'player'),out);validate(out.state);return out;
  };
  const boundary=exercise(s,0,-7);assert.equal(boundary.result.combat.projectionLoss,undefined);assert.equal(boundary.state.arcane.a.middle.sustained.until,expiry);
  const broken=exercise(s,0,-8);assert.deepEqual(broken.result.combat.projectionLoss,[{actorId:'a',spell:id,outlets:[0],reason:'tether-overextended'}]);assert.equal(broken.state.arcane.a.middle.sustained.until,broken.state.time);
  const returning=structuredClone(broken.state);const reg=gm(returning,{targets:{'return-to-tether':movement(-8,0)}});assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));
  const back=resolve(reg.state,q(reg.state,'return-to-tether','attempt'),'player');assert.equal(back.result.status,'committed',JSON.stringify(back.result));assert.equal(av(back.state).intermediate.projections[0].active,false);
  const echo=exercise(rebuilt,0,8);assert.deepEqual(echo.result.combat.projectionLoss,[{actorId:'a',spell:id,outlets:[1],reason:'tether-overextended'}]);assert.equal(echo.state.arcane.a.middle.sustained.echo,null);assert.equal(echo.state.arcane.a.middle.sustained.until,rebuilt.arcane.a.middle.sustained.until);
  assert.deepEqual(echo.state.arcane.a.middle.sustained.projection,rebuilt.arcane.a.middle.sustained.projection);
 }
 // Coordinating two outlets is earned by real application through both,
 // not by naming the division or waiting for the next Circle.
 {
  const {inspectArcaneManifestation}=await import('./engine.mjs');
  const design={kind:'coordinate-projection',subject:id,expression:{primary:{x:10,y:0},echo:{x:-5,y:0}}};
  const unproven={...design,expression:{primary:{x:10,y:0},echo:{x:-10,y:0}}};
  assert.equal(inspectArcaneManifestation(divided,'a','player',unproven).ready,false);
  let pair=structuredClone(rebuilt);
  const task={location:'yard',progress:0,context:{actorId:'a',description:'Warm a disclosed mechanism through the second lantern',dc:1,cost:0,seconds:pair.arcaneSpells[id].seconds,uses:1,requiresKnowledge:['fact-mechanism'],successFacts:['fact-pair-heated']},arcaneUse:{spell:id,application:'heat',projection:true,outlet:1,point:{x:-14,y:0}}};
  const registered=gm(pair,{facts:{'fact-pair-heated':{entityId:'mechanism',text:'The second lantern heats the seal',kind:'fact',discovery:'resolved'}},targets:{'pair-proof':task}});assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));
  pair=registered.state;const proof=resolve(pair,q(pair,'pair-proof','attempt'),'player');assert.ok(proof.result.success,JSON.stringify(proof.result));pair=proof.state;
  assert.deepEqual(pair.arcane.a.middle.personalProjections[id].outletWitnesses,[0,1]);
  const cost=2*Math.ceil(mu/3),plan=inspectArcaneManifestation(pair,'a','player',design);assert.ok(plan.ready,JSON.stringify(plan));assert.equal(plan.manaCost,cost);assert.equal(plan.seconds,4);
  const legacy=structuredClone(pair);delete legacy.arcane.a.middle.personalProjections[id].outletWitnesses;validate(legacy);assert.equal(inspectArcaneManifestation(legacy,'a','player',design).ready,false);
  const fake=structuredClone(pair);fake.arcane.a.middle.personalProjections[id].outletWitnesses.push(1);assert.throws(()=>validate(fake),/invalid personal Arcane projection/);
  const dry=structuredClone(pair);dry.actors.a.mana=cost-1;assert.equal(inspectArcaneManifestation(dry,'a','player',design).ready,false);
  const late=structuredClone(pair);late.time=late.arcane.a.middle.sustained.until-3;assert.equal(inspectArcaneManifestation(late,'a','player',design).ready,false);
  for(const expression of [{primary:{x:22,y:0},echo:{x:-5,y:0}},{primary:{x:10,y:0},echo:{x:10,y:0}},{primary:{x:0,y:0},echo:{x:-5,y:0}}])assert.equal(inspectArcaneManifestation(pair,'a','player',{...design,expression}).ready,false);
  const req={...q(pair,plan.targetId,plan.intent),inputs:plan.inputs},moved=resolve(pair,req,'player');assert.ok(moved.result.success,JSON.stringify(moved.result));
  assert.equal(moved.result.manaDelta,-cost);assert.equal(moved.state.time,pair.time+4);
  assert.deepEqual(moved.result.arcaneCultivation.coordinatedProjection,{spell:id,...design.expression});
  assert.deepEqual(moved.state.arcane.a.middle.sustained,{...pair.arcane.a.middle.sustained,projection:design.expression.primary,echo:design.expression.echo});
  assert.deepEqual(moved.state.arcane.a.middle.personalProjections,pair.arcane.a.middle.personalProjections);
  assert.deepEqual(moved.state.actors.a.combatCoordinates,pair.actors.a.combatCoordinates);
  assert.deepEqual(moved.state.actors.b.living.health,pair.actors.b.living.health);
  assert.deepEqual(resolve(moved.state,req,'player'),moved);validate(moved.state);
 }
 // The same outlet can perform a known non-combat task at a real
 // authored point. The effect is the existing contextual success fact.
 {
  let work=structuredClone(hit.state);
  const task=(x,fact)=>({location:'yard',progress:0,context:{actorId:'a',description:'Heat a distant sealed mechanism',dc:1,cost:0,seconds:work.arcaneSpells[id].seconds,uses:1,requiresKnowledge:['fact-mechanism'],successFacts:[fact]},arcaneUse:{spell:id,application:'heat',projection:true,point:{x,y:0}}});
  const reg=gm(work,{facts:{'fact-projected-opened':{entityId:'mechanism',text:'The remote seal opens',kind:'fact',discovery:'resolved'},'fact-projected-far':{entityId:'mechanism',text:'A farther seal opens',kind:'fact',discovery:'resolved'}},targets:{'projected-work':task(40,'fact-projected-opened'),'projected-too-far':task(50,'fact-projected-far')}});assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));work=reg.state;
  reject(work,'projected-too-far','arcane-capability','attempt');
  const before=work.actors.a.mana,req=q(work,'projected-work','attempt'),result=resolve(work,req,'player');assert.ok(result.result.success,JSON.stringify(result.result));assert.equal(result.result.spellUse.personalProjection,id);assert.ok(result.state.actors.a.knowledge.includes('fact-projected-opened'));assert.equal(result.state.actors.a.mana,before+result.result.spellUse.manaDelta);assert.deepEqual(result.state.actors.a.combatCoordinates,work.actors.a.combatCoordinates);assert.equal(result.state.arcane.a.middle.personalProjections[id].uses,2);assert.deepEqual(resolve(result.state,req,'player'),result);validate(result.state);
 }
 const broken=structuredClone(hit.state);broken.actors.a.combatCoordinates.x=-10;assert.equal(cast(broken).ready,false);
 const expired=structuredClone(hit.state);expired.time=expiry;assert.equal(cast(expired).ready,false);assert.equal(av(expired).intermediate.projections[0].active,false);assert.equal(expired.arcane.a.middle.personalProjections[id].uses,1);
});

/* Independent concept-first trajectories: neither inheritance supplies
   a formula, a manifestation, or a witnessed application by itself. */
async function personalManifestationFormula(s,name,components){
 const {inspectOriginalFormula}=await import('./engine.mjs');
 const p=inspectOriginalFormula(s,'a','player',{name,components});assert.ok(p.ready,JSON.stringify(p));
 const request={...q(s,p.targetId,p.intent),inputs:p.inputs},out=resolve(s,request,'player');
 assert.ok(out.result.success,JSON.stringify(out.result));assert.deepEqual(resolve(out.state,request,'player'),out);
 s=out.state;const id=p.spellId;
 while(s.arcane.a.spells[id].practice<av(s).spells[id].requiredPractice)s=step(fill(s),id+'-practice');
 s=step(fill(s),id+'-prove');
 const reg=gm(s,{targets:{[id+'-personal-refine']:t('refine-spell',{subject:id}),[id+'-personal-integrate']:t('integrate-circuit',{subject:id})}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));
 s=step(fill(reg.state),id+'-personal-refine');s=step(fill(s),id+'-personal-integrate');
 return [s,id];
}
test('a rescue Arcanist with an evolved Astral Heart earns and maintains a mobile cooling Release',async()=>{
 const {inspectArcaneManifestation,inspectSpellApplication}=await import('./engine.mjs');
 const trait='infinite-astral-mana-heart';
 let s=advancedReady(13,currentApexSetup(evolutionSetup(trait)));
 s=fill(evolveBoth(evolutionTargets(s,trait)));
 for(const essence of ['water','wind'])s=step(fill(s),'study-'+essence);
 s=fill(s);
 let subject;[s,subject]=await personalManifestationFormula(s,'Undertow Rescue Mantle',s.arcaneSpells['spell-13'].components.map(k=>k==='flame'?'water':k==='light'?'wind':k));
 assert.ok(av(s).spells[subject].applications.includes('cool'));assert.ok(av(s).spells[subject].applications.includes('ventilate'));
 assert.equal(av(s).constitutions.find(x=>x.id===trait).architecture.stage,2);
 assert.equal(s.arcane.a.advanced.personalReleases?.[subject],undefined);
 const task={...structuredClone(s.targets['cast-13']),progress:0,context:{...structuredClone(s.targets['cast-13'].context),description:'Cool the overheated rescue winch',uses:1},arcaneUse:{spell:subject,application:'cool',manifestation:'release'}};
 const reg=gm(s,{targets:{'undertow-work':task,'undertow-renew':t('renew-manifestation',{subject:'release'})}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=fill(reg.state);
 if(av(s).advanced.release?.active)s.time=s.arcane.a.advanced.release.until;
 const design={kind:'raise-release',subject,expression:{mode:'mantle'}};
 const raised=inspectArcaneManifestation(s,'a','player',design);assert.ok(raised.ready,JSON.stringify(raised));
 const request={...q(s,raised.targetId,raised.intent),inputs:raised.inputs},out=resolve(s,request,'player');
 assert.ok(out.result.success,JSON.stringify(out.result));assert.equal(out.result.manaDelta,-raised.manaCost);s=out.state;
 const p=inspectSpellApplication(s,'a','player','undertow-work',subject);assert.ok(p.ready,JSON.stringify(p));
 const use={...q(s,p.targetId,p.intent),inputs:p.inputs},used=resolve(s,use,'player');assert.ok(used.result.success,JSON.stringify(used.result));
 assert.equal(used.result.manaDelta,-p.manaCost);assert.deepEqual(used.state.arcane.a.advanced.personalReleases[subject].witnessed,[subject]);
 assert.deepEqual(resolve(used.state,use,'player'),used);s=used.state;
 const old=structuredClone(s.arcane.a.advanced.release),identity=structuredClone(s.arcane.a.advanced.personalReleases[subject]);
 const expired=structuredClone(s);expired.time=old.until;reject(expired,'undertow-renew');
 s.time=old.until-10;const mana=s.actors.a.mana;s=step(s,'undertow-renew');
 assert.ok(s.arcane.a.advanced.release.until>old.until);assert.equal(s.actors.a.mana,mana-8);assert.deepEqual(s.arcane.a.advanced.personalReleases[subject],identity);
 const dismissal=nativeProgressionOptions(s,'a','player').find(x=>x.kind==='dismiss-release'&&x.subject===subject);assert.ok(dismissal);
 s=step(s,dismissal.targetId);assert.equal(av(s).advanced.release.active,false);assert.deepEqual(s.arcane.a.advanced.personalReleases[subject],identity);
 const again=nativeProgressionOptions(s,'a','player').find(x=>x.kind==='raise-release'&&x.subject===subject);assert.ok(again);
 s=step(s,again.targetId);assert.equal(av(s).advanced.release.signature,subject);assert.deepEqual(s.arcane.a.advanced.personalReleases[subject],identity);validate(s);
});
test('a Myriad Element Origin Arcanist builds a non-flame observatory Domain and World through actual applications',async()=>{
 const {inspectSpellApplication}=await import('./engine.mjs');
 const trait='myriad-element-origin';
 let s=apexReady(16,currentApexSetup(evolutionSetup(trait)));
 s=step(fill(s),'express');
 for(const essence of ['vigor','wind'])s=step(fill(s),'study-'+essence);
 let domain,secondary,root,member;
 const base=s.arcaneSpells['spell-15'].components,apex=s.arcaneSpells['spell-16'].components;
 [s,domain]=await personalManifestationFormula(s,'Living Observatory Lattice',base.map(k=>k==='flame'?'vigor':k));
 [s,secondary]=await personalManifestationFormula(s,'Observatory Breathing Windows',base.map(k=>k==='flame'?'wind':k));
 [s,root]=await personalManifestationFormula(s,'World of the Breathing Observatory',apex.map(k=>k==='flame'?'vigor':k));
 [s,member]=await personalManifestationFormula(s,'World of the Open Sky',apex.map(k=>k==='flame'?'wind':k));
 const task=(spell,application,manifestation,description)=>({...structuredClone(s.targets['cast-16']),progress:0,context:{...structuredClone(s.targets['cast-16'].context),description,uses:1},arcaneUse:{spell,application,manifestation}});
 const reg=gm(s,{targets:{'observatory-domain':t('raise-domain',{subject:domain,expression:{mode:'lattice',secondary}}),'observatory-domain-use':task(domain,'illuminate','domain','Illuminate a delicate astronomical scale'),'observatory-world':t('raise-world',{subject:root,expression:{mode:'world',domain}}),'observatory-root-use':task(root,'illuminate','world','Read the light on the meridian instrument'),'observatory-member':t('develop-application',{subject:member,expression:{mode:'application',form:'world',parent:root}}),'observatory-air':task(member,'ventilate','world','Ventilate the occupied observing chamber')}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=fill(reg.state);
 if(av(s).advanced.domain?.active)s.time=s.arcane.a.advanced.domain.until;
 reject(s,'observatory-world');s=step(s,'observatory-domain');reject(s,'observatory-world');
 const use=(state,target,spell)=>{
  const p=inspectSpellApplication(state,'a','player',target,spell);assert.ok(p.ready,JSON.stringify(p));
  const request={...q(state,p.targetId,p.intent),inputs:p.inputs},out=resolve(state,request,'player');assert.ok(out.result.success,JSON.stringify(out.result));
  assert.equal(out.result.manaDelta,-p.manaCost);assert.deepEqual(resolve(out.state,request,'player'),out);validate(out.state);return out.state;
 };
 s=use(s,'observatory-domain-use',domain);s=step(s,'observatory-world');
 reject(s,'observatory-member');s=use(s,'observatory-root-use',root);s=step(s,'observatory-member');
 assert.deepEqual(s.arcane.a.apex.personalWorlds[root].witnessed,[root]);
 s=use(s,'observatory-air',member);const history=structuredClone(s.arcane.a.apex.personalWorlds[root]);
 assert.deepEqual(history.witnessed,[root,member]);assert.equal(history.domain,domain);
 assert.equal(av(s).constitutions.find(x=>x.id===trait).gift,'elements');
 const dismiss=nativeProgressionOptions(s,'a','player').find(x=>x.kind==='dismiss-world'&&x.subject===root);assert.ok(dismiss);
 s=step(s,dismiss.targetId);assert.equal(av(s).apex.world.active,false);assert.deepEqual(s.arcane.a.apex.personalWorlds[root],history);
 s.time=Math.max(s.time,s.arcane.a.advanced.domain.until);s=fill(s);
 // At Circle 15 a personal World still requires its actual live Domain.
 assert.ok(!nativeProgressionOptions(s,'a','player').some(x=>x.kind==='raise-world'&&x.subject===root));
 const domainAgain=nativeProgressionOptions(s,'a','player').find(x=>x.kind==='raise-domain'&&x.subject===domain);assert.ok(domainAgain);
 s=step(s,domainAgain.targetId);
 const again=nativeProgressionOptions(s,'a','player').find(x=>x.kind==='raise-world'&&x.subject===root);assert.ok(again);
 const restored=step(s,again.targetId);assert.deepEqual(restored.arcane.a.apex.personalWorlds[root],history);validate(restored);
});

test('a First Arcana cartographer guides witnessed celestial apertures rather than replacing or extending the Release',async()=>{
 const {inspectArcaneManifestation,inspectSpellApplication}=await import('./engine.mjs');
 let s=advancedReady(13,currentApexSetup(evolutionSetup('eyes-first-arcana')));
 s=step(fill(s),'express');s=step(fill(s),'study-wind');
 const peer=structuredClone(s.actors.a),peerArcane=structuredClone(s.arcane.a);
 let subject;[s,subject]=await personalManifestationFormula(s,'Wandering Celestial Atlas',s.arcaneSpells['spell-13'].components.map(k=>k==='flame'?'wind':k));
 s=fill(s);s.actors.a.combatCoordinates={location:'yard',x:0,y:0};
 const task=(point,application,description,fact)=>({location:'yard',progress:0,context:{actorId:'a',description,dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:['fact-mechanism'],successFacts:[fact]},arcaneUse:{spell:'spell-13',application,point}});
 const reg=gm(s,{facts:{'fact-atlas-east':{entityId:'mechanism',kind:'fact',text:'The eastern star inscription is legible',discovery:'resolved'},'fact-atlas-north':{entityId:'mechanism',kind:'fact',text:'The northern star inscription is legible',discovery:'resolved'}},targets:{'atlas-first':task({x:50,y:0},'illuminate','Illuminate an inaccessible eastern star inscription','fact-atlas-east'),'atlas-second':task({x:12,y:44},'illuminate','Trace the northern star inscription','fact-atlas-north')}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 const design={kind:'raise-release',subject,expression:{mode:'relay',form:'Two wandering rings inscribed with celestial coordinates',anchors:[{x:24,y:0},{x:-12,y:0}]}};
 const execute=(state,design,actor='a',principal='player')=>{
  const p=inspectArcaneManifestation(state,actor,principal,design);assert.ok(p.ready,JSON.stringify(p));
  const request={...q(state,p.targetId,p.intent),actorId:actor,inputs:p.inputs},out=resolve(state,request,principal);
  assert.ok(out.result.success,JSON.stringify(out.result));assert.equal(out.result.manaDelta,-p.manaCost);assert.equal(out.state.time,state.time+p.seconds);assert.deepEqual(resolve(out.state,request,principal),out);validate(out.state);return out;
 };
 if(av(s).advanced.release?.active)s.time=s.arcane.a.advanced.release.until;
 s=execute(s,design).state;
 const guide={kind:'guide-release-outlet',subject,expression:{index:0,point:{x:12,y:18}}},selection={spell:subject,manifestation:'release',relay:0};
 assert.equal(inspectArcaneManifestation(s,'a','player',guide).ready,false);
 assert.equal(inspectSpellApplication(s,'a','player','atlas-second',selection).ready,false);
 const use=(state,target)=>{
  const p=inspectSpellApplication(state,'a','player',target,selection);assert.ok(p.ready,JSON.stringify(p));
  const request={...q(state,target,p.intent),inputs:p.inputs},out=resolve(state,request,'player');assert.ok(out.result.success,JSON.stringify(out.result));assert.equal(out.result.manaDelta,-p.manaCost);assert.deepEqual(resolve(out.state,request,'player'),out);validate(out.state);return out;
 };
 s=use(s,'atlas-first').state;
 const old=structuredClone(s.arcane.a.advanced.personalReleases[subject]),until=s.arcane.a.advanced.release.until,body=structuredClone(s.actors.a.combatCoordinates);
 // The same law is available to a genuinely autonomous caster. The
 // current observed threat and the funded array determine its choice.
 {
  const {inspectCombatComposition}=await import('./engine.mjs');
  let npc=structuredClone(s);npc.actors.b={...structuredClone(peer),controller:'defender',combatCoordinates:{location:'yard',x:2,y:0}};npc.arcane.b=structuredClone(peerArcane);
  for(const actor of Object.values(npc.actors)){const h=actor.living?.health;if(h){h.hp=h.maxHp;h.stamina=h.maxStamina;}}
  npc.actors.a.controller='world';npc.actors.a.agency={personality:{ambition:100,diligence:100,caution:0,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true};
  npc.world.entities.atlasRival={kind:'person',name:'Known pursuer',summary:'Local arcanist',links:[{kind:'actor',id:'b'}],revision:npc.revision};
  npc.world.facts['fact-atlas-rival']={entityId:'atlasRival',kind:'fact',text:'Known pursuer',discovery:'narrative',revision:npc.revision};npc.actors.a.knowledge.push('fact-atlas-rival');
  npc.targets['atlas-probe']={location:'yard',progress:0,context:{actorId:'b',description:'A probing strike',dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:1,damageKind:'kinetic',repeatable:true}};
  validate(npc);const contact=resolve(npc,{...q(npc,'atlas-probe','attempt'),actorId:'b'},'defender');assert.equal(contact.result.status,'committed',JSON.stringify(contact.result));npc=contact.state;
  npc.actors.b.combatCoordinates={location:'yard',x:12,y:44};npc.time=Math.max(npc.time,npc.actors.a.agency.routine.nextAt);
  const cast={arcaneCast:{spell:subject,application:'move',opponent:'b',tempo:'quick',investment:1,manifestation:'release',relay:0}};
  assert.equal(inspectCombatComposition(npc,'a','gm',cast).ready,false);
  const request=nextNpcTurn(npc,'world');assert.ok(request);
  const guided=resolve(npc,request,'world');assert.equal(guided.result.status,'committed',JSON.stringify(guided.result));
  assert.equal(guided.result.arcaneCultivation?.kind,'guide-release-outlet',JSON.stringify(guided.result));assert.ok(guided.result.success,JSON.stringify(guided.result));
  assert.equal(guided.result.manaDelta,-Math.ceil(av(s).spells[subject].mu/3));assert.equal(guided.state.time,npc.time+6);
  assert.equal(guided.state.actors.b.living.health.hp,npc.actors.b.living.health.hp);
  assert.deepEqual(guided.state.actors.a.combatCoordinates,body);assert.equal(guided.state.arcane.a.advanced.release.until,until);
  assert.ok(inspectCombatComposition(guided.state,'a','gm',cast).ready);assert.deepEqual(resolve(guided.state,request,'world'),guided);validate(guided.state);
 }

 assert.equal(inspectArcaneManifestation(s,'a','player',{...guide,expression:{index:0,point:{x:25,y:0}}}).ready,false);
 assert.equal(inspectArcaneManifestation(s,'a','player',{...guide,expression:{index:0,point:{x:-12,y:0}}}).ready,false);
 const disabled=structuredClone(s);disabled.arcane.a.advanced.release.disabledOutlets=[0];assert.equal(inspectArcaneManifestation(disabled,'a','player',guide).ready,false);
 const moved=execute(s,guide);s=moved.state;
 assert.deepEqual(moved.result.arcaneCultivation.guidedReleaseOutlet,{foundation:subject,index:0,point:{x:12,y:18}});
 assert.deepEqual(av(s).advanced.release.anchors,[{x:12,y:18},{x:-12,y:0}]);assert.deepEqual(s.actors.a.combatCoordinates,body);
 assert.equal(s.arcane.a.advanced.release.until,until);assert.deepEqual(s.arcane.a.advanced.personalReleases[subject],old);
 assert.equal(inspectArcaneManifestation(s,'a','player',guide).ready,false);
 const northern=use(s,'atlas-second');assert.deepEqual(northern.result.spellUse.relay,{index:0,origin:{x:12,y:18}});s=northern.state;
 // Counter-magic must contact the actual guided aperture, not its old place.
 let duel=structuredClone(s);duel.actors.b={...peer,controller:'defender',combatCoordinates:{location:'yard',x:12,y:18}};duel.arcane.b=peerArcane;
 duel.actors.b.knowledge=[...new Set([...duel.actors.b.knowledge,duel.arcaneSpells[subject].manual])];
 const sever={kind:'sever-release-outlet',subject:'spell-13',expression:{owner:'a',foundation:subject,index:0,point:{x:24,y:0}}};
 assert.equal(inspectArcaneManifestation(duel,'b','defender',sever).ready,false);
 duel=execute(duel,{...sever,expression:{...sever.expression,point:{x:12,y:18}}},'b','defender').state;
 assert.deepEqual(duel.arcane.a.advanced.release.disabledOutlets,[0]);assert.equal(duel.arcane.a.advanced.release.until,until);
 const repaired=execute(duel,{kind:'restore-release-outlet',subject,expression:{index:0}}).state;
 assert.deepEqual(av(repaired).advanced.release.anchors,[{x:12,y:18},{x:-12,y:0}]);assert.equal(repaired.arcane.a.advanced.release.disabledOutlets,undefined);
 s.time=until;s=fill(s);
 const again=execute(s,design).state;assert.deepEqual(av(again).advanced.release.anchors,[{x:24,y:0},{x:-12,y:0}]);assert.equal(again.arcane.a.advanced.release.outletPositions,undefined);assert.deepEqual(again.arcane.a.advanced.personalReleases[subject],old);
});

test('a furnace-architect evolves a demonstrated Release into differentiated celestial furnaces with real specialized routing',async()=>{
 const {inspectArcaneManifestation,inspectSpellApplication}=await import('./engine.mjs');
 let s=advancedReady(13,currentApexSetup(evolutionSetup('world-devouring-mana-core')));
 s=step(fill(s),'express');s=step(fill(s),'study-wind');s=step(fill(s),'study-vigor');
 let root,member;
 const base=s.arcaneSpells['spell-13'].components;
 [s,root]=await personalManifestationFormula(s,'Twin Hearts of the Star Furnace',base.map(k=>k==='light'?'vigor':k));
 [s,member]=await personalManifestationFormula(s,'Breath of the Hollow Star',base.map(k=>k==='flame'?'wind':k));
 s=fill(s);s.actors.a.combatCoordinates={location:'yard',x:0,y:0};
 const task=(spell,application,point,fact)=>({location:'yard',progress:0,context:{actorId:'a',description:'Conduct a disclosed distant furnace operation',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:['fact-mechanism'],successFacts:[fact]},arcaneUse:{spell,application,point}});
 const reg=gm(s,{facts:Object.fromEntries(['east','west','new-east','new-west'].map(id=>['fact-star-'+id,{entityId:'mechanism',kind:'fact',text:'The furnace operation '+id+' succeeds',discovery:'resolved'}])),targets:{'star-east':task('spell-13','heat',{x:50,y:0},'fact-star-east'),'star-west':task(member,'ventilate',{x:-38,y:0},'fact-star-west'),'star-new-east':task('spell-13','heat',{x:50,y:0},'fact-star-new-east'),'star-new-west':task(member,'ventilate',{x:-38,y:0},'fact-star-new-west')}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 const original={mode:'relay',form:'Two hollow miniature stars',anchors:[{x:24,y:0},{x:-12,y:0}]},specialized={...original,form:'A white furnace and a dark breathing star',outletSpells:[root,member]};
 const raise={kind:'raise-release',subject:root,expression:original},evolution={kind:'evolve-release',subject:root,expression:specialized};
 const execute=(state,design)=>{
  const p=inspectArcaneManifestation(state,'a','player',design);assert.ok(p.ready,JSON.stringify(p));
  const request={...q(state,p.targetId,p.intent),inputs:p.inputs},out=resolve(state,request,'player');
  assert.ok(out.result.success,JSON.stringify(out.result));assert.equal(out.result.manaDelta,-p.manaCost);assert.deepEqual(resolve(out.state,request,'player'),out);validate(out.state);return out.state;
 };
 const selection=(spell,relay)=>({spell,manifestation:'release',relay});
 const inspect=(state,target,spell,relay)=>inspectSpellApplication(state,'a','player',target,selection(spell,relay));
 const cast=(state,target,spell,relay)=>{
  const p=inspect(state,target,spell,relay);assert.ok(p.ready,JSON.stringify(p));
  const request={...q(state,p.targetId,p.intent),inputs:p.inputs},out=resolve(state,request,'player');
  assert.ok(out.result.success,JSON.stringify(out.result));assert.equal(out.result.manaDelta,-p.manaCost);assert.equal(out.result.spellUse.relay.index,relay);assert.deepEqual(resolve(out.state,request,'player'),out);validate(out.state);return out.state;
 };
 assert.equal(inspectArcaneManifestation(s,'a','player',{...raise,expression:specialized}).ready,false);
 s=execute(s,raise);s=cast(s,'star-east',root,0);
 s=execute(s,{kind:'develop-application',subject:member,expression:{mode:'application',form:'release',parent:root}});
 const unproved=structuredClone(s);unproved.time=unproved.arcane.a.advanced.release.until;
 assert.equal(inspectArcaneManifestation(unproved,'a','player',evolution).ready,false);
 s=cast(s,'star-west',member,1);
 const genericEast=inspect(s,'star-new-east',root,0),genericWest=inspect(s,'star-new-west',member,1);
 assert.ok(genericEast.ready&&genericWest.ready);
 assert.equal(inspectArcaneManifestation(s,'a','player',evolution).ready,false);
 const record=structuredClone(s.arcane.a.advanced.personalReleases[root]);
 s.time=s.arcane.a.advanced.release.until;s=fill(s);
 assert.equal(inspectArcaneManifestation(s,'a','player',{...evolution,expression:{...specialized,outletSpells:[root,root]}}).ready,false);
 assert.equal(inspectArcaneManifestation(s,'a','player',{...evolution,expression:{...specialized,anchors:[{x:23,y:0},{x:-12,y:0}]}}).ready,false);
 const preview=inspectArcaneManifestation(s,'a','player',evolution);assert.ok(preview.ready,JSON.stringify(preview));
 assert.equal(preview.manaCost,s.arcaneLaws.ac.advanced.releaseCost+av(s).spells[root].mu+av(s).spells[member].mu+s.arcaneLaws.ac.advanced.integrationCost);
 s=execute(s,evolution);
 const learned=s.arcane.a.advanced.personalReleases[root];assert.deepEqual(learned.witnessed,record.witnessed);assert.deepEqual(learned.relayWitnesses,record.relayWitnesses);assert.deepEqual(learned.outletSpells,[root,member]);
 // At the original east geometry both circuits are compatible, but only
 // the assigned formula can now be cast through that aperture.
 const generic={...structuredClone(s.targets['star-new-east']),arcaneUse:{spell:member,application:'ventilate',point:{x:50,y:0}}};
 const eastWind=gm(s,{targets:{'star-wrong-route':generic}});assert.equal(eastWind.result.status,'committed',JSON.stringify(eastWind.result));s=eastWind.state;
 assert.equal(inspect(s,'star-wrong-route',member,0).ready,false);
 const east=inspect(s,'star-new-east',root,0),west=inspect(s,'star-new-west',member,1);
 assert.ok(east.ready&&west.ready);assert.ok(east.manaCost<genericEast.manaCost&&west.manaCost<genericWest.manaCost);
 const expiry=s.arcane.a.advanced.release.until;
 s=cast(s,'star-new-east',root,0);s=cast(s,'star-new-west',member,1);assert.equal(s.arcane.a.advanced.release.until,expiry);
 s.time=expiry;s=fill(s);
 assert.equal(inspectArcaneManifestation(s,'a','player',raise).ready,false);
 const repeat=nativeProgressionOptions(s,'a','player').find(x=>x.kind==='raise-release'&&x.subject===root);assert.ok(repeat);
 s=step(s,repeat.targetId);assert.deepEqual(s.arcane.a.advanced.personalReleases[root].outletSpells,[root,member]);validate(s);
});

test('a World Magus evolves a personal World of Two Horizons to reconstruct surveyed terrain through a demonstrated astral link',async()=>{
 const {inspectArcaneManifestation,inspectSpellApplication}=await import('./engine.mjs');
 const {terrainCondition}=await import('./world-scope.mjs');
 let s=apexReady(19,currentApexSetup(evolutionSetup('infinite-astral-mana-heart')));
 s=step(fill(s),'express');s=step(fill(s),'study-vigor');
 let domain,secondary,root;
 const base=s.arcaneSpells['spell-15'].components;
 [s,domain]=await personalManifestationFormula(s,'Garden of the Near Horizon',base.map(k=>k==='focus'?'sovereignty':k));
 [s,secondary]=await personalManifestationFormula(s,'The Seed Beyond the Horizon',base.map(k=>k==='light'?'vigor':k));
 [s,root]=await personalManifestationFormula(s,'World of Two Horizons',s.arcaneSpells['spell-18'].components.filter(k=>k!=='focus'));
 const entity=(kind,name)=>({kind,name,summary:name,links:[]}),fact=entityId=>({entityId,text:'Surveyed geography',kind:'fact',discovery:'narrative'});
 const task=(spell,application,manifestation,location='yard',requiresKnowledge=['fact-mechanism'],successFacts=[])=>({...structuredClone(s.targets['cast-16']),location,progress:0,context:{...structuredClone(s.targets['cast-16'].context),uses:1,requiresKnowledge,successFacts},arcaneUse:{spell,application,manifestation}});
 const reg=gm(s,{entities:{'far-world':entity('world','The Far Horizon'),'far-region':entity('region','Broken Astral Garden')},facts:{'fact-far-world':fact('far-world'),'fact-far-region':fact('far-region'),'fact-horizon-trace':{entityId:'astral',text:'The far garden is observed through the personal World',kind:'fact',discovery:'resolved'}},worldScopes:{astral:{kind:'realm',fact:'fact-astral',resistance:0},'far-world':{kind:'world',parent:'astral',fact:'fact-far-world',resistance:0},'far-region':{kind:'region',parent:'far-world',fact:'fact-far-region',resistance:0,locations:['astral']}},biospheres:{'far-region':{capacity:20,populations:{}}},targets:{'horizon-domain-proof':task(domain,'move','domain'),'horizon-world-proof':task(root,'move','world'),'horizon-astral-proof':task(root,'move','astral','astral',['fact-astral'],['fact-horizon-trace'])}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=know(reg.state,['fact-far-world','fact-far-region']);s.worldScopes['far-region'].terrainIntegrity=20;
 const execute=(state,design)=>{
  const p=inspectArcaneManifestation(state,'a','player',design);assert.ok(p.ready,JSON.stringify(p));
  const request={...q(state,p.targetId,p.intent),inputs:p.inputs},out=resolve(state,request,'player');
  assert.ok(out.result.success,JSON.stringify(out.result));assert.equal(out.result.manaDelta,-p.manaCost);assert.deepEqual(resolve(out.state,request,'player'),out);validate(out.state);return out;
 };
 const cast=(state,target,spell)=>{
  const p=inspectSpellApplication(state,'a','player',target,spell);assert.ok(p.ready,JSON.stringify(p));
  const request={...q(state,p.targetId,p.intent),inputs:p.inputs},out=resolve(state,request,'player');assert.ok(out.result.success,JSON.stringify(out.result));assert.equal(out.result.manaDelta,-p.manaCost);assert.deepEqual(resolve(out.state,request,'player'),out);validate(out.state);return out.state;
 };
 s.time=Math.max(s.time,s.arcane.a.apex.world.until,s.arcane.a.advanced.domain.until);s=fill(s);
 const domainDesign={kind:'raise-domain',subject:domain,expression:{mode:'lattice',secondary}};
 const worldDesign={kind:'raise-world',subject:root,expression:{mode:'world',domain}};
 s=execute(s,domainDesign).state;s=cast(s,'horizon-domain-proof',domain);s=execute(s,worldDesign).state;
 const evolution={kind:'evolve-world-horizon',subject:root,expression:{spell:root,realm:'astral'}};
 const repair={kind:'reconstruct-terrain',subject:root,expression:{scope:'far-region',application:'move',manifestation:'world'}};
 const inspect=(state,design)=>inspectArcaneManifestation(state,'a','player',design);
 assert.equal(inspect(s,evolution).ready,false);assert.equal(inspect(s,repair).ready,false);
 s=cast(s,'horizon-world-proof',root);assert.equal(inspect(s,evolution).ready,false);assert.equal(inspect(s,repair).ready,false);
 // Astral inquiry uses the established remote action, not the local
 // alternative-spell selection interface.
 const astralRequest=q(s,'horizon-astral-proof','attempt'),astral=resolve(s,astralRequest,'player');assert.ok(astral.result.success,JSON.stringify(astral.result));assert.equal(astral.result.spellUse.manifestation,'astral');assert.equal(astral.result.spellUse.personalWorld,root);assert.equal(astral.state.actors.a.mana,s.actors.a.mana+astral.result.manaDelta);assert.deepEqual(resolve(astral.state,astralRequest,'player'),astral);s=astral.state;assert.deepEqual(s.arcane.a.apex.personalWorlds[root].astralWitnessed,[root]);assert.ok(s.actors.a.knowledge.includes('fact-horizon-trace'));
 const until=s.arcane.a.apex.world.until,identity=structuredClone(s.arcane.a.apex.personalWorlds[root]),body=s.actors.a.location;
 const evolved=execute(s,evolution);s=evolved.state;assert.deepEqual(evolved.result.arcaneCultivation.evolvedWorldHorizon,{foundation:root,spell:root,realm:'astral'});
 assert.deepEqual(s.arcane.a.apex.personalWorlds[root],{...identity,horizon:{spell:root,realm:'astral'}});assert.equal(s.arcane.a.apex.world.until,until);assert.equal(s.actors.a.location,body);
 assert.equal(inspect(s,evolution).ready,false);
 const unknown=structuredClone(s);unknown.actors.a.knowledge=unknown.actors.a.knowledge.filter(k=>k!=='fact-far-region');assert.equal(inspect(unknown,repair).ready,false);
 const remoteAttack={kind:'fracture-terrain',subject:root,expression:{scope:'far-region',application:'move',manifestation:'world'}};assert.equal(inspect(s,remoteAttack).ready,false);
 const wrongFormula={...repair,subject:'spell-18'};assert.equal(inspect(s,wrongFormula).ready,false);
 const noWorld=structuredClone(s);noWorld.time=until;assert.equal(inspect(noWorld,repair).ready,false);
 const plan=inspect(s,repair);assert.ok(plan.ready,JSON.stringify(plan));assert.equal(plan.geography.horizon,'astral');assert.deepEqual(plan.geography.regions,['far-region']);assert.equal(plan.manaCost,4*av(s).spells[root].mu+s.arcaneLaws.ac.apex.astralSurcharge);
 const poor=structuredClone(s);poor.actors.a.mana=plan.manaCost-1;assert.equal(inspect(poor,repair).ready,false);
 const ecology=structuredClone(s.biospheres),before=terrainCondition(s,'far-region'),out=execute(s,repair);assert.ok(terrainCondition(out.state,'far-region')>before);
 assert.equal(out.result.arcaneCultivation.terrainEffect.horizon,'astral');assert.equal(out.state.actors.a.location,body);assert.deepEqual(out.state.biospheres,ecology);assert.equal(out.state.arcane.a.apex.world.until,until);
 s=out.state;s.time=until;s=fill(s);
 const learned=structuredClone(s.arcane.a.apex.personalWorlds[root]);s=execute(s,worldDesign).state;
 assert.deepEqual(s.arcane.a.apex.personalWorlds[root],learned);assert.equal(s.actors.a.location,body);validate(s);
});

test('a novice shapes a personal seed and later earns its sustained evolution without granting a Circle or sustained proof',async()=>{
 const {inspectOriginalFormula,inspectArcaneManifestation,inspectSpellApplication}=await import('./engine.mjs');
 let s=ready(currentApexSetup());
 for(let i=1;i<=2;i++){
  s=fill(s);
  if(i===2){s=step(s,'study-focus');for(const k of ['weave','practice','prove'])s=step(s,k+'-2');}
  for(const g of ['channel','node','junction','affinity','formation'])s=step(s,g+'-'+i);
  s=step(s,'circle-'+i);
 }
 s=step(fill(s),'study-extend');s=step(fill(s),'study-shape');s=step(fill(s),'study-light');
 const learn=(state,design)=>{
  const p=inspectOriginalFormula(state,'a','player',design);assert.ok(p.ready,JSON.stringify(p));
  const request={...q(state,p.targetId,p.intent),inputs:p.inputs},out=resolve(state,request,'player');assert.ok(out.result.success,JSON.stringify(out.result));assert.deepEqual(resolve(out.state,request,'player'),out);state=out.state;
  while(state.arcane.a.spells[p.spellId].practice<av(state).spells[p.spellId].requiredPractice)state=step(fill(state),p.spellId+'-practice');
  return [step(fill(state),p.spellId+'-prove'),p.spellId];
 };
 // An independent artisan has a different concept and motive. The GM
 // originates the design through the actual native action, not a grant.
 {
  const {arcaneTacticalForm}=await import('./npc-combat.mjs');
  let npc=fill(structuredClone(s));
  npc.actors.a.controller='world';npc.actors.a.combatCoordinates={location:'yard',x:0,y:0};
  npc.actors.a.agency={personality:{ambition:30,diligence:90,caution:70,compassion:60,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted',routine:{interval:1,nextAt:0}};
  const concept={name:'Copper Wasp',components:['flame','lance','shape']};
  assert.throws(()=>inspectOriginalFormula(npc,'a','player',concept),/unauthorized/);
  const draft=inspectOriginalFormula(npc,'a','gm',concept);assert.ok(draft.ready,JSON.stringify(draft));
  const pay=(state,targetId,inputs)=>{
   const request={...q(state,targetId),...(inputs?{inputs}:{})},out=resolve(state,request,'gm');
   assert.ok(out.result.success,JSON.stringify(out.result));assert.deepEqual(resolve(out.state,request,'gm'),out);validate(out.state);return out.state;
  };
  npc=pay(npc,draft.targetId,draft.inputs);
  // This character has F practice aptitude and the fixture's native
  // practice action is repeatable; stop only at the actual proof.
  const id=draft.spellId;
  for(let i=0;i<12&&!npc.arcane.a.spells[id].proven;i++){
   const proof=resolve(npc,q(npc,id+'-prove'),'gm');
   if(proof.result.status==='committed'){assert.ok(proof.result.success,JSON.stringify(proof.result));npc=proof.state;break;}
   assert.equal(proof.result.reason,'arcane-capability');npc=pay(npc,id+'-practice');
  }
  assert.ok(npc.arcane.a.spells[id].proven);
  npc=pay(npc,'fill');
  const expression={mode:'seed',name:'Copper Wasp',appearance:'A tiny copper insect carrying a precise ember'};
  const design={kind:'sustain-spell',subject:id,expression};
  const reg=gm(npc,{facts:{'fact-wasp-seal':{entityId:'mechanism',kind:'fact',text:'The inaccessible solder seal is softened',discovery:'resolved'}},targets:{'wasp-expression':t('sustain-spell',{subject:id,expression,seconds:8}),'wasp-duty':{location:'yard',progress:0,context:{actorId:'a',description:'Heat an inaccessible solder seal for the workshop',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:['fact-mechanism'],successFacts:['fact-wasp-seal']},arcaneUse:{spell:id,application:'heat',point:{x:32,y:0}}}}});
  assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));npc=reg.state;
  assert.equal(arcaneTacticalForm(npc,'a',npc.targets['wasp-expression']),'projection');
  assert.throws(()=>inspectArcaneManifestation(npc,'a','player',design),/unauthorized/);
  assert.ok(inspectArcaneManifestation(npc,'a','gm',design).ready);
  npc.actors.a.agency.goals=[{id:'prepare-wasp',intent:'cultivate-arcane',targetId:'wasp-expression',motive:'duty',priority:100,repeat:false,done:false}];
  // The GM's preceding training action schedules the next independent
  // turn. Advance the disposable fixture to that actual due boundary.
  npc.time=Math.max(npc.time,npc.actors.a.agency.routine.nextAt);validate(npc);
  const request=nextNpcTurn(npc,'world');assert.ok(request,JSON.stringify({time:npc.time,nextAt:npc.actors.a.agency.routine.nextAt}));const activated=resolve(npc,request,'world');assert.ok(activated.result.success,JSON.stringify(activated.result));
  assert.equal(activated.result.npcAction.targetId,'wasp-expression');assert.equal(activated.state.arcane.a.middle.personalProjections[id].mode,'seed');assert.equal(activated.state.arcane.a.middle.personalProjections[id].uses,0);assert.deepEqual(resolve(activated.state,request,'world'),activated);npc=activated.state;
  const guide=inspectArcaneManifestation(npc,'a','gm',{kind:'guide-projection',subject:id,expression:{x:4,y:0}});assert.ok(guide.ready,JSON.stringify(guide));npc=pay(npc,guide.targetId,guide.inputs);
  npc.actors.a.agency.goals.push({id:'finish-wasp-duty',intent:'attempt',targetId:'wasp-duty',motive:'duty',priority:100,repeat:false,done:false});
  npc.time=Math.max(npc.time,npc.actors.a.agency.routine.nextAt);
  const use=nextNpcTurn(npc,'world');assert.ok(use);const done=resolve(npc,use,'world');assert.ok(done.result.success,JSON.stringify(done.result));
  assert.equal(done.result.npcAction.targetId,'wasp-duty');assert.equal(done.result.spellUse.personalProjection,id);assert.equal(done.state.arcane.a.middle.personalProjections[id].uses,1);assert.equal(done.state.arcane.a.middle.sustainProofs,undefined);assert.ok(done.state.actors.a.knowledge.includes('fact-wasp-seal'));assert.deepEqual(resolve(done.state,use,'world'),done);validate(done.state);
 }
 let root,child;[s,root]=learn(s,{name:'The Little Lantern Moth',components:['light','lance','shape']});
 s=fill(s);s.actors.a.combatCoordinates={location:'yard',x:0,y:0};
 const task=(fact,point)=>({location:'yard',progress:0,context:{actorId:'a',description:'Read a distant disclosed inscription by magical light',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:['fact-mechanism'],successFacts:[fact]},arcaneUse:{spell:root,application:'illuminate',point}});
 const reg=gm(s,{facts:{'fact-seed-reading':{entityId:'mechanism',kind:'fact',text:'The hidden inscription becomes legible',discovery:'resolved'},'fact-grown-reading':{entityId:'mechanism',kind:'fact',text:'A second inscription becomes legible',discovery:'resolved'}},targets:{'seed-reading':task('fact-seed-reading',{x:32,y:0}),'grown-reading':task('fact-grown-reading',{x:42,y:0})}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 const initial={kind:'sustain-spell',subject:root,expression:{mode:'seed',name:'Lantern Moth',appearance:'A palm-sized moth of pale light'}};
 const execute=(state,design)=>{
  const p=inspectArcaneManifestation(state,'a','player',design);assert.ok(p.ready,JSON.stringify(p));
  const request={...q(state,p.targetId,p.intent),inputs:p.inputs},out=resolve(state,request,'player');assert.ok(out.result.success,JSON.stringify(out.result));assert.equal(out.result.manaDelta,-p.manaCost);assert.deepEqual(resolve(out.state,request,'player'),out);validate(out.state);return out.state;
 };
 const cast=(state,target,spell)=>{
  const p=inspectSpellApplication(state,'a','player',target,{spell,projection:true});assert.ok(p.ready,JSON.stringify(p));
  const request={...q(state,p.targetId,p.intent),inputs:p.inputs},out=resolve(state,request,'player');assert.ok(out.result.success,JSON.stringify(out.result));assert.equal(out.result.manaDelta,-p.manaCost);assert.deepEqual(resolve(out.state,request,'player'),out);validate(out.state);return out.state;
 };
 assert.equal(inspectArcaneManifestation(s,'a','player',{...initial,expression:{...initial.expression,mode:'projection'}}).ready,false);
 assert.equal(inspectSpellApplication(s,'a','player','seed-reading',{spell:root,projection:true}).ready,false);
 s=execute(s,initial);assert.equal(s.arcane.a.middle.sustained.until,s.time+12);
 const until=s.arcane.a.middle.sustained.until;
 s=execute(s,{kind:'guide-projection',subject:root,expression:{x:4,y:0}});
 assert.equal(inspectSpellApplication(s,'a','player','seed-reading',root).ready,false);
 assert.equal(inspectArcaneManifestation(s,'a','player',{kind:'guide-projection',subject:root,expression:{x:7,y:0}}).ready,false);
 s=cast(s,'seed-reading',root);
 assert.equal(s.arcane.a.middle.personalProjections[root].uses,1);assert.equal(s.arcane.a.middle.sustainProofs,undefined);assert.equal(s.arcane.a.circle,2);assert.equal(s.arcane.a.middle.sustained.until,until);assert.ok(s.actors.a.knowledge.includes('fact-seed-reading'));
 s.time=until;s=fill(s);
 // Advance through the actual conventional anatomy and Circle proofs;
 // the small personal manifestation never substitutes for them.
 for(let i=3;i<=5;i++){
  s=fill(s);if(i===5)s=step(s,'study-stabilize');
  for(const k of ['weave','practice','prove'])s=step(s,k+'-'+i);
  for(const g of ['channel','node','junction','affinity','formation'])s=step(s,g+'-'+i);s=step(s,'circle-'+i);
 }
 for(let i=6;i<=7;i++){
  s=fill(s);if(i===6)s=step(s,'study-align');
  for(const k of ['weave','practice','prove'])s=step(s,k+'-'+i);
  for(const g of ['channel','node','junction','affinity','formation'])s=step(s,g+'-'+i);s=midProof(s,i);s=step(s,'circle-'+i);
 }
 s=step(fill(s),'study-persist');
 [s,child]=learn(s,{name:'The Lantern Moth Unfurled',components:['light','lance','shape','persist'],sustained:true,evolves:root});
 s=fill(s);
 const grown={kind:'sustain-spell',subject:child,expression:{mode:'projection',name:'The Lantern Moth Unfurled',appearance:'A luminous moth with broad glass wings',evolves:root}};
 const unproved=structuredClone(s);unproved.arcane.a.middle.personalProjections[root].uses=0;delete unproved.arcane.a.middle.personalProjections[root].outletWitnesses;
 assert.equal(inspectArcaneManifestation(unproved,'a','player',grown).ready,false);
 s=execute(s,grown);assert.equal(s.arcane.a.middle.sustained.until,s.time+s.arcaneLaws.ac.middle.sustainDuration);
 assert.equal(s.arcane.a.middle.personalProjections[child].evolves,root);assert.equal(s.arcane.a.middle.personalProjections[child].uses,0);
 s=execute(s,{kind:'guide-projection',subject:child,expression:{x:14,y:0}});s=cast(s,'grown-reading',child);
 assert.equal(s.arcane.a.middle.personalProjections[child].uses,1);assert.ok(s.arcane.a.middle.sustainProofs.includes(child));assert.equal(s.arcane.a.middle.personalProjections[root].uses,1);assert.equal(s.arcane.a.circle,7);assert.ok(s.actors.a.knowledge.includes('fact-grown-reading'));validate(s);
 s.time=s.arcane.a.middle.sustained.until;
 for(let i=8;i<=10;i++){
  s=fill(s);if(i!==8)s=step(s,'study-'+(i===9?'harmonize':'converge'));
  for(const k of ['weave','practice','prove'])s=step(s,k+'-'+i);
  for(const g of ['channel','node','junction','affinity','formation'])s=step(s,g+'-'+i);
  s=midProof(fill(s),i);s=step(s,'circle-'+i);
 }
 for(let i=11;i<=12;i++){
  s=fill(s);s=step(s,'study-'+(i===11?'integrate':'motion'));
  for(const k of ['weave','practice','prove','refine'])s=step(s,k+'-'+i);
  for(const g of ['channel','node','junction','affinity','formation'])s=step(s,g+'-'+i);
  s=advancedProof(fill(s),i);s=step(s,'circle-'+i);
 }
 s=step(fill(s),'study-unfold');s=step(fill(s),'study-vigor');
 for(const g of ['channel','node','junction','affinity','formation'])s=step(s,g+'-13');
 let release;[s,release]=await personalManifestationFormula(s,'Wings of the Lantern Sovereign',s.arcaneSpells['spell-13'].components.map(k=>k==='flame'?'vigor':k));
 const design={kind:'raise-release',subject:release,expression:{mode:'mantle',precursor:child}};
 s=fill(s);
 assert.equal(inspectArcaneManifestation(s,'a','player',design).ready,false);
 s=execute(s,grown);
 const before=structuredClone(s.arcane.a.middle.personalProjections),projectionExpiry=s.arcane.a.middle.sustained.until;
 const p=inspectArcaneManifestation(s,'a','player',design);assert.ok(p.ready,JSON.stringify(p));
 assert.equal(p.manaCost,s.arcaneLaws.ac.advanced.releaseCost+av(s).spells[release].mu+s.arcaneLaws.ac.advanced.integrationCost);
 const poor=structuredClone(s);poor.actors.a.mana=p.manaCost-1;assert.equal(inspectArcaneManifestation(poor,'a','player',design).ready,false);
 s=execute(s,design);
 assert.equal(s.arcane.a.middle.sustained.until,s.time);assert.ok(s.time<projectionExpiry);assert.deepEqual(s.arcane.a.middle.personalProjections,before);
 assert.equal(s.arcane.a.advanced.personalReleases[release].precursor,child);assert.deepEqual(s.arcane.a.advanced.personalReleases[release].witnessed,[]);
 const practical=gm(s,{targets:{'lantern-wings-proof':{...structuredClone(s.targets['cast-13']),progress:0,arcaneUse:{spell:release,application:'illuminate',manifestation:'release'}}}});
 assert.equal(practical.result.status,'committed',JSON.stringify(practical.result));s=practical.state;
 const use=inspectSpellApplication(s,'a','player','lantern-wings-proof',release);assert.ok(use.ready,JSON.stringify(use));
 const request={...q(s,use.targetId,use.intent),inputs:use.inputs},out=resolve(s,request,'player');assert.ok(out.result.success,JSON.stringify(out.result));assert.deepEqual(resolve(out.state,request,'player'),out);s=out.state;
 assert.deepEqual(s.arcane.a.advanced.personalReleases[release].witnessed,[release]);assert.equal(s.arcane.a.circle,12);assert.deepEqual(s.arcane.a.middle.personalProjections,before);
 s.time=s.arcane.a.advanced.release.until;s=fill(s);
 const learned=structuredClone(s.arcane.a.advanced.personalReleases[release]),again=nativeProgressionOptions(s,'a','player').find(x=>x.kind==='raise-release'&&x.subject===release);
 assert.ok(again);assert.equal(again.manaCost,s.arcaneLaws.ac.advanced.releaseCost+av(s).spells[release].mu);
 s=step(s,again.targetId);assert.deepEqual(s.arcane.a.advanced.personalReleases[release],learned);validate(s);
});
