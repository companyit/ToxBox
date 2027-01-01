# PRODUCT-024 · 英文市场、竞争与内容验证

2026-12-25，公开网页查询与入口复核。五国独立机构的公开工作流确认格式处理任务确实存在；需求频次、用户人数、地区自然排名和搜索量仍未知。查询工具未设置当地IP或设备，不能推断五国市场大小或优先级。

|市场|公共查询及结果证据|可复核场景与关联意图|
|---|---|---|
|美国 US|Data.gov Catalog API， [官方接口说明](https://resources.data.gov/catalog-api/)|公共目录元数据接口；JSON Formatter、JSON Validator、Format JSON Online；查看 API 响应、校验结构|
|英国 UK|ONS developer API JSON CSV，[ONS开发者文档](https://developer.ons.gov.uk/)|观察值 JSON、复杂筛选导出 CSV/XLSX；CSV to JSON、JSON to CSV、格式校验|
|加拿大 CA|Canada Open Government application programming interface，[官方双语接口入口](https://open.canada.ca/en/access-our-application-programming-interface-api)|目录数据 JSON 及双语元数据；JSON Formatter、CSV to JSON、Unicode 与字段保留|
|澳大利亚 AU|ABS Data API CSV JSON，[ABS接口指南](https://www.abs.gov.au/statistics/application-programming-interfaces-apis/data-api-user-guide)|同一统计数据提供 JSON、CSV 输出；JSON to CSV、CSV to JSON、数字及字段复核|
|新加坡 SG|data.gov.sg dataset APIs CSV，[数据接口说明](https://guide.data.gov.sg/developer-guide/api-overview) · [下载流程](https://guide.data.gov.sg/developer-guide/dataset-apis/download-dataset)|表格型数据及接口处理；CSV to JSON、JSON Validator、记录导出|

痛点的独立证据：[Microsoft Excel 指南](https://support.microsoft.com/en-us/excel/keeping-leading-zeros-and-large-numbers)说明导入前导零、长数字及文本字段时存在改变表示的风险。ABS 指南包含 CSV/JSON 格式选择及数据缺失问题的排查入口。由此得出候选任务为保留 ID、核查精度、识别空值和确认交付；真实使用频次及参与者的选择尚无记录。另有 [J-Kit 精度错误说明](https://jkit.tools/en/tools/json-formatter/json-big-number-precision-loss)，为供应商内容信号，能力未交互验证。

## 10 家公开入口核查

2026-12-25 公共搜索服务获取下列 10 个入口的内容。下表仅记录当前公开可见能力；019A的同样本实际运行记录另见 [原始验收](019a-competitor-execution/acceptance.md) 与 [矩阵](019a-competitor-execution/matrix-results.json)。J3 此轮可读页面，历史交互阻塞尚待复测。C2 当前入口发生重定向，页面宣称默认保护前导零及长 ID，不能用旧版本结果推断新版本行为。

|编号|当前公开入口能力|019A实跑及自身对照意义|
|---|---|---|
|J1|[JSONLint](https://jsonlint.com/json-formatter) 格式、压缩、校验、排序、复制|历史默认长整数舍入；自身当前 J02/J04通过|
|J2|[JSONFormatter](https://jsonformatter.org/) 格式、树视图、下载、历史本地存储说明|历史默认舍入；自身 J02/J04/J07通过，默认不自动保存|
|J3|[CuriousConcept](https://jsonformatter.curiousconcept.com/) 多标准校验、可选修复|历史无法完成操作；当前公开说明可访问，精度和下载未确认|
|J4|[JSON FYI](https://www.jsonfyi.com/) 行列诊断、重复键提示、下载、自称本地处理|历史长整数保留和重复键提示；属强替代，自身 J05/J06/J07通过|
|J5|[CodeBeautify](https://codebeautify.org/jsonviewer) Big Num 开关、树视图、导出|历史默认舍入、Big Num 样本保留；自身 J02/J04通过|
|C1|[ConvertCSV](https://www.convertcsv.com/csv-to-json.htm) 多结构导出、API入口|历史正向前导零变化及反向长整数舍入；自身 C03/C04通过|
|C2|[CSVJSON](https://csvjson.com/csv2json) 双向、表格、类型推断开关、长ID保护声明|历史正向保留、反向长整数舍入；当前版本须重新运行确认，自身 C04通过|
|C3|[TableConvert](https://tableconvert.com/csv-to-json) 表格编辑、复制、下载|历史正向文本保留、反向长整数和嵌套问题；自身 C06/C08通过|
|C4|[Browserling](https://www.browserling.com/tools/csv-to-json) 简单转换、反向入口|历史正向前导零及反向长整数变化；自身 C03/C04通过|
|C5|[JSONFormatter CSV](https://jsonformatter.org/csv-to-json) 配置、下载、分享|历史正向保留，反向未确认；自身 C03/C04/C08通过|

完整历史证据：[JSON差异](019a-competitor-execution/json-differentiation.md) · [CSV差异](019a-competitor-execution/csv-json-differentiation.md)。竞品当前公开内容没有复跑精度、隐私网络、剪贴板和下载行为；公开承诺不作技术保证。单一能力并不具有排他性。

## 关键词与 SEO 内容机会

沿用 [90行五国矩阵](english-keyword-matrix.md)，以各国上述独立场景补充证据。公开英文搜索候选可见 J1–J5 和 C1–C5，未获得地区受控排名。对现有两份英文样稿的内容优先级如下。

|优先级|任务意图|内容与验收|竞争与风险|
|---|---|---|---|
|P0|JSON formatter/validator、exact number、long ID|用真实数字词元例、两模式说明、定位与下载|J4/J5 有同类能力；区分校验和转换、下游风险|
|P0|CSV to JSON、JSON to CSV、leading zeros|两方向样例、字段类型和长整数、有限预览及完整下载|C2/C3 有同类能力；避免无损往返声明|
|P1|duplicate keys、JSON syntax error line/column|同页 FAQ，明确可靠检测点、重复键行为|竞品已具类似内容；不增加薄内容页|
|P1|null vs empty CSV、nested JSON to CSV、多行引号|同页指南与例子，明确不可恢复类型/结构|覆盖复杂场景需更多真实需求；预览有界|

现有中文工具链接与指南继续用于本地验收。英语稿保持未发布；如将来批准英语页面，使用独立语言 URL、完整译文、有效双向语言标注及对应自身 canonical、经过索引门禁的 sitemap，再进行真实收录检查。依据 [Google 多语言站点指南](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites) 及 [语言版本标注](https://developers.google.com/search/docs/specialty/international/localized-versions)。不依据公开供给直接推断市场需求或未来流量。
