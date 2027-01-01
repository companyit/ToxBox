# PRODUCT-034 现有工具连续操作验收报告

日期：2026-12-27。负责人授权现有功能集成及交互简化，本轮仅本地预览，沿用浏览器本地数据处理和既有依赖。

## 实现与需求验收

|需求|结果和证据|
|---|---|
|IN34-01 P0 CSV/JSON结果往返|当前结果可直接切换反向输入。CSV表头来自已有转换结果，自动选择对象或二维数组；反向JSON使用严格解析、根路径及保留嵌套文本。原先的兼容模式、记录路径、路径作用范围、嵌套选项、输出模式及原文作为单次撤销快照。合成大整数9007199254740993及001均按字符串保留，结构和原类型损失明确提示；超过100,000码元仍保留原输入和当前结果。|
|IN34-02 P0 本地翻译反向接力|译文作为反向原文，同时切换语言方向并重新检查浏览器能力。用户再次明确点击开始翻译，撤销恢复原文与方向；原生接口输入验证、错误以及清理规则沿用既有实现。两种引擎原生协议夹具通过；本机Chrome两次模型准备未完成，临时配置复测180秒超时恢复且原文完整保留，实际反向模型结果暂未验证。|
|IN34-03 P1 OCR/DOCX直接整理|共用文字整理组件，用户选择清理每行首尾空白、删除空白行，按顺序处理，可复制和下载整理结果TXT、查看统计，原识别文字和文档正文独立保留。实际OCR英文夹具及实际DOCX合成文件下载字节通过；中英文OCR旧流程通过。|
|IN34-04 P0 生命周期与隐私|结果仅在页面内存中，改上游或整理参数即清除整理输出，离页/清空释放URL及撤销快照；复制失败手动选中；按需加载、原文件和算法限制沿用。双引擎40项移动端/字号布局检查通过，既有OCR存储/同源资源检查与预览隐私通过。|
|IN34-05 P0 本地验收|类型、单元/组件、静态预览构建、SSG、库存、资源预算、浏览器以及本地服务验证。完整回归972/972通过，标准构建及摘要检查通过。|

## 用户操作收益

CSV/JSON和文件翻译可从结果直接开始下一轮，省去手动选中、复制、替换输入和切换方向，自动清除不适用于当前输入的配置。已有原文通过一次撤销恢复。OCR和DOCX正文直接整理，省去下载/复制中间文本、切换文本工具和重新导入，保留原始提取结果及独立TXT下载。复杂排序、去重及替换仍可使用独立文本整理工具。清理每行首尾会移除行首尾制表符，内部制表符保留，界面已提示。

## 本地测试

|检查|实际结果|
|---|---|
|类型与构建|通过，标准预览构建生成43 HTML，图片资源体积预算通过。|
|单元/组件|588/588，84文件。|
|SSG|23/23，20文件。|
|库存|154项映射、唯一owner及负向夹具。|
|首轮定向|64项中62通过，两个DOCX统计断言的role查询未匹配，已修正为精确统计元素查询；最终以完整回归为准。|
|完整回归|Chromium 486/486、WebKit 486/486，共972/972，0失败、0跳过、0不稳定，10.2分钟。标准入口构建及测试退出0，源码/产物/测试/锁摘要一致，测试端口释放。|
|真实Chrome原生模型|实际浏览器159.0.8154.113报告模型可下载，两个独立测试配置均未在限时内取得译文。复测准确显示180秒超时，原文保留，0外部页面请求；模型反向结果未验证。|
|响应式|40/40：CSV/JSON、翻译、OCR、DOCX，320/375/768/1440及320px 200%字号，Chromium/WebKit。|
|隐私|43静态页、172页脚、35指南，广告/GA双停。OCR现有同源模型和存储检查延续。|
|实际Firefox|启动失败 Could not find profile folder，未运行其业务断言。|

[Vitest](evidence/098/vitest.log) · [SSG](evidence/098/ssg.log) · [库存](evidence/098/inventory.log) · [布局](evidence/098/layout.json) · [预览隐私](evidence/098/privacy.log) · [图片资源预算](evidence/098/image-resource-budget.json) · [Firefox](evidence/098/firefox.log)。

[首轮定向](evidence/098/browser-initial.log) · [完整回归摘要](evidence/m106c3/runs/2026-12-27T09-06-54.524Z-1668/run.json) · [测试结果](evidence/m106c3/runs/2026-12-27T09-06-54.524Z-1668/results.json) · [构建摘要](evidence/m106c3/runs/2026-12-27T09-06-54.524Z-1668/build-sha256.json) · [真实Chrome首次](evidence/098/native-translation.json) · [真实Chrome复核](evidence/098/native-retry.json)。

## 修改文件

- `src/views/pages/CsvJsonPage.vue`、`FileTranslationPage.vue`：反向输入与恢复，复用已有撤销组合式函数。
- `src/components/tools/ExtractedTextCleanup.vue`、`DocxTextResult.vue`、`src/views/pages/ImageOcrPage.vue`：按需加载的正文整理组件，复用文本整理及统计。
- `src/data/toolGuides.ts`：更新四工具操作指南。
- `e2e/operation-continuation.spec.ts`、`file-translation.spec.ts`、`image-ocr.spec.ts`：实际接力、原文保留、错误及下载验证。
- 098规范/设计/任务、产品需求、路线图、开发计划及架构决策。

## 交付及未验证事项

锁文件SHA与前一阶段一致；正式dist的381文件及26个既有归档摘要一致。无正式打包或线上部署，保留35工具、43 HTML、现有SEO策略。[依赖锁](evidence/098/dependency-lock.json) · [正式产物](evidence/098/release-unchanged.json)。

可执行应用本地自动化验收通过；真实Chrome原生模型在本轮两次限时内未准备完成，保留实际模型反向输出验收。Firefox启动问题、iPhone/Android真机、实体Safari键盘及读屏、真实系统剪贴板及独立文件软件、大规模真实文档与模型翻译质量、多设备浏览器策略和真实用户/商业及正式环境验收保留。真实翻译语言质量需后续在模型可用的设备复核。

[CSV与JSON](http://127.0.0.1:4186/office/csv-json/) · [文件翻译](http://127.0.0.1:4186/office/file-translation/) · [图片OCR](http://127.0.0.1:4186/office/image-ocr/) · [Word预览](http://127.0.0.1:4186/office/word-to-pdf/)。

[表格接力截图](evidence/098/csv-json.png) · [翻译接力截图](evidence/098/file-translation.png) · [OCR接力截图](evidence/098/image-ocr.png) · [Word接力截图](evidence/098/word-to-pdf.png)。
