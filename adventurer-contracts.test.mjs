import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view} from './engine.mjs';
const start=()=>createStartingWorld({campaignId:'hunter-test',playerName:'Mira',region:'dravaryn'});
function harness(s){return {get state(){return s;},act(intent,targetId){const q={requestId:'hunter-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId};const r=resolve(s,q,'player');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'player').result,r.result);}return r.result;}};}
function qualify(h){h.state.actors.a.attribute=100;assert.equal(h.act('join','join-guild-adventurers').status,'committed');assert.equal(h.act('apprentice','adventurer-fieldcraft').success,true);assert.equal(h.act('apprentice','adventurer-monster-lore').success,true);assert.equal(h.act('qualify','adventurer-field-license').occupation.qualification,'field-license');}
test('adventurer career is earned through existing apprenticeship and qualification',()=>{const h=harness(start());assert.equal(h.act('qualify','adventurer-field-license').reason,'professional-capability');qualify(h);assert.equal(h.act('qualify','adventurer-hazard-license').reason,'professional-capability');assert.equal(h.act('work','adventurer-survey-duty').occupation.coinDelta,2);assert.equal(h.state.actors.a.career.adventuring.cp,3);});
test('a licensed hunter purchases and spends a real counter kit, and completes a verified bounty and report once',()=>{const h=harness(start());qualify(h);assert.equal(h.act('sell','ashglass-contract').reason,'goods-knowledge');assert.equal(h.act('attempt','notice-ashglass').success,true);assert.equal(h.act('sell','ashglass-contract').reason,'hunt-evidence');assert.equal(h.act('work','ashglass-report').reason,'hunt-report-evidence');assert.equal(h.act('buy','buy-hardened-bolt').inventory.coinDelta,-3);assert.equal(h.act('move','road-ashglass').status,'committed');const hit=h.act('attempt','ashglass-counter-hardened-bolt');assert.equal(hit.combat.hunterKit.consumed,1);assert.equal(h.state.goods.stocks.a['hardened-bolt'],undefined);assert.equal(h.act('attempt','ashglass-counter-hardened-bolt').reason,'hunter-kit-unavailable');for(let i=0;i<8&&!h.state.lifecycles['wildlife-ashglass'].death;i++)assert.equal(h.act('attempt','ashglass-strike').success,true);assert.ok(h.state.lifecycles['wildlife-ashglass'].death);assert.equal(h.act('gather','ashglass-trophy').inventory.carcass,'wildlife-ashglass');assert.equal(h.act('move','road-ashglass-return').status,'committed');const before=h.state.economy.balances.a,coins=h.state.economy.balances['guild-adventurers'];const r=h.act('sell','ashglass-contract');assert.equal(r.inventory.huntContract.creature,'wildlife-ashglass');assert.equal(h.state.economy.balances.a,before+25);assert.equal(h.state.economy.balances['guild-adventurers'],coins-25);assert.equal(h.act('sell','ashglass-contract').reason,'goods-unavailable');assert.equal(h.act('work','ashglass-report').occupation.cpDelta,4);assert.equal(h.act('work','ashglass-report').reason,'job-unavailable');});
test('supernatural counter kits need an earned hazard license and cannot be used against an unrelated species',()=>{const h=harness(start());qualify(h);assert.equal(h.act('buy','buy-resonance-flare').status,'committed');assert.equal(h.act('attempt','notice-cinderwake').success,true);assert.equal(h.act('move','road-cinderwake').status,'committed');assert.equal(h.act('attempt','cinderwake-counter-resonance-flare').reason,'hunt-license');const bad=structuredClone(h.state);bad.targets['cinderwake-counter-resonance-flare'].combat.damageKind='spiritual';assert.throws(()=>validate(bad),/hunter counter/);});

test('licensed adventurer earns a finite nonlethal botanical survey wage using the actual trail and existing forage source',()=>{
 const h=harness(start()),scope='wild-dravaryn',survey=scope+'-botanical-survey',report=scope+'-botanical-report',sample='winter-moss',guild='guild-adventurers',creature='wildlife-dravaryn';
 assert.equal(h.act('work',report).status,'rejected');qualify(h);
 assert.equal(h.act('work',report).reason,'survey-report-evidence');
 const hp=h.state.actors[creature].living.health.hp,personalHP=h.state.actors.a.living.health.hp;
 assert.equal(h.act('move','road-'+scope).status,'committed');
 assert.ok(view(h.state,'a','player').localSurveys.some(x=>x.targetId===survey));
 assert.equal(h.act('attempt',survey).success,true);
 assert.ok(h.state.actors.a.knowledge.includes('fact-'+survey));
 assert.equal(h.act('attempt',survey).reason,'already-surveyed');
 const recorded=structuredClone(h.state);const q={requestId:'return-no-sample',campaignId:recorded.campaignId,expectedRevision:recorded.revision,rulesVersion:recorded.rulesVersion,actorId:'a',intent:'move',targetId:'road-'+scope+'-return'};
 const noSample=resolve(recorded,q,'player');assert.equal(noSample.result.status,'committed');assert.equal(harness(noSample.state).act('work',report).reason,'survey-report-evidence');
 assert.equal(h.act('gather',scope+'-forage').success,true);assert.equal(h.state.goods.stocks.a[sample],1);
 assert.equal(h.act('move','road-'+scope+'-return').status,'committed');
 const money=h.state.economy.balances.a,treasury=h.state.economy.balances[guild],cp=h.state.actors.a.career.adventuring.cp;
 const done=h.act('work',report);assert.equal(done.success,true,JSON.stringify(done));assert.equal(done.occupation.surveyReport.collection,scope+'-forage');
 assert.equal(h.state.economy.balances.a,money+6);assert.equal(h.state.economy.balances[guild],treasury-6);assert.equal(h.state.actors.a.career.adventuring.cp,cp+2);
 assert.equal(h.state.goods.stocks.a[sample],1);assert.equal(h.state.actors[creature].living.health.hp,hp);assert.equal(h.state.actors.a.living.health.hp,personalHP);
 assert.equal(h.act('work',report).reason,'job-unavailable');
 const bad=structuredClone(h.state);bad.targets[report].profession.surveyReport.collection=scope+'-hunt';assert.throws(()=>validate(bad),/invalid survey collection/);
});


import {expeditionDecision,expeditionGoals,localExpeditionOptions,prepareSurveyReport} from './adventurer-contracts.mjs';
import {applyContext} from './world-registry.mjs';
test('accepted expedition creates independent fieldwork candidate and persistent contribution and settlement receipts',()=>{
 const s={time:10,revision:1,history:{},world:{gm:'gm',entities:{ruin:{kind:'site',name:'Survey ruin',summary:'A field survey site.',links:[],revision:1}},facts:{'fact-site':{entityId:'ruin',kind:'fact',discovery:'resolved',text:'Surveyed site.',revision:1},'fact-map':{entityId:'ruin',kind:'fact',discovery:'narrative',text:'Known survey map.',revision:1}}},actors:{a:{location:'port',knowledge:['fact-site'],living:{name:'Leader',health:{hp:100,maxHp:100}}},b:{location:'port',knowledge:['fact-map'],living:{name:'Companion',health:{hp:100,maxHp:100}},career:{adventuring:{skills:['fieldcraft']}},agency:{personality:{ambition:70,diligence:80},relationships:{a:{trust:40,resentment:0}},memory:[]}}},economy:{balances:{a:10,b:5}},goods:{stocks:{a:{sample:1}}},targets:{agreement:{location:'port',social:{kind:'expedition-agreement',leader:'a',npc:'b',report:'report'}},survey:{location:'ruin',context:{sharedSurvey:true,uses:1,requiresKnowledge:['fact-map'],successFacts:['fact-site']}},report:{location:'port',profession:{uses:1,surveyReport:{survey:'survey',sample:'sample',companion:'b',agreement:'agreement',wageShare:4,feeShare:1}}}}};
 assert.deepEqual(expeditionGoals(s,'b'),[]);assert.equal(localExpeditionOptions(s,'b').length,0);
 s.revision++;s.history.accept={result:{success:true,revision:s.revision,social:{npcId:'b',outcome:'accepted',expedition:true,expeditionRecord:{agreement:'agreement',leader:'a',companion:'b',time:s.time}}}};
 assert.equal(expeditionDecision(s,'agreement').outcome,'accepted');assert.equal(expeditionGoals(s,'b')[0].targetId,'survey');assert.deepEqual(expeditionGoals(s,'b',false),[]);
 assert.equal(localExpeditionOptions(s,'b')[0].role,'companion');assert.equal(localExpeditionOptions(s,'b')[0].intent,undefined);
 s.actors.b.living.health.hp=40;assert.equal(expeditionGoals(s,'b')[0].targetId,'agreement');s.actors.b.living.health.hp=100;
 s.actors.b.location='ruin';s.revision++;const discovery=applyContext(s,{actorId:'b',targetId:'survey'},{successFacts:['fact-site']},true);s.history.survey={result:{success:true,revision:s.revision,discovery}};
 assert.deepEqual(discovery.survey,{actor:'b',target:'survey'});assert.deepEqual(expeditionGoals(s,'b'),[]);
 s.actors.b.location='port';const q={actorId:'a',targetId:'report'};const prepared=prepareSurveyReport(s,q,s.targets.report);assert.equal(prepared.agreement,'agreement');assert.equal(prepared.leader,'a');
 const bad=structuredClone(s);bad.history.survey.result.discovery.survey.actor='a';assert.equal(prepareSurveyReport(bad,q,bad.targets.report).reason,'expedition-agreement');
 s.revision++;s.history.finished={result:{success:true,revision:s.revision,occupation:{surveyReport:prepared,coinDelta:5,companionCoinDelta:3}}};s.targets.report.profession.uses=0;
 assert.equal(localExpeditionOptions(s,'a')[0].personalCoinDelta,5);assert.equal(localExpeditionOptions(s,'b')[0].personalCoinDelta,3);assert.equal(localExpeditionOptions(s,'b')[0].status,'completed');assert.equal(localExpeditionOptions(s,'a')[0].intent,undefined);
 assert.deepEqual(localExpeditionOptions(JSON.parse(JSON.stringify(s)),'b'),localExpeditionOptions(s,'b'));
});

test('general party terms split real guild proceeds and settle a real shared hunter-kit expense only once',()=>{
 const h=harness(start());qualify(h);let s=h.state;
 const companion=Object.keys(s.actors).find(a=>a!=='a'&&s.actors[a].location===s.actors.a.location&&s.actors[a].agency&&s.actors[a].living.origin==='mortal'&&Number.isSafeInteger(s.economy.balances[a])&&Object.values(s.targets).some(t=>t.social?.npc===a&&t.social.kind==='greet'));
 assert.ok(companion);const b=s.actors[companion];b.agency.personality.ambition=80;b.agency.personality.diligence=80;b.agency.personality.compassion=80;b.agency.relationships.a={trust:90,respect:0,affection:0,fear:0,resentment:0,loyalty:0,dependence:0,compatibility:0};s.economy.balances[companion]=100;
 const targetId=Object.keys(s.targets).find(k=>s.targets[k].social?.kind==='greet'&&s.targets[k].social.npc===companion);
 const request=(state,intent,targetId,inputs)=>({requestId:'party-pay-'+state.revision,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:'a',intent,targetId,...(inputs?{inputs}:{})});
 const run=(state,intent,targetId,inputs)=>resolve(state,request(state,intent,targetId,inputs),'player');
 const reluctant=structuredClone(s);reluctant.actors[companion].agency.relationships.a.trust=-90;
 const contextual=request(reluctant,'interact',targetId,{purpose:'invite-party',rewardShare:50,expenseShare:50,utterance:'Shall we travel together?',npcDecision:true});
 assert.equal(resolve(reluctant,contextual,'player').result.reason,'unauthorized');const willing=resolve(reluctant,contextual,'gm');assert.equal(willing.result.social.party.kind,'accepted');validate(willing.state);assert.deepEqual(resolve(willing.state,contextual,'gm'),willing);
 assert.equal(resolve(s,{...contextual,inputs:{...contextual.inputs,npcDecision:false}},'gm').result.social.outcome,'declined');
 const accepted=run(s,'interact',targetId,{purpose:'invite-party',rewardShare:50,expenseShare:50,utterance:'We will divide guild rewards and field expenses equally.'});
 assert.equal(accepted.result.social?.party?.kind,'accepted',JSON.stringify(accepted.result));const agreement=accepted.result.social.party.id;s=accepted.state;
 const coins=s.economy.balances.a,other=s.economy.balances[companion],guild=s.economy.balances['guild-adventurers'];
 const reward=run(s,'work','adventurer-survey-duty');assert.equal(reward.result.status,'committed',JSON.stringify(reward.result));assert.equal(reward.result.partyReward.gross,2);assert.equal(reward.result.occupation.coinDelta,1);assert.equal(reward.state.economy.balances.a,coins+1);assert.equal(reward.state.economy.balances[companion],other+1);assert.equal(reward.state.economy.balances['guild-adventurers'],guild-2);s=reward.state;
 const purchase=run(s,'buy','buy-hardened-bolt');assert.equal(purchase.result.partyExpense.amount,3);const receipt=request(s,'buy','buy-hardened-bolt').requestId;s=purchase.state;
 const claim=view(s,'a','player').partyExpenses.find(x=>x.receipt===receipt);assert.equal(claim.amount,1);
 const poor=structuredClone(s);poor.economy.balances[companion]=0;assert.equal(run(poor,'interact',targetId,claim.inputs).result.social.outcome,'declined');
 const contextualExpense=request(s,'interact',targetId,{...claim.inputs,npcDecision:true});
 assert.equal(resolve(s,contextualExpense,'player').result.reason,'unauthorized');assert.equal(resolve(poor,contextualExpense,'gm').result.social.outcome,'declined');
 const lowTrust=structuredClone(s);lowTrust.actors[companion].agency.relationships.a.trust=-90;const contextualPayment=resolve(lowTrust,contextualExpense,'gm');assert.equal(contextualPayment.result.social.support.partyExpense.agreement,agreement);validate(contextualPayment.state);assert.deepEqual(resolve(contextualPayment.state,contextualExpense,'gm'),contextualPayment);
 assert.equal(resolve(s,{...contextualExpense,inputs:{...contextualExpense.inputs,npcDecision:false}},'gm').result.social.outcome,'declined');
 // Independent settlement is a normal NPC action, not an extra player
 // action or a fabricated payment. Suppress unrelated authored goals only
 // in this disposable comparison; the existing scheduler still chooses.
 const independent=structuredClone(s),npc=independent.actors[companion];
 npc.agency.goals=[];npc.agency.routine.nextAt=independent.time;
 const ownRequest={...request(independent,'npc-turn',companion),actorId:companion};
 const voluntary=resolve(independent,ownRequest,'world');
 assert.equal(voluntary.result.status,'committed',JSON.stringify(voluntary.result));
 assert.equal(voluntary.result.social?.support?.partyExpense?.agreement,agreement);
 assert.equal(voluntary.state.economy.balances.a,s.economy.balances.a+1);
 assert.equal(voluntary.state.economy.balances[companion],s.economy.balances[companion]-1);
 assert.equal(view(voluntary.state,'a','player').partyExpenses,undefined);
 const observed=view(voluntary.state,'a','player').recentDialogue.find(x=>x.revision===voluntary.result.revision);assert.deepEqual(observed.partyExpense,{amount:1,from:companion,to:'a'});
 const protectedFunds=structuredClone(independent);protectedFunds.economy.balances[companion]=0;
 assert.ok(!expeditionGoals(protectedFunds,companion).some(x=>x.inputs?.purpose==='share-party-expense'));
 const separated=structuredClone(independent);separated.actors[companion].location='elsewhere';assert.ok(!expeditionGoals(separated,companion).some(x=>x.inputs?.purpose==='share-party-expense'));
 assert.equal(run(voluntary.state,'interact',targetId,claim.inputs).result.reason,'party-expense');
 assert.deepEqual(resolve(voluntary.state,ownRequest,'world'),voluntary);
 validate(voluntary.state);
 const before=s.economy.balances.a,otherBefore=s.economy.balances[companion],req=request(s,'interact',targetId,claim.inputs);
 const paid=resolve(s,req,'player');assert.equal(paid.result.social.support.partyExpense.agreement,agreement);assert.equal(paid.state.economy.balances.a,before+1);assert.equal(paid.state.economy.balances[companion],otherBefore-1);assert.deepEqual(resolve(paid.state,req,'player'),paid);
 assert.equal(run(paid.state,'interact',targetId,claim.inputs).result.reason,'party-expense');assert.equal(view(paid.state,'a','player').partyExpenses,undefined);
 const ended=run(s,'interact',targetId,{purpose:'leave-party',agreement,utterance:'We part here.'});assert.equal(run(ended.state,'interact',targetId,claim.inputs).result.reason,'party-expense');validate(paid.state);
});


test('a contributing party leader can recover a companion-felled trophy and settle the existing bounty once',()=>{
 const h=harness(start());qualify(h);h.act('attempt','notice-ashglass');let s=h.state;
 const creature='wildlife-ashglass',companion=Object.keys(s.actors).find(a=>a!=='a'&&s.actors[a].location===s.actors.a.location&&s.actors[a].agency&&s.actors[a].living.origin==='mortal'&&Number.isSafeInteger(s.economy.balances[a])&&Object.values(s.targets).some(t=>t.social?.npc===a&&t.social.kind==='greet'));
 assert.ok(companion);const b=s.actors[companion];b.attribute=100;b.agency.personality.ambition=80;b.agency.personality.diligence=80;b.agency.relationships.a={trust:90,respect:0,affection:0,fear:0,resentment:0,loyalty:0,dependence:0,compatibility:0};s.economy.balances[companion]=100;
 const talk=Object.keys(s.targets).find(k=>s.targets[k].social?.npc===companion&&s.targets[k].social.kind==='greet');
 const request=(intent,targetId,inputs)=>({requestId:'coop-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId,...(inputs?{inputs}:{})});
 const player=(intent,targetId,inputs)=>{const q=request(intent,targetId,inputs),r=resolve(s,q,'player');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'player').result,r.result);}return r.result;};
 const accepted=player('interact',talk,{purpose:'invite-party',rewardShare:40,expenseShare:0,utterance:'We will hunt together and share the guild bounty.'});assert.equal(accepted.social?.party?.kind,'accepted',JSON.stringify(accepted));const agreement=accepted.social.party.id;
 const strike=structuredClone(s.targets['ashglass-strike']);strike.context.actorId=companion;
 const authored=resolve(s,{requestId:'coop-author',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{targets:{'companion-ashglass-strike':strike}}},'gm');assert.equal(authored.result.status,'committed',JSON.stringify(authored.result));s=authored.state;
 function turn(intent,targetId){s.actors[companion].agency.goals=[{id:'test-cooperation',intent,targetId,motive:'duty',priority:100,repeat:true,done:false}];s.actors[companion].agency.routine.nextAt=s.time;const q={...request('npc-turn',companion),actorId:companion},r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.npcAction.targetId,targetId,JSON.stringify(r.result));s=r.state;validate(s);return r.result;}
 const warning=s.targets['road-ashglass'].travel.knowledge;assert.ok(!s.actors[companion].knowledge.includes(warning));
 const read=turn('attempt','notice-ashglass');assert.ok(read.discovery.learned.includes(warning));assert.ok(s.actors[companion].knowledge.includes('fact-species-ashglass-basilisk'));
 assert.equal(player('move','road-ashglass').status,'committed');turn('move','road-ashglass');
 const hit=player('attempt','ashglass-strike');assert.ok(hit.combat.damage>0);assert.equal(hit.huntContribution.actor,'a');
 const contribution=Object.keys(s.history).find(k=>s.history[k].result.revision===hit.revision);
 for(let i=0;i<15&&!s.lifecycles[creature].death;i++)turn('attempt','companion-ashglass-strike');
 assert.ok(s.lifecycles[creature].death);
 const absent=structuredClone(s);delete absent.history[contribution].result.huntContribution;assert.equal(resolve(absent,request('gather','ashglass-trophy'),'player').result.reason,'carcass-access');
 const gathered=player('gather','ashglass-trophy');assert.equal(gathered.inventory?.cooperativeHunt?.agreement,agreement,JSON.stringify(gathered));assert.equal(gathered.inventory.cooperativeHunt.killer,companion);
 assert.equal(player('move','road-ashglass-return').status,'committed');assert.equal(player('sell','ashglass-contract').reason,'hunt-evidence');turn('move','road-ashglass-return');
 const before=s.economy.balances.a,other=s.economy.balances[companion],treasury=s.economy.balances['guild-adventurers'];
 const paid=player('sell','ashglass-contract');assert.equal(paid.inventory?.huntContract?.cooperative?.agreement,agreement,JSON.stringify(paid));assert.equal(paid.partyReward.gross,25);assert.equal(paid.partyReward.payments.find(x=>x.companion===companion).amount,10);assert.equal(s.economy.balances.a,before+15);assert.equal(s.economy.balances[companion],other+10);assert.equal(s.economy.balances['guild-adventurers'],treasury-25);
 assert.equal(player('sell','ashglass-contract').reason,'goods-unavailable');assert.equal(player('work','ashglass-report').occupation.cpDelta,4);validate(s);
});


import {recordHuntContribution,cooperativeHunt} from './adventurer-contracts.mjs';
test('consumed defensive cover or an effective opening can prove cooperative contribution, but unused support cannot',()=>{
 const human={location:'yard',living:{health:{hp:100,maxHp:100}}},p={kind:'accepted',id:'agreement',revision:1,leader:'a',companion:'b',rewardShare:40};
 const s={revision:5,actors:{a:structuredClone(human),b:structuredClone(human),beast:{...structuredClone(human),wildlife:{aggressive:true}}},targets:{attack:{location:'yard',context:{actorId:'beast'},combat:{kind:'strike',opponent:'b'}},finish:{location:'yard',context:{actorId:'b'},combat:{kind:'strike',opponent:'beast',fatal:true}}},history:{agreement:{result:{success:true,revision:1,social:{party:p}}}},lifecycles:{beast:{death:{revision:5,targetId:'finish'}}}};
 const cover={status:'committed',revision:3,success:true,combat:{kind:'strike',opponent:'b',hit:true,damage:15,coordination:{cover:'a',absorbed:5}}};
 const finish={status:'committed',revision:5,success:true,combat:{kind:'strike',opponent:'beast',hit:true,damage:20,fatal:true}};
 recordHuntContribution(s,{actorId:'beast',targetId:'attack'},s.targets.attack,cover);
 assert.deepEqual(cover.huntSupport,[{kind:'cover',actor:'a',beneficiary:'b',creature:'beast',target:'attack',agreements:['agreement']}]);
 recordHuntContribution(s,{actorId:'b',targetId:'finish'},s.targets.finish,finish);s.history.protect={result:cover};s.history.finish={result:finish};
 assert.equal(cooperativeHunt(s,'a','beast').contribution,'protect');
 const useless=structuredClone(s);useless.history.protect.result.combat.coordination.absorbed=0;assert.equal(cooperativeHunt(useless,'a','beast'),undefined);
 const ended=structuredClone(s);ended.history.left={result:{success:true,revision:6,social:{party:{...p,kind:'left',by:'b'}}}};assert.equal(cooperativeHunt(ended,'a','beast'),undefined);
 const opening=structuredClone(s);delete opening.history.protect;opening.history.finish.result.combat.coordination={opening:'a',absorbed:0};
 recordHuntContribution(opening,{actorId:'b',targetId:'finish'},opening.targets.finish,opening.history.finish.result);
 assert.equal(cooperativeHunt(opening,'a','beast').contribution,'finish');
});
