import {test} from 'node:test';
import assert from 'node:assert/strict';
import {groupedAptitudeGrade} from './aptitude-profiles.mjs';
import {createStartingWorld} from './starting-world.mjs';
import {validate} from './engine.mjs';
import {martialWorldLaw} from './world-martial-law.mjs';
const grades=['F','E','D','C','B','A','S','SS'];
test('related focus grades never penalize ordinary or exceptional practitioners',()=>{
 const clusters=[[0,1],[1,2],[3,4]];
 for(let b=0;b<8;b++)for(let focus=0;focus<5;focus++)for(let i=0;i<5;i++){
  const actual=grades.indexOf(groupedAptitudeGrade(grades,b,i,focus,clusters));
  assert.ok(actual>=b&&actual<8);
  if(i===focus)assert.equal(actual,Math.min(7,b+(b>=4?2:1)));
  else if(clusters.some(g=>g.includes(i)&&g.includes(focus)))assert.equal(actual,Math.min(7,b+1));
  else assert.equal(actual,b);
 }
});
test('new high world stores coherent family profiles and validates, standard world retains old generation',()=>{
 const make=progressionDifficulty=>createStartingWorld({campaignId:'clustered-'+progressionDifficulty,playerName:'Mira',region:'asteria',creation:{origin:'commoner',discipline:'arcane'},progressionDifficulty});
 const high=make('high'),standard=make('standard');
 const registries=['martialLaws','soulLaws','arcaneLaws','runicLaws','dimensionalLaws','transmutationLaws','covenantLaws','mysticismLaws','divineFirmamentLaws'];
 const keys=[martialWorldLaw,'foundation-soul','foundation-arcane','foundation-runic','foundation-dimensional','foundation-transmutation','foundation-covenant','foundation-mysticism','foundation-godhood'];
 for(let i=0;i<registries.length;i++){assert.equal(high[registries[i]][keys[i]].groupedAptitude,true);assert.equal(standard[registries[i]][keys[i]].groupedAptitude,undefined);}
 const systems=['martial','soul','arcane','runic','dimensional','transmutation','covenant','mysticism','godhood'];
 const seen=new Set();
 for(const actor of Object.values(high.actors)){
  const potential=actor.living?.development?.potential??[];
  for(const system of systems){
   const base=potential.find(p=>p.disciplines.includes(system));if(!base)continue;
   const families=potential.filter(p=>p.group.startsWith((system==='transmutation'?'genesis':system)+'-')&&p.disciplines.length===1&&p.disciplines[0]===p.group);
   if(!families.length)continue;
   seen.add(system);for(const p of families)assert.ok(grades.indexOf(p.profile)>=grades.indexOf(base.profile),system+': '+p.group);
  }
 }
 assert.ok(seen.has('arcane')&&seen.has('godhood')&&seen.has('mysticism'));
 validate(high);validate(standard);
 const corrupt=structuredClone(high),p=corrupt.actors.a.living.development.potential.find(p=>p.group==='arcane-comprehension');
 assert.ok(p);p.profile='invalid';assert.throws(()=>validate(corrupt));
});
