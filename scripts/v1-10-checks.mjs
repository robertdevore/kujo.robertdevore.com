import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';
const binary=process.env.KUJO_BIN||path.resolve('.tools/kujo'),env={...process.env},receipts=[];
for(const k of Object.keys(env))if(/^(KUJO_|OPENAI_|ANTHROPIC_)/.test(k))delete env[k];
env.KUJO_AI_REPLAY_MODE='strict';fs.mkdirSync('work/v1-10',{recursive:true});
const cases=[
 ['success',null,0,'Call recovery, ordered writes and JSON boundaries verified'],
 ['arity','func target(value) { return value }\ntarget()',4,'expects'],
 ['noncallable','let number := 17\nnumber(1)',4,'non-function'],
];
for(const mode of [[],['--interpreter']])for(const [name,source,exit,reason] of cases){
 const file=source===null?'examples/supplemental/v1-10-contracts.kujo':`work/v1-10/${name}.kujo`;if(source!==null)fs.writeFileSync(file,source+'\n');
 const args=['run','--untrusted',...mode,file];const r=spawnSync(binary,args,{env,encoding:'utf8',timeout:10000});assert.ifError(r.error);assert.equal(r.status,exit,`${name}: ${r.stderr}`);assert.ok((r.stdout+r.stderr).toLowerCase().includes(reason.toLowerCase()),`${name}: ${r.stderr}`);receipts.push({name,args,exit:r.status,stdout:r.stdout,stderr:r.stderr});
}
fs.writeFileSync('evidence/v1-10-checks.json',JSON.stringify({version:'1.10.0',date:'2026-11-22',receipts},null,2)+'\n');console.log(`PASS: ${receipts.length} Kujo 1.10 contract checks in VM and interpreter`);
