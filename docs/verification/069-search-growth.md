# 069 搜索入口验证

2026-12-20 · TASK-PRODUCT-008。接收 [068](068-firefox-regression.md)。开工时工作区干净，HEAD `91b03fcba27055c1086048d4c0f8aabc8bb75848`，Node 24.21.0。[规格](../specs/069-search-growth/spec.md) · [设计](../specs/069-search-growth/design.md) · [任务](../specs/069-search-growth/tasks.md)

## 范围和结果

- SG1 对照两份本地正式构建和本轮预览，交付[审计](../product/seo-baseline-audit.md)和[市场矩阵](../product/search-opportunity-matrix.md)。两个 `npm run build` 均完成类型检查、候选构建及打包校验。前后包 SHA-256 分别为 `8c5bd2c1542f8a13c060663b85ed32da8cef940de0fe9529837c85c250adbf05` 和 `437a44c296436bb2c74d036d8856f353ce92f60319f20591282ca281e05e4035`，不同包含各自构建标识。未上传。
- SG2 仅修改 [页面元数据](../../src/data/pages.ts)、[静态指南](../../src/data/toolGuides.ts)及[共享布局](../../src/components/layout/ToolPageLayout.vue)。JSON 指南纠正旧的勾选说明，CSV 指南展示双向读写的实际变化。新加 [2 项静态页回放](../../tests/ssg/searchGuides.test.ts)，从 HTML 取出示例并调用实际转换函数。未改变操作区、核心代码、诊断、路由、依赖、锁、索引、统计和广告。
- SG3 交付[观察计划](../product/search-growth-plan.md)与[指标边界](../product/commercial-metrics-plan.md)，并追加[产品需求](../product/requirements.md)、[提案](../product/next-product-investment-proposal.md)与[积压](../product/product-opportunity-backlog.md)。市场证据为英文公开资料和地区任务样本，未取得账户数据。

## 检查记录

|检查|证据|
|---|---|
|静态产物与链接|逐份解析 38 个 HTML，校验 SSG、单页 head、正文及每个站内锚点的目标。两版正式 robots.txt 与 sitemap.xml 经 cmp 一致，24 个正式索引地址含 19 工具，11 工具继续排除。预览与正式 30 组标题、H1 和描述相同。优化后各 601 个站内链接含重复，零断链。|
|移动与资源|375 × 812 离线回放两版共 60 次，30 页均无横向溢出或操作区下移。本地 HTML、CSS、JS 请求文件数不变，按请求逐文件 gzip 后增加 241–384 B。外部脚本被拦截。逐页测量与限制见审计。|
|三引擎补充演练|Chromium 156.0.8078.4、Firefox 157.0、WebKit 27.2，320 × 740 预览，逐页读取指南样例，执行两种压缩、长整数、重复键和缺值定位、表格展开及按表头反向读取。两次按 Enter 跨页，路径正确、输入清空，无页面级异常、外部请求或水平溢出，3 组通过。|
|类型与逻辑|`npm run type-check` 含新增测试通过。`npm run test:vitest` 单元及组件 72 文件 509 项通过。|
|静态测试|`npm run test:ssg` 在本次预览产物执行，20 文件 23 项通过，含新增的 2 项。|
|历史映射|`npm run test:inventory` 154 项通过，原文件摘要、唯一归属、缺项及重复负向夹具符合预期。|

## 浏览器全量门禁

初次沙箱内监听本机 4177 被拒。授权本地预览后，首轮 Chromium 380 项通过，但 Firefox 在加载页面前报 `Could not find profile folder`。中止该轮，退出 130，端口已释放。[首次运行记录](evidence/m106c3/runs/2026-12-20T09-21-56.091Z-2414/run.json)

仅设置测试进程的 macOS 临时主目录，最小探测确认 Firefox 157.0 能启动。复验指令如下，使用项目既有浏览器缓存与配置。没有修改用户浏览器配置、关闭安全限制或改动断言。

```sh
mkdir -p '/private/tmp/069fx/Library/Application Support/Firefox/Profiles' /private/tmp/069fx/Library/Caches/Firefox
CFFIXED_USER_HOME=/private/tmp/069fx npm run test:e2e
```

完整复验退出 0，耗时 747.908 秒（含构建），端口已释放。Chromium、Firefox、WebKit 各 380 项，共 1,140 项全部通过，0 失败、跳过、重试或不稳定项。逐项检查各只有一次 passed 结果。首轮与复验按文件、套件、用例标题、引擎组成的 1,140 个唯一身份完全一致。两轮 build-sha256.json 相同。相对已接受的 HEAD，e2e、tests/helpers、Playwright 配置及锁文件无变化。068 的本地逐项结果文件未随当前检出提供，覆盖核对以该 HEAD 的未改测试集及本轮两份清单为准。

[本地运行摘要](evidence/m106c3/runs/2026-12-20T09-27-12.404Z-4853/run.json) · [逐项结果](evidence/m106c3/runs/2026-12-20T09-27-12.404Z-4853/results.json) · [输入与产物摘要](evidence/m106c3/runs/2026-12-20T09-27-12.404Z-4853/build-sha256.json)。证据目录沿用项目本地忽略规则。

## 交付结论

本地工程验收通过。`git diff --check`、新增文件行尾与本轮文档相对链接核对通过。三份追加文件均保留 HEAD 全文前缀，暂存区空。未核验线上抓取、真实收录、搜索访问、操作完成率、广告数据、真机或真实网络性能。建议经独立发布批准后先核验规范页、收录和统计覆盖，再比较两个完整 28 天窗口。等待负责人验收。未提交、推送、合并、部署或启动 BOOTSTRAP-010。
