import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fixture,currentFixture,resolve,validate,view,worldView,inspectMysticMethod,inspectMysticMethodApplication,inspectMysticStudy,inspectFormulaShare,inspectFormulaOffers} from './engine.mjs';
import {emptyWorld} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {candidateMysticismLaw,withMiddleMysticism,withAdvancedMysticism,withApexMysticism,withTranscendentMysticism,withMysticismIdentity,mysticismHeritage,withMysticismRefinement} from './mysticism.mjs';
import {decode} from './cloud-adapter.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';
const t=(kind,extra={},location='yard')=>({location,progress:0,mysticism:{law:'my',kind,seconds:3,dc:1,...(kind==='assess'?{}:{site:'shrine'}),...extra}});
const q=(s,intent,targetId,actorId='a')=>({requestId:actorId+'-'+s.revision+'-'+intent,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent,targetId,actorId});
const gm=(s,intent,inputs)=>resolve(s,{requestId:'gm-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent,inputs},'gm');
function commit(r){assert.equal(r.result.status,'committed',JSON.stringify(r.result));return r.state;}
function setup(middle=false,current=false){
 let s=current?currentFixture():fixture();s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Mortal');s.actors.a.attribute=50;s.actors.a.mana=1000;
 const god={controller:'world',location:'firmament',mana:0,attribute:50,proficiency:0,knowledge:['fact-shrine'],living:{...ordinaryHuman('Patron'),origin:'divine'},agency:{personality:{ambition:50,diligence:50,caution:20,compassion:50,sociability:20},relationships:{},goals:[{id:'answer',targetId:'answer',intent:'cultivate-mysticism',motive:'duty',priority:50,repeat:true,done:false}],memory:[],consents:[],shareable:['fact-shrine'],carePolicy:'open'}};
 const b={...structuredClone(god),location:'yard',knowledge:[],living:ordinaryHuman('Recipient'),agency:{...structuredClone(god.agency),shareable:[],goals:[{id:'accept',targetId:'accept',intent:'cultivate-mysticism',motive:'aid',priority:50,repeat:true,done:false}]}};
 const identity=middle==='identity';
 if(identity){const h=mysticismHeritage(),id='heart-of-the-living-reliquary';s.inheritanceCatalog=h.inheritanceCatalog;s.supremeInheritances=h.supremeInheritances;s.actors.a.living.development={ancestry:{lineages:[id]},constitutions:[{id,nativeLaw:'mysticism-v1',origin:'inherited',lineage:id,expression:'dormant'}],potential:[]};}
 const transcendent=middle==='transcendent',apex=transcendent||middle==='apex',advanced=apex||middle==='advanced';
 if(transcendent){god.mana=100;b.mana=100;b.knowledge.push('fact-shrine','fact-other-shrine');}
 if(apex){god.knowledge.push('fact-other-shrine');b.living.health.injuries.push({id:'scar',site:'hand',description:'Lingering wound'});b.agency.goals.push({id:'restore',targetId:'acceptRestore',intent:'cultivate-mysticism',motive:'aid',priority:50,repeat:true,done:false});}
 const manager={...structuredClone(b),living:ordinaryHuman('Treasurer'),agency:{...structuredClone(b.agency),goals:[{id:'fund',targetId:'approveMinistry',intent:'cultivate-mysticism',motive:'duty',priority:50,repeat:true,done:false}]}};
 if(advanced){b.living.health.hp=2;b.agency.goals.push(...['acceptHeal','acceptService'].map(targetId=>({id:targetId,targetId,intent:'cultivate-mysticism',motive:'aid',priority:50,repeat:true,done:false})));}
 const ctx=(actorId)=>({location:'yard',progress:0,context:{actorId,description:'A blessed attempt at a registered task',dc:1,cost:2,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},mysticismUse:{law:'my',site:'shrine'}});
 s=commit(gm(s,'gm-register',{actors:{god,b,...(advanced?{manager}:{})},...(advanced?{accounts:['a','church'],organisations:{church:{entryRole:'member',open:true,roles:{member:{title:'Member',rank:0,permissions:[]},steward:{title:'Steward',rank:1,permissions:['appoint','treasury']}},members:{manager:{role:'steward'}},objectives:{service:{description:'Offer sacred healing',required:1,progress:0}}}}}:{}),divinities:{god:{origin:'traditional'}},entities:{...(apex?{'other-shrine':{kind:'site',name:'Distant Shrine',summary:'Second sacred site',links:[{kind:'actor',id:'god'}]}}:{}),...(advanced?{church:{kind:'institution',name:'Church',summary:'Religious institution',links:[]}}:{}),shrine:{kind:'site',name:'Shrine',summary:'Established sanctuary',links:[{kind:'actor',id:'god'}]}},facts:{...(apex?{'fact-other-shrine':{entityId:'other-shrine',text:'A second shrine of the same patron.',kind:'fact',discovery:'narrative'}}:{}),'fact-shrine':{entityId:'shrine',text:'The shrine belongs to this patron.',kind:'fact',discovery:'narrative'}},mysticismLaws:{my:current?withMysticismRefinement(withMysticismIdentity(withTranscendentMysticism(withApexMysticism(withAdvancedMysticism(withMiddleMysticism(candidateMysticismLaw())))))):identity?withMysticismIdentity(withTranscendentMysticism(withApexMysticism(withAdvancedMysticism(withMiddleMysticism(candidateMysticismLaw()))))):transcendent?withTranscendentMysticism(withApexMysticism(withAdvancedMysticism(withMiddleMysticism(candidateMysticismLaw())))):apex?withApexMysticism(withAdvancedMysticism(withMiddleMysticism(candidateMysticismLaw()))):advanced?withAdvancedMysticism(withMiddleMysticism(candidateMysticismLaw())):middle?withMiddleMysticism(candidateMysticismLaw()):candidateMysticismLaw()},mysticismSites:{...(apex?{'other-shrine':{law:'my',patron:'god',location:'hill',fact:'fact-other-shrine'}}:{}),shrine:{law:'my',patron:'god',location:'yard',fact:'fact-shrine'}},mysticismEnroll:{a:{law:'my',talent:{group:'faith',disciplines:['mysticism'],profile:'F'},...(current?{focus:'mercy'}:{})}},targets:{...(identity?{awaken:{location:'yard',progress:0,mysticism:{law:'my',kind:'awaken-mysticism-trait',subject:'heart-of-the-living-reliquary',seconds:3,dc:1}}}:{}),petition:t('petition',{purpose:'communion'}),answer:t('answer',{subject:'a'},'firmament'),commune:t('commune'),consecrate:t('consecrate'),prepare:t('prepare-rite',{amount:3}),petitionBless:t('petition',{purpose:'benediction'}),bless:t('benediction'),petitionOther:t('petition',{purpose:'intercession',beneficiary:'b'}),offer:t('offer-intercession'),accept:t('accept-intercession'),use:ctx('a'),useOther:ctx('b'),...(middle?{petitionVessel:t('petition',{purpose:'vessel'}),vessel:t('form-vessel'),petitionManifest:t('petition',{purpose:'manifestation'}),manifest:t('manifest'),petitionLegate:t('petition',{purpose:'legate',mission:'mission'}),mission:{...ctx('a'),mysticismUse:{law:'my',site:'shrine',mode:'legate'}},petitionSanctify:t('petition',{purpose:'sanctification'}),sanctify:t('sanctify'),sanctified:{...ctx('a'),mysticismUse:{law:'my',site:'shrine',mode:'sanctified'}}}:{}),...(advanced?{petitionHeal:t('petition',{purpose:'miracle',mission:'heal'}),heal:t('perform-miracle',{subject:'a',patient:'b',purpose:'miracle'}),offerHeal:t('offer-miracle',{mission:'heal'}),acceptHeal:t('accept-miracle',{mission:'heal'}),petitionDomain:t('petition',{purpose:'domain'}),domain:t('establish-domain'),petitionMandate:t('petition',{purpose:'mandate',mission:'mandate'}),mandate:{...ctx('a'),mysticismUse:{law:'my',site:'shrine',mode:'mandate'}},petitionService:t('petition',{purpose:'ministry',mission:'service'}),service:t('perform-miracle',{subject:'a',patient:'b',purpose:'ministry',organisation:'church',fee:15}),offerService:t('offer-miracle',{mission:'service'}),acceptService:t('accept-miracle',{mission:'service'}),approveMinistry:t('approve-ministry',{mission:'service'})}:{}),...(apex?{petitionRestore:t('petition',{purpose:'restoration',mission:'restore'}),restore:t('restore-injury',{subject:'a',patient:'b',injury:'scar'}),offerRestore:t('offer-restoration',{mission:'restore'}),acceptRestore:t('accept-restoration',{mission:'restore'}),petitionIncarnate:t('petition',{purpose:'incarnation'}),incarnate:t('incarnate'),petitionSovereignty:t('petition',{purpose:'sovereignty',mission:'sovereign'}),sovereign:{...ctx('a'),mysticismUse:{law:'my',site:'shrine',mode:'sovereign'}},drain:{...ctx('a'),mysticismUse:{law:'my',site:'shrine',mode:'domain'}},dismiss:t('dismiss-manifestation'),petitionLink:t('petition',{purpose:'sanctum',mission:'link'}),link:t('link-sanctum',{destination:'other-shrine'}),road:{location:'yard',progress:0,travel:{to:'hill',cost:1,seconds:5}},linked:{...ctx('a'),location:'hill',mysticismUse:{law:'my',site:'other-shrine',mode:'sanctum'}}}:{})}}));
 return commit(gm(s,'gm-reveal',{actorId:'a',facts:['fact-shrine',...(apex?['fact-other-shrine']:[])]}));
}
const player=(s,target,intent='cultivate-mysticism')=>resolve(s,q(s,intent,target),'player');
const step=(s,target)=>commit(player(s,target));
const turn=(s,actorId='god')=>commit(resolve(s,q(s,'npc-turn',actorId,actorId),'world'));
function ready(middle=false,current=false){let s=step(setup(middle,current),'petition');s=turn(s);s=step(s,'commune');return step(s,'consecrate');}
function blessed(middle=false){let s=ready(middle);for(let i=0;i<4;i++)s=step(s,'prepare');s=step(s,'petitionBless');s=turn(s);return step(s,'bless');}
test('GM registration and separately owned patron turn share revision, chronology, exact-once replay and persistence',()=>{
 let s=setup();assert.equal(player(s,'commune').result.reason,'mysticism-capability');assert.equal(player(s,'petition','practice').result.reason,'unsupported');
 const request=q(s,'cultivate-mysticism','petition'),r=resolve(s,request,'player');assert.equal(r.result.status,'committed');assert.equal(r.state.time,s.time+3);assert.equal(r.state.actors.a.mana,s.actors.a.mana-2);assert.deepEqual(resolve(r.state,request,'player'),r);
 s=r.state;assert.equal(view(s,'god','world').mysticismPetitions[0].petitioner,'a');assert.equal(view(s,'b','world').mysticismPetitions,undefined);assert.equal(resolve(s,q(s,'npc-turn','god','god'),'player').result.reason,'unauthorized');s=turn(s);s=step(s,'commune');assert.equal(view(s,'a','player').mysticism.consecration.number,1);assert.equal(view(s,'god','world').divine.dp,0);assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);validate(s);
});
test('paid benediction is consumed through ordinary contextual resolution and intercession requires recipient NPC turn',()=>{
 let s=blessed();assert.equal(view(s,'a','player').mysticism.consecration.number,3);const r=player(s,'use','attempt');assert.equal(r.result.status,'committed');assert.equal(r.result.mysticism.kind,'use-blessing');assert.equal(r.result.mysticism.modifier,2);assert.equal(r.state.actors.a.mana,s.actors.a.mana-2);assert.equal(r.state.mysticismBlessings.a.status,'spent');s=r.state;s=step(s,'petitionOther');s=turn(s);s=step(s,'offer');assert.equal(view(s,'a','player').mysticism.consecration.number,3);assert.equal(view(s,'b','world').mysticBlessing.status,'offered');s=turn(s,'b');assert.equal(view(s,'a','player').mysticism.consecration.number,4);assert.equal(view(s,'b','world').mysticBlessing.status,'ready');assert.equal(worldView(s,'player','a').mysticismBlessings,undefined);assert.equal(worldView(s,'gm').mysticismBlessings.b.status,'ready');validate(s);
});
test('middle Consecrations resolve through the shared transaction, exact mission, finite contextual support and persistence',()=>{
 let s=blessed(true);s=step(s,'petitionOther');s=turn(s);s=step(s,'offer');s=turn(s,'b');assert.equal(view(s,'a','player').mysticism.consecration.number,4);
 const charge=()=>{while(s.mysticism.a.charge<12)s=step(s,'prepare');};
 const rite=(petition,target)=>{charge();s=step(s,petition);s=turn(s);s=step(s,target);};
 rite('petitionVessel','vessel');assert.equal(view(s,'a','player').mysticism.consecration.number,5);rite('petitionManifest','manifest');assert.equal(view(s,'a','player').mysticism.consecration.number,6);
 assert.equal(player(s,'mission','attempt').result.reason,'mysticism-capability');s=step(s,'petitionLegate');s=turn(s);
 const request=q(s,'attempt','mission'),r=resolve(s,request,'player');assert.equal(r.result.status,'committed');assert.equal(r.result.mysticism.kind,'use-legate');assert.equal(r.result.mysticism.modifier,5);assert.equal(r.state.targets.mission.context.uses,0);assert.equal(r.state.mysticism.a.manifestation.remaining,2);assert.deepEqual(resolve(r.state,request,'player'),r);s=r.state;assert.equal(view(s,'a','player').mysticism.consecration.number,7);
 rite('petitionSanctify','sanctify');assert.equal(view(s,'a','player').mysticism.consecration.number,8);const o=player(s,'sanctified','attempt');assert.equal(o.result.status,'committed');assert.equal(o.result.mysticism.modifier,3);assert.equal(o.state.mysticism.a.sanctification.remaining,3);assert.equal(o.state.actors.a.mana,s.actors.a.mana-2);assert.equal(o.state.actors.god.mana,0);assert.equal(o.state.divinities.god.dp,0);assert.deepEqual(decode(JSON.stringify(o.state),o.state.campaignId),o.state);validate(o.state);
});
function advancedTrajectory(mode='advanced'){
 let s=blessed(mode);s.economy.balances.church=100;s=step(s,'petitionOther');s=turn(s);s=step(s,'offer');s=turn(s,'b');
 const charge=(n=18)=>{while(s.mysticism.a.charge<n)s=step(s,'prepare');};
 const permit=target=>{s=step(s,target);s=turn(s);};
 const rite=(petition,target)=>{charge();permit(petition);s=step(s,target);};
 rite('petitionVessel','vessel');rite('petitionManifest','manifest');permit('petitionLegate');s=commit(player(s,'mission','attempt'));rite('petitionSanctify','sanctify');
 charge();permit('petitionHeal');s=step(s,'offerHeal');assert.equal(player(s,'heal').result.reason,'mysticism-capability');s=turn(s,'b');const h=player(s,'heal');assert.equal(h.result.status,'committed');assert.equal(h.result.mysticism.hpRestored,20);assert.equal(h.state.actors.b.living.health.hp,22);s=h.state;assert.equal(view(s,'a','player').mysticism.consecration.number,9);
 rite('petitionDomain','domain');assert.equal(s.mysticism.a.sanctification.remaining,0);charge();permit('petitionMandate');s=commit(player(s,'mandate','attempt'));assert.equal(view(s,'a','player').mysticism.consecration.number,11);charge();permit('petitionService');s=step(s,'offerService');s=turn(s,'b');assert.equal(player(s,'service').result.reason,'mysticism-capability');assert.equal(view(s,'manager','world').incomingMinistry[0].fee,15);s=turn(s,'manager');
 const request=q(s,'cultivate-mysticism','service'),r=resolve(s,request,'player');assert.equal(r.result.status,'committed');assert.equal(r.result.mysticism.fee,15);assert.equal(r.state.economy.balances.church,85);assert.equal(r.state.economy.balances.a,15);assert.equal(r.state.actors.b.living.health.hp,42);assert.equal(view(r.state,'a','player').mysticism.consecration.number,12);assert.deepEqual(resolve(r.state,request,'player'),r);assert.deepEqual(decode(JSON.stringify(r.state),s.campaignId),r.state);validate(r.state);return r.state;
}
test('advanced Consecrations resolve through shared HP, NPC consent, contextual mandate and treasury settlement',()=>{advancedTrajectory();});
function apexTrajectory(mode='apex'){
 let s=advancedTrajectory(mode);
 const charge=()=>{while(s.mysticism.a.charge<18)s=step(s,'prepare');};
 const permit=target=>{s=step(s,target);s=turn(s);};
 const rite=(petition,target)=>{charge();permit(petition);s=step(s,target);};
 charge();permit('petitionRestore');s=step(s,'offerRestore');assert.equal(player(s,'restore').result.reason,'mysticism-capability');s=turn(s,'b');
 const request=q(s,'cultivate-mysticism','restore'),r=resolve(s,request,'player');assert.equal(r.result.status,'committed');assert.equal(r.result.mysticism.treatedInjury,'scar');assert.equal(r.state.actors.b.living.health.hp,42);assert.deepEqual(r.state.actors.b.living.health.injuries,[]);assert.deepEqual(resolve(r.state,request,'player'),r);s=r.state;
 rite('petitionIncarnate','incarnate');charge();permit('petitionSovereignty');s=commit(player(s,'sovereign','attempt'));assert.equal(view(s,'a','player').mysticism.consecration.number,15);
 s=commit(player(s,'drain','attempt'));assert.equal(s.mysticism.a.domain.remaining,0);if(s.mysticism.a.manifestation.remaining>0&&s.mysticism.a.manifestation.until>s.time)s=step(s,'dismiss');
 rite('petitionManifest','manifest');rite('petitionSanctify','sanctify');rite('petitionDomain','domain');rite('petitionLink','link');assert.equal(view(s,'a','player').mysticism.consecration.number,16);assert.equal(s.actors.a.location,'yard');return s;
}
test('apex Consecrations remove only the consented structural injury and resolve a linked sanctum through the shared engine',()=>{
 let s=apexTrajectory();assert.equal(player(s,'linked','attempt').result.reason,'access');s=commit(player(s,'road','move'));
 const before=s.mysticism.a.domain.remaining,o=player(s,'linked','attempt');assert.equal(o.result.status,'committed');assert.equal(o.result.mysticism.modifier,8);assert.equal(o.state.mysticism.a.domain.remaining,before-1);assert.equal(o.state.actors.a.location,'hill');assert.deepEqual(decode(JSON.stringify(o.state),s.campaignId),o.state);validate(o.state);
});
test('final Consecrations require separately owned partner and patron actions, with exact-once capstone resolution',()=>{
 let s=apexTrajectory('transcendent');
 const ctx=(mode)=>({location:'yard',progress:0,context:{actorId:'a',description:'A registered joint sacred feat',dc:1,cost:2,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},mysticismUse:{law:'my',site:'shrine',mode}});
 const riteTarget=(kind,mission,location='yard')=>t(kind,{mission,partner:'b'},location);
 s=commit(gm(s,'gm-register',{mysticismEnroll:{b:{law:'my',talent:{group:'faith',disciplines:['mysticism'],profile:'F'}}},targets:{answerPeer:t('answer',{subject:'b'},'firmament'),petitionConcord:t('petition',{purpose:'concord',mission:'concord'}),concord:ctx('concord'),offerConcord:riteTarget('offer-concord','concord'),acceptConcord:riteTarget('accept-concord','concord','hill'),petitionTheophany:t('petition',{purpose:'theophany',mission:'theophany'}),theophany:ctx('theophany'),offerTheophany:riteTarget('offer-concord','theophany'),acceptTheophany:riteTarget('accept-concord','theophany','hill'),sealTheophany:riteTarget('seal-theophany','theophany','firmament')}}));
 const npc=(actorId,targetId,intent='cultivate-mysticism')=>{s.actors[actorId].agency.goals=[{id:'test-goal',targetId,intent,motive:'duty',priority:50,repeat:true,done:false}];s=turn(s,actorId);};
 npc('b','petition');npc('god','answerPeer');npc('b','commune');npc('b','consecrate');for(let i=0;i<4;i++)npc('b','prepare');npc('b','road','move');
 const charge=()=>{while(s.mysticism.a.charge<18)s=step(s,'prepare');};
 const offer=(petition,target)=>{charge();s=step(s,petition);npc('god','answer');s=step(s,target);};
 offer('petitionConcord','offerConcord');assert.equal(player(s,'concord','attempt').result.reason,'mysticism-capability');npc('b','acceptConcord');s=commit(player(s,'concord','attempt'));assert.equal(view(s,'a','player').mysticism.consecration.number,17);assert.equal(s.mysticism.b.charge,6);
 offer('petitionTheophany','offerTheophany');npc('b','acceptTheophany');assert.equal(player(s,'theophany','attempt').result.reason,'mysticism-capability');const mana=s.actors.god.mana;npc('god','sealTheophany');assert.equal(s.actors.god.mana,mana-4);const reserve=s.mysticism.a.domain.remaining;
 const request=q(s,'attempt','theophany'),r=resolve(s,request,'player');assert.equal(r.result.status,'committed');assert.equal(r.result.mysticism.modifier,14);assert.equal(r.state.mysticism.a.domain.remaining,reserve-2);assert.equal(view(r.state,'a','player').mysticism.consecration.number,18);assert.equal(r.state.mysticism.b.charge,0);assert.equal(r.state.divinities.a,undefined);assert.equal(r.state.divinities.god.dp,0);assert.deepEqual(resolve(r.state,request,'player'),r);assert.deepEqual(decode(JSON.stringify(r.state),s.campaignId),r.state);validate(r.state);
});
test('inherited Mysticism anatomy awakens through the ordinary player transaction, modifies actual charge, and persists exactly once',()=>{
 let s=ready('identity');assert.equal(view(s,'a','player').mysticism.charge.capacity,18);assert.equal(view(s,'a','player').mysticism.inheritedArchitectures.length,0);
 const request=q(s,'cultivate-mysticism','awaken'),r=resolve(s,request,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.mysticism.trait,'heart-of-the-living-reliquary');assert.equal(r.state.actors.a.mana,s.actors.a.mana-4);assert.equal(view(r.state,'a','player').mysticism.charge.capacity,36);assert.equal(view(r.state,'a','player').mysticism.consecration.number,2);assert.deepEqual(resolve(r.state,request,'player'),r);s=step(r.state,'prepare');assert.equal(s.mysticism.a.charge,6);assert.equal(view(s,'a','player').inheritances[0].grade,'supreme');assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);validate(s);
});

test('an original concentrated manifestation is demonstrated and reused under actual independently granted sacred authority',()=>{
 let s=blessed(true);
 while(s.mysticism.a.charge<4)s=step(s,'prepare');
 s=commit(gm(s,'gm-register',{targets:{earlyFlame:{location:'yard',progress:0,context:{actorId:'a',description:'Concentrate a granted blessing into a still flame',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:['fact-shrine'],successFacts:[]},mysticismUse:{law:'my',site:'shrine',personal:{owner:'a',name:'Still Flame',focus:2}}}}}));
 const earlyReq=q(s,'attempt','earlyFlame');s=commit(resolve(s,earlyReq,'player'));assert.equal(s.history[earlyReq.requestId].result.mysticism.personalBenediction.name,'Still Flame');
 while(s.mysticism.a.charge<12)s=step(s,'prepare');s=step(s,'petitionOther');s=turn(s);s=step(s,'offer');s=turn(s,'b');
 const rite=(petition,target)=>{while(s.mysticism.a.charge<12)s=step(s,'prepare');s=step(s,petition);s=turn(s);s=step(s,target);};
 rite('petitionVessel','vessel');rite('petitionManifest','manifest');
 const ctx=()=>({location:'yard',progress:0,context:{actorId:'a',description:'A local sacred observation',dc:1,cost:2,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},mysticismUse:{law:'my',site:'shrine',mode:'manifestation'}});
 s=commit(gm(s,'gm-register',{targets:{sourceManifest:ctx(),applicationManifest:ctx(),laterManifest:ctx()}}));
 const design={name:'Still Flame',template:'sourceManifest',focus:2,evolves:earlyReq.requestId};
 assert.equal(inspectMysticMethod(s,'a','player',design).ready,false);
 s=commit(player(s,'sourceManifest','attempt'));
 assert.equal(inspectMysticMethod(s,'a','player',{...design,evolves:'missing-receipt'}).ready,false);
 const preview=inspectMysticMethod(s,'a','player',design);assert.equal(preview.ready,true,JSON.stringify(preview));assert.equal(preview.chargeCost,2);
 {const n=structuredClone(s);n.actors.a.controller='world';n.actors.a.agency={personality:{ambition:90,diligence:80,caution:20,compassion:40,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'};
  const p=inspectMysticMethod(n,'a','gm',design);assert.ok(p.ready,JSON.stringify(p));const req={...q(n,'attempt',p.targetId),inputs:p.inputs};assert.equal(resolve(n,req,'player').result.reason,'unauthorized');
  const out=resolve(n,req,'gm');assert.equal(out.result.success,true,JSON.stringify(out.result));assert.equal(out.state.mysticism.a.charge,n.mysticism.a.charge-2);assert.deepEqual(resolve(out.state,req,'gm'),out);
  const use=inspectMysticMethodApplication(out.state,'a','gm','applicationManifest',p.methodId);assert.ok(use.ready,JSON.stringify(use));const r=resolve(out.state,{...q(out.state,'attempt',use.targetId),inputs:use.inputs},'gm');assert.equal(r.result.success,true,JSON.stringify(r.result));assert.equal(r.state.mysticism.a.manifestation.remaining,0);assert.equal(r.state.divinities.god.dp,n.divinities.god.dp);validate(r.state);
 }
 assert.equal(inspectMysticMethod(s,'a','player',{...design,focus:4}).ready,false);
 assert.equal(inspectMysticMethodApplication(s,'a','player','applicationManifest',preview.methodId).ready,false);
 const req={...q(s,'attempt',preview.targetId),inputs:preview.inputs},before=s.mysticism.a.charge,remaining=s.mysticism.a.manifestation.remaining;
 const r=resolve(s,req,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);
 assert.equal(r.state.mysticism.a.charge,before-2);assert.equal(r.state.mysticism.a.manifestation.remaining,remaining-1);assert.equal(r.result.mysticism.modifier,6);
 assert.ok(r.state.actors.a.knowledge.includes('fact-'+preview.methodId+'-proven'));assert.deepEqual(resolve(r.state,req,'player'),r);s=r.state;
 assert.equal(inspectMysticMethod(s,'a','player',design).ready,false);
 const app=inspectMysticMethodApplication(s,'a','player','applicationManifest',preview.methodId);assert.equal(app.ready,true,JSON.stringify(app));
 const applyReq={...q(s,'attempt',app.targetId),inputs:app.inputs};const used=resolve(s,applyReq,'player');assert.equal(used.result.status,'committed',JSON.stringify(used.result));assert.equal(used.result.mysticism.modifier,6);
 assert.equal(used.state.mysticism.a.charge,s.mysticism.a.charge-2);assert.equal(used.state.mysticism.a.manifestation.remaining,0);assert.equal(used.state.targets.applicationManifest.context.uses,0);assert.equal(used.state.targets.applicationManifest.mysticismUse.focus,undefined);
 assert.equal(used.state.mysticism.a.proofs.length,6);assert.equal(used.state.divinities.god.dp,0);assert.deepEqual(resolve(used.state,applyReq,'player'),used);
 assert.equal(inspectMysticMethodApplication(used.state,'a','player','laterManifest',preview.methodId).ready,false);
 assert.deepEqual(decode(JSON.stringify(used.state),s.campaignId),used.state);validate(used.state);
 // A second independently enrolled player in this disposable world receives
 // only the manuscript. Their own patron, vessel and paid proof are required.
 s=used.state;
 if(s.mysticismBlessings.a?.status==='ready'&&s.mysticismBlessings.a.until-s.time>=5)s=commit(player(s,'use','attempt'));
 s.actors.c={controller:'player',location:'yard',mana:1000,attribute:50,proficiency:0,knowledge:['fact-shrine'],living:ordinaryHuman('Sacred apprentice')};
 validate(s);
 const local=()=>({...ctx(),context:{...ctx().context,actorId:'c'}});
 s=commit(gm(s,'gm-register',{mysticismEnroll:{c:{law:'my',talent:{group:'faith-c',disciplines:['mysticism'],profile:'F'}}},targets:{answerC:t('answer',{subject:'c'},'firmament'),petitionCOther:t('petition',{purpose:'intercession',beneficiary:'a'}),sourceC:local(),applicationC:local(),extraC:local()}}));
 const offer=inspectFormulaShare(s,'a','player',{method:preview.methodId,recipient:'c'});assert.equal(offer.ready,true,JSON.stringify(offer));
 s=commit(resolve(s,{...q(s,'attempt',offer.targetId),inputs:offer.inputs},'player'));
 const manual='fact-'+preview.methodId,proof=manual+'-proven';
 assert.ok(!s.actors.c.knowledge.includes(manual));
 const read=inspectFormulaOffers(s,'c','player');assert.equal(read.length,1);
 s=commit(resolve(s,q(s,'attempt',read[0].targetId,'c'),'player'));
 assert.ok(s.actors.c.knowledge.includes(manual));assert.ok(!s.actors.c.knowledge.includes(proof));assert.equal(s.mysticism.c.proofs.length,0);
 const lesson=()=>inspectMysticStudy(s,'c','player',{method:preview.methodId,template:'sourceC'}),application=()=>inspectMysticMethodApplication(s,'c','player','applicationC',preview.methodId);
 assert.equal(lesson().ready,false);assert.equal(application().ready,false);
 const cstep=(target,intent='cultivate-mysticism')=>{const x=resolve(s,q(s,intent,target,'c'),'player');assert.equal(x.result.status,'committed',JSON.stringify(x.result));assert.equal(x.result.success,true);s=x.state;};
 const permit=target=>{cstep(target);s.actors.god.agency.goals=[{id:'answer-c',targetId:'answerC',intent:'cultivate-mysticism',motive:'duty',priority:50,repeat:true,done:false}];s=turn(s);};
 const ccharge=()=>{while(s.mysticism.c.charge<12)cstep('prepare');};
 permit('petition');cstep('commune');cstep('consecrate');ccharge();permit('petitionBless');cstep('bless');ccharge();permit('petitionCOther');cstep('offer');s=step(s,'accept');
 ccharge();permit('petitionVessel');cstep('vessel');ccharge();permit('petitionManifest');cstep('manifest');cstep('sourceC','attempt');
 assert.equal(s.mysticism.c.proofs.length,6);assert.equal(application().ready,false);
 const training=lesson();assert.equal(training.ready,true,JSON.stringify(training));
 const npcActor=x=>{x.actors.c.controller='world';x.actors.c.agency={personality:{ambition:90,diligence:80,caution:20,compassion:40,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'};return x;};
 // The same legitimate learning situation also allows autonomous NPC study.
 const independent=npcActor(structuredClone(s)),npcReq=q(independent,'npc-turn','c','c'),learned=resolve(independent,npcReq,'world');
 assert.equal(learned.result.status,'committed',JSON.stringify(learned.result));assert.equal(learned.result.success,true);assert.ok(learned.state.actors.c.knowledge.includes(proof));assert.equal(learned.result.mysticism.chargeSpent,2);assert.deepEqual(resolve(learned.state,npcReq,'world'),learned);
 const cost=s.mysticism.c.charge,learnReq={...q(s,'attempt',training.targetId,'c'),inputs:training.inputs};
 const trained=resolve(s,learnReq,'player');assert.equal(trained.result.status,'committed',JSON.stringify(trained.result));assert.equal(trained.result.success,true);s=trained.state;
 assert.equal(s.mysticism.c.charge,cost-2);assert.ok(s.actors.c.knowledge.includes(proof));assert.equal(lesson().ready,false);
 const reuse=application();assert.equal(reuse.ready,true,JSON.stringify(reuse));s=commit(resolve(s,{...q(s,'attempt',reuse.targetId,'c'),inputs:reuse.inputs},'player'));
 assert.equal(s.targets.applicationC.context.uses,0);assert.equal(s.mysticism.c.proofs.length,6);assert.equal(s.mysticism.c.manifestation.remaining,0);
 ccharge();permit('petitionManifest');cstep('manifest');s=npcActor(s);
 const prior=Object.keys(s.world.entities).filter(k=>k.startsWith('original-mystic-')),inventReq=q(s,'npc-turn','c','c'),invented=resolve(s,inventReq,'world');
 assert.equal(invented.result.status,'committed',JSON.stringify(invented.result));assert.equal(invented.result.success,true);
 const newId=Object.keys(invented.state.world.entities).find(k=>k.startsWith('original-mystic-')&&!prior.includes(k));assert.ok(newId);assert.ok(invented.state.actors.c.knowledge.includes('fact-'+newId+'-proven'));
 assert.equal(invented.result.mysticism.chargeSpent,1);assert.equal(invented.state.mysticism.c.manifestation.remaining,2);assert.equal(invented.state.mysticism.c.proofs.length,6);assert.equal(invented.state.divinities.god.dp,0);assert.deepEqual(resolve(invented.state,inventReq,'world'),invented);validate(invented.state);
});

test('sustained rite preparation fills only the attained vessel and spends ordinary mana',()=>{
 const s=ready(false,true);s.targets.prepare.mysticism.seconds=600;
 const request={...q(s,'cultivate-mysticism','prepare'),inputs:{sustainedSessions:100}},opts={maxSeconds:86400,worldTurns:1};const out=lockedGameplayOperation(s,request,'player',opts);assert.equal(out.result.status,'committed',JSON.stringify(out.result));const count=out.state.history[request.requestId].result.sustained.sessions;assert.ok(count>1);
 let ordinary=s;for(let i=0;i<count;i++)ordinary=step(ordinary,'prepare');assert.deepEqual(out.state.mysticism,ordinary.mysticism);assert.deepEqual(out.state.actors,ordinary.actors);assert.deepEqual(out.state.targets,ordinary.targets);assert.equal(out.state.time,ordinary.time);assert.equal(out.state.rng,ordinary.rng);assert.deepEqual(out.state.mysticismRequests,s.mysticismRequests);assert.deepEqual(out.state.divinities,s.divinities);validate(out.state);assert.deepEqual(lockedGameplayOperation(out.state,request,'player',opts),out);
});

test('authenticated GM can choose a patron petition response without taking over cultivation',()=>{
 const s=step(setup(),'petition');
 const request=q(s,'cultivate-mysticism','answer','god');
 assert.equal(resolve(s,request,'player').result.reason,'unauthorized');assert.equal(resolve(s,request,'world').result.reason,'npc-autonomous');
 assert.equal(resolve(s,q(s,'cultivate-mysticism','commune'),'gm').result.reason,'unauthorized');
 const approved=resolve(s,request,'gm');assert.equal(approved.result.status,'committed',JSON.stringify(approved.result));assert.equal(approved.state.mysticismRequests.a.status,'approved');validate(approved.state);assert.deepEqual(resolve(approved.state,request,'gm'),approved);
 assert.equal(resolve(approved.state,q(approved.state,'cultivate-mysticism','commune'),'player').result.status,'committed');
});

test('G01 earned sacred domain can deliver paid local combat independently of manifestation',async ctx=>{
 const {inspectCombatComposition}=await import('./engine.mjs');
 const {runGmBatch,reconcileGmBatch}=await import('./gm-turn.mjs');
 let s=ready('apex',true);s.economy.balances.church=100;
 const charge=()=>{while(s.mysticism.a.charge<18)s=step(s,'prepare');};
 const permit=target=>{s=step(s,target);s=turn(s);};
 const rite=(petition,target)=>{charge();permit(petition);s=step(s,target);};
 rite('petitionBless','bless');charge();permit('petitionOther');s=step(s,'offer');s=turn(s,'b');
 rite('petitionVessel','vessel');rite('petitionManifest','manifest');permit('petitionLegate');s=commit(player(s,'mission','attempt'));rite('petitionSanctify','sanctify');
 charge();permit('petitionHeal');s=step(s,'offerHeal');assert.equal(player(s,'heal').result.reason,'mysticism-capability');s=turn(s,'b');s=step(s,'heal');rite('petitionDomain','domain');
 assert.equal(s.mysticism.a.proofs.length,10);
 s=commit(gm(s,'gm-register',{entities:{rival:{kind:'person',name:'Rival',summary:'Known local opponent',links:[{kind:'actor',id:'b'}]}},facts:{'fact-rival':{entityId:'rival',text:'Known local opponent',kind:'fact',discovery:'narrative'}}}));s=commit(gm(s,'gm-reveal',{actorId:'a',facts:['fact-rival']}));
 s.actors.a.attribute=100;s.actors.b.attribute=10;s.actors.a.combatCoordinates={location:'yard',x:0,y:0};s.actors.b.combatCoordinates={location:'yard',x:1,y:0};
 const spec={site:'shrine',mode:'domain',opponent:'b',tempo:'quick',damageKind:'magical',investment:1};
 const cast=(choice)=>{const p=inspectCombatComposition(s,'a','player',{sacredCast:choice});assert.ok(p.ready,JSON.stringify(p));const action={...q(s,'attempt',p.targetId),inputs:p.inputs},batch={campaignId:s.campaignId,actorId:'a',expectedRevision:s.revision,steps:[{principal:'player',action,options:{worldTurns:0}}]},out=runGmBatch(s,batch);assert.equal(out.result.status,'committed',JSON.stringify(out.result));const r=out.state.history[action.requestId].result;assert.ok(r.success);assert.deepEqual(reconcileGmBatch(out.state,batch,'gm').steps,out.result.steps);assert.equal(runGmBatch(out.state,batch).state,out.state);assert.deepEqual(out.state.divinities,s.divinities);assert.deepEqual(out.state.mysticism.a.proofs,s.mysticism.a.proofs);validate(out.state);return {r,state:out.state};};
 const one=cast(spec),two=cast({...spec,investment:2});assert.equal(one.state.mysticism.a.domain.remaining,s.mysticism.a.domain.remaining-1);assert.equal(two.state.mysticism.a.domain.remaining,s.mysticism.a.domain.remaining-2);assert.ok(two.r.combat.offense.potentialDamage>one.r.combat.offense.potentialDamage);
 const expired=structuredClone(s);expired.time=expired.mysticism.a.domain.until;assert.equal(inspectCombatComposition(expired,'a','player',{sacredCast:spec}).ready,false);
 const empty=structuredClone(s);empty.mysticism.a.domain.remaining=0;assert.equal(inspectCombatComposition(empty,'a','player',{sacredCast:spec}).ready,false);
 const guard=cast({site:'shrine',mode:'domain',against:'spiritual',investment:1});assert.equal(guard.state.actors.a.combatGuard.counter.system,'mysticism');
 ctx.diagnostic(JSON.stringify({one:one.r.combat.offense,two:two.r.combat.offense,damage:one.r.combat.damage,damage2:two.r.combat.damage,uses:s.mysticism.a.domain.remaining,mana:one.r.manaDelta}));
 // Continue the same earned sacred path, not a seeded incarnation. The
 // domain combat branches above did not spend this advancement opening.
 charge();permit('petitionMandate');s=commit(player(s,'mandate','attempt'));
 charge();permit('petitionService');s=step(s,'offerService');s=turn(s,'b');s=turn(s,'manager');s=step(s,'service');
 charge();permit('petitionRestore');s=step(s,'offerRestore');s=turn(s,'b');s=step(s,'restore');rite('petitionIncarnate','incarnate');
 assert.equal(s.mysticism.a.proofs.length,14);const incarnation=cast({...spec,mode:'incarnation'});
 assert.equal(incarnation.state.mysticism.a.incarnation.remaining,s.mysticism.a.incarnation.remaining-1);assert.equal(incarnation.state.mysticism.a.domain.remaining,s.mysticism.a.domain.remaining-1);assert.ok(incarnation.r.combat.offense.potentialDamage>one.r.combat.offense.potentialDamage);
 ctx.diagnostic(JSON.stringify({incarnation:incarnation.r.combat.offense,damage:incarnation.r.combat.damage,domainUses:s.mysticism.a.domain.remaining,incarnationUses:s.mysticism.a.incarnation.remaining}));
});

test('personal sacred benediction registers and settles through shared resolver with true discovery, patron approval and exact-once receipt',async()=>{
 const {actionWindows}=await import('./system-windows.mjs');let s=blessed();
 const task={...structuredClone(s.targets.use),context:{...s.targets.use.context,description:'Interpret the dawn shrine inscription with the Litany of the Last Dawn',requiresKnowledge:['fact-shrine'],successFacts:['fact-dawn-inscription']},mysticismUse:{law:'my',site:'shrine',personal:{owner:'a',name:'Litany of the Last Dawn',focus:2}}};
 s=commit(gm(s,'gm-register',{facts:{'fact-dawn-inscription':{entityId:'shrine',kind:'fact',discovery:'resolved',text:'The hidden inscription names the first pilgrim.'}},targets:{litany:task}}));
 const before=s.mysticism.a.charge,dp=s.divinities.god.dp,request=q(s,'attempt','litany'),r=resolve(s,request,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);assert.equal(r.result.mysticism.chargeSpent,4);assert.equal(r.result.mysticism.personalBenediction.name,'Litany of the Last Dawn');assert.deepEqual(r.result.discovery.learned,['fact-dawn-inscription']);assert.equal(r.state.mysticism.a.charge,before-4);assert.equal(r.state.divinities.god.dp,dp);assert.equal(r.state.mysticismBlessings.a.status,'spent');assert.equal(view(r.state,'a','player').mysticism.personalBenedictions[0].stage,'Emerging');assert.deepEqual(resolve(r.state,request,'player'),r);assert.equal(actionWindows(r.result).windows.find(x=>x.kind==='mysticism').rows.find(x=>x.label==='Personal expression').value,'Litany of the Last Dawn');validate(r.state);
});
