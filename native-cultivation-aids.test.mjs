import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,nativeProgressionOptions} from './engine.mjs';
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
