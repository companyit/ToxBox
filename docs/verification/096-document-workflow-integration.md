# PRODUCT-033 图片、PDF及文档处理集成验收报告

验收日期：2026-12-27。范围由负责人确认，沿用既有依赖、35个工具、43个静态页面及本地处理边界。仅本地预览，正式发布留待大版本。

## 需求和实际功能

|需求|实际实现|可执行证据|
|---|---|---|
|IN33-01 P0 图片接力|批量图片转换、尺寸裁剪的JPG/PNG结果可直接生成A4 PDF，选方向/边距、一图一页，保留图片与ZIP下载；WebP输出提示改用JPG/PNG。|真实Worker下载并重读PDF；两种引擎对红、绿两页底层图像RGB解码确认顺序；横向A4及设置失效通过。|
|IN33-02 P0 PDF接力|PDF合并、整理、单份拆分、图片转PDF以及图片结果接力生成的PDF可直接无损压缩。使用既有压缩校验、20 MiB/100页限额；提供原文件与优化文件。|真实多页PDF重读、页数、页序、尺寸、旋转通过；102页合并结果禁止无损接力；无收益时两引擎588字节逐字节相等。|
|IN33-03 P1 DOCX提取|安全简版预览中直接查看/复制/下载UTF-8正文TXT，保留段落、列表、表格分隔及内联文本，省略图片。打印功能保留。|真实DOCX合成夹具、中文第70段、标题、制表符及下载字节核验；复制请求与失败手动选中通过。|
|IN33-04 P0 稳定性、隐私与一致性|三个共用接力组件按需加载，统一动作区、主要按钮、44px控件及状态反馈；文件仅驻留当前页内存。任务取消、超时、异常、版本失效、URL回收。|80项双引擎布局，26项恢复/隐私探针，新流程及旧流程回归。|
|IN33-05 P0 本地验收|本地预览构建、类型、Vitest、SSG、库存、资源预算、隐私、全站浏览器回归及体验服务。|标准完整回归874/874通过，预览及摘要检查通过。|

## 操作流程收益

- 批量转换/裁剪后生成PDF，减少一次中间图片下载、一次切换工具、一次重复文件选择；生成PDF后可继续优化。
- PDF整理、合并、单份拆分后优化，减少一次中间PDF下载、一次切换压缩工具、一次重复选择文件；用户可立即下载原结果或压缩结果。
- DOCX转换后可直接提取可复制文字，避免重新打开文件取出正文。系统打印仍用于生成简版PDF。
- 各工具入口保持可独立使用，单份结果明确接力；逐页拆分仍逐项下载。没有跨路由自动传递用户文件。

## 修复和复测

1. 共用组件静态导入使图片校验资源超过32 KiB预算。改用按需组件加载，最终共用图片校验资源1391字节，裁剪Worker 6727字节，转换Worker 103667字节；全部低于原预算且无pdf-lib模块进入图片校验资源。
2. 初次布局80项中78项通过，PDF整理320px、200%字号时范围输入区在两引擎均溢出。为网格使用可收缩列、输入宽度约束；复测80/80。随后统一接力控件样式、字号、按钮及状态反馈，最终80/80且可操作控件高度至少44px。
3. 首轮完整回归在布局修复时主动结束，第二轮在样式调整时停止，最终以最近一轮标准完整回归为准。

[资源预算](evidence/096/image-resource-budget.json) · [初次布局](evidence/096/layout-probe.json) · [最终布局](evidence/096/layout-final.json) · [内容顺序及WebP](evidence/096/image-order.log) · [异常恢复与隐私](evidence/096/recovery-privacy.json)。

## 本地验证矩阵

|检查|结果|
|---|---|
|类型检查|通过，最终标准预览构建再次检查。|
|Vitest单元/组件|588/588，84文件，新增正文提取覆盖。|
|SSG|23/23，20文件，实际生成43 HTML。|
|库存|154项映射、唯一owner、原文件完整性、负向夹具通过。|
|初次定向|Chromium/WebKit 6/6通过；Firefox 3项均在浏览器启动阶段失败。|
|七工具定向|Chromium/WebKit 8/8，真实生成、下载、几何、状态失效及正文内容。|
|布局|80/80，320/375/768/1440及320px 200%字号，两引擎八个接力结果区。|
|恢复/隐私|26/26，包括取消后焦点恢复、Worker终止、迟到响应、错误保留原文件、超限、pagehide回收、无收益原字节、复制回退及同源GET/Blob网络。|
|预览隐私|43 HTML、172页脚、35指南，广告和GA暂停。|
|完整浏览器回归|Chromium 437/437、WebKit 437/437，共874/874，0失败、0跳过、0不稳定，9.7分钟，构建/test退出0，源代码、测试、锁文件和预览摘要一致，端口释放。|

[类型](evidence/096/type.log) · [Vitest](evidence/096/vitest.log) · [SSG](evidence/096/ssg.log) · [库存](evidence/096/inventory.log) · [首轮定向](evidence/096/browser-initial.log) · [七工具定向](evidence/096/browser-target.log) · [预览隐私](evidence/096/preview-privacy.log)。

[完整回归摘要](evidence/m106c3/runs/2026-12-27T07-26-48.235Z-21609/run.json) · [逐项结果](evidence/m106c3/runs/2026-12-27T07-26-48.235Z-21609/results.json) · [构建摘要](evidence/m106c3/runs/2026-12-27T07-26-48.235Z-21609/build-sha256.json)。

## 修改范围

- 三个共用接力组件：`ImageResultPdf.vue`、`PdfResultCompress.vue`、`DocxTextResult.vue`。
- 七个工具页：`ImageConvertPage.vue`、`ImageCropPage.vue`、`PdfMergePage.vue`、`PdfOrganizerPage.vue`、`PdfSplitPage.vue`、`ImagesToPdfPage.vue`、`WordToPdfPage.vue`。
- `src/utils/docxPreview.ts`：从净化节点提取正文；`src/assets/main.css`：接力操作界面；`src/data/toolGuides.ts`：实际操作指南。
- `tests/unit/docxText.test.ts`、`e2e/document-workflow-integration.spec.ts`：合成文档及真实流程回归。
- 096规范、设计、任务清单，产品需求、开发计划、路线图及架构决策。

## 验收结论

IN33-01～05全部可执行本地验收通过，负责人可进行体验验收。正式dist的381个文件摘要、26个既有handoff目录与上一阶段一致；锁文件摘要保持一致。仅生成dist-ssg本地预览。 [正式产物证据](evidence/096/release-unchanged.json) · [依赖锁证据](evidence/096/dependency-lock.json)。

## 未验证事项

- Firefox：启动提示 Could not find profile folder，未进入三项定向业务断言。
- 真机及人工：iPhone/Android、实体Safari键盘、读屏，系统剪贴板实际粘贴、操作系统打印另存、独立阅读器及更广泛真实文件样本待验证。剪贴板回退已在浏览器注入方式通过。
- 外部：真实用户任务成功率、线上托管行为、市场和商业数据、正式环境与发布验收保留。
- 文件范围：继续使用现有图片及PDF处理限制；逐页多文件压缩和复杂Word原版式重排不在本轮批准范围。

## 本地体验

[图片转换](http://127.0.0.1:4186/office/image-convert/) · [图片裁剪](http://127.0.0.1:4186/office/image-crop/) · [PDF合并](http://127.0.0.1:4186/office/pdf-merge/) · [PDF整理](http://127.0.0.1:4186/office/pdf-organizer/) · [PDF拆分](http://127.0.0.1:4186/office/pdf-split/) · [图片转PDF](http://127.0.0.1:4186/office/images-to-pdf/) · [Word预览](http://127.0.0.1:4186/office/word-to-pdf/)。

[图片接力界面](evidence/096/image-generated-pdf.png) · [PDF合并界面](evidence/096/pdf-merge.png) · [DOCX界面](evidence/096/word-to-pdf.png)。

体验服务沿用上一阶段的本机回环监听，重新请求图片转换页面返回HTTP 200，核对最新流程指南和noindex标记。已向Codex浏览器面板提交打开请求（返回queued），本机浏览器打开命令退出0。
