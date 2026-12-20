# 066 JSON 模式保护与 CSV／JSON 保真验证

2026-12-20，TASK-PRODUCT-005。开始和验收使用 HEAD `59e20a479e3fecd3f7fe1ee82e068923f924cbf5` 加本轮工作区变更。开始时已有 `docs/product/roadmap.md` 修改和前四轮未跟踪文档。历史 053 JSON 文件导入和 054 JSON 差异导航两组原规格仍在，前一轮新增目录改为未占用的 066 和 067，引文同步更新，需求标识 JMP 和 CED 保持。审阅并核对了 9 项 JMP 和 8 项 CED 及其验收任务。本轮仅执行 JMP。

实施依据为 [066 需求](../specs/066-json-mode-protection/spec.md)、[066 设计](../specs/066-json-mode-protection/design.md)、[066 任务](../specs/066-json-mode-protection/tasks.md)、[上轮样本](../product/differentiation-validation.md)与[质量门禁](../quality/gates.md)。

## 第一批：JSON Formatter

互斥选项保留默认原生模式。精确模式可从数值范围阻断直接切换，保留输入与缩进，由用户重跑。切换、编辑及离页撤销旧状态，迟到的复制拒绝或成功只能结束待处理状态。仍等上一笔写入结束才允许新写入，以免两笔异步写入争用剪贴板。只有成功输出中实际将解析后负零表示为零时显示提醒。普通成功、语法校验、被覆盖的负零和精确原文模式不显示这条提醒。

代码分开审查模式控件、复制状态与核心。生产调用方只有 `JsonFormatterView.vue`。核心新增可选布尔标记，并在已有解析后检查中观测 `Object.is(value, -0)`，没有更换解析器、增加解析轮次或改动序列化参数。复读时补齐浏览器 `pagehide` 下的失效路径，与组件卸载对应。既有 J16 断言仍核对全部原始输出，新增负零标记的精确断言。既有浏览器用例改用单选组键盘语义，原有草稿、输出、复制和重复键断言保留。

## 第二批：CSV／JSON

输入说明随方向与选项变化。仅非空 JSON → CSV 的成功结果提供类型及往返限制。显示补空、展开、嵌套 JSON 文本均由实际结果触发，空 CSV 仍可下载。位置、字段、分隔、换行、语法接受范围、复制、下载和限额沿用既有契约。

代码分开审查通知分支与转换流。原展开通知在启用开关后可能误报，嵌套值在部分模式下也可能漏报。改为实际递归非空对象时标记展开、实际将对象或数组写成文本单元格时标记嵌套。通知读取与数据序列化分开，复用原补空提示。Markdown 表格、记录对比仍使用既有数据解析接口，针对两个调用方均有定向回归。

## 实际执行

| 命令或方法 | 结果 |
| --- | --- |
| `npm run test:vitest -- tests/unit/jsonFormatterExact.test.ts tests/unit/jsonFormatter.test.ts tests/components/jsonFormatter.test.ts tests/components/textStatistics.test.ts tests/components/urlEncoder.test.ts` | Formatter 定向及同宿主组件共 55 项通过。新增用例先确认负零标记缺失，组件新用例从迁移登记器改用普通 Vitest 登记，保留原迁移身份。 |
| `npm run build:preview`，再用 `WORKDEV_E2E_RUN_DIR=$(mktemp -d /tmp/toxbox-p005-formatter-final.XXXXXX) node node_modules/@playwright/test/cli.js test e2e/json-formatter-exact.spec.ts e2e/tools.spec.ts --project chromium --project webkit` | 预览构建含类型检查，通过。含离页复验的 Formatter 和共享工具 28 项通过，11.9 秒。确认后才进入 CSV／JSON 实施。 |
| `npm run test:vitest -- tests/unit/jsonTableCompat.test.ts tests/unit/csvJson.test.ts tests/unit/recordDiff.test.ts tests/unit/markdownTable.test.ts tests/components/csvJson.test.ts` | 第二批与直接调用方 69 项通过。新组件用例先复现方向说明缺失，定稿时对齐通知文案。 |
| `npm run build:preview`，再用 `WORKDEV_E2E_RUN_DIR=$(mktemp -d /tmp/toxbox-p005-csv.XXXXXX) node node_modules/@playwright/test/cli.js test e2e/csv-json.spec.ts e2e/table-download.spec.ts e2e/record-diff.spec.ts e2e/markdown-table.spec.ts --project chromium --project webkit` | 56 项通过，36.1 秒。新增用例在 375 像素用键盘展开往返说明、保存 T1 与 T7 并实际读取字节。 |
| `npm run test:vitest` | 71 文件、505 项通过。 |
| `npm run test:inventory` | 154 项身份、摘要及唯一归属正确，缺项及重复身份负向夹具通过。 |
| `npm run test:ssg` | 19 文件、21 项通过。预览 38 个 HTML 文档。 |
| 独立前后对照 | 用 `git show HEAD:<path>` 读取原核心至临时目录，Node 24 的 `--experimental-transform-types` 同时运行原核心和工作区核心。246 组结果通过，覆盖 J1～J12 两种模式、三动作、两种缩进，C1～C10 两种输出，T1～T10/R1 的严格/兼容和展开选项，以及逐条路径。排除两种有意变更的提示元数据后，状态、错误、坐标、格式、行列数与输出完全一致。 |
| `npm run test:e2e` | 预览构建及类型检查通过。全量 1,125 项中 1,120 通过、5 失败、无跳过与重试。Chromium 和 WebKit 各 375 通过，Firefox 370 通过、5 失败。三引擎在本轮两个页面的关联套件中各 21 项通过。源文件与产物摘要校验成功，本机端口释放。命令因 Firefox 旧问题退出 1。[执行摘要](evidence/m106c3/runs/2026-12-20T02-43-06.634Z-3850/run.json)、[逐项结果](evidence/m106c3/runs/2026-12-20T02-43-06.634Z-3850/results.json) |
| Firefox 失败对照 | 用只读 `git archive HEAD` 取必要目录到临时目录，共用已安装依赖，在临时副本将回环端口改为 4185。执行 `npm run build:preview-only` 后，通过 Playwright 运行 `e2e/tool-page-layout.spec.ts --project firefox --grep '全部工具页的操作区和指南可用|短视口可见指南首节'` 和 `e2e/ui-layout.spec.ts --project firefox --grep '统计卡可读性 1440'`。未改变测试断言，干净基线分别复现 4 项和 1 项失败。[导航基线](evidence/m106c3/runs/2026-12-20T02-43-06.634Z-3850/head-firefox-results.json)、[统计布局基线](evidence/m106c3/runs/2026-12-20T02-43-06.634Z-3850/head-firefox-geometry-results.json) |

下载证据：Chromium、WebKit 读取 T1 的 `converted.csv` 各得 282 字节，逐字节等于页面 UTF-8 内容。T7 同名文件为零字节。原下载套件覆盖矩阵、对象、仅表头、普通 CSV 及百万码元输出，继续按真实文件字节断言。未把界面提示写入复制或下载数据。

## 文件与范围

- Formatter 修改 `src/views/JsonFormatterView.vue`、`src/utils/jsonFormatter.ts`、`src/types/jsonFormatter.ts`。CSV／JSON 修改 `src/views/pages/CsvJsonPage.vue`、`src/utils/jsonTable.ts`。
- 定向回归新增样本 `tests/helpers/product003Fixtures.ts`，更新 `tests/unit/jsonFormatter.test.ts`、`tests/unit/jsonFormatterExact.test.ts`、`tests/unit/jsonTableCompat.test.ts`、`tests/components/jsonFormatter.test.ts`、`tests/components/csvJson.test.ts`、`e2e/json-formatter-exact.spec.ts` 和 `e2e/table-download.spec.ts`。
- 文档迁移各含 spec/design/tasks 的 066/067，更新进度、投资提案引用与积压状态，新增本验证报告。上轮实测报告按文件摘要保持不变。工具登记、依赖、锁文件、路由、索引、广告及统计配置没有变更。

本轮使用预览构建验收。正式包、发布就绪与负责人验收另记，真机和实际读屏未执行。下一批若获授权，按 [067](../specs/067-conversion-error-diagnostics/spec.md)先做已有可信检测点的定位与回退。BOOTSTRAP-010、046 和 049 保留原状态。

Firefox 全站门禁仍有既有失败。三种宽度的工具指南用例在 URL 编解码页收到浏览器历史操作频率限制，短视口用例在图片裁剪页返回历史后未恢复滚动位置。文本统计 1440 像素布局实测高度 384.00001525878906，未满足等于 384 的原断言。本轮不修改导航、历史滚动或文本统计断言。源报告和干净基线均保留，Firefox 不标记为全量通过。

## 2026-12-20 · TASK-PRODUCT-007 后续门禁

068 独立解决历史 Firefox 五项失败。066／067 相关三引擎定向 69 项及 246 组核心行为对照通过，全站 Chromium、Firefox、WebKit 各 380 项通过。以上原验收结果保留，当前本地研发门禁通过。正式发布仍须单独批准。[068 验证](068-firefox-regression.md)
