const DEFAULT_FILTERS = {
  language: 'zh',
  source: 'all',
  regulation: 'all',
  authority: 'all',
  country: 'all',
  subject: 'all',
  status: 'all',
  year: 'all',
  query: '',
  view: 'all',
  caseId: '',
}

export function parseQuery(search = '') {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
  return {
    language: params.get('lang') === 'en' ? 'en' : 'zh',
    source: params.get('source') || DEFAULT_FILTERS.source,
    regulation: params.get('regulation') || DEFAULT_FILTERS.regulation,
    authority: params.get('authority') || DEFAULT_FILTERS.authority,
    country: params.get('country') || DEFAULT_FILTERS.country,
    subject: params.get('subject') || DEFAULT_FILTERS.subject,
    status: params.get('status') || DEFAULT_FILTERS.status,
    year: params.get('year') || DEFAULT_FILTERS.year,
    query: params.get('query') || DEFAULT_FILTERS.query,
    view: params.get('view') || DEFAULT_FILTERS.view,
    caseId: params.get('case') || DEFAULT_FILTERS.caseId,
    ...(params.get('phase') && params.get('phase')!=='all' ? {phase:params.get('phase')} : {}),
  }
}

export function serializeQuery(filters) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (key === 'language' && value === 'zh') continue
    const queryKey = key === 'caseId' ? 'case' : key === 'language' ? 'lang' : key
    if (value && value !== 'all') params.set(queryKey, value)
  }
  return params.toString() ? `?${params.toString()}` : ''
}

function caseSearchText(item, snapshot) {
  const entity = snapshot.entities.find((candidate) => candidate.id === item.entityId)
  const authority = snapshot.authorities.find((candidate) => candidate.id === item.authorityId)
  const legalBases = item.legalBasisIds.map((id) => snapshot.legalBases.find((candidate) => candidate.id === id)).filter(Boolean)
  const translated = snapshot.translations?.records ?? {}
  const translatedCase = translated[item.recordKind === 'case' ? 'cases' : 'procedures']?.[item.id] ?? {}
  const translatedEntity = translated.entities?.[item.entityId] ?? {}
  const translatedAuthority = translated.authorities?.[item.authorityId] ?? {}
  const translatedBases = item.legalBasisIds.flatMap((id) => Object.values(translated.legalBases?.[id] ?? {}).flatMap((value) => [value?.en, value?.zh]))
  return [item.title, item.officialReference, item.rawRecordId, item.summary, item.product, entity?.legalName, entity?.brand, ...(entity?.aliases ?? []), authority?.name, ...legalBases.flatMap((basis) => [basis.family, basis.provision, basis.label]), translatedCase.title?.en, translatedCase.title?.zh, translatedCase.summary?.en, translatedCase.summary?.zh, translatedEntity.brand?.en, translatedEntity.brand?.zh, translatedAuthority.name?.en, translatedAuthority.name?.zh, ...translatedBases].filter(Boolean).join(' ').toLowerCase()
}

function hasRegulation(item, snapshot, regulation) {
  if (regulation === 'all') return true
  return item.legalBasisIds.some((id) => snapshot.legalBases.find((basis) => basis.id === id)?.family === regulation)
}

function matchesCommon(item, snapshot, filters, date = item.decisionDate ?? item.date ?? '') {
  if (filters.source !== 'all') {
    const itemSources = item.sourceIds ?? (item.sourceId ? [item.sourceId] : [])
    if (!itemSources.includes(filters.source)) return false
  }
  if (!hasRegulation(item, snapshot, filters.regulation)) return false
  if (filters.authority !== 'all' && item.authorityId !== filters.authority) return false
  if (filters.country !== 'all' && item.countryCode !== filters.country) return false
  if (filters.subject !== 'all') {
    const entity = snapshot.entities.find((candidate) => candidate.id === item.entityId)
    const translatedCase = snapshot.translations?.records?.[item.recordKind === 'case' ? 'cases' : 'procedures']?.[item.id] ?? {}
    const translatedEntity = snapshot.translations?.records?.entities?.[item.entityId] ?? {}
    const subject = [entity?.legalName, entity?.brand, ...(entity?.aliases ?? []), item.product, item.title, translatedCase.title?.en, translatedCase.title?.zh, translatedEntity.brand?.en, translatedEntity.brand?.zh].filter(Boolean).join(' ').toLowerCase()
    if (item.entityId !== filters.subject && !subject.includes(filters.subject.toLowerCase())) return false
  }
  if (filters.status !== 'all' && item.status !== filters.status) return false
  if (filters.year !== 'all' && !date.startsWith(filters.year)) return false
  if (filters.query && !caseSearchText(item, snapshot).includes(filters.query.toLowerCase())) return false
  return true
}

export function filterSnapshot(snapshot, filters = DEFAULT_FILTERS) {
  const normalized = { ...DEFAULT_FILTERS, ...filters }
  // Case totals and effective penalty history stay with the case's decision cohort.
  // Activity follows its own date but inherits the parent's non-date filters.
  const activityFilters = { ...normalized, year: 'all' }
  const inYear = (date) => normalized.year === 'all' || date.startsWith(normalized.year)
  const phaseActive=Boolean(normalized.phase && normalized.phase !== 'all')
  const phaseMatches = (event) => !phaseActive || event.legalStage === normalized.phase
  const matchingCases = (phaseActive ? [] : snapshot.cases).filter((item) => matchesCommon(item, snapshot, activityFilters, ''))
  const matchingProcedures = snapshot.procedures.filter((item) => matchesCommon(item, snapshot, activityFilters, '') && (!phaseActive || snapshot.events.some(e=>e.procedureId===item.id&&phaseMatches(e))))
  const cases = matchingCases.filter((item) => inYear(item.decisionDate ?? ''))
  const procedures = matchingProcedures.filter((item) => item.recordKind==='timeline' && snapshot.events.some(e=>e.procedureId===item.id&&e.legalStage) ? snapshot.events.some(e=>e.procedureId===item.id&&inYear(e.date)&&phaseMatches(e)) : inYear(item.decisionDate ?? snapshot.events.find((event) => event.procedureId === item.id)?.date ?? ''))
  const caseIds = new Set(cases.map((item) => item.id))
  const procedureIds = new Set(procedures.map((item) => item.id))
  const activityCaseIds = new Set(matchingCases.map((item) => item.id))
  const activityProcedureIds = new Set(matchingProcedures.map((item) => item.id))
  const decisions = snapshot.decisions.filter((item) => (item.caseId && caseIds.has(item.caseId)) || (item.procedureId && procedureIds.has(item.procedureId)))
  const penalties = snapshot.penalties.filter((item) => caseIds.has(item.caseId))
  const events = snapshot.events.filter((item) => inYear(item.date) && phaseMatches(item) && ((item.caseId && activityCaseIds.has(item.caseId)) || (item.procedureId && activityProcedureIds.has(item.procedureId))))
  const remedies = snapshot.remedies.filter((item) => inYear(item.date) && activityCaseIds.has(item.caseId))
  const recalls = snapshot.recalls.filter((item) => {
      if (phaseActive) return false
    if (normalized.source !== 'all' && item.sourceId !== normalized.source) return false
    if (normalized.regulation !== 'all' && !['CRA', 'GPSR'].includes(normalized.regulation)) return false
    if (normalized.country !== 'all' && item.countryCode !== normalized.country) return false
    if (normalized.year !== 'all' && !item.date.startsWith(normalized.year)) return false
    if (normalized.query && !`${item.product} ${item.category} ${item.riskType}`.toLowerCase().includes(normalized.query.toLowerCase())) return false
    return true
  })
  return { cases, procedures, decisions, penalties, events, remedies, recalls }
}

export function buildMetrics(filtered, snapshot) {
  const fineByCase = new Map()
  for (const penalty of filtered.penalties) {
    const amount = penalty.amount
    if (!amount.countable || amount.minorUnits === null) continue
    const current = fineByCase.get(penalty.caseId)
    if (!current || amount.stage === 'effective') fineByCase.set(penalty.caseId, amount)
  }
  const currencies = new Set([...fineByCase.values()].map((amount) => amount.currency))
  return {
    cases: filtered.cases.length,
    events: filtered.events.length,
    finesDecided: [...fineByCase.values()].reduce((total, amount) => total + (amount.currency === 'EUR' ? amount.minorUnits : 0), 0),
    finesCurrency: currencies.size <= 1 ? [...currencies][0] ?? 'EUR' : 'MIXED',
    remediesRecalls: filtered.remedies.length + filtered.recalls.length,
    sourceCount: snapshot.sources.length,
  }
}

export function buildTrendSeries(events, startYear, endYear) {
  const observedYears = events.map((event) => Number(event.date.slice(0, 4))).filter(Number.isFinite)
  const firstYear = Math.min(startYear ?? Math.min(...observedYears, endYear ?? 0), ...observedYears)
  const lastYear = Math.max(endYear ?? Math.max(...observedYears, firstYear), ...observedYears)
  const buckets = Array.from({ length: Math.max(lastYear - firstYear + 1, 1) }, (_, index) => ({
    year: String(firstYear + index),
    total: 0,
    procedures: 0,
    decisions: 0,
    followUps: 0,
    other: 0,
  }))
  const byYear = new Map(buckets.map((bucket) => [bucket.year, bucket]))
  for (const event of events) {
    const bucket = byYear.get(event.date.slice(0, 4))
    if (!bucket) continue
    bucket.total += 1
    if (event.kind === 'decision' || event.kind === 'appeal') bucket.decisions += 1
    else if (event.kind === 'procedure') bucket.procedures += 1
    else if (event.kind === 'remedy' || event.kind === 'recall') bucket.followUps += 1
    else bucket.other += 1
  }
  return buckets
}

export function formatMoney(minorUnits, currency = 'EUR') {
  if (minorUnits === null || minorUnits === undefined) return '—'
  const decimalDigits = currency === 'JPY' ? 0 : 2
  const majorUnits = minorUnits / (10 ** decimalDigits)
  if (currency === 'EUR') {
    if (majorUnits >= 1000000000) return `€${(majorUnits / 1000000000).toFixed(2)}B`
    if (majorUnits >= 1000000) return `€${(majorUnits / 1000000).toFixed(majorUnits % 1000000 === 0 ? 0 : 1)}M`
    return `€${new Intl.NumberFormat('en-US').format(majorUnits)}`
  }
  return `${currency} ${new Intl.NumberFormat('en-US').format(majorUnits)}`
}

export function exportFiltered(snapshot, filters) {
  const normalized = { ...DEFAULT_FILTERS, ...filters }
  const filtered = filterSnapshot(snapshot, normalized)
  return JSON.stringify({
    exportType: 'eu-digital-regulation-tracker',
    exportedAt: new Date().toISOString(),
    snapshotDate: snapshot.meta.dataAsOf,
    displayLocale: normalized.language,
    filters: normalized,
    metrics: buildMetrics(filtered, snapshot),
    cases: filtered.cases,
    procedures: filtered.procedures,
    decisions: filtered.decisions,
    penalties: filtered.penalties,
    events: filtered.events,
    remedies: filtered.remedies,
    recalls: filtered.recalls,
  }, null, 2)
}

export { DEFAULT_FILTERS }
