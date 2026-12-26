# 首版公开发布门禁

日期：2026-12-03

## 本地命令

```bash
npm ci
npm run pilot:import
npm run pilot:import
npm run pilot:check
VITE_BASE_PATH=/eu-digital-regulation-tracker/ npm run build
```

首轮导入应包含基线 X、AI Act / DSA 官方事件和一次 AliExpress 回放；第二轮应为 `added 0 / modified 0 / removed 0`。检查脚本还验证看板筛选与 JSON 下载各出现一次 AliExpress 决定和罚款，RFI 不进入案件或罚款，Article 39 同时保留旧截止日与当前截止日。

## 公开边界

公开树只含 `src/`、`scripts/`、`pilot-data/`、配置和文档。没有本地上游 checkout、第三方未核授权数据、私有表、派生缓存、运行快照、构建产物、凭证或旧站工作流。`public/data/current-snapshot.json` 和 `dist/` 由构建生成并被 `.gitignore` 排除。

## Pages 运行方式

Pages workflow 仅负责构建和发布静态产物，使用新仓库 base path
`/eu-digital-regulation-tracker/`。没有定时触发器，没有源数据自动刷新，也不复制旧站的 `dist` 或工作流。

## 未覆盖范围

本次只发布 AI Act + DSA 最小版。其余来源、跨来源冲突、完整回滚队列和最终 11 源验收仍需后续逐项完成；它们不会被本次构建伪装成已接入。

## DMA 隔离分支门禁

`codex/dma-official-evidence` 在不改变 `main` 的前提下增加 DMA 三条官源决定：Search
DMA.100193 (€460m)、Play DMA.100075 (€430m) 和独立的 DMA.100209 规格决定（无罚款）。
Alphabet + DMA 筛选必须得到 2 个执法案件、1 条监管动态、2 笔处罚、€890m；实施节点只能是原案事件。
第二次导入必须为零增量，AI Act、DSA、AliExpress 的筛选与导出回归必须继续通过。

口径复核后，DMA.100193 / DMA.100075 计为 2 个执法案件；DMA.100209 保留为 1 条监管动态/程序记录。三条官方记录都必须出现在统一快照和筛选导出中，但 DMA.100209 不进入“案件”数字，也不产生罚款。

## Regulatory milestones and non-enforcement statistics

The reviewed public AI Act QMS record `ai-act-qms-harmonised-standard-2026-2274` is a
regulatory timeline, not a company enforcement case. [Implementing Decision (EU)
2026/2274](https://eur-lex.europa.eu/eli/dec_impl/2026/2274/oj/eng) was adopted on
2026-10-12 and published/entered into force on 2026-10-14 (Articles 1–2 and Annex).
The [Commission's explanation](https://digital-strategy.ec.europa.eu/en/library/first-harmonised-standard-supporting-ai-act-published-official-journal)
is dated 2026-10-19 and limits the conformity presumption to Article 17 QMS
requirements covered by EN 18286:2026. No standard text is redistributed and no
general high-risk AI applicability date is inferred.

The public import fails closed on case/procedure identity collisions, non-case
penalties, or timeline/statistic/register events masquerading as investigations or
decisions. Synthetic regression checks run both the import-check and UI analytics:
a cumulative 28-investigation aggregate is not 28 fines; an AI Act complaint
reference number is an acknowledgment, not formal proceedings; initial and
adjusted penalties are not summed; a case tagged under two laws remains one
case. Those synthetic examples never enter the public snapshot. The Events view
displays all reviewed events, while the overview remains a six-item preview.

The candidate adds one procedure with two dated regulatory milestones; existing
case, decision, fine, remedy and recall layers must be identical to the prior
public snapshot. Run `npm run pilot:import` twice, `npm run pilot:check`,
`VITE_BASE_PATH=/eu-digital-regulation-tracker/ npm run build`, then
`VITE_BASE_PATH=/eu-digital-regulation-tracker/ node scripts/public-artifact-check.mjs`
and `node --test scripts/public-artifact-check.test.mjs` on Node 24 before release.

## Reviewed single-point DSA intake (26 December 2026)
The input fixture `pilot-data/reviewed-dsa-intake-2026-12-26.json` contains only
a selected stable-ID/date/kind/URL crosswalk from the public DSA single-point
repository at `be1599dfa5ac98b5de252925d1b4aafdcc9ab9d9`, plus independently
verified official facts and newly authored summaries. No raw registry,
review log, owner/internal control content or private workbooks are in the
build; no upstream licence to copy its narrative is assumed. The DMA public
snapshot `f848343e942efd0f48960ee45a4c1900049b7d2d` had two July press-feed items
about the already-imported Google decisions, so no speculative DMA increment.

For independent intake verification only, run
`node scripts/verify-reviewed-dsa-upstream.mjs REGISTRY_JSON UPDATES_JSON`
against the exact public pinned upstream files. Their SHA256, selected IDs,
dates, kinds, URLs and recorded correction must match. A changed upstream file
requires fresh editorial review; no source fetch or candidate auto-publication
is introduced into Pages. The normal pilot import applies the reviewed adapter
after the prior immutable DSA delta, and proves single Temu import, replay,
full three-matter import and identical sequential-versus-batch output.

Three reviewed matters:
- Temu Article 34 risk assessment: [IP/26/1178](https://ec.europa.eu/commission/presscorner/api/files/document/print/en/ip_26_1178/IP_26_1178_EN.pdf),
  €200m imposed **28 May 2026**; [26 October action plan](https://digital-strategy.ec.europa.eu/en/news/commission-accepts-temus-action-plan-remedy-breach-digital-services-act)
  is the remedy, not a second fine. The upstream `ec-temu-2024-fine` decision date
  was wrongly 26 October; the official date prevails. Separate 17 November
  Article 35 mitigation preliminary findings are held for a distinct workstream,
  not merged or treated as a penalty. The broader 31 October 2024 formal opening
  is an explicitly scope-limited event within the selected Article 34 timeline.
- Booking.com: [IP/26/2223](https://ec.europa.eu/commission/presscorner/api/files/document/print/en/ip_26_2223/IP_26_2223_EN.pdf),
  21 October 2026 formal proceeding, potential Articles 34/35 and 26(1);
  three investigation topics are one proceeding, not three cases, no final fine.
- Meta: [24 October 2025 preliminary findings](https://digital-strategy.ec.europa.eu/en/news/commission-preliminarily-finds-tiktok-and-meta-breach-their-transparency-obligations-under-digital)
  and [IP/26/2616, 30 November 2026](https://ec.europa.eu/commission/presscorner/api/files/document/print/en/ip_26_2616/IP_26_2616_EN.pdf)
  binding commitments concerning notice and action, design and complaint
  handling (Articles 16(1),25(1),20(3)). The two reported closing decisions
  are not expanded into unidentified new cases; other investigations continue.
  There is no fine and no assertion of final infringement. Press release IDs
  are evidence IDs, not official legal case references.

The gate expects old DSA €2.58bn (3 cases), Temu-only €2.78bn (4 cases), full
same amount with two non-fine proceedings, 2026 case cohort €2.66bn (3 cases),
and zero added/modified/removed on replay. Existing records and prior GDPR/
private-source barriers remain. Actual UI and import analytics, source drift
canaries, public artefact allowlist and bilingual Chrome detail/export are tested.
