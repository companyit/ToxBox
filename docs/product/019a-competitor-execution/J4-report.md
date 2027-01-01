# J4 JSON FYI · 019A 执行记录

2026-12-24，Chrome 159.0.8154.113，macOS 27.0 (26A428)，1440×900，独立浏览器上下文。移动真机 BLOCKED。样本及参考来源为 [081 矩阵](../english-competitor-test-matrix.md)，原始样本未改写。

|任务|输入编号|状态|实测观察|证据 ID（相对文件）|
|---|---|---|---|---|
|基本输入输出|J01|NOT VERIFIED|J01 Minify 后内容与原本已压缩的输入一致，验证状态有效；Format 独立输出未观察到|[J4-0-run.json](J4-0-run.json)|
|数字精度|J02/J02a–d|PASS|J02 及四个拆分压缩后词元均保持，长整数警告；独立格式化输出待验证|[J4-0-run.json](J4-0-run.json)|
|前导零|J03/J07c|PASS|字符串保留，非法数字前导零报告错误|[J4-0-run.json](J4-0-run.json)|
|空值与缺失|J04|PASS|null、空串、缺失保持|[J4-0-run.json](J4-0-run.json)|
|重复键|J05|FAIL|保留重复键并给 lint warning，严格拒绝目标未满足|[J4-0-run.json](J4-0-run.json)|
|嵌套对象|J06|PASS|嵌套和 Unicode 词元保持|[J4-0-run.json](J4-0-run.json)|
|错误定位|J07a–c/J05|PASS|J07a 第1行6列、J07b 第3行8列、J07c 第1行6列错误反馈；复杂 Unicode 坐标未测|[J4-0-run.json](J4-0-run.json)|
|复制与下载|J01/J02|PASS|J01 复制及下载字节匹配|[J4-delivery.json](J4-delivery.json)|
|移动操作|J01/J07b|BLOCKED|无可用真实 iPhone/Android，桌面视口不计真机|[J4-0-probe.json](J4-0-probe.json)|
|网络传输|J03/J06|NOT VERIFIED|观测 71 条请求或帧，0 条合成标记命中，4 条显式未知载荷；匹配器/覆盖局限仍在|[J4-delivery-network.json](J4-delivery-network.json) · [J4-0-network.json](J4-0-network.json) · [J4-format-network.json](J4-format-network.json) · [J4-targeted-network.json](J4-targeted-network.json)|

## 截图及原始证据索引

- [J4-0-J01.png](J4-0-J01.png)
- [J4-0-network.json](J4-0-network.json)
- [J4-0-probe.json](J4-0-probe.json)
- [J4-0-run.json](J4-0-run.json)
- [J4-delivery-network.json](J4-delivery-network.json)
- [J4-delivery.json](J4-delivery.json)
- [J4-format-network.json](J4-format-network.json)
- [J4-format-run.json](J4-format-run.json)
- [J4-targeted-network.json](J4-targeted-network.json)
- [J4-targeted.json](J4-targeted.json)

## FAIL / BLOCKED

- FAIL · 重复键 · 保留重复键并给 lint warning，严格拒绝目标未满足
- BLOCKED · 移动操作 · 无可用真实 iPhone/Android，桌面视口不计真机
