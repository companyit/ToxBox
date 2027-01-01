# TASK-PRODUCT-019A · 独立验收

2026-12-24，中国时区。ToolHug-013，checkpoint/product-015-privacy-layout，HEAD e6539a7c509950233058afce7aa63adf573e7dd5。桌面真实浏览器程序化操作，Chrome 159.0.8154.113，macOS 27.0 (26A428)，1440×900 独立清洁上下文。实际设备验收缺项，整轮部分通过，正式发布 NO-GO。

## 执行保护及范围

核对 081 三份规格、100任务组、19 个样本及数字拆分、投资模型、验收和 080 竞品实际 URL。首轮 Chrome 在沙箱受阻，授权运行后可打开九个产品入口；J3 Curious Concept 返回 HTTP403，停止。Browserling 正常关闭其促销弹窗后实测，反向路径来自已确认页面的真实链接。C5 反向入口不在 080 样本来源中，保留 NOT VERIFIED。未调整原始样本。未登录、未上传私人文件、未点击广告链接。实际输入采用浏览器 UI、合成剪贴板、正常按钮与键盘，读取编辑器输出以及页面反馈，下载使用浏览器正常文本文件输出，按 UTF-8、BOM、行末、摘要记录，临时文件删除。

## 验收表

|项目|状态|证据|
|---|---|---|
|十个产品逐一访问|PASS|九个取得实际操作结果，J3 阻塞留证|
|100 个任务组保留状态|PASS|[横向表](comparison.md) 与 [机器可读矩阵](matrix-results.json)|
|全部实测项目|NOT VERIFIED|24 PASS、35 FAIL、21 NOT VERIFIED、19 BLOCKED、1 NOT SUPPORTED；FAIL 表示未满足定义的对照任务，包含明确设置和默认策略差异|
|合成样本与证据|PASS|各运行文件包含样本、输出或错误、模式、日期；主要样本截图与路径见逐产品报告，原始 081 未改|
|全部模式及方向|NOT VERIFIED|仅 CodeBeautify Big Num 明确完成组合样本可选模式对照；其他模式和额外等价转义重复键分支未全部运行；C5 反向未知|
|桌面实测|PASS|九个 E2 证据；首次加载、操作超时、错误状态及补测保留|
|移动真机|BLOCKED|无可用授权手机。无 adb、仅 CommandLineTools，未取得真机或软键盘证据|
|复制与下载|NOT VERIFIED|J2/J4/J5/C2 已有匹配样本；C1 LF/CRLF 默认差异；C3 正确内容下载未确认；C4 未见下载入口；C5 下载匹配，复制选区未确认；J1 复制观察、下载未知|
|网络隐私|NOT VERIFIED|4,895 条请求或帧记录、0 条匹配合成标记、20 条显式 UNKNOWN；有限匹配覆盖，不能保证无传输|
|Git 范围|PASS|初始39个历史工作区路径状态及 SHA-256 逐一保持，只有019A新目录文件，HEAD/暂存区保持，git diff --check 通过|

## 独立结论

- JSON Formatter **建议进入用户测试**。相较 J1/J2/J5 默认舍入行为，原生拒绝及精确词元模式存在可验证保护差异。J4 已具备数字警告和准确定位，J5 可选 Big Num 也保留四种数字，因此不能称为独家能力。重复键拒绝比默认覆盖或仅警告更适合严格任务，仍需用户理解与真实完成证据。 [JSON 分析](json-differentiation.md)
- CSV/JSON Converter **建议进入用户测试**。C1–C4 默认反向长整数舍入，C5 特定多行和引号结果错误，严格重复键及表头处理存在可观察的差异。C3 正向保留字符串能力相同，C2/C4 嵌套文本输出存在同类能力。 [CSV 分析](csv-json-differentiation.md)
- 移动端竞争力与实际隐私安全未知。[优势、不足及隐私边界](toolhug-strengths-limitations.md)。未形成英文投资或发布结论。

## 证据导航

[J1](J1-report.md) · [J2](J2-report.md) · [J3](J3-report.md) · [J4](J4-report.md) · [J5](J5-report.md) · [C1](C1-report.md) · [C2](C2-report.md) · [C3](C3-report.md) · [C4](C4-report.md) · [C5](C5-report.md)。

程序化复核脚本 probe.mjs、run.mjs、followup.mjs、csv-followup.mjs、targeted.mjs、browserling.mjs、delivery.mjs、summarize.py 保留在本目录。非结果公开页面剪贴板文本若超过记录范围，保存摘要、长度及不匹配观察，原始合成结果仍完整。补测不覆盖首轮文件。报告采用明确已观察的实际行为，未执行部分使用 NOT VERIFIED/BLOCKED。

本阶段至此停下，等待负责人验收与 019B 独立授权。
