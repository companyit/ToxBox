# Batch C5（107）长尾工具预设落地页验收

验收日期 2026-12-28，依据 [开发手册](../product/codex-feature-development-plan.md)、[规格](../specs/107-batch-c5-presets/spec.md) 与 [设计](../specs/107-batch-c5-presets/design.md)。本轮选择手册允许的三个试点，利用既有 E3 已核验的两类核心工具及 C4 的精度和表格场景依据；实际长尾流量及排序仍待 GSC 验证。

## 1. 功能交付

| 落地页 | 真实默认配置 | 合成例子关键结果 |
|---|---|---|
| [CSV 转 JSON 保留前导零](http://127.0.0.1:4186/office/csv-to-json-leading-zeros/) | CSV→JSON、对象数组、首行表头 | 员工编号 000123、物料编码 00109、长编号 9007199254740993 均以字符串输出 |
| [嵌套 JSON 展开为 CSV](http://127.0.0.1:4186/office/nested-json-to-csv/) | JSON→CSV、严格解析、展开非空对象、根路径、嵌套示例 | profile.city、profile.team 展开成列，数组保留 JSON 文本 |
| [大整数 JSON 精确格式化](http://127.0.0.1:4186/developer/json-bigint-formatter/) | 精确原文模式、两空格 | 9007199254740993、123.4500、1e30 保留原文写法 |

三页复用现有转换器及结果组件，用户可以主动填入示例、转换、复制、下载、清空或调整模式。预设页均有独立标题、H1、描述、步骤、示例、注意事项及两条 FAQ；父工具新增专用场景链接，预设可回到完整工具。清空及重新进入恢复预设，原工具仍显示原有默认模式。页面跳转和刷新清除当前输入；示例不会覆盖用户输入。

## 2. SEO 与隐私

35 个工具目录身份保留，新增三个预设页面，正式候选索引清单由38增至41，静态 HTML 总数由43增至46（含404）。正式 SEO 纯模型逐页输出独立 canonical、BreadcrumbList、WebApplication 及与正文一致的 FAQPage；正式 sitemap 模型验证41条路径及维护日期。preview 全部 noindex,follow、无 canonical、无正式 sitemap。原 totp 和 file-translation 索引状态保留。

三条新路由均进入敏感路由隔离策略，未添加广告许可，也未添加 GA 许可。真实浏览器回归使用公共诊断器阻断并统计外部请求，静态审计验证38个工具及预设指南、184个页脚信任链接、46份页面无广告槽、商业推荐、CMP或第三方脚本。依赖锁及正式 dist 的381文件清单摘要与106记录一致。

## 3. 修改范围

- `src/data/toolPresets.ts`、`pages.ts`、`indexing.ts`、`tools.ts`、`toolGuides.ts`、`src/router/routes.ts`、`config/site-release.json`。
- `src/components/layout/ToolPageLayout.vue`、`SiteHeader.vue`、`src/views/pages/CsvJsonPage.vue`、`JsonFormatterPage.vue`、`src/views/JsonFormatterView.vue`。
- `src/utils/seo.ts`、`sensitivePages.ts`、`scripts/ssg.mjs`、`scripts/check-adsense-readiness.mjs`。
- 单元、SSG和浏览器新增用例及现有显式页面数/索引数测试更新；旧迁移身份与历史测试标题保留，正式发布测试清单同步更新（本轮未执行正式发布构建）。
- `docs/specs/107-batch-c5-presets/`、产品需求、架构决策、手册、进度及本报告。

## 4. 本地验收

| 检查 | 实际结果 |
|---|---|
| 类型检查 | 通过 |
| 单元测试 | 473项通过 |
| 组件测试 | 152项通过 |
| 旧用例库存 | 154项映射通过 |
| 预览构建 | 46份HTML成功 |
| 静态SSG | 28项通过 |
| Chromium/WebKit 浏览器 | 50项全部通过，含3个预设实际转换及刷新、无JS、直达SEO、资源以及B/C4回归 |
| 隐私及商业审计 | 通过，广告、GA、推荐均关闭 |

首轮双引擎浏览器回归35项通过、1项失败，WebKit 从非敏感分类的通用 JSON 页面进入敏感预设时触发完整文档导航，测试提前读取即将卸载的旧执行上下文。修正测试等待目标路径和控件启用后，再检查 hydration；产品隔离策略保留。最终双引擎50项通过，日志与首轮分开保存。

## 5. 未验证事项

Firefox 上轮因本地浏览器临时 profile 启动失败保留，本轮针对已可执行的 Chromium/WebKit。正式构建产物、正式环境、真人/实体手机及人工读屏验收暂保留，未执行正式打包和部署。线上尚未发布新入口，无法验证真实 GSC 收录、曝光、点击及转化；发布后按手册观察30～60天，使用 E3 聚合复盘记录。图片转换/PDF等其他长尾候选等待试点数据后评估。

## 6. 证据

[类型](evidence/107/type.log) · [单元](evidence/107/unit.log) · [组件](evidence/107/components.log) · [库存](evidence/107/inventory.log) · [预览构建](evidence/107/build.log) · [SSG](evidence/107/ssg.log) · [隐私](evidence/107/privacy.log) · [商业审计](evidence/107/commercial-audit.log) · [首轮浏览器](evidence/107/browser.log) · [最终浏览器](evidence/107/browser-accepted.log) · [正式dist及依赖锁摘要](evidence/107/dist-digest.json)。
