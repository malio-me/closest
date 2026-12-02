import {readFileSync} from 'node:fs';
import {lockedTransaction} from './engine.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';
const {q,principal,options}=JSON.parse(readFileSync(0,'utf8'));
const operation=options?.gameplay?(s,q,p)=>lockedGameplayOperation(s,q,p,{worldTurns:options.worldTurns??1,repeat:options.repeat??1,maxSeconds:options.maxSeconds,sequence:options.sequence}):undefined;
console.log(JSON.stringify(lockedTransaction(process.argv[2],q,principal,undefined,operation)));
