import {test} from 'node:test';
import {divineTrainingAction,divineCooperationActions} from './starting-world-divine.mjs';
import {firmamentTrainingOptions} from './godhood.mjs';
import assert from 'node:assert/strict';
import {candidateGodhoodLaw,withMiddleGodhood,withAdvancedGodhood,withApexGodhood,divineRanks,divineReferenceDEU,firmamentCounts,firmamentPositions,registerGodhood,validateGodhood,validateGodhoodTarget,prepareGodhood,applyGodhood,godhoodView} from './godhood.mjs';
const a='god',b='custodian',c='rival';
function setup(profile='F'){const actor=(knowledge=[])=>({location:'realm',mana:1000,knowledge,living:{health:{hp:100,maxHp:100,injuries:[]}}});const s={time:0,rng:1234,actors:{god:actor(['spring-fact','domain-fact']),rival:actor(['spring-fact','domain-fact']),custodian:actor(['domain-fact']),other:actor()},divinities:{god:{dp:75},rival:{dp:20}},targets:{},world:{facts:{'spring-fact':{kind:'fact',entityId:'spring'},'domain-fact':{kind:'fact',entityId:'hearth'}}}};registerGodhood(s,{divineFirmamentLaws:{firm:withApexGodhood(withAdvancedGodhood(withMiddleGodhood(candidateGodhoodLaw())))},divineFirmamentEnroll:{god:{law:'firm',talent:{group:'divine',disciplines:['godhood'],profile}},rival:{law:'firm',talent:{group:'divine',disciplines:['godhood'],profile:'F'}}},divineEssenceSources:{spring:{law:'firm',location:'realm',fact:'spring-fact',capacity:10000000000000}},divineDomains:{hearth:{law:'firm',location:'realm',fact:'domain-fact',concept:'hearth',custodian:b}}});validateGodhood(s);return s;}
const t=(kind,extra={},location='realm')=>({location,progress:0,godhood:{law:'firm',kind,seconds:3,dc:12,...extra}});
const gather=(amount=10000000000)=>t('draw-essence',{subject:'spring',amount}),open=subject=>t('open-position',{subject}),petition=t('petition-domain',{subject:'hearth'}),accept=(claimant=a,kind='acknowledge-domain')=>t(kind,{subject:'hearth',claimant}),anchor=t('anchor-existence',{subject:'hearth'});
const use=(actorId=a,mode='domain')=>({location:'realm',progress:0,context:{actorId,description:'Demonstrate a bounded hearth capability',dc:12,seconds:5,cost:2,uses:1,requiresKnowledge:['domain-fact'],successFacts:[]},godhoodUse:{law:'firm',domain:'hearth',mode}});
const m=(s,who=a)=>s.divineFirmaments[who],r=(s,who=a)=>m(s,who).proofs.length,stock=s=>s.divineEssenceSources.spring.remaining,plan=(s,x,who=a)=>prepareGodhood(s,{actorId:who,targetId:Object.keys(s.targets).find(k=>s.targets[k]===x)},x);
function act(s,x,who=a,success=true){validateGodhoodTarget(s,x);const p=plan(s,x,who);assert.equal(p.reason,undefined,JSON.stringify({p,x,who}));assert.ok(s.actors[who].mana>=p.action.cost);s.actors[who].mana-=p.action.cost;s.time+=p.action.seconds;const result=applyGodhood(s,{actorId:who,targetId:Object.keys(s.targets).find(k=>s.targets[k]===x)},p,success);validateGodhood(s);return result;}
function fill(s,who=a){const cap=godhoodView(s,who).godhood.essence.capacity;while(m(s,who).deu<cap)act(s,gather(),who);}
const one=['axis-identity','axis-essence','channel-1','channel-2','node-1','node-2','essence-1'],two=['axis-domain','facet-1','channel-3','node-3'],three=['axis-anchoring','channel-4','node-4','interface-1','anchor-1'];
function spark(s=setup(),who=a){fill(s,who);act(s,t('ignite-spark'),who);return s;}
function nascent(s=setup(),who=a){spark(s,who);for(const k of one)act(s,open(k),who);act(s,t('stabilize-circulation'),who);fill(s,who);return s;}
function acknowledged(s=setup(),who=a){nascent(s,who);for(const k of two)act(s,open(k),who);act(s,petition,who);act(s,accept(who),b);return s;}
function lesser(s=setup(),who=a){acknowledged(s,who);act(s,use(who),who);fill(s,who);return s;}
function established(s=setup()){lesser(s);for(const k of three)act(s,open(k));act(s,anchor);return s;}
import {middlePositions} from './godhood-middle.mjs';
const steps=(s,n,who=a)=>{for(const [k,v] of Object.entries(middlePositions))if(v[0]===n)act(s,open(k),who);};
const op=(kind,key='hearth',extra={})=>t(kind,{subject:key,...extra});
const context=(s,mode,who=a,key='hearth',extra={})=>s.targets[mode+'-'+who]={...use(who,mode),godhoodUse:{law:'firm',domain:key,mode,...extra}};
function fourth(s=setup(),who=a,key='hearth'){nascent(s,who);for(const k of two)act(s,open(k),who);act(s,op('petition-domain',key),who);act(s,op('acknowledge-domain',key,{claimant:who}),b);act(s,{...use(who),godhoodUse:{law:'firm',domain:key,mode:'domain'}},who);fill(s,who);for(const k of three)act(s,open(k),who);act(s,op('anchor-existence',key),who);return s;}
function fifth(s=setup(),who=a,key='hearth'){fourth(s,who,key);fill(s,who);steps(s,4,who);act(s,op('form-reservoir',key),who);act(s,op('deposit-domain',key,{amount:100000}),who);act(s,op('withdraw-domain',key,{amount:20000}),who);return s;}
function sixth(s=setup(),who=a,key='hearth'){fifth(s,who,key);fill(s,who);steps(s,5,who);act(s,context(s,'authority',who,key),who);return s;}
function seventh(s=setup(),who=a,key='hearth'){sixth(s,who,key);fill(s,who);steps(s,6,who);act(s,op('manifest-authority',key),who);return s;}
function rivals(){const s=setup();s.world.facts['rival-fact']={kind:'fact',entityId:'rival-hearth'};for(const who of [a,b,c])s.actors[who].knowledge.push('rival-fact');registerGodhood(s,{divineDomains:{'rival-hearth':{law:'firm',location:'realm',fact:'rival-fact',concept:'hearth',custodian:b}}});seventh(s,a);steps(s,7);act(s,op('dismiss-authority'));seventh(s,c,'rival-hearth');act(s,op('manifest-authority'));return s;}
function delegated(s=seventh()){s.actors.other.knowledge.push('domain-fact');const x=context(s,'delegated','other','hearth',{source:a});act(s,op('offer-delegation','hearth',{mission:'delegated-other'}));return {s,x};}
const acceptGrant=op('accept-delegation','hearth',{mission:'delegated-other'}),declineGrant=op('decline-delegation','hearth',{mission:'delegated-other'});
import {advancedPositions} from './godhood-advanced.mjs';
const advancedSteps=(s,n)=>{for(const [k,v] of Object.entries(advancedPositions))if(v[0]===n)act(s,open(k),a);};
const at=(kind,extra={})=>t(kind,{subject:'outpost',...extra},'hill');
const feat=(s,mode,who=a,extra={})=>s.targets[mode+'-'+who]={...use(who,mode),location:'hill',godhoodUse:{law:'firm',domain:'outpost',mode,...extra},context:{...use(who,mode).context,requiresKnowledge:['outpost-fact']}};
function eighth(){const s=rivals();act(s,s.targets.contest=op('oppose-manifestation','hearth',{rival:c}));return s;}
function outpost(s=eighth()){s.world.facts['outpost-fact']={kind:'fact',entityId:'outpost'};for(const who of [a,b,c,'other'])s.actors[who].knowledge.push('outpost-fact');registerGodhood(s,{divineDomains:{outpost:{law:'firm',location:'hill',fact:'outpost-fact',concept:'hearth',custodian:b}}});fill(s);advancedSteps(s,8);s.actors.god.location='hill';s.actors.custodian.location='hill';return s;}
function acknowledgedOutpost(s=outpost()){act(s,at('petition-jurisdiction'));act(s,at('acknowledge-jurisdiction',{claimant:a}),b);return s;}
function ninth(s=acknowledgedOutpost()){act(s,feat(s,'jurisdiction'));s.actors.god.location='realm';fill(s);advancedSteps(s,9);s.actors.god.location='hill';return s;}
function network(s=ninth()){act(s,at('form-network'));act(s,at('deposit-network',{amount:2000000}));return s;}
function tenth(s=network()){act(s,at('route-essence',{amount:100000}));s.actors.god.location='realm';fill(s);advancedSteps(s,10);s.actors.god.location='hill';return s;}
function eleventh(s=tenth()){act(s,at('found-kingdom'));return s;}
function twelfth(s=eleventh()){s.actors.god.location='realm';fill(s);advancedSteps(s,11);s.actors.god.location='hill';act(s,feat(s,'personal-law'));return s;}
function guest(s=eleventh()){s.actors.other.location='hill';const x=feat(s,'kingdom','other',{source:a});act(s,at('grant-kingdom',{mission:'kingdom-other'}));return {s,x};}
import {apexPositions,apexGroups} from './godhood-apex.mjs';
const batch=(group,amount)=>t('open-constellation',{subject:group,amount},'hill');
function stage(s,n){for(const g of apexGroups){const keys=Object.entries(apexPositions).filter(([k,v])=>k.startsWith(g+'-')&&v[0]===n&&!m(s).open.includes(k));for(let i=0;i<keys.length;i+=64)act(s,batch(g,Math.min(64,keys.length-i)));}if(n===15)act(s,{...open('sovereignty'),location:'hill'});return s;}
function topup(s){s.actors.god.location='realm';fill(s);s.actors.god.location='hill';return s;}
const cache={};function cached(key,fn){if(!cache[key])cache[key]=fn();return structuredClone(cache[key]);}
function twelve(){return cached('twelve',()=>{const s=twelfth();s.world.facts['hill-spring-fact']={kind:'fact',entityId:'hill-spring'};s.actors.god.knowledge.push('hill-spring-fact');registerGodhood(s,{divineEssenceSources:{'hill-spring':{law:'firm',location:'hill',fact:'hill-spring-fact',capacity:10000000000000}}});topup(s);return s;});}
function continuity(){return cached('continuity',()=>{const s=stage(twelve(),12);act(s,at('bind-continuity'));act(s,at('deposit-continuity',{amount:50000000}));return s;});}
function thirteen(){return cached('thirteen',()=>{const s=continuity();s.actors.god.living.health.hp=50;act(s,at('restore-continuity'));topup(s);stage(s,13);return s;});}
const springRestore=(s)=>s.targets.restore=at('restore-essence-source',{source:'hill-spring',amount:1000000});
function drawHill(s){act(s,t('draw-essence',{subject:'hill-spring',amount:2000000},'hill'));return s;}
function fourteen(){return cached('fourteen',()=>{const s=drawHill(thirteen());act(s,springRestore(s));topup(s);stage(s,14);return s;});}
const terms={recipient:c,destination:'rival-hearth',amount:100000},offerAccord=at('offer-accord',terms),respondAccord=(kind='accept-accord')=>op(kind,'rival-hearth',{source:a});
function offered(){const s=fourteen();act(s,offerAccord);return s;}
function accepted(){const s=offered();act(s,respondAccord(),c);return s;}
function fifteen(){return cached('fifteen',()=>{const s=accepted();act(s,s.targets.deliver=at('deliver-accord',terms));topup(s);stage(s,15);return s;});}
const final=(s)=>s.targets.integrate=at('integrate-sovereignty',{primary:'spring',satellite:'hill-spring',amount:1000000});
function fundedFinal(){const s=fifteen();drawHill(s);return s;}
test('complete topology covers all 1179 positions, with acyclic earlier dependencies and all tiers nonempty',()=>{const s=setup(),keys=Object.keys(apexPositions);assert.equal(keys.length,1097);assert.equal(godhoodView(s,a).godhood.rank.implementedThrough,16);const seen=new Set(Object.keys(firmamentPositions()).filter(k=>!Object.hasOwn(apexPositions,k)));for(const [k,[r,cost,deps]] of Object.entries(apexPositions)){assert.ok(r>=12&&r<=15&&cost>0);assert.ok(deps.every(x=>seen.has(x)),k);seen.add(k);}assert.equal(seen.size,1179);assert.throws(()=>withApexGodhood(s.divineFirmamentLaws.firm));s.divineFirmamentLaws.firm=withAdvancedGodhood(withMiddleGodhood(candidateGodhoodLaw()));assert.throws(()=>validateGodhoodTarget(s,open('sovereignty')),/action/);});
test('batch openings require prior dependencies, local knowledge and exact cost, with no partial success',()=>{const s=twelve(),x=batch('facet',2);assert.ok(plan(s,batch('node',1)).reason);assert.ok(plan(s,{...x,location:'elsewhere'}).reason);const cost=plan(s,x).deu,n=m(s).deu,opened=m(s).open.length;act(s,x,a,false);assert.equal(m(s).deu,n-cost);assert.equal(m(s).open.length,opened);act(s,x);assert.equal(m(s).open.length,opened+2);assert.ok(m(s).open.includes('facet-10'));assert.ok(m(s).open.includes('facet-11'));assert.ok(plan(s,batch('facet',2)).reason);assert.throws(()=>validateGodhoodTarget(s,batch('facet',65)),/target/);assert.ok(plan(s,{...open('sovereignty'),location:'hill'}).reason);});
test('all stage XII positions gate continuity and actual paid healing, no age gate or resurrection',()=>{const s=twelve();assert.ok(plan(s,at('bind-continuity')).reason);stage(s,12);act(s,at('bind-continuity'));assert.equal(m(s).continuity.balance,0);assert.ok(plan(s,at('restore-continuity')).reason);act(s,at('deposit-continuity',{amount:50000000}));const h=s.actors.god.living.health;h.hp=75;act(s,at('restore-continuity'),a,false);assert.equal(h.hp,75);assert.equal(m(s).continuity.balance,40000000);assert.equal(r(s),12);const result=act(s,at('restore-continuity'));assert.equal(result.hpRestored,25);assert.equal(h.hp,100);assert.equal(r(s),13);assert.equal(m(s).continuity.balance,30000000);h.hp=0;assert.ok(plan(s,at('restore-continuity')).reason);});
test('primordial source restoration conserves transferred DEU, bounded by finite capacity and knowledge',()=>{const s=thirteen(),x=springRestore(s);assert.ok(plan(s,x).reason);drawHill(s);const stock=s.divineEssenceSources['hill-spring'].remaining,n=m(s).deu;act(s,x,a,false);assert.equal(m(s).deu,n-1000000);assert.equal(s.divineEssenceSources['hill-spring'].remaining,stock);assert.equal(r(s),13);act(s,x);assert.equal(m(s).deu,n-2000000);assert.equal(s.divineEssenceSources['hill-spring'].remaining,stock+1000000);assert.equal(r(s),14);assert.equal(s.divinities.god.dp,75);});
test('reciprocal accord requires independent recipient acceptance, exact terms and remaining capacity',()=>{const s=offered(),x=s.targets.deliver=at('deliver-accord',terms);assert.ok(plan(s,x).reason);assert.ok(plan(s,respondAccord(),a).reason);assert.equal(godhoodView(s,c).divineAccords[0].source,a);assert.equal(godhoodView(s,'other').divineAccords,undefined);act(s,respondAccord(),c);const bad=s.targets.bad=at('deliver-accord',{...terms,amount:99999});assert.ok(plan(s,bad).reason);const n=m(s).deu,z=m(s,c).deu;act(s,x);assert.equal(m(s).deu,n-terms.amount);assert.equal(m(s,c).deu,z+terms.amount);assert.equal(r(s),15);assert.ok(plan(s,x).reason);});
test('failed accord consumes donor essence and permission without transferring or earning rank',()=>{const s=accepted(),x=s.targets.deliver=at('deliver-accord',terms),n=m(s).deu,z=m(s,c).deu;act(s,x,a,false);assert.equal(m(s).deu,n-terms.amount);assert.equal(m(s,c).deu,z);assert.equal(r(s),14);assert.equal(m(s).accord.status,'spent');});
test('accord revocation, recipient decline, expiry and loss of capacity prevent delivery',()=>{const s=accepted(),x=s.targets.deliver=at('deliver-accord',terms);act(s,at('revoke-accord'));assert.ok(plan(s,x).reason);act(s,offerAccord);act(s,respondAccord('decline-accord'),c);assert.ok(plan(s,x).reason);act(s,offerAccord);act(s,respondAccord(),c);const n=m(s,c).deu;m(s,c).deu=divineReferenceDEU[r(s,c)-1];assert.ok(plan(s,x).reason);m(s,c).deu=n;s.actors.rival.location='hill';assert.ok(plan(s,x).reason);s.actors.rival.location='realm';s.time=m(s).accord.until;assert.ok(plan(s,x).reason);});
test('sovereignty nucleus requires all positions and integrated resources from both domains',()=>{const s=fundedFinal(),x=final(s);assert.equal(m(s).open.length,1179);const n=m(s).deu,one=stock(s),two=s.divineEssenceSources['hill-spring'].remaining,primary=m(s).reservoir.balance,network=m(s).network.balance;act(s,x,a,false);assert.equal(r(s),15);assert.equal(m(s).deu,n-52000000);assert.equal(stock(s),one);assert.equal(s.divineEssenceSources['hill-spring'].remaining,two);assert.equal(m(s).reservoir.balance,primary-100000);assert.equal(m(s).network.balance,network-1000000);assert.ok(plan(s,x).reason);});
test('successful sovereignty integrates actual finite sources across locations without duplicating resources or identities',()=>{const s=fundedFinal(),x=final(s),n=m(s).deu,one=stock(s),two=s.divineEssenceSources['hill-spring'].remaining;act(s,x);assert.equal(r(s),16);assert.equal(m(s).deu,n-52000000);assert.equal(stock(s),one+1000000);assert.equal(s.divineEssenceSources['hill-spring'].remaining,two+1000000);assert.equal(godhoodView(s,a).godhood.essence.capacity,7500000000000);assert.equal(m(s).open.length,1179);assert.equal(Object.keys(s.actors).length,4);assert.equal(s.divinities.god.dp,75);validateGodhood(JSON.parse(JSON.stringify(s)));m(s).open.splice(m(s).open.indexOf('anchor-216'),1);assert.throws(()=>validateGodhood(s),/Firmament actor/);});
test('sovereignty refuses nonowned sources, full capacity, missing knowledge or absent reserves',()=>{const s=fundedFinal(),x=final(s);const z=s.divineEssenceSources['hill-spring'];const n=z.remaining;z.remaining=z.capacity;assert.ok(plan(s,x).reason);z.remaining=n;s.actors.god.knowledge=s.actors.god.knowledge.filter(k=>k!=='spring-fact');assert.ok(plan(s,x).reason);s.actors.god.knowledge.push('spring-fact');m(s).network.balance=0;assert.ok(plan(s,x).reason);assert.throws(()=>validateGodhoodTarget(s,at('integrate-sovereignty',{primary:'spring',satellite:'spring',amount:1000000})),/target/);});

test('contextual Firmament discovery offers affordable lawful positions and preserves the source state',()=>{
 const s=setup(),before=JSON.stringify(s);assert.equal(firmamentTrainingOptions(s,a).some(x=>x.target.godhood.kind==='open-position'),false);assert.equal(JSON.stringify(s),before);
 const draw=divineTrainingAction(s,{actorId:a,kind:'draw-essence',subject:'spring'});Object.assign(s.targets,draw.inputs.targets);const n=stock(s);act(s,s.targets[draw.targetId]);assert.ok(stock(s)<n);
 assert.throws(()=>divineTrainingAction(s,{actorId:a,kind:'open-position',subject:'sovereignty'}),/no feasible/);
 act(s,t('ignite-spark'));const option=divineTrainingAction(s,{actorId:a,kind:'open-position',subject:'axis-identity'});Object.assign(s.targets,option.inputs.targets);act(s,s.targets[option.targetId]);assert.ok(m(s).open.includes('axis-identity'));
 assert.throws(()=>divineTrainingAction(s,{actorId:a,kind:'open-position',subject:'axis-identity'}),/no feasible/);
});
test('contextual delegation retains independent acceptance and actual source expenditure',()=>{
 const s=seventh();s.actors.other.knowledge.push('domain-fact');
 const {id,inputs}=divineCooperationActions(s,{source:a,recipient:'other',domain:'hearth',mode:'delegated'});Object.assign(s.targets,inputs.targets);
 assert.ok(plan(s,s.targets[id+'-use'],'other').reason);
 act(s,s.targets[id+'-offer']);assert.ok(plan(s,s.targets[id+'-use'],'other').reason);
 act(s,s.targets[id+'-accept'],'other');const before=m(s).deu,uses=m(s).manifestation.remaining;
 act(s,s.targets[id+'-use'],'other');assert.equal(m(s).deu,before-5000);assert.equal(m(s).manifestation.remaining,uses-1);assert.ok(plan(s,s.targets[id+'-use'],'other').reason);
});

test('contextual constellation discovery uses native dependencies and affordable batch sizes',()=>{
 const s=twelve(),before=JSON.stringify(s),options=firmamentTrainingOptions(s,a);
 assert.equal(JSON.stringify(s),before);
 const x=options.find(o=>o.target.godhood.kind==='open-constellation'&&o.target.godhood.subject==='facet');
 assert.ok(x);assert.ok(x.positions.length>0&&x.positions.length<=64);
 assert.equal(options.some(o=>o.target.godhood.kind==='open-constellation'&&o.target.godhood.subject==='channel'),false);
 const selected=divineTrainingAction(s,{actorId:a,kind:'open-constellation',subject:'facet',amount:x.positions.length});Object.assign(s.targets,selected.inputs.targets);
 const balance=m(s).deu;act(s,s.targets[selected.targetId]);assert.equal(m(s).deu,balance-x.deuCost);assert.ok(x.positions.every(k=>m(s).open.includes(k)));validateGodhood(s);
});


test('paid fortified divine manifestation intercepts contact once at its own domain without spending DP or continuity',async()=>{
 const {protectDivineManifestation}=await import('./godhood-middle.mjs');
 const s=seventh();s.embodiedAscension=true;const scene={location:'realm',combatImpact:true},hit={onSuccess:{damage:100,damageKind:'spiritual'}};
 assert.equal(protectDivineManifestation(s,a,scene,hit,true).report,undefined);
 const before=m(s).deu;act(s,op('fortify-manifestation'));assert.equal(m(s).deu,before-25000);
 const uses=m(s).manifestation.remaining,paid=structuredClone(s);
 for(const [who,place,extra,damageKind] of [['other','realm',{},'spiritual'],[a,'elsewhere',{},'spiritual'],[a,'realm',{committedContactDivineUses:uses},'spiritual'],[a,'realm',{},'kinetic']]){const copy=structuredClone(s);copy.actors[who].location=place;assert.equal(protectDivineManifestation(copy,who,{...scene,location:place,...extra},{onSuccess:{damage:100,damageKind}},true).report,undefined);assert.deepEqual(m(copy),m(s));}
 const expiry=structuredClone(s);expiry.time=m(s).manifestation.until;assert.equal(protectDivineManifestation(expiry,a,scene,hit,true).report,undefined);
 const out=protectDivineManifestation(s,a,scene,hit,true);assert.equal(out.report.absorbed,45);assert.equal(out.plan.onSuccess.damage,55);assert.equal(m(s).manifestation.guard,false);assert.equal(m(s).manifestation.remaining,uses-1);assert.equal(m(s).deu,paid.divineFirmaments.god.deu);assert.deepEqual(s.divinities,paid.divinities);assert.deepEqual(s.divineEssenceSources,paid.divineEssenceSources);assert.equal(protectDivineManifestation(s,a,scene,hit,true).report,undefined);validateGodhood(s);
 const full=protectDivineManifestation(paid,a,scene,{onSuccess:{damage:5,damageKind:'magical',fatal:true}},true);assert.equal(full.plan.onSuccess.damage,0);assert.equal(full.plan.onSuccess.fatal,false);assert.equal(r(paid),7);validateGodhood(paid);
});

test('earned Supreme Divinity extends the same prepaid manifestation through its actual opened anchor architecture',async()=>{
 const {protectDivineManifestation}=await import('./godhood-middle.mjs');
 const s=fundedFinal();act(s,final(s));assert.equal(r(s),16);s.embodiedAscension=true;s.actors.god.location='realm';fill(s);if(m(s).manifestation.remaining>0&&m(s).manifestation.until>s.time)act(s,op('dismiss-authority'));act(s,op('manifest-authority'));act(s,op('fortify-manifestation'));
 const before=structuredClone(m(s)),out=protectDivineManifestation(s,a,{location:'realm',combatImpact:true},{onSuccess:{damage:1000,damageKind:'magical'}},true);
 assert.equal(out.report.absorbed,312);assert.equal(out.plan.onSuccess.damage,688);assert.deepEqual(m(s).continuity,before.continuity);assert.deepEqual(m(s).network,before.network);assert.deepEqual(m(s).proofs,before.proofs);assert.equal(m(s).deu,before.deu);assert.equal(m(s).manifestation.remaining,before.manifestation.remaining-1);validateGodhood(s);
});

test('a demonstrated personal existence anchor can replenish its local finite source without earning Primordial rank',()=>{
 const s=established();s.embodiedAscension=true;fill(s);
 const id='original-divine-'+'a'.repeat(32),manual='fact-'+id,proof=manual+'-proven';
 s.world.facts[manual]={entityId:id,kind:'fact'};s.world.facts[proof]={entityId:id,kind:'fact'};s.actors.god.knowledge.push(manual);
 const method={...use(a,'anchor'),context:{...use(a,'anchor').context,requiresKnowledge:['domain-fact',manual],successFacts:[proof]},godhoodUse:{law:'firm',domain:'hearth',mode:'anchor',shaping:2}};
 s.targets[id+'-prove']=method;act(s,method);method.progress=1;method.context.uses=0;s.actors.god.knowledge.push(proof);
 const x=s.targets.repair=t('restore-essence-source',{subject:'hearth',source:'spring',amount:2000,method:id});
 const before=stock(s),reserve=m(s).deu,dp=s.divinities.god.dp;const wrong=structuredClone(s);wrong.actors.god.knowledge=wrong.actors.god.knowledge.filter(k=>k!==proof);assert.ok(plan(wrong,wrong.targets.repair).reason);
 act(s,x,a,false);assert.equal(stock(s),before);assert.equal(m(s).deu,reserve-6000);
 const done=act(s,x);assert.equal(done.restored,2000);assert.equal(stock(s),before+2000);assert.equal(m(s).deu,reserve-12000);assert.equal(r(s),4);assert.equal(m(s).primordial,undefined);assert.equal(s.divinities.god.dp,dp);
});

test('a personal divine edict manifests an actual local rule and disarms paid weapon contacts without confiscating goods',async()=>{
 const {withGodhoodIdentity,enrollGodhoodIdentity}=await import('./godhood-identity.mjs');
 const {withGodhoodRefinement}=await import('./godhood-refinement.mjs');
 const {enforceDivineEdict,divineEdictPresence}=await import('./godhood-advanced.mjs');
 const s=twelve();s.embodiedAscension=true;s.divineFirmamentLaws.firm=withGodhoodRefinement(withGodhoodIdentity(s.divineFirmamentLaws.firm));for(const who of Object.keys(s.divineFirmaments))enrollGodhoodIdentity(s,who,s.divineFirmamentLaws.firm,{});
 const expression={id:'banquet-peace',name:'The Banquet of Unheld Swords',appearance:'A vast golden banquet table beneath a suspended crown of antlers',channels:['kinetic']};
 const raised=at('manifest-personal-edict',{expression,seconds:4}),dismiss=at('dismiss-personal-edict');
 s.actors.other.location='hill';s.actors.custodian.location='hill';s.goods={stocks:{other:{sword:1}},equipment:{other:{weapon:'sword'}}};validateGodhood(s);
 const unfunded=structuredClone(s);m(unfunded).network.balance=0;assert.equal(plan(unfunded,raised).reason,'divine-capability');
 const unready=structuredClone(s);unready.embodiedAscension=false;assert.equal(plan(unready,raised).reason,'divine-capability');
 const funds=m(s).deu,reserve=m(s).network.balance,p=plan(s,raised);assert.ok(!p.reason,JSON.stringify(p));const out=act(s,raised);assert.equal(out.edict.remaining,4);assert.equal(m(s).deu,funds-p.deu);assert.equal(m(s).network.balance,reserve-100000);assert.equal(plan(s,raised).reason,'divine-capability');
 const weapon={item:'sword'},victim='custodian',attacker='other';
 const develop=at('develop-personal-edict',{expression:{id:'tithe',name:'Tithe of the Drawn Sword',channel:'kinetic',mode:'levy'},seconds:4}),invoke=at('invoke-personal-edict',{expression:'tithe',seconds:4});assert.equal(plan(s,develop).reason,'divine-capability');assert.equal(divineEdictPresence(s,a).control,3);
 const learned=structuredClone(s);enforceDivineEdict(learned,attacker,victim,weapon,'kinetic',true);learned.goods.equipment.other={weapon:'sword'};const until=m(learned).edict.until;act(learned,develop);assert.equal(plan(learned,develop).reason,'divine-capability');act(learned,invoke);assert.equal(m(learned).edict.until,until);assert.equal(m(learned).edict.remaining,3);assert.equal(divineEdictPresence(learned,a).control,5);const mana=learned.actors.other.mana,levied=enforceDivineEdict(learned,attacker,victim,weapon,'kinetic',true);assert.equal(levied.application,'tithe');assert.equal(learned.actors.other.mana,mana-levied.manaLost);assert.equal(learned.goods.equipment.other.weapon,'sword');assert.equal(m(learned).personalEdicts[expression.id].applications.tithe.uses,1);validateGodhood(learned);
 const fatigue=at('develop-personal-edict',{expression:{id:'burden',name:'Burden of the Drawn Sword',channel:'kinetic',mode:'fatigue'},seconds:4});act(learned,fatigue);act(learned,at('invoke-personal-edict',{expression:'burden',seconds:4}));learned.actors.other.living.health.stamina=100;learned.actors.other.living.health.maxStamina=100;const burden=enforceDivineEdict(learned,attacker,victim,weapon,'kinetic',true);assert.equal(burden.staminaLost,20);assert.equal(learned.actors.other.living.health.stamina,80);assert.equal(learned.goods.equipment.other.weapon,'sword');assert.equal(divineEdictPresence(learned,a).control,9);const {localAuthorities}=await import('./combat-domains.mjs');const loc=learned.actors[a].location,field=localAuthorities(learned,a,loc,1,'kinetic').find(x=>x.form==='personal-divine-edict');assert.ok(field?.strength>0);assert.equal(localAuthorities(learned,a,loc,1,'magical').some(x=>x.form==='personal-divine-edict'),false);validateGodhood(learned);
 // A learned application must actually affect the target to earn proof.
 const dryLevy=structuredClone(learned);act(dryLevy,invoke);dryLevy.actors.other.mana=0;
 const dryRecord=structuredClone(m(dryLevy).personalEdicts),dryUses=m(dryLevy).edict.remaining;
 assert.equal(enforceDivineEdict(dryLevy,attacker,victim,weapon,'kinetic',true),null);
 assert.deepEqual(m(dryLevy).personalEdicts,dryRecord);assert.equal(m(dryLevy).edict.remaining,dryUses);
 const exhausted=structuredClone(learned);exhausted.actors.other.living.health.stamina=0;
 const exhaustedRecord=structuredClone(m(exhausted).personalEdicts);
 assert.equal(enforceDivineEdict(exhausted,attacker,victim,weapon,'kinetic',true),null);assert.deepEqual(m(exhausted).personalEdicts,exhaustedRecord);
 // Returning to the founding rule does not erase learning or buy a new field.
 const restored=structuredClone(learned),restore=at('restore-edict-rule',{seconds:4}),prior=m(restored).deu,record=structuredClone(m(restored).personalEdicts),remaining=m(restored).edict.remaining;
 const restorePlan=plan(restored,restore);assert.ok(!restorePlan.reason,JSON.stringify(restorePlan));
 const restoredResult=act(restored,restore);assert.equal(restoredResult.restoredRule,true);assert.equal(m(restored).deu,prior-restorePlan.deu);
 assert.equal(m(restored).edict.application,undefined);assert.equal(m(restored).edict.until,until);assert.equal(m(restored).edict.remaining,remaining);assert.deepEqual(m(restored).personalEdicts,record);
 assert.equal(plan(restored,restore).reason,'divine-capability');
 const baseRule=enforceDivineEdict(restored,attacker,victim,weapon,'kinetic',true);assert.ok(baseRule);assert.equal(baseRule.application,undefined);assert.equal(restored.goods.equipment.other,undefined);assert.equal(restored.goods.stocks.other.sword,1);validateGodhood(restored);
 assert.equal(enforceDivineEdict(s,attacker,victim,weapon,'kinetic',false),null);assert.equal(enforceDivineEdict(s,attacker,victim,weapon,'magical',true),null);
 const remote=structuredClone(s);remote.actors.other.location='realm';assert.equal(enforceDivineEdict(remote,attacker,victim,weapon,'kinetic',true),null);
 const expired=structuredClone(s);expired.time=m(expired).edict.until;assert.equal(enforceDivineEdict(expired,attacker,victim,weapon,'kinetic',true),null);
 const dismissed=structuredClone(s);act(dismissed,dismiss);assert.equal(enforceDivineEdict(dismissed,attacker,victim,weapon,'kinetic',true),null);
 // Reuse the rival's earned ordinary manifestation and advance through
 // actual opposition before contesting the personal rule in their shared realm.
 const contested=structuredClone(dismissed);
 contested.actors.god.location='realm';contested.actors.rival.location='realm';
 fill(contested,c);steps(contested,7,c);fill(contested,c);
 if(m(contested,c).manifestation.until>contested.time&&m(contested,c).manifestation.remaining)act(contested,op('dismiss-authority','rival-hearth'),c);
 if(m(contested).manifestation.until>contested.time&&m(contested).manifestation.remaining)act(contested,op('dismiss-authority'));
 act(contested,op('manifest-authority'));act(contested,op('manifest-authority','rival-hearth'),c);
 act(contested,contested.targets['rival-opposition']=op('oppose-manifestation','rival-hearth',{rival:a}),c);
 assert.equal(r(contested,c),8);
 act(contested,op('manifest-personal-edict','hearth',{expression,seconds:4}));
 const contest=op('contest-personal-edict','rival-hearth',{rival:a,seconds:4});
 const preparation=plan(contested,contest,c);assert.ok(!preparation.reason,JSON.stringify(preparation));assert.equal(preparation.deu,100000);
 const remoteRival=structuredClone(contested);remoteRival.actors.rival.location='hill';assert.equal(plan(remoteRival,contest,c).reason,'divine-capability');
 const unknownRival=structuredClone(contested);unknownRival.actors.rival.knowledge=unknownRival.actors.rival.knowledge.filter(x=>x!=='domain-fact');assert.equal(plan(unknownRival,contest,c).reason,'divine-capability');
 const dryRival=structuredClone(contested);m(dryRival,c).deu=0;assert.equal(plan(dryRival,contest,c).reason,'divine-essence');
 const failed=structuredClone(contested),beforeUses=m(failed,c).manifestation.remaining,beforeEssence=m(failed,c).deu;
 const failedContest=act(failed,contest,c,false);assert.equal(failedContest.contestedEdict.suppressed,0);assert.equal(m(failed,c).manifestation.remaining,beforeUses-1);assert.equal(m(failed,c).deu,beforeEssence-preparation.deu);assert.equal(m(failed).edict.remaining,4);
 const learnedRule=structuredClone(m(contested).personalEdicts),rankBefore=r(contested,c),expiry=m(contested).edict.until;
 const opposed=act(contested,contest,c);assert.equal(opposed.contestedEdict.suppressed,1);assert.equal(m(contested).edict.remaining,3);assert.equal(m(contested).edict.until,expiry);assert.equal(r(contested,c),rankBefore);assert.deepEqual(m(contested).personalEdicts,learnedRule);
 validateGodhood(contested);

 const dead=structuredClone(s);dead.actors.god.living.health.hp=0;assert.equal(enforceDivineEdict(dead,attacker,victim,weapon,'kinetic',true),null);
 for(let i=0;i<4;i++){const before=structuredClone(s.actors.other.living.health);const receipt=enforceDivineEdict(s,attacker,victim,weapon,'kinetic',true);assert.equal(receipt.remaining,3-i);assert.equal(receipt.enforcements,i+1);assert.equal(s.goods.equipment.other,undefined);assert.equal(s.goods.stocks.other.sword,1);assert.deepEqual(s.actors.other.living.health,before);assert.equal(enforceDivineEdict(s,attacker,victim,weapon,'kinetic',true),null);s.goods.equipment.other={weapon:'sword'};}
 assert.equal(enforceDivineEdict(s,attacker,victim,weapon,'kinetic',true),null);assert.equal(m(s).personalEdicts[expression.id].enforcements,4);assert.equal(s.goods.equipment.other.weapon,'sword');validateGodhood(s);
 const other=structuredClone(raised);other.godhood.expression.appearance='A different identity';assert.equal(plan(s,other).reason,'divine-capability');
 assert.equal(godhoodView(s,a).godhood.personalEdicts[0].presence.active,false);
});
