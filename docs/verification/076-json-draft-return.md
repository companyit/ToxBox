# 076 JSON Formatter 返回草稿验收

2026-12-24。基线 checkpoint/product-011-json-guide，HEAD 8a139cbcb32bbd0c3230812179678287a38d58cd。基于负责人本轮实施授权，新增显式原文档缓存恢复选择。原工作区研究与验收文档保留。

## 本地功能与实际验证

|项目|结果|证据|
|---|---|---|
|类型与本地预览构建|PASS|npm run build:preview，Vue 应用及测试类型通过、生成 38 份 HTML|
|单元与组件|PASS|npm run test:vitest，73 文件 519 项；含新增 4 组 JR 生命周期判定|
|静态页面|PASS|npm run test:ssg，20 文件 23 项|
|历史身份审计|PASS|npm run test:inventory，154 项映射及负向检查|
|Chromium 定向浏览器|PASS|16 项，JSON 指南、模式、诊断和全站工具页布局|
|WebKit 定向浏览器|PASS|16 项，同范围；原默认 Tab 限制仍保留|
|Firefox 定向浏览器|BLOCKED|16 项均未进入页面测试，启动时报 Could not find profile folder；未重装、未更改系统配置|
|真机与读屏|BLOCKED|075 的真实键盘、VoiceOver 与 iPhone 仍缺实际证据|

Node 24.21.0。定向浏览器使用本次预览构建、项目原 Playwright 配置，执行 e2e/json-formatter-exact.spec.ts、json-guide.spec.ts、conversion-diagnostics.spec.ts 与 tool-page-layout.spec.ts 三项目，合计 32 通过、16 启动失败。此次未运行全量 E2E。首次沙箱回环监听 EPERM，随后经授权执行本地测试。

## 独立文档真实往返

[076 探针](../specs/076-json-draft-return/history.mjs) 使用本地预览、合成输入、可信 pageshow.persisted 和独立文档标识，原文仅在测试页生成，回环记录布尔值。探针只使用本地预览文件；测试自身使用 sessionStorage 记录步骤及实例标识，应用未新增存储。每组均返回 JSON 后再前进。

|环境|真实缓存命中|原文逐字恢复|旧输出清空|结论|
|---|---|---|---|---|
|Chromium 默认缓存、已选中|是|是|是|PASS|
|Chromium 显式禁用缓存、已选中|否|否，空白|是|PASS，原文不可恢复|
|Chromium 默认缓存、未选中|是|否，空白|是|PASS，默认清空|
|Firefox|未到达页面|未验证|未验证|BLOCKED，原生启动无回传，Playwright 启动和 /private/tmp 重试均报配置目录错误|
|WebKit 已选中|否|否，空白|是|PASS，缓存命中能力 NOT VERIFIED|

本轮修复的是 074 的真实缓存命中后原文被页面主动清除的问题。缓存未命中时仍无法恢复，074 历史无条件相等目标保留为历史失败。076 替代验收要求是只有用户显式选择且恢复原文档才保留输入，模式及缩进由组件测试验证；旧结果需重新处理。没有保证浏览器一定命中缓存。

## 结论

本地功能实现完成。Chromium 和 WebKit 定向回归通过，Firefox、真实 Safari 键盘与读屏、iPhone 仍阻塞，WebKit 真实缓存命中未验证。071 既有第三方脚本、旧端片段风险及外部审核门禁未关闭。无新依赖、持久存储、路由变更或生产部署，发布维持 NO-GO。
