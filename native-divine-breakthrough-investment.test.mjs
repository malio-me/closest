import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {validate,view} from './engine.mjs';
import {prepareMysticism,applyMysticism,historicalMysticism} from './mysticism.mjs';
import {prepareGodhood,applyGodhood,historicalGodhood} from './godhood.mjs';
import {divineOpeningCost} from './godhood-identity.mjs';
import {firmamentOpeningInvestment} from './godhood-refinement.mjs';
const make=progressionDifficulty=>createStartingWorld({campaignId:'sacred-investment-'+progressionDifficulty,playerName:'Mira',region:'valedorn',creation:{origin:'commoner'},progressionDifficulty});
const a='power-hearth-worker',g='deity-hearth';
test('sacred breakthrough charge is paid from the personal vessel, not from consent, and repeated rites retain normal cost',()=>{
 const s=make('high'),m=s.mysticism[a],l=s.mysticismLaws[m.law],site=s.targets['hearth-benediction'].mysticism.site;
 Object.assign(m,historicalMysticism(s,a,{consecration:2,site}));
 m.liturgy.push(l.liturgyRequirements[2]);
 const v=view(s,a,s.actors[a].controller).mysticism,minimum=v.breakthroughCharge.minimum;
 assert.ok(minimum>4&&minimum<=v.charge.capacity);
 const t=s.targets['hearth-benediction'],q={actorId:a};
 m.charge=minimum;assert.equal(prepareMysticism(s,q,t).reason,'mysticism-capability');
 const petition=s.targets['hearth-petition-benediction'],p=prepareMysticism(s,q,petition);
 assert.equal(p.reason,undefined);s.actors[a].mana-=p.action.cost;s.time+=p.action.seconds;applyMysticism(s,q,p,true);
 const answer={location:s.actors[g].location,progress:0,mysticism:{law:m.law,kind:'answer',site,subject:a,seconds:1,dc:1}},reply=prepareMysticism(s,{actorId:g},answer);
 assert.equal(reply.reason,undefined);s.time+=reply.action.seconds;applyMysticism(s,{actorId:g},reply,true);
 m.charge=minimum-1;assert.equal(prepareMysticism(s,q,t).reason,'mysticism-charge');
 m.charge=minimum;const attempt=prepareMysticism(s,q,t);assert.equal(attempt.charge,minimum);
 s.time+=attempt.action.seconds;applyMysticism(s,q,attempt,false);assert.equal(m.charge,0);assert.equal(m.proofs.length,2);
 m.charge=minimum;const retry=prepareMysticism(s,q,t);assert.equal(retry.reason,undefined);
 s.time+=retry.action.seconds;applyMysticism(s,q,retry,true);assert.equal(m.charge,0);assert.equal(m.proofs.length,3);validate(s);
 // A fresh petition and ordinary benediction is not the intercession proof.
 s.mysticismBlessings[a].status='spent';
 const next=prepareMysticism(s,q,petition);assert.equal(next.reason,undefined);s.time+=next.action.seconds;applyMysticism(s,q,next,true);
 const assent=prepareMysticism(s,{actorId:g},answer);assert.equal(assent.reason,undefined);s.time+=assent.action.seconds;applyMysticism(s,{actorId:g},assent,true);
 m.charge=4;assert.equal(prepareMysticism(s,q,t).charge,4);validate(s);
});
test('high Firmament construction uses the same paid native opening in single and independent batch paths',()=>{
 for(const difficulty of ['standard','high']){
  const s=make(difficulty),m=s.divineFirmaments[g],l=s.divineFirmamentLaws[m.law],q={actorId:g};
  Object.assign(m,historicalGodhood(s,g,{rank:1,deu:1000}));
  const batch={location:s.actors[g].location,progress:0,godhood:{law:m.law,kind:'open-firmament-batch',positions:['axis-identity','axis-essence'],seconds:30,dc:1}};
  const separate=structuredClone(s),before=separate.divineFirmaments[g].deu,combined=prepareGodhood(separate,q,batch);
  assert.equal(combined.reason,undefined);
  assert.equal(combined.deu,2*divineOpeningCost(s,g,m,firmamentOpeningInvestment(l,1,100)));
  separate.time+=combined.action.seconds;applyGodhood(separate,q,combined,true);
  assert.equal(separate.divineFirmaments[g].deu,before-combined.deu);
  assert.ok(batch.godhood.positions.every(k=>separate.divineFirmaments[g].open.includes(k)));
  validate(separate);
  const t=s.targets['hearth-open-axis-identity'];
  const expected=divineOpeningCost(s,g,m,firmamentOpeningInvestment(l,1,100));
  assert.equal(expected,difficulty==='high'?200:100);
  m.deu=expected-1;assert.equal(prepareGodhood(s,q,t).reason,'divine-essence');
  m.deu=1000;const p=prepareGodhood(s,q,t);assert.equal(p.deu,expected);
  s.time+=p.action.seconds;applyGodhood(s,q,p,true);assert.equal(m.deu,1000-expected);assert.ok(m.open.includes('axis-identity'));assert.equal(m.proofs.length,1);validate(s);
  if(difficulty==='high'){
   assert.equal(view(s,g,s.actors[g].controller).godhood.nextConstruction.multiplier,2);
   assert.equal(firmamentOpeningInvestment(l,12,1000000),5000000);
  }else assert.equal(l.openingMultipliers,undefined);
 }
});

import {mysticismAscension} from './mysticism-refinement.mjs';
test('high sacred preparation improves through earned vessel circulation without granting a rite',()=>{
 const s=make('high'),m=s.mysticism[a],l=s.mysticismLaws[m.law],site=s.targets['hearth-benediction'].mysticism.site;
 Object.assign(m,historicalMysticism(s,a,{consecration:6,site}));validate(s);
 const t=s.targets['hearth-study-liturgy'],q={actorId:a},p=prepareMysticism(s,q,t),baseline=structuredClone(s);delete baseline.embodiedAscension;
 const ordinary=prepareMysticism(baseline,q,t),factor=Math.floor(Math.sqrt(mysticismAscension(s,l,m)));
 assert.ok(factor>1);assert.equal(p.reason,undefined);assert.equal(p.gain,ordinary.gain*factor);assert.equal(p.action.cost,ordinary.action.cost);assert.equal(p.action.seconds,ordinary.action.seconds);
 const mana=s.actors[a].mana;s.actors[a].mana-=p.action.cost;s.time+=p.action.seconds;applyMysticism(s,q,p,true);
 assert.equal(s.actors[a].mana,mana-p.action.cost);assert.equal(m.liturgy[6],p.gain);assert.equal(m.proofs.length,6);assert.equal(s.mysticismRequests?.[a],undefined);validate(s);
});
