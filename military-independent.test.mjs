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
