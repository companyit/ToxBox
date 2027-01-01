# 077 · 设备和辅助技术矩阵

2026-12-22 至 23，上海时间。仅覆盖 013 检查点，未继承 011 的真人结论。[审计总表](077-real-device-quality.md) · [工具记录](077-tool-acceptance-matrix.md)

## 可用环境

|设备、系统|浏览器与视口|证据边界|状态|
|---|---|---|---|
|Mac16,10，Apple M4，16 GiB，macOS 27.0 (26A428)，外接显示参数 2560×1440，60 Hz|系统 Safari 27.0 (22625.1.29.11.27)，DPR 1。首轮 1324×1230，主轮 2241×1188，独立历史 2241×1230|真实桌面浏览器内执行同源脚本，合成填值、点击、观察滚动和焦点。未由人按键|PASS|
|同一 Mac|Google Chrome 159.0.8154.113，隔离自动化上下文 375×812|本地文件拦截，窄视口、错误流程、历史及下载。无设备仿真结论|PASS|
|同一代码版本的 Chromium、Firefox、WebKit|076 七档及原端到端报告|复用摘要一致的 013 记录。WebKit 的操作系统按键行为不代表 Safari 人工结果|PASS|
|iPhone Safari|机型、iOS、Safari、屏幕和实际视口均 NOT VERIFIED|未取得可操作设备或 013 实测单，无法执行触屏、软键盘、下载或 VoiceOver|BLOCKED|
|Android Chrome|机型、Android、Chrome、屏幕及视口均 NOT VERIFIED|未取得可操作设备或 013 实测单，无法执行 TalkBack 和触屏验收|BLOCKED|

USB 产品特征筛查未检出可用手机，命令行未找到 adb、idevice_id 或 devicectl。不能据此推断其他位置没有真机。SafariDriver 创建会话提示未允许远程自动化，辅助功能信任及事件投递预检均为 0。未改变开关。检查时未发现 VoiceOver 运行进程，也没有实际听读记录。

## Safari 及实体键盘

|项目|观察或复核方法|状态|
|---|---|---|
|macOS 键盘导航|全局和当前主机 AppleKeyboardUIMode 未返回有效值，未据此推定关闭|NOT VERIFIED|
|Safari Tab 高亮网页项目|Safari 偏好域没有返回有效设置，未见设置面板证据|NOT VERIFIED|
|普通 Tab|实体键从 JSON 编辑框到操作按钮、指南入口逐项核验|BLOCKED|
|Shift+Tab|从指南逆向返回上一可操作元素|BLOCKED|
|Option+Tab|与普通 Tab 分开记录，含反向组合键|BLOCKED|
|Enter、Space、Escape|分别激活、切换及关闭，不能用脚本 click 或合成事件替代|BLOCKED|
|JSON 编辑框及指南|脚本聚焦、选区 7–20，输入 43902 码元，格式化，打开指南后焦点在指南，末尾关闭后焦点回入口。输入、输出、选区、滚动和 URL 六项一致，主轮三次|PASS|
|滚动与指南|38 页到达顶部与页脚；29 个非 JSON 工具的指南和返回操作区均得到焦点|PASS|
|浏览器前进后退|JSON 格式化→隐私政策→后退→前进。系统 Safari 顶层 Navigation API 只遍历本次已匹配的历史项。两次恢复 pageshow.persisted 均为真，返回输入和结果为空|PASS|
|独立文档完整草稿恢复|实际命中缓存也未恢复原文。按现行离页清除策略验收符合预期，另按恢复需求记录|FAIL|
|浏览器原生菜单、文件面板、复制授权弹窗|仅验证闭合控件位置及脚本处理。打开后是否裁切、选项焦点、Esc 关闭与焦点回归未实测|NOT VERIFIED|

## 人工验收单

实际听读一栏仅可填写现场听到的词句。未取得任何平台的真实朗读内容，不以 DOM、角色或程序焦点代填。

|任务|macOS VoiceOver|iPhone VoiceOver|Android TalkBack|已听到内容|
|---|---|---|---|---|
|页面标题、面包屑、工具简介、阅读顺序|BLOCKED|BLOCKED|BLOCKED|NOT VERIFIED|
|输入框名称、状态、格式化与清空按钮|BLOCKED|BLOCKED|BLOCKED|NOT VERIFIED|
|错误信息、定位、只读结果与长文本|BLOCKED|BLOCKED|BLOCKED|NOT VERIFIED|
|指南入口、展开状态、关联区域、标题与正文|BLOCKED|BLOCKED|BLOCKED|NOT VERIFIED|
|关闭后的焦点、重复朗读、跳过或丢失焦点|BLOCKED|BLOCKED|BLOCKED|NOT VERIFIED|

手机实测时记录机型、系统、浏览器、屏幕、CSS 视口、缩放和辅助技术版本。iPhone 和 Android 各自在纵向、横向与软键盘展开时检查 38 页高度、首操作定位、放大与左右边缘、菜单裁切、页尾、触控及滚动。按工具矩阵输入相同合成样本，先正常操作再制造错误。用合成文件分别验证选取、取消、重新选取、下载并打开文件。仅复制合成标记，分别验证允许和拒绝，记录读屏反馈、焦点顺序和前进后退。不得使用真实文档或从个人剪贴板读取历史内容。
