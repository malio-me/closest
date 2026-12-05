import {decodeCurrent as decode,digest} from './cloud-adapter.mjs';
import {statusWindows,actionWindows} from './system-windows.mjs';
import {resolve,nextNpcTurn,worldView,view,currentRulesReason} from './engine.mjs';
import {gmContext} from './world-registry.mjs';
// Stateless transport boundary. Only the trusted orchestrator supplies snapshots.
export function prepare(snapshot,q,principal){
 if(typeof snapshot.revision!=='string'||!snapshot.revision)throw Error('missing provider revision');
 const s=decode(snapshot.text,q.campaignId),out=resolve(s,q,principal);
 const obsolete=currentRulesReason(out.state);if(obsolete)return {kind:'result',result:{status:'rejected',reason:obsolete}};
 if(out.state===s)return {kind:'result',result:out.result};
 return {kind:'write',revision:snapshot.revision,before:snapshot.text.replace(/^\uFEFF/,'').trimEnd(),after:JSON.stringify(out.state),digest:digest(out.state)};
}
export function reconcile(snapshot,q,principal){return reconcileState(decode(snapshot.text,q.campaignId),q,principal);}
// Trusted caller already decoded the same state. The resolver checks its
// validity and exact request fingerprint before returning the committed receipt.
export function reconcileState(s,q,principal){
 const obsolete=currentRulesReason(s);if(obsolete)throw Error(obsolete);
 // Never call resolver for an absent request: no speculative second roll.
 if(!Object.hasOwn(s.history,q.requestId))throw Error('commit unconfirmed');
 const out=resolve(s,q,principal);
 if(out.state!==s||out.result.status!=='committed')throw Error('commit unconfirmed');
 return out.result;
}

// Read-only scheduling query; callers submit the returned request via prepare.
export function schedule(snapshot,campaignId,principal){return nextNpcTurn(decode(snapshot.text,campaignId),principal);}

export function inspectWorld(snapshot,campaignId,principal,actorId){return worldView(decode(snapshot.text,campaignId),principal,actorId);}
export function inspectGmContext(snapshot,campaignId,principal,actorId,selection){return gmContext(decode(snapshot.text,campaignId),principal,actorId,selection);}

// Read-only player-facing projections. Action presentation requires exact
// committed request replay; current status is separately revision-labelled.
export function inspectWindows(snapshot,campaignId,principal,actorId){
 const s=decode(snapshot.text,campaignId);return statusWindows(view(s,actorId,principal));
}
export function reconcileWindows(snapshot,q,principal){
 const result=reconcile(snapshot,q,principal);return actionWindows(result);
}
