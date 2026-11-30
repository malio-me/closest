import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {advanceNaturalEcology} from './world-scope.mjs';
import {resolve,validate,view} from './engine.mjs';
import {speciesBiologicalForms,biologicalForm} from './biological-evolution.mjs';
test('ordinary campaign wildlife is encounter-focused and no longer runs population or feeding simulation',()=>{
 let s=createStartingWorld({campaignId:'simple-beasts',playerName:'Mira'});
 validate(s);
 for(const b of Object.values(s.biospheres)){assert.equal(b.abstract,true);for(const k of ['diet','reproduction','pressure','shortages'])assert.equal(b[k],undefined);}
 for(const a of Object.values(s.actors))if(a.wildlife){assert.equal(a.wildlife.instinct,undefined);assert.ok(a.agency.goals.every(g=>!g.id.startsWith('instinct-')));}
 const before=structuredClone(s.biospheres),copy=structuredClone(s);copy.time+=86400*365;advanceNaturalEcology(copy,s.time);assert.deepEqual(copy.biospheres,before);
 const actor='wildlife-valedorn',region='wild-valedorn',sp='species-reedhart';
 assert.equal(view(s,actor,'world').wildlifeSurvival,undefined);
 assert.equal(speciesBiologicalForms(sp).length,4);
 assert.equal(biologicalForm('steelcrest-reedhart').parent,'iron-reedhart');
 assert.equal(biologicalForm('steelcrest-reedhart').ability.name,'Steelcrest Ram');
 function act(intent,targetId){const q={requestId:'simple-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId};const r=resolve(s,q,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);assert.deepEqual(resolve(s,q,'player').result,r.result);return r.result;}
 const q={requestId:'simple-learn',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-'+sp]}};
 s=resolve(s,q,'gm').state;s.actors.a.attribute=100;act('move','road-'+region);
 const population=s.biospheres[region].populations[sp],uses=s.targets[region+'-hunt'].goods.uses;
 const harvest=act('gather',region+'-hunt');assert.equal(harvest.success,true);assert.equal(harvest.inventory.harvest.abstract,true);assert.equal(s.goods.stocks.a['reedhart-hide'],1);assert.equal(s.biospheres[region].populations[sp],population);assert.equal(s.targets[region+'-hunt'].goods.uses,uses-1);
});
