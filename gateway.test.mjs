import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,readFileSync,copyFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {currentFixture as fixture,fixture as legacyFixture,resolve,validate,view,inspectLocalActions} from './engine.mjs';
import {emptyWorld} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {dialogueRequest} from './gameplay.mjs';
import {dispatchGateway} from './gateway.mjs';
import {currentArcaneSetup as arcaneSetup} from './arcane-test-fixture.mjs';
test('gateway separate processes, campaign isolation and backup restoration',()=>{const d=mkdtempSync(join(tmpdir(),'elyndra-gateway-'));try{for(const id of ['alpha','beta'])writeFileSync(join(d,id+'.json'),JSON.stringify(fixture(id)),{mode:0o600});const call=(q,principal='player')=>spawnSync(process.execPath,[new URL('./gateway.mjs',import.meta.url).pathname,d,principal],{input:JSON.stringify(q),encoding:'utf8'});const q={requestId:'one',campaignId:'alpha',expectedRevision:0,actorId:'a',intent:'practice',targetId:'stone',rulesVersion:'b02b'};const b=readFileSync(join(d,'beta.json'),'utf8');const first=call(q);assert.equal(first.status,0,first.stderr);assert.equal(JSON.parse(first.stdout).status,'committed');assert.equal(readFileSync(join(d,'beta.json'),'utf8'),b);copyFileSync(join(d,'alpha.json'),join(d,'backup.json'));rmSync(join(d,'alpha.json'));copyFileSync(join(d,'backup.json'),join(d,'alpha.json'));assert.deepEqual(JSON.parse(call(q).stdout),JSON.parse(first.stdout));assert.equal(JSON.parse(call(q,'other').stdout).reason,'unauthorized');assert.notEqual(call({...q,campaignId:'../alpha'}).status,0);assert.equal(JSON.parse(call({campaignId:'alpha',actorId:'a',intent:'view'}).stdout).mana,90);}finally{rmSync(d,{recursive:true,force:true});}});

test('trusted gateway schedules an owned NPC without mutating the save',()=>{const d=mkdtempSync(join(tmpdir(),'elyndra-routine-'));try{const s=fixture('alpha');s.actors.b={...structuredClone(s.actors.a),controller:'world',living:ordinaryHuman('NPC'),agency:{personality:{ambition:50,diligence:50,caution:50,compassion:50,sociability:50},relationships:{},goals:[{id:'train',targetId:'stone',intent:'practice',motive:'growth',priority:10,repeat:true,done:false}],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:10,nextAt:0}}};const path=join(d,'alpha.json'),before=JSON.stringify(s);writeFileSync(path,before);const call=(q,principal)=>{const r=spawnSync(process.execPath,[new URL('./gateway.mjs',import.meta.url).pathname,d,principal],{input:JSON.stringify(q),encoding:'utf8'});assert.equal(r.status,0,r.stderr);return JSON.parse(r.stdout);};const query={campaignId:'alpha',intent:'next-npc'};assert.equal(call(query,'player'),null);const request=call(query,'world');assert.equal(request.actorId,'b');assert.equal(readFileSync(path,'utf8'),before);assert.equal(call(request,'world').status,'committed');assert.equal(call(query,'world'),null);assert.equal(JSON.parse(readFileSync(path)).actors.b.agency.routine.nextAt,16);}finally{rmSync(d,{recursive:true,force:true});}});


test('local gameplay gateway commits the player and autonomous NPC together, replaying without a second turn',()=>{
 const d=mkdtempSync(join(tmpdir(),'elyndra-play-'));try{
 const s=fixture('alpha');s.actors.a.living=ordinaryHuman('Traveller');s.actors.b={...structuredClone(s.actors.a),controller:'world',living:ordinaryHuman('Neighbour'),agency:{personality:{ambition:50,diligence:50,caution:50,compassion:50,sociability:50},relationships:{},goals:[{id:'train',targetId:'stone',intent:'practice',motive:'growth',priority:10,repeat:true,done:false}],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:10,nextAt:0}}};
 const path=join(d,'alpha.json');writeFileSync(path,JSON.stringify(s));
 const call=(q,p='player')=>spawnSync(process.execPath,[new URL('./gateway.mjs',import.meta.url).pathname,d,p],{input:JSON.stringify(q),encoding:'utf8'});
 const read=q=>{const r=call(q);assert.equal(r.status,0,r.stderr);return JSON.parse(r.stdout);};
 const scope={campaignId:'alpha',actorId:'a'},before=readFileSync(path,'utf8');assert.equal(read({...scope,intent:'gameplay-view'}).revision,0);assert.deepEqual(read({...scope,intent:'gameplay-options'}).options,[]);assert.equal(readFileSync(path,'utf8'),before);
 const action={...scope,requestId:'opening-play',expectedRevision:0,rulesVersion:'b02b',intent:'practice',targetId:'stone'},q={...scope,intent:'gameplay-turn',action,worldTurns:1};
 const first=read(q),after=readFileSync(path,'utf8'),n=JSON.parse(after);assert.equal(first.status,'committed');assert.equal(first.receiptRevision,1);assert.equal(first.current.revision,2);assert.equal(n.actors.a.mana,90);assert.equal(n.actors.b.mana,90);assert.equal(Object.keys(n.history).length,2);assert.equal(n.time,12);
 assert.deepEqual(read(q),first);assert.equal(readFileSync(path,'utf8'),after);assert.equal(read({...q,action:{...action,requestId:'stale'}}).reason,'revision');assert.equal(readFileSync(path,'utf8'),after);
 assert.notEqual(call({...q,action:{...action,campaignId:'beta'}}).status,0);assert.notEqual(call({...scope,intent:'gameplay-options'},'other').status,0);
 }finally{rmSync(d,{recursive:true,force:true});}
});


test('natural dialogue gateway preserves exact player speech, independent reply and revision-bound reconciliation',()=>{
 const d=mkdtempSync(join(tmpdir(),'elyndra-dialogue-'));try{
 const s=fixture('alpha');s.actors.a.living=ordinaryHuman('Traveller');s.actors.b={...structuredClone(s.actors.a),controller:'world',living:ordinaryHuman('Neighbour'),agency:{personality:{ambition:50,diligence:50,caution:50,compassion:50,sociability:65},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:10,nextAt:0}}};
 s.targets.greet={location:'yard',progress:0,social:{npc:'b',kind:'greet',seconds:60}};
 const path=join(d,'alpha.json');writeFileSync(path,JSON.stringify(s));
 const call=(q,p='player')=>spawnSync(process.execPath,[new URL('./gateway.mjs',import.meta.url).pathname,d,p],{input:JSON.stringify(q),encoding:'utf8'});
 const read=q=>{const r=call(q);assert.equal(r.status,0,r.stderr);return JSON.parse(r.stdout);};
 const scope={campaignId:'alpha',actorId:'a'},v=read({...scope,intent:'gameplay-view'});assert.equal(v.rulesVersion,'b02b');assert.equal(v.location,'yard');assert.deepEqual(v.conversation,[{targetId:'greet',npcId:'b',name:'Neighbour'}]);
 const q={...scope,intent:'gameplay-say',requestId:'greeting',expectedRevision:v.revision,rulesVersion:v.rulesVersion,targetId:v.conversation[0].targetId,utterance:'Good morning. How are you?',worldTurns:0};
 const first=read(q);assert.equal(first.status,'committed');assert.equal(first.social.outcome,'welcomed');assert.equal(first.social.dialogue.utterance,q.utterance);assert.ok(first.social.dialogue.reply);assert.equal(first.current.time,60);assert.equal(first.current.recentDialogue[0].utterance,q.utterance);
 const after=readFileSync(path,'utf8');assert.deepEqual(read(q),first);assert.deepEqual(read({...scope,intent:'gameplay-reconcile',action:dialogueRequest(q)}),first);assert.equal(readFileSync(path,'utf8'),after);
 assert.equal(read({...q,utterance:'Different speech'}).status,'rejected');assert.equal(readFileSync(path,'utf8'),after);
 assert.notEqual(call({...q,terms:{purpose:'request-loan'}}).status,0);assert.notEqual(call({...scope,intent:'gameplay-reconcile',action:{...dialogueRequest(q),requestId:'absent'}}).status,0);
 assert.notEqual(call({campaignId:'alpha',intent:'gameplay-create',creationOptions:{playerName:'Overwrite'}},'gm').status,0);assert.equal(readFileSync(path,'utf8'),after);
 assert.notEqual(call({campaignId:'beta',intent:'gameplay-create',creationOptions:{playerName:'Unauthorized'}}).status,0);
 }finally{rmSync(d,{recursive:true,force:true});}
});


test('G03 local Arcane journey: unawakened to proven spell, known practical application, actual Circle advancement and persistent replay',()=>{
 const d=mkdtempSync(join(tmpdir(),'elyndra-arcane-'));try{
 const s=arcaneSetup('F');s.actors.a.attribute=14;
 const path=join(d,s.campaignId+'.json');writeFileSync(path,JSON.stringify(s));
 const scope={campaignId:s.campaignId,actorId:'a'};
 const call=(q,p='player')=>spawnSync(process.execPath,[new URL('./gateway.mjs',import.meta.url).pathname,d,p],{input:JSON.stringify(q),encoding:'utf8'});
 const read=(q,p='player')=>{const r=call(q,p);assert.equal(r.status,0,r.stderr);return JSON.parse(r.stdout);};
 const state=()=>JSON.parse(readFileSync(path,'utf8'));
 const query=(intent,extra={})=>read({...scope,intent,...extra});
 const act=(targetId,intent='cultivate-arcane',inputs)=>{const v=query('gameplay-view'),action={...scope,requestId:'journey-'+v.revision,expectedRevision:v.revision,rulesVersion:v.rulesVersion,targetId,intent,...(inputs?{inputs}:{})},envelope={...scope,intent:'gameplay-turn',action,worldTurns:0},result=read(envelope);assert.equal(result.status,'committed',JSON.stringify(result));assert.equal(result.success,true);return {result,envelope};};
 assert.equal(state().arcane.a.circle,-1);assert.equal(state().actors.a.mana,100);
 assert.deepEqual(query('gameplay-spell-applications').options,[]);assert.deepEqual(query('gameplay-native-applications').options,[]);
 assert.equal(query('gameplay-spell-application',{targetId:'cast',spell:'spell-1'}).ready,false);
 act('ignite');assert.equal(state().arcane.a.circle,0);
 // Trusted GM supplies only the existing narrative manual and observed
 // mechanism; no resolved fact, learned principle or spell is granted.
 const beforeKnown=state(),reveal={campaignId:s.campaignId,requestId:'observed-manual',expectedRevision:beforeKnown.revision,rulesVersion:beforeKnown.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-manual','fact-mechanism']}};
 assert.equal(read(reveal,'gm').status,'committed');
 for(const targetId of ['study-flame','study-lance','weave-1'])act(targetId);
 let record=query('gameplay-record',{records:['arcane-spells']}).status.windows[0];assert.equal(record.kind,'arcane-spells');assert.equal(record.rows.find(x=>x.label==='Flame 1').value,'Unproven');
 assert.deepEqual(query('gameplay-spell-applications').options,[]);
 act('practice-1');act('prove-1');assert.equal(state().arcane.a.spells['spell-1'].proven,true);
 record=query('gameplay-record',{records:['arcane-spells']}).status.windows[0];assert.equal(record.rows.find(x=>x.label==='Flame 1').value,'Proven');
 const before=readFileSync(path,'utf8'),list=query('gameplay-spell-applications'),option=list.options.find(x=>x.targetId==='cast');assert.ok(option);assert.equal(option.manaCost,6);
 const native=query('gameplay-native-applications').options.find(x=>x.discipline==='arcane'&&x.targetId==='cast');assert.ok(native);assert.deepEqual(native.inputs,option.inputs);assert.equal(native.manaCost,option.manaCost);assert.deepEqual(query('gameplay-native-application',{discipline:'arcane',targetId:'cast',methodId:'spell-1'}),query('gameplay-spell-application',{targetId:'cast',spell:'spell-1'}));assert.deepEqual(query('gameplay-native-design',{discipline:'arcane',design:{}}),query('gameplay-formula',{formula:{}}));assert.notEqual(call({...scope,intent:'gameplay-native-applications'},'other').status,0);assert.notEqual(call({...scope,intent:'gameplay-native-design',discipline:'constructor',design:{}}).status,0);
 const inspected=query('gameplay-spell-application',{targetId:'cast',spell:'spell-1'});assert.equal(inspected.ready,true);assert.deepEqual(inspected.inputs,option.inputs);assert.equal(readFileSync(path,'utf8'),before);
 assert.notEqual(call({...scope,intent:'gameplay-spell-applications'},'other').status,0);
 const mana=state().actors.a.mana,used=act(option.targetId,option.intent,option.inputs),after=readFileSync(path,'utf8');assert.equal(state().actors.a.mana,mana-option.manaCost);assert.ok(state().actors.a.knowledge.includes('fact-opened'));assert.ok(used.result.action.windows.some(x=>x.kind==='spell-application'));
 assert.deepEqual(read(used.envelope),used.result);assert.equal(readFileSync(path,'utf8'),after);assert.deepEqual(query('gameplay-spell-applications').options,[]);assert.deepEqual(query('gameplay-native-applications').options,[]);
 for(const part of ['channel','node','junction','affinity','formation'])act(part+'-1');act('circle-1');assert.equal(state().arcane.a.circle,1);
 assert.ok(state().actors.a.mana>=0);assert.ok(state().time>0);
 }finally{rmSync(d,{recursive:true,force:true});}
});


test('H local gateway supports original physical and written creation with no inspection expenditure and no duplicate execution',()=>{
 const d=mkdtempSync(join(tmpdir(),'elyndra-invention-'));try{
 let s=fixture('alpha');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Artisan');s.actors.a.attribute=100;
 const material=(name,properties)=>({name,kind:'material',material:{grade:3,rarity:'common',purity:100,condition:100,origin:'Local supply',form:'piece',unit:'piece',properties,traits:[]}});
 const entity={kind:'site',name:'Local workshop supply',summary:'Finite materials and established knowledge.',links:[]},fact=text=>({entityId:'supply',text,kind:'fact',discovery:'narrative'}),goods=(kind,extra)=>({location:'yard',progress:0,goods:{kind,cost:0,seconds:5,dc:kind==='craft'?1:0,uses:10,...extra}});
 const reg=resolve(s,{campaignId:'alpha',requestId:'workshop-foundation',expectedRevision:0,rulesVersion:'b02b',intent:'gm-register',inputs:{entities:{supply:entity},accounts:['a'],facts:{'fact-writing':fact('The writing system.'),'fact-frame':fact('The frame technique.'),'fact-light':fact('The light principle.')},professions:{smith:{skills:['forging'],qualifications:[],levels:[{cp:0,title:'Smith'}]},scribe:{skills:['writing'],qualifications:[],levels:[{cp:0,title:'Scribe'}]}},items:{frame:material('Frame',{hardness:100}),lens:material('Lens',{light:80}),paper:material('Paper',{}),tool:{name:'Instrument',kind:'tool'},book:{name:'Manual',kind:'book'},scrap:{name:'Scrap',kind:'material'}},stocks:{a:{},supply:{frame:2,lens:1,paper:2}},recipes:{forge:{inputs:{frame:1},tools:{},outputs:{tool:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:30,properties:{hardness:['frame']}}},write:{inputs:{paper:1},tools:{},outputs:{book:1},failure:{scrap:1},creation:{profession:'scribe',skills:['writing'],challenge:10,properties:{},manuscript:{facts:['fact-frame'],requiresKnowledge:['fact-writing'],subjectGrade:3,seconds:30}}}},targets:{frames:goods('gather',{vendor:'supply',item:'frame',quantity:2,price:0}),lens:goods('gather',{vendor:'supply',item:'lens',quantity:1,price:0}),paper:goods('gather',{vendor:'supply',item:'paper',quantity:2,price:0}),forge:goods('craft',{recipe:'forge'}),write:goods('craft',{recipe:'write'})}}},'gm');
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 s.actors.a.knowledge.push('fact-writing','fact-frame','fact-light');
 s.actors.a.career={smith:{cp:0,skills:['forging'],qualifications:[],reputation:0,mastery:{forging:80}},scribe:{cp:0,skills:['writing'],qualifications:[],reputation:0,mastery:{writing:80}}};validate(s);
 const path=join(d,'alpha.json');writeFileSync(path,JSON.stringify(s));const scope={campaignId:'alpha',actorId:'a'};
 const call=(q,principal='player')=>spawnSync(process.execPath,[new URL('./gateway.mjs',import.meta.url).pathname,d,principal],{input:JSON.stringify({...scope,...q}),encoding:'utf8'});
 const query=(intent,extra={})=>{const r=call({intent,...extra});assert.equal(r.status,0,r.stderr);return JSON.parse(r.stdout);};
 const state=()=>JSON.parse(readFileSync(path,'utf8'));
 const execute=(plan)=>{const n=state(),action={...scope,requestId:'creation-'+n.revision,expectedRevision:n.revision,rulesVersion:n.rulesVersion,targetId:plan.targetId,intent:plan.intent,...(plan.inputs?{inputs:plan.inputs}:{})},envelope={action,worldTurns:0},result=query('gameplay-turn',envelope);assert.equal(result.status,'committed',JSON.stringify(result));assert.equal(result.success,true);return {result,envelope,receipt:state().history[action.requestId].result};};
 const design={workshop:'forge',name:'Luminous instrument',components:[{slot:'illumination',property:'light',quantity:1,requirements:{unit:'piece',properties:{light:50}}}]};
 assert.equal(query('gameplay-physical-design',{design}).ready,false);
 for(const targetId of ['frames','lens','paper'])execute({intent:'gather',targetId});
 execute({intent:'craft',targetId:'forge'});
 const before=readFileSync(path,'utf8'),plan=query('gameplay-physical-design',{design});assert.equal(plan.ready,true,JSON.stringify(plan));assert.deepEqual(plan.inputs.materials,{illumination:'lens'});assert.equal(readFileSync(path,'utf8'),before);
 assert.notEqual(call({intent:'gameplay-physical-design',design},'other').status,0);
 const made=execute(plan);assert.equal(made.receipt.inventory.creation.design,plan.designId);assert.deepEqual(made.receipt.inventory.creation.components,{frame:1,lens:1});assert.equal(state().goods.stocks.a.lens,undefined);
 const saved=readFileSync(path,'utf8');assert.deepEqual(query('gameplay-turn',made.envelope),made.result);assert.equal(readFileSync(path,'utf8'),saved);
 const manuscript={workshop:'write',name:'Frame and light studies',facts:['fact-frame','fact-light']};
 const written=query('gameplay-manuscript-design',{design:manuscript});assert.equal(written.ready,true,JSON.stringify(written));assert.equal(written.subjectGrade,3);assert.equal(readFileSync(path,'utf8'),saved);
 assert.equal(query('gameplay-manuscript-design',{design:{...manuscript,facts:['fact-frame','unknown']}}).ready,false);
 const publication=execute(written);assert.equal(publication.receipt.inventory.creation.design,written.designId);assert.deepEqual(state().goods.recipes[written.designId].creation.manuscript.facts,['fact-frame','fact-light']);
 const last=readFileSync(path,'utf8');assert.deepEqual(query('gameplay-formula-offers'),[]);assert.equal(query('gameplay-formula-share',{share:{}}).ready,false);
 for(const intent of ['gameplay-native-design','gameplay-native-application'])assert.equal(query(intent,{discipline:'covenant',design:{}}).ready,false);
 assert.equal(readFileSync(path,'utf8'),last);
 }finally{rmSync(d,{recursive:true,force:true});}
});

test('WGEN seeded campaign: ordinary character creation, discovered opportunities, beast relationship and native practice persist through actual gameplay gateway',async()=>{
 const d=mkdtempSync(join(tmpdir(),'elyndra-seeded-play-'));
 try{
  const campaignId='seeded-play',scope={campaignId,actorId:'a'},path=join(d,campaignId+'.json'),id='seeded-frontier-1',beast=id+'-beast';
  const call=(intent,extra={},principal='player')=>dispatchGateway(d,principal,{...scope,intent,...extra});
  const state=()=>JSON.parse(readFileSync(path,'utf8'));
  const initial=await call('gameplay-create',{creationOptions:{seed:2,playerName:'Mira Reed',region:'valedorn',playerAge:24,creation:{origin:'commoner',race:'human',discipline:'arcane',family:'none',possessions:'none'}}},'gm');
  assert.equal(initial.location,'valedorn-capital');assert.equal(state().actors.a.living.name,'Mira Reed');assert.equal(state().actors.a.living.race,'human');assert.equal(state().arcane.a.circle,-1);assert.ok(state().actors.a.living.health.stamina>0);
  assert.equal(initial.persona.autonomy,'mundane');assert.ok(initial.persona.speech);assert.ok(initial.background.events.some(x=>x.fact==='fact-player-origin'&&x.text.includes('Mira Reed')));assert.ok(initial.persona.history.some(x=>x.fact==='fact-player-origin'));
  assert.equal(initial.facts.some(x=>x.id==='fact-seeded-world-origin'),false);
  let v=initial;
  const beforeReflection=state(),profile={traits:['Curious','Practical'],speech:'Warm and direct',autonomy:'mundane'};
  const reflection={...scope,intent:'persona-reflect',requestId:'seeded-reflection',expectedRevision:v.revision,rulesVersion:v.rulesVersion,inputs:{fact:'fact-player-origin',profile}};
  const reflected=await call('gameplay-turn',{action:reflection,worldTurns:5});assert.equal(reflected.status,'committed',JSON.stringify(reflected));v=reflected.current;
  assert.equal(v.persona.speech,profile.speech);assert.equal(v.persona.reflections.length,1);assert.equal(state().time,beforeReflection.time);assert.equal(state().rng,beforeReflection.rng);assert.deepEqual(state().actors,beforeReflection.actors);
  const reflectionSaved=readFileSync(path,'utf8');assert.deepEqual(await call('gameplay-turn',{action:reflection,worldTurns:5}),reflected);assert.equal(readFileSync(path,'utf8'),reflectionSaved);
  const request=(targetId,intent,inputs)=>({...scope,requestId:'seeded-play-'+v.revision,expectedRevision:v.revision,rulesVersion:v.rulesVersion,targetId,intent,...(inputs?{inputs}:{})});
  async function act(targetId,intent='attempt',inputs,worldTurns=0){
   const action=request(targetId,intent,inputs),envelope={action,worldTurns},out=await call('gameplay-turn',envelope);
   assert.equal(out.status,'committed',JSON.stringify(out));v=out.current;return {out,action,envelope};
  }
  const inspectBefore=readFileSync(path,'utf8'),local=await call('gameplay-options');
  assert.ok(local.options.some(x=>x.targetId===id+'-notice-approach'));assert.equal(readFileSync(path,'utf8'),inspectBefore);
  await act(id+'-notice-approach');await act(id+'-road','move');
  assert.equal(v.location,id+'-town');await act(id+'-notice-town');
  const options=await call('gameplay-options');assert.ok(options.options.some(x=>x.targetId===id+'-buy'));
  const price=options.options.find(x=>x.targetId===id+'-buy').price,coins=state().economy.balances.a;
  await act(id+'-buy','buy');assert.equal(state().economy.balances.a,coins-price);assert.equal(state().goods.stocks.a[id+'-forage'],1);
  await act(id+'-trail','move');
  const localBeast=v.conversation.find(x=>x.npcId===beast);assert.ok(localBeast);
  // GM maps the player's ordinary intent onto a disclosed conversation
  // and real handling action; no invented trust or success.
  const utterance='I approach quietly and hold out my empty hands.';
  const talk={requestId:'seeded-greeting',expectedRevision:v.revision,rulesVersion:v.rulesVersion,targetId:localBeast.targetId,utterance,worldTurns:0};
  const response=await call('gameplay-say',talk);assert.equal(response.status,'committed',JSON.stringify(response));assert.equal(response.social.dialogue.utterance,utterance);assert.equal(response.social.dialogue.reply,undefined);v=response.current;
  const before=readFileSync(path,'utf8');assert.deepEqual(await call('gameplay-say',talk),response);assert.equal(readFileSync(path,'utf8'),before);
  for(let n=0;n<12;n++){
   await act(id+'-handling','apprentice');
   const b=state().actors[beast].agency.relationships.a;
   if((b?.trust??0)-(b?.resentment??0)>=60)break;
  }
  assert.ok(state().actors.a.career['beast-training'].skills.includes('handling'));
  const bond=await act(localBeast.targetId,'interact',{purpose:'bond-beast',utterance:'Would you travel with me, if you wish?'});
  assert.equal(bond.out.social.outcome,'accepted',JSON.stringify(bond.out));assert.ok(v.party.some(x=>x.other===beast&&x.beastBond));assert.equal(state().actors[beast].controller,'world');
  const meal=await act(id+'-feeding','work');assert.equal(meal.out.success,true);assert.equal(state().goods.stocks.a[id+'-forage'],undefined);assert.ok(state().actors[beast].wildlife.meal);
  const persisted=readFileSync(path,'utf8');assert.deepEqual(await call('gameplay-turn',meal.envelope),meal.out);assert.equal(readFileSync(path,'utf8'),persisted);validate(state());
  // A paid, nonlethal freeform combat preview remains available for a
  // disclosed target but is read-only. No attack on the bonded creature.
  const combat=await call('gameplay-composition',{composition:{unarmed:{opponent:beast,tempo:'committed'}}});
  assert.equal(typeof combat.ready,'boolean');assert.equal(readFileSync(path,'utf8'),persisted);
  await act(id+'-trail-return','move');
  const recovery=await call('gameplay-options');assert.ok(recovery.options.some(x=>x.targetId==='mana-rest-'+id+'-town'));
  await act('mana-rest-'+id+'-town','rest');
  // Travel to the actual generated Arcane instruction site if this
  // settlement does not contain it. Discover every leg normally.
  const home=state().actors['seeded-native-arcane'].location;
  if(v.location!==home){
   const legs=[];
   const current=state(),roads=Object.entries(current.targets).filter(([key,t])=>/^seeded-frontier-[123]-(road|return)$/.test(key)&&t.travel);
   const seen=new Set([v.location]),queue=[{location:v.location,legs:[]}];
   while(queue.length){const p=queue.shift();if(p.location===home){legs.push(...p.legs);break;}for(const [key,t] of roads)if(t.location===p.location&&!seen.has(t.travel.to)){seen.add(t.travel.to);queue.push({location:t.travel.to,legs:[...p.legs,key]});}}
   assert.ok(legs.length,'known geographical connection');
   for(const leg of legs){if(leg.endsWith('-road'))await act(leg.replace('-road','-notice-approach'));await act(leg,'move');}
   assert.equal(v.location,home);
  }
  const progression=await call('gameplay-progression');const ignition=progression.options.find(x=>x.intent==='cultivate-arcane'&&x.kind==='ignite');
  assert.ok(ignition,'local native ignition opportunity');
  const awakened=await act(ignition.targetId,ignition.intent);assert.equal(state().arcane.a.circle,awakened.out.success?0:-1);validate(state());
  // The GM authors an independently motivated assailant and discloses
  // its visible presence, not its private goals or the outcome of combat.
  const attacker='road-assailant',threat='road-assailant-threat',attack='road-assailant-attack',where=v.location;
  const gm=(intent,inputs)=>dispatchGateway(d,'gm',{campaignId,intent,requestId:'seeded-gm-'+v.revision,expectedRevision:v.revision,rulesVersion:v.rulesVersion,inputs});
  const npc={controller:'world',location:where,mana:100,attribute:18,proficiency:1,knowledge:[],living:ordinaryHuman('Road assailant'),agency:{personality:{ambition:70,diligence:55,caution:30,compassion:15,sociability:15},relationships:{},goals:[{id:'attack',intent:'attempt',targetId:attack,motive:'survival',priority:100,repeat:true,done:false}],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:30,nextAt:v.time}}};
  Object.assign(npc.living.health,{stamina:100,maxStamina:100});
  const registered=await gm('gm-register',{actors:{[attacker]:npc},lifecycles:{[attacker]:{ageSeconds:28*365*86400}},entities:{[threat]:{kind:'person',name:'Road assailant',summary:'An armed threat confronting the traveller.',links:[{kind:'actor',id:attacker},{kind:'entity',id:where}]}},facts:{['fact-'+threat]:{entityId:threat,text:'The traveller sees an assailant threatening them.',kind:'fact',discovery:'narrative'}},targets:{[attack]:{location:where,progress:0,context:{actorId:attacker,description:'An attempted strike against the traveller.',cost:1,seconds:5,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:6,damageKind:'kinetic',repeatable:true,fatal:false}}}});
  assert.equal(registered.status,'committed',JSON.stringify(registered));v=await call('gameplay-view');
  const revealed=await gm('gm-reveal',{actorId:'a',facts:['fact-'+threat]});assert.equal(revealed.status,'committed',JSON.stringify(revealed));v=await call('gameplay-view');
  const beforeAttack=state(),npcRequest={campaignId,actorId:attacker,requestId:'seeded-attack-'+v.revision,expectedRevision:v.revision,rulesVersion:v.rulesVersion,intent:'npc-turn',targetId:attacker};
  const assault=await dispatchGateway(d,'world',npcRequest);assert.equal(assault.status,'committed',JSON.stringify(assault));assert.equal(assault.npcAction.targetId,attack);
  assert.equal(state().actors.a.living.health.hp,beforeAttack.actors.a.living.health.hp-(assault.combat.damage??0));
  assert.equal(state().actors[attacker].controller,'world');
  v=await call('gameplay-view');
  const plan=await call('gameplay-composition',{composition:{unarmed:{opponent:attacker,tempo:'quick'}}});
  assert.equal(plan.ready,true,JSON.stringify(plan));const opening=state(),counter=await act(plan.targetId,plan.intent,plan.inputs);
  const receipt=state().history[counter.action.requestId].result;
  assert.equal(receipt.combat.opponent,attacker);assert.equal(state().actors[attacker].living.health.hp,opening.actors[attacker].living.health.hp-(receipt.combat.damage??0));
  assert.ok(state().actors.a.living.health.stamina<opening.actors.a.living.health.stamina);
  const combatSaved=readFileSync(path,'utf8');assert.deepEqual(await call('gameplay-turn',counter.envelope),counter.out);assert.equal(readFileSync(path,'utf8'),combatSaved);validate(state());
  assert.equal((await call('gameplay-view')).revision,state().revision);
 }finally{rmSync(d,{recursive:true,force:true});}
});



test('WGEN second seed: a traveller discovers a regional school, meets its faculty, pays for training and retains the earned record',async()=>{
 const d=mkdtempSync(join(tmpdir(),'elyndra-seeded-school-'));
 try{
  const campaignId='seeded-school-journey',scope={campaignId,actorId:'a'},path=join(d,campaignId+'.json'),id='seeded-frontier-1',school=id+'-school';
  const call=(intent,extra={},principal='player')=>dispatchGateway(d,principal,{...scope,intent,...extra});
  const state=()=>JSON.parse(readFileSync(path,'utf8'));
  let v=await call('gameplay-create',{creationOptions:{seed:3,playerName:'Tarin Vale',region:'valedorn',playerAge:23,creation:{origin:'commoner',race:'human',family:'none',possessions:'none'}}},'gm');
  assert.equal(v.location,'valedorn-capital');assert.equal(state().actors.a.living.name,'Tarin Vale');
  const initial=state(),policy=initial.organisations[school].academy,lesson=initial.targets[school+'-lesson'].profession;
  assert.equal(initial.actors.a.knowledge.includes('fact-'+school),false);
  const act=async(targetId,intent='attempt',worldTurns=0)=>{
   const action={...scope,requestId:'school-journey-'+v.revision,expectedRevision:v.revision,rulesVersion:v.rulesVersion,targetId,intent},envelope={action,worldTurns};
   const out=await call('gameplay-turn',envelope);assert.equal(out.status,'committed',JSON.stringify(out));v=out.current;return {out,envelope};
  };
  // Follow actual disclosed roads and public notices, without editing an
  // actor's knowledge, funds, history or an NPC's independent goals.
  await act(id+'-notice-approach');await act(id+'-road','move');
  await act(id+'-satellite-notice-approach');await act(id+'-satellite-road','move');
  await act(school+'-notice-village');assert.ok(state().actors.a.knowledge.includes('fact-'+school));
  await act(school+'-road','move');assert.equal(v.location,school);
  const faculty=v.conversation.find(x=>x.npcId===school+'-faculty');assert.ok(faculty);
  const spoken='Good morning. I have come to learn about the school.';
  const greeting=await call('gameplay-say',{requestId:'school-greeting',expectedRevision:v.revision,rulesVersion:v.rulesVersion,targetId:faculty.targetId,utterance:spoken,worldTurns:1});
  assert.equal(greeting.status,'committed',JSON.stringify(greeting));assert.equal(greeting.social.dialogue.utterance,spoken);assert.ok(greeting.social.dialogue.reply);v=greeting.current;
  assert.equal(state().actors[faculty.npcId].controller,'world');
  const before=state();await act(school+'-join','join');
  assert.equal(state().economy.balances.a,before.economy.balances.a-policy.tuition);
  assert.equal(state().economy.balances[school],before.economy.balances[school]+policy.tuition);
  assert.equal(state().organisations[school].members.a.role,'member');
  const prior=state();const trained=await act(school+'-lesson','apprentice');
  const after=state();assert.equal(after.actors.a.mana,prior.actors.a.mana-lesson.cost);
  assert.equal(after.economy.balances.a,prior.economy.balances.a-lesson.fee);
  assert.equal(after.time,prior.time+lesson.seconds);
  if(trained.out.success){assert.ok(after.actors.a.career[lesson.profession].skills.includes(lesson.skill));}
  const persisted=readFileSync(path,'utf8');assert.deepEqual(await call('gameplay-turn',trained.envelope),trained.out);assert.equal(readFileSync(path,'utf8'),persisted);
  const reopened=await call('gameplay-scene');assert.equal(reopened.location,school);assert.equal(reopened.revision,after.revision);assert.ok(reopened.facts.some(x=>x.id==='fact-'+school));validate(after);
  console.log('Seed 3 journey:',after.world.entities[school].name,lesson.profession,lesson.skill,'lesson outcome:',trained.out.success,'elapsed:',after.time-initial.time,'revision:',after.revision);
 }finally{rmSync(d,{recursive:true,force:true});}
});

test('gateway time-bounded waiting persists exact elapsed time and reconciles the same request',async()=>{
 const d=mkdtempSync(join(tmpdir(),'elyndra-wait-'));try{
  const s=fixture('alpha');s.actors.a.living=ordinaryHuman('Traveller');const path=join(d,'alpha.json');writeFileSync(path,JSON.stringify(s));
  const scope={campaignId:'alpha',actorId:'a'},action={...scope,requestId:'ordinary-wait',expectedRevision:0,rulesVersion:s.rulesVersion,intent:'wait',targetId:'wait-600'},envelope={...scope,intent:'gameplay-turn',action,repeat:5,maxSeconds:1300,worldTurns:0};
  const result=await dispatchGateway(d,'player',envelope);assert.equal(result.activity.completed,2);assert.equal(result.activity.remaining,100);assert.equal(result.current.time,1200);
  const saved=readFileSync(path,'utf8'),n=JSON.parse(saved);validate(n);assert.deepEqual(n.targets,s.targets);assert.deepEqual(n.actors,s.actors);assert.equal(n.rng,s.rng);
  assert.deepEqual(await dispatchGateway(d,'player',envelope),result);assert.deepEqual(await dispatchGateway(d,'player',{...scope,intent:'gameplay-reconcile',action}),result);assert.equal(readFileSync(path,'utf8'),saved);
  const next={...action,requestId:'mixed-wait',expectedRevision:n.revision,targetId:'wait-300'},mixed={...scope,intent:'gameplay-turn',action:next,sequence:[{intent:'wait',targetId:'wait-60'}],maxSeconds:360,worldTurns:0};
  const advanced=await dispatchGateway(d,'player',mixed);assert.equal(advanced.activity.completed,2);assert.equal(advanced.activity.elapsed,360);assert.equal(advanced.current.time,1560);assert.deepEqual(await dispatchGateway(d,'player',mixed),advanced);assert.deepEqual(await dispatchGateway(d,'player',{...scope,intent:'gameplay-reconcile',action:next}),advanced);assert.deepEqual(await dispatchGateway(d,'player',{...mixed,intent:'gameplay-reconcile'}),advanced);await assert.rejects(dispatchGateway(d,'player',{...mixed,intent:'gameplay-reconcile',maxSeconds:361}),/activity-conflict/);
  const recurrent={...mixed,action:{...next,requestId:'recurrent-wait',expectedRevision:advanced.current.revision},repeat:3,maxSeconds:1080};
  const cycled=await dispatchGateway(d,'player',recurrent);assert.equal(cycled.activity.completed,6);assert.equal(cycled.activity.elapsed,1080);assert.equal(cycled.current.time,2640);assert.deepEqual(await dispatchGateway(d,'player',recurrent),cycled);assert.deepEqual(await dispatchGateway(d,'player',{...recurrent,intent:'gameplay-reconcile'}),cycled);await assert.rejects(dispatchGateway(d,'player',{...recurrent,intent:'gameplay-reconcile',repeat:2}),/activity-conflict/);
 }finally{rmSync(d,{recursive:true,force:true});}
});

// Historical files remain byte-for-byte intact and cannot become live worlds.
test('gateway rejects historical rules without opening a write or migrating the save',async()=>{
 const d=mkdtempSync(join(tmpdir(),'elyndra-retired-rules-'));try{
  const s=legacyFixture('alpha'),path=join(d,'alpha.json'),before=JSON.stringify(s);writeFileSync(path,before);
  const scope={campaignId:'alpha',actorId:'a'},action={...scope,requestId:'retired',expectedRevision:0,rulesVersion:s.rulesVersion,intent:'practice',targetId:'stone'};
  assert.deepEqual(await dispatchGateway(d,'player',{...scope,intent:'gameplay-view'}),{status:'rejected',reason:'legacy-embodiment'});
  assert.deepEqual(await dispatchGateway(d,'player',{...scope,intent:'gameplay-turn',action,worldTurns:0}),{status:'rejected',reason:'legacy-embodiment'});
  assert.equal(readFileSync(path,'utf8'),before);validate(s);
 }finally{rmSync(d,{recursive:true,force:true});}
});


test('WGEN third seed: established traveller trades across regions and explores an emergent realm through the gameplay gateway',async()=>{
 const d=mkdtempSync(join(tmpdir(),'elyndra-seeded-realm-'));
 try{
  const campaignId='seeded-realm-journey',scope={campaignId,actorId:'a'},path=join(d,campaignId+'.json'),first='seeded-frontier-1',second='seeded-frontier-2',grain='highmere-grain';
  const call=(intent,extra={},principal='player')=>dispatchGateway(d,principal,{...scope,intent,...extra});
  const state=()=>JSON.parse(readFileSync(path,'utf8'));
  // An already established world, followed by the explicitly selected
  // personal history of a travelling Martial practitioner.
  const draft=await call('gameplay-world-prepare',{worldOptions:{seed:4,worldRegion:'valedorn'}},'gm');
  const opening=await call('gameplay-world-view',{},'gm');
  assert.equal(opening.revision,draft.revision);
  let v=await call('gameplay-world-finalize',{expectedRevision:draft.revision,creationOptions:{playerName:'Sera Ash',region:'valedorn',playerAge:31,creation:{origin:'commoner',race:'human',family:'none',discipline:'martial',possessions:'none',historicalAttainment:{native:{martial:{realm:6,vital:10}},coins:40,biography:'Sera trained as a Martial practitioner before taking to the trade roads, saving money for her travels.'}}}},'gm');
  const initial=state();assert.equal(v.location,'valedorn-capital');assert.equal(initial.time,draft.time);assert.equal(initial.martial.a.awake,true);assert.equal(initial.martial.a.vital,10);assert.equal(initial.economy.balances.a,40);
  assert.ok(initial.backgrounds.a.events.some(x=>x.fact==='fact-player-native-attainment'));
  assert.ok(!Object.keys(initial.history).some(k=>k.startsWith('foundation-player-native-0')));
  const act=async(targetId,intent='attempt',options={})=>{
   const action={...scope,requestId:'realm-journey-'+v.revision,expectedRevision:v.revision,rulesVersion:v.rulesVersion,targetId,intent},envelope={action,worldTurns:0,...options};
   const out=await call('gameplay-turn',envelope);assert.equal(out.status,'committed',JSON.stringify(out));v=out.current;return {out,envelope};
  };
  const survey=async target=>{
   const context=state().targets[target]?.context;assert.ok(context,'Expected a registered observation: '+target);
   for(let n=0;n<4;n++){
    if(context.successFacts.every(k=>state().actors.a.knowledge.includes(k)))return;
    if((await act(target)).out.success)return;
   }
   assert.fail('Survey not completed after four actual attempts: '+target);
  };
  await survey(first+'-notice-approach');await act(first+'-road','move');assert.equal(v.location,first+'-town');
  // Trade with actual independently owned regional markets.
  await survey(first+'-grain-road-notice');
  const sourceMarket='market-'+first+'-grain',destMarket='market-'+second+'-grain',beforeTrade=state();
  await act('seeded-grain-road-buy','buy');
  assert.equal(state().goods.stocks[sourceMarket][grain],beforeTrade.goods.stocks[sourceMarket][grain]-4);
  assert.equal(state().goods.stocks.a[grain],4);assert.equal(state().economy.balances.a,beforeTrade.economy.balances.a-4);
  if(state().targets[second+'-road'].location!==v.location)await act(first+'-return','move');
  await survey(second+'-notice-approach');await act(second+'-road','move');assert.equal(v.location,second+'-town');
  await act('seeded-grain-road-sell','sell');
  assert.equal(state().goods.stocks.a[grain],undefined);assert.equal(state().goods.stocks[destMarket][grain],(beforeTrade.goods.stocks[destMarket][grain]??0)+4);
  assert.equal(state().economy.balances.a,beforeTrade.economy.balances.a+2);
  await act(second+'-return','move');if(v.location!==first+'-town')await act(first+'-road','move');
  assert.equal(v.location,first+'-town');
  // A public local tradition is not automatic divine patronage or access
  // to an attendant's private knowledge.
  const obs=first+'-observance';await survey(obs+'-notice-town');
  assert.ok(state().actors.a.knowledge.includes('fact-'+first+'-shared-history'));
  assert.ok(!state().actors.a.knowledge.includes('fact-'+obs+'-rumour'));
  await act(obs+'-join','join');assert.equal(state().organisations[obs].members.a.role,'member');assert.equal(state().mysticism?.a,undefined);
  // Wait normally, allowing independent local activity and ordinary
  // interruption, until the scheduled natural aperture forms.
  const source=state().dimensionalAnchors['seeded-lattice-1'].emergence,base='natural-'+source.key;
  for(let n=0;n<20&&!state().dimensionalRifts[base+'-out'];n++){
   const before=v.time,waiting=await act('wait-600','wait',{worldTurns:1});
   assert.ok(v.time>before,JSON.stringify(waiting.out));
  }
  assert.ok(state().dimensionalRifts[base+'-out']);
  assert.ok(!state().actors.a.knowledge.includes('fact-'+base+'-region'));
  const sceneBefore=readFileSync(path,'utf8'),apertureScene=await call('gameplay-scene');
  assert.ok(apertureScene.options.some(x=>x.targetId===base+'-survey-out'&&x.intent==='attempt'&&x.kind==='survey'));
  assert.equal(readFileSync(path,'utf8'),sceneBefore);
  await survey(base+'-survey-out');assert.ok(!(await call('gameplay-scene')).options.some(x=>x.targetId===base+'-survey-out'));
  await act(base+'-pass-out','move');assert.equal(v.location,base+'-landing');
  assert.ok((await call('gameplay-scene')).options.some(x=>x.targetId===base+'-survey-site'&&x.intent==='attempt'));
  await survey(base+'-survey-site');
  const mineral=state().targets[base+'-gather'].goods.item,beforeGather=state();
  await act(base+'-gather','gather');assert.equal(state().goods.stocks.a[mineral],2);
  assert.ok(state().actors.a.living.health.hp<=beforeGather.actors.a.living.health.hp);
  await act(base+'-enter-town','move');await survey(base+'-survey-town');
  assert.equal(state().actors[base+'-steward'].controller,'world');
  assert.ok(state().actors[base+'-steward'].career.governance.skills.includes('administration'));
  assert.deepEqual(state().actors[base+'-steward'].agency.civilianStewardship,[base+'-town']);
  const steward=v.conversation.find(x=>x.npcId===base+'-steward');assert.ok(steward,'A resident steward must be available for ordinary conversation');
  const speech='Good day. I have come through the aperture to visit your settlement.';
  const greeting={requestId:'realm-steward-greeting',expectedRevision:v.revision,rulesVersion:v.rulesVersion,targetId:steward.targetId,utterance:speech,worldTurns:0};
  const spoken=await call('gameplay-say',greeting);assert.equal(spoken.status,'committed',JSON.stringify(spoken));
  assert.equal(spoken.social.dialogue.utterance,speech);assert.ok(spoken.social.dialogue.reply);v=spoken.current;
  const afterGreeting=readFileSync(path,'utf8');assert.deepEqual(await call('gameplay-say',greeting),spoken);assert.equal(readFileSync(path,'utf8'),afterGreeting);
  const beforeMarket=state();await act(base+'-buy-grain','buy');await act(base+'-sell-mineral','sell');
  assert.equal(state().goods.stocks[base+'-council'][mineral],(beforeMarket.goods.stocks[base+'-council'][mineral]??0)+1);
  assert.equal(state().goods.stocks.a[mineral],1);assert.equal(state().economy.balances.a,beforeMarket.economy.balances.a);
  // A paid granary apprenticeship is funded from the council's actual
  // trading revenue. The player's sale has already settled independently.
  await act(base+'-buy-grain','buy');
  const beforeWork=state(),work=await act(base+'-granary-work','apprentice');
  assert.equal(state().actors.a.mana,beforeWork.actors.a.mana-1);
  if(work.out.success){
   assert.equal(state().economy.balances.a,beforeWork.economy.balances.a+1);
   assert.equal(state().economy.balances[base+'-council'],beforeWork.economy.balances[base+'-council']-1);
   assert.ok(state().actors.a.career.governance.skills.includes('administration'));
  }
  // Appraisal must be available through the same ordinary scene after
  // real instruction, not merely because a sample is in inventory.
  const appraisal=base+'-appraise-town',appraisalFact=state().targets[appraisal].goods.appraisal.fact;
  assert.ok(!(await call('gameplay-scene')).options.some(x=>x.targetId===appraisal));
  const training=await act(base+'-survey-training','apprentice');
  assert.equal(training.out.success,true);
  const beforeInspection=readFileSync(path,'utf8'),appraisalScene=await call('gameplay-scene');
  assert.ok(appraisalScene.options.some(x=>x.targetId===appraisal&&x.intent==='appraise'));
  assert.equal(readFileSync(path,'utf8'),beforeInspection);
  const assayed=await act(appraisal,'appraise');
  assert.equal(state().actors.a.knowledge.includes(appraisalFact),assayed.out.success);
  assert.equal(state().goods.stocks.a[mineral],1);
  if(assayed.out.success)assert.ok(!(await call('gameplay-scene')).options.some(x=>x.targetId===appraisal));
  await act(base+'-leave-town','move');await survey(base+'-survey-back');
  const returned=await act(base+'-pass-back','move');assert.equal(v.location,first+'-town');
  const saved=readFileSync(path,'utf8');assert.deepEqual(await call('gameplay-turn',returned.envelope),returned.out);assert.equal(readFileSync(path,'utf8'),saved);
  const reopened=await call('gameplay-scene');assert.equal(reopened.location,first+'-town');assert.equal(reopened.revision,state().revision);
  assert.equal(state().martial.a.realm,initial.martial.a.realm);validate(state());
  console.log('Seed 4 journey:',state().world.entities[first].name,'realm:',state().world.entities[base+'-realm'].name,'coins:',state().economy.balances.a,'elapsed:',state().time-initial.time,'revision:',state().revision);
 }finally{rmSync(d,{recursive:true,force:true});}
});

test('GM-authored disclosed residents can converse without a dedicated greeting, preserving knowledge and replay',async()=>{
 const d=mkdtempSync(join(tmpdir(),'elyndra-contextual-dialogue-'));try{
  let s=fixture('alpha');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Traveller');
  const npc={controller:'world',location:'yard',mana:100,attribute:18,proficiency:1,knowledge:['fact-neighbour','fact-secret'],living:ordinaryHuman('Independent neighbour'),agency:{personality:{ambition:50,diligence:50,caution:60,compassion:50,sociability:65},relationships:{},goals:[],memory:[],consents:[],shareable:['fact-neighbour'],carePolicy:'open',routine:{interval:60,nextAt:0}}};
  const entity={kind:'person',name:'Independent neighbour',summary:'A locally established resident.',links:[{kind:'actor',id:'neighbour'}]};
  const fact=text=>({entityId:'neighbour-person',text,kind:'fact',discovery:'narrative'});
  const register=resolve(s,{campaignId:'alpha',requestId:'add-neighbour',expectedRevision:0,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{actors:{neighbour:npc},entities:{'neighbour-person':entity},facts:{'fact-neighbour':fact('A neighbour is standing nearby.'),'fact-secret':fact('A private confidence.')},targets:{'private-meeting':{location:'yard',progress:0,secret:'Private appointment',social:{npc:'neighbour',kind:'greet',seconds:60}},'scheduled-meeting':{location:'yard',progress:0,social:{npc:'neighbour',kind:'greet',seconds:60},opportunity:{intent:'interact',motive:'social',priority:50,knowledge:'fact-secret',opensAt:0,closesAt:3600,uses:1}}}}},'gm');
  assert.equal(register.result.status,'committed',JSON.stringify(register.result));s=register.state;
  const path=join(d,'alpha.json');writeFileSync(path,JSON.stringify(s));
  const scope={campaignId:'alpha',actorId:'a'},call=(intent,fields={})=>dispatchGateway(d,'player',{...scope,intent,...fields});
  const before=readFileSync(path,'utf8'),hidden=await call('gameplay-view');assert.equal(hidden.conversation.some(x=>x.npcId==='neighbour'),false);assert.equal(readFileSync(path,'utf8'),before);
  const reveal=await dispatchGateway(d,'gm',{campaignId:'alpha',intent:'gm-reveal',requestId:'meet-neighbour',expectedRevision:s.revision,rulesVersion:s.rulesVersion,inputs:{actorId:'a',facts:['fact-neighbour']}});
  assert.equal(reveal.status,'committed',JSON.stringify(reveal));
  const disclosed=readFileSync(path,'utf8'),v=await call('gameplay-view'),option=v.conversation.find(x=>x.npcId==='neighbour');
  assert.ok(option?.targetId.startsWith('contextual-greet-'));assert.ok(!v.conversation.some(x=>['private-meeting','scheduled-meeting'].includes(x.targetId)));assert.equal(JSON.parse(disclosed).targets[option.targetId],undefined);assert.equal(readFileSync(path,'utf8'),disclosed);
  const speech={requestId:'talk-neighbour',expectedRevision:v.revision,rulesVersion:v.rulesVersion,targetId:option.targetId,utterance:'Good morning. It is pleasant here.',worldTurns:0};
  const talked=await call('gameplay-say',speech);assert.equal(talked.status,'committed',JSON.stringify(talked));assert.equal(talked.social.dialogue.utterance,speech.utterance);assert.ok(talked.social.dialogue.reply);assert.equal(talked.current.time,v.time+10);
  const committed=readFileSync(path,'utf8');assert.deepEqual(await call('gameplay-say',speech),talked);assert.equal(readFileSync(path,'utf8'),committed);
  const state=JSON.parse(committed);assert.equal(state.actors.neighbour.controller,'world');assert.equal(state.targets[option.targetId].social.npc,'neighbour');assert.equal(state.actors.a.knowledge.includes('fact-secret'),false);assert.equal(state.targets['private-meeting'].progress,0);assert.equal(state.targets['scheduled-meeting'].progress,0);assert.equal(state.targets['scheduled-meeting'].opportunity.uses,1);validate(state);
 }finally{rmSync(d,{recursive:true,force:true});}
});

test('contextual equipment fitting works for a GM-authored design without a catalogue entry or authored fitting target',()=>{
 let s=fixture('alpha');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Artisan');s.actors.a.attribute=100;
 const location=s.actors.a.location,goods=(kind,extra)=>({location,progress:0,goods:{kind,cost:0,seconds:5,dc:kind==='craft'?1:0,uses:10,...extra}});
 const reg=resolve(s,{campaignId:'alpha',requestId:'contextual-armor-foundation',expectedRevision:0,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{
  entities:{supply:{kind:'site',name:'Local smithy',summary:'A small workshop with finite stock.',links:[]}},accounts:['a'],
  professions:{smith:{skills:['forging'],qualifications:[],levels:[{cp:0,title:'Smith'}]}},
  items:{plate:{name:'Metal plate',kind:'material',material:{grade:3,rarity:'common',purity:100,condition:100,origin:'Local smithy',form:'piece',unit:'piece',properties:{hardness:100},traits:[]}},guard:{name:'Custom shoulder guard',kind:'armor'}},
  stocks:{a:{},supply:{plate:1}},
  recipes:{'local-guard':{inputs:{plate:1},tools:{},outputs:{guard:1},failure:{},creation:{profession:'smith',skills:['forging'],challenge:30,properties:{hardness:['plate']},equipment:{slot:'armor',channel:'kinetic',property:'hardness',divisor:10,durability:{property:'hardness',divisor:5,wear:1}}}}},
  targets:{plate:goods('gather',{vendor:'supply',item:'plate',quantity:1,price:0}),forge:goods('craft',{recipe:'local-guard'})}}},'gm');
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 s.actors.a.career={smith:{cp:0,skills:['forging'],qualifications:[],reputation:0,mastery:{forging:80}}};validate(s);
 const act=(intent,targetId)=>{const q={campaignId:'alpha',requestId:'fit-'+s.revision+'-'+intent,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId};const r=resolve(s,q,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.deepEqual(resolve(r.state,q,'player').result,r.result);s=r.state;validate(s);return r.result;};
 act('gather','plate');const made=act('craft','forge').inventory.creation,item=made.item,target='equip-'+item;
 assert.equal(s.targets[target],undefined);const snapshot=JSON.stringify(s),options=view(s,'a','player').portableItems;
 assert.ok(options.some(x=>x.target===target&&x.item===item));assert.ok(inspectLocalActions(s,'a','player').options.some(x=>x.targetId===target&&x.intent==='equip'&&x.item===item));assert.equal(JSON.stringify(s),snapshot);
 const fitted=act('equip',target);assert.equal(fitted.inventory.equipment.item,item);assert.equal(view(s,'a','player').equipment.armor.capacity,Math.floor(made.properties.hardness/10));assert.equal(s.goods.stocks.a[item],1);
 const unequip='unequip-'+item;assert.ok(view(s,'a','player').portableItems.some(x=>x.target===unequip));act('unequip',unequip);assert.equal(view(s,'a','player').equipment,undefined);assert.equal(s.goods.stocks.a[item],1);
 // A portable fitting with one recorded use must remain reusable; the
 // physical object, not a disposable service count, is the prerequisite.
 s.targets[target].goods.uses=1;s.targets[unequip].goods.uses=1;validate(s);
 const time=s.time,wear=s.goods.wear?.[item];
 for(let i=0;i<2;i++){act('equip',target);assert.equal(s.goods.stocks.a[item],1);act('unequip',unequip);assert.equal(view(s,'a','player').equipment,undefined);}
 assert.equal(s.time,time+20);assert.equal(s.targets[target].goods.uses,1);assert.equal(s.targets[unequip].goods.uses,1);assert.equal(s.goods.wear?.[item],wear);
});

test('the existing GM gateway prepares, fills and publishes an independently authored world',async()=>{
 const d=mkdtempSync(join(tmpdir(),'elyndra-authored-world-')),campaignId='independent';
 try{
  const call=(intent,extra={},principal='gm')=>dispatchGateway(d,principal,{campaignId,intent,...extra});
  let v=await call('gameplay-world-prepare',{worldOptions:{foundation:'authored',seed:82,physicalEndurance:false}});
  assert.equal(v.foundation,'authored');assert.equal(v.era,null);assert.equal(v.actors,0);assert.equal(v.entities,0);
  assert.equal((await call('gameplay-world-view')).characterOptions.locations.length,0);
  await assert.rejects(call('gameplay-world-finalize',{expectedRevision:v.revision,creationOptions:{}},'player'),/scope/);
  const entity=(kind,name)=>({kind,name,summary:name,links:[]}),npc={controller:'world',location:'salt-harbour',mana:100,attribute:30,proficiency:2,knowledge:['fact-harbour'],living:ordinaryHuman('Harbour keeper'),agency:{personality:{ambition:30,diligence:80,caution:50,compassion:70,sociability:70},relationships:{},goals:[],memory:[],consents:[],shareable:['fact-harbour'],carePolicy:'trusted',routine:{interval:3600,nextAt:3600}}};
  const fill=await call('gameplay-world-fill',{registration:{campaignId,requestId:'establish-salt-harbour',expectedRevision:v.revision,rulesVersion:'b02b',intent:'gm-register',inputs:{entities:{'salt-harbour':entity('city','Salt Harbour'),'salt-shelf':entity('wilderness','Salt Shelf')},facts:{'fact-harbour':{entityId:'salt-harbour',text:'Salt Harbour maintains the shelf road.',kind:'fact',discovery:'narrative'},'fact-shelf':{entityId:'salt-shelf',text:'The shelf bears ancient salt strata.',kind:'fact',discovery:'narrative'}},actors:{keeper:npc},lifecycles:{keeper:{ageSeconds:32*365*86400}},calendars:{common:{name:'Harbour calendar',era:'Age of Salt',year:48,day:0,second:0,weekday:0,weekdays:['Firstday'],months:[{name:'White Tide',days:90,season:'wet'}]}},targets:{'shelf-road':{location:'salt-harbour',progress:0,travel:{to:'salt-shelf',cost:0,seconds:120,requires:['walk']}},'shelf-notice':{location:'salt-shelf',progress:0,context:{publicNotice:true,description:'Read the shelf record.',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:['fact-shelf']}}}}}});
  assert.equal(fill.result.status,'committed',JSON.stringify(fill.result));assert.equal(fill.era,'Age of Salt');
  v=await call('gameplay-world-view');assert.ok(v.characterOptions.locations.some(x=>x.id==='salt-harbour'));assert.equal(v.actors,1);
  const start=await call('gameplay-world-finalize',{expectedRevision:v.revision,creationOptions:{playerName:'Rei',location:'salt-harbour',playerAge:26,creation:{race:'human',origin:'commoner',discipline:'martial',family:'none',historicalAttainment:{native:{martial:{realm:6,vital:10}},biography:'Practised bodily conditioning and awakened vital energy in the harbour.'}}}});
  assert.equal(start.location,'salt-harbour');
  const state=()=>JSON.parse(readFileSync(join(d,campaignId+'.json'),'utf8'));
  const initial=state();assert.equal(initial.martial.a.awake,true);assert.equal(initial.martial.a.vital,10);assert.deepEqual(Object.keys(initial.actors),['a','keeper']);
  assert.equal(initial.world.entities['valedorn-capital'],undefined);assert.ok(!initial.actors.a.knowledge.includes('fact-shelf'));
  const action={campaignId,actorId:'a',requestId:'walk-to-shelf',expectedRevision:start.revision,rulesVersion:start.rulesVersion,intent:'move',targetId:'shelf-road'};
  const moved=await call('gameplay-turn',{actorId:'a',action,worldTurns:0},'player');assert.equal(moved.status,'committed',JSON.stringify(moved));assert.equal(moved.current.location,'salt-shelf');assert.equal(state().time,initial.time+120);
  const read=await call('gameplay-turn',{actorId:'a',action:{...action,requestId:'read-shelf',expectedRevision:moved.current.revision,intent:'attempt',targetId:'shelf-notice'},worldTurns:0},'player');assert.equal(read.status,'committed',JSON.stringify(read));assert.ok(state().actors.a.knowledge.includes('fact-shelf'));validate(state());
 }finally{rmSync(d,{recursive:true,force:true});}
});
