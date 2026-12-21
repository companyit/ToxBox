# 071 · 调用路径与威胁模型

## R1 调用图

- config/adsense-readiness.json → utils/adsense.adSenseScriptFor → seo.createPageHead → scripts/ssg.mjs 只输出 application/json 与 data-src。客户端 main → app.createSiteApp → App.vue → useRouteAccessibility 的 onMounted、afterEach → applyPageHead 将声明替换为带 src 的脚本。R1 仅按 path 检查广告。
- main 在目录和旧书签 replace 之后创建 createWebHistory，等待 isReady 并挂载，再调用 analytics.startAnalytics → dataLayer、gtag config 与主动 page_view → 注入 gtag/js。afterEach 继续报告。R1 检查查询，遗漏片段。没有其他业务加载器。
- HomeView 的 router.push、RouterLink、重试 router.replace → router/index.beforeEach → Vue Router 4.6.4 的 changeLocation → history.replaceState/pushState。popstate 可在守卫前改变地址，pagehide 还会保存滚动状态。SiteHeader 和首页原生锚点、工具页 RouterLink 指南、legacyToolPath、normalizeKnownPath、hashTarget 分别读写片段或保留查询。R1 以统计许可、广告路径和敏感分类换文档，直接历史调用未经过路由。
- 已运行的第三方可以读取当前地址、来源、页面输入和输出，监听点击、表单、下载名和历史事件。队列脱敏、禁用自动 page_view、移除标签以及 no-referrer 均不能撤销这种能力。受控替身不能代替真实平台验证。

## 设计

正式构建在首次创建 history 前锁定文档组。以规范路径、原许可和完整地址确定广告加统计、仅统计、无许可、敏感组。路由、History API 和原生锚点在越界前走文档导航。仅改片段时通过同站已知 index.html 别名强制新文档，随后按原契约规范化。仅对同源页面执行策略。两处注入时复核，文档来源策略限制站内后续请求的来源泄露。

对原生片段、历史遍历、pageshow、可见性及焦点复核。浏览器已经提交的地址可能先被旧页面看到，重载只能限制后续驻留。不能隔离恶意同权限代码或保证外站传入的 referrer 已脱敏。合规放行依赖独立环境验证。

## 兼容性裁决

三引擎模拟缺失 Navigation API 的对照显示，脚本可在原生 location.hash 写入返回后立即读到新片段。即便未触发替身的后续事件且重载后无残留，也不能消除同步窗口。负责人决定维持已批准范围，另审旧浏览器策略，保留发布阻塞。禁止擅自关闭无参入口。
