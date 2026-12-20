# 真机、辅助技术与键盘验收

2026-12-20 · PRODUCT-010B · **BLOCKED**。仅获本机授权。以下自动化使用 070 解包文件，所有浏览器页面请求由本地文件响应或阻断。未读取设备个人数据，未更改系统偏好。

## 本地实测

macOS 27.0 (26A428) arm64，Playwright 1.64.0。直接进入页面，等待挂载，只用键盘事件抵达控件并操作。表内数字为到达首个目标所需的按键次数。加载、模拟文件选择和断言由测试程序完成。证据在本机 `.ci/product010b-PkewWx/` 的 keyboard.mjs、keyboard.log、mode.mjs、mode.log。

|任务与断言|Chromium 156.0.8078.4 Tab|Firefox 157.0 Tab|WebKit 27.2 Option+Tab|
|---|---|---|---|
|JSON 输入，原生报错、精确定位|PASS 11|PASS 11|PASS 11|
|CSV 转 JSON 保留 001，下载完成|PASS 11|PASS 11|PASS 11|
|2FA 合成密钥生成，模拟剪贴板拒绝，提示手动复制|PASS 10|PASS 10|PASS 10|
|批量图片，Enter 打开选择器后注入空文件列表|PASS 9|PASS 9|PASS 9|
|PDF 合并，同上|PASS 9|PASS 9|PASS 9|

- **FAIL** 本机 WebKit 普通 Tab 在 48 步内无法到达校验、转换、生成按钮和两个文件输入。保留该失败，Option+Tab 单独计。系统键盘导航偏好、真实 Safari 复现和归因 NOT VERIFIED。需在默认和全键盘访问设置下分别记录正反向焦点顺序与可见性，不能直接认定产品或系统缺陷。
- 首轮 Chromium、Firefox 等待原生模式定位超时。核对 [JSON 处理分支](../../src/utils/jsonFormatter.ts)后分开断言。输入 `{"a":]}`，原生仅报告语法错误，精确模式用方向键选择后校验，激活定位后焦点回输入框，selectionStart 为 5。两条契约均通过。
- [隔离测试](../../tests/release/path-isolation.test.mjs)覆盖首页、2FA、前进后退和跨组导航。JSON、CSV 的缓存事件为脚本合成。未证明真实 BFCache 命中、硬件剪贴板拒绝、原生取消、保存位置或读屏播报。

## 待签收记录

|实物或人工通道|设备、系统、浏览器、辅助技术版本|结果|所需记录|
|---|---|---|---|
|iPhone 或 iPad Safari + VoiceOver|未提供|BLOCKED|机型、iOS 版本、Safari 版本、手势与播报|
|Android Chrome + TalkBack|未提供|BLOCKED|机型、系统、Chrome 和 TalkBack 版本、权限|
|桌面读屏和人工纯键盘|本机系统见上，读屏及交互会话未确认|BLOCKED|实际浏览器、读屏版本、键盘设置、录入人|

每个通道逐项执行，当前各人工用例均 NOT VERIFIED。仅用合成内容，记录包 ID、日期、设置、预期、实测、复现步骤、严重程度和签名，不附敏感原文。

1. JSON 两模式及 CSV 双向，长文本粘贴、输入法组合、软键盘开合、横竖屏。检查操作区无遮挡，错误只播一次、位置可信、编辑后旧位置失效。
2. 2FA 验证遮罩、显示、计时、拒绝复制及清空。批量图片与 PDF 分别选择、多选、原生取消、无效文件、处理中取消、下载及再次选择。检查状态播报、取消后资源释放与焦点返回。
3. 每页用 Tab、Shift+Tab、方向键、Enter、空格和读屏逐控件核对名称、顺序、禁用和焦点可见。跨隔离组前进后退、后台切换，区分重新加载与真实 pageshow.persisted，按各工具清理规则复核。未命中缓存单列，不能用脚本派发补签。
