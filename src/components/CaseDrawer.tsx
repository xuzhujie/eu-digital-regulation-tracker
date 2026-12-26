import type { CaseRecord, Locale, Snapshot } from '../types'
import { caseRegulations, getCaseAmount } from '../lib/analytics'
import { Icon } from './Icon'
import { StatusBadge } from './StatusBadge'
import { authorityName, entityName, legalBasisText, recordText, t } from '../lib/i18n'

export function CaseDrawer({ item, snapshot, locale, onClose }: { item: CaseRecord | null; snapshot: Snapshot; locale: Locale; onClose: () => void }) {
  if (!item) return null
  const authority = snapshot.authorities.find((candidate) => candidate.id === item.authorityId)
  const entity = snapshot.entities.find((candidate) => candidate.id === item.entityId)
  const amount = getCaseAmount(item.id, snapshot)
  const events = snapshot.events.filter((event) => event.caseId === item.id).sort((a, b) => a.date.localeCompare(b.date))
  const evidence = snapshot.evidence.filter((source) => item.evidenceIds.includes(source.id))
  const bases = item.legalBasisIds.map((id) => snapshot.legalBases.find((basis) => basis.id === id)).filter((basis): basis is NonNullable<typeof basis> => Boolean(basis))
  const provenance = item.sourceIds.length ? item.sourceIds.join(' + ') : locale === 'zh' ? '独立官方核实' : 'Independently verified official'
  return <div className="drawer-layer" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <aside className="case-drawer" aria-label={t(locale, 'drawer.caseDetail')}>
      <div className="drawer-top"><span className="drawer-label">{t(locale, 'drawer.caseDetail')}</span><button className="icon-button" onClick={onClose} aria-label={t(locale, 'drawer.close')}><Icon name="close" size={18} /></button></div>
      <div className="drawer-title-row"><div><div className="drawer-regs">{caseRegulations(item, snapshot).map((regulation) => <span className="reg-tag" key={regulation}>{regulation}</span>)}</div><h2>{recordText(snapshot, locale, 'cases', item.id, 'title', item.title)}</h2><p>{entityName(snapshot, locale, entity, false)}{entity?.brand ? ` · ${entityName(snapshot, locale, entity)}` : ''}</p></div><StatusBadge locale={locale} status={item.status} /></div>
      <div className="drawer-stat-grid"><div><span>{t(locale, 'drawer.officialReference')}</span><strong className="mono">{item.officialReference ?? item.rawRecordId}</strong></div><div><span>{t(locale, 'drawer.authority')}</span><strong>{authorityName(snapshot, locale, authority)}</strong></div><div><span>{t(locale, 'drawer.decisionDate')}</span><strong>{item.decisionDate ?? '—'}</strong></div><div><span>{t(locale, 'drawer.verified')}</span><strong>{item.verifiedAt}</strong></div></div>
      <div className="drawer-amount"><span>{t(locale, amount?.stage === 'initial' ? 'drawer.initialAmount' : 'drawer.currentAmount')}</span><strong>{amount?.display ?? '—'}</strong><small>{amount?.stage === 'effective' ? t(locale, 'drawer.courtAppeal') : amount?.allocationStatus === 'joint_unallocated' ? t(locale, 'drawer.jointAmount') : t(locale, 'drawer.initialAmount')}</small></div>
      <section className="drawer-section"><h3>{t(locale, 'drawer.summary')}</h3><p>{recordText(snapshot, locale, 'cases', item.id, 'summary', item.summary)}</p></section>
      <section className="drawer-section"><h3>{t(locale, 'drawer.legalBasis')}</h3><div className="basis-list">{bases.map((basis) => <a key={basis.id} href={basis.sourceUrl} target="_blank" rel="noreferrer"><span>{legalBasisText(snapshot, locale, basis, 'provision')}</span><small>{legalBasisText(snapshot, locale, basis, 'label')} · {legalBasisText(snapshot, locale, basis, 'jurisdiction')}</small><Icon name="external" size={13} /></a>)}</div></section>
      <section className="drawer-section"><h3>{t(locale, 'drawer.timeline')}</h3><div className="drawer-timeline">{events.map((event) => <div className="timeline-row" key={event.id}><span className="timeline-line" /><time>{event.date}</time><div><strong>{recordText(snapshot, locale, 'events', event.id, 'label', event.label)}</strong><p>{recordText(snapshot, locale, 'events', event.id, 'description', event.description)}</p></div></div>)}</div></section>
      <section className="drawer-section"><h3>{t(locale, 'drawer.officialEvidence')} <span>{evidence.length}</span></h3><div className="evidence-list">{evidence.map((source) => <a href={source.url} target="_blank" rel="noreferrer" key={source.id}><div><strong>{recordText(snapshot, locale, 'evidence', source.id, 'title', source.title)}</strong><small>{source.publisher} · {t(locale, 'drawer.verified').toLowerCase()} {source.verifiedAt} · {locale === 'zh' ? t(locale, 'language.translation') : t(locale, 'language.original')}</small><p>“{recordText(snapshot, locale, 'evidence', source.id, 'excerpt', source.excerpt)}”</p></div><Icon name="external" size={14} /></a>)}</div></section>
      <div className="drawer-footer"><span className="mono">{t(locale, 'drawer.raw')}: {item.rawPath}</span><span>{t(locale, 'drawer.source')}: {provenance}</span></div>
    </aside>
  </div>
}
