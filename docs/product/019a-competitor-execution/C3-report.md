# C3 TableConvert · 019A 执行记录

2026-12-24，Chrome 159.0.8154.113，macOS 27.0 (26A428)，1440×900，独立浏览器上下文。移动真机 BLOCKED。样本及参考来源为 [081 矩阵](../english-competitor-test-matrix.md)，原始样本未改写。

|任务|输入编号|状态|实测观察|证据 ID（相对文件）|
|---|---|---|---|---|
|基本输入输出|C01|PASS|实际粘贴后正确对象数组；首轮 fill 空表结果保留|[C3-0-paste-run.json](C3-0-paste-run.json)|
|数字精度|C02/C04|FAIL|C02 字符串词元全部保持；C04 反向长整数舍入|[C3-0-paste-run.json](C3-0-paste-run.json) · [C3-1-paste-run.json](C3-1-paste-run.json)|
|前导零|C01/C02|PASS|C01/C02 前导零保留|[C3-0-paste-run.json](C3-0-paste-run.json)|
|空值与缺失|C03/C04|PASS|C03 空串/字面null保持；C04 CSV null 文本、空与缺失合并符合参考语义，长整数失败另计|[C3-0-paste-run.json](C3-0-paste-run.json) · [C3-1-paste-run.json](C3-1-paste-run.json)|
|重复键|C07a/C08|FAIL|重复表头后值覆盖；JSON 重复键后值覆盖|[C3-0-paste-run.json](C3-0-paste-run.json) · [C3-1-paste-run.json](C3-1-paste-run.json)|
|嵌套对象|C06|FAIL|反向对象成为 [object Object]，长整数舍入|[C3-1-paste-run.json](C3-1-paste-run.json)|
|错误定位|C07a–c/C08|FAIL|C07b 旧输出残留，C07c 额外空名列；严格诊断目标失败|[C3-0-paste-run.json](C3-0-paste-run.json)|
|复制与下载|C05/C06|NOT VERIFIED|正确 C01 输出的复制匹配；下载与当前结果匹配但该次自动粘贴得到空表，正确样本下载待证实|[C3-0-paste-run.json](C3-0-paste-run.json) · [C3-delivery.json](C3-delivery.json)|
|移动操作|C05/C06|BLOCKED|无可用真实 iPhone/Android，桌面视口不计真机|[C3-0-probe.json](C3-0-probe.json)|
|网络传输|C02/C05|NOT VERIFIED|观测 1713 条请求或帧，0 条合成标记命中，0 条显式未知载荷；匹配器/覆盖局限仍在|[C3-1-network.json](C3-1-network.json) · [C3-0-paste-network.json](C3-0-paste-network.json) · [C3-0-network.json](C3-0-network.json) · [C3-1-paste-network.json](C3-1-paste-network.json) · [C3-delivery-network.json](C3-delivery-network.json)|

## 截图及原始证据索引

- [C3-0-C01.png](C3-0-C01.png)
- [C3-0-paste-C01.png](C3-0-paste-C01.png)
- [C3-1-C06.png](C3-1-C06.png)
- [C3-1-paste-C06.png](C3-1-paste-C06.png)
- [C3-0-network.json](C3-0-network.json)
- [C3-0-paste-network.json](C3-0-paste-network.json)
- [C3-0-paste-run.json](C3-0-paste-run.json)
- [C3-0-probe.json](C3-0-probe.json)
- [C3-0-run.json](C3-0-run.json)
- [C3-1-network.json](C3-1-network.json)
- [C3-1-paste-network.json](C3-1-paste-network.json)
- [C3-1-paste-run.json](C3-1-paste-run.json)
- [C3-1-probe.json](C3-1-probe.json)
- [C3-1-run.json](C3-1-run.json)
- [C3-delivery-network.json](C3-delivery-network.json)
- [C3-delivery.json](C3-delivery.json)

## FAIL / BLOCKED

- FAIL · 数字精度 · C02 字符串词元全部保持；C04 反向长整数舍入
- FAIL · 重复键 · 重复表头后值覆盖；JSON 重复键后值覆盖
- FAIL · 嵌套对象 · 反向对象成为 [object Object]，长整数舍入
- FAIL · 错误定位 · C07b 旧输出残留，C07c 额外空名列；严格诊断目标失败
- BLOCKED · 移动操作 · 无可用真实 iPhone/Android，桌面视口不计真机
