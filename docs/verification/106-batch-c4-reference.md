# Batch C4（106）实用速查与工作流内链验收报告

验收日期 2026-12-28。范围依据 [开发手册 C4](../product/codex-feature-development-plan.md) 和 [106 规格](../specs/106-batch-c4-reference/spec.md)。负责人此前批准保留 E3 未验证事项，本轮继续维持商业配置关闭。

## 1. 交付结果

| 工具 | 本轮参考重点 |
|---|---|
| JSON 格式化 | 精确模式、长整数、重复字段、语法定位及限额 |
| CSV/JSON | 前导零、字段引用、记录路径、Excel 科学计数法与类型边界 |
| 图片转换 | JPG/PNG/WebP、比例、透明度、体积与格式错误 |
| PDF 合并 | 页序、页码区间、文件限制、重复文件及文档功能 |
| PDF 压缩 | 无损与图片模式、节省比例、原件回退、质量边界 |
| Excel/CSV | 文本编号、公式、工作表选择、预览与下载 |
| CSV 查看 | 表头、大小写、跨页导出、剪贴板限制 |
| Cron 预览 | 五字段、UTC、步长、星期和日期匹配 |
| IPv4 子网 | CIDR 掩码与主机数、归一化、/31 和 /32 |
| URL 编解码 | 百分号编码表、完整 URI 与组件、表单语义 |

共 43 条速查、40 条排障、20 条边界说明。内容在指南下方统一渲染，原功能操作区和每页既有 FAQ 保留；新增语义表头、可定位区块、窄屏换行和打印隐藏样式。选择依据既有投资优先级、公开落地页验证、办公工作流以及手册要求的三类开发速查，未接入真实搜索量。

35 个工具各三条相关工具链接共 105 条，增加上游、下一步、核对、互补或独立操作角色。链接目标、顺序与可访问名称沿用既有目录；主动接力仍从结果操作区发起。链接不传递原文或文件内容。

## 2. 主要修改文件

- `docs/specs/106-batch-c4-reference/{spec,design,tasks}.md`、`docs/product/requirements.md`、`docs/architecture/decisions.md`、开发手册、项目进度和本报告。
- `src/data/toolReferences/`（十份专属数据和共享类型）、`src/components/tools/ToolReference.vue`、`src/components/layout/ToolPageLayout.vue`、对应十个 `src/views/pages/*Page.vue`。
- `src/data/relatedTools.ts`、`src/data/indexing.ts` 以及 `tests/unit/seoGrowth.test.ts`。所有 33 个正式索引工具页均增加可见工作流角色，因此维护日期更新至 2026-12-28；其余五个正式索引页日期保留。正式索引数仍为 38。
- `tests/unit/toolReferences.test.ts`、`tests/ssg/toolReferences.test.ts`、`e2e/batch-c4-reference.spec.ts`、`e2e/json-guide.spec.ts`。

## 3. 验收证据

| 检查 | 实际结果 |
|---|---|
| 类型检查及预览构建 | 通过；43 个 HTML，使用 dist-ssg |
| 单元测试 | 468 项通过 |
| 组件测试 | 152 项通过 |
| 静态 SSG 测试 | 27 项通过 |
| 迁移库存 | 154 个旧用例身份、原摘要与重复/缺项拒绝验证 |
| 静态内容 | 10 个专属参考区、35 个工作流、105 条链接且语义表头及描述 ID 完整 |
| SEO | 全部 43 页 noindex,follow，无 canonical；正式 33 工具真实 FAQ 图谱和 38 页索引资格通过测试 |
| Chromium / WebKit 浏览器 | 36 项全部通过，含 35 工具相关链接、320px 参考区、资源隔离、打印、JSON 指南及 Batch B 接力/首屏/快捷搜索回归 |
| 隔离与隐私 | 10 份参考正文分别位于独立路由脚本；广告及统计关闭，广告脚本页 0；推荐关闭且 0 已批准商业报价 |

参考正文所属路由客户端脚本实测为 6,909–19,027 字节，gzip 3,565–7,817 字节（包含该路由现有业务代码，为整块大小）。浏览器请求测试证明只加载当前选定工具的参考正文，首页及未选文本清理工具无十份参考正文的路由脚本请求。详见 [资源清单](evidence/106/route-resources.json)。

回归中发现 TypeScript 对规划工具联合类型的直接访问错误，已通过 preview 类型收窄修复并重新构建。此前 JSON 指南的自动化点击工具会在真正指针事件之前把滚动 8px 改为 0px；通过事件记录确定自动化行为，改为在已验证可命中的控件中心发送指针事件。既有测试也遗漏原生 FAQ summary 键盘焦点，现验证全部 FAQ 的正、反向焦点顺序。初轮失败日志和最终复验分开保存。

## 4. 隔离与未验证事项

本次仅使用既有依赖及本地 preview 构建，无生产部署或打包操作。锁文件 SHA256 与 E3 完全一致；正式 dist 仍有 381 个文件，未执行写入正式 dist 的命令，本次文件清单摘要另记（历史报告采用的摘要序列化方法未复用，不直接比较不同格式摘要）。广告、GA、推荐配置、CMP 集成均无启用操作。

Firefox 两次尝试在页面加载前出现 `Could not find profile folder`，更换 TMPDIR 后仍无法启动，该引擎本轮留待环境恢复后验证。仍待真实搜索引擎收录、GSC 点击和展示、广告审批或收入验证、正式环境更新、实体手机、人工读屏，以及不同目标调度器和表格软件实际兼容性验证。以上不计入本地已通过项。

## 5. 本地体验

[JSON 格式化速查](http://127.0.0.1:4186/developer/json-formatter/#tool-reference) · [CSV/JSON](http://127.0.0.1:4186/office/csv-json/#tool-reference) · [Cron](http://127.0.0.1:4186/developer/cron-preview/#tool-reference)。

[类型](evidence/106/type.log) · [单元](evidence/106/unit.log) · [组件](evidence/106/components.log) · [SSG](evidence/106/ssg.log) · [库存](evidence/106/inventory.log) · [构建](evidence/106/build.log) · [隐私](evidence/106/privacy.log) · [商业配置](evidence/106/commercial-audit.log) · [初轮浏览器](evidence/106/browser-regression.log) · [Firefox 重试](evidence/106/browser-final.log) · [最终浏览器](evidence/106/browser-accepted.log) · [正式目录清单与锁摘要](evidence/106/dist-digest.json)。
