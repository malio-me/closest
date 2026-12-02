import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,worldView} from './engine.mjs';
const options={campaignId:'seeded-world-test',playerName:'Mira',region:'valedorn',generatedWorld:true};
const ids=s=>Object.keys(s.worldScopes).filter(k=>k.startsWith('seeded-frontier-')).sort();
const signature=s=>ids(s).map(id=>({id,name:s.world.entities[id].name,terrain:s.world.entities[id].summary,route:s.targets[id+'-road'].location,seconds:s.targets[id+'-road'].travel.seconds,biosphere:s.biospheres[id],species:s.wildSpecies['species-'+id+'-beast']}));
test('seeded frontiers are reproducible, materially distinct and connected to actual playable owners',()=>{
 const a=createStartingWorld({...options,seed:2}),same=createStartingWorld({...options,seed:2}),b=createStartingWorld({...options,seed:3});
 assert.deepEqual(signature(a),signature(same));assert.notDeepEqual(signature(a),signature(b));assert.notEqual(ids(a).length,ids(b).length);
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
 const saved=JSON.parse(JSON.stringify(s));validate(saved);assert.deepEqual(saved,s);
 assert.equal(worldView(saved,'player','a').actors,undefined);
});
