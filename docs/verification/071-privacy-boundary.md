# 071 · A-R1 隐私边界验证

2026-12-20 · TASK-PRODUCT-010B-R2 · **NO-GO**。适用本机受控环境。接受 [R1](product-010b-r1.md)，[规格](../specs/071-privacy-boundary/spec.md) · [设计及入口图](../specs/071-privacy-boundary/design.md) · [任务](../specs/071-privacy-boundary/tasks.md) · [签署单](../product/final-launch-checklist.md)。

## 基线和权限

根目录 ToxBox，main 为 `91b03fcba27055c1086048d4c0f8aabc8bb75848`，起始分支 checkpoint/product-010b-r1，HEAD 为 `52d39097d725879e5cc16c0a0f86ff9efb3f6015`。暂存区空。R1 五份文档差异 SHA-256 `6b92ccff5852bfab5e0da6e9379bc9fb3fcd9489f2d6cd012e851126ccbd78ba`，报告与原备份相同。原提交 50 项摘要和两个候选的 receipt、manifest、归档对照原报告一致。原两个包独立核验，当前工作区使用 R1 文档版 receipt 核验，345 项输出一致。原证据保留。

**批准** 四页广告、16 页 GA 收紧为无查询与片段的规范文档，站内跨界换文档。**未批准** 缺 Navigation API 时关闭无参入口。负责人要求登记兼容阻塞，下一步另审。无外部环境与账户授权。

## 根因与文件

1. R1 由页面名称生成 head，广告未核真实 URL，GA 忽略片段。SSG 的 data-src 只是声明。现由 [seo.ts](../../src/utils/seo.ts) 与 [analytics.ts](../../src/utils/analytics.ts) 在注入及主动统计时复核实际地址。未修改白名单或 Google 账户。
2. 路由守卫不能覆盖原生 History 及锚点，删除标签不能撤销执行权限。[main.ts](../../src/main.ts) 先安装 [documentBoundary.ts](../../src/utils/documentBoundary.ts)，通过 [app.ts](../../src/app.ts) 交给[路由](../../src/router/index.ts)。按初始文档分组，检查受控写入、原生锚点、可取消片段导航及恢复事件。同路径片段跨界通过已知文件别名建立新文档。[index.html](../../index.html) 设置来源策略，[隐私页](../../src/views/pages/PrivacyPage.vue)说明加载条件、数据读取风险与未保存内容。
3. [广告组件测试](../../tests/components/adsenseOwnership.test.ts)、[统计组件测试](../../tests/components/analytics.test.ts)、[路径门禁](../../tests/release/path-isolation.test.mjs)与[读取探针](../../tests/release/privacy-boundary.mjs)保留原覆盖并验证新条件。四份产品文档、三份规格和本报告记录决策。R1 的 real-device-acceptance 与验证报告原样纳入版本保护。

## 本地验证

macOS 27.0 arm64、Node 24.21.0、npm 11.19.0、Playwright 1.64.0。使用合成输入和受控请求。正式 origin 在浏览器内由本机候选文件响应，第三方请求仅返回本地 JavaScript 替身，禁止真实广告点击。

|范围|结果|证据|
|---|---|---|
|P1 初始访问|PASS|各引擎对四个广告入口和 JSON、CSV 额外核对 6 组查询与片段，含空值、无等号、重复及编码。每引擎 36 次受限直达无第三方请求。全路径另含带参文件别名及无参对照。|
|P2 URL 改变|PASS|已加载替身后 pushState、replaceState、原生锚点及直接 hash 赋值跨界更换文档。旧文档同步读取为 false，带片段事件读取数 0。受限文档内真实 hashchange、popstate 仍可用，跨组前进、后退、重载检查通过。|
|P3 隔离与来源|PASS|37 目录、37 显式文件、36 缺斜杠、真实 404、21 敏感及 30 无广告边界。2FA 填入合成占位符后模拟 pageshow、可见性、焦点恢复，无旧加载器或敏感 DOM 命中。站内受限来源返回后 document.referrer 为空。未发现合成标记进入受控第三方请求或站点主动统计队列。|
|P3 正对照|PASS|在获准的干净 JSON 页，GA 替身能观察 input 事件、输入值和合成下载属性。只记录命中布尔值。该结果证明已执行脚本的权限，未证明 Google 会自动采集，也不能证明绝对安全。|
|缺 Navigation API 的兼容模拟|FAIL|独立模拟关闭此 API，三个引擎的直接 hash 赋值在旧文档同步可见。事件命中 0、重载后残留 0 均不抵消读取窗口。实际旧版浏览器 NOT VERIFIED。|
|原生 BFCache|PASS|独立 Chromium 临时配置、回环 CSP 禁止外部资源、在内存响应中加入本地探针。带查询首页→2FA→带片段隐私→后退两次→前进。两次后退同时满足 isTrusted、persisted 和文档标识相同，输入已清空且无加载器。前进重新建文档。未修改归档。|
|Firefox、WebKit 原生 BFCache|NOT VERIFIED|同样的实际历史导航未命中缓存，未用合成事件补签。三引擎默认自动化上下文也未观察到缓存命中。|
|实际传输、外来来源、账户及同意|BLOCKED|未连接真实 Google、线上站点或外部属性。外站给出的来源、第三方自行读取 DOM、Cookie、后续发送、自动事件及边缘注入需另行批准受控验证。|

扩展测试首轮 Firefox 在单标签密集访问后报导航过频。控制台及路径记录见本机 diagnostic.log。直达样本改为每个入口一个独立标签，连续历史仍在同一标签，保留所有断言与 8 秒超时，未更改浏览器限流。三引擎完整专项均通过。缺失 API 的模拟失败独立保留。

## 原质量门禁

本地日志位于 `.ci/product010b-r2/`。type-check、npm run build、npm run test:vitest 511 项、test:ssg 23 项、test:inventory 154 项。两模式脚本审计各 38 HTML、152 页脚、30 指南，正式四页、预览零页。node --test --test-concurrency=1 分别执行 tests/release 下 path-isolation 4 项（含 071）、package 17 项、build-entry 6 项、seo-growth 6 项。

**PASS**。原入口 npm run test:e2e 完成于 2026-12-20，791.51 秒。Chromium 156.0.8078.4、Firefox 157.0、WebKit 27.2 各 380 项，合计 1,140 项。按文件、嵌套套件、标题和引擎逐项对照 070，身份全部一致，每项一次通过，零跳过、零重试。测试、辅助文件、配置、锁摘要一致，当前源码和预览产物与本次执行摘要匹配。原始运行目录为本地 `docs/verification/evidence/m106c3/runs/2026-12-20T14-44-25.992Z-29700/`，保留 run.json、results.json、build-sha256.json。12 月 21 日恢复工作时重新核对记录、摘要及端口释放。原入口与 SEO 各 6 项通过，独立 SEO 产物与正式站点一致。

## P4 本地版本保护

2026-12-21。原始门禁执行对象如下，配套文件只允许按相同 ID 使用。R2 与 R1 均有 345 个文件，R2 总计 7,940,795 字节，较 R1 增加 3,990 字节。270 个路径及内容相同。站点内容已有变化，未复用 R1 全量结果。

|检查点前独立候选|值|
|---|---|
|ID|toolhug-20261220145211421-b88dfdbb|
|receipt SHA-256|0bb4056ece97085b8ab7b5f69e9fe2946082720647ca8ad1a2cb5883602db70d|
|manifest SHA-256|99bfa779c3d7ffb449cbb7a329f5852bff4714e2e7a98cf2cc711a9126e99f25|
|site.tar.gz SHA-256|60bf2d4bcb1a0052825e8ad4016e168073550a470a37080d0305a6bc11e7d710|

本地分支 `checkpoint/product-010b-r2` 以 R1 为父提交。用 `git rev-parse checkpoint/product-010b-r2` 取提交，`git diff --name-status checkpoint/product-010b-r1 checkpoint/product-010b-r2` 复核清单。恢复时在新的空目录用 git worktree add --detach 指定该提交，不覆盖原工作区。检查点不包含临时日志、浏览器数据及归档。

本报告随检查点冻结，提交后的独立凭据由本机 `.ci/product010b-r2/final.json` 记录，包含提交、交付 ID、receipt、manifest、归档摘要及逐文件对比。提交后仅使用与新 HEAD 绑定的新包，原工作区 receipt 仅作历史证据。正式交付前需按相应 ID 和独立摘要重新验证。未执行推送、合并、线上请求、生产配置变更或部署，未启动 BOOTSTRAP-010。

## 未结项

[兼容策略与账户证据](../product/privacy-and-consent-verification.md)、[真实托管](../product/production-environment-readiness.md)、[真机与辅助技术](../product/real-device-acceptance.md)、[旧版和回退演练](../product/rollback-rehearsal.md)仍未签收。必须由负责人另审不支持事前拦截的浏览器策略，补充实际环境及测试属性授权。当前本地检查点仅供验收，不能用于自动放行。
