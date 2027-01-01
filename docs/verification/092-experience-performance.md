# 092 · PRODUCT-029 全站体验与性能优化验收

负责人批准本轮全站体验迭代、沿用现有依赖及正式本地包交付，由负责人上传。项目 ToolHug-013。 [规格](../specs/092-experience-performance/spec.md) · [设计](../specs/092-experience-performance/design.md) · [任务](../specs/092-experience-performance/tasks.md)。

**结论：PRODUCT-029 可执行本地验收全部通过（PASS），本地正式发布包 READY，线上及其他未验证事项独立保留。**

## 功能与需求对应

|需求|优先级|具体实现|
|---|---|---|
|UX29-01|P0|OCR、Excel/CSV、CSV查看、PDF压缩移动端操作区及触控目标优化，分类搜索支持小屏换行。首轮回归发现320px、200%字号搜索区宽399px，定位为网格最小内容宽度，增加可收缩轨道及控件宽度约束。|
|UX29-02|P0|通过本地图片校验后显示预览及尺寸，独立选择版本和识别任务版本，阶段进度单调，识别原文及可恢复的中文去空格显示，复制和TXT与当前显示一致，下载初始化失败仍保留复制能力。|
|UX29-03|P1|Excel页面抽离轻量限值常量，重型ZIP和转换模块在转换或XLSX导入时动态加载，复制和生成下载URL沿用原有接口；OCR仍仅开始识别时加载引擎和语言模型。|
|UX29-04|P1|首页保留连续规范化匹配与稳定排序，空结果再对多词进行跨字段匹配；办公与开发分类页提供独立搜索、计数、清除回焦、空状态及离页清除，SSG保留完整工具目录。|
|UX29-05|P0|Excel和CSV文件读取可取消，晚到数据不能覆写当前输入；CSV保留原文，重复下载复用结果Blob URL；OCR更换图片、取消、清空、变更语言及离页作废任务，资源撤销。|
|UX29-06|P0|执行类型、单元/组件、SSG、浏览器、生产资源和发布包验证。|

## 实际性能

以028正式候选 `toolhug-20261227005006473-2b4ee8ea` 为基线。两种浏览器新建环境并实际打开正式Excel页，记录初始JS请求，实际开始转换后记录新增模块。以文件原始字节和同一gzip level 9口径比较，网络禁用外部请求。

|指标|028|029|减少|
|---|---:|---:|---:|
|Excel页面入口原始JS（字节）|109990|6168|94.4%|
|Excel页面入口gzip（字节）|34330|3010|91.2%|
|初始JS请求文件原始合计（字节）|342891|223857|34.7%|
|初始JS请求文件gzip合计（字节）|127344|88750|30.3%|

当前进入页面时尚未请求转换模块，转换后实际请求，保留前导零 `001`。两种浏览器零外部请求。字节变化不等同于真实用户网络耗时。 [基线](evidence/092/baseline.json) · [真实请求与字节](evidence/092/loading-probe.json)。

## OCR与文件隐私

生产HTTP探针使用320px Chromium及WebKit实际识别中英混合合成图片，原文为 `本 地 文字 识别` 和 `HELLO WORLD` 两行。11项资源原始字节与SHA一致，实际按需请求同源Worker、LSTM JS/WASM及两个语言模型，外部请求0、存储名单不变、URL无文件名、实际TXT下载等于结果、pagehide清除。 [生产探针](evidence/092/ocr-production-probe.json)。

新预览使用经过校验的本地Blob URL，结果文本始终只在浏览器内处理，未新增依赖、上传、持久化、统计或广告。原文与派生文本均保留换行及英文空格，中文空白清理是用户可选项。

## 未验证事项

|事项|状态|
|---|---|
|Firefox|BLOCKED，首轮14项在浏览器启动时报 `Could not find profile folder`，没有执行相应业务断言。|
|真机及人工|iPhone/Android、实体Safari键盘、读屏、系统实际剪贴板及保存交互待验证。|
|性能|真实移动网络、低内存设备、核心网页指标及线上缓存性能待验证。|
|OCR质量|真实用户图片、复杂排版、低清晰、手写等识别准确率待验证；本轮合成样本不能代替人工评估。|
|线上与安全|真实托管HTTPS/CSP、缓存、OCR资源MIME、发布后冒烟与回滚、全面依赖安全审计待验证。|
|市场商业|024外部用户、搜索及账户报表等继承保留。|

## 完整测试与缺陷复测

|检查|实际结果|
|---|---|
|类型检查|通过，最终正式构建再次执行并通过。|
|单元组件|578/578，81文件。|
|SSG|23/23，20文件。|
|浏览器全量回归|Chromium 417/417、WebKit 417/417，共834/834，退出0，8.9分钟，端口释放；包含分类320px与200%字号、OCR及文件取消和导出、真实Worker处理和全部34工具。|
|测试库存|154项映射、原文件SHA、唯一owner、发现及负向夹具通过。|
|生产入口|6/6，正式与预览独立、所有路线及404、实际裁剪/PDF整理/JSON-YAML。|
|正式静态与广告检查|42 HTML、24索引URL、34指南、168页脚检查，正式和预览均广告与GA双停。|

首轮新增用例中，共28项Chromium/WebKit通过；Firefox启动失败。首次全量执行发现分类搜索在200%字号时横向溢出，停止该轮并修复；最终双引擎完整回归全部通过。标准发布入口第一次与全量回归并行占用4177端口，连接到正在运行的预览服务造成一次产物比较失败；全量释放端口后独立执行6/6通过。上述两次失败均有明确原因和复测证据。

[Vitest](evidence/092/vitest.log) · [SSG](evidence/092/ssg.log) · [首轮定向](evidence/092/browser-initial.log) · [库存](evidence/092/inventory.log) · [正式入口](evidence/092/build-entry.log)。

[完整回归摘要](evidence/m106c3/runs/2026-12-27T01-14-17.890Z-5574/run.json) · [逐项结果](evidence/m106c3/runs/2026-12-27T01-14-17.890Z-5574/results.json) · [构建摘要](evidence/m106c3/runs/2026-12-27T01-14-17.890Z-5574/build-sha256.json)。

## 修改文件范围

- `src/utils/toolSearch.ts`、`src/views/pages/CategoryPage.vue`，搜索及分类布局。
- `src/utils/imageOcr.ts`、`src/views/pages/ImageOcrPage.vue`、`src/data/toolGuides.ts`，OCR进度、原图及文字结果。
- `src/utils/excelCsvLimits.ts`、`src/utils/excelCsv.ts`、`src/views/pages/ExcelCsvPage.vue`、`src/views/pages/CsvViewerPage.vue`，按需加载与异步文件状态。
- `src/assets/main.css`，移动端触控与行内操作布局。
- `tests/unit/toolSearch.test.ts`、`tests/unit/imageOcr.test.ts`、`e2e/image-ocr.spec.ts`、`e2e/experience-performance.spec.ts`，新增及更新回归。
- 092规格、开发计划、路线图、架构决策及验收证据；依赖与锁文件本轮未新增变更。

## 正式发布交付

最终 `npm run build` 退出0，候选 `toolhug-20261227011755053-4dc8d534`。正式378个站点文件、42 HTML、24索引URL、34指南；11项OCR资源SHA、归档及dist与候选逐文件摘要均通过。生产探针重新执行通过。正式包未上传。

- 上传目录 `dist/`（16,356,755 字节实际内容）。
- 正式归档 `.ci/handoff/toolhug-20261227011755053-4dc8d534/toolhug-20261227011755053-4dc8d534-site.tar.gz`（9,550,261 字节）。
- 收据 SHA-256 `498e4fac5ebd871143915eaaa06695899f74534fa04fab0c181ead3e79660d3e`
- 清单 SHA-256 `ee51b583642c64890c5cb88538e650d338750341b44e2f53d5bf781db47652e8`
- 归档 SHA-256 `0c42c61fd67a025ff31651754f0e7171f5d1496a2aa0d207f8855bdfd94a48c2`

[交接凭据](evidence/092/handoff.json) · [独立包校验](evidence/092/package-check.json) · [生产入口实测](evidence/build-entry/toolhug-20261227011755053-4dc8d534/results.json)。

解压归档，将全部站点文件上传至已有站点根目录，保留完整 `ocr-assets/`。发布后由负责人进行线上验证。参见 [发布指南](../release/runbook.md)。
