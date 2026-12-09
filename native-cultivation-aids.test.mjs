import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,nativeProgressionOptions} from './engine.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';
import {prepareArcane,applyArcane} from './arcane.mjs';
import {prepareMartial} from './martial.mjs';
import {prepareCultivationAid,cultivationAidCandidates} from './cultivation-aids.mjs';
import {equipmentCondition} from './crafted-equipment.mjs';
const make=(discipline='arcane',region='asteria',progressionDifficulty='high')=>createStartingWorld({campaignId:'native-aid-'+discipline,playerName:'Mira',region,creation:{origin:'commoner',discipline},progressionDifficulty});
const q=(s,intent,targetId)=>({requestId:'aid-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId});
function step(s,intent,targetId){const out=resolve(s,q(s,intent,targetId),'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));return out;}
function practice(s){const a='a',m=s.arcane[a],p={law:m.law,kind:'ignite',seconds:30,dc:1},t={location:s.actors.a.location,progress:0,arcane:p};if(m.circle<0){const plan=prepareArcane(s,{actorId:a},t);assert.equal(plan.reason,undefined);applyArcane(s,{actorId:a},plan,true);}s.targets['aid-study']={location:s.actors.a.location,progress:0,arcane:{law:m.law,kind:'study-principle',subject:'flame',effort:1,seconds:60,dc:1}};return s.targets['aid-study'];}
test('finite purchased quartz funds exactly one assisted Arcane preparation and no breakthrough',()=>{
 let s=make();s.actors.a.attribute=100;s.economy.balances.a=100;s=step(s,'buy','buy-lucent-quartz').state;
 assert.equal(s.goods.stocks.a['lucent-quartz'],1);const t=practice(s),plain=prepareArcane(s,{actorId:'a'},t);assert.equal(plain.reason,undefined);
 const option=nativeProgressionOptions(s,'a','player').find(x=>x.cultivationAid?.item==='lucent-quartz'&&x.kind==='study-principle'&&x.subject==='flame');assert.ok(option);
 const req=q(s,'cultivate-arcane',option.targetId),out=resolve(s,req,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.cultivationAid.factor,3);assert.equal(out.state.goods.stocks.a['lucent-quartz'],undefined);assert.equal(out.state.arcane.a.study.flame,plain.gain*3);assert.equal(out.state.arcane.a.circle,0);assert.equal(out.state.actors.a.mana,s.actors.a.mana-plain.action.cost);assert.deepEqual(resolve(out.state,req,'player'),out);assert.equal(resolve(out.state,q(out.state,'cultivate-arcane',option.targetId),'player').result.reason,'cultivation-aid');validate(out.state);
});
test('crafted Verdan medicine uses real provenance and is consumed by conditioning rather than restoring HP',()=>{
 let s=make('martial','elaris');s.actors.a.attribute=100;s.economy.balances.a=100;
 s.actors.a.career={...s.actors.a.career,alchemy:{cp:6,skills:['preparation'],qualifications:['field-alchemy'],reputation:0,mastery:{preparation:80}}};
 for(const id of ['buy-verdan-root','buy-verdan-root','buy-medicine-solvent','buy-hunt-alchemy-tools'])s=step(s,'buy',id).state;
 const crafted=step(s,'craft','brew-verdan-cultivation-tonic');s=crafted.state;const item=crafted.result.inventory.creation.item;assert.equal(s.goods.items[item].creationRecord.design,'brew-verdan-cultivation-tonic');assert.equal(s.goods.stocks.a[item],1);
 const base=s.targets['mc-condition-flesh'],t={location:s.actors.a.location,progress:0,martial:{...base.martial}};
 s.targets['aid-medicine']={...t,cultivationAid:{kind:'medicine',item}};const plain=prepareMartial(s,{actorId:'a'},t);assert.equal(plain.reason,undefined);
 const hp=s.actors.a.living.health.hp,out=step(s,'cultivate-martial','aid-medicine');assert.ok(out.result.cultivationAid.factor>=2);assert.equal(out.state.goods.stocks.a[item],undefined);assert.equal(out.state.martial.a.training.flesh,plain.gain*out.result.cultivationAid.factor);assert.equal(out.state.actors.a.living.health.hp,hp);validate(out.state);
});
test('a constructed practice chamber has actual local title, quality and wear',()=>{
 let s=make();s.actors.a.attribute=100;s.economy.balances.a=100;
 s.actors.a.career={...s.actors.a.career,smithing:{cp:6,skills:['forging'],qualifications:['beast-forging'],reputation:0,mastery:{forging:80}}};
 for(const id of [...Array(4).fill('buy-lucent-quartz'),...Array(4).fill('buy-forge-backing'),'buy-hunt-smith-tools'])s=step(s,'buy',id).state;
 const built=step(s,'craft','build-lucent-practice-chamber');s=built.state;const item=built.result.inventory.creation.item,condition=equipmentCondition(s,item);assert.ok(condition.remaining>0);
 const t=practice(s);s.targets['aid-facility']={...t,cultivationAid:{kind:'facility',item}};const plain=prepareArcane(s,{actorId:'a'},t),out=step(s,'cultivate-arcane','aid-facility');
 assert.equal(out.result.cultivationAid.condition.wear,1);assert.equal(equipmentCondition(out.state,item).remaining,condition.remaining-1);assert.equal(out.state.arcane.a.study.flame,plain.gain*out.result.cultivationAid.factor);validate(out.state);
});
test('household focus stays in family inventory and cannot be used by an outsider',()=>{
 const s=make(),id='aurevane-head',t=s.targets['aurevane-study'],house='house-aurevane',item='ancestral-arcane-focus';assert.equal(s.goods.stocks[house][item],1);
 const teacher=s.actors[id],m=s.arcane[id];if(m.circle<0)applyArcane(s,{actorId:id},prepareArcane(s,{actorId:id},s.targets['aurevane-ignite']),true);
 const assisted={...t,cultivationAid:{kind:'treasure',item}},p=prepareArcane(s,{actorId:id},t),base=p.gain,plan=prepareCultivationAid(s,{actorId:id},assisted,{arcane:p});assert.equal(plan.factor,4);assert.equal(p.gain,base*4);assert.equal(s.goods.stocks[house][item],1);
 s.actors.a.location=teacher.location;assert.equal(prepareCultivationAid(s,{actorId:'a'},assisted,{arcane:p}).reason,'cultivation-aid');
 assert.equal(make('arcane','asteria','standard').goods.items['lucent-quartz'],undefined);
});

import {beastMaterial} from './hunt-crafting.mjs';
import {prepareSoul,applySoul} from './soul.mjs';
test('rare trophies provide stronger discipline-specific study only when actually acquired',()=>{
 let s=make();s.actors.a.attribute=100;s.economy.balances.a=100;
 const item='cinderwake-core-shard',merchant='guild-adventurers';
 assert.equal(s.goods.items[item].material.properties['cultivation-arcane'],260);
 assert.equal(beastMaterial(item).material.properties['cultivation-arcane'],undefined);
 // A stock fixture represents a recovered trophy already consigned to the
 // guild. Acquisition and subsequent expenditure use real engine actions.
 s.goods.stocks[merchant][item]=1;
 s=step(s,'buy','buy-recovered-'+item).state;assert.equal(s.goods.stocks[merchant][item],undefined);
 const base=practice(s),t={...base,cultivationAid:{kind:'material',item}};
 s.targets['rare-aid']=t;const plain=prepareArcane(s,{actorId:'a'},base);
 const out=step(s,'cultivate-arcane','rare-aid');assert.equal(out.result.cultivationAid.factor,6);
 assert.equal(out.state.arcane.a.study.flame,plain.gain*6);assert.equal(out.state.goods.stocks.a[item],undefined);validate(out.state);
});
test('the Velmar Soul focus supports actual local perception study after awakening',()=>{
 const s=make('soul','lythria'),a='velmar-head',house='house-velmar',item='ancestral-soul-focus',m=s.souls[a],q={actorId:a};
 assert.equal(s.goods.stocks[house][item],1);
 if(!m.proofs.length){const p=prepareSoul(s,q,s.targets['velmar-initiation']);assert.equal(p.reason,undefined);applySoul(s,q,p,true);}
 if(m.su<1){const rest=prepareSoul(s,q,s.targets['velmar-meditate']);assert.equal(rest.reason,undefined);applySoul(s,q,rest,true);}
 const t=s.targets['velmar-study-perception'],p=prepareSoul(s,q,t),base=p.gain;
 assert.equal(p.reason,undefined);
 const aid=prepareCultivationAid(s,q,{...t,cultivationAid:{kind:'treasure',item}},{soul:p});
 assert.equal(aid.factor,4);assert.equal(p.gain,4*base);assert.equal(s.goods.stocks[house][item],1);validate(s);
});

test('concentrated compatible rare material uses two portions for a faster native attempt',()=>{
 let s=make();s.actors.a.attribute=100;s.economy.balances.a=100;
 const item='cinderwake-core-shard',merchant='guild-adventurers';
 s.goods.stocks[merchant][item]=2;
 for(let i=0;i<2;i++)s=step(s,'buy','buy-recovered-'+item).state;
 const base=practice(s),plain=prepareArcane(s,{actorId:'a'},base);
 const option=nativeProgressionOptions(s,'a','player').find(x=>x.cultivationAid?.item===item&&x.cultivationAid.intensive&&x.kind==='study-principle'&&x.subject==='flame');
 assert.ok(option);assert.equal(option.cultivationAid.factor,12);assert.equal(option.cultivationAid.amount,2);
 const t={...base,cultivationAid:{kind:'material',item,intensive:true}},p=prepareArcane(s,{actorId:'a'},base);
 const aid=prepareCultivationAid(s,{actorId:'a'},t,{arcane:p});assert.equal(aid.difficultyIncrease,8);assert.equal(p.action.dc,plain.action.dc+8);
 const req=q(s,'cultivate-arcane',option.targetId),out=resolve(s,req,'player');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(out.result.cultivationAid.factor,12);assert.equal(out.state.goods.stocks.a[item],undefined);assert.equal(out.state.arcane.a.study.flame,plain.gain*12);assert.equal(out.state.arcane.a.circle,0);assert.deepEqual(resolve(out.state,req,'player'),out);validate(out.state);
});
test('concentrated absorption rejects ordinary materials, insufficient stock and redundant acceleration',()=>{
 const s=make(),base=practice(s),actorId='a',item='cinderwake-core-shard',makePlan=()=>prepareArcane(s,{actorId},base);
 const t={...base,cultivationAid:{kind:'material',item,intensive:true}};
 s.goods.stocks.a[item]=1;assert.equal(prepareCultivationAid(s,{actorId},t,{arcane:makePlan()}).reason,'cultivation-aid');
 s.goods.stocks.a['lucent-quartz']=2;assert.equal(prepareCultivationAid(s,{actorId},{...t,cultivationAid:{kind:'material',item:'lucent-quartz',intensive:true}},{arcane:makePlan()}).reason,'cultivation-aid');
 s.goods.stocks.a[item]=2;const p=makePlan();p.sustainedRemaining=p.gain*6;
 assert.equal(prepareCultivationAid(s,{actorId},t,{arcane:p}).reason,'cultivation-aid');
 assert.equal(s.goods.stocks.a[item],2);
});

test('a failed intensive attempt pays both rare portions and native cost without learning',()=>{
 let s=make();const item='cinderwake-core-shard',actorId='a',a=s.actors.a;
 // These two already-owned trophy portions isolate the absorption attempt.
 s.goods.stocks.a[item]=2;const base=practice(s);a.attribute=20;
 const plain=prepareArcane(s,{actorId},base),modifier=Math.floor((a.attribute-10)/2)+a.proficiency+plain.modifier;
 base.arcane.dc=Math.max(1,modifier+2);
 s.targets['intensive-failure']={...base,cultivationAid:{kind:'material',item,intensive:true}};
 s.rng=0; // first ordinary engine d20 is 4
 const before=s.arcane.a.study.flame??0,mana=a.mana,stability=s.arcane.a.stability;
 const out=resolve(s,q(s,'cultivate-arcane','intensive-failure'),'player');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,false,JSON.stringify(out.result));assert.equal(out.result.roll,4);
 assert.equal(out.result.cultivationAid.amount,2);assert.equal(out.state.goods.stocks.a[item],undefined);assert.equal(out.state.arcane.a.study.flame??0,before);assert.equal(out.state.actors.a.mana,mana-plain.action.cost);assert.equal(out.state.arcane.a.stability,Math.max(0,stability-1));validate(out.state);
});

import {view} from './engine.mjs';
import {prepareRunic,applyRunic} from './runic.mjs';
import {prepareDimensional,applyDimensional} from './dimensional.mjs';
import {prepareTransmutation,applyTransmutation} from './transmutation.mjs';
import {prepareCovenant,applyCovenant} from './covenant.mjs';
import {prepareMysticism,applyMysticism,historicalMysticism} from './mysticism.mjs';
import {prepareGodhood,applyGodhood,historicalGodhood} from './godhood.mjs';
import {applyMartial} from './martial.mjs';
import {applyCultivationAid} from './cultivation-aids.mjs';

function isolatedFailure(s,a,key,item,t,prepare,apply,check){
 // The owned material stock is an isolated fixture; all support, native
 // costs and failure consequences are executed by the real owners.
 s.goods.stocks[a]??={};s.goods.stocks[a][item]=2;
 const q={actorId:a},p=prepare(s,q,t);assert.equal(p.reason,undefined,key);
 const plan=prepareCultivationAid(s,q,{...t,cultivationAid:{kind:'material',item,intensive:true}},{[key]:p});
 assert.equal(plan.reason,undefined,key);assert.ok(plan.hazard,key);
 const before=structuredClone(s);s.actors[a].mana-=p.action.cost;s.time+=p.action.seconds;
 const receipt=apply(s,q,p,false);applyCultivationAid(s,plan);
 assert.equal(receipt.success,false,key);assert.equal(s.goods.stocks[a][item],undefined,key);
 check(before,s,receipt,p);validate(s);
}
test('failed intensive Martial, Soul and Runic practice loses real personal resources and no learning',()=>{
 let s=make('martial','elaris'),a='a';
 isolatedFailure(s,a,'martial','tidevault-scale',{location:s.actors.a.location,progress:0,martial:{...s.targets['mc-condition-flesh'].martial,effort:1}},prepareMartial,applyMartial,(b,n,r)=>{
  assert.ok(r.backlash.stamina>0);assert.equal(b.actors.a.living.health.stamina-n.actors.a.living.health.stamina,r.backlash.stamina);
  assert.deepEqual(n.martial.a.training,b.martial.a.training);assert.deepEqual(n.martial.a.proofs,b.martial.a.proofs);
 });
 s=make('soul','elaris');s.actors.a.attribute=100;
 s=step(s,'cultivate-soul','elaris-soul-awaken').state;s=step(s,'cultivate-soul','elaris-soul-meditate').state;
 const t={location:s.actors.a.location,progress:0,soul:{law:s.souls.a.law,kind:'study-perception',effort:1,cost:0,su:1,seconds:120,dc:1}};
 isolatedFailure(s,a,'soul','ashglass-eye',t,prepareSoul,applySoul,(b,n,r)=>{
  assert.ok(r.backlash.coherence>0);assert.equal(b.souls.a.coherence-n.souls.a.coherence,r.backlash.coherence);assert.equal(n.souls.a.perception,b.souls.a.perception);
  assert.equal(n.souls.a.su,b.souls.a.su-1);assert.deepEqual(n.souls.a.proofs,b.souls.a.proofs);
 });
 s=make('runic','asteria');
 const target=Object.values(s.targets).find(t=>t.location===s.actors.a.location&&t.runic?.kind==='study-glyph'&&t.runic.law===s.runic.a.law&&!prepareRunic(s,{actorId:a},t).reason);
 assert.ok(target);
 isolatedFailure(s,a,'runic','cinderwake-core-shard',{...target,runic:{...target.runic,effort:1}},prepareRunic,applyRunic,(b,n,r,p)=>{
  assert.ok(r.backlash.mana>0);assert.equal(b.actors.a.mana-n.actors.a.mana,p.action.cost+r.backlash.mana);
  assert.deepEqual(n.runic.a.study,b.runic.a.study);assert.equal(n.runic.a.order,b.runic.a.order);
 });
});
test('failed spatial, Genesis and Covenant absorption uses bounded native strain and recovery owners',()=>{
 let s=make('dimensional','asteria'),a='a';s.actors.a.attribute=100;
 s=step(s,'cultivate-dimensional','spatial-awaken').state;
 const lattice=s.dimensional.a,law=s.dimensionalLaws[lattice.law];lattice.strain=law.strain-1;lattice.integrity=1;
 isolatedFailure(s,a,'dimensional','ashglass-eye',{...s.targets['spatial-study-orientation'],dimensional:{...s.targets['spatial-study-orientation'].dimensional,effort:1}},prepareDimensional,applyDimensional,(b,n,r)=>{
  assert.deepEqual(r.backlash,{strain:1,integrity:1});assert.equal(n.dimensional.a.integrity,0);assert.equal(n.dimensional.a.strain,law.strain);
  assert.deepEqual(n.dimensional.a.study,b.dimensional.a.study);assert.deepEqual(n.dimensional.a.proofs,b.dimensional.a.proofs);
 });
 const recovery={location:s.actors.a.location,progress:0,dimensional:{law:lattice.law,kind:'stabilize',effort:4,seconds:30,dc:1}};
 const repair=prepareDimensional(s,{actorId:a},recovery);assert.equal(repair.reason,undefined);applyDimensional(s,{actorId:a},repair,true);assert.ok(lattice.integrity>0);validate(s);
 s=make('transmutation','elaris');s.actors.a.attribute=100;
 for(const [intent,id] of [['attempt','genesis-perceive'],['buy','buy-genesis-nutrient-fruit'],['cultivate-transmutation','genesis-nourish'],['cultivate-transmutation','genesis-charge']])s=step(s,intent,id).state;
 isolatedFailure(s,a,'transmutation','redspire-stinger',{...s.targets['genesis-study-vital'],transmutation:{...s.targets['genesis-study-vital'].transmutation,effort:1}},prepareTransmutation,applyTransmutation,(b,n,r)=>{
  assert.ok(r.backlash.strain>0);assert.ok(r.backlash.metabolic>0);assert.equal(r.strainDelta,r.backlash.strain);assert.equal(r.metabolicDelta,-r.backlash.metabolic);
  assert.deepEqual(n.transmutation.a.study,b.transmutation.a.study);assert.deepEqual(n.transmutation.a.proofs,b.transmutation.a.proofs);
 });
 s=make('covenant','elaris');s.actors.a.attribute=100;s=step(s,'cultivate-covenant','root-perceive').state;
 const m=s.covenant.a;m.cru=view(s,a,'player').covenant.resonance.capacity;
 const target=Object.values(s.targets).find(t=>t.location===s.actors.a.location&&t.covenant?.kind==='study'&&t.covenant.law===m.law&&!prepareCovenant(s,{actorId:a},t).reason);assert.ok(target);
 isolatedFailure(s,a,'covenant','oathgrave-sigil-fragment',{...target,covenant:{...target.covenant,effort:1}},prepareCovenant,applyCovenant,(b,n,r)=>{
  assert.ok(r.backlash.strain>0);assert.equal(n.covenant.a.strain-b.covenant.a.strain,r.backlash.strain);
  assert.deepEqual(n.covenant.a.proofs,b.covenant.a.proofs);assert.deepEqual(n.covenantPacts,b.covenantPacts);assert.deepEqual(n.covenant.a.study,b.covenant.a.study);
 });
});
test('sacred and Firmament intensive failure spends only personal reserves, never patron assent or finite source stock',()=>{
 const s=make('martial','valedorn'),a='power-hearth-worker',g='deity-hearth';
 const site=s.targets['hearth-benediction'].mysticism.site,m=s.mysticism[a];
 Object.assign(m,historicalMysticism(s,a,{consecration:2,site,charge:4}));
 isolatedFailure(s,a,'mysticism','oathgrave-sigil-fragment',{...s.targets['hearth-study-liturgy'],mysticism:{...s.targets['hearth-study-liturgy'].mysticism,amount:1}},prepareMysticism,applyMysticism,(b,n,r)=>{
  assert.ok(r.backlash.charge>0);assert.equal(b.mysticism[a].charge-n.mysticism[a].charge,r.chargeSpent);
  assert.deepEqual(n.mysticism[a].liturgy,b.mysticism[a].liturgy);assert.deepEqual(n.mysticism[a].proofs,b.mysticism[a].proofs);assert.deepEqual(n.mysticismRequests,b.mysticismRequests);
 });
 Object.assign(s.divineFirmaments[g],historicalGodhood(s,g,{rank:1,deu:1000}));
 isolatedFailure(s,g,'godhood','oathgrave-sigil-fragment',{...s.targets['hearth-align'],godhood:{...s.targets['hearth-align'].godhood,amount:1}},prepareGodhood,applyGodhood,(b,n,r,p)=>{
  assert.equal(r.backlash.deu,p.deu);assert.equal(r.deuSpent,p.deu*2);
  assert.equal(b.divineFirmaments[g].deu-n.divineFirmaments[g].deu,r.deuSpent);assert.deepEqual(n.divineFirmaments[g].alignment,b.divineFirmaments[g].alignment);
  assert.deepEqual(n.divineFirmaments[g].proofs,b.divineFirmaments[g].proofs);assert.deepEqual(n.divineEssenceSources,b.divineEssenceSources);
 });
});

import {historicalMC01} from './martial-mc01.mjs';
test('breakthrough aid cannot replace meridian refinement, but affects the real ready condensation roll',()=>{
 let s=make('martial','dravaryn'),a='a',item='tidevault-scale';
 s.martial.a={...s.martial.a,...historicalMC01(s,a,{realm:11,refined:71,vital:1000})};
 s.goods.stocks.a[item]=1;
 const base=s.targets['mc-condense'],target={...base,cultivationAid:{kind:'material',item}};
 s.targets['aided-condensation']=target;
 assert.equal(resolve(s,q(s,'cultivate-martial','aided-condensation'),'player').result.reason,'martial-capability');assert.equal(s.goods.stocks.a[item],1);
 s.martial.a={...s.martial.a,...historicalMC01(s,a,{realm:11,refined:72,vital:1000})};
 s.actors.a.attribute=20;
 const p=prepareMartial(s,{actorId:a},base);assert.equal(p.reason,undefined);
 const modifier=Math.floor((s.actors.a.attribute-10)/2)+s.actors.a.proficiency+p.modifier;
 base.martial.dc=modifier+7;target.martial={...base.martial};
 const assisted=prepareMartial(s,{actorId:a},target),support=prepareCultivationAid(s,{actorId:a},target,{martial:assisted});
 assert.equal(support.mode,'breakthrough');assert.equal(support.proofModifier,5);assert.equal(assisted.modifier,p.modifier+5);assert.equal(assisted.p.vitalCost,p.p.vitalCost);
 assert.ok(nativeProgressionOptions(s,a,'player').some(x=>x.cultivationAid?.mode==='breakthrough'&&x.kind==='condense-vital'));
 s.rng=0;const plain=resolve(s,q(s,'cultivate-martial','mc-condense'),'player');assert.equal(plain.result.status,'committed');assert.equal(plain.result.success,false);assert.equal(plain.result.roll,4);
 const req=q(s,'cultivate-martial','aided-condensation'),out=resolve(s,req,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);
 assert.equal(out.result.cultivationAid.proofModifier,5);assert.equal(out.state.goods.stocks.a[item],undefined);
 assert.equal(out.state.martial.a.vital,s.martial.a.vital-p.p.vitalCost);assert.equal(view(out.state,a,'player').martial.realm.number,12);assert.deepEqual(resolve(out.state,req,'player'),out);validate(out.state);
});
test('already certain breakthroughs do not consume aid, and proof cannot use intensive absorption',()=>{
 const s=make('martial','dravaryn'),a='a',item='tidevault-scale';
 s.martial.a={...s.martial.a,...historicalMC01(s,a,{realm:11,refined:72,vital:1000})};s.goods.stocks.a[item]=2;s.actors.a.attribute=100;
 const base=s.targets['mc-condense'],target={...base,cultivationAid:{kind:'material',item}};
 s.targets['aided-certain']=target;
 assert.equal(resolve(s,q(s,'cultivate-martial','aided-certain'),'player').result.reason,'cultivation-aid');
 assert.equal(prepareCultivationAid(s,{actorId:a},{...target,cultivationAid:{kind:'material',item,intensive:true}},{martial:prepareMartial(s,{actorId:a},base)}).reason,'cultivation-aid');assert.equal(s.goods.stocks.a[item],2);
});

test('Sacred and Firmament aids cannot substitute for personal liturgy or alignment',()=>{
 const s=make('martial','valedorn'),a='power-hearth-worker',g='deity-hearth',item='oathgrave-sigil-fragment';
 const m=s.mysticism[a],site=s.targets['hearth-benediction'].mysticism.site;
 Object.assign(m,historicalMysticism(s,a,{consecration:1,site}));
 const l=s.mysticismLaws[m.law],q={actorId:a};
 const t=Object.values(s.targets).find(t=>t.location===s.actors[a].location&&t.mysticism?.law===m.law&&t.mysticism.kind==='consecrate');assert.ok(t);
 s.goods.stocks[a]??={};s.goods.stocks[a][item]=1;
 const assisted={...t,cultivationAid:{kind:'material',item}};
 assert.equal(prepareMysticism(s,q,t).reason,'sacred-liturgy');
 assert.equal(prepareCultivationAid(s,q,assisted,{mysticism:prepareMysticism(s,q,t)}).reason,'cultivation-aid');
 m.liturgy[1]=l.liturgyRequirements[1];
 const plain=prepareMysticism(s,q,t),p=prepareMysticism(s,q,t);assert.equal(plain.reason,undefined);
 const support=prepareCultivationAid(s,q,assisted,{mysticism:p});assert.equal(support.mode,'breakthrough');assert.equal(p.charge,plain.charge);assert.equal(p.action.cost,plain.action.cost);
 const requests=structuredClone(s.mysticismRequests);s.actors[a].mana-=p.action.cost;s.time+=p.action.seconds;applyMysticism(s,q,p,true);applyCultivationAid(s,support);
 assert.equal(m.proofs.length,2);assert.deepEqual(s.mysticismRequests,requests);assert.equal(s.goods.stocks[a][item],undefined);
 const d=s.divineFirmaments[g],dl=s.divineFirmamentLaws[d.law],dq={actorId:g};d.deu=1000;
 const gt=Object.values(s.targets).find(t=>t.location===s.actors[g].location&&t.godhood?.law===d.law&&t.godhood.kind==='ignite-spark');assert.ok(gt);
 s.goods.stocks[g]??={};s.goods.stocks[g][item]=1;
 const ga={...gt,cultivationAid:{kind:'material',item}};
 assert.equal(prepareGodhood(s,dq,gt).reason,'firmament-alignment');
 assert.equal(prepareCultivationAid(s,dq,ga,{godhood:prepareGodhood(s,dq,gt)}).reason,'cultivation-aid');
 d.alignment=[dl.alignmentRequirements[0]];
 const dp=prepareGodhood(s,dq,gt);assert.equal(dp.reason,undefined);
 const cost=dp.deu,aid=prepareCultivationAid(s,dq,ga,{godhood:dp});assert.equal(aid.mode,'breakthrough');assert.equal(dp.deu,cost);
 const sources=structuredClone(s.divineEssenceSources);s.time+=dp.action.seconds;applyGodhood(s,dq,dp,true);applyCultivationAid(s,aid);
 assert.equal(d.proofs.length,1);assert.equal(d.deu,1000-cost);assert.deepEqual(s.divineEssenceSources,sources);validate(s);
});

test('Ashglass material replenishes Soul Units or coherence through the appropriate native action',()=>{
 let s=make('soul','elaris');s.actors.a.attribute=100;
 s=step(s,'cultivate-soul','elaris-soul-awaken').state;
 const a='a',item='ashglass-eye',m=s.souls.a;
 s.goods.stocks.a[item]=2;
 const t={location:s.actors.a.location,progress:0,soul:{law:m.law,kind:'meditate',effort:1,cost:0,su:0,seconds:60,dc:1}};
 s.targets['aid-soul-recovery']=t;
 const plain=prepareSoul(s,{actorId:a},t);
 assert.equal(plain.reason,undefined);
 const options=nativeProgressionOptions(s,a,'player'),option=options.find(x=>x.kind==='meditate'&&x.cultivationAid?.item===item&&x.cultivationAid.mode==='recovery'&&x.seconds===60&&x.cultivationAid.effects[0].base===plain.gain);
 assert.ok(option);assert.equal(option.cultivationAid.effects[0].base,plain.gain);
 const req=q(s,'cultivate-soul',option.targetId),out=resolve(s,req,'player');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);
 assert.ok(out.result.cultivationAid.effects[0].planned>plain.gain);
 assert.equal(out.state.souls.a.su,m.su+out.result.cultivationAid.effects[0].planned);
 assert.equal(out.state.goods.stocks.a[item],1);assert.deepEqual(out.state.souls.a.proofs,m.proofs);
 assert.deepEqual(resolve(out.state,req,'player'),out);validate(out.state);
 s=out.state;s.souls.a.coherence=1;
 const repair={location:s.actors.a.location,progress:0,soul:{law:m.law,kind:'stabilize',effort:1,cost:0,su:1,seconds:60,dc:1}};
 s.targets['aid-soul-stabilize']={...repair,cultivationAid:{kind:'material',item}};
 const p=prepareSoul(s,{actorId:a},repair);assert.equal(p.reason,undefined);
 const recovered=step(s,'cultivate-soul','aid-soul-stabilize');
 assert.equal(recovered.result.cultivationAid.mode,'stabilization');
 assert.equal(recovered.state.souls.a.coherence,1+recovered.result.cultivationAid.effects[0].planned);
 assert.ok(recovered.state.souls.a.coherence>1+p.gain);assert.equal(recovered.state.souls.a.su,s.souls.a.su-1);
 assert.equal(recovered.state.goods.stocks.a[item],undefined);validate(recovered.state);
});
test('crafted Lucent circuit elixir restores instability, is not a preparation aid, and is consumed once',()=>{
 let s=make();s.actors.a.attribute=100;s.economy.balances.a=100;const a='a';
 s.actors.a.location=s.targets['brew-lucent-circuit-elixir'].location;
 s.actors.a.career={...s.actors.a.career,alchemy:{cp:6,skills:['preparation'],qualifications:['field-alchemy'],reputation:0,mastery:{preparation:80}}};
 s.goods.stocks.a['lucent-quartz']=1;
 for(const id of ['buy-moonleaf','buy-medicine-solvent','buy-hunt-alchemy-tools'])s=step(s,'buy',id).state;
 const made=step(s,'craft','brew-lucent-circuit-elixir');s=made.state;const item=made.result.inventory.creation.item;
 assert.equal(s.goods.items[item].creationRecord.design,'brew-lucent-circuit-elixir');
 const study=practice(s),sp=prepareArcane(s,{actorId:a},study);
 assert.equal(prepareCultivationAid(s,{actorId:a},{...study,cultivationAid:{kind:'medicine',item}},{arcane:sp}).reason,'cultivation-aid');
 const m=s.arcane.a;m.stability=0;
 const base={location:s.actors.a.location,progress:0,arcane:{law:m.law,kind:'stabilize',effort:1,seconds:60,dc:1}};
 const plain=prepareArcane(s,{actorId:a},base);assert.equal(plain.reason,undefined);
 s.targets['aid-circuit-repair']={...base,cultivationAid:{kind:'medicine',item}};
 const result=step(s,'cultivate-arcane','aid-circuit-repair');
 assert.equal(result.result.cultivationAid.mode,'stabilization');assert.ok(result.state.arcane.a.stability>plain.gain);
 assert.equal(result.state.arcane.a.stability,result.result.cultivationAid.effects[0].planned);
 assert.equal(result.state.goods.stocks.a[item],undefined);assert.equal(result.state.arcane.a.circle,m.circle);
 assert.equal(result.state.actors.a.living.health.hp,s.actors.a.living.health.hp);validate(result.state);
});
test('lattice restoration aids repair integrity and relieve strain without opening new anatomy',()=>{
 let s=make('dimensional','asteria');s.actors.a.attribute=100;s=step(s,'cultivate-dimensional','spatial-awaken').state;
 const a='a',m=s.dimensional.a,l=s.dimensionalLaws[m.law],item='ashglass-eye';
 m.integrity=0;m.strain=l.strain;s.goods.stocks.a[item]=1;
 const base={location:s.actors.a.location,progress:0,dimensional:{law:m.law,kind:'stabilize',effort:1,seconds:60,dc:1}},plain=prepareDimensional(s,{actorId:a},base);
 assert.equal(plain.reason,undefined);s.targets['aid-lattice-repair']={...base,cultivationAid:{kind:'material',item}};
 const result=step(s,'cultivate-dimensional','aid-lattice-repair'),n=result.state.dimensional.a;
 assert.equal(result.result.cultivationAid.mode,'stabilization');
 assert.ok(n.integrity>plain.repair);assert.ok(n.strain<m.strain-plain.relief);assert.ok(n.integrity<=l.integrity);assert.ok(n.strain>=0);
 assert.deepEqual(n.open,m.open);assert.deepEqual(n.proofs,m.proofs);assert.equal(n.sru,m.sru);
 assert.equal(result.state.goods.stocks.a[item],undefined);validate(result.state);
});
test('Genesis regulation still pays metabolic cost and a nearly full Soul reserve rejects wasteful aid',()=>{
 let s=make('transmutation','elaris');s.actors.a.attribute=100;
 for(const [intent,id] of [['attempt','genesis-perceive'],['buy','buy-genesis-nutrient-fruit'],['cultivate-transmutation','genesis-nourish']])s=step(s,intent,id).state;
 const a='a',m=s.transmutation.a,l=s.transmutationLaws[m.law],item='verdan-root';
 m.strain=l.strain;s.goods.stocks.a[item]=1;
 const t={location:s.actors.a.location,progress:0,transmutation:{law:m.law,kind:'regulate',amount:1,seconds:60,dc:1}};
 const p=prepareTransmutation(s,{actorId:a},t);assert.equal(p.reason,undefined);
 s.targets['aid-genesis-regulate']={...t,cultivationAid:{kind:'material',item}};
 const result=step(s,'cultivate-transmutation','aid-genesis-regulate'),n=result.state.transmutation.a;
 assert.ok(n.strain<m.strain-p.relief);assert.equal(n.metabolic,m.metabolic-p.metabolic);assert.equal(n.gcu,m.gcu);assert.deepEqual(n.proofs,m.proofs);validate(result.state);
 s=make('soul','elaris');s.actors.a.attribute=100;s=step(s,'cultivate-soul','elaris-soul-awaken').state;
 const soul=s.souls.a;soul.su=view(s,a,'player').soul.capacity-1;s.goods.stocks.a['ashglass-eye']=1;
 const base={location:s.actors.a.location,progress:0,soul:{law:soul.law,kind:'meditate',effort:1,cost:0,su:0,seconds:60,dc:1}};
 s.targets['wasteful-aid']={...base,cultivationAid:{kind:'material',item:'ashglass-eye'}};
 assert.equal(resolve(s,q(s,'cultivate-soul','wasteful-aid'),'player').result.reason,'cultivation-aid');assert.equal(s.goods.stocks.a['ashglass-eye'],1);
});
test('Firmament recovery aid respects the finite essence source and requested amount',()=>{
 const s=make('martial','valedorn'),a='deity-hearth',item='oathgrave-sigil-fragment',t=s.targets['hearth-draw'],z=s.divineEssenceSources[t.godhood.subject];
 s.goods.stocks[a]??={};s.goods.stocks[a][item]=1;z.remaining=250;t.godhood.amount=100;
 const p=prepareGodhood(s,{actorId:a},t);assert.equal(p.gain,100);
 assert.equal(prepareCultivationAid(s,{actorId:a},{...t,cultivationAid:{kind:'material',item}},{godhood:p}).reason,'cultivation-aid');
 t.godhood.amount=1000;const p2=prepareGodhood(s,{actorId:a},t);assert.equal(p2.gain,250);
 assert.equal(prepareCultivationAid(s,{actorId:a},{...t,cultivationAid:{kind:'material',item}},{godhood:p2}).reason,'cultivation-aid');assert.equal(z.remaining,250);assert.equal(s.goods.stocks[a][item],1);validate(s);
});

test('Marrow materials, Covenant stabilizers and Sacred vessel aids remain distinct paid recovery paths',()=>{
 let s=make('martial','dravaryn'),a='a',item='tidevault-scale';
 s.martial.a={...s.martial.a,...historicalMC01(s,a,{realm:11,refined:72,vital:0})};
 s.actors.a.attribute=100;s.goods.stocks.a[item]=1;
 const t={location:s.actors.a.location,progress:0,martial:{law:s.martial.a.law,kind:'circulate',effort:1,cost:0,vitalCost:0,seconds:60,dc:1}};
 const p=prepareMartial(s,{actorId:a},t);assert.equal(p.reason,undefined);
 s.targets['aid-marrow-circulate']={...t,cultivationAid:{kind:'material',item}};
 const out=step(s,'cultivate-martial','aid-marrow-circulate');assert.ok(out.state.martial.a.vital>p.gain);assert.equal(out.state.goods.stocks.a[item],undefined);assert.deepEqual(out.state.martial.a.proofs,s.martial.a.proofs);validate(out.state);
 s=make('covenant','elaris');s.actors.a.attribute=100;s=step(s,'cultivate-covenant','root-perceive').state;
 const m=s.covenant.a,l=s.covenantLaws[m.law];m.strain=l.maxStrain;s.goods.stocks.a['oathgrave-sigil-fragment']=1;
 const ct={location:s.actors.a.location,progress:0,covenant:{law:m.law,kind:'regulate',amount:1,seconds:60,dc:1}},cp=prepareCovenant(s,{actorId:a},ct);
 assert.equal(cp.reason,undefined);s.targets['aid-harmonic-regulation']={...ct,cultivationAid:{kind:'material',item:'oathgrave-sigil-fragment'}};
 const cr=step(s,'cultivate-covenant','aid-harmonic-regulation');assert.ok(cr.state.covenant.a.strain<m.strain-cp.relief);assert.deepEqual(cr.state.covenantPacts,s.covenantPacts);validate(cr.state);
 s=make('martial','valedorn');a='power-hearth-worker';const sacred=s.mysticism[a],site=s.targets['hearth-benediction'].mysticism.site;
 Object.assign(sacred,historicalMysticism(s,a,{consecration:2,site,charge:0}));
 s.goods.stocks[a]??={};s.goods.stocks[a]['oathgrave-sigil-fragment']=1;
 const mt={location:s.actors[a].location,progress:0,mysticism:{law:sacred.law,kind:'prepare-rite',site,amount:1,seconds:60,dc:1}},mp=prepareMysticism(s,{actorId:a},mt);
 assert.equal(mp.reason,undefined);const gain=mp.gain,aid=prepareCultivationAid(s,{actorId:a},{...mt,cultivationAid:{kind:'material',item:'oathgrave-sigil-fragment'}},{mysticism:mp});
 assert.equal(aid.mode,'recovery');assert.ok(mp.gain>gain);const requests=structuredClone(s.mysticismRequests);
 s.actors[a].mana-=mp.action.cost;s.time+=mp.action.seconds;applyMysticism(s,{actorId:a},mp,true);applyCultivationAid(s,aid);
 assert.equal(sacred.charge,mp.gain);assert.deepEqual(s.mysticismRequests,requests);assert.equal(sacred.proofs.length,2);validate(s);
});

test('a crafted circuit ward protects concentrated absorption without changing the roll or native cost',()=>{
 let s=make();s.actors.a.attribute=100;s.economy.balances.a=100;const a='a',item='cinderwake-core-shard';
 s.actors.a.location=s.targets['brew-cinderwake-circuit-ward'].location;
 s.actors.a.career={...s.actors.a.career,alchemy:{cp:12,skills:['preparation'],qualifications:['field-alchemy','remedy-alchemy'],reputation:0,mastery:{preparation:80}}};
 s.goods.stocks.a[item]=3;
 for(const id of ['buy-moonleaf','buy-medicine-solvent','buy-hunt-alchemy-tools'])s=step(s,'buy',id).state;
 const crafted=step(s,'craft','brew-cinderwake-circuit-ward');s=crafted.state;
 const medicine=crafted.result.inventory.creation.item;
 const base=practice(s);s.actors.a.attribute=20;
 const plain=prepareArcane(s,{actorId:a},base),modifier=Math.floor((s.actors.a.attribute-10)/2)+s.actors.a.proficiency+plain.modifier;
 base.arcane.dc=Math.max(1,modifier+2);
 const target={...base,cultivationAid:{kind:'material',item,intensive:true}};
 s.targets['unguarded-absorption']=target;
 s.targets['guarded-absorption']={...target,cultivationAid:{...target.cultivationAid,protection:medicine}};
 const options=nativeProgressionOptions(s,a,'player');
 assert.ok(options.some(x=>x.cultivationAid?.protection?.item===medicine&&x.expenditure.some(e=>e.owner===medicine)));
 // Preparation-only use cannot silently consume a protective dose.
 assert.equal(prepareCultivationAid(s,{actorId:a},{...base,cultivationAid:{kind:'material',item,protection:medicine}},{arcane:prepareArcane(s,{actorId:a},base)}).reason,'cultivation-aid');
 // A real but transferred medicine cannot supply protection.
 const without=structuredClone(s);delete without.goods.stocks.a[medicine];
 assert.equal(resolve(without,q(without,'cultivate-arcane','guarded-absorption'),'player').result.reason,'cultivation-aid');
 assert.equal(without.goods.stocks.a[item],2);
 s.rng=0;const before=s.arcane.a.stability;
 const naked=resolve(s,q(s,'cultivate-arcane','unguarded-absorption'),'player');
 const request=q(s,'cultivate-arcane','guarded-absorption'),guarded=resolve(s,request,'player');
 for(const out of [naked,guarded]){assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,false);assert.equal(out.result.roll,4);assert.equal(out.state.goods.stocks.a[item],undefined);assert.equal(out.state.actors.a.mana,s.actors.a.mana-plain.action.cost);assert.deepEqual(out.state.arcane.a.study,s.arcane.a.study);}
 assert.equal(naked.state.arcane.a.stability,before-1);assert.equal(guarded.state.arcane.a.stability,before);
 assert.equal(naked.state.goods.stocks.a[medicine],1);assert.equal(guarded.state.goods.stocks.a[medicine],undefined);
 assert.ok(guarded.result.cultivationAid.protection.reduction>=25);
 assert.deepEqual(resolve(guarded.state,request,'player'),guarded);validate(guarded.state);
});
test('meridian reconstruction substrate preserves the real exact injury gate and reduces only Vital Force expenditure',()=>{
 const s=make('martial','dravaryn'),a='a',item='tidevault-scale';
 s.martial.a={...s.martial.a,...historicalMC01(s,a,{realm:12,vital:1000})};s.actors.a.attribute=100;s.goods.stocks.a[item]=1;
 const m=s.martial.a,h=s.actors.a.living.health;
 const t={location:s.actors.a.location,progress:0,martial:{law:m.law,kind:'restore-meridian',subject:'injured-meridian',cost:4,vitalCost:12,seconds:60,dc:1}};
 s.targets['restore-with-scale']={...t,cultivationAid:{kind:'material',item}};
 assert.equal(resolve(s,q(s,'cultivate-martial','restore-with-scale'),'player').result.reason,'martial-capability');
 h.injuries.push({id:'injured-meridian',site:'meridian',description:'Damaged meridian',blocks:['martial-circulation']});
 const p=prepareMartial(s,{actorId:a},t);assert.equal(p.reason,undefined);
 const aid=prepareCultivationAid(s,{actorId:a},s.targets['restore-with-scale'],{martial:p});
 assert.equal(aid.resource.cost,6);assert.equal(t.martial.vitalCost,12);assert.equal(s.targets['restore-with-scale'].martial.vitalCost,12);
 const portable=structuredClone(s);delete portable.targets['restore-with-scale'];
 const option=nativeProgressionOptions(portable,a,'player').find(x=>x.kind==='restore-meridian'&&x.subject==='injured-meridian'&&x.source==='contextual'&&x.cultivationAid?.mode==='reconstruction');
 assert.ok(option);
 const failed=structuredClone(s);failed.actors.a.attribute=20;failed.rng=0;
 const modifier=Math.floor((failed.actors.a.attribute-10)/2)+failed.actors.a.proficiency+p.modifier;
 failed.targets['restore-with-scale'].martial.dc=Math.max(1,modifier+7);
 const failure=resolve(failed,q(failed,'cultivate-martial','restore-with-scale'),'player');
 assert.equal(failure.result.status,'committed',JSON.stringify(failure.result));assert.equal(failure.result.success,false);assert.equal(failure.result.roll,4);
 assert.ok(failure.state.actors.a.living.health.injuries.some(i=>i.id==='injured-meridian'));
 assert.equal(failure.state.martial.a.vital,m.vital-6);assert.equal(failure.state.goods.stocks.a[item],undefined);validate(failure.state);
 const assisted=step(s,'cultivate-martial','restore-with-scale');
 assert.equal(assisted.result.cultivationAid.mode,'reconstruction');assert.equal(assisted.result.cultivationAid.resource.cost,6);
 assert.equal(assisted.state.martial.a.vital,m.vital-6);assert.equal(assisted.state.actors.a.mana,s.actors.a.mana-4);
 assert.equal(assisted.state.actors.a.living.health.injuries.some(i=>i.id==='injured-meridian'),false);
 assert.equal(assisted.state.actors.a.living.health.hp,h.hp);assert.deepEqual(assisted.state.martial.a.proofs,m.proofs);assert.equal(assisted.state.goods.stocks.a[item],undefined);validate(assisted.state);
});

test('rare Ember essence transmits a finite Flame insight, not generic study or an attained circle',()=>{
 let s=make();s.actors.a.attribute=100;s.economy.balances.a=100;const a='a',source='cinderwake-core-shard';
 s.actors.a.location=s.targets['brew-ember-origin-essence'].location;
 s.actors.a.career={...s.actors.a.career,alchemy:{cp:12,skills:['preparation'],qualifications:['field-alchemy','remedy-alchemy'],reputation:0,mastery:{preparation:80}}};
 s.goods.stocks.a[source]=1;
 for(const id of ['buy-moonleaf','buy-medicine-solvent','buy-hunt-alchemy-tools'])s=step(s,'buy',id).state;
 const crafted=step(s,'craft','brew-ember-origin-essence');s=crafted.state;
 const item=crafted.result.inventory.creation.item,base=practice(s),p=prepareArcane(s,{actorId:a},base),remaining=p.sustainedRemaining;
 const target={...base,cultivationAid:{kind:'medicine',item,insight:true}};
 s.targets['ember-revelation']=target;
 const plain=p.gain,expected=Math.min(remaining,plain+s.goods.items[item].creationRecord.properties['native-insight-flame-arcane']*10);
 assert.equal(prepareCultivationAid(s,{actorId:a},{...target,arcane:{...base.arcane,subject:'light'}},{arcane:prepareArcane(s,{actorId:a},{...base,arcane:{...base.arcane,subject:'light'}})}).reason,'cultivation-aid');
 const options=nativeProgressionOptions(s,a,'player');assert.ok(options.some(o=>o.cultivationAid?.mode==='insight'&&o.cultivationAid.item===item&&o.subject==='flame'));
 const req=q(s,'cultivate-arcane','ember-revelation'),out=resolve(s,req,'player');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);
 assert.equal(out.result.cultivationAid.insightGain,expected-plain);assert.equal(out.state.arcane.a.study.flame,expected);
 assert.equal(out.state.arcane.a.circle,0);assert.deepEqual(out.state.arcane.a.spells,s.arcane.a.spells);
 assert.equal(out.state.goods.stocks.a[item],undefined);assert.equal(out.state.actors.a.mana,s.actors.a.mana-p.action.cost);
 assert.deepEqual(resolve(out.state,req,'player'),out);validate(out.state);
});
function inheritAidGift(s,a,id){const c=s.inheritanceCatalog[id],d=s.actors[a].living.development;d.ancestry.lineages.push(c.lineage);d.constitutions.push({id,nativeLaw:c.nativeLaw,origin:'inherited',lineage:c.lineage,expression:'dormant'});}
test('Leviathan catalyst supports inherited spatial batch construction without granting a batch ability',()=>{
 let s=make('dimensional','asteria');s.actors.a.attribute=100;s=step(s,'cultivate-dimensional','spatial-awaken').state;
 const a='a',item='tidevault-scale',m=s.dimensional.a,l=s.dimensionalLaws[m.law],positions=['axis-1','axis-2','axis-3','axis-4'];
 m.sru=view(s,a,'player').dimensional.resonance.capacity;s.goods.stocks.a[item]=1;
 const base={location:s.actors.a.location,progress:0,dimensional:{law:m.law,kind:'open-lattice-batch',positions,seconds:60,dc:1}};
 s.targets['catalyzed-lattice']={...base,cultivationAid:{kind:'material',item}};
 assert.equal(resolve(s,q(s,'cultivate-dimensional','catalyzed-lattice'),'player').result.reason,'dimensional-capability');
 inheritAidGift(s,a,'infinite-lattice-body');m.sru=view(s,a,'player').dimensional.resonance.capacity;
 const p=prepareDimensional(s,{actorId:a},base);assert.equal(p.reason,undefined);
 const out=step(s,'cultivate-dimensional','catalyzed-lattice'),n=out.state.dimensional.a;
 assert.equal(out.result.cultivationAid.mode,'structure');assert.ok(n.sru>m.sru-p.sru);assert.ok(n.strain<m.strain+p.strain);
 assert.deepEqual(n.open,[...m.open,...positions]);assert.deepEqual(n.proofs,m.proofs);assert.equal(out.state.goods.stocks.a[item],undefined);validate(out.state);
});
test('Ashglass inheritance catalyst cannot create a bloodline, but supports native expression of an actual dormant gift',()=>{
 let s=make('dimensional','asteria');s.actors.a.attribute=100;s=step(s,'cultivate-dimensional','spatial-awaken').state;
 const a='a',m=s.dimensional.a,item='ashglass-eye',subject='infinite-lattice-body';
 const base={location:s.actors.a.location,progress:0,dimensional:{law:m.law,kind:'awaken-dimensional-trait',subject,seconds:60,dc:1}};
 s.goods.stocks.a[item]=1;m.sru=view(s,a,'player').dimensional.resonance.capacity;
 s.targets['catalyzed-inheritance']={...base,cultivationAid:{kind:'material',item}};
 assert.equal(resolve(s,q(s,'cultivate-dimensional','catalyzed-inheritance'),'player').result.reason,'dimensional-capability');
 inheritAidGift(s,a,subject);m.sru=view(s,a,'player').dimensional.resonance.capacity;
 const p=prepareDimensional(s,{actorId:a},base);assert.equal(p.reason,undefined);
 const out=step(s,'cultivate-dimensional','catalyzed-inheritance'),n=out.state.dimensional.a;
 assert.equal(out.result.cultivationAid.mode,'heritage');assert.equal(out.state.actors.a.living.development.constitutions.find(c=>c.id===subject).expression,'expressed');
 assert.equal(out.state.actors.a.living.development.constitutions.length,s.actors.a.living.development.constitutions.length);
 assert.ok(n.strain<m.strain+p.strain);assert.deepEqual(n.open,m.open);assert.deepEqual(n.proofs,m.proofs);
 assert.equal(out.state.goods.stocks.a[item],undefined);validate(out.state);
});

test('a discovered heavenly treasure is actual finite wilderness stock, not a repeatable reward',()=>{
 let s=make('martial','dravaryn');s.actors.a.attribute=100;
 const item='ashglass-dream-prism',deposit=item+'-deposit',id='gather-'+item,discovery='fact-'+deposit;
 assert.equal(s.goods.stocks[deposit][item],1);assert.equal(s.goods.items[item].material.source,deposit);
 s=step(s,'attempt','notice-ashglass').state;s=step(s,'move','road-ashglass').state;
 assert.equal(resolve(s,q(s,'gather',id),'player').result.reason,'goods-knowledge');
 const surveyed=step(s,'attempt','survey-'+item);s=surveyed.state;assert.ok(s.actors.a.knowledge.includes(discovery));
 const req=q(s,'gather',id),out=resolve(s,req,'player');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);
 assert.equal(out.state.goods.stocks.a[item],1);assert.equal(out.state.goods.stocks[deposit][item],undefined);
 assert.deepEqual(resolve(out.state,req,'player'),out);
 assert.equal(resolve(out.state,q(out.state,'gather',id),'player').result.reason,'goods-unavailable');validate(out.state);
});

import {firmamentTrainingOptions} from './godhood.mjs';
test('exceptional Firmament catalyst reduces real construction investment without opening extra positions',()=>{
 const s=make('martial','valedorn'),a='deity-hearth',item='oathgrave-sigil-fragment',m=s.divineFirmaments[a];
 inheritAidGift(s,a,'origin-of-first-firmament');Object.assign(m,historicalGodhood(s,a,{rank:1,deu:1000}));
 s.goods.stocks[a]??={};s.goods.stocks[a][item]=1;
 const option=firmamentTrainingOptions(s,a).find(o=>o.target.godhood.kind==='open-firmament-batch');assert.ok(option);
 const p=prepareGodhood(s,{actorId:a},option.target);assert.equal(p.reason,undefined);
 const cost=p.deu,positions=option.target.godhood.positions,opened=[...m.open],proofs=[...m.proofs];
 const aid=prepareCultivationAid(s,{actorId:a},{...option.target,cultivationAid:{kind:'material',item}},{godhood:p});
 assert.equal(aid.mode,'structure');assert.ok(p.deu<cost);assert.ok(p.deu>0);
 const before=m.deu,sources=structuredClone(s.divineEssenceSources);s.time+=p.action.seconds;applyGodhood(s,{actorId:a},p,true);applyCultivationAid(s,aid);
 assert.equal(m.deu,before-p.deu);assert.deepEqual(m.open,[...opened,...positions]);assert.deepEqual(m.proofs,proofs);
 assert.equal(s.goods.stocks[a][item],undefined);assert.deepEqual(s.divineEssenceSources,sources);validate(s);
});

import {potentialImprovement as soulPotential} from './soul-identity.mjs';
import {potentialImprovement as genesisPotential} from './transmutation-identity.mjs';
test('one heavenly prism permanently improves assessed Soul potential only after a paid successful absorption',()=>{
 let s=make('soul','elaris');s.actors.a.attribute=100;s=step(s,'cultivate-soul','elaris-soul-awaken').state;s=step(s,'cultivate-soul','elaris-soul-meditate').state;
 const a='a',m=s.souls.a,l=s.soulLaws[m.law],item='ashglass-dream-prism',deposit=item+'-deposit';
 // The actual extraction transaction is covered separately; transfer its
 // finite specimen into this isolated absorption fixture.
 delete s.goods.stocks[deposit][item];s.goods.stocks.a[item]=1;
 const base={location:s.actors.a.location,progress:0,soul:{law:m.law,kind:'study-perception',effort:1,cost:0,su:1,seconds:120,dc:1}};
 s.targets['potential-study']=base;
 s.targets['potential-absorption']={...base,cultivationAid:{kind:'material',item,potential:true}};
 assert.equal(resolve(s,q(s,'cultivate-soul','potential-absorption'),'player').result.reason,'cultivation-aid');
 s.targets['potential-assessment']={location:s.actors.a.location,progress:0,soul:{law:m.law,kind:'assess',cost:0,su:0,seconds:60,dc:1}};
 s=step(s,'cultivate-soul','potential-assessment').state;
 const changes=soulPotential(s,a,l);assert.ok(changes?.length>1);
 const before=structuredClone(s.actors.a.living.development),p=prepareSoul(s,{actorId:a},base);
 assert.equal(p.reason,undefined);assert.ok(nativeProgressionOptions(s,a,'player').some(o=>o.cultivationAid?.mode==='potential'&&o.cultivationAid.item===item));
 const failed=structuredClone(s);const modifier=Math.floor((failed.actors.a.attribute-10)/2)+failed.actors.a.proficiency+p.modifier;
 // Absorption adds 12 DC. A total DC of modifier+7 admits a possible
 // success while the deterministic first roll (4) fails.
 failed.targets['potential-absorption'].soul.dc=Math.max(1,modifier-5);failed.rng=0;
 const failure=resolve(failed,q(failed,'cultivate-soul','potential-absorption'),'player');
 assert.equal(failure.result.status,'committed',JSON.stringify(failure.result));assert.equal(failure.result.success,false);
 assert.equal(failure.result.cultivationAid.improved,false);assert.deepEqual(failure.state.actors.a.living.development,before);
 assert.equal(failure.state.goods.stocks.a[item],undefined);assert.ok(failure.state.souls.a.coherence<s.souls.a.coherence);validate(failure.state);
 const req=q(s,'cultivate-soul','potential-absorption'),out=resolve(s,req,'player');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);
 assert.equal(out.result.cultivationAid.improved,true);assert.deepEqual(out.result.cultivationAid.changes,changes);
 const expected=structuredClone(before);for(const c of changes)expected.potential.find(g=>g.group===c.group).profile=c.after;
 assert.deepEqual(out.state.actors.a.living.development,expected);assert.equal(out.state.souls.a.su,s.souls.a.su-1);
 assert.equal(out.state.souls.a.perception,s.souls.a.perception+p.gain);assert.deepEqual(out.state.souls.a.proofs,s.souls.a.proofs);
 assert.equal(out.state.goods.stocks.a[item],undefined);assert.deepEqual(resolve(out.state,req,'player'),out);validate(out.state);
 assert.equal(resolve(out.state,q(out.state,'cultivate-soul','potential-absorption'),'player').result.reason,'cultivation-aid');
});
test('Genesis aptitude improvement preserves native genesis-prefixed families and reaches but never exceeds SS',()=>{
 const s=make('transmutation','elaris'),a='a',l=s.transmutationLaws[s.transmutation.a.law],ps=s.actors.a.living.development.potential;
 let changes=genesisPotential(s,a,l);assert.ok(changes?.length>1);assert.ok(changes.some(c=>c.group.startsWith('genesis-')));
 const grades=['F','E','D','C','B','A','S','SS'];let count=0;
 while(changes){assert.ok(++count<=7);for(const c of changes){assert.ok(grades.indexOf(c.after)>grades.indexOf(c.before));ps.find(g=>g.group===c.group).profile=c.after;}validate(s);changes=genesisPotential(s,a,l);}
 assert.equal(ps.find(g=>g.disciplines.includes('transmutation')).profile,'SS');
 assert.equal(genesisPotential(s,a,l),null);
});


test('advanced Genesis organ modification uses paid breakthrough aid without substituting anatomy or substrate',async()=>{
 const {historicalGenesis}=await import('./transmutation.mjs');
 let s=make('transmutation','elaris');const a='a',item='verdan-root';s.actors.a.attribute=20;
 const m=s.transmutation.a,l=s.transmutationLaws[m.law];
 Object.assign(m,historicalGenesis(s,a,{stage:5,organ:'heart'}));
 const next=historicalGenesis(s,a,{stage:6,organ:'heart',modifications:['heart']});m.study=next.study;
 m.open=next.open.filter(k=>l.positions[k].minimum<=5);m.gcu=view(s,a,'player').transmutation.charge.capacity;m.metabolic=view(s,a,'player').transmutation.metabolic.capacity;
 s.goods.stocks.a[l.substrate]=10;s.goods.stocks.a[item]=(s.goods.stocks.a[item]??0)+1;
 const base={location:s.actors.a.location,progress:0,transmutation:{law:m.law,kind:'modify-organ',subject:'heart',seconds:60,dc:10}};
 const plain=prepareTransmutation(s,{actorId:a},base);assert.equal(plain.reason,undefined);assert.equal(plain.proof,'modification');
 const modifier=Math.floor((s.actors.a.attribute-10)/2)+s.actors.a.proficiency+plain.modifier;base.transmutation.dc=Math.max(1,modifier+5);
 s.targets['genesis-heart-proof']=base;s.targets['genesis-aided-heart-proof']={...structuredClone(base),cultivationAid:{kind:'material',item}};
 const target=s.targets['genesis-aided-heart-proof'],prepared=prepareTransmutation(s,{actorId:a},target),support=prepareCultivationAid(s,{actorId:a},target,{transmutation:prepared});
 assert.equal(support.mode,'breakthrough');assert.ok(support.proofModifier>=2);assert.equal(prepared.gcu,plain.gcu);assert.equal(prepared.metabolic,plain.metabolic);assert.equal(prepared.strain,plain.strain);assert.deepEqual(prepared.consume,plain.consume);
 const missing=structuredClone(s);missing.goods.stocks.a[l.substrate]=0;assert.equal(prepareTransmutation(missing,{actorId:a},base).reason,'substrate');
 const overlapping=structuredClone(s);overlapping.goods.stocks.a[item]=1;const simulated={...prepareTransmutation(s,{actorId:a},target),consume:{item,amount:1}};assert.equal(prepareCultivationAid(overlapping,{actorId:a},target,{transmutation:simulated}).reason,'cultivation-aid');
 validate(s);s.rng=0;
 const request=q(s,'cultivate-transmutation','genesis-aided-heart-proof'),out=resolve(s,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));
 assert.equal(out.result.cultivationAid.mode,'breakthrough');assert.equal(out.state.transmutation.a.proofs.length,6);assert.deepEqual(out.state.transmutation.a.modifications,['heart']);
 assert.equal(out.state.transmutation.a.gcu,m.gcu-plain.gcu);assert.equal(out.state.transmutation.a.metabolic,m.metabolic-plain.metabolic);
 assert.equal(out.state.goods.stocks.a[l.substrate]??0,s.goods.stocks.a[l.substrate]-plain.consume.amount-(item===l.substrate?1:0));assert.equal(out.state.goods.stocks.a[item]??0,s.goods.stocks.a[item]-1-(item===l.substrate?plain.consume.amount:0));
 assert.deepEqual(out.state.transmutation.a.open,m.open);assert.deepEqual(resolve(out.state,request,'player'),out);validate(out.state);
});


test('one compatible heavenly treasure refines a shared Arcane and Runic talent with distinct native focuses',async()=>{
 const {registerRunic}=await import('./runic.mjs');
 const {potentialImprovement:arcanePotential}=await import('./arcane-identity.mjs');
 const {potentialImprovement:runicPotential}=await import('./runic-identity.mjs');
 let s=make(),a='a',item='cinderwake-stellar-seed';s.actors.a.attribute=100;
 const base=practice(s),group=s.actors.a.living.development.potential.find(g=>g.disciplines.includes('arcane'));
 // A shared broad group is an existing supported native enrollment form.
 // Author the linked potential before the second native enrollment, then
 // let the ordinary Runic identity owner generate its own separate focus.
 assert.equal(s.runic?.a,undefined);group.disciplines.push('runic');
 registerRunic(s,{runicEnroll:{a:{law:'foundation-runic',focus:'glyph-comprehension'}}});
 validate(s);
 const arc=s.arcane.a,run=s.runic.a,al=s.arcaneLaws[arc.law],rl=s.runicLaws[run.law];
 const deposit=item+'-deposit';delete s.goods.stocks[deposit][item];s.goods.stocks.a[item]=1;
 s.targets['hybrid-arcane-assessment']={location:s.actors.a.location,progress:0,arcane:{law:arc.law,kind:'assess',seconds:60,dc:1}};
 s.targets['hybrid-runic-assessment']={location:s.actors.a.location,progress:0,runic:{law:run.law,kind:'assess-runic',seconds:60,dc:1}};
 s.targets['hybrid-absorption']={...structuredClone(base),cultivationAid:{kind:'material',item,potential:true}};
 s=step(s,'cultivate-arcane','hybrid-arcane-assessment').state;
 const denied=resolve(s,q(s,'cultivate-arcane','hybrid-absorption'),'player');assert.equal(denied.result.reason,'cultivation-aid');assert.equal(denied.state,s);
 s=step(s,'cultivate-runic','hybrid-runic-assessment').state;
 const expected=new Map([...arcanePotential(s,a,al),...runicPotential(s,a,rl)].map(x=>[x.group,x]));
 assert.ok([...expected.keys()].some(k=>k.startsWith('arcane-')));assert.ok([...expected.keys()].some(k=>k.startsWith('runic-')));
 const before=structuredClone(s.actors.a.living.development),rune=structuredClone(s.runic.a),circle=s.arcane.a.circle;
 const wrong=structuredClone(s);delete wrong.goods.items[item].material.properties['native-potential-runic'];
 assert.equal(prepareCultivationAid(wrong,{actorId:a},wrong.targets['hybrid-absorption'],{arcane:prepareArcane(wrong,{actorId:a},wrong.targets['hybrid-absorption'])}).reason,'cultivation-aid');
 const request=q(s,'cultivate-arcane','hybrid-absorption'),out=resolve(s,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));
 assert.equal(out.result.cultivationAid.improved,true);assert.deepEqual(out.result.cultivationAid.changes,[...expected.values()]);
 for(const change of expected.values())before.potential.find(g=>g.group===change.group).profile=change.after;
 assert.deepEqual(out.state.actors.a.living.development,before);assert.deepEqual(out.state.runic.a,rune);assert.equal(out.state.arcane.a.circle,circle);
 assert.equal(out.state.goods.stocks.a[item],undefined);assert.deepEqual(resolve(out.state,request,'player'),out);validate(out.state);
});


// Stable ordinary cultivation assistance uses the existing sustained owner.
// The same specimen stock cannot pay for more sessions than it contains.
test('sustained material-assisted Arcane study stops at real stock and matches individual sessions',async()=>{
 const {resolveWithinTime}=await import('./engine.mjs');
 let s=make();s.actors.a.attribute=100;const a='a',item='lucent-quartz',base=practice(s);
 s.goods.stocks.a[item]=2;s.targets['sustained-quartz-study']={...structuredClone(base),cultivationAid:{kind:'material',item}};
 const id='sustained-quartz-study',request={...q(s,'cultivate-arcane',id),inputs:{sustainedSessions:10}};
 const out=resolveWithinTime(s,request,'player',s.time+3600,true);
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);
 assert.equal(out.result.sustained.sessions,2);assert.equal(out.result.sustained.stop,'cultivation-material');
 assert.equal(out.result.cultivationAid.amount,2);assert.equal(out.result.cultivationAid.sessions,2);assert.equal(out.state.goods.stocks.a[item],undefined);
 const ordinary=step(step(s,'cultivate-arcane',id).state,'cultivate-arcane',id).state;
 assert.deepEqual(out.state.arcane.a,ordinary.arcane.a);assert.equal(out.state.actors.a.mana,ordinary.actors.a.mana);assert.equal(out.state.time,ordinary.time);
 assert.deepEqual(resolveWithinTime(out.state,request,'player',out.state.time+3600,true),out);validate(out.state);
 const opts={maxSeconds:3600,worldTurns:1},host=lockedGameplayOperation(s,request,'player',opts);
 assert.equal(host.result.status,'committed',JSON.stringify(host.result));
 assert.deepEqual(host.state.arcane.a,out.state.arcane.a);
 assert.equal(host.state.goods.stocks.a[item],undefined);
 const receipt=host.state.history[request.requestId].result;
 assert.deepEqual(receipt.sustained,out.result.sustained);assert.equal(receipt.cultivationAid.amount,2);
 assert.equal(receipt.manaDelta,out.result.manaDelta);
 assert.deepEqual(lockedGameplayOperation(host.state,request,'player',opts),host);validate(host.state);
});
test('sustained treasure practice retains reusable focus and stops at comprehension',async()=>{
 const {resolveWithinTime}=await import('./engine.mjs');
 const s=make();s.actors.a.attribute=100;const a='a',item='ancestral-arcane-focus',base=practice(s),m=s.arcane.a,l=s.arcaneLaws[m.law];
 s.goods.stocks.a[item]=1;
 const t={...structuredClone(base),cultivationAid:{kind:'treasure',item}};s.targets['sustained-focus-study']=t;
 const plain=prepareArcane(s,{actorId:a},base),aided=prepareArcane(s,{actorId:a},t),support=prepareCultivationAid(s,{actorId:a},t,{arcane:aided});assert.equal(support.factor,4);
 m.study.flame=l.principles.flame.study-(aided.gain+plain.gain);validate(s);
 const request={...q(s,'cultivate-arcane','sustained-focus-study'),inputs:{sustainedSessions:10}};
 const out=resolveWithinTime(s,request,'player',s.time+3600,true);
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.sustained.sessions,2);assert.equal(out.result.sustained.stop,'benchmark-ready');
 assert.equal(out.state.arcane.a.study.flame,l.principles.flame.study);assert.equal(out.state.arcane.a.circle,m.circle);assert.equal(out.state.goods.stocks.a[item],1);assert.equal(out.state.actors.a.mana,s.actors.a.mana-2*plain.action.cost);validate(out.state);
 const host=lockedGameplayOperation(s,request,'player',{maxSeconds:3600,worldTurns:1});
 assert.equal(host.result.status,'committed',JSON.stringify(host.result));
 assert.deepEqual(host.state.arcane.a,out.state.arcane.a);assert.equal(host.state.goods.stocks.a[item],1);
 assert.deepEqual(host.state.history[request.requestId].result.sustained,out.result.sustained);validate(host.state);
});
test('sustained practice cannot batch risky concentrated absorption',async()=>{
 const {resolveWithinTime}=await import('./engine.mjs');
 const s=make();s.actors.a.attribute=100;const a='a',item='cinderwake-core-shard',base=practice(s);
 s.goods.stocks.a[item]=4;s.targets['sustained-risky-study']={...base,cultivationAid:{kind:'material',item,intensive:true}};
 const request={...q(s,'cultivate-arcane','sustained-risky-study'),inputs:{sustainedSessions:2}};
 const out=resolveWithinTime(s,request,'player',s.time+3600,true);assert.equal(out.result.reason,'sustained-not-safe');assert.equal(out.state.goods.stocks.a[item],4);
 const before=JSON.stringify(s),host=lockedGameplayOperation(s,request,'player',{maxSeconds:3600,worldTurns:1});
 assert.equal(host.result.reason,'sustained-not-safe');assert.equal(host.state,s);assert.equal(JSON.stringify(s),before);
});
