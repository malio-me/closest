import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view,nativeProgressionOptions} from './engine.mjs';
import {incomeRate} from './patronage.mjs';
const fresh=creation=>createStartingWorld({campaignId:'divine-integration',playerName:'Mira',region:'valedorn',...(creation?{creation}:{})});
const q=(s,intent,targetId,actorId='a')=>({requestId:'div-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId,intent,targetId});
test('normal world activates all existing divine refinement laws without granting new powers or income',()=>{
 const s=fresh(),g=s.divineFirmamentLaws['foundation-godhood'],m=s.mysticismLaws['foundation-mysticism'];
 assert.equal(g.maxRank,16);assert.equal(g.refinementLaw.version,1);assert.ok(g.identity&&g.apex);
 assert.equal(m.maxConsecration,18);assert.equal(m.refinementLaw.version,1);assert.ok(m.identity&&m.infrastructure&&m.transcendent);
 for(const id of ['deity-hearth','deity-stars','deity-tides','thornefield-patron','dravenhart-patron']){
  assert.equal(s.divineFirmaments[id].proofs.length,0);assert.equal(s.divineFirmaments[id].deu,0);
  assert.equal(s.divinities[id].dp,0);assert.equal(s.patronages[id].refinement,true);assert.equal(incomeRate(s,id).total,0);
  assert.equal(s.actors[id].living.development.potential.filter(x=>x.group.startsWith('godhood-')).length,9);
 }
 assert.equal(s.mysticism['power-hearth-worker'].proofs.length,0);assert.equal(s.mysticism['power-hearth-worker'].charge,0);validate(s);
});
test('mortal sacred enrollment starts uninitiated and requires actual independently approved communion',()=>{
 let s=fresh({origin:'commoner',discipline:'mysticism'});
 s.actors.a.attribute=100;
 const act=(intent,targetId,actorId='a')=>{const r=resolve(s,q(s,intent,targetId,actorId),actorId==='a'?'player':'world');if(r.result.status==='committed'){s=r.state;validate(s);}return r.result;};
 const step=(target)=>{const r=act('cultivate-mysticism',target);assert.equal(r.status,'committed',JSON.stringify(r));assert.equal(r.success,true,JSON.stringify(r));};
 const initial=view(s,'a','player').mysticism;assert.equal(initial.consecration.number,0);assert.equal(initial.charge.capacity,0);assert.equal(initial.aptitudes,undefined);
 assert.equal(act('cultivate-mysticism','hearth-commune').status,'rejected');
 const reveal={requestId:'div-site-fact',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-sacred-site-hearth']}};
 const r=resolve(s,reveal,'gm');assert.equal(r.result.status,'committed');s=r.state;
 step('hearth-assess-sacred');assert.equal(Object.keys(view(s,'a','player').mysticism.aptitudes).length,6);
 step('hearth-petition-communion');assert.equal(s.mysticismRequests.a.status,'pending');assert.equal(act('cultivate-mysticism','hearth-commune').status,'rejected');
 // Isolate the already registered answer goal to test its real NPC transaction.
 // The fixture does not change the request, grant consent, or issue a deity action directly.
 const deity='deity-hearth';s.actors[deity].agency.goals=s.actors[deity].agency.goals.filter(x=>x.id==='answer-player');s.actors[deity].agency.routine.nextAt=0;
 const answer=act('npc-turn',deity,deity);assert.equal(answer.status,'committed',JSON.stringify(answer));assert.equal(answer.npcAction.targetId,'hearth-answer-player');assert.equal(s.mysticismRequests.a.status,'approved');
 step('hearth-commune');assert.equal(s.mysticism.a.proofs.length,1);assert.equal(s.mysticism.a.patron,deity);assert.equal(s.mysticismRequests.a.status,'spent');
 step('hearth-consecrate');assert.equal(s.mysticism.a.proofs.length,2);assert.equal(s.mysticism.a.charge,0);
 const mana=s.actors.a.mana;step('hearth-prepare-rite');assert.ok(s.mysticism.a.charge>0);assert.equal(s.actors.a.mana,mana-2);
 assert.equal(act('cultivate-mysticism','hearth-benediction').status,'rejected');
 for(let i=0;i<4&&s.mysticism.a.charge<4;i++)step('hearth-prepare-rite');
 step('hearth-petition-benediction');assert.equal(s.mysticismRequests.a.status,'pending');
 const second=act('npc-turn',deity,deity);assert.equal(second.status,'committed',JSON.stringify(second));assert.equal(s.mysticismRequests.a.status,'approved');
 const charge=s.mysticism.a.charge,request=q(s,'cultivate-mysticism','hearth-benediction');
 const blessing=resolve(s,request,'player');assert.equal(blessing.result.success,true,JSON.stringify(blessing.result));s=blessing.state;validate(s);
 assert.equal(s.mysticism.a.proofs.length,3);assert.equal(s.mysticism.a.charge,charge-4);assert.equal(s.mysticismBlessings.a.status,'ready');assert.deepEqual(resolve(s,request,'player').result,blessing.result);
 const prefix='hearth-pilgrim-',worker='power-hearth-worker',m=()=>s.mysticism.a;
 const sacred=id=>step(prefix+id),fill=need=>{for(let i=0;m().charge<need&&i<20;i++){if(s.actors.a.mana<15){const rest=act('rest','mana-rest-valedorn-capital');assert.equal(rest.status,'committed',JSON.stringify(rest));}sacred('prepare');}assert.ok(m().charge>=need);};
 const approve=purpose=>{sacred('petition-'+purpose);const z=act('npc-turn',deity,deity);assert.equal(z.status,'committed',JSON.stringify(z));assert.equal(s.mysticismRequests.a.status,'approved');};
 const attempt=id=>{const z=act('attempt',prefix+id);assert.equal(z.status,'committed',JSON.stringify(z));assert.equal(z.success,true,JSON.stringify(z));return z;};
 attempt('blessing-work');assert.equal(s.mysticismBlessings.a.status,'spent');
 fill(10);approve('intercession');sacred('offer-intercession');assert.equal(m().proofs.length,3);
 assert.equal(act('cultivate-mysticism',prefix+'accept-intercession').status,'rejected');
 // Test harness isolates the already authored recipient decision goal;
 // neither the offer nor acceptance is inserted into state.
 s.actors[worker].agency.goals=s.actors[worker].agency.goals.filter(x=>x.targetId===prefix+'accept-intercession');s.actors[worker].agency.routine.nextAt=0;
 const priorHealth=structuredClone(s.actors.a.living.health),priorRecipient=structuredClone(s.actors[worker].living.health);
 const consentRequest=q(s,'npc-turn',worker,worker),consent=act('npc-turn',worker,worker);assert.equal(consent.status,'committed',JSON.stringify(consent));assert.equal(consent.npcAction.targetId,prefix+'accept-intercession');assert.equal(m().proofs.length,4);
 const growth=s.actors.a.living.health;
 assert.equal(growth.maxHp-priorHealth.maxHp,400);assert.equal(growth.hp-priorHealth.hp,400);
 assert.equal(growth.maxStamina-priorHealth.maxStamina,430);assert.equal(growth.stamina,priorHealth.stamina);
 assert.deepEqual(s.actors[worker].living.health,priorRecipient);
 assert.deepEqual(consent.mysticism.embodiedGrowth,{actorId:'a',maxStaminaDelta:430,maxHpDelta:400});
 assert.deepEqual(resolve(s,consentRequest,'world'),{state:s,result:consent});
 fill(10);approve('vessel');sacred('vessel');assert.equal(m().proofs.length,5);
 while(s.actors.a.mana<75){const rest=act('rest','mana-rest-valedorn-capital');assert.equal(rest.status,'committed',JSON.stringify(rest));}
 fill(24);approve('manifestation');sacred('manifest');assert.equal(m().proofs.length,6);
 const uses=m().manifestation.remaining;approve('legate');attempt('legate-work');assert.equal(m().proofs.length,7);assert.equal(m().manifestation.remaining,uses-1);
 fill(12);approve('sanctification');sacred('sanctify');assert.equal(m().proofs.length,8);
 const shared=m().sanctification.remaining;attempt('sanctified-work');assert.equal(m().sanctification.remaining,shared-1);validate(s);
 // Expired permissions and manifestations cannot create an unapproved renewal.
 s.time=Math.max(s.time,m().sanctification.until,m().manifestation.until)+1;validate(s);
 fill(16);assert.ok(!nativeProgressionOptions(s,'a','player').some(x=>x.kind==='manifest'||x.kind==='sanctify'));
 approve('manifestation');const before=JSON.stringify(s),option=nativeProgressionOptions(s,'a','player').find(x=>x.kind==='manifest');assert.ok(option);assert.equal(JSON.stringify(s),before);
 const pre=m().charge;step(option.targetId);assert.ok(m().charge<pre);assert.equal(s.mysticismRequests.a.status,'spent');assert.equal(m().proofs.length,8);
 approve('sanctification');const sanctify=nativeProgressionOptions(s,'a','player').find(x=>x.kind==='sanctify');assert.ok(sanctify);const remaining=m().manifestation.remaining;step(sanctify.targetId);assert.equal(m().manifestation.remaining,remaining-1);assert.equal(s.mysticismRequests.a.status,'spent');assert.equal(m().proofs.length,8);validate(s);
});

test('higher sacred opportunities are real mission definitions without seeded charge, approval, injury or treasury expenditure',()=>{
 const s=fresh({origin:'commoner',discipline:'mysticism'});validate(s);
 for(const slug of ['hearth','stars','tides']){
  const p=slug+'-pilgrim-',site='sacred-site-'+slug,patient='power-'+slug+'-worker';
  assert.equal(s.targets[p+'petition-legate'].mysticism.mission,p+'legate-work');
  assert.equal(s.targets[p+'ministry'].mysticism.patient,patient);
  assert.equal(s.targets[p+'ministry'].mysticism.organisation,'power-'+slug);
  assert.equal(s.targets[p+'mandate-work'].mysticismUse.site,site);
  assert.equal(s.targets[p+'link-sanctum'].mysticism.destination,site+'-chapel');
  assert.equal(s.mysticismSites[site+'-chapel'].patron,'deity-'+slug);
  assert.equal(s.targets[p+'accept-concord'].location,slug+'-quiet-chapel');
  assert.equal(s.targets[p+'seal-theophany'].location,'divine-heavens');
  assert.equal(s.mysticismTemples[site].charter,undefined);
  assert.equal(s.mysticismTemples[site].credential.qualification,'ritual-service-competency');
  assert.ok(s.actors[patient].agency.goals.some(x=>x.targetId===p+'accept-miracle'));
  assert.ok(s.actors['power-'+slug+'-leader'].agency.goals.some(x=>x.targetId===p+'approve-ministry'));
 }
 assert.equal(s.mysticism.a.proofs.length,0);assert.equal(s.mysticism.a.charge,0);assert.equal(s.mysticismRequests?.a,undefined);
 for(const key of ['vessel','manifest','sanctify','miracle','domain','ministry'])assert.equal(resolve(s,q(s,'cultivate-mysticism','hearth-pilgrim-'+key),'player').result.status,'rejected');
});

test('higher divine curricula use existing gods and bounded wells without pre-granted authority',()=>{
 const s=fresh(),realm='divine-heavens',outer='divine-heavens-outskirts';validate(s);
 assert.equal(s.divineEssenceSources['essence-heavens-deep'].remaining,10000000000000);
 assert.equal(s.divineEssenceSources['essence-heavens-outskirts'].location,outer);
 assert.equal(s.divineFirmaments['custodian-hearth'].proofs.length,0);
 assert.equal(s.divineDomains['domain-hearth-threshold'].concept,s.divineDomains['domain-hearth'].concept);
 for(const slug of ['hearth','stars','tides']){
  const god='deity-'+slug,p='firmament-'+god+'-',domain='domain-'+slug;
  assert.equal(s.divineDomains[domain+'-outer'].concept,s.divineDomains[domain].concept);
  assert.equal(s.divineDomains[domain+'-threshold'].concept,s.divineDomains[domain].concept);
  assert.equal(s.divineFirmaments['custodian-'+slug].proofs.length,0);
  assert.equal(s.targets[p+'opposition'].godhood.rival,'custodian-'+slug);
  assert.ok(s.actors[god].agency.goals.some(g=>g.targetId===p+'opposition'));
  assert.ok(s.actors['custodian-'+slug].agency.goals.some(g=>g.targetId==='firmament-custodian-'+slug+'-opposition'));
  assert.equal(s.divineDomains[domain+'-outer'].location,outer);
  assert.equal(s.targets[p+'reservoir'].godhood.subject,domain);
  assert.equal(s.targets[p+'personal-law'].godhoodUse.domain,domain+'-outer');
  assert.equal(s.divineFirmaments[god].reservoir,undefined);assert.equal(s.divineFirmaments[god].kingdom,undefined);
 }
 assert.equal(s.targets['road-divine-outskirts'].location,realm);
 assert.equal(resolve(s,q(s,'cultivate-godhood','firmament-deity-hearth-reservoir'),'player').result.status,'rejected');
});
