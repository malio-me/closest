// A World can temporarily overwrite a specific funded Arcane layer. The
// underlying circuit keeps its original duration, cost and identity.
export const arcaneLayers=['sustained','release','domain'];
export function arcaneLayer(s,a,form,spell,seconds=0){
 const m=s.arcane?.[a],actor=s.actors[a];
 if(!m?.stability||!actor?.living?.health.hp||s.lifecycles?.[a]?.death)return null;
 const candidates=form==='sustained'?[m.middle?.sustained,m.middle?.parallelSustained]:[m.advanced?.[form]];
 return candidates.find(v=>v?.spell===spell&&v.until>s.time&&v.until-s.time>=seconds&&(v.location===actor.location||form==='release'&&m.advanced?.personalReleases?.[v.signature]?.mobile===true))??null;
}
export function arcaneLayerOverwriter(s,a,form,v,owner,seconds=0){
 if(s.embodiedAscension!==true||!v||v.until<=s.time+seconds)return false;
 const target=s.actors[a],m=s.arcane?.[owner],actor=s.actors[owner],w=m?.apex?.world,x=w?.overwritten;
 return !!(owner!==a&&x?.owner===a&&x.form===form&&x.spell===v.spell&&x.until===v.until&&w.until>s.time+seconds&&m.stability&&actor?.living?.health.hp&&!s.lifecycles?.[owner]?.death&&w.location===actor.location&&w.location===target?.location);
}
export function arcaneLayerSuppressed(s,a,form,v){
 return Object.keys(s.arcane??{}).some(owner=>arcaneLayerOverwriter(s,a,form,v,owner));
}
// Renewal extends the same funded circuit, not a fresh activation.
// Preserve any still-live overwrite even while its owner is temporarily
// absent, so a paid extension cannot silently invalidate the opposition.
export function extendArcaneLayer(s,a,form,v,until){
 if(arcaneLayers.includes(form)&&until>v.until)for(const [owner,m] of Object.entries(s.arcane??{})){
  const w=m.apex?.world,x=w?.overwritten;
  if(owner!==a&&w?.until>s.time&&x?.owner===a&&x.form===form&&x.spell===v.spell&&x.until===v.until)x.until=until;
 }
 v.until=until;
}
