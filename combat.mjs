import {scopeContains,terrainImpact,annihilateWorld} from './world-scope.mjs';
import {protectTerrainDominion} from './dimensional-advanced.mjs';
import {protectPersonalTerrain} from './arcane-apex.mjs';
import {protectRunicTerrain,interceptRunicThreshold} from './runic.mjs';
import {embodiedCapability,embodiedDevelopment,embodiedScale,nativeStructuralResistance} from './native-durability.mjs';
import {architectureCondition,combatNativeFunctionBlocked} from './native-trauma.mjs';
import {staminaRecovery,naturalRecovery} from './physical-health.mjs';
import {evolvedAttack} from './biological-evolution.mjs';
// Actor-targeted combat uses the engine's contextual action, roll and health owners.
import {validatePhysical,preparePhysical} from './physical-health.mjs';
import {offensiveSystem,nativeOffense,nativeBodilyForce,comprehensionContribution} from './combat-offense.mjs';
import {counterDefinition,prepareCounter,validCounter,counterAbsorption,martialWardForce} from './combat-defense.mjs';
import {tempoProfile,activeRecovery,validateRecovery,prepareTempo,exposedDefence,recoveryView} from './combat-timing.mjs';
import {groupDefinition,validateGroupState,prepareGroup,prepareGroupStrike,consumeGroup,coverAbsorption,groupView,clearGroupMovement} from './combat-team.mjs';
import {validBattlefield,prepareBattlefield} from './military-native.mjs';
import {recurringCombat,validCombatRoutine,completedCombat} from './combat-routine.mjs';
import {deliveryPrecision,nativeEvasion,refinedNative} from './native-combat-delivery.mjs';
import {authorityContest} from './combat-authority.mjs';
import {tacticalBreach,supportedPressure} from './combat-survival.mjs';
import {domainContest,combinedAuthorityPressure} from './combat-domains.mjs';
import {validateHunterCounter,prepareHunterCounter,prepareCombatMount} from './adventurer-contracts.mjs';
import {weaponDelivery,armorDelivery,spendEquipmentWear} from './crafted-equipment.mjs';
import {validInvestment} from './combat-investment.mjs';
import {bladeConceptAllows,bladeDeployment,bladeManifestationPresence} from './martial-depth.mjs';
import {trackingDefinition,prepareTracking} from './combat-pursuit.mjs';
import {spatialManifestationPresence} from './dimensional.mjs';
import {genesisManifestationPresence} from './transmutation-advanced.mjs';
import {arcaneManifestationPresence} from './arcane-advanced.mjs';
import {reconcileProjectionDisplacement} from './arcane-middle.mjs';
import {soulManifestationPresence} from './soul-manifestation.mjs';
import {divineEdictPresence} from './godhood-advanced.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),only=(o,k)=>rec(o)&&Object.keys(o).every(x=>k.includes(x));
const int=(x,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const live=(s,a)=>!!s.actors[a]?.living&&s.actors[a].living.health.hp>0&&!s.lifecycles?.[a]?.death&&!s.reincarnations?.[a];
const modes=['evade','brace','counter'],WINDOW=30;
const native=['martialUse','martialIntentUse','arcaneUse','runicUse','soulAccess','dimensionalUse','transmutationUse','covenantUse','mysticismUse','godhoodUse'];
const basic=['location','progress','secret','context','combat','beastUtility'];
// Optional location-bound metre coordinates. The existing actor and clock
// remain the owners. Only trusted authored movement routes can establish
// or change position; no arbitrary player-supplied coordinate writes.
const coordinate=x=>only(x,['x','y'])&&Object.keys(x).length===2&&int(x.x,-1000000,1000000)&&int(x.y,-1000000,1000000);
const samePoint=(a,b)=>a.x===b.x&&a.y===b.y;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function position(s,a){return s.actors[a]?.combatCoordinates??null;}
function contact(s,a,b,c,seconds,relay){
 const x=relay?.origin??position(s,a),y=position(s,b);
 if(!x&&!y&&c.reach===undefined)return null;
 if(!x||!y)return {reason:'combat-position-unknown'};
 const reach=c.reach??(c.damageKind==='kinetic'?2:30),d=distance(x,y);
 if(d>reach)return {reason:'combat-out-of-reach'};
 return {distance:d,reach,at:s.time+seconds,...(relay?{origin:{...relay.origin},relay:relay.index}:{})};
}
// One proven, paid native application modifies this action only. Discounts
// from genuine mastery preserve the authored nominal technique intensity.
function reinforcementDefinition(t){
 const c=t.combat;
 const soul=t.soulAccess?.form==='incarnation'&&!t.soulAccess.trait,covenant=t.covenantUse?.mode==='embodiment';
 const martial=t.martialUse?.application==='reinforcement',arcane=t.arcaneUse?.application==='bodily-enchantment'&&Object.keys(t.arcaneUse).every(k=>['spell','application'].includes(k)),genesis=t.transmutationUse?.application==='metamorphic',spatial=['weave','fold'].includes(t.dimensionalUse?.application)&&!t.dimensionalUse.authority;
 return c.reinforcement===true&&native.filter(k=>own(t,k)).length===1&&(c.kind==='reinforce'?martial:c.kind==='reposition'?(martial||arcane||genesis||spatial):c.kind==='strike'&&c.damageKind==='kinetic'&&(martial||arcane||genesis||soul||covenant))&&!c.scaling&&!c.weapon&&!c.naturalForm&&!c.hunterKit&&!c.fatal&&!c.injury&&!own(c,'forceCap')&&!own(c,'investment');
}
const SUSTAIN_WINDOW=12,SUSTAIN_COST=3;
function activeReinforcement(s,a,seconds=0){
 const actor=s.actors[a],x=actor?.combatReinforcement,t=x&&s.targets[x.targetId],m=s.martial?.[a];
 if(!x||s.embodiedAscension!==true||!live(s,a)||t?.location!==actor.location||x.until<=s.time||x.until-s.time<seconds||m?.law!==t.martialUse?.law||!m.depth?.techniques[t.martialUse.technique]?.proven||architectureCondition(s,a,'martial')<x.condition||combatNativeFunctionBlocked(s,a,t)||actor.living.health.injuries.some(i=>i.blocks?.includes('reinforcement')))return null;
 return {...x.effect,vitalCost:0,prepaid:true,until:x.until};
}
function validateReinforcement(s,a){
 const actor=s.actors[a],x=actor.combatReinforcement;if(!own(actor,'combatReinforcement'))return;
 const t=s.targets[x?.targetId],r=s.history?.[x?.receipt]?.result,k=r?.combat,b=x?.effect;
 if(s.embodiedAscension!==true||!only(x,['targetId','receipt','revision','until','condition','effect'])||!actor.living||t?.combat?.kind!=='reinforce'||!reinforcementDefinition(t)||t.context.actorId!==a||!completedCombat(t,true)||!int(x.revision,1,s.revision)||!int(x.until,1)||x.until-s.time>SUSTAIN_WINDOW||!int(x.condition,40,100)||!only(b,['system','technique','vitalCost','addedForce','addedSpeed','addedAcceleration','addedReflexes'])||b.system!=='martial'||b.technique!==t.martialUse.technique||!int(b.vitalCost,1)||!int(b.addedForce,1)||!['addedSpeed','addedAcceleration','addedReflexes'].every(k=>int(b[k]))||r?.status!=='committed'||r.revision!==x.revision||r.success!==true||r.techniqueUse?.vitalDelta!==-b.vitalCost||k?.kind!=='reinforce'||k.established!==true||k.actorId!==a||k.targetId!==x.targetId||k.until!==x.until||k.condition!==x.condition||JSON.stringify(k.reinforcement)!==JSON.stringify(b))throw Error('invalid sustained reinforcement evidence');
}
export function applySustainedReinforcement(s,q,p,success){
 if(!success)return {kind:'reinforce',established:false};
 const x={targetId:q.targetId,receipt:q.requestId,revision:s.revision,until:p.until,condition:p.condition,effect:{...p.reinforcement}};
 s.actors[q.actorId].combatReinforcement=x;
 return {kind:'reinforce',established:true,actorId:q.actorId,targetId:q.targetId,until:x.until,condition:x.condition,reinforcement:{...x.effect}};
}
// Native enhancements are distinct prepared effects, never conversions
// between energy units. Arcane enchantment uses its proven maintained
// formula and pays per use; Genesis spends active form capacity; spatial
// compression changes traversed distance rather than bodily force.
function prepareForeignReinforcement(s,a,t,plans){
 const bad={reason:'combat-reinforcement-capability'},depth=k=>embodiedDevelopment(s,a).find(([id])=>id===k)?.[1]??0;
 const motion=(system,extra)=>Math.floor(extra*architectureCondition(s,a,system)/100);
 if(t.soulAccess){
  const m=s.souls?.[a],p=plans.soulAccess,incarnation=m?.manifestations?.incarnation;
  if(!depth('soul')||!p||!int(p.su,1)||p.consume||!incarnation||!m.consciousness||!m.integrity||!m.coherence)return bad;
  // Incarnated consciousness improves control, not muscular output.
  const l=s.soulLaws[m.law],limit=2*depth('soul');
  const control=l.groupedAptitude?1+Number(comprehensionContribution(m.resonance,l.resonance,limit-1)):Math.min(limit,Math.floor(m.resonance/2)+1);
  const reflexes=Math.floor(control*Math.min(100,m.consciousness,m.integrity,m.coherence)/100);
  if(!reflexes)return bad;
  return {system:'soul',form:'incarnation',suCost:p.su,until:incarnation.until,addedReflexes:reflexes};
 }
 if(t.covenantUse){
  const m=s.covenant?.[a],p=plans.covenant,pact=s.covenantPacts?.[t.covenantUse.pact],permission=pact?.state?.permission;
  if(!depth('covenant')||p?.manifestation!=='embodiment'||p.proof||!p.consumePermission||p.pactId!==t.covenantUse.pact||!int(p.cru,1)||permission?.target===undefined||!live(s,pact.spirit))return bad;
  // Only the current, independently authorised bodily union contributes.
  const l=s.covenantLaws[m.law],limit=depth('covenant')+1;
  const bonus=motion('covenant',l.studyRequirements?1+Number(comprehensionContribution(m.study.harmony,l.studyRequirements.harmony,limit-1)):Math.min(limit,1+Math.floor((m.study.harmony??0)/4)));
  if(!bonus)return bad;
  return {system:'covenant',pact:p.pactId,cruCost:p.cru,strainCost:p.strain,until:Math.min(permission.until,pact.state.until),addedForce:bonus,addedReflexes:bonus};
 }
 if(t.arcaneUse){
  const m=s.arcane?.[a],p=plans.arcaneUse,spell=s.arcaneSpells?.[t.arcaneUse.spell],window=m?.middle?.sustained;
  if(!depth('arcane')||!p?.sustained||!spell?.sustained||window?.spell!==p.spell||!int(p.cost,1))return bad;
  const bonus=motion('arcane',Math.min(depth('arcane')+1,Math.floor(s.arcaneLaws[m.law].control[m.circle]/3)));
  if(!bonus)return bad;
  return {system:'arcane',spell:p.spell,manaCost:p.cost,until:window.until,addedSpeed:bonus,addedAcceleration:bonus,addedReflexes:bonus};
 }
 if(t.transmutationUse){
  const m=s.transmutation?.[a],p=plans.transmutation,form=m?.form?.kind;
  if(!depth('transmutation')||!p?.metamorph||p.proof||!int(p.gcu,1)||!int(p.metabolic,1)||!['endurance','resilience','regulation'].includes(form))return bad;
  const bonus=motion('transmutation',depth('transmutation'));
  if(!bonus||t.combat.kind==='reposition'&&form!=='endurance'||t.combat.kind==='strike'&&form==='endurance')return bad;
  return {system:'transmutation',form,gcuCost:p.gcu,metabolicCost:p.metabolic,until:m.form.until,...(form==='endurance'?{addedSpeed:bonus,addedAcceleration:bonus}:form==='resilience'?{addedForce:bonus*2}:{addedReflexes:bonus*2})};
 }
 if(t.dimensionalUse){
  const m=s.dimensional?.[a],p=plans.dimensional;
  if(!depth('dimensional')||!p||p.proof||p.travel||p.authorityUsed||!int(p.sru,1)||!m.integrity)return bad;
  const compression=1+motion('dimensional',Math.min(depth('dimensional'),p.kind==='fold'?3:1));
  if(compression<2)return bad;
  return {system:'dimensional',application:p.kind,sruCost:p.sru,strainCost:p.strain,compression};
 }
 return bad;
}
function prepareReinforcement(s,a,t,plans){
 if(!own(t.combat,'reinforcement'))return null;
 if(activeReinforcement(s,a))return {reason:'combat-reinforcement-active'};
 if(s.embodiedAscension!==true||!reinforcementDefinition(t)||!Object.hasOwn(s.actors[a].living.health,'stamina')||s.actors[a].living.health.injuries.some(i=>i.blocks?.includes('reinforcement')))return {reason:'combat-reinforcement-capability'};
 if(!t.martialUse)return prepareForeignReinforcement(s,a,t,plans);
 const m=s.martial?.[a],p=plans.technique,body=embodiedCapability(s,a),depth=embodiedDevelopment(s,a).find(([k])=>k==='martial')?.[1]??0;
 if(s.embodiedAscension!==true||!reinforcementDefinition(t)||!depth||!m?.awake||!p||p.technique!==t.martialUse.technique||!int(p.cost,1)||!Object.hasOwn(s.actors[a].living.health,'stamina'))return {reason:'combat-reinforcement-capability'};
 const nominal=s.martialTechniques[p.technique].vitalCost,condition=architectureCondition(s,a,'martial');
 // No multiplication of a hybrid practitioner's strongest foreign body:
 // augmentation is bounded by the Martial anatomy and nominal intensity.
 const effort=Math.min(nominal,2**depth),extraForce=Math.floor(effort*condition/100),extraMotion=Math.floor(Math.min(depth,effort)*condition/100);
 if(!extraForce)return {reason:'combat-reinforcement-capability'};
 return {system:'martial',technique:p.technique,vitalCost:p.cost,addedForce:extraForce,addedSpeed:extraMotion,addedAcceleration:extraMotion,addedReflexes:extraMotion};
}
// Active locomotion is a temporary native expression, never permanent anatomy
// or a second movement action. Scale only the contributing native body, not
// a stronger foreign path; keep actual route, terrain, injuries and stamina.
// A prepaid manifestation can reinforce its actual native structure without
// producing a second health bar, independent ward or extra action. Only the
// strongest channel-matched structure is considered at the existing contact.
export function manifestationResistance(s,a,channel,seconds=0){
 if(s.embodiedAscension!==true||!live(s,a))return null;
 const choices=[],add=(system,p,percent)=>{if(!p||!percent)return;const base=nativeStructuralResistance(s,a,system,channel);if(!base)return;
  const resistance=Number([BigInt(Number.MAX_SAFE_INTEGER),BigInt(base)*BigInt(100+percent)/100n].reduce((x,y)=>x<y?x:y));
  if(resistance>base)choices.push({system,channel,foundation:p.foundation,resistance,percent,...(system==='martial'&&p.bodyForm?{bodyStage:p.stage,until:p.until}:{})});};
 if(channel==='kinetic'){
  const p=bladeManifestationPresence(s,a,seconds,'resistance'),g=genesisManifestationPresence(s,a,seconds);
  add('martial',p,p?.structuralPercent??p?.motionPercent??0);add('transmutation',g,g?.motionPercent??0);
 }else if(channel==='magical'){
  const p=arcaneManifestationPresence(s,a,s.arcane?.[a],seconds,null,true),sp=spatialManifestationPresence(s,a,seconds),g=genesisManifestationPresence(s,a,seconds);
  add('arcane',p,p?.structuralPercent??(p?.magicalEvasion?Math.min(75,p.magicalEvasion*5):p?.form==='domain'?25:0));
  add('dimensional',sp,sp?.strainRelief?sp.strainRelief*15:0);
  add('transmutation',g,g?.strainRelief?25:0);
 }else if(channel==='spiritual'){
  const p=soulManifestationPresence(s,a,seconds),div=divineEdictPresence(s,a,seconds);
  add('soul',p,p?.spiritualEvasion?Math.min(100,p.spiritualEvasion*10):0);
  if(s.divineFirmaments?.[a]?.personalEdicts?.[div?.foundation]?.channels.includes('spiritual'))add('godhood',div,div?.outputPercent??0);
 }
 return choices.sort((x,y)=>y.resistance-x.resistance||x.system.localeCompare(y.system))[0]??null;
}
export function manifestationLocomotion(s,a,seconds=0){
 const h=s.actors[a]?.living?.health;if(!h?.hp||s.embodiedAscension!==true||h.injuries.some(i=>i.blocks?.some(k=>['movement','exertion'].includes(k))))return [];
 const candidates=[['martial',bladeManifestationPresence(s,a,seconds,'motion')],['dimensional',spatialManifestationPresence(s,a,seconds)],['transmutation',genesisManifestationPresence(s,a,seconds)]],depths=new Map(embodiedDevelopment(s,a)),out=[];
 for(const [system,p] of candidates){const depth=depths.get(system);if(!p||!depth)continue;
  const motor=Math.max(depth,Math.floor(Math.sqrt(embodiedScale(s,a,system,depth)))),condition=architectureCondition(s,a,system)/100,coefficient=system==='transmutation'?2:3;
  const speed=1+Math.floor(motor*coefficient*condition*(100+(p.motionPercent??0))/100),acceleration=1+Math.floor(motor*2*condition*(100+(p.motionPercent??0))/100);
  out.push({system,foundation:p.foundation,until:p.until,speed,acceleration,efficiency:Math.floor((p.locomotionEfficiency??0)*condition),...(system==='martial'&&p.bodyForm&&p.motionPercent>0?{bodyStage:p.stage}:{})});
 }
 return out;
}
function prepareReposition(s,a,t,seconds,reinforcement,allowPresence=true){
 const c=t.combat,actor=s.actors[a],old=position(s,a);
 if(old&&!samePoint(old,c.from)||!actor.living?.health.hp)return {reason:'combat-position-unavailable'};
 const d=distance(c.from,c.to),body=embodiedCapability(s,a);
 const travelTime=(effect,presence)=>{
  const speed=Math.max(body.speed??1+body.agility,presence?.speed??0)+(effect?.addedSpeed??0),accel=Math.max(body.acceleration??0,presence?.acceleration??0)+(effect?.addedAcceleration??0);
  const traversed=d/(effect?.compression??1),travel=body.system&&accel?traversed<=speed*speed/accel?2*Math.sqrt(traversed/accel):traversed/speed+speed/accel:traversed/speed;
  return Math.max(seconds,Math.ceil(travel));
 };
 // Only claim accelerated arrival if the paid window covers the full
 // route. Otherwise resolve ordinary movement without a fictitious refill.
 const candidate=reinforcement??activeReinforcement(s,a),duration=travelTime(candidate);
 const usable=candidate?.prepaid&&!activeReinforcement(s,a,duration)?null:candidate;
 if(usable&&!usable.prepaid&&usable.until!==undefined&&usable.until-s.time<duration)return {reason:'combat-reinforcement-expiring'};
 const base=travelTime(usable),candidates=!usable&&allowPresence?manifestationLocomotion(s,a).map(x=>({...x,seconds:travelTime(null,x)})).filter(x=>x.until-s.time>=x.seconds&&(x.seconds<base||x.efficiency>0)):[];
 const presence=candidates.sort((x,y)=>x.seconds-y.seconds||y.efficiency-x.efficiency||x.system.localeCompare(y.system))[0];
 return {kind:'reposition',from:{...c.from},to:{...c.to},distance:d,seconds:presence?.seconds??base,staminaCost:Math.max(1,Math.ceil(d*(100-(presence?.efficiency??0))/(400*(usable?.compression??1)))),...(presence?{manifestationMotion:presence}:{}),...(usable?{reinforcement:usable}: {})};
}
export function applyReposition(s,q,p,success){
 if(!success)return {kind:'reposition',moved:false};
 const a=s.actors[q.actorId],threshold=!p.spatialExchange?interceptRunicThreshold(s,q.actorId,p.from,p.to):null,to=threshold&&!threshold.passThrough?threshold.point:p.to;a.combatCoordinates={location:a.location,...to};
 delete a.combatGuard;clearGroupMovement(s,q.actorId);
 const projectionLoss=reconcileProjectionDisplacement(s,q.actorId,p.from);
 const m=p.mount;
 if(m){
  const b=s.actors[m.beast],from=position(s,m.beast);b.mana-=m.cost;if(m.staminaCost)b.living.health.stamina-=m.staminaCost;
  b.combatCoordinates={location:b.location,...to};delete b.combatGuard;clearGroupMovement(s,m.beast);
  projectionLoss.push(...reconcileProjectionDisplacement(s,m.beast,from));
 }
 return {kind:'reposition',targetId:q.targetId,moved:true,from:p.from,to:{...to},distance:threshold&&!threshold.passThrough?distance(p.from,to):p.distance,arrivedAt:s.time,...(projectionLoss.length?{projectionLoss}:{}),...(threshold?{threshold:{...threshold,intended:{...p.to}}}:{}),...(p.spatialExchange?{spatialExchange:p.spatialExchange}:{}),...(p.manifestationMotion?{manifestationMotion:p.manifestationMotion}:{}),...(p.reinforcement?{reinforcement:p.reinforcement}:{}),...(m?{mount:{beast:m.beast,agreement:m.agreement,permission:m.permission,manaDelta:-m.cost,...(m.staminaCost?{staminaDelta:-m.staminaCost}:{})}}:{})};
}
// A short paid physical hold is a combat condition, not a new ownership
// or imprisonment system. The held actor owns the optional receipt record.
const CONTROL_WINDOW=12,PIN_WINDOW=20,CAPTURE_WINDOW=30,SURRENDER_WINDOW=15,BIND_WINDOW=18,BIND_REACH=10;
const controlModes=['grapple','escape','release','disarm','maintain','pin','capture','surrender','sever-guard','devour-vital','bind-intent','displace-intent'];
const phaseWindow=phase=>phase==='bound'?BIND_WINDOW:phase==='captured'?CAPTURE_WINDOW:phase==='pinned'?PIN_WINDOW:CONTROL_WINDOW;
const holderModes=['maintain','pin','capture'];
// Displacement follows a real locally known corridor; never fabricate a
// destination, move across an unknown wall, or reuse a native-only route.
function displacementRoute(s,a,route,location){
 if(typeof route!=='string'||route.startsWith('composed-combat-'))return null;
 const t=s.targets[route],c=t?.combat;
 return t&&!t.secret&&t.location===location&&t.context?.actorId===a&&c?.kind==='reposition'&&c.repeatable===true&&!c.reinforcement&&coordinate(c.from)&&coordinate(c.to)&&!samePoint(c.from,c.to)&&!t.context.successFacts.length&&Object.keys(t).every(k=>['location','progress','context','combat'].includes(k))?c:null;
}
export function displacementPath(s,a,b,route,direction){
 const actor=s.actors[a],c=displacementRoute(s,a,route,actor.location),x=position(s,a),y=position(s,b);
 if(!c||!x||!y||s.actors[b]?.location!==actor.location||!s.targets[route].context.requiresKnowledge.every(k=>actor.knowledge.includes(k))||!['push','pull'].includes(direction))return null;
 const dx=c.to.x-c.from.x,dy=c.to.y-c.from.y,px=y.x-c.from.x,py=y.y-c.from.y,dot=px*dx+py*dy;
 const length=distance(y,c.to),before=distance(x,y),after=distance(x,c.to);
 if(px*dy!==py*dx||dot<0||dot>=dx*dx+dy*dy||length>6||before>12||(direction==='push'?after<=before:after>=before))return null;
 // The segment must not carry the victim through the caster or another
 // occupied endpoint. A new corridor or obstacle is authored by the GM.
 const vx=c.to.x-y.x,vy=c.to.y-y.y,cx=x.x-y.x,cy=x.y-y.y,along=cx*vx+cy*vy;
 if(cx*vy===cy*vx&&along>0&&along<=vx*vx+vy*vy)return null;
 if(Object.entries(s.actors).some(([id,z])=>id!==b&&z.location===s.actors[a].location&&live(s,id)&&position(s,id)&&samePoint(position(s,id),c.to)))return null;
 return {from:{x:y.x,y:y.y},to:{...c.to},distance:length,direction};
}
export function controlProfile(mode){
 return {seconds:mode==='release'||mode==='surrender'?1:mode==='escape'?3:5,cost:mode==='release'||mode==='surrender'?0:1,requires:['release','surrender'].includes(mode)?[]:mode==='escape'?['movement']:['grip','movement']};
}
export function activeSurrender(s,a){
 const x=s.actors[a]?.combatSurrender;
 return x&&x.until>s.time&&live(s,a)&&live(s,x.recipient)&&s.actors[a].location===s.actors[x.recipient].location?x:null;
}
// A surrender addressed to this actor is an observable live offer, not
// acceptance or access to the surrendering actor's private record.
export function surrenderOffers(s,a){
 const offers=[];
 for(const [id,x] of Object.entries(s.actors))if(x.combatSurrender?.recipient===a){
  const offer=activeSurrender(s,id);if(offer)offers.push({opponent:id,until:offer.until});
 }
 return offers;
}
const blockedGrip=x=>x.living.health.injuries.some(i=>i.blocks?.some(k=>['grip','movement'].includes(k)));
function activeHold(s,victim){
 const x=s.actors[victim]?.combatHold,h=x&&s.actors[x.holder],v=s.actors[victim];
 if(!x||x.until<=s.time||!live(s,victim)||!live(s,x.holder)||h.location!==v.location||blockedGrip(h))return null;
 const a=position(s,victim),b=position(s,x.holder);
 if(!a||!b||distance(a,b)>(x.phase==='bound'?BIND_REACH:2))return null;
 if(x.phase==='bound'){const t=s.targets[x.targetId],expression=bladeDeployment(s,s.martial?.[x.holder],t?.martialUse?.technique);if(!t?.martialUse||!expression||expression.location!==h.location||expression.until<x.until||combatNativeFunctionBlocked(s,x.holder,t))return null;}
 return {...x,victim};
}
export function activeControl(s,a){
 const held=activeHold(s,a);if(held)return {...held,role:'held'};
 for(const [id,x] of Object.entries(s.actors))if(x.combatHold?.holder===a){const hold=activeHold(s,id);if(hold)return {...hold,role:'holder'};}
 return null;
}
export function reconcileControl(s){
 for(const [id,a] of Object.entries(s.actors)){
  if(a.combatReinforcement&&!activeReinforcement(s,id))delete a.combatReinforcement;
  if(a.combatHold&&!activeHold(s,id))delete a.combatHold;
  if(a.combatSurrender&&!activeSurrender(s,id))delete a.combatSurrender;
 }
}
function validateControl(s,a){
 const actor=s.actors[a],x=actor.combatHold;
 if(own(actor,'combatHold')){
  const t=s.targets[x?.targetId],r=s.history?.[x?.receipt]?.result,c=r?.combat,phase=x?.phase??'grappled';
  if(!only(x,['holder','targetId','receipt','revision','until','phase'])||!['grappled','pinned','captured','bound'].includes(phase)||!actor.living||!own(s.actors,x.holder)||x.holder===a||t?.combat?.kind!=='control'||!['grapple','bind-intent',...holderModes].includes(t.combat.mode)||(phase==='bound')!==(t.combat.mode==='bind-intent')||t.combat.opponent!==a||t.context.actorId!==x.holder||!completedCombat(t,true)||!int(x.revision,1,s.revision)||!int(x.until,1)||x.until-s.time>phaseWindow(phase)||r?.revision!==x.revision||r.status!=='committed'||!r.success||c?.kind!=='control'||c.mode!==t.combat.mode||c.established!==true||c.actorId!==x.holder||c.opponent!==a||c.until!==x.until||c.targetId!==x.targetId||(c.phase??'grappled')!==phase)throw Error('invalid combat hold evidence');
 }
 if(own(actor,'combatSurrender')){
  const x=actor.combatSurrender,t=s.targets[x?.targetId],r=s.history?.[x?.receipt]?.result,c=r?.combat;
  if(!only(x,['recipient','targetId','receipt','revision','until'])||!actor.living||!own(s.actors,x.recipient)||x.recipient===a||t?.combat?.kind!=='control'||t.combat.mode!=='surrender'||t.context.actorId!==a||t.combat.opponent!==x.recipient||!completedCombat(t,true)||!int(x.revision,1,s.revision)||!int(x.until,1)||x.until-s.time>SURRENDER_WINDOW||r?.revision!==x.revision||r.status!=='committed'||!r.success||c?.kind!=='control'||c.mode!=='surrender'||c.established!==true||c.actorId!==a||c.opponent!==x.recipient||c.targetId!==x.targetId||c.until!==x.until)throw Error('invalid surrender evidence');
 }
}
function prepareControl(s,q,t,seconds){
 const a=q.actorId,c=t.combat,b=c.opponent,x=s.actors[a],y=s.actors[b],hold=activeControl(s,a),other=activeControl(s,b);
 const boundPair=hold?.phase==='bound'&&(hold.role==='holder'?hold.victim===b:hold.holder===b);
 const reach=c.mode==='displace-intent'?12:c.mode==='sever-guard'?15:c.mode==='devour-vital'?8:c.mode==='bind-intent'||boundPair&&['escape','release','surrender'].includes(c.mode)?BIND_REACH:2;
 if(!live(s,b)||x.location!==y.location||!position(s,a)||!position(s,b)||distance(position(s,a),position(s,b))>reach||!Object.hasOwn(x.living.health,'stamina')||x.wildlife||y.wildlife)return {reason:'combat-control-capability'};
 const owns=hold?.role==='holder'&&hold.victim===b,held=hold?.role==='held'&&hold.holder===b,phase=hold?.phase??'grappled';
 const base={kind:'control',mode:c.mode,opponent:b};
 if(c.mode==='sever-guard'){
  if(hold||other)return {reason:'combat-already-held'};
  const g=activeCombatGuard(s,b,seconds);if(!g||g.until<=s.time+seconds||g.counter&&g.counter.against!=='kinetic')return {reason:'concept-guard-unavailable'};
  const force=embodiedCapability(s,a).force,opposition=embodiedCapability(s,b).force+(activeReinforcement(s,b,seconds)?.addedForce??0);
  if(opposition>force*4)return {reason:'combat-control-force'};
  const dc=Math.max(1,14+Math.floor((y.attribute-10)/2)+y.proficiency+Math.round(4*Math.log2(opposition/force))+(g.mode==='counter'?4:g.mode==='evade'?2:0));
  if(!Number.isSafeInteger(dc))return {reason:'overflow'};
  return {...base,dc,guardTarget:g.targetId,guardRevision:g.revision,bodilyForce:Math.min(force,opposition)};
 }
 if(c.mode==='devour-vital'){
  if(hold||other)return {reason:'combat-already-held'};
  const force=embodiedCapability(s,a).force,opposition=embodiedCapability(s,b).force+(activeReinforcement(s,b,seconds)?.addedForce??0),g=activeCombatGuard(s,b,seconds);
  if(opposition>force*4)return {reason:'combat-control-force'};
  // A prepared kinetic interception contests the arriving intent blade, not the hidden reserve.
  const dc=Math.max(1,16+Math.floor((y.attribute-10)/2)+y.proficiency+Math.round(4*Math.log2(opposition/force))+(g?.mode==='counter'?6:g?.mode==='evade'?4:g?.mode==='brace'?2:0));
  if(!Number.isSafeInteger(dc))return {reason:'overflow'};
  return {...base,dc,bodilyForce:Math.min(force,opposition)};
 }
 if(c.mode==='displace-intent'){
  if(hold||other)return {reason:'combat-already-held'};
  const displacement=displacementPath(s,a,b,c.route,c.direction);if(!displacement)return {reason:'concept-displacement-route'};
  const force=embodiedCapability(s,a).force,opposition=embodiedCapability(s,b).force+(activeReinforcement(s,b,seconds)?.addedForce??0),g=activeCombatGuard(s,b,seconds);
  if(opposition>force*4)return {reason:'combat-control-force'};
  const dc=Math.max(1,16+Math.floor((y.attribute-10)/2)+y.proficiency+Math.round(4*Math.log2(opposition/force))+(g?.mode==='counter'?6:g?.mode==='evade'?3:g?.mode==='brace'?4:0)+Math.ceil(displacement.distance/2));
  if(!Number.isSafeInteger(dc))return {reason:'overflow'};
  return {...base,dc,displacement,route:c.route,bodilyForce:Math.min(force,opposition)};
 }
 if(c.mode==='bind-intent'){
  if(hold||other)return {reason:'combat-already-held'};
  const expression=bladeDeployment(s,s.martial?.[a],t.martialUse?.technique);if(!expression||expression.location!==s.actors[a].location||expression.until-s.time<seconds+BIND_WINDOW)return {reason:'personal-blades-inactive'};
  const force=embodiedCapability(s,a).force,opposition=embodiedCapability(s,b).force+(activeReinforcement(s,b,seconds)?.addedForce??0),g=activeCombatGuard(s,b,seconds);
  if(opposition>force*4)return {reason:'combat-control-force'};
  const dc=Math.max(1,15+Math.floor((y.attribute-10)/2)+y.proficiency+Math.round(4*Math.log2(opposition/force))+(g?.mode==='counter'?6:g?.mode==='evade'?4:g?.mode==='brace'?2:0));
  if(!Number.isSafeInteger(dc)||!Number.isSafeInteger(s.time+seconds+BIND_WINDOW))return {reason:'overflow'};
  return {...base,dc,phase:'bound',until:s.time+seconds+BIND_WINDOW,bodilyForce:Math.min(force,opposition)};
 }
 if(boundPair&&!['escape','release','surrender'].includes(c.mode))return {reason:'combat-control-stage'};
 if(c.mode==='release')return owns?{...base,dc:0}:{reason:'combat-hold-unavailable'};
 if(c.mode==='surrender'){
  if(hold&&!held||other&&!owns&&!held||activeSurrender(s,a))return {reason:'combat-surrender-unavailable'};
  if(s.time>Number.MAX_SAFE_INTEGER-seconds-SURRENDER_WINDOW)return {reason:'overflow'};
  return {...base,dc:0,until:s.time+seconds+SURRENDER_WINDOW};
 }
 const submission=activeSurrender(s,b),accepted=c.mode==='capture'&&submission?.recipient===a&&submission.until>=s.time+seconds;
 if(c.mode==='escape'&&!held||holderModes.includes(c.mode)&&!owns&&!(accepted&&!hold&&!other))return {reason:'combat-hold-unavailable'};
 if(c.mode==='pin'&&phase!=='grappled'||c.mode==='capture'&&!accepted&&phase!=='pinned')return {reason:'combat-control-stage'};
 if((held&&c.mode==='escape'||owns&&['maintain','pin','capture','disarm'].includes(c.mode))&&hold.until<=s.time+seconds)return {reason:'combat-hold-expiring'};
 if(c.mode==='grapple'&&(hold||other))return {reason:'combat-already-held'};
 if(c.mode==='disarm'&&(hold&&!owns||other&&!(other.role==='held'&&other.holder===a)))return {reason:'combat-already-held'};
 const nextPhase=c.mode==='grapple'?'grappled':c.mode==='pin'?'pinned':c.mode==='capture'?'captured':c.mode==='maintain'?phase:null;
 if(nextPhase&&s.time>Number.MAX_SAFE_INTEGER-seconds-phaseWindow(nextPhase))return {reason:'overflow'};
 const weapon=c.mode==='disarm'?s.goods?.equipment?.[b]?.weapon:null;
 if(c.mode==='disarm'&&!weapon)return {reason:'equipment-unavailable'};
 // Existing prepaid Martial reinforcement contributes to a contest only
 // if it remains active through this contact. No reserve is spent twice.
 const controlForce=id=>embodiedCapability(s,id).force+(activeReinforcement(s,id,seconds)?.addedForce??0);
 const ownForce=controlForce(a),opposingForce=controlForce(b);
 if(!accepted&&opposingForce>ownForce*4&&!(held&&phase==='bound'&&c.mode==='escape'))return {reason:'combat-control-force'};
 const adjustment=Math.round(4*Math.log2(opposingForce/ownForce)),guard=activeCombatGuard(s,b,seconds);
 const escapePressure=c.mode==='escape'?(phase==='captured'?6:phase==='bound'?4:phase==='pinned'?3:0):0;
 const dc=accepted?0:Math.max(1,10+Math.floor((y.attribute-10)/2)+y.proficiency+adjustment+(guard?.mode==='evade'?4:guard?.mode==='brace'?2:0)+escapePressure+(c.mode==='pin'?2:0)-(c.mode==='disarm'&&owns?5:0));
 if(!Number.isSafeInteger(dc))return {reason:'overflow'};
 // Physical control works against actual opposing force, not the holder's
 // maximum theoretical output. An overwhelming practitioner need not exert
 // full strength to restrain a mortal; an opposed peer contest is costly.
 // Use the existing physical exertion curve, including prepaid reinforcement.
 const bodilyForce=s.embodiedAscension===true&&!accepted?Math.min(ownForce,opposingForce):1;
 return {...base,dc,...(bodilyForce>1?{bodilyForce}:{}),...(weapon?{weaponItem:weapon}:{}),...(nextPhase?{phase:nextPhase,until:s.time+seconds+phaseWindow(nextPhase)}:{}),...(accepted?{acceptedSurrender:true}:{})};
}
export function applyControl(s,q,p,success){
 const a=q.actorId,b=p.opponent,base={kind:'control',mode:p.mode,actorId:a,opponent:b,targetId:q.targetId,established:success,...(p.bodilyForce?{bodilyForce:p.bodilyForce}:{})};
 if(!success)return base;
 if(p.mode==='sever-guard'){
  const g=activeCombatGuard(s,b);if(!g||g.targetId!==p.guardTarget||g.revision!==p.guardRevision)return {...base,established:false};
  delete s.actors[b].combatGuard;return {...base,severedGuard:g.mode};
 }
 if(p.mode==='devour-vital')return base;
 if(p.mode==='displace-intent'){
  const path=displacementPath(s,a,b,p.route,p.displacement.direction);if(!path||!samePoint(path.from,p.displacement.from)||!samePoint(path.to,p.displacement.to)||activeControl(s,a)||activeControl(s,b))return {...base,established:false};
  const victim=s.actors[b];victim.combatCoordinates={location:victim.location,...path.to};delete victim.combatGuard;clearGroupMovement(s,b);const projectionLoss=reconcileProjectionDisplacement(s,b,path.from);return {...base,displacement:path,...(projectionLoss.length?{projectionLoss}:{})};
 }
 if(p.mode==='surrender'){
  s.actors[a].combatSurrender={recipient:b,targetId:q.targetId,receipt:q.requestId,revision:s.revision,until:p.until};
  // Voluntary lowering of one's own weapon. No obligation on the recipient.
  const slots=s.goods?.equipment?.[a];if(slots){delete slots.weapon;if(!Object.keys(slots).length)delete s.goods.equipment[a];}
  delete s.actors[a].combatGuard;clearGroupMovement(s,a);
  return {...base,until:p.until};
 }
 if(p.phase){
  s.actors[b].combatHold={holder:a,targetId:q.targetId,receipt:q.requestId,revision:s.revision,until:p.until,...(p.phase==='grappled'?{}:{phase:p.phase})};
  if(p.acceptedSurrender)delete s.actors[b].combatSurrender;
  for(const id of [a,b]){delete s.actors[id].combatGuard;clearGroupMovement(s,id);}
  return {...base,until:p.until,phase:p.phase,...(p.acceptedSurrender?{acceptedSurrender:true}:{})};
 }
 if(p.mode==='escape'||p.mode==='release'){const victim=p.mode==='escape'?a:b;delete s.actors[victim].combatHold;delete s.actors[victim].combatSurrender;return base;}
 const slots=s.goods.equipment[b];delete slots.weapon;if(!Object.keys(slots).length)delete s.goods.equipment[b];
 return {...base,disarmed:p.weaponItem};
}
export function validateCombat(s){
 for(const [id,t] of Object.entries(s.targets)){if(!own(t,'combat'))continue;const c=t.combat,a=t.context?.actorId;
  if(!rec(c)||!t.context||!s.actors[a]?.living||!only(t,[...basic,...native,...(c.kind==='battlefield'?['affiliation']:[])])||native.filter(k=>own(t,k)).length>1||!validCombatRoutine(s,t)||!validInvestment(s,t))throw Error('invalid combat target');
  if(c.kind==='control'){
   if(!only(c,['kind','mode','opponent','requires','repeatable',...(c.mode==='displace-intent'?['route','direction']:[])])||c.mode==='displace-intent'&&(!displacementRoute(s,a,c.route,t.location)||!['push','pull'].includes(c.direction)||!s.targets[c.route].context.requiresKnowledge.every(k=>t.context.requiresKnowledge.includes(k)))||!controlModes.includes(c.mode)||a===c.opponent||!s.actors[c.opponent]?.living||(['sever-guard','devour-vital','bind-intent','displace-intent'].includes(c.mode)?!(native.filter(k=>own(t,k)).length===1&&t.martialUse?.application==='intent'&&s.martialTechniques?.[t.martialUse.technique]?.personalBlade===a&&bladeConceptAllows(s,s.martialTechniques[t.martialUse.technique],c.mode==='sever-guard'?'sever':c.mode==='bind-intent'?'binding':c.mode==='displace-intent'?'displacement':'hunger')):native.some(k=>own(t,k)))||c.repeatable!==true||t.context.successFacts.length||t.context.dc!==1||t.context.cost!==controlProfile(c.mode).cost||t.context.seconds!==controlProfile(c.mode).seconds||JSON.stringify(c.requires??[])!==JSON.stringify(controlProfile(c.mode).requires))throw Error('invalid combat control');
   validatePhysical({physical:{requires:c.requires}});continue;
  }
  if(['team','position'].includes(c.kind)){
   const veiled=c.kind==='position'&&c.mode==='soul-veiled';
   if((veiled?!t.soulAccess||native.filter(k=>own(t,k)).length!==1:native.some(k=>own(t,k)))||!groupDefinition(s,t)||!int(t.context.cost,veiled?0:1)||!int(t.context.seconds,veiled?2:1,WINDOW)||t.context.successFacts.length)throw Error('invalid combat group action');
   validatePhysical({physical:{requires:c.requires}});continue;
  }
  if(c.kind==='track'){
   if(!trackingDefinition(s,t)||native.filter(k=>own(t,k)).length!==1)throw Error('invalid native tracking action');continue;
  }
  if(c.kind==='reinforce'){
   if(!only(c,['kind','reinforcement','requires','repeatable'])||!reinforcementDefinition(t)||c.repeatable!==true||t.context.successFacts.length||t.context.seconds!==2||t.context.cost!==1||t.context.dc!==1||JSON.stringify(c.requires)!==JSON.stringify(['movement','reinforcement']))throw Error('invalid sustained reinforcement target');
   continue;
  }
  if(c.kind==='reposition'){
   if(!only(c,['kind','from','to','requires','repeatable','reinforcement'])||!coordinate(c.from)||!coordinate(c.to)||samePoint(c.from,c.to)||(own(t.dimensionalUse,'returnMark')?own(c,'reinforcement')||native.filter(k=>own(t,k)).length!==1:own(c,'reinforcement')?!reinforcementDefinition(t):native.some(k=>own(t,k)))||!int(t.context.cost,t.arcaneUse?0:1)||t.context.dc!==1||t.context.successFacts.length)throw Error('invalid combat reposition');
   validatePhysical({physical:{requires:c.requires}});continue;
  }
  if(c.kind==='recover'){
   if(!only(c,['kind','repeatable'])||native.some(k=>own(t,k))||t.context.cost!==0||!int(t.context.seconds,1,10)||t.context.dc!==1||t.context.successFacts.length)throw Error('invalid combat recovery action');continue;
  }
  if(c.kind==='guard'){
   if(!modes.includes(c.mode)||t.context.seconds>WINDOW)throw Error('invalid combat guard');
   if(c.mode==='counter'){
    if(!only(c,['kind','mode','requires','against','scaling','repeatable','investment','embodiedWard','redirect'])||own(c,'redirect')&&(c.redirect!==true||c.against!=='kinetic'||c.scaling!=='native'||own(c,'investment')||own(c,'embodiedWard')||t.martialUse?.application!=='projection'||s.martialTechniques?.[t.martialUse.technique]?.personalBlade!==a||!bladeConceptAllows(s,s.martialTechniques[t.martialUse.technique],'redirection'))||own(c,'embodiedWard')&&(c.embodiedWard!==true||c.scaling!=='native'||!['martial','runic','mysticism','godhood'].includes(counterDefinition(t)?.system)||own(c,'investment'))||!counterDefinition(t)||!int(t.context.cost)||c.scaling==='patronage'&&native.some(k=>own(t,k)))throw Error('invalid combat counter');
   }else if(!only(c,['kind','mode','requires','repeatable'])||native.some(k=>own(t,k))||!int(t.context.cost,1))throw Error('invalid combat guard');
   validatePhysical({physical:{requires:c.requires}});continue;
  }
  if(c.kind==='battlefield'){
   if(!validBattlefield(s,t)||c.scaling==='patronage'&&native.some(k=>own(t,k)))throw Error('invalid native battlefield application');
   validatePhysical({physical:{requires:c.requires}});continue;
  }
  if(c.kind==='area'){
   if(!only(c,['kind','opponents','damage','damageKind','fatal','injury','requires','scaling','tempo','repeatable','investment','reach'])||own(c,'reach')&&!int(c.reach,1,2000000)||!Array.isArray(c.opponents)||c.opponents.length<2||c.opponents.length>12||new Set(c.opponents).size!==c.opponents.length||c.opponents.some(b=>typeof b!=='string'||b===a||!own(s.actors,b)||!s.actors[b].living||c.fatal===true&&!own(s.lifecycles,b))||!int(c.damage,c.opponents.length)||!['kinetic','magical','spiritual'].includes(c.damageKind)||c.scaling!=='native'||!offensiveSystem(t)||!['committed','heavy'].includes(c.tempo)||t.context.seconds<tempoProfile(c.tempo).seconds)throw Error('invalid combat area');
   validatePhysical({physical:{requires:c.requires,onSuccess:effect(c)}});continue;
  }
  if(c.kind!=='strike'||!only(c,['kind','opponent','damage','damageKind','fatal','injury','requires','scaling','tempo','repeatable','investment','weapon','weaponPower','naturalForm','hunterKit','reach','forceCap','reinforcement'])||own(c,'reinforcement')&&!reinforcementDefinition(t)||own(c,'forceCap')&&(!int(c.forceCap,1)||c.damageKind!=='kinetic'||c.scaling||c.weapon||c.naturalForm||c.hunterKit||native.some(k=>own(t,k))||c.fatal||c.injury)||own(c,'reach')&&!int(c.reach,1,2000000)||own(c,'weapon')&&c.weapon!==true||own(c,'weaponPower')&&(c.weaponPower!==true||c.weapon!==true)||c.opponent===a||!own(s.actors,c.opponent)||!s.actors[c.opponent].living||!int(c.damage,1)||!['kinetic','magical','spiritual'].includes(c.damageKind)||c.fatal===true&&!own(s.lifecycles,c.opponent))throw Error('invalid combat strike');
  validateHunterCounter(s,t);
  if(own(c,'scaling')&&(!['native','patronage'].includes(c.scaling)||!offensiveSystem(t)||c.scaling==='patronage'&&native.some(k=>own(t,k)))||['covenantUse','mysticismUse','godhoodUse'].some(k=>own(t,k))&&c.scaling!=='native'&&!reinforcementDefinition(t))throw Error('invalid native combat scaling');
  if(own(c,'tempo')&&(!tempoProfile(c.tempo)||t.context.seconds<tempoProfile(c.tempo).seconds))throw Error('invalid combat tempo');
  validatePhysical({physical:{requires:c.requires,onSuccess:effect(c)}});
 }
 for(const [a,actor] of Object.entries(s.actors)){
  if(own(actor,'combatCoordinates')){const p=actor.combatCoordinates;if(!actor.living||!only(p,['location','x','y'])||p.location!==actor.location||!coordinate({x:p.x,y:p.y}))throw Error('invalid combat coordinates');}
  validateReinforcement(s,a);validateControl(s,a);validateRecovery(s,a);validateGroupState(s,a);if(!own(actor,'combatGuard'))continue;const g=actor.combatGuard,t=s.targets[g?.targetId];
  if(!only(g,['targetId','mode','until','revision',...(g?.mode==='counter'?['counter','receipt']:recurringCombat(t)?['receipt']:[])])||!actor.living||t?.combat?.kind!=='guard'||t.context.actorId!==a||!completedCombat(t,true)||g.mode!==t.combat.mode||!int(g.revision,1,s.revision)||!int(g.until,1)||g.until-s.time>WINDOW)throw Error('invalid combat guard state');
  if(g.mode!=='counter'&&recurringCombat(t)){
   const r=s.history?.[g.receipt]?.result,x=r?.combat;
   if(typeof g.receipt!=='string'||r?.revision!==g.revision||r?.status!=='committed'||r?.success!==true||x?.kind!=='guard'||x.established!==true||x.actorId!==a||x.targetId!==g.targetId||x.mode!==g.mode||x.until!==g.until)throw Error('invalid recurring combat guard evidence');
  }
  if(g.mode==='counter'){
   const r=typeof g.receipt==='string'&&s.history?.[g.receipt]?.result,x=r?.combat;
   if(!validCounter(t,g.counter)||r?.revision!==g.revision||r?.success!==true||x?.kind!=='guard'||x.established!==true||x.actorId!==a||x.targetId!==g.targetId||x.mode!=='counter'||x.until!==g.until||!validCounter(t,x.counter)||x.counter.capacity!==g.counter.capacity||x.counter.reinforced!==g.counter.reinforced)throw Error('invalid combat counter evidence');
  }
 }
}
function effect(c){return {damage:c.damage,damageKind:c.damageKind,...(own(c,'fatal')?{fatal:c.fatal}:{}),...(own(c,'injury')?{injury:c.injury}:{})};}
const activeAnyGuard=(s,a,seconds=0)=>{const g=s.actors[a]?.combatGuard;return live(s,a)&&g&&s.targets[g.targetId]?.location===s.actors[a].location&&g.until>s.time&&g.until-s.time>=seconds?g:null;};
export function activeCombatGuard(s,a,seconds=0,scope=null){const g=activeAnyGuard(s,a,seconds);return g&&(s.targets[g.targetId].martialUse?.scope??null)===scope?g:null;}
// A geographically scoped counter is a separately paid ordinary combat
// guard. It intercepts one actual regional impact, never a personal attack.
export function applyMartialTerrain(s,a,p){const changes=[],defences=[],contacts=[],structural=p.annihilation===true;let breached=0;for(const region of p.regions){let output=p.output;for(const owner of Object.keys(s.actors).sort()){if(owner===a||!output||!scopeContains(s,region,s.actors[owner].location))continue;const guard=activeCombatGuard(s,owner,0,region);if(!guard?.counter||guard.counter.system!=='martial'||guard.counter.against!=='kinetic')continue;const absorbed=Math.min(output,guard.counter.capacity);output-=absorbed;delete s.actors[owner].combatGuard;defences.push({region,owner,absorbed});}
 const amount=Math.floor(output/(100+20*s.worldScopes[region].resistance)),conditional=protectPersonalTerrain(s,a,region,amount,'kinetic'),defended=protectTerrainDominion(s,a,region,conditional.amount,structural),formed=protectRunicTerrain(s,a,region,defended.amount,structural);defences.push(...conditional.defences,...defended.defences,...formed.defences);if(structural&&formed.amount>=200+20*s.worldScopes[p.scope].resistance)breached++;const impact=terrainImpact(s,region,formed.amount,output,'kinetic',structural);if(impact){changes.push(impact.change);contacts.push(impact.contact);}}
 const annihilated=structural&&breached===p.regions.length&&annihilateWorld(s,p.scope);return {kind:structural?'martial-world-annihilation':'martial-terrain-impact',scope:p.scope,changes,defences,contacts,...(structural?{annihilated:!!annihilated,regions:p.regions}:{})};}
export function prepareCombat(s,q,t,seconds,plans={}){const c=t.combat;if(!c)return null;const a=q.actorId,bad={reason:'combat-capability'};
 if(q.intent!=='attempt'||t.context.actorId!==a||!live(s,a)||s.actors[a].location!==t.location||s.actors[a].living.health.injuries.some(i=>i.blocks?.some(k=>c.requires?.includes(k))))return bad;
 // Functional native wounds can disable a specific delivery apparatus;
 // ordinary structural wear still scales output rather than forbidding it.
 if(combatNativeFunctionBlocked(s,a,t))return {reason:'combat-native-function-blocked'};
 if(c.kind==='control'){
  if(activeRecovery(s,a)&&!['escape','release','surrender'].includes(c.mode))return {reason:'combat-recovering'};
  return prepareControl(s,q,t,seconds);
 }
 if(activeControl(s,a)&&c.kind!=='recover')return {reason:'combat-held'};
 if(c.kind==='recover'){
  const h=s.actors[a].living.health,staminaGain=Object.hasOwn(h,'stamina')?staminaRecovery(h,Math.floor(seconds/2),s.embodiedAscension===true):0;
  const hpGain=naturalRecovery(s,a,seconds);
  return activeRecovery(s,a)||staminaGain||hpGain?{kind:'recover',...(staminaGain?{staminaGain}:{}),...(hpGain?{hpGain}:{})}:{reason:'combat-recovery-unneeded'};
 }
 const recovering=activeRecovery(s,a);
 if(recovering){
  // Releasing a technique creates a real opening, but an attained
  // Martial practitioner need not become helpless during ordinary
  // exertion. A limited, paid external/intent interception remains
  // feasible; stagger, restraint, injury and the original offensive
  // recovery deadline retain their normal meaning.
  const m=s.martial?.[a],l=s.martialLaws?.[m?.law],u=t.martialUse;
  const stage=u?.application==='projection'?'external':u?.application;
  const limited=s.embodiedAscension===true&&recovering.cause==='exertion'&&c.kind==='guard'&&c.mode==='counter'&&c.against==='kinetic'&&c.scaling==='native'&&!c.embodiedWard&&(c.investment??1)<=2&&
   ['external','intent','manifestation'].includes(stage)&&l?.refinementLaw&&l.mc01?.embodiment?.[stage]?.technique===u.technique&&m.mc01?.embodiment?.includes(stage)&&m.depth?.techniques[u.technique]?.proven&&
   (embodiedCapability(s,a).reflexes??0)>=8&&!s.actors[a].living.health.injuries.some(i=>i.blocks?.some(k=>['movement','reflexes'].includes(k)));
  // Other refined personal counters can be prepared within an actual
  // exertion opening. Retain the original deadline and native costs.
  // Borrowed authority, first proofs, shared sources and stagger are not
  // made eligible by this exception.
  const d=counterDefinition(t),arc=s.arcane?.[a],soul=s.souls?.[a],rune=plans.runicUse,space=s.dimensional?.[a],genesis=s.transmutation?.[a];
  const personal=d?.system==='arcane'?arc?.circle>=2&&arc.spells?.[t.arcaneUse.spell]?.proven&&plans.arcaneUse?.cost>0&&!plans.arcaneUse.sustained&&!plans.arcaneUse.origin&&!plans.arcaneUse.field&&!plans.arcaneUse.manifestation:
   d?.system==='soul'?soul?.proofs.length>=9&&t.soulAccess.form==='projection'&&plans.soulAccess?.su>0&&!plans.soulAccess.consume:
   d?.system==='runic'?rune?.charge>0&&!rune.apex&&!rune.donor&&s.runicSites?.[rune.site]?.portable&&!s.runicSites[rune.site].host&&s.runicArtifacts?.[rune.site]?.owner===a&&s.runicArtifacts[rune.site].proven:
   d?.system==='dimensional'?space?.proofs.includes(t.dimensionalUse.application)&&plans.dimensional?.sru>0&&!plans.dimensional.proof&&!plans.dimensional.authorityUsed&&!plans.dimensional.travel:
   d?.system==='transmutation'?genesis?.proofs.includes('metamorphosis')&&plans.transmutation?.metamorph&&!plans.transmutation.proof&&!plans.transmutation.consume&&!plans.transmutation.vital&&!plans.transmutation.sanctuaryWards?.length:false;
  const other=s.embodiedAscension===true&&recovering.cause==='exertion'&&c.kind==='guard'&&c.mode==='counter'&&!c.embodiedWard&&(c.investment??1)<=2&&seconds<=recovering.until-s.time&&personal&&refinedNative(s,a,t,d.system,plans);
  if(!limited&&!other)return {reason:'combat-recovering'};
 }
 let reinforcement=prepareReinforcement(s,a,t,plans);if(reinforcement?.reason)return reinforcement;
 if(c.kind==='reinforce'){
  if(!reinforcement||s.time>Number.MAX_SAFE_INTEGER-seconds-SUSTAIN_WINDOW)return bad;
  const cost=reinforcement.vitalCost*SUSTAIN_COST;
  if(!int(cost,1))return {reason:'overflow'};
  if(s.martial[a].vital<cost)return {reason:'vital-force'};
  plans.technique.cost=cost;
  return {kind:'reinforce',until:s.time+seconds+SUSTAIN_WINDOW,condition:architectureCondition(s,a,'martial'),reinforcement:{...reinforcement,vitalCost:cost}};
 }
 if(c.kind==='reposition'){
  if(own(t.dimensionalUse,'returnMark')){const x=plans.dimensional?.spatialExchange,old=position(s,a);if(!x||!old||!samePoint(old,x.from)||!samePoint(c.from,x.from)||!samePoint(c.to,x.to)||q.inputs?.mount||activeSurrender(s,a))return {reason:'combat-position-unavailable'};return {kind:'reposition',from:{...x.from},to:{...x.to},distance:distance(x.from,x.to),seconds,staminaCost:1,spatialExchange:x.id};}
  if(!q.inputs?.mount)return prepareReposition(s,a,t,seconds,reinforcement);
  const m=prepareCombatMount(s,q);if(m.reason)return m;
  if(!live(s,m.beast)||activeControl(s,m.beast)||activeRecovery(s,m.beast)||activeSurrender(s,m.beast)||activeSurrender(s,a))return {reason:'mount-combat-capability'};
  const carried=prepareReposition(s,m.beast,t,m.seconds,null,false);if(carried.reason)return carried;
  // Do not borrow a mount's native reinforcement or claim more speed than
  // its own existing physical movement planner can actually deliver.
  if(carried.reinforcement)return {reason:'mount-combat-reinforcement'};
  const h=s.actors[m.beast].living.health,staminaCost=Object.hasOwn(h,'stamina')?carried.staminaCost:0;
  if(staminaCost&&h.stamina<staminaCost)return {reason:'mount-stamina'};
  if(carried.seconds>m.expiresAt-s.time)return {reason:'mount-permission'};
  return {...carried,staminaCost:1,mount:{beast:m.beast,agreement:m.agreement,permission:m.permission,cost:m.cost,staminaCost}};
 }
 if(c.kind==='track')return prepareTracking(s,q,t,plans);
 if(c.kind==='battlefield'){const field=prepareBattlefield(s,q,t,seconds,plans);return field.reason?field:{...field,precision:deliveryPrecision(s,a,t,field.power.system,plans)};}
 if(['team','position'].includes(c.kind))return prepareGroup(s,q,t,seconds);
 if(c.kind==='guard'){
  if(activeAnyGuard(s,a)||s.time>Number.MAX_SAFE_INTEGER-seconds-WINDOW)return bad;
  if(c.mode!=='counter'){
   // Bracing commits the actual available body, not an unfunded native ward.
   // Evasion remains ordinary positional preparation rather than full force.
   const force=s.embodiedAscension===true&&c.mode==='brace'?embodiedCapability(s,a).force:1;
   return {kind:'guard',mode:c.mode,...(force>1?{bodilyForce:force}:{})};
  }
  const counter=prepareCounter(s,a,t,plans);if(counter.reason)return counter;const bodilyForce=counter.system==='martial'&&c.embodiedWard?martialWardForce(s,a,t,plans):c.against==='kinetic'&&!t.martialUse?.scope?nativeBodilyForce(s,a,{...t,combat:{...c,kind:'strike',damageKind:'kinetic'}},counter.system):0;return {kind:'guard',mode:c.mode,counter,...(bodilyForce>1?{bodilyForce}:{})};
 }
 const tempo=prepareTempo(s,q,t,plans.preparationSeconds??seconds);if(tempo?.reason)return tempo;
 if(c.kind==='area'){
  const offense=nativeOffense(s,a,t,plans);if(offense.reason)return offense;
  // Divide the single paid output over the authored footprint, even if some
  // intended occupants have moved away. No refund or concentration on survivors.
  const count=BigInt(c.opponents.length),power=BigInt(offense.potentialDamage),share=power/count,remainder=power%count,refined=!!refinedNative(s,a,t,offense.system,plans);
  if(share===0n)return {reason:'combat-area-output'};
  const impacts=[];
  for(let i=0;i<c.opponents.length;i++){
   const b=c.opponents[i];if(!live(s,b)||s.actors[b].location!==t.location)continue;
   const approach=contact(s,a,b,c,seconds,plans.arcaneUse?.relay);if(approach?.reason)continue;
   const p=prepareImpact(s,q,{...t,combat:{...c,opponent:b}},seconds,Number(share+(BigInt(i)<remainder?1n:0n)),offense,refined);
   if(approach)p.contact=approach;
   if(p.reason)return p;impacts.push(p);
  }
  if(!impacts.length)return {reason:'combat-opponent-unavailable'};
  const force=nativeBodilyForce(s,a,t,offense.system);
  return {kind:'area',dc:Math.min(...impacts.map(x=>x.dc)),offense,tempo,impacts,precision:deliveryPrecision(s,a,t,offense.system,plans),...(force>1?{bodilyForce:force,bodilyOutput:offense.potentialDamage}:{})};
 }
 const b=c.opponent;if(!live(s,b)||s.actors[b].location!==t.location)return {reason:'combat-opponent-unavailable'};
 const approach=contact(s,a,b,c,seconds,plans.arcaneUse?.relay);if(approach?.reason)return approach;
 const offense=c.scaling?nativeOffense(s,a,t,plans):null;if(offense?.reason)return offense;
 const closeWeapon=s.embodiedAscension===true&&c.weapon&&c.damageKind==='kinetic'&&(c.reach??2)<=2&&!c.naturalForm&&!c.hunterKit&&(!offense||offense.system==='martial'&&t.martialUse&&!['projection','intent','manifestation'].includes(t.martialUse.application)||offense.system==='transmutation');
 const weapon=weaponDelivery(s,a,t,offense,seconds,closeWeapon?embodiedCapability(s,a).force:1);if(weapon?.reason)return weapon;
 const kit=prepareHunterCounter(s,q,t);if(kit?.reason)return kit;
 const nativeDamage=weapon?.damage??offense?.potentialDamage??Math.min(Number.MAX_SAFE_INTEGER-evolvedAttack(s,a,t),c.damage)+evolvedAttack(s,a,t),releasedForce=offense?.system==='martial'&&plans.technique?.capturedForce?Math.min(plans.technique.capturedForce,offense.potentialDamage,Number.MAX_SAFE_INTEGER-nativeDamage):0,baseDamage=nativeDamage+releasedForce;
 const body=embodiedCapability(s,a),unarmed=c.damageKind==='kinetic'&&!c.weapon&&!c.naturalForm&&!c.hunterKit&&!offense&&(!native.some(k=>own(t,k))||!!reinforcement);
 if(c.forceCap!==undefined&&(!unarmed||!Object.hasOwn(s.actors[a].living.health,'stamina')||s.actors[a].wildlife))return {reason:'combat-force-capability'};
 if(unarmed&&!reinforcement)reinforcement=activeReinforcement(s,a,seconds);
 if(reinforcement?.until!==undefined&&reinforcement.until-s.time<seconds)return {reason:'combat-reinforcement-expiring'};
 const maximum=body.force+(reinforcement?.addedForce??0);
 const nativeForce=offense?nativeBodilyForce(s,a,t,offense.system):1;
 const force=unarmed?Math.min(maximum,c.forceCap??maximum):weapon?.bodilyForce??nativeForce;
 const damage=unarmed?Number([BigInt(baseDamage)*BigInt(force),BigInt(Number.MAX_SAFE_INTEGER)].reduce((x,y)=>x<y?x:y)):baseDamage;
 const p=prepareImpact(s,q,t,seconds,damage,offense,!!offense&&!!refinedNative(s,a,t,offense.system,plans),reinforcement,unarmed||closeWeapon);if(p.reason)return p;
 // The same actual bodily force used to deliver this ordinary impact
 // determines its physical expenditure. Native applications keep their
 // independent channel costs; a weapon or creature is not an unarmed blow.
 return {...p,...(releasedForce?{releasedForce}:{}),...(reinforcement?{reinforcement}:{}),...((unarmed||nativeForce>1||weapon?.bodilyForce)&&(force>1||c.forceCap!==undefined)?{bodilyForce:force,bodilyOutput:damage}:{}),...(c.forceCap!==undefined?{controlledForce:{expressed:force,cap:c.forceCap}}:{}),...(approach?{contact:approach}:{}),...(kit?{kit}:{}),...(tempo?{tempo}:{}),...(offense?{offense}:{}),...(weapon?{weapon}:{}),...(offense||weapon?{precision:(offense?deliveryPrecision(s,a,t,offense.system,plans):0)+(weapon?.precision??0)}:{})};
}
function prepareImpact(s,q,t,seconds,damage,offense,refined,reinforcement,unarmed=false){
 const c=t.combat,b=c.opponent,x=s.actors[b];
 const opening=exposedDefence(s,b,seconds),group=prepareGroupStrike(s,q,t,seconds);
 const current=activeCombatGuard(s,b,seconds),guard=current?.mode==='counter'&&current.counter.against!==c.damageKind?null:current;
 const contest=authorityContest(t,offense,refined,damage,guard?.counter,s.targets[guard?.targetId]);
 const domain=domainContest(s,q.actorId,b,t,seconds,offense,refined);
 const support=supportedPressure(combinedAuthorityPressure(contest,domain),group),pressure=support.adjustment;
 const breach=tacticalBreach(t,refined,group,opening);
 const reactive=c.damageKind==='kinetic'&&!activeControl(s,b)&&!activeRecovery(s,b,seconds)&&!x.living.health.injuries.some(i=>i.blocks?.some(k=>['movement','reflexes'].includes(k)))?activeReinforcement(s,b,seconds):null;
 // A practiced Martial release tracks movement through the same earned
 // kinetic coordination that enables its user's evasion. Compare those
 // capabilities rather than treating a peer as an ordinary aim apparatus
 // facing a flat supernatural penalty. Physical reflex difference, active
 // evasion, paid counter and intrinsic resistance all remain independent.
 // A current Martial body's ordinary unarmed contact uses its own earned
 // motor coordination as well as reflexes, even with empty Vital Force.
 // This offsets only matching Martial native evasion, never other channels.
 const martialCarrier=unarmed||offense?.system==='martial'&&nativeBodilyForce(s,q.actorId,t,'martial')>1;
 const bodilyTracking=s.embodiedAscension===true&&martialCarrier&&c.damageKind==='kinetic'&&s.martialLaws?.[s.martial?.[q.actorId]?.law]?.refinementLaw?.version===1;
 const trackingSystem=bodilyTracking?'martial':s.embodiedAscension===true&&refined?offense?.system:null;
 const matched=bodilyTracking||trackingSystem==='martial'&&c.damageKind==='kinetic'&&['projection','intent','manifestation'].includes(t.martialUse?.application)||trackingSystem==='arcane'&&c.damageKind==='magical'&&t.arcaneUse&&!t.arcaneUse.field&&!t.arcaneUse.origin&&!t.arcaneUse.manifestation&&!s.arcaneSpells[t.arcaneUse.spell]?.sustained||trackingSystem==='soul'&&c.damageKind==='spiritual'&&['projection','incarnation','split','domain','world','primordial'].includes(t.soulAccess?.form)&&!t.soulAccess.trait||trackingSystem==='transmutation'&&c.damageKind==='kinetic'&&t.transmutationUse?.application==='metamorphic'||trackingSystem==='dimensional'&&c.damageKind==='magical'&&['weave','fold'].includes(t.dimensionalUse?.application)&&!t.dimensionalUse.authority;
 // A native release can track its own channel, not borrow a stronger
 // foreign discipline's evasion or erase a different type of defence.
 const tracking=matched?Math.min(nativeEvasion(s,b,c.damageKind,trackingSystem,trackingSystem,0,seconds),nativeEvasion(s,q.actorId,c.damageKind,trackingSystem,trackingSystem,0,seconds)):0;
 const evasion=nativeEvasion(s,b,c.damageKind,bodilyTracking?'martial':offense?.system,undefined,tracking,seconds);
 const dc=Math.max(1,10+Math.floor((x.attribute-10)/2)+x.proficiency+(guard?.mode==='evade'?4:0)-opening+(group?.adjustment??0) +evasion+pressure+(c.damageKind==='kinetic'?(embodiedCapability(s,b).reflexes??embodiedCapability(s,b).agility)-(embodiedCapability(s,q.actorId).reflexes??embodiedCapability(s,q.actorId).agility)-(reinforcement?.addedReflexes??0)+(reactive?.addedReflexes??0):0));if(!int(dc,1))return {reason:'overflow'};
 const physical=preparePhysical(x,{physical:{onSuccess:effect({...c,damage})}},s.revision,q.targetId);if(physical.reason)return physical;
 return {kind:'strike',opponent:b,dc,physical,guard:guard?.mode??null,...(group?{group}:{}),...(opening?{opening}:{}),...(guard?.counter?{counter:guard.counter}:{}),...(contest?{authorityContest:contest.report}:{}),...(domain?{domainContest:domain.report}:{}),...(breach?{breach}:{}),...(support.support?{authoritySupport:support.support}:{}),...((contest&&domain||support.support)?{authorityPressure:pressure>0?'suppressed':pressure<0?'dominant':'contested'}:{})};
}
export function applyCombatGuard(s,q,p,success){if(!success)return {kind:'guard',established:false};const a=s.actors[q.actorId];a.combatGuard={targetId:q.targetId,mode:p.mode,until:s.time+WINDOW,revision:s.revision,...(p.counter?{counter:{...p.counter},receipt:q.requestId}:recurringCombat(s.targets[q.targetId])?{receipt:q.requestId}:{})};return {kind:'guard',established:true,mode:p.mode,until:a.combatGuard.until,...(p.counter?{actorId:q.actorId,targetId:q.targetId,counter:{...p.counter}}:recurringCombat(s.targets[q.targetId])?{actorId:q.actorId,targetId:q.targetId}:{})};}
export function incomingCombat(s,p,success){const b=s.actors[p.opponent];if(p.guard)delete b.combatGuard;consumeGroup(s,p.group);if(!success)return null;
 const raw=p.physical.onSuccess;
 // An ordinary stance can divert a fraction of an impact only within the
 // body's existing living capacity. It is not a percentage-based native
 // shield against unlimited output. Retain historical campaign semantics.
 const braceLoad=s.embodiedAscension===true?Math.min(raw.damage,b.living.health.maxHp):raw.damage;
 const absorbed=p.guard==='brace'?Math.floor(braceLoad/3):counterAbsorption(p.counter,raw.damage,raw.damageKind);const cover=coverAbsorption(p.group,raw.damage-absorbed);const armor=armorDelivery(s,p.opponent,raw.damageKind,raw.damage-absorbed-cover),damage=raw.damage-absorbed-cover-(armor?.absorbed??0);return {...p.physical,onSuccess:{...raw,damage,...(!damage?{injury:undefined,fatal:false}:{})},...(cover?{groupAbsorbed:cover}:{}),...(armor?{armor:{item:armor.item,absorbed:armor.absorbed,...(armor.wear?{integrity:spendEquipmentWear(s,armor)}:{})}}:{})};
}
export function combatView(s,a){const manifested=['kinetic','magical','spiritual'].map(channel=>manifestationResistance(s,a,channel)).filter(Boolean);const g=activeAnyGuard(s,a);const hold=activeControl(s,a),surrender=activeSurrender(s,a),offers=surrenderOffers(s,a),reinforcement=activeReinforcement(s,a);return {...(manifested.length?{manifestedResistance:manifested}:{}),...(offers.length?{combatSurrenderOffers:offers}:{}),...(reinforcement?{combatReinforcement:reinforcement}:{}),...(surrender?{combatSurrender:{recipient:surrender.recipient,until:surrender.until}}:{}),...(hold?{combatHold:{role:hold.role,opponent:hold.role==='held'?hold.holder:hold.victim,until:hold.until,...(hold.phase?{phase:hold.phase}:{})}}:{}),...recoveryView(s,a),...groupView(s,a),...(position(s,a)?{combatCoordinates:{...position(s,a)}}:{}),...(g?{combatGuard:{mode:g.mode,until:g.until,...(s.targets[g.targetId].martialUse?.scope?{scope:s.targets[g.targetId].martialUse.scope}:{}),...(g.counter?{counter:{...g.counter}}:{})}}:{})};}
