# 30 个工具的搜索基线

2026-12-20，TASK-PRODUCT-008。对照 HEAD `91b03fc` 和本轮工作区，分别本地执行 `npm run build`，再对照本轮预览。证据来自 [页面定义](../../src/data/pages.ts)、[工具目录](../../src/data/tools.ts)、[指南](../../src/data/toolGuides.ts)、[索引白名单](../../src/data/indexing.ts)、[正式配置](../../config/site-release.json) 和逐页 HTML 解析。未向正式站发送测试流量。

**结论**　30 页均可静态直达。19 页具备本地正式配置的索引资格，11 页明确排除。30 页的实际收录与自然流量均未验证。需分别用正式 URL 检查及搜索成效、访问来源报告核对。未取得报告不能记为零。域名沿用仓库配置，正式托管的重定向、HTTP 头、抓取状态及搜索引擎选定规范页未知。

## 表格口径

- 每行均有独立 `index.html`、SSG 标记、单一标题、描述、H1、操作区与静态指南。标题列省略共同后缀「｜顺手集 ToolHug」。表内标题及描述为改前原文，变更列在表后。英文词为任务假设，未测流量。
- **I** 表示正式 `index,follow`，canonical 为 `https://www.v7luck.com` 加表中路径，列入 sitemap。**N** 为 035 后新增且未获白名单扩展的隔离工具。**S** 为 035 明确保留排除的 2FA 密钥页。N、S 均为 `noindex,follow`，无 canonical，不进 sitemap。依据为 [035](../specs/035-seo-growth/spec.md) 和 [敏感页集合](../../src/utils/sensitivePages.ts)。隔离和索引分开判断，例如图片转换既隔离又为 I。保留全部决策。
- 正式 robots.txt 对所有爬虫允许根路径并声明同域 sitemap.xml。前后两份文件逐字节核对。站点地图另含首页、两个分类、关于和隐私，共 24 个地址。预览 38 个 HTML（含 404）全部 noindex,follow，无 canonical、robots.txt 或 sitemap.xml。
- 每行均从首页及所属分类获得静态链接，面包屑返回这两处，页内操作和指南互跳，另有通用导航和隐私入口。改前每页指向其他工具的静态链接数均为 0。改后仅两条互链。全站本地链接含重复和锚点由 599 增至 601，逐项匹配目标与片段，正式和预览均无断链。
- 375 × 812 Chromium 逐页新建上下文，在正式来源拦截所有请求并回放本地文件。每行前后均无横向溢出。Y 是操作区顶部像素，前后相同。负载为操作区可用时已请求的不同本地 HTML、JS、CSS 逐文件 gzip 合计字节，列出基线和增量。请求文件数前后不变。排除第三方、图片及操作后加载，不能代替实机耗时、重文件性能和真实用户体验数据。

|实际路由|标题|描述|H1|政策|任务与竞争边界|Y|负载 B + 增量|
|---|---|---|---|---|---|---:|---:|
|`/developer/2fa/`|2FA 动态验证码|输入密钥或导入 otpauth 链接，本地生成 6/8 位 TOTP 验证码，识别算法与周期，不保存密钥。|2FA 动态验证码|S|TOTP generator 本地生成动态码，密钥任务独立|280|91155 + 244|
|`/developer/base64/`|Base64在线编码解码：UTF-8中文文本互转|标准 Base64 与 UTF-8 文本在浏览器本地互转。|Base64 编解码|I|Base64 encode UTF-8 文本编码，与 URL 百分号转义分开|280|90970 + 241|
|`/developer/cron-preview/`|Cron 执行时间预览|输入五字段 Cron 表达式和 UTC 起算时间，在浏览器本地预览接下来的触发时间。|Cron 执行时间预览|N|cron next run 五字段 UTC 预览，区别于时间戳换算|280|91101 + 242|
|`/developer/ipv4-subnet/`|IPv4 子网掩码换算|本地互转 CIDR 前缀与子网掩码、分解 IPv4 地址范围、检查网段关系并合并 CIDR 清单。|IPv4 子网掩码换算|N|IPv4 CIDR calculator 掩码及范围，独立网络任务|280|93090 + 243|
|`/developer/json-diff/`|JSON 结构对比|本地按字段路径比较JSON增删修改，忽略对象键顺序，保留数字精度，不上传数据。|JSON 结构对比|N|JSON diff 按路径比较，区别于格式化及按行文件对比|280|95070 + 242|
|`/developer/json-formatter/`|JSON格式化与校验：美化、压缩和语法检查|在线校验JSON语法，选择2或4空格美化缩进或压缩；提供中文错误与数字精度风险提示，数据仅在浏览器本地处理。|JSON 格式化与校验|I|JSON formatter 单份美化、压缩、校验，不承接结构差异|307|95121 + 245|
|`/developer/json-redact/`|JSON 字段脱敏|按指定JSON Pointer路径在浏览器本地替换字段，保留未选结构和数字精度，支持复制与下载，不上传数据。|JSON 字段脱敏|N|redact JSON 指定路径替换，与校验分开|307|92200 + 242|
|`/developer/json-yaml/`|JSON与YAML在线互转：语法校验与格式转换|本地双向转换 JSON 与 YAML 1.2，检查语法和重复键，支持复制结果，不上传配置内容。|JSON ↔ YAML 转换|I|JSON to YAML 配置格式转换，区别于表格导出|280|100978 + 245|
|`/developer/ndjson/`|NDJSON 与 JSON 数组互转|在浏览器本地转换逐行 JSON 与 JSON 数组，保留数字精度，定位无效记录。|NDJSON 与 JSON 数组互转|N|NDJSON to JSON 逐行日志与数组，区别于单文档校验|316|94798 + 243|
|`/developer/regex-tester/`|正则表达式测试|在浏览器本地测试 JavaScript 正则表达式，查看匹配位置、编号和具名捕获组。|正则表达式测试|N|regex tester 测试匹配及捕获，不承接普通替换|280|88978 + 243|
|`/developer/timestamp/`|时间戳在线转换：秒、毫秒与UTC日期互转|秒或毫秒 Unix 时间戳与 UTC、固定 UTC+08:00 日期互转。|时间戳转换|I|Unix timestamp 秒或毫秒互转，区别于日期差|280|92872 + 245|
|`/developer/url-encoder/`|URL在线编码解码：URI组件与完整链接转换|使用 URI 组件或完整 URI 模式进行单轮编码与解码，保留加号的原生语义。|URL 编解码|I|URL encode 组件或整址转义，区别于参数拆解|280|90788 + 244|
|`/developer/url-query/`|URL 参数解析|在浏览器本地解析完整 URL 或查询字符串，按顺序查看参数名称和值。|URL 参数解析|N|query string parser 拆参数及重复项，区别于编码|280|88715 + 241|
|`/developer/uuid/`|UUID在线生成器：单个或批量生成UUID v4|使用浏览器安全随机数单次或批量生成 UUID v4，支持全部复制。|UUID 生成|I|UUID v4 generator 单次或批量生成，与动态口令分开|280|90380 + 247|
|`/office/csv-json/`|CSV与JSON在线互转：对象数组与表格转换|本地将对象数组、嵌套 JSON 或二维表格转为 CSV，兼容注释与尾逗号，保留数字精度；CSV 转 JSON 可选首行作字段名，值保持字符串。|CSV 与 JSON 表格互转|I|CSV to JSON / JSON to CSV 双向表格转换，共用一页，区别于记录核对|307|100639 + 384|
|`/office/date-calculator/`|日期计算器：计算相差天数与日期加减|本地计算有符号公历日期差或日期加减整数天，不依赖设备时区。|日期差与日期加减|I|date difference 日历天数加减，区别于 Unix 时间|280|89711 + 241|
|`/office/file-diff/`|文件对比|本地比较两份UTF-8文本文件，查看逐行新增、删除与行号，支持TXT、Markdown、CSV、JSON，不上传或保存。|文件对比|N|file diff UTF-8 文件逐行比较，与粘贴文本对比重叠|307|93840 + 242|
|`/office/image-convert/`|图片压缩与格式转换：JPG、PNG、WebP在线处理|本地批量转换 JPG、PNG、WebP，等比缩小并对比体积，支持单张及 ZIP 下载，不上传图片。|图片压缩与格式转换|I|batch image converter 多图压缩转换，缩放词与裁剪重叠|280|91493 + 245|
|`/office/image-crop/`|图片裁剪与尺寸调整：自定义坐标、比例与像素|本地矩形裁剪 JPG、PNG、WebP，支持固定比例、拖动与数值坐标及等比缩小，不上传图片。|图片尺寸与裁剪|I|crop image 指定区域及尺寸，与批量压缩分开|280|94358 + 245|
|`/office/images-to-pdf/`|图片转PDF：JPG、PNG多图排序合成A4文档|本地将 JPG/PNG 按顺序转为每图一页 A4 PDF，支持方向和边距，不上传图片。|图片转 PDF|I|images to PDF 图片排序成页，与 PDF 文件合并分开|280|90281 + 244|
|`/office/markdown-table/`|表格转 Markdown|将电子表格粘贴的 TSV 或 CSV 在本地转换为 Markdown 表格，支持表头设置、预览与复制。|表格转 Markdown|N|CSV to Markdown 文档表格输出，区别于 JSON 转换|280|95024 + 243|
|`/office/pdf-merge/`|PDF合并：多份文档排序合成一个PDF|本地按文件顺序合并 PDF，支持键盘排序、取消和下载，不上传文档。|PDF 合并|I|merge PDF 多份合一，区别于单份重排|280|88717 + 245|
|`/office/pdf-organizer/`|PDF页面整理：缩略图排序、旋转与删除页面|在浏览器本地查看 PDF 缩略图，排序、旋转和删除页面后导出，不上传文档。|PDF 页面整理|I|organize PDF 重排旋转删除，与拆分页范围重叠|280|94020 + 243|
|`/office/pdf-split/`|PDF拆分与提取页面：按页码选页导出|本地按指定页码顺序导出 PDF，或逐页拆分下载，不上传文件。|PDF 拆分与选页导出|I|split PDF 选页拆分，与缩略图整理分开|280|91161 + 244|
|`/office/record-diff/`|按字段对比记录|指定共同字段，在本地对比两份 CSV 或 JSON 对象数组，逐条查看新增、删除与修改。|按字段对比记录|N|compare CSV by ID 按键匹配，区别于按行对比|280|98401 + 244|
|`/office/text-cleanup/`|文本整理：去空白、按行去重排序与批量替换|本地清理行首尾空白、删除空白行、去重、排序及普通文本替换，保留原输入。|文本整理|I|text cleaner 单步清空白或去重，与工作台高度重叠|280|92335 + 242|
|`/office/text-diff/`|文本差异对比：逐行比较、增删统计与变化报告|在本地逐行对比两段文本，查看新增、删除和行号，支持仅看变化及复制报告，不上传内容。|文本差异对比|I|text diff 粘贴两段文字逐行比较，区别于文件入口|280|91364 + 242|
|`/office/text-statistics/`|字数与字符统计：文本行数、去空白字符计数|本地统计 Unicode 码点字符、去空白字符、词段、总行与非空行；词段不等于中文分词。|文本统计|I|character counter 只计数，区别于清理|280|90954 + 244|
|`/office/text-workbench/`|文本处理工作台：批量清理、去重、排序与替换|本地串联清理、去重、排序及替换，一次查看每步统计、最终文本和原文差异，不上传内容。|文本处理工作台|I|text processing pipeline 串联多步及逐步统计，避开单步去重主词|280|94040 + 244|
|`/office/word-to-pdf/`|DOCX转PDF：Word简版预览与打印另存|将DOCX在浏览器本地重排为简版预览，通过打印对话框另存PDF。不上传文件；不支持旧DOC，不保证还原Word原版式。|Word 转 PDF（DOCX 简版）|I|DOCX to PDF 浏览器打印另存，区别于图片转 PDF|343|90456 + 241|

## 本轮变化

- `/developer/json-formatter/` 改为「JSON 格式化与校验｜保留数字原文、检查重复键｜顺手集 ToolHug」。摘要为「在浏览器本地美化、压缩或校验 JSON。默认使用 JavaScript 数字，精确原文模式保留长整数写法，可定位重复键。」指南链接到 `/office/csv-json/`。静态 HTML 从 12725 变为 13069 字节。
- `/office/csv-json/` 改为「CSV 转 JSON 与 JSON 转 CSV｜长编号与嵌套对象｜顺手集 ToolHug」。摘要为「本地互转 CSV 和 JSON。CSV 字段按字符串读取，保留前导零。JSON 转 CSV 可展开嵌套对象，保留数字写法。结果可复制或下载。」指南链接到 `/developer/json-formatter/`。静态 HTML 从 14402 变为 14864 字节。

两个 H1 保持现有中文产品名。两页的首屏操作区均从第 307 像素开始。共享指南随布局打包，其他工具同样承担小幅字节增量。取样时两版各有相同的 9 个工具尝试加载既有 Google 标签，均在本地阻断，详见[指标方案](commercial-metrics-plan.md)。

## 内容重叠判断

两版逐项比对，标题、描述、H1 和完整指南在各自集合内均为 30 个不同值。相同导航、隐私提醒和四段式帮助属于共享结构。主要语义重叠是文本整理与工作台，其次是图片缩放与裁剪、PDF 选页与整理。两类文本对比也有近似任务，但文件对比目前排除索引。以上是内容审查判断。只有后续在同一市场、设备、查询下看到多个 URL 反复替换且合计点击或完成表现下降，才进一步排查关键词竞争。保留单页双向转换，避免复制示例到多个近似入口。
