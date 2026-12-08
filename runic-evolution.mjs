import {patternPracticeRequired} from './runic-refinement.mjs';
import {bornSupreme} from './inheritance.mjs';
import {prepareInscriptionMaterials,inscriptionMaterials} from './runic-materials.mjs';
import {lesserArchitecture,lesserManualGain} from './runic-lesser.mjs';
// Opt-in constitutional architecture and Eternal Foundry candidates.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
const only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b;
const specs={
 'living-codex-of-creation':['codex','Living Glyph Index','Living Codex Constellation',1,3,'simple','composite'],
 'origin-material-vessel':['material','Origin Substrate Lattice','Myriad Material Crucible',1,3,'simple','adapted'],
 'heavens-inscription-hand':['precision','Heavenly Stylus Lattice','Perfect Inscription Loom',2,5,'modified','compound'],
 'infinite-resonance-network':['network','Resonance Junction','Boundless Resonance Bridge',7,8,'linked','networked'],
 'primordial-construct-matrix':['construct','Living Assembly Matrix','Foundry of Ten Thousand Forms',10,13,'expanded','construct'],
 'first-architect-sigil':['authority','First Authority Lattice','Everlasting Architect Seal',14,15,'realm','authority']
};
export function innateRunicGift(s,a,l,g){
 if(s.embodiedAscension!==true||s.runicLaws?.[s.runic?.[a]?.law]!==l)return false;
 const id=Object.keys(specs).find(k=>specs[k][0]===g);
 return !!id&&l.identity?.traits[id]?.gift===g&&bornSupreme(s,a,'runic-v1',id);
}
const definition=([gift,first,last,a,b,x,y])=>({stages:[{name:first,minimum:a,proof:x,cost:12},{name:last,minimum:b,proof:y,cost:20}]});
export function deepenRunicLaw(l,upperGrades=false){if(!l.identity||l.identity.foundry||Object.values(l.identity.traits).some(t=>t.architecture))throw Error('invalid runic evolution builder');const n=structuredClone(l);n.identity.foundry=true;for(const [k,v] of Object.entries(specs))if(n.identity.traits[k]?.gift===v[0])n.identity.traits[k].architecture=definition(v);if(upperGrades)for(const [k,t] of Object.entries(n.identity.traits)){const d=lesserArchitecture(k,t);if(d)t.architecture=d;}return n;}
export function validArchitecture(k,t){const d=own(specs,k)&&t.gift===specs[k][0]?definition(specs[k]):lesserArchitecture(k,t);return t.architecture===undefined||!!d&&JSON.stringify(t.architecture)===JSON.stringify(d);}
const trait=(s,a,k)=>s.actors[a]?.living?.development?.constitutions?.find(c=>c.id===k&&c.nativeLaw==='runic-v1');
export function evolvedGift(s,a,l,g){const k=Object.keys(specs).find(k=>specs[k][0]===g);return !!k&&s.runicLaws?.[s.runic?.[a]?.law]===l&&!!l.identity?.traits[k]?.architecture&&trait(s,a,k)?.expression==='expressed'&&s.runic[a].architecture?.[k]?.length===2;}
const local=(s,a,k,law,location)=>{const site=s.runicSites?.[k],v=s.runicArtifacts?.[k],p=site&&s.runicPatterns[site.pattern];return site&&!site.portable&&v?.owner===a&&site.location===location&&p?.law===law?{site,v,p}:null;};
const rootCount=(l,p)=>p.glyphs.filter(k=>l.glyphs[k].kind==='root').length;
function earned(s,a,l,k,proof){const v=s.runicArtifacts?.[k],p=s.runicPatterns?.[s.runicSites?.[k]?.pattern];if(!v?.proven||v.creator!==a||p?.law!==s.runic[a].law)return false;const n=rootCount(l,p);switch(proof){case 'simple':return n===1;case 'composite':return n>=2;case 'adapted':return p.adapted===true;case 'modified':return p.glyphs.length>n;case 'compound':return n>=2&&!!p.core;case 'repaired':return v.repaired===true;case 'linked':return !!v.donor;case 'networked':return v.networked===true;case 'expanded':return v.expanded===true&&n>=3;case 'construct':return v.apex?.construct===true;case 'realm':return v.apex?.realmUsed===true;case 'authority':return v.apex?.authorityUsed===true;default:return false;}}
export function validateEvolution(s,a,l,m){if(m.architecture!==undefined){if(!l.identity?.foundry||!rec(m.architecture)||!Object.keys(m.architecture).length)throw Error('invalid runic architecture');for(const [k,proofs] of Object.entries(m.architecture)){const d=l.identity.traits[k]?.architecture;if(!d||trait(s,a,k)?.expression!=='expressed'||!Array.isArray(proofs)||!int(proofs.length,1,2)||!proofs.every((v,i)=>m.order>=d.stages[i].minimum&&earned(s,a,l,v,d.stages[i].proof)))throw Error('invalid runic architecture evidence');}}
 if(m.foundry!==undefined){const f=m.foundry,v=s.runicArtifacts?.[f?.site],site=s.runicSites?.[f?.site],p=site&&s.runicPatterns[site.pattern];if(!l.identity?.foundry||m.order<13||!only(f,['site','until'])||!int(f.until,1,Number.MAX_SAFE_INTEGER)||f.until-s.time>60||!v?.apex?.construct||v.owner!==a||site.portable||!p?.core||p.law!==m.law)throw Error('invalid Eternal Foundry');}}
export const evolutionKinds=['evolve-runic-trait','study-manual-glyph','interpret-codex','imprint-pattern','bridge-charge','renew-authority','raise-foundry','foundry-repair','foundry-inscribe'];
const pattern=(s,p,k)=>s.runicPatterns?.[k]?.law===p.law?s.runicPatterns[k]:null;
export function validateEvolutionTarget(s,l,p){const k=p.kind,site=v=>s.runicSites?.[v]&&pattern(s,p,s.runicSites[v].pattern)&&!s.runicSites[v].portable,has=g=>Object.values(l.identity?.traits??{}).some(t=>t.gift===g&&t.architecture);let ok=false;if(!l.identity?.foundry||own(p,'fact')||own(p,'application'))throw Error('invalid runic evolution target');switch(k){case 'evolve-runic-trait':ok=!!l.identity.traits[p.subject]?.architecture&&int(p.amount,1,2)&&!!s.runicSites?.[p.other]&&!!pattern(s,p,s.runicSites[p.other].pattern);break;case 'study-manual-glyph':{const sp=pattern(s,p,p.subject);ok=Object.entries(l.identity.traits).some(([id,t])=>!!t.architecture&&!!lesserArchitecture(id,t)&&t.family==='glyph-comprehension')&&!!sp?.manual&&sp.glyphs.includes(p.other)&&!own(p,'amount');break;}case 'interpret-codex':ok=has('codex')&&!!pattern(s,p,p.subject)?.manual&&!own(p,'other')&&!own(p,'amount');break;case 'imprint-pattern':ok=has('precision')&&!!pattern(s,p,p.subject)&&!!pattern(s,p,p.other)&&p.subject!==p.other&&!own(p,'amount');break;case 'bridge-charge':ok=has('network')&&site(p.subject)&&site(p.other)&&p.subject!==p.other&&int(p.amount,1,32);break;case 'renew-authority':ok=has('authority')&&site(p.subject)&&!own(p,'amount')&&!own(p,'other');break;case 'raise-foundry':ok=site(p.subject)&&!own(p,'amount')&&!own(p,'other');break;case 'foundry-repair':case 'foundry-inscribe':ok=site(p.subject)&&site(p.other)&&p.subject!==p.other&&!own(p,'amount')&&(k==='foundry-repair'||has('construct'));}if(!ok)throw Error('invalid runic evolution target');}
const parts=(s,a,l,m,p)=>{const sp=pattern(s,p,p.subject);return sp?.manual&&s.actors[a].knowledge.includes(sp.manual)?sp.glyphs.filter(k=>l.glyphs[k].minimum<=m.order&&(m.study[k]??0)<l.glyphs[k].study):[];};
const stocks=(s,a,items)=>items.every(k=>(s.goods?.stocks[a]?.[k]??0)>=items.filter(x=>x===k).length);
// A fully proved bridge can sustain four sequential charge passages in
// one commitment. Each passage still respects both physical core ratings.
function bridgeLimit(s,a,l,src,dst){
 const unit=Math.min(8,l.cores[src.p.core].throughput,l.cores[dst.p.core].throughput);
 const cycles=evolvedGift(s,a,l,'network')?4:1;
 return {unit,cycles};
}
export function prepareEvolution(s,q,t,l,m,metrics,capacity){const a=q.actorId,p=t.runic,k=p.kind,bad={reason:'runic-capability'},loc=t.location,plan={p,consume:[],action:{cost:0,seconds:p.seconds,dc:p.dc},modifier:0};if(!l.identity?.foundry||!m||m.law!==p.law)return bad;const at=k=>local(s,a,k,p.law,loc),pay=(cost,extra={})=>({...plan,...extra,action:{...plan.action,cost}});if(k==='evolve-runic-trait'){const proofs=m.architecture?.[p.subject]??[],d=l.identity.traits[p.subject]?.architecture?.stages[p.amount-1];return d&&trait(s,a,p.subject)?.expression==='expressed'&&p.amount===proofs.length+1&&m.order>=d.minimum&&earned(s,a,l,p.other,d.proof)?pay(d.cost):bad;}
 if(k==='study-manual-glyph'){const sp=pattern(s,p,p.subject),g=l.glyphs[p.other];return sp?.manual&&sp.glyphs.includes(p.other)&&s.actors[a].knowledge.includes(sp.manual)&&g.minimum<=m.order&&(m.study[p.other]??0)<g.study&&lesserManualGain(s,a,l,g)>0?pay(2):bad;}
 if(k==='interpret-codex')return evolvedGift(s,a,l,'codex')&&parts(s,a,l,m,p).length>=2?pay(6):bad;
 if(k==='imprint-pattern'){const src=pattern(s,p,p.other),dst=pattern(s,p,p.subject);return evolvedGift(s,a,l,'precision')&&m.patterns[p.other]===patternPracticeRequired(l,src)&&own(m.patterns,p.subject)&&m.patterns[p.subject]<patternPracticeRequired(l,dst)-1&&src.material===dst.material&&src.glyphs.some(x=>l.glyphs[x].kind==='root'&&dst.glyphs.includes(x))?pay(6):bad;}
 if(k==='bridge-charge'){
  const dst=at(p.subject),src=at(p.other);
  if(!(evolvedGift(s,a,l,'network')||innateRunicGift(s,a,l,'network'))||!dst?.p.core||!src?.p.core||!dst.v.proven||!src.v.proven||src.v.charge<p.amount||p.amount>capacity(l,dst.p)-dst.v.charge||!int(p.amount,1,32))return bad;
  const {unit,cycles:limit}=bridgeLimit(s,a,l,src,dst),cycles=Math.ceil(p.amount/unit);
  if(cycles>limit||src.v.integrity<cycles||dst.v.integrity<cycles||cycles>1&&p.seconds<8*cycles)return bad;
  return pay(3+2*(cycles-1),{wear:[p.subject,p.other],bridgeCycles:cycles});
 }
 if(k==='renew-authority'){const z=at(p.subject),v=z?.v.apex?.authority;if(!evolvedGift(s,a,l,'authority')||!v||!z.v.integrity||z.v.charge<4||v.until<=s.time+p.seconds||v.until>=s.time+180||s.time>Number.MAX_SAFE_INTEGER-p.seconds-180)return bad;return pay(8,{core:{site:p.subject,charge:4}});}
 if(k==='raise-foundry'){const z=at(p.subject);if(m.order<13||!z?.v.apex?.construct||!z.p.core||!z.v.integrity||z.v.charge<6||m.foundry?.until>s.time||s.time>Number.MAX_SAFE_INTEGER-p.seconds-60)return bad;return pay(12,{core:{site:p.subject,charge:6}});}
 const f=m.foundry,z=f&&at(f.site),natural=k==='foundry-inscribe'&&innateRunicGift(s,a,l,'construct'),workshop=!!z?.v.integrity&&z.v.charge>=4&&f.until>s.time&&f.until-s.time>=p.seconds;if((!workshop&&!natural)||p.seconds<2)return bad;
 const ids=[p.subject,p.other],items=[];let cost=4;
 if(k==='foundry-repair'){for(const id of ids){const v=at(id);if(!v?.v.proven||m.patterns[v.site.pattern]!==patternPracticeRequired(l,v.p)||v.v.integrity>=l.materials[v.p.material].durability)return bad;items.push(v.p.material);}}
 else {if(!evolvedGift(s,a,l,'construct')&&!natural)return bad;for(const id of ids){const site=s.runicSites[id],sp=pattern(s,p,site.pattern);if(!site||!sp||site.location!==loc||site.portable||site.host||s.runicArtifacts?.[id]||m.patterns[site.pattern]!==patternPracticeRequired(l,sp))return bad;const selected=prepareInscriptionMaterials(s,a,site);if(!selected)return {reason:'materials-or-tools'};items.push(...selected);cost+=metrics(l,sp).mu;}}
 if(!stocks(s,a,items))return {reason:'materials-or-tools'};return pay(cost,{consume:items,...(workshop?{core:{site:f.site,charge:4}}:{})});
}
export function applyEvolution(s,q,plan,success){const a=q.actorId,p=plan.p,k=p.kind,m=s.runic[a],l=s.runicLaws[m.law];for(const item of plan.consume){if(--s.goods.stocks[a][item]===0)delete s.goods.stocks[a][item];}if(plan.core){const v=s.runicArtifacts[plan.core.site];v.charge-=plan.core.charge;v.integrity--;}if(plan.wear)for(const id of plan.wear)s.runicArtifacts[id].integrity-=plan.bridgeCycles??1;if(success){switch(k){case 'evolve-runic-trait':((m.architecture??={})[p.subject]??=[]).push(p.other);break;case 'study-manual-glyph':{const g=l.glyphs[p.other];m.study[p.other]=Math.min(g.study,(m.study[p.other]??0)+lesserManualGain(s,a,l,g));break;}case 'interpret-codex':for(const g of parts(s,a,l,m,p))m.study[g]=l.glyphs[g].study;break;case 'imprint-pattern':m.patterns[p.subject]=patternPracticeRequired(l,s.runicPatterns[p.subject])-1;break;case 'bridge-charge':s.runicArtifacts[p.other].charge-=p.amount;s.runicArtifacts[p.subject].charge+=p.amount;break;case 'renew-authority':{const v=s.runicArtifacts[p.subject].apex.authority;v.until=Math.min(s.time+180,v.until+60);break;}case 'raise-foundry':m.foundry={site:p.subject,until:s.time+60};break;case 'foundry-repair':for(const id of [p.subject,p.other]){const v=s.runicArtifacts[id],sp=s.runicPatterns[s.runicSites[id].pattern];v.integrity=Math.min(l.materials[sp.material].durability,v.integrity+5);}break;case 'foundry-inscribe':for(const id of [p.subject,p.other]){const sp=s.runicPatterns[s.runicSites[id].pattern];(s.runicArtifacts??={})[id]={owner:a,creator:a,integrity:l.materials[sp.material].durability,charge:0,proven:false,...(s.runicSites[id].components?{components:inscriptionMaterials(s,s.runicSites[id])}:{})};}break;}}
 return {kind:k,success,order:m.order,consumed:plan.consume,...(plan.core?{core:plan.core.site,chargeDelta:-plan.core.charge,integrityDelta:-1}:{}),...(plan.wear?{sites:plan.wear,chargeTransferred:success?p.amount:0,bridgeCycles:plan.bridgeCycles??1,integritySpentPerSite:plan.bridgeCycles??1}:{})};}
export function architectureView(m,id,t){const d=t.architecture;if(!d)return {};const stage=m.architecture?.[id]?.length??0;return {architecture:{stage,formed:d.stages.slice(0,stage).map(x=>x.name),next:d.stages[stage]?.name??null}};}
export function foundryView(s,a,m){if(!m.foundry)return {};const f=m.foundry,v=s.runicArtifacts[f.site];return {foundry:{...f,active:f.until>s.time&&s.runicSites[f.site].location===s.actors[a].location&&v.integrity>0}};}

// Contextual candidates use existing inherited study, practice and exact
// native proof laws. No artefact, mastery or evolution is created here.
// A fixed local workpiece must still be owned by its original creator;
// portable objects are considered only through their original authored rites.
export function runicEvolutionCandidates(s,a,metrics,capacity,{physical=true}={}){
 const m=s.runic?.[a],l=s.runicLaws?.[m?.law],actor=s.actors[a];
 if(!l?.identity?.foundry||!actor?.living?.health.hp)return [];
 const options=[];
 // Existing personal study and pattern-transfer laws work wherever the
 // practitioner can actually exercise their own knowledge. No new manual,
 // pattern mastery or physical workpiece is created by discovery.
 const offer=(kind,subject,other)=>{
  if(Object.values(s.targets).some(t=>t.location===actor.location&&Object.keys(t).every(k=>['location','progress','runic'].includes(k))&&t.runic?.law===m.law&&t.runic.kind===kind&&t.runic.subject===subject&&t.runic.other===other))return;
  options.push({location:actor.location,progress:0,runic:{law:m.law,kind,subject,seconds:8,dc:8,...(other!==undefined?{other}:{})}});
 };
 const codex=evolvedGift(s,a,l,'codex'),precision=evolvedGift(s,a,l,'precision');
 for(const [id,p] of Object.entries(s.runicPatterns??{})){
  if(p.law!==m.law||!p.manual||!actor.knowledge.includes(p.manual))continue;
  const eligible=parts(s,a,l,m,{law:m.law,subject:id});
  if(codex&&eligible.length>=2)offer('interpret-codex',id);
  for(const glyph of eligible)if(lesserManualGain(s,a,l,l.glyphs[glyph])>0)offer('study-manual-glyph',id,glyph);
 }
 if(precision){
  const mastered=Object.keys(m.patterns).filter(id=>m.patterns[id]===patternPracticeRequired(l,s.runicPatterns[id]));
  for(const [id,n] of Object.entries(m.patterns)){
   if(n>=patternPracticeRequired(l,s.runicPatterns[id])-1)continue;
   const dst=s.runicPatterns[id],source=mastered.find(k=>{
    const src=s.runicPatterns[k];
    return src.material===dst.material&&src.glyphs.some(g=>l.glyphs[g].kind==='root'&&dst.glyphs.includes(g));
   });
   if(source)offer('imprint-pattern',id,source);
  }
 }
 for(const c of actor.living.development.constitutions){
  if(c.nativeLaw!=='runic-v1'||c.expression!=='expressed')continue;
  const stage=(m.architecture?.[c.id]?.length??0)+1,d=l.identity.traits[c.id]?.architecture?.stages[stage-1];
  if(!d||m.order<d.minimum)continue;
  for(const [site,v] of Object.entries(s.runicArtifacts??{})){
   if(v.owner!==a||v.creator!==a||!local(s,a,site,m.law,actor.location)||!v.integrity||!earned(s,a,l,site,d.proof))continue;
   options.push({location:actor.location,progress:0,runic:{law:m.law,kind:'evolve-runic-trait',subject:c.id,amount:stage,other:site,seconds:60,dc:8}});
  }
 }
 // Physical gifts are explicit applications, not automatic peaceful
 // training. Use only actual owned local artifacts or disclosed ordinary
 // inscription contexts; the existing native planner decides feasibility.
 if(physical){
  const loc=actor.location;
  const fixed=Object.entries(s.runicArtifacts??{}).flatMap(([id])=>{
   const z=local(s,a,id,m.law,loc);return z&&!z.site.host&&z.v.integrity?[[id,z]]:[];
  });
  const cores=fixed.filter(([,z])=>z.p.core&&z.v.proven);
  const make=(kind,subject,extra={})=>({location:loc,progress:0,runic:{law:m.law,kind,subject,seconds:8,dc:8,...extra}});
  const feasible=t=>!prepareEvolution(s,{actorId:a},t,l,m,metrics,capacity).reason;
  const add=t=>{if(!feasible(t))return false;const p=t.runic;if(!Object.values(s.targets).some(x=>x.location===loc&&Object.keys(x).every(k=>['location','progress','runic'].includes(k))&&x.runic?.law===p.law&&x.runic.kind===p.kind&&x.runic.subject===p.subject&&x.runic.other===p.other&&x.runic.amount===p.amount))options.push(t);return true;};
  if(evolvedGift(s,a,l,'network')||innateRunicGift(s,a,l,'network'))for(const [dest,z] of cores){
   for(const [src,y] of cores){
    if(src===dest)continue;
    const {unit,cycles}=bridgeLimit(s,a,l,y,z);
    const affordable=l.groupedAptitude?Math.min(cycles,y.v.integrity,z.v.integrity,Math.max(0,1+Math.floor((actor.mana-3)/2))):1;
    const amount=Math.min(unit*affordable,y.v.charge,capacity(l,z.p)-z.v.charge);
    if(amount>0&&add(make('bridge-charge',dest,{other:src,amount,seconds:8*Math.ceil(amount/unit)})))break;
   }
  }
  if(evolvedGift(s,a,l,'authority'))for(const [id] of fixed)add(make('renew-authority',id));
  const naturalConstruct=innateRunicGift(s,a,l,'construct');
  if(m.order>=13||naturalConstruct){
   if(m.order>=13)for(const [id] of fixed)add(make('raise-foundry',id));
   if(m.foundry?.until>s.time||naturalConstruct){
    const damaged=fixed.filter(([,z])=>z.v.proven&&m.patterns[z.site.pattern]===patternPracticeRequired(l,z.p)&&z.v.integrity<l.materials[z.p.material].durability).map(([id])=>id);
    const blanks=[...new Set(Object.values(s.targets).filter(t=>t.location===loc&&Object.keys(t).every(k=>['location','progress','runic'].includes(k))&&t.runic?.law===m.law&&t.runic.kind==='inscribe').map(t=>t.runic.subject))].filter(id=>{
     const site=s.runicSites[id];return site&&!site.portable&&!site.host&&!s.runicArtifacts?.[id]&&m.patterns[site.pattern]===patternPracticeRequired(l,s.runicPatterns[site.pattern]);
    });
    // Offer one viable partner per workpiece, not every permutation.
    const pair=(kind,ids)=>{for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++)if(add(make(kind,ids[i],{other:ids[j]})))break;};
    pair('foundry-repair',damaged);
    if(evolvedGift(s,a,l,'construct')||naturalConstruct)pair('foundry-inscribe',blanks);
   }
  }
 }
 return options;
}
