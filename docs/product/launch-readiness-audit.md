# 正式发布就绪清单

2026-12-20 · TASK-PRODUCT-009。负责人接受 [008 验收](../verification/069-search-growth.md)。**暂缓发布**。规范地址上的 30 个工具可用，但直接文件地址、发布门禁、广告披露和生产验收尚未闭环。下列结果来自本机，无生产访问权限假设，未请求线上站点或真实广告。

## 可签收状态

|编号|状态|核对结果和解除条件|
|---|---|---|
|L1 来源|通过|main，HEAD `91b03fcba27055c1086048d4c0f8aabc8bb75848`，Node 24.21.0。开工时 6 个已跟踪文件有未暂存差异，9 个新增文件未跟踪，暂存为空。全部来自 008，包括 069 三份规格、验证、产品研究、源码与测试。068 及之前历史保留。候选包含这些改动，单靠 HEAD 无法复现。|
|L2 构建及包|通过|本地正式、预览、归档解包、候选与包校验通过。前次 008 生产目录与本次 dist 逐文件一致。未把任何本地包判定为线上版本。|
|L3 规范路径|通过|37 个正常页面 HTTP 200 且正文与 dist 一致。全站 38 个 HTML 含 404。两引擎核验静态与交互后 head，375 px Chromium 检查 30 个操作区均启用，无页面横向溢出。|
|L4 文件别名|阻塞|37 个显式 index.html 地址返回 200 后均出现页面不匹配；涉及 21 个隔离工具。需证明正式入口已处理别名，或另批修正并复验。|
|L5 索引与错误页|通过|本机白名单、robots、sitemap、canonical、真实 404 与目录补斜杠符合下表。实际收录、正式 HTTP 响应另验。|
|L6 测试门禁|阻塞|发布入口测试硬编码旧数量而失败。需独立维护正式断言并用原命令跑通。临时副本结果仅作诊断。|
|L7 披露与数据|阻塞|关于、条款与隐私说明存在冲突，隔离范围未完整列明。纠正文案并核实正式统计与广告同意、自动事件和请求字段后签收。|
|L8 托管与安全|待验证|须取得实际生效配置和受控验收记录，覆盖 TLS、根域、缓存、资源类型和拒绝访问。生产状态未知。|
|L9 回滚及发布|需负责人决策|指定冻结版本、旧线上包、执行人与回滚权限。基础设施验收及回滚证据齐备后才可单独批准切换。|
|L10 人工验收|待验证|移动真机、辅助技术、真实下载和页面返回清理待人工签署。未完成前不建议放行。|
|L11 商业范围|需负责人决策|选择[广告策略](ad-monetization-strategy.md)及未满足地区同意时的处理。未核验之前不把当前脚本视作已获准投放。|

## 产物与索引明细

以 [package.json](../../package.json)、[正式配置](../../config/site-release.json)、[显式名单](../../src/data/indexing.ts) 和当前产物为准。历史 Nginx 交付文档中的八条地址、旧构建目录与旧广告状态仅供追溯。

|样本|正式 `npm run build`|预览 `npm run build:preview`|
|---|---|---|
|目录与文件|dist，345 文件|dist-ssg，343 文件|
|正文|37 页及 404，30 份工具指南|相同页面集合，独立静态正文|
|索引|24 页 index,follow，绝对自指 canonical；其余 14 页 noindex,follow 且无 canonical|全 38 页 noindex,follow，无 canonical|
|发现与广告|robots.txt 允许根目录并指向 sitemap.xml，首页所有权标记，4 页广告加载器|无 robots.txt、sitemap.xml、所有权标记及广告加载器|

`dist-csr` 不作发布源。预览不得放在正式来源。统计启动依据发布构建标志、当前 origin 与路由，并非单看 noindex。正式包放在本地仍含广告脚本，离线核验须阻断外部请求。测试站另加访问限制和 noindex 响应头。

以下路由以 `https://www.v7luck.com` 为正式前缀。工具行按分类前缀加表内每一名称并补尾斜杠。每个实际 H1、功能及说明见[逐页表](seo-baseline-audit.md)。

|集合|数量|路径或名称|
|---|---:|---|
|sitemap 普通页|5|`/`、`/office/`、`/developer/`、`/about/`、`/privacy/`|
|sitemap 办公工具 `/office/`|13|image-crop、pdf-organizer、text-workbench、text-diff、image-convert、images-to-pdf、date-calculator、pdf-merge、word-to-pdf、pdf-split、csv-json、text-cleanup、text-statistics|
|sitemap 开发工具 `/developer/`|6|json-yaml、json-formatter、url-encoder、base64、timestamp、uuid|
|排除办公工具|3|file-diff、markdown-table、record-diff|
|排除开发工具|8|2fa、cron-preview、ipv4-subnet、json-diff、json-redact、ndjson、regex-tester、url-query|
|其余排除|3|`/contact/`、`/terms/`、404|

19 个工具与 5 个普通页合计 24，2FA 保留密钥场景排除，其他 10 个后增工具沿用未扩展名单。21 个敏感工具中另有 10 个可索引。索引资格、实际收录、流量分列，后两项未知。

## 路由及隐私风险复现

1. 本地按 receipt 启动已校验候选，GET 全部规范路径，再对 36 个非根路径去掉尾斜杠并加合成查询。均 308 到保留查询的目录地址。未知目录、直接 404.html、缺失 JS、缺失 WASM、未知 API 和非公开元数据路径共 6 项均为 404。robots 为 text/plain，sitemap 为 application/xml。预览进程收到结束信号后外层返回 1，独立 verify 复核通过。普通 Vite 预览和候选预览中间件不同，见 [Vite 配置](../../vite.config.ts)。
2. 在 37 个正常路径后追加 index.html，候选全部 200。再用 Chromium 在正式来源条件下拦截所有请求，本地回放对应文件，外部脚本返回空内容。37 个别名全部出现 hydration 不匹配、客户端显示不存在、尝试启动 GA。首页、两个分类与关于页的原始广告脚本还会先发起请求。规范 `/developer/2fa/` 无第三方请求，而 `/developer/2fa/index.html` 出现标签请求。原因是[路由表](../../src/router/routes.ts)和[隔离路径](../../src/utils/sensitivePages.ts)只识别目录形式。未使用真实输入，没有证据表明用户数据已泄露。线上是否允许访问别名未知。
3. 建议在托管层对**外部请求**的已知文件别名在返回 HTML 前做单跳 301/308 到对应规范目录，保留查询，防止内部 index 解析循环。未知别名保持 404。不得将全站未知地址改写成首页。复验所有别名、规范页、旧首页片段、前进后退和跨组导航。若仅托管层修复，候选预览差异须在交付记录中明确，单独测试生产等价配置。
4. [隐私政策](../../src/views/pages/PrivacyPage.vue) 已说明本地处理、静态请求、剪贴板、Google 服务及地区同意限制。[关于](../../src/views/pages/AboutPage.vue)与[条款](../../src/views/pages/TermsPage.vue)仍称尚未加载广告、将来再更新说明。应区分脚本请求与实际展示。隐私正文应涵盖记录对比、Markdown 表格、JSON 对比与脱敏、NDJSON、URL 参数、正则、Cron、IPv4 等后增场景，并区分粘贴文本与本地文件。核实清空、取消、对象 URL 撤销和后台恢复承诺。
5. 三引擎分别向 JSON 格式化及 CSV 工具输入合成样例，经首页后退，6 次输入为空，均未命中往返缓存。JSON 页的 pagehide 仅撤销结果，不能据此担保缓存恢复时输入也清空。需实机检查。统计代码仅显式设置标准页面参数，首次来源置空。未观察真实第三方自动事件、Cookie、网络载荷或托管日志，禁止以此承诺全站无外部访问。

## 发布与回滚检查单

- [ ] 运维对照[站点片段](../release/nginx-www.v7luck.com.locations.conf)和[通用示例](../release/nginx-static.example.conf)核对真实 server、root、反代、CDN、DNS 与证书。历史记录给出 `/home/toxbox/dist`，当前未确认。验 HTTP 及根域 HTTPS 单跳到 www HTTPS，根域证书须先有效。确认错误页状态、无目录索引和混合内容，公开目录不含源码、映射、凭据、审计及移交文件。
- [ ] 核对 HTML 和 404 禁存或重新验证，robots、sitemap、图标短缓存，带内容指纹的 assets 可一年 immutable。pdf-assets 下同名资源应重新验证或版本化。核对 JS、CSS、字体、WASM 与 Worker 的 MIME、压缩和跨源要求。精确片段有 HTML 缓存与 HSTS，通用示例有长缓存，不能假定已同时生效。核对响应头继承、nosniff、Referrer-Policy、防嵌入和 CSP，先在受控环境评估 Worker、Blob、广告及统计兼容。参考 [NGINX 核心](https://nginx.org/en/docs/http/ngx_http_core_module.html)、[响应头](https://nginx.org/en/docs/http/ngx_http_headers_module.html)、[MDN 缓存](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control)及 [CSP](https://developer.mozilla.org/en-US/docs/Web/Security/Practical_implementation_guides/CSP)，2026-12-20 核对。
- [ ] 负责人冻结可复现的版本，记录 HEAD、未提交差异及新增文件摘要、锁、Node、构建命令、时间、包 ID 和独立摘要。按[手册](../release/runbook.md)复核包，仅公开站点文件。另验当前线上旧包和配置，保留旧指纹资源。建议先在独立目录演练版本原子切换与退回，再审批发布窗口。
- [ ] 操作人记录变更时间和规范路线抽检。若发生敏感页第三方请求、关键流程失败、错误索引、软 404、资源或 TLS 故障，停止放量，按批准权限回退到复核过的整包和配置，刷新 HTML 缓存，再查 37 路由、24 规范页、别名、错误页、资源和隔离。旧包无法核验则禁止拼接。当前没有已证明可回退的线上版本。
- [ ] iOS Safari 与 Android Chrome 真机分别完成 30 页直达快检，重点验两转换器、2FA、图片、PDF 的触控、软键盘、横竖屏、选区、复制拒绝、文件选择、取消、下载、内存压力及后退。用 VoiceOver、TalkBack 和桌面读屏配合纯键盘检查标题、标签、焦点顺序、错误播报、定位、缩放和返回指南。只用合成数据，记录设备、系统、版本、结果和责任人。未以模拟视口代签。

## 本地可追溯记录

- 候选及包 ID `toolhug-20261220100134378-9767856b`，存于本地 `.ci/handoff/`。归档 SHA-256 `fd74cb184e31524067bd47d73062962e362a898427165c367555cbcae2c78d52`，manifest SHA-256 `b68a4ae4aca05e79ac0c4343eb9afc7149ef05b84bed7579a32038d72c1e4baa`。008 包 `toolhug-20261220092207665-7bf6a09a` 独立验证通过，站点文件相同，不能用来回退本次发现的同源缺陷。
- 构建含类型检查。单元及组件 509、SSG 23、历史映射 154 通过。两模式运行 `node scripts/check-adsense-readiness.mjs`，各 38 页、152 项页脚、30 指南通过。发布包测试 17 项、正式 SEO 测试 6 项通过，含 Chromium 与 WebKit 全站 head、模拟广告跨页清理及负向夹具。本轮未重跑 008 的 1,140 项全量回归。
- `node --test --test-concurrency=1 tests/release/build-entry.test.mjs` 在第 30 行实际 38、预期 28 失败，下一行仍预期 20 工具，报告也写死 20。仅在忽略目录 `.ci/product009/entry.mjs` 调整计数、相对导入及输出位置，5 项通过，覆盖图片裁剪、PDF 整理、JSON/YAML、预览目录与 308/404。建议将正式测试改为逐路径比对批准集合，保留 38/30 的独立规模检查。本轮未修改原测试。

## 2026-12-20 · TASK-PRODUCT-010A 本地复核

负责人接受 009。上文为修复前快照，以下按原编号更新。当前仍为 **NO-GO**。证据、失败记录和复现命令见 [070 验证](../verification/070-launch-blockers.md)。

|项目|本地处置|生产签收仍需|
|---|---|---|
|L4 外部文件别名|原预览直接返回 index.html，客户端不认识别名。现在仅以目录清单匹配，常规与候选预览对 37 个文件别名和 36 个缺斜杠地址执行 308。目录内部取文件不触发跳转。裸文件由浏览器在挂载前替换地址。|静态包不携带服务器规则。需核验实际 CDN 和 Nginx 对原始外部请求单跳，内部 index 解析不重定向，无脚本也能访问。|
|L4 脚本隔离|原 head 可在路由前请求广告，统计仅排除敏感项。现改为不可执行声明和路径确认后的受控加载。GA 只允许已知规范路由，带查询的文档与 404 不启动。21 个隔离工具和 30 个无广告工具边界保留。|需受控核对实际响应、重写、缓存、同意及第三方自动事件。本地替身无法验证真实服务行为。|
|L6 发布测试|原 28/20 数量过期。恢复原入口，逐项核对 38 HTML、30 工具、19/11 索引分组和 24 个 sitemap URL。加入遗漏、重复、替换、错误跳转和索引反转的负向检查。|最终发布快照须独立复核来源与包摘要。|
|L7 披露与清理|关于、条款、隐私政策及首页摘要同步。JSON 离页撤销结果，往返缓存恢复时清空输入。CSV 离页清空并撤销下载 URL。取消处理可能保留原输入。|地区政策、同意、账户及真实设备恢复仍待验。|

L8–L11 的服务器、安全、回退、真机、读屏和商业决策未关闭。009 中“404 尝试统计”和“四页静态脚本提前请求”的结果仅描述旧包。未改变 DNS、CDN、生产托管、广告范围或账户配置。

## 2026-12-20 · TASK-PRODUCT-010B 本地复核

接受 070。授权仅含本地受控环境。原包身份、复建与路径回归 PASS，详见[版本和环境证据](production-environment-readiness.md)。跟踪文档变更影响 receipt 校验，不能直接把旧 handoff 绑定到更新后的工作区。实际托管与[第三方行为](privacy-and-consent-verification.md) BLOCKED。[键盘记录](real-device-acceptance.md)保留 WebKit 默认 Tab 未到达目标的 FAIL。人工与真机 BLOCKED。线上版本状态 NOT VERIFIED，[撤回演练](rollback-rehearsal.md)只证实本地空服务分支。外部放行仍为 NO-GO，以[010B 清单](final-launch-checklist.md)为准。
