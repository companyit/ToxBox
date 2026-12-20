# Toolbox 产品机会验证

审查日期 2026-12-19。实际 HEAD 为 `59e20a479e3fecd3f7fe1ee82e068923f924cbf5`，与战略 V1.0 及 TASK-PRODUCT-001 一致。开始时 `roadmap.md` 已有修改，战略、工具清单、矩阵审查和机会积压文档均为未跟踪文件。本轮保留历史内容，向机会积压文档追加本轮证据。

本轮对四个现有工具和两个未实现机会做静态源码审查、英文搜索与竞品公开资料比对。未运行功能回归、竞品基准或访谈。竞品“本地”指所列功能在公开页面中的声明，未做网络拦截验证。无法直读的页面以公开搜索快照为证据，以下标注“索引摘要”。社区案例说明问题存在，包括个别用户和作者自述，缺少样本代表性及竞品满意度统计。

产品上下文来自[战略 V1.0](strategy-roadmap.md)、[工具清单](tool-inventory.md)、[矩阵审查](product-matrix-review.md)、[机会积压](product-opportunity-backlog.md)与[开发路线图](roadmap.md)。投资判断另见[投资优先级](product-investment-priority.md)。

## 英文关键词与五国研究

首先核对 Google Keyword Planner 官方入口、地域筛选和历史指标。公开入口没有提供本项目所需的账户查询及导出，本轮没有取得五国月均搜索量、月度序列、PPC 竞争或 CPC。尝试读取一组美国核心词的 Trends 比较页，未取得可用时间序列；归一化 Trends 指数也不能换算为搜索量。以下为 2026-12-19 查询和公开资料核对结果，数据更新时间指市场证据采集日，关键词量与竞争数据更新日期待验证。同行产品与内容的类型是竞争线索，未测 Google 自然排名、关键词难度和广告库存。[Keyword Planner](https://business.google.com/en-all/ad-tools/keyword-planner/)、[历史指标](https://developers.google.com/google-ads/api/docs/keyword-planning/generate-historical-metrics)、[地区筛选](https://support.google.com/google-ads/answer/6325025?hl=en)、[Trends 数据口径](https://support.google.com/trends/answer/4365533?hl=en)

表中每个词拟在 US、GB、CA、AU、SG 分别查询。关键词是从英文查询样本、竞品页面和用户任务衍生的候选，部分完整词序尚未单独采样。所有行的月搜索量和 Google Ads 竞争均为**待验证**。下文按产品说明自然竞争的已见线索。补数时以各国独立运行、English、Google Search 网络、最近 12 个完整月为建议统一口径，保存回传关键词、近似变体聚合、月序列、平均/月量范围、广告竞争、导出日期和目标设置。另记录同日同设备各国 Google 自然结果的页面类型与排名。PPC 竞争与自然排名分别判断。[Google 地区搜索说明](https://support.google.com/websearch/answer/873)

| 可核对的市场样本 | 对研究的意义 |
| --- | --- |
| 美国 | 检索命中长数字和前导零的 Excel 官方说明、批量转换页面。可用作编号保真和图片批处理样本，未得到本地需求量。[Microsoft](https://learn.microsoft.com/en-us/office/troubleshoot/excel/long-numbers-incorrectly-in-excel) |
| 英国 | 检索命中政府 CSV 数据样本与 NHS TRUD 发布的校验说明。可用作输入样本与发现页测试。[CSV 样本](https://www.data.gov.uk/dataset/ff93ffc1-6656-47d8-9155-85ea0b8f2251/naptan/datafile/0fc7e471-81c2-4e9a-bd6d-b80930c28a0c/preview)、[NHS TRUD](https://isd.digital.nhs.uk/trud/users/guest/filters/1/releases-help/sha256) |
| 加拿大 | 检索命中加拿大开放数据目录及标记 en-ca 的图片工具页面。可用作双语表头与英语着陆页研究，语言需求实际占比未知。[开放数据目录](https://open.canada.ca/data/dataset/c4c5c7f1-bfa6-4ff6-b4a0-c164cb2060f7)、[ImageLean](https://imagelean.com/en-ca/bulk-image-convert) |
| 澳大利亚 | 检索命中澳洲 Excel CSV 导入说明及英文 PDF 清理工具。可用作地区文本文件流程与 PDF 粘贴样本。[Microsoft AU](https://support.microsoft.com/en-au/excel/get-started/import-or-export-text-txt-or-csv-files)、[TextEditor.com](https://texteditor.com/remove-line-breaks/) |
| 新加坡 | 检索命中政府数据下载和 API 示例。可研究从下载表格到核对再转换的流程。安全查询只找到一般英文资料，未证实本地产品偏好。[data.gov.sg](https://guide.data.gov.sg/developer-guide/dataset-apis/download-dataset) |

地区查询添加国家词或来源限制，未获得同设置五国 Google 排名。下表为逐产品的**地区验证假设**，用于设计样本和词组，不声称各国存在已测需求差异。核心技术英语共用词仍在五国全部验证。现有页面为中文，英语词与五国数据用于研究，语言扩展需要另行决策。

| 方向 | 美国 | 英国 | 加拿大 | 澳大利亚 | 新加坡 |
| --- | --- | --- | --- | --- | --- |
| A JSON | API ID 保真 | 校验错误定位 | 英语 API 任务与 Unicode 样本 | 开发调试词 | API 样本转 CSV 的前置检查 |
| B CSV/JSON | 长数字与前导零 | 政府开放表格转换 | 双语表头、带重音字符 | Excel 区域导入与分隔符 | 数据集交接与字段映射 |
| C 图片 | 批量 WebP 发布 | 本地处理小批图库 | 英语本地化页、照片批次 | 手机 HEIC 到兼容格式 | 移动端小批次 ZIP |
| D 文本 | PDF 复制折行 | 办公文稿段落保留 | 重音与双语文字样本 | 复制自 PDF 的折行 | 中英混排、不换行空格 |
| E 查看器 | 不丢 Excel 长编号 | 开放数据筛选 | 双语表头与编码 | 导入对话框与区域设置 | 政府 CSV/TSV 样本与列筛选 |
| F 校验 | 项目发布包下载 | NHS 发布文件核对 | 开源包及清单词 | ISO 大文件与 CLI 替代 | 下载包摘要及英文帮助 |

| 方向 | 类型 | Google 英文候选词 | 搜索意图 | 词源或对应证据 |
| --- | --- | --- | --- | --- |
| A | 核心 | `json formatter` | 粘贴并美化或检查 | JSONLint、JSON Reader |
| A | 核心 | `json validator` | 即时语法校验 | JSONLint |
| A | 长尾 | `format json without losing precision` | 保留金额和长 ID 写法 | JSON Prism、精度讨论 |
| A | 长尾 | `json formatter preserve large integers` | 保留大整数 | JSON Prism、精度讨论 |
| A | 长尾 | `json validator line and column` | 定位语法错误 | JSONLint |
| A | 长尾 | `minify json locally` | 本地压缩 | JSON Reader、JSON Prism |
| A | 长尾 | `large json file viewer` | 浏览大文件 | VS Code 社区 |
| A | 长尾 | `json formatter preserve key order` | 避免重排造成审阅噪声 | JSON Prism、精度讨论 |
| B | 核心 | `csv to json` | 把文本表格交给程序 | .tools、CSV Tools |
| B | 核心 | `json to csv` | 把 API 数据交给表格 | .tools、ConvertCSV |
| B | 长尾 | `convert nested json to csv` | 展开对象字段 | JSON Reader |
| B | 长尾 | `csv to json preserve leading zeros` | 保留编号原样 | Microsoft、Excel 社区 |
| B | 长尾 | `semicolon csv to json` | 多分隔符 | .tools |
| B | 长尾 | `tsv to json converter` | 转换制表符数据 | .tools |
| B | 长尾 | `csv to json utf-8 bom` | 诊断编码标记 | Microsoft，词序待测 |
| B | 长尾 | `json array to csv download` | 转换对象数组并交付 CSV | JSON Reader、.tools |
| C | 核心 | `batch image converter` | 多图格式转换 | XnConvert、ImageZap |
| C | 核心 | `bulk webp converter` | 批量生成 WebP | ImageZap |
| C | 长尾 | `batch jpg png to webp` | 面向发布的多格式输入 | ImageZap、XnConvert |
| C | 长尾 | `batch image resize and convert` | 在一次任务内缩放和转格式 | XnConvert |
| C | 长尾 | `batch heic to jpg no upload` | 本地处理照片 | ImageZap |
| C | 长尾 | `bulk avif converter` | 批量生成 AVIF | ImageZap、CloudConvert |
| C | 长尾 | `batch convert images download zip` | 交付单个归档 | ImageZap FAQ |
| C | 长尾 | `batch image rename and resize` | 批量命名、调整尺寸 | XnConvert |
| D | 核心 | `text cleaner` | 整理粘贴文本 | CharCount、TextFixer |
| D | 核心 | `remove line breaks online` | 合并非预期折行 | TextEditor.com、TextFixer |
| D | 长尾 | `remove line breaks from copied pdf text` | 处理 PDF 粘贴物 | Adobe 社区、TextEditor.com |
| D | 长尾 | `clean text copied from website` | 清除网页粘贴杂质 | CharCount |
| D | 长尾 | `remove extra spaces and blank lines` | 去冗余空白 | CharCount、TextFixer |
| D | 长尾 | `remove zero width characters from text` | 识别不可见字符 | CharCount |
| D | 长尾 | `remove duplicate lines keep original order` | 去重并保持原序 | InfoByIP |
| D | 长尾 | `batch text cleanup with preview` | 多步骤清理并审查差异 | 词组假设，参考 CharCount 和现有工作台 |
| E | 核心 | `csv viewer online` | 直接打开 CSV 表格 | rows.page、ViewCSV |
| E | 核心 | `open csv file without excel` | 绕开电子表格直接查看 | ViewCSV、Microsoft |
| E | 长尾 | `local csv viewer no upload` | 私密文件本地查看 | rows.page、ViewCSV |
| E | 长尾 | `open large csv file in browser` | 打开超出常用工具容量的文件 | rows.page、Utilgem |
| E | 长尾 | `filter csv rows and export csv` | 筛行并交付子表 | rows.page |
| E | 长尾 | `view tsv online no upload` | 查看 TSV | rows.page |
| E | 长尾 | `csv viewer preserve leading zeros` | 保住编号和长数字 | Microsoft、Excel 社区 |
| E | 长尾 | `view semicolon csv with encoding` | 诊断分隔与编码 | rows.page、Microsoft |
| F | 核心 | `file checksum verifier` | 核对文件摘要 | SHA256 Online、Ilusion |
| F | 核心 | `sha256 file checker` | 核对下载文件 | Ubuntu、SHA256 Online |
| F | 长尾 | `verify sha256 checksum of downloaded file` | 输入发布者参考值并比较 | Ubuntu、NHS TRUD |
| F | 长尾 | `sha512 file checksum verifier` | 匹配发布方算法 | Ilusion |
| F | 长尾 | `md5 sha1 file checksum comparison` | 兼容旧发布记录 | MDN、Ilusion、GNU |
| F | 长尾 | `verify checksum manifest multiple files` | 核对多个文件和清单 | GNU、OpenHashTab |
| F | 长尾 | `verify large iso sha256 locally` | 核对大下载文件 | Ubuntu |
| F | 长尾 | `verify gnu bsd checksum file` | 格式兼容与故障排查 | GNU、FreeBSD 社区 |

## A. JSON Formatter

**实际能力。** 可校验、2/4 空格格式化及压缩。默认原生解析路径警示有损语义，格式化与压缩拒绝最终值中的不安全整数和非有限数。可选原文模式保留大整数、小数尾零、指数、负零与字段次序，拒绝重复键及非法 Unicode。页面收到错误类别，未输出行列或高亮错误位置。输入 100,000 UTF-16 码元、100 层、输出 1,000,000 码元，未做大型文件导入或流式展示。JSON 对比、NDJSON、脱敏、YAML 和 CSV 是独立关联工具。[003 规格](../specs/003-json-formatter/spec.md)、[当前实现](../../src/utils/jsonFormatter.ts)、[界面](../../src/views/JsonFormatterView.vue)、[原文模式测试](../../tests/unit/jsonFormatterExact.test.ts)

| 竞品或替代 | 已找到的能力和商业形态 |
| --- | --- |
| [JSONLint](https://jsonlint.com/) | 免费公开校验与格式化，错误诊断是明显对照。精确词元保留和网络行为未核实。 |
| [JSON Prism](https://jsonprism.com/) | 免费工作台、树视图、差异、转换、校验和离线 PWA。官方宣称核心本地，短链走可选分享路径。未验证与 Toolbox 的重复键和数字原文字面语义是否一致。 |
| [JSON Reader](https://www.jsonreader.com/) | 免费、格式化、校验、文件导入、下载及树形阅读，声明本地。未核实数值词元和大文件边界。 |
| [Toolbit](https://toolbit.app/setup/) | 官方介绍包含 JSON 格式化、JSON Schema 校验、CSV 转 JSON、工具间传递与离线 PWA；条款声明转换在本地运行，对个人及商业用途免费。数值语义及文件上限待核。[条款](https://toolbit.app/terms/)、[作者说明](https://news.ycombinator.com/item?id=46937696) |
| [Postman](https://www.postman.com/pricing/) | 商业 API 工作台的间接替代，免费个人版已有基础调试能力，付费层面向自动化和团队协作。响应视图支持查找及筛选，其网络请求和协作路径须与离线粘贴处理区分。[响应视图](https://learning.postman.com/docs/use/send-requests/response-data/responses/) |

成熟免费入口覆盖美化与校验。社区有大文件查看诉求，也有作者描述精度导致调试返工的案例，尚无流量或付费实证。独立竞争角度是可复核的数字原文行为与明确的错误定位。建议先用同一组合成 ID、尾零、重复键及错误 JSON 核对三个竞品，记录错误是否能跳转和输出是否等值、等词元。工作流先用相关链接和例子串联，输入仍留在当前页面。[大文件讨论](https://www.reddit.com/r/vscode/comments/1k6rg0j/what_editorviewer_do_you_use_in_order_to_view/)、[精度案例](https://www.reddit.com/r/SideProject/comments/1ym34zx/jsonparse_turns_9007199254740993_into/)

## B. CSV / JSON Converter

**实际能力。** 页面粘贴输入并双向转换。CSV 仅逗号，支持双引号、嵌入逗号/换行和 CRLF/CR/LF，去除开头一个 BOM，同行宽度按矩形验证。默认二维字符串，首行作字段名可选，保留前导零与原字段。JSON 有严格与有限兼容模式，按路径选择、对象字段合并、可展开嵌套对象，数组保持 JSON 单元格，精确保留数值词元。下载固定文件名 UTF-8、无额外 BOM 或换行。文本输入 100,000 码元、1,000 数据行、100 列、输出 1,000,000 码元。转换页无文件读取、分隔符自动识别、编码切换或大型文件流式输出；CSV 也不保存所有 JSON 类型。.csv 中公式样式字段保留为文本，后续导入电子表格的执行规则需另行说明。[019](../specs/019-csv-json/spec.md)、[042](../specs/042-json-csv-compat/spec.md)、[043](../specs/043-csv-object-output/spec.md)、[044](../specs/044-json-csv-nested/spec.md)、[052](../specs/052-table-result-download/spec.md)、[转换逻辑](../../src/utils/csvJson.ts)、[JSON 映射](../../src/utils/jsonTable.ts)、[页面](../../src/views/pages/CsvJsonPage.vue)

| 竞品或替代 | 已找到的能力和商业形态 |
| --- | --- |
| [.tools](https://dot.tools/csv-json) | 免费双向，逗号/分号/Tab 自动识别及引号处理，另有 API。可查到 API 接收正文，网页是否在本地执行未独立证实。[API](https://dot.tools/csv-json/api) |
| [CSV Tools](https://www.csvtools.com/csv-to-json/) | 免费，声明浏览器本地处理，支持粘贴、选文件或从 URL 取数据，提供输出选项。 |
| [OpenVibe](https://csv.openvibe.tools/) | 免费公开本地网页入口，含可排序预览和 JSON 转换，另有远端 API。证明“查看加转换”已有免费组合。 |
| [ConvertCSV](https://www.convertcsv.io/products/csv2json) | 面向付费/集成的远端 API 支持文件、字符串、URL 和鉴权，另有 CLI 文档，可用于自动化而非手动交接。[CLI](https://www.convertcsv.com/docs/cli/csv2jsoncmd.html) |

Microsoft 文档和 Excel 社区有前导零与长数字自动转换案例，说明内容精度比“格式可打开”更具体。两条方向的写法要分别验证。优先演示带编号的 CSV 转 JSON 与嵌套 API 响应转 CSV，核对字段预期、复制和下载。若真实样本常用 TSV/分号，先评估显式分隔符。查看器若立项，共用解析契约和边界用例，按用户确认交付筛选后的数据。内容不通过 URL 或默认跨页传递。[Microsoft](https://learn.microsoft.com/en-us/office/troubleshoot/excel/long-numbers-incorrectly-in-excel)、[用户讨论](https://www.reddit.com/r/excel/comments/1jg77wc)

## C. Batch Image Converter

**实际能力。** 1–10 张静态 JPG/PNG/WebP，本地 Worker 调整最长边、JPEG/WebP 质量、重编码并显示大小，可逐张或 ZIP 下载。每张至多 10 MiB、输入合计 50 MiB，并受解码像素和输出上限约束。Canvas 重绘按解码方向处理且未复制原输入的元数据块，无独立 EXIF 查看/删除/保留功能。输出用自动编号固定名，没有原名映射、自定义重命名或文件夹导入。AVIF、HEIC、动画和 CMYK 不在支持范围，PNG 不承诺质量设置等比例压缩。输出元数据还需逐格式和浏览器抽查。[029 规格](../specs/029-image-convert/spec.md)、[036 性能](../specs/036-image-performance/spec.md)、[能力限制](../../src/utils/imageConvert.ts)、[转换 Worker](../../src/workers/imageConvert.worker.ts)

| 竞品或替代 | 已找到的能力和商业形态 |
| --- | --- |
| [Pixluca](https://www.pixluca.com/avif-to-jpg/) | 免费 AVIF 转 JPG，索引摘要宣传无上传。批量、命名和文件夹规则未核实。 |
| [ImageZap](https://www.imagezap.es/en) | 免费本地浏览器处理，提供 WebP、AVIF 等输出、HEIC 输入、批量及 ZIP。独立 HEIC 页提及选文件夹，元数据页展示 GPS/EXIF。常规自定义重命名未核实。[HEIC 页](https://imagezap.es/en/tools/heic-to-jpg)、[元数据页](https://imagezap.es/en/tools/remove-metadata) |
| [Squoosh](https://github.com/googlechromelabs/squoosh) | 免费开源，本地图片编解码及质量预览，质量工具对照。 |
| [XnConvert](https://www.xnview.com/en/batch-image-converter/) | 桌面离线，文件夹、批量、缩放、命名和元数据操作。私人/教育/非营利用途免费，企业需许可。 |
| [CloudConvert](https://cloudconvert.com/image-converter/) | 云端广格式转换，免费额度与付费套餐/API 面向更广泛流程，文件由服务端处理。[价格](https://cloudconvert.com/pricing/)、[安全说明](https://cloudconvert.com/security/) |

用户有离线 AVIF、批量 HEIC 和手机照片兼容需求，但免费产品已能覆盖现代编码及 ZIP。建议先研究 3–10 张图片一次交付的场景，核对失败是否可操作、输出名是否让人找得回原图、颜色/透明度及手机内存。最快可验证的改进是交付命名与错误说明，HEIC、AVIF、文件夹读取分别估算平台、解码许可及支持负担。[用户讨论 HEIC](https://www.reddit.com/r/software/comments/1fboem0)、[离线 AVIF 讨论](https://www.reddit.com/r/AV1/comments/w6pqju)

## D. Text Cleaner

**实际能力。** 文本整理统一 CRLF/CR，提供行首尾清理、空行删除、字面完全去重、升降序及字面替换，保留原输入，提供逐行差异。工作台调用同一清理函数，两个预设、最多八步、逐步统计与原文差异。现有功能可处理 PDF/网页粘贴的普通文本，但未专门识别 PDF 软折行、断词、网页 HTML、行内连续空格或零宽字符；不含 PDF 解析、OCR 或批量文件清洗。工作台的差异流程还有 1,000 行限制。[015 规格](../specs/015-text-cleanup/spec.md)、[031 对比](../specs/031-text-diff/spec.md)、[032 工作台](../specs/032-text-workbench/spec.md)、[清理实现](../../src/utils/textCleanup.ts)、[工作台实现](../../src/utils/textWorkbench.ts)

| 竞品或替代 | 已找到的能力和商业形态 |
| --- | --- |
| [TextEditor.com](https://texteditor.com/remove-line-breaks/) | 公开移除换行页，索引结果可见；处理位置与复杂段落行为待核。 |
| [InfoByIP](https://www.infobyip.com/remove_duplicate_lines.php) | 公开去重单页，索引结果可见；顺序和本地声明待核。 |
| [CharCount](https://charcount.app/) | 免费，不设付费层，声明本地，提供空格、不可见字符与 HTML 清理。 |
| [TextFixer](https://www.textfixer.com/) | 免费浏览器执行，多种换行和文本整理入口。 |
| [Adobe Acrobat](https://www.adobe.com/acrobat.html) | 商业文档产品，面向 PDF 本体编辑与导出。具体产品模式依版本，不能把 PDF 编辑与粘贴文本清理视为同等任务。[复制折行案例](https://community.adobe.com/questions-12/copy-paste-from-pdf-without-the-formatting-1513440) |

Adobe 与 Scrivener 社区报告硬换行、缺空格或段落结构丢失，存在误合并标题、列表和双语文本的风险。建议评估“快速单步”和“多步预设”共用入口，先用纸面流程与合成文字核对两类任务是否仍能一步找到。以差异预览解释更改并供用户保留段落。只在样本验证后考虑专用 PDF 粘贴预设，保留现有路径和独立意图直至评审。[Scrivener 用户讨论](https://forum.literatureandlatte.com/t/how-to-convert-from-pdf-to-text-without-breaks-after-every-line/49875)

## E. Local CSV Viewer & Filter

**实际能力与缺口。** 登记中没有本地 CSV 查看器。按字段对比可读两个 UTF-8 CSV/JSON 文件，Markdown 表格支持粘贴 TSV/CSV 并预览，转换页有 CSV 文本解析但没有文件查看模式。现有解析器接受逗号或 Tab 参数，不提供通用未知编码、自动探测、流式表格索引或导出筛选结果。[工具登记](../../src/data/tools.ts)、[解析器](../../src/utils/csvJson.ts)、[记录对比](../../src/views/pages/RecordDiffPage.vue)、[Markdown 表格](../../src/views/pages/MarkdownTablePage.vue)

| 竞品 | 已查功能、本地路径与商用区别 |
| --- | --- |
| [rows.page](https://rows.page/) | 免费本地 DuckDB WASM、CSV/TSV/JSON 等、自动分隔符与 Windows-1252 支持，排序筛选和 SQL，多种筛选导出。官方宣称最高 1.5 GB，未复验。付费托管共享、密码链接、AI 或嵌入属于另一路径，不能算作免费本地能力。 |
| [Utilgem](https://utilgem.com/csv-viewer/) | 索引摘要显示免费、本地、CSV/TSV、文件/粘贴、分隔符控件、搜索/排序/筛选与 CSV 导出。大文件的实测上限、退出后行为和自动编码策略未知。 |
| [ViewCSV](https://viewcsv.app/) | 索引摘要显示免费、本地、CSV/TSV 与其他分隔文件，保留前导零、长 ID、引号内换行，搜索/排序/筛选；小文件支持下载当前行，大文件分页/其他流式工具按独立条款。编码设置与文件上限需按入口复验。[说明](https://viewcsv.app/about)、[条款](https://viewcsv.app/terms-of-service) |
| [Microsoft Excel / Power Query](https://support.microsoft.com/en-au/excel/get-started/import-or-export-text-txt-or-csv-files) | 商业办公套件的成熟替代，有控制导入类型的桌面流程。是否上传取决于客户端、连接源与保存方式。对只读核对，安装和导入步骤可能增加摩擦。 |

“本地”“前导零保留”“筛选后导出”都有免费对照，单独复制基础查看器缺少投资理由。建议面向**收到陌生表格后，先确认解析无误，再交付可核对的行**。候选差异是先展示分隔符/编码和可疑行提示，再由用户确认字段及选中行，显示带来源行号的筛选统计，最后明确选择导出 CSV 或交给现有转换约束。源值以文本为事实，显式排序模式只改变展示顺序。关键是能否用更少步骤做对，避免与 ViewCSV 争“功能最全”。

首轮纸面范围可用 CSV/TSV 文件、UTF-8/BOM、可复核自动提示和人工覆盖、逐列筛选与全局字面搜索、小样本分页及筛选结果导出。按需研究分号与 Windows-1252 等显式编码；错误字节不可静默替换。分页或虚拟化只减少 DOM 工作，不能替代解析、排序索引和导出内存预算。验证引号内换行、破损行、列宽不一、首尾空字段、同值稳定排序、大文件取消、以及导出后的类型/公式语义。若小样本已经能被免费替代同样完成，或真实用户主要需要 GB 级/SQL，则暂缓。要看峰值内存、首屏、交互和导出耗时的真实设备结果。[Excel 用户案例](https://www.reddit.com/r/excel/comments/1jg77wc)、[DuckDB WASM 内存讨论](https://github.com/duckdb/duckdb-wasm/discussions/1241)

## F. File Checksum Verifier

**049 状态。** 负责人曾明确暂不推进。现有目录无该工具。049 的候选是单文件任意字节，默认 SHA-256，可选 SHA-384/SHA-512，20 MiB 上限、Worker、30 秒保护、输入官方十六进制值显式比较。限定本地安全上下文、取消、复制及隔离，无清单、多文件、文件名匹配或流式方案。Web Crypto 的 `digest` 需要完整输入；全量读入后调用与流式大文件是两种能力。通过匹配只能确认与参考摘要一致，参考摘要及发布来源仍须可信。[049 规格](../specs/049-file-hash/spec.md)、[049 设计](../specs/049-file-hash/design.md)、[暂停决定](../specs/049-file-hash/tasks.md)、[Web Crypto 资料](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/digest)

| 竞品或替代 | 已找到的能力和商业形态 |
| --- | --- |
| [SHA256 Online](https://sha256online.com/) | 索引摘要显示免费、本地摘要比对。SHA-256 批量页还宣称支持 GNU/BSD 清单、本地精确文件名匹配，最多 100 份、单份可达 2 GiB。容量和变体兼容为页面声明，未实测。[批量与清单页](https://sha256online.com/sha256-file-checksum/) |
| [Ilusion](https://ilusion.io/tools/verify-file-checksum/) | 索引摘要及文档声明浏览器内 SHA-256、SHA-512、MD5、SHA-1 和预期值比对。所谓无限大小未实测。主站另提供保险库/分享服务，这些在本地校验任务之外。[产品文档](https://ilusion.io/docs) |
| [GNU Coreutils](https://www.gnu.org/software/coreutils/manual/coreutils.pdf) 与 [OpenHashTab](https://github.com/namazso/OpenHashTab) | 成熟免费本地替代，GNU 命令行支持文件及清单校验，OpenHashTab 为 Windows 文件系统集成，支持多种校验文件和导出。 |
| [QuantityWare](https://www.quantityware.com/support/portal/file-checksums/) | 商业供应商的发布校验说明。证明官方参考值供给场景；不能据此推断付费在线比对需求。 |

当前若只面向 20 MiB 以内的下载物和手动粘贴 SHA-256/SHA-512 参考值，049 大体覆盖，差异弱。MD5/SHA-1 仅在实际官方旧清单确有使用时评估兼容，不能作为强完整性保证。GNU 普通清单、BSD 带算法标签等格式、文件名大小写/同名文件/Unicode/歧义、缺失或额外文件、多文件任务均要求独立范围评估。若涉及大下载物，应先确认文件大小分布、受支持设备及耗时内存预算。049 的整文件 Web Crypto 设计不覆盖这类任务。校验清单应明确所选文件、未匹配、冲突和跳过，遇到歧义要求人工确认。用户需求为核对发行方资料与下载物，无需新增下载、密钥或签名服务。[Ubuntu 官方下载验证](https://ubuntu.com/tutorials/how-to-verify-ubuntu)、[FreeBSD 社区格式讨论](https://www.reddit.com/r/freebsd/comments/t6yftc/bsd_and_gnu_checksums/)、[KDE 用户性能案例](https://www.reddit.com/r/kde/comments/1vsoosw/dolphin_checksum_calculations_very_slow/)

对负责人有用的验证是采样真实发布页、摘要格式和文件大小、比较使用系统工具的摩擦。若小文件单值场景缺少选择 Toolbox 的理由，或典型需求必须先做大文件和清单，维持 049 暂缓。
