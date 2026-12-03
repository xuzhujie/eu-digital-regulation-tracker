import type { Locale, Snapshot } from '../types'
import { buildReviewQueue } from '../lib/reviewQueue'
import { recordText, sourceText, t } from '../lib/i18n'
import { SourceStatusBadge } from './StatusBadge'

export function ReviewQueuePanel({ snapshot, locale }: { snapshot: Snapshot; locale: Locale }) {
  const items = buildReviewQueue(snapshot)
  return <section className="panel review-queue-panel">
    <div className="panel-heading"><div><span className="orange-bar" /><h2>{t(locale, 'section.reviewQueue')}</h2></div><span className="table-count">{items.length}</span></div>
    <p className="review-queue-description">{t(locale, 'review.description')}</p>
    {items.length ? <div className="review-queue-list">{items.map((item) => {
      const source = item.sourceId ? snapshot.sources.find((candidate) => candidate.id === item.sourceId) : null
      const conflict = item.conflictId ? snapshot.conflicts.find((candidate) => candidate.id === item.conflictId) : null
      const title = conflict
        ? recordText(snapshot, locale, 'conflicts', conflict.id, 'summary', conflict.summary)
        : source ? sourceText(snapshot, locale, source.id, 'name', source.name) : item.id
      const detail = conflict
        ? recordText(snapshot, locale, 'conflicts', conflict.id, 'resolution', conflict.resolution)
        : t(locale, `review.${item.kind}`)
      return <div className={`review-queue-item review-queue-${item.severity}`} key={item.id}>
        <span className={`review-queue-marker marker-${item.kind}`} />
        <div className="review-queue-copy"><strong>{title}</strong><small>{detail}</small></div>
        {source ? <SourceStatusBadge status={source.status} locale={locale} /> : <span className="review-kind">{t(locale, `review.kind.${item.kind}`)}</span>}
      </div>
    })}</div> : <div className="review-queue-empty">{t(locale, 'review.empty')}</div>}
  </section>
}
