# 082 · 真实用户任务与反馈汇总

2026-12-24。依据 [共同测量规范](../specs/082-real-user-validation/design.md)。本阶段尚无负责人安排的真实参与者或同意记录，实际测试 BLOCKED。以下为聚合模板及当前状态。开发自测、公开竞品运行、历史自动化证据均单独保留，不能计入参与人数。

## 总体指标

|指标|JSON Formatter|CSV/JSON|
|---|---|---|
|实际参与人数（本轮已开始）|0|0|
|目标人数|至少5|至少5|
|整组独立完成人数|NOT VERIFIED|NOT VERIFIED|
|独立完成率|NOT VERIFIED（分母0）|NOT VERIFIED（分母0）|
|需协助人数及失败人数|NOT VERIFIED|NOT VERIFIED|
|未发现严重数据错误|NOT VERIFIED|NOT VERIFIED|
|精度/转换边界理解|NOT VERIFIED|NOT VERIFIED|
|发现结果变化|NOT VERIFIED|NOT VERIFIED|
|愿再次使用及理由|NOT VERIFIED|NOT VERIFIED|
|真实反馈|0份记录|0份记录|
|执行状态|BLOCKED|BLOCKED|

## 逐任务聚合

|工具任务|实际尝试数|I/A/F及未开始|独立完成率|平均耗时秒|错误操作次数（总及均值）|理解/发现数据变化|状态|
|---|---:|---|---|---|---|---|---|
|J01|0|未测|NOT VERIFIED|NOT VERIFIED|NOT VERIFIED|NOT VERIFIED|BLOCKED|
|J02|0|未测|NOT VERIFIED|NOT VERIFIED|NOT VERIFIED|NOT VERIFIED|BLOCKED|
|J03|0|未测|NOT VERIFIED|NOT VERIFIED|NOT VERIFIED|NOT VERIFIED|BLOCKED|
|J04|0|未测|NOT VERIFIED|NOT VERIFIED|NOT VERIFIED|NOT VERIFIED|BLOCKED|
|J05|0|未测|NOT VERIFIED|NOT VERIFIED|NOT VERIFIED|NOT VERIFIED|BLOCKED|
|J06|0|未测|NOT VERIFIED|NOT VERIFIED|NOT VERIFIED|NOT VERIFIED|BLOCKED|
|J07|0|未测|NOT VERIFIED|NOT VERIFIED|NOT VERIFIED|NOT VERIFIED|BLOCKED|
|C01|0|未测|NOT VERIFIED|NOT VERIFIED|NOT VERIFIED|NOT VERIFIED|BLOCKED|
|C02|0|未测|NOT VERIFIED|NOT VERIFIED|NOT VERIFIED|NOT VERIFIED|BLOCKED|
|C03|0|未测|NOT VERIFIED|NOT VERIFIED|NOT VERIFIED|NOT VERIFIED|BLOCKED|
|C04|0|未测|NOT VERIFIED|NOT VERIFIED|NOT VERIFIED|NOT VERIFIED|BLOCKED|
|C05|0|未测|NOT VERIFIED|NOT VERIFIED|NOT VERIFIED|NOT VERIFIED|BLOCKED|
|C06|0|未测|NOT VERIFIED|NOT VERIFIED|NOT VERIFIED|NOT VERIFIED|BLOCKED|
|C07|0|未测|NOT VERIFIED|NOT VERIFIED|NOT VERIFIED|NOT VERIFIED|BLOCKED|
|C08|0|未测|NOT VERIFIED|NOT VERIFIED|NOT VERIFIED|NOT VERIFIED|BLOCKED|

## 聚合方法

- 每工具实际参与人数是已同意且至少开始一个任务的不同匿名参与者数。独立完成率 = 完整独立完成工具全部任务的人数 ÷ 实际参与人数 × 100%。零分母保持未知。80%门槛按整数上取整（5人至少4人）。退出、超时、协助和停止不得计为独立成功。
- 每任务统计真实尝试数，另列独立/辅助/失败/未开始。每任务独立率采用对应工具实际参与人数，报告分母。耗时以秒记，平均为有实际完整起止时间的记录之和除以有效计时数，包含超时及协助经过时间，另报独立成功的均值、中位与范围。未开始、无有效起止、休息或障碍中断单独列数量及理由，不将其计为0秒。跨场续测累计有效操作时间。
- 错误次数按一次实际错误操作计数（错误方向、模式、输入、复制、下载、误交付）。同一次动作只分配一个主要类别，复做累加，参与者主动撤销的错误仍计数。报告总数及每有效尝试平均数。求助次数另计。
- 理解正确与否按主持人参考的必要概念逐项判断，记录自发发现变化、主持人提示后发现、未发现、未测；只用参与者解释和实际输出证据。不自动从任务成功推断理解。再次使用意愿分 Yes/Unsure/No/Declined，分母为实际回答数，未回答单列。
- 5人仅为探索性样本。不能把使用意愿当复访率；不能把工具级独立率当单题平均。

## 匿名反馈与风险记录模板

|证据 ID / Pxx|工具及任务|匿名原话摘要（征得同意）|观察到的行为与结果|主题|严重程度|处理建议|状态|
|---|---|---|---|---|---|---|---|
|待填|待填|未取得|未取得|待分类|待判定|待评审|NOT VERIFIED|

主题包括数字模式、错误定位、语言、导出格式、下载、保真解释、移动与交互。主持人保留匿名原话摘要和观察分列，避免把主观归纳写成用户原话。主题频次以不同参与者数及实际回答分母报告，跨工具分别计数。超范围建议经负责人确认加入积压，不自动修改源码。

严重数据错误记录需匿名证据 ID、样本编号、预期及实际值、用户是否发现、是否拟交付、停止时间及负责人处置。观察到即停止相关工具的测试并上报，未经另批不修复。当前没有用户测试证据，未发现严重错误这一指标仍 NOT VERIFIED。

[JSON任务卡](json-formatter-user-test.md) · [CSV任务卡](csv-json-user-test.md) · [投资评分](019b-investment-decision.md)

## 024补充

真实参与者仍为0。内部 Chromium 15项机器任务通过（JSON 7/7、CSV 8/8），包含实际下载与模拟剪贴板；不得计算参与者完成率或使用意愿。见 [087验收](../verification/087-growth-commercial-validation.md)。
