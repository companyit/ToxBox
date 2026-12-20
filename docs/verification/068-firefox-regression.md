# 068 Firefox 历史回归验证

2026-12-20 · TASK-PRODUCT-007。开工时在 `main`，HEAD 为 `59e20a479e3fecd3f7fe1ee82e068923f924cbf5`，Node 为 24.21.0。保存了开工时的 Git 状态和二进制差异，保留已有 066、067 代码、规格及测试。规格编号 068 在开工时未占用。[需求](../specs/068-firefox-regression/spec.md) · [根因与设计](../specs/068-firefox-regression/design.md) · [验收任务](../specs/068-firefox-regression/tasks.md)

## 五项失败的依据与处理

| Firefox 历史用例 | 开工前证据 | 处理与验收 |
| --- | --- | --- |
| 工具操作区和指南 · 375 | 单标签连续验收 30 个独立工具，URL 编解码附近遇到 Firefox 历史操作频率限制。 | 每个工具单独直达，保留该宽度的全部工具、布局与键盘断言。 |
| 工具操作区和指南 · 768 | 与 375 相同的页面与调用链。 | 以原宽度和全部工具保持原检查。 |
| 工具操作区和指南 · 1440 | 与 375 相同的页面与调用链。 | 保留桌面双列及全部工具断言。 |
| 短视口可见指南首节，历史导航恢复指南位置 | 图片裁剪短视口独立复现，指南滚动约 988.2，操作区约 335，回退后误留在 335。原生片段在 popstate 前滚动，Vue Router 采样了目标位置。 | 跳转经过现有 RouterLink，保留片段 href、路径和查询参数。原用例继续验证 30 个工具首节可见；新增 320×256、375×812、1440×900 验证保存实际用户滚动、前进、回退、深链接、查询参数、焦点及重复激活的历史条目。 |
| UI-B3-2A 统计卡可读性 · 1440 | 原报告的矩形高度为 384.00001525878906，计算样式与 002 契约均为 384px。三引擎独立布局检查未见编辑区或页面横向溢出。 | CSS 高度精确为 384px，盒测量绝对差严格小于 1/1024 CSS px。以实际 383px 的测试反例验证失败阈值，其余卡片和内容几何断言保留。 |

只读探针曾记录 135 次 `replaceState` 尝试、50 次 popstate、50 次 hashchange，应用在探针范围内未调用 `pushState`。独立页面广度与真实同页历史分别验证，沿用浏览器限制与项目零重试设置。[066 历史报告](066-json-mode-protection.md) · [067 历史报告](067-conversion-error-diagnostics.md) · [Firefox 开工前探针](evidence/m106c3/runs/2026-12-20T07-46-15.338Z-16858/focused/firefox-baseline-probe.json)

第一批修测试流程后，用原产品产物执行三个 Firefox 宽度用例，3 项通过。第二批首轮以带查询参数的新用例发现 3 项 hydration 不匹配，保留静态片段 href 后同一命令 4 项通过。第三批验证列在下表。额外的并行定向启动曾使用备用端口，被原有外部请求守卫阻止；该次运行不计入有效轮次，以下定向执行统一使用项目预览源。

## 实际测试

| 检查 | 实际命令、范围与结果 |
| --- | --- |
| 类型、SSG 预览、产物完整性 | `npm run test:e2e` 内部执行 `npm run build:preview`，其中 `npm run type-check` 通过，生成 38 份 SSG HTML。 |
| Vitest | `npm run test:vitest`，72 文件、509 项通过。 |
| SSG | `npm run test:ssg`，19 文件、21 项通过。 |
| 历史映射 | `npm run test:inventory`，154 项映射通过，摘要、唯一归属、缺项与重复负向夹具均符合预期。 |
| 066／067 行为对照 | 使用 `node --experimental-transform-types` 分别载入开工时源码与当前源码，对照 J1～J12 及三种负零输入 180 组、C1～C10 20 组、T1～T10 和 R1 含路径与展开选项 46 组。全量结果深比较 246／246 一致，包含诊断附件。[对照记录](evidence/m106c3/runs/2026-12-20T07-46-15.338Z-16858/focused/core-comparison.json) |
| 无脚本深链接 | Playwright 直接启动 Chromium 156.0.8078.4、Firefox 157.0、WebKit 27.2，禁用 JavaScript 后加载图片裁剪带查询和片段的静态页面，分别用 Enter 跳至操作区再返回指南，3 个引擎均通过。 |
| 三轮定向 | 使用项目 Playwright 设置和相同预览源，依次执行 `test e2e/tool-page-layout.spec.ts e2e/ui-layout.spec.ts --grep '全部工具页的操作区和指南可用\|短视口可见指南首节\|FXR-02\|统计卡可读性 1440'`，每轮指定 Chromium、Firefox、WebKit。三轮各 24 项通过，每个引擎每轮 8 项。重试、跳过和不稳定项均为 0。[第一轮](evidence/m106c3/runs/2026-12-20T07-46-15.338Z-16858/focused/round-1/results.json) · [第二轮](evidence/m106c3/runs/2026-12-20T07-46-15.338Z-16858/focused/round-2/results.json) · [第三轮](evidence/m106c3/runs/2026-12-20T07-46-15.338Z-16858/focused/round-3/results.json) |
| 066／067 浏览器定向 | 使用同一 Playwright 设置和预览源，执行 `test e2e/conversion-diagnostics.spec.ts e2e/json-formatter-exact.spec.ts e2e/csv-json.spec.ts e2e/table-download.spec.ts --project chromium --project firefox --project webkit`。各引擎 23 项，69 项全部通过，含真实下载字节及空输出验证。[逐项结果](evidence/m106c3/runs/2026-12-20T07-46-15.338Z-16858/focused/related-69/results.json) |
| 全站回归 | `npm run test:e2e` 退出 0。Chromium、Firefox、WebKit 各 380 项，共 1,140 项通过，0 失败、0 跳过、0 重试、0 不稳定项。以文件、套件、用例名称及引擎逐项对照 067，原有 1,131 项全部保留，新增三种视口各跑三引擎，共 9 项。历史五项在本次全站运行均通过。测试输入、产物和配置摘要核对成功，预览端口已释放。[运行摘要](evidence/m106c3/runs/2026-12-20T07-46-15.338Z-16858/run.json) · [逐项结果](evidence/m106c3/runs/2026-12-20T07-46-15.338Z-16858/results.json) · [覆盖对照](evidence/m106c3/runs/2026-12-20T07-46-15.338Z-16858/focused/comparison-summary.json) |

## 本轮修改文件

- 产品共享布局为 `src/components/layout/ToolPageLayout.vue`。
- 浏览器回归为 `e2e/tool-page-layout.spec.ts`、`e2e/ui-layout.spec.ts`。
- 独立规格为 `docs/specs/068-firefox-regression/{spec,design,tasks}.md`，另有本报告。
- 交付更新覆盖 066、067 验证报告、产品投资提案和积压清单，历史内容保留。

`git diff --check` 及本轮文档的链接和行尾检查通过。开工前 16 个已跟踪文件的差异逐字节保留。066、067 报告和两份产品文档仅追加，各自原文逐字节保留。HEAD 和暂存区保持原状。

本地三引擎研发门禁通过，等待负责人验收。真实移动设备和辅助技术人工验收沿用历史待验证状态。正式发布仍需独立批准。BOOTSTRAP-010 的状态沿用原记录。
