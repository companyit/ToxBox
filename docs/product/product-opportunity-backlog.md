# Toolbox 产品机会积压清单

## TASK-PRODUCT-011 · JSON 页内指南

P0 仅试点 JSON Formatter。保留独立离页清除及默认 WebKit 键盘策略的验收缺口。后续需在真机区分系统设置、辅助技术及产品行为。跨文档草稿恢复涉及隐私承诺变更，未经单独批准不得实施或推广到其他工具。 见 [074 验证](../verification/074-json-guide-interaction.md)。

审查日期 2026-12-19。实际代码基线为 `59e20a479e3fecd3f7fe1ee82e068923f924cbf5`，与战略 V1.0 一致。开始时已有 `docs/product/roadmap.md` 的修改和未跟踪的 `docs/product/strategy-roadmap.md`，本次保留两项既有改动。

这是研究排序，交付后的下一步由负责人审核。30 个现有工具与功能边界见[工具清单](tool-inventory.md)，市场采样、评分刻度和现有工具优化见[产品矩阵审查](product-matrix-review.md)。已完成源码重复核对和英文竞品页面抽样。各方向的用户访谈、使用频率、Google 地区搜索量、可触达自然流量、转化及广告收益仍待验证。已有方案和下文最小范围均属于规划，开发单独授权。

每个候选先用 2–3 个合成任务对照现有工具和竞品，再用目标用户带来的真实任务核对频率、旧流程和交付物。记录目标国家、设备、搜索词、页面类型和实际采样时间，获取可信关键词数据（若可用），以及当前中文站点与英文需求的适配证据。变现仅研究获批内容入口能否自然承接流量及预计维护支出，等有独立授权的观测数据再评分。现有用户不提供原文、密码或私密文件给在线竞品。

分值按战略权重列出。搜索需求（30）及商业变现（15）在以下全部项目均待研究。用户价值、开发成本、维护成本是桌面审查的暂估区间，成本低者分高。正式总分暂缺。满分制分级为 ≥80 优先研究、65–79 候选、<65 暂缓，以下队列顺序基于任务差异和验证成本，不提前套用总分阈值。

| 研究顺序 | 候选与建议形态 | 用户价值 /25，开发成本 /15，维护成本 /15 | 关键补证 |
| --- | --- | --- | --- |
| 1 | 本地 CSV 查看与筛选，优先研究独立入口 | 14–22，7–11，6–10 | 实际 CSV 文件和筛选任务 |
| 2 | 文件校验值核对，把计算和比对合成一项候选 | 13–21，8–12，6–10 | 参考校验值来源与文件大小 |
| 3 | PDF 文档属性查看，评估独立的只读入口 | 10–18，7–11，5–9 | 需要展示的属性和文档范围 |
| 4 | 工作日加减和间隔，先评估日期工具模式 | 12–20，6–10，4–8 | 周末与节假日口径 |
| 5 | 行筛选与文本提取，优先评估现有工具扩展 | 10–18，8–12，7–11 | 筛选后输出的使用频率 |
| 6 | IPv4 特殊用途地址识别，优先评估网段工具模式 | 9–17，8–12，5–9 | 地址分类的重复查询场景 |
| 7 | 固定费率电费估算，候选 | 10–18，9–13，6–10 | 用户输入费率的可行性 |
| 8 | 单位换算，暂缓 | 9–17，8–12，6–10 | 具体单位场景与替代成本 |

## 1. 本地 CSV 查看与筛选

用户是导出运营报表、日志或名单的办公和数据人员。任务是快速看表头、找到匹配行和保留前导零。已有 CSV/JSON 互转、Markdown 预览和按键比较，但缺少针对单个文件只读查看、列选择和筛选的工作流。建议先验证 UTF-8、明确分隔符、分页与字面筛选，输出以复制可见记录为候选。关键词 `CSV viewer online`、`open CSV in browser`。公开竞品描述直接浏览 CSV，部分提供编辑与搜索。[CSV Viewer](https://tools.maxhogan.dev/csv-viewer/)、[thetoolproject CSV Viewer](https://thetoolproject.com/csv-viewer/)

用户价值来自无需转换即可得到表格答案。已有解析逻辑可供评估复用，分页、引号、混合换行、编码和移动端仍需开发与回归。维护重点是兼容导出方言与内存上限。若用户只需要样本转 JSON，或核心需求是超大文件而浏览器预算无法满足，暂不独立开发。搜索规模和内容页商业触达待验证。

## 2. 文件校验值核对

用户是下载软件包、交接归档文件的技术或办公人员。任务是核对已获得的校验值和本地文件是否一致。当前文件对比仅比较两份文本；计算校验值与按期望值核对归入同一候选。[049 历史规格](../specs/049-file-hash/spec.md)保留为提案，当时决定暂不推进。关键词 `verify file checksum`、`SHA-256 checksum checker`。竞品页面展示校验值核对意图，部分列多个算法。[Bentools File Checksum](https://www.bentools.net/encode/file-checksum/)、[Vanborn File Checksum Verifier](https://vanbornlabs.com/tools/file-checksum-verifier/)

价值是减少手工核对及误复制，可先研究本地单文件、期望值与明确的结果反馈。开发和维护成本取决于受支持文件大小、读入资源、进度和取消。需确认用户能从可信渠道得到参考值、比较动作经常发生且真正需要网页流程。搜索需求和合规内容入口价值仍待验证。

## 3. PDF 文档属性查看

用户想确认共享文件的作者、标题和页数。现有工具内部检查页面并用于导出，缺少面向用户的文档属性报告。首轮研究只读打开、基本字段显示、缺字段提示和复制。关键词 `PDF metadata viewer`、`check PDF properties online`。竞品展示读取 PDF 文档属性，部分产品检查 XMP 等额外元数据。[Multimedia Tools PDF Info](https://multimedia.tools/pdf/info)、[Essex PDF Metadata Viewer](https://essexsoftware.com/pdf-metadata-viewer/)

用户价值集中在分享前核对和归档。读取链路可供评估复用，损坏和加密文档、属性缺失及不同元数据来源增加维护。观察用户是否只需在现有 PDF 工具中看到文件概况，或必须独立完成查看任务；先调研最小字段，不纳入编辑、清理或完整隐私扫描承诺。变现仅研究说明内容，搜索规模待验证。

## 4. 工作日加减与间隔

用户是排班、交期和计划人员。现有公历日期工具只算自然日。先研究周末定义与首末日口径，节假日版本需明确地区、年度规则及持续来源。关键词 `business days calculator`、`add working days to date`。竞品有工作日计算及假期规则说明。[timeanddate 工作日计算](https://www.timeanddate.com/date/workdays.html)、[计数说明](https://www.timeanddate.com/date/workdays-help.html)

价值是交付日期估算，开发成本随地区和自定义例外增加，维护难点是假日数据和规则复核。通过有跨周/假期的订单或计划任务确认用户是否接受仅跳周末的版本。法律或合同期限需由用户按适用规则另外核对。地区搜索量、回访和内容页触达待研究。

## 5. 行筛选与文本提取

用户是要从长文本保留或移除特定行的办公人员和运维。已有字面替换和正则匹配展示，缺少把高频筛选直接变成可复制全文的专用任务。先研究按字面条件批量保留/排除行，正则仅在需求得到确认后评估。关键词 `filter text lines`、`extract matching lines`。竞品有粘贴过滤及按模式提取的独立工具。[Online Text Tools](https://onlinetexttools.com/filter-text)、[Browserling Regex Extract](https://www.browserling.com/tools/regex-extract-matches)

用户价值由节省逐行复制衡量。开发可从已有行处理模型评估，维护要考虑大小写、空行、换行和匹配预算。若现有工具添加一个操作已足够，应优先共用入口。关键词规模和可增加的内容访问待验证。

## 6. IPv4 特殊用途地址识别

用户是核对配置中的地址用途和内部地址范围的网络及运维人员。现有 IPv4 工具负责掩码、包含关系、范围和合并，没有用注册表解释地址用途的入口。首版研究单地址、离线、只读分类，返回依据、匹配网段和数据日期。关键词 `IPv4 private address checker`、`special purpose IPv4 address lookup`。直接工具需求证据弱，当前权威替代是手工查询 IANA 注册表，现有对照为通用子网计算器。[IANA 注册表](https://www.iana.org/assignments/iana-ipv4-special-registry)、[Subnet Calculator](https://www.subnet-calculator.com/)

价值是减少手查资料，开发可复用 IPv4 解析规则，维护受注册表版本和重叠网段优先级影响。先采集实际查询场景与重复频率。确认能否解释“特殊用途”和“可达性”的区别；不由静态分类推断实际网络连通。若缺少独立搜索需求，保持现有页的辅助模式；广告潜力待研究。

## 7. 固定费率电费估算

用户是希望评估设备用电开支的普通用户。当前没有日电量或电费工具。研究功率、使用小时和用户填写的单价，输出日/月估算及算式。关键词 `electricity cost calculator`、`watts to kWh cost`。竞品提供功率到耗电量及费用计算流程。[Calculator.net 电费计算](https://www.calculator.net/electricity-calculator.html)、[Digital Calculators kWh](https://digitalcalculators.net/kwh-calculator/)

价值是给预算一个快速可核对估计。开发成本主要在小数、单位和输入校验，维护重点是币种、费率口径与边界说明。地区阶梯价和分时费率会增加数据维护，先验证用户能否提供单价且固定费率情形足够。流量与广告机会待验证。

## 8. 单位换算

用户是偶发换算长度、重量、体积或温度的普通用户。现有日期计算和开发者时间戳不是物理单位换算。先找具体交付场景，如配方或工程说明中的常用换算，仅在样本支持时选择一个维度。关键词 `unit converter`、`metric to imperial converter`。竞品覆盖大量单位和专用计算入口。[UnitConverters](https://www.unitconverters.net/)、[Convertworld](https://www.convertworld.com/en/)

基础换算的使用价值清楚，但成熟替代多，暂无选择 Toolbox 的证据。开发成本取决于换算量，长期需维护单位定义、舍入、地区名称和跨类别边界。以具体场景或语言需求证据作为恢复研究的条件。泛词竞争和变现数据均待验证。

本批排除独立 JSON 校验、CIDR/范围转换、常规文本逐行对比、现有 CSV/JSON 互转及公历日期加减的重复建设。优先交给负责人审阅 CSV 查看与文件校验两项研究，后续按获得的任务证据调整顺序。

## 2026-12-19 · TASK-PRODUCT-002 研究状态

以原有代码 HEAD `59e20a479e3fecd3f7fe1ee82e068923f924cbf5` 核对六项实际能力及英文竞品。历史排序保留。本轮已完成关键词和公开竞品证据核对，未取得 Keyword Planner 五国月搜索量与广告竞争，亦无实际 RPM、真机对照测试或代表性访谈。投资排序为另行审阅的建议。[专项证据](product-opportunity-validation.md)、[投资排序](product-investment-priority.md)

| 方向 | 本轮补充证据与状态 |
| --- | --- |
| CSV／JSON 互转 | 现有精度、路径和 UTF-8 导出可核对。带文件输入和方言识别的免费竞品已出现；优先验证编号与嵌套字段。 |
| JSON 格式化 | 原文模式和默认模式边界已核对，错误类别没有行列输出。免费工作台已具格式化、校验与本地能力；优先验证精度及诊断差异。 |
| 文本整理 | 工作台复用整理算法。公开社区记录 PDF 复制的折行和缺空格，免费产品可做专门处理；共用入口及差异预览待用户任务验证。 |
| 批量图片转换 | 现有 JPG/PNG/WebP、小批量 ZIP 流程已核对。免费本地已覆盖部分 HEIC/AVIF、ZIP 和元数据；优先核对命名和交付。 |
| CSV 本地查看与筛选 | rows.page、Utilgem、ViewCSV 已有本地及筛选能力，部分竞品覆盖编码和保真。转为有条件新方向，须验证解析诊断、来源行号及交付工作流。 |
| 文件校验值核对 | 049 只覆盖单文件 SHA-2 和手工参考值比较。竞品已有本地校验与清单能力，真实文件大小、GNU/BSD 需求和替代成本待补；维持暂缓。 |

## 2026-12-19 · TASK-PRODUCT-003 研究状态

在既有 HEAD `59e20a479e3fecd3f7fe1ee82e068923f924cbf5` 完成 CSV／JSON 与 JSON Formatter 的合成样本实测。六份现有测试文件共 93 项通过，核心夹具 36 项断言通过，Chromium 实际读取五份下载并逐字节核对。既有历史队列保留。[验证与竞品对照](differentiation-validation.md)、[最小投资提案](next-product-investment-proposal.md)

- CSV／JSON：C1 的前导零并非独家；T1/T2 的 JSON 数值原文和点路径处理在本轮对照中有优势。类型、缺失字段、换行和部分表头不能无损回读，优先补清楚并暴露已有 CSV 检测坐标。
- JSON Formatter：原文模式保留词元，重复键拒绝可防覆盖。JSON Prism 也保留词元，且与 JSONLint 一样提供位置。建议优先处理模式风险选择和诊断，暂缓大文件与自动修复。
- Toolbit 的公开入口本轮无法使用，保留声明级证据，未补测其转换行为。未取得竞品容量基准和真实用户需求数据。

## 2026-12-19 · TASK-PRODUCT-004 规格状态

在既有 HEAD `59e20a479e3fecd3f7fe1ee82e068923f924cbf5` 完成文档设计，历史证据继续保留。原生默认模式、精确模式的拒绝边界及两方向转换规则均按现行契约设计。

- P0 已形成模式选择、风险触发、结果失效及 CSV／JSON 保真说明的审阅稿。[JMP 规格](../specs/066-json-mode-protection/spec.md)、[设计](../specs/066-json-mode-protection/design.md)、[任务](../specs/066-json-mode-protection/tasks.md)
- P1 已形成 UTF-16 坐标、可信检测点、错误定位和恢复的统一审阅稿。[CED 规格](../specs/067-conversion-error-diagnostics/spec.md)、[设计](../specs/067-conversion-error-diagnostics/design.md)、[任务](../specs/067-conversion-error-diagnostics/tasks.md)
- P2 和其他候选的历史状态保留。后续实现及测试待负责人审阅与授权。[投资提案补充](next-product-investment-proposal.md)

## 2026-12-20 · TASK-PRODUCT-005 实施状态

P0 两批均完成定向验收，已实施模式选择、数值阻断后的切换入口、负零结果提示及 CSV／JSON 的方向和结果说明。已按原始样本对照转换契约及下载字节。历史 053/054 保留，本轮规范迁至 066/067。等待负责人验收，067 错误定位继续待独立授权。BOOTSTRAP-010、046 和 049 保持原状态。[验证结果](../verification/066-json-mode-protection.md)

## 2026-12-20 · TASK-PRODUCT-006 实施状态

067 的两批已完成定向验收，覆盖错误分类与行列、键盘定位、EOF、过期撤销和不带位置的回退。保留 P0 数据精度、默认模式和转换规则。全站复现 066 的五项 Firefox 失败，等待负责人验收。P2 与 BOOTSTRAP-010 状态保持。[067 验证](../verification/067-conversion-error-diagnostics.md)

## 2026-12-20 · TASK-PRODUCT-007 质量门禁状态

历史 Firefox 五项已分别完成复现、定位与复验。恢复本地三引擎完整门禁，1,140 项通过，原有测试均保留，066／067 行为对照一致。等待负责人验收，机会排序与 P2 研究状态沿用现有记录。正式发布审批独立。[068 规格](../specs/068-firefox-regression/spec.md) · [验证报告](../verification/068-firefox-regression.md)

## 2026-12-20 · TASK-PRODUCT-008 搜索积压

007 已获负责人接受。008 已实施 JSON 与 CSV／JSON 两个入口的帮助和互链，等待验收。[审计](seo-baseline-audit.md) · [069 规格](../specs/069-search-growth/spec.md)

|顺序|待办|启动与验收依据|
|---|---|---|
|优先补证|五国词组、正式 URL 状态与来源归因|另获发布和报表权限后，按[方案](commercial-metrics-plan.md)取数，记录覆盖缺口，不补造数值|
|候选|批量图片压缩与 ZIP 示例|出现对应需求证据后，用合成图核对尺寸、输出变大与浏览器限制，保持隔离|
|候选|单步去重和多步工作台的意图分配|核对两个周期的查询与页面交叉，合计表现下降再提改动|
|暂缓|英文页面、操作统计、广告扩展、索引扩展|均未获本轮实施授权。P2 和 BOOTSTRAP-010 维持原状态|

## 2026-12-20 · TASK-PRODUCT-009 就绪积压

008 已获接受。以下为[审计发现](launch-readiness-audit.md)，本轮不实施配置、投放、代码修复或上线。

|顺序|事项|关闭依据|
|---|---|---|
|P0|L4 文件地址与隔离|37 个别名在托管层处理，规范工具正常，21 个隔离入口无第三方请求|
|P0|L6 发布入口检查|以批准的页面集合校验 38 HTML 和 30 工具，原发布测试通过|
|P0|L7、L11 披露和同意|三处说明一致，真实标签、同意和自动事件经核验，广告范围获批|
|P0|L8–L10 发布签收|实际环境、移动、读屏、旧包与回滚演练留证，取得独立发布许可|
|发布后|D+7、28、56 观察|按[决策单](launch-decision.md)提交同口径聚合结果，缺陷不等待窗口|
|候选|英文任务需求与内容价值|先核实证据及维护预算。工具页广告、翻译工程和新增工具继续暂停|

## 2026-12-20 · TASK-PRODUCT-010A 局部关闭

009 已接受。L4 本地规范跳转、脚本时序和未知路径拒绝，L6 原发布门禁及 L7 三页文案纳入 [070 验证](../verification/070-launch-blockers.md)。保留 009 原始记录。以下仍是发布前事项。

- P0 运维确认原始别名与内部 index 的实际分流、CDN 缓存、无脚本、TLS、MIME 和错误页。不得把客户端替换当作生产 HTTP 证据。
- P0 负责人核实地区同意、自动事件、审核与广告位置，真机和辅助技术补签，确认已验旧包及回滚权限。
- 等待 010B 明确范围和[所需资料](launch-decision.md)。维持 NO-GO。工具、语言和商业扩展继续暂停。

## 2026-12-20 · TASK-PRODUCT-010B 发布前 P0

接受 010A。仅限本机，整体 NO-GO。[签收表](final-launch-checklist.md)维护放行条件。

- 研发与负责人核准可恢复的源码快照和唯一交付包。070 原始输入已复建，更新跟踪文档后需重新绑定当前工作区。
- 运维提供授权环境、有效配置、边缘与源站记录，复验[托管矩阵](production-environment-readiness.md)。确认是否首发，提供旧包与配置或安全停服目标，完成[回滚演练](rollback-rehearsal.md)。
- 隐私与商业负责人裁决[候选 A/B](privacy-and-consent-verification.md)。优先提请 B，保持当前配置至单独批准。未验证的实际事件、地区同意和账户状态不得据本地替身关闭。
- QA 补齐[真机和辅助技术](real-device-acceptance.md)，重点复查 WebKit 键盘设置、真实文件与缓存恢复。缺陷即时处理，签收和发布分别授权。

## TASK-PRODUCT-013 · 视觉统一

[076 复核记录](../verification/076-global-design-system.md) 覆盖目录等高、工具工作区、帮助和政策阅读。待验收项为真实 Safari 的菜单、软键盘、读屏与深浅色切换，低端设备首屏开销及负责人视觉评审。未授权新增页面、第三方测量或发布。

## TASK-PRODUCT-014 · 验收待决

[077 问题清单](../verification/077-defect-backlog.md) 将 JSON 离页恢复与共享设备内容保留分别提交评审。优先补 Safari 实体键盘、VoiceOver 和 Android TalkBack。URL 编解码窄屏首操作位置待批，404 短页留白待人工确认。未启动修复。

## TASK-PRODUCT-016 · 待验证投资

|顺序|事项|推进条件|
|---|---|---|
|1|JSON Formatter、CSV/JSON 英文内容样稿|五国搜索量或站点曝光、样例任务完成和语言成本证据|
|2|批量图片转换、文本整理现有指南|验证无上传批量交付及去重长尾，再决定内容投入|
|3|本地 CSV 查看与筛选|重复任务访谈、替代产品阻力及文件和无障碍成本证据|
|门禁|广告和 GA 证据|负责人提供脱敏账号、同意、字段、页面和收入报告|

[30 工具排名和立项条件](tool-investment-ranking.md) · [商业合规证据](ad-commercial-readiness.md)

## TASK-PRODUCT-018 · 市场取证

待运行十竞品矩阵、两组真实参与者试做和五国搜索数据采集。优先获取各国 Keyword Planner 与 GSC 脱敏导出及当地 SERP 环境。批量图片、文本整理维持轻量研究，CSV Viewer、校验值与其他功能保持积压。[竞品矩阵](english-competitor-test-matrix.md) · [用户计划](english-user-testing-plan.md) · [数据规范](english-market-data-collection.md)

## TASK-PRODUCT-019B · 用户试做待安排

负责人安排目标参与者及知情同意、本地会话环境，执行 [JSON](json-formatter-user-test.md) 和 [CSV](csv-json-user-test.md) 的真实任务卡。无反馈前不新增功能建议；Formatter 下载能力差距继续作为019A待验证需求。严重错误立即暂停相关测试并保留记录。海外报表仍缺失。 [招募材料](real-user-recruitment-plan.md)
