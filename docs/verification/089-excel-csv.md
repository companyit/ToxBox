# 089 · PRODUCT-026 Excel/CSV 转换验收与发布交付报告

2026-12-26。负责人确认025本地验收，保留未验证事项，批准纯浏览器Excel/CSV转换、优先复用既有依赖，并在本轮验收完成后生成正式版本。负责人随后明确由本助手本地打包dist，由负责人上传。项目 ToolHug-013，保留已有工作区修改。[规格](../specs/089-excel-csv/spec.md) · [设计](../specs/089-excel-csv/design.md) · [任务](../specs/089-excel-csv/tasks.md)。

**结论：PRODUCT-026 全部可执行本地验收通过（PASS）。本地正式发布交付 READY，负责人自行上传；公网部署与验收尚未执行。**

## 功能和验收映射

|编号|优先级|实际功能|
|---|---|---|
|EC26-01|P0|UTF-8 CSV粘贴或本地文件读取，严格逗号及引号，CSV→标准 OOXML 单工作表 .xlsx；所有单元格使用 inlineStr，前导零、长整数、引号、换行、空白和公式样文本保留。|
|EC26-02|P0|普通 .xlsx 文件解包、选择工作表、导出 CSV；支持 inlineStr、共享字符串和富文本、数字原词元、布尔、ISO日期文本及空单元格。稀疏行列还原、选择变化撤销旧结果，选中表有公式或错误值拒绝转换。日期格式、样式及格式化值不复原，以底层数据为准。|
|EC26-03|P0|复用 ZIP 中央目录严格检查，拒绝重复/危险路径、加密、宏、外部关系、DTD/ENTITY、损坏或失效CRC；逐项流式解压实际限额，XML严格解析。CSV输入100000码元、1000行、100列；XLSX 2MiB、最多1000项、实际展开10MiB、单项2MiB；单元格32767码元、253换行；CSV输出100万码元，超限无部分结果。|
|EC26-04|P0|Vue独立工具页、首页及办公目录搜索、指南、可键盘操作、预览前12×12；实际文件下载，当前内存处理，编辑/方向/工作表/取消/离页使结果及读取版本失效，Blob URL撤销。正式noindex、广告/GA双停。|
|EC26-05|P0|类型、单元/组件、SSG、浏览器、生产候选完整性、HTTP及独立格式验证；准备本地正式dist及可上传归档。|

实现使用现有 JSZip 3.10.1、CRC32和严格CSV解析，没有新增依赖及锁修改。基于 [Microsoft Excel 规格与限额](https://support.microsoft.com/en-us/excel/excel-specifications-and-limits) 追加单元格限额，以UTF-16码元作为保守限制。生成工作簿将公式样文本保存为文本，CSV交付给其他电子表格软件时仍可能被解释为公式；工具提示按文本导入。当前支持普通.xlsx子集，旧版.xls、.xlsm、外部引用、宏、公式计算和高级工作簿样式超出本规格。

项目新增入口 `/office/excel-csv/`。32工具（办公18、开发14），40 HTML（含404），32指南，正式24索引URL（19工具）不变，13个工具不在索引白名单。

## 修改范围

- `src/utils/excelCsv.ts`：CSV到XLSX、受限OOXML解析、选表导出、XML与数值保真。
- `src/utils/docxValidation.ts`：既有 ZIP 校验器增加必需条目参数，保留 DOCX 默认规则，原DOCX回归通过。
- `src/views/pages/ExcelCsvPage.vue`：方向选择、文件读取、转换、选表、预览、下载与状态清除。
- 页面定义、路由、目录排序、工具图标/指南、布局分类、隐私页、敏感路径及广告排除同步；独立页面集合、构建数量及相关旧搜索断言更新。
- 新增 `tests/unit/excelCsv.test.ts` 与 `e2e/excel-csv.spec.ts`，同步现有路由/搜索/构建/隐私验收。
- 089规格/设计/任务、开发计划、路线图、架构决策、工具清单、进度及报告。

## 本地实际执行

|检查|结果|
|---|---|
|类型检查|初次JSZip内部流API缺少声明，复用既有DOCX受限类型适配修复；最终类型检查通过。|
|完整Vitest|563/563，79/79测试文件。含 CSV/XLSX 原文往返、共享字符串、稀疏行列、长数值、布尔、选表、公式、方向和容量；真实ZIP展开超限、危险路径、外部关系、DTD、损坏文件拒绝。|
|SSG|23/23，20/20文件，40 HTML。正式与预览各40 HTML，预览noindex且不含sitemap/robots。|
|浏览器功能|Chromium/WebKit真实 XLSX 下载及重新导入，再下载CSV逐字节比对；非法文件、迟到读取、选表与公式拒绝纳入完整回归。Firefox初次两项在浏览器启动阶段失败，无产品断言执行。|
|完整E2E|最终项目标准入口 `node scripts/e2e-run.mjs chromium webkit` 退出0，Chromium 401/401、WebKit 401/401，共802/802，无失败及重试。重建SSG、输入/输出文件摘要、端口释放均通过。|
|测试迁移库存|154项映射、原文件SHA、唯一owner、发现及负向验证通过。|
|生产候选探针|Chromium/WebKit读取实际正式候选文件，320px视口无横向溢出，XLSX及CSV真实下载，输入字面显示，页面无canonical且noindex，外部请求0，URL与存储不含输入，pagehide清除。|
|独立格式复核|用 Python 标准库 zipfile 与 ElementTree 分别检查两个浏览器实际 XLSX 下载的ZIP CRC与每个XML，6个单元格皆为文本，公式节点0，内容与预期吻合。|
|本地HTTP/SEO|独立40页集合、24索引URL、所有已知路由200、别名308、未知404；正式和预览均检查广告/GA双停、32指南、160条页脚链接。|
|发布|本地正式包构建后核验候选、归档、清单和dist字节，由负责人上传，未操作远端部署。|

[Vitest](evidence/089/vitest.log) · [SSG](evidence/089/ssg.log) · [浏览器初次日志](evidence/089/browser-initial.log) · [生产探针](evidence/089/production-probe.json) · [独立XLSX格式复核](evidence/089/independent-xlsx.json) · [本地HTTP](evidence/089/production-http.log)。

完整回归证据：[运行摘要](evidence/m106c3/runs/2026-12-26T12-11-25.220Z-8228/run.json) · [逐项结果](evidence/m106c3/runs/2026-12-26T12-11-25.220Z-8228/results.json) · [构建摘要](evidence/m106c3/runs/2026-12-26T12-11-25.220Z-8228/build-sha256.json) · [测试库存](evidence/089/inventory.log)。

## 未验证事项单独记录

|事项|状态及解除条件|
|---|---|
|Firefox|BLOCKED，继承025且本轮重试仍报 Could not find profile folder，浏览器无法初始化，需恢复本地Firefox后重跑。|
|桌面电子表格软件交互|NOT VERIFIED，当前实际输出经独立ZIP/XML及两种浏览器往返验证；未以桌面Microsoft Excel或Numbers打开人工签收。|
|特殊工作簿格式|规格范围外，包含.xls、.xlsm、宏、复杂公式及显示格式、加密等情形，按需求另评估。|
|真实设备及无障碍|继承021–025，iOS/Android、Safari实体键盘、读屏及人工操作待完成。|
|真实海外/用户/商业数据|继承024，账户报表、参与者等尚未取得。|
|正式托管、上传及真实回滚|负责人明确自行上传，本轮仅交付本地正式包。实际线上版本、HTTP/HTTPS、SEO、CSP、网络及回滚仍待验证。|

正式第三方广告/统计保持暂停。Vite已有扩展名兼容提醒不影响构建；未修改依赖。正式发布体验由负责人上传最终包后验证。

## 最终正式包及上传交付

本地最终 `npm run build` 退出0，候选 `toolhug-20261226122023398-8410822b`。站点共356文件，40 HTML、24索引URL及32指南。收据、清单、归档独立SHA核验、dist与site逐项字节比对、独立页面集合、本地HTTP、广告/GA双停和实际生产文件双浏览器探针均通过。独立ZIP/XML复核已基于最终生产下载重跑。

- 上传目录 `dist/`（约10 MiB）。
- 归档 `.ci/handoff/toolhug-20261226122023398-8410822b/toolhug-20261226122023398-8410822b-site.tar.gz`（约3.4 MiB），解压后直接将站点文件上传到现有网站根目录。
- 收据 SHA-256 `c602f13ff9600ee7f60b7fef18e77b2d7deb449d5f82f842f396258e7405f5cb`
- 清单 SHA-256 `6fd19a1f2e2f9a66f1e5ca12c9736a0278b9c3984999a956a3b2249a4229acf4`
- 归档 SHA-256 `c1d4474d4d7b22b4a0f9c08dc756a6d26fe6751552d05f227e5e267132469ed4`

[交接凭据](evidence/089/handoff.json)。此前025包仍保留。负责人自行上传；上传后的体验入口为 https://www.v7luck.com/office/excel-csv/，实际公开可访问性、线上版本和回滚目标待上传后验证。
