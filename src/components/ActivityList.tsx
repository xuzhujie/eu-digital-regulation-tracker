import type { Event, Locale, Snapshot } from '../types'
import { Icon } from './Icon'
import { StatusBadge } from './StatusBadge'
import { entityName, recordText, t } from '../lib/i18n'

export function ActivityList({ events, snapshot, locale, onCase, onProcedure, onViewAll, showAll = false }: { events: Event[]; snapshot: Snapshot; locale: Locale; onCase: (caseId: string) => void; onProcedure: (procedureId: string) => void; showAll?: boolean; onViewAll?: () => void }) {
  const rows = [...events].sort((a, b) => b.date.localeCompare(a.date)).slice(0, showAll ? undefined : 6)
  const openEvent = (event?: Event) => event?.caseId ? onCase(event.caseId) : event?.procedureId ? onProcedure(event.procedureId) : undefined
  return <section className="panel activity-panel">
    <div className="panel-heading"><div><span className="orange-bar" /><h2>{t(locale, 'section.recent')}</h2></div>{!showAll && onViewAll && <button className="panel-link" onClick={onViewAll}>{t(locale, 'action.viewAll')} <Icon name="arrow" size={14} /></button>}</div>
    <div className="activity-list">{rows.length ? rows.map((event) => {
      const linked = event.caseId ? snapshot.cases.find((item) => item.id === event.caseId) : snapshot.procedures.find((item) => item.id === event.procedureId)
      const entity = linked?.entityId ? snapshot.entities.find((item) => item.id === linked.entityId) : undefined
      const basis = linked?.legalBasisIds[0] ? snapshot.legalBases.find((item) => item.id === linked.legalBasisIds[0]) : undefined
      const family = basis?.family ?? 'Signal'
      return <button className="activity-row" key={event.id} onClick={() => openEvent(event)}>
        <time>{event.date}</time><span className={`activity-reg activity-${family.toLowerCase().replace(/ /g, '-')}`}>{family}</span><span className="activity-copy"><strong>{recordText(snapshot, locale, 'events', event.id, 'label', event.label)}</strong><small>{entityName(snapshot, locale, entity) !== '—' ? entityName(snapshot, locale, entity) : recordText(snapshot, locale, linked?.recordKind === 'case' ? 'cases' : 'procedures', linked?.id, 'title', event.description)}</small></span>{event.legalStage ? <span className="status-badge">{t(locale,'phase.'+event.legalStage)}</span> : <StatusBadge locale={locale} status={ linked?.recordKind === 'timeline' ? 'regulatory_milestone' : linked?.recordKind === 'statistic' ? 'aggregate_statistic' : linked?.recordKind === 'register' ? 'register_entry' : event.kind === 'decision' ? 'final' : event.kind === 'remedy' ? 'remedy' : 'under_review'} />}
      </button>
    }) : <div className="empty-state"><Icon name="search" size={20} />{t(locale, 'empty.noActivity')}</div>}</div>
  </section>
}
