// Observable character presentation. No second health, power or relationship owner.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const label=x=>typeof x==='string'&&x.trim().length>0&&x.length<=600;
const one=(x,values)=>values.includes(x);
const fields=['stature','frame','muscularity','bodyFat','features','grooming','dress','voice','beauty','presence','basis'];
const only=(o,keys)=>record(o)&&Object.keys(o).every(k=>keys.includes(k));
export function validPresentation(p){
 return only(p,fields)&&fields.every(k=>own(p,k))&&
 one(p.stature,['short','average','tall','very-tall'])&&one(p.frame,['slender','medium','broad','massive'])&&
 one(p.muscularity,['slight','ordinary','defined','muscular','exceptional'])&&one(p.bodyFat,['very-low','low','moderate','high','very-high'])&&
 one(p.beauty,['ordinary','pleasant','striking','exceptional','extraordinary'])&&
 ['features','grooming','dress','voice'].every(k=>label(p[k]))&&
 only(p.presence,['confidence','eloquence','composure','refinement','expression'])&&['confidence','eloquence','composure','refinement','expression'].every(k=>one(p.presence[k],['low','ordinary','strong','exceptional']))&&
 only(p.basis,['ancestry','age','lifestyle','nutrition','health','cultivation','socialExperience'])&&Object.keys(p.basis).length>=1&&Object.values(p.basis).every(label);
}
export function bodyDescription(p){
 const muscular=one(p.muscularity,['muscular','exceptional']);
 if(one(p.bodyFat,['high','very-high']))return muscular?'heavyset and muscular':'heavyset';
 if(muscular)return p.frame==='slender'?'lean and muscular':'muscular';
 if(p.muscularity==='defined')return one(p.bodyFat,['very-low','low'])?'lean and defined':'defined';
 if(one(p.bodyFat,['very-low','low']))return 'lean';
 return p.frame==='slender'?'slender':p.frame==='broad'||p.frame==='massive'?'broad-built':'medium-built';
}
function source(s,a,f){
 const v=s.world?.facts?.[f];return v?.kind==='fact'&&v.discovery==='narrative'&&s.world.entities[v.entityId]?.links.some(l=>l.kind==='actor'&&l.id===a)?v:null;
}
export function registerPresentations(s,inputs){
 for(const [a,x] of Object.entries(inputs.appearanceProfiles??{})){
  const l=own(s.actors,a)?s.actors[a].living:null,f=source(s,a,x?.fact),previous=l?.presentation;
  if(!l||!only(x,['profile','fact'])||!validPresentation(x.profile)||f?.revision!==s.revision||previous&&previous.revision>=s.revision)throw Error('invalid character presentation');
  l.presentation={profile:structuredClone(x.profile),fact:x.fact,revision:s.revision,at:s.time};
 }
}
export function validatePresentations(s){
 for(const [a,v] of Object.entries(s.actors)){
  const p=v.living?.presentation;if(p===undefined)continue;
  if(!only(p,['profile','fact','revision','at'])||!validPresentation(p.profile)||!Number.isSafeInteger(p.revision)||p.revision<1||p.revision>s.revision||source(s,a,p.fact)?.revision!==p.revision||!Number.isSafeInteger(p.at)||p.at<0||p.at>s.time)throw Error('invalid character presentation');
 }
}
export function presentationView(l){
 if(!l?.presentation)return {};
 const {basis,...p}=l.presentation.profile;
 return {appearance:{...structuredClone(p),bodyType:bodyDescription(p),observedAt:l.presentation.at}};
}
