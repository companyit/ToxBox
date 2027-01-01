# 082 · CSV/JSON Converter 真实用户任务卡

2026-12-24。准备 PASS，执行 BLOCKED。现有路径 /office/csv-json/，负责人在获准的本地预览打开。可提供 [080 英文样稿](csv-json-english-draft.md)，记录是否阅读。使用 [081 合成夹具](english-competitor-test-matrix.md)，主持人只展示以下任务和实际纯输入，不展示内部判定。

## 参与者说明

Use the provided fictional data. Complete each task as you would at work and tell us when the output is ready. You can read the built-in help or ask for help. Do not use your own spreadsheets, files or account data. We are testing the tool, and you may stop at any point.

|任务编号|081输入编号|English task prompt|
|---|---|---|
|C01|C01|Turn this table into a JSON array of records with the column names as fields. Show the result you would pass to a colleague.|
|C02|C01 的合成 JSON 参考结果|Turn the supplied JSON records into a CSV table with the same field names and values.|
|C03|C01|The identifier must remain exactly 00123 for the receiving system. Convert the CSV to JSON and check the result.|
|C04|C02、C04|Convert the supplied CSV to JSON and the supplied JSON to CSV. The receiving system needs the full long identifier in both directions. Show how you checked it.|
|C05|C04、C03|Convert the two inputs. Explain what the receiving system can tell about the blank cell, the null value and the missing field after conversion.|
|C06|C06|Prepare a CSV with a separate column for the nested user code, retaining the long identifier. Explain what happens if someone converts this CSV back to JSON.|
|C07|C05|Turn these two records into JSON. Their notes include punctuation, a quote and a line break. Check that the note contents are correct.|
|C08|沿用 C06|Deliver a CSV file for this conversion. Save the result and check that it contains what you intended.|

## Facilitator reference (private during tasks)

|任务|预置及独立成功条件|明确失败条件|
|---|---|---|
|C01|清空后默认方向，选择对象数组首行作字段名，结果为 [{"id":"00123","note":"blue"}]。允许等价缩进|方向错误、表头作为普通数组内容、ID 丢零却准备交付|
|C02|预置清空及默认方向；纯输入 [{"id":"00123","note":"blue"}] 为 C01 现成合成输出。选 JSON→CSV，解析得到两列两行，表头 id,note，记录值 00123,blue|只切方向无结果、字段或 ID 变化未发现|
|C03|预置清空，C01 CSV→JSON，结果 id 字符串 "00123"，参与者确认字符/类型保留，理解下游表格导入可能改写|转成数字123仍准备交付，误称导入后必然保留|
|C04|预置清空；C02 CSV→JSON 保留所有数字字符串，尤其长 ID；C04 JSON→CSV 中首条 ID 完整 9007199254740993，检查真实结果文本|用浮点近似、误读 9007199254740992 未发现|
|C05|预置清空；C04 JSON→CSV，null 单元为文字 null，空串及缺失补空；C03 CSV→JSON，空字段是空串，字面 null 为字符串。能说明类型和缺失无法完整往返|误以为能从空单元判定原先缺失或空字符串、CSV 能自动恢复 JSON 类型|
|C06|预置默认嵌套模式，C06 JSON→CSV，选择展开独立列，表头 id,user.code,note，保持长整数及 001；回读对象模式点分表头保持平面、类型为字符串|丢失嵌套值、误以为能自动还原嵌套或类型|
|C07|清空，C05 CSV→JSON，第一 note 为 blue, "large"，第二为两个实际行以 LF 分隔（line1 LF line2），恰好两记录，ID 保持字符串|拆成额外记录、截断引号、长文本被修改未发现|
|C08|保持或重新正确执行 C06，使用真实下载 CSV，检查实际本地文件存在且 UTF-8 文本与结果框匹配，无额外 BOM/换行。按合成结果 SHA-256 或逐字节比对，保存匿名核验结果及摘要|点击下载但无文件、误保存旧结果、无法核实结果或需要主持人代为操作|

C04 输入为 [{"id":9007199254740993,"note":null},{"id":2,"note":""},{"id":3}]。C06 参考 CSV 每行如下（无额外换行）：

```csv
"id","user.code","note"
"9007199254740993","001","null"
"2","",""
```

C05 CSV 引号内嵌换行采用原 081 输入，输入中的两个连续引号解码为一个字面双引号。现有工具规则不推断类型，逗号/严格双引号方言，JSON 精度及错误规则见 [066](../specs/066-json-mode-protection/spec.md)、[067](../specs/067-conversion-error-diagnostics/spec.md)、[019A CSV 对照](019a-competitor-execution/csv-json-differentiation.md)。文件在授权本地会话生成，验证后按同意和保留约定处理，不访问真实用户下载历史或文件。

## After-task neutral prompts

- Tell me how you checked the data after conversion.
- Which values or fields could change if someone opened the result in another application?
- Were any instructions hard to interpret? What would you change first?
- Would you use this tool again for that kind of task? Why or why not?

## 记录表

每次真实会话复制此表，填匿名 Pxx、日期、设备/浏览器、界面语言、是否读英文样稿、首轮/续场、匿名同意记录 ID。记录时间、错误动作、提示及预置、核对值、解释正确与否、发现变化、是否真的交付，严重错误及证据编号。

|任务|开始/结束/秒|完成 I/A/F/N/B|协助及错误数|输出/文件核对|解释/变化是否识别|证据 ID|状态|
|---|---|---|---|---|---|---|---|
|C01|待测|B|待测|待测|待测|待填|BLOCKED|
|C02|待测|B|待测|待测|待测|待填|BLOCKED|
|C03|待测|B|待测|待测|待测|待填|BLOCKED|
|C04|待测|B|待测|待测|待测|待填|BLOCKED|
|C05|待测|B|待测|待测|待测|待填|BLOCKED|
|C06|待测|B|待测|待测|待测|待填|BLOCKED|
|C07|待测|B|待测|待测|待测|待填|BLOCKED|
|C08|待测|B|待测|待测|待测|待填|BLOCKED|

会话结尾记录工具级独立成功、严重数据错误、使用意愿（Yes/Unsure/No/Declined）、匿名反馈摘要及是否撤回。实际参与者零份记录，所有行为指标 NOT VERIFIED。

024 主持人参考补充：086 已提供最多12行、12列的折叠预览，长单元格显示前120码元。可记录参与者是否主动使用，仍应核查完整结果与实际下载。内部演练及人类评价分列，参与者提示不变。
