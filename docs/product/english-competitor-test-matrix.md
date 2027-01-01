# 081 · 竞品测试矩阵与合成夹具

2026-12-24。沿用 080 [竞品页面观察](english-competitor-review.md) 的 J1–J5、C1–C5，证据 E1。以下均为待执行任务及参考判定，实际竞品运行 NOT VERIFIED。没有个人信息或真实文件。输入框粘贴代码块内容，UTF-8、LF、无额外末尾换行；如测试 CRLF，另记变体。输出比对先保留原文本，再做语义比对。

## 合成样本

### J01

```json
{"b":2,"a":[true,"x"]}
```

参考判定：可格式化与压缩，语义保持，排序选项需记录。

### J02

```json
{"id":9007199254740993,"p":1.2300,"e":1e3,"z":-0}
```

参考判定：精确模式 minify 保留全部数字词元；原生 ToolHug 转换拒绝不安全整数。拆分 J02a–d 每次只保留一个字段。

### J03

```json
{"id":"00123","long":"9007199254740993"}
```

参考判定：两个值仍为字符串且字符完全一致。

### J04

```json
[{"x":null},{"x":""},{}]
```

参考判定：保留 null、空字符串、缺失三个不同状态。

### J05

```json
{"x":1,"x":2}
```

参考判定：显式记录拒绝、保留或覆盖及提示；精确模式要求拒绝，原生 ToolHug 后值覆盖。

### J06

```json
{"user":{"code":"001","labels":["星","😀","e\u0301"]},"escaped":"\u0041"}
```

参考判定：比较 Unicode 解码值、组合字符和对象数组；转义写法变化单独记录。

### J07a

```json
{"x":}
```

参考判定：严格模式拒绝；缺值处第 1 行第 6 列。

### J07b

```json
{
  "x": 1,
  "y": }
```

参考判定：严格模式拒绝；第 3 行第 8 列检测点。

### J07c

```json
{"x":01}
```

参考判定：严格模式拒绝非法前导零；记录定位与规则。

### C01

```csv
id,note
00123,blue
```

参考判定：对象模式得到 [{"id":"00123","note":"blue"}]，二维模式含表头。

### C02

```csv
id,value
9007199254740993,1.2300
00123,1e3
000,-0
```

参考判定：四种数字形态作为原始字符串保留；长 ID 与前导零完整。

### C03

```csv
id,note
00123,
002,null
```

参考判定：空字段得到空字符串，null 文本仍为字符串。

### C04

```json
[{"id":9007199254740993,"note":null},{"id":2,"note":""},{"id":3}]
```

参考判定：CSV 列 id,note；第一行 note 为 null 文本，后两行为空。回转为字符串，空值语义合并。

### C05

```csv
id,note
00123,"blue, ""large"""
002,"line1
line2"
```

参考判定：两条数据记录，note 分别为 blue, "large" 和含 LF 的两行文本。

### C06

```json
[{"id":9007199254740993,"user":{"code":"001"},"note":null},{"id":2,"note":""}]
```

参考判定：展开对象列 id,user.code,note，保留长 ID。默认嵌套为 JSON 文本，回转点列名保持平面。

### C07a

```csv
id,id
1,2
```

参考判定：对象模式拒绝重复表头，二维模式允许两列；无可靠坐标时仅类别。

### C07b

```csv
id,note
1,"abc
```

参考判定：拒绝未闭合引号，记录 EOF 检测点或提示。

### C07c

```csv
id,note
1,2,3
```

参考判定：拒绝列数不一致，记录检测位置。

### C08

```json
[{"id":1,"id":2}]
```

参考判定：严格 JSON 转 CSV 拒绝重复键。

J02a–d 精确输入依次为 `{"id":9007199254740993}`、`{"p":1.2300}`、`{"e":1e3}`、`{"z":-0}`；原生预期分别拒绝、1.23、1000、0。J05 可追加等价转义键 `{"x":1,"\u0078":2}`。C06 展开 CSV 参考输出（不带额外换行或 BOM）：

```csv
"id","user.code","note"
"9007199254740993","001","null"
"2","",""
```

## 执行规则

每条用例按默认模式与明确可选的精确/字符串/展开模式分别开记录，未知选项记原名。首先用独立清洁上下文打开页面，核对页面方向与模式，粘贴样本、执行、记录原始输出与诊断。复制用合成输出比对，下载用 SHA-256、UTF-8、BOM、换行及解码字段比对。没有下载入口时记录该任务能力缺失，保持复制与下载独立结果。JSON 格式化不要求一定实现下载。移动用实际 iPhone Safari 或 Android Chrome，375×812 和 390×844 桌面窄屏另记模拟；记录软键盘、滚动、可见控件、操作成功和焦点。桌面 1440×900，另记浏览器精确版本。网络检查使用全新上下文，在页面空闲、粘贴、操作、复制、下载、离页各阶段记录请求目标、方法、是否含合成标记及发起时刻，检查 fetch/XHR、表单、beacon、WS、资源和重定向；不能解码的载荷记未知。访问第三方须获运行授权，仅合成样本，不进行人工广告点击。

判定同时记录五个独立维度：
- 原文：全字节相同／数字词元相同／仅语义相同；格式化允许空白及转义变化。
- 数值：用十进制词元直接比较，避免先转 JS Number；1.2300→1.23 与 1e3→1000 属数字表示变化，9007199254740993→9007199254740992 属精度变化；负零另记符号。
- 类型：数字、字符串、布尔、null、对象数组及缺失独立记录，CSV 不自动推断可逆类型。
- 空值：null、空串、缺失、字面 null 分列，指出往返合并。
- 诊断：接受/拒绝、类别、行列基数及编码单位、检测点或区间、是否保留输入，禁止从浏览器错误字符串猜坐标。

PASS 是指定子任务达到参考要求，FAIL 是实测不符，包括未提示的精度损失；模式明确且按预期规范化的结果单独标 PASS 并保留局限。无证据 NOT VERIFIED。各结果单元引用执行记录；多子样本均有记录才可聚合，失败保留，不以平均分冲掉。

## 产品与用例矩阵

来源链接来自 080。每行实际结果尚空，浏览器、日期和证据位置须执行时填写。浏览器列写名称、版本、系统和设备；日期写 ISO 8601。证据位置填本地记录 ID、截图及原始合成输出/请求布尔记录。矩阵 100 行为任务组，每组内不同模式、样本、设备拆分运行。

|产品|测试项|输入 ID|预期任务|实际结果|浏览器/版本|测试日期|证据位置|状态|
|---|---|---|---|---|---|---|---|---|
|J1 JSONLint|基本输入输出|J01|正确输出及原始输入保持|待测|待填|待填|待填|NOT VERIFIED|
|J1 JSONLint|数字精度|J02/J02a–d|保留数字词元或明确拒绝风险，记录变化|待测|待填|待填|待填|NOT VERIFIED|
|J1 JSONLint|前导零|J03/J07c|字符串保留， 非法 JSON 数字拒绝|待测|待填|待填|待填|NOT VERIFIED|
|J1 JSONLint|空值与缺失|J04|明确类型与空值合并|待测|待填|待填|待填|NOT VERIFIED|
|J1 JSONLint|重复键|J05|测试拒绝或覆盖及提示|待测|待填|待填|待填|NOT VERIFIED|
|J1 JSONLint|嵌套对象|J06|结构或列映射符合选择|待测|待填|待填|待填|NOT VERIFIED|
|J1 JSONLint|错误定位|J07a–c/J05|拒绝和实际检测点分别比较|待测|待填|待填|待填|NOT VERIFIED|
|J1 JSONLint|复制与下载|J01/J02|复制及下载独立匹配|待测|待填|待填|待填|NOT VERIFIED|
|J1 JSONLint|移动操作|J01/J07b|完成操作、查看结果、记录软键盘及焦点|待测|待填|待填|待填|NOT VERIFIED|
|J1 JSONLint|网络传输|J03/J06|记录合成标记是否出站及未知范围|待测|待填|待填|待填|NOT VERIFIED|
|J2 JSONFormatter.org|基本输入输出|J01|正确输出及原始输入保持|待测|待填|待填|待填|NOT VERIFIED|
|J2 JSONFormatter.org|数字精度|J02/J02a–d|保留数字词元或明确拒绝风险，记录变化|待测|待填|待填|待填|NOT VERIFIED|
|J2 JSONFormatter.org|前导零|J03/J07c|字符串保留， 非法 JSON 数字拒绝|待测|待填|待填|待填|NOT VERIFIED|
|J2 JSONFormatter.org|空值与缺失|J04|明确类型与空值合并|待测|待填|待填|待填|NOT VERIFIED|
|J2 JSONFormatter.org|重复键|J05|测试拒绝或覆盖及提示|待测|待填|待填|待填|NOT VERIFIED|
|J2 JSONFormatter.org|嵌套对象|J06|结构或列映射符合选择|待测|待填|待填|待填|NOT VERIFIED|
|J2 JSONFormatter.org|错误定位|J07a–c/J05|拒绝和实际检测点分别比较|待测|待填|待填|待填|NOT VERIFIED|
|J2 JSONFormatter.org|复制与下载|J01/J02|复制及下载独立匹配|待测|待填|待填|待填|NOT VERIFIED|
|J2 JSONFormatter.org|移动操作|J01/J07b|完成操作、查看结果、记录软键盘及焦点|待测|待填|待填|待填|NOT VERIFIED|
|J2 JSONFormatter.org|网络传输|J03/J06|记录合成标记是否出站及未知范围|待测|待填|待填|待填|NOT VERIFIED|
|J3 Curious Concept|基本输入输出|J01|正确输出及原始输入保持|待测|待填|待填|待填|NOT VERIFIED|
|J3 Curious Concept|数字精度|J02/J02a–d|保留数字词元或明确拒绝风险，记录变化|待测|待填|待填|待填|NOT VERIFIED|
|J3 Curious Concept|前导零|J03/J07c|字符串保留， 非法 JSON 数字拒绝|待测|待填|待填|待填|NOT VERIFIED|
|J3 Curious Concept|空值与缺失|J04|明确类型与空值合并|待测|待填|待填|待填|NOT VERIFIED|
|J3 Curious Concept|重复键|J05|测试拒绝或覆盖及提示|待测|待填|待填|待填|NOT VERIFIED|
|J3 Curious Concept|嵌套对象|J06|结构或列映射符合选择|待测|待填|待填|待填|NOT VERIFIED|
|J3 Curious Concept|错误定位|J07a–c/J05|拒绝和实际检测点分别比较|待测|待填|待填|待填|NOT VERIFIED|
|J3 Curious Concept|复制与下载|J01/J02|复制及下载独立匹配|待测|待填|待填|待填|NOT VERIFIED|
|J3 Curious Concept|移动操作|J01/J07b|完成操作、查看结果、记录软键盘及焦点|待测|待填|待填|待填|NOT VERIFIED|
|J3 Curious Concept|网络传输|J03/J06|记录合成标记是否出站及未知范围|待测|待填|待填|待填|NOT VERIFIED|
|J4 JSON FYI|基本输入输出|J01|正确输出及原始输入保持|待测|待填|待填|待填|NOT VERIFIED|
|J4 JSON FYI|数字精度|J02/J02a–d|保留数字词元或明确拒绝风险，记录变化|待测|待填|待填|待填|NOT VERIFIED|
|J4 JSON FYI|前导零|J03/J07c|字符串保留， 非法 JSON 数字拒绝|待测|待填|待填|待填|NOT VERIFIED|
|J4 JSON FYI|空值与缺失|J04|明确类型与空值合并|待测|待填|待填|待填|NOT VERIFIED|
|J4 JSON FYI|重复键|J05|测试拒绝或覆盖及提示|待测|待填|待填|待填|NOT VERIFIED|
|J4 JSON FYI|嵌套对象|J06|结构或列映射符合选择|待测|待填|待填|待填|NOT VERIFIED|
|J4 JSON FYI|错误定位|J07a–c/J05|拒绝和实际检测点分别比较|待测|待填|待填|待填|NOT VERIFIED|
|J4 JSON FYI|复制与下载|J01/J02|复制及下载独立匹配|待测|待填|待填|待填|NOT VERIFIED|
|J4 JSON FYI|移动操作|J01/J07b|完成操作、查看结果、记录软键盘及焦点|待测|待填|待填|待填|NOT VERIFIED|
|J4 JSON FYI|网络传输|J03/J06|记录合成标记是否出站及未知范围|待测|待填|待填|待填|NOT VERIFIED|
|J5 CodeBeautify|基本输入输出|J01|正确输出及原始输入保持|待测|待填|待填|待填|NOT VERIFIED|
|J5 CodeBeautify|数字精度|J02/J02a–d|保留数字词元或明确拒绝风险，记录变化|待测|待填|待填|待填|NOT VERIFIED|
|J5 CodeBeautify|前导零|J03/J07c|字符串保留， 非法 JSON 数字拒绝|待测|待填|待填|待填|NOT VERIFIED|
|J5 CodeBeautify|空值与缺失|J04|明确类型与空值合并|待测|待填|待填|待填|NOT VERIFIED|
|J5 CodeBeautify|重复键|J05|测试拒绝或覆盖及提示|待测|待填|待填|待填|NOT VERIFIED|
|J5 CodeBeautify|嵌套对象|J06|结构或列映射符合选择|待测|待填|待填|待填|NOT VERIFIED|
|J5 CodeBeautify|错误定位|J07a–c/J05|拒绝和实际检测点分别比较|待测|待填|待填|待填|NOT VERIFIED|
|J5 CodeBeautify|复制与下载|J01/J02|复制及下载独立匹配|待测|待填|待填|待填|NOT VERIFIED|
|J5 CodeBeautify|移动操作|J01/J07b|完成操作、查看结果、记录软键盘及焦点|待测|待填|待填|待填|NOT VERIFIED|
|J5 CodeBeautify|网络传输|J03/J06|记录合成标记是否出站及未知范围|待测|待填|待填|待填|NOT VERIFIED|
|C1 ConvertCSV|基本输入输出|C01|正确输出及原始输入保持|待测|待填|待填|待填|NOT VERIFIED|
|C1 ConvertCSV|数字精度|C02/C04|保留数字词元或明确拒绝风险，记录变化|待测|待填|待填|待填|NOT VERIFIED|
|C1 ConvertCSV|前导零|C01/C02|字符串保留， 非法 JSON 数字拒绝|待测|待填|待填|待填|NOT VERIFIED|
|C1 ConvertCSV|空值与缺失|C03/C04|明确类型与空值合并|待测|待填|待填|待填|NOT VERIFIED|
|C1 ConvertCSV|重复键|C07a/C08|测试拒绝或覆盖及提示|待测|待填|待填|待填|NOT VERIFIED|
|C1 ConvertCSV|嵌套对象|C06|结构或列映射符合选择|待测|待填|待填|待填|NOT VERIFIED|
|C1 ConvertCSV|错误定位|C07a–c/C08|拒绝和实际检测点分别比较|待测|待填|待填|待填|NOT VERIFIED|
|C1 ConvertCSV|复制与下载|C05/C06|复制及下载独立匹配|待测|待填|待填|待填|NOT VERIFIED|
|C1 ConvertCSV|移动操作|C05/C06|完成操作、查看结果、记录软键盘及焦点|待测|待填|待填|待填|NOT VERIFIED|
|C1 ConvertCSV|网络传输|C02/C05|记录合成标记是否出站及未知范围|待测|待填|待填|待填|NOT VERIFIED|
|C2 CSVJSON|基本输入输出|C01|正确输出及原始输入保持|待测|待填|待填|待填|NOT VERIFIED|
|C2 CSVJSON|数字精度|C02/C04|保留数字词元或明确拒绝风险，记录变化|待测|待填|待填|待填|NOT VERIFIED|
|C2 CSVJSON|前导零|C01/C02|字符串保留， 非法 JSON 数字拒绝|待测|待填|待填|待填|NOT VERIFIED|
|C2 CSVJSON|空值与缺失|C03/C04|明确类型与空值合并|待测|待填|待填|待填|NOT VERIFIED|
|C2 CSVJSON|重复键|C07a/C08|测试拒绝或覆盖及提示|待测|待填|待填|待填|NOT VERIFIED|
|C2 CSVJSON|嵌套对象|C06|结构或列映射符合选择|待测|待填|待填|待填|NOT VERIFIED|
|C2 CSVJSON|错误定位|C07a–c/C08|拒绝和实际检测点分别比较|待测|待填|待填|待填|NOT VERIFIED|
|C2 CSVJSON|复制与下载|C05/C06|复制及下载独立匹配|待测|待填|待填|待填|NOT VERIFIED|
|C2 CSVJSON|移动操作|C05/C06|完成操作、查看结果、记录软键盘及焦点|待测|待填|待填|待填|NOT VERIFIED|
|C2 CSVJSON|网络传输|C02/C05|记录合成标记是否出站及未知范围|待测|待填|待填|待填|NOT VERIFIED|
|C3 TableConvert|基本输入输出|C01|正确输出及原始输入保持|待测|待填|待填|待填|NOT VERIFIED|
|C3 TableConvert|数字精度|C02/C04|保留数字词元或明确拒绝风险，记录变化|待测|待填|待填|待填|NOT VERIFIED|
|C3 TableConvert|前导零|C01/C02|字符串保留， 非法 JSON 数字拒绝|待测|待填|待填|待填|NOT VERIFIED|
|C3 TableConvert|空值与缺失|C03/C04|明确类型与空值合并|待测|待填|待填|待填|NOT VERIFIED|
|C3 TableConvert|重复键|C07a/C08|测试拒绝或覆盖及提示|待测|待填|待填|待填|NOT VERIFIED|
|C3 TableConvert|嵌套对象|C06|结构或列映射符合选择|待测|待填|待填|待填|NOT VERIFIED|
|C3 TableConvert|错误定位|C07a–c/C08|拒绝和实际检测点分别比较|待测|待填|待填|待填|NOT VERIFIED|
|C3 TableConvert|复制与下载|C05/C06|复制及下载独立匹配|待测|待填|待填|待填|NOT VERIFIED|
|C3 TableConvert|移动操作|C05/C06|完成操作、查看结果、记录软键盘及焦点|待测|待填|待填|待填|NOT VERIFIED|
|C3 TableConvert|网络传输|C02/C05|记录合成标记是否出站及未知范围|待测|待填|待填|待填|NOT VERIFIED|
|C4 Browserling|基本输入输出|C01|正确输出及原始输入保持|待测|待填|待填|待填|NOT VERIFIED|
|C4 Browserling|数字精度|C02/C04|保留数字词元或明确拒绝风险，记录变化|待测|待填|待填|待填|NOT VERIFIED|
|C4 Browserling|前导零|C01/C02|字符串保留， 非法 JSON 数字拒绝|待测|待填|待填|待填|NOT VERIFIED|
|C4 Browserling|空值与缺失|C03/C04|明确类型与空值合并|待测|待填|待填|待填|NOT VERIFIED|
|C4 Browserling|重复键|C07a/C08|测试拒绝或覆盖及提示|待测|待填|待填|待填|NOT VERIFIED|
|C4 Browserling|嵌套对象|C06|结构或列映射符合选择|待测|待填|待填|待填|NOT VERIFIED|
|C4 Browserling|错误定位|C07a–c/C08|拒绝和实际检测点分别比较|待测|待填|待填|待填|NOT VERIFIED|
|C4 Browserling|复制与下载|C05/C06|复制及下载独立匹配|待测|待填|待填|待填|NOT VERIFIED|
|C4 Browserling|移动操作|C05/C06|完成操作、查看结果、记录软键盘及焦点|待测|待填|待填|待填|NOT VERIFIED|
|C4 Browserling|网络传输|C02/C05|记录合成标记是否出站及未知范围|待测|待填|待填|待填|NOT VERIFIED|
|C5 JSONFormatter.org|基本输入输出|C01|正确输出及原始输入保持|待测|待填|待填|待填|NOT VERIFIED|
|C5 JSONFormatter.org|数字精度|C02/C04|保留数字词元或明确拒绝风险，记录变化|待测|待填|待填|待填|NOT VERIFIED|
|C5 JSONFormatter.org|前导零|C01/C02|字符串保留， 非法 JSON 数字拒绝|待测|待填|待填|待填|NOT VERIFIED|
|C5 JSONFormatter.org|空值与缺失|C03/C04|明确类型与空值合并|待测|待填|待填|待填|NOT VERIFIED|
|C5 JSONFormatter.org|重复键|C07a/C08|测试拒绝或覆盖及提示|待测|待填|待填|待填|NOT VERIFIED|
|C5 JSONFormatter.org|嵌套对象|C06|结构或列映射符合选择|待测|待填|待填|待填|NOT VERIFIED|
|C5 JSONFormatter.org|错误定位|C07a–c/C08|拒绝和实际检测点分别比较|待测|待填|待填|待填|NOT VERIFIED|
|C5 JSONFormatter.org|复制与下载|C05/C06|复制及下载独立匹配|待测|待填|待填|待填|NOT VERIFIED|
|C5 JSONFormatter.org|移动操作|C05/C06|完成操作、查看结果、记录软键盘及焦点|待测|待填|待填|待填|NOT VERIFIED|
|C5 JSONFormatter.org|网络传输|C02/C05|记录合成标记是否出站及未知范围|待测|待填|待填|待填|NOT VERIFIED|


## 单次执行记录模板

|run ID|产品/URL|用例与模式|样本 SHA-256|预期|实际原始输出/错误|原文/数值/类型/空值/诊断分类|浏览器与设备|日期|证据位置|状态|
|---|---|---|---|---|---|---|---|---|---|---|
|待填|待填|待填|待填|引用上表|待测|待测|待填|待填|待填|NOT VERIFIED|

工具参考基线来自 [017 验收](../verification/080-english-market-validation.md) 的 77 项及现有 unit tests。该基线只用于参考判定。正式竞品实测尚未执行，账户或执行访问条件 BLOCKED。
