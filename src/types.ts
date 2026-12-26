export type SourceStatus = 'connected' | 'stale' | 'limited' | 'blocked'
export type VerificationStatus = 'verified' | 'pending' | 'conflict' | 'not_located'
export type CaseStatus = 'final' | 'appeal' | 'adjusted' | 'under_review' | 'remedy' | 'closed'
export type RecordKind = 'case' | 'procedure' | 'register' | 'timeline' | 'recall' | 'statistic'
export type AmountStage = 'initial' | 'effective'
export type AmountAllocation = 'exact' | 'joint_unallocated' | 'not_applicable'
export type Locale = 'zh' | 'en'
export interface LocalizedText {
  zh: string
  en: string
}

export interface TranslationBundle {
  records: Record<string, Record<string, Record<string, LocalizedText>>>
}

export interface Source {
  id: string
  name: string
  shortName: string
  repository: string | null
  localCheckout: string | null
  remoteHead: string | null
  checkedOutCommit: string | null
  dataEntry: string
  license: string
  updateMethod: string
  status: SourceStatus
  scope: string
  coverageClass: string
  lastSuccessfulAt: string | null
  fetchedAt: string | null
  recordCount: number
  loadedRecordCount: number
  caseCount: number
  note: string
  publicBuild: boolean
  publicDataPolicy: 'public'
}

export type SourceAuditStatus = 'verified_cases' | 'no_verified_public_case' | 'candidate_pending' | 'source_unavailable'

export interface SourceAudit {
  sourceId: string
  status: SourceAuditStatus
  checkedAt: string | null
  sourceContentHash: string | null
  entryPaths: string[]
  observed: {
    sourceRecords?: number | null
    matterCount?: number
    editorialReviewCount?: number
    candidateCaseSignals: number
    enforcementCaseFields: number
    nonEmptyEnforcementCaseFields: number
    verifiedPublishedPenaltyRecords: number
  }
  officialLinks: string[]
  note: LocalizedText
  nextAction: LocalizedText
}

export interface Authority {
  id: string
  name: string
  country: string
  countryCode: string
  role: string
  sourceIds: string[]
}

export interface Entity {
  id: string
  legalName: string
  brand?: string
  aliases: string[]
  parentId?: string
  productIds?: string[]
}

export interface LegalBasis {
  id: string
  label: string
  family: string
  provision: string
  jurisdiction: string
  sourceUrl: string
  note?: string
}

export interface Amount {
  currency: string
  minorUnits: number | null
  display: string | null
  stage: AmountStage
  countable: boolean
  allocationStatus: AmountAllocation
  label: string
}

export interface Evidence {
  id: string
  title: string
  publisher: string
  url: string
  publishedDate?: string
  pageOrParagraph?: string
  excerpt: string
  verifiedAt: string
  status: VerificationStatus
}

export interface CaseRecord {
  id: string
  recordKind: 'case'
  sourceIds: string[]
  authorityId: string
  country: string
  countryCode: string
  entityId: string
  title: string
  officialReference: string | null
  rawRecordId: string
  rawPath: string
  status: CaseStatus
  legalBasisIds: string[]
  decisionDate: string | null
  publicationDate: string | null
  verifiedAt: string
  summary: string
  product?: string
  initialAmountIds: string[]
  eventIds: string[]
  evidenceIds: string[]
  linkedCaseIds?: string[]
  announcementGroup?: string
  identityNote: string
}

export interface ProcedureRecord {
  id: string
  recordKind: Exclude<RecordKind, 'case' | 'recall'>
  sourceIds: string[]
  authorityId: string
  country: string
  countryCode: string
  entityId?: string
  title: string
  officialReference: string | null
  rawRecordId: string
  rawPath: string
  status: string
  legalBasisIds: string[]
  eventIds: string[]
  evidenceIds: string[]
  decisionDate?: string
  verifiedAt: string
  summary: string
}

export interface Decision {
  id: string
  caseId?: string
  procedureId?: string
  kind: 'decision' | 'appeal' | 'court' | 'remedy'
  date: string
  label: string
  amountIds: string[]
  evidenceIds: string[]
}

export interface Penalty {
  id: string
  caseId: string
  amount: Amount
  decisionDate: string
  currentStatus: CaseStatus
  sourceIds: string[]
}

export type LegalStage = 'signed' | 'published' | 'entry_into_force' | 'application'

export interface Event {
  id: string
  caseId?: string
  procedureId?: string
  date: string
  label: string
  kind: 'procedure' | 'decision' | 'appeal' | 'remedy' | 'recall' | 'review' | 'register'
  legalStage?: LegalStage
  description: string
  evidenceIds: string[]
}

export interface Remedy {
  id: string
  caseId: string
  label: string
  status: string
  date: string
  evidenceIds: string[]
}

export interface Recall {
  id: string
  sourceId: string
  country: string
  countryCode: string
  product: string
  category: string
  riskType: string
  measure: 'risk_alert' | 'recall' | 'takedown'
  date: string
  officialUrl: string
  verifiedAt: string
}

export interface Conflict {
  id: string
  kind: 'amount' | 'identity' | 'structure'
  sourceIds: string[]
  caseIds: string[]
  summary: string
  resolution: string
  status: 'open' | 'resolved'
  evidenceIds: string[]
}

export interface CoverageGap {
  id: string
  topic: string
  status: '已有覆盖' | '确认缺口' | '有监管依据但暂无核实案件' | '暂不纳入' | '来源滞后'
  scope: string
  searchRange: string
  officialUrl: string
  note: string
  priority: 'P1' | 'P2' | 'P3'
}

export interface SnapshotMeta {
  snapshotId: string
  generatedAt: string
  dataAsOf: string
  coverageCountries: number
  coverageStartYear: number
  importStatus: 'success' | 'partial' | 'failed'
  snapshotHash: string
  previousSnapshotId?: string
}

export interface Snapshot {
  meta: SnapshotMeta
  translations: TranslationBundle
  sources: Source[]
  authorities: Authority[]
  entities: Entity[]
  legalBases: LegalBasis[]
  cases: CaseRecord[]
  procedures: ProcedureRecord[]
  decisions: Decision[]
  penalties: Penalty[]
  events: Event[]
  remedies: Remedy[]
  recalls: Recall[]
  evidence: Evidence[]
  conflicts: Conflict[]
  coverageGaps: CoverageGap[]
  sourceAudits: SourceAudit[]
}

export interface FilterState {
  language: Locale
  source: string
  regulation: string
  authority: string
  country: string
  subject: string
  status: string
  year: string
  query: string
  view: 'all' | 'cases' | 'events' | 'recalls' | 'coverage'
  caseId: string
  procedureId?: string
  phase?: string
}

export interface FilteredView {
  cases: CaseRecord[]
  procedures: ProcedureRecord[]
  decisions: Decision[]
  penalties: Penalty[]
  events: Event[]
  remedies: Remedy[]
  recalls: Recall[]
}

export interface Metrics {
  cases: number
  events: number
  finesDecided: number
  finesCurrency: string
  remediesRecalls: number
  sourceCount: number
}
