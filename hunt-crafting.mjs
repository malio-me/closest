import {fieldMedicines} from './field-items.mjs';
// Material properties belong to the existing material and crafting owners.
const material=(grade,rarity,purity,condition,origin,form,properties,traits)=>({grade,rarity,purity,condition,origin,form,unit:'piece',properties,traits});
export const huntMaterials={
 'ashglass-eye':material(5,'rare',85,90,'Ashglass Basilisk','organ',{resonance:150,hardness:95,medicine:75},['mineralized-gaze']),
 'redspire-stinger':material(5,'rare',85,90,'Redspire Manticore','organ',{hardness:135,venom:160,medicine:100},['venom-bearing']),
 'tidevault-scale':material(8,'legendary',92,95,'Tidevault Leviathan','scale',{hardness:260,toughness:240,resonance:180},['deep-pressure']),
 'cinderwake-core-shard':material(6,'rare',90,92,'Cinderwake Elemental','crystal',{resonance:200,hardness:140,toughness:105},['ember-core']),
 'oathgrave-sigil-fragment':material(6,'rare',88,90,'Oathgrave Revenant','sigil',{resonance:180,hardness:120,toughness:100},['spirit-binding']),
 'gilded-mimic-membrane':material(4,'uncommon',80,85,'Gilded Vault Mimic','membrane',{toughness:110,resonance:125,medicine:70},['adaptive-tissue']),
 'reedhart-hide':material(2,'common',85,90,'Willowfen March','hide',{toughness:65},['supple']),
 'glasswing-scale':material(3,'uncommon',85,90,'Glasswind Escarpment','scale',{hardness:100,toughness:85,resonance:95},['crystalline']),
 'frostmaw-pelt':material(3,'uncommon',85,90,'Whitefang Pass','hide',{toughness:100},['cold-resistant']),
 'tideclaw-shell':material(3,'uncommon',90,90,'Saltglass Coast','shell',{hardness:115,toughness:100},['dense-carapace']),
 'thornstag-antler':material(3,'uncommon',85,90,'Elderroot Wilds','antler',{hardness:90,resonance:85,medicine:75},['living-wood']),
 'moonleaf':material(2,'common',90,90,'Elderroot Wilds','herb',{medicine:80},['restorative']),
 'winter-moss':material(2,'common',85,90,'Whitefang Pass','herb',{medicine:65},['soothing'])
};
// New high-law worlds expose distinct usable properties on actual trophies.
const cultivationTrophies={
 'ashglass-eye':{'cultivation-dimensional':220,'cultivation-soul':220},
 'redspire-stinger':{'cultivation-transmutation':240},
 'tidevault-scale':{'cultivation-martial':320,'cultivation-dimensional':280},
 'cinderwake-core-shard':{'cultivation-arcane':260,'cultivation-runic':260},
 'oathgrave-sigil-fragment':{'cultivation-covenant':260,'cultivation-mysticism':260,'cultivation-godhood':260},
 'gilded-mimic-membrane':{'cultivation-transmutation':160},
 'glasswing-scale':{'cultivation-runic':100},
 'thornstag-antler':{'cultivation-martial':110,'cultivation-transmutation':100}
};
// Recovered components have distinct restorative uses. These properties
// do not participate in the concentrated preparation affinity comparison.
const protectiveTrophies={
 'tidevault-scale':{'native-protection-martial':240,'native-reconstruction-martial':320},
 'ashglass-eye':{'native-protection-soul':180,'native-protection-dimensional':160,'native-reconstruction-soul':220,'native-reconstruction-dimensional':180},
 'cinderwake-core-shard':{'native-protection-arcane':220,'native-protection-runic':180,'native-reconstruction-arcane':240},
 'gilded-mimic-membrane':{'native-protection-transmutation':160,'native-reconstruction-transmutation':180},
 'oathgrave-sigil-fragment':{'native-protection-covenant':200,'native-protection-mysticism':180,'native-protection-godhood':180}
};
// Exceptional catalysts require genuinely rare source affinities. Insight
// is specific to the encountered law/principle, not generic experience.
const exceptionalTrophies={
 'tidevault-scale':{'native-structure-martial':360,'native-heritage-martial':300,'native-structure-dimensional':260},
 'ashglass-eye':{'native-structure-soul':220,'native-heritage-soul':220,'native-insight-perception-soul':260,'native-insight-orientation-dimensional':240,'native-heritage-dimensional':200},
 'cinderwake-core-shard':{'native-structure-arcane':260,'native-heritage-arcane':260,'native-heritage-runic':200,'native-insight-flame-arcane':320},
 'redspire-stinger':{'native-structure-transmutation':240,'native-heritage-transmutation':240,'native-insight-vital-transmutation':240},
 'oathgrave-sigil-fragment':{'native-structure-covenant':260,'native-structure-godhood':260,'native-heritage-covenant':260,'native-heritage-mysticism':260,'native-heritage-godhood':260}
};
const recoveryTrophies={
 'ashglass-eye':{'native-recovery-soul':180,'native-stabilization-soul':220,'native-stabilization-dimensional':160},
 'tidevault-scale':{'native-recovery-martial':240,'native-recovery-dimensional':180},
 'cinderwake-core-shard':{'native-recovery-arcane':220,'native-stabilization-arcane':160},
 'gilded-mimic-membrane':{'native-recovery-transmutation':140},
 'thornstag-antler':{'native-stabilization-transmutation':120},
 'oathgrave-sigil-fragment':{'native-stabilization-covenant':200,'native-recovery-mysticism':180,'native-recovery-godhood':200}
};
export function beastMaterial(id,progressionDifficulty='standard'){
 const m=Object.hasOwn(huntMaterials,id)?huntMaterials[id]:undefined;if(!m)return {};
 const profile=structuredClone(m);
 if(progressionDifficulty==='high'){Object.assign(profile.properties,cultivationTrophies[id]??{},recoveryTrophies[id]??{},protectiveTrophies[id]??{},exceptionalTrophies[id]??{});}
 return {material:profile};
}
const smith='smithing',alchemy='alchemy',artificers='guild-artificers',alchemists='guild-alchemists',forge='asteria-capital',lab='elaris-capital';
export function huntCraftProfessions(){return {
 [smith]:{skills:['forging','enchantment'],qualifications:['beast-forging','resonant-forging'],levels:[{cp:0,title:'Apprentice smith'},{cp:4,title:'Beast-material smith',recognition:{qualifications:['beast-forging']}},{cp:12,title:'Resonant artificer',recognition:{qualifications:['resonant-forging'],mastery:{enchantment:20}}}]},
 [alchemy]:{skills:['preparation'],qualifications:['field-alchemy','remedy-alchemy'],levels:[{cp:0,title:'Alchemical apprentice'},{cp:4,title:'Field alchemist',recognition:{qualifications:['field-alchemy'],mastery:{preparation:20}}},{cp:12,title:'Remedy specialist',recognition:{qualifications:['remedy-alchemy'],mastery:{preparation:35}}}]}
};}
export const huntDesigns={
 'mirrorweave-ward':{name:'Mirrorweave Ward',kind:'armor',inputs:{'gilded-mimic-membrane':1,'forge-backing':1},properties:{resonance:['gilded-mimic-membrane'],toughness:['gilded-mimic-membrane','forge-backing']},challenge:55,channel:'magical',slot:'armor',property:'resonance',divisor:10,advanced:true},
 'heartwood-vestment':{name:'Heartwood Vestment',kind:'armor',inputs:{'thornstag-antler':1,'reedhart-hide':1},properties:{resonance:['thornstag-antler'],toughness:['reedhart-hide']},challenge:45,channel:'spiritual',slot:'armor',property:'resonance',divisor:10,advanced:true},
 'glasswing-flame-focus':{name:'Glasswing Flame Focus',kind:'weapon',inputs:{'glasswing-scale':1,'forge-backing':1},properties:{resonance:['glasswing-scale'],toughness:['glasswing-scale','forge-backing']},challenge:55,channel:'magical',slot:'weapon',system:'arcane',property:'resonance',divisor:10,advanced:true,native:[{system:'arcane',subject:'academy-flame-lance',minimum:0}],activation:{name:'Prismatic Convergence',fact:'fact-prismatic-convergence',mana:3,property:'resonance',divisor:8,maximum:15,cooldown:35}},
 'beast-shell-plate':{name:'Tideclaw Shell Plate',kind:'armor',inputs:{'tideclaw-shell':1,'forge-backing':1},properties:{hardness:['tideclaw-shell'],toughness:['tideclaw-shell','forge-backing']},challenge:35,channel:'kinetic',slot:'armor',property:'hardness',divisor:10},
 'leviathan-aegis':{name:'Tidevault Aegis',kind:'armor',inputs:{'tidevault-scale':1,'forge-backing':1},properties:{hardness:['tidevault-scale'],toughness:['tidevault-scale','forge-backing']},challenge:75,channel:'kinetic',slot:'armor',property:'hardness',divisor:10,advanced:true},
 'embercore-blade':{name:'Embercore Blade',kind:'weapon',inputs:{'cinderwake-core-shard':1,'forge-backing':1},properties:{resonance:['cinderwake-core-shard'],toughness:['cinderwake-core-shard','forge-backing']},challenge:65,channel:'magical',slot:'weapon',property:'resonance',divisor:12,advanced:true,activation:{name:'Ember Resonance',fact:'fact-ember-resonance',mana:5,property:'resonance',divisor:8,maximum:24,cooldown:45}},
 'oathbreaker-rod':{name:'Oathbreaker Rod',kind:'weapon',inputs:{'oathgrave-sigil-fragment':1,'forge-backing':1},properties:{resonance:['oathgrave-sigil-fragment'],toughness:['oathgrave-sigil-fragment','forge-backing']},challenge:70,channel:'spiritual',slot:'weapon',property:'resonance',divisor:12,advanced:true,activation:{name:'Oath Severance',fact:'fact-oath-severance',mana:5,property:'resonance',divisor:8,maximum:22,cooldown:50}}
};
export function installHuntEquipmentTargets(s,q,made,location){
 if(!made?.key||!Object.hasOwn(huntDesigns,made.record.design))return;
 // The crafted item has a unique stock identity. Author its fitting and
 // removal actions in the same transaction, not an extra GM action.
 for(const kind of ['equip','unequip']){
  const id=kind+'-'+made.key;
  if(Object.hasOwn(s.targets,id))throw Error('duplicate fitting action');
  s.targets[id]={location,progress:0,portableItem:true,goods:{kind,item:made.key,cost:0,seconds:5,dc:0,uses:1000}};
 }
 s.targets['repair-'+made.key]={location,progress:0,portableItem:true,goods:{kind:'repair',item:made.key,cost:1,seconds:300,dc:8,uses:1000,repair:{profession:'smithing',skill:'forging',minimumMastery:20,challenge:45,material:'forge-backing',quantity:1,restore:4,tool:'hunt-smith-tools'}}};
}
export function huntCraftFoundation(h,progressionDifficulty='standard'){
 const {batch,entity,link,fact}=h,b=batch(),store='hunt-craft-supplies';
 b.entities[store]=entity('shop','Artificers and alchemists supply exchange','Finite supplies of tools, backing metal and field medicine ingredients.',[link('entity',artificers),link('entity',alchemists)]);
 b.accounts.push(store);b.stocks[store]={'forge-backing':24,'hunt-smith-tools':8,'hunt-alchemy-tools':8,'medicine-solvent':24,moonleaf:6};b.items={
 'forge-backing':{name:'Tempered backing metal',kind:'material',material:material(3,'common',90,100,'Artificers supply exchange','ingot',{toughness:180},['tempered'])},
 'hunt-smith-tools':{name:'Portable smithing tools',kind:'tool'},
 'hunt-alchemy-tools':{name:'Alchemical preparation tools',kind:'tool'},
 'medicine-solvent':{name:'Purified medicine solvent',kind:'material'},
 'hunt-scrap':{name:'Spoiled crafting residue',kind:'material'},
 'moonleaf-draught':{name:'Moonleaf restorative draught',kind:'medicine'},
 'measured-moonleaf-draught':{name:'Prepared Moonleaf restorative',kind:'medicine'},
 'wintermoss-salve':{name:'Wintermoss restorative salve',kind:'medicine'},
 'stonebreak-elixir':{name:'Stonebreak Elixir',kind:'medicine'},
 'venomclearing-tonic':{name:'Venomclearing Tonic',kind:'medicine'}
 };b.recipes={};
 const goods=(location,p)=>({location,progress:0,goods:{cost:0,seconds:60,dc:0,uses:100,...p}});
 for(const [id,location,price] of [['forge-backing',forge,2],['hunt-smith-tools',forge,3],['hunt-alchemy-tools',lab,3],['medicine-solvent',lab,1],['moonleaf',lab,2]])b.targets['buy-'+id]=goods(location,{kind:'buy',vendor:store,item:id,quantity:1,price,uses:b.stocks[store][id]});
 const training=(location,profession,employer,kind,extra)=>({location,progress:0,profession:{kind,profession,minimumCP:0,cost:1,seconds:600,dc:1,cp:0,uses:100,requiresSkills:[],requiresQualifications:[],wage:0,fee:0,employer,reputation:0,...extra}});
 b.targets['hunt-forging-training']=training(forge,smith,artificers,'apprentice',{skill:'forging',cp:1,development:{skills:['forging'],challenge:45}});
 b.targets['hunt-enchantment-training']=training(forge,smith,artificers,'apprentice',{skill:'enchantment',cp:1,requiresSkills:['forging'],development:{skills:['enchantment'],challenge:55}});
 b.targets['hunt-forging-exam']=training(forge,smith,artificers,'qualify',{minimumCP:2,requiresSkills:['forging'],qualification:'beast-forging',fee:1});
 b.targets['hunt-enchantment-exam']=training(forge,smith,artificers,'qualify',{minimumCP:4,requiresSkills:['forging','enchantment'],requiresQualifications:['beast-forging'],minimumMastery:{enchantment:20},qualification:'resonant-forging',fee:2});
 b.targets['hunt-alchemy-training']=training(lab,alchemy,alchemists,'apprentice',{skill:'preparation',cp:1,development:{skills:['preparation'],challenge:45}});
 b.targets['hunt-alchemy-exam']=training(lab,alchemy,alchemists,'qualify',{minimumCP:2,requiresSkills:['preparation'],minimumMastery:{preparation:20},qualification:'field-alchemy',fee:1});
 for(const [id,x] of Object.entries(huntDesigns)){
  const template=id+'-template',credential={profession:smith,qualification:x.advanced?'resonant-forging':'beast-forging'};
  b.items[template]={name:x.name,kind:x.kind};
  const equipment={slot:x.slot,channel:x.channel,...(x.system?{system:x.system}:{}),property:x.property,divisor:x.divisor,durability:{property:'toughness',divisor:5,wear:1},...(x.activation?{activation:x.activation}:{})};
  b.recipes[id]={inputs:x.inputs,outputs:{[template]:1},failure:{'hunt-scrap':1},tools:{'hunt-smith-tools':1},credential,creation:{profession:smith,skills:x.advanced?['forging','enchantment']:['forging'],properties:x.properties,challenge:x.challenge,equipment,...(x.native?{native:x.native}:{})}};
  b.targets['craft-'+id]=goods(forge,{kind:'craft',recipe:id,cost:x.advanced?5:2,seconds:1800,dc:x.advanced?12:8,uses:30});
  if(x.activation){const f=x.activation.fact;b.facts[f]={...fact(artificers,'The '+x.name+' can release '+x.activation.name+' using its actual resonance, stored structure and the wielder’s mana.'),discovery:'resolved'};b.targets['study-'+id]={location:forge,progress:0,context:{actorId:'a',description:'Study the crafted weapon activation method.',dc:1,cost:1,seconds:600,uses:1,requiresKnowledge:[],successFacts:[f]}};}
 }
 for(const [recipe,input,out,hp] of [['brew-moonleaf','moonleaf','moonleaf-draught',20],['brew-wintermoss','winter-moss','wintermoss-salve',14]]){
  b.recipes[recipe]={inputs:{[input]:1,'medicine-solvent':1},outputs:{[out]:1},failure:{'hunt-scrap':1},tools:{'hunt-alchemy-tools':1},credential:{profession:alchemy,qualification:'field-alchemy'}};
  b.targets[recipe]=goods(lab,{kind:'craft',recipe,cost:2,seconds:600,dc:8,uses:50});
  b.targets['use-'+out]={location:lab,progress:0,portableItem:true,healthCare:{kind:'treat',hp,cost:0,seconds:30,uses:100,medicine:{item:out,amount:1}}};
 }
 // A second, component-derived formulation leaves the established fixed
 // field medicines compatible. Real market stock, tools and solvent are
 // sufficient for an ordinary apprentice to begin earning through craft.
 const measured='brew-measured-moonleaf',dose='measured-moonleaf-draught';
 b.recipes[measured]={inputs:{moonleaf:1,'medicine-solvent':1},outputs:{[dose]:1},failure:{'hunt-scrap':1},tools:{'hunt-alchemy-tools':1},credential:{profession:alchemy,qualification:'field-alchemy'},creation:{profession:alchemy,skills:['preparation'],properties:{medicine:['moonleaf']},challenge:45,medicine:{property:'medicine',divisor:3,maximum:25,seconds:30}}};
 b.targets[measured]=goods(lab,{kind:'craft',recipe:measured,cost:2,seconds:600,dc:8,uses:30});
 b.targets['sell-measured-moonleaf']=goods(lab,{kind:'sell',vendor:store,item:dose,quantity:1,price:5,uses:30,medicineSupply:{design:measured,minimumPotency:1}});
 b.targets['buy-measured-moonleaf']=goods(lab,{kind:'buy',vendor:store,item:dose,quantity:1,price:6,uses:30,medicineSupply:{design:measured,minimumPotency:1}});
 b.targets['hunt-remedy-exam']=training(lab,alchemy,alchemists,'qualify',{minimumCP:6,requiresSkills:['preparation'],requiresQualifications:['field-alchemy'],minimumMastery:{preparation:35},qualification:'remedy-alchemy',fee:2});
 for(const [out,inputs] of [['stonebreak-elixir',{'glasswing-scale':1,'moonleaf':1,'medicine-solvent':1}],['venomclearing-tonic',{'thornstag-antler':1,'winter-moss':1,'medicine-solvent':1}]]){
  const recipe='brew-'+out,m=fieldMedicines[out];b.recipes[recipe]={inputs,outputs:{[out]:1},failure:{'hunt-scrap':1},tools:{'hunt-alchemy-tools':1},credential:{profession:alchemy,qualification:'remedy-alchemy'}};
  b.targets[recipe]=goods(lab,{kind:'craft',recipe,cost:3,seconds:900,dc:12,uses:50});
  b.targets['use-'+out]={location:lab,progress:0,portableItem:true,healthCare:{kind:'treat',hp:m.hp,cost:0,seconds:m.seconds,uses:100,medicine:{item:out,amount:1},remedy:true}};
 }
 // A recovered trophy can be retained for craft or sold for the bounty;
 // guild-owned trophies may be purchased by other qualified artisans.
 for(const [id,price] of [['ashglass-eye',28],['redspire-stinger',38],['tidevault-scale',95],['cinderwake-core-shard',45],['oathgrave-sigil-fragment',50],['gilded-mimic-membrane',35]])b.targets['buy-recovered-'+id]=goods(forge,{kind:'buy',vendor:'guild-adventurers',item:id,quantity:1,price,uses:progressionDifficulty==='high'?100:1});
 if(progressionDifficulty==='high'){
  for(const [item,location,price] of [['verdan-root',lab,4],['lucent-quartz',forge,5],['votive-amber','valedorn-capital',6]]){b.stocks[store][item]=12;b.targets['buy-'+item]=goods(location,{kind:'buy',vendor:store,item,quantity:1,price,uses:12});}
  const tonic='brew-verdan-cultivation-tonic',dose='verdan-cultivation-tonic';
  b.recipes[tonic]={inputs:{'verdan-root':2,'medicine-solvent':1},outputs:{[dose]:1},failure:{'hunt-scrap':1},tools:{'hunt-alchemy-tools':1},credential:{profession:alchemy,qualification:'field-alchemy'},creation:{profession:alchemy,skills:['preparation'],properties:{medicine:['verdan-root'],'cultivation-martial':['verdan-root'],'cultivation-transmutation':['verdan-root']},challenge:45,medicine:{property:'medicine',divisor:4,maximum:25,seconds:30}}};
  b.targets[tonic]=goods(lab,{kind:'craft',recipe:tonic,cost:3,seconds:600,dc:8,uses:20});
  b.targets['buy-verdan-tonic']=goods(lab,{kind:'buy',vendor:store,item:dose,quantity:1,price:12,uses:20,medicineSupply:{design:tonic,minimumPotency:1}});
  b.targets['sell-verdan-tonic']=goods(lab,{kind:'sell',vendor:store,item:dose,quantity:1,price:9,uses:20,medicineSupply:{design:tonic,minimumPotency:1}});
  const chamber='build-lucent-practice-chamber';
  b.recipes[chamber]={inputs:{'lucent-quartz':4,'forge-backing':4},outputs:{'lucent-practice-chamber':1},failure:{'hunt-scrap':1},tools:{'hunt-smith-tools':1},credential:{profession:smith,qualification:'beast-forging'},creation:{profession:smith,skills:['forging'],properties:{'cultivation-arcane':['lucent-quartz'],'cultivation-runic':['lucent-quartz'],'cultivation-soul':['lucent-quartz'],'cultivation-dimensional':['lucent-quartz'],hardness:['lucent-quartz']},challenge:55,facility:{access:'public',durability:{property:'hardness',divisor:10,wear:1}}}};
  b.targets[chamber]=goods(forge,{kind:'craft',recipe:chamber,cost:8,seconds:1800,dc:12,uses:8});
  // Other native disciplines can commission actual private facilities.
  // Backing metal provides structural condition, not cultivation output.
  for(const [item,resource,location,systems] of [
   ['verdan-conditioning-pavilion','verdan-root',lab,['martial','transmutation']],
   ['votive-contemplation-sanctum','votive-amber','valedorn-capital',['covenant','mysticism','godhood']]
  ]){
   const design='build-'+item;
   b.recipes[design]={inputs:{[resource]:4,'forge-backing':4},outputs:{[item]:1},failure:{'hunt-scrap':1},tools:{'hunt-smith-tools':1},credential:{profession:smith,qualification:'beast-forging'},creation:{profession:smith,skills:['forging'],properties:{...Object.fromEntries(systems.map(k=>['cultivation-'+k,[resource]])),toughness:['forge-backing']},challenge:55,facility:{access:'private',durability:{property:'toughness',divisor:10,wear:1}}}};
   b.targets[design]=goods(location,{kind:'craft',recipe:design,cost:8,seconds:1800,dc:12,uses:8});
  }
 }
 return b;
}

// Registered after the ordinary hunting and crafting foundation so each
// additive registration stays within the existing 100-definition limit.
export function cultivationRestorativeFoundation(){
 const b={items:{},recipes:{},targets:{}},store='hunt-craft-supplies';
 const goods=(location,p)=>({location,progress:0,goods:{cost:0,seconds:60,dc:0,uses:100,...p}});
  // Specialized restorative formulations retain actual ingredient quality
  // and craftsmanship; a restorative dose is not automatically a study aid.
  for(const [item,name,ingredient,props,challenge,qualification] of [
   ['marrow-renewal-draught','Marrow renewal draught','verdan-root',['native-recovery-martial'],45,'field-alchemy'],
   ['lucent-circuit-elixir','Lucent circuit elixir','lucent-quartz',['native-recovery-arcane','native-stabilization-arcane'],50,'field-alchemy'],
   ['ashglass-soul-distillate','Ashglass soul distillate','ashglass-eye',['native-recovery-soul','native-stabilization-soul','native-stabilization-dimensional'],65,'remedy-alchemy'],
   ['mimic-genesis-tonic','Mimic Genesis tonic','gilded-mimic-membrane',['native-recovery-transmutation'],60,'remedy-alchemy'],
   ['oathgrave-harmonic-elixir','Oathgrave harmonic elixir','oathgrave-sigil-fragment',['native-stabilization-covenant','native-recovery-mysticism','native-recovery-godhood'],70,'remedy-alchemy'],
   ['tidevault-marrow-ward','Tidevault marrow ward','tidevault-scale',['native-protection-martial','native-reconstruction-martial'],80,'remedy-alchemy'],
   ['ashglass-anchor-balm','Ashglass anchor balm','ashglass-eye',['native-protection-soul','native-protection-dimensional','native-reconstruction-soul','native-reconstruction-dimensional'],70,'remedy-alchemy'],
   ['cinderwake-circuit-ward','Cinderwake circuit ward','cinderwake-core-shard',['native-protection-arcane','native-protection-runic','native-reconstruction-arcane'],70,'remedy-alchemy'],
   ['mimic-core-regenerant','Mimic core regenerant','gilded-mimic-membrane',['native-protection-transmutation','native-reconstruction-transmutation'],65,'remedy-alchemy'],
   ['oathgrave-vessel-ward','Oathgrave vessel ward','oathgrave-sigil-fragment',['native-protection-covenant','native-protection-mysticism','native-protection-godhood'],75,'remedy-alchemy'],
   ['leviathan-channel-nectar','Leviathan channel nectar','tidevault-scale',['native-structure-martial','native-heritage-martial','native-structure-dimensional'],85,'remedy-alchemy'],
   ['ashglass-revelation','Ashglass revelation distillate','ashglass-eye',['native-structure-soul','native-heritage-soul','native-insight-perception-soul','native-insight-orientation-dimensional','native-heritage-dimensional'],80,'remedy-alchemy'],
   ['ember-origin-essence','Ember origin essence','cinderwake-core-shard',['native-structure-arcane','native-heritage-arcane','native-heritage-runic','native-insight-flame-arcane'],85,'remedy-alchemy'],
   ['redspire-genesis-catalyst','Redspire genesis catalyst','redspire-stinger',['native-structure-transmutation','native-heritage-transmutation','native-insight-vital-transmutation'],80,'remedy-alchemy'],
   ['oathgrave-origin-resin','Oathgrave origin resin','oathgrave-sigil-fragment',['native-structure-covenant','native-structure-godhood','native-heritage-covenant','native-heritage-mysticism','native-heritage-godhood'],85,'remedy-alchemy']
  ]){
   const recipe='brew-'+item;
   b.items[item]={name,kind:'medicine'};
   b.recipes[recipe]={inputs:{[ingredient]:1,moonleaf:1,'medicine-solvent':1},outputs:{[item]:1},failure:{'hunt-scrap':1},tools:{'hunt-alchemy-tools':1},credential:{profession:alchemy,qualification},creation:{profession:alchemy,skills:['preparation'],properties:{medicine:['moonleaf'],...Object.fromEntries(props.map(p=>[p,[ingredient]]))},challenge,medicine:{property:'medicine',divisor:4,maximum:20,seconds:30}}};
   b.targets[recipe]=goods(lab,{kind:'craft',recipe,cost:challenge>=60?5:3,seconds:900,dc:challenge>=60?12:8,uses:20});
   b.targets['buy-'+item]=goods(lab,{kind:'buy',vendor:store,item,quantity:1,price:challenge>=60?40:14,uses:20,medicineSupply:{design:recipe,minimumPotency:1}});
   b.targets['sell-'+item]=goods(lab,{kind:'sell',vendor:store,item,quantity:1,price:challenge>=60?30:10,uses:20,medicineSupply:{design:recipe,minimumPotency:1}});
  }
 return b;
}


// A few genuine heavenly treasures occur as finite physical deposits rather
// than infinitely supplied merchant goods. The local survey and gather use
// the existing world fact, time, inventory and discovery transaction laws.
export function heavenlyTreasureFoundation(h){
 const {entity,link,fact}=h,b={entities:{},facts:{},items:{},stocks:{},targets:{}};
 for(const [key,location,warning,name,form,properties,description] of [
  ['tidevault-pressure-pearl','tidevault-shore','fact-tidevault-warning','Tidevault Pressure Pearl','pearl',{'native-potential-martial':900,'native-potential-dimensional':850,'native-structure-martial':900,'native-heritage-martial':800,'native-structure-dimensional':700,'native-reconstruction-martial':600},'A pearl formed within a pressure-sealed mineral cavity at the shore, its internal layers carry a rare pattern of immense pressure and resilient circulation.'],
  ['ashglass-dream-prism','ashglass-cavern','fact-ashglass-warning','Ashglass Dream Prism','crystal',{'native-potential-soul':950,'native-potential-dimensional':850,'native-insight-perception-soul':950,'native-insight-orientation-dimensional':850,'native-heritage-soul':650,'native-reconstruction-soul':600},'A naturally condensed prism in a secluded cavern seam. Its mineral reflections reveal the distinction between spiritual perception and spatial orientation.'],
  ['redspire-genesis-bloom','redspire-ledge','fact-redspire-warning','Redspire Genesis Bloom','herb',{'native-potential-transmutation':900,'native-insight-vital-transmutation':900,'native-heritage-transmutation':800,'native-reconstruction-transmutation':700,'native-structure-transmutation':750},'A single mature bloom growing from a mineral-rich crevice, its unusually differentiated living tissue offers a rare pattern of Genesis development.'],
  ['cinderwake-stellar-seed','cinderwake-vent','fact-cinderwake-warning','Cinderwake Stellar Seed','crystal',{'native-potential-arcane':950,'native-potential-runic':850,'native-insight-flame-arcane':900,'native-structure-arcane':700},'A rare crystalline seed condensed in a dormant vent, containing a stable pattern of elemental circulation and inscription resonance.'],
  ['oathgrave-origin-amber','oathgrave-vault','fact-oathgrave-warning','Oathgrave Origin Amber','resin',{'native-potential-covenant':900,'native-potential-mysticism':850,'native-potential-godhood':900,'native-heritage-covenant':750,'native-heritage-mysticism':750,'native-structure-godhood':800},'A sealed resin-like mineral recording ancient spiritual resonance and sacred continuity; its power is not a patron oath, divine claim or permission.']
 ]){
  const deposit=key+'-deposit',discovery='fact-'+deposit;
  b.entities[deposit]=entity('wilderness',name+' deposit',description,[link('entity',location)]);
  b.facts[discovery]={...fact(deposit,description+' The deposit contains one recoverable specimen.'),discovery:'resolved'};
  b.items[key]={name,kind:'material',material:{...material(9,'heavenly',98,100,location,form,properties,['heavenly-treasure']),source:deposit}};
  b.stocks[deposit]={[key]:1};
  b.targets['survey-'+key]={location,progress:0,context:{description:'Examine the unusual natural formation for a recoverable treasure.',dc:18,cost:3,seconds:900,uses:1,requiresKnowledge:[warning],successFacts:[discovery],sharedSurvey:true}};
  b.targets['gather-'+key]={location,progress:0,goods:{kind:'gather',cost:2,seconds:300,dc:0,uses:1,item:key,quantity:1,vendor:deposit,price:0,requiresKnowledge:[discovery]}};
 }
 return b;
}
