import type { Locale, SourceStatus } from '../types'
import { t } from '../lib/i18n'

export function StatusBadge({ status, tone, locale = 'zh' }: { status: string; tone?: SourceStatus | 'default'; locale?: Locale }) {
  const resolvedTone = tone ?? status
  return <span className={`status-badge status-${resolvedTone}`}><i className="status-dot" />{t(locale, `status.${status}`)}</span>
}

export function SourceStatusBadge({ status, locale = 'zh' }: { status: SourceStatus; locale?: Locale }) {
  return <StatusBadge status={status} tone={status} locale={locale} />
}
