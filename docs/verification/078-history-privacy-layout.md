# 078 · TASK-PRODUCT-015 本地验收

2026-12-23，分支 `checkpoint/product-015-privacy-layout`，起点 `13a4df455c94f3e0a781cefac1eda2f84362011d`。仅处理 014 遗留的 077-02、077-03。关联 [需求](../specs/078-history-privacy-layout/spec.md)、[设计](../specs/078-history-privacy-layout/design.md)、[任务](../specs/078-history-privacy-layout/tasks.md)。正式发布 NO-GO。

## 015-01 · 返回清除

原先两页依靠组件卸载失效复制回调。缓存整份文档时组件仍挂载，原生文本框及响应式输入、结果一起保留。现于 pagehide 同步清空文本框，重置输入法状态、模式、结果及反馈。统计回到空文本的计算值。缓存恢复再清一次，首次非缓存显示不动输入。复制版本和离页代次分别保护反馈与进行中状态，不主动移动焦点。卸载移除监听。

复核步骤为独立打开工具，统计合成三字符文本或编码含空格的文本，核对结果，进入隐私页，后退，再前进。以 pageshow.persisted 实际取值分类。组件测试的合成事件不参与命中计数。

|环境与分支|文本统计|URL 编解码|结论|
|---|---|---|---|
|macOS 27 Safari 27，命中，未手动清空|非空文本框 1 → 0|非空文本框 2 → 0|PASS|
|同机 Safari 命中，离页前手动清空|0 → 0|0 → 0|PASS|
|Chrome 159.0.8154.113，未命中|375 下空，首个计数为 0|四档输入及输出空，完整 URI 回到组件模式|PASS|

Safari 最终视口 1913×1230，独立 4 组，每组 4 条记录。离开前操作成功，回退均非首次显示、恢复基线且无非空文本框，再前进至隐私页。使用 014 本机 CSP 测试服务和同一合成探针，命令为 `ONLY=text-statistics,url-encoder python3 .ci/077/compare.py`。原证据在 .ci/077/compare.jsonl，修复后在 .ci/078/safari.jsonl 和 safari-final.jsonl，最终只计后者。桌面 Chrome 独立上下文仅拦截本地文件，5 个未命中样本见 .ci/078/chrome-final.jsonl。均为程序化流程。

## 015-02 · 输入框首屏

原五段规则挤压编辑区。仅将 Unicode 异常细节移至工作区后，原文完整保留，输入、输出与模式均用 aria-describedby 关联。模式、一次处理、长度及隐私提示仍前置。下表是相同版本桌面 Chrome、未滚动、默认字号的 CSS 像素。可见高度以控件下缘与视口下缘的较小值减去上缘计算。

|视口|上缘变化|首屏可见高度变化|无横向溢出且至少 64px|
|---|---|---|---|
|375×812|807 → 679|5 → 133|PASS|
|390×812|759 → 655|53 → 157|PASS|
|768×940|626.36 → 566.36|276.47 → 276.47|PASS|
|1024×940|559 → 499|288 → 288|PASS|

原值来自 .ci/077/chrome.jsonl 和 copy.jsonl。本轮对照脚本与四张截图在 .ci/078/compare.mjs 和 url-宽度.png。以上本机目录不随提交分发。

## 质量门禁

Node 24.21.0。使用已有依赖和合成数据。服务器和预览仅在本地。测试过程中未修改许可配置。

|检查|结果|证据|
|---|---|---|
|类型、正式与预览构建|PASS|npm run build 和 npm run build:preview 均含类型检查|
|Vitest|PASS|519/519，含 4 项组合输入、原生值校正及复制竞争测试|
|SSG / 历史映射|PASS|23/23，154 项旧身份和摘要及负向夹具|
|内部链接|PASS|正式、预览分别遍历 38 个 HTML，各 605 条站内链接，未发现路径或片段缺失|
|发布入口 / SEO|PASS|6/6、6/6，原入口及索引集合负向测试保留|
|路径隔离 / 包校验|PASS|4/4、17/17，含三引擎及归档相关负向用例|

### 异常与复核

- 首次类型检查因新增测试使用 Promise.withResolvers 报 TS2550。用普通 Promise 保留并发先后顺序和断言，复跑全量 Vitest 与含类型检查的构建。未修改编译目标。
- 首次 Safari 本机端口被沙箱拒绝，经授权仅用回环服务。路径隔离首轮 Chromium、WebKit 通过，Firefox 在执行用例前报 Could not find profile folder。仅改临时路径或语言均无效。按 069、070 记录使用进程独立的 CFFIXED_USER_HOME，重新运行整个专项通过。原日志 path.log 和最终 path-final.log 留在 .ci/078。
- 同一环境问题下，第一轮全量在 Chromium 第 382 项处主动中止，端口释放检查报 EADDRINUSE。仅停止核实属于该轮的 Vite。保留 2026-12-23T14-34-08.291Z-2614 和 e2e.log，不计入通过数。正式入口、SEO、全量依次使用 4177，避免串站。命令为 `CFFIXED_USER_HOME="$PWD/.ci/078/ffhome" npm run test:e2e`，未改项目配置。
- 本地首包在 macOS 解包校验通过，但跨平台逐条读取发现额外 390 个 AppleDouble 元数据条目。首包不采用。运行 `COPYFILE_DISABLE=1 npm run build` 后，新归档恰好 347 个文件，按相对路径和 SHA-256 逐一匹配 dist，无额外项。随后用新包完成正式入口和隔离检查。仅为提交前工作区的本地证据，不能用作提交后发布凭据。

|本地构建|值|
|---|---|
|ID|toolhug-20261223143649970-8268bf67|
|receipt SHA-256|09e2353dc53e1ed647fec44da931f49d9cc0d3c5b9cb75f215c945a20781fa5a|
|manifest SHA-256|ec0078041fb6b474b7be43f6a157958e8b38b418d6c002b54b989ae64afe44eb|
|归档 SHA-256|4a1beb217b4f147e77e731cf238c4a74b81b38afbdfaf2e015be12272e908888|

构建凭据在 .ci/handoff 对应 ID 下。构建入口与 SEO 的新增本机样本移入 .ci/078/evidence。未提交测试截图、归档、临时浏览器目录或 014 文档。

### 全量三引擎 PASS

本机 docs/verification/evidence/m106c3/runs/2026-12-23T14-39-10.787Z-7068 的 results.json 和 build-sha256.json。逐项对照 013 的 2026-12-22T13-14-36.473Z-11096，按引擎、文件、套件路径及用例名核对 1152 项全部保留。新增 18 项，最终 1170/1170，每项仅一次结果，0 失败、跳过、重试和不稳定项。复核 163 份源码、47 份 e2e、8 份测试辅助文件及 345 份预览产物摘要。耗时约 772 秒。

|引擎|通过|两页后退 persisted|375 / 390 / 768 / 1024 首屏可见高度 px|
|---|---|---|---|
|Chromium|390|false / false|133 / 157 / 276.47 / 288|
|Firefox|390|false / false|133 / 157 / 276.47 / 288|
|WebKit|390|false / false|157 / 157 / 276.47 / 288|

全部 12 组无水平溢出、初始滚动为零，逐档编码和解码通过。各引擎两次返回均未命中缓存，空输入、空输出或计数归零、状态、模式及前进符合断言。三引擎自身命中分支 NOT VERIFIED。系统 Safari 命中证据独立列于上文。

## 范围与剩余风险

三份 078 规格、本报告、src/composables/useHistoryClear.ts、src/views/TextStatisticsView.vue、src/views/UrlEncoderView.vue、tests/components/historyClear.test.ts、e2e/history-clear.spec.ts 共九份文件。历史 19 项和 014 十份文档的 SHA-256 保持一致。未改 JSON Formatter 既有离页清除、广告四页、GA 十六页、敏感工具二十一页、工具无广告、索引或依赖。未新增存储、请求及上传。

- 未复制的内容在离页后会丢失。无法撤回已交给系统的剪贴板请求，无法证明物理内存擦除或异常终止时必然收到事件。JSON 独立文档草稿恢复继续 FAIL。
- 手机真机、软键盘、实体按键与读屏 BLOCKED。桌面窄视口不可替代。071 关于已获准脚本可观察非敏感页 DOM 的风险仍在，未验证真实服务。未触碰生产或远程仓库。
