# Batch B（101）本地验收报告

## 范围与结论

依据负责人批准的 B1～B3 及 [规格](../specs/101-batch-b-workflow/spec.md)，本轮可执行的定向本地验收通过。35 个工具、43 个预览 HTML、38 个正式索引路径维持。正式发布配置仍暂停广告和访问统计。本轮仅生成本地预览，未新增依赖、未打包、未部署。

## 功能与操作验证

| 验收项 | 实际结果 |
| --- | --- |
| B101-01 PDF | 图片生成、合并、拆分、整理及压缩的 PDF 结果支持目标快捷入口；逐页拆分可单文件继续及批量合并。双引擎实测合并→拆分，以及拆分→合并→压缩→整理→再次拆分。已有同页优化回归通过。 |
| B101-01 表格 | Excel 输出 CSV 可继续查看、转换 JSON 或记录核对；CSV 查看可从筛选结果接力到 CSV/JSON、Markdown 或 Excel。双引擎测试核对前导零、匹配记录、表头和完整字符串，并验证 Excel→CSV→查看→筛选→Excel 输入。 |
| B101-01 文本 | OCR 和翻译结果均可继续文本整理、处理工作台、差异对比。实际英文 OCR 识别后接力文本整理，翻译使用原生 API 协议测试夹具分别接力至三个目标。 |
| B101-02 内存隐私 | 允许表限制源目标组合，60秒TTL、目标一次性消费、偏离/异常/离页释放；文件限额、文本100,000码元及对比/工作台1,000行限制。接力不进入URL、存储、剪贴板或网络。CSV接力测得同一文档，刷新清空。敏感组由26个工具增至28个（CSV/JSON、文本整理纳入），跨组仍整页隔离。 |
| B101-03 查找 | 首页全部及六场景覆盖35工具，支持关键词交集；全站快捷搜索支持 Cmd/Ctrl+K、上下键、Enter、Esc、焦点回还，窄屏图标。 |
| B101-04 移动与示例 | 375px 下实测35工具操作区顶部：Chromium 161.89～212.56px，WebKit 161.89～195.67px，均低于220px；无横向溢出。四项新增示例经双引擎实测，已输入内容不覆盖；另四个复用已具备的示例。翻译不支持及180秒超时增加明确替代路径，原文保留。 |

## 实际执行

| 命令或范围 | 结果 |
| --- | --- |
| npm run type-check | 通过 |
| npm run test:unit | 58文件 / 454项通过 |
| npm run test:components | 27文件 / 145项通过 |
| npm run test:ssg | 21文件 / 25项通过 |
| npm run test:inventory | 154项身份与映射通过；缺项及重复身份负向夹具拒绝 |
| npm run build:preview | 43 HTML 预渲染成功 |
| node scripts/check-adsense-readiness.mjs preview dist-ssg | 43 HTML、172页脚检查、35指南检查通过，广告脚本页为空，统计关闭 |
| 定向浏览器回归 | 双引擎40项通过（含既有工作流、翻译、办公效率、搜索及首批新增8项） |
| 最终 Batch B 复验 | 双引擎16项通过；追加连续PDF操作2项通过。与上组去重后，本轮定向50项。 |

首轮静态检查与预览构建并发造成6项读取旧/缺失文件失败，改在构建后串行重跑全部25项通过。首轮浏览器发现筛选测试错误地假设 CSV 关键词只匹配四个工具，实际五个均包含此词；改用 Markdown 精确验证交集。首轮375px操作区最长251.19px，压缩页眉高度、图标及说明行高后复测达到上述指标。Vite现存原生配置加载器未来兼容性提示仍出现，构建成功。

## 修改文件

- 规范与产品记录：docs/specs/101-batch-b-workflow/{spec,design,tasks}.md，docs/product/{requirements,progress}.md，docs/architecture/decisions.md。
- 跨工具：src/utils/toolTransfer.ts，src/components/tools/TransferActions.vue，src/router/index.ts，src/utils/{sensitivePages,analytics}.ts，config/adsense-readiness.json，scripts/check-adsense-readiness.mjs。
- 工具页面：src/views/pages/{ImagesToPdf,PdfMerge,PdfSplit,PdfOrganizer,PdfCompress,ExcelCsv,CsvViewer,CsvJson,RecordDiff,MarkdownTable,TextCleanup,TextWorkbench,TextDiff,ImageOcr,FileTranslation,RegexTester,UrlQuery,Privacy}Page.vue。
- 查找与布局：src/data/toolScenes.ts，src/views/HomeView.vue，src/components/layout/{SiteHeader,ToolQuickSearch,ToolPageLayout}.vue。
- 测试：tests/unit/toolTransfer.test.ts，e2e/batch-b-workflow.spec.ts，tests/release/path-isolation.test.mjs（敏感组计数适配）。

## 未验证事项

- 真实 iOS/Android、实体键盘及读屏人工操作，Firefox 本轮完整回归。
- 真实浏览器 Translator 模型安装、翻译质量及不同系统支持度。协议夹具只验证应用交互和接力。OCR接力实测为真实本地英文模型；其他语言模型已有独立历史验收。
- 本轮浏览器测试覆盖代表性的端到端接力及回归，未逐一穷举全部允许路由组合、真实超大文件、全部浏览器设备环境。正式环境、正式候选构建及广告统计外部账户均未执行。
- 商业 PV、跳出率和搜索表现需要真实用户数据，当前没有采集。

## 证据

[类型](evidence/101/type-check.log) · [单元](evidence/101/unit.log) · [组件](evidence/101/components.log) · [静态](evidence/101/ssg.log) · [库存](evidence/101/inventory.log) · [预览构建](evidence/101/build-preview.log) · [隐私](evidence/101/privacy.log) · [40项回归](evidence/101/browser-final.log) · [最终16项](evidence/101/browser-extra.log) · [追加PDF](evidence/101/browser-pdf.log) · [移动实测及浏览器诊断](evidence/101/browser-extra/results.json) · [正式dist摘要](evidence/101/dist-unchanged.json)。

正式 dist 381 文件摘要与既有095基线完全一致（fcc8d7894a3bae1d85a24f31dce61afdd87cc63730d40fef94af7eba3853bfb1）。体验地址 http://127.0.0.1:4186/，浏览器已打开，HTTP 200。
