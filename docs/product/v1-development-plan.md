# ToolHug V1.0 产品完善与上线准备计划

2026-12-24，负责人确认按计划推进。负责人已确认 PRODUCT-021（084）本地验收，真机与人工验收延期；负责人已确认 PRODUCT-022（085）本地验收，PRODUCT-023（086）本地验收已确认，现执行 PRODUCT-024（087）增长与商业化验证，后续阶段按验收结果与授权边界启动。四周为估算，依赖真实设备、参与者与正式环境，不作为承诺日期。当前 NO-GO。

基线 HEAD `e6539a7c509950233058afce7aa63adf573e7dd5`，含未提交 083 资源优化。30 工具、38 HTML；已有 525 Vitest、23 SSG、1170 三引擎记录，需绑定实际本轮检查。

|阶段|计划时间|优先级|任务与完成标准|
|---|---|---|---|
|021 产品质量与体验|第1周|P0|30工具逐项主流程、错误及清除；iPhone/Android 真机；Safari键盘与读屏；按证据修复交互；文件连续使用与资源回收；完整回归。见 [084](../specs/084-product-quality/tasks.md)。|
|022 隐私与发布准备|第2周|P0|022-01 第三方广告统计与同意风险决策、核验许可范围；022-02 缓存与敏感清除；022-03 真实环境 HTTPS/路由/404；022-04 SEO、24条 sitemap及 robots 实测；022-05 冻结候选和实际回滚演练。完成标准为适用发布门禁全部关闭，独立签发发布授权。见 [085 任务](../specs/085-privacy-release/tasks.md)。|
|023 核心产品及SEO|第3周|P1|JSON精确模式与大数据错误定位、CSV/JSON保真及预览、批量图片及PDF文件流程；按用户反馈补指南、词语和相关工具入口。逐项规格、测试和任务成功率验证，无精度或隐私回归。编号用于本计划，不替代历史规格 023。见 [086](../specs/086-core-product-seo/tasks.md)。|
|024 增长与商业验证|第4周|P1|JSON、CSV/JSON各至少5位真实参与者；五国搜索与竞品任务；独立评分达到019B门槛才形成投入建议；核验广告账户、合规、报表、实际成本。见 [087](../specs/087-growth-commercial-validation/tasks.md)。|
|后续候选|待评估|P2/P3|CSV查看筛选、Excel/CSV、PDF压缩；OCR和文件翻译。先验证需求，并审阅依赖和隐私边界。|

正式发布、远程操作、第三方脚本策略改变、新依赖、数据采集及英文独立页面按既有流程另行取得授权。参考 [质量门禁](../quality/gates.md)、[最终发布清单](final-launch-checklist.md)、[019B投资验证](019b-investment-decision.md)。

## PRODUCT-024（087）可执行验收完成

2026-12-25，五国公开场景、10竞品公开入口、15项内部演练、38+38页SEO和三种收入情景复核通过。两工具分别继续观察，评分12–92，真实市场报表、用户、竞品交互复测、真机及正式托管仍待验证；正式发布NO-GO、广告与GA双停。[详细验收](../verification/087-growth-commercial-validation.md)。

## PRODUCT-025（088）CSV 查看与筛选

2026-12-26，负责人确认024本地验收、外部事项保留，授权新增纯浏览器CSV工具，不新增依赖。优先级P0为解析、过滤、分页、状态清理、隐私与回归；P1为匹配全集导出。[规格与任务](../specs/088-csv-viewer/tasks.md)。

025可执行本地验收通过，549单元/组件、23 SSG、792双引擎完整E2E。Firefox本地环境启动阻塞和外部验收独立保留。正式发布NO-GO。[088验收](../verification/088-csv-viewer.md)。

## PRODUCT-026（089）Excel/CSV 转换
2026-12-26，负责人确认025可执行验收、外部事项保留，批准采用现有纯浏览器依赖实现Excel/CSV转换。验收后生成本地正式dist与归档，由负责人上传现有托管平台。见 [089规范](../specs/089-excel-csv/spec.md)。

026所有可执行本地验收通过，563单元/组件、23 SSG、802双引擎E2E；正式dist及归档交付，负责人自行上传。Firefox及外部验证保留。[详细报告](../verification/089-excel-csv.md)。

## PRODUCT-027（090）PDF 压缩
负责人确认026已经自行上传发布，批准纯浏览器PDF压缩，优先复用已有依赖；验收后本地正式包由负责人上传。无损结构优化为默认，JPEG图片压缩为明确可选有损模式；文件完整性、压缩效果和实际渲染质量单列验收。见 [090规范](../specs/090-pdf-compress/spec.md)。

027所有可执行本地验收通过，570单元/组件、23 SSG、814双引擎E2E及真实合成文档压缩质量和完整性。正式dist及归档交付，负责人自行上传；Firefox及外部验收保留。[090报告](../verification/090-pdf-compress.md)。

## PRODUCT-028（091）图片文字识别 OCR
负责人确认027已发布并明确批准本地OCR及必要依赖与模型资源，采用Tesseract.js 7.0.0、LSTM同源WASM和英文/简体中文模型。真实OCR、隐私与资源完整性为P0；验收后本地正式dist由负责人自行上传。见 [091规范](../specs/091-image-ocr/spec.md)。

028所有可执行本地验收通过，575单元/组件、23 SSG、826双引擎E2E及真实本地OCR。正式dist及归档交付，负责人自行上传；Firefox及外部验证保留。[091报告](../verification/091-image-ocr.md)。

## PRODUCT-029（092）全站体验与性能优化
负责人批准移动端、OCR体验、按需加载、搜索发现及文件稳定性优化，复用现有依赖。保持34工具、42HTML、24正式索引URL，验收后生成本地正式dist供负责人上传。见 [092规范](../specs/092-experience-performance/spec.md)。

029全部可执行本地验收通过，578单元/组件、23 SSG、834双引擎E2E、6正式入口；Excel页面入口JS减少94.4%。正式dist及归档交付，负责人自行上传。Firefox及外部验证独立保留。[092详细报告](../verification/092-experience-performance.md)。

## PRODUCT-030（093）全站交互一致性与操作体验优化

负责人批准参考站实查、34工具逐项操作审阅、交互保护、统一反馈与相关工具发现。保持纯浏览器本地处理及现有依赖，正式包由负责人上传。[093规范](../specs/093-interaction-consistency/spec.md) · [流程审阅](../specs/093-interaction-consistency/flow-audit.md)。

030全部可执行本地验收通过，578单元/组件、23 SSG、840双引擎E2E、68项生产导航大字号探针、6正式发布入口通过。34工具、102相关链接及隐私边界核验完成，正式dist及归档交付，负责人自行上传。Firefox及外部事项保留。[093详细报告](../verification/093-interaction-consistency.md)。

## PRODUCT-031（094）浏览器本地文件翻译

负责人确认030已发布并批准恢复历史046文件翻译候选，采用原生浏览器Translator API、浏览器按需语言模型下载、无新增npm依赖或后台上传。依据最初用户需求提供UTF-8纯文本文件中英互译；兼容性及实际质量按证据验证。见 [094规格](../specs/094-file-translation/spec.md)。正式本地包供负责人自行上传。

031全部可执行本地验收通过，584单元/组件、23 SSG、854双引擎E2E、6正式入口、6正式SEO，真实本机Chrome中英文件翻译、下载及隐私验证通过。35工具、43HTML、24索引URL；正式dist及归档由负责人自行上传。[094详细报告](../verification/094-file-translation.md)。Firefox及外部事项独立保留。

## PRODUCT-032（095）功能简化与集成优化
负责人批准持续开发、小步迭代、集中大版本发布。本轮整合表格筛选与Excel输出、双向编码/转换接力、文本整理与统计，保留独立入口与无上传边界。完成本地验收后启动预览，供负责人直接体验；不进行正式打包。[095规格](../specs/095-workflow-integration/spec.md)。

032全部可执行本地验收通过，586单元/组件、23 SSG、866双引擎E2E、60项布局断言。CSV直接导出Excel、双向转换接力及文本统计复用完成；35工具、43HTML、24索引URL，正式dist及旧归档未改变。本地预览已启动并打开，待负责人体验。[095详细报告](../verification/095-workflow-integration.md)。

## PRODUCT-033（096）文件工作流整合

图片批量转换及裁剪结果直接生成PDF，PDF结果继续无损压缩，DOCX预览后提取正文；现有入口及文件限制延续。按[096规范](../specs/096-document-workflow-integration/spec.md)验收，提供本地体验。

033全部可执行本地验收通过，七工具接力、588单元/组件、23 SSG、874双引擎E2E、80项布局、26项恢复/隐私，35工具及43HTML。正式dist及既有归档保持，本地预览供负责人体验。Firefox及外部未验证事项保留。[096详细报告](../verification/096-document-workflow-integration.md)。

## PRODUCT-034（098）连续操作简化

CSV/JSON往返、原生文件翻译反向接力以及OCR/DOCX正文就地整理，减少复制、重新导入和页面切换。[098规范](../specs/098-operation-continuation/spec.md)。本轮仅本地预览。

034完成CSV/JSON及翻译反向接力、OCR及DOCX正文就地整理，588单元/组件、23 SSG、972双引擎E2E、40项布局通过。真实Chrome模型准备两次超时，原文保留；真实模型反向输出、Firefox及外部验收独立保留。本轮仅本地预览。[098验收报告](../verification/098-operation-continuation.md)。

## PRODUCT-035（099）日常办公一键效率

普通职工高频入口、名单与空白快速整理、筛选表格复制、Excel/CSV转换并下载，保留细粒度操作。[099规范](../specs/099-office-efficiency/spec.md)。本轮本地预览。

035完成常用办公入口、名单及空白一键整理、筛选表格复制和Excel/CSV一键转换下载；591单元/组件、23 SSG、982双引擎E2E、48项布局全部通过。正式dist保留，本地预览；外部未验证事项独立记录。[099验收报告](../verification/099-office-efficiency.md)。
