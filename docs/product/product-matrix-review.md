# Toolbox 产品矩阵与商业价值审查

审查日期 2026-12-19。实际代码基线为 `59e20a479e3fecd3f7fe1ee82e068923f924cbf5`，与战略 V1.0 一致。开始时已有 `docs/product/roadmap.md` 的修改和未跟踪的 `docs/product/strategy-roadmap.md`，本次保留两项既有改动。对 30 个登记工具建立四条建议产品线，现有导航及路径见[工具清单](tool-inventory.md)。长期目标与权重来自[战略 V1.0](strategy-roadmap.md)。

本轮已核对源码能力和历史测试，并通过英文查询抽样对照竞品公开页面及搜索结果。竞品能力为公开描述，未做零上传、速度、兼容性或排名测试。关键词为 Google 英文市场的待验证方案，样本用来确认任务型结果确实存在，无法据此确定目标地区 Google 排名、搜索量、流量、竞争度和 RPM。使用频率、受众范围和选择理由为产品推断，尚无使用记录或访谈支持。当前界面与内容为中文，英文词先用于研究；页面改文、国际化、正式索引和投放按各自授权推进。

| 建议产品线 | 数量 | 归类依据及跨线关系 |
| --- | ---: | --- |
| Text & Content | 4 | 文稿本身的计数、差异与清理。文件差异另归文件线，提供相互入口。 |
| Developer & Data | 17 | 格式、记录、编码、运维和调试任务。CSV 互转、记录核对、Markdown 表格虽在办公区，主要输入是结构化数据。Markdown 表格同时关联文档写作。Cron 与时间戳主任务是运维和调试，可与日期工具关联。TOTP 作为授权场景下的技术工具保留。 |
| Files & Documents | 8 | 用户以本地文件为起点或交付物，包括文件差异、图片和 PDF。图片与 PDF 的共同链路适合按任务串联。 |
| Calculators & Utilities | 1 | 当前仅日期差和加减服务通用日历任务，其余日期/时间能力已按运维语境归类。 |

产品线分配为建议。重点投入首轮关注 JSON 格式化、CSV/JSON 互转、图像批处理和文本整理，现有正式白名单允许优先研究其页面表现。IPv4、JSON 结构对比、按键对比、NDJSON 具备更具体的长尾任务，先做需求与样例研究，单独核对索引资格。PDF 合并、拆分和整理各有独立的任务与输出，保持入口，组合成文档任务组。拆分与整理均可选部分页面，区别在抽取/逐页输出与可视排序/旋转，应各自说明。图片裁剪与批量压缩共享缩小，但核心分别是构图与批处理。Word 转 PDF 的用户预期最容易高于当前保真能力，优先明确范围。

文本整理与工作台共享清理操作，前者单步、后者流程。评估共用操作及单步到多步的入口，暂保两个意图。文本对比和文件对比共享逐行语义，可评估共用交互或输入入口，文件路径和容量语义要保留。JSON 结构对比以树和字段路径为准，记录对比以业务键为准，两者独立。URL 参数解析与 URL 编解码互链并分别说明重复键和字符转义；Base64 保持独立。JSON Formatter 和 Validator 已在一个页面，IPv4 Subnet、CIDR、IP Range、关系和合并也已同页，避免按关键词拆出重复工具。

商业评分使用搜索需求 30、用户实际价值 25、开发成本 15、维护成本 15、商业变现潜力 15。下方仅给用户价值与两项成本的暂估区间，共 55 分。用户价值区间衡量现有功能对具体任务的覆盖和边界，不代表已测量的采用率。成本分越高表示目标优化越容易、后续维护越轻。现有页面文案和小幅验证成本较低，依赖渲染器、平台差异、复杂格式和敏感边界的成本较高。区间由本轮静态审查估计，后续用任务样本与实际范围复核。搜索需求和商业变现分数统一待研究，完整总分暂缺。取得证据后再应用 ≥80 优先研究、65–79 候选、<65 暂缓。

广告潜力的共同门槛是验证工具意图带来的自然访问和经独立批准的内容页广告触达。当前工具页没有广告加载器。重复使用不等于更多广告可见机会。涉及输入敏感内容的工具（TOTP、脱敏、文档及数据等）以隔离边界为前提研究内容入口，避免将工具页面流量乘以假设 RPM。其他页同样没有可归因数据，故变现 15 分全部待研究。[广告接入验证](../verification/048-adsense-script.md)

处理建议用于产品审查，MERGE 表示评估共用入口或体验。KEEP 保留，IMPROVE 优化，REVIEW 补证，DEFER 暂缓扩展。

## IPv4 子网掩码换算 · IMPROVE

- `ipv4-subnet`，建议 Developer & Data。用户为运维、网络工程师。搜索意图是配置网络前核对网段、交集和覆盖范围，频率与规模判断为网段规划时反复核对，网络专业人群。
- 主关键词 `subnet calculator`。辅助词 `IP range to CIDR`、`CIDR overlap checker`。
- 竞品公开能力为掩码、地址范围、通配符及 CIDR 入口。[Subnet Calculator](https://www.subnet-calculator.com/)
- 选择 Toolbox 的可演示理由或待测差异为同页核对范围、交集与精确合并。内容缺口建议用实际网段展示 /31、重叠与相邻并集。关联 `timestamp`。
- 暂估用户价值 12–20/25、开发成本 10–14/15、维护成本 8–12/15，依据依次为明确且组合任务完整、现有四模式加英文示例、边界回归和模式互验。搜索需求待研究（英文词样本无可靠量），变现待研究（无可归因数据）。

## NDJSON 与 JSON 数组互转 · IMPROVE

- `ndjson`，建议 Developer & Data。用户为数据工程师、运维。搜索意图是把日志逐行检查后转给接受 JSON 数组的系统，频率与规模判断为批量日志交付时复用，数据专业人群。
- 主关键词 `NDJSON to JSON`。辅助词 `JSON to JSONL`、`validate NDJSON`。
- 竞品公开能力为逐行转数组并定位解析错误。[Xerobit](https://xerobit.dev/tools/ndjson-to-json/)
- 选择 Toolbox 的可演示理由或待测差异为双向转换、单独校验以及数字原文。内容缺口建议说明 JSONL 同义词、错误行与体积上限。关联 `json-formatter`、`json-diff`、`csv-json`。
- 暂估用户价值 12–20/25、开发成本 10–14/15、维护成本 7–11/15，依据依次为诊断与转换闭环、已有文件流程、解析预算和导入回归。搜索需求待研究（英文词样本无可靠量），变现待研究（无可归因数据）。

## Cron 执行时间预览 · KEEP

- `cron-preview`，建议 Developer & Data。用户为运维、开发者。搜索意图是上线调度前核对触发时刻，频率与规模判断为每次调度改动前核对，运维与开发人群。
- 主关键词 `cron expression parser`。辅助词 `next cron run`、`crontab generator`。
- 竞品公开能力为编辑和解释 Cron，提供示例。[Crontab Guru](https://crontab.guru/)
- 选择 Toolbox 的可演示理由或待测差异为明确 UTC 起点并预览多次触发，有简单生成。内容缺口建议展示 DOM/DOW 语义及 UTC 与实际调度器时区的关系。关联 `timestamp`、`date-calculator`。
- 暂估用户价值 11–19/25、开发成本 10–14/15、维护成本 7–11/15，依据依次为减少错调度、说明为主、语法与日历边界。搜索需求待研究（英文词样本无可靠量），变现待研究（无可归因数据）。

## 正则表达式测试 · KEEP

- `regex-tester`，建议 Developer & Data。用户为前端、数据人员。搜索意图是调试提取规则和匹配边界，频率与规模判断为调试时高重复，开发群体广但生态成熟。
- 主关键词 `JavaScript regex tester`。辅助词 `regex capture groups`、`JS regex match`。
- 竞品公开能力为多引擎测试、解释与调试入口。[regex101](https://regex101.com/?flags=ginst&flavor=javascript)
- 选择 Toolbox 的可演示理由或待测差异为面向 JS 的简化本地工作流和执行超时保护。内容缺口建议列 JS flags、具名组及超时，明确测试为主。关联 `text-cleanup`、`text-workbench`。
- 暂估用户价值 10–18/25、开发成本 9–13/15、维护成本 6–10/15，依据依次为定位匹配问题、改例子易、引擎兼容与资源保护。搜索需求待研究（英文词样本无可靠量），变现待研究（无可归因数据）。

## URL 参数解析 · KEEP

- `url-query`，建议 Developer & Data。用户为前端、接口联调人员。搜索意图是排查参数实际传值和重复提交，频率与规模判断为接口与归因排查时复用，开发及技术营销。
- 主关键词 `URL query parameter parser`。辅助词 `parse query string`、`duplicate URL parameters`。
- 竞品公开能力为解析与构建查询字符串。[Tools in a Tab](https://toolsinatab.com/en/tools/query-string-parser/)
- 选择 Toolbox 的可演示理由或待测差异为突出重复项、空值、顺序及表单加号语义。内容缺口建议对比参数解析和单值编解码，用重复参数举例。关联 `url-codec`。
- 暂估用户价值 10–18/25、开发成本 10–14/15、维护成本 10–14/15，依据依次为语义清楚、小幅内容工作、有界解析。搜索需求待研究（英文词样本无可靠量），变现待研究（无可归因数据）。

## JSON 字段脱敏 · REVIEW

- `json-redact`，建议 Developer & Data。用户为运维、支持、开发者。搜索意图是分享日志前去掉已知敏感值，频率与规模判断为外发样本前重复，开发与支持群体较窄。
- 主关键词 `JSON redactor`。辅助词 `mask JSON fields`、`JSON Pointer redaction`。
- 竞品公开能力为遮盖或删除 JSON 字段。[JSON Transformer](https://jsontransformer.com/json-redactor)
- 选择 Toolbox 的可演示理由或待测差异为明确 Pointer 加数字保留，可本地下载。内容缺口建议展示路径转义和遮盖后人工检查，避免匿名化承诺。关联 `json-formatter`、`json-diff`。
- 暂估用户价值 11–19/25、开发成本 9–13/15、维护成本 6–10/15，依据依次为有明确分享前任务、可加样例、敏感误用与严格解析需维护。搜索需求待研究（英文词样本无可靠量），变现待研究（无可归因数据）。

## JSON 结构对比 · IMPROVE

- `json-diff`，建议 Developer & Data。用户为开发者、测试。搜索意图是找出接口或配置实际变更，频率与规模判断为接口改版和配置审阅中重复，开发用户。
- 主关键词 `JSON diff`。辅助词 `compare JSON files`、`structural JSON compare`。
- 竞品公开能力为支持粘贴或文件对比，提供差异显示。[JSONwiz](https://jsonwiz.com/json-diff)
- 选择 Toolbox 的可演示理由或待测差异为按路径定位且以任意精度比较数值。内容缺口建议说明数组顺序、数字等值和字段定位。关联 `record-diff`、`text-diff`、`json-formatter`。
- 暂估用户价值 12–20/25、开发成本 9–13/15、维护成本 6–10/15，依据依次为减少噪音并查值、现有定位可演示、数值、解析和定位联动。搜索需求待研究（英文词样本无可靠量），变现待研究（无可归因数据）。

## 按字段对比记录 · IMPROVE

- `record-diff`，建议 Developer & Data。用户为运营、数据人员、质量人员。搜索意图是按业务编号核对新旧导出或名单，频率与规模判断为周报或名单对账重复，数据和办公群体。
- 主关键词 `compare CSV by key`。辅助词 `compare two CSV files by ID`、`compare JSON arrays by key`。
- 竞品公开能力为按键比较两份 CSV 并查看变化。[CSVHarbor](https://csvharbor.com/csv-compare/)
- 选择 Toolbox 的可演示理由或待测差异为同一产品支持 CSV 或 JSON、共同字段识别。内容缺口建议补新增/缺失/重复键的对账例子。关联 `csv-json`、`json-diff`、`file-diff`。
- 暂估用户价值 12–20/25、开发成本 8–12/15、维护成本 6–10/15，依据依次为有业务交付价值、跨格式示例成本、两套输入及键规则。搜索需求待研究（英文词样本无可靠量），变现待研究（无可归因数据）。

## 文件对比 · MERGE

- `file-diff`，建议 Files & Documents。用户为开发者、办公人员。搜索意图是直接比较本地导出和配置文件，频率与规模判断为版本核对时使用，办公及开发群体。
- 主关键词 `compare text files online`。辅助词 `local file diff`、`compare UTF-8 files`。
- 竞品公开能力为两份文本文件差异比较。[Diffline](https://diffline.app/compare-text-files)
- 选择 Toolbox 的可演示理由或待测差异为受限文件类型、可查看完整报告、分页可复核。内容缺口建议说明仅文本和上限，区别于表格按键与 JSON 结构比较。关联 `text-diff`、`record-diff`、`json-diff`。
- 暂估用户价值 10–18/25、开发成本 7–11/15、维护成本 5–9/15，依据依次为直接文件输入、共用入口需研究、大文件与浏览器内存。搜索需求待研究（英文词样本无可靠量），变现待研究（无可归因数据）。

## 图片尺寸与裁剪 · KEEP

- `image-crop`，建议 Files & Documents。用户为办公、内容创作者。搜索意图是制作指定比例与尺寸的插图，频率与规模判断为内容发布反复发生，受众广。
- 主关键词 `crop image online`。辅助词 `crop image to aspect ratio`、`crop image by pixels`。
- 竞品公开能力为图片裁剪及尺寸设置。[iLoveIMG](https://www.iloveimg.com/crop-image)
- 选择 Toolbox 的可演示理由或待测差异为本地输入，比例、坐标和等比导出可复核。内容缺口建议示范手机比例裁剪，解释不放大和格式限制。关联 `image-convert`、`images-to-pdf`。
- 暂估用户价值 10–18/25、开发成本 9–13/15、维护成本 5–9/15，依据依次为交付图片、可先补示例、触控、方向、编码跨端。搜索需求待研究（英文词样本无可靠量），变现待研究（无可归因数据）。

## PDF 页面整理 · KEEP

- `pdf-organizer`，建议 Files & Documents。用户为行政、学生。搜索意图是重排扫描件并去掉多余页，频率与规模判断为办件和文档整理多步骤时发生，办公、学生。
- 主关键词 `organize PDF pages`。辅助词 `reorder PDF pages`、`rotate and delete PDF pages`。
- 竞品公开能力为页面排序与整理入口。[PDF24](https://pdf24.tech/organize-pdf/)
- 选择 Toolbox 的可演示理由或待测差异为单文档本地缩略图、范围和撤销流程。内容缺口建议展示扫描反向页及保留页，列受限文件。关联 `pdf-split`、`pdf-merge`。
- 暂估用户价值 11–19/25、开发成本 6–10/15、维护成本 3–7/15，依据依次为组合价值高、改动须看缩略图流、渲染器、导出和内存。搜索需求待研究（英文词样本无可靠量），变现待研究（无可归因数据）。

## 文本处理工作台 · MERGE

- `text-workbench`，建议 Text & Content。用户为办公、内容运营。搜索意图是把重复的多步名单清理做成一个流程，频率与规模判断为固定名单处理反复使用，办公室与内容团队。
- 主关键词 `text cleanup workflow`。辅助词 `batch clean text lines`、`chain text transformations`。
- 竞品公开能力为串联多个操作的配方。[CyberChef](https://gchq.github.io/CyberChef/)
- 选择 Toolbox 的可演示理由或待测差异为中文办公预设、中间统计和差异。内容缺口建议按多步场景命名，避免跟单步整理抢同一词。关联 `text-cleanup`、`text-diff`、`text-stats`。
- 暂估用户价值 10–18/25、开发成本 7–11/15、维护成本 6–10/15，依据依次为重复任务省步骤、模式归并仍需设计、步骤及报告组合。搜索需求待研究（英文词样本无可靠量），变现待研究（无可归因数据）。

## 文本差异对比 · KEEP

- `text-diff`，建议 Text & Content。用户为编辑、办公、开发者。搜索意图是核对文案或配置修改，频率与规模判断为审稿和配置变更按需反复，办公与开发受众。
- 主关键词 `text compare`。辅助词 `online text diff`、`compare two paragraphs`。
- 竞品公开能力为文本比较与差异展示，有其他比较入口。[Diffchecker](https://www.diffchecker.com/)
- 选择 Toolbox 的可演示理由或待测差异为粘贴即可本地对比并复制报告。内容缺口建议明确按行，区分文件入口和结构化比较。关联 `file-diff`、`text-workbench`、`json-diff`。
- 暂估用户价值 11–19/25、开发成本 10–14/15、维护成本 7–11/15，依据依次为高辨识任务、现有报告可示范、资源和对比边界。搜索需求待研究（英文词样本无可靠量），变现待研究（无可归因数据）。

## JSON ↔ YAML 转换 · KEEP

- `json-yaml`，建议 Developer & Data。用户为开发者、运维。搜索意图是在配置格式间迁移数据，频率与规模判断为配置迁移时按需反复，开发运维。
- 主关键词 `JSON to YAML`。辅助词 `YAML to JSON`、`online YAML converter`。
- 竞品公开能力为YAML 转 JSON/XML/CSV，支持文件及外部 URL。[Code Beautify](https://codebeautify.org/yaml-to-json-xml-csv)
- 选择 Toolbox 的可演示理由或待测差异为本地两向兼容子集与明确错误。内容缺口建议列出锚点和标签的拒绝行为，补两个方向案例。关联 `json-formatter`、`csv-json`。
- 暂估用户价值 10–18/25、开发成本 9–13/15、维护成本 6–10/15，依据依次为配置转换明确、改案例、YAML 方言及依赖。搜索需求待研究（英文词样本无可靠量），变现待研究（无可归因数据）。

## 图片压缩与格式转换 · IMPROVE

- `image-convert`，建议 Files & Documents。用户为内容、电商、办公。搜索意图是批量满足格式、尺寸和体积要求，频率与规模判断为上传素材前经常发生，内容、电商与普通用户。
- 主关键词 `batch image compressor`。辅助词 `bulk WebP converter`、`compress JPG PNG WebP`。
- 竞品公开能力为浏览器内使用多种编解码器压缩对照。[Squoosh](https://github.com/googlechromelabs/squoosh)
- 选择 Toolbox 的可演示理由或待测差异为主打批量格式与尺寸、ZIP 下载。内容缺口建议展示体积前后实测样例，说明依赖设备及格式。关联 `image-crop`、`images-to-pdf`。
- 暂估用户价值 12–20/25、开发成本 8–12/15、维护成本 5–9/15，依据依次为批处理节省操作、以内容优化为主、编码差异和内存。搜索需求待研究（英文词样本无可靠量），变现待研究（无可归因数据）。

## 图片转 PDF · KEEP

- `images-to-pdf`，建议 Files & Documents。用户为办公、学生。搜索意图是把票据或扫描照片交成一份 PDF，频率与规模判断为手机扫描交件时按需，受众广。
- 主关键词 `JPG to PDF`。辅助词 `PNG to PDF`、`combine images into PDF`。
- 竞品公开能力为JPG 转 PDF，方向与边距设置。[iLovePDF](https://www.ilovepdf.com/jpg_to_pdf)
- 选择 Toolbox 的可演示理由或待测差异为本地 JPG/PNG 混排并显式 A4。内容缺口建议展示混排、方向与边距、手机导出。关联 `pdf-merge`、`pdf-organizer`、`image-crop`。
- 暂估用户价值 11–19/25、开发成本 9–13/15、维护成本 5–9/15，依据依次为明确交付物、可补对照实例、解码与 PDF。搜索需求待研究（英文词样本无可靠量），变现待研究（无可归因数据）。

## 日期差与日期加减 · KEEP

- `date-calculator`，建议 Calculators & Utilities。用户为项目人员、普通用户。搜索意图是核对截止日期和跨月间隔，频率与规模判断为项目、假期与期限偶发，普通用户广。
- 主关键词 `days between dates`。辅助词 `date calculator`、`add days to date`。
- 竞品公开能力为日期间隔和结束日计入选项。[timeanddate](https://www.timeanddate.com/date/duration.php)
- 选择 Toolbox 的可演示理由或待测差异为有符号天数、纯公历日和加减。内容缺口建议解释同日、负数和首末日计数，避免工作日承诺。关联 `timestamp`、`cron-preview`。
- 暂估用户价值 10–18/25、开发成本 11–15/15、维护成本 10–14/15，依据依次为明确场景、内容改动易、公历边界稳定。搜索需求待研究（英文词样本无可靠量），变现待研究（无可归因数据）。

## 表格转 Markdown · KEEP

- `markdown-table`，建议 Developer & Data。用户为文档作者、开发者。搜索意图是把电子表格片段放进文档或工单，频率与规模判断为写文档时重复，文档作者及开发。
- 主关键词 `CSV to Markdown table`。辅助词 `TSV to Markdown`、`Excel to Markdown table`。
- 竞品公开能力为编辑单元格、对齐和 Markdown 生成。[TablesGenerator](https://tablesgenerator.com/markdown_tables)
- 选择 Toolbox 的可演示理由或待测差异为突出表格粘贴预览与表头开关。内容缺口建议提供 Excel 粘贴和 Markdown 转义例子，标明非 XLSX 上传。关联 `csv-json`、`text-workbench`。
- 暂估用户价值 10–18/25、开发成本 10–14/15、维护成本 9–13/15，依据依次为交付文档明确、加示例、表格解析与转义。搜索需求待研究（英文词样本无可靠量），变现待研究（无可归因数据）。

## CSV 与 JSON 表格互转 · IMPROVE

- `csv-json`，建议 Developer & Data。用户为数据分析、开发者、办公。搜索意图是把接口数据转成表或把表转回程序数据，频率与规模判断为系统导出、数据交接反复发生，开发与办公跨度大。
- 主关键词 `CSV to JSON`。辅助词 `JSON to CSV`、`nested JSON to CSV`。
- 竞品公开能力为本地 CSV 转 JSON 并提供输出选择。[CSV Tools](https://csvtools.com/csv-to-json/)
- 选择 Toolbox 的可演示理由或待测差异为两向、嵌套对象和数字词元、灵活映射。内容缺口建议分别展示双向任务，补缺字段和选择路径。关联 `markdown-table`、`record-diff`、`ndjson`。
- 暂估用户价值 12–20/25、开发成本 8–12/15、维护成本 6–10/15，依据依次为交接价值高、需按方向梳理说明、方言、精度与映射。搜索需求待研究（英文词样本无可靠量），变现待研究（无可归因数据）。

## 文本整理 · IMPROVE

- `text-cleanup`，建议 Text & Content。用户为办公、学生。搜索意图是快速清理一次粘贴的名单或文稿，频率与规模判断为清名单、整理粘贴时反复，办公受众宽。
- 主关键词 `remove duplicate lines`。辅助词 `trim lines online`、`clean up text`。
- 竞品公开能力为单任务去重。[TextFixer](https://www.textfixer.com/tools/remove-duplicate-lines.php)
- 选择 Toolbox 的可演示理由或待测差异为本地多种单步操作，原文和差异可回看。内容缺口建议主打去重/去空行，用准确操作结果解释语义。关联 `text-workbench`、`text-diff`、`text-stats`。
- 暂估用户价值 11–19/25、开发成本 10–14/15、维护成本 9–13/15，依据依次为频繁小任务、内容与入口可复用、字面语义与边界。搜索需求待研究（英文词样本无可靠量），变现待研究（无可归因数据）。

## PDF 拆分与选页导出 · KEEP

- `pdf-split`，建议 Files & Documents。用户为办公、学生。搜索意图是领取、提交或分享文件中的部分页面，频率与规模判断为材料提交按需，办公学生受众广。
- 主关键词 `split PDF`。辅助词 `extract PDF pages`、`save PDF pages separately`。
- 竞品公开能力为范围拆分与提页。[iLovePDF](https://www.ilovepdf.com/split_pdf)
- 选择 Toolbox 的可演示理由或待测差异为按指定顺序本地导出，逐页独立下载。内容缺口建议展示提取 vs 逐页拆分，写明上限。关联 `pdf-organizer`、`pdf-merge`。
- 暂估用户价值 11–19/25、开发成本 9–13/15、维护成本 5–9/15，依据依次为任务目标清晰、示例为主、PDF 兼容与下载。搜索需求待研究（英文词样本无可靠量），变现待研究（无可归因数据）。

## Word 转 PDF · DEFER

- `word-to-pdf`，建议 Files & Documents。用户为办公、学生。搜索意图是没有 Word 时导出允许重排的文本稿，频率与规模判断为交作业或提交文件偶发，受众宽且强调版式。
- 主关键词 `DOCX to PDF`。辅助词 `print DOCX to PDF`、`local Word to PDF`。
- 竞品公开能力为Word 文件转换为 PDF。[iLovePDF](https://www.ilovepdf.com/word_to_pdf)
- 选择 Toolbox 的可演示理由或待测差异为可先本地预览，简版结果能用于格式要求较低文档。内容缺口建议标题及样例需要突出打印、简版和受限格式。关联 `images-to-pdf`、`pdf-organizer`。
- 暂估用户价值 7–15/25、开发成本 5–9/15、维护成本 3–7/15，依据依次为版式承诺受限、保真提升成本高、文档结构和系统打印矩阵。搜索需求待研究（英文词样本无可靠量），变现待研究（无可归因数据）。

## PDF 合并 · KEEP

- `pdf-merge`，建议 Files & Documents。用户为办公、学生。搜索意图是把分散的材料合成一个文件，频率与规模判断为交件和归档按需，受众广且成熟竞品多。
- 主关键词 `merge PDF`。辅助词 `combine PDF files`、`reorder PDF files before merging`。
- 竞品公开能力为多文件排序和合并。[iLovePDF](https://www.ilovepdf.com/blog/how-to-merge-pdf-files)
- 选择 Toolbox 的可演示理由或待测差异为小批量本地合并及键盘排序。内容缺口建议展示排序、限制与手机下载，验证用户是否理解本地。关联 `pdf-split`、`pdf-organizer`。
- 暂估用户价值 11–19/25、开发成本 9–13/15、维护成本 5–9/15，依据依次为交付高价值、以示例为主、输入 PDF 多样性。搜索需求待研究（英文词样本无可靠量），变现待研究（无可归因数据）。

## 2FA 动态验证码 · DEFER

- `totp`，建议 Developer & Data。用户为开发、管理员。搜索意图是用自己掌管的密钥检查兼容性或生成验证码，频率与规模判断为授权密钥兼容性核对时偶发，专业群体。
- 主关键词 `TOTP generator`。辅助词 `otpauth OTP generator`、`browser TOTP test`。
- 竞品公开能力为浏览器本地生成 TOTP。[Local Only Tools](https://www.localonlytools.com/en/totp/)
- 选择 Toolbox 的可演示理由或待测差异为明确一次会话、支持已有密钥和 otpauth 导入。内容缺口建议展示合成示例、时间偏差和信任边界，延续隔离策略。关联 `base64`。
- 暂估用户价值 8–16/25、开发成本 7–11/15、维护成本 4–8/15，依据依次为用例明确但低频、变更需谨慎验证、密钥隔离与兼容。搜索需求待研究（英文词样本无可靠量），变现待研究（无可归因数据）。

## 文本统计 · KEEP

- `text-stats`，建议 Text & Content。用户为学生、编辑、办公。搜索意图是核对稿件长度和行数限制，频率与规模判断为稿件长度检查经常发生，学生和编辑受众宽。
- 主关键词 `word counter`。辅助词 `character counter excluding spaces`、`line counter`。
- 竞品公开能力为计词计字符及写作辅助。[WordCounter](https://wordcounter.net/)
- 选择 Toolbox 的可演示理由或待测差异为明确码点、去空白及行统计，本地处理。内容缺口建议补 Unicode、词段与视觉字符的对照，英文词数需按行为描述。关联 `text-cleanup`、`text-workbench`。
- 暂估用户价值 10–18/25、开发成本 10–14/15、维护成本 9–13/15，依据依次为验收指标明确、可以补样例、Unicode 口径。搜索需求待研究（英文词样本无可靠量），变现待研究（无可归因数据）。

## JSON 格式化与校验 · IMPROVE

- `json-formatter`，建议 Developer & Data。用户为开发、测试。搜索意图是快速检查响应且避免大数字在整理中变化，频率与规模判断为开发调试高频，开发受众广且替代多。
- 主关键词 `JSON formatter`。辅助词 `JSON validator`、`format JSON without losing precision`。
- 竞品公开能力为JSON 格式检查与格式化。[JSONLint](https://jsonlint.com/?code=)
- 选择 Toolbox 的可演示理由或待测差异为保留数字原始写法及字段顺序的独立模式。内容缺口建议补大整数和尾零案例、重复键规则。关联 `json-diff`、`json-yaml`、`ndjson`。
- 暂估用户价值 12–20/25、开发成本 10–14/15、维护成本 7–11/15，依据依次为高频兼有精度任务、先改案例、两种语义及边界。搜索需求待研究（英文词样本无可靠量），变现待研究（无可归因数据）。

## URL 编解码 · KEEP

- `url-codec`，建议 Developer & Data。用户为前端、运维。搜索意图是准备查询值或解读百分号转义，频率与规模判断为联调时按需复用，技术用户。
- 主关键词 `URL encode decode`。辅助词 `percent encoding online`、`encode URI component`。
- 竞品公开能力为URL 编码与解码。[URLEncoder](https://www.urlencoder.org/)
- 选择 Toolbox 的可演示理由或待测差异为明确整串/组件两模式，保留原生加号语义。内容缺口建议补保留字符和加号表，链接查询参数解析。关联 `url-query`、`base64`。
- 暂估用户价值 9–17/25、开发成本 11–15/15、维护成本 10–14/15，依据依次为基础任务明确、改示例容易、浏览器原生规则。搜索需求待研究（英文词样本无可靠量），变现待研究（无可归因数据）。

## Base64 编解码 · KEEP

- `base64`，建议 Developer & Data。用户为开发、测试。搜索意图是调试接口中的编码字段，频率与规模判断为排查接口载荷按需，开发人群。
- 主关键词 `Base64 decode`。辅助词 `Base64 encode UTF-8`、`Base64 text converter`。
- 竞品公开能力为Base64 编解码与额外输入设置。[Base64 Decode](https://www.base64decode.org/)
- 选择 Toolbox 的可演示理由或待测差异为中文 UTF-8 文本操作路径短，优势待验证。内容缺口建议明确文本、非加密及 URL-safe 适用范围。关联 `url-codec`、`json-formatter`。
- 暂估用户价值 9–17/25、开发成本 11–15/15、维护成本 10–14/15，依据依次为即时任务、范围小、原生能力及格式边界。搜索需求待研究（英文词样本无可靠量），变现待研究（无可归因数据）。

## 时间戳转换 · KEEP

- `timestamp`，建议 Developer & Data。用户为运维、开发、分析。搜索意图是读懂日志时间或生成接口参数，频率与规模判断为排查日志和接口时复用，技术用户。
- 主关键词 `Unix timestamp converter`。辅助词 `milliseconds to date`、`epoch time converter`。
- 竞品公开能力为支持秒至纳秒及日期转换。[Epoch Converter](https://www.epochconverter.com/)
- 选择 Toolbox 的可演示理由或待测差异为固定 UTC+08:00 配合 UTC，便于中文团队对照。内容缺口建议用秒/毫秒误判示例，写明只提供两个时区。关联 `cron-preview`、`date-calculator`。
- 暂估用户价值 10–18/25、开发成本 10–14/15、维护成本 9–13/15，依据依次为重复调试痛点、示例易补、时间精度和边界。搜索需求待研究（英文词样本无可靠量），变现待研究（无可归因数据）。

## UUID 生成 · KEEP

- `uuid`，建议 Developer & Data。用户为开发、测试。搜索意图是给测试记录准备随机标识符，频率与规模判断为生成测试数据时复用，开发与 QA。
- 主关键词 `UUID generator`。辅助词 `UUID v4 generator`、`bulk UUID generator`。
- 竞品公开能力为多版本与批量生成。[UUID.ca](https://uuid.ca/)
- 选择 Toolbox 的可演示理由或待测差异为本地 v4 单任务简洁，缺少可确认的独占优势。内容缺口建议突出版本、批量上限与示例，避免泛称支持所有 UUID。关联 `json-formatter`。
- 暂估用户价值 9–17/25、开发成本 11–15/15、维护成本 10–14/15，依据依次为常见重复小任务、改内容易、原生随机能力。搜索需求待研究（英文词样本无可靠量），变现待研究（无可归因数据）。
