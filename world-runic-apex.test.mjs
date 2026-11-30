import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view} from './engine.mjs';
const fresh=(discipline,region='asteria')=>createStartingWorld({campaignId:'native-world-'+discipline,playerName:'Mira',region,creation:{origin:'commoner',discipline}});
function harness(s){s.actors.a.attribute=100;return {get state(){return s;},npc(actorId){const q={requestId:'native-npc-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId,intent:'npc-turn',targetId:actorId};const r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true,JSON.stringify(r.result));s=r.state;validate(s);return r.result;},learn(facts){const q={requestId:'native-learn-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts}};const r=resolve(s,q,'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;},act(intent,targetId){const q={requestId:'native-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId};const r=resolve(s,q,'player');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'player').result,r.result);}return r.result;},step(intent,targetId){const r=this.act(intent,targetId);assert.equal(r.status,'committed',JSON.stringify(r));assert.equal(r.success,true,JSON.stringify(r));return r;}};}
function earnRunicV(){
 const s=fresh('runic');
 // Fixture endows only ordinary money for the multiple purchases; no native
 // rank, material, pattern, glyph or energy is pre-seeded.
 s.economy.balances.a=120;
 const h=harness(s),m=()=>h.state.runic.a,l=s.runicLaws['foundation-runic'];
 const rest=()=>{while(h.state.actors.a.mana<60)h.step('rest','mana-rest-asteria-capital');};
 const step=k=>{rest();return h.step('cultivate-runic','continental-runic-'+k);};
 const study=(key,glyph)=>{while((m().study[glyph]??0)<l.glyphs[glyph].study)step(key);};
 study('warm','thermal-warm');
 for(let i=1;i<=5;i++){
  if(i===2)study('precision','precision-1');if(i===3)study('light','light-illuminate');if(i===5)study('reinforcement','reinforcement-1');
  const pattern='continental-warm-pattern-'+i,site='continental-inscription-bench-'+i;
  assert.equal(h.act('cultivate-runic','continental-runic-order-'+i).status,'rejected');
  h.step('buy','buy-continental-plate');if(i>=4)h.step('buy','buy-continental-core');
  step('draft-'+i);while(m().patterns[pattern]<l.mastery)step('practice-'+i);
  step('inscribe-'+i);assert.equal(h.state.runicArtifacts[site].proven,false);
  if(i>=4){assert.equal(h.state.goods.stocks.a['continental-inscription-core'],undefined);assert.equal(h.act('attempt','continental-runic-prove-'+i).status,'rejected');step('charge-'+i);}
  rest();h.step('attempt','continental-runic-prove-'+i);step('order-'+i);assert.equal(m().order,i);
 }
 return h;
}

test('Runic practitioner earns Orders VI–XVI using actual repair, accepted transfer, routed charge, delegated construct, realm relay and unified authority',ctx=>{
 const h=earnRunicV(),m=()=>h.state.runic.a,l=h.state.runicLaws['foundation-runic'],p='continental-runic-',ap='runic-apex-',coreId='continental-inscription-core',recipient='guild-artificers-leader';
 const rest=n=>{for(let i=0;h.state.actors.a.mana<n&&i<5;i++)h.step('rest','mana-rest-'+h.state.actors.a.location);assert.ok(h.state.actors.a.mana>=n,'ordinary recovery funds the paid action');};
 const step=k=>{rest(90);return h.step('cultivate-runic',p+k);},cast=k=>h.step('attempt',p+k);
 const apex=k=>{rest(90);return h.step('cultivate-runic',ap+k);},use=k=>h.step('attempt',ap+k);
 const buy=powered=>{h.step('buy','buy-continental-plate');if(powered)h.step('buy','buy-continental-core');};
 const order=n=>{assert.equal(h.act('cultivate-runic',n<=10?p+'order-'+n:ap+'order-'+n).status,'rejected','proof not yet earned '+n);};
 const advance=n=>{if(n<=10)step('order-'+n);else apex('order-'+n);assert.equal(m().order,n);};
 const artifacts=()=>h.state.runicArtifacts;
 order(6);buy(false);step('repair-1');advance(6);
 buy(true);step('build-portable');step('charge-portable');cast('prove-portable');
 const portable='continental-runic-site-portable';order(7);step('offer-portable');
 assert.equal(artifacts()[portable].owner,'a');assert.equal(artifacts()[portable].offer,recipient);
 const portableCharge=artifacts()[portable].charge;
 const accepted=h.npc(recipient);assert.equal(accepted.npcAction.targetId,p+'accept-portable');assert.equal(artifacts()[portable].owner,recipient);assert.equal(artifacts()[portable].creator,'a');assert.equal(artifacts()[portable].charge,portableCharge);
 advance(7);
 const donor='continental-inscription-bench-4',receiver='continental-inscription-bench-5',sum=ids=>ids.reduce((n,id)=>n+artifacts()[id].charge,0);
 order(8);step('link-benches');step('charge-4');const sumBefore=sum([donor,receiver]);step('transfer-benches');assert.equal(sum([donor,receiver]),sumBefore);cast('prove-network');assert.ok(sum([donor,receiver])<sumBefore);advance(8);
 const build=(key,powered)=>{const pattern='continental-runic-pattern-'+key;for(const glyph of h.state.runicPatterns[pattern].glyphs)while((m().study[glyph]??0)<l.glyphs[glyph].study)step('study-'+glyph);buy(powered);step('draft-'+key);while(m().patterns[pattern]<l.mastery)step('practice-'+key);step('build-'+key);};
 order(9);build('extended',false);rest(90);h.step('move','road-runic-annex');cast('prove-extended');assert.equal(h.state.actors.a.location,'continental-runic-annex');h.step('move','road-runic-annex-return');advance(9);
 order(10);build('expanded',true);
 const expanded='continental-runic-site-expanded',baseCapacity=l.cores[coreId].capacity;
 // The refinement law increases the actual core capacity. Pay for every
 // increment instead of assuming a hard-coded unrefined capacity of 80.
 while(artifacts()[expanded].charge+90<=baseCapacity)step('charge-expanded');
 while(artifacts()[expanded].charge<=baseCapacity)step('charge-expanded-increment');
 assert.ok(artifacts()[expanded].charge>baseCapacity);assert.ok(artifacts()[expanded].expanded);
 cast('prove-expanded');step('link-expanded');step('charge-4');cast('prove-expanded-network');advance(10);
 // A real source, middle and receiving artifact, all owned by the actor.
 order(11);buy(true);apex('build-source');apex('charge-source');use('prove-source');apex('link-source');
 const source='continental-runic-apex-source',chain=[expanded,donor,source],beforeRoute=sum(chain),integrity=chain.map(id=>artifacts()[id].integrity);
 // Spend enough charge to leave room for the 10-unit routed transfer if
 // the preceding proof used less energy because of native aptitude.
 // Expanded pattern already spent ordinary warm use before the link.
 const routed=apex('route');assert.deepEqual(routed.runicCultivation.path,chain);assert.equal(sum(chain),beforeRoute);chain.forEach((id,i)=>assert.equal(artifacts()[id].integrity,integrity[i]-1));advance(11);
 order(12);step('charge-4');const array=use('array');assert.equal(array.runeUse.charges.length,2);advance(12);
 order(13);apex('commission');order(13);
 const oldCharge=artifacts()[expanded].charge,npcMana=h.state.actors[recipient].mana,operated=h.npc(recipient);
 assert.equal(operated.npcAction.targetId,ap+'operate');assert.equal(h.state.actors[recipient].mana,npcMana);assert.ok(artifacts()[expanded].charge<oldCharge);assert.ok(artifacts()[expanded].apex.construct);advance(13);
 // Both realm endpoints are constructed from purchased components and
 // actually powered. Travel is real; the later relay observation is not.
 order(14);buy(true);buy(true);h.step('move','road-runic-annex');h.step('attempt','runic-map-relay');
 apex('build-anchor');apex('charge-anchor');use('prove-anchor');
 h.step('move','road-runic-relay');apex('build-remote');apex('charge-remote');use('prove-remote');h.step('move','road-runic-relay-return');
 apex('link-realm');const anchor='continental-runic-apex-anchor',remote='continental-runic-apex-remote',preRelay=sum([anchor,remote]);
 const relay=use('relay');assert.equal(h.state.actors.a.location,'continental-runic-annex');assert.ok(h.state.actors.a.knowledge.includes('fact-runic-relay-observation'));assert.ok(artifacts()[anchor].apex.realmUsed);assert.ok(sum([anchor,remote])<preRelay);
 h.step('move','road-runic-annex-return');advance(14);
 order(15);rest(90);apex('authority');
 // Avoid a 30-minute rest between this timed activation and application.
 const authority=use('authority-use');assert.ok(artifacts()[expanded].apex.authorityUsed);advance(15);
 order(16);while((m().study['light-dim']??0)<l.glyphs['light-dim'].study)apex('study-dim');buy(true);apex('draft-unified');
 const pat='continental-runic-unified-pattern';while(m().patterns[pat]<l.mastery)apex('practice-unified');
 apex('build-unified');apex('charge-unified');use('prove-unified');apex('link-unified');apex('authority-unified');
 const final=use('unified'),finalSite='continental-runic-apex-unified';assert.equal(final.runeUse.charges.length,2);assert.ok(artifacts()[finalSite].apex.unified);advance(16);
 assert.equal(m().order,16);ctx.diagnostic('Native Order XVI comparison '+JSON.stringify({route:routed.runicCultivation,array:array.runeUse,construct:operated.runeUse,relay:relay.runeUse,authority:authority.runeUse,unified:final.runeUse}));
});
