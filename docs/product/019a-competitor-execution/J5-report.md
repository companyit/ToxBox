# J5 CodeBeautify · 019A 执行记录

2026-12-24，Chrome 159.0.8154.113，macOS 27.0 (26A428)，1440×900，独立浏览器上下文。移动真机 BLOCKED。样本及参考来源为 [081 矩阵](../english-competitor-test-matrix.md)，原始样本未改写。

|任务|输入编号|状态|实测观察|证据 ID（相对文件）|
|---|---|---|---|---|
|基本输入输出|J01|PASS|格式化结果正确、两编辑器独立|[J5-format-run.json](J5-format-run.json)|
|数字精度|J02/J02a–d|FAIL|默认模式长整数舍入，四个子样本规范化；Big Num 选中后组合样本四词元精确保留，替代模式为 PASS|[J5-format-run.json](J5-format-run.json) · [J5-0-run.json](J5-0-run.json)|
|前导零|J03/J07c|NOT VERIFIED|字符串保留；非法前导零后旧结果仍可见，拒绝反馈未抓取|[J5-0-run.json](J5-0-run.json)|
|空值与缺失|J04|PASS|null、空串、缺失保持|[J5-0-run.json](J5-0-run.json)|
|重复键|J05|FAIL|默认后值覆盖；Big Num 重复键分支未确认|[J5-0-run.json](J5-0-run.json)|
|嵌套对象|J06|PASS|嵌套及 Unicode 解码语义一致|[J5-0-run.json](J5-0-run.json)|
|错误定位|J07a–c/J05|FAIL|J07a–c 仍展示上次 J06 输出，未捕获可靠诊断；旧结果清除目标未达成|[J5-0-run.json](J5-0-run.json)|
|复制与下载|J01/J02|PASS|J01 复制及下载语义/字节一致|[J5-delivery.json](J5-delivery.json)|
|移动操作|J01/J07b|BLOCKED|无可用真实 iPhone/Android，桌面视口不计真机|[J5-0-probe.json](J5-0-probe.json)|
|网络传输|J03/J06|NOT VERIFIED|观测 248 条请求或帧，0 条合成标记命中，3 条显式未知载荷；匹配器/覆盖局限仍在|[J5-0-network.json](J5-0-network.json) · [J5-format-network.json](J5-format-network.json) · [J5-delivery-network.json](J5-delivery-network.json)|

## 截图及原始证据索引

- [J5-0-J01.png](J5-0-J01.png)
- [J5-format-J01.png](J5-format-J01.png)
- [J5-0-network.json](J5-0-network.json)
- [J5-0-probe.json](J5-0-probe.json)
- [J5-0-run.json](J5-0-run.json)
- [J5-delivery-network.json](J5-delivery-network.json)
- [J5-delivery.json](J5-delivery.json)
- [J5-format-network.json](J5-format-network.json)
- [J5-format-run.json](J5-format-run.json)

## FAIL / BLOCKED

- FAIL · 数字精度 · 默认模式长整数舍入，四个子样本规范化；Big Num 选中后组合样本四词元精确保留，替代模式为 PASS
- FAIL · 重复键 · 默认后值覆盖；Big Num 重复键分支未确认
- FAIL · 错误定位 · J07a–c 仍展示上次 J06 输出，未捕获可靠诊断；旧结果清除目标未达成
- BLOCKED · 移动操作 · 无可用真实 iPhone/Android，桌面视口不计真机
