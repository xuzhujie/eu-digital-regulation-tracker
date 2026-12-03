import type { Locale, Snapshot, Source, SourceAudit } from '../types'
import { Icon } from './Icon'
import { SourceStatusBadge } from './StatusBadge'
import { recordText, sourceText, t } from '../lib/i18n'

export function CoveragePanel({ snapshot, locale, expanded, onToggle }: { snapshot: Snapshot; locale: Locale; expanded?: boolean; onToggle?: () => void }) {
  const counts = ['connected', 'stale', 'limited', 'blocked'].map((status) => ({ status, value: snapshot.sources.filter((source) => source.status === status).length })).filter((item) => item.value)
  const total = snapshot.sources.length
  const regulationCount = new Set(snapshot.legalBases.map((basis) => basis.family)).size
  return <section className={`panel coverage-panel ${expanded ? 'coverage-expanded' : ''}`}>
    <div className="panel-heading"><div><span className="orange-bar" /><h2>{t(locale, 'section.coverage')}</h2></div>{onToggle && <button className="panel-link" onClick={onToggle}>{expanded ? t(locale, 'action.back') : t(locale, 'action.viewAll')} <Icon name="arrow" size={14} /></button>}</div>
    <p className="coverage-definition">{t(locale, 'coverage.definition')}</p>
    <div className="coverage-donut-wrap"><div className="coverage-donut" style={{ background: `conic-gradient(#49d48d 0 ${((snapshot.sources.filter((source) => source.status === 'connected').length / total) * 100)}%, #f3b63f ${((snapshot.sources.filter((source) => source.status === 'connected').length / total) * 100)}% ${(((snapshot.sources.filter((source) => ['connected', 'stale'].includes(source.status)).length) / total) * 100)}%, #5c94f6 ${(((snapshot.sources.filter((source) => ['connected', 'stale'].includes(source.status)).length) / total) * 100)}% 100%)` }}><div><strong>{total}</strong><span>{t(locale, 'coverage.sources')}</span></div></div><div className="coverage-legend">{counts.map((item) => <div key={item.status}><i className={`legend-square square-${item.status}`} /><span>{t(locale, `coverage.${item.status}`)}</span><strong>{item.value} <small>{Math.round(item.value / total * 100)}%</small></strong></div>)}</div></div>
    <div className="coverage-status-guide">{counts.map((item) => <div key={item.status}><i className={`legend-square square-${item.status}`} /><span><strong>{t(locale, `coverage.${item.status}`)}</strong>{t(locale, `coverage.${item.status}Detail`)}</span></div>)}</div>
    <div className="coverage-stats"><div><span>{t(locale, 'coverage.regulations')}</span><strong>{regulationCount}</strong></div><div><span>{t(locale, 'coverage.countries')}</span><strong>{snapshot.meta.coverageCountries}</strong></div><div><span>{t(locale, 'coverage.startYear')}</span><strong>{snapshot.meta.coverageStartYear}</strong></div><div><span>{t(locale, 'coverage.openConflicts')}</span><strong className="warning-value">{snapshot.conflicts.filter((item) => item.status === 'open').length}</strong></div></div>
    <div className="source-health-list"><div className="subheading"><span>{t(locale, 'section.sourceHealth')}</span><button onClick={onToggle}>{t(locale, 'action.viewList')} <Icon name="arrow" size={13} /></button></div>{snapshot.sources.slice(0, expanded ? snapshot.sources.length : 7).map((source) => <SourceHealthRow key={source.id} source={source} snapshot={snapshot} locale={locale} />)}</div>
    {expanded && <SourceAuditPanel audits={snapshot.sourceAudits ?? []} snapshot={snapshot} locale={locale} />}
    {expanded && <div className="coverage-gap-list"><div className="subheading"><span>{t(locale, 'section.coverageGap')}</span><span className="small-muted">{t(locale, 'section.officialLinks')}</span></div>{snapshot.coverageGaps.map((gap) => <div className="gap-row" key={gap.id}><div><span className={`priority priority-${gap.priority.toLowerCase()}`}>{gap.priority}</span><strong>{recordText(snapshot, locale, 'coverageGaps', gap.id, 'topic', gap.topic)}</strong></div><SourceStatusBadge locale={locale} status={gap.status === '来源滞后' ? 'stale' : gap.status === '已有覆盖' ? 'connected' : gap.status === '暂不纳入' ? 'limited' : 'limited'} /><p>{recordText(snapshot, locale, 'coverageGaps', gap.id, 'note', gap.note)}</p><small className="gap-scope">{recordText(snapshot, locale, 'coverageGaps', gap.id, 'scope', gap.scope)} · {gap.searchRange}</small><a href={gap.officialUrl} target="_blank" rel="noreferrer">{t(locale, 'gap.officialSource')} <Icon name="external" size={12} /></a></div>)}</div>}
  </section>
}

function SourceHealthRow({ source, snapshot, locale }: { source: Source; snapshot: Snapshot; locale: Locale }) {
  return <div className="source-health-row"><span className={`source-status-dot dot-${source.status}`} /><div><strong>{sourceText(snapshot, locale, source.id, 'name', source.name)}</strong><small>{source.recordCount.toLocaleString()} {locale === 'zh' ? '条记录' : 'records'} · {source.lastSuccessfulAt ?? '—'}</small></div><SourceStatusBadge locale={locale} status={source.status} /></div>
}

function auditStatusLabel(locale: Locale, status: SourceAudit['status']) {
  const key = status === 'no_verified_public_case'
    ? 'audit.noVerifiedCase'
    : status === 'candidate_pending'
      ? 'audit.candidatePending'
      : status === 'source_unavailable'
        ? 'audit.unavailable'
        : 'audit.verifiedCases'
  return t(locale, key)
}

function SourceAuditPanel({ audits, snapshot, locale }: { audits: SourceAudit[]; snapshot: Snapshot; locale: Locale }) {
  if (!audits.length) return null
  return <div className="source-audit-list"><div className="subheading"><span>{t(locale, 'section.promotionGate')}</span><span className="small-muted">{t(locale, 'audit.description')}</span></div>{audits.map((audit) => {
    const source = snapshot.sources.find((candidate) => candidate.id === audit.sourceId)
    const observed = audit.sourceId === 'data-act'
      ? t(locale, 'audit.dataObserved', { fields: audit.observed.enforcementCaseFields, nonEmpty: audit.observed.nonEmptyEnforcementCaseFields })
      : t(locale, 'audit.aiObserved', { records: audit.observed.sourceRecords ?? '—', signals: audit.observed.candidateCaseSignals })
    return <article className={`source-audit-card audit-${audit.status}`} key={audit.sourceId}>
      <div className="source-audit-top"><div><strong>{source ? sourceText(snapshot, locale, source.id, 'name', source.name) : audit.sourceId}</strong><small>{audit.entryPaths.join(' · ')}</small></div><span className="audit-status">{auditStatusLabel(locale, audit.status)}</span></div>
      <p>{audit.note[locale]}</p>
      <div className="source-audit-meta"><span>{observed}</span><span>{t(locale, 'audit.checked')} {audit.checkedAt ?? '—'}</span><code>{audit.sourceContentHash?.slice(0, 12) ?? '—'}</code></div>
      <small className="source-audit-next"><strong>{t(locale, 'audit.nextAction')}:</strong> {audit.nextAction[locale]}</small>
      {audit.officialLinks.length > 0 && <div className="source-audit-links">{audit.officialLinks.slice(0, 3).map((url, index) => <a href={url} target="_blank" rel="noreferrer" key={url}>{t(locale, 'audit.officialLink')} {index + 1} <Icon name="external" size={11} /></a>)}</div>}
    </article>
  })}</div>
}
