# 074 JSON Formatter 页内交互验收

2026-12-21 · TASK-PRODUCT-011 · **未完整验收，发布 NO-GO**。独立文档返回陈述与页内交互分开验收。详见[需求](../specs/074-json-guide-interaction/spec.md)、[调用链和交互设计](../specs/074-json-guide-interaction/design.md)、[任务清单](../specs/074-json-guide-interaction/tasks.md)。

## 基线和复现

- 根目录为 ToxBox/ToxBox。R2 分支 checkpoint/product-010b-r2 与起始 HEAD 均为 12643b84eb76ddc3f5da41a49320d2d27871a0e7。R1 为 52d39097d725879e5cc16c0a0f86ff9efb3f6015，main 为 91b03fcba27055c1086048d4c0f8aabc8bb75848。无 GOALS.md、PLANS.md。已核对 AGENTS、003、066、071 至 073 和 073 草稿原型。原暂存区为空，未见无关在途源码。
- 原三份已改产品文档和 13 份未跟踪研究文件保存在 .ci/p011/history.tgz，SHA-256 为 ce4f3a54823028e085adf390237a6ddfc6a969e737c9cbee81bab0d4ce164879。新分支 checkpoint/product-011-json-guide 只纳入 011 差异。两份重叠产品文档按块独立暂存。071、072、073 与先前负例均保留。
- 先用冻结 R2 运行 node docs/specs/072-document-isolation/probe.mjs。三引擎各两组均复现打开指南丢失草稿，输出 SHA-256 为 c9d1efdb2068ade733dc8489d42f760a5b53fd50bbdb4c812b7e7de7e25c56f5。根因是旧锚点改变片段，正式配置要求跨界换文档。新按钮不调用 Router 或 History API。未就绪保留静态正文、锚点和无脚本访问。

## 失败、修复与复核

1. 首轮专项 35 通过、4 失败。Firefox 三个尺寸的页面位置相差不足一 CSS 像素，短视口历史回退时首节不可见。记录显示输入框内部滚动还会在首次绘制从 32 调到 35，先等浏览器完成选区定位再取样。修复小数偏移和历史焦点在屏外的问题，保持逐值严格相等，进入第二个片段前另断言第一节可见。Firefox 定向复验 5/5。
2. 首轮全量目录 2026-12-21T13-54-39.180Z-5400。原 UI-B2 检查发现折叠后两个关闭按钮仍留在 DOM。保留 295 通过、8 失败、1 中止、848 未运行记录，退出 130。第二轮改为只在展开时挂载关闭按钮，未改变 UI-B2 的控件可见性及尺寸要求。使用原入口从头重跑。
3. 本机 .ci/p011/target1 和 target2 保存上述专项结果与首轮跟踪，.ci/p011/full.log 保存中止记录。未以中止或专项成功代替全量验收。

## 离页与重新激活

运行预览构建后执行 node docs/specs/074-json-guide-interaction/history.mjs。每组先确认合成输入、格式化结果及指南展开，然后实际进入关于页、后退至 JSON、再前进至关于页。未用合成 pageshow。离开前的原文由同一合成常量重建比较，应用没有写入草稿。

|浏览器|返回方式|返回指南|原文逐字相等|输出保留|
|---|---|---|---|---|
|Chromium 默认|真实 BFCache 命中|展开|FAIL|FAIL|
|Chromium 禁用缓存|新文档|折叠|FAIL|FAIL|
|Firefox|新文档|折叠|FAIL|FAIL|
|WebKit|新文档|折叠|FAIL|FAIL|

四次浏览历史往返完成。四个 draftOnBack 严格断言均失败，退出 1，最终日志 SHA-256 为 f5fea98e69024072ef863f345b78dd30e7a8412b3e7ea092df21c4ee3639c5e7。Firefox、WebKit 的真实命中 NOT VERIFIED。JsonFormatterView 在 pagehide 失效结果，在持久恢复时清空输入，重新创建文档也从空输入开始。与离页清除承诺一致。恢复跨文档草稿需要负责人先决定是否改变该承诺及安全边界。此处没有引入任何持久化。

## 本地正式构建和隐私

本次验证用包 toolhug-20261221135947268-36d54255 在检查点提交前构建，属于工作区测试凭据。不得作为提交后的发布凭据。此前第一轮构建不用于最终验收。

|对象|SHA-256|
|---|---|
|receipt|09d97669aebc178190913c3e2f0c484d0e65b0d0f719cc5b91df5fe772503119|
|manifest|fa9fbf51cdab9c17233e1f44999d6f2c109140a584b9822bdef66d4ea78ff47d|
|归档|007f12a25776fae6470d12450ecd7beac0afdd8c0a9c9e5dd16d201af00e260a|

- npm run build 完成打包、解包和摘要校验。344 个文件，较 R2 少一个 JS 分块。原 runtime-dom 独立文件不再单列，interactionReady 分块由 48 字节增至 10901 字节。两种构建各 38 HTML、601 条站内链接及片段、152 个页脚入口、30 份指南。匹配到的 695 处 JS/CSS 引用均有本地产物。初查正则还匹配了 PDF Worker 中的 qcms_bg.js 对象键，核实 Worker 与 R2 同摘要，复核时排除对象键。
- node docs/specs/074-json-guide-interaction/production.mjs 通过。无参、空值查询、指南片段各三引擎，共九组。仅无参入口首次请求 GA 替身。输入、执行、开关指南后未见附加外部请求、正文外传、GA 队列或 Cookie、localStorage、sessionStorage 变化，文档、URL 和历史长度不变。日志 SHA-256 为 f5888f2a527b6707d74f7fa8417dbb842930f38941d54393102d3089912b632e。
- 仅改共享布局的 JSON 交互。未改 JSON 算法、CSV/JSON、依赖、锁文件、广告四入口、GA 十六入口、敏感工具隔离、SEO 策略。既有顶层第三方脚本仍有读取 DOM 的能力。真实服务、账户同意和外部环境 BLOCKED，不能从替身推断实际平台行为。

## 最终回归与操作结果

macOS 27.0 arm64、Node 24.21.0、Playwright 1.64.0。以下是最终源码的执行结果。本机 .ci/p011/final 下保存各项日志、build-entry-evidence 和 seo-evidence。包、截图和临时日志不纳入检查点。

|检查|通过|失败|跳过|
|---|---:|---:|---:|
|npm run test:vitest 相关四文件，计入下行|42|0|0|
|npm run test:vitest|515|0|0|
|npm run test:ssg|23|0|0|
|npm run test:inventory 历史映射|154|0|0|
|Chromium 156.0.8078.4|384|0|0|
|Firefox 157.0|384|0|0|
|WebKit 27.2|384|0|0|
|发布包 package|17|0|0|
|path-isolation 含 071|4|0|0|
|原发布入口 build-entry|6|0|0|
|seo-growth 正式索引 24 页|6|0|0|
|独立 history.mjs 草稿断言|0|4|0|

npm run type-check、build:preview、build、两模式脚本审计及 Git 差异检查 PASS。发布专项逐文件使用 node --test --test-concurrency=1 tests/release/对应文件.test.mjs。SEO 独立构建与正式 dist 逐文件一致。无发布权限。

npm run test:e2e 的证据目录为 docs/verification/evidence/m106c3/runs/2026-12-21T13-58-45.449Z-8533。1,152 项每项仅执行一次，零跳过、零重试。按文件、套件、标题和引擎与 071 对照，1,140 个原身份均保留，新增 12 项。复核 160 个源文件、342 个预览文件、46 个 E2E 和 8 个辅助文件的摘要。results.json SHA-256 为 103112db3b4370fee2bfb8a244a4cf0fa225824110db3a454330e66f85b9c655。build-sha256.json 为 8d467aebeded3eb5a2d6cef1c7ce2f6f3450ff3de1d187cec4e7621374488522。

- **PASS**。375×812、390×320、1024×768 页内开关、原文、结果、选区、焦点、内部和窗口滚动、无横向溢出。320×256 首节与历史恢复通过。组件覆盖空输入、插入点、逆向选区、约 99k 字符及快速切换，未重新处理。预览同文档片段后退严格断言 draftOnBack，前进再次比较原文，三引擎通过。不得据此推断跨文档恢复。
- **FAIL**。WebKit 默认 Tab 和 Shift+Tab 在三种尺寸均跳过按钮。原生 HTML 对照也跳过按钮。Option+Tab、反向组合键、Enter、空格、Escape 通过。自动化用例分别记录普通按键行为和替代键验证，不能把用例绿色解释为默认 Tab 通过。Chromium 和 Firefox 普通正反向导航通过。未加正 tabindex、全局按键拦截或载入自动聚焦。
- **BLOCKED**。真实 Safari 系统键盘选项、移动软键盘、VoiceOver 和 TalkBack 尚需人工设备。旧端顶层脚本同步读取阻塞仍在。跨文档保留决策、环境核验及正式发布均需独立批准。

## 检查点范围

本地分支 checkpoint/product-011-json-guide。提交范围为 ToolPageLayout.vue、jsonGuide.test.ts、json-guide.spec.ts、tool-page-layout.spec.ts、003 任务、074 规格目录五文件、本报告及四份产品文档。共 15 文件。可用 git show --stat checkpoint/product-011-json-guide 查看提交及清单。检查点用于保存进展，未推送、合并、部署或启动 BOOTSTRAP-010。
