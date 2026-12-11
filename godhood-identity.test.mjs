import {test} from 'node:test';
import assert from 'node:assert/strict';
import {candidateGodhoodLaw,withMiddleGodhood,withAdvancedGodhood,withApexGodhood,withGodhoodIdentity,godhoodHeritage,divineRanks,divineReferenceDEU,firmamentCounts,firmamentPositions,registerGodhood,validateGodhood,validateGodhoodTarget,prepareGodhood,applyGodhood,godhoodView} from './godhood.mjs';
const a='god',b='custodian',c='rival';
function setup(profile='F',focus='origin'){const actor=(knowledge=[])=>({location:'realm',mana:1000,knowledge,living:{health:{hp:100,maxHp:100,injuries:[]}}});const s={time:0,rng:1234,actors:{god:actor(['spring-fact','domain-fact']),rival:actor(['spring-fact','domain-fact']),custodian:actor(['domain-fact']),other:actor()},divinities:{god:{dp:75},rival:{dp:20}},targets:{},world:{facts:{'spring-fact':{kind:'fact',entityId:'spring'},'domain-fact':{kind:'fact',entityId:'hearth'}}}};registerGodhood(s,{divineFirmamentLaws:{firm:withGodhoodIdentity(withApexGodhood(withAdvancedGodhood(withMiddleGodhood(candidateGodhoodLaw()))))},divineFirmamentEnroll:{god:{law:'firm',talent:{group:'divine',disciplines:['godhood'],profile},focus},rival:{law:'firm',talent:{group:'divine',disciplines:['godhood'],profile:'F'},focus:'origin'}},divineEssenceSources:{spring:{law:'firm',location:'realm',fact:'spring-fact',capacity:10000000000000}},divineDomains:{hearth:{law:'firm',location:'realm',fact:'domain-fact',concept:'hearth',custodian:b}}});validateGodhood(s);return s;}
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
const origin='origin-of-first-firmament',eyes='eyes-of-eternal-jurisdiction',unbroken='unbroken-divine-origin',blood='blood-of-celestial-dynasty';
function grant(s,id){const h=godhoodHeritage(),d=s.actors.god.living.development,def=h.inheritanceCatalog[id];s.inheritanceCatalog??={};s.supremeInheritances??={};s.inheritanceCatalog[id]=def;if(h.supremeInheritances[id])s.supremeInheritances[id]=h.supremeInheritances[id];d.ancestry.lineages.push(def.lineage);d.constitutions.push({id,nativeLaw:def.nativeLaw,lineage:def.lineage,origin:'inherited',expression:'dormant'});validateGodhood(s);return s;}
const awaken=subject=>t('awaken-divine-trait',{subject},'hill'),evolve=(subject,stage)=>t('evolve-divine-trait',{subject,stage},'hill'),anatomy=(subject,group,amount)=>t('open-inherited-anatomy',{subject,group,amount},'hill');
test('catalogue retains nine families, 63 graded identities and four recovered Supreme architectures',()=>{const h=godhoodHeritage();assert.equal(Object.keys(h.traits).length,67);assert.equal(Object.keys(h.supremeInheritances).length,4);assert.deepEqual(h.traits[origin].anatomy,{facet:24,axis:24,channel:288,essence:48});assert.deepEqual(h.traits[eyes].anatomy,{facet:72,analysis:1152});assert.deepEqual(h.traits[unbroken].anatomy,{anchor:648,layer:12});assert.deepEqual(h.traits[blood].anatomy,{legacy:72,lineage:432});});
test('nine correlated aptitude profiles derive from base and remain private until assessment',()=>{const s=setup('C');assert.equal(godhoodView(s,a).godhood.aptitudes,undefined);act(s,t('assess'));assert.deepEqual(Object.values(godhoodView(s,a).godhood.aptitudes).sort(),['B','C','C','C','C','C','C','C','D']);s.actors.god.living.development.potential.find(x=>x.group==='godhood-origin').profile='SS';assert.throws(()=>validateGodhood(s),/Firmament actor/);});
test('dormant trait has no effect and awakening and evolution pay real DEU on failure',()=>{const s=grant(twelve(),origin),n=m(s).deu;assert.ok(plan(s,anatomy(origin,'essence',1)).reason);act(s,awaken(origin),a,false);assert.equal(m(s).deu,n-1000);assert.ok(plan(s,anatomy(origin,'essence',1)).reason);act(s,awaken(origin));assert.ok(plan(s,evolve(origin,2)).reason);act(s,evolve(origin,1),a,false);assert.equal(m(s).evolutions,undefined);act(s,evolve(origin,1));act(s,evolve(origin,2));assert.equal(m(s).evolutions[origin],2);});
test('Origin of First Firmament opens paid extra anatomy separately, triples capacity at full chambers and reduces structural costs',()=>{const s=grant(twelve(),origin);act(s,awaken(origin));assert.ok(plan(s,anatomy(origin,'essence',17)).reason);act(s,evolve(origin,1));act(s,evolve(origin,2));const n=m(s).deu;act(s,anatomy(origin,'essence',48));assert.equal(m(s).deu,n-480000);assert.equal(godhoodView(s,a).godhood.essence.capacity,120000000000);assert.equal(m(s).open.length,82);assert.ok(plan(s,anatomy(origin,'essence',1)).reason);for(const k of [64,64,64,64,32])act(s,anatomy(origin,'channel',k));const x=batch('facet',1);assert.equal(plan(s,x).deu,1000000);});
test('Eyes discover a registered local jurisdiction fact without assigning domain or permission',()=>{const s=grant(twelve(),eyes);act(s,awaken(eyes));s.actors.god.knowledge=s.actors.god.knowledge.filter(k=>k!=='outpost-fact');const x=at('discern-jurisdiction');act(s,x,a,false);assert.equal(s.actors.god.knowledge.includes('outpost-fact'),false);act(s,x);assert.equal(s.actors.god.knowledge.includes('outpost-fact'),true);assert.equal(m(s).satellite,'outpost');assert.ok(plan(s,x).reason);});
test('Unbroken Divine Origin extends actual shared continuity reserve and recovery without restoring the dead',()=>{const s=grant(continuity(),unbroken);act(s,awaken(unbroken));act(s,evolve(unbroken,1));act(s,evolve(unbroken,2));for(let i=0;i<10;i++)act(s,anatomy(unbroken,'anchor',64));act(s,anatomy(unbroken,'anchor',8));act(s,anatomy(unbroken,'layer',12));act(s,at('deposit-continuity',{amount:2000000000}));s.actors.god.living.health.maxHp=200;s.actors.god.living.health.hp=50;const result=act(s,at('restore-continuity'));assert.equal(result.hpRestored,100);assert.equal(s.actors.god.living.health.hp,150);s.actors.god.living.health.hp=0;assert.ok(plan(s,at('restore-continuity')).reason);});
test('Celestial Dynasty expands actual network and halves paid grant cost without duplicating reserve',()=>{const s=grant(twelve(),blood);act(s,awaken(blood));act(s,evolve(blood,1));act(s,evolve(blood,2));act(s,anatomy(blood,'legacy',64));act(s,anatomy(blood,'legacy',8));for(const k of [64,64,64,64,64,64,48])act(s,anatomy(blood,'lineage',k));act(s,at('deposit-network',{amount:2000000}));const {x}=guest(s),n=m(s).network.balance;act(s,x,'other');assert.equal(m(s).network.balance,n-12500);assert.equal(s.divineFirmaments.other,undefined);});
test('ordinary upper tier constitution evolves and cannot fabricate Supreme anatomy',()=>{const id='godhood-construction-divine',s=grant(twelve(),id);act(s,awaken(id));act(s,evolve(id,1));act(s,evolve(id,2));assert.equal(m(s).evolutions[id],2);assert.throws(()=>validateGodhoodTarget(s,anatomy(id,'axis',1)),/target/);m(s).inheritedOpen={[origin]:{essence:1}};assert.throws(()=>validateGodhood(s),/Firmament actor/);});
test('invalid anatomy counts, forged apparition and old law reject inherited state',()=>{const s=grant(twelve(),origin);act(s,awaken(origin));m(s).inheritedOpen={[origin]:{essence:17}};assert.throws(()=>validateGodhood(s),/Firmament actor/);delete m(s).inheritedOpen;s.supremeInheritances[origin].apparition='forged';assert.throws(()=>validateGodhood(s),/Firmament actor/);});
import {registerFamilies,validateFamilies} from './families.mjs';
import {registerInheritance,validateInheritance,populationWeights} from './inheritance.mjs';
import {registerSupremeBirths,validateSupremeBirths} from './supreme-birth.mjs';
test('shared family transmission gives dormant Supreme anatomy and a witnessed birth, not godhood or earned openings',()=>{const s=grant(twelve(),origin),h=godhoodHeritage();act(s,awaken(origin));act(s,evolve(origin,1));act(s,anatomy(origin,'essence',1));s.revision=2;s.world.entities={house:{kind:'family',name:'Origin House'},region:{kind:'region',name:'Valley'}};s.world.facts.parent={kind:'fact',entityId:'house'};s.world.facts.child={kind:'fact',entityId:'house'};s.actors.child={location:'hill',knowledge:[],mana:10,living:{health:{hp:10,maxHp:10,injuries:[]}}};s.lifecycles={child:{ageSeconds:0,registeredAt:s.time}};
 const kin=fact=>({houses:['house'],parents:fact==='child'?[a]:[],birthOrder:1,legitimacy:'recognised',fact});registerFamilies(s,{entities:{house:s.world.entities.house},families:{house:{law:[{constitution:origin,lineage:origin,nativeLaw:'godhood-v1',parentExpression:'expressed',transmission:'certain'}]}},kinship:{[a]:kin('parent'),child:kin('child')},actors:{child:s.actors.child}});validateFamilies(s);registerInheritance(s,{inheritanceCatalog:Object.fromEntries(Object.entries(h.inheritanceCatalog).filter(([k])=>k!==origin)),inheritancePools:{divine:{nativeLaw:'godhood-v1',traits:Object.keys(h.traits),weights:populationWeights}},inheritanceGenerate:{child:['divine']},actors:{child:s.actors.child}});assert.equal(s.inheritanceDraws.child[0].trait,null);const [fact]=registerSupremeBirths(s,{supremeInheritances:Object.fromEntries(Object.entries(h.supremeInheritances).filter(([k])=>k!==origin)),birthRegions:{region:['hill']},actors:{child:s.actors.child}});assert.deepEqual(s.actors.child.living.development.constitutions,[{id:origin,nativeLaw:'godhood-v1',origin:'inherited',lineage:origin,expression:'dormant'}]);assert.equal(s.divineFirmaments.child,undefined);assert.equal(s.divinities.child,undefined);assert.equal(s.world.facts[fact].text,h.supremeInheritances[origin].apparition);assert.deepEqual(s.supremeBirths[fact].witnesses,['custodian','god']);assert.equal(s.actors.rival.knowledge.includes(fact),false);assert.throws(()=>registerGodhood(s,{divineFirmamentEnroll:{child:{law:'firm',talent:{group:'child-divine',disciplines:['godhood'],profile:'F'}}}}),/enrollment/);validateFamilies(s);validateInheritance(s);validateSupremeBirths(s);validateGodhood(s);});
test('Eyes analysis nodes and additional facets strengthen scoped jurisdiction authority, not unrelated structure checks',()=>{const s=grant(twelve(),eyes);act(s,awaken(eyes));act(s,evolve(eyes,1));act(s,evolve(eyes,2));const authority=use(a,'authority');s.actors.god.location='realm';s.targets['authority-god']=authority;const baseline=plan(s,authority).modifier;s.actors.god.location='hill';for(let i=0;i<18;i++)act(s,anatomy(eyes,'analysis',64));act(s,anatomy(eyes,'facet',64));act(s,anatomy(eyes,'facet',8));s.actors.god.location='realm';assert.equal(plan(s,authority).modifier,baseline+14);assert.equal(m(s).open.length,82);});
test('extra Origin axes increase bounded draw throughput without manufacturing essence',()=>{const s=grant(nascent(),origin);act(s,t('awaken-divine-trait',{subject:origin}));const axes=n=>t('open-inherited-anatomy',{subject:origin,group:'axis',amount:n});fill(s);act(s,axes(4));fill(s);act(s,axes(4));m(s).deu=0;const n=stock(s),result=act(s,gather(50000));assert.equal(result.deuGained,20000);assert.equal(stock(s),n-20000);});

import {withGodhoodRefinement} from './godhood-refinement.mjs';
import {nativeOffense} from './combat-offense.mjs';
import {combatExpenditure} from './combat-options.mjs';
import {fundingCeiling} from './combat-endurance.mjs';
test('attained delegated divine attack spends the granting deity rather than the recipient and exhausts its accepted grant on failure',()=>{
 const {s,x}=delegated();s.divineFirmamentLaws.firm=withGodhoodRefinement(s.divineFirmamentLaws.firm);
 x.combat={kind:'strike',opponent:b,damage:10,damageKind:'magical',scaling:'native'};
 assert.ok(plan(s,x,'other').reason);
 act(s,acceptGrant,'other');const p=plan(s,x,'other');assert.equal(p.reason,undefined,JSON.stringify(p));
 const output=nativeOffense(s,'other',x,{godhood:p});assert.ok(output.bonus>0);
 const before=m(s).deu,remaining=m(s).manifestation.remaining,dp=s.divinities.god.dp;
 const costs=combatExpenditure({action:p.action,godhood:p});assert.ok(costs.some(x=>x.resource==='DEU'&&x.owner===a&&x.amount===p.sourceDeu));assert.ok(costs.some(x=>x.resource==='divine-grant'&&x.owner===a));
 const owned=fundingCeiling(s,'other',{action:p.action,godhood:p});assert.ok(!owned||owned.limitedBy.every(x=>x.resource!=='DEU'&&x.resource!=='divine-manifestation-uses'));
 act(s,x,'other',false);assert.equal(m(s).deu,before-p.sourceDeu);assert.equal(m(s).manifestation.remaining,remaining-1);assert.equal(m(s).delegation.status,'spent');assert.equal(s.divinities.god.dp,dp);assert.ok(plan(s,x,'other').reason);
});

test('divine essence draw uses correlated source affinity and conserves finite essence',()=>{for(const [focus,gain] of [['affinity',50000],['origin',40000],['essence',30000]]){const s=lesser(setup('A',focus));m(s).deu=0;validateGodhood(s);const before=stock(s),dp=s.divinities.god.dp,clock=s.time;act(s,gather());assert.equal(m(s).deu,gain);assert.equal(stock(s),before-gain);assert.equal(s.divinities.god.dp,dp);assert.equal(s.time,clock+3);assert.equal(r(s),3);}});

test('congenital Origin Firmament expands actual divine reserve and finite intake only after spark ignition',()=>{
 const s=grant(setup(),origin),ordinary=setup();s.embodiedAscension=true;ordinary.embodiedAscension=true;
 assert.equal(godhoodView(s,a).godhood.essence.capacity,godhoodView(ordinary,a).godhood.essence.capacity);spark(s);spark(ordinary);
 assert.equal(godhoodView(s,a).godhood.essence.capacity,3*godhoodView(ordinary,a).godhood.essence.capacity);assert.equal(m(s).deu,m(ordinary).deu);m(s).deu=0;m(ordinary).deu=0;
 const n=stock(s);const ordinaryGain=plan(ordinary,gather()).gain,actual=act(s,gather()).deuGained;assert.equal(actual,3*ordinaryGain);assert.equal(stock(s),n-actual);assert.equal(m(s).proofs.length,1);assert.equal(m(s).inheritedOpen,undefined);assert.deepEqual(godhoodView(s,a).godhood.inheritedArchitectures,[]);validateGodhood(s);
});
test('congenital Eternal Jurisdiction discerns real local evidence before expression without assigning a domain',()=>{
 const s=grant(spark(),eyes);s.embodiedAscension=true;s.actors.god.knowledge=s.actors.god.knowledge.filter(k=>k!=='domain-fact');const x=t('discern-jurisdiction',{subject:'hearth'});act(s,x,a,false);assert.ok(!s.actors.god.knowledge.includes('domain-fact'));act(s,x);assert.ok(s.actors.god.knowledge.includes('domain-fact'));assert.equal(m(s).domain,undefined);assert.equal(m(s).proofs.length,1);assert.deepEqual(godhoodView(s,a).godhood.inheritedArchitectures,[]);validateGodhood(s);
});
test('congenital Unbroken Origin triples existing paid continuity recovery without reviving a dead actor',()=>{
 const s=grant(continuity(),unbroken);s.embodiedAscension=true;s.actors.god.living.health.maxHp=200;s.actors.god.living.health.hp=50;const x=at('restore-continuity'),p=plan(s,x),balance=m(s).continuity.balance;assert.equal(p.heal,120);act(s,x);assert.equal(s.actors.god.living.health.hp,170);assert.equal(m(s).continuity.balance,balance-s.divineFirmamentLaws.firm.apex.recoveryCost);s.actors.god.living.health.hp=0;assert.ok(plan(s,x).reason);assert.deepEqual(godhoodView(s,a).godhood.inheritedArchitectures,[]);validateGodhood(s);
});
test('congenital Celestial Dynasty enlarges existing network storage and conserves actual delegated charge',()=>{
 const s=grant(twelve(),blood);s.embodiedAscension=true;act(s,at('deposit-network',{amount:2000000}));const {x}=guest(s),n=m(s).network.balance;act(s,x,'other');assert.equal(m(s).network.balance,n-12500);assert.equal(s.divineFirmaments.other,undefined);assert.deepEqual(godhoodView(s,a).godhood.inheritedArchitectures,[]);validateGodhood(s);
});


test('Unbroken Divine Origin binds a finite early continuity reserve without granting apex attainment',()=>{
 const s=grant(seventh(),unbroken);s.embodiedAscension=true;fill(s);const x=op('bind-continuity'),ordinary=structuredClone(s);delete ordinary.embodiedAscension;
 assert.equal(plan(ordinary,x).reason,'divine-capability');const before=m(s).deu;act(s,x);assert.equal(m(s).deu,before-20000000);assert.deepEqual(m(s).continuity,{balance:0,restored:false});
 assert.equal(plan(s,op('restore-continuity')).reason,'divine-capability');act(s,op('deposit-continuity','hearth',{amount:20000000}));assert.equal(m(s).deu,before-40000000);
 s.actors.god.living.health.maxHp=200;s.actors.god.living.health.hp=50;const recovery=op('restore-continuity');act(s,recovery,a,false);assert.equal(m(s).continuity.balance,10000000);assert.equal(s.actors.god.living.health.hp,50);
 assert.equal(act(s,recovery).hpRestored,120);assert.equal(s.actors.god.living.health.hp,170);assert.equal(m(s).continuity.balance,0);assert.equal(m(s).continuity.restored,false);assert.equal(r(s),7);
 assert.equal(plan(s,recovery).reason,'divine-capability');s.actors.god.living.health.hp=0;assert.ok(plan(s,recovery).reason);validateGodhood(s);
});


test('earned continuity can deliberately restore multiple funded portions in a single apex recovery, without advancing or reviving',()=>{
 const s=thirteen();s.embodiedAscension=true;const h=s.actors.god.living.health;h.maxHp=1000;h.hp=100;
 const x=at('restore-continuity',{amount:3});x.godhood.seconds=12;
 const before=m(s).continuity.balance,rank=r(s),reserve=m(s).deu;assert.ok(before>=30000000);
 const legacy=structuredClone(s);delete legacy.embodiedAscension;assert.equal(plan(legacy,x).reason,'divine-capability');
 const empty=structuredClone(s);empty.divineFirmaments.god.continuity.balance=29999999;assert.equal(plan(empty,x).reason,'divine-capability');
 const failed=structuredClone(s);const failedHealth=failed.actors.god.living.health.hp;assert.equal(act(failed,x,a,false).reserveSpent,30000000);assert.equal(failed.actors.god.living.health.hp,failedHealth);
 const out=act(s,x);assert.equal(out.hpRestored,120);assert.equal(h.hp,220);assert.equal(m(s).continuity.balance,before-30000000);assert.equal(m(s).deu,reserve);assert.equal(r(s),rank);
 h.hp=0;assert.equal(plan(s,x).reason,'divine-capability');
});

test('Eyes of Eternal Jurisdiction compare a paid personal reading with its owner’s earlier observed source, without remote omniscience',()=>{
 const s=grant(nascent(),eyes);s.embodiedAscension=true;
 const x={location:'realm',progress:0,context:{actorId:a,description:'Trace the changing current of divine essence',dc:12,cost:0,seconds:5,uses:1,requiresKnowledge:['spring-fact'],successFacts:[]},godhoodUse:{law:'firm',mode:'spark',source:'spring',personal:{owner:a,name:'Celestial Measure',investment:2}}};
 const baseline=act(s,x);s.history={baseline:{result:{success:true,godhood:baseline}}};
 const next=structuredClone(x);next.godhoodUse.personal.reference='baseline';
 const ordinary=structuredClone(s);delete ordinary.embodiedAscension;assert.equal(plan(ordinary,next).reason,'divine-capability');
 const forged=structuredClone(next);forged.godhoodUse.personal.reference='unseen';assert.equal(plan(s,forged).reason,'divine-capability');
 const wrong=structuredClone(s);wrong.history.baseline.result.godhood.personalResonance.owner=c;assert.equal(plan(wrong,next).reason,'divine-capability');
 const foreign=structuredClone(s);foreign.history.baseline.result.success=false;assert.equal(plan(foreign,next).reason,'divine-capability');
 act(s,gather(),c);const current=stock(s),before=m(s).deu,dp=s.divinities[a].dp;
 const failed=act(s,next,a,false);assert.equal(failed.personalResonance,undefined);assert.equal(m(s).deu,before-1500);assert.equal(stock(s),current);
 const result=act(s,next);assert.equal(result.personalResonance.comparison.delta,current-baseline.personalResonance.remaining);assert.equal(result.personalResonance.comparison.observed,baseline.personalResonance.remaining);assert.equal(m(s).deu,before-3000);assert.equal(stock(s),current);assert.equal(s.divinities[a].dp,dp);assert.equal(r(s),2);
});
