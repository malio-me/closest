// A World can temporarily overwrite a specific funded Arcane layer. The
// underlying circuit keeps its original duration, cost and identity.
export const arcaneLayers=['sustained','release','domain'];
export function arcaneLayer(s,a,form,spell,seconds=0){
 const m=s.arcane?.[a],actor=s.actors[a];
 if(!m?.stability||!actor?.living?.health.hp||s.lifecycles?.[a]?.death)return null;
 const candidates=form==='sustained'?[m.middle?.sustained,m.middle?.parallelSustained]:[m.advanced?.[form]];
 return candidates.find(v=>v?.spell===spell&&v.until>s.time&&v.until-s.time>=seconds&&(v.location===actor.location||form==='release'&&m.advanced?.personalReleases?.[v.signature]?.mobile===true))??null;
}
export function arcaneLayerSuppressed(s,a,form,v){
 if(s.embodiedAscension!==true||!v||v.until<=s.time)return false;
 const target=s.actors[a];
 return Object.entries(s.arcane??{}).some(([owner,m])=>{
  const w=m.apex?.world,x=w?.overwritten,actor=s.actors[owner];
  return owner!==a&&x?.owner===a&&x.form===form&&x.spell===v.spell&&x.until===v.until&&w.until>s.time&&m.stability&&actor?.living?.health.hp&&!s.lifecycles?.[owner]?.death&&w.location===actor.location&&w.location===target?.location;
 });
}
