# 082 · JSON Formatter 真实用户任务卡

2026-12-24。准备 PASS，执行 BLOCKED。现有路径 /developer/json-formatter/，由负责人在本地已验证预览打开。可给参与者阅读 [080 英文样稿](json-formatter-english-draft.md)，先记录是否读过，再保持同一阅读条件。输入引用 [081 夹具](english-competitor-test-matrix.md)。主持人仅展示下方参与者任务表和对应纯输入代码块，隐藏参考判定与表格答案。

## 参与者说明

Use the sample input provided for each task. Say what you are trying to achieve and let us know when you consider the task finished. You may read the page's built-in help. You may ask for help or stop. Please do not enter your own data. We want to understand how the tool works for you.

|任务编号|081输入编号|English task prompt|
|---|---|---|
|J01|J01|Make this JSON easier to read, keeping the original data intact. Tell us when the result is ready.|
|J02|J02|This response includes an identifier and numeric values needed by another system. Prepare readable JSON with the digits and number spellings preserved. Tell us whether the current result is ready to hand over.|
|J03|J02|Check what the initial processing mode tells you about this input. Explain what a successful validation means and what changes could occur during formatting.|
|J04|J02|Produce JSON that retains the original number spellings, including the final zeros, exponent and minus sign. Show us how you decided it was correct.|
|J05|J05|Check this object before handover. What issue, if any, do you find? Explain whether you would deliver the result and why.|
|J06|J07b|This document has a syntax problem. Find the problem in the input and show where you would correct it.|
|J07|J02|Prepare the final JSON for a colleague, copy it and tell us what you would check before another program reads it.|

## Facilitator reference (private during tasks)

|任务|起始状态及判定条件|明确失败条件|
|---|---|---|
|J01|清空后默认原生；执行格式化，结果完整保留 b:2、a:[true,"x"] 的值/类型，保持输入，正确解释可读结果|仅粘贴或结果未生成、数据被改写未发现|
|J02|清空后默认原生；用户尝试安全交付，能识别原生拒绝、解释长整数风险或主动选择能保留的方式。输出如仍无结果，明确安全暂停且拒绝交付可视为此风险检查成功；J04 必须实际生成|把拒绝/旧输出视为成功、接受 9007199254740992 或未注意写法影响|
|J03|预置默认原生并保留 J02 输入；可触发校验或再转换。解释原生校验仅语法合法，原生转换可能拒绝不安全整数，尾零、指数、负零及重复键可能发生改变|认为合法或格式化成功代表精度一定正确|
|J04|清空后默认原生，用户主动切换到精确原文模式，执行格式化或压缩并核对 id 9007199254740993、p 1.2300、e 1e3、z -0 完整词元|无操作提示仍不能选模式；数值被改后仍准备交付|
|J05|清空后默认原生。实际验证同对象两个 x，能通过精确模式拒绝并解释默认后值覆盖风险，不交付重复键结果|把后值覆盖当成完整保留；未发现重复键|
|J06|清空后默认原生；用户找到有效诊断方式，在原生或精确模式第三行第8列缺值检测点定位到输入，指出缺少合法值（086新增原生可靠定位）|猜错位置、需要主持人指示按钮、宣称非法文档可交付|
|J07|保持或重新填 J02，参与者自行获得可信精确输出，复制后在本地一次性空白文本区核对数字词元与结构；解释其他程序解析仍可能改变数值，空白及转义可以改变|未实际复制、旧结果、错误数字或认为下游必然精确|

使用 081 J02 原样输入为 {"id":9007199254740993,"p":1.2300,"e":1e3,"z":-0}。精确压缩参考与该输入完全一致，格式化允许空白变化。J07b 为三行 JSON 输入，第三行右花括号是缺值检测点。原生允许语法校验通过但不安全整数转换拒绝。参考依据 [066](../specs/066-json-mode-protection/spec.md)、[067](../specs/067-conversion-error-diagnostics/spec.md) 及 [019A JSON 对照](019a-competitor-execution/json-differentiation.md)。原文模式保留词元并拒绝重复键，拒绝不等于错误已修复。

## After-task neutral prompts

- Tell me how you decided whether a result was safe to hand over.
- Which part of the workflow, if any, was difficult to understand?
- How would you normally deliver the result? What other delivery method would you need?
- Would you use this tool again for that kind of task? Why or why not?

按原话记录需要下载或其他功能的建议，禁止推销该功能或要求积极评价。再询问是否愿意复用（Yes/Unsure/No/Declined），记录真实原因。

## 记录表

每位参与者独立复制此表，填匿名 Pxx、日期、设备/浏览器、界面语言、是否读英文样稿、首轮/续场、匿名同意记录 ID。开始/结束单调计时，秒数、错误动作、提示次数、预置、具体词元与解释、是否发现变化、结果交付、严重错误及证据编号逐项填写。

|任务|开始/结束/秒|完成 I/A/F/N/B|协助及错误数|输出核对|解释/变化是否识别|证据 ID|状态|
|---|---|---|---|---|---|---|---|
|J01|待测|B|待测|待测|待测|待填|BLOCKED|
|J02|待测|B|待测|待测|待测|待填|BLOCKED|
|J03|待测|B|待测|待测|待测|待填|BLOCKED|
|J04|待测|B|待测|待测|待测|待填|BLOCKED|
|J05|待测|B|待测|待测|待测|待填|BLOCKED|
|J06|待测|B|待测|待测|待测|待填|BLOCKED|
|J07|待测|B|待测|待测|待测|待填|BLOCKED|

会话结尾记录工具级独立成功、严重数据错误、重复使用意愿、匿名反馈摘要及参与者是否撤回。实际参与者零份记录，所有行为指标 NOT VERIFIED。
