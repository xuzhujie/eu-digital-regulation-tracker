import assert from 'node:assert/strict';
import crypto from 'node:crypto';
const SHA='5bf6c26de776a7573662c5f7e7de2bd8a251b440f5224704aeb37e83b9b11395';
const digest=b=>crypto.createHash('sha256').update(b).digest('hex');
const H=x=>digest(JSON.stringify(x));
const publicFile='pilot-data/reviewed-dsa-intake-2026-12-26.json';
const officialUrl=u=>{try{const x=new URL(u);return x.protocol==='https:'&&!x.username&&!x.password&&['ec.europa.eu','digital-strategy.ec.europa.eu','eur-lex.europa.eu'].includes(x.hostname);}catch{return false;}};
export function readReviewedIntake(bytes){
 assert.equal(digest(bytes),SHA,'reviewed intake hash mismatch; re-review before import');
 const d=JSON.parse(bytes);assert.equal(d.schemaVersion,1);assert.equal(d.matters.length,3);assert.equal(Object.keys(d.signals).length,3);
 assert.ok(d.upstream.repository==='https://github.com/xuzhujie/dsa-enforcement-tracker');return d;
}
// Offline review entry point, not called by production build. Input raw public
// upstream bytes are verified and discarded; only allowlisted identity facts
// and official source links are checked, never upstream narrative or review logs.
export function verifyUpstreamSignals(bytes,registryBytes,updateBytes){
 const d=readReviewedIntake(bytes);
 assert.equal(digest(registryBytes),d.upstream.registrySha256,'upstream registry changed; review first');
 assert.equal(digest(updateBytes),d.upstream.updatesSha256,'upstream updates changed; review first');
 const registry=JSON.parse(registryBytes),updates=JSON.parse(updateBytes);
 for(const [id,s] of Object.entries(d.signals)){
  for(const [key,date,kind] of s.registryEvents) assert.equal(registry.case_events.filter(x=>x.event_id===key&&x.date===date&&x.kind===kind).length,1,'event signal mismatch '+id);
  for(const [key,url] of s.registrySources) assert.equal(registry.sources.filter(x=>x.source_id===key&&x.url===url).length,1,'source signal mismatch '+id);
  for(const [key,date,url] of s.updates) assert.equal(updates.items.filter(x=>x.item_key===key&&x.date===date&&x.link===url).length,1,'update signal mismatch '+id);
  if(s.correction)assert.equal(registry.fines.filter(x=>x.fine_id===s.correction.upstreamFineId&&x.decision_date===s.correction.observedWrongDate&&x.amount_eur_millions===200).length,1,'upstream discrepancy changed; review first');
 }
 return {commit:d.upstream.commit,matters:Object.keys(d.signals),status:'pass'};
}
export function applyReviewedDsaIntake(snapshot,bytes,previous=null,selected=null){
 const d=readReviewedIntake(bytes),s=structuredClone(snapshot);
 const included=selected===null?d.matters:d.matters.filter(m=>selected.includes(m.id));
 if(selected!==null){assert.ok(Array.isArray(selected));assert.equal(new Set(selected).size,selected.length,'duplicate selected matter');assert.equal(selected.length,included.length,'unknown selected matter');}
 const put=(collection,row)=>{
  const existing=s[collection].filter(x=>x.id===row.id);assert.ok(existing.length<=1,'duplicate existing ID');
  if(existing.length){assert.equal(H(existing[0]),H(row),'reviewed intake row conflict '+collection+'/'+row.id);return;}
  s[collection].push(row);
 };
 const translate=(col,id,fields)=>{
  const existing=s.translations.records[col][id];
  if(existing)assert.equal(H(existing),H(fields),'reviewed intake translation conflict '+id);
  else s.translations.records[col][id]=fields;
 };
 for(const m of included){
  assert.ok(d.signals[m.id]);assert.ok(['case','procedure'].includes(m.recordKind));
  const entity=d.entities.find(x=>x.id===m.entityId);assert.ok(entity);put('entities',entity);
  translate('entities',entity.id,{legalName:{zh:entity.legalName,en:entity.legalName},brand:{zh:entity.brand,en:entity.brand}});
  for(const id of m.legalBasisIds){
   const basis=d.legalBases.find(x=>x.id===id);if(basis){put('legalBases',basis);
    translate('legalBases',basis.id,Object.fromEntries(['label','family','provision','jurisdiction'].map(k=>[k,{zh:basis[k],en:basis[k]}])));}
   assert.ok(s.legalBases.some(x=>x.id===id),'unknown legal basis');
  }
  const evidenceIds=m.evidence.map(e=>e.id);
  for(const e of m.evidence){
   assert.ok(officialUrl(e.url),'not official evidence');
   put('evidence',{...e,title:e.title.zh,excerpt:e.excerpt.zh,status:'verified'});
   translate('evidence',e.id,{title:e.title,excerpt:e.excerpt});
  }
  for(const e of m.events){
   assert.ok(e.evidenceIds.length&&e.evidenceIds.every(id=>evidenceIds.includes(id)),'unlinked event evidence');
   put('events',{...e,label:e.label.zh,description:e.description.zh,[m.recordKind==='case'?'caseId':'procedureId']:m.id});
   translate('events',e.id,{label:e.label,description:e.description});
  }
  const common={id:m.id,recordKind:m.recordKind,sourceIds:['dsa'],authorityId:'ec',country:'EU',countryCode:'EU',entityId:m.entityId,title:m.title.zh,officialReference:m.officialReference,rawRecordId:m.rawRecordId,rawPath:publicFile,status:m.status,legalBasisIds:m.legalBasisIds,eventIds:m.events.map(x=>x.id),evidenceIds,verifiedAt:m.verifiedAt,summary:m.summary.zh};
  if(m.recordKind==='case'){
   const e=m.events.find(e=>e.kind==='decision');assert.equal(e.date,m.decisionDate);
   assert.equal(m.fineMinorUnits,20000000000);assert.equal(m.decisionDate,'2026-05-28');
   const penaltyId=m.id+'-penalty';
   put('cases',{...common,decisionDate:m.decisionDate,publicationDate:m.publicationDate,initialAmountIds:[penaltyId],identityNote:'Reviewed official Article 34 workstream; upstream umbrella and remedy date are not punishment identities.'});
   put('decisions',{id:m.id+'-decision',caseId:m.id,kind:'decision',date:e.date,label:e.label.en,amountIds:[penaltyId],evidenceIds:e.evidenceIds});
   put('penalties',{id:penaltyId,caseId:m.id,amount:{currency:'EUR',minorUnits:m.fineMinorUnits,display:'€200m',stage:'initial',countable:true,allocationStatus:'exact',label:'Initial decision amount'},decisionDate:e.date,currentStatus:m.status,sourceIds:['dsa']});
   const remedy=m.events.find(e=>e.id===m.remedyEventId);assert.equal(remedy.kind,'remedy');assert.notEqual(remedy.date,e.date);
   put('remedies',{id:m.id+'-action-plan',caseId:m.id,label:remedy.label.zh,status:'remedy',date:remedy.date,evidenceIds:remedy.evidenceIds});
   translate('remedies',m.id+'-action-plan',{label:remedy.label});
   translate('cases',m.id,{title:m.title,summary:m.summary});
  }else{
   assert.ok(!('fineMinorUnits' in m),'procedure cannot carry fine');
   put('procedures',{...common,...(m.decisionDate?{decisionDate:m.decisionDate}:{})});
   for(const event of m.events.filter(e=>e.kind==='decision')){
    put('decisions',{id:m.id+'-commitments-decision',procedureId:m.id,kind:'decision',date:event.date,label:event.label.en,amountIds:[],evidenceIds:event.evidenceIds});
   }
   translate('procedures',m.id,{title:m.title,summary:m.summary});
  }
 }
 const source=s.sources.find(x=>x.id==='dsa');assert.ok(source);
 const related=[...s.cases,...s.procedures].filter(x=>x.sourceIds.includes('dsa'));
 const count=s.cases.filter(x=>x.sourceIds.includes('dsa')).length;
 Object.assign(source,{remoteHead:d.upstream.commit,dataEntry:publicFile,scope:'Selected reviewed DSA cases, formal proceedings, binding commitments and remedy events',recordCount:related.length,loadedRecordCount:related.length,caseCount:count,lastSuccessfulAt:d.reviewedAt,fetchedAt:d.reviewedAt,note:'Public upstream identity signal reviewed at the pinned revision; independently verified official facts, limited case/workstream coverage, no automatic refresh.'});
 const tr=s.translations.records.sources.dsa;
 Object.assign(tr,{scope:{zh:source.scope,en:source.scope},note:{zh:source.note,en:source.note}});
 const {meta:_,...content}=s;const hash=H(content).slice(0,16),snapshotId='public-reviewed-dsa-intake-'+hash;
 const prev=previous?.meta;
 s.meta={...s.meta,snapshotId,snapshotHash:hash,dataAsOf:[s.meta.dataAsOf,d.reviewedAt].sort().at(-1),importStatus:'partial'};
 if(prev?.snapshotId===snapshotId){if(prev.previousSnapshotId)s.meta.previousSnapshotId=prev.previousSnapshotId;else delete s.meta.previousSnapshotId;}
 else if(prev?.snapshotId)s.meta.previousSnapshotId=prev.snapshotId;
 return s;
}
