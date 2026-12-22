# 076 · ToolHug 全站视觉升级验收

2026-12-22 · TASK-PRODUCT-013 · 正式发布 **NO-GO**。本地视觉实现见 [规格](../specs/076-global-design-system/spec.md)、[设计和组件契约](../specs/076-global-design-system/design.md)、[任务](../specs/076-global-design-system/tasks.md)。

## 工作副本与范围

独立 Git worktree ToolHug-013，分支 checkpoint/product-013-ui，从 checkpoint/product-011-json-guide 的 8a139cbcb32bbd0c3230812179678287a38d58cd 建立。原工作区的 5 个已改文件、14 个未跟踪文件（含 072、073、075）保留在原处，未带入此分支。工作前记录路径、Git 状态和 19 个 SHA-256。main、R1、R2、011 保留原引用。使用已有依赖副本，未安装服务、更新锁文件、变更域名、推送、合并或上线。

## U1–U3 · 逐页复核

基线取 011 原始构建。全部 30 个工具均使用标题、说明、图标、面包屑和帮助入口组件。逐页检查了工具操作区、可见按钮及菜单、各自的结果形式、状态容器、四个指南块及页脚。指南嵌在工作区，JSON 交互后折叠，其他工具保留原锚点。没有单设指南 URL。卡片和其他页面不计工具状态区。

表中单位为 CSS px，取 Chromium 浅色初始态，375×812 与 1440×940。高度为页面滚动高度，短页至少为视口高。文本区按 DOM 顺序，破折号表示没有 textarea，例如文件、日期、表格或动态结果。状态区数量为操作区已有 status 和 alert 节点数，不代表测试分支数。以下逐行关注点配合七档检查和原功能回归，未宣称人工穷举所有异常组合。

|页面与路径|基线问题或关注点及处理|375 高度|1440 高度|1440 文本区高度|状态区数|
|---|---|---:|---:|---|---:|
|让日常工作，轻松一点。 `/`|品牌、搜索与目录缺少层次。增加品牌插画、常用任务，移动收紧卡片|8483→6697|2973→2726|—|0|
|办公工具 `/office/`|办公任务较多，统一 16 张卡的标题行和底部入口|4602→3687|1491→1413|—|0|
|开发者工具 `/developer/`|长描述造成行差，统一 14 张卡的自然折行和行高|4080→3307|1515→1505|—|0|
|关于顺手集 `/about/`|长文字边界分散，采用居中窄栏和章节分隔|3643→4264|2000→2508|—|0|
|隐私政策 `/privacy/`|长列表阅读密度高，收窄行长并强调列表标记|4227→4802|2651→2897|—|0|
|联系我们 `/contact/`|短内容留白和链接层次，统一页脚及文章容器|1233→1379|977→1120|—|0|
|服务条款 `/terms/`|文本段落间距，统一章节间隔与正文行高|1988→2179|1433→1582|—|0|
|页面不存在 `/404.html`|返回入口辨识度，居中错误码和返回链接|812→812|940→940|—|0|
|2FA 动态验证码 `/developer/2fa/`|密钥输入与动态结果，强化主动作和焦点，保留清除|2554→2561|1651→1719|—|3|
|Base64 编解码 `/developer/base64/`|长输入与只读结果混淆，区分结果面板并修正方向菜单高度|2822→2743|2111→2088|205/214|1|
|Cron 执行时间预览 `/developer/cron-preview/`|表达式与模式提示，统一选择和时间结果间距|2246→2270|1578→1646|—|1|
|IPv4 子网掩码换算 `/developer/ipv4-subnet/`|地址、前缀与多行结果，保留长结果独立高度|2966→2879|2157→2081|112/295|1|
|JSON 结构对比 `/developer/json-diff/`|双输入与结构路径，统一差异色和分页按钮|4084→3928|2228→2106|290/290|3|
|JSON 格式化与校验 `/developer/json-formatter/`|说明占高，模式与说明分栏；保护选区与指南返回|1917→1917|1495→1383|384/384|1|
|JSON 字段脱敏 `/developer/json-redact/`|规则与原文长度不同，区分路径、编辑和只读结果|4039→3945|2754→2690|282/103/282|1|
|JSON ↔ YAML 转换 `/developer/json-yaml/`|输入与输出上下距离长，双栏等高并保留错误提示|3413→3279|2350→1883|264/264|1|
|NDJSON 与 JSON 数组互转 `/developer/ndjson/`|多个选择框高度不稳，统一菜单及结果层次|2941→2912|2114→2119|205/214|2|
|正则表达式测试 `/developer/regex-tester/`|表达式与样本文本区分，保留匹配结果和超时提示|2462→2490|1560→1610|127/208|1|
|时间戳转换 `/developer/timestamp/`|单位与方向混排，统一选择器并独立只读区|2878→2873|1954→1931|128/134|1|
|URL 编解码 `/developer/url-encoder/`|对照编码结果，保留大编辑器和对齐操作|3304→3251|1997→2023|384/384|1|
|URL 参数解析 `/developer/url-query/`|查询长值与列表，统一菜单、焦点和错误区|2276→2305|1622→1674|181|1|
|UUID 生成 `/developer/uuid/`|参数与批量输出，强化只读面板和复制入口|2563→2505|1825→1826|214|1|
|CSV 与 JSON 表格互转 `/office/csv-json/`|规则多且结果远，压缩说明字号，双栏对照并突出保真提醒|4900→4574|2963→2378|264/264|1|
|日期差与日期加减 `/office/date-calculator/`|日期与模式切换，强调计算按钮并保留短结果|2825→2717|1946→1864|85|1|
|文件对比 `/office/file-diff/`|文件读入与左右预览，区分选择、读取限制和差异行|3647→3502|2050→1961|264/264|3|
|图片压缩与格式转换 `/office/image-convert/`|队列过长，突出文件入口，多列等高结果与底部下载|3134→3024|1770→1732|—|1|
|图片尺寸与裁剪 `/office/image-crop/`|文件选择与裁剪预览，突出文件边界，保留画布比例|2615→2559|1630→1578|—|1|
|图片转 PDF `/office/images-to-pdf/`|多个选择框与导出，统一菜单高度与生成主动作|3002→2890|1938→1905|—|1|
|表格转 Markdown `/office/markdown-table/`|输入和表格预览并存，保留滚动，统一方向和反馈|2452→2391|1660→1679|189|2|
|PDF 合并 `/office/pdf-merge/`|排序与合并易混，突出合并和文件选择|2294→2320|1575→1573|—|1|
|PDF 页面整理 `/office/pdf-organizer/`|缩略图与文件操作，保留拖拽区域和原有焦点顺序|2736→2735|1669→1664|—|1|
|PDF 拆分与选页导出 `/office/pdf-split/`|选页与导出分支，突出主操作与模式菜单|2940→2915|1870→1868|—|1|
|按字段对比记录 `/office/record-diff/`|字段过滤和长报告，统一双编辑器、筛选和分页|3108→3099|1845→1868|244/244|4|
|文本整理 `/office/text-cleanup/`|原文与结果间距长，并排整理和复制，保留差异入口|3202→3067|2299→1861|239/239|1|
|文本差异对比 `/office/text-diff/`|左右原文和增删行，统一对比色与行间距|3072→3015|1824→1738|264/264|1|
|文本统计 `/office/text-statistics/`|统计项较密，保留摘要层次与宽屏并排|3102→3073|2073→2098|384|1|
|文本处理工作台 `/office/text-workbench/`|多组连续操作，统一选择器、按钮与进度|4065→3916|2781→2755|239|1|
|Word 转 PDF（DOCX 简版） `/office/word-to-pdf/`|导入和预览，突出文件入口和主按钮，保留打印流程|2685→2680|1608→1602|—|1|

## U4 · 视觉与性能证据

- [桌面总览](evidence/076/desktop.jpg) · [手机总览](evidence/076/mobile.jpg) · [桌面首页](evidence/076/home-1440.jpg) · [手机首页](evidence/076/home-375.jpg) · [JSON 桌面结果](evidence/076/json-formatter-1440.jpg) · [JSON 手机结果](evidence/076/json-formatter-375.jpg)。
- 完整离线图册在本工作副本的 `.ci/ui/index.html`。011 与 013 各 76 张全页图和 14 张深色首屏，另附四工具合成结果 8 张。报告随附六张代表图，其余仅本机保存。全站数据由 [audit.mjs](../specs/076-global-design-system/audit.mjs) 生成，详见本机 `.ci/ui/{before,after,after-firefox,after-webkit}/metrics.json`。
- 七档为 375、390、768、1024、1280、1440、1920。检查文档横向溢出、控件越界、菜单与按钮最小高度、同组卡高、标题/说明/链接相对偏移。用短成功和带 160 个连续字符的错误文本压力检查状态区，只测布局，不改业务逻辑。Chromium 全页截图和缩略图作补充，不能代替真机或人工读屏。
- 基线开发者分类卡片高差 375 下 47.59px，1440 下 23.80px。改为网格等高行和底部操作。首页 375 高度减约 21.1%，1440 减约 8.3%。同组长文完整显示，局部留白由最长文案决定。较长的 URL、CSV 和 JSON 说明在手机上仍占空间，未删减保真或隐私提示。
- 资源比较取 Chromium 预览 1440 首次直达，从本地拦截记录中去重，逐文件 gzip 后求和。包含内联 SVG、样式和预加载文件，不含用户操作后的异步成本、传输协议及真实缓存。增加来自内联图形、图标映射和共用样式，无新增外部字体、第三方服务或动画库。仅能判断资源增量。公网 LCP、INP、CLS、低端设备耗时为 NOT VERIFIED。

|页面|011 字节|013 字节|增量|
|---|---:|---:|---:|
|/|73902|80979|+7077 B / +9.6%|
|/developer/json-formatter/|96802|100895|+4093 B / +4.2%|
|/office/csv-json/|102401|106517|+4116 B / +4.0%|
|/office/text-cleanup/|93963|98069|+4106 B / +4.4%|
|/office/image-convert/|93119|97226|+4107 B / +4.4%|
|30 工具中位数|93541|97647|+4106 B / +4.4%|

## U5 · 差异复审

- 对比 011 和 013 的 Vue SFC，独立检查 setup 脚本及模板的 on、model、disabled、value、aria-invalid、download、readonly、checked 绑定。移除新增装饰组件导入因素后，差异集中在 ToolCard 将按名称推断的图案交给类型完整的 ToolIcon。其余工具逻辑未变。首页原搜索、清空、合成输入、唯一匹配逻辑保持，常用链接仅无搜索词时显示。工作区顺序遵循输入、动作、结果。未引入自动聚焦、键盘劫持或持久化。
- 检查所有变更路径和新增内容。没有改动算法、路由表、工具数据、广告、统计、私密页面判断、离页清除、依赖、锁、现有测试、托管或生产配置。新图形无外部引用，未引入上传、外部请求、密钥或新存储。图册和合成输入仅本地。上线后是否带来流量和收益未验证。
- 两套静态产物对照原工作副本同名目录，逐页比较 title、description、H1、robots、canonical，按重复次数检查所有旧链接。保留原 601 个站内链接，仅首页增加四个既有目标的快捷入口。robots.txt 和 sitemap.xml 按是否存在分别校验。正式站仍为 19 个可索引工具、11 个排除工具、24 个 sitemap 地址。索引资格不等于收录或访问。
- 预览未启用广告，正式配置四入口为 /、/office/、/developer/、/about/。16 个 GA 许可入口、全部工具无广告与 21 个隔离工具的规则不变。路径测试使用本地替身。通过说明符合现有规则，不能保证已许可脚本无法读 DOM。替身能读许可页输入，回退兼容风险仍按 071 处理。未把替身读权限当作真实第三方已收集内容。

## 缺陷轨迹与限制

1. 视觉矩阵首轮在 WebKit 发现原生菜单 23px，部分为 34px。普通配色下以 CSS 绘制箭头，保留原生 select 和强制色回退。初次 Chromium UI 定向 92/94，375 和 1024 关闭指南时滚动 8→0。24px 页首留白与滚动安全区相抵触，恢复原来 32px 后重新验证。
2. 首次完整回归档案为 `docs/verification/evidence/m106c3/runs/2026-12-22T12-59-48.578Z-4497`。Firefox 报告部分卡片链接和控件 43.99994px、编辑器 383.99997px。先前自建测量四舍五入未识别。增大触控区并统一标题、说明、编辑区行距，新增探针改为未取整尺寸，保留原大屏 384px 等值断言。
3. Firefox 和 WebKit 在 375 下把 400×300 样图的 10% 拖动映射为 (40,31)。271×203.25 的预览与整数化指针叠加。窄屏回收重复内边距，宽度向下对齐 8px 网格。280×210 的探针在三引擎得到 (40,30)，裁剪数学、输出和手柄区域不变。旧浏览器不识别 CSS round 时保留原 max-width 回退，任意缩放和任意图像仍存在指针像素量化，精确值用坐标输入复核。
4. **FAIL** 沿用 074 的独立文档草稿恢复、WebKit 默认 Tab 限制，零失败的自动化也不能覆盖这些人工结论。**BLOCKED** 真实 Safari、iPhone、VoiceOver、现网环境、账户与回滚验收未由本次本地工作解除。**NOT VERIFIED** 真实设备强制色表现、生产流量和性能。等待负责人验收和独立发布授权。

## 本地门禁记录

|项目|证据|
|---|---|
|npm run type-check、build:preview、build|PASS。两次构建入口均含类型检查，预览和正式各 38 HTML。正式产物本地生成、解包和摘要校验|
|npm run test:vitest|PASS · 73 文件，515 项|
|npm run test:ssg|PASS · 23 项|
|npm run test:inventory|PASS · 154 项旧身份、原始摘要和归属，含负向检查|
|链接及广告静态审计|PASS · 预览及正式各 605 个内部目标含锚点、152 次页脚检查、30 个指南|
|视觉布局|PASS · 三引擎各 266 组，共 798 组。标题、说明、链接与卡高最大偏差小于 0.001px。可见工具按钮、菜单、目录卡片和帮助入口最小 46px。未发现横向溢出与控件越界|
|合成操作|PASS · JSON 格式化、CSV 转 JSON、文本整理和三张 PNG 批处理，三引擎各 28 组。检查输入保持、输出非空或结果张数、宽屏左右文本区顶部与高度、批量等高与横向边界。结果正确性另见业务用例|
|发布包、路径及隔离|PASS · package.test.mjs 17 项，path-isolation.test.mjs 4 项（含三引擎）。37 个规范路径及显式别名、36 个无斜杠路径、无脚本、404、隔离和加载边界。真实 BFCache 命中次数为零，未据此判定恢复行为|

最终 `npm run test:e2e` PASS，目录 `docs/verification/evidence/m106c3/runs/2026-12-22T13-14-36.473Z-11096`，含 run.json、results.json、build-sha256.json 和 HTML。784.1 秒。按测试文件、套件路径、标题和引擎对照原工作区 011 的 2026-12-21T13-58-45.449Z-8533，用例集合相同。每项恰有一次结果，0 失败、跳过、重试和不稳定项。核对 162 份源码、344 份预览文件、46 份 e2e、8 份辅助文件摘要，测试期间未变。

|引擎|成功|失败|跳过|
|---|---:|---:|---:|
|Chromium|384|0|0|
|Firefox|384|0|0|
|WebKit|384|0|0|

`node --test --test-concurrency=1` 分别运行 tests/release 下 build-entry.test.mjs 6/6 和 seo-growth.test.mjs 6/6，均 PASS。SEO 为原脚本的双引擎检查。专项证据保存在本机 .ci/final-evidence，完整回归与临时日志未打入站点。Node 24.21.0。原副本的本机 4177 预览在回归结束后已恢复，此地址不展示改版。Vite 对未来 native 配置加载方式有原有扩展名告警，当前构建通过。

首轮 1,142 通过、10 失败，9 项 Firefox、1 项 WebKit。修复后 Firefox 和 WebKit 相关原用例 18/18。详见上文缺陷记录。定向与全量不累计计数。

正式本地构建 toolhug-20261222131438550-bea77929，346 个站点文件。归档 SHA-256 为 `52bf5fe0b83cdc3ac15950a23530771aeac22b85127eb54f31edbe327f9828f1`。详细 receipt、manifest 摘要在本机 .ci/handoff 同名目录的 handoff.json。此为提交前工作树构建证据，未绑定未来提交版本，不用作上线凭据。

## 修改文件清单

相对 011，按 Git 路径逐项列示。可用 `git diff --name-status 8a139cb checkpoint/product-013-ui` 复核。

- `docs/product/next-product-investment-proposal.md`
- `docs/product/product-opportunity-backlog.md`
- `docs/product/roadmap.md`
- `docs/specs/076-global-design-system/audit.mjs`
- `docs/specs/076-global-design-system/design.md`
- `docs/specs/076-global-design-system/spec.md`
- `docs/specs/076-global-design-system/tasks.md`
- `docs/verification/076-global-design-system.md`
- `docs/verification/evidence/076/desktop.jpg`
- `docs/verification/evidence/076/home-1440.jpg`
- `docs/verification/evidence/076/home-375.jpg`
- `docs/verification/evidence/076/json-formatter-1440.jpg`
- `docs/verification/evidence/076/json-formatter-375.jpg`
- `docs/verification/evidence/076/mobile.jpg`
- `src/assets/base.css`
- `src/assets/main.css`
- `src/components/brand/BrandMark.vue`
- `src/components/brand/ToolStack.vue`
- `src/components/layout/SiteFooter.vue`
- `src/components/layout/SiteHeader.vue`
- `src/components/layout/ToolPageLayout.vue`
- `src/components/tools/DiffTable.vue`
- `src/components/tools/ToolCard.vue`
- `src/components/tools/ToolIcon.vue`
- `src/views/HomeView.vue`
- `src/views/JsonFormatterView.vue`
- `src/views/TotpView.vue`
- `src/views/pages/CategoryPage.vue`
- `src/views/pages/CsvJsonPage.vue`
- `src/views/pages/DateCalculatorPage.vue`
- `src/views/pages/ImageConvertPage.vue`
- `src/views/pages/ImageCropPage.vue`
- `src/views/pages/ImagesToPdfPage.vue`
- `src/views/pages/JsonDiffPage.vue`
- `src/views/pages/JsonYamlPage.vue`
- `src/views/pages/PdfMergePage.vue`
- `src/views/pages/PdfSplitPage.vue`
- `src/views/pages/TextCleanupPage.vue`
- `src/views/pages/WordToPdfPage.vue`
