import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validRiftWindow,riftWindow,canCrossRift,riftDisrupted,riftStability,riftStress} from './rift-window.mjs';
test('fixed and repeating rifts share exact window boundaries and duration rules',()=>{
 const fixed={opensAt:20,closesAt:100},r={...fixed,period:200};
 assert.equal(validRiftWindow(fixed),true);assert.equal(validRiftWindow(r),true);
 for(const period of [0,80,1.5,null,Number.MAX_SAFE_INTEGER])assert.equal(validRiftWindow({...fixed,period}),false);
 assert.equal(validRiftWindow({opensAt:20,closesAt:20}),false);
 for(const [time,status,disrupted] of [[0,'not-yet-open',false],[20,'open',false],[99,'open',false],[100,'closed',true],[219,'closed',true],[220,'open',false],[299,'open',false],[300,'closed',true],[420,'open',false]]){
  assert.equal(riftWindow(r,time).schedule,status);assert.equal(riftDisrupted(r,time),disrupted);
 }
 assert.equal(canCrossRift(r,294,6),true);assert.equal(canCrossRift(r,295,6),false);assert.equal(canCrossRift(r,300,6),false);
 assert.deepEqual(riftWindow(r,220),{schedule:'open',windowOpensAt:220,windowClosesAt:300,nextOpensAt:420});
 assert.equal(canCrossRift(fixed,220,6),false);assert.equal(riftDisrupted(fixed,220),true);
});
test('very large campaign times do not create partial or overflowing future windows',()=>{
 const max=Number.MAX_SAFE_INTEGER,r={opensAt:max-20,closesAt:max-17,period:8};
 assert.equal(validRiftWindow(r),true);
 assert.equal(riftWindow(r,max-4).schedule,'open');
 assert.equal(riftWindow(r,max-4).nextOpensAt,null);
 assert.equal(riftWindow(r,max).schedule,'closed');
 const incomplete={opensAt:max-18,closesAt:max-13,period:8};
 assert.equal(validRiftWindow(incomplete),true);
 assert.deepEqual(riftWindow(incomplete,max),{schedule:'closed',windowOpensAt:max-10,windowClosesAt:max-5,nextOpensAt:null});
 assert.equal(canCrossRift(incomplete,max,1),false);
});

test('natural unstable apertures form, decay and collapse before nominal closure, then reform only on the authored cycle',()=>{
 const r={opensAt:20,closesAt:100,period:200,stability:{initial:60,loss:20,interval:10}};
 assert.equal(validRiftWindow(r),true);
 for(const stability of [{initial:0,loss:20,interval:10},{initial:101,loss:20,interval:10},{initial:60,loss:0,interval:10},{initial:60,loss:20,interval:0},{initial:60,loss:20,interval:10,extra:1},null])assert.equal(validRiftWindow({...r,stability}),false);
 for(const [time,status,stability,disrupted] of [[19,'not-yet-open',0,false],[20,'open',60,false],[30,'open',40,false],[49,'open',20,false],[50,'closed',0,true],[219,'closed',0,true],[220,'open',60,false],[250,'closed',0,true]]){
  assert.equal(riftWindow(r,time).schedule,status);assert.equal(riftStability(r,time),stability);assert.equal(riftDisrupted(r,time),disrupted);
 }
 assert.equal(riftWindow(r,20).windowClosesAt,50);assert.equal(canCrossRift(r,44,6),true);assert.equal(canCrossRift(r,45,6),false);assert.equal(riftStress(r,44,6),4);
 const single={opensAt:20,closesAt:100,stability:r.stability};assert.equal(riftWindow(single,220).schedule,'closed');assert.equal(riftWindow(single,220).nextOpensAt,null);
});
