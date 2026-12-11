import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fixture,currentFixture,resolve,validate,view,nextNpcTurn,worldView,nativeProgressionOptions} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {prepare,reconcile} from './bridge.mjs';
import {decode,decodeCurrent} from './cloud-adapter.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';
import {martialProductionFoundation,martialWorldLaw} from './world-martial-law.mjs';
const tissues=['flesh','tendon','bone','marrow','organ'];
const law={name:'Test martial anatomy',benchmarks:Object.fromEntries(tissues.map(k=>[k,8])),healthGains:Object.fromEntries(tissues.map(k=>[k,2])),baseReserve:10,pathways:{root:{requires:[],capacity:5},branch:{requires:['root'],capacity:10},special:{requires:['root'],capacity:20,trait:'infinite'}},traits:{infinite:{learning:4,control:4,reserve:15,requires:['flesh']}}};
const t=(kind,extra={})=>({location:'yard',progress:0,martial:{law:'human',kind,seconds:3,cost:0,dc:1,vitalCost:0,...extra}});
const talent=profile=>({group:'body',disciplines:['martial','unarmed'],...(profile?{profile}:{})});
const author=(s,inputs)=>resolve(s,{requestId:`gm-${s.revision}`,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs},'gm');
function setup(grade='F',inherited=false){const s=fixture();s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Disciple');s.actors.a.attribute=50;if(inherited)s.actors.a.living.development={ancestry:{lineages:['ash']},constitutions:[{id:'infinite',nativeLaw:'martial-v1',origin:'inherited',lineage:'ash',expression:'dormant'}],potential:[]};const targets={awake:t('awaken-vital'),root:t('open-pathway',{subject:'root',vitalCost:3}),branch:t('open-pathway',{subject:'branch',vitalCost:5}),special:t('open-pathway',{subject:'special',vitalCost:5}),circulate:t('circulate',{effort:10}),force:t('reinforce',{vitalCost:2}),trait:t('awaken-trait',{subject:'infinite'}),assess:t('assess'),restricted:{location:'yard',progress:0,martialAccess:{law:'human',proofs:['flesh'],pathways:['root'],awake:true}}};for(const k of tissues){targets['train-'+k]=t('condition',{subject:k,effort:2});targets['prove-'+k]=t('prove',{subject:k});}const r=author(s,{martialLaws:{human:law},martialEnroll:{a:{law:'human',talent:talent(grade==='random'?null:grade)}},targets});assert.equal(r.result.status,'committed',r.result.detail);return r.state;}
function currentConditioningSetup(effort=6){
 const s=currentFixture();s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Disciple');s.actors.a.attribute=50;
 const targets=Object.fromEntries(tissues.flatMap(k=>[['train-'+k,t('condition',{law:martialWorldLaw,subject:k,effort})],['prove-'+k,t('prove',{law:martialWorldLaw,subject:k})]]));
 const r=author(s,{...martialProductionFoundation(),martialEnroll:{a:{law:martialWorldLaw,talent:talent('F'),focus:'motor-coordination'}},targets});
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));return r.state;
}
const q=(s,targetId,intent='cultivate-martial',actorId='a')=>({requestId:`act-${s.revision}-${actorId}`,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent,targetId,actorId});
const act=(s,target,intent)=>resolve(s,q(s,target,intent),'player');
function step(s,target,intent){const r=act(s,target,intent);assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);validate(r.state);return r.state;}
function awake(s){for(const k of tissues){while(s.martial.a.training[k]<8)s=step(s,'train-'+k);s=step(s,'prove-'+k);}return step(s,'awake');}
const reason=(s,target,r,intent)=>{const o=act(s,target,intent);assert.equal(o.result.reason,r);assert.equal(o.state,s);};
test('grouped potential creates coherent learning profiles with distinct rates but no realm ceiling',()=>{let f=setup(),ss=setup('SS');f=step(f,'train-flesh');ss=step(ss,'train-flesh');assert.equal(f.martial.a.training.flesh,2);assert.equal(ss.martial.a.training.flesh,8);assert.equal(ss.actors.a.living.development.potential[0].profile,'SS');assert.deepEqual(ss.actors.a.living.development.potential[0].disciplines,['martial','unarmed']);assert.equal(awake(f).martial.a.awake,true);assert.equal(awake(ss).martial.a.awake,true);});
test('age and elapsed time alone never produce native progress; proof required for awakening',()=>{let s=setup();s.time=999999;reason(s,'awake','martial-capability');reason(s,'prove-flesh','martial-capability');s=step(s,'train-flesh');assert.equal(s.martial.a.training.flesh,2);reason(s,'prove-flesh','martial-capability');});
test('proved tissues increase actual shared HP capacity once, preserving existing damage',()=>{let s=setup('SS');s.actors.a.living.health.hp=83;s=step(s,'train-flesh');s=step(s,'prove-flesh');assert.equal(s.actors.a.living.health.maxHp,102);assert.equal(s.actors.a.living.health.hp,85);reason(s,'prove-flesh','martial-capability');reason(s,'train-flesh','benchmark-ready');});
test('awakening establishes empty Vital Force capacity, circulation fills it, pathways cost force',()=>{let s=awake(setup('SS'));assert.equal(view(s,'a','player').martial.capacity,10);assert.equal(s.martial.a.vital,0);reason(s,'root','vital-force');reason(s,'branch','martial-capability');s=step(s,'circulate');s=step(s,'root');assert.equal(s.martial.a.vital,7);assert.equal(view(s,'a','player').martial.capacity,15);s=step(s,'branch');assert.equal(s.martial.a.vital,2);assert.equal(view(s,'a','player').martial.capacity,25);assert.equal(s.actors.a.mana,100);});
test('expressed inherited advantage changes capacity and unlocks unique anatomy',()=>{let s=awake(setup('F',true));s=step(s,'circulate');s=step(s,'root');reason(s,'special','martial-capability');s=step(s,'trait');assert.equal(s.actors.a.living.development.constitutions[0].expression,'expressed');assert.equal(view(s,'a','player').martial.capacity,30);assert.equal(s.martial.a.vital,7);s=step(s,'special');assert.equal(view(s,'a','player').martial.capacity,50);let ordinary=awake(setup('SS'));reason(ordinary,'trait','martial-capability');});
test('failed uncertain opening spends force and applies actual backlash, never opens a path',()=>{let s=awake(setup());s=step(s,'circulate');s.actors.a.attribute=10;s.actors.a.proficiency=0;s.targets.root.martial.dc=20;s.targets.root.physical={onFailure:{damage:5,injury:{site:'arm',description:'Vital deviation',blocks:['circulation']}}};const r=act(s,'root');assert.equal(r.result.status,'committed');assert.equal(r.result.success,false);assert.equal(r.state.martial.a.vital,7);assert.deepEqual(r.state.martial.a.open,[]);assert.equal(r.result.health.hpDelta,-5);r.state.targets.circulate.physical={requires:['circulation']};reason(r.state,'circulate','physical-capability');});
test('capability gates apply to ordinary actions without replacing their native owners',()=>{let s=awake(setup('SS'));reason(s,'restricted','martial-capability','practice');s=step(s,'circulate');s=step(s,'root');s=step(s,'restricted','practice');assert.equal(s.targets.restricted.progress,1);reason(s,'branch','unsupported','practice');});
test('potential is hidden until assessed, and deterministic grouped draws replay without new RNG',()=>{let s=setup('random');const again=setup('random');assert.deepEqual(s,again);assert.equal(view(s,'a','player').martial.potential,undefined);assert.equal(worldView(s,'player','a').martial,undefined);s=step(s,'assess');assert.equal(view(s,'a','player').martial.potential,s.actors.a.living.development.potential[0].profile);reason(s,'assess','already-assessed');});
test('invalid or cyclic definitions and enrollment overwrites fail atomically',()=>{const s=setup();assert.equal(author(s,{martialEnroll:{a:{law:'human'}}}).result.reason,'world-definition');const bad=structuredClone(law);bad.pathways.root.requires=['branch'];assert.equal(author(s,{martialLaws:{bad}}).result.reason,'world-definition');assert.equal(author(s,{targets:{bad:{...t('circulate',{effort:1}),nativePractice:{}}}}).result.reason,'world-definition');});
test('independent NPCs use the same native practice owner and action scheduler',()=>{const s=setup(),b={controller:'world',location:'yard',mana:100,attribute:50,proficiency:2,knowledge:[],living:ordinaryHuman('Rival'),agency:{personality:{ambition:80,diligence:70,caution:20,compassion:50,sociability:20},relationships:{},goals:[{id:'train',intent:'cultivate-martial',targetId:'train-flesh',motive:'growth',priority:50,repeat:false,done:false}],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}}};const o=author(s,{actors:{b},martialEnroll:{b:{law:'human',talent:talent('A')}}});assert.equal(o.result.status,'committed',o.result.detail);const r=resolve(o.state,nextNpcTurn(o.state,'world'),'world');assert.equal(r.result.npcAction.intent,'cultivate-martial');assert.equal(r.state.martial.b.training.flesh,8);assert.equal(r.state.martial.a.training.flesh,0);validate(r.state);});
test('native effects persist through bridge with exact replay and no duplicate training',()=>{const s=currentConditioningSetup(2),request=q(s,'train-flesh'),p=prepare({revision:'one',text:JSON.stringify(s)},request,'player');assert.equal(p.kind,'write');const n=decode(p.after,'disposable');assert.deepEqual(reconcile({text:p.after},request,'player'),resolve(s,request,'player').result);assert.deepEqual(resolve(n,request,'player').state,n);assert.equal(n.martial.a.training.flesh,2);});
test('reinforcement spends native force rather than mana and does not grant permanent free strength',()=>{let s=awake(setup('SS'));s=step(s,'circulate');reason(s,'force','martial-capability');s=step(s,'root');const r=act(s,'force');assert.equal(r.result.success,true);assert.equal(r.result.cultivation.vitalDelta,-2);assert.equal(r.state.martial.a.vital,5);assert.equal(r.state.actors.a.mana,s.actors.a.mana);assert.equal(r.state.actors.a.living.health.maxHp,s.actors.a.living.health.maxHp);});
test('opening talent assignment cannot reroll a previously established group',()=>{const s=setup('A'),n=structuredClone(s);delete n.martial.a;assert.equal(author(n,{martialEnroll:{a:{law:'human',talent:talent('SS')}}}).result.reason,'world-definition');const r=author(n,{martialEnroll:{a:{law:'human'}}});assert.equal(r.result.status,'committed');assert.equal(r.state.actors.a.living.development.potential[0].profile,'A');assert.equal(r.state.rng,n.rng);});

// Advanced paths: source-specific Dantian Sea is not a generic character level.
function depthSetup(){const s=fixture();s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Disciple');s.actors.a.attribute=50;
 const anatomy={...structuredClone(law),depth:{refinement:{root:8,branch:8},dantian:{requires:['root','branch'],reserve:40,cost:10}}};
 const targets={awake:t('awaken-vital'),root:t('open-pathway',{subject:'root',vitalCost:3}),branch:t('open-pathway',{subject:'branch',vitalCost:5}),circulate:t('circulate',{effort:10}),refineRoot:t('refine-pathway',{subject:'root',effort:2,vitalCost:2}),refineBranch:t('refine-pathway',{subject:'branch',effort:2,vitalCost:2}),sea:t('form-dantian',{vitalCost:10})};for(const k of tissues){targets['train-'+k]=t('condition',{subject:k,effort:2});targets['prove-'+k]=t('prove',{subject:k});}
 const r=author(s,{martialLaws:{human:anatomy},martialEnroll:{a:{law:'human',talent:talent('SS')}},targets});assert.equal(r.result.status,'committed',r.result.detail);return r.state;}
function openBoth(s){s=awake(s);s=step(s,'circulate');s=step(s,'root');return step(s,'branch');}
function refined(s){s=openBoth(s);s=step(s,'circulate');s=step(s,'refineRoot');return step(s,'refineBranch');}
function sea(s){return step(refined(s),'sea');}
function techniques(s){const r=author(s,{entities:{manual:{kind:'manual',name:'Projection manual',summary:'A method of extending force',links:[]}},facts:{'fact-manual':{entityId:'manual',text:'The projection method is known',kind:'fact',discovery:'narrative'},'fact-result':{entityId:'manual',text:'A remote mechanism can be opened',kind:'fact',discovery:'resolved'}},martialTechniques:{wave:{law:'human',name:'Blade Wave',pathways:['branch'],sea:true,benchmark:8,vitalCost:3,modifier:10,applications:['projection'],knowledge:'fact-manual'}},targets:{study:t('study-technique',{subject:'wave',effort:2,vitalCost:3}),proveWave:t('prove-technique',{subject:'wave',vitalCost:3}),project:{location:'yard',progress:0,context:{actorId:'a',description:'Project force at a distant mechanism',dc:25,cost:0,seconds:5,uses:1,requiresKnowledge:[],successFacts:['fact-result']},martialUse:{law:'human',technique:'wave',application:'projection'}}}});assert.equal(r.result.status,'committed',r.result.detail);return r.state;}
function learnManual(s){const r=resolve(s,{requestId:`reveal-${s.revision}`,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-manual']}},'gm');assert.equal(r.result.status,'committed');return r.state;}
function trained(){let s=learnManual(techniques(sea(depthSetup())));s=step(s,'circulate');s=step(s,'study');return step(s,'proveWave');}
test('dantian formation requires actual opened and refined pathways and consumes force without free replenishment',()=>{let s=openBoth(depthSetup());reason(s,'sea','martial-capability');s=step(s,'circulate');s=step(s,'refineRoot');reason(s,'sea','martial-capability');s=step(s,'refineBranch');const before=s.martial.a.vital;s=step(s,'sea');assert.equal(s.martial.a.depth.sea,true);assert.equal(s.martial.a.vital,before-10);assert.equal(view(s,'a','player').martial.capacity,65);reason(s,'sea','martial-capability');});
test('refinement requires an open pathway and failed attempts spend force without mastery',()=>{let s=awake(depthSetup());reason(s,'refineRoot','martial-capability');s=step(s,'circulate');s=step(s,'root');s.actors.a.attribute=0;s.actors.a.proficiency=0;s.targets.refineRoot.martial.dc=27;const before=s.martial.a.vital;const r=act(s,'refineRoot');assert.equal(r.result.status,'committed');assert.equal(r.result.success,false);assert.equal(r.state.martial.a.vital,before-2);assert.equal(r.state.martial.a.depth,undefined);});
test('dantian-dependent technique requires knowledge, practice and a separate capability demonstration',()=>{let s=techniques(openBoth(depthSetup()));s=learnManual(s);reason(s,'study','martial-capability');s=techniques(sea(depthSetup()));reason(s,'study','martial-capability');s=learnManual(s);reason(s,'proveWave','martial-capability');s=step(s,'circulate');s=step(s,'study');reason(s,'project','technique-capability','attempt');s=step(s,'proveWave');assert.equal(s.martial.a.depth.techniques.wave.proven,true);});
test('proven technique modifies real contextual resolution and pays native resource once',()=>{const s=trained();s.actors.a.attribute=30;s.actors.a.proficiency=4;const q1=q(s,'project','attempt'),r=resolve(s,q1,'player');assert.equal(r.result.status,'committed');assert.equal(r.result.success,true);assert.equal(r.result.roll,null);assert.equal(r.result.techniqueUse.modifier,10);assert.equal(r.state.martial.a.vital,s.martial.a.vital-3);assert.equal(r.state.actors.a.mana,s.actors.a.mana);assert.deepEqual(r.result.discovery.learned,['fact-result']);assert.deepEqual(resolve(r.state,q1,'player'),{state:r.state,result:r.result});});
test('technique failure spends force and never grants the concealed discovery',()=>{const s=trained();s.actors.a.attribute=10;s.actors.a.proficiency=0;s.targets.project.context.dc=30;const r=act(s,'project','attempt');assert.equal(r.result.status,'committed');assert.equal(r.result.success,false);assert.equal(r.state.martial.a.vital,s.martial.a.vital-3);assert.deepEqual(r.result.discovery.learned,[]);});
test('technique use cannot bypass insufficient force, physical restrictions or mismatched application',()=>{const s=trained();s.martial.a.vital=0;reason(s,'project','vital-force','attempt');s.martial.a.vital=3;s.targets.project.physical={requires:['grip']};s.actors.a.living.health.injuries=[{id:'old',site:'arm',description:'Broken grip',blocks:['grip']}];reason(s,'project','physical-capability','attempt');s.targets.project.martialUse.application='healing';assert.throws(()=>validate(s),/martial application/);});
test('new technique definitions are additive and validate against native anatomy',()=>{const s=techniques(sea(depthSetup()));assert.equal(author(s,{martialTechniques:{wave:s.martialTechniques.wave}}).result.reason,'world-definition');assert.equal(author(s,{martialTechniques:{bad:{...s.martialTechniques.wave,pathways:['absent']}}}).result.reason,'world-definition');assert.equal(author(s,{martialTechniques:{different:{...s.martialTechniques.wave,name:'Impact Palm'}}}).result.status,'committed');});
test('advanced martial state survives historical serialization and validates mastery provenance',()=>{const s=refined(depthSetup()),request=q(s,'sea'),committed=resolve(s,request,'player');assert.equal(committed.result.status,'committed');assert.throws(()=>decodeCurrent(JSON.stringify(s),s.campaignId),/legacy-embodiment/);const n=decode(JSON.stringify(committed.state),'disposable');assert.deepEqual(resolve(n,request,'player').result,resolve(s,request,'player').result);assert.deepEqual(resolve(n,request,'player').state,n);n.martial.a.depth.refined.branch=1;assert.throws(()=>validate(n),/dantian state/);});

// Manifestations are earned capabilities, not automatic rank rewards.
function highSetup(){const s=trained();const high={aura:{technique:'wave',proofCost:2,cost:4,shield:12,seconds:30},intent:{technique:'focus',domain:'Sword Intent',proofCost:3,cost:4,modifier:12},physique:{name:'Integrated Body',cost:5,hp:20,reserve:15}};
 const hit=(damage,damageKind)=>({location:'yard',progress:0,physical:{onSuccess:{damage,damageKind,injury:{site:'arm',description:'Impact wound'}},onFailure:{damage,damageKind,injury:{site:'arm',description:'Impact wound'}}}});
 const r=author(s,{martialHigh:{human:high},martialTechniques:{focus:{...s.martialTechniques.wave,name:'Focused blade',applications:['focus']}},targets:{auraProof:t('prove-aura',{vitalCost:2}),auraRaise:t('raise-aura',{vitalCost:4}),focusStudy:t('study-technique',{subject:'focus',effort:2,vitalCost:3}),focusProof:t('prove-technique',{subject:'focus',vitalCost:3}),intent:t('manifest-intent',{vitalCost:3}),physique:t('integrate-physique',{vitalCost:5}),impact:hit(8,'kinetic'),heat:hit(8,'environment'),spell:hit(8,'magical'),intentUse:{location:'yard',progress:0,context:{actorId:'a',description:'Impress sword intent upon a resistant seal',dc:25,cost:0,seconds:5,uses:1,requiresKnowledge:[],successFacts:['fact-result']},martialIntentUse:{law:'human',domain:'Sword Intent'}}}});assert.equal(r.result.status,'committed',r.result.detail);return r.state;}
function recharge(s){while(s.martial.a.vital<20)s=step(s,'circulate');return s;}
function auraReady(){return step(recharge(highSetup()),'auraProof');}
function raised(){return step(auraReady(),'auraRaise');}
function intentReady(){let s=recharge(auraReady());s=step(s,'focusStudy');s=step(s,'focusProof');return step(s,'intent');}
test('Qi aura requires a demonstrated technique and costs force to prove and activate; active shields cannot stack',()=>{let s=highSetup();reason(s,'auraRaise','martial-capability');s=recharge(s);const before=s.martial.a.vital;s=step(s,'auraProof');assert.equal(s.martial.a.vital,before-2);reason(s,'auraProof','martial-capability');s=step(s,'auraRaise');assert.equal(s.martial.a.vital,before-6);assert.equal(s.martial.a.high.shield.remaining,12);reason(s,'auraRaise','aura-active');});
test('finite aura absorbs ordinary impacts and prevents injury only when fully absorbed',()=>{const s=raised(),hp=s.actors.a.living.health.hp,r=act(s,'impact','practice');assert.equal(r.result.health.qiAbsorbed,8);assert.equal(r.result.health.hp,hp);assert.deepEqual(r.state.actors.a.living.health.injuries,[]);const r2=act(r.state,'heat','practice');assert.equal(r2.result.health.qiAbsorbed,4);assert.equal(r2.result.health.hp,hp-4);assert.equal(r2.state.actors.a.living.health.injuries.length,1);assert.equal(r2.state.martial.a.high.shield.remaining,0);validate(r2.state);});
test('magical harm and expired shields bypass aura',()=>{const s=raised(),hp=s.actors.a.living.health.hp,r=act(s,'spell','practice');assert.equal(r.result.health.hp,hp-8);assert.equal(r.state.martial.a.high.shield.remaining,12);s.time=s.martial.a.high.shield.until;const x=act(s,'impact','practice');assert.equal(x.result.health.hp,hp-8);assert.equal(x.result.health.qiAbsorbed,undefined);assert.equal(view(x.state,'a','player').martial.manifestations.shield,null);});
test('Soul-Martial Intent requires aura proof and separate technique mastery, and spends force on compatible action',()=>{let s=auraReady();reason(s,'intent','martial-capability');reason(s,'intentUse','intent-capability','attempt');s=intentReady();s.actors.a.attribute=30;s.actors.a.proficiency=4;const r=act(s,'intentUse','attempt');assert.equal(r.result.success,true);assert.equal(r.result.techniqueUse.intent,'Sword Intent');assert.equal(r.result.techniqueUse.vitalDelta,-4);assert.deepEqual(r.result.discovery.learned,['fact-result']);assert.equal(r.state.martial.a.vital,s.martial.a.vital-4);});
test('failed intent applications spend native force without disclosure',()=>{const s=intentReady();s.actors.a.attribute=10;s.actors.a.proficiency=0;s.targets.intentUse.context.dc=32;const r=act(s,'intentUse','attempt');assert.equal(r.result.status,'committed');assert.equal(r.result.success,false);assert.equal(r.state.martial.a.vital,s.martial.a.vital-4);assert.deepEqual(r.result.discovery.learned,[]);});
test('physique integration changes shared HP and reserve once without erasing injury or filling reserve',()=>{let s=auraReady();reason(s,'physique','martial-capability');s=recharge(intentReady());s.actors.a.living.health.hp-=9;s.actors.a.living.health.injuries=[{id:'old',site:'arm',description:'Old wound'}];const before=s.martial.a.vital,hp=s.actors.a.living.health.maxHp,cap=view(s,'a','player').martial.capacity;s=step(s,'physique');assert.equal(s.actors.a.living.health.maxHp,hp+20);assert.equal(s.actors.a.living.health.hp,hp+11);assert.equal(s.actors.a.living.health.injuries[0].id,'old');assert.equal(view(s,'a','player').martial.capacity,cap+15);assert.equal(s.martial.a.vital,before-5);reason(s,'physique','martial-capability');});
test('manifestation definitions are additive, cannot mismatch domains or bypass proof',()=>{const s=highSetup();assert.equal(author(s,{martialHigh:{human:s.martialHigh.human}}).result.reason,'world-definition');assert.equal(author(s,{targets:{bad:{...s.targets.intentUse,martialIntentUse:{law:'human',domain:'Spear Domain'}}}}).result.reason,'world-definition');const n=structuredClone(s);n.martial.a.high={aura:false,intent:true,physique:false};assert.throws(()=>validate(n),/manifestation state/);});
test('aura absorption replays exactly once in historical state',()=>{const s=raised(),request=q(s,'impact','practice'),committed=resolve(s,request,'player');assert.equal(committed.result.status,'committed');assert.throws(()=>decodeCurrent(JSON.stringify(s),s.campaignId),/legacy-embodiment/);const n=decode(JSON.stringify(committed.state),'disposable');const r=resolve(n,request,'player').result;assert.equal(r.health.qiAbsorbed,8);assert.equal(n.martial.a.high.shield.remaining,4);assert.deepEqual(resolve(n,request,'player'),{state:n,result:r});});

const combatDummy=()=>({controller:'defender',location:'yard',mana:100,attribute:10,proficiency:0,knowledge:[],living:ordinaryHuman('Training opponent')});
test('native martial attack uses proven technique, formed pathways and vital once; unproven technique cannot strike',()=>{
 let s=trained();s.actors.b=combatDummy();s.actors.a.attribute=80;s.targets.strike={...structuredClone(s.targets.project),context:{...s.targets.project.context,dc:1},combat:{kind:'strike',opponent:'b',damage:10,damageKind:'kinetic',scaling:'native'}};validate(s);
 const unproven=structuredClone(s);unproven.martial.a.depth.techniques.wave.proven=false;const rejected=act(unproven,'strike','attempt');assert.equal(rejected.result.reason,'technique-capability');assert.equal(rejected.state,unproven);
 const request=q(s,'strike','attempt'),r=resolve(s,request,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);assert.equal(r.result.combat.offense.system,'martial');assert.ok(r.result.combat.damage>10);assert.equal(r.result.combat.damage,r.result.combat.offense.potentialDamage);assert.equal(r.state.actors.b.living.health.hp,100-r.result.combat.damage);assert.equal(r.state.martial.a.vital,s.martial.a.vital-3);assert.equal(r.state.actors.a.mana,s.actors.a.mana);assert.deepEqual(resolve(r.state,request,'player'),r);validate(r.state);
 const bad=structuredClone(s);bad.targets.strike.combat.damageKind='magical';assert.throws(()=>validate(bad),/native combat scaling/);
});

test('native Martial attack spends vital on an opposed miss and talent changes delivery rather than granting proof',()=>{
 const s=trained();s.actors.b=combatDummy();s.actors.a.attribute=80;s.targets.strike={...structuredClone(s.targets.project),context:{...s.targets.project.context,dc:1},combat:{kind:'strike',opponent:'b',damage:10,damageKind:'kinetic',scaling:'native'}};
 const lower=structuredClone(s);lower.actors.a.living.development.potential.find(g=>g.disciplines.includes('martial')).profile='F';validate(lower);const a=act(s,'strike','attempt'),b=act(lower,'strike','attempt');assert.equal(a.result.status,'committed',JSON.stringify(a.result));assert.equal(b.result.status,'committed',JSON.stringify(b.result));assert.ok(a.result.combat.damage>b.result.combat.damage);
 const miss=structuredClone(s);miss.actors.a.attribute=10;miss.actors.a.proficiency=0;miss.actors.b.attribute=200;const r=act(miss,'strike','attempt');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,false);assert.equal(r.result.combat.damage,0);assert.equal(r.state.martial.a.vital,miss.martial.a.vital-3);assert.equal(r.state.actors.b.living.health.hp,100);validate(r.state);
});

test('a faster independent blow interrupts a trained Martial technique and spends its actual vital force',async()=>{
 const {resolveEncounter}=await import('./engine.mjs');
 let s=trained();s.actors.a.attribute=80;s.actors.a.combatCoordinates={location:'yard',x:0,y:0};
 s.actors.b={...combatDummy(),controller:'world',attribute:200,combatCoordinates:{location:'yard',x:2,y:0},agency:{personality:{ambition:90,diligence:60,caution:10,compassion:20,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},combatTactics:true}};
 const target=(actorId,combat,seconds)=>({location:'yard',progress:0,context:{actorId,description:'Local martial exchange',cost:1,seconds,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{...combat,repeatable:true}});
 s.targets.probe=target('a',{kind:'strike',opponent:'b',damage:1,damageKind:'kinetic',reach:2},1);
 s.targets.response=target('b',{kind:'strike',opponent:'a',damage:10,damageKind:'kinetic',reach:2,injury:{site:'arm',description:'Disrupted grip',blocks:['grip']}},2);
 s.targets.strike={...structuredClone(s.targets.project),context:{...s.targets.project.context,seconds:8,dc:1,successFacts:[]},combat:{kind:'strike',opponent:'b',damage:10,damageKind:'kinetic',scaling:'native',repeatable:true,reach:2,requires:['grip']}};
 const probe=act(s,'probe','attempt');assert.equal(probe.result.status,'committed');s=probe.state;validate(s);
 const req=q(s,'strike','attempt'),before=s.martial.a.vital,out=resolveEncounter(s,req,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));
 const n=decode(JSON.stringify(out.state),s.campaignId);validate(n);const receipt=n.history[req.requestId].result;
 assert.equal(receipt.combat.interrupted,'combat-capability');assert.equal(receipt.roll,null);assert.equal(receipt.combat.damage,0);assert.equal(n.time,s.time+2);
 assert.equal(receipt.techniqueUse.vitalDelta,-3);assert.equal(n.martial.a.vital,before-3);assert.equal(n.targets.strike.progress,0);assert.equal(n.actors.b.living.health.hp,s.actors.b.living.health.hp);
 assert.deepEqual(resolveEncounter(n,req,'player'),{state:n,result:receipt});assert.throws(()=>decodeCurrent(JSON.stringify(n),n.campaignId),/legacy-embodiment/);
});

test('a Martial practitioner develops a personal refined-pathway technique and proves and uses it at native cost',async()=>{
 const {inspectOriginalTechnique,inspectCombatComposition,inspectTechniqueApplication,inspectFormulaShare,inspectFormulaOffers}=await import('./engine.mjs');
 let s=trained();s=step(s,'circulate');
 const inspect=x=>inspectOriginalTechnique(s,'a','player',x);
 const design={name:'Rooted Blade Wave',template:'wave',application:'projection',additionalPathways:['root']};
 assert.equal(inspect({...design,additionalPathways:['absent']}).ready,false);
 assert.equal(inspect({...design,additionalPathways:['branch']}).ready,false);
 assert.equal(inspect({...design,application:'healing'}).ready,false);
 const before=JSON.stringify(s),p=inspect(design);assert.ok(p.ready);assert.equal(JSON.stringify(s),before);
 const request={...q(s,p.targetId,p.intent),inputs:p.inputs};
 assert.equal(resolve(s,{...request,targetId:'forged'},'player').state,s);
 const reserve=s.martial.a.vital,first=resolve(s,request,'player');assert.equal(first.result.status,'committed',JSON.stringify(first.result));assert.equal(first.result.success,true);s=first.state;validate(s);
 const id=p.techniqueId,d=s.martialTechniques[id];assert.deepEqual(d.pathways,['branch','root']);assert.equal(d.vitalCost,4);assert.equal(d.benchmark,10);
 assert.equal(s.martial.a.vital,reserve-p.vitalCost);assert.equal(s.martial.a.depth.techniques[id].proven,false);assert.ok(s.actors.a.knowledge.includes(d.knowledge));
 assert.equal(inspect({...design,name:'Renamed Wave'}).ready,false);assert.deepEqual(resolve(s,request,'player'),first);
 s.actors.b=combatDummy();s.actors.a.attribute=80;
 s.targets.templateStrike={...structuredClone(s.targets.project),context:{...s.targets.project.context,dc:1,successFacts:[]},combat:{kind:'strike',opponent:'b',damage:10,damageKind:'kinetic',scaling:'native',repeatable:true}};
 const composition=()=>inspectCombatComposition(s,'a','player',{template:'templateStrike',opponent:'b',tempo:'committed',investment:1,technique:id});
 const application=(targetId='project',techniqueId=id)=>inspectTechniqueApplication(s,'a','player',targetId,techniqueId);
 assert.equal(composition().ready,false);assert.equal(application().ready,false);
 for(let i=0;i<6&&s.martial.a.depth.techniques[id].practice<d.benchmark;i++){s=step(s,'circulate');s=step(s,id+'-study');}
 assert.equal(s.martial.a.depth.techniques[id].practice,d.benchmark);assert.equal(composition().ready,false);
 s=step(s,'circulate');s=step(s,id+'-prove');s=step(s,'circulate');
 const action=composition();assert.ok(action.ready);const original=s.martial.a.vital;
 const hit=resolve(s,{...q(s,action.targetId,action.intent),inputs:action.inputs},'player');assert.equal(hit.result.status,'committed',JSON.stringify(hit.result));assert.equal(hit.result.success,true);
 assert.equal(hit.result.techniqueUse.technique,id);assert.ok(hit.result.combat.damage>0);assert.equal(hit.state.martial.a.vital,original-action.expenditure.find(x=>x.resource==='vital').amount);
 assert.equal(hit.state.martial.a.depth.techniques.wave.proven,true);assert.equal(hit.state.martial.a.depth.techniques[id].proven,true);validate(hit.state);
 s=step(hit.state,'circulate');
 const source=structuredClone(s.targets.project),beforeUse=JSON.stringify(s),app=application();
 assert.ok(app.ready);assert.equal(JSON.stringify(s),beforeUse);assert.equal(application('templateStrike').ready,false);assert.equal(application('project','absent').ready,false);
 const applyReq={...q(s,app.targetId,app.intent),inputs:app.inputs},vital=s.martial.a.vital,oldTime=s.time;
 const work=resolve(s,applyReq,'player');assert.equal(work.result.status,'committed',JSON.stringify(work.result));assert.equal(work.result.success,true);
 assert.equal(work.result.techniqueUse.technique,id);assert.equal(work.result.techniqueUse.vitalDelta,-app.vitalCost);assert.equal(work.state.martial.a.vital,vital-app.vitalCost);
 assert.equal(work.state.time,oldTime+app.seconds);assert.equal(work.state.targets.project.martialUse.technique,source.martialUse.technique);
 assert.equal(work.state.targets.project.context.uses,0);assert.ok(work.state.actors.a.knowledge.includes('fact-result'));
 assert.equal(work.state.targets.project.progress,source.progress+1);validate(work.state);
 assert.deepEqual(resolve(work.state,applyReq,'player'),work);
 s=work.state;assert.equal(application().ready,false);
 const share=()=>inspectFormulaShare(s,'a','player',{technique:id,recipient:'b'});
 const offer=share();assert.ok(offer.ready);const offerReq={...q(s,offer.targetId,offer.intent),inputs:offer.inputs};
 const offered=resolve(s,offerReq,'player');assert.equal(offered.result.status,'committed');s=offered.state;
 assert.equal(offered.result.formulaShare.offered,true);assert.equal(offered.result.elapsed,20);assert.ok(!s.actors.b.knowledge.includes(d.knowledge));
 assert.deepEqual(resolve(s,offerReq,'player'),offered);
 const reads=inspectFormulaOffers(s,'b','defender');assert.equal(reads.length,1);
 const read=resolve(s,q(s,reads[0].targetId,'attempt','b'),'defender');assert.equal(read.result.status,'committed',JSON.stringify(read.result));assert.equal(read.result.elapsed,12);
 assert.ok(read.state.actors.b.knowledge.includes(d.knowledge));assert.equal(read.state.martial.b,undefined);
 assert.equal(read.state.martial.a.depth.techniques[id].proven,true);s=read.state;assert.equal(share().ready,false);validate(s);
});

for(const quiet of [false,true])test('an independent Martial practitioner invents, studies and proves a personally refined technique with real vital expenditure'+(quiet?' (low ambition and diligence)':''),()=>{
 let s=trained();s=step(s,'circulate');
 s.actors.a.controller='world';
 s.actors.a.agency={personality:{ambition:quiet?15:90,diligence:quiet?35:80,caution:20,compassion:40,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'};
 const before=Object.keys(s.martialTechniques),start=s.time;
 const turn=()=>{const out=resolve(s,q(s,'a','npc-turn'),'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));s=out.state;validate(s);return out.result;};
 turn();const id=Object.keys(s.martialTechniques).find(k=>!before.includes(k));assert.ok(id?.startsWith('original-technique-'));
 assert.equal(s.martial.a.depth.techniques[id].proven,false);
 for(let i=0;i<30&&!s.martial.a.depth.techniques[id].proven;i++)turn();
 assert.equal(s.martial.a.depth.techniques[id].proven,true);assert.equal(s.martial.a.depth.techniques[id].practice,s.martialTechniques[id].benchmark);
 assert.ok(s.actors.a.knowledge.includes(s.martialTechniques[id].knowledge));assert.equal(s.martial.a.depth.techniques.wave.proven,true);assert.ok(s.time>start);
});


import {prepareAcademyAdmission,validateAcademy} from './academy-admission.mjs';
import {validateSponsoredTraining,prepareSponsoredTraining} from './academy-sponsorship.mjs';
test('martial academy admission recognizes earned tissue proofs without confusing training, potential or awakening',()=>{
 let s=setup('SS');
 s.world.entities.academy={kind:'academy',name:'Martial Academy'};
 s.economy={balances:{a:10,academy:0},professions:{}};
 const o={entryRole:'student',members:{},academy:{audit:{faculty:80,training:90,resources:70,opportunities:80,studentSupport:60},capacity:1,tuition:3,paths:[{kind:'martial',law:'human',proofs:['flesh'],awake:false}]}};
 s.organisations={academy:o};
 validateAcademy(s,'academy',o);assert.equal(prepareAcademyAdmission(s,'a','academy').reason,'academy-admission-capability');
 // Train through the existing native resolver, then use the admission owner.
 delete s.organisations;delete s.economy;delete s.world.entities.academy;
 s=step(s,'train-flesh');s=step(s,'prove-flesh');
 s.world.entities.academy={kind:'academy',name:'Martial Academy'};s.organisations={academy:o};s.economy={balances:{a:10,academy:0},professions:{}};
 assert.deepEqual(prepareAcademyAdmission(s,'a','academy'),{path:'martial',tuition:3});
 o.academy.paths[0].awake=true;assert.equal(prepareAcademyAdmission(s,'a','academy').reason,'academy-admission-capability');o.academy.paths[0].awake=false;
 s.economy.balances.a=2;assert.equal(prepareAcademyAdmission(s,'a','academy').reason,'funds');s.economy.balances.a=10;
 const t={location:'academy',affiliation:{id:'academy'},martial:{law:'human',kind:'condition'},sponsorshipAccess:{academy:'academy',sponsor:'academy'}};
 s.targets.sponsored=t;validateSponsoredTraining(s);assert.equal(prepareSponsoredTraining(s,'a',t,1).reason,'sponsorship-access');
 const invalid=structuredClone(o);invalid.academy.paths[0].proofs=['unknown'];assert.throws(()=>validateAcademy(s,'academy',invalid),/martial path/);
});

import {candidateSoulLaw} from './soul.mjs';
import {candidateDimensionalLaw} from './dimensional.mjs';
test('local native entry earns Martial, Soul and Dimensional access through existing actions',()=>{
 let s=fixture('local-native-entry');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Disciple');s.actors.a.attribute=50;
 const soul=candidateSoulLaw(),spatial=candidateDimensionalLaw();
 const r=author(s,{martialLaws:{'foundation-martial':law},soulLaws:{'foundation-soul':soul},dimensionalLaws:{'foundation-dimensional':spatial},targets:{
  'local-condition':{location:'yard',progress:0,martial:{...t('condition',{subject:'flesh',effort:2}).martial,law:'foundation-martial'}},
  'local-soul':{location:'yard',progress:0,soul:{law:'foundation-soul',kind:'awaken',seconds:3,cost:0,dc:1,su:0}},
  'local-spatial':{location:'yard',progress:0,dimensional:{law:'foundation-dimensional',kind:'awaken',seconds:3,dc:1}},
  'premature-martial':{location:'yard',progress:0,martial:{...t('awaken-vital').martial,law:'foundation-martial'}}
 }});assert.equal(r.result.status,'committed',r.result.detail);s=r.state;
 const before=structuredClone(s),options=nativeProgressionOptions(s,'a','player');
 assert.deepEqual(s,before);assert.ok(options.some(x=>x.targetId==='local-condition'&&x.source==='local-enrollment'));
 assert.ok(options.some(x=>x.targetId==='local-soul'));assert.ok(options.some(x=>x.targetId==='local-spatial'));
 assert.ok(!options.some(x=>x.targetId==='premature-martial'));
 const invalid=act(s,'premature-martial');assert.equal(invalid.result.status,'rejected');assert.deepEqual(invalid.state,s);
 const first=q(s,'local-condition'),m=resolve(s,first,'player');
 assert.equal(m.result.status,'committed',JSON.stringify(m.result));assert.equal(m.result.success,true);assert.equal(m.result.nativeEnrollment.discipline,'martial');s=m.state;
 assert.deepEqual(resolve(s,first,'player'),{state:s,result:m.result});assert.ok(s.martial.a.training.flesh>0);assert.equal(s.martial.a.awake,false);
 const native=structuredClone(s.martial.a),group=structuredClone(s.actors.a.living.development.potential.find(g=>g.disciplines.includes('martial')));
 const sr=act(s,'local-soul','cultivate-soul');assert.equal(sr.result.status,'committed',JSON.stringify(sr.result));assert.equal(sr.result.success,true);s=sr.state;
 assert.equal(view(s,'a','player').soul.transformation.number,1);
 const dr=act(s,'local-spatial','cultivate-dimensional');assert.equal(dr.result.status,'committed',JSON.stringify(dr.result));assert.equal(dr.result.success,true);s=dr.state;
 assert.equal(view(s,'a','player').dimensional.attainment.number,1);
 assert.deepEqual(s.martial.a,native);assert.deepEqual(s.actors.a.living.development.potential.find(g=>g.group===group.group),group);
 assert.equal(s.actors.a.living.development.potential.filter(g=>g.disciplines.some(k=>['martial','soul','dimensional'].includes(k))).length,3);
 assert.ok(!nativeProgressionOptions(s,'a','player').some(x=>x.source==='local-enrollment'));validate(s);
});

import {candidateTransmutationLaw} from './transmutation.mjs';
import {candidateCovenantLaw} from './covenant.mjs';
import {candidateMysticismLaw} from './mysticism.mjs';
test('native Genesis perception, Covenant contact and sacred petition use distinct first proofs and independent responses',()=>{
 let s=fixture('native-contact-entry');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Seeker');s.actors.a.attribute=50;
 const lawC='foundation-covenant',lawM='foundation-mysticism',lawG='foundation-transmutation';
 const goal=(id,intent,targetId)=>({id,intent,targetId,motive:'social',priority:80,repeat:true,done:false});
 const person=(name,location,knowledge,goals,divine=false)=>({controller:'world',location,mana:100,attribute:50,proficiency:2,knowledge,living:{...ordinaryHuman(name),...(divine?{origin:'divine'}:{})},agency:{personality:{ambition:50,diligence:50,caution:20,compassion:50,sociability:50},relationships:{},goals,memory:[],consents:[],shareable:knowledge,carePolicy:'open'}});
 const cv=(kind,subject,extra={})=>({location:'yard',progress:0,covenant:{law:lawC,kind,subject,seconds:8,dc:1,...extra}});
 const my=(kind,extra={},location='yard')=>({location,progress:0,mysticism:{law:lawM,kind,site:'shrine',seconds:8,dc:1,...extra}});
 const fact=(entityId,text)=>({entityId,text,kind:'fact',discovery:'narrative'});
 const targets={
  see:cv('perceive-spirit','spirit'),
  song:cv('offer-communion','b',{fact:'fact-song'}),
  petition:my('petition',{purpose:'communion'}),
  answer:my('answer',{subject:'b'},'firmament'),
  commune:my('commune'),
  genesis:{location:'yard',progress:0,context:{actorId:'a',description:'Observe living cells',dc:1,cost:1,seconds:4,uses:1,requiresKnowledge:[],successFacts:[]},transmutationUse:{law:lawG,application:'perceive'}}
 };
 const r=author(s,{actors:{spirit:person('Spirit','yard',['fact-spirit','fact-song'],[goal('share','cultivate-covenant','song')]),god:person('Patron','firmament',['fact-shrine'],[goal('answer','cultivate-mysticism','answer')],true),b:person('Other student','yard',[],[])},divinities:{god:{origin:'traditional'}},entities:{spirit:{kind:'spirit',name:'Spirit',summary:'Local independent spirit',links:[{kind:'actor',id:'spirit'}]},shrine:{kind:'site',name:'Shrine',summary:'Known sacred site',links:[{kind:'actor',id:'god'}]}},facts:{'fact-spirit':fact('spirit','A local spirit.'),'fact-song':fact('spirit','A shareable observance.'),'fact-shrine':fact('shrine','A patron accepts petitions here.')},items:{fruit:{name:'Fruit',kind:'food'},substrate:{name:'Substrate',kind:'material'}},transmutationLaws:{[lawG]:candidateTransmutationLaw('fruit','substrate')},covenantLaws:{[lawC]:candidateCovenantLaw()},mysticismLaws:{[lawM]:candidateMysticismLaw()},spirits:{spirit:{fact:'fact-spirit',axis:1,nature:'wind'}},mysticismSites:{shrine:{law:lawM,patron:'god',location:'yard',fact:'fact-shrine'}},covenantEnroll:{spirit:{law:lawC,talent:{group:'spirit',disciplines:['covenant'],profile:'F'}},b:{law:lawC,talent:{group:'covenant',disciplines:['covenant'],profile:'F'}}},mysticismEnroll:{b:{law:lawM,talent:{group:'sacred',disciplines:['mysticism'],profile:'F'}}},targets});
 assert.equal(r.result.status,'committed',r.result.detail);s=r.state;
 const before=structuredClone(s),options=nativeProgressionOptions(s,'a','player');
 assert.deepEqual(s,before);assert.ok(options.some(x=>x.targetId==='genesis'&&x.intent==='attempt'));assert.ok(options.some(x=>x.targetId==='see'&&x.subject===undefined));assert.ok(!options.some(x=>x.targetId==='petition'));
 const rejected=act(s,'petition','cultivate-mysticism');assert.equal(rejected.result.status,'rejected');assert.deepEqual(rejected.state,s);
 let a=act(s,'genesis','attempt');assert.equal(a.result.status,'committed',JSON.stringify(a.result));assert.equal(a.result.success,true);s=a.state;assert.deepEqual(s.transmutation.a.proofs,['perception']);
 a=act(s,'see','cultivate-covenant');assert.equal(a.result.status,'committed',JSON.stringify(a.result));assert.equal(a.result.success,true);s=a.state;assert.deepEqual(s.covenant.a.proofs,['perception']);assert.equal(s.spiritMessages?.a,undefined);
 assert.ok(s.actors.spirit.agency.goals.some(g=>s.targets[g.targetId].covenant?.subject==='a'));
 const reveal=resolve(s,{requestId:'reveal-site',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-shrine']}},'gm');assert.equal(reveal.result.status,'committed');s=reveal.state;
 assert.ok(nativeProgressionOptions(s,'a','player').some(x=>x.targetId==='petition'));
 a=act(s,'petition','cultivate-mysticism');assert.equal(a.result.status,'committed',JSON.stringify(a.result));assert.equal(a.result.success,true);s=a.state;assert.equal(s.mysticismRequests.a.status,'pending');assert.deepEqual(s.mysticism.a.proofs,[]);
 assert.equal(act(s,'commune','cultivate-mysticism').result.status,'rejected');
 const response=resolve(s,q(s,'god','npc-turn','god'),'world');assert.equal(response.result.status,'committed',JSON.stringify(response.result));s=response.state;assert.equal(s.mysticismRequests.a.status,'approved');
 a=act(s,'commune','cultivate-mysticism');assert.equal(a.result.status,'committed',JSON.stringify(a.result));assert.equal(a.result.success,true);s=a.state;assert.equal(s.mysticism.a.proofs.length,1);
 assert.equal(s.actors.a.living.development.potential.length,3);validate(s);
});

// The hybrid route must use actual earned Vital Force rather than injecting
// native state or inventing a new common resource.
test('earned Martial and Genesis hybrid converts real Vital Force through a local charge exercise',()=>{
 let s=awake(setup('SS'));s=step(s,'circulate');
 const oldMartial=structuredClone(s.martial.a),oldPotential=structuredClone(s.actors.a.living.development.potential);
 const lawG='foundation-transmutation';
 const r=author(s,{items:{fruit:{name:'Fruit',kind:'food'},substrate:{name:'Substrate',kind:'material'}},transmutationLaws:{[lawG]:candidateTransmutationLaw('fruit','substrate')},targets:{
  perceive:{location:'yard',progress:0,context:{actorId:'a',description:'Observe living cells',dc:1,cost:1,seconds:4,uses:1,requiresKnowledge:[],successFacts:[]},transmutationUse:{law:lawG,application:'perceive'}},
  charge:{location:'yard',progress:0,transmutation:{law:lawG,kind:'generate-charge',amount:3,seconds:8,dc:1}},
  hardCharge:{location:'yard',progress:0,transmutation:{law:lawG,kind:'generate-charge',amount:1,seconds:8,dc:42}}
 }});assert.equal(r.result.status,'committed',r.result.detail);s=r.state;
 const first=act(s,'perceive','attempt');assert.equal(first.result.success,true);s=first.state;
 assert.equal(s.transmutation.a.gcu,0);assert.equal(s.transmutation.a.metabolic,0);
 const before=structuredClone(s),options=nativeProgressionOptions(s,'a','player'),x=options.find(x=>x.kind==='convert-vital'&&x.amount===3),hard=options.find(x=>x.kind==='convert-vital'&&x.amount===1);
 assert.deepEqual(s,before);assert.ok(x);assert.ok(hard);assert.equal(x.source,'contextual');assert.equal(x.possibleChargeGain,6);assert.equal(x.manaCost,3);assert.ok(x.expenditure.some(e=>e.resource==='vital'&&e.amount===3));
 const req=q(s,x.targetId,x.intent),out=resolve(s,req,'player');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);s=out.state;
 assert.equal(s.martial.a.vital,oldMartial.vital-3);assert.equal(s.transmutation.a.gcu,6);assert.equal(s.transmutation.a.metabolic,0);assert.equal(s.transmutation.a.strain,1);assert.equal(s.actors.a.mana,before.actors.a.mana-3);
 assert.deepEqual(resolve(s,req,'player'),out);assert.deepEqual(s.martial.a.proofs,oldMartial.proofs);
 for(const g of oldPotential)assert.deepEqual(s.actors.a.living.development.potential.find(x=>x.group===g.group),g);
 // A deterministic disposable RNG fixture exercises a feasible failed roll;
 // an impossible DC is correctly rejected before any expenditure.
 const failureFixture={...s,rng:0};const failed=resolve(failureFixture,q(failureFixture,hard.targetId,hard.intent),'player');assert.equal(failed.result.status,'committed',JSON.stringify(failed.result));assert.equal(failed.result.success,false);assert.equal(failed.state.martial.a.vital,s.martial.a.vital-1);assert.equal(failed.state.transmutation.a.gcu,s.transmutation.a.gcu);assert.equal(failed.state.transmutation.a.strain,2);s=failed.state;
 const depleted=structuredClone(s);depleted.martial.a.vital=0;const blocked=resolve(depleted,q(depleted,x.targetId,x.intent),'player');assert.equal(blocked.result.reason,'vital-force');assert.deepEqual(blocked.state,depleted);
 assert.equal(nativeProgressionOptions(depleted,'a','player').some(x=>x.kind==='convert-vital'),false);validate(s);
});

test('earned Martial focus supports paid composite workshop design without free Vital Force or item powers',async()=>{
 const {inspectOriginalPhysical}=await import('./engine.mjs');
 let s=highSetup();s=recharge(s);
 const material={name:'Workshop stone',kind:'material',material:{grade:3,rarity:'common',purity:90,condition:100,origin:'yard',form:'stone',unit:'piece',properties:{hardness:80},traits:[]}};
 const craft={inputs:{stone:1},outputs:{tool:1},tools:{},failure:{},creation:{profession:'smith',skills:['forging'],challenge:30,properties:{hardness:['stone']}}};
 const registration=author(s,{entities:{quarry:{kind:'site',name:'Workshop seam',summary:'Finite material stock',links:[]}},professions:{smith:{skills:['forging'],qualifications:[],levels:[{cp:0,title:'Smith'}]}},accounts:['a'],items:{stone:material,lens:{...material,name:'Lens',material:{...material.material,properties:{light:80}}},tool:{name:'Shaping instrument',kind:'tool'}},stocks:{a:{},quarry:{stone:2,lens:1}},recipes:{tool:craft},targets:{gatherStone:{location:'yard',progress:0,goods:{kind:'gather',item:'stone',vendor:'quarry',quantity:1,price:0,cost:0,seconds:2,dc:0,uses:2}},lens:{location:'yard',progress:0,goods:{kind:'gather',item:'lens',vendor:'quarry',quantity:1,price:0,cost:0,seconds:2,dc:0,uses:1}},forge:{location:'yard',progress:0,goods:{kind:'craft',recipe:'tool',cost:1,seconds:20,dc:1,uses:2}}}});
 assert.equal(registration.result.status,'committed',JSON.stringify(registration.result));s=registration.state;
 s.actors.a.career={smith:{cp:0,skills:['forging'],qualifications:[],reputation:0,mastery:{forging:70}}};
 s=step(s,'gatherStone','gather');s=step(s,'forge','craft');s=step(s,'gatherStone','gather');s=step(s,'lens','gather');
 const spec={workshop:'forge',name:'Focused optical instrument',material:'lens',property:'light',quantity:1,native:{system:'martial',subject:'focus',minimum:1,application:'focus'}};
 const inspect=(n,x=spec)=>inspectOriginalPhysical(n,'a','player',x);
 assert.equal(inspect(s).ready,false);s=recharge(s);s=step(s,'focusStudy');s=step(s,'focusProof');
 assert.equal(inspect(s,{...spec,native:{...spec.native,application:'projection'}}).ready,false);
 const before=JSON.stringify(s),offer=inspect(s);assert.ok(offer.ready,JSON.stringify(offer));assert.equal(JSON.stringify(s),before);
 const dry=structuredClone(s);dry.martial.a.vital=0;assert.equal(inspect(dry).reason,'vital-force');
 // A genuine manufacturing process can be invented without adding an
 // unrelated material or claiming a new supernatural item property.
 const process={workshop:spec.workshop,name:'Focused shaping',native:spec.native};
 const processPlan=inspect(s,process);assert.equal(processPlan.ready,true,JSON.stringify(processPlan));
 assert.equal(inspect(dry,process).reason,'vital-force');
 assert.equal(inspect(s,{workshop:spec.workshop,name:'Renamed instrument'}).ready,false);
 const processRequest={...q(s,processPlan.targetId,'craft'),inputs:processPlan.inputs},processResult=resolve(s,processRequest,'player');
 assert.equal(processResult.result.success,true,JSON.stringify(processResult.result));validate(processResult.state);
 const processItem=processResult.result.inventory.creation;
 assert.deepEqual(processItem.components,{stone:1});assert.deepEqual(Object.keys(processItem.properties),['hardness']);
 assert.equal(processResult.state.goods.stocks.a.lens,1);
 assert.equal(processResult.state.martial.a.vital,s.martial.a.vital-processItem.nativeWork.vital);
 assert.deepEqual(resolve(processResult.state,processRequest,'player'),processResult);

 const req={...q(s,offer.targetId,'craft'),inputs:offer.inputs},out=resolve(s,req,'player');assert.equal(out.result.success,true,JSON.stringify(out.result));
 const item=out.result.inventory.creation;assert.deepEqual(item.components,{stone:1,lens:1});assert.deepEqual(item.nativeWork,{receipt:req.requestId,application:'focus',technique:'focus',vital:-out.result.techniqueUse.vitalDelta});
 assert.equal(offer.nativeWork.vital,item.nativeWork.vital);assert.equal(out.state.martial.a.vital,s.martial.a.vital-item.nativeWork.vital);assert.equal(out.state.actors.a.mana,s.actors.a.mana-1);assert.equal(out.state.goods.stocks.a.stone,undefined);assert.equal(out.state.goods.stocks.a.lens,undefined);validate(out.state);
 const forged=structuredClone(out.state);forged.goods.items[item.item].creationRecord.nativeWork.vital++;assert.throws(()=>validate(forged),/crafted item provenance/);
 assert.deepEqual(resolve(out.state,req,'player'),out);
});

test('delegated conditioning completes actual individual exercises but never proves a tissue',()=>{
 const s=currentConditioningSetup(),request=q(s,'train-flesh'),out=lockedGameplayOperation(s,request,'player',{repeat:5,worldTurns:0});
 assert.equal(out.result.activity.completed,4);assert.equal(out.result.activity.stop,'benchmark-ready');assert.equal(out.result.activity.elapsed,12);assert.equal(out.state.martial.a.training.flesh,24);assert.deepEqual(out.state.martial.a.proofs,[]);assert.equal(out.state.actors.a.living.health.maxHp,s.actors.a.living.health.maxHp);
 let individual=s;for(let i=0;i<4;i++)individual=step(individual,'train-flesh');assert.deepEqual(out.state.martial,individual.martial);assert.equal(out.state.time,individual.time);assert.equal(out.state.rng,individual.rng);
 assert.deepEqual(lockedGameplayOperation(out.state,request,'player',{repeat:5,worldTurns:0}),out);
 assert.equal(lockedGameplayOperation(out.state,q(out.state,'prove-flesh'),'player',{repeat:2,worldTurns:0}).result.reason,'activity-not-routine');
});


test('recurring weekly cultivation uses actual native exercises and elapsed-day owners without free proofs',()=>{
 const s=currentConditioningSetup(),week=7*86400,request=q(s,'train-flesh'),sequence=[{intent:'wait',targetId:'wait-period-'+week}],options={repeat:4,sequence,maxSeconds:4*(week+3),worldTurns:1};
 const r=lockedGameplayOperation(s,request,'player',options);
 assert.equal(r.result.activity.completed,8);assert.equal(r.result.activity.elapsed,4*(week+3));assert.equal(r.state.martial.a.training.flesh,24);assert.deepEqual(r.state.martial.a.proofs,[]);assert.equal(r.result.activity.totals.rows.find(x=>x.label==='Martial · flesh conditioning').value,'+24');
 let individual=s;for(let i=0;i<4;i++){individual=step(individual,'train-flesh');individual=resolve(individual,q(individual,'wait-period-'+week,'wait'),'player').state;}
 assert.deepEqual(r.state.martial,individual.martial);assert.equal(r.state.time,individual.time);assert.equal(r.state.rng,individual.rng);assert.deepEqual(lockedGameplayOperation(r.state,request,'player',options),r);
 assert.equal(lockedGameplayOperation(r.state,request,'player',{...options,repeat:3}).result.reason,'activity-conflict');
});

test('sustained certain conditioning pays all sessions and caps native progress without proof',()=>{
 const s=currentConditioningSetup();s.targets['train-flesh'].martial.cost=3;s.targets['train-flesh'].martial.seconds=3600;
 const request={...q(s,'train-flesh'),inputs:{sustainedSessions:100}},opts={maxSeconds:86400,worldTurns:1};
 const r=lockedGameplayOperation(s,request,'player',opts);assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.activity.stop,'benchmark-ready');assert.equal(r.state.time-s.time,14400);assert.equal(r.state.martial.a.training.flesh,24);assert.equal(r.state.actors.a.mana,88);assert.equal(r.state.targets['train-flesh'].progress,4);assert.equal(r.state.rng,s.rng);assert.deepEqual(r.state.martial.a.proofs,[]);assert.equal(r.state.history[request.requestId].result.sustained.sessions,4);
 let individual=s;for(let i=0;i<4;i++)individual=step(individual,'train-flesh');assert.deepEqual(r.state.martial,individual.martial);assert.deepEqual(r.state.actors,individual.actors);assert.deepEqual(r.state.targets,individual.targets);assert.equal(r.state.time,individual.time);validate(r.state);assert.deepEqual(lockedGameplayOperation(r.state,request,'player',opts),r);
 const limited=lockedGameplayOperation(s,request,'player',{...opts,maxSeconds:7199});assert.equal(limited.state.time-s.time,3600);assert.equal(limited.state.martial.a.training.flesh,6);assert.equal(limited.result.activity.stop,'time-limit');
 const poor=structuredClone(s);poor.actors.a.mana=7;const funded=lockedGameplayOperation(poor,request,'player',opts);assert.equal(funded.state.actors.a.mana,1);assert.equal(funded.state.martial.a.training.flesh,12);assert.equal(funded.result.activity.stop,'resource');
 const uncertain=structuredClone(s);uncertain.actors.a.attribute=10;uncertain.actors.a.proficiency=0;uncertain.targets['train-flesh'].martial.dc=10;assert.equal(lockedGameplayOperation(uncertain,request,'player',opts).result.reason,'sustained-not-safe');assert.equal(resolve(s,request,'player').result.reason,'sustained-budget');
 const ready=r.state;assert.equal(lockedGameplayOperation(ready,{...q(ready,'prove-flesh'),inputs:{sustainedSessions:2}},'player',opts).result.reason,'sustained-not-safe');
});

test('sustained conditioning can consolidate hundreds of funded exercises without crossing a disclosed deadline',()=>{
 const s=currentConditioningSetup(2);s.martialLaws[martialWorldLaw].benchmarks.flesh=1000;s.targets['train-flesh'].martial.cost=1;s.targets['train-flesh'].martial.seconds=600;s.actors.a.mana=600;validate(s);
 const request={...q(s,'train-flesh'),inputs:{sustainedSessions:500}},opts={maxSeconds:600*500,worldTurns:1};
 const batch=lockedGameplayOperation(s,request,'player',opts);assert.equal(batch.result.status,'committed',JSON.stringify(batch.result));assert.equal(batch.state.time-s.time,300000);assert.equal(batch.state.revision,s.revision+1);assert.equal(batch.state.martial.a.training.flesh,1000);assert.equal(batch.state.actors.a.mana,100);assert.equal(batch.state.targets['train-flesh'].progress,500);assert.equal(batch.state.history[request.requestId].result.sustained.sessions,500);assert.deepEqual(batch.state.martial.a.proofs,[]);validate(batch.state);
 const registered=author(s,{entities:{notice:{kind:'archive',name:'Notice',summary:'Local work',links:[]}},facts:{'fact-notice':{kind:'fact',entityId:'notice',text:'Work opens shortly.',discovery:'narrative'}},targets:{job:{location:'yard',progress:0,opportunity:{intent:'practice',motive:'growth',priority:10,knowledge:'fact-notice',opensAt:s.time+1900,closesAt:s.time+4000,uses:1}}}});assert.equal(registered.result.status,'committed',registered.result.detail);const known=registered.state;known.actors.a.knowledge.push('fact-notice');validate(known);
 const stopped=lockedGameplayOperation(known,{...request,requestId:'sustained-deadline',expectedRevision:known.revision},'player',opts);assert.equal(stopped.result.activity.stop,'period-boundary');assert.equal(stopped.state.time-known.time,1800);assert.equal(stopped.state.martial.a.training.flesh,6);assert.equal(stopped.state.actors.a.mana,597);
});


test('coarse gameplay permits an independently chosen recurring native exercise to become one funded sustained NPC session',()=>{
 let s=currentConditioningSetup();s.targets['train-flesh'].martial.cost=3;s.targets['train-flesh'].martial.seconds=600;
 const b={controller:'world',location:'yard',mana:100,attribute:50,proficiency:2,knowledge:[],living:ordinaryHuman('Rival'),agency:{personality:{ambition:80,diligence:70,caution:20,compassion:50,sociability:20},relationships:{},goals:[{id:'train',intent:'cultivate-martial',targetId:'train-flesh',motive:'growth',priority:100,repeat:true,done:false}],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:0}}};
 const registered=author(s,{actors:{b},martialEnroll:{b:{law:martialWorldLaw,talent:talent('F'),focus:'motor-coordination'}}});assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;
 const request=q(s,'wait-period-86400','wait'),opts={maxSeconds:90000,worldTurns:1};
 const coarse=lockedGameplayOperation(s,request,'player',opts);assert.equal(coarse.result.status,'committed',JSON.stringify(coarse.result));assert.equal(coarse.state.martial.b.training.flesh,24);assert.equal(coarse.state.actors.b.mana,88);assert.equal(coarse.state.actors.b.agency.routine.nextAt,s.time+86400+2400+3600);assert.equal(coarse.state.time,s.time+88800);assert.equal(coarse.state.revision,s.revision+2);assert.equal(coarse.state.targets['train-flesh'].progress,4);assert.deepEqual(coarse.state.martial.b.proofs,[]);assert.deepEqual(coarse.state.martial.a,s.martial.a);assert.equal(coarse.state.rng,s.rng);
 const npcReceipt=Object.values(coarse.state.history).find(x=>x.result.revision===coarse.state.revision).result;assert.equal(npcReceipt.sustained.sessions,4);assert.equal(npcReceipt.npcAction.targetId,'train-flesh');assert.equal(coarse.state.actors.b.agency.memory.length,1);validate(coarse.state);assert.deepEqual(lockedGameplayOperation(coarse.state,request,'player',opts),coarse);
 const short=lockedGameplayOperation(s,request,'player',{...opts,maxSeconds:87400});assert.equal(short.state.martial.b.training.flesh,6);assert.equal(short.state.time,s.time+87000);
 const normal=lockedGameplayOperation(s,q(s,'wait-60','wait'),'player',{worldTurns:1});assert.equal(normal.state.martial.b.training.flesh,6);assert.equal(normal.state.actors.b.mana,97);
 const single=structuredClone(s);single.actors.b.agency.goals[0].repeat=false;const one=lockedGameplayOperation(single,request,'player',opts);assert.equal(one.state.martial.b.training.flesh,6);assert.equal(one.state.actors.b.agency.goals[0].done,true);
});


test('known ordinary Martial manual supports paid personal practice away from its original teaching location',()=>{
 let s=learnManual(techniques(sea(depthSetup())));s=step(s,'circulate');s.embodiedAscension=true;
 s.targets.study.location='remote-school';s.targets.proveWave.location='remote-school';validate(s);
 const options=n=>nativeProgressionOptions(n,'a','player').filter(x=>x.subject==='wave'),before=JSON.stringify(s);
 const study=options(s).find(x=>x.kind==='study-technique');assert.ok(study);assert.equal(study.source,'contextual');assert.equal(JSON.stringify(s),before);assert.ok(!options(s).some(x=>x.kind==='prove-technique'));
 const unknown=structuredClone(s);unknown.actors.a.knowledge=unknown.actors.a.knowledge.filter(x=>x!=='fact-manual');assert.equal(options(unknown).length,0);
 const poor=structuredClone(s);poor.martial.a.vital=0;assert.equal(options(poor).length,0);
 const restricted=structuredClone(s);restricted.targets.study.physical={requires:['grip']};validate(restricted);assert.equal(options(restricted).length,0);
 const local=structuredClone(s);local.targets.localStudy={...structuredClone(local.targets.study),location:'yard'};validate(local);assert.equal(options(local).find(x=>x.kind==='study-technique').targetId,'localStudy');
 const request=q(s,study.targetId),out=resolve(s,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(out.state.martial.a.vital,s.martial.a.vital-3);assert.equal(out.state.time,s.time+study.seconds);assert.equal(out.state.martial.a.depth.techniques.wave.proven,false);assert.deepEqual(out.state.targets.study,s.targets.study);assert.deepEqual(resolve(out.state,request,'player'),out);validate(out.state);
 s=out.state;const proof=options(s).find(x=>x.kind==='prove-technique');assert.ok(proof);const proved=resolve(s,q(s,proof.targetId),'player');assert.equal(proved.result.status,'committed',JSON.stringify(proved.result));assert.equal(proved.result.success,true);assert.equal(proved.state.martial.a.depth.techniques.wave.proven,true);assert.equal(proved.state.martial.a.vital,s.martial.a.vital-3);assert.equal(proved.state.actors.a.location,'yard');validate(proved.state);
});


test('a disclosed scheduled introductory lesson enrolls only through its actual paid native action',()=>{
 let s=currentFixture('scheduled-native-entry');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Disciple');s.actors.a.attribute=50;
 const opportunity={intent:'cultivate-martial',motive:'growth',priority:50,knowledge:'fact-lesson',opensAt:s.time,closesAt:s.time+30,uses:1};
 const lesson={...t('condition',{subject:'flesh',effort:2,cost:1,law:'foundation-martial'}),opportunity};
 const registered=author(s,{...martialProductionFoundation(),entities:{school:{kind:'site',name:'Village training yard',summary:'An ordinary training yard.',links:[]}},facts:{'fact-lesson':{entityId:'school',text:'Invitation to a conditioning lesson.',kind:'fact',discovery:'narrative'}},targets:{lesson}});
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;assert.deepEqual(decodeCurrent(JSON.stringify(s),s.campaignId),s);
 const options=n=>nativeProgressionOptions(n,'a','player').filter(x=>x.targetId==='lesson');
 assert.equal(options(s).length,0);const refused=act(s,'lesson');assert.equal(refused.result.status,'rejected');assert.deepEqual(refused.state,s);
 // An independently motivated resident receives the same opportunity,
 // not an automatically granted enrollment or an extra lesson slot.
 const resident={controller:'world',location:'yard',mana:100,attribute:50,proficiency:1,knowledge:['fact-lesson'],living:ordinaryHuman('Local apprentice'),agency:{personality:{ambition:90,diligence:90,caution:20,compassion:30,sociability:30},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}}};
 const authored=author(s,{actors:{resident}});assert.equal(authored.result.status,'committed',JSON.stringify(authored.result));
 // A GM-authored personal ambition needs no fabricated scheduled invitation.
 const personal=structuredClone(resident);personal.knowledge=[];personal.agency.goals=[{id:'begin-training',intent:'cultivate-martial',targetId:'self-conditioning',motive:'growth',priority:80,repeat:false,done:false}];
 const ordinary=author(s,{actors:{resident:personal},targets:{'self-conditioning':t('condition',{subject:'flesh',effort:2,cost:1,law:martialWorldLaw})}});
 assert.equal(ordinary.result.status,'committed',JSON.stringify(ordinary.result));
 const ordinaryState=ordinary.state,ordinarySnapshot=JSON.stringify(ordinaryState),ordinaryTurn=nextNpcTurn(ordinaryState,'world');
 assert.ok(ordinaryTurn);assert.equal(JSON.stringify(ordinaryState),ordinarySnapshot);
 const ordinaryResult=resolve(ordinaryState,ordinaryTurn,'world');assert.equal(ordinaryResult.result.status,'committed',JSON.stringify(ordinaryResult.result));assert.equal(ordinaryResult.result.success,true);
 assert.equal(ordinaryResult.result.npcAction.targetId,'self-conditioning');assert.equal(ordinaryResult.result.nativeEnrollment.discipline,'martial');assert.ok(ordinaryResult.state.martial.resident.training.flesh>0);assert.equal(ordinaryResult.state.actors.resident.agency.goals[0].done,true);
 assert.equal(ordinaryResult.state.actors.resident.mana,99);assert.equal(ordinaryResult.state.time,ordinaryState.time+3);assert.equal(ordinaryResult.state.targets.lesson.opportunity.uses,1);
 assert.deepEqual(resolve(ordinaryResult.state,ordinaryTurn,'world'),ordinaryResult);assert.deepEqual(decodeCurrent(JSON.stringify(ordinaryResult.state),s.campaignId),ordinaryResult.state);
 const blocked=structuredClone(ordinaryState);blocked.actors.resident.mana=0;assert.equal(nextNpcTurn(blocked,'world'),null);
 const distantOrdinary=structuredClone(ordinaryState);distantOrdinary.actors.resident.location='elsewhere';assert.equal(nextNpcTurn(distantOrdinary,'world'),null);
 // Combat competence is not a restriction on peaceful personal ambitions.
 const tactical=structuredClone(ordinaryState);tactical.actors.resident.agency.combatTactics=true;validate(tactical);
 const tacticalTurn=nextNpcTurn(tactical,'world');assert.ok(tacticalTurn);
 const tacticalResult=resolve(tactical,tacticalTurn,'world');assert.equal(tacticalResult.result.status,'committed',JSON.stringify(tacticalResult.result));assert.equal(tacticalResult.result.success,true);
 assert.equal(tacticalResult.result.nativeEnrollment.discipline,'martial');assert.equal(tacticalResult.result.npcAction.targetId,'self-conditioning');assert.equal(tacticalResult.state.actors.resident.agency.combatTactics,true);assert.equal(tacticalResult.state.actors.resident.mana,99);assert.deepEqual(decodeCurrent(JSON.stringify(tacticalResult.state),s.campaignId),tacticalResult.state);


 const shared=resolve(authored.state,{campaignId:s.campaignId,requestId:'shared-lesson-invitation',expectedRevision:authored.state.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-lesson']}},'gm');assert.equal(shared.result.status,'committed',JSON.stringify(shared.result));
 const npc=shared.state,unknown=structuredClone(npc);unknown.actors.resident.knowledge=[];assert.equal(nextNpcTurn(unknown,'world'),null);
 const distant=structuredClone(npc);distant.actors.resident.location='elsewhere';assert.equal(nextNpcTurn(distant,'world'),null);
 const unready=structuredClone(npc);unready.actors.resident.mana=0;assert.equal(nextNpcTurn(unready,'world'),null);
 const snapshot=JSON.stringify(npc),turn=nextNpcTurn(npc,'world');assert.ok(turn);assert.equal(JSON.stringify(npc),snapshot);
 const trained=resolve(npc,turn,'world');assert.equal(trained.result.status,'committed',JSON.stringify(trained.result));assert.equal(trained.result.success,true);
 assert.equal(trained.result.npcAction.targetId,'lesson');assert.equal(trained.result.nativeEnrollment.discipline,'martial');
 assert.ok(trained.state.martial.resident.training.flesh>0);assert.equal(trained.state.martial.resident.awake,false);
 assert.equal(trained.state.martial.a,undefined);assert.equal(trained.state.actors.resident.mana,99);assert.equal(trained.state.time,npc.time+3);
 assert.equal(trained.state.targets.lesson.opportunity.uses,0);assert.equal(trained.state.actors.resident.agency.routine.nextAt,trained.state.time+1);
 assert.deepEqual(resolve(trained.state,turn,'world'),trained);assert.deepEqual(decodeCurrent(JSON.stringify(trained.state),s.campaignId),trained.state);
 assert.equal(options(trained.state).length,0);assert.deepEqual(act(trained.state,'lesson').state,trained.state);
 const playerFirst=act(npc,'lesson');assert.equal(playerFirst.result.status,'committed',JSON.stringify(playerFirst.result));assert.equal(playerFirst.result.success,true);assert.equal(playerFirst.state.targets.lesson.opportunity.uses,0);assert.equal(nextNpcTurn(playerFirst.state,'world'),null);assert.equal(playerFirst.state.martial.resident,undefined);validate(playerFirst.state);

 const disclosure=resolve(s,{campaignId:s.campaignId,requestId:'lesson-invitation',expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-lesson']}},'gm');assert.equal(disclosure.result.status,'committed',JSON.stringify(disclosure.result));s=disclosure.state;
 const before=structuredClone(s),choice=options(s)[0];assert.ok(choice);assert.equal(choice.source,'local-enrollment');assert.equal(choice.uses,1);assert.equal(choice.closesAt,opportunity.closesAt);assert.deepEqual(s,before);
 const remote=structuredClone(s);remote.actors.a.location='elsewhere';assert.equal(options(remote).length,0);assert.equal(act(remote,'lesson').result.status,'rejected');
 const late=structuredClone(s);late.time=opportunity.closesAt-1;assert.equal(options(late).length,0);assert.deepEqual(act(late,'lesson').state,late);
 const request=q(s,'lesson'),out=resolve(s,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(out.result.nativeEnrollment.discipline,'martial');
 assert.equal(out.state.time,s.time+choice.seconds);assert.equal(out.state.actors.a.mana,s.actors.a.mana-choice.manaCost);assert.equal(out.state.targets.lesson.opportunity.uses,0);
 assert.ok(out.state.martial.a.training.flesh>0);assert.equal(out.state.martial.a.awake,false);assert.equal(options(out.state).length,0);
 assert.deepEqual(resolve(out.state,request,'player'),out);assert.deepEqual(act(out.state,'lesson').state,out.state);assert.deepEqual(decodeCurrent(JSON.stringify(out.state),s.campaignId),out.state);
});


import {spatialLifeFoundation} from './world-native-spatial-life.mjs';
test('independent Genesis aspirant can pursue a personal perception proof through the ordinary native entry owner',()=>{
 let s=currentFixture('npc-genesis-entry');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Traveller');
 const aspirant={controller:'world',location:'yard',mana:100,attribute:100,proficiency:2,knowledge:[],living:ordinaryHuman('Life artisan'),agency:{personality:{ambition:90,diligence:90,caution:20,compassion:50,sociability:20},relationships:{},goals:[{id:'perception',intent:'attempt',targetId:'observe-life',motive:'growth',priority:80,repeat:false,done:false}],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}}};
 const target={location:'yard',progress:0,context:{actorId:'aspirant',description:'Observe living cells through the Genesis core.',dc:1,cost:1,seconds:4,uses:1,requiresKnowledge:[],successFacts:[]},transmutationUse:{law:'foundation-transmutation',application:'perceive'}};
 const registered=author(s,{...spatialLifeFoundation(),actors:{aspirant},targets:{'observe-life':target}});
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;
 assert.deepEqual(decodeCurrent(JSON.stringify(s),s.campaignId),s);
 const empty=structuredClone(s);empty.actors.aspirant.mana=0;assert.equal(nextNpcTurn(empty,'world'),null);
 const remote=structuredClone(s);remote.actors.aspirant.location='elsewhere';assert.equal(nextNpcTurn(remote,'world'),null);
 const before=JSON.stringify(s),turn=nextNpcTurn(s,'world');assert.ok(turn);assert.equal(JSON.stringify(s),before);
 const result=resolve(s,turn,'world');assert.equal(result.result.status,'committed',JSON.stringify(result.result));assert.equal(result.result.success,true);
 assert.equal(result.result.npcAction.targetId,'observe-life');assert.equal(result.result.nativeEnrollment.discipline,'transmutation');
 assert.deepEqual(result.state.transmutation.aspirant.proofs,['perception']);assert.equal(result.state.transmutation.a,undefined);
 // Genesis perception adds its native one-mana expenditure to the ordinary context cost.
 assert.equal(result.state.targets['observe-life'].context.uses,0);assert.equal(result.state.actors.aspirant.mana,s.actors.aspirant.mana-target.context.cost-1);assert.equal(result.state.time,s.time+4);
 assert.equal(result.state.actors.aspirant.agency.goals[0].done,true);assert.deepEqual(resolve(result.state,turn,'world'),result);
 assert.deepEqual(decodeCurrent(JSON.stringify(result.state),s.campaignId),result.state);
});

test('a transformed personal Martial fusion retains actual intercepted force instead of inheriting its component attacks',async()=>{
 const {bladeConceptAllows,validBladeForm,captureBladeForce,applyTechniqueUse,bladeProfile,reliquaryLimit}=await import('./martial-depth.mjs');
 const form={kind:'reliquary',appearance:'A hollow bronze war drum surrounded by rings of folded blades'};
 const concept={parent:'parent',effect:'concord',components:['ward','return'],form};
 const transformed={name:'Drum of the Returning Storm',personalBlade:'a',bladeConcept:concept};
 const s={time:10,actors:{a:{location:'yard',living:{health:{hp:100}}},b:{location:'yard',living:{health:{hp:100}}}},martialTechniques:{ward:{bladeConcept:{effect:'ward'}},return:{bladeConcept:{effect:'redirection'}},drum:transformed},martial:{a:{vital:100,depth:{techniques:{drum:{proven:true}}},personalBlades:{technique:'drum',location:'yard',until:190,remaining:3,captured:0}}}};
 const b=s.martial.a.personalBlades;
 assert.ok(validBladeForm(s,concept));assert.equal(validBladeForm(s,{...concept,components:['ward']}),false);assert.equal(bladeProfile({},transformed).stage,'Transformed');assert.equal(bladeConceptAllows(s,transformed,'ward'),true);assert.equal(bladeConceptAllows(s,transformed,'redirection'),false);
 assert.equal(captureBladeForce(s,'a','drum',0,20),null);assert.equal(captureBladeForce(s,'b','drum',20,20),null);
 assert.deepEqual(captureBladeForce(s,'a','drum',40,25),{technique:'drum',retained:25,stored:25});assert.equal(b.captured,25);assert.equal(captureBladeForce(s,'a','drum',30,30),null);
 const report=applyTechniqueUse(s,{actorId:'a'},{technique:'drum',cost:12,modifier:1,personalBlade:true,bladeUses:1,bladeApplication:'intent',capturedForce:25});
 assert.equal(report.capturedForceSpent,25);assert.equal(report.personalManifestation.stored,0);assert.equal(b.captured,0);assert.equal(b.remaining,2);assert.equal(s.martial.a.vital,88);
 assert.equal(captureBladeForce(s,'a','drum',reliquaryLimit+1,reliquaryLimit+1).retained,reliquaryLimit);
 const expired=structuredClone(s);expired.time=190;expired.martial.a.personalBlades.captured=0;assert.equal(captureBladeForce(expired,'a','drum',20,20),null);
 const gone=structuredClone(s);gone.actors.a.location='elsewhere';gone.martial.a.personalBlades.captured=0;assert.equal(captureBladeForce(gone,'a','drum',20,20),null);
});
