# C1 ConvertCSV · 019A 执行记录

2026-12-24，Chrome 159.0.8154.113，macOS 27.0 (26A428)，1440×900，独立浏览器上下文。移动真机 BLOCKED。样本及参考来源为 [081 矩阵](../english-competitor-test-matrix.md)，原始样本未改写。

|任务|输入编号|状态|实测观察|证据 ID（相对文件）|
|---|---|---|---|---|
|基本输入输出|C01|FAIL|默认 C01 的 00123 推断为数字123，note正确|[C1-0-run.json](C1-0-run.json)|
|数字精度|C02/C04|FAIL|C02 部分列转为数字并规范化；C04 长整数舍入|[C1-0-run.json](C1-0-run.json) · [C1-1-run.json](C1-1-run.json)|
|前导零|C01/C02|FAIL|C01 前导零丢失，C02 ID列保留字符串|[C1-0-run.json](C1-0-run.json)|
|空值与缺失|C03/C04|FAIL|null 文本转 null，C04 null/空串/缺失均空，长整数舍入|[C1-0-run.json](C1-0-run.json) · [C1-1-run.json](C1-1-run.json)|
|重复键|C07a/C08|FAIL|重复表头生成数组（界面说明该行为），反向重复键后值覆盖|[C1-0-run.json](C1-0-run.json) · [C1-1-run.json](C1-1-run.json)|
|嵌套对象|C06|FAIL|嵌套列 user/code，长整数舍入、null 变空；不要求列分隔符一致但值丢失|[C1-1-run.json](C1-1-run.json)|
|错误定位|C07a–c/C08|FAIL|C07b 未闭合引号仍转换、C07c 新增 FIELD3；严格拒绝目标不满足|[C1-0-run.json](C1-0-run.json)|
|复制与下载|C05/C06|FAIL|实际复制匹配；下载 UTF-8 内容一致至换行归一化，但默认 CRLF 与编辑器 LF 的字节不符；不是数据内容损坏|[C1-0-run.json](C1-0-run.json) · [C1-0-paste-run.json](C1-0-paste-run.json) · [C1-1-run.json](C1-1-run.json)|
|移动操作|C05/C06|BLOCKED|无可用真实 iPhone/Android，桌面视口不计真机|[C1-0-probe.json](C1-0-probe.json)|
|网络传输|C02/C05|NOT VERIFIED|观测 207 条请求或帧，0 条合成标记命中，0 条显式未知载荷；匹配器/覆盖局限仍在|[C1-0-network.json](C1-0-network.json) · [C1-1-paste-network.json](C1-1-paste-network.json) · [C1-1-network.json](C1-1-network.json) · [C1-0-paste-network.json](C1-0-paste-network.json)|

## 截图及原始证据索引

- [C1-0-C01.png](C1-0-C01.png)
- [C1-0-paste-C01.png](C1-0-paste-C01.png)
- [C1-1-C06.png](C1-1-C06.png)
- [C1-1-paste-C06.png](C1-1-paste-C06.png)
- [C1-0-network.json](C1-0-network.json)
- [C1-0-paste-network.json](C1-0-paste-network.json)
- [C1-0-paste-run.json](C1-0-paste-run.json)
- [C1-0-probe.json](C1-0-probe.json)
- [C1-0-run.json](C1-0-run.json)
- [C1-1-network.json](C1-1-network.json)
- [C1-1-paste-network.json](C1-1-paste-network.json)
- [C1-1-paste-run.json](C1-1-paste-run.json)
- [C1-1-probe.json](C1-1-probe.json)
- [C1-1-run.json](C1-1-run.json)

## FAIL / BLOCKED

- FAIL · 基本输入输出 · 默认 C01 的 00123 推断为数字123，note正确
- FAIL · 数字精度 · C02 部分列转为数字并规范化；C04 长整数舍入
- FAIL · 前导零 · C01 前导零丢失，C02 ID列保留字符串
- FAIL · 空值与缺失 · null 文本转 null，C04 null/空串/缺失均空，长整数舍入
- FAIL · 重复键 · 重复表头生成数组（界面说明该行为），反向重复键后值覆盖
- FAIL · 嵌套对象 · 嵌套列 user/code，长整数舍入、null 变空；不要求列分隔符一致但值丢失
- FAIL · 错误定位 · C07b 未闭合引号仍转换、C07c 新增 FIELD3；严格拒绝目标不满足
- FAIL · 复制与下载 · 实际复制匹配；下载 UTF-8 内容一致至换行归一化，但默认 CRLF 与编辑器 LF 的字节不符；不是数据内容损坏
- BLOCKED · 移动操作 · 无可用真实 iPhone/Android，桌面视口不计真机
