# C5 JSONFormatter.org · 019A 执行记录

2026-12-24，Chrome 159.0.8154.113，macOS 27.0 (26A428)，1440×900，独立浏览器上下文。移动真机 BLOCKED。样本及参考来源为 [081 矩阵](../english-competitor-test-matrix.md)，原始样本未改写。

|任务|输入编号|状态|实测观察|证据 ID（相对文件）|
|---|---|---|---|---|
|基本输入输出|C01|NOT VERIFIED|默认 Employees/Employee 包装，值正确；定制空根行名或纯数组未验|[C5-0-run.json](C5-0-run.json) · [C5-targeted.json](C5-targeted.json)|
|数字精度|C02/C04|NOT VERIFIED|CSV 正向四种数字词元与长 ID 全部保持；反向入口未在080确认，未测|[C5-0-run.json](C5-0-run.json)|
|前导零|C01/C02|PASS|CSV前导零保留|[C5-0-run.json](C5-0-run.json)|
|空值与缺失|C03/C04|NOT VERIFIED|CSV空字段和字面null正确；反向未测|[C5-0-run.json](C5-0-run.json)|
|重复键|C07a/C08|FAIL|重复表头后值覆盖；反向重复 JSON 键未测|[C5-0-run.json](C5-0-run.json)|
|嵌套对象|C06|NOT VERIFIED|反向未测|[C5-0-probe.json](C5-0-probe.json)|
|错误定位|C07a–c/C08|FAIL|C05 逗号引号多行拆错；C07b 接受未闭合引号、C07c 丢额外列|[C5-0-run.json](C5-0-run.json)|
|复制与下载|C05/C06|NOT VERIFIED|下载内容及摘要一致；选区复制未获得可靠编辑器文本|[C5-delivery.json](C5-delivery.json)|
|移动操作|C05/C06|BLOCKED|无可用真实 iPhone/Android，桌面视口不计真机|[C5-0-probe.json](C5-0-probe.json)|
|网络传输|C02/C05|NOT VERIFIED|观测 435 条请求或帧，0 条合成标记命中，4 条显式未知载荷；匹配器/覆盖局限仍在|[C5-0-network.json](C5-0-network.json) · [C5-targeted-network.json](C5-targeted-network.json) · [C5-0-paste-network.json](C5-0-paste-network.json) · [C5-delivery-network.json](C5-delivery-network.json)|

## 截图及原始证据索引

- [C5-0-C01.png](C5-0-C01.png)
- [C5-0-paste-C01.png](C5-0-paste-C01.png)
- [C5-0-network.json](C5-0-network.json)
- [C5-0-paste-network.json](C5-0-paste-network.json)
- [C5-0-paste-run.json](C5-0-paste-run.json)
- [C5-0-probe.json](C5-0-probe.json)
- [C5-0-run.json](C5-0-run.json)
- [C5-delivery-network.json](C5-delivery-network.json)
- [C5-delivery.json](C5-delivery.json)
- [C5-targeted-network.json](C5-targeted-network.json)
- [C5-targeted.json](C5-targeted.json)

## FAIL / BLOCKED

- FAIL · 重复键 · 重复表头后值覆盖；反向重复 JSON 键未测
- FAIL · 错误定位 · C05 逗号引号多行拆错；C07b 接受未闭合引号、C07c 丢额外列
- BLOCKED · 移动操作 · 无可用真实 iPhone/Android，桌面视口不计真机
