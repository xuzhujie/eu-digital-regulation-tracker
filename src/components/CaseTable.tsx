import type { CaseRecord, Locale, Snapshot } from '../types'
import { caseRegulations, getCaseAmount } from '../lib/analytics'
import { Icon } from './Icon'
import { StatusBadge } from './StatusBadge'
import { authorityName, entityName, legalBasisText, recordText, t, countryName } from '../lib/i18n'

export function CaseTable({ cases, snapshot, locale, onCase }: { cases: CaseRecord[]; snapshot: Snapshot; locale: Locale; onCase: (caseId: string) => void }) {
  return <section className="panel table-panel">
    <div className="panel-heading"><div><span className="orange-bar" /><h2>{t(locale, 'nav.cases')}</h2><span className="table-count">{cases.length} {t(locale, 'table.visible')}</span></div><span className="panel-note">{t(locale, 'table.identity')}</span></div>
    <div className="table-scroll"><table><thead><tr><th>{t(locale, 'table.decisionDate')}</th><th>{t(locale, 'table.regulation')}</th><th>{t(locale, 'table.authority')}</th><th>{t(locale, 'table.country')}</th><th>{t(locale, 'table.subject')}</th><th>{t(locale, 'table.legalBasis')}</th><th>{t(locale, 'table.amount')}</th><th>{t(locale, 'table.status')}</th><th /></tr></thead><tbody>{cases.map((item) => {
      const authority = snapshot.authorities.find((candidate) => candidate.id === item.authorityId)
      const entity = snapshot.entities.find((candidate) => candidate.id === item.entityId)
      const amount = getCaseAmount(item.id, snapshot)
      const regulations = caseRegulations(item, snapshot)
      return <tr key={item.id} onClick={() => onCase(item.id)} tabIndex={0} onKeyDown={(event) => event.key === 'Enter' && onCase(item.id)}>
        <td><span className="mono">{item.decisionDate ?? '—'}</span></td><td><div className="reg-tags">{regulations.map((regulation) => <span className={`reg-tag reg-${regulation.toLowerCase().replace(/ /g, '-')}`} key={regulation}>{regulation}</span>)}</div></td><td>{authorityName(snapshot, locale, authority)}</td><td><span className="country-code">{item.countryCode}</span>{countryName(locale, item.country)}</td><td><strong>{entityName(snapshot, locale, entity)}</strong><small className="table-subject">{item.product ?? recordText(snapshot, locale, 'cases', item.id, 'title', item.title)}</small></td><td><span className="basis-text">{item.legalBasisIds.map((id) => legalBasisText(snapshot, locale, snapshot.legalBases.find((basis) => basis.id === id), 'provision')).filter(Boolean).join(', ')}</span></td><td>{amount?.display ?? '—'}{amount?.allocationStatus === 'joint_unallocated' && <small className="amount-note">{t(locale, 'table.jointUnallocated')}</small>}{amount?.stage === 'effective' && <small className="amount-note">{t(locale, 'table.currentEffective')}</small>}</td><td><StatusBadge locale={locale} status={item.status} /></td><td><Icon name="arrow" size={14} className="row-arrow" /></td>
      </tr>
    })}</tbody></table>{!cases.length && <div className="empty-state"><Icon name="search" size={20} />{t(locale, 'empty.noCases')}</div>}</div>
  </section>
}
