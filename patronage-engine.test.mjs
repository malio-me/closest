import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fixture,resolve,validate,view,worldView} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {decode} from './cloud-adapter.mjs';
test('independent divine and institutional NPCs establish patronage; shared clock and replay conserve DP',()=>{
 let s=fixture();s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Pilgrim');s.actors.a.attribute=50;
 const actor=(name,target,divine=false)=>({controller:'world',location:'yard',mana:100,attribute:50,proficiency:2,knowledge:['fact-church'],living:{...ordinaryHuman(name),...(divine?{origin:'divine'}:{})},agency:{personality:{ambition:50,diligence:50,caution:20,compassion:50,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}});
 const q=(intent,targetId,actorId='a')=>({requestId:'act-'+s.revision+'-'+actorId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent,targetId,actorId});
 const gm=(intent,inputs)=>resolve(s,{requestId:'gm-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent,inputs},'gm');
 const commit=r=>{assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);return r;};
 const p=kind=>({location:'yard',progress:0,patronage:{patron:'god',kind,seconds:3}});
 const feat={location:'yard',progress:0,context:{actorId:'a',description:'Complete a full-day pilgrimage service',dc:1,cost:0,seconds:86400,uses:1,requiresKnowledge:['fact-church'],successFacts:[]}};
 commit(gm('gm-register',{actors:{god:actor('Patron','offer',true),elder:actor('Elder','recognise')},divinities:{god:{origin:'traditional'}},entities:{church:{kind:'organisation',name:'Temple Council',summary:'An independent council',links:[]}},facts:{'fact-church':{kind:'fact',entityId:'church',text:'The Temple Council is here.',discovery:'narrative'}},accounts:['a','church'],organisations:{church:{roles:{leader:{title:'Elder',rank:1,permissions:['appoint','treasury']},member:{title:'Member',rank:0,permissions:[]}},entryRole:'member',open:true,members:{elder:{role:'leader'}},objectives:{}}},patronages:{god:{organisation:'church',location:'yard',fact:'fact-church',strategy:true}},targets:{offer:p('offer-patronage'),recognise:p('recognise-patronage'),faith:p('profess-faith'),renounce:p('renounce-faith'),feat,wait:structuredClone(feat)},patronageAchievements:{feat:{actor:'a',shares:{god:500}}}}));
 commit(gm('gm-reveal',{actorId:'a',facts:['fact-church']}));
 assert.equal(resolve(s,q('npc-turn','god','god'),'player').result.reason,'unauthorized');
 commit(resolve(s,q('npc-turn','god','god'),'world'));assert.equal(view(s,'elder','world').patronageOffers[0].patron,'god');
 commit(resolve(s,q('npc-turn','elder','elder'),'world'));assert.equal(view(s,'god','world').patronage.status,'recognised');
 commit(resolve(s,q('patronage','faith'),'player'));assert.equal(view(s,'a','player').faith,'god');
 const request=q('attempt','feat'),r=commit(resolve(s,request,'player'));assert.equal(view(s,'god','world').divine.dp,501);assert.equal(view(s,'god','world').patronage.passive,1);assert.equal(view(s,'god','world').patronage.events,500);assert.equal(r.result.patronageAwards,undefined);assert.deepEqual(resolve(s,request,'player'),r);assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
 assert.equal(worldView(s,'gm').patronageAwards.feat.credits.god,500);assert.equal(worldView(s,'player','a').patronageAwards,undefined);
 commit(resolve(s,q('patronage','renounce'),'player'));commit(resolve(s,q('attempt','wait'),'player'));assert.equal(view(s,'god','world').divine.dp,501);
 // A real, non-repeatable professional achievement can support the
 // voluntarily recognised patron, without granting worship or power.
 commit(resolve(s,q('patronage','faith'),'player'));
 commit(gm('gm-register',{professions:{scribe:{skills:[],qualifications:[],levels:[{cp:0,title:'Scribe'}]}},targets:{record:{location:'yard',progress:0,profession:{kind:'work',profession:'scribe',minimumCP:0,cost:0,seconds:60,dc:1,cp:2,uses:1,requiresSkills:[],requiresQualifications:[],wage:1,fee:0,employer:'church',reputation:1}}},patronageAchievements:{record:{actor:'a',shares:{god:200}}}}));
 s.economy.balances.church=3;
 const work=q('work','record'),completed=commit(resolve(s,work,'player'));
 assert.equal(completed.result.success,true);assert.equal(s.actors.a.career.scribe.cp,2);assert.equal(s.economy.balances.a,1);
 assert.equal(s.divinities.god.dp,701);assert.equal(s.patronages.god.events,700);
 assert.deepEqual(resolve(s,work,'player'),completed);assert.equal(resolve(s,q('work','record'),'player').result.reason,'job-unavailable');
 assert.equal(worldView(s,'gm').patronageAwards.record.credits.god,200);assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
 // A resident can freely choose faith, remain neutral, or leave. Neither
 // institutional recognition nor a god's strategy grants worship.
 const follower=actor('Resident');follower.agency.relationships.god={trust:60,respect:30,affection:20,fear:0,resentment:0,loyalty:0,dependence:0,compatibility:30};
 commit(gm('gm-register',{actors:{follower}}));
 const neutral=structuredClone(s);neutral.actors.follower.agency.relationships={};
 assert.equal(resolve(neutral,q('npc-turn','follower','follower'),'world').result.status,'rejected');
 const contextualFaith=q('patronage','faith','follower');assert.equal(resolve(neutral,contextualFaith,'player').result.reason,'unauthorized');
 const willing=resolve(neutral,contextualFaith,'gm');assert.equal(willing.state.patronageFaith.follower,'god');validate(willing.state);assert.deepEqual(resolve(willing.state,contextualFaith,'gm'),willing);
 assert.equal(resolve(neutral,q('patronage','faith'),'gm').result.reason,'unauthorized');
 const departure={...q('patronage','renounce','follower'),expectedRevision:willing.state.revision,requestId:'contextual-renounce'};assert.equal(resolve(willing.state,departure,'gm').state.patronageFaith.follower,undefined);
 const faithRequest=q('npc-turn','follower','follower'),faithResult=commit(resolve(s,faithRequest,'world'));assert.equal(faithResult.result.npcAction.targetId,'faith');assert.equal(s.patronageFaith.follower,'god');assert.deepEqual(resolve(s,faithRequest,'world').result,faithResult.result);
 assert.equal(view(s,'god','world').patronage.rate.faith,2);assert.equal(s.organisations.church.members.follower,undefined);
 assert.equal(s.divinities.god.dp,701);
 s.actors.follower.agency.relationships.god.trust=-60;
 const departed=commit(resolve(s,q('npc-turn','follower','follower'),'world'));assert.equal(departed.result.npcAction.targetId,'renounce');assert.equal(s.patronageFaith.follower,undefined);assert.equal(view(s,'god','world').patronage.rate.faith,1);assert.equal(s.divinities.god.dp,701);
 assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});
