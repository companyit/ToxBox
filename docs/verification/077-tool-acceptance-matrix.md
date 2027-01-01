# 077 · 30 个工具逐项验收

[页面审计](077-real-device-quality.md) · [设备矩阵](077-device-matrix.md) · [缺陷与建议](077-defect-backlog.md)

## 判定范围

每行以真实登记名为主键，路径见页面审计。全部 30 行共同的条件如下。PASS 仅对列内说明的动作和样本成立。

- 打开与输入均为 PASS。系统 Safari 和隔离 Chrome 逐项直达，核对标题、说明、操作区、作用于结果的实际数据。文件用 DataTransfer 和内存 File，全部自制或来自合成夹具。部分文件控件处理后立即清空选择，按已选文件数和实际结果验收。
- 参数与主要操作按样本列。未特别标注的选项沿用默认值，PASS 表示此组合产出可判定的结果。未逐项改变所有开关，其他参数组合 NOT VERIFIED。不是所有工具都有独立参数、导出或复制按钮。
- 错误反馈为桌面 Chrome 下实际触发且反馈区域发生变化、包含对应错误特征、没有可用下载链接。22 个文本或数值样本还核对了原始值保留。8 个文件样本为损坏文件或非法字节。长度按 UTF-16 码元。2FA 使用仓库既有公开测试向量，本轮验证六位输出及非法输入撤销，精确码值复用 e2e/totp.spec.ts 的时钟断言。
- 复制列只验证隔离替身接收预期内容，20 个工具各测一个入口。17 项与页面控件值相同。另 3 项标 ¹，核对报告关键字段、模拟拒绝后再次传入的文本及可手动复制的完整报告三者一致。真实系统剪贴板、权限面板 NOT VERIFIED。
- 文件交付为桌面 Chrome 实际下载到一次性上下文，逐个检查尺寸、页数、JSON 结构或 ZIP 条目。Safari 读取本地结果 Blob，不声称人工保存。未触发交付的分支统一 NOT VERIFIED，包括 Word 仅预览、没有相应入口的工具。字节数字只适用于本次样本。
- 清空及帮助为系统 Safari。核对首项输入、只读结果及下载等适用状态，未声称清除了设备内存。29 个指南跳转并聚焦再返回操作区。JSON 页内开关另验选区、焦点、滚动和原文。部分工具先做错误操作再清空。
- 往返两列表示 Chrome 与 Safari 独立文档往返的路径和操作区检查。Chrome 30 次无 BFCache，Safari 30 个工具各有一次实际命中。具体内容恢复另列，不把路径 PASS 当作草稿恢复或彻底清除。375 列仅指桌面 Chrome 操作后没有页面横向溢出或可见表单控件越界。**每行 iPhone 与 Android 真机操作均为 BLOCKED**。

|工具|正向样本与预期 / 负向样本|操作及结果|错误反馈|复制替身|文件交付|字节|清空与指南|Chrome 往返|Safari 往返|375 几何|手机真机|
|---|---|---|---|---|---|---|---|---|---|---|---|
|图片尺寸与裁剪|1200×800 合成 PNG，裁宽 200，导出 200×800/损坏 PNG|PASS|PASS|NOT VERIFIED|PASS|6263|PASS|PASS|PASS|PASS|BLOCKED|
|PDF 页面整理|两页 PDF 按原顺序导出，页宽 180、200/损坏 PDF|PASS|PASS|NOT VERIFIED|PASS|595|PASS|PASS|PASS|PASS|BLOCKED|
|文本处理工作台|名单预设，去空、去重并排序为 a、b/100001 字|PASS|PASS|PASS|NOT VERIFIED|—|PASS|PASS|PASS|PASS|BLOCKED|
|文本差异对比|两行改一行，增删留各 1/单侧 100001 字|PASS|PASS|PASS|NOT VERIFIED|—|PASS|PASS|PASS|PASS|BLOCKED|
|按字段对比记录¹|识别共同字段后选编号，1 条修改/重复编号|PASS|PASS|PASS|NOT VERIFIED|—|PASS|PASS|PASS|PASS|BLOCKED|
|文件对比¹|两份 UTF-8 文本，增删留各 1/无效 UTF-8|PASS|PASS|PASS|NOT VERIFIED|—|PASS|PASS|PASS|PASS|BLOCKED|
|JSON ↔ YAML 转换|单键整数对象转 YAML，键值一致/不完整 JSON|PASS|PASS|PASS|NOT VERIFIED|—|PASS|PASS|PASS|PASS|BLOCKED|
|NDJSON 与 JSON 数组互转|长整数和 false 转两项数组，保留数字词法/非法行|PASS|PASS|PASS|PASS|24|PASS|PASS|PASS|PASS|BLOCKED|
|Cron 执行时间预览|内置样例，十次结果，首项 2026-11-23 09:00 UTC/分钟 60|PASS|PASS|NOT VERIFIED|NOT VERIFIED|—|PASS|PASS|PASS|PASS|BLOCKED|
|正则表达式测试|单字符匹配，区间 2 至 3/未闭合字符类|PASS|PASS|NOT VERIFIED|NOT VERIFIED|—|PASS|PASS|PASS|PASS|BLOCKED|
|URL 参数解析|重复参数保留两行/错误百分号编码|PASS|PASS|NOT VERIFIED|NOT VERIFIED|—|PASS|PASS|PASS|PASS|BLOCKED|
|IPv4 子网掩码换算|192.0.2.7 前缀 24 得网段 192.0.2.0/非连续掩码|PASS|PASS|PASS|NOT VERIFIED|—|PASS|PASS|PASS|PASS|BLOCKED|
|JSON 字段脱敏|路径替换后目标值消失，其他键值 1 不变/不完整 JSON|PASS|PASS|PASS|PASS|26|PASS|PASS|PASS|PASS|BLOCKED|
|JSON 结构对比¹|单键数值变化，报告 1 项修改且路径正确/缺少右侧|PASS|PASS|PASS|NOT VERIFIED|—|PASS|PASS|PASS|PASS|BLOCKED|
|图片压缩与格式转换|三张 1200×800 PNG，三预览同尺寸，ZIP 三项 CRC 正确/损坏 PNG|PASS|PASS|NOT VERIFIED|PASS|66262|PASS|PASS|PASS|PASS|BLOCKED|
|图片转 PDF|两张 PNG 转两页 PDF，页宽约 595/损坏 PNG|PASS|PASS|NOT VERIFIED|PASS|11260|PASS|PASS|PASS|PASS|BLOCKED|
|日期差与日期加减|2024 闰年二月末至 3 月 1 日差 2 天/2 月 31 日|PASS|PASS|PASS|NOT VERIFIED|—|PASS|PASS|PASS|PASS|BLOCKED|
|PDF 合并|两份两页 PDF 合并，页宽顺序 180、200、180、200/两损坏文件|PASS|PASS|NOT VERIFIED|PASS|611|PASS|PASS|PASS|PASS|BLOCKED|
|Word 转 PDF|合成 DOCX 简版预览含第 70 段与表格，未打印/损坏 DOCX|PASS|PASS|NOT VERIFIED|NOT VERIFIED|—|PASS|PASS|PASS|PASS|BLOCKED|
|PDF 拆分与选页导出|全选两页导出，页数与宽度顺序不变/损坏 PDF|PASS|PASS|NOT VERIFIED|PASS|591|PASS|PASS|PASS|PASS|BLOCKED|
|文本整理|56006 码元逐行 trim，全文等值/100001 字|PASS|PASS|PASS|NOT VERIFIED|—|PASS|PASS|PASS|PASS|BLOCKED|
|表格转 Markdown|TSV 转 Markdown，校验数据行/切 CSV 后引号未闭合|PASS|PASS|PASS|NOT VERIFIED|—|PASS|PASS|PASS|PASS|BLOCKED|
|CSV 与 JSON 表格互转|千行两列，逐值含前导零；1001 行拒绝且保留输入/未闭合引号|PASS|PASS|PASS|PASS|31892|PASS|PASS|PASS|PASS|BLOCKED|
|文本统计|三个 ASCII 字符计数为 3/100001 字|PASS|PASS|PASS|NOT VERIFIED|—|PASS|PASS|PASS|PASS|BLOCKED|
|JSON 格式化与校验|9000 数字，格式化全文与预期一致/未闭合对象|PASS|PASS|PASS|NOT VERIFIED|—|PASS|PASS|PASS|PASS|BLOCKED|
|URL 编解码|分量模式空格转 %20/解码 %ZZ|PASS|PASS|PASS|NOT VERIFIED|—|PASS|PASS|PASS|PASS|BLOCKED|
|2FA 动态验证码|公开测试向量，验六位；精确值另据 013 冻结时钟向量/非法 Base32|PASS|PASS|PASS|NOT VERIFIED|—|PASS|PASS|PASS|PASS|BLOCKED|
|Base64 编解码|三字符编码 YWJj/切解码后非法字符|PASS|PASS|PASS|NOT VERIFIED|—|PASS|PASS|PASS|PASS|BLOCKED|
|时间戳转换|时间戳零对应 UTC 1970 年元旦零时/非数字|PASS|PASS|PASS|NOT VERIFIED|—|PASS|PASS|PASS|PASS|BLOCKED|
|UUID 生成|生成两个，逐个校验 v4 结构与变体/数量 0|PASS|PASS|PASS|NOT VERIFIED|—|PASS|PASS|PASS|PASS|BLOCKED|

## 返回后状态

- JSON 页内阅读与关闭 PASS。独立文档返回清空 PASS，恢复原草稿 FAIL，见 077-01。
- 文本统计与 URL 编解码未主动清空时，Safari 还原输入和对应结果。主动清空后两页复测均为空。Chrome 独立重建后未见同样保留。是否要求统一离页行为 NOT VERIFIED，见 077-02。
- UUID 返回后数量框由初始默认值变为空，结果已清空。未发现旧输出。其余 27 项 Safari 返回后的表单值长度向量与初始状态一致，未检测到非默认文本区、文件选择、临时下载或被检查的结果节点残留。长度相同不能证明任意内部状态一致。JSON 字段脱敏的路径框有默认空数组，Chrome 回退遇到一个非空字段与此一致。
- 对 21 个隔离工具，以上历史检查未见合成输入或可下载结果留在已测控件。未连接真实第三方服务，也没有人工读屏、系统相册或系统文件面板的验收结果。
