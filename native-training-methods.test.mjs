import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {prepareSponsoredTraining,sponsoredTrainingUntil} from './academy-sponsorship.mjs';
import {validate} from './engine.mjs';
test('new high-workload academies author distinct honours and funded training without giving access',()=>{
 const make=progressionDifficulty=>createStartingWorld({campaignId:'methods-'+progressionDifficulty,playerName:'Mira',region:'asteria',creation:{origin:'commoner',discipline:'arcane'},progressionDifficulty});
 const h=make('high'),s=make('standard');
 assert.equal(h.targets['asteria-honours-arcane'].arcane.effort,6);
 assert.equal(s.targets['asteria-honours-arcane'].arcane.effort,3);
 assert.equal(h.targets['asteria-honours-runic'].runic.effort,4);
 assert.equal(s.targets['asteria-honours-runic'].runic.effort,undefined);
 assert.equal(h.targets['asteria-patron-training'].arcane.effort,12);
 assert.equal(h.targets['asteria-patron-runic-training'].runic.effort,8);
 for(const k of ['asteria-patron-training','asteria-patron-runic-training']){
  const t=h.targets[k];assert.equal(sponsoredTrainingUntil(h,'a',t),null);
  assert.equal(prepareSponsoredTraining(h,'a',t,t.arcane?.seconds??t.runic.seconds).reason,'sponsorship-access');
 }
 assert.equal(s.targets['asteria-patron-runic-training'],undefined);
 validate(h);validate(s);
});
