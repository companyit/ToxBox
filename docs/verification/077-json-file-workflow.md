# 077 JSON Formatter 本地文件工作流验证

2026-12-24。checkpoint/product-011-json-guide，HEAD 8a139cbcb32bbd0c3230812179678287a38d58cd，含未提交的 076 实现及原工作区研究文档。本轮按负责人确认的 [077 规格](../specs/077-json-file-workflow/spec.md) 实施。

## 实现范围

- [JSON Formatter](../../src/views/JsonFormatterView.vue) 增加本地 .json 文件导入、10 秒读取保护、取消及下载 JSON；复用既有同源 Worker 与严格 UTF-8 解码。选文件后撤销旧结果，读取成功才替换原文，失败、取消保留已有输入。文本框统一 LF，保留 BOM 和数值词元，不自动加工 JSON。
- 固定 converted.json、UTF-8 MIME、按需 Blob URL、同一结果复用及编辑、处理、清空、离页、卸载回收。保留既有两模式、诊断、复制与 076 草稿保护。同步更新 [JSON 指南](../../src/data/toolGuides.ts)。
- 新增 [组件测试](../../tests/components/jsonFormatterFile.test.ts) 和 [真实浏览器用例](../../e2e/json-formatter-file.spec.ts)。原读取模块、Worker、解析算法及第三方权限未修改。

## 实际验证

|检查|结果|实际证据|
|---|---|---|
|类型与预览构建|PASS|npm run build:preview，应用及测试类型通过，38 HTML|
|单元与组件|PASS|npm run test:vitest，74 文件 522 项，其中 077 新增 3 项|
|SSG|PASS|npm run test:ssg，20 文件 23 项|
|历史测试身份审计|PASS|npm run test:inventory，154 项映射及负例保护|
|Chromium 定向 E2E|PASS|17 项，含真实文件选择、下载、模式、诊断、指南及全工具布局|
|WebKit 定向 E2E|PASS|17 项，同上|
|Firefox 定向 E2E|BLOCKED|17 项启动失败，均报 Could not find profile folder；未进入页面行为验收|
|076 真实往返探针|部分 PASS|Chromium 已选中真实命中原文相等且旧输出为空；禁用缓存、未选中对照通过。WebKit 未命中且空白；Firefox 仍启动失败|
|真实设备/系统文件管理器、读屏|BLOCKED|尚无实体键盘、VoiceOver、iPhone 或真实用户保存位置验收|

两种可用引擎实际选择包含中文、9007199254740993 和 1.2300 的 JSON 文件，精确压缩后输出完全保留数值写法。Playwright 下载事件的建议文件名均为 converted.json，读取实际临时下载文件字节与 UTF-8 预期完全相等。另测错误扩展、无效 UTF-8、400,001 字节、100,001 码元、BOM、空文件、旧下载失效和浏览器存储不变。组件覆盖取消、超时、编辑、IME、离页迟到响应、固定名称及 URL 复用回收与下载创建异常。

Node 24.21.0。对本次预览产物运行 e2e/json-formatter-file.spec.ts、json-formatter-exact.spec.ts、json-guide.spec.ts、conversion-diagnostics.spec.ts、tool-page-layout.spec.ts，合计 51 项，34 通过、17 启动失败。未运行全量 E2E。外部请求由既有 Playwright 公共夹具拦截并检查，预览未触发第三方请求。生产统计、真实账户事件及第三方同文档读取边界仍须独立验收。

临时本机日志与摘要如下。

- /tmp/tox077-e2e/results.json · SHA-256 be8ffbd71b089a0cf7a161849aaf9ad2e8e0901f9715f91772d7896bebc8a2b6
- /tmp/tox077-history.log · SHA-256 79f36effe9ff5c629ae7b05d9cceeae0edffde7268e13695e51e8e8436b53a8c
- /tmp/tox077-vitest-final.log · SHA-256 16789cc94f0c151b3e52610026463e20255c17e59bb42f9ae2827c7c03e88792
- /tmp/tox077-ssg-final.log · SHA-256 82039b1d15d6fb17fcb8009e7a1ecee01af57b804923d3231f0c17918dd2fe63

## 结论

本地功能完成，Chromium 与 WebKit 定向验收通过。Firefox 环境阻塞及 075 真机/辅助技术、071 第三方脚本风险继续单列。无新增依赖、应用存储、路由调整、正式构建、Git 提交或部署。发布维持 NO-GO。
