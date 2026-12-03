import type { Locale, Metrics } from '../types'
import { formatMoney } from '../lib/analytics'
import { Icon } from './Icon'
import { t } from '../lib/i18n'

const cardMeta = [
  { key: 'cases', label: 'metric.cases', helper: 'metric.caseHelper', icon: 'cases' as const, tone: 'orange' },
  { key: 'events', label: 'metric.events', helper: 'metric.eventHelper', icon: 'events' as const, tone: 'blue' },
  { key: 'finesDecided', label: 'metric.fines', helper: 'metric.fineHelper', icon: 'fine' as const, tone: 'amber' },
  { key: 'remediesRecalls', label: 'metric.remedies', helper: 'metric.remedyHelper', icon: 'shield' as const, tone: 'green' },
]

export function MetricCards({ metrics, onSelect, locale }: { metrics: Metrics; onSelect: (key: string) => void; locale: Locale }) {
  return <div className="metrics-grid">{cardMeta.map((card) => {
    const noKnownFine = card.key === 'finesDecided' && metrics.finesDecided === 0
    const value = card.key === 'finesDecided' ? (noKnownFine ? '—' : formatMoney(metrics.finesDecided, metrics.finesCurrency)) : metrics[card.key as keyof Metrics]
    return <button key={card.key} className={`metric-card metric-${card.tone}`} onClick={() => onSelect(card.key)}>
      <div className="metric-top"><span className="metric-icon"><Icon name={card.icon} size={18} /></span><span className="metric-arrow"><Icon name="arrow" size={15} /></span></div>
      <span className="metric-label">{t(locale, card.label)}</span>
      <strong className="metric-value">{value}</strong>
      <span className="metric-helper">{t(locale, noKnownFine ? 'metric.noKnownFine' : card.helper)}</span>
    </button>
  })}</div>
}
