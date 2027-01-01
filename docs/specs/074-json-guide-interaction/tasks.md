# 074 验收清单

- [x] 基线保护、读取 073、复现 072。
- [x] JG1–3 页内指南、焦点、状态、深链和兼容性验证。
- [x] JG4 独立往返、真实命中与未命中严格断言已执行。
- [x] 全量门禁及差异审查，保留首次失败和两轮修复记录。
- [ ] 独立文档返回原文相等 FAIL，需负责人裁决离页策略。
- [ ] WebKit 默认 Tab 和 Shift+Tab FAIL。真实设备、系统设置和读屏 BLOCKED。Firefox 与 WebKit 真实缓存命中 NOT VERIFIED。

[验证报告与本地检查点](../../verification/074-json-guide-interaction.md)。未完整验收，维持 NO-GO。

## TASK-PRODUCT-012 · 2026-12-22

- [x] Safari 27.0 本地页面脚本触发的展开、关闭、焦点、滚动、输入、输出和选区检查 PASS。
- [ ] 真实按键、桌面 VoiceOver、iPhone Safari 与 VoiceOver 验收 BLOCKED。系统和 Safari 键盘设置 NOT VERIFIED。
- [ ] 独立文档返回仍为 FAIL。保留 074 WebKit 对照结果，未用其替代 Safari 人工验收。

见 [075 验证报告](../../verification/075-real-safari-accessibility.md)。

## 2026-12-24 · 076 后续实施

负责人授权调整离页策略。新增默认关闭的原文档缓存草稿保护，Chromium 显式选中时真实缓存命中完整恢复；未选中或未命中仍清空。074 原始无条件相等失败记录保留。后续标准和实际结果见 [076 任务](../076-json-draft-return/tasks.md) 与 [076 验证](../../verification/076-json-draft-return.md)；真机、读屏与发布仍未签收。
