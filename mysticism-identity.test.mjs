import {test} from 'node:test';
import assert from 'node:assert/strict';
import {candidateMysticismLaw,withMiddleMysticism,withAdvancedMysticism,withApexMysticism,withTranscendentMysticism,withMysticismIdentity,mysticismHeritage,mysticismTotal,registerMysticism,validateMysticism,validateMysticismTarget,prepareMysticism,applyMysticism,mysticismView} from './mysticism.mjs';
const a='a',g='god',b='b',site='shrine';
function setup(profile='F',focus){const actor=(location,knowledge=[])=>({location,mana:1000,knowledge,living:{health:{hp:10,maxHp:10,injuries:[]}}});const s={time:0,rng:1234,actors:{a:actor('temple',['shrine-fact']),god:actor('heaven',['shrine-fact']),b:actor('temple'),other:actor('heaven')},targets:{},divinities:{god:{dp:7}},world:{facts:{'shrine-fact':{kind:'fact',entityId:site}}}};registerMysticism(s,{mysticismLaws:{my:withMysticismIdentity(withTranscendentMysticism(withApexMysticism(withAdvancedMysticism(withMiddleMysticism(candidateMysticismLaw())))))},mysticismSites:{[site]:{law:'my',patron:g,location:'temple',fact:'shrine-fact'}},mysticismEnroll:{a:{law:'my',talent:{group:'faith',disciplines:['mysticism'],profile},...(focus?{focus}:{})}}});validateMysticism(s);return s;}
const t=(kind,extra={},location='temple')=>({location,progress:0,mysticism:{law:'my',kind,seconds:3,dc:12,...(['assess','awaken-mysticism-trait','evolve-mysticism-trait'].includes(kind)?{}:{site}),...extra}});
const petition=(purpose,beneficiary)=>t('petition',{purpose,...(beneficiary?{beneficiary}:{})});const answer=(kind='answer')=>t(kind,{subject:a},'heaven');
const plan=(s,x,who=a)=>prepareMysticism(s,{actorId:who,targetId:Object.keys(s.targets).find(k=>s.targets[k]===x)},x);
function act(s,x,who=a,success=true){validateMysticismTarget(s,x);const p=plan(s,x,who);assert.equal(p.reason,undefined,JSON.stringify({x,who,p}));assert.ok(s.actors[who].mana>=p.action.cost);s.actors[who].mana-=p.action.cost;s.time+=p.action.seconds;const r=applyMysticism(s,{actorId:who,targetId:Object.keys(s.targets).find(k=>s.targets[k]===x)},p,success);validateMysticism(s);return r;}
const m=s=>s.mysticism.a,grade=s=>m(s).proofs.length,approve=(s,purpose,beneficiary)=>{act(s,petition(purpose,beneficiary));act(s,answer(),g);};
function consecrate(s){approve(s,'communion');act(s,t('commune'));act(s,t('consecrate'));return s;}
function charge(s){while(m(s).charge<12)act(s,t('prepare-rite',{amount:3}));}
function bless(s){consecrate(s);charge(s);approve(s,'benediction');act(s,t('benediction'));return s;}
const use={location:'temple',progress:0,context:{actorId:a,seconds:5,cost:2,dc:12,uses:1,requiresKnowledge:[],successFacts:[]},mysticismUse:{law:'my',site}};
function rite(s,purpose,kind){charge(s);approve(s,purpose);act(s,t(kind));return s;}
function fourth(){const s=bless(setup('SS'));charge(s);approve(s,'intercession',b);act(s,t('offer-intercession'));act(s,t('accept-intercession'),b);return s;}
function vessel(){return rite(fourth(),'vessel','form-vessel');}
function manifest(){return rite(vessel(),'manifestation','manifest');}
function mission(s,id='mission',mode='legate',actorId=a,location='temple'){return s.targets[id]={...use,location,context:{...use.context,actorId},mysticismUse:{...use.mysticismUse,mode}};}
function authorise(s,id='mission'){act(s,t('petition',{purpose:'legate',mission:id}));act(s,answer(),g);}
function legate(){const s=manifest(),x=mission(s);authorise(s);act(s,x);return s;}
function sanctified(){return rite(legate(),'sanctification','sanctify');}
function healMission(s,purpose='miracle',id='heal'){s.actors.b.living.health.hp=2;s.actors.b.living.health.injuries=[{id:'scar'}];return s.targets[id]=t('perform-miracle',{subject:a,patient:b,purpose,...(purpose==='ministry'?{organisation:'church',fee:15}:{})});}
function approveMission(s,purpose,id){act(s,t('petition',{purpose,mission:id}));act(s,answer(),g);}
function fill(s){while(m(s).charge<18)act(s,t('prepare-rite',{amount:3}));}
function offer(s,id='heal'){act(s,t('offer-miracle',{mission:id}));}
function accept(s,id='heal'){act(s,t('accept-miracle',{mission:id}),b);}
function ninth(){const s=sanctified(),x=healMission(s);fill(s);approveMission(s,'miracle','heal');offer(s);accept(s);act(s,x);return s;}
function tenth(){const s=ninth();fill(s);approve(s,'domain');act(s,t('establish-domain'));return s;}
function eleventh(){const s=tenth(),x=mission(s,'mandate','mandate');fill(s);approveMission(s,'mandate','mandate');act(s,x);return s;}
function ministry(){const s=eleventh();s.actors.manager=structuredClone(s.actors.b);s.organisations={church:{roles:{steward:{permissions:['treasury']},guest:{permissions:[]}},members:{manager:{role:'steward'}}}};s.economy={balances:{church:100,a:0}};const x=healMission(s,'ministry','service');fill(s);approveMission(s,'ministry','service');offer(s,'service');accept(s,'service');return {s,x};}
function twelfth(){const {s,x}=ministry();act(s,t('approve-ministry',{mission:'service'}),'manager');act(s,x);return s;}
function restoreMission(s,id='restore',injury='scar'){return s.targets[id]=t('restore-injury',{subject:a,patient:b,injury});}
function offerRestoration(s,id='restore'){act(s,t('offer-restoration',{mission:id}));}
function acceptRestoration(s,id='restore'){act(s,t('accept-restoration',{mission:id}),b);}
function thirteen(){const s=twelfth(),x=restoreMission(s);fill(s);approveMission(s,'restoration','restore');offerRestoration(s);acceptRestoration(s);act(s,x);return s;}
function fourteen(){const s=thirteen();fill(s);approve(s,'incarnation');act(s,t('incarnate'));return s;}
function fifteen(){const s=fourteen(),x=mission(s,'sovereign','sovereign');fill(s);approveMission(s,'sovereignty','sovereign');act(s,x);return s;}
function renewDomain(s){act(s,t('revoke-domain',{subject:a},'heaven'),g);if(m(s).manifestation.remaining>0&&m(s).manifestation.until>s.time)act(s,t('dismiss-manifestation'));fill(s);approve(s,'manifestation');act(s,t('manifest'));fill(s);approve(s,'sanctification');act(s,t('sanctify'));fill(s);approve(s,'domain');act(s,t('establish-domain'));return s;}
function destination(s){s.world.facts['other-shrine-fact']={kind:'fact',entityId:'other-shrine'};s.actors.god.knowledge.push('other-shrine-fact');s.actors.a.knowledge.push('other-shrine-fact');registerMysticism(s,{mysticismSites:{'other-shrine':{law:'my',patron:g,location:'hill',fact:'other-shrine-fact'}}});return s.targets.link=t('link-sanctum',{destination:'other-shrine'});}
function sixteen(){const s=renewDomain(fifteen()),x=destination(s);fill(s);approveMission(s,'sanctum','link');act(s,x);return s;}
function sanctumUse(s,who=a){return s.targets.guest={...use,location:'hill',context:{...use.context,actorId:who},mysticismUse:{law:'my',site:'other-shrine',mode:'sanctum'}};}
function peer(s){s.actors.b.knowledge.push('shrine-fact','other-shrine-fact');registerMysticism(s,{mysticismEnroll:{b:{law:'my',talent:{group:'faith',disciplines:['mysticism'],profile:'F'}}}});act(s,petition('communion'),b);act(s,t('answer',{subject:b},'heaven'),g);act(s,t('commune'),b);act(s,t('consecrate'),b);for(let i=0;i<4;i++)act(s,t('prepare-rite',{amount:3}),b);s.actors.b.location='hill';return s;}
function concord(s,mode='concord',id=mode){const x=mission(s,id,mode);fill(s);approveMission(s,mode,id);act(s,t('offer-concord',{mission:id,partner:b}));return x;}
const respond=(id='concord',kind='accept-concord',location='hill')=>t(kind,{mission:id,partner:b},location);
function seventeen(){const s=peer(sixteen()),x=concord(s);act(s,respond(),b);act(s,x);return s;}
function theophany(){const s=seventeen(),x=concord(s,'theophany');act(s,respond('theophany'),b);return {s,x};}
const heart='heart-of-the-living-reliquary',eyes='eyes-of-the-sacred-word',mercy='merciful-origin-bloodline',wings='seraphic-incarnation-bloodline',crown='crown-of-the-boundless-sanctuary',throne='throne-of-sacred-concord';
function grant(s,id){const h=mysticismHeritage(),d=s.actors.a.living.development,c=h.inheritanceCatalog[id];s.inheritanceCatalog??={};s.supremeInheritances??={};s.inheritanceCatalog[id]=c;if(h.supremeInheritances[id])s.supremeInheritances[id]=h.supremeInheritances[id];d.ancestry.lineages.push(c.lineage);d.constitutions.push({id,nativeLaw:c.nativeLaw,lineage:c.lineage,origin:'inherited',expression:'dormant'});validateMysticism(s);return s;}
const awaken=id=>t('awaken-mysticism-trait',{subject:id}),evolve=(id,stage)=>t('evolve-mysticism-trait',{subject:id,stage});
test('catalogue includes all seven grades in each of six families and six distinct Supreme apparitions',()=>{const h=mysticismHeritage();assert.equal(Object.keys(h.traits).length,48);assert.equal(Object.keys(h.supremeInheritances).length,6);assert.equal(new Set(Object.values(h.supremeInheritances).map(x=>x.apparition)).size,6);assert.equal(Object.values(h.inheritanceCatalog).filter(x=>x.grade==='divine').length,6);});
test('aptitudes are correlated to base potential and privately assessed, not six independent rolls',()=>{const s=setup('C');assert.equal(mysticismView(s,a).mysticism.aptitudes,undefined);act(s,t('assess'));const v=Object.values(mysticismView(s,a).mysticism.aptitudes).sort();assert.deepEqual(v,['B','C','C','C','C','D']);const p=s.actors.a.living.development.potential.find(x=>x.group==='mysticism-vessel');p.profile='SS';assert.throws(()=>validateMysticism(s),/invalid Mysticism actor/);});
test('dormant or absent inheritance grants no capability; paid failure does not express it',()=>{const s=consecrate(grant(setup(),heart));assert.equal(mysticismView(s,a).mysticism.charge.capacity,18);assert.ok(plan(s,awaken(eyes)).reason);const mana=s.actors.a.mana;act(s,awaken(heart),a,false);assert.equal(s.actors.a.mana,mana-4);assert.equal(mysticismView(s,a).mysticism.charge.capacity,18);act(s,awaken(heart));assert.equal(mysticismView(s,a).mysticism.charge.capacity,36);assert.ok(plan(s,awaken(heart)).reason);act(s,t('prepare-rite',{amount:3}));assert.equal(m(s).charge,6);});
test('living reliquary evolves through earned grades, paid charge and actual successful rites',()=>{const s=grant(tenth(),heart);act(s,awaken(heart));assert.ok(plan(s,evolve(heart,2)).reason);fill(s);const n=m(s).charge;act(s,evolve(heart,1),a,false);assert.equal(m(s).charge,n-12);assert.equal(mysticismView(s,a).mysticism.charge.capacity,36);fill(s);act(s,evolve(heart,1));assert.equal(mysticismView(s,a).mysticism.charge.capacity,42);fill(s);act(s,evolve(heart,2));assert.equal(mysticismView(s,a).mysticism.charge.capacity,54);assert.equal(grade(s),10);});
test('Eyes discern only the local registered shrine and do not grant patron permission',()=>{const s=grant(setup(),eyes);s.actors.a.knowledge=[];assert.ok(plan(s,t('discern-sanctum')).reason);act(s,awaken(eyes));s.actors.a.location='hill';assert.ok(plan(s,t('discern-sanctum')).reason);s.actors.a.location='temple';act(s,t('discern-sanctum'),a,false);assert.deepEqual(s.actors.a.knowledge,[]);act(s,t('discern-sanctum'));assert.deepEqual(s.actors.a.knowledge,['shrine-fact']);assert.ok(plan(s,t('commune')).reason);assert.ok(plan(s,t('discern-sanctum')).reason);});
test('Merciful Origin doubles real restorative power without bypassing consent or maximum HP',()=>{const s=grant(sanctified(),mercy);act(s,awaken(mercy));const x=healMission(s);s.actors.b.living.health.maxHp=100;fill(s);approveMission(s,'miracle','heal');offer(s);assert.ok(plan(s,x).reason);accept(s);assert.equal(act(s,x).hpRestored,40);assert.equal(s.actors.b.living.health.hp,42);assert.deepEqual(s.actors.b.living.health.injuries,[{id:'scar'}]);});
test('Seraphic Incarnation creates larger paid manifestations, not duplicate domains',()=>{const s=grant(vessel(),wings);act(s,awaken(wings));rite(s,'manifestation','manifest');assert.equal(m(s).manifestation.remaining,5);fill(s);act(s,evolve(wings,1));assert.equal(m(s).manifestation.remaining,5);act(s,t('dismiss-manifestation'));rite(s,'manifestation','manifest');assert.equal(m(s).manifestation.remaining,7);m(s).manifestation.remaining=8;assert.throws(()=>validateMysticism(s),/invalid Mysticism actor/);});
test('sanctuary crown expands actual shared domain but cannot conjure an active field without approval',()=>{const s=grant(ninth(),crown);act(s,awaken(crown));fill(s);assert.ok(plan(s,t('establish-domain')).reason);approve(s,'domain');act(s,t('establish-domain'));assert.equal(m(s).domain.remaining,8);const x=mission(s,'domain','domain');act(s,x,a,false);assert.equal(m(s).domain.remaining,7);});
test('Concord Throne reduces only originator charge; partner still pays and patron authority still required',()=>{const s=grant(peer(sixteen()),throne);act(s,awaken(throne));const x=concord(s);assert.ok(plan(s,x).reason);act(s,respond(),b);const n=m(s).charge;act(s,x);assert.equal(m(s).charge,n-13);assert.equal(s.mysticism.b.charge,6);assert.equal(grade(s),17);});
test('ordinary high-grade traits have real family effects and two paid evolutions; forged catalogue rejected',()=>{const k='mysticism-vessel-divine',s=grant(fourteen(),k);act(s,awaken(k));assert.equal(mysticismView(s,a).mysticism.charge.capacity,32);fill(s);act(s,evolve(k,1));fill(s);act(s,evolve(k,2));assert.equal(mysticismView(s,a).mysticism.charge.capacity,40);s.inheritanceCatalog[k].grade='supreme';assert.throws(()=>validateMysticism(s),/invalid Mysticism actor/);});
test('unearned trait evolution and unsupported identity definitions reject persisted data',()=>{const s=grant(consecrate(setup()),heart);act(s,awaken(heart));m(s).evolutions={[heart]:2};assert.throws(()=>validateMysticism(s),/invalid Mysticism actor/);delete m(s).evolutions;s.mysticismLaws.my.identity.traits[heart].minimum=0;assert.throws(()=>validateMysticism(s),/invalid Mysticism law/);});
import {registerFamilies,validateFamilies} from './families.mjs';
import {registerInheritance,validateInheritance,populationWeights} from './inheritance.mjs';
import {registerSupremeBirths,validateSupremeBirths} from './supreme-birth.mjs';
test('shared family law transmits dormant Supreme identity, not parent evolution; birth creates regional witness facts',()=>{const s=grant(tenth(),heart),h=mysticismHeritage();act(s,awaken(heart));fill(s);act(s,evolve(heart,1));s.revision=2;s.world.entities={house:{kind:'family',name:'Reliquary House'},region:{kind:'region',name:'Valley'}};s.world.facts.parent={kind:'fact',entityId:'house'};s.world.facts.child={kind:'fact',entityId:'house'};s.actors.child={location:'temple',knowledge:[],mana:10,living:{health:{hp:10,maxHp:10,injuries:[]}}};s.lifecycles={child:{ageSeconds:0,registeredAt:s.time}};
 const kin=fact=>({houses:['house'],parents:fact==='child'?[a]:[],birthOrder:1,legitimacy:'recognised',fact});registerFamilies(s,{entities:{house:s.world.entities.house},families:{house:{law:[{constitution:heart,lineage:heart,nativeLaw:'mysticism-v1',parentExpression:'expressed',transmission:'certain'}]}},kinship:{a:kin('parent'),child:kin('child')},actors:{child:s.actors.child}});validateFamilies(s);registerInheritance(s,{inheritanceCatalog:Object.fromEntries(Object.entries(h.inheritanceCatalog).filter(([k])=>k!==heart)),inheritancePools:{faith:{nativeLaw:'mysticism-v1',traits:Object.keys(h.traits),weights:populationWeights}},inheritanceGenerate:{child:['faith']},actors:{child:s.actors.child}});assert.equal(s.inheritancePools.faith.weights.supreme,1);assert.equal(s.inheritanceDraws.child[0].trait,null);registerMysticism(s,{mysticismEnroll:{child:{law:'my',talent:{group:'child-faith',disciplines:['mysticism'],profile:'F'}}}});const [fact]=registerSupremeBirths(s,{supremeInheritances:Object.fromEntries(Object.entries(h.supremeInheritances).filter(([k])=>k!==heart)),birthRegions:{region:['temple']},actors:{child:s.actors.child}});assert.deepEqual(s.actors.child.living.development.constitutions,[{id:heart,nativeLaw:'mysticism-v1',origin:'inherited',lineage:heart,expression:'dormant'}]);assert.equal(s.mysticism.child.evolutions,undefined);assert.equal(s.mysticism.child.proofs.length,0);assert.equal(s.world.facts[fact].text,h.supremeInheritances[heart].apparition);assert.deepEqual(s.supremeBirths[fact].witnesses,['a','b']);assert.equal(s.actors.child.knowledge.includes(fact),false);assert.equal(s.actors.god.knowledge.includes(fact),false);validateFamilies(s);validateInheritance(s);validateSupremeBirths(s);validateMysticism(s);});
test('shared catalogue rejects enrolled legacy law with identity and forged Supreme apparition',()=>{const s=grant(setup(),eyes);s.supremeInheritances[eyes].apparition='forged';assert.throws(()=>validateMysticism(s),/invalid Mysticism actor/);s.supremeInheritances[eyes]=mysticismHeritage().supremeInheritances[eyes];delete s.mysticismLaws.my.identity;assert.throws(()=>validateInheritance(s),/inconsistent constitution catalogue/);});

import {withMysticismRefinement} from './mysticism-refinement.mjs';
import {nativeOffense} from './combat-offense.mjs';
import {fundingCeiling} from './combat-endurance.mjs';
test('attained sacred incarnation spends both independently finite manifestation pools on native delivery even on failure',()=>{
 const s=fourteen();s.mysticismLaws.my=withMysticismRefinement(s.mysticismLaws.my);
 const x=s.targets.battle={...structuredClone(use),mysticismUse:{law:'my',site,mode:'incarnation'},combat:{kind:'strike',opponent:b,damage:10,damageKind:'magical',scaling:'native'}};
 const p=plan(s,x);assert.equal(p.reason,undefined,JSON.stringify(p));
 const power=nativeOffense(s,a,x,{mysticism:p});assert.ok(power.bonus>0);
 const d=m(s).domain.remaining,i=m(s).incarnation.remaining,charge=m(s).charge;
 assert.equal(fundingCeiling(s,a,{action:p.action,mysticism:p}).uses,Math.min(d,i,Math.floor(s.actors.a.mana/p.action.cost)));
 act(s,x,a,false);assert.equal(m(s).domain.remaining,d-1);assert.equal(m(s).incarnation.remaining,i-1);assert.equal(m(s).charge,charge);assert.equal(grade(s),14);
});

test('earned sacred preparation uses the relevant vessel aptitude without changing patron authority',()=>{for(const [focus,gain] of [['vessel',5],['mercy',4],['concord',3]]){const s=consecrate(setup('A',focus)),mana=s.actors.a.mana,dp=s.divinities.god.dp,clock=s.time;act(s,t('prepare-rite',{amount:1}));assert.equal(m(s).charge,gain);assert.equal(s.actors.a.mana,mana-2);assert.equal(s.divinities.god.dp,dp);assert.equal(s.time,clock+3);assert.equal(grade(s),2);}});

test('congenital Living Reliquary expands actual sacred charge from consecration without granting patron permission or charge',()=>{
 const s=grant(setup('F'),heart);s.embodiedAscension=true;const ordinary=setup('F');consecrate(s);consecrate(ordinary);assert.equal(mysticismView(s,a).mysticism.charge.capacity,54);assert.equal(m(s).charge,m(ordinary).charge);const mana=s.actors.a.mana,dp=s.divinities.god.dp;act(s,t('prepare-rite',{amount:1}));assert.equal(m(s).charge,5);assert.equal(s.actors.a.mana,mana-2);assert.equal(s.divinities.god.dp,dp);assert.equal(grade(s),2);assert.deepEqual(mysticismView(s,a).mysticism.inheritedArchitectures,[]);validateMysticism(s);
});
test('congenital Sacred Word discerns local shrine before consecration but cannot confer patron approval',()=>{
 const s=grant(setup(),eyes);s.embodiedAscension=true;s.actors.a.knowledge=[];s.actors.a.location='hill';assert.ok(plan(s,t('discern-sanctum')).reason);s.actors.a.location='temple';act(s,t('discern-sanctum'),a,false);assert.deepEqual(s.actors.a.knowledge,[]);act(s,t('discern-sanctum'));assert.deepEqual(s.actors.a.knowledge,['shrine-fact']);assert.ok(plan(s,t('commune')).reason);assert.equal(grade(s),0);assert.deepEqual(mysticismView(s,a).mysticism.inheritedArchitectures,[]);validateMysticism(s);
});
test('congenital Merciful Origin triples actual consented healing before expression',()=>{
 const s=grant(sanctified(),mercy);s.embodiedAscension=true;const x=healMission(s);s.actors.b.living.health.maxHp=100;fill(s);approveMission(s,'miracle','heal');offer(s);assert.ok(plan(s,x).reason);accept(s);assert.equal(act(s,x).hpRestored,60);assert.equal(s.actors.b.living.health.hp,62);assert.deepEqual(s.actors.b.living.health.injuries,[{id:'scar'}]);assert.deepEqual(mysticismView(s,a).mysticism.inheritedArchitectures,[]);validateMysticism(s);
});
test('congenital Seraphic and Sanctuary architectures increase finite approved grants without refilling existing grants',()=>{
 const s=grant(vessel(),wings);s.embodiedAscension=true;charge(s);assert.ok(plan(s,t('manifest')).reason);rite(s,'manifestation','manifest');assert.equal(m(s).manifestation.remaining,9);assert.deepEqual(mysticismView(s,a).mysticism.inheritedArchitectures,[]);const remaining=m(s).manifestation.remaining;act(s,awaken(wings));assert.equal(m(s).manifestation.remaining,remaining);validateMysticism(s);
 const z=grant(ninth(),crown);z.embodiedAscension=true;fill(z);assert.ok(plan(z,t('establish-domain')).reason);approve(z,'domain');act(z,t('establish-domain'));assert.equal(m(z).domain.remaining,14);const x=mission(z,'domain','domain');act(z,x,a,false);assert.equal(m(z).domain.remaining,13);assert.deepEqual(mysticismView(z,a).mysticism.inheritedArchitectures,[]);validateMysticism(z);
});
test('congenital Concord Throne pays half personal concord price without waiving independent partner approval or cost',()=>{
 const s=grant(peer(sixteen()),throne);s.embodiedAscension=true;const x=concord(s);assert.ok(plan(s,x).reason);act(s,respond(),b);const n=m(s).charge;act(s,x);assert.equal(m(s).charge,n-8);assert.equal(s.mysticism.b.charge,6);assert.equal(grade(s),17);assert.deepEqual(mysticismView(s,a).mysticism.inheritedArchitectures,[]);validateMysticism(s);
});


test('congenital Sanctuary Crown establishes an early finite approved field without Legate or Sanctification proof',async()=>{
 const s=grant(manifest(),crown);s.embodiedAscension=true;const x=t('sanctify');assert.equal(grade(s),6);charge(s);
 const ordinary=structuredClone(s);delete ordinary.embodiedAscension;assert.equal(plan(ordinary,petition('sanctification')).reason,'mysticism-capability');
 assert.equal(plan(s,x).reason,'mysticism-capability');act(s,petition('sanctification'));assert.equal(plan(s,x).reason,'mysticism-capability');act(s,answer(),g);
 const before=m(s).charge,uses=m(s).manifestation.remaining;act(s,x);
 assert.equal(m(s).charge,before-12);assert.equal(m(s).manifestation.remaining,uses-1);assert.equal(grade(s),6);assert.ok(m(s).sanctification.remaining>4);assert.equal(m(s).legate,undefined);
 const {protectSacredExposure}=await import('./mysticism-apex.mjs');
 const defended=structuredClone(s),scene={location:s.actors.a.location,combatImpact:true},hit={onSuccess:{damage:100,damageKind:'environment'}},available=m(s).sanctification.remaining;
 assert.equal(protectSacredExposure(defended,b,scene,hit,true).report,undefined);assert.equal(protectSacredExposure(defended,a,{...scene,committedContactSanctificationUses:available},hit,true).report,undefined);assert.equal(m(defended).sanctification.remaining,available);
 const protectedContact=protectSacredExposure(defended,a,scene,hit,true);assert.equal(protectedContact.report.field,'sanctification');assert.equal(protectedContact.report.absorbed,30);assert.equal(protectedContact.plan.onSuccess.damage,70);assert.equal(m(defended).sanctification.remaining,available-1);assert.equal(m(defended).charge,m(s).charge);assert.equal(grade(defended),6);validateMysticism(defended);
 const revoked=structuredClone(s);act(revoked,t('revoke-authority',{subject:a},'heaven'),g);assert.equal(protectSacredExposure(revoked,a,scene,hit,true).report,undefined);
 const field=mission(s,'early-field','sanctified'),remaining=m(s).sanctification.remaining;act(s,field,a,false);assert.equal(m(s).sanctification.remaining,remaining-1);
 act(s,t('revoke-authority',{subject:a},'heaven'),g);assert.equal(m(s).sanctification.remaining,0);assert.equal(plan(s,field).reason,'mysticism-capability');validateMysticism(s);
});

test('Sanctuary Crown may embody the same sacred vessel at a second shrine only with a fresh patron grant',()=>{
 const s=grant(manifest(),crown);s.embodiedAscension=true;destination(s);act(s,t('dismiss-manifestation'));
 s.actors.a.location='hill';const atHill=(kind,extra={},location='hill')=>t(kind,{site:'other-shrine',...extra},location);
 act(s,atHill('prepare-rite',{amount:3}));const begin=atHill('manifest'),ask=atHill('petition',{purpose:'manifestation'}),yes=atHill('answer',{subject:a},'heaven');
 assert.equal(plan(s,begin).reason,'mysticism-capability');act(s,ask);assert.equal(plan(s,begin).reason,'mysticism-capability');act(s,yes,g);
 const ordinary=structuredClone(s);delete ordinary.embodiedAscension;assert.equal(plan(ordinary,begin).reason,'mysticism-capability');
 const unknown=structuredClone(s);unknown.actors.a.knowledge=unknown.actors.a.knowledge.filter(k=>k!=='other-shrine-fact');assert.equal(plan(unknown,begin).reason,'mysticism-capability');
 const before=m(s).charge,proofs=[...m(s).proofs],dp=s.divinities.god.dp;act(s,begin);assert.equal(m(s).charge,before-8);assert.equal(m(s).manifestation.site,'other-shrine');assert.equal(m(s).vessel.site,site);assert.deepEqual(m(s).proofs,proofs);assert.equal(s.divinities.god.dp,dp);
 const task={...use,location:'hill',mysticismUse:{law:'my',site:'other-shrine',mode:'manifestation'}},remaining=m(s).manifestation.remaining;act(s,task);assert.equal(m(s).manifestation.remaining,remaining-1);assert.equal(plan(s,{...task,mysticismUse:{law:'my',site,mode:'manifestation'}}).reason,'mysticism-capability');validateMysticism(s);
});


test('a personally shaped sacred passage embodiment requires its exact approved petition and spends the native manifested reserve on real route capability',async()=>{
 const {prepareTravel,prepareManifestedTravel,localNaturalRoutes}=await import('./travel-law.mjs');
 const {consumeSacredTraversal}=await import('./mysticism-middle.mjs');
 const s=setup('SS');s.mysticismLaws.my=withMysticismRefinement(s.mysticismLaws.my);s.embodiedAscension=true;
 bless(s);charge(s);approve(s,'intercession',b);act(s,t('offer-intercession'));act(s,t('accept-intercession'),b);rite(s,'vessel','form-vessel');charge(s);
 assert.equal(grade(s),5);
 const form=t('manifest',{expression:{owner:a,name:'Lotus of the Pilgrim',appearance:'A trail of radiant lotus petals carrying the pilgrim over the current',capability:'swim-current'}});
 const rival=t('manifest',{expression:{...form.mysticism.expression,name:'Other form',capability:'climb-rock'}});
 s.targets.form=form;s.targets.rival=rival;validateMysticism(s);
 assert.equal(plan(s,form).reason,'mysticism-capability');approve(s,'manifestation');assert.equal(plan(s,form).reason,'mysticism-capability');
 act(s,answer('decline'),g);const petitionExact=t('petition',{purpose:'manifestation',mission:'form'});
 act(s,petitionExact);assert.equal(plan(s,form).reason,'mysticism-capability');act(s,answer(),g);
 assert.equal(plan(s,rival).reason,'mysticism-capability');assert.equal(plan(s,t('manifest')).reason,'mysticism-capability');
 const paid=plan(s,form),failed=structuredClone(s);assert.ok(!paid.reason,JSON.stringify(paid));act(failed,failed.targets.form,a,false);assert.equal(failed.mysticismRequests.a.status,'spent');assert.equal(m(failed).manifestation,undefined);assert.equal(m(failed).charge,m(s).charge-paid.charge);
 const out=act(s,form);assert.equal(out.personalManifestation.name,'Lotus of the Pilgrim');assert.equal(grade(s),6);assert.equal(s.mysticismRequests.a.status,'spent');
 const route={location:'temple',progress:0,travel:{to:'bank',cost:2,seconds:10,requires:['movement'],natural:['swim-current'],knowledge:'shrine-fact'}};
 s.targets.route=route;assert.equal(prepareTravel(s.actors.a,route,s).reason,'racial-capability');
 const traversal=prepareManifestedTravel(s.actors.a,route,s);assert.ok(!traversal.reason,JSON.stringify(traversal));assert.equal(traversal.sacredTraversal.mission,'form');assert.ok(localNaturalRoutes(s,a).find(x=>x.targetId==='route').available);
 const wrong={...route,travel:{...route.travel,natural:['climb-rock']}};assert.equal(prepareManifestedTravel(s.actors.a,wrong,s).reason,'racial-capability');
 const unknown=structuredClone(s);unknown.actors.a.knowledge=[];assert.equal(prepareManifestedTravel(unknown.actors.a,route,unknown).reason,'route-unknown');
 const injured=structuredClone(s);injured.actors.a.living.health.injuries=[{id:'wound',site:'leg',description:'Injured leg',blocks:['exertion']}];assert.equal(prepareManifestedTravel(injured.actors.a,route,injured).reason,'racial-capability');
 const expired=structuredClone(s);expired.time=m(expired).manifestation.until-5;assert.equal(prepareManifestedTravel(expired.actors.a,route,expired).reason,'racial-capability');
 const revoked=structuredClone(s);act(revoked,t('revoke-authority',{subject:a},'heaven'),g);assert.equal(prepareManifestedTravel(revoked.actors.a,route,revoked).reason,'racial-capability');
 const before=m(s).manifestation.remaining,chargeBefore=m(s).charge;s.time+=traversal.action.seconds;s.actors.a.location=traversal.to;s.actors.a.mana-=traversal.action.cost;
 const receipt=consumeSacredTraversal(s,a,traversal.sacredTraversal);assert.equal(receipt.remaining,before-1);assert.equal(m(s).charge,chargeBefore);assert.equal(s.actors.a.location,'bank');
 assert.equal(mysticismView(s,a).mysticism.manifestation.personal.name,'Lotus of the Pilgrim');validateMysticism(s);
});

test('independent sacred petitioner and patron manifest, cross and evolve a witnessed personal route capability through actual transactions',async()=>{
 const {currentFixture,resolve,validate,nativeProgressionOptions,inspectCombatComposition}=await import('./engine.mjs');
 const {ordinaryHuman}=await import('./living-actor.mjs');
 const trained=grant(setup('SS'),wings);trained.mysticismLaws.my=withMysticismRefinement(trained.mysticismLaws.my);trained.embodiedAscension=true;
 bless(trained);charge(trained);approve(trained,'intercession',b);act(trained,t('offer-intercession'));act(trained,t('accept-intercession'),b);rite(trained,'vessel','form-vessel');fill(trained);
 let s={...currentFixture('sacred-personal-journey'),...trained,revision:1,history:{},targets:{}};
 s.mysticismSites.shrine.fact='fact-shrine';for(const actor of Object.values(s.actors))actor.knowledge=actor.knowledge.map(k=>k==='shrine-fact'?'fact-shrine':k);
 s.world={gm:'gm',entities:{shrine:{kind:'temple',name:'Pilgrim shrine',summary:'Known shrine',links:[],revision:1}},facts:{'fact-shrine':{entityId:'shrine',kind:'fact',text:'Known sacred shrine and local paths',discovery:'narrative',revision:1}}};
 s.divinities.god={origin:'traditional',dp:7,revision:1};
 for(const id of Object.keys(s.actors)){const x=s.actors[id];Object.assign(x,{controller:id===a?'world':id===g?'world':id,attribute:100,proficiency:0,living:{...ordinaryHuman(id),...x.living,...(id===g?{origin:'divine'}:{})}});}
 const agency=goals=>({personality:{ambition:100,diligence:100,caution:80,compassion:80,sociability:50},relationships:{},goals,memory:[],consents:[],shareable:[],carePolicy:'never'});
 s.actors.a.agency=agency([{id:'journey',targetId:'river',intent:'move',motive:'duty',priority:90,repeat:false,done:false}]);
 s.actors.god.agency=agency([]);
 const form=t('manifest',{dc:1,expression:{owner:a,name:'River petals',appearance:'Luminous petals beneath the feet',capability:'swim-current'}});
 s.targets.form=form;
 s.targets.answer=t('answer',{subject:a,dc:1},'heaven');s.targets.decline=t('decline',{subject:a,dc:1},'heaven');
 s.targets.river={location:'temple',progress:0,travel:{to:'bank',cost:2,seconds:4,requires:['movement'],natural:['swim-current'],knowledge:'fact-shrine'}};
 s.targets.return={location:'bank',progress:0,travel:{to:'temple',cost:1,seconds:4,knowledge:'fact-shrine'}};
 s.targets.obstruction={location:'temple',progress:0,context:{actorId:a,description:'Remove a fallen stone bridge',dc:1,cost:1,seconds:4,uses:1,requiresKnowledge:['fact-shrine'],successFacts:[]}};
 s.targets.gap={location:'temple',progress:0,travel:{to:'bank',cost:2,seconds:4,requiresCompletion:'obstruction',knowledge:'fact-shrine'}};
 s.targets.evolved=t('manifest',{dc:1,expression:{owner:a,name:'Bridge of the pilgrim',appearance:'A translucent bridge woven from luminous petals',capability:'bridge',evolves:'form',route:'gap'}});
 s.targets.dismiss=t('dismiss-manifestation',{dc:1});
 validate(s);
 const req=(who,intent,targetId)=>({requestId:'sacred-'+s.revision+'-'+who,campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,actorId:who,intent,targetId});
 const step=(who,intent,targetId,principal='world')=>{const q=req(who,intent,targetId),out=resolve(s,q,principal);assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.ok(out.result.success,JSON.stringify(out.result));s=out.state;validate(s);assert.deepEqual(resolve(s,q,principal),out);return out.result;};
 const ask=step(a,'npc-turn',a);assert.equal(ask.mysticism.kind,'petition');assert.equal(s.mysticismRequests.a.mission,'form');
 assert.equal(s.mysticismRequests.a.status,'pending');assert.equal(resolve(s,req(g,'cultivate-mysticism','answer'),'player').result.reason,'unauthorized');
 step(g,'cultivate-mysticism','decline','gm');assert.equal(s.mysticismRequests.a.status,'declined');assert.equal(plan(s,s.targets.form).reason,'mysticism-capability');
 // The actor's new chosen request remains separate from the patron's decision.
 step(a,'npc-turn',a);step(g,'cultivate-mysticism','answer','gm');
 const formed=step(a,'npc-turn',a);assert.equal(formed.mysticism.personalManifestation.name,'River petals');
 const before=m(s).manifestation.remaining;
 const cross=step(a,'npc-turn',a);assert.equal(cross.movement.sacredTraversal.mission,'form');assert.equal(m(s).manifestation.remaining,before-1);assert.equal(s.actors.a.location,'bank');
 // Exercise ordinary and evolved expressions as the same independent owner.
 const x=s.actors.a;delete x.agency;x.controller='player';
 step(a,'move','return','player');step(a,'cultivate-mysticism','dismiss','player');
 s.targets.askBridge=t('petition',{purpose:'manifestation',mission:'evolved',dc:1});
 assert.equal(grade(s),6);assert.ok(!plan(s,s.targets.askBridge).reason);
 const unwitnessed=structuredClone(s);unwitnessed.history={};assert.equal(plan(unwitnessed,unwitnessed.targets.askBridge).reason,'mysticism-capability');
 const ordinary=structuredClone(s);ordinary.actors.a.living.development.constitutions=[];assert.equal(plan(ordinary,ordinary.targets.askBridge).reason,'mysticism-capability');
 step(a,'cultivate-mysticism','askBridge','player');step(g,'cultivate-mysticism','answer','gm');
 assert.ok(nativeProgressionOptions(s,a,'player').some(o=>o.targetId==='evolved'&&o.expression.capability==='bridge'));
 step(a,'cultivate-mysticism','evolved','player');const uses=m(s).manifestation.remaining;
 const bridged=step(a,'move','gap','player');assert.equal(bridged.movement.sacredTraversal.capability,'bridge');assert.equal(m(s).manifestation.remaining,uses-1);assert.equal(s.targets.obstruction.progress,0);assert.equal(s.actors.a.location,'bank');assert.equal(grade(s),6);
 // An independently approved portable sacred radiance is a distinct
 // combat expression, not a free extension of the traversal form.
 step(a,'move','return','player');step(a,'cultivate-mysticism','dismiss','player');
 // Train an independent present-law Arcane rival before the finite
 // radiance is formed, so combining the two journeys cannot expire it.
 const {middleSetup:arcaneSetup,midReady:arcaneReady,midProof:arcaneProof,step:arcaneStep,fill:arcaneFill}=await import('./arcane-test-fixture.mjs');
 const mage=arcaneFill(arcaneStep(arcaneProof(arcaneReady(6,arcaneSetup(3,undefined,true)),6),'circle-6'));
 s.time=Math.max(s.time,mage.time);
 s.targets.radiance=t('manifest',{dc:1,expression:{owner:a,name:'Sun of the silent choir',appearance:'A wreath of suspended golden bells emitting a single radiant note',capability:'radiance',channel:'spiritual'}});
 s.targets.askRadiance=t('petition',{purpose:'manifestation',mission:'radiance',dc:1});
 step(a,'cultivate-mysticism','askRadiance','player');step(g,'cultivate-mysticism','answer','gm');
 step(a,'cultivate-mysticism','radiance','player');s.targets.replenish=t('prepare-rite',{amount:6,seconds:6,dc:1});step(a,'cultivate-mysticism','replenish','player');s.targets.road={location:'temple',progress:0,travel:{to:'bank',cost:1,seconds:4,knowledge:'fact-shrine'}};
 step(a,'move','road','player');s.actors.b.location='bank';s.actors.a.combatCoordinates={location:'bank',x:0,y:0};s.actors.b.combatCoordinates={location:'bank',x:45,y:0};
 s.targets.spar={location:'bank',progress:0,context:{actorId:a,description:'Known local sparring opponent',seconds:5,cost:1,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:b,damage:1,damageKind:'kinetic'}};
 validate(s);
 const cast={sacredCast:{site,embodiment:'radiance',opponent:b,tempo:'quick',damageKind:'spiritual',investment:1}};
 assert.equal(inspectCombatComposition(s,a,'player',{sacredCast:{...cast.sacredCast,embodiment:'form'}}).ready,false);
 assert.equal(inspectCombatComposition(s,a,'player',{sacredCast:{...cast.sacredCast,damageKind:'magical'}}).ready,false);
 const distant=structuredClone(s);distant.actors.b.combatCoordinates.x=61;assert.equal(inspectCombatComposition(distant,a,'player',cast).ready,false);
 const revoked=structuredClone(s);revoked.mysticism.a.manifestation.remaining=0;assert.equal(inspectCombatComposition(revoked,a,'player',cast).ready,false);
 const ordinaryCast=inspectCombatComposition(s,a,'player',cast);assert.ok(ordinaryCast.ready,JSON.stringify(ordinaryCast));
 const concentrated={sacredCast:{...cast.sacredCast,investment:2}},option=inspectCombatComposition(s,a,'player',concentrated);assert.ok(option.ready,JSON.stringify(option));
 const reserve=m(s).manifestation.remaining,chargeBefore=m(s).charge,unitCharge=ordinaryCast.expenditure.find(x=>x.resource==='sacred-charge').amount;
 assert.equal(option.expenditure.find(x=>x.resource==='sacred-charge').amount,2*unitCharge);
 assert.equal(option.expenditure.find(x=>x.resource==='sacred-manifestation-uses').amount,2);assert.ok(option.funding.uses<=Math.floor(reserve/2));
 const poor=structuredClone(s);m(poor).charge=unitCharge;assert.equal(inspectCombatComposition(poor,a,'player',concentrated).ready,false);assert.ok(inspectCombatComposition(poor,a,'player',cast).ready);
 const spent=structuredClone(s);m(spent).manifestation.remaining=1;assert.equal(inspectCombatComposition(spent,a,'player',concentrated).ready,false);assert.ok(inspectCombatComposition(spent,a,'player',cast).ready);
 // Compare independent earned sacred and Arcane releases at a common
 // instant. The Seraphic bloodline funds capacity, not temporal priority.
 {
  const {resolveEncounter}=await import('./engine.mjs');
  const {embodiedCapability}=await import('./native-durability.mjs');
  let duel=structuredClone(s);const entities={},facts={};
  for(const [id,x] of Object.entries(mage.world.entities))if(!duel.world.entities[id]){const {revision,...rest}=x;entities[id]=rest;}
  for(const [id,x] of Object.entries(mage.world.facts))if(!duel.world.facts[id]){const {revision,...rest}=x;facts[id]=rest;}
  const registered=resolve(duel,{requestId:'join-sacred-arcane',campaignId:duel.campaignId,rulesVersion:duel.rulesVersion,expectedRevision:duel.revision,intent:'gm-register',inputs:{entities,facts,arcaneLaws:mage.arcaneLaws,arcaneSpells:mage.arcaneSpells}},'gm');assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));duel=registered.state;
  duel.actors.rival={...structuredClone(mage.actors.a),controller:'world',location:'bank',attribute:100,proficiency:0,combatCoordinates:{location:'bank',x:1,y:0},agency:{...agency([]),personality:{ambition:100,diligence:80,caution:0,compassion:10,sociability:10},routine:{interval:1,nextAt:0},combatTactics:true}};
  duel.arcane={rival:structuredClone(mage.arcane.a)};
  for(const id of [a,'rival']){const h=duel.actors[id].living.health;h.hp=h.maxHp;if(Number.isSafeInteger(h.maxStamina))h.stamina=h.maxStamina;}
  const context=(actorId,seconds,cost)=>({actorId,description:'Known local reciprocal contact',dc:1,cost,seconds,uses:1,requiresKnowledge:[],successFacts:[]});
  duel.targets.probe={location:'bank',progress:0,context:context(a,1,1),combat:{kind:'strike',opponent:'rival',damage:1,damageKind:'kinetic',repeatable:true}};
  const request=(n,targetId,inputs)=>({requestId:'sacred-mixed-'+n.revision+'-'+targetId,campaignId:n.campaignId,rulesVersion:n.rulesVersion,expectedRevision:n.revision,actorId:a,intent:'attempt',targetId,...(inputs?{inputs}:{})});
  const seen=resolve(duel,request(duel,'probe'),'player');assert.equal(seen.result.status,'committed',JSON.stringify(seen.result));duel=seen.state;
  const records=[];
  for(const investment of [1,2]){
   const n=structuredClone(duel);m(n).manifestation.remaining=investment;m(n).charge=unitCharge*investment;
   const preview=inspectCombatComposition(n,a,'player',{sacredCast:{...cast.sacredCast,opponent:'rival',investment}});assert.ok(preview.ready,JSON.stringify(preview));
   n.targets.reciprocal={location:'bank',progress:0,context:{...context('rival',preview.seconds,0),requiresKnowledge:['fact-manual']},combat:{kind:'strike',opponent:a,damage:1,damageKind:'magical',scaling:'native',repeatable:true,reach:30},arcaneUse:{spell:'spell-6',application:'heat'}};
   n.actors.rival.agency.goals=[{id:'reciprocal',targetId:'reciprocal',intent:'attempt',motive:'survival',priority:100,repeat:true,done:false}];
   validate(n);const action=request(n,preview.targetId,preview.inputs),battle=resolveEncounter(n,action,'player'),after=battle.state;
   assert.equal(battle.result.status,'committed',JSON.stringify(battle.result));assert.equal(battle.result.combat.exchange?.simultaneous,true,JSON.stringify(battle.result));assert.equal(battle.result.combat.exchange.reaction.kind,'strike');
   assert.equal(after.time,n.time+preview.seconds);assert.equal(after.revision,n.revision+2);
   assert.equal(m(after).charge,0);assert.equal(m(after).manifestation.remaining,0);assert.equal(battle.result.mysticism.chargeSpent,unitCharge*investment);
   assert.equal(after.actors.rival.living.health.hp,n.actors.rival.living.health.hp-battle.result.combat.damage);
   assert.equal(after.actors.a.living.health.hp,n.actors.a.living.health.hp-battle.result.combat.exchange.reaction.damage);
   assert.ok(after.actors.rival.mana<n.actors.rival.mana);assert.deepEqual(m(after).proofs,m(n).proofs);assert.deepEqual(after.arcane.rival.open,n.arcane.rival.open);
   const replay=resolveEncounter(after,action,'player');assert.deepEqual(replay.state,after);assert.deepEqual(replay.result,battle.result);validate(after);
   records.push({investment,output:battle.result.combat.offense.potentialDamage,damage:battle.result.combat.damage,replyDamage:battle.result.combat.exchange.reaction.damage,charge:unitCharge*investment,elapsed:preview.seconds,hp:{sacred:after.actors.a.living.health.hp,arcane:after.actors.rival.living.health.hp}});
  }
  assert.ok(records[1].output>records[0].output);
  console.log('Earned Seraphic radiance versus Circle VI '+JSON.stringify({body:{sacred:embodiedCapability(duel,a).force,arcane:embodiedCapability(duel,'rival').force},hp:{sacred:duel.actors.a.living.health.maxHp,arcane:duel.actors.rival.living.health.maxHp},records}));
 }
 const q={...req(a,'attempt',option.targetId),inputs:option.inputs},out=resolve(s,q,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.mysticism.radiance.name,'Sun of the silent choir');assert.equal(out.state.mysticism.a.manifestation.remaining,reserve-2);assert.equal(out.result.mysticism.chargeSpent,2*unitCharge);assert.equal(out.state.mysticism.a.charge,chargeBefore-out.result.mysticism.chargeSpent);assert.deepEqual(resolve(out.state,q,'player'),out);validate(out.state);
});
