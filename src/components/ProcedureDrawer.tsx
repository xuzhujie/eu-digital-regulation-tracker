import type { Locale, ProcedureRecord, Snapshot } from '../types'
import { Icon } from './Icon'
import { StatusBadge } from './StatusBadge'
import { authorityName, entityName, legalBasisText, recordText, t } from '../lib/i18n'

export function ProcedureDrawer({ item, snapshot, locale, onClose }: { item: ProcedureRecord | null; snapshot: Snapshot; locale: Locale; onClose: () => void }) {
  if (!item) return null
  const authority = snapshot.authorities.find((candidate) => candidate.id === item.authorityId)
  const entity = item.entityId ? snapshot.entities.find((candidate) => candidate.id === item.entityId) : undefined
  const events = snapshot.events.filter((event) => event.procedureId === item.id).sort((a, b) => a.date.localeCompare(b.date))
  const evidence = snapshot.evidence.filter((source) => item.evidenceIds.includes(source.id))
  const bases = item.legalBasisIds.map((id) => snapshot.legalBases.find((basis) => basis.id === id)).filter((basis): basis is NonNullable<typeof basis> => Boolean(basis))
  const sourceLabel = item.sourceIds.map((sourceId) => snapshot.sources.find((source) => source.id === sourceId)?.shortName ?? sourceId).join(', ')
  const title = recordText(snapshot, locale, 'procedures', item.id, 'title', item.title)
  const summary = recordText(snapshot, locale, 'procedures', item.id, 'summary', item.summary)
  return <div className="drawer-layer" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <aside className="case-drawer" aria-label={t(locale, 'drawer.procedureDetail')}>
      <div className="drawer-top"><span className="drawer-label">{t(locale, 'drawer.procedureDetail')}</span><button className="icon-button" onClick={onClose} aria-label={t(locale, 'drawer.close')}><Icon name="close" size={18} /></button></div>
      <div className="drawer-title-row"><div><div className="drawer-regs"><span className="reg-tag">{item.recordKind}</span></div><h2>{title}</h2><p>{entityName(snapshot, locale, entity)}{entity?.brand ? ` · ${entityName(snapshot, locale, entity)}` : ''}</p></div><StatusBadge locale={locale} status={item.status} /></div>
      <div className="drawer-stat-grid"><div><span>{t(locale, 'drawer.officialReference')}</span><strong className="mono">{item.officialReference ?? item.rawRecordId}</strong></div><div><span>{t(locale, 'drawer.authority')}</span><strong>{authorityName(snapshot, locale, authority)}</strong></div><div><span>{t(locale, 'drawer.status')}</span><strong>{t(locale, `status.${item.status}`)}</strong></div><div><span>{t(locale, 'drawer.verified')}</span><strong>{item.verifiedAt}</strong></div></div>
      <div className="drawer-amount"><span>{t(locale, 'drawer.currentAmount')}</span><strong>—</strong><small>{t(locale, 'drawer.noFineRecorded')}</small></div>
      <section className="drawer-section"><h3>{t(locale, 'drawer.summary')}</h3><p>{summary}</p></section>
      <section className="drawer-section"><h3>{t(locale, 'drawer.legalBasis')}</h3><div className="basis-list">{bases.map((basis) => <a key={basis.id} href={basis.sourceUrl} target="_blank" rel="noreferrer"><span>{legalBasisText(snapshot, locale, basis, 'provision')}</span><small>{legalBasisText(snapshot, locale, basis, 'label')} · {legalBasisText(snapshot, locale, basis, 'jurisdiction')}</small><Icon name="external" size={13} /></a>)}</div></section>
      <section className="drawer-section"><h3>{t(locale, 'drawer.timeline')}</h3><div className="drawer-timeline">{events.map((event) => <div className="timeline-row" key={event.id}><span className="timeline-line" /><time>{event.date}</time><div><strong>{recordText(snapshot, locale, 'events', event.id, 'label', event.label)}</strong><p>{recordText(snapshot, locale, 'events', event.id, 'description', event.description)}</p></div></div>)}</div></section>
      <section className="drawer-section"><h3>{t(locale, 'drawer.officialEvidence')} <span>{evidence.length}</span></h3><div className="evidence-list">{evidence.map((source) => <a href={source.url} target="_blank" rel="noreferrer" key={source.id}><div><strong>{recordText(snapshot, locale, 'evidence', source.id, 'title', source.title)}</strong><small>{source.publisher} · {t(locale, 'drawer.verified').toLowerCase()} {source.verifiedAt} · {locale === 'zh' ? t(locale, 'language.translation') : t(locale, 'language.original')}</small><p>“{recordText(snapshot, locale, 'evidence', source.id, 'excerpt', source.excerpt)}”</p></div><Icon name="external" size={14} /></a>)}</div></section>
      <div className="drawer-footer"><span className="mono">{t(locale, 'drawer.raw')}: {item.rawPath}</span><span>{t(locale, 'drawer.source')}: {sourceLabel || '—'}</span></div>
    </aside>
  </div>
}
