# 085 · PRODUCT-022 隐私安全与发布准备验收

2026-12-24 至 2026-12-25。ToolHug-013 / checkpoint/product-015-privacy-layout，HEAD `e6539a7c509950233058afce7aa63adf573e7dd5`，含已验收083资源优化及084质量工作。本轮负责人明确签收021本地验收、延期真实手机与人工验收，批准022本地执行和**AdSense、GA 双停**。正式上线维持 NO-GO。 [需求](../specs/085-privacy-release/spec.md) · [设计](../specs/085-privacy-release/design.md) · [任务](../specs/085-privacy-release/tasks.md) · [计划](../product/v1-development-plan.md)。

## PR22-01 · 隐私风险、修复及本地验证

基线071已记录：在有执行权限的文档，GA 替身能读取合成输入、临时下载属性；缺少 Navigation API 的模拟浏览器中，直接 location.hash 写入使旧文档短暂可读取片段，事后重载不能撤销。经负责人明确选 B，本地候选暂停两类脚本，未来启用仍要求独立批准及同意、账户、自动事件、兼容性和真实网络证据。

|文件|行为|
|---|---|
|config/adsense-readiness.json|显式 adScriptEnabled=false、analyticsEnabled=false；保留原四页广告名单、发布商ID、21敏感路径及所有权方式。|
|src/utils/analytics.ts|初始化入口先检查统计开关，暂停时不创建 script、gtag、dataLayer 或主动事件监听。|
|src/utils/seo.ts|广告开关关闭时共享 head 不输出加载器，客户端应用 head 也禁止激活。保留正式首页非执行所有权 meta。|
|src/utils/documentBoundary.ts|仍依据原许可资格分组，暂停时保留独立文档跳转、敏感工具隔离和历史激活检查。|
|src/views/{HomeView.vue,pages/AboutPage.vue,pages/TermsPage.vue,pages/PrivacyPage.vue}|四页披露一致更新暂停状态、静态服务请求及历史处理边界；保持工具本地处理原则。|
|scripts/adsense-ownership.mjs、scripts/check-adsense-readiness.mjs|审计暂停开关、静态广告和 GA 初始化标记，拒绝无授权的静态加载器及队列注入。|
|相关 unit/components/e2e/release 测试|按已批准暂停策略断言；旧启用分支通过测试配置模拟保留原地址限制、去重、不重复初始化等约束；新增真实关闭配置全页面单元/组件断言，保留敏感边界。|

[071](071-privacy-boundary.md) 历史证据不改。未连接 Google、真实正式域名或账户，在正式origin本机文件接管的浏览器上下文，所有外部请求均由受控替身或拦截处理。`tests/release/path-isolation.test.mjs` 4项完整通过（Chromium、Firefox、WebKit）。三引擎每个37规范文档、裸文件别名、带重复查询/片段及无脚本HTTP路径检查；另每引擎36个受限直达样本、原生 history.pushState/replaceState、原生锚点、直接 location.hash、独立往返、敏感输入/文档、事件及下载清除。实际第三方请求、替身执行、统计队列均零。三引擎正常 Navigation API 支持时同步旧片段可见 false；模拟缺失 API 时 hash 同步可见 true、无广告或 GA 执行/请求/队列。既有读取机会从本候选两类脚本中消除，不能据此宣称其他外部脚本、现网注入或来源信息绝对安全。

本机原始证据 `.ci/085/path-retry.log`。首次 Chromium/WebKit 通过，Firefox 独立主目录不存在导致启动失败（Could not find profile folder），创建该临时目录后整轮重跑4/4通过，未更改用户浏览器设置。静态审计生产和预览各38 HTML、152页脚链接、30指南，广告脚本页集皆空、GA配置关闭、生产首页验证meta存在、无ads.txt。日志 `.ci/085/readiness-prod.log`、`readiness-preview.log`。

## PR22-02 · 历史缓存、内容及临时资源

真实回环 HTTP，直接读取重新构建正式产物，Chrome 159.0.8154.113 使用允许 BFCache 的独立上下文，Firefox 157.0、WebKit 27.2 默认独立上下文。全部合成样本，复用077正向操作；真实独立文档往返，记录 pageshow.isTrusted、persisted 与同一文档ID。检查已改变的输入/只读字段相对初始默认值、文件输入计数、下载链接、资源请求、第三方标记、localStorage/sessionStorage，并使用原生 history.back/forward 等待 URL 提交与应用挂载。无设备真实内存或浏览器系统历史彻底擦除结论。

|引擎|操作及往返|BFCache 实际命中|未命中|清除、存储、资源及第三方检查|
|---|---:|---:|---:|---|
|Chrome|30/30|27|3|PASS|
|Firefox|6/6|0|6|PASS（普通文档重建）|
|WebKit|6/6|0|6|PASS（普通文档重建）|

Chrome 未命中：文本差异、文本整理、CSV/JSON；Firefox与WebKit补验图片转换、CSV/JSON、文本统计、JSON、URL、2FA。42个实际返回样本均无非默认字段残留、已选文件、临时下载链接、两类第三方标记，存储未变化；无外部请求及标记出现在资源查询。真实 Firefox/WebKit BFCache 未命中，不代其签收。合成 pagehide/pageshow 的 JSON 输出撤销、恢复清除与 CSV 下载 URL 撤销由正式路径专项及全量回归覆盖。Chrome 原有文本统计、URL、JSON、2FA等实际命中并清空。

首次探针使用匿名字段共用空ID导致图片质量/最长边默认值被误判；使用 no-cache 恢复后等待 load 的自动化历史导航会超时，即使实际 URL 已到达。独立诊断确认该行为，改用字段索引区分匿名默认值、原生 history API 与 waitUntil=commit、再等待挂载。最终 `.ci/085/history-cache-final.json` 与 `.jsonl` 42/42通过，首轮、重试及诊断记录均保留。未确认新的应用内容残留缺陷。未更改用户设置或引入持久化。

## PR22-03 / PR22-04 · 本地托管及 SEO

- 正式候选三引擎路径门禁：37规范目录直接200、37显式 index.html、36缺斜杠一次308；查询和片段在最终浏览器路径保留。未知目录/错拼/未知文件/直接404及缺失JS、WASM真实404。无脚本静态内容与真实候选字节匹配。裸文件接管在挂载前规范化；不向真实域名发起探测。
- 正式索引白名单24项（19工具＋5普通页），11工具排除，38 HTML 中14页 noindex。正式 sitemap 精确24条、robots与批准origin相符、canonical逐页验收；预览全部38页 noindex且无canonical、Sitemap、Robots。两模式各605条站内链接及片段目标通过；独立脚本 `.ci/085/seo-static.log`。
- 2026-12-25 对最终候选逐项真实回环 HTTP 请求，347/347 文件的状态、长度、SHA-256、MIME 均符合清单（38 HTML、81 JS、37 CSS、168 bcmap、1 ICC、10 PFB、4 TTF、3 WASM、2 TXT、1 XML、1 ICO、1 SVG）；3个缺失资源真实404且为 text/plain，无首页回退。证据 `.ci/085/resource-http.log`。真实 TLS、DNS、CDN、响应头、缓存、边缘注入、现网日志、收录均未验证。

## PR22-05 · 候选、归档和本地撤回演练

首次构建 `toolhug-20261224143528323-610ed3c3`，347 文件、38 HTML。receipt SHA `5ba1d95315218b04413066baf3ee2703a123bc2bbbae4fcf234c4fe8de551265`，manifest `e8f66df10449258bcefdee21da612a1fe381b164cb693b4f5527a5b505b736a2`，archive `7f776e7acbcfdfa148a1cfd3e8e87a44da27fca0582311f1117b4c9f8b16ef9c`。构建时逐文件和归档验证通过。由于源码候选 receipt 绑定受跟踪文档，后续文档更新后会重新冻结并比较全部输出字节；下文记录最终冻结凭据。

独立解包至 `.ci/085/rollback-site`，逐路径SHA/大小与 receipt 对照，随机回环HTTP服务，原子更换独立临时指针。每阶段427地址（347实际文件字节路径含37目录、73别名及7未知）；活跃阶段文件匹配、已知别名308保留查询、未知404，撤回阶段全部空503且 no-store、Retry-After:60。初始、激活、撤回、再激活、最终撤回均通过（2135次请求）。原始 `.ci/085/rollback.json`；该演练仅证明本地原子激活/撤回机制，现网旧包、有效配置及缓存未核，不作为生产停服或已批准的真实安全回退点。

|阶段|427次检查耗时 ms|
|---|---:|
|初始安全状态|193.832|
|候选激活|228.589|
|撤回|165.063|
|恢复候选|214.974|
|最终撤回|190.008|

四次指针切换分别0.474、0.261、0.282、0.255ms。真实站点恢复时限与边缘收敛尚待授权等价环境。没有触碰运行中的开发服务或正式目标。

## PR22-06 · 质量门禁和最终结论

|检查|状态|
|---|---|
|Node 24.21.0、类型检查|PASS|
|Vitest|PASS，76文件，526项（084的525 + 1）|
|SSG|PASS，20文件、23项|
|历史映射|PASS，154项及负向检测|
|正式构建/归档|PASS，347文件；文档收尾后复建并逐字节对照|
|三引擎路径隔离|PASS，4/4|
|独立发布包与负向检查|PASS，17/17|
|正式入口|PASS，6/6，正式dist、候选包、HTTP入口与实际Worker操作通过|
|SEO双引擎|PASS，6/6，24索引、双引擎38页原始head/接管一致、负向检测、零外部请求|
|完整三引擎 E2E|PASS，12月25日重新执行1170/1170；Chromium、Firefox、WebKit各390，零失败、跳过、重试及flaky，775.39秒，端口已释放|

配置、代码和测试实施均在获批双停范围，原30工具、SEO、所有权标记、敏感分组、已有 083 工作区保留；未变更依赖、账户、实际站点、Git暂存或提交。真实手机、实体键盘、读屏、实际Safari环境及真实托管、旧站与边缘回退继续 BLOCKED；广告/GA账户及同意证据列为未来启用前置门禁。正式发布 NO-GO。

### 2026-12-25 继续验收与最终冻结凭据

最终候选 ID `toolhug-20261224144329929-20860112`。实测首次双停候选与最终候选的 receipt.output.files（全部347文件路径、大小及SHA）和 SSR manifest 完全一致。最终独立 receipt SHA-256 `7542786e1e83086139f11093b7ce62b55114c543fbb45a3300885027d2da50ff`，manifest SHA-256 `0364bb528737f113bf28ebcd97bbc674c0b0353101ac696ceadbf7244fb9431c`，archive SHA-256 `b1aefc912a8bae043b66f976b5238573b4f84c766df35da88ddf40178590dc9f`。绑定本地 `.ci/085/final-handoff.json`，不得使用首次候选凭据替代。最终候选 `release-candidate verify`、`release-package verify` 及归档 SHA 实查通过（`.ci/085/verify-final.log`）。最终候选重新独立解包、检查摘要与原子撤回，五阶段各427次（共2135）通过；记录 `.ci/085/rollback-final.json`。初始/激活/撤回/再激活/最终撤回各阶段耗时104.222/112.553/101.088/111.496/96.580 ms；四次指针更换0.171/0.248/0.235/0.250 ms，仅本机回环测量。

本轮对084最终 E2E 的输入摘要逐项比较，164份源码中只有7份批准的第三方策略/披露文件有差异，47份E2E中仅 trust-pages.spec.ts 更新暂停文案断言，8份辅助文件、测试配置、锁摘要及原083 Worker文件均与084一致。Git HEAD原值保留、暂存区为空。

## 2026-12-25 最终回归及签收结论

上一轮因自动审批服务额度中断，日志止于第799项且没有最终报告。继续执行后完整重新运行，`npm run test:e2e` 退出0，Chromium、Firefox、WebKit各390，共1170项，每项恰好一次 passed；测试身份按引擎、文件、完整套件及标题逐项与084对照全部一致。原始[执行摘要](evidence/m106c3/runs/2026-12-25T12-02-17.301Z-1428/run.json)、[逐项结果](evidence/m106c3/runs/2026-12-25T12-02-17.301Z-1428/results.json)、[输入与产物摘要](evidence/m106c3/runs/2026-12-25T12-02-17.301Z-1428/build-sha256.json)。完整回归释放4177端口后，顺序执行正式入口6项和SEO 6项，退出0。正式入口[报告](evidence/build-entry/toolhug-20261224144329929-20860112/results.json)核对正式 dist 和候选包、图片裁剪、PDF整理及JSON/YAML实际操作；SEO [报告](evidence/seo-growth/seo-1798200922609/results.json)核对38页头部与双引擎接管，拒绝错误 canonical、重复 schema、缺 sitemap 项、所有权错误以及广告/统计注入。正式候选及包验证在全量重跑后再次确认，原始 `.ci/085/build-entry-final.log` 与 `.ci/085/seo-growth-final.log`。

**PRODUCT-022 本地可执行验收 PASS，等待负责人签收。** 本地已批准的广告与统计双停隐私缺陷处置关闭；PR22-01～06适用本地任务全部通过。真实设备/人工验收按负责人要求保留，Firefox和WebKit真实 BFCache 命中尚未获得，正式托管/TLS/CDN/现网实际脚本及旧版恢复目标尚待授权核验，未来重启统计或广告须完成独立账户、同意及兼容性评审。正式发布继续 NO-GO；未部署、未访问真实正式域名或账户、未提交 Git。
