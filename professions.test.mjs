import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture as fixture,resolve,validate,view,nextNpcTurn} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {decode} from './cloud-adapter.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';
const setup=()=>{
 const s=fixture();s.actors.a.living=ordinaryHuman('Worker');s.economy={balances:{a:10,guild:100},professions:{smith:{skills:['temper'],qualifications:['license'],levels:[{cp:0,title:'Apprentice'},{cp:4,title:'Journeyman'}]},alchemy:{skills:['distill'],qualifications:['permit'],levels:[{cp:0,title:'Novice'},{cp:10,title:'Practitioner'}]}}};
 const job=(kind,extra={})=>({location:'yard',progress:0,profession:{kind,profession:'smith',minimumCP:0,cost:1,seconds:5,dc:1,cp:4,uses:3,requiresSkills:[],requiresQualifications:[],wage:0,fee:0,employer:'guild',reputation:1,...extra}});
 s.targets.learn=job('apprentice',{skill:'temper'});s.targets.exam=job('qualify',{minimumCP:4,requiresSkills:['temper'],qualification:'license',cp:0,fee:2});s.targets.job=job('work',{requiresQualifications:['license'],requiresSkills:['temper'],wage:8});return s;
};
const q=(s,intent,targetId,actorId='a')=>({requestId:`${actorId}-${s.revision}-${intent}`,campaignId:s.campaignId,expectedRevision:s.revision,actorId,intent,targetId,rulesVersion:s.rulesVersion});
const act=(s,intent,targetId,actor='a',principal='player')=>resolve(s,q(s,intent,targetId,actor),principal);
const reject=(s,intent,targetId,reason)=>{const o=act(s,intent,targetId);assert.equal(o.result.reason,reason);assert.equal(o.state,s);};
const trained=s=>act(s,'apprentice','learn').state;
const qualified=s=>act(trained(s),'qualify','exam').state;
test('apprenticeship, competence, qualification and paid work form a persistent trajectory',()=>{
 let s=setup();reject(s,'work','job','professional-capability');reject(s,'qualify','exam','professional-capability');s=trained(s);assert.equal(view(s,'a','player').career[0].title,'Journeyman');reject(s,'work','job','professional-capability');s=act(s,'qualify','exam').state;assert.equal(s.economy.balances.a,8);reject(s,'qualify','exam','already-qualified');const req=q(s,'work','job'),o=resolve(s,req,'player');assert.equal(o.result.occupation.coinDelta,8);assert.equal(o.state.economy.balances.guild,94);assert.equal(o.state.economy.balances.a,16);assert.equal(o.state.actors.a.career.smith.cp,8);assert.equal(o.state.actors.a.career.smith.reputation,3);assert.equal(o.state.time,15);assert.equal(o.state.actors.a.mana,97);const n=decode(JSON.stringify(o.state),'disposable');assert.deepEqual(resolve(n,req,'player'),{state:n,result:o.result});assert.equal(n.targets.job.profession.uses,2);
});
test('CP and profession titles alone cannot grant occupational skills or licenses',()=>{const s=setup();s.actors.a.career={smith:{cp:100,skills:[],qualifications:[],reputation:0}};reject(s,'qualify','exam','professional-capability');reject(s,'work','job','professional-capability');});
test('profession progression is separate and definitions determine titles',()=>{let s=trained(setup());s.targets.alchemy=structuredClone(s.targets.learn);Object.assign(s.targets.alchemy.profession,{profession:'alchemy',skill:'distill',cp:3});s=act(s,'apprentice','alchemy').state;const c=view(s,'a','player').career;assert.equal(c.find(x=>x.profession==='smith').title,'Journeyman');assert.equal(c.find(x=>x.profession==='alchemy').title,'Novice');assert.equal(c.find(x=>x.profession==='alchemy').nextCP,10);});
test('finite payroll, exam fees and work slots are checked before action',()=>{const s=qualified(setup());s.economy.balances.guild=7;reject(s,'work','job','funds');s.economy.balances.guild=100;s.targets.job.profession.uses=0;reject(s,'work','job','job-unavailable');const p=trained(setup());p.economy.balances.a=1;reject(p,'qualify','exam','funds');});
test('failed exam consumes fee and time but grants no credential or CP',()=>{const s=trained(setup());s.actors.a.attribute=10;s.actors.a.proficiency=0;s.targets.exam.profession.dc=20;const o=act(s,'qualify','exam');assert.equal(o.result.success,false);assert.equal(o.state.economy.balances.a,8);assert.equal(o.state.actors.a.career.smith.qualifications.length,0);assert.equal(o.state.actors.a.career.smith.cp,4);assert.equal(o.state.time,10);});
test('impossible or incapacitated professional actions cannot spend funds or time',()=>{const s=qualified(setup());s.targets.job.profession.dc=100;reject(s,'work','job','capability');s.actors.a.living.health.hp=0;reject(s,'work','job','incapacitated');});
test('physical professional requirements and unrelated intents are enforced',()=>{const s=qualified(setup());s.targets.job.physical={requires:['grip']};s.actors.a.living.health.injuries=[{id:'wound',site:'arm',description:'fracture',blocks:['grip']}];reject(s,'work','job','physical-capability');reject(s,'practice','job','unsupported');reject(s,'work','stone','unsupported');});
test('NPC independently accepts a known paid job using shared funds and availability',()=>{const s=qualified(setup());s.actors.b={...structuredClone(s.actors.a),controller:'world',knowledge:['notice'],agency:{personality:{ambition:50,diligence:80,caution:20,compassion:50,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:10,nextAt:0}}};s.economy.balances.b=0;s.targets.job.opportunity={intent:'work',motive:'duty',priority:30,knowledge:'notice',opensAt:0,closesAt:100,uses:1};const request=nextNpcTurn(s,'world');assert.equal(request.actorId,'b');const o=resolve(s,request,'world');assert.equal(o.result.npcAction.intent,'work');assert.equal(o.state.economy.balances.b,8);assert.equal(o.state.targets.job.opportunity.uses,0);assert.equal(o.state.actors.b.agency.memory[0].intent,'work');assert.deepEqual(o.state.actors.a,s.actors.a);assert.equal(nextNpcTurn(o.state,'world'),null);});
test('career projections do not expose employer accounts or other actor careers',()=>{const s=qualified(setup());const v=view(s,'a','player');assert.equal(v.coins,8);assert.equal(v.economy,undefined);v.career[0].skills.push('fake');assert.deepEqual(s.actors.a.career.smith.skills,['temper']);assert.throws(()=>view(s,'a','other'),/unauthorized/);});
test('invalid definitions, credentials, wages and account balances rejected',()=>{const s=setup();s.economy.professions.smith.levels[1].cp=0;assert.throws(()=>validate(s),/profession definition/);s.economy.professions.smith.levels[1].cp=4;s.targets.exam.profession.wage=1;assert.throws(()=>validate(s),/qualification wage/);s.targets.exam.profession.wage=0;s.economy.balances.a=-1;assert.throws(()=>validate(s),/balance/);s.economy.balances.a=10;s.actors.a.career={smith:{cp:0,skills:[],qualifications:['fake'],reputation:0}};assert.throws(()=>validate(s),/career record/);});
test('reputation opens trusted work independently of level and qualification',()=>{let s=qualified(setup());s.targets.job.profession.minimumReputation=3;reject(s,'work','job','professional-reputation');s=act(s,'apprentice','learn').state;assert.equal(act(s,'work','job').result.status,'committed');});
test('treatment can require a specific independently earned medical credential',()=>{let s=setup();s.economy.professions.medicine={skills:['diagnosis'],qualifications:['healer'],levels:[{cp:0,title:'Student'}]};s.targets.med=structuredClone(s.targets.exam);Object.assign(s.targets.med.profession,{profession:'medicine',qualification:'healer',requiresSkills:[],minimumCP:0});s.targets.aid={location:'yard',progress:0,healthCare:{kind:'treat',hp:10,cost:0,seconds:5,uses:1,credential:{profession:'medicine',qualification:'healer'}}};s.actors.a.living.health.hp=50;reject(s,'treat','aid','professional-capability');s=act(s,'qualify','med').state;assert.equal(act(s,'treat','aid').state.actors.a.living.health.hp,60);});
test('unqualified provider cannot solicit NPC medical consent for a credentialed procedure',()=>{const s=setup();s.actors.b={...structuredClone(s.actors.a),controller:'world',agency:{personality:{ambition:50,diligence:50,caution:0,compassion:50,sociability:50},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};s.actors.b.living.health.hp=50;s.targets.aid={location:'yard',progress:0,healthCare:{kind:'treat',patient:'b',hp:10,cost:0,seconds:5,uses:1,consentWindow:10,consentSeconds:1,credential:{profession:'smith',qualification:'license'}}};reject(s,'request-care','aid','professional-capability');s.targets.aid.healthCare.credential.qualification='fake';assert.throws(()=>validate(s),/credential requirement/);});

test('capability recognition can advance with zero CP only after demonstrated skills and formal credentials',()=>{
 let s=setup();
 s.economy.professions.smith.levels=[{cp:0,title:'Learner'},{cp:0,title:'Metalworker',recognition:{mastery:{temper:13}}},{cp:0,title:'Certified temperer',recognition:{mastery:{temper:16},qualifications:['license']}}];
 Object.assign(s.targets.learn.profession,{cp:0,development:{skills:['temper'],challenge:13}});
 Object.assign(s.targets.exam.profession,{minimumCP:0,minimumMastery:{temper:13}});
 Object.assign(s.targets.job.profession,{cp:0,development:{skills:['temper'],challenge:16}});
 validate(s);reject(s,'qualify','exam','professional-capability');
 let r=act(s,'apprentice','learn');assert.equal(r.result.status,'committed');s=r.state;
 assert.deepEqual(r.result.occupation.mastery,{temper:{before:10,after:13,experience:{earned:30,used:30,available:0}}});
 assert.equal(view(s,'a','player').career[0].title,'Metalworker');
 assert.deepEqual(view(s,'a','player').career[0].nextRecognition,{mastery:{temper:16},qualifications:['license']});
 s=act(s,'apprentice','learn').state;assert.equal(s.actors.a.career.smith.mastery.temper,13);
 s=act(s,'qualify','exam').state;assert.equal(view(s,'a','player').career[0].title,'Metalworker');
 const request=q(s,'work','job');r=resolve(s,request,'player');s=r.state;
 assert.equal(s.actors.a.career.smith.cp,0);assert.equal(view(s,'a','player').career[0].title,'Certified temperer');assert.equal(s.actors.a.career.smith.mastery.temper,16);
 assert.deepEqual(resolve(s,request,'player').result,r.result);validate(s);
 s=act(s,'work','job').state;assert.equal(s.actors.a.career.smith.mastery.temper,16);
});
test('career points cannot substitute for demonstrated mastery and skilled tasks cannot teach undeclared skills',()=>{
 const s=setup();s.actors.a.career={smith:{cp:999,skills:['temper'],qualifications:[],reputation:0}};
 s.economy.professions.smith.levels[1].recognition={mastery:{temper:20}};
 s.targets.exam.profession.minimumMastery={temper:20};validate(s);
 assert.equal(view(s,'a','player').career[0].title,'Apprentice');reject(s,'qualify','exam','professional-capability');
 s.economy.professions.smith.skills.push('casting');
 s.targets.learn.profession.development={skills:['casting'],challenge:30};validate(s);
 reject(s,'apprentice','learn','professional-capability');
 s.targets.learn.profession.development.challenge=101;assert.throws(()=>validate(s),/professional development/);
});
test('a failed professional task teaches only from a meaningful near miss and preserves existing costs',()=>{
 let s=qualified(setup());s.actors.a.attribute=10;s.actors.a.proficiency=0;
 Object.assign(s.targets.job.profession,{dc:20,development:{skills:['temper'],challenge:50}});
 let near,far;
 for(let seed=1;seed<=50&&(!near||!far);seed++){const x=structuredClone(s);x.rng=seed;const y=act(x,'work','job');if(y.result.status==='committed'&&!y.result.success){if(y.result.dc-y.result.total<=5)near??={x,y};else far??=y;}}
 assert.ok(near&&far);assert.equal(far.state.actors.a.career.smith.mastery,undefined);
 const r=near.y;assert.equal(r.state.actors.a.career.smith.mastery.temper,11);assert.equal(r.result.occupation.learningFromFailure,true);
 assert.deepEqual(r.result.occupation.mastery,{temper:{before:10,after:11,experience:{earned:10,used:10,available:0}}});
 assert.equal(r.result.occupation.coinDelta,0);assert.equal(r.result.occupation.cpDelta,0);assert.equal(r.state.time,s.time+5);assert.equal(r.state.actors.a.mana,s.actors.a.mana-1);validate(r.state);
 assert.deepEqual(resolve(r.state,q(near.x,'work','job'),'player'),r);
 const atBoundary=structuredClone(near.x);atBoundary.actors.a.career.smith.mastery={temper:19};const boundary=act(atBoundary,'work','job');assert.equal(boundary.result.success,false);assert.equal(boundary.state.actors.a.career.smith.mastery.temper,19);
 const impossible=structuredClone(s);impossible.targets.job.profession.dc=100;reject(impossible,'work','job','capability');
});

test('grouped potential changes demonstrated professional learning without granting skill, rank or free advancement',()=>{
 const make=profile=>{const s=setup();s.economy.professions.smith.skills.push('casting');s.economy.professions.smith.talent={temper:'metalwork',casting:'metalwork'};
 s.actors.a.living.development={ancestry:{lineages:[]},constitutions:[],potential:[{group:'artisan',disciplines:['metalwork','arcane'],profile}]};
 Object.assign(s.targets.learn.profession,{cp:0,development:{skills:['temper'],challenge:50}});
 validate(s);return s;};
 const baseline=make('F');delete baseline.economy.professions.smith.talent;
 for(const [s,want] of [[baseline,13],...Object.entries({F:3,E:4,D:6,C:9,B:13,A:18,S:25,SS:36}).map(([grade,rate])=>[make(grade),10+rate])]){
  reject(s,'work','job','professional-capability');
  const r=act(s,'apprentice','learn');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);validate(r.state);
  assert.equal(r.state.actors.a.career.smith.mastery.temper,want);assert.deepEqual(r.state.actors.a.career.smith.skills,['temper']);
  assert.equal(r.state.actors.a.career.smith.cp,0);assert.equal(view(r.state,'a','player').career[0].title,'Apprentice');
  assert.equal(view(r.state,'a','player').career[0].potential,undefined);
 }
 const invalid=make('A');invalid.actors.a.living.development.potential[0].profile='unknown';assert.throws(()=>validate(invalid),/professional potential profile/);
});
test('earned professional precision affects relevant paid work without substituting for credentials',()=>{
 const f=qualified(setup());f.economy.professions.smith.talent={temper:'metalwork'};
 f.actors.a.living.development={ancestry:{lineages:[]},constitutions:[],potential:[{group:'artisan',disciplines:['metalwork'],profile:'F'}]};
 f.actors.a.career.smith.mastery={temper:70};f.actors.a.attribute=10;f.actors.a.proficiency=0;
 f.targets.job.profession.dc=20;f.rng=1;
 const ss=structuredClone(f);ss.actors.a.living.development.potential[0].profile='SS';
 const novice=structuredClone(ss);delete novice.actors.a.career.smith.mastery;
 const denied=structuredClone(ss);denied.actors.a.career.smith.qualifications=[];reject(denied,'work','job','professional-capability');
 const [a,b,c]=[f,ss,novice].map(s=>{validate(s);return act(s,'work','job');});
 for(const o of [a,b,c]){assert.equal(o.result.status,'committed');validate(o.state);assert.equal(o.result.elapsed,a.result.elapsed);assert.equal(o.result.manaDelta,a.result.manaDelta);}
 assert.equal(b.result.roll,a.result.roll);assert.equal(b.result.total,a.result.total+6);
 assert.equal(c.result.total,a.result.total);assert.deepEqual(resolve(b.state,q(ss,'work','job'),'player'),b);
});
test('talented apprenticeship remains bounded by demonstrated challenge',()=>{
 let s=setup();s.economy.professions.smith.talent={temper:'craft'};
 s.actors.a.living.development={ancestry:{lineages:[]},constitutions:[],potential:[{group:'crafts',disciplines:['craft'],profile:'SS'}]};
 Object.assign(s.targets.learn.profession,{cp:0,development:{skills:['temper'],challenge:12}});
 s=trained(s);assert.equal(s.actors.a.career.smith.mastery.temper,12);
 s=trained(s);assert.equal(s.actors.a.career.smith.mastery.temper,12);validate(s);
});


test('independent livelihood advances from known apprenticeship to credential and paid skilled employment',()=>{
 let s=setup();
 s.actors.b={...structuredClone(s.actors.a),controller:'world',knowledge:['notice'],agency:{personality:{ambition:75,diligence:80,caution:20,compassion:30,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},livelihood:{coinReserve:5,stock:{},opportunities:{learn:'notice',exam:'notice',job:'notice'}}}};
 s.economy.balances.b=7;
 validate(s);
 const routine=lockedGameplayOperation(s,q(s,'apprentice','learn'),'player',{repeat:3,maxSeconds:300,worldTurns:1});
 assert.equal(routine.result.activity.stop,'changed-circumstances');assert.equal(routine.result.activity.completed,1);assert.equal(routine.state.revision,s.revision+1);assert.equal(routine.state.time,s.time+5);assert.deepEqual(routine.state.actors.b,s.actors.b);assert.equal(nextNpcTurn(routine.state,'world').actorId,'b');
 const turn=expected=>{s.time=Math.max(s.time,s.actors.b.agency.routine.nextAt);const request=nextNpcTurn(s,'world');assert.ok(request);const out=resolve(s,request,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.npcAction.targetId,expected,JSON.stringify(out.result));assert.equal(out.result.success,true);validate(out.state);s=out.state;return out.result;};
 turn('learn');assert.deepEqual(s.actors.b.career.smith.skills,['temper']);assert.equal(s.actors.b.career.smith.cp,4);
 turn('exam');assert.deepEqual(s.actors.b.career.smith.qualifications,['license']);assert.equal(s.economy.balances.b,5);
 // Ordinary livelihood work responds to the actual reserve, not a
 // mandatory background wage. A legitimate local expenditure opens work.
 s.economy.balances.b=4;s.economy.balances.guild++;
 turn('job');assert.equal(s.economy.balances.b,12);assert.equal(s.actors.b.career.smith.cp,8);assert.equal(s.economy.balances.guild,95);
 s.time=s.actors.b.agency.routine.nextAt;assert.equal(nextNpcTurn(s,'world'),null);
 assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});


test('voluntary mentorship gates actual apprenticeship without awarding unearned qualifications or power',()=>{
 let s=setup();s.world={gm:'gm',entities:{guild:{kind:'guild',name:'Smiths Guild',summary:'Local training',links:[],revision:0}},facts:{'fact-lesson':{entityId:'guild',kind:'fact',text:'A master offers supervised tempering.',discovery:'narrative',revision:0}}};
 s.actors.a.knowledge.push('fact-lesson');s.actors.a.attribute=50;
 s.actors.master={controller:'world',location:'yard',mana:100,attribute:50,proficiency:2,knowledge:['fact-lesson'],living:ordinaryHuman('Master'),career:{smith:{cp:20,skills:['temper'],qualifications:['license'],reputation:5,mastery:{temper:60}}},agency:{personality:{ambition:30,diligence:80,caution:20,compassion:70,sociability:60},relationships:{a:{trust:60,respect:20,affection:0,fear:0,resentment:0,loyalty:0,dependence:0,compatibility:0}},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
 s.economy.balances.master=0;s.targets.greetMaster={location:'yard',progress:0,social:{npc:'master',kind:'greet',seconds:2}};
 Object.assign(s.targets.learn.profession,{fee:3,mentor:{actor:'master',fact:'fact-lesson',mastery:{temper:50},qualification:'license'},development:{skills:['temper'],challenge:30}});
 const talk=(s,purpose,extra)=>resolve(s,{...q(s,'interact','greetMaster'),inputs:{purpose,utterance:'May we discuss my training?',...extra}},'player');
 reject(s,'apprentice','learn','mentorship-consent');
 const hostile=structuredClone(s);hostile.actors.master.agency.relationships.a.trust=-50;
 assert.equal(talk(hostile,'request-mentorship',{target:'learn'}).result.social.outcome,'declined');
 const contextual={...q(hostile,'interact','greetMaster'),inputs:{purpose:'request-mentorship',utterance:'Will you supervise my lesson?',target:'learn',npcDecision:true}};assert.equal(resolve(hostile,contextual,'gm').result.social.mentorship.kind,'accepted');assert.equal(resolve(hostile,contextual,'player').result.reason,'unauthorized');
 const unqualified=structuredClone(s);unqualified.actors.master.career.smith.mastery.temper=20;assert.equal(talk(unqualified,'request-mentorship',{target:'learn'}).result.reason,'mentorship-capability');
 const consent=talk(s,'request-mentorship',{target:'learn'});assert.equal(consent.result.status,'committed',JSON.stringify(consent.result));const agreement=consent.result.social.mentorship.id;
 assert.deepEqual(consent.state.economy,s.economy);assert.equal(consent.state.actors.a.career,undefined);s=consent.state;
 assert.equal(view(s,'a','player').mentorships[0].status,'active');
 const withdrawn=talk(s,'withdraw-mentorship',{agreement});assert.equal(withdrawn.result.social.mentorship.kind,'withdrawn');reject(withdrawn.state,'apprentice','learn','mentorship-consent');
 const absent=structuredClone(s);absent.actors.master.location='away';reject(absent,'apprentice','learn','mentorship-capability');
 const expired=structuredClone(s);expired.time=consent.result.social.mentorship.until;reject(expired,'apprentice','learn','mentorship-consent');
 const poor=structuredClone(s);poor.economy.balances.a=2;reject(poor,'apprentice','learn','funds');
 const req=q(s,'apprentice','learn'),learned=resolve(s,req,'player');
 const routine=lockedGameplayOperation(s,req,'player',{repeat:5,worldTurns:0});assert.equal(routine.result.activity.completed,1);assert.equal(routine.result.activity.stop,'mentorship-completed');assert.equal(routine.state.economy.balances.a,7);assert.equal(routine.state.actors.a.career.smith.mastery.temper,13);assert.deepEqual(lockedGameplayOperation(routine.state,req,'player',{repeat:5,worldTurns:0}),routine);assert.equal(learned.result.status,'committed',JSON.stringify(learned.result));assert.equal(learned.result.success,true);assert.equal(learned.result.occupation.mentorship,agreement);assert.equal(learned.state.actors.a.career.smith.mastery.temper,13);assert.equal(learned.state.economy.balances.a,7);assert.equal(learned.state.economy.balances.guild,103);assert.deepEqual(learned.state.actors.a.career.smith.qualifications,[]);assert.equal(view(learned.state,'a','player').mentorships[0].status,'completed');reject(learned.state,'apprentice','learn','mentorship-consent');assert.deepEqual(resolve(learned.state,req,'player'),learned);
 const examined=act(learned.state,'qualify','exam');assert.equal(examined.result.status,'committed');assert.equal(examined.result.occupation.qualification,'license');const worked=act(examined.state,'work','job');assert.equal(worked.result.occupation.coinDelta,8);assert.equal(worked.state.economy.balances.a,13);validate(worked.state);
});

test('ordinary successful professional learning establishes one persistent private potential per shared family',()=>{
 let s=setup();s.economy.professions.smith.skills.push('casting');s.economy.professions.smith.talent={temper:'metalwork',casting:'metalwork'};
 Object.assign(s.targets.learn.profession,{cp:0,development:{skills:['temper'],challenge:90}});
 s.targets.castLesson=structuredClone(s.targets.learn);Object.assign(s.targets.castLesson.profession,{skill:'casting',development:{skills:['casting'],challenge:90}});
 s.targets.badLesson=structuredClone(s.targets.learn);s.targets.badLesson.profession.dc=1000;
 const before=structuredClone(s);reject(s,'apprentice','badLesson','capability');assert.deepEqual(s,before);
 const req=q(s,'apprentice','learn'),r=resolve(s,req,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);s=r.state;
 const groups=s.actors.a.living.development.potential;assert.equal(groups.length,1);assert.deepEqual(groups[0].disciplines,['metalwork']);
 const rate={F:3,E:4,D:6,C:9,B:13,A:18,S:25,SS:36}[groups[0].profile];assert.equal(s.actors.a.career.smith.mastery.temper,10+rate);
 assert.deepEqual(resolve(s,req,'player'),r);assert.equal(view(s,'a','player').career[0].potential,undefined);
 const next=act(s,'apprentice','castLesson');assert.equal(next.result.success,true);assert.deepEqual(next.state.actors.a.living.development.potential,groups);assert.equal(next.state.actors.a.career.smith.mastery.casting,10+rate);validate(next.state);
 const failed=structuredClone(before);failed.actors.a.attribute=10;failed.actors.a.proficiency=0;failed.targets.learn.profession.dc=20;failed.rng=0;
 const miss=act(failed,'apprentice','learn');assert.equal(miss.result.status,'committed');assert.equal(miss.result.success,false);assert.equal(miss.state.actors.a.living.development,undefined);
});


test('professional local knowledge is an independent capability prerequisite, not an ancestry or credential shortcut',async()=>{
 let s=qualified(setup());const {emptyWorld}=await import('./world-registry.mjs');s.world=emptyWorld('gm');
 const inputs={entities:{customs:{kind:'community',name:'Local workshop community',summary:'Shared workshop customs',links:[]}},facts:{'fact-customs':{entityId:'customs',kind:'fact',discovery:'narrative',text:'The local workshops keep a shared inspection record.'}},targets:{notice:{location:'yard',progress:0,context:{publicNotice:true,description:'Read the local workshop customs',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:[],successFacts:['fact-customs']}},communityWork:{...structuredClone(s.targets.job),progress:0,profession:{...s.targets.job.profession,uses:1,requiresKnowledge:['fact-customs']}}}};
 const r=resolve(s,{requestId:'community-register',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs},'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;
 reject(s,'work','communityWork','professional-knowledge');
 const bad=structuredClone(s);bad.targets.communityWork.profession.requiresKnowledge=['missing'];assert.throws(()=>validate(bad),/professional knowledge/);
 s=act(s,'attempt','notice').state;assert.ok(s.actors.a.knowledge.includes('fact-customs'));
 const before=s.economy.balances.a,out=act(s,'work','communityWork');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.occupation.coinDelta,8);assert.equal(out.state.economy.balances.a,before+8);reject(out.state,'work','communityWork','job-unavailable');validate(out.state);
});


test('exceptional mastery is demonstrated before a cultural epithet can be established or learned',()=>{
 let s=qualified(setup());s.actors.a.attribute=100;s.actors.a.career.smith.mastery={temper:100};
 s.world={gm:'gm',entities:{guild:{kind:'guild',name:'Smiths Guild',summary:'Local artisans',links:[],revision:0}},facts:{}};
 const witness=(name,location)=>({controller:'world',location,mana:100,attribute:50,proficiency:2,knowledge:[],living:ordinaryHuman(name),agency:{personality:{ambition:30,diligence:80,caution:20,compassion:70,sociability:60},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}});
 const register=(state,inputs)=>resolve(state,{requestId:'author-'+state.revision,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,intent:'gm-register',inputs},'gm');
 const reveal=(state,actorId,facts)=>resolve(state,{requestId:'reveal-'+state.revision,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,intent:'gm-reveal',inputs:{actorId,facts}},'gm');
 const feat='fact-unbroken-edge',title='fact-hammer-of-dawn';
 const definition=register(s,{actors:{observer:witness('Observer','yard'),distant:witness('Distant artisan','elsewhere')},entities:{work:{kind:'achievement',name:'Unbroken Edge',summary:'An exceptional feat of tempering',links:[{kind:'actor',id:'a'},{kind:'target',id:'feat'}]}},facts:{[feat]:{entityId:'work',kind:'fact',text:'The artisan has demonstrated exceptional tempering.',discovery:'resolved',skillAttainment:{actor:'a',target:'feat',profession:'smith',skill:'temper',witnesses:['observer','distant']}}},targets:{feat:{location:'yard',progress:0,context:{actorId:'a',description:'Temper a flawless edge under exceptional conditions',dc:20,cost:3,seconds:60,uses:1,requiresKnowledge:[],successFacts:[feat]}}}});
 assert.equal(definition.result.status,'committed',JSON.stringify(definition.result));s=definition.state;
 const recognition={facts:{[title]:{entityId:'work',kind:'fact',text:'The Smiths Guild knows the artisan as Hammer of Dawn.',discovery:'narrative',epithet:{attainment:feat,title:'Hammer of Dawn',community:'guild',recognizer:'observer'}}}};
 assert.equal(register(s,recognition).result.status,'rejected');
 assert.equal(reveal(s,'a',[feat]).result.status,'rejected');assert.equal(view(s,'a','player').skillAttainments,undefined);
 const novice=structuredClone(s);novice.actors.a.career.smith.mastery.temper=99;reject(novice,'attempt','feat','skill-mastery');
 let miss;
 for(let seed=1;seed<=50&&!miss;seed++){
  const failed=structuredClone(s);failed.actors.a.attribute=10;failed.actors.a.proficiency=0;failed.rng=seed;
  const out=act(failed,'attempt','feat');if(out.result.status==='committed'&&out.result.success===false)miss=out;
 }
 assert.ok(miss,'a feasible exceptional attempt can fail');assert.equal(view(miss.state,'a','player').skillAttainments,undefined);
 assert.equal(register(miss.state,recognition).result.status,'rejected');
 const request=q(s,'attempt','feat'),done=resolve(s,request,'player');assert.equal(done.result.status,'committed',JSON.stringify(done.result));assert.equal(done.result.success,true);s=done.state;validate(s);
 assert.deepEqual(done.result.discovery.skillAttainment,{fact:feat,actor:'a',target:'feat',witnesses:['observer']});
 assert.equal(s.actors.a.career.smith.mastery.temper,100);
 assert.equal(s.actors.observer.knowledge.includes(feat),true);assert.equal(s.actors.distant.knowledge.includes(feat),false);
 assert.deepEqual(view(s,'a','player').skillAttainments,[{fact:feat,skill:'temper',profession:'smith'}]);assert.equal(view(s,'a','player').skillEpithets,undefined);
 assert.deepEqual(resolve(s,request,'player'),done);
 const unknown=structuredClone(recognition);unknown.facts[title].epithet.recognizer='distant';assert.equal(register(s,unknown).result.status,'rejected');
 const self=structuredClone(recognition);self.facts[title].epithet.recognizer='a';assert.equal(register(s,self).result.status,'rejected');
 const named=register(s,recognition);assert.equal(named.result.status,'committed',JSON.stringify(named.result));s=named.state;
 assert.equal(view(s,'a','player').skillEpithets,undefined);
 const informed=reveal(s,'a',[title]);assert.equal(informed.result.status,'committed',JSON.stringify(informed.result));s=informed.state;
 assert.deepEqual(view(s,'a','player').skillEpithets,[{fact:title,actor:'a',skill:'temper',title:'Hammer of Dawn',community:'Smiths Guild'}]);
 assert.equal(s.actors.distant.knowledge.includes(title),false);assert.deepEqual(s.actors.observer.agency.relationships,{});
 assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});

// Known principles are starting knowledge, not pre-seeded practical proof.
// All three distinct applications must be performed through the resolver.
function variedLearning(s){
 s.world??={gm:'gm',entities:{},facts:{}};
 s.world.entities['skill-principles']={kind:'knowledge',name:'Tempering principles',summary:'Distinct practical methods',links:[],revision:s.revision};
 for(const [i,text] of ['Controlled heat gradients','Differential hardening','Stress and fracture analysis'].entries()){
  const fact='fact-method-'+i,target='method-'+i;
  s.world.facts[fact]={entityId:'skill-principles',kind:'fact',text,discovery:'narrative',revision:s.revision};
  s.actors.a.knowledge.push(fact);
  s.targets[target]=structuredClone(s.targets.learn);s.targets[target].progress=0;
  Object.assign(s.targets[target].profession,{uses:90,requiresKnowledge:[fact],development:{skills:['temper'],challenge:100,method:fact},cp:0});
 }
 return s;
}
test('named conventional degrees use earned competence and gate actual work and recognition',()=>{
 let s=qualified(setup());s.actors.a.attribute=100;
 const career=()=>view(s,'a','player').career[0],skill=()=>career().skillDegrees.temper;
 assert.equal(skill().name,'Beginner');assert.equal(skill().mastery,10);
 s.targets.job.profession.minimumMastery={temper:'Competent'};
 reject(s,'work','job','professional-capability');
 s.targets.learn.profession.uses=30;
 Object.assign(s.targets.learn.profession,{development:{skills:['temper'],challenge:30},cp:0});
 let crossed=[];
 for(let i=0;i<10;i++){
  const out=act(s,'apprentice','learn');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);s=out.state;
  if(out.result.occupation.skillDegrees?.temper)crossed.push(out.result.occupation.skillDegrees.temper.after);
 }
 assert.deepEqual(crossed,['Apprentice','Competent']);assert.equal(skill().mastery,30);assert.equal(skill().name,'Competent');
 const job=act(s,'work','job');assert.equal(job.result.status,'committed');assert.equal(job.result.success,true);s=job.state;
 // A mastered easy task does not manufacture advancement.
 assert.equal(skill().mastery,30);
 s.economy.professions.smith.levels.push({cp:4,title:'Guild master',recognition:{mastery:{temper:'Pinnacle'}}});
 assert.equal(career().title,'Journeyman');
 const invalid=structuredClone(s);invalid.targets.job.profession.minimumMastery.temper='Sword Saint';assert.throws(()=>validate(invalid),/professional mastery requirement/);
 for(const [minimum,name] of [[10,'Beginner'],[20,'Apprentice'],[30,'Competent'],[40,'Proficient'],[50,'Advanced'],[65,'Expert'],[80,'Master'],[90,'Grandmaster'],[100,'Pinnacle']]){
  const x=structuredClone(s);x.actors.a.career.smith.mastery.temper=minimum;
  assert.equal(view(x,'a','player').career[0].skillDegrees.temper.name,name);
 }
 s.targets.learn.profession.development.challenge=100;s.targets.learn.profession.uses=180;s.actors.a.mana=250;variedLearning(s);
 for(const k of ['method-0','method-1','method-2'])s.targets[k].profession.uses=180;
 for(let i=0;i<180;i++){const out=act(s,'apprentice','method-'+i%3);assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);s=out.state;}
 assert.equal(skill().name,'Pinnacle');assert.equal(skill().mastery,100);assert.equal(skill().next,null);assert.equal(career().title,'Guild master');
 assert.equal(view(s,'a','player').skillAttainments,undefined);validate(s);assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});

test('exceptional potential accelerates learning without skipping high degrees or earning Pinnacle in three applications',()=>{
 const make=profile=>{const s=qualified(setup());s.actors.a.attribute=100;s.actors.a.mana=250;s.economy.professions.smith.talent={temper:'metalwork'};
 s.actors.a.living.development={ancestry:{lineages:[]},constitutions:[],potential:[{group:'artisan',disciplines:['metalwork'],profile}]};
 Object.assign(s.targets.learn.profession,{uses:90,development:{skills:['temper'],challenge:100},cp:0});return variedLearning(s);};
 function journey(profile){let s=make(profile),steps=0,observed=[];
 while((s.actors.a.career.smith.mastery?.temper??10)<100&&steps<200){const r=act(s,'apprentice','method-'+steps%3);assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);s=r.state;steps++;observed.push(s.actors.a.career.smith.mastery.temper);}
 validate(s);assert.equal(observed.at(-1),100);assert.equal(view(s,'a','player').skillAttainments,undefined);return {steps,observed};}
 const exceptional=journey('SS'),ordinary=journey('F');
 assert.ok(exceptional.steps>3&&exceptional.steps<ordinary.steps);
 for(const boundary of [50,65,80,90,100])assert.ok(exceptional.observed.includes(boundary));
 assert.equal(exceptional.observed[0],46);
 const limit=make('SS');limit.actors.a.career.smith.mastery={temper:95};limit.targets.learn.profession.development.challenge=90;
 const plateau=act(limit,'apprentice','learn');assert.equal(plateau.state.actors.a.career.smith.mastery.temper,95);
});

test('training accumulates experience without a fixed variety gate or an automatic degree',()=>{
 let s=qualified(setup());s.actors.a.attribute=100;s.actors.a.mana=100;s.actors.a.career.smith.mastery={temper:99};
 variedLearning(s);s.targets.routine=structuredClone(s.targets['method-0']);s.targets.routine.progress=0;
 Object.assign(s.targets.routine.profession,{seconds:3600,development:{skills:['temper'],challenge:90,method:'fact-method-0'}});
 const short=structuredClone(s);short.targets.routine.profession.seconds=5;
 const shortResult=act(short,'apprentice','routine'),longResult=act(s,'apprentice','routine');
 assert.equal(shortResult.result.success,true);assert.equal(longResult.result.success,true);
 assert.ok(longResult.state.actors.a.career.smith.masteryExperience.temper>shortResult.state.actors.a.career.smith.masteryExperience.temper);
 s=longResult.state;
 for(let i=0;i<15;i++){const r=act(s,'apprentice','routine');assert.equal(r.result.success,true);s=r.state;}
 assert.equal(s.actors.a.career.smith.mastery.temper,99);assert.equal(s.actors.a.career.smith.masteryExperience.temper,180);
 assert.equal(view(s,'a','player').career[0].skillDegrees.temper.experience.available,180);
 assert.equal(s.actors.a.career.smith.masteryApplications,undefined);
 const hidden=structuredClone(s);hidden.actors.a.knowledge=hidden.actors.a.knowledge.filter(k=>k!=='fact-method-1');reject(hidden,'apprentice','method-1','professional-knowledge');
 const bad=structuredClone(s);bad.targets['method-1'].profession.development.method='fact-method-0';assert.throws(()=>validate(bad),/professional development/);
 const tampered=structuredClone(s);tampered.actors.a.career.smith.masteryExperience.temper=2401;assert.throws(()=>validate(tampered),/professional skill experience/);
 let failed;for(let seed=1;seed<=50&&!failed;seed++){const x=structuredClone(s);x.rng=seed;x.actors.a.attribute=10;x.actors.a.proficiency=0;x.targets['method-0'].profession.dc=20;const r=act(x,'apprentice','method-0');if(r.result.status==='committed'&&!r.result.success&&r.result.dc-r.result.total<=5)failed=r;}
 assert.ok(failed);assert.equal(failed.state.actors.a.career.smith.mastery.temper,99);assert.equal(failed.state.actors.a.career.smith.masteryExperience.temper,180);
 const req=q(s,'apprentice','method-0'),success=resolve(s,req,'player');assert.equal(success.result.success,true);s=success.state;
 assert.equal(s.actors.a.career.smith.mastery.temper,100);assert.equal(s.actors.a.career.smith.masteryExperience,undefined);assert.equal(s.actors.a.career.smith.masteryApplications,undefined);assert.equal(view(s,'a','player').skillAttainments,undefined);
 assert.deepEqual(resolve(s,req,'player'),success);assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});


test('recurring paid work consumes actual finite slots and payroll across months',()=>{
 const s=qualified(setup()),month=30*86400,request=q(s,'work','job'),options={repeat:4,sequence:[{intent:'wait',targetId:'wait-period-'+month}],maxSeconds:4*(month+5),worldTurns:1};
 const r=lockedGameplayOperation(s,request,'player',options);assert.equal(r.result.activity.completed,6);assert.equal(r.result.activity.stop,'job-unavailable');assert.equal(r.result.activity.elapsed,3*(month+5));
 assert.equal(r.state.economy.balances.a,32);assert.equal(r.state.economy.balances.guild,78);assert.equal(r.state.targets.job.profession.uses,0);assert.equal(r.state.actors.a.career.smith.cp,16);assert.equal(r.result.activity.totals.rows.find(x=>x.label==='Coins').value,'+24');assert.equal(r.result.activity.totals.rows.find(x=>x.label==='smith · professional progress').value,'+12');
 assert.deepEqual(lockedGameplayOperation(r.state,request,'player',options),r);
});

test('contextual GM education respects actual skills, fees, authority and exact-once receipts',()=>{
 const s=setup();s.world={gm:'gm',entities:{},facts:{}};
 s.actors.b={...structuredClone(s.actors.a),controller:'world',agency:{personality:{ambition:10,diligence:25,caution:70,compassion:80,sociability:30},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};s.economy.balances.b=10;
 const lesson=q(s,'apprentice','learn','b'),exam=q(s,'qualify','exam','b');
 assert.equal(resolve(s,lesson,'player').result.reason,'unauthorized');assert.equal(resolve(s,lesson,'world').result.reason,'npc-autonomous');assert.equal(resolve(s,exam,'gm').result.reason,'professional-capability');
 assert.equal(resolve(s,q(s,'apprentice','learn'),'gm').result.reason,'unauthorized');
 const learned=resolve(s,lesson,'gm');assert.equal(learned.result.status,'committed',JSON.stringify(learned.result));assert.deepEqual(learned.state.actors.b.career.smith.skills,['temper']);assert.deepEqual(resolve(learned.state,lesson,'gm'),learned);
 const qualified=resolve(learned.state,q(learned.state,'qualify','exam','b'),'gm');assert.equal(qualified.result.occupation.qualification,'license');assert.equal(qualified.state.economy.balances.b,8);assert.equal(qualified.state.time,s.time+10);validate(qualified.state);
});

test('contextual private tutoring uses disclosed independent mentors, voluntary consent and actual personal fees',()=>{
 let s=setup();s.world={gm:'gm',entities:{guild:{kind:'guild',name:'Smiths Guild',summary:'Local training',links:[],revision:0},teacher:{kind:'person',name:'The itinerant smith',summary:'A private tutor.',links:[{kind:'actor',id:'master'}],revision:0}},facts:{'fact-lesson':{entityId:'guild',kind:'fact',text:'Tempering can be taught in a private lesson.',discovery:'narrative',revision:0},'fact-master':{entityId:'teacher',kind:'fact',text:'The itinerant smith is here.',discovery:'narrative',revision:0}}};
 s.actors.a.knowledge.push('fact-lesson');s.actors.a.attribute=50;
 s.actors.master={controller:'world',location:'yard',mana:100,attribute:50,proficiency:2,knowledge:['fact-lesson','fact-master'],living:ordinaryHuman('Master'),career:{smith:{cp:20,skills:['temper'],qualifications:['license'],reputation:5,mastery:{temper:60}}},agency:{personality:{ambition:30,diligence:80,caution:20,compassion:70,sociability:60},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
 s.economy.balances.master=0;
 Object.assign(s.targets.learn.profession,{employer:'master',fee:3,reputation:0,mentor:{actor:'master',fact:'fact-lesson',mastery:{temper:50},qualification:'license'},development:{skills:['temper'],challenge:30}});
 validate(s);assert.equal(view(s,'a','player').mentorshipOptions,undefined);
 s.actors.a.knowledge.push('fact-master');const before=structuredClone(s);
 const lesson=view(s,'a','player').mentorshipOptions.find(x=>x.targetId==='learn');assert.ok(lesson);assert.equal(lesson.name,'The itinerant smith');assert.ok(lesson.conversationTarget.startsWith('contextual-greet-'));assert.deepEqual(s,before);
 reject(s,'apprentice','learn','mentorship-consent');
 const request={...q(s,'interact',lesson.conversationTarget),inputs:{purpose:'request-mentorship',utterance:'Would you teach me tempering for three coins?',target:'learn'}};
 const refused=resolve(s,request,'player');assert.equal(refused.result.social.outcome,'declined');assert.equal(refused.state.economy.balances.master,0);
 const accepted=resolve(s,{...request,inputs:{...request.inputs,npcDecision:true}},'gm');assert.equal(accepted.result.status,'committed',JSON.stringify(accepted.result));assert.equal(accepted.result.social.mentorship.kind,'accepted');assert.deepEqual(accepted.state.economy,s.economy);
 s=accepted.state;const poor=structuredClone(s);poor.economy.balances.a=2;reject(poor,'apprentice','learn','funds');
 const req=q(s,'apprentice','learn'),learned=resolve(s,req,'player');assert.equal(learned.result.status,'committed',JSON.stringify(learned.result));assert.equal(learned.result.success,true);assert.equal(learned.state.economy.balances.a,7);assert.equal(learned.state.economy.balances.master,3);assert.equal(learned.state.economy.balances.guild,100);assert.equal(learned.state.actors.a.career.smith.reputation,0);assert.equal(view(learned.state,'a','player').mentorships[0].status,'completed');assert.deepEqual(resolve(learned.state,req,'player'),learned);validate(learned.state);
 const invalid=structuredClone(before);invalid.targets.learn.profession.wage=1;assert.throws(()=>validate(invalid),/invalid professional target/);
});
