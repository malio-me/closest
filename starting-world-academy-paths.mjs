// Individual ambitions: commoner combat-cultivation candidates, civil
// artificers and specialists share the same institution without one rank ladder.
export const academyPaths={
 valedorn:{arcane:[0,'B','magical-control'],runic:[3,'B','array-architecture'],summary:'Knightly training, public service, diplomacy and estate engineering; students seek court appointments, military sponsorship or independent careers.'},
 asteria:{arcane:[2,'S','comprehension'],runic:[3,'A','material-resonance'],summary:'Spell cultivation, research, duelling and Runic engineering; tower patrons compete for talented students.'},
 dravaryn:{arcane:[0,'A','magical-control'],runic:[2,'A','inscription-control'],summary:'Military cultivation, field tactics, combat and expedition logistics; military orders seek promising recruits.'},
 lythria:{arcane:[3,'SS','circulation'],runic:[1,'A','energy-circulation'],summary:'Navigation, cultivation, mercantile law, protective formations and contract networks; merchant houses fund ambitious students.'},
 elaris:{arcane:[2,'A','affinity'],runic:[1,'B','glyph-comprehension'],summary:'Essence studies, healing, spirit stewardship, cultivation and wilderness survival; grove councils and guilds seek skilled specialists.'}
};
export function academyNativeFoundation(){
 return {arcaneSpells:{'academy-flame-lance':{law:'foundation-arcane',name:'Flame Lance',components:['flame','lance'],seconds:3},'academy-luminous-lance':{law:'foundation-arcane',name:'Luminous Lance',components:['light','lance'],seconds:3}}};
}
export function addAcademyPaths(b,id,academy,students,progressionDifficulty='standard'){
 const path=academyPaths[id],affiliation={id:academy,roles:['member','leader','assistant'],standing:1};
 const arc=(kind,extra={})=>({location:academy,progress:0,arcane:{law:'foundation-arcane',kind,seconds:300,dc:8,...extra},affiliation});
 const run=(kind,extra={})=>({location:academy,progress:0,runic:{law:'foundation-runic',kind,seconds:300,dc:8,...extra},affiliation});
 const [ai,ap,af]=path.arcane,[ri,rp,rf]=path.runic,aa=students[ai],ra=students[ri];
 b.arcaneEnroll={[aa]:{law:'foundation-arcane',talent:{group:'arcane',disciplines:['arcane'],profile:ap},focus:af}};
 b.runicEnroll={[ra]:{law:'foundation-runic',talent:rp,focus:rf}};
 const goal=(a,k,system,priority,repeat=false)=>b.actors[a].agency.goals.push({id:'native-'+k,intent:'cultivate-'+system,targetId:id+'-'+k,motive:'growth',priority,repeat,done:false,...(repeat?{cooldown:3600}:{})});
 const essence=['valedorn','dravaryn','asteria'].includes(id)?'flame':'light',spell=essence==='flame'?'academy-flame-lance':'academy-luminous-lance';
 Object.assign(b.targets,{[id+'-arcane-ignite']:arc('ignite'),[id+'-arcane-essence']:arc('study-principle',{subject:essence,effort:1}),[id+'-arcane-form']:arc('study-principle',{subject:'lance',effort:1}),[id+'-arcane-weave']:arc('weave-spell',{subject:spell}),[id+'-arcane-practice']:arc('practice-spell',{subject:spell,effort:1}),[id+'-arcane-prove']:arc('prove-spell',{subject:spell}),[id+'-arcane-circulate']:arc('circulate',{effort:3}),[id+'-runic-study']:run('study-glyph',{subject:'structure-bind'}),[id+'-runic-light']:run('study-glyph',{subject:'light-illuminate'})});
 const otherEssence=essence==='flame'?'light':'flame',otherSpell=essence==='flame'?'academy-luminous-lance':'academy-flame-lance';
 b.targets[id+'-honours-arcane']={...arc('study-principle',{subject:essence,effort:progressionDifficulty==='high'?6:3}),affiliation:{...affiliation,minimumStanding:5}};
 b.targets[id+'-honours-runic']={...run('study-glyph',{subject:'structure-bind',...(progressionDifficulty==='high'?{effort:4}:{})}),affiliation:{...affiliation,minimumStanding:5}};
 Object.assign(b.targets,{[id+'-arcane-alternate-essence']:arc('study-principle',{subject:otherEssence,effort:1}),[id+'-arcane-alternate-weave']:arc('weave-spell',{subject:otherSpell}),[id+'-arcane-alternate-practice']:arc('practice-spell',{subject:otherSpell,effort:1}),[id+'-arcane-alternate-prove']:arc('prove-spell',{subject:otherSpell})});
 for(const [k,p,repeat] of [['arcane-ignite',99,false],['arcane-essence',91,true],['arcane-form',89,true],['arcane-weave',86,false],['arcane-practice',84,true],['arcane-prove',82,false],['arcane-circulate',75,true]])goal(aa,k,'arcane',p,repeat);
 goal(ra,'runic-study','runic',92,true);goal(ra,'runic-light','runic',85,true);
 // Native training and the research examination remain independent optional
 // goals. No new automatic power, offensive licence or duel consent.
}
