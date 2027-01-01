# 075 JSON Formatter 真实 Safari 与辅助技术验收

2026-12-22 · TASK-PRODUCT-012 · **整体 BLOCKED，发布 NO-GO**。真实桌面 Safari 中的页内状态检查通过。未取得实体按键、VoiceOver 朗读和 iPhone 操作证据。独立离页恢复沿用 [074 失败记录](074-json-guide-interaction.md)。

## 基线与证据等级

- 开工分支 checkpoint/product-011-json-guide，HEAD 为 8a139cbcb32bbd0c3230812179678287a38d58cd，暂存区为空。R3、R4 的三份已改文档和 13 份未跟踪资料与 011 留存记录一致。保留原文，只新增本次验收记录。
- 对照 011 全量运行目录 2026-12-21T13-58-45.449Z-8533 的 build-sha256.json，160 个源码文件、342 个预览文件逐项摘要一致。复用已核验的本地 dist-ssg，未重新构建。无源码、广告、统计、路由、隔离、存储及离页策略调整。
- PASS 表示该行限定的观察通过。FAIL 表示有反例。BLOCKED 表示缺少操作权限、设备或人工验收。NOT VERIFIED 表示现有证据无法判断。脚本触发的事件不计为物理按键。DOM 名称和属性不能证明读屏实际播报。

## 桌面环境与访问条件

|项目|记录|状态|
|---|---|---|
|系统与浏览器|macOS 27.0，构建 26A428。系统 Safari 27.0，构建 22625.1.29.11.27。应用版本与 safaridriver 一致，实际页面视口 1324 × 1268 CSS 像素|PASS|
|macOS 键盘导航|全局及当前主机未取得 AppleKeyboardUIMode 键值，未见系统设置界面证据|NOT VERIFIED|
|Safari 按 Tab 高亮网页项目|未取得 Safari 偏好域中的有效值，容器偏好读取被拒绝。未推断默认开关|NOT VERIFIED|
|真实键盘驱动|系统驱动创建会话返回 session not created，提示需要在 Safari 开发者设置允许远程自动化。AX 信任与系统事件投递权限预检均为 0。没有改动开关|BLOCKED|
|macOS VoiceOver|已安装。检查时未发现运行进程，无人工听读或可用的辅助功能访问|BLOCKED|
|iPhone Safari 与 VoiceOver|USB 未识别到 iPhone，当前命令行工具无 devicectl，未提供其他可用设备或实测记录。不能据此断言用户没有设备|BLOCKED|

## 真实 Safari 页内实测

本机系统通过 open -a Safari 打开 127.0.0.1 临时端口的 /developer/json-formatter/。仅向内存中的预览响应附加同源测试脚本。CSP 限于本机，断言只回传布尔值、视口和滚动坐标。没有读取既有标签或使用真实内容。回环服务收到报告后已退出，页面不自动关闭。

样本为含 0 至 99 数组和合成字段的多行 JSON，输入缩进与预期格式化结果不同。先断言实际输出等于预期，再从输入框选中 [26,41)，记录页面与编辑器纵向位置 8 和 34。通过按钮的 DOM click 方法打开，再分别执行下面的关闭动作。每组均核验打开时区域有焦点、首节可见、无横向溢出，关闭后隐藏且焦点回到原入口。

|动作|展开及关闭状态|输入和结果逐字一致|选区、页面与编辑器滚动、焦点|URL 和历史长度|
|---|---|---|---|---|
|指南首部关闭按钮|PASS|PASS|PASS|PASS|
|指南底部关闭按钮|PASS|PASS|PASS|PASS|
|向指南派发合成 Escape|PASS|PASS|PASS|PASS|

Safari 中 DOM 观察通过。入口初始 aria-expanded 为 false，展开为 true，关闭回到 false。aria-controls 唯一指向 tool-guide，指南通过 aria-labelledby 关联标题，存在四个正文小节。未验证光标经真实键盘移动的行为。

### 真实按键验收

|按键|应验证的真实行为|状态|
|---|---|---|
|Tab|从面包屑到指南入口，展开后按顺序到达两个关闭按钮并可离开|BLOCKED|
|Shift+Tab|反向返回上一个控件，无焦点陷阱|BLOCKED|
|Option+Tab|独立记录入口、关闭按钮及链接的可达性|BLOCKED|
|Enter|入口展开、首部按钮关闭并回焦|BLOCKED|
|Space|使用原生按钮展开或关闭，不误滚动页面|BLOCKED|
|Escape|从区域和内部按钮分别关闭并检查回焦|BLOCKED|

074 的 Playwright WebKit 27.2 默认 Tab 与 Shift+Tab 跳过按钮为 FAIL，原生无框架对照也复现，Option+Tab 为 PASS。该引擎、版本及设置不代表本次 Safari 27.0。真实 Safari 的跳过现象及根因均为 NOT VERIFIED。未发现可归因于产品的新缺陷，未提出或实施按键拦截、全局 tabindex 或业务改动。

## VoiceOver 验收矩阵

|项目|可核实的页面证据|实际听读|
|---|---|---|
|工具标题|h1 为 JSON 格式化与校验|BLOCKED|
|JSON 输入框名称和状态|关联标签为输入或粘贴 JSON，关联 json-status，状态区域 aria-live 为 polite。错误、清空后的播报未实测|BLOCKED|
|格式化按钮|原生按钮文字为格式化|BLOCKED|
|输出区域|关联标签为处理结果（只读），readOnly 为真|BLOCKED|
|指南入口和展开状态|按钮文字为查看使用指南，aria-expanded 切换符合预期|BLOCKED|
|aria-controls|DOM 中关联正确。辅助技术是否提供关系导航未核实|BLOCKED|
|指南标题及正文|可见标题使用指南，正文四小节。逐段朗读未核实|BLOCKED|
|Escape 回焦|合成事件后 DOM 焦点返回入口，读屏光标未核实|BLOCKED|
|阅读顺序、重复朗读、焦点丢失|缺少语音反馈和人工连续阅读记录|BLOCKED|

iPhone 的机型、系统、Safari 版本、触控阅读顺序、VoiceOver 手势、横竖屏及软键盘遮挡均未取得真机证据。不得以桌面缩放或模拟代验。

## 后续人工复核与发布约束

1. 在同一 011 预览上先记录两处键盘导航开关及当前浏览器版本。保持原设置，按上表逐键操作。普通 Tab 若跳过按钮，用两个文本框夹一个原生按钮作同设置对照，分别记录两条路径。不要以 Option+Tab 替代普通 Tab。
2. 使用合成 JSON。格式化后记录选区和滚动位置，打开、阅读、关闭后比对焦点、原文和结果。开启 VoiceOver 后按上表逐项记录实际播报、次数和焦点顺序。仅记录合成反馈。iPhone 另记机型、版本及滑动和双击操作。
3. 若只有产品路径异常，保留同设置复现步骤、实际焦点和预期结果，先提交最小修复范围，待独立批准。不更改系统设置或隐私策略来取得通过。
4. 独立离页恢复 **FAIL**。沿用 074 的四次严格断言失败，含 Chromium 真实缓存命中。本轮未重测该项。四个广告入口、16 个 GA 许可入口、21 个敏感工具、30 个工具无广告均未变。没有修改生产、推送、合并或部署。

本机证据在 .ci/p012-mCvHbO。local.log 的 SHA-256 为 4615cf6a9fe21ff2eb20de642b79b55ec83ba45a86b5dee6bbe51b06c79f1bb7，check.js 为 5df406a111299bffcb49e7fbad31614f5144ebd14db1efdb6e898aac155fc5cc。session.log 保留驱动拒绝结果。未将临时脚本或日志加入仓库。
