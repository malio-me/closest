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
 const s={time:10,revision:1,history:{},actors:{a:{location:'port',knowledge:['fact-site'],living:{name:'Leader',health:{hp:100,maxHp:100}}},b:{location:'port',knowledge:['fact-map'],living:{name:'Companion',health:{hp:100,maxHp:100}},career:{adventuring:{skills:['fieldcraft']}},agency:{personality:{ambition:70,diligence:80},relationships:{a:{trust:40,resentment:0}},memory:[]}}},economy:{balances:{a:10,b:5}},goods:{stocks:{a:{sample:1}}},targets:{agreement:{location:'port',social:{kind:'expedition-agreement',leader:'a',npc:'b',report:'report'}},survey:{location:'ruin',context:{sharedSurvey:true,uses:1,requiresKnowledge:['fact-map'],successFacts:['fact-site']}},report:{location:'port',profession:{uses:1,surveyReport:{survey:'survey',sample:'sample',companion:'b',agreement:'agreement',wageShare:4,feeShare:1}}}}};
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
