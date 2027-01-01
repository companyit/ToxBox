# 094 · PRODUCT-031 浏览器本地文件翻译验收

负责人确认030已正式发布及验收，明确批准恢复历史046文件翻译候选并采用浏览器原生本地翻译、浏览器按需下载语言模型，无新增npm依赖、后端或正文上传。依据原计划最后未实施候选及历史用户需求。 [规格](../specs/094-file-translation/spec.md) · [设计](../specs/094-file-translation/design.md) · [任务](../specs/094-file-translation/tasks.md)。

**结论：PRODUCT-031 全部可执行本地验收通过（PASS），真实本机Chrome原生中英文件翻译通过，正式本地发布包 READY。Firefox、其他真实设备及外部未验证事项独立保留。**

## 功能及验收映射

|需求|优先级|实际实现|
|---|---|---|
|FT31-01|P0|TXT/Markdown/CSV/JSON 纯文本，文件1MiB、原文100000 UTF-16码元，严格UTF-8解码、BOM及换行规范化、拒绝控制字符；读取失败/取消不覆盖原文，读取迟到无效。|
|FT31-02|P0|中英双向，安全上下文及原生API特性检测，availability语言对检测、10秒能力检查保护、明确重新检查，不支持不走云回退；用户开始点击时直接create，原生模型准备进度，失败固定中文。|
|FT31-03|P0|每段最多2000码元，保留空白与换行、不切断UTF-16代理对，可选原生额度测量及有界递归拆分；1000次处理上界、译文400000码元、180秒超时，整份原子完成。|
|FT31-04|P0|独立读取、翻译、能力检查代次，取消及输入/方向变更、清空、离页作废结果；AbortController和destroy释放原生实例，迟到创建实例销毁；复制/失败选中、固定名TXT实际下载、重复URL复用及失效撤销。|
|FT31-05|P1|新增办公页目录、搜索、指南、相关入口；继承敏感独立文档隔离、noindex及双停，隐私政策明确浏览器管理模型网络和缓存。调整共享相关链接的可访问名称为工具名称，简介作为辅助描述，避免与真实结果操作同名。|
|FT31-06|P0|类型、单元组件、SSG、定向/完整回归、真实浏览器原生翻译、生产HTTP/OCR及最终归档验收。|

目前35工具（办公21、开发14）、43个静态HTML（含404）、35指南、105相关工具链接。正式索引仍24条、19工具。新增页 `/office/file-translation/`。

## 原生技术与实际质量

官方资料确认Chrome原生Translator API可在支持设备本地执行，语言包首次可由浏览器下载，支持availability、create、translate和释放信号。Chromium发行版、Chrome版本、策略、设备及下载环境可能影响可用性。本工具采用固定中英双向、用户主动启动、分段及配额检查，未接云服务或自建模型。 [Chrome官方文档](https://developer.chrome.com/docs/ai/translator-api) · [MDN create及取消](https://developer.mozilla.org/en-US/docs/Web/API/Translator/create_static)。

实际本机浏览器探测：已安装Chrome 159.0.8154.113首次状态为可下载，真实模型英译中 `Hello, world!` 返回 `你好，世界！`；中译英 `你好，世界！` 返回 `hello world!`。随附Chromium 156.0.8078.4 暴露API但两个语言对不可用，WebKit 27.2无该API；均正确展示不可用状态及保留文本。 [首轮原生实测](evidence/094/native-probe.json)。

生产探针以合成TXT导入而非模拟模型，英译中 `Hello, world!` / `Thank you.` 实际返回 `你好，世界！` / `谢谢。`，中译英 `你好，世界！` / `谢谢。` 实际返回 `hello world!` / `Thanks.`；两方向空行、原文及实际TXT字节一致。首次任务9984ms、反向145ms为本次实测，不代表其他设备性能。网页请求层外部请求0，不含文件名，localStorage/sessionStorage/可查询IndexedDB清单不变，pagehide清除，320px、200%字号布局符合。浏览器内部语言模型下载与缓存由浏览器管理，网页网络观察不能代替浏览器内部遥测审计。 [正式原生翻译探针](evidence/094/production-translation-probe.json)。

## 测试和缺陷修复

|检查|实际状态|
|---|---|
|类型|通过，正式构建再次执行。|
|单元组件|584/584，82文件。新算法覆盖UTF-8与原始字符分段、字节限制、配额、输出限额及取消。|
|SSG|23/23，20文件，新增文件页清单并更新独立批准数量和负向夹具。|
|库存|154项映射、原文件SHA、唯一owner及负向夹具通过。|
|定向|新增/变更26/26，Chromium及WebKit各13项，包含5文件翻译协议替身、5真实OCR、3交互一致性；原生替身不代替真实模型质量。首轮Firefox 3项启动时报找不到配置目录。|
|全量浏览器|Chromium 427/427、WebKit 427/427，共854/854，标准入口退出0，9.6分钟；预览源、测试及产物摘要一致，端口释放。|
|正式发布入口|6/6，独立正式/预览、真实HTTP及Worker回归。|
|正式SEO发布测试|6/6，43份静态head及双引擎水合、24索引URL、结构化数据及广告统计负向检查。|
|正式静态|43 HTML、24索引URL、35指南、172页脚检查、105相关链接及广告/GA双停。|
|生产隔离|Chrome实际文件翻译通过；Chromium及WebKit各自完整路径、静态无脚本、裸文件与第三方隔离通过，Firefox启动阻塞使该三引擎父测试退出1。既有OCR 11资源、双引擎中英真实识别及TXT生产探针通过。|

首轮文件翻译小屏200%字号存在网格固有宽度溢出（实际332px），改用可收缩列；WebKit导航用例改为等待独立文档完成。首次SSG负向夹具仍采用41页面，按新增批准页调整为42。首轮全量OCR发现新增相关工具链接简介包含“下载 TXT”，与OCR真实下载操作同名；修复共享链接独立可访问名称并保留简介，完整定向26/26通过。首次生产探针修复异步文件读取断言等待，不改变业务行为。第二轮全量发现历史办公工具顺序清单缺新增页，按批准顺序补入；独立生产隔离和SEO计数也更新为26敏感路径及19非索引HTML，最终完整回归854/854通过。

[类型](evidence/094/type.log) · [Vitest](evidence/094/vitest.log) · [SSG](evidence/094/ssg.log) · [库存](evidence/094/inventory.log) · [首轮浏览器](evidence/094/browser-initial.log) · [定向复测](evidence/094/browser-accepted.log)。

[完整回归摘要](evidence/m106c3/runs/2026-12-27T03-35-01.469Z-10421/run.json) · [逐项结果](evidence/m106c3/runs/2026-12-27T03-35-01.469Z-10421/results.json) · [构建摘要](evidence/m106c3/runs/2026-12-27T03-35-01.469Z-10421/build-sha256.json) · [生产OCR](evidence/094/ocr-production-probe.json) · [生产隔离](evidence/094/path-isolation.log) · [正式入口](evidence/094/build-entry.log) · [正式SEO](evidence/094/seo-release.log) · [SEO逐页实测](evidence/seo-growth/seo-1798343095413/results.json)。

## 修改文件范围

- `src/utils/fileTranslation.ts`、`src/views/pages/FileTranslationPage.vue`：原生翻译、分段、输入验证、状态、取消与输出。
- `src/data/pages.ts`、`tools.ts`、`toolGuides.ts`、`relatedTools.ts`、`src/router/routes.ts`、`src/utils/toolOrder.ts`、`sensitivePages.ts`、`src/components/tools/ToolIcon.vue`、`src/components/layout/ToolPageLayout.vue`、`src/views/pages/PrivacyPage.vue`：工具接入、共享链接语义及隐私。
- `config/adsense-readiness.json`、`scripts/check-adsense-readiness.mjs`、`scripts/ssg.mjs`、`scripts/e2e-run.mjs`：批准清单及静态校验。
- `tests/unit/fileTranslation.test.ts`、`e2e/file-translation.spec.ts`、`tests/unit/toolSearch.test.ts`、`e2e/interaction-consistency.spec.ts`及既有页面/目录/SSG/生产审批断言更新。
- 094规格、设计、任务、路线图、开发计划、架构与历史046恢复边界。依赖及锁文件本阶段无新增变更。

## 未验证事项

|事项|状态|
|---|---|
|Firefox|BLOCKED；3定向在启动阶段报 Could not find profile folder，未执行Firefox业务断言。|
|原生兼容性|本机安装Chrome双向成功；随附Chromium语言对不可用，WebKit无API。其他设备、浏览器版本、企业策略、模型下载受限网络未实测。|
|翻译质量|清晰短合成样本通过；真实长文、专业内容、跨段上下文、实际用户任务成功率与语言质量人工评估待验证。|
|真机及无障碍|iPhone/Android、实际Safari键盘/读屏、系统剪贴板及保存交互仍待验收。|
|安全与外部|浏览器内部模型下载、缓存和遥测由浏览器管理；全面依赖安全审计、生产HTTPS/CSP、线上缓存/回滚和024外部市场商业指标待验证。|

## 正式包交付

当前候选 `toolhug-20261227033620609-ae75610e`，381文件、43HTML、35工具、24索引URL、11项OCR资源原始摘要。`npm run build` 退出0，归档与dist逐文件摘要校验通过。最后一次打包为发布测试清单修正后执行，站点与通过真实生产探针的版本逐文件字节一致。

- 上传目录 `dist/`，实际内容16,451,666字节。
- 正式归档 `.ci/handoff/toolhug-20261227033620609-ae75610e/toolhug-20261227033620609-ae75610e-site.tar.gz`，9,566,687字节。
- 收据SHA256 `38f0c78d8efa5a5b6ae4efcf377b9635c1fd7632cc9eab38b8027ec52c8e29e9`
- 清单SHA256 `f25c1c0f34d2d2c54029f1407e27a64a09417ff998425f72aa5fd6dcd7c7731e`
- 归档SHA256 `b8afbe8d2b7db5c76d57db50fafdee9f2adfb79f17c89479f5eda649101ed785`

[交接凭据](evidence/094/handoff.json) · [独立包校验](evidence/094/package-check.json)。负责人解压并上传全部内容至现有站点根目录，保留完整OCR资源。 [发布指南](../release/runbook.md)。
