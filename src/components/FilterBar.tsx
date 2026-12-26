import type { Authority, FilterState, Locale, Snapshot } from '../types'
import { Icon } from './Icon'
import { authorityName, countryName, entityName, t } from '../lib/i18n'

export function FilterBar({ snapshot, filters, onChange, onClear }: { snapshot: Snapshot; filters: FilterState; onChange: (patch: Partial<FilterState>) => void; onClear: () => void }) {
  const locale = filters.language
  const authorities = [...new Map<string, Authority>(snapshot.authorities.map((item) => [item.id, item] as const)).values()].sort((a, b) => authorityName(snapshot, locale, a).localeCompare(authorityName(snapshot, locale, b)))
  const countries = [...new Map<string, { code: string; label: string }>([...snapshot.cases, ...snapshot.procedures].map((item) => [item.countryCode, { code: item.countryCode, label: countryName(locale, item.country) }] as const).filter(([code]) => code)).values()].sort((a, b) => a.label.localeCompare(b.label))
  const subjects = snapshot.entities.filter((entity) => entity.id !== 'connected-products').sort((a, b) => entityName(snapshot, locale, a).localeCompare(entityName(snapshot, locale, b)))
  const years = [...new Set([...snapshot.cases.map((item) => item.decisionDate?.slice(0, 4)), ...snapshot.events.map((item) => item.date.slice(0, 4)), ...snapshot.remedies.map((item) => item.date.slice(0, 4)), ...snapshot.recalls.map((item) => item.date.slice(0, 4))].filter(Boolean))].sort().reverse()
  const activeCount = Object.entries(filters).filter(([key, value]) => !['view', 'caseId', 'procedureId', 'query', 'language'].includes(key) && value && value !== 'all').length + (filters.query ? 1 : 0)
  const phases = [...new Set(snapshot.events.flatMap(item => item.legalStage ? [item.legalStage] : []))]
  const regulations = [...new Set(snapshot.legalBases.map((item) => item.family))].sort()
  const regulationLabels = Object.fromEntries(regulations.map((family) => [family, regulationLabel(locale, family)]))
  return <section className="filter-section">
    <div className="section-kicker"><Icon name="filter" size={16} /><span>{t(locale, 'filter.title')}</span><small>{activeCount ? `${activeCount} ${t(locale, 'filter.active')}` : t(locale, 'filter.allSources')}</small><button className="text-button" onClick={onClear}>{t(locale, 'action.reset')}</button></div>
    <div className="filter-grid">
      <label className="search-field-wrap"><span className="filter-field-label">{t(locale, 'filter.searchLabel')}</span><span className="search-field"><Icon name="search" size={16} /><input aria-label={t(locale, 'filter.searchLabel')} value={filters.query} onChange={(event) => onChange({ query: event.target.value })} placeholder={t(locale, 'filter.searchPlaceholder')} /><kbd>/</kbd></span></label>
      <Select locale={locale} label={t(locale, 'filter.regulation')} allLabel={t(locale, 'filter.allRegulations')} value={filters.regulation} onChange={(value) => onChange({ regulation: value })} options={['all', ...regulations]} labels={regulationLabels} />
      <Select locale={locale} label={t(locale, 'filter.authority')} allLabel={t(locale, 'filter.allAuthorities')} value={filters.authority} onChange={(value) => onChange({ authority: value })} options={['all', ...authorities.map((item) => item.id)]} labels={Object.fromEntries(authorities.map((item) => [item.id, authorityName(snapshot, locale, item)]))} />
      <Select locale={locale} label={t(locale, 'filter.country')} allLabel={t(locale, 'filter.allCountries')} value={filters.country} onChange={(value) => onChange({ country: value })} options={['all', ...countries.map((item) => item.code)]} labels={Object.fromEntries(countries.map((item) => [item.code, item.label]))} />
      <Select locale={locale} label={t(locale, 'filter.subject')} allLabel={t(locale, 'filter.allSubjects')} value={filters.subject} onChange={(value) => onChange({ subject: value })} options={['all', ...subjects.map((item) => item.id)]} labels={Object.fromEntries(subjects.map((item) => [item.id, entityName(snapshot, locale, item)]))} />
      <Select locale={locale} label={t(locale, 'filter.status')} allLabel={t(locale, 'filter.allStatuses')} value={filters.status} onChange={(value) => onChange({ status: value })} options={['all', ...new Set([...snapshot.cases, ...snapshot.procedures].map(item => item.status))]} labels={Object.fromEntries([...new Set([...snapshot.cases, ...snapshot.procedures].map(item => item.status))].map(status => [status, t(locale, 'status.' + status)]))} />
      <Select locale={locale} label={t(locale, 'filter.year')} allLabel={t(locale, 'filter.allYears')} value={filters.year} onChange={(value) => onChange({ year: value })} options={['all', ...years as string[]]} />
    </div>
    {phases.length>0 && <div className="filter-grid"><Select locale={locale} label={t(locale, 'filter.legalPhase')} allLabel={t(locale, 'filter.allLegalPhases')} value={filters.phase ?? 'all'} onChange={(phase) => onChange({phase,view:'events'})} options={['all', ...phases]} labels={Object.fromEntries(phases.map(phase=>[phase,t(locale,'phase.'+phase)]))} /></div>}
    {filters.year !== 'all' && <small className="panel-note">{t(locale, 'filter.yearNote')}</small>}
  </section>
}

function Select({ locale, label, allLabel, value, options, labels, onChange }: { locale: Locale; label: string; allLabel: string; value: string; options: string[]; labels?: Record<string, string>; onChange: (value: string) => void }) {
  return <label className="select-field"><span>{label}</span><div className="select-wrap"><select value={value} onChange={(event) => onChange(event.target.value)}>{options.map((option) => <option key={option} value={option}>{labels?.[option] ?? (option === 'all' ? allLabel : option)}</option>)}</select><Icon name="chevron" size={14} /></div></label>
}

function regulationLabel(locale: Locale, family: string) {
  const labels: Record<string, { zh: string; en: string }> = {
    'AI Act': { zh: 'AI Act', en: 'AI Act' },
    'Price Indication': { zh: '价格标示', en: 'Price Indication' },
    'Data Act': { zh: 'Data Act', en: 'Data Act' },
  }
  return labels[family]?.[locale] ?? family
}
