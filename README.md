# EU Digital Regulation Tracker｜欧盟数字监管总库

This is the first publishable public build of the new repository
`xuzhujie/eu-digital-regulation-tracker`. It starts from the repository's
preview commit and has no history copied from the legacy tracker.

The first release is intentionally a small AI Act + DSA product. It uses one
snapshot, one shared filter state, one case-detail view and one filtered JSON
download. Automatic source refreshing is disabled; the import is a repeatable
reviewed-fixture build until each upstream source has a verified public update
contract.

## Scope

- AI Act: two European Commission milestones for Article 5 application and
  guidance feedback. They are procedure/timeline records, not company cases or
  fines.
- DSA: the official X decision as a baseline, one controlled AliExpress
  replay, the 2 December four-service information request as procedure-only,
  and the Article 39 advertising-repository timeline with both historical and
  current deadlines.
- No personal-data source dataset, third-party reference index, private table,
  derived cache, credential, old build output or legacy refresh workflow is part
  of this public build.

## Local reproduction

```bash
npm ci
npm run pilot:import
npm run pilot:import
npm run pilot:check
VITE_BASE_PATH=/eu-digital-regulation-tracker/ npm run build
npm run dev -- --host 127.0.0.1 --port 5182
```

The first import creates the local snapshot. The second import must report zero
added, modified and removed records. `pilot:check` verifies the controlled
baseline/replay, RFI classification, Article 39 date history, dashboard/export
parity and excluded-data boundary.

For a local root-path preview, omit `VITE_BASE_PATH`. GitHub Pages uses
`/eu-digital-regulation-tracker/`; no legacy Pages base path is referenced by
this repository.

## Public source ledger

| Feed | Repository provenance | Public input used | Status |
|---|---|---|---|
| AI Act | [ai-act-enforcement-tracker](https://github.com/xuzhujie/ai-act-enforcement-tracker), remote head `3fe88fdb747a22a13a4c6f6c6b5ff726be8b318f` | Official Commission URLs plus self-authored normalized facts in `pilot-data/verified-updates.json` | Limited: no verified enterprise case in this build |
| DSA | [dsa-enforcement-tracker](https://github.com/xuzhujie/dsa-enforcement-tracker), commit `dc803e0e1328736b446449dd44f0abb7cc2d6376` | Official Commission URLs plus self-authored baseline/replay facts in `pilot-data/` | Connected pilot subset |

The upstream local checkouts were not copied into the public tree because their
license/reuse status was not established. The public tree contains only the
minimum structured facts needed for this reviewable build.

Official evidence used by the fixture:

- [AI Act Article 5 application notice](https://digital-strategy.ec.europa.eu/en/news/eu-ban-ai-nudification-apps-starts-apply)
- [DSA advertising-repository consultation](https://digital-strategy.ec.europa.eu/en/consultations/call-evidence-advertising-repositories)
- [DSA deadline update](https://digital-strategy.ec.europa.eu/en/news/commission-seeks-feedback-on-advertising-repositories-under-digital-services-act)
- [DSA X decision](https://digital-strategy.ec.europa.eu/en/news/commission-fines-x-eu120-million-under-digital-services-act)
- [DSA AliExpress decision](https://digital-strategy.ec.europa.eu/en/news/commission-fines-aliexpress-eu550-million-breaching-digital-services-act)

## Pages

`.github/workflows/pages.yml` builds and publishes the static site from `main`.
It has no schedule and does not refresh source data. It supports a manual run
for review and a push-triggered build for the repository's own deployment.

The remaining 9 source projects, coverage-gap review, rollback queue and full
11-source acceptance remain intentionally outside this first public build.

## DMA branch extension

The `codex/dma-official-evidence` branch adds a reviewed DMA fixture without
copying the upstream source tree. It records three independent official
decisions for Alphabet: DMA.100193 / Google Search (€460m), DMA.100075 / Google
Play (€430m), and DMA.100209 / Google Search Article 6(11) specification
measures (no fine). The two implementation milestones stay on their original
case chains and do not add penalties. The UI counts the two non-compliance
decisions as enforcement cases and keeps DMA.100209 as one regulatory
update/procedure: all three official records remain in the snapshot and
filtered export, while the public Cases KPI stays at two. The branch pins the
upstream repository head at `f848343e942efd0f48960ee45a4c1900049b7d2d` and
keeps the three official URLs in `pilot-data/verified-updates.json`.
