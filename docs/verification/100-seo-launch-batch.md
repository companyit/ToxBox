# SEO 起飞包（Batch A1、A3、C1～C3）验收

2026-12-27。按负责人明确授权执行指定批次，依据 [开发手册](../product/codex-feature-development-plan.md)、[100规范](../specs/100-seo-launch-batch/spec.md)。全部可执行本地验收通过。

## 1. 实际变更

|批次|结果|
|---|---|
|A1|工具目录新增统一 `getToolCategory`，页眉、工具面包屑和SEO面包屑复用。21办公及14开发工具逐一断言，修复 file-translation、image-ocr、pdf-compress、excel-csv、csv-viewer 漏高亮；普通页面和未知路由无误分类。|
|C1|16工具搜索标题和描述补齐，描述依据实际能力强调本地处理、不上传及适用的精度保留，所有42规范页标题和描述唯一。|
|C2|33正式可索引工具输出单一 JSON-LD 脚本内的三节点图谱：BreadcrumbList、WebApplication、FAQPage。WebApplication 为免费、All，办公 BusinessApplication、开发 DeveloperApplication，无评分评论字段；FAQ逐项与静态正文及toolGuides问答完全一致。首页 WebSite、目录 BreadcrumbList 保留。|
|C3|正式索引24→38（增加14工具、总计33工具及5普通页），对应配置和独立验收清单同步。file-translation、totp、contact、terms、404继续noindex，无canonical或图谱；翻译等待原生模型真实兼容性复核。系统总页面43 HTML、工具35。|
|A3|正式 sitemap 38 loc、38 lastmod，与canonical集合及维护日期逐项一致，确定性输出；preview继续43页全部noindex、无canonical、JSON-LD、sitemap及生产robots文件。|

### 新增正式索引14工具

- 办公7项：image-ocr、pdf-compress、excel-csv、csv-viewer、record-diff、file-diff、markdown-table。
- 开发7项：ipv4-subnet、ndjson、cron-preview、regex-tester、url-query、json-redact、json-diff。

`lastModified` 记录在显式批准页清单供页面模型引用。2026-12-27是本轮工具图谱更新及当前目录/关于页35工具链接、首页035维护日期，隐私正文已明示该日期；仅在对应页面发生显著内容、链接或结构化数据变化时维护。构建时间不参与 sitemap 日期计算。Google说明lastmod应对应显著更新，链接及结构化数据变化可以计入。[Google站点地图规范](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)。

Google已于2026-05-07停止FAQ富摘要展示，本轮FAQPage用于真实通用语义描述。软件富摘要另有评分/评论要求，本项目不存在此类可核验证据，故保留诚实WebApplication标记。[Google文档更新](https://developers.google.com/search/updates) · [软件应用结构化数据](https://developers.google.com/search/docs/appearance/structured-data/software-app)。

## 2. 公开站点与文件体检

通过只读HTTPS GET核查当前生产站点。

|URL|实际状态|内容|
|---|---|---|
|https://www.v7luck.com/robots.txt|200 text/plain|允许抓取并指向正式 sitemap。|
|https://www.v7luck.com/sitemap.xml|200 text/xml|24条loc、0条lastmod，仍是原正式版本。|
|https://www.v7luck.com/seo-health-check-nonexistent-20261227/|404 text/html|未知路径正确返回404。|

[HTTP证据](evidence/100/live-http.json)。现网未部署本轮变更；GSC收录、点击、排名、AdSense审核和收益尚未核验。

### 资源建议（待负责人授权）

当前 `public/` 只有 favicon.ico、favicon.svg、third-party-notices.txt，缺少ads.txt及默认品牌分享图；现有SSR校验也尚未批准og:image资源和标签。

- **ads.txt**：核对AdSense账户实际Publisher ID和DIRECT授权后，建议生成 `public/ads.txt` UTF-8纯文本，在正式根路径 `/ads.txt` 返回200 text/plain。按仓库当前公开配置生成的待核对示例行是 `google.com, pub-2420716265318225, DIRECT, f08c47fec0942fa0`。上线前需同步更新adsTxtConfigured、静态资源白名单及验证规则。此次仅列出建议，未创建文件或更改配置。[AdSense官方ads.txt指南](https://support.google.com/adsense/answer/12171612)。
- **og:image**：建议品牌分享图1200×630px，PNG作为实际分享资源（SVG可保留为设计源），使用现有顺手集Logo、名称、简洁的本地办公工具卖点；推荐路径 `public/og/toolhug-share.png`，正式绝对HTTPS URL为 `https://www.v7luck.com/og/toolhug-share.png`。正式索引页统一输出og:image、og:image:width、og:image:height、og:image:type、og:image:alt，更新SSR/client模型与资源门禁，检查返回200 image/png及实际分享预览；preview沿用无生产OG策略。本轮仅规范建议。[Open Graph规范](https://ogp.me/)。

## 3. 实际测试

|检查|结果|
|---|---|
|npm run type-check|通过，vue-tsc含测试类型检查。|
|npm run test:ssg|25/25，21文件，含38条sitemap正负测试、35工具导航及真实FAQ可见正文。|
|npm run test:inventory|154项历史测试映射、SHA、唯一owner及缺项/重复负向夹具通过。|
|npm run test:unit|449/449，57文件。|
|npm run test:components|145/145，27文件。|
|npm run build:preview|通过，43 HTML，既有资源预算检查通过。|
|隔离正式模式 node --test tests/release/seo-growth.test.mjs|6/6；独立候选38 canonical、5 noindex、33图谱、38 loc/lastmod，43页×2引擎SSR与hydration一致，无外部请求或错误；拒绝错误日期、缺项、重复schema、错误canonical、未批准广告和统计标记。|
|定向Playwright|12/12，Chromium/WebKit各6项，SEO预览、导航搜索和真实图片/PDF/DOCX接力。|
|预览隐私|43 HTML、172页脚、35指南通过，广告和GA双停。|
|正式产物保留|381文件SHA聚合摘要、26既有handoff及npm锁文件与上一阶段一致。|

首轮单测发现Cron说明采用“无需上传”而测试查找“不上传”，统一表达。首次库存发现DOM环境导入SSG Node资源脚本导致URL scheme错误，拆分为Node环境sitemap测试；避免引入jsdom类型依赖，借助现有XML验证器与确定格式断言。首次隔离正式构建发现033遗留的PdfResultCompress静态/动态混用产生额外转发chunk，SSR清单严格门禁拒绝。将ImageResultPdf内嵌组件改为同样的异步加载，最终资源验证通过，既有PDF工作流定向复测通过。

[类型](evidence/100/type.log) · [单元](evidence/100/unit.log) · [组件](evidence/100/components.log) · [SSG](evidence/100/ssg.log) · [库存](evidence/100/inventory.log) · [预览构建](evidence/100/build-preview.log) · [正式隔离测试](evidence/100/production-isolated.log) · [正式隔离结果](evidence/seo-growth/seo-1798373165265/results.json) · [定向浏览器](evidence/100/browser-target.log) · [预览隐私](evidence/100/preview-privacy.log) · [旧正式产物](evidence/100/release-unchanged.json) · [依赖锁](evidence/100/dependency-lock.json)。

## 4. 修改文件

- 分类：`src/data/tools.ts`、`src/components/layout/SiteHeader.vue`、`ToolPageLayout.vue`。
- 元信息与索引：`src/data/pages.ts`、`indexing.ts`、`config/site-release.json`、`src/utils/seoEnvironment.ts`。
- SEO与SSG：`src/utils/seo.ts`、`scripts/ssg.mjs`、`scripts/ssg.d.mts`。
- 隔离资源修复：`src/components/tools/ImageResultPdf.vue`。
- 测试：`tests/unit/seoGrowth.test.ts`、`tests/ssg/seoGrowth.test.ts`、`tests/ssg/sitemap.test.ts`、`tests/release/approved-pages.mjs`、`tests/release/seo-growth.test.mjs`。
- 文档：100规格/设计/任务、需求、开发手册执行记录、架构决策、路线图及进度。

## 5. 验收结论

SEO100-01～06全部本地可执行验收通过；正式SEO策略通过隔离候选测试，未修改正式dist、既有归档、广告和统计开关，未部署。真实收录、搜索富摘要、CTR、真实手机/人工和Firefox历史未验证事项继续保留，file-translation待兼容性复核再批准索引。
