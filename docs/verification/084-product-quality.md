# 084 · PRODUCT-021 本地质量与体验验证

2026-12-24，基线 HEAD `e6539a7c509950233058afce7aa63adf573e7dd5`，另含 083 五个 Worker 及新增单元测试的历史未提交工作。本轮执行 [V1.0 计划](../product/v1-development-plan.md) 第一阶段，[规格](../specs/084-product-quality/spec.md)、[设计](../specs/084-product-quality/design.md)、[任务](../specs/084-product-quality/tasks.md)。负责人确认暂时缺少真机和人工设备，先完成本地可执行验收。正式发布 NO-GO。

## 021-01 / 021-04 逐工具本地操作

Chrome 159.0.8154.113（桌面 375×812，合成数据）。复用 077 正负向探针并执行新增清空和指南焦点检查；从本次重新构建的 SSG 实际加载 38 页，30 工具逐项输入、操作、断言结果、错误、清除和指南往返。源路径集合以本轮构建/登记与既有 077 30 项相核对。样例与详细预期见 [077 矩阵](077-tool-acceptance-matrix.md)，新原始 JSONL 在 `.ci/084/positive.jsonl`、`negative.jsonl`、`clear-guide.jsonl`。30/30 主要操作及错误反馈 PASS，30/30 清空 PASS，29/29 普通指南双向焦点 PASS，JSON 页内指南选区、滚动及输入输出六项恢复 PASS。30/30 独立文档往返路径正确，Chrome 未观察到 BFCache 命中。登记集合30个 ID 与探针路线一致。未接触外部网络。

复制使用替身：17 项与页面值等同；按字段记录、文件对比、JSON 对比三项复跑报告关键字段、第二次复制模拟拒绝与手工可复制报告，三个断言逐工具全部通过（`.ci/084/report-copy.jsonl`），物理剪贴板和系统保存对话框未验证。下载为实际 Chrome 下载并检查对应内容；DOCX 仅验证预览，实体打印需人工。— 为该次未执行或能力不适用。文件错误反馈和无下载、文本错误原值保留在对应样本中均通过。下表每行仅为样本范围结果，不代表其他参数或设备全部通过。

|工具|正向|错误|清空|指南焦点|复制替身|文件下载及核对|
|---|---|---|---|---|---|---|
|图片尺寸与裁剪|PASS|PASS|PASS|PASS|—|PASS（6263 B，200×800）|
|PDF 页面整理|PASS|PASS|PASS|PASS|—|PASS（597 B，2 页）|
|文本处理工作台|PASS|PASS|PASS|PASS|PASS（等值）|—|
|文本差异对比|PASS|PASS|PASS|PASS|PASS（等值）|—|
|按字段对比记录|PASS|PASS|PASS|PASS|PASS（完整报告）|—|
|文件对比|PASS|PASS|PASS|PASS|PASS（完整报告）|—|
|JSON ↔ YAML 转换|PASS|PASS|PASS|PASS|PASS（等值）|—|
|NDJSON 与 JSON 数组互转|PASS|PASS|PASS|PASS|PASS（等值）|PASS（24 B，JSON 结构）|
|Cron 执行时间预览|PASS|PASS|PASS|PASS|—|—|
|正则表达式测试|PASS|PASS|PASS|PASS|—|—|
|URL 参数解析|PASS|PASS|PASS|PASS|—|—|
|IPv4 子网掩码换算|PASS|PASS|PASS|PASS|PASS（等值）|—|
|JSON 字段脱敏|PASS|PASS|PASS|PASS|PASS（等值）|PASS（26 B，JSON 结构）|
|JSON 结构对比|PASS|PASS|PASS|PASS|PASS（完整报告）|—|
|图片压缩与格式转换|PASS|PASS|PASS|PASS|—|PASS（66262 B，3 项）|
|图片转 PDF|PASS|PASS|PASS|PASS|—|PASS（11260 B，2 页）|
|日期差与日期加减|PASS|PASS|PASS|PASS|PASS（等值）|—|
|PDF 合并|PASS|PASS|PASS|PASS|—|PASS（612 B，4 页）|
|Word 转 PDF|PASS|PASS|PASS|PASS|—|—|
|PDF 拆分与选页导出|PASS|PASS|PASS|PASS|—|PASS（592 B，2 页）|
|文本整理|PASS|PASS|PASS|PASS|PASS（等值）|—|
|表格转 Markdown|PASS|PASS|PASS|PASS|PASS（等值）|—|
|CSV 与 JSON 表格互转|PASS|PASS|PASS|PASS|PASS（等值）|PASS（31892 B，JSON 结构）|
|文本统计|PASS|PASS|PASS|PASS|PASS（等值）|—|
|JSON 格式化与校验|PASS|PASS|PASS|PASS|PASS（等值）|—|
|URL 编解码|PASS|PASS|PASS|PASS|PASS（等值）|—|
|2FA 动态验证码|PASS|PASS|PASS|PASS|PASS（等值）|—|
|Base64 编解码|PASS|PASS|PASS|PASS|PASS（等值）|—|
|时间戳转换|PASS|PASS|PASS|PASS|PASS（等值）|—|
|UUID 生成|PASS|PASS|PASS|PASS|PASS（等值）|—|

## 021-02 / 021-03 · 设备与键盘

- 模拟 iPhone 13（WebKit）和 Pixel 7（Chromium），各 30 工具双方向，共 120 布局检查，控件未越界且无横向溢出，`.ci/084/mobile-layout.json`。这是桌面引擎模拟；实际设备、软键盘、系统权限与浏览器版本矩阵 BLOCKED。
- WebKit 27.2，720×450：JSON 指南打开聚焦 section，普通 Tab 到 summary，Shift+Tab 到结果 textarea；Option+Tab、Shift+Option+Tab 均正确到关闭按钮且 outline solid。原生 input/button/input 对照普通正反 Tab 都跳过按钮，Option 组合分别到第一个/最后一个按钮。复现已知环境限制，而非独立确认页面焦点缺陷。`.ci/084/webkit-keyboard.json`。
- 系统 Safari WebDriver 启动失败：系统设置未开启 Allow remote automation。本轮未变更设置，真实 Safari、实体键盘、200%实际缩放及 VoiceOver/TalkBack 人工听读 BLOCKED。模拟视口及三引擎键盘用例保留为本地证据。URL 输入框在 375/390/768/1024 视口首屏可见高度分别约 133/157/276/288px，078 的改善保持。

## 021-05 · 大文件与连续操作

本次 3 张固定种子 PNG 共 24,354,506 字节，1536×1536，PNG 原尺寸输出。在同一 Chrome 页面连续 10 次选择、转换、下载、CRC与逐项 SHA-256 核对和清空，第1轮先取消再重试。10/10 完整输出相同，ZIP 24,354,828 字节，每轮输出期间 4 个 ObjectURL，清空后均 0，未发生第三方请求，耗时（点击动作返回后至完成状态，首轮为取消后重试）约 779–782 ms。`.ci/084/image-endurance.json`。CDP JS heap 第二轮上升至约 277.5 MiB（284157 KiB），此后至末轮约 284334 KiB，记录保留；测试中的浏览器/协议、编码与内部 GC 可能影响数值，不能确认系统内存回收或长期稳定性。

JSON 同页连续 61 轮（约184秒），每轮 9000 个数字、43,902～44,032 码元，逐轮处理结果与参考 JSON.stringify 等值、清空通过 61/61。耗时中位 31.5ms，范围 28.3–39.4ms，前5轮中位 33.1ms、末5轮 30.7ms；CDP JS heap 样本 5,994～9,488 KiB。首页及 JSON、CSV、图片、文本五项初始样本通过，未观察到外部请求。`.ci/084/json-endurance.jsonl`。仅覆盖本机短时样本，系统 RSS/GPU、长时低端真机及真实网络仍未验证。

## 021-06 · 本地质量门禁

|检查|结果|
|---|---|
|类型检查|PASS，Node 24.21.0|
|Vitest|PASS，75 文件、525/525|
|SSG|首次与 E2E 构建并行，部分文件在构建清理中缺失（5/23）；构建完成后重跑 23/23 PASS。调度冲突已纠正。|
|历史映射|PASS，154 及负向检测|
|正式本地构建|PASS，候选 toolhug-20261224141152062-e5c18559，归档 SHA256 `bb16ae6833e0d9e201a1a18507501bf7833c2911df7f1448287d4b777b87cb34`，脚本校验归档/正式 dist；未部署。|
|三引擎 E2E|PASS，Chromium/Firefox/WebKit 各390，共1170/1170，零失败、跳过、重试及 flaky。808.89秒（含构建）；预览端口已释放。|

本轮未在已完成的样本中确认新的应用缺陷；已纠正 SSG 执行顺序导致的本地运行问题。已有第三方许可、真实环境与人工作业缺口继续由发布清单追踪。保留负责人确认和设备验收状态，不能以本轮本地证据替代正式设备放行。

[运行摘要](evidence/m106c3/runs/2026-12-24T14-11-03.654Z-14867/run.json) · [逐项结果](evidence/m106c3/runs/2026-12-24T14-11-03.654Z-14867/results.json) · [输入及输出摘要](evidence/m106c3/runs/2026-12-24T14-11-03.654Z-14867/build-sha256.json)。与 083 同日 `2026-12-24T12-47-38.275Z-3639` 按引擎、文件、完整套件和测试标题核对，1170项身份完全相同且每项仅一次 passed；整个 build-sha256.json 与 083 一致。

**第一阶段本地可执行验收 PASS，完整阶段验收仍有设备和负责人签收缺口。** 本轮新增计划、084 三份规格及本报告，追加路线图与当前进度；未改业务代码、依赖或 Git HEAD，未部署。021-02 与 021-03 未勾选，后续在设备及人工环境具备时关闭。
