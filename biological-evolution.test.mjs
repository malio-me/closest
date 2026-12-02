import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mortalBody,naturalCapabilities} from './species.mjs';
import {validateLiving} from './living-actor.mjs';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view} from './engine.mjs';
import {partyAgreements,partyCanSupport,beastCompanionTruce} from './adventurer-contracts.mjs';
import {prepareInstinct} from './wildlife-instincts.mjs';
import {expeditionCoverTargets,prepareGroup} from './combat-team.mjs';
import {beastPowerRank,threatRank,fieldProfile} from './wildlife-field-guide.mjs';
import {evolvedAttack,evolvedProtection,biologicalForm,speciesBiologicalForms} from './biological-evolution.mjs';
test('racial subtypes are specific anatomy, not universal racial gifts',()=>{
 assert.deepEqual(naturalCapabilities(mortalBody('Rill','beastfolk','river-beastfolk')),['swim-current']);assert.deepEqual(naturalCapabilities(mortalBody('Rill','beastfolk','cliff-beastfolk')),['climb-rock']);assert.deepEqual(naturalCapabilities(mortalBody('Rill','beastfolk')),[]);assert.throws(()=>mortalBody('Rill','elf','cliff-beastfolk'),/subtype/);assert.throws(()=>validateLiving({...mortalBody('Rill','elf'),subtype:'cave-dragonkin'}),/subtype/);
});
test('independent drake earns a distinct biological morph through real proof and resource spending without duplicating its ecological population',()=>{
 let s=createStartingWorld({campaignId:'evolution-test',playerName:'Mira'}),a='wildlife-asteria',scope='wild-asteria',species='species-glasswing';
 const count=s.biospheres[scope].populations[species],before=s.actors[a].living.health.maxHp,mana=s.actors[a].mana;
 assert.equal(view(s,a,'world').beastPower.powerRank,'C');
 function turn(targetId,intent){s.actors[a].agency.goals=[{id:'test',intent,targetId,motive:'growth',priority:100,repeat:false,done:false}];s.actors[a].agency.routine.nextAt=s.time;const q={requestId:'evo-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:a,intent:'npc-turn',targetId:a};const r=resolve(s,q,'world');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'world').result,r.result);}return r.result;}
 assert.equal(turn(scope+'-evolve','attempt').status,'rejected');assert.equal(turn(scope+'-biology-wing-load','demonstrate').success,true);assert.equal(turn(scope+'-biology-scale-resonance','demonstrate').success,true);const r=turn(scope+'-evolve','attempt');assert.equal(r.evolution.form,'prismatic-glasswing');assert.equal(s.actors[a].living.health.maxHp,before+24);assert.equal(s.actors[a].mana,mana-18);assert.equal(s.biospheres[scope].populations[species],count);assert.equal(s.actors[a].wildlife.species,species);assert.equal(evolvedAttack(s,a,s.targets[scope+'-retaliate-a']),5);assert.equal(view(s,a,'world').biologicalForm.name,'Prismatic Glasswing');assert.equal(view(s,a,'world').beastPower.powerRank,'A');assert.equal(turn(scope+'-evolve','attempt').status,'rejected');
 const broken=structuredClone(s);delete broken.history[broken.biologicalForms[a].receipt];assert.throws(()=>validate(broken),/evolution receipt/);
 const release=scope+'-utility-prismatic-radiance';assert.ok(view(s,a,'world').beastPower.utilities.some(u=>u.key==='prismatic-radiance'));assert.ok(!view(s,a,'world').beastPower.utilities.some(u=>u.key==='astral-sovereignty'));
 assert.equal(turn(release,'attempt').status,'rejected');
 // Actual local observed attack is needed for the creature to choose release.
 s.actors.a.location=s.actors[a].location;s.actors.a.attribute=50;if(!s.actors.a.knowledge.includes('fact-species-glasswing'))s.actors.a.knowledge.push('fact-species-glasswing');
 const strike=resolve(s,{requestId:'provoke-manifestation',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'attempt',targetId:scope+'-strike-a'},'player');assert.equal(strike.result.success,true,JSON.stringify(strike.result));s=strike.state;
 const hp=s.actors[a].living.health.maxHp,resource=s.actors[a].mana,activation=turn(release,'attempt');assert.equal(activation.evolvedAbility.name,'Prismatic Radiance');assert.equal(s.actors[a].mana,resource-10);assert.equal(s.actors[a].living.health.maxHp,hp);assert.equal(s.biologicalForms[a].form,'prismatic-glasswing');assert.equal(activation.evolvedAbility.until,s.time+90);
 assert.equal(view(s,a,'world').beastPower.manifestation.name,'Prismatic Radiance');assert.equal(evolvedAttack(s,a,s.targets[scope+'-ability-prismatic-glasswing-a']),12);
 assert.equal(evolvedProtection(s,a,{onSuccess:{damage:20,damageKind:'magical'}},true).report.absorbed,4);
 assert.equal(turn(release,'attempt').status,'rejected');s.time=s.evolvedAbilities[a].readyAt;s.actors[a].agency.routine.nextAt=s.time;
 const hit=turn(scope+'-ability-prismatic-glasswing-a','attempt');assert.equal(hit.evolvedAbility.name,'Prism Discharge');assert.equal(view(s,a,'world').beastPower.manifestation.name,'Prismatic Radiance');assert.equal(s.evolvedAbilities[a].manifestationReceipt,Object.keys(s.history).find(k=>s.history[k].result.evolvedAbility?.name==='Prismatic Radiance'));
 s.time=activation.evolvedAbility.until;assert.equal(view(s,a,'world').beastPower.manifestation,undefined);assert.equal(evolvedAttack(s,a,s.targets[scope+'-ability-prismatic-glasswing-a']),0);validate(s);
 assert.equal(s.targets[release].context.uses,1);
 const secondStrike=resolve(s,{requestId:'provoke-second-release',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'attempt',targetId:scope+'-strike-a'},'player');assert.equal(secondStrike.result.status,'committed',JSON.stringify(secondStrike.result));s=secondStrike.state;
 const reserve=s.actors[a].mana,repeated=turn(release,'attempt');assert.equal(repeated.evolvedAbility.name,'Prismatic Radiance');assert.equal(s.actors[a].mana,reserve-10);assert.equal(repeated.evolvedAbility.until,s.time+90);validate(s);
});

test('a river subtype can traverse a surveyed submerged passage but another subtype cannot',()=>{
 const options={campaignId:'river-route',playerName:'Rill',region:'lythria',creation:{origin:'commoner',race:'beastfolk',subtype:'river-beastfolk'}};
 let s=createStartingWorld(options),ruin='lythria-ruin',route=ruin+'-natural-passage';
 const act=(intent,targetId)=>{const q={requestId:'river-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId},r=resolve(s,q,'player');s=r.state;return r.result;};
 assert.equal(act('move','road-lythria-ruin').status,'committed');assert.equal(act('move',route).reason,'route-unknown');
 // A real survey supplies the existing resolved access fact. This fixture
 // grants no route knowledge or proof outside the resolver.
 s.actors.a.attribute=50;assert.equal(act('attempt',ruin+'-a-careful').success,true);
 const alternate=structuredClone(s);alternate.actors.a.living.subtype='cliff-beastfolk';
 const q={requestId:'wrong-subtype',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'move',targetId:route};
 assert.equal(resolve(alternate,q,'player').result.reason,'racial-capability');
 assert.equal(act('move',route).elapsed,300);assert.equal(s.actors.a.location,ruin+'-chamber');validate(s);
});

test('alternative Glasswing branch grants durable anatomy rather than the resonance branch, and the chosen form cannot be stacked',()=>{
 let s=createStartingWorld({campaignId:'basalt-branch',playerName:'Mira',region:'asteria'}),a='wildlife-asteria',scope='wild-asteria';
 function turn(targetId,intent){s.actors[a].agency.goals=[{id:'test',intent,targetId,motive:'growth',priority:100,repeat:false,done:false}];s.actors[a].agency.routine.nextAt=s.time;const q={requestId:'branch-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:a,intent:'npc-turn',targetId:a};const r=resolve(s,q,'world');if(r.result.status==='committed'){s=r.state;validate(s);}return r.result;}
 assert.equal(turn(scope+'-biology-impact-bracing','demonstrate').success,true);assert.equal(turn(scope+'-biology-scale-density','demonstrate').success,true);
 assert.equal(turn(scope+'-evolve-basalt-glasswing','attempt').evolution.form,'basalt-glasswing');assert.equal(s.actors[a].living.health.maxHp,112);assert.equal(view(s,a,'world').biologicalForm.kineticResistance,20);assert.equal(turn(scope+'-biology-wing-load','demonstrate').status,'rejected');
 const move={requestId:'enter',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'move',targetId:'road-'+scope};s=resolve(s,move,'player').state;
 const old=s.actors[a].mana,ability=scope+'-ability-basalt-glasswing-a';assert.equal(turn(scope+'-ability-prismatic-glasswing-a','attempt').status,'rejected');
 const result=turn(ability,'attempt');assert.equal(result.evolvedAbility.name,'Basalt Ram');assert.equal(s.actors[a].mana,old-5);assert.equal(turn(ability,'attempt').status,'rejected');assert.equal(s.evolvedAbilities[a].readyAt,result.evolvedAbility.readyAt);
 const damaged=structuredClone(s);delete damaged.history[damaged.evolvedAbilities[a].receipt];assert.throws(()=>validate(damaged),/evolved ability receipt/);
});
test('species aptitude limits coherent branch eligibility without assigning any attained form',()=>{
 let s=createStartingWorld({campaignId:'dense-potential',playerName:'Mira'}),a='wildlife-asteria';s.actors[a].wildlife.potential='glasswing-dense';validate(s);assert.equal(view(s,a,'world').biologicalForm,undefined);assert.deepEqual(view(s,a,'world').biologicalPotential.possibleForms,['basalt-glasswing']);
 s.actors[a].agency.goals=[{id:'test',intent:'demonstrate',targetId:'wild-asteria-biology-wing-load',motive:'growth',priority:100,repeat:false,done:false}];s.actors[a].agency.routine.nextAt=s.time;
 const q={requestId:'ineligible-proof',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:a,intent:'npc-turn',targetId:a};assert.equal(resolve(s,q,'world').result.status,'rejected');assert.equal(s.actors[a].living.evidence,undefined);
 const bad=structuredClone(s);bad.actors[a].wildlife.potential='frostmaw-stalker';assert.throws(()=>validate(bad),/individual wildlife/);
});

test('Shadowfang evolves through distinct predatory proofs and uses a paid pounce, not a Frostmaw magical ability',()=>{
 let s=createStartingWorld({campaignId:'shadowfang-branch',playerName:'Mira',region:'dravaryn'}),a='wildlife-dravaryn',scope='wild-dravaryn';
 function turn(targetId,intent){s.actors[a].agency.goals=[{id:'test',intent,targetId,motive:'growth',priority:100,repeat:false,done:false}];s.actors[a].agency.routine.nextAt=s.time;const q={requestId:'wolf-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:a,intent:'npc-turn',targetId:a};const r=resolve(s,q,'world');if(r.result.status==='committed'){s=r.state;validate(s);}return r.result;}
 assert.equal(turn(scope+'-biology-silent-pursuit','demonstrate').success,true);assert.equal(turn(scope+'-biology-precision-bite','demonstrate').success,true);
 assert.equal(turn(scope+'-evolve-shadowfang','attempt').evolution.form,'shadowfang');assert.equal(s.actors[a].living.health.maxHp,68);assert.equal(evolvedAttack(s,a,s.targets[scope+'-retaliate-a']),9);
 const move={requestId:'enter-wolf',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'move',targetId:'road-'+scope};s=resolve(s,move,'player').state;
 assert.equal(turn(scope+'-ability-rimefang-a','attempt').status,'rejected');const before=s.actors[a].mana,r=turn(scope+'-ability-shadowfang-a','attempt');assert.equal(r.evolvedAbility.name,'Shadowfang Pounce');assert.equal(s.actors[a].mana,before-6);assert.equal(r.evolvedAbility.readyAt,s.time+25);
});

test('five opening wildlife species have coherent, non-interchangeable branches with real environmental and kinetic adaptations',()=>{
 let s=createStartingWorld({campaignId:'tideclaw-adapt',playerName:'Mira',region:'lythria'}),a='wildlife-lythria',scope='wild-lythria',sp='species-tideclaw';
 for(const species of ['reedhart','glasswing','frostmaw','tideclaw','thornstag'])assert.ok(speciesBiologicalForms('species-'+species).length>=2);
 const population=s.biospheres[scope].populations[sp];
 function turn(targetId,intent){s.actors[a].agency.goals=[{id:'test',intent,targetId,motive:'growth',priority:100,repeat:false,done:false}];s.actors[a].agency.routine.nextAt=s.time;const q={requestId:'coast-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:a,intent:'npc-turn',targetId:a};const r=resolve(s,q,'world');if(r.result.status==='committed'){s=r.state;validate(s);}return r.result;}
 // Isolate lineage, resource and protection assertions from a legitimate failed roll.
 s.actors[a].attribute=24;s.actors[a].wildlife.potential='tideclaw-salt';
 assert.equal(turn(scope+'-biology-shell-bracing','demonstrate').status,'rejected');
 assert.equal(turn(scope+'-biology-salt-endurance','demonstrate').success,true);
 assert.equal(turn(scope+'-biology-shell-resonance','demonstrate').success,true);
 const first=turn(scope+'-evolve','attempt');assert.equal(first.success,true,JSON.stringify(first));assert.equal(first.evolution.form,'salt-tideclaw');
 assert.equal(s.actors[a].living.health.maxHp,65);assert.equal(s.biospheres[scope].populations[sp],population);
 assert.equal(view(s,a,'world').biologicalForm.environmentResistance,30);
 const hazard={onSuccess:{damage:20,damageKind:'environment'}};
 assert.equal(evolvedProtection(s,a,hazard,true).plan.onSuccess.damage,14);
 assert.equal(evolvedProtection(s,a,{onSuccess:{damage:20,damageKind:'kinetic'}},true).report,undefined);
 assert.equal(turn(scope+'-evolve-iron-tideclaw','attempt').status,'rejected');
 assert.equal(turn(scope+'-biology-deep-current','demonstrate').success,true);
 assert.equal(turn(scope+'-biology-sustained-brine','demonstrate').success,true);
 const advanced=turn(scope+'-evolve-pearltide-tideclaw','attempt');assert.equal(advanced.success,true,JSON.stringify(advanced));assert.equal(advanced.evolution.form,'pearltide-tideclaw');assert.equal(s.actors[a].living.health.maxHp,87);assert.equal(s.biologicalForms[a].prior.form,'salt-tideclaw');assert.equal(evolvedProtection(s,a,hazard,true).plan.onSuccess.damage,11);assert.equal(s.biospheres[scope].populations[sp],population);
});

test('advanced morph needs its actual parent and new evidence, retains the parent receipt and replaces ordinary attack and ability',()=>{
 let s=createStartingWorld({campaignId:'advanced-glasswing',playerName:'Mira',region:'asteria'}),a='wildlife-asteria',scope='wild-asteria';
 function turn(targetId,intent){s.actors[a].agency.goals=[{id:'test',intent,targetId,motive:'growth',priority:100,repeat:false,done:false}];s.actors[a].agency.routine.nextAt=s.time;const q={requestId:'ascend-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:a,intent:'npc-turn',targetId:a};const r=resolve(s,q,'world');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'world').result,r.result);}return r.result;}
 assert.equal(turn(scope+'-biology-sustained-prism','demonstrate').status,'rejected');
 assert.equal(turn(scope+'-biology-wing-load','demonstrate').success,true);assert.equal(turn(scope+'-biology-scale-resonance','demonstrate').success,true);
 assert.equal(turn(scope+'-evolve','attempt').evolution.form,'prismatic-glasswing');
 assert.ok(view(s,a,'world').beastPower.utilities.some(x=>x.key==='prismatic-reconstitution'));assert.ok(!view(s,a,'world').beastPower.utilities.some(x=>x.key==='basalt-reconstitution'||x.key==='starblood-refraction'));
 const prior=structuredClone(s.biologicalForms[a]),pop=s.biospheres[scope].populations['species-glasswing'];
 assert.deepEqual(view(s,a,'world').biologicalForm.nextForms,['aurora-glasswing']);
 assert.equal(turn(scope+'-biology-layered-bracing','demonstrate').status,'rejected');
 assert.equal(turn(scope+'-evolve-aurora-glasswing','attempt').status,'rejected');
 assert.equal(turn(scope+'-biology-sustained-prism','demonstrate').success,true);assert.equal(turn(scope+'-biology-aerial-resonance','demonstrate').success,true);
 const r=turn(scope+'-evolve-aurora-glasswing','attempt');
 assert.equal(r.evolution.form,'aurora-glasswing');assert.equal(r.evolution.previousForm,'prismatic-glasswing');assert.deepEqual(s.biologicalForms[a].prior,prior);
 assert.ok(view(s,a,'world').beastPower.utilities.some(x=>x.key==='prismatic-reconstitution'));
 s.actors[a].living.health.hp-=12;s.actors[a].living.health.injuries.push({id:'damaged-scales',site:'scales',description:'Damaged scales',blocks:['scales']});assert.equal(turn(scope+'-utility-prismatic-reconstitution','rest').status,'rejected');s.actors[a].living.health.injuries=[];
 const recovered=turn(scope+'-utility-prismatic-reconstitution','rest');assert.equal(recovered.status,'committed',JSON.stringify(recovered));assert.equal(recovered.health.hpDelta,12);assert.equal(recovered.evolvedAbility.form,'prismatic-reconstitution');
 assert.equal(turn(scope+'-utility-basalt-reconstitution','rest').status,'rejected');
 assert.equal(s.actors[a].living.health.maxHp,126);assert.equal(s.biospheres[scope].populations['species-glasswing'],pop);assert.equal(evolvedAttack(s,a,s.targets[scope+'-retaliate-a']),8);
 const bad=structuredClone(s);delete bad.biologicalForms[a].prior;assert.throws(()=>validate(bad),/biological lineage/);
 const move={requestId:'advanced-visitor',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'move',targetId:'road-'+scope};s=resolve(s,move,'player').state;
 assert.equal(turn(scope+'-ability-prismatic-glasswing-a','attempt').status,'rejected');
 const before=s.actors[a].mana,ability=turn(scope+'-ability-aurora-glasswing-a','attempt');
 assert.equal(ability.evolvedAbility.name,'Aurora Cascade');assert.equal(s.actors[a].mana,before-14);assert.equal(ability.evolvedAbility.readyAt,s.time+60);
});

// Established familiarity is fixture context, not a granted evolution or obedience.
test('a familiar wild creature may accept local companionship without control, money or native progression',()=>{
 let s=createStartingWorld({campaignId:'beast-companion',playerName:'Mira',region:'asteria'}),b='wildlife-asteria',target='local-beast-approach';
 const req=(intent,targetId,inputs)=>({requestId:'companion-'+s.revision+'-'+intent,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId,...(inputs?{inputs}:{})});
 const move=resolve(s,req('move','road-wild-asteria'),'player');assert.equal(move.result.status,'committed');s=move.state;
 s.targets[target]={location:s.actors[b].location,progress:0,social:{npc:b,kind:'greet',seconds:3}};validate(s);
 const terms={purpose:'invite-party',utterance:'I gesture for the creature to accompany me.'};
 const prior=structuredClone(s);prior.actors[b].agency.relationships.a={trust:0,respect:0,affection:0,fear:40,resentment:0,loyalty:0,dependence:0,compatibility:0};
 const refusal=resolve(prior,req('interact',target,terms),'player');assert.equal(refusal.result.social.outcome,'declined');assert.equal(partyAgreements(refusal.state,'a').length,0);
 s.actors[b].agency.relationships.a={trust:85,respect:0,affection:0,fear:0,resentment:0,loyalty:0,dependence:0,compatibility:0};validate(s);
 const paid=resolve(s,req('interact',target,{...terms,rewardShare:1}),'player');assert.equal(paid.result.status,'rejected');
 const before=structuredClone(s.actors[b]),money=structuredClone(s.economy.balances),forms=structuredClone(s.biologicalForms),q=req('interact',target,terms),accepted=resolve(s,q,'player');assert.equal(accepted.result.status,'committed',JSON.stringify(accepted.result));assert.equal(accepted.result.social.outcome,'accepted');assert.equal(accepted.result.social.dialogue.reply,undefined);s=accepted.state;validate(s);
 const p=partyAgreements(s,'a')[0];assert.equal(p.companion,b);assert.equal(s.actors[b].controller,before.controller);assert.deepEqual(s.actors[b].living,before.living);assert.equal(s.actors[b].mana,before.mana);assert.deepEqual(s.economy.balances,money);assert.deepEqual(s.biologicalForms,forms);assert.deepEqual(resolve(s,q,'player').result,accepted.result);
 const strike=s.targets['wild-asteria-retaliate-a'];
 assert.equal(beastCompanionTruce(s,b,'a'),true);assert.equal(prepareInstinct(s,{actorId:b,intent:'attempt'},strike).reason,'beast-companion-truce');
 const attacked=structuredClone(s);attacked.actors[b].agency.memory.push({actorId:'a',targetId:'wild-asteria-strike-a',intent:'attempt',outcome:'attacked-hit',revision:s.revision,time:s.time});
 assert.equal(prepareInstinct(attacked,{actorId:b,intent:'attempt'},strike),null);
 const fearful=structuredClone(s);fearful.actors[b].agency.relationships.a.fear=60;assert.equal(partyCanSupport(fearful,p.id),undefined);assert.equal(beastCompanionTruce(fearful,b,'a'),false);
 const out=resolve(s,req('interact',target,{purpose:'leave-party',agreement:p.id,utterance:'I gesture that it may go.'}),'player');assert.equal(out.result.social.outcome,'withdrawn');assert.equal(partyAgreements(out.state,'a').length,0);validate(out.state);
});

test('ordinary handling earns familiarity and coaching offers an independent biological proof rather than granting evolution',()=>{
 let s=createStartingWorld({campaignId:'beast-training',playerName:'Mira',region:'valedorn'}),b='wildlife-valedorn',scope='wild-valedorn';
 const handling=scope+'-handling',greeting='greet-'+b;
 const req=(actorId,intent,targetId,inputs)=>({requestId:'training-'+s.revision+'-'+intent,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId,intent,targetId,...(inputs?{inputs}:{})});
 const act=(intent,targetId,inputs)=>{const q=req('a',intent,targetId,inputs),out=resolve(s,q,'player');if(out.result.status==='committed')s=out.state;return out.result;};
 assert.equal(act('move','road-'+scope).status,'committed');
 // Known field identification is fixture context, not familiarity or a biological proof.
 if(!s.actors.a.knowledge.includes('fact-species-reedhart'))s.actors.a.knowledge.push('fact-species-reedhart');
 s.actors.a.attribute=50;s.actors.a.mana=100;validate(s);
 const terms={purpose:'invite-party',utterance:'I invite the animal to accompany me.'};
 const bondTerms={purpose:'bond-beast',utterance:'I offer an enduring partnership.'};
 assert.equal(act('interact',greeting,bondTerms).reason,'beast-bond-capability');
 assert.equal(act('interact',greeting,terms).social.outcome,'declined');
 const before=s.actors[b].mana,initial=s.actors.a.mana;
 const hostile=structuredClone(s);hostile.actors[b].agency.relationships.a={trust:0,respect:0,affection:0,fear:50,resentment:0,loyalty:0,dependence:0,compatibility:0};
 assert.equal(resolve(hostile,req('a','apprentice',handling),'player').result.reason,'beast-training-willingness');
 const proof=Object.entries(s.targets).find(([,t])=>t.biologicalTrial?.actor===b&&!t.nativeChallenge.prerequisites.length)[0],coach=proof+'-coaching';
 assert.equal(act('work',coach).status,'rejected');
 let lessons=0;
 while((s.actors[b].agency.relationships.a?.trust??0)<70&&lessons<15){
  const r=act('apprentice',handling);assert.equal(r.success,true,JSON.stringify(r));assert.equal(r.occupation.beastTraining.actor,b);lessons++;
 }
 assert.ok(lessons>1);assert.equal(s.actors.a.career['beast-training'].cp,lessons);assert.equal(s.actors.a.mana,initial-lessons);assert.equal(s.actors[b].mana,before);assert.equal(s.biologicalForms?.[b],undefined);
 // An ordinary travelling relationship can mature without dismissing the
 // creature or losing its history. The same independent acceptance gates apply.
 const invitation=act('interact',greeting,terms);assert.equal(invitation.social.outcome,'accepted');
 const ordinary=partyAgreements(s,'a')[0];assert.equal(ordinary.beastBond,undefined);
 const afraid=structuredClone(s);afraid.actors[b].agency.relationships.a.fear=35;
 const unwilling=resolve(afraid,req('a','interact',greeting,bondTerms),'player');assert.equal(unwilling.result.social.outcome,'declined');assert.equal(partyAgreements(unwilling.state,'a')[0].id,ordinary.id);
 const upgrade=req('a','interact',greeting,bondTerms),accepted=resolve(s,upgrade,'player');assert.equal(accepted.result.social.outcome,'accepted');s=accepted.state;
 const bond=partyAgreements(s,'a')[0];assert.equal(bond.beastBond,true);assert.equal(bond.supersedes,ordinary.id);assert.equal(partyAgreements(s,'a').length,1);assert.equal(s.history[ordinary.id].result.social.party.beastBond,undefined);assert.deepEqual(resolve(s,upgrade,'player').result,accepted.result);
 assert.equal(act('interact',greeting,bondTerms).social.outcome,'declined');assert.equal(partyAgreements(s,'a')[0].id,bond.id);
 const injured=structuredClone(s);injured.actors[b].living.health.hp=1;assert.equal(partyAgreements(injured,'a')[0].id,bond.id);assert.equal(partyCanSupport(injured,bond.id),undefined);
 // Local combat evidence fixture exercises the existing group-action planner.
 // A witnessed attack is required; neither membership nor the cue grants cover.
 const defended=structuredClone(s),foe='guide-valedorn',attack='test-bonded-cover-attack';
 defended.actors[foe].location=defended.actors[b].location;
 defended.actors[b].agency.personality.compassion=65;
 defended.targets[attack]={location:defended.actors[b].location,progress:0,context:{actorId:foe,description:'Observed strike',dc:1,cost:1,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:5,damageKind:'kinetic',repeatable:true}};
 assert.equal(expeditionCoverTargets(defended,b).length,0);
 defended.actors[b].agency.memory.push({actorId:foe,targetId:attack,intent:'attempt',outcome:'party-witness-hit',revision:s.revision+1,time:s.time});
 const covers=expeditionCoverTargets(defended,b);assert.equal(covers.length,1);assert.equal(covers[0].combat.ally,'a');assert.equal(covers[0].combat.agreement,'party:'+bond.id);
 assert.equal(prepareGroup(defended,{actorId:b},covers[0],3).mode,'cover');
 defended.actors[b].living.health.hp=1;assert.equal(expeditionCoverTargets(defended,b).length,0);assert.equal(prepareGroup(defended,{actorId:b},covers[0],3).reason,'combat-group-capability');
 // Keep this specimen focused on the ordinary candidate generated by the
 // coaching receipt, not a pre-authored evolution goal.
 s.actors[b].agency.goals=[];s.actors[b].agency.routine.nextAt=s.time;
 const q=req('a','work',coach),out=resolve(s,q,'player');assert.equal(out.result.success,true,JSON.stringify(out.result));s=out.state;
 assert.deepEqual(out.result.occupation.beastTraining,{actor:b,trainer:'a',trial:proof});assert.ok(!s.actors[b].living.evidence?.some(e=>e.targetId===proof));
 assert.equal(s.biologicalForms?.[b],undefined);assert.deepEqual(resolve(s,q,'player').result,out.result);
 const npc=req(b,'npc-turn',b);const turn=resolve(s,npc,'world');assert.equal(turn.result.status,'committed',JSON.stringify(turn.result));assert.equal(turn.result.npcAction.targetId,proof);assert.equal(turn.result.success,true);s=turn.state;
 assert.equal(s.actors[b].mana,before-s.targets[proof].nativeChallenge.cost);assert.ok(s.actors[b].living.evidence.some(e=>e.targetId===proof));assert.equal(s.biologicalForms?.[b],undefined);validate(s);
 assert.equal(act('work',coach).reason,'beast-training-proved');assert.deepEqual(resolve(s,npc,'world').result,turn.result);
 assert.ok(s.actors.a.living.development.potential.some(g=>g.disciplines.includes('beast-handling')));
 const next=Object.entries(s.targets).find(([,t])=>t.biologicalTrial?.actor===b&&t.nativeChallenge.prerequisites.includes(s.targets[proof].nativeChallenge.capability))[0],conditioning=next+'-conditioning';
 while((s.actors.a.career['beast-training'].mastery?.handling??10)<20&&s.targets[handling].profession.uses){assert.equal(act('apprentice',handling).success,true);}
 assert.ok((s.actors.a.career['beast-training'].mastery?.handling??10)>=20);
 assert.equal(act('work',conditioning).reason,'materials-or-tools');
 if(!s.actors.a.knowledge.includes('fact-species-fen-reed'))s.actors.a.knowledge.push('fact-species-fen-reed');
 assert.equal(act('gather',scope+'-forage').success,true);const count=s.goods.stocks.a['fen-reed'];
 const material=act('work',conditioning);assert.equal(material.success,true,JSON.stringify(material));assert.equal(material.occupation.materials['fen-reed'],-1);assert.equal(s.goods.stocks.a['fen-reed']??0,count-1);assert.equal(material.occupation.beastTraining.material,'fen-reed');
 assert.ok(!s.actors[b].living.evidence.some(e=>e.targetId===next));
 s.actors[b].agency.routine.nextAt=s.time;const prepared=resolve(s,req(b,'npc-turn',b),'world');assert.equal(prepared.result.npcAction.targetId,next);assert.equal(prepared.result.success,true);s=prepared.state;validate(s);assert.ok(s.actors[b].living.evidence.some(e=>e.targetId===next));
});

test('beast strength assessment is distinct from temperament, tactical mobility and advancement',()=>{
 const calm=fieldProfile('grazer','herd',2,1,5,0,2),hostile=fieldProfile('grazer','herd',2,1,5,8,2),swift=fieldProfile('grazer','herd',2,8,5,0,2);
 assert.equal(beastPowerRank(calm),'A');assert.equal(beastPowerRank(hostile),'A');assert.equal(beastPowerRank(swift),'A');assert.equal(threatRank(calm),'A');assert.equal(threatRank(hostile),'SSS');assert.equal(threatRank(swift),'SSS');
 assert.throws(()=>beastPowerRank({}),/field profile/);
});

for(const detailedWildlife of [false,true])test('a trained handler earns a predator bond through species-appropriate provisions, not automatic obedience ('+(detailedWildlife?'detailed':'abstract')+')',()=>{
 let s=createStartingWorld({campaignId:'predator-approach',playerName:'Mira',region:'asteria',detailedWildlife}),b='wildlife-asteria',scope='wild-asteria',food='glass-hare-provision';
 // An already competent trainer fixture; familiarity and provisions are earned below.
 s.actors.a.attribute=50;s.actors.a.mana=100;(s.actors.a.career??={})['beast-training']={cp:6,skills:['handling'],qualifications:[],reputation:0,mastery:{handling:20}};
 for(const fact of ['fact-species-glasswing','fact-species-glass-hare'])if(!s.actors.a.knowledge.includes(fact))s.actors.a.knowledge.push(fact);
 validate(s);
 const act=(intent,targetId,inputs)=>{const q={requestId:'predator-'+s.revision+'-'+intent,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId,...(inputs?{inputs}:{})},r=resolve(s,q,'player');if(r.result.status==='committed'){s=r.state;assert.deepEqual(resolve(s,q,'player').result,r.result);}return r.result;};
 assert.equal(act('move','road-'+scope).status,'committed');
 const offer={purpose:'bond-beast',utterance:'I offer a willing partnership.'},greet='greet-'+b,approach=scope+'-approach';
 assert.equal(act('interact',greet,offer).social.outcome,'declined');assert.equal(act('work',approach).reason,'materials-or-tools');
 const before=s.biospheres[scope].populations['species-glass-hare'],mana=s.actors[b].mana,control=s.actors[b].controller;
 for(let i=0;i<5;i++){
  const harvest=act('gather',scope+'-provision');assert.equal(harvest.success,true,JSON.stringify(harvest));assert.equal(harvest.inventory.harvest.individuals,1);assert.equal(!!harvest.inventory.harvest.abstract,!detailedWildlife);assert.equal(s.goods.stocks.a[food],2);
  for(let n=0;n<2;n++){const r=act('work',approach);assert.equal(r.success,true,JSON.stringify(r));assert.equal(r.occupation.materials[food],-1);assert.equal(r.occupation.beastTraining.material,food);}
  assert.equal(s.goods.stocks.a[food],undefined);
 }
 assert.equal(s.biospheres[scope].populations['species-glass-hare'],before-(detailedWildlife?5:0));assert.equal(s.actors[b].agency.relationships.a.trust,60);
 assert.equal(partyAgreements(s,'a').length,0);assert.equal(act('interact',greet,offer).social.outcome,'accepted');
 assert.equal(partyAgreements(s,'a')[0].beastBond,true);assert.equal(s.actors[b].controller,control);assert.equal(s.actors[b].mana,mana);assert.equal(s.biologicalForms?.[b],undefined);validate(s);
});


test('bonded trained handler interprets actual local Frostmaw sensory discovery without borrowing the beast power',()=>{
 let s=createStartingWorld({campaignId:'beast-sense-cooperation',playerName:'Mira',region:'dravaryn'}),b='wildlife-dravaryn',scope='wild-dravaryn',greet='greet-'+b,fact='fact-frostmaw-scent-trail',sense=scope+'-utility-whitefang-scent';
 const req=(actorId,intent,targetId,inputs)=>({requestId:'sense-'+s.revision+'-'+intent,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId,intent,targetId,...(inputs?{inputs}:{})});
 const act=(intent,targetId,inputs)=>{const q=req('a',intent,targetId,inputs),r=resolve(s,q,'player');if(r.result.status==='committed'){s=r.state;assert.deepEqual(resolve(s,q,'player').result,r.result);}return r.result;};
 const signal={purpose:'read-beast-signals',utterance:'I watch for its signals.'};
 assert.equal(act('move','road-'+scope).status,'committed');
 // Established competence and familiarity are fixture context; bond, discovery
 // and communication below are all actual independent resolver transactions.
 (s.actors.a.career??={})['beast-training']={cp:6,skills:['handling'],qualifications:[],reputation:0,mastery:{handling:20}};
 s.actors[b].agency.relationships.a={trust:85,respect:0,affection:0,fear:0,resentment:0,loyalty:0,dependence:0,compatibility:0};validate(s);
 assert.equal(act('interact',greet,signal).reason,'beast-sense-capability');
 assert.equal(act('interact',greet,{purpose:'bond-beast',utterance:'I offer a willing partnership.'}).social.outcome,'accepted');
 assert.equal(act('interact',greet,signal).social.outcome,'declined');
 assert.ok(!s.actors.a.knowledge.includes(fact));assert.ok(!s.actors[b].knowledge.includes(fact));
 assert.equal(view(s,'a','player').party[0].senseRequest.inputs.purpose,'read-beast-signals');
 const before=s.actors[b].mana,control=s.actors[b].controller;
 s.actors[b].agency.goals=[{id:'sense',intent:'attempt',targetId:sense,motive:'growth',priority:100,repeat:false,done:false}];s.actors[b].agency.routine.nextAt=s.time;
 const q=req(b,'npc-turn',b),r=resolve(s,q,'world');assert.equal(r.result.evolvedAbility?.name,'Whitefang Scent',JSON.stringify(r.result));s=r.state;validate(s);assert.deepEqual(resolve(s,q,'world').result,r.result);
 assert.equal(s.actors[b].mana,before-3);assert.ok(s.actors[b].knowledge.includes(fact));assert.ok(!s.actors.a.knowledge.includes(fact));
 const afraid=structuredClone(s);afraid.actors[b].agency.relationships.a.fear=60;assert.equal(resolve(afraid,req('a','interact',greet,signal),'player').result.social.outcome,'declined');
 const untrained=structuredClone(s);untrained.actors.a.career['beast-training'].mastery.handling=10;assert.equal(resolve(untrained,req('a','interact',greet,signal),'player').result.reason,'beast-sense-capability');
 const away=structuredClone(s);away.actors.a.location='dravaryn-capital';assert.equal(resolve(away,req('a','interact',greet,signal),'player').result.status,'rejected');
 const injured=structuredClone(s);injured.actors[b].living.health.injuries.push({id:'hurt-head',site:'head',description:'Head injury',blocks:['head']});assert.equal(resolve(injured,req('a','interact',greet,signal),'player').result.social.outcome,'declined');
 const trainerMana=s.actors.a.mana,beastMana=s.actors[b].mana,shared=act('interact',greet,signal);assert.equal(shared.social.outcome,'shared');assert.equal(shared.social.topic,fact);assert.equal(shared.social.dialogue.reply,undefined);assert.ok(s.actors.a.knowledge.includes(fact));assert.equal(s.actors.a.mana,trainerMana);assert.equal(s.actors[b].mana,beastMana);assert.equal(s.actors[b].controller,control);
 assert.equal(act('interact',greet,signal).social.outcome,'declined');validate(s);
});


test('a willing bonded Reedhart carries its trained companion on one specifically permitted local route',()=>{
 let s=createStartingWorld({campaignId:'mounted-reedhart',playerName:'Mira',region:'valedorn'}),b='wildlife-valedorn',scope='wild-valedorn',greet='greet-'+b,road='road-'+scope+'-ruin';
 const req=(intent,targetId,inputs)=>({requestId:'mount-'+s.revision+'-'+intent,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId,...(inputs?{inputs}:{})});
 const act=(intent,targetId,inputs)=>{const q=req(intent,targetId,inputs),r=resolve(s,q,'player');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'player').result,r.result);}return r.result;};
 assert.equal(act('move','road-'+scope).status,'committed');(s.actors.a.career??={})['beast-training']={cp:6,skills:['handling'],qualifications:[],reputation:0,mastery:{handling:20}};s.actors[b].agency.relationships.a={trust:85,respect:0,affection:0,fear:0,resentment:0,loyalty:0,dependence:0,compatibility:0};validate(s);
 const offer={purpose:'request-mount',route:road,utterance:'May I ride with you along this trail?'};
 assert.equal(act('interact',greet,offer).reason,'mount-capability');assert.equal(act('interact',greet,{purpose:'bond-beast',utterance:'I offer a willing partnership.'}).social.outcome,'accepted');
 assert.equal(act('interact',greet,{...offer,route:'road-'+scope+'-return'}).social.outcome,'declined');
 const q=req('interact',greet,offer),r=resolve(s,q,'player');assert.equal(r.result.social?.outcome,'accepted',JSON.stringify(r.result));s=r.state;validate(s);
 assert.equal(act('move',road,{mount:'missing-permission'}).reason,'mount-permission');const afraid=structuredClone(s);afraid.actors[b].agency.relationships.a.fear=60;assert.equal(resolve(afraid,req('move',road,{mount:q.requestId}),'player').result.status,'rejected');
 const expired=structuredClone(s);expired.time=r.result.social.mount.expiresAt+1;assert.equal(resolve(expired,req('move',road,{mount:q.requestId}),'player').result.reason,'mount-permission');
 const before=s.actors[b].mana,control=s.actors[b].controller,pop=s.biospheres[scope].populations['species-reedhart'];const move=act('move',road,{mount:q.requestId});assert.equal(move.status,'committed',JSON.stringify(move));assert.equal(move.elapsed,1170);assert.equal(move.movement.mount.beast,b);assert.equal(move.movement.mount.manaDelta,-4);assert.equal(s.actors[b].mana,before-4);assert.equal(s.actors[b].location,s.actors.a.location);assert.equal(s.actors[b].controller,control);assert.equal(s.biospheres[scope].populations['species-reedhart'],pop);assert.equal(act('move','road-'+scope+'-ruin-return',{mount:q.requestId}).reason,'mount-permission');validate(s);
});
