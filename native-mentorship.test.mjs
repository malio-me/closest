import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view} from './engine.mjs';
import {prepareArcane,applyArcane} from './arcane.mjs';
import {nativeLesson,prepareNativeMentorship,mentorships} from './professions.mjs';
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
 const mana=s.actors[a].mana,teacherStudy=s.arcane[b].study[subject],request=req('cultivate-arcane',target),out=resolve(s,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(out.result.trainingMentorship.id,accepted.result.social.mentorship.id);assert.equal(out.result.trainingEnvironment.factor,3);
 assert.equal(out.state.arcane[a].study[subject],Math.min(l.principles[subject].study,plain.gain*3));assert.equal(out.state.actors[a].mana,mana-plain.action.cost);assert.equal(out.state.arcane[b].study[subject],teacherStudy);assert.equal(out.state.arcane[a].circle,0);assert.equal(mentorships(out.state,a)[0].status,'completed');assert.deepEqual(resolve(out.state,request,'player'),out);validate(out.state);
});
