# 30天聚合数据复盘操作手册

## 数据时窗

D0为推广获准实际启动日。D1至D30共30个完整自然日，采用报告时区，记录实际 start/end/dataThrough。D0前也可取相同口径的30天作基线，两份报告独立跑；若无历史，首轮作为基线。数据尚未稳定或截至日不足，不运行真实周期结论。目标路径来自当期线上公开sitemap与人工批准的规范页面，不能自动把本地待发布页面加入真实曝光分母。当期在同一范围下计算，范围变化单独列新增/移除；不能直接比较不重叠样本。

负责人从已授权 Search Console 的相应正式站点属性读取 Web 搜索结果的页面维度；按国家、设备另行分析（与全站口径分开）。索引结果使用URL检查及索引报告，实际规范地址/状态必须匹配目标；页级未知填null。源数据只填聚合计数及均值，不保存账号令牌、用户内容、真实查询、自定义地址或完整原始URL。官方口径：[GSC成效报告](https://support.google.com/webmasters/answer/7576553?hl=en-EG) · [索引报告](https://support.google.com/webmasters/answer/7440203?hl=en) · [排名定义](https://support.google.com/webmasters/answer/7042828?hl=en)。

## 每30天四个核心观察项

| 指标 | 口径 | 决策 |
|---|---|---|
| 收录数量、曝光页占比 | scopePaths总数作为分母；按明确核查为indexed=true计收录数，按impressions>0计曝光页数；缺失页保留未知，完整样本才输出总收录和曝光覆盖率 | 未收录P0检查规范页、状态、robots、sitemap、内容和Google选定规范地址；原因不明先核查，不盲目扩大索引 |
| 有曝光、CTR<3% | 同页点击÷曝光，严格小于0.03触发；0曝光无CTR，缺失不计 | P1审查搜索意图、标题及描述；低于100曝光列为观察 |
| 平均排名8–20 | 同页GSC报告平均位置在8至20（含边界），且明确有曝光；不将平均位置解释为固定排名 | P2优先补真实速查、FAQ、相关链接；低于100曝光观察 |
| 国家×页面报告PV及RPM | 已授权且同周期、同币种的AdSense聚合报告；estimatedEarnings÷reportPageViews×1000。PV为0时RPM留null，缺报表为未验证或经确认的关闭状态 | 只把有真实PV及收入的同范围记录纳入比较；低于1000报告PV观察。输出高RPM候选与PV和收入，后续投入还需人工核对维护成本与用户价值 |

100曝光、1000报告PV是首轮内部观察阈值（可按证据调整），手册要求的所有候选仍保留。多个页面CTR不直接平均；不把各页曝光简单求和作为GSC站点总曝光。广告报告PV不是GA浏览量、广告展示量或搜索点击。[AdSense Page RPM](https://support.google.com/adsense/answer/112030?hl=en-GB)。

当前广告和GA关闭，线上实际报表不可得，商业收入、PV与RPM未验证；即使配置关闭也不能推断现网收入为0。没有真实数据时不输出高回报排名。

## 实际操作

1. 复制 [review-template.json](review-template.json) 到负责人私有工作目录，不覆盖模板或提交真实账户导出。模板中的24路径是2026-12-28公开sitemap快照，不是已收录的24页。
2. 真实聚合后将 kind 改为 owner-aggregate；period 填 start/end/dataThrough/searchTimezone/indexCheckedOn，并记下实际scopeSnapshotDate。pages 每页一条 path、indexed、impressions、clicks、averagePosition。确认搜索类型为Web、同范围同周期。缺失为null，只有报表明确零或索引检查明确否时填0/false。
3. commercial.status 选择 unverified、disabled-confirmed（负责人真正确认线上关闭、无可报告数据）或 available。前两者币种null、rows空；available填写币种和每个国家/页面唯一聚合行 country/path/reportPageViews/estimatedEarnings。无分母或金额填null。实际投放仍需独立授权。
4. 执行以下命令（Node原生读本地JSON，不联网、不修改站点）：

~~~sh
node scripts/growth-review.mjs docs/product/105-growth-launch/review-template.json
node scripts/growth-review.mjs docs/product/105-growth-launch/synthetic-review.json
# 真实数据只在负责人许可的私有路径中读取
node scripts/growth-review.mjs /path/to/approved-aggregate.json
~~~

5. 保存输出至私有周期报告，核对P0→P1→P2→observe顺序；将候选转为下一阶段规格，记录路径、问题证据、预期结果、任务负责人、优先级和验收方式。相同页面的两个候选可合并一项实施规格，但保留触发依据。仅人工批准后实际改动，下一周期复核同一页面。程序不发起索引请求、改SEO或部署。

## 复盘输出模板

| 观察项 | 上期 | 本期 | 数据范围/来源 | 处理 |
|---|---|---|---|---|
| 已收录目标页、曝光页占比 | 未验证 | 未验证 | 当前公开sitemap24，GSC未知 | 等账户聚合数据 |
| CTR<3%页面 | 未验证 | 未验证 | 页维度Web报表 | 不凭猜测改标题 |
| 平均排名8–20页面 | 未验证 | 未验证 | 页维度Web报表 | 不凭猜测扩写 |
| 国家/页面PV、RPM | 未验证 | 未验证 | 广告及统计关闭，真实报表未知 | 不作收入排序 |

合成数据结果独立保留在验证证据，禁止将其写入真实复盘或推广材料。
