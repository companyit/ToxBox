# 074 交互设计

原调用链为 JsonFormatterPage → ToolPageLayout → RouterLink → createWebHistory 路由守卫 → 正式环境 documentBoundary → 新文档 → JsonFormatterView 新建 input/result。输入或模式变化 → invalidate；用户执行 → processJson → result → output。pagehide 失效结果，持久恢复 pageshow → releaseContent。原指南常显，返回操作也是片段跳转，没有草稿恢复层。072 冻结探针六次均丢失。

新调用链为就绪的 JSON 页 → 原生按钮 → 本地展开状态 → nextTick → 指南区域聚焦与滚动 → 关闭或 Escape → 入口焦点及滚动复位。只记录数字位置及选区方向，状态归属页面实例。编辑器和结果不卸载。保留首屏 SSG 及未就绪锚点，深链按路由片段展开，其他工具继续 RouterLink。无全局 Tab 劫持。

原共享布局测试中要求 JSON 点击改 hash 的断言与 JG1 相冲突。对 JSON 用原生按钮、URL 不变、焦点及真实深链历史替代该交互预期，保留其他工具及全部尺寸、布局与内容检查。独立导航在专用受控实验严格比较草稿，避免把隐私清空误作恢复通过。

## 焦点与时序

工具顶栏的原生 button 声明 aria-expanded 和 aria-controls。指南保留 region、标题和 tabindex=-1，聚焦仅由显式打开或原深链导航触发。首尾关闭按钮仅在展开时挂载。关闭后始终聚焦原入口，不因恢复选区而把移动端软键盘重新拉起。使用浏览器原生按键语义，Escape 只在指南内生效。保留全局 focus-visible 轮廓和 44px 最小高度。

指针按下或 Tab 离开输入框前记录选区两端和方向。编辑或重新进入输入时丢弃旧快照。还原选区时保护编辑框滚动。每次切换使上一个 nextTick 任务失效。Firefox 折叠后可能留下小数滚动偏移，从小数位置恢复整数时在同一绘制周期先归零。已有历史位置可用时尊重该位置，路由恢复后仅在指南仍有焦点且整个区域在屏外时校正。

## 复验入口

- [组件测试](../../../tests/components/jsonGuide.test.ts)校验 processJson 调用数、空及大型输入、连续切换和逆向选区。
- [浏览器测试](../../../e2e/json-guide.spec.ts)和[原布局测试](../../../e2e/tool-page-layout.spec.ts)区分同文档历史、无跳转帮助及独立文档。默认键盘结果按附件单列，Option+Tab 成功不等于默认 Tab 成功。
- [正式构建探针](production.mjs)拦截所有页面请求并以本机文件或无副作用脚本替身响应。另以原生两文本框之间的按钮作键盘对照。
- [独立返回探针](history.mjs)经回环地址提供本地预览文档。仅向测试页面注入导航驱动，向本地记录端发送步骤和布尔判据。用可信 pageshow.persisted 和实例一致性共同判定缓存，区分普通运行及显式关闭缓存。对每次返回均要求原文相等，任一不等则进程退出 1。
