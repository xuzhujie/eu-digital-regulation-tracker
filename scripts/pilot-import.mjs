import crypto from 'node:crypto'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { applyReviewedDsaDelta } from './lib/reviewed-dsa-delta.mjs'
import { applyReviewedDsaIntake } from './lib/reviewed-dsa-intake.mjs'
import { verifyIntakeStages } from './lib/dsa-intake-check.mjs'
import { applyReviewedLegislation } from './lib/reviewed-legislation.mjs'
import { verifyLegislation } from './lib/legislation-check.mjs'
import { assertRegulatoryBoundary } from './lib/regulatory-boundary.mjs'

const ROOT = process.cwd()
const DATA = path.join(ROOT, 'pilot-data')
const SNAPSHOT_PATH = path.join(ROOT, 'public', 'data', 'current-snapshot.json')
const AS_OF = '2026-12-03'
const CHECKED_AT = '2026-12-03'
const COLLECTIONS = ['authorities', 'entities', 'legalBases', 'cases', 'procedures', 'decisions', 'penalties', 'events', 'remedies', 'recalls', 'evidence', 'conflicts', 'coverageGaps']

const readJson = (filename) => JSON.parse(fs.readFileSync(path.join(ROOT, filename), 'utf8'))
const writeJson = (filename, value) => {
  fs.mkdirSync(path.dirname(filename), { recursive: true })
  fs.writeFileSync(filename, JSON.stringify(value, null, 2) + '\n')
}
const hash = (value) => crypto.createHash('sha256').update(value).digest('hex')
const unique = (items) => [...new Map(items.filter(Boolean).map((item) => [item.id, item])).values()]

function emptyTranslations() {
  return {
    records: Object.fromEntries([
      'sources', 'authorities', 'entities', 'legalBases', 'cases', 'procedures',
      'decisions', 'penalties', 'events', 'remedies', 'recalls', 'evidence',
      'conflicts', 'coverageGaps',
    ].map((key) => [key, {}])),
  }
}

function addTranslation(translations, collection, id, fields) {
  if (!id) return
  translations.records[collection][id] = { ...(translations.records[collection][id] || {}), ...fields }
}

function mergeRows(target, rows) {
  for (const key of COLLECTIONS) target[key] = unique([...(target[key] || []), ...(rows[key] || [])])
}

function addBaseTranslations(base, translations) {
  addTranslation(translations, 'cases', 'dsa-x-fine', {
    title: { zh: 'X：透明度、广告库与研究者访问', en: 'X: transparency, ad repository & researcher access' },
    summary: { zh: '欧委会作出 DSA €120m 罚款决定；后续整改作为原案事件保留，不新增罚款。', en: 'The Commission issued a €120m DSA fine; later remediation remains on the original matter and adds no fine.' },
  })
  for (const item of base.authorities) addTranslation(translations, 'authorities', item.id, {
    name: { zh: item.name, en: item.id === 'ec' ? 'European Commission' : 'European AI Office' },
    role: { zh: item.role, en: item.role },
  })
  for (const item of base.entities) addTranslation(translations, 'entities', item.id, {
    legalName: { zh: item.legalName, en: item.legalName },
    brand: { zh: item.brand || item.legalName, en: item.brand || item.legalName },
  })
  for (const item of base.legalBases) addTranslation(translations, 'legalBases', item.id, {
    label: { zh: item.label, en: item.label },
    family: { zh: item.family, en: item.family },
    provision: { zh: item.provision, en: item.provision },
    jurisdiction: { zh: item.jurisdiction, en: item.jurisdiction },
  })
}

function normalizeUpdate(update, translations) {
  const evidence = update.evidence.map((item) => ({
    id: item.id,
    title: item.title.zh,
    publisher: item.publisher,
    url: item.url,
    publishedDate: item.publishedDate,
    pageOrParagraph: item.pageOrParagraph,
    excerpt: item.excerpt.zh,
    verifiedAt: item.verifiedAt || update.verifiedAt || CHECKED_AT,
    status: 'verified',
  }))
  const evidenceIds = evidence.map((item) => item.id)
  const events = update.events.map((item) => ({
    id: item.id,
    ...(update.recordKind === 'case' ? { caseId: update.id } : { procedureId: update.id }),
    date: item.date,
    label: item.label.zh,
    kind: item.kind,
    description: item.description.zh,
    evidenceIds,
  }))
  const common = {
    id: update.id,
    sourceIds: update.sourceIds,
    authorityId: update.authorityId,
    country: update.country,
    countryCode: update.countryCode,
    entityId: update.entityId,
    title: update.title.zh,
    officialReference: update.officialReference || null,
    rawRecordId: update.rawRecordId,
    rawPath: update.rawPath,
    status: update.status,
    legalBasisIds: update.legalBasisIds,
    eventIds: events.map((item) => item.id),
    evidenceIds,
    verifiedAt: update.verifiedAt,
    summary: update.summary.zh,
  }
  const translationCollection = update.recordKind === 'case' ? 'cases' : 'procedures'
  addTranslation(translations, translationCollection, update.id, { title: update.title, summary: update.summary })
  update.evidence.forEach((item) => addTranslation(translations, 'evidence', item.id, { title: item.title, excerpt: item.excerpt }))
  update.events.forEach((item) => addTranslation(translations, 'events', item.id, { label: item.label, description: item.description }))
  if (update.recordKind !== 'case') {
    const decisionEvent = update.events.find((item) => item.kind === 'decision')
    const decision = update.officialReference && decisionEvent ? {
      id: `${update.id}-decision`,
      procedureId: update.id,
      kind: 'decision',
      date: decisionEvent.date,
      label: update.title.en,
      amountIds: [],
      evidenceIds,
    } : null
    return { procedure: { ...common, recordKind: update.recordKind, ...(update.decisionDate ? { decisionDate: update.decisionDate } : {}) }, decision, events, evidence }
  }

  const hasAmount = Boolean(update.amount)
  const penaltyId = `${update.id}-penalty`
  const decisionId = `${update.id}-decision`
  const caseRecord = {
    ...common,
    recordKind: 'case',
    decisionDate: update.decisionDate,
    publicationDate: update.publicationDate,
    initialAmountIds: hasAmount ? [penaltyId] : [],
    identityNote: 'Official decision imported from a reviewed public fixture; the controlled baseline did not contain this matter.',
  }
  const decision = {
    id: decisionId,
    caseId: update.id,
    kind: 'decision',
    date: update.decisionDate,
    label: update.title.en,
    amountIds: hasAmount ? [penaltyId] : [],
    evidenceIds,
  }
  const penalty = hasAmount ? {
    id: penaltyId,
    caseId: update.id,
    amount: update.amount,
    decisionDate: update.decisionDate,
    currentStatus: update.status,
    sourceIds: update.sourceIds,
  } : null
  return { caseRecord, decision, penalty, events, evidence }
}

function sourceRows(updates) {
  return [
    {
      id: 'ai-act',
      name: 'AI Act official updates',
      shortName: 'AI Act',
      repository: 'https://github.com/xuzhujie/ai-act-enforcement-tracker.git',
      localCheckout: null,
      remoteHead: '3fe88fdb747a22a13a4c6f6c6b5ff726be8b318f',
      checkedOutCommit: null,
      dataEntry: 'pilot-data/verified-updates.json (official URLs and own normalized facts)',
      license: 'No local project content copied; official-source facts and own summaries only',
      updateMethod: 'Reviewed official Commission page fixture; no automatic refresh is enabled in v1',
      status: 'limited',
      scope: 'Article 5 application, implementation milestones, and Articles 17/40 harmonised QMS reference',
      coverageClass: '有监管依据但暂无核实案件',
      lastSuccessfulAt: updates.aiAct.map(item => item.verifiedAt).sort().at(-1) || AS_OF,
      fetchedAt: updates.aiAct.map(item => item.verifiedAt).sort().at(-1) || AS_OF,
      recordCount: updates.aiAct.length,
      loadedRecordCount: updates.aiAct.length,
      caseCount: 0,
      note: 'The local project checkout has no reusable licence declaration; only official pages and self-authored normalized facts are published.',
      publicBuild: true,
      publicDataPolicy: 'public',
    },
    {
      id: 'dsa',
      name: 'DSA official updates',
      shortName: 'DSA',
      repository: 'https://github.com/xuzhujie/dsa-enforcement-tracker.git',
      localCheckout: null,
      remoteHead: 'dc803e0e1328736b446449dd44f0abb7cc2d6376',
      checkedOutCommit: null,
      dataEntry: 'pilot-data/base-records.json and pilot-data/verified-updates.json',
      license: 'No local project content copied; official-source facts and own summaries only',
      updateMethod: 'Self-authored public fixture with official evidence; no automatic refresh is enabled in v1',
      status: 'connected',
      scope: 'X decision, AliExpress controlled replay, RFI and Article 39 timeline',
      coverageClass: '现有来源覆盖',
      lastSuccessfulAt: AS_OF,
      fetchedAt: AS_OF,
      recordCount: 1 + updates.dsa.length,
      loadedRecordCount: 1 + updates.dsa.length,
      caseCount: 2,
      note: 'The baseline intentionally omits AliExpress; the reviewed official input adds one AliExpress case exactly once.',
      publicBuild: true,
      publicDataPolicy: 'public',
    },
    {
      id: 'dma',
      name: 'DMA official decisions',
      shortName: 'DMA',
      repository: 'https://github.com/xuzhujie/dma-enforcement-tracker.git',
      localCheckout: null,
      remoteHead: 'f848343e942efd0f48960ee45a4c1900049b7d2d',
      checkedOutCommit: null,
      dataEntry: 'pilot-data/verified-updates.json (three official decision URLs and own normalized facts)',
      license: 'No local project content copied; official-source facts and own summaries only',
      updateMethod: 'Reviewed official EUR-Lex / Publications Office decision fixtures; no automatic refresh is enabled in v1',
      status: 'connected',
      scope: 'Alphabet DMA.100193, DMA.100075 and independent DMA.100209 specification decision',
      coverageClass: '现有来源覆盖',
      lastSuccessfulAt: AS_OF,
      fetchedAt: AS_OF,
      recordCount: updates.dma.length,
      loadedRecordCount: updates.dma.length,
      caseCount: updates.dma.filter((item) => item.recordKind === 'case').length,
      note: 'The upstream single-point UI was not reused; the public build uses three independently verified official decision records.',
      publicBuild: true,
      publicDataPolicy: 'public',
    },
  ]
}

function diffCollections(previous, next) {
  let added = 0
  let modified = 0
  let removed = 0
  const details = []
  for (const key of COLLECTIONS) {
    const before = new Map((previous?.[key] || []).map((item) => [item.id, JSON.stringify(item)]))
    const after = new Map((next[key] || []).map((item) => [item.id, JSON.stringify(item)]))
    const detail = {
      collection: key,
      added: [...after.keys()].filter((id) => !before.has(id)),
      modified: [...after.keys()].filter((id) => before.has(id) && before.get(id) !== after.get(id)),
      removed: [...before.keys()].filter((id) => !after.has(id)),
    }
    added += detail.added.length
    modified += detail.modified.length
    removed += detail.removed.length
    if (detail.added.length || detail.modified.length || detail.removed.length) details.push(detail)
  }
  return { added, modified, removed, details }
}

function buildSnapshot(previous) {
  const base = readJson('pilot-data/base-records.json')
  const updates = readJson('pilot-data/verified-updates.json')
  const combined = Object.fromEntries(COLLECTIONS.map((key) => [key, [...(base[key] || [])]]))
  const translations = emptyTranslations()
  addBaseTranslations(base, translations)
  for (const update of [...updates.aiAct, ...updates.dsa, ...updates.dma]) {
    const normalized = normalizeUpdate(update, translations)
    if (normalized.caseRecord) {
      combined.cases.push(normalized.caseRecord)
      combined.decisions.push(normalized.decision)
      if (normalized.penalty) combined.penalties.push(normalized.penalty)
    } else {
      combined.procedures.push(normalized.procedure)
      if (normalized.decision) combined.decisions.push(normalized.decision)
    }
    combined.events.push(...normalized.events)
    combined.evidence.push(...normalized.evidence)
  }
  for (const key of COLLECTIONS) combined[key] = unique(combined[key])

  const sources = sourceRows(updates)
  for (const source of sources) addTranslation(translations, 'sources', source.id, {
    name: { zh: source.name, en: source.name },
    scope: { zh: source.scope, en: source.scope },
    coverageClass: { zh: source.coverageClass, en: source.coverageClass },
    note: { zh: source.note, en: source.note },
  })
  const dates = [...combined.events.map((item) => item.date), ...combined.cases.map((item) => item.decisionDate).filter(Boolean)]
  const years = dates.map((date) => Number(date.slice(0, 4))).filter(Number.isFinite)
  const content = { sources, ...combined, translations }
  const snapshotHash = hash(JSON.stringify(content)).slice(0, 16)
  return {
    snapshot: {
      meta: {
        snapshotId: `public-pilot-${snapshotHash}`,
        generatedAt: new Date().toISOString(),
        dataAsOf: [AS_OF, ...combined.evidence.map(item => item.verifiedAt).filter(Boolean)].sort().at(-1),
        coverageCountries: new Set([...combined.cases, ...combined.procedures].map((item) => item.countryCode).filter(Boolean)).size,
        coverageStartYear: Math.min(...years),
        importStatus: 'success',
        snapshotHash,
        ...(previous?.meta?.snapshotId ? { previousSnapshotId: previous.meta.snapshotId } : {}),
      },
      translations,
      sources,
      ...combined,
      sourceAudits: [],
    },
    sources,
    updates,
  }
}

const previous = fs.existsSync(SNAPSHOT_PATH) ? JSON.parse(fs.readFileSync(SNAPSHOT_PATH, 'utf8')) : null
const built = buildSnapshot(previous)
const reviewedDsaBytes = fs.readFileSync(path.join(DATA, 'reviewed-dsa-delta-2026-12-25.json'))
const oldStage = applyReviewedDsaDelta(built.snapshot, reviewedDsaBytes, previous)
assert.deepEqual(applyReviewedDsaDelta(oldStage, reviewedDsaBytes, oldStage),oldStage)
assert.throws(()=>applyReviewedDsaDelta(oldStage,Buffer.concat([reviewedDsaBytes,Buffer.from(' ')])),/hash mismatch/)
const syntheticConflict=structuredClone(oldStage);syntheticConflict.cases.find(x=>x.id==='dsa-aliexpress-2026').title='synthetic conflict'
assert.throws(()=>applyReviewedDsaDelta(syntheticConflict,reviewedDsaBytes),/row precondition/)
const intakeBytes=fs.readFileSync(path.join(DATA,'reviewed-dsa-intake-2026-12-26.json'))
built.snapshot = applyReviewedDsaIntake(oldStage,intakeBytes,previous)
const intakeStages = verifyIntakeStages(oldStage,built.snapshot,intakeBytes)
assert.deepEqual(applyReviewedDsaIntake(built.snapshot,intakeBytes,built.snapshot),built.snapshot)
assert.throws(()=>applyReviewedDsaIntake(built.snapshot,Buffer.concat([intakeBytes,Buffer.from(' ')])),/hash mismatch/)
const changed=structuredClone(built.snapshot);changed.cases.find(x=>x.id==='dsa-temu-art34-risk-assessment-2026').title='synthetic conflict'
assert.throws(()=>applyReviewedDsaIntake(changed,intakeBytes),/row conflict/)
const dsaStage=built.snapshot
const legislationBytes=fs.readFileSync(path.join(DATA,'reviewed-legislation-2026-12-26.json'))
built.snapshot=applyReviewedLegislation(dsaStage,legislationBytes,previous)
const legislationChecks=verifyLegislation(dsaStage,built.snapshot,legislationBytes)
built.sources = built.snapshot.sources
assertRegulatoryBoundary(built.snapshot)
const diff = diffCollections(previous, built.snapshot)
writeJson(SNAPSHOT_PATH, built.snapshot)
const report = {
  pilotName: 'EU Digital Regulation Tracker｜欧盟数字监管总库',
  generatedAt: built.snapshot.meta.generatedAt,
  snapshotId: built.snapshot.meta.snapshotId,
  dataAsOf: built.snapshot.meta.dataAsOf,
  sourceCount: built.sources.length,
  sources: built.sources.map((source) => ({
    id: source.id,
    remoteHead: source.remoteHead,
    recordCount: source.recordCount,
    loadedRecordCount: source.loadedRecordCount,
    caseCount: source.caseCount,
    status: source.status,
    reason: source.note,
  })),
  stage: {
    priorDsaReplayVerified: true,
    intakeStages,
    priorIntakeReplayVerified: true,
    legislationChecks,
    aiVerifiedUpdates: built.updates.aiAct.length,
    dsaVerifiedUpdates: built.updates.dsa.length,
    dmaVerifiedUpdates: built.updates.dma.length,
    controlledReplayBaselineHasAliExpress: !readJson('pilot-data/base-records.json').cases.some((item) => item.rawRecordId === 'ec-aliexpress-2024'),
  },
  snapshotCounts: Object.fromEntries(COLLECTIONS.map((key) => [key, built.snapshot[key].length])),
  diff: { added: diff.added, modified: diff.modified, removed: diff.removed, details: diff.details },
  assertions: {
    dsaRfiIsProcedureOnly: built.snapshot.procedures.some((item) => item.rawRecordId === 'ec-dsa-nudification-rfi-2026-12-02') &&
      !built.snapshot.cases.some((item) => item.rawRecordId === 'ec-dsa-nudification-rfi-2026-12-02') &&
      !built.snapshot.penalties.some((item) => item.id.includes('nudification-rfi')),
    article39CurrentDeadline: built.snapshot.events.some((item) => item.id === 'dsa-article-39-ad-repositories-2026-current-deadline' && item.date === '2026-12-09'),
    article39KeepsHistoricalDate: built.snapshot.events.some((item) => item.id === 'dsa-article-39-ad-repositories-2026-old-deadline' && item.date === '2026-12-02'),
    aliExpressRetained: built.snapshot.cases.filter((item) => item.rawRecordId === 'ec-aliexpress-2024').length === 1,
    dmaSearchReference: built.snapshot.cases.some((item) => item.officialReference === 'DMA.100193' && item.rawRecordId === 'DMA.100193'),
    dmaPlayReference: built.snapshot.cases.some((item) => item.officialReference === 'DMA.100075' && item.rawRecordId === 'DMA.100075'),
    dmaSpecificationSeparate: built.snapshot.procedures.some((item) => item.officialReference === 'DMA.100209') &&
      !built.snapshot.cases.some((item) => item.officialReference === 'DMA.100209') &&
      !built.snapshot.penalties.some((item) => item.caseId === 'dma-alphabet-specification-2026'),
    dmaFinesTotalOnce: built.snapshot.penalties.filter((item) => ['dma-alphabet-search-2026', 'dma-alphabet-play-2026'].includes(item.caseId)).reduce((total, item) => total + (item.amount.minorUnits || 0), 0) === 89000000000,
    noGdprOrReferenceData: !Object.keys(built.snapshot).some((key) => /gdpr|reference/i.test(key)),
  },
}
writeJson(path.join(DATA, 'last-run.json'), report)
console.log(JSON.stringify(report, null, 2))
