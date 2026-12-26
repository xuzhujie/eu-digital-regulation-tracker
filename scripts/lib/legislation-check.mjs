import assert from 'node:assert/strict';
import * as server from './analytics.mjs';
import * as ui from '../../src/lib/analytics.ts';
import { applyReviewedLegislation } from './reviewed-legislation.mjs';
export function verifyLegislation(before,after,bytes){
 for(const key of ['sources','authorities','entities','legalBases','cases','procedures','decisions','penalties','events','remedies','recalls','evidence','conflicts','coverageGaps']){
  for(const row of before[key])assert.deepEqual(after[key].find(x=>x.id===row.id),row,'old row changed '+row.id);
 }
 assert.deepEqual([after.sources.length,after.cases.length,after.procedures.length,after.events.length,after.penalties.length],[5,6,12,38,6]);
 assert.deepEqual(applyReviewedLegislation(after,bytes,after),after);
 assert.throws(()=>applyReviewedLegislation(after,Buffer.concat([bytes,Buffer.from(' ')])),/hash mismatch/);
 const conflict=structuredClone(after);conflict.procedures.find(x=>x.id==='eu-data-act-art29-switching-charges').title='synthetic conflict';
 assert.throws(()=>applyReviewedLegislation(conflict,bytes),/row conflict/);
 for(const lib of [server,ui]){
  const all=lib.filterSnapshot(after);const old=lib.filterSnapshot(before);assert.equal(lib.buildMetrics(all,after).finesDecided,367000000000);assert.equal(lib.buildMetrics(all,after).finesDecided,lib.buildMetrics(old,before).finesDecided);
  const checks=[
   [{source:'data-act',regulation:'Data Act',country:'EU',status:'application_scheduled',phase:'application',year:'2027'},'2027-01-12',1],
   [{source:'cra',regulation:'CRA',country:'DE',status:'partially_in_force',phase:'entry_into_force',year:'2026'},'2026-11-26',1],
   [{source:'cra',regulation:'CRA',country:'DE',status:'partially_in_force',phase:'entry_into_force',year:'2027'},'2027-12-11',1],
   [{source:'cra',country:'EU',phase:'entry_into_force'},null,0]
  ];
  for(const [opts,date,n] of checks){
   const f={...lib.DEFAULT_FILTERS,...opts,language:'en',view:'events'};
   const rows=lib.filterSnapshot(after,f);const ex=JSON.parse(lib.exportFiltered(after,f));
   for(const r of [rows,ex]){assert.equal(r.cases.length,0);assert.equal(r.penalties.length,0);assert.equal(r.procedures.length,n);assert.equal(r.events.length,n);if(date)assert.equal(r.events[0].date,date);}
   assert.equal(ex.metrics.finesDecided,0);
  }
  const signed=lib.filterSnapshot(after,{...lib.DEFAULT_FILTERS,phase:'signed'});
  assert.equal(signed.events.length,2);assert.equal(signed.cases.length,0);assert.equal(signed.penalties.length,0);
 }
 return {status:'pass',baselinePreserved:true,regulatoryMilestones:9,newPenalties:0,replay:true,hashAndConflict:true,serverAndUiFilters:true};
}
