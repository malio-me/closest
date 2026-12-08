import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view} from './engine.mjs';
import {historicalDimensional,prepareDimensional} from './dimensional.mjs';
import {historicalGenesis,prepareTransmutation} from './transmutation.mjs';
import {prepareCovenant} from './covenant.mjs';
const make=(discipline,region)=>createStartingWorld({campaignId:'structural-'+discipline,playerName:'Mira',region,creation:{origin:'commoner',discipline},progressionDifficulty:'high'});
function step(s,intent,targetId){const r=resolve(s,{requestId:'structural-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId},'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true,JSON.stringify(r.result));return r.state;}
test('high spatial orientation requires every facet as well as comprehension',()=>{
 let s=make('dimensional','asteria');s.actors.a.attribute=100;s=step(s,'cultivate-dimensional','spatial-awaken');
 let m=s.dimensional.a,l=s.dimensionalLaws[m.law];
 // Isolate the completed-study fixture and prerequisite lattice; the final
 // six openings and actual orientation proof are resolved normally.
 const h=historicalDimensional(s,'a',{attainment:2});
 m.open=h.open.filter(k=>!/^facet-(?:[7-9]|1[012])$/.test(k));m.study=h.study;
 m.sru=view(s,'a','player').dimensional.resonance.capacity;validate(s);
 assert.equal(prepareDimensional(s,{actorId:'a'},s.targets['spatial-orient']).reason,'dimensional-capability');
 for(let i=7;i<=12;i++){
  const id=Object.keys(s.targets).find(id=>s.targets[id].location===s.actors.a.location&&s.targets[id].dimensional?.kind==='open-position'&&s.targets[id].dimensional.subject==='facet-'+i);
  assert.ok(id);s=step(s,'cultivate-dimensional',id);
 }
 assert.equal(s.dimensional.a.proofs.length,1);
 s=step(s,'attempt','spatial-orient');assert.equal(s.dimensional.a.proofs.length,2);validate(s);
});
test('Genesis attunement requires both complete channel sets and historical foundations obey the same law',()=>{
 let s=make('transmutation','elaris');s.actors.a.attribute=100;s=step(s,'attempt','genesis-perceive');
 const m=s.transmutation.a,l=s.transmutationLaws[m.law],h=historicalGenesis(s,'a',{stage:2});
 m.open=h.open.filter(k=>!k.endsWith('channel-3')&&!k.endsWith('channel-4'));m.study=h.study;m.gcu=view(s,'a','player').transmutation.charge.capacity;m.metabolic=view(s,'a','player').transmutation.metabolic.capacity;validate(s);
 assert.equal(prepareTransmutation(s,{actorId:'a'},s.targets['genesis-attune']).reason,'genesis-capability');
 for(const axis of ['cellular','metabolic'])for(const i of [3,4]){
  const id=Object.keys(s.targets).find(id=>s.targets[id].location===s.actors.a.location&&s.targets[id].transmutation?.kind==='open-position'&&s.targets[id].transmutation.subject===axis+'-channel-'+i);
  assert.ok(id);s=step(s,'cultivate-transmutation',id);
 }
 s=step(s,'cultivate-transmutation','genesis-attune');assert.equal(s.transmutation.a.proofs.length,2);validate(s);
 for(let stage=2;stage<=5;stage++){const state=historicalGenesis(s,'a',{stage,...(stage===5?{organ:'heart'}:{})});assert.equal(state.proofs.length,stage);assert.ok(state.open.length>=h.open.length);}
});
test('Covenant preparation exposes higher nexus needs without granting a spirit response or pact',()=>{
 let s=make('covenant','elaris');s.actors.a.attribute=100;s=step(s,'cultivate-covenant','root-perceive');
 const m=s.covenant.a,l=s.covenantLaws[m.law];
 m.open.push(...Array.from({length:4},(_,i)=>'facet-'+(i+1)));m.study.communication=l.studyRequirements.communication;
 assert.deepEqual(view(s,'a','player').covenant.nextNexus,{facet:{required:8,current:4}});
 const receive={location:s.actors.a.location,progress:0,covenant:{law:m.law,kind:'receive-communion',seconds:8,dc:1,subject:m.perceived}};
 assert.equal(prepareCovenant(s,{actorId:'a'},receive).reason,'covenant-capability');
 m.open.push(...Array.from({length:4},(_,i)=>'facet-'+(i+5)));validate(s);
 assert.equal(prepareCovenant(s,{actorId:'a'},receive).reason,'covenant-capability');
 assert.equal(s.covenantPacts['root-player-pact'].state,undefined);
});
