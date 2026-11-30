import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view} from './engine.mjs';
import {prepareCreation} from './material-creation.mjs';
import {nativeCreationReady} from './creation-convergence.mjs';
const fresh=(region='asteria')=>createStartingWorld({campaignId:'living-arts',playerName:'Mira',region});
function harness(s){return {get state(){return s;},act(intent,targetId){const q={requestId:'field-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId};const r=resolve(s,q,'player');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'player').result,r.result);}return r.result;}};}
test('portable medicine uses actual inventory at the actor location, and unrelated workshop actions remain local',()=>{
 const h=harness(fresh('dravaryn'));h.state.goods.stocks.a['moonleaf-draught']=1;h.state.actors.a.living.health.hp-=12;
 assert.equal(h.act('craft','brew-moonleaf').reason,'access');assert.ok(view(h.state,'a','player').portableItems.some(x=>x.target==='use-moonleaf-draught'));
 const r=h.act('treat','use-moonleaf-draught');assert.equal(r.health.hpDelta,12);assert.equal(r.health.medicineConsumed.item,'moonleaf-draught');assert.equal(h.state.goods.stocks.a['moonleaf-draught'],undefined);assert.equal(h.act('treat','use-moonleaf-draught').reason,'medicine-stock');
 const bad=structuredClone(h.state);bad.targets['road-wild-dravaryn'].portableItem=true;assert.throws(()=>validate(bad),/portable item/);
});
test('remedy removes one matching persistent injury and not unrelated blocked movement',()=>{
 const h=harness(fresh('dravaryn'));h.state.goods.stocks.a['stonebreak-elixir']=1;h.state.actors.a.living.health.injuries=[{id:'fracture',site:'legs',description:'Broken leg',blocks:['walk']}];
 assert.equal(h.act('treat','use-stonebreak-elixir').reason,'injury-absent');assert.equal(h.state.goods.stocks.a['stonebreak-elixir'],1);
 h.state.actors.a.living.health.injuries.push({id:'petrified',site:'legs',description:'Stone-stiffened joints',blocks:['walk']});
 const r=h.act('treat','use-stonebreak-elixir');assert.equal(r.health.treatedInjury,'petrified');assert.deepEqual(h.state.actors.a.living.health.injuries.map(x=>x.id),['fracture']);assert.equal(h.state.goods.stocks.a['stonebreak-elixir'],undefined);
});
test('equipment fitting and repair follow the crafted item but cannot manufacture or repair without actual stock and tools',()=>{
 const s=fresh(),h=harness(s);s.actors.a.attribute=100;s.actors.a.career={smithing:{cp:8,skills:['forging'],qualifications:['beast-forging'],mastery:{forging:35},reputation:0}};
 Object.assign(s.goods.stocks.a,{'tideclaw-shell':1,'forge-backing':2,'hunt-smith-tools':1});
 const r=h.act('craft','craft-beast-shell-plate'),item=r.inventory.creation.item;
 assert.equal(h.act('move','road-asteria-valedorn').status,'committed');assert.equal(h.act('equip','equip-'+item).inventory.equipment.item,item);
 const before=view(h.state,'a','player').equipment.armor.integrity.maximum;assert.equal(h.act('repair','repair-'+item).reason,'repair-unneeded');h.state.goods.wear={[item]:1};
 assert.equal(h.act('repair','repair-'+item).inventory.repair.restored,1);assert.equal(view(h.state,'a','player').equipment.armor.integrity.remaining,before);assert.equal(h.state.goods.stocks.a['forge-backing'],undefined);
 assert.equal(h.act('unequip','unequip-'+item).status,'committed');
});
test('native focus design requires a proven real spell, and generic equipment does not replace cultivation',()=>{
 const s=fresh(),h=harness(s);s.actors.a.attribute=100;s.actors.a.career={smithing:{cp:12,skills:['forging','enchantment'],qualifications:['beast-forging','resonant-forging'],mastery:{forging:50,enchantment:50},reputation:0}};Object.assign(s.goods.stocks.a,{'glasswing-scale':1,'forge-backing':1,'hunt-smith-tools':1});
 const d=s.goods.recipes['glasswing-flame-focus'].creation;assert.equal(d.equipment.system,'arcane');assert.equal(nativeCreationReady(s,'a',d),false);assert.equal(h.act('craft','craft-glasswing-flame-focus').reason,'creation-native-capability');
 assert.equal(s.targets['cinderwake-flame-focus'].arcaneUse.spell,'academy-flame-lance');assert.equal(s.targets['cinderwake-flame-focus'].combat.scaling,'native');assert.equal(s.targets['cinderwake-prismatic-release'].combat.weaponPower,true);
 assert.equal(s.goods.recipes['mirrorweave-ward'].creation.equipment.channel,'magical');assert.equal(s.goods.recipes['heartwood-vestment'].creation.equipment.channel,'spiritual');
});

test('a real Academy spell proof enables native-focus manufacture and paid combat release',()=>{
 const s=createStartingWorld({campaignId:'native-relic-proof',playerName:'Mira',region:'asteria',creation:{origin:'commoner',discipline:'arcane'}});
 // Fixture inputs are ordinary tools and ingredients and prior professional
 // mastery, not a pre-granted spell or created equipment.
 s.actors.a.attribute=100;
 s.actors.a.career={scholarship:{cp:20,skills:['research'],qualifications:[],mastery:{research:45},reputation:0},smithing:{cp:12,skills:['forging','enchantment'],qualifications:['beast-forging','resonant-forging'],mastery:{forging:50,enchantment:50},reputation:0}};
 Object.assign(s.goods.stocks.a,{'glasswing-scale':1,'forge-backing':1,'hunt-smith-tools':1});
 const h=harness(s),step=(id)=>{const r=h.act('cultivate-arcane','asteria-arcane-'+id);assert.equal(r.success,true,JSON.stringify(r));return r;};
 assert.equal(h.act('move','road-asteria-academy').status,'committed');assert.equal(h.act('join','join-asteria-academy').status,'committed');
 step('ignite');
 for(let i=0;i<4&&(h.state.arcane.a.study.flame??0)<4;i++)step('essence');
 for(let i=0;i<4&&(h.state.arcane.a.study.lance??0)<4;i++)step('form');
 step('weave');
 for(let i=0;i<6&&h.state.arcane.a.spells['academy-flame-lance'].practice<6;i++)step('practice');
 step('prove');assert.equal(h.state.arcane.a.spells['academy-flame-lance'].proven,true);
 assert.equal(h.act('move','road-asteria-academy-return').status,'committed');
 const r=h.act('craft','craft-glasswing-flame-focus');assert.equal(r.success,true,JSON.stringify(r));const item=r.inventory.creation.item;
 assert.equal(h.act('study','study-glasswing-flame-focus').status,'rejected');
 assert.equal(h.act('attempt','study-glasswing-flame-focus').success,true);
 assert.equal(h.act('equip','equip-'+item).status,'committed');
 assert.equal(h.act('move','road-asteria-valedorn').status,'committed');assert.equal(h.act('move','road-valedorn-dravaryn').status,'committed');assert.equal(h.act('attempt','notice-cinderwake').success,true);assert.equal(h.act('move','road-cinderwake').status,'committed');
 const before=h.state.actors.a.mana,hit=h.act('attempt','cinderwake-prismatic-release');
 assert.equal(hit.success,true,JSON.stringify(hit));assert.equal(hit.spellUse.spell,'academy-flame-lance');assert.equal(hit.combat.weapon.item,item);assert.equal(hit.combat.weapon.activation.name,'Prismatic Convergence');assert.equal(h.state.actors.a.mana,before+hit.spellUse.manaDelta-3);
 assert.equal(h.act('attempt','cinderwake-prismatic-release').reason,'equipment-cooldown');
});
