import {test} from 'node:test';
import {sacredRestorationActions} from './starting-world-divine.mjs';
import assert from 'node:assert/strict';
import {candidateMysticismLaw,withMiddleMysticism,withAdvancedMysticism,withApexMysticism,mysticismTotal,registerMysticism,validateMysticism,validateMysticismTarget,prepareMysticism,applyMysticism,mysticismView} from './mysticism.mjs';
const a='a',g='god',b='b',site='shrine';
function setup(profile='F'){const actor=(location,knowledge=[])=>({location,mana:1000,knowledge,living:{health:{hp:10,maxHp:10,injuries:[]}}});const s={time:0,rng:1234,actors:{a:actor('temple',['shrine-fact']),god:actor('heaven',['shrine-fact']),b:actor('temple'),other:actor('heaven')},targets:{},divinities:{god:{dp:7}},world:{facts:{'shrine-fact':{kind:'fact',entityId:site}}}};registerMysticism(s,{mysticismLaws:{my:withApexMysticism(withAdvancedMysticism(withMiddleMysticism(candidateMysticismLaw())))},mysticismSites:{[site]:{law:'my',patron:g,location:'temple',fact:'shrine-fact'}},mysticismEnroll:{a:{law:'my',talent:{group:'faith',disciplines:['mysticism'],profile}}}});validateMysticism(s);return s;}
const t=(kind,extra={},location='temple')=>({location,progress:0,mysticism:{law:'my',kind,seconds:3,dc:12,...(kind==='assess'?{}:{site}),...extra}});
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
test('sixteen stage law opts in without changing total or accepting duplicate builder',()=>{const s=setup();assert.equal(mysticismView(s,a).mysticism.consecration.implementedThrough,16);assert.equal(mysticismTotal,18);assert.throws(()=>withApexMysticism(s.mysticismLaws.my));});
test('restoration requires exact named injury, consent and domain; leaves HP and other injuries unchanged',()=>{const s=twelfth(),x=restoreMission(s);s.actors.b.living.health.injuries.push({id:'other'});fill(s);approveMission(s,'restoration','restore');offerRestoration(s);assert.ok(plan(s,x).reason);assert.ok(plan(s,t('accept-restoration',{mission:'restore'}),a).reason);acceptRestoration(s);const hp=s.actors.b.living.health.hp;const r=act(s,x);assert.equal(r.treatedInjury,'scar');assert.equal(s.actors.b.living.health.hp,hp);assert.deepEqual(s.actors.b.living.health.injuries,[{id:'other'}]);assert.equal(grade(s),13);assert.ok(plan(s,x).reason);});
test('restoration failure consumes resources and consent, refusal or expiry blocks attempt',()=>{const s=twelfth(),x=restoreMission(s);fill(s);approveMission(s,'restoration','restore');offerRestoration(s);assert.equal(mysticismView(s,b).incomingRestorations[0].injury,'scar');assert.equal(mysticismView(s,'other').incomingRestorations,undefined);act(s,t('refuse-restoration',{mission:'restore'}),b);assert.ok(plan(s,x).reason);offerRestoration(s);acceptRestoration(s);const n=m(s).domain.remaining;act(s,x,a,false);assert.equal(m(s).charge,2);assert.equal(m(s).domain.remaining,n-1);assert.equal(grade(s),12);assert.equal(s.actors.b.living.health.injuries[0].id,'scar');assert.ok(plan(s,x).reason);});
test('restoration cannot remove another injury, treat absent injury or revive dead patient',()=>{const s=twelfth(),x=restoreMission(s),y=restoreMission(s,'other','other');fill(s);approveMission(s,'restoration','restore');offerRestoration(s);acceptRestoration(s);assert.ok(plan(s,y).reason);s.actors.b.living.health.hp=0;assert.ok(plan(s,x).reason);s.actors.b.living.health.hp=10;s.actors.b.living.health.injuries=[];assert.ok(plan(s,x).reason);});
test('incarnation is bound to domain generation and consumes shared capacity on remote contextual use',()=>{const s=fourteen(),x=mission(s,'incarnation','incarnation',a,'hill');s.actors.a.location='hill';const n=m(s).domain.remaining;act(s,x,a,false);assert.equal(m(s).domain.remaining,n-1);assert.equal(m(s).incarnation.remaining,2);m(s).domain.until--;assert.ok(plan(s,x).reason);assert.equal(mysticismView(s,a).mysticism.incarnation.active,false);});
test('dismissal ends incarnation without changing earned stage; dead patron blocks power',()=>{const s=fourteen(),x=mission(s,'incarnation','incarnation');s.actors.god.living.health.hp=0;assert.ok(plan(s,x).reason);s.actors.god.living.health.hp=10;act(s,t('dismiss-incarnation'));assert.equal(grade(s),14);assert.ok(plan(s,x).reason);});
test('sovereignty requires precise approved mission; failed execution spends permission and both capacities',()=>{const s=fourteen(),x=mission(s,'sovereign','sovereign'),y=mission(s,'wrong','sovereign');fill(s);approveMission(s,'sovereignty','sovereign');assert.ok(plan(s,y).reason);const n=m(s).domain.remaining;act(s,x,a,false);assert.equal(m(s).domain.remaining,n-1);assert.equal(m(s).incarnation.remaining,2);assert.equal(m(s).charge,8);assert.equal(grade(s),14);assert.ok(plan(s,x).reason);});
test('link needs exact approved mission, knowledge and remaining capacity; no travel or duplicate reserve',()=>{const s=renewDomain(fifteen()),x=destination(s);fill(s);approveMission(s,'sanctum','link');s.actors.a.knowledge=s.actors.a.knowledge.filter(k=>k!=='other-shrine-fact');assert.ok(plan(s,x).reason);s.actors.a.knowledge.push('other-shrine-fact');const n=m(s).domain.remaining;act(s,x);assert.equal(grade(s),16);assert.equal(m(s).domain.remaining,n-1);assert.equal(s.actors.a.location,'temple');assert.equal(m(s).sanctum.remaining,undefined);assert.ok(plan(s,x).reason);});
test('linked sanctuary consumes original reserve, remote actor must be physically at destination',()=>{const s=sixteen(),x=sanctumUse(s);assert.ok(plan(s,x).reason);s.actors.a.location='hill';const n=m(s).domain.remaining;act(s,x,a,false);assert.equal(m(s).domain.remaining,n-1);while(m(s).domain.remaining)act(s,x);assert.ok(plan(s,x).reason);});
test('sanctum revocation ends link but preserves source domain and earned stage',()=>{const s=sixteen(),x=t('revoke-sanctum',{subject:a},'heaven');assert.ok(plan(s,x,'other').reason);const n=m(s).domain.remaining;act(s,x,g);assert.equal(m(s).domain.remaining,n);assert.equal(mysticismView(s,a).mysticism.sanctum.active,false);assert.equal(grade(s),16);});
test('invalid linked proof and overlap rejected; exhausted source ends link',()=>{const s=sixteen();m(s).sanctification={site:'other-shrine',until:s.time+50,remaining:1};assert.throws(()=>validateMysticism(s),/overlapping Mysticism sanctum/);m(s).sanctification.remaining=0;m(s).domain.remaining=0;assert.equal(mysticismView(s,a).mysticism.sanctum.active,false);m(s).sanctum.mission='missing';assert.throws(()=>validateMysticism(s),/invalid Mysticism actor/);});
test('eligible second practitioner at linked shrine consumes same domain pool; neither travel nor personal reserve is created',()=>{const s=sixteen();s.actors.b.knowledge.push('shrine-fact','other-shrine-fact');registerMysticism(s,{mysticismEnroll:{b:{law:'my',talent:{group:'faith',disciplines:['mysticism'],profile:'F'}}}});act(s,petition('communion'),b);act(s,t('answer',{subject:b},'heaven'),g);act(s,t('commune'),b);act(s,t('consecrate'),b);const x=sanctumUse(s,b);assert.ok(plan(s,x,b).reason);s.actors.b.location='hill';const n=m(s).domain.remaining;act(s,x,b);assert.equal(m(s).domain.remaining,n-1);assert.equal(s.mysticism.b.domain,undefined);assert.equal(s.mysticism.b.proofs.length,2);});
test('linked sanctum cannot survive domain expiry or reactivate on a different generation',()=>{const s=sixteen(),x=sanctumUse(s);s.actors.a.location='hill';s.time=m(s).domain.until;assert.ok(plan(s,x).reason);m(s).domain.until+=100;assert.ok(plan(s,x).reason);assert.equal(mysticismView(s,a).mysticism.sanctum.active,false);});

test('contextual restoration binds the existing injury and never grants consent',()=>{
 const s=twelfth();s.actors.b.living.health.injuries=[{id:'actual-scar'}];
 const {mission,inputs}=sacredRestorationActions(s,{site,practitioner:a,patient:b,injury:'actual-scar'});
 assert.throws(()=>sacredRestorationActions(s,{site,practitioner:a,patient:b,injury:'imaginary-scar'}),/no eligible/);
 Object.assign(s.targets,inputs.targets);for(const x of Object.values(inputs.targets))validateMysticismTarget(s,x);
 assert.ok(plan(s,s.targets[mission]).reason);
 fill(s);act(s,s.targets[mission+'-petition']);act(s,s.targets[mission+'-answer'],g);
 act(s,s.targets[mission+'-offer']);assert.ok(plan(s,s.targets[mission]).reason);
 act(s,s.targets[mission+'-accept'],b);
 assert.equal(act(s,s.targets[mission]).treatedInjury,'actual-scar');
 assert.equal(grade(s),13);assert.deepEqual(s.actors.b.living.health.injuries,[]);
 assert.ok(plan(s,s.targets[mission]).reason);
});


test('patron-approved World Sanctum defends its owner at the linked shrine using finite original domain uses',async()=>{
 const {protectSacredExposure}=await import('./mysticism-apex.mjs');
 const s=sixteen();s.embodiedAscension=true;s.actors.a.location='hill';s.actors.b.location='hill';
 const scene={location:'hill',combatImpact:true},hit={onSuccess:{damage:100,damageKind:'environment'}},remaining=m(s).domain.remaining,charge=m(s).charge;
 assert.equal(protectSacredExposure(s,b,scene,hit,true).report,undefined);assert.equal(protectSacredExposure(s,a,{...scene,committedContactSacredUses:remaining},hit,true).report,undefined);assert.equal(m(s).domain.remaining,remaining);
 const out=protectSacredExposure(s,a,scene,hit,true);assert.equal(out.report.absorbed,80);assert.equal(out.report.site,'other-shrine');assert.equal(out.plan.onSuccess.damage,20);assert.equal(m(s).domain.remaining,remaining-1);assert.equal(m(s).charge,charge);assert.equal(grade(s),16);
 const remote=structuredClone(s);remote.actors.a.location='elsewhere';assert.equal(protectSacredExposure(remote,a,scene,hit,true).report,undefined);
 const revoked=structuredClone(s);revoked.mysticism.a.sanctum.revoked=true;assert.equal(protectSacredExposure(revoked,a,scene,hit,true).report,undefined);
 const expired=structuredClone(s);expired.time=m(s).domain.until;assert.equal(protectSacredExposure(expired,a,scene,hit,true).report,undefined);
 const kinetic={onSuccess:{damage:100,damageKind:'kinetic'}};assert.equal(protectSacredExposure(s,a,scene,kinetic,true).report,undefined);
 while(m(s).domain.remaining)protectSacredExposure(s,a,scene,hit,true);
 assert.equal(protectSacredExposure(s,a,scene,hit,true).report,undefined);validateMysticism(s);
});

test('focused sacred incarnation spends actual charge and both finite capacities at a remote local task',()=>{
 const s=fourteen();fill(s);s.actors.a.location='hill';
 const x={...mission(s,'incarnation-focus','incarnation',a,'hill'),mysticismUse:{law:'my',site,mode:'incarnation',focus:2}};
 const before=m(s).domain.remaining,uses=m(s).incarnation.remaining,charge=m(s).charge;
 assert.equal(plan(s,x).charge,2);act(s,x,a,false);assert.equal(m(s).domain.remaining,before-1);assert.equal(m(s).incarnation.remaining,uses-1);assert.equal(m(s).charge,charge-2);
 const n=structuredClone(s);n.actors.god.living.health.hp=0;assert.ok(plan(n,x).reason);
 const stale=structuredClone(s);stale.mysticism.a.incarnation.until=stale.time;assert.ok(plan(stale,x).reason);assert.equal(grade(s),14);
});

test('a personal votive manifestation requires exact patron approval and willing bearer, then shatters at a real last contact',async()=>{
 const {withMysticismIdentity,enrollMysticismIdentity}=await import('./mysticism-identity.mjs');
 const {withTranscendentMysticism}=await import('./mysticism-transcendent.mjs');
 const {withMysticismRefinement}=await import('./mysticism-refinement.mjs');
 const {protectVotiveContact}=await import('./mysticism-apex.mjs');
 const {applyPhysical}=await import('./physical-health.mjs');
 const s=thirteen();s.embodiedAscension=true;s.mysticismLaws.my=withMysticismRefinement(withMysticismIdentity(withTranscendentMysticism(s.mysticismLaws.my)));enrollMysticismIdentity(s,a,s.mysticismLaws.my,{});
 const expression={name:'The Porcelain Saint',appearance:'A palm-sized porcelain guardian with a halo of woven gold',applications:[{name:'Merciful Embrace',mode:'succor'},{name:'Sacred Clarity',mode:'clarity'}]};
 const gift=s.targets['porcelain-saint']=t('consecrate-votive',{subject:a,patient:b,expression,seconds:4});
 const accept=t('accept-votive',{mission:'porcelain-saint'}),refuse=t('refuse-votive',{mission:'porcelain-saint'}),revoke=t('revoke-votive',{mission:'porcelain-saint'},'heaven');
 while(m(s).charge<20)act(s,t('prepare-rite',{amount:3}));
 assert.equal(plan(s,gift).reason,'mysticism-capability');
 const warded=structuredClone(s),ward={name:'Mantle of Mercy',mode:'ward'};warded.targets['porcelain-saint'].mysticism.expression.applications.push(ward);approveMission(warded,'votive','porcelain-saint');act(warded,warded.targets['porcelain-saint']);act(warded,accept,b);warded.actors.b.location='road';
 approveMission(s,'votive','porcelain-saint');
 const uses=m(s).domain.remaining,charge=m(s).charge,result=act(s,gift);assert.equal(result.votive.status,'offered');assert.equal(m(s).domain.remaining,uses-1);assert.equal(m(s).charge,charge-20);assert.equal(s.mysticismRequests.a.status,'spent');
 const scene={location:'road',combatImpact:true},hit={id:'votive-hit',onSuccess:{damage:12,damageKind:'kinetic',fatal:true,injury:{site:'arm',description:'A fractured arm',blocks:['grip']}}};
 const offered=structuredClone(s);offered.actors.b.location='road';assert.equal(protectVotiveContact(offered,b,scene,hit,true).report,undefined);
 assert.equal(plan(s,accept,a).reason,'mysticism-capability');const invoke=t('invoke-votive',{mission:'porcelain-saint',application:'succor'},'road');assert.equal(plan(offered,invoke,b).reason,'mysticism-capability');
 const declined=structuredClone(s);act(declined,refuse,b);assert.equal(m(declined).votive.status,'refused');assert.equal(plan(declined,accept,b).reason,'mysticism-capability');
 act(s,accept,b);assert.equal(m(s).votive.status,'active');assert.equal(plan(s,accept,b).reason,'mysticism-capability');
 const revoked=structuredClone(s);act(revoked,revoke,g);revoked.actors.b.location='road';assert.equal(protectVotiveContact(revoked,b,scene,hit,true).report,undefined);
 s.actors.b.location='road';s.actors.a.location='elsewhere';s.actors.b.living.health.hp=10;
 const mercy=structuredClone(s);mercy.actors.b.living.health.hp=4;assert.equal(plan(mercy,invoke,a).reason,'mysticism-capability');const healed=act(mercy,invoke,b);assert.equal(healed.votiveInvocation.name,'Merciful Embrace');assert.equal(mercy.actors.b.living.health.hp,10);assert.equal(m(mercy).votive.status,'spent');assert.equal(plan(mercy,invoke,b).reason,'mysticism-capability');assert.equal(protectVotiveContact(mercy,b,scene,hit,true).report,undefined);
 const firstWard=protectVotiveContact(warded,b,scene,{onSuccess:{damage:2,damageKind:'kinetic'}},true);assert.equal(firstWard.report.absorbed,1);assert.equal(m(warded).votive.status,'active');assert.equal(m(warded).votive.absorbed,1);const nextWard=protectVotiveContact(warded,b,scene,{onSuccess:{damage:2,damageKind:'kinetic'}},true);assert.equal(nextWard.report.remaining,m(warded).votive.capacity-2);validateMysticism(warded);
 assert.deepEqual(m(warded).personalVotives['porcelain-saint'],{ward:2});
 assert.deepEqual(m(mercy).personalVotives['porcelain-saint'],{succor:1});
 const strong=structuredClone(warded);strong.actors.b.living.health.hp=strong.actors.b.living.health.maxHp=100;
 const fresh=structuredClone(strong);delete m(fresh).personalVotives;
 const contact={onSuccess:{damage:20,damageKind:'kinetic'}};
 const plain=protectVotiveContact(fresh,b,scene,contact,true),mastered=protectVotiveContact(strong,b,scene,contact,true);
 assert.equal(plain.report.absorbed,10);assert.equal(mastered.report.absorbed,12);
 assert.equal(m(strong).votive.capacity,m(warded).votive.capacity);
 assert.equal(m(strong).personalVotives['porcelain-saint'].ward,3);
 const corrupt=structuredClone(strong);m(corrupt).personalVotives['porcelain-saint'].unapproved=1;
 assert.throws(()=>validateMysticism(corrupt),/invalid Mysticism actor/);
 // Renewal is another real rite, not a refresh of paid capacity.
 const renewed=structuredClone(warded);renewed.actors.b.location='temple';renewed.time=m(renewed).votive.until;
 if(m(renewed).domain.remaining>0&&m(renewed).domain.until>renewed.time)act(renewed,t('revoke-domain',{subject:a},'heaven'),g);
 if(m(renewed).manifestation.remaining>0&&m(renewed).manifestation.until>renewed.time)act(renewed,t('dismiss-manifestation'));
 fill(renewed);approve(renewed,'manifestation');act(renewed,t('manifest'));
 fill(renewed);approve(renewed,'sanctification');act(renewed,t('sanctify'));
 fill(renewed);approve(renewed,'domain');act(renewed,t('establish-domain'));
 while(m(renewed).charge<20)act(renewed,t('prepare-rite',{amount:3}));
 assert.equal(plan(renewed,renewed.targets['porcelain-saint']).reason,'mysticism-capability');
 approveMission(renewed,'votive','porcelain-saint');act(renewed,renewed.targets['porcelain-saint']);
 assert.equal(m(renewed).votive.absorbed,0);assert.equal(m(renewed).votive.status,'offered');
 assert.deepEqual(m(renewed).personalVotives['porcelain-saint'],{ward:2});
 act(renewed,accept,b);renewed.actors.b.location='road';renewed.actors.b.living.health.hp=renewed.actors.b.living.health.maxHp=100;
 assert.equal(protectVotiveContact(renewed,b,scene,contact,true).report.absorbed,12);
 assert.equal(mysticismView(renewed,a).mysticism.personalVotives[0].demonstrated.ward,3);validateMysticism(renewed);
 const expired=structuredClone(s);expired.time=m(expired).votive.until;assert.equal(protectVotiveContact(expired,b,scene,hit,true).report,undefined);
 const impossible={...hit,onSuccess:{...hit.onSuccess,damage:m(s).votive.capacity+10}};assert.equal(protectVotiveContact(s,b,scene,impossible,true).report,undefined);assert.equal(m(s).votive.status,'active');
 const minor={...hit,onSuccess:{damage:2,damageKind:'kinetic'}};assert.equal(protectVotiveContact(s,b,scene,minor,true).report,undefined);
 const saved=protectVotiveContact(s,b,scene,hit,true);assert.equal(saved.report.absorbed,3);assert.equal(saved.report.shattered,true);assert.equal(saved.plan.onSuccess.damage,9);
 const harm=applyPhysical(s.actors.b,saved.plan,true);assert.equal(harm.hp,1);assert.equal(harm.fatal,undefined);assert.equal(harm.injuryId,'votive-hit');assert.equal(m(s).votive.status,'spent');assert.equal(m(s).votive.absorbed,3);assert.equal(protectVotiveContact(s,b,scene,hit,true).report,undefined);validateMysticism(s);
});
