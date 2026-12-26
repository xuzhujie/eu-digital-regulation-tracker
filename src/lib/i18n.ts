import type { Authority, Entity, LegalBasis, Locale, Snapshot } from '../types'

export const UI = {
  'app.brand': { zh: 'EU Digital Regulation', en: 'EU Digital Regulation' },
  'app.brandSub': { zh: '欧盟数字监管总库', en: 'EU digital regulation observatory' },
  'app.title': { zh: 'EU Digital Regulation Tracker', en: 'EU Digital Regulation Tracker' },
  'app.subtitle': { zh: '统一监管执法看板', en: 'Unified regulatory enforcement board' },
  'app.evidenceFirst': { zh: '证据优先公开快照', en: 'evidence-first public snapshot' },
  'app.readOnly': { zh: '只读工作区', en: 'Read-only workspace' },
  'app.sources': { zh: '个来源', en: 'sources' },
  'app.countries': { zh: 'EU/EEA 国家', en: 'EU/EEA countries' },
  'app.dataWindow': { zh: '数据窗口', en: 'data window' },
  'app.snapshot': { zh: '快照', en: 'Snapshot' },
  'app.lastSuccessful': { zh: '最近成功更新', en: 'last successful update' },
  'app.selected': { zh: '已选择', en: 'selected' },
  'app.loading': { zh: '正在读取已核验快照', en: 'Loading verified snapshot' },
  'app.loadingSub': { zh: '读取统一来源快照…', en: 'Reading the unified source snapshot…' },
  'app.unavailable': { zh: '快照不可用', en: 'Snapshot unavailable' },
  'app.runImport': { zh: '请运行 npm run pilot:import', en: 'Run npm run pilot:import' },
  'action.share': { zh: '分享视图', en: 'Share view' },
  'action.copied': { zh: '链接已复制', en: 'Copied link' },
  'action.copyUnavailable': { zh: '无法复制', en: 'Copy unavailable' },
  'action.export': { zh: '导出 JSON', en: 'Export JSON' },
  'action.viewAll': { zh: '查看全部', en: 'View all' },
  'action.viewList': { zh: '查看列表', en: 'View list' },
  'action.back': { zh: '返回看板', en: 'Back to board' },
  'action.reset': { zh: '重置', en: 'Reset' },
  'language.switch': { zh: 'EN', en: '中文' },
  'language.translation': { zh: '中文译文', en: 'English rendering' },
  'language.original': { zh: '原文链接', en: 'Original source' },
  'theme.toLight': { zh: '浅色', en: 'Light' },
  'theme.toDark': { zh: '深色', en: 'Dark' },
  'nav.overview': { zh: '总览', en: 'Overview' },
  'nav.cases': { zh: '案件', en: 'Cases' },
  'nav.events': { zh: '事件', en: 'Events' },
  'nav.coverage': { zh: '覆盖与质量', en: 'Coverage & quality' },
  'filter.title': { zh: '筛选', en: 'Filters' },
  'filter.allSources': { zh: '全部来源', en: 'All sources' },
  'filter.active': { zh: '项生效', en: 'active' },
  'filter.searchLabel': { zh: '搜索', en: 'Search' },
  'filter.searchPlaceholder': { zh: '公司别名、官方案号、法规条款', en: 'Company alias, official reference or legal provision' },
  'filter.regulation': { zh: '法规', en: 'Regulation' },
  'filter.authority': { zh: '机构', en: 'Authority' },
  'filter.country': { zh: '国家', en: 'Country' },
  'filter.subject': { zh: '主体', en: 'Subject' },
  'filter.status': { zh: '状态', en: 'Status' },
  'filter.year': { zh: '年份', en: 'Year' },
  'filter.yearNote': { zh: '案件及罚款按案件决定年份；活动、整改及召回按发生年份。', en: 'Cases and fines use the case decision year; activity, remedies and recalls use the year they occurred.' },
  'filter.all': { zh: '全部', en: 'All' },
  'filter.allRegulations': { zh: '全部法规', en: 'All regulations' },
  'filter.allAuthorities': { zh: '全部机构', en: 'All authorities' },
  'filter.allCountries': { zh: '全部国家', en: 'All countries' },
  'filter.allSubjects': { zh: '全部主体', en: 'All subjects' },
  'filter.allStatuses': { zh: '全部状态', en: 'All statuses' },
  'filter.allYears': { zh: '全部年份', en: 'All years' },
  'metric.cases': { zh: '案件', en: 'Cases' },
  'metric.events': { zh: '程序事件', en: 'Procedural events' },
  'metric.fines': { zh: '已作出罚款', en: 'Fines decided' },
  'metric.remedies': { zh: '整改与召回', en: 'Remedies & recalls' },
  'metric.caseHelper': { zh: '机构 + 官方案号', en: 'authority + official reference' },
  'metric.eventHelper': { zh: '决定 / 程序 / 规则动态 / 后续动作', en: 'decisions / procedures / regulatory milestones / follow-up' },
  'metric.fineHelper': { zh: '已知有效金额', en: 'effective amount where known' },
  'metric.noKnownFine': { zh: '当前筛选暂无可核验金额', en: 'no verified fine amount in this filter' },
  'metric.remedyHelper': { zh: '整改 + GPSR / Safety Gate', en: 'remedies + GPSR / Safety Gate' },
  'section.overview': { zh: '执法总览 / 当前筛选', en: 'Enforcement overview / filtered view' },
  'section.recent': { zh: '近期执法进展', en: 'Recent enforcement' },
  'section.trend': { zh: '执法趋势 / 事件构成', en: 'Enforcement trend / event mix' },
  'section.procedural': { zh: '程序时间线 / 近期进展', en: 'Procedural timeline / recent progress' },
  'section.dataQuality': { zh: '数据质量 / 数据入口', en: 'Data quality / data feeds' },
  'section.coverage': { zh: '数据入口健康度', en: 'Data source health' },
  'section.attention': { zh: '需要关注', en: 'Needs attention' },
  'section.reviewQueue': { zh: '核验队列', en: 'review queue' },
  'section.qualityLedger': { zh: '数据质量台账', en: 'Data quality ledger' },
  'section.coverageGap': { zh: '覆盖差距审查', en: 'Coverage gap review' },
  'section.sourceHealth': { zh: '数据入口健康度', en: 'Data-feed health' },
  'section.promotionGate': { zh: '案件入库闸门', en: 'Case promotion gate' },
  'section.officialLinks': { zh: '官方链接 / 检索范围', en: 'official links / search range' },
  'table.visible': { zh: '项可见', en: 'visible' },
  'table.identity': { zh: '身份：机构 + 官方案号', en: 'identity: authority + official reference' },
  'table.decisionDate': { zh: '决定日', en: 'Decision date' },
  'table.regulation': { zh: '法规', en: 'Regulation' },
  'table.authority': { zh: '机构', en: 'Authority' },
  'table.country': { zh: '国家', en: 'Country' },
  'table.subject': { zh: '主体', en: 'Subject' },
  'table.legalBasis': { zh: '法律依据', en: 'Legal basis' },
  'table.amount': { zh: '金额', en: 'Amount' },
  'table.status': { zh: '状态', en: 'Status' },
  'table.jointUnallocated': { zh: '联合未分摊', en: 'Joint · unallocated' },
  'table.currentEffective': { zh: '当前有效', en: 'Current effective' },
  'drawer.caseDetail': { zh: '案件详情', en: 'Case detail' },
  'drawer.procedureDetail': { zh: '程序详情', en: 'Procedure detail' },
  'drawer.close': { zh: '关闭案件', en: 'Close case' },
  'drawer.officialReference': { zh: '官方案号', en: 'Official reference' },
  'drawer.authority': { zh: '监管机构', en: 'Authority' },
  'drawer.decisionDate': { zh: '决定日', en: 'Decision date' },
  'drawer.verified': { zh: '核验日', en: 'Verified' },
  'drawer.status': { zh: '状态', en: 'Status' },
  'drawer.currentAmount': { zh: '当前有效金额', en: 'Current effective amount' },
  'drawer.noFineRecorded': { zh: '当前记录没有罚款决定', en: 'No fine decision recorded for this matter' },
  'drawer.courtAppeal': { zh: '法院 / 申诉阶段', en: 'Court / appeal stage' },
  'drawer.jointAmount': { zh: '联合金额 · 未按法规分摊', en: 'Joint amount · not allocated by regime' },
  'drawer.initialAmount': { zh: '初始决定金额', en: 'Initial decision amount' },
  'drawer.summary': { zh: '摘要', en: 'Summary' },
  'drawer.legalBasis': { zh: '法律依据', en: 'Legal basis' },
  'drawer.timeline': { zh: '时间线', en: 'Timeline' },
  'drawer.officialEvidence': { zh: '官方证据', en: 'Official evidence' },
  'drawer.raw': { zh: '原始路径', en: 'raw path' },
  'drawer.source': { zh: '来源', en: 'source' },
  'empty.noCases': { zh: '没有匹配案件。尝试清除筛选或搜索另一个案号。', en: 'No matching cases. Clear a filter or search another reference.' },
  'empty.noActivity': { zh: '当前筛选没有程序事件。', en: 'No activity matches the current filters.' },
  'trend.filteredEvents': { zh: '筛选后的程序事件', en: 'Filtered procedural events' },
  'trend.total': { zh: '总计', en: 'total' },
  'trend.procedures': { zh: '调查 / 程序', en: 'Investigations / procedures' },
  'trend.decisions': { zh: '决定 / 申诉', en: 'Decisions / appeals' },
  'trend.followUps': { zh: '整改 / 召回', en: 'Remedies / recalls' },
  'trend.other': { zh: '登记 / 复核', en: 'Registers / reviews' },
  'trend.peak': { zh: '峰值年份', en: 'Peak year' },
  'trend.latest': { zh: '最新事件', en: 'Latest event' },
  'trend.events': { zh: '事件', en: 'events' },
  'trend.none': { zh: '当前筛选没有程序事件', en: 'No procedural events in the current filter' },
  'coverage.connected': { zh: '已接入', en: 'Connected' },
  'coverage.stale': { zh: '来源滞后', en: 'Stale' },
  'coverage.limited': { zh: '覆盖有限', en: 'Limited' },
  'coverage.blocked': { zh: '未接入', en: 'Blocked' },
  'coverage.sources': { zh: '来源', en: 'sources' },
  'coverage.regulations': { zh: '法规', en: 'Regulations' },
  'coverage.countries': { zh: '国家', en: 'Countries' },
  'coverage.startYear': { zh: '起始年份', en: 'Start year' },
  'coverage.openConflicts': { zh: '开放冲突', en: 'Open conflicts' },
  'coverage.definition': { zh: '衡量本隔离试点 3 个数据入口的可用性、时效与核验状态；不等于欧盟执法案件覆盖率。', en: 'Measures availability, freshness and verification status of the 3 pilot feeds; it is not the share of all EU enforcement cases.' },
  'coverage.connectedDetail': { zh: '快照可读且已通过校验', en: 'Snapshot readable and validated' },
  'coverage.staleDetail': { zh: '同步失败，保留上次成功快照', en: 'Sync failed; last good snapshot retained' },
  'coverage.limitedDetail': { zh: '有监管入口，但案件公开覆盖有限', en: 'Regulatory entry exists; public case coverage is limited' },
  'coverage.blockedDetail': { zh: '当前不可公开构建或尚未接入', en: 'Not available to the public build or not connected' },
  'audit.description': { zh: '结构核验，不等于案件总数', en: 'Structural audit, not a case count' },
  'audit.noVerifiedCase': { zh: '未发现核实个案', en: 'No verified public case' },
  'audit.candidatePending': { zh: '候选待核验', en: 'Candidate pending review' },
  'audit.unavailable': { zh: '源不可读', en: 'Source unavailable' },
  'audit.verifiedCases': { zh: '已有核实个案', en: 'Verified cases present' },
  'audit.aiObserved': { zh: '{records} 条源刷新记录 · {signals} 个案件候选信号', en: '{records} source-refresh records · {signals} case signals' },
  'audit.dataObserved': { zh: '{fields} 个案件字段 · {nonEmpty} 个非空', en: '{fields} case fields · {nonEmpty} non-empty' },
  'audit.checked': { zh: '核验', en: 'checked' },
  'audit.nextAction': { zh: '下一步', en: 'Next' },
  'audit.officialLink': { zh: '官方依据', en: 'Official basis' },
  'coverage.publicRedacts': { zh: '公开视图隐藏内部备注', en: 'public view redacts internal notes' },
  'quality.curated': { zh: '已载入统一 MVP 的精选记录', en: 'curated records loaded into the unified MVP' },
  'quality.available': { zh: '来源可用记录', en: 'Source rows available' },
  'quality.loaded': { zh: '已载入 / 已复核', en: 'Loaded / reviewed' },
  'quality.limitedStale': { zh: '有限 / 滞后', en: 'Limited / stale' },
  'quality.connectedNote': { zh: '已接入：来源快照可用且已校验。', en: 'Connected: source snapshot available and validated.' },
  'quality.staleNote': { zh: '来源滞后：上次已校验快照仍可读。', en: 'Stale: previous validated snapshot remains readable.' },
  'quality.limitedNote': { zh: '覆盖有限：有监管依据，但未核实公开案件。', en: 'Limited: regulatory basis exists, public case not verified.' },
  'quality.conflictNote': { zh: '冲突回到来源证据，不静默覆盖。', en: 'Conflicts return to source evidence; no silent overwrite.' },
  'review.description': { zh: '按优先级汇总需要人工复核的冲突、来源滞后和覆盖有限项。', en: 'Prioritized review items for conflicts, stale feeds and limited public coverage.' },
  'review.empty': { zh: '当前没有开放核验项。', en: 'There are no open review items.' },
  'review.conflict': { zh: '来源记录存在冲突，需回到原始证据。', en: 'Source records conflict; return to the original evidence.' },
  'review.stale': { zh: '同步失败，继续使用上次成功快照。', en: 'Sync failed; the last successful snapshot remains in use.' },
  'review.limited': { zh: '有监管入口，但公开逐案覆盖有限。', en: 'A regulatory entry exists, but public case coverage is limited.' },
  'review.blocked': { zh: '来源当前不可进入公开构建。', en: 'The source is currently unavailable to the public build.' },
  'review.kind.conflict': { zh: '冲突', en: 'Conflict' },
  'review.kind.stale': { zh: '来源滞后', en: 'Stale' },
  'review.kind.limited': { zh: '覆盖有限', en: 'Limited' },
  'review.kind.blocked': { zh: '未接入', en: 'Blocked' },
  'gap.officialSource': { zh: '官方来源', en: 'Official source' },
  'status.connected': { zh: '已接入', en: 'Connected' },
  'status.stale': { zh: '来源滞后', en: 'Source stale' },
  'status.limited': { zh: '覆盖有限', en: 'Limited coverage' },
  'status.blocked': { zh: '未接入', en: 'Not connected' },
  'status.final': { zh: '已作出决定', en: 'Decision issued' },
  'status.appeal': { zh: '申诉中', en: 'Appeal' },
  'status.adjusted': { zh: '已调整', en: 'Adjusted' },
  'status.under_review': { zh: '程序进行中', en: 'Under review' },
  'status.remedy': { zh: '整改跟进', en: 'Remedy follow-up' },
  'status.closed': { zh: '已结案', en: 'Closed' },
  'status.reasoned_opinion': { zh: '理由意见', en: 'Reasoned opinion' },
  'status.implementation': { zh: '实施路径', en: 'Implementation' },
  'status.partially_in_force': { zh: '部分条款已生效', en: 'Partly in force' },
  'status.application_scheduled': { zh: '未来适用日已定', en: 'Scheduled application' },
  'filter.legalPhase': { zh: '法规时间节点', en: 'Legislative milestone' },
  'filter.allLegalPhases': { zh: '全部法规节点', en: 'All milestones' },
  'phase.signed': { zh: '签署', en: 'Signed' },
  'phase.published': { zh: '刊登', en: 'Published' },
  'phase.entry_into_force': { zh: '生效', en: 'Entry into force' },
  'phase.application': { zh: '适用', en: 'Application' },
  'status.in_force': { zh: '已生效', en: 'In force' },
  'status.published': { zh: '已公布', en: 'Published' },
  'status.regulatory_milestone': { zh: '监管规则节点', en: 'Regulatory milestone' },
  'status.aggregate_statistic': { zh: '汇总统计', en: 'Aggregate statistic' },
  'status.register_entry': { zh: '登记/回执', en: 'Register / acknowledgment' },
  'status.monitoring': { zh: '监管观察', en: 'Monitoring' },
  'status.not_public_case': { zh: '未发现公开案件', en: 'No public case found' },
  'measure.risk_alert': { zh: '风险通报', en: 'Risk alert' },
  'measure.recall': { zh: '召回', en: 'Recall' },
  'measure.takedown': { zh: '下架 / 禁售', en: 'Takedown / ban' },
} as const

export function t(locale: Locale, key: keyof typeof UI | string, vars: Record<string, string | number> = {}) {
  const value = UI[key as keyof typeof UI]?.[locale] ?? UI[key as keyof typeof UI]?.en ?? key
  return Object.entries(vars).reduce((result, [name, replacement]) => result.replace(new RegExp(`\\{${name}\\}`, 'g'), String(replacement)), String(value))
}

export function recordText(snapshot: Snapshot, locale: Locale, collection: string, id: string | undefined, field: string, fallback = '') {
  if (!id) return fallback
  const localized = snapshot.translations?.records?.[collection]?.[id]?.[field]
  return localized?.[locale] ?? localized?.en ?? fallback
}

export function authorityName(snapshot: Snapshot, locale: Locale, authority: Authority | undefined) {
  if (!authority) return '—'
  return recordText(snapshot, locale, 'authorities', authority.id, 'name', authority.name)
}

export function authorityRole(snapshot: Snapshot, locale: Locale, authority: Authority | undefined) {
  if (!authority) return ''
  return recordText(snapshot, locale, 'authorities', authority.id, 'role', authority.role)
}

export function entityName(snapshot: Snapshot, locale: Locale, entity: Entity | undefined, preferBrand = true) {
  if (!entity) return '—'
  const brand = recordText(snapshot, locale, 'entities', entity.id, 'brand', entity.brand ?? '')
  const legalName = recordText(snapshot, locale, 'entities', entity.id, 'legalName', entity.legalName)
  return preferBrand ? brand || legalName : legalName || brand
}

export function legalBasisText(snapshot: Snapshot, locale: Locale, basis: LegalBasis | undefined, field: 'label' | 'family' | 'provision' | 'jurisdiction') {
  if (!basis) return '—'
  return recordText(snapshot, locale, 'legalBases', basis.id, field, basis[field])
}

export function sourceText(snapshot: Snapshot, locale: Locale, sourceId: string, field: 'name' | 'scope' | 'coverageClass' | 'note', fallback: string) {
  return recordText(snapshot, locale, 'sources', sourceId, field, fallback)
}

export function countryName(locale: Locale, country: string) {
  const labels: Record<string, { zh: string; en: string }> = {
    EU: { zh: '欧盟', en: 'EU' },
    France: { zh: '法国', en: 'France' },
    Germany: { zh: '德国', en: 'Germany' },
    Netherlands: { zh: '荷兰', en: 'Netherlands' },
    Italy: { zh: '意大利', en: 'Italy' },
  }
  return labels[country]?.[locale] ?? country
}

export function coverageStatusKey(status: string) {
  if (status === '已有覆盖') return 'status.connected'
  if (status === '来源滞后') return 'status.stale'
  if (status === '暂不纳入') return 'status.limited'
  return 'status.limited'
}
