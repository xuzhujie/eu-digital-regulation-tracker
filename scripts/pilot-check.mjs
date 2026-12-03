import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { buildMetrics, exportFiltered, filterSnapshot } from './lib/analytics.mjs'

const root = process.cwd()
const snapshot = JSON.parse(fs.readFileSync(path.join(root, 'public/data/current-snapshot.json'), 'utf8'))
const report = JSON.parse(fs.readFileSync(path.join(root, 'pilot-data/last-run.json'), 'utf8'))
const base = JSON.parse(fs.readFileSync(path.join(root, 'pilot-data/base-records.json'), 'utf8'))

assert.equal(report.assertions.dsaRfiIsProcedureOnly, true)
assert.equal(report.assertions.article39CurrentDeadline, true)
assert.equal(report.assertions.article39KeepsHistoricalDate, true)
assert.equal(report.assertions.aliExpressRetained, true)
assert.equal(report.assertions.noGdprOrReferenceData, true)
assert.equal(report.diff.added, 0, 'the checked run must be idempotent')
assert.equal(report.diff.modified, 0, 'the checked run must be idempotent')
assert.equal(report.diff.removed, 0, 'the checked run must be idempotent')
assert.equal(base.cases.some((item) => item.rawRecordId === 'ec-aliexpress-2024'), false, 'controlled baseline must omit AliExpress')
assert.equal(snapshot.cases.filter((item) => item.rawRecordId === 'ec-aliexpress-2024').length, 1, 'AliExpress must be added once')
assert.equal(snapshot.penalties.filter((item) => item.caseId === 'dsa-aliexpress-2026').length, 1, 'AliExpress fine must be added once')
assert.equal(Object.keys(snapshot).some((key) => /gdpr|reference/i.test(key)), false, 'public snapshot must not contain excluded layers')

const dsa2026 = filterSnapshot(snapshot, {
  language: 'en',
  source: 'dsa',
  regulation: 'DSA',
  authority: 'all',
  country: 'all',
  subject: 'all',
  status: 'all',
  year: '2026',
  query: '',
  view: 'cases',
  caseId: '',
})
const dsaAliExpress = filterSnapshot(snapshot, {
  language: 'en',
  source: 'dsa',
  regulation: 'DSA',
  authority: 'all',
  country: 'all',
  subject: 'all',
  status: 'all',
  year: 'all',
  query: 'AliExpress',
  view: 'cases',
  caseId: '',
})
const dsaExport = JSON.parse(exportFiltered(snapshot, {
  language: 'en',
  source: 'dsa',
  regulation: 'DSA',
  authority: 'all',
  country: 'all',
  subject: 'all',
  status: 'all',
  year: 'all',
  query: 'AliExpress',
  view: 'cases',
  caseId: '',
}))
assert.equal(dsa2026.cases.length, 1)
assert.equal(dsaAliExpress.cases.length, 1, 'dashboard filter must show one AliExpress case')
assert.equal(dsaExport.cases.length, 1, 'download must show the same one AliExpress case')
assert.equal(dsaExport.events.filter((item) => item.id === 'dsa-aliexpress-2026-decision').length, 1, 'download must contain the decision event once')
assert.equal(dsaExport.penalties.length, 1, 'download must contain the fine once')
assert.equal(dsaExport.metrics.finesDecided, buildMetrics(dsaAliExpress, snapshot).finesDecided, 'download fine metric must match dashboard filter')
assert.equal(snapshot.evidence.some((item) => item.url.includes('/news/commission-fines-aliexpress-eu550-million-breaching-digital-services-act')), true)

const aiEvents = filterSnapshot(snapshot, {
  language: 'en',
  source: 'ai-act',
  regulation: 'AI Act',
  authority: 'all',
  country: 'all',
  subject: 'all',
  status: 'all',
  year: 'all',
  query: '',
  view: 'events',
  caseId: '',
}).events
assert.equal(aiEvents.some((item) => item.id === 'ai-act-article-5-nudification-2026-apply'), true)
assert.equal(aiEvents.some((item) => item.id === 'ai-act-article-5-guidance-feedback-2026-deadline'), true)

const publicPayload = fs.readFileSync(path.join(root, 'public/data/current-snapshot.json'), 'utf8')
for (const forbiddenToken of ['GDPR-' + 'Fine-Summary', 'ETid-' + '128', '3' + ',202', 'outputs/20260721_update']) {
  assert.equal(publicPayload.includes(forbiddenToken), false, 'public snapshot leaked an excluded token')
}

console.log(JSON.stringify({
  status: 'pass',
  publicSnapshot: {
    cases: snapshot.cases.length,
    procedures: snapshot.procedures.length,
    events: snapshot.events.length,
    penalties: snapshot.penalties.length,
    sourceCount: snapshot.sources.length,
  },
  controlledReplay: {
    baselineAliExpress: false,
    dashboardCasesAdded: dsaAliExpress.cases.length,
    exportCasesAdded: dsaExport.cases.length,
    exportDecisionEvents: dsaExport.events.filter((item) => item.id === 'dsa-aliexpress-2026-decision').length,
    exportFineMinorUnits: dsaExport.metrics.finesDecided,
    rerunAdded: report.diff.added,
    rerunModified: report.diff.modified,
    rerunRemoved: report.diff.removed,
  },
  aiActEvents: aiEvents.length,
  excludedLayers: 'pass',
}, null, 2))
