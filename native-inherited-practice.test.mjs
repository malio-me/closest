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
