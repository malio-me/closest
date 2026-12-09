import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,resolveWithinTime,validate,view,nativeProgressionOptions} from './engine.mjs';
import {compactScene,runGmBatch,reconcileGmBatch} from './gm-turn.mjs';
const fresh=(discipline,region='asteria')=>createStartingWorld({campaignId:'native-world-'+discipline,playerName:'Mira',region,creation:{origin:'commoner',discipline}});
function harness(s){s.actors.a.attribute=100;return {get state(){return s;},npc(actorId){const q={requestId:'native-npc-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId,intent:'npc-turn',targetId:actorId};const r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true,JSON.stringify(r.result));s=r.state;validate(s);return r.result;},learn(facts){const q={requestId:'native-learn-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts}};const r=resolve(s,q,'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;},act(intent,targetId){const q={requestId:'native-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId};const r=resolve(s,q,'player');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'player').result,r.result);}return r.result;},step(intent,targetId){const r=this.act(intent,targetId);assert.equal(r.status,'committed',JSON.stringify(r));assert.equal(r.success,true,JSON.stringify(r));return r;}};}
test('normal fresh world activates prior Arcane and Runic refinement, without granting attained power',()=>{
 const s=fresh('arcane');validate(s);
 assert.equal(s.arcaneLaws['foundation-arcane'].refinementLaw.version,1);assert.equal(s.runicLaws['foundation-runic'].refinementLaw.version,1);
 assert.equal(s.arcane.a.circle,-1);assert.equal(s.arcaneSpells['academy-circuit-20'].components.length,21);assert.equal(s.targets['arcane-apex-circle-20'].arcane.kind,'advance-circle');assert.equal(s.world.entities['arcane-prism-realm'].kind,'realm');assert.equal(s.world.entities['arcane-mirror-realm'].kind,'realm');assert.equal(s.targets['arcane-apex-astral-proof'].location,'arcane-mirror-realm');assert.ok(!s.actors.a.knowledge.includes('fact-arcane-prism-realm'));assert.equal(s.runicLaws['foundation-runic'].materials['continental-inscription-plate'].durability,60);
 assert.equal(s.targets['asteria-arcane-barrier'].arcane.kind,'form-mana-barrier');
 assert.equal(s.actors.a.living.development.potential.some(x=>x.disciplines.includes('arcane')),true);
 assert.equal(s.souls['elaris-student-1'].proofs.length,0);
 assert.equal(Object.values(s.arcaneLaws['foundation-arcane'].identity.traits).filter(x=>x.architecture).length,10);
 assert.equal(Object.values(s.soulLaws['foundation-soul'].traits).filter(x=>x.architecture).length,20);
 assert.equal(s.arcane.a.architecture,undefined);
 assert.ok(!s.world.entities['arcane-world-observatory']);
});
test('new Soul player genuinely earns third transformation, reserves, and a funded ward through public training',()=>{
 const h=harness(fresh('soul','elaris')),step=k=>h.step('cultivate-soul','elaris-soul-'+k);
 assert.equal(h.state.souls.a.proofs.length,0);assert.equal(h.state.soulLaws['foundation-soul'].refinementLaw.version,1);
 assert.equal(Object.keys(h.state.soulLaws['foundation-soul'].traits).length,47);
 assert.equal(h.act('cultivate-soul','elaris-soul-ward').status,'rejected');
 step('awaken');step('meditate');step('facet-1');step('facet-2');
 for(let i=0;i<4&&h.state.souls.a.perception<4;i++)step('study-perception');
 step('perceive');step('meditate');step('facet-3');step('facet-4');step('fortify');
 assert.equal(view(h.state,'a','player').soul.transformation.number,3);assert.ok(view(h.state,'a','player').soul.capacity>=50);
 while(h.state.souls.a.su<10)step('meditate');const before=h.state.souls.a.su;step('ward');assert.equal(h.state.souls.a.su,before-10);assert.ok(h.state.souls.a.ward.until>h.state.time);
});
test('Runic player earns real Orders I and II through paid material and proven inscriptions in Asteria',()=>{
 const h=harness(fresh('runic')),step=k=>h.step('cultivate-runic','continental-runic-'+k),l=h.state.runicLaws['foundation-runic'];
 const options=()=>nativeProgressionOptions(h.state,'a','player'),ready=k=>options().find(x=>x.targetId==='continental-runic-'+k);
 assert.equal(h.state.runic.a.order,0);assert.equal(h.act('cultivate-runic','continental-runic-order-1').status,'rejected');assert.equal(ready('order-1'),undefined);
 for(const [glyph,key] of [['thermal-warm','warm'],['precision-1','precision']]){if(key==='precision')continue;while((h.state.runic.a.study[glyph]??0)<l.glyphs[glyph].study)step(key);}
 for(let i=1;i<=2;i++){if(i===2)while((h.state.runic.a.study['precision-1']??0)<l.glyphs['precision-1'].study)step('precision');assert.ok(ready('draft-'+i));step('draft-'+i);const p='continental-warm-pattern-'+i;while(h.state.runic.a.patterns[p]<l.mastery){assert.ok(ready('practice-'+i));step('practice-'+i);}assert.equal(ready('inscribe-'+i),undefined);h.step('buy','buy-continental-plate');const quote=ready('inscribe-'+i);assert.ok(quote?.expenditure.some(x=>x.resource==='material'&&x.owner==='continental-inscription-plate'&&x.amount===1));const mana=h.state.actors.a.mana;step('inscribe-'+i);assert.equal(mana-h.state.actors.a.mana,quote.manaCost);assert.equal(ready('order-'+i),undefined);h.step('attempt','continental-runic-prove-'+i);assert.ok(ready('order-'+i));step('order-'+i);}
 assert.equal(h.state.runic.a.order,2);h.step('buy','buy-continental-plate');step('calibrate-2');assert.equal(h.state.runicArtifacts['continental-inscription-bench-2'].calibration.level,1);
 assert.equal(h.state.goods.stocks.a['continental-inscription-plate'],undefined);
});

test('Arcane player earns Circle II and a real mana barrier from the normal Academy curriculum',()=>{
 const s=fresh('arcane');s.actors.a.career={scholarship:{cp:20,skills:['research'],qualifications:[],mastery:{research:45},reputation:0}};
 const h=harness(s),step=k=>{if(k!=='ignite'&&k!=='circulate')while(h.state.actors.a.mana<24)h.step('cultivate-arcane','asteria-arcane-circulate');return h.step('cultivate-arcane','asteria-arcane-'+k);};
 h.step('move','road-asteria-academy');h.step('join','join-asteria-academy');step('ignite');
 assert.equal(h.act('cultivate-arcane','asteria-arcane-circle-1').status,'rejected');
 assert.equal(h.act('cultivate-arcane','asteria-arcane-barrier').status,'rejected');
 for(const [key,principle] of [['essence','flame'],['form','lance']])while((h.state.arcane.a.study[principle]??0)<4)step(key);
 step('weave');while(h.state.arcane.a.spells['academy-flame-lance'].practice<6)step('practice');step('prove');
 for(const family of ['channel','node','junction','affinity','formation'])step('open-'+family+'-1');
 step('circle-1');
 while((h.state.arcane.a.study.focus??0)<4)step('focus');
 step('focused-weave');while(h.state.arcane.a.spells['academy-focused-lance'].practice<6)step('focused-practice');step('focused-prove');
 for(const family of ['channel','node','junction','affinity','formation'])step('open-'+family+'-2');
 step('circle-2');
 while(h.state.actors.a.mana<20)step('circulate');
 const before=h.state.actors.a.mana;step('barrier');assert.equal(h.state.actors.a.mana,before-20);assert.ok(h.state.arcane.a.barrier.remaining>0);
 assert.equal(h.state.arcane.a.circle,2);
 while(h.state.actors.a.mana<40)step('circulate');
 h.step('move','road-asteria-academy-return');
 h.learn(h.state.targets['wild-asteria-strike-a'].context.requiresKnowledge.filter(k=>!h.state.actors.a.knowledge.includes(k)));
 h.step('move','road-wild-asteria');
 const beforeCast=h.state.actors.a.mana,option=view(h.state,'a','player').combatOptions.find(x=>x.targetId==='wild-asteria-native-flame');
 assert.equal(option.ready,true);assert.ok(option.expenditure.some(x=>x.resource==='mana'&&x.amount>0));
 assert.equal(h.act('attempt','wild-asteria-native-martial').status,'rejected');
 const hit=h.step('attempt','wild-asteria-native-flame');
 assert.equal(hit.combat.opponent,'wildlife-asteria');assert.ok(hit.combat.damage>0);assert.ok(h.state.actors.a.mana<beforeCast);
 assert.equal(h.state.targets['wild-asteria-native-flame'].context.uses,1);
 assert.equal(h.act('attempt','wild-asteria-native-focus').status,'rejected');
 h.step('attempt','wild-asteria-native-recover');
});

test('continental field opportunities preserve actual opponents, distinct native expenditures and existing knowledge gates',()=>{
 const s=fresh('arcane');validate(s);
 for(const region of ['valedorn','asteria','dravaryn','lythria','elaris']){
  const p='wild-'+region,base=s.targets[p+'-strike-a'];
  for(const k of ['flame','focus','focus-amplified','martial','martial-amplified','soul']){
   const t=s.targets[p+'-native-'+k];assert.equal(t.combat.opponent,base.combat.opponent);assert.equal(t.context.actorId,'a');assert.deepEqual(t.context.requiresKnowledge,base.context.requiresKnowledge);assert.equal(t.combat.repeatable,true);
  }
  assert.equal(s.targets[p+'-native-focus-amplified'].combat.investment,2);
  assert.equal(s.targets[p+'-native-soul'].soulAccess.minimum,9);
  assert.equal(s.targets[p+'-native-project-soul'].soul.su,s.soulLaws['foundation-soul'].manifestation.costs[0]);
 }
 const h=harness(s);h.learn(s.targets['wild-asteria-strike-a'].context.requiresKnowledge);h.step('move','road-wild-asteria');
 for(const k of ['flame','focus-amplified','martial','soul','arcane-counter'])assert.equal(h.act('attempt','wild-asteria-native-'+k).status,'rejected');
});

test('Soul practitioner earns all eighteen transformations from public native actions and compares live projection and dominion delivery',ctx=>{
 const h=harness(fresh('soul','elaris')),p='elaris-soul-',step=k=>h.step('cultivate-soul',p+k),m=()=>h.state.souls.a,l=h.state.soulLaws['foundation-soul'];
 const refill=n=>{for(let i=0;m().su<n&&i<50;i++)step('meditate');assert.ok(m().su>=n);};
 const open=(g,n)=>{for(let i=1;i<=n;i++)if(!m().open.includes(g+'-'+i)){refill(l.structureCost);step(g+'-'+i);}};
 const study=(k,n)=>{for(let i=0;m()[k]<n&&i<12;i++){refill(1);step('study-'+k);}assert.equal(m()[k],n);};
 const advance=(k,i)=>{refill(l.stageCosts[i]);step(k);assert.equal(m().proofs.length,i+1);};
 const essence=()=>{for(let i=0;m().essence<100&&i<10;i++)step('essence');assert.ok(m().essence>=100);};
 step('awaken');open('facet',2);study('perception',l.perception);advance('perceive',1);
 open('facet',4);advance('fortify',2);open('channel',3);study('resonance',l.resonance);advance('resonate',3);
 essence();open('node',3);advance('condense',4);open('facet',6);open('channel',6);open('node',6);advance('core',5);
 open('anchor',3);advance('palace',6);open('anchor',6);open('veil',1);study('refinement',l.refinement);advance('refine',7);
 // All four presences must coexist on their own anchors and native clock.
 assert.equal(h.act('cultivate-soul',p+'dominion').status,'rejected');
 refill(100);const before=m().su;
 for(const [i,form,proof] of [[0,'project-soul','projection'],[1,'incarnate-soul','incarnation'],[2,'split-soul','multiplicity'],[3,'raise-soul-domain','dominion']]){step(form);advance(proof,8+i);}
 assert.equal(m().su,before-l.manifestation.costs.reduce((a,b)=>a+b,0)-l.stageCosts.slice(8,12).reduce((a,b)=>a+b,0));
 assert.equal(m().authority,l.manifestation.authority);
 assert.equal(view(h.state,'a','player').soul.transformation.name,'Soul Dominion');
 refill(100);h.learn(h.state.targets['wild-elaris-strike-a'].context.requiresKnowledge.filter(k=>!h.state.actors.a.knowledge.includes(k)));h.step('move','road-wild-elaris');
 const prefix='wild-elaris-native-',act=k=>h.step('cultivate-soul',prefix+k),option=k=>view(h.state,'a','player').combatOptions.find(x=>x.targetId===prefix+k);
 assert.equal(option('soul-domain').ready,false);
 for(const k of ['project-soul','incarnate-soul','split-soul','raise-soul-domain'])act(k);
 const projection=option('soul'),domain=option('soul-domain'),amplified=option('soul-amplified');
 assert.equal(projection.ready,true);assert.equal(domain.ready,true);assert.equal(amplified.ready,true);
 assert.ok(domain.delivery.amount>projection.delivery.amount);
 const su=o=>o.expenditure.find(x=>x.resource==='SU').amount;
 assert.equal(su(domain),su(projection));assert.equal(su(amplified),2*su(projection));
 assert.ok(amplified.delivery.amount>projection.delivery.amount);
 ctx.diagnostic('Native comparison '+JSON.stringify([projection,domain,amplified].map(x=>({targetId:x.targetId,delivery:x.delivery,expenditure:x.expenditure,seconds:x.seconds,funding:x.funding}))));
 const reserve=m().su,r=h.step('attempt',prefix+'soul-domain-counter');
 assert.equal(r.combat.established,true);assert.equal(m().su,reserve-su(domain));
 assert.equal(h.state.actors.a.combatGuard.counter.against,'spiritual');
 const beforeStrike=m().su,hit=h.step('attempt',prefix+'soul-domain');
 assert.ok(hit.combat.damage>0);assert.equal(m().su,beforeStrike-su(domain));
 // Continue the already earned Dominion rather than authoring an apex
 // character. All 268 structures, the six trials, real map discoveries
 // and finite Essence withdrawals use existing ordinary world targets.
 const back=Object.keys(h.state.targets).find(id=>h.state.targets[id].location===h.state.actors.a.location&&h.state.targets[id].travel?.to==='elaris-capital');
 assert.ok(back);h.step('move',back);
 const ready=id=>nativeProgressionOptions(h.state,'a','player').some(o=>o.targetId===id);
 const sources=['elaris-soul-essence','elaris-soul-apex-essence','silver-echo-soul-essence','star-veil-soul-essence'];
 const stock=()=>sources.reduce((n,id)=>n+h.state.targets[id].soul.stock,0);
 const openingStock=stock(),openingEssence=m().essence;
 const fill=(prefix,n)=>{
  for(let i=0;m().essence<n&&i<30;i++){
   const id=sources.find(id=>h.state.targets[id].location===h.state.actors.a.location&&h.state.targets[id].soul.stock>0);
   assert.ok(id,'No local finite Essence source');h.step('cultivate-soul',id);
  }
  assert.ok(m().essence>=n,prefix+' Essence');
 };
 // Every structural dependency is already defined in the native law.
 for(const [g,n] of [['facet',12],['channel',36],['node',72],['anchor',144],['veil',3]])open(g,n);
 assert.equal(m().open.length,268);
 assert.equal(ready('elaris-soul-integrate-identity'),false);
 assert.equal(ready('elaris-soul-apex-essence'),true);
 // Prefund the complete timed chain before raising the domain (171 SU).
 fill(p,100);refill(200);
 const renewDomain=()=>{for(const form of ['project-soul','incarnate-soul','split-soul','raise-soul-domain']){
  const active=m().manifestations?.[{ 'project-soul':'projection','incarnate-soul':'incarnation','split-soul':'split','raise-soul-domain':'domain'}[form]];
  if(active?.location===h.state.actors.a.location&&active.until>h.state.time)continue;
  step(form);
 }};
 renewDomain();assert.equal(ready('elaris-soul-integrate-identity'),true);
 step('integrate-identity');advance('true-soul',12);
 step('anchor-existence');advance('undying-soul',13);
 // The three-second proof sequence fits the existing domain duration.
 step('prove-sovereignty');advance('sovereign-soul',14);
 h.step('attempt','soul-discover-silver-echo');
 h.step('move','road-silver-echo');
 const at=(prefix,k)=>h.step('cultivate-soul',prefix+k);
 const first='silver-echo-soul-',second='star-veil-soul-';
 fill(first,100);while(m().su<100)at(first,'meditate');
 assert.equal(ready(first+'bind-world'),true);at(first,'bind-world');at(first,'world-soul');
 assert.equal(m().proofs.length,16);
 h.step('attempt','soul-discover-star-veil');h.step('move','road-star-veil');
 fill(second,80);while(m().su<100)at(second,'meditate');
 at(second,'trace-astral');at(second,'astral-soul');
 const location=h.state.actors.a.location;
 h.step('attempt','soul-trace-remote-echo');
 assert.equal(h.state.actors.a.location,location);
 assert.ok(h.state.actors.a.knowledge.includes('fact-soul-astral-echo'));
 at(second,'unify-origin');at(second,'primordial-soul');
 assert.equal(m().proofs.length,18);assert.equal(m().open.length,268);
 assert.equal(m().apex.world,'soul-silver-echo-realm');assert.equal(m().apex.astral.origin,'soul-star-veil-realm');
 assert.equal(openingStock-stock(),m().essence-openingEssence+l.essenceCosts.slice(12).reduce((a,b)=>a+b,0));
 assert.equal(view(h.state,'a','player').soul.transformation.name,'Primordial Soul');
 validate(h.state);
});

test('ordinary settlement mana rest is renewable, bounded, local and replay safe without granting a native resource',()=>{
 const h=harness(fresh('runic')),id='mana-rest-asteria-capital';
 assert.equal(h.act('rest',id).reason,'no-recovery-needed');
 h.step('cultivate-runic','continental-runic-warm');
 const before=h.state.actors.a.mana,time=h.state.time,r=h.step('rest',id);
 assert.equal(r.manaDelta,100-before);assert.equal(h.state.time-time,1800);assert.equal(h.state.targets[id].healthCare.uses,1);assert.equal(h.state.runic.a.order,0);
 assert.equal(h.act('rest',id).reason,'no-recovery-needed');
 h.step('cultivate-runic','continental-runic-light');h.step('rest',id);
 assert.equal(h.state.actors.a.mana,100);
 assert.equal(h.act('rest','mana-rest-valedorn-capital').status,'rejected');
});
function earnArcaneV(){
 const s=fresh('arcane');s.actors.a.career={scholarship:{cp:20,skills:['research'],qualifications:[],mastery:{research:45},reputation:0}};
 const h=harness(s),m=()=>h.state.arcane.a,l=s.arcaneLaws['foundation-arcane'],step=k=>{while(h.state.actors.a.mana<40)h.step('rest','mana-rest-asteria-academy');return h.step('cultivate-arcane','asteria-arcane-'+k);};
 h.step('move','road-asteria-academy');h.step('join','join-asteria-academy');step('ignite');
 const study=(key,subject)=>{while((m().study[subject]??0)<l.principles[subject].study)step(key);};
 study('essence','flame');study('form','lance');
 for(const [i,key,subject] of [[1,'',''],[2,'focused','focus'],[3,'extended','extend'],[4,'shaped','shape'],[5,'stable','stabilize']]){
  if(subject)study(subject==='focus'?'focus':'principle-'+subject,subject);
  const spell='academy-'+(key?key+'-':'flame-')+'lance',prefix=key?key+'-':'';
  assert.equal(h.act('cultivate-arcane','asteria-arcane-circle-'+i).status,'rejected');
  step(prefix+'weave');while(m().spells[spell].practice<l.mastery)step(prefix+'practice');step(prefix+'prove');
  for(const family of ['channel','node','junction','affinity','formation'])step('open-'+family+'-'+i);
  step('circle-'+i);assert.equal(m().circle,i);
 }
 return h;
}
test('complete Arcane Circle V curriculum uses earned formula proof and higher local delivery',ctx=>{
 const h=earnArcaneV();
 while(h.state.actors.a.mana<90)h.step('rest','mana-rest-asteria-academy');
 h.step('move','road-asteria-academy-return');h.learn(h.state.targets['wild-asteria-strike-a'].context.requiresKnowledge.filter(k=>!h.state.actors.a.knowledge.includes(k)));h.step('move','road-wild-asteria');
 const options=view(h.state,'a','player').combatOptions,base=options.find(x=>x.targetId==='wild-asteria-native-flame'),high=options.find(x=>x.targetId==='wild-asteria-native-stable-lance');
 assert.ok(base.ready&&high.ready);assert.ok(high.delivery.amount>base.delivery.amount);assert.ok(high.expenditure.find(x=>x.resource==='mana').amount>base.expenditure.find(x=>x.resource==='mana').amount);
 assert.ok(h.step('attempt',high.targetId).combat.damage>0);
 ctx.diagnostic('Native comparison '+JSON.stringify([base,high].map(x=>({targetId:x.targetId,delivery:x.delivery,expenditure:x.expenditure,seconds:x.seconds,funding:x.funding}))));
});

function earnRunicV(){
 const s=fresh('runic');
 // Fixture endows only ordinary money for the multiple purchases; no native
 // rank, material, pattern, glyph or energy is pre-seeded.
 s.economy.balances.a=50;
 const h=harness(s),m=()=>h.state.runic.a,l=s.runicLaws['foundation-runic'];
 const rest=()=>{while(h.state.actors.a.mana<60)h.step('rest','mana-rest-asteria-capital');};
 const step=k=>{rest();return h.step('cultivate-runic','continental-runic-'+k);};
 const study=(key,glyph)=>{while((m().study[glyph]??0)<l.glyphs[glyph].study)step(key);};
 study('warm','thermal-warm');
 for(let i=1;i<=5;i++){
  if(i===2)study('precision','precision-1');if(i===3)study('light','light-illuminate');if(i===5)study('reinforcement','reinforcement-1');
  const pattern='continental-warm-pattern-'+i,site='continental-inscription-bench-'+i;
  assert.equal(h.act('cultivate-runic','continental-runic-order-'+i).status,'rejected');
  h.step('buy','buy-continental-plate');if(i>=4)h.step('buy','buy-continental-core');
  step('draft-'+i);while(m().patterns[pattern]<l.mastery)step('practice-'+i);
  step('inscribe-'+i);assert.equal(h.state.runicArtifacts[site].proven,false);
  if(i>=4){assert.equal(h.state.goods.stocks.a['continental-inscription-core'],undefined);assert.equal(h.act('attempt','continental-runic-prove-'+i).status,'rejected');step('charge-'+i);}
  rest();h.step('attempt','continental-runic-prove-'+i);step('order-'+i);assert.equal(m().order,i);
 }
 return h;
}
test('Runic Order V requires paid proof, actual purchased cores, and renewable rest before stronger field delivery',ctx=>{
 const h=earnRunicV(),m=()=>h.state.runic.a,l=h.state.runicLaws['foundation-runic'];
 // Field artifact is separate from the laboratory proofs; it must be built.
 for(let i=0;i<3;i++)h.step('buy','buy-continental-plate');h.step('buy','buy-continental-core');
 while(h.state.actors.a.mana<100)h.step('rest','mana-rest-asteria-capital');
 h.learn(h.state.targets['wild-asteria-strike-a'].context.requiresKnowledge.filter(k=>!h.state.actors.a.knowledge.includes(k)));
 h.step('move','road-wild-asteria');
 const prefix='wild-asteria-',action=k=>h.step('cultivate-runic',prefix+k),pattern='continental-field-core-ignition',site=prefix+'charged-emplacement';
 while((m().study['thermal-ignite']??0)<l.glyphs['thermal-ignite'].study)action('field-rune-study');
 action('field-core-draft');while(m().patterns[pattern]<l.mastery)action('field-core-practice');action('field-core-inscribe');
 action('field-core-charge');h.step('attempt',prefix+'field-core-prove');action('field-core-calibrate');action('field-core-charge');
 const opts=view(h.state,'a','player').combatOptions,base=opts.find(x=>x.targetId===prefix+'native-core-rune'),amp=opts.find(x=>x.targetId===prefix+'native-core-rune-amplified');
 assert.ok(base.ready&&amp.ready);assert.ok(amp.delivery.amount>base.delivery.amount);
 ctx.diagnostic('Native comparison '+JSON.stringify([base,amp].map(x=>({targetId:x.targetId,delivery:x.delivery,expenditure:x.expenditure,seconds:x.seconds,funding:x.funding}))));
 const charge=o=>o.expenditure.find(e=>e.resource==='runic-charge').amount;
 assert.equal(charge(amp),2*charge(base));assert.equal(amp.expenditure.find(e=>e.resource==='runic-integrity').amount,2*base.expenditure.find(e=>e.resource==='runic-integrity').amount);
 const old=h.state.runicArtifacts[site].charge,mana=h.state.actors.a.mana;const hit=h.step('attempt',amp.targetId);
 assert.ok(hit.combat.damage>0);assert.equal(h.state.runicArtifacts[site].charge,old-charge(amp));assert.equal(h.state.actors.a.mana,mana);
});

test('Soul apex world curriculum registers every conventional structure, distinct realm gates and paid apex trials without granting power',()=>{
 const h=harness(fresh('soul','elaris')),s=h.state,l=s.soulLaws['foundation-soul'];
 for(const [g,n] of Object.entries({facet:12,channel:36,node:72,anchor:144,veil:3}))for(let i=1;i<=n;i++){
  const t=s.targets['elaris-soul-'+g+'-'+i];assert.equal(t.soul.subject,g+'-'+i);assert.equal(t.soul.su,l.structureCost);
 }
 for(const [i,key] of ['true-soul','undying-soul','sovereign-soul','world-soul','astral-soul','primordial-soul'].entries()){
  const prefix=i<3?'elaris-soul':i===3?'silver-echo-soul':'star-veil-soul';
  assert.equal(s.targets[prefix+'-'+key].soul.su,l.stageCosts[i+12]);
 }
 assert.equal(s.world.entities['soul-silver-echo-realm'].kind,'realm');
 assert.equal(s.world.entities['soul-star-veil-realm'].kind,'realm');
 assert.equal(h.act('move','road-silver-echo').status,'rejected');
 assert.equal(h.act('attempt','soul-discover-silver-echo').status,'rejected');
 assert.equal(h.act('cultivate-soul','elaris-soul-true-soul').status,'rejected');
 assert.equal(s.targets['soul-trace-remote-echo'].soulAccess.form,'astral');
 assert.equal(s.targets['wild-elaris-native-soul-primordial'].soulAccess.minimum,18);
 assert.deepEqual(s.souls.a.proofs,[]);assert.equal(s.souls.a.apex,undefined);
});


// Extend the established world trajectory through actual Circle XV gates
// and the first realm-bound apex proof. No bestowed native rank or proof.
test('normal Arcane progression reaches Sovereign Magus through the actual academy and observatory',()=>{
 const h=earnArcaneV(),m=()=>h.state.arcane.a,l=h.state.arcaneLaws['foundation-arcane'];
 const step=(k)=>h.step('cultivate-arcane','asteria-arcane-'+k);
 const refill=()=>{while(view(h.state,'a','player').arcane.mana<view(h.state,'a','player').arcane.capacity)step('deep-circulate');};
 const principles=['align','light','persist','harmonize','converge','integrate','motion','unfold','confluence','dominion'];
 for(let i=6;i<=15;i++){
  refill();const subject=principles[i-6],spell='academy-circuit-'+i;
  while((m().study[subject]??0)<l.principles[subject].study)step('principle-'+subject);
  step('circuit-'+i+'-weave');while(m().spells[spell].practice<l.mastery)step('circuit-'+i+'-practice');step('circuit-'+i+'-prove');
  for(const family of ['channel','node','junction','affinity','formation'])step('open-'+family+'-'+i);
  if(i>=9)step('circuit-'+i+'-refine');
  if(i>=11)step('integrate-'+i);
  if(i===6||i===10||i===14)step('attune-field');
  if(i===8)step('sustain-8');
  if(i>=13)step('manifest-'+i);
  if([8,10,11,12,13,14,15].includes(i))h.step('attempt','asteria-arcane-application-'+i);
  step('circle-'+i);assert.equal(m().circle,i);
 }
 refill();if(!view(h.state,'a','player').arcane.advanced.domain.active)step('manifest-15');
 h.step('attempt','arcane-discover-prism');
 h.step('move','road-arcane-prism');
 const apex=k=>h.step('cultivate-arcane','arcane-apex-'+k);
 const spell='academy-circuit-16';
 while(h.state.actors.a.mana<500)apex('circulate');
 assert.equal(h.act('cultivate-arcane','arcane-apex-circle-16').status,'rejected');
 while((m().study.sovereignty??0)<l.principles.sovereignty.study)apex('study-16');
 apex('weave-16');while(m().spells[spell].practice<l.mastery)apex('practice-16');apex('prove-16');
 for(const family of ['channel','node','junction','affinity','formation'])apex(family+'-16');
 apex('refine-16');apex('integrate-16');apex('domain');apex('world');
 assert.ok(nativeProgressionOptions(h.state,'a','player').every(x=>x.targetId!=='arcane-apex-circle-16'));
 h.step('attempt','arcane-apex-world-proof');
 assert.ok(nativeProgressionOptions(h.state,'a','player').some(x=>x.targetId==='arcane-apex-circle-16'));
 apex('circle-16');assert.equal(m().circle,16);assert.equal(m().apex.world.location,'arcane-prism-realm');
});

test('high difficulty Arcane, Runic and Soul use distinct native thresholds and real paid preparation',()=>{
 const make=(discipline,region)=>createStartingWorld({campaignId:'high-'+discipline,playerName:'Mira',region,creation:{origin:'commoner',discipline},progressionDifficulty:'high'});
 const entrant=make('arcane','asteria');entrant.actors.a.career={scholarship:{cp:20,skills:['research'],qualifications:[],mastery:{research:45},reputation:0}};
 const arc=harness(entrant),al=arc.state.arcaneLaws['foundation-arcane'];
 assert.equal(al.principles.flame.study,720);assert.ok(al.principles.axiom.study>al.principles.flame.study*100);assert.equal(al.mastery,720);
 arc.step('move','road-asteria-academy');arc.step('join','join-asteria-academy');
 arc.step('cultivate-arcane','asteria-arcane-ignite');
 assert.equal(arc.act('cultivate-arcane','asteria-arcane-weave').status,'rejected');
 const before=arc.state.actors.a.mana;arc.step('cultivate-arcane','asteria-arcane-essence');
 assert.equal(before-arc.state.actors.a.mana,al.studyCost);
 const av=view(arc.state,'a','player').arcane;
 assert.ok(av.principles.flame>0&&av.principles.flame<al.principles.flame.study);assert.equal(av.principleRequirements.flame,al.principles.flame.study);
 assert.equal(arc.act('cultivate-arcane','asteria-arcane-weave').status,'rejected');
 const academyState=arc.state,request={requestId:'high-academy-sustained',campaignId:academyState.campaignId,expectedRevision:academyState.revision,rulesVersion:academyState.rulesVersion,actorId:'a',intent:'cultivate-arcane',targetId:'asteria-arcane-essence',inputs:{sustainedSessions:6}};
 const aggregate=resolveWithinTime(academyState,request,'player',academyState.time+1800,true);
 assert.equal(aggregate.result.status,'committed',JSON.stringify(aggregate.result));
 const sessions=aggregate.result.sustained.sessions;
 assert.ok(sessions>=1&&sessions<=6);
 assert.equal(aggregate.state.arcane.a.study.flame-av.principles.flame,Math.min(al.principles.flame.study-av.principles.flame,av.principles.flame*sessions));
 assert.equal(aggregate.result.elapsed,sessions*300);
 assert.equal(aggregate.result.manaDelta,-al.studyCost*sessions);
 const affiliation=academyState.targets[request.targetId].affiliation;
 assert.equal(aggregate.state.organisations[affiliation.id].members.a.standing,Math.min(100,academyState.organisations[affiliation.id].members.a.standing+sessions*affiliation.standing));
 validate(aggregate.state);
 // Ordinary GM-led academy study must reach the same native planner as a
 // direct transaction, with the actual paid sessions and scoped receipt.
 const scene=compactScene(academyState,'a',{scene:'training'});
 assert.ok(scene.options.some(x=>x.targetId===request.targetId&&x.intent===request.intent));
 const batch={campaignId:academyState.campaignId,actorId:'a',expectedRevision:academyState.revision,steps:[{principal:'player',action:request,options:{maxSeconds:1800,worldTurns:1}}]};
 const hosted=runGmBatch(academyState,batch);
 assert.equal(hosted.result.status,'committed',JSON.stringify(hosted.result));
 const paid=hosted.state.history[request.requestId].result;
 assert.deepEqual(paid.sustained,aggregate.result.sustained);
 assert.equal(paid.manaDelta,aggregate.result.manaDelta);
 assert.deepEqual(hosted.state.arcane.a,aggregate.state.arcane.a);
 assert.equal(hosted.state.organisations[affiliation.id].members.a.standing,aggregate.state.organisations[affiliation.id].members.a.standing);
 assert.equal(hosted.state.arcane.a.circle,academyState.arcane.a.circle);
 assert.deepEqual(reconcileGmBatch(hosted.state,batch,'gm').steps,hosted.result.steps);
 assert.equal(runGmBatch(hosted.state,batch).state,hosted.state);validate(hosted.state);
 const run=harness(make('runic','asteria')),rl=run.state.runicLaws['foundation-runic'];
 assert.equal(rl.glyphs['thermal-warm'].study,960);assert.ok(Math.max(...Object.values(rl.glyphs).map(g=>g.study))>960*100);assert.equal(rl.mastery,960);
 const rm=run.state.actors.a.mana;run.step('cultivate-runic','continental-runic-warm');
 const rv=view(run.state,'a','player').runic;
 assert.equal(rm-run.state.actors.a.mana,rl.studyCost);
 assert.ok(rv.study['thermal-warm']>0&&rv.study['thermal-warm']<rl.glyphs['thermal-warm'].study);
 assert.equal(rv.studyRequirements['thermal-warm'],rl.glyphs['thermal-warm'].study);
 assert.equal(run.act('cultivate-runic','continental-runic-draft-1').status,'rejected');
 const soul=harness(make('soul','elaris')),sl=soul.state.soulLaws['foundation-soul'];
 assert.deepEqual([sl.perception,sl.resonance,sl.refinement],[3600,14400,57600]);
 const step=k=>soul.step('cultivate-soul','elaris-soul-'+k);
 step('awaken');step('meditate');step('facet-1');step('facet-2');
 const su=soul.state.souls.a.su;step('study-perception');
 const sv=view(soul.state,'a','player').soul;
 assert.equal(su-soul.state.souls.a.su,1);
 assert.ok(sv.perception>0&&sv.perception<sl.perception);assert.equal(sv.studyRequirements.perception,sl.perception);
 assert.equal(soul.act('cultivate-soul','elaris-soul-perceive').status,'rejected');
});

test('sustained Runic pattern practice pays every session and never proves an inscription',()=>{
 const h=harness(fresh('runic')),l=h.state.runicLaws['foundation-runic'];
 while((h.state.runic.a.study['thermal-warm']??0)<l.glyphs['thermal-warm'].study)h.step('cultivate-runic','continental-runic-warm');
 h.step('cultivate-runic','continental-runic-draft-1');
 const s=h.state,p='continental-warm-pattern-1',q={requestId:'runic-sustained-pattern',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'cultivate-runic',targetId:'continental-runic-practice-1',inputs:{sustainedSessions:20}};
 const r=resolveWithinTime(s,q,'player',s.time+2400,true);
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.ok(r.result.sustained.sessions>=1);
 assert.ok(r.state.runic.a.patterns[p]>0&&r.state.runic.a.patterns[p]<=l.mastery);
 assert.equal(r.state.runic.a.order,0);assert.equal(r.state.runicArtifacts?.['continental-inscription-bench-1'],undefined);
 assert.equal(r.result.elapsed,120*r.result.sustained.sessions);
 assert.equal(r.result.manaDelta,-l.glyphs['thermal-warm'].mu*r.result.sustained.sessions);
 validate(r.state);
});
