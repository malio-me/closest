import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,worldView} from './engine.mjs';
const options={campaignId:'seeded-world-test',playerName:'Mira',region:'valedorn',generatedWorld:true};
const ids=s=>Object.keys(s.worldScopes).filter(k=>k.startsWith('seeded-frontier-')).sort();
const signature=s=>ids(s).map(id=>({id,name:s.world.entities[id].name,terrain:s.world.entities[id].summary,route:s.targets[id+'-road'].location,seconds:s.targets[id+'-road'].travel.seconds,biosphere:s.biospheres[id],species:s.wildSpecies['species-'+id+'-beast']}));
test('seeded frontiers are reproducible, materially distinct and connected to actual playable owners',()=>{
 const a=createStartingWorld({...options,seed:2}),same=createStartingWorld({...options,campaignId:'same-seed-other-id',seed:2}),b=createStartingWorld({...options,seed:3});
 assert.deepEqual(signature(a),signature(same));assert.notDeepEqual(signature(a),signature(b));assert.notEqual(ids(a).length,ids(b).length);
 const sources=s=>Object.fromEntries(Object.entries(s.dimensionalAnchors).filter(([k])=>k.startsWith('seeded-lattice-')));assert.deepEqual(sources(a),sources(same));assert.notDeepEqual(sources(a),sources(b));
 assert.equal(Object.keys(sources(a)).length,3);assert.equal(sources(a)['seeded-lattice-local'].emergence.destination,'seeded-lattice-2');
 for(const s of [a,b]){
  validate(s);
  assert.equal(s.actors.a.location,'valedorn-capital');assert.equal(s.world.entities.valedorn.name,'Valedorn');
  assert.equal(s.actors.a.knowledge.includes('fact-seeded-world-origin'),false);
  for(const id of ids(s)){
   const scope=s.worldScopes[id],route=s.targets[id+'-road'],town=id+'-town',sp='species-'+id+'-beast';
   assert.equal(scope.parent,'elyndra-world');assert.equal(route.travel.to,town);assert.equal(s.targets[id+'-return'].travel.to,route.location);
   assert.ok(s.wildSpecies[sp].potentialGroups);assert.ok(s.organisations[id+'-council'].members[id+'-steward']);assert.deepEqual(s.kinship[id+'-apprentice'].parents,[id+'-steward']);
   assert.ok(s.goods.stocks['market-'+id][id+'-forage']>0);
  }
  assert.equal(s.actors['seeded-frontier-1-beast'].controller,'world');assert.equal(s.actors['seeded-frontier-2-beast'],undefined);
 }
 let s=structuredClone(a),id='seeded-frontier-1',plant='species-'+id+'-plant';
 const act=(intent,targetId)=>{const q={requestId:'seed-test-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId};const r=resolve(s,q,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);assert.deepEqual(resolve(s,q,'player').state,s);return r.result;};
 assert.equal(s.actors.a.knowledge.includes('fact-'+id),false);
 act('attempt',id+'-notice-approach');assert.ok(s.actors.a.knowledge.includes('fact-'+id));
 act('move',id+'-road');assert.equal(s.actors.a.location,id+'-town');
 act('attempt',id+'-notice-town');assert.ok(s.actors.a.knowledge.includes('fact-'+plant));
 act('buy',id+'-buy');assert.equal(s.goods.stocks.a[id+'-forage'],1);
 act('move',id+'-trail');
 const before=s.biospheres[id].populations[plant],harvest=act('gather',id+'-forage');assert.equal(harvest.success,true);assert.equal(s.biospheres[id].populations[plant],before-1);assert.equal(s.goods.stocks.a[id+'-forage'],2);
 act('move',id+'-trail-return');
 const source=s.dimensionalAnchors['seeded-lattice-1'].emergence,base='natural-'+source.key;
 // Normal elapsed travel must form the scheduled aperture; no artificial
 // discovery, seed reroll, direct time write or free crossing.
 if(s.time<source.opensAt){act('move',id+'-trail');act('move',id+'-trail-return');}
 while(s.time<source.opensAt){act('move',id+'-return');act('move',id+'-road');}
 assert.ok(s.dimensionalRifts[base+'-out']);assert.equal(s.worldScopes[base+'-realm'].realmProfile.category,source.profile.category);
 assert.equal(s.worldScopes[base+'-world'].parent,base+'-realm');assert.equal(s.actors.a.knowledge.includes('fact-'+base+'-region'),false);
 assert.equal(s.actors[base+'-steward'].controller,'world');assert.ok(s.civilianSettlements[base+'-town'].resident>0);
 const q={requestId:'unknown-aperture',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'move',targetId:base+'-pass-out'};assert.equal(resolve(s,q,'player').result.reason,'route-unknown');
 function survey(target){for(let n=0;n<4;n++)if(act('attempt',target).success)return;assert.fail('survey failed after four actual attempts');}
 survey(base+'-survey-out');act('move',base+'-pass-out');assert.equal(s.actors.a.location,base+'-landing');
 survey(base+'-survey-site');act('gather',base+'-gather');assert.ok(s.goods.stocks.a[base+'-ore']>0);
 act('move',base+'-enter-town');survey(base+'-survey-town');act('buy',base+'-buy-grain');act('sell',base+'-sell-mineral');
 assert.equal(s.goods.stocks[base+'-council'][base+'-ore'],1);
 act('move',base+'-leave-town');survey(base+'-survey-back');act('move',base+'-pass-back');assert.equal(s.actors.a.location,id+'-town');
 const saved=JSON.parse(JSON.stringify(s));validate(saved);assert.deepEqual(saved,s);
 assert.equal(worldView(saved,'player','a').actors,undefined);
});
