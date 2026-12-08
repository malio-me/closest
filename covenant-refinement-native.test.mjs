import {test} from 'node:test';
import assert from 'node:assert/strict';
import {growEmbodiedHealth,growEndurance} from './physical-health.mjs';
import {candidateCovenantLaw,covenantGrades,nexusCounts,registerCovenant,validateCovenant,validateCovenantTarget,prepareCovenant,applyCovenant,covenantView} from './covenant.mjs';
const a='a',b='spirit';
function setup(profile='F',refined=true,duration=240,current=false,clustered=false){
 const actor=(knowledge)=>({location:'grove',mana:100000,knowledge,living:{health:{hp:100,maxHp:100,injuries:[]}}});
 const s={...(current?{embodiedAscension:true}:{}),time:0,rng:1234,actors:{a:actor(['fact-pact','fact-pact2']),spirit:actor(['fact-spirit','fact-song','fact-private','fact-pact','fact-pact2'])},targets:{},world:{entities:{spirit:{kind:'spirit',links:[{kind:'actor',id:b}]},pact:{kind:'covenant'},pact2:{kind:'covenant'}},facts:{'fact-spirit':{entityId:'spirit',kind:'fact'},'fact-song':{entityId:'spirit',kind:'fact'},'fact-private':{entityId:'spirit',kind:'fact'},'fact-pact':{entityId:'pact',kind:'fact'},'fact-pact2':{entityId:'pact2',kind:'fact'}}}};
 s.actors.spirit.agency={shareable:['fact-song','fact-spirit']};
 const pact={law:'cv',initiator:a,spirit:b,fact:'fact-pact',duration,terms:{initiator:3,spirit:4}};
 registerCovenant(s,{covenantLaws:{cv:refined?(clustered?withCovenantProgressionDifficulty: l=>l)(withCovenantRefinement(withCovenantIdentity(withApexCovenant(withAdvancedCovenant(withIntermediateCovenant(candidateCovenantLaw()))))),'high'):candidateCovenantLaw()},covenantEnroll:{a:{law:'cv',talent:{group:'cv',disciplines:['covenant'],profile},...(refined?{focus:'architecture'}:{})},spirit:{law:'cv',talent:{group:'spiritual',disciplines:['covenant'],profile:'F'},...(refined?{focus:'communication'}:{})}},spirits:{spirit:{fact:'fact-spirit',axis:1,nature:'wind'}},covenantPacts:{pact,pact2:{...pact,fact:'fact-pact2'}}});validateCovenant(s);return s;
}
const t=(kind,extra={})=>({location:'grove',progress:0,covenant:{law:'cv',kind,seconds:8,dc:1,...extra}});
const p=(kind,subject='pact')=>t(kind,{subject});
const use={location:'grove',progress:0,context:{actorId:a,seconds:4,cost:2,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},covenantUse:{law:'cv',pact:'pact'}};
const m=(s,x=a)=>s.covenant[x],v=(s,x=a)=>covenantView(s,x).covenant,plan=(s,x,who=a)=>prepareCovenant(s,{actorId:who},x);
function act(s,x,who=a,success=true){validateCovenantTarget(s,x);const q={actorId:who,targetId:Object.keys(s.targets).find(k=>s.targets[k]===x)},p=prepareCovenant(s,q,x);assert.equal(p.reason,undefined,JSON.stringify({target:x,who,p}));assert.ok(s.actors[who].mana>=p.action.cost);s.actors[who].mana-=p.action.cost;s.time+=p.action.seconds;const before=s.embodiedAscension?structuredClone(s):null;const r=applyCovenant(s,q,p,success);if(before){growEmbodiedHealth(before,s,who);growEndurance(before,s,who);}validateCovenant(s);return r;}
function refill(s,who=a){while(m(s,who).strain)act(s,t('regulate',{amount:Math.min(4,Math.ceil(m(s,who).strain/3))}),who);while(m(s,who).cru<v(s,who).resonance.capacity)act(s,t('resonate',{amount:4}),who);while(m(s,who).strain)act(s,t('regulate',{amount:Math.min(4,Math.ceil(m(s,who).strain/3))}),who);}
function open(s,k){refill(s);act(s,t('open-position',{subject:k}));}
function learn(s,k){refill(s);act(s,t('study',{subject:k,effort:6}));}
function perception(s){act(s,p('perceive-spirit',b));act(s,p('perceive-spirit',b),b);return s;}
function communionReady(s){perception(s);for(let j=1;j<=8;j++)open(s,'facet-'+j);learn(s,'communication');refill(s);return s;}
function commune(s){act(s,t('offer-communion',{subject:a,fact:'fact-song'}),b);act(s,p('receive-communion',b));return s;}
function attuneReady(s){commune(communionReady(s));for(let j=1;j<=8;j++)open(s,'axis-'+j);for(const j of [1,2,3,4,5,6,7,8,13])open(s,'channel-'+j);learn(s,'resonance');refill(s);return s;}
function bindingReady(s){attuneReady(s);act(s,p('attune-spirit',b));for(const j of [1,2,3,4,5,6,7,8,13])open(s,'node-'+j);open(s,'chamber-1');learn(s,'reciprocity');refill(s);refill(s,b);return s;}
function accepted(s){act(s,p('offer-pact'));act(s,p('accept-pact'),b);return s;}
function seal(s){accepted(s);act(s,p('seal-pact'));return s;}
function harmonyReady(s){seal(bindingReady(s));act(s,p('withdraw-pact'));for(let j=1;j<=8;j++)open(s,'link-'+j);learn(s,'harmony');refill(s);refill(s,b);return s;}
// Prepare harmony anatomy while first pact is withdrawn; second independent pact proves shared practice.
function completed(s){harmonyReady(s);act(s,p('offer-pact','pact2'));act(s,p('accept-pact','pact2'),b);act(s,p('seal-pact','pact2'));act(s,p('contribute-resonance','pact2'),b);act(s,p('contribute-resonance','pact2'));return s;}
const use2={...use,covenantUse:{law:'cv',pact:'pact2'}};

import {withCovenantRefinement} from './covenant-refinement.mjs';
import {withCovenantIdentity} from './covenant-identity.mjs';
import {withIntermediateCovenant} from './covenant-middle.mjs';
import {withAdvancedCovenant} from './covenant-advanced.mjs';
import {withApexCovenant} from './covenant-apex.mjs';
test('native I–V trajectory preserves separate independent consent and actual reciprocity',()=>{
 const old=completed(setup('F',false)),low=completed(setup()),high=completed(setup('SS'));
 for(const s of [old,low,high]){act(s,use2);assert.equal(v(s).grade.number,5);assert.equal(s.covenantPacts.pact2.state.channeled,true);assert.deepEqual(s.covenantPacts.pact2.state.paid,{initiator:3,spirit:4});assert.equal(v(s).nexus.total,538);assert.equal(v(s,b).grade.number,1);}
 assert.deepEqual(m(high).proofs,m(old).proofs);assert.deepEqual(m(high).open,m(old).open);assert.equal(v(old).resonance.capacity,40);assert.equal(v(low).resonance.capacity,80);assert.equal(v(high).resonance.capacity,200);assert.ok(m(high).cru<v(high).resonance.capacity);validateCovenant(JSON.parse(JSON.stringify(high)));
});
test('high talent batch spends real CRU and strain on failure and opens only on success',()=>{
 const s=harmonyReady(setup('SS'));refill(s);const x=t('open-nexus-batch',{positions:['node-9','node-10'],seconds:4});
 // Prerequisites must be opened separately, including the necessary channels.
 assert.equal(plan(s,x).reason,'covenant-capability');open(s,'channel-9');open(s,'channel-10');refill(s);
 const before=m(s).cru;act(s,x,a,false);assert.equal(m(s).cru,before-4);assert.equal(m(s).open.includes('node-9'),false);refill(s);act(s,x);assert.ok(x.covenant.positions.every(k=>m(s).open.includes(k)));assert.equal(v(s).grade.number,4);assert.equal(plan(s,x).reason,'covenant-capability');
});
test('large reserves cannot bypass spirit consent or alter the native promised amount',()=>{
 const s=bindingReady(setup('SS'));assert.equal(plan(s,p('seal-pact')).reason,'covenant-capability');act(s,p('offer-pact'));assert.equal(plan(s,p('accept-pact')).reason,'covenant-capability');assert.equal(plan(s,p('seal-pact')).reason,'covenant-capability');act(s,p('accept-pact'),b);act(s,p('seal-pact'));act(s,t('open-position',{subject:'facet-1'}),b);act(s,t('open-position',{subject:'facet-2'}),b);const before=m(s).cru;const spiritBefore=m(s,b).cru;const z=act(s,p('contribute-resonance'),a,false);assert.equal(z.cruDelta,-4);assert.equal(m(s,b).cru,spiritBefore);assert.equal(s.covenantPacts.pact.state.paid.initiator,0);assert.equal(m(s).cru,before-4);act(s,p('contribute-resonance'));assert.equal(m(s,b).cru,spiritBefore+3);assert.equal(s.covenantPacts.pact.state.paid.initiator,3);
});

test('native VII cooperative proof retains price; repetition still requires separately paid one-use consent',()=>{
 const s=setup('SS',true,3600);harmonyReady(s);
 function openOnce(k){if(!m(s).open.includes(k))open(s,k);}
 for(let j=1;j<=36;j++){openOnce('channel-'+j);openOnce('node-'+j);openOnce('link-'+j);}for(let j=9;j<=12;j++)openOnce('facet-'+j);
 refill(s);refill(s,b);act(s,p('offer-pact','pact2'));act(s,p('accept-pact','pact2'),b);act(s,p('seal-pact','pact2'));act(s,p('contribute-resonance','pact2'),b);act(s,p('contribute-resonance','pact2'));act(s,use2);for(let j=2;j<=5;j++)openOnce('chamber-'+j);learn(s,'specificity');refill(s);refill(s,b);
 act(s,p('propose-amendment','pact2'));act(s,p('accept-amendment','pact2'),b);act(s,p('seal-amendment','pact2'));learn(s,'coordination');refill(s);refill(s,b);
 const first={...use2,covenantUse:{...use2.covenantUse,mode:'cooperative'}},retry={...first,context:{...first.context}};s.targets={first,retry};
 const auth=key=>t('authorize-technique',{subject:'pact2',target:key}),get=key=>prepareCovenant(s,{actorId:a,targetId:key},s.targets[key]),c=s.covenantPacts.pact2.state;
 assert.equal(get('first').reason,'covenant-capability');const before=m(s,b).cru;act(s,auth('first'),b);assert.equal(m(s,b).cru,before-6);assert.equal(get('first').cru,10);act(s,first);assert.equal(v(s).grade.number,7);assert.equal(c.permission,undefined);assert.equal(get('retry').reason,'covenant-capability');
 refill(s);refill(s,b);act(s,auth('retry'),b);assert.equal(get('retry').cru,8);const prior=m(s).cru;act(s,retry,a,false);assert.equal(m(s).cru,prior-8);assert.equal(c.permission,undefined);assert.equal(get('retry').reason,'covenant-capability');
});

test('embodied early Covenant grades retain independent consent and paid resonance through actual proof',async ctx=>{
 const {embodiedCapability}=await import('./native-durability.mjs');
 const curve=[];
 for(let n=1;n<=5;n++){
  const s=setup('F',true,240,true),h=s.actors.a.living.health;assert.equal(embodiedCapability(s,a).force,1);
  if(n===1)perception(s);if(n===2)commune(communionReady(s));if(n===3){attuneReady(s);act(s,p('attune-spirit',b));}
  if(n===4)seal(bindingReady(s));if(n===5){completed(s);act(s,use2);assert.deepEqual(s.covenantPacts.pact2.state.paid,{initiator:3,spirit:4});assert.equal(s.covenantPacts.pact2.state.channeled,true);}
  validateCovenant(s);
  const body=embodiedCapability(s,a);assert.equal(v(s).grade.number,n);assert.equal(v(s,b).grade.number,1);
  const depleted=structuredClone(s);m(depleted).cru=0;assert.deepEqual(embodiedCapability(depleted,a),body);
  curve.push({grade:n,force:body.force,hp:h.maxHp,stamina:h.maxStamina,resonance:v(s).resonance.capacity});
 }
 assert.deepEqual(curve.map(x=>x.force),[2,4,9,20,44]);for(const key of ['hp','stamina','resonance'])for(let i=1;i<curve.length;i++)assert.ok(curve[i][key]>curve[i-1][key],key+JSON.stringify(curve));
 ctx.diagnostic(JSON.stringify({covenantScaling:curve}));
});

import {withCovenantProgressionDifficulty} from './covenant.mjs';
test('fulfilled local pact is an actual study environment, not free spirit action or permanent advantage',()=>{
 const s=setup('F',true,240,true,true),l=s.covenantLaws.cv;
 // Completed comprehension fixtures isolate the genuinely earned anatomy,
 // independent offers, permissions and contributions from long practice.
 const study=k=>{m(s).study[k]=l.studyRequirements[k];refill(s);validateCovenant(s);};
 perception(s);for(let j=1;j<=8;j++)open(s,'facet-'+j);study('communication');commune(s);
 for(let j=1;j<=8;j++)open(s,'axis-'+j);for(let j=1;j<=13;j++)open(s,'channel-'+j);study('resonance');act(s,p('attune-spirit',b));
 for(let j=1;j<=13;j++)open(s,'node-'+j);open(s,'chamber-1');study('reciprocity');refill(s,b);seal(s);
 const x=t('study',{subject:'harmony',effort:1});const plain=plan(s,x);assert.equal(plain.reason,undefined);assert.equal(plain.trainingEnvironment,undefined);
 act(s,p('contribute-resonance'),b);act(s,p('contribute-resonance'));assert.equal(s.covenantPacts.pact.state.status,'fulfilled');
 const enhanced=plan(s,x);assert.equal(enhanced.studyGain,2*plain.studyGain);assert.equal(enhanced.cru,plain.cru);assert.deepEqual(enhanced.trainingEnvironment,{kind:'fulfilled-pact',factor:2});assert.equal(enhanced.sustainedRemaining,undefined);
 const peer=structuredClone(s.actors[b]),pact=structuredClone(s.covenantPacts.pact.state);act(s,x);assert.equal(m(s).study.harmony,enhanced.studyGain);assert.deepEqual(s.actors[b],peer);assert.deepEqual(s.covenantPacts.pact.state,pact);assert.equal(m(s).proofs.length,4);
 s.actors[b].location='hill';assert.equal(plan(s,x).studyGain,plain.studyGain);s.actors[b].location='grove';
 s.time=pact.until-1;assert.equal(plan(s,x).studyGain,plain.studyGain);
});

test('G01 earned remote Covenant projection drafts an exact separately funded spirit permission',async ctx=>{
 const {currentFixture,resolve,validate,inspectCombatComposition}=await import('./engine.mjs');
 const {ordinaryHuman}=await import('./living-actor.mjs');
 const {runGmBatch,reconcileGmBatch}=await import('./gm-turn.mjs');
 const native=setup('F',true,3600,true);harmonyReady(native);
 const s0=native,openOnce=k=>{if(!m(s0).open.includes(k))open(s0,k);};
 for(let j=1;j<=36;j++){openOnce('channel-'+j);openOnce('node-'+j);openOnce('link-'+j);}for(let j=9;j<=12;j++)openOnce('facet-'+j);
 refill(s0);refill(s0,b);act(s0,p('offer-pact','pact2'));act(s0,p('accept-pact','pact2'),b);act(s0,p('seal-pact','pact2'));act(s0,p('contribute-resonance','pact2'),b);act(s0,p('contribute-resonance','pact2'));act(s0,use2);for(let j=2;j<=5;j++)openOnce('chamber-'+j);learn(s0,'specificity');refill(s0);refill(s0,b);
 act(s0,p('propose-amendment','pact2'));act(s0,p('accept-amendment','pact2'),b);act(s0,p('seal-amendment','pact2'));learn(s0,'coordination');refill(s0);refill(s0,b);
 const source=mode=>({...use2,context:{...use2.context,description:'Native proof'},covenantUse:{...use2.covenantUse,mode}});s0.targets={cooperative:source('cooperative'),projection:source('projection')};act(s0,t('authorize-technique',{subject:'pact2',target:'cooperative'}),b);act(s0,s0.targets.cooperative);learn(s0,'projection');refill(s0);refill(s0,b);s0.actors.spirit.location='hill';
 act(s0,{...t('project-spirit',{subject:'pact2',target:'projection'}),location:'hill'},b);act(s0,s0.targets.projection);refill(s0);
 // Replenish the independent spirit at its own location through its native actions.
 while(m(s0,b).strain)act(s0,{...t('regulate',{amount:Math.min(4,Math.ceil(m(s0,b).strain/3))}),location:'hill'},b);
 while(m(s0,b).cru<v(s0,b).resonance.capacity)act(s0,{...t('resonate',{amount:4}),location:'hill'},b);
 assert.equal(v(s0).grade.number,8);
 let s={...currentFixture('g01-covenant'),...s0,revision:0,history:{},targets:{}};s.world.gm='gm';
 for(const [id,x] of Object.entries(s.actors)){delete x.agency;x.controller=id==='a'?'player':'spirit-controller';x.attribute=100;x.proficiency=0;x.living={...ordinaryHuman(id),...x.living};}
 for(const [id,e] of Object.entries(s.world.entities))s.world.entities[id]={name:id,summary:'Known local participant',links:[],revision:0,...e};
 for(const [id,f] of Object.entries(s.world.facts))s.world.facts[id]={...f,text:id,discovery:'narrative',revision:0};
 s.actors.opponent={controller:'defender',location:'grove',mana:0,attribute:10,proficiency:0,knowledge:[],living:ordinaryHuman('Rival')};s.world.entities.rival={kind:'person',name:'Rival',summary:'Known opponent',links:[{kind:'actor',id:'opponent'}],revision:0};s.world.facts['fact-rival']={entityId:'rival',kind:'fact',text:'Known opponent',discovery:'narrative',revision:0};s.actors.a.knowledge.push('fact-rival');
 s.actors.a.combatCoordinates={location:'grove',x:0,y:0};s.actors.opponent.combatCoordinates={location:'grove',x:1,y:0};validate(s);
 const spec={covenantCombat:{pact:'pact2',mode:'projection',opponent:'opponent',tempo:'quick',investment:1}},preview=inspectCombatComposition(s,'a','player',spec);assert.ok(preview.ready,JSON.stringify(preview));assert.equal(preview.requiresIndependentPermission,true);
 const rq=(n,who,id,intent='attempt',inputs)=>({requestId:'g01-cv-'+n.revision+'-'+who,campaignId:n.campaignId,rulesVersion:n.rulesVersion,expectedRevision:n.revision,actorId:who,targetId:id,intent,...(inputs?{inputs}:{})});
 const host=(n,action)=>{const batch={campaignId:n.campaignId,actorId:action.actorId,expectedRevision:n.revision,steps:[{principal:n.actors[action.actorId].controller,action,options:{worldTurns:0}}]},out=runGmBatch(n,batch);assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.steps[0].success,true);assert.deepEqual(reconcileGmBatch(out.state,batch,'gm').steps,out.result.steps);assert.equal(runGmBatch(out.state,batch).state,out.state);validate(out.state);return {state:out.state,r:out.state.history[action.requestId].result};};
 s=host(s,rq(s,'a',preview.targetId,'attempt',preview.inputs)).state;assert.equal(s.targets[preview.authorizationId].location,'hill');assert.equal(s.targets[preview.authorizationId].covenant.kind,'project-spirit');
 assert.equal(resolve(s,rq(s,'a',preview.applicationId),'player').result.reason,'covenant-capability');
 assert.equal(resolve(s,rq(s,'spirit',preview.authorizationId,'cultivate-covenant'),'player').result.reason,'unauthorized');
 const before=m(s,b).cru,granted=host(s,rq(s,b,preview.authorizationId,'cultivate-covenant'));s=granted.state;assert.equal(m(s,b).cru,before-8);assert.equal(s.covenantPacts.pact2.state.permission.target,preview.applicationId);
 const prior=m(s).cru,used=host(s,rq(s,'a',preview.applicationId));assert.ok(used.r.combat.damage>0);assert.equal(used.state.covenantPacts.pact2.state.permission,undefined);assert.deepEqual(used.state.covenant[b],s.covenant[b]);assert.deepEqual(used.state.covenant.a.proofs,s.covenant.a.proofs);
 ctx.diagnostic(JSON.stringify({output:used.r.combat.offense.potentialDamage,damage:used.r.combat.damage,cru:prior-m(used.state).cru,spiritCRU:before-m(s,b).cru}));
});
