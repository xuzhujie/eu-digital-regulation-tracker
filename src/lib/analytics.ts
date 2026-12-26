import type { CaseRecord, ProcedureRecord, FilterState, FilteredView, Metrics, Snapshot } from '../types'

export const DEFAULT_FILTERS: FilterState = {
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

export function parseQuery(search: string): FilterState {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
  const filters: FilterState = {
    language: params.get('lang') === 'en' ? 'en' : 'zh',
    source: params.get('source') ?? 'all',
    regulation: params.get('regulation') ?? 'all',
    authority: params.get('authority') ?? 'all',
    country: params.get('country') ?? 'all',
    subject: params.get('subject') ?? 'all',
    status: params.get('status') ?? 'all',
    year: params.get('year') ?? 'all',
    query: params.get('query') ?? '',
    view: (params.get('view') as FilterState['view']) ?? 'all',
    caseId: params.get('case') ?? '',
  }
  const phase = params.get('phase'); if(phase && phase !== 'all') filters.phase = phase
  const procedureId = params.get('procedure')
  return procedureId ? { ...filters, procedureId } : filters
}

export function serializeQuery(filters: FilterState): string {
  const params = new URLSearchParams()
  const entries = Object.entries(filters) as Array<[keyof FilterState, string]>
  for (const [key, value] of entries) {
    if (key === 'language' && value === 'zh') continue
    const queryKey = key === 'caseId' ? 'case' : key === 'procedureId' ? 'procedure' : key === 'language' ? 'lang' : key
    if (value && value !== 'all') params.set(queryKey, value)
  }
  const query = params.toString()
  return query ? `?${query}` : ''
}

export function formatMoney(minorUnits: number | null, currency = 'EUR') {
  if (minorUnits === null || minorUnits === undefined) return '—'
  const decimalDigits = currency === 'JPY' ? 0 : 2
  const majorUnits = minorUnits / (10 ** decimalDigits)
  if (currency === 'EUR') {
    if (majorUnits >= 1_000_000_000) return `€${(majorUnits / 1_000_000_000).toFixed(2)}B`
    if (majorUnits >= 1_000_000) return `€${(majorUnits / 1_000_000).toFixed(majorUnits % 1_000_000 === 0 ? 0 : 1)}M`
    return `€${new Intl.NumberFormat('en-US').format(majorUnits)}`
  }
  return `${currency} ${new Intl.NumberFormat('en-US').format(majorUnits)}`
}

export function caseRegulations(item: CaseRecord | ProcedureRecord, snapshot: Snapshot) {
  return [...new Set(item.legalBasisIds.map((id) => snapshot.legalBases.find((basis) => basis.id === id)?.family).filter(Boolean))] as string[]
}

function itemText(item: CaseRecord | ProcedureRecord, snapshot: Snapshot) {
  const entity = snapshot.entities.find((candidate) => candidate.id === item.entityId)
  const authority = snapshot.authorities.find((candidate) => candidate.id === item.authorityId)
  const basis = caseRegulations(item, snapshot).join(' ')
  const translated = snapshot.translations?.records ?? {}
  const translatedCase = translated[item.recordKind === 'case' ? 'cases' : 'procedures']?.[item.id] ?? {}
  const translatedEntity = translated.entities?.[item.entityId ?? ""] ?? {}
  const translatedAuthority = translated.authorities?.[item.authorityId] ?? {}
  const translatedBases = item.legalBasisIds.flatMap((id) => Object.values(translated.legalBases?.[id] ?? {}).map((value) => value?.en ?? value?.zh ?? ''))
  return [item.title, item.officialReference, item.rawRecordId, item.summary, (item.recordKind === 'case' ? item.product : undefined), entity?.legalName, entity?.brand, ...(entity?.aliases ?? []), authority?.name, basis, translatedCase.title?.en, translatedCase.title?.zh, translatedCase.summary?.en, translatedCase.summary?.zh, translatedEntity.brand?.en, translatedEntity.brand?.zh, translatedAuthority.name?.en, translatedAuthority.name?.zh, ...translatedBases].filter(Boolean).join(' ').toLowerCase()
}

function commonMatch(item: any, snapshot: Snapshot, filters: FilterState, date: string) {
  if (filters.source !== 'all') {
    const itemSources = item.sourceIds ?? (item.sourceId ? [item.sourceId] : [])
    if (!itemSources.includes(filters.source)) return false
  }
  if (filters.regulation !== 'all') {
    const regulations = (item.legalBasisIds ?? []).map((id: string) => snapshot.legalBases.find((basis) => basis.id === id)?.family)
    if (!regulations.includes(filters.regulation)) return false
  }
  if (filters.authority !== 'all' && item.authorityId !== filters.authority) return false
  if (filters.country !== 'all' && item.countryCode !== filters.country) return false
  if (filters.status !== 'all' && item.status !== filters.status) return false
  if (filters.year !== 'all' && !date.startsWith(filters.year)) return false
  if (filters.subject !== 'all') {
    const entity = snapshot.entities.find((candidate) => candidate.id === item.entityId)
    const translatedCase = snapshot.translations?.records?.[item.recordKind === 'case' ? 'cases' : 'procedures']?.[item.id] ?? {}
    const translatedEntity = snapshot.translations?.records?.entities?.[item.entityId] ?? {}
    const subject = [entity?.legalName, entity?.brand, ...(entity?.aliases ?? []), item.product, item.title, translatedCase.title?.en, translatedCase.title?.zh, translatedEntity.brand?.en, translatedEntity.brand?.zh].filter(Boolean).join(' ').toLowerCase()
    if (item.entityId !== filters.subject && !subject.includes(filters.subject.toLowerCase())) return false
  }
  if (filters.query && !itemText(item, snapshot).includes(filters.query.toLowerCase())) return false
  return true
}

export function filterSnapshot(snapshot: Snapshot, filters: FilterState = DEFAULT_FILTERS): FilteredView {
  const normalized = { ...DEFAULT_FILTERS, ...filters }
  // Case totals and effective penalty history stay with the case's decision cohort.
  // Activity follows its own date but inherits the parent's non-date filters.
  const activityFilters = { ...normalized, year: 'all' }
  const inYear = (date: string) => normalized.year === 'all' || date.startsWith(normalized.year)
  const phaseActive=Boolean(normalized.phase && normalized.phase !== 'all')
  const phaseMatches = (event: Snapshot['events'][number]) => !phaseActive || event.legalStage === normalized.phase
  const matchingCases = (phaseActive ? [] : snapshot.cases).filter((item) => commonMatch(item, snapshot, activityFilters, ''))
  const matchingProcedures = snapshot.procedures.filter((item) => commonMatch(item, snapshot, activityFilters, '') && (!phaseActive || snapshot.events.some(e=>e.procedureId===item.id&&phaseMatches(e))))
  const cases = matchingCases.filter((item) => inYear(item.decisionDate ?? ''))
  const procedures = matchingProcedures.filter((item) => item.recordKind==='timeline' && snapshot.events.some(e=>e.procedureId===item.id&&e.legalStage) ? snapshot.events.some(e=>e.procedureId===item.id&&inYear(e.date)&&phaseMatches(e)) : inYear(item.decisionDate ?? snapshot.events.find((event) => event.procedureId === item.id)?.date ?? ''))
  const caseIds = new Set(cases.map((item) => item.id))
  const procedureIds = new Set(procedures.map((item) => item.id))
  const activityCaseIds = new Set(matchingCases.map((item) => item.id))
  const activityProcedureIds = new Set(matchingProcedures.map((item) => item.id))
  return {
    cases,
    procedures,
    decisions: snapshot.decisions.filter((item) => (item.caseId && caseIds.has(item.caseId)) || (item.procedureId && procedureIds.has(item.procedureId))),
    penalties: snapshot.penalties.filter((item) => caseIds.has(item.caseId)),
    events: snapshot.events.filter((item) => inYear(item.date) && phaseMatches(item) && ((item.caseId && activityCaseIds.has(item.caseId)) || (item.procedureId && activityProcedureIds.has(item.procedureId)))),
    remedies: snapshot.remedies.filter((item) => inYear(item.date) && activityCaseIds.has(item.caseId)),
    recalls: snapshot.recalls.filter((item) => {
      if (phaseActive) return false
      if (normalized.source !== 'all' && item.sourceId !== normalized.source) return false
      if (normalized.regulation !== 'all' && !['CRA', 'GPSR'].includes(normalized.regulation)) return false
      if (normalized.country !== 'all' && item.countryCode !== normalized.country) return false
      if (normalized.year !== 'all' && !item.date.startsWith(normalized.year)) return false
      return !normalized.query || `${item.product} ${item.category} ${item.riskType}`.toLowerCase().includes(normalized.query.toLowerCase())
    }),
  }
}

export function buildMetrics(filtered: FilteredView, snapshot: Snapshot): Metrics {
  const fineByCase = new Map<string, { currency: string; minorUnits: number }>()
  for (const penalty of filtered.penalties) {
    const amount = penalty.amount
    if (!amount.countable || amount.minorUnits === null) continue
    const current = fineByCase.get(penalty.caseId)
    if (!current || amount.stage === 'effective') fineByCase.set(penalty.caseId, { currency: amount.currency, minorUnits: amount.minorUnits })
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

export type TrendBucket = {
  year: string
  total: number
  procedures: number
  decisions: number
  followUps: number
  other: number
}

export function buildTrendSeries(events: Array<{ date: string; kind: string }>, startYear?: number, endYear?: number): TrendBucket[] {
  const observedYears = events.map((event) => Number(event.date.slice(0, 4))).filter(Number.isFinite)
  const firstYear = Math.min(startYear ?? Math.min(...observedYears, endYear ?? 0), ...observedYears)
  const lastYear = Math.max(endYear ?? Math.max(...observedYears, firstYear), ...observedYears)
  const buckets: TrendBucket[] = Array.from({ length: Math.max(lastYear - firstYear + 1, 1) }, (_, index) => ({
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

export function getCaseAmount(caseId: string, snapshot: Snapshot) {
  const rows = snapshot.penalties.filter((penalty) => penalty.caseId === caseId && penalty.amount.minorUnits !== null)
  return rows.find((penalty) => penalty.amount.stage === 'effective' && penalty.amount.countable)?.amount
    ?? rows.find((penalty) => penalty.amount.countable)?.amount
    ?? rows[0]?.amount
}

export function exportFiltered(snapshot: Snapshot, filters: FilterState) {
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
