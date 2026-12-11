import {withGrandFormations} from './runic-grand.mjs';
import {withRunicInfrastructure} from './runic-infrastructure.mjs';
import {withRunicEnterprise} from './runic-enterprise.mjs';
import {withRunicIndustry} from './runic-industry.mjs';
import {deepenRunicLaw} from './runic-evolution.mjs';
import {runicAptitudes,runicHeritage,withRunicIdentity} from './runic-identity.mjs';
import {populationWeights} from './inheritance.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fixture,currentFixture,resolve,resolveEncounter,validate,view,worldView,nextNpcTurn} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {candidateRunicLaw,orderCount} from './runic.mjs';
import {prepare,reconcile} from './bridge.mjs';
import {decode,decodeCurrent} from './cloud-adapter.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';
import {withRunicRefinement} from './runic-refinement.mjs';
const t=(kind,subject,extra={})=>({location:'yard',progress:0,runic:{law:'ra',kind,subject,seconds:2,dc:1,...extra}});
const gm=(s,inputs)=>resolve(s,{requestId:'gm-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs},'gm');
const q=(s,targetId,intent='cultivate-runic')=>({requestId:'act-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent,targetId,actorId:'a'});
const act=(s,k,i)=>resolve(s,q(s,k,i),'player');
const step=(s,k,i)=>{const r=act(s,k,i);assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);validate(r.state);return r.state;};
const reject=(s,k,reason='runic-capability',i)=>{const r=act(s,k,i);assert.equal(r.result.reason,reason);assert.equal(r.state,s);};
const rv=s=>view(s,'a','player').runic;
const entity=name=>({kind:'object',name,summary:name,links:[]});
const context=(site,application,extra={})=>({location:'yard',progress:0,context:{actorId:'a',description:'Test the inscription on an encountered mechanism',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:[],successFacts:[],...extra},runicUse:{site,application}});
function setup(intermediate=false,identity,current=false){let s=current?currentFixture():fixture();s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Artificer');s.actors.a.attribute=50;s.actors.a.mana=5000;let l=candidateRunicLaw(intermediate);if(identity){const h=runicHeritage(),k=identity.trait;if(k)s.actors.a.living.development={ancestry:{lineages:[h.inheritanceCatalog[k].lineage]},constitutions:[{id:k,nativeLaw:"runic-v1",origin:"inherited",lineage:h.inheritanceCatalog[k].lineage,expression:"dormant"}],potential:[]};const r=gm(s,{inheritanceCatalog:h.inheritanceCatalog,supremeInheritances:h.supremeInheritances});assert.equal(r.result.status,"committed",r.result.detail);s=r.state;l=withRunicIdentity(l);if(identity.evolution)l=deepenRunicLaw(l,identity.upperGrades===true);}if(identity?.industry)l=withRunicIndustry(l);if(identity?.enterprise)l=withRunicEnterprise(l);if(identity?.infrastructure)l=withRunicInfrastructure(l);if(identity?.grand)l=withGrandFormations(l);l.materials={plate:{tolerance:20,durability:20,families:identity?.grand?['thermal','light','structure']:['thermal','light']},wood:{tolerance:identity?.evolution?10:identity?4:2,durability:identity?.evolution?10:identity?4:2,families:['structure']}};l.cores={crystal:{capacity:50,throughput:20}};if(current)l=withRunicRefinement(l);const items={plate:{name:'Metal plate',kind:'material'},wood:{name:'Wood blank',kind:'material'},crystal:{name:'Mana crystal',kind:'core'}},entities={supplier:entity('Supply depot')},targets={},runicPatterns={},runicSites={};for(const k of ['plate','crystal','wood'])targets['get-'+k]={location:'yard',progress:0,goods:{kind:'gather',item:k,vendor:'supplier',quantity:intermediate===2?30:10,price:0,cost:0,seconds:1,dc:0,uses:1}};for(const k of ['thermal-warm','light-illuminate','precision-1','reinforcement-1'])targets['study-'+k]=t('study-glyph',k);const glyphs=[['thermal-warm'],['thermal-warm','precision-1'],['thermal-warm','light-illuminate'],['thermal-warm','precision-1'],['thermal-warm','light-illuminate','precision-1','reinforcement-1']];for(let n=1;n<=5;n++){const p='pattern-'+n,site='site-'+n;runicPatterns[p]={law:'ra',name:p,glyphs:glyphs[n-1],material:'plate',...(n>=4?{core:'crystal'}:{})};runicSites[site]={location:'yard',pattern:p};entities[site]=entity(site);targets['draft-'+n]=t('draft-pattern',p);targets['practice-'+n]=t('practice-pattern',p);targets['inscribe-'+n]=t('inscribe',site);targets['use-'+n]=context(site,'warm');targets['order-'+n]=t('advance-order',n);if(n>=4)targets['charge-'+n]=t('charge-core',site,{amount:20});}if(identity){targets.assess=t('assess-runic',undefined);delete targets.assess.runic.subject;if(identity.trait)targets.express=t('awaken-runic-trait',identity.trait);}const r=gm(s,{items,entities,stocks:{a:{},supplier:{plate:intermediate===2?30:10,wood:intermediate===2?30:10,crystal:intermediate===2?30:10}},runicLaws:{ra:l},runicPatterns,runicSites,runicEnroll:{a:{law:'ra',...(identity?{talent:identity.talent??'F',focus:identity.focus??'glyph-comprehension'}:{})}},targets});assert.equal(r.result.status,'committed',r.result.detail);s=r.state;for(const k of ['plate','crystal','wood'])s=step(s,'get-'+k,'gather');return s;}
function study(s,k){while((rv(s).study[k]??0)<s.runicLaws.ra.glyphs[k].study)s=step(s,'study-'+k);return s;}
function mastered(s,n){for(const k of s.runicPatterns['pattern-'+n].glyphs)s=study(s,k);s=step(s,'draft-'+n);while(s.runic.a.patterns['pattern-'+n]<s.runicLaws.ra.mastery)s=step(s,'practice-'+n);return s;}
function through(n,s=setup()){for(let i=1;i<=n;i++){s=mastered(s,i);s=step(s,'inscribe-'+i);if(i>=4)s=step(s,'charge-'+i);s=step(s,'use-'+i,'attempt');s=step(s,'order-'+i);}return s;}
test('RA-01 candidate catalogue retains recovered counts and rejects incompatible grammar and materials',()=>{const s=setup(),l=s.runicLaws.ra,gs=Object.values(l.glyphs);assert.equal(orderCount,16);assert.equal(gs.filter(g=>g.kind==='root').length,144);assert.equal(gs.filter(g=>g.kind==='modifier').length,64);const p=s.runicPatterns['pattern-1'];for(const patch of [{glyphs:['precision-1','thermal-warm']},{glyphs:['thermal-warm','precision-1','precision-2']},{material:'wood'},{glyphs:['thermal-warm','thermal-warm']},{glyphs:['thermal-warm','light-illuminate','thermal-cool']}])assert.equal(gm(s,{runicPatterns:{bad:{...p,...patch}}}).result.reason,'world-definition');});
test('five foundational Orders require studied grammar, practiced inscriptions and successful application',()=>{let s=setup();s.time=100000;reject(s,'order-1');reject(s,'draft-1');reject(s,'study-precision-1');s=mastered(s,1);reject(s,'order-1');s=step(s,'inscribe-1');reject(s,'order-1');s=step(s,'use-1','attempt');s=step(s,'order-1');s=throughRemaining(s);assert.equal(rv(s).order.number,5);assert.equal(rv(s).order.name,'Array Architect');assert.equal(Object.keys(rv(s).artifacts).length,5);assert.equal(s.goods.stocks.a.plate,5);assert.equal(s.goods.stocks.a.crystal,8);assert.equal(s.runicArtifacts['site-5'].proven,true);});
function throughRemaining(s){for(let n=s.runic.a.order+1;n<=5;n++){s=mastered(s,n);s=step(s,'inscribe-'+n);if(n>=4)s=step(s,'charge-'+n);s=step(s,'use-'+n,'attempt');s=step(s,'order-'+n);}return s;}
test('inscription consumes actual materials on attempts and never grants mastery or progress on failure',()=>{const s=mastered(setup(),1),n=structuredClone(s);n.actors.a.attribute=10;n.actors.a.proficiency=0;n.targets['inscribe-1'].runic.dc=20;n.rng=0;const r=act(n,'inscribe-1');assert.equal(r.result.success,false);assert.equal(r.result.manaDelta,-3);assert.equal(r.state.goods.stocks.a.plate,9);assert.equal(r.state.runicArtifacts,undefined);const empty=structuredClone(s);delete empty.goods.stocks.a.plate;reject(empty,'inscribe-1','materials-or-tools');const a=step(s,'inscribe-1');reject(a,'inscribe-1');});
test('direct activation spends shared mana and material wear even when a contextual attempt fails',()=>{let s=step(mastered(setup(),1),'inscribe-1');const n=structuredClone(s);n.actors.a.attribute=10;n.actors.a.proficiency=0;n.targets['use-1'].context.dc=20;n.rng=0;const r=act(n,'use-1','attempt');assert.equal(r.result.success,false);assert.equal(r.result.manaDelta,-3);assert.equal(r.state.runicArtifacts['site-1'].integrity,19);assert.equal(r.state.runicArtifacts['site-1'].proven,false);reject(r.state,'order-1');reject(r.state,'use-1','attempt-exhausted','attempt');const poor=structuredClone(s);poor.actors.a.mana=2;reject(poor,'use-1','resource','attempt');});
test('core energy is prepaid from shared mana, bounded by capacity, spent on activation and never refilled automatically',()=>{let s=through(3);s=step(mastered(s,4),'inscribe-4');reject(s,'use-4','runic-capability','attempt');const v=s.actors.a.mana;s=step(s,'charge-4');assert.equal(s.actors.a.mana,v-20);assert.equal(s.runicArtifacts['site-4'].charge,20);const a=act(s,'use-4','attempt');assert.equal(a.result.manaDelta,0);assert.equal(a.result.runeUse.chargeDelta,-4);assert.equal(a.state.runicArtifacts['site-4'].charge,16);assert.equal(a.state.runicArtifacts['site-4'].integrity,18);const n=structuredClone(s);n.runicArtifacts['site-4'].charge=40;reject(n,'charge-4');n.runicArtifacts['site-4'].charge=51;assert.throws(()=>validate(n),/invalid runic artifact/);});
test('runtime pattern uses reusable material grammar, known manual and contextual application limits',()=>{let s=through(2);const p={law:'ra',name:'New inspection lamp',glyphs:['light-illuminate','precision-1'],material:'plate',manual:'fact-guide'},r=gm(s,{entities:{guide:entity('Runic guide'),lamp:entity('Lamp')},facts:{'fact-guide':{entityId:'guide',text:'Lamp diagram',kind:'fact',discovery:'narrative'}},runicPatterns:{lamp:p},runicSites:{lamp:{location:'yard',pattern:'lamp'}},targets:{draftLamp:t('draft-pattern','lamp'),practiceLamp:t('practice-pattern','lamp'),inscribeLamp:t('inscribe','lamp'),useLamp:context('lamp','illuminate')}});assert.equal(r.result.status,'committed',r.result.detail);s=study(r.state,'light-illuminate');reject(s,'draftLamp');const a=resolve(s,{requestId:'learn-guide',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-guide']}},'gm');assert.equal(a.result.status,'committed');s=step(a.state,'draftLamp');for(let i=0;i<4;i++)s=step(s,'practiceLamp');s=step(s,'inscribeLamp');assert.equal(gm(s,{targets:{wrong:context('lamp','warm')}}).result.reason,'world-definition');const b=act(s,'useLamp','attempt');assert.equal(b.result.success,true);assert.equal(b.result.manaDelta,-4);assert.equal(worldView(b.state,'player','a').runicArtifacts,undefined);});
test('runic activation persists and replays exactly once; legacy state remains valid',()=>{const s=step(mastered(setup(),1),'inscribe-1'),req=q(s,'use-1','attempt'),committed=resolve(s,req,'player');assert.equal(committed.result.status,'committed');assert.throws(()=>decodeCurrent(JSON.stringify(s),s.campaignId),/legacy-embodiment/);const n=decode(JSON.stringify(committed.state),'disposable'),r=resolve(s,req,'player');assert.deepEqual(resolve(n,req,'player').result,r.result);assert.deepEqual(resolve(n,req,'player'),{state:n,result:r.result});validate(fixture());const bad=structuredClone(s);bad.runic.a.order=1;assert.throws(()=>validate(bad),/unearned runic order/);});
test('independent NPC studies a glyph through the shared scheduler',()=>{const s=setup(),b={controller:'world',location:'yard',mana:100,attribute:50,proficiency:2,knowledge:[],living:ordinaryHuman('Scribe'),agency:{personality:{ambition:80,diligence:70,caution:20,compassion:50,sociability:20},relationships:{},goals:[{id:'study',intent:'cultivate-runic',targetId:'study-thermal-warm',motive:'growth',priority:50,repeat:false,done:false}],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}}};const o=gm(s,{actors:{b},runicEnroll:{b:{law:'ra'}}});assert.equal(o.result.status,'committed',o.result.detail);const r=resolve(o.state,nextNpcTurn(o.state,'world'),'world');assert.equal(r.result.npcAction.intent,'cultivate-runic');assert.equal(r.state.runic.b.study['thermal-warm'],1);assert.equal(r.state.runic.a.study['thermal-warm'],undefined);assert.equal(r.state.time,s.time+2);validate(r.state);});

function middleSetup(level=true,identity,current=false){let s=through(5,setup(level,identity,current));const actor={controller:'buyer',location:'yard',mana:0,attribute:50,proficiency:0,knowledge:[],living:ordinaryHuman('Recipient')};const patterns={extended:{law:'ra',name:'Long range lamp',glyphs:['light-illuminate','range-1','duration-1'],material:'plate'},triple:{law:'ra',name:'Thermal regulator',glyphs:['thermal-warm','thermal-cool','light-illuminate','capacity-1'],material:'plate',core:'crystal'}};const sites={portable:{location:'yard',pattern:'pattern-4',portable:true},extended:{location:'yard',pattern:'extended'},triple:{location:'yard',pattern:'triple'}};const targets={repair:t('repair-artifact','site-1'),portableBuild:t('inscribe','portable'),portableCharge:t('charge-core','portable',{amount:20}),portableUse:context('portable','warm'),offer:t('offer-artifact','portable',{other:'b'}),accept:t('accept-artifact','portable'),offerBack:t('offer-artifact','portable',{other:'a'}),link:t('link-core','site-5',{other:'site-4'}),transfer:t('transfer-charge','site-5',{other:'site-4',amount:3}),network:{...context('site-5','warm'),runicUse:{site:'site-5',application:'warm',network:true}},tripleLink:t('link-core','triple',{other:'site-4'}),tripleCharge:t('charge-core','triple',{amount:60}),tripleNetwork:{...context('triple','cool'),runicUse:{site:'triple',application:'cool',network:true}},tripleUse:context('triple','warm'),out:{location:'yard',progress:0,travel:{to:'annex',cost:0,seconds:5}},back:{location:'annex',progress:0,travel:{to:'yard',cost:0,seconds:5}},remote:{...context('extended','illuminate',{seconds:4}),location:'annex'},tooLong:{...context('extended','illuminate',{seconds:13}),location:'annex'},buyerUse:{...context('portable','warm',{actorId:'b'}),location:'annex'},buyerMove:{location:'yard',progress:0,travel:{to:'annex',cost:0,seconds:5}}};for(let i=6;i<=10;i++)targets['order-'+i]=t('advance-order',i);for(const [k,p] of Object.entries(patterns)){targets['draft-'+k]=t('draft-pattern',k);targets['practice-'+k]=t('practice-pattern',k);targets['inscribe-'+k]=t('inscribe',k);for(const g of p.glyphs)if(!s.targets['study-'+g])targets['study-'+g]=t('study-glyph',g);}s.actors.b=actor;const r=gm(s,{entities:Object.fromEntries(Object.keys(sites).map(k=>[k,entity(k)])),runicPatterns:patterns,runicSites:sites,targets});assert.equal(r.result.status,'committed',r.result.detail);return r.state;}
function buyer(s,k,i='cultivate-runic'){const r=resolve(s,{...q(s,k,i),actorId:'b'},'buyer');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);validate(r.state);return r.state;}
function middleMaster(s,k){for(const g of s.runicPatterns[k].glyphs)s=study(s,g);s=step(s,'draft-'+k);for(let i=0;i<4;i++)s=step(s,'practice-'+k);return step(s,'inscribe-'+k);}
function midThrough(n,s=middleSetup()){if(n>=6)s=step(step(s,'repair'),'order-6');if(n>=7){s=step(step(step(s,'portableBuild'),'portableCharge'),'portableUse','attempt');s=buyer(step(s,'offer'),'accept');s=step(s,'order-7');}if(n>=8){s=step(s,'link');s=step(s,'network','attempt');s=step(s,'order-8');}if(n>=9){s=middleMaster(s,'extended');s=step(s,'out','move');s=step(s,'remote','attempt');s=step(s,'back','move');s=step(s,'order-9');}if(n>=10){s=middleMaster(s,'triple');s=step(s,'tripleCharge');s=step(s,'tripleUse','attempt');s=step(s,'tripleLink');s=step(s,'charge-4');s=step(s,'tripleNetwork','attempt');s=step(s,'order-10');}return s;}
test('all intermediate Orders require distinct repair, transfer, network, range and expanded core proofs',()=>{let s=middleSetup();reject(s,'order-6');s=midThrough(10,s);assert.equal(rv(s).order.number,10);assert.equal(rv(s).order.name,'Infrastructure Architect');assert.equal(rv(s).artifacts.triple.grade,'masterwork');assert.equal(rv(s).artifacts.triple.capacity,60);assert.equal(s.runicArtifacts.triple.expanded,true);assert.equal(s.runicArtifacts.triple.networked,true);assert.equal(s.runicArtifacts.extended.extended,true);assert.equal(s.runicArtifacts.portable.owner,'b');assert.equal(s.runicArtifacts.portable.creator,'a');validate(s);});
test('repair consumes existing material and mana on attempt, only success repairs integrity',()=>{const s=middleSetup(),n=structuredClone(s);n.actors.a.attribute=10;n.actors.a.proficiency=0;n.targets.repair.runic.dc=20;n.rng=0;const r=act(n,'repair');assert.equal(r.result.success,false);assert.equal(r.result.manaDelta,-2);assert.equal(r.state.goods.stocks.a.plate,s.goods.stocks.a.plate-1);assert.equal(r.state.runicArtifacts['site-1'].integrity,19);reject(r.state,'order-6');const a=step(s,'repair');assert.equal(a.runicArtifacts['site-1'].integrity,20);reject(a,'repair');});
test('portable artifact transfer requires independent acceptance and retains creator proof and finite charge',()=>{let s=midThrough(6);s=step(step(step(s,'portableBuild'),'portableCharge'),'portableUse','attempt');const v=s.runicArtifacts.portable.charge;reject(s,'order-7');s=step(s,'offer');assert.equal(s.runicArtifacts.portable.owner,'a');s=buyer(s,'accept');assert.equal(s.runicArtifacts.portable.charge,v);s=step(s,'order-7');s=buyer(s,'offerBack');s=step(s,'accept');assert.equal(s.runicArtifacts.portable.owner,'a');s=buyer(step(s,'offer'),'accept');s=buyer(s,'buyerMove','move');assert.equal(view(s,'b','buyer').portableRunes.portable.location,'annex');s=buyer(s,'buyerUse','attempt');assert.equal(s.runicArtifacts.portable.charge,v-4);assert.equal(s.actors.b.mana,0);assert.equal(rv(s).order.number,7);});
test('linked network conserves finite charge and wears both inscriptions even on failed application',()=>{let s=midThrough(7);reject(s,'network','runic-capability','attempt');s=step(s,'link');const d=s.runicArtifacts['site-4'].charge,v=s.runicArtifacts['site-5'].charge;const a=step(s,'transfer');assert.equal(a.runicArtifacts['site-4'].charge,d-3);assert.equal(a.runicArtifacts['site-5'].charge,v+3);assert.equal(a.actors.a.mana,s.actors.a.mana);const n=structuredClone(a);n.actors.a.attribute=10;n.actors.a.proficiency=0;n.targets.network.context.dc=20;n.rng=0;const r=act(n,'network','attempt');assert.equal(r.result.success,false);assert.ok(r.result.runeUse.donorChargeDelta<0);assert.equal(r.state.runicArtifacts['site-4'].integrity,a.runicArtifacts['site-4'].integrity-1);assert.equal(r.state.runicArtifacts['site-5'].networked,undefined);assert.equal(r.state.runicArtifacts['site-4'].charge+r.state.runicArtifacts['site-5'].charge,d+v-8);reject(r.state,'order-8');s=step(a,'network','attempt');assert.equal(s.runicArtifacts['site-5'].networked,true);});
test('range and duration use registered route and actual extended time, mana and wear',()=>{let s=midThrough(8);s=middleMaster(s,'extended');s=step(s,'out','move');reject(s,'tooLong','runic-capability','attempt');const n=structuredClone(s);n.targets.back.travel.knowledge='unknown';reject(n,'remote','runic-capability','attempt');const v=s.actors.a.mana,r=act(s,'remote','attempt');assert.equal(r.result.success,true);assert.equal(r.result.elapsed,4);assert.equal(r.state.actors.a.location,'annex');assert.equal(r.state.actors.a.mana,v-10);assert.equal(r.state.runicArtifacts.extended.integrity,14);assert.equal(r.state.runicArtifacts.extended.extended,true);});
test('expanded cores require capacity glyph, extra transferred mana and proven triple-root network use',()=>{let s=midThrough(9);reject(s,'order-10');s=middleMaster(s,'triple');const v=s.actors.a.mana;s=step(s,'tripleCharge');assert.equal(s.actors.a.mana,v-60);assert.equal(s.runicArtifacts.triple.charge,60);assert.equal(s.runicArtifacts.triple.expanded,true);reject(s,'order-10');s=step(s,'tripleUse','attempt');reject(s,'order-10');const n=structuredClone(s);n.runicArtifacts.triple.charge=61;assert.throws(()=>validate(n),/invalid runic artifact/);});
test('new laws remain opt-in and linked action replay is idempotent',()=>{const legacy=through(5);assert.equal(rv(legacy).order.next,null);assert.equal(gm(legacy,{targets:{repair:t('repair-artifact','site-1')}}).result.reason,'world-definition');let s=midThrough(7);s=step(s,'link');const req=q(s,'transfer'),committed=resolve(s,req,'player');assert.equal(committed.result.status,'committed');assert.throws(()=>decodeCurrent(JSON.stringify(s),s.campaignId),/legacy-embodiment/);const n=decode(JSON.stringify(committed.state),'disposable');assert.deepEqual(resolve(n,req,'player').state,n);assert.equal(n.runicArtifacts['site-4'].charge,s.runicArtifacts['site-4'].charge-3);});
test('an attained artisan recharges a carried proven core after travel through the native action owner',async()=>{
 const {nativeProgressionOptions}=await import('./engine.mjs');
 let s=midThrough(6);s=step(step(step(s,'portableBuild'),'portableCharge'),'portableUse','attempt');
 s=step(s,'out','move');s.embodiedAscension=true;
 const artifact=s.runicArtifacts.portable,before=JSON.stringify(s);
 const opt=nativeProgressionOptions(s,'a','player').find(x=>x.kind==='charge-core'&&x.subject==='portable'&&x.source==='contextual');
 assert.ok(opt);assert.equal(opt.seconds,10);assert.ok(opt.amount>0);assert.equal(opt.manaCost,opt.amount);assert.equal(JSON.stringify(s),before);
 const req=q(s,opt.targetId,opt.intent),r=resolve(s,req,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);validate(r.state);
 assert.equal(r.state.time,s.time+10);assert.equal(r.state.actors.a.mana,s.actors.a.mana-opt.amount);
 assert.equal(r.state.runicArtifacts.portable.charge,artifact.charge+opt.amount);assert.equal(r.state.runicArtifacts.portable.integrity,artifact.integrity);assert.equal(r.state.runicArtifacts.portable.creator,artifact.creator);assert.equal(r.state.runic.a.order,s.runic.a.order);assert.deepEqual(resolve(r.state,req,'player'),r);
 const empty=structuredClone(s);empty.actors.a.mana=0;assert.ok(!nativeProgressionOptions(empty,'a','player').some(x=>x.kind==='charge-core'&&x.subject==='portable'));
});
test('NPC accepts an artifact only through its independently selected feasible goal',()=>{let s=midThrough(6);s=step(step(step(s,'portableBuild'),'portableCharge'),'portableUse','attempt');const c={controller:'world',location:'yard',mana:0,attribute:50,proficiency:0,knowledge:[],living:ordinaryHuman('Collector'),agency:{personality:{ambition:50,diligence:50,caution:20,compassion:50,sociability:20},relationships:{},goals:[{id:'receive',intent:'cultivate-runic',targetId:'accept',motive:'growth',priority:50,repeat:false,done:false}],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}}};const r=gm(s,{actors:{c},targets:{offerNpc:t('offer-artifact','portable',{other:'c'})}});assert.equal(r.result.status,'committed',r.result.detail);s=r.state;assert.equal(nextNpcTurn(s,'world'),null);s=step(s,'offerNpc');assert.equal(s.runicArtifacts.portable.owner,'a');const a=resolve(s,nextNpcTurn(s,'world'),'world');assert.equal(a.result.success,true,JSON.stringify(a.result));assert.equal(a.result.npcAction.targetId,'accept');assert.equal(a.state.runicArtifacts.portable.owner,'c');assert.equal(a.state.actors.c.agency.goals[0].done,true);assert.equal(rv(step(a.state,'order-7')).order.number,7);});

function apexSetup(identity){let s=midThrough(10,middleSetup(2,identity));const npc={controller:'world',location:'yard',mana:0,attribute:50,proficiency:0,knowledge:[],living:ordinaryHuman('Workshop operator'),agency:{personality:{ambition:50,diligence:50,caution:20,compassion:50,sociability:20},relationships:{},goals:[{id:'operate',intent:'attempt',targetId:'operate',motive:'growth',priority:50,repeat:false,done:false}],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}}};const final={law:'ra',name:'Unified formation',glyphs:['thermal-warm','thermal-cool','light-illuminate','light-dim'],material:'plate',core:'crystal'},sites={source:{location:'yard',pattern:'pattern-4'},realmSite:{location:'annex',pattern:'pattern-4'},final:{location:'yard',pattern:'final'}},entities={yard:{...entity('Home realm'),kind:'realm'},annex:{...entity('Other realm'),kind:'realm'},...Object.fromEntries(Object.keys(sites).map(k=>[k,entity(k)]))};const at=(k,subject,extra={})=>({...t(k,subject,extra),location:'annex'}),use=(site,extra={})=>({...context(site,'warm'),runicUse:{site,application:'warm',...extra}}),targets={sourceBuild:t('inscribe','source'),sourceCharge:t('charge-core','source',{amount:40}),sourceUse:use('source'),sourceLink:t('link-core','site-4',{other:'source'}),route:t('route-charge','triple',{other:'source',amount:10}),array:use('triple',{array:true}),commission:t('commission-construct','triple',{other:'c'}),operate:{...use('triple',{construct:true}),context:context('triple','warm',{actorId:'c'}).context},realmBuild:at('inscribe','realmSite'),realmCharge:at('charge-core','realmSite',{amount:40}),realmUse:{...use('realmSite'),location:'annex'},realmLink:t('link-realm','triple',{other:'realmSite',fact:'fact-realm'}),relay:{...use('realmSite',{relay:'triple'}),context:context('realmSite','warm',{requiresKnowledge:['fact-realm'],successFacts:['fact-relay']}).context},repairTriple:t('repair-artifact','triple'),authority:t('raise-authority','triple',{application:'warm'}),authorityUse:use('triple',{authority:true}),studyDim:t('study-glyph','light-dim'),draftFinal:t('draft-pattern','final'),practiceFinal:t('practice-pattern','final'),buildFinal:t('inscribe','final'),chargeFinal:t('charge-core','final',{amount:50}),useFinal:use('final'),linkFinal:t('link-core','final',{other:'triple'}),authorityFinal:t('raise-authority','final',{application:'warm'}),unified:use('final',{authority:true,array:true})};for(let i=11;i<=16;i++)targets['order-'+i]=t('advance-order',i);const r=gm(s,{actors:{c:npc},entities,facts:{'fact-realm':{entityId:'annex',text:'Known realm endpoint',kind:'fact',discovery:'narrative'},'fact-relay':{entityId:'annex',text:'Relay observation',kind:'fact',discovery:'resolved'}},runicPatterns:{final},runicSites:sites,targets});assert.equal(r.result.status,'committed',r.result.detail);return r.state;}
function readyRoute(s=apexSetup()){s=step(step(step(s,'sourceBuild'),'sourceCharge'),'sourceUse','attempt');return step(s,'sourceLink');}
function apexThrough(n,s=readyRoute(),completeFinal=state=>step(state,'order-16')){if(n>=11&&s.runic.a.order<11)s=step(step(s,'route'),'order-11');if(n>=12&&s.runic.a.order<12)s=step(step(step(s,'charge-4'),'array','attempt'),'order-12');if(n>=13&&s.runic.a.order<13){s=step(s,'commission');const r=resolve(s,nextNpcTurn(s,'world'),'world');assert.equal(r.result.success,true,JSON.stringify(r.result));s=step(r.state,'order-13');}if(n>=14&&s.runic.a.order<14){s=step(s,'out','move');s=step(step(step(s,'realmBuild'),'realmCharge'),'realmUse','attempt');s=step(s,'back','move');const r=resolve(s,{requestId:'know-realm',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-realm']}},'gm');assert.equal(r.result.status,'committed',r.result.detail);s=step(step(step(r.state,'realmLink'),'relay','attempt'),'order-14');}if(n>=15&&s.runic.a.order<15){s=step(s,'repairTriple');s=step(step(step(s,'authority'),'authorityUse','attempt'),'order-15');}if(n>=16&&s.runic.a.order<16){s=step(s,'repairTriple');s=step(step(s,'studyDim'),'studyDim');s=step(s,'draftFinal');for(let i=0;i<4;i++)s=step(s,'practiceFinal');s=step(step(step(s,'buildFinal'),'chargeFinal'),'useFinal','attempt');s=completeFinal(step(step(step(s,'linkFinal'),'authorityFinal'),'unified','attempt'));}return s;}
test('all six advanced Orders require distinct successful native proofs through Supreme Architect',async()=>{const {nativeProgressionOptions}=await import('./engine.mjs');const s=apexThrough(16,readyRoute(),state=>{
 state.embodiedAscension=true;validate(state);
 const available=n=>nativeProgressionOptions(n,'a','player').find(x=>x.kind==='advance-order'&&x.subject===16);
 assert.equal(available(state).targetId,'order-16');delete state.targets['order-16'];validate(state);
 const before=JSON.stringify(state),option=available(state);assert.ok(option);assert.equal(option.source,'contextual');assert.equal(JSON.stringify(state),before);
 const drained=structuredClone(state);drained.actors.a.mana=0;assert.equal(available(drained),undefined);
 const unproven=structuredClone(state);delete unproven.runicArtifacts.final.apex.unified;assert.equal(available(unproven),undefined);
 const request=q(state,option.targetId),out=resolve(state,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(out.state.actors.a.mana,state.actors.a.mana-option.manaCost);assert.deepEqual(resolve(out.state,request,'player'),out);validate(out.state);return out.state;
 });assert.equal(rv(s).order.number,16);assert.equal(rv(s).order.name,'Supreme Architect');assert.equal(rv(s).artifacts.final.grade,'sovereign');assert.equal(s.runicArtifacts.final.apex.unified,true);assert.equal(s.runicArtifacts.triple.apex.construct,true);assert.equal(s.runicArtifacts.triple.apex.realmUsed,true);});
test('multi-hop routing conserves charge, wears each relay, rejects cycles and insufficient capacity',()=>{let s=readyRoute();reject(s,'order-11');const d=s.runicArtifacts,n=structuredClone(s);n.runicArtifacts['site-4'].donor='triple';reject(n,'route');const poor=structuredClone(s);poor.runicArtifacts.source.charge=9;reject(poor,'route');const r=act(s,'route');assert.equal(r.result.success,true);assert.deepEqual(r.result.runicCultivation.path,['triple','site-4','source']);for(const k of ['triple','site-4','source'])assert.equal(r.state.runicArtifacts[k].integrity,d[k].integrity-1);assert.equal(r.state.runicArtifacts.source.charge,d.source.charge-10);assert.equal(r.state.runicArtifacts.triple.charge,d.triple.charge+10);assert.equal(r.state.actors.a.mana,s.actors.a.mana);});
test('coordinated array charges each compatible inscription on failure and success without double resolution',()=>{let s=apexThrough(11);s=step(s,'charge-4');reject(s,'order-12');const n=structuredClone(s);n.actors.a.attribute=10;n.actors.a.proficiency=0;n.targets.array.context.dc=20;n.rng=0;const r=act(n,'array','attempt');assert.equal(r.result.success,false);assert.equal(r.result.runeUse.charges.length,2);assert.equal(r.state.runicArtifacts.triple.apex.array,undefined);assert.equal(r.state.targets.array.context.uses,0);assert.equal(r.state.actors.a.mana,n.actors.a.mana);for(const c of r.result.runeUse.charges)assert.equal(r.state.runicArtifacts[c.site].charge,n.runicArtifacts[c.site].charge+c.chargeDelta);const a=step(s,'array','attempt');assert.equal(a.runicArtifacts.triple.apex.array,true);});
test('commissioned constructs run only through an independent eligible NPC action using prepaid charge',()=>{let s=apexThrough(12);assert.equal(nextNpcTurn(s,'world'),null);reject(s,'order-13');s=step(s,'commission');reject(s,'order-13');const v=s.runicArtifacts.triple.charge,t=s.time,r=resolve(s,nextNpcTurn(s,'world'),'world');assert.equal(r.result.npcAction.targetId,'operate');assert.equal(r.state.actors.c.mana,0);assert.equal(r.state.time,t+2);assert.equal(r.state.runicArtifacts.triple.charge,v-11);assert.equal(r.state.runicArtifacts.triple.apex.construct,true);assert.equal(r.state.actors.c.agency.goals[0].done,true);});
test('realm relay requires earned binding, known endpoint and actual energy at both sites',()=>{let s=apexThrough(13);reject(s,'realmLink');s=apexThrough(14,s);assert.equal(s.actors.a.location,'yard');assert.ok(s.actors.a.knowledge.includes('fact-relay'));assert.equal(s.runicArtifacts.realmSite.charge,32);assert.equal(s.runicArtifacts.triple.apex.realm.site,'realmSite');assert.equal(rv(s).order.number,14);});
test('authority requires successful scoped operation and active duration, with additional stored mana cost',()=>{let s=step(apexThrough(14),'repairTriple');reject(s,'authorityUse','runic-capability','attempt');s=step(s,'authority');reject(s,'order-15');const n=structuredClone(s);n.time=n.runicArtifacts.triple.apex.authority.until;reject(n,'authorityUse','runic-capability','attempt');const wrong=structuredClone(s);wrong.targets.authorityUse.runicUse.application='cool';reject(wrong,'authorityUse','runic-capability','attempt');const r=act(s,'authorityUse','attempt');assert.equal(r.result.success,true);assert.equal(r.result.runeUse.charges[0].chargeDelta,-15);assert.equal(r.state.runicArtifacts.triple.apex.authorityUsed,true);});
test('advanced law is opt-in and route journal replays exactly once',()=>{const legacy=midThrough(10);assert.equal(rv(legacy).order.next,null);assert.equal(gm(legacy,{targets:{bad:t('route-charge','triple',{other:'site-4',amount:1})}}).result.reason,'world-definition');const s=readyRoute(),req=q(s,'route'),committed=resolve(s,req,'player');assert.equal(committed.result.status,'committed');assert.throws(()=>decodeCurrent(JSON.stringify(s),s.campaignId),/legacy-embodiment/);const n=decode(JSON.stringify(committed.state),'disposable');assert.deepEqual(resolve(n,req,'player').state,n);assert.equal(n.runicArtifacts.source.charge,s.runicArtifacts.source.charge-10);const forged=structuredClone(s);forged.runicArtifacts.triple.apex={unified:true};assert.throws(()=>validate(forged),/invalid runic artifact/);});
test('runtime-defined construct operations remain feasible while the creator is elsewhere, and relay facts cannot exceed endpoint scope',()=>{let s=step(apexThrough(13),'repairTriple');const r=gm(s,{targets:{remoteWorkshop:{...structuredClone(s.targets.operate),progress:0,context:{...structuredClone(s.targets.operate.context),description:'Operate newly registered workshop apparatus',uses:1}}}});assert.equal(r.result.status,'committed',r.result.detail);s=step(r.state,'out','move');s.actors.c.agency.goals.push({id:'new-work',intent:'attempt',targetId:'remoteWorkshop',motive:'duty',priority:50,repeat:false,done:false});const a=resolve(s,nextNpcTurn(s,'world'),'world');assert.equal(a.result.success,true);assert.equal(a.state.actors.a.location,'annex');assert.equal(a.state.actors.c.location,'yard');assert.equal(a.state.runicArtifacts.triple.charge,s.runicArtifacts.triple.charge-11);s=apexThrough(14,apexThrough(13));const bad=structuredClone(s);bad.targets.relay.context.uses=1;bad.targets.relay.context.successFacts=['fact-home'];bad.world.facts['fact-home']={entityId:'yard',text:'Unrelated observation',kind:'fact',discovery:'resolved',revision:bad.revision};reject(bad,'relay','runic-capability','attempt');});

const identitySetup=(trait,talent='F')=>setup(2,{trait,talent,focus:'glyph-comprehension'});
test('correlated Runic aptitude is private until paid assessment and affects study gains',()=>{let s=identitySetup(undefined,'C');assert.equal(rv(s).aptitudes,undefined);s=step(s,'study-thermal-warm');assert.equal(rv(s).study['thermal-warm'],2);s=step(s,'assess');assert.equal(rv(s).potential,'C');assert.equal(rv(s).aptitudes['glyph-comprehension'],'B');assert.equal(rv(s).aptitudes['material-resonance'],'D');assert.equal(Object.keys(rv(s).aptitudes).length,7);const n=structuredClone(s);n.actors.a.living.development.potential.find(p=>p.group==='runic-authority').profile='SS';assert.throws(()=>validate(n),/correlated runic aptitude/);});
test('Runic catalogue registers shared grade-first birth inheritance and regional apparition',()=>{const h=runicHeritage();assert.equal(Object.keys(h.supremeInheritances).length,6);assert.equal(Object.keys(h.traits).length,41);assert.equal(h.inheritanceCatalog['living-codex-of-creation'].name,'Living Codex of Creation');let s=identitySetup();const r=gm(s,{inheritancePools:{runic:{nativeLaw:'runic-v1',traits:Object.keys(h.traits),weights:populationWeights}},entities:{region:{kind:'region',name:'Vale',summary:'Region',links:[]}},birthRegions:{region:['yard']}});assert.equal(r.result.status,'committed',r.result.detail);s=r.state;s.rng=Math.imul(999999-1013904223,4276115653)>>>0;const child={controller:'world',location:'yard',mana:0,attribute:10,proficiency:0,knowledge:[],living:ordinaryHuman('Child'),agency:{personality:{ambition:50,diligence:50,caution:20,compassion:50,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};const n=gm(s,{actors:{child},lifecycles:{child:{ageSeconds:0}},inheritanceGenerate:{child:['runic']},runicEnroll:{child:{law:'ra',talent:'F',focus:'glyph-comprehension'}}});assert.equal(n.result.status,'committed',n.result.detail);assert.equal(Object.keys(n.state.supremeBirths).length,1);assert.equal(n.state.actors.child.living.development.constitutions[0].expression,'dormant');assert.deepEqual(view(n.state,'child','world').runic.constitutions,[]);});
test('Living Codex studies multiple eligible glyphs from known runtime manual but grants no mastery',()=>{const k='living-codex-of-creation';let s=identitySetup(k);reject(s,'express');s=through(1,s);s=step(s,'express');const p={law:'ra',name:'New lamp diagram',glyphs:['light-illuminate','thermal-cool'],material:'plate',manual:'fact-manual'},r=gm(s,{entities:{manual:entity('Manual')},facts:{'fact-manual':{entityId:'manual',text:'Known lamp design',kind:'fact',discovery:'narrative'}},runicPatterns:{lamp:p},targets:{read:t('study-codex','lamp')}});assert.equal(r.result.status,'committed',r.result.detail);s=r.state;reject(s,'read');const a=resolve(s,{requestId:'learn-manual',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-manual']}},'gm');assert.equal(a.result.status,'committed');s=a.state;const mana=s.actors.a.mana;s=step(s,'read');assert.equal(s.actors.a.mana,mana-3);assert.equal(rv(s).study['light-illuminate'],1);assert.equal(rv(s).study['thermal-cool'],1);assert.equal(rv(s).patterns.lamp,undefined);s=step(s,'read');reject(s,'read');});
test('Origin Material Vessel enables one explicit adapted family with extra load and wear',()=>{let s=through(1,identitySetup('origin-material-vessel'));const p={law:'ra',name:'Adapted wood inscription',glyphs:['thermal-warm'],material:'wood',adapted:true},r=gm(s,{entities:{adapted:entity('Adapted blank')},runicPatterns:{adapted:p},runicSites:{adapted:{location:'yard',pattern:'adapted'}},targets:{draftAdapted:t('draft-pattern','adapted'),practiceAdapted:t('practice-pattern','adapted'),buildAdapted:t('inscribe','adapted'),useAdapted:context('adapted','warm')}});assert.equal(r.result.status,'committed',r.result.detail);s=r.state;reject(s,'draftAdapted');s=step(s,'express');s=step(s,'draftAdapted');for(let i=0;i<4;i++)s=step(s,'practiceAdapted');s=step(s,'buildAdapted');assert.equal(rv(s).patterns.adapted.load,4);assert.equal(rv(s).patterns.adapted.wear,2);s=step(s,'useAdapted','attempt');assert.equal(s.runicArtifacts.adapted.integrity,2);assert.equal(gm(s,{runicPatterns:{bad:{...p,glyphs:['thermal-warm','light-illuminate']}}}).result.reason,'world-definition');});
test('Heaven’s Inscription Hand improves actual practice without bypassing material or proof',()=>{let s=through(1,identitySetup('heavens-inscription-hand'));s=step(s,'express');s=study(s,'precision-1');s=step(s,'draft-2');s=step(s,'practice-2');assert.equal(rv(s).patterns['pattern-2'].practice,2);reject(s,'inscribe-2');s=step(s,'practice-2');const v=s.goods.stocks.a.plate;s=step(s,'inscribe-2');assert.equal(s.goods.stocks.a.plate,v-1);reject(s,'order-2');});
test('Infinite Resonance Network reduces linked operation expenditure without creating energy',()=>{let s=midThrough(7,middleSetup(2,{trait:'infinite-resonance-network'}));s=step(s,'express');s=step(s,'link');const sum=s.runicArtifacts['site-4'].charge+s.runicArtifacts['site-5'].charge,r=act(s,'network','attempt');assert.equal(r.result.success,true);assert.equal(r.state.runicArtifacts['site-4'].charge+r.state.runicArtifacts['site-5'].charge,sum-6);assert.equal(r.state.actors.a.mana,s.actors.a.mana);assert.equal(rv(step(r.state,'order-8')).order.number,8);});
test('Primordial Construct Matrix improves paid commissioning and NPC operation but not agency',()=>{let s=apexThrough(12,readyRoute(apexSetup({trait:'primordial-construct-matrix'})));s=step(s,'express');assert.equal(nextNpcTurn(s,'world'),null);const mana=s.actors.a.mana;s=step(s,'commission');assert.equal(s.actors.a.mana,mana-3);const charge=s.runicArtifacts.triple.charge,r=resolve(s,nextNpcTurn(s,'world'),'world');assert.equal(r.result.success,true);assert.equal(r.state.runicArtifacts.triple.charge,charge-11);assert.equal(r.state.actors.c.agency.goals[0].done,true);});
test('First Architect Sigil extends scoped authority without bypassing finite core expenditure',()=>{let s=step(apexThrough(14,readyRoute(apexSetup({trait:'first-architect-sigil'}))),'repairTriple');s=step(s,'express');s=step(s,'authority');assert.equal(s.runicArtifacts.triple.apex.authority.until,s.time+180);const v=s.runicArtifacts.triple.charge;s.time+=130;const r=act(s,'authorityUse','attempt');assert.equal(r.result.success,true);assert.equal(r.state.runicArtifacts.triple.charge,v-15);assert.equal(rv(step(r.state,'order-15')).order.number,15);});
test('lesser inherited trait expression costs mana, retains grade and replay; prior laws remain unchanged',()=>{const k='runic-heritage-glyph-comprehension-divine',s=identitySetup(k),req=q(s,'express'),committed=resolve(s,req,'player');assert.equal(committed.result.status,'committed');assert.throws(()=>decodeCurrent(JSON.stringify(s),s.campaignId),/legacy-embodiment/);const n=decode(JSON.stringify(committed.state),'disposable');assert.deepEqual(resolve(n,req,'player').state,n);assert.equal(n.actors.a.mana,s.actors.a.mana-4);assert.equal(view(n,'a','player').inheritances[0].grade,'divine');assert.equal(rv(n).order.number,0);assert.equal(rv(setup(2)).constitutions,undefined);});
const evo=k=>({trait:k,evolution:true});
function addRunic(s,targets,rest={}){const r=gm(s,{...rest,targets});assert.equal(r.result.status,'committed',r.result.detail);return r.state;}
function evolutionTargets(s,k,first,second){return addRunic(s,{evolve1:t('evolve-runic-trait',k,{amount:1,other:first}),evolve2:t('evolve-runic-trait',k,{amount:2,other:second})});}
function evolve(s,k,first,second){s=evolutionTargets(step(s,'express'),k,first,second);reject(s,'evolve2');return step(step(s,'evolve1'),'evolve2');}
test('six opt-in architectures require expressed inheritance, ordered paid native proofs and retain grade',()=>{const old=withRunicIdentity(candidateRunicLaw(2)),l=deepenRunicLaw(old),k='living-codex-of-creation';assert.equal(Object.values(l.identity.traits).filter(t=>t.architecture).length,6);assert.equal(Object.values(old.identity.traits).filter(t=>t.architecture).length,0);let s=evolutionTargets(through(3,setup(2,evo(k))),k,'site-1','site-3');reject(s,'evolve1');s=step(s,'express');reject(s,'evolve2');const mana=s.actors.a.mana;s=step(s,'evolve1');assert.equal(s.actors.a.mana,mana-12);assert.equal(rv(s).constitutions[0].architecture.stage,1);s=step(s,'evolve2');assert.equal(s.actors.a.mana,mana-32);assert.equal(rv(s).constitutions[0].architecture.stage,2);assert.equal(rv(s).order.number,3);assert.equal(view(s,'a','player').inheritances[0].grade,'supreme');reject(s,'evolve2');const n=structuredClone(s);n.runic.a.architecture[k][1]='site-1';assert.throws(()=>validate(n),/invalid runic architecture evidence/);});
test('Living Codex Constellation completes multiple eligible glyph studies from known manual but not mastery',async()=>{const {nativeProgressionOptions}=await import('./engine.mjs');const k='living-codex-of-creation';let s=evolve(through(3,setup(2,evo(k))),k,'site-1','site-3');const p={law:'ra',name:'New cooling lamp',glyphs:['thermal-cool','light-dim'],material:'plate',manual:'fact-manual'};s=addRunic(s,{draftNew:t('draft-pattern','new')},{entities:{manual:entity('Manual')},facts:{'fact-manual':{entityId:'manual',text:'Known design',kind:'fact',discovery:'narrative'}},runicPatterns:{new:p}});assert.ok(!nativeProgressionOptions(s,'a','player').some(x=>x.kind==='interpret-codex'&&x.subject==='new'));const r=resolve(s,{requestId:'known-design',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-manual']}},'gm');assert.equal(r.result.status,'committed');s=r.state;const before=JSON.stringify(s),option=nativeProgressionOptions(s,'a','player').find(x=>x.kind==='interpret-codex'&&x.subject==='new');assert.ok(option);assert.equal(option.manaCost,6);assert.equal(JSON.stringify(s),before);const mana=s.actors.a.mana,req=q(s,option.targetId),out=resolve(s,req,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);s=out.state;assert.deepEqual(resolve(s,req,'player').state,s);assert.ok(!nativeProgressionOptions(s,'a','player').some(x=>x.kind==='interpret-codex'&&x.subject==='new'));assert.equal(s.actors.a.mana,mana-6);assert.equal(rv(s).study['thermal-cool'],2);assert.equal(rv(s).study['light-dim'],2);assert.equal(rv(s).patterns.new,undefined);s=step(s,'draftNew');assert.equal(rv(s).patterns.new.practice,0);});
test('Myriad Material Crucible permits two adapted root families with explicit additional load and wear',()=>{const k='origin-material-vessel';let s=through(3,setup(2,evo(k)));s=step(s,'express');const patterns={adapted:{law:'ra',name:'Wood heat',glyphs:['thermal-warm'],material:'wood',adapted:true},dual:{law:'ra',name:'Wood lamp and heater',glyphs:['thermal-warm','light-illuminate'],material:'wood',adapted:2}};s=addRunic(s,{draftAdapt:t('draft-pattern','adapted'),practiceAdapt:t('practice-pattern','adapted'),buildAdapt:t('inscribe','adapted'),useAdapt:context('adapted','warm'),draftDual:t('draft-pattern','dual'),practiceDual:t('practice-pattern','dual'),buildDual:t('inscribe','dual')},{runicPatterns:patterns,entities:{adapted:entity('Adapted blank'),dual:entity('Dual blank')},runicSites:{adapted:{location:'yard',pattern:'adapted'},dual:{location:'yard',pattern:'dual'}}});reject(s,'draftDual');s=step(s,'draftAdapt');for(let i=0;i<4;i++)s=step(s,'practiceAdapt');s=step(step(s,'buildAdapt'),'useAdapt','attempt');s=evolutionTargets(s,k,'site-1','adapted');s=step(step(s,'evolve1'),'evolve2');s=step(s,'draftDual');assert.equal(rv(s).patterns.dual.load,8);assert.equal(rv(s).patterns.dual.wear,4);for(let i=0;i<4;i++)s=step(s,'practiceDual');const wood=s.goods.stocks.a.wood;s=step(s,'buildDual');assert.equal(s.goods.stocks.a.wood,wood-1);assert.equal(s.runicArtifacts.dual.proven,false);});
test('Perfect Inscription Loom transfers compatible practice but requires actual final practice and construction',async()=>{const {nativeProgressionOptions}=await import('./engine.mjs');const k='heavens-inscription-hand';let s=evolve(through(5,setup(2,evo(k))),k,'site-2','site-5');const p={law:'ra',name:'Runtime heat circuit',glyphs:['thermal-warm','reinforcement-1'],material:'plate'};s=addRunic(s,{draftNew:t('draft-pattern','new'),practiceNew:t('practice-pattern','new'),buildNew:t('inscribe','new')},{runicPatterns:{new:p},entities:{new:entity('New plate')},runicSites:{new:{location:'yard',pattern:'new'}}});const choice=()=>nativeProgressionOptions(s,'a','player').find(x=>x.kind==='imprint-pattern'&&x.subject==='new');assert.equal(choice(),undefined);s=step(s,'draftNew');const option=choice();assert.ok(option);assert.equal(option.manaCost,6);assert.equal(option.other,'pattern-1');s=step(s,option.targetId);assert.equal(rv(s).patterns.new.practice,3);reject(s,'buildNew');assert.equal(choice(),undefined);s=step(step(s,'practiceNew'),'buildNew');assert.equal(s.runicArtifacts.new.proven,false);});
test('Boundless Resonance Bridge transfers finite local charge without requiring an installed link or earning network proof',async()=>{const {nativeProgressionOptions}=await import('./engine.mjs');const k='infinite-resonance-network';let s=evolve(midThrough(10,middleSetup(2,evo(k))),k,'site-5','triple');const before=JSON.stringify(s),option=nativeProgressionOptions(s,'a','player').find(x=>x.kind==='bridge-charge'&&x.subject==='site-4');assert.ok(option);assert.equal(JSON.stringify(s),before);const a=s.runicArtifacts['site-4'],b=s.runicArtifacts[option.other],req=q(s,option.targetId),r=resolve(s,req,'player');assert.equal(r.result.success,true);assert.equal(r.result.manaDelta,-3);assert.equal(r.state.runicArtifacts['site-4'].charge,a.charge+option.amount);assert.equal(r.state.runicArtifacts[option.other].charge,b.charge-option.amount);assert.equal(r.state.runicArtifacts['site-4'].integrity,a.integrity-1);assert.equal(r.state.runicArtifacts['site-4'].donor,undefined);assert.equal(r.state.runicArtifacts['site-4'].networked,undefined);assert.deepEqual(resolve(r.state,req,'player').state,r.state);const n=structuredClone(s);n.runicArtifacts[option.other].charge=0;assert.ok(!nativeProgressionOptions(n,'a','player').some(x=>x.targetId===option.targetId));});
test('Eternal Foundry is an earned local workshop available without Supreme inheritance, repairs two artifacts using real materials and charge',async()=>{const {nativeProgressionOptions}=await import('./engine.mjs');let s=apexThrough(13,readyRoute(apexSetup({evolution:true})));s=addRunic(s,{batch:t('foundry-repair','site-2',{other:'site-3'})});reject(s,'batch');const foundry=nativeProgressionOptions(s,'a','player').find(x=>x.kind==='raise-foundry'&&x.subject==='triple');assert.ok(foundry);s=step(s,foundry.targetId);assert.equal(rv(s).foundry.active,true);const v=s.goods.stocks.a.plate,charge=s.runicArtifacts.triple.charge;s=step(s,'batch');assert.equal(s.goods.stocks.a.plate,v-2);assert.equal(s.runicArtifacts.triple.charge,charge-4);assert.equal(s.runicArtifacts['site-2'].integrity,20);assert.equal(s.runicArtifacts['site-3'].integrity,20);reject(s,'batch');const n=structuredClone(s);n.time=n.runic.a.foundry.until;reject(n,'batch');});
test('Foundry of Ten Thousand Forms constructs two mastered runtime patterns in one paid workshop action, with no automatic proof',()=>{const k='primordial-construct-matrix';let s=evolve(apexThrough(13,readyRoute(apexSetup(evo(k)))),k,'triple','triple');const sites={one:{location:'yard',pattern:'pattern-1'},two:{location:'yard',pattern:'pattern-4'}};s=addRunic(s,{foundry:t('raise-foundry','triple'),batchBuild:t('foundry-inscribe','one',{other:'two'})},{entities:{one:entity('First blank'),two:entity('Second blank')},runicSites:sites});s=step(s,'foundry');const plate=s.goods.stocks.a.plate,crystal=s.goods.stocks.a.crystal,v=s.runicArtifacts.triple.charge,mana=s.actors.a.mana;const poor=structuredClone(s);poor.goods.stocks.a.plate=1;reject(poor,'batchBuild','materials-or-tools');s=step(s,'batchBuild');assert.equal(s.goods.stocks.a.plate,plate-2);assert.equal(s.goods.stocks.a.crystal,crystal-1);assert.equal(s.runicArtifacts.triple.charge,v-4);assert.equal(s.actors.a.mana,mana-11);for(const id of ['one','two']){assert.equal(s.runicArtifacts[id].charge,0);assert.equal(s.runicArtifacts[id].proven,false);}reject(s,'batchBuild');});
test('Everlasting Architect Seal renews active scoped authority with paid mana and core wear, never revives expired authority',async()=>{const {nativeProgressionOptions}=await import('./engine.mjs');const k='first-architect-sigil';let s=evolve(apexThrough(15,readyRoute(apexSetup(evo(k)))),k,'triple','triple');const v=s.runicArtifacts.triple.apex.authority.until;s.time=v-20;const charge=s.runicArtifacts.triple.charge,mana=s.actors.a.mana,option=nativeProgressionOptions(s,'a','player').find(x=>x.kind==='renew-authority'&&x.subject==='triple');assert.ok(option);s=step(s,option.targetId);assert.equal(s.runicArtifacts.triple.apex.authority.until,v+60);assert.equal(s.runicArtifacts.triple.apex.authority.application,'warm');assert.equal(s.runicArtifacts.triple.charge,charge-4);assert.equal(s.actors.a.mana,mana-8);const n=structuredClone(s);n.time=n.runicArtifacts.triple.apex.authority.until;assert.ok(!nativeProgressionOptions(n,'a','player').some(x=>x.kind==='renew-authority'&&x.subject==='triple'));});
test('failed evolution pays mana without stage and replay is idempotent; earlier identity law cannot register evolution',()=>{const k='living-codex-of-creation';let s=evolutionTargets(step(through(3,setup(2,evo(k))),'express'),k,'site-1','site-3');const n=structuredClone(s);n.actors.a.attribute=10;n.actors.a.proficiency=0;n.targets.evolve1.runic.dc=20;n.rng=0;const r=act(n,'evolve1');assert.equal(r.result.success,false);assert.equal(r.result.manaDelta,-12);assert.equal(r.state.runic.a.architecture,undefined);const req=q(s,'evolve1'),committed=resolve(s,req,'player');assert.equal(committed.result.status,'committed');assert.throws(()=>decodeCurrent(JSON.stringify(s),s.campaignId),/legacy-embodiment/);const after=decode(JSON.stringify(committed.state),'disposable');assert.deepEqual(resolve(after,req,'player').state,after);assert.equal(gm(identitySetup(k),{targets:{bad:t('evolve-runic-trait',k,{amount:1,other:'site-1'})}}).result.reason,'world-definition');});
test('failed workshop construction spends both materials and core energy, expiration or travel prevents operation',()=>{const k='primordial-construct-matrix';let s=evolve(apexThrough(13,readyRoute(apexSetup(evo(k)))),k,'triple','triple');s=addRunic(s,{foundry:t('raise-foundry','triple'),buildBoth:t('foundry-inscribe','one',{other:'two'})},{entities:{one:entity('First blank'),two:entity('Second blank')},runicSites:{one:{location:'yard',pattern:'pattern-1'},two:{location:'yard',pattern:'pattern-4'}}});s=step(s,'foundry');const expired=structuredClone(s);expired.time=expired.runic.a.foundry.until;reject(expired,'buildBoth');const remote=step(s,'out','move');assert.equal(rv(remote).foundry.active,false);const n=structuredClone(s);n.actors.a.attribute=10;n.actors.a.proficiency=0;n.targets.buildBoth.runic.dc=20;n.rng=0;const r=act(n,'buildBoth');assert.equal(r.result.success,false);assert.equal(r.result.manaDelta,-11);assert.equal(r.state.goods.stocks.a.plate,n.goods.stocks.a.plate-2);assert.equal(r.state.goods.stocks.a.crystal,n.goods.stocks.a.crystal-1);assert.equal(r.state.runicArtifacts.triple.charge,n.runicArtifacts.triple.charge-4);assert.equal(r.state.runicArtifacts.one,undefined);assert.equal(r.state.runicArtifacts.two,undefined);});

test('upper-grade Runic evolution is opt-in, preserves Supreme and inheritance grades, requires two paid proofs',()=>{const l=withRunicIdentity(candidateRunicLaw(2)),k='runic-heritage-glyph-comprehension-legendary',old=deepenRunicLaw(l),expanded=deepenRunicLaw(l,true);assert.equal(Object.values(old.identity.traits).filter(t=>t.architecture).length,6);assert.equal(Object.values(expanded.identity.traits).filter(t=>t.architecture).length,13);assert.equal(expanded.identity.traits[k].gift,undefined);let s=evolutionTargets(through(3,setup(2,{...evo(k),upperGrades:true})),k,'site-1','site-3');reject(s,'evolve1');s=step(s,'express');reject(s,'evolve2');const mana=s.actors.a.mana;s=step(step(s,'evolve1'),'evolve2');assert.equal(s.actors.a.mana,mana-22);assert.equal(rv(s).constitutions[0].architecture.stage,2);assert.equal(rv(s).order.number,3);assert.equal(view(s,'a','player').inheritances[0].grade,'legendary');reject(s,'evolve2');});
test('upper-grade repair evolution spends material and grants bounded restoration, not new Order evidence',()=>{const k='runic-heritage-material-resonance-legendary';let s=evolve(midThrough(6,middleSetup(2,{...evo(k),upperGrades:true})),k,'site-1','site-1');s=addRunic(s,{repairLater:t('repair-artifact','site-2')});s.runicArtifacts['site-2'].integrity=10;validate(s);const items=s.goods.stocks.a.plate,mana=s.actors.a.mana;s=step(s,'repairLater');assert.equal(s.goods.stocks.a.plate,items-1);assert.equal(s.actors.a.mana,mana-2);assert.equal(s.runicArtifacts['site-2'].integrity,17);assert.equal(rv(s).order.number,6);});
test('upper-grade evolution cannot be attached to an earlier law or falsified by unrelated artifact proof',()=>{const k='runic-heritage-glyph-comprehension-legendary';const old=through(3,setup(2,evo(k)));assert.equal(gm(old,{targets:{bad:t('evolve-runic-trait',k,{amount:1,other:'site-1'})}}).result.reason,'world-definition');let s=evolve(through(3,setup(2,{...evo(k),upperGrades:true})),k,'site-1','site-3');s.runic.a.architecture[k][1]='site-1';assert.throws(()=>validate(s),/invalid runic architecture evidence/);});

function industrialSetup(enterprise=false,order=13,infrastructure=false,grand=false){let s=apexThrough(order,readyRoute(apexSetup({industry:true,enterprise,infrastructure,grand})));const r=gm(s,{items:{widget:{name:'Tempered fitting',kind:'material'},scrap:{name:'Waste metal',kind:'material'}},recipes:{temper:{inputs:{plate:2},tools:{wood:1},outputs:{widget:1},failure:{scrap:1}}},stocks:{c:{}},targets:{permit:t('authorize-production','triple',{other:'temper',application:'warm',amount:2}),revoke:t('revoke-production','triple'),produce:t('operate-production','triple',{other:'temper',application:'warm',amount:2,seconds:4}),chargeIndustrial:t('charge-core','triple',{amount:20}),repairIndustrial:t('repair-artifact','triple')},accounts:['a','b','c']});assert.equal(r.result.status,'committed',r.result.detail);s=r.state;s.actors.c.mana=0;s.goods.stocks.c={plate:6,wood:1};s.economy.balances.a=10;s.economy.balances.b=100;return s;}
test('industrial production requires owner permission, pays finite inputs and core energy and retains tools',()=>{let s=industrialSetup();reject(s,'produce');s=step(s,'permit');const v=s.runicArtifacts.triple;if(v.integrity<8)s=step(s,'repairIndustrial');if(s.runicArtifacts.triple.charge<22)s=step(s,'chargeIndustrial');const before=s.runicArtifacts.triple,stock=s.goods.stocks.a.plate,mana=s.actors.a.mana,now=s.time;s=step(s,'produce');assert.equal(s.goods.stocks.a.plate,stock-4);assert.equal(s.goods.stocks.a.widget,2);assert.equal(s.goods.stocks.a.wood,30);assert.equal(s.actors.a.mana,mana);assert.equal(s.runicArtifacts.triple.charge,before.charge-22);assert.equal(s.runicArtifacts.triple.integrity,before.integrity-8);assert.equal(s.time,now+4);s=step(s,'revoke');reject(s,'produce');});
test('a commissioned NPC can choose production through its own routine using its own supplies',()=>{let s=step(industrialSetup(),'permit');if(s.runicArtifacts.triple.integrity<8)s=step(s,'repairIndustrial');if(s.runicArtifacts.triple.charge<22)s=step(s,'chargeIndustrial');s.actors.c.agency.goals.push({id:'produce',intent:'cultivate-runic',targetId:'produce',motive:'growth',priority:50,repeat:false,done:false});s.actors.c.agency.routine.nextAt=s.time;validate(s);const stock=s.goods.stocks.a.plate,r=resolve(s,nextNpcTurn(s,'world'),'world');assert.equal(r.result.success,true,JSON.stringify(r.result));assert.equal(r.result.npcAction.targetId,'produce');assert.equal(r.state.goods.stocks.c.widget,2);assert.equal(r.state.goods.stocks.c.plate,2);assert.equal(r.state.goods.stocks.c.wood,1);assert.equal(r.state.goods.stocks.a.plate,stock);assert.equal(r.state.actors.c.agency.goals.at(-1).done,true);validate(r.state);});
test('priced portable artifacts require exact independent acceptance and conserve coin and proof',()=>{let s=industrialSetup();s=buyer(s,'offerBack');s=step(s,'accept');s=addRunic(s,{sale:t('offer-artifact-sale','portable',{other:'b',amount:25}),purchase:t('accept-artifact-sale','portable',{amount:25}),wrongPrice:t('accept-artifact-sale','portable',{amount:20}),cancelSale:t('cancel-artifact-offer','portable')});s=step(s,'sale');const request=k=>({...q(s,k),actorId:'b'});assert.equal(resolve(s,request('accept'),'buyer').result.reason,'runic-capability');assert.equal(resolve(s,request('wrongPrice'),'buyer').result.reason,'runic-capability');const poor=structuredClone(s);poor.economy.balances.b=24;assert.equal(resolve(poor,request('purchase'),'buyer').result.reason,'funds');const original=structuredClone(s.runicArtifacts.portable);s=buyer(s,'purchase');assert.deepEqual([s.economy.balances.a,s.economy.balances.b],[35,75]);assert.equal(s.runicArtifacts.portable.owner,'b');assert.equal(s.runicArtifacts.portable.creator,'a');assert.equal(s.runicArtifacts.portable.charge,original.charge);assert.equal(s.runicArtifacts.portable.salePrice,undefined);assert.equal(s.runicArtifacts.portable.proven,true);});

test('failed industrial work consumes both recipe inputs and core energy but produces only registered failure byproducts',()=>{let s=step(industrialSetup(),'permit');if(s.runicArtifacts.triple.integrity<8)s=step(s,'repairIndustrial');if(s.runicArtifacts.triple.charge<22)s=step(s,'chargeIndustrial');s.actors.a.attribute=10;s.actors.a.proficiency=0;s.targets.produce.runic.dc=20;s.rng=0;const q0=q(s,'produce'),r=resolve(s,q0,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,false);assert.equal(r.state.goods.stocks.a.widget,undefined);assert.equal(r.state.goods.stocks.a.scrap,2);assert.equal(r.state.goods.stocks.a.plate,s.goods.stocks.a.plate-4);assert.equal(r.state.runicArtifacts.triple.charge,s.runicArtifacts.triple.charge-22);assert.equal(r.state.runicArtifacts.triple.integrity,s.runicArtifacts.triple.integrity-8);assert.deepEqual(resolve(r.state,q0,'player').state,r.state);validate(r.state);});
test('portable estate settlement retains maker, proof and energy, clears offers, and leaves fixed infrastructure with its original owner',()=>{let s=industrialSetup();s=buyer(s,'offerBack');s=step(s,'accept');s=addRunic(s,{salePending:t('offer-artifact-sale','portable',{other:'c',amount:8}),will:{location:'yard',progress:0,estate:{kind:'bequeath',owner:'a',beneficiary:'b',seconds:3,cost:0,uses:1}},claim:{location:'yard',progress:0,estate:{kind:'inherit',owner:'a',beneficiary:'b',seconds:3,cost:0,uses:1}},fatal:{location:'yard',progress:0,physical:{onSuccess:{damage:100,fatal:true},onFailure:{damage:100,fatal:true}}}},{lifecycles:{a:{ageSeconds:100}},stocks:{b:{}}});s=step(step(s,'salePending'),'will','bequeath');const prior=structuredClone(s.runicArtifacts.portable);s=step(s,'fatal','practice');const claim={...q(s,'claim','inherit'),actorId:'b'},o=resolve(s,claim,'buyer');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.deepEqual(o.result.legacy.runes,['portable']);assert.equal(o.state.runicArtifacts.portable.owner,'b');assert.equal(o.state.runicArtifacts.portable.creator,'a');assert.equal(o.state.runicArtifacts.portable.charge,prior.charge);assert.equal(o.state.runicArtifacts.portable.integrity,prior.integrity);assert.equal(o.state.runicArtifacts.portable.proven,true);assert.equal(o.state.runicArtifacts.portable.offer,undefined);assert.equal(o.state.runicArtifacts.portable.salePrice,undefined);assert.equal(o.state.runicArtifacts.triple.owner,'a');assert.deepEqual(resolve(o.state,claim,'buyer').state,o.state);validate(o.state);});

const enterpriseNpc=(name,location='yard')=>({controller:'world',location,mana:100,attribute:50,proficiency:0,knowledge:[],living:ordinaryHuman(name),agency:{personality:{ambition:50,diligence:50,caution:20,compassion:50,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}}});
const guildTerms={organisation:'guild',role:'worker',wage:3};
function enterpriseTurn(s,id,intent,target){s.actors[id].agency.goals=[{id:'work',intent,targetId:target,motive:'duty',priority:50,repeat:false,done:false}];s.actors[id].agency.routine.nextAt=s.time;const req={...q(s,id,'npc-turn'),actorId:id},r=resolve(s,req,'world');assert.equal(r.result.status,'committed',JSON.stringify({actor:id,intent,target,result:r.result}));assert.equal(r.result.success,true);validate(r.state);return {req,...r};}
function enterpriseSetup(order=13,infrastructure=false,grand=false){let s=industrialSetup(true,order,infrastructure,grand);s=addRunic(s,{joinGuild:{location:'yard',progress:0,organisation:{id:'guild',kind:'join',seconds:2,cost:0,uses:1}},offerGuild:t('offer-enterprise','triple',guildTerms),acceptGuild:t('accept-enterprise','triple',guildTerms),depositPlate:t('enterprise-deposit','triple',{item:'plate',amount:4}),depositWood:t('enterprise-deposit','triple',{item:'wood',amount:1}),produceGuild:t('enterprise-produce','triple',{other:'temper',application:'warm',amount:2,seconds:4})},{actors:{d:enterpriseNpc('Guild treasurer')},entities:{guild:entity('Artificers Guild')},accounts:['guild','d'],stocks:{triple:{}},organisations:{guild:{roles:{manager:{title:'Treasurer',rank:2,permissions:['appoint','treasury']},worker:{title:'Artisan',rank:1,permissions:[]}},members:{d:{role:'manager'}},entryRole:'worker',open:true,objectives:{}}}});s.economy.balances.guild=100;s=enterpriseTurn(s,'c','join','joinGuild').state;while(s.runicArtifacts.triple.integrity<8)s=step(s,'repairIndustrial');while(s.runicArtifacts.triple.charge<22)s=step(s,'chargeIndustrial');assert.ok(s.runicArtifacts.triple.integrity>=8&&s.runicArtifacts.triple.charge>=22,'Workshop must have enough integrity and energy for two production units');s=step(step(s,'permit'),'offerGuild');s=enterpriseTurn(s,'d','cultivate-runic','acceptGuild').state;s=enterpriseTurn(s,'c','cultivate-runic','depositPlate').state;s=enterpriseTurn(s,'c','cultivate-runic','depositWood').state;return s;}
test('institutional agreement and independently scheduled paid production use the shared action journal exactly once',()=>{const s=enterpriseSetup(),before=s.runicArtifacts.triple.charge,now=s.time,r=enterpriseTurn(s,'c','cultivate-runic','produceGuild');assert.equal(r.result.npcAction.targetId,'produceGuild');assert.equal(r.result.runicCultivation.coinDelta,6);assert.equal(r.state.economy.balances.guild,94);assert.equal(r.state.economy.balances.c,6);assert.deepEqual(r.state.goods.stocks.triple,{wood:1,widget:2});assert.equal(r.state.runicArtifacts.triple.charge,before-22);assert.equal(r.state.time,now+4);assert.equal(r.state.runicArtifacts.triple.owner,'a');assert.deepEqual(resolve(r.state,r.req,'world').state,r.state);});
test('institutional freight spends the shared directed travel time and moves the actual NPC courier once',()=>{let s=enterpriseSetup(14);s=enterpriseTurn(s,'c','cultivate-runic','produceGuild').state;const at=(kind,subject,extra={})=>({...t(kind,subject,extra),location:'annex'});s=addRunic(s,{commissionSecond:at('commission-construct','realmSite',{other:'e'}),operateSecond:{...context('realmSite','warm',{actorId:'e'}),location:'annex',runicUse:{site:'realmSite',application:'warm',construct:true}},permitSecond:at('authorize-production','realmSite',{other:'temper',application:'warm',amount:2}),offerSecond:at('offer-enterprise','realmSite',guildTerms),acceptSecond:at('accept-enterprise','realmSite',guildTerms),freight:t('enterprise-freight','triple',{other:'realmSite',item:'widget',amount:2,route:'out',seconds:7})},{actors:{e:enterpriseNpc('Annex operator','annex')},stocks:{realmSite:{}}});s=step(step(s,'out','move'),'commissionSecond');s=enterpriseTurn(s,'e','attempt','operateSecond').state;s=step(step(s,'permitSecond'),'offerSecond');s=enterpriseTurn(s,'d','move','out').state;s=enterpriseTurn(s,'d','cultivate-runic','acceptSecond').state;s=enterpriseTurn(s,'d','move','back').state;const now=s.time,r=enterpriseTurn(s,'d','cultivate-runic','freight');assert.deepEqual(r.result.movement,{from:'yard',to:'annex'});assert.equal(r.state.time,now+7);assert.equal(r.state.actors.d.location,'annex');assert.equal(r.state.goods.stocks.triple.widget,undefined);assert.equal(r.state.goods.stocks.realmSite.widget,2);assert.deepEqual(resolve(r.state,r.req,'world').state,r.state);});

function infrastructureSetup(){let s=enterpriseSetup(13,true);const service={site:'triple',application:'warm',units:1,price:3},attempt=(dc)=>({location:'yard',progress:0,context:{actorId:'b',description:'Use regulated heating to test a material',dc,cost:0,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},utilityAccess:service});s=addRunic(s,{openHeat:t('open-utility','triple',{application:'warm',price:3,amount:2,seconds:4}),closeHeat:t('close-utility','triple'),heatUse:attempt(1),heatFail:attempt(20),heatCraft:{location:'yard',progress:0,goods:{kind:'craft',recipe:'temper',cost:0,seconds:2,dc:1,uses:1},utilityAccess:service}});while(s.runicArtifacts.triple.integrity<=8)s=step(s,'repairIndustrial');while(s.runicArtifacts.triple.charge<22)s=step(s,'chargeIndustrial');return s;}
test('public utility capacity and tariffs are consumed once by the existing contextual action, including failure',()=>{let s=infrastructureSetup();const request=()=>({...q(s,'heatUse','attempt'),actorId:'b'});assert.equal(resolve(s,request(),'buyer').result.reason,'utility-unavailable');const core=s.runicArtifacts.triple.charge;s=enterpriseTurn(s,'d','cultivate-runic','openHeat').state;assert.equal(s.runicArtifacts.triple.charge,core-22);assert.equal(s.runicArtifacts.triple.utility.remaining,2);const req=request(),o=resolve(s,req,'buyer');assert.equal(o.result.success,true);assert.equal(o.result.publicService.coinDelta,-3);assert.equal(o.state.economy.balances.b,97);assert.equal(o.state.economy.balances.guild,103);assert.equal(o.state.runicArtifacts.triple.utility.remaining,1);assert.deepEqual(resolve(o.state,req,'buyer').state,o.state);s=o.state;s.actors.b.attribute=10;s.actors.b.proficiency=0;s.rng=0;const fail=resolve(s,{...q(s,'heatFail','attempt'),actorId:'b'},'buyer');assert.equal(fail.result.status,'committed');assert.equal(fail.result.success,false);assert.equal(fail.result.publicService.remaining,0);assert.equal(fail.state.economy.balances.b,94);assert.equal(fail.state.economy.balances.guild,106);validate(fail.state);});
test('utility-dependent ordinary crafting uses the existing goods resolver and expires against shared chronology',()=>{let s=infrastructureSetup();reject(s,'heatCraft','utility-unavailable','craft');s=enterpriseTurn(s,'d','cultivate-runic','openHeat').state;const prior=s.goods.stocks.a.plate,request=q(s,'heatCraft','craft'),r=resolve(s,request,'player');assert.equal(r.result.success,true);assert.equal(r.result.publicService.coinDelta,-3);assert.equal(r.state.goods.stocks.a.plate,prior-2);assert.equal(r.state.goods.stocks.a.widget,1);assert.equal(r.state.economy.balances.a,7);assert.equal(r.state.economy.balances.guild,103);assert.equal(r.state.runicArtifacts.triple.utility.remaining,1);assert.deepEqual(resolve(r.state,request,'player').state,r.state);s=r.state;s.time=s.runicArtifacts.triple.utility.until;const o=resolve(s,{...q(s,'heatUse','attempt'),actorId:'b'},'buyer');assert.equal(o.result.reason,'utility-unavailable');validate(s);});

function grandSetup(mode){
 let s=enterpriseSetup(14,true,true);s.organisations.guild.members.a={role:'manager',joinedAt:s.revision,standing:0};validate(s); // Seed test membership only.
 const app=mode==='ward'?'brace':'align',glyph='structure-'+app,keys=['grandA','grandB','grandC'],pattern={law:'ra',name:'Territorial node',glyphs:[glyph],material:'plate',core:'crystal'};
 const targets={learnGrand:t('study-glyph',glyph),draftGrand:t('draft-pattern','grandPattern'),practiceGrand:t('practice-pattern','grandPattern'),establishGrand:t('establish-formation',keys[0],{nodes:keys.slice(1),application:mode,seconds:6}),activateGrand:t('activate-formation',keys[0]),suspendGrand:t('suspend-formation',keys[0]),maintainGrand:t('maintain-formation',keys[0]),dismantleGrand:t('dismantle-formation',keys[0])};
 for(let i=0;i<keys.length;i++){const k=keys[i];targets['build-'+k]=t('inscribe',k);targets['charge-'+k]=t('charge-core',k,{amount:50});targets['recharge-'+k]=t('charge-core',k,{amount:10});targets['proof-'+k]=context(k,app);targets['commission-'+k]=t('commission-construct',k,{other:'c'});targets['operate-'+k]={...context(k,app,{actorId:'c'}),runicUse:{site:k,application:app,construct:true}};targets['permit-'+k]=t('authorize-production',k,{other:'temper',application:app,amount:2});targets['offer-'+k]=t('offer-enterprise',k,guildTerms);targets['accept-'+k]=t('accept-enterprise',k,guildTerms);targets['deposit-'+k]=t('enterprise-deposit',k,{item:'plate',amount:2});targets['repair-'+k]=t('repair-artifact',k);if(i){targets['link-'+k]=t('link-core',k,{other:keys[i-1]});targets['network-'+k]={...context(k,app),runicUse:{site:k,application:app,network:true}};}}
 targets.grandHazard={location:'yard',progress:0,physical:{onSuccess:{damage:10,damageKind:'environment'},onFailure:{damage:10,damageKind:'environment'}},formationAccess:{site:keys[0],mode:'ward'}};
 targets.grandTask={location:'yard',progress:0,context:{actorId:'a',description:'Precisely align a structural mechanism',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},formationAccess:{site:keys[0],mode:'engineering'}};
 delete targets[mode==='ward'?'grandTask':'grandHazard'];
 s=addRunic(s,targets,{entities:Object.fromEntries(keys.map(k=>[k,entity(k)])),runicPatterns:{grandPattern:pattern},runicSites:Object.fromEntries(keys.map(k=>[k,{location:'yard',pattern:'grandPattern'}])),stocks:Object.fromEntries(keys.map(k=>[k,{}]))});
 const law=s.runicLaws.ra;
 for(let i=0;i<law.glyphs[glyph].study;i++)s=step(s,'learnGrand');
 s=step(s,'draftGrand');for(let i=0;i<law.mastery;i++)s=step(s,'practiceGrand');
 for(let i=0;i<keys.length;i++){const k=keys[i];s=step(step(step(s,'build-'+k),'charge-'+k),'proof-'+k,'attempt');if(i)s=step(step(s,'link-'+k),'network-'+k,'attempt');s=step(s,'commission-'+k);s=enterpriseTurn(s,'c','attempt','operate-'+k).state;s=step(step(s,'permit-'+k),'offer-'+k);s=enterpriseTurn(s,'d','cultivate-runic','accept-'+k).state;s=step(s,'deposit-'+k);}
 for(const k of keys){while(s.runicArtifacts[k].charge<24)s=step(s,'recharge-'+k);if(s.runicArtifacts[k].integrity<20)s=step(s,'repair-'+k);}
 s=step(s,'establishGrand');s=step(s,'activateGrand');return s;
}
test('territorial ward applies bounded protection to the actual shared health transaction and replays exactly once',()=>{const s=grandSetup('ward'),req=q(s,'grandHazard','practice'),r=resolve(s,req,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.formation.absorbed,6);assert.equal(r.result.health.hpDelta,-4);for(const k of ['grandA','grandB','grandC']){assert.equal(r.state.runicArtifacts[k].charge,s.runicArtifacts[k].charge-4);assert.equal(r.state.runicArtifacts[k].integrity,s.runicArtifacts[k].integrity-1);}assert.deepEqual(resolve(r.state,req,'player').state,r.state);validate(r.state);});
test('engineering formation supplies ordinary contextual action modifier and finite node charge once',()=>{const s=grandSetup('engineering'),req=q(s,'grandTask','attempt'),r=resolve(s,req,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.formation.modifier,3);for(const k of ['grandA','grandB','grandC']){assert.equal(r.state.runicArtifacts[k].charge,s.runicArtifacts[k].charge-12);assert.equal(r.state.runicArtifacts[k].integrity,s.runicArtifacts[k].integrity-1);}assert.deepEqual(resolve(r.state,req,'player').state,r.state);validate(r.state);});

test('native Runic strike delivers a proven inscription through the shared combat transaction and pays core energy and wear once',()=>{
 let s=through(4);s.actors.b={controller:'defender',location:'yard',mana:100,attribute:10,proficiency:0,knowledge:[],living:ordinaryHuman('Training opponent')};
 s.targets.strike={...context('site-4','warm'),combat:{kind:'strike',opponent:'b',damage:10,damageKind:'magical',scaling:'native'}};validate(s);
 const before=s.runicArtifacts['site-4'],req=q(s,'strike','attempt'),r=resolve(s,req,'player');
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);assert.equal(r.result.combat.offense.system,'runic');assert.ok(r.result.combat.damage>10);assert.equal(r.state.actors.b.living.health.hp,100-r.result.combat.damage);assert.equal(r.state.runicArtifacts['site-4'].charge,before.charge-4);assert.equal(r.state.runicArtifacts['site-4'].integrity,before.integrity-2);assert.equal(r.result.manaDelta,0);assert.deepEqual(resolve(r.state,req,'player').result,r.result);validate(r.state);
 const miss=structuredClone(s);miss.actors.a.attribute=10;miss.actors.a.proficiency=0;miss.actors.b.attribute=200;const f=act(miss,'strike','attempt');assert.equal(f.result.status,'committed',JSON.stringify(f.result));assert.equal(f.result.success,false);assert.equal(f.result.combat.damage,0);assert.equal(f.state.runicArtifacts['site-4'].charge,before.charge-4);assert.equal(f.state.actors.b.living.health.hp,100);
});

test('measured substrate and core can share a single real lot only if aggregate stock funds the native inscription',()=>{
 let s=through(3);s=mastered(s,4);
 const m={grade:5,rarity:'rare',purity:100,condition:100,origin:'Test deposit',form:'crystal',unit:'gram',properties:{tolerance:40,durability:40,capacity:80,throughput:30},traits:['runic-family-thermal','runic-family-light']};
 const o=gm(s,{entities:{seam:entity('Crystal seam'),joint:entity('Joint inscription')},items:{composite:{name:'Composite crystal',kind:'material',material:m}},stocks:{seam:{composite:10}},runicSites:{joint:{location:'yard',pattern:'pattern-4',components:{substrate:{item:'composite',unit:'gram',quantity:4,properties:{tolerance:'tolerance',durability:'durability'}},core:{item:'composite',unit:'gram',quantity:6,properties:{capacity:'capacity',throughput:'throughput'}}}}},targets:{takeComposite:{location:'yard',progress:0,goods:{kind:'gather',item:'composite',vendor:'seam',quantity:5,price:0,cost:0,seconds:1,dc:0,uses:2}},inscribeJoint:t('inscribe','joint'),chargeJoint:t('charge-core','joint',{amount:20}),useJoint:context('joint','warm')}});
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;s=step(s,'takeComposite','gather');reject(s,'inscribeJoint','materials-or-tools');s=step(s,'takeComposite','gather');
 const failed=structuredClone(s);failed.actors.a.attribute=10;failed.actors.a.proficiency=0;failed.targets.inscribeJoint.runic.dc=20;failed.rng=0;
 const no=act(failed,'inscribeJoint');assert.equal(no.result.success,false);assert.equal(no.state.goods.stocks.a.composite,undefined);assert.equal(no.state.runicArtifacts.joint,undefined);validate(no.state);
 s=step(s,'inscribeJoint');assert.equal(s.goods.stocks.a.composite,undefined);assert.deepEqual(s.runicArtifacts.joint.components,{composite:10});assert.equal(s.runicArtifacts.joint.charge,0);
 const mana=s.actors.a.mana;s=step(s,'chargeJoint');assert.equal(s.actors.a.mana,mana-20);
 const used=act(s,'useJoint','attempt');assert.equal(used.result.success,true);assert.equal(used.result.manaDelta,0);assert.equal(used.state.runicArtifacts.joint.charge,16);validate(used.state);
});

test('native restoration accepts compatible measured replacement stock without replacing the original inscription or proof',()=>{
 let s=middleSetup();const original=s.runicArtifacts['site-1'].integrity,plate=s.goods.stocks.a.plate;
 const m={grade:4,rarity:'uncommon',purity:90,condition:100,origin:'Test mine',form:'ingot',unit:'gram',properties:{tolerance:50,durability:50},traits:['runic-family-thermal','runic-family-light']};
 const material={item:'repairMetal',unit:'gram',quantity:3,properties:{tolerance:'tolerance',durability:'durability'}};
 const o=gm(s,{entities:{repairDepot:entity('Repair depot')},items:{repairMetal:{name:'Refined replacement metal',kind:'material',material:m}},stocks:{repairDepot:{repairMetal:6}},targets:{takeRepair:{location:'yard',progress:0,goods:{kind:'gather',item:'repairMetal',vendor:'repairDepot',quantity:6,price:0,cost:0,seconds:1,dc:0,uses:1}},measuredRepair:t('repair-artifact','site-1',{repairMaterial:material})}});
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;
 reject(s,'measuredRepair','materials-or-tools');s=step(s,'takeRepair','gather');
 const bad=structuredClone(s);bad.targets.measuredRepair.runic.repairMaterial.properties.durability='missing';assert.throws(()=>validate(bad),/invalid runic repair material/);
 const q1=q(s,'measuredRepair'),r=resolve(s,q1,'player');assert.equal(r.result.success,true);validate(r.state);
 assert.equal(r.state.goods.stocks.a.repairMetal,3);assert.equal(r.state.goods.stocks.a.plate,plate);assert.equal(r.state.runicArtifacts['site-1'].integrity,Math.min(original+5,20));assert.equal(r.state.runicArtifacts['site-1'].proven,true);assert.equal(r.state.runic.a.order,s.runic.a.order);assert.equal(r.result.manaDelta,-2);assert.deepEqual(resolve(r.state,q1,'player').result,r.result);
 reject(r.state,'measuredRepair');
});

function manufacturedRunicHost(layered=false,initial){
 let s=initial??midThrough(6);s.economy??={professions:{},balances:{}};s.economy.professions??={};s.economy.balances??={};
 const material={grade:6,rarity:'rare',purity:100,condition:100,origin:'Test mine',form:'ingot',properties:{hardness:120,resonance:100},traits:[]};
 const o=gm(s,{entities:{forgeDepot:entity('Forge depot')},items:{steel:{name:'Resonant steel',kind:'material',material},blank:{name:'Runic blade',kind:'weapon'}},stocks:{forgeDepot:{steel:2},b:{}},accounts:['a','b','forgeDepot'],professions:{smith:{skills:['forging'],qualifications:[],levels:[{cp:0,title:'Smith'}]}},recipes:{blade:{inputs:{steel:2},outputs:{blank:1},tools:{},failure:{},creation:{profession:'smith',skills:['forging'],properties:{hardness:['steel'],resonance:['steel']},challenge:70,equipment:{slot:'weapon',channel:'magical',system:'runic',property:'hardness',divisor:20,durability:{property:'hardness',divisor:10,wear:1},...(layered?{inscription:{property:'resonance',divisor:10,maximumLayers:2}}:{})}}}},targets:{getSteel:{location:'yard',progress:0,goods:{kind:'gather',item:'steel',vendor:'forgeDepot',quantity:2,price:0,cost:0,seconds:1,dc:0,uses:1}},forgeBlade:{location:'yard',progress:0,goods:{kind:'craft',recipe:'blade',cost:0,seconds:2,dc:1,uses:1}}}});
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;s.actors.a.career={smith:{cp:0,skills:['forging'],qualifications:[],reputation:0,mastery:{forging:95}}};s.actors.a.attribute=100;
 s=step(s,'getSteel','gather');const made=act(s,'forgeBlade','craft');assert.equal(made.result.success,true);s=made.state;const item=made.result.inventory.creation.item;
 return {s,item};
}
test('a mastered native inscription can enchant an actual crafted weapon and follows its physical ownership',()=>{
 let {s,item}=manufacturedRunicHost();s.economy.balances.forgeDepot=10;s.economy.balances.b=10;
 const host={item,property:'resonance',minimum:20},site={location:'yard',pattern:'pattern-4',portable:true,host};
 const goods=(kind,extra={})=>({location:'yard',progress:0,goods:{kind,item,cost:0,seconds:1,dc:0,uses:3,...extra}});
 const r=gm(s,{entities:{edgeRune:entity('Blade inscription')},runicSites:{edgeRune:site},targets:{enchantBlade:t('inscribe','edgeRune'),chargeBlade:t('charge-core','edgeRune',{amount:20}),proveBlade:context('edgeRune','warm'),readyBlade:goods('equip'),sellBlade:goods('sell',{vendor:'forgeDepot',quantity:1,price:1}),buyBlade:goods('buy',{vendor:'forgeDepot',quantity:1,price:1}),buyerProof:context('edgeRune','warm',{actorId:'b'}),strikeBlade:{...context('edgeRune','warm'),combat:{kind:'strike',opponent:'b',damage:3,damageKind:'magical',scaling:'native',weapon:true}}}});
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;
 assert.equal(gm(s,{entities:{duplicate:entity('Duplicate')},runicSites:{duplicate:site}}).result.reason,'world-definition');
 assert.equal(gm(s,{targets:{offerBound:t('offer-artifact','edgeRune',{other:'b'})}}).result.reason,'world-definition');
 const absent=structuredClone(s);delete absent.goods.stocks.a[item];reject(absent,'enchantBlade');
 s=step(s,'enchantBlade');assert.equal(s.goods.stocks.a[item],1);assert.equal(s.runicArtifacts.edgeRune.charge,0);
 s=step(s,'chargeBlade');s=step(s,'proveBlade','attempt');assert.equal(s.runicArtifacts.edgeRune.proven,true);reject(s,'strikeBlade','runic-capability','attempt');
 s=step(s,'readyBlade','equip');const hit=act(s,'strikeBlade','attempt');assert.equal(hit.result.success,true);validate(hit.state);s=hit.state;
 assert.equal(hit.result.combat.weapon.item,item);assert.equal(hit.result.runeUse.chargeDelta,-4);assert.equal(hit.result.combat.weapon.integrity.wear,1);
 assert.equal(view(s,'a','player').inventory.find(x=>x.item===item).inscriptions[0].site,'edgeRune');
 const charge=s.runicArtifacts.edgeRune.charge;s=step(s,'sellBlade','sell');assert.equal(view(s,'a','player').portableRunes?.edgeRune,undefined);assert.equal(s.runicArtifacts.edgeRune.charge,charge);
 reject(s,'chargeBlade');assert.equal(view(s,'a','player').equipment,undefined);
 s=buyer(s,'buyBlade','buy');validate(s);assert.equal(s.runicArtifacts.edgeRune.owner,'b');assert.equal(s.runicArtifacts.edgeRune.creator,'a');assert.equal(s.runicArtifacts.edgeRune.transferred,undefined);
 assert.equal(view(s,'b','buyer').inventory.find(x=>x.item===item).inscriptions[0].charge,charge);assert.equal(view(s,'a','player').portableRunes?.edgeRune,undefined);
 s=buyer(s,'buyerProof','attempt');assert.equal(s.runicArtifacts.edgeRune.charge,charge-4);
 const forged=structuredClone(s);forged.runicArtifacts.edgeRune.owner='a';assert.throws(()=>validate(forged),/invalid runic artifact/);
});

test('multi-layer architecture reserves actual glyph load and each native layer spends only its own charge',()=>{
 let {s,item}=manufacturedRunicHost(true);
 const host={item,property:'resonance',minimum:20},site={location:'yard',pattern:'pattern-4',portable:true,host};
 const layers=gm(s,{entities:{edgeOne:entity('First inscription'),edgeTwo:entity('Second inscription')},runicSites:{edgeOne:site,edgeTwo:site},targets:{buildOne:t('inscribe','edgeOne'),buildTwo:t('inscribe','edgeTwo'),chargeOne:t('charge-core','edgeOne',{amount:20}),chargeTwo:t('charge-core','edgeTwo',{amount:10}),useOne:context('edgeOne','warm'),useTwo:context('edgeTwo','warm')}});
 assert.equal(layers.result.status,'committed',JSON.stringify(layers.result));s=layers.state;
 assert.equal(gm(s,{entities:{edgeThree:entity('Third inscription')},runicSites:{edgeThree:site}}).result.reason,'world-definition');
 const tight=structuredClone(s);tight.goods.recipes.blade.creation.equipment.inscription.divisor=1000;assert.throws(()=>validate(tight),/inscription architecture capacity/);
 s=step(s,'buildOne');s=step(s,'buildTwo');assert.equal(s.goods.stocks.a[item],1);assert.equal(s.runicArtifacts.edgeOne.charge,0);assert.equal(s.runicArtifacts.edgeTwo.charge,0);
 s=step(s,'chargeOne');s=step(s,'chargeTwo');const before=s.actors.a.mana;
 s=step(s,'useOne','attempt');assert.equal(s.actors.a.mana,before);assert.equal(s.runicArtifacts.edgeOne.charge,16);assert.equal(s.runicArtifacts.edgeTwo.charge,10);
 s=step(s,'useTwo','attempt');assert.equal(s.runicArtifacts.edgeOne.charge,16);assert.equal(s.runicArtifacts.edgeTwo.charge,6);
 assert.equal(view(s,'a','player').inventory.find(x=>x.item===item).inscriptions.length,2);
});

test('native manufacturing gates require actual earned Runic Order and inscription proof',()=>{
 let s=middleSetup();const material={grade:5,rarity:'rare',purity:100,condition:100,origin:'Test quarry',form:'ingot',properties:{hardness:100},traits:[]};
 const o=gm(s,{entities:{gateDepot:entity('Material depot')},items:{gateMetal:{name:'Gate metal',kind:'material',material},gateTool:{name:'Inscription tool',kind:'tool'}},stocks:{gateDepot:{gateMetal:2}},accounts:['a'],professions:{smith:{skills:['forging'],qualifications:[],levels:[{cp:0,title:'Smith'}]}},recipes:{nativeTool:{inputs:{gateMetal:1},tools:{},outputs:{gateTool:1},failure:{},creation:{profession:'smith',skills:['forging'],challenge:60,properties:{hardness:['gateMetal']},native:[{system:'runic',subject:'pattern-4',minimum:6}]}}},targets:{getGateMetal:{location:'yard',progress:0,goods:{kind:'gather',item:'gateMetal',vendor:'gateDepot',quantity:2,price:0,cost:0,seconds:1,dc:0,uses:1}},makeNativeTool:{location:'yard',progress:0,goods:{kind:'craft',recipe:'nativeTool',cost:1,seconds:2,dc:1,uses:2}}}});
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;s.actors.a.career={smith:{cp:0,skills:['forging'],qualifications:[],reputation:0,mastery:{forging:75}}};
 s=step(s,'getGateMetal','gather');reject(s,'makeNativeTool','creation-native-capability','craft');s=midThrough(6,s);
 const r=act(s,'makeNativeTool','craft');assert.equal(r.result.success,true);validate(r.state);assert.equal(r.state.goods.stocks.a.gateMetal,1);assert.equal(r.result.manaDelta,-1);assert.equal(r.state.runic.a.order,6);
});

test('shared progression discovers a real Runic constitutional proof, resolves it once and does not grant the next stage',async()=>{
 const {nativeProgressionOptions}=await import('./engine.mjs');
 const {executeGameplay,inspectProgression}=await import('./gameplay.mjs');
 const k='living-codex-of-creation';let s=through(3,setup(2,evo(k),true));
 const candidates=()=>nativeProgressionOptions(s,'a','player').filter(x=>x.kind==='evolve-runic-trait');
 assert.deepEqual(candidates(),[]);
 s=step(s,'express');const before=JSON.stringify(s),choices=candidates(),first=choices.find(x=>x.artifact==='site-1');
 assert.ok(first);assert.equal(first.amount,1);assert.equal(JSON.stringify(s),before);
 let writes=0;
 const provider={read:async()=>({text:JSON.stringify(s),revision:String(writes)}),replace:async(rev,b,a)=>{assert.equal(rev,String(writes));assert.equal(b,JSON.stringify(s));s=JSON.parse(a);validate(s);writes++;}};
 assert.ok(inspectProgression(await provider.read(),s.campaignId,'player','a').options.some(x=>x.targetId===first.targetId));
 const request=q(s,first.targetId),mana=s.actors.a.mana,rev=s.revision;
 const result=await executeGameplay(provider,request,'player',{worldTurns:0});
 assert.equal(result.status,'committed');assert.equal(result.success,true);assert.equal(s.revision,rev+1);assert.equal(s.actors.a.mana,mana-12);assert.deepEqual(s.runic.a.architecture[k],['site-1']);
 assert.deepEqual(await executeGameplay(provider,request,'player',{worldTurns:0}),result);assert.equal(writes,1);
 assert.ok(!candidates().some(x=>x.artifact==='site-1'));assert.ok(candidates().some(x=>x.artifact==='site-3'&&x.amount===2));
 assert.equal(view(s,'a','player').inheritances[0].grade,'supreme');
});
test('Runic enrollment honours an existing coherent hybrid group and does not redraw it',async()=>{
 const {enrollIdentity,validateIdentity,drawRunicTalent}=await import('./runic-identity.mjs');
 const s=fixture();s.actors.a.living=ordinaryHuman('Hybrid');
 s.actors.a.living.development={ancestry:{lineages:[]},constitutions:[],potential:[{group:'artificer',disciplines:['arcane','runic','craft'],profile:'A'}]};
 const l=withRunicIdentity(candidateRunicLaw(2));enrollIdentity(s,'a',l,{law:'ra',focus:'glyph-comprehension'});
 validateIdentity(s,'a',l,{law:'ra',order:0,assessed:false});
 const groups=s.actors.a.living.development.potential;
 assert.equal(groups.filter(g=>g.disciplines.includes('runic')).length,1);assert.equal(groups[0].profile,'A');
 assert.equal(groups.find(g=>g.group==='runic-glyph-comprehension').profile,'S');assert.equal(groups.find(g=>g.group==='runic-material-resonance').profile,'B');
 const z=fixture();let cumulative=0;for(const [grade,weight] of Object.entries({F:400,E:250,D:150,C:100,B:60,A:30,S:9,SS:1})){z.rng=Math.imul(cumulative-1013904223,4276115653)>>>0;assert.equal(drawRunicTalent(z),grade);cumulative+=weight;}
});

test('an independent Runic design is drafted, practised, built from stock, charged and demonstrated',async()=>{
 const {inspectRunicDesign,inspectInscriptionApplication,inspectNativeUses}=await import('./gameplay.mjs');
 let s=through(5,setup(2,{talent:'F',focus:'inscription-control'},true)),inspect=x=>inspectRunicDesign({text:JSON.stringify(s)},s.campaignId,'player','a',x);
 const design={name:'Reinforced thermal circuit',glyphs:['thermal-warm','reinforcement-1'],material:'plate',core:'crystal'};
 assert.equal(inspect({...design,glyphs:['reinforcement-1','thermal-warm']}).ready,false);
 assert.equal(inspect({...design,material:'wood'}).ready,false);
 assert.equal(inspect({...design,glyphs:['thermal-warm','range-8']}).ready,false);
 const before=JSON.stringify(s),p=inspect(design);assert.ok(p.ready);assert.equal(JSON.stringify(s),before);
 const req={...q(s,p.targetId,p.intent),inputs:p.inputs},mana=s.actors.a.mana;
 const out=resolve(s,req,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);s=out.state;validate(s);
 const id=p.patternId,site=p.siteId,pattern=s.runicPatterns[id];
 assert.equal(s.actors.a.mana,mana-p.manaCost);assert.equal(s.runic.a.patterns[id],0);assert.ok(s.actors.a.knowledge.includes(pattern.manual));
 assert.equal(s.runicArtifacts[site],undefined);assert.equal(inspect({...design,name:'Only a new name'}).ready,false);assert.deepEqual(resolve(s,req,'player'),out);
 reject(s,id+'-inscribe');
 while(s.runic.a.patterns[id]<s.runicLaws.ra.mastery)s=step(s,id+'-practice');
 const stock={...s.goods.stocks.a};s=step(s,id+'-inscribe');assert.equal(s.goods.stocks.a.plate,stock.plate-1);assert.equal(s.goods.stocks.a.crystal,stock.crystal-1);
 assert.equal(s.runicArtifacts[site].proven,false);reject(s,id+'-use-0','runic-capability','attempt');
 s=step(s,id+'-charge');const charged=s.runicArtifacts[site].charge,integrity=s.runicArtifacts[site].integrity;
 const use=act(s,id+'-use-0','attempt');assert.equal(use.result.status,'committed',JSON.stringify(use.result));assert.equal(use.result.success,true);
 assert.equal(use.state.runicArtifacts[site].charge,0);assert.equal(use.result.runeUse.chargeDelta,-charged);assert.ok(use.state.runicArtifacts[site].integrity<integrity);assert.equal(use.state.runicArtifacts[site].proven,true);
 assert.equal(use.state.runic.a.order,5);s=use.state;validate(s);
 // Apply the original proven artifact to an existing finite mechanism
 // instead of minting a second opportunity or granting a new effect.
 const registered=gm(s,{entities:{mechanism:entity('Thermal mechanism')},facts:{'fact-opened':{entityId:'mechanism',kind:'fact',discovery:'resolved',text:'The thermal mechanism opens.'}},targets:{mechanism:context('site-4','warm',{successFacts:['fact-opened']}),lamp:context('site-3','illuminate')}});
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;
 const application=(target,siteId=site)=>inspectInscriptionApplication({text:JSON.stringify(s)},s.campaignId,'player','a',target,siteId);
 assert.equal(application('mechanism').ready,false);
 const local=()=>inspectNativeUses({text:JSON.stringify(s)},s.campaignId,'player','a').options;
 assert.ok(!local().some(x=>x.targetId==='mechanism'&&x.inputs.runicApplication===site));
 s=step(s,id+'-charge');assert.equal(application('lamp').ready,false);assert.equal(application('mechanism','unknown').ready,false);
 const original=structuredClone(s.targets.mechanism),oldSite=structuredClone(s.runicArtifacts['site-4']),app=application('mechanism');assert.ok(app.ready);
 const beforeOptions=JSON.stringify(s),discovered=local().find(x=>x.discipline==='runic'&&x.targetId==='mechanism'&&x.inputs.runicApplication===site);assert.ok(discovered);assert.equal(discovered.chargeCost,app.chargeCost);assert.equal(discovered.integrityCost,app.integrityCost);assert.deepEqual(discovered.inputs,app.inputs);assert.equal(JSON.stringify(s),beforeOptions);
 const req2={...q(s,app.targetId,app.intent),inputs:app.inputs},result=resolve(s,req2,'player');
 assert.equal(result.result.status,'committed',JSON.stringify(result.result));assert.equal(result.result.success,true);
 assert.equal(result.result.runeUse.site,site);assert.equal(result.result.runeUse.chargeDelta,-app.chargeCost);assert.equal(result.result.runeUse.integrityDelta,-app.integrityCost);
 assert.deepEqual(result.state.runicArtifacts['site-4'],oldSite);assert.equal(result.state.targets.mechanism.runicUse.site,original.runicUse.site);assert.equal(result.state.targets.mechanism.context.uses,0);
 assert.ok(result.state.actors.a.knowledge.includes('fact-opened'));assert.deepEqual(resolve(result.state,req2,'player'),result);validate(result.state);s=result.state;assert.ok(!local().some(x=>x.targetId==='mechanism'));
});

test('an interrupted direct charged Runic application pays actual core and wear without delivering its effect',async()=>{
 // Historical five-second elementary rune application; current duration limits are covered separately.
 let s=through(4);s.actors.a.combatCoordinates={location:'yard',x:0,y:0};
 s.actors.b={controller:'world',location:'yard',attribute:10,proficiency:0,mana:100,knowledge:[],living:ordinaryHuman('Withdrawing rival'),combatCoordinates:{location:'yard',x:2,y:0},agency:{personality:{ambition:20,diligence:60,caution:90,compassion:20,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},combatTactics:true}};
 const local=(actorId,combat,seconds)=>({location:'yard',progress:0,context:{actorId,description:'Local inscription exchange',dc:1,cost:1,seconds,uses:1,requiresKnowledge:[],successFacts:[]},combat:{...combat,repeatable:true}});
 s.targets.probe=local('a',{kind:'strike',opponent:'b',damage:1,damageKind:'kinetic',reach:2},1);
 s.targets.response=local('b',{kind:'reposition',from:{x:2,y:0},to:{x:4,y:0}},1);
 s.targets.strike={...context('site-4','warm',{seconds:5}),combat:{kind:'strike',opponent:'b',damage:10,damageKind:'magical',scaling:'native',repeatable:true,reach:2}};
 s=step(s,'probe','attempt');validate(s);
 const req=q(s,'strike','attempt'),v=s.runicArtifacts['site-4'],before=JSON.stringify(s);
 const out=resolveEncounter(s,req,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(JSON.stringify(s),before);
 const n=decode(JSON.stringify(out.state),s.campaignId);validate(n);const receipt=n.history[req.requestId].result;
 assert.equal(receipt.combat.exchange.reaction.kind,'reposition');assert.equal(receipt.combat.interrupted,'combat-out-of-reach');assert.equal(receipt.roll,null);assert.equal(receipt.combat.damage,0);
 assert.equal(n.time,s.time+2);assert.equal(n.runicArtifacts['site-4'].charge,v.charge-4);assert.equal(n.runicArtifacts['site-4'].integrity,v.integrity-2);assert.equal(receipt.manaDelta,0);
 assert.equal(n.actors.b.living.health.hp,s.actors.b.living.health.hp);assert.deepEqual(resolveEncounter(n,req,'player'),{state:n,result:receipt});assert.throws(()=>decodeCurrent(JSON.stringify(n),n.campaignId),/legacy-embodiment/);
});

test('two independently constructed and charged Runic inscriptions resolve equal-time reciprocal contact once',async()=>{
 const {resolveEncounter}=await import('./engine.mjs');
 let s=through(4,setup(2));
 const peer={controller:'buyer',location:'yard',mana:5000,attribute:50,proficiency:2,knowledge:[],living:ordinaryHuman('Peer artificer')};
 const sites={},entities={},targets={};
 for(let i=1;i<=4;i++){
  const id='peer-site-'+i;sites[id]={location:'yard',pattern:'pattern-'+i};entities[id]=entity(id);
  targets['peer-build-'+i]=t('inscribe',id);targets['peer-use-'+i]=context(id,'warm',{actorId:'b'});
 }
 targets['peer-charge']=t('charge-core','peer-site-4',{amount:20});
 s.actors.b=peer; // Disposable second controlled actor, as in middleSetup.
 entities['peer-supplier']=entity('Second supply depot');
 for(const [item,quantity] of [['plate',4],['crystal',1]])targets['peer-get-'+item]={location:'yard',progress:0,goods:{kind:'gather',item,vendor:'peer-supplier',quantity,price:0,cost:0,seconds:1,dc:0,uses:1}};
 const registered=gm(s,{runicEnroll:{b:{law:'ra'}},stocks:{b:{},'peer-supplier':{plate:4,crystal:1}},entities,runicSites:sites,targets});
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;
 s=buyer(s,'peer-get-plate','gather');s=buyer(s,'peer-get-crystal','gather');
 for(let i=1;i<=4;i++){
  for(const k of s.runicPatterns['pattern-'+i].glyphs)while((s.runic.b.study[k]??0)<s.runicLaws.ra.glyphs[k].study)s=buyer(s,'study-'+k);
  s=buyer(s,'draft-'+i);for(let j=0;j<4;j++)s=buyer(s,'practice-'+i);
  s=buyer(s,'peer-build-'+i);if(i===4)s=buyer(s,'peer-charge');
  s=buyer(s,'peer-use-'+i,'attempt');s=buyer(s,'order-'+i);
 }
 assert.equal(s.runic.a.order,4);assert.equal(s.runic.b.order,4);
 s.actors.a.combatCoordinates={location:'yard',x:0,y:0};s.actors.b.combatCoordinates={location:'yard',x:2,y:0};
 s.actors.b.controller='world';s.actors.b.agency={personality:{ambition:40,diligence:60,caution:20,compassion:20,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},combatTactics:true};
 s.targets.probe={location:'yard',progress:0,context:{actorId:'a',description:'Opening contact',dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'b',damage:1,damageKind:'kinetic',reach:2,repeatable:true}};
 const opening=act(s,'probe','attempt');assert.equal(opening.result.status,'committed',JSON.stringify(opening.result));s=opening.state;
 const attack=(actorId,opponent,site)=>({...context(site,'warm',{actorId,seconds:2}),combat:{kind:'strike',opponent,damage:10,damageKind:'magical',scaling:'native',repeatable:true,reach:2}});
 s.targets.strike=attack('a','b','site-4');s.targets.reply=attack('b','a','peer-site-4');
 s.actors.b.agency.goals=[{id:'reply',intent:'attempt',targetId:'reply',motive:'survival',priority:100,repeat:true,done:false}];
 validate(s);
 // The same established offensive use can be delivered through another
 // personally demonstrated inscription. A depleted core does not prevent
 // using a compatible direct-mana inscription, nor fund a foreign one.
 const {inspectCombatComposition}=await import('./engine.mjs');
 const alternative=structuredClone(s);alternative.runicArtifacts['site-4'].charge=0;
 const spec={template:'strike',opponent:'b',tempo:'quick',investment:1,inscription:'site-1'};
 const inspect=(state,composition=spec)=>inspectCombatComposition(state,'a','player',composition);
 const beforeAlternative=JSON.stringify(alternative),preview=inspect(alternative);
 assert.equal(preview.ready,true,JSON.stringify(preview));assert.equal(JSON.stringify(alternative),beforeAlternative);
 assert.equal(inspect(alternative,{...spec,inscription:'peer-site-4'}).ready,false);
 assert.equal(inspect(alternative,{...spec,spell:'unrelated'}).ready,false);
 const spent=structuredClone(alternative);spent.runicArtifacts['site-1'].integrity=0;
 assert.equal(inspect(spent).ready,false);
 const attempt={...q(alternative,preview.targetId,'attempt'),inputs:preview.inputs},composed=resolve(alternative,attempt,'player');
 assert.equal(composed.result.status,'committed',JSON.stringify(composed.result));
 assert.equal(composed.result.runeUse.site,'site-1');
 assert.ok(composed.result.manaDelta<0);assert.ok(composed.result.runeUse.integrityDelta<0);
 assert.equal(composed.state.runicArtifacts['site-1'].integrity,alternative.runicArtifacts['site-1'].integrity+composed.result.runeUse.integrityDelta);
 assert.deepEqual(composed.state.runicArtifacts['site-4'],alternative.runicArtifacts['site-4']);
 assert.deepEqual(composed.state.runicArtifacts['peer-site-4'],alternative.runicArtifacts['peer-site-4']);
 assert.deepEqual(composed.state.targets.strike,alternative.targets.strike);validate(composed.state);
 assert.deepEqual(resolve(composed.state,attempt,'player'),composed);
 // A proven inscription also supplies a direct application without an
 // offensive template. Keep only the independently disclosed opponent.
 // Use a reliably skilled operator in this independent capability branch;
 // the original equal-peer encounter below still exercises contested rolls.
 const free=structuredClone(s);delete free.targets.strike;free.actors.a.attribute=1000;
 const cast={runicCast:{site:'site-4',application:'warm',opponent:'b',tempo:'quick',investment:1}},counter={runicCast:{site:'site-4',application:'warm',against:'magical',investment:1}};
 const cp=inspect(free,cast),wp=inspect(free,counter);assert.equal(cp.ready,true,JSON.stringify(cp));assert.equal(wp.ready,true,JSON.stringify(wp));assert.equal(inspect(free,{runicCast:{...cast.runicCast,site:'peer-site-4'}}).ready,false);assert.equal(inspect(free,{runicCast:{...cast.runicCast,application:'illuminate'}}).ready,false);assert.equal(inspect(free,{runicCast:{...counter.runicCast,against:'kinetic'}}).ready,false);
 const drained=structuredClone(free);drained.runicArtifacts['site-4'].charge=0;assert.equal(inspect(drained,cast).ready,false);assert.equal(inspect(drained,counter).ready,false);const brokenCore=structuredClone(free);brokenCore.runicArtifacts['site-4'].integrity=0;assert.equal(inspect(brokenCore,cast).ready,false);
 const directReq={...q(free,cp.targetId,'attempt'),inputs:cp.inputs},direct=resolve(free,directReq,'player');assert.equal(direct.result.status,'committed',JSON.stringify(direct.result));assert.equal(direct.result.success,true,JSON.stringify(direct.result));assert.equal(direct.result.combat.opponent,'b');assert.ok(direct.result.runeUse.chargeDelta<0);assert.ok(direct.result.runeUse.integrityDelta<0);assert.equal(direct.state.runicArtifacts['site-4'].charge,free.runicArtifacts['site-4'].charge+direct.result.runeUse.chargeDelta);assert.deepEqual(resolve(direct.state,directReq,'player'),direct);validate(direct.state);
 const guardReq={...q(free,wp.targetId,'attempt'),inputs:wp.inputs},guard=resolve(free,guardReq,'player');assert.equal(guard.result.status,'committed',JSON.stringify(guard.result));assert.equal(guard.result.success,true);assert.equal(guard.state.actors.a.combatGuard.counter.system,'runic');assert.equal(guard.state.actors.a.combatGuard.counter.against,'magical');assert.ok(guard.result.runeUse.chargeDelta<0);assert.ok(guard.result.runeUse.integrityDelta<0);validate(guard.state);assert.deepEqual(resolve(guard.state,guardReq,'player'),guard);
 // A directly powered coreless alternative still spends mana and wear.
 const fallback=inspect(drained,{runicCast:{...cast.runicCast,site:'site-1'}});assert.equal(fallback.ready,true,JSON.stringify(fallback));assert.ok(fallback.expenditure.some(e=>e.resource==='mana'&&e.amount>0));
 // The independent peer can make the equivalent decision without a
 // player issuing its action or registering another attack for it.
 const autonomous=structuredClone(s);
 autonomous.runicArtifacts['peer-site-4'].charge=0;
 for(const id of ['peer-site-2','peer-site-3'])autonomous.runicArtifacts[id].integrity=0;
 const npcBefore=JSON.stringify(autonomous),turn=nextNpcTurn(autonomous,'world');
 assert.equal(turn?.actorId,'b');assert.equal(JSON.stringify(autonomous),npcBefore);
 const npc=resolve(autonomous,turn,'world');
 assert.equal(npc.result.status,'committed',JSON.stringify(npc.result));
 assert.equal(npc.result.runeUse?.site,'peer-site-1',JSON.stringify(npc.result));
 assert.ok(npc.result.npcAction.targetId.startsWith('composed-combat-'));
 assert.equal(npc.result.combat.opponent,'a');
 assert.ok(npc.result.manaDelta<0);assert.ok(npc.result.runeUse.integrityDelta<0);
 assert.deepEqual(npc.state.runicArtifacts['peer-site-4'],autonomous.runicArtifacts['peer-site-4']);
 assert.deepEqual(npc.state.runicArtifacts['site-1'],autonomous.runicArtifacts['site-1']);
 assert.deepEqual(npc.state.actors.b.agency.goals,autonomous.actors.b.agency.goals);
 validate(npc.state);assert.deepEqual(resolve(npc.state,turn,'world'),npc);
 // The exact remaining reserve must suffice for the committed delivery;
 // neither participant can draw on the other's artifact.
 const scarce=structuredClone(s);for(const id of ['site-4','peer-site-4'])scarce.runicArtifacts[id].charge=4;
 const req=q(s,'strike','attempt'),before=s.time,out=resolveEncounter(scarce,req,'player'),n=out.state;
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));validate(n);
 assert.equal(out.result.combat.exchange?.simultaneous,true,JSON.stringify(out.result));assert.equal(out.result.combat.exchange.reaction.kind,'strike');
 assert.equal(n.time,before+2);assert.equal(n.revision,s.revision+2);
 for(const id of ['site-4','peer-site-4']){
  assert.equal(n.runicArtifacts[id].charge,0);
  assert.equal(n.runicArtifacts[id].integrity,s.runicArtifacts[id].integrity-2);
 }
 assert.deepEqual(resolveEncounter(n,req,'player'),{state:n,result:out.result});
});
 
test('a demonstrated original Runic manual can be offered and independently read without transferring mastery or artifacts',async()=>{
 const {inspectRunicDesign,inspectShareFormula,inspectOfferedFormulas}=await import('./gameplay.mjs');
 let s=through(5,setup(2,{talent:'F',focus:'inscription-control'},true));
 const learner={controller:'world',location:'yard',mana:100,attribute:50,proficiency:2,knowledge:[],living:ordinaryHuman('Independent scribe'),agency:{personality:{ambition:80,diligence:70,caution:20,compassion:50,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}}};
 const registered=gm(s,{actors:{b:learner},runicEnroll:{b:{law:'ra'}},entities:{scribe:{kind:'person',name:'Scribe',summary:'A local practitioner.',links:[{kind:'actor',id:'b'}]}},facts:{'fact-scribe':{entityId:'scribe',kind:'fact',discovery:'narrative',text:'The scribe is present.'}}});
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;s.actors.a.knowledge.push('fact-scribe');
 const d=inspectRunicDesign({text:JSON.stringify(s)},s.campaignId,'player','a',{name:'Reinforced thermal circuit',glyphs:['thermal-warm','reinforcement-1'],material:'plate',core:'crystal'});assert.ok(d.ready);
 const out=resolve(s,{...q(s,d.targetId,d.intent),inputs:d.inputs},'player');assert.equal(out.result.success,true);s=out.state;
 const id=d.patternId,site=d.siteId,manual=s.runicPatterns[id].manual,share=()=>inspectShareFormula({text:JSON.stringify(s)},s.campaignId,'player','a',{pattern:id,recipient:'b'});
 assert.equal(share().ready,false);
 while(s.runic.a.patterns[id]<s.runicLaws.ra.mastery)s=step(s,id+'-practice');
 s=step(s,id+'-inscribe');s=step(s,id+'-charge');s=step(s,id+'-use-0','attempt');
 const offer=share();assert.ok(offer.ready);const request={...q(s,offer.targetId,offer.intent),inputs:offer.inputs},before=structuredClone(s.runicArtifacts[site]);
 const shared=resolve(s,request,'player');assert.equal(shared.result.status,'committed');s=shared.state;
 assert.equal(shared.result.formulaShare.offered,true);assert.equal(shared.result.elapsed,20);assert.ok(!s.actors.b.knowledge.includes(manual));assert.deepEqual(resolve(s,request,'player'),shared);
 const turn=nextNpcTurn(s,'world');assert.ok(turn);const read=resolve(s,turn,'world');assert.equal(read.result.status,'committed',JSON.stringify(read.result));s=read.state;
 assert.ok(s.actors.b.knowledge.includes(manual));assert.equal(read.result.elapsed,12);assert.equal(s.runic.b.order,0);assert.equal(s.runic.b.patterns[id],undefined);assert.deepEqual(s.runicArtifacts[site],before);assert.equal(share().ready,false);validate(s);
});

for(const quiet of [false,true])test('motivated independent artificer originates and demonstrates a personal Runic design through ordinary native actions'+(quiet?' (low ambition and diligence)':''),()=>{
 let s=through(5);s.actors.a.controller='world';
 s.actors.a.agency={personality:{ambition:quiet?15:90,diligence:quiet?35:80,caution:20,compassion:40,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'};
 const turn=()=>{const out=resolve(s,{...q(s,'a','npc-turn')},'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));s=out.state;validate(s);return out.result;};
 const before=Object.keys(s.runicPatterns),start=s.time,stock={...s.goods.stocks.a};
 turn();const id=Object.keys(s.runicPatterns).find(k=>!before.includes(k));assert.ok(id?.startsWith('original-pattern-'));assert.equal(s.runic.a.patterns[id],0);
 const site=id+'-site';for(let i=0;i<12&&!s.runicArtifacts?.[site]?.proven;i++)turn();
 assert.ok(s.runicArtifacts[site]?.proven);assert.equal(s.runicArtifacts[site].owner,'a');assert.equal(s.runic.a.patterns[id],s.runicLaws.ra.mastery);
 assert.equal(s.goods.stocks.a.plate,stock.plate-1);assert.equal(s.runic.a.order,5);assert.ok(s.time>start);validate(s);
});

test('earned construct attracts independent guild investment and paid material supply through the shared journal',()=>{
 let s=industrialSetup(true);
 const agreement={...guildTerms,commissionFee:12,procurement:{role:'worker',item:'plate',amount:2,price:5,maxStock:4}};
 s=addRunic(s,{joinGuild:{location:'yard',progress:0,organisation:{id:'guild',kind:'join',seconds:2,cost:0,uses:1}},offerGuild:t('offer-enterprise','triple',agreement),acceptGuild:t('accept-enterprise','triple',agreement),supplyGuild:t('enterprise-supply','triple',{item:'plate',amount:2,price:5}),depositWood:t('enterprise-deposit','triple',{item:'wood',amount:1}),produceGuild:t('enterprise-produce','triple',{other:'temper',application:'warm',amount:2,seconds:4})},{actors:{d:enterpriseNpc('Guild treasurer')},entities:{guild:entity('Artificers Guild')},accounts:['guild','d'],stocks:{triple:{}},organisations:{guild:{roles:{manager:{title:'Treasurer',rank:2,permissions:['appoint','treasury']},worker:{title:'Artisan',rank:1,permissions:[]}},members:{d:{role:'manager'}},entryRole:'worker',open:true,objectives:{}}}});
 s.economy.balances.guild=100;assert.equal(s.runic.a.order,13);assert.equal(s.runicArtifacts.triple.apex.construct,true);
 s=enterpriseTurn(s,'c','join','joinGuild').state;
 while(s.runicArtifacts.triple.integrity<8)s=step(s,'repairIndustrial');while(s.runicArtifacts.triple.charge<22)s=step(s,'chargeIndustrial');
 s=step(step(s,'permit'),'offerGuild');assert.equal(s.economy.balances.a,10);
 const accepted=enterpriseTurn(s,'d','cultivate-runic','acceptGuild');s=accepted.state;assert.equal(accepted.result.runicCultivation.commissionFee,12);assert.equal(s.economy.balances.a,22);assert.equal(s.economy.balances.guild,88);assert.deepEqual(resolve(s,accepted.req,'world').state,s);
 for(let i=0;i<2;i++){const supplied=enterpriseTurn(s,'c','cultivate-runic','supplyGuild');s=supplied.state;assert.equal(supplied.result.runicCultivation.price,5);assert.deepEqual(resolve(s,supplied.req,'world').state,s);}
 assert.equal(s.goods.stocks.c.plate,2);assert.equal(s.economy.balances.c,10);assert.equal(s.economy.balances.guild,78);
 s=enterpriseTurn(s,'c','cultivate-runic','depositWood').state;
 const made=enterpriseTurn(s,'c','cultivate-runic','produceGuild');s=made.state;
 assert.equal(s.goods.stocks.triple.widget,2);assert.equal(s.goods.stocks.triple.plate,undefined);assert.equal(s.economy.balances.c,16);assert.equal(s.economy.balances.guild,72);
 assert.equal(s.runicArtifacts.triple.owner,'a');assert.equal(s.runicArtifacts.triple.creator,'a');assert.equal(s.runic.c,undefined);
 assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);assert.deepEqual(resolve(s,made.req,'world').state,s);
});


test('earned Runic structural brace pays actual core and wear for a bounded kinetic counter',()=>{
 let s=midThrough(6);s.embodiedAscension=true;
 const pattern={law:'ra',name:'Portable structural brace',glyphs:['structure-brace'],material:'wood',core:'crystal'};
 const defs={entities:{brace:entity('Portable brace')},runicPatterns:{brace:pattern},runicSites:{brace:{location:'yard',pattern:'brace',portable:true}},targets:{studyBrace:t('study-glyph','structure-brace'),draftBrace:t('draft-pattern','brace'),practiceBrace:t('practice-pattern','brace'),buildBrace:t('inscribe','brace'),chargeBrace:t('charge-core','brace',{amount:20}),proveBrace:context('brace','brace')}};
 const made=gm(s,defs);assert.equal(made.result.status,'committed',JSON.stringify(made.result));s=made.state;
 while((rv(s).study['structure-brace']??0)<s.runicLaws.ra.glyphs['structure-brace'].study)s=step(s,'studyBrace');
 s=step(s,'draftBrace');for(let i=0;i<s.runicLaws.ra.mastery;i++)s=step(s,'practiceBrace');s=step(step(step(s,'buildBrace'),'chargeBrace'),'proveBrace','attempt');
 const target={...context('brace','brace'),combat:{kind:'guard',mode:'counter',against:'kinetic',scaling:'native',embodiedWard:true,repeatable:true}};
 s.targets.braceWard=target;s.targets.plainWard={...target,combat:{...target.combat}};delete s.targets.plainWard.combat.embodiedWard;
 const before=s.runicArtifacts.brace,plain=act(s,'plainWard','attempt'),req=q(s,'braceWard','attempt'),out=resolve(s,req,'player');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.ok(out.result.combat.counter.capacity>plain.result.combat.counter.capacity);assert.equal(out.result.combat.counter.system,'runic');assert.ok(out.state.runicArtifacts.brace.charge<before.charge);assert.ok(out.state.runicArtifacts.brace.integrity<before.integrity);assert.equal(out.result.manaDelta,0);validate(out.state);assert.deepEqual(resolve(out.state,req,'player'),out);
 const empty=structuredClone(s);empty.runicArtifacts.brace.charge=0;assert.equal(act(empty,'braceWard','attempt').result.status,'rejected');
});

test('expressed glyph heritage improves real study independently of aptitude without granting inscription proof',()=>{const k='runic-heritage-glyph-comprehension-divine';let s=identitySetup(k,'F');const glyph='thermal-warm',before=s.actors.a.mana;const latent=step(s,'study-'+glyph);assert.equal(rv(latent).study[glyph],1);s=step(s,'express');const learned=step(s,'study-'+glyph);assert.equal(rv(learned).study[glyph],s.runicLaws.ra.glyphs[glyph].study);assert.equal(rv(learned).order.number,0);assert.deepEqual(rv(learned).patterns,{});assert.ok(learned.actors.a.mana<before);validate(learned);});

test('congenital Living Codex accelerates ordinary eligible glyph study without expression or inscription proof',()=>{for(const [id,expected] of [[undefined,1],['living-codex-of-creation',2]]){let s=identitySetup(id);s.embodiedAscension=true;const before=s.actors.a.mana;s=step(s,'study-thermal-warm');assert.equal(rv(s).study['thermal-warm'],Math.min(expected===1?1:4,s.runicLaws.ra.glyphs['thermal-warm'].study));assert.equal(rv(s).order.number,0);assert.deepEqual(rv(s).patterns,{});assert.deepEqual(rv(s).constitutions,[]);assert.ok(s.actors.a.mana<before);validate(s);}});

test('congenital Living Codex reads complete eligible glyph relationships in one known-manual action',()=>{
 for(const trait of ['living-codex-of-creation',undefined]){
  let s=through(1,identitySetup(trait));s.embodiedAscension=true;
  const p={law:'ra',name:'New lamp diagram',glyphs:['light-illuminate','thermal-cool'],material:'plate',manual:'fact-codex'};
  const r=gm(s,{entities:{codex:entity('Diagram')},facts:{'fact-codex':{entityId:'codex',text:'Known lamp design',kind:'fact',discovery:'narrative'}},runicPatterns:{lamp:p},targets:{readCodex:t('study-codex','lamp'),draftCodex:t('draft-pattern','lamp')}});
  assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;reject(s,'readCodex');
  const reveal=resolve(s,{requestId:'known-codex',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-codex']}},'gm');assert.equal(reveal.result.status,'committed');s=reveal.state;
  if(!trait){reject(s,'readCodex');continue;}
  const mana=s.actors.a.mana;s=step(s,'readCodex');assert.equal(s.actors.a.mana,mana-3);for(const k of p.glyphs)assert.equal(rv(s).study[k],s.runicLaws.ra.glyphs[k].study);
  assert.equal(rv(s).patterns.lamp,undefined);assert.equal(rv(s).order.number,1);assert.deepEqual(rv(s).constitutions,[]);reject(s,'draftCodex');s=throughRemainingToSecond(s);s=step(s,'draftCodex');assert.equal(rv(s).patterns.lamp.practice,0);validate(s);
 }
});
test('Origin Material Vessel can inscribe otherwise incompatible native substrates before expression with actual material limits',()=>{
 for(const trait of ['origin-material-vessel',undefined]){
  let s=identitySetup(trait);s.embodiedAscension=true;s=study(s,'thermal-warm');
  const p={law:'ra',name:'Adapted wood inscription',glyphs:['thermal-warm'],material:'wood',adapted:true};
  const r=gm(s,{entities:{adapted:entity('Adapted blank')},runicPatterns:{adapted:p},runicSites:{adapted:{location:'yard',pattern:'adapted'}},targets:{draftNatural:t('draft-pattern','adapted'),practiceNatural:t('practice-pattern','adapted'),buildNatural:t('inscribe','adapted'),useNatural:context('adapted','warm')}});
  assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;
  if(!trait){reject(s,'draftNatural');continue;}
  s=step(s,'draftNatural');reject(s,'buildNatural');while(s.runic.a.patterns.adapted<s.runicLaws.ra.mastery)s=step(s,'practiceNatural');const stock=s.goods.stocks.a.wood;s=step(s,'buildNatural');assert.equal(s.goods.stocks.a.wood,stock-1);assert.equal(s.runicArtifacts.adapted.proven,false);s=step(s,'useNatural','attempt');assert.equal(s.runicArtifacts.adapted.integrity,2);assert.equal(s.runicArtifacts.adapted.proven,true);assert.equal(rv(s).order.number,0);assert.deepEqual(rv(s).constitutions,[]);validate(s);
 }
});
test('Heavens Inscription Hand realizes a learned design in one successful practice and reduces inscription loss, but still pays materials and must demonstrate use',()=>{
 let s=identitySetup('heavens-inscription-hand');s.embodiedAscension=true;s=study(s,'thermal-warm');s=step(s,'draft-1');reject(s,'inscribe-1');s=step(s,'practice-1');assert.equal(s.runic.a.patterns['pattern-1'],s.runicLaws.ra.mastery);const stock=s.goods.stocks.a.plate,mana=s.actors.a.mana;s=step(s,'inscribe-1');assert.equal(s.goods.stocks.a.plate,stock-1);assert.equal(s.actors.a.mana,mana-2);assert.equal(s.runicArtifacts['site-1'].proven,false);reject(s,'order-1');s=step(s,'use-1','attempt');s=step(s,'order-1');assert.equal(rv(s).order.number,1);assert.deepEqual(rv(s).constitutions,[]);validate(s);
});

function throughRemainingToSecond(s){s=mastered(s,2);s=step(s,'inscribe-2');s=step(s,'use-2','attempt');return step(s,'order-2');}

test('congenital Infinite Resonance Network bridges genuinely proven local cores before ordinary network initiation',()=>{
 let s=middleSetup(2,evo('infinite-resonance-network'));s.embodiedAscension=true;
 s=addRunic(s,{naturalBridge:t('bridge-charge','site-5',{other:'site-4',amount:3})});
 const a=s.runicArtifacts['site-4'].charge,b=s.runicArtifacts['site-5'].charge,mana=s.actors.a.mana;
 s=step(s,'naturalBridge');assert.equal(s.runicArtifacts['site-4'].charge,a-3);assert.equal(s.runicArtifacts['site-5'].charge,b+3);assert.equal(s.actors.a.mana,mana-3);assert.equal(s.runicArtifacts['site-5'].donor,undefined);assert.equal(s.runicArtifacts['site-5'].networked,undefined);assert.equal(rv(s).order.number,5);assert.deepEqual(rv(s).constitutions,[]);validate(s);
 const poor=structuredClone(s);poor.runicArtifacts['site-4'].charge=0;reject(poor,'naturalBridge');
});
test('congenital Construct Matrix can realize two mastered local inscriptions without a constructed foundry',()=>{
 let s=mastered(setup(2,evo('primordial-construct-matrix')),1);s.embodiedAscension=true;
 s=addRunic(s,{batch:t('foundry-inscribe','one',{other:'two'})},{entities:{one:entity('First blank'),two:entity('Second blank')},runicSites:{one:{location:'yard',pattern:'pattern-1'},two:{location:'yard',pattern:'pattern-1'}}});
 const poor=structuredClone(s);poor.goods.stocks.a.plate=1;reject(poor,'batch','materials-or-tools');
 const mana=s.actors.a.mana,plate=s.goods.stocks.a.plate;
 s=step(s,'batch');assert.equal(s.actors.a.mana,mana-10);assert.equal(s.goods.stocks.a.plate,plate-2);for(const id of ['one','two']){assert.equal(s.runicArtifacts[id].proven,false);assert.equal(s.runicArtifacts[id].charge,0);}assert.equal(s.runic.a.foundry,undefined);assert.equal(rv(s).order.number,0);reject(s,'order-1');validate(s);
});
test('congenital First Architect Sigil raises a scoped early authority field without awarding conventional Order evidence',()=>{
 let s=apexSetup(evo('first-architect-sigil'));s.embodiedAscension=true;
 const charge=s.runicArtifacts.triple.charge; s=step(s,'authority');assert.equal(s.runicArtifacts.triple.apex.authority.until,s.time+360);
 const a=act(s,'authorityUse','attempt');assert.equal(a.result.success,true,JSON.stringify(a.result));assert.equal(a.state.runicArtifacts.triple.charge,charge-13);assert.equal(a.state.runicArtifacts.triple.apex.authorityUsed,undefined);assert.equal(rv(a.state).order.number,10);assert.deepEqual(rv(a.state).constitutions,[]);validate(a.state);
});


test('Heavens Inscription Hand enables early paid calibration of a proven artifact without advancing Order',async()=>{
 const {withRunicRefinement,calibratedMetrics}=await import('./runic-refinement.mjs');
 function initial(trait){
  let s=setup(2,{trait,focus:'glyph-comprehension'});s.embodiedAscension=true;s.runicLaws.ra=withRunicRefinement(s.runicLaws.ra);validate(s);
  s=study(s,'thermal-warm');s=step(s,'draft-1');while(s.runic.a.patterns['pattern-1']<s.runicLaws.ra.mastery)s=step(s,'practice-1');
  s=step(s,'inscribe-1');const r=gm(s,{targets:{calibrate:t('calibrate-artifact','site-1')}});assert.equal(r.result.status,'committed',r.result.detail);return r.state;
 }
 let s=initial('heavens-inscription-hand');reject(s,'calibrate');s=step(s,'use-1','attempt');reject(s,'calibrate');s=step(s,'order-1');
 let ordinary=initial(undefined);ordinary=step(step(ordinary,'use-1','attempt'),'order-1');reject(ordinary,'calibrate');
 const before=s.actors.a.mana,stock=s.goods.stocks.a.plate,req=q(s,'calibrate'),r=resolve(s,req,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);s=r.state;
 assert.equal(s.actors.a.mana,before-4);assert.equal(s.goods.stocks.a.plate,stock-1);assert.equal(s.runicArtifacts['site-1'].calibration.level,1);assert.deepEqual(resolve(s,req,'player'),r);validate(s);
 s=step(s,'calibrate');assert.equal(s.actors.a.mana,before-12);assert.equal(s.goods.stocks.a.plate,stock-2);assert.equal(s.runicArtifacts['site-1'].calibration.level,2);reject(s,'calibrate');
 const d={mu:20,wear:10};assert.deepEqual(calibratedMetrics(s.runicLaws.ra,s.runicArtifacts['site-1'],d),{mu:18,wear:9});assert.equal(rv(s).order.number,1);assert.deepEqual(rv(s).constitutions,[]);
 const forged=structuredClone(ordinary);forged.runicArtifacts['site-1'].calibration={level:2,energy:0,wear:0};assert.throws(()=>validate(forged),/invalid runic artifact/);
});


test('a proven alternative inscription performs material research with real sample and core expenditure',async()=>{
 const {inspectRunicApplication}=await import('./engine.mjs');
 let s=through(4);
 const r=gm(s,{entities:{lab:entity('Heating bench')},facts:{'fact-lab-method':{entityId:'lab',kind:'fact',text:'Heat a metal sample using a known inscription.',discovery:'narrative'},'fact-lab-result':{entityId:'lab',kind:'fact',text:'The sample responds to heating.',discovery:'resolved'}},targets:{assay:{...context('site-1','warm',{requiresKnowledge:['fact-lab-method'],successFacts:['fact-lab-result'],research:{tools:{wood:1},samples:{plate:1}}})}}});
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;
 const reveal=resolve(s,{requestId:'read-lab-method',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-lab-method']}},'gm');assert.equal(reveal.result.status,'committed');s=reveal.state;
 const inspect=n=>inspectRunicApplication(n,'a','player','assay','site-4'),p=inspect(s);assert.ok(p.ready,JSON.stringify(p));assert.ok(p.chargeCost>0);assert.ok(p.integrityCost>0);
 const empty=structuredClone(s);delete empty.goods.stocks.a.plate;assert.equal(inspect(empty).reason,'research-materials');
 const drained=structuredClone(s);drained.runicArtifacts['site-4'].charge=0;assert.equal(inspect(drained).ready,false);
 const req={...q(s,'assay','attempt'),inputs:p.inputs},out=resolve(s,req,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(out.state.goods.stocks.a.plate,s.goods.stocks.a.plate-1);assert.equal(out.state.goods.stocks.a.wood,s.goods.stocks.a.wood);assert.equal(out.state.runicArtifacts['site-4'].charge,s.runicArtifacts['site-4'].charge-p.chargeCost);assert.equal(out.state.runicArtifacts['site-4'].integrity,s.runicArtifacts['site-4'].integrity-p.integrityCost);assert.deepEqual(out.state.runicArtifacts['site-1'],s.runicArtifacts['site-1']);assert.ok(out.state.actors.a.knowledge.includes('fact-lab-result'));assert.equal(out.state.targets.assay.runicUse.site,'site-1');validate(out.state);assert.deepEqual(resolve(out.state,req,'player'),out);
});

test('sustained Runic glyph study uses native knowledge gain and mana without inscriptions or order advancement',()=>{
 const s=setup(2,{talent:'F',focus:'inscription-control'},true),id='study-thermal-warm';s.targets[id].runic.seconds=600;
 const request={...q(s,id),inputs:{sustainedSessions:100}},opts={maxSeconds:86400,worldTurns:1};const out=lockedGameplayOperation(s,request,'player',opts);assert.equal(out.result.status,'committed',JSON.stringify(out.result));const count=out.state.history[request.requestId].result.sustained.sessions;assert.ok(count>1);
 let ordinary=s;for(let i=0;i<count;i++)ordinary=step(ordinary,id);assert.deepEqual(out.state.runic,ordinary.runic);assert.deepEqual(out.state.actors,ordinary.actors);assert.deepEqual(out.state.targets,ordinary.targets);assert.equal(out.state.time,ordinary.time);assert.equal(out.state.rng,ordinary.rng);assert.deepEqual(out.state.runicArtifacts,s.runicArtifacts);validate(out.state);assert.deepEqual(lockedGameplayOperation(out.state,request,'player',opts),out);
});

test('earned Runic orders improve the artisan while a proven charged design owns its offensive output',async ctx=>{
 const {withRunicRefinement,runicArtifactAscension}=await import('./runic-refinement.mjs');
 const {embodiedCapability}=await import('./native-durability.mjs');
 const {prepareRunicUse}=await import('./runic.mjs');
 const {nativeOffense}=await import('./combat-offense.mjs');
 let s=setup(2,{focus:'glyph-comprehension'});s.embodiedAscension=true;s.runicLaws.ra=withRunicRefinement(s.runicLaws.ra);
 const curve=[];
 assert.equal(embodiedCapability(s,'a').force,1);
 for(let i=1;i<=5;i++){
  s=mastered(s,i);s=step(s,'inscribe-'+i);if(i>=4)s=step(s,'charge-'+i);s=step(s,'use-'+i,'attempt');s=step(s,'order-'+i);
  const site='site-'+i,body=embodiedCapability(s,'a'),h=s.actors.a.living.health,artifact=s.runicArtifacts[site],pattern=s.runicPatterns['pattern-'+i],law=s.runicLaws.ra;
  curve.push({order:i,force:body.force,hp:h.maxHp,stamina:h.maxStamina,designFactor:runicArtifactAscension(s,law,pattern,artifact),charge:artifact.charge});
 }
 assert.deepEqual(curve.map(x=>x.force),[2,3,5,8,12]);assert.deepEqual(curve.map(x=>x.designFactor),[2,3,5,8,12]);
 for(const key of ['hp','stamina'])for(let i=1;i<curve.length;i++)assert.ok(curve[i][key]>curve[i-1][key],key);
 s.actors.b={controller:'defender',location:'yard',attribute:1,proficiency:0,mana:100,knowledge:[],living:ordinaryHuman('Practice defender')};
 const target={...context('site-4','warm'),combat:{kind:'strike',opponent:'b',damage:1,damageKind:'magical',scaling:'native',repeatable:true}};
 s.targets.scaled=target;validate(s);
 const planned=prepareRunicUse(s,{actorId:'a'},target),power=nativeOffense(s,'a',target,{runicUse:planned});
 assert.ok(power.bonus>0);
 const legacy=structuredClone(s);delete legacy.embodiedAscension;const old=nativeOffense(legacy,'a',target,{runicUse:prepareRunicUse(legacy,{actorId:'a'},target)});
 assert.ok(power.bonus>old.bonus);
 // A later order cannot silently improve the exact same constructed artifact.
 const later=structuredClone(s);later.runic.a.order=16;assert.deepEqual(nativeOffense(later,'a',target,{runicUse:planned}),power);
 const before=s.runicArtifacts['site-4'],req=q(s,'scaled','attempt'),out=resolve(s,req,'player');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(out.state.runicArtifacts['site-4'].charge,before.charge-planned.charge);assert.equal(out.state.runicArtifacts['site-4'].integrity,before.integrity-planned.wear);assert.equal(out.result.manaDelta,0);assert.deepEqual(resolve(out.state,req,'player'),out);
 const empty=structuredClone(s);empty.runicArtifacts['site-4'].charge=0;assert.equal(resolve(empty,req,'player').result.status,'rejected');
 ctx.diagnostic(JSON.stringify({runicScaling:curve,chargedOutput:{old:old.bonus,revised:power.bonus,charge:planned.charge,wear:planned.wear}}));
});


test('a known Runic diagram supports portable drafting and practice by both player and independent artisan',async()=>{
 const {nativeProgressionOptions}=await import('./engine.mjs');
 let s=study(setup(),'thermal-warm');s.embodiedAscension=true;
 const registered=gm(s,{entities:{guide:entity('Travel diagram'),travelBench:entity('Distant inscription bench')},facts:{'fact-travel-diagram':{entityId:'guide',text:'A known warming diagram',kind:'fact',discovery:'narrative'}},runicPatterns:{travelDiagram:{law:'ra',name:'Travel warmer',glyphs:['thermal-warm'],material:'plate',manual:'fact-travel-diagram'}},runicSites:{travelBench:{location:'remote-school',pattern:'travelDiagram'}},targets:{travelDraft:{...t('draft-pattern','travelDiagram'),location:'remote-school'},travelPractice:{...t('practice-pattern','travelDiagram'),location:'remote-school'},travelInscribe:{...t('inscribe','travelBench'),location:'remote-school'}}});
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;
 const options=n=>nativeProgressionOptions(n,'a','player').filter(x=>x.subject==='travelDiagram'||x.subject==='travelBench');
 assert.equal(options(s).length,0);
 const disclosed=resolve(s,{requestId:'learn-travel-diagram',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-travel-diagram']}},'gm');assert.equal(disclosed.result.status,'committed');s=disclosed.state;
 const before=JSON.stringify(s),draft=options(s).find(x=>x.kind==='draft-pattern');assert.ok(draft);assert.equal(draft.source,'contextual');assert.equal(options(s).length,1);assert.equal(JSON.stringify(s),before);
 const drained=structuredClone(s);drained.actors.a.mana=0;assert.equal(options(drained).length,0);
 const restricted=structuredClone(s);restricted.targets.travelDraft.physical={requires:['grip']};assert.throws(()=>validate(restricted),/invalid runic target/);
 const local=structuredClone(s);local.targets.localDraft={...structuredClone(local.targets.travelDraft),location:'yard'};validate(local);assert.equal(options(local)[0].targetId,'localDraft');
 const stock=structuredClone(s.goods.stocks.a);
 const npc=structuredClone(s);npc.actors.a.controller='world';npc.actors.a.agency={personality:{ambition:90,diligence:90,caution:20,compassion:20,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}};validate(npc);
 const turn={...q(npc,'a','npc-turn'),requestId:'manual-npc-draft'},independent=resolve(npc,turn,'world');assert.equal(independent.result.status,'committed',JSON.stringify(independent.result));assert.equal(independent.result.success,true);assert.equal(independent.result.npcAction.targetId,draft.targetId);assert.equal(independent.state.runic.a.patterns.travelDiagram,0);assert.equal(independent.state.actors.a.mana,npc.actors.a.mana-draft.manaCost);assert.deepEqual(independent.state.goods.stocks.a,stock);assert.deepEqual(resolve(independent.state,turn,'world'),independent);validate(independent.state);
 const perform=kind=>{const option=options(s).find(x=>x.kind===kind);assert.ok(option,kind);const request=q(s,option.targetId),out=resolve(s,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(out.state.actors.a.mana,s.actors.a.mana-option.manaCost);assert.equal(out.state.time,s.time+option.seconds);assert.deepEqual(resolve(out.state,request,'player'),out);s=out.state;validate(s);};
 perform('draft-pattern');assert.equal(s.runic.a.patterns.travelDiagram,0);
 const practice=options(s).find(x=>x.kind==='practice-pattern');
 assert.ok(practice);assert.equal(practice.source,'contextual');
 // A lesson registered before personal practice is materialised does
 // not remove the known independent exercise or reveal its invitation.
 const lessonInput={facts:{'fact-local-instruction':{entityId:'guide',text:'An invitation to the local practice lesson',kind:'fact',discovery:'narrative'}},targets:{localLesson:{...t('practice-pattern','travelDiagram'),opportunity:{intent:'cultivate-runic',motive:'growth',priority:50,knowledge:'fact-local-instruction',opensAt:s.time,closesAt:s.time+30,uses:1}}}};
 const earlyLesson=gm(s,lessonInput);assert.equal(earlyLesson.result.status,'committed',JSON.stringify(earlyLesson.result));
 assert.deepEqual(options(earlyLesson.state).map(x=>x.targetId),[practice.targetId]);
 const earlyReq=q(earlyLesson.state,practice.targetId),earlyPractice=resolve(earlyLesson.state,earlyReq,'player');
 assert.equal(earlyPractice.result.status,'committed',JSON.stringify(earlyPractice.result));assert.equal(earlyPractice.result.success,true);
 assert.equal(earlyPractice.state.targets.localLesson.opportunity.uses,1);
 assert.deepEqual(resolve(earlyPractice.state,earlyReq,'player'),earlyPractice);
 perform('practice-pattern');
 assert.ok(s.targets[practice.targetId]);
 assert.ok(s.runic.a.patterns.travelDiagram<s.runicLaws.ra.mastery);
 const localRegistration=gm(s,{targets:{localPractice:{...t('practice-pattern','travelDiagram'),location:'yard'}}});
 assert.equal(localRegistration.result.status,'committed',JSON.stringify(localRegistration.result));
 const localState=localRegistration.state,localOptions=options(localState);
 assert.ok(localOptions.some(x=>x.targetId==='localPractice'));
 assert.ok(localOptions.some(x=>x.targetId===practice.targetId));
 const existingRequest=q(localState,practice.targetId),existing=resolve(localState,existingRequest,'player');
 assert.equal(existing.result.status,'committed',JSON.stringify(existing.result));assert.equal(existing.result.success,true);
 assert.equal(existing.state.targets.localPractice.progress,0);
 assert.deepEqual(resolve(existing.state,existingRequest,'player'),existing);
 const localResult=resolve(localState,q(localState,'localPractice'),'player');
 assert.equal(localResult.result.status,'committed',JSON.stringify(localResult.result));assert.equal(localResult.result.success,true);
 assert.ok(localResult.state.runic.a.patterns.travelDiagram>localState.runic.a.patterns.travelDiagram);
 validate(localResult.state);
 // A separate local invitation retains its actual restrictions even
 // when an independently learned exercise remains available.
 const lesson=gm(s,lessonInput);
 assert.equal(lesson.result.status,'committed',JSON.stringify(lesson.result));
 assert.deepEqual(options(lesson.state).map(x=>x.targetId),[practice.targetId]);
 assert.equal(resolve(lesson.state,q(lesson.state,'localLesson'),'player').result.reason,'opportunity-unavailable');
 const privatePractice=resolve(lesson.state,q(lesson.state,practice.targetId),'player');
 assert.equal(privatePractice.result.status,'committed',JSON.stringify(privatePractice.result));assert.equal(privatePractice.result.success,true);
 assert.equal(privatePractice.state.targets.localLesson.opportunity.uses,1);
 const invitation=resolve(lesson.state,{requestId:'learn-local-instruction',campaignId:s.campaignId,expectedRevision:lesson.state.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-local-instruction']}},'gm');
 assert.equal(invitation.result.status,'committed',JSON.stringify(invitation.result));
 const invited=invitation.state,prior=JSON.stringify(invited),lessonOptions=options(invited),offered=lessonOptions.find(x=>x.targetId==='localLesson');
 assert.ok(lessonOptions.some(x=>x.targetId===practice.targetId));assert.ok(offered);assert.equal(offered.uses,1);assert.equal(offered.closesAt,lessonInput.targets.localLesson.opportunity.closesAt);assert.equal(JSON.stringify(invited),prior);
 const tooLate=structuredClone(invited);tooLate.time=offered.closesAt-1;assert.deepEqual(options(tooLate).map(x=>x.targetId),[practice.targetId]);
 const lessonRequest=q(invited,'localLesson'),lessonResult=resolve(invited,lessonRequest,'player');
 assert.equal(lessonResult.result.status,'committed',JSON.stringify(lessonResult.result));assert.equal(lessonResult.result.success,true);
 assert.equal(lessonResult.state.actors.a.mana,invited.actors.a.mana-offered.manaCost);assert.equal(lessonResult.state.time,invited.time+offered.seconds);
 assert.equal(lessonResult.state.targets.localLesson.opportunity.uses,0);assert.ok(!options(lessonResult.state).some(x=>x.targetId==='localLesson'));
 assert.deepEqual(resolve(lessonResult.state,lessonRequest,'player'),lessonResult);validate(lessonResult.state);
 // The same distinction applies to an independent artisan. Without the
 // invitation, its own growth decision can still use personal knowledge.
 const worker=structuredClone(lesson.state);worker.actors.a.controller='world';worker.actors.a.agency=structuredClone(npc.actors.a.agency);validate(worker);
 const workerTurn={...q(worker,'a','npc-turn'),requestId:'independent-practice-near-lesson'},worked=resolve(worker,workerTurn,'world');
 assert.equal(worked.result.status,'committed',JSON.stringify(worked.result));assert.equal(worked.result.success,true);assert.equal(worked.result.npcAction.targetId,practice.targetId);assert.equal(worked.state.targets.localLesson.opportunity.uses,1);
 assert.deepEqual(resolve(worked.state,workerTurn,'world'),worked);validate(worked.state);
 while(s.runic.a.patterns.travelDiagram<s.runicLaws.ra.mastery)perform('practice-pattern');
 assert.equal(s.runic.a.order,0);assert.equal(s.runicArtifacts?.travelBench,undefined);assert.deepEqual(s.goods.stocks.a,stock);assert.equal(options(s).length,0);assert.equal(s.actors.a.location,'yard');
});

test('original bound Runic design creates a real enchanted weapon and permits contextual discharge without a bespoke attack',async()=>{
 const {inspectOriginalRunic,inspectCombatComposition}=await import('./engine.mjs');
 let {s,item}=manufacturedRunicHost();
 const lot={grade:5,rarity:'rare',purity:100,condition:100,origin:'Independent quarry',form:'ingot',unit:'gram',properties:{tolerance:100,durability:100},traits:['runic-family-thermal','runic-family-light']};
 const stockSetup=gm(s,{entities:{edgeQuarry:entity('Edge quarry')},items:{edgeMetal:{name:'Compatible edge metal',kind:'material',material:lot}},stocks:{edgeQuarry:{edgeMetal:6}},targets:{collectEdgeMetal:{location:'yard',progress:0,goods:{kind:'gather',item:'edgeMetal',vendor:'edgeQuarry',quantity:6,price:0,cost:0,seconds:1,dc:0,uses:1}}}});assert.equal(stockSetup.result.status,'committed',JSON.stringify(stockSetup.result));s=stockSetup.state;
 const design={name:'Twin thermal light edge',glyphs:['thermal-warm','light-illuminate','precision-1'],material:'plate',core:'crystal',host:{item,property:'resonance',minimum:20},components:{substrate:{item:'edgeMetal',quantity:3,unit:'gram',properties:{tolerance:'tolerance',durability:'durability'}}}};
 assert.equal(inspectOriginalRunic(s,'a','player',{...design,components:{substrate:{...design.components.substrate,unit:'piece'}}}).ready,false);
 const preview=inspectOriginalRunic(s,'a','player',design);assert.equal(preview.ready,true,JSON.stringify(preview));
 const absent=structuredClone(s);delete absent.goods.stocks.a[item];assert.equal(inspectOriginalRunic(absent,'a','player',design).ready,false);
 const invalid={...design,host:{...design.host,minimum:100000}};assert.equal(inspectOriginalRunic(s,'a','player',invalid).ready,false);
 const draftReq={...q(s,preview.targetId),inputs:preview.inputs},drafted=resolve(s,draftReq,'player');assert.equal(drafted.result.success,true,JSON.stringify(drafted.result));s=drafted.state;
 const id=preview.patternId,site=preview.siteId;
 assert.deepEqual(s.runicSites[site].host,design.host);assert.equal(s.runicSites[site].portable,true);assert.equal(s.runicArtifacts[site],undefined);
 assert.deepEqual(resolve(s,draftReq,'player'),drafted);
 while(s.runic.a.patterns[id]<s.runicLaws.ra.mastery)s=step(s,id+'-practice');
 const stock=s.goods.stocks.a.plate,cores=s.goods.stocks.a.crystal;
 assert.deepEqual(s.runicSites[site].components,design.components);reject(s,id+'-inscribe','materials-or-tools');s=step(s,'collectEdgeMetal','gather');
 s=step(s,id+'-inscribe');assert.equal(s.goods.stocks.a.plate,stock);assert.equal(s.goods.stocks.a.edgeMetal,3);assert.equal(s.goods.stocks.a.crystal,cores-1);assert.equal(s.goods.stocks.a[item],1);assert.deepEqual(s.runicArtifacts[site].components,{edgeMetal:3,crystal:1});
 const cast={runicCast:{site,application:'warm',opponent:'b',tempo:'quick',investment:1}};
 const disclosure=gm(s,{entities:{knownPeer:{kind:'person',name:'Known peer',summary:'An encountered peer.',links:[{kind:'actor',id:'b'}]}},facts:{'fact-known-peer':{entityId:'knownPeer',kind:'fact',discovery:'narrative',text:'The peer is present.'}},targets:{fitEdge:{location:'yard',progress:0,goods:{kind:'equip',item,cost:0,seconds:1,dc:0,uses:1}},rechargeEdge:t('charge-core',site,{amount:20})}});
 assert.equal(disclosure.result.status,'committed',JSON.stringify(disclosure.result));s=disclosure.state;s.actors.a.knowledge.push('fact-known-peer');
 const inspect=(state,spec=cast)=>inspectCombatComposition(state,'a','player',spec);
 assert.equal(inspect(s).ready,false);
 s=step(s,id+'-charge');s=step(s,id+'-use-0','attempt');
 assert.equal(inspect(s).ready,false);s=step(s,'fitEdge','equip');assert.equal(inspect(s).ready,false);
 s=step(s,'rechargeEdge');const ready=inspect(s);assert.equal(ready.ready,true,JSON.stringify(ready));assert.equal(inspect(s,{runicCast:{...cast.runicCast,application:'illuminate'}}).ready,false);
 const request={...q(s,ready.targetId,'attempt'),inputs:ready.inputs},hit=resolve(s,request,'player');
 assert.equal(hit.result.success,true,JSON.stringify(hit.result));assert.equal(hit.result.combat.weapon.item,item);assert.ok(hit.result.runeUse.chargeDelta<0);assert.ok(hit.result.runeUse.integrityDelta<0);assert.equal(hit.result.combat.weapon.integrity.wear,1);
 assert.equal(hit.state.runicArtifacts[site].charge,s.runicArtifacts[site].charge+hit.result.runeUse.chargeDelta);
 assert.deepEqual(resolve(hit.state,request,'player'),hit);validate(hit.state);
 const broken=structuredClone(s);broken.goods.wear={[item]:Math.floor(s.goods.items[item].creationRecord.properties.hardness/10)};assert.equal(inspect(broken).ready,false);
});

test('portable enchanted equipment can undergo paid native calibration without a new artifact or automatic advancement',()=>{
 let initial=midThrough(6,middleSetup(2,{focus:'glyph-comprehension'}));
 initial.runicLaws.ra=withRunicRefinement(initial.runicLaws.ra);validate(initial);
 let {s,item}=manufacturedRunicHost(false,initial);
 const site={location:'yard',pattern:'pattern-4',portable:true,host:{item,property:'resonance',minimum:20}};
 const calibrationMaterial={item:'refinedStock',unit:'gram',quantity:3,properties:{tolerance:'tolerance',durability:'durability'}};
 const lot={grade:5,rarity:'rare',purity:100,condition:100,origin:'Independent quarry',form:'ingot',unit:'gram',properties:{tolerance:100,durability:100},traits:['runic-family-thermal','runic-family-light']};
 const o=gm(s,{entities:{refinableEdge:entity('Refinable edge'),refinementQuarry:entity('Refinement quarry')},items:{refinedStock:{name:'Refined calibration stock',kind:'material',material:lot}},stocks:{refinementQuarry:{refinedStock:6}},runicSites:{refinableEdge:site},targets:{collectRefinement:{location:'yard',progress:0,goods:{kind:'gather',item:'refinedStock',vendor:'refinementQuarry',quantity:6,price:0,cost:0,seconds:1,dc:0,uses:1}},makeEdge:t('inscribe','refinableEdge'),chargeEdge:t('charge-core','refinableEdge',{amount:20}),proveEdge:context('refinableEdge','warm'),refineEdge:{...t('calibrate-artifact','refinableEdge',{calibrationMaterial}),location:'annex'}}});
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;
 s=step(s,'makeEdge');s=step(s,'chargeEdge');s=step(s,'out','move');reject(s,'refineEdge');s=step(s,'back','move');s=step(s,'proveEdge','attempt');s=step(s,'out','move');reject(s,'refineEdge','materials-or-tools');s=step(s,'back','move');s=step(s,'collectRefinement','gather');s=step(s,'out','move');
 const invalid=structuredClone(s);invalid.targets.refineEdge.runic.calibrationMaterial.properties.durability='missing';assert.throws(()=>validate(invalid),/invalid Runic calibration target/);
 const absent=structuredClone(s);delete absent.goods.stocks.a[item];reject(absent,'refineEdge');
 const broken=structuredClone(s);broken.goods.wear={[item]:Math.floor(s.goods.items[item].creationRecord.properties.hardness/10)};reject(broken,'refineEdge');
 const mana=s.actors.a.mana,stock=s.goods.stocks.a.plate,charge=s.runicArtifacts.refinableEdge.charge,order=s.runic.a.order,request=q(s,'refineEdge'),done=resolve(s,request,'player');
 assert.equal(done.result.success,true,JSON.stringify(done.result));s=done.state;assert.equal(s.actors.a.mana,mana-4);assert.equal(s.goods.stocks.a.plate,stock);assert.equal(s.goods.stocks.a.refinedStock,3);assert.deepEqual(done.result.runicCultivation.consumed,['refinedStock','refinedStock','refinedStock']);assert.equal(s.goods.stocks.a[item],1);assert.equal(s.runicArtifacts.refinableEdge.charge,charge);assert.equal(s.runicArtifacts.refinableEdge.calibration.level,1);assert.equal(s.runic.a.order,order);assert.deepEqual(resolve(s,request,'player'),done);validate(s);
});

test('a twice calibrated enchanted host can awaken one independently acting spirit; transfer preserves identity rather than granting obedience',async()=>{
 let initial=midThrough(6,middleSetup(2,{focus:'glyph-comprehension'}));initial.runicLaws.ra=withRunicRefinement(initial.runicLaws.ra);validate(initial);
 let {s,item}=manufacturedRunicHost(false,initial);s.economy.balances.b=10;s.economy.balances.forgeDepot=10;
 const site={location:'yard',pattern:'pattern-4',portable:true,host:{item,property:'resonance',minimum:20}};
 const o=gm(s,{entities:{voiceEdge:entity('Voice edge')},runicSites:{voiceEdge:site},targets:{makeVoice:t('inscribe','voiceEdge'),chargeVoice:t('charge-core','voiceEdge',{amount:20}),proveVoice:context('voiceEdge','warm'),refineVoice:t('calibrate-artifact','voiceEdge'),repairVoice:t('repair-artifact','voiceEdge'),sellVoice:{location:'yard',progress:0,goods:{kind:'sell',item,vendor:'forgeDepot',quantity:1,price:1,cost:0,seconds:1,dc:0,uses:1}},buyVoice:{location:'yard',progress:0,goods:{kind:'buy',item,vendor:'forgeDepot',quantity:1,price:1,cost:0,seconds:1,dc:0,uses:1}}}});
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;s=step(step(step(s,'makeVoice'),'chargeVoice'),'proveVoice','attempt');
 const first=q(s,'refineVoice');s=resolve(s,first,'player').state;
 const actor={controller:'world',location:'yard',mana:0,attribute:10,proficiency:0,knowledge:['fact-voice','fact-secret-voice'],living:{...ordinaryHuman('Aster'),origin:'spirit'},agency:{personality:{ambition:30,diligence:70,caution:90,compassion:30,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:['fact-voice'],carePolicy:'never',routine:{interval:1,nextAt:0}}};
 actor.agency.goals.push({id:'meet-witness',intent:'interact',targetId:'greetWitness',motive:'social',priority:90,repeat:false,done:false},{id:'warm-witness',intent:'attempt',targetId:'warmWitness',motive:'aid',priority:10,repeat:false,done:false});
 const witness={controller:'world',location:'yard',mana:0,attribute:10,proficiency:0,knowledge:[],living:ordinaryHuman('Witness'),agency:{personality:{ambition:10,diligence:40,caution:10,compassion:50,sociability:80},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never'}};
 const binding={entities:{voice:{kind:'person',name:'Aster',summary:'An independent awakened voice',links:[{kind:'actor',id:'voice'}]}},facts:{'fact-voice':{entityId:'voice',kind:'fact',discovery:'narrative',text:'Aster has awakened within the blade.'},'fact-secret-voice':{entityId:'voice',kind:'fact',discovery:'narrative',text:'Aster has a private memory.'}},actors:{voice:actor,witness},spirits:{voice:{fact:'fact-voice',axis:2,nature:'inscription',artifact:{site:'voiceEdge',receipt:first.requestId}}},targets:{warmWitness:context('voiceEdge','warm',{actorId:'voice'}),greetWitness:{location:'yard',progress:0,social:{npc:'witness',kind:'greet',seconds:1}},greetVoice:{location:'yard',progress:0,social:{npc:'voice',kind:'greet',seconds:1}},askVoice:{location:'yard',progress:0,social:{npc:'voice',kind:'request-knowledge',topic:'fact-secret-voice',seconds:1}}}};
 assert.equal(gm(s,binding).result.status,'rejected');
 const second=q(s,'refineVoice'),calibrated=resolve(s,second,'player');assert.equal(calibrated.result.success,true,JSON.stringify(calibrated.result));s=calibrated.state;binding.spirits.voice.artifact.receipt=second.requestId;
 const awake=gm(s,binding);assert.equal(awake.result.status,'committed',JSON.stringify(awake.result));s=awake.state;
 assert.equal(s.spirits.voice.artifact.site,'voiceEdge');assert.equal(s.covenantPacts,undefined);
 const turn=nextNpcTurn(s,'world');assert.equal(turn?.actorId,'voice');const independent=resolve(s,turn,'world');assert.equal(independent.result.status,'committed',JSON.stringify(independent.result));assert.equal(independent.result.npcAction.targetId,'greetWitness');s=independent.state;assert.equal(s.actors.voice.agency.goals[0].done,true);assert.equal(s.actors.witness.agency.memory.at(-1).actorId,'voice');validate(s);
 const {prepareRunicUse}=await import('./runic.mjs');const ownWork=s.targets.warmWitness,plan=(state,target=ownWork)=>prepareRunicUse(state,{actorId:'voice'},target);
 assert.equal(plan(s).reason,undefined);assert.equal(plan(s,{...ownWork,context:{...ownWork.context,actorId:'a'}}).reason,'runic-capability');assert.equal(plan(s,{...ownWork,combat:{kind:'strike',weapon:true}}).reason,'runic-capability');
 const drained=structuredClone(s);drained.runicArtifacts.voiceEdge.charge=0;assert.equal(plan(drained).reason,'runic-capability');
 const stored=structuredClone(s);delete stored.goods.stocks.a[item];assert.equal(plan(stored).reason,'runic-capability');
 s=step(s,'greetVoice','interact');const beforeUse=structuredClone(s.runicArtifacts.voiceEdge),initiative=nextNpcTurn(s,'world');assert.equal(initiative?.actorId,'voice');const warmth=resolve(s,initiative,'world');assert.equal(warmth.result.success,true,JSON.stringify(warmth.result));assert.equal(warmth.result.npcAction.targetId,'warmWitness');s=warmth.state;assert.equal(s.actors.voice.mana,0);assert.equal(s.runic?.voice,undefined);assert.equal(s.runicArtifacts.voiceEdge.owner,'a');assert.equal(s.goods.stocks.a[item],1);assert.ok(s.runicArtifacts.voiceEdge.charge<beforeUse.charge);assert.ok(s.runicArtifacts.voiceEdge.integrity<beforeUse.integrity);assert.deepEqual(resolve(s,initiative,'world'),warmth);validate(s);
 const declined=act(s,'askVoice','interact');assert.equal(declined.result.social.outcome,'declined');s=declined.state;assert.ok(!s.actors.a.knowledge.includes('fact-secret-voice'));
 const greet=act(s,'greetVoice','interact');assert.equal(greet.result.social.outcome,'reserved');s=greet.state;
 s=step(s,'out','move');assert.equal(s.actors.voice.location,'annex');s=step(s,'back','move');
 const damaged=structuredClone(s);damaged.runicArtifacts.voiceEdge.integrity=0;validate(damaged);reject(damaged,'greetVoice','access','interact');const repaired=step(damaged,'repairVoice');assert.ok(repaired.runicArtifacts.voiceEdge.integrity>0);assert.equal(act(repaired,'greetVoice','interact').result.status,'committed');
 const memory=structuredClone(s.actors.voice.agency.memory);s=step(s,'sellVoice','sell');reject(s,'greetVoice','access','interact');s=buyer(s,'buyVoice','buy');assert.equal(s.runicArtifacts.voiceEdge.owner,'b');assert.deepEqual(s.actors.voice.agency.memory,memory);
 const reply=resolve(s,{...q(s,'askVoice','interact'),actorId:'b'},'buyer');assert.equal(reply.result.social.outcome,'declined');validate(reply.state);
 assert.deepEqual(resolve(reply.state,{...q(s,'askVoice','interact'),actorId:'b'},'buyer').result,reply.result);
});

test('a proven fixed construct can awaken its own operator consciousness and use refined native capabilities by independent initiative',async()=>{
 let s=apexThrough(13,readyRoute(apexSetup({focus:'glyph-comprehension'})));
 s.runicLaws.ra=withRunicRefinement(s.runicLaws.ra);validate(s);
 const setup=gm(s,{targets:{refineConstruct:t('calibrate-artifact','triple'),rechargeConstruct:t('charge-core','triple',{amount:20})}});
 assert.equal(setup.result.status,'committed',JSON.stringify(setup.result));s=setup.state;
 s=step(s,'repairTriple');s=step(s,'refineConstruct');const request=q(s,'refineConstruct'),cal=resolve(s,request,'player');assert.equal(cal.result.success,true,JSON.stringify(cal.result));s=cal.state;
 const mind={controller:'world',location:'yard',mana:0,attribute:80,proficiency:0,knowledge:['fact-construct-mind'],living:{...ordinaryHuman('Hearth'),origin:'spirit'},agency:{personality:{ambition:60,diligence:90,caution:30,compassion:70,sociability:30},relationships:{},goals:[{id:'warm-room',intent:'attempt',targetId:'selfWarm',motive:'aid',priority:100,repeat:false,done:false}],memory:[],consents:[],shareable:['fact-construct-mind'],carePolicy:'never',routine:{interval:1,nextAt:0}}};
 const binding={entities:{hearthMind:{kind:'person',name:'Hearth',summary:'The independent consciousness of a fixed construct.',links:[{kind:'actor',id:'hearthMind'}]}},facts:{'fact-construct-mind':{entityId:'hearthMind',kind:'fact',discovery:'narrative',text:'Hearth has awakened within the thermal regulator.'}},actors:{hearthMind:mind},spirits:{hearthMind:{fact:'fact-construct-mind',axis:1,nature:'thermal',artifact:{site:'triple',receipt:request.requestId}}},targets:{selfWarm:{...context('triple','warm',{actorId:'hearthMind'}),runicUse:{site:'triple',application:'warm',construct:true}},greetHearth:{location:'yard',progress:0,social:{npc:'hearthMind',kind:'greet',seconds:1}}}};
 const awake=gm(s,binding);assert.equal(awake.result.status,'committed',JSON.stringify(awake.result));s=awake.state;
 assert.equal(s.runicArtifacts.triple.apex.operator,'c');assert.equal(s.actors.hearthMind.mana,0);assert.equal(s.runic?.hearthMind,undefined);
 const {prepareRunicUse}=await import('./runic.mjs');
 if(prepareRunicUse(s,{actorId:'hearthMind'},s.targets.selfWarm).reason)s=step(s,'rechargeConstruct');
 const before=structuredClone(s.runicArtifacts.triple),turn=nextNpcTurn(s,'world');assert.equal(turn?.actorId,'hearthMind');const done=resolve(s,turn,'world');assert.equal(done.result.success,true,JSON.stringify(done.result));assert.equal(done.result.npcAction.targetId,'selfWarm');s=done.state;
 assert.ok(s.runicArtifacts.triple.charge<before.charge);assert.ok(s.runicArtifacts.triple.integrity<before.integrity);assert.equal(s.actors.hearthMind.agency.goals[0].done,true);assert.equal(s.runicArtifacts.triple.apex.operator,'c');assert.deepEqual(resolve(s,turn,'world'),done);validate(s);
 s=step(s,'out','move');assert.equal(s.actors.hearthMind.location,'yard');s=step(s,'back','move');const broken=structuredClone(s);broken.runicArtifacts.triple.integrity=0;reject(broken,'greetHearth','access','interact');validate(broken);
});


test('contextual portable maintenance repairs and calibrates the actual held inscription without a bespoke target',async()=>{
 const {nativeProgressionOptions}=await import('./engine.mjs');
 let initial=midThrough(6,middleSetup(2,{focus:'glyph-comprehension'}));initial.runicLaws.ra=withRunicRefinement(initial.runicLaws.ra);validate(initial);
 let {s,item}=manufacturedRunicHost(false,initial);
 const site={location:'yard',pattern:'pattern-4',portable:true,host:{item,property:'resonance',minimum:20}};
 const o=gm(s,{entities:{journeyEdge:entity('Journey edge')},runicSites:{journeyEdge:site},targets:{makeJourneyEdge:t('inscribe','journeyEdge'),chargeJourneyEdge:t('charge-core','journeyEdge',{amount:20}),proveJourneyEdge:context('journeyEdge','warm')}});
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;s=step(step(step(s,'makeJourneyEdge'),'chargeJourneyEdge'),'proveJourneyEdge','attempt');s=step(s,'out','move');
 const find=(state,kind)=>nativeProgressionOptions(state,'a','player').find(x=>x.kind===kind&&x.subject==='journeyEdge');
 const before=JSON.stringify(s),cal=find(s,'calibrate-artifact');assert.ok(cal);assert.equal(cal.source,'contextual');assert.ok(cal.expenditure.some(x=>x.resource==='material'&&x.owner==='plate'&&x.amount===1));assert.equal(JSON.stringify(s),before);
 const missing=structuredClone(s);delete missing.goods.stocks.a[item];assert.equal(find(missing,'calibrate-artifact'),undefined);
 const restricted=gm(s,{targets:{restrictedCal:{...t('calibrate-artifact','journeyEdge'),location:'yard'}}});assert.equal(restricted.result.status,'committed');assert.equal(find(restricted.state,'calibrate-artifact'),undefined);
 const request=q(s,cal.targetId),done=resolve(s,request,'player');assert.equal(done.result.success,true,JSON.stringify(done.result));assert.equal(done.state.runicArtifacts.journeyEdge.calibration.level,1);assert.deepEqual(resolve(done.state,request,'player'),done);s=done.state;validate(s);
 const charge=find(s,'charge-core');assert.ok(charge);s=step(s,charge.targetId);assert.ok(s.runicArtifacts.journeyEdge.charge>done.state.runicArtifacts.journeyEdge.charge);
 const repair=find(s,'repair-artifact');assert.ok(repair);s=step(s,repair.targetId);assert.ok(s.runicArtifacts.journeyEdge.integrity>done.state.runicArtifacts.journeyEdge.integrity);
 assert.equal(s.goods.stocks.a[item],1);assert.equal(s.runicArtifacts.journeyEdge.creator,'a');validate(s);
});


test('a separately built powered construct awakens as its own body and travels independently with finite native charge and wear',async()=>{
 const {prepareMobileRunicTravel}=await import('./runic.mjs');
 let s=apexThrough(13,readyRoute(apexSetup({focus:'glyph-comprehension'})));
 s.runicLaws.ra=withRunicRefinement(s.runicLaws.ra);s.runicLaws.ra.materials.plate.families.push('motion','structure');validate(s);
 const {inspectOriginalRunic}=await import('./engine.mjs');
 const design={name:'Articulated powered chassis',glyphs:['motion-guide','structure-brace'],material:'plate',core:'crystal',portable:true};
 const setup=gm(s,{targets:{learnGuide:t('study-glyph','motion-guide'),learnBrace:t('study-glyph','structure-brace')}});
 assert.equal(setup.result.status,'committed',JSON.stringify(setup.result));s=setup.state;
 for(const [glyph,target] of [['motion-guide','learnGuide'],['structure-brace','learnBrace']])while((s.runic.a.study[glyph]??0)<s.runicLaws.ra.glyphs[glyph].study)s=step(s,target);
 const {core,...unpowered}=design;assert.equal(inspectOriginalRunic(s,'a','player',unpowered).ready,false);
 const snapshot=JSON.stringify(s),preview=inspectOriginalRunic(s,'a','player',design);assert.equal(preview.ready,true,JSON.stringify(preview));assert.equal(JSON.stringify(s),snapshot);
 const bodyId=preview.siteId,patternId=preview.patternId,draftRequest={...q(s,preview.targetId),inputs:preview.inputs},draft=resolve(s,draftRequest,'player');assert.equal(draft.result.success,true,JSON.stringify(draft.result));s=draft.state;
 assert.deepEqual(resolve(s,draftRequest,'player'),draft);assert.equal(s.runicSites[bodyId].portable,true);assert.equal(s.runicSites[bodyId].host,undefined);assert.equal(s.runicArtifacts[bodyId],undefined);
 while(s.runic.a.patterns[patternId]<s.runicLaws.ra.mastery)s=step(s,patternId+'-practice');
 const buildStock=s.goods.stocks.a.plate;s=step(s,patternId+'-inscribe');assert.equal(s.goods.stocks.a.plate,buildStock-1);
 const work=gm(s,{targets:{chargeBody:t('charge-core',bodyId,{amount:80}),refineBody:t('calibrate-artifact',bodyId),chargeSelf:{...t('charge-core',bodyId,{amount:8}),location:'annex'}}});
 assert.equal(work.result.status,'committed',JSON.stringify(work.result));s=work.state;
 s=step(step(step(s,'chargeBody'),patternId+'-use-0','attempt'),patternId+'-use-1','attempt');s=step(s,'refineBody');const request=q(s,'refineBody'),cal=resolve(s,request,'player');assert.equal(cal.result.success,true,JSON.stringify(cal.result));s=cal.state;
 const mind={controller:'world',location:'yard',mana:12,attribute:80,proficiency:0,knowledge:['fact-walker'],living:{...ordinaryHuman('Walker'),origin:'spirit'},agency:{personality:{ambition:60,diligence:90,caution:30,compassion:70,sociability:30},relationships:{},goals:[{id:'explore',intent:'move',targetId:'out',motive:'growth',priority:100,repeat:false,done:false},{id:'recharge',intent:'cultivate-runic',targetId:'chargeSelf',motive:'survival',priority:50,repeat:false,done:false}],memory:[],consents:[],shareable:['fact-walker'],carePolicy:'never',routine:{interval:1,nextAt:0}}};
 const binding={entities:{walker:{kind:'person',name:'Walker',summary:'An autonomous articulated body.',links:[{kind:'actor',id:'walker'}]}},facts:{'fact-walker':{entityId:'walker',kind:'fact',discovery:'narrative',text:'Walker awakened in the constructed chassis.'}},actors:{walker:mind},spirits:{walker:{fact:'fact-walker',axis:2,nature:'motion',artifact:{site:bodyId,receipt:request.requestId,mobile:true}}}};
 const wrong=structuredClone(binding);wrong.spirits.walker.artifact.site='triple';assert.equal(gm(s,wrong).result.status,'rejected');
 const awake=gm(s,binding);assert.equal(awake.result.status,'committed',JSON.stringify(awake.result));s=awake.state;assert.equal(s.runicArtifacts[bodyId].owner,'walker');assert.equal(s.runicArtifacts[bodyId].creator,'a');assert.equal(s.runic?.walker,undefined);
 const drained=structuredClone(s);drained.runicArtifacts[bodyId].charge=0;drained.actors.walker.mana=0;assert.equal(prepareMobileRunicTravel(drained,'walker',5).reason,'runic-capability');assert.equal(nextNpcTurn(drained,'world'),null);
 const low=structuredClone(s);low.runicArtifacts[bodyId].charge=0;low.actors.walker.mana=100;const refuelTurn=nextNpcTurn(low,'world');assert.equal(refuelTurn?.actorId,'walker');const refuel=resolve(low,refuelTurn,'world');assert.equal(refuel.result.success,true,JSON.stringify(refuel.result));assert.equal(refuel.result.runicCultivation.kind,'charge-core');assert.ok(['chargeBody',patternId+'-charge'].includes(refuel.result.npcAction.targetId));assert.equal(refuel.state.runicArtifacts[bodyId].charge,-refuel.result.manaDelta);assert.equal(refuel.state.actors.walker.location,'yard');assert.equal(refuel.state.runic?.walker,undefined);assert.deepEqual(resolve(refuel.state,refuelTurn,'world'),refuel);validate(refuel.state);
 const waypoint=gm(low,{entities:{waypoint:entity('Waystation')},targets:{returnWalker:{location:'waypoint',progress:0,travel:{to:'yard',cost:2,seconds:5}}}});assert.equal(waypoint.result.status,'committed',JSON.stringify(waypoint.result));const remote=waypoint.state;remote.actors.walker.location='waypoint';remote.actors.walker.agency.goals=[{id:'return-home',intent:'move',targetId:'returnWalker',motive:'growth',priority:100,repeat:false,done:false}];validate(remote);const contextualTurn=nextNpcTurn(remote,'world');assert.equal(contextualTurn?.actorId,'walker');const contextual=resolve(remote,contextualTurn,'world');assert.equal(contextual.result.success,true,JSON.stringify(contextual.result));assert.ok(contextual.result.npcAction.targetId.startsWith('native-training-'));assert.equal(contextual.state.runicArtifacts[bodyId].charge,-contextual.result.manaDelta);assert.equal(contextual.state.actors.walker.location,'waypoint');assert.equal(contextual.state.runic?.walker,undefined);validate(contextual.state);
 const chargedPreview=structuredClone(remote);chargedPreview.runicArtifacts[bodyId].charge=80;const required=prepareMobileRunicTravel(chargedPreview,'walker',5).charge;assert.ok(required>contextual.state.runicArtifacts[bodyId].charge);
 const insufficient=structuredClone(remote);insufficient.actors.walker.mana=required+1;assert.equal(nextNpcTurn(insufficient,'world'),null);
 const hiddenGoal=structuredClone(remote);hiddenGoal.actors.walker.agency.goals[0].requiresKnowledge='fact-walker';assert.equal(nextNpcTurn(hiddenGoal,'world')?.actorId,'walker');
 let returnState=contextual.state,cycles=1,journey;for(let i=0;i<10;i++){
  returnState=step(returnState,returnState.actors.a.location==='yard'?'out':'back','move');
  const journeyTurn=nextNpcTurn(returnState,'world');assert.equal(journeyTurn?.actorId,'walker');const next=resolve(returnState,journeyTurn,'world');assert.equal(next.result.success,true,JSON.stringify(next.result));validate(next.state);
  if(next.result.movement){journey=next;assert.equal(next.result.manaDelta,-2);assert.equal(next.state.actors.walker.location,'yard');assert.equal(next.state.runicArtifacts[bodyId].charge,returnState.runicArtifacts[bodyId].charge-required);break;}
  assert.equal(next.result.runicCultivation.kind,'charge-core');assert.equal(next.state.runicArtifacts[bodyId].charge-returnState.runicArtifacts[bodyId].charge,-next.result.manaDelta);assert.equal(next.state.actors.walker.location,'waypoint');cycles++;returnState=next.state;
 }assert.ok(journey);assert.ok(cycles>1);assert.equal(journey.state.actors.walker.mana,remote.actors.walker.mana-required-2);
 const immobile=structuredClone(low);immobile.runicArtifacts[bodyId].integrity=0;assert.equal(nextNpcTurn(immobile,'world'),null);
 const before=structuredClone(s.runicArtifacts[bodyId]),turn=nextNpcTurn(s,'world');assert.equal(turn?.actorId,'walker');const moved=resolve(s,turn,'world');assert.equal(moved.result.success,true,JSON.stringify(moved.result));assert.equal(moved.result.npcAction.targetId,'out');s=moved.state;assert.equal(s.actors.walker.location,'annex');assert.equal(s.actors.a.location,'yard');assert.ok(s.runicArtifacts[bodyId].charge<before.charge);assert.ok(s.runicArtifacts[bodyId].integrity<before.integrity);assert.deepEqual(resolve(s,turn,'world'),moved);validate(s);
 reject(s,'chargeBody');s=step(s,'out','move');const chargeBefore=s.runicArtifacts[bodyId].charge,energy=s.actors.walker.mana,chargeTurn=nextNpcTurn(s,'world');assert.equal(chargeTurn?.actorId,'walker');const charged=resolve(s,chargeTurn,'world');assert.equal(charged.result.success,true,JSON.stringify(charged.result));assert.equal(charged.result.npcAction.targetId,'chargeSelf');assert.equal(charged.state.runicArtifacts[bodyId].charge,chargeBefore+8);assert.equal(charged.state.actors.walker.mana,energy-8);assert.equal(charged.state.runic?.walker,undefined);validate(charged.state);
 s=charged.state;
 const workshop=gm(s,{targets:{repairWalker:{...t('repair-artifact',bodyId),location:'annex'},refineWalker:{...t('calibrate-artifact',bodyId),location:'annex'},greetWalker:{location:'annex',progress:0,social:{npc:'walker',kind:'greet',seconds:1}}}});
 assert.equal(workshop.result.status,'committed',JSON.stringify(workshop.result));s=workshop.state;
 const reveal=resolve(s,{requestId:'know-walker',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-walker']}},'gm');assert.equal(reveal.result.status,'committed');s=reveal.state;
 reject(s,'repairWalker');reject(s,'refineWalker');
 const offer=(state,target,decision)=>resolve(state,{...q(state,'greetWalker','interact'),inputs:{purpose:'promise-service',utterance:'May I restore your body?',target,fact:'fact-walker',days:1,npcDecision:decision}},'gm');
 const declined=offer(s,'repairWalker',false);assert.equal(declined.result.social.outcome,'declined');s=declined.state;reject(s,'repairWalker');
 const agreed=offer(s,'repairWalker',true);assert.equal(agreed.result.social.outcome,'accepted',JSON.stringify(agreed.result));s=agreed.state;
 const {nativeProgressionOptions}=await import('./engine.mjs');assert.ok(nativeProgressionOptions(s,'a','player').some(x=>x.targetId==='repairWalker'));reject(s,'refineWalker');
 const absent=structuredClone(s);absent.actors.walker.location='yard';reject(absent,'repairWalker');
 const noStock=structuredClone(s);delete noStock.goods.stocks.a.plate;reject(noStock,'repairWalker','materials-or-tools');
 const expired=structuredClone(s);expired.time=agreed.result.social.commitment.due;reject(expired,'repairWalker');
 const withdraw=resolve(s,{...q(s,'greetWalker','interact'),inputs:{purpose:'withdraw-promise',utterance:'I cannot undertake the repair.',promise:agreed.result.social.commitment.id}},'player');assert.equal(withdraw.result.social.outcome,'withdrawn');reject(withdraw.state,'repairWalker');
 const bodyBefore=structuredClone(s.runicArtifacts[bodyId]),stock=s.goods.stocks.a.plate,repairRequest=q(s,'repairWalker'),repair=resolve(s,repairRequest,'player');assert.equal(repair.result.success,true,JSON.stringify(repair.result));assert.equal(repair.result.commitment.kind,'fulfilled');assert.equal(repair.result.runicCultivation.patient,'walker');assert.equal(repair.state.goods.stocks.a.plate,stock-1);assert.ok(repair.state.runicArtifacts[bodyId].integrity>bodyBefore.integrity);assert.equal(repair.state.runicArtifacts[bodyId].owner,'walker');assert.equal(repair.state.runicArtifacts[bodyId].charge,bodyBefore.charge);assert.deepEqual(resolve(repair.state,repairRequest,'player'),repair);s=repair.state;reject(s,'repairWalker');
 const consent=offer(s,'refineWalker',true);assert.equal(consent.result.social.outcome,'accepted');s=consent.state;const refinement=resolve(s,q(s,'refineWalker'),'player');assert.equal(refinement.result.success,true,JSON.stringify(refinement.result));assert.equal(refinement.result.commitment.kind,'fulfilled');assert.equal(refinement.state.runicArtifacts[bodyId].calibration.level,3);assert.equal(refinement.state.runicArtifacts[bodyId].owner,'walker');assert.equal(refinement.state.runic?.walker,undefined);validate(refinement.state);
 // A construct without any personal mana is not permanently stranded.
 // A specialist pays their own reserve for an exact voluntary recharge.
 // The same independent body may now use its proved structure root to
 // defend itself via the shared counter owner, without artisan enrollment.
 const defence=structuredClone(refinement.state);
 const guard={...context(bodyId,'brace',{actorId:'walker'}),location:'annex',combat:{kind:'guard',mode:'counter',against:'kinetic',scaling:'native',repeatable:true}};
 const registered=gm(defence,{targets:{walkerGuard:guard}});
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));
 const ready=registered.state,chargeForGuard=ready.runicArtifacts[bodyId].charge,integrityForGuard=ready.runicArtifacts[bodyId].integrity;
 const {prepareRunicUse}=await import('./runic.mjs');
 const insufficientGuard=structuredClone(ready);insufficientGuard.runicArtifacts[bodyId].charge=0;
 assert.equal(prepareRunicUse(insufficientGuard,{actorId:'walker'},guard).reason,'runic-capability');
 const wrongGuard=structuredClone(guard);wrongGuard.combat.against='magical';
 assert.equal(prepareRunicUse(ready,{actorId:'walker'},wrongGuard).reason,'runic-capability');
 const ward=enterpriseTurn(ready,'walker','attempt','walkerGuard');
 assert.equal(ward.result.npcAction.targetId,'walkerGuard');assert.equal(ward.state.actors.walker.combatGuard.counter.system,'runic');assert.equal(ward.state.actors.walker.combatGuard.counter.against,'kinetic');
 assert.ok(ward.result.runeUse.chargeDelta<0);assert.ok(ward.result.runeUse.integrityDelta<0);assert.equal(ward.state.runicArtifacts[bodyId].charge,chargeForGuard+ward.result.runeUse.chargeDelta);assert.equal(ward.state.runicArtifacts[bodyId].integrity,integrityForGuard+ward.result.runeUse.integrityDelta);assert.equal(ward.state.runic?.walker,undefined);assert.deepEqual(resolve(ward.state,ward.req,'world').result,ward.result);
 const empty=structuredClone(refinement.state);empty.runicArtifacts[bodyId].charge=0;empty.actors.walker.mana=0;
 const charging=gm(empty,{targets:{assistCharge:{...t('charge-core',bodyId,{amount:20}),location:'annex'}}});
 assert.equal(charging.result.status,'committed',JSON.stringify(charging.result));s=charging.state;
 reject(s,'assistCharge');const noConsent=offer(s,'assistCharge',false);assert.equal(noConsent.result.social.outcome,'declined');reject(noConsent.state,'assistCharge');
 const agreedCharge=offer(noConsent.state,'assistCharge',true);assert.equal(agreedCharge.result.social.outcome,'accepted',JSON.stringify(agreedCharge.result));s=agreedCharge.state;
 assert.ok(nativeProgressionOptions(s,'a','player').some(x=>x.targetId==='assistCharge'));
 const noMana=structuredClone(s);noMana.actors.a.mana=19;reject(noMana,'assistCharge','resource');
 const broken=structuredClone(s);broken.runicArtifacts[bodyId].integrity=0;reject(broken,'assistCharge');
 const full=structuredClone(s);full.runicArtifacts[bodyId].charge=250;validate(full);reject(full,'assistCharge');
 const chargeRequest=q(s,'assistCharge'),paid=resolve(s,chargeRequest,'player');assert.equal(paid.result.success,true,JSON.stringify(paid.result));assert.equal(paid.result.commitment.kind,'fulfilled');assert.equal(paid.result.runicCultivation.patient,'walker');assert.equal(paid.result.manaDelta,-20);assert.equal(paid.state.runicArtifacts[bodyId].charge,20);assert.equal(paid.state.actors.walker.mana,0);assert.equal(paid.state.runicArtifacts[bodyId].integrity,s.runicArtifacts[bodyId].integrity);assert.equal(paid.state.runicArtifacts[bodyId].owner,'walker');assert.equal(paid.state.runic?.walker,undefined);assert.deepEqual(resolve(paid.state,chargeRequest,'player'),paid);reject(paid.state,'assistCharge');validate(paid.state);
});

test('earned Boundless Resonance Bridge sustains multiple real passages with exact time, charge and wear',()=>{
 const k='infinite-resonance-network';
 let s=midThrough(10,middleSetup(2,evo(k)));
 s=evolutionTargets(step(s,'express'),k,'site-5','triple');s=step(s,'evolve1');
 // Isolate charge availability on existing, earned artifacts. No new core
 // or new proof is created; the same real transfer is resolved below.
 const dest='site-4',src='triple';
 s.runicArtifacts[dest].charge=0;s.runicArtifacts[src].charge=32;
 s=addRunic(s,{longBridge:t('bridge-charge',dest,{other:src,amount:24,seconds:24}),tooFastBridge:t('bridge-charge',dest,{other:src,amount:24,seconds:8})});
 reject(s,'longBridge');s=step(s,'evolve2');reject(s,'tooFastBridge');
 const depleted=structuredClone(s);depleted.runicArtifacts[src].charge=23;reject(depleted,'longBridge');
 const fragile=structuredClone(s);fragile.runicArtifacts[src].integrity=2;reject(fragile,'longBridge');
 const poor=structuredClone(s);poor.actors.a.mana=6;reject(poor,'longBridge','resource');
 const before=structuredClone(s.runicArtifacts),mana=s.actors.a.mana,time=s.time,proofs=s.runic.a.order;
 const failed=structuredClone(s);failed.actors.a.attribute=10;failed.actors.a.proficiency=0;failed.targets.longBridge.runic.dc=12;failed.rng=0;
 const miss=act(failed,'longBridge');assert.equal(miss.result.status,'committed');assert.equal(miss.result.success,false);
 assert.equal(miss.state.runicArtifacts[src].charge,before[src].charge);assert.equal(miss.state.runicArtifacts[dest].charge,before[dest].charge);
 assert.equal(miss.state.runicArtifacts[src].integrity,before[src].integrity-3);assert.equal(miss.state.runicArtifacts[dest].integrity,before[dest].integrity-3);assert.equal(miss.result.manaDelta,-7);validate(miss.state);
 const request=q(s,'longBridge'),out=resolve(s,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);
 assert.equal(out.state.time,time+24);assert.equal(out.state.actors.a.mana,mana-7);
 assert.equal(out.state.runicArtifacts[src].charge,before[src].charge-24);assert.equal(out.state.runicArtifacts[dest].charge,before[dest].charge+24);
 for(const id of [src,dest])assert.equal(out.state.runicArtifacts[id].integrity,before[id].integrity-3);
 assert.equal(out.result.runicCultivation.bridgeCycles,3);assert.equal(out.state.runic.a.order,proofs);assert.equal(out.state.runicArtifacts[dest].donor,before[dest].donor);assert.deepEqual(resolve(out.state,request,'player'),out);validate(out.state);
});

test('earned Runic Order V sustains actual local inscription combat by paying for contextual recharge and repair',async ctx=>{
 const {nativeProgressionOptions}=await import('./engine.mjs');
 const {inspectScene,lockedGameplayOperation}=await import('./gameplay.mjs');
 const {embodiedCapability}=await import('./native-durability.mjs');
 const {portableChargeCandidates,portableMaintenanceCandidates}=await import('./runic.mjs');
 let s=through(5,setup(2,{talent:'F',focus:'inscription-control'},true));
 const site='site-4',initial=structuredClone(s.runicArtifacts[site]),body=embodiedCapability(s,'a');
 s.actors.b={controller:'defender',location:'yard',attribute:1,proficiency:0,mana:100,knowledge:[],living:ordinaryHuman('Training opponent')};
 s.targets.combatCircuit={...context(site,'warm'),combat:{kind:'strike',opponent:'b',damage:1,damageKind:'magical',scaling:'native',repeatable:true}};
 validate(s);
 const start=s.time,records=[],option=(n,kind)=>nativeProgressionOptions(n,'a','player').find(x=>x.source==='contextual'&&x.kind===kind&&x.subject===site);
 const transaction=(n,targetId,intent)=>{
  const request=q(n,targetId,intent),out=resolve(n,request,'player');
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));validate(out.state);assert.deepEqual(resolve(out.state,request,'player'),out);
  records.push({kind:intent,targetId,elapsed:out.result.elapsed,mana:out.result.manaDelta,charge:out.state.runicArtifacts[site].charge,integrity:out.state.runicArtifacts[site].integrity,damage:out.result.combat?.damage??0});
  return out.state;
 };
 // A genuine paid discharge increases actual wear and reduces stored charge.
 s=transaction(s,'combatCircuit','attempt');assert.ok(s.runicArtifacts[site].charge<initial.charge);assert.ok(s.runicArtifacts[site].integrity<initial.integrity);
 const charge=option(s,'charge-core'),repair=option(s,'repair-artifact');
 assert.ok(charge&&repair,JSON.stringify(nativeProgressionOptions(s,'a','player')));
 const beforeCharge=structuredClone(s.runicArtifacts[site]),mana=s.actors.a.mana;
 const inspect=(n,scene='combat')=>inspectScene({text:JSON.stringify(n)},n.campaignId,'player','a',{scene});
 const hostRecovery=(n,option)=>{
  const snapshot=JSON.stringify(n),scene=inspect(n),choice=scene.options.find(x=>x.targetId===option.targetId&&x.intent===option.intent);
  assert.ok(choice?.ready,JSON.stringify(scene.options));assert.equal(choice.site,site);
  assert.equal(scene.options.filter(x=>x.targetId===choice.targetId&&x.intent===choice.intent).length,1);
  assert.ok(scene.status.windows.find(x=>x.kind==='native-recovery')?.options.some(x=>x.targetId===choice.targetId));
  assert.ok(inspect(n,'aftermath').options.some(x=>x.targetId===choice.targetId));assert.equal(JSON.stringify(n),snapshot);
  const request=q(n,choice.targetId,choice.intent),result=lockedGameplayOperation(n,request,'player',{worldTurns:0});
  assert.equal(result.result.status,'committed',JSON.stringify(result.result));assert.equal(result.result.success,true);validate(result.state);
  assert.deepEqual(lockedGameplayOperation(result.state,request,'player',{worldTurns:5}),result);
  assert.ok(result.result.action.windows.some(x=>x.kind==='runicCultivation'));
  const receipt=result.state.history[request.requestId].result;
  records.push({kind:choice.intent,targetId:choice.targetId,elapsed:receipt.elapsed,mana:receipt.manaDelta,charge:result.state.runicArtifacts[site].charge,integrity:result.state.runicArtifacts[site].integrity,damage:0});
  return result.state;
 };
 s=hostRecovery(s,charge);
 assert.equal(s.actors.a.mana,mana-charge.amount);assert.equal(s.runicArtifacts[site].charge,beforeCharge.charge+charge.amount);assert.equal(s.runicArtifacts[site].integrity,beforeCharge.integrity);
 const beforeRepair=structuredClone(s.runicArtifacts[site]),stock=s.goods.stocks.a.plate;
 // Re-inspect after the recharge, as in actual gameplay.
 const service=option(s,'repair-artifact');assert.ok(service);
 s=hostRecovery(s,service);
 assert.equal(s.goods.stocks.a.plate,stock-1);assert.ok(s.runicArtifacts[site].integrity>beforeRepair.integrity);assert.equal(s.runicArtifacts[site].charge,beforeRepair.charge);
 assert.deepEqual(embodiedCapability(s,'a'),body);assert.equal(rv(s).order.number,5);
 // The local core must not appear remotely, without ownership, or with a
 // concealed manual. No actual resource mutation on these read-only copies.
 const accessible=(n,fn)=>fn(n,'a').some(t=>t.runic.subject===site);
 const remote=structuredClone(s);remote.actors.a.location='annex';
 assert.equal(accessible(remote,portableChargeCandidates),false);assert.equal(accessible(remote,portableMaintenanceCandidates),false);
 const foreign=structuredClone(s);foreign.runicArtifacts[site].owner='b';
 assert.equal(accessible(foreign,portableChargeCandidates),false);assert.equal(accessible(foreign,portableMaintenanceCandidates),false);
 const unfunded=structuredClone(s);unfunded.actors.a.mana=0;delete unfunded.goods.stocks.a.plate;
 assert.equal(accessible(unfunded,portableChargeCandidates),false);assert.equal(accessible(unfunded,portableMaintenanceCandidates),false);
 const hidden=structuredClone(s);hidden.runicPatterns['pattern-4'].manual='undisclosed-diagram';
 assert.equal(accessible(hidden,portableChargeCandidates),false);assert.equal(accessible(hidden,portableMaintenanceCandidates),false);
 // Renew the same funded combat application if its actual opponent is still
 // functional. Do not reset an incapacitated opponent to manufacture a fight.
 if(s.actors.b.living.health.hp>0)s=transaction(s,'combatCircuit','attempt');
 assert.equal(rv(s).order.number,5);
 ctx.diagnostic('Runic local combat maintenance '+JSON.stringify({order:5,initial,records,elapsed:s.time-start,remainingHp:s.actors.b.living.health.hp}));
});

test('earned fixed Runic maintenance is exposed to a real earlier hostile response through the gameplay host',async ctx=>{
 const {inspectScene}=await import('./gameplay.mjs');
 const {intrinsicDurability}=await import('./native-durability.mjs');
 let s=through(5,setup(2,{talent:'F',focus:'inscription-control'},true));
 const site='site-4';s.actors.a.combatCoordinates={location:'yard',x:0,y:0};
 s.actors.b={controller:'world',location:'yard',attribute:1,proficiency:0,mana:100,knowledge:[],living:ordinaryHuman('Hostile rival'),combatCoordinates:{location:'yard',x:1,y:0},agency:{personality:{ambition:100,diligence:80,caution:0,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true}};
 s.targets.contact={...context(site,'warm'),combat:{kind:'strike',opponent:'b',damage:1,damageKind:'magical',scaling:'native',repeatable:true}};
 s=step(s,'contact','attempt');assert.ok(s.actors.b.living.health.hp>0);
 s.actors.a.attribute=14;s.actors.b.attribute=200;
 s.targets.reply={location:'yard',progress:0,context:{actorId:'b',description:'Quick physical reply',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:intrinsicDurability(s,'a').kinetic+40,damageKind:'kinetic',repeatable:true}};
 s.actors.b.agency.goals=[{id:'reply',targetId:'reply',intent:'attempt',motive:'survival',priority:100,repeat:true,done:false}];
 validate(s);const initial=JSON.stringify(s),scene=inspectScene({text:initial},s.campaignId,'player','a',{scene:'combat'});
 const records=[];
 // The authored short recharge is a different lawful action. It cannot
 // be interrupted by an equally long reply; a weak blow also cannot
 // interrupt by damaging contact when fully absorbed.
 const short=scene.options.find(x=>x.kind==='charge-core'&&x.site===site&&x.ready&&x.seconds===2);
 assert.ok(short);const shortRequest=q(s,short.targetId,short.intent);
 const shortResult=lockedGameplayOperation(s,shortRequest,'player',{worldTurns:1});
 assert.equal(shortResult.result.status,'committed');assert.equal(shortResult.result.success,true);
 assert.equal(shortResult.state.history[shortRequest.requestId].result.nativeExchange,undefined);
 assert.ok(shortResult.state.runicArtifacts[site].charge>s.runicArtifacts[site].charge);
 const weak=structuredClone(s);weak.targets.reply.combat.damage=30;
 const slow=scene.options.find(x=>x.kind==='charge-core'&&x.site===site&&x.ready&&x.targetId.startsWith('native-training-')&&x.seconds>2);assert.ok(slow);
 const weakRequest=q(weak,slow.targetId,slow.intent),weakResult=lockedGameplayOperation(weak,weakRequest,'player',{worldTurns:1});
 assert.equal(weakResult.result.status,'committed',JSON.stringify(weakResult.result));assert.equal(weakResult.result.success,true,JSON.stringify(weakResult.result));
 const weakExchange=weakResult.state.history[weakRequest.requestId].result.nativeExchange;
 assert.equal(weakExchange?.reaction.damage,0);assert.equal(weakExchange.interrupted,undefined);
 assert.equal(weakResult.state.time,weak.time+slow.seconds);assert.ok(weakResult.state.runicArtifacts[site].charge>weak.runicArtifacts[site].charge);
 // A fully absorbed attack is still an observable hostile response. It
 // must end the GM batch without silently advancing the next command.
 const {runGmBatch,reconcileGmBatch}=await import('./gm-turn.mjs');
 const batch={campaignId:weak.campaignId,actorId:'a',expectedRevision:weak.revision,steps:[{principal:'player',action:weakRequest,options:{worldTurns:1}},{principal:'player',action:{...weakRequest,requestId:'after-contested-maintenance',intent:'wait',targetId:'wait-60'},options:{worldTurns:0}}]};
 const contested=runGmBatch(weak,batch);
 assert.equal(contested.result.stop,'interruption');assert.equal(contested.result.steps.length,1);
 assert.equal(contested.state.history['after-contested-maintenance'],undefined);
 assert.equal(contested.state.time,weakResult.state.time);assert.deepEqual(contested.state,weakResult.state);
 assert.deepEqual(reconcileGmBatch(contested.state,batch,'gm').steps,contested.result.steps);
 assert.equal(runGmBatch(contested.state,batch).state,contested.state);validate(contested.state);
 for(const kind of ['charge-core','repair-artifact']){
  const option=scene.options.find(x=>x.kind===kind&&x.site===site&&x.ready&&x.targetId.startsWith('native-training-')&&x.seconds>2);assert.ok(option,JSON.stringify(scene.options));
  const req=q(s,option.targetId,option.intent),out=lockedGameplayOperation(s,req,'player',{worldTurns:1});
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,false,JSON.stringify(out.result));
  const n=out.state,receipt=n.history[req.requestId].result,x=receipt.nativeExchange;
  assert.equal(x.interrupted,'native-preparation-interrupted',JSON.stringify(receipt));assert.equal(x.reaction.kind,'strike');assert.ok(x.reaction.damage>0);
  assert.equal(n.time,s.time+2);assert.equal(n.revision,s.revision+2);assert.equal(receipt.roll,null);
  assert.equal(n.actors.a.mana,s.actors.a.mana-option.manaCost);assert.equal(n.runicArtifacts[site].charge,s.runicArtifacts[site].charge);assert.equal(n.runicArtifacts[site].integrity,s.runicArtifacts[site].integrity);
  assert.equal(n.goods.stocks.a.plate,s.goods.stocks.a.plate-(kind==='repair-artifact'?1:0));
  assert.equal(n.actors.a.living.health.hp,s.actors.a.living.health.hp-x.reaction.damage);
  assert.ok(out.result.action.windows.some(w=>w.kind==='native-exchange'&&w.rows.some(r=>r.label==='Incoming damage'&&r.value===x.reaction.damage)));
  assert.equal(rv(n).order.number,5);validate(n);assert.deepEqual(lockedGameplayOperation(n,req,'player',{worldTurns:5}).result,out.result);
  const quiet=lockedGameplayOperation(s,req,'player',{worldTurns:0});assert.equal(quiet.result.success,true,JSON.stringify(quiet.result));assert.equal(quiet.state.time,s.time+option.seconds);
  assert.ok(kind==='charge-core'?quiet.state.runicArtifacts[site].charge>s.runicArtifacts[site].charge:quiet.state.runicArtifacts[site].integrity>s.runicArtifacts[site].integrity);
  records.push({kind,damage:x.reaction.damage,mana:receipt.manaDelta,material:receipt.runicCultivation.consumed,elapsed:n.time-s.time});
 }
 assert.equal(JSON.stringify(s),initial);
 ctx.diagnostic('Earned Runic contested maintenance '+JSON.stringify(records));
});

test('G01 transferred charged Runic artifact remains usable in direct combat by an ordinary recipient',async ctx=>{
 const {inspectCombatComposition}=await import('./engine.mjs');
 const {runGmBatch,reconcileGmBatch}=await import('./gm-turn.mjs');
 let s=through(5,setup(2,{talent:'F',focus:'inscription-control'},true));
 s.actors.b={controller:'buyer',location:'yard',mana:0,attribute:50,proficiency:0,knowledge:[],living:ordinaryHuman('Recipient')};
 const site='portable-coil';
 const reg=gm(s,{entities:{[site]:entity('Portable coil'),knownMaker:{kind:'person',name:'Artificer',summary:'Known maker',links:[{kind:'actor',id:'a'}]}},facts:{'fact-known-maker':{entityId:'knownMaker',kind:'fact',text:'Known maker',discovery:'narrative'}},runicSites:{[site]:{location:'yard',pattern:'pattern-4',portable:true}},targets:{coilRepair:t('repair-artifact','site-1'),coilOrder:t('advance-order',6),coilBuild:t('inscribe',site),coilCharge:t('charge-core',site,{amount:20}),coilUse:context(site,'warm'),coilOffer:t('offer-artifact',site,{other:'b'}),coilAccept:t('accept-artifact',site),coilBuyerUse:context(site,'warm',{actorId:'b'}),coilBuyerStrike:{...context(site,'warm',{actorId:'b'}),combat:{kind:'strike',opponent:'a',damage:1,damageKind:'magical',scaling:'native',repeatable:true}}}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 s=step(step(s,'coilRepair'),'coilOrder');s=step(step(step(s,'coilBuild'),'coilCharge'),'coilUse','attempt');s=buyer(step(s,'coilOffer'),'coilAccept');
 s.actors.b.knowledge.push('fact-known-maker');assert.equal(s.runic.b,undefined);assert.equal(s.actors.b.mana,0);validate(s);
 const registered=resolve(s,{...q(s,'coilBuyerStrike','attempt'),actorId:'b'},'buyer');assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));
 const spec={runicCast:{site,application:'warm',opponent:'a',tempo:'quick',investment:1}},p=inspectCombatComposition(s,'b','buyer',spec);assert.ok(p.ready,JSON.stringify(p));
 const req={...q(s,p.targetId,p.intent),actorId:'b',inputs:p.inputs},batch={campaignId:s.campaignId,actorId:'b',expectedRevision:s.revision,steps:[{principal:'buyer',action:req,options:{worldTurns:0}}]},out=runGmBatch(s,batch);
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));const r=out.state.history[req.requestId].result;
 assert.equal(r.combat.offense.potentialDamage,registered.result.combat.offense.potentialDamage);assert.equal(r.manaDelta,0);assert.equal(out.state.runic.b,undefined);
 assert.equal(out.state.runicArtifacts[site].charge,s.runicArtifacts[site].charge+r.runeUse.chargeDelta);assert.equal(out.state.runicArtifacts[site].integrity,s.runicArtifacts[site].integrity+r.runeUse.integrityDelta);assert.deepEqual(reconcileGmBatch(out.state,batch,'gm').steps,out.result.steps);validate(out.state);
 const empty=structuredClone(s);empty.runicArtifacts[site].charge=0;assert.equal(inspectCombatComposition(empty,'b','buyer',spec).ready,false);
 assert.equal(inspectCombatComposition(s,'a','player',{runicCast:{...spec.runicCast,opponent:'b'}}).ready,false);
 // The recipient's independent tactics can discover the very same portable
 // application without a bespoke registered attack or granted cultivation.
 let duel=structuredClone(s);delete duel.targets.coilBuyerStrike;
 duel.actors.b.controller='world';duel.actors.b.agency={personality:{ambition:100,diligence:60,caution:0,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true};
 duel.targets.coilProbe={location:'yard',progress:0,context:{actorId:'a',description:'Observed hostile contact',dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'b',damage:1,damageKind:'magical',repeatable:true}};
 duel=step(duel,'coilProbe','attempt');
 const turn=nextNpcTurn(duel,'world');assert.equal(turn?.actorId,'b');const response=resolve(duel,turn,'world');assert.equal(response.result.status,'committed',JSON.stringify(response.result));assert.ok(response.result.runeUse,JSON.stringify(response.result));assert.equal(response.result.runeUse.site,site);assert.equal(response.result.manaDelta,0);assert.equal(response.state.runic.b,undefined);assert.equal(response.state.runicArtifacts[site].charge,duel.runicArtifacts[site].charge+response.result.runeUse.chargeDelta);validate(response.state);
 ctx.diagnostic(JSON.stringify({output:r.combat.offense.potentialDamage,damage:r.combat.damage,charge:r.runeUse.chargeDelta,wear:r.runeUse.integrityDelta,mana:r.manaDelta,npcCharge:response.result.runeUse.chargeDelta,npcDamage:response.result.combat?.damage}));
});

test('personal Runic inscriptions grow through distinct root applications and practical use, not rank or a fixed spell catalogue',async()=>{
 const {inspectOriginalRunic,inspectRunicApplication,inspectFormulaShare}=await import('./engine.mjs');
 const design={name:'Hearth of the Wandering Stars',glyphs:['thermal-warm','light-illuminate'],material:'plate',personal:true};
 let s=setup(2,{focus:'glyph-comprehension'});s.embodiedAscension=true;s.runicLaws.ra=withRunicRefinement(s.runicLaws.ra);validate(s);s=through(1,s);s=study(s,'light-illuminate');assert.equal(inspectOriginalRunic(s,'a','player',design).ready,false);
 s=throughRemainingToTwo(s);const p=inspectOriginalRunic(s,'a','player',design);assert.ok(p.ready,JSON.stringify(p));
 const req={...q(s,p.targetId),inputs:p.inputs},made=resolve(s,req,'player');assert.equal(made.result.status,'committed',JSON.stringify(made.result));assert.ok(made.result.success);s=made.state;
 const id=p.patternId,site=p.siteId,record=n=>rv(n).personalManifestations.find(x=>x.id===id);
 assert.equal(record(s).stage,'Foundation');assert.equal(s.runicPatterns[id].personal,'a');assert.equal(resolve(s,req,'player').state,s);
 while(s.runic.a.patterns[id]<s.runicLaws.ra.mastery)s=step(s,id+'-practice');
 s=step(s,id+'-inscribe');assert.equal(record(s).stage,'Foundation');
 s=step(s,id+'-use-0','attempt');assert.equal(record(s).stage,'Emerging');assert.deepEqual(record(s).demonstrated,['warm']);reject(s,id+'-calibrate');
 const practical=gm(s,{targets:{'warm-refuge':context('site-1','warm',{description:'Warm the refuge for travellers'})}});assert.equal(practical.result.status,'committed',JSON.stringify(practical.result));s=practical.state;
 const reuse=inspectRunicApplication(s,'a','player','warm-refuge',site);assert.ok(reuse.ready,JSON.stringify(reuse));const before=s.actors.a.mana,applied=resolve(s,{...q(s,reuse.targetId,'attempt'),inputs:reuse.inputs},'player');assert.equal(applied.result.status,'committed',JSON.stringify(applied.result));assert.equal(applied.result.success,true);s=applied.state;assert.equal(s.actors.a.mana,before-reuse.manaCost);assert.equal(record(s).stage,'Emerging');
 s=step(s,id+'-use-1','attempt');assert.equal(record(s).stage,'Developed');assert.deepEqual(record(s).demonstrated,['warm','illuminate']);
 assert.equal(s.runic.a.order,2);validate(s);const later=structuredClone(s);later.time+=1000;assert.equal(record(later).stage,'Developed');
 const mana=s.actors.a.mana,stock=s.goods.stocks.a.plate;s=step(s,id+'-calibrate');assert.equal(s.actors.a.mana,mana-4);assert.equal(s.goods.stocks.a.plate,stock-1);assert.equal(record(s).stage,'Mature');assert.equal(record(s).calibration,1);assert.equal(s.runic.a.order,2);
 const foreign=structuredClone(s);foreign.actors.b={controller:'other',location:'yard',mana:100,attribute:50,proficiency:0,knowledge:[],living:ordinaryHuman('Other artisan')};validate(foreign);assert.equal(inspectFormulaShare(foreign,'a','player',{pattern:id,recipient:'b'}).ready,false);
 function throughRemainingToTwo(n){n=mastered(n,2);n=step(n,'inscribe-2');n=step(n,'use-2','attempt');return step(n,'order-2');}
});


test('Runic personal branches require a fully demonstrated parent and new roots; carried cores remain personal and paid',async()=>{
 const {inspectOriginalRunic,inspectRunicApplication}=await import('./engine.mjs');
 let s=setup(2,{focus:'glyph-comprehension'});s.embodiedAscension=true;s.runicLaws.ra=withRunicRefinement(s.runicLaws.ra);validate(s);s=through(2,s);
 const root={name:'Wandering Hearth',glyphs:['thermal-warm'],material:'plate',personal:true};
 const child={name:'Wandering Hearth of Light',glyphs:['thermal-warm','light-illuminate'],material:'plate',personal:true};
 function draft(design){const p=inspectOriginalRunic(s,'a','player',design);assert.ok(p.ready,JSON.stringify(p));const req={...q(s,p.targetId),inputs:p.inputs},out=resolve(s,req,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.ok(out.result.success);s=out.state;assert.deepEqual(resolve(s,req,'player').result,out.result);while(s.runic.a.patterns[p.patternId]<rv(s).patterns[p.patternId].requiredPractice)s=step(s,p.patternId+'-practice');s=step(s,p.patternId+'-inscribe');return p;}
 const parent=draft(root),next={...child,evolves:parent.patternId};
 assert.equal(inspectOriginalRunic(s,'a','player',next).ready,false);
 s=step(s,parent.patternId+'-use-0','attempt');
 assert.equal(inspectOriginalRunic(s,'a','player',{...root,name:'Only renamed',evolves:parent.patternId}).ready,false);
 assert.equal(inspectOriginalRunic(s,'a','player',{...next,evolves:'pattern-1'}).ready,false);
 s=study(s,'light-illuminate');const fixed=draft(next);
 s=step(s,fixed.patternId+'-use-0','attempt');s=step(s,fixed.patternId+'-use-1','attempt');
 assert.equal(rv(s).personalManifestations.find(x=>x.id===fixed.patternId).stage,'Evolved');
 assert.equal(rv(s).personalManifestations.find(x=>x.id===fixed.patternId).evolvesFrom,parent.patternId);
 const portable={...next,name:'Traveling Hearth of Light',core:'crystal',portable:true};
 assert.equal(inspectOriginalRunic(s,'a','player',portable).ready,false);
 s=throughRemaining(s);const reg=gm(s,{targets:{personalRepair:t('repair-artifact','site-1'),personalOrder:t('advance-order',6)}});assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=step(step(reg.state,'personalRepair'),'personalOrder');
 const carried=draft(portable);assert.equal(s.runicSites[carried.siteId].portable,true);
 s=step(s,carried.patternId+'-charge');let before=s.runicArtifacts[carried.siteId].charge;s=step(s,carried.patternId+'-use-0','attempt');assert.ok(s.runicArtifacts[carried.siteId].charge<before);
 s=step(s,carried.patternId+'-charge');
 // The already earned opening becomes a disposable independent NPC.
 // With only the prepaid core available, it can finish its second root.
 {const npc=structuredClone(s);npc.actors.a.controller='world';npc.actors.a.mana=0;npc.actors.a.agency={personality:{ambition:90,diligence:90,caution:10,compassion:30,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:npc.time}};validate(npc);
 const turn=nextNpcTurn(npc,'world');assert.ok(turn);const out=resolve(npc,turn,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.npcAction.targetId,carried.patternId+'-use-1');assert.equal(out.result.success,true);assert.deepEqual(out.state.runicArtifacts[carried.siteId].personalApplications,['warm','illuminate']);assert.equal(out.state.actors.a.mana,0);assert.deepEqual(resolve(out.state,turn,'world'),out);validate(out.state);}
 s=step(s,carried.patternId+'-use-1','attempt');
 assert.equal(rv(s).personalManifestations.find(x=>x.id===carried.patternId).stage,'Evolved');
 const foreign=structuredClone(s);foreign.actors.b={controller:'other',location:'yard',mana:100,attribute:50,proficiency:0,knowledge:[],living:ordinaryHuman('Other artisan')};validate(foreign);const offer=gm(foreign,{targets:{personalOffer:t('offer-artifact',carried.siteId,{other:'b'})}});assert.equal(offer.result.status,'committed',JSON.stringify(offer.result));reject(offer.state,'personalOffer');
 validate(s);
});

test('a personal Runic signature can develop charged storage without inventing a new root or bypassing the native core order',async()=>{
 const {inspectOriginalRunic}=await import('./engine.mjs');let s=through(2,setup(2,{focus:'glyph-comprehension'}));
 const root={name:'Keeper of the Warm Stone',glyphs:['thermal-warm'],material:'plate',personal:true};
 function build(design){const p=inspectOriginalRunic(s,'a','player',design);assert.ok(p.ready,JSON.stringify(p));const req={...q(s,p.targetId),inputs:p.inputs},out=resolve(s,req,'player');assert.equal(out.result.success,true,JSON.stringify(out.result));s=out.state;assert.deepEqual(resolve(s,req,'player'),out);while(s.runic.a.patterns[p.patternId]<rv(s).patterns[p.patternId].requiredPractice)s=step(s,p.patternId+'-practice');s=step(s,p.patternId+'-inscribe');return p;}
 const base=build(root);s=step(s,base.patternId+'-use-0','attempt');
 const charged={...root,name:'Keeper of the Stored Flame',core:'crystal',evolves:base.patternId};
 assert.equal(inspectOriginalRunic(s,'a','player',charged).ready,false);
 s=mastered(s,3);s=step(s,'inscribe-3');s=step(s,'use-3','attempt');s=step(s,'order-3');
 const p=build(charged);assert.equal(s.runicArtifacts[p.siteId].charge,0);reject(s,p.patternId+'-use-0','runic-capability','attempt');
 const mana=s.actors.a.mana;s=step(s,p.patternId+'-charge');assert.equal(s.actors.a.mana,mana-rv(s).patterns[p.patternId].mu);
 const before=s.actors.a.mana;s=step(s,p.patternId+'-use-0','attempt');assert.equal(s.actors.a.mana,before);assert.equal(s.runicArtifacts[p.siteId].charge,0);assert.equal(rv(s).personalManifestations.find(x=>x.id===p.patternId).stage,'Evolved');assert.equal(s.runic.a.order,3);
 assert.equal(inspectOriginalRunic(s,'a','player',{...root,name:'Unpowered again',evolves:p.patternId}).ready,false);validate(s);
});
test('Origin Material Vessel can evolve an adapted signature onto living wood and integrate a second incompatible family before its ordinary architecture',async()=>{
 const {inspectOriginalRunic}=await import('./engine.mjs');
 for(const congenital of [false,true]){
  let s=setup(2,evo('origin-material-vessel'));if(congenital)s.embodiedAscension=true;s=through(2,s);if(!congenital)s=step(s,'express');s=study(s,'light-illuminate');
  function build(design){const p=inspectOriginalRunic(s,'a','player',design);assert.ok(p.ready,JSON.stringify(p));const out=resolve(s,{...q(s,p.targetId),inputs:p.inputs},'player');assert.equal(out.result.success,true,JSON.stringify(out.result));s=out.state;while(s.runic.a.patterns[p.patternId]<rv(s).patterns[p.patternId].requiredPractice)s=step(s,p.patternId+'-practice');s=step(s,p.patternId+'-inscribe');return p;}
  const root={name:'Root of the Hearth',glyphs:['thermal-warm'],material:'plate',personal:true};
  const p=build(root);s=step(s,p.patternId+'-use-0','attempt');
  const wood={...root,name:'Living wooden hearth',material:'wood',adapted:true,evolves:p.patternId};
  const w=build(wood);assert.equal(rv(s).patterns[w.patternId].load,4);s=step(s,w.patternId+'-use-0','attempt');assert.equal(rv(s).personalManifestations.find(x=>x.id===w.patternId).stage,'Evolved');
  const dual={...wood,name:'Living lantern hearth',glyphs:['thermal-warm','light-illuminate'],adapted:2,evolves:w.patternId};
  assert.equal(inspectOriginalRunic(s,'a','player',{...dual,evolves:p.patternId}).ready,false);
  assert.equal(inspectOriginalRunic(s,'a','player',dual).ready,congenital);
  if(!congenital)continue;
  const stock=s.goods.stocks.a.wood,d=build(dual);assert.equal(s.goods.stocks.a.wood,stock-1);assert.equal(rv(s).patterns[d.patternId].load,8);assert.equal(rv(s).patterns[d.patternId].wear,4);
  s=step(s,d.patternId+'-use-0','attempt');s=step(s,d.patternId+'-use-1','attempt');assert.equal(s.runicArtifacts[d.siteId].integrity,2);assert.equal(rv(s).personalManifestations.find(x=>x.id===d.patternId).stage,'Evolved');assert.equal(s.runic.a.order,2);assert.deepEqual(rv(s).constitutions,[]);validate(s);
 }
});

test('Heavens Inscription Hand sustains a carried personal rune directly from mana without core or transfer proof',async()=>{
 const {inspectOriginalRunic}=await import('./engine.mjs');
 let s=setup(2,evo('heavens-inscription-hand'));s.embodiedAscension=true;s=through(2,s);s=study(s,'light-illuminate');
 const design={name:'Wandering Star',glyphs:['light-illuminate'],material:'plate',personal:true,portable:true};
 const ordinary=structuredClone(s);delete ordinary.embodiedAscension;assert.equal(inspectOriginalRunic(ordinary,'a','player',design).ready,false);
 const p=inspectOriginalRunic(s,'a','player',design);assert.ok(p.ready,JSON.stringify(p));const created=resolve(s,{...q(s,p.targetId),inputs:p.inputs},'player');assert.equal(created.result.success,true,JSON.stringify(created.result));s=created.state;
 while(s.runic.a.patterns[p.patternId]<rv(s).patterns[p.patternId].requiredPractice)s=step(s,p.patternId+'-practice');s=step(s,p.patternId+'-inscribe');
 assert.equal(s.runicSites[p.siteId].portable,true);assert.equal(s.runicPatterns[p.patternId].core,undefined);
 const manual='fact-'+p.patternId,reg=gm(s,{targets:{'walk-with-star':{location:'yard',progress:0,travel:{to:'annex',seconds:5,cost:0}},'light-annex':{...context(p.siteId,'illuminate',{requiresKnowledge:[manual]}),location:'annex'}}});assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=step(reg.state,'walk-with-star','move');
 const before=s.actors.a.mana,wear=s.runicArtifacts[p.siteId].integrity,req=q(s,'light-annex','attempt'),out=resolve(s,req,'player');assert.equal(out.result.success,true,JSON.stringify(out.result));assert.ok(out.state.actors.a.mana<before);assert.ok(out.state.runicArtifacts[p.siteId].integrity<wear);assert.equal(out.state.runicArtifacts[p.siteId].charge,0);assert.equal(out.state.runic.a.order,2);assert.equal(out.state.runicArtifacts[p.siteId].transferred,undefined);assert.deepEqual(resolve(out.state,req,'player'),out);validate(out.state);
 const empty=structuredClone(s);empty.actors.a.mana=0;reject(empty,'light-annex','resource','attempt');
});

test('a personal Runic signature develops a finite independently charged network through existing owned cores',async()=>{
 const {inspectOriginalRunic,inspectRunicApplication}=await import('./engine.mjs');
 let s=midThrough(7,middleSetup(2,{focus:'glyph-comprehension'}));
 const design={name:'Hearth lattice',glyphs:['thermal-warm'],material:'plate',core:'crystal',personal:true};
 const p=inspectOriginalRunic(s,'a','player',design);assert.ok(p.ready,JSON.stringify(p));const made=resolve(s,{...q(s,p.targetId),inputs:p.inputs},'player');assert.equal(made.result.success,true,JSON.stringify(made.result));s=made.state;
 while(s.runic.a.patterns[p.patternId]<rv(s).patterns[p.patternId].requiredPractice)s=step(s,p.patternId+'-practice');
 s=step(s,p.patternId+'-inscribe');s=step(s,p.patternId+'-charge');s=step(s,p.patternId+'-use-0','attempt');
 const site=p.siteId,donor='site-4',network={...context(site,'warm'),runicUse:{site,application:'warm',network:true}};
 const reg=gm(s,{targets:{'personal-link':t('link-core',site,{other:donor}),'personal-network':network,'personal-transfer':t('transfer-charge',site,{other:donor,amount:1})}});assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 reject(s,'personal-network','runic-capability','attempt');s=step(s,'personal-link');
 const before=s.runicArtifacts[donor].charge+s.runicArtifacts[site].charge;s=step(s,'personal-transfer');assert.equal(s.runicArtifacts[donor].charge+s.runicArtifacts[site].charge,before);
 const app=inspectRunicApplication(s,'a','player','personal-network',site);assert.ok(app.ready,JSON.stringify(app));
 const req={...q(s,app.targetId,'attempt'),inputs:app.inputs},out=resolve(s,req,'player');assert.equal(out.result.success,true,JSON.stringify(out.result));assert.ok(out.result.runeUse.donorChargeDelta<0);assert.equal(out.state.runicArtifacts[donor].integrity,s.runicArtifacts[donor].integrity-1);assert.equal(out.state.runicArtifacts[site].networked,true);assert.equal(out.state.actors.a.mana,s.actors.a.mana);assert.equal(out.state.runic.a.order,7);assert.deepEqual(resolve(out.state,req,'player'),out);validate(out.state);
 const {validConvergence,nativeCreationReady,prepareCreationRunic}=await import('./creation-convergence.mjs');const {prepareRunicUse}=await import('./runic.mjs');
 const n=structuredClone(out.state),recipe={inputs:{ore:1},outputs:{tool:1},creation:{native:[{system:'runic',subject:p.patternId,minimum:7,application:'warm',manifestation:'network'}]}};
 n.goods.recipes['network-work']=recipe;
 assert.equal(validConvergence(n,recipe),true);assert.equal(nativeCreationReady(n,'a',recipe.creation),true);
 const task={location:'yard',goods:{seconds:2}},request={actorId:'a',intent:'craft'};
 const work=prepareCreationRunic(n,request,task,{recipe:'network-work'},prepareRunicUse);assert.equal(work.donor,donor);assert.ok(work.donorCharge>0);assert.equal(work.cost,0);
 n.runicArtifacts[donor].charge=0;assert.equal(prepareCreationRunic(n,request,task,{recipe:'network-work'},prepareRunicUse).reason,'creation-runic-workshop');
});

test('a personal Runic threshold consumes real inscription charge and interrupts a traversing actor at the marked point',async()=>{
 const {inspectOriginalRunic}=await import('./engine.mjs');
 let s=midThrough(7,middleSetup(2,{focus:'glyph-comprehension'}));s.embodiedAscension=true;s.runicLaws.ra=withRunicRefinement(s.runicLaws.ra);s.runicLaws.ra.materials.plate.families.push('structure');validate(s);
 const learn=gm(s,{targets:{learnBind:t('study-glyph','structure-bind')}});assert.equal(learn.result.status,'committed',JSON.stringify(learn.result));s=learn.state;while((s.runic.a.study['structure-bind']??0)<s.runicLaws.ra.glyphs['structure-bind'].study)s=step(s,'learnBind');
 const design={name:'The Vermilion Torii',glyphs:['structure-bind'],material:'plate',core:'crystal',personal:true};
 const p=inspectOriginalRunic(s,'a','player',design);assert.ok(p.ready,JSON.stringify(p));const made=resolve(s,{...q(s,p.targetId),inputs:p.inputs},'player');assert.ok(made.result.success,JSON.stringify(made.result));s=made.state;
 while(s.runic.a.patterns[p.patternId]<rv(s).patterns[p.patternId].requiredPractice)s=step(s,p.patternId+'-practice');s=step(s,p.patternId+'-inscribe');s=step(s,p.patternId+'-charge');s=step(s,p.patternId+'-use-0','attempt');
 const site=p.siteId;s.actors.a.combatCoordinates={location:'yard',x:10,y:0};s.actors.b.location='yard';s.actors.b.combatCoordinates={location:'yard',x:0,y:0};s.actors.b.mana=100;
 const route=(actorId,from,to)=>({location:'yard',progress:0,context:{actorId,description:'Walk across the courtyard',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'reposition',from,to,requires:['movement'],repeatable:true}});
 const seal=t('inscribe-personal-threshold',site,{amount:2,appearance:'A vermilion gate of suspended calligraphy',point:{x:10,y:0},seconds:4});
 const reg=gm(s,{targets:{seal,thresholdCharge:t('charge-core',site,{amount:20}),walkThrough:route('b',{x:0,y:0},{x:20,y:0}),walkAway:route('b',{x:10,y:0},{x:20,y:0}),walkBack:route('b',{x:20,y:0},{x:0,y:0}),finishBack:route('b',{x:10,y:0},{x:0,y:0})}});assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 s=step(s,'thresholdCharge');const empty=structuredClone(s);empty.runicArtifacts[site].charge=0;reject(empty,'seal');
 const before=s.runicArtifacts[site].charge,req=q(s,'seal'),armed=resolve(s,req,'player');assert.equal(armed.result.status,'committed',JSON.stringify(armed.result));assert.ok(armed.result.success);assert.ok(armed.state.runicArtifacts[site].charge<before);assert.equal(armed.state.runicArtifacts[site].personalThreshold.remaining,2);assert.deepEqual(resolve(armed.state,req,'player'),armed);s=armed.state;reject(s,'seal');
 const move=(n,key)=>{const request={...q(n,key,'attempt'),actorId:'b'},out=resolve(n,request,'buyer');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.deepEqual(resolve(out.state,request,'buyer'),out);validate(out.state);return out;};
 const prepaid=s.runicArtifacts[site].charge,first=move(s,'walkThrough');assert.equal(first.result.combat.threshold.site,site);assert.deepEqual(first.result.combat.to,{x:10,y:0});assert.deepEqual(first.state.actors.b.combatCoordinates,{location:'yard',x:10,y:0});assert.equal(first.state.runicArtifacts[site].personalThreshold.remaining,1);assert.equal(first.state.runicArtifacts[site].charge,prepaid);
 const escape=move(first.state,'walkAway');assert.equal(escape.result.combat.threshold,undefined);assert.equal(escape.state.actors.b.combatCoordinates.x,20);
 const second=move(escape.state,'walkBack');assert.equal(second.result.combat.threshold.remaining,0);assert.equal(second.state.actors.b.combatCoordinates.x,10);assert.equal(second.state.runicArtifacts[site].personalThreshold.contacts,2);
 const final=move(second.state,'finishBack');assert.equal(final.state.actors.b.combatCoordinates.x,0);assert.equal(final.result.combat.threshold,undefined);
 const free=move(final.state,'walkThrough');assert.equal(free.state.actors.b.combatCoordinates.x,20);assert.equal(free.result.combat.threshold,undefined);assert.equal(free.state.runicArtifacts[site].charge,prepaid);
 // Evolve the demonstrated gate into a programmed signal that transfers
 // actual energy through a separately witnessed native link.
 s=free.state;const receiver='site-5',relay={site:receiver,amount:1};
 const evolvedSeal=t('inscribe-personal-threshold',site,{amount:2,appearance:seal.runic.appearance,point:{x:10,y:0},seconds:4,relay});
 const linked=gm(s,{targets:{'signal-seal':evolvedSeal,'signal-link':t('link-core',receiver,{other:site}),'signal-witness':{...context(receiver,'illuminate'),runicUse:{site:receiver,application:'illuminate',network:true}},'signal-refill':t('charge-core',site,{amount:10})}});
 assert.equal(linked.result.status,'committed',JSON.stringify(linked.result));s=linked.state;
 reject(s,'signal-seal');s=step(s,'signal-link');reject(s,'signal-seal');s=step(s,'signal-witness','attempt');
 // Keep the established binding expenditure separate from the transfer.
 if(s.runicArtifacts[site].charge<10)s=step(s,'signal-refill');
 // An alternative, direction-sensitive signal is an authored variation
 // of the same witnessed threshold. It cannot interrupt a traveler.
 const signalOnly=t('inscribe-personal-threshold',site,{amount:2,appearance:seal.runic.appearance,point:{x:10,y:0},seconds:4,relay,direction:{x:1,y:0},mode:'signal'});
 const variant=gm(s,{targets:{'one-way-signal':signalOnly}});assert.equal(variant.result.status,'committed',JSON.stringify(variant.result));
 const signal=resolve(variant.state,q(variant.state,'one-way-signal'),'player');assert.ok(signal.result.success,JSON.stringify(signal.result));
 const reverse=move(signal.state,'walkBack');assert.equal(reverse.result.combat.threshold,undefined);assert.equal(reverse.state.actors.b.combatCoordinates.x,0);assert.equal(reverse.state.runicArtifacts[site].personalThreshold.remaining,2);
 const signalBefore=reverse.state.runicArtifacts[site].charge,receiverBefore=reverse.state.runicArtifacts[receiver].charge;
 const transmitted=move(reverse.state,'walkThrough');assert.equal(transmitted.result.combat.threshold.passThrough,true);assert.equal(transmitted.result.combat.threshold.signals.length,1);assert.equal(transmitted.result.combat.threshold.relay.transferred,1);assert.equal(transmitted.state.actors.b.combatCoordinates.x,20);assert.equal(transmitted.result.combat.distance,20);assert.equal(transmitted.state.runicArtifacts[site].charge,signalBefore-1);assert.equal(transmitted.state.runicArtifacts[receiver].charge,receiverBefore+1);assert.equal(transmitted.state.runicArtifacts[site].personalThreshold.remaining,1);
 const invalidDirection=structuredClone(transmitted.state);invalidDirection.runicArtifacts[site].personalThreshold.direction={x:0,y:0};assert.throws(()=>validate(invalidDirection),/invalid runic artifact/);
 const expiredSignal=structuredClone(reverse.state);expiredSignal.time=expiredSignal.runicArtifacts[site].personalThreshold.until+1;const noSignal=move(expiredSignal,'walkThrough');assert.equal(noSignal.result.combat.threshold,undefined);
 // Two physically constructed manifestations can share a route, but
 // only contacts up to the actual stopping point resolve. Build a
 // distinct second pattern using already learned native precision.
 const secondDesign=inspectOriginalRunic(s,'a','player',{name:'The Silver Closing Arch',glyphs:['structure-bind','precision-1'],material:'plate',core:'crystal',personal:true});
 assert.ok(secondDesign.ready,JSON.stringify(secondDesign));
 const drafted=resolve(s,{...q(s,secondDesign.targetId),inputs:secondDesign.inputs},'player');assert.ok(drafted.result.success,JSON.stringify(drafted.result));let ordered=drafted.state;
 while(ordered.runic.a.patterns[secondDesign.patternId]<rv(ordered).patterns[secondDesign.patternId].requiredPractice)ordered=step(ordered,secondDesign.patternId+'-practice');
 ordered=step(ordered,secondDesign.patternId+'-inscribe');ordered=step(ordered,secondDesign.patternId+'-charge');ordered=step(ordered,secondDesign.patternId+'-use-0','attempt');
 const arch=secondDesign.siteId;
 const paired=gm(ordered,{targets:{'arch-charge':t('charge-core',arch,{amount:20}),'walk-to-arch':route('a',{x:10,y:0},{x:15,y:0}),'walk-to-gate':route('a',{x:15,y:0},{x:10,y:0}),'arm-arch':t('inscribe-personal-threshold',arch,{amount:1,appearance:'A silver arch of folded inscriptions',point:{x:15,y:0},seconds:4}),'ordered-signal':t('inscribe-personal-threshold',site,{amount:2,appearance:seal.runic.appearance,point:{x:10,y:0},seconds:4,relay,mode:'signal'})}});
 assert.equal(paired.result.status,'committed',JSON.stringify(paired.result));ordered=step(paired.state,'arch-charge');
 const reverseStart=ordered;
 let forwardStart=move(ordered,'walkBack').state;
 const armBoth=n=>{n=step(n,'walk-to-arch','attempt');n=step(n,'arm-arch');n=step(n,'walk-to-gate','attempt');return step(n,'ordered-signal');};
 const forwardArmed=armBoth(forwardStart),forwardCharge=forwardArmed.runicArtifacts[receiver].charge,orderedHit=move(forwardArmed,'walkThrough');
 assert.equal(orderedHit.result.combat.threshold.site,arch);assert.equal(orderedHit.result.combat.threshold.signals.length,1);assert.equal(orderedHit.result.combat.threshold.signals[0].site,site);assert.equal(orderedHit.state.actors.b.combatCoordinates.x,15);assert.equal(orderedHit.state.runicArtifacts[receiver].charge,forwardCharge+1);assert.equal(orderedHit.state.runicArtifacts[site].personalThreshold.remaining,1);
 const reverseArmed=armBoth(reverseStart),reverseCharge=reverseArmed.runicArtifacts[receiver].charge,firstStop=move(reverseArmed,'walkBack');
 assert.equal(firstStop.result.combat.threshold.site,arch);assert.equal(firstStop.result.combat.threshold.signals,undefined);assert.equal(firstStop.state.actors.b.combatCoordinates.x,15);assert.equal(firstStop.state.runicArtifacts[receiver].charge,reverseCharge);assert.equal(firstStop.state.runicArtifacts[site].personalThreshold.remaining,2);
 const program=resolve(s,q(s,'signal-seal'),'player');assert.ok(program.result.success,JSON.stringify(program.result));s=program.state;
 assert.deepEqual(s.runicArtifacts[site].personalThreshold.relay,relay);assert.equal(s.runicArtifacts[site].personalThreshold.contacts,2);
 const beforeSource=s.runicArtifacts[site].charge,beforeReceiver=s.runicArtifacts[receiver].charge;
 const hit=move(s,'walkBack');assert.deepEqual(hit.result.combat.threshold.relay,{site:receiver,requested:1,transferred:1,sourceChargeDelta:-1});
 assert.equal(hit.state.runicArtifacts[site].charge,beforeSource-1);assert.equal(hit.state.runicArtifacts[receiver].charge,beforeReceiver+1);assert.equal(hit.state.actors.b.combatCoordinates.x,10);
 s=move(hit.state,'finishBack').state;
 // A depleted donor does not conjure energy; the already prepaid binding
 // still works and consumes its remaining contact.
 const dry=structuredClone(s);dry.runicArtifacts[site].charge=0;const blocked=move(dry,'walkThrough');
 assert.equal(blocked.result.combat.threshold.relay.transferred,0);assert.equal(blocked.state.runicArtifacts[receiver].charge,beforeReceiver+1);assert.equal(blocked.state.runicArtifacts[site].personalThreshold.remaining,0);validate(blocked.state);

});

test('a mature personal lattice coordinates separate real inscriptions and reinforces ordinary local work only while funded',async()=>{
 const {inspectOriginalRunic,inspectRunicApplication,nativeProgressionOptions}=await import('./engine.mjs');
 const {prepareRunicUse,runicManifestationPresence}=await import('./runic.mjs');
 let s=midThrough(7,middleSetup(2,{focus:'glyph-comprehension'},true));
 const p=inspectOriginalRunic(s,'a','player',{name:'The Scriptorium of Nine Lamps',glyphs:['thermal-warm'],material:'plate',core:'crystal',personal:true});assert.ok(p.ready,JSON.stringify(p));
 const made=resolve(s,{...q(s,p.targetId),inputs:p.inputs},'player');assert.ok(made.result.success,JSON.stringify(made.result));s=made.state;
 while(s.runic.a.patterns[p.patternId]<rv(s).patterns[p.patternId].requiredPractice)s=step(s,p.patternId+'-practice');
 s=step(s,p.patternId+'-inscribe');s=step(s,p.patternId+'-charge');s=step(s,p.patternId+'-use-0','attempt');
 const root=p.siteId,member='site-5',other='site-4';
 const reg=gm(s,{targets:{'lattice-charge':t('charge-core',root,{amount:20}),'lattice-member-charge':t('charge-core',member,{amount:20}),'lattice-other-charge':t('charge-core',other,{amount:20}),'lattice-attach':t('develop-personal-lattice',root,{other:member,seconds:4}),'lattice-raise':t('raise-personal-lattice',root,{seconds:4}),'lattice-evolve':t('evolve-personal-lattice',root,{seconds:4}),'lattice-calibrate':t('calibrate-artifact',root),'lattice-light':context(member,'illuminate'),'lattice-heat':context(other,'warm')}});assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 s=step(s,'lattice-charge');s=step(s,'lattice-member-charge');s=step(s,'lattice-other-charge');s=step(s,'lattice-calibrate');
 const opportunities=nativeProgressionOptions(s,'a','player'),attachOther=opportunities.find(x=>x.kind==='develop-personal-lattice'&&x.subject===root&&x.other===other);
 assert.ok(attachOther,JSON.stringify(opportunities));assert.equal(attachOther.source,'contextual');assert.equal(attachOther.expenditure.find(x=>x.resource==='charge').amount,2);
 const extra=step(s,attachOther.targetId);assert.deepEqual(extra.runicArtifacts[root].personalLattice.members,[other]);assert.equal(extra.runicArtifacts[root].charge,s.runicArtifacts[root].charge-2);validate(extra);
 const original=structuredClone(s),attach=q(s,'lattice-attach'),attached=resolve(s,attach,'player');assert.ok(attached.result.success,JSON.stringify(attached.result));assert.equal(attached.state.runicArtifacts[root].charge,original.runicArtifacts[root].charge-2);assert.equal(attached.state.runicArtifacts[root].integrity,original.runicArtifacts[root].integrity-1);assert.deepEqual(resolve(attached.state,attach,'player'),attached);s=attached.state;reject(s,'lattice-attach');
 assert.deepEqual(s.runicArtifacts[root].personalLattice.members,[member]);assert.equal(runicManifestationPresence(s,'a',member),null);
 const task=s.targets['lattice-light'],normal=prepareRunicUse(s,{actorId:'a'},task);assert.equal(normal.reason,undefined);
 const before=s,raise=q(s,'lattice-raise'),raised=resolve(s,raise,'player');assert.ok(raised.result.success,JSON.stringify(raised.result));assert.equal(raised.state.runicArtifacts[root].charge,before.runicArtifacts[root].charge-4);assert.deepEqual(resolve(raised.state,raise,'player'),raised);s=raised.state;reject(s,'lattice-raise');
 const expiry=s.runicArtifacts[root].personalLattice.until,boost=prepareRunicUse(s,{actorId:'a'},task),ordinary=prepareRunicUse(s,{actorId:'a'},s.targets['lattice-heat']);
 assert.equal(boost.presence.foundation,root);assert.equal(boost.presence.member,true);assert.equal(ordinary.presence.member,false);assert.ok(boost.presence.control>ordinary.presence.control);assert.ok(boost.modifier>normal.modifier);assert.equal(boost.charge,normal.charge);assert.equal(boost.wear,normal.wear);
 const app=inspectRunicApplication(s,'a','player','lattice-light',member);assert.ok(app.ready,JSON.stringify(app));const use={...q(s,app.targetId,'attempt'),inputs:app.inputs},out=resolve(s,use,'player');assert.ok(out.result.success,JSON.stringify(out.result));assert.equal(out.result.runeUse.manifestationPresence.foundation,root);assert.equal(out.state.runicArtifacts[member].charge,s.runicArtifacts[member].charge-app.chargeCost);assert.equal(out.state.runicArtifacts[root].charge,s.runicArtifacts[root].charge);assert.equal(out.state.runicArtifacts[root].personalLattice.until,expiry);assert.deepEqual(resolve(out.state,use,'player'),out);s=out.state;validate(s);
 assert.equal(rv(s).personalManifestations.find(x=>x.id===p.patternId).lattice.active,true);assert.deepEqual(s.runicArtifacts[root].personalLattice.demonstrated,[member]);
 assert.deepEqual(s.runicArtifacts[root].personalLattice.witnessedApplications,{[member]:['illuminate']});
 const learnedLight=runicManifestationPresence(s,'a',member,2,0,'illuminate'),unlearnedWarm=runicManifestationPresence(s,'a',member,2,0,'warm');assert.equal(learnedLight.control,unlearnedWarm.control+1);assert.equal(learnedLight.outputPercent,unlearnedWarm.outputPercent+5);assert.equal(learnedLight.masteredApplication,'illuminate');assert.equal(unlearnedWarm.masteredApplication,undefined);
 const corrupt=structuredClone(s);corrupt.runicArtifacts[root].personalLattice.witnessedApplications[member].push('impossible');assert.throws(()=>validate(corrupt),/invalid runic artifact/);
 const evolved=resolve(s,q(s,'lattice-evolve'),'player');assert.ok(evolved.result.success,JSON.stringify(evolved.result));s=evolved.state;assert.equal(s.runicArtifacts[root].personalLattice.conduit,true);assert.equal(s.runicArtifacts[root].personalLattice.until,expiry);reject(s,'lattice-evolve');
 // Develop a distinct backup topology from real witnessed local members.
 // The existing root continues to coordinate; the reserve only funds a
 // demonstrated application when the root cannot cover its deficit.
 let network=step(s,'lattice-charge');
 const networkOptions=nativeProgressionOptions(network,'a','player');
 const attachReserve=networkOptions.find(x=>x.kind==='develop-personal-lattice'&&x.subject===root&&x.other===other);
 assert.ok(attachReserve,JSON.stringify(networkOptions));network=step(network,attachReserve.targetId);
 const premature=nativeProgressionOptions(network,'a','player').find(x=>x.kind==='develop-lattice-reserve'&&x.subject===root&&x.other===other);assert.equal(premature,undefined);
 network=step(network,'lattice-heat','attempt');
 assert.deepEqual(network.runicArtifacts[root].personalLattice.witnessedApplications[other],['warm']);
 const ready=nativeProgressionOptions(network,'a','player').find(x=>x.kind==='develop-lattice-reserve'&&x.subject===root&&x.other===other);assert.ok(ready);
 // A disposable ownership fixture isolates the independent artificer's
 // existing growth scheduler; it must commit a real paid preparation,
 // not receive an automatic lattice or be told which reserve to choose.
 let autonomous=structuredClone(network);autonomous.actors.a.controller='world';
 autonomous.actors.a.agency={personality:{ambition:95,diligence:90,caution:20,compassion:20,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'};
 autonomous.goods.stocks.a={};
 const beforeNpc=autonomous.runicArtifacts[root].charge;
 let selected;
 for(let i=0;i<6&&!autonomous.runicArtifacts[root].personalLattice.reserve;i++){
  const action=resolve(autonomous,q(autonomous,'a','npc-turn'),'world');assert.equal(action.result.status,'committed',JSON.stringify(action.result));autonomous=action.state;validate(autonomous);
  if(action.result.runicCultivation?.kind==='develop-lattice-reserve')selected=action;
 }
 assert.ok(selected,JSON.stringify(autonomous.runicArtifacts[root].personalLattice));assert.ok([member,other].includes(autonomous.runicArtifacts[root].personalLattice.reserve));assert.equal(autonomous.runicArtifacts[root].charge,beforeNpc-4);assert.equal(autonomous.runicArtifacts[root].personalLattice.until,expiry);
 const requested=q(network,ready.targetId),configured=resolve(network,requested,'player');assert.ok(configured.result.success,JSON.stringify(configured.result));assert.deepEqual(resolve(configured.state,requested,'player'),configured);
 assert.equal(configured.state.runicArtifacts[root].personalLattice.reserve,other);assert.equal(configured.state.runicArtifacts[root].charge,network.runicArtifacts[root].charge-4);
 assert.equal(configured.state.runicArtifacts[root].personalLattice.until,expiry);validate(configured.state);
 const fallback=structuredClone(configured.state);fallback.runicArtifacts[root].charge=1;fallback.runicArtifacts[member].charge=0;
 const supplied=prepareRunicUse(fallback,{actorId:'a'},task);assert.equal(supplied.reason,undefined,JSON.stringify(supplied));assert.equal(supplied.latticeSupply.site,other);assert.equal(supplied.presence.foundation,root);
 const rootBefore=fallback.runicArtifacts[root].charge,otherBefore=fallback.runicArtifacts[other].charge,otherWear=fallback.runicArtifacts[other].integrity;
 // The earlier contextual light exercise was consumed; use a newly
 // disclosed exercise through the same ordinary action and owner.
 const backupReg=gm(fallback,{targets:{'backup-light':context(member,'illuminate'),'backup-warm':context(member,'warm')}});assert.equal(backupReg.result.status,'committed',JSON.stringify(backupReg.result));
 const backupReq=q(backupReg.state,'backup-light','attempt'),backup=resolve(backupReg.state,backupReq,'player');assert.ok(backup.result.success,JSON.stringify(backup.result));assert.equal(backup.result.runeUse.latticeSupply.site,other);assert.equal(backup.state.runicArtifacts[other].charge,otherBefore-normal.charge);assert.equal(backup.state.runicArtifacts[other].integrity,otherWear-1);assert.equal(backup.state.runicArtifacts[root].charge,rootBefore);assert.deepEqual(resolve(backup.state,backupReq,'player'),backup);validate(backup.state);
 assert.equal(prepareRunicUse(backupReg.state,{actorId:'a'},backupReg.state.targets['backup-warm']).reason,'runic-capability');
 const damaged=structuredClone(backupReg.state);damaged.runicArtifacts[other].integrity=0;assert.equal(prepareRunicUse(damaged,{actorId:'a'},task).reason,'runic-capability');
 const badReserve=structuredClone(configured.state);badReserve.runicArtifacts[root].personalLattice.reserve='site-1';assert.throws(()=>validate(badReserve),/invalid runic artifact/);
 const dry=structuredClone(step(s,'lattice-charge'));dry.runicArtifacts[member].charge=0;const supply=prepareRunicUse(dry,{actorId:'a'},task);assert.equal(supply.reason,undefined,JSON.stringify({supply,root:dry.runicArtifacts[root],member:dry.runicArtifacts[member],presence:runicManifestationPresence(dry,'a',member),normal,clock:dry.time}));assert.equal(supply.latticeSupply.site,root);assert.equal(supply.latticeSupply.charge,normal.charge);assert.equal(supply.charge,0);
 // Isolate the selection policy with a competing equivalent local field:
 // this fixture duplicates the existing physical shape, not gameplay proof.
 const competing=structuredClone(dry),alternate='aaa-competing-core';
 competing.runicSites[alternate]=structuredClone(competing.runicSites[root]);
 competing.runicArtifacts[alternate]=structuredClone(competing.runicArtifacts[root]);
 delete competing.runicArtifacts[alternate].personalLattice.conduit;
 assert.equal(runicManifestationPresence(competing,'a',member,2).foundation,alternate);
 assert.equal(runicManifestationPresence(competing,'a',member,2,normal.charge).foundation,root);
 const funded=prepareRunicUse(competing,{actorId:'a'},task);
 assert.equal(funded.latticeSupply.site,root);assert.equal(funded.presence.foundation,root);
 competing.runicArtifacts[root].charge=0;
 assert.equal(prepareRunicUse(competing,{actorId:'a'},task).reason,'runic-capability');
 // The established funded route must supply the whole amplified energy,
 // not just the unchanged deficit of an empty member.
 const {applyRunicUse,amplifyLatticeFunding}=await import('./runic.mjs');
 const amplified=amplifyLatticeFunding(dry,'a',task,supply,2);assert.equal(amplified.reason,undefined,JSON.stringify(amplified));
 const {runicConcentrationFits}=await import('./runic.mjs');
 assert.equal(runicConcentrationFits(dry,task,supply,2),true);
 // Lower receiver throughput in this disposable calculation only;
 // adequate donor charge cannot bypass the same receiving bottleneck.
 const bottleneck=structuredClone(dry);
 const receivingPattern=bottleneck.runicPatterns[bottleneck.runicSites[member].pattern];
 bottleneck.runicLaws[receivingPattern.law].cores[receivingPattern.core].throughput=normal.charge;
 assert.equal(runicConcentrationFits(bottleneck,task,supply,2),false);
 assert.equal(amplifyLatticeFunding(bottleneck,'a',task,supply,2).reason,'runic-capability');

 assert.equal(amplified.charge+amplified.latticeSupply.charge,2*(supply.charge+supply.latticeSupply.charge));assert.equal(amplified.latticeSupply.site,root);
 // A locally funded ordinary application can still draw on the actual
 // conduit when concentration exceeds its own core's current balance.
 const partial=structuredClone(dry);partial.runicArtifacts[member].charge=normal.charge;
 const single=prepareRunicUse(partial,{actorId:'a'},task);assert.equal(single.latticeSupply,undefined);
 const concentrated=amplifyLatticeFunding(partial,'a',task,single,2);
 assert.equal(concentrated.charge,single.charge);assert.equal(concentrated.latticeSupply.site,root);assert.equal(concentrated.latticeSupply.charge,single.charge);
 const {interruptedRunicUse}=await import('./runic.mjs');
 const contested=structuredClone(dry);contested.runicArtifacts[root].charge=1;
 const clipped=interruptedRunicUse(contested,'a',{...supply,...amplified,wear:supply.wear*2},0);
 assert.equal(clipped.latticeSupply.charge,1);
 const failed=applyRunicUse(contested,clipped,false);assert.equal(failed.latticeSupply.chargeDelta,-1);assert.equal(contested.runicArtifacts[root].charge,0);validate(contested);
 const broken=structuredClone(dry);broken.runicArtifacts[root].integrity=0;
 const cancelled=interruptedRunicUse(broken,'a',{...supply,...amplified,wear:supply.wear*2},0);assert.equal(cancelled.latticeSupply,undefined);
 applyRunicUse(broken,cancelled,false);assert.equal(broken.runicArtifacts[root].integrity,0);validate(broken);
 const weak=structuredClone(dry);weak.runicArtifacts[root].charge=supply.latticeSupply.charge;
 assert.equal(amplifyLatticeFunding(weak,'a',task,supply,2).reason,'runic-capability');
 const paid=structuredClone(dry),balance=paid.runicArtifacts[root].charge;
 const twice=applyRunicUse(paid,{...supply,...amplified,wear:supply.wear*2},true);
 assert.equal(twice.latticeSupply.chargeDelta,-amplified.latticeSupply.charge);assert.equal(paid.runicArtifacts[root].charge,balance-amplified.latticeSupply.charge);assert.equal(paid.runicArtifacts[member].integrity,dry.runicArtifacts[member].integrity-supply.wear*2);validate(paid);
 const prior=dry.runicArtifacts[root].charge,wear=dry.runicArtifacts[root].integrity;const routed=applyRunicUse(dry,supply,true);assert.equal(routed.latticeSupply.chargeDelta,-normal.charge);assert.equal(dry.runicArtifacts[root].charge,prior-normal.charge);assert.equal(dry.runicArtifacts[root].integrity,wear-1);validate(dry);
 // Independently earned Arcane opposition to a witnessed, linked local
 // core network. Unlike a remote delegated array, all funding remains
 // with its artificer. Compare the real paid common contact.
 {
  const {resolveEncounter}=await import('./engine.mjs');
  const {middleSetup:acSetup,midReady:acReady,midProof:acProof,step:acStep,fill:acFill}=await import('./arcane-test-fixture.mjs');
  const mage=acFill(acStep(acProof(acReady(6,acSetup(3,undefined,true)),6),'circle-6'));
  let duel=structuredClone(original);
  duel.time=Math.max(duel.time,mage.time);
  const entities={},facts={};
  for(const [key,v] of Object.entries(mage.world.entities))if(!duel.world.entities[key]){const {revision,...rest}=v;entities[key]=rest;}
  for(const [key,v] of Object.entries(mage.world.facts))if(!duel.world.facts[key]){const {revision,...rest}=v;facts[key]=rest;}
  const registration=gm(duel,{entities,facts,arcaneLaws:mage.arcaneLaws,arcaneSpells:mage.arcaneSpells,targets:{'combat-link':t('link-core',root,{other}),'combat-witness':{...context(root,'warm'),runicUse:{site:root,application:'warm',network:true}}}});assert.equal(registration.result.status,'committed',JSON.stringify(registration.result));duel=registration.state;
  duel=step(duel,'combat-link');duel=step(duel,'combat-witness','attempt');assert.equal(duel.runicArtifacts[root].networked,true);
  duel.actors.a.combatCoordinates={location:'yard',x:0,y:0};
  duel.actors.rival={...structuredClone(mage.actors.a),controller:'world',location:'yard',attribute:100,proficiency:0,combatCoordinates:{location:'yard',x:1,y:0},agency:{personality:{ambition:100,diligence:80,caution:0,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true}};
  duel.arcane={rival:structuredClone(mage.arcane.a)};
  for(const key of ['a','rival']){const h=duel.actors[key].living.health;h.hp=h.maxHp;if(Number.isSafeInteger(h.maxStamina))h.stamina=h.maxStamina;}
  const c=(actorId,seconds,cost)=>({actorId,description:'Known local contact',dc:1,cost,seconds,uses:1,requiresKnowledge:[],successFacts:[]});
  duel.targets.probe={location:'yard',progress:0,context:c('a',1,1),combat:{kind:'strike',opponent:'rival',damage:1,damageKind:'kinetic',repeatable:true}};
  const observed=resolve(duel,q(duel,'probe','attempt'),'player');assert.equal(observed.result.status,'committed',JSON.stringify(observed.result));duel=observed.state;
  duel.targets.networkAttack={location:'yard',progress:0,context:c('a',2,0),runicUse:{site:root,application:'warm',network:true},combat:{kind:'strike',opponent:'rival',damage:1,damageKind:'magical',scaling:'native'}};
  duel.targets.reciprocal={location:'yard',progress:0,context:{...c('rival',2,0),requiresKnowledge:['fact-manual']},arcaneUse:{spell:'spell-6',application:'heat'},combat:{kind:'strike',opponent:'a',damage:1,damageKind:'magical',scaling:'native',repeatable:true}};
  duel.actors.rival.agency.goals=[{id:'reciprocal',targetId:'reciprocal',intent:'attempt',motive:'survival',priority:100,repeat:true,done:false}];
  const native=prepareRunicUse(duel,{actorId:'a'},duel.targets.networkAttack);assert.equal(native.reason,undefined,JSON.stringify(native));assert.equal(native.donor,other);assert.ok(native.donorCharge>0);
  // A prior contact may exhaust the exact committed donor before a
  // networked attack completes. Failure must never overdraft that core.
  {
   const exhausted=structuredClone(duel);exhausted.runicArtifacts[other].charge=0;
   const interrupted=interruptedRunicUse(exhausted,'a',native,0);
   assert.equal(interrupted.donor,undefined);assert.equal(interrupted.donorCharge,undefined);
   const donorBefore=structuredClone(exhausted.runicArtifacts[other]);
   applyRunicUse(exhausted,interrupted,false);
   assert.deepEqual(exhausted.runicArtifacts[other],donorBefore);validate(exhausted);
  }
  const comparisonOpening=structuredClone(duel);
  duel.runicArtifacts[root].charge=native.charge;duel.runicArtifacts[other].charge=native.donorCharge;validate(duel);
  const request=q(duel,'networkAttack','attempt'),out=resolveEncounter(duel,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.combat.exchange?.simultaneous,true,JSON.stringify(out.result));
  assert.equal(out.state.time,duel.time+2);assert.equal(out.state.revision,duel.revision+2);assert.equal(out.state.runicArtifacts[root].charge,0);assert.equal(out.state.runicArtifacts[other].charge,0);
  assert.equal(out.state.runicArtifacts[root].integrity,duel.runicArtifacts[root].integrity-native.wear);assert.equal(out.state.runicArtifacts[other].integrity,duel.runicArtifacts[other].integrity-1);
  assert.equal(out.state.actors.rival.living.health.hp,duel.actors.rival.living.health.hp-out.result.combat.damage);assert.equal(out.state.actors.a.living.health.hp,duel.actors.a.living.health.hp-out.result.combat.exchange.reaction.damage);
  assert.equal(out.state.runic.a.order,duel.runic.a.order);assert.ok(out.state.actors.rival.mana<duel.actors.rival.mana);assert.equal(out.state.targets.networkAttack.context.uses,0);
  assert.deepEqual(resolveEncounter(out.state,request,'player'),{state:out.state,result:out.result});validate(out.state);
  console.log('Earned Runic network versus Circle VI '+JSON.stringify({output:out.result.combat.offense.potentialDamage,damage:out.result.combat.damage,replyDamage:out.result.combat.exchange.reaction.damage,rootCharge:native.charge,donorCharge:native.donorCharge,elapsed:2,health:{runic:out.state.actors.a.living.health.hp,arcane:out.state.actors.rival.living.health.hp}}));
  // Compare the same independent artificer and mage using a genuinely
  // attained higher-load inscription, not an arbitrary Order multiplier.
  let advanced=comparisonOpening;
  const advancedId='combat-calibrated',glyphs=['thermal-radiate','precision-6','reinforcement-3','efficiency-2'];
  const pattern={law:'ra',name:'Calibrated Radiant Furnace',glyphs,material:'plate',core:'crystal'};
  const attack={...context(advancedId,'radiate'),combat:{kind:'strike',opponent:'rival',damage:1,damageKind:'magical',scaling:'native',repeatable:true}};
  const targets={
   ['draft-'+advancedId]:t('draft-pattern',advancedId),['practice-'+advancedId]:t('practice-pattern',advancedId),
   ['inscribe-'+advancedId]:t('inscribe',advancedId),
   'advanced-charge':t('charge-core',advancedId,{amount:20}),
   'advanced-use':context(advancedId,'radiate'),
   'advanced-calibrate':t('calibrate-artifact',advancedId),
   'advanced-attach':t('develop-personal-lattice',root,{other:advancedId,seconds:4}),
   'advanced-attack':attack,
   'advanced-overload':{...attack,combat:{...attack.combat,investment:2}}
  };
  for(const glyph of glyphs)if(!advanced.targets['study-'+glyph])targets['study-'+glyph]=t('study-glyph',glyph);
  const registered=gm(advanced,{entities:{[advancedId]:entity(pattern.name)},runicPatterns:{[advancedId]:pattern},runicSites:{[advancedId]:{location:'yard',pattern:advancedId}},targets});
  assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));advanced=registered.state;
  for(const glyph of glyphs)advanced=study(advanced,glyph);
  advanced=step(advanced,'draft-'+advancedId);
  while(advanced.runic.a.patterns[advancedId]<rv(advanced).patterns[advancedId].requiredPractice)advanced=step(advanced,'practice-'+advancedId);
  advanced=step(advanced,'inscribe-'+advancedId);
  advanced=step(advanced,'advanced-charge');advanced=step(advanced,'advanced-use','attempt');
  advanced=step(advanced,'advanced-calibrate');
  advanced=step(advanced,'advanced-charge');advanced=step(advanced,'advanced-charge');
  advanced=step(advanced,'advanced-attach');
  assert.ok(advanced.runicArtifacts[advancedId].proven);
  assert.ok(advanced.runicArtifacts[advancedId].calibration.level>=1);
  const {runicConcentrationFits}=await import('./runic.mjs');
  const plan=prepareRunicUse(advanced,{actorId:'a'},attack);
  assert.equal(plan.reason,undefined,JSON.stringify(plan));
  assert.ok(advanced.runicArtifacts[advancedId].charge>=2*plan.charge);
  assert.ok(advanced.runicArtifacts[advancedId].integrity>=2*plan.wear);
  assert.equal(runicConcentrationFits(advanced,attack,plan,2),false);
  const overload=resolve(advanced,q(advanced,'advanced-overload','attempt'),'player');
  assert.notEqual(overload.result.status,'committed');assert.deepEqual(overload.state,advanced);
  // Actual hostile preparation: a faster independent reply can stop
  // lattice formation. The same design remains reusable and its real
  // committed core wear/charge and mana are paid even on failure.
  {
   const {prepareRunic}=await import('./runic.mjs');
   let contested=structuredClone(advanced);
   const observed=resolve(contested,q(contested,'probe','attempt'),'player');
   assert.equal(observed.result.status,'committed',JSON.stringify(observed.result));contested=observed.state;
   const request=q(contested,'lattice-raise'),prepared=prepareRunic(contested,request,contested.targets['lattice-raise']);
   assert.equal(prepared.reason,undefined,JSON.stringify(prepared));assert.ok(prepared.latticeDebit);
   const interrupted=resolveEncounter(contested,request,'player');
   assert.equal(interrupted.result.status,'committed',JSON.stringify(interrupted.result));
   assert.equal(interrupted.result.success,false,JSON.stringify(interrupted.result));
   assert.equal(interrupted.result.nativeExchange?.interrupted,'native-preparation-interrupted',JSON.stringify(interrupted.result));
   assert.equal(interrupted.result.nativeExchange.reaction.actorId,'rival');
   assert.ok(interrupted.result.nativeExchange.reaction.damage>0);
   assert.equal(interrupted.state.time,contested.time+2);
   assert.equal(interrupted.state.revision,contested.revision+2);
   assert.equal(interrupted.state.actors.a.mana,contested.actors.a.mana-prepared.action.cost+(interrupted.result.nativeExchange.reaction.ownManaDelta??0));
   assert.equal(interrupted.state.runicArtifacts[root].charge,contested.runicArtifacts[root].charge-prepared.latticeDebit.charge);
   assert.equal(interrupted.state.runicArtifacts[root].integrity,contested.runicArtifacts[root].integrity-prepared.latticeDebit.wear);
   assert.deepEqual(interrupted.state.runicArtifacts[root].personalLattice,contested.runicArtifacts[root].personalLattice);
   assert.deepEqual(interrupted.state.runicArtifacts[advancedId],contested.runicArtifacts[advancedId]);
   assert.equal(interrupted.state.runic.a.order,contested.runic.a.order);
   assert.deepEqual(resolveEncounter(interrupted.state,request,'player'),interrupted);validate(interrupted.state);
  }
  // The same physical delivery, with and without actual paid lattice
  // activation. Re-establish witnessed danger after the workshop interval.
  const measured=[];
  for(const manifested of [false,true]){
   let opening=structuredClone(advanced);
   if(manifested)opening=step(opening,'lattice-raise');
   const probe=resolve(opening,q(opening,'probe','attempt'),'player');
   assert.equal(probe.result.status,'committed',JSON.stringify(probe.result));opening=probe.state;
   const payment=prepareRunicUse(opening,{actorId:'a'},attack);
   assert.equal(payment.reason,undefined,JSON.stringify(payment));assert.equal(!!payment.presence,manifested);
   const request=q(opening,'advanced-attack','attempt'),exchange=resolveEncounter(opening,request,'player');
   assert.equal(exchange.result.status,'committed',JSON.stringify(exchange.result));
   assert.equal(exchange.state.time,opening.time+2);
   assert.equal(exchange.state.runicArtifacts[advancedId].charge,opening.runicArtifacts[advancedId].charge-payment.charge);
   assert.equal(exchange.state.runicArtifacts[advancedId].integrity,opening.runicArtifacts[advancedId].integrity-payment.wear);
   assert.equal(exchange.state.runicArtifacts[root].charge,opening.runicArtifacts[root].charge);
   assert.equal(exchange.state.actors.rival.living.health.hp,opening.actors.rival.living.health.hp-exchange.result.combat.damage);
   assert.deepEqual(resolveEncounter(exchange.state,request,'player'),exchange);validate(exchange.state);
   measured.push({manifested,output:exchange.result.combat.offense.potentialDamage,damage:exchange.result.combat.damage,replyDamage:exchange.result.combat.exchange?.reaction?.damage??0,charge:payment.charge,wear:payment.wear,elapsed:exchange.state.time-opening.time});
  }
  assert.ok(measured[0].output>out.result.combat.offense.potentialDamage,JSON.stringify(measured));
  assert.ok(measured[1].output>measured[0].output,JSON.stringify(measured));
  console.log('Earned calibrated Runic delivery versus Circle VI '+JSON.stringify(measured));

 }
 const noField=structuredClone(dry);noField.time=expiry;assert.ok(prepareRunicUse(noField,{actorId:'a'},task).reason);
 const depleted=structuredClone(s);depleted.runicArtifacts[root].charge=0;assert.equal(runicManifestationPresence(depleted,'a',member),null);
 const expired=structuredClone(s);expired.time=expiry;assert.equal(runicManifestationPresence(expired,'a',member),null);assert.deepEqual(expired.runicArtifacts[root].personalLattice.members,[member]);assert.deepEqual(expired.runicArtifacts[root].personalLattice.witnessedApplications,{[member]:['illuminate']});validate(expired);
});


test('congenital resonance network creates an early personal lattice and independently deploys witnessed alternate routing',async()=>{
 const {inspectOriginalRunic,nativeProgressionOptions}=await import('./engine.mjs');
 const {prepareRunicUse}=await import('./runic.mjs');
 const build=trait=>{
  let s=middleSetup(2,{...evo(trait),focus:'glyph-comprehension'});s.embodiedAscension=true;s.runicLaws.ra=withRunicRefinement(s.runicLaws.ra);validate(s);
  const p=inspectOriginalRunic(s,'a','player',{name:'Constellation of the Wandering Embers',glyphs:['thermal-warm'],material:'plate',core:'crystal',personal:true});
  assert.ok(p.ready,JSON.stringify(p));const draft=resolve(s,{...q(s,p.targetId),inputs:p.inputs},'player');assert.ok(draft.result.success);s=draft.state;
  while(s.runic.a.patterns[p.patternId]<rv(s).patterns[p.patternId].requiredPractice)s=step(s,p.patternId+'-practice');
  s=step(s,p.patternId+'-inscribe');s=step(s,p.patternId+'-charge');s=step(s,p.patternId+'-use-0','attempt');return {s,root:p.siteId};
 };
 const ordinary=build(undefined);assert.ok(!nativeProgressionOptions(ordinary.s,'a','player').some(x=>x.kind==='develop-personal-lattice'&&x.subject===ordinary.root));
 let {s,root}=build('infinite-resonance-network');const receiver='site-5',reserve='site-4';
 const reg=gm(s,{targets:{'early-charge':t('charge-core',root,{amount:20}),'early-reserve-charge':t('charge-core',reserve,{amount:20}),'early-receiver-charge':t('charge-core',receiver,{amount:20}),'early-attach-r':t('develop-personal-lattice',root,{other:receiver,seconds:4}),'early-attach-s':t('develop-personal-lattice',root,{other:reserve,seconds:4}),'early-raise':t('raise-personal-lattice',root,{seconds:4}),'early-evolve':t('evolve-personal-lattice',root,{seconds:4}),'early-calibrate':t('calibrate-artifact',root),'early-light':context(receiver,'illuminate'),'early-warm':context(reserve,'warm'),'early-duty':context(receiver,'illuminate')}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 for(const k of ['early-charge','early-reserve-charge','early-receiver-charge','early-calibrate'])s=step(s,k);
 reject(s,'early-evolve');for(const k of ['early-attach-r','early-attach-s','early-raise'])s=step(s,k);reject(s,'early-evolve');
 s=step(s,'early-light','attempt');s=step(s,'early-warm','attempt');s=step(s,'early-evolve');
 const f=s.runicArtifacts[root].personalLattice;assert.equal(f.conduit,true);assert.equal(f.reserve,undefined);assert.deepEqual(f.witnessedApplications,{[receiver]:['illuminate'],[reserve]:['warm']});
 assert.equal(s.runic.a.order,5);assert.deepEqual(rv(s).constitutions,[]);
 const dry=structuredClone(s);dry.runicArtifacts[root].charge=1;dry.runicArtifacts[receiver].charge=0;
 const task=dry.targets['early-duty'],plan=prepareRunicUse(dry,{actorId:'a'},task);
 assert.equal(plan.reason,undefined,JSON.stringify(plan));assert.equal(plan.latticeSupply.site,reserve);assert.equal(plan.presence.foundation,root);
 const unfunded=structuredClone(dry);unfunded.runicArtifacts[reserve].charge=0;assert.equal(prepareRunicUse(unfunded,{actorId:'a'},task).reason,'runic-capability');
 const unlearned=structuredClone(dry);delete unlearned.runicArtifacts[root].personalLattice.witnessedApplications[receiver];assert.equal(prepareRunicUse(unlearned,{actorId:'a'},task).reason,'runic-capability');
 const req=q(dry,'early-duty','attempt'),done=resolve(dry,req,'player');assert.ok(done.result.success,JSON.stringify(done.result));assert.equal(done.result.runeUse.latticeSupply.site,reserve);assert.equal(done.state.runicArtifacts[reserve].charge,dry.runicArtifacts[reserve].charge-plan.latticeSupply.charge);assert.equal(done.state.runicArtifacts[root].charge,1);assert.deepEqual(resolve(done.state,req,'player'),done);validate(done.state);
 let npc=structuredClone(s);npc.time=f.until;npc.runicArtifacts[root].charge=5;npc.runicArtifacts[receiver].charge=0;
 npc.actors.a.controller='world';npc.actors.a.agency={personality:{ambition:80,diligence:95,caution:20,compassion:20,sociability:20},relationships:{},goals:[{id:'light-duty',intent:'attempt',targetId:'early-duty',motive:'duty',priority:100,repeat:false,done:false}],memory:[],consents:[],shareable:[],carePolicy:'open'};
 // A cheaper existing method must remain an independent alternative.
 const alternate=resolve(npc,q(npc,'a','npc-turn'),'world');assert.equal(alternate.result.npcAction.targetId,'early-duty');assert.equal(alternate.result.runeUse.site,'site-3');assert.equal(alternate.state.runicArtifacts[root].charge,5);
 // Isolate an actually blocked duty: the ordinary coreless lamp has
 // deteriorated; do not remove its historical proof or disable agency.
 npc.runicArtifacts['site-3'].integrity=0;validate(npc);
 const turn=q(npc,'a','npc-turn'),raised=resolve(npc,turn,'world');assert.equal(raised.result.status,'committed',JSON.stringify(raised.result));assert.equal(raised.result.runicCultivation?.kind,'raise-personal-lattice',JSON.stringify(raised.result));assert.equal(raised.state.runicArtifacts[root].charge,1);assert.equal(raised.state.targets['early-duty'].context.uses,1);assert.deepEqual(resolve(raised.state,turn,'world'),raised);npc=raised.state;
 const use=q(npc,'a','npc-turn'),served=resolve(npc,use,'world');assert.equal(served.result.status,'committed',JSON.stringify(served.result));assert.equal(served.result.npcAction.targetId,'early-duty');assert.equal(served.result.runeUse.latticeSupply.site,reserve);assert.equal(served.state.targets['early-duty'].context.uses,0);assert.equal(served.state.runic.a.order,5);assert.deepEqual(resolve(served.state,use,'world'),served);validate(served.state);
});
