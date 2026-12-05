import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {currentFixture as fixture,resolve,validate,view} from './engine.mjs';
import {realmAt,scopeTotals,scopeContains,realmAtlasView} from './world-scope.mjs';
import {prepareTravel} from './travel-law.mjs';
import {decode} from './cloud-adapter.mjs';
import {advancePatronage} from './patronage.mjs';
// Same clock fixture law as starting-world.test.mjs: day-bound patronage
// accounts must advance with time, rather than fabricate an invalid save.
const clock=(s,time)=>{const before=structuredClone(s);s.time=time;advancePatronage(before,s);};
// Keep actual authored Glassreach integration, but isolate each trajectory
// with a fresh clone of the same genuinely generated opening state.
let opening;
const start=()=>structuredClone(opening??=createStartingWorld({campaignId:'realm-civilization',playerName:'Mira',region:'asteria'}));
const req=(s,intent,targetId,actorId='a')=>({requestId:'realm-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId,intent,targetId});
test('higher realm is an independent inhabited scope; atlas discovery does not grant traversal, ranks, or hidden facts',()=>{
 let s=start();validate(s);
 assert.equal(realmAt(s,'glassreach-basin'),'glassreach-realm');
 assert.equal(realmAt(s,'glassreach-haven'),'glassreach-realm');
 assert.ok(scopeContains(s,'glassreach-world','glassreach-ridge'));
 assert.deepEqual(scopeTotals(s,'glassreach-realm'),{capacity:120,population:60,species:{'species-glassreach-moss':60}});
 assert.equal(view(s,'a','player').knownRealms.some(x=>x.id==='glassreach-realm'),false);
 const q=req(s,'attempt','survey-glassreach-atlas'),v=resolve(s,q,'player');assert.equal(v.result.status,'committed',JSON.stringify(v.result));assert.equal(v.result.success,true);s=v.state;
 const known=view(s,'a','player').knownRealms.find(x=>x.id==='glassreach-realm');
 assert.deepEqual(known,{id:'glassreach-realm',name:'Glassreach Realm',stratum:'higher',category:'dense-matter',aether:'rich',fabric:'dense',local:false});
 assert.equal(s.actors.a.location,'asteria-capital');assert.equal(s.actors.a.knowledge.includes('fact-glassreach-rift-outward'),false);
 assert.equal(resolve(s,req(s,'move','road-glassreach-haven'),'player').result.status,'rejected');
 assert.deepEqual(resolve(s,q,'player').result,v.result);
 assert.deepEqual(view(decode(JSON.stringify(s),s.campaignId),'a','player').knownRealms,view(s,'a','player').knownRealms);
 const mutated=structuredClone(s);mutated.worldScopes['glassreach-world'].realmProfile=structuredClone(s.worldScopes['glassreach-realm'].realmProfile);assert.throws(()=>validate(mutated),/invalid cosmological realm profile/);
 const legacy=structuredClone(s);delete legacy.worldScopes['glassreach-realm'].realmProfile;validate(legacy);assert.equal(realmAtlasView(legacy,'a').some(x=>x.id==='glassreach-realm'),false);
});
test('higher realm inhabitants work through shared career, clock and finite market treasury; paths use actual anatomy, not cultivation labels',()=>{
 let s=start();const id='glassreach-surveyor',market='market-glassreach';
 s.time=Math.max(s.time,s.actors[id].agency.routine.nextAt);const before=s.economy.balances[market],cash=s.economy.balances[id],t=s.time;
 const q=req(s,'npc-turn',id,id),out=resolve(s,q,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));s=out.state;
 assert.equal(out.result.npcAction.targetId,'glassreach-exchange-duty');assert.equal(s.economy.balances[market],before-1);assert.equal(s.economy.balances[id],cash+1);assert.equal(s.time,t+3600);
 assert.equal(realmAtlasView(s,id).find(x=>x.id==='glassreach-realm').local,true);
 assert.equal(prepareTravel(s.actors[id],s.targets['climb-glassreach-ridge']).reason,'racial-capability');
 assert.equal(prepareTravel(s.actors[id],s.targets['road-glassreach-ridge']).action.seconds,1800);
 assert.deepEqual(resolve(s,q,'world').result,out.result);validate(s);
});

test('new and hybrid environments register through the existing GM world owner, with durable identity and knowledge boundaries',()=>{
 let s=fixture('extensible-realms');s.world={gm:'gm',entities:{},facts:{}};
 const id='mirror-tide-realm',fact='fact-'+id;
 const inputs={entities:{[id]:{kind:'realm',name:'Mirror Tide',summary:'An unusual hybrid environment.',links:[]}},facts:{[fact]:{entityId:id,text:'Mirror Tide is an independently charted realm.',kind:'fact',discovery:'narrative'}},worldScopes:{[id]:{kind:'realm',fact,resistance:5,realmProfile:{stratum:'higher',category:'mirror-tide',categories:['elemental','inverted-gravity'],aether:'rich',fabric:'variable'}}}};
 const q={requestId:'register-mirror-tide',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs};
 const invalid=structuredClone(q);invalid.inputs.worldScopes[id].realmProfile.categories=['mirror-tide'];assert.equal(resolve(s,invalid,'gm').result.status,'rejected');
 assert.equal(resolve(s,q,'player').result.status,'rejected');
 const out=resolve(s,q,'gm');assert.equal(out.result.status,'committed',JSON.stringify(out.result));s=out.state;
 assert.deepEqual(resolve(s,q,'gm').result,out.result);assert.equal(realmAtlasView(s,'a').length,0);
 const reveal={requestId:'reveal-mirror-tide',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:[fact]}};
 const learned=resolve(s,reveal,'gm');assert.equal(learned.result.status,'committed',JSON.stringify(learned.result));s=learned.state;
 assert.deepEqual(realmAtlasView(s,'a')[0],{id,name:'Mirror Tide',stratum:'higher',category:'mirror-tide',categories:['elemental','inverted-gravity'],aether:'rich',fabric:'variable',local:false});
 const again=decode(JSON.stringify(s),s.campaignId);assert.deepEqual(realmAtlasView(again,'a'),realmAtlasView(s,'a'));assert.equal(again.time,0);
 for(const bad of ['__proto__','not a category','-bad']){const n=structuredClone(s);n.worldScopes[id].realmProfile.category=bad;assert.throws(()=>validate(n),/invalid cosmological realm profile/);}
});

test('resident extraction, shared finite exchange and seasonal relief use actual independent actions',()=>{
 let s=start();
 const miner='glassreach-prospector',market='market-glassreach',ore='glassreach-resonant-quartz',grain='highmere-grain',vein='glassreach-quartz-vein',rift=s.dimensionalRifts['glassreach-rift-outward'],key='glassreach-grain-relief';
 assert.equal(rift.period,360*86400);assert.equal(s.dimensionalRifts['glassreach-rift-return'].period,rift.period);
 // Isolate the late-season scenario, advancing the existing daily income
 // owner alongside the test clock; no traversal credit is granted.
 clock(s,rift.closesAt);
 const initial=s.goods.stocks[vein][ore],hp=s.actors[miner].living.health.hp,cash=s.economy.balances[miner],treasury=s.economy.balances[market];
 function turn(){clock(s,Math.max(s.time,s.actors[miner].agency.routine.nextAt));const q=req(s,'npc-turn',miner,miner),out=resolve(s,q,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));s=out.state;assert.deepEqual(resolve(s,q,'world').result,out.result);return out.result;}
 assert.deepEqual(s.goods.stocks[miner],{});
 assert.equal(turn().npcAction.targetId,'glassreach-buy-pick');assert.equal(s.goods.stocks[miner]['glassreach-quarry-pick'],1);
 assert.equal(turn().npcAction.targetId,'glassreach-buy-reserve');assert.equal(s.goods.stocks[miner][grain],2);
 assert.deepEqual(s.goods.stocks['glassreach-quarry-supply'],{});assert.equal(s.economy.balances[miner],cash-4);
 assert.equal(turn().npcAction.targetId,'glassreach-local-quarry');assert.equal(s.goods.stocks[vein][ore],initial-2);assert.equal(s.goods.stocks[miner][ore],2);assert.equal(s.goods.stocks[miner]['glassreach-quarry-pick'],1);assert.equal(s.dimensional?.[miner],undefined);
 const damage=hp-s.actors[miner].living.health.hp;assert.ok(damage>0&&damage<10);
 assert.equal(turn().npcAction.targetId,'road-glassreach-haven');assert.equal(s.actors[miner].location,'glassreach-haven');
 assert.equal(turn().npcAction.targetId,'glassreach-sell-quartz');assert.equal(s.goods.stocks[market][ore],2);assert.equal(s.goods.stocks[miner][ore],undefined);assert.equal(s.economy.balances[miner],cash+1);assert.equal(s.economy.balances[market],treasury-5);
 assert.equal(s.worldEvents?.[key],undefined);
 // Local buyer fixture, not a granted crossing or proof. Resolve all purchases.
 s.actors.a.location='glassreach-haven';s.actors.a.knowledge.push('fact-market-glassreach','fact-glassreach-grain-relief','fact-glassreach-trade');
 function buy(target){const out=resolve(s,req(s,'buy',target),'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);s=out.state;}
 buy('glassreach-buy-grain');assert.equal(s.goods.stocks[market][grain],10);assert.equal(s.worldEvents?.[key],undefined);
 buy('glassreach-buy-grain');assert.equal(s.goods.stocks[market][grain],8);assert.equal(s.worldEvents[key].status,'open');assert.equal(view(s,'a','player').worldEvents.find(x=>x.id===key).response,'glassreach-relief-delivery');
 const before=s.economy.balances[market];assert.equal(turn().npcAction.targetId,'glassreach-relief-delivery');
 assert.equal(s.worldEvents[key].actor,miner);assert.equal(s.goods.stocks[market][grain],10);assert.equal(s.goods.stocks[miner][grain],undefined);assert.equal(s.economy.balances[market],before-8);assert.equal(s.economy.balances[miner],cash+9);
 validate(s);assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
 assert.equal(resolve(s,req(s,'sell','asteria-import-quartz'),'player').result.status,'rejected');
 assert.equal(s.targets['asteria-import-quartz'].goods.vendor,'market-asteria');assert.equal(s.targets['glassreach-buy-quartz'].goods.price,7);
 // Historic event remains valid at the next opening.
 clock(s,rift.opensAt+rift.period);validate(s);assert.equal(s.worldEvents[key].status,'resolved');
});

test('Asterian quartz resale depends on imported stock; ordinary grain quotes do not invert local spread',()=>{
 let s=start();const market='market-asteria',ore='glassreach-resonant-quartz';
 const learn=resolve(s,req(s,'attempt','survey-glassreach-atlas'),'player');assert.equal(learn.result.status,'committed');s=learn.state;
 const unavailable=resolve(s,req(s,'buy','asteria-buy-imported-quartz'),'player');assert.equal(unavailable.result.status,'rejected');assert.equal(unavailable.state,s);
 assert.equal(s.goods.stocks[market][ore],undefined);
 const buy=s.targets['asteria-buy-imported-quartz'].goods,sell=s.targets['asteria-import-quartz'].goods;
 assert.equal(buy.vendor,sell.vendor);assert.equal(buy.item,sell.item);assert.ok(buy.price>sell.price);assert.ok(buy.market);
 assert.ok(s.targets['glassreach-import-grain'].goods.price<s.targets['glassreach-buy-grain'].goods.price);
});

test('authored inter-realm industry starts as empty sites and separate proposals, never prebuilt capacity',()=>{
 let s=start();
 assert.equal(s.runicLaws['foundation-runic'].enterprise,true);assert.equal(s.dimensionalLaws['foundation-dimensional'].infrastructure,true);
 for(const site of ['asteria-lattice-workshop','glassreach-lattice-workshop']){
  assert.equal(s.runicArtifacts?.[site],undefined);assert.deepEqual(s.goods.stocks[site],{});assert.equal(s.runicSites[site].pattern,'continental-warm-pattern-4');
  assert.equal(s.targets[site+'-offer-enterprise'].runic.organisation,'guild-artificers');
 }
 assert.deepEqual(s.goods.recipes['refine-lattice-fitting'].inputs,{'glassreach-resonant-quartz':2});
 assert.equal(s.goods.stocks['market-asteria']['lattice-brace-fitting'],undefined);
 assert.equal(resolve(s,req(s,'cultivate-runic','asteria-lattice-workshop-offer-enterprise'),'player').result.status,'rejected');
 assert.equal(s.dimensionalGates?.['guild-glassreach-transit-out'],undefined);
 const built=createStartingWorld({campaignId:'realm-charter',playerName:'Mira',region:'asteria',creation:{origin:'commoner',discipline:'dimensional'}});
 s=built;const id='guild-glassreach-transit-out',g=s.dimensionalGates[id],manager='guild-artificers-leader';
 assert.equal(g.owner,'a');assert.equal(g.supply,undefined);assert.deepEqual(s.dimensional.a.proofs,[]);assert.equal(s.organisations['guild-artificers'].members.a,undefined);
 assert.equal(resolve(s,req(s,'cultivate-dimensional',id+'-brace-transit-gate'),'player').result.status,'rejected');
 const act=(intent,targetId)=>{const out=resolve(s,req(s,intent,targetId),'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));s=out.state;};
 act('attempt',id+'-study');assert.equal(view(s,'a','player').dimensionalTransit[0].available,false);
 act('join','join-guild-artificers');assert.equal(s.organisations['guild-artificers'].members.a.role,'member');
 // Appointment is an independent NPC action, not an automatic guild-join benefit.
 clock(s,Math.max(s.time,s.actors[manager].agency.routine.nextAt));
 const q=req(s,'npc-turn',manager,manager),out=resolve(s,q,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.npcAction.targetId,'guild-appoint-expedition-quartermaster');s=out.state;
 assert.equal(s.organisations['guild-artificers'].members.a.role,'quartermaster');
 assert.equal(resolve(s,req(s,'cultivate-dimensional',id+'-open-transit-gate'),'player').result.status,'rejected');
 validate(s);assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});
