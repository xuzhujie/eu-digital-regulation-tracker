import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
const gate='scripts/public-artifact-check.mjs';
const run = (dir)=>spawnSync(process.execPath,[gate,dir],{encoding:'utf8',env:{...process.env,VITE_BASE_PATH:'/eu-digital-regulation-tracker/'}});
assert.equal(run('dist').status,0,'clean artifact');
const cases=[
 ['extra JSON', d=>fs.writeFileSync(path.join(d,'data/history.json'),'{}'),'unexpected-or-unlinked-file'],
 ['unlinked asset',d=>fs.writeFileSync(path.join(d,'assets','orphan.js'),'void 0'),'unexpected-or-unlinked-file'],
 ['symlink',d=>fs.symlinkSync('index.html',path.join(d,'link.html')),'hidden-or-symlink'],
 ['hidden file',d=>fs.writeFileSync(path.join(d,'.env'),'synthetic=1'),'hidden-or-symlink'],
 ['nested excluded key',d=>{
  const p=path.join(d,'data/current-snapshot.json');const x=JSON.parse(fs.readFileSync(p));x.meta.extra={referenceRecords:[{synthetic:true}]};fs.writeFileSync(p,JSON.stringify(x));
 },'private-provenance'],
 ['escaped excluded key',d=>{
  const p=path.join(d,'data/current-snapshot.json');const x=JSON.parse(fs.readFileSync(p));x.meta.extra={referenceRecords:[]};fs.writeFileSync(p,JSON.stringify(x).replace('referenceRecords','reference\\u0052ecords'));
 },'excluded-structure'],
 ['invalid JSON',d=>fs.appendFileSync(path.join(d,'data/current-snapshot.json'),'bad'),'invalid-json'],
 ['snapshot mismatch',d=>fs.appendFileSync(path.join(d,'data/current-snapshot.json'),'\n'),'snapshot-byte-mismatch'],
 ['generic source identifier',d=>{const p=path.join(d,'data/current-snapshot.json');const x=JSON.parse(fs.readFileSync(p));x.meta.extra='ETid-'+'999999';fs.writeFileSync(p,JSON.stringify(x));},'private-provenance'],
 ['bundle provenance',d=>{const name=fs.readdirSync(path.join(d,'assets')).find(n=>n.endsWith('.js'));fs.appendFileSync(path.join(d,'assets',name),'/* synthetic private-provenance marker */');},'private-provenance'],
];
for(const [name,mutate,rule] of cases){
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'eu-public-artifact-negative-'));
 try{fs.cpSync('dist',path.join(temp,'dist'),{recursive:true});const d=path.join(temp,'dist');mutate(d);const r=run(d);assert.equal(r.status,1,name);assert.ok(r.stderr.includes(rule),name+': '+r.stderr);console.log('PASS rejected '+name);}
 finally{fs.rmSync(temp,{recursive:true,force:true});}
}
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'eu-public-artifact-positive-'));
try{const d=path.join(temp,'dist');fs.cpSync('dist',d,{recursive:true});const p=path.join(d,'index.html');fs.appendFileSync(p,'<!-- GDPR official public caption -->');assert.equal(run(d).status,0);console.log('PASS allowed legitimate GDPR caption');}finally{fs.rmSync(temp,{recursive:true,force:true});}
