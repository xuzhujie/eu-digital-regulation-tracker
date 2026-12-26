import fs from 'node:fs';
import path from 'node:path';
import { TextDecoder } from 'node:util';

const root = process.cwd();
const dist = path.resolve(process.argv[2] || 'dist');
const input = path.resolve(root, 'public/data/current-snapshot.json');
const base = process.env.VITE_BASE_PATH ?? '/';
const fail = rule => { throw new Error(rule); };
const readUtf8 = (file, name) => {
  try { return new TextDecoder('utf-8', {fatal:true}).decode(fs.readFileSync(file)); }
  catch { return fail('invalid-read-or-utf8', name); }
};
const marker = /\bETid(?:[-_]?\d+)?\b|referenceRecords|gdprReferences?|privateSource|privateWorkbook|private[-_ ]provenance|internal[-_ ]workbook/i;
const optionalMarkers = (process.env.PUBLIC_ARTIFACT_PRIVATE_MARKERS ?? '').split('|').filter(Boolean);
const forbidden = value => marker.test(value) || optionalMarkers.some(token => value.includes(token));
const excludedKey = /^(?:referenceRecords|gdprReferences?|gdprFineSummary|privateSource|privateWorkbook|intelligence|briefArchive|historyArchive)$/i;
function inspectValue(v, name) {
  if(typeof v === 'string') {
    if(forbidden(v)) fail('private-provenance',name);
  } else if(v && typeof v === 'object'){
    for(const [key, val] of Object.entries(v)){
      if(excludedKey.test(key) || forbidden(key)) fail('excluded-structure', name);
      inspectValue(val,name);
    }
  }
}
function walk(dir, prefix='') {
  if(!fs.lstatSync(dir).isDirectory() || fs.lstatSync(dir).isSymbolicLink()) fail('unexpected-directory',prefix || '.');
  let files=[];
  for(const e of fs.readdirSync(dir, {withFileTypes:true})){
    const rel=prefix+e.name;
    if(e.name.startsWith('.') || e.isSymbolicLink()) fail('hidden-or-symlink',rel);
    if(e.isDirectory()){
      if(!['assets','data'].includes(rel)) fail('unexpected-directory',rel);
      files.push(...walk(path.join(dir,e.name), rel+'/'));
    }else if(e.isFile() && fs.lstatSync(path.join(dir,e.name)).nlink === 1) files.push(rel);
    else fail('not-independent-regular-file',rel);
  }
  return files;
}
try {
  const files=walk(dist);
  const names=new Set(files);
  for(const required of ['index.html','data/current-snapshot.json']) if(!names.has(required)) fail('missing-required', required);
  for(const rel of files) {
    const s=readUtf8(path.join(dist,rel),rel);
    if(forbidden(s)) fail('private-provenance',rel);
    if(rel.endsWith('.json')) {
      let parsed; try {parsed=JSON.parse(s);} catch {fail('invalid-json',rel);}
      inspectValue(parsed,rel);
    }
  }
  const html=readUtf8(path.join(dist,'index.html'),'index.html');
  const refs=[...html.matchAll(/(?:src|href)\s*=\s*["']([^"']+)["']/gi)].map(m=>m[1]);
  const declared=refs.map(ref=>{
    if(!ref.startsWith(base)) fail('unexpected-html-reference','index.html');
    const rel=ref.slice(base.length);
    if(!/^assets\/[\w-]+\.(?:js|css)$/.test(rel)) fail('unexpected-html-reference','index.html');
    return rel;
  });
  if(declared.length!==2 || new Set(declared).size!==2 || declared.filter(n=>n.endsWith('.js')).length!==1 || declared.filter(n=>n.endsWith('.css')).length!==1) fail('entry-assets-shape','index.html');
  const allowed=new Set(['index.html','data/current-snapshot.json',...declared]);
  for(const rel of files) if(!allowed.has(rel)) fail('unexpected-or-unlinked-file', rel);
  for(const rel of allowed) if(!names.has(rel)) fail('missing-linked-file', rel);
  const actual=fs.readFileSync(path.join(dist,'data/current-snapshot.json'));
  if(!actual.equals(fs.readFileSync(input))) fail('snapshot-byte-mismatch','data/current-snapshot.json');
  console.log(JSON.stringify({status:'pass',files:files.sort()}));
} catch (e) {
  console.error('Public artifact gate failed: ' + (/^[a-z-]+$/.test(e.message) ? e.message : 'filesystem-or-configuration-error'));
  process.exitCode=1;
}
