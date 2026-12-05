import {test} from 'node:test';
import assert from 'node:assert/strict';
import {growEmbodiedHealth,growEndurance} from './physical-health.mjs';
import {candidateTransmutationLaw,genesisStages,genesisAxes,registerTransmutation,validateTransmutation,validateTransmutationTarget,prepareTransmutation,applyTransmutation,transmutationView} from './transmutation.mjs';
import {validateGoods} from './goods.mjs';
function setup(profile='F',refined=true,current=false){
 const s={...(current?{embodiedAscension:true}:{}),time:0,rng:1234,actors:{a:{location:'garden',mana:10000,knowledge:[],living:{health:{hp:60,maxHp:100,injuries:[{id:'wound-heart',site:'heart',description:'Damaged heart',blocks:['exertion']},{id:'wound-arm',site:'arm',description:'Cut'}]}}}},targets:{},goods:{items:{fruit:{name:'Nutrient fruit',kind:'food'},biomass:{name:'Living substrate',kind:'material'}},recipes:{},stocks:{a:{fruit:1000,biomass:100}}}};
 registerTransmutation(s,{transmutationLaws:{lt:refined?withGenesisRefinement(withGenesisIdentity(withApexTransmutation(withAdvancedTransmutation(withIntermediateTransmutation(candidateTransmutationLaw('fruit','biomass')))))):candidateTransmutationLaw('fruit','biomass')},transmutationEnroll:{a:{law:'lt',talent:{group:'life',disciplines:['transmutation'],profile},...(refined?{focus:'architecture'}:{})}}});validateTransmutation(s);validateGoods(s);return s;
}
const t=(kind,extra={})=>({location:'garden',progress:0,transmutation:{law:'lt',kind,seconds:8,dc:1,...extra}});
const use=application=>({location:'garden',progress:0,context:{actorId:'a',seconds:2,cost:1,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},transmutationUse:{law:'lt',application}});
const m=s=>s.transmutation.a,l=s=>s.transmutationLaws.lt,v=s=>transmutationView(s,'a').transmutation,q={actorId:'a'},plan=(s,t)=>prepareTransmutation(s,q,t);
function act(s,t,success=true){validateTransmutationTarget(s,t);const p=plan(s,t);assert.equal(p.reason,undefined,JSON.stringify({target:t,p}));assert.ok(s.actors.a.mana>=p.action.cost);s.actors.a.mana-=p.action.cost;s.time+=p.action.seconds;const before=s.embodiedAscension?structuredClone(s):null;const r=applyTransmutation(s,q,p,success);if(before){growEmbodiedHealth(before,s,'a');growEndurance(before,s,'a');}validateTransmutation(s);validateGoods(s);return r;}
function refill(s){
 while(m(s).strain){if(m(s).metabolic<4)act(s,t('nourish',{amount:4}));act(s,t('regulate',{amount:Math.min(4,Math.ceil(m(s).strain/3))}));}
 while(m(s).gcu<v(s).charge.capacity){if(m(s).metabolic<4)act(s,t('nourish',{amount:4}));act(s,t('generate-charge',{amount:4}));}
 while(m(s).metabolic<v(s).metabolic.capacity)act(s,t('nourish',{amount:4}));
 if(m(s).strain){act(s,t('regulate',{amount:1}));}
}
function open(s,k){if(!m(s).open.includes(k)){refill(s);act(s,t('open-position',{subject:k}));}}
function axis(s,a,n=4,deep=false){open(s,a+'-axis');for(let j=1;j<=n;j++)open(s,a+'-channel-'+j);if(deep){for(let j=1;j<=n;j++)open(s,a+'-node-'+j);for(let j=1;j<=n;j++)open(s,a+'-locus-'+j);}}
function learn(s,k){refill(s);act(s,t('study',{subject:k,effort:6}));}
function ready2(s){act(s,use('perceive'));axis(s,'cellular',2);axis(s,'metabolic',2);learn(s,'vital');refill(s);return s;}
function ready3(s){act(s,t('attune'));axis(s,'cellular',4);for(let j=1;j<=4;j++)open(s,'cellular-node-'+j);learn(s,'cellular');refill(s);return s;}
function ready4(s){act(s,use('cellular'));axis(s,'regenerative',4,true);learn(s,'tissue');refill(s);return s;}
function ready5(s){act(s,t('reconstruct-tissue',{amount:2}));axis(s,'circulatory',4,true);learn(s,'organ');refill(s);return s;}
function reach(s,n){if(n===1){act(s,use('perceive'));return s;}ready2(s);if(n===2){act(s,t('attune'));return s;}ready3(s);if(n===3){act(s,use('cellular'));return s;}ready4(s);if(n===4){act(s,t('reconstruct-tissue',{amount:2}));return s;}ready5(s);act(s,t('restore-organ',{subject:'wound-heart',organ:'heart'}));return s;}

import {withGenesisRefinement} from './transmutation-refinement.mjs';
import {withGenesisIdentity} from './transmutation-identity.mjs';
import {withIntermediateTransmutation,prepareBiologicalProtection,applyBiologicalProtection} from './transmutation-middle.mjs';
import {withAdvancedTransmutation} from './transmutation-advanced.mjs';
import {withApexTransmutation} from './transmutation-apex.mjs';
test('actual native stages I-V retain evidence and anatomy without automatic refill',()=>{
 const old=reach(setup('F',false),5),low=reach(setup('F'),5),high=reach(setup('SS'),5);
 assert.equal(v(high).matrix.total,602);assert.equal(v(high).stage.implementedThrough,17);
 assert.deepEqual(m(high).proofs,m(old).proofs);assert.deepEqual(m(high).open,m(old).open);
 assert.equal(v(old).charge.capacity,44);assert.equal(v(low).charge.capacity,88);assert.equal(v(high).charge.capacity,220);
 assert.ok(m(high).gcu<v(high).charge.capacity);assert.equal(v(high).metabolic.capacity,144);
 assert.equal(v(high).potential,undefined);validateTransmutation(JSON.parse(JSON.stringify(high)));
});
test('native batch costs and failure are resolved once; healing consumes biomass and caps shared health',()=>{
 const s=reach(setup('SS'),4);refill(s);const x=t('open-genesis-batch',{positions:['regenerative-node-5','regenerative-node-6'],seconds:4});
 const p=plan(s,x);assert.equal(p.gcu,4);const before=m(s).gcu;act(s,x,false);
 assert.equal(m(s).gcu,before-4);assert.equal(m(s).open.includes('regenerative-node-5'),false);
 refill(s);act(s,x);assert.ok(x.transmutation.positions.every(k=>m(s).open.includes(k)));assert.equal(m(s).proofs.length,4);
 refill(s);const h=s.actors.a.living.health,heal=t('reconstruct-tissue',{amount:2}),hp=h.hp,stock=s.goods.stocks.a.biomass;
 act(s,heal,false);assert.equal(h.hp,hp);assert.equal(s.goods.stocks.a.biomass,stock-2);refill(s);act(s,heal);
 assert.equal(h.hp,100);assert.equal(h.injuries.length,2);
});

test('native stage VIII proof retains its cost; subsequent active adaptation spends actual scaled resources',()=>{
 const s=setup('SS');s.actors.a.mana=100000;s.goods.stocks.a.fruit=10000;s.goods.stocks.a.biomass=1000;reach(s,5);
 function deepen(a,n){axis(s,a,4);for(let j=1;j<=Math.min(n,12);j++)open(s,a+'-node-'+j);for(let j=1;j<=n;j++)open(s,a+'-locus-'+j);}
 for(const k of ['circulatory','respiratory'])deepen(k,8);learn(s,'modification');refill(s);act(s,t('modify-organ',{subject:'heart'}));refill(s);act(s,t('modify-organ',{subject:'lung'}));
 deepen('cellular',12);deepen('metabolic',12);learn(s,'integration');refill(s);act(s,t('integrate-systems',{subject:'heart',other:'lung'}));deepen('regenerative',12);deepen('immune',12);learn(s,'adaptation');refill(s);act(s,t('activate-adaptation',{subject:'environment'}));
 const hazard={location:'garden',physical:{onSuccess:{damage:100,damageKind:'environment',injury:{site:'arm'}}}};
 function hit(){const p=prepareBiologicalProtection(s,'a',hazard,2);s.time+=2;const before={gcu:m(s).gcu,metabolic:m(s).metabolic,strain:m(s).strain,uses:m(s).adaptation.uses};const result=applyBiologicalProtection(s,'a',p,hazard.physical,true);validateTransmutation(s);assert.equal(m(s).gcu,before.gcu+result.report.gcuDelta);assert.equal(m(s).metabolic,before.metabolic+result.report.metabolicDelta);assert.equal(m(s).strain,before.strain+result.report.strainDelta);assert.equal(m(s).adaptation.uses,before.uses-1);assert.equal(result.plan.onSuccess.injury.site,'arm');return result;}
 const first=hit();assert.equal(first.report.absorbed,8);assert.equal(first.report.gcuDelta,-2);assert.equal(m(s).proofs.length,8);
 const second=hit();assert.equal(second.report.absorbed,48);assert.equal(second.report.gcuDelta,-12);assert.equal(second.report.metabolicDelta,-6);assert.equal(second.report.strainDelta,6);assert.equal(second.plan.onSuccess.damage,52);
});

test('earned magical Genesis adaptation stops weak combat, spends finite resources and permits stronger impact',()=>{
 const s=setup('SS',true,true);s.actors.a.mana=100000;s.goods.stocks.a.fruit=10000;s.goods.stocks.a.biomass=1000;reach(s,5);
 function deepen(a,n){axis(s,a,4);for(let j=1;j<=Math.min(n,12);j++)open(s,a+'-node-'+j);for(let j=1;j<=n;j++)open(s,a+'-locus-'+j);}
 for(const k of ['immune','neural'])deepen(k,8);learn(s,'modification');refill(s);act(s,t('modify-organ',{subject:'immune'}));refill(s);act(s,t('modify-organ',{subject:'brain'}));
 deepen('cellular',12);deepen('metabolic',12);learn(s,'integration');refill(s);act(s,t('integrate-systems',{subject:'brain',other:'immune'}));
 deepen('regenerative',12);deepen('immune',12);learn(s,'adaptation');refill(s);act(s,t('activate-adaptation',{subject:'magical'}));
 const scene={location:'garden',combatImpact:true},contact=(damage)=>({onSuccess:{damage,damageKind:'magical',fatal:true,injury:{site:'arm'}}});
 const preProof=structuredClone(s),first=applyBiologicalProtection(s,'a',prepareBiologicalProtection(s,'a',scene,1),contact(100),true,scene);assert.equal(first.report.absorbed,8);assert.equal(m(s).proofs.length,8);
 assert.ok(growEmbodiedHealth(preProof,s,'a')>0);assert.ok(growEndurance(preProof,s,'a')>0);
 assert.equal(s.actors.a.living.health.maxHp,100+25*(896-1));assert.equal(s.actors.a.living.health.maxStamina,100+10*(896-1)*4);
 const p=prepareBiologicalProtection(s,'a',scene,1),before=m(s).gcu,metabolic=m(s).metabolic,stress=m(s).strain,uses=m(s).adaptation.uses;
 const stopped=applyBiologicalProtection(s,'a',p,contact(1),true,scene);
 assert.equal(stopped.plan.onSuccess.damage,0);assert.equal(stopped.plan.onSuccess.injury,undefined);assert.equal(stopped.plan.onSuccess.fatal,false);
 assert.equal(m(s).gcu,before-2);assert.equal(m(s).metabolic,metabolic-1);assert.equal(m(s).strain,stress+1);assert.equal(m(s).adaptation.uses,uses-1);
 const reserve=m(s).gcu;assert.equal(applyBiologicalProtection(s,'a',{...p,committedGcu:reserve},contact(1),true,scene).report,undefined);assert.equal(m(s).gcu,reserve);
 const strong=applyBiologicalProtection(s,'a',p,contact(1000000),true,scene);assert.ok(strong.report.absorbed>0&&strong.plan.onSuccess.damage>0);
 assert.equal(strong.report.absorbed+strong.plan.onSuccess.damage,1000000);assert.equal(m(s).adaptation.uses,0);
 assert.equal(applyBiologicalProtection(s,'a',p,contact(1),true,scene).report,undefined);validateTransmutation(s);
});
