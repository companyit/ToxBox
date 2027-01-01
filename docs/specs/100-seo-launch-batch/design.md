# 设计

- `getToolCategory(routeName)` 从真实工具目录查询，未知路由返回undefined，页眉处理目录自身、工具页使用同一函数。SEO面包屑也以目录映射为准。
- `indexing.ts` 显式批准集合及逐页维护日期，`pages.ts` 通过批准项提供lastModified字段。2026-12-27对应工具结构化数据更新、当前35工具的目录/关于内容维护、首页035快捷入口与隐私页明示日期；后续显著内容或结构化数据变更才更新相应日期，拒绝构建动态时间。
- `site-release.json` 同步14新增明确授权的路由名称，`resolveSeoEnvironment` 保持白名单严格一致及正式origin校验。广告与敏感隔离独立于索引。
- 正式工具图谱使用真实heading、description、记录的常见问题；分类与首页保持原语义。共享head模型继续用于SSR/client，预览模式无canonical、无结构化数据、无sitemap/robots。
- SSG生成XML及严格校验复用批准页集合与lastModified，拒绝错误标签/命名空间/重复URL/错误日期；增加可单独执行的生成/校验测试并同步独立发布门禁。正式产物目录不写入，必要时测试隔离候选。
- public资源清单和发布建议写入验收报告；Adsense与Analytics开关保持false。
