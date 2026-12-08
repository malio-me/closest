import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {prepareArcane,applyArcane} from './arcane.mjs';
import {prepareRunic,applyRunic} from './runic.mjs';
import {prepareMartial} from './martial.mjs';
import {prepareSoul,applySoul} from './soul.mjs';
import {academyCultivationEnvironment} from './academy-sponsorship.mjs';
import {resolve,validate} from './engine.mjs';
const make=(discipline,region='asteria')=>createStartingWorld({campaignId:'native-quality-'+discipline,playerName:'Mira',region,creation:{origin:'commoner',discipline},progressionDifficulty:'high'});
function heritage(s,id,nativeLaw){
 const c=s.inheritanceCatalog[id],d=s.actors.a.living.development;
 assert.equal(c.nativeLaw,nativeLaw);
 d.ancestry.lineages.push(id);
 d.constitutions.push({id,nativeLaw,origin:'inherited',lineage:id,expression:'dormant'});
}
function actorFor(s,system,t){return Object.keys(s[system]).find(a=>s.actors[a].location===t.location&&s.organisations[t.affiliation.id].members[a]&&s.actors[a].knowledge.includes(s.organisations[t.affiliation.id].entryFact??'fact-'+t.affiliation.id));}
test('actual academy instruction improves paid Arcane and Runic preparation, not access or proof',()=>{
 const s=make('arcane'),t=s.targets['asteria-arcane-essence'],a=actorFor(s,'arcane',t);
 assert.ok(a);const q={actorId:a},ign=prepareArcane(s,q,s.targets['asteria-arcane-ignite']);assert.equal(ign.reason,undefined);applyArcane(s,q,ign,true);
 const plain=prepareArcane(s,q,{...t,affiliation:undefined}),taught=prepareArcane(s,q,t);
 assert.deepEqual(taught.trainingEnvironment,{kind:'academy-instruction',factor:2});
 assert.equal(taught.gain,plain.gain*2);assert.equal(taught.action.cost,plain.action.cost);
 const before=s.arcane[a].study[t.arcane.subject]??0;s.actors[a].mana-=taught.action.cost;s.time+=taught.action.seconds;applyArcane(s,q,taught,true);
 assert.equal(s.arcane[a].study[t.arcane.subject]-before,taught.gain);assert.equal(s.arcane[a].circle,0);
 const r=s.targets['asteria-runic-study'],b=actorFor(s,'runic',r);assert.ok(b);
 const rp=prepareRunic(s,{actorId:b},{...r,affiliation:undefined}),rt=prepareRunic(s,{actorId:b},r);
 assert.equal(rt.gain,rp.gain*2);assert.equal(rt.action.cost,rp.action.cost);
 const order=s.runic[b].order;s.actors[b].mana-=rt.action.cost;s.time+=rt.action.seconds;applyRunic(s,{actorId:b},rt,true);assert.equal(s.runic[b].order,order);
 const honours=s.targets['asteria-honours-arcane'],l=s.arcaneLaws[t.arcane.law],member=s.organisations[t.affiliation.id].members[a];
 member.standing=4;assert.equal(academyCultivationEnvironment(s,a,honours,l,honours.arcane.seconds),null);
 member.standing=5;assert.deepEqual(academyCultivationEnvironment(s,a,honours,l,honours.arcane.seconds),{kind:'honours-instruction',factor:3});
 assert.equal(academyCultivationEnvironment(s,a,s.targets['asteria-patron-training'],l,300),null);
 const old={...l};delete old.groupedAptitude;assert.equal(academyCultivationEnvironment(s,a,t,old,300),null);
 validate(s);
});
test('canonical dormant Titan Body improves paid conditioning without earning proof',()=>{
 const s=make('martial','dravaryn'),t=s.targets['mc-condition-flesh'],q={actorId:'a'},ordinary=prepareMartial(s,q,t);
 const enhanced=structuredClone(s);heritage(enhanced,'world-bearing-titan-body','martial-v1');
 const p=prepareMartial(enhanced,q,t);assert.equal(p.gain,ordinary.gain*3);assert.deepEqual(p.action,ordinary.action);assert.deepEqual(enhanced.martial.a.proofs,[]);
 enhanced.actors.a.attribute=100;
 const result=resolve(enhanced,{requestId:'titan-conditioning',campaignId:enhanced.campaignId,expectedRevision:enhanced.revision,rulesVersion:enhanced.rulesVersion,actorId:'a',intent:'cultivate-martial',targetId:'mc-condition-flesh'},'player');
 assert.equal(result.result.status,'committed',JSON.stringify(result.result));assert.equal(result.result.success,true);assert.equal(result.state.martial.a.training.flesh,p.gain);assert.deepEqual(result.state.martial.a.proofs,[]);validate(result.state);
});
test('Ten Thousand Minds enhances paid Soul comprehension without completing a transformation',()=>{
 const s=make('soul','elaris'),q={actorId:'a'},m=s.souls.a;
 const awaken=prepareSoul(s,q,s.targets['elaris-soul-awaken']);assert.equal(awaken.reason,undefined);applySoul(s,q,awaken,true);
 const meditate=prepareSoul(s,q,s.targets['elaris-soul-meditate']);assert.equal(meditate.reason,undefined);applySoul(s,q,meditate,true);
 const t=s.targets['elaris-soul-study-perception'],before=prepareSoul(s,q,t);
 const enhanced=structuredClone(s);heritage(enhanced,'ten-thousand-minds','soul-v1');
 const p=prepareSoul(enhanced,q,t);assert.equal(p.reason,undefined);assert.ok(p.gain>=3*before.gain);assert.equal(p.p.su,before.p.su);assert.deepEqual(p.action,before.action);
 const reserve=enhanced.souls.a.su;enhanced.time+=p.action.seconds;applySoul(enhanced,q,p,true);assert.equal(enhanced.souls.a.su,reserve-p.p.su);assert.equal(enhanced.souls.a.perception,p.gain);assert.equal(enhanced.souls.a.proofs.length,1);validate(enhanced);
});
