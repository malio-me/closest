import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {validate,view,resolve} from './engine.mjs';
import {YEAR} from './starting-world-data.mjs';
import {variedNobleOpening,openingCommunity} from './starting-household.mjs';
import {racialAdultYears,localMortalWeights,raceOf} from './species.mjs';
import {gmContext} from './world-registry.mjs';
const opt={campaignId:'contextual-opening',generatedWorld:true,region:'dravaryn',playerName:'Yuki Kestrel',playerAge:26,creation:{origin:'noble-descendant',house:'house-kestrel',discipline:'none'}};
test('fresh noble openings vary identities and contextual household without changing hereditary law or treating age as office',()=>{
 const variants=Array.from({length:32},(_,i)=>variedNobleOpening(i,'kestrel','House Kestrel',26));
 assert.ok(variants.some(v=>v.headGender==='woman'));assert.ok(variants.some(v=>v.headGender==='man'));assert.ok(variants.some(v=>v.heirGender==='woman'));assert.ok(variants.some(v=>v.heirBirthOrder===2));assert.ok(variants.some(v=>v.heirBirthOrder===1));
 const seed=variants.findIndex(v=>v.headGender==='woman'&&v.heirBirthOrder===2),s=createStartingWorld({...opt,seed});validate(s);
 assert.equal(s.actors['kestrel-head'].living.gender,'woman');assert.equal(s.organisations['house-kestrel'].members['kestrel-head'].role,'leader');assert.equal(s.organisations['house-kestrel'].members['kestrel-heir'].role,'heir');assert.equal(s.organisations['house-kestrel'].members.a,undefined);
 assert.equal(s.kinship.a.birthOrder,1);assert.equal(s.kinship['kestrel-heir'].birthOrder,2);assert.equal(s.kinship.a.parents[0],'kestrel-head');assert.ok(s.actors.a.living.development.constitutions.some(c=>c.id==='heritage-bone-legendary'&&c.expression==='dormant'));assert.equal(s.martial.a,undefined);
 for(const id of s.kinship.a.parents){assert.ok(s.lifecycles[id].ageSeconds>=s.lifecycles.a.ageSeconds+18*YEAR);assert.ok(view(s,'a','player').kinship.parents.includes(id));}
 for(const [id,k] of Object.entries(s.kinship).filter(([id])=>id.startsWith('player-sibling-'))){assert.ok(k.birthOrder>=3);assert.deepEqual(k.parents,s.kinship.a.parents);assert.ok(s.actors[id].agency);}
 const residents=Object.keys(s.actors).filter(id=>id.startsWith('opening-neighbour-'));assert.ok(residents.length>=2);for(const id of residents){assert.equal(s.actors[id].location,'kestrel-estate');assert.ok(s.actors[id].career.governance);assert.equal(s.organisations['house-kestrel'].members[id].role,'member');assert.ok(s.actors[id].agency.goals.some(g=>g.intent==='work'));}
 assert.ok(s.actors.a.knowledge.includes('fact-opening-neighbour-1-biography'));assert.ok(!s.actors.a.knowledge.includes('fact-opening-neighbour-2-biography'));
 const target='kestrel-head-family-lesson',mentor=s.targets[target].profession.mentor;
 assert.equal(mentor.actor,'kestrel-head');assert.ok(s.actors.a.knowledge.includes(mentor.fact));
 const q=(state,intent,targetId,inputs)=>({requestId:'family-lesson-'+state.revision+'-'+intent,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:'a',intent,targetId,...(inputs?{inputs}:{})});
 assert.notEqual(resolve(s,q(s,'apprentice',target),'player').result.status,'committed');
 const consent=resolve(s,q(s,'interact','greet-kestrel-head',{purpose:'request-mentorship',utterance:'Could you teach me estate administration?',target,npcDecision:true}),'gm');
 assert.equal(consent.result.social.mentorship.kind,'accepted');const taught=resolve(consent.state,q(consent.state,'apprentice',target),'player');
 assert.equal(taught.result.status,'committed');assert.equal(taught.result.success,true);assert.ok(taught.state.actors.a.career.governance.skills.includes('administration'));assert.equal(taught.state.organisations['house-kestrel'].members.a,undefined);assert.equal(taught.state.economy.balances.a,s.economy.balances.a);validate(taught.state);
});
test('generated commoner preserves explicit parent names and racial ancestry, varies relatives and supplies real local careers',()=>{
 const options={campaignId:'contextual-commoner',generatedWorld:true,region:'lythria',playerName:'Aren Reed',playerAge:24,seed:17,creation:{origin:'commoner',family:'local',parentNames:['Mara Reed','Ilan Reed'],race:'human',mixedHeritage:{race:'beastfolk',subtype:'river-beastfolk',expression:'swim-current'},discipline:'none'}};
 const s=createStartingWorld(options),same=createStartingWorld({...options,campaignId:'contextual-commoner-repeat'});validate(s);validate(same);
 const parents=s.kinship.a.parents;assert.deepEqual(parents.map(id=>s.actors[id].living.name),options.creation.parentNames);assert.equal(s.actors[parents[1]].living.subtype,'river-beastfolk');
 const ids=Object.keys(s.actors).filter(id=>id.startsWith('player-parent-')||id.startsWith('player-sibling-')||id.startsWith('opening-neighbour-'));
 const signature=w=>ids.map(id=>({body:w.actors[id].living,life:w.lifecycles[id].ageSeconds,kin:w.kinship[id],career:w.actors[id].career,agency:w.actors[id].agency,background:w.backgrounds[id]}));
 assert.deepEqual(signature(s),signature(same));
 const children=['a',...ids.filter(id=>id.startsWith('player-sibling-'))].sort((a,b)=>s.lifecycles[b].ageSeconds-s.lifecycles[a].ageSeconds);
 assert.deepEqual(children.map(id=>s.kinship[id].birthOrder),children.map((_,i)=>i+1));
 for(const id of ids.filter(id=>id.startsWith('opening-neighbour-'))){assert.ok(s.actors[id].career);assert.ok(s.actors[id].agency.goals.some(g=>g.intent==='apprentice'));assert.equal(s.actors[id].location,'lythria-capital');}
 for(const id of ids.filter(id=>id.startsWith('opening-neighbour-'))){const t=s.targets[id+'-private-lesson'];assert.equal(t.profession.mentor.actor,id);assert.ok(!t.affiliation);}
 assert.equal(s.economy.balances.a,12);assert.equal(s.actors.a.career,undefined);assert.ok(s.actors.a.knowledge.includes('fact-player-family'));
});
test('explicit absence of a local family remains respected in generated worlds',()=>{
 const s=createStartingWorld({campaignId:'contextual-alone',playerName:'Mira',region:'asteria',generatedWorld:true,seed:41,creation:{origin:'commoner',family:'none',discipline:'none'}});validate(s);assert.equal(s.kinship.a,undefined);assert.ok(!Object.keys(s.actors).some(id=>id.startsWith('player-parent-')));assert.ok(s.actors['opening-neighbour-1']);
});

test('generated elven noble lineage uses racial chronology, real descent and ordinary office restrictions',()=>{
 const s=createStartingWorld({campaignId:'elven-noble',generatedWorld:true,seed:13,region:'elaris',playerName:'Lethiel Moonveil',playerAge:47,creation:{origin:'noble-descendant',house:'house-moonveil',discipline:'none',race:'elf'}});
 validate(s);assert.equal(s.actors.a.living.race,'elf');assert.equal(s.actors['elaris-ruler'].living.race,'elf');assert.equal(s.actors['moonveil-head'].living.race,'elf');assert.equal(s.actors['moonveil-heir'].living.race,'elf');assert.ok(s.lifecycles['moonveil-heir'].ageSeconds>=30*YEAR);
 for(const id of s.kinship.a.parents){assert.equal(s.actors[id].living.race,'elf');assert.ok(s.lifecycles[id].ageSeconds>=s.lifecycles.a.ageSeconds+30*YEAR);}
 assert.equal(s.organisations['house-moonveil'].members.a,undefined);assert.equal(s.martial?.a,undefined);assert.equal(s.arcane?.a,undefined);
});
test('generated mixed noble lineage has two actual ancestral profiles and retains dormant house inheritance',()=>{
 const s=createStartingWorld({campaignId:'mixed-noble',generatedWorld:true,seed:19,region:'dravaryn',playerName:'Kestrel Child',playerAge:21,creation:{origin:'noble-descendant',house:'house-kestrel',race:'dwarf',subtype:'highland-dwarf',mixedHeritage:{race:'orc'},discipline:'none'}});
 validate(s);assert.equal(s.actors.a.living.race,'dwarf');assert.deepEqual(s.kinship.a.parents.map(id=>s.actors[id].living.race),['dwarf','orc']);assert.equal(s.actors['kestrel-heir'].living.mixedHeritage.race,'orc');for(const child of ['a','kestrel-heir'])for(const p of s.kinship[child].parents){const adult=s.actors[p].living.race==='orc'?16:25;assert.ok(s.lifecycles[p].ageSeconds-s.lifecycles[p].registeredAt>=s.lifecycles[child].ageSeconds-s.lifecycles[child].registeredAt+adult*YEAR);}assert.ok(s.actors.a.living.development.constitutions.some(c=>c.id==='heritage-bone-legendary'&&c.expression==='dormant'));assert.equal(s.organisations['house-kestrel'].members.a,undefined);
});

test('generated rare heritage targets preserve their full native form identity under bounded action identifiers',()=>{
 const s=createStartingWorld({campaignId:'mixed-noble-rare-beast',generatedWorld:true,seed:19,region:'dravaryn',playerName:'Kestrel Child',playerAge:21,creation:{origin:'noble-descendant',house:'house-kestrel',race:'dwarf',subtype:'highland-dwarf',mixedHeritage:{race:'orc'},discipline:'none'}});
 validate(s);const beast=s.actors['seeded-frontier-1-beast'];
 assert.ok(beast.wildlife.heritage);
 const target=beast.agency.goals.find(g=>s.targets[g.targetId]?.combat?.naturalForm==='heritage-'+beast.wildlife.heritage);
 assert.ok(target);assert.ok(target.targetId.length<=80);assert.equal(s.targets[target.targetId].combat.naturalForm,'heritage-'+beast.wildlife.heritage);
});

test('newly arrived scholar meets strangers rather than inventing earlier familiarity',()=>{
 const s=createStartingWorld({campaignId:'new-scholar-opening',generatedWorld:true,seed:17,region:'asteria',playerName:'Neris Reed',playerAge:24,creation:{origin:'prospective-scholar',upbringing:'lythria',family:'none',race:'human',discipline:'none'}});
 const neighbours=Object.keys(s.actors).filter(id=>id.startsWith('opening-neighbour-'));assert.ok(neighbours.length>=2&&neighbours.length<=3);
 for(const id of neighbours){assert.ok(!s.actors[id].knowledge.includes('fact-player-origin'));assert.equal(s.actors[id].agency.relationships.a,undefined);assert.ok(!s.actors.a.knowledge.includes('fact-'+id+'-biography'));}
 const n=neighbours[0],request={requestId:'first-meeting',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'interact',targetId:'greet-'+n,inputs:{purpose:'converse',utterance:'Good morning.'}};
 const out=resolve(s,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.social.dialogue.utterance,'Good morning.');assert.ok(out.state.time>s.time);validate(out.state);
});
test('estate neighbours sample actual local mortal ancestry and racial career chronology',()=>{
 const s=createStartingWorld({campaignId:'estate-neighbours',generatedWorld:true,seed:13,region:'elaris',playerName:'Lethiel Moonveil',playerAge:47,creation:{origin:'noble-descendant',house:'house-moonveil',discipline:'none',race:'elf'}});
 const location=s.actors.a.location,weights=localMortalWeights(s,location);
 const generated=Array.from({length:12},(_,seed)=>openingCommunity(s,'elaris',seed,{origin:'noble-descendant'}).batch.characters.members).flat();
 assert.ok(generated.some(m=>m.race==='elf'));for(const m of generated){assert.ok(weights[m.race]);assert.ok(m.history[0].age>=racialAdultYears({origin:'mortal',race:m.race},s));assert.ok(m.history[0].age<m.age);}
 const ctx=gmContext(s,'gm','a');assert.equal(ctx.people.find(p=>p.id==='a').race,'elf');
 for(const id of Object.keys(s.actors).filter(id=>id.startsWith('opening-neighbour-'))){const a=s.actors[id];assert.ok(weights[raceOf(a.living)]);assert.ok(s.backgrounds[id].events.every(e=>e.ageSeconds>=racialAdultYears(a.living,s)*YEAR));}
 validate(s);
});

test('a foreign-raised arriving scholar retains a known family in their home kingdom',()=>{
 const s=createStartingWorld({campaignId:'scholar-home',generatedWorld:true,seed:17,region:'asteria',playerName:'Neris Reed',playerAge:24,creation:{origin:'prospective-scholar',upbringing:'lythria',family:'local',parentNames:['Ila Reed','Tavin Reed'],race:'human',discipline:'none'}});
 validate(s);assert.equal(s.actors.a.location,'asteria-capital');
 const parents=s.kinship.a.parents;assert.deepEqual(parents.map(id=>s.actors[id].living.name),['Ila Reed','Tavin Reed']);
 for(const id of parents){assert.equal(s.actors[id].location,'lythria-capital');assert.equal(s.targets['greet-'+id].location,'lythria-capital');assert.ok(s.actors.a.knowledge.includes(s.kinship[id].fact));for(const g of s.actors[id].agency.goals)assert.ok(s.targets[g.targetId]);const lesson=s.targets[id+'-family-lesson'];if(lesson)assert.equal(lesson.location,'lythria-capital');}
 assert.ok(s.world.entities['family-player'].links.some(l=>l.kind==='entity'&&l.id==='lythria-capital'));
 assert.ok(view(s,'a','player').relatives.some(r=>parents.includes(r.id)));
 assert.ok(!view(s,'a','player').localConversation.some(r=>parents.includes(r.npcId)));
 const context=gmContext(s,'gm','a',{actorIds:parents});assert.ok(parents.every(id=>context.people.some(p=>p.id===id&&p.location==='lythria-capital')));
 const q={requestId:'remote-greeting',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'interact',targetId:'greet-'+parents[0],inputs:{purpose:'converse',utterance:'Good morning.'}};
 const denied=resolve(s,q,'player');assert.equal(denied.result.status,'rejected');assert.equal(denied.state,s);
});
