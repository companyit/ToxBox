# PRODUCT-036（110）全站搜索与高频办公操作验收

验收日期 2026-12-29。依据[110规格](../specs/110-product-036-discovery-workflow/spec.md)，负责人要求搜索、日常办公一键处理、纯内存接力及中英文一致性。本轮使用既有35工具、3长尾预设、3英语页面与算法，不新增路由或依赖。

## 交付功能

| 范围 | 代码与行为 |
|---|---|
| 搜索 | 原搜索顺序保留，新增任务别名（如截图提取文字、PDF太大、名单去重），中文首页和快捷面板明确任务词可找到三种专属预设。英语三页启用同一个英文快捷面板，仅呈现真实存在的英语工具，支持快捷键、方向键、Enter、Escape、焦点恢复和查询超限提示。 |
| 一键办公 | 中英文CSV/JSON新增转换并下载，复用现有转换与UTF-8下载逻辑，只有成功结果允许下载，空CSV合法时保存零字节；错误、组合输入期间保护原文和旧操作。 |
| 中文接力 | CSV/JSON的JSON转CSV结果可直接传给CSV查看、Excel转换、Markdown表格，携带是否有表头。嵌套JSON预设使用同一流程。整理名单/文本的输出可继续文本工作台及文本差异，目标页待操作者确认。 |
| 英文一致性 | 英文CSV结果可主动作为反向输入并撤销，保留原输入和选项。英文CSV产生JSON后直接接力英文JSON格式化；英文JSON结果直接进入英文CSV转换，后者自动选JSON→CSV方向，用户确认后运行。英文按钮、错误、提示均本地化。 |

跨工具总线新增的所有目标仍为已隔离的敏感工具路由，使用原一次性TTL和正当导航检查；不传递到其它语言，刷新、普通导航离页清除。现有广告、统计和推荐配置继续关闭。

## 修改文件

- 规格与需求：[spec](../specs/110-product-036-discovery-workflow/spec.md) · [design](../specs/110-product-036-discovery-workflow/design.md) · [tasks](../specs/110-product-036-discovery-workflow/tasks.md)。同步需求、架构与进度。
- 搜索：`src/utils/toolSearch.ts`、`src/data/toolSearchDestinations.ts`、`src/views/HomeView.vue`、`src/components/layout/ToolQuickSearch.vue`、`SiteHeader.vue`。
- 一键和接力：`src/utils/toolTransfer.ts`、`src/components/tools/TransferActions.vue`、`src/views/pages/CsvJsonPage.vue`、`EnglishToolPage.vue`、`TextCleanupPage.vue`。
- 测试：`tests/unit/product036.test.ts`、`tests/components/csvJson.test.ts`、`e2e/product036.spec.ts`、`e2e/batch-c6-english.spec.ts`。

## 回归修复

新按钮出现后13个旧组件测试依赖按钮序号导致错点，改为按原按钮文本匹配并保留原有断言，全部153项通过。初轮双引擎定向92项中90通过、两项旧英语Download非精确标签匹配失败，改为精确查找独立下载按钮，首次输出和新流程断言均保留。最终回归记录另见下文。

## 验收结果

| 检查 | 结果 |
|---|---|
| 类型检查 | 通过 |
| 单元测试 | 479项通过（新增2项） |
| 组件测试 | 153项通过 |
| SSG | 29项通过 |
| 旧测试库存 | 154项身份及原摘要映射通过 |
| 本地预览构建 | 49份HTML成功，全部noindex且无正式canonical |
| 初轮修复后的扩大双引擎回归 | 130项通过，覆盖全35工具三尺寸/指南、200%字号、零广告元素、既有转换、办公快捷与跨工具工作流 |
| 最终搜索细化后的双引擎复验 | 40项通过，含12个新功能双引擎用例及既有B/C6/搜索回归 |
| 隐私、商业与图像资源预算 | 通过 |

最后一轮补充英语BigInt、JSON lint、spreadsheet等同义词以及中文场景筛选下的预设匹配（表格场景可找到前导零入口；避免PDF与前导零无关词误匹配）。重新构建并执行全部单元/组件/SSG、库存和40个相关浏览器用例，前轮130项覆盖的布局及既有算法保持不变。

实际浏览器验证中文一键转换的下载完整字节、合法空CSV零字节下载、错误不下载；CSV接力表头及长编号，文本名单输出不自动执行目标；英文下载、反向撤销、两英语工具接力、快捷键、超限及关闭清除，320px/200%字体无溢出。公共诊断器确定测试期间无外部请求、脚本报错或 hydration mismatch。图片资源预算复验通过；正式发布目录414文件与109包完全一致，归档 SHA256及依赖锁不变。

## 本地体验与未验证事项

本地服务 http://127.0.0.1:4186 已启动，实际确认两语言一键转换按钮并打开中文CSV/JSON工具。

- [中文CSV/JSON](http://127.0.0.1:4186/office/csv-json/)
- [英文CSV/JSON](http://127.0.0.1:4186/en/office/csv-json/)
- [首页任务搜索](http://127.0.0.1:4186/)
- [文本整理](http://127.0.0.1:4186/office/text-cleanup/)

Firefox沿用109本机profile启动阻塞，本轮未复跑；真实手机、人工读屏、实际表格软件粘贴及真实用户效率、正式环境与增长指标暂保留。未新增依赖、未正式打包、未部署。广告和统计继续关闭。

## 证据

[类型](evidence/110/type.log) · [单元](evidence/110/unit-final.log) · [组件](evidence/110/components-final.log) · [SSG](evidence/110/ssg-final.log) · [库存](evidence/110/inventory-final.log) · [预览构建](evidence/110/build-final.log) · [92项首轮](evidence/110/browser.log) · [130项扩大回归](evidence/110/browser-final.log) · [最终40项复验](evidence/110/browser-search-final.log) · [隐私](evidence/110/privacy-final.log) · [商业](evidence/110/commercial-final.log) · [图片资源](evidence/110/image-budget.json) · [正式产物及依赖锁](evidence/110/release-unchanged.json)。
