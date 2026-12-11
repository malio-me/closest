import {deepenSoulLaw} from './soul-architecture.mjs';
import {soulHeritage,soulAptitudes,supremeSoulNames} from './soul-identity.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fixture,currentFixture,resolve,resolveEncounter,validate,view,worldView,nextNpcTurn,nativeProgressionOptions} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {candidateSoulLaw,transformations,soulGroups,soulStructures} from './soul.mjs';
import {prepare,reconcile} from './bridge.mjs';
import {decode,decodeCurrent} from './cloud-adapter.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';
import {withSoulRefinement} from './soul-refinement.mjs';
const t=(kind,extra={})=>({location:'yard',progress:0,soul:{law:'sc',kind,seconds:1,cost:0,dc:1,su:0,...extra}});
const gm=(s,inputs)=>resolve(s,{requestId:'gm-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs},'gm');
const q=(s,targetId,intent='cultivate-soul')=>({requestId:'act-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent,targetId,actorId:'a'});
const act=(s,k,intent)=>resolve(s,q(s,k,intent),'player');
const step=(s,k,intent)=>{const r=act(s,k,intent);assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);validate(r.state);return r.state;};
const reject=(s,k,why='soul-capability',intent)=>{const r=act(s,k,intent);assert.equal(r.result.reason,why);assert.equal(r.state,s);};
const sv=s=>view(s,'a','player').soul;
const rank=s=>sv(s).transformation.number;
function setup(profile='F',inherited=false,advanced=false,identity=null,current=false){let s=current?currentFixture():fixture();s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Disciple');s.actors.a.attribute=50;let l=candidateSoulLaw(current?2:advanced);l.traits.clear={learning:2,reserve:9,minimum:2};if(inherited)s.actors.a.living.development={ancestry:{lineages:['clear-line']},constitutions:[{id:'clear',nativeLaw:'soul-v1',origin:'inherited',lineage:'clear-line',expression:'dormant'}],potential:[]};
 const heritage=identity?soulHeritage(identity.advanced??false):null;if(identity){l.aptitudes=true;Object.assign(l.traits,heritage.traits);s.actors.a.living.development={ancestry:{lineages:identity.traits.map(k=>heritage.inheritanceCatalog[k].lineage)},constitutions:identity.traits.map(id=>({id,nativeLaw:'soul-v1',origin:'inherited',lineage:heritage.inheritanceCatalog[id].lineage,expression:'dormant'})),potential:[]};}
 if(identity?.architecture)l=deepenSoulLaw(l,identity.architecture===4?3:identity.architecture===3?2:identity.architecture===2);if(current)l=withSoulRefinement(l);
 const targets={fill:t('meditate',{effort:100}),gather:t('gather-essence',{effort:28,stock:28}),perception:t('study-perception',{effort:4,su:1}),resonance:t('study-resonance',{effort:6,su:1}),refinement:t('study-refinement',{effort:8,su:1}),assess:t('assess'),trait:t('awaken-trait',{subject:'clear'}),stabilize:t('stabilize',{effort:100,su:2})};for(const [i,k] of ['awaken','perceive','fortify','resonate','condense','core','palace','refine'].entries())targets[k]=t(k,{su:l.stageCosts[i]});for(const [g,n] of Object.entries({facet:4,channel:6,node:6,anchor:6,veil:1}))for(let i=1;i<=n;i++)targets[g+'-'+i]=t('open-structure',{subject:g+'-'+i,su:1});
 for(const [k,damageKind] of [['spirit','spiritual'],['hit','kinetic']])targets[k]={location:'yard',progress:0,physical:{onSuccess:{damage:8,damageKind},onFailure:{damage:8,damageKind}}};
 targets.analyse={location:'yard',progress:0,context:{actorId:'a',description:'Read a spiritual echo',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:['fact-echo'],successFacts:['fact-origin']},soulAccess:{law:'sc',minimum:2,su:3}};
 if(identity){for(const k of identity.traits)targets['awaken-'+k]=t('awaken-trait',{subject:k});targets.lotus=t('lotus-renewal',{subject:'eternal-lotus',su:8});targets.devour=t('devour-essence',{subject:'heaven-devouring-core'});targets.smallFill=t('meditate',{effort:1});}
 if(identity?.advanced===2){const h=gm(s,{inheritanceCatalog:heritage.inheritanceCatalog,supremeInheritances:heritage.supremeInheritances});assert.equal(h.result.status,'committed',h.result.detail);s=h.state;}
 const r=gm(s,{...(identity&&identity.advanced!==2?{inheritanceCatalog:heritage.inheritanceCatalog,supremeInheritances:heritage.supremeInheritances}:{}),soulLaws:{sc:l},soulEnroll:{a:{law:'sc',talent:{group:'spirit',disciplines:['soul'],profile},...(identity?.focus?{focus:identity.focus}:{})}},entities:{echo:{kind:'phenomenon',name:'Echo',summary:'A lingering presence',links:[]}},facts:{'fact-echo':{entityId:'echo',text:'A spiritual echo was observed.',kind:'fact',discovery:'narrative'},'fact-origin':{entityId:'echo',text:'The echo originated from a ward.',kind:'fact',discovery:'resolved'}},targets});assert.equal(r.result.status,'committed',r.result.detail);return r.state;}
function fill(s){if(s.embodiedAscension!==true)return sv(s).su===sv(s).capacity?s:step(s,'fill');while(sv(s).su<sv(s).capacity)s=step(s,'fill');return s;}
function open(s,g,n){for(let i=1;i<=n;i++)s=step(s,g+'-'+i);return s;}
function perception(s=setup()){s=fill(step(s,'awaken'));s=open(s,'facet',2);s=step(s,'perception');return step(s,'perceive');}
function fortified(s=setup()){s=perception(s);s=step(step(s,'facet-3'),'facet-4');return step(s,'fortify');}
function resonance(s=setup()){s=fill(fortified(s));s=open(s,'channel',3);s=step(s,'resonance');return step(s,'resonate');}
// Channel 5 and 6 require facets 5 and 6; register those additional targets explicitly.
function toPalace(initial=setup()){let s=fill(resonance(initial));s=step(s,'gather');s=open(s,'node',3);s=step(s,'condense');const r=gm(s,{targets:{'facet-5':t('open-structure',{subject:'facet-5',su:1}),'facet-6':t('open-structure',{subject:'facet-6',su:1})}});assert.equal(r.result.status,'committed',r.result.detail);s=fill(r.state);for(const k of ['channel-4','facet-5','channel-5','facet-6','channel-6','node-4','node-5','node-6','core','anchor-1','anchor-2','anchor-3','palace'])s=step(s,k);return s;}
test('recovered soul structure and all 18 names preserved, only first eight achievable',()=>{assert.equal(transformations.length,18);assert.equal(transformations[17],'Primordial Soul');assert.equal(soulStructures.length,268);assert.deepEqual(soulGroups,{seed:1,facet:12,channel:36,node:72,anchor:144,veil:3});let s=toPalace();s=fill(s);for(const k of ['anchor-4','anchor-5','anchor-6','refinement','refine'])s=step(s,k);assert.equal(rank(s),8);assert.equal(sv(s).transformation.next,'Soul Projection');assert.equal(sv(s).essence,0);assert.equal(sv(s).authority,0);});
test('ordered capability proofs require actual anatomy and practice, not elapsed time',()=>{let s=setup();s.time=99999;reject(s,'perceive');reject(s,'facet-1');s=step(s,'awaken');assert.equal(rank(s),1);assert.equal(sv(s).su,0);reject(s,'facet-1','soul-units');s=fill(s);reject(s,'channel-1');s=open(s,'facet',2);reject(s,'perceive');s=step(s,'perception');s=step(s,'perceive');reject(s,'fortify');assert.equal(rank(s),2);assert.equal(s.actors.a.mana,100);});
test('finite essence sources are separate from SU and condensation consumes both',()=>{let s=fill(resonance());s=open(s,'node',3);reject(s,'condense','soul-essence');s=step(s,'gather');assert.equal(s.targets.gather.soul.stock,0);reject(s,'gather');const su=sv(s).su,cap=sv(s).capacity;s=step(s,'condense');assert.equal(sv(s).su,su-5);assert.equal(sv(s).essence,24);assert.equal(sv(s).capacity,cap+10);assert.equal(rank(s),5);});
test('failed condensation pays both costs, does not grant a proof, and replays exactly once',()=>{let s=fill(resonance());s=open(s,'node',3);s=step(s,'gather');s.actors.a.attribute=10;s.actors.a.proficiency=0;s.targets.condense.soul.dc=20;const req=q(s,'condense'),r=resolve(s,req,'player');assert.equal(r.result.success,false);assert.equal(rank(r.state),4);assert.equal(sv(r.state).su,sv(s).su-5);assert.equal(sv(r.state).essence,24);assert.deepEqual(resolve(r.state,req,'player'),{state:r.state,result:r.result});});
test('soul perception is paid contextual discovery with actual observation prerequisite',()=>{let s=perception();reject(s,'analyse','capability','attempt');const r=resolve(s,{requestId:'observe',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-echo']}},'gm');assert.equal(r.result.status,'committed');s=r.state;const n=act(s,'analyse','attempt');assert.equal(n.result.success,true);assert.deepEqual(n.result.discovery.learned,['fact-origin']);assert.equal(n.result.soulUse.suDelta,-3);assert.equal(n.state.souls.a.su,s.souls.a.su-3);reject(n.state,'analyse','attempt-exhausted','attempt');});
test('spiritual exposure damages coherence before identity, stabilization does not heal HP or identity',()=>{let s=fill(fortified());s.souls.a.coherence=3;const hp=s.actors.a.living.health.hp;let r=act(s,'hit','practice');assert.equal(r.result.health.soulDamage,undefined);r=act(r.state,'spirit','practice');assert.deepEqual(r.result.health.soulDamage,{coherenceDelta:-3,integrityDelta:-5,consciousness:95});s=r.state;assert.equal(sv(s).integrity,95);assert.equal(sv(s).coherence,0);reject(s,'resonance');s=step(s,'stabilize');assert.equal(sv(s).coherence,100);assert.equal(sv(s).integrity,95);assert.equal(s.actors.a.living.health.hp,hp-16);});
test('shared private aptitude and inherited expression remain independent from realm',()=>{let s=perception(setup('C',true));assert.equal(sv(s).potential,undefined);s=step(s,'assess');assert.equal(sv(s).potential,'C');const cap=sv(s).capacity;s=step(s,'trait');assert.equal(sv(s).capacity,cap+9);assert.equal(rank(s),2);assert.equal(s.actors.a.living.development.constitutions[0].expression,'expressed');reject(s,'trait');assert.equal(worldView(s,'player','a').souls,undefined);});
test('NPC cultivates through shared autonomous scheduler; no separate time or RNG owner',()=>{const s=setup(),b={controller:'world',location:'yard',mana:100,attribute:50,proficiency:2,knowledge:[],living:ordinaryHuman('Rival'),agency:{personality:{ambition:80,diligence:70,caution:20,compassion:50,sociability:20},relationships:{},goals:[{id:'awaken',intent:'cultivate-soul',targetId:'awaken',motive:'growth',priority:50,repeat:false,done:false}],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}}};const o=gm(s,{actors:{b},soulEnroll:{b:{law:'sc',talent:{group:'spirit',disciplines:['soul'],profile:'A'}}}});assert.equal(o.result.status,'committed',o.result.detail);const r=resolve(o.state,nextNpcTurn(o.state,'world'),'world');assert.equal(r.result.npcAction.intent,'cultivate-soul');assert.deepEqual(r.state.souls.b.proofs,['awaken']);assert.equal(rank(r.state),0);assert.equal(r.state.time,s.time+1);validate(r.state);});
test('historical serialization and malformed anatomy, duplicate enrollment and law definitions reject',()=>{const s=setup(),req=q(s,'awaken'),committed=resolve(s,req,'player');assert.equal(committed.result.status,'committed');assert.throws(()=>decodeCurrent(JSON.stringify(s),s.campaignId),/legacy-embodiment/);const n=decode(JSON.stringify(committed.state),'disposable');assert.equal(rank(n),1);assert.deepEqual(resolve(n,req,'player').result,resolve(s,req,'player').result);assert.deepEqual(resolve(n,req,'player').state,n);n.souls.a.open.push('anchor-1');assert.throws(()=>validate(n),/soul architecture/);assert.equal(gm(s,{soulEnroll:{a:{law:'sc'}}}).result.reason,'world-definition');const law=candidateSoulLaw();law.essenceCosts[4]=0;assert.equal(gm(s,{soulLaws:{bad:law}}).result.reason,'world-definition');});
function higherReady(advanced=true,initial=setup('F',false,advanced)){let s=toPalace(initial);s=fill(s);for(const k of ['anchor-4','anchor-5','anchor-6','refinement','refine'])s=step(s,k);const targets={more:t('gather-essence',{effort:60,stock:60})};for(const [i,k] of ['projection','incarnation','multiplicity','dominion'].entries())targets[k]=t(k,{su:s.soulLaws.sc.stageCosts[i+8]});for(const [i,k] of ['project-soul','incarnate-soul','split-soul','raise-soul-domain'].entries())targets[k]=t(k,{su:s.soulLaws.sc.manifestation.costs[i],...(i<3?{subject:'anchor-'+(i+1)}:{})});for(const [i,k] of ['projection','incarnation','split','domain'].entries())targets['use-'+k]={location:'yard',progress:0,context:{actorId:'a',description:'Apply spiritual '+k,dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},soulAccess:{law:'sc',minimum:9+i,su:3,form:k}};const r=gm(s,{targets});assert.equal(r.result.status,'committed',r.result.detail);return fill(step(r.state,'more'));}
function projected(advanced=true,initial){let s=higherReady(advanced,initial);s=step(s,'veil-1');s=step(s,'project-soul');return step(s,'projection');}
function incarnated(advanced=true){let s=projected(advanced);s=step(s,'incarnate-soul');return step(s,'incarnation');}
function multiple(advanced=true){let s=incarnated(advanced);s=step(s,'split-soul');return step(s,'multiplicity');}
function domain(advanced=true){let s=multiple(advanced);s=fill(s);s=step(s,'raise-soul-domain');return step(s,'dominion');}
test('Soul Projection requires a formed veil and successful paid manifestation before proof',()=>{let s=higherReady();reject(s,'projection');reject(s,'project-soul');s=step(s,'veil-1');const v=sv(s).su;s=step(s,'project-soul');assert.equal(sv(s).su,v-6);assert.equal(rank(s),8);reject(s,'use-projection','soul-capability','attempt');s=step(s,'projection');assert.equal(rank(s),9);assert.equal(sv(s).essence,48);const r=act(s,'use-projection','attempt');assert.equal(r.result.soulUse.suDelta,-3);assert.equal(r.result.success,true);});
test('Incarnation and Multiplicity need simultaneous local distinct anchored presences',()=>{let s=projected();reject(s,'split-soul');const n=structuredClone(s);n.targets['incarnate-soul'].soul.subject='anchor-1';reject(n,'incarnate-soul');s=step(s,'incarnate-soul');s=step(s,'incarnation');assert.equal(rank(s),10);const dup=structuredClone(s);dup.targets['split-soul'].soul.subject='anchor-2';reject(dup,'split-soul');s=step(s,'split-soul');s=step(s,'multiplicity');assert.equal(rank(s),11);assert.equal(Object.keys(s.actors).length,1);assert.equal(sv(s).manifestations.split.anchor,'anchor-3');});
test('Dominion requires multiple presences and grants bounded authority only within the active domain',()=>{let s=multiple();reject(s,'dominion');s=step(fill(s),'raise-soul-domain');s=step(s,'dominion');assert.equal(rank(s),12);assert.equal(sv(s).authority,4);assert.equal(sv(s).transformation.next,'True Soul');s.targets['use-domain'].context.dc=30;const r=act(s,'use-domain','attempt');assert.equal(r.result.success,true);assert.equal(r.result.total,r.result.roll+Math.floor((s.actors.a.attribute-10)/2)+s.actors.a.proficiency+4);});
test('manifestation access expires, requires original location and lasts through action',()=>{const s=domain(),n=structuredClone(s);n.time=n.souls.a.manifestations.domain.until;reject(n,'use-domain','soul-presence-inactive','attempt');const other=structuredClone(s);other.actors.a.location='elsewhere';other.targets['use-domain'].location='elsewhere';reject(other,'use-domain','soul-presence-inactive','attempt');const long=structuredClone(s);long.targets['use-domain'].context.seconds=31;reject(long,'use-domain','soul-presence-inactive','attempt');reject(s,'raise-soul-domain','soul-presence-active');});
test('failed manifestation spends SU without evidence; historical serialization and replay preserve one outcome',()=>{let s=step(higherReady(),'veil-1');const n=structuredClone(s);n.actors.a.attribute=10;n.actors.a.proficiency=0;n.targets['project-soul'].soul.dc=20;const r=act(n,'project-soul');assert.equal(r.result.success,false);assert.equal(sv(r.state).su,sv(n).su-6);assert.equal(r.state.souls.a.manifestations,undefined);const req=q(s,'project-soul'),committed=resolve(s,req,'player');assert.equal(committed.result.status,'committed');assert.throws(()=>decodeCurrent(JSON.stringify(s),s.campaignId),/legacy-embodiment/);const after=decode(JSON.stringify(committed.state),'disposable');assert.equal(after.souls.a.manifestations.trials.length,1);assert.deepEqual(resolve(after,req,'player').result,resolve(s,req,'player').result);assert.deepEqual(resolve(after,req,'player').state,after);});
test('malformed authority and unearned manifestation state reject; legacy law cannot add higher targets',()=>{const s=domain(),n=structuredClone(s);n.souls.a.authority=100;assert.throws(()=>validate(n),/invalid soul manifestation state/);const b=projected();b.souls.a.manifestations.trials.push('dominion');assert.throws(()=>validate(b),/invalid soul manifestation state/);assert.equal(gm(setup(),{targets:{bad:t('project-soul',{subject:'anchor-1',su:6})}}).result.reason,'world-definition');});
function apexReady(){let s=domain(2);const l=s.soulLaws.sc,targets={refillEssence:t('gather-essence',{effort:100,stock:200}),fatal:{location:'yard',progress:0,physical:{onSuccess:{damage:1000,damageKind:'kinetic',fatal:true},onFailure:{damage:1000,damageKind:'kinetic',fatal:true}}},route:{location:'yard',progress:0,travel:{to:'astral',cost:0,seconds:2}},returnRoute:{location:'astral',progress:0,travel:{to:'yard',cost:0,seconds:2}},astralFill:{...t('meditate',{effort:100}),location:'astral'},astralEssence:{...t('gather-essence',{effort:100,stock:100}),location:'astral'},remoteHit:{...s.targets.spirit,location:'astral'}};
 const stages=['true-soul','undying-soul','sovereign-soul','world-soul','astral-soul','primordial-soul'],kinds=['integrate-identity','anchor-existence','prove-sovereignty','bind-world','trace-astral','unify-origin','mend-identity'];for(const [i,k] of stages.entries())targets[k]={...t(k,{su:l.stageCosts[12+i]}),location:i>=4?'astral':'yard'};for(const [i,k] of kinds.entries())targets[k]={...t(k,{su:l.apex.costs[i],...(i===4?{subject:'fact-world'}:{})}),location:i===4||i===5?'astral':'yard'};
 for(const k of ['channel-13','node-49','anchor-49','veil-2','channel-25','node-25','anchor-97','veil-3'])targets[k]=t('open-structure',{subject:k,su:1});
 for(const [form,min] of [['disembodied',14],['world',16],['astral',17],['primordial',18]])targets['use-'+form]={location:form==='primordial'?'astral':'yard',progress:0,context:{actorId:'a',description:'Study a spiritual trace',dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:['fact-world'],successFacts:['fact-insight']},soulAccess:{law:'sc',minimum:min,su:3,form}};
 const r=gm(s,{targets,lifecycles:{a:{ageSeconds:100000}},entities:{yard:{kind:'realm',name:'Spirit realm',summary:'Spirit realm',links:[]},astral:{kind:'realm',name:'Astral realm',summary:'Astral realm',links:[]}},facts:{'fact-world':{entityId:'yard',text:'A known spirit realm',kind:'fact',discovery:'narrative'},'fact-insight':{entityId:'yard',text:'The echo is stable',kind:'fact',discovery:'resolved'}}});assert.equal(r.result.status,'committed',r.result.detail);s=r.state;const reveal=resolve(s,{requestId:'know-realm',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-world']}},'gm');assert.equal(reveal.result.status,'committed',reveal.result.detail);return step(reveal.state,'refillEssence');}
function recharge(s,target='fill',n=150){while(sv(s).su<n)s=step(s,target);return s;}
function trueReady(){let s=apexReady();for(const k of ['channel-13','node-49','anchor-49','veil-2','integrate-identity','true-soul'])s=step(s,k);return s;}
function undyingReady(){let s=recharge(trueReady());for(const k of ['channel-25','node-25','anchor-97','veil-3','anchor-existence','undying-soul'])s=step(s,k);return s;}
function sovereignReady(){let s=recharge(undyingReady());if(!sv(s).manifestations.domain.active){for(const k of ['project-soul','incarnate-soul','split-soul','raise-soul-domain']){const form={'project-soul':'projection','incarnate-soul':'incarnation','split-soul':'split','raise-soul-domain':'domain'}[k];if(!sv(s).manifestations[form].active)s=step(s,k);}}return step(step(s,'prove-sovereignty'),'sovereign-soul');}
function worldReady(){let s=sovereignReady();s=step(s,'refillEssence');return step(step(s,'bind-world'),'world-soul');}
function astralReady(){let s=step(worldReady(),'route','move');s=recharge(s,'astralFill',200);return step(step(s,'trace-astral'),'astral-soul');}
test('contextual True Soul transformation consolidates earned apex evidence with actual native expenditure',()=>{
 let s=apexReady();for(const k of ['channel-13','node-49','anchor-49','veil-2'])s=step(s,k);
 const candidate=state=>nativeProgressionOptions(state,'a','player').find(x=>x.kind==='true-soul');
 const unfinished=structuredClone(s);unfinished.soulLaws.sc=withSoulRefinement(unfinished.soulLaws.sc);unfinished.embodiedAscension=true;delete unfinished.targets['true-soul'];validate(unfinished);assert.equal(candidate(unfinished),undefined);
 s=step(s,'integrate-identity');s.soulLaws.sc=withSoulRefinement(s.soulLaws.sc);s.embodiedAscension=true;
 assert.equal(candidate(s).targetId,'true-soul');delete s.targets['true-soul'];validate(s);
 const before=JSON.stringify(s),option=candidate(s);assert.ok(option);assert.equal(option.source,'contextual');assert.equal(JSON.stringify(s),before);
 const drained=structuredClone(s);drained.souls.a.su=0;assert.equal(candidate(drained),undefined);
 const empty=structuredClone(s);empty.souls.a.essence=0;assert.equal(candidate(empty),undefined);
 const request=q(s,option.targetId),out=resolve(s,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(rank(out.state),13);assert.equal(out.state.souls.a.su,s.souls.a.su-s.soulLaws.sc.stageCosts[12]);assert.equal(out.state.souls.a.essence,s.souls.a.essence-s.soulLaws.sc.essenceCosts[12]);assert.deepEqual(resolve(out.state,request,'player'),out);validate(out.state);
});

test('True Soul requires second veil, intact identity and active dominion; paid repair restores identity without HP',()=>{let s=apexReady();reject(s,'integrate-identity');reject(s,'true-soul');s=trueReady();assert.equal(rank(s),13);s.souls.a.integrity=80;s.souls.a.consciousness=70;s.actors.a.living.health.hp-=7;const hp=s.actors.a.living.health.hp,v=sv(s).su,e=sv(s).essence;s=step(s,'mend-identity');assert.equal(sv(s).integrity,90);assert.equal(sv(s).consciousness,80);assert.equal(sv(s).su,v-10);assert.equal(sv(s).essence,e-5);assert.equal(s.actors.a.living.health.hp,hp);});
test('Undying Soul survives bodily death at its earned anchor without restoring body or allowing mortal actions',()=>{let s=undyingReady();assert.equal(rank(s),14);reject(s,'use-disembodied','soul-capability','attempt');const v=sv(s).su,r=act(s,'fatal','practice');assert.equal(r.result.death.time,r.state.time);assert.equal(r.result.survivingSoul.suDelta,-20);assert.equal(r.state.actors.a.living.health.hp,0);assert.equal(sv(r.state).su,v-20);assert.equal(sv(r.state).apex.surviving,true);reject(r.state,'fill','deceased');reject(r.state,'route','deceased','move');reject(r.state,'use-domain','deceased','attempt');const a=act(r.state,'use-disembodied','attempt');assert.equal(a.result.success,true);assert.equal(a.result.soulUse.suDelta,-3);assert.equal(a.state.actors.a.living.health.hp,0);assert.deepEqual(a.state.lifecycles.a.death,r.state.lifecycles.a.death);validate(a.state);});
test('Undying survival fails without reserve or at another location and pre-Undying deaths stay final',()=>{let s=undyingReady(),n=structuredClone(s);n.souls.a.su=19;let r=act(n,'fatal','practice');assert.equal(r.result.survivingSoul,undefined);reject(r.state,'use-disembodied','deceased','attempt');n=structuredClone(s);n.actors.a.location='astral';n.targets.fatal.location='astral';r=act(n,'fatal','practice');assert.equal(r.result.survivingSoul,undefined);r=act(trueReady(),'fatal','practice');assert.equal(r.result.survivingSoul,undefined);});
test('Sovereign authority increases only after proof and World Soul is bound to its established realm',()=>{let s=sovereignReady();assert.equal(rank(s),15);assert.equal(sv(s).authority,12);reject(s,'use-world','soul-capability','attempt');s=worldReady();assert.equal(rank(s),16);assert.equal(sv(s).apex.world,'yard');const r=act(s,'use-world','attempt');assert.equal(r.result.success,true);let n=step(s,'route','move');n.targets['use-world'].location='astral';reject(n,'use-world','soul-capability','attempt');});
test('Astral Soul reaches only the earned realm through a known link, without moving the physical body',()=>{let s=astralReady();assert.equal(rank(s),17);assert.equal(s.actors.a.location,'astral');const v=sv(s).su,r=act(s,'use-astral','attempt');assert.equal(r.result.success,true);assert.equal(r.state.actors.a.location,'astral');assert.equal(r.state.souls.a.su,v-3);assert.deepEqual(r.result.discovery.learned,['fact-insight']);reject(s,'use-world','access','attempt');const n=structuredClone(s);n.targets['use-astral'].location='elsewhere';reject(n,'use-astral','access','attempt');});
test('Primordial Soul requires full conventional anatomy and converts bounded spiritual strain into SU expenditure',()=>{let s=astralReady();reject(s,'unify-origin');const missing=soulStructures.filter(k=>!s.souls.a.open.includes(k));for(let i=0;i<missing.length;i+=80){const targets=Object.fromEntries(missing.slice(i,i+80).map(subject=>['earned-'+subject,{...t('open-structure',{subject,su:s.soulLaws.sc.structureCost}),location:'astral'}]));const r=gm(s,{targets});assert.equal(r.result.status,'committed',r.result.detail);s=r.state;}for(const subject of missing){if(s.souls.a.su<s.soulLaws.sc.structureCost)s=recharge(s,'astralFill',100);s=step(s,'earned-'+subject);}assert.equal(s.souls.a.open.length,268);validate(s);s=step(s,'astralEssence');s=recharge(s,'astralFill',150);s=step(step(s,'unify-origin'),'primordial-soul');assert.equal(rank(s),18);assert.equal(sv(s).transformation.next,null);const v=sv(s).su,c=sv(s).coherence,h=s.actors.a.living.health.hp,r=act(s,'remoteHit','practice');assert.equal(r.result.health.soulDamage.resisted,8);assert.equal(r.state.souls.a.su,v-8);assert.equal(r.state.souls.a.coherence,c);assert.equal(r.state.actors.a.living.health.hp,h-8);});
test('apex proof failure spends resources; fabricated trial or impure remote action rejected',()=>{const s=undyingReady(),n=structuredClone(s);n.souls.a.apex.trials.push('world-soul');assert.throws(()=>validate(n),/invalid soul apex state/);const bad={...s.targets['use-disembodied'],physical:{onSuccess:{damage:1}}};assert.equal(gm(s,{targets:{bad}}).result.reason,'world-definition');const t=apexReady();for(const k of ['channel-13','node-49','anchor-49','veil-2','integrate-identity']){Object.assign(t,step(t,k));}t.actors.a.attribute=10;t.actors.a.proficiency=0;t.targets['true-soul'].soul.dc=20;const r=act(t,'true-soul');assert.equal(r.result.success,false);assert.equal(rank(r.state),12);assert.equal(sv(r.state).su,sv(t).su-18);assert.equal(sv(r.state).essence,sv(t).essence-20);});
test('soul survival is journaled atomically and replay does not charge survival twice',()=>{const s=undyingReady(),request=q(s,'fatal','practice'),committed=resolve(s,request,'player');assert.equal(committed.result.status,'committed');assert.throws(()=>decodeCurrent(JSON.stringify(s),s.campaignId),/legacy-embodiment/);const n=decode(JSON.stringify(committed.state),'disposable'),r=resolve(s,request,'player');assert.deepEqual(resolve(n,request,'player').result,r.result);assert.deepEqual(resolve(n,request,'player'),{state:n,result:r.result});assert.equal(sv(n).apex.surviving,true);});
const identitySetup=(traits=[],focus='essence-architecture',profile='C')=>setup(profile,false,false,{traits,focus});
test('recovered nine aptitude families and thirteen Supreme names; 34 lower types and three implemented Supreme gifts',()=>{const h=soulHeritage();assert.equal(soulAptitudes.length,9);assert.equal(supremeSoulNames.length,13);assert.equal(Object.keys(h.traits).length,37);assert.equal(Object.keys(h.supremeInheritances).length,3);assert.deepEqual(['common','uncommon','rare','exceptional','legendary','heavenly','divine'].map(g=>Object.values(h.inheritanceCatalog).filter(d=>d.grade===g).length),[9,8,6,4,3,2,2]);});
test('correlated soul aptitudes are private until assessment and change actual essence-family meditation',()=>{let a=step(identitySetup(),'awaken'),b=step(identitySetup([],'spiritual-perception'),'awaken');assert.equal(sv(a).aptitudes,undefined);a=step(a,'smallFill');b=step(b,'smallFill');assert.equal(sv(a).su,8);assert.equal(sv(b).su,5);a=step(a,'assess');assert.equal(sv(a).aptitudes['essence-architecture'],'B');assert.equal(sv(a).aptitudes['resonance-control'],'D');assert.equal(sv(a).potential,'C');const n=structuredClone(a);n.actors.a.living.development.potential[1].profile='SS';assert.throws(()=>validate(n),/correlated soul aptitude/);});
test('soul essence lineage broadens storage and throughput only after expression, without awarding realm',()=>{const k='soul-heritage-essence-divine';let s=step(identitySetup([k]),'awaken');assert.equal(sv(s).essenceCapacity,100);s=step(s,'awaken-'+k);assert.equal(sv(s).essenceCapacity,172);assert.equal(sv(s).capacity,74);s=step(s,'smallFill');assert.equal(sv(s).su,26);assert.equal(rank(s),1);assert.equal(view(s,'a','player').inheritances[0].grade,'divine');});
test('Eternal Lotus repairs damaged identity and consciousness early, with real SU and Essence expenditure but no HP healing',()=>{let s=perception(identitySetup(['eternal-lotus']));s=step(s,'gather');s.souls.a.integrity=60;s.souls.a.consciousness=50;s.actors.a.living.health.hp-=9;reject(s,'lotus');s=fill(step(s,'awaken-eternal-lotus'));const v=sv(s).su,e=sv(s).essence,h=s.actors.a.living.health.hp;s=step(s,'lotus');assert.equal(sv(s).integrity,80);assert.equal(sv(s).consciousness,70);assert.equal(sv(s).su,v-8);assert.equal(sv(s).essence,e-5);assert.equal(s.actors.a.living.health.hp,h);assert.equal(rank(s),2);});
test('Heaven-Devouring Core converts finite essence into SU, bounded by reserve and paid on failure',()=>{let s=perception(identitySetup(['heaven-devouring-core']));s=step(s,'gather');reject(s,'devour');s=step(s,'awaken-heaven-devouring-core');const v=sv(s).su,e=sv(s).essence,cap=sv(s).capacity;const n=structuredClone(s);n.actors.a.attribute=10;n.actors.a.proficiency=0;n.targets.devour.soul.dc=20;const r=act(n,'devour');assert.equal(r.result.success,false);assert.equal(sv(r.state).su,v);assert.equal(sv(r.state).essence,e-5);s=step(s,'devour');assert.equal(sv(s).su,Math.min(cap,v+30));assert.equal(sv(s).essence,e-5);assert.equal(rank(s),2);});
test('Unbroken Origin spends SU to resist identity overflow without protecting coherence or bodily HP',()=>{let s=perception(identitySetup(['unbroken-origin']));s=fill(step(s,'awaken-unbroken-origin'));s.souls.a.coherence=3;const v=sv(s).su,h=s.actors.a.living.health.hp,r=act(s,'spirit','practice');assert.equal(r.result.health.soulDamage.coherenceDelta,-3);assert.equal(r.result.health.soulDamage.identityResisted,5);assert.equal(r.state.souls.a.integrity,100);assert.equal(r.state.souls.a.su,v-4);assert.equal(r.state.actors.a.living.health.hp,h-8);const n=structuredClone(s);n.souls.a.su=0;assert.equal(act(n,'spirit','practice').state.souls.a.integrity,95);});
test('ordinary practitioners cannot invoke Supreme gifts, and malformed gift definitions reject',()=>{const s=perception(identitySetup());reject(s,'lotus');reject(s,'devour');const l=structuredClone(s.soulLaws.sc);l.traits['eternal-lotus'].gift.essence=0;assert.equal(gm(s,{soulLaws:{bad:l}}).result.reason,'world-definition');});
test('Supreme Soul conversion replays exactly once in historical state',()=>{let s=perception(identitySetup(['heaven-devouring-core']));s=step(step(s,'gather'),'awaken-heaven-devouring-core');const req=q(s,'devour'),committed=resolve(s,req,'player');assert.equal(committed.result.status,'committed');assert.throws(()=>decodeCurrent(JSON.stringify(s),s.campaignId),/legacy-embodiment/);const n=decode(JSON.stringify(committed.state),'disposable'),r=resolve(s,req,'player');assert.deepEqual(resolve(n,req,'player').result,r.result);assert.deepEqual(resolve(n,req,'player'),{state:n,result:r.result});});

function supremeSetup(traits=[]){let s=setup('C',false,false,{traits,focus:'essence-architecture',advanced:true});const targets={parallel:t('parallel-contemplation',{subject:'ten-thousand-minds',su:6}),engrave:t('engrave-memory',{subject:'eternal-archive',su:3,fact:'fact-echo'})};for(const [form,trait,su] of [['archive','eternal-archive',3],['eternal-eyes','eternal-eyes',5]])targets[form]={...structuredClone(s.targets.analyse),context:{...s.targets.analyse.context,dc:30},soulAccess:{law:'sc',minimum:2,su,form,trait}};const r=gm(s,{targets});assert.equal(r.result.status,'committed',r.result.detail);return r.state;}
function observeEcho(s){const r=resolve(s,{requestId:'observe-echo-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-echo']}},'gm');assert.equal(r.result.status,'committed',r.result.detail);return r.state;}
test('expanded optional Supreme catalogue adds four distinct native classifications without changing the legacy builder',()=>{const h=soulHeritage(true);assert.equal(Object.keys(h.traits).length,41);assert.equal(Object.keys(h.supremeInheritances).length,7);assert.equal(Object.keys(soulHeritage().supremeInheritances).length,3);});
test('Ten Thousand Minds studies an eligible spiritual discipline while stabilizing coherence in one action',()=>{let s=fortified(supremeSetup(['ten-thousand-minds']));s=step(s,'gather');s.souls.a.coherence-=10;reject(s,'parallel');s=fill(step(s,'awaken-ten-thousand-minds'));const v=sv(s).su,e=sv(s).essence,c=sv(s).coherence;const r=act(s,'parallel');assert.equal(r.result.success,true);s=r.state;assert.deepEqual(r.result.soulCultivation.gift,{studies:{resonance:6},coherenceDelta:6});assert.equal(sv(s).su,v-6);assert.equal(sv(s).essence,e-2);assert.equal(sv(s).coherence,c+6);assert.equal(sv(s).refinement,0);assert.equal(rank(s),3);reject(s,'parallel');reject(s,'resonate');validate(s);});
test('Eternal Archive engraves only known facts, and archive applications require actual engraved prerequisites',()=>{let s=perception(supremeSetup(['eternal-archive']));s=fill(step(s,'awaken-eternal-archive'));reject(s,'engrave');reject(s,'archive','soul-capability','attempt');s=observeEcho(s);reject(s,'archive','soul-capability','attempt');const v=sv(s).su;s=step(s,'engrave');assert.deepEqual(sv(s).archives['eternal-archive'],['fact-echo']);assert.equal(sv(s).su,v-3);reject(s,'engrave');const r=act(s,'archive','attempt');assert.equal(r.result.success,true);assert.equal(r.result.soulUse.suDelta,-3);assert.deepEqual(r.result.discovery.learned,['fact-origin']);assert.equal(worldView(r.state,'player','a').souls,undefined);});
test('Eyes of the Eternal Soul support paid analysis but never bypass knowledge or grant a fact on failed resolution',()=>{let s=perception(supremeSetup(['eternal-eyes']));reject(s,'eternal-eyes','soul-capability','attempt');s=fill(step(s,'awaken-eternal-eyes'));reject(s,'eternal-eyes','capability','attempt');s=observeEcho(s);const n=structuredClone(s);n.actors.a.attribute=10;n.actors.a.proficiency=0;n.targets['eternal-eyes'].context.dc=20;n.rng=0;const v=sv(n).su,r=act(n,'eternal-eyes','attempt');assert.equal(r.result.success,false);assert.equal(r.state.souls.a.su,v-5);assert.ok(!r.state.actors.a.knowledge.includes('fact-origin'));const a=act(s,'eternal-eyes','attempt');assert.equal(a.result.success,true);assert.deepEqual(a.result.discovery.learned,['fact-origin']);});
test('Sovereign Resonance Heart resists spiritual strain before coherence loss, without healing HP',()=>{let s=fortified(supremeSetup(['sovereign-resonance-heart']));let r=act(s,'spirit','practice');assert.equal(r.result.health.soulDamage.coherenceDelta,-8);s=fill(step(r.state,'awaken-sovereign-resonance-heart'));const v=sv(s).su,c=sv(s).coherence,h=s.actors.a.living.health.hp;r=act(s,'spirit','practice');assert.equal(r.result.health.soulDamage.heartResisted,8);assert.equal(r.state.souls.a.su,v-3);assert.equal(r.state.souls.a.coherence,c);assert.equal(r.state.actors.a.living.health.hp,h-8);const n=structuredClone(s);n.souls.a.su=0;assert.equal(act(n,'spirit','practice').result.health.soulDamage.coherenceDelta,-8);});
test('archive persistence and invalid state or incompatible access definitions reject',()=>{let s=perception(supremeSetup(['eternal-archive']));s=observeEcho(fill(step(s,'awaken-eternal-archive')));const req=q(s,'engrave'),committed=resolve(s,req,'player');assert.equal(committed.result.status,'committed');assert.throws(()=>decodeCurrent(JSON.stringify(s),s.campaignId),/legacy-embodiment/);const n=decode(JSON.stringify(committed.state),'disposable'),r=resolve(s,req,'player');assert.deepEqual(resolve(n,req,'player').result,r.result);assert.deepEqual(resolve(n,req,'player'),{state:n,result:r.result});n.souls.a.archives['eternal-archive'].push('fact-origin');assert.throws(()=>validate(n),/invalid soul archive/);const bad=structuredClone(s.targets.archive);bad.soulAccess.trait='eternal-eyes';assert.equal(gm(s,{targets:{bad}}).result.reason,'world-definition');});
test('failed parallel contemplation consumes both resources without training or recovery',()=>{let s=fortified(supremeSetup(['ten-thousand-minds']));s=step(s,'gather');s=fill(step(s,'awaken-ten-thousand-minds'));s.souls.a.coherence-=10;s.actors.a.attribute=10;s.actors.a.proficiency=0;s.targets.parallel.soul.dc=20;const v=sv(s).su,e=sv(s).essence,c=sv(s).coherence,r=act(s,'parallel');assert.equal(r.result.success,false);assert.equal(r.state.souls.a.su,v-6);assert.equal(r.state.souls.a.essence,e-2);assert.equal(r.state.souls.a.coherence,c);assert.equal(r.state.souls.a.resonance,0);});

const originTraits=['boundless-astral','myriad-incarnation','dream-sovereign','beyond-cycle','world-tree-origin','first-spirit-sovereign'];
function originSetup(k,initial=setup('C',false,false,{traits:k?[k]:[],focus:'essence-architecture',advanced:2})){const s=initial,targets={fatal:{location:'yard',progress:0,physical:{onSuccess:{damage:1000,damageKind:'kinetic',fatal:true},onFailure:{damage:1000,damageKind:'kinetic',fatal:true}}},route:{location:'yard',progress:0,travel:{to:'astral',cost:0,seconds:2}},returnRoute:{location:'astral',progress:0,travel:{to:'yard',cost:0,seconds:2}},source:t('gather-essence',{effort:20,stock:20})};for(const id of originTraits){const g=s.soulLaws.sc.traits[id].gift;targets['prepare-'+id]=t('prepare-supreme-origin',{subject:id,su:g.su,...(['boundless-astral','dream-sovereign'].includes(id)?{fact:id==='boundless-astral'?'fact-astral':'fact-echo'}:{})});if(g.kind==='world-tree')continue;targets['use-'+id]={location:id==='boundless-astral'?'astral':'yard',progress:0,context:{actorId:'a',description:'Investigate a spiritual phenomenon',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:[id==='boundless-astral'?'fact-astral':'fact-echo'],successFacts:['fact-origin']},soulAccess:{law:'sc',minimum:s.soulLaws.sc.traits[id].minimum,su:g.su,form:g.kind,trait:id}};}
 const r=gm(s,{targets,lifecycles:{a:{ageSeconds:100000}},entities:{yard:{kind:'realm',name:'Spirit realm',summary:'Spirit realm',links:[]},astral:{kind:'realm',name:'Astral realm',summary:'Astral realm',links:[]}},facts:{'fact-astral':{entityId:'astral',text:'A known astral realm',kind:'fact',discovery:'narrative'}}});assert.equal(r.result.status,'committed',r.result.detail);return r.state;}
function originKnow(s){const r=resolve(s,{requestId:'known-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-astral','fact-echo']}},'gm');assert.equal(r.result.status,'committed',r.result.detail);return r.state;}
function originAwake(s,k){s=step(s,'awaken-'+k);return fill(s);}
function originFour(k){let s=resonance(originSetup(k));return originAwake(step(fill(s),'gather'),k);}
function originFive(k){let s=resonance(originSetup(k));s=step(fill(s),'gather');s=open(s,'node',3);s=step(s,'condense');return originAwake(fill(s),k);}
test('full opt-in catalogue includes all thirteen named Supreme Souls with birth definitions',()=>{const h=soulHeritage(2);assert.equal(Object.keys(h.traits).length,47);assert.equal(Object.keys(h.supremeInheritances).length,13);assert.deepEqual(Object.values(h.inheritanceCatalog).filter(x=>x.grade==='supreme').map(x=>x.name).sort(),[...supremeSoulNames].sort());assert.equal(Object.keys(soulHeritage(true).supremeInheritances).length,7);});
test('Boundless Astral Soul investigates a known realm without moving or attaining Astral Soul',()=>{let s=originFour('boundless-astral');reject(s,'prepare-boundless-astral');s=originKnow(s);reject(s,'use-boundless-astral','access','attempt');s=step(s,'prepare-boundless-astral');const v=sv(s).su,e=sv(s).essence,r=act(s,'use-boundless-astral','attempt');assert.equal(r.result.success,true);assert.equal(r.state.actors.a.location,'yard');assert.equal(rank(r.state),4);assert.equal(r.state.souls.a.su,v-6);assert.equal(r.state.souls.a.essence,e);assert.deepEqual(r.result.discovery.learned,['fact-origin']);const n=structuredClone(s);n.targets['use-boundless-astral'].location='elsewhere';reject(n,'use-boundless-astral','access','attempt');});
test('Myriad Incarnation manifests an early anchored local presence with no additional actor or turn',()=>{let s=toPalace(originSetup('myriad-incarnation'));s=originKnow(originAwake(step(s,'source'),'myriad-incarnation'));reject(s,'use-myriad-incarnation','soul-capability','attempt');s=step(s,'prepare-myriad-incarnation');assert.equal(rank(s),7);assert.equal(Object.keys(s.actors).length,1);const r=act(s,'use-myriad-incarnation','attempt');assert.equal(r.result.success,true);assert.equal(r.state.time,s.time+2);const n=structuredClone(s);n.time=n.souls.a.origins['myriad-incarnation'].until;reject(n,'use-myriad-incarnation','soul-capability','attempt');});
test('Dream Sovereign prepares known evidence for one attempted interpretation, paying on failure',()=>{let s=perception(originSetup('dream-sovereign'));s=originAwake(step(s,'gather'),'dream-sovereign');reject(s,'prepare-dream-sovereign');s=originKnow(s);s=step(s,'prepare-dream-sovereign');const n=structuredClone(s);n.actors.a.attribute=10;n.actors.a.proficiency=0;n.targets['use-dream-sovereign'].context.dc=30;n.rng=0;const r=act(n,'use-dream-sovereign','attempt');assert.equal(r.result.success,false);assert.equal(r.state.souls.a.su,n.souls.a.su-4);assert.equal(r.state.souls.a.origins['dream-sovereign'],undefined);assert.ok(!r.state.actors.a.knowledge.includes('fact-origin'));const a=act(s,'use-dream-sovereign','attempt');assert.equal(a.result.success,true);assert.deepEqual(a.result.discovery.learned,['fact-origin']);});
test('Soul Beyond the Cycle retains a prepared early identity at death without body or mortal action restoration',()=>{let s=originKnow(originFive('beyond-cycle'));reject(s,'use-beyond-cycle','soul-capability','attempt');s=step(s,'prepare-beyond-cycle');const v=sv(s).su,r=act(s,'fatal','practice');assert.equal(r.result.survivingSoul.constitution,'beyond-cycle');assert.equal(r.state.actors.a.living.health.hp,0);assert.equal(r.state.souls.a.su,v-15);assert.equal(rank(r.state),5);reject(r.state,'fill','deceased');const a=act(r.state,'use-beyond-cycle','attempt');assert.equal(a.result.success,true);assert.equal(a.state.actors.a.living.health.hp,0);assert.deepEqual(a.state.lifecycles.a.death,r.state.lifecycles.a.death);const n=structuredClone(s);n.souls.a.su=14;assert.equal(act(n,'fatal','practice').result.survivingSoul,undefined);});
test('World Tree Origin roots finite essence gathering into coherence restoration only at its bound realm',()=>{let s=originFour('world-tree-origin');s=step(s,'prepare-world-tree-origin');s.souls.a.coherence-=20;const e=sv(s).essence,c=sv(s).coherence;s=step(s,'source');assert.equal(sv(s).essence,e+20);assert.equal(sv(s).coherence,c+12);assert.equal(s.targets.source.soul.stock,0);reject(s,'source');const n=structuredClone(s);n.targets.source.soul.stock=20;n.actors.a.location='astral';n.targets.source.location='astral';assert.equal(sv(step(n,'source')).coherence,sv(n).coherence);});
test('First Spirit Sovereign uses opened facets for paid realm-bound spiritual authority without a rank shortcut',()=>{let s=originKnow(originFour('first-spirit-sovereign'));s=step(s,'prepare-first-spirit-sovereign');s.targets['use-first-spirit-sovereign'].context.dc=30;const r=act(s,'use-first-spirit-sovereign','attempt');assert.equal(r.result.success,true);assert.equal(r.result.total,r.result.roll+Math.floor((s.actors.a.attribute-10)/2)+s.actors.a.proficiency+4);assert.equal(rank(r.state),4);assert.equal(sv(r.state).authority,0);const n=structuredClone(s);n.time=n.souls.a.origins['first-spirit-sovereign'].until;reject(n,'use-first-spirit-sovereign','soul-capability','attempt');});
test('Supreme origin preparation rejects absent traits, impure access, fabricated provenance and persists replay',()=>{let s=originFour('boundless-astral');s=originKnow(s);reject(s,'prepare-dream-sovereign');const bad=structuredClone(s.targets['use-boundless-astral']);bad.physical={onSuccess:{damage:1}};assert.equal(gm(s,{targets:{bad}}).result.reason,'world-definition');const req=q(s,'prepare-boundless-astral'),committed=resolve(s,req,'player');assert.equal(committed.result.status,'committed');assert.throws(()=>decodeCurrent(JSON.stringify(s),s.campaignId),/legacy-embodiment/);const n=decode(JSON.stringify(committed.state),'disposable'),r=resolve(s,req,'player');assert.deepEqual(resolve(n,req,'player').result,r.result);assert.deepEqual(resolve(n,req,'player'),{state:n,result:r.result});n.souls.a.origins['boundless-astral'].fact='fact-origin';assert.throws(()=>validate(n),/invalid Supreme origin state/);});

function architectureSetup(k,extended=false){const s=setup('C',false,false,{traits:k?[k]:[],focus:'essence-architecture',advanced:2,architecture:extended===3?4:extended===2?3:extended?2:true});const targets={moreEssence:t('gather-essence',{effort:100,stock:100})};for(const [id,trait] of Object.entries(s.soulLaws.sc.traits)){if(!trait.architecture)continue;for(const [i,b] of trait.architecture.stages.entries())targets[id+'-'+(i+1)]=t('evolve-soul-constitution',{subject:id,step:i+1,su:b.su});}const r=gm(s,{targets});assert.equal(r.result.status,'committed',r.result.detail);return r.state;}
function architectureReady(k){let s=resonance(architectureSetup(k));s=step(fill(s),'gather');s=open(s,'node',3);s=step(s,'condense');if(k)s=fill(step(s,'awaken-'+k));return s;}
function evolvedSoul(s,k){s=step(s,k+'-1');return step(fill(s),k+'-2');}
test('four opt-in spiritual architectures require expression, ordered proof and opened anatomy',()=>{let s=architectureReady('eternal-lotus');assert.equal(Object.values(s.soulLaws.sc.traits).filter(t=>t.architecture).length,4);reject(s,'eternal-lotus-2');reject(s,'unbroken-origin-1');let n=resonance(architectureSetup('eternal-lotus'));n=step(fill(n),'gather');n=fill(step(n,'awaken-eternal-lotus'));reject(step(n,'eternal-lotus-1'),'eternal-lotus-2');const v=sv(s).su,e=sv(s).essence;s=step(s,'eternal-lotus-1');assert.equal(sv(s).su,v-6);assert.equal(sv(s).essence,e-3);assert.equal(rank(s),5);assert.equal(sv(s).constitutionArchitecture[0].law,undefined);reject(s,'eternal-lotus-1');s=step(s,'eternal-lotus-2');assert.equal(sv(s).constitutionArchitecture[0].law,'lotus-renewal');assert.equal(rank(s),5);});
test('Undying Lotus Lattice repairs total coherence collapse without healing body or resurrecting a destroyed soul',()=>{let s=architectureReady('eternal-lotus');s.souls.a.coherence=0;reject(s,'lotus');s.souls.a.coherence=100;s=evolvedSoul(s,'eternal-lotus');s.souls.a.coherence=0;s.souls.a.integrity=80;s.souls.a.consciousness=70;s.actors.a.living.health.hp-=7;const v=sv(s).su,e=sv(s).essence,h=s.actors.a.living.health.hp;s=step(s,'lotus');assert.equal(sv(s).coherence,20);assert.equal(sv(s).integrity,100);assert.equal(sv(s).consciousness,90);assert.equal(sv(s).su,v-8);assert.equal(sv(s).essence,e-5);assert.equal(s.actors.a.living.health.hp,h);s.souls.a.integrity=0;reject(s,'lotus');});
test('Unbroken Origin Thread arrests total identity collapse at a finite essence cost, without preventing HP damage',()=>{let s=evolvedSoul(architectureReady('unbroken-origin'),'unbroken-origin');s.souls.a.coherence=0;s.souls.a.integrity=5;s.souls.a.consciousness=5;s.souls.a.su=0;const h=s.actors.a.living.health.hp,e=sv(s).essence,r=act(s,'spirit','practice');assert.equal(r.result.health.soulDamage.originContinuity,true);assert.equal(r.state.souls.a.integrity,1);assert.equal(r.state.souls.a.consciousness,1);assert.equal(r.state.souls.a.essence,e-10);assert.equal(r.state.actors.a.living.health.hp,h-8);const n=structuredClone(s);n.souls.a.essence=9;assert.equal(act(n,'spirit','practice').state.souls.a.integrity,0);});
test('Essence Crucible burns only finite stored essence against actual spiritual strain',()=>{let s=evolvedSoul(architectureReady('heaven-devouring-core'),'heaven-devouring-core');const e=sv(s).essence,c=sv(s).coherence,v=sv(s).su,h=s.actors.a.living.health.hp;let r=act(s,'hit','practice');assert.equal(r.state.souls.a.essence,e);r=act(r.state,'spirit','practice');assert.equal(r.result.health.soulDamage.crucibleResisted,8);assert.equal(r.state.souls.a.essence,e-8);assert.equal(r.state.souls.a.coherence,c);assert.equal(r.state.souls.a.su,v);assert.equal(r.state.actors.a.living.health.hp,h-16);const n=structuredClone(s);n.souls.a.essence=2;r=act(n,'spirit','practice');assert.equal(r.result.health.soulDamage.crucibleResisted,2);assert.equal(r.state.souls.a.coherence,c-6);});
test('Living Archive Palace engraves newly resolved observations only, paying additional SU per fact',()=>{let s=toPalace(architectureSetup('eternal-archive'));s=observeEcho(fill(step(s,'awaken-eternal-archive')));s=step(s,'eternal-archive-1');const earlier=act(s,'analyse','attempt');assert.equal(earlier.result.soulUse.imprint,undefined);s=step(fill(s),'eternal-archive-2');const v=sv(s).su,r=act(s,'analyse','attempt');assert.equal(r.result.success,true);assert.deepEqual(r.result.discovery.learned,['fact-origin']);assert.deepEqual(r.result.soulUse.imprint.engraved,['fact-origin']);assert.equal(r.result.soulUse.suDelta,-6);assert.equal(r.state.souls.a.su,v-6);assert.deepEqual(r.state.souls.a.archives['eternal-archive'],['fact-origin']);const n=structuredClone(s);n.souls.a.su=3;const b=act(n,'analyse','attempt');assert.equal(b.result.success,true);assert.equal(b.result.soulUse.imprint,undefined);assert.equal(b.state.souls.a.su,0);});
test('failed evolution pays both resources and successful evolution survives replay exactly once',()=>{const s=architectureReady('eternal-lotus'),n=structuredClone(s);n.actors.a.attribute=10;n.actors.a.proficiency=0;n.targets['eternal-lotus-1'].soul.dc=20;n.rng=0;const r=act(n,'eternal-lotus-1');assert.equal(r.result.success,false);assert.equal(r.state.souls.a.su,n.souls.a.su-6);assert.equal(r.state.souls.a.essence,n.souls.a.essence-3);assert.equal(r.state.souls.a.architecture,undefined);const req=q(s,'eternal-lotus-1'),committed=resolve(s,req,'player');assert.equal(committed.result.status,'committed');assert.throws(()=>decodeCurrent(JSON.stringify(s),s.campaignId),/legacy-embodiment/);const after=decode(JSON.stringify(committed.state),'disposable'),success=resolve(s,req,'player');assert.deepEqual(resolve(after,req,'player').result,success.result);assert.deepEqual(resolve(after,req,'player'),{state:after,result:success.result});});
test('fabricated spiritual architecture and incompatible law definitions reject',()=>{const s=architectureReady('eternal-lotus'),n=structuredClone(s);n.souls.a.architecture={'unbroken-origin':2};assert.throws(()=>validate(n),/invalid soul architecture state/);const l=structuredClone(s.soulLaws.sc);l.traits['eternal-lotus'].architecture.law='essence-crucible';assert.equal(gm(s,{soulLaws:{bad:l}}).result.reason,'world-definition');const old=setup();assert.equal(gm(old,{targets:{bad:t('evolve-soul-constitution',{subject:'eternal-lotus',step:1,su:6})}}).result.reason,'world-definition');});

function extendedReady(k){let s=resonance(architectureSetup(k,true));s=step(fill(s),'gather');s=open(s,'node',3);s=step(s,'condense');return fill(step(s,'awaken-'+k));}
test('extended builder offers eight distinct architectures while preserving the four-law builder',()=>{const s=architectureSetup(null,true);assert.equal(Object.values(s.soulLaws.sc.traits).filter(t=>t.architecture).length,8);assert.equal(Object.values(architectureSetup(null).soulLaws.sc.traits).filter(t=>t.architecture).length,4);});
test('Myriad Consciousness Palace studies and circulates even at full coherence, with finite essence and reserve cap',()=>{let s=toPalace(architectureSetup('ten-thousand-minds',true));s=step(s,'moreEssence');s=fill(step(s,'awaken-ten-thousand-minds'));const r=gm(s,{targets:{parallel:t('parallel-contemplation',{subject:'ten-thousand-minds',su:6})}});assert.equal(r.result.status,'committed',r.result.detail);s=r.state;reject(s,'parallel');s=evolvedSoul(s,'ten-thousand-minds');s.souls.a.coherence=sv(s).maxCoherence;s.souls.a.su=20;const v=sv(s).su,e=sv(s).essence;s=step(s,'parallel');assert.equal(sv(s).su,v+6);assert.equal(sv(s).essence,e-2);assert.equal(sv(s).refinement,6);assert.equal(rank(s),7);s=fill(s);s=step(s,'parallel');assert.equal(sv(s).su,sv(s).capacity);reject(s,'parallel');});
test('Sovereign Harmonic Circuit returns completely resisted spiritual strain as coherence, not HP',()=>{let s=evolvedSoul(extendedReady('sovereign-resonance-heart'),'sovereign-resonance-heart');s.souls.a.coherence-=15;const v=sv(s).su,h=s.actors.a.living.health.hp,c=sv(s).coherence,r=act(s,'spirit','practice');assert.equal(r.result.health.soulDamage.heartRecovered,8);assert.equal(r.state.souls.a.coherence,c+8);assert.equal(r.state.souls.a.su,v-3);assert.equal(r.state.actors.a.living.health.hp,h-8);const n=structuredClone(s);n.targets.spirit.physical.onSuccess.damage=15;n.targets.spirit.physical.onFailure.damage=15;const b=act(n,'spirit','practice');assert.equal(b.result.health.soulDamage.heartRecovered,undefined);assert.equal(b.state.souls.a.coherence,c-5);});
test('Living Soul Tree consumes only gathered Essence for rooted identity reconstruction',()=>{const k='world-tree-origin';let s=originSetup(k,architectureSetup(k,true));s=resonance(s);s=step(fill(s),'gather');s=open(s,'node',3);s=step(s,'condense');s=fill(step(s,'awaken-'+k));s=evolvedSoul(s,k);s=step(s,'prepare-'+k);s.souls.a.integrity=70;s.souls.a.consciousness=60;s.souls.a.coherence-=20;const e=sv(s).essence,h=s.actors.a.living.health.hp;const r=act(s,'source');assert.equal(r.result.success,true);assert.equal(r.state.souls.a.integrity,82);assert.equal(r.state.souls.a.consciousness,72);assert.equal(r.state.souls.a.essence,e+8);assert.equal(r.state.targets.source.soul.stock,0);assert.equal(r.state.actors.a.living.health.hp,h);const n=structuredClone(s);n.actors.a.location='astral';n.targets.source.location='astral';const b=step(n,'source');assert.equal(b.souls.a.integrity,70);assert.equal(b.souls.a.essence,e+20);});
test('Deathless Origin Wheel replenishes a retained dead soul from finite Essence only',()=>{const k='beyond-cycle';let s=toPalace(originSetup(k,architectureSetup(k,true)));s=step(s,'moreEssence');s=originKnow(fill(step(s,'awaken-'+k)));s=evolvedSoul(s,k);s=fill(step(s,'prepare-'+k));const r=gm(s,{targets:{cycle:t('cycle-renewal',{subject:k})}});assert.equal(r.result.status,'committed',r.result.detail);s=r.state;reject(s,'cycle');const death=act(s,'fatal','practice');assert.equal(death.result.survivingSoul.constitution,k);s=death.state;reject(s,'fill','deceased');const e=sv(s).essence,v=sv(s).su,body=s.lifecycles.a.death;s=step(s,'cycle');assert.equal(sv(s).essence,e-5);assert.equal(sv(s).su,Math.min(v+15,sv(s).capacity));assert.equal(s.actors.a.living.health.hp,0);assert.deepEqual(s.lifecycles.a.death,body);reject(s,'route','deceased','move');const n=structuredClone(death.state);n.souls.a.essence=4;reject(n,'cycle','soul-essence');const bad={...s.targets.cycle,physical:{onSuccess:{damage:1}}};assert.equal(gm(s,{targets:{bad}}).result.reason,'world-definition');});
test('cycle renewal rejects unearned survival, charges failed conversion and journals a single successful conversion',()=>{const k='beyond-cycle';let s=toPalace(originSetup(k,architectureSetup(k,true)));s=step(s,'moreEssence');s=originKnow(fill(step(s,'awaken-'+k)));s=evolvedSoul(s,k);s=fill(step(s,'prepare-'+k));s=gm(s,{targets:{cycle:t('cycle-renewal',{subject:k})}}).state;const n=structuredClone(s);n.souls.a.su=14;const lost=act(n,'fatal','practice');reject(lost.state,'cycle','deceased');s=act(s,'fatal','practice').state;const failed=structuredClone(s);failed.actors.a.attribute=10;failed.actors.a.proficiency=0;failed.targets.cycle.soul.dc=20;failed.rng=0;const r=act(failed,'cycle');assert.equal(r.result.success,false);assert.equal(r.state.souls.a.essence,failed.souls.a.essence-5);assert.equal(r.state.souls.a.su,failed.souls.a.su);const req=q(s,'cycle'),committed=resolve(s,req,'player');assert.equal(committed.result.status,'committed');assert.throws(()=>decodeCurrent(JSON.stringify(s),s.campaignId),/legacy-embodiment/);const after=decode(JSON.stringify(committed.state),'disposable'),ok=resolve(s,req,'player');assert.deepEqual(resolve(after,req,'player').result,ok.result);assert.deepEqual(resolve(after,req,'player'),{state:after,result:ok.result});});

function finalReady(k,origin=true){let s=architectureSetup(k,2);if(origin)s=originSetup(k,s);s=toPalace(s);s=step(s,'moreEssence');s=fill(step(s,'awaken-'+k));return s;}
test('full builder provides thirteen architectures without altering four- and eight-law configurations',()=>{assert.equal(Object.values(architectureSetup(null,2).soulLaws.sc.traits).filter(t=>t.architecture).length,13);assert.equal(Object.values(architectureSetup(null,true).soulLaws.sc.traits).filter(t=>t.architecture).length,8);});
test('Boundless Astral Bridge permits reverse investigation only through known endpoints',()=>{const k='boundless-astral';let s=originKnow(finalReady(k));s=evolvedSoul(s,k);s=step(s,'prepare-'+k);const r=gm(s,{facts:{'fact-yard':{entityId:'yard',text:'Known spirit realm',kind:'fact',discovery:'narrative'}},targets:{reverse:{...structuredClone(s.targets['use-'+k]),location:'yard',context:{...s.targets['use-'+k].context,requiresKnowledge:['fact-yard']}}}});assert.equal(r.result.status,'committed',r.result.detail);s=step(r.state,'route','move');reject(s,'reverse','access','attempt');const reveal=resolve(s,{requestId:'know-yard',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-yard']}},'gm');assert.equal(reveal.result.status,'committed');s=reveal.state;const v=sv(s).su,a=act(s,'reverse','attempt');assert.equal(a.result.success,true);assert.equal(a.state.actors.a.location,'astral');assert.equal(a.state.souls.a.su,v-6);assert.equal(rank(a.state),7);});
test('Myriad Presence Network retains a timed remote manifestation without moving the body',()=>{const k='myriad-incarnation';let s=originKnow(finalReady(k));for(const x of ['anchor-4','anchor-5','anchor-6','refinement','refine'])s=step(s,x);s=evolvedSoul(s,k);s=step(s,'prepare-'+k);s=step(s,'route','move');const v=sv(s).su,r=act(s,'use-'+k,'attempt');assert.equal(r.result.success,true);assert.equal(r.state.actors.a.location,'astral');assert.equal(r.state.souls.a.su,v-5);assert.equal(Object.keys(r.state.actors).length,1);const n=structuredClone(s);n.time=n.souls.a.origins[k].until;reject(n,'use-'+k,'access','attempt');});
test('Enduring Dream Palace supports two paid attempts per preparation including failure',()=>{const k='dream-sovereign';let s=originKnow(finalReady(k));s=evolvedSoul(s,k);s=step(s,'prepare-'+k);assert.equal(s.souls.a.origins[k].remaining,2);const r=gm(s,{targets:{second:{...structuredClone(s.targets['use-'+k])}}});assert.equal(r.result.status,'committed',r.result.detail);s=r.state;const n=structuredClone(s);n.actors.a.attribute=10;n.actors.a.proficiency=0;n.targets['use-'+k].context.dc=30;n.rng=0;const a=act(n,'use-'+k,'attempt');assert.equal(a.result.success,false);assert.equal(a.state.souls.a.origins[k].remaining,1);assert.equal(a.state.souls.a.su,n.souls.a.su-4);s=step(s,'use-'+k,'attempt');assert.equal(s.souls.a.origins[k].remaining,1);s=step(s,'second','attempt');assert.equal(s.souls.a.origins[k],undefined);});
test('Origin Gaze Lattice substitutes finite coherence for missing SU without bypassing knowledge',()=>{const k='eternal-eyes';let s=finalReady(k,false);s=evolvedSoul(s,k);const r=gm(s,{targets:{gaze:{...structuredClone(s.targets.analyse),soulAccess:{law:'sc',minimum:2,su:5,form:'eternal-eyes',trait:k}}}});assert.equal(r.result.status,'committed',r.result.detail);s=r.state;s.souls.a.su=2;reject(s,'gaze','capability','attempt');s=observeEcho(s);const c=sv(s).coherence,a=act(s,'gaze','attempt');assert.equal(a.result.success,true);assert.equal(a.result.soulUse.suDelta,-2);assert.equal(a.result.soulUse.coherenceDelta,-6);assert.equal(a.state.souls.a.coherence,c-6);const n=structuredClone(s);n.souls.a.coherence=6;reject(n,'gaze','soul-units','attempt');});
test('First Spirit Firmament extends active authority to ordinary spiritual investigation only',()=>{const k='first-spirit-sovereign';let s=originKnow(finalReady(k));s=evolvedSoul(s,k);s=step(s,'prepare-'+k);const base=Math.floor((s.actors.a.attribute-10)/2)+s.actors.a.proficiency,perception=2;const certain=structuredClone(s);certain.targets.analyse.context.dc=base+perception+7;const assured=act(certain,'analyse','attempt');assert.equal(assured.result.success,true);assert.equal(assured.result.roll,null);s.targets.analyse.context.dc=base+perception+8;const r=act(s,'analyse','attempt');assert.equal(r.result.success,true);assert.equal(r.result.total,r.result.roll+base+perception+6);const n=structuredClone(s);n.time=n.souls.a.origins[k].until;const b=act(n,'analyse','attempt');assert.equal(b.result.total,b.result.roll+base+perception);assert.equal(sv(r.state).authority,0);});

const lesserId=(branch,grade)=>'soul-heritage-'+branch+'-'+grade;
function lesserReady(branch,grade){const k=lesserId(branch,grade);let s=toPalace(architectureSetup(k,3));s=step(s,'moreEssence');return fill(step(s,'awaken-'+k));}
test('upper-grade builder adds seven lesser architectures without changing prior options or grade',()=>{const s=architectureSetup(null,3);assert.equal(Object.values(s.soulLaws.sc.traits).filter(t=>t.architecture).length,20);assert.equal(Object.values(architectureSetup(null,2).soulLaws.sc.traits).filter(t=>t.architecture).length,13);for(const [k,t] of Object.entries(s.soulLaws.sc.traits))if(k.startsWith('soul-heritage-')&&t.architecture)assert.ok(['legendary','heavenly','divine'].includes(s.inheritanceCatalog[k].grade));});
test('Celestial Origin Lattice expands coherence in two paid stages without refill or native advancement',()=>{const k=lesserId('origin','legendary');let s=lesserReady('origin','legendary');const cap=sv(s).maxCoherence,c=sv(s).coherence,e=sv(s).essence,v=sv(s).su;reject(s,k+'-2');s=step(s,k+'-1');assert.equal(sv(s).maxCoherence,cap+8);assert.equal(sv(s).coherence,c);assert.equal(sv(s).essence,e-3);assert.equal(sv(s).su,v-6);s=step(s,k+'-2');assert.equal(sv(s).maxCoherence,cap+16);assert.equal(sv(s).coherence,c);assert.equal(rank(s),7);assert.equal(view(s,'a','player').inheritances[0].grade,'legendary');});
test('Divine Consciousness Loom uses successful stabilization and finite essence to restore consciousness only',()=>{const k=lesserId('origin','heavenly');let s=evolvedSoul(lesserReady('origin','heavenly'),k);s.souls.a.coherence-=10;s.souls.a.integrity=80;s.souls.a.consciousness=60;const e=sv(s).essence,h=s.actors.a.living.health.hp,r=act(s,'stabilize');assert.equal(r.result.soulCultivation.lesser.consciousnessRestored,4);assert.equal(r.state.souls.a.consciousness,64);assert.equal(r.state.souls.a.integrity,80);assert.equal(r.state.souls.a.essence,e-4);assert.equal(r.state.actors.a.living.health.hp,h);const n=structuredClone(s);n.souls.a.essence=0;assert.equal(step(n,'stabilize').souls.a.consciousness,60);});
test('First-Origin Bastion mitigates nonterminal identity overflow at double SU cost, never averts destruction',()=>{const k=lesserId('origin','divine');let s=evolvedSoul(lesserReady('origin','divine'),k);s.souls.a.coherence=2;const v=sv(s).su,h=s.actors.a.living.health.hp,r=act(s,'spirit','practice');assert.equal(r.result.health.soulDamage.lesserGuard,4);assert.equal(r.state.souls.a.integrity,98);assert.equal(r.state.souls.a.su,v-8);assert.equal(r.state.actors.a.living.health.hp,h-8);const n=structuredClone(s);n.souls.a.integrity=5;n.souls.a.consciousness=5;const b=act(n,'spirit','practice');assert.equal(b.result.health.soulDamage.lesserGuard,undefined);assert.equal(b.state.souls.a.integrity,0);});
test('Stellar Reservoir Lattice expands essence storage without creating essence',()=>{const k=lesserId('essence','legendary');let s=lesserReady('essence','legendary');const cap=sv(s).essenceCapacity,e=sv(s).essence;s=step(s,k+'-1');assert.equal(sv(s).essenceCapacity,cap+15);assert.equal(sv(s).essence,e-3);s=step(s,k+'-2');assert.equal(sv(s).essenceCapacity,cap+30);assert.equal(sv(s).essence,e-8);});
test('Heavenly Assimilation Circuit converts only newly gathered finite essence into bounded SU',()=>{const k=lesserId('essence','heavenly');let s=evolvedSoul(lesserReady('essence','heavenly'),k);const r=gm(s,{targets:{fresh:t('gather-essence',{effort:10,stock:10})}});assert.equal(r.result.status,'committed',r.result.detail);s=r.state;s.souls.a.su=5;const e=sv(s).essence,a=act(s,'fresh');assert.equal(a.result.soulCultivation.lesser.assimilated,6);assert.equal(a.state.souls.a.su,11);assert.equal(a.state.souls.a.essence,e+4);assert.equal(a.state.targets.fresh.soul.stock,0);reject(a.state,'fresh');});
test('Divine Sea Circuit expands SU capacity and restores coherence during meditation at essence cost',()=>{const k=lesserId('essence','divine');let s=lesserReady('essence','divine');const cap=sv(s).capacity;s=evolvedSoul(s,k);assert.equal(sv(s).capacity,cap+20);s.souls.a.su=0;s.souls.a.coherence-=10;const e=sv(s).essence,c=sv(s).coherence,r=act(s,'fill');assert.equal(r.result.soulCultivation.lesser.coherenceRestored,6);assert.equal(r.state.souls.a.coherence,c+6);assert.equal(r.state.souls.a.essence,e-6);assert.equal(r.state.souls.a.su,cap+20);});
test('Heavenly Harmonic Lattice reduces ordinary perception SU cost, not knowledge or failure restrictions',()=>{const k=lesserId('resonance','legendary');let s=evolvedSoul(lesserReady('resonance','legendary'),k);s.souls.a.su=2;reject(s,'analyse','capability','attempt');s=observeEcho(s);const a=act(s,'analyse','attempt');assert.equal(a.result.success,true);assert.equal(a.result.soulUse.suDelta,-2);assert.equal(a.state.souls.a.su,0);const n=structuredClone(s);n.actors.a.attribute=10;n.actors.a.proficiency=0;n.targets.analyse.context.dc=20;n.rng=0;const b=act(n,'analyse','attempt');assert.equal(b.result.success,false);assert.equal(b.state.souls.a.su,0);assert.ok(!b.state.actors.a.knowledge.includes('fact-origin'));});
test('lesser evolution failure pays costs and persistence preserves one earned stage; invalid law binding rejects',()=>{const k=lesserId('origin','legendary'),s=lesserReady('origin','legendary'),n=structuredClone(s);n.actors.a.attribute=10;n.actors.a.proficiency=0;n.targets[k+'-1'].soul.dc=20;n.rng=0;const r=act(n,k+'-1');assert.equal(r.result.success,false);assert.equal(r.state.souls.a.essence,n.souls.a.essence-3);assert.equal(r.state.souls.a.su,n.souls.a.su-6);assert.equal(r.state.souls.a.architecture,undefined);const req=q(s,k+'-1'),committed=resolve(s,req,'player');assert.equal(committed.result.status,'committed');assert.throws(()=>decodeCurrent(JSON.stringify(s),s.campaignId),/legacy-embodiment/);const a=decode(JSON.stringify(committed.state),'disposable');assert.deepEqual(resolve(a,req,'player').state,a);const l=structuredClone(s.soulLaws.sc);l.traits[k].architecture.law='origin-continuity';assert.equal(gm(s,{soulLaws:{bad:l}}).result.reason,'world-definition');});

const combatDummy=()=>({controller:'defender',location:'yard',mana:100,attribute:10,proficiency:0,knowledge:[],living:ordinaryHuman('Training opponent')});
test('manifested native spiritual attack respects current soul condition and consumes SU once',()=>{
 let s=higherReady();s=step(s,'veil-1');s=step(s,'project-soul');s=step(s,'projection');s.actors.b=combatDummy();s.actors.a.attribute=80;s.targets.strike={...structuredClone(s.targets['use-projection']),combat:{kind:'strike',opponent:'b',damage:10,damageKind:'spiritual',scaling:'native'}};validate(s);
 const weakened=structuredClone(s);weakened.souls.a.integrity=50;const w=act(weakened,'strike','attempt');assert.equal(w.result.status,'committed',JSON.stringify(w.result));assert.equal(w.result.success,true);
 const request=q(s,'strike','attempt'),r=resolve(s,request,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);assert.equal(r.result.combat.offense.system,'soul');assert.ok(r.result.combat.damage>w.result.combat.damage);assert.equal(r.state.souls.a.su,s.souls.a.su-3);assert.equal(r.state.actors.b.living.health.hp,100-r.result.combat.damage);assert.equal(r.state.actors.a.mana,s.actors.a.mana);assert.deepEqual(resolve(r.state,request,'player'),r);validate(r.state);
 const bad=structuredClone(s);bad.targets.strike.soulAccess={...bad.targets.analyse.soulAccess};bad.targets.strike.context={...bad.targets.analyse.context};assert.throws(()=>validate(bad),/native combat scaling/);
});

test('a native Soul strike cannot use an expired manifestation or unpaid reserve',()=>{
 let s=higherReady();s=step(s,'veil-1');s=step(s,'project-soul');s=step(s,'projection');s.actors.b=combatDummy();s.actors.a.attribute=80;s.targets.strike={...structuredClone(s.targets['use-projection']),combat:{kind:'strike',opponent:'b',damage:10,damageKind:'spiritual',scaling:'native'}};
 const expired=structuredClone(s);expired.time=expired.souls.a.manifestations.projection.until;const e=act(expired,'strike','attempt');assert.equal(e.result.reason,'soul-presence-inactive');assert.equal(e.state,expired);
 const empty=structuredClone(s);empty.souls.a.su=0;const r=act(empty,'strike','attempt');assert.equal(r.result.reason,'soul-units');assert.equal(r.state,empty);assert.equal(empty.actors.b.living.health.hp,100);
});

test('attained Soul Projection can mend a specific spiritual anchor wound without replacing soul recovery',()=>{
 let s=fill(projected(2));s.soulLaws.sc=withSoulRefinement(s.soulLaws.sc);
 // Refined coherence capacity increases at higher transformations; actually
 // stabilize to the restoration threshold rather than seeding coherence.
 for(let i=0;s.souls.a.coherence<Math.ceil(sv(s).maxCoherence/2);i++){assert.ok(i<10);s=step(s,'stabilize');}
 while(s.souls.a.su<12)s=step(s,'fill');
 s.actors.a.living.health.injuries.push({id:'fracture',site:'soul-anchor',description:'Fractured spiritual anchor'});
 s.targets.mendAnchor=t('restore-soul-anchor',{subject:'fracture',su:12,cost:4,seconds:10});
 const before=s.souls.a.su,coherence=s.souls.a.coherence,hp=s.actors.a.living.health.hp;
 s=step(s,'mendAnchor');assert.equal(s.souls.a.su,before-12);assert.equal(s.souls.a.coherence,coherence);assert.equal(s.actors.a.living.health.hp,hp);
 assert.equal(s.actors.a.living.health.injuries.length,0);assert.equal(rank(s),9);
 assert.equal(act(s,'mendAnchor').result.reason,'soul-capability');
});

import {candidateArcaneLaw,registerArcane,arcaneView} from './arcane.mjs';
import {withArcaneRefinement} from './arcane-refinement.mjs';
test('cross-system calibration: attained Soul and Arcane applications respect independently paid channel-specific wards',ctx=>{
 function encounter(profile){let s=projected(2);s.soulLaws.sc=withSoulRefinement(s.soulLaws.sc);
 s.actors.b={...combatDummy(),attribute:200};
 const l=withArcaneRefinement(candidateArcaneLaw(3)),spells={
  'spark-1':{law:'ac',name:'Spark lance',components:['flame','lance'],seconds:2},
  'spark-2':{law:'ac',name:'Focused spark',components:['flame','lance','focus'],seconds:2}
 };
 registerArcane(s,{arcaneLaws:{ac:l},arcaneSpells:spells,arcaneEnroll:{b:{law:'ac',talent:{group:'magic',disciplines:['arcane'],profile}}}});
 function train(kind,extra={}){
  s.targets.arcTraining={location:'yard',progress:0,arcane:{law:'ac',kind,seconds:2,dc:1,...extra}};
  const r=resolve(s,{...q(s,'arcTraining','cultivate-arcane'),actorId:'b'},'defender');
  assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);s=r.state;validate(s);
 }
 function refill(){for(let i=0;s.actors.b.mana<arcaneView(s,'b').arcane.capacity;i++){assert.ok(i<100);train('circulate',{effort:100});}}
 train('ignite');
 for(let i=1;i<=2;i++){
  refill();
  for(const k of spells['spark-'+i].components)if(!s.arcane.b.study[k])train('study-principle',{subject:k,effort:100});
  for(const kind of ['weave-spell','practice-spell','prove-spell'])train(kind,{subject:'spark-'+i,...(kind==='practice-spell'?{effort:100}:{})});
  for(const family of ['channel','node','junction','affinity','formation'])train('open-structure',{subject:family+'-'+i});
  train('advance-circle',{subject:i});
 }
 refill();train('form-mana-barrier');
 s=fill(s);
 if(s.souls.a.manifestations.projection.until-s.time<10)s=step(s,'project-soul');
 s.targets.soulWard=t('raise-soul-ward',{su:10,seconds:2});
 s=step(s,'soulWard');
 s.targets.spiritStrike={...structuredClone(s.targets['use-projection']),progress:0,combat:{kind:'strike',opponent:'b',damage:3,damageKind:'spiritual',scaling:'native',repeatable:true}};
 s.targets.arcStrike={location:'yard',progress:0,context:{actorId:'b',description:'Paid Arcane application',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},arcaneUse:{spell:'spark-1',application:'heat'},combat:{kind:'strike',opponent:'a',damage:3,damageKind:'magical',scaling:'native',repeatable:true}};
 validate(s);
 // Separate matched-time scenarios isolate delivery, not an invented common rank.
 const spiritual=structuredClone(s);spiritual.actors.a.attribute=200;spiritual.actors.b.attribute=10;
 const sr=act(spiritual,'spiritStrike','attempt');assert.equal(sr.result.status,'committed',JSON.stringify(sr.result));assert.equal(sr.result.success,true);validate(sr.state);
 assert.equal(sr.result.combat.offense.system,'soul');assert.ok(sr.result.combat.damage>0);
 assert.equal(sr.state.souls.a.su,spiritual.souls.a.su-3);assert.equal(sr.state.actors.b.mana,spiritual.actors.b.mana);
 assert.deepEqual(sr.state.arcane.b.barrier,spiritual.arcane.b.barrier);
 const magical=structuredClone(s);magical.actors.a.attribute=10;magical.actors.b.attribute=200;
 const ar=resolve(magical,{...q(magical,'arcStrike','attempt'),actorId:'b'},'defender');assert.equal(ar.result.status,'committed',JSON.stringify(ar.result));assert.equal(ar.result.success,true);validate(ar.state);
 assert.equal(ar.result.combat.offense.system,'arcane');assert.ok(ar.result.combat.damage>0);
 assert.ok(ar.state.actors.b.mana<magical.actors.b.mana);assert.equal(ar.state.souls.a.su,magical.souls.a.su);
 assert.deepEqual(ar.state.souls.a.ward,magical.souls.a.ward);
 for(const r of [sr,ar]){const x=r.result.combat.impact;assert.equal(x.output,x.guardAndCover+x.nativeAbsorbed+x.delivered);}
 // Both distinct native paths were independently earned above. Establish
 // an observed local threat, then commit equal-time reciprocal contacts.
 for(const orientation of ['soul-first','arcane-first','ordinary-reply']){
  let tie=structuredClone(s);
  const player=orientation==='arcane-first'?'b':'a',opponent=player==='a'?'b':'a';
  tie.actors[player].controller='player';tie.actors[opponent].controller='world';
  tie.actors.a.combatCoordinates={location:'yard',x:0,y:0};tie.actors.b.combatCoordinates={location:'yard',x:1,y:0};
  tie.actors.a.attribute=100;tie.actors.b.attribute=100;
  const primary=player==='a'?'spiritStrike':'arcStrike',reply=player==='a'?'arcStrike':'spiritStrike';
  tie.targets.probe={location:'yard',progress:0,context:{actorId:player,description:'Observed local contact',dc:1,cost:1,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent,damage:1,damageKind:'kinetic',repeatable:true}};
  const target=orientation==='ordinary-reply'?'ordinary':reply;
  if(orientation==='ordinary-reply'){
   // Isolate a mortal opponent on the same location; never remove a
   // trained actor's native proof or alter its earned progression.
   tie.actors.c={...combatDummy(),controller:'world',attribute:100,combatCoordinates:{location:'yard',x:1,y:0}};
   tie.actors.b.controller='defender';tie.targets.probe.combat.opponent='c';tie.targets[primary].combat.opponent='c';
   tie.targets.ordinary={location:'yard',progress:0,context:{actorId:'c',description:'Ordinary response',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:1,damageKind:'kinetic',repeatable:true}};
  }
  const defender=orientation==='ordinary-reply'?'c':opponent;
  tie.actors[defender].agency={personality:{ambition:80,diligence:60,caution:20,compassion:20,sociability:10},relationships:{},goals:[{id:'reply',intent:'attempt',targetId:target,motive:'survival',priority:100,repeat:true,done:false}],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true};
  const probe=resolve(tie,{...q(tie,'probe','attempt'),actorId:player},'player');assert.equal(probe.result.status,'committed',JSON.stringify(probe.result));tie=probe.state;validate(tie);
  const request={...q(tie,primary,'attempt'),actorId:player},out=resolveEncounter(tie,request,'player'),after=out.state;
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));validate(after);
  assert.equal(out.result.combat.exchange?.simultaneous,true,JSON.stringify({orientation,result:out.result}));
  assert.equal(after.time,tie.time+2);assert.equal(out.result.combat.exchange.reaction.at,tie.time+2);
  assert.equal(out.result.combat.interrupted,undefined);
  assert.equal(after.souls.a.su,tie.souls.a.su-3);
  if(orientation!=='ordinary-reply')assert.ok(after.actors.b.mana<tie.actors.b.mana);
  else assert.equal(after.actors.c.mana,tie.actors.c.mana-1);
  assert.deepEqual(after.arcane.b.barrier,tie.arcane.b.barrier);
  assert.deepEqual(after.souls.a.ward,tie.souls.a.ward);
  assert.deepEqual(resolveEncounter(after,request,'player'),{state:after,result:out.result});
 }
 return {profile,arcaneCircle:magical.arcane.b.circle,soulTransformation:spiritual.souls.a.proofs.length,arcaneMana:-ar.result.manaDelta,arcaneDamage:ar.result.combat.damage,soulUnits:spiritual.souls.a.su-sr.state.souls.a.su,soulDamage:sr.result.combat.damage};
 }
 const results=['F','B','SS'].map(encounter);assert.ok(results.every(x=>x.arcaneCircle===2&&x.soulTransformation===9));assert.ok(results[0].arcaneMana>=results[1].arcaneMana&&results[1].arcaneMana>=results[2].arcaneMana);ctx.diagnostic('Actual native cross-discipline delivery '+JSON.stringify(results));
});

test('contextual conventional soul openings resolve once through the ordinary gameplay host',async()=>{
 const {executeGameplay,inspectProgression}=await import('./gameplay.mjs');
 let s=setup('F',false,2,null,true);s=step(s,'awaken');s=step(s,'fill');
 // The test uses the same conventional law as the continental curriculum;
 // a second training location supplies an ordinary opening template.
 s.soulLaws['foundation-soul']=s.soulLaws.sc;
 s.souls.a.law='foundation-soul';
 for(const t of Object.values(s.targets))if(t.soul?.law==='sc')t.soul.law='foundation-soul';else if(t.soulAccess?.law==='sc')t.soulAccess.law='foundation-soul';else if(t.soulInsight?.law==='sc')t.soulInsight.law='foundation-soul';
 // Keep sc registered for any unrelated fixture-specific references.
 const remote=gm(s,{targets:{'remote-facet-7':{location:'other-yard',progress:0,soul:{law:'foundation-soul',kind:'open-structure',seconds:120,cost:0,dc:8,su:1,subject:'facet-7'}}}});
 assert.equal(remote.result.status,'committed',JSON.stringify(remote.result));s=remote.state;
 const old=JSON.stringify(s),options=nativeProgressionOptions(s,'a','player'),option=options.find(x=>x.source==='contextual'&&x.subject==='facet-7');
 assert.ok(option);assert.equal(JSON.stringify(s),old);
 let providerRevision='0',writes=0;
 const provider={read:async()=>({text:JSON.stringify(s),revision:providerRevision}),replace:async(revision,before,after)=>{assert.equal(revision,providerRevision);assert.equal(before,JSON.stringify(s));s=JSON.parse(after);validate(s);providerRevision=String(++writes);}};
 const snapshot=await provider.read(),projection=inspectProgression(snapshot,s.campaignId,'player','a');assert.ok(projection.options.some(x=>x.targetId===option.targetId));assert.throws(()=>inspectProgression(snapshot,s.campaignId,'other','a'),/unauthorized/);
 const request={...q(s,option.targetId,option.intent),requestId:'contextual-soul-opening'};
 const rejected=await executeGameplay(provider,{...request,targetId:'native-training-forged'},'player',{worldTurns:0});assert.equal(rejected.status,'rejected');assert.equal(writes,0);
 const rev=s.revision,su=s.souls.a.su,result=await executeGameplay(provider,request,'player',{worldTurns:0});
 assert.equal(result.status,'committed');assert.equal(result.success,true);assert.equal(s.revision,rev+1);assert.equal(s.souls.a.su,su-1);assert.ok(s.souls.a.open.includes('facet-7'));
 assert.deepEqual(await executeGameplay(provider,request,'player',{worldTurns:0}),result);assert.equal(writes,1);
 assert.ok(!nativeProgressionOptions(s,'a','player').some(x=>x.targetId===option.targetId));
});

test('expressed Soul gift becomes a contextual personal action without duplicating a source or granting essence',()=>{
 let s=perception(identitySetup(['heaven-devouring-core']));s=step(s,'gather');
 const options=()=>nativeProgressionOptions(s,'a','player').filter(x=>x.kind==='devour-essence');
 assert.deepEqual(options(),[]);
 s=step(s,'awaken-heaven-devouring-core');
 const before=JSON.stringify(s),choice=options().find(x=>x.source==='contextual');assert.ok(choice);assert.equal(JSON.stringify(s),before);
 const v=sv(s).su,essence=sv(s).essence,cap=sv(s).capacity;
 const request=q(s,choice.targetId,choice.intent),result=resolve(s,request,'player');
 assert.equal(result.result.status,'committed',JSON.stringify(result.result));assert.equal(result.result.success,true);s=result.state;
 assert.equal(sv(s).su,Math.min(cap,v+30));assert.equal(sv(s).essence,essence-5);assert.equal(rank(s),2);
 assert.deepEqual(resolve(s,request,'player'),result);validate(s);
});

test('motivated independent Soul practitioner considers its expressed gift through ordinary NPC selection',()=>{
 let s=perception(identitySetup(['heaven-devouring-core']));s=step(step(s,'gather'),'awaken-heaven-devouring-core');
 const a=s.actors.a;
 a.controller='world';a.agency={personality:{ambition:80,diligence:80,caution:80,compassion:40,sociability:40},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted',routine:{interval:10,nextAt:s.time}};
 validate(s);
 const before=JSON.stringify(s),request=nextNpcTurn(s,'world');assert.ok(request);assert.equal(JSON.stringify(s),before);
 const essence=s.souls.a.essence,su=s.souls.a.su,r=resolve(s,request,'world');
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);
 assert.equal(r.state.targets[r.result.npcAction.targetId].soul.kind,'devour-essence');
 assert.equal(r.state.souls.a.essence,essence-5);assert.ok(r.state.souls.a.su>su);
 assert.equal(r.state.actors.a.agency.routine.nextAt,r.state.time+10);assert.equal(r.state.revision,s.revision+1);
 assert.deepEqual(resolve(r.state,request,'world'),r);validate(r.state);
 const reluctant=structuredClone(s);reluctant.actors.a.agency.personality.ambition=10;reluctant.actors.a.agency.personality.diligence=10;
 const opening=JSON.stringify(reluctant);assert.equal(nextNpcTurn(reluctant,'world'),null);
 assert.equal(JSON.stringify(reluctant),opening);assert.equal(reluctant.souls.a.essence,essence);validate(reluctant);
 // Caution alone must not compel peaceful consumption of a finite gift.
 // The same practitioner can later choose it when its growth motive changes.
 reluctant.actors.a.agency.personality.ambition=90;reluctant.actors.a.agency.personality.diligence=80;
 const chosen=nextNpcTurn(reluctant,'world');assert.ok(chosen);
 const voluntary=resolve(reluctant,chosen,'world');assert.equal(voluntary.result.status,'committed');
 assert.equal(voluntary.state.targets[voluntary.result.npcAction.targetId].soul.kind,'devour-essence');
 assert.equal(voluntary.state.souls.a.essence,essence-5);validate(voluntary.state);
});

test('a paid Soul manifestation need only remain active until the original contact instant after an earlier response',async()=>{
 // Historical contact timing with the original manifestation law.
 let s=projected();s.actors.a.attribute=100;s.actors.a.combatCoordinates={location:'yard',x:0,y:0};
 s.actors.b={...combatDummy(),controller:'world',combatCoordinates:{location:'yard',x:5,y:0},agency:{personality:{ambition:20,diligence:60,caution:90,compassion:20,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},combatTactics:true}};
 const target=(actorId,combat,seconds)=>({location:'yard',progress:0,context:{actorId,description:'Local spiritual exchange',cost:1,seconds,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{...combat,repeatable:true}});
 s.targets.probe=target('a',{kind:'strike',opponent:'b',damage:1,damageKind:'magical',reach:30},1);
 s.targets.response=target('b',{kind:'guard',mode:'brace'},2);
 s.targets.strike={...structuredClone(s.targets['use-projection']),context:{...s.targets['use-projection'].context,seconds:4},combat:{kind:'strike',opponent:'b',damage:10,damageKind:'spiritual',scaling:'native',repeatable:true,reach:30}};
 s=step(s,'probe','attempt');
 // Direct use needs only a disclosed opponent and earned active presence,
 // not the previously authored spiritual combat template.
 const {inspectCombatComposition}=await import('./engine.mjs');const free=structuredClone(s);delete free.targets.strike;free.actors.a.attribute=1000;
 const attack={soulCast:{form:'projection',opponent:'b',tempo:'quick',investment:1}},ward={soulCast:{form:'projection',investment:1}},inspect=(state,choice)=>inspectCombatComposition(state,'a','player',choice);
 const cp=inspect(free,attack),wp=inspect(free,ward);assert.equal(cp.ready,true,JSON.stringify(cp));assert.equal(wp.ready,true,JSON.stringify(wp));assert.equal(inspect(free,{soulCast:{...attack.soulCast,form:'primordial'}}).ready,false);assert.equal(inspect(free,{soulCast:{...attack.soulCast,opponent:'unknown'}}).ready,false);
 const empty=structuredClone(free);empty.souls.a.su=0;assert.equal(inspect(empty,attack).reason,'soul-units');const expired=structuredClone(free);expired.time=expired.souls.a.manifestations.projection.until;assert.equal(inspect(expired,attack).reason,'soul-presence-inactive');assert.equal(inspect(expired,ward).ready,false);
 const directReq={...q(free,cp.targetId,'attempt'),inputs:cp.inputs},direct=resolve(free,directReq,'player');assert.equal(direct.result.status,'committed',JSON.stringify(direct.result));assert.equal(direct.result.success,true,JSON.stringify(direct.result));assert.equal(direct.result.soulUse.suDelta,-cp.expenditure.find(x=>x.resource==='SU').amount);assert.equal(direct.result.combat.opponent,'b');assert.equal(rank(direct.state),9);validate(direct.state);assert.deepEqual(resolve(direct.state,directReq,'player'),direct);
 const wardReq={...q(free,wp.targetId,'attempt'),inputs:wp.inputs},guard=resolve(free,wardReq,'player');assert.equal(guard.result.status,'committed',JSON.stringify(guard.result));assert.equal(guard.result.success,true);assert.equal(guard.state.actors.a.combatGuard.counter.system,'soul');assert.equal(guard.state.actors.a.combatGuard.counter.against,'spiritual');assert.equal(guard.result.soulUse.suDelta,-wp.expenditure.find(x=>x.resource==='SU').amount);validate(guard.state);assert.deepEqual(resolve(guard.state,wardReq,'player'),guard);
 // Existing activation remains authoritative. Position the disposable
 // scenario near its expiry, exactly at the planned contact boundary.
 s.time=s.souls.a.manifestations.projection.until-4;validate(s);
 const req=q(s,'strike','attempt'),ordinary=resolve(s,req,'player');assert.equal(ordinary.result.status,'committed');assert.ok(ordinary.result.success);
 const out=resolveEncounter(s,req,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));
 const n=decode(JSON.stringify(out.state),s.campaignId);validate(n);const receipt=n.history[req.requestId].result;
 assert.equal(receipt.combat.exchange.reaction.kind,'guard');assert.equal(receipt.combat.exchange.reaction.at,s.time+2);
 assert.equal(receipt.combat.contact.at,s.time+4);assert.equal(n.time,s.souls.a.manifestations.projection.until);
 assert.equal(receipt.combat.interrupted,undefined);assert.equal(receipt.success,true);assert.equal(receipt.soulUse.suDelta,ordinary.result.soulUse.suDelta);
 assert.equal(n.souls.a.su,s.souls.a.su+receipt.soulUse.suDelta);
 // The reaction occupies the first two seconds of the four-second contact window.
 assert.equal(receipt.elapsed,2);assert.equal(n.time-s.time,4);assert.equal(receipt.combat.contact.at-receipt.combat.exchange.reaction.at,receipt.elapsed);
 assert.deepEqual(resolveEncounter(n,req,'player'),{state:n,result:receipt});assert.throws(()=>decodeCurrent(JSON.stringify(n),n.campaignId),/legacy-embodiment/);
});

test('a personally demonstrated Soul perception method routes additional facets and pays actual SU to read another known echo',async()=>{
 const {inspectSoulDesign,inspectSoulApplication}=await import('./gameplay.mjs');
 let s=fill(fortified(setup('F',false,2,null,true)));
 const reveal=resolve(s,{requestId:'observe-method',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-echo']}},'gm');assert.equal(reveal.result.status,'committed');s=reveal.state;
 const design={name:'Twin Facet Reading',template:'analyse',facets:['facet-3','facet-4']},inspect=x=>inspectSoulDesign({text:JSON.stringify(s)},s.campaignId,'player','a',x);
 assert.equal(inspect(design).ready,false);s=step(s,'analyse','attempt');s=fill(s);
 assert.equal(inspect({...design,facets:['facet-3','facet-5']}).ready,false);
 assert.equal(inspect({...design,facets:['facet-3','facet-3']}).ready,false);
 const before=JSON.stringify(s),p=inspect(design);assert.ok(p.ready);assert.equal(p.suCost,5);assert.equal(p.seconds,8);assert.equal(JSON.stringify(s),before);
 const request={...q(s,p.targetId,p.intent),inputs:p.inputs},reserve=s.souls.a.su,out=resolve(s,request,'player');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(out.result.soulUse.suDelta,-5);s=out.state;validate(s);
 assert.equal(s.souls.a.su,reserve-5);assert.equal(rank(s),3);assert.ok(s.actors.a.knowledge.includes('fact-'+p.methodId+'-proven'));assert.deepEqual(resolve(s,request,'player'),out);assert.equal(inspect({...design,name:'Renamed method'}).ready,false);
 const registered=gm(s,{entities:{'second-echo':{kind:'phenomenon',name:'Second echo',summary:'Another lingering presence.',links:[]}},facts:{'fact-second-origin':{entityId:'second-echo',text:'The second echo came from a seal.',kind:'fact',discovery:'resolved'}},targets:{'read-second':{location:'yard',progress:0,context:{actorId:'a',description:'Read another observed echo',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:['fact-echo'],successFacts:['fact-second-origin']},soulAccess:{law:'sc',minimum:2,su:3}}}});
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=fill(registered.state);
 const application=(id,state=s)=>inspectSoulApplication({text:JSON.stringify(state)},state.campaignId,'player','a','read-second',id);
 assert.equal(application('unknown').ready,false);const unproven=structuredClone(s);unproven.actors.a.knowledge=unproven.actors.a.knowledge.filter(k=>k!=='fact-'+p.methodId+'-proven');assert.equal(application(p.methodId,unproven).ready,false);
 const app=application(p.methodId);assert.ok(app.ready);assert.equal(app.suCost,5);const old=s.souls.a.su,req={...q(s,app.targetId,app.intent),inputs:app.inputs},read=resolve(s,req,'player');
 assert.equal(read.result.status,'committed',JSON.stringify(read.result));assert.equal(read.result.success,true);assert.equal(read.state.souls.a.su,old-5);assert.deepEqual(read.result.discovery.learned,['fact-second-origin']);assert.equal(read.state.targets['read-second'].context.uses,0);assert.equal(read.state.targets['read-second'].soulAccess.focus,undefined);assert.deepEqual(resolve(read.state,req,'player'),read);validate(read.state);
});

test('a shared Soul method requires an independently earned demonstration before another practitioner can apply it',async()=>{
 const {inspectSoulDesign,inspectSoulApplication,inspectSoulLearning,inspectShareFormula,inspectOfferedFormulas}=await import('./gameplay.mjs');
 let s=fill(fortified(setup('F',false,2,null,true)));
 const reveal=(a,facts)=>{const o=resolve(s,{requestId:'learn-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:a,facts}},'gm');assert.equal(o.result.status,'committed');s=o.state;};
 reveal('a',['fact-echo']);s=step(s,'analyse','attempt');s=fill(s);
 const p=inspectSoulDesign({text:JSON.stringify(s)},s.campaignId,'player','a',{name:'Twin Facet Reading',template:'analyse',facets:['facet-3','facet-4']});assert.ok(p.ready);
 const devised=resolve(s,{...q(s,p.targetId,p.intent),inputs:p.inputs},'player');assert.equal(devised.result.success,true);s=devised.state;
 const id=p.methodId,manual='fact-'+id,proof=manual+'-proven';
 const observation=(description,fact)=>({location:'yard',progress:0,context:{actorId:'b',description,dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:['fact-echo'],successFacts:[fact]},soulAccess:{law:'sc',minimum:2,su:3}});
 // A disposable second player-owned actor is part of the test fixture,
 // not an NPC created via the GM registration API. Native enrollment and
 // all later anatomy and learning are still resolved normally.
 s.actors.b={controller:'player',location:'yard',mana:100,attribute:50,proficiency:2,knowledge:[],living:ordinaryHuman('Disciple')};
 validate(s);
 const registered=gm(s,{soulEnroll:{b:{law:'sc',talent:{group:'spirit',disciplines:['soul'],profile:'F'}}},facts:{'fact-other-echo':{entityId:'echo',kind:'fact',discovery:'resolved',text:'Another echo is understood.'}},targets:{'b-observe':observation('Read the observed echo','fact-origin'),'b-apply':observation('Read another echo','fact-other-echo')}});
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;
 const snap=()=>({text:JSON.stringify(s)}),offer=inspectShareFormula(snap(),s.campaignId,'player','a',{method:id,recipient:'b'});assert.ok(offer.ready);
 const offered=resolve(s,{...q(s,offer.targetId,offer.intent),inputs:offer.inputs},'player');assert.equal(offered.result.success,true);s=offered.state;assert.ok(!s.actors.b.knowledge.includes(manual));
 const b=(targetId,intent='cultivate-soul',inputs)=>{const out=resolve(s,{...q(s,targetId,intent),actorId:'b',...(inputs?{inputs}:{})},'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);s=out.state;validate(s);return out.result;};
 const reads=inspectOfferedFormulas(snap(),s.campaignId,'player','b');assert.equal(reads.length,1);b(reads[0].targetId,'attempt');
 assert.ok(s.actors.b.knowledge.includes(manual));assert.ok(!s.actors.b.knowledge.includes(proof));assert.equal(s.souls.b.proofs.length,0);
 const study=()=>inspectSoulLearning(snap(),s.campaignId,'player','b',{method:id,template:'b-observe'}),app=()=>inspectSoulApplication(snap(),s.campaignId,'player','b','b-apply',id);
 assert.equal(study().ready,false);assert.equal(app().ready,false);
 for(const k of ['awaken','fill','facet-1','facet-2','perception','perceive','facet-3','facet-4','fortify','fill'])b(k);
 reveal('b',['fact-echo']);b('b-observe','attempt');b('fill');assert.equal(app().ready,false);
 const lesson=study();assert.ok(lesson.ready);const before=s.souls.b.su;assert.equal(b(lesson.targetId,lesson.intent,lesson.inputs).soulUse.suDelta,-lesson.suCost);
 assert.equal(s.souls.b.su,before-lesson.suCost);assert.ok(s.actors.b.knowledge.includes(proof));assert.equal(study().ready,false);
 const application=app();assert.ok(application.ready);b(application.targetId,application.intent,application.inputs);assert.ok(s.actors.b.knowledge.includes('fact-other-echo'));assert.equal(s.souls.b.proofs.length,3);assert.equal(s.targets['b-apply'].context.uses,0);
});

for(const quiet of [false,true])test('an independent Soul cultivator originates and proves a focus method from earned observation and anatomy'+(quiet?' (low ambition and diligence)':''),()=>{
 let s=fill(fortified());
 const reveal=resolve(s,{requestId:'observe-npc-method',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-echo']}},'gm');assert.equal(reveal.result.status,'committed');s=fill(step(reveal.state,'analyse','attempt'));
 s.actors.a.controller='world';s.actors.a.agency={personality:{ambition:quiet?15:90,diligence:quiet?35:80,caution:20,compassion:40,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'};
 const before=s.souls.a.su,time=s.time,o=resolve(s,q(s,'a','npc-turn'),'world');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true);s=o.state;
 const id=Object.keys(s.world.entities).find(k=>k.startsWith('original-soul-'));assert.ok(id);assert.ok(s.actors.a.knowledge.includes('fact-'+id+'-proven'));assert.equal(s.souls.a.su,before-5);assert.equal(s.time,time+8);assert.equal(s.souls.a.proofs.length,3);validate(s);
});


test('earned incarnated consciousness funds physical precision without increasing permanent bodily strength',async()=>{
 const {embodiedCapability}=await import('./native-durability.mjs');
 let s=incarnated();s.embodiedAscension=true;Object.assign(s.actors.a.living.health,{stamina:100,maxStamina:100});s.actors.a.attribute=80;s.actors.b=combatDummy();
 const target={...structuredClone(s.targets['use-incarnation']),combat:{kind:'strike',opponent:'b',damage:10,damageKind:'kinetic',reinforcement:true,repeatable:true}};
 s.targets.precise=target;s.targets.plain={location:'yard',progress:0,context:{...target.context,cost:1},combat:{kind:'strike',opponent:'b',damage:10,damageKind:'kinetic',repeatable:true}};
 validate(s);const body=embodiedCapability(s,'a'),before=s.souls.a.su,plain=act(s,'plain','attempt'),req=q(s,'precise','attempt'),out=resolve(s,req,'player');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(out.result.combat.reinforcement.system,'soul');assert.ok(out.result.combat.reinforcement.addedReflexes>0);assert.equal(out.result.dc,Math.max(1,plain.result.dc-out.result.combat.reinforcement.addedReflexes));assert.equal(out.state.souls.a.su,before-out.result.combat.reinforcement.suCost);assert.equal(out.result.combat.damage,plain.result.combat.damage);assert.deepEqual(embodiedCapability(out.state,'a'),body);validate(out.state);assert.deepEqual(resolve(out.state,req,'player'),out);
 const {inspectCombatComposition}=await import('./engine.mjs');
 const composition={unarmed:{opponent:'b',tempo:'quick',nativeApplication:'use-incarnation'}};
 const inspect=(state,spec=composition)=>inspectCombatComposition(state,'a','player',spec);
 const snapshot=JSON.stringify(s),preview=inspect(s);assert.equal(preview.ready,true,JSON.stringify(preview));assert.equal(JSON.stringify(s),snapshot);
 assert.equal(inspect(s,{unarmed:{...composition.unarmed,nativeApplication:'plain'}}).ready,false);
 assert.equal(inspect(s,{unarmed:{...composition.unarmed,forceCap:1}}).ready,false);
 const composedRequest={...q(s,preview.targetId,'attempt'),inputs:preview.inputs},composed=resolve(s,composedRequest,'player');
 assert.equal(composed.result.status,'committed',JSON.stringify(composed.result));assert.equal(composed.result.combat.reinforcement.system,'soul');
 assert.ok(composed.result.combat.reinforcement.addedReflexes>0);assert.equal(composed.state.souls.a.su,before-composed.result.combat.reinforcement.suCost);
 assert.equal(composed.result.combat.reinforcement.addedForce,undefined);assert.deepEqual(embodiedCapability(composed.state,'a'),body);
 assert.deepEqual(composed.state.targets['use-incarnation'],s.targets['use-incarnation']);validate(composed.state);assert.deepEqual(resolve(composed.state,composedRequest,'player'),composed);
 const empty=structuredClone(s);empty.souls.a.su=0;assert.equal(act(empty,'precise','attempt').result.reason,'soul-units');assert.equal(inspect(empty).ready,false);
 const expired=structuredClone(s);expired.time=expired.souls.a.manifestations.incarnation.until;assert.equal(act(expired,'precise','attempt').result.reason,'soul-presence-inactive');assert.equal(inspect(expired).ready,false);
 // No authored reply exists for this independent practitioner. The actual
 // incoming contact discloses the assailant; no player specifies its response.
 let npc=fill(structuredClone(s));delete npc.targets.precise;delete npc.targets.plain;
 npc.actors.a.controller='world';npc.actors.a.agency={personality:{ambition:100,diligence:80,caution:0,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',combatTactics:true,routine:{interval:1,nextAt:0}};
 npc.targets.probe={location:'yard',progress:0,context:{actorId:'b',description:'Opening contact',dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:1,damageKind:'kinetic',repeatable:true}};
 validate(npc);
 const incoming=resolve(npc,{...q(npc,'probe','attempt'),actorId:'b'},'defender');assert.equal(incoming.result.status,'committed',JSON.stringify(incoming.result));npc=incoming.state;
 const beforeNpc=JSON.stringify(npc),turn=nextNpcTurn(npc,'world');assert.equal(turn?.actorId,'a');assert.equal(JSON.stringify(npc),beforeNpc);
 const response=resolve(npc,turn,'world');assert.equal(response.result.status,'committed',JSON.stringify(response.result));
 assert.equal(response.result.combat.kind,'strike');assert.equal(response.result.combat.opponent,'b');assert.equal(response.result.combat.reinforcement?.system,'soul',JSON.stringify(response.result));
 assert.equal(response.state.souls.a.su,npc.souls.a.su-response.result.combat.reinforcement.suCost);assert.deepEqual(response.state.targets['use-incarnation'],npc.targets['use-incarnation']);validate(response.state);assert.deepEqual(resolve(response.state,turn,'world'),response);
 const exhausted=structuredClone(npc);exhausted.souls.a.su=0;
 // The later native recovery integration permits a locally available
 // meditation before retaliation. It must spend real time and restore
 // actual SU, rather than executing an unfunded reinforcement.
 const recoveryRequest=nextNpcTurn(exhausted,'world'),recovery=resolve(exhausted,recoveryRequest,'world');
 assert.equal(recovery.result.status,'committed',JSON.stringify(recovery.result));assert.equal(recovery.result.npcAction.targetId,'fill');assert.ok(recovery.state.souls.a.su>0);assert.equal(recovery.state.time,exhausted.time+exhausted.targets.fill.soul.seconds);assert.equal(recovery.result.combat,undefined);validate(recovery.state);assert.deepEqual(resolve(recovery.state,recoveryRequest,'world'),recovery);
 // Without a local recovery route, the independently selected fallback
 // is still an ordinary, genuinely funded physical strike.
 const isolated=structuredClone(exhausted);delete isolated.targets.fill;
 const mundane=resolve(isolated,nextNpcTurn(isolated,'world'),'world');assert.equal(mundane.result.status,'committed',JSON.stringify(mundane.result));
 // Personal meditation now travels with its attained owner. If the
 // practitioner instead chooses ordinary contact, it must not spend SU.
 if(mundane.result.combat){assert.equal(mundane.result.combat.kind,'strike');assert.equal(mundane.result.combat.reinforcement,undefined);assert.equal(mundane.state.souls.a.su,0);}
 else{assert.equal(mundane.result.soulCultivation.kind,'meditate');assert.ok(mundane.state.souls.a.su>0);assert.ok(mundane.state.time>isolated.time);}
 validate(mundane.state);

});


test('earned Soul perception distinguishes spiritual preparation from visual cover and chooses a funded earlier response',()=>{
 // Two disposable specimens branch a real earned projection opening, not
 // fabricated anatomy or a second campaign progression record.
 let s=projected(2);s.soulLaws.sc=withSoulRefinement(s.soulLaws.sc);s.embodiedAscension=true;
 s=fill(s);
 if(s.souls.a.manifestations.projection.until-s.time<15){
  // Wait through actual study/meditation is unnecessary if the opening
  // already has sufficient duration. Otherwise use its established expiry.
  s.time=s.souls.a.manifestations.projection.until;s=step(s,'project-soul');
 }
 s.actors.a.attribute=200;
 s.actors.a.combatCoordinates={location:'yard',x:0,y:0};
 s.actors.b={...structuredClone(s.actors.a),controller:'world',attribute:100,combatCoordinates:{location:'yard',x:2,y:0}};
 s.actors.b.living.name='Spiritual defender';
 s.souls.b=structuredClone(s.souls.a);
 s.world.entities['local-projector']={kind:'person',name:'Recognised projector',summary:'A known local person.',links:[{kind:'actor',id:'a'}],revision:s.revision};
 s.world.facts['fact-projector']={entityId:'local-projector',text:'The local person is recognised.',kind:'fact',discovery:'narrative',revision:s.revision};
 s.actors.b.knowledge.push('fact-projector');
 s.actors.b.agency={personality:{ambition:0,diligence:20,caution:100,compassion:20,sociability:10},relationships:{},goals:[{id:'counter',intent:'attempt',targetId:'spirit-counter',motive:'survival',priority:90,repeat:true,done:false},{id:'brace',intent:'attempt',targetId:'brace',motive:'survival',priority:30,repeat:true,done:false}],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true};
 const context=(actorId,seconds,cost)=>({actorId,description:'Local spiritual exchange',dc:1,cost,seconds,uses:1,requiresKnowledge:[],successFacts:[]});
 s.targets.shelter={location:'yard',progress:0,context:context('a',1,1),combat:{kind:'position',mode:'sheltered'}};
 s.targets.project={location:'yard',progress:0,context:context('a',5,0),soulAccess:{law:'sc',minimum:9,su:3,form:'projection'},combat:{kind:'strike',opponent:'b',damage:3,damageKind:'spiritual',scaling:'native',repeatable:true,reach:30}};
 s.targets['spirit-counter']={location:'yard',progress:0,context:context('b',2,0),soulAccess:{law:'sc',minimum:9,su:3,form:'projection'},combat:{kind:'guard',mode:'counter',against:'spiritual',scaling:'native',repeatable:true}};
 s.targets.brace={location:'yard',progress:0,context:context('b',1,3),combat:{kind:'guard',mode:'brace',repeatable:true}};
 // Test an independently paid ward and reciprocal projection from the
 // same attained opening before establishing ordinary physical cover.
 {
  let n=structuredClone(s);
  n.targets.ward=t('raise-soul-ward',{su:10,seconds:1});n=step(n,'ward');
  n.targets.probe={location:'yard',progress:0,context:context('a',1,1),combat:{kind:'strike',opponent:'b',damage:1,damageKind:'magical',repeatable:true}};
  n=step(n,'probe','attempt');
  // A stronger actually funded release is needed to penetrate the
  // new passive spiritual anatomy and exercise committed-SU arbitration.
  n.targets.reply={location:'yard',progress:0,context:context('b',5,0),soulAccess:{law:'sc',minimum:9,su:30,form:'projection'},combat:{kind:'strike',opponent:'a',damage:3,damageKind:'spiritual',scaling:'native',repeatable:true,reach:30}};
  n.actors.b.attribute=400;
  n.actors.b.agency.goals=[{id:'reply',intent:'attempt',targetId:'reply',motive:'survival',priority:100,repeat:true,done:false}];
  n.souls.a.su=5;
  const request=q(n,'project','attempt'),out=resolveEncounter(n,request,'player'),after=out.state;
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));validate(after);
  const exchange=out.result.combat.exchange;
  assert.equal(exchange?.simultaneous,true,JSON.stringify(out.result));assert.equal(exchange.reaction.hit,true);
  assert.equal(exchange.reaction.ownSoulDelta,-2);assert.equal(out.result.soulUse.suDelta,-3);
  assert.equal(after.souls.a.su,0);assert.equal(after.souls.b.su,n.souls.b.su-30);
  assert.equal(after.time,n.time+5);assert.deepEqual(resolveEncounter(after,request,'player'),{state:after,result:out.result});
 }
 s=step(s,'shelter','attempt');
 s.targets.veil={location:'yard',progress:0,context:context('a',2,0),soulAccess:{law:'sc',minimum:9,su:3,form:'projection'},combat:{kind:'position',mode:'soul-veiled',repeatable:true}};
 // A paid veil attenuates only this preparation's spiritual signature.
 // At six metres the unmasked projection is detectable; the same
 // observer cannot recognize the masked preparation from that distance.
 const distant=structuredClone(s);distant.actors.b.combatCoordinates.x=6;
 const open=resolveEncounter(distant,q(distant,'project','attempt'),'player');assert.equal(open.result.combat.exchange?.reaction.mode,'counter');
 const reserve=distant.souls.a.su,veiled=step(distant,'veil','attempt');
 assert.equal(veiled.souls.a.su,reserve-3);assert.equal(view(veiled,'a','player').combatPosition.mode,'soul-veiled');
 const masked=resolveEncounter(veiled,q(veiled,'project','attempt'),'player');assert.equal(masked.result.status,'committed',JSON.stringify(masked.result));assert.equal(masked.result.combat.exchange,undefined);validate(masked.state);
 const close=structuredClone(veiled);close.actors.b.combatCoordinates.x=2;
 const penetrated=resolveEncounter(close,q(close,'project','attempt'),'player');assert.equal(penetrated.result.combat.exchange?.reaction.mode,'counter');validate(penetrated.state);
 const expired=structuredClone(veiled);expired.time=expired.souls.a.manifestations.projection.until;assert.equal(view(expired,'a','player').combatPosition,undefined);
 const renewed=step(step(expired,'project-soul'),'veil','attempt');
 assert.equal(renewed.targets.veil.context.uses,1);assert.equal(renewed.targets.veil.progress,2);assert.equal(view(renewed,'a','player').combatPosition.mode,'soul-veiled');
 assert.notEqual(renewed.actors.a.combatPosition.receipt,veiled.actors.a.combatPosition.receipt);
 assert.deepEqual(decode(JSON.stringify(renewed),renewed.campaignId),renewed);
 const empty=structuredClone(distant);empty.souls.a.su=0;assert.equal(act(empty,'veil','attempt').result.reason,'soul-units');
 // Blindness alone is not a spiritual perception injury.
 s.actors.b.living.health.injuries.push({id:'blind-eye',site:'eye',description:'Obstructed sight',blocks:['sight']});
 validate(s);
 for(const mode of ['unrecognised','perception-blocked','distant']){
  const n=structuredClone(s);
  if(mode==='unrecognised')n.actors.b.knowledge=n.actors.b.knowledge.filter(k=>k!=='fact-projector');
  if(mode==='perception-blocked')n.actors.b.living.health.injuries.push({id:'blocked-perception',site:'soul-anchor',description:'Obstructed spiritual perception',blocks:['perception']});
  if(mode==='distant')n.actors.b.combatCoordinates.x=29;
  const out=resolveEncounter(n,q(n,'project','attempt'),'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));validate(out.state);assert.equal(out.result.combat.exchange,undefined,mode);
 }
 for(const mode of ['funded','depleted','too-slow']){
  const n=structuredClone(s);
  if(mode==='depleted')n.souls.b.su=0;
  if(mode==='too-slow')n.targets['spirit-counter'].context.seconds=6;
  const request=q(n,'project','attempt'),out=resolveEncounter(n,request,'player'),after=out.state;
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));validate(after);
  const reaction=out.result.combat.exchange?.reaction;assert.ok(reaction,JSON.stringify(out.result));
  assert.equal(reaction.kind,'guard');
  // Slowing a particular authored technique does not take away the
  // independently known direct projection interception. It must still
  // finish early, and pay its own actual native cost.
  assert.equal(reaction.mode,mode==='depleted'?'brace':'counter');
  assert.equal(reaction.awareness,undefined);assert.equal(reaction.at,n.time+(mode==='depleted'?1:2));
  assert.equal(after.time,n.time+5);
  if(mode==='too-slow')assert.equal(after.targets['spirit-counter'].progress,n.targets['spirit-counter'].progress);
  const spent=mode==='depleted'?0:mode==='funded'?3:Math.ceil(n.soulLaws.sc.manifestation.costs[0]/2);
  assert.equal(after.souls.b.su,n.souls.b.su-spent);
  assert.equal(after.souls.a.su,n.souls.a.su-3);
  const replay=resolveEncounter(after,request,'player');assert.deepEqual(replay,{state:after,result:out.result});
  assert.deepEqual(decode(JSON.stringify(after),after.campaignId),after);
 }
});

test('individual manufacture may require actual Soul Resonance Formation and originate a paid composite design',async()=>{
 let s=setup('F',false,2,null,true),material={name:'Echo stone',kind:'material',material:{grade:3,rarity:'uncommon',purity:90,condition:100,origin:'Echo',form:'stone',unit:'piece',properties:{resonance:80},traits:[]}};
 const design={inputs:{stone:1},outputs:{focus:1},tools:{},failure:{},creation:{profession:'lapidary',skills:['cutting'],challenge:30,properties:{resonance:['stone']},native:[{system:'soul',subject:'sc',minimum:4,application:'resonance'}]}};
 const r=gm(s,{entities:{'echo-quarry':{kind:'site',name:'Echo Quarry',summary:'A small finite test seam.',links:[]}},professions:{lapidary:{skills:['cutting'],qualifications:[],levels:[{cp:0,title:'Lapidary'}]}},accounts:['a'],items:{stone:material,focus:{name:'Resonance instrument',kind:'tool'}},stocks:{a:{},'echo-quarry':{stone:2}},recipes:{focus:design},targets:{sample:{location:'yard',progress:0,goods:{kind:'gather',item:'stone',vendor:'echo-quarry',quantity:1,price:0,cost:0,seconds:2,dc:0,uses:2}},make:{location:'yard',progress:0,goods:{kind:'craft',recipe:'focus',cost:1,seconds:30,dc:1,uses:2}}}});
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;
 s.actors.a.career={lapidary:{cp:0,skills:['cutting'],qualifications:[],reputation:0,mastery:{cutting:70}}};validate(s);
 s=step(s,'sample','gather');reject(s,'make','creation-native-capability','craft');
 s=resonance(s);assert.equal(rank(s),4);
 const bad=structuredClone(s);bad.souls.a.coherence=0;reject(bad,'make','creation-native-capability','craft');
 s=step(s,'fill');const drained=structuredClone(s);drained.souls.a.su=0;reject(drained,'make','soul-units','craft');
 const request=q(s,'make','craft'),out=resolve(s,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);validate(out.state);
 const x=out.result.inventory.creation;assert.ok(out.result.soulUse.suDelta<0);assert.equal(out.result.manaDelta,-1);assert.deepEqual(x.nativeWork,{receipt:request.requestId,application:'resonance',su:-out.result.soulUse.suDelta});assert.equal(out.state.souls.a.su,s.souls.a.su+out.result.soulUse.suDelta);const forged=structuredClone(out.state);forged.goods.items[x.item].creationRecord.nativeWork.su++;assert.throws(()=>validate(forged),/crafted item provenance/);assert.deepEqual(x.components,{stone:1});assert.ok(x.properties.resonance>0);assert.equal(out.state.goods.stocks.a.stone,undefined);assert.equal(out.state.goods.stocks.a[x.item],1);
 assert.deepEqual(resolve(out.state,request,'player').result,out.result);
 // An original derivative adds a real material property and an independently
 // earned Arcane process, preserving the earlier Soul requirement.
 const {candidateArcaneLaw,registerArcane}=await import('./arcane.mjs');
 const {withArcaneRefinement}=await import('./arcane-refinement.mjs');
 const {inspectPhysicalDesign}=await import('./gameplay.mjs');
 s=out.state;const spell={law:'ac',name:'Flame lance',components:['flame','lance'],seconds:2};
 registerArcane(s,{arcaneLaws:{ac:withArcaneRefinement(candidateArcaneLaw(3))},arcaneSpells:{flame:spell},arcaneEnroll:{a:{law:'ac',talent:{group:'magic',disciplines:['arcane'],profile:'SS'}}}});
 const supply=gm(s,{entities:{'lens-quarry':{kind:'site',name:'Lens seam',summary:'Finite crystal.',links:[]}},items:{lens:{...material,name:'Lens crystal',material:{...material.material,form:'crystal',properties:{light:120}}}},stocks:{'lens-quarry':{lens:1}},targets:{lens:{location:'yard',progress:0,goods:{kind:'gather',item:'lens',vendor:'lens-quarry',quantity:1,price:0,cost:0,seconds:2,dc:0,uses:1}}}});assert.equal(supply.result.status,'committed',JSON.stringify(supply.result));s=supply.state;
 s=step(step(s,'sample','gather'),'lens','gather');
 const spec={workshop:'make',name:'Heated echo lens',material:'lens',property:'light',quantity:1,native:{system:'arcane',subject:'flame',minimum:0,application:'heat'}};
 const inspect=(state,design=spec)=>inspectPhysicalDesign({text:JSON.stringify(state)},state.campaignId,'player','a',design);
 assert.equal(inspect(s).ready,false);
 s.actors.a.mana=s.arcaneLaws.ac.baseCapacity; // bounded ordinary funding within native capacity
 const train=(kind,extra={})=>{s.targets.train={location:'yard',progress:0,arcane:{law:'ac',kind,seconds:2,dc:1,...extra}};s=step(s,'train','cultivate-arcane');};
 train('ignite');for(const subject of spell.components)train('study-principle',{subject,effort:100});for(const kind of ['weave-spell','practice-spell','prove-spell'])train(kind,{subject:'flame',...(kind==='practice-spell'?{effort:100}:{})});delete s.targets.train;s=step(s,'fill');
 assert.equal(inspect(s,{...spec,native:{...spec.native,application:'imaginary'}}).ready,false);
 assert.equal(inspect(s,{...spec,native:{system:'soul',subject:'sc',minimum:4,application:'resonance'}}).ready,false);
 const before=JSON.stringify(s),offer=inspect(s);assert.ok(offer.ready,JSON.stringify(offer));assert.equal(JSON.stringify(s),before);
 const empty=structuredClone(s);empty.souls.a.su=0;assert.equal(inspect(empty).reason,'soul-units');
 const req={...q(s,offer.targetId,'craft'),inputs:offer.inputs},made=resolve(s,req,'player');assert.equal(made.result.success,true,JSON.stringify(made.result));validate(made.state);
 const y=made.result.inventory.creation;assert.deepEqual(y.components,{stone:1,lens:1});assert.equal(y.nativeWork.length,2);assert.deepEqual(y.nativeWork[0],{receipt:req.requestId,application:'resonance',su:-made.result.soulUse.suDelta});assert.deepEqual(y.nativeWork[1],{receipt:req.requestId,spell:'flame',application:'heat',mana:-made.result.spellUse.manaDelta});assert.equal(made.state.actors.a.mana,s.actors.a.mana-1+made.result.spellUse.manaDelta);assert.equal(made.state.souls.a.su,s.souls.a.su+made.result.soulUse.suDelta);
 assert.deepEqual(made.state.goods.recipes[y.design].creation.native,[...design.creation.native,spec.native]);assert.equal(made.state.goods.stocks.a.lens,undefined);assert.equal(made.state.goods.stocks.a.stone,undefined);assert.deepEqual(resolve(made.state,req,'player').result,made.result);
});


test('earned Undying Soul enters a fresh incarnation through paid divine discovery and explicit gameplay continuity',async()=>{
 const {candidateGodhoodLaw}=await import('./godhood.mjs');
 const {continuityOptions,continuityActorAllowed}=await import('./engine.mjs');
 let s=recharge(undyingReady(),'fill',60);
 const patron='sea-patron',elder='sea-elder',law='sea-firm',org='sea-council',region='sea-basin',body='second-life';
 const npc=(name,divine=false)=>({controller:'world',location:'yard',mana:100,attribute:50,proficiency:2,knowledge:['fact-sea-council','fact-sea-basin','fact-sea-domain','fact-sea-well'],living:{...ordinaryHuman(name),...(divine?{origin:'divine'}:{})},agency:{personality:{ambition:60,diligence:60,caution:30,compassion:70,sociability:40},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}});
 const entity=(name,kind)=>({kind,name,summary:name,links:[]});
 const fact=(entityId)=>({kind:'fact',entityId,text:entityId,discovery:'narrative'});
 const divine=(kind,extra={})=>({location:'yard',progress:0,godhood:{law,kind,seconds:3,dc:1,...extra}});
 const pat=(kind,extra={})=>({location:'yard',progress:0,patronage:{kind,patron,seconds:3,...extra}});
 const one=['axis-identity','axis-essence','channel-1','channel-2','node-1','node-2','essence-1'],two=['axis-domain','facet-1','channel-3','node-3'];
 const register=inputs=>{const r=gm(s,inputs);assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;};
 register({actors:{[patron]:npc('Patron',true),[elder]:npc('Elder')},divinities:{[patron]:{origin:'traditional'}},entities:{[org]:entity('Sea council','organisation'),[region]:entity('Sea basin','site'),'sea-domain':entity('Sea domain','domain'),'sea-well':entity('Sea well','site')},facts:Object.fromEntries([org,region,'sea-domain','sea-well'].map(id=>['fact-'+id,fact(id)])),accounts:['a',org],organisations:{[org]:{roles:{leader:{title:'Elder',rank:1,permissions:['appoint']},member:{title:'Member',rank:0,permissions:[]}},entryRole:'member',open:true,members:{[elder]:{role:'leader'}},objectives:{}}},divineFirmamentLaws:{[law]:candidateGodhoodLaw()},divineFirmamentEnroll:{[patron]:{law,talent:{group:'divine',disciplines:['godhood'],profile:'F'}}},divineEssenceSources:{'sea-well':{law,location:'yard',fact:'fact-sea-well',capacity:1000000}},divineDomains:{'sea-domain':{law,location:'yard',fact:'fact-sea-domain',concept:'continuity',custodian:elder}},patronages:{[patron]:{organisation:org,location:'yard',fact:'fact-sea-council'}},seaRegions:{[region]:{location:'yard',fact:'fact-sea-basin'}},seaBodies:{[body]:{name:'Second Life',location:'yard',maxHp:100,minimumGrade:'F',minimumIntegrity:70,memoryLimit:1}},targets:{'sea-offer':pat('offer-patronage'),'sea-recognise':pat('recognise-patronage'),'sea-faith':pat('profess-faith'),'sea-feat':{location:'yard',progress:0,context:{actorId:'a',description:'Complete a finite council service.',dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:['fact-sea-council'],successFacts:[]}},'sea-draw':divine('draw-essence',{subject:'sea-well',amount:100000}),'sea-spark':divine('ignite-spark'),'sea-stabilise':divine('stabilize-circulation'),'sea-petition':divine('petition-domain',{subject:'sea-domain'}),'sea-ack':divine('acknowledge-domain',{subject:'sea-domain',claimant:patron}),'sea-proof':{location:'yard',progress:0,context:{actorId:patron,description:'Demonstrate actual domain power',dc:1,cost:0,seconds:3,uses:1,requiresKnowledge:['fact-sea-domain'],successFacts:[]},godhoodUse:{law,domain:'sea-domain',mode:'domain'}},...Object.fromEntries([...one,...two].map(subject=>['sea-open-'+subject,divine('open-position',{subject})]))},patronageAchievements:{'sea-feat':{actor:'a',shares:{[patron]:500}}}});
 const reveal=resolve(s,{requestId:'sea-know-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-sea-council']}},'gm');assert.equal(reveal.result.status,'committed',JSON.stringify(reveal.result));s=reveal.state;
 const turn=(actorId,targetId,intent='cultivate-godhood')=>{s.actors[actorId].agency.goals=[{id:'sea-goal',intent,targetId,motive:'growth',priority:100,repeat:false,done:false}];const r=resolve(s,{...q(s,actorId,'npc-turn'),actorId},'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true,JSON.stringify(r.result));s=r.state;return r.result;};
 turn(patron,'sea-offer','patronage');turn(elder,'sea-recognise','patronage');s=step(s,'sea-faith','patronage');s=step(s,'sea-feat','attempt');assert.equal(s.divinities[patron].dp,500);
 turn(patron,'sea-draw');turn(patron,'sea-spark');for(const subject of one)turn(patron,'sea-open-'+subject);turn(patron,'sea-stabilise');turn(patron,'sea-draw');for(const subject of two)turn(patron,'sea-open-'+subject);turn(patron,'sea-petition');turn(elder,'sea-ack');turn(patron,'sea-proof','attempt');assert.equal(s.divineFirmaments[patron].proofs.length,3);
 const preDeath=s.souls.a.su,death=act(s,'fatal','practice');assert.equal(death.result.survivingSoul.suDelta,-20);s=death.state;assert.equal(s.souls.a.su,preDeath-20);
 const entry={region,kind:'preserved',actor:'a'};
 assert.equal(gm(s,{seaEntries:{'retained-a':{...entry,grade:'SS'}}}).result.reason,'world-definition');
 register({seaEntries:{'retained-a':entry},targets:{'sea-search':pat('search-sea',{region,count:1}),'sea-transition':pat('offer-transition',{region,subject:'retained-a',mission:body,mode:'reincarnation',memories:['fact-world']}),'sea-accept':pat('accept-transition',{offer:'sea-transition'}),'sea-complete':pat('complete-reincarnation',{offer:'sea-transition'})}});
 assert.equal(s.seaEntries['retained-a'].grade,'F');
 const inspect=()=>continuityOptions(s,'a','player');
 assert.ok(!inspect().options.some(x=>x.targetId==='sea-accept'));
 const dp=s.divinities[patron].dp,deu=s.divineFirmaments[patron].deu;
 turn(patron,'sea-search','patronage');assert.equal(s.divinities[patron].dp,dp-100);assert.equal(s.divineFirmaments[patron].deu,deu-100);
 turn(patron,'sea-transition','patronage');assert.equal(s.divineFirmaments[patron].deu,deu-200);
 assert.ok(inspect().options.some(x=>x.targetId==='sea-accept'));assert.ok(!inspect().options.some(x=>x.targetId==='sea-complete'));
 s=step(s,'sea-accept','patronage');assert.ok(inspect().options.some(x=>x.targetId==='sea-complete'));
 const su=s.souls.a.su,estate=s.economy.balances.a,oldDeath=structuredClone(s.lifecycles.a.death);
 const request=q(s,'sea-complete','patronage'),out=resolve(s,request,'player'),result=out.result;assert.equal(result.status,'committed',JSON.stringify(result));s=decode(JSON.stringify(out.state),s.campaignId);
 assert.equal(result.status,'committed');assert.ok(inspect().links.some(x=>x.actorId===body&&x.kind==='incarnation'));
 assert.equal(s.souls.a.su,su-10);assert.deepEqual(s.lifecycles.a.death,oldDeath);assert.equal(s.actors.a.living.health.hp,0);assert.equal(s.economy.balances.a,estate);assert.equal(s.economy.balances[body],0);
 assert.deepEqual(s.actors[body].knowledge,['fact-world']);assert.equal(s.souls[body],undefined);assert.equal(s.actors[body].living.development,undefined);
 assert.equal(continuityActorAllowed(s,'a',body,'player'),true);
 assert.deepEqual(resolve(s,request,'player'),{state:s,result});assert.throws(()=>decodeCurrent(JSON.stringify(s),s.campaignId),/legacy-embodiment/);
 assert.equal(act(s,'use-disembodied','attempt').result.reason,'reincarnated');assert.equal(act(s,'sea-complete','patronage').result.reason,'reincarnated');validate(s);
});


import {prepareAcademyAdmission,validateAcademy} from './academy-admission.mjs';
test('soul academy admission uses native transformation evidence and functional integrity',()=>{
 let s=setup();s=step(s,'awaken');
 const o={entryRole:'student',members:{},academy:{audit:{faculty:80,training:80,resources:80,opportunities:80,studentSupport:80},capacity:1,tuition:2,paths:[{kind:'soul',law:'sc',minimum:1}]}};
 s.world.entities.academy={kind:'academy',name:'Soul Academy'};s.organisations={academy:o};s.economy={balances:{a:5,academy:0},professions:{}};
 validateAcademy(s,'academy',o);assert.deepEqual(prepareAcademyAdmission(s,'a','academy'),{path:'soul',tuition:2});
 o.academy.paths[0].minimum=2;assert.equal(prepareAcademyAdmission(s,'a','academy').reason,'academy-admission-capability');o.academy.paths[0].minimum=1;
 const impaired=structuredClone(s);impaired.souls.a.coherence=0;assert.equal(prepareAcademyAdmission(impaired,'a','academy').reason,'academy-admission-capability');
 const invalid=structuredClone(o);invalid.academy.paths[0].minimum=19;assert.throws(()=>validateAcademy(s,'academy',invalid),/soul path/);
});

// The Dominion is earned through the complete existing manifestation
// trajectory. The common instant preserves each actor's committed SU
// even when their ordinary spiritual ward also needs the same reserve.
test('earned Soul Dominions independently exchange local manifestations with scarce ward funding',ctx=>{
 let s=domain(2);s.soulLaws.sc=withSoulRefinement(s.soulLaws.sc);
 s=fill(s);for(const [kind,form] of [['project-soul','projection'],['incarnate-soul','incarnation'],['split-soul','split'],['raise-soul-domain','domain']])if(!sv(s).manifestations[form].active)s=step(s,kind);
 s.targets.ward=t('raise-soul-ward',{su:10,seconds:2});s=step(s,'ward');
 // Use an earned copy for a disposable comparable opponent, not invented
 // proof, health or a universal rank equivalence.
 s.actors.a.attribute=100;s.actors.a.combatCoordinates={location:'yard',x:0,y:0};
 s.actors.b={...structuredClone(s.actors.a),controller:'world',combatCoordinates:{location:'yard',x:1,y:0},agency:{personality:{ambition:80,diligence:60,caution:20,compassion:20,sociability:10},relationships:{},goals:[{id:'reply',intent:'attempt',targetId:'reply',motive:'survival',priority:100,repeat:true,done:false}],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true}};s.actors.b.living.name='Peer Soul Dominion';s.souls.b=structuredClone(s.souls.a);
 const strike=(actorId,opponent)=>({location:'yard',progress:0,context:{actorId,description:'Direct personal domain pressure',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},soulAccess:{law:'sc',minimum:12,su:3,form:'domain'},combat:{kind:'strike',opponent,damage:1,damageKind:'spiritual',scaling:'native',repeatable:true}});
 s.targets.clash=strike('a','b');s.targets.reply=strike('b','a');
 s.targets.probe={location:'yard',progress:0,context:{actorId:'a',description:'Observed ranging contact',dc:1,cost:1,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'b',damage:1,damageKind:'kinetic',repeatable:true}};
 const probe=act(s,'probe','attempt');assert.equal(probe.result.status,'committed',JSON.stringify(probe.result));s=probe.state;
 for(const id of ['a','b'])s.souls[id].su=9;
 validate(s);const req=q(s,'clash','attempt'),r=resolveEncounter(s,req,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));const n=r.state,x=r.result.combat.exchange;
 assert.equal(x?.simultaneous,true,JSON.stringify(r.result));assert.equal(x.reaction.at,s.time+2);assert.equal(n.time,s.time+2);assert.equal(n.revision,s.revision+2);
 assert.equal(r.result.soulUse.suDelta,-3);
 for(const id of ['a','b']){assert.ok(n.souls[id].su>=0&&n.souls[id].su<=6);assert.equal((6-n.souls[id].su)%2,0);assert.equal(n.souls[id].proofs.length,12);}
 assert.equal(n.actors.a.living.health.hp,s.actors.a.living.health.hp-x.reaction.damage);assert.equal(n.actors.b.living.health.hp,s.actors.b.living.health.hp-r.result.combat.damage);
 assert.deepEqual(resolveEncounter(n,req,'player'),{state:n,result:r.result});validate(n);
 ctx.diagnostic('Soul Dominion common contact '+JSON.stringify({elapsed:n.time-s.time,su:{a:n.souls.a.su,b:n.souls.b.su},damage:{a:x.reaction.damage,b:r.result.combat.damage},coherence:{a:n.souls.a.coherence,b:n.souls.b.coherence}}));
});

test('evolved Myriad Consciousness Palace exercises actual contextual parallel cultivation without a registered personal target',()=>{
 const k='ten-thousand-minds';let s=toPalace(architectureSetup(k,true));s=step(s,'moreEssence');s=fill(step(s,'awaken-'+k));s=evolvedSoul(s,k);s.souls.a.coherence=sv(s).maxCoherence;s.souls.a.su=20;
 const before=structuredClone(s),opts=nativeProgressionOptions(s,'a','player'),x=opts.find(v=>v.kind==='parallel-contemplation'&&v.source==='contextual');assert.deepEqual(s,before);assert.ok(x);
 const request=q(s,x.targetId,x.intent),r=resolve(s,request,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);assert.equal(r.state.souls.a.su,s.souls.a.su+6);assert.equal(r.state.souls.a.essence,s.souls.a.essence-2);assert.equal(r.state.souls.a.refinement,6);assert.equal(rank(r.state),7);assert.deepEqual(resolve(r.state,request,'player'),r);validate(r.state);
 const dormant=structuredClone(s);delete dormant.souls.a.architecture;dormant.actors.a.living.development.constitutions.find(c=>c.id===k).expression='dormant';assert.ok(!nativeProgressionOptions(dormant,'a','player').some(v=>v.kind==='parallel-contemplation'));
});

test('earned World Souls exchange local realm-bound pressure while reserving their independently committed Soul Units',async()=>{
 let s=worldReady();s.soulLaws.sc=withSoulRefinement(s.soulLaws.sc);
 s=step(s,'fill');s.targets.ward=t('raise-soul-ward',{su:10,seconds:2});s=step(s,'ward');
 s.actors.a.attribute=100;s.actors.a.combatCoordinates={location:'yard',x:0,y:0};
 s.actors.b={...structuredClone(s.actors.a),controller:'world',combatCoordinates:{location:'yard',x:1,y:0},agency:{personality:{ambition:80,diligence:60,caution:20,compassion:20,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true}};
 s.actors.b.living.name='Independent World Soul';s.souls.b=structuredClone(s.souls.a);s.lifecycles.b=structuredClone(s.lifecycles.a);
 // A genuinely earned realm-bound soul retains its integrated identity
 // defence when drained. A separately resolved weaker spiritual impact
 // must not consume a ward or reduce HP/coherence.
 const natural=structuredClone(s);natural.embodiedAscension=true;
 const legacy=view(s,'a','player').intrinsicDurability.spiritual;
 const resistance=view(natural,'a','player').intrinsicDurability.spiritual;assert.ok(resistance>legacy);
 natural.souls.a.su=0;assert.equal(view(natural,'a','player').intrinsicDurability.spiritual,resistance);
 natural.actors.c={controller:'challenger',location:'yard',attribute:1000,proficiency:0,mana:100,knowledge:[],living:ordinaryHuman('Challenger'),combatCoordinates:{location:'yard',x:1,y:0}};
 natural.targets.weakSpirit={location:'yard',progress:0,context:{actorId:'c',description:'Weak local spiritual impact',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:Math.max(1,Math.floor(resistance/2)),damageKind:'spiritual'}};
 validate(natural);const weakReq={...q(natural,'weakSpirit','attempt'),actorId:'c'},weak=resolve(natural,weakReq,'challenger');
 assert.equal(weak.result.status,'committed',JSON.stringify(weak.result));assert.equal(weak.result.success,true);assert.equal(weak.result.combat.damage,0);
 assert.equal(weak.result.combat.intrinsicProtection.absorbed,natural.targets.weakSpirit.combat.damage);assert.equal(weak.state.souls.a.su,0);
 assert.equal(weak.state.souls.a.coherence,natural.souls.a.coherence);assert.equal(weak.state.actors.a.living.health.hp,natural.actors.a.living.health.hp);
 assert.deepEqual(resolve(weak.state,weakReq,'challenger'),weak);validate(weak.state);
 const strike=(actorId,opponent)=>({location:'yard',progress:0,context:{actorId,description:'Local realm-bound spiritual pressure',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:['fact-world'],successFacts:[]},soulAccess:{law:'sc',minimum:16,su:3,form:'world'},combat:{kind:'strike',opponent,damage:1,damageKind:'spiritual',scaling:'native',repeatable:true}});
 s.targets.clash=strike('a','b');s.targets.reply=strike('b','a');
 s.targets.probe={location:'yard',progress:0,context:{actorId:'a',description:'Observed ranging contact',dc:1,cost:1,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'b',damage:1,damageKind:'kinetic',repeatable:true}};
 const probe=act(s,'probe','attempt');assert.equal(probe.result.status,'committed',JSON.stringify(probe.result));s=probe.state;
 s.actors.b.agency.goals=[{id:'reply',intent:'attempt',targetId:'reply',motive:'survival',priority:100,repeat:true,done:false}];
 // The same actual realm-bound application can follow opposing spiritual
 // movement through the user's own earned perception, never a foreign body.
 {
  const {nativeEvasion}=await import('./native-combat-delivery.mjs');
  const n=structuredClone(s);for(const id of ['a','b'])n.souls[id].su=9;
  const req=q(n,'clash','attempt'),legacy=resolve(n,req,'player');
  const revised=structuredClone(n);revised.embodiedAscension=true;
  const tracking=Math.min(nativeEvasion(revised,'a','spiritual','soul','soul'),nativeEvasion(revised,'b','spiritual','soul','soul'));
  assert.ok(tracking>0);
  const out=resolve(revised,req,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));
  assert.equal(legacy.result.status,'committed');assert.equal(out.result.dc,legacy.result.dc-tracking);
  assert.equal(out.result.soulUse.suDelta,-3);validate(out.state);assert.deepEqual(resolve(out.state,req,'player'),out);
 }
 for(const reserve of [3,9]){
  const n=structuredClone(s);for(const id of ['a','b'])n.souls[id].su=reserve;
  validate(n);const req=q(n,'clash','attempt'),r=resolveEncounter(n,req,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.combat.exchange?.simultaneous,true,JSON.stringify(r.result));const after=r.state;
  assert.equal(after.time,n.time+2);assert.equal(after.revision,n.revision+2);
  for(const id of ['a','b']){assert.ok(after.souls[id].su>=0&&after.souls[id].su<=reserve-3);assert.equal((reserve-3-after.souls[id].su)%2,0);assert.equal(after.souls[id].proofs.length,16);assert.equal(after.souls[id].apex.world,'yard');}
  assert.deepEqual(resolveEncounter(after,req,'player'),{state:after,result:r.result});validate(after);
 }
});

test('innate Eternal Soul perception accelerates actual study without free transformation or fact discovery',()=>{for(const [traits,expected] of [[[],1],[['eternal-eyes'],4]]){let s=setup('F',false,false,{traits,focus:'essence-architecture',advanced:true});s.embodiedAscension=true;s=fill(step(s,'awaken'));s.targets.perception.soul.effort=1;const su=sv(s).su,known=[...s.actors.a.knowledge];s=step(s,'perception');assert.equal(sv(s).perception,expected);assert.equal(sv(s).su,su-1);assert.equal(rank(s),1);assert.deepEqual(s.actors.a.knowledge,known);assert.equal(view(s,'a','player').inheritances,undefined);validate(s);}});

test('Boundless Astral Soul has a genuine expandable native reservoir without free SU or rank',()=>{
 let s=setup('F',false,false,{traits:['boundless-astral'],focus:'essence-architecture',advanced:2});s.embodiedAscension=true;
 assert.equal(sv(s).capacity,0);s=step(s,'awaken');assert.equal(sv(s).capacity,80);assert.equal(sv(s).su,0);s=fill(s);assert.equal(sv(s).su,80);assert.equal(rank(s),1);assert.equal(view(s,'a','player').inheritances,undefined);validate(s);
});
test('Ten Thousand Minds trains independent eligible spiritual disciplines concurrently in one paid action',()=>{
 let s=supremeSetup(['ten-thousand-minds']);s.embodiedAscension=true;s=fortified(s);s=step(s,'gather');
 // Perception is already complete for rank two. At rank three resonance
 // becomes available; at rank seven a second eligible discipline exists.
 const before=sv(s),time=s.time;s=step(s,'parallel');assert.equal(sv(s).resonance,6);assert.equal(sv(s).su,before.su-6);assert.equal(sv(s).essence,before.essence-2);assert.equal(rank(s),3);assert.equal(s.time,time+s.targets.parallel.soul.seconds);assert.equal(sv(s).refinement,0);assert.equal(view(s,'a','player').inheritances,undefined);
 s=fill(s);for(const k of ['channel-1','channel-2','channel-3','resonate'])s=step(s,k);
 for(const k of ['node-1','node-2','node-3','condense'])s=step(s,k);
 const r=gm(s,{targets:{'facet-5':t('open-structure',{subject:'facet-5',su:1}),'facet-6':t('open-structure',{subject:'facet-6',su:1})}});assert.equal(r.result.status,'committed',r.result.detail);s=fill(r.state);
 for(const k of ['channel-4','facet-5','channel-5','facet-6','channel-6','node-4','node-5','node-6','core','anchor-1','anchor-2','anchor-3','palace'])s=step(s,k);
 s=fill(s);const a=sv(s);s=step(s,'parallel');assert.equal(sv(s).refinement,6);assert.equal(sv(s).su,a.su-6);assert.equal(sv(s).essence,a.essence-2);assert.equal(rank(s),7);validate(s);
});
test('Eternal Lotus has layered coherence and can reconstruct its own damaged spirit before expression',()=>{
 let s=identitySetup(['eternal-lotus']);s.embodiedAscension=true;s=perception(s);assert.equal(sv(s).maxCoherence,200);s=step(s,'gather');s.souls.a.coherence=0;s.souls.a.integrity=60;s.souls.a.consciousness=50;
 const v=sv(s),hp=s.actors.a.living.health.hp;s=step(s,'lotus');assert.equal(sv(s).coherence,20);assert.equal(sv(s).integrity,80);assert.equal(sv(s).consciousness,70);assert.equal(sv(s).su,v.su-8);assert.equal(sv(s).essence,v.essence-5);assert.equal(s.actors.a.living.health.hp,hp);assert.equal(rank(s),2);assert.equal(view(s,'a','player').inheritances,undefined);validate(s);
});
test('Unbroken Origin innately withstands identity overflow without immunity to physical or spiritual damage',()=>{
 let s=identitySetup(['unbroken-origin']);s.embodiedAscension=true;s=perception(s);s.souls.a.coherence=2;s.souls.a.su=0;const hp=s.actors.a.living.health.hp,r=act(s,'spirit','practice');
 assert.equal(r.result.health.soulDamage.coherenceDelta,-2);assert.equal(r.result.health.soulDamage.identityResisted,3);assert.equal(r.result.health.soulDamage.identityProtectionCost,0);assert.equal(r.state.souls.a.integrity,97);assert.equal(r.state.actors.a.living.health.hp,hp-8);assert.equal(r.state.souls.a.su,0);assert.equal(view(r.state,'a','player').inheritances,undefined);validate(r.state);
});

test('congenital Eternal Archive consults actually known evidence without redundant engraving',()=>{
 let s=supremeSetup(['eternal-archive']);s.embodiedAscension=true;s=perception(s);
 reject(s,'archive','soul-capability','attempt');s=observeEcho(s);const before=sv(s),r=act(s,'archive','attempt');
 assert.equal(r.result.success,true);assert.equal(r.result.soulUse.suDelta,-3);assert.deepEqual(r.result.discovery.learned,['fact-origin']);
 assert.equal(sv(r.state).su,before.su-3);assert.equal(sv(r.state).archives,undefined);assert.equal(rank(r.state),2);
 validate(r.state);
});
test('congenital Eternal Eyes can fund actual observed spiritual inquiry from coherence when SU is exhausted',()=>{
 let s=supremeSetup(['eternal-eyes']);s.embodiedAscension=true;s=observeEcho(perception(s));s.souls.a.su=0;
 const before=sv(s),r=act(s,'eternal-eyes','attempt');
 assert.equal(r.result.success,true);assert.equal(r.result.soulUse.suDelta,0);assert.equal(r.result.soulUse.coherenceDelta,-15);
 assert.equal(sv(r.state).coherence,before.coherence-15);assert.deepEqual(r.result.discovery.learned,['fact-origin']);
 const exhausted=structuredClone(s);exhausted.souls.a.coherence=15;reject(exhausted,'eternal-eyes','soul-units','attempt');validate(r.state);
});
test('congenital Sovereign Resonance Heart protects coherence even without SU but not bodily HP',()=>{
 let s=supremeSetup(['sovereign-resonance-heart']);s.embodiedAscension=true;s=fill(step(s,'awaken'));s.souls.a.su=0;
 const hp=s.actors.a.living.health.hp,c=sv(s).coherence,r=act(s,'spirit','practice');
 assert.equal(r.result.health.soulDamage.heartResisted,4);assert.equal(r.result.health.soulDamage.heartCost,0);
 assert.equal(sv(r.state).coherence,c-4);assert.equal(r.state.actors.a.living.health.hp,hp-8);assert.equal(rank(r.state),1);validate(r.state);
});
test('World Tree Origin repairs coherence and identity from finite gathered essence before expression',()=>{
 let s=originSetup('world-tree-origin');s.embodiedAscension=true;s=step(s,'awaken');
 s.souls.a.coherence=80;s.souls.a.integrity=70;s.souls.a.consciousness=60;
 const e=sv(s).essence,hp=s.actors.a.living.health.hp;s=step(s,'source');
 assert.equal(sv(s).coherence,92);assert.equal(sv(s).integrity,82);assert.equal(sv(s).consciousness,72);
 assert.equal(sv(s).essence,e+8);assert.equal(s.targets.source.soul.stock,0);assert.equal(s.actors.a.living.health.hp,hp);
 assert.equal(sv(s).origins,undefined);assert.equal(rank(s),1);reject(s,'source');validate(s);
});
test('congenital Soul Beyond the Cycle anchors actual death without preparatory ritual or resurrection',()=>{
 let s=originSetup('beyond-cycle');s.embodiedAscension=true;s=resonance(s);s=step(fill(s),'gather');s=open(s,'node',3);s=fill(step(s,'condense'));s=originKnow(s);
 assert.equal(sv(s).origins,undefined);const v=sv(s).su,r=act(s,'fatal','practice');
 assert.equal(r.result.survivingSoul.constitution,'beyond-cycle');assert.equal(r.state.actors.a.living.health.hp,0);assert.equal(sv(r.state).su,v-15);
 assert.equal(rank(r.state),5);reject(r.state,'fill','deceased');
 const a=act(r.state,'use-beyond-cycle','attempt');assert.equal(a.result.success,true);assert.deepEqual(a.state.lifecycles.a.death,r.state.lifecycles.a.death);assert.equal(a.state.actors.a.living.health.hp,0);
 const poor=structuredClone(s);poor.souls.a.su=14;assert.equal(act(poor,'fatal','practice').result.survivingSoul,undefined);validate(a.state);
});
test('congenital Dream Sovereign retains two paid interpretations of known evidence before expression',()=>{
 let s=originSetup('dream-sovereign');s.embodiedAscension=true;s=originKnow(step(perception(s),'gather'));
 s=fill(s);s=step(s,'prepare-dream-sovereign');assert.equal(sv(s).origins['dream-sovereign'].remaining,2);
 const r=act(s,'use-dream-sovereign','attempt');assert.equal(r.result.success,true);assert.equal(sv(r.state).origins['dream-sovereign'].remaining,1);
 assert.equal(r.result.soulUse.suDelta,-4);assert.equal(rank(r.state),2);validate(r.state);
});
test('congenital First Spirit field applies to ordinary paid spiritual inquiry before constitutional evolution',()=>{
 let s=originSetup('first-spirit-sovereign');s.embodiedAscension=true;s=originKnow(step(fill(resonance(s)),'gather'));s=fill(s);s=step(s,'prepare-first-spirit-sovereign');
 const v=sv(s).su,base=Math.floor((s.actors.a.attribute-10)/2)+s.actors.a.proficiency;
 s.targets.analyse.context.dc=base+12;const r=act(s,'analyse','attempt');
 assert.equal(r.result.total,r.result.roll+base+4+2);assert.equal(r.result.soulUse.suDelta,-3);assert.equal(sv(r.state).su,v-3);
 assert.equal(rank(r.state),4);assert.equal(sv(r.state).authority,0);validate(r.state);
});

test('Heaven Devouring Core triples real Essence storage and finite-source intake while preserving costs and native proof',()=>{
 const start=traits=>{let s=identitySetup(traits,'essence-architecture','F');s.embodiedAscension=true;s=step(s,'awaken');s.targets.gather.soul.effort=1;s.targets.gather.soul.stock=100;return s;};
 let s=start(['heaven-devouring-core']),ordinary=start([]);assert.equal(sv(s).essenceCapacity,3*sv(ordinary).essenceCapacity);assert.equal(sv(s).essence,0);assert.equal(sv(s).su,0);
 ordinary=step(ordinary,'gather');s=step(s,'gather');const gain=sv(ordinary).essence;assert.equal(sv(s).essence,3*gain);assert.equal(s.targets.gather.soul.stock,100-3*gain);
 s.targets.gather.soul.stock=1;s=step(s,'gather');assert.equal(s.targets.gather.soul.stock,0);assert.equal(sv(s).essence,3*gain+1);reject(s,'gather');
 s.targets.gather.soul.stock=30;s.targets.gather.soul.effort=30;s=step(s,'gather');const before=sv(s);s=step(s,'devour');assert.equal(sv(s).essence,before.essence-5);assert.equal(sv(s).su,Math.min(before.capacity,before.su+60));assert.equal(rank(s),1);assert.equal(view(s,'a','player').inheritances,undefined);validate(s);
});


test('congenital Sovereign Resonance Heart can fund early spiritual protection, respects committed SU and never weakens passive protection',async()=>{
 const {soulAfter}=await import('./soul.mjs');
 let s=supremeSetup(['sovereign-resonance-heart']);s.embodiedAscension=true;s=fill(step(s,'awaken'));
 const before=sv(s),hp=s.actors.a.living.health.hp,req=q(s,'spirit','practice'),r=resolve(s,req,'player');
 assert.equal(r.result.health.soulDamage.heartResisted,8);assert.equal(r.result.health.soulDamage.heartCost,3);assert.equal(sv(r.state).su,before.su-3);assert.equal(sv(r.state).coherence,before.coherence);assert.equal(r.state.actors.a.living.health.hp,hp-8);assert.equal(rank(r.state),1);validate(r.state);assert.deepEqual(resolve(r.state,req,'player'),r);
 const reserved=structuredClone(s),effect={onSuccess:{damage:8,damageKind:'spiritual'}};
 const harm=soulAfter(reserved,'a',{committedContactSU:before.su},effect,true,{hpDelta:-8});
 assert.equal(harm.heartResisted,4);assert.equal(harm.heartCost,0);assert.equal(sv(reserved).su,before.su);
 const strong=structuredClone(s),large=soulAfter(strong,'a',{}, {onSuccess:{damage:40,damageKind:'spiritual'}},true,{hpDelta:-40});
 assert.equal(large.heartResisted,20);assert.equal(large.heartCost,0);assert.equal(sv(strong).su,before.su);
 let legacy=fill(step(perception(identitySetup(['unbroken-origin'])),'awaken-unbroken-origin'));legacy.souls.a.coherence=2;const su=sv(legacy).su;
 const overflow=soulAfter(legacy,'a',{committedContactSU:su},effect,true,{hpDelta:-8});
 assert.equal(overflow.identityResisted,undefined);assert.equal(overflow.integrityDelta,-6);assert.equal(sv(legacy).su,su);validate(legacy);
});

test('congenital Myriad Incarnation maintains a funded timed distant presence without expression or additional actor',()=>{
 const k='myriad-incarnation';let s=originSetup(k);s.embodiedAscension=true;s=originKnow(step(toPalace(s),'source'));s=fill(s);s=step(s,'prepare-'+k);s=step(s,'route','move');
 const before=sv(s).su,req=q(s,'use-'+k,'attempt'),out=resolve(s,req,'player');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);
 assert.equal(out.state.actors.a.location,'astral');assert.equal(sv(out.state).su,before-5);assert.equal(rank(out.state),7);assert.equal(Object.keys(out.state.actors).length,1);assert.equal(view(out.state,'a','player').inheritances,undefined);
 assert.deepEqual(resolve(out.state,req,'player'),out);validate(out.state);
 const expired=structuredClone(s);expired.time=expired.souls.a.origins[k].until;reject(expired,'use-'+k,'access','attempt');
 const ordinary=structuredClone(s);delete ordinary.embodiedAscension;ordinary.actors.a.living.development.constitutions[0].expression='expressed';reject(ordinary,'use-'+k,'access','attempt');
});


test('earned World Soul releases conserved spiritual pressure across known inhabited leaves, with actual native ward expenditure',async()=>{
 let s=worldReady();s.soulLaws.sc=withSoulRefinement(s.soulLaws.sc);s.embodiedAscension=true;s=step(s,'fill');s.targets.ward=t('raise-soul-ward',{su:10,seconds:2});s=step(s,'ward');s=step(s,'fill');
 const entity=(kind,name)=>({kind,name,summary:name,links:[]}),fact=entityId=>({entityId,text:'Charted geography',kind:'fact',discovery:'narrative'});
 const release=t('release-world-soul',{subject:'world1',seconds:12,su:30}),realm=t('release-world-soul',{subject:'yard',seconds:12,su:30});
 const reg=gm(s,{entities:{world1:entity('world','World'),near:entity('region','Near'),far:entity('region','Far'),hidden:entity('region','Hidden')},facts:{'fact-world1':fact('world1'),'fact-near':fact('near'),'fact-far':fact('far'),'fact-hidden':fact('hidden')},worldScopes:{yard:{kind:'realm',fact:'fact-world',resistance:0},world1:{kind:'world',parent:'yard',fact:'fact-world1',resistance:0},near:{kind:'region',parent:'world1',fact:'fact-near',resistance:0,locations:['yard']},far:{kind:'region',parent:'world1',fact:'fact-far',resistance:0,locations:['east']},hidden:{kind:'region',parent:'world1',fact:'fact-hidden',resistance:0,locations:['elsewhere']}},biospheres:{near:{capacity:100,populations:{}},far:{capacity:100,populations:{}},hidden:{capacity:100,populations:{}}},targets:{release,realmRelease:realm}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 s.actors.a.knowledge.push('fact-world1','fact-near','fact-far');s.actors.a.attribute=1000;
 s.actors.b={...structuredClone(s.actors.a),controller:'defender'};s.actors.b.living.name='World Soul defender';s.souls.b=structuredClone(s.souls.a);s.lifecycles.b=structuredClone(s.lifecycles.a);
 const mortal=(name,location)=>({controller:'resident',location,attribute:1,proficiency:0,mana:100,knowledge:[],living:ordinaryHuman(name)});
 s.actors.c=mortal('Local resident','yard');s.actors.d=mortal('Remote resident','east');s.actors.e=mortal('Hidden resident','elsewhere');validate(s);
 const legacy=structuredClone(s);delete legacy.embodiedAscension;
 const {soulView}=await import('./soul.mjs');
 for(const id of ['a','b'])legacy.souls[id].su=Math.min(legacy.souls[id].su,soulView(legacy,id).soul.capacity);
 reject(legacy,'release');reject(s,'realmRelease');
 const empty=structuredClone(s);empty.souls.a.su=59;reject(empty,'release','soul-units');
 const failed=structuredClone(s);failed.actors.a.attribute=10;failed.actors.a.proficiency=0;failed.targets.release.soul.dc=20;failed.rng=0;const failure=act(failed,'release');assert.equal(failure.result.status,'committed',JSON.stringify(failure.result));assert.equal(failure.result.success,false);assert.equal(failure.state.souls.a.su,failed.souls.a.su-60);assert.equal(failure.result.soulCultivation.spiritualEffect,undefined);assert.deepEqual(failure.state.actors.c,failed.actors.c);
 const req=q(s,'release'),out=resolve(s,req,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);const effect=out.result.soulCultivation.spiritualEffect;
 assert.deepEqual(effect.contacts.map(x=>x.region),['far','near']);assert.equal(out.state.souls.a.su,s.souls.a.su-60);assert.equal(out.state.souls.a.proofs.length,16);assert.deepEqual(out.state.biospheres,s.biospheres);
 const local=effect.inhabitants.filter(x=>x.actor);assert.equal(local.length,2);assert.equal(local.reduce((n,x)=>n+x.output,0),effect.contacts.find(x=>x.region==='near').damage);
 assert.ok(out.state.actors.c.living.health.hp<s.actors.c.living.health.hp);assert.ok(out.state.actors.d.living.health.hp<s.actors.d.living.health.hp);assert.deepEqual(out.state.actors.e,s.actors.e);
 assert.ok(!effect.inhabitants.some(x=>x.actor==='d'));assert.equal(effect.inhabitants.find(x=>x.region==='far').exposed,1);// Intact spiritual architecture may already stop the apportioned
 // contact; do not spend SU merely because a ward exists. A separate
 // strained defender must actually spend the ward against the same release.
 const {intrinsicDurability}=await import('./native-durability.mjs');
 const contact=local.find(x=>x.actor==='b');assert.ok(contact.output<=intrinsicDurability(s,'b').spiritual);
 assert.equal(out.state.souls.b.su,s.souls.b.su);assert.ok(out.state.actors.b.living.health.hp>0);assert.equal(out.state.lifecycles.b.death,undefined);assert.deepEqual(resolve(out.state,req,'player'),out);validate(out.state);
 const strained=structuredClone(s);strained.souls.b.coherence=1;validate(strained);
 const pressure=act(strained,'release');assert.equal(pressure.result.status,'committed',JSON.stringify(pressure.result));assert.equal(pressure.result.success,true);
 const warded=pressure.result.soulCultivation.spiritualEffect.inhabitants.find(x=>x.actor==='b');assert.ok(warded.output>intrinsicDurability(strained,'b').spiritual);assert.ok(pressure.state.souls.b.su<strained.souls.b.su);validate(pressure.state);
});

test('sustained Soul study preserves native SU expenditure and separate perception proof',()=>{
 const s=fill(step(setup('F',false,2,null,true),'awaken'));s.targets.perception.soul.effort=1;s.targets.perception.soul.seconds=600;
 const request={...q(s,'perception'),inputs:{sustainedSessions:100}},opts={maxSeconds:86400,worldTurns:1};
 const out=lockedGameplayOperation(s,request,'player',opts);assert.equal(out.result.status,'committed',JSON.stringify(out.result));const count=out.state.history[request.requestId].result.sustained.sessions;assert.equal(count,4);assert.equal(out.state.souls.a.su,s.souls.a.su-4);let ordinary=s;for(let i=0;i<count;i++)ordinary=step(ordinary,'perception');assert.deepEqual(out.state.souls,ordinary.souls);assert.deepEqual(out.state.actors,ordinary.actors);assert.deepEqual(out.state.targets,ordinary.targets);assert.equal(out.state.time,ordinary.time);assert.equal(out.state.rng,ordinary.rng);validate(out.state);assert.deepEqual(lockedGameplayOperation(out.state,request,'player',opts),out);
 const poor=structuredClone(s);poor.souls.a.su=2;const limited=lockedGameplayOperation(poor,request,'player',opts);assert.equal(limited.result.activity.stop,'soul-units');assert.equal(limited.state.souls.a.su,0);assert.equal(limited.state.souls.a.perception,2);
 assert.equal(lockedGameplayOperation(s,{...q(s,'fill'),inputs:{sustainedSessions:10}},'player',opts).result.reason,'soul-capability');
});


test('earned Soul foundations and World Soul scale native identity and reserves without automatic replenishment',async ctx=>{
 const {withSoulRefinement}=await import('./soul-refinement.mjs');
 const {embodiedCapability,embodiedVitality,intrinsicDurability}=await import('./native-durability.mjs');
 const {growEmbodiedHealth,growEndurance}=await import('./physical-health.mjs');
 const curve=[];
 for(let s of [higherReady(2),domain(2),worldReady()]){
  s=structuredClone(s);s.soulLaws.sc=withSoulRefinement(s.soulLaws.sc);s.embodiedAscension=true;
  const unformed=structuredClone(s);delete unformed.souls.a;
  growEmbodiedHealth(unformed,s,'a');growEndurance(unformed,s,'a');validate(s);
  s.souls.a.su=0;const capacity=sv(s).capacity,body=embodiedCapability(s,'a'),resistance=intrinsicDurability(s,'a').spiritual;
  const meditation=act(s,'fill');assert.equal(meditation.result.status,'committed');assert.ok(meditation.result.soulCultivation.suDelta>0);s=meditation.state;
  while(s.souls.a.su<500&&s.souls.a.su<capacity)s=step(s,'fill');
  const registered=gm(s,{targets:{nativeWard:t('raise-soul-ward',{su:10,seconds:2})}});assert.equal(registered.result.status,'committed');s=registered.state;
  const before=s.souls.a.su,ward=act(s,'nativeWard');assert.equal(ward.result.status,'committed',JSON.stringify(ward.result));assert.ok(ward.state.souls.a.ward.until>ward.state.time);assert.ok(ward.state.souls.a.su<before);validate(ward.state);
  curve.push({rank:rank(s),force:body.force,hp:s.actors.a.living.health.maxHp,stamina:s.actors.a.living.health.maxStamina,capacity,resistance,recovery:embodiedVitality(s,'a').recoveryPerHour,meditation:meditation.result.soulCultivation.suDelta});
 }
 for(const key of ['force','hp','stamina','capacity','resistance','meditation'])for(let i=1;i<curve.length;i++)assert.ok(curve[i][key]>curve[i-1][key],key+JSON.stringify(curve));
 assert.ok(curve[1].hp>50000);assert.ok(curve[2].hp<4*curve[1].hp);
 ctx.diagnostic(JSON.stringify({soulScaling:curve}));
});

test('earned early Soul transformations develop bodily identity and separate SU capacity from the first awakening',async ctx=>{
 const {embodiedCapability,embodiedVitality,intrinsicDurability}=await import('./native-durability.mjs');
 let s=setup('F',false,2);s.soulLaws.sc=withSoulRefinement(s.soulLaws.sc);s.embodiedAscension=true;
 assert.equal(embodiedCapability(s,'a').force,1);assert.equal(sv(s).capacity,0);
 const curve=[];
 const record=()=>{const h=s.actors.a.living.health,b=embodiedCapability(s,'a');curve.push({rank:rank(s),force:b.force,hp:h.maxHp,stamina:h.maxStamina,su:s.souls.a.su,capacity:sv(s).capacity,resistance:intrinsicDurability(s,'a').spiritual,recovery:embodiedVitality(s,'a').recoveryPerHour});};
 const attain=k=>{const before=s.souls.a.su,req=q(s,k),out=resolve(s,req,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.ok(out.state.souls.a.su<=before);assert.deepEqual(resolve(out.state,req,'player'),out);s=out.state;validate(s);record();};
 attain('awaken');assert.equal(s.souls.a.su,0);
 s=fill(s);s=open(s,'facet',2);s=step(s,'perception');attain('perceive');
 s=fill(s);s=step(step(s,'facet-3'),'facet-4');attain('fortify');
 s=fill(s);s=open(s,'channel',3);s=step(s,'resonance');attain('resonate');
 s=fill(s);s=step(s,'gather');s=open(s,'node',3);attain('condense');
 assert.deepEqual(curve.map(x=>x.force),[2,4,8,16,32]);
 for(const key of ['hp','stamina','capacity','resistance'])for(let i=1;i<curve.length;i++)assert.ok(curve[i][key]>curve[i-1][key],key+JSON.stringify(curve));
 for(const key of ['recovery'])for(let i=1;i<curve.length;i++)assert.ok(curve[i][key]>=curve[i-1][key],key);
 assert.equal(rank(s),5);assert.equal(s.actors.a.mana,100);assert.equal(s.souls.a.manifestations,undefined);ctx.diagnostic(JSON.stringify({earlySoul:curve}));
});

test('earned Soul Fortification can form a portable paid ward and stabilize, and hostile contact can interrupt formation',async()=>{
 const {intrinsicDurability}=await import('./native-durability.mjs');
 let s=fortified(setup('F',false,2));s.soulLaws.sc=withSoulRefinement(s.soulLaws.sc);s.embodiedAscension=true;s=fill(s);s.actors.a.attribute=100;
 const before=JSON.stringify(s),option=nativeProgressionOptions(s,'a','player').find(x=>x.kind==='raise-soul-ward'&&x.source==='contextual');
 assert.ok(option);assert.equal(option.seconds,5);assert.equal(JSON.stringify(s),before);
 const cost=option.expenditure.find(x=>x.resource==='SU').amount;
 assert.ok(cost>0);
 const request=q(s,option.targetId,option.intent),raised=resolve(s,request,'player');
 assert.equal(raised.result.status,'committed',JSON.stringify(raised.result));assert.equal(raised.result.success,true);assert.equal(raised.state.souls.a.su,s.souls.a.su-cost);assert.equal(raised.state.souls.a.ward.until,raised.state.time+300);assert.equal(raised.state.time,s.time+5);validate(raised.state);assert.deepEqual(resolve(raised.state,request,'player'),raised);
 const weakened=structuredClone(raised.state);weakened.souls.a.coherence-=10;delete weakened.targets.stabilize;
 const stabilize=nativeProgressionOptions(weakened,'a','player').find(x=>x.kind==='stabilize'&&x.source==='contextual');assert.ok(stabilize);
 const stabilized=resolve(weakened,q(weakened,stabilize.targetId,stabilize.intent),'player');
 assert.equal(stabilized.result.status,'committed',JSON.stringify(stabilized.result));assert.equal(stabilized.result.success,true);assert.ok(stabilized.state.souls.a.coherence>weakened.souls.a.coherence);assert.equal(stabilized.state.souls.a.su,weakened.souls.a.su-2);assert.equal(stabilized.state.souls.a.ward.until,weakened.souls.a.ward.until);validate(stabilized.state);
 const duel=structuredClone(s);duel.actors.a.combatCoordinates={location:'yard',x:0,y:0};
 duel.actors.b={controller:'world',location:'yard',attribute:1000,proficiency:0,mana:100,knowledge:[],living:ordinaryHuman('Hostile warden'),combatCoordinates:{location:'yard',x:1,y:0},agency:{personality:{ambition:100,diligence:80,caution:0,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true}};
 Object.assign(duel.actors.b.living.health,{stamina:100,maxStamina:100});
 const strike=(actorId,opponent,seconds,damage)=>({location:'yard',progress:0,context:{actorId,description:'Local hostile contact',dc:1,cost:1,seconds,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent,damage,damageKind:'kinetic',repeatable:true}});
 duel.targets.probe=strike('a','b',1,1);const probed=resolve(duel,q(duel,'probe','attempt'),'player');assert.equal(probed.result.status,'committed');
 const threatened=probed.state;threatened.targets.interrupt=strike('b','a',2,intrinsicDurability(threatened,'a').kinetic+10);
 threatened.actors.b.agency.goals=[{id:'interrupt',targetId:'interrupt',intent:'attempt',motive:'survival',priority:100,repeat:true,done:false}];
 const ward=nativeProgressionOptions(threatened,'a','player').find(x=>x.kind==='raise-soul-ward');assert.ok(ward);
 const interrupted=q(threatened,ward.targetId,ward.intent),out=resolveEncounter(threatened,interrupted,'player');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,false);
 assert.equal(out.result.nativeExchange.interrupted,'native-preparation-interrupted');assert.ok(out.result.nativeExchange.reaction.damage>0);
 assert.equal(out.state.time,threatened.time+2);assert.equal(out.state.souls.a.ward,undefined);assert.equal(out.state.souls.a.su,threatened.souls.a.su-ward.expenditure.find(x=>x.resource==='SU').amount);
 assert.deepEqual(out.state.souls.a.proofs,threatened.souls.a.proofs);validate(out.state);assert.deepEqual(resolveEncounter(out.state,interrupted,'player'),{state:out.state,result:out.result});
});

test('earned Soul Projection peers sustain spiritual contact, restore actual coherence and resume paid manifestations',async ctx=>{
 const {soulBodyScale,soulContactPressure}=await import('./soul-refinement.mjs');
 const {embodiedCapability}=await import('./native-durability.mjs');
 const {runGmBatch,reconcileGmBatch}=await import('./gm-turn.mjs');
 const {inspectCombatComposition}=await import('./engine.mjs');
 let s=fill(projected(2,setup('F',false,2,null,true)));
 const stage=rank(s),body=embodiedCapability(s,'a');assert.equal(stage,9);
 while(sv(s).coherence<sv(s).maxCoherence){const before=sv(s).coherence;s=step(s,'stabilize');assert.ok(sv(s).coherence>before);}
 s=fill(s);
 const remaining=s.souls.a.manifestations.projection.until-s.time;
 if(remaining<24){if(remaining>0){const waited=act(s,'wait-'+remaining,'wait');assert.equal(waited.result.status,'committed');s=waited.state;}s=step(s,'project-soul');}
 // Two equally attained disposable participants, copied from one actually
 // earned current-law opening. The separately earned novice is not an
 // arbitrary rank edit. All subsequent effects use ordinary resolution.
 const novice=fill(perception(setup('F',false,2,null,true)));
 s.actors.b={...structuredClone(s.actors.a),controller:'defender'};
 s.souls.b=structuredClone(s.souls.a);
 s.actors.c={...structuredClone(novice.actors.a),controller:'novice'};
 s.souls.c=structuredClone(novice.souls.a);
 s.actors.a.attribute=s.actors.b.attribute=1000;s.actors.c.attribute=10;
 const strike=(actorId,opponent)=>({location:'yard',progress:0,context:{actorId,description:'Directed spiritual pressure',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},soulAccess:{law:'sc',minimum:9,su:20,form:'projection'},combat:{kind:'strike',opponent,damage:1800,damageKind:'spiritual',scaling:'native',repeatable:true}});
 s.targets.peerA=strike('a','b');s.targets.peerB=strike('b','a');s.targets.noviceContact=strike('a','c');
 validate(s);
 const start=s.time,records=[],snap=n=>Object.fromEntries(['a','b'].map(id=>[id,{hp:n.actors[id].living.health.hp,coherence:n.souls[id].coherence,integrity:n.souls[id].integrity,consciousness:n.souls[id].consciousness,su:n.souls[id].su}]));
 const initial=snap(s);
 const transact=(n,id,target,intent='attempt')=>{
  const request={...q(n,target,intent),actorId:id},principal=n.actors[id].controller,out=resolve(n,request,principal);
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));if(intent.startsWith('cultivate-'))assert.equal(out.result.success,true,JSON.stringify(out.result));validate(out.state);assert.deepEqual(resolve(out.state,request,principal),out);
  const batch={campaignId:n.campaignId,actorId:id,expectedRevision:n.revision,steps:[{principal,action:request,options:{worldTurns:0}}]},host=runGmBatch(n,batch);
  assert.equal(host.result.status,'committed',JSON.stringify(host.result));const comparison=structuredClone(host.state);delete comparison.history[request.requestId].result.gameplaySpan;assert.deepEqual(comparison,out.state);assert.deepEqual(reconcileGmBatch(host.state,batch,'gm').steps,host.result.steps);
  return {state:host.state,result:host.state.history[request.requestId].result};
 };
 // In the same earned opening, compare the ordinary contextual projection
 // with the stronger registered native release. The lower-power option is
 // not a substitute for the existing concentrated application.
 const local=structuredClone(s);
 local.world.entities['known-soul-novice']={kind:'person',name:'Novice',summary:'Recognised practitioner',links:[{kind:'actor',id:'c'}],revision:local.revision};
 local.world.facts['fact-known-soul-novice']={entityId:'known-soul-novice',kind:'fact',text:'Known novice',discovery:'narrative',revision:local.revision};local.actors.a.knowledge.push('fact-known-soul-novice');
 const design={soulCast:{form:'projection',opponent:'c',tempo:'quick',investment:1}},plan=inspectCombatComposition(local,'a','player',design);assert.ok(plan.ready,JSON.stringify(plan));
 const directRequest={...q(local,plan.targetId,plan.intent),inputs:plan.inputs},batch={campaignId:local.campaignId,actorId:'a',expectedRevision:local.revision,steps:[{principal:'player',action:directRequest,options:{worldTurns:0}}]},host=runGmBatch(local,batch);assert.equal(host.result.status,'committed',JSON.stringify(host.result));
 const direct=host.state.history[directRequest.requestId].result;assert.equal(direct.soulUse.suDelta,-plan.expenditure.find(x=>x.resource==='SU').amount);assert.ok(direct.combat.damage>0);assert.deepEqual(reconcileGmBatch(host.state,batch,'gm').steps,host.result.steps);validate(host.state);
 const expired=structuredClone(local);expired.time=expired.souls.a.manifestations.projection.until;assert.equal(inspectCombatComposition(expired,'a','player',design).ready,false);
 ctx.diagnostic('G01 direct projection '+JSON.stringify({output:direct.combat.offense.potentialDamage,damage:direct.combat.damage,su:-direct.soulUse.suDelta}));
 const disparity=transact(s,'a','noviceContact');
 assert.equal(disparity.state.actors.c.living.health.hp,0);assert.ok(disparity.result.combat.damage>0);
 // Both comparable practitioners pay for their attacks; actual delivered
 // HP is still fully lost. Only the native condition consequence scales.
 for(const [id,target,other] of Array.from({length:8},(_,i)=>i%2?['b','peerB','a']:['a','peerA','b'])){
  const before=s.souls[other],out=transact(s,id,target),loss=out.result.combat.damage;
  assert.equal(out.state.souls[id].su,s.souls[id].su-20);
  if(!loss){assert.equal(out.state.souls[other].coherence,before.coherence);records.push({id,loss:0,hit:out.result.combat.hit});s=out.state;continue;}assert.equal(out.state.actors[other].living.health.hp,s.actors[other].living.health.hp-loss);
  const pressure=soulContactPressure(s,s.soulLaws.sc,before,loss);
  assert.equal(pressure,Math.ceil(loss/Math.floor(Math.sqrt(soulBodyScale(s,s.soulLaws.sc,before)))));
  assert.ok(pressure<loss);assert.ok(out.state.souls[other].coherence>0);assert.equal(out.state.souls[other].coherence,before.coherence-pressure);
  assert.equal(out.state.souls[other].integrity,before.integrity);assert.equal(out.state.souls[other].consciousness,before.consciousness);
  assert.equal(out.result.soulUse.suDelta,-20);
  records.push({id,loss,pressure,remainingCoherence:out.state.souls[other].coherence,oldRuleWouldOverflow:loss>before.coherence});
  s=out.state;
 }
 assert.ok(records.some(x=>x.oldRuleWouldOverflow),JSON.stringify(records));assert.equal(records.length,8);assert.ok(records.some(x=>x.loss>0));const injured=snap(s);
 for(const id of ['a','b']){
  const before=s.souls[id].coherence,hp=s.actors[id].living.health.hp,su=s.souls[id].su;
  if(before<view(s,id,s.actors[id].controller).soul.maxCoherence){s=transact(s,id,'stabilize','cultivate-soul').state;assert.ok(s.souls[id].coherence>before);assert.equal(s.souls[id].su,su-2);}else assert.equal(s.souls[id].su,su);
  assert.equal(s.actors[id].living.health.hp,hp);
  const reserve=s.souls[id].su;s=transact(s,id,'fill','cultivate-soul').state;assert.ok(s.souls[id].su>reserve);
 }
 // Refresh the same manifested presence only if it is no longer active.
 const renew=n=>{const left=n.souls.a.manifestations.projection.until-n.time;if(left>=2)return n;if(left>0)n=transact(n,'a','wait-'+left,'wait').state;return transact(n,'a','project-soul','cultivate-soul').state;};
 s=renew(s);const recovered=snap(s);let renewed=transact(s,'a','peerA');
 for(let i=0;i<3&&!renewed.result.combat.damage;i++)renewed=transact(renew(renewed.state),'a','peerA');
 assert.ok(renewed.result.combat.damage>0,JSON.stringify(renewed.result));
 assert.equal(rank(renewed.state),stage);assert.equal(embodiedCapability(renewed.state,'a').force,body.force);
 assert.equal(renewed.state.souls.b.proofs.length,stage);
 ctx.diagnostic('Soul peer contact and native recovery '+JSON.stringify({stage,initial,records,injured,recovered,final:snap(renewed.state),elapsed:renewed.state.time-start,noviceDamage:disparity.result.combat.damage}));
});

test('early personal Soul expression interprets opened facets and resolves a new spiritual observation without granting realm or transferable mastery',async()=>{
 const {inspectSoulMethod,inspectSoulMethodApplication,inspectFormulaShare}=await import('./engine.mjs');
 let s=perception();const design={name:'Lantern of Remembered Voices',template:'analyse',facets:['facet-1','facet-2'],personal:true};
 assert.equal(inspectSoulMethod(s,'a','player',design).ready,false);
 let reveal=resolve(s,{requestId:'personal-echo-reveal',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-echo']}},'gm');s=reveal.state;s=step(s,'analyse','attempt');s=fill(s);
 const p=inspectSoulMethod(s,'a','player',design);assert.ok(p.ready,JSON.stringify(p));assert.equal(inspectSoulMethod(s,'a','player',{...design,facets:['facet-12']}).ready,false);
 const req={...q(s,p.targetId,'attempt'),inputs:p.inputs},r=resolve(s,req,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);s=r.state;assert.equal(rank(s),2);assert.equal(resolve(s,req,'player').state,s);assert.equal(view(s,'a','player').personalSoulExpressions[0].stage,'Emerging');
 const o=gm(s,{facts:{'fact-echo-detail':{entityId:'echo',text:'A second voice survives in the echo.',kind:'fact',discovery:'resolved'}},targets:{detail:{...s.targets.analyse,progress:0,context:{...s.targets.analyse.context,uses:1,successFacts:['fact-echo-detail']}}}});assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=fill(o.state);
 const use=inspectSoulMethodApplication(s,'a','player','detail',p.methodId);assert.ok(use.ready,JSON.stringify(use));const applied=resolve(s,{...q(s,'detail','attempt'),inputs:use.inputs},'player');assert.equal(applied.result.success,true,JSON.stringify(applied.result));s=applied.state;assert.ok(s.actors.a.knowledge.includes('fact-echo-detail'));assert.equal(view(s,'a','player').personalSoulExpressions[0].practicalUses,1);assert.equal(applied.result.soulUse.suDelta,-use.suCost);assert.equal(rank(s),2);validate(s);
});

test('innate Ten Thousand Minds and Eternal Soul Eyes support distinct early personal facet architecture',async()=>{
 const {inspectSoulMethod}=await import('./engine.mjs');
 for(const [traits,limit] of [[[],2],[['eternal-eyes'],3],[['ten-thousand-minds'],4]]){
  let s=setup('C',false,false,{traits,focus:'essence-architecture',advanced:true});s.embodiedAscension=true;s=perception(s);s=fill(s);s=step(step(s,'facet-3'),'facet-4');s=fill(s);
  s=observeEcho(s);s=step(s,'analyse','attempt');s=fill(s);
  const spec=n=>({name:'Confluence of Inner Voices',template:'analyse',facets:Array.from({length:n},(_,i)=>'facet-'+(i+1)),personal:true});
  for(let n=2;n<=4;n++)assert.equal(inspectSoulMethod(s,'a','player',spec(n)).ready,n<=limit,traits.join()+': '+n);
  const p=inspectSoulMethod(s,'a','player',spec(limit)),req={...q(s,p.targetId,'attempt'),inputs:p.inputs},out=resolve(s,req,'player');
  assert.equal(out.result.success,true,JSON.stringify(out.result));assert.equal(out.result.soulUse.suDelta,-p.suCost);assert.equal(rank(out.state),2);assert.equal(view(out.state,'a','player').personalSoulExpressions[0].facets.length,limit);assert.deepEqual(resolve(out.state,req,'player'),out);validate(out.state);
 }
});

test('personal Soul perception evolves from a practical discovery through additional opened facets and native congenital control',async()=>{
 const {inspectSoulMethod,inspectSoulMethodApplication}=await import('./engine.mjs');
 for(const [traits,limit] of [[[],2],[['eternal-eyes'],3],[['ten-thousand-minds'],4]]){
  let s=setup('C',false,false,{traits,focus:'essence-architecture',advanced:true});s.embodiedAscension=true;s=perception(s);s=fill(s);s=step(step(s,'facet-3'),'facet-4');s=fill(s);s=observeEcho(s);s=step(s,'analyse','attempt');s=fill(s);
  const root={name:'Inner lantern',template:'analyse',facets:['facet-1'],personal:true};
  const p=inspectSoulMethod(s,'a','player',root);assert.ok(p.ready,JSON.stringify(p));
  const prove=resolve(s,{...q(s,p.targetId,'attempt'),inputs:p.inputs},'player');assert.equal(prove.result.success,true,JSON.stringify(prove.result));s=fill(prove.state);
  const child={name:'Chorus lantern',template:'detail',facets:Array.from({length:limit},(_,i)=>'facet-'+(i+1)),personal:true,evolves:p.methodId};
  assert.equal(inspectSoulMethod(s,'a','player',{...child,template:'analyse'}).ready,false);
  const o=gm(s,{facts:{'fact-echo-detail':{entityId:'echo',text:'A second voice survives in the echo.',kind:'fact',discovery:'resolved'},'fact-echo-depth':{entityId:'echo',text:'A third voice lies below the echo.',kind:'fact',discovery:'resolved'}},targets:{detail:{...s.targets.analyse,progress:0,context:{...s.targets.analyse.context,uses:1,successFacts:['fact-echo-detail']}},depth:{...s.targets.analyse,progress:0,context:{...s.targets.analyse.context,uses:1,successFacts:['fact-echo-depth']}}}});assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=fill(o.state);
  assert.equal(inspectSoulMethod(s,'a','player',child).ready,false);
  const use=inspectSoulMethodApplication(s,'a','player','detail',p.methodId);assert.ok(use.ready,JSON.stringify(use));const observed=resolve(s,{...q(s,'detail','attempt'),inputs:use.inputs},'player');assert.equal(observed.result.success,true,JSON.stringify(observed.result));s=fill(observed.state);
  for(const bad of [{...child,facets:['facet-1']},{...child,facets:['facet-2','facet-3']},{...child,evolves:'original-soul-unknown'},{...child,template:'analyse'}])assert.equal(inspectSoulMethod(s,'a','player',bad).ready,false);
  // In a parallel disposable opening the GM can portray an independent
  // practitioner's choice using exactly the same proof and application owners.
  {const n=structuredClone(s);n.actors.a.controller='world';n.actors.a.agency={personality:{ambition:90,diligence:80,caution:20,compassion:40,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'};
   // Ordinary scene actions are equally available to the narrator. The
   // source still has to be local, known and finite; no player impersonation.
   const direct={...q(n,'depth','attempt'),requestId:'npc-direct-observation'};
   assert.equal(resolve(n,direct,'player').result.reason,'unauthorized');
   const ordinary=resolve(n,direct,'gm');assert.equal(ordinary.result.success,true,JSON.stringify(ordinary.result));assert.ok(ordinary.state.actors.a.knowledge.includes('fact-echo-depth'));assert.ok(ordinary.result.soulUse.suDelta<0);assert.deepEqual(resolve(ordinary.state,direct,'gm'),ordinary);
   const deprived=structuredClone(n);deprived.souls.a.su=0;assert.equal(resolve(deprived,direct,'gm').result.reason,'soul-units');
   const p=inspectSoulMethod(n,'a','gm',child);assert.ok(p.ready,JSON.stringify(p));assert.throws(()=>inspectSoulMethod(n,'a','player',child),/unauthorized/);
   const req={...q(n,p.targetId,'attempt'),inputs:p.inputs};assert.equal(resolve(n,req,'player').result.reason,'unauthorized');
   const out=resolve(n,req,'gm');assert.equal(out.result.success,true,JSON.stringify(out.result));assert.equal(out.result.soulUse.suDelta,-p.suCost);assert.deepEqual(resolve(out.state,req,'gm'),out);
   const fresh=structuredClone(out.state);fresh.souls.a.su=s.souls.a.su;
   const app=inspectSoulMethodApplication(fresh,'a','gm','depth',p.methodId);assert.ok(app.ready,JSON.stringify(app));const r=resolve(fresh,{...q(fresh,'depth','attempt'),inputs:app.inputs},'gm');assert.equal(r.result.success,true,JSON.stringify(r.result));assert.equal(r.result.personalExpression.practical,true);assert.equal(r.result.soulUse.suDelta,-app.suCost);assert.ok(r.state.actors.a.knowledge.includes('fact-echo-depth'));validate(r.state);
  }
  if(limit===2){const n=structuredClone(s);delete n.targets.depth;n.actors.a.controller='world';n.actors.a.agency={personality:{ambition:90,diligence:80,caution:20,compassion:40,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'};const r=resolve(n,q(n,'a','npc-turn'),'world');assert.equal(r.result.success,true,JSON.stringify(r.result));const id=r.result.personalExpression?.method;assert.ok(id&&id!==p.methodId);assert.ok(r.state.world.entities[id].links.some(k=>k.kind==='entity'&&k.id===p.methodId));validate(r.state);}
  const next=inspectSoulMethod(s,'a','player',child);assert.ok(next.ready,JSON.stringify(next));const req={...q(s,next.targetId,'attempt'),inputs:next.inputs},evolved=resolve(s,req,'player');assert.equal(evolved.result.success,true,JSON.stringify(evolved.result));assert.equal(evolved.result.soulUse.suDelta,-next.suCost);assert.deepEqual(resolve(evolved.state,req,'player'),evolved);s=fill(evolved.state);
  const signature=view(s,'a','player').personalSoulExpressions.find(x=>x.id===next.methodId);assert.equal(signature.stage,'Evolved');assert.equal(signature.evolvesFrom,p.methodId);assert.equal(signature.facets.length,limit);assert.equal(rank(s),2);
  const deeper=inspectSoulMethodApplication(s,'a','player','depth',next.methodId);assert.ok(deeper.ready,JSON.stringify(deeper));const out=resolve(s,{...q(s,'depth','attempt'),inputs:deeper.inputs},'player');assert.equal(out.result.success,true,JSON.stringify(out.result));assert.equal(out.result.soulUse.suDelta,-deeper.suCost);assert.ok(out.state.actors.a.knowledge.includes('fact-echo-depth'));validate(out.state);
 }
});

test('personal Soul focus can be manifested through an earned local presence, at a separately paid cost',async()=>{
 const {inspectSoulMethod,inspectSoulMethodApplication}=await import('./engine.mjs');
 let s=projected(2);s=observeEcho(s);s=step(s,'analyse','attempt');s=fill(s);
 if(!sv(s).manifestations.projection.active)s=step(s,'project-soul');
 const design={name:'Lantern of the Projected Soul',template:'analyse',facets:['facet-1','facet-2'],personal:true,form:'projection'};
 const expired=structuredClone(s);expired.time=expired.souls.a.manifestations.projection.until;
 assert.equal(inspectSoulMethod(expired,'a','player',design).ready,false);
 assert.equal(inspectSoulMethod(s,'a','player',{...design,form:'split'}).ready,false);
 const p=inspectSoulMethod(s,'a','player',design);assert.ok(p.ready,JSON.stringify(p));assert.equal(p.suCost,7);
 const request={...q(s,p.targetId,'attempt'),inputs:p.inputs},made=resolve(s,request,'player');assert.equal(made.result.success,true,JSON.stringify(made.result));assert.equal(made.result.soulUse.suDelta,-7);assert.deepEqual(resolve(made.state,request,'player'),made);s=made.state;
 const v=view(s,'a','player').personalSoulExpressions.find(x=>x.id===p.methodId);assert.equal(v.presence,'projection');
 {const {prepareSoul,applySoul}=await import('./soul.mjs');let n=fill(s);n.soulLaws.sc=withSoulRefinement(n.soulLaws.sc);n.embodiedAscension=true;n.souls.a.integrity=65;n.souls.a.consciousness=50;n.souls.a.essence=Math.max(n.souls.a.essence,5);
  if(!sv(n).manifestations.projection.active)n=step(n,'project-soul');
  const target=t('restore-personal-identity',{subject:p.methodId,su:12,cost:0,seconds:6}),request={actorId:'a'},plan=prepareSoul(n,request,target);
  assert.ok(plan.restoration,JSON.stringify(plan));const stale=structuredClone(n);stale.time=stale.souls.a.manifestations.projection.until;assert.ok(prepareSoul(stale,request,target).reason);
  const before=structuredClone(n);const failed=structuredClone(n);applySoul(failed,request,plan,false);assert.equal(failed.souls.a.integrity,65);assert.equal(failed.souls.a.essence,before.souls.a.essence-5);
  const out=applySoul(n,request,plan,true);assert.equal(n.souls.a.integrity,75);assert.equal(n.souls.a.consciousness,60);assert.equal(n.souls.a.su,before.souls.a.su-14);assert.equal(n.souls.a.essence,before.souls.a.essence-5);assert.deepEqual(n.actors.a.living.health,before.actors.a.living.health);assert.equal(rank(n),9);assert.equal(out.identityRestoration.method,p.methodId);
 }
 {const {inspectCombatComposition}=await import('./engine.mjs');const composition={soulCast:{form:'projection',investment:1,method:p.methodId}},n=fill(s);
  const cast=inspectCombatComposition(n,'a','player',composition);assert.ok(cast.ready,JSON.stringify(cast));
  assert.equal(inspectCombatComposition(n,'a','player',{soulCast:{...composition.soulCast,method:'unknown'}}).ready,false);
  const req={...q(n,cast.targetId,'attempt'),inputs:cast.inputs},guard=resolve(n,req,'player');assert.equal(guard.result.status,'committed',JSON.stringify(guard.result));assert.equal(guard.result.success,true);assert.equal(guard.result.soulUse.suDelta,-7);assert.equal(guard.result.combat.kind,'guard');assert.deepEqual(resolve(guard.state,req,'player'),guard);validate(guard.state);
 }
 const reg=gm(s,{facts:{'fact-projection-depth':{entityId:'echo',kind:'fact',discovery:'resolved',text:'The echo is layered.'}},targets:{'projection-depth':{...s.targets.analyse,progress:0,context:{...s.targets.analyse.context,uses:1,successFacts:['fact-projection-depth']}}}});assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=fill(reg.state);
 if(!sv(s).manifestations.projection.active)s=step(s,'project-soul');
 const app=inspectSoulMethodApplication(s,'a','player','projection-depth',p.methodId);assert.ok(app.ready,JSON.stringify(app));
 const out=resolve(s,{...q(s,'projection-depth','attempt'),inputs:app.inputs},'player');assert.equal(out.result.success,true);assert.equal(out.result.soulUse.suDelta,-app.suCost);assert.ok(out.state.actors.a.knowledge.includes('fact-projection-depth'));assert.equal(rank(out.state),9);validate(out.state);
});

test('an earned personal Soul expression evolves into a pure astral method without moving the body or learning undisclosed facts',async()=>{
 const {inspectSoulMethod,inspectSoulMethodApplication}=await import('./engine.mjs');
 let s=astralReady();s=recharge(s,'astralFill',200);
 const task=(description,fact,remote=false)=>({location:remote?'yard':'astral',progress:0,context:{actorId:'a',description,dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:['fact-world'],successFacts:[fact]},soulAccess:{law:'sc',minimum:remote?17:2,su:3,...(remote?{form:'astral'}:{})}});
 const facts=Object.fromEntries(['local-root','local-detail','remote-root','remote-detail'].map(k=>['fact-'+k,{entityId:k.startsWith('remote')?'yard':'astral',kind:'fact',discovery:'resolved',text:k}]));
 const reg=gm(s,{facts,targets:{'local-root':task('Study a local echo','fact-local-root'),'local-detail':task('Interpret another echo','fact-local-detail'),'remote-root':task('Study the linked realm','fact-remote-root',true),'remote-detail':task('Interpret the linked realm','fact-remote-detail',true)}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;s=step(s,'local-root','attempt');
 const design={name:'Silver echo',template:'local-root',facets:['facet-1','facet-2'],personal:true};
 function apply(p){assert.ok(p.ready,JSON.stringify(p));const req={...q(s,p.targetId,'attempt'),inputs:p.inputs},out=resolve(s,req,'player');assert.equal(out.result.success,true,JSON.stringify(out.result));assert.equal(out.result.soulUse.suDelta,-p.suCost);assert.deepEqual(resolve(out.state,req,'player'),out);s=out.state;validate(s);}
 const root=inspectSoulMethod(s,'a','player',design);apply(root);apply(inspectSoulMethodApplication(s,'a','player','local-detail',root.methodId));s=step(s,'remote-root','attempt');
 const child={...design,name:'Silver astral echo',template:'remote-root',form:'astral',evolves:root.methodId};
 assert.equal(inspectSoulMethod(s,'a','player',{...child,template:'local-root'}).ready,false);
 const branch=inspectSoulMethod(s,'a','player',child);apply(branch);
 assert.equal(s.actors.a.location,'astral');assert.equal(s.actors.a.knowledge.includes('fact-remote-detail'),false);
 const preview=inspectSoulMethodApplication(s,'a','player','remote-detail',branch.methodId);assert.ok(preview.ready,JSON.stringify(preview));
 const moved=structuredClone(s);moved.actors.a.location='yard';assert.equal(inspectSoulMethodApplication(moved,'a','player','remote-detail',branch.methodId).ready,false);
 apply(preview);assert.ok(s.actors.a.knowledge.includes('fact-remote-detail'));assert.equal(s.actors.a.location,'astral');assert.equal(rank(s),17);assert.equal(view(s,'a','player').personalSoulExpressions.find(x=>x.id===branch.methodId).stage,'Evolved');
});


test('an individually shaped Soul chorus links actual contacts and shares finite spiritual pressure without duplicate bodily harm',async()=>{
 const {soulAfter,prepareSoulAccess}=await import('./soul.mjs');const {soulContactPressure}=await import('./soul-refinement.mjs');
 let s=domain(2);s.soulLaws.sc=withSoulRefinement(s.soulLaws.sc);s.embodiedAscension=true;s=fill(s);
 for(const [kind,form] of [['project-soul','projection'],['incarnate-soul','incarnation'],['split-soul','split'],['raise-soul-domain','domain']])if(!sv(s).manifestations[form].active)s=step(s,kind);
 s=fill(s);const novice=fill(perception(setup('F',false,2,null,true)));for(const id of ['b','c','d']){s.actors[id]={...structuredClone(novice.actors.a),controller:id};s.souls[id]=structuredClone(novice.souls.a);}
 const expression={id:'hollow-bells',owner:'a',name:'Chorus of Hollow Bells',appearance:'Three bronze funeral bells trailing pale cords'};
 const strike=id=>({location:'yard',progress:0,context:{actorId:'a',description:'Ring a spiritual bell',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},soulAccess:{law:'sc',minimum:12,su:3,form:'domain',chorus:expression.id},combat:{kind:'strike',opponent:id,damage:1,damageKind:'spiritual',scaling:'native',repeatable:true}});
 const registered=gm(s,{targets:{chorus:t('manifest-soul-chorus',{expression,su:18,seconds:3}),ringB:strike('b'),ringC:strike('c')}});assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;
 assert.equal(prepareSoulAccess(s,{actorId:'a'},s.targets.ringB).reason,'soul-presence-inactive');const req=q(s,'chorus'),out=resolve(s,req,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.ok(out.result.success);assert.equal(out.state.souls.a.su,s.souls.a.su-18);assert.deepEqual(resolve(out.state,req,'player'),out);s=out.state;assert.deepEqual(s.souls.a.manifestations.chorus.links,[]);assert.ok(!prepareSoulAccess(s,{actorId:'a'},s.targets.ringB).reason);reject(s,'chorus');
 // Use the same shared incoming soul owner with actual recorded bodily loss;
 // the separate finite pressure is never another physical hit.
 const scene={combatImpact:true,location:'yard',chorusContact:{owner:'a',id:expression.id}},physical={onSuccess:{damage:8,damageKind:'spiritual'}},contact=(n,id)=>{n.actors[id].living.health.hp-=8;return soulAfter(n,id,scene,physical,true,{hpDelta:-8});};
 for(const id of ['b','c','d']){s.souls[id].su=0;s.souls[id].coherence=Math.min(s.souls[id].coherence,20);}
 const first=contact(s,'b');assert.equal(first.chorus.linked,true);assert.deepEqual(first.chorus.echoes,[]);const second=contact(s,'c');assert.equal(second.chorus.linked,true);assert.deepEqual(second.chorus.echoes,[]);
 const baseline=structuredClone(s),healthC=s.actors.c.living.health.hp,healthD=s.actors.d.living.health.hp,third=contact(s,'b'),p=third.chorus;
 assert.equal(p.echoes.length,1);assert.equal(p.echoes[0].actorId,'c');assert.equal(p.primary+p.echoes[0].pressure,p.pressure);assert.equal(p.pressure,soulContactPressure(baseline,baseline.soulLaws.sc,baseline.souls.b,8));
 assert.equal(s.actors.c.living.health.hp,healthC);assert.equal(s.actors.d.living.health.hp,healthD);assert.deepEqual(s.souls.d,baseline.souls.d);assert.ok(s.souls.c.coherence<baseline.souls.c.coherence||s.souls.c.integrity<baseline.souls.c.integrity);assert.equal(s.souls.a.manifestations.personalChoruses[expression.id].transmissions,1);validate(s);
 const distant=structuredClone(s);distant.actors.c.location='elsewhere';assert.deepEqual(contact(distant,'b').chorus.echoes,[]);
 const expired=structuredClone(s);expired.time=expired.souls.a.manifestations.chorus.until;assert.equal(prepareSoulAccess(expired,{actorId:'a'},expired.targets.ringB).reason,'soul-presence-inactive');const boundary=structuredClone(expired);assert.ok(contact(boundary,'b').chorus);expired.time++;assert.equal(contact(expired,'b').chorus,undefined);
});


test('a personal Soul chorus is delivered through real paid strikes and echoes only to previously struck souls',async()=>{
 const {inspectCombatComposition}=await import('./engine.mjs');
 let s=projected(2,setup('F',false,2,null,true));s=step(s,'incarnate-soul');s=step(s,'incarnation');s=step(s,'split-soul');s=step(s,'multiplicity');s=fill(s);
 for(const [kind,form] of [['project-soul','projection'],['incarnate-soul','incarnation'],['split-soul','split']])if(!sv(s).manifestations[form].active)s=step(s,kind);
 s=step(s,'raise-soul-domain');s=step(s,'dominion');s=fill(s);
 for(const [kind,form] of [['project-soul','projection'],['incarnate-soul','incarnation'],['split-soul','split'],['raise-soul-domain','domain']])if(!sv(s).manifestations[form].active)s=step(s,kind);
 s.actors.a.attribute=1000;s.actors.a.combatCoordinates={location:'yard',x:0,y:0};
 const entities={},facts={};for(const [i,id] of ['b','c','d'].entries()){s.actors[id]={...structuredClone(s.actors.a),controller:id,attribute:10,combatCoordinates:{location:'yard',x:i+1,y:0}};s.souls[id]=structuredClone(s.souls.a);entities['soul-peer-'+id]={kind:'person',name:'Peer '+id,summary:'Recognised spiritual practitioner',links:[{kind:'actor',id}]};facts['fact-peer-'+id]={entityId:'soul-peer-'+id,kind:'fact',text:'Known peer '+id,discovery:'narrative'};}
 const expression={id:'three-bells',owner:'a',name:'Three Bells of the Funeral Procession',appearance:'Floating bronze bells and cords of white silk'};
 const cast=id=>({location:'yard',progress:0,context:{actorId:'a',description:'A bell rings against the target soul',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},soulAccess:{law:'sc',minimum:12,su:20,form:'domain',chorus:expression.id},combat:{kind:'strike',opponent:id,damage:1800,damageKind:'spiritual',scaling:'native',repeatable:true}});
 const focus={id:expression.id,owner:'a',application:{id:'single-bell',name:'The Last Toll',mode:'focus'}},dispersion={id:expression.id,owner:'a',application:{id:'scattered-bells',name:'Funeral of Ten Thousand Echoes',mode:'dispersion'}};
 const named=(id,application)=>({...cast(id),soulAccess:{...cast(id).soulAccess,chorusApplication:application}});
 const reg=gm(s,{entities,facts,targets:{'three-bells':t('manifest-soul-chorus',{expression,su:18,seconds:3}),'bell-b':cast('b'),'bell-c':cast('c'),'develop-focus':t('develop-soul-chorus',{expression:focus,su:8,seconds:3}),'develop-dispersion':t('develop-soul-chorus',{expression:dispersion,su:8,seconds:3}),'bell-focus':named('b','single-bell'),'bell-dispersion':named('b','scattered-bells'),'release-bell-c':t('release-soul-chorus',{expression:{id:expression.id,owner:'a',link:'c'},su:2,seconds:3}),'release-bell-d':t('release-soul-chorus',{expression:{id:expression.id,owner:'a',link:'d'},su:2,seconds:3}),'dismiss-bells':t('release-soul-chorus',{expression:{id:expression.id,owner:'a'},su:2,seconds:3}),'peer-raise-ward':t('raise-soul-ward',{su:10}),'peer-lower-ward':t('lower-soul-ward')}});assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;for(const id of ['b','c','d'])s.actors.a.knowledge.push('fact-peer-'+id);validate(s);
 reject(s,'develop-focus');s=step(s,'three-bells');reject(s,'develop-focus');const choice={soulCast:{form:'domain',opponent:'b',tempo:'quick',investment:1,chorus:expression.id}};assert.ok(inspectCombatComposition(s,'a','player',choice).ready);
 const chorusOpening=structuredClone(s);
 for(const [i,target] of ['bell-b','bell-c','bell-b'].entries()){const before=s,request=q(s,target,'attempt'),out=resolve(s,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.ok(out.result.success);assert.ok(out.result.combat.damage>0);assert.equal(out.result.soulUse.suDelta,-24);assert.deepEqual(resolve(out.state,request,'player'),out);const echo=out.result.combat.soulChorus;assert.ok(echo,JSON.stringify(out.result.combat));assert.equal(echo.linked,true);
  if(i<2)assert.deepEqual(echo.echoes,[]);else{assert.equal(echo.echoes[0].actorId,'c');assert.equal(echo.primary+echo.echoes[0].pressure,echo.pressure);assert.equal(out.state.actors.c.living.health.hp,before.actors.c.living.health.hp);assert.ok(out.state.souls.c.coherence<before.souls.c.coherence||out.state.souls.c.integrity<before.souls.c.integrity);}
  assert.deepEqual(out.state.souls.d,before.souls.d);s=out.state;validate(s);
  if(i===1){
   // Branch from the two actually landed contacts. The linked peer, not the
   // caster, may spend its own SU and action to close the hostile resonance.
   const {prepareSoul}=await import('./soul.mjs');
   const request={...q(s,'peer-raise-ward'),actorId:'c'};
   const beforeWard=structuredClone(s),plan=prepareSoul(s,request,s.targets['peer-raise-ward']);
   assert.ok(!plan.reason,JSON.stringify(plan));assert.ok(plan.p.su>0);assert.deepEqual(s,beforeWard);
   const warded=resolve(s,request,'c');assert.ok(warded.result.success,JSON.stringify(warded.result));
   assert.equal(warded.result.soulCultivation.ward.severedLinks,1);assert.equal(warded.state.souls.c.su,s.souls.c.su-plan.p.su);
   assert.deepEqual(warded.state.souls.a.manifestations.chorus.links,['b']);
   assert.deepEqual(warded.state.souls.a.manifestations.personalChoruses,s.souls.a.manifestations.personalChoruses);
   assert.deepEqual(resolve(warded.state,request,'c'),warded);validate(warded.state);
   const isolated=act(warded.state,'bell-b','attempt');assert.ok(isolated.result.success,JSON.stringify(isolated.result));
   assert.deepEqual(isolated.result.combat.soulChorus.echoes,[]);assert.deepEqual(isolated.state.souls.c,warded.state.souls.c);
   const lowered=resolve(isolated.state,{...q(isolated.state,'peer-lower-ward'),actorId:'c'},'c');assert.ok(lowered.result.success,JSON.stringify(lowered.result));
   const renewed=act(lowered.state,'bell-c','attempt');assert.ok(renewed.result.success,JSON.stringify(renewed.result));
   assert.equal(renewed.result.combat.soulChorus.linked,true);assert.deepEqual(renewed.state.souls.a.manifestations.chorus.links,['b','c']);validate(renewed.state);
   // A living linked opponent may independently complete its own ward
   // during the incoming attack's longer preparation. A freshly severed
   // link cannot distribute that contact to its other former peer.
   {
    let duel=structuredClone(chorusOpening);const peer=duel.actors.c;
    peer.controller='world';peer.agency={personality:{ambition:10,diligence:100,caution:100,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true};
    // Witness each actual contact once. A second pre-ward hit can destroy
    // the defender's coherence and make native ward formation impossible.
    for(const id of ['bell-b','bell-c']){const observed=resolve(duel,q(duel,id,'attempt'),'player');assert.equal(observed.result.status,'committed',JSON.stringify(observed.result));assert.ok(observed.result.success,JSON.stringify(observed.result));duel=observed.state;}
    assert.ok(duel.actors.c.living.health.hp>0);assert.deepEqual(duel.souls.a.manifestations.chorus.links,['b','c']);
    duel.actors.c.agency.goals=[{id:'sever-linked-contact',targetId:'peer-raise-ward',intent:'cultivate-soul',motive:'survival',priority:100,repeat:false,done:false}];
    const {prepareSoul}=await import('./soul.mjs'),ward=prepareSoul(duel,{actorId:'c',targetId:'peer-raise-ward'},duel.targets['peer-raise-ward']);assert.equal(ward.reason,undefined,JSON.stringify(ward));
    // The same observed peer can defend against an indirect transmission
    // when the direct target has no independently executable response.
    const {chorusEchoRecipients}=await import('./soul-manifestation.mjs');
    assert.deepEqual(chorusEchoRecipients(duel,'a','b',expression.id,undefined,2),['c']);
    const secondary=structuredClone(duel),echoRequest=q(secondary,'bell-b','attempt');
    const protectedPeer=resolveEncounter(secondary,echoRequest,'player');
    assert.equal(protectedPeer.result.status,'committed',JSON.stringify(protectedPeer.result));
    const echoReaction=protectedPeer.result.combat.exchange?.reaction;
    assert.equal(echoReaction?.actorId,'c',JSON.stringify(protectedPeer.result));
    assert.equal(echoReaction.kind,'soul-ward');assert.equal(echoReaction.established,true);
    assert.equal(protectedPeer.state.time,secondary.time+2);assert.equal(protectedPeer.state.revision,secondary.revision+2);
    assert.equal(protectedPeer.state.souls.c.su,secondary.souls.c.su-ward.p.su);
    for(const k of ['coherence','integrity','consciousness'])assert.equal(protectedPeer.state.souls.c[k],secondary.souls.c[k]);
    assert.equal(protectedPeer.state.actors.c.living.health.hp,secondary.actors.c.living.health.hp);
    assert.deepEqual(protectedPeer.state.souls.a.manifestations.chorus.links,['b']);
    assert.deepEqual(protectedPeer.result.combat.soulChorus?.echoes??[],[]);
    assert.deepEqual(protectedPeer.state.souls.d,secondary.souls.d);
    assert.equal(protectedPeer.state.souls.a.su,secondary.souls.a.su-24);
    assert.equal(protectedPeer.state.souls.a.manifestations.personalChoruses[expression.id].transmissions,secondary.souls.a.manifestations.personalChoruses[expression.id].transmissions);
    const echoReplay=resolveEncounter(protectedPeer.state,echoRequest,'player');
    assert.deepEqual(echoReplay.state,protectedPeer.state);assert.deepEqual(echoReplay.result,protectedPeer.result);validate(protectedPeer.state);
    // Both already linked, independently informed practitioners choose
    // their own faster wards at the same instant. Neither receives
    // another turn, extra time, or the other's SU.
    {
     const group=structuredClone(duel);
     group.actors.b.controller='world';
     group.actors.b.agency=structuredClone(group.actors.c.agency);
     // Give b its own prior witnessed threat, not c's copied memory.
     group.actors.b.agency.memory=[];
     // Replay real contacts from the original opening with both actors
     // independently controlled from the outset.
     let both=structuredClone(chorusOpening);
     for(const id of ['b','c']){
      both.actors[id].controller='world';
      both.actors[id].agency=structuredClone(group.actors[id].agency);
      both.actors[id].agency.memory=[];both.actors[id].agency.goals=[];
     }
     for(const id of ['bell-b','bell-c']){
      const observed=resolve(both,q(both,id,'attempt'),'player');
      assert.equal(observed.result.status,'committed',JSON.stringify(observed.result));
      assert.ok(observed.result.success,JSON.stringify(observed.result));both=observed.state;
     }
     const plans={};
     for(const id of ['b','c']){
      both.actors[id].agency.goals=[{id:'defend-own-link',targetId:'peer-raise-ward',intent:'cultivate-soul',motive:'survival',priority:100,repeat:false,done:false}];
      plans[id]=prepareSoul(both,{actorId:id,targetId:'peer-raise-ward'},both.targets['peer-raise-ward']);
      assert.equal(plans[id].reason,undefined,JSON.stringify(plans[id]));
     }
     validate(both);
     const request=q(both,'bell-b','attempt'),settled=resolveEncounter(both,request,'player');
     assert.equal(settled.result.status,'committed',JSON.stringify(settled.result));
     const exchange=settled.result.combat.exchange;
     assert.deepEqual(exchange.reactions?.map(x=>x.actorId),['b','c'],JSON.stringify(exchange));
     assert.ok(exchange.reactions.every(x=>x.kind==='soul-ward'&&x.established&&x.at===both.time+plans.b.action.seconds));
     assert.equal(settled.state.time,both.time+2);assert.equal(settled.state.revision,both.revision+3);
     assert.equal(settled.state.souls.c.su,both.souls.c.su-plans.c.p.su);
     // Primary defence may spend additional reserve during actual impact.
     assert.ok(settled.state.souls.b.su<=both.souls.b.su-plans.b.p.su);
     assert.equal(settled.state.souls.c.ward.until,exchange.reactions[1].at+300);
     assert.equal(settled.state.actors.c.living.health.hp,both.actors.c.living.health.hp);
     assert.deepEqual(settled.result.combat.soulChorus?.echoes??[],[]);
     assert.ok(!settled.state.souls.a.manifestations.chorus.links.includes('c'));
     assert.deepEqual(settled.state.souls.d,both.souls.d);
     assert.equal(settled.state.souls.a.su,both.souls.a.su-24);
     assert.deepEqual(resolveEncounter(settled.state,request,'player'),settled);validate(settled.state);
    }
    // An unlearned application cannot expose another recipient.
    assert.deepEqual(chorusEchoRecipients(duel,'a','b',expression.id,'unknown-application',2),[]);
    validate(duel);const request=q(duel,'bell-c','attempt'),out=resolveEncounter(duel,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));
    const response=out.result.combat.exchange?.reaction;assert.equal(response?.kind,'soul-ward',JSON.stringify(out.result));assert.equal(response.established,true);assert.equal(response.at,duel.time+ward.action.seconds);
    assert.equal(out.state.time,duel.time+2);assert.equal(out.state.revision,duel.revision+2);
    assert.ok(out.state.souls.c.su<=duel.souls.c.su-ward.p.su);assert.equal(out.state.souls.c.ward.until,response.at+300);
    assert.equal(out.state.souls.a.su,duel.souls.a.su-24);
    assert.deepEqual(out.result.combat.soulChorus?.echoes??[],[]);assert.deepEqual(out.state.souls.b,duel.souls.b);assert.deepEqual(out.state.souls.d,duel.souls.d);
    assert.equal(out.state.souls.a.manifestations.personalChoruses[expression.id].transmissions,duel.souls.a.manifestations.personalChoruses[expression.id].transmissions);
    const replay=resolveEncounter(out.state,request,'player');assert.deepEqual(replay.state,out.state);assert.deepEqual(replay.result,out.result);validate(out.state);
   }
  }
 }
 assert.deepEqual(s.souls.a.manifestations.chorus.links,['b','c']);assert.equal(s.souls.a.manifestations.personalChoruses[expression.id].transmissions,1);
 const {soulManifestationPresence,planChorusContact,severChorusLinks}=await import('./soul-manifestation.mjs'),{prepareSoulAccess}=await import('./soul.mjs');
 // The source can voluntarily release only an actual link or dismiss its
 // entire chorus, without granting a fresh domain or losing earned mastery.
 {
  const branch=structuredClone(s),prior=structuredClone(branch.souls.a.manifestations.personalChoruses),until=branch.souls.a.manifestations.chorus.until;
  reject(branch,'release-bell-d');
  const available=nativeProgressionOptions(branch,'a','player').filter(x=>x.kind==='release-soul-chorus');
  const generated=available.find(x=>x.link==='b');assert.ok(generated,JSON.stringify(available));assert.equal(generated.source,'contextual');assert.equal(generated.subject,expression.id);
  const contextual=act(branch,generated.targetId);assert.ok(contextual.result.success,JSON.stringify(contextual.result));assert.deepEqual(contextual.state.souls.a.manifestations.chorus.links,['c']);validate(contextual.state);
  assert.equal(available.some(x=>x.link==='d'),false);

  const unauthorized=resolve(branch,{...q(branch,'release-bell-c'),actorId:'c'},'c');assert.notEqual(unauthorized.result.status,'committed');
  const request=q(branch,'release-bell-c'),released=resolve(branch,request,'player');assert.ok(released.result.success,JSON.stringify(released.result));
  assert.deepEqual(released.result.soulCultivation.chorusRelease,{id:expression.id,released:['c'],dismissed:false,remaining:1});
  assert.equal(released.state.souls.a.su,branch.souls.a.su-2);assert.equal(released.state.souls.a.manifestations.chorus.until,until);
  assert.deepEqual(released.state.souls.a.manifestations.personalChoruses,prior);assert.deepEqual(released.state.souls.c,branch.souls.c);
  assert.deepEqual(resolve(released.state,request,'player'),released);validate(released.state);
  assert.deepEqual(planChorusContact(released.state,'a','b',expression.id,100).others,[]);
  const ended=act(released.state,'dismiss-bells');assert.ok(ended.result.success,JSON.stringify(ended.result));
  assert.equal(ended.result.soulCultivation.chorusRelease.dismissed,true);assert.equal(ended.state.souls.a.manifestations.chorus,undefined);
  assert.deepEqual(ended.state.souls.a.manifestations.personalChoruses,prior);assert.equal(ended.state.souls.a.manifestations.domain.until,until);
  const raised=act(ended.state,'three-bells');assert.ok(raised.result.success,JSON.stringify(raised.result));
  assert.equal(raised.state.souls.a.su,ended.state.souls.a.su-18);assert.equal(raised.state.souls.a.manifestations.chorus.until,until);
  assert.deepEqual(raised.state.souls.a.manifestations.chorus.links,[]);assert.deepEqual(raised.state.souls.a.manifestations.personalChoruses,prior);validate(raised.state);
  const latent=structuredClone(branch);latent.actors.c.location='elsewhere';assert.equal(severChorusLinks(latent,'c'),1);latent.actors.c.location='yard';
  assert.deepEqual(planChorusContact(latent,'a','b',expression.id,100).others,[]);assert.deepEqual(latent.souls.a.manifestations.personalChoruses,prior);
 }

 const ordinary={context:{seconds:2},soulAccess:{law:'sc',minimum:2,su:1}};
 const expiry=s.souls.a.manifestations.chorus.until,expired=structuredClone(s);expired.time=expiry;
 const base=prepareSoulAccess(expired,{actorId:'a'},ordinary),boost=prepareSoulAccess(s,{actorId:'a'},ordinary);
 assert.equal(base.presence,undefined);assert.equal(boost.presence.foundation,expression.id);assert.equal(base.su,boost.su);assert.ok(boost.presence.outputPercent>0);
 const learn=q(s,'develop-focus'),learned=resolve(s,learn,'player');assert.ok(learned.result.success,JSON.stringify(learned.result));assert.equal(learned.state.souls.a.su,s.souls.a.su-8);assert.equal(learned.state.souls.a.manifestations.chorus.until,expiry);assert.deepEqual(resolve(learned.state,learn,'player'),learned);s=learned.state;reject(s,'develop-focus');
 s=step(s,'develop-dispersion');assert.equal(s.souls.a.manifestations.chorus.until,expiry);
 const root=s.souls.a.manifestations.personalChoruses[expression.id];assert.deepEqual(Object.keys(root.applications),['single-bell','scattered-bells']);
 const concentrated=planChorusContact(s,'a','b',expression.id,100,'single-bell'),scattered=planChorusContact(s,'a','b',expression.id,100,'scattered-bells');
 assert.equal(concentrated.primary,100);assert.deepEqual(concentrated.others,[]);assert.equal(scattered.primary,25);assert.deepEqual(scattered.others,[{actorId:'c',pressure:75}]);
 const {chorusEchoRecipients}=await import('./soul-manifestation.mjs');assert.deepEqual(chorusEchoRecipients(s,'a','b',expression.id,'single-bell'),[]);assert.deepEqual(chorusEchoRecipients(s,'a','b',expression.id,'scattered-bells'),['c']);
 const active=soulManifestationPresence(s,'a');assert.equal(active.foundation,expression.id);const {manifestationResistance}=await import('./combat.mjs'),{intrinsicDurability}=await import('./native-durability.mjs');const soulWard=manifestationResistance(s,'a','spiritual');assert.ok(soulWard?.resistance>intrinsicDurability(s,'a').spiritual);assert.equal(manifestationResistance(s,'a','kinetic'),null);const noChorus=structuredClone(s);noChorus.time=noChorus.souls.a.manifestations.chorus.until;assert.equal(manifestationResistance(noChorus,'a','spiritual'),null);
 const focusedChoice={soulCast:{...choice.soulCast,chorusApplication:'single-bell'}};assert.ok(inspectCombatComposition(s,'a','player',focusedChoice).ready);
 const beforeFocus=s,focusedRequest=q(s,'bell-focus','attempt'),focused=resolve(s,focusedRequest,'player');assert.ok(focused.result.success,JSON.stringify(focused.result));assert.equal(focused.result.soulUse.suDelta,-26);assert.equal(focused.result.combat.soulChorus.application,'single-bell');assert.deepEqual(focused.result.combat.soulChorus.echoes,[]);assert.deepEqual(focused.state.souls.c,beforeFocus.souls.c);assert.equal(focused.state.souls.a.manifestations.personalChoruses[expression.id].applications['single-bell'].contacts,1);assert.deepEqual(resolve(focused.state,focusedRequest,'player'),focused);validate(focused.state);
});


test('an individually authored Soul vessel preserves a finite living identity imprint beyond its originating projection',async()=>{
 const {inspectSoulMethod}=await import('./engine.mjs');
 let s=projected(2);s=observeEcho(s);s=step(s,'analyse','attempt');s=fill(s);
 if(!sv(s).manifestations.projection.active)s=step(s,'project-soul');
 const p=inspectSoulMethod(s,'a','player',{name:'Lantern of the Returning Self',template:'analyse',facets:['facet-1','facet-2'],personal:true,form:'projection'});
 assert.ok(p.ready,JSON.stringify(p));const proof=resolve(s,{...q(s,p.targetId,'attempt'),inputs:p.inputs},'player');assert.ok(proof.result.success);s=proof.state;s.embodiedAscension=true;s.soulLaws.sc=withSoulRefinement(s.soulLaws.sc);s=fill(s);
 if(!sv(s).manifestations.projection.active)s=step(s,'project-soul');
 // The imprint must preserve the existing condition, not conjure a perfect soul.
 s.souls.a.integrity=80;s.souls.a.consciousness=70;
 const design={name:'Vessel of the Returning Self',appearance:'A hollow lantern containing the owner’s spiritual silhouette'};
 const reg=gm(s,{targets:{vessel:t('manifest-soul-vessel',{subject:p.methodId,su:16,seconds:6,expression:design}),returnSelf:t('restore-soul-vessel',{subject:p.methodId,su:6,seconds:6})}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;reject(s,'returnSelf');
 const req=q(s,'vessel'),made=resolve(s,req,'player');assert.equal(made.result.status,'committed',JSON.stringify(made.result));assert.ok(made.result.success);assert.deepEqual(resolve(made.state,req,'player'),made);
 assert.equal(made.state.souls.a.su,s.souls.a.su-16);assert.equal(made.state.souls.a.essence,s.souls.a.essence-5);s=made.state;reject(s,'vessel');reject(s,'returnSelf');validate(s);
 const v=s.souls.a.manifestations.vessel;assert.equal(v.integrity,80);assert.equal(v.consciousness,70);assert.equal(v.remaining,1);assert.equal(v.anchor,'anchor-1');
 // A real spiritual contact changes the same living soul and HP.
 s.souls.a.coherence=1;s=step(s,'spirit','practice');assert.ok(s.souls.a.integrity<80);s=step(s,'stabilize');
 // At the natural projection deadline the distinct vessel remains available.
 s.time=s.souls.a.manifestations.projection.until;assert.equal(sv(s).manifestations.projection.active,false);assert.equal(sv(s).personalVessels[0].presence.active,true);
 const before=structuredClone(s),restore=q(s,'returnSelf'),out=resolve(s,restore,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.ok(out.result.success);assert.deepEqual(resolve(out.state,restore,'player'),out);
 assert.equal(out.state.souls.a.integrity,80);assert.equal(out.state.souls.a.consciousness,70);assert.equal(out.state.souls.a.su,before.souls.a.su-8);assert.equal(out.state.souls.a.essence,before.souls.a.essence);assert.deepEqual(out.state.actors.a.living.health,before.actors.a.living.health);assert.equal(out.state.souls.a.manifestations.personalVessels[p.methodId].restorations,1);assert.equal(out.state.souls.a.manifestations.vessel.remaining,0);reject(out.state,'returnSelf');validate(out.state);
 const late=structuredClone(before);late.time=v.until;reject(late,'returnSelf');
 const {contextualWindows,actionWindows}=await import('./system-windows.mjs');
 assert.ok(JSON.stringify(contextualWindows(view(before,'a','player'),{records:['soul']})).includes('Vessel of the Returning Self'));
 assert.ok(JSON.stringify(actionWindows(out.result)).includes('Soul integrity restored'));
 const poor=structuredClone(before);poor.souls.a.su=0;reject(poor,'returnSelf','soul-units');
 const failed=structuredClone(before);failed.actors.a.attribute=10;failed.actors.a.proficiency=0;failed.targets.returnSelf.soul.dc=20;failed.rng=0;
 const miss=act(failed,'returnSelf');assert.equal(miss.result.status,'committed',JSON.stringify(miss.result));assert.equal(miss.result.success,false,JSON.stringify(miss.result));assert.equal(miss.state.souls.a.integrity,failed.souls.a.integrity);assert.equal(miss.state.souls.a.manifestations.vessel.remaining,0);assert.equal(miss.state.souls.a.su,failed.souls.a.su-8);validate(miss.state);
 const npc=structuredClone(before);npc.actors.a.controller='world';npc.actors.a.agency={personality:{ambition:30,diligence:70,caution:90,compassion:20,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'};
 const turn=q(npc,'a','npc-turn'),autonomous=resolve(npc,turn,'world');assert.equal(autonomous.result.status,'committed',JSON.stringify(autonomous.result));assert.equal(autonomous.result.soulCultivation?.kind,'restore-soul-vessel',JSON.stringify(autonomous.result));assert.equal(autonomous.state.souls.a.integrity,80);assert.equal(autonomous.state.souls.a.manifestations.vessel.remaining,0);assert.deepEqual(resolve(autonomous.state,turn,'world'),autonomous);validate(autonomous.state);

 // The ordinary projection alone cannot carry the vessel. Having
 // actually restored identity, the practitioner may learn embodiment
 // from a separately attained and active incarnation.
 let mobile=fill(out.state);
 if(!sv(mobile).manifestations.projection.active)mobile=step(mobile,'project-soul');
 const extra=gm(mobile,{targets:{embodyVessel:t('manifest-soul-vessel',{subject:p.methodId,su:20,seconds:6,expression:{...design,mode:'embodied'}}),vesselRoute:{location:'yard',progress:0,travel:{to:'elsewhere',cost:0,seconds:2}},awayRestore:{...t('restore-soul-vessel',{subject:p.methodId,su:6,seconds:6}),location:'elsewhere'},awayHit:{...mobile.targets.spirit,progress:0,location:'elsewhere'},awayStabilize:{...mobile.targets.stabilize,progress:0,location:'elsewhere'}}});assert.equal(extra.result.status,'committed',JSON.stringify(extra.result));mobile=extra.state;reject(mobile,'embodyVessel');
 mobile=step(mobile,'incarnate-soul');mobile=step(mobile,'incarnation');mobile=fill(mobile);
 if(!sv(mobile).manifestations.incarnation.active){if(!sv(mobile).manifestations.projection.active)mobile=step(mobile,'project-soul');mobile=step(mobile,'incarnate-soul');}
 const paid=resolve(mobile,q(mobile,'embodyVessel'),'player');assert.ok(paid.result.success,JSON.stringify(paid.result));assert.equal(paid.state.souls.a.su,mobile.souls.a.su-20);assert.equal(paid.state.souls.a.essence,mobile.souls.a.essence-7);assert.equal(paid.state.souls.a.manifestations.vessel.embodied,true);mobile=paid.state;
 mobile=step(mobile,'vesselRoute','move');assert.equal(mobile.actors.a.location,'elsewhere');assert.equal(sv(mobile).personalVessels[0].presence.active,true);
 mobile.souls.a.coherence=1;mobile=step(mobile,'awayHit','practice');mobile=step(mobile,'awayStabilize');
 const restored=resolve(mobile,q(mobile,'awayRestore'),'player');assert.ok(restored.result.success,JSON.stringify(restored.result));assert.equal(restored.state.souls.a.manifestations.personalVessels[p.methodId].restorations,2);assert.equal(restored.state.souls.a.manifestations.vessel.remaining,0);assert.deepEqual(restored.state.actors.a.living.health,mobile.actors.a.living.health);validate(restored.state);
 const corrupt=structuredClone(out.state);corrupt.souls.a.manifestations.vessel.remaining=2;assert.throws(()=>validate(corrupt),/invalid personal Soul vessel/);
});

test('Myriad Incarnation sustains distinct paid personal identity vessels on separate real soul anchors',async()=>{
 const {inspectSoulMethod}=await import('./engine.mjs');
 for(const inherited of [false,true]){
  let s=projected(2,setup('C',false,2,{traits:inherited?['myriad-incarnation']:[],focus:'essence-architecture',advanced:2}));
  s=step(s,'incarnate-soul');s=step(s,'incarnation');s=observeEcho(s);s=step(s,'analyse','attempt');s=fill(s);
  const forms={projection:'project-soul',incarnation:'incarnate-soul'};
  function refresh(form){if(form==='incarnation'&&!sv(s).manifestations.projection.active)s=step(s,'project-soul');if(!sv(s).manifestations[form]?.active)s=step(s,forms[form]);}
  const ids={};
  for(const form of ['projection','incarnation']){
   refresh(form);
   const p=inspectSoulMethod(s,'a','player',{name:'Mirror of '+form,template:'analyse',facets:['facet-1','facet-2'],personal:true,form});
   assert.ok(p.ready,JSON.stringify(p));const result=resolve(s,{...q(s,p.targetId,'attempt'),inputs:p.inputs},'player');assert.ok(result.result.success,JSON.stringify(result.result));s=result.state;ids[form]=p.methodId;
  }
  s.embodiedAscension=true;s.soulLaws.sc=withSoulRefinement(s.soulLaws.sc);s=fill(s);
  const targets={};for(const form of Object.keys(ids)){targets['vessel-'+form]=t('manifest-soul-vessel',{subject:ids[form],su:16,seconds:6,expression:{name:'Mirror of '+form,appearance:'A translucent mirror held by an anchored silhouette'}});targets['restore-'+form]=t('restore-soul-vessel',{subject:ids[form],su:6,seconds:6});}
  const registered=gm(s,{targets});assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;
  // Both source presences must cover the full six-second formation, not merely be active at its start.
  s.time=Math.max(s.time,s.souls.a.manifestations.projection.until,s.souls.a.manifestations.incarnation.until);s=step(s,'project-soul');s=step(s,'incarnate-soul');s=step(s,'vessel-projection');const first=structuredClone(s.souls.a.manifestations.vessel);
  if(!inherited){reject(s,'vessel-incarnation');continue;}
  const req=q(s,'vessel-incarnation'),second=resolve(s,req,'player');assert.ok(second.result.success,JSON.stringify(second.result));assert.deepEqual(resolve(second.state,req,'player'),second);assert.equal(second.state.souls.a.su,s.souls.a.su-16);assert.equal(second.state.souls.a.essence,s.souls.a.essence-5);s=second.state;
  assert.deepEqual(s.souls.a.manifestations.vessel,first);assert.equal(s.souls.a.manifestations.parallelVessel.anchor,'anchor-2');assert.equal(sv(s).personalVessels.filter(x=>x.presence.active).length,2);reject(s,'vessel-projection');validate(s);
  const corrupt=structuredClone(s);corrupt.souls.a.manifestations.parallelVessel.anchor='anchor-1';assert.throws(()=>validate(corrupt),/invalid personal Soul vessel/);
  s.souls.a.coherence=1;s=step(s,'spirit','practice');s=step(s,'stabilize');
  const before=structuredClone(s),restored=act(s,'restore-incarnation');assert.ok(restored.result.success,JSON.stringify(restored.result));s=restored.state;assert.deepEqual(s.souls.a.manifestations.vessel,before.souls.a.manifestations.vessel);assert.equal(s.souls.a.manifestations.parallelVessel.remaining,0);assert.equal(s.souls.a.su,before.souls.a.su-8);assert.equal(rank(s),10);assert.equal(Object.keys(s.actors).length,1);assert.deepEqual(s.actors.a.living.health,before.actors.a.living.health);validate(s);
 }
});


test('congenital Myriad Incarnation embodies a witnessed personal vessel before ordinary Incarnation and an independent practitioner can originate its first vessel',async()=>{
 const {inspectSoulMethod,nativeProgressionOptions}=await import('./engine.mjs');
 let s=projected(2,setup('C',false,2,{traits:['myriad-incarnation'],focus:'essence-architecture',advanced:2}));s.embodiedAscension=true;s.soulLaws.sc=withSoulRefinement(s.soulLaws.sc);s=observeEcho(s);s=step(s,'analyse','attempt');s=fill(s);
 if(!sv(s).manifestations.projection.active)s=step(s,'project-soul');
 const p=inspectSoulMethod(s,'a','player',{name:'House of the Wandering Soul',template:'analyse',facets:['facet-1','facet-2'],personal:true,form:'projection'});
 assert.ok(p.ready,JSON.stringify(p));const proof=resolve(s,{...q(s,p.targetId,'attempt'),inputs:p.inputs},'player');assert.ok(proof.result.success,JSON.stringify(proof.result));s=fill(proof.state);
 if(!sv(s).manifestations.projection.active)s=step(s,'project-soul');
 s.souls.a.coherence=1;s=step(s,'spirit','practice');s=step(s,'stabilize');assert.ok(s.souls.a.integrity<100);
 s.time=Math.max(s.time,s.souls.a.manifestations.projection.until);s=step(s,'project-soul');
 // No vessel target exists yet: an independently motivated practitioner
 // can originate a personal imprint through the ordinary paid action.
 const {prepareSoul}=await import('./soul.mjs');const preview=t('manifest-soul-vessel',{subject:p.methodId,seconds:6,su:16,expression:{name:'Trial vessel',appearance:'Spiritual imprint'}});assert.equal(prepareSoul(s,{actorId:'a'},preview).reason,undefined,JSON.stringify(prepareSoul(s,{actorId:'a'},preview)));
 const npc=structuredClone(s);npc.actors.a.controller='world';npc.actors.a.agency={personality:{ambition:95,diligence:95,caution:70,compassion:20,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'};
 let independent=npc,created,previous,turn;const decisions=[];
 for(let i=0;i<8&&!created;i++){
  previous=independent;turn=q(previous,'a','npc-turn');const result=resolve(previous,turn,'world');
  assert.equal(result.result.status,'committed',JSON.stringify(result.result));decisions.push(result.result.npcAction);independent=result.state;validate(independent);
  if(result.result.soulCultivation?.kind==='manifest-soul-vessel')created=result;
 }
 assert.ok(created,JSON.stringify(decisions));assert.ok(created.result.success);assert.equal(created.state.souls.a.essence,previous.souls.a.essence-5);assert.equal(created.state.souls.a.su,previous.souls.a.su-16);assert.equal(created.state.souls.a.manifestations.vessel.method,p.methodId);assert.equal(Object.keys(created.state.actors).length,1);assert.deepEqual(resolve(created.state,turn,'world'),created);validate(created.state);
 const design={name:'House of the Wandering Soul',appearance:'A translucent doorway carried within the spiritual silhouette'};
 const reg=gm(s,{targets:{'first-vessel':t('manifest-soul-vessel',{subject:p.methodId,seconds:6,su:16,expression:design}),'mobile-vessel':t('manifest-soul-vessel',{subject:p.methodId,seconds:6,su:20,expression:{...design,mode:'embodied'}}),'vessel-recovery':t('restore-soul-vessel',{subject:p.methodId,seconds:6,su:6}),'vessel-travel':{location:'yard',progress:0,travel:{to:'elsewhere',cost:0,seconds:2}},'vessel-away-hit':{...s.targets.spirit,progress:0,location:'elsewhere'},'vessel-away-stabilize':{...s.targets.stabilize,progress:0,location:'elsewhere'},'vessel-away-recovery':{...t('restore-soul-vessel',{subject:p.methodId,seconds:6,su:6}),location:'elsewhere'}}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;reject(s,'mobile-vessel');s=step(s,'first-vessel');const imprint=s.souls.a.integrity;
 s.souls.a.coherence=1;s=step(s,'spirit','practice');s=step(s,'stabilize');s=step(s,'vessel-recovery');assert.equal(s.souls.a.integrity,imprint);s=fill(s);
 s.time=Math.max(s.time,s.souls.a.manifestations.projection.until);s=step(s,'project-soul');
 assert.equal(rank(s),9);assert.equal(s.souls.a.manifestations.incarnation,undefined);assert.equal(s.actors.a.living.development.constitutions[0].expression,'dormant');
 const legacy=structuredClone(s);delete legacy.embodiedAscension;assert.equal(prepareSoul(legacy,{actorId:'a'},legacy.targets['mobile-vessel']).reason,'soul-capability');
 const req=q(s,'mobile-vessel'),mobile=resolve(s,req,'player');assert.ok(mobile.result.success,JSON.stringify(mobile.result));assert.equal(mobile.state.souls.a.su,s.souls.a.su-20);assert.equal(mobile.state.souls.a.essence,s.souls.a.essence-7);assert.equal(mobile.state.souls.a.manifestations.vessel.embodied,true);assert.deepEqual(resolve(mobile.state,req,'player'),mobile);s=mobile.state;
 s=step(s,'vessel-travel','move');s.souls.a.coherence=1;s=step(s,'vessel-away-hit','practice');s=step(s,'vessel-away-stabilize');
 assert.ok(nativeProgressionOptions(s,'a','player').some(x=>x.kind==='restore-soul-vessel'));const before=s.actors.a.living.health,out=resolve(s,q(s,'vessel-away-recovery'),'player');assert.ok(out.result.success,JSON.stringify(out.result));assert.equal(out.state.souls.a.integrity,imprint);assert.equal(out.state.souls.a.manifestations.personalVessels[p.methodId].restorations,2);assert.deepEqual(out.state.actors.a.living.health,before);assert.equal(rank(out.state),9);assert.equal(Object.keys(out.state.actors).length,1);validate(out.state);
});

test('earned personal Soul identity vessels share the same observed hostile preparation interval',async()=>{
 const {inspectSoulMethod}=await import('./engine.mjs');
 const {intrinsicDurability}=await import('./native-durability.mjs');
 let s=projected(2,setup('F',false,2,null,true));s=observeEcho(s);s=step(s,'analyse','attempt');s=fill(s);
 if(!sv(s).manifestations.projection.active)s=step(s,'project-soul');
 const p=inspectSoulMethod(s,'a','player',{name:'Mirror of the Living Self',template:'analyse',facets:['facet-1','facet-2'],personal:true,form:'projection'});
 assert.ok(p.ready,JSON.stringify(p));const proof=resolve(s,{...q(s,p.targetId,'attempt'),inputs:p.inputs},'player');assert.ok(proof.result.success,JSON.stringify(proof.result));s=fill(proof.state);
 if(!sv(s).manifestations.projection.active)s=step(s,'project-soul');
 // Start the disposable encounter after rest, rather than exhausting its
 // trained body in a lengthy formation journey before the test begins.
 s.actors.a.living.health.stamina=s.actors.a.living.health.maxStamina;
 const design={name:'Mirror of the Living Self',appearance:'A suspended mirror reflecting the living spiritual imprint'};
 const reg=gm(s,{targets:{vessel:t('manifest-soul-vessel',{subject:p.methodId,su:16,seconds:6,expression:design}),restoreVessel:t('restore-soul-vessel',{subject:p.methodId,su:6,seconds:6})}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 const strike=(actorId,opponent,seconds,damage)=>({location:'yard',progress:0,context:{actorId,description:'Observed hostile contact',dc:1,cost:1,seconds,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent,damage,damageKind:'kinetic',repeatable:true}});
 function threatened(base){
  const duel=structuredClone(base);duel.actors.a.living.health.stamina=duel.actors.a.living.health.maxStamina;duel.actors.a.combatCoordinates={location:'yard',x:0,y:0};
  duel.actors.b={controller:'world',location:'yard',attribute:1000,proficiency:0,mana:100,knowledge:[],living:ordinaryHuman('Hostile warden'),combatCoordinates:{location:'yard',x:1,y:0},agency:{personality:{ambition:100,diligence:80,caution:0,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true}};
  Object.assign(duel.actors.b.living.health,{stamina:100,maxStamina:100});
  duel.targets.probe=strike('a','b',1,1);const observed=resolve(duel,q(duel,'probe','attempt'),'player');assert.equal(observed.result.status,'committed',JSON.stringify(observed.result));
  const n=observed.state;n.targets.interrupt=strike('b','a',2,intrinsicDurability(n,'a').kinetic+10);
  n.actors.b.agency.goals=[{id:'interrupt',targetId:'interrupt',intent:'attempt',motive:'survival',priority:100,repeat:true,done:false}];validate(n);return n;
 }
 const initial=threatened(s),req=q(initial,'vessel'),failed=resolveEncounter(initial,req,'player');
 assert.equal(failed.result.status,'committed',JSON.stringify(failed.result));assert.equal(failed.result.success,false);
 assert.equal(failed.result.nativeExchange?.interrupted,'native-preparation-interrupted',JSON.stringify(failed.result));assert.ok(failed.result.nativeExchange.reaction.damage>0);
 assert.equal(failed.state.time,initial.time+2);assert.equal(failed.state.souls.a.su,initial.souls.a.su-16);assert.equal(failed.state.souls.a.essence,initial.souls.a.essence-5);assert.equal(failed.state.souls.a.manifestations.vessel,undefined);
 assert.deepEqual(failed.state.souls.a.proofs,initial.souls.a.proofs);const replay=resolveEncounter(failed.state,req,'player');assert.deepEqual(replay.state,failed.state);assert.deepEqual(replay.result,failed.result);validate(failed.state);
 // In a peaceful interval the very same paid design forms normally.
 const made=resolveEncounter(s,q(s,'vessel'),'player');assert.ok(made.result.success,JSON.stringify(made.result));assert.equal(made.state.souls.a.manifestations.vessel.remaining,1);
 const hurt=fill(made.state);hurt.souls.a.integrity=80;hurt.souls.a.consciousness=70;
 const ready=threatened(hurt),restore=q(ready,'restoreVessel'),stopped=resolveEncounter(ready,restore,'player');
 assert.equal(stopped.result.status,'committed',JSON.stringify(stopped.result));assert.equal(stopped.result.success,false);assert.equal(stopped.result.nativeExchange?.interrupted,'native-preparation-interrupted',JSON.stringify(stopped.result));
 assert.equal(stopped.state.time,ready.time+2);assert.equal(stopped.state.souls.a.su,ready.souls.a.su-8);assert.equal(stopped.state.souls.a.essence,ready.souls.a.essence);
 assert.equal(stopped.state.souls.a.manifestations.vessel.remaining,0);assert.equal(stopped.state.souls.a.manifestations.personalVessels[p.methodId].restorations,0);assert.equal(stopped.state.souls.a.integrity,ready.souls.a.integrity);assert.equal(stopped.state.souls.a.consciousness,ready.souls.a.consciousness);
 const again=resolveEncounter(stopped.state,restore,'player');assert.deepEqual(again.state,stopped.state);assert.deepEqual(again.result,stopped.result);validate(stopped.state);
 const restored=resolveEncounter(hurt,q(hurt,'restoreVessel'),'player');assert.ok(restored.result.success,JSON.stringify(restored.result));assert.ok(restored.state.souls.a.integrity>hurt.souls.a.integrity);assert.equal(restored.state.souls.a.manifestations.vessel.remaining,0);validate(restored.state);
});
