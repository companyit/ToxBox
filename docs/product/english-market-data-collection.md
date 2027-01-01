# 081 · 五国市场数据采集规范

2026-12-24。引用 [080 关键词矩阵](english-keyword-matrix.md) 的 90 行（每国 18 条），沿用原证据与词 ID。E1 为公开英文页面，E0 为待验证需求假设，E4 为授权后实际报表，E2 为可复查地区 SERP 截图。当前只有 E0/E1 的市场机会证据，GSC、Keyword Planner、地区环境及广告报表 BLOCKED。字段未取得时填 NOT VERIFIED，不填 0。

## GSC

负责人从 Search Console Performance 导出 Google Web Search 最近 90 个完整可用日。记录属性、开始结束日、导出时间、时区、筛选条件、数据完整性及行数上限，按 country/page/query/device 联合维度导出（如界面不能提供联合维度，用负责人可访问的报表方式分别导出，标记粒度，禁止拼接独立边际表）。分别保留全站总计及两工具规范 URL 数据，每个国家过滤并导出 desktop/mobile/tablet。查询需脱敏或聚合至审核词簇，避免收集用户输入。隐私过滤及截断差异注明。CTR=点击/曝光，曝光为零时 CTR 不适用。平均位置使用报表原值或按曝光加权，不能直接平均各行。

|国家|页面|查询|设备|最近90天起止|曝光|点击|CTR|平均位置|属性/导出证据|状态|
|---|---|---|---|---|---|---|---|---|---|---|
|US|/developer/json-formatter/|待填|逐设备|待填|待填|待填|待填|待填|待填|BLOCKED|
|US|/office/csv-json/|待填|逐设备|待填|待填|待填|待填|待填|待填|BLOCKED|
|UK|/developer/json-formatter/|待填|逐设备|待填|待填|待填|待填|待填|待填|BLOCKED|
|UK|/office/csv-json/|待填|逐设备|待填|待填|待填|待填|待填|待填|BLOCKED|
|CA|/developer/json-formatter/|待填|逐设备|待填|待填|待填|待填|待填|待填|BLOCKED|
|CA|/office/csv-json/|待填|逐设备|待填|待填|待填|待填|待填|待填|BLOCKED|
|AU|/developer/json-formatter/|待填|逐设备|待填|待填|待填|待填|待填|待填|BLOCKED|
|AU|/office/csv-json/|待填|逐设备|待填|待填|待填|待填|待填|待填|BLOCKED|
|SG|/developer/json-formatter/|待填|逐设备|待填|待填|待填|待填|待填|待填|BLOCKED|
|SG|/office/csv-json/|待填|逐设备|待填|待填|待填|待填|待填|待填|BLOCKED|

每个国家/工具记录展开至实际查询、设备和时间窗口。站点现状无独立英文页面，现有中文规范 URL 的曝光只作为已有站点基线。搜索量不是曝光量。

## Keyword Planner

由负责人使用已获授权的账户在 Keyword Planner 选择历史指标，Google Search、English、单一国家，过去 12 个完整自然月。保留导出原字段、日期、币种、匹配和近似变体说明。UK 地区选择 United Kingdom（报表代码可能为 GB）；国家映射需保留。每词一条历史指标，月度列按实际月份展开，范围保留上下界。月均搜索量为估计，竞争字段反映广告主竞争。自然竞争使用下面地区 SERP 观察。竞价区间按页面顶部报价原口径，记录低/高及空值。

|国家|Keyword（展开080每个词）|月均搜索量/范围|12个月量级序列|PPC竞争|竞价低/高|币种|导出时间及来源|状态|
|---|---|---|---|---|---|---|---|---|
|US|JSON Formatter|未知|未知|未知|未知|待填|待填|BLOCKED|
|US|JSON Validator|未知|未知|未知|未知|待填|待填|BLOCKED|
|US|Format JSON Online|未知|未知|未知|未知|待填|待填|BLOCKED|
|US|JSON Pretty Print|未知|未知|未知|未知|待填|待填|BLOCKED|
|US|JSON Error Line Column|未知|未知|未知|未知|待填|待填|BLOCKED|
|US|JSON Large Integer Precision|未知|未知|未知|未知|待填|待填|BLOCKED|
|US|JSON Duplicate Keys|未知|未知|未知|未知|待填|待填|BLOCKED|
|US|CSV to JSON|未知|未知|未知|未知|待填|待填|BLOCKED|
|US|JSON to CSV|未知|未知|未知|未知|待填|待填|BLOCKED|
|US|Convert CSV to JSON Online|未知|未知|未知|未知|待填|待填|BLOCKED|
|US|CSV ID Leading Zeros|未知|未知|未知|未知|待填|待填|BLOCKED|
|US|Preserve CSV Values|未知|未知|未知|未知|待填|待填|BLOCKED|
|US|Nested JSON to CSV|未知|未知|未知|未知|待填|待填|BLOCKED|
|US|JSON Array to CSV|未知|未知|未知|未知|待填|待填|BLOCKED|
|US|ToolHug JSON Formatter|未知|未知|未知|未知|待填|待填|BLOCKED|
|US|ToolHug CSV to JSON|未知|未知|未知|未知|待填|待填|BLOCKED|
|US|Batch Image Converter|未知|未知|未知|未知|待填|待填|BLOCKED|
|US|Text Cleaner|未知|未知|未知|未知|待填|待填|BLOCKED|
|UK|JSON Formatter|未知|未知|未知|未知|待填|待填|BLOCKED|
|UK|JSON Validator|未知|未知|未知|未知|待填|待填|BLOCKED|
|UK|Format JSON Online|未知|未知|未知|未知|待填|待填|BLOCKED|
|UK|JSON Pretty Print|未知|未知|未知|未知|待填|待填|BLOCKED|
|UK|JSON Error Line Column|未知|未知|未知|未知|待填|待填|BLOCKED|
|UK|JSON Large Integer Precision|未知|未知|未知|未知|待填|待填|BLOCKED|
|UK|JSON Duplicate Keys|未知|未知|未知|未知|待填|待填|BLOCKED|
|UK|CSV to JSON|未知|未知|未知|未知|待填|待填|BLOCKED|
|UK|JSON to CSV|未知|未知|未知|未知|待填|待填|BLOCKED|
|UK|Convert CSV to JSON Online|未知|未知|未知|未知|待填|待填|BLOCKED|
|UK|CSV ID Leading Zeros|未知|未知|未知|未知|待填|待填|BLOCKED|
|UK|Preserve CSV Values|未知|未知|未知|未知|待填|待填|BLOCKED|
|UK|Nested JSON to CSV|未知|未知|未知|未知|待填|待填|BLOCKED|
|UK|JSON Array to CSV|未知|未知|未知|未知|待填|待填|BLOCKED|
|UK|ToolHug JSON Formatter|未知|未知|未知|未知|待填|待填|BLOCKED|
|UK|ToolHug CSV to JSON|未知|未知|未知|未知|待填|待填|BLOCKED|
|UK|Batch Image Converter|未知|未知|未知|未知|待填|待填|BLOCKED|
|UK|Text Cleaner|未知|未知|未知|未知|待填|待填|BLOCKED|
|CA|JSON Formatter|未知|未知|未知|未知|待填|待填|BLOCKED|
|CA|JSON Validator|未知|未知|未知|未知|待填|待填|BLOCKED|
|CA|Format JSON Online|未知|未知|未知|未知|待填|待填|BLOCKED|
|CA|JSON Pretty Print|未知|未知|未知|未知|待填|待填|BLOCKED|
|CA|JSON Error Line Column|未知|未知|未知|未知|待填|待填|BLOCKED|
|CA|JSON Large Integer Precision|未知|未知|未知|未知|待填|待填|BLOCKED|
|CA|JSON Duplicate Keys|未知|未知|未知|未知|待填|待填|BLOCKED|
|CA|CSV to JSON|未知|未知|未知|未知|待填|待填|BLOCKED|
|CA|JSON to CSV|未知|未知|未知|未知|待填|待填|BLOCKED|
|CA|Convert CSV to JSON Online|未知|未知|未知|未知|待填|待填|BLOCKED|
|CA|CSV ID Leading Zeros|未知|未知|未知|未知|待填|待填|BLOCKED|
|CA|Preserve CSV Values|未知|未知|未知|未知|待填|待填|BLOCKED|
|CA|Nested JSON to CSV|未知|未知|未知|未知|待填|待填|BLOCKED|
|CA|JSON Array to CSV|未知|未知|未知|未知|待填|待填|BLOCKED|
|CA|ToolHug JSON Formatter|未知|未知|未知|未知|待填|待填|BLOCKED|
|CA|ToolHug CSV to JSON|未知|未知|未知|未知|待填|待填|BLOCKED|
|CA|Batch Image Converter|未知|未知|未知|未知|待填|待填|BLOCKED|
|CA|Text Cleaner|未知|未知|未知|未知|待填|待填|BLOCKED|
|AU|JSON Formatter|未知|未知|未知|未知|待填|待填|BLOCKED|
|AU|JSON Validator|未知|未知|未知|未知|待填|待填|BLOCKED|
|AU|Format JSON Online|未知|未知|未知|未知|待填|待填|BLOCKED|
|AU|JSON Pretty Print|未知|未知|未知|未知|待填|待填|BLOCKED|
|AU|JSON Error Line Column|未知|未知|未知|未知|待填|待填|BLOCKED|
|AU|JSON Large Integer Precision|未知|未知|未知|未知|待填|待填|BLOCKED|
|AU|JSON Duplicate Keys|未知|未知|未知|未知|待填|待填|BLOCKED|
|AU|CSV to JSON|未知|未知|未知|未知|待填|待填|BLOCKED|
|AU|JSON to CSV|未知|未知|未知|未知|待填|待填|BLOCKED|
|AU|Convert CSV to JSON Online|未知|未知|未知|未知|待填|待填|BLOCKED|
|AU|CSV ID Leading Zeros|未知|未知|未知|未知|待填|待填|BLOCKED|
|AU|Preserve CSV Values|未知|未知|未知|未知|待填|待填|BLOCKED|
|AU|Nested JSON to CSV|未知|未知|未知|未知|待填|待填|BLOCKED|
|AU|JSON Array to CSV|未知|未知|未知|未知|待填|待填|BLOCKED|
|AU|ToolHug JSON Formatter|未知|未知|未知|未知|待填|待填|BLOCKED|
|AU|ToolHug CSV to JSON|未知|未知|未知|未知|待填|待填|BLOCKED|
|AU|Batch Image Converter|未知|未知|未知|未知|待填|待填|BLOCKED|
|AU|Text Cleaner|未知|未知|未知|未知|待填|待填|BLOCKED|
|SG|JSON Formatter|未知|未知|未知|未知|待填|待填|BLOCKED|
|SG|JSON Validator|未知|未知|未知|未知|待填|待填|BLOCKED|
|SG|Format JSON Online|未知|未知|未知|未知|待填|待填|BLOCKED|
|SG|JSON Pretty Print|未知|未知|未知|未知|待填|待填|BLOCKED|
|SG|JSON Error Line Column|未知|未知|未知|未知|待填|待填|BLOCKED|
|SG|JSON Large Integer Precision|未知|未知|未知|未知|待填|待填|BLOCKED|
|SG|JSON Duplicate Keys|未知|未知|未知|未知|待填|待填|BLOCKED|
|SG|CSV to JSON|未知|未知|未知|未知|待填|待填|BLOCKED|
|SG|JSON to CSV|未知|未知|未知|未知|待填|待填|BLOCKED|
|SG|Convert CSV to JSON Online|未知|未知|未知|未知|待填|待填|BLOCKED|
|SG|CSV ID Leading Zeros|未知|未知|未知|未知|待填|待填|BLOCKED|
|SG|Preserve CSV Values|未知|未知|未知|未知|待填|待填|BLOCKED|
|SG|Nested JSON to CSV|未知|未知|未知|未知|待填|待填|BLOCKED|
|SG|JSON Array to CSV|未知|未知|未知|未知|待填|待填|BLOCKED|
|SG|ToolHug JSON Formatter|未知|未知|未知|未知|待填|待填|BLOCKED|
|SG|ToolHug CSV to JSON|未知|未知|未知|未知|待填|待填|BLOCKED|
|SG|Batch Image Converter|未知|未知|未知|未知|待填|待填|BLOCKED|
|SG|Text Cleaner|未知|未知|未知|未知|待填|待填|BLOCKED|

## 地区自然结果

按 [080 方法](../specs/080-english-market-validation/design.md)，同一周每地区各采两轮，英语、未登录、独立上下文，桌面与移动分组。记录实际出口地理位置及验证方式、查询、采样时间、前十自然结果（广告独立列）、页面 URL、标题、功能、内容结构和证据。不能取得当地环境即 BLOCKED。五国外部记录目前均为空。

|国家|查询|地理确认及时间|设备|自然位次/URL|意图/功能|广告或SERP模块|截图|状态|
|---|---|---|---|---|---|---|---|---|
|US|待填|待填|待填|待填|待填|待填|待填|BLOCKED|
|UK|待填|待填|待填|待填|待填|待填|待填|BLOCKED|
|CA|待填|待填|待填|待填|待填|待填|待填|BLOCKED|
|AU|待填|待填|待填|待填|待填|待填|待填|BLOCKED|
|SG|待填|待填|待填|待填|待填|待填|待填|BLOCKED|

## 商业证据及保管

沿用 [017 观测方案](english-commercial-measurement.md)。负责人提供脱敏站点审核、政策中心、CMP、GA 许可与自动事件，以及按国家、页面、设备、周期的广告报告 PV、展示、页面 RPM、收入和实际成本/维护工时。只针对现有四广告页。搜索点击、会话、广告 PV 各自保留定义；用户内容、URL 查询参数、文件名、账号凭据不采集。保存原始报表日期、授权范围与脱敏副本 SHA-256。复用 7/28/56 天观测窗口，任何英文上线需另行授权。

## 024复核

五国公共场景与供应侧证据已在 [024市场记录](024-english-market-evidence.md) 中核查。GSC、Keyword Planner、地区SERP及真实访问均待取得，不填零值。
