import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,resolveWithinTime,validate,view} from './engine.mjs';
import {prepareGodhood} from './godhood.mjs';

const make=(discipline,region)=>createStartingWorld({campaignId:'sustained-recovery-'+discipline,playerName:'Mira',region,creation:{origin:'commoner',discipline},progressionDifficulty:'high'});
function action(s,intent,targetId,actorId='a',sessions){
 const q={requestId:'recovery-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId,intent,targetId,...(sessions?{inputs:{sustainedSessions:sessions}}:{})};
 return sessions?resolveWithinTime(s,q,s.actors[actorId].controller,s.time+3600,true):resolve(s,q,s.actors[actorId].controller);
}
function step(s,intent,targetId,actorId='a'){
 const r=action(s,intent,targetId,actorId);
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);return r.state;
}
test('high Soul replenishment is bounded by native capacity and pays actual elapsed time',()=>{
 let s=make('soul','elaris');s.actors.a.attribute=100;
 s=step(s,'cultivate-soul','elaris-soul-awaken');
 const m=s.souls.a,capacity=view(s,'a','player').soul.capacity,initial=m.su;
 const r=action(s,'cultivate-soul','elaris-soul-meditate','a',20);
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));
 const count=r.result.sustained.sessions;
 assert.ok(count>0&&count<=20);
 assert.equal(r.result.elapsed,count*s.targets['elaris-soul-meditate'].soul.seconds);
 assert.ok(r.state.souls.a.su>initial&&r.state.souls.a.su<=capacity);
 let ordinary=s;for(let i=0;i<count;i++)ordinary=step(ordinary,'cultivate-soul','elaris-soul-meditate');
 assert.equal(r.state.souls.a.su,ordinary.souls.a.su);
 assert.deepEqual(r.state.souls.a.proofs,s.souls.a.proofs);validate(r.state);
});
test('a fresh divine Firmament cannot draw beyond a shared finite source or its own capacity',()=>{
 const s=make('martial','valedorn'),a='deity-hearth',id='hearth-draw',source=s.divineEssenceSources['essence-hearth'];
 // A small disclosed remaining deposit, and a small ordinary draw action.
 // No attained rank, essence balance or advancement proof is seeded.
 source.remaining=250;s.targets[id].godhood.amount=100;s.actors[a].attribute=100;
 const p=prepareGodhood(s,{actorId:a},s.targets[id]);assert.equal(p.gain,100);
 assert.equal(action(s,'cultivate-godhood',id,a,10).result.reason,'npc-autonomous');
 // Isolate the same unawakened character as a test-only controlled actor.
 // No change to autonomy rules or a live world.
 delete s.actors[a].agency;s.actors[a].controller='test-divine';
 const initial=s.divineFirmaments[a].deu,r=action(s,'cultivate-godhood',id,a,10);
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));
 assert.equal(r.result.sustained.sessions,3);assert.equal(r.result.sustained.stop,'source-exhausted');
 assert.equal(r.result.elapsed,90);assert.equal(r.state.divineEssenceSources['essence-hearth'].remaining,0);
 assert.equal(r.state.divineFirmaments[a].deu-initial,250);assert.equal(r.state.divineFirmaments[a].proofs.length,0);
 assert.equal(action(r.state,'cultivate-godhood',id,a).result.status,'rejected');validate(r.state);
});
test('Genesis replenishment aggregates the actual metabolic and strain cost of every session',()=>{
 let s=make('transmutation','elaris');s.actors.a.attribute=100;
 s=step(s,'attempt','genesis-perceive');s=step(s,'buy','buy-genesis-nutrient-fruit');s=step(s,'cultivate-transmutation','genesis-nourish');
 const m=s.transmutation.a,r=action(s,'cultivate-transmutation','genesis-charge','a',10);
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));const count=r.result.sustained.sessions;
 let ordinary=s;for(let i=0;i<count;i++)ordinary=step(ordinary,'cultivate-transmutation','genesis-charge');
 for(const k of ['gcu','metabolic','strain'])assert.equal(r.state.transmutation.a[k],ordinary.transmutation.a[k],k);
 assert.equal(r.state.actors.a.mana,ordinary.actors.a.mana);
 assert.ok(r.state.transmutation.a.gcu>m.gcu);assert.deepEqual(r.state.transmutation.a.proofs,m.proofs);validate(r.state);
});
