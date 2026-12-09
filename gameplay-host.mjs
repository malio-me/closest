// Local authenticated transport for a trusted GM/orchestrator. This is not
// a public internet server, a model, a second resolver or a second save owner.
import {createServer} from 'node:http';
import {timingSafeEqual} from 'node:crypto';
import {realpathSync,statSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {dispatchGateway} from './gateway.mjs';
import {renderGameplay} from './gameplay-renderer.mjs';

const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const token=x=>typeof x==='string'&&x.length>=32&&x.length<=256&&!/\s/.test(x);
const same=(a,b)=>{if(typeof a!=='string'||typeof b!=='string')return false;const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y);};
const draftIntents=new Set(['gameplay-world-prepare','gameplay-world-fill','gameplay-world-view','gameplay-world-finalize']);
const gmIntents=new Set([...draftIntents,'gm-scene','gm-batch','gm-batch-reconcile','gm-register','gm-reveal','gm-populate','gm-expand','gameplay-create','world-view','gm-context','gameplay-composition','gameplay-say','gameplay-turn','gameplay-reconcile','accept-recruitment','decline-recruitment','accept-freight','decline-freight','grant-recognition','refuse-recognition','propose-treaty','ratify-treaty','reject-treaty','end-treaty','accept-succession','reject-succession','enter-institutional-contract','patronage','cultivate-mysticism','interact','attempt','apprentice','qualify','cultivate-martial','cultivate-arcane','cultivate-runic','cultivate-soul','cultivate-dimensional','cultivate-transmutation','cultivate-covenant','cultivate-godhood']);
const writes=new Set(['gameplay-world-prepare','gameplay-world-fill','gameplay-world-finalize','gm-batch','gameplay-turn','gameplay-say','gm-register','gm-reveal','gm-populate','gm-expand','gameplay-create','accept-recruitment','decline-recruitment','accept-freight','decline-freight','grant-recognition','refuse-recognition','propose-treaty','ratify-treaty','reject-treaty','end-treaty','accept-succession','reject-succession','enter-institutional-contract','patronage','cultivate-mysticism','interact','attempt','apprentice','qualify','cultivate-martial','cultivate-arcane','cultivate-runic','cultivate-soul','cultivate-dimensional','cultivate-transmutation','cultivate-covenant','cultivate-godhood']);
function failure(status,reason){return {status,reason};}
function send(res,code,result){
 const body=JSON.stringify(result);
 res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
 res.end(body);
}
async function commandBody(req){
 if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']??''))throw Object.assign(Error('content type'),{http:415});
 let n=0;const chunks=[];
 // Do not allocate unbounded command bodies.
 for await(const chunk of req){n+=chunk.length;if(n>262144)throw Object.assign(Error('body too large'),{http:413});chunks.push(chunk);}
 try{const q=JSON.parse(Buffer.concat(chunks).toString('utf8'));if(!object(q))throw Error('object required');return q;}catch{throw Object.assign(Error('invalid command'),{http:400});}
}
export function createGameplayHost({root,campaignId,actorId,principal='player',playerToken,gmToken}){
 if(!id(campaignId)||!id(actorId)||!id(principal)||['gm','world'].includes(principal)||!token(playerToken)||gmToken!==undefined&&(!token(gmToken)||same(gmToken,playerToken)))throw Error('invalid host configuration');
 const directory=realpathSync(root);if(!statSync(directory).isDirectory())throw Error('invalid save directory');
 return createServer(async(req,res)=>{
  const auth=req.headers.authorization,credential=typeof auth==='string'&&auth.startsWith('Bearer ')?auth.slice(7):null;
  const role=same(credential,playerToken)?'player':same(credential,gmToken)?'gm':null;
  if(!role){req.resume();return send(res,401,failure('rejected','authentication'));}
  let q;
  try{
   if(req.method==='GET'&&req.url==='/scene'&&role==='player')q={intent:'gameplay-scene'};
   else if(req.method==='POST'&&req.url==='/command')q=await commandBody(req);
   else return send(res,404,failure('rejected','unknown-route'));
  }catch(e){if(!res.destroyed)send(res,e.http??400,failure('rejected','invalid-command'));return;}
  if(own(q,'campaignId')&&q.campaignId!==campaignId||own(q,'principal')||typeof q.intent!=='string')return send(res,403,failure('rejected','host-scope'));
  if(role==='player'){
   const selected=own(q,'actorId')?q.actorId:q.action?.actorId??actorId;
   if(!q.intent.startsWith('gameplay-')||(q.intent==='gameplay-create'||draftIntents.has(q.intent))||!id(selected)||q.action&&(!object(q.action)||q.action.campaignId!==campaignId||q.action.actorId!==selected))return send(res,403,failure('rejected','host-scope'));
   q={...q,campaignId,actorId:selected};
  }else{
   if(!gmIntents.has(q.intent)||draftIntents.has(q.intent)&&own(q,'actorId')||(['gameplay-turn','gameplay-reconcile'].includes(q.intent)&&typeof q.action?.inputs?.npcDecision!=='boolean')||q.intent==='gameplay-say'&&typeof q.terms?.npcDecision!=='boolean')return send(res,403,failure('rejected','host-scope'));
   q={...q,campaignId};
  }
  try{
   const result=await dispatchGateway(directory,role==='gm'?'gm':principal,q,role==='player'?{actorScope:actorId}:{});
   // Opt-in display of the same authoritative reply. Keep JSON as the
   // default for GM/chat tools; never render private GM authoring state.
   if(role==='player'&&['gameplay-scene','gameplay-view','gameplay-record','gameplay-turn','gameplay-say','gameplay-reconcile','gameplay-perspective'].includes(q.intent)&&String(req.headers.accept??'').split(',').some(x=>x.trim().split(';')[0]==='text/html')){
    const cursor=req.headers['x-elyndra-after-receipt'],afterReceiptRevision=typeof cursor==='string'&&/^\d+$/.test(cursor)?Number(cursor):-1;
    const body=renderGameplay(result,{afterReceiptRevision});
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'"});
    return res.end(body);
   }
   return send(res,200,result);
  }catch(e){
   if(e.code==='HOST_SCOPE')return send(res,403,failure('rejected','host-scope'));
   // An exception from a mutating transaction is never evidence of
   // success or failure. The caller keeps the original request and may
   // reconcile it against the persisted receipt, without rerolling.
   if(writes.has(q.intent))return send(res,e.code==='EEXIST'?409:503,failure('unconfirmed','retain-original-request'));
   return send(res,400,failure('rejected','inspection-unavailable'));
  }
 });
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [root,campaignId,actorId,principal='player',portText='8787']=process.argv.slice(2);
 const port=Number(portText);if(!Number.isSafeInteger(port)||port<1||port>65535)throw Error('invalid port');
 const host=createGameplayHost({root,campaignId,actorId,principal,playerToken:process.env.ELYNDRA_HOST_TOKEN,gmToken:process.env.ELYNDRA_GM_TOKEN});
 host.listen(port,'127.0.0.1',()=>console.log('Elyndra local host listening on 127.0.0.1:'+port));
}
