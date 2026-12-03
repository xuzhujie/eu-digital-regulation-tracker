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
