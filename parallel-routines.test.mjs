import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture as fixture,validate,resolveScheduledNpcTurn,resolve} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';
function world(){
 const s=fixture('alpha');s.actors.a.living=ordinaryHuman('Player');
 for(const id of ['b','c']){
  s.actors[id]={...structuredClone(s.actors.a),location:id+'-town',controller:'world',living:ordinaryHuman(id),agency:{personality:{ambition:90,diligence:50,caution:10,compassion:20,sociability:50},relationships:{},goals:[{id:'practice',targetId:id+'-practice',intent:'practice',motive:'growth',priority:100,repeat:true,done:false}],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:60,nextAt:0}}};
  s.targets[id+'-practice']={location:id+'-town',progress:0};
 }
 return s;
}
const wait=(s,seconds)=>({campaignId:s.campaignId,actorId:'a',requestId:'player-wait',expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'wait',targetId:'wait-'+seconds});
test('independent remote practice settles within existing elapsed time and pays exact costs',()=>{
 const s=world(),q=wait(s,60),out=lockedGameplayOperation(s,q,'player',{worldTurns:2});
 assert.equal(out.state.time,60);assert.equal(out.state.revision,3);
 for(const id of ['b','c']){assert.equal(out.state.actors[id].mana,90);assert.equal(out.state.actors[id].agency.routine.nextAt,120);assert.equal(out.state.actors[id].agency.memory.length,1);}
 const records=Object.values(out.state.history).map(x=>x.result).filter(x=>x.npcAction);
 assert.equal(records.length,2);for(const r of records){assert.equal(r.elapsed,6);assert.deepEqual(r.concurrent,{startedAt:54,completedAt:60,worldElapsed:0});}
 validate(out.state);assert.equal(lockedGameplayOperation(out.state,q,'player',{worldTurns:2}).state,out.state);
});
test('too-short interval leaves remote private work due without free progress',()=>{
 const s=world(),out=lockedGameplayOperation(s,wait(s,3),'player',{worldTurns:2});assert.equal(out.state.time,3);assert.equal(out.state.revision,1);assert.equal(out.state.actors.b.mana,100);assert.equal(out.state.actors.b.agency.routine.nextAt,0);
});
test('standalone scheduler retains ordinary time and local actions remain sequential',()=>{
 const s=world();const direct=resolveScheduledNpcTurn(s,'world');assert.equal(direct.state.time,6);assert.equal(direct.result.concurrent,undefined);
 s.actors.b.location='yard';s.targets['b-practice'].location='yard';const out=lockedGameplayOperation(s,wait(s,60),'player',{worldTurns:1});assert.equal(out.state.time,66);assert.equal(out.state.actors.b.mana,90);
});
test('concurrent routines fit even when the player consumes the exact authorized budget',()=>{
 const s=world(),out=lockedGameplayOperation(s,wait(s,60),'player',{worldTurns:2,maxSeconds:60});assert.equal(out.state.time,60);assert.equal(out.state.revision,3);assert.equal(out.result.activity.remaining,0);validate(out.state);
});
test('the actor must have been due and the action feasible at the beginning of the interval',()=>{
 const s=world();s.actors.b.agency.routine.nextAt=59;s.actors.c.agency.routine.nextAt=120;
 const out=lockedGameplayOperation(s,wait(s,60),'player',{worldTurns:1,maxSeconds:60});assert.equal(out.state.time,60);assert.equal(out.state.revision,1);assert.equal(out.state.actors.b.mana,100);validate(out.state);
});

test('short consecutive turns accumulate private activity without extra time or early gains',()=>{
 const s=world(),first=lockedGameplayOperation(s,wait(s,3),'player',{worldTurns:2});
 assert.equal(first.state.actors.b.agency.routine.pending.startedAt,0);
 assert.equal(first.state.actors.b.mana,100);validate(first.state);
 const q={...wait(first.state,3),requestId:'second'};
 const out=lockedGameplayOperation(JSON.parse(JSON.stringify(first.state)),q,'player',{worldTurns:2});
 assert.equal(out.state.time,6);assert.equal(out.state.revision,4);
 assert.equal(out.state.actors.b.mana,90);assert.equal(out.state.actors.c.mana,90);
 assert.equal(out.state.actors.b.agency.routine.pending,undefined);validate(out.state);
});
test('a gap in evaluated intervals cannot be credited retroactively',()=>{
 const s=world(),first=lockedGameplayOperation(s,wait(s,3),'player',{worldTurns:2});
 const gap=lockedGameplayOperation(first.state,{...wait(first.state,1),requestId:'gap'},'player',{worldTurns:0});
 const out=lockedGameplayOperation(gap.state,{...wait(gap.state,3),requestId:'after-gap'},'player',{worldTurns:2});
 assert.equal(out.state.time,7);assert.equal(out.state.actors.b.mana,100);assert.equal(out.state.actors.b.agency.routine.pending.startedAt,4);validate(out.state);
});

test('a routine becoming due during an elapsed interval uses only its available time',()=>{
 const s=world();s.actors.b.agency.routine.nextAt=4;s.actors.c.agency.routine.nextAt=20;
 const first=lockedGameplayOperation(s,wait(s,6),'player',{worldTurns:2});
 assert.equal(first.state.time,6);assert.equal(first.state.revision,1);
 assert.equal(first.state.actors.b.agency.routine.pending.startedAt,4);assert.equal(first.state.actors.b.mana,100);
 const out=lockedGameplayOperation(first.state,{...wait(first.state,4),requestId:'finish'},'player',{worldTurns:2});
 assert.equal(out.state.time,10);assert.equal(out.state.revision,3);assert.equal(out.state.actors.b.mana,90);assert.equal(out.state.actors.c.mana,100);
 const r=Object.values(out.state.history).find(x=>x.result.npcAction).result;
 assert.deepEqual(r.concurrent,{startedAt:4,completedAt:10,worldElapsed:0});validate(out.state);
});
test('a changed actor or training target cannot inherit old routine credit',()=>{
 const s=world(),first=lockedGameplayOperation(s,wait(s,3),'player',{worldTurns:2});
 const altered=structuredClone(first.state);altered.actors.b.attribute++;altered.targets['c-practice'].progress++;
 const out=lockedGameplayOperation(altered,{...wait(altered,3),requestId:'changed'},'player',{worldTurns:2});
 assert.equal(out.state.time,6);assert.equal(out.state.revision,2);
 for(const id of ['b','c']){assert.equal(out.state.actors[id].mana,100);assert.equal(out.state.actors[id].agency.routine.pending.startedAt,3);}
 validate(out.state);
});

import {createStartingWorld} from './starting-world.mjs';
function divineWorld(){
 const s=createStartingWorld({campaignId:'divine-clock',playerName:'Traveller'});
 const gods=['deity-hearth','deity-stars'];
 for(const [id,a] of Object.entries(s.actors))if(a.agency?.routine)a.agency.routine.nextAt=gods.includes(id)?s.time:s.time+3600;
 return {s,gods};
}
test('remote gods draw from one finite source without extending mortal time',()=>{
 const {s,gods}=divineWorld(),targetId='draw-essence-heavens-deep',sourceId='essence-heavens-deep';
 for(const id of gods)s.actors[id].agency.goals=[{id:'draw',intent:'cultivate-godhood',targetId,motive:'growth',priority:100,repeat:true,done:false}];
 const before=s.divineEssenceSources[sourceId].remaining,out=lockedGameplayOperation(s,wait(s,60),'player',{worldTurns:2});
 assert.equal(out.state.time,s.time+60);assert.equal(out.state.revision,s.revision+3);
 const receipts=Object.values(out.state.history).map(x=>x.result).filter(r=>r.revision>s.revision&&r.npcAction);
 assert.equal(receipts.length,2);for(const r of receipts){assert.equal(r.npcAction.targetId,targetId);assert.equal(r.concurrent.worldElapsed,0);assert.ok(r.godhood.deuGained>0);}
 const gain=gods.reduce((n,id)=>n+out.state.divineFirmaments[id].deu-s.divineFirmaments[id].deu,0);
 assert.equal(before-out.state.divineEssenceSources[sourceId].remaining,gain);assert.ok(gain>0);validate(out.state);
});
test('independent remote patronage offers preserve recognition and income boundaries',()=>{
 const {s,gods}=divineWorld(),out=lockedGameplayOperation(s,wait(s,60),'player',{worldTurns:2});
 assert.equal(out.state.time,s.time+60);assert.equal(out.state.revision,s.revision+3);
 for(const id of gods){assert.equal(out.state.patronages[id].status,'offered');assert.equal(out.state.divinities[id].dp,s.divinities[id].dp);}
 const receipts=Object.values(out.state.history).map(x=>x.result).filter(r=>r.revision>s.revision&&r.npcAction);
 assert.equal(receipts.length,2);for(const r of receipts){assert.equal(r.patronage.kind,'offer-patronage');assert.equal(r.concurrent.worldElapsed,0);}
 validate(out.state);
});

function economicWorld(){
 const s=world();
 s.world={gm:'gm',entities:{mill:{kind:'building',name:'Mill',summary:'Remote mill',links:[],revision:s.revision},market:{kind:'building',name:'Market',summary:'Remote market',links:[],revision:s.revision}},facts:{}};
 s.economy={balances:{b:10,c:10,mill:10,market:10},professions:{weaving:{skills:[],qualifications:[],levels:[{cp:0,title:'Weaver'}]}}};
 s.goods={items:{fiber:{name:'Fiber',kind:'material'},cloth:{name:'Cloth',kind:'material'},tool:{name:'Loom',kind:'tool'}},recipes:{cloth:{inputs:{fiber:2},outputs:{cloth:2},failure:{},tools:{tool:1}}},stocks:{b:{tool:1},c:{tool:1},mill:{fiber:4},market:{cloth:2}}};
 for(const id of ['b','c']){s.actors[id].location='town';s.actors[id].attribute=100;s.actors[id].agency.routine.interval=1;}
 s.targets.job={location:'town',progress:0,profession:{kind:'work',profession:'weaving',employer:'mill',minimumCP:0,requiresSkills:[],requiresQualifications:[],cost:1,seconds:6,dc:1,cp:1,uses:2,wage:5,fee:0,reputation:1}};
 s.targets.purchase={location:'town',progress:0,goods:{kind:'buy',vendor:'market',item:'cloth',quantity:1,price:4,cost:1,seconds:6,dc:0,uses:2}};
 s.targets.gather={location:'town',progress:0,goods:{kind:'gather',vendor:'mill',item:'fiber',quantity:2,price:0,cost:1,seconds:6,dc:0,uses:2}};
 s.targets.weave={location:'town',progress:0,goods:{kind:'craft',recipe:'cloth',cost:2,seconds:6,dc:1,uses:2}};
 s.targets.sale={location:'town',progress:0,goods:{kind:'sell',vendor:'market',item:'cloth',quantity:1,price:4,cost:1,seconds:6,dc:0,uses:2}};
 return s;
}
function assign(s,targetId,intent){for(const id of ['b','c'])s.actors[id].agency.goals=[{id:'job',targetId,intent,motive:'duty',priority:100,repeat:false,done:false}];return s;}
const receipts=s=>Object.values(s.history).map(x=>x.result).filter(r=>r.npcAction);
test('remote workers share finite employer funds and job uses with ordinary career results',()=>{
 const s=assign(economicWorld(),'job','work');validate(s);
 const out=lockedGameplayOperation(s,wait(s,60),'player',{worldTurns:2}).state;
 assert.equal(out.time,60);assert.equal(out.revision,3);assert.equal(out.economy.balances.mill,0);assert.equal(out.targets.job.profession.uses,0);
 for(const id of ['b','c']){assert.equal(out.economy.balances[id],15);assert.equal(out.actors[id].career.weaving.cp,1);assert.equal(out.actors[id].mana,99);}
 assert.ok(receipts(out).every(r=>r.concurrent.worldElapsed===0&&r.occupation.coinDelta===5&&r.success));validate(out);
});
test('workers cannot claim exhausted wages or a single remaining job use twice',()=>{
 for(const kind of ['funds','uses']){const s=assign(economicWorld(),'job','work');if(kind==='funds')s.economy.balances.mill=5;else s.targets.job.profession.uses=1;
 const out=lockedGameplayOperation(s,wait(s,60),'player',{worldTurns:2}).state;
 assert.equal(out.time,60);assert.equal(receipts(out).length,1);assert.equal(out.economy.balances.b,15);assert.equal(out.economy.balances.c,10);assert.equal(out.actors.c.agency.goals[0].done,false);validate(out);}
});
test('two remote purchases settle once against real stock, price and funds',()=>{
 const s=assign(economicWorld(),'purchase','buy');const out=lockedGameplayOperation(s,wait(s,60),'player',{worldTurns:2}).state;
 assert.equal(out.time,60);assert.equal(out.goods.stocks.market.cloth,undefined);assert.equal(out.economy.balances.market,18);
 for(const id of ['b','c']){assert.equal(out.goods.stocks[id].cloth,1);assert.equal(out.economy.balances[id],6);}
 assert.ok(receipts(out).every(r=>r.concurrent.worldElapsed===0&&r.inventory.coinDelta===-4));validate(out);
});
test('scarce stock is sold only once and the unserved NPC retains funds',()=>{
 const s=assign(economicWorld(),'purchase','buy');s.goods.stocks.market.cloth=1;const out=lockedGameplayOperation(s,wait(s,60),'player',{worldTurns:2}).state;
 assert.equal(out.time,60);assert.equal(receipts(out).length,1);assert.equal(out.goods.stocks.b.cloth,1);assert.equal(out.goods.stocks.c.cloth,undefined);assert.equal(out.economy.balances.c,10);validate(out);
});
test('gather, manufacture and sell use existing recipes and preserve conservation',()=>{
 let s=assign(economicWorld(),'gather','gather');s=lockedGameplayOperation(s,wait(s,60),'player',{worldTurns:2}).state;assert.equal(s.goods.stocks.mill.fiber,undefined);
 assign(s,'weave','craft');s=lockedGameplayOperation(s,{...wait(s,60),requestId:'manufacture'},'player',{worldTurns:2}).state;
 for(const id of ['b','c']){assert.equal(s.goods.stocks[id].fiber,undefined);assert.equal(s.goods.stocks[id].cloth,2);assert.equal(s.goods.stocks[id].tool,1);}
 assign(s,'sale','sell');s=lockedGameplayOperation(s,{...wait(s,60),requestId:'sell'},'player',{worldTurns:2}).state;
 assert.equal(s.time,180);assert.equal(s.goods.stocks.market.cloth,4);assert.equal(s.economy.balances.market,2);for(const id of ['b','c']){assert.equal(s.goods.stocks[id].cloth,1);assert.equal(s.economy.balances[id],14);}assert.equal(receipts(s).length,6);validate(s);
});
test('remote travel accumulates across turns and preserves the destination goal',()=>{
 const s=assign(world(),'destination','practice');s.actors.c.agency.goals=[];s.targets.destination={location:'town',progress:0};s.targets.road={location:'b-town',progress:0,travel:{to:'town',cost:3,seconds:6,requires:['walk']}};
 const first=lockedGameplayOperation(s,wait(s,3),'player',{worldTurns:1}).state;
 assert.equal(first.actors.b.location,'b-town');assert.equal(first.actors.b.mana,100);assert.equal(first.actors.b.agency.routine.pending.startedAt,0);
 const out=lockedGameplayOperation(first,{...wait(first,3),requestId:'arrive'},'player',{worldTurns:1}).state;
 assert.equal(out.time,6);assert.equal(out.actors.b.location,'town');assert.equal(out.actors.b.mana,97);assert.equal(out.actors.b.agency.goals[0].done,false);assert.equal(receipts(out)[0].movement.to,'town');validate(out);
});
test('a stock-driven price change defers the second purchase instead of applying a stale quote',()=>{
 const s=assign(economicWorld(),'purchase','buy');s.targets.purchase.goods.market={stockTarget:2,minPercent:50,maxPercent:200};
 const first=lockedGameplayOperation(s,wait(s,60),'player',{worldTurns:2}).state;
 assert.equal(first.time,60);assert.equal(receipts(first).length,1);assert.equal(first.economy.balances.b,6);assert.equal(first.economy.balances.c,10);
 const out=lockedGameplayOperation(first,{...wait(first,60),requestId:'repriced'},'player',{worldTurns:2}).state;
 assert.equal(out.time,120);assert.equal(out.economy.balances.c,4);assert.equal(out.goods.stocks.market.cloth,undefined);assert.equal(receipts(out)[1].inventory.price,6);validate(out);
});
test('uncertain remote work uses ordinary rolls and fees rather than invented guaranteed progress',()=>{
 const s=assign(economicWorld(),'job','work');s.actors.c.agency.goals=[];s.actors.b.attribute=0;s.actors.b.proficiency=0;s.targets.job.profession.dc=15;s.targets.job.profession.fee=1;
 const standalone=resolveScheduledNpcTurn(s,'world'),out=lockedGameplayOperation(s,wait(s,60),'player',{worldTurns:1}).state,r=receipts(out)[0];
 assert.equal(out.time,60);assert.equal(r.roll,standalone.result.roll);assert.equal(r.success,false);assert.equal(r.occupation.cpDelta,0);assert.equal(r.occupation.coinDelta,-1);assert.equal(out.rng,standalone.state.rng);assert.deepEqual(out.economy,standalone.state.economy);validate(out);
});
test('independent paid study retains real skill acquisition and qualification gates',()=>{
 let s=assign(economicWorld(),'lesson','apprentice');s.actors.c.agency.goals=[];s.economy.professions.weaving.skills=['weaving'];s.economy.professions.weaving.qualifications=['journeyman'];
 s.targets.lesson={...structuredClone(s.targets.job),profession:{...s.targets.job.profession,kind:'apprentice',wage:0,fee:1,skill:'weaving'}};
 s.targets.exam={...structuredClone(s.targets.job),profession:{...s.targets.job.profession,kind:'qualify',wage:0,fee:1,cp:0,qualification:'journeyman',minimumCP:1,requiresSkills:['weaving']}};
 s=lockedGameplayOperation(s,wait(s,60),'player',{worldTurns:1}).state;
 assert.deepEqual(s.actors.b.career.weaving.skills,['weaving']);assert.equal(s.economy.balances.b,9);
 assign(s,'exam','qualify');s.actors.c.agency.goals=[];s=lockedGameplayOperation(s,{...wait(s,60),requestId:'exam'},'player',{worldTurns:1}).state;
 assert.deepEqual(s.actors.b.career.weaving.qualifications,['journeyman']);assert.equal(s.economy.balances.b,8);assert.equal(s.time,120);validate(s);
});

function guildWorld(){
 const s=economicWorld();s.world.entities.mill.kind='guild';
 s.organisations={mill:{entryRole:'member',open:true,roles:{member:{title:'Worker',rank:0,permissions:[]},leader:{title:'Foreman',rank:1,permissions:['appoint','treasury']}},members:{b:{role:'leader',joinedAt:0,standing:0},c:{role:'member',joinedAt:0,standing:0}},objectives:{cloth:{description:'Supply the weaving guild',required:2,progress:0}}}};
 s.goods.stocks.mill.tool=1;
 s.targets.weave.goods.institution={id:'mill',wage:5};
 const affiliation={id:'mill',roles:['leader','member'],objective:'cloth',progress:1,standing:3};
 s.targets.weave.affiliation=structuredClone(affiliation);s.targets.job.affiliation=structuredClone(affiliation);
 s.targets.guildTask={location:'town',progress:0,affiliation:structuredClone(affiliation)};
 return s;
}
test('institutional manufacturing uses the shared stock and treasury, not workers’ inventories',()=>{
 const s=assign(guildWorld(),'weave','craft');validate(s);
 const out=lockedGameplayOperation(s,wait(s,60),'player',{worldTurns:2}).state;
 assert.equal(out.time,60);assert.equal(receipts(out).length,2);assert.equal(out.goods.stocks.mill.fiber,undefined);assert.equal(out.goods.stocks.mill.cloth,4);assert.equal(out.goods.stocks.mill.tool,1);assert.equal(out.economy.balances.mill,0);
 for(const id of ['b','c']){assert.equal(out.economy.balances[id],15);assert.equal(out.goods.stocks[id].cloth,undefined);assert.equal(out.organisations.mill.members[id].standing,3);}
 assert.equal(out.organisations.mill.objectives.cloth.progress,2);assert.ok(receipts(out).every(r=>r.concurrent.worldElapsed===0&&r.inventory.institution==='mill'));validate(out);
});
test('collective objectives, funds and input stocks cannot be over-consumed by concurrent members',()=>{
 for(const limit of ['objective','funds','materials','standing']){
  const s=assign(guildWorld(),'weave','craft');
  if(limit==='objective')s.organisations.mill.objectives.cloth.required=1;
  if(limit==='funds')s.economy.balances.mill=5;
  if(limit==='materials')s.goods.stocks.mill.fiber=2;
  if(limit==='standing'){s.targets.weave.affiliation.minimumStanding=1;s.organisations.mill.members.b.standing=1;}
  const out=lockedGameplayOperation(s,wait(s,60),'player',{worldTurns:2}).state;
  assert.equal(out.time,60);assert.equal(receipts(out).length,1,limit);assert.equal(out.goods.stocks.mill.cloth,2);assert.equal(out.economy.balances.c,10);assert.equal(out.actors.c.agency.goals[0].done,false);assert.equal(out.organisations.mill.objectives.cloth.progress,1);validate(out);
 }
});
test('affiliated professional work and ordinary collective practice preserve member standing and objective limits',()=>{
 for(const [intent,target] of [['work','job'],['practice','guildTask']]){
  const s=assign(guildWorld(),target,intent),out=lockedGameplayOperation(s,wait(s,60),'player',{worldTurns:2}).state;
  assert.equal(out.time,60);assert.equal(receipts(out).length,2);assert.equal(out.organisations.mill.objectives.cloth.progress,2);assert.ok(receipts(out).every(r=>r.concurrent.worldElapsed===0&&r.affiliation.id==='mill'));validate(out);
 }
});
function ecologicalWorld(population){
 const s=createStartingWorld({campaignId:'ecological-clock',playerName:'Traveller',region:'valedorn',detailedWildlife:true});
 const ids=['guide-valedorn','guide-elaris'],target='wild-valedorn-hunt',region='wild-valedorn',species='species-reedhart';
 for(const [id,a] of Object.entries(s.actors))if(a.agency?.routine)a.agency.routine.nextAt=s.time+86400;
 for(const id of ids){const a=s.actors[id];a.location=s.targets[target].location;a.attribute=100;a.agency.routine.nextAt=s.time;a.agency.goals=[{id:'harvest',intent:'gather',targetId:target,motive:'duty',priority:100,repeat:false,done:false}];if(!a.knowledge.includes('fact-'+species))a.knowledge.push('fact-'+species);}
 s.targets[target].goods.harvest.reserve=1;s.biospheres[region].populations[species]=population;
 return {s,ids,target,region,species};
}
test('ecological harvests may breach reserves but cannot erase embodied animals',()=>{
 for(const population of [4,3,2,1]){
  const {s,ids,region,species}=ecologicalWorld(population);validate(s);
  const out=lockedGameplayOperation(s,wait(s,1800),'player',{worldTurns:2}).state;
  const rs=receipts(out).filter(r=>r.revision>s.revision);
  assert.equal(out.time,s.time+1800);const takes=Math.min(2,population-1);assert.equal(rs.length,takes);assert.equal(out.biospheres[region].populations[species],population-takes);
  assert.ok(rs.every(r=>r.concurrent.worldElapsed===0&&r.inventory.harvest.individuals===1));assert.equal(out.actors['wildlife-valedorn'].living.health.hp,s.actors['wildlife-valedorn'].living.health.hp);
  assert.equal(ids.reduce((n,id)=>n+(out.goods.stocks[id]['reedhart-hide']??0),0),takes);if(population===3)assert.deepEqual(rs[1].inventory.harvest.conservation,{reserve:1,before:1,remaining:0});validate(out);
 }
});

import {goalScore} from './npc-agency.mjs';
import {justiceOptions,justiceView,registerJustice} from './justice.mjs';
test('known conservation risks change preferences, not the physical harvest capability',()=>{
 const {s,ids,target}=ecologicalWorld(2),[careful,bold]=ids;
 for(const id of ids){const a=s.actors[id],g=a.agency.goals[0];a.agency.personality.caution=id===careful?100:0;a.agency.personality.compassion=id===careful?100:0;
  const alt=id+'-alternative';s.targets[alt]={location:a.location,progress:0};a.agency.goals.push({...g,id:'alternative',targetId:alt,intent:'practice',priority:60});
 }
 assert.ok(goalScore(s,careful,s.actors[careful].agency.goals[0])<goalScore(s,careful,s.actors[careful].agency.goals[1]));
 assert.ok(goalScore(s,bold,s.actors[bold].agency.goals[0])>goalScore(s,bold,s.actors[bold].agency.goals[1]));
 const out=lockedGameplayOperation(s,wait(s,1800),'player',{worldTurns:2}).state;
 assert.equal(out.time,s.time+1800);assert.equal(out.targets[careful+'-alternative'].progress,1);assert.equal(out.goods.stocks[bold]['reedhart-hide'],1);assert.equal(out.goods.stocks[careful]['reedhart-hide'],undefined);validate(out);
});
test('repeatable statutory overharvesting creates separate hidden cases only on successful breaches',()=>{
 const {s,ids,target,region,species}=ecologicalWorld(5),[who,other]=ids,loc=s.targets[target].location,law='local-harvest-law',fact='fact-local-harvest-law',lead='fact-local-harvest-lead',court='lythria-customs',investigator='customs-inspector',judge='customs-magistrate';
 s.actors[other].agency.routine.nextAt=s.time+86400;
 s.targets[target].goods.harvest.reserve=3;
 for(const [id,text] of [[fact,'Taking reedharts below the local reserve of three is prohibited.'],[lead,'A local trail of harvest evidence may be investigated.']])s.world.facts[id]={entityId:court,text,kind:'fact',discovery:'narrative',revision:s.revision};
 const actions={[target]:{law,kind:'offense',lead,reserveOnly:true}};
 for(const kind of ['investigate','adjudicate','pay']){const id='harvest-'+kind;s.targets[id]={...structuredClone(s.targets['customs-'+kind]),location:loc};s.targets[id].context.requiresKnowledge=[fact];actions[id]={law,kind};}
 registerJustice(s,{justiceLaws:{[law]:{jurisdiction:court,location:loc,fact,fine:3}},justiceActions:actions});
 s.actors[who].agency.goals[0].repeat=true;s.actors[who].knowledge.push(fact);
 for(const id of [investigator,judge]){s.actors[id].location=loc;s.actors[id].knowledge.push(fact);s.actors[id].attribute=100;}
 validate(s);
 const balance=s.economy.balances[who];let n=s;
 for(let i=0;i<3;i++){
  n.actors[who].agency.routine.nextAt=n.time;
  n=lockedGameplayOperation(n,{...wait(n,1800),requestId:'harvest-player-'+i},'player',{worldTurns:1}).state;
  assert.equal(n.biospheres[region].populations[species],4-i);assert.equal(n.economy.balances[who],balance);validate(n);
 }
 const cases=Object.entries(n.justiceCases).filter(([,c])=>c.offenseTarget===target);assert.equal(cases.length,2);assert.ok(cases.every(([,c])=>c.status==='uninvestigated'&&c.suspect===who));
 assert.equal(justiceView(n,investigator).justiceCases,undefined);assert.equal(justiceOptions(n,investigator).length,0);
 n.actors[investigator].knowledge.push(lead);assert.equal(justiceOptions(n,investigator).length,2);
 const [caseId]=cases[0];
 function procedure(actor,kind){const a=n.actors[actor];a.agency.goals=[];a.agency.routine.nextAt=n.time;a.agency.personality.diligence=100;const q={campaignId:n.campaignId,actorId:actor,requestId:'legal-'+kind,expectedRevision:n.revision,rulesVersion:n.rulesVersion,intent:'npc-turn',targetId:actor};const r=resolve(n,q,a.controller);assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);assert.equal(r.result.justice?.kind,kind,JSON.stringify(r.result));assert.equal(r.result.justice.caseId,caseId);n=r.state;validate(n);}
 procedure(investigator,'investigate');procedure(judge,'adjudicate');assert.equal(n.justiceCases[caseId].status,'assessed');assert.equal(n.economy.balances[who],balance);assert.equal(n.justiceCases[cases[1][0]].status,'uninvestigated');
});

function cooperativeWorld(){
 const s=world();for(const id of ['b','c']){s.actors[id].location='town';s.actors[id].agency.goals=[];s.actors[id].agency.personality.compassion=80;}
 s.actors.d={...structuredClone(s.actors.c),living:ordinaryHuman('Third participant')};s.actors.d.agency.goals=[];
 s.targets.greeting={location:'town',progress:0,social:{npc:'c',kind:'greet',seconds:6}};
 return s;
}
test('one remote conversation occupies both participants without consuming their independent resources',()=>{
 const s=cooperativeWorld();s.actors.b.agency.goals=[{id:'chat',intent:'interact',targetId:'greeting',motive:'social',priority:100,repeat:false,done:false}];
 s.targets['c-practice'].location='town';s.actors.c.agency.goals=[{id:'practice',intent:'practice',targetId:'c-practice',motive:'growth',priority:100,repeat:false,done:false}];
 const out=lockedGameplayOperation(s,wait(s,60),'player',{worldTurns:2}).state;
 assert.equal(out.time,60);assert.equal(receipts(out).length,1);assert.equal(receipts(out)[0].social.npcId,'c');assert.equal(receipts(out)[0].concurrent.worldElapsed,0);
 assert.equal(out.actors.c.mana,100);assert.equal(out.actors.c.agency.goals[0].done,false);assert.equal(out.actors.c.agency.routine.nextAt,61);validate(out);
});
test('remote consented treatment uses actual healing and supplies and occupies the patient',()=>{
 const s=cooperativeWorld();s.actors.c.living.health.hp=50;
 s.targets.aid={location:'town',progress:0,healthCare:{kind:'treat',patient:'c',hp:10,cost:2,seconds:6,uses:1,consentWindow:100,consentSeconds:1}};
 s.actors.b.agency.goals=[{id:'heal',intent:'treat',targetId:'aid',motive:'aid',priority:100,repeat:false,done:false}];
 // Establish consent by the actual autonomous request, not a synthetic grant.
 const consent=resolveScheduledNpcTurn(s,'world');assert.equal(consent.result.social.outcome,'accepted');assert.equal(consent.result.npcAction.intent,'request-care');
 const n=consent.state;n.actors.b.agency.routine.nextAt=n.time;
 const out=lockedGameplayOperation(n,wait(n,60),'player',{worldTurns:2}).state;
 assert.equal(out.time,n.time+60);assert.equal(out.actors.c.living.health.hp,60);assert.equal(out.targets.aid.healthCare.uses,0);assert.equal(out.actors.b.mana,98);assert.equal(out.actors.c.agency.consents.length,0);
 assert.equal(receipts(out).at(-1).concurrent.worldElapsed,0);validate(out);
});
function lessonWorld(accept=true){
 let s=cooperativeWorld();
 s.world={gm:'gm',entities:{guild:{kind:'guild',name:'Smiths Guild',summary:'Local training',links:[],revision:0}},facts:{'fact-lesson':{entityId:'guild',kind:'fact',text:'A master offers supervised tempering.',discovery:'narrative',revision:0}}};
 s.economy={balances:{a:10,b:10,c:0,d:10,guild:100},professions:{smith:{skills:['temper'],qualifications:['license'],levels:[{cp:0,title:'Apprentice'}]}}};
 s.actors.c.career={smith:{cp:20,skills:['temper'],qualifications:['license'],reputation:5,mastery:{temper:60}}};
 for(const id of ['b','c','d']){s.actors[id].knowledge.push('fact-lesson');s.actors[id].attribute=100;}
 s.actors.c.agency.relationships=Object.fromEntries(['b','d'].map(id=>[id,{trust:60,respect:20,affection:0,fear:0,resentment:0,loyalty:0,dependence:0,compatibility:0}]));
 s.targets.lesson={location:'town',progress:0,profession:{kind:'apprentice',profession:'smith',minimumCP:0,cost:1,seconds:6,dc:1,cp:4,uses:3,requiresSkills:[],requiresQualifications:[],wage:0,fee:3,employer:'guild',reputation:1,skill:'temper',mentor:{actor:'c',fact:'fact-lesson',mastery:{temper:50},qualification:'license'}}};
 for(const id of ['b','d']){
  const a=s.actors[id];a.agency.goals=[{id:'ask',intent:'interact',targetId:'greeting',motive:'growth',priority:100,repeat:false,done:false,inputs:{purpose:'request-mentorship',target:'lesson',utterance:'Will you teach me?'}}];
 }
 if(!accept)return s;
 const first=resolveScheduledNpcTurn(s,'world');assert.equal(first.result.social.mentorship.kind,'accepted');
 const second=resolveScheduledNpcTurn(first.state,'world');assert.equal(second.result.social.mentorship.kind,'accepted');
 s=second.state;for(const id of ['b','d'])s.actors[id].agency.routine.nextAt=s.time;
 return s;
}
test('two independently accepted lessons fit consecutive nonoverlapping slots in one elapsed interval',()=>{
 const s=lessonWorld(),out=lockedGameplayOperation(s,wait(s,60),'player',{worldTurns:4}).state;
 assert.equal(out.time,s.time+60);assert.equal(out.targets.lesson.profession.uses,1);assert.equal(out.economy.balances.b,7);assert.equal(out.economy.balances.d,7);
 const lessons=receipts(out).filter(r=>r.occupation?.mentorship);assert.equal(lessons.length,2);
 assert.deepEqual(lessons.map(r=>r.concurrent),[{startedAt:s.time,completedAt:s.time+6,worldElapsed:0,settledAt:out.time},{startedAt:s.time+6,completedAt:s.time+12,worldElapsed:0,settledAt:out.time}]);
 assert.equal(out.actors.c.agency.memory.at(-1).outcome,'lesson-taught');assert.equal(out.actors.c.agency.routine.nextAt,out.time+1);validate(out);
});
test('insufficient shared time defers a second lesson without fees or premature progress',()=>{
 const s=lessonWorld(),out=lockedGameplayOperation(s,wait(s,9),'player',{worldTurns:4}).state;
 assert.equal(out.time,s.time+9);assert.equal(out.targets.lesson.profession.uses,2);assert.equal(out.economy.balances.b,7);assert.equal(out.economy.balances.d,10);
 assert.equal(out.actors.d.agency.routine.pending.startedAt,s.time+6);validate(out);
 const next=lockedGameplayOperation(out,{...wait(out,3),requestId:'second-lesson'},'player',{worldTurns:4}).state;
 assert.equal(next.time,s.time+12);assert.equal(next.targets.lesson.profession.uses,1);assert.equal(next.economy.balances.d,7);assert.deepEqual(next.actors.d.career.smith.skills,['temper']);validate(next);
});
test('cooperative lesson accumulates short turns but a changed teacher invalidates old credit',()=>{
 const s=lessonWorld();s.actors.d.agency.routine.nextAt=s.time+120;
 const first=lockedGameplayOperation(s,wait(s,3),'player',{worldTurns:1}).state;
 assert.equal(first.actors.b.agency.routine.pending.startedAt,s.time);assert.equal(first.economy.balances.b,10);
 const next=lockedGameplayOperation(first,{...wait(first,3),requestId:'lesson-end'},'player',{worldTurns:1}).state;
 assert.equal(next.time,s.time+6);assert.equal(next.economy.balances.b,7);assert.equal(next.actors.c.agency.memory.at(-1).outcome,'lesson-taught');validate(next);
 const changed=structuredClone(first);changed.actors.c.attribute++;
 const deferred=lockedGameplayOperation(changed,{...wait(changed,3),requestId:'changed-teacher'},'player',{worldTurns:1}).state;
 assert.equal(deferred.economy.balances.b,10);assert.equal(deferred.actors.b.agency.routine.pending.startedAt,first.time);validate(deferred);
});

function remoteLoanWorld(){
 const s=cooperativeWorld();s.economy={balances:{a:0,b:0,c:10,d:0},professions:{}};
 s.actors.c.agency.relationships.b={trust:80,respect:20,affection:0,fear:0,resentment:0,loyalty:0,dependence:0,compatibility:0};
 s.actors.b.agency.goals=[{id:'borrow',intent:'interact',targetId:'greeting',motive:'growth',priority:100,repeat:false,done:false,inputs:{purpose:'request-loan',amount:4,days:2,utterance:'Can you lend me four coins?'}}];return s;
}
test('remote loan negotiation accumulates time and issues only one real loan with a settlement-relative deadline',()=>{
 const s=remoteLoanWorld(),first=lockedGameplayOperation(s,wait(s,3),'player',{worldTurns:1}).state;
 assert.equal(first.time,3);assert.equal(first.economy.balances.b,0);assert.equal(first.actors.b.agency.routine.pending.startedAt,0);
 const next=lockedGameplayOperation(first,{...wait(first,3),requestId:'finish-loan'},'player',{worldTurns:1}).state;
 assert.equal(next.time,6);assert.equal(next.economy.balances.b,4);assert.equal(next.economy.balances.c,6);const r=receipts(next)[0];assert.equal(r.social.loan.due,6+2*86400);assert.equal(r.concurrent.worldElapsed,0);validate(next);
});
test('remote loan refusal is an actual response with no transfer or artificial time',()=>{
 const s=remoteLoanWorld();s.actors.c.agency.relationships.b.trust=-50;const out=lockedGameplayOperation(s,wait(s,60),'player',{worldTurns:1}).state;
 assert.equal(out.time,60);assert.equal(out.economy.balances.b,0);assert.equal(out.economy.balances.c,10);assert.equal(receipts(out)[0].social.outcome,'declined');assert.equal(receipts(out)[0].social.loan,undefined);validate(out);
});
test('autonomous remote care requests grant consent without granting treatment or advancing the clock',()=>{
 const s=cooperativeWorld();s.actors.c.living.health.hp=50;s.targets.aid={location:'town',progress:0,healthCare:{kind:'treat',patient:'c',hp:10,cost:2,seconds:6,uses:1,consentWindow:100,consentSeconds:1}};
 s.actors.b.agency.goals=[{id:'heal',intent:'treat',targetId:'aid',motive:'aid',priority:100,repeat:false,done:false}];
 const out=lockedGameplayOperation(s,wait(s,60),'player',{worldTurns:1}).state;assert.equal(out.time,60);assert.equal(out.actors.c.living.health.hp,50);assert.equal(out.targets.aid.healthCare.uses,1);assert.equal(out.actors.c.agency.consents[0].expiresAt,160);assert.equal(receipts(out)[0].social.outcome,'accepted');validate(out);
});
test('remote party invitations use independent acceptance and members follow a witnessed route on their own time',()=>{
 let s=remoteLoanWorld();s.actors.c.agency.personality.diligence=80;
 s.actors.b.agency.goals[0].inputs={purpose:'invite-party',rewardShare:25,expenseShare:25,utterance:'Shall we travel together?'};
 s=lockedGameplayOperation(s,wait(s,60),'player',{worldTurns:1}).state;
 const invite=receipts(s)[0];assert.equal(invite.social.party.kind,'accepted');assert.equal(invite.concurrent.worldElapsed,0);assert.equal(invite.social.party.revision,invite.revision);assert.equal(s.time,60);
 s.targets.road={location:'town',progress:0,travel:{to:'village',cost:3,seconds:6,requires:['walk']}};
 s.actors.b.agency.goals=[{id:'walk',targetId:'road',intent:'move',motive:'duty',priority:100,repeat:false,done:false}];s.actors.b.agency.routine.nextAt=s.time;
 s=lockedGameplayOperation(s,{...wait(s,60),requestId:'leader-travel'},'player',{worldTurns:1}).state;
 assert.equal(s.time,120);assert.equal(s.actors.b.location,'village');assert.equal(s.actors.c.location,'town');assert.equal(s.actors.b.mana,97);assert.equal(s.actors.c.mana,100);
 s=lockedGameplayOperation(s,{...wait(s,60),requestId:'follower-travel'},'player',{worldTurns:1}).state;
 assert.equal(s.time,180);assert.equal(s.actors.c.location,'village');assert.equal(s.actors.c.mana,97);assert.equal(receipts(s).at(-1).concurrent.worldElapsed,0);validate(s);
});
test('remote mentorship request creates a real agreement with no premature lesson or fee',()=>{
 const s=lessonWorld(false),out=lockedGameplayOperation(s,wait(s,60),'player',{worldTurns:2}).state;
 const rs=receipts(out);assert.equal(out.time,60);assert.equal(rs.length,2);assert.ok(rs.every(r=>r.social.mentorship.kind==='accepted'&&r.social.mentorship.until===60+86400&&r.concurrent.worldElapsed===0));
 assert.equal(out.targets.lesson.profession.uses,3);assert.equal(out.economy.balances.b,10);assert.equal(out.economy.balances.d,10);validate(out);
});
function remotePartyReady(){
 let s=remoteLoanWorld();s.actors.c.agency.personality.diligence=80;
 s.actors.b.agency.goals[0].inputs={purpose:'invite-party',rewardShare:25,expenseShare:25,utterance:'Shall we travel together?'};
 s=lockedGameplayOperation(s,wait(s,60),'player',{worldTurns:1}).state;
 s.targets.road={location:'town',progress:0,travel:{to:'village',cost:3,seconds:6,requires:['walk']}};
 s.actors.b.agency.goals=[{id:'walk',targetId:'road',intent:'move',motive:'duty',priority:100,repeat:false,done:false}];s.actors.b.agency.routine.nextAt=s.time;
 return s;
}
test('a remote willing companion can independently follow a witnessed departure in the same interval',()=>{
 const s=remotePartyReady(),out=lockedGameplayOperation(s,{...wait(s,60),requestId:'together'},'player',{worldTurns:2}).state;
 assert.equal(out.time,s.time+60);assert.equal(out.actors.b.location,'village');assert.equal(out.actors.c.location,'village');
 assert.equal(out.actors.b.mana,97);assert.equal(out.actors.c.mana,97);
 const moves=receipts(out).filter(r=>r.movement);assert.equal(moves.length,2);assert.deepEqual(moves[0].concurrent,moves[1].concurrent);validate(out);
});
test('group travel cannot bypass an independently chosen alternative or an unaffordable route',()=>{
 for(const mode of ['cost','alternative']){
  const s=remotePartyReady();if(mode==='cost')s.actors.c.mana=0;else{s.actors.c.agency.personality.ambition=100;s.actors.c.agency.personality.diligence=0;s.targets.study={location:'town',progress:0};s.actors.c.agency.goals=[{id:'study',intent:'practice',targetId:'study',motive:'growth',priority:100,repeat:false,done:false}];}
  const out=lockedGameplayOperation(s,{...wait(s,60),requestId:'independent-'+mode},'player',{worldTurns:2}).state;
  assert.equal(out.actors.b.location,'village');assert.equal(out.actors.c.location,'town');assert.equal(receipts(out).filter(r=>r.movement).length,1);validate(out);
 }
});
function remoteFight(){
 const s=world();s.world={gm:'gm',entities:{},facts:{}};s.actors.b.location=s.actors.c.location='battlefield';s.actors.b.attribute=200;
 for(const id of ['b','c'])s.actors[id].agency.goals=[];
 s.targets.strike={location:'battlefield',progress:0,context:{actorId:'b',description:'Registered remote attack',dc:1,cost:3,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'c',damage:30,damageKind:'kinetic',tempo:'committed'}};
 s.actors.b.agency.goals=[{id:'strike',targetId:'strike',intent:'attempt',motive:'survival',priority:100,repeat:false,done:false}];
 return s;
}
test('remote registered combat settles the actual roll, cost, injury and recovery without additional time',()=>{
 const s=remoteFight(),direct=resolveScheduledNpcTurn(s,'world'),out=lockedGameplayOperation(s,wait(s,60),'player',{worldTurns:2});
 const r=receipts(out.state)[0];assert.equal(out.state.time,60);assert.equal(out.state.revision,2);assert.equal(r.roll,direct.result.roll);assert.equal(r.combat.damage,direct.result.combat.damage);assert.equal(out.state.actors.c.living.health.hp,direct.state.actors.c.living.health.hp);assert.equal(out.state.actors.b.mana,97);assert.equal(out.state.actors.b.combatRecovery.until,65);assert.equal(out.state.targets.strike.context.uses,0);assert.equal(out.result.gameplayIncoming,undefined);assert.deepEqual(r.concurrent,{startedAt:55,completedAt:60,worldElapsed:0});assert.equal(out.state.rng,direct.state.rng);validate(out.state);
});
test('a remote strike cannot run ahead of available time, and an injured target cannot execute a second overlapping routine',()=>{
 const s=remoteFight();s.actors.c.agency.goals=[{id:'practice',intent:'practice',targetId:'c-practice',motive:'growth',priority:100,repeat:false,done:false}];s.targets['c-practice'].location='battlefield';
 const short=lockedGameplayOperation(s,wait(s,3),'player',{worldTurns:1,maxSeconds:3}).state;assert.equal(short.time,3);assert.equal(short.actors.c.living.health.hp,100);assert.equal(short.actors.b.mana,100);assert.equal(short.targets.strike.context.uses,1);validate(short);
 const out=lockedGameplayOperation(s,wait(s,60),'player',{worldTurns:2}).state;assert.equal(out.time,60);assert.equal(out.actors.c.mana,100);assert.equal(out.targets['c-practice'].progress,0);assert.equal(out.actors.c.agency.goals[0].done,false);assert.equal(out.actors.c.agency.memory.at(-1).outcome,'attacked-hit');validate(out);
});
test('lethal remote attack uses the actual lifecycle and does not expose private combat to the player',()=>{
 const s=remoteFight();s.targets.strike.combat.damage=200;s.targets.strike.combat.fatal=true;s.lifecycles={c:{ageSeconds:30*31536000,registeredAt:0}};
 const out=lockedGameplayOperation(s,wait(s,60),'player',{worldTurns:1});assert.equal(out.state.time,60);assert.equal(out.state.actors.c.living.health.hp,0);assert.equal(out.state.lifecycles.c.death.targetId,'strike');assert.equal(out.result.combat,undefined);assert.equal(out.result.gameplayIncoming,undefined);validate(out.state);
});
test('opposed remote attack uses the same actual random roll and failed costs as the ordinary resolver',()=>{
 const s=remoteFight();s.actors.b.attribute=10;s.actors.c.attribute=100;const direct=resolveScheduledNpcTurn(s,'world'),out=lockedGameplayOperation(s,wait(s,60),'player',{worldTurns:1}).state,r=receipts(out)[0];
 assert.equal(out.time,60);assert.ok(Number.isInteger(r.roll));assert.equal(r.roll,direct.result.roll);assert.equal(r.success,false);assert.equal(r.combat.damage,0);assert.equal(out.actors.b.mana,97);assert.equal(out.actors.c.living.health.hp,100);assert.equal(out.rng,direct.state.rng);validate(out);
});
test('remote attack can occupy contiguous short intervals but no premature damage or expenditure',()=>{
 const s=remoteFight(),first=lockedGameplayOperation(s,wait(s,3),'player',{worldTurns:1}).state;
 assert.equal(first.time,3);assert.equal(first.actors.b.agency.routine.pending.startedAt,0);assert.equal(first.actors.b.mana,100);assert.equal(first.actors.c.living.health.hp,100);validate(first);
 const next=lockedGameplayOperation(JSON.parse(JSON.stringify(first)),{...wait(first,2),requestId:'strike-complete'},'player',{worldTurns:1}).state;
 assert.equal(next.time,5);assert.equal(next.actors.c.living.health.hp,70);assert.equal(next.actors.b.mana,97);assert.equal(next.actors.b.agency.routine.pending,undefined);validate(next);
});

function remoteGroupFight(mode='cover'){
 const s=remoteFight();
 const provider=structuredClone(s.actors.c);provider.living=ordinaryHuman('Supporter');provider.attribute=200;provider.agency.goals=[{id:'support',targetId:'support',intent:'attempt',motive:'aid',priority:100,repeat:false,done:false}];s.actors.d=provider;
 s.actors.b.agency.routine.nextAt=1;
 s.targets.support={location:'battlefield',progress:0,context:{actorId:'d',description:'Registered remote support',dc:1,cost:2,seconds:3,uses:1,requiresKnowledge:[],successFacts:[]},combat:mode==='cover'?{kind:'team',mode:'cover',ally:'c',against:'kinetic'}:{kind:'team',mode:'opening',mission:'strike'}};
 return s;
}
for(const mode of ['cover','opening'])test('remote '+mode+' is established and consumed by a separately resolved strike in elapsed time',()=>{
 const s=remoteGroupFight(mode),first=lockedGameplayOperation(s,wait(s,5),'player',{worldTurns:2});
 assert.equal(first.state.time,5);assert.equal(first.state.revision,2);assert.equal(first.state.actors.d.mana,98);assert.equal(first.state.actors.c.living.health.hp,100);assert.equal(first.state.actors.b.mana,100);assert.ok(first.state.actors.d.combatTeam);assert.equal(receipts(first.state)[0].combat.mode,mode);validate(first.state);
 const direct=resolveScheduledNpcTurn(first.state,'world'),q={...wait(first.state,5),requestId:'group-strike'},out=lockedGameplayOperation(first.state,q,'player',{worldTurns:2}),r=receipts(out.state).at(-1);
 assert.equal(out.state.time,10);assert.equal(out.state.revision,4);assert.equal(r.roll,direct.result.roll);assert.deepEqual(r.combat.coordination,direct.result.combat.coordination);assert.equal(r.combat.coordination[mode],'d');assert.equal(r.combat.damage,mode==='cover'?23:30);assert.equal(out.state.actors.d.combatTeam,undefined);assert.equal(out.state.actors.d.mana,98);assert.equal(out.state.actors.b.mana,97);assert.equal(out.result.gameplayIncoming,undefined);assert.equal(lockedGameplayOperation(out.state,q,'player',{worldTurns:2}).state,out.state);validate(out.state);
});
test('remote flanking is an actual paid positioning action, not an automatic bonus',()=>{
 const s=remoteFight(),attack=s.actors.b.agency.goals[0];s.targets.flank={location:'battlefield',progress:0,context:{actorId:'b',description:'Take a flanking position',dc:1,cost:2,seconds:3,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'position',mode:'flanking',opponent:'c'}};
 s.actors.b.agency.goals=[{...attack,id:'flank',targetId:'flank'},attack];s.actors.b.agency.routine.interval=1;
 const first=lockedGameplayOperation(s,wait(s,3),'player',{worldTurns:1}).state;
 assert.equal(first.time,3);assert.equal(first.actors.b.mana,98);assert.equal(first.actors.b.combatPosition.targetId,'flank');assert.equal(first.actors.c.living.health.hp,100);validate(first);
 const out=lockedGameplayOperation(first,{...wait(first,6),requestId:'flanked-strike'},'player',{worldTurns:1}).state,r=receipts(out).at(-1);
 assert.equal(out.time,9);assert.equal(r.combat.coordination.attackerPosition,'flanking');assert.equal(r.combat.coordination.adjustment,-2);assert.equal(out.actors.b.mana,95);assert.equal(out.actors.c.living.health.hp,70);validate(out);
});

function remoteControlFight(){
 const s=remoteFight();
 for(const [id,x] of [['b',0],['c',1]]){
  s.actors[id].combatCoordinates={location:'battlefield',x,y:0};
  Object.assign(s.actors[id].living.health,{stamina:40,maxStamina:100});
 }
 s.actors.b.agency.routine.interval=1;
 s.actors.c.agency.routine.nextAt=100;
 Object.assign(s.actors.b.agency.personality,{ambition:20,compassion:90});
 s.targets.grapple={location:'battlefield',progress:0,context:{actorId:'b',description:'Contested physical hold',dc:1,cost:1,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'control',mode:'grapple',opponent:'c',requires:['grip','movement'],repeatable:true}};
 s.actors.b.agency.goals=[{id:'grapple',targetId:'grapple',intent:'attempt',motive:'survival',priority:100,repeat:false,done:false}];
 return s;
}
test('remote contested restraint uses the original roll and contact deadline, and permits independent release',()=>{
 const s=remoteControlFight(),direct=resolveScheduledNpcTurn(s,'world'),q=wait(s,5),first=lockedGameplayOperation(s,q,'player',{worldTurns:2}).state,r=receipts(first)[0];
 assert.equal(first.time,5);assert.equal(first.revision,2);assert.equal(r.roll,direct.result.roll);assert.equal(r.success,true);assert.equal(r.combat.until,17);assert.equal(first.actors.c.combatHold.until,17);assert.equal(first.actors.c.combatHold.holder,'b');assert.equal(first.actors.b.mana,100);assert.equal(r.manaDelta,0);assert.equal(r.staminaDelta,-5);assert.equal(first.actors.b.living.health.stamina,35);assert.equal(first.actors.b.living.health.stamina,direct.state.actors.b.living.health.stamina);assert.equal(first.actors.c.living.health.hp,100);validate(first);
 const next={...wait(first,2),requestId:'remote-release'},out=lockedGameplayOperation(first,next,'player',{worldTurns:1}),release=receipts(out.state).at(-1);
 assert.equal(out.state.time,7);assert.equal(release.combat.mode,'release');assert.equal(release.combat.established,true);assert.equal(out.state.actors.c.combatHold,undefined);assert.equal(out.state.actors.b.mana,100);assert.equal(out.state.actors.b.living.health.stamina,35);assert.equal(release.manaDelta,0);assert.equal(out.result.gameplayIncoming,undefined);assert.equal(lockedGameplayOperation(out.state,next,'player',{worldTurns:1}).state,out.state);validate(out.state);
});
test('remote movement changes actual combat coordinates and respects available duration',()=>{
 const s=remoteControlFight();s.targets.step={location:'battlefield',progress:0,context:{actorId:'b',description:'Move to another position',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'reposition',from:{x:0,y:0},to:{x:1,y:1},requires:['movement']}};
 s.actors.b.agency.goals=[{id:'step',targetId:'step',intent:'attempt',motive:'survival',priority:100,repeat:false,done:false}];
 const direct=resolveScheduledNpcTurn(s,'world');assert.ok(direct.result.combat.moved);
 const short=lockedGameplayOperation(s,wait(s,1),'player',{worldTurns:1}).state;assert.equal(short.time,1);assert.equal(short.actors.b.combatCoordinates.x,0);assert.equal(short.actors.b.mana,100);validate(short);
 const out=lockedGameplayOperation(s,wait(s,direct.result.elapsed),'player',{worldTurns:1}).state,r=receipts(out)[0];
 assert.equal(out.time,direct.result.elapsed);assert.deepEqual(out.actors.b.combatCoordinates,direct.state.actors.b.combatCoordinates);assert.equal(r.combat.arrivedAt,out.time);assert.equal(out.actors.b.mana,direct.state.actors.b.mana);assert.equal(out.actors.b.living.health.stamina,direct.state.actors.b.living.health.stamina);validate(out);
});
test('remote voluntary surrender is a separate paid-time choice and does not imply capture',()=>{
 const s=remoteControlFight();s.targets.surrender={location:'battlefield',progress:0,context:{actorId:'b',description:'Choose to yield',dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'control',mode:'surrender',opponent:'c',requires:[],repeatable:true}};
 s.actors.b.agency.goals=[{id:'yield',targetId:'surrender',intent:'attempt',motive:'survival',priority:100,repeat:false,done:false}];
 const out=lockedGameplayOperation(s,wait(s,3),'player',{worldTurns:1}).state,r=receipts(out)[0];
 assert.equal(out.time,3);assert.equal(r.combat.established,true);assert.equal(r.combat.until,18);assert.equal(out.actors.b.combatSurrender.recipient,'c');assert.equal(out.actors.b.combatHold,undefined);assert.equal(out.actors.c.combatHold,undefined);assert.equal(out.actors.b.mana,100);validate(out);
});

for(const practiceFirst of [false,true])test('unrelated residents can practice during a separate remote fight'+(practiceFirst?' even when scheduled first':''),()=>{
 const s=remoteFight();s.actors.d=structuredClone(s.actors.c);s.actors.d.living=ordinaryHuman('Independent resident');
 s.targets['d-practice']={location:'battlefield',progress:0};s.actors.d.agency.goals=[{id:'practice',targetId:'d-practice',intent:'practice',motive:'growth',priority:100,repeat:false,done:false}];
 if(practiceFirst)s.actors.b.agency.routine.nextAt=1;
 const out=lockedGameplayOperation(s,wait(s,60),'player',{worldTurns:2}),r=receipts(out.state);
 assert.equal(out.state.time,60);assert.equal(out.state.revision,3);assert.equal(r.length,2);assert.equal(r[0].npcAction.targetId,practiceFirst?'d-practice':'strike');assert.ok(r.every(x=>x.concurrent.worldElapsed===0));
 assert.equal(out.state.actors.b.mana,97);assert.equal(out.state.actors.c.living.health.hp,70);assert.equal(out.state.actors.d.mana,90);assert.equal(out.state.actors.d.living.health.hp,100);assert.equal(out.state.actors.d.agency.goals[0].done,true);assert.equal(out.result.gameplayIncoming,undefined);validate(out.state);
});

function mixedDurationWorld(){
 const s=world();s.world={gm:'gm',entities:{},facts:{}};
 for(const id of ['b','c'])s.actors[id].location='yard';
 s.targets['b-practice'].location='yard';
 s.targets['c-short']={location:'yard',progress:0,context:{actorId:'c',description:'Complete a brief personal task',dc:1,cost:2,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]}};
 s.actors.c.agency.goals=[{id:'short',targetId:'c-short',intent:'attempt',motive:'growth',priority:100,repeat:false,done:false}];
 // The first actor could choose a shorter task but actually prefers practice.
 s.targets['b-short']={location:'yard',progress:0,context:{...s.targets['c-short'].context,actorId:'b'}};
 s.actors.b.agency.goals.push({id:'short',targetId:'b-short',intent:'attempt',motive:'growth',priority:1,repeat:false,done:false});
 return s;
}
test('a due but overlong goal cannot block another autonomous actor whose chosen action fits the ceiling',()=>{
 const s=mixedDurationWorld(),before=JSON.stringify(s);
 const ordinary=resolveScheduledNpcTurn(s,'world');assert.equal(ordinary.result.npcAction.targetId,'b-practice');
 const out=resolveScheduledNpcTurn(s,'world',{completeBy:2});assert.equal(out.result.status,'committed');assert.equal(out.result.npcAction.targetId,'c-short');assert.equal(out.state.time,2);
 assert.deepEqual(out.state.actors.b,s.actors.b);assert.deepEqual(out.state.targets['b-short'],s.targets['b-short']);
 assert.equal(out.state.actors.c.mana,98);assert.equal(out.state.targets['c-short'].context.uses,0);assert.equal(JSON.stringify(s),before);validate(out.state);
 assert.equal(resolveScheduledNpcTurn(out.state,'world',{completeBy:3}),null);
 const resumed=resolveScheduledNpcTurn(out.state,'world',{completeBy:8});assert.equal(resumed.result.npcAction.targetId,'b-practice');assert.equal(resumed.state.time,8);validate(resumed.state);
});
test('bounded player activity leaves room for an independently fitting local NPC action',()=>{
 const s=mixedDurationWorld(),q=wait(s,1),opts={worldTurns:2,maxSeconds:3},out=lockedGameplayOperation(s,q,'player',opts);
 assert.equal(out.state.time,3);assert.equal(out.state.revision,2);assert.equal(out.result.activity.remaining,0);
 assert.deepEqual(out.state.actors.b,s.actors.b);assert.equal(out.state.actors.c.mana,98);
 const r=receipts(out.state)[0];assert.equal(r.npcAction.targetId,'c-short');assert.equal(r.concurrent,undefined);
 assert.equal(lockedGameplayOperation(out.state,q,'player',opts).state,out.state);validate(out.state);
});
