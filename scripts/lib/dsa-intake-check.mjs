import assert from 'node:assert/strict';
import {applyReviewedDsaIntake} from './reviewed-dsa-intake.mjs';
import * as server from './analytics.mjs';
import * as ui from '../../src/lib/analytics.ts';
export function verifyIntakeStages(old,final,bytes){
 const temu='dsa-temu-art34-risk-assessment-2026',booking='dsa-bookingcom-scam-advertising-2026',meta='dsa-meta-notice-complaints-commitments-2026';
 assert.throws(()=>applyReviewedDsaIntake(old,bytes,old,[temu,temu]),/duplicate selected matter/);
 assert.throws(()=>applyReviewedDsaIntake(old,bytes,old,['unknown']),/unknown selected matter/);
 const partial=applyReviewedDsaIntake(old,bytes,old,[temu]);
 assert.deepEqual(applyReviewedDsaIntake(partial,bytes,partial,[temu]),partial);
 const staged=applyReviewedDsaIntake(partial,bytes,partial);
 const withoutMeta=({meta,...rest})=>rest;
 assert.deepEqual(withoutMeta(staged),withoutMeta(final),'one-at-a-time import parity');
 assert.deepEqual(applyReviewedDsaIntake(final,bytes,final),final);
 for(const lib of [server,ui]){
  const filter={...lib.DEFAULT_FILTERS,source:'dsa',regulation:'DSA'};
  const before=lib.filterSnapshot(old,filter);const one=lib.filterSnapshot(partial,filter);const result=lib.filterSnapshot(final,filter);
  for(const [x,y,c,f] of [[before,old,3,258000000000],[one,partial,4,278000000000],[result,final,4,278000000000]]){
   assert.equal(x.cases.length,c);assert.equal(x.penalties.length,c);assert.equal(lib.buildMetrics(x,y).finesDecided,f);
   const exp=JSON.parse(lib.exportFiltered(y,filter));assert.equal(exp.cases.length,c);assert.equal(exp.metrics.finesDecided,f);
  }
  const cohort=lib.filterSnapshot(final,{...filter,year:'2026'});assert.equal(cohort.cases.length,3);assert.equal(lib.buildMetrics(cohort,final).finesDecided,266000000000);
  const t=JSON.parse(lib.exportFiltered(final,{...filter,query:'Temu'}));
  assert.equal(t.cases.length,1);assert.equal(t.penalties.length,1);assert.equal(t.penalties[0].decisionDate,'2026-05-28');assert.equal(t.metrics.finesDecided,20000000000);
  assert.equal(t.events.filter(e=>e.kind==='remedy'&&e.date==='2026-10-26').length,1);
  assert.equal(t.events.filter(e=>e.date==='2026-11-17').length,0);
  for(const [query,id,no] of [['Booking.com',booking,1],['Meta: binding commitments',meta,2]]){
   const f=lib.filterSnapshot(final,{...filter,query});assert.equal(f.cases.length,0);assert.equal(f.penalties.length,0);assert.equal(f.procedures.length,1);assert.equal(f.procedures[0].id,id);assert.equal(f.events.length,no);
   const exp=JSON.parse(lib.exportFiltered(final,{...filter,query}));assert.equal(exp.metrics.finesDecided,0);assert.equal(exp.procedures.length,1);
  }
 }
 for(const col of ['cases','penalties','decisions','events','remedies','evidence','procedures']){
  for(const row of old[col]) assert.deepEqual(final[col].find(x=>x.id===row.id),row,'existing row changed '+row.id);
 }
 assert.equal(final.cases.length,old.cases.length+1);
 assert.equal(final.procedures.length,old.procedures.length+2);
 assert.equal(final.penalties.length,old.penalties.length+1);
 assert.equal(final.events.length,old.events.length+6);
 assert.equal(final.sources.find(x=>x.id==='dsa').caseCount,4);
 return {status:'pass',beforeDsa:{cases:3,minorUnits:258000000000},singleTemu:{cases:4,minorUnits:278000000000},allThree:{cases:4,minorUnits:278000000000,proceduresAdded:2},replay:0,oldRowsUnchanged:true,sourceCorrection:'Temu 2026-05-28 fine, 2026-10-26 remedy; later Art35 held'};
}
