# J2 JSONFormatter.org · 019A 执行记录

2026-12-24，Chrome 159.0.8154.113，macOS 27.0 (26A428)，1440×900，独立浏览器上下文。移动真机 BLOCKED。样本及参考来源为 [081 矩阵](../english-competitor-test-matrix.md)，原始样本未改写。

|任务|输入编号|状态|实测观察|证据 ID（相对文件）|
|---|---|---|---|---|
|基本输入输出|J01|PASS|格式化正确，输入和输出独立|[J2-format-run.json](J2-format-run.json)|
|数字精度|J02/J02a–d|FAIL|默认 9007199254740993→9007199254740992，1.2300→1.23，1e3→1000，-0→0；四个拆分同样观察|[J2-0-run.json](J2-0-run.json)|
|前导零|J03/J07c|PASS|字符串前导零保留；非法 JSON 前导零被拒|[J2-0-run.json](J2-0-run.json)|
|空值与缺失|J04|PASS|null、空串、缺失保持|[J2-0-run.json](J2-0-run.json)|
|重复键|J05|FAIL|重复键后值覆盖|[J2-0-run.json](J2-0-run.json)|
|嵌套对象|J06|PASS|嵌套和 Unicode 解码值相同，转义写法变化|[J2-0-run.json](J2-0-run.json)|
|错误定位|J07a–c/J05|NOT VERIFIED|三非法样本拒绝并报告行号和插入符；列基数/UTF-16 未确认|[J2-0-run.json](J2-0-run.json)|
|复制与下载|J01/J02|PASS|J01 实际选择复制及下载，UTF-8 原文均匹配|[J2-delivery.json](J2-delivery.json)|
|移动操作|J01/J07b|BLOCKED|无可用真实 iPhone/Android，桌面视口不计真机|[J2-0-probe.json](J2-0-probe.json)|
|网络传输|J03/J06|NOT VERIFIED|观测 305 条请求或帧，0 条合成标记命中，3 条显式未知载荷；匹配器/覆盖局限仍在|[J2-0-network.json](J2-0-network.json) · [J2-format-network.json](J2-format-network.json) · [J2-delivery-network.json](J2-delivery-network.json)|

## 截图及原始证据索引

- [J2-0-J01.png](J2-0-J01.png)
- [J2-format-J01.png](J2-format-J01.png)
- [J2-0-network.json](J2-0-network.json)
- [J2-0-probe.json](J2-0-probe.json)
- [J2-0-run.json](J2-0-run.json)
- [J2-delivery-network.json](J2-delivery-network.json)
- [J2-delivery.json](J2-delivery.json)
- [J2-format-network.json](J2-format-network.json)
- [J2-format-run.json](J2-format-run.json)

## FAIL / BLOCKED

- FAIL · 数字精度 · 默认 9007199254740993→9007199254740992，1.2300→1.23，1e3→1000，-0→0；四个拆分同样观察
- FAIL · 重复键 · 重复键后值覆盖
- BLOCKED · 移动操作 · 无可用真实 iPhone/Android，桌面视口不计真机
