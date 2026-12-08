import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view,nativeProgressionOptions} from './engine.mjs';
import {prepareArcane,applyArcane} from './arcane.mjs';
import {nativeLesson,prepareNativeMentorship,mentorships,nativeTeachingQuality,nativeTransmissionPriority} from './professions.mjs';
test('native mentorship consumes one accepted lesson and multiplies actual paid comprehension, not proof',()=>{
 let s=createStartingWorld({campaignId:'native-mentorship',playerName:'Mira',region:'asteria',creation:{origin:'commoner',discipline:'arcane'},progressionDifficulty:'high'});
 const a='a',source=s.targets['asteria-arcane-essence'],b=Object.keys(s.arcane).find(id=>id!==a&&s.actors[id].agency&&s.actors[id].location===source.location);
 assert.ok(b);const l=s.arcaneLaws[source.arcane.law],subject=source.arcane.subject;
 // Isolate teacher's completed comprehension, not a fabricated player result.
 s.actors[a].location=source.location;s.actors[a].attribute=100;
 for(const id of [a,b]){const m=s.arcane[id];if(m.circle<0){const p=prepareArcane(s,{actorId:id},s.targets['asteria-arcane-ignite']);assert.equal(p.reason,undefined);applyArcane(s,{actorId:id},p,true);}}
 const target='native-lesson-test',t=s.targets[target]={location:source.location,progress:0,arcane:{...source.arcane}};
 assert.equal(nativeLesson(s,a,b,t),null);
 s.arcane[b].study[subject]=l.principles[subject].study;
 const fact=Object.keys(s.world.facts).find(k=>s.world.facts[k].kind==='fact'&&s.world.entities[s.world.facts[k].entityId]?.kind==='person'&&s.world.entities[s.world.facts[k].entityId].links.some(x=>x.kind==='actor'&&x.id===b));
 assert.ok(fact);if(!s.actors[a].knowledge.includes(fact))s.actors[a].knowledge.push(fact);
 const known=view(s,a,'player'),option=known.mentorshipOptions?.find(x=>x.targetId===target&&x.mentor===b);
 assert.ok(option);assert.equal(option.factor,3);validate(s);
 const req=(intent,targetId,inputs)=>({requestId:'native-lesson-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:a,intent,targetId,...(inputs?{inputs}:{})});
 const declined=resolve(s,req('interact',option.conversationTarget,{purpose:'request-mentorship',utterance:'Will you teach this principle?',target,npcDecision:false}),'gm');
 assert.equal(declined.result.social?.outcome,'declined');assert.equal(mentorships(declined.state,a).length,0);
 const accepted=resolve(s,req('interact',option.conversationTarget,{purpose:'request-mentorship',utterance:'Will you teach this principle?',target,npcDecision:true}),'gm');
 assert.equal(accepted.result.status,'committed',JSON.stringify(accepted.result));assert.equal(accepted.result.social?.mentorship?.native,true);s=accepted.state;
 const plain=prepareArcane(s,{actorId:a},t),away=structuredClone(s);away.actors[b].location='away';assert.equal(prepareNativeMentorship(away,{actorId:a,targetId:target},t,{arcane:plain}).reason,'mentorship-unavailable');
 // A student can bring an actual owned ordinary material to the agreed
 // lesson, or study alone. Neither consumes the same agreement twice.
 s.goods.stocks[a]['lucent-quartz']=1;
 const material='lucent-quartz',lessonId=accepted.result.social.mentorship.id;
 const options=nativeProgressionOptions(s,a,'player'),combined=options.find(x=>x.trainingMentorship?.id===lessonId&&x.cultivationAid?.item===material);
 assert.ok(combined);assert.ok(options.some(x=>x.cultivationAid?.item===material&&!x.trainingMentorship));
 const combinedReq=req('cultivate-arcane',combined.targetId),taught=resolve(s,combinedReq,'player');
 assert.equal(taught.result.status,'committed',JSON.stringify(taught.result));assert.equal(taught.result.success,true);
 assert.equal(taught.result.trainingMentorship.id,lessonId);assert.equal(taught.result.cultivationAid.item,material);
 assert.equal(taught.state.arcane[a].study[subject],Math.min(l.principles[subject].study,plain.gain*3*taught.result.cultivationAid.factor));
 assert.equal(taught.state.actors[a].mana,s.actors[a].mana-plain.action.cost);
 assert.equal(taught.state.goods.stocks[a][material],undefined);assert.equal(mentorships(taught.state,a)[0].status,'completed');
 assert.deepEqual(resolve(taught.state,combinedReq,'player'),taught);validate(taught.state);
 const changed={...t,arcane:{...t.arcane,seconds:t.arcane.seconds+1},cultivationAid:{kind:'material',item:material,lesson:lessonId}};
 assert.equal(prepareNativeMentorship(s,{actorId:a,targetId:'changed'},changed,{arcane:prepareArcane(s,{actorId:a},changed)}).reason,'mentorship-capability');
 assert.equal(prepareNativeMentorship(taught.state,{actorId:a,targetId:target},{...t,cultivationAid:{kind:'material',item:material,lesson:lessonId}},{arcane:plain}).reason,'mentorship-unavailable');
 const mana=s.actors[a].mana,teacherStudy=s.arcane[b].study[subject],request=req('cultivate-arcane',target),out=resolve(s,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(out.result.trainingMentorship.id,accepted.result.social.mentorship.id);assert.equal(out.result.trainingEnvironment.factor,3);
 assert.equal(out.state.arcane[a].study[subject],Math.min(l.principles[subject].study,plain.gain*3));assert.equal(out.state.actors[a].mana,mana-plain.action.cost);assert.equal(out.state.arcane[b].study[subject],teacherStudy);assert.equal(out.state.arcane[a].circle,0);assert.equal(mentorships(out.state,a)[0].status,'completed');assert.deepEqual(resolve(out.state,request,'player'),out);validate(out.state);
});

test('known senior household and institutional membership affects method-offer willingness without creating a transfer',()=>{
 // A narrow policy fixture: no manufactured offer, native evidence or
 // state changes. The existing formula-share planner still owns proofs,
 // exact manual knowledge, locality, disclosure and recipient reading.
 const teacher={location:'hall',living:{health:{hp:10}},knowledge:['fact-hall'],agency:{personality:{compassion:55,diligence:60},relationships:{student:{trust:25,resentment:0,fear:0}}}};
 const student={location:'hall',living:{health:{hp:10}},knowledge:['fact-hall']};
 const s={actors:{teacher,student},arcane:{teacher:{law:'law'},student:{law:'law'}},arcaneLaws:{law:{groupedAptitude:true}},organisations:{hall:{entryFact:'fact-hall',roles:{master:{rank:3},member:{rank:1}},members:{teacher:{role:'master'},student:{role:'member'}},academy:{}}},world:{entities:{hall:{kind:'academy'}}}};
 const before=structuredClone(s);
 assert.equal(nativeTeachingQuality(s,'student','teacher').factor,4);assert.equal(nativeTransmissionPriority(s,'teacher','student','arcane'),74);assert.deepEqual(s,before);
 delete s.organisations.hall.academy;s.world.entities.hall.kind='noble-house';teacher.agency.relationships.student.trust=10;
 assert.equal(nativeTeachingQuality(s,'student','teacher').factor,5);assert.equal(nativeTransmissionPriority(s,'teacher','student','arcane'),78);
 student.knowledge=[];assert.equal(nativeTransmissionPriority(s,'teacher','student','arcane'),0);student.knowledge=['fact-hall'];
 teacher.agency.relationships.student.resentment=21;assert.equal(nativeTransmissionPriority(s,'teacher','student','arcane'),0);teacher.agency.relationships.student.resentment=0;
 delete s.arcaneLaws.law.groupedAptitude;assert.equal(nativeTransmissionPriority(s,'teacher','student','arcane'),0);
 teacher.agency.personality.compassion=65;teacher.agency.relationships.student.trust=40;assert.equal(nativeTransmissionPriority(s,'teacher','student','arcane'),70);
 student.location='elsewhere';assert.equal(nativeTransmissionPriority(s,'teacher','student','arcane'),0);
});
