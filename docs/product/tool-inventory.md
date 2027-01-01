# Toolbox 现有工具清单

审查日期 2026-12-19。实际代码基线为 `59e20a479e3fecd3f7fe1ee82e068923f924cbf5`，与战略 V1.0 一致。开始时已有 `docs/product/roadmap.md` 的修改和未跟踪的 `docs/product/strategy-roadmap.md`，本次保留两项既有改动。

以[工具登记](../../src/data/tools.ts)、[页面定义](../../src/data/pages.ts)、[路由装载](../../src/router/routes.ts)和[工具指南](../../src/data/toolGuides.ts)交叉核对。共 30 个唯一工具 ID、30 个独立路径、30 项指南。原分类办公 16、开发 14。以下按源码登记顺序。每个工具已找到页面、执行入口、核心实现与历史测试依据。实现状态针对**当前描述的功能**，登记状态均为 `preview`。DOCX 简版打印同样已实现，版式能力见限制。

所有条目的内容处理在浏览器本地完成，以页面、Worker 或工具模块的源码为依据。DOCX 最后一步调用系统打印。此结论仅覆盖工具输入输出处理，不涵盖站点资源及脚本请求。正式配置列来自[索引白名单源码](../../src/data/indexing.ts)，当前为 19 个工具可索引、11 个工具未列入白名单。现场索引、托管及实际网络行为待验。

下面的测试和验证链接分别指向现存测试代码和历史执行报告，本轮为静态审阅，未重跑。当前候选回归、真机、真实剪贴板和读屏验收仍应按[战略路线图](strategy-roadmap.md)另行核查。相关工具为审查建议，现有实现及授权记录可参照[开发路线](roadmap.md)和[进度](progress.md)。分类口径及市场对应关系见[产品矩阵审查](product-matrix-review.md)。

## IPv4 子网掩码换算

- ID `ipv4-subnet`，页面 `/developer/ipv4-subnet/`，原分类开发，建议 Developer & Data，正式索引白名单未列入。
- 实现状态为已实现。掩码与前缀互转、主机范围、地址范围转 CIDR、两网段关系及清单合并。
- 用户问题是配置网络前核对网段、交集和覆盖范围。主要用户为运维、网络工程师。
- 本地处理为是。限制为仅 IPv4，合并最多 256 条且不扩大覆盖。
- 关联工具 `timestamp`。
- 页面与核心实现 [Ipv4SubnetPage.vue](../../src/views/pages/Ipv4SubnetPage.vue)、[ipv4Address.ts](../../src/utils/ipv4Address.ts)、[ipv4CidrMerge.ts](../../src/utils/ipv4CidrMerge.ts)、[ipv4NetworkRelation.ts](../../src/utils/ipv4NetworkRelation.ts)、[ipv4Range.ts](../../src/utils/ipv4Range.ts)、[ipv4Subnet.ts](../../src/utils/ipv4Subnet.ts)。
- 测试及历史验证 [ipv4Subnet.test.ts](../../tests/unit/ipv4Subnet.test.ts)、[ipv4Range.test.ts](../../tests/unit/ipv4Range.test.ts)、[ipv4NetworkRelation.test.ts](../../tests/unit/ipv4NetworkRelation.test.ts)、[ipv4CidrMerge.test.ts](../../tests/unit/ipv4CidrMerge.test.ts)、[065-ipv4-subnet](../verification/065-ipv4-subnet.md)。

## NDJSON 与 JSON 数组互转

- ID `ndjson`，页面 `/developer/ndjson/`，原分类开发，建议 Developer & Data，正式索引白名单未列入。
- 实现状态为已实现。双向转换、逐行校验报告、文件导入和结果下载，保留数字词元。
- 用户问题是把日志逐行检查后转给接受 JSON 数组的系统。主要用户为数据工程师、运维。
- 本地处理为是。限制为20 万码元，有结构与条数预算。
- 关联工具 `json-formatter`、`json-diff`、`csv-json`。
- 页面与核心实现 [NdjsonPage.vue](../../src/views/pages/NdjsonPage.vue)、[ndjson.ts](../../src/utils/ndjson.ts)。
- 测试及历史验证 [ndjson.test.ts](../../tests/unit/ndjson.test.ts)、[061-ndjson-converter](../verification/061-ndjson-converter.md)。

## Cron 执行时间预览

- ID `cron-preview`，页面 `/developer/cron-preview/`，原分类开发，建议 Developer & Data，正式索引白名单未列入。
- 实现状态为已实现。从 UTC 起点预览最多十次，支持每天、工作日、每周、分钟间隔生成表达式。
- 用户问题是上线调度前核对触发时刻。主要用户为运维、开发者。
- 本地处理为是。限制为五字段数字语法，UTC，非 Quartz。
- 关联工具 `timestamp`、`date-calculator`。
- 页面与核心实现 [CronPreviewPage.vue](../../src/views/pages/CronPreviewPage.vue)、[cronPreview.ts](../../src/utils/cronPreview.ts)。
- 测试及历史验证 [cronPreview.test.ts](../../tests/unit/cronPreview.test.ts)、[058-cron-preview](../verification/058-cron-preview.md)。

## 正则表达式测试

- ID `regex-tester`，页面 `/developer/regex-tester/`，原分类开发，建议 Developer & Data，正式索引白名单未列入。
- 实现状态为已实现。Worker 执行 JavaScript 正则，展示匹配位置和捕获组。
- 用户问题是调试提取规则和匹配边界。主要用户为前端、数据人员。
- 本地处理为是。限制为仅 JS 语义，有超时及结果预算。
- 关联工具 `text-cleanup`、`text-workbench`。
- 页面与核心实现 [RegexTesterPage.vue](../../src/views/pages/RegexTesterPage.vue)、[regexTester.ts](../../src/utils/regexTester.ts)、[regexTester.worker.ts](../../src/workers/regexTester.worker.ts)。
- 测试及历史验证 [regexTester.test.ts](../../tests/unit/regexTester.test.ts)、[057-regex-tester](../verification/057-regex-tester.md)。

## URL 参数解析

- ID `url-query`，页面 `/developer/url-query/`，原分类开发，建议 Developer & Data，正式索引白名单未列入。
- 实现状态为已实现。解析完整链接或查询串，顺序保留重复和空值，可切换表单加号语义。
- 用户问题是排查参数实际传值和重复提交。主要用户为前端、接口联调人员。
- 本地处理为是。限制为仅解析查询，单轮解码，不请求链接。
- 关联工具 `url-codec`。
- 页面与核心实现 [UrlQueryPage.vue](../../src/views/pages/UrlQueryPage.vue)、[urlQuery.ts](../../src/utils/urlQuery.ts)。
- 测试及历史验证 [urlQuery.test.ts](../../tests/unit/urlQuery.test.ts)、[056-url-query](../verification/056-url-query.md)。

## JSON 字段脱敏

- ID `json-redact`，页面 `/developer/json-redact/`，原分类开发，建议 Developer & Data，正式索引白名单未列入。
- 实现状态为已实现。按显式 JSON Pointer 替换字段，可复制或下载，保留未选字段和数字。
- 用户问题是分享日志前去掉已知敏感值。主要用户为运维、支持、开发者。
- 本地处理为是。限制为不会自动发现敏感字段，严格 JSON，拒绝重叠路径。
- 关联工具 `json-formatter`、`json-diff`。
- 页面与核心实现 [JsonRedactPage.vue](../../src/views/pages/JsonRedactPage.vue)、[jsonRedact.ts](../../src/utils/jsonRedact.ts)、[jsonRedact.worker.ts](../../src/workers/jsonRedact.worker.ts)。
- 测试及历史验证 [jsonRedact.test.ts](../../tests/unit/jsonRedact.test.ts)、[055-json-field-redaction](../verification/055-json-field-redaction.md)。

## JSON 结构对比

- ID `json-diff`，页面 `/developer/json-diff/`，原分类开发，建议 Developer & Data，正式索引白名单未列入。
- 实现状态为已实现。字段路径增删改、文件导入、筛选与路径定位，忽略对象键顺序，按十进制值比较数字。
- 用户问题是找出接口或配置实际变更。主要用户为开发者、测试。
- 本地处理为是。限制为数组按索引，每侧 10 万码元、导入 40 万字节。
- 关联工具 `record-diff`、`text-diff`、`json-formatter`。
- 页面与核心实现 [JsonDiffPage.vue](../../src/views/pages/JsonDiffPage.vue)、[jsonFile.ts](../../src/utils/jsonFile.ts)、[jsonDiffNavigation.ts](../../src/utils/jsonDiffNavigation.ts)、[jsonDiff.ts](../../src/utils/jsonDiff.ts)、[jsonFile.worker.ts](../../src/workers/jsonFile.worker.ts)、[jsonDiff.worker.ts](../../src/workers/jsonDiff.worker.ts)。
- 测试及历史验证 [jsonDiff.test.ts](../../tests/unit/jsonDiff.test.ts)、[jsonDiffNavigation.test.ts](../../tests/unit/jsonDiffNavigation.test.ts)、[jsonFile.test.ts](../../tests/unit/jsonFile.test.ts)、[051-json-structural-diff](../verification/051-json-structural-diff.md)、[053-json-diff-file-import](../verification/053-json-diff-file-import.md)、[054-json-diff-navigation](../verification/054-json-diff-navigation.md)。

## 按字段对比记录

- ID `record-diff`，页面 `/office/record-diff/`，原分类办公，建议 Developer & Data，正式索引白名单未列入。
- 实现状态为已实现。导入或粘贴两份同格式 CSV 或 JSON，选共同键匹配，按记录/字段显示变化。
- 用户问题是按业务编号核对新旧导出或名单。主要用户为运营、数据人员、质量人员。
- 本地处理为是。限制为匹配键需有效且唯一，不做模糊关联。
- 关联工具 `csv-json`、`json-diff`、`file-diff`。
- 页面与核心实现 [RecordDiffPage.vue](../../src/views/pages/RecordDiffPage.vue)、[csvJson.ts](../../src/utils/csvJson.ts)、[utf8.ts](../../src/utils/utf8.ts)、[recordDiff.ts](../../src/utils/recordDiff.ts)、[recordDiff.worker.ts](../../src/workers/recordDiff.worker.ts)。
- 测试及历史验证 [recordDiff.test.ts](../../tests/unit/recordDiff.test.ts)、[064-record-diff](../verification/064-record-diff.md)。

## 文件对比

- ID `file-diff`，页面 `/office/file-diff/`，原分类办公，建议 Files & Documents，正式索引白名单未列入。
- 实现状态为已实现。读两份 UTF-8 文件，逐行对比、筛选分页和复制报告。
- 用户问题是直接比较本地导出和配置文件。主要用户为开发者、办公人员。
- 本地处理为是。限制为TXT/MD/CSV/JSON，每份 2 MiB、50 万码元、5000 行，按行。
- 关联工具 `text-diff`、`record-diff`、`json-diff`。
- 页面与核心实现 [FileDiffPage.vue](../../src/views/pages/FileDiffPage.vue)、[textDiff.ts](../../src/utils/textDiff.ts)、[fileDiff.ts](../../src/utils/fileDiff.ts)、[fileText.ts](../../src/utils/fileText.ts)、[fileText.worker.ts](../../src/workers/fileText.worker.ts)、[fileDiff.worker.ts](../../src/workers/fileDiff.worker.ts)。
- 测试及历史验证 [fileDiff.test.ts](../../tests/unit/fileDiff.test.ts)、[fileText.test.ts](../../tests/unit/fileText.test.ts)、[045-file-diff](../verification/045-file-diff.md)、[050-file-diff-capacity](../verification/050-file-diff-capacity.md)。

## 图片尺寸与裁剪

- ID `image-crop`，页面 `/office/image-crop/`，原分类办公，建议 Files & Documents，正式索引白名单已列入。
- 实现状态为已实现。拖动或填坐标矩形裁剪，可固定比例和等比缩小后下载。
- 用户问题是制作指定比例与尺寸的插图。主要用户为办公、内容创作者。
- 本地处理为是。限制为单图 JPG/PNG/WebP，不放大。
- 关联工具 `image-convert`、`images-to-pdf`。
- 页面与核心实现 [ImageCropPage.vue](../../src/views/pages/ImageCropPage.vue)、[imageConvert.ts](../../src/utils/imageConvert.ts)、[imageCrop.ts](../../src/utils/imageCrop.ts)、[imageCrop.worker.ts](../../src/workers/imageCrop.worker.ts)。
- 测试及历史验证 [imageCrop.test.ts](../../tests/unit/imageCrop.test.ts)、[034-image-crop](../verification/034-image-crop.md)。

## PDF 页面整理

- ID `pdf-organizer`，页面 `/office/pdf-organizer/`，原分类办公，建议 Files & Documents，正式索引白名单已列入。
- 实现状态为已实现。缩略图排序、旋转、删除、范围选择、单步撤销与本地导出。
- 用户问题是重排扫描件并去掉多余页。主要用户为行政、学生。
- 本地处理为是。限制为单份 20 MiB/100 页，不支持表单等受限文档。
- 关联工具 `pdf-split`、`pdf-merge`。
- 页面与核心实现 [PdfOrganizerPage.vue](../../src/views/pages/PdfOrganizerPage.vue)、[pdfOrganizerPlan.ts](../../src/utils/pdfOrganizerPlan.ts)、[pdfPreview.ts](../../src/utils/pdfPreview.ts)、[pdfSelection.ts](../../src/utils/pdfSelection.ts)、[pdfOrganizer.worker.ts](../../src/workers/pdfOrganizer.worker.ts)。
- 测试及历史验证 [pdfOrganizer.test.ts](../../tests/unit/pdfOrganizer.test.ts)、[033-pdf-organizer](../verification/033-pdf-organizer.md)、[033-pdf-organizer-followup](../verification/033-pdf-organizer-followup.md)。

## 文本处理工作台

- ID `text-workbench`，页面 `/office/text-workbench/`，原分类办公，建议 Text & Content，正式索引白名单已列入。
- 实现状态为已实现。串联清理、去重、排序和字面替换，支持预设、中间统计和差异报告。
- 用户问题是把重复的多步名单清理做成一个流程。主要用户为办公、内容运营。
- 本地处理为是。限制为预设及步骤有限，有输入和中间输出上限。
- 关联工具 `text-cleanup`、`text-diff`、`text-stats`。
- 页面与核心实现 [TextWorkbenchPage.vue](../../src/views/pages/TextWorkbenchPage.vue)、[textWorkbench.ts](../../src/utils/textWorkbench.ts)、[textCleanup.ts](../../src/utils/textCleanup.ts)、[textWorkbench.worker.ts](../../src/workers/textWorkbench.worker.ts)。
- 测试及历史验证 [textWorkbench.test.ts](../../tests/unit/textWorkbench.test.ts)、[032-text-workbench](../verification/032-text-workbench.md)。

## 文本差异对比

- ID `text-diff`，页面 `/office/text-diff/`，原分类办公，建议 Text & Content，正式索引白名单已列入。
- 实现状态为已实现。粘贴两段文字逐行比较，显示行号和增删，筛选并复制报告。
- 用户问题是核对文案或配置修改。主要用户为编辑、办公、开发者。
- 本地处理为是。限制为按行而非字词，受输入和行数限制。
- 关联工具 `file-diff`、`text-workbench`、`json-diff`。
- 页面与核心实现 [TextDiffPage.vue](../../src/views/pages/TextDiffPage.vue)、[textDiff.ts](../../src/utils/textDiff.ts)、[textDiff.worker.ts](../../src/workers/textDiff.worker.ts)。
- 测试及历史验证 [textDiff.test.ts](../../tests/unit/textDiff.test.ts)、[031-text-diff](../verification/031-text-diff.md)。

## JSON ↔ YAML 转换

- ID `json-yaml`，页面 `/developer/json-yaml/`，原分类开发，建议 Developer & Data，正式索引白名单已列入。
- 实现状态为已实现。在 Worker 中双向转换 JSON 与 JSON 兼容 YAML，检查语法和重复键。
- 用户问题是在配置格式间迁移数据。主要用户为开发者、运维。
- 本地处理为是。限制为单文档，拒绝别名、锚点、标签和不安全数值。
- 关联工具 `json-formatter`、`csv-json`。
- 页面与核心实现 [JsonYamlPage.vue](../../src/views/pages/JsonYamlPage.vue)、[jsonYaml.ts](../../src/utils/jsonYaml.ts)、[jsonYaml.worker.ts](../../src/workers/jsonYaml.worker.ts)。
- 测试及历史验证 [jsonYaml.test.ts](../../tests/unit/jsonYaml.test.ts)、[030-json-yaml](../verification/030-json-yaml.md)。

## 图片压缩与格式转换

- ID `image-convert`，页面 `/office/image-convert/`，原分类办公，建议 Files & Documents，正式索引白名单已列入。
- 实现状态为已实现。多图互转 JPG/PNG/WebP，等比缩小、显示体积、单张或 ZIP 下载。
- 用户问题是批量满足格式、尺寸和体积要求。主要用户为内容、电商、办公。
- 本地处理为是。限制为不支持动画，像素与资源保护，PNG 质量语义有别。
- 关联工具 `image-crop`、`images-to-pdf`。
- 页面与核心实现 [ImageConvertPage.vue](../../src/views/pages/ImageConvertPage.vue)、[imageConvert.ts](../../src/utils/imageConvert.ts)、[imageConvert.worker.ts](../../src/workers/imageConvert.worker.ts)。
- 测试及历史验证 [imageConvert.test.ts](../../tests/unit/imageConvert.test.ts)、[imagePerformance.test.ts](../../tests/unit/imagePerformance.test.ts)、[029-image-convert](../verification/029-image-convert.md)、[036-image-performance](../verification/036-image-performance.md)。

## 图片转 PDF

- ID `images-to-pdf`，页面 `/office/images-to-pdf/`，原分类办公，建议 Files & Documents，正式索引白名单已列入。
- 实现状态为已实现。JPG/PNG 排序，每图一页 A4，设置方向和边距。
- 用户问题是把票据或扫描照片交成一份 PDF。主要用户为办公、学生。
- 本地处理为是。限制为最多 20 张，非 OCR，非多图拼版。
- 关联工具 `pdf-merge`、`pdf-organizer`、`image-crop`。
- 页面与核心实现 [ImagesToPdfPage.vue](../../src/views/pages/ImagesToPdfPage.vue)、[imagePdfLimits.ts](../../src/utils/imagePdfLimits.ts)、[imagePdf.ts](../../src/utils/imagePdf.ts)、[imagesToPdf.worker.ts](../../src/workers/imagesToPdf.worker.ts)。
- 测试及历史验证 [imagePdf.test.ts](../../tests/unit/imagePdf.test.ts)、[021-images-to-pdf](../verification/021-images-to-pdf.md)。

## 日期差与日期加减

- ID `date-calculator`，页面 `/office/date-calculator/`，原分类办公，建议 Calculators & Utilities，正式索引白名单已列入。
- 实现状态为已实现。计算有符号日期差及公历日期加减整数天。
- 用户问题是核对截止日期和跨月间隔。主要用户为项目人员、普通用户。
- 本地处理为是。限制为公历 0001–9999，未提供工作日和节假日计算。
- 关联工具 `timestamp`、`cron-preview`。
- 页面与核心实现 [DateCalculatorPage.vue](../../src/views/pages/DateCalculatorPage.vue)、[dateCalculator.ts](../../src/utils/dateCalculator.ts)。
- 测试及历史验证 [dateCalculator.test.ts](../../tests/unit/dateCalculator.test.ts)、[020-date-calculator](../verification/020-date-calculator.md)。

## 表格转 Markdown

- ID `markdown-table`，页面 `/office/markdown-table/`，原分类办公，建议 Developer & Data，正式索引白名单未列入。
- 实现状态为已实现。将粘贴 CSV/TSV 转 Markdown，设置表头、预览和复制。
- 用户问题是把电子表格片段放进文档或工单。主要用户为文档作者、开发者。
- 本地处理为是。限制为输入为粘贴文本，有行列预算，不读 XLSX。
- 关联工具 `csv-json`、`text-workbench`。
- 页面与核心实现 [MarkdownTablePage.vue](../../src/views/pages/MarkdownTablePage.vue)、[csvJson.ts](../../src/utils/csvJson.ts)、[markdownTable.ts](../../src/utils/markdownTable.ts)。
- 测试及历史验证 [markdownTable.test.ts](../../tests/unit/markdownTable.test.ts)、[063-markdown-table](../verification/063-markdown-table.md)。

## CSV 与 JSON 表格互转

- ID `csv-json`，页面 `/office/csv-json/`，原分类办公，建议 Developer & Data，正式索引白名单已列入。
- 实现状态为已实现。双向转换，支持首行字段名、嵌套路径/展开、兼容 JSON 和结果下载。
- 用户问题是把接口数据转成表或把表转回程序数据。主要用户为数据分析、开发者、办公。
- 本地处理为是。限制为CSV 等宽且字段值为字符串，非通用 CSV 浏览器。
- 关联工具 `markdown-table`、`record-diff`、`ndjson`。
- 页面与核心实现 [CsvJsonPage.vue](../../src/views/pages/CsvJsonPage.vue)、[csvJson.ts](../../src/utils/csvJson.ts)、[jsonTable.ts](../../src/utils/jsonTable.ts)。
- 测试及历史验证 [csvJson.test.ts](../../tests/unit/csvJson.test.ts)、[jsonTableCompat.test.ts](../../tests/unit/jsonTableCompat.test.ts)、[019-csv-json](../verification/019-csv-json.md)、[044-json-csv-nested](../verification/044-json-csv-nested.md)、[052-table-result-download](../verification/052-table-result-download.md)。

## 文本整理

- ID `text-cleanup`，页面 `/office/text-cleanup/`，原分类办公，建议 Text & Content，正式索引白名单已列入。
- 实现状态为已实现。逐次处理行首尾空白、空行、去重、排序、字面替换并看差异。
- 用户问题是快速清理一次粘贴的名单或文稿。主要用户为办公、学生。
- 本地处理为是。限制为10 万输入码元，去重和替换按字面。
- 关联工具 `text-workbench`、`text-diff`、`text-stats`。
- 页面与核心实现 [TextCleanupPage.vue](../../src/views/pages/TextCleanupPage.vue)、[textDiff.ts](../../src/utils/textDiff.ts)、[textCleanup.ts](../../src/utils/textCleanup.ts)、[textDiff.worker.ts](../../src/workers/textDiff.worker.ts)。
- 测试及历史验证 [textCleanup.test.ts](../../tests/unit/textCleanup.test.ts)、[015-text-cleanup](../verification/015-text-cleanup.md)。

## PDF 拆分与选页导出

- ID `pdf-split`，页面 `/office/pdf-split/`，原分类办公，建议 Files & Documents，正式索引白名单已列入。
- 实现状态为已实现。按指定顺序选页导出一份 PDF，或分开下载单页。
- 用户问题是领取、提交或分享文件中的部分页面。主要用户为办公、学生。
- 本地处理为是。限制为单份输入，逐页模式最多 20 页，拒绝不支持的 PDF。
- 关联工具 `pdf-organizer`、`pdf-merge`。
- 页面与核心实现 [PdfSplitPage.vue](../../src/views/pages/PdfSplitPage.vue)、[pdfSelection.ts](../../src/utils/pdfSelection.ts)、[pdfSplit.worker.ts](../../src/workers/pdfSplit.worker.ts)。
- 测试及历史验证 [pdfSplit.test.ts](../../tests/unit/pdfSplit.test.ts)、[018-pdf-split](../verification/018-pdf-split.md)。

## Word 转 PDF

- ID `word-to-pdf`，页面 `/office/word-to-pdf/`，原分类办公，建议 Files & Documents，正式索引白名单已列入。
- 实现状态为已实现。DOCX 本地简版预览后经系统打印另存 PDF。
- 用户问题是没有 Word 时导出允许重排的文本稿。主要用户为办公、学生。
- 本地处理为是。限制为仅 DOCX，缺少原版式保真，依赖系统打印。
- 关联工具 `images-to-pdf`、`pdf-organizer`。
- 页面与核心实现 [WordToPdfPage.vue](../../src/views/pages/WordToPdfPage.vue)、[docxPreview.ts](../../src/utils/docxPreview.ts)、[docx.worker.ts](../../src/workers/docx.worker.ts)。
- 测试及历史验证 [docxConversion.test.ts](../../tests/unit/docxConversion.test.ts)、[docxIntegrity.test.ts](../../tests/unit/docxIntegrity.test.ts)、[017-docx-format-print](../verification/017-docx-format-print.md)、[041-native-print](../verification/041-native-print.md)。

## PDF 合并

- ID `pdf-merge`，页面 `/office/pdf-merge/`，原分类办公，建议 Files & Documents，正式索引白名单已列入。
- 实现状态为已实现。本地读取多份 PDF，按选定顺序合并，支持取消与下载。
- 用户问题是把分散的材料合成一个文件。主要用户为办公、学生。
- 本地处理为是。限制为最多 10 份，单份 20 MiB、合计 50 MiB，有页数上限。
- 关联工具 `pdf-split`、`pdf-organizer`。
- 页面与核心实现 [PdfMergePage.vue](../../src/views/pages/PdfMergePage.vue)、[pdfLimits.ts](../../src/utils/pdfLimits.ts)、[pdfMerge.worker.ts](../../src/workers/pdfMerge.worker.ts)。
- 测试及历史验证 [documentTools.test.ts](../../tests/unit/documentTools.test.ts)、[016-017-document-tools](../verification/016-017-document-tools.md)、[016-017-document-tools-followup](../verification/016-017-document-tools-followup.md)。

## 2FA 动态验证码

- ID `totp`，页面 `/developer/2fa/`，原分类开发，建议 Developer & Data，正式索引白名单未列入。
- 实现状态为已实现。本地从已有密钥或 otpauth 导入生成 6/8 位动态码。
- 用户问题是用自己掌管的密钥检查兼容性或生成验证码。主要用户为开发、管理员。
- 本地处理为是。限制为依赖可信设备时间和安全上下文，不存密钥，没有保险库。
- 关联工具 `base64`。
- 页面与核心实现 [TotpPage.vue](../../src/views/pages/TotpPage.vue)、[TotpView.vue](../../src/views/TotpView.vue)、[totp.ts](../../src/utils/totp.ts)、[otpauth.ts](../../src/utils/otpauth.ts)。
- 测试及历史验证 [totp.test.ts](../../tests/unit/totp.test.ts)、[otpauth.test.ts](../../tests/unit/otpauth.test.ts)、[009-totp](../verification/009-totp.md)。

## 文本统计

- ID `text-stats`，页面 `/office/text-statistics/`，原分类办公，建议 Text & Content，正式索引白名单已列入。
- 实现状态为已实现。统计码点、去空白字符、词段、总行和非空行。
- 用户问题是核对稿件长度和行数限制。主要用户为学生、编辑、办公。
- 本地处理为是。限制为码点与视觉字素不同，词段不是中文分词。
- 关联工具 `text-cleanup`、`text-workbench`。
- 页面与核心实现 [TextStatisticsPage.vue](../../src/views/pages/TextStatisticsPage.vue)、[TextStatisticsView.vue](../../src/views/TextStatisticsView.vue)、[textStatistics.ts](../../src/utils/textStatistics.ts)。
- 测试及历史验证 [textStatistics.test.ts](../../tests/unit/textStatistics.test.ts)、[M1-02-text-statistics](../verification/M1-02-text-statistics.md)。

## JSON 格式化与校验

- ID `json-formatter`，页面 `/developer/json-formatter/`，原分类开发，建议 Developer & Data，正式索引白名单已列入。
- 实现状态为已实现。美化、压缩、语法校验，有保留数字原文与键序模式。
- 用户问题是快速检查响应且避免大数字在整理中变化。主要用户为开发、测试。
- 本地处理为是。限制为严格 JSON，原文模式拒绝重复键，有资源预算。
- 关联工具 `json-diff`、`json-yaml`、`ndjson`。
- 页面与核心实现 [JsonFormatterPage.vue](../../src/views/pages/JsonFormatterPage.vue)、[JsonFormatterView.vue](../../src/views/JsonFormatterView.vue)、[jsonFormatter.ts](../../src/utils/jsonFormatter.ts)。
- 测试及历史验证 [jsonFormatter.test.ts](../../tests/unit/jsonFormatter.test.ts)、[jsonFormatterExact.test.ts](../../tests/unit/jsonFormatterExact.test.ts)、[M1-03-json-formatter](../verification/M1-03-json-formatter.md)。

## URL 编解码

- ID `url-codec`，页面 `/developer/url-encoder/`，原分类开发，建议 Developer & Data，正式索引白名单已列入。
- 实现状态为已实现。完整 URI 或组件模式单轮编解码，遵守各模式保留字符。
- 用户问题是准备查询值或解读百分号转义。主要用户为前端、运维。
- 本地处理为是。限制为不自动进行多轮解码，保留加号原生语义。
- 关联工具 `url-query`、`base64`。
- 页面与核心实现 [UrlEncoderPage.vue](../../src/views/pages/UrlEncoderPage.vue)、[UrlEncoderView.vue](../../src/views/UrlEncoderView.vue)、[urlEncoder.ts](../../src/utils/urlEncoder.ts)。
- 测试及历史验证 [urlEncoder.test.ts](../../tests/unit/urlEncoder.test.ts)、[M1-04-url-encoder](../verification/M1-04-url-encoder.md)。

## Base64 编解码

- ID `base64`，页面 `/developer/base64/`，原分类开发，建议 Developer & Data，正式索引白名单已列入。
- 实现状态为已实现。标准 Base64 与 UTF-8 文本互转。
- 用户问题是调试接口中的编码字段。主要用户为开发、测试。
- 本地处理为是。限制为10 万码元，文本用例，非文件转换。
- 关联工具 `url-codec`、`json-formatter`。
- 页面与核心实现 [Base64Page.vue](../../src/views/pages/Base64Page.vue)、[base64.ts](../../src/utils/base64.ts)。
- 测试及历史验证 [base64.test.ts](../../tests/unit/base64.test.ts)、[010-013-tools](../verification/010-013-tools.md)。

## 时间戳转换

- ID `timestamp`，页面 `/developer/timestamp/`，原分类开发，建议 Developer & Data，正式索引白名单已列入。
- 实现状态为已实现。秒或毫秒时间戳与 UTC/固定 UTC+08:00 日期双向转换。
- 用户问题是读懂日志时间或生成接口参数。主要用户为运维、开发、分析。
- 本地处理为是。限制为仅两个显示时区，非任意地区时区。
- 关联工具 `cron-preview`、`date-calculator`。
- 页面与核心实现 [TimestampPage.vue](../../src/views/pages/TimestampPage.vue)、[timestamp.ts](../../src/utils/timestamp.ts)。
- 测试及历史验证 [timestamp.test.ts](../../tests/unit/timestamp.test.ts)、[010-013-tools](../verification/010-013-tools.md)、[011-minute-precision](../verification/011-minute-precision.md)。

## UUID 生成

- ID `uuid`，页面 `/developer/uuid/`，原分类开发，建议 Developer & Data，正式索引白名单已列入。
- 实现状态为已实现。浏览器安全随机生成单个或批量 UUID v4，一次复制。
- 用户问题是给测试记录准备随机标识符。主要用户为开发、测试。
- 本地处理为是。限制为只支持 v4，有数量上限。
- 关联工具 `json-formatter`。
- 页面与核心实现 [UuidPage.vue](../../src/views/pages/UuidPage.vue)、[uuid.ts](../../src/utils/uuid.ts)。
- 测试及历史验证 [uuid.test.ts](../../tests/unit/uuid.test.ts)、[010-013-tools](../verification/010-013-tools.md)。

## PRODUCT-025 CSV 查看与筛选

2026-12-26 新增独立办公工具 `csv-viewer`，路径 `/office/csv-viewer/`，本地 UTF-8 文件或粘贴、可选表头、逐列普通文本筛选、分页及完整匹配下载。现有工具共31（办公17、开发14），39 HTML，正式索引名单仍24 URL（19工具），新工具不索引、不加载广告或统计。详见 [088规格](../specs/088-csv-viewer/spec.md)。

## PRODUCT-026 Excel 与 CSV 转换
新增办公工具 `excel-csv`、路径 `/office/excel-csv/`，本地 UTF-8 CSV 转纯文本 XLSX，或选择工作表转换 CSV。已有 JSZip 和 CSV 解析复用。总计32工具（办公18、开发14）、40 HTML、32指南，新增工具未列入正式索引白名单。详见 [089规格](../specs/089-excel-csv/spec.md)。

## PRODUCT-027 PDF 压缩
新增办公工具 `pdf-compress`、路径 `/office/pdf-compress/`。单份20MiB/100页以内PDF，本地独立Worker无损优化或普通RGB JPEG有损压缩、实际体积及页面完整性检查。现有33工具（办公19、开发14）、41 HTML、33指南；正式24索引URL维持，新工具不索引。详见 [090规范](../specs/090-pdf-compress/spec.md)。

## PRODUCT-028 图片文字识别 OCR
新增办公工具 `image-ocr`、路径 `/office/image-ocr/`，单张普通JPG/PNG本地英文、简中或混合OCR、复制及TXT下载。使用已批准Tesseract.js及同源WASM与模型资源，34工具（办公20、开发14）、42HTML、34指南，正式24索引URL不变。详见 [091规格](../specs/091-image-ocr/spec.md)。
