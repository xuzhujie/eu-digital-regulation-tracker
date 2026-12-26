import assert from 'node:assert/strict';
import * as server from './analytics.mjs';
import * as ui from '../../src/lib/analytics.ts';
import { assertRegulatoryBoundary } from './regulatory-boundary.mjs';
export function verifyRegulatoryMetrics(snapshot){
 const id='ai-act-qms-harmonised-standard-2026-2274';
 const p=snapshot.procedures.find(x=>x.id===id);
 assert.equal(p.recordKind,'timeline');assert.equal(p.status,'in_force');
 assert.deepEqual(snapshot.events.filter(x=>x.procedureId===id).map(x=>[x.date,x.kind]),[['2026-10-12','review'],['2026-10-14','review']]);
 assert.ok(!snapshot.cases.some(c=>c.id===id));assert.ok(!snapshot.penalties.some(c=>c.caseId===id));
 assert.ok(!snapshot.decisions.some(d=>d.procedureId===id));
 assert.ok(snapshot.evidence.some(e=>e.url==='https://eur-lex.europa.eu/eli/dec_impl/2026/2274/oj/eng'&&e.publishedDate==='2026-10-14'));
 const fake=structuredClone(snapshot);
 const before=snapshot.cases.length;
 // Synthetic regression only: a cumulative number is not 28 fine records.
 for(const [sid,recordKind,kind,source,basis,description] of [
  ['synthetic-swedish-aggregate','statistic','review','dsa','dsa-art-34-35','28 cumulative investigations, no individual fine evidence'],
  ['synthetic-ai-complaint-receipt','register','register','ai-act','ai-act-art-17-40-qms','Reference number only; no formal proceedings']
 ]){
  fake.procedures.push({id:sid,recordKind,sourceIds:[source],authorityId:'ec',country:'EU',countryCode:'EU',title:description,officialReference:null,rawRecordId:sid,rawPath:'synthetic',status:'published',legalBasisIds:[basis],eventIds:[sid+'-event'],evidenceIds:[],verifiedAt:'2026-12-26',summary:description});
  fake.events.push({id:sid+'-event',procedureId:sid,date:'2026-12-26',label:description,kind,description,evidenceIds:[]});
 }
 assertRegulatoryBoundary(fake);
 const invalid=structuredClone(fake);invalid.events.at(-1).kind='procedure';assert.throws(()=>assertRegulatoryBoundary(invalid),/non-enforcement/);
 const invalid2=structuredClone(fake);invalid2.penalties.push({...snapshot.penalties[0],id:'synthetic-false-fine',caseId:'synthetic-swedish-aggregate'});assert.throws(()=>assertRegulatoryBoundary(invalid2),/non-case penalty/);
 for(const lib of [server,ui]){
  const f={...lib.DEFAULT_FILTERS,language:'en',source:'ai-act',regulation:'AI Act',query:'harmonised',view:'events'};
  const ai=lib.filterSnapshot(snapshot,f);assert.equal(ai.cases.length,0);assert.equal(ai.procedures.length,1);assert.equal(ai.events.length,2);assert.equal(ai.penalties.length,0);
  const ex=JSON.parse(lib.exportFiltered(snapshot,f));assert.equal(ex.cases.length,0);assert.equal(ex.procedures.length,1);assert.equal(ex.metrics.finesDecided,0);
  assert.equal(lib.filterSnapshot(snapshot,{...f,query:'',subject:'ai-act-high-risk-qms'}).procedures.length,1);
  const all=lib.filterSnapshot(snapshot);const extended=lib.filterSnapshot(fake);
  assert.equal(extended.cases.length,before);assert.equal(lib.buildMetrics(all,snapshot).finesDecided,lib.buildMetrics(extended,fake).finesDecided);
  const investigations=rows=>lib.buildTrendSeries(rows).reduce((a,b)=>a+b.procedures,0);
  assert.equal(investigations(all.events),investigations(extended.events));
  const changed=structuredClone(snapshot);
  const sample=changed.cases[0];sample.legalBasisIds.push('ai-act-art-17-40-qms');
  const initial={...snapshot.penalties.find(x=>x.caseId===sample.id),id:'synthetic-initial',amount:{...snapshot.penalties[0].amount,minorUnits:955000000,stage:'initial',countable:true}};
  const effective={...initial,id:'synthetic-effective',amount:{...initial.amount,minorUnits:90000000,stage:'effective'}};
  changed.penalties=changed.penalties.filter(x=>x.caseId!==sample.id).concat([initial,effective]);
  // Query the known case ID via raw record identifier for stable filtering.
  const scoped=lib.filterSnapshot(changed,{...lib.DEFAULT_FILTERS,query:sample.rawRecordId});
  assert.equal(scoped.cases.length,1);assert.equal(scoped.penalties.length,2);assert.equal(lib.buildMetrics(scoped,changed).finesDecided,90000000);
  for(const regulation of ['DSA','AI Act']){
   const one=lib.filterSnapshot(changed,{...lib.DEFAULT_FILTERS,regulation,query:sample.rawRecordId});
   assert.equal(one.cases.length,1);assert.equal(lib.buildMetrics(one,changed).finesDecided,90000000);
  }
 }
 return { status: 'pass', realQmsTimeline: true, aggregateAndReceiptCanaries: true, adjustedFine: true, crossLawIdentity: true, serverAndUiAnalytics: true };
}
