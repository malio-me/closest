import {readFileSync} from 'node:fs';
import {lockedTransaction,validate} from './engine.mjs';
import {gmAuthorized} from './world-registry.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';
const {q,principal,options}=JSON.parse(readFileSync(0,'utf8'));
const batchOperation=options?.gmBatch===true?(await import('./gm-turn.mjs')).runGmBatch:null;
const operation=batchOperation?(s,q,p)=>{validate(s);if(p!=='gm'||!gmAuthorized(s,p))throw Error('unauthorized GM batch');return batchOperation(s,q);}:options?.gameplay?(s,q,p)=>lockedGameplayOperation(s,q,p,{worldTurns:options.worldTurns??1,repeat:options.repeat??1,maxSeconds:options.maxSeconds,sequence:options.sequence}):undefined;
console.log(JSON.stringify(lockedTransaction(process.argv[2],q,principal,undefined,operation)));
