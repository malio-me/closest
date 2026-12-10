import {test} from 'node:test';
import assert from 'node:assert/strict';
import {candidateCovenantLaw,covenantGrades,nexusCounts,registerCovenant,validateCovenant,validateCovenantTarget,prepareCovenant,applyCovenant,covenantView} from './covenant.mjs';
const a='a',b='spirit';
function setup(){
 const actor=(knowledge)=>({location:'grove',mana:100000,knowledge,living:{health:{hp:100,maxHp:100,injuries:[]}}});
 const s={time:0,rng:1234,actors:{a:actor(['fact-pact','fact-pact2']),spirit:actor(['fact-spirit','fact-song','fact-private','fact-pact','fact-pact2'])},targets:{},world:{entities:{spirit:{kind:'spirit',links:[{kind:'actor',id:b}]},pact:{kind:'covenant'},pact2:{kind:'covenant'}},facts:{'fact-spirit':{entityId:'spirit',kind:'fact'},'fact-song':{entityId:'spirit',kind:'fact'},'fact-private':{entityId:'spirit',kind:'fact'},'fact-pact':{entityId:'pact',kind:'fact'},'fact-pact2':{entityId:'pact2',kind:'fact'}}}};
 s.actors.spirit.agency={shareable:['fact-song','fact-spirit']};
 const pact={law:'cv',initiator:a,spirit:b,fact:'fact-pact',duration:3600,terms:{initiator:3,spirit:4}};
 registerCovenant(s,{covenantLaws:{cv:withApexCovenant(withAdvancedCovenant(withIntermediateCovenant(candidateCovenantLaw())))},covenantEnroll:{a:{law:'cv',talent:{group:'cv',disciplines:['covenant'],profile:'F'}},spirit:{law:'cv',talent:{group:'spiritual',disciplines:['covenant'],profile:'F'}}},spirits:{spirit:{fact:'fact-spirit',axis:1,nature:'wind'}},covenantPacts:{pact,pact2:{...pact,fact:'fact-pact2'}}});validateCovenant(s);return s;
}
const t=(kind,extra={})=>({location:'grove',progress:0,covenant:{law:'cv',kind,seconds:8,dc:1,...extra}});
const p=(kind,subject='pact')=>t(kind,{subject});
const use={location:'grove',progress:0,context:{actorId:a,seconds:4,cost:2,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},covenantUse:{law:'cv',pact:'pact'}};
const m=(s,x=a)=>s.covenant[x],v=(s,x=a)=>covenantView(s,x).covenant,plan=(s,x,who=a)=>prepareCovenant(s,{actorId:who},x);
function act(s,x,who=a,success=true){validateCovenantTarget(s,x);const q={actorId:who,targetId:Object.keys(s.targets).find(k=>s.targets[k]===x)},p=prepareCovenant(s,q,x);assert.equal(p.reason,undefined,JSON.stringify({target:x,who,p}));assert.ok(s.actors[who].mana>=p.action.cost);s.actors[who].mana-=p.action.cost;s.time+=p.action.seconds;const r=applyCovenant(s,q,p,success);if(success&&p.travel)s.actors[who].location=p.travel.to;if(x.context&&q.targetId)s.targets[q.targetId]={...x,context:{...x.context,uses:x.context.uses-1}};validateCovenant(s);return r;}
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

import {withIntermediateCovenant} from './covenant-middle.mjs';
const amend=k=>p(k,'pact2'),cooperative={...use2,covenantUse:{...use2.covenantUse,mode:'cooperative'}},projection={...use2,covenantUse:{...use2.covenantUse,mode:'projection'}},embodiment={...use2,covenantUse:{...use2.covenantUse,mode:'embodiment'}};
const auth=(target='cooperative',kind='authorize-technique',loc='grove')=>({...t(kind,{subject:'pact2',target}),location:loc});
const move={location:'hill',progress:0,travel:{to:'grove',cost:3,seconds:8,knowledge:'fact-route',requires:['walk']}};
function ext(){const s=setup();s.targets={cooperative,projection,embodiment,route:move};return s;}
function openOnce(s,k){if(!m(s).open.includes(k))open(s,k);}
function readyVI(s){harmonyReady(s);for(let j=1;j<=96;j++)openOnce(s,'channel-'+j);for(let j=1;j<=144;j++)openOnce(s,'node-'+j);for(let j=1;j<=264;j++)openOnce(s,'link-'+j);for(let j=9;j<=12;j++)openOnce(s,'facet-'+j);
 refill(s);refill(s,b);act(s,p('offer-pact','pact2'));act(s,p('accept-pact','pact2'),b);act(s,p('seal-pact','pact2'));act(s,p('contribute-resonance','pact2'),b);act(s,p('contribute-resonance','pact2'));act(s,use2);for(let j=2;j<=12;j++)openOnce(s,'chamber-'+j);learn(s,'specificity');refill(s);refill(s,b);return s;}
function readyVII(s){readyVI(s);act(s,amend('propose-amendment'));act(s,amend('accept-amendment'),b);act(s,amend('seal-amendment'));learn(s,'coordination');refill(s);refill(s,b);return s;}
function readyVIII(s){readyVII(s);act(s,auth(),b);act(s,s.targets.cooperative);learn(s,'projection');refill(s);refill(s,b);s.actors.spirit.location='hill';return s;}
function readyIX(s){readyVIII(s);act(s,auth('projection','project-spirit','hill'),b);act(s,s.targets.projection);learn(s,'embodiment');refill(s);s.actors.spirit.location='grove';refill(s,b);s.actors.spirit.location='hill';s.actors.spirit.knowledge.push('fact-route');return s;}
function getPlan(s,target,who=a,key){return prepareCovenant(s,{actorId:who,targetId:key},target);}
const embody={...t('embody-spirit',{subject:'pact2',route:'route'}),location:'hill'};

import {withAdvancedCovenant} from './covenant-advanced.mjs';
const transform=p('transform-spirit','pact2'),integrate=p('integrate-spirit','pact2');
const network=k=>t(k,{subject:'chorus'}),permit=t('authorize-network',{subject:'chorus',target:'chorusUse'});
function cosmic(){const s=ext();s.actors.fire={location:'grove',mana:100000,knowledge:['fact-fire','fact-pact3','fact-chorus'],living:{health:{hp:100,maxHp:100,injuries:[]}}};
 s.world.entities.fire={kind:'spirit',links:[{kind:'actor',id:'fire'}]};s.world.entities.pact3={kind:'covenant'};s.world.entities.chorus={kind:'covenant'};
 s.world.facts['fact-fire']={entityId:'fire',kind:'fact'};s.world.facts['fact-pact3']={entityId:'pact3',kind:'fact'};s.world.facts['fact-chorus']={entityId:'chorus',kind:'fact'};
 s.actors.a.knowledge.push('fact-fire','fact-pact3','fact-chorus');s.actors.spirit.knowledge.push('fact-chorus');
 registerCovenant(s,{covenantEnroll:{fire:{law:'cv',talent:{group:'fire',disciplines:['covenant'],profile:'F'}}},spirits:{fire:{fact:'fact-fire',axis:2,nature:'fire'}},covenantPacts:{pact3:{law:'cv',initiator:a,spirit:'fire',fact:'fact-pact3',duration:3600,terms:{initiator:2,spirit:2}}},covenantNetworks:{chorus:{law:'cv',owner:a,pacts:['pact2','pact3'],fact:'fact-chorus',location:'grove'}}});
 s.targets.chorusUse={...use2,context:{...use2.context},covenantUse:{law:'cv',network:'chorus',mode:'network'}};s.targets.fireUse={...use2,context:{...use2.context},covenantUse:{law:'cv',pact:'pact3'}};validateCovenant(s);return s;}
function readyX(s){readyIX(s);act(s,embody,b);refill(s,b);act(s,auth('embodiment'),b);act(s,embodiment);learn(s,'transformation');refill(s);refill(s,b);return s;}
function readyXI(s){readyX(s);act(s,transform,b);act(s,integrate);learn(s,'network');refill(s);refill(s,b);act(s,p('perceive-spirit','fire'),'fire');refill(s,'fire');act(s,p('offer-attunement',a),'fire');act(s,p('accept-attunement','fire'));act(s,p('offer-pact','pact3'));act(s,p('accept-pact','pact3'),'fire');act(s,p('seal-pact','pact3'));act(s,p('contribute-resonance','pact3'),'fire');act(s,p('contribute-resonance','pact3'));act(s,s.targets.fireUse);refill(s);refill(s,b);refill(s,'fire');return s;}
function readyXII(s){readyXI(s);act(s,network('join-network'),b);act(s,network('join-network'),'fire');act(s,network('form-network'));learn(s,'integration');refill(s);refill(s,b);refill(s,'fire');return s;}
const state=s=>s.covenantNetworks.chorus.state;

import {withApexCovenant,validateCovenantFields,covenantField,sovereignConsentRelevant} from './covenant-apex.mjs';
import {registerWorldScopes,scopeLeaves,validateWorldScopes} from './world-scope.mjs';
const fieldAction=(kind,subject)=>t(kind,{network:'chorus',subject,seconds:12});
const region=fieldAction('assert-spirit-domain','r1'),world=fieldAction('manifest-world-covenant','w1'),realm=fieldAction('manifest-realm-covenant','realm'),unmake=fieldAction('unmake-resonance','realm'),unmakeWorld=fieldAction('unmake-resonance','w1');
const permitA=target=>t('authorize-sovereignty',{network:'chorus',target});
function universe(){const s=cosmic(),worldScopes={},biospheres={};
 for(const [id,kind,parent,locations] of [['realm','realm'],['w1','world','realm'],['w2','world','realm'],['r1','region','w1',['grove']],['r2','region','w1',['hill']],['r3','region','w2',['far']]]){
 const fact='fact-'+id;s.world.entities[id]={kind};s.world.facts[fact]={entityId:id,kind:'fact'};worldScopes[id]={kind,fact,resistance:0,...(parent?{parent}:{}),...(locations?{locations}:{})};if(kind==='region')biospheres[id]={capacity:1000000000000,populations:{}};for(const actor of Object.values(s.actors))actor.knowledge.push(fact);}
 registerWorldScopes(s,{worldScopes,biospheres});Object.assign(s.targets,{region,world,realm,unmake,unmakeWorld});validateCovenant(s);return s;}
function readyXIII(s){readyXII(s);act(s,permit,b);act(s,permit,'fire');act(s,s.targets.chorusUse);learn(s,'sovereignty');refill(s);refill(s,b);refill(s,'fire');return s;}
function approve(s,key){refill(s,b);refill(s,'fire');act(s,permitA(key),b);act(s,permitA(key),'fire');}
function readyXIV(s){readyXIII(s);approve(s,'region');act(s,region);learn(s,'world-manifestation');refill(s);return s;}
function readyXV(s){readyXIV(s);approve(s,'world');act(s,world);open(s,'sovereignty');learn(s,'realm-manifestation');refill(s);return s;}
function full(s){readyXV(s);approve(s,'realm');act(s,realm);refill(s);return s;}
test('apex opt-in; shared hierarchy rather than duplicate scope map',()=>{const s=universe();assert.equal(v(s).grade.implementedThrough,15);assert.deepEqual(scopeLeaves(s,'realm'),['r1','r2','r3']);assert.throws(()=>withApexCovenant(s.covenantLaws.cv),/builder/);s.covenantLaws.cv.maxGrade=12;assert.throws(()=>validateCovenantTarget(s,region),/invalid apex Covenant target/);});
test('regional sovereignty requires independent exact scope permission and paid successful manifestation',()=>{const s=readyXIII(universe());assert.equal(plan(s,region).reason,'covenant-capability');assert.equal(plan(s,permitA('region')).reason,'covenant-capability');act(s,permitA('region'),b);assert.equal(getPlan(s,region,a,'region').reason,'covenant-capability');act(s,permitA('region'),'fire');assert.equal(getPlan(s,region,a,'world').reason,'covenant-capability');const before=m(s).cru;act(s,region,a,false);assert.equal(m(s).cru,before-36);assert.equal(s.covenantFields,undefined);assert.equal(s.covenantSovereignPermissions.chorus,undefined);assert.equal(v(s).grade.number,12);refill(s);approve(s,'region');act(s,region);assert.equal(v(s).grade.number,13);assert.equal(covenantField(s,'grove').mode,'resonant');assert.equal(covenantField(s,'hill'),undefined);});
test('resonant field changes actual charge generation including lower-grade spirits',()=>{const s=readyXIV(universe());m(s,b).cru=0;m(s,'fire').cru=0;assert.equal(plan(s,t('resonate',{amount:2}),b).gain,16);assert.equal(plan(s,t('resonate',{amount:2}),'fire').gain,12);act(s,t('resonate',{amount:2}),'fire');assert.equal(m(s,'fire').cru,12);});
test('world manifestation modifies exactly regional descendants and retains actors and ecology',()=>{const s=readyXIV(universe());approve(s,'world');const actors=JSON.stringify(s.actors),bio=JSON.stringify(s.biospheres);const result=act(s,world);assert.equal(v(s).grade.number,14);assert.deepEqual(result.fieldEffect.regions,['r1','r2']);assert.equal(covenantField(s,'hill').scope,'w1');assert.equal(covenantField(s,'far'),undefined);assert.equal(JSON.stringify(s.biospheres),bio);const after=JSON.parse(actors);after.a.mana-=28;assert.deepEqual(s.actors,after);});
test('realm manifestation requires all 538 positions, prior world and multiple nonempty scope branches',()=>{const s=readyXV(universe());assert.equal(m(s).open.length,538);approve(s,'realm');const before=m(s).cru;act(s,realm,a,false);assert.equal(v(s).grade.number,14);assert.equal(m(s).cru,before-58);assert.equal(covenantField(s,'far'),undefined);refill(s);approve(s,'realm');act(s,realm);assert.equal(v(s).grade.number,15);assert.equal(covenantField(s,'far').mode,'resonant');assert.equal(v(s).grade.next,null);});
test('world unmaking at XIV cannot reach realm, suppresses only selected world',()=>{const s=readyXV(universe());approve(s,'unmake');assert.equal(getPlan(s,unmake,a,'unmake').reason,'covenant-capability');act(s,t('revoke-sovereignty',{network:'chorus'}),b);act(s,t('revoke-sovereignty',{network:'chorus'}),'fire');approve(s,'unmakeWorld');act(s,unmakeWorld);assert.equal(covenantField(s,'grove').mode,'silent');assert.equal(covenantField(s,'hill').mode,'silent');assert.equal(covenantField(s,'far'),undefined);});
test('realm unmaking has persistent actual gameplay impact without killing spirits, contracts or ecology',()=>{const s=full(universe());approve(s,'unmake');const spirit=JSON.stringify(s.actors.spirit),pacts=JSON.stringify(s.covenantPacts),bio=JSON.stringify(s.biospheres);act(s,unmake);assert.equal(v(s).grade.number,15);for(const loc of ['grove','hill','far'])assert.equal(covenantField(s,loc).mode,'silent');m(s,'fire').cru=0;assert.equal(plan(s,t('resonate',{amount:4}),'fire').gain,4);assert.equal(getPlan(s,s.targets.chorusUse,a,'chorusUse').reason,'covenant-silence');assert.equal(JSON.stringify(s.actors.spirit),spirit);assert.equal(JSON.stringify(s.covenantPacts),pacts);assert.equal(JSON.stringify(s.biospheres),bio);act(s,network('leave-network'),b);assert.equal(covenantField(s,'far').mode,'silent');});
test('fresh independently authorised recovery can restore a single silent region without restoring entire realm',()=>{const s=full(universe());approve(s,'unmake');act(s,unmake);refill(s);approve(s,'region');act(s,region);assert.equal(covenantField(s,'grove').mode,'resonant');assert.equal(covenantField(s,'far').mode,'silent');assert.equal(v(s).grade.number,15);});
test('permissions expire, can be revoked or invalidated by membership departure',()=>{const s=readyXIII(universe());approve(s,'region');act(s,t('revoke-sovereignty',{network:'chorus'}),b);assert.equal(getPlan(s,region,a,'region').reason,'covenant-capability');refill(s,b);act(s,permitA('region'),b);const until=s.covenantSovereignPermissions.chorus.pact3.until;s.time=until;assert.equal(getPlan(s,region,a,'region').reason,'covenant-capability');act(s,network('leave-network'),'fire');assert.equal(s.covenantSovereignPermissions.chorus,undefined);});
test('all fifteen grades earned and historical proof cannot reference wrong scope kind',()=>{const s=full(universe());assert.deepEqual(m(s).proofs.slice(-3),['sovereignty','world-manifestation','realm-manifestation']);assert.equal(m(s).open.length,538);m(s).realmManifestation='w1';assert.throws(()=>validateCovenant(s),/invalid Covenant actor/);});

test('rival live sovereign authority increases contest difficulty; failure preserves all fields and consumes only initiating permissions',()=>{const s=readyXIV(universe()),o=readyXIV(universe());const ids=['a','spirit','fire','pact','pact2','pact3','chorus','fact-pact','fact-pact2','fact-pact3','fact-chorus','fact-fire','fact-spirit','fact-song','fact-private'],mapping=Object.fromEntries(ids.map(k=>[k,'other-'+k]));const rename=x=>typeof x==='string'?(mapping[x]??x):Array.isArray(x)?x.map(rename):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,v])=>[k,rename(v)])):x;const merge=(dst,src)=>{for(const [k,v] of Object.entries(src))dst[mapping[k]??k]=rename(v);};
 for(const k of ['actors','covenant','spirits','covenantPacts','covenantNetworks'])merge(s[k],o[k]);for(const [k,x] of Object.entries(o.world.entities))if(mapping[k])s.world.entities[mapping[k]]=rename(x);for(const [k,x] of Object.entries(o.world.facts))if(mapping[k])s.world.facts[mapping[k]]=rename(x);
 s.covenantNetworks['other-chorus'].state.joined={'other-pact2':true,'other-pact3':true};s.covenantFields.r1=rename(o.covenantFields.r1);validateCovenant(s);
 approve(s,'world');const pp=getPlan(s,world,a,'world');assert.equal(pp.action.dc,18);assert.deepEqual(pp.fieldEffect.rivals,['other-a']);const before=JSON.stringify(s.covenantFields),cru=m(s,'other-spirit').cru;act(s,world,a,false);assert.equal(JSON.stringify(s.covenantFields),before);assert.equal(m(s,'other-spirit').cru,cru);assert.equal(s.covenantSovereignPermissions.chorus,undefined);
 refill(s);approve(s,'world');s.actors['other-fire'].location='hill';assert.equal(getPlan(s,world,a,'world').action.dc,12);s.actors['other-fire'].location='grove';act(s,world);assert.equal(s.covenantFields.r1.owner,'a');assert.equal(v(s,'other-a').grade.number,13);});
test('invalid field, forged permission target and unregistered target are rejected',()=>{const s=readyXIV(universe());approve(s,'world');assert.equal(getPlan(s,{...world},a,'world').reason,'covenant-capability');s.covenantSovereignPermissions.chorus.pact2.target='chorusUse';assert.throws(()=>validateCovenantFields(s),/invalid sovereign permission/);delete s.covenantSovereignPermissions.chorus;s.covenantFields.r1.scope='w2';assert.throws(()=>validateCovenantFields(s),/invalid Covenant field/);});

test('autonomous scope consent considers upcoming proofs without repeatedly overwriting an established field',()=>{
 const s=readyXIII(universe());
 assert.equal(sovereignConsentRelevant(s,permitA('region')),true);
 assert.equal(sovereignConsentRelevant(s,permitA('world')),false);
 assert.equal(sovereignConsentRelevant(s,permitA('realm')),false);
 approve(s,'region');act(s,region);
 assert.equal(sovereignConsentRelevant(s,permitA('region')),false);
 assert.equal(sovereignConsentRelevant(s,permitA('world')),false);
 learn(s,'world-manifestation');
 assert.equal(sovereignConsentRelevant(s,permitA('world')),true);
 refill(s);approve(s,'world');act(s,world);
 assert.equal(sovereignConsentRelevant(s,permitA('region')),false);
 assert.equal(sovereignConsentRelevant(s,permitA('world')),false);
 assert.equal(sovereignConsentRelevant(s,permitA('realm')),false);
 open(s,'sovereignty');learn(s,'realm-manifestation');
 assert.equal(sovereignConsentRelevant(s,permitA('realm')),true);
});


test('earned Covenant sovereignty defends the owner through paid personal resonance without spending another spirit or committed action',async()=>{
 const {protectCovenantExposure,covenantProtectionCapacity}=await import('./covenant-apex.mjs');
 const {localAuthorities,domainContest}=await import('./combat-domains.mjs');
 const s=full(universe());s.embodiedAscension=true;const hit={onSuccess:{damage:100,damageKind:'spiritual'}},scene={location:'grove',combatImpact:true};
 const before=m(s).cru,stress=m(s).strain,peers=structuredClone([m(s,b),m(s,'fire'),s.covenantNetworks,s.covenantPacts,s.covenantSovereignPermissions]);
 const snapshot=JSON.stringify(s);assert.ok(covenantProtectionCapacity(s,a,'spiritual')>=6);assert.equal(covenantProtectionCapacity(s,a,'magical'),0);assert.equal(covenantProtectionCapacity(s,b,'spiritual'),0);assert.equal(JSON.stringify(s),snapshot);
 const fields=localAuthorities(s,a,'grove',1,'spiritual');
 const field=fields.find(x=>x.system==='covenant');assert.ok(field?.strength>0&&field.strength<=6);
 assert.equal(localAuthorities(s,a,'grove',1,'magical').some(x=>x.system==='covenant'),false);
 assert.equal(localAuthorities(s,b,'grove',1,'spiritual').some(x=>x.system==='covenant'),false);
 const attack={location:'grove',combat:{damageKind:'spiritual'}};
 assert.equal(domainContest(s,b,a,attack,1,null,false).adjustment,field.strength);
 assert.equal(domainContest(s,a,b,attack,1,{system:'covenant'},true).adjustment,-field.strength);
 assert.equal(domainContest(s,a,b,attack,1,{system:'soul'},true),null);
 const expiry=Math.min(...Object.values(s.covenantPacts).filter(p=>p.state?.channeled).map(p=>p.state.until));
 assert.equal(localAuthorities(s,a,'grove',expiry-s.time+1,'spiritual').some(x=>x.system==='covenant'),false);
 assert.equal(JSON.stringify(s),snapshot);
 assert.equal(protectCovenantExposure(s,b,scene,hit,true).report,undefined);
 const reserved={...scene,committedContactCRU:before-3,committedContactCovenantStrain:s.covenantLaws.cv.maxStrain-stress-1};
 const out=protectCovenantExposure(s,a,reserved,hit,true);assert.equal(out.report.absorbed,6);assert.equal(out.report.cruSpent,3);assert.equal(out.plan.onSuccess.damage,94);assert.equal(m(s).cru,before-3);assert.equal(m(s).strain,stress+1);
 assert.deepEqual([m(s,b),m(s,'fire'),s.covenantNetworks,s.covenantPacts,s.covenantSovereignPermissions],peers);
 const empty=structuredClone(s);empty.covenant.a.cru=0;assert.equal(covenantProtectionCapacity(empty,a,'spiritual'),0);assert.equal(localAuthorities(empty,a,'grove',1,'spiritual').some(x=>x.system==='covenant'),false);assert.equal(protectCovenantExposure(empty,a,scene,hit,true).report,undefined);
 const separated=structuredClone(s);separated.actors.fire.location='hill';assert.equal(covenantProtectionCapacity(separated,a,'spiritual'),0);assert.equal(localAuthorities(separated,a,'grove',1,'spiritual').some(x=>x.system==='covenant'),false);assert.equal(protectCovenantExposure(separated,a,scene,hit,true).report,undefined);
 const silent=structuredClone(s);silent.covenantFields.r1.mode='silent';assert.equal(localAuthorities(silent,a,'grove',1,'spiritual').some(x=>x.system==='covenant'),false);assert.equal(protectCovenantExposure(silent,a,scene,hit,true).report,undefined);
 assert.equal(protectCovenantExposure(s,a,scene,{onSuccess:{damage:100,damageKind:'magical'}},true).report,undefined);validateCovenant(s);
});

test('a jointly authorized sanctuary field shelters others through actual owner-paid resonance',async()=>{
 const {protectCovenantExposure}=await import('./covenant-apex.mjs');const s=readyXIV(universe());s.embodiedAscension=true;refill(s);
 const x=s.targets.shelter={...region,covenant:{...region.covenant,shelter:true}};
 act(s,permitA('shelter'),b);assert.equal(getPlan(s,x,a,'shelter').reason,'covenant-capability');refill(s,'fire');act(s,permitA('shelter'),'fire');act(s,x);refill(s);
 assert.equal(s.covenantFields.r1.shelter,true);assert.equal(v(s).grade.number,13);const before=m(s).cru,spirit=m(s,b).cru;
 const physical={onSuccess:{damage:12,damageKind:'spiritual'}},t={location:'grove',combatImpact:true};
 const r=protectCovenantExposure(s,b,t,physical,true);assert.equal(r.report.protector,a);assert.ok(r.report.absorbed>0);assert.equal(m(s).cru,before-r.report.cruSpent);assert.equal(m(s,b).cru,spirit);
 const ordinary=structuredClone(s);delete ordinary.covenantFields.r1.shelter;assert.equal(protectCovenantExposure(ordinary,b,t,physical,true).report,undefined);
 const departed=structuredClone(s);departed.actors.fire.location='hill';assert.equal(protectCovenantExposure(departed,b,t,physical,true).report,undefined);validateCovenant(s);
});

test('a jointly authorised personal spirit procession opens a finite temporary crossing without completing the physical obstruction',async()=>{
 const {withCovenantRefinement}=await import('./covenant-refinement.mjs');
 const {prepareCovenantPassage,consumeCovenantPassage,covenantManifestationPresence}=await import('./covenant-apex.mjs');
 const {prepareTravel}=await import('./travel-law.mjs');
 const {withCovenantIdentity,enrollCovenantIdentity}=await import('./covenant-identity.mjs');
 const s=readyXIV(universe());s.embodiedAscension=true;s.covenantLaws.cv=withCovenantRefinement(withCovenantIdentity(s.covenantLaws.cv));for(const who of Object.keys(s.covenant))enrollCovenantIdentity(s,who,s.covenantLaws.cv,{});
 // The existing route and obstruction remain real shared world state.
 s.worldScopes.r1.locations.push('ford');s.targets.rubble={location:'grove',progress:0,context:{actorId:a,description:'Clear the ruined crossing',dc:1,cost:1,seconds:4,uses:1,requiresKnowledge:[],successFacts:[]}};
 s.targets.ford={location:'grove',progress:0,travel:{to:'ford',seconds:8,cost:2,knowledge:'fact-r1',requires:['walk'],requiresCompletion:'rubble'}};
 s.worldScopes.r1.locations.push('bridge');s.targets.bridge={...structuredClone(s.targets.ford),travel:{...s.targets.ford.travel,to:'bridge'}};
 const expression={name:'Procession of the Firebird',appearance:'Fire-feathered palanquins borne by a wind spirit',route:'ford',applications:[{name:'Windborne Bridge',route:'bridge'}],ward:'magical'};
 s.targets.procession={...region,covenant:{...region.covenant,expression}};validateCovenant(s);
 assert.equal(prepareTravel(s.actors.a,s.targets.ford,s).reason,'route-obstructed');assert.equal(prepareCovenantPassage(s,a,'ford',s.targets.ford),null);
 refill(s);refill(s,b);refill(s,'fire');act(s,permitA('procession'),b);assert.equal(getPlan(s,s.targets.procession,a,'procession').reason,'covenant-capability');act(s,permitA('procession'),'fire');act(s,t('revoke-sovereignty',{network:'chorus'}),'fire');assert.equal(getPlan(s,s.targets.procession,a,'procession').reason,'covenant-capability');refill(s,'fire');act(s,permitA('procession'),'fire');
 const before=m(s).cru,result=act(s,s.targets.procession);assert.ok(result.fieldEffect.passage);assert.ok(m(s).cru<before);assert.equal(covenantField(s,'grove').passage.remaining,2);assert.equal(covenantManifestationPresence(s,a).control,2);assert.equal(covenantManifestationPresence(s,a).ward,'magical');const {covenantProtectionCapacity,protectCovenantExposure}=await import('./covenant-apex.mjs');assert.ok(covenantProtectionCapacity(s,a,'magical')>0);assert.equal(covenantProtectionCapacity(s,a,'kinetic'),0);const defended=structuredClone(s),incoming={location:'grove',combatImpact:true},harm={onSuccess:{damage:1,damageKind:'magical'}};const reserve=m(defended).cru,shield=protectCovenantExposure(defended,a,incoming,harm,true);assert.equal(shield.report.absorbed,1);assert.ok(m(defended).cru<reserve);assert.equal(defended.covenantFields.r1.passage.remaining,2);assert.equal(s.covenantSovereignPermissions.chorus,undefined);
 const ready=prepareCovenantPassage(s,a,'ford',s.targets.ford);assert.equal(ready.to,'ford');assert.equal(ready.action.seconds,8);assert.equal(ready.action.cost,2);
 const withdrawn=structuredClone(s);act(withdrawn,network('leave-network'),b);assert.equal(prepareCovenantPassage(withdrawn,a,'ford',withdrawn.targets.ford),null);assert.equal(covenantManifestationPresence(withdrawn,a),null);assert.equal(covenantProtectionCapacity(withdrawn,a,'magical'),0);
 const unknown=structuredClone(s);unknown.actors.a.knowledge=unknown.actors.a.knowledge.filter(x=>x!=='fact-r1');assert.equal(prepareCovenantPassage(unknown,a,'ford',unknown.targets.ford),null);
 const wounded=structuredClone(s);wounded.actors.a.living.health.injuries=[{blocks:['walk']}];assert.equal(prepareCovenantPassage(wounded,a,'ford',wounded.targets.ford),null);
 const expiry=structuredClone(s);expiry.time=expiry.covenantFields.r1.passage.until;assert.equal(prepareCovenantPassage(expiry,a,'ford',expiry.targets.ford),null);
 assert.equal(consumeCovenantPassage(s,ready.covenantPassage).remaining,1);assert.equal(covenantManifestationPresence(s,a).control,4);const next=prepareCovenantPassage(s,a,'bridge',s.targets.bridge);assert.equal(next.to,'bridge');assert.equal(next.covenantPassage.name,'Windborne Bridge');assert.equal(consumeCovenantPassage(s,next.covenantPassage).remaining,0);assert.equal(covenantManifestationPresence(s,a),null);assert.equal(prepareCovenantPassage(s,a,'ford',s.targets.ford),null);assert.equal(s.targets.rubble.progress,0);validateCovenant(s);
 assert.deepEqual(m(s).personalProcessions.procession,{crossings:2,routes:{ford:1,bridge:1}});
 assert.equal(v(s).personalProcessions.find(x=>x.mission==='procession').active,false);
 // A mature founding Procession can negotiate a genuinely new route.
 // Its specific revision must be approved by every independent spirit.
 {
  const branch=structuredClone(s);
  branch.worldScopes.r1.locations.push('cliff');
  branch.targets.cliff={...structuredClone(branch.targets.ford),travel:{...branch.targets.ford.travel,to:'cliff'}};
  const expanded={...expression,applications:[...expression.applications,{name:'Feather Stair',route:'cliff'}]};
  branch.targets.expanded={...region,covenant:{...region.covenant,foundation:'procession',expression:expanded}};
  validateCovenantTarget(branch,branch.targets.expanded);validateCovenant(branch);
  const malformed={...branch.targets.expanded,covenant:{...branch.targets.expanded.covenant,expression:{...expanded,appearance:'A different manifestation'}}};
  assert.throws(()=>validateCovenantTarget(branch,malformed),/invalid apex Covenant target/);
  assert.equal(prepareCovenantPassage(branch,a,'cliff',branch.targets.cliff),null);
  assert.equal(sovereignConsentRelevant(branch,permitA('expanded')),true);
  const unlearned=structuredClone(branch);delete unlearned.covenantFields.r1.passage;delete m(unlearned).personalProcessions;
  assert.equal(sovereignConsentRelevant(unlearned,permitA('expanded')),false);
  refill(branch);refill(branch,b);refill(branch,'fire');
  act(branch,permitA('expanded'),b);assert.equal(getPlan(branch,branch.targets.expanded,a,'expanded').reason,'covenant-capability');
  act(branch,permitA('expanded'),'fire');
  const readyExpansion=getPlan(branch,branch.targets.expanded,a,'expanded');assert.ok(!readyExpansion.reason,JSON.stringify(readyExpansion));
  const charge=m(branch).cru;act(branch,branch.targets.expanded);
  assert.equal(m(branch).cru,charge-readyExpansion.cru);
  assert.deepEqual(m(branch).personalProcessions.procession,{crossings:2,routes:{ford:1,bridge:1},designs:['expanded']});
  assert.equal(m(branch).personalProcessions.expanded,undefined);
  assert.equal(covenantField(branch,'grove').passage.remaining,2);assert.equal(covenantManifestationPresence(branch,a).control,4);
  const path=prepareCovenantPassage(branch,a,'cliff',branch.targets.cliff);assert.equal(path.to,'cliff');assert.equal(path.covenantPassage.name,'Feather Stair');
  const crossing=consumeCovenantPassage(branch,path.covenantPassage);assert.equal(crossing.manifestation,'procession');assert.equal(crossing.approvedDesign,'expanded');assert.equal(crossing.routeDemonstrations,1);
  assert.deepEqual(m(branch).personalProcessions.procession,{crossings:3,routes:{ford:1,bridge:1,cliff:1},designs:['expanded']});
  const known=v(branch).personalProcessions.find(x=>x.mission==='procession');assert.ok(known.active);assert.equal(known.approvedDesigns[0].applications[1].name,'Feather Stair');
  const corrupt=structuredClone(branch);delete m(corrupt).personalProcessions.procession.designs;assert.throws(()=>validateCovenant(corrupt),/invalid Covenant/);
  const second=prepareCovenantPassage(branch,a,'ford',branch.targets.ford);consumeCovenantPassage(branch,second.covenantPassage);
  refill(branch);approve(branch,'procession');act(branch,branch.targets.procession);
  assert.equal(prepareCovenantPassage(branch,a,'cliff',branch.targets.cliff),null);assert.equal(m(branch).personalProcessions.procession.routes.cliff,1);
  assert.equal(covenantField(branch,'grove').passage.crossings,4);validateCovenant(branch);
 }
 const alternative={...expression,name:'Procession of the Silver Heron',appearance:'Silver wings around a lantern'};
 s.targets.heron={...region,covenant:{...region.covenant,expression:alternative}};validateCovenant(s);
 refill(s);refill(s,b);refill(s,'fire');act(s,permitA('heron'),b);act(s,permitA('heron'),'fire');act(s,s.targets.heron);
 assert.equal(covenantField(s,'grove').passage.crossings,0);assert.equal(covenantManifestationPresence(s,a).control,2);
 assert.deepEqual(m(s).personalProcessions.procession,{crossings:2,routes:{ford:1,bridge:1}});
 assert.deepEqual(m(s).personalProcessions.heron,{crossings:0,routes:{}});
 const withoutConsent=getPlan(s,s.targets.procession,a,'procession');assert.equal(withoutConsent.reason,'covenant-capability');
 const alternateUse=prepareCovenantPassage(s,a,'ford',s.targets.ford);consumeCovenantPassage(s,alternateUse.covenantPassage);consumeCovenantPassage(s,prepareCovenantPassage(s,a,'bridge',s.targets.bridge).covenantPassage);
 refill(s);refill(s,b);refill(s,'fire');act(s,permitA('procession'),b);act(s,permitA('procession'),'fire');act(s,s.targets.procession);
 assert.equal(covenantField(s,'grove').passage.remaining,2);assert.equal(covenantField(s,'grove').passage.crossings,2);assert.equal(covenantManifestationPresence(s,a).control,4);
 assert.equal(v(s).personalProcessions.find(x=>x.mission==='heron').active,false);assert.equal(v(s).personalProcessions.find(x=>x.mission==='procession').active,true);
 const malformed=structuredClone(s);m(malformed).personalProcessions.procession.routes.fake=1;assert.throws(()=>validateCovenant(malformed),/invalid Covenant actor/);
 validateCovenant(s);
});
