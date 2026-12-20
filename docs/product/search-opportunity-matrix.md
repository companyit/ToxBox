# 英文搜索机会与任务矩阵

2026-12-20 · TASK-PRODUCT-008。研究单位为用户要完成的任务。先覆盖数字与表格，因为已有 [003 合成实测](differentiation-validation.md) 和 [067 错误定位证据](../verification/067-conversion-error-diagnostics.md)，且能在两个已有入口交付。其余工具的候选词及重叠关系见[逐页审计](seo-baseline-audit.md)。

## 五个重点任务

下表全部竞品证据采集于 2026-12-20，范围为公开英文网页搜索，未固定国家或设备。链接为结果中实际出现的产品页。按公开页面说明与索引摘要归纳，未实测对方功能或隐私。核心词是搜索主题，长尾词为据此设计的候选表达，不能当作真实查询日志、热度或排名。

|核心词和目标路径|长尾候选|实际意图和成功标准|英文页面证据|本站可展示的价值及边界|
|---|---|---|---|---|
|JSON formatter · `/developer/json-formatter/`|json formatter preserve large integers / minify json keep trailing zeros|压缩响应后复制，数字原写法仍可核对|[HahaKit](https://hahakit.com/tools/json-formatter/) 提及长整数和压缩|同一金额、指数并排展示两模式结果。精确模式也可能改写字符串转义|
|JSON validator · 同上|json duplicate key checker / json syntax error line column|查出覆盖或缺值的检测点，再回到输入修正|[HahaKit](https://hahakit.com/tools/json-formatter/) 提供语法行列并讨论重键|对照原生后值覆盖与精确拒绝，解释无坐标回退。不主打自动修复|
|CSV to JSON · `/office/csv-json/`|csv to json keep leading zeros / csv to json long id as string|把邮编和长编号交给 API，保留字符串|[JSON Mill](https://jsonmill.com/csv-to-json/) 展示编号保留和类型推断选项|默认保留首行，显式选择对象数组，单元格一律字符串。外部程序已截断的数字无法找回|
|CSV to JSON · 同上|csv to json without header / csv row length mismatch|无表头也不丢首条记录，能查出不等宽行|[JSON Mill](https://jsonmill.com/csv-to-json/) 以表头映射和分隔符检测为主要路径|二维输出与对象输出分开解释，检测点可主动定位。仅逗号方言，表头冲突需手查|
|JSON to CSV · 同上|flatten nested json to csv / json array to csv dotted columns|导出接口数组，选定记录层级和列|[WebToolar](https://webtoolar.com/json-to-csv-converter/) 展示嵌套展开和下载|示例说明选择记录路径、点分列和保留 JSON 文本的区别。数组不拆行|
|JSON to CSV · 同上|json null vs empty string csv / export large numbers to csv|核对导出字节、空值及反向读取后类型|[WebToolar](https://webtoolar.com/json-to-csv-converter/) 展示表头及 BOM 下载选项|样例从 JSON 到 CSV 再读回，说明 null 文字、缺失补空及类型消失。本站 UTF-8 下载不追加 BOM|
|Batch Image Converter · `/office/image-convert/`|batch png to webp zip / resize multiple jpg longest side|把网页配图缩到统一长边并一次取回|[jellykit](https://jellykit.ai/tools/batch-convert/) 展示批量格式、质量与缩放设置|下一批可展示最多 10 张静态图、体积增减和 ZIP。WebP 看浏览器支持，不承诺必然更小或支持 HEIC|
|Text Cleaner · `/office/text-cleanup/`|remove duplicate lines keep order / trim whitespace each line|清单去重后原顺序不变，能审阅改动|[ErezNet](https://www.ereznet.co.il/en/tools/text-cleaner) 列出固定顺序组合操作及忽略大小写开关|下一批可用 A、a 和尾空格展示严格逐行比较、保留首次与逐行差异。组合任务留给工作台|

实际英文检索式依次为 `json formatter preserve big integers duplicate keys validator online`、`csv to json converter header preserve leading zeros strings`、`json to csv flatten nested objects convert online`、`batch image converter webp zip browser`、`text cleaner remove duplicate lines whitespace online`。竞品出现同类能力，不能据此宣称独有。差异主要在用户能提前看到哪些变化、怎样复现和恢复。

## 五国样本如何使用

承接 [2026-12-19 五国记录](product-opportunity-validation.md)。下表为 2026-12-20 重新核对的地区公开资料，地区指资料适用范围。未做当地用户抽样。英国旧预览和加拿大旧图片页此次未能直读，分别以政府指南与统计局资料补充，保留原记录。

|市场|证据|可检验的任务假设|
|---|---|---|
|US|[Microsoft US 解释编号及前导零](https://support.microsoft.com/en-us/excel/keeping-leading-zeros-and-large-numbers)|以邮编及长数字验证导出前的字符串说明是否易懂|
|GB|[英国政府 CSV 规范](https://www.gov.uk/guidance/using-csv-file-format)|用单行表头与不齐行测试对象模式指引|
|CA|[Statistics Canada 数据访问说明](https://www.statcan.gc.ca/en/developers/tips)|将 CSV 与 JSON API 两种交付形式纳入同一核对任务|
|AU|[Microsoft AU 文本文件导入导出](https://support.microsoft.com/en-au/excel/get-started/import-or-export-text-txt-or-csv-files)|检查用户能否区分逗号、制表符及导入软件的类型解释|
|SG|[data.gov.sg 数据下载 API](https://guide.data.gov.sg/developer-guide/dataset-apis/download-dataset)|从接口响应定位记录路径，先检查 JSON 再转表格|

**五项任务 × 五国均未验证**月搜索量、趋势、广告竞争、CPC、自然排名、本站 CTR、转化与 RPM。图片及清理尤其缺少国别需求证据。补数时由有权人员按 US、GB、CA、AU、SG 分开，English、Google Search、最近 12 个完整月，记录导出日、地区、词组、合并变体、币种与逐月范围。优先沿用已有账户导出，无需接 API。按[指标方案](commercial-metrics-plan.md)另核对本站表现。付费竞价强弱不能用来推断自然竞争，访问地区也不能直接当作语言偏好。
