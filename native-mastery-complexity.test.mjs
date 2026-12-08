import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {spellPracticeRequired} from './arcane.mjs';
import {patternPracticeRequired} from './runic-refinement.mjs';
test('complex native formulae and patterns require escalating mastery in high difficulty only',()=>{
 const make=progressionDifficulty=>createStartingWorld({campaignId:'mastery-'+progressionDifficulty,playerName:'Mira',region:'asteria',creation:{origin:'commoner',discipline:'arcane'},progressionDifficulty});
 const high=make('high'),standard=make('standard'),a=high.arcaneLaws['foundation-arcane'],r=high.runicLaws['foundation-runic'];
 const basic=high.arcaneSpells['academy-flame-lance'],apex=high.arcaneSpells['academy-circuit-20'];
 assert.equal(spellPracticeRequired(a,basic),a.mastery);
 assert.ok(spellPracticeRequired(a,apex)>a.mastery*100);
 assert.equal(spellPracticeRequired(standard.arcaneLaws['foundation-arcane'],apex),standard.arcaneLaws['foundation-arcane'].mastery);
 const first=high.runicPatterns['continental-warm-pattern-1'],later=high.runicPatterns['continental-warm-pattern-5'];
 assert.equal(patternPracticeRequired(r,first),r.mastery);
 assert.ok(patternPracticeRequired(r,later)>r.mastery*4);
 assert.equal(patternPracticeRequired(standard.runicLaws['foundation-runic'],later),standard.runicLaws['foundation-runic'].mastery);
});
