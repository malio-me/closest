import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view} from './engine.mjs';
const fresh=(discipline,region='asteria')=>createStartingWorld({campaignId:'field-expansion-'+discipline,playerName:'Mira',region,creation:{origin:'commoner',discipline}});
test('native field apparatus is registered without pre-granted power, proof, consent or expenditure',()=>{
 const s=fresh('runic');validate(s);
 for(const region of ['valedorn','asteria','dravaryn','lythria','elaris']){
  const p='wild-'+region,site=p+'-runic-emplacement',anchor=p+'-spatial-landmark';
  assert.equal(s.runicSites[site].pattern,'continental-field-ignition');
  assert.equal(s.runicArtifacts?.[site],undefined);
  assert.equal(s.dimensionalAnchors[anchor].location,s.targets[p+'-strike-a'].location);
  for(const k of ['rune','weave','fold','genesis'])assert.equal(s.targets[p+'-native-'+k].combat.opponent,s.targets[p+'-strike-a'].combat.opponent);
 }
 for(const region of ['valedorn','asteria','lythria'])assert.equal(s.mysticismSites['wild-'+region+'-sacred-site'].location,s.targets['wild-'+region+'-strike-a'].location);
 assert.equal(s.mysticismBlessings?.a,undefined);
 for(const [id,d] of Object.entries(s.divineDomains))if(s.targets[id+'-native-counter-magical']){const t=s.targets[id+'-native-counter-magical'];assert.equal(t.location,d.location);assert.equal(t.godhoodUse.mode,'anchor');assert.equal(t.combat.kind,'guard');}
});
test('an untrained Runic resident cannot use a field inscription or claim its proof',()=>{
 let s=fresh('runic');s.actors.a.attribute=100;
 const act=(intent,targetId,inputs)=>{const q={requestId:'field-'+s.revision+'-'+(targetId??intent),campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,...(inputs?{intent,inputs}:{actorId:'a',intent,targetId})},r=resolve(s,q,inputs?'gm':'player');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,inputs?'gm':'player').result,r.result);}return r.result;};
 const known=s.targets['wild-asteria-strike-a'].context.requiresKnowledge.filter(k=>!s.actors.a.knowledge.includes(k));if(known.length)assert.equal(act('gm-reveal',null,{actorId:'a',facts:known}).status,'committed');
 assert.equal(act('move','road-wild-asteria').status,'committed');
 assert.equal(act('attempt','wild-asteria-native-rune').status,'rejected');
 assert.equal(act('attempt','wild-asteria-field-rune-prove').status,'rejected');
 assert.equal(act('attempt','wild-asteria-native-genesis').status,'rejected');
 assert.equal(act('attempt','wild-asteria-native-sacred').status,'rejected');
 assert.equal(view(s,'a','player').combatOptions.find(x=>x.targetId==='wild-asteria-native-rune').ready,false);
});
