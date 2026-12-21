# TASK-PRODUCT-010B-R1 · 本地检查点与候选 A

2026-12-20 · [负责人签署单](../product/final-launch-checklist.md) · **NO-GO**。现有服务升级准备。只提交已验收的 010B 冻结内容。R1 复核报告及五份产品文档更新待验收，未加入检查点。

## 检查点和恢复

- 本地分支 `checkpoint/product-010b-r1`，提交 `52d39097d725879e5cc16c0a0f86ff9efb3f6015`，树 `ff60a77110c65b52788d4051b273c2f577889d0c`。唯一父提交和 main 均为 `91b03fcba27055c1086048d4c0f8aabc8bb75848`。
- 开工前旧 receipt 校验通过，逐文件比较 `.ci/product010b-PkewWx/freeze/`。25 个 M 与 25 个未跟踪文件无差异。核对文本、文件类型、临时路径、敏感值及生产配置边界。命中的公开广告、GA 标识与原配置相同，未发现新增凭据、密钥或真实个人资料。vite.config.ts 涉及本地预览，生产托管与账户配置无变化。无生效提交钩子或自定义过滤器。按审核清单暂存，检查索引每个 blob 的 SHA-256，使用普通 git commit。066–068 已在父树，069、070 和研究历史完整保留。
- 在仓库内执行 `git show --stat 52d39097d725879e5cc16c0a0f86ff9efb3f6015` 可复核。需恢复时在新空路径执行下列命令，保留当前工作区。此操作仅恢复本地源码，不构成现网回滚。新目录需按锁文件准备相同环境和预览基线重新构建并核对文件。不能跨目录直接套用凭据。

```sh
git worktree add --detach ../ToxBox-010B-restore 52d39097d725879e5cc16c0a0f86ff9efb3f6015
git -C ../ToxBox-010B-restore rev-parse HEAD
git -C ../ToxBox-010B-restore status --porcelain
```

本地忽略目录 `.ci/product010b-r1/` 中的 committed 为清单，scope.sha256 为逐文件摘要，r1-docs.patch 为五份文档差异。后者 SHA-256 与下表工作区 dirtyDiff 一致。若需要 R1 文档状态，可先在恢复目录用 git apply --check 检查该补丁，再在恢复副本应用，并复制本报告。原工作区有未验收内容，不执行清理。脚本替身、日志、合成截图及运行结果保留在上述忽略目录，归档及凭据保留在原独立 ID 目录，均不纳入提交。单机保管存在丢失风险，异地备份需另批。

## 独立绑定结果

|项|检查点 A，正式验收基准|R1 文档更新后的本地对照，适用当前工作区|
|---|---|---|
|ID|toolhug-20261220142224705-759065b6|toolhug-20261220142642387-09518d89|
|receipt SHA-256|a62461a882c2f3f39b8e1f43b222f520a4ea181cc6cf3c59e0c20bdb39448f72|cf203e86cf7bc506600cba6bd6e6906857d7f955945798130e01eca4ddbde46c|
|manifest SHA-256|a225e77c749f3d897ff2ecac355e2a02b30d56432071728837d2003ef3b12982|622ebcc64643ee665af1f23c0efa77fc58e7a56b87548e65bb9c53526bd3d90d|
|归档 SHA-256|6fa26d364d303af4d0c51d1d5d416e2014c406ccc347783ae85dd79e52fbd272|d3725e19acdf4facb121bf1c0cb9b89867ab357cbaa07cfbd9fef3b76d32fe20|
|dirtyDiff SHA-256|e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855|6b92ccff5852bfab5e0da6e9379bc9fb3fcd9489f2d6cd012e851126ccbd78ba|

均在 52d3909 上执行 npm run build。环境 macOS 27.0 arm64、Node 24.21.0、npm 11.19.0，锁文件 SHA-256 `c493c61d1e03e3bf982e936cab3c16e9b53aaa242016381db0b82ee13e04bfd4`。按各列独立摘要执行 release-candidate.mjs verify、release-package.mjs verify 和 shasum，归档分别解到空目录核对各自 candidate、site、dist 及 010B 的 345 个文件，路径和字节一致。两列只差五份跟踪文档的输入摘要与对应差异值。本报告未跟踪，不参与输入快照。正式基准凭据签发于干净检查点，不能对右列工作区复用。右列仅用于本地复核，不自动升级为授权发布包。

## 质量与未结事项

干净检查点实跑 npm run build（含 type-check）、test:vitest 509、test:ssg 23、test:inventory 154、生产及预览脚本审计。按 node --test --test-concurrency=1 分别执行 tests/release 下 path-isolation、build-entry、seo-growth、package 四个 .test.mjs，依次通过 4、6、6、17 项。含无脚本重定向、跨组导航与负例，38 HTML、30 工具、19/11 索引分组、24 sitemap、四页广告、21 敏感工具及 30 工具无广告。仅文档变化后复建及独立验包。检查点差异、工作区差异及新增报告另查。

[070 全量历史证据](070-launch-blockers.md)的 2026-12-20T13-25-37.082Z-14159 逐项复核，三引擎各 380，合计 1,140 个原测试身份，零失败、跳过或重试。当前 src、e2e、dist-ssg 和记录摘要一致，辅助测试、配置与锁文件未变，正式站点也与 010B 相同。依本轮授权复用，不计为 R1 新跑。若实现、测试、配置或产物发生变化，重新执行相应全量门禁。

[隐私](../product/privacy-and-consent-verification.md)、[设备](../product/real-device-acceptance.md)、[托管](../product/production-environment-readiness.md)及[升级回滚](../product/rollback-rehearsal.md)分别列明观测和权限缺口。官方政策仅用于确定核查项。未发现受控流程中真实外传，未授权访问真实账户或现网，不能对实际行为签收。

## 本地检查点完整清单

A 为新增，M 为修改。以下来自父提交与检查点间的 git diff --name-status。

```text
A	docs/product/ad-monetization-strategy.md
A	docs/product/commercial-metrics-plan.md
A	docs/product/final-launch-checklist.md
A	docs/product/international-market-mvp.md
A	docs/product/launch-decision.md
A	docs/product/launch-readiness-audit.md
M	docs/product/next-product-investment-proposal.md
A	docs/product/privacy-and-consent-verification.md
M	docs/product/product-opportunity-backlog.md
A	docs/product/production-environment-readiness.md
A	docs/product/real-device-acceptance.md
M	docs/product/requirements.md
A	docs/product/revenue-scenario-model.md
M	docs/product/roadmap.md
A	docs/product/rollback-rehearsal.md
A	docs/product/search-growth-plan.md
A	docs/product/search-opportunity-matrix.md
A	docs/product/seo-baseline-audit.md
M	docs/product/strategy-roadmap.md
A	docs/specs/069-search-growth/design.md
A	docs/specs/069-search-growth/spec.md
A	docs/specs/069-search-growth/tasks.md
A	docs/specs/070-launch-blockers/design.md
A	docs/specs/070-launch-blockers/spec.md
A	docs/specs/070-launch-blockers/tasks.md
A	docs/verification/069-search-growth.md
A	docs/verification/070-launch-blockers.md
M	scripts/adsense-ownership.mjs
M	scripts/ssg.mjs
M	src/components/layout/ToolPageLayout.vue
M	src/data/pages.ts
M	src/data/toolGuides.ts
M	src/main.ts
M	src/router/index.ts
M	src/utils/analytics.ts
M	src/utils/sensitivePages.ts
M	src/utils/seo.ts
M	src/views/HomeView.vue
M	src/views/JsonFormatterView.vue
M	src/views/pages/AboutPage.vue
M	src/views/pages/PrivacyPage.vue
M	src/views/pages/TermsPage.vue
M	tests/components/adsenseOwnership.test.ts
M	tests/components/analytics.test.ts
A	tests/release/approved-pages.mjs
M	tests/release/build-entry.test.mjs
A	tests/release/path-isolation.test.mjs
M	tests/release/seo-growth.test.mjs
A	tests/ssg/searchGuides.test.ts
M	vite.config.ts
```
