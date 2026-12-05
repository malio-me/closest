import {test} from 'node:test';import assert from 'node:assert/strict';import {currentFixture as fixture,fixture as legacyFixture} from './engine.mjs';import {prepare,reconcile} from './bridge.mjs';
const q={requestId:'one',campaignId:'alpha',expectedRevision:0,actorId:'a',intent:'practice',targetId:'stone',rulesVersion:'b02b'};
const snap={revision:'provider0',text:JSON.stringify(fixture('alpha'))};
test('transport prepare and reconcile',()=>{const p=prepare(snap,q,'player');assert.equal(p.kind,'write');assert.equal(p.revision,'provider0');assert.equal(reconcile({text:p.after},q,'player').roll,13);assert.equal(prepare({revision:'provider1',text:p.after},q,'player').kind,'result');});
test('absent commit fails closed',()=>assert.throws(()=>reconcile(snap,q,'player'),/unconfirmed/));
test('wrong principal and conflicting replay fail closed',()=>{const p=prepare(snap,q,'player');assert.throws(()=>reconcile({text:p.after},q,'other'));assert.throws(()=>reconcile({text:p.after},{...q,targetId:'other'},'player'));});

import {inspectWindows,reconcileWindows} from './bridge.mjs';
import {statusWindows,actionWindows} from './system-windows.mjs';
test('system windows use authorised snapshots and confirmed receipts, without rerolling or exposing raw state',()=>{
 const p=prepare(snap,q,'player');assert.throws(()=>reconcileWindows(snap,q,'player'),/unconfirmed/);assert.throws(()=>reconcileWindows({text:p.after},q,'other'),/unconfirmed/);
 const a=reconcileWindows({text:p.after},q,'player');assert.equal(a.revision,1);assert.equal(a.windows[0].rows.find(x=>x.label==='Mana').value,'-10');assert.deepEqual(reconcileWindows({text:p.after},q,'player'),a);assert.throws(()=>inspectWindows(snap,'alpha','other','a'),/unauthorized/);
});
test('native windows retain separate progress labels and measured resources; unknown talent and unrelated facts stay hidden',()=>{
 const v={revision:8,time:20,location:'highmere',mana:42,coins:12,living:{name:'Ari',origin:'mortal',health:{hp:76,maxHp:100,injuries:[]}},arcane:{circle:{number:2,name:'Third Circle',next:'Fourth Circle'},mana:42,capacity:100,stability:85,maxStability:100},runic:{order:{number:0,name:null,next:'First Order'},study:{},patterns:{}},soul:{transformation:{number:1,name:'Soul Awakening'},su:4,capacity:10},knowledge:['secret-fact'],agency:{private:'secret-personality'}};
 const x=statusWindows(v);assert.equal(x.windows.find(w=>w.kind==='arcane').rows[0].value,'Third Circle');assert.equal(x.windows.find(w=>w.kind==='arcane').meters[0].current,42);assert.equal(x.windows.find(w=>w.kind==='runic').rows[0].label,'Order');assert.ok(!JSON.stringify(x).includes('secret'));assert.ok(!JSON.stringify(x).includes('Assessed potential'));assert.deepEqual(actionWindows({status:'committed',revision:9,elapsed:2,success:true,manaDelta:0}).windows,[]);assert.throws(()=>actionWindows({status:'rejected'}),/unconfirmed/);
});

test('bridge rejects the retired rules before planning an action',()=>{const state=legacyFixture('alpha'),before=JSON.stringify(state);assert.throws(()=>prepare({text:before,revision:'0'},{campaignId:'alpha'},'player'),/legacy-embodiment/);assert.equal(JSON.stringify(state),before);});
