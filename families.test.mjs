import {test} from 'node:test';
import {populationName,drawPopulation} from './population.mjs';
import assert from 'node:assert/strict';
import {currentFixture as fixture,resolve,validate,view,worldView,nextNpcTurn} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {decode} from './cloud-adapter.mjs';
import {prepare,reconcile} from './bridge.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';
const law={constitution:'ember',lineage:'ash',nativeLaw:'guided-practice-v1',parentExpression:'any',transmission:'certain'};
const trait=(expression='expressed',origin='inherited')=>({id:'ember',nativeLaw:law.nativeLaw,origin,...(origin==='inherited'?{lineage:'ash'}:{}),expression});
const developmental=c=>({ancestry:{lineages:['ash']},constitutions:[c],potential:[]});
const npc=name=>({controller:'world',location:'yard',mana:100,attribute:50,proficiency:2,knowledge:[],living:ordinaryHuman(name),agency:{personality:{ambition:50,diligence:50,caution:20,compassion:50,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}}});
const entity=name=>({kind:'house',name,summary:'Established genealogy',links:[]});
const fact=a=>({entityId:'ashhouse',text:`Known genealogy of ${a}`,kind:'fact',discovery:'narrative'});
const kin=(a,parents=[],extra={})=>({houses:['ashhouse'],parents,birthOrder:1,legitimacy:'recognized',fact:`fact-${a}`,...extra});
const gm=(s,inputs,intent='gm-register')=>({requestId:`gm-${s.revision}`,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent,inputs});
const author=(s,inputs)=>resolve(s,gm(s,inputs),'gm');
const reveal=(s,facts)=>resolve(s,gm(s,{actorId:'a',facts},'gm-reveal'),'gm');
const req=(s,intent,targetId,actorId='a')=>({requestId:`${actorId}-${s.revision}-${intent}`,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent,targetId,actorId});
const act=(s,intent,targetId)=>resolve(s,req(s,intent,targetId),'player');
function initial(){const s=fixture();s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Player');s.actors.a.attribute=50;return s;}
function definition(){const b=npc('Ancestor');b.living.development=developmental(trait());return {entities:{ashhouse:entity('Ash House')},actors:{b},facts:{'fact-a':fact('a'),'fact-b':fact('b')},families:{ashhouse:{law:[law]}},kinship:{a:kin('a',['b']),b:kin('b')},targets:{hall:{location:'yard',progress:0,kinshipAccess:{family:'ashhouse'}}}};}
function setup(d=definition()){const r=author(initial(),d);assert.equal(r.result.status,'committed',r.result.detail);return r.state;}
function addChild(s,a='c',parents=['b'],extra={}){return author(s,{actors:{[a]:npc(a)},facts:{[`fact-${a}`]:fact(a)},kinship:{[a]:kin(a,parents,extra)}});}
function turn(s,a,intent,targetId){s.actors[a].agency.goals=[{id:'goal',intent,targetId,motive:'duty',priority:50,repeat:false,done:false}];s.actors[a].agency.routine.nextAt=s.time;return resolve(s,req(s,'npc-turn',a,a),'world');}
test('new descendants inherit configured dormant traits while existing character power is unchanged',()=>{const s=setup(),o=addChild(s);assert.equal(o.result.status,'committed',o.result.detail);assert.deepEqual(o.state.actors.c.living.development.constitutions,[trait('dormant')]);assert.deepEqual(o.state.actors.c.living.development.ancestry.lineages,['ash']);assert.equal(o.state.actors.a.living.development,undefined);assert.equal(o.state.time,s.time);assert.equal(o.state.rng,s.rng);assert.equal(o.state.actors.b.living.development.constitutions[0].expression,'expressed');});
test('parent-first registration supports multiple generations and duplicate transmission grants once',()=>{const s=setup(),o=author(s,{actors:{d:npc('Grandchild'),c:npc('Child')},facts:{'fact-c':fact('c'),'fact-d':fact('d')},kinship:{d:kin('d',['c','b']),c:kin('c',['b'])}});assert.equal(o.result.status,'committed',o.result.detail);assert.deepEqual(o.state.actors.d.living.development.constitutions,[trait('dormant')]);assert.deepEqual(o.state.actors.c.living.development.constitutions,[trait('dormant')]);});
test('family-specific expression rule does not pass acquired or dormant traits when forbidden',()=>{for(const c of [trait('expressed','acquired'),trait('dormant')]){const d=definition();d.families.ashhouse.law=[{...law,parentExpression:'expressed'}];d.actors.b.living.development=developmental(c);const o=addChild(setup(d));assert.equal(o.result.status,'committed');assert.equal(o.state.actors.c.living.development,undefined);}});
test('caller cannot preseed a governed constitution instead of hereditary law',()=>{const s=setup(),c=npc('Child');c.living.development=developmental(trait());const o=author(s,{actors:{c},facts:{'fact-c':fact('c')},kinship:{c:kin('c',['b'])}});assert.equal(o.result.reason,'world-definition');assert.equal(o.state,s);assert.equal(s.actors.c,undefined);});
test('cyclic or unknown parents and duplicate genealogy roll back the whole registration',()=>{const s=setup();const o=author(s,{actors:{c:npc('C'),d:npc('D')},facts:{'fact-c':fact('c'),'fact-d':fact('d')},kinship:{c:kin('c',['d']),d:kin('d',['c'])}});assert.equal(o.result.reason,'world-definition');assert.equal(o.state,s);assert.equal(addChild(s,'c',['missing']).result.reason,'world-definition');assert.equal(author(s,{kinship:{a:kin('a')}}).result.reason,'world-definition');});
test('kinship projection follows actual known facts and never exposes hereditary traits',()=>{let s=setup();s=addChild(s).state;assert.deepEqual(view(s,'a','player').families,[]);s=reveal(s,['fact-a','fact-b']).state;const v=view(s,'a','player');assert.equal(v.families[0].name,'Ash House');assert.deepEqual(v.relatives.map(r=>r.id),['b']);assert.deepEqual(v.kinship.parents,['b']);assert.equal(v.relatives[0].development,undefined);assert.equal(worldView(s,'player','a').kinship,undefined);assert.equal(worldView(s,'gm').kinship.c.parents[0],'b');v.kinship.parents.push('fake');assert.deepEqual(s.kinship.a.parents,['b']);});
test('family-only activities enforce established affiliation before time or resources',()=>{const s=setup();assert.equal(act(s,'practice','hall').result.status,'committed');s.actors.c=npc('Outsider');s.actors.c.agency.goals=[{id:'visit',intent:'practice',targetId:'hall',motive:'growth',priority:50,repeat:false,done:false}];assert.equal(nextNpcTurn(s,'world'),null);const outside=structuredClone(s);outside.kinship.a.houses=[];const o=act(outside,'practice','hall');assert.equal(o.result.reason,'family-access');assert.equal(o.state,outside);});
test('hereditary traits are usable by native development only after awakening',()=>{let s=addChild(setup()).state;s.targets.proof={location:'yard',progress:0,nativeChallenge:{law:law.nativeLaw,kind:'demonstrate',discipline:'craft',capability:'precision',minimumCP:0,cost:0,seconds:3,dc:1}};s.targets.awake={location:'yard',progress:0,nativeChallenge:{...s.targets.proof.nativeChallenge,kind:'awaken',constitution:'ember'}};s.targets.special={location:'yard',progress:0,nativePractice:{law:law.nativeLaw,discipline:'craft',capability:'refine',minimumCP:0,baseCP:2,requiredConstitution:'ember'}};assert.equal(turn(s,'c','practice','special').result.reason,'no-feasible-goal');s=turn(s,'c','demonstrate','proof').state;s=turn(s,'c','awaken','awake').state;assert.equal(s.actors.c.living.development.constitutions[0].expression,'expressed');assert.equal(turn(s,'c','practice','special').result.status,'committed');});
function dynasty(vacancy=false){const d=definition();d.accounts=['ashhouse'];d.organisations={ashhouse:{entryRole:'member',open:true,roles:{member:{title:'Member',rank:0,permissions:[]},deputy:{title:'Deputy',rank:1,permissions:['appoint']},leader:{title:'Head',rank:2,permissions:['appoint','treasury']}},members:{b:{role:'leader'}},objectives:{}}};d.families.ashhouse.organisation='ashhouse';d.families.ashhouse.succession={legitimacy:['recognized'],descendantOf:'b',...(vacancy?{vacancy:'seniority'}:{})};const political=(kind,extra={})=>({location:'yard',progress:0,political:{org:'ashhouse',kind,cost:0,seconds:3,uses:2,...extra}});d.targets.join={location:'yard',progress:0,organisation:{id:'ashhouse',kind:'join',cost:0,seconds:1,uses:3}};d.targets.nominate=political('nominate-successor',{incoming:'a',fallback:'member'});d.targets.accept=political('accept-succession');d.targets.appoint={location:'yard',progress:0,organisation:{id:'ashhouse',kind:'appoint',subject:'a',role:'deputy',cost:0,seconds:1,uses:2}};if(vacancy){d.lifecycles={b:{ageSeconds:500},a:{ageSeconds:100}};d.facts['fact-vacancy']=fact('vacancy');d.targets.fatal={location:'yard',progress:0,physical:{onSuccess:{damage:100,fatal:true},onFailure:{damage:100,fatal:true}}};d.targets.claim=political('accept-succession',{vacancy:'b',knowledge:'fact-vacancy'});d.targets.claim.opportunity={intent:'accept-succession',motive:'duty',priority:50,knowledge:'fact-vacancy',opensAt:0,closesAt:10000,uses:2};d.targets.objective=political('set-objective',{objective:'maintain',description:'Maintain the family hall',required:2});}return act(setup(d),'join','join').state;}
test('family succession uses configured legitimacy and descent, then voluntary transfer',()=>{let s=dynasty();const excluded=structuredClone(s);excluded.kinship.a.legitimacy='disputed';assert.equal(turn(excluded,'b','nominate-successor','nominate').result.reason,'no-feasible-goal');assert.equal(turn(excluded,'b','appoint','appoint').result.reason,'no-feasible-goal');s=turn(s,'b','nominate-successor','nominate').state;const changed=structuredClone(s);changed.kinship.a.legitimacy='disputed';assert.equal(act(changed,'accept-succession','accept').result.reason,'succession-unavailable');const r=act(s,'accept-succession','accept');assert.equal(r.result.status,'committed');assert.equal(r.state.organisations.ashhouse.members.a.role,'leader');assert.equal(r.state.organisations.ashhouse.members.b.role,'member');assert.equal(r.state.economy.balances.ashhouse,0);});
test('new genealogy and inherited traits survive cloud transaction and exact replay',()=>{const s=setup(),request=gm(s,{actors:{c:npc('Child')},facts:{'fact-c':fact('c')},kinship:{c:kin('c',['b'])}}),p=prepare({revision:'provider-one',text:JSON.stringify(s)},request,'gm');assert.equal(p.kind,'write');const n=decode(p.after,'disposable');assert.deepEqual(reconcile({text:p.after},request,'gm'),resolve(s,request,'gm').result);assert.deepEqual(resolve(n,request,'gm').state,n);assert.equal(n.actors.c.living.development.constitutions.length,1);});
test('malformed hereditary rules, genealogy and succession references fail validation',()=>{const s=setup();s.families.ashhouse.law[0].transmission='random';assert.throws(()=>validate(s),/hereditary law/);s.families.ashhouse.law[0].transmission='certain';s.kinship.a.parents=['a'];assert.throws(()=>validate(s),/kinship/);s.kinship.a.parents=['b'];s.world.facts['fact-a'].kind='rumour';assert.throws(()=>validate(s),/kinship/);});

// Shared Supreme birth and probabilistic transmission, using the same GM transaction.
function birthSetup(chance){const d=structuredClone(definition());if(chance!==undefined){d.families.ashhouse.law[0].transmission='chance';d.families.ashhouse.law[0].chance=chance;}d.entities.region={kind:'region',name:'Ash Valley',summary:'Wide valley',links:[]};d.birthRegions={region:['yard','watch']};d.supremeInheritances={ember:{nativeLaw:law.nativeLaw,apparition:'A vast crimson phoenix of light rises across the valley.'}};d.actors.b.location='watch';d.actors.remote=npc('Distant witness');d.actors.remote.location='outside';d.lifecycles={b:{ageSeconds:900000},remote:{ageSeconds:900000}};return setup(d);}
const birthInput=()=>({actors:{c:npc('Newborn')},facts:{'fact-c':fact('c')},kinship:{c:kin('c',['b'])},lifecycles:{c:{ageSeconds:0}}});
test('Supreme birth immediately records a regional apparition without revealing identity or inheritance',()=>{const s=birthSetup(),request=gm(s,birthInput()),r=resolve(s,request,'gm');assert.equal(r.result.status,'committed',r.result.detail);const [k]=r.result.world.births;assert.equal(r.state.time,s.time);assert.deepEqual(r.state.supremeBirths[k],{child:'c',constitution:'ember',region:'region',time:s.time,revision:s.revision+1,witnesses:['a','b']});assert.equal(r.state.actors.c.living.development.constitutions[0].expression,'dormant');assert.deepEqual(worldView(r.state,'player','a').facts,[{id:k,entityId:'region',text:s.supremeInheritances.ember.apparition,kind:'fact',discovery:'narrative',revision:s.revision+1}]);assert.equal(worldView(r.state,'player','a').supremeBirths,undefined);assert.equal(worldView(r.state,'gm').supremeBirths[k].child,'c');assert.equal(r.state.actors.remote.knowledge.includes(k),false);assert.equal(r.state.actors.c.knowledge.includes(k),false);assert.deepEqual(resolve(r.state,request,'gm'),r);});
test('probabilistic inheritance draws once and triggers a birth apparition only on actual transmission',()=>{const lo=birthSetup(1),hi=birthSetup(9999);const a=author(lo,birthInput()),b=author(hi,birthInput());assert.equal(a.result.status,'committed');assert.equal(b.result.status,'committed');assert.equal(a.state.actors.c.living.development,undefined);assert.equal(a.state.supremeBirths,undefined);assert.equal(b.state.actors.c.living.development.constitutions.length,1);assert.equal(b.result.world.births.length,1);assert.notEqual(a.state.rng,lo.rng);assert.equal(a.state.rng,b.state.rng);assert.deepEqual(author(hi,birthInput()),b);});
test('two eligible parents with identical hereditary law make one transmission draw, not two',()=>{let s=birthSetup(9999);const p=npc('Second parent');p.living.development=developmental(trait());const r=author(s,{actors:{p},facts:{'fact-p':fact('p')},kinship:{p:kin('p')},lifecycles:{p:{ageSeconds:900000}}});assert.equal(r.result.status,'committed',r.result.detail);s=r.state;const inputs=birthInput();inputs.kinship.c.parents=['b','p'];const child=author(s,inputs),single=author(s,birthInput());assert.equal(child.result.status,'committed',child.result.detail);assert.equal(child.state.rng,single.state.rng);assert.equal(child.state.actors.c.living.development.constitutions.length,1);});
test('historical and acquired Supreme traits do not produce a new birth apparition',()=>{const s=birthSetup();const older=birthInput();older.lifecycles.c.ageSeconds=1000;const r=author(s,older);assert.equal(r.result.status,'committed',r.result.detail);assert.equal(r.state.supremeBirths,undefined);const c=npc('Acquired trait');c.living.development=developmental(trait('expressed','acquired'));const n=author(s,{actors:{c},lifecycles:{c:{ageSeconds:0}}});assert.equal(n.result.status,'committed',n.result.detail);assert.equal(n.state.supremeBirths,undefined);});
test('innate Supreme origin outside family transmission still causes apparition at birth',()=>{const s=birthSetup(),c=npc('Unrelated newborn');c.living.development=developmental(trait('dormant'));const r=author(s,{actors:{c},lifecycles:{c:{ageSeconds:0}}});assert.equal(r.result.status,'committed',r.result.detail);assert.equal(r.result.world.births.length,1);assert.equal(r.state.supremeBirths[r.result.world.births[0]].child,'c');});
test('missing region or lifecycle and malformed chance roll back atomically',()=>{const s=birthSetup(),input=birthInput();input.actors.c.location='outside';assert.equal(author(s,input).result.reason,'world-definition');assert.equal(s.actors.c,undefined);delete input.lifecycles;assert.equal(author(s,input).result.reason,'world-definition');const d=structuredClone(definition());d.families.ashhouse.law[0].transmission='chance';d.families.ashhouse.law[0].chance=10000;assert.equal(author(initial(),d).result.reason,'world-definition');const o=author(s,{birthRegions:{region:['outside']}});assert.equal(o.result.reason,'world-definition');});
test('birth observations and inheritance persist exactly once through the bridge',()=>{const s=birthSetup(9999),request=gm(s,birthInput()),p=prepare({revision:'one',text:JSON.stringify(s)},request,'gm');assert.equal(p.kind,'write');const n=decode(p.after,'disposable'),r=reconcile({text:p.after},request,'gm');assert.deepEqual(r,resolve(s,request,'gm').result);assert.deepEqual(resolve(n,request,'gm'),{state:n,result:r});n.supremeBirths[r.world.births[0]].child='remote';assert.throws(()=>validate(n),/Supreme birth event/);});

test('hereditary vacancy permits informed voluntary succession after unexpected death without transferring the personal estate',()=>{
 let s=dynasty(true);const child=addChild(s,'c',['b'],{birthOrder:2});assert.equal(child.result.status,'committed',JSON.stringify(child.result));s=child.state;
 s=turn(s,'c','join','join').state;s=turn(s,'b','practice','fatal').state;assert.equal(s.lifecycles.b.death.targetId,'fatal');assert.equal(s.organisations.ashhouse.members.b.role,'leader');
 assert.equal(act(s,'accept-succession','claim').result.reason,'succession-unavailable');
 let out=reveal(s,['fact-vacancy']);assert.equal(out.result.status,'committed',JSON.stringify(out.result));s=out.state;
 const revealC=resolve(s,gm(s,{actorId:'c',facts:['fact-vacancy']},'gm-reveal'),'gm');assert.equal(revealC.result.status,'committed');s=revealC.state;
 s.actors.c.agency.goals=[];s.actors.c.agency.politicalStrategy=true;s.actors.c.agency.routine.nextAt=s.time;assert.equal(nextNpcTurn(s,'world'),null);
 assert.equal(turn(structuredClone(s),'c','accept-succession','claim').result.reason,'no-feasible-goal');
 const tied=structuredClone(s);tied.kinship.c.birthOrder=1;assert.equal(act(tied,'accept-succession','claim').result.reason,'succession-unavailable');
 const nomination=structuredClone(s);nomination.politics={treaties:{},rivalries:[],nominations:{ashhouse:{outgoing:'b',incoming:'c',leadRole:'leader',oldRole:'member',fallback:'member',revision:1}}};assert.equal(act(nomination,'accept-succession','claim').result.reason,'succession-unavailable');
 // The senior heir may explicitly decline the vacant office; nobody
 // receives it until the next eligible relative independently accepts.
 const refusalTarget={...structuredClone(s.targets.claim),political:{...s.targets.claim.political,kind:'reject-succession'}};
 delete refusalTarget.opportunity;
 const registered=author(s,{targets:{declineVacancy:refusalTarget}});assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));
 let pending=registered.state;assert.equal(turn(structuredClone(pending),'c','reject-succession','declineVacancy').result.reason,'no-feasible-goal');
 const unknown=structuredClone(pending);unknown.actors.a.knowledge=[];assert.equal(act(unknown,'reject-succession','declineVacancy').result.reason,'succession-unavailable');
 const decline=req(pending,'reject-succession','declineVacancy'),declined=resolve(pending,decline,'player');assert.equal(declined.result.status,'committed',JSON.stringify(declined.result));assert.equal(declined.result.political.declined,'a');assert.equal(declined.result.political.predecessor,'b');
 assert.deepEqual(declined.state.organisations,pending.organisations);assert.deepEqual(declined.state.economy,pending.economy);
 assert.equal(act(declined.state,'accept-succession','claim').result.reason,'succession-unavailable');assert.equal(act(declined.state,'reject-succession','declineVacancy').result.reason,'succession-unavailable');
 assert.deepEqual(resolve(declined.state,decline,'player'),declined);
 pending=decode(JSON.stringify(declined.state),s.campaignId);const younger=nextNpcTurn(pending,'world');assert.equal(younger.actorId,'c');const successor=resolve(pending,younger,'world');assert.equal(successor.result.status,'committed',JSON.stringify(successor.result));assert.equal(successor.result.political.successor,'c');assert.equal(successor.state.organisations.ashhouse.members.c.role,'leader');validate(successor.state);
 // An unwilling younger heir may also refuse, leaving the office vacant.
 const unwilling=structuredClone(pending);unwilling.actors.c.agency.personality.ambition=0;unwilling.actors.c.agency.personality.diligence=0;unwilling.actors.c.agency.personality.caution=100;
 unwilling.targets.declineVacancy.opportunity={...unwilling.targets.claim.opportunity,intent:'reject-succession'};
 const no=resolve(unwilling,nextNpcTurn(unwilling,'world'),'world');assert.equal(no.result.status,'committed',JSON.stringify(no.result));assert.equal(no.result.political.declined,'c');assert.equal(no.state.organisations.ashhouse.members.b.role,'leader');assert.equal(nextNpcTurn(no.state,'world'),null);validate(no.state);
 const request=req(s,'accept-succession','claim'),r=resolve(s,request,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.political.predecessor,'b');assert.equal(r.state.organisations.ashhouse.members.a.role,'leader');assert.equal(r.state.organisations.ashhouse.members.b.role,'member');assert.equal(r.state.organisations.ashhouse.members.c.role,'member');assert.deepEqual(r.state.lifecycles.b,s.lifecycles.b);assert.deepEqual(r.state.economy,s.economy);assert.deepEqual(r.state.actors.a.living,s.actors.a.living);
 assert.deepEqual(resolve(r.state,request,'player'),r);assert.equal(act(r.state,'set-objective','objective').result.status,'committed');assert.deepEqual(decode(JSON.stringify(r.state),r.state.campaignId),r.state);
 // Separate branch: an ineligible elder leaves the younger member able to
 // choose the vacant office through normal independent political goals.
 const independent=structuredClone(s);independent.kinship.a.legitimacy='disputed';const npcRequest=nextNpcTurn(independent,'world');assert.equal(npcRequest.actorId,'c');const accepted=resolve(independent,npcRequest,'world');assert.equal(accepted.result.status,'committed',JSON.stringify(accepted.result));assert.equal(accepted.result.political.successor,'c');assert.equal(accepted.state.organisations.ashhouse.members.c.role,'leader');validate(accepted.state);
});


function householdFixture(){
 const d=definition();d.kinship.a.parents=[];d.kinship.a.houses=[];
 d.lifecycles={a:{ageSeconds:25*31536000},b:{ageSeconds:30*31536000}};
 d.accounts=['a','b'];d.targets.greet={location:'yard',progress:0,social:{npc:'b',kind:'greet',seconds:2}};
 d.actors.b.agency.personality={ambition:20,diligence:80,caution:20,compassion:80,sociability:70};
 d.actors.b.agency.relationships.a={trust:80,respect:20,affection:0,fear:0,resentment:0,loyalty:0,dependence:0,compatibility:0};
 d.actors.b.agency.shareable=['fact-b'];d.actors.b.knowledge=['fact-b'];
 let s=setup(d);s.economy.balances.b=20;s.economy.balances.a=1;return s;
}
const talk=(s,purpose,extra={})=>resolve(s,{...req(s,'interact','greet'),inputs:{purpose,utterance:'Let us discuss this.',...extra}},'player');
test('chosen household formation requires informed friendship, two explicit decisions, adult lifecycle and no blood or estate transfer',()=>{
 let s=householdFixture();assert.equal(talk(s,'offer-friendship').result.social.outcome,'declined');
 assert.equal(talk(s,'propose-household').result.social.outcome,'declined');
 let learned=talk(s,'ask',{topic:'fact-b'});assert.equal(learned.result.social.outcome,'shared');s=learned.state;
 const friend=talk(s,'offer-friendship');assert.equal(friend.result.status,'committed',JSON.stringify(friend.result));assert.equal(friend.result.social.bond.kind,'friendship');s=friend.state;
 const under=structuredClone(s);under.lifecycles.a.ageSeconds=10*31536000;assert.equal(talk(under,'propose-household').result.reason,'household-capability');
 const kin=structuredClone(s);kin.kinship.a.parents=['b'];assert.equal(talk(kin,'propose-household').result.reason,'household-capability');
 const offered=talk(s,'propose-household');assert.equal(offered.result.social.bond.kind,'proposed');const bond=offered.result.social.bond.id;s=offered.state;
 assert.equal(view(s,'a','player').personalBonds.find(x=>x.id===bond).status,'proposed');
 assert.equal(talk(s,'request-household-aid',{amount:5}).result.reason,'household-capability');
 const cold=structuredClone(s);cold.actors.b.agency.relationships.a.trust=-50;assert.equal(talk(cold,'confirm-household',{bond}).result.social.bond.kind,'cancelled');
 const due=offered.result.social.bond.until,wait={...req(s,'wait','wait-period-2592000'),requestId:'household-expiry'};
 const passage=lockedGameplayOperation(s,wait,'player',{maxSeconds:2592000,worldTurns:1});
 assert.equal(passage.result.activity.stop,'period-boundary');assert.equal(passage.state.time,due+1);assert.equal(view(passage.state,'a','player').personalBonds.find(x=>x.id===bond).status,'expired');
 assert.deepEqual(passage.state.economy,s.economy);validate(passage.state);
 const atDue=structuredClone(s);atDue.time=due;
 const next=lockedGameplayOperation(atDue,{...wait,requestId:'household-final-second'},'player',{maxSeconds:2592000,worldTurns:1});assert.equal(next.state.time,due+1);assert.equal(next.result.activity.stop,'period-boundary');
 const expired=structuredClone(s);expired.time=offered.result.social.bond.until+1;assert.equal(talk(expired,'confirm-household',{bond}).result.reason,'bond-unavailable');
 const request={...req(s,'interact','greet'),inputs:{purpose:'confirm-household',bond,utterance:'I agree to form our household.'}};
 const formed=resolve(s,request,'player');assert.equal(formed.result.status,'committed',JSON.stringify(formed.result));assert.equal(formed.result.social.bond.kind,'confirmed');
 assert.deepEqual(formed.state.kinship,s.kinship);assert.deepEqual(formed.state.families,s.families);assert.deepEqual(formed.state.economy,s.economy);assert.deepEqual(formed.state.actors.a.living,s.actors.a.living);
 assert.deepEqual(resolve(formed.state,request,'player'),formed);s=decode(JSON.stringify(formed.state),s.campaignId);
 assert.equal(view(s,'a','player').personalBonds.find(x=>x.id===bond).status,'active');
 const gift=talk(s,'request-household-aid',{amount:5});assert.equal(gift.result.social.support.amount,5);assert.equal(gift.state.economy.balances.a,6);assert.equal(gift.state.economy.balances.b,15);assert.equal(view(gift.state,'a','player').socialObligations,undefined);
 const poor=talk(gift.state,'request-household-aid',{amount:16});assert.equal(poor.result.social.outcome,'declined');assert.deepEqual(poor.state.economy,gift.state.economy);
 const separated=talk(gift.state,'leave-household',{bond});assert.equal(separated.result.social.bond.kind,'separated');assert.equal(talk(separated.state,'request-household-aid',{amount:1}).result.reason,'household-capability');
 assert.equal(talk(separated.state,'leave-household',{bond}).result.reason,'bond-unavailable');
 const hostile=structuredClone(gift.state);hostile.actors.b.agency.relationships.a.trust=-70;hostile.actors.b.agency.routine.nextAt=hostile.time;
 const q=nextNpcTurn(hostile,'world');assert.equal(q.actorId,'b');const exit=resolve(hostile,q,'world');assert.equal(exit.result.status,'committed',JSON.stringify(exit.result));assert.equal(exit.result.social.bond.kind,'separated');assert.equal(exit.result.social.dialogue.speaker,'b');assert.equal(exit.result.social.dialogue.reply,undefined);assert.deepEqual(exit.state.economy,hostile.economy);validate(exit.state);
});


test('local marriage customs and voluntary family planning connect to actual recorded hereditary birth without automatic assets',()=>{
 let s=householdFixture();
 s.world.entities.yard={kind:'settlement',name:'Ash village',summary:'A village',links:[],revision:s.revision};
 s.world.facts['fact-custom']={kind:'fact',entityId:'ashhouse',text:'Local vows at the village.',discovery:'narrative',revision:s.revision};
 s.families.ashhouse.marriage={fact:'fact-custom',location:'yard',fee:0};
 s.actors.a.knowledge.push('fact-custom','fact-a');s.actors.b.knowledge.push('fact-custom','fact-a');
 for(const [purpose,extra] of [['ask',{topic:'fact-b'}],['offer-friendship',{}],['propose-household',{}]]){
  const o=talk(s,purpose,extra);assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;
 }
 const id=view(s,'a','player').personalBonds.find(x=>x.kind==='proposed').id;
 s=talk(s,'confirm-household',{bond:id}).state;
 const unborn={location:'yard',count:1,birth:{parents:['a','b'],house:'ashhouse'}};
 assert.equal(resolve(s,gm(s,unborn,'gm-populate'),'gm').result.reason,'world-definition');
 const unknown=structuredClone(s);unknown.actors.a.knowledge=unknown.actors.a.knowledge.filter(x=>x!=='fact-custom');
 assert.equal(talk(unknown,'marry',{house:'ashhouse'}).result.reason,'family-custom');
 const paid=structuredClone(s);paid.families.ashhouse.organisation='ashhouse';paid.organisations={ashhouse:structuredClone(dynasty().organisations.ashhouse)};paid.economy.balances.ashhouse=0;paid.families.ashhouse.marriage.fee=3;
 assert.equal(talk(paid,'marry',{house:'ashhouse'}).result.reason,'marriage-funds');paid.economy.balances.a=5;
 const registered=talk(paid,'marry',{house:'ashhouse'});assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));assert.equal(registered.state.economy.balances.a,2);assert.equal(registered.state.economy.balances.ashhouse,3);assert.deepEqual(registered.state.organisations,paid.organisations);
 const married=talk(s,'marry',{house:'ashhouse'});assert.equal(married.result.status,'committed',JSON.stringify(married.result));assert.equal(married.result.social.marriage.fee,0);assert.deepEqual(married.state.kinship,s.kinship);assert.deepEqual(married.state.economy,s.economy);assert.deepEqual(married.state.lifecycles,s.lifecycles);
 s=married.state;assert.equal(view(s,'a','player').personalBonds.find(x=>x.id===id).marriage.house,'ashhouse');assert.equal(talk(s,'marry',{house:'ashhouse'}).result.reason,'family-custom');
 // A separate optional dynastic treaty uses actual marriage, genealogy
 // and existing bilateral institutional authority, not automatic alliance.
 const court=structuredClone(s),institution=structuredClone(dynasty().organisations.ashhouse);
 court.world.entities.otherhouse={kind:'house',name:'Other House',summary:'Independent house',links:[],revision:court.revision};
 court.organisations={ashhouse:institution,otherhouse:{...structuredClone(institution),members:{a:{role:'leader',joinedAt:1,standing:0}}}};
 court.families.ashhouse.organisation='ashhouse';court.families.otherhouse={law:[],organisation:'otherhouse'};court.kinship.a.houses=['otherhouse'];court.economy.balances.ashhouse=0;court.economy.balances.otherhouse=0;
 const proposal={location:'yard',progress:0,political:{org:'otherhouse',kind:'propose-treaty',other:'ashhouse',type:'alliance',terms:'Mutual training access',treaty:'dynastic-accord',dynasticPartner:'b',cost:0,seconds:2,uses:1}};
 const response=kind=>({location:'yard',progress:0,political:{org:'ashhouse',kind,treaty:'dynastic-accord',cost:0,seconds:2,uses:1}});
 const targets={dynasticOffer:proposal,dynasticRatify:response('ratify-treaty'),dynasticRefuse:response('reject-treaty'),dynasticEnd:response('end-treaty'),dynasticTraining:{location:'yard',progress:0,treatyAccess:{org:'otherhouse',treaty:'dynastic-accord'}}};
 const registeredTargets=author(court,{targets});assert.equal(registeredTargets.result.status,'committed',JSON.stringify(registeredTargets.result));const before=registeredTargets.state;
 assert.equal(act(before,'practice','dynasticTraining').result.reason,'treaty-access');
 const ended=talk(before,'leave-household',{bond:id}).state;assert.equal(act(ended,'propose-treaty','dynasticOffer').result.reason,'dynastic-basis');
 const offeredTreaty=act(before,'propose-treaty','dynasticOffer');assert.equal(offeredTreaty.result.status,'committed',JSON.stringify(offeredTreaty.result));assert.equal(offeredTreaty.state.politics.treaties['dynastic-accord'].household,id);assert.equal(act(offeredTreaty.state,'practice','dynasticTraining').result.reason,'treaty-access');
 const refusedTreaty=turn(structuredClone(offeredTreaty.state),'b','reject-treaty','dynasticRefuse');assert.equal(refusedTreaty.result.status,'committed');assert.equal(refusedTreaty.state.politics.treaties['dynastic-accord'].status,'rejected');
 const broken=talk(offeredTreaty.state,'leave-household',{bond:id}).state;assert.equal(turn(broken,'b','ratify-treaty','dynasticRatify').result.reason,'no-feasible-goal');
 const ratified=turn(structuredClone(offeredTreaty.state),'b','ratify-treaty','dynasticRatify');assert.equal(ratified.result.status,'committed',JSON.stringify(ratified.result));assert.equal(act(ratified.state,'practice','dynasticTraining').result.status,'committed');
 const postMarriage=talk(ratified.state,'leave-household',{bond:id}).state;assert.equal(postMarriage.politics.treaties['dynastic-accord'].status,'active');assert.equal(turn(postMarriage,'b','end-treaty','dynasticEnd').state.politics.treaties['dynastic-accord'].status,'ended');
 const cold=structuredClone(s);cold.actors.b.agency.relationships.a.trust=-50;assert.equal(talk(cold,'plan-family',{house:'ashhouse'}).result.social.outcome,'declined');
 const agreed=talk(s,'plan-family',{house:'ashhouse'});assert.equal(agreed.result.status,'committed',JSON.stringify(agreed.result));const plan=agreed.result.social.familyPlan.id;s=agreed.state;
 assert.equal(Object.keys(s.actors).length,2);assert.equal(view(s,'a','player').familyPlans[0].status,'agreed');
 const birth={...unborn,birth:{...unborn.birth,plan}};
 const withdrawn=talk(s,'withdraw-family-plan',{plan});assert.equal(withdrawn.result.social.familyPlan.kind,'withdrawn');assert.equal(resolve(withdrawn.state,gm(withdrawn.state,birth,'gm-populate'),'gm').result.reason,'world-definition');
 const separated=talk(s,'leave-household',{bond:id});assert.equal(resolve(separated.state,gm(separated.state,birth,'gm-populate'),'gm').result.reason,'world-definition');
 const renewed=talk(separated.state,'propose-household');const rejoined=talk(renewed.state,'confirm-household',{bond:renewed.result.social.bond.id});assert.equal(rejoined.result.status,'committed');assert.equal(view(rejoined.state,'a','player').familyPlans[0].status,'withdrawn');assert.equal(resolve(rejoined.state,gm(rejoined.state,birth,'gm-populate'),'gm').result.reason,'world-definition');
 const reluctant=structuredClone(s);reluctant.actors.b.agency.relationships.a.trust=15;reluctant.actors.b.agency.routine.nextAt=reluctant.time;
 const next=nextNpcTurn(reluctant,'world');assert.equal(next.actorId,'b');const revoked=resolve(reluctant,next,'world');assert.equal(revoked.result.status,'committed',JSON.stringify(revoked.result));assert.equal(revoked.result.social.familyPlan.kind,'withdrawn');assert.equal(revoked.result.social.dialogue.reply,undefined);assert.equal(view(revoked.state,'a','player').personalBonds.find(x=>x.id===id).status,'active');assert.equal(resolve(revoked.state,gm(revoked.state,birth,'gm-populate'),'gm').result.reason,'world-definition');
 const request=gm(s,birth,'gm-populate'),born=resolve(s,request,'gm');assert.equal(born.result.status,'committed',JSON.stringify(born.result));const child=born.result.world.population[0];
 assert.deepEqual(born.state.kinship[child].parents,['a','b']);assert.equal(born.state.actors[child].living.development.constitutions[0].expression,'dormant');assert.equal(born.state.lifecycles[child].ageSeconds,0);assert.equal(born.state.economy.balances[child],0);assert.equal(born.state.populationOrigins[child].plan,plan);assert.equal(view(born.state,'a','player').familyPlans[0].status,'recorded');assert.ok(view(born.state,'a','player').relatives.some(x=>x.id===child));
 assert.deepEqual(resolve(born.state,request,'gm'),born);assert.equal(resolve(born.state,gm(born.state,birth,'gm-populate'),'gm').result.reason,'world-definition');assert.deepEqual(decode(JSON.stringify(born.state),s.campaignId),born.state);
 // Actual parental provision after separation, no claim on the other
 // parent's purse or the child's power, and no ordinary newborn actions.
 const separatedBirth=talk(born.state,'leave-household',{bond:id}).state;
 assert.equal(view(separatedBirth,'a','player').familyDependents[0].child,child);
 assert.ok(!view(separatedBirth,'a','player').localConversation.some(x=>x.npcId===child));
 assert.equal(resolve(separatedBirth,req(separatedBirth,'interact','greet-'+child,child),'world').result.reason,'npc-autonomous');
 assert.equal(resolve(separatedBirth,req(separatedBirth,'npc-turn',child,child),'world').result.reason,'population-minor');
 assert.equal(act(separatedBirth,'interact','greet-'+child).result.reason,'population-minor');
 const olderChild=structuredClone(separatedBirth);olderChild.time+=5*31536000;assert.ok(view(olderChild,'a','player').localConversation.some(x=>x.npcId===child));assert.equal(act(olderChild,'interact','greet-'+child).result.status,'committed');assert.equal(resolve(olderChild,{...req(olderChild,'interact','greet-'+child),inputs:{purpose:'request-loan',utterance:'A loan?',amount:1,days:1}},'player').result.reason,'population-minor');
 // The same provision is available when the other parent is absent.
 const sole=structuredClone(separatedBirth);sole.actors.b.location='away';
 const targetId=view(sole,'a','player').familyDependents[0].supportTarget;assert.equal(targetId,'greet-'+child);
 const direct={...req(sole,'interact',targetId),inputs:{purpose:'support-child',child,amount:1,utterance:'I set this aside for my child.'}};
 const directGift=resolve(sole,direct,'player');assert.equal(directGift.result.status,'committed',JSON.stringify(directGift.result));assert.equal(directGift.result.social.support.to,child);assert.equal(directGift.result.social.dialogue,undefined);
 assert.deepEqual(directGift.state.actors[child].agency,sole.actors[child].agency);assert.equal(directGift.state.economy.balances[child],1);assert.equal(directGift.state.economy.balances.a,0);assert.equal(directGift.state.economy.balances.b,20);assert.deepEqual(resolve(directGift.state,direct,'player'),directGift);
 // Explicit recurring direct provision and waiting; funds and child age
 // remain governed by the family owner, without invented upkeep or consent.
 const funded=structuredClone(sole);funded.economy.balances.a=5;
 const provisionPlan={repeat:3,sequence:[{intent:'wait',targetId:'wait-60'}],maxSeconds:360,worldTurns:0};
 const routine=lockedGameplayOperation(funded,direct,'player',provisionPlan);assert.equal(routine.result.activity.completed,6);assert.equal(routine.state.economy.balances.a,2);assert.equal(routine.state.economy.balances[child],3);assert.equal(routine.result.activity.elapsed,360);assert.deepEqual(lockedGameplayOperation(routine.state,direct,'player',provisionPlan),routine);
 const later=structuredClone(funded);later.time=later.lifecycles[child].registeredAt+18*31536000-7200;
 const quiet={...req(later,'wait','wait-period-86400'),requestId:'child-majority'};
 const matured=lockedGameplayOperation(later,quiet,'player',{maxSeconds:86400,worldTurns:1});assert.equal(matured.result.activity.stop,'period-boundary');assert.equal(matured.result.activity.elapsed,7200);assert.equal(view(matured.state,'a','player').familyDependents,undefined);assert.equal(matured.state.economy.balances.a,5);
 const unknownChild=structuredClone(sole);unknownChild.actors.a.knowledge=unknownChild.actors.a.knowledge.filter(k=>k!==unknownChild.kinship[child].fact);assert.equal(resolve(unknownChild,direct,'player').result.reason,'family-dependent');
 const forgedParentage=structuredClone(sole);forgedParentage.kinship[child].parents=['b'];assert.throws(()=>resolve(forgedParentage,direct,'player'),/invalid population family plan/);
 // A genuinely unrelated dependent is created through the existing owner,
 // rather than corrupting the provenance of the earlier agreed birth.
 const otherBirth={location:'yard',count:1,birth:{parents:['b'],house:'ashhouse'}};
 const unrelated=resolve(separatedBirth,gm(separatedBirth,otherBirth,'gm-populate'),'gm');assert.equal(unrelated.result.status,'committed',JSON.stringify(unrelated.result));
 const other=unrelated.result.world.population[0],knownOther=reveal(unrelated.state,['fact-'+other+'-biography']);assert.equal(knownOther.result.status,'committed');
 const gift={...req(knownOther.state,'interact','greet-'+other),inputs:{purpose:'support-child',child:other,amount:1,utterance:'I want to give this child a coin.'}};
 assert.equal(resolve(knownOther.state,gift,'player').result.reason,'family-dependent');
 const contribution={...req(separatedBirth,'interact','greet'),inputs:{purpose:'support-child',child,amount:1,utterance:'Set aside this coin for our child.'}};
 const given=resolve(separatedBirth,contribution,'player');assert.equal(given.result.status,'committed',JSON.stringify(given.result));assert.equal(given.result.social.support.dependent,true);assert.equal(given.state.economy.balances.a,0);assert.equal(given.state.economy.balances[child],1);assert.equal(given.state.economy.balances.b,20);assert.deepEqual(resolve(given.state,contribution,'player'),given);
 const ready=structuredClone(given.state);ready.actors.b.agency.routine.nextAt=ready.time;
 const provision=resolve(ready,nextNpcTurn(ready,'world'),'world');assert.equal(provision.result.status,'committed',JSON.stringify(provision.result));assert.equal(provision.result.social.support.to,child);assert.equal(provision.state.economy.balances.b,15);assert.equal(provision.state.economy.balances[child],6);
 const grown=structuredClone(provision.state);grown.time+=18*31536000;
 assert.equal(view(grown,'a','player').familyDependents,undefined);assert.ok(view(grown,'a','player').localConversation.some(x=>x.npcId===child));assert.equal(talk(grown,'support-child',{child,amount:1}).result.reason,'family-dependent');
 const independent=act(grown,'interact','greet-'+child);assert.equal(independent.result.status,'committed',JSON.stringify(independent.result));assert.equal(independent.state.economy.balances[child],6);validate(independent.state);
});

// Actual world registration, existing genealogy and shared combat, without
// constructing the entire opening civilisation for a local hereditary law.
function wildKinFixture(generated=false,graphs=false,managed=false){
 const s=initial(),species=generated?'species-lanternhart':'species-thornstag',region='wood-region';
 const beast=name=>{const x=npc(name);x.living.origin='wildlife';x.wildlife={species,region,anatomy:['head','torso','legs','antlers'],aggressive:false,potential:'thornstag-versatile'};return x;};
 const parent=beast('Moonroot parent');parent.wildlife.heritage='moonroot-thornstag';parent.wildlife.potential='thornstag-moon';
 const ally=beast('Trusted herd member');ally.agency.relationships.parent={trust:30,respect:0,affection:0,fear:0,resentment:0,loyalty:0,dependence:0,compatibility:0};
 const entities=Object.fromEntries([['wood-realm','realm'],['wood-world','world'],[region,'region'],[species,'species'],['parent-record','person'],['ally-record','person']].map(([id,kind])=>[id,{kind,name:id,summary:'Established wildlife fixture',links:[]}]));
 const facts=Object.fromEntries(Object.keys(entities).map(id=>['fact-'+id,{entityId:id,text:id,kind:'fact',discovery:'narrative'}]));
 const scope=(kind,parent,extra={})=>({kind,...(parent?{parent}:{}),fact:'fact-wood-'+kind,resistance:1,...extra});
 const d={entities,facts,actors:{parent,ally},lifecycles:{parent:{ageSeconds:100000000},ally:{ageSeconds:100000000}},kinship:{parent:{houses:[],parents:[],birthOrder:1,legitimacy:'recognized',fact:'fact-parent-record'},ally:{houses:[],parents:[],birthOrder:1,legitimacy:'recognized',fact:'fact-ally-record'}},worldScopes:{'wood-realm':scope('realm'),'wood-world':scope('world','wood-realm'),[region]:scope('region','wood-world',{locations:['yard']})},wildSpecies:{[species]:{fact:'fact-'+species,family:'stag',fieldProfile:{niche:'grazer',social:'herd',hazards:{force:2,mobility:2,special:2,temperament:0,reach:1}}}},biospheres:{[region]:{capacity:20,populations:{[species]:5},abstract:true}},targets:{'attack-parent':{location:'yard',progress:0,context:{actorId:'a',description:'Strike the adult stag.',dc:1,cost:1,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'parent',damage:6,damageKind:'kinetic',repeatable:true,fatal:false}}}};
 if(generated){
  const heritage=species+'--ember',manifest=species+'--halo';
  for(const x of [parent,ally])delete x.wildlife.potential;
  parent.wildlife.heritage=heritage;
  d.wildSpecies[species].naturalAbility={name:'Lantern Pulse',damage:12,channel:'magical',cost:3,recovery:15,part:'antlers'};
  d.wildSpecies[species].heritages={[heritage]:{species,bloodline:'Ember Crown',constitution:'Living Lantern',talent:4,magical:30,hazards:{special:2},ability:{name:'Crown Flare',damage:26,channel:'magical',cost:7,recovery:25,part:'antlers'}}};
  d.wildSpecies[species].manifestations={[manifest]:{species,kind:'manifest',name:'Ember Halo',part:'antlers',proof:'lantern-focus',heritage,cost:9,seconds:5,recovery:5,duration:60,channel:'magical',attackBonus:11,resistance:45}};
  if(graphs){
   const key=x=>species+'--'+x, ability=(name,damage)=>({name,damage,channel:'magical',cost:3,recovery:10,part:'antlers'});
   const form=(name,proof,damage,parent)=>({species,name,proofs:[proof],hp:5,attack:1,minimumHp:20,cost:3,seconds:10,ability:ability(name+' Pulse',damage),...(parent?{parent:key(parent)}:{})});
   d.wildSpecies[species].evolutionForms={[key('bright')]:form('Bright Lanternhart','bright-proof',16),[key('crown')]:form('Crown Lanternhart','crown-proof',22,'bright'),[key('sun')]:form('Sun Lanternhart','sun-proof',30,'crown'),[key('shade')]:form('Shade Lanternhart','shade-proof',18)};
   d.wildSpecies[species].potentialGroups={[key('light')]:{species,forms:[key('bright')]},[key('shadow')]:{species,forms:[key('shade')]}};
   parent.wildlife.potential=key('light');ally.wildlife.potential=key('shadow');d.wildSpecies[species].heritages[heritage].aptitude=key('light');
   d.wildSpecies[species].manifestations[manifest].form=key('sun');
   for(const [k,x] of Object.entries(d.wildSpecies[species].evolutionForms)){
    const suffix=k.split('--')[1],tag={actor:'parent',form:k};
    d.targets['proof-'+suffix]={location:'yard',progress:0,biologicalTrial:tag,nativeChallenge:{kind:'demonstrate',law:'guided-practice-v1',discipline:'biology-'+k,capability:x.proofs[0],minimumCP:0,cost:2,seconds:5,dc:1},physical:{onFailure:{damage:1,damageKind:'environment'}}};
    d.targets['evolve-'+suffix]={location:'yard',progress:0,biologicalEvolution:tag,context:{actorId:'parent',description:'Transform the Lanternhart.',dc:1,cost:x.cost,seconds:x.seconds,uses:1,requiresKnowledge:[],successFacts:[]},physical:{onFailure:{damage:1,damageKind:'environment'}}};
   }
  }
  d.targets['lantern-focus']={location:'yard',progress:0,nativeChallenge:{kind:'demonstrate',law:'guided-practice-v1',discipline:'biology-'+species,capability:'lantern-focus',minimumCP:0,cost:2,seconds:5,dc:1}};
  d.targets['ember-halo']={location:'yard',progress:0,beastUtility:{actor:'parent',key:manifest},context:{actorId:'parent',description:'Ember Halo',dc:1,cost:9,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]}};
  d.targets['crown-flare']={location:'yard',progress:0,context:{actorId:'parent',description:'Crown Flare',dc:1,cost:7,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:26,damageKind:'magical',requires:['antlers'],naturalForm:'heritage-'+heritage,repeatable:true,fatal:false}};
 }
 if(managed){d.wildSpecies[species].breeding={nursery:'yard',minimumAge:1000,gestation:60,recovery:120};d.accounts=['a'];d.professions={'beast-training':{skills:['handling'],qualifications:[],levels:[{cp:0,title:'Handler'}]}};for(const id of ['parent','ally']){d.targets['greet-'+id]={location:'yard',progress:0,social:{kind:'greet',npc:id,seconds:3}};d.actors[id].agency.relationships.a={trust:85,respect:0,affection:0,fear:0,resentment:0,loyalty:0,dependence:0,compatibility:0};}}
 const r=author(s,d);assert.equal(r.result.status,'committed',JSON.stringify(r.result));return {s:r.state,beast,species,region};
}
test('recorded wildlife offspring inherits coherent heritage once through shared genealogy and population capacity',()=>{
 const {s,beast,species,region}=wildKinFixture();const child=beast('Newborn stag');
 const inputs={actors:{calf:child},entities:{calf:{kind:'person',name:'Calf',summary:'Newborn',links:[]}},facts:{'fact-calf':{entityId:'calf',text:'A recorded newborn.',kind:'fact',discovery:'narrative'}},kinship:{calf:{houses:[],parents:['parent'],birthOrder:1,legitimacy:'recognized',fact:'fact-calf'}},lifecycles:{calf:{ageSeconds:0}}};
 s.rng=2;const request=gm(s,inputs),r=resolve(s,request,'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));
 assert.equal(r.state.actors.calf.wildlife.heritage,'moonroot-thornstag');assert.equal(r.state.actors.calf.wildlife.potential,'thornstag-moon');assert.equal(r.state.biologicalForms?.calf,undefined);assert.equal(r.state.biospheres[region].populations[species],5);assert.deepEqual(resolve(r.state,request,'gm').state,r.state);
 const miss=structuredClone(s);miss.rng=1;const m=resolve(miss,gm(miss,inputs),'gm');assert.equal(m.result.status,'committed',JSON.stringify(m.result));assert.equal(m.state.actors.calf.wildlife.heritage,undefined);assert.equal(m.state.actors.calf.wildlife.potential,'thornstag-moon');
 const forged=structuredClone(inputs);forged.actors.calf.wildlife.heritage='moonroot-thornstag';assert.equal(author(s,forged).result.reason,'world-definition');
 const full=structuredClone(s);full.biospheres[region].populations[species]=2;assert.equal(author(full,inputs).result.reason,'world-definition');
});
test('ordinary beast offspring receives a coherent parental potential group rather than an authored favourable branch',()=>{
 const {s,beast,species,region}=wildKinFixture();
 // Distinct ordinary parental profiles; no exceptional bloodline to override.
 delete s.actors.parent.wildlife.heritage;s.actors.parent.wildlife.potential='thornstag-moon';s.actors.ally.wildlife.potential='thornstag-briar';
 validate(s);
 const newborn=beast('Newborn stag');newborn.wildlife.potential='thornstag-versatile';
 const inputs={actors:{calf:newborn},entities:{calf:{kind:'person',name:'Calf',summary:'Recorded newborn',links:[]}},facts:{'fact-calf':{entityId:'calf',text:'A recorded newborn.',kind:'fact',discovery:'narrative'}},kinship:{calf:{houses:[],parents:['parent','ally'],birthOrder:1,legitimacy:'recognized',fact:'fact-calf'}},lifecycles:{calf:{ageSeconds:0}}};
 const groups=new Set();
 for(const seed of [1,2]){
  const before=structuredClone(s);before.rng=seed;
  const q=gm(before,inputs),r=resolve(before,q,'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));
  const child=r.state.actors.calf;groups.add(child.wildlife.potential);
  assert.equal(child.wildlife.heritage,undefined);assert.equal(r.state.biologicalForms?.calf,undefined);
  assert.equal(r.state.biospheres[region].populations[species],5);assert.deepEqual(r.state.kinship.calf.parents,['parent','ally']);
  assert.deepEqual(resolve(r.state,q,'gm').state,r.state);validate(r.state);
 }
 assert.deepEqual([...groups].sort(),['thornstag-briar','thornstag-moon']);
});
test('a trusted local herd member witnesses real attack and independently uses an existing natural attack',()=>{
 const {s}=wildKinFixture();const r=act(s,'attempt','attack-parent');assert.equal(r.result.status,'committed',JSON.stringify(r.result));const n=r.state;
 assert.ok(n.actors.ally.agency.memory.some(m=>m.actorId==='a'&&m.outcome.startsWith('wildlife-witness-')));
 const turn=resolve(n,req(n,'npc-turn','ally','ally'),'world');assert.equal(turn.result.status,'committed',JSON.stringify(turn.result));assert.equal(turn.result.combat.kind,'strike');assert.equal(turn.result.evolvedAbility.name,'Briar Antler');assert.equal(turn.state.actors.ally.mana,n.actors.ally.mana-5);
 const cautious=structuredClone(n);cautious.actors.ally.living.health.hp=10;assert.equal(resolve(cautious,req(cautious,'npc-turn','ally','ally'),'world').result.reason,'no-feasible-goal');
 const unrelated=structuredClone(s);delete unrelated.actors.ally.agency.relationships.parent;const x=act(unrelated,'attempt','attack-parent');assert.equal(x.result.status,'committed');assert.equal(x.state.actors.ally.agency.memory.length,0);
});

import {prepareBeastUtility} from './beast-utility.mjs';
import {evolvedProtection,evolvedAttack} from './biological-evolution.mjs';
test('registered species owns a new inherited power and earned manifestation through existing genealogy and natural action owners',()=>{
 let {s,beast,species,region}=wildKinFixture(true);
 const heritage=species+'--ember',key=species+'--halo',a='parent';
 assert.equal(view(s,a,'world').beastPower.heritage.bloodline,'Ember Crown');
 assert.equal(view(s,'ally','world').beastPower.heritage,undefined);
 assert.equal(evolvedProtection(s,a,{onSuccess:{damage:20,damageKind:'magical'}},true).report.absorbed,6);
 assert.equal(prepareBeastUtility(s,{actorId:a,intent:'attempt'},s.targets['ember-halo']).reason,'biological-capability');
 function turn(targetId,intent){
  s.actors[a].agency.goals=[{id:'chosen',intent,targetId,motive:'growth',priority:100,repeat:false,done:false}];s.actors[a].agency.routine.nextAt=s.time;
  const q=req(s,'npc-turn',a,a),r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.npcAction.targetId,targetId);s=r.state;validate(s);assert.deepEqual(resolve(s,q,'world').result,r.result);return r.result;
 }
 assert.equal(turn('lantern-focus','demonstrate').success,true);assert.equal(prepareBeastUtility(s,{actorId:a,intent:'attempt'},s.targets['ember-halo']).reason,'beast-manifestation-unneeded');
 const strike=act(s,'attempt','attack-parent');assert.equal(strike.result.status,'committed');s=strike.state;
 const mana=s.actors[a].mana;const release=turn('ember-halo','attempt');assert.equal(release.evolvedAbility.form,key);assert.equal(s.actors[a].mana,mana-9);assert.equal(s.targets['ember-halo'].context.uses,1);assert.equal(view(s,a,'world').beastPower.manifestation.name,'Ember Halo');
 assert.equal(evolvedAttack(s,a,s.targets['crown-flare']),11);assert.equal(evolvedProtection(s,a,{onSuccess:{damage:20,damageKind:'magical'}},true).report.absorbed,9);
 s.time=s.evolvedAbilities[a].readyAt;assert.equal(turn('crown-flare','attempt').evolvedAbility.name,'Crown Flare');assert.equal(view(s,a,'world').beastPower.manifestation.name,'Ember Halo');
 s.time=release.evolvedAbility.until;assert.equal(view(s,a,'world').beastPower.manifestation,undefined);
 const newborn=beast('Newborn Lanternhart');delete newborn.wildlife.potential;s.rng=2;
 const q=gm(s,{actors:{calf:newborn},entities:{calf:{kind:'person',name:'Calf',summary:'Newborn',links:[]}},facts:{'fact-calf':{entityId:'calf',text:'A recorded newborn.',kind:'fact',discovery:'narrative'}},kinship:{calf:{houses:[],parents:[a],birthOrder:1,legitimacy:'recognized',fact:'fact-calf'}},lifecycles:{calf:{ageSeconds:0}}}),r=resolve(s,q,'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.state.actors.calf.wildlife.heritage,heritage);assert.equal(r.state.actors.calf.living.evidence,undefined);assert.equal(r.state.biospheres[region].populations[species],5);assert.deepEqual(resolve(r.state,q,'gm').result,r.result);
 const bad=structuredClone(r.state);bad.wildSpecies[species].manifestations[key].heritage='moonroot-thornstag';assert.throws(()=>validate(bad),/invalid (wild species|beast utility)/);
});


test('generated species supports coherent branching aptitude and a three-deep earned evolution lineage',()=>{
 let {s,species,region}=wildKinFixture(true,true),a='parent';const key=x=>species+'--'+x;
 assert.deepEqual(view(s,a,'world').biologicalPotential.possibleForms,[key('bright')]);
 const count=s.biospheres[region].populations[species],hp=s.actors[a].living.health.maxHp,mana=s.actors[a].mana;
 assert.equal(turn(s,a,'demonstrate','proof-shade').result.status,'rejected');assert.equal(turn(s,a,'demonstrate','proof-crown').result.status,'rejected');assert.equal(turn(s,a,'attempt','evolve-bright').result.status,'rejected');
 for(const name of ['bright','crown','sun']){
  const proof=turn(s,a,'demonstrate','proof-'+name);assert.equal(proof.result.status,'committed',JSON.stringify(proof.result));s=proof.state;
  const r=turn(s,a,'attempt','evolve-'+name);assert.equal(r.result.evolution?.form,key(name),JSON.stringify(r.result));s=r.state;validate(s);
 }
 assert.equal(s.actors[a].living.health.maxHp,hp+15);assert.equal(s.actors[a].mana,mana-15);assert.equal(s.biospheres[region].populations[species],count);assert.equal(s.biologicalForms[a].prior.prior.form,key('bright'));assert.equal(view(s,a,'world').biologicalForm.name,'Sun Lanternhart');assert.equal(view(s,a,'world').beastPower.ability.name,'Sun Lanternhart Pulse');assert.deepEqual(view(s,a,'world').biologicalForm.nextForms,[]);
 const cycle=structuredClone(s);cycle.wildSpecies[species].evolutionForms[key('bright')].parent=key('sun');assert.throws(()=>validate(cycle),/invalid (wild species|biological evolution receipt)/);
 const foreign=structuredClone(s);foreign.wildSpecies[species].potentialGroups[key('light')].forms=[key('crown')];assert.throws(()=>validate(foreign),/invalid (wild species|individual wildlife|biological evolution receipt)/);
});


test('managed nursery requires independently accepted compatible parents, gestation and one-use genealogy permissions',()=>{
 let {s,beast,species,region}=wildKinFixture(true,false,true);
 (s.actors.a.career??={})['beast-training']={cp:6,skills:['handling'],qualifications:[],reputation:0,mastery:{handling:20}};validate(s);
 function speak(parent,purpose,partner){const q={...req(s,'interact','greet-'+parent),inputs:{purpose,utterance:'I offer a willing arrangement.',...(partner?{partner}:{})}},r=resolve(s,q,'player');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'player').result,r.result);}return {q,r};}
 for(const id of ['parent','ally'])assert.equal(speak(id,'bond-beast').r.result.social.outcome,'accepted');
 const first=speak('parent','plan-beast-breeding','ally');assert.equal(first.r.result.social.outcome,'accepted');
 s.actors.ally.agency.relationships.a.fear=60;assert.equal(speak('ally','plan-beast-breeding','parent').r.result.social.outcome,'declined');s.actors.ally.agency.relationships.a.fear=0;
 const second=speak('ally','plan-beast-breeding','parent');assert.equal(second.r.result.social.outcome,'accepted');
 const birth=(id,consents)=>{const child=beast('Newborn Lanternhart');delete child.wildlife.potential;return {actors:{[id]:child},entities:{[id]:{kind:'person',name:id,summary:'Newborn',links:[]}},facts:{['fact-'+id]:{entityId:id,text:'Recorded nursery birth.',kind:'fact',discovery:'narrative'}},kinship:{[id]:{houses:[],parents:['parent','ally'],birthOrder:1,legitimacy:'recognized',fact:'fact-'+id,...(consents?{breedingConsents:consents}:{})}},lifecycles:{[id]:{ageSeconds:0}}};};
 const receipts=[first.q.requestId,second.q.requestId];
 assert.equal(author(s,birth('calf',receipts)).result.reason,'world-definition');
 s.time=second.r.result.social.beastBreeding.at+60;assert.equal(author(s,birth('calf')).result.reason,'world-definition');
 const full=structuredClone(s);full.biospheres[region].capacity=5;assert.equal(author(full,birth('calf',receipts)).result.detail,'wildlife birth capacity');
 s.rng=2;const q=gm(s,birth('calf',receipts)),r=resolve(s,q,'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);assert.deepEqual(resolve(s,q,'gm').state,s);
 assert.equal(s.actors.calf.wildlife.heritage,species+'--ember');assert.equal(s.biologicalForms?.calf,undefined);assert.deepEqual(s.kinship.calf.parents,['parent','ally']);assert.equal(s.biospheres[region].populations[species],6);assert.deepEqual(r.result.world.wildlifeBirths,[{actor:'calf',region,species,populationDelta:1}]);
 assert.equal(author(s,birth('second-calf',receipts)).result.reason,'world-definition');
 assert.equal(speak('parent','plan-beast-breeding','ally').r.result.reason,'breeding-capability');
});

test('willing mounted relocation transfers a counted beast into compatible habitat once and preserves its existing records',()=>{
 let {s,species,region}=wildKinFixture(true,false,true);
 (s.actors.a.career??={})['beast-training']={cp:6,skills:['handling'],qualifications:[],reputation:0,mastery:{handling:20}};
 s.wildSpecies[species].mount={part:'legs',minimumHp:1,secondsPercent:75,manaCost:2};
 const plant='species-meadow-herb',food='meadow-herb-ration';
 const plantRegistration=author(s,{entities:{[plant]:{kind:'species',name:'Meadow herb',summary:'Edible forage',links:[]}},facts:{'fact-species-meadow-herb':{entityId:plant,text:'Edible herb',kind:'fact',discovery:'narrative'}},wildSpecies:{[plant]:{fact:'fact-species-meadow-herb',family:'plant'}},items:{[food]:{name:'Herb ration',kind:'material'}},stocks:{a:{}},accounts:['wood-world']});
 assert.equal(plantRegistration.result.status,'committed',JSON.stringify(plantRegistration.result));s=plantRegistration.state;s.wildSpecies[species].provisionPrey=plant;delete s.biospheres[region].abstract;s.biospheres[region].populations[plant]=4;
 s=reveal(s,['fact-'+species,'fact-'+plant]).state;validate(s);
 const other='meadow-region',r=author(s,{entities:{[other]:{kind:'region',name:'Meadow',summary:'Neighbouring habitat',links:[]}},facts:{'fact-meadow-region':{entityId:other,text:'Meadow habitat',kind:'fact',discovery:'narrative'}},worldScopes:{[other]:{kind:'region',parent:'wood-world',locations:['watch'],fact:'fact-meadow-region',resistance:1}},biospheres:{[other]:{capacity:3,populations:{[species]:2},abstract:true}},targets:{'ride-meadow':{location:'yard',progress:0,travel:{to:'watch',cost:1,seconds:8,requires:[]}},'ride-home':{location:'watch',progress:0,travel:{to:'yard',cost:1,seconds:8,requires:[]}},'greet-meadow-parent':{location:'watch',progress:0,social:{kind:'greet',npc:'parent',seconds:3}},'gather-ration':{location:'yard',progress:0,goods:{kind:'gather',cost:0,seconds:2,dc:1,uses:10,item:food,quantity:1,harvest:{species:plant,individuals:1},requiresKnowledge:['fact-'+plant]}},'feed-parent':{location:'watch',progress:0,profession:{kind:'work',profession:'beast-training',minimumCP:0,cost:0,seconds:2,dc:1,cp:0,uses:10,requiresSkills:['handling'],requiresQualifications:[],requiresKnowledge:['fact-'+species,'fact-'+plant],wage:0,fee:0,employer:'wood-world',reputation:0,development:{skills:['handling'],challenge:40},beastTraining:{actor:'parent',material:food,feeding:true}}}}});
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;
 function action(intent,target,inputs){const q={...req(s,intent,target),...(inputs?{inputs}:{})},r=resolve(s,q,'player');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'player').state,s);}return {q,r};}
 assert.equal(action('interact','greet-parent',{purpose:'bond-beast',utterance:'I offer companionship.'}).r.result.social.outcome,'accepted');
 assert.equal(action('gather','gather-ration').r.result.success,true);assert.equal(s.goods.stocks.a[food],1);assert.equal(s.biospheres[region].populations[plant],3);
 const offer={purpose:'request-mount',route:'ride-meadow',utterance:'May we travel together?'};
 const permission=action('interact','greet-parent',offer);assert.equal(permission.r.result.social.outcome,'accepted');
 const full=structuredClone(s);full.biospheres[other].capacity=2;
 const q={...req(s,'move','ride-meadow'),inputs:{mount:permission.q.requestId}};
 assert.equal(resolve(full,q,'player').result.reason,'wildlife-capacity');
 const mana=s.actors.parent.mana,heritage=s.actors.parent.wildlife.heritage;
 const move=action('move','ride-meadow',{mount:permission.q.requestId}).r.result;
 assert.equal(move.status,'committed',JSON.stringify(move));assert.deepEqual(move.movement.relocation,{from:region,to:other,species});
 assert.equal(s.biospheres[region].populations[species],4);assert.equal(s.biospheres[other].populations[species],3);
 assert.equal(s.actors.parent.wildlife.region,other);assert.equal(s.actors.parent.location,'watch');assert.equal(s.actors.parent.mana,mana-2);assert.equal(s.actors.parent.wildlife.heritage,heritage);assert.equal(s.actors.parent.controller,'world');
 const feed=action('work','feed-parent').r.result;assert.equal(feed.success,true,JSON.stringify(feed));assert.equal(feed.wildlifeMeal.source,'provision');assert.equal(feed.wildlifeMeal.actor,'parent');assert.equal(feed.occupation.materials[food],-1);assert.equal(s.goods.stocks.a[food],undefined);assert.equal(s.biospheres[region].populations[plant],3);assert.equal(view(s,'parent','world').wildlifeSurvival.hungry,false);assert.equal(action('work','feed-parent').r.result.reason,'wildlife-not-hungry');
 const back=action('interact','greet-meadow-parent',{...offer,route:'ride-home'});assert.equal(back.r.result.social.outcome,'accepted');
 assert.equal(action('move','ride-home',{mount:back.q.requestId}).r.result.status,'committed');
 assert.equal(s.biospheres[region].populations[species],5);assert.equal(s.biospheres[other].populations[species],2);assert.equal(s.actors.parent.wildlife.region,region);
});

test('combat-specific mount permission moves both independent actors through actual tactical reach once',()=>{
 let {s,species}=wildKinFixture(true,false,true);
 (s.actors.a.career??={})['beast-training']={cp:6,skills:['handling'],qualifications:[],reputation:0,mastery:{handling:20}};
 s.wildSpecies[species].mount={part:'legs',minimumHp:1,secondsPercent:50,manaCost:2};
 for(const id of ['a','parent','ally'])s.actors[id].combatCoordinates={location:'yard',x:id==='ally'?8:0,y:0};
 const path={location:'yard',progress:0,context:{actorId:'a',description:'Advance along a clear field',dc:1,cost:1,seconds:20,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'reposition',from:{x:0,y:0},to:{x:7,y:0},requires:[],repeatable:true}};
 const attack={location:'yard',progress:0,context:{actorId:'a',description:'Close strike',dc:1,cost:1,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'ally',damage:6,damageKind:'kinetic',repeatable:true,fatal:false}};
 const registration=author(s,{targets:{'tactical-ride':path,'close-strike':attack}});assert.equal(registration.result.status,'committed',JSON.stringify(registration.result));s=registration.state;
 function action(intent,target,inputs){const q={...req(s,intent,target),...(inputs?{inputs}:{})},r=resolve(s,q,'player');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'player').state,s);}return {q,r};}
 assert.equal(action('attempt','close-strike').r.result.reason,'combat-out-of-reach');
 assert.equal(action('interact','greet-parent',{purpose:'bond-beast',utterance:'I offer a willing partnership.'}).r.result.social.outcome,'accepted');
 const offer={purpose:'request-combat-mount',route:'tactical-ride',utterance:'Will you carry me across this battlefield?'};
 assert.equal(action('interact','greet-parent',{...offer,purpose:'request-mount'}).r.result.social.outcome,'declined');
 const p=action('interact','greet-parent',offer);assert.equal(p.r.result.social.outcome,'accepted',JSON.stringify(p.r.result));assert.equal(p.r.result.social.mount.mode,'combat');
 const q={...req(s,'attempt','tactical-ride'),inputs:{mount:p.q.requestId}};
 const afraid=structuredClone(s);afraid.actors.parent.agency.relationships.a.fear=60;assert.equal(resolve(afraid,q,'player').result.status,'rejected');
 const separated=structuredClone(s);separated.actors.parent.combatCoordinates.x=1;assert.equal(resolve(separated,q,'player').result.reason,'mount-combat-route');
 const expired=structuredClone(s);expired.time=p.r.result.social.mount.expiresAt+1;assert.equal(resolve(expired,q,'player').result.reason,'mount-permission');
 assert.equal(action('attempt','close-strike',{mount:p.q.requestId}).r.result.reason,'mount-combat-route');
 const mana=s.actors.parent.mana,control=s.actors.parent.controller,before=s.biospheres['wood-region'].populations[species];
 const r=action('attempt','tactical-ride',{mount:p.q.requestId}).r.result;assert.equal(r.status,'committed',JSON.stringify(r));assert.equal(r.combat.mount.beast,'parent');assert.equal(r.combat.mount.manaDelta,-2);assert.equal(s.actors.parent.mana,mana-2);
 assert.deepEqual(s.actors.a.combatCoordinates,s.actors.parent.combatCoordinates);assert.equal(s.actors.a.combatCoordinates.x,7);assert.equal(s.actors.parent.controller,control);assert.equal(s.biospheres['wood-region'].populations[species],before);
 assert.equal(action('attempt','tactical-ride',{mount:p.q.requestId}).r.result.reason,'mount-permission');
 assert.equal(action('attempt','close-strike').r.result.status,'committed');
});

test('known parenthood changes conversation without revealing unknown kinship or compelling warmth',()=>{
 const d=definition();d.targets.greet={location:'yard',progress:0,social:{npc:'b',kind:'greet',seconds:2}};d.actors.b.knowledge=['fact-a'];d.actors.b.agency.personality.compassion=65;d.actors.b.agency.relationships.a={trust:60,respect:0,affection:20,fear:0,resentment:0,loyalty:0,dependence:0,compatibility:0};
 const s=setup(d),say=x=>({...req(x,'interact','greet'),inputs:{purpose:'converse',utterance:'How are you?'}}),unknown=resolve(s,say(s),'player');
 assert.equal(unknown.result.social.outcome,'welcomed');assert.doesNotMatch(unknown.result.social.dialogue.reply,/Player/);assert.deepEqual(unknown.state.actors.a.knowledge,s.actors.a.knowledge);
 const known=reveal(s,['fact-a','fact-b']).state,request=say(known),r=resolve(known,request,'player');assert.equal(r.result.social.outcome,'welcomed');assert.match(r.result.social.dialogue.reply,/Player/);assert.deepEqual(r.state.actors.a.knowledge,known.actors.a.knowledge);assert.deepEqual(resolve(r.state,request,'player'),r);
 const cold=structuredClone(known);cold.actors.b.agency.relationships.a.trust=-100;cold.actors.b.agency.relationships.a.affection=0;cold.actors.b.agency.relationships.a.resentment=100;const refusal=resolve(cold,say(cold),'player');assert.equal(refusal.result.social.outcome,'reserved');assert.doesNotMatch(refusal.result.social.dialogue.reply,/Player/);
});


test('wide seeded naming vocabulary preserves existing mechanical random stream',()=>{
 const a={rng:1234},b={rng:1234},repeat={rng:1234},full=new Set(),given=new Set(),family=new Set();
 for(let i=0;i<20000;i++){
  const name=populationName(a);assert.equal(name,populationName(repeat));
  drawPopulation(b,20);drawPopulation(b,16);assert.equal(a.rng,b.rng);
  const [g,f]=name.split(' ');assert.ok(g&&f);given.add(g);family.add(f);full.add(name);
 }
 assert.ok(given.size>7500);assert.ok(family.size>6500);assert.ok(full.size>19900);
});

test('contextual household willingness preserves adult eligibility and separate confirmation',()=>{
 const s=householdFixture();s.actors.b.agency.relationships.a.trust=-90;
 const propose={...req(s,'interact','greet'),inputs:{purpose:'propose-household',utterance:'Would you consider a household together?',npcDecision:true}};
 assert.equal(resolve(s,propose,'player').result.reason,'unauthorized');
 const under=structuredClone(s);under.lifecycles.a.ageSeconds=10*31536000;assert.equal(resolve(under,propose,'gm').result.reason,'household-capability');
 const offered=resolve(s,propose,'gm');assert.equal(offered.result.social.bond.kind,'proposed');
 const n=offered.state,bond=offered.result.social.bond.id,confirm={...req(n,'interact','greet'),inputs:{purpose:'confirm-household',bond,utterance:'I confirm.',npcDecision:true}};
 const refusal=resolve(n,{...confirm,inputs:{...confirm.inputs,npcDecision:false}},'gm');assert.equal(refusal.result.social.bond.kind,'cancelled');
 const accepted=resolve(n,confirm,'gm');assert.equal(accepted.result.social.bond.kind,'confirmed');assert.deepEqual(resolve(accepted.state,confirm,'gm'),accepted);validate(accepted.state);
 const content=structuredClone(accepted.state);content.actors.b.agency.relationships.a.trust=90;
 const departure={...req(content,'interact','greet','b'),inputs:{purpose:'leave-household',bond,utterance:'I have decided to leave.',npcDecision:true}};
 assert.equal(resolve(content,departure,'world').result.reason,'unauthorized');assert.equal(resolve(content,{...departure,actorId:'a'},'gm').result.reason,'unauthorized');
 const left=resolve(content,departure,'gm');assert.equal(left.result.social.bond.kind,'separated');assert.deepEqual(left.state.economy,content.economy);assert.deepEqual(resolve(left.state,departure,'gm'),left);validate(left.state);
});

test('contextual historical household registers a female head and heir with a variable family and explicit local history',()=>{
 const d=definition();d.entities.yard={kind:'settlement',name:'Ash Crossing',summary:'A ferry settlement',links:[]};d.facts['fact-charter']={entityId:'yard',text:'The ferry charter recognises stewardship by demonstrated skill.',kind:'fact',discovery:'narrative'};d.lifecycles={a:{ageSeconds:12*31536000},b:{ageSeconds:42*31536000}};
 const s=setup(d),inputs={entities:{reedhouse:{kind:'noble-house',name:'House Reed',summary:'The chartered ferry household',links:[]}},families:{reedhouse:{law:[],organisation:'reedhouse',succession:{legitimacy:['recognised'],descendantOf:'mara'}}},accounts:['reedhouse'],organisations:{reedhouse:{roles:{leader:{title:'Lady Steward',rank:2,permissions:['appoint','treasury']},heir:{title:'Heir',rank:1,permissions:[]},member:{title:'Member',rank:0,permissions:[]}},members:{mara:{role:'leader'},iris:{role:'heir'}},entryRole:'member',open:false,objectives:{}}},household:{family:'reedhouse',location:'yard',context:['fact-charter'],members:[
  {id:'mara',name:'Mara Reed',gender:'woman',age:46,story:'Mara holds the ferry charter after years of public service.',traits:{diligence:90},knowledge:['fact-charter'],relationships:{iris:{trust:55}}},
  {id:'iris',name:'Iris Reed',gender:'woman',age:23,story:'Iris is the recognised heir because she rebuilt the flood damaged ferry.',parents:['mara'],birthOrder:1},
  {id:'tavi',age:17,story:'Tavi studies river currents and has no office.',parents:['mara'],birthOrder:2},
  {id:'orin',age:8,story:'Orin is a young sibling.',parents:['mara'],birthOrder:3}
 ]}};
 const q=gm(s,inputs),r=resolve(s,q,'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));const n=r.state;validate(n);
 assert.equal(n.actors.mara.living.gender,'woman');assert.equal(n.actors.iris.living.gender,'woman');assert.equal(n.organisations.reedhouse.members.mara.role,'leader');assert.equal(n.organisations.reedhouse.members.iris.role,'heir');assert.equal(n.organisations.reedhouse.members.tavi,undefined);assert.equal(n.actors.mara.agency.personality.diligence,90);assert.equal(n.actors.mara.agency.relationships.iris.trust,55);assert.deepEqual(n.kinship.orin.parents,['mara']);assert.equal(n.lifecycles.orin.ageSeconds,8*31536000);assert.ok(n.actors.tavi.living.name.endsWith(' Reed'));assert.equal(n.time,s.time);assert.deepEqual(resolve(n,q,'gm'),r);assert.deepEqual(resolve(s,q,'gm'),r);assert.notEqual(n.rng,s.rng);assert.equal(n.actors.iris.knowledge.includes('fact-charter'),false);
 const bad=structuredClone(inputs);bad.household.members[2].age=40;assert.equal(author(s,bad).result.reason,'world-definition');assert.equal(author(s,bad).state,s);
});
test('historical missing parentage is additive and disclosed separately without retransmitting inheritance',()=>{
 const d=definition();d.lifecycles={a:{ageSeconds:12*31536000},b:{ageSeconds:44*31536000}};let s=setup(d);
 const m=npc('Mireya');m.living.gender='woman';m.living.development=developmental(trait());const out=author(s,{actors:{m},facts:{'fact-m':fact('m'),'fact-maternity':fact('maternity')},lifecycles:{m:{ageSeconds:41*31536000}},kinship:{m:kin('m')},kinshipParents:{a:{m:'fact-maternity'}}});
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));const n=out.state;validate(n);assert.deepEqual(n.kinship.a.parents,['b','m']);assert.deepEqual(n.actors.a.living,s.actors.a.living);assert.equal(n.rng,s.rng);assert.equal(n.time,s.time);assert.deepEqual(n.kinship.a.parentFacts,{m:'fact-maternity'});
 s=reveal(n,['fact-a','fact-b','fact-m']).state;assert.deepEqual(view(s,'a','player').kinship.parents,['b']);s=reveal(s,['fact-maternity']).state;assert.deepEqual(view(s,'a','player').kinship.parents,['b','m']);assert.equal(author(s,{kinshipParents:{a:{m:'fact-maternity'}}}).state,s);
 const young=npc('Young parent');const wrong=author(setup(d),{actors:{young},facts:{'fact-young':fact('young')},lifecycles:{young:{ageSeconds:16*31536000}},kinship:{young:kin('young')},kinshipParents:{a:{young:'fact-young'}}});assert.equal(wrong.result.reason,'world-definition');
});

test('historical household supports parent-first racial descent and forward private biography knowledge',()=>{
 const d=definition();d.entities.yard={kind:'settlement',name:'Ash Crossing',summary:'Mixed ancestry settlement',links:[]};const s=setup(d),q=gm(s,{household:{family:'ashhouse',location:'yard',context:['fact-b'],members:[
 {id:'child',age:9,parents:['parent1','parent2'],story:'A child of two local residents.',knowledge:['fact-parent2-biography']},
 {id:'parent2',age:45,race:'elf',story:'An elven artisan.'},
 {id:'parent1',age:36,race:'human',story:'A human resident.',knowledge:['fact-child-biography']}
 ]}});
 const r=resolve(s,q,'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));const n=r.state;validate(n);
 assert.equal(n.actors.child.living.race,'human');assert.equal(n.actors.child.living.mixedHeritage.race,'elf');assert.ok(n.actors.parent1.knowledge.includes('fact-child-biography'));assert.ok(n.actors.child.knowledge.includes('fact-parent2-biography'));assert.deepEqual(n.kinship.child.parents,['parent1','parent2']);
});

test('known collateral genealogy reveals relatives across houses only through disclosed shared ancestors',()=>{
 const s=setup(),inputs={entities:{otherhouse:entity('Other House')},families:{otherhouse:{law:[]}},actors:{c:npc('Aunt'),d:npc('Cousin'),e:npc('Unrelated')},facts:{'fact-c':fact('c'),'fact-d':fact('d'),'fact-e':fact('e')},kinship:{c:kin('c',['b'],{houses:['otherhouse']}),d:kin('d',['c'],{houses:['otherhouse']}),e:kin('e',[],{houses:['otherhouse']})}};
 const r=author(s,inputs);assert.equal(r.result.status,'committed',r.result.detail);
 const first=reveal(r.state,['fact-a','fact-d','fact-e']).state;assert.ok(!view(first,'a','player').relatives.some(x=>x.id==='d'));
 const next=reveal(first,['fact-b','fact-c']).state;const visible=view(next,'a','player').relatives.map(x=>x.id);assert.ok(visible.includes('c'));assert.ok(visible.includes('d'));assert.ok(!visible.includes('e'));validate(next);
});

test('historical social guardianship uses known facts and existing provision, never inherited traits or house entitlement',()=>{
 const d=definition();d.kinship.a.parents=[];d.lifecycles={a:{ageSeconds:40*31536000},b:{ageSeconds:60*31536000}};d.accounts=['a'];let s=setup(d);s.economy.balances.a=5;
 const input={entities:{yard:{kind:'settlement',name:'Yard',summary:'A local household',links:[]}},characters:{location:'yard',context:['fact-a'],members:[{id:'ward',age:9,story:'A ward raised by the player since age five.',houses:[],parents:[],caregivers:{a:{kind:'guardian',fact:'fact-ward-biography',sinceAge:5}}}]}};
 const q=gm(s,input),o=resolve(s,q,'gm');assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;validate(s);
 assert.deepEqual(s.kinship.ward.parents,[]);assert.deepEqual(s.kinship.ward.houses,[]);assert.equal(s.actors.ward.living.development,undefined);assert.equal(view(s,'a','player').socialChildren,undefined);
 s=reveal(s,['fact-ward-biography']).state;assert.equal(view(s,'a','player').socialChildren[0].kind,'guardian');assert.equal(view(s,'a','player').familyDependents[0].child,'ward');
 const gift={...req(s,'interact','greet-ward'),inputs:{purpose:'support-child',child:'ward',amount:2,utterance:'For your household needs.'}};
 const r=resolve(s,gift,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.state.economy.balances.a,3);assert.equal(r.state.economy.balances.ward,2);assert.deepEqual(resolve(r.state,gift,'player'),r);validate(r.state);
 const invalid=author(r.state,{kinshipCaregivers:{ward:{b:{kind:'adoptive-parent',fact:'fact-ward-biography',sinceAge:10}}}});assert.equal(invalid.result.reason,'world-definition');
 assert.deepEqual(decode(JSON.stringify(r.state),s.campaignId),r.state);
});

test('LC-01 scoped lineage and personal records retain actual disclosed links without advancing time',async()=>{
 const {compactScene}=await import('./gm-turn.mjs');
 const {renderGameplay}=await import('./gameplay-renderer.mjs');
 let s=addChild(setup()).state;
 const selection={records:['character','family','history','inventory']};
 const before=JSON.stringify(s);
 assert.ok(!compactScene(s,'a',selection).status.windows.some(w=>w.kind==='family'));
 assert.equal(JSON.stringify(s),before);
 s=reveal(s,['fact-a','fact-b']).state;
 const snapshot=JSON.stringify(s),scene=compactScene(s,'a',selection),record=scene.status.windows.find(w=>w.kind==='family');
 assert.deepEqual(record.lineage,{subject:'a',nodes:[{id:'a',name:'Player',subject:true,legitimacy:'recognized'},{id:'b',name:'Ancestor',legitimacy:'recognized'}],edges:[{from:'b',to:'a',kind:'parent'}]});
 assert.ok(!record.lineage.nodes.some(n=>n.id==='c'));
 assert.ok(!JSON.stringify(record.lineage).includes('development'));
 const html=renderGameplay(scene);assert.match(html,/Ancestor<\/strong><span>Parent of<\/span><strong>Player/);assert.doesNotMatch(html,/Vital Force|Personal resources<\/h2>/);
 const hidden=compactScene(s,'a',{...selection,hidden:['family']});assert.ok(!hidden.status.windows.some(w=>w.kind==='family'));
 assert.equal(JSON.stringify(s),snapshot);
 s=reveal(s,['fact-c']).state;const disclosed=compactScene(s,'a',selection).status.windows.find(w=>w.kind==='family').lineage;
 assert.ok(disclosed.nodes.some(n=>n.id==='c'));assert.deepEqual(disclosed.edges,[{from:'b',to:'a',kind:'parent'},{from:'b',to:'c',kind:'parent'}]);
});
