# 067 转换错误定位验证

2026-12-20，TASK-PRODUCT-006。开始时实际 HEAD 为 `59e20a479e3fecd3f7fe1ee82e068923f924cbf5`，前序规格、研究文档与 066 P0 代码仍在工作区，未切换或重置。保存了开工时的只读状态和代码差异用于对照。负责人接受 P0 定向验收，未豁免 Firefox 全站门禁或批准发布。既有基线为 Chromium 与 WebKit 各 375 项通过、Firefox 370 项通过及 5 项失败；五项均有干净 HEAD 复现。[066 验证](066-json-mode-protection.md)

执行前读取 AGENTS.md、质量门禁、产品战略与 067 全套规格。按 067 实施两批，先接入可信诊断元数据，后提供显式定位和修订保护。[需求](../specs/067-conversion-error-diagnostics/spec.md) · [设计](../specs/067-conversion-error-diagnostics/design.md) · [任务](../specs/067-conversion-error-diagnostics/tasks.md)

## 实现与边界

- 精确 Formatter 传递首个语法、重复键和非法 Unicode 检测点。重复键的区间由读取器在确认错误时取得。Unicode 严格错误可指向字符串开头，区间不确定时只定位光标。默认原生模式继续使用原先错误分类，无可信坐标时保留中文类别与建议。
- CSV 将原解析器检测点经过 CRLF 和开头 BOM 映射回本次输入，区分列数问题、两种引号位置错误及 EOF 未闭合。JSON → CSV 传递同长兼容转换前后的有效偏移。表头问题、路径错误与无偏移的预检查错误保留原有类别与针对性的建议。
- 统一按 1 起始的 UTF-16 行列显示，检测点和错误根因分开。用户主动按「定位到输入」才移动焦点；选择可靠范围或放置光标，折行的长文本在输入框内滚到目标。纯文本测量元素临时创建且不进入无障碍树。重跑、编辑、切换、IME、清空或离页撤销诊断。焦点事件如果同步改变输入，也不会继续用旧选区。
- 解析、正常结果、P0 风险说明、下载状态和外部共享调用方保持现有契约。诊断是页面主动请求的结构化附加信息。未增加完整解析、依赖、路由、索引、广告、统计或生产设置。

## 实际验证

| 范围 | 命令与结果 |
| --- | --- |
| 第一批可信检测点与调用方 | `npm run test:vitest -- tests/unit/inputDiagnostic.test.ts tests/unit/jsonFormatterExact.test.ts tests/unit/jsonTableCompat.test.ts tests/unit/csvJson.test.ts tests/unit/markdownTable.test.ts tests/unit/recordDiff.test.ts tests/components/csvJson.test.ts tests/components/jsonFormatter.test.ts`。85 项通过，含 C2/C3/C10、J3/J4/J5/J8/J10 与 T3/T4/T5。 |
| 解析与精度对照 | Node 24.21.0 `--experimental-transform-types` 调用开工前后核心，246 个结果除诊断附件外完全相同。比较 J1～J12 两种模式、三动作、两缩进，C1～C10 的两模式，T1～T10/R1 的严格/兼容及展开与路径选项。保留 P0 的负零与实际转换提示比较。 |
| 类型和预览 | `npm run build:preview` 通过，包含项目 `npm run type-check` 与 SSG 构建。生成 38 份 HTML。 |
| 组件、单元、SSG、映射 | `npm run test:vitest` 72 文件、509 项通过；`npm run test:ssg` 19 文件、21 项通过；`npm run test:inventory` 154 项映射并通过摘要、归属和负向校验。 |
| 三引擎定向 | 使用项目 Playwright 配置运行 `e2e/conversion-diagnostics.spec.ts e2e/json-formatter-exact.spec.ts e2e/csv-json.spec.ts e2e/table-download.spec.ts --project chromium --project firefox --project webkit`。首轮 68 通过、1 项新测试失败：WebKit 保留提交 CRLF，其它引擎归一化。确认选区与滚动断言已通过。将保真断言改为直接对照定位前的实际提交快照，同时验证 CRLF 归一化后仍等于合成样本。复验 69 项通过，约 47 秒。 |
| 全站回归 | `npm run test:e2e` 共 1,131 项，1,126 通过、5 失败、0 跳过、0 重试。Chromium 与 WebKit 各 377 项通过；Firefox 372 通过、5 失败。三引擎相关套件各 23 项通过。构建成功、输入和产物摘要核对成功、预览端口释放。命令退出 1。[执行摘要](evidence/m106c3/runs/2026-12-20T03-18-16.945Z-7436/run.json) · [逐项结果](evidence/m106c3/runs/2026-12-20T03-18-16.945Z-7436/results.json) |

按引擎、文件及用例名称对照 066 的结果，五项失败完全相同。Firefox 三种宽度的指南跳转在 URL 编解码页触发历史操作频率限制，图片裁剪的短视口返回未恢复滚动，另有 1440 像素的文本统计高度精确断言失败。无本轮新增全站失败；Firefox 全站门禁仍未通过。真机与实际读屏待验收，未构建正式包或发布。建议负责人基于定向证据验收 067，另行处理 Firefox 门禁。

执行 `git diff --check` 通过。依赖、锁文件、路由和正式配置无本轮变更。

## 修改文件

- 核心及类型为 `src/utils/inputDiagnostic.ts`、`src/utils/csvJson.ts`、`src/utils/jsonReader.ts`、`src/utils/jsonTable.ts`、`src/utils/jsonFormatter.ts`、`src/types/jsonFormatter.ts`。
- 页面及定位为 `src/views/JsonFormatterView.vue`、`src/views/pages/CsvJsonPage.vue`、`src/utils/focusInputLocation.ts`。
- 测试为 `tests/unit/inputDiagnostic.test.ts`、`tests/components/csvJson.test.ts`、`e2e/conversion-diagnostics.spec.ts`。沿用 066 的合成样本和实际下载比对。
- 文档为本报告、067 任务、投资提案和积压清单。066 和更早的验证记录保留。

## 2026-12-20 · TASK-PRODUCT-007 后续门禁

负责人接受 067 功能验收并授权单独处理 Firefox。068 的全站复验覆盖原有 1,131 项及 9 项新增导航用例，合计 1,140 项通过。Firefox 的五项历史失败全部转为通过，原有 69 项定向独立复验也全部通过。含诊断附件的 246 组核心结果与开工前一致。本地研发门禁通过，正式发布仍须单独批准。[068 验证](068-firefox-regression.md)
