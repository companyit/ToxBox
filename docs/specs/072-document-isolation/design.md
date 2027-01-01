# 072 · 完整文档隔离的能力与边界

2026-12-21 · 研究稿，未获实施授权。[规格](spec.md) · [隔离原型](probe.mjs) · [实测结果](../../verification/072-document-isolation-research.md)

## 结论

优先保留 B 作为站点可控跨组导航的设计。R2 已实现其主要机制。**仅靠完整文档导航，无法保证缺失 Navigation API 时已运行的顶层脚本读不到任意原生片段写入。** 旧脚本与页面拥有同一个可观察的地址。若浏览器先提交片段，随后才通知页面，第一次读取已经可能发生。扩大换页次数也没有补上这一时点。

不建议把所有 RouterLink 换成普通链接或把每个片段改成服务器路径。前者不能阻止直接赋值，后者改变链接语义且可能将片段内容写入请求和日志。保留现有许可范围时，需另审 C 的可行性；接受进一步缩小范围时，才考虑 A。现状维持 NO-GO。

## P1 · R2 实际调用图

以下依据本机安装的 Vue Router 4.6.4、项目源码和 R2 候选复核。SSR 不注入执行中的浏览器路由。图中“统计组”指路径资格，最终还需正式来源和构建条件。

```mermaid
flowchart TD
  URL[首次 URL] --> M[main.ts 判目录与旧书签]
  M -->|已知别名或旧书签| R[location.replace 到规范文档]
  M -->|规范入口| P[installDocumentBoundary 锁定初始组]
  P --> H[createWebHistory 和 createSiteApp]
  H --> V[Vue Router 4.6.4]
  V --> G[normalizeKnownPath 和 beforeEach]
  G -->|跨组| N[文档请求]
  G -->|同组| W[changeLocation 调用 History API]
  W --> J[实例包装器再次判断]
  J -->|同组| T[原生 pushState 或 replaceState]
  J -->|跨组| N
  V --> A[挂载及成功导航后更新 head]
  A --> S[seo.ts 复核实际 URL 后激活广告]
  V --> B[isReady 和挂载后调用 startAnalytics]
  B --> E[实际地址和许可一致才加载 GA]
  T --> F[afterEach 更新 head 统计与焦点]
  F --> S
```

- [入口](../../../src/main.ts)在 createWebHistory 之前安装[文档边界](../../../src/utils/documentBoundary.ts)。[app.ts](../../../src/app.ts)传递回调给[守卫](../../../src/router/index.ts)。已识别的首页旧工具片段在创建应用之前映射到批准目录，普通查询和片段不作工具名推断。
- [首页](../../../src/views/HomeView.vue)的 router.push、[指南 RouterLink](../../../src/components/layout/ToolPageLayout.vue)、导航重试的 router.replace 会经过路由守卫。原生跳转及外部直接改地址并不保证经过守卫。[Vue Router 导航守卫](https://router.vuejs.org/guide/advanced/navigation-guards.html)只覆盖路由器发起或处理的导航。
- 本机 node_modules/vue-router/dist/vue-router.mjs 的 useHistoryStateNavigation 在首次缺状态时 replace，在 push 前写原记录的滚动和前向位置，再写新记录。popstate 由框架监听，pagehide 可保存滚动状态。[路由辅助](../../../src/composables/useRouteAccessibility.ts)在挂载和成功导航后更新 head，后续处理目标焦点及播报。[广告](../../../src/utils/seo.ts)与[统计](../../../src/utils/analytics.ts)分别检查实际地址。
- [页头跳转](../../../src/components/layout/SiteHeader.vue)、首页分类是原生锚点。指南链接虽由 RouterLink 提供 navigate，也能先在文档捕获阶段被截获。普通同路径跨组点击会取消默认操作并抢在 Vue 写历史之前换文档。修饰键、另开窗口、下载与非同源请求不可一概拦截。

## P2 · 时序与分组

```mermaid
flowchart LR
  AD[广告及统计许可 4 页] <-->|完整文档| GA[仅统计许可 12 页]
  AD <-->|完整文档| U[带参数或片段及未知地址]
  GA <-->|完整文档| U
  AD <-->|完整文档| S[敏感工具 21 页]
  GA <-->|完整文档| S
  U <-->|完整文档| S
  U -->|同组片段可复用无标签文档| U
```

敏感路径优先分类，含参数时仍在敏感组。工具无广告。广告组的四页同时在 GA 许可范围内，故 GA 总数为 16。图中 U 不含 S。原生跨组导航要重新确认源地址、目的地址、实际装载脚本和原始组，不能只对比上一个 SPA 路由。

|触发|最早可用时点|B 的操作和局限|
|---|---|---|
|受控 RouterLink / 原生锚点|路由提交前或阻止默认行为的点击阶段|先计算目的组，越界直接发起文档请求，不先把目标写到旧地址。旧脚本仍可能先从 window 捕获监听读取 href。|
|站内 pushState / replaceState|调用浏览器方法之前|跨组改用 assign / replace，区分保留和覆盖历史，不转移未审查的 state。实例包装不等于拦截所有浏览器原语。两种写入本身不会触发 [hashchange](https://developer.mozilla.org/en-US/docs/Web/API/Window/hashchange_event)。|
|有 Navigation API 的原生片段写入|可取消的 navigate 事件|检查 [hashChange](https://developer.mozilla.org/en-US/docs/Web/API/NavigateEvent/hashChange)、可取消性和目标地址，阻止后再发请求。不能由 API 存在推导出每次导航都可取消。|
|缺失 API 的原生 location.hash|浏览器可能已同步改变地址|写入 → 旧脚本同一任务读取 → popstate / hashchange → 重载。**FAIL**。详见 [HTML Location 标准](https://html.spec.whatwg.org/multipage/nav-history-apis.html#dom-location-hash)和 [popstate 时序](https://developer.mozilla.org/en-US/docs/Web/API/Window/popstate_event)。|
|前进后退及恢复|可能沿用缓存文档|常规跨组记录应指向不同文档。旧历史记录不能假定已按新策略生成。恢复复核仅限制后续活动。|

### 建议的完整文档契约，未实施

1. 尽量在生成链接时使用公开、固定、无用户数据的目标。解析同源目标，映射白名单与敏感组。无资格、未知地址或配置不一致时不授予权限。
2. 受控跨组先判断后导航。不同路径、查询使用完整规范 URL。同路径仅片段变化时，单纯 assign 同路径加片段可能继续复用原文档。优先使用已知目录的显式文件别名请求，查询与片段按原语义保留。只允许同源已知目标，禁止通用跳转参数、重放输入或写入浏览器存储。
3. 新文档在任何脚本激活前对照地址与许可。旧文档不挂载目标 DOM。已执行的脚本可能持有监听器、计时器和 DOM 引用，不能以删除 script 标签证明失效。同源文档切换也无法对抗所有同权限脚本、已泄露数据或曾被保存的窗口引用。
4. pagehide 时按现有工具契约撤销临时资源，避免写入输入。pageshow、可见性、焦点恢复时复核实际 URL、初始许可、当前配置与标签状态。冲突时阻止新动作，重建合格文档。不得将 BFCache 视为卸载或自动清空，不依赖 unload。按 [pageshow](https://developer.mozilla.org/en-US/docs/Web/API/Window/pageshow_event)记录可信 persisted 和原实例标识。
5. 对“查看指南”“返回操作”“跳过导航”这类本页动作，优先研究只移动焦点和滚动，不改地址、不加入历史。另设明确的深链操作，保留 href 供无脚本访问和另开页面。代价是普通页内动作不再更新可复制地址或创建后退点。确需换文档且有草稿时提示先保存，提供取消或另开选项，不复制输入到 URL、history.state 或本地存储。需独立审批交互行为和无障碍验收。

## P3 · 入口与服务器兼容

|入口|要求与风险|
|---|---|
|规范目录、已知文件、缺斜杠|37 个目录 200。37 个显式文件和 36 个缺斜杠入口一次 308 保留原查询的顺序、重复项、空值及编码，不将片段编码进查询。|
|片段跨组|以 /office/ 到 /office/index.html#SYNTH 为例。请求中仅有文件路径。响应 Location 为 /office/ 且不自行生成片段，浏览器继承原片段，最终目录 200。依据 [URI 片段](https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Fragment)及 [RFC 9110 §10.2.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-10.2.2)。直接写 location.hash 不需要服务器，请求规则无从事前拦截。|
|深链与旧书签|普通工具片段与查询保留。旧首页 #totp 按 [legacyToolPath](../../../src/utils/legacyToolLinks.ts)迁移到 /developer/2fa/ 并清理原锚点。不得把任意片段当路由。|
|未知入口|未批准的别名、缺失资源、直接 404 文档等保持真实 404。禁用首页兜底，禁止重写到获许可页面。|
|源站|[历史片段](../../release/nginx-www.v7luck.com.locations.conf)含 try_files，不能推断现网已经区分外部文件请求和内部 index 查找。按原始外部请求及已知目录判跳转，内部 index 查找不能再进入外部跳转。参见 [Nginx try_files](https://nginx.org/en/docs/http/ngx_http_core_module.html#try_files)。|
|CDN|分别核对边缘、回源、直达、冷/热缓存和 308 缓存键。不要复用含上一访客查询的 Location，不允许重写丢查询、插入早执行标签或将两次请求折回原文档。重定向由一层负责。原始 URL 与日志脱敏仍需运维核验。|

循环检测须记录状态序列、最终 URL、实例更替、受限页零加载和历史位置。服务器只服务文档，不能从请求判断用户片段。实际 Nginx、CDN 未访问。

## P4 · 同一判据下的选择

|维度|A 旧浏览器安全模式|B 完整文档隔离|C 顶层不执行第三方，仅隔离子文档|
|---|---|---|---|
|隐私|不具备事前能力时不加载，从源头消除旧脚本读取机会|受控路径有效，任意旧浏览器原生片段写入 FAIL|子文档不能直接读父地址或 DOM，需严格限制消息、引用和网络|
|兼容|需准确识别可靠能力，保守拒绝可能误伤|传统整页导航可用，原生片段存在缺口|沙箱、存储、同意及广告产品兼容待核|
|广告|旧浏览器四页失去曝光资格，超当前授权|无参四页保留，跨界增加重新加载|不能假定允许嵌入或仍可展示，需平台核验|
|GA|旧浏览器 16 页失去覆盖|干净入口保留，换页可能改变来源和会话解释|自动事件不可直接沿用，需评估限制字段的显式事件机制|
|草稿|可保留同页状态|真实换页会丢输入，建议区分页内动作与深链|父页可保留输入，禁止传至子文档|
|SEO|维持现有静态路径|复用目录和别名，不新增索引页|主内容仍由顶层 SSG 提供，不应索引隔离端点|
|性能|旧浏览器少请求|同路径试验增加 308 和目录请求、重新挂载|新增上下文、资源及消息开销|
|开发复杂度|低至中，需能力矩阵与回归|中，需守卫、无脚本与历史兼容|高，需独立信任边界和平台适配|
|单人维护|较低，需长期更新支持策略|中，尽量复用 R2 并减少特殊跳转|高，增加隔离策略、事件协议、同意和版本管理|

C 原型仅使用带 allow-scripts、不带 allow-same-origin 的 [sandbox iframe](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe)，禁用来源，不加载供应商。子文档已有代码在父片段变化后仍然存在。若正式设计，必须禁止顶层第三方加载器、避免同源逃逸、杜绝父页面透传任意 URL/DOM，按文档生命周期管理子文档与同意。原型只验证读权限，未证明满足所有脚本停用条件。不能据此建议直接嵌套真实广告标签。

**建议决策顺序**：保留 R2 和 NO-GO。优先单独审批 B 的可控导航与草稿保护验收。若必须消除旧浏览器同步窗口，评估 A 的商业影响并另批，或先独立论证 C 的平台可行性。若两者均不允许，则不能签署全面隔离通过。
