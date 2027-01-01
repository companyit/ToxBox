# C2 CSVJSON · 019A 执行记录

2026-12-24，Chrome 159.0.8154.113，macOS 27.0 (26A428)，1440×900，独立浏览器上下文。移动真机 BLOCKED。样本及参考来源为 [081 矩阵](../english-competitor-test-matrix.md)，原始样本未改写。

|任务|输入编号|状态|实测观察|证据 ID（相对文件）|
|---|---|---|---|---|
|基本输入输出|C01|PASS|C01 对象数组与字符串 ID 正确，复制与文件一致|[C2-0-run.json](C2-0-run.json)|
|数字精度|C02/C04|FAIL|C02 值列数值化，C04 长整数舍入|[C2-0-paste-run.json](C2-0-paste-run.json) · [C2-1-paste-run.json](C2-1-paste-run.json)|
|前导零|C01/C02|PASS|C01/C02 ID前导零保持|[C2-0-paste-run.json](C2-0-paste-run.json)|
|空值与缺失|C03/C04|FAIL|C03 字面 null 转 null；C04 可用引号区分空串和缺失但长整数舍入|[C2-0-paste-run.json](C2-0-paste-run.json) · [C2-1-paste-run.json](C2-1-paste-run.json)|
|重复键|C07a/C08|FAIL|重复表头自动改 id__1，JSON 重复键后值覆盖|[C2-0-paste-run.json](C2-0-paste-run.json) · [C2-1-paste-run.json](C2-1-paste-run.json)|
|嵌套对象|C06|FAIL|嵌套对象作为 JSON 文本但长整数舍入，未测独立展开选项|[C2-1-paste-run.json](C2-1-paste-run.json)|
|错误定位|C07a–c/C08|FAIL|C07b 接受未闭合引号、C07c 丢弃额外列；严格拒绝目标失败|[C2-0-paste-run.json](C2-0-paste-run.json)|
|复制与下载|C05/C06|PASS|C01 输出复制与正常下载同字节；独立编辑器未直接读取|[C2-0-run.json](C2-0-run.json)|
|移动操作|C05/C06|BLOCKED|无可用真实 iPhone/Android，桌面视口不计真机|[C2-0-probe.json](C2-0-probe.json)|
|网络传输|C02/C05|NOT VERIFIED|观测 267 条请求或帧，0 条合成标记命中，2 条显式未知载荷；匹配器/覆盖局限仍在|[C2-0-paste-network.json](C2-0-paste-network.json) · [C2-0-network.json](C2-0-network.json) · [C2-1-network.json](C2-1-network.json) · [C2-1-paste-network.json](C2-1-paste-network.json)|

## 截图及原始证据索引

- [C2-0-C01.png](C2-0-C01.png)
- [C2-0-paste-C01.png](C2-0-paste-C01.png)
- [C2-1-paste-C06.png](C2-1-paste-C06.png)
- [C2-0-network.json](C2-0-network.json)
- [C2-0-paste-network.json](C2-0-paste-network.json)
- [C2-0-paste-run.json](C2-0-paste-run.json)
- [C2-0-probe.json](C2-0-probe.json)
- [C2-0-run.json](C2-0-run.json)
- [C2-1-network.json](C2-1-network.json)
- [C2-1-paste-network.json](C2-1-paste-network.json)
- [C2-1-paste-run.json](C2-1-paste-run.json)
- [C2-1-probe.json](C2-1-probe.json)
- [C2-1-run.json](C2-1-run.json)

## FAIL / BLOCKED

- FAIL · 数字精度 · C02 值列数值化，C04 长整数舍入
- FAIL · 空值与缺失 · C03 字面 null 转 null；C04 可用引号区分空串和缺失但长整数舍入
- FAIL · 重复键 · 重复表头自动改 id__1，JSON 重复键后值覆盖
- FAIL · 嵌套对象 · 嵌套对象作为 JSON 文本但长整数舍入，未测独立展开选项
- FAIL · 错误定位 · C07b 接受未闭合引号、C07c 丢弃额外列；严格拒绝目标失败
- BLOCKED · 移动操作 · 无可用真实 iPhone/Android，桌面视口不计真机
