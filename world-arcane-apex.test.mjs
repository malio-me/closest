import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view} from './engine.mjs';
import {executeGameplay,inspectGameplay} from './gameplay.mjs';
const fresh=(discipline,region='asteria')=>createStartingWorld({campaignId:'native-world-'+discipline,playerName:'Mira',region,creation:{origin:'commoner',discipline}});
function harness(s){s.actors.a.attribute=100;return {get state(){return s;},npc(actorId){const q={requestId:'native-npc-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId,intent:'npc-turn',targetId:actorId};const r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true,JSON.stringify(r.result));s=r.state;validate(s);return r.result;},learn(facts){const q={requestId:'native-learn-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts}};const r=resolve(s,q,'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;},act(intent,targetId){const q={requestId:'native-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId};const r=resolve(s,q,'player');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'player').result,r.result);}return r.result;},async hostStep(intent,targetId){let writes=0;const provider={read:async()=>({revision:String(writes),text:JSON.stringify(s)}),replace:async(rev,before,after)=>{assert.equal(rev,String(writes));assert.equal(before,JSON.stringify(s));s=JSON.parse(after);validate(s);writes++;}};const q={requestId:'native-host-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId};const out=await executeGameplay(provider,q,'player',{worldTurns:0});assert.equal(out.status,'committed',JSON.stringify(out));assert.equal(out.success,true,JSON.stringify(out));const saved=await provider.read();assert.deepEqual(await executeGameplay(provider,q,'player',{worldTurns:5}),out);assert.deepEqual(await provider.read(),saved);assert.equal(writes,1);return {receipt:s.history[q.requestId].result,out,record:inspectGameplay(saved,s.campaignId,'player','a',{records:['arcane']}).status.windows.find(x=>x.kind==='arcane')};},step(intent,targetId){const r=this.act(intent,targetId);assert.equal(r.status,'committed',JSON.stringify(r));assert.equal(r.success,true,JSON.stringify(r));return r;}};}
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
test('Arcane practitioner earns Circles VI–XX with local Domain, World, Astral and unified Personal Law proofs',async ctx=>{
 const h=earnArcaneV(),m=()=>h.state.arcane.a,l=h.state.arcaneLaws['foundation-arcane'],p='asteria-arcane-';
 const step=k=>h.step('cultivate-arcane',p+k),refill=n=>{for(let i=0;h.state.actors.a.mana<n&&i<60;i++)step('deep-circulate');assert.ok(h.state.actors.a.mana>=n,'native circulation funds the required proof');};
 const paid=k=>{refill(100);return step(k);};
 const cast=i=>h.step('attempt',p+'application-'+i);
 const subjects=['align','light','persist','harmonize','converge','integrate','motion','unfold','confluence','dominion'];
 for(let i=6;i<=15;i++){
  const subject=subjects[i-6],spell='academy-circuit-'+i;
  while((m().study[subject]??0)<l.principles[subject].study)paid('principle-'+subject);
  paid('circuit-'+i+'-weave');
  while(m().spells[spell].practice<l.mastery)paid('circuit-'+i+'-practice');
  paid('circuit-'+i+'-prove');
  for(const g of ['channel','node','junction','affinity','formation'])paid('open-'+g+'-'+i);
  if(i!==7&&i!==12)assert.equal(h.act('cultivate-arcane',p+'circle-'+i).status,'rejected','missing specific Circle proof '+i);
  if(i===6)paid('attune-field');
  if(i===7){refill(100);cast(i);}
  if(i===8){refill(180);step('sustain-8');cast(i);}
  if(i>=9&&i!==12)paid('circuit-'+i+'-refine');
  if(i===10){refill(150);step('attune-field');cast(i);}
  if(i>=11&&i!==12)paid('integrate-'+i);
  if(i===12){refill(150);cast(i);}
  if(i>=13){refill(200);if(i===14)step('attune-field');step('manifest-'+i);assert.equal(h.act('cultivate-arcane',p+'circle-'+i).status,'rejected');cast(i);}
  step('circle-'+i);assert.equal(m().circle,i);
 }
 assert.equal(m().open.length,76);
 assert.ok(m().middle.sustainProofs.includes('academy-circuit-8'));
 assert.ok(m().middle.fieldProofs.includes('academy-circuit-10'));
 assert.ok(m().advanced.convergenceProofs.includes('academy-circuit-14'));
 assert.ok(m().advanced.domainProofs.includes('academy-circuit-15'));
 refill(350);h.step('move','road-asteria-academy-return');
 h.learn(h.state.targets['wild-asteria-strike-a'].context.requiresKnowledge.filter(k=>!h.state.actors.a.knowledge.includes(k)));h.step('move','road-wild-asteria');
 const prefix='wild-asteria-',option=k=>view(h.state,'a','player').combatOptions.find(x=>x.targetId===prefix+k);
 assert.equal(option('native-arcane-circuit-15').ready,false);
 h.step('cultivate-arcane',prefix+'arcane-prepare-15');
 const normal=option('native-arcane-circuit-15-plain'),domain=option('native-arcane-circuit-15'),guard=option('native-arcane-circuit-15-counter');
 assert.ok(normal.ready&&domain.ready&&guard.ready);
 const before=h.state.actors.a.mana,r=h.step('attempt',domain.targetId),cost=domain.expenditure.find(x=>x.resource==='mana').amount;
 assert.equal(h.state.actors.a.mana,before-cost);assert.ok(r.combat.damage>0);
 ctx.diagnostic('Native Circle XV comparison '+JSON.stringify({options:[normal,domain,guard].map(x=>({targetId:x.targetId,delivery:x.delivery,expenditure:x.expenditure,seconds:x.seconds,funding:x.funding})),resolved:r.combat}));

 // Continue the same earned actor into the actual realm-bound apex.
 // No injected mana or rank: circulation, local prerequisites and a mapped
 // destination must all be resolved by the existing engine.
 h.step('move','road-wild-asteria-return');h.step('move','road-asteria-academy');
 refill(450);
 assert.equal(h.act('move','road-arcane-prism').status,'rejected');
 step('manifest-15');h.step('attempt','arcane-discover-prism');h.step('move','road-arcane-prism');
 const ap='arcane-apex-',doA=k=>h.step('cultivate-arcane',ap+k),apply=k=>h.step('attempt',ap+k);
 const home='arcane-prism-realm';
 const fill=n=>{for(let i=0;h.state.actors.a.mana<n&&i<60;i++)doA('circulate');assert.ok(h.state.actors.a.mana>=n,'native apex circulation');};
 const pay=k=>{fill(200);return doA(k);};
 const renew=()=>{fill(450);if((m().apex?.world.until??0)>h.state.time+25)return;
  if((m().advanced.domain?.until??0)<=h.state.time+10||m().advanced.domain?.location!==home)doA('domain');
  doA('world');
 };
 h.step('attempt','arcane-map-mirror');
 assert.equal(h.act('attempt',ap+'astral-proof').status,'rejected');
 for(let i=16;i<=20;i++){
  const subject=['sovereignty','astral','realm','axiom','unity'][i-16],spell='academy-circuit-'+i;
  while((m().study[subject]??0)<l.principles[subject].study)pay('study-'+i);
  pay('weave-'+i);while(m().spells[spell].practice<l.mastery)pay('practice-'+i);pay('prove-'+i);pay('refine-'+i);
  for(const family of ['channel','node','junction','affinity','formation'])pay(family+'-'+i);
  pay('integrate-'+i);assert.equal(h.act('cultivate-arcane',ap+'circle-'+i).status,'rejected');
  renew();
  if(i===16)apply('world-proof');
  if(i===17){doA('trace');assert.equal(h.act('cultivate-arcane',ap+'circle-17').status,'rejected');apply('astral-proof');assert.equal(h.state.actors.a.location,home);assert.ok(h.state.actors.a.knowledge.includes('fact-arcane-astral-observation'));}
  if(i===18)doA('bond');
  if(i===19){doA('personal');apply('personal-proof');}
  if(i===20)doA('unify');
  if(i===16){const host=await h.hostStep('cultivate-arcane',ap+'circle-'+i);assert.ok(host.out.action.windows.some(x=>x.kind==='arcaneCultivation'&&x.rows.some(y=>y.label==='Attained circle'&&y.value==='Sovereign Magus')));}else doA('circle-'+i);assert.equal(m().circle,i);
 }
 assert.equal(m().open.length,101);assert.equal(m().apex.unified,'academy-circuit-20');assert.equal(m().apex.personal.application,'heat');
 renew();const mana=h.state.actors.a.mana,host=await h.hostStep('attempt',ap+'unified-use'),used=host.receipt;
 assert.ok(host.out.action.windows.some(x=>x.kind==='spell-application'&&x.rows.some(y=>y.label==='Manifestation'&&y.value==='personal')));assert.ok(host.record.rows.some(x=>x.label==='Unified law'));
 assert.equal(used.spellUse.manifestation,'personal');assert.ok(h.state.actors.a.knowledge.includes('fact-arcane-law-demonstration'));assert.ok(h.state.actors.a.mana<mana);
 const guardOpt=view(h.state,'a','player').combatOptions.find(x=>x.targetId===ap+'personal-counter');
 assert.ok(guardOpt.ready);const defended=apply('personal-counter');assert.ok(defended.combat.counter.capacity>0);
 ctx.diagnostic('Native Circle XX comparison '+JSON.stringify({manaSpent:mana-h.state.actors.a.mana,unifiedUse:used.spellUse,counter:defended.combat,delivery:guardOpt.delivery,expenditure:guardOpt.expenditure}));
});
