# C4 Browserling · 019A 执行记录

2026-12-24，Chrome 159.0.8154.113，macOS 27.0 (26A428)，1440×900，独立浏览器上下文。移动真机 BLOCKED。样本及参考来源为 [081 矩阵](../english-competitor-test-matrix.md)，原始样本未改写。

|任务|输入编号|状态|实测观察|证据 ID（相对文件）|
|---|---|---|---|---|
|基本输入输出|C01|FAIL|关闭公开促销弹窗后正常转换，但 00123→123|[C4-close-run.json](C4-close-run.json)|
|数字精度|C02/C04|FAIL|正反长整数舍入、前导零及负零变化|[C4-close-run.json](C4-close-run.json)|
|前导零|C01/C02|FAIL|00123→123|[C4-close-run.json](C4-close-run.json)|
|空值与缺失|C03/C04|FAIL|C03 literal null 保留但ID类型改变；反向 null/缺失空值合并|[C4-close-run.json](C4-close-run.json)|
|重复键|C07a/C08|FAIL|重复表头、重复 JSON 键均后值覆盖|[C4-close-run.json](C4-close-run.json)|
|嵌套对象|C06|FAIL|对象作为 JSON 文本，长整数舍入|[C4-close-run.json](C4-close-run.json)|
|错误定位|C07a–c/C08|FAIL|C07c 额外 field3；C07b 原样返回但诊断未抓取|[C4-close-run.json](C4-close-run.json)|
|复制与下载|C05/C06|NOT SUPPORTED|复制实际匹配；两个单输入框工具只见 Convert 和 Copy，无下载功能入口|[C4-close-run.json](C4-close-run.json) · [C4-visibility.png](C4-visibility.png)|
|移动操作|C05/C06|BLOCKED|无可用真实 iPhone/Android，桌面视口不计真机|[C4-0-probe.json](C4-0-probe.json)|
|网络传输|C02/C05|NOT VERIFIED|观测 220 条请求或帧，0 条合成标记命中，4 条显式未知载荷；匹配器/覆盖局限仍在|[C4-targeted-network.json](C4-targeted-network.json) · [C4-0-network.json](C4-0-network.json) · [C4-close-network.json](C4-close-network.json) · [C4-0-paste-network.json](C4-0-paste-network.json)|

## 截图及原始证据索引

- [C4-close-C01.png](C4-close-C01.png)
- [C4-close-C06.png](C4-close-C06.png)
- [C4-visibility.png](C4-visibility.png)
- [C4-0-network.json](C4-0-network.json)
- [C4-0-paste-network.json](C4-0-paste-network.json)
- [C4-0-paste-run.json](C4-0-paste-run.json)
- [C4-0-probe.json](C4-0-probe.json)
- [C4-0-run.json](C4-0-run.json)
- [C4-close-network.json](C4-close-network.json)
- [C4-close-run.json](C4-close-run.json)
- [C4-targeted-network.json](C4-targeted-network.json)
- [C4-targeted.json](C4-targeted.json)

## FAIL / BLOCKED

- FAIL · 基本输入输出 · 关闭公开促销弹窗后正常转换，但 00123→123
- FAIL · 数字精度 · 正反长整数舍入、前导零及负零变化
- FAIL · 前导零 · 00123→123
- FAIL · 空值与缺失 · C03 literal null 保留但ID类型改变；反向 null/缺失空值合并
- FAIL · 重复键 · 重复表头、重复 JSON 键均后值覆盖
- FAIL · 嵌套对象 · 对象作为 JSON 文本，长整数舍入
- FAIL · 错误定位 · C07c 额外 field3；C07b 原样返回但诊断未抓取
- BLOCKED · 移动操作 · 无可用真实 iPhone/Android，桌面视口不计真机
