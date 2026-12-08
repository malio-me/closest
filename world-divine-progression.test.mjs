import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {validate,view,resolve,nativeProgressionOptions} from './engine.mjs';
import {prepareMysticism,applyMysticism,validateMysticismTarget,historicalMysticism} from './mysticism.mjs';
import {prepareGodhood,applyGodhood,validateGodhoodTarget,divineReferenceDEU} from './godhood.mjs';
test('high divine laws require distinct funded preparation before any first attainment',()=>{
 const s=createStartingWorld({campaignId:'high-sacred',playerName:'Mira',region:'valedorn',creation:{origin:'commoner'},progressionDifficulty:'high'});
 const a='power-hearth-worker',g='deity-hearth',l=s.mysticismLaws['foundation-mysticism'],d=s.divineFirmamentLaws['foundation-godhood'];
 assert.equal(l.liturgyRequirements.length,18);assert.equal(d.alignmentRequirements.length,16);
 assert.equal(l.liturgyRequirements[0],1800);assert.equal(d.alignmentRequirements[0],2400);
 assert.ok(l.liturgyRequirements[17]>l.liturgyRequirements[0]*100);assert.ok(d.alignmentRequirements[15]>d.alignmentRequirements[0]*100);
 const study=s.targets['hearth-study-liturgy'],petition=s.targets['hearth-petition-communion'];
 assert.equal(prepareMysticism(s,{actorId:a},petition).reason,'sacred-liturgy');
 validateMysticismTarget(s,study);
 const p=prepareMysticism(s,{actorId:a},study);assert.equal(p.reason,undefined);assert.ok(p.gain>0&&p.gain<1800);
 const mana=s.actors[a].mana;s.actors[a].mana-=p.action.cost;s.time+=p.action.seconds;
 applyMysticism(s,{actorId:a},p,true);assert.equal(s.actors[a].mana,mana-12);
 assert.equal(view(s,a,s.actors[a].controller).mysticism.liturgy.current,p.gain);assert.equal(s.mysticism[a].proofs.length,0);
 assert.equal(s.mysticismRequests?.[a],undefined);
 const draw=s.targets['hearth-draw'],drawPlan=prepareGodhood(s,{actorId:g},draw);
 assert.equal(drawPlan.reason,undefined);const before=s.divineEssenceSources['essence-hearth'].remaining;
 applyGodhood(s,{actorId:g},drawPlan,true);assert.equal(before-s.divineEssenceSources['essence-hearth'].remaining,drawPlan.gain);
 assert.equal(prepareGodhood(s,{actorId:g},s.targets['hearth-ignite']).reason,'firmament-alignment');
 const align=s.targets['hearth-align'];validateGodhoodTarget(s,align);
 const q=prepareGodhood(s,{actorId:g},align);assert.equal(q.reason,undefined);assert.ok(q.deu>0&&q.gain>0&&q.gain<2400);
 const reserve=s.divineFirmaments[g].deu;applyGodhood(s,{actorId:g},q,true);
 assert.equal(s.divineFirmaments[g].deu,reserve-q.deu);
 assert.equal(s.divineFirmaments[g].alignment[0],q.gain);assert.equal(s.divineFirmaments[g].proofs.length,0);
 assert.equal(divineReferenceDEU[0],10000);validate(s);
});

test('ordinary sacred progression discovers an eligible actual vessel proof only after independent patron assent',()=>{
 let s=createStartingWorld({campaignId:'sacred-local-vessel',playerName:'Mira',region:'valedorn',creation:{origin:'commoner',discipline:'mysticism',nativeHistory:'experienced'}});
 const a='a',g='deity-hearth',site='sacred-site-hearth',m=s.mysticism[a],l=s.mysticismLaws[m.law],id='hearth-pilgrim-vessel',petition='hearth-pilgrim-petition-vessel';
 // Historical fourth Consecration is a declared fixture, not earned by
 // the test. No currently approved petition or vessel is inherited.
 Object.assign(m,historicalMysticism(s,a,{consecration:4,site,charge:l.capacity}));
 delete s.mysticismRequests?.[a];delete s.mysticismBlessings?.[a];s.actors.a.attribute=100;
 validate(s);
 const options=()=>nativeProgressionOptions(s,a,'player');
 assert.ok(options().some(o=>o.targetId===petition&&o.purpose==='vessel'));
 assert.ok(!options().some(o=>o.targetId===id));
 const step=targetId=>{const out=resolve(s,{requestId:'sacred-vessel-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:a,intent:'cultivate-mysticism',targetId},'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);s=out.state;};
 step(petition);assert.equal(s.mysticismRequests[a].status,'pending');assert.ok(!options().some(o=>o.targetId===id));
 // Exercise the patron's distinct native response owner, without
 // conflating it with the petitioner's action or asserting NPC selection.
 const answer=s.targets['hearth-answer-player'],reply=prepareMysticism(s,{actorId:g},answer);assert.equal(reply.reason,undefined);s.time+=reply.action.seconds;applyMysticism(s,{actorId:g},reply,true);
 const option=options().find(o=>o.targetId===id);assert.ok(option);assert.equal(option.site,site);
 const cost=option.expenditure.find(x=>x.resource==='sacred-charge').amount,before=s.mysticism[a].charge;
 step(id);assert.equal(s.mysticism[a].proofs.length,5);assert.equal(s.mysticism[a].charge,before-cost);assert.ok(!options().some(o=>o.targetId===id));validate(s);
});
