import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view,nativeProgressionOptions} from './engine.mjs';
// These journeys still earn every resource through real actions. A
// replenishment loop must improve its actual reserve, or fail at the
// stalled action instead of consuming the entire CI execution window.
function refillUntil(read,need,act,description){
 while(read()<need){
  const before=read();act();
  assert.ok(read()>before,JSON.stringify({description,before,after:read(),required:need}));
 }
}
const fresh=(discipline,region)=>createStartingWorld({campaignId:'native-'+discipline,playerName:'Mira',region,creation:{origin:'commoner',discipline}});
function harness(s,journey){
 s.actors.a.attribute=100;
 const checked=new Set();let actions=0,replays=0;
 // The normal resolver validates each input state. In long journeys the
 // next action therefore checks the preceding result; explicitly validate
 // the final state and retain full replay assertions for consequential
 // actions. Repeated personal preparation needs only representative replay
 // checks per actor, law, action kind and location.
 if(journey)journey.after(()=>{validate(s);journey.diagnostic('Journey transactions: '+actions+' committed, '+replays+' explicit replays');});
 const commit=(q,r,principal)=>{
  const target=s.targets[r.result.npcAction?.targetId??q.targetId],intent=r.result.npcAction?.intent??q.intent;
  const native=target?.[intent.replace(/^cultivate-/,'')];
  const repeated=intent==='rest'||intent.startsWith('cultivate-')&&['open-position','study','recover','stabilize','resonate','regulate','generate-charge','convert-vital','nourish'].includes(native?.kind);
  const key=JSON.stringify([q.actorId,intent,target?.location,native?.law,native?.kind,intent==='rest'?q.targetId:undefined]);
  s=r.state;actions++;
  if(!journey)validate(s);
  if(!journey||!repeated||!checked.has(key)){
   const replay=resolve(s,q,principal);assert.equal(replay.state,s);assert.deepEqual(replay.result,r.result);
   checked.add(key);replays++;
  }
 };
 return {get state(){return s;},npc(actorId,allowIdle=false){const q={requestId:'native-npc-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId,intent:'npc-turn',targetId:actorId};const r=resolve(s,q,'world');if(allowIdle&&r.result.reason==='no-feasible-goal'){assert.equal(r.state,s);return r.result;}if(r.result.status!=='committed')assert.fail(JSON.stringify({result:r.result,actorId,time:s.time,actor:s.actors[actorId],covenant:s.covenant?.[actorId],pacts:s.covenantPacts}));commit(q,r,'world');return r.result;},learn(facts){if(!facts.length)return;const q={requestId:'native-learn-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts}};const r=resolve(s,q,'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);},act(intent,targetId){const q={requestId:'native-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId};const r=resolve(s,q,'player');if(r.result.status==='committed')commit(q,r,'player');return r.result;},step(intent,targetId){const r=this.act(intent,targetId);assert.equal(r.status,'committed',JSON.stringify(r));assert.equal(r.success,true,JSON.stringify(r));return r;}};}
test('ordinary dimensional enrollment starts unawakened and requires native evidence before orientation',()=>{
 const h=harness(fresh('dimensional','asteria'));assert.equal(h.state.dimensionalLaws['foundation-dimensional'].maxAttainment,19);assert.equal(h.state.dimensionalLaws['foundation-dimensional'].refinementLaw.version,1);
 assert.deepEqual(h.state.dimensional.a.proofs,[]);assert.equal(h.act('attempt','spatial-orient').status,'rejected');h.step('cultivate-dimensional','spatial-awaken');
 assert.deepEqual(h.state.dimensional.a.open,['nucleus-1']);assert.equal(h.state.dimensional.a.proofs.length,1);
 h.step('cultivate-dimensional','spatial-axis-1');assert.ok(h.state.dimensional.a.open.includes('axis-1'));assert.equal(h.act('attempt','spatial-orient').status,'rejected');
 h.step('attempt','survey-spatial-asteria');assert.ok(h.state.actors.a.knowledge.includes('fact-continental-spatial-anchor-asteria'));assert.equal(h.act('cultivate-dimensional','spatial-attune-asteria').status,'rejected');
});
test('a travelling Spatial practitioner continues personal lattice training at an established recovery site',()=>{
 const h=harness(fresh('dimensional','asteria'));h.step('cultivate-dimensional','spatial-awaken');h.step('cultivate-dimensional','spatial-axis-1');
 h.step('move','road-asteria-valedorn');h.step('cultivate-dimensional','spatial-recover-valedorn');
 const original=h.state.targets['spatial-axis-2'],before=JSON.stringify(h.state),options=nativeProgressionOptions(h.state,'a','player'),axis=options.find(x=>x.intent==='cultivate-dimensional'&&x.kind==='open-position'&&x.subject==='axis-2');
 assert.equal(JSON.stringify(h.state),before);assert.ok(axis,JSON.stringify(options.filter(x=>x.intent==='cultivate-dimensional')));assert.equal(axis.source,'contextual');assert.equal(h.state.targets[axis.targetId],undefined);
 assert.ok(!options.some(x=>x.intent==='cultivate-dimensional'&&x.kind==='attune-anchor'));
 // Removing the local practice context cannot make remote anatomy training
 // available everywhere. No travel, survey or external permission is copied.
 const unsuitable=structuredClone(h.state);
 for(const [id,t] of Object.entries(unsuitable.targets))if(t.location===unsuitable.actors.a.location&&t.dimensional?.kind==='recover')delete unsuitable.targets[id];
 assert.ok(!nativeProgressionOptions(unsuitable,'a','player').some(x=>x.intent==='cultivate-dimensional'&&x.kind==='open-position'&&x.subject==='axis-2'));
 const sru=h.state.dimensional.a.sru,strain=h.state.dimensional.a.strain,rank=h.state.dimensional.a.proofs.length,clock=h.state.time;
 h.step(axis.intent,axis.targetId);
 assert.ok(h.state.dimensional.a.open.includes('axis-2'));assert.equal(h.state.dimensional.a.sru,sru-h.state.dimensionalLaws['foundation-dimensional'].openCost);assert.equal(h.state.dimensional.a.strain,strain+1);assert.equal(h.state.dimensional.a.proofs.length,rank);assert.equal(h.state.time,clock+axis.seconds);assert.deepEqual(h.state.targets['spatial-axis-2'],original);
 assert.ok(!nativeProgressionOptions(h.state,'a','player').some(x=>x.kind==='open-position'&&x.subject==='axis-2'&&x.intent==='cultivate-dimensional'));
});
test('Genesis perception and nutrient-backed charge use the real native resource and stock owners',()=>{
 const h=harness(fresh('transmutation','elaris'));assert.equal(h.state.transmutationLaws['foundation-transmutation'].maxStage,17);assert.equal(h.state.transmutationLaws['foundation-transmutation'].refinementLaw.version,1);
 assert.deepEqual(h.state.transmutation.a.proofs,[]);assert.equal(h.act('cultivate-transmutation','genesis-attune').status,'rejected');
 h.step('attempt','genesis-perceive');assert.deepEqual(h.state.transmutation.a.open,['genesis-core']);assert.equal(h.state.transmutation.a.proofs.length,1);
 assert.equal(h.act('cultivate-transmutation','genesis-nourish').status,'rejected');h.step('buy','buy-genesis-nutrient-fruit');h.step('cultivate-transmutation','genesis-nourish');assert.equal(h.state.goods.stocks.a['genesis-nutrient-fruit'],undefined);
 const before=h.state.transmutation.a.metabolic;h.step('cultivate-transmutation','genesis-charge');assert.ok(h.state.transmutation.a.metabolic<before);assert.ok(h.state.transmutation.a.gcu>0);assert.equal(h.state.transmutation.a.proofs.length,1);
});
test('Covenant player can perceive a real spirit but cannot claim unoffered communion or attunement',()=>{
 const h=harness(fresh('covenant','elaris'));assert.equal(h.state.covenantLaws['foundation-covenant'].maxGrade,15);assert.equal(h.state.covenantLaws['foundation-covenant'].refinementLaw.version,1);
 assert.deepEqual(h.state.covenant.a.proofs,[]);h.step('cultivate-covenant','root-perceive');assert.deepEqual(h.state.covenant.a.proofs,['perception']);assert.equal(h.state.covenant.a.perceived,'root-echo');
 assert.equal(h.act('cultivate-covenant','root-receive-song').status,'rejected');assert.equal(h.act('cultivate-covenant','root-attune').status,'rejected');assert.equal(h.act('cultivate-covenant','root-offer-player-song').status,'rejected');
 assert.ok(h.state.actors['root-echo'].agency.goals.some(g=>g.targetId==='root-offer-player-song'));assert.equal(h.state.spiritMessages?.a,undefined);
});

test('Rootwater mutual defence requires separately paid and accepted terms and does not seed a usable counter',()=>{
 const s=fresh('covenant','elaris'),p=s.covenantPacts['root-player-pact'];validate(s);
 assert.equal(p.initiator,'a');assert.equal(p.spirit,'root-echo');assert.equal(p.state,undefined);
 assert.ok(s.actors[p.spirit].agency.goals.some(x=>x.targetId==='root-player-accept'));
 assert.ok(s.actors[p.spirit].knowledge.includes(p.fact));assert.ok(!s.actors.a.knowledge.includes(p.fact));
 const h=harness(s);assert.equal(h.act('cultivate-covenant','root-player-seal').status,'rejected');
 assert.equal(h.act('attempt','root-player-harmony-counter').status,'rejected');
 assert.equal(h.act('attempt','root-player-cooperative-counter').status,'rejected');
 assert.equal(h.state.covenant.a.cru,0);assert.equal(h.state.covenant.a.proofs.length,0);
});

test('Spatial practitioner earns Passage and Boundary through local lattice proofs and compares actual field folding delivery',ctx=>{
 const s=fresh('dimensional','asteria');
 // Fund only the shared mana fixture for this long trajectory. No native
 // attainment, lattice structure, knowledge, anchor or SRU is pre-seeded.
 // Restore ordinary shared mana through the actual settlement rest action.
 const h=harness(s,ctx),m=()=>h.state.dimensional.a,l=s.dimensionalLaws['foundation-dimensional'],step=k=>{refillUntil(()=>h.state.actors.a.mana,20,()=>h.step('rest','mana-rest-'+h.state.actors.a.location),'ordinary mana recovery');return h.step('cultivate-dimensional','spatial-'+k);};
 const refill=(n=16)=>{if(m().strain>=12)step('stabilize-deep');for(let i=0;m().sru<n&&i<20;i++)step('recover-deep');assert.ok(m().sru>=n);};
 const opens=(g,n)=>{for(let i=1;i<=n;i++)if(!m().open.includes(g+'-'+i)){refill();step(g+'-'+i);}};
 const study=k=>{for(let i=0;(m().study[k]??0)<l.study&&i<10;i++){refill();step('study-'+k);}assert.equal(m().study[k],l.study);};
 const use=k=>{refill();return h.step('attempt','spatial-'+k);};
 step('awaken');opens('axis',6);opens('facet',6);study('orientation');use('orient');assert.equal(m().proofs.length,2);
 opens('pathway',6);opens('anchor',4);study('anchoring');h.step('attempt','survey-spatial-asteria');refill();step('attune-asteria');assert.equal(m().proofs.length,3);
 opens('facet',12);opens('pathway',12);opens('junction',6);study('fabric');use('weave-asteria');assert.equal(m().proofs.length,4);
 opens('junction',12);opens('boundary',6);study('folding');use('fold-asteria');assert.equal(m().proofs.length,5);
 opens('boundary',12);opens('chamber',1);study('passage');
 assert.equal(h.act('cultivate-dimensional','spatial-passage-asteria').status,'rejected');
 h.step('move','road-asteria-valedorn');h.step('attempt','survey-spatial-valedorn');
 if(m().strain>=12)step('stabilize-valedorn');refillUntil(()=>m().sru,16,()=>step('recover-valedorn'),'Valedorn SRU recovery');step('attune-valedorn');
 const before=h.state.time,passage=step('passage-valedorn');
 assert.equal(passage.dimensional.destination,'asteria-capital');assert.equal(h.state.actors.a.location,'asteria-capital');assert.equal(h.state.time-before,30);assert.equal(m().proofs.length,6);
 opens('pathway',24);opens('junction',24);opens('boundary',24);study('boundary');refill();step('boundary-asteria');
 assert.equal(m().proofs.length,7);assert.equal(m().boundary.anchor,'continental-spatial-anchor-asteria');step('release-boundary-asteria');step('release-asteria');
 // The field survey and attunement are a separate real journey.
 refillUntil(()=>h.state.actors.a.mana,90,()=>h.step('rest','mana-rest-asteria-capital'),'ordinary mana recovery');
 h.step('move','road-wild-asteria');h.step('attempt','wild-asteria-field-survey');
 const field=k=>h.step('cultivate-dimensional','wild-asteria-field-'+k);
 if(m().strain>0)field('spatial-stabilize');refillUntil(()=>m().sru,30,()=>field('spatial-recover'),'field SRU recovery');field('attune');
 const missing=h.state.targets['wild-asteria-strike-a'].context.requiresKnowledge.filter(k=>!h.state.actors.a.knowledge.includes(k));
 h.learn(missing);
 const option=k=>view(h.state,'a','player').combatOptions.find(x=>x.targetId==='wild-asteria-native-'+k);
 const weave=option('weave'),fold=option('fold'),amplified=option('fold-amplified');
 assert.ok(weave.ready&&fold.ready&&amplified.ready);
 const sru=o=>o.expenditure.find(x=>x.resource==='SRU').amount;
 assert.ok(fold.delivery.amount>weave.delivery.amount);assert.ok(amplified.delivery.amount>fold.delivery.amount);
 assert.equal(sru(amplified),2*sru(fold));assert.ok(sru(fold)>sru(weave));
 ctx.diagnostic('Native comparison '+JSON.stringify([weave,fold,amplified].map(x=>({targetId:x.targetId,delivery:x.delivery,expenditure:x.expenditure,seconds:x.seconds,funding:x.funding}))));
 const reserve=m().sru,hit=h.step('attempt','wild-asteria-native-fold-amplified');
 assert.ok(hit.combat.damage>0);assert.equal(m().sru,reserve-sru(amplified));
 assert.equal(h.act('attempt','wild-asteria-native-weave').status,'rejected');
});

test('Genesis world progression offers genuine restoration, adaptation, bilateral research and an empty owned growth site',()=>{
 const s=fresh('transmutation','elaris'),h=harness(s),a='power-grovekeepers-worker',site='genesis-player-plot';
 validate(s);assert.deepEqual(s.transmutation[a].proofs,[]);assert.equal(s.transmutation[a].bond,undefined);
 assert.ok(s.actors[a].agency.goals.some(g=>g.targetId==='genesis-eira-perceive'));
 assert.ok(s.actors[a].agency.goals.some(g=>g.targetId==='genesis-symbiosis-accept'));
 assert.equal(s.genesisSites[site].owner,'a');assert.equal(s.genesisSites[site].growth,undefined);
 assert.deepEqual(s.goods.stocks[site],{});
 for(const k of ['heart','lung','bone','muscle','brain','immune'])assert.equal(s.targets['genesis-restore-'+k].transmutation.organ,k);
 for(const k of ['kinetic','environment','magical']){const t=s.targets['genesis-adaptation-trial-'+k+'-1'];assert.equal(t.physical.onSuccess.damageKind,k);assert.equal(t.physical.onSuccess.fatal,undefined);assert.equal(t.physical.onSuccess.injury,undefined);}
 assert.equal(h.act('cultivate-transmutation','genesis-restore-heart').status,'rejected');
 assert.equal(h.act('cultivate-transmutation','genesis-symbiosis-offer').status,'rejected');
 assert.equal(h.act('cultivate-transmutation','genesis-symbiosis-accept').status,'rejected');
 assert.equal(h.act('cultivate-transmutation','genesis-symbiosis-share').status,'rejected');
 assert.equal(h.act('cultivate-transmutation','genesis-form-endurance').status,'rejected');
 assert.equal(h.act('attempt','genesis-metamorphic-proof').status,'rejected');
 assert.equal(h.act('cultivate-transmutation','genesis-plot-grow').status,'rejected');
 h.step('attempt','genesis-survey-plot');
 assert.equal(h.act('cultivate-transmutation','genesis-plot-grow').status,'rejected');
 assert.equal(h.state.transmutation.a.proofs.length,0);
 assert.equal(h.state.transmutation.a.bond,undefined);
 assert.deepEqual(h.state.goods.stocks[site],{});
});

test('Spatial practitioner earns VIII-XIX through actual rift, dominion and material-backed inner-world transactions',ctx=>{
 const s=fresh('dimensional','asteria');
 // Fund only the shared mana fixture for this long trajectory. No native
 // attainment, lattice structure, knowledge, anchor or SRU is pre-seeded.
 // Restore ordinary shared mana through the actual settlement rest action.
 const h=harness(s,ctx),m=()=>h.state.dimensional.a,l=s.dimensionalLaws['foundation-dimensional'],step=k=>{refillUntil(()=>h.state.actors.a.mana,20,()=>h.step('rest','mana-rest-'+h.state.actors.a.location),'ordinary mana recovery');return h.step('cultivate-dimensional','spatial-'+k);};
 const refill=(n=16)=>{if(m().strain>=12)step('stabilize-deep');for(let i=0;m().sru<n&&i<20;i++)step('recover-deep');assert.ok(m().sru>=n);};
 const opens=(g,n)=>{for(let i=1;i<=n;i++)if(!m().open.includes(g+'-'+i)){refill();step(g+'-'+i);}};
 const study=k=>{for(let i=0;(m().study[k]??0)<l.study&&i<10;i++){refill();step('study-'+k);}assert.equal(m().study[k],l.study);};
 const use=k=>{refill();return h.step('attempt','spatial-'+k);};
 step('awaken');opens('axis',6);opens('facet',6);study('orientation');use('orient');assert.equal(m().proofs.length,2);
 opens('pathway',6);opens('anchor',4);study('anchoring');h.step('attempt','survey-spatial-asteria');refill();step('attune-asteria');assert.equal(m().proofs.length,3);
 opens('facet',12);opens('pathway',12);opens('junction',6);study('fabric');use('weave-asteria');assert.equal(m().proofs.length,4);
 opens('junction',12);opens('boundary',6);study('folding');use('fold-asteria');assert.equal(m().proofs.length,5);
 opens('boundary',12);opens('chamber',1);study('passage');
 assert.equal(h.act('cultivate-dimensional','spatial-passage-asteria').status,'rejected');
 h.step('move','road-asteria-valedorn');h.step('attempt','survey-spatial-valedorn');
 if(m().strain>=12)step('stabilize-valedorn');refillUntil(()=>m().sru,16,()=>step('recover-valedorn'),'Valedorn SRU recovery');step('attune-valedorn');
 const before=h.state.time,passage=step('passage-valedorn');
 assert.equal(passage.dimensional.destination,'asteria-capital');assert.equal(h.state.actors.a.location,'asteria-capital');assert.equal(h.state.time-before,30);assert.equal(m().proofs.length,6);
 opens('pathway',24);opens('junction',24);opens('boundary',24);study('boundary');refill();step('boundary-asteria');
 assert.equal(m().proofs.length,7);
 const pocket='spatial-player-pocket',ore='glassreach-resonant-quartz',vein='glassreach-quartz-vein',far='glassreach-basin';
 assert.deepEqual(h.state.goods.stocks[pocket],{});assert.equal(m().pocket,undefined);
 assert.equal(h.act('cultivate-dimensional','spatial-form-pocket').status,'rejected');
 step('release-boundary-asteria');
 opens('pathway',30);opens('junction',30);opens('boundary',30);opens('chamber',2);study('containment');refill(26);step('boundary-asteria');step('form-pocket');assert.equal(m().proofs.length,8);
 assert.deepEqual(h.state.goods.stocks[pocket],{});
 opens('pathway',36);opens('anchor',8);opens('junction',36);study('navigation');
 assert.equal(h.act('cultivate-dimensional','spatial-navigate-dravaryn').status,'rejected');
 h.step('move','road-asteria-valedorn');h.step('move','road-valedorn-dravaryn');h.step('attempt','survey-spatial-dravaryn');
 const recoverAt=suffix=>{refillUntil(()=>h.state.actors.a.mana,30,()=>h.step('rest','mana-rest-'+h.state.actors.a.location),'ordinary mana recovery');if(m().strain>0||m().integrity<l.integrity)step('stabilize-'+suffix);refillUntil(()=>m().sru,30,()=>step('recover-'+suffix),'SRU recovery at '+suffix);};
 recoverAt('dravaryn');step('attune-dravaryn');recoverAt('dravaryn');step('navigate-asteria');assert.equal(m().proofs.length,9);assert.equal(h.state.actors.a.location,'asteria-capital');
 opens('pathway',48);opens('junction',48);opens('boundary',48);opens('chamber',3);study('rift');refill(26);
 assert.equal(h.act('cultivate-dimensional','spatial-cross-glassreach').status,'rejected');
 h.step('attempt','spatial-survey-glassreach');refill(26);const cross=step('cross-glassreach');assert.equal(cross.dimensional.destination,far);assert.equal(m().proofs.length,10);
 assert.equal(h.state.actors.a.location,far);assert.ok(m().riftHistory.includes('glassreach-rift-outward'));assert.equal(m().anchors.includes('glassreach-lattice'),false);
 assert.equal(h.act('cultivate-dimensional','spatial-return-glassreach').status,'rejected');
 h.step('attempt','spatial-survey-glassreach-return');recoverAt('glassreach');step('attune-glassreach');
 const stock=h.state.goods.stocks[vein][ore];h.step('gather','gather-glassreach-quartz');assert.equal(h.state.goods.stocks[vein][ore],stock-2);assert.equal(h.state.goods.stocks.a[ore],2);
 recoverAt('glassreach');step('store-quartz-glassreach');assert.equal(h.state.goods.stocks.a[ore],undefined);assert.equal(h.state.goods.stocks[pocket][ore],2);
 recoverAt('glassreach');step('return-glassreach');assert.equal(h.state.actors.a.location,'asteria-capital');assert.ok(m().riftHistory.includes('glassreach-rift-return'));
 refill();step('retrieve-quartz-asteria');assert.equal(h.state.goods.stocks.a[ore],2);assert.deepEqual(h.state.goods.stocks[pocket],{});assert.equal(h.state.goods.items[ore].material.origin,far);assert.equal(h.state.goods.stocks[vein][ore]+h.state.goods.stocks.a[ore],stock);
 assert.equal(m().proofs.length,10);validate(h.state);
 // XI: earn the anatomy at home, then prove actual protection on site.
 const home='continental-spatial-anchor-asteria',farAnchor='glassreach-lattice';
 const rapid=(suffix,need=64)=>{refillUntil(()=>h.state.actors.a.mana,20,()=>h.step('rest','mana-rest-'+h.state.actors.a.location),'ordinary mana recovery');if(m().strain||m().integrity<l.integrity)step('stabilize-rapid-'+suffix);for(let i=0;m().sru<need&&i<20;i++)step('recover-rapid-'+suffix);assert.ok(m().sru>=need);};
 opens('junction',60);opens('boundary',60);opens('chamber',4);study('sanctuary');
 assert.equal(h.act('cultivate-dimensional','spatial-establish-sanctuary-asteria').status,'rejected');
 rapid('asteria');step('cross-glassreach');rapid('glassreach');
 refillUntil(()=>h.state.actors.a.mana,80,()=>h.step('rest','mana-rest-'+far),'ordinary mana recovery');
 step('boundary-glassreach');step('establish-sanctuary-glassreach');assert.equal(m().proofs.length,11);
 const prepaid=m().sanctuary.remaining,energy=m().sru,trial=h.step('attempt','spatial-sanctuary-trial');
 assert.equal(trial.health.dimensionalWard.sanctuary,'sanctuary');assert.equal(m().sanctuary.remaining,prepaid-1);assert.equal(m().sru,energy);
 step('release-sanctuary-glassreach');step('release-boundary-glassreach');rapid('glassreach');step('return-glassreach');
 // XII: train the lattice, traverse the actual witnessed corridor from both endpoints.
 opens('anchor',16);opens('junction',72);study('realmwalking');rapid('asteria');
 step('realmwalk-asteria');assert.equal(m().proofs.length,12);assert.equal(h.state.actors.a.location,far);
 rapid('glassreach');step('realmwalk-glassreach');assert.equal(h.state.actors.a.location,'asteria-capital');
 // XIII and XIV: live authority, independently mapped second anchor,
 // real application and matched sanctuary; no grant of a dominion.
 opens('junction',96);opens('boundary',72);opens('chamber',5);study('authority');rapid('asteria');step('assert-spatial-authority-asteria');
 assert.equal(m().proofs.length,13);assert.equal(m().authority.used,false);
 opens('anchor',24);opens('junction',108);opens('boundary',84);opens('chamber',6);study('dominion');
 h.step('attempt','spatial-survey-court-lattice');rapid('asteria');step('attune-court');
 if(m().boundary)step('release-boundary-asteria');
 step('release-spatial-authority-asteria');rapid('asteria',100);
 refillUntil(()=>h.state.actors.a.mana,80,()=>h.step('rest','mana-rest-asteria-capital'),'ordinary mana recovery');
 step('assert-spatial-authority-asteria');step('boundary-rapid-asteria');step('establish-sanctuary-asteria');
 assert.equal(h.act('cultivate-dimensional','spatial-establish-dominion').status,'rejected');
 const channel=h.step('attempt','spatial-authority-weave-asteria');assert.equal(m().authority.used,true);assert.equal(m().authorityUsed,home);
 step('stabilize-rapid-asteria');step('establish-dominion');assert.equal(m().proofs.length,14);
 assert.equal(m().sanctuary.mode,'dominion');assert.equal(m().sanctuary.other,'asteria-court-lattice');
 const ward=h.step('attempt','spatial-dominion-trial');assert.equal(ward.health.dimensionalWard.sanctuary,'dominion');assert.equal(m().sanctuary.remaining,5);
 assert.equal(h.state.goods.stocks.a[ore],2);assert.equal(m().anchors.includes(farAnchor),true);
 ctx.diagnostic('Native Dimensional XIV '+JSON.stringify({sanctuary:trial.health,authority:channel.dimensional,dominion:ward.health,proofs:m().proofs,quartz:h.state.goods.stocks.a[ore]}));
 validate(h.state);
 // XV: material must come from the actual finite deposit; no fixture ore.
 const entry='spatial-player-inner-world',region='spatial-player-genesis-region';
 assert.equal(h.state.world.entities[entry],undefined);assert.equal(h.state.world.entities[region],undefined);
 assert.equal(h.act('cultivate-dimensional','spatial-enter-inner-world').status,'rejected');
 opens('junction',120);opens('boundary',90);opens('chamber',7);study('inner-world');
 rapid('asteria');step('realmwalk-asteria');
 refillUntil(()=>h.state.goods.stocks.a[ore]??0,20,()=>h.step('gather','gather-glassreach-quartz'),'quartz gathering');
 rapid('glassreach');step('realmwalk-glassreach');
 assert.equal(h.state.goods.stocks.a[ore],20);assert.equal(h.state.goods.stocks[vein][ore],4);
 if(m().sanctuary)step('release-sanctuary-asteria');
 if(m().authority)step('release-spatial-authority-asteria');
 if(m().boundary)step('release-boundary-asteria');
 rapid('asteria',150);refillUntil(()=>h.state.actors.a.mana,80,()=>h.step('rest','mana-rest-asteria-capital'),'ordinary mana recovery');
 step('assert-spatial-authority-asteria');step('boundary-rapid-asteria');step('establish-sanctuary-asteria');
 h.step('attempt','spatial-authority-weave-renewal');step('stabilize-rapid-asteria');step('establish-dominion');step('stabilize-rapid-asteria');
 const formation=step('form-inner-world');assert.equal(m().proofs.length,15);assert.equal(h.state.world.entities[entry].kind,'inner-world');assert.equal(h.state.world.entities[region],undefined);
 assert.equal(h.state.goods.stocks.a[ore],20-formation.dimensional.substrateConsumed);
 // XVI: private entry and prepaid internal ward, with no free realm access.
 opens('junction',144);opens('boundary',96);study('world-boundary');rapid('asteria');
 step('enter-inner-world');assert.equal(h.state.actors.a.location,entry);rapid('inner');
 step('raise-world-boundary');assert.equal(m().proofs.length,16);
 const wardEnergy=m().sru,internal=h.step('attempt','spatial-inner-boundary-trial');
 assert.equal(internal.health.dimensionalWard.worldBoundary,true);assert.equal(m().inner.boundary.remaining,3);assert.equal(m().sru,wardEnergy);
 step('leave-inner-world');assert.equal(h.state.actors.a.location,'asteria-capital');
 // XVII: an actual witnessed rift corridor from the private world, then return.
 opens('anchor',48);opens('junction',168);opens('chamber',8);study('worldweaving');
 rapid('asteria');step('enter-inner-world');rapid('inner',100);
 refillUntil(()=>h.state.actors.a.mana,80,()=>h.step('rest','mana-rest-'+entry),'ordinary mana recovery');
 if(m().inner.boundary.until<=h.state.time)step('raise-world-boundary');
 step('weave-world-corridor');assert.equal(m().proofs.length,16);assert.equal(m().inner.corridor.used,false);
 rapid('inner');step('cross-world-corridor-out');assert.equal(m().proofs.length,17);assert.equal(h.state.actors.a.location,far);
 rapid('glassreach');step('cross-world-corridor-back');assert.equal(h.state.actors.a.location,entry);step('leave-inner-world');
 // XVIII: actual finite substrate investment creates a separate inner region.
 opens('junction',192);opens('boundary',108);opens('chamber',9);study('genesis');
 rapid('asteria');step('enter-inner-world');rapid('inner',100);
 refillUntil(()=>h.state.actors.a.mana,80,()=>h.step('rest','mana-rest-'+entry),'ordinary mana recovery');
 if(m().inner.boundary.until<=h.state.time)step('raise-world-boundary');
 step('stabilize-rapid-inner');const genesis=step('genesis-space');assert.equal(m().proofs.length,18);
 assert.equal(h.state.world.entities[region].kind,'inner-region');assert.equal(m().inner.visited,undefined);
 assert.equal((h.state.goods.stocks.a[ore]??0)+formation.dimensional.substrateConsumed+genesis.dimensional.substrateConsumed,20);
 step('leave-inner-world');
 // XIX: all 473 conventional positions and actual inner-region visit.
 opens('anchor',72);opens('junction',216);opens('authority',1);study('primordial');
 assert.equal(m().open.length,473);rapid('asteria');step('enter-inner-world');rapid('inner',100);
 refillUntil(()=>h.state.actors.a.mana,80,()=>h.step('rest','mana-rest-'+entry),'ordinary mana recovery');
 if(m().inner.boundary.until<=h.state.time)step('raise-world-boundary');
 step('enter-genesis');assert.equal(h.state.actors.a.location,region);rapid('genesis-region',64);
 const unify=step('unify-space');assert.equal(m().proofs.length,19);assert.equal(m().inner.primordial,true);
 step('leave-genesis');step('leave-inner-world');assert.equal(h.state.actors.a.location,'asteria-capital');
 ctx.diagnostic('Native Dimensional XIX '+JSON.stringify({formation:formation.dimensional,internal:internal.health,genesis:genesis.dimensional,unification:unify.dimensional,positions:m().open.length,remainingQuartz:h.state.goods.stocks.a[ore]??0,vein:h.state.goods.stocks[vein][ore]}));
 // Use the already earned court lattice, not a newly granted anchor.
 const court='asteria-court-lattice';assert.ok(m().anchors.includes(court));
 if(m().sanctuary)step('release-sanctuary-asteria');
 if(m().authority)step('release-spatial-authority-asteria');
 if(m().boundary)step('release-boundary-asteria');
 rapid('asteria',150);refillUntil(()=>h.state.actors.a.mana,80,()=>h.step('rest','mana-rest-asteria-capital'),'ordinary mana recovery');
 const beforeLocal=structuredClone(m()),prepared=(kind,subject,other)=>nativeProgressionOptions(h.state,'a','player').find(x=>x.kind===kind&&x.subject===subject&&(!other||x.other===other));
 const activate=(kind,subject,contextual=false)=>{const p=prepared(kind,subject);assert.ok(p,JSON.stringify({kind,subject,state:m()}));if(contextual)assert.equal(p.source,'contextual');return h.step(p.intent,p.targetId);};
 const boundary=activate('raise-boundary',court);assert.equal(m().boundary.anchor,court);
 const sanctuary=activate('establish-sanctuary',court,true);assert.equal(m().sanctuary.anchor,court);assert.equal(m().sanctuary.remaining,4);
 const authority=activate('assert-spatial-authority',court,true);assert.equal(m().authority.anchor,court);assert.equal(m().authority.used,false);
 assert.equal(m().proofs.length,19);assert.equal(m().inner.primordial,true);
 assert.equal(m().sru,beforeLocal.sru+boundary.dimensional.sruDelta+sanctuary.dimensional.sruDelta+authority.dimensional.sruDelta);
 assert.equal(prepared('establish-dominion',court,home),undefined);
 ctx.diagnostic('Earned XIX local Spatial protection '+JSON.stringify({boundary:boundary.dimensional,sanctuary:sanctuary.dimensional,authority:authority.dimensional,remainingSRU:m().sru,strain:m().strain}));
 validate(h.state);
});

// The high-attribute trajectory fixture funds ordinary purchases only.
// All anatomy, injury, native charge and advancement are resolved actions.
test('Genesis practitioner earns I-XVII through actual healing, bilateral symbiosis and conservation-world formation',ctx=>{
 const s=fresh('transmutation','elaris');s.economy.balances.a=700;
 const h=harness(s,ctx),m=()=>h.state.transmutation.a,l=s.transmutationLaws['foundation-transmutation'],food=l.nutrient,substrate=l.substrate;
 const step=k=>{refillUntil(()=>h.state.actors.a.mana,50,()=>h.step('rest','mana-rest-'+h.state.actors.a.location),'ordinary mana recovery');return h.step('cultivate-transmutation','genesis-'+k);};
 const supply=(item,n)=>{refillUntil(()=>h.state.goods.stocks.a[item]??0,n,()=>h.step('buy',item===food?'buy-'+food:'buy-genesis-substrate-bulk'),'purchase '+item);};
 const reserveLoc=()=>h.state.actors.a.location==='genesis-conservation-grove',nourish=()=>{if(!reserveLoc())supply(food,4);step(reserveLoc()?'conservation-nourish':'nourish');},regulate=()=>step(reserveLoc()?'conservation-regulate':'regulate-deep'),charge=()=>step(reserveLoc()?'conservation-charge':'charge-deep');
 const refill=(g=12,met=8)=>{const regulateIfNeeded=()=>{for(let i=0;m().strain>=12&&i<20;i++){if(m().metabolic<4)nourish();regulate();}assert.ok(m().strain<12);};
  regulateIfNeeded();for(let i=0;m().gcu<g&&i<50;i++){if(m().metabolic<4)nourish();charge();regulateIfNeeded();}assert.ok(m().gcu>=g);
  for(let i=0;m().metabolic<met&&i<50;i++)nourish();assert.ok(m().metabolic>=met);
 };
 const open=k=>{if(!m().open.includes(k)){refill();step(k);}};
 const deepen=(axis,n)=>{open(axis+'-axis');for(let j=1;j<=4;j++)open(axis+'-channel-'+j);for(let j=1;j<=Math.min(n,12);j++)open(axis+'-node-'+j);for(let j=1;j<=n;j++)open(axis+'-locus-'+j);};
 const study=k=>{refill();step('study-'+k);assert.equal(m().study[k],l.study);};
 h.step('attempt','genesis-perceive');for(const a of ['cellular','metabolic']){open(a+'-axis');open(a+'-channel-1');open(a+'-channel-2');}
 study('vital');refill();step('attune');
 for(let j=1;j<=4;j++){open('cellular-channel-'+j);open('cellular-node-'+j);}study('cellular');refill();h.step('attempt','genesis-cellular-proof');
 deepen('regenerative',4);study('tissue');supply(substrate,5);refill();
 assert.equal(h.act('cultivate-transmutation','genesis-reconstruct').status,'rejected');
 const exposure=h.step('attempt','genesis-spore-sampling'),injury=h.state.actors.a.living.health.injuries.find(x=>x.site==='lung');assert.ok(injury);assert.ok(exposure.health.hpDelta<0);
 step('reconstruct');assert.equal(m().proofs.length,4);assert.ok(h.state.actors.a.living.health.injuries.some(x=>x.id===injury.id));
 deepen('circulatory',4);deepen('respiratory',4);study('organ');refill(12);const restoration=step('restore-lung');
 assert.equal(restoration.transmutation.restoredInjury,injury.id);assert.equal(m().proofs.length,5);
 deepen('circulatory',8);deepen('respiratory',8);study('modification');supply(substrate,8);refill(16);step('modify-heart');refill(16);step('modify-lung');
 deepen('cellular',12);deepen('metabolic',12);study('integration');supply(substrate,5);refill(20);step('integrate-endurance');assert.equal(m().proofs.length,7);
 deepen('regenerative',12);deepen('immune',12);study('adaptation');refill(20,12);
 step('adapt-environment');const hazard=h.step('attempt','genesis-adaptation-trial-environment-1');
 assert.equal(m().proofs.length,8);assert.equal(m().adaptationProof,'environment');
 deepen('endocrine',16);deepen('integrative',16);study('refinement');supply(substrate,8);refill(28,12);
 step('refine-endurance');assert.equal(m().proofs.length,9);assert.equal(m().refinement,'endurance');
 ctx.diagnostic('Genesis actual restoration and adaptation '+JSON.stringify({restoration:restoration.transmutation,adaptation:hazard.health,proofs:m().proofs}));
 // X-XIII: acquired heredity, genuinely independent NPC consent and a living site.
 deepen('hereditary',20);deepen('endocrine',20);study('heredity');supply(substrate,10);refill(32,12);step('imprint-endurance');assert.equal(m().proofs.length,10);
 deepen('immune',24);deepen('integrative',24);study('symbiosis');
 const partner='power-grovekeepers-worker';
 const partnerTurn=()=>{while(h.state.time<h.state.actors[partner].agency.routine.nextAt){h.step('move','road-elaris-asteria');h.step('move','road-asteria-elaris');}return h.npc(partner);};
 for(let i=0;h.state.transmutation[partner].proofs.length<1&&i<12;i++)partnerTurn();
 assert.equal(h.state.transmutation[partner].proofs.length,1);
 assert.equal(h.act('cultivate-transmutation','genesis-symbiosis-share').status,'rejected');
 step('symbiosis-offer');assert.equal(m().bond.status,'offered');assert.equal(h.state.transmutation[partner].bond,undefined);
 let accepted;for(let i=0;m().bond?.status!=='active'&&i<12;i++){const result=partnerTurn();if(result.npcAction?.targetId==='genesis-symbiosis-accept')accepted=result;}
 assert.equal(accepted?.success,true,JSON.stringify({partner:h.state.actors[partner].location,goals:h.state.actors[partner].agency.goals,bond:m().bond}));assert.equal(m().bond.status,'active');assert.equal(h.state.transmutation[partner].bond.other,'a');
 refill();const oldPartner=h.state.transmutation[partner].gcu;step('symbiosis-share');assert.equal(m().proofs.length,11);assert.equal(h.state.transmutation[partner].gcu-oldPartner,4);
 step('symbiosis-withdraw');assert.equal(m().bond,undefined);assert.equal(h.state.transmutation[partner].bond,undefined);
 deepen('cellular',28);deepen('regenerative',28);study('metamorphosis');refill(32,12);step('form-endurance');h.step('attempt','genesis-metamorphic-proof');assert.equal(m().proofs.length,12);
 const complete=a=>{deepen(a,32);open(a+'-integration');};
 for(const a of ['hereditary','integrative'])deepen(a,32);for(const a of ['cellular','regenerative'])complete(a);
 study('architecture');supply(substrate,16);refill(40,12);h.step('attempt','genesis-survey-plot');step('plot-grow');assert.equal(m().proofs.length,13);
 const plot='genesis-player-plot',beforeFruit=h.state.goods.stocks.a[food]??0;
 assert.equal(h.state.goods.stocks[plot][food],6);step('plot-harvest');assert.equal(h.state.goods.stocks[plot][food],2);assert.equal(h.state.goods.stocks.a[food],beforeFruit+4);
 refill(14,8);step('plot-cultivate');assert.equal(h.state.goods.stocks[plot][food],8);
 // XIV-XVII: train in Elaris, physically visit the surveyed scopes, and
 // operate only on the actual local non-sapient conservation populations.
 const realm='genesis-conservation-realm',world='genesis-conservation-world',region='genesis-conservation-region',other='genesis-conservation-region-two',seed='species-genesis-silver-reed',variant='species-genesis-crystal-reed',moss='species-genesis-star-moss';
 const outward=()=>h.step('move','road-genesis-conservation'),back=()=>h.step('move','road-genesis-conservation-return');
 const provision=(units,g,met)=>{supply(substrate,units);supply(food,16);refill(g,met);};
 for(const a of ['hereditary','immune','endocrine'])complete(a);study('species');provision(16,48,16);
 h.step('attempt','genesis-survey-conservation');outward();h.step('attempt','genesis-survey-conservation-scopes');const before=h.state.goods.stocks.a[substrate];
 const reconstructed=step('reconstruct-reed');assert.equal(m().proofs.length,14);assert.equal(h.state.biospheres[region].populations[seed],undefined);assert.equal(h.state.biospheres[region].populations[variant],60);assert.equal(h.state.biospheres[other].populations[seed],30);assert.equal((h.state.goods.stocks.a[substrate]??0)+reconstructed.transmutation.consumed.amount,before);back();
 for(const a of ['neural','metabolic','circulatory'])complete(a);study('dominion');refill(40,12);outward();step('claim-conservation-region');assert.equal(m().proofs.length,15);assert.equal(h.state.lifeDominions[region].owner,'a');back();
 for(const a of ['skeletal','muscular','respiratory','integrative'])complete(a);study('genesis');provision(24,120,32);outward();step('claim-conservation-world');refill(60,12);const created=step('form-conservation-biosphere');assert.equal(m().proofs.length,16);assert.equal(h.state.biospheres[region].populations[variant],60);assert.equal(h.state.biospheres[region].populations[moss],180);assert.equal(h.state.biospheres[other].populations[seed],30);back();
 open('sanctuary-seed');study('primordial');assert.equal(m().open.length,602);provision(32,72,18);outward();const unified=step('unify-conservation-realm');assert.equal(m().proofs.length,17);assert.equal(h.state.lifeDominions[realm].owner,'a');assert.equal(h.state.biospheres[other].populations[seed],30);assert.equal(h.state.biospheres[other].populations[moss],150);
 ctx.diagnostic('Genesis native apex '+JSON.stringify({accepted:accepted.npcAction,reconstructed:reconstructed.transmutation,created:created.transmutation,unified:unified.transmutation,positions:m().open.length}));
 // The disposable campaign actually uses its earned destructive capability.
 // No residents or real-world campaign saves are involved.
 h.step('gather','genesis-harvest-moss-grove');back();
 provision(0,80,14);refillUntil(()=>-m().strain,20-l.strain,regulate,'Genesis strain regulation');outward();
 const lost=step('unmake-conservation-realm');assert.equal(lost.transmutation.scopeEffect.populationBefore,420);assert.equal(lost.transmutation.scopeEffect.populationAfter,0);
 assert.equal(lost.transmutation.scopeEffect.affected,420);assert.deepEqual([...lost.transmutation.scopeEffect.regions].sort(),[region,other].sort());
 assert.equal(lost.transmutation.gcuDelta,-80);assert.deepEqual(h.state.biospheres[region].populations,{});assert.deepEqual(h.state.biospheres[other].populations,{});
 assert.equal(h.act('cultivate-transmutation','genesis-unmake-conservation-realm').status,'rejected');
 // Use an unconsumed gathering opportunity in the other bounded world.
 h.step('move','road-genesis-conservation-isle');
 assert.equal(h.act('gather','genesis-harvest-moss-isle').reason,'biosphere-depleted');
 h.step('move','road-genesis-conservation-isle-return');back();validate(h.state);
 assert.deepEqual(JSON.parse(JSON.stringify(h.state)).biospheres[other].populations,{});
 ctx.diagnostic('Genesis realm ecological loss '+JSON.stringify(lost.transmutation.scopeEffect));
 const injured=structuredClone(h.state),body=injured.actors.a.living.health;
 body.hp=Math.max(1,body.maxHp-100);
 const opening=structuredClone(injured.transmutation.a),materials=injured.goods.stocks.a[substrate]??0;
 // Actual native reserves and stocks are acquired by the preceding journey.
 // If the journey consumed every substrate, obtain a real additional purchase.
 const care=harness(injured);refillUntil(()=>care.state.goods.stocks.a[substrate]??0,1,()=>care.step('buy','buy-genesis-substrate-bulk'),'local repair substrate');
 const option=()=>nativeProgressionOptions(care.state,'a','player').find(x=>x.kind==='reconstruct-tissue'&&x.source==='contextual'&&x.amount===1);
 // Replenish through existing native actions if required. The acquired
 // substrate, actual HP deficit and proof must still be present.
 if(!option()){
  if(care.state.actors.a.mana<20)care.step('rest','mana-rest-elaris-capital');
  if(care.state.transmutation.a.metabolic<4)care.step('cultivate-transmutation','genesis-nourish');
  if(care.state.transmutation.a.strain+2>l.strain)care.step('cultivate-transmutation','genesis-regulate-deep');
  if(care.state.transmutation.a.gcu<3)care.step('cultivate-transmutation','genesis-charge-deep');
 }
 const repair=option();assert.ok(repair,JSON.stringify({state:care.state.transmutation.a,materials:care.state.goods.stocks.a[substrate],hp:body.hp}));
 const recovery=view(care.state,'a','player').combatRecoveryOptions.find(x=>x.targetId===repair.targetId);
 assert.ok(recovery?.ready);assert.equal(recovery.resource,'HP');assert.ok(recovery.hpGain>0);assert.equal(recovery.material.item,substrate);
 const beforeHp=care.state.actors.a.living.health.hp,stockBefore=care.state.goods.stocks.a[substrate],oldMana=care.state.actors.a.mana;
 const repaired=care.step(repair.intent,repair.targetId);assert.ok(care.state.actors.a.living.health.hp>beforeHp);assert.equal(care.state.goods.stocks.a[substrate]??0,stockBefore-repaired.transmutation.consumed.amount);
 assert.equal(care.state.actors.a.mana,oldMana+repaired.manaDelta);assert.equal(repaired.transmutation.hpDelta,recovery.hpGain);assert.equal(repaired.transmutation.gcuDelta,-recovery.gcuCost);assert.equal(repaired.transmutation.metabolicDelta,-recovery.metabolicCost);assert.deepEqual(care.state.transmutation.a.proofs,opening.proofs);validate(care.state);
 ctx.diagnostic('Genesis earned contextual tissue repair '+JSON.stringify({receipt:repaired.transmutation,hpBefore:beforeHp,hpAfter:care.state.actors.a.living.health.hp,originalSubstrate:materials}));

});
test('Genesis apex world exposes all conventional positions and scoped conservation opportunities without granting claims',()=>{
 const s=fresh('transmutation','elaris'),h=harness(s),l=s.transmutationLaws['foundation-transmutation'];
 for(const k of Object.keys(l.positions).filter(k=>k!=='genesis-core'))assert.equal(s.targets['genesis-'+k].transmutation.subject,k);
 assert.equal(Object.keys(l.positions).length,602);
 const realm='genesis-conservation-realm',region='genesis-conservation-region',other='genesis-conservation-region-two';
 assert.equal(Object.values(s.worldScopes).filter(x=>x.parent===realm&&x.kind==='world').length,2);
 assert.deepEqual(s.biospheres[region].populations,{'species-genesis-silver-reed':60});assert.deepEqual(s.biospheres[other].populations,{'species-genesis-silver-reed':30});
 assert.equal(h.act('move','road-genesis-conservation').status,'rejected');
 h.step('attempt','genesis-survey-conservation');h.step('move','road-genesis-conservation');h.step('attempt','genesis-survey-conservation-scopes');
 for(const k of ['reconstruct-reed','claim-conservation-region','claim-conservation-world','form-conservation-biosphere','unify-conservation-realm','unmake-conservation-world','unmake-conservation-realm'])assert.equal(h.act('cultivate-transmutation','genesis-'+k).status,'rejected');
 assert.equal(h.state.lifeDominions?.[realm],undefined);assert.equal(h.state.transmutation.a.proofs.length,0);
 h.step('move','road-genesis-conservation-isle');assert.equal(h.state.actors.a.location,'genesis-conservation-isle');h.step('move','road-genesis-conservation-isle-return');h.step('move','road-genesis-conservation-return');validate(h.state);
});

test('Covenant annex, complete Nexus and twin network are registered without granting spirit consent or proof',()=>{
 const s=fresh('covenant','elaris'),h=harness(s),l=s.covenantLaws['foundation-covenant'],second='mist-echo',n='rootwater-twin-accord';
 assert.equal(Object.keys(l.positions).length,538);
 for(const k of Object.keys(l.positions).filter(k=>k!=='core')){
  assert.equal(s.targets['root-'+k].covenant.subject,k);
  assert.equal(s.targets['annex-root-'+k].covenant.subject,k);
 }
 assert.deepEqual(s.covenant[second].proofs,[]);assert.equal(s.covenantPacts['mist-player-pact'].state,undefined);assert.equal(s.covenantNetworks[n].state,undefined);
 assert.equal(h.act('move','road-root-annex').status,'rejected');h.step('attempt','root-survey-annex');h.step('move','road-root-annex');
 assert.equal(h.act('cultivate-covenant','mist-accept-attunement').status,'rejected');
 assert.equal(h.act('cultivate-covenant','root-network-form').status,'rejected');
 assert.equal(h.act('attempt','root-network-use').status,'rejected');
 assert.equal(h.act('cultivate-covenant','root-manifest-region').status,'rejected');
 h.step('attempt','root-survey-echo-scopes');
 assert.equal(h.act('cultivate-covenant','root-manifest-world').status,'rejected');
 assert.equal(h.act('cultivate-covenant','root-manifest-realm').status,'rejected');
 assert.equal(h.state.covenantFields,undefined);
 assert.equal(Object.values(h.state.worldScopes).filter(x=>x.parent==='rootwater-echo-realm'&&x.kind==='world').length,2);
 h.step('move','road-root-distant-echo');assert.equal(h.state.actors.a.location,'rootwater-distant-echo');
 h.step('move','road-root-distant-echo-return');h.step('move','road-root-annex-return');validate(h.state);
});
test('Covenant practitioner earns I-XV through independently resolved communion, renewed pacts and world manifestations',ctx=>{
 const h=harness(fresh('covenant','elaris'),ctx),m=()=>h.state.covenant.a,l=h.state.covenantLaws['foundation-covenant'],spirit='root-echo',pact=()=>h.state.covenantPacts['root-player-pact'].state;
 let maintain=()=>{};
 const local=()=>h.state.actors.a.location,annex=()=>local()==='rootwater-echo-annex';
 const raw=id=>{const r=h.act('cultivate-covenant',id);if(r.status!=='committed'||!r.success)assert.fail(JSON.stringify({target:id,result:r,time:h.state.time,location:local(),mana:h.state.actors.a.mana,cru:m().cru,strain:m().strain,pacts:Object.fromEntries(Object.entries(h.state.covenantPacts).map(([k,p])=>[k,{state:p.state,partnerLocation:h.state.actors[p.spirit].location,partnerMana:h.state.actors[p.spirit].mana,partnerResonance:h.state.covenant[p.spirit],recentGoals:h.state.actors[p.spirit].agency.memory.slice(-5)}]))}));return r;},step=k=>{maintain();if(h.state.actors.a.mana<20){h.step('rest','mana-rest-'+local());maintain();}return raw('root-'+k);};
 const refill=(need=12)=>{if(m().strain>=10)step('regulate-deep');for(let i=0;m().cru<need&&i<20;i++){step('resonate-deep');if(m().strain>=10)step('regulate-deep');}assert.ok(m().cru>=need);};
 const open=(group,n)=>{for(let i=1;i<=n;i++)if(!m().open.includes(group+'-'+i)){refill();step(group+'-'+i);}};
 const study=k=>{refill();step(k);};
 h.step('attempt','root-survey-annex');
 // A due actor may legitimately be idle while all relevant goals cool
 // down. Advance actual world time via the existing local round trip;
 // never treat an idle response as permission or an earned action.
 const waitInterval=()=>{if(annex()){h.step('move','road-root-annex-return');h.step('move','road-root-annex');}else{h.step('move','road-root-annex');h.step('move','road-root-annex-return');}};
 const spiritTurn=(who=spirit)=>{for(let i=0;h.state.time<h.state.actors[who].agency.routine.nextAt&&i<30;i++)waitInterval();const out=h.npc(who,true);if(out.reason==='no-feasible-goal')waitInterval();return out;};
 const until=(predicate,who=spirit)=>{for(let i=0;!predicate()&&i<36;i++){
  // NPC recovery and routine waits advance shared time too.
  maintain();if(!predicate())spiritTurn(who);
 }assert.ok(predicate(),JSON.stringify({who,time:h.state.time,spirit:h.state.covenant[who],pact:pact(),location:local(),partnerLocation:h.state.actors[who].location,partnerMana:h.state.actors[who].mana,playerMana:h.state.actors.a.mana,recentGoals:h.state.actors[who].agency.memory.slice(-12),transformGoal:h.state.actors[who].agency.goals.find(g=>g.targetId==='root-player-transform')}));};
 step('perceive');open('facet',12);study('communication');refill();
 refillUntil(()=>h.state.actors.a.mana,85,()=>h.step('rest','mana-rest-elaris-capital'),'ordinary mana recovery');until(()=>h.state.spiritMessages?.a?.spirit===spirit);step('receive-song');assert.equal(m().proofs.length,2);
 open('axis',8);open('channel',36);study('resonance-study');refill();step('attune');assert.equal(m().proofs.length,3);
 open('node',36);open('chamber',1);study('study-reciprocity');refill(16);
 // Read the actual publicly proposed terms; knowledge is not acceptance.
 h.step('attempt','root-inspect-terms');assert.ok(h.state.actors.a.knowledge.includes('fact-root-player-pact'));
 step('player-offer');assert.equal(pact().status,'offered');
 until(()=>pact().status==='accepted');
 refillUntil(()=>h.state.actors.a.mana,90,()=>h.step('rest','mana-rest-elaris-capital'),'ordinary mana recovery');
 refill(16);step('player-seal');assert.equal(m().proofs.length,4);
 open('link',24);study('study-harmony');
 refill(20);until(()=>pact().paid.spirit===1);step('player-contribute');assert.equal(pact().status,'fulfilled');
 const harmony=h.step('attempt','root-player-harmony-counter');assert.equal(m().proofs.length,5);open('chamber',2);study('study-specificity');
 step('player-amend');until(()=>pact().amendment?.accepted===true);refill(16);step('player-seal-amend');assert.equal(m().proofs.length,6);
 refill(20);const old=pact().until;step('player-renew');until(()=>pact().renewal?.accepted===true);const renewed=step('player-seal-renew');assert.ok(pact().until>old);
 open('chamber',3);study('study-coordination');refill(16);until(()=>pact().permission?.target==='root-player-cooperative-counter');
 const coordinated=h.step('attempt','root-player-cooperative-counter');assert.equal(m().proofs.length,7);assert.equal(pact().permission,undefined);
 ctx.diagnostic('Native Covenant VII '+JSON.stringify({harmony:harmony.covenant,renewed:renewed.covenant,coordination:coordinated.covenant,proofs:m().proofs}));validate(h.state);
 // VIII-XV: no seeded spirit consent, resonance, anatomy, rank or field.
 const second='mist-echo',secondPact='mist-player-pact',network='rootwater-twin-accord',near='rootwater-echo-region',far='rootwater-distant-region';
 const stateOf=id=>h.state.covenantPacts[id].state,sm=who=>h.state.covenant[who],scopeState=()=>h.state.covenantSovereignPermissions?.[network];
 const chargeId=()=>annex()?'root-annex-resonate':'root-resonate-deep',regId=()=>annex()?'root-annex-regulate':'root-regulate-deep';
 let busy=false;
 function reserve(need){for(let i=0;m().strain>=10&&i<10;i++){if(h.state.actors.a.mana<4)throw Error('not enough mana to regulate before a time-bound operation');raw(regId());}for(let i=0;m().cru<need&&i<30;i++){if(h.state.actors.a.mana<8)throw Error('not enough mana to replenish before a time-bound operation');raw(chargeId());if(m().strain>=10)raw(regId());}assert.ok(m().cru>=need);}
 const restLocal=()=>h.step('rest','mana-rest-'+local()+(annex()?'-short':''));
 function renewPact(id,who,prefix,force=false){
  const p=stateOf(id),partner=h.state.actors[who];if(p?.status!=='fulfilled'||!p.channeled||partner.location!==local())return;
  const partnerNeeds=partner.mana<4||sm(who).cru<4||sm(who).strain>20;
  // The initiator's low mana is a reason to rest, not to renew an
  // otherwise fresh pact. In the annex each short rest really takes
  // 360 seconds and returns five mana. Leave enough room for multiple
  // net recovery actions between renewals, while allowing extra time
  // for an independently underfunded spirit to prepare.
  const lead=annex()?(partnerNeeds?1800:1000):partnerNeeds||h.state.actors.a.mana<24?3000:2400;
  if(!force&&p.until-h.state.time>=lead)return;
  const check=phase=>assert.ok(stateOf(id).until>h.state.time+60&&h.state.actors[who].location===local(),JSON.stringify({id,phase,time:h.state.time,until:stateOf(id).until,location:local(),partnerLocation:h.state.actors[who].location,playerMana:h.state.actors.a.mana,partnerMana:h.state.actors[who].mana,recentGoals:h.state.actors[who].agency.memory.slice(-8)}));
  // Plan recovery before a short renewal is opened, and recheck after real
  // world actions rather than relying on a deadline snapshot from earlier.
  check('before funding');
  if(annex())refillUntil(()=>h.state.actors.a.mana,20,()=>{restLocal();check('player recovery');},'annex renewal funding');
  reserve(14);
  // When waiting for the partner, check the real expiry before each
  // independently selected action rather than hiding it in a blocking wait.
  const funded=()=>sm(who).cru>=4&&sm(who).strain<=20&&h.state.actors[who].mana>=2;
  for(let i=0;!funded()&&i<36;i++){check('before partner action');spiritTurn(who);check('after partner action');}
  assert.ok(funded(),'partner not prepared for renewal: '+id);
  check('partner recovery');
  raw(prefix+'renew');until(()=>stateOf(id).renewal?.accepted===true,who);raw(prefix+'seal-renew');
  assert.ok(stateOf(id).until>h.state.time+3500);
 }
 maintain=()=>{if(busy||m().proofs.length<6)return;busy=true;try{
  const pairs=[['root-player-pact',spirit,annex()?'root-annex-':'root-player-'],[secondPact,second,'mist-player-']];
  pairs.sort((a,b)=>(stateOf(a[0])?.until??Infinity)-(stateOf(b[0])?.until??Infinity));
  for(const [id,who,prefix] of pairs){
   const p=stateOf(id),other=pairs.find(x=>x[0]!==id),o=stateOf(other[0]);
   // If the next agreement needs recovery, seal the earlier live agreement
   // first while still affordable. Do not spend a second partner's recovery
   // window waiting with a nearly expired first pact.
   const both=annex()&&p?.status==='fulfilled'&&p.channeled&&o?.status==='fulfilled'&&o.channeled;
   const otherNeeds=both&&(h.state.actors[other[1]].mana<4||sm(other[1]).cru<4||sm(other[1]).strain>20);
   const ready=h.state.actors[who].mana>=2&&sm(who).cru>=4&&sm(who).strain<=20&&h.state.actors.a.mana>=20&&m().cru>=14&&m().strain<10;
   renewPact(id,who,prefix,!!(otherNeeds&&ready&&p.until-h.state.time<1800&&o.until-h.state.time<1800));
  }
 }finally{busy=false;}};
 const restFund=()=>{maintain();for(let i=0;h.state.actors.a.mana<24&&i<30;i++){restLocal();maintain();}assert.ok(h.state.actors.a.mana>=24,JSON.stringify({reason:'Covenant upkeep prevents net mana recovery',time:h.state.time,mana:h.state.actors.a.mana,location:local(),pacts:h.state.covenantPacts}));};
 function train(group,n){for(let i=1;i<=n;i++){const k=group+'-'+i;if(m().open.includes(k))continue;restFund();if(m().cru<12||m().strain>=10)reserve(12);raw((annex()?'annex-':'')+'root-'+k);}}
 function learn(k){restFund();reserve(8);raw((annex()?'annex-':'')+'root-study-'+k);}
 const ready=(need=24)=>{restFund();reserve(need);};
 function fundTimed(need){maintain();for(let i=0;h.state.actors.a.mana<85&&i<(annex()?40:12);i++){restLocal();maintain();}assert.ok(h.state.actors.a.mana>=85,JSON.stringify({reason:'timed Covenant funding stalled',mana:h.state.actors.a.mana,time:h.state.time,pacts:h.state.covenantPacts}));reserve(need);}
 train('chamber',4);learn('projection');fundTimed(32);
 // Remote training cannot renew a local agreement. Fund the independent
 // spirit before leaving and renew the actual pact while both are present.
 // A long bodily rest after embodiment could otherwise consume its window.
 until(()=>sm(spirit).cru>=18&&sm(spirit).strain<=4&&h.state.actors[spirit].mana>=40,spirit);
 busy=true;try{renewPact('root-player-pact',spirit,'root-player-',true);}finally{busy=false;}
 assert.ok(pact().until-h.state.time>3500);
 h.step('move','road-root-annex');assert.equal(h.state.actors[spirit].location,'elaris-capital');
 assert.equal(h.act('attempt','root-player-projection').status,'rejected');
 until(()=>pact().permission?.target==='root-player-projection',spirit);
 const projected=h.step('attempt','root-player-projection');assert.equal(m().proofs.length,8);assert.equal(h.state.actors[spirit].location,'elaris-capital');
 // Prepare the embodiment gates before independently resolved physical return.
 train('link',36);train('chamber',5);learn('embodiment');ready(30);
 until(()=>pact().embodied===true&&h.state.actors[spirit].location===local(),spirit);
 assert.ok(pact().until>h.state.time,'pact expired during remote training/embodiment');
 maintain();
 until(()=>pact().permission?.target==='root-player-embodiment',spirit);
 const embodied=h.step('attempt','root-player-embodiment');assert.equal(m().proofs.length,9);assert.equal(h.state.actors[spirit].location,local());
 // The partner can form its own aspect after IX, independently of
 // the initiator's later anatomy and integration study.
 maintain();until(()=>sm(spirit).aspect?.pact==='root-player-pact',spirit);
 assert.ok(pact().until>h.state.time,'pact expired during independent aspect formation');
 train('channel',48);train('node',48);train('link',48);train('chamber',6);learn('transformation');ready(26);
 maintain();const transformed=raw('root-player-integrate');assert.equal(m().proofs.length,10);
 // A second relationship has its own actual knowledge, offer, acceptance
 // and resonance contributions. It is not included by owning the first.
 h.step('attempt','mist-inspect-terms');until(()=>sm(second).proofs.length===1,second);
 assert.equal(h.act('cultivate-covenant','mist-accept-attunement').status,'rejected');
 ready(12);until(()=>m().attunementOffer?.spirit===second,second);raw('mist-accept-attunement');
 assert.equal(m().additionalAttunement,second);raw('mist-player-offer');
 until(()=>stateOf(secondPact)?.status==='accepted',second);ready(18);raw('mist-player-seal');
 until(()=>stateOf(secondPact)?.paid.spirit===1,second);ready(18);raw('mist-player-contribute');assert.equal(stateOf(secondPact).status,'fulfilled');
 h.step('attempt','mist-player-harmony');assert.equal(stateOf(secondPact).channeled,true);
 train('channel',96);train('node',96);train('link',96);train('chamber',10);learn('network');ready(30);
 until(()=>h.state.covenantNetworks[network].state?.joined['root-player-pact'],spirit);
 until(()=>h.state.covenantNetworks[network].state?.joined[secondPact],second);
 // Waiting for two independently chosen memberships can consume our
 // previously prepared reserve through real pact maintenance. Fund the
 // formation again after both joins, before any short-lived permissions.
 fundTimed(30);
 raw('root-network-form');assert.equal(m().proofs.length,11);learn('integration');ready(34);
 const pairs=[[spirit,'root-player-pact'],[second,secondPact]];
 function bothPermissions(permissions,target,seconds,need){
  const valid=id=>{const p=permissions()?.[id];return p?.target===target&&p.until>=h.state.time+seconds;};
  for(const [who,id] of pairs)until(()=>valid(id)||(sm(who).cru>=need&&sm(who).strain<20&&h.state.actors[who].mana>=5),who);
  for(let i=0;i<12&&!pairs.every(([,id])=>valid(id));i++)for(const [who,id] of pairs)if(!valid(id))until(()=>valid(id),who);
  assert.ok(pairs.every(([,id])=>valid(id)),'two live target-specific permissions required');
 }
 const networkPermissions=()=>h.state.covenantNetworks[network].state.permissions;
 if(!pairs.every(([,id])=>networkPermissions()[id]?.target==='root-network-use'))assert.equal(h.act('attempt','root-network-use').status,'rejected');
 bothPermissions(networkPermissions,'root-network-use',4,6);
 const integrated=h.step('attempt','root-network-use');assert.equal(m().proofs.length,12);assert.deepEqual(h.state.covenantNetworks[network].state.permissions,{});
 h.step('attempt','root-survey-echo-scopes');const bio=JSON.stringify(h.state.biospheres);
 function manifest(key,grade,need){
  ready(need);const before=m().proofs.length,target='root-manifest-'+key;
  // Fund the actual high-grade strain requirement before requesting short-lived consent.
  const stress={region:10,world:14,realm:18}[key];
  for(let i=0;m().strain+stress>l.maxStrain&&i<10;i++)raw(regId());
  assert.ok(m().strain+stress<=l.maxStrain);
  if(!pairs.every(([,id])=>scopeState()?.[id]?.target===target&&scopeState()[id].until>=h.state.time+12))assert.equal(h.act('cultivate-covenant',target).status,'rejected');
  bothPermissions(scopeState,target,12,10);assert.equal(m().proofs.length,before);
  // Maintaining pacts while spirits deliberate can spend additional strain.
  // Recheck the actual budget at contact, not only before consent.
  for(let i=0;m().strain+stress>l.maxStrain&&i<10;i++){
   raw(regId());
   if(!pairs.every(([,id])=>scopeState()?.[id]?.target===target&&scopeState()[id].until>=h.state.time+12))bothPermissions(scopeState,target,12,10);
  }
  assert.ok(m().strain+stress<=l.maxStrain);
  assert.ok(pairs.every(([,id])=>scopeState()?.[id]?.target===target&&scopeState()[id].until>=h.state.time+12));
  const result=raw(target);assert.equal(m().proofs.length,grade);assert.equal(scopeState(),undefined);assert.equal(JSON.stringify(h.state.biospheres),bio);return result;
 }
 // The Grade XIII count threshold is 108 nodes, but each individual
 // link still requires its corresponding node. Earn all 144 nodes
 // before opening the first complete ring of 144 links.
 train('channel',96);train('node',108);
 assert.ok(!m().open.includes('node-109'));
 assert.equal(h.act('cultivate-covenant','annex-root-link-109').reason,'covenant-capability');
 train('node',144);train('link',144);train('chamber',11);fundTimed(40);learn('sovereignty');
 const regional=manifest('region',13,40);assert.deepEqual(regional.covenant.fieldEffect.regions,[near]);assert.equal(h.state.covenantFields[far],undefined);
 train('link',216);train('chamber',12);fundTimed(50);learn('world-manifestation');
 const worldly=manifest('world',14,50);assert.equal(h.state.covenantFields[near].scope,'rootwater-echo-world');assert.equal(h.state.covenantFields[far],undefined);
 train('link',264);ready(12);raw('annex-root-sovereignty');fundTimed(64);learn('realm-manifestation');assert.equal(m().open.length,538);
 const primordial=manifest('realm',15,64);assert.deepEqual(primordial.covenant.fieldEffect.regions,[far,near]);assert.equal(h.state.covenantFields[far].mode,'resonant');
 assert.equal(h.state.covenantFields[near].scope,'rootwater-echo-realm');
 ctx.diagnostic('Native Covenant XV '+JSON.stringify({projection:projected.covenant,embodiment:embodied.covenant,transformation:transformed.covenant,integration:integrated.covenant,regional:regional.covenant,world:worldly.covenant,realm:primordial.covenant,positions:m().open.length}));
 validate(h.state);
});

test('high-workload spatial, Genesis and Covenant preparation uses native escalating thresholds and paid actions',()=>{
 const make=(discipline,region)=>createStartingWorld({campaignId:'high-'+discipline,playerName:'Mira',region,creation:{origin:'commoner',discipline},progressionDifficulty:'high'});
 const d=harness(make('dimensional','asteria')),dl=d.state.dimensionalLaws['foundation-dimensional'];
 const check=(l,floor,growth,count)=>{
  const vals=Object.values(l.studyRequirements);assert.equal(vals.length,count);assert.equal(vals[0],floor);
  for(let i=0;i<vals.length;i++)assert.equal(vals[i],Math.round(floor*growth**i));
 };
 check(dl,21600,1.45,18);
 d.step('cultivate-dimensional','spatial-awaken');
 const sru=d.state.dimensional.a.sru;d.step('cultivate-dimensional','spatial-study-orientation');
 assert.equal(sru-d.state.dimensional.a.sru,1);
 const dv=view(d.state,'a','player').dimensional;
 assert.ok(dv.study.orientation>0&&dv.study.orientation<dl.studyRequirements.orientation);
 assert.equal(dv.studyRequirements.orientation,21600);assert.equal(dv.attainment.number,1);
 assert.equal(d.act('attempt','spatial-orient').status,'rejected');
 const g=harness(make('transmutation','elaris')),gl=g.state.transmutationLaws['foundation-transmutation'];
 check(gl,28800,1.48,16);
 g.step('attempt','genesis-perceive');g.step('buy','buy-genesis-nutrient-fruit');g.step('cultivate-transmutation','genesis-nourish');g.step('cultivate-transmutation','genesis-charge');
 const gcu=g.state.transmutation.a.gcu;g.step('cultivate-transmutation','genesis-study-vital');
 assert.equal(gcu-g.state.transmutation.a.gcu,1);
 const gv=view(g.state,'a','player').transmutation;
 assert.ok(gv.study.vital>0&&gv.study.vital<gl.studyRequirements.vital);assert.equal(gv.studyRequirements.vital,28800);assert.equal(gv.stage.number,1);
 assert.equal(g.act('cultivate-transmutation','genesis-attune').status,'rejected');
 const h=harness(make('covenant','elaris')),cl=h.state.covenantLaws['foundation-covenant'];
 check(cl,14400,1.43,14);
 h.step('cultivate-covenant','root-perceive');h.step('cultivate-covenant','root-resonate');
 const cru=h.state.covenant.a.cru;h.step('cultivate-covenant','root-communication');
 assert.equal(cru-h.state.covenant.a.cru,1);
 const cv=view(h.state,'a','player').covenant;
 assert.ok(cv.study.communication>0&&cv.study.communication<cl.studyRequirements.communication);assert.equal(cv.studyRequirements.communication,14400);assert.equal(cv.grade.number,1);
 assert.equal(h.state.covenantPacts['root-player-pact'].state,undefined);
});
