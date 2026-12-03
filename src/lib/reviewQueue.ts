import type { Snapshot } from '../types'

export type ReviewQueueKind = 'conflict' | 'stale' | 'limited' | 'blocked'

export interface ReviewQueueItem {
  id: string
  kind: ReviewQueueKind
  severity: 'high' | 'medium'
  sourceId?: string
  conflictId?: string
}

export function buildReviewQueue(snapshot: Snapshot): ReviewQueueItem[] {
  const conflicts = snapshot.conflicts
    .filter((item) => item.status === 'open')
    .map((item) => ({ id: item.id, kind: 'conflict' as const, severity: 'high' as const, conflictId: item.id, sourceId: item.sourceIds[0] }))
  const sourceItems = snapshot.sources
    .filter((source) => ['stale', 'limited', 'blocked'].includes(source.status))
    .map((source) => ({
      id: `source:${source.id}`,
      kind: source.status as Exclude<ReviewQueueKind, 'conflict'>,
      severity: source.status === 'limited' ? 'medium' as const : 'high' as const,
      sourceId: source.id,
    }))
  const priority: Record<ReviewQueueKind, number> = { conflict: 0, blocked: 1, stale: 2, limited: 3 }
  return [...conflicts, ...sourceItems].sort((a, b) => priority[a.kind] - priority[b.kind])
}
