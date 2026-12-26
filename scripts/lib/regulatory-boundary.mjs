import assert from 'node:assert/strict';

// Only an actual identified case may receive a penalty. Regulatory timelines,
// statistics and register acknowledgments must not create enforcement actions.
export function assertRegulatoryBoundary(snapshot) {
  const cases=new Set(snapshot.cases.map(x=>x.id));
  const procedures=new Map(snapshot.procedures.map(x=>[x.id,x]));
  assert.equal(cases.size,snapshot.cases.length,'duplicate case ID');
  assert.equal(procedures.size,snapshot.procedures.length,'duplicate procedure ID');
  const nonEnforcement = id => ['timeline','statistic','register'].includes(procedures.get(id)?.recordKind);
  for(const id of cases) assert.ok(!procedures.has(id),'case/procedure ID collision');
  for(const penalty of snapshot.penalties) assert.ok(cases.has(penalty.caseId),'non-case penalty');
  for(const decision of snapshot.decisions) assert.ok(!decision.procedureId || !nonEnforcement(decision.procedureId),'non-enforcement decision');
  for(const e of snapshot.events){
    assert.ok(Boolean(e.caseId)!==Boolean(e.procedureId),'event parent ambiguity');
    if(e.caseId) assert.ok(cases.has(e.caseId),'unknown case event');
    if(e.procedureId){
      assert.ok(procedures.has(e.procedureId),'unknown procedure event');
      if(nonEnforcement(e.procedureId)) assert.ok(['review','register'].includes(e.kind),'non-enforcement event must not masquerade as investigation/penalty');
    }
  }
}
