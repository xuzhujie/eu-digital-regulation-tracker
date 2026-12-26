import assert from 'node:assert/strict';
import crypto from 'node:crypto';
const SHA='90854cb30552003f1fe56cb68ccad426c11ba7f2ed9168b7e1b5b35e58060fab';
const H=v=>v===undefined?null:crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
const allowed=new Set(['sources','entities','legalBases','cases','procedures','decisions','penalties','events','remedies','evidence']);
export function applyReviewedDsaDelta(snapshot,bytes,previous=null){
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),SHA,'reviewed delta hash mismatch; review replacement first');
 const d=JSON.parse(bytes);
 assert.equal(d.schemaVersion,1);assert.equal(d.rows.length,21);assert.equal(d.translations.length,17);
 const s=structuredClone(snapshot);
 function verify(row,seen){assert.ok(allowed.has(row.collection));assert.ok(typeof row.id==='string');const key=row.collection+'/'+row.id;assert.ok(!seen.has(key));seen.add(key);}
 const rowSeen=new Set(),trSeen=new Set();
 for(const row of d.rows){
  verify(row,rowSeen);
  assert.equal(row.record.id,row.id);
  const items=s[row.collection];assert.ok(Array.isArray(items));
  const current=items.filter(x=>x.id===row.id);assert.ok(current.length<=1);
  if(H(current[0])===H(row.record))continue;
  assert.equal(H(current[0]),row.previousHash,'reviewed row precondition '+row.collection+'/'+row.id);
  if(current.length)items[items.findIndex(x=>x.id===row.id)]=row.record;else items.push(row.record);
 }
 for(const row of d.translations){
  verify(row,trSeen);const items=s.translations.records[row.collection];assert.ok(items);
  if(H(items[row.id])===H(row.record))continue;
  assert.equal(H(items[row.id]),row.previousHash,'reviewed translation precondition '+row.collection+'/'+row.id);
  items[row.id]=row.record;
 }
 const {meta:_,...content}=s;
 const hash=H(content).slice(0,16),snapshotId='public-dsa-review-'+hash;
 const prev=previous?.meta;
 s.meta={...s.meta,dataAsOf:[s.meta.dataAsOf,d.dataAsOf].sort().at(-1),importStatus:'partial',snapshotId,snapshotHash:hash};
 if(prev?.snapshotId===snapshotId){if(prev.previousSnapshotId)s.meta.previousSnapshotId=prev.previousSnapshotId;else delete s.meta.previousSnapshotId;}
 else if(prev?.snapshotId)s.meta.previousSnapshotId=prev.snapshotId;
 return s;
}
