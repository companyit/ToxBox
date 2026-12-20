# 070 本地发布阻塞验证

2026-12-20 · TASK-PRODUCT-010A。接受 [009 审计](../product/launch-readiness-audit.md)，维持 **NO-GO**。本轮没有线上请求验证、用户数据、真实广告流量、服务器变更或部署。[需求](../specs/070-launch-blockers/spec.md) · [设计](../specs/070-launch-blockers/design.md) · [任务](../specs/070-launch-blockers/tasks.md)

## 来源与范围

开工时 main，HEAD `91b03fcba27055c1086048d4c0f8aabc8bb75848`，Node 24.21.0。008、009 留下 22 个工作区文件。开工版本在本地 `.ci/product010a/original/` 留存，用作历史对照。正式包来自含未提交改动的工作区。编号 070 开工时空闲。

|事项|根因|修复与验收边界|
|---|---|---|
|LR1 地址|预览按文件存在与否直接返回 HTML，目录与文件别名落在不同客户端路由。|[页面目录](../../src/data/pages.ts)按已知路径识别目录、显式文件及缺斜杠地址。[预览](../../vite.config.ts)先校验目标，再处理外部请求并返回 308。读取目录文件不重复执行规则。[客户端入口](../../src/main.ts)在挂载前用 replace 处理直接返回文件的情况。保留普通查询、重复项、空值、编码、锚点。旧首页工具书签依旧按原契约迁移。|
|LR2 隔离|HTML 中带 src 的广告加载早于 JS 判断，旧统计逻辑把未知地址映射为 404 事件。|[SSG](../../scripts/ssg.mjs)只生成无 src 的非执行声明，[审计器](../../scripts/adsense-ownership.mjs)拒绝提前激活。[head](../../src/utils/seo.ts)在规范路由接管后加载许可脚本，不发送 Referer。[敏感路径](../../src/utils/sensitivePages.ts)、[路由守卫](../../src/router/index.ts)和[统计](../../src/utils/analytics.ts)共同处理跨文档隔离。GA 仅允许正式来源上明确列出的 7 个普通页和 9 个工具，未知、带查询及敏感页面不启动。广告四页配置未改。|
|LR3 发布入口|旧测试只检查 28 HTML、20 工具，无法发现同数量换页。|[原入口](../../tests/release/build-entry.test.mjs)使用[独立批准集合](../../tests/release/approved-pages.mjs)对照路由、页面目录、文件、工具入口、H1、索引、canonical、站点地图及 HTTP。保留原 Worker、下载、预览选址和定制目录测试。[正式 SEO 测试](../../tests/release/seo-growth.test.mjs)分别检查静态声明和运行时加载，增加静态 src 注入拒绝。|
|LR4 披露与恢复|关于及条款仍写广告未接入，隐私说明缺少后增工具，JSON 仅在 pagehide 撤销结果。|[关于](../../src/views/pages/AboutPage.vue)、[条款](../../src/views/pages/TermsPage.vue)、[隐私](../../src/views/pages/PrivacyPage.vue)及[首页摘要](../../src/views/HomeView.vue)区分脚本加载、展示和审核。补充本地文件、取消与清理、缓存及设备边界。[JSON 页](../../src/views/JsonFormatterView.vue)保留 pagehide 撤销结果的旧契约，收到已缓存文档恢复事件时重置输入。未改变解析和转换。|

## 可复现检查

先用项目 Node 和已装浏览器执行 `npm run build:preview` 与 `npm run build`。正式候选绑定工作区和已有预览产物摘要。变化后需要重新生成，不能混用旧 receipt。以下会启动本机服务的测试顺序运行，避免端口冲突。浏览器证据仅用合成文本、合成文件与受控请求。Firefox 沿用 008 验证过的进程临时目录 `CFFIXED_USER_HOME=/private/tmp/069fx`，未改用户浏览器配置。

|检查|实际结果|
|---|---|
|类型与构建|两模式均含 `npm run type-check` 并通过。正式 345 个站点文件，预览 343，两者各 38 个 HTML。正式构建执行生成、tar 解包、摘要逐文件对照及包校验。|
|逻辑、静态及映射|`npm run test:vitest` 72 文件 509 项、`npm run test:ssg` 20 文件 23 项、`npm run test:inventory` 154 项通过。原统计用例保留初始化、去重与脱敏，改为显式拒绝未知地址并验证带查询时不加载。[统计断言](../../tests/components/analytics.test.ts) · [广告断言](../../tests/components/adsenseOwnership.test.ts)|
|部署包负向验证|`node --test --test-concurrency=1 tests/release/package.test.mjs` 17 项通过。含预览包拒绝、缺失、损坏、额外文件、链接、重复 ID 和错误摘要。|
|脚本审计|`node scripts/check-adsense-readiness.mjs production dist` 和 `node scripts/check-adsense-readiness.mjs preview dist-ssg` 各检查 38 页、152 个页脚入口、30 份指南。仅正式版首页、办公分类、开发分类及关于页有广告声明。|
|定向三引擎|`node --test tests/release/path-isolation.test.mjs` 4 项通过（总测试和 Chromium、Firefox、WebKit 三子项），无失败、跳过或重试。[用例](../../tests/release/path-isolation.test.mjs)|
|独立预览核验|noindex 预览在独立回环端口逐页比对正文，37 个 200、73 个 308、7 个 404，包括不应存在的 robots 和 sitemap。正式候选另核对 37 个 200、73 个 308 及 7 个错误地址。|

### 定向矩阵与首轮问题

- 每引擎禁用脚本访问 37 个正式目录、37 个 index.html 地址及 36 个缺尾斜杠地址，逐项检查状态、单跳、查询、片段及 H1，核对未知别名、404 和缺失资源。无脚本仅验证正文及导航，转换需 JavaScript。
- 再模拟正式来源直接回送文件。所有站内响应来自已校验的本地候选，外部请求只接受精确的两个脚本 URL 并返回本地标记。逐页核对规范入口、带查询和不带查询的文件别名、挂载路径、请求数量、来源及正文、统计队列和操作区。核实 21 个敏感工具无第三方请求，30 个工具无广告，未知地址均未继承许可。覆盖旧锚点到 2FA、首页与工具跨组、同标签前进后退。
- 首轮连续直达测试在 Firefox 第 15 个地址停留于 PDF 拆分文件别名，反向探针第 15 个变为时间戳。现象与 068 的单标签导航频率限制相符，未证明特定浏览器内部原因。改为每组独立直达使用新标签，保留同一标签的真实历史导航和所有原断言，未放宽超时或重试。
- 合成 pagehide 与 persisted pageshow 验证 JSON 结果撤销、暂留输入及恢复时重置。CSV 实际触发合成下载，验证离页撤销一次 Blob URL、清空输入与结果。原图片批处理、图片转 PDF、表格下载用例核对取消、保留原输入、失效及离页处理。缓存事件模拟不替代真机命中缓存或真实文件系统验收。

### 正式候选记录

本地移交 ID `toolhug-20261220133030271-2ac704db`。独立 `release-candidate.mjs verify` 和 `release-package.mjs verify` 均通过，归档另以 shasum 复核。本地原始日志另存 `.ci/product010a/evidence/`，不得将移交记录或日志放到公开站点。

|SHA-256 对象|值|
|---|---|
|receipt|`66e48eebae19bd2d4d71f36e3a39feacb9508238a4c45f2d1fdafc3de62c5aac`|
|manifest|`381de2df56c05552f6203788b34f5bdd0c0873cb77552375fa4b14c23092406a`|
|tar.gz|`3241ab2ba7cfe4029439d9f4ee938e12a625e937dc51b30c375967b05d0e96f2`|

## 全量回归和原门禁

第一轮 `npm run test:e2e` 为 1,137 通过、3 失败。三个引擎均在原 `json-formatter-exact.spec.ts` 检出 pagehide 过早清空输入。修正产品事件处理顺序，保留既有断言。未删除、跳过或放宽任何 E2E。保留[首轮结果](evidence/m106c3/runs/2026-12-20T10-19-34.716Z-12028/results.json)。

修复后重新构建预览并以原命令完整执行，耗时 763.616 秒，端口已释放。Chromium、Firefox、WebKit 各 380 项，合计 **1,140 项通过**。与 008 的 `2026-12-20T09-27-12.404Z-4853` 按文件、套件、标题与引擎逐项比较，1,140 个唯一身份完全相同。两轮 E2E 目录、辅助文件、配置和锁文件摘要均与 008 一致。最终每项仅有一次 passed 结果，失败、跳过、重试及不稳定项均为 0。[运行摘要](evidence/m106c3/runs/2026-12-20T13-25-37.082Z-14159/run.json) · [逐项结果](evidence/m106c3/runs/2026-12-20T13-25-37.082Z-14159/results.json) · [本地摘要](evidence/m106c3/runs/2026-12-20T13-25-37.082Z-14159/build-sha256.json)

正式包原入口 `node --test --test-concurrency=1 tests/release/build-entry.test.mjs` 6 项通过。验证 38 HTML、30 工具、19 可索引、11 排除、24 sitemap，另验所有目录与跳转、披露文本、错误索引及集合反例。原图像裁剪、PDF 整理、JSON/YAML Worker、预览目录及自定义目录流程保留。未使用 009 的临时副本。

`node --test --test-concurrency=1 tests/release/seo-growth.test.mjs` 6 项通过。独立正式候选 `seo-1797773908313` 与最终 dist 逐文件一致。Chromium、WebKit 核对原始及交互后 head、导航清理和加载次数，负向夹具拒绝提前激活、错误标记和不合规脚本。最终原入口与 SEO 证据分别保存在上述本地证据目录下同 ID 子目录。浏览器证据及中间产物沿用本地存放方式。

## 关闭与后续授权

本地关闭 L4 规范入口和隔离、L6 原测试门禁、L7 对外披露。开工前 22 个工作区文件逐个比对，产品文档以原文为前缀，原有页面文案与 069 交付保留。Git 差异、文档链接及新增文件行尾检查通过。暂存区为空。

**继续 NO-GO。** 真实托管对外部文件别名与内部 index 的区分、CDN、TLS、错误响应、实际同意流程、自动事件、广告审核、真机辅助技术及已验证线上回滚点均未签收。需负责人按[决策单](../product/launch-decision.md)提供脱敏配置、受控核验环境及权限范围、账户状态、签收人和旧包摘要。未修改生产配置、广告或 DNS。未提交、推送、合并、部署或启动 BOOTSTRAP-010。等待验收及 010B 独立授权。
