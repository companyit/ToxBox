# Batch E3（105）低成本冷启动与30天复盘验收报告

核对日期：2026-12-28。

## 结论

E3 全部可执行本地任务完成。已形成9个渠道的差异化素材、1份Chrome/Edge扩展评估、30天执行方案、离线复盘程序、手工聚合数据模板、合成样本与实际工具截图。公开推广尚未执行，账号、真实数据和C6英文发布条件保留。无站点业务运行时代码修改，无新增依赖、打包、部署或广告/统计/推荐启用。

## E105-01 现网与渠道计划

- 两组只读HTTP/静态身份核查覆盖12个候选路径，结果保存在公开路径和页面身份记录。正式站sitemap目前24条，与本地38条候选不同。首页及 JSON格式化、CSV/JSON、PDF合并均200，静态标题、canonical与预期一致。JSON精确及CSV对象模式入口存在。
- CSV查看、Excel/CSV、JSON脱敏、NDJSON、IPv4页面200但未见canonical；PDF压缩、OCR及/en/为404。此次明确将首期推广落地页限制为已核对的三种核心任务，不宣传这些待验证/未上线功能。HTTP和静态页头不能代替真实上线交互、索引或账号状态。
- 已配置0元新增现金推广预算、30天估计8小时15分钟人工投入。D0为实际授权开始日。本地完成执行计划，未开始正式推广周期。
- 优先V2EX和掘金，少数派、知乎采用面向具体任务的人工实操内容，其后等待C6。核查平台公开规则及政策；r/webdev和HN明确限制生成文案，故仅提供维护者事实材料，由本人自行撰写。r/excel/r/sysadmin无法完整读取现行规则，实际参与保留。少数派要求实质内容由本人完成及真实AI辅助披露；无虚构评价或自动群发。

## E105-02 推广素材与样本

| 交付 | 实际文件 |
|---|---|
| 中文4渠道 | V2EX作品交流草案、少数派作者采写提纲、掘金JSON技术实操、知乎CSV排障答复底稿 |
| 英文5渠道 | r/webdev、r/excel、r/sysadmin、Show HN事实卡、GitHub可运行示例README备稿；C6正式发布前内部备用 |
| 扩展评估 | Chrome/Edge单一目的、权限和质量要求核对，待真实需求验证 |
| 样本 | 合成JSON、CSV、预期JSON、两份PDF及独立Node验证脚本 |
| 截图 | 首页桌面、JSON精确模式、CSV三条字段结果、PDF合并、375px移动JSON共5张；实际本地浏览器生成 |

两引擎真实操作核验 JSON保留9007199254740993与1.2300，CSV保留字符串001、0002及长编号，合并PDF交换次序后下载并读取页面宽度420、400验证页序。截图仅供内部预览审查，实际发帖前核对公开版本并重拍。

[推广素材总入口](../product/105-growth-launch/README.md) · [样本包](../product/105-growth-launch/samples/README.md) · [截图索引](../product/105-growth-launch/screenshots/README.md)

## E105-03 复盘机制

离线程序 scripts/growth-review.mjs 只处理明确站点与30完整日、报告截至日、规范页面范围和聚合值，输出收录与曝光覆盖、CTR机会、排名机会及有证据的国家×页面广告报告PV/RPM。缺失保留null，重复维度、异常日期、私密查询/未授权路径及无效数值拒绝；不接入任何统计系统，不自动改标题或内容。

实际未验证模板包含公开24页范围，已核查收录与曝光记录均0条，实际收录总量、曝光占比、CTR/排名候选总数和商业数据均为未知；不以候选sitemap数冒充收录数。

合成演练为6条目标页面及4条商业聚合记录。5页已观测、4页有曝光，另1页缺失，所以总收录量/覆盖率留null。500曝光10点击的CSV/JSON产生2% CTR优化候选；100曝光3点击的JSON工具恰为3%，不触发严格小于3%的门槛；排名8和20均纳入内容优化候选。10曝光的PDF页列低样本观察。合成美国记录2,000报告PV/12美元，RPM6；英国20报告PV/1美元，RPM50但仍为低样本观察。零PV及未知PV均无RPM。不把上述数字作为实际业务表现。

[复盘手册](../product/105-growth-launch/review-runbook.md) · [未验证输入](../product/105-growth-launch/review-template.json) · [实际未验证输出](evidence/105/actual-unverified-review.json) · [合成输出](evidence/105/synthetic-review.json)

## E105-04 测试证据

| 检查 | 实际结果 |
|---|---|
| npm run type-check | 通过 |
| npm run test:unit | 61文件，464项通过（含E105复盘4项正负向测试） |
| npm run test:components | 29文件，152项通过 |
| npm run test:ssg | 21文件，25项通过 |
| npm run test:inventory | 154身份及映射通过 |
| 复盘程序 | 真实未验证模板、合成样例计算通过，正负边界由单元测试覆盖 |
| 样本独立Node检查 | 原生JSON舍入与CSV三条字符串值逐项验证通过 |
| Playwright Chromium/WebKit | 10项通过（含全站关闭验收与三种合成任务）；优化截图后6项双引擎补测通过；无外部请求、运行错误或hydration mismatch |
| 商业和广告审计 | 43 HTML、172页脚、35指南检查通过，广告、统计、CMP和推荐未激活 |
| 文档相对链接核对 | 通过 |

沿用E2已生成的dist-ssg执行本轮验收，站点运行时未改动，无需重新打包。正式dist381文件摘要与既有基线一致，依赖锁摘要一致。

## 修改范围

- docs/specs/105-batch-e3-growth-review/{spec,design,tasks}.md、docs/product/105-growth-launch下的计划、复盘手册、9个渠道素材、扩展评估、样本和截图。
- scripts/growth-review.mjs、tests/unit/growthReview.test.ts、e2e/growth-materials.spec.ts。
- docs/product/requirements.md、docs/product/progress.md、docs/architecture/decisions.md、本文及验证证据。
- 未变更实际站点运行时代码、广告/统计配置或发布产物。

## 单独保留

| 项目 | 状态 |
|---|---|
| 对外渠道 | 未发布、未登录或创建账号/仓库；需负责人另行批准，遵循平台规则，真实人工回应 |
| 英文推广 | C6未上线，英文材料仅内部备用；/en/当前404 |
| 真实30天数据 | GSC收录/曝光/点击/排名、渠道浏览量与真实反馈及广告PV/RPM未验证；本次不连接账号、不采集用户数据 |
| 现网与真机 | 公共HTTP/标题和站点地图已核对；正式页面交互、真实移动设备、人工辅助技术与Firefox完整回归保留 |
| 商业化 | 广告、统计、CMP、真实推荐和广告账户事项继续沿用E2保留边界 |

## 证据链接

[正式路径HTTP](evidence/105/public-routes.log) · [页面身份](evidence/105/public-page-identity.json) · [公开sitemap](evidence/105/public-sitemap.json) · [类型](evidence/105/type.log) · [单元](evidence/105/unit.log) · [组件](evidence/105/components.log) · [SSG](evidence/105/ssg.log) · [库存](evidence/105/inventory.log) · [样本数值](evidence/105/sample-verify.json) · [浏览器10项](evidence/105/browser.log) · [截图复验](evidence/105/browser-screenshots.log) · [隐私](evidence/105/privacy.log) · [商业配置](evidence/105/commercial-audit.log) · [正式dist](evidence/105/dist-unchanged.json) · [依赖锁](evidence/105/dependency-lock.json)。

体验页面已在本地服务 http://127.0.0.1:4186/ 打开，首页与 JSON 核心工具 HTTP 200。截图和推广资料为本地专用交付，未对外发布。
