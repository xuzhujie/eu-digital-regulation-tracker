import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { applyReviewedDsaIntake } from './lib/reviewed-dsa-intake.mjs'
import { assertRegulatoryBoundary } from './lib/regulatory-boundary.mjs'
import { verifyRegulatoryMetrics } from './lib/regulatory-metrics-check.mjs'
import { buildMetrics, exportFiltered, filterSnapshot } from './lib/analytics.mjs'

const root = process.cwd()
const snapshot = JSON.parse(fs.readFileSync(path.join(root, 'public/data/current-snapshot.json'), 'utf8'))
assertRegulatoryBoundary(snapshot)
const regulatoryBoundary = verifyRegulatoryMetrics(snapshot)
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
assert.equal(dsa2026.cases.length, 3)
assert.equal(buildMetrics(dsa2026, snapshot).finesDecided, 266000000000)
assert.equal(snapshot.penalties.filter(p => p.caseId === 'dsa-tiktok-addictive-design-2026').length, 1)
assert.equal(snapshot.penalties.find(p => p.caseId === 'dsa-tiktok-addictive-design-2026').amount.minorUnits, 191000000000)
assert.ok(snapshot.procedures.some(p => p.id === 'dsa-tiktok-minor-account-preliminary-2026'))
assert.ok(snapshot.procedures.some(p => p.id === 'dsa-tiktok-formal-opening-2024'))
assert.ok(!snapshot.penalties.some(p => /minor-account|formal-opening/.test(p.caseId)))
assert.equal(snapshot.events.filter(e => e.caseId === 'dsa-aliexpress-2026' && e.kind === 'remedy').length, 1)
assert.equal(report.stage.priorDsaReplayVerified,true)
assert.equal(report.stage.intakeStages.status,'pass')
const intakeBytes=fs.readFileSync(path.join(root,'pilot-data/reviewed-dsa-intake-2026-12-26.json'))
assert.deepEqual(applyReviewedDsaIntake(snapshot,intakeBytes,snapshot),snapshot)
assert.throws(()=>applyReviewedDsaIntake(snapshot,Buffer.concat([intakeBytes,Buffer.from(' ')])),/hash mismatch/)
const changed=structuredClone(snapshot);changed.cases.find(x=>x.id==='dsa-temu-art34-risk-assessment-2026').title='synthetic conflict'
assert.throws(()=>applyReviewedDsaIntake(changed,intakeBytes),/row conflict/)
assert.equal(dsaAliExpress.cases.length, 1, 'dashboard filter must show one AliExpress case')
assert.equal(dsaExport.cases.length, 1, 'download must show the same one AliExpress case')
assert.equal(dsaExport.events.filter((item) => item.id === 'dsa-aliexpress-2026-decision').length, 1, 'download must contain the decision event once')
assert.equal(dsaExport.penalties.length, 1, 'download must contain the fine once')
assert.equal(dsaExport.metrics.finesDecided, buildMetrics(dsaAliExpress, snapshot).finesDecided, 'download fine metric must match dashboard filter')
assert.equal(snapshot.evidence.some((item) => item.url === 'https://cyprus.representation.ec.europa.eu/news/commission-fines-aliexpress-eur550-million-breaching-digital-services-act-2026-07-20_en' && item.publishedDate === '2026-07-20'), true)

assert.equal(snapshot.sources.some((source) => source.id === 'dma'), true, 'DMA source must be connected')
assert.equal(snapshot.sources.find((source) => source.id === 'dma')?.caseCount, 2, 'DMA source case count must exclude the regulatory decision')
assert.equal(snapshot.entities.filter((item) => item.brand === 'Alphabet').length, 1, 'Alphabet must be one entity')
const dmaAlphabet = filterSnapshot(snapshot, {
  language: 'en',
  source: 'dma',
  regulation: 'DMA',
  authority: 'all',
  country: 'all',
  subject: 'all',
  status: 'all',
  year: 'all',
  query: 'Alphabet',
  view: 'cases',
  caseId: '',
})
const dmaExport = JSON.parse(exportFiltered(snapshot, {
  language: 'en',
  source: 'dma',
  regulation: 'DMA',
  authority: 'all',
  country: 'all',
  subject: 'all',
  status: 'all',
  year: 'all',
  query: 'Alphabet',
  view: 'cases',
  caseId: '',
}))
assert.equal(dmaAlphabet.cases.length, 2, 'Alphabet DMA case KPI must count only the two enforcement cases')
assert.equal(dmaAlphabet.procedures.length, 1, 'Alphabet DMA filter must keep the separate specification decision as a regulatory update')
assert.equal(dmaAlphabet.penalties.length, 2, 'the specification decision must not create a penalty')
assert.equal(dmaAlphabet.events.filter((item) => item.kind === 'remedy').length, 2, 'implementation nodes must remain events, not extra fines')
assert.equal(dmaAlphabet.cases.some((item) => item.officialReference === 'DMA.100193'), true, 'Search must keep its own official reference')
assert.equal(dmaAlphabet.cases.some((item) => item.officialReference === 'DMA.100075'), true, 'Play must keep its own official reference')
assert.equal(dmaAlphabet.cases.some((item) => item.officialReference === 'DMA.100209'), false, 'the specification decision must not enter the enforcement-case KPI')
assert.equal(dmaAlphabet.procedures.some((item) => item.officialReference === 'DMA.100209'), true, 'the specification decision must remain an exported regulatory update')
assert.equal(dmaAlphabet.penalties.find((item) => item.caseId === 'dma-alphabet-search-2026')?.amount.minorUnits, 46000000000)
assert.equal(dmaAlphabet.penalties.find((item) => item.caseId === 'dma-alphabet-play-2026')?.amount.minorUnits, 43000000000)
assert.equal(dmaAlphabet.penalties.some((item) => item.caseId === 'dma-alphabet-specification-2026'), false)
assert.equal(buildMetrics(dmaAlphabet, snapshot).finesDecided, 89000000000, 'Alphabet DMA fines must total €890m once')
assert.equal(dmaExport.cases.length, 2, 'DMA export must match the enforcement-case list')
assert.equal(dmaExport.procedures.length, 1, 'DMA export must retain the regulatory decision')
assert.equal(dmaExport.decisions.filter((item) => item.procedureId === 'dma-alphabet-specification-2026').length, 1, 'DMA export must retain the decision layer for the regulatory update')
assert.equal(dmaExport.penalties.length, 2, 'DMA export must match dashboard penalties')
assert.equal(dmaExport.metrics.finesDecided, buildMetrics(dmaAlphabet, snapshot).finesDecided, 'DMA export fine metric must match dashboard')
for (const url of [
  'https://eur-lex.europa.eu/eli/C/2026/4985/oj/eng',
  'https://op.europa.eu/en/publication-detail/-/publication/fca3966d-ce79-11f1-9458-01aa75ed71a1/language-en',
  'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A52026DMA100209',
]) assert.equal(snapshot.evidence.some((item) => item.url === url), true, `DMA official evidence missing: ${url}`)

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
  dmaAlphabet: {
    cases: dmaAlphabet.cases.length,
    procedures: dmaAlphabet.procedures.length,
    penalties: dmaAlphabet.penalties.length,
    finesDecided: buildMetrics(dmaAlphabet, snapshot).finesDecided,
    exportCases: dmaExport.cases.length,
    exportProcedures: dmaExport.procedures.length,
  },
  aiActEvents: aiEvents.length,
  regulatoryBoundary,
  reviewedIntake: report.stage.intakeStages,
  excludedLayers: 'pass',
}, null, 2))
