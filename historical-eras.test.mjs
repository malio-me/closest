import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chooseHistoricalEra,applyEraDefinitions,eraTalent,eraCulture,historicalWorldBatch,historicalOriginBatches,localHistoricalFacts} from './historical-eras.mjs';
import {prepareStartingWorld,finishStartingWorld} from './starting-world.mjs';
import {validate,resolve} from './engine.mjs';
import {frontierEra} from './historical-societies.mjs';
import {calendarDate,localCalendarDate} from './immersion.mjs';
test('historical era selection is seeded, open to coherent authored combinations and preserves legacy fixtures',()=>{
 assert.equal(chooseHistoricalEra(1),null);
 assert.deepEqual(chooseHistoricalEra(42,'random'),chooseHistoricalEra(42,'random'));
 assert.ok(new Set(Array.from({length:64},(_,i)=>chooseHistoricalEra(i,'random').name)).size>1);
 assert.throws(()=>chooseHistoricalEra(1,{name:'Bad',year:3,aether:'unlimited'}));
 const custom=chooseHistoricalEra(2,{name:'Age of the Broken Towers',year:13,technical:'abundant',aether:'scarce'});
 assert.equal(custom.technical,'abundant');assert.notEqual(eraCulture(chooseHistoricalEra(2,'war')).value,eraCulture(chooseHistoricalEra(2,'enlightenment')).value);assert.equal(custom.aether,'scarce');
 const ordinary={rng:4},rare={rng:4};
 const count=(rng,era)=>Array.from({length:1000},()=>eraTalent(rng,era)).filter(x=>['S','SS'].includes(x)).length;
 assert.ok(count(rare,chooseHistoricalEra(2,'geniuses'))>count(ordinary,chooseHistoricalEra(2,'concord')));
});
test('native instruction changes at authored opportunities without altering proof, cost, rank or unrelated attacks',()=>{
 const make=()=>({targets:{study:{arcane:{kind:'study-principle',seconds:300,effort:2,dc:8}},soul:{soul:{kind:'meditate',seconds:600,effort:2}},runic:{runic:{kind:'study-glyph',seconds:300}},attack:{arcaneUse:{seconds:3}}},entities:{market:{}},stocks:{market:{'genesis-nutrient-fruit':20}}});
 const golden=applyEraDefinitions(make(),chooseHistoricalEra(1,'cultivation')),scarce=applyEraDefinitions(make(),chooseHistoricalEra(1,'withering')),tech=applyEraDefinitions(make(),chooseHistoricalEra(1,'enlightenment'));
 assert.equal(golden.targets.study.arcane.seconds,60);assert.equal(scarce.targets.study.arcane.seconds,1500);
 assert.equal(golden.targets.study.arcane.effort,2);assert.equal(golden.targets.soul.soul.seconds,120);
 assert.equal(tech.targets.runic.runic.seconds,60);assert.equal(golden.targets.attack.arcaneUse.seconds,3);
 assert.equal(golden.stocks.market['genesis-nutrient-fruit'],100);assert.equal(scarce.stocks.market['genesis-nutrient-fruit'],4);
});
test('a real staged non-Concord world keeps its actual era, native curriculum and known annals after finalisation',()=>{
 const d=prepareStartingWorld({campaignId:'historical-era-test',seed:489137,worldRegion:'asteria',physicalEndurance:false,era:'cultivation'});
 assert.equal(calendarDate(d.state).era,'Golden Age of Cultivation');
 assert.equal(d.state.actors.a.living.name,'Reserved player slot');
 const masters=Object.keys(d.state.actors).filter(k=>k.startsWith('era-master-'));assert.ok(masters.length>=12);
 assert.ok(masters.some(k=>d.state.arcane[k]?.circle>=4));assert.ok(masters.some(k=>d.state.souls[k]?.proofs.includes('refine')));
 assert.ok(masters.every(k=>d.state.actors[k].agency&&d.state.backgrounds[k]));
 assert.equal(d.state.targets['asteria-arcane-essence'].arcane.seconds,60);
 assert.ok(d.state.world.facts['fact-era-history-elyndra-world']);
 const key=Object.keys(d.state.calendars).find(k=>k.startsWith('era-history-'));assert.ok(key);
 const world=key.slice('era-history-'.length),region=Object.values(d.state.worldScopes).find(x=>x.kind==='region'&&x.parent===world);assert.ok(region);
 assert.deepEqual(localCalendarDate(d.state,region.locations[0]),calendarDate(d.state,key));
 const s=finishStartingWorld(d,{playerName:'Iria',playerAge:15,region:'asteria',creation:{origin:'commoner',race:'human',discipline:'none',family:'none'}});
 validate(s);assert.equal(calendarDate(s).era,'Golden Age of Cultivation');
 assert.ok(s.actors.a.knowledge.includes('fact-era-history-elyndra-world'));assert.ok(s.actors.a.knowledge.includes('fact-era-history-elyndra-world-culture'));
});

test('native practice and creature environments reflect distinct historical conditions without rewriting costs',()=>{
 const era=chooseHistoricalEra(9,'cultivation');
 const targets=Object.fromEntries([['martial','condition'],['dimensional','recover'],['transmutation','regulate'],['covenant','resonate'],['mysticism','prepare-rite'],['godhood','draw-essence']].map(([k,kind])=>[k,{[k]:{kind,seconds:300}}]));
 applyEraDefinitions({targets},era);
 for(const k of ['martial','dimensional','transmutation','covenant'])assert.equal(targets[k][k].seconds,60);
 assert.equal(targets.mysticism.mysticism.seconds,300);
 const divine=chooseHistoricalEra(9,'divine');applyEraDefinitions({targets},divine);
 assert.equal(targets.godhood.godhood.seconds,60);
 const b={biospheres:{r:{capacity:100,populations:{plant:50,pred:4,grazer:10}}},wildSpecies:{plant:{family:'plant'},pred:{family:'canid'},grazer:{family:'stag'}},entities:{},organisations:{},targets:{road:{travel:{seconds:300}}}};
 frontierEra(b,chooseHistoricalEra(1,'beasts'));assert.equal(b.biospheres.r.populations.grazer,80);assert.equal(b.biospheres.r.capacity,800);assert.equal(b.targets.road.travel.seconds,900);
});
test('war society registers real conscription pools, rival political actions and funded career opportunities',()=>{
 const d=prepareStartingWorld({campaignId:'era-war-society',seed:489137,worldRegion:'asteria',physicalEndurance:false,era:'war'}),s=d.state;
 const ids=Object.keys(s.militaryUnits).filter(k=>k.endsWith('-era-formation'));assert.equal(ids.length,2);
 for(const id of ids){const u=s.militaryUnits[id],c=s.civilianSettlements[u.sourceSettlement];assert.ok(c.allocated>=u.capacity);assert.equal(u.active,0);assert.ok(s.actors[u.commander].agency.goals.some(g=>g.targetId===id+'-rivalry'));assert.ok(s.goods.stocks[u.org]['highmere-grain']>0);}
 assert.equal(s.militaryCampaigns['era-frontier-conflict'].status,'planned');
 assert.ok(Object.keys(s.organisations).some(k=>k.endsWith('-era-institution')));validate(s);
});
test('divine age creates distinct independently owned mortal traditions and divine identities',()=>{
 const d=prepareStartingWorld({campaignId:'era-divine-society',seed:489137,worldRegion:'asteria',physicalEndurance:false,era:'divine'}),s=d.state;
 for(const slug of ['seeded-tradition','seeded-tradition-2','seeded-tradition-3']){
  const god='deity-'+slug;assert.ok(s.divinities[god]);assert.equal(s.patronages[god].organisation,'power-'+slug);assert.ok(s.actors[god].agency);assert.ok(s.divineEssenceSources['essence-'+slug].capacity===5000000);
 }
 validate(s);
});

test('local historical ages alter actual education, market stock and local cultural knowledge',()=>{
 const era={name:'Age of Diverging Shores',year:91,localEras:{'seeded-frontier-1':'cultivation','seeded-frontier-2':'withering','glassreach-world':'withering'}};
 const d=prepareStartingWorld({campaignId:'era-local-conditions',seed:489137,worldRegion:'asteria',physicalEndurance:false,era}),s=d.state;
 assert.equal(s.goods.stocks['market-glassreach']['highmere-grain'],2);
 assert.equal(calendarDate(s,'era-history-glassreach-world').era,'Age of Withering');
 assert.equal(calendarDate(s,'era-history-seeded-frontier-1').era,'Golden Age of Cultivation');
 assert.equal(calendarDate(s,'era-history-seeded-frontier-2').era,'Age of Withering');
 const a=s.organisations['seeded-frontier-1-school'].academy,b=s.organisations['seeded-frontier-2-school'].academy;assert.ok(a.capacity>b.capacity);assert.ok(a.tuition<b.tuition);
 assert.ok(s.world.facts['fact-era-history-glassreach-world-conditions']);
 const player=finishStartingWorld(d,{playerName:'Ira',playerAge:20,location:'seeded-frontier-2-town',creation:{race:'human',origin:'commoner',discipline:'none',family:'none'}});
 assert.ok(player.actors.a.knowledge.includes('fact-era-history-seeded-frontier-2-conditions'));validate(player);
});

test('historical recognition appends a local era at the actual time without rewriting old dates, people or reserves',()=>{
 const d=prepareStartingWorld({campaignId:'era-succession',seed:489137,worldRegion:'asteria',physicalEndurance:false,era:'concord'});
 const s=finishStartingWorld(d,{playerName:'Ira',playerAge:20,region:'asteria',creation:{race:'human',origin:'commoner',discipline:'none',family:'none'}});
 const q={requestId:'era-notice',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'attempt',targetId:'survey-glassreach-atlas'};
 const action=resolve(s,q,'player');assert.equal(action.result.status,'committed');const n=action.state,old=calendarDate(n,'era-history-glassreach-world');
 const fact='fact-era-recognition-test',record={requestId:'record-era-cause',campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,intent:'gm-register',inputs:{facts:{[fact]:{entityId:'era-history-glassreach-world',kind:'fact',discovery:'narrative',text:'The local annals recognise the newly completed survey of Glassreach as the beginning of a new civil reckoning.'}}}};
 const established=resolve(n,record,'gm');assert.equal(established.result.status,'committed');
 const before=established.state,request={requestId:'recognise-era',campaignId:before.campaignId,expectedRevision:before.revision,rulesVersion:before.rulesVersion,intent:'gm-register',inputs:{calendarSuccessions:{'era-history-glassreach-world':{era:'Age of New Surveys',year:1,fact}}}};
 const r=resolve(before,request,'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.state.time,before.time);assert.deepEqual(r.state.actors,before.actors);assert.deepEqual(r.state.goods,before.goods);
 assert.equal(localCalendarDate(r.state,'glassreach-haven').era,'Age of New Surveys');assert.equal(calendarDate(r.state,'era-history-glassreach-world',before.time-1).era,old.era);
 assert.deepEqual(calendarDate(r.state),calendarDate(before));assert.equal(resolve(r.state,request,'gm').state,r.state);validate(r.state);
});

test('local historical conditions independently govern master populations and frontier military agendas',()=>{
 const era={name:'Age of Divided Horizons',year:71,localEras:{'seeded-frontier-1':'cultivation','seeded-frontier-2':'war'}};
 const d=prepareStartingWorld({campaignId:'local-era-population',seed:489137,worldRegion:'asteria',physicalEndurance:false,era}),s=d.state;
 const masters=Object.entries(s.actors).filter(([id])=>id.startsWith('era-master-'));
 assert.ok(masters.length>=3);
 assert.ok(masters.every(([,a])=>a.location==='seeded-frontier-1-town'));
 assert.ok(masters.every(([id])=>s.martial[id]?.awake||s.arcane[id]?.circle>=4||s.souls[id]?.proofs.includes('refine')||s.runic[id]?.order>=5));
 const stressed='seeded-frontier-2',quiet='seeded-frontier-1';
 assert.equal(s.militaryCampaigns['era-frontier-conflict'].status,'planned');
 assert.equal(s.militaryUnits[stressed+'-era-formation'].training,75);
 assert.equal(s.militaryUnits[quiet+'-era-formation'].training,45);
 assert.ok(s.actors[stressed+'-steward'].agency.goals.some(g=>g.intent==='declare-rivalry'));
 assert.ok(!s.actors[quiet+'-steward'].agency.goals.some(g=>g.targetId===quiet+'-era-formation-rivalry'));
 assert.ok(!s.actors[quiet+'-steward'].agency.goals.some(g=>g.targetId===quiet+'-era-formation-declare'));
 assert.ok(s.actors[quiet+'-steward'].agency.goals.some(g=>g.targetId===quiet+'-era-formation-muster'));
 assert.equal(s.politics?.rivalries.length??0,0);validate(s);
});

test('historical aptitude survives world-first finalisation and does not require choosing a native discipline',()=>{
 const era={name:'Age of Unequal Horizons',year:43,localEras:{'seeded-frontier-1':{name:'Age of Geniuses',year:12,talent:'abundant'},'seeded-frontier-2':{name:'Age of Rare Gifts',year:68,talent:'scarce'}}};
 const d=prepareStartingWorld({campaignId:'era-player-latent',seed:489137,worldRegion:'asteria',physicalEndurance:false,era});
 const options={playerName:'Nera',playerAge:22,location:'seeded-frontier-1-town',creation:{race:'human',origin:'commoner',discipline:'none',family:'none'}};
 const a=finishStartingWorld(d,options),base=a.actors.a.living.development.potential;
 assert.equal(base.length,8);assert.equal(a.souls.a,undefined);assert.equal(a.arcane.a,undefined);
 const trained=finishStartingWorld(d,{...options,creation:{...options.creation,discipline:'soul'}});
 assert.deepEqual(trained.actors.a.living.development.potential.filter(p=>base.some(x=>x.group===p.group)),base);
 assert.ok(trained.souls.a);assert.deepEqual(d.state.actors.a.living.name,'Reserved player slot');
 const migrant=finishStartingWorld(d,{...options,creation:{...options.creation,upbringing:'seeded-frontier-2-town'}});
 assert.notDeepEqual(migrant.actors.a.living.development.potential,base);
 validate(a);validate(trained);validate(migrant);
});
test('a locally divine age establishes independent competing traditions in its own region',()=>{
 const era={name:'Age of Independent Shores',year:101,localEras:{'seeded-frontier-1':'divine','seeded-frontier-2':'withering'}};
 const d=prepareStartingWorld({campaignId:'era-local-divine',seed:489137,worldRegion:'asteria',physicalEndurance:false,era}),s=d.state;
 for(const slug of ['seeded-tradition','seeded-tradition-2','seeded-tradition-3']){
  const org='power-'+slug,god='deity-'+slug;assert.equal(s.actors[org+'-worker'].location,'seeded-frontier-1-town');assert.equal(s.patronages[god].organisation,org);assert.ok(s.divinities[god]);assert.ok(s.actors[god].agency);
 }
 validate(s);
});

test('independent primordial accounts distinguish belief, fact and earned evidence without imposing a universal origin',()=>{
 const era={name:'Age of Scattered Records',year:42,civilisations:[],originRecords:[
 {id:'stone-memory',scope:'elyndra-world',name:'Stone Memory',kind:'belief',account:'Some early communities believed the first peoples emerged from living stone.',location:'seeded-frontier-1-town',ancestralSpecies:{name:'Stone Wanderers',family:'lithic',history:'Fossil impressions establish a vanished stone-bodied species, but not the origin of other peoples.'},witness:{name:'Ilyr',race:'elf',age:310,location:'seeded-frontier-1-town',history:'Ilyr studied the old inscriptions over many generations.',personality:[30,90,60,65,30],native:{soul:{stage:8,su:20,essence:12}}},evidence:{location:'seeded-frontier-1-town',text:'The surviving inscription contains the symbol of a stone-bodied people; it does not establish their origin.',dc:1,seconds:60,relic:{name:'Ancient lithic fragment',quantity:2}}},
 {id:'glass-voyagers',scope:'glassreach-world',name:'Voyager Annals',kind:'fact',account:'The earliest surviving settlement records describe migration from another realm.',location:'glassreach-haven'},
 {id:'old-drake',scope:'elyndra-world',name:'The Long Watch',kind:'rumour',account:'Local accounts describe a solitary drake that remembers vanished roads.',witness:{name:'The Long Watcher',age:450,location:'asteria-ruin',history:'An independent ancient survivor of the local drake population.',personality:[20,80,70,40,20],wildlife:{species:'species-glasswing',anatomy:['head','torso','wings','tail','scales'],hp:150,mana:80,attribute:22}}}
 ]};
 const d=prepareStartingWorld({campaignId:'origin-independent-accounts',seed:489137,worldRegion:'asteria',era,physicalEndurance:false}),s=d.state;
 assert.equal(s.world.facts['fact-origin-stone-memory-account'].kind,'belief');
 assert.equal(s.world.facts['fact-origin-glass-voyagers-account'].kind,'fact');
 assert.equal(s.world.facts['fact-origin-stone-memory-finding'].discovery,'resolved');
 assert.equal(s.world.entities['origin-glass-voyagers'].links[0].id,'glassreach-world');
 assert.equal(s.actors.a.knowledge.includes('fact-origin-stone-memory-finding'),false);
 assert.equal(s.wildSpecies['origin-stone-memory-species'].family,'lithic');assert.ok(Object.values(s.biospheres).every(b=>!b.populations['origin-stone-memory-species']));
 assert.ok(s.souls['origin-stone-memory-witness'].proofs.includes('refine'));assert.equal(s.actors['origin-old-drake-witness'].wildlife.species,'species-glasswing');assert.equal(s.actors['origin-old-drake-witness'].living.origin,'wildlife');
 const p=finishStartingWorld(d,{playerName:'Iria',playerAge:20,location:'seeded-frontier-1-town',creation:{origin:'commoner',race:'human',discipline:'none',family:'none'}});
 const act=(state,id,intent='attempt')=>resolve(state,{requestId:'origin-'+id+'-'+state.revision,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:'a',intent,targetId:id},state.actors.a.controller);
 assert.ok(p.actors.a.knowledge.includes('fact-origin-stone-memory'));assert.ok(!p.actors.a.knowledge.includes('fact-origin-stone-memory-finding'));assert.equal(act(p,'origin-stone-memory-recover','gather').result.status,'rejected');
 const survey=act(p,'origin-stone-memory-survey');assert.equal(survey.result.status,'committed',JSON.stringify(survey.result));assert.equal(survey.result.success,true);assert.ok(survey.state.actors.a.knowledge.includes('fact-origin-stone-memory-finding'));assert.equal(survey.state.world.facts['fact-origin-stone-memory-account'].kind,'belief');const recovered=act(survey.state,'origin-stone-memory-recover','gather');assert.equal(recovered.result.success,true,JSON.stringify(recovered.result));assert.equal(recovered.state.goods.stocks.a['origin-stone-memory-relic'],1);assert.equal(recovered.state.goods.stocks['origin-stone-memory']['origin-stone-memory-relic'],1);validate(recovered.state);
 assert.throws(()=>historicalOriginBatches(s,chooseHistoricalEra(1,{...era,originRecords:[{...era.originRecords[0],location:'glassreach-haven'}]})),/outside its scope/);
 assert.throws(()=>chooseHistoricalEra(1,{...era,originRecords:[era.originRecords[0],era.originRecords[0]]}),/invalid historical origin record/);
 assert.deepEqual(historicalOriginBatches(s,chooseHistoricalEra(1,'concord')),[]);
});

test('primordial families preserve real multigeneration inheritance and independently embodied spirits and gods',()=>{
 const trait='soul-heritage-essence-legendary',loc='seeded-frontier-1-town',remote='glassreach-haven';
 const era={name:'Age of Scattered Houses',year:72,civilisations:[],originRecords:[
  {id:'old-line',scope:'elyndra-world',name:'The Crossing Line',kind:'fact',account:'A family preserved its bloodline through migration after a former society disappeared.',location:loc,witness:{name:'Elar',race:'elf',age:390,location:loc,history:'Elar remembers the crossing and attained personal spiritual perception.',personality:[30,80,60,70,35],native:{soul:{stage:8,su:20,essence:12}}},lineage:{name:'House of the Crossing',history:'Three living generations record a family migration between worlds.',constitution:trait,descendants:[{name:'Teral',age:260,location:remote,history:'Teral established a new household in Glassreach.',personality:[60,80,50,60,45]},{name:'Liora',age:95,location:remote,history:'Liora grew up in Glassreach and has not yet entered a native discipline.',personality:[45,60,70,50,80]}]}},
  {id:'old-wind',scope:'glassreach-world',name:'First Winds',kind:'belief',account:'The local people describe independent winds before written history.',witness:{name:'Wind of the Hollow',spirit:{axis:3,nature:'wind'},age:1800,location:remote,history:'An independent spirit recalls several periods of habitation.',personality:[30,80,65,70,20]}},
  {id:'old-light',scope:'glassreach-world',name:'The Last Light',kind:'rumour',account:'Travellers remember an isolated deity without a temple.',witness:{name:'Neral',divine:true,age:2100,location:remote,history:'An independent divine inhabitant ignited a spark and developed the early Firmament.',personality:[35,90,75,55,25],native:{godhood:{rank:2,deu:0}}}}
 ]};
 const d=prepareStartingWorld({campaignId:'primordial-living-lines',seed:489137,worldRegion:'asteria',era,physicalEndurance:false}),s=d.state,house='origin-old-line-house',elder='origin-old-line-witness',parent='origin-old-line-descendant-1',child='origin-old-line-descendant-2';
 assert.deepEqual(s.kinship[parent].parents,[elder]);assert.deepEqual(s.kinship[child].parents,[parent]);assert.equal(s.actors[child].location,remote);
 for(const id of [parent,child]){assert.equal(s.actors[id].living.development.constitutions[0].id,trait);assert.equal(s.actors[id].living.development.constitutions[0].expression,'dormant');assert.equal(s.souls[id],undefined);}
 assert.equal(s.families[house].organisation,undefined);assert.ok(s.souls[elder].proofs.includes('refine'));
 const spirit='origin-old-wind-witness',god='origin-old-light-witness';
 assert.equal(s.actors[spirit].living.origin,'spirit');assert.equal(s.spirits[spirit].nature,'wind');assert.equal(s.covenant?.[spirit],undefined);
 assert.equal(s.divinities[god].origin,'traditional');assert.equal(s.divinities[god].dp,0);assert.equal(s.divineFirmaments[god].proofs.length,2);assert.equal(s.patronages[god],undefined);assert.equal(s.divineFirmaments[god].domain,undefined);validate(s);
 const n=finishStartingWorld(d,{playerName:'Ira',playerAge:35,location:remote,creation:{origin:'commoner',familyId:house,parents:[child],discipline:'soul'}});
 assert.deepEqual(n.kinship.a.parents,[child]);assert.equal(n.actors.a.living.development.constitutions[0].id,trait);assert.equal(n.actors.a.living.development.constitutions[0].expression,'dormant');assert.equal(n.souls.a.proofs.length,0);validate(n);
});

test('a primordial refuge supports an original living species, independent multi-native guardian and usable ancient spatial legacy',()=>{
 const id='origin-lithic-refuge',town='seeded-frontier-1-town',site=id+'-site',guardian=id+'-witness',region=id+'-region',species=id+'-species',anchor=id+'-anchor';
 const era={name:'Age of the Remaining Sanctuaries',year:82,civilisations:[],originRecords:[{id:'lithic-refuge',scope:'elyndra-world',name:'The Deep Refuge',kind:'fact',account:'A secluded lithic people survived beyond the settlements.',location:town,ancestralSpecies:{name:'Living Basalt Colossi',family:'lithic',history:'Stone-bodied beings survived the disappearance of the ancient plateau.'},habitat:{name:'Basalt Hollow',history:'A secluded remnant of the ancient plateau.',approach:town,travel:180,capacity:80,population:3},witness:{name:'Varel of the Hollow',age:2800,location:site,history:'Varel remembers the earlier plateau and independently developed soul and spatial capabilities.',personality:[30,80,25,80,60],wildlife:{species,anatomy:['shell','limbs','head','heart'],hp:800,mana:100,attribute:32,guarded:true},native:{soul:{stage:8,su:20,essence:12},dimensional:{attainment:5,sru:12}}},anchor:{name:'Old Meridian',history:'A surviving stable spatial reference from the early plateau.',location:site,attuned:true},evidence:{location:site,text:'The ancient reference and preserved inscriptions show the refuge was occupied before the nearby towns.',dc:1,seconds:60,relic:{name:'Plateau fragment',quantity:2}}}]};
 const d=prepareStartingWorld({campaignId:'primordial-refuge',seed:489137,worldRegion:'asteria',era,physicalEndurance:false}),s=d.state;
 assert.equal(s.biospheres[region].populations[species],3);assert.equal(s.actors[guardian].wildlife.region,region);assert.ok(s.actors[guardian].living.health.maxHp>800,'native embodiment must increase the authored base health');assert.ok(s.souls[guardian].proofs.includes('refine'));assert.equal(s.dimensional[guardian].proofs.length,5);assert.deepEqual(s.dimensional[guardian].anchors,[anchor]);assert.equal(s.dimensionalAnchors[anchor].location,site);assert.ok(s.creatureTerritories[guardian]);validate(s);
 let n=finishStartingWorld(d,{playerName:'Ira',playerAge:24,location:town,creation:{race:'human',origin:'commoner',discipline:'none',family:'none'}});
 const act=(intent,targetId)=>{const r=resolve(n,{requestId:'refuge-'+n.revision+'-'+targetId,campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,actorId:'a',intent,targetId},'player');if(r.result.status==='committed')n=r.state;return r.result;};
 assert.equal(act('move',id+'-approach').status,'committed');assert.equal(act('attempt',id+'-survey').status,'rejected');assert.equal(act('interact','greet-'+guardian).social.outcome,'welcomed');assert.equal(act('interact',id+'-pass').creaturePassage.creature,guardian);assert.equal(act('attempt',id+'-survey').success,true);assert.ok(n.actors.a.knowledge.includes('fact-'+anchor));assert.equal(act('gather',id+'-recover').success,true);assert.equal(n.goods.stocks.a[id+'-relic'],1);assert.equal(n.biospheres[region].populations[species],3);assert.equal(n.dimensional.a,undefined);validate(n);
});

test('successor civilisations preserve distinct accounts of a shared origin and can reference earlier registered records without granting discoveries',()=>{
 const root='origin-first-shore',loc='era-polity-east-capital',west='era-polity-west-capital';
 const era={name:'Age of Divergent Shores',year:205,civilisations:[{id:'east',base:'withering',ancient:'none'},{id:'west',base:'enlightenment',ancient:'none'}],originRecords:[
 {id:'first-shore',scope:'elyndra-world',name:'First Shore Records',kind:'belief',account:'The earliest songs attribute the plateau to a vanished people.',ancestralSpecies:{name:'Shore Builders',history:'Old fossil beds preserve a vanished species.',family:'lithic'},location:loc,evidence:{location:loc,text:'The old fragment records a shore settlement, not a creation event.',dc:1,seconds:60},receptions:[{location:loc,subject:'era-polity-east',kind:'belief',account:'The eastern households honour the builders as ancestors.',sourceKnown:true},{location:west,subject:'era-polity-west',kind:'rumour',account:'Western surveyors dispute whether the builders inhabited the plateau.',sourceKnown:true}]},
 {id:'later-survey',scope:'elyndra-world',name:'Later Survey',kind:'fact',account:'Later historians compared their records with the First Shore archive.',subjects:[root,root+'-species'],location:west}
 ]};
 const d=prepareStartingWorld({campaignId:'primordial-successor-accounts',seed:489137,worldRegion:'asteria',era,physicalEndurance:false}),s=d.state;
 assert.equal(s.world.facts['fact-'+root+'-account'].kind,'belief');assert.equal(s.world.facts['fact-'+root+'-reception-1-account'].kind,'belief');assert.equal(s.world.facts['fact-'+root+'-reception-2-account'].kind,'rumour');
 assert.ok(s.world.entities['origin-later-survey'].links.some(l=>l.id===root));assert.ok(s.world.entities['era-history-elyndra-world'].links.some(l=>l.id===root));
 const n=finishStartingWorld(d,{playerName:'Ira',playerAge:24,location:west,creation:{race:'human',origin:'commoner',discipline:'none',family:'none'}});
 assert.ok(n.actors.a.knowledge.includes('fact-'+root+'-reception-2'));assert.ok(n.actors.a.knowledge.includes('fact-'+root));assert.ok(!n.actors.a.knowledge.includes('fact-'+root+'-reception-1'));assert.ok(!n.actors.a.knowledge.includes('fact-'+root+'-finding'));assert.equal(n.actors.a.knowledge.includes('fact-'+root+'-account'),false);validate(n);
});

test('independently authored annals use supplied history without a continental calendar or invented ancient traditions',()=>{
 const state={world:{entities:{'remote-world':{name:'The Distant World'},'other-world':{name:'The Unrecorded World'}},facts:{}},worldScopes:{'remote-world':{kind:'world'},'other-world':{kind:'world'}}};
 const era=chooseHistoricalEra(2,{name:'Age of Mists',year:51,histories:{'remote-world':{era:'Age of the Quiet Sea',year:12,periods:['The Silence'],traditions:['The inhabitants preserve accounts of independent migrations.']}}});
 const batch=historicalWorldBatch(state,2,era,{authoredOnly:true});
 assert.deepEqual(Object.keys(batch.entities),['era-history-remote-world']);assert.equal(batch.calendars,undefined);
 assert.match(batch.facts['fact-era-history-remote-world'].text,/Age of the Quiet Sea, year 12/);assert.match(batch.facts['fact-era-history-remote-world-tradition'].text,/independent migrations/);
});
