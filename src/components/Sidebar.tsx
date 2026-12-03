import type { Locale, Source, SourceStatus, Snapshot } from '../types'
import { Icon } from './Icon'
import { sourceText, t } from '../lib/i18n'

const statusOrder: SourceStatus[] = ['connected', 'stale', 'limited', 'blocked']

export function Sidebar({ sources, snapshot, locale, activeSource, onSourceClick, onCoverage }: { sources: Source[]; snapshot: Snapshot; locale: Locale; activeSource: string; onSourceClick: (source: Source) => void; onCoverage: () => void }) {
  const statusCount = statusOrder.map((status) => ({ status, count: sources.filter((source) => source.status === status).length })).filter((item) => item.count)
  return <aside className="sidebar">
      <div className="brand-lockup">
      <div className="brand-mark"><Icon name="layers" size={18} /></div>
      <div><strong>{t(locale, 'app.brand')}</strong><span>{t(locale, 'app.brandSub')}</span></div>
    </div>
    <div className="sidebar-rule" />
    <div className="sidebar-heading"><span>{t(locale, 'section.sourceHealth')}</span><span className="source-count">{sources.length}</span></div>
    <div className="source-list">
      {sources.map((source) => <button key={source.id} className={`source-row ${activeSource === source.id ? 'source-active' : ''}`} onClick={() => onSourceClick(source)}>
        <span className={`source-icon source-icon-${source.status}`}><Icon name="database" size={16} /></span>
        <span className="source-copy"><strong>{sourceText(snapshot, locale, source.id, 'name', source.name)}</strong><small>{sourceText(snapshot, locale, source.id, 'scope', source.scope)}</small></span>
        <span className="source-status-dot" data-status={source.status} aria-label={source.status} />
      </button>)}
    </div>
    <div className="sidebar-footer">
      <div className="status-summary">{statusCount.map((item) => <div key={item.status}><span className={`tiny-dot dot-${item.status}`} />{item.count} {t(locale, `status.${item.status}`)}</div>)}</div>
      <button className="sidebar-link" onClick={onCoverage}><Icon name="grid" size={15} />{t(locale, 'nav.coverage')} <Icon name="arrow" size={14} /></button>
      <div className="sidebar-meta"><span>{t(locale, 'app.snapshot')} / {snapshot.meta.dataAsOf}</span><span>{t(locale, 'app.readOnly')}</span></div>
    </div>
  </aside>
}
