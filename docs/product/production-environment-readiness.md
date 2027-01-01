# 候选冻结与环境就绪核验

## PRODUCT-028 本地正式发布交付

负责人确认027已发布，028本地全部可执行验收通过，34工具/42HTML/24索引URL，11项OCR资源及广告/GA双停。最终候选与交付见 [091报告](../verification/091-image-ocr.md)。由负责人自行上传，真实托管CSP、模型MIME、线上版本及回滚待核。

## PRODUCT-027 本地正式发布交付

负责人确认026已发布，027本地全部可执行验收通过，33工具/41HTML/24索引URL，广告及GA双停；最终候选与归档参见 [090报告](../verification/090-pdf-compress.md)。负责人自行上传；027真实托管、版本及回滚验证待完成。

## PRODUCT-026 本地正式发布交付

2026-12-26，负责人明确本轮本地打包dist，由其自行上传。089本地验收通过，32工具/40HTML/24索引URL，广告与统计双停，最终候选及归档核验见 [089报告](../verification/089-excel-csv.md)。真实线上部署、托管及回滚仍未验证。

## 2026-12-24 · PRODUCT-022 本地双停候选

负责人批准本地候选关闭广告与 GA，已执行静态、动态、裸文件、规范路径/404、三引擎第三方隔离和归档验证。正式站已知24条索引策略保留；真实域名 DNS、TLS、CDN、响应头、缓存、日志及注入，仍须另获正式环境授权。真实部署和恢复目标继续 BLOCKED。详细本地证据见 [085 验收报告](../verification/085-privacy-release.md)。

## 2026-12-20 · 010B-R2 本地升级准备

**NO-GO。** R1 分支与 main 均保留。开工基线为 `52d39097d725879e5cc16c0a0f86ff9efb3f6015`，暂存区空，五份跟踪文档及一份 R1 报告对照冻结证据一致。R1 双包 receipt、manifest、归档摘要和 345 文件均复核。R2 使用[独立检查点与候选台账](../verification/071-privacy-boundary.md)，不得混用下文历史凭据。

本地只收紧带查询及片段的脚本加载条件。旧浏览器缺少事前拦截的风险 FAIL。真实托管 BLOCKED。经独立授权后需对源站和边缘复测下文矩阵，特别核对同路径片段跨组通过显式 index.html 到规范目录的外部跳转，不得让内部解析循环。验证地址参数与片段保留、深链、无脚本、缓存分层、浏览器历史恢复、响应头和站内来源抑制。检查 CDN 重写或附加脚本是否早于入口及是否绕过本地加载条件。禁止对生产站点使用真实广告或个人测试材料。

## 2026-12-20 · 010B-R1 升级核验（当前结论）

**NO-GO。** 负责人选择 A，确认已有线上服务。本次是升级准备。下文 010B 台账保留为历史记录。当前[检查点清单、候选凭据与证据](../verification/product-010b-r1.md)按 ID 分开使用。

已读 [AGENTS](../../AGENTS.md)、[质量门禁](../quality/gates.md)和[发布规范](../release/runbook.md)。main 保持 `91b03fcba27055c1086048d4c0f8aabc8bb75848`。本地分支 `checkpoint/product-010b-r1` 的提交 `52d39097d725879e5cc16c0a0f86ff9efb3f6015` 保存开工时的 50 项已验收修改。提交前后均无其他暂存项。未推送或合并。

干净提交上的正式 A 包 `toolhug-20261220142224705-759065b6` 独立验证通过，345 文件与 010B 解包站点一致。原 1,661 项输入均不变，新增 22 项为纳入跟踪的既有文档。Node、锁文件及依赖版本见下文，未变化。R1 的五份跟踪文档更新另列工作区凭据，避免将干净提交的 receipt 用于有差异的目录。

真实托管 **BLOCKED**。需独立只读授权明确主机、站点目录、源站与边缘、配置导出及脱敏日志范围。核实线上包与提交、有效目录指向、Nginx 和 CDN 规则版本、DNS、TLS、头部、缓存及注入，再按下表验证。现网来源、旧版隔离状况和回退目标均 NOT VERIFIED。未向正式站点发起探测。

## 历史记录 · 010B

2026-12-20 · PRODUCT-010B · 负责人限定仅使用本地受控环境。**本机构建 PASS，真实托管 BLOCKED**。域名是构建参数。没有向正式站点发送 DNS、TLS 或 HTTP 探测，没有登录服务器、CDN 或第三方账户。

## 本机版本台账

main 的 HEAD 为 `91b03fcba27055c1086048d4c0f8aabc8bb75848`，暂存区为空。起始 25 个跟踪修改、20 个未跟踪文件，含 008、009、[070 源码和测试](../verification/070-launch-blockers.md)。仅检出 HEAD 无法重建。开工前在本机忽略目录 `.ci/product010b-PkewWx/` 保存 status、input.patch、before 逐文件副本、initial.sha256、原 receipt、manifest、handoff 和归档。清单 SHA-256 为 `346d001d2cff2306ed0701365a57b610ae3908b45f4f9fcd521f3d1aac9c34d3`。目录非持久版本库，未建 Git 检查点。

|标识及 SHA-256|070 原始 A|010B 本地冻结 A，唯一当前核验对象|
|---|---|---|
|ID|toolhug-20261220133030271-2ac704db|toolhug-20261220141021704-8ec1fb83|
|dirtyDiff|3db4804884e84dd73438fe2dfd19510f386840868a087274877f4aeb6ed2c0ed|cf6e8c527573fa9771c01b78596195195cf8e6d9659714370280a303c8faa6a3|
|receipt|66e48eebae19bd2d4d71f36e3a39feacb9508238a4c45f2d1fdafc3de62c5aac|22c3dfeddc5e9eaa918ca7dcb3e1a47fa1ca72a83fcb17fec5762d7006ae2069|
|manifest|381de2df56c05552f6203788b34f5bdd0c0873cb77552375fa4b14c23092406a|0241ca8d7d60480a03f63ba20187eb27bb695821146c01fdc0d54ed556236d06|
|site.tar.gz|3241ab2ba7cfe4029439d9f4ee938e12a625e937dc51b30c375967b05d0e96f2|434c764e37972d5b0e0fae28cf725b2634ad977a22777b5897a9789dccfae9c4|

macOS 27.0 arm64，Node 24.21.0 与 .node-version 一致，npm 11.19.0，Vite 8.3.4、Vue 3.5.43、Vue Router 4.6.4、Playwright 1.64.0。package-lock.json SHA-256 为 `c493c61d1e03e3bf982e936cab3c16e9b53aaa242016381db0b82ee13e04bfd4`。沿用已安装依赖，未做异机干净安装。

1. 按[原报告](../verification/070-launch-blockers.md)固定摘要验证 070 receipt、包、归档。独立执行 `node scripts/release-candidate.mjs build --candidate audit010b-070-pkewwx --mode production --origin https://www.v7luck.com`，verify 通过，1,661 个输入、构建参数、受保护目录摘要及 345 个输出完全一致。
2. [输入规则](../../scripts/release-candidate.mjs)绑定所有跟踪文件和指定实现目录。追加路线图和积压清单后，旧 receipt 在新工作区 **FAIL**，报“候选输入来源已变化”，符合拒绝混用要求。未跟踪文档不计入该输入集。独立复建 audit010b-docs-pkewwx 通过，再由原入口 `npm run build` 生成右列独立 handoff。预览沿用已验证的 `npm run build:preview` 基线，未用预览目录替换正式站点。
3. 比较两列 receipt，输入文件仅上述两份跟踪文档变化，源码、测试、配置及锁文件一致。两次归档各自解压至空目录，逐文件与各自的候选 output/dist-ssg、包 site 和构建后的 dist 比较。两站点的 345 个文件路径、大小与字节全部一致。归档及凭据摘要不同，禁止交叉使用。只证明本机站点内容可复建。
4. 本轮追加 4 份既有文档、新增 5 份，收尾为 25 个跟踪修改、25 个未跟踪文件。收尾副本在同一忽略目录的 `freeze/`，含 50 个工作区文件、差异、清单和右列配套包。已从 HEAD 对象和冻结副本逐一核对全部 1,661 个输入 SHA-256，须另行批准持久留存方式。变更 Git 状态、依赖、源码、配置或产物后复查来源，重建、重验受影响门禁并重新签收。

在仓库根目录使用右列配对校验，归档与 handoff 位于同一 ID 目录。不要对工作区直接解包覆盖。

```sh
id=toolhug-20261220141021704-8ec1fb83
node scripts/release-candidate.mjs verify --receipt ".ci/release-01/candidates/$id/receipt.json" --expected-sha 22c3dfeddc5e9eaa918ca7dcb3e1a47fa1ca72a83fcb17fec5762d7006ae2069
node scripts/release-package.mjs verify --package "$id" --expected-sha 0241ca8d7d60480a03f63ba20187eb27bb695821146c01fdc0d54ed556236d06
shasum -a 256 ".ci/handoff/$id/$id-site.tar.gz"
```

## 本地与真实托管分列

|检查|本地证据|授权后在源站和边缘分别签收|
|---|---|---|
|v7luck.com、www、TLS|NOT VERIFIED，仅配置指向 https://www.v7luck.com|BLOCKED　核 DNS 记录、代理、证书链/有效期/主机名，四种协议和主机组合的最终地址、查询、混合内容与循环|
|Nginx、CDN、静态根|[历史片段](../release/nginx-www.v7luck.com.locations.conf)有 try_files 和内部 404，未体现外部 index 规范化|BLOCKED　提供脱敏有效配置、边缘重写及根目录版本映射，核实仅原始外部已知别名跳转，内部 index 解析不再重定向|
|规范入口与 404|PASS　三引擎无脚本 37 目录直接 200，37 文件别名、36 缺斜杠各一次 308，保留查询、片段。未知文件别名、直接 404.html、缺失 JS 为 404|BLOCKED　按[批准集合](../../tests/release/approved-pages.mjs)逐条留状态、Location 和最终 H1，补未知目录及大小写错拼，禁止首页兜底|
|SEO|PASS　38 HTML 含错误页，30 工具中 19 可索引、11 排除。24 个 sitemap URL 为 19 工具和首页、两分类、关于、隐私。逐路径核对 canonical、robots 和排除集合|BLOCKED　逐项比较线上 HTML、响应头、robots.txt、sitemap.xml 和真实状态。实际收录 NOT VERIFIED|
|资源与响应头|PASS　归档包含 80 JS、36 CSS、4 TTF、10 PFB、3 WASM 和 Worker 等，全部文件摘要通过|BLOCKED　检查 HTML、JS、CSS、字体、WASM、Worker、PDF 资源路径与 MIME、压缩、跨源、混合内容和功能。核 HSTS、nosniff、来源、防嵌入和 CSP，检查错误页头部继承|
|缓存|NOT VERIFIED　本机预览不能证明生产缓存|BLOCKED　冷、热、刷新和切换后记录 Cache-Control、Age、ETag、Vary、命中情况。HTML 与 404 禁存或重验，内容指纹资源长缓存，非指纹 PDF 资源重验，robots 与站点地图短缓存，验证失效传播|
|第三方|PASS　受控替身核验 21 敏感工具及别名零第三方、全部 30 工具零广告，覆盖跨组历史|BLOCKED　检查实际注入与[隐私矩阵](privacy-and-consent-verification.md)，记录脱敏事件和请求集合|

本地测试日志位于上述忽略目录。所有外部记录须注明环境、包和配置摘要、时间、操作者和复核人。无环境时保留 BLOCKED。
