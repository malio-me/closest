import {test} from 'node:test';
import assert from 'node:assert/strict';
import {registerPatronage,validatePatronage,preparePatronage,applyPatronage,advancePatronage,awardPatronage,incomeRate,patronageView,patronageGoals} from './patronage.mjs';
import {prepareProfession,applyProfession,validateProfessions} from './professions.mjs';
const g='god',h='rival',a='child',b='elder',o='other',DAY=86400;
const actor=(location,knowledge=['house-fact','shrine-fact'])=>({location,knowledge,mana:100,living:{health:{hp:10,maxHp:10}}});
const t=(kind,patron=g,location='village',extra={},seconds=3)=>({location,progress:0,patronage:{kind,patron,seconds,...extra}});
const offer=t('offer-patronage',g,'heaven'),recognise=t('recognise-patronage'),faith=t('profess-faith'),renounce=t('renounce-faith'),fund=t('fund-shrine',g,'heaven',{site:'shrine'}),build=t('build-shrine',g,'village',{site:'shrine'},60),warn=t('offer-warning',g,'heaven',{site:'shrine',recipient:a,fact:'storm'}),receive=t('receive-warning',g,'village',{offer:'warn'}),decline=t('decline-warning',g,'village',{offer:'warn'}),revoke=t('revoke-warning',g,'heaven',{offer:'warn'}),end=t('end-patronage',g,'heaven');
function setup(refined=true){const s={time:0,revision:1,actors:{god:actor('heaven',['house-fact','shrine-fact','storm']),rival:actor('heaven',['house-fact']),ancestor:actor('village'),child:actor('village'),elder:actor('village'),other:actor('village')},divinities:{god:{origin:'postmortem',mortal:'ancestor',dp:0},rival:{origin:'traditional',dp:0}},divineFirmaments:{god:{proofs:['I','II','III'],deu:10000,domain:'hearth',satellite:'hill'},rival:{proofs:['I','II','III'],deu:10000}},divineDomains:{hearth:{location:'village'},hill:{location:'hill'}},families:{house:{organisation:'church'}},kinship:{ancestor:{houses:['house'],parents:[]},child:{houses:['house'],parents:['ancestor']},other:{houses:['house'],parents:[]}},organisations:{church:{roles:{leader:{permissions:['appoint','treasury']},member:{permissions:[]}},members:{elder:{role:'leader'},child:{role:'member'}}}},goods:{items:{stone:{kind:'material'}},stocks:{church:{stone:10}}},world:{facts:{'house-fact':{entityId:'church',kind:'fact'},'shrine-fact':{entityId:'shrine',kind:'fact'},storm:{entityId:'storm',kind:'fact'}}},mysticismSites:{shrine:{patron:g,location:'village',fact:'shrine-fact'}},targets:{offer,recognise,faith,renounce,fund,build,warn,receive,decline,revoke,end,feat:{progress:0,context:{actorId:a,uses:1}}}};registerPatronage(s,{patronages:{god:{organisation:'church',location:'village',fact:'house-fact',family:'house',...(refined?{refinement:true}:{})},rival:{organisation:'church',location:'village',fact:'house-fact'}},patronageShrines:{shrine:{patron:g,materials:{stone:4},labour:60}},patronageAchievements:{feat:{actor:a,shares:{god:500,rival:100}}}});validatePatronage(s);return s;}
const p=(s,x,who)=>preparePatronage(s,{actorId:who,targetId:Object.keys(s.targets).find(k=>s.targets[k]===x)},x);
function tick(s,seconds){const before=structuredClone(s);s.time+=seconds;s.revision++;advancePatronage(before,s);validatePatronage(s);return s;}
function act(s,x,who){validatePatronage(s);const q={actorId:who,targetId:Object.keys(s.targets).find(k=>s.targets[k]===x)},z=p(s,x,who);assert.equal(z.reason,undefined,JSON.stringify({x,who,z}));const before=structuredClone(s);s.time+=z.action.seconds;s.revision++;s.actors[who].mana-=z.action.cost;advancePatronage(before,s);const r=applyPatronage(s,q,z);validatePatronage(s);return r;}
function recognised(s=setup()){act(s,offer,g);act(s,recognise,b);return s;}
function funded(s=recognised()){act(s,faith,a);tick(s,DAY*30);act(s,fund,g);return s;}
function built(s=funded()){act(s,build,b);return s;}

const invest=(s,key,kind='fund-investment')=>s.targets[kind+'-'+key]=t(kind,g,kind==='fund-investment'?'heaven':'village',{investment:key},kind==='fund-investment'?3:s.patronageInvestments[key].labour);
function ready(){const s=built();tick(s,DAY*500);s.divineFirmaments.god.proofs.push('IV','V','VI');s.divineFirmaments.god.deu=100000;s.goods.stocks.church.stone=30;registerPatronage(s,{patronageInvestments:{hall:{patron:g,site:'shrine',kind:'legacy-hall',materials:{stone:6},labour:120},array:{patron:g,site:'shrine',kind:'array',materials:{stone:8},labour:180}}});validatePatronage(s);return s;}
test('refined shrine earns return only for living local voluntary believers and staffed site',()=>{const s=built();assert.equal(incomeRate(s,g).total,23);assert.deepEqual(incomeRate(s,g).investments,{shrine:1,array:0,hall:0,total:1});s.actors.elder.location='hill';assert.equal(incomeRate(s,g).total,22);s.actors.elder.location='village';s.actors.child.location='hill';assert.equal(incomeRate(s,g).total,22);s.actors.child.location='village';act(s,renounce,a);assert.equal(incomeRate(s,g).total,21);});
test('legacy hall funding and independent construction consumes DP DEU goods and labour, then supports real members',()=>{const s=ready(),dp=s.divinities.god.dp,deu=s.divineFirmaments.god.deu,stock=s.goods.stocks.church.stone;assert.ok(p(s,invest(s,'hall','build-investment'),b).reason);act(s,invest(s,'hall'),g);assert.equal(s.divinities.god.dp,dp-3000);assert.equal(s.divineFirmaments.god.deu,deu-8000);assert.equal(incomeRate(s,g).investments.hall,0);assert.ok(p(s,invest(s,'hall','build-investment'),a).reason);const before=s.time;act(s,invest(s,'hall','build-investment'),b);assert.equal(s.time,before+120);assert.equal(s.goods.stocks.church.stone,stock-6);assert.equal(incomeRate(s,g).investments.hall,2);assert.equal(s.patronageInvestments.hall.builder,b);assert.ok(p(s,invest(s,'hall'),g).reason);validatePatronage(JSON.parse(JSON.stringify(s)));});
test('array rewards genuine descendants and hall rewards eligible members; no coerced faith or double counts',()=>{const s=ready();act(s,invest(s,'hall'),g);act(s,invest(s,'hall','build-investment'),b);act(s,invest(s,'array'),g);act(s,invest(s,'array','build-investment'),b);assert.deepEqual(incomeRate(s,g).investments,{shrine:1,array:2,hall:2,total:5});assert.equal(s.patronageFaith.other,undefined);s.organisations.church.members.other={role:'member'};assert.equal(incomeRate(s,g).investments.hall,2);act(s,faith,o);assert.equal(incomeRate(s,g).investments.hall,4);assert.equal(incomeRate(s,g).investments.array,2);delete s.organisations.church.members.child;assert.equal(incomeRate(s,g).investments.hall,2);s.lifecycles={other:{death:{}}};assert.equal(incomeRate(s,g).investments.hall,0);});
test('investment return begins at next day and ends without refunds; no double credit or retroactive growth',()=>{const s=ready();act(s,invest(s,'hall'),g);tick(s,DAY-s.time%DAY-120);const dp=s.divinities.god.dp;act(s,invest(s,'hall','build-investment'),b);assert.equal(s.divinities.god.dp,dp+23);const after=s.divinities.god.dp;tick(s,DAY);assert.equal(s.divinities.god.dp,after+25);advancePatronage(structuredClone(s),s);assert.equal(s.divinities.god.dp,after+25);act(s,end,g);tick(s,DAY);assert.equal(s.divinities.god.dp,after+25);assert.equal(s.patronageInvestments.hall.status,'built');});
test('legacy law unchanged, refined flag and new hall cannot be forged at registration',()=>{const old=built(funded(recognised(setup(false))));assert.deepEqual(incomeRate(old,g),{lineage:1,territory:2,faith:1,total:22});assert.throws(()=>registerPatronage(old,{patronageInvestments:{hall:{patron:g,site:'shrine',kind:'legacy-hall',materials:{stone:1},labour:60,status:'built'}}}),/registration/);registerPatronage(old,{patronageInvestments:{hall:{patron:g,site:'shrine',kind:'legacy-hall',materials:{stone:1},labour:60}}});assert.throws(()=>validatePatronage(old),/legacy hall/);delete old.patronageInvestments.hall;old.patronages.god.refinement=false;assert.throws(()=>validatePatronage(old),/account/);});
test('no arbitrary yield for duplicate halls; bounded member service capacity',()=>{const s=ready();act(s,invest(s,'hall'),g);act(s,invest(s,'hall','build-investment'),b);for(let i=0;i<10;i++){const k='guest'+i;s.actors[k]=actor('village');s.organisations.church.members[k]={role:'member'};act(s,faith,k);}assert.equal(incomeRate(s,g).investments.hall,16);registerPatronage(s,{patronageInvestments:{duplicate:{patron:g,site:'shrine',kind:'legacy-hall',materials:{stone:1},labour:60}}});assert.throws(()=>validatePatronage(s),/legacy hall/);});

test('same-location duplicate shrines cannot multiply per-person income, and knowledge is required',()=>{
 const s=ready();act(s,invest(s,'hall'),g);act(s,invest(s,'hall','build-investment'),b);act(s,invest(s,'array'),g);act(s,invest(s,'array','build-investment'),b);
 s.mysticismSites.second={patron:g,location:'village',fact:'second-fact'};s.world.facts['second-fact']={entityId:'second',kind:'fact'};for(const who of [g,a,b])s.actors[who].knowledge.push('second-fact');
 registerPatronage(s,{patronageShrines:{second:{patron:g,materials:{stone:1},labour:60}},patronageInvestments:{secondhall:{patron:g,site:'second',kind:'legacy-hall',materials:{stone:1},labour:60},secondarray:{patron:g,site:'second',kind:'array',materials:{stone:1},labour:60}}});
 tick(s,DAY*500);const funding=s.targets.secondfund=t('fund-shrine',g,'heaven',{site:'second'}),building=s.targets.secondbuild=t('build-shrine',g,'village',{site:'second'},60);
 act(s,funding,g);act(s,building,b);act(s,invest(s,'secondhall'),g);act(s,invest(s,'secondhall','build-investment'),b);act(s,invest(s,'secondarray'),g);act(s,invest(s,'secondarray','build-investment'),b);
 assert.deepEqual(incomeRate(s,g).investments,{shrine:1,array:2,hall:2,total:5});
 s.actors.child.knowledge=s.actors.child.knowledge.filter(k=>k!=='shrine-fact'&&k!=='second-fact');assert.equal(incomeRate(s,g).investments.total,0);assert.equal(incomeRate(s,g).total,22);
});


test('optional ancestral strategy invests in living generations, with real mortal construction and bounded returns',()=>{
 const s=ready();s.patronages.god.strategy=true;
 const agency=(ambition,diligence,compassion)=>({personality:{ambition,diligence,compassion},relationships:{},goals:[]});
 s.actors.god.agency=agency(80,70,50);s.actors.elder.agency=agency(40,70,50);
 s.actors.grandchild=actor('village');s.kinship.grandchild={houses:['house'],parents:['child']};s.organisations.church.members.grandchild={role:'member'};
 s.actors.namesake=actor('village');s.kinship.namesake={houses:['house'],parents:[]};s.organisations.church.members.namesake={role:'member'};
 const fundHall=invest(s,'hall'),buildHall=invest(s,'hall','build-investment');
 const old=incomeRate(s,g);assert.equal(old.lineage,2);assert.equal(old.investments.hall,0);
 assert.equal(patronageGoals(s,g).find(x=>x.targetId==='fund-investment-hall')?.intent,'patronage');
 assert.equal(patronageGoals(s,b).some(x=>x.targetId==='build-investment-hall'),false);
 const dp=s.divinities.god.dp,deu=s.divineFirmaments.god.deu;
 act(s,fundHall,g);assert.equal(s.divinities.god.dp,dp-3000);assert.equal(s.divineFirmaments.god.deu,deu-8000);assert.equal(incomeRate(s,g).investments.hall,0);
 assert.ok(patronageGoals(s,b).some(x=>x.targetId==='build-investment-hall'));
 const stock=s.goods.stocks.church.stone;act(s,buildHall,b);assert.equal(s.goods.stocks.church.stone,stock-6);assert.equal(incomeRate(s,g).investments.hall,4);
 assert.equal(patronageGoals(s,b).some(x=>x.targetId==='build-investment-hall'),false);
 assert.equal(s.patronageFaith.grandchild,undefined);assert.equal(s.patronageFaith.namesake,undefined);
 const after=s.divinities.god.dp,rate=incomeRate(s,g).total;tick(s,DAY);assert.equal(s.divinities.god.dp,after+rate);
 s.actors.grandchild.location='hill';assert.equal(incomeRate(s,g).lineage,2);assert.equal(incomeRate(s,g).investments.hall,2);
 s.lifecycles={grandchild:{death:{}}};assert.equal(incomeRate(s,g).lineage,1);
 validatePatronage(JSON.parse(JSON.stringify(s)));
});

test('a funded and staffed ancestral hall opens real paid training to descendants and voluntary faithful members',()=>{
 const s=ready(),grandchild='grandchild',namesake='namesake';
 for(const who of [grandchild,namesake]){s.actors[who]=actor('village');s.organisations.church.members[who]={role:'member'};}
 s.kinship[grandchild]={houses:['house'],parents:[a]};s.kinship[namesake]={houses:['house'],parents:[]};
 s.economy={balances:{church:10,[grandchild]:0,[namesake]:0},professions:{scribe:{skills:['copying'],qualifications:[],levels:[{cp:0,title:'Learner'},{cp:2,title:'Scribe'}]}}};
 const lesson=s.targets.lesson={location:'village',progress:0,profession:{kind:'apprentice',profession:'scribe',minimumCP:0,cost:1,seconds:60,dc:1,cp:2,uses:1,requiresSkills:[],requiresQualifications:[],skill:'copying',wage:2,fee:0,employer:'church',reputation:1,legacyHall:'hall'}};
 const q={actorId:grandchild,targetId:'lesson',intent:'apprentice'},plan=who=>prepareProfession(s,s.actors[who],lesson,{...q,actorId:who});
 // Professional achievement credit belongs to demonstrated work/qualification,
 // not attendance at apprenticeship. Use a separate qualifying work below.
 validateProfessions(s);assert.equal(plan(grandchild).reason,'legacy-hall-access');
 act(s,invest(s,'hall'),g);assert.equal(plan(grandchild).reason,'legacy-hall-access');
 act(s,invest(s,'hall','build-investment'),b);assert.equal(plan(namesake).reason,'legacy-hall-access');
 s.actors.elder.location='hill';assert.equal(plan(grandchild).reason,'legacy-hall-access');s.actors.elder.location='village';
 const copy=structuredClone(s);copy.patronageFaith[namesake]=g;assert.equal(prepareProfession(copy,copy.actors[namesake],copy.targets.lesson,{...q,actorId:namesake}).reason,undefined);
 const forged=structuredClone(s);forged.targets.lesson.profession.legacyHall='array';assert.throws(()=>validateProfessions(forged),/legacy hall training/);
 const z=plan(grandchild);assert.equal(z.reason,undefined);assert.equal(s.actors[grandchild].career,undefined);
 const before=structuredClone(s);s.time+=z.action.seconds;s.revision++;s.actors[grandchild].mana-=z.action.cost;advancePatronage(before,s);
 const result=applyProfession(s,q,z,true);assert.equal(result.legacyHall,'hall');assert.equal(result.skill,'copying');assert.equal(s.actors[grandchild].career.scribe.cp,2);assert.equal(s.economy.balances[grandchild],2);assert.equal(s.economy.balances.church,8);
 assert.equal(s.patronageFaith[grandchild],undefined);assert.equal(plan(grandchild).reason,'job-unavailable');
 const work=s.targets.copy={location:'village',progress:0,profession:{...lesson.profession,kind:'work',uses:1,requiresSkills:['copying'],cp:2,wage:3}};delete work.profession.legacyHall;delete work.profession.skill;
 registerPatronage(s,{patronageAchievements:{copy:{actor:grandchild,shares:{god:200}}}});validateProfessions(s);validatePatronage(s);
 const job={actorId:grandchild,targetId:'copy',intent:'work'},prepared=prepareProfession(s,s.actors[grandchild],work,job);assert.equal(prepared.reason,undefined);
 const old=structuredClone(s),dp=s.divinities.god.dp;s.time+=prepared.action.seconds;s.revision++;s.actors[grandchild].mana-=prepared.action.cost;advancePatronage(old,s);
 const receipt=applyProfession(s,job,prepared,true);assert.equal(receipt.coinDelta,3);assert.deepEqual(awardPatronage(s,job,{success:true,occupation:receipt}),{god:200});assert.equal(s.divinities.god.dp,dp+200);assert.equal(awardPatronage(s,job,{success:true,occupation:receipt}),undefined);assert.equal(s.economy.balances.church,5);assert.equal(s.economy.balances[grandchild],5);
 validateProfessions(JSON.parse(JSON.stringify(s)));validatePatronage(JSON.parse(JSON.stringify(s)));
});
