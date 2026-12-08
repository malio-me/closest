import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view} from './engine.mjs';
import {prepareDimensional,applyDimensional} from './dimensional.mjs';
import {prepareTransmutation,applyTransmutation} from './transmutation.mjs';
import {prepareMysticism,applyMysticism} from './mysticism.mjs';
import {prepareGodhood,applyGodhood,historicalGodhood} from './godhood.mjs';
const make=(discipline,region)=>createStartingWorld({campaignId:'inherited-practice-'+discipline,playerName:'Mira',region,creation:{origin:'commoner',discipline},progressionDifficulty:'high'});
function gift(s,a,id){const c=s.inheritanceCatalog[id],d=s.actors[a].living.development;assert.equal(c.grade,'supreme');d.ancestry.lineages.push(c.lineage);d.constitutions.push({id,nativeLaw:c.nativeLaw,origin:'inherited',lineage:c.lineage,expression:'dormant'});}
function step(s,intent,targetId){s.actors.a.attribute=100;const r=resolve(s,{requestId:'inheritance-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId},'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);return r.state;}
test('Infinite Lattice Body multiplies real eligible spatial study without opening positions',()=>{
 const s=step(make('dimensional','asteria'),'cultivate-dimensional','spatial-awaken'),a='a',q={actorId:a},t=s.targets['spatial-study-orientation'];
 const plain=prepareDimensional(s,q,t),x=structuredClone(s);gift(x,a,'infinite-lattice-body');
 const p=prepareDimensional(x,q,t);assert.equal(p.reason,undefined);assert.equal(p.gain,plain.gain*3);assert.equal(p.sru,plain.sru);assert.deepEqual(p.action,plain.action);
 const before=[...x.dimensional.a.open],reserve=x.dimensional.a.sru;
 x.actors.a.mana-=p.action.cost;x.time+=p.action.seconds;applyDimensional(x,q,p,true);
 assert.deepEqual(x.dimensional.a.open,before);assert.equal(x.dimensional.a.sru,reserve-p.sru);assert.equal(x.dimensional.a.study.orientation,p.gain);validate(x);
});
test('Origin Genesis Body multiplies funded vital study without earning attunement',()=>{
 let s=make('transmutation','elaris');s=step(s,'attempt','genesis-perceive');s=step(s,'buy','buy-genesis-nutrient-fruit');s=step(s,'cultivate-transmutation','genesis-nourish');s=step(s,'cultivate-transmutation','genesis-charge');
 const q={actorId:'a'},t=s.targets['genesis-study-vital'],plain=prepareTransmutation(s,q,t),x=structuredClone(s);gift(x,'a','origin-genesis-body');
 const p=prepareTransmutation(x,q,t);assert.equal(p.reason,undefined);assert.ok(p.studyGain>=3*plain.studyGain);assert.equal(p.gcu,plain.gcu);assert.deepEqual(p.action,plain.action);
 const reserve=x.transmutation.a.gcu;x.actors.a.mana-=p.action.cost;x.time+=p.action.seconds;applyTransmutation(x,q,p,true);
 assert.equal(x.transmutation.a.gcu,reserve-p.gcu);assert.equal(x.transmutation.a.study.vital,p.studyGain);assert.equal(x.transmutation.a.proofs.length,1);validate(x);
});
test('Sacred Eyes accelerate liturgy without gaining patron assent',()=>{
 const s=make('martial','valedorn'),a='power-hearth-worker',q={actorId:a},t=s.targets['hearth-study-liturgy'],plain=prepareMysticism(s,q,t),x=structuredClone(s);gift(x,a,'eyes-of-the-sacred-word');
 const p=prepareMysticism(x,q,t);assert.equal(p.reason,undefined);assert.equal(p.gain,4*plain.gain);assert.deepEqual(p.action,plain.action);
 x.actors[a].mana-=p.action.cost;x.time+=p.action.seconds;applyMysticism(x,q,p,true);
 assert.equal(x.mysticism[a].liturgy[0],p.gain);assert.equal(x.mysticism[a].proofs.length,0);assert.equal(x.mysticismRequests?.[a],undefined);validate(x);
});
test('First Firmament origin accelerates paid alignment only after ignition',()=>{
 const s=make('martial','valedorn'),a='deity-hearth',q={actorId:a},t=s.targets['hearth-align'],x=structuredClone(s);gift(x,a,'origin-of-first-firmament');
 s.divineFirmaments[a].deu=x.divineFirmaments[a].deu=1000;
 assert.equal(prepareGodhood(s,q,t).gain,prepareGodhood(x,q,t).gain);
 for(const z of [s,x])Object.assign(z.divineFirmaments[a],historicalGodhood(z,a,{rank:1,deu:1000}));
 const plain=prepareGodhood(s,q,t),p=prepareGodhood(x,q,t);assert.equal(p.reason,undefined);assert.equal(p.gain,plain.gain*3);assert.equal(p.deu,plain.deu);
 x.time+=p.action.seconds;applyGodhood(x,q,p,true);
 assert.equal(x.divineFirmaments[a].deu,1000-p.deu);assert.equal(x.divineFirmaments[a].alignment[1],p.gain);assert.equal(x.divineFirmaments[a].proofs.length,1);validate(x);
});

import {nativeProgressionOptions} from './engine.mjs';
import {prepareCovenant} from './covenant.mjs';
import {prepareArcane,applyArcane} from './arcane.mjs';
import {prepareRunic,applyRunic} from './runic.mjs';
import {arcanePracticeCost} from './arcane-identity.mjs';
import {runicPracticeCost} from './runic-refinement.mjs';
import {firmamentTrainingOptions} from './godhood.mjs';
import {divineConstructionLimit} from './godhood-identity.mjs';

test('inherited parallel formation is a paid discoverable native action from the first attainment',()=>{
 const cases=[
  {system:'dimensional',region:'asteria',intent:'cultivate-dimensional',awakening:'spatial-awaken',trait:'infinite-lattice-body',owner:'dimensional',registry:'dimensionalLaws',kind:'open-lattice-batch',positions:['axis-1','axis-2','axis-3','axis-4'],reserve:'sru',cost:'sru',prepare:prepareDimensional,cap:v=>v.dimensional.resonance.capacity},
  {system:'transmutation',region:'elaris',intent:'attempt',awakening:'genesis-perceive',trait:'origin-genesis-body',owner:'transmutation',registry:'transmutationLaws',kind:'open-genesis-batch',positions:['cellular-channel-1','cellular-channel-2','cellular-channel-3','cellular-channel-4'],reserve:'gcu',cost:'gcu',prepare:prepareTransmutation,cap:v=>v.transmutation.charge.capacity},
  {system:'covenant',region:'elaris',intent:'cultivate-covenant',awakening:'root-perceive',trait:'eyes-of-the-primordial-spirit',owner:'covenant',registry:'covenantLaws',kind:'open-nexus-batch',positions:['facet-1','facet-2','facet-3','facet-4'],reserve:'cru',cost:'cru',prepare:prepareCovenant,cap:v=>v.covenant.resonance.capacity}
 ];
 for(const x of cases){
  let s=step(make(x.system,x.region),x.intent,x.awakening),a='a',q={actorId:a},m=s[x.owner][a],l=s[x.registry][m.law];
  // Genesis channels depend on a formed axis. Earn it before the batch.
  m[x.reserve]=x.cap(view(s,a,'player'));
  if(x.system==='transmutation'){
   const id=Object.keys(s.targets).find(id=>s.targets[id].location===s.actors.a.location&&s.targets[id].transmutation?.kind==='open-position'&&s.targets[id].transmutation.subject==='cellular-axis');
   assert.ok(id);s=step(s,'cultivate-transmutation',id);m=s[x.owner][a];l=s[x.registry][m.law];m[x.reserve]=x.cap(view(s,a,'player'));
  }
  const t={location:s.actors.a.location,progress:0,[x.system]:{law:m.law,kind:x.kind,positions:x.positions,seconds:30,dc:8}};
  assert.equal(x.prepare(s,q,t).reason,x.system==='dimensional'?'dimensional-capability':x.system==='transmutation'?'genesis-capability':'covenant-capability');
  gift(s,a,x.trait);m[x.reserve]=x.cap(view(s,a,'player'));
  const p=x.prepare(s,q,t);assert.equal(p.reason,undefined,JSON.stringify({system:x.system,p}));assert.equal(p[x.cost],Math.ceil((x.system==='dimensional'?l.openCost:2)*4*3/4));assert.equal(p.strain,2);
  const invalid={...t,[x.system]:{...t[x.system],positions:[x.positions[0],x.positions[0]]}};
  assert.ok(x.prepare(s,q,invalid).reason);
  const option=nativeProgressionOptions(s,a,'player').find(o=>o.kind===x.kind&&o.source==='contextual');assert.ok(option,JSON.stringify({system:x.system}));
  const offered=x.prepare(s,q,{...t,[x.system]:{...t[x.system],positions:option.positions,seconds:option.seconds}});assert.equal(offered.reason,undefined);assert.ok(option.positions.length>=4);
  // The exact same contextual definition is resolved once by the engine.
  const before=m[x.reserve],opened=m.open.length,stress=m.strain;
  s=step(s,'cultivate-'+x.system,option.targetId);
  assert.equal(s[x.owner].a.open.length-opened,option.positions.length);assert.equal(before-s[x.owner].a[x.reserve],offered[x.cost]);assert.equal(s[x.owner].a.strain-stress,offered.strain);assert.equal(s[x.owner].a.proofs.length,1);validate(s);
 }
});
test('Perfect Circuit reduces actual study mana without replacing knowledge or proof',()=>{
 const s=make('arcane','asteria'),t=s.targets['asteria-arcane-essence'],a='a',q={actorId:a},m=s.arcane[a],l=s.arcaneLaws[m.law];
 const ign=prepareArcane(s,q,s.targets['asteria-arcane-ignite']);assert.equal(ign.reason,undefined);applyArcane(s,q,ign,true);
 const study={...t,arcane:{...t.arcane,effort:12,seconds:300}},plain=prepareArcane(s,q,study);
 gift(s,a,'heavens-perfect-circuit');const p=prepareArcane(s,q,study),base=l.studyCost*3;
 assert.equal(p.reason,undefined);assert.equal(p.action.cost,Math.ceil(base/2));assert.ok(p.action.cost<plain.action.cost);assert.equal(p.action.cost,arcanePracticeCost(s,a,l,m,'study-principle',base));
 const mana=s.actors[a].mana;s.actors[a].mana-=p.action.cost;s.time+=p.action.seconds;applyArcane(s,q,p,true);assert.equal(s.actors[a].mana,mana-p.action.cost);assert.equal(m.study[t.arcane.subject],p.gain);assert.equal(m.circle,0);validate(s);
});
test('Runic inscription hand reduces practice investment but not proof or artifact costs',()=>{
 const s=make('runic','asteria'),a='a',q={actorId:a},m=s.runic[a],l=s.runicLaws[m.law];
 const t=Object.values(s.targets).find(t=>t.runic?.kind==='practice-pattern'&&t.runic.law===m.law&&t.location===s.actors[a].location&&s.runicPatterns[t.runic.subject]?.glyphs.every(k=>l.glyphs[k].minimum<=m.order));
 assert.ok(t);const pattern=s.runicPatterns[t.runic.subject];
 // Isolated fully learned glyph fixture: actual draft and paid practice
 // follow the existing native owner, not a manufactured artifact.
 for(const k of pattern.glyphs)m.study[k]=l.glyphs[k].study;
 const draft={...t,runic:{law:m.law,kind:'draft-pattern',subject:t.runic.subject,seconds:30,dc:1}},d=prepareRunic(s,q,draft);assert.equal(d.reason,undefined);s.actors[a].mana-=d.action.cost;s.time+=d.action.seconds;applyRunic(s,q,d,true);
 const study={...t,runic:{...t.runic,effort:8,seconds:300}},plain=prepareRunic(s,q,study);
 assert.equal(plain.reason,undefined);
 gift(s,a,'heavens-inscription-hand');const p=prepareRunic(s,q,study);assert.equal(p.reason,undefined);assert.ok(p.action.cost<plain.action.cost);
 const mana=s.actors[a].mana;s.actors[a].mana-=p.action.cost;s.time+=p.action.seconds;applyRunic(s,q,p,true);
 assert.equal(s.actors[a].mana,mana-p.action.cost);assert.equal(m.order,0);assert.ok(m.patterns[t.runic.subject]>0);assert.equal(runicPracticeCost(s,a,l,'inscribe',12),12);validate(s);
});

test('First Firmament can discover paid ordinary construction without dispensing essence or advancement',()=>{
 const s=make('martial','valedorn'),a='deity-hearth',q={actorId:a},m=s.divineFirmaments[a],l=s.divineFirmamentLaws[m.law];
 gift(s,a,'origin-of-first-firmament');assert.equal(divineConstructionLimit(s,a,l,m),0);
 Object.assign(m,historicalGodhood(s,a,{rank:1,deu:1000}));assert.equal(divineConstructionLimit(s,a,l,m),4);
 const x=firmamentTrainingOptions(s,a).find(o=>o.target.godhood.kind==='open-firmament-batch');
 assert.ok(x);assert.deepEqual(x.target.godhood.positions,['axis-identity','axis-essence']);
 const p=prepareGodhood(s,q,x.target);assert.equal(p.reason,undefined);assert.equal(p.deu,300);
 const before=m.deu;s.time+=p.action.seconds;applyGodhood(s,q,p,true);
 assert.equal(m.deu,before-300);assert.equal(m.proofs.length,1);assert.ok(x.target.godhood.positions.every(k=>m.open.includes(k)));validate(s);
});

import {historicalDimensional} from './dimensional.mjs';
import {latticeBatchLimit} from './dimensional-refinement.mjs';
import {genesisBatchLimit} from './transmutation-refinement.mjs';
import {nexusBatchLimit} from './covenant-refinement.mjs';
test('learned native construction removes the permanent low-aptitude single-position bottleneck',()=>{
 // Pure limit arithmetic: attained rank, low talent and optional evolved
 // inheritance only. No artificial advancement or resolution here.
 const s={actors:{a:{living:{development:{potential:[],constitutions:[]}}}}},a='a',l={groupedAptitude:true};
 for(const limit of [latticeBatchLimit,genesisBatchLimit,nexusBatchLimit]){
  assert.equal(limit(s,a,l,{proofs:['awaken']}),1);
  assert.equal(limit(s,a,l,{proofs:Array(4).fill('proof')}),2);
  assert.ok(limit(s,a,l,{proofs:Array(13).fill('proof')})>=8);
  assert.equal(limit(s,a,{...l,groupedAptitude:false},{proofs:Array(13).fill('proof')}),1);
 }
});
test('earned Self-Aligning Lattice reduces actual construction expenditure and enlarges the eligible batch',()=>{
 let s=make('dimensional','asteria'),a='a';s.actors.a.attribute=100;
 const m=s.dimensional[a],l=s.dimensionalLaws[m.law],id='infinite-lattice-body';
 // Historical founder fixture uses the actual current native structural
 // owner. The gift awakening, evolution and subsequent batch are resolved.
 Object.assign(m,historicalDimensional(s,a,{attainment:3}));gift(s,a,id);
 m.sru=view(s,a,'player').dimensional.resonance.capacity;
 const target=(kind,extra={})=>({location:s.actors.a.location,progress:0,dimensional:{law:m.law,kind,seconds:60,dc:1,...extra}});
 s.targets['lattice-awakening']=target('awaken-dimensional-trait',{subject:id});
 s=step(s,'cultivate-dimensional','lattice-awakening');
 const current=s.dimensional[a];current.sru=view(s,a,'player').dimensional.resonance.capacity;current.strain=0;
 const eligible=Object.keys(l.positions).filter(k=>l.positions[k].group==='pathway'&&!current.open.includes(k)&&l.positions[k].requires.every(x=>current.open.includes(x))).slice(0,6);
 assert.equal(eligible.length,6);
 const base=target('open-lattice-batch',{positions:eligible.slice(0,4)}),plain=prepareDimensional(s,{actorId:a},base);
 assert.equal(plain.reason,undefined);
 const beforeLimit=latticeBatchLimit(s,a,l,current);
 // No local authored evolution target. The personal next stage must be
 // discovered from the expressed constitution and actual proof.
 const study=target('study',{subject:'fabric',effort:1}),beforeStudy=prepareDimensional(s,{actorId:a},study);
 assert.equal(beforeStudy.reason,undefined);
 const evolution=nativeProgressionOptions(s,a,'player').find(o=>o.kind==='evolve-dimensional-trait'&&o.subject===id&&o.source==='contextual');
 assert.ok(evolution);assert.equal(evolution.stage,1);
 const invalid=structuredClone(s);invalid.dimensional.a.sru=0;
 assert.ok(!nativeProgressionOptions(invalid,a,'player').some(o=>o.kind==='evolve-dimensional-trait'&&o.subject===id));
 const priorProofs=[...current.proofs],priorOpen=[...current.open],priorReserve=current.sru;
 s=step(s,'cultivate-dimensional',evolution.targetId);
 assert.deepEqual(s.dimensional.a.proofs,priorProofs);assert.deepEqual(s.dimensional.a.open,priorOpen);assert.ok(s.dimensional.a.sru<priorReserve);
 assert.equal(s.dimensional.a.architecture[id].length,1);
 assert.ok(!nativeProgressionOptions(s,a,'player').some(o=>o.kind==='evolve-dimensional-trait'&&o.subject===id));
 const evolved=s.dimensional[a];evolved.sru=view(s,a,'player').dimensional.resonance.capacity;evolved.strain=0;
 const improved=prepareDimensional(s,{actorId:a},base);assert.equal(improved.reason,undefined);
 const afterStudy=prepareDimensional(s,{actorId:a},study);assert.equal(afterStudy.reason,undefined);
 // Same eligible study, same expenditure, faster due to the earned stage.
 assert.ok(afterStudy.gain>beforeStudy.gain);assert.equal(afterStudy.sru,beforeStudy.sru);
 assert.ok(improved.sru<plain.sru);assert.ok(improved.strain<=plain.strain);
 assert.ok(latticeBatchLimit(s,a,l,evolved)>=Math.max(6,beforeLimit));
 const option=nativeProgressionOptions(s,a,'player').find(o=>o.kind==='open-lattice-batch'&&o.positions.length>=6);
 assert.ok(option);const t=target('open-lattice-batch',{positions:option.positions});const p=prepareDimensional(s,{actorId:a},t);assert.equal(p.reason,undefined);
 const reserve=evolved.sru,oldOpen=[...evolved.open],proofs=[...evolved.proofs];
 s=step(s,'cultivate-dimensional',option.targetId);
 assert.equal(s.dimensional[a].sru,reserve-p.sru);assert.deepEqual(s.dimensional[a].open,[...oldOpen,...option.positions]);assert.deepEqual(s.dimensional[a].proofs,proofs);validate(s);
});
