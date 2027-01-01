# 079 · SEO 与商业入口

基线 e6539a7。正式本地产物 38 份 HTML。依登记逐页核对 30 份静态工具 HTML、title、H1、描述、robots、canonical。19 页为 index,follow，canonical 指向其正式目录路径，11 页为 noindex,follow 且无 canonical。预览相同 30 页均 noindex,follow，无 canonical。Sitemap 24 个唯一地址与源码白名单完全一致，为下表 I 页及首页、办公、开发、关于、隐私。robots.txt 允许抓取并声明 sitemap。索引资格 PASS，实际收录、规范页选择及自然流量均 NOT VERIFIED。

品牌导航词单独归首页，ToolHug、顺手集 ToolHug、ToolHug JSON Formatter。下表工具词对应直接操作，问题词对应诊断或方法，长尾对应有条件的具体操作。问题内容放现有指南，避免与工具入口争同一词。所有词的搜索量、地区排名与 PPC 均 NOT VERIFIED。竞品类别为研究线索，具体重点页面见[市场审查](growth-opportunity-review.md)。

|工具及规范路由|索引|工具词|问题词|长尾词|竞品或替代类别|
|---|---|---|---|---|---|
|IPv4 子网掩码换算 · `/developer/ipv4-subnet/`|N|CIDR calculator|do CIDR ranges overlap|merge IPv4 subnets and check overlap|子网计算器|
|NDJSON 与 JSON 数组互转 · `/developer/ndjson/`|N|NDJSON to JSON|convert log lines to an array|validate NDJSON and locate broken line|命令行及转换器|
|Cron 执行时间预览 · `/developer/cron-preview/`|N|cron next run|when does my cron run|preview five-field cron UTC next executions|Cron 编辑器|
|正则表达式测试 · `/developer/regex-tester/`|N|JavaScript regex tester|inspect regex capture groups|test JS regex locally with capture groups|正则测试器|
|URL 参数解析 · `/developer/url-query/`|N|URL query parser|show repeated query keys|parse duplicate and empty query parameters locally|URL 工具|
|JSON 字段脱敏 · `/developer/json-redact/`|N|JSON redact|mask fields in JSON|redact JSON fields locally by path|脱敏工具|
|JSON 结构对比 · `/developer/json-diff/`|N|JSON structural diff|compare JSON ignoring key order|show JSON changes by field path|JSONLint 对比类|
|按字段对比记录 · `/office/record-diff/`|N|compare CSV by key|find changed rows by ID|compare two CSV files by matching ID|数据对照工具|
|文件对比 · `/office/file-diff/`|N|compare text files|compare two UTF-8 files|diff two text files locally by line|Diffchecker 类|
|图片尺寸与裁剪 · `/office/image-crop/`|I|image cropper|crop exact pixel dimensions|crop image to dimensions by coordinates|在线图片编辑器|
|PDF 页面整理 · `/office/pdf-organizer/`|I|organize PDF pages|rotate and reorder PDF pages|reorder rotate delete PDF pages locally|PDF 套件|
|文本处理工作台 · `/office/text-workbench/`|I|text processing tool|clean then sort and deduplicate lines|apply multiple text cleanup steps with diff|文本工具套件|
|文本差异对比 · `/office/text-diff/`|I|text diff|compare two texts line by line|compare text locally with line numbers|Diffchecker 类|
|JSON ↔ YAML 转换 · `/developer/json-yaml/`|I|JSON to YAML / YAML to JSON|duplicate YAML keys error|convert YAML to JSON locally with duplicate key checks|在线转换器|
|图片压缩与格式转换 · `/office/image-convert/`|I|batch image converter|convert many PNG files to WebP|batch PNG to WebP locally ZIP|CloudConvert|
|图片转 PDF · `/office/images-to-pdf/`|I|JPG to PDF|combine ordered images into PDF|convert multiple JPG to A4 PDF locally|PDF 转换套件|
|日期差与日期加减 · `/office/date-calculator/`|I|date difference calculator|days between two dates|calculate signed days between dates without timezone|日期计算器|
|表格转 Markdown · `/office/markdown-table/`|N|CSV to Markdown table|paste spreadsheet into Markdown|convert TSV to Markdown with preview|ConvertCSV|
|CSV 与 JSON 表格互转 · `/office/csv-json/`|I|CSV to JSON / JSON to CSV|CSV leading zeros / nested JSON columns|convert CSV IDs to JSON as strings / export nested JSON to CSV|ConvertCSV|
|文本整理 · `/office/text-cleanup/`|I|text cleaner|remove duplicate lines|trim whitespace and deduplicate lines online|TextFixer|
|PDF 拆分与选页导出 · `/office/pdf-split/`|I|split PDF|extract selected PDF pages|extract a range of PDF pages locally|PDF 套件|
|Word 转 PDF · `/office/word-to-pdf/`|I|DOCX to PDF|Word layout changes when printing|preview DOCX and save PDF in browser|Office 导出、PDF 套件|
|PDF 合并 · `/office/pdf-merge/`|I|merge PDF|combine PDFs in order|merge PDF files in browser without upload|PDF 套件|
|2FA 动态验证码 · `/developer/2fa/`|N|TOTP generator|generate a temporary OTP|generate 6 digit TOTP locally|本地认证器|
|文本统计 · `/office/text-statistics/`|I|character counter|how many characters without spaces|count Unicode code points online|WordCounter 类|
|JSON 格式化与校验 · `/developer/json-formatter/`|I|JSON formatter|JSON parse error line and column|format JSON without rounding large integers|JSONLint|
|URL 编解码 · `/developer/url-encoder/`|I|URL encoder decoder|why plus sign doesn’t decode to space|encode a URL component without form encoding|URL 编码器|
|Base64 编解码 · `/developer/base64/`|I|Base64 decoder|decode UTF-8 Base64 text|decode standard Base64 to UTF-8 locally|编码工具|
|时间戳转换 · `/developer/timestamp/`|I|Unix timestamp converter|seconds or milliseconds epoch|convert milliseconds to UTC timestamp|Epoch 转换器|
|UUID 生成 · `/developer/uuid/`|I|UUID v4 generator|generate several UUIDs|bulk random UUID v4 generator|ID 生成器|
