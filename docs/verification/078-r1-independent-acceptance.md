# 078 R1 · 公共隐私清除机制独立验收

**建议接受 TASK-PRODUCT-015 的本地交付。正式发布维持 NO-GO。** 审查基线为 `e6539a7c509950233058afce7aa63adf573e7dd5`。本轮读取源码、规格、测试和原始证据，重新核对测试身份、结果与文件摘要。下列运行结果来自 015 留存记录。

## 范围及调用关系

[公共生命周期](../../src/composables/useHistoryClear.ts)由[文本统计](../../src/views/TextStatisticsView.vue)和[URL 编解码](../../src/views/UrlEncoderView.vue)在组件 setup 各调用一次。浏览器事件经公共 composable 转给各页面的本地清除函数。核对了[原验收](078-history-privacy-layout.md)、[规格](../specs/078-history-privacy-layout/spec.md)、[设计](../specs/078-history-privacy-layout/design.md)、[任务](../specs/078-history-privacy-layout/tasks.md)、[组件测试](../../tests/components/historyClear.test.ts)和[浏览器测试](../../e2e/history-clear.spec.ts)。

## R1-01 至 R1-03 · 实现

|项目|状态|核验|
|---|---|---|
|监听生命周期|PASS|onMounted 注册一次，onBeforeUnmount 用同一回调引用和默认捕获设置注销。缓存挂起和恢复不会重新挂载。pagehide 两种 persisted 值都清除，pageshow 仅在 persisted 为真时清除。静态检查未发现监听器泄漏。|
|清除原生及响应式状态|PASS|两页立即写空原生输入，URL 同步写空原生结果框。响应式清除通过 invalidate 或 updateText 完成，统计按空串重算，URL 结果、处理模式、提示重置，Vue 更新派生 DOM。合成测试覆盖组合输入中离页、缓存恢复原生值校正、普通首次显示保留当前内容。|
|旧复制请求|PASS|revision 与 disposed 约束成功提示、失败提示和回退焦点。copyGeneration 约束 finally，避免旧请求完成时解除新复制的忙碌状态，离页两次清除也会递增代次。组件测试覆盖旧拒绝晚于新请求启动，新请求成功后正常解锁。旧成功晚到的防护经源码核对。系统已接收的写入仍可能完成，原报告对不可撤回的描述准确。|
|多次恢复与平台边界|NOT VERIFIED|每组 Safari 样本执行一次后退和一次前进。持续在同一历史条目往返、真实输入法恢复及旧复制成功的独立运行样本未覆盖。|

## R1-04 · Safari 实际缓存证据

核对 `.ci/078/safari-final.jsonl` 的 16 行及 `.ci/077/compare.js` 的探针逻辑。真实 Safari 27.0 通过 Navigation API 遍历实际历史条目，探针从浏览器 pageshow 读取 persisted。四组均有初始提交、进入隐私页、返回工具和再次前进的记录。

|返回页|离开前主动清空|返回时 pageshow.persisted|非空文本框|结果|
|---|---|---|---:|---|
|文本统计|否|true|0|PASS|
|URL 编解码|否|true|0|PASS|
|文本统计|是|true|0|PASS|
|URL 编解码|是|true|0|PASS|

每组操作前成功生成结果，返回均为同一文档实例（first=false），匹配空状态基线，随后前进成功。014 对照的两组未主动清空样本分别有 1 和 2 个非空文本框。探针在恢复后延时采样，真实 pagehide.persisted、恢复首帧及短暂回填为 NOT VERIFIED。统计首个计数及 URL 默认模式的明确最终断言来自三引擎自动化。六份自动化往返附件均为 pageshow.persisted=false，属于普通导航，恢复断言通过。组件测试主动分派 PageTransitionEvent，提供分支验证。真实命中计数为四组。

## R1-05 · 原始回归证据

|检查|状态|核验证据|
|---|---|---|
|Vitest|PASS|.ci/078/test:vitest-final.log，74 文件、519/519|
|SSG|PASS|.ci/078/test:ssg.log，20 文件、23/23|
|历史映射|PASS|.ci/078/test:inventory.log，154 项映射、历史摘要和唯一归属，负向夹具通过|
|全量浏览器|PASS|Chromium、Firefox、WebKit 各 390/390，共 1170；每项一次 passed，零跳过、失败和不稳定项|
|测试身份|PASS|独立执行只读比对，按引擎与完整套件和测试名称对照 013 的 results.json，保留 1152 项，新增 18 项（6 个场景乘 3 引擎）|
|正式构建|PASS|.ci/078/clean-archive.log 与 build-entry.log，含类型检查、归档、6 项正式入口检查。构建属于提交前验证证据|
|预览构建|PASS|最终 run.json 中 buildExitCode、testExitCode 均为 0 且端口已释放。根据 build-sha256.json 再核对 163 源文件、47 E2E 文件、8 辅助文件和 345 预览文件|

最终三引擎证据在本地 `docs/verification/evidence/m106c3/runs/2026-12-23T14-39-10.787Z-7068/`，对照运行目录为 `2026-12-22T13-14-36.473Z-11096`。

## 风险与建议

- **低风险，NOT VERIFIED。** Safari 未记录真实 pagehide.persisted 或恢复首帧，也未对同一条目反复往返。若补强测试，最小范围是在本地探针增加真实 pagehide 标志、早期布尔状态和循环往返断言。
- **低风险，NOT VERIFIED。** 现有复制专项只让旧 Promise 拒绝。最小补验可增加旧 Promise 成功晚到及卸载后回调测试，直接核对状态与焦点。
- **BLOCKED。** 手机真机、实体键盘及辅助技术由既有发布门禁追踪。
- **FAIL。** 既有 JSON Formatter 独立文档草稿恢复继续失败，符合原离页清除策略，超出本轮验收范围。

未发现阻断本地验收的产品缺陷。公共实现、系统 Safari 四组实际缓存命中和原始全量回归证据足以接受 015 的两项授权修复。本轮唯一新增文件为本报告。
