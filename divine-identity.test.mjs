import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fixture,currentFixture,resolve,validate,view,worldView,nextNpcTurn,inspectDivineMethod,inspectDivineMethodApplication,inspectFormulaShare,inspectFormulaOffers} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {prepare,reconcile} from './bridge.mjs';
import {decode} from './cloud-adapter.mjs';
const proof={law:'guided-practice-v1',discipline:'soul',capability:'stability'};
const asc=(mortal='a',divineId='divine-a',mode='living')=>({location:'yard',progress:0,ascension:{mortal,divineId,mode,name:'Divine identity',realm:'firmament',maxHp:120,seconds:4,cost:mode==='living'?3:0,proof}});
const npc=()=>({controller:'world',location:'yard',mana:100,attribute:50,proficiency:2,knowledge:[],living:ordinaryHuman('NPC'),agency:{personality:{ambition:50,diligence:50,caution:20,compassion:50,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}}});
const gm=(s,inputs)=>resolve(s,{requestId:`gm-${s.revision}`,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs},'gm');
function setup(current=false){const s=current?currentFixture():fixture();s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Mortal');s.actors.a.attribute=50;s.actors.a.knowledge=['private-mortal'];const r=gm(s,{actors:{b:npc()},lifecycles:{a:{ageSeconds:100},b:{ageSeconds:200}},targets:{proof:{location:'yard',progress:0,nativeChallenge:{kind:'demonstrate',...proof,minimumCP:0,cost:1,seconds:2,dc:1}},living:asc(),dead:asc('a','divine-a','postmortem'),npcAsc:asc('b','divine-b','postmortem'),danger:{location:'yard',progress:0,physical:{onSuccess:{damage:100,fatal:true},onFailure:{damage:100,fatal:true}}},safe:{location:'yard',progress:0,physical:{onSuccess:{damage:100},onFailure:{damage:100}}}}});assert.equal(r.result.status,'committed',r.result.detail);return r.state;}
const q=(s,intent,targetId,actorId='a')=>({requestId:`${actorId}-${s.revision}-${intent}`,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent,targetId,actorId});
const act=(s,intent,targetId,actorId='a',principal='player')=>resolve(s,q(s,intent,targetId,actorId),principal);
const step=(s,intent,targetId)=>{const o=act(s,intent,targetId);assert.equal(o.result.status,'committed',JSON.stringify(o.result));return o.state;};
const proven=(current=false)=>step(setup(current),'demonstrate','proof');
function turn(s,intent,targetId){s.actors.b.agency.goals=[{id:'goal',intent,targetId,motive:'growth',priority:50,repeat:false,done:false}];s.actors.b.agency.routine.nextAt=s.time;return resolve(s,q(s,'npc-turn','b','b'),'world');}
test('living ascension requires demonstrated capability and does not reroll an established proof',()=>{const s=setup();assert.equal(act(s,'ascend','living').result.reason,'ascension-capability');assert.equal(act(s,'practice','living').result.reason,'unsupported');const p=proven(),r=act(p,'ascend','living');assert.deepEqual(r.result.divine,{divineId:'divine-a',origin:'living'});assert.equal(r.result.roll,null);assert.equal(r.state.rng,p.rng);assert.equal(r.state.time,p.time+4);assert.equal(r.state.actors.a.mana,p.actors.a.mana-3);assert.equal(r.state.actors.a.living.health.hp,100);assert.equal(r.state.actors['divine-a'].living.health.hp,120);validate(r.state);});
test('explicit actor selection preserves separate knowledge, health, resources and control',()=>{let s=step(proven(),'ascend','living');const d=view(s,'divine-a','player'),a=view(s,'a','player');assert.deepEqual(d.knowledge,[]);assert.equal(d.mana,0);assert.equal(d.divine.dp,0);assert.equal(a.knowledge.includes('private-mortal'),true);assert.equal(a.divineLink.actorId,'divine-a');assert.equal(d.divine.mortal,'a');assert.equal(d.living.evidence,undefined);assert.throws(()=>view(s,'divine-a','other'),/unauthorized/);assert.equal(act(s,'practice','stone','divine-a').result.reason,'access');assert.equal(act(s,'practice','stone').result.status,'committed');assert.equal(worldView(s,'player','a').divinities,undefined);});
test('death alone grants no divinity; postmortem transition requires prior proof and separate action',()=>{let s=step(setup(),'practice','danger');assert.equal(s.divinities,undefined);assert.equal(act(s,'ascend','dead').result.reason,'ascension-capability');s=step(proven(),'practice','danger');assert.equal(act(s,'practice','stone').result.reason,'deceased');assert.equal(act(s,'ascend','living').result.reason,'ascension-state');const r=act(s,'ascend','dead');assert.equal(r.result.divine.origin,'postmortem');assert.equal(r.state.actors.a.living.health.hp,0);assert.equal(r.state.lifecycles.a.death.time,s.time);assert.equal(r.state.actors.a.mana,s.actors.a.mana);assert.equal(view(r.state,'divine-a','player').divine.origin,'postmortem');validate(r.state);});
test('incapacitation does not qualify as postmortem existence',()=>{const s=step(proven(),'practice','safe');assert.equal(act(s,'ascend','dead').result.reason,'incapacitated');assert.equal(act(s,'ascend','living').result.reason,'incapacitated');assert.equal(s.divinities,undefined);});
test('one linked identity per mortal, with no repeat ascension or arbitrary actor authority',()=>{let s=step(proven(),'ascend','living');assert.equal(act(s,'ascend','living').result.reason,'already-ascended');assert.equal(act(s,'ascend','living','divine-a').result.reason,'access');s=step(s,'practice','danger');assert.equal(act(s,'ascend','dead').result.reason,'already-ascended');assert.equal(act(s,'ascend','dead','a','other').result.reason,'unauthorized');});
test('traditional divine actors have no fabricated mortal history and interact independently',()=>{const s=setup(),god=npc();god.location='yard';god.living.origin='divine';const r=gm(s,{actors:{god},divinities:{god:{origin:'traditional'}},targets:{greet:{location:'yard',progress:0,social:{npc:'god',kind:'greet',seconds:2}}}});assert.equal(r.result.status,'committed',r.result.detail);const d=view(r.state,'god','world').divine;assert.deepEqual(d,{origin:'traditional',dp:0});assert.equal(act(r.state,'interact','greet').result.social.npcId,'god');assert.equal(r.state.lifecycles.god,undefined);assert.equal(worldView(r.state,'gm').divinities.god.origin,'traditional');});
test('GM registration cannot fabricate an ascended identity or replace existing actors',()=>{const s=setup(),god=npc();god.living.origin='divine';for(const d of [{origin:'postmortem',mortal:'a'},{origin:'traditional',dp:100}])assert.equal(gm(s,{actors:{god},divinities:{god:d}}).result.reason,'world-definition');assert.equal(gm(s,{actors:{god}}).result.reason,'world-definition');assert.equal(gm(s,{divinities:{a:{origin:'traditional'}}}).result.reason,'world-definition');});
test('NPC postmortem transition uses its own goals, retains personality but not private memory',()=>{let s=turn(setup(),'demonstrate','proof').state;s=turn(s,'practice','danger').state;const r=turn(s,'ascend','npcAsc');assert.equal(r.result.npcAction.intent,'ascend');assert.equal(r.result.divine.divineId,'divine-b');const d=r.state.actors['divine-b'];assert.equal(d.controller,'world');assert.deepEqual(d.agency.personality,s.actors.b.agency.personality);assert.deepEqual(d.agency.memory,[]);assert.deepEqual(d.agency.goals,[]);assert.deepEqual(d.knowledge,[]);assert.equal(nextNpcTurn(r.state,'world'),null);validate(r.state);});
test('ascension persists and replays without duplicate identity or resource cost',()=>{const s=proven(true),request=q(s,'ascend','living'),p=prepare({revision:'one',text:JSON.stringify(s)},request,'player');assert.equal(p.kind,'write');const n=decode(p.after,'disposable');assert.deepEqual(reconcile({text:p.after},request,'player'),resolve(s,request,'player').result);assert.deepEqual(resolve(n,request,'player'),{state:n,result:resolve(s,request,'player').result});assert.equal(Object.keys(n.divinities).length,1);});
test('invalid transitions, mismatched controller and malformed link are rejected',()=>{const s=setup();s.targets.dead.ascension.cost=1;assert.throws(()=>validate(s),/ascension target/);s.targets.dead.ascension.cost=0;s.targets.dead.ascension.proof={};assert.throws(()=>validate(s),/ascension target/);const n=step(proven(),'ascend','living');n.actors['divine-a'].controller='other';assert.throws(()=>validate(n),/mortal link/);});

import {candidateGodhoodLaw,withGodhoodRefinement,withGodhoodIdentity,withMiddleGodhood,withAdvancedGodhood,withApexGodhood} from './godhood.mjs';
test('ascended identity independently cultivates native Firmament, resolves custodian NPC recognition and persists exact-once anchor',async()=>{
 const {prepareGameplay,executeGameplay,inspectPatronage,inspectGameplay,inspectScene,inspectProgression}=await import('./gameplay.mjs');
 let s=step(proven(true),'ascend','living');const a='divine-a',b='custodian',loc='firmament',law='firm';
 const t=(kind,extra={})=>({location:loc,progress:0,godhood:{law,kind,seconds:3,dc:1,...extra}});
 const ctx=mode=>({location:loc,progress:0,context:{actorId:a,description:'Demonstrate a registered hearth capability',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:['fact-hearth'],successFacts:[]},godhoodUse:{law,domain:'hearth',mode}});
 const one=['axis-identity','axis-essence','channel-1','channel-2','node-1','node-2','essence-1'],two=['axis-domain','facet-1','channel-3','node-3'],three=['axis-anchoring','channel-4','node-4','interface-1','anchor-1'];
 const custodian=npc();custodian.location=loc;custodian.knowledge=['fact-hearth'];custodian.agency.goals=[{id:'recognize',intent:'cultivate-godhood',targetId:'recognize',motive:'duty',priority:50,repeat:true,done:false}];
 const registered=gm(s,{actors:{custodian},entities:{spring:{kind:'site',name:'Essence Spring',summary:'Finite divine essence deposit',links:[]},hearth:{kind:'domain',name:'Hearth',summary:'Registered hearth jurisdiction',links:[{kind:'actor',id:b}]}},facts:{'fact-spring':{entityId:'spring',text:'An essence spring exists here.',kind:'fact',discovery:'narrative'},'fact-hearth':{entityId:'hearth',text:'The hearth jurisdiction is recognized here.',kind:'fact',discovery:'narrative'}},divineFirmamentLaws:{firm:withGodhoodRefinement(withGodhoodIdentity(withApexGodhood(withAdvancedGodhood(withMiddleGodhood(candidateGodhoodLaw())))))},divineFirmamentEnroll:{[a]:{law,talent:{group:'divine',disciplines:['godhood'],profile:'F'}}},divineEssenceSources:{spring:{law,location:loc,fact:'fact-spring',capacity:1000000000}},divineDomains:{hearth:{law,location:loc,fact:'fact-hearth',concept:'hearth',custodian:b}},targets:{draw:t('draw-essence',{subject:'spring',amount:100000}),spark:t('ignite-spark'),circulation:t('stabilize-circulation'),petition:t('petition-domain',{subject:'hearth'}),recognize:t('acknowledge-domain',{subject:'hearth',claimant:a}),domain:ctx('domain'),anchor:t('anchor-existence',{subject:'hearth'}),anchorUse:ctx('anchor'),secondAnchorUse:ctx('anchor'),thirdAnchorUse:ctx('anchor'),...Object.fromEntries([...one,...two,...three].map(k=>['open-'+k,t('open-position',{subject:k})]))}});
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;
 const revealed=resolve(s,{requestId:'reveal-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:a,facts:['fact-spring','fact-hearth']}},'gm');assert.equal(revealed.result.status,'committed');s=revealed.state;
 const run=(target,intent='cultivate-godhood')=>act(s,intent,target,a),take=(target,intent)=>{const result=run(target,intent);assert.equal(result.result.status,'committed',JSON.stringify(result.result));s=result.state;return result.result;};
 const fill=()=>{while(s.divineFirmaments[a].deu<view(s,a,'player').godhood.essence.capacity)take('draw');};
 assert.equal(run('spark').result.reason,'divine-essence');
 {
  const independent=structuredClone(s);
  for(const id of ['a',a]){independent.actors[id].controller='world';independent.actors[id].agency=structuredClone(npc().agency);independent.actors[id].agency.personality={ambition:90,diligence:90,caution:20,compassion:20,sociability:20};}
  delete independent.targets.spark;delete independent.targets.draw;validate(independent);
  const inactive=structuredClone(independent);inactive.actors[a].agency.personality={ambition:0,diligence:0,caution:20,compassion:20,sociability:20};
  const idle=resolve(inactive,q(inactive,'npc-turn',a,a),'world');assert.equal(idle.result.reason,'no-feasible-goal');assert.equal(idle.state,inactive);
  const request=q(independent,'npc-turn',a,a),drawn=resolve(independent,request,'world');assert.equal(drawn.result.status,'committed',JSON.stringify(drawn.result));assert.equal(drawn.result.godhood.kind,'draw-essence');assert.equal(drawn.result.success,true);assert.equal(drawn.state.divineFirmaments[a].proofs.length,0);
  const gain=drawn.state.divineFirmaments[a].deu;assert.ok(gain>0);assert.equal(independent.divineEssenceSources.spring.remaining-drawn.state.divineEssenceSources.spring.remaining,gain);assert.deepEqual(resolve(drawn.state,request,'world'),drawn);validate(drawn.state);
  const next=structuredClone(drawn.state);next.time=Math.max(next.time,next.actors[a].agency.routine.nextAt);
  const sparkReq=q(next,'npc-turn',a,a),spark=resolve(next,sparkReq,'world');assert.equal(spark.result.status,'committed',JSON.stringify(spark.result));assert.equal(spark.result.godhood.kind,'ignite-spark');assert.equal(spark.result.success,true);assert.equal(spark.state.divineFirmaments[a].proofs.length,1);assert.equal(spark.state.divineFirmaments[a].deu,gain-spark.result.godhood.deuSpent);assert.equal(spark.state.divinities[a].dp,0);assert.deepEqual(spark.state.actors[a].agency.goals,[]);assert.deepEqual(resolve(spark.state,sparkReq,'world'),spark);validate(spark.state);
 }
 fill();
 {
  const portable=structuredClone(s);delete portable.targets.spark;validate(portable);
  const before=JSON.stringify(portable),scene=inspectScene({text:before},portable.campaignId,'player',a,{scene:'divine'});
  const ignition=scene.options.find(x=>x.intent==='cultivate-godhood'&&x.kind==='ignite-spark');assert.ok(ignition);assert.equal(ignition.deuCost,100);assert.equal(portable.targets[ignition.targetId],undefined);assert.equal(JSON.stringify(portable),before);
  const request=q(portable,ignition.intent,ignition.targetId,a),result=resolve(portable,request,'player');assert.equal(result.result.status,'committed',JSON.stringify(result.result));assert.equal(result.result.success,true);assert.equal(view(result.state,a,'player').godhood.rank.number,1);assert.equal(result.state.divineFirmaments[a].deu,portable.divineFirmaments[a].deu-ignition.deuCost);assert.deepEqual(resolve(result.state,request,'player'),result);validate(result.state);
 }
 take('spark');fill();for(const k of one)take('open-'+k);take('circulation');fill();for(const k of two)take('open-'+k);take('petition');
 assert.equal(run('domain','attempt').result.reason,'divine-capability');assert.equal(view(s,b,'world').divineDomainPetitions[0].claimant,a);assert.equal(resolve(s,q(s,'npc-turn',b,b),'player').result.reason,'unauthorized');const recognized=resolve(s,q(s,'npc-turn',b,b),'world');assert.equal(recognized.result.status,'committed',JSON.stringify(recognized.result));s=recognized.state;
 take('domain','attempt');assert.equal(view(s,a,'player').godhood.rank.number,3);fill();for(const k of three)take('open-'+k);const request=q(s,'cultivate-godhood','anchor',a),r=resolve(s,request,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(view(r.state,a,'player').godhood.rank.number,4);assert.equal(r.state.divinities[a].dp,0);assert.equal(r.state.actors[a].mana,0);assert.deepEqual(resolve(r.state,request,'player'),r);assert.deepEqual(decode(JSON.stringify(r.state),s.campaignId),r.state);s=r.state;const design={name:'Hearth of Stillness',template:'anchorUse',shaping:2};assert.equal(inspectDivineMethod(s,a,'player',design).ready,false);take('anchorUse','attempt');assert.equal(worldView(s,'gm').divineFirmaments[a].domain,'hearth');assert.equal(worldView(s,'player',a).divineFirmaments,undefined);validate(s);
 // The same actually earned rank-four identity can become a patron via
 // independent institutional recognition. Test a separate disposable branch
 // so subsequent invention and combat tests retain their original context.
 {
  let ps=structuredClone(s),writes=0;
  const shrine='hearth-shrine',church='hearth-council',elder='hearth-elder',fact='fact-hearth-council',siteFact='fact-hearth-shrine';
  const pt=(kind,location,extra={},seconds=3)=>({location,progress:0,patronage:{patron:a,kind,seconds,...extra}});
  const register=inputs=>{const z=gm(ps,inputs);assert.equal(z.result.status,'committed',JSON.stringify(z.result));ps=z.state;};
  const reveal=(actorId,facts)=>{const z=resolve(ps,{requestId:'patron-reveal-'+ps.revision,campaignId:ps.campaignId,expectedRevision:ps.revision,rulesVersion:ps.rulesVersion,intent:'gm-reveal',inputs:{actorId,facts}},'gm');assert.equal(z.result.status,'committed',JSON.stringify(z.result));ps=z.state;};
  register({actors:{[elder]:npc()},entities:{[church]:{kind:'organisation',name:'Hearth Council',summary:'Independent local council.',links:[]},[shrine]:{kind:'site',name:'Hearth Shrine',summary:'A proposed sanctuary.',links:[]}},facts:{[fact]:{kind:'fact',entityId:church,text:'The council may independently recognise a patron.',discovery:'narrative'},[siteFact]:{kind:'fact',entityId:shrine,text:'A proposed shrine requiring actual materials and labour.',discovery:'narrative'}},accounts:[church],organisations:{[church]:{roles:{leader:{title:'Elder',rank:1,permissions:['appoint','treasury']},member:{title:'Member',rank:0,permissions:[]}},entryRole:'member',open:true,members:{[elder]:{role:'leader'}},objectives:{}}},items:{stone:{name:'Stone',kind:'material'}},stocks:{[church]:{stone:4}}});
  for(const who of [a,'a',elder])reveal(who,[fact,siteFact]);
  const {candidateMysticismLaw,withMysticismRefinement,withMysticismIdentity,withTranscendentMysticism,withApexMysticism,withAdvancedMysticism,withMiddleMysticism}=await import('./mysticism.mjs');
  register({mysticismLaws:{mystic:withMysticismRefinement(withMysticismIdentity(withTranscendentMysticism(withApexMysticism(withAdvancedMysticism(withMiddleMysticism(candidateMysticismLaw()))))))},mysticismSites:{[shrine]:{law:'mystic',patron:a,location:'yard',fact:siteFact}},patronages:{[a]:{organisation:church,location:'yard',fact,strategy:true}},patronageShrines:{[shrine]:{patron:a,materials:{stone:4},labour:60}},targets:{offerPatron:pt('offer-patronage',loc),recognisePatron:pt('recognise-patronage','yard'),faithPatron:pt('profess-faith','yard'),fundShrine:pt('fund-shrine',loc,{site:shrine}),buildShrine:pt('build-shrine','yard',{site:shrine},60),pilgrimage:{location:'yard',progress:0,context:{actorId:'a',description:'Complete a day of voluntary public service',dc:1,cost:0,seconds:86400,uses:1,requiresKnowledge:[fact],successFacts:[]}}},patronageAchievements:{pilgrimage:{actor:'a',shares:{[a]:500}}}});
  const provider={read:async()=>({revision:String(writes),text:JSON.stringify(ps)}),replace:async(rev,before,after)=>{assert.equal(rev,String(writes));assert.equal(before,JSON.stringify(ps));ps=decode(after,ps.campaignId);writes++;}};
  const available=async who=>inspectPatronage(await provider.read(),ps.campaignId,'player',who).options;
  const divineScene=async who=>inspectScene(await provider.read(),ps.campaignId,'player',who,{scene:'divine'});
  const player=async(who,intent,targetId)=>{const request=q(ps,intent,targetId,who),out=await executeGameplay(provider,request,'player',{worldTurns:0});assert.equal(out.status,'committed',JSON.stringify(out));assert.equal(out.success,true,JSON.stringify(out));return {request,out};};
  const npcStep=targetId=>{ps.actors[elder].agency.goals=[{id:'patron-duty',intent:'patronage',targetId,motive:'duty',priority:100,repeat:false,done:false}];ps.actors[elder].agency.routine.nextAt=ps.time;const z=resolve(ps,q(ps,'npc-turn',elder,elder),'world');assert.equal(z.result.status,'committed',JSON.stringify(z.result));assert.equal(z.result.npcAction.targetId,targetId);ps=z.state;};
  assert.ok((await available(a)).some(x=>x.targetId==='offerPatron'));assert.ok(!(await available(a)).some(x=>x.targetId==='fundShrine'));assert.ok(!(await available('a')).some(x=>x.targetId==='faithPatron'));
  const beforeScene=await provider.read(),local=await divineScene(a);assert.ok(local.options.some(x=>x.targetId==='offerPatron'&&x.intent==='patronage'));assert.ok(!local.options.some(x=>x.targetId==='fundShrine'));assert.deepEqual(local.continuity.links,[{actorId:'a',kind:'mortal'}]);assert.deepEqual(await provider.read(),beforeScene);
  await player(a,'patronage','offerPatron');assert.equal(ps.patronages[a].status,'offered');npcStep('recognisePatron');assert.equal(ps.patronages[a].status,'recognised');
  await player('a','patronage','faithPatron');assert.equal(ps.patronageFaith.a,a);
  await player('a','attempt','pilgrimage');assert.equal(ps.patronages[a].events,500);assert.ok(ps.divinities[a].dp>=500);
  assert.ok(!(await available(a)).some(x=>x.targetId==='buildShrine'));
  // Replenish through the already registered, finite essence source.
  if(ps.divineFirmaments[a].deu<1000)await player(a,'cultivate-godhood','draw');
  const funding=(await available(a)).find(x=>x.targetId==='fundShrine');assert.equal(funding.dpCost,500);assert.equal(funding.deuCost,1000);
  const localFunding=(await divineScene(a)).options.find(x=>x.targetId==='fundShrine');assert.equal(localFunding.dpCost,funding.dpCost);assert.equal(localFunding.deuCost,funding.deuCost);assert.equal(localFunding.name,'Fund shrine');
  const progression=inspectProgression(await provider.read(),ps.campaignId,'player',a).options;assert.ok(progression.some(x=>x.intent==='cultivate-godhood'&&x.kind==='draw-essence'&&x.deuGain>0));for(const x of progression.filter(x=>x.intent==='cultivate-godhood'))assert.ok(Number.isSafeInteger(x.deuCost)&&x.deuCost>=0);
  const divineOptions=(await divineScene(a)).options;
  for(const expected of progression.filter(x=>x.intent==='cultivate-godhood')){
   const option=divineOptions.find(x=>x.targetId===expected.targetId&&x.intent===expected.intent);assert.ok(option);
   assert.equal(option.deuCost,expected.deuCost);assert.equal(option.deuGain,expected.deuGain);assert.equal(option.seconds,expected.seconds);assert.deepEqual(option.expenditure,expected.expenditure);
  }

  const dp=ps.divinities[a].dp,deu=ps.divineFirmaments[a].deu,paid=await player(a,'patronage','fundShrine');
  assert.equal(ps.divinities[a].dp,dp-500);assert.equal(ps.divineFirmaments[a].deu,deu-1000);assert.equal(ps.patronageShrines[shrine].status,'funded');assert.equal(ps.goods.stocks[church].stone,4);
  const panel=paid.out.action.windows.find(x=>x.kind==='patronage');assert.ok(panel.rows.some(x=>x.label==='Divinity points spent'&&x.value===500));assert.ok(panel.rows.some(x=>x.label==='Divine essence spent'&&x.value===1000));
  const beforeReplay=await provider.read();assert.deepEqual(await executeGameplay(provider,paid.request,'player',{worldTurns:5}),paid.out);assert.deepEqual(await provider.read(),beforeReplay);
  npcStep('buildShrine');assert.equal(ps.patronageShrines[shrine].status,'built');assert.equal(ps.goods.stocks[church].stone,undefined);assert.ok(!(await available(a)).some(x=>x.targetId==='fundShrine'));assert.ok(!(await divineScene(a)).options.some(x=>x.targetId==='fundShrine'));
  const projection=inspectGameplay(await provider.read(),ps.campaignId,'player',a,{scene:'divine'});assert.ok(projection.status.windows.some(x=>x.kind==='divinity'&&x.rows.some(y=>y.label==='Lifetime expenditure'&&y.value===500)));validate(ps);
 }
 // An independently acting version of this earned identity can choose
 // invention without an authored goal or new power. The linked mortal and
 // god remain same-controller in this disposable test state.
 let independent=structuredClone(s);
 for(const id of ['a',a]){independent.actors[id].controller='world';independent.actors[id].agency=structuredClone(npc().agency);independent.actors[id].agency.personality={ambition:90,diligence:80,caution:20,compassion:20,sociability:20};}
 const invReq=q(independent,'npc-turn',a,a),invented=resolve(independent,invReq,'world');
 assert.equal(invented.result.status,'committed',JSON.stringify(invented.result));assert.equal(invented.result.success,true,JSON.stringify(invented.result));
 assert.ok(invented.result.npcAction.targetId.startsWith('original-divine-'));assert.equal(invented.result.godhood.deuSpent,3000);
 const created=invented.result.npcAction.targetId.slice(0,-6);
 assert.ok(invented.state.actors[a].knowledge.includes('fact-'+created+'-proven'));assert.equal(invented.state.divinities[a].dp,0);
 assert.deepEqual(resolve(invented.state,invReq,'world'),invented);validate(invented.state);
 // Actual original method and practical reuse, without a new domain or DP.
 const preview=inspectDivineMethod(s,a,'player',design);assert.equal(preview.ready,true,JSON.stringify(preview));assert.equal(preview.deuCost,4000);
 assert.equal(inspectDivineMethod(s,a,'player',{...design,shaping:4}).ready,false);
 assert.equal(inspectDivineMethodApplication(s,a,'player','secondAnchorUse',preview.methodId).ready,false);
 const proofReq={...q(s,'attempt',preview.targetId,a),inputs:preview.inputs},reserve=s.divineFirmaments[a].deu;
 const proofResult=resolve(s,proofReq,'player');assert.equal(proofResult.result.status,'committed',JSON.stringify(proofResult.result));assert.equal(proofResult.result.success,true);assert.equal(proofResult.result.godhood.deuSpent,4000);assert.equal(proofResult.result.godhood.modifier,10);assert.equal(proofResult.state.divineFirmaments[a].deu,reserve-4000);assert.ok(proofResult.state.actors[a].knowledge.includes('fact-'+preview.methodId+'-proven'));assert.deepEqual(resolve(proofResult.state,proofReq,'player'),proofResult);s=proofResult.state;
 assert.equal(inspectDivineMethod(s,a,'player',{...design,name:'Duplicate'}).ready,false);
 // A local known custodian may read the manuscript, but cannot gain
 // the author's demonstrated power, anchor or divine identity.
 let manuscript=structuredClone(s);
 manuscript.actors[b].controller='reader';delete manuscript.actors[b].agency;
 const offer=inspectFormulaShare(manuscript,a,'player',{method:preview.methodId,recipient:b});
 assert.ok(offer.ready,JSON.stringify(offer));const offerReq={...q(manuscript,offer.intent,offer.targetId,a),inputs:offer.inputs},offered=resolve(manuscript,offerReq,'player');
 assert.equal(offered.result.status,'committed',JSON.stringify(offered.result));assert.equal(offered.result.success,true);manuscript=offered.state;
 const manual='fact-'+preview.methodId;
 assert.ok(!manuscript.actors[b].knowledge.includes(manual));const options=inspectFormulaOffers(manuscript,b,'reader');assert.equal(options.length,1);
 const read=resolve(manuscript,q(manuscript,options[0].intent,options[0].targetId,b),'reader');assert.equal(read.result.status,'committed',JSON.stringify(read.result));assert.equal(read.result.success,true);
 assert.ok(read.state.actors[b].knowledge.includes(manual));assert.ok(!read.state.actors[b].knowledge.includes(manual+'-proven'));assert.equal(read.state.divineFirmaments[b],undefined);
 assert.equal(inspectDivineMethod(read.state,b,'reader',{name:'Borrowed hearth',template:'anchorUse',shaping:2,source:preview.methodId}).ready,false);
 assert.deepEqual(read.state.divineFirmaments[a],s.divineFirmaments[a]);validate(read.state);
 const app=inspectDivineMethodApplication(s,a,'player','secondAnchorUse',preview.methodId);assert.equal(app.ready,true,JSON.stringify(app));
 const dry=structuredClone(s);dry.divineFirmaments[a].deu=3999;assert.equal(inspectDivineMethodApplication(dry,a,'player','secondAnchorUse',preview.methodId).ready,false);
 const useReq={...q(s,'attempt',app.targetId,a),inputs:app.inputs},used=resolve(s,useReq,'player');assert.equal(used.result.status,'committed',JSON.stringify(used.result));assert.equal(used.result.godhood.deuSpent,4000);assert.equal(used.state.targets.secondAnchorUse.context.uses,0);assert.equal(used.state.targets.secondAnchorUse.godhoodUse.shaping,undefined);assert.equal(used.state.divineFirmaments[a].proofs.length,4);assert.equal(used.state.divinities[a].dp,0);assert.deepEqual(resolve(used.state,useReq,'player'),used);s=used.state;
 assert.equal(inspectDivineMethodApplication(s,a,'player','secondAnchorUse',preview.methodId).ready,false);assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);validate(s);
 // Disposable local encounter after the actual earned anchor. A separate
 // ordinary opponent retreats before the committed divine application.
 const foe=npc();foe.location=loc;foe.attribute=10;foe.agency.combatTactics=true;foe.agency.personality.caution=90;foe.agency.personality.ambition=10;foe.combatCoordinates={location:loc,x:2,y:0};
 s.actors.rival=foe;s.actors[a].combatCoordinates={location:loc,x:0,y:0};s.actors[a].attribute=80;
 const local=(actorId,combat,seconds)=>({location:loc,progress:0,context:{actorId,description:'Local divine exchange',dc:1,cost:0,seconds,uses:1,requiresKnowledge:[],successFacts:[]},combat:{...combat,repeatable:true}});
 s.targets.withdraw=local('rival',{kind:'reposition',from:{x:2,y:0},to:{x:4,y:0}},1);s.targets.withdraw.context.cost=1;
 s.targets.divineStrike={...ctx('anchor'),combat:{kind:'strike',opponent:'rival',damage:10,damageKind:'magical',scaling:'native',repeatable:true,reach:2}};
 s.targets.probe=local(a,{kind:'strike',opponent:'rival',damage:1,damageKind:'kinetic',forceCap:1,reach:2},1);
 // An ordinary controlled contact establishes awareness without delivering
 // the rank-four divine output to an ordinary mortal.
 take('draw');
 take('probe','attempt');assert.ok(s.actors.rival.living.health.hp>0);const request2=q(s,'attempt','divineStrike',a),deu=s.divineFirmaments[a].deu;
 const before=s.time,write=prepareGameplay({revision:'one',text:JSON.stringify(s)},request2,'player',{worldTurns:1});assert.equal(write.kind,'write',JSON.stringify(write));
 const state=decode(write.after,s.campaignId),out={state,result:state.history[request2.requestId].result};
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.combat.interrupted,'combat-out-of-reach');assert.equal(out.result.roll,null);
 assert.equal(out.result.godhood.deuSpent,2000);assert.equal(out.state.divineFirmaments[a].deu,deu-2000);assert.equal(out.state.actors.rival.living.health.hp,s.actors.rival.living.health.hp);
 assert.equal(out.state.time,before+2);assert.deepEqual(resolve(out.state,request2,'player'),out);validate(out.state);
});


test('playable postmortem perspective is explicitly selected after an earned transition while the original estate persists',async()=>{
 const {inspectContinuity,selectContinuityPerspective,executeGameplay}=await import('./gameplay.mjs');
 let s=proven(true);const r=gm(s,{accounts:['a','b'],items:{journal:{name:'Personal journal',kind:'book'}},stocks:{a:{},b:{}},targets:{testament:{location:'yard',progress:0,estate:{kind:'bequeath',owner:'a',beneficiary:'b',seconds:3,cost:0,uses:1}},claim:{location:'yard',progress:0,estate:{kind:'inherit',owner:'a',beneficiary:'b',seconds:3,cost:0,uses:1}}}});
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;s.economy.balances.a=17;s.goods.stocks.a.journal=1;
 s=step(s,'bequeath','testament');s=step(s,'practice','danger');
 const snapshot=n=>({text:JSON.stringify(n)}),before=inspectContinuity(snapshot(s),s.campaignId,'player','a');
 assert.deepEqual(before.options.map(x=>x.targetId),['dead']);assert.deepEqual(before.links,[]);
 assert.throws(()=>selectContinuityPerspective(snapshot(s),s.campaignId,'player','a','b'),/continuity-perspective/);
 let state=s,writes=0;const provider={read:async()=>({revision:String(writes),text:JSON.stringify(state)}),replace:async(rev,b,a)=>{assert.equal(rev,String(writes));assert.equal(b,JSON.stringify(state));state=decode(a,state.campaignId);writes++;}};
 const request=q(s,'ascend','dead'),out=await executeGameplay(provider,request,'player',{worldTurns:0});
 assert.equal(out.status,'committed');assert.deepEqual(out.continuation,{actorId:'divine-a',kind:'divine'});assert.equal(state.actors.a.living.health.hp,0);assert.equal(state.economy.balances.a,17);assert.equal(state.goods.stocks.a.journal,1);
 const snap=await provider.read(),d=selectContinuityPerspective(snap,s.campaignId,'player','a','divine-a');
 assert.equal(d.actorId,'divine-a');assert.equal(d.revision,state.revision);assert.deepEqual(state.actors['divine-a'].knowledge,[]);assert.equal(state.economy.balances['divine-a'],undefined);
 assert.equal(selectContinuityPerspective(snap,s.campaignId,'player','divine-a','a').actorId,'a');assert.throws(()=>inspectContinuity(snap,s.campaignId,'world','a'),/unauthorized/);
 assert.deepEqual(await executeGameplay(provider,request,'player',{worldTurns:0}),out);assert.equal(writes,1);
 const heir=turn(state,'inherit','claim');assert.equal(heir.result.legacy.coins,17);assert.equal(heir.state.goods.stocks.b.journal,1);assert.equal(heir.state.goods.stocks.a.journal,undefined);assert.equal(heir.state.divinities['divine-a'].mortal,'a');validate(heir.state);
});
