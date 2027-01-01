# J1 JSONLint · 019A 执行记录

2026-12-24，Chrome 159.0.8154.113，macOS 27.0 (26A428)，1440×900，独立浏览器上下文。移动真机 BLOCKED。样本及参考来源为 [081 矩阵](../english-competitor-test-matrix.md)，原始样本未改写。

|任务|输入编号|状态|实测观察|证据 ID（相对文件）|
|---|---|---|---|---|
|基本输入输出|J01|FAIL|格式化后复制得到正确结构，单编辑器替换原文，原文保留条件不满足|[J1-format-run.json](J1-format-run.json)|
|数字精度|J02/J02a–d|FAIL|长整数 9007199254740992，尾零、指数、负零规范化；拆分及额外模式未完成|[J1-format-run.json](J1-format-run.json)|
|前导零|J03/J07c|NOT VERIFIED|字符串 00123 保留，非法前导零输入原样返回，拒绝状态不明确|[J1-format-run.json](J1-format-run.json)|
|空值与缺失|J04|PASS|null、空串、缺失均保留|[J1-format-run.json](J1-format-run.json)|
|重复键|J05|FAIL|重复键后值覆盖，未证实明确拒绝|[J1-format-run.json](J1-format-run.json)|
|嵌套对象|J06|PASS|Unicode 语义和嵌套保持|[J1-format-run.json](J1-format-run.json)|
|错误定位|J07a–c/J05|NOT VERIFIED|非法输入原样返回，定位未读到|[J1-format-run.json](J1-format-run.json)|
|复制与下载|J01/J02|NOT VERIFIED|复制取得正确文本；独立编辑器匹配及下载未确认|[J1-format-run.json](J1-format-run.json)|
|移动操作|J01/J07b|BLOCKED|无可用真实 iPhone/Android，桌面视口不计真机|[J1-0-probe.json](J1-0-probe.json)|
|网络传输|J03/J06|NOT VERIFIED|观测 1429 条请求或帧，0 条合成标记命中，0 条显式未知载荷；匹配器/覆盖局限仍在|[J1-format-network.json](J1-format-network.json) · [J1-0-network.json](J1-0-network.json)|

## 截图及原始证据索引

- [J1-0-J01.png](J1-0-J01.png)
- [J1-format-J01.png](J1-format-J01.png)
- [J1-0-network.json](J1-0-network.json)
- [J1-0-probe.json](J1-0-probe.json)
- [J1-0-run.json](J1-0-run.json)
- [J1-format-network.json](J1-format-network.json)
- [J1-format-run.json](J1-format-run.json)

## FAIL / BLOCKED

- FAIL · 基本输入输出 · 格式化后复制得到正确结构，单编辑器替换原文，原文保留条件不满足
- FAIL · 数字精度 · 长整数 9007199254740992，尾零、指数、负零规范化；拆分及额外模式未完成
- FAIL · 重复键 · 重复键后值覆盖，未证实明确拒绝
- BLOCKED · 移动操作 · 无可用真实 iPhone/Android，桌面视口不计真机
