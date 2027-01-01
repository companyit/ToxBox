# 083 · TASK-PRODUCT-020 性能与资源管理验证

2026-12-24。ToolHug-013，checkpoint/product-015-privacy-layout，开工 HEAD e6539a7c509950233058afce7aa63adf573e7dd5。正式发布 NO-GO。019B 等待真实参与者。本轮批准的独立本地优化聚焦文件输出传输及资源生命周期。[需求](../specs/083-resource-performance/spec.md) · [设计](../specs/083-resource-performance/design.md) · [任务](../specs/083-resource-performance/tasks.md)。

## 现状与改动

077 的短时 JSON 连续61次无明显响应退化，实际低端真机与长时内存仍未知。本次源码核对显示，文件工具已有基本的 worker terminate、版本失效、ObjectURL revoke 和 pagehide 清除，PDF 页面整理已有 transferable、工作线程销毁、活跃渲染并发2、24项缩略图缓存。保留已有生命周期及限制。

|文件|根因及优化|
|---|---|
|src/workers/imageConvert.worker.ts|旧 ZIP 数组结构化复制，解码前通过字节数组构造新 Blob，画布依赖回收。使用 transfer 移交 archive.buffer，复用文件 slice 及原 MIME 校正，单图 finally 清理画布和位图。|
|src/workers/pdfMerge.worker.ts|导出 PDF 字节复制，转移普通 ArrayBuffer，检查分支无字节保留。|
|src/workers/pdfSplit.worker.ts|每份导出原来整数组复制，按各独立输出 buffer 移交。|
|src/workers/imagesToPdf.worker.ts|合成 PDF 字节复制，转移普通 ArrayBuffer，检查分支保留。|
|src/workers/docx.worker.ts|预览图片 ArrayBuffer 复制，转移独立图片 buffer，HTML 引用与警告保持。|
|tests/unit/workerResourceTransfer.test.ts|新增6项机制测试，执行真实 structuredClone transfer，校验发送端分离及接收端完整视图、多输出、Blob MIME、画布/位图清理、编码异常和 ZIP 内容。|

未改变既有业务算法、解析、UI、资源限额、文件名和下载结构。没有依赖、运行配置、广告、GA、敏感隔离、SEO 或 JSON 清除变更。转移是该消息边界的所有权转变，主线程生成 Blob、编码器内部内存和库内部缓存可能仍分配资源。

## 本机三引擎 transfer 基准

2026-12-24，Chrome 159.0.8154.113、Firefox 157.0、WebKit 27.2。本机空白文档的真实 Worker 产生填充17的8/32/64 MiB数组，发送模式交替，每模式每尺寸9轮，首轮热身不计中位数。接收端验证长度及首中尾字节，发送端验证默认仍保留原长、transfer 后 byteLength=0。下表是本机请求发起至接收结果（含生成合成输入和调度）的上中位毫秒。0ms 发送开销受计时分辨率限制。

|引擎|8 MiB clone → transfer|32 MiB clone → transfer|64 MiB clone → transfer|所有权/接收核对|
|---|---:|---:|---:|---|
|Chromium|2.7 → 1.1|10.9 → 2.2|21.6 → 4.9|PASS|
|Firefox|2 → 1|12 → 3|21 → 5|PASS|
|WebKit|2 → 1|5 → 2|10 → 2|PASS|

共162条记录，三引擎各54，全部符合预期。原始 .ci/083/transfer-benchmark.json、transfer-benchmark.mjs 与 benchmark.log 可在本机核验。基准仅验证发送机制的开销和分离，未测实际设备 RSS、GPU 内存、联网性能或长时稳定性。不能从发送端分离直接推断整站峰值内存下降相同字节。

## 正式构建及资源体积

对照015正式 dist 与本轮正式 dist（开工快照逐文件 SHA-256 与新交付的 previous-dist 一致）。

|指标|015|020|
|---|---:|---:|
|站点文件|347|347|
|HTML|38|38|
|全部文件字节|7,977,934|7,978,243|
|JS逐文件 gzip 合计字节|1,742,192|1,742,333|
|Sitemap|24|24|

本地生产及预览各38个HTML、每个单一 H1/title/description、规范 canonical/robots、19工具可索引与11工具排除、605条内部链接及片段目标 PASS。静态合计资源尺寸不能代表首屏网络耗时。

正式候选 ID toolhug-20261224124826616-9802f3e0，COPYFILE_DISABLE=1 构建成功，归档逐路径与 dist 347 个文件完全一致，无额外 AppleDouble 元数据。receipt SHA-256 6a3b7e993f2aa9e262e9906d90e2bf7241129840d316458252ef1a7866ef4d11，manifest SHA-256 1f938bc638f69cd16650cff452965efcdd47ea9f7810d03beed43b525faa86e9，归档 SHA-256 d24a95948f0f6f1bfa00224a6a95a598baede55730846f0b200817be2bee44e1。仅本地工作区验证证据。

## 真实应用前后版本对照

同机 Chrome 159.0.8154.113，1440×900，独立上下文，通过回环逻辑地址拦截并读取对应版本的正式本地文件。没有外部请求。用固定种子 xorshift 生成三张 1536×1536 不透明随机色 PNG，输入共24,354,506字节。选择 PNG 输出，保持原尺寸；点击处理至完成状态，随后真实下载 ZIP、检查 CRC 与逐文件 SHA-256，再清空并核对下载链接撤销。

前后版本各六轮，交替先后顺序；第0轮热身，后五轮计算中位数。本次结果完全一致：12/12 下载正确、三个条目摘要逐项相同，ZIP 均24,354,828字节，清空后下载链接均消失。

|实测指标|015 原版|020 优化版|
|---|---:|---:|
|后五轮中位耗时（ms）|830.69|838.60|
|后五轮范围（ms）|828.24–839.43|828.57–842.19|
|逐条 CRC、图像条目 SHA-256|PASS|PASS|

本次总耗时中位数约增加0.95%，没有观察到总处理速度收益。编码与打包占据主要处理路径，消息传输机制优化仍通过独立基准和分离断言。该短时对照未建立统计意义上的退化或改善结论，未测整体峰值 RSS。保留这些样本，不将对照解释为全面加速。原始文件 .ci/083/app-benchmark.mjs、app-benchmark.json、app-benchmark.log。

## 完整质量门禁

|门禁|状态及结果|
|---|---|
|类型检查|PASS，Node 24.21.0|
|完整 Vitest|PASS，525/525，75 个文件，原519与新增6项|
|SSG|PASS，23/23|
|历史映射|PASS，154项及负向检查|
|Chromium / Firefox / WebKit|PASS，各390/390，合计1170；零失败、跳过、重试、flaky|
|正式构建及归档|PASS，347文件逐项验证|
|预览构建|PASS，345文件|
|正式发布入口|PASS，6/6|
|SEO|PASS，6/6|
|路径及隔离|PASS，4/4|
|发布包检查|PASS，17/17|
|内部链接与索引集合|PASS，正式和预览各605链接，19/11工具索引资格，24 sitemap|
|Git差异与历史保护|PASS|

本次全量证据为 docs/verification/evidence/m106c3/runs/2026-12-24T12-47-38.275Z-3639，run.json 841.275秒，结果 JSON 833.916秒，按引擎、完整 suite 及用例名与 015 的 2026-12-23T14-39-10.787Z-7068 逐项身份相同。build-sha256.json 校验 164 份源码、47 E2E 文件、8 辅助文件、345 预览文件。端口已释放。首次整轮通过。正式入口与 SEO 截图和报告保存在 .ci/083/evidence。全部日志及原始本机数字证据在 .ci/083。Firefox 依历史记录使用独立 CFFIXED_USER_HOME，不变更用户浏览器设置。

## 剩余风险及决策

- 已确认的改进为五条 Worker 结果消息路径减少结构化复制，发送端所有权释放及图片画布显式释放。真实低端手机峰值内存、长时 PDF 缩略图使用及系统级内存回收尚为 NOT VERIFIED。
- 本次真实图片批处理总耗时无明确改善。后续如需进一步性能研发，应以设备内存和编码阶段测量定位，不先增加并行任务或资源预算。
- 当前发布 NO-GO，既有广告合规、第三方脚本风险、人工设备与读屏待核验门禁持续有效。
- 本轮只修改五个 Worker、新增一个测试文件和四个 083 文档。开工176项历史文件逐一 SHA-256 一致。HEAD 与分支保持，暂存区为空。没有提交、远程操作或生产部署。
