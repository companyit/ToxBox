# 078 JSON Formatter 树形查看与字段搜索验证

2026-12-24。checkpoint/product-011-json-guide，HEAD 8a139cbcb32bbd0c3230812179678287a38d58cd，工作区包含先前 076、077 与研究/验收原文档。本轮按负责人明确授权实施 [078 规格](../specs/078-json-tree-search/spec.md)。

## 实现与对应证据

- JT1 [树形模型](../../src/utils/jsonTree.ts) 复用精确读取器；支持根及基本值、空容器、数值原始写法、字段原顺序，拒绝重复键、非法 Unicode、超深/超预算输入。原生模式转换契约不变。树形错误不阻断或撤销已有转换结果。
- JT2 [树形面板](../../src/components/tools/JsonTreeViewer.vue) 具有独立展折、全部展折、最多 100 可见节点/页以及明确层级。302 节点实际浏览器测试最多挂载 100 行。
- JT3 字段名区分大小写、字面子串匹配，自动展开匹配祖先并分页，支持首处、上一处、下一处。按内部数字 ID 聚焦及滚动，不把字段值写入选择器或地址。组合输入与查询变化使过期定位失效。
- JT4 JSON Pointer 从父链按需生成。真实双引擎验证 /a~1~0/needle、/arr/0/needle 和根空字符串复制（剪贴板替身），单元测试含空字段、特殊键和数组。复制失败选择路径文本，切换选择和卸载使迟到复制反馈失效。
- JT5 [Formatter](../../src/views/JsonFormatterView.vue) 现有失效函数关闭树，原转换/文件导入/下载/草稿保护路径继续通过；主动打开树不重算或改写原输出。关闭面板回焦原入口。
- JT6 [模块](../../tests/unit/jsonTree.test.ts)、[组件](../../tests/components/jsonTree.test.ts) 和 [E2E](../../e2e/json-tree.spec.ts) 测试。本轮无新依赖或统计事件。树搜索不做应用持久化或外发，正式第三方脚本读取同文档及真实属性事件仍属 071 既有门禁。

## 实际验证

|检查|状态|证据|
|---|---|---|
|类型及预览构建|PASS|npm run build:preview，38 HTML；新增迟到复制测试后再次 npm run type-check 通过|
|单元与组件|PASS|npm run test:vitest，76 文件、528 项，比 077 新增 6 项|
|SSG|PASS|npm run test:ssg，20 文件、23 项|
|历史身份审计|PASS|npm run test:inventory，154 项映射及负例通过|
|Chromium E2E|PASS|22 项，含 078 新增 5 项|
|WebKit E2E|PASS|22 项，同范围|
|Firefox E2E|BLOCKED|22 项均未进入页面测试，启动时报 Could not find profile folder；与 076/077 环境阻塞一致|
|真实设备及辅助技术|BLOCKED|075 实体键盘、VoiceOver、iPhone 仍未实测；WebKit 默认 Tab 的历史限制保留|

真实 Chromium/WebKit 在 320、375、768、1440 宽度分别检查展开、字面匹配、下一处、自动祖先展开、键盘 Enter、焦点、路径复制及页面横向溢出；大树使用文件导入取得 302 个节点，验证分页、自动跳到第 2 页、转换结果和下载入口保持可用、重新格式化关闭树。真实文件下载字节仍由 077 用例回归验证。剪贴板使用合成替身，未操作真实系统剪贴板；实际读屏及系统保存仍待人工验收。

Node 24.21.0，使用本次预览产物及原 Playwright 配置运行 json-tree、json-formatter-file、json-formatter-exact、json-guide、conversion-diagnostics、tool-page-layout 六份 E2E，合计 66 项、44 通过、22 浏览器启动失败。未运行全量 E2E。预览请求经过公共夹具的外部请求监测与拦截。076 真实缓存命中未在本次独立探针重测，组件已核对缓存离页关闭树、返回保留原文；历史真实缓存证据继续保留。

本机临时证据摘要：

- /tmp/tox078-e2e/results.json · SHA-256 dda902e0d1a547248eed333a5e08e14acaece88f80603364eaf84f21d3da1a9c
- /tmp/tox078-vitest-final.log · SHA-256 21f57117f3c7a00fd447e81291413060cdbb3d76b9677df39291f8765bea1eb6
- /tmp/tox078-ssg.log · SHA-256 9c0a480829b9f8930cb0e6a84d5abc42cce30f8b223b8714fd93e13c4611eb22

## 结论

本地 078 实现完成，Chromium 与 WebKit 定向验收通过，Firefox 与真实设备仍有明确阻塞。未新增工具、路由、第三方权限、正式构建、Git 提交或部署，发布维持 NO-GO。
