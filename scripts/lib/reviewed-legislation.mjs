import assert from 'node:assert/strict';
import crypto from 'node:crypto';
const SHA='e4f9204bd11d1a99d636236d64c0a9c7200937871358d8442a77f9e8588f9eee';
const H=v=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
const file='pilot-data/reviewed-legislation-2026-12-26.json';
const phases=new Set(['signed','published','entry_into_force','application']);
const legalHost=new Set(['eur-lex.europa.eu','www.recht.bund.de']);
function factUrl(u){const x=new URL(u);return x.protocol==='https:'&&legalHost.has(x.hostname)&&!x.username&&!x.password;}
export function applyReviewedLegislation(snapshot,bytes,previous=null){
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),SHA,'reviewed legislation hash mismatch');
 const d=JSON.parse(bytes);assert.equal(d.schemaVersion,1);assert.equal(d.matters.length,2);assert.equal(d.upstream.length,2);
 const s=structuredClone(snapshot);
 function put(collection,row){
  const found=s[collection].filter(x=>x.id===row.id);assert.ok(found.length<=1,'duplicate existing ID');
  if(found.length)assert.equal(H(found[0]),H(row),'reviewed legislation row conflict '+collection+'/'+row.id);
  else s[collection].push(row);
 }
 function tr(col,id,fields){
  const a=s.translations.records[col];if(a[id])assert.equal(H(a[id]),H(fields),'translation conflict '+id);else a[id]=fields;
 }
 for(const m of d.matters){
  const upstream=d.upstream.find(x=>x.sourceId===m.sourceId);assert.ok(upstream);
  assert.ok(factUrl(m.legalBasis.sourceUrl)&&factUrl(m.evidence.url));
  assert.ok(['partially_in_force','application_scheduled'].includes(m.status));
  assert.ok(!s.cases.some(c=>c.id===m.id),'legislation cannot be a case');
  const label=m.sourceId==='cra'?'CRA':'Data Act';
  const source={id:m.sourceId,name:label+' reviewed regulatory milestones',shortName:label,repository:upstream.repository,localCheckout:null,remoteHead:upstream.commit,checkedOutCommit:null,dataEntry:file,license:'No upstream code or narrative copied; independently authored summaries of public legal texts.',updateMethod:'Pinned manual review of official legal text; no automated source refresh',status:'limited',scope:upstream.coverage,coverageClass:'有监管依据但暂无核实案件',lastSuccessfulAt:d.reviewedAt,fetchedAt:d.reviewedAt,recordCount:1,loadedRecordCount:1,caseCount:0,note:'Selected legislation only; no comprehensive coverage or enforcement absence inferred.',publicBuild:true,publicDataPolicy:'public'};
  put('sources',source);tr('sources',source.id,{name:{zh:label+' 已核法规动态',en:source.name},scope:{zh:source.scope,en:source.scope},coverageClass:{zh:source.coverageClass,en:'Regulatory evidence; no verified cases in this selected subset'},note:{zh:'仅此已核法规，不代表全法覆盖或无处罚。',en:source.note}});
  put('authorities',{id:m.authority.id,name:m.authority.name.zh,country:m.country,countryCode:m.countryCode,role:m.authority.role.zh,sourceIds:[m.sourceId]});tr('authorities',m.authority.id,{name:m.authority.name,role:m.authority.role});
  put('entities',{id:m.entity.id,legalName:m.entity.name.zh,brand:m.entity.name.zh,aliases:[]});tr('entities',m.entity.id,{legalName:m.entity.name,brand:m.entity.name});
  put('legalBases',m.legalBasis);tr('legalBases',m.legalBasis.id,Object.fromEntries(['label','family','provision','jurisdiction'].map(k=>[k,{zh:m.legalBasis[k],en:m.legalBasis[k]}])));
  const evidence=m.evidence;
  put('evidence',{...evidence,title:evidence.title.zh,excerpt:evidence.excerpt.zh,status:'verified'});tr('evidence',evidence.id,{title:evidence.title,excerpt:evidence.excerpt});
  const seen=new Set();
  for(const e of m.events){
   assert.ok(!seen.has(e.id)&&phases.has(e.phase)&&/^\d{4}-\d{2}-\d{2}$/.test(e.date),'invalid legal milestone');seen.add(e.id);
   put('events',{id:e.id,procedureId:m.id,date:e.date,kind:'review',legalStage:e.phase,label:e.label.zh,description:e.description.zh,evidenceIds:[evidence.id]});tr('events',e.id,{label:e.label,description:e.description});
  }
  put('procedures',{id:m.id,recordKind:'timeline',sourceIds:[m.sourceId],authorityId:m.authority.id,country:m.country,countryCode:m.countryCode,entityId:m.entity.id,title:m.title.zh,officialReference:m.officialReference,rawRecordId:m.rawRecordId,rawPath:file,status:m.status,legalBasisIds:[m.legalBasis.id],eventIds:m.events.map(e=>e.id),evidenceIds:[evidence.id],verifiedAt:d.reviewedAt,summary:m.summary.zh});tr('procedures',m.id,{title:m.title,summary:m.summary});
 }
 const {meta:_,...content}=s;const hash=H(content).slice(0,16),snapshotId='public-legislation-review-'+hash;const prev=previous?.meta;
 s.meta={...s.meta,snapshotId,snapshotHash:hash,dataAsOf:[s.meta.dataAsOf,d.reviewedAt].sort().at(-1),importStatus:'partial',coverageCountries:new Set([...s.cases,...s.procedures].map(x=>x.countryCode).filter(Boolean)).size,coverageStartYear:Math.min(...s.events.map(e=>Number(e.date.slice(0,4))))};
 if(prev?.snapshotId===snapshotId){if(prev.previousSnapshotId)s.meta.previousSnapshotId=prev.previousSnapshotId;else delete s.meta.previousSnapshotId;}else if(prev?.snapshotId)s.meta.previousSnapshotId=prev.snapshotId;
 return s;
}
