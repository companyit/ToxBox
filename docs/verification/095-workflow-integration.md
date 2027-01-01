# 095 · PRODUCT-032 功能简化与集成优化验收

负责人批准同类工具整合、减少重复操作和统一交互，开发完成打开本地页面体验；本轮正式dist及发布归档不更新。 [规格](../specs/095-workflow-integration/spec.md) · [设计](../specs/095-workflow-integration/design.md) · [任务](../specs/095-workflow-integration/tasks.md)。

**结论：PRODUCT-032 全部可执行本地验收通过（PASS）。本地预览已启动并打开页面供负责人体验，正式发布产物保留。**

## 改进与用户操作

|需求|优先级|实际交付|
|---|---|---|
|IN32-01|P0|CSV查看既有筛选结果直接生成Excel，免去CSV下载、跳转、重新导入及转换。解析后原始文本单元格直接使用既有Excel安全写入器；Excel重型模块仅点击导出时加载。两种格式分别维护下载URL，导出取消/筛选变化/离页作废。表头与全部匹配记录保留；有表头零匹配可保存表头，无表头零匹配不可生成空工作簿。|
|IN32-02|P0|Base64、JSON/YAML通过「将结果作为反向输入」将当前成功结果移入输入并切换方向，下一步手动转换。URL编解码通过「将结果作为输入」保留模式并继续手动编码/解码。超限保留原文及结果；一键撤销恢复原输入和方向。|
|IN32-03|P1|文本整理、文本处理工作台复用原文本统计算法直接显示结果去空白字符数、按空白分隔词段、非空行数；主动将结果作为输入、保持当前处理设置、编辑前撤销。空结果可接力；超出输入上限不可接力。|
|IN32-04|P0|统一接力按钮及反馈、单步撤销快照、编辑/清空/离页清理；键盘焦点回到编辑器，处理结果的变更与旧比较/下载/复制反馈隔离。CSV筛选条件宽屏并排、小屏自动单列，分页与下载分组并沿用统一控件样式；Base64结果操作并排。|
|IN32-05|P0|完整本地预览、类型、单元组件、SSG、双引擎回归、实际导出及响应式验收；正式dist与发布归档不变，给负责人开放本地体验。|

保留35工具、43静态HTML、35指南、105相关工具链接和24个既有正式索引URL，沿用现有依赖及隐私边界。本轮接力完全在当前工具页面内发生，无跨工具转移、日志、上传、剪贴板读取或持久化。

## 关键实际验证

- CSV筛选导出25条匹配数据加表头，共26物理行，即使当前仅显示20条；实际下载的XLSX打开后内联字符串包含编号000至024和公式样文本，无公式元素；无表头、零匹配、纯表头、1000数据加表头超限、无效XML控制字符等边界通过。取消加载、筛选变化、重复URL复用及旧链接撤销通过。
- Base64 `你好` 编码为 `5L2g5aW9`，反向接力后手动执行可恢复 `你好`，撤销恢复前一原文及方向；80000字符编码的超长结果拒绝接力，原文及结果仍可用。JSON/YAML在实际Worker往返，URL编码`a b`至`a%20b`再解码，执行方式由用户明确选择。
- 文本整理和工作台真实处理，结果附加统计与文本统计规则一致，空结果处理成功，接力与撤销正确清除旧结果、差异和状态，流程配置保留。未跨工具自动传输内容。
- 六个工作台在Chromium/WebKit分别实际执行，320/375/768/1440宽度及320px、200%字体60次尺寸检查均通过。首次探针发现Base64选择框大字号溢出，修复可收缩轨道；独立Vite探针WebKit在4190端口导航超时，改用标准Playwright预览服务后实测30/30通过。CSV筛选区与结果操作布局经实际截图复核。

[实测布局数据](evidence/095/layout-probe.json) · [CSV页面](evidence/095/csv-viewer-desktop.png) · [Base64页面](evidence/095/base64-desktop.png) · [文本整理页面](evidence/095/text-cleanup-desktop.png)。

## 本地测试

|检查|结果|
|---|---|
|类型检查|通过，标准预览构建再次运行。|
|单元组件|586/586，83文件，新增Excel直接写入与撤销快照单元覆盖。|
|SSG|23/23，20文件。|
|库存|154项映射、唯一owner、发现及负向夹具通过。|
|初次定向|56/56 Chromium/WebKit通过；Firefox 28项启动报Could not find profile folder。|
|最终定向|12/12，两个引擎各6项功能与布局成功，60次尺寸断言。|
|完整浏览器回归|Chromium 433/433、WebKit 433/433，共866/866，标准入口退出0、9.7分钟、源代码/测试/预览构建摘要一致、端口释放。|
|预览隐私|43 HTML、172页脚、35指南检查，广告和GA双停。|

[类型](evidence/095/type.log) · [Vitest](evidence/095/vitest.log) · [SSG](evidence/095/ssg.log) · [库存](evidence/095/inventory.log) · [首轮浏览器](evidence/095/browser-initial.log) · [最终定向](evidence/095/browser-accepted.log) · [预览隐私](evidence/095/preview-privacy.log)。

[完整回归摘要](evidence/m106c3/runs/2026-12-27T06-32-15.833Z-17592/run.json) · [逐项结果](evidence/m106c3/runs/2026-12-27T06-32-15.833Z-17592/results.json) · [构建摘要](evidence/m106c3/runs/2026-12-27T06-32-15.833Z-17592/build-sha256.json)。初次完整回归在视觉布局调整时停止，最终以866项重跑成功记录为准。

## 修改范围

- `src/utils/excelCsv.ts`、`src/views/pages/CsvViewerPage.vue`：复用Excel写入、按需导出和筛选布局。
- `src/composables/useResultContinuation.ts`、`src/components/tools/LocalToolEditor.vue`、`src/views/pages/Base64Page.vue`、`src/views/pages/JsonYamlPage.vue`、`src/views/UrlEncoderView.vue`：当前页显式接力及撤销。
- `src/components/tools/ResultTextStats.vue`、`src/views/pages/TextCleanupPage.vue`、`src/views/pages/TextWorkbenchPage.vue`：文本统计与操作继续。
- `src/views/pages/PrivacyPage.vue`、`src/data/toolGuides.ts`：说明及用户操作。
- `tests/unit/excelCsv.test.ts`、`tests/unit/resultContinuation.test.ts`、`e2e/workflow-integration.spec.ts`：实际算法、状态和响应式覆盖。
- 095规范/设计/任务、开发计划、路线图及架构决策。无新增依赖、无正式打包。

## 未验证事项

|事项|状态|
|---|---|
|Firefox|28项定向均启动失败，报找不到配置目录，未执行其业务断言。|
|人工及真机|iPhone/Android、实体Safari键盘、读屏、系统实际剪贴板与Excel软件打开仍待人工验证；自动化已验证生成的OOXML实际内容并通过既有读取器回读。|
|用户及外部|真实用户任务成功率、不同网络设备性能、真实线上环境、市场与商业数据仍待验证。|
|版本发布|本轮不进行正式打包、线上部署或正式环境验收，按负责人新交付节奏待大版本集中发布。|

## 本地交付边界

验收只构建 `dist-ssg` 预览产物。正式 `dist/` 381文件的逐文件摘要聚合值与032开始前完全相同，既有26个handoff目录与最后031归档ID一致。 [正式产物未变证据](evidence/095/release-unchanged.json)。

负责人体验服务已启动于本机回环地址 `127.0.0.1:4186`，验证 HTTP 正常返回最新CSV页内容及noindex标记；已调用Codex打开面板并在本机浏览器打开 [CSV查看与筛选](http://127.0.0.1:4186/office/csv-viewer/)。同服务的 [Base64](http://127.0.0.1:4186/developer/base64/) · [JSON/YAML](http://127.0.0.1:4186/developer/json-yaml/) · [文本整理](http://127.0.0.1:4186/office/text-cleanup/) · [文本工作台](http://127.0.0.1:4186/office/text-workbench/) 可直接体验。
