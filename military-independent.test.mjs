import {test} from 'node:test';
import assert from 'node:assert/strict';
import {applyBattlefield,fieldEffects,nativeFormationBonus,consumeNativeSupport,formationDamage,protectFormationImpact} from './military-native.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {prepareRecon} from './military-strategy.mjs';
const unit=()=>({org:'east',location:'yard',active:100,training:50,morale:70,dead:0,wounded:0});
const state=()=>({time:100,revision:4,militaryCampaigns:{war:{status:'active',sides:['east','west']}},militaryFronts:{front:{campaign:'war',location:'yard'}},militaryUnits:{u:unit(),enemy:{...unit(),org:'west'}},targets:{one:{location:'yard',context:{actorId:'mage'}},two:{location:'yard',context:{actorId:'runist'}},three:{location:'yard',context:{actorId:'martial'}}}});
const effect=(s,mode,target,power)=>applyBattlefield(s,{actorId:s.targets[target].context.actorId,targetId:target,requestId:target},{mode,unit:'u',front:'front',power},true);
test('independent paid contributions stack, expire separately, and are consumed together',()=>{
 const s=state();effect(s,'empower','one',{system:'arcane',bonus:9,potentialDamage:10});s.time+=30;effect(s,'empower','two',{system:'runic',bonus:19,potentialDamage:20});
 assert.equal(s.militaryUnits.u.active,100);assert.equal(nativeFormationBonus(s,s.militaryUnits.u,'front'),30);assert.equal(fieldEffects(s,s.militaryUnits.u,'empower','front').length,2);
 s.time=86500;assert.equal(nativeFormationBonus(s,s.militaryUnits.u,'front'),20);consumeNativeSupport(s,s.militaryUnits.u,'front');assert.equal(nativeFormationBonus(s,s.militaryUnits.u,'front'),0);
});
test('compatible wards combine without consuming unrelated protection',()=>{
 const s=state(),u=s.militaryUnits.u;
 effect(s,'protect','one',{system:'arcane',against:'magical',capacity:100});effect(s,'protect','two',{system:'runic',against:'magical',capacity:100});effect(s,'protect','three',{system:'martial',against:'kinetic',capacity:100});
 const result=protectFormationImpact(s,u,'front',30,'magical');assert.ok(result.prevented>0);assert.equal(fieldEffects(s,u,'protect','front').length,1);assert.equal(u.nativeWard.power.against,'kinetic');
});
test('fatal output conserves exposed personnel and nonlethal legacy disruption',()=>{
 const s=state(),u=s.militaryUnits.u,threshold=ordinaryHuman('Ordinary resident').health.maxHp;
 assert.deepEqual(formationDamage(u,threshold*100,'magical',true),{dead:100,wounded:0});
 assert.deepEqual(formationDamage(u,threshold*100,'magical'),{dead:0,wounded:100});
 const out=applyBattlefield(s,{targetId:'attack',requestId:'attack'},{mode:'disrupt',unit:'u',front:'front',damageKind:'magical',power:{system:'arcane',bonus:threshold*25-1,potentialDamage:threshold*25},fatal:true},true);
 assert.equal(out.dead,25);assert.equal(u.active,75);assert.equal(u.dead+u.wounded+u.active,100);
});
test('recon reports observed active native effects without revealing their owners or reserves',()=>{
 const s=state();effect(s,'empower','one',{system:'arcane',bonus:9,potentialDamage:10});effect(s,'empower','two',{system:'runic',bonus:19,potentialDamage:20});const out=prepareRecon(s,{unit:'enemy',front:'front',campaign:'war'});assert.equal(out.nativeSignals,2);assert.equal(out.estimate,'substantial');assert.equal(out.actors,undefined);
});

test('recon estimates actual observed output relative to the observer without disclosing reserves',()=>{
 const s=state();effect(s,'empower','one',{system:'arcane',bonus:3999,potentialDamage:4000});const o=prepareRecon(s,{unit:'enemy',front:'front',campaign:'war'});assert.equal(o.nativeThreat,'overwhelming');assert.equal(o.nativeSignals,1);assert.equal(o.output,undefined);
});

test('legacy bilateral groups distinguish own formations from enemy formations',async()=>{
 const {opposingSides,militaryAllied,militaryHostile}=await import('./military-territory.mjs'),s=state(),w=s.militaryCampaigns.war;
 s.politics={rivalries:[{from:'east',to:'west'}],treaties:{}};
 assert.equal(opposingSides(w,'east','east'),false);assert.equal(militaryAllied(s,w,'east','east'),true);
 assert.equal(militaryHostile(s,w,'east','east'),false);assert.equal(militaryHostile(s,w,'east','west'),true);
});

test('mixed native contributions preserve the collective exposure budget and matching ward channels',async()=>{
 const {formationPressure,protectFormationChannels}=await import('./military-native.mjs'),s=state(),u=s.militaryUnits.u;
 s.targets.one.combat={damageKind:'magical'};s.targets.two.combat={damageKind:'spiritual'};
 effect(s,'empower','one',{system:'arcane',bonus:599,potentialDamage:600});effect(s,'empower','two',{system:'soul',bonus:299,potentialDamage:300});
 const pressure=formationPressure(s,[u],'front',()=>100);
 assert.deepEqual(pressure,{kinetic:100n,magical:600n,spiritual:300n});
 const v=s.militaryUnits.enemy;s.targets.three.context.actorId='guardian';s.targets.ward={location:'yard',context:{actorId:'guardian2'}};
 for(const [target,kind,system] of [['three','magical','arcane'],['ward','spiritual','soul']])applyBattlefield(s,{actorId:s.targets[target].context.actorId,targetId:target,requestId:target},{mode:'protect',unit:'enemy',front:'front',power:{system,against:kind,capacity:10000,reinforced:true}},true);
 const r=protectFormationChannels(s,v,'front',10,pressure);
 assert.deepEqual(r.channels,[{kind:'kinetic',exposed:1,prevented:0},{kind:'magical',exposed:6,prevented:6},{kind:'spiritual',exposed:3,prevented:3}]);assert.equal(r.count,1);assert.equal(r.prevented,9);assert.equal(v.active,100);assert.equal(v.nativeWard,undefined);
});
test('native battlefield and reconnaissance receipts are projected without invented actor statistics',async()=>{
 const {actionWindows}=await import('./system-windows.mjs');
 const a=actionWindows({status:'committed',success:true,combat:{kind:'battlefield',mode:'disrupt',unit:'enemy',hit:true,disrupted:25,dead:20,wounded:5,absorbed:6,power:{system:'arcane'}}}).windows.find(x=>x.kind==='native-battlefield');
 assert.equal(a.rows.find(x=>x.label==='Dead').value,20);assert.equal(a.rows.find(x=>x.label==='Wounded').value,5);assert.equal(a.rows.some(x=>/rank|potential/i.test(x.label)),false);
 const b=actionWindows({status:'committed',success:true,military:{kind:'recon',unit:'u',intelligence:{formations:2,nativeSignals:3,nativeThreat:'overwhelming'}}}).windows.find(x=>x.kind==='military-update');assert.equal(b.rows.find(x=>x.label==='Assessed supernatural pressure').value,'overwhelming');
});


test('recon does not add defensive capacity to offensive output or reveal concealed effects',()=>{
 const s=state();
 effect(s,'empower','one',{system:'arcane',bonus:399,potentialDamage:400});
 effect(s,'protect','two',{system:'runic',against:'magical',capacity:400});
 effect(s,'empower','three',{system:'martial',bonus:99999,potentialDamage:100000});
 s.targets.three.secret=true;
 const report=prepareRecon(s,{unit:'enemy',front:'front',campaign:'war'});
 assert.equal(report.nativeSignals,2);assert.equal(report.nativeThreat,'limited');assert.equal(report.output,undefined);
});
test('commanders use current local reconnaissance for withdrawal and capture, never stale or foreign reports',async()=>{
 const {strategicAdjustment}=await import('./military-strategy.mjs'),s=state(),u=s.militaryUnits.u;
 Object.assign(u,{capacity:100,supplies:70,commander:'captain'});
 s.actors={captain:{location:'yard',agency:{militaryStrategy:{objective:'conquer',campaigns:['war']},personality:{caution:80,ambition:60,compassion:50,diligence:50}}}};
 const score=kind=>{s.targets.order={warfare:{kind,campaign:'war',unit:'u',...(kind==='withdraw'?{}:{front:'front'})}};return strategicAdjustment(s,'captain',{targetId:'order'},{action:{seconds:5}});};
 const withdraw=score('withdraw'),capture=score('capture');
 u.intel={front:'front',time:s.time,estimate:'substantial',nativeThreat:'overwhelming',nativeSignals:1};
 assert.ok(score('withdraw')>withdraw);assert.ok(score('capture')<capture);
 s.militaryFronts.front.location='elsewhere';assert.equal(score('withdraw'),withdraw);assert.equal(score('capture'),capture);
 s.militaryFronts.front.location='yard';s.time+=3*86400;assert.equal(score('withdraw'),withdraw);assert.equal(score('capture'),capture);
});
test('independent native specialists use their own institutions reports but not foreign intelligence',async()=>{
 const {strategicAdjustment}=await import('./military-strategy.mjs'),s=state(),u=s.militaryUnits.u;
 Object.assign(u,{capacity:100,commander:'captain'});
 s.actors={mage:{location:'yard',mana:100,living:{health:{hp:100,maxHp:100}},agency:{militaryStrategy:{objective:'defend',campaigns:['war']},personality:{caution:80,ambition:60,compassion:50,diligence:50}}}};
 s.organisations={east:{members:{mage:{role:'specialist'}}}};
 s.targets.order={combat:{kind:'battlefield',mode:'protect',org:'east',unit:'u',front:'front',campaign:'war'}};
 const score=()=>strategicAdjustment(s,'mage',{targetId:'order'},{action:{cost:10,seconds:5}});
 const initial=score();u.intel={front:'front',time:s.time,estimate:'substantial',nativeThreat:'overwhelming',nativeSignals:1};
 assert.ok(score()>initial);delete s.organisations.east.members.mage;assert.equal(score(),initial);
});


test('native specialist delivery and treatment windows reflect only committed outcomes',async()=>{
 const {actionWindows}=await import('./system-windows.mjs');
 const rows=(data,key)=>actionWindows({status:'committed',success:true,...data}).windows.find(w=>w.kind===key).rows;
 const spatial=rows({dimensional:{kind:'gate-freight',sruDelta:-7,freight:{from:'home',to:'field',item:'rations',amount:5}}},'dimensional');
 assert.equal(spatial.find(x=>x.label==='Freight destination').value,'field');assert.equal(spatial.find(x=>x.label==='Amount delivered').value,5);
 const food=rows({transmutation:{kind:'dispatch-genesis-stock',dispatched:{organisation:'guild',depot:'field',item:'fruit',amount:5}}},'transmutation');
 assert.equal(food.find(x=>x.label==='Receiving depot').value,'field');assert.equal(food.find(x=>x.label==='Amount delivered').value,5);
 const patient=rows({transmutation:{kind:'treat-genesis-tissue',gcuDelta:-8,hpDelta:0,treatment:{patient:'soldier',hpDelta:10}}},'transmutation');
 assert.equal(patient.find(x=>x.label==='Patient health restored').value,10);
 const failed=actionWindows({status:'committed',success:false,dimensional:{kind:'gate-freight',sruDelta:-7}}).windows.find(w=>w.kind==='dimensional');
 assert.equal(failed.rows.some(x=>x.label==='Amount delivered'),false);
});


test('observed supernatural pressure informs only the affected institution and identified hostile party',async()=>{
 const {diplomaticNativePressure,applyRecon,validateMilitaryIntel}=await import('./military-strategy.mjs');
 const s=state();
 s.organisations={east:{members:{leader:{role:'master'}}},west:{members:{other:{role:'master'}}}};
 s.politics={rivalries:[{from:'east',to:'west'}],treaties:{}};
 effect(s,'empower','one',{system:'arcane',bonus:9999,potentialDamage:10000});
 const p={kind:'recon',unit:'enemy',front:'front',campaign:'war'};
 s.targets.scout={warfare:p};s.militaryUnits.enemy.supplies=100;
 const z=prepareRecon(s,p);assert.equal(z.nativeOpponent,'east');
 applyRecon(s,{targetId:'scout'},z);
 validateMilitaryIntel(s,'enemy',s.militaryUnits.enemy);
 assert.equal(diplomaticNativePressure(s,'other','west','east'),65);
 assert.equal(diplomaticNativePressure(s,'leader','west','east'),0);
 assert.equal(diplomaticNativePressure(s,'other','west','unknown'),0);
 const old=structuredClone(s);old.time+=3*86400;
 assert.equal(diplomaticNativePressure(old,'other','west','east'),0);
 const truce=structuredClone(s);truce.politics.treaties.peace={from:'east',to:'west',kind:'truce',status:'active'};
 assert.equal(diplomaticNativePressure(truce,'other','west','east'),0);
 const ambiguous=structuredClone(s);ambiguous.militaryCampaigns.war.sides.push('north');ambiguous.militaryCampaigns.war.coalitions=[['east','north'],['west']];ambiguous.militaryCampaigns.war.joined=['north'];ambiguous.politics.rivalries.push({from:'north',to:'west'});
 assert.equal(diplomaticNativePressure(ambiguous,'other','west','north'),0);
 delete ambiguous.militaryUnits.enemy.intel.nativeOpponent;
 assert.equal(diplomaticNativePressure(ambiguous,'other','west','east'),0);
 assert.equal(diplomaticNativePressure(ambiguous,'other','west','north'),0);
 const legacy=structuredClone(s);delete legacy.militaryUnits.enemy.intel.nativeOpponent;
 assert.equal(diplomaticNativePressure(legacy,'other','west','east'),65);
});
test('known pressure can change a truce preference without forcing a decision or changing alliance consent',async()=>{
 const {politicalOpportunityAllowed,politicalGoalAdjustment}=await import('./politics.mjs');
 const s=state(),actor={location:'yard',agency:{politicalStrategy:true,personality:{ambition:100,caution:40,compassion:30,diligence:50,sociability:20},relationships:{}}};
 s.actors={leader:actor};s.organisations={west:{members:{leader:{role:'master'}},roles:{master:{permissions:['appoint']}}}};
 s.politics={rivalries:[{from:'east',to:'west'}],treaties:{peace:{kind:'truce',status:'offered',from:'east',to:'west',proposedBy:'rival'}}};
 s.targets.accept={location:'yard',political:{kind:'ratify-treaty',org:'west',treaty:'peace'}};
 s.targets.reject={location:'yard',political:{kind:'reject-treaty',org:'west',treaty:'peace'}};
 assert.equal(politicalOpportunityAllowed(s,actor,s.targets.accept),false);
 assert.equal(politicalGoalAdjustment(s,'leader',{targetId:'accept'}),0);
 s.militaryUnits.enemy.intel={front:'front',time:s.time,nativeSignals:1,nativeThreat:'overwhelming',nativeOpponent:'east'};
 assert.equal(politicalOpportunityAllowed(s,actor,s.targets.accept),true);
 assert.equal(politicalOpportunityAllowed(s,actor,s.targets.reject),false);
 assert.equal(politicalGoalAdjustment(s,'leader',{targetId:'accept'}),39);
 assert.equal(politicalGoalAdjustment(s,'leader',{targetId:'reject'}),-39);
 assert.equal(s.politics.treaties.peace.status,'offered');
 actor.agency.personality.compassion=0;
 assert.equal(politicalOpportunityAllowed(s,actor,s.targets.accept),false);
 s.politics.treaties.peace.kind='alliance';
 assert.equal(politicalGoalAdjustment(s,'leader',{targetId:'accept'}),0);
});


test('peace preserves only independently paid local protection, not offensive reinforcement or institutional wards',async()=>{
 const {settleNativeField}=await import('./military-native.mjs'),s=state(),u=s.militaryUnits.u;
 s.targets.one.combat={independent:true,damageKind:'magical'};s.targets.two.combat={damageKind:'magical'};
 effect(s,'protect','one',{system:'arcane',against:'magical',capacity:10000});effect(s,'protect','two',{system:'runic',against:'magical',capacity:10000});effect(s,'empower','three',{system:'martial',bonus:9,potentialDamage:10});
 s.militaryCampaigns.war.status='ended';settleNativeField(s,u,'war');
 assert.equal(u.nativeSupport,undefined);assert.equal(u.nativeWard.target,'one');assert.equal(u.nativeWard.additional,undefined);
 assert.equal(fieldEffects(s,u,'protect','front').length,1);
 const moved=structuredClone(s);moved.militaryUnits.u.location='elsewhere';assert.equal(fieldEffects(moved,moved.militaryUnits.u,'protect','front').length,0);
 const superseded=structuredClone(s);superseded.militaryFronts.next={campaign:'next',location:'yard',supersedes:'front'};assert.equal(fieldEffects(superseded,superseded.militaryUnits.u,'protect','front').length,0);
 const expired=structuredClone(s);expired.time+=86400;assert.equal(fieldEffects(expired,expired.militaryUnits.u,'protect','front').length,0);
 assert.ok(protectFormationImpact(s,u,'front',10,'magical').prevented>0);assert.equal(u.nativeWard,undefined);
});


test('local independent field effects do not require a war and combine with later campaign applications',async()=>{
 const {settleNativeField}=await import('./military-native.mjs'),s=state(),u=s.militaryUnits.u;
 s.targets.one.combat={independent:true,damageKind:'magical'};s.targets.two.combat={damageKind:'magical'};
 const power={system:'arcane',against:'magical',capacity:10000};
 applyBattlefield(s,{actorId:'mage',targetId:'one',requestId:'one'},{mode:'protect',unit:'u',independent:true,power},true);
 const outside=structuredClone(s);delete outside.militaryCampaigns;delete outside.militaryFronts;
 assert.equal(fieldEffects(outside,outside.militaryUnits.u,'protect').length,1);
 effect(s,'protect','two',power);assert.equal(fieldEffects(s,u,'protect','front').length,2);
 assert.equal(prepareRecon(s,{unit:'enemy',front:'front',campaign:'war'}).nativeSignals,2);
 s.militaryCampaigns.war.status='ended';settleNativeField(s,u,'war');assert.equal(fieldEffects(s,u,'protect','front').length,1);assert.equal(u.nativeWard.target,'one');
 assert.ok(protectFormationImpact(s,u,'front',10,'magical').prevented>0);assert.equal(u.nativeWard,undefined);
});


test('recon and actual contact share field locality, expiry and ward expenditure',()=>{
 const s=state(),u=s.militaryUnits.u;
 s.targets.one.combat={independent:true,damageKind:'magical'};
 applyBattlefield(s,{actorId:'mage',targetId:'one',requestId:'one'},{mode:'protect',unit:'u',independent:true,power:{system:'arcane',against:'magical',capacity:10000}},true);
 assert.equal(prepareRecon(s,{unit:'enemy',front:'front',campaign:'war'}).nativeSignals,1);
 const expired=structuredClone(s);expired.time+=86400;
 assert.equal(prepareRecon(expired,{unit:'enemy',front:'front',campaign:'war'}).nativeSignals,undefined);
 const elsewhere=structuredClone(s);elsewhere.militaryFronts.other={campaign:'war',location:'elsewhere'};
 assert.equal(fieldEffects(elsewhere,elsewhere.militaryUnits.u,'protect','other').length,0);
 const replaced=structuredClone(s);replaced.militaryFronts.next={campaign:'next',location:'yard',supersedes:'front'};replaced.militaryCampaigns.next={status:'planned',sides:['east','west']};
 assert.equal(prepareRecon(replaced,{unit:'enemy',front:'front',campaign:'war'}).nativeSignals,undefined);
 assert.equal(fieldEffects(replaced,replaced.militaryUnits.u,'protect','next').length,1);
 s.revision+=1;const contact=protectFormationImpact(s,u,'front',10,'magical');
 assert.ok(contact.prevented>0);assert.equal(u.nativeWard,undefined);assert.equal(u.revision,s.revision);
 assert.equal(prepareRecon(s,{unit:'enemy',front:'front',campaign:'war'}).nativeSignals,undefined);
});
