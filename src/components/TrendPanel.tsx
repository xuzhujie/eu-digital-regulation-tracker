import type { Event, Locale, Snapshot } from '../types'
import { buildTrendSeries } from '../lib/analytics'
import { Icon } from './Icon'
import { t } from '../lib/i18n'

const TREND_SEGMENTS = [
  { key: 'procedures', color: 'trend-bar-procedures', label: 'trend.procedures' },
  { key: 'decisions', color: 'trend-bar-decisions', label: 'trend.decisions' },
  { key: 'followUps', color: 'trend-bar-followups', label: 'trend.followUps' },
  { key: 'other', color: 'trend-bar-other', label: 'trend.other' },
] as const

export function TrendPanel({ events, snapshot, locale }: { events: Event[]; snapshot: Snapshot; locale: Locale }) {
  const endYear = Number(snapshot.meta.dataAsOf.slice(0, 4))
  const series = buildTrendSeries(events, undefined, endYear)
  const maxTotal = Math.max(...series.map((bucket) => bucket.total), 1)
  const chart = { width: 440, height: 214, left: 30, right: 10, top: 24, bottom: 35 }
  const baseY = chart.height - chart.bottom
  const plotHeight = baseY - chart.top
  const plotWidth = chart.width - chart.left - chart.right
  const step = plotWidth / Math.max(series.length - 1, 1)
  const barWidth = Math.max(10, Math.min(30, step * 0.48))
  const peak = [...series].sort((a, b) => b.total - a.total || b.year.localeCompare(a.year))[0]
  const latest = [...events].sort((a, b) => b.date.localeCompare(a.date))[0]
  const totals = TREND_SEGMENTS.map((segment) => ({ ...segment, value: series.reduce((sum, bucket) => sum + bucket[segment.key], 0) }))
  const gridValues = [...new Set([0, Math.ceil(maxTotal / 2), maxTotal])]

  return <section className="panel trend-panel">
    <div className="panel-heading"><div><span className="orange-bar" /><h2>{t(locale, 'section.trend')}</h2></div><span className="panel-note">{snapshot.meta.dataAsOf} {t(locale, 'app.snapshot').toLowerCase()}</span></div>
    <div className="trend-chart-shell">
      <svg viewBox={`0 0 ${chart.width} ${chart.height}`} role="img" aria-label={t(locale, 'section.trend')}>
        {gridValues.map((value) => {
          const y = baseY - (value / maxTotal) * plotHeight
          return <g key={value}><line x1={chart.left} x2={chart.width - chart.right} y1={y} y2={y} className="chart-grid" /><text x={chart.left - 7} y={y + 3} textAnchor="end" className="trend-axis-label">{value}</text></g>
        })}
        {series.map((bucket, index) => {
          const x = chart.left + index * step
          let cursor = baseY
          return <g key={bucket.year}>
            {totals.map((segment) => {
              const value = bucket[segment.key]
              const height = (value / maxTotal) * plotHeight
              const y = cursor - height
              cursor = y
              return value ? <rect key={segment.key} x={x - barWidth / 2} y={y} width={barWidth} height={Math.max(height, 1)} rx="2" className={segment.color}><title>{`${bucket.year} · ${t(locale, segment.label)}: ${value}`}</title></rect> : null
            })}
            {bucket.total > 0 && <text x={x} y={cursor - 6} textAnchor="middle" className="trend-total-label">{bucket.total}</text>}
            <text x={x} y={baseY + 22} textAnchor="middle" className="chart-label">{bucket.year}</text>
            <title>{`${bucket.year}: ${bucket.total} ${t(locale, 'trend.events')}`}</title>
          </g>
        })}
      </svg>
    </div>
    <div className="trend-legend">{totals.map((segment) => <span key={segment.key}><i className={`legend-dot ${segment.color}`} />{t(locale, segment.label)} <strong>{segment.value}</strong></span>)}</div>
    <div className="trend-summary">
      <div><span>{t(locale, 'trend.peak')}</span><strong>{peak.total ? `${peak.year} · ${peak.total}` : '—'}</strong></div>
      <div><span>{t(locale, 'trend.latest')}</span><strong>{latest?.date ?? '—'}</strong><small>{latest?.label ?? t(locale, 'trend.none')}</small></div>
    </div>
    <div className="trend-footer"><span><i className="legend-dot trend-bar-decisions" />{events.length} {t(locale, 'trend.events')}</span><span><Icon name="clock" size={13} />{snapshot.meta.dataAsOf} {t(locale, 'app.snapshot').toLowerCase()}</span></div>
  </section>
}
