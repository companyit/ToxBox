# 顺手集 ToolHug · 面向 Codex 的功能迭代、SEO 增长与副业变现开发手册（v2）

> 文档状态：v2 升级版（针对**“已上线但反响不高，核心目标为副业广告收入”**重构）  
> 更新日期：2026-12-27  
> 适用仓库：ToxBox / ToolHug-013（35 个工具、43 个静态 HTML、19 个 Web Worker）  
> 技术基线：Vue 3 + TypeScript + Vite + SSG，纯浏览器本地处理，零后端依赖  
> 线上域名（仓库配置）：`https://www.v7luck.com`

---

## 0. 已上线但反响不高：三层漏斗快速诊断

新站上线后流量和收益低，通常卡在以下 3 层中的某一层。**在让 Codex 大规模改代码前，建议先打开 Search Console 对照排查**：

| 漏斗层级 | 典型现象 | 对应本仓库的已知硬伤（源码/产物核实） | 对应执行批次 |
| --- | --- | --- | --- |
| **第 1 层：没收录 / 没曝光** | 收录页少、日曝光 < 100 | [indexing.ts](../../src/data/indexing.ts) 仅含 **24 条**（16 个工具是 `noindex`，未进 [sitemap.xml](../../dist/sitemap.xml)）；无 `<lastmod>`；纯工具偏薄内容；缺英文高 RPM 落地页；缺乏冷启动外链 | **Batch C + E** |
| **第 2 层：有曝光没点击** | CTR 偏低、排名在第 8~20 位 | [pages.ts](../../src/data/pages.ts) 缺 16 个搜索优化 `<title>`；[seo.ts](../../src/utils/seo.ts) 缺 `WebApplication` / `FAQPage` JSON-LD；缺 `og:image` 分享图；细分长尾场景预设页空白 | **Batch C + D** |
| **第 3 层：有点击留不住 / 不赚钱** | 跳出率高、PV ≈ 1.1、RPM 极低 | 移动端 375px 操作区顶部 `Y = 280~343px`（见 [seo-baseline-audit.md](seo-baseline-audit.md)），首屏被文案挤占；工具间反复下载再上传；`public/` 缺 `ads.txt`；[adsense-readiness.json](../../config/adsense-readiness.json) 仅允许 4 个导航页放广告（35 个工具页 0 广告）；全中文流量 RPM 天然偏低 | **Batch B + D + E** |

---

## 1. 给 Codex 的全局工作约束（每次开跑必读）

1. **先读规范与现有实现**：先阅读 [AGENTS.md](../../AGENTS.md) 及目标批次涉及的真实源码，不假设未检查过的代码结构。
2. **先规格后代码（最小范围）**：需要变更需求或架构时，先在 `docs/specs/<编号>-<名称>/` 补齐 `spec.md` / `design.md` / `tasks.md`，重大架构决定记录到 `docs/architecture/decisions.md`。
3. **技术与隐私红线**：
   - 保持 Vue 3（组合式 API + `<script setup lang="ts">`）+ TypeScript + Vite；**不擅自新增 npm 依赖**。
   - **默认浏览器本地处理用户数据**：严禁上传、记录、埋点采集，严禁将用户输入写入 URL、日志、`localStorage` 或 `sessionStorage`。
   - 算法逻辑保留在 `src/utils/`，耗时任务使用 `src/workers/`，组件仅负责展示与交互。
4. **发布与商业化红线**：
   - 任何涉及**开启广告脚本、开启统计、写入 `ads.txt`、更新正式 `dist/`、线上部署或 Git 写操作**，均须负责人明确授权后才执行。
   - 本地开发验收统一使用 `build:preview` / `preview:local`（输出至 `dist-ssg`）。
5. **交互与无障碍底线**：全中文提示（英文试点页除外），失败不破坏原输入，键盘可操作、可见焦点环、兼容 `320px / 375px / 768px / 1440px`、深浅色与 `prefers-reduced-motion`。
6. **证据交付与时间 ROI**：不以编译通过替代行为验收；**日常迭代按变更范围分层验证**（见第 4 节），避免每次微调都消耗 10 分钟全量回归。

---

## 2. 源码核实的当前基线问题清单

| 维度 | 现状事实（已核实） | 影响 |
| --- | --- | --- |
| **导航分类硬编码** | [SiteHeader.vue](../../src/components/layout/SiteHeader.vue) 与 [ToolPageLayout.vue](../../src/components/layout/ToolPageLayout.vue) 硬编码分类数组 | 顶部“办公工具”**漏高亮 5 个新工具**：`file-translation`、`image-ocr`、`pdf-compress`、`excel-csv`、`csv-viewer` |
| **099 办公提效未收口** | [099-office-efficiency/spec.md](../specs/099-office-efficiency/spec.md) 有部分实现，但 `tasks.md` 仍未勾选 | 需先核验收口，避免重复开发 |
| **跨工具流转断层** | [098-operation-continuation.md](../verification/098-operation-continuation.md) 仅 4 个工具做了原地接力 | 会话 PV 难以提升，用户体验割裂（下载 → 换页 → 重上传） |
| **首页扫读成本高** | [HomeView.vue](../../src/views/HomeView.vue) 直接平铺 35 张卡片，无场景标签与全局 `Cmd/Ctrl+K` | 老用户找工具慢，新用户容易流失 |
| **SEO 索引与文件缺口** | [indexing.ts](../../src/data/indexing.ts) 仅 24 条，16 个高价值工具 `noindex`；`sitemap.xml` 无 `<lastmod>`；`public/` 无 `ads.txt` 和 `og:image` | 损失一半长尾词入口，AdSense 校验与社交分享不完整 |
| **结构化数据与标题** | `pages.ts` 缺 16 个 `searchTitles`；`seo.ts` 仅输出 `WebSite` 和 `BreadcrumbList` | 错失工具富摘要与 FAQ 展位 |
| **工具页内容偏薄/重叠** | `seo-baseline-audit.md` 记录了 `text-cleanup`/`text-workbench`、`image-convert`/`image-crop` 等语义重叠，指南偏操作步骤、缺排错与速查干货 | 影响 AdSense 过审与高单价 B2B 上下文广告匹配 |
| **首屏与科技感体验** | 375px 移动端工具操作区被标题与说明推至 `Y = 280~343px`；视觉偏表单文档风 | 移动端首屏转化弱，缺乏“现代专业工具”的辨识度 |
| **商业化结构单一** | [revenue-model-v2.md](revenue-model-v2.md) 测算仅 4 个导航页投放时，月访问 25,000 仅 ~$7.35 | 必须同时拉高 **英文高 RPM 占比 + 广告页覆盖率 + 单会话 PV** |
| **模板遗留文件** | `src/components/` 存在 `HelloWorld.vue`、`TheWelcome.vue`、`WelcomeItem.vue` 等 | 无引用时可在独立清理提交中移除 |

---

## 3. 总体迭代路线（五个可执行批次）

按**“先止损提效 → 放大流量与 RPM → 精致化体验 → 副业稳定变现”**排序：

```text
Batch A（底座修复、099 收口、上线基础体检）
   ↓
Batch B（用户痛点、首屏压缩、跨工具连用提升 PV）
   ↓
Batch C（SEO 破局：索引扩面 + 富摘要 + 内容增厚 + 细分预设页 + 英文高 RPM 试点）
   ↓
Batch D（克制科技感视觉与简洁交互升级）
   ↓
Batch E（副业变现架构：零 CLS 广告位契约 + 合规 + 轻量推广准备 + 30 天数据复盘）
```

> **副业冻结原则**：在拿到 GSC 真实自然曝光与点击前，**冻结新增第 36、37 个通用工具**。所有 Codex 算力优先投入到“让现有 35 个工具被搜到、被连用、卖得出更高 RPM”。

---

## Batch A（P0）：底座修复、099 收口与静态 SEO 体检

### A1. 消除分类硬编码，修复导航高亮漏项
- 基于 [tools.ts](../../src/data/tools.ts) 的 `category` 导出唯一查询函数（如 `getToolCategory(routeName)`），替换 [SiteHeader.vue](../../src/components/layout/SiteHeader.vue) 和 [ToolPageLayout.vue](../../src/components/layout/ToolPageLayout.vue) 中的硬编码数组。
- 补充单元测试，确保 21 个办公工具与 14 个开发者工具 100% 映射正确。

### A2. 核验收口 `099-office-efficiency`
- 对照 [099-office-efficiency/spec.md](../specs/099-office-efficiency/spec.md) 的 `IN35-01 ~ IN35-05` 检查现状并补齐缺失断言与验收记录。

### A3. 静态 SEO 基础文件体检（仅代码/脚本与报告，不擅自启用广告）
- 为 [scripts/ssg.mjs](../../scripts/ssg.mjs) 生成 `sitemap.xml` 时支持确定性 `<lastmod>`（来自页面维护日期字段，而非构建时间戳，避免每次构建误报更新）。
- 核查 `public/` 与 `config/`：列出待负责人确认后才生成的 `ads.txt` 模板、默认 `og:image`（1200×630 SVG/PNG 品牌分享图）规范；确认正式站 `https://www.v7luck.com/robots.txt`、`sitemap.xml` 与 HTTP 404 状态码。

---

## Batch B（P0）：用户痛点、首屏直达与会话 PV 提升

### B1. 纯内存一次性跨工具传递总线（同时提效 + 拉高单会话 PV）
- 新增 `src/utils/toolTransfer.ts`（或 `src/composables/useToolTransfer.ts`）：
  - **零持久化**：仅存 JS 内存，严禁写入 `localStorage` / `sessionStorage` / URL / IndexedDB。
  - 载荷结构：`targetRoute`、`sourceRoute`、`kind`（`'file' | 'files' | 'text'`）、数据本体与元信息。
  - 严格一次性消费（目标页挂载即 `consume()` 并销毁）+ 60 秒 TTL + `pagehide`/路由切离自动清理。
  - 接收方沿用各自既有的大小/格式/码元校验，超限提示中文原因且不破坏已有输入。
- **首批打通两条高价值链路**：
  1. **PDF 链**：`images-to-pdf` / `pdf-merge` / `pdf-split` / `pdf-organizer` / `pdf-compress` 结果区增加“继续整理 / 继续压缩 / 继续拆分”快捷按钮。
  2. **表格与文本链**：`excel-csv` → `csv-viewer` / `csv-json` / `record-diff`；`csv-viewer` → `csv-json` / `markdown-table` / `excel-csv`；`image-ocr` / `file-translation` → `text-cleanup` / `text-workbench` / `text-diff`。
- **商业副效应**：每次一键连用不仅帮用户省掉下载和重上传，还能自然将单会话 PV 从 `~1.1` 推高到 `1.5~2.0+`，直接成倍放大广告曝光基数。

### B2. 首页场景筛选 + 全局快捷直达面板（`Cmd/Ctrl+K`）
- 在 [HomeView.vue](../../src/views/HomeView.vue) 搜索框下方增加静态场景筛选胶囊：`全部 (35)` / `PDF 文档` / `图片与识别` / `表格与核对` / `文本处理` / `JSON 与日志` / `网络与安全`，可与关键词组合过滤。
- 在 `SiteHeader.vue` 增设极简快捷搜索按钮（桌面显示 `搜索 ⌘K`，窄屏仅图标），基于原生 `<dialog>` 复用 [toolSearch.ts](../../src/utils/toolSearch.ts)，支持上下键选择、`Enter` 跳转、`Esc` 关闭并恢复焦点。

### B3. 移动端首屏压缩 + 试用示例 + 能力降级引导
- **压低工具页操作区起始位置 `Y`**：在 [ToolPageLayout.vue](../../src/components/layout/ToolPageLayout.vue) 中收紧 375px 移动端面包屑、标题、副标题与间距，目标将首屏操作区起始 `Y` 从 `280~343px` 压至 **≤ 200~220px**，让用户打开手机就能直接点上传或粘贴。
- **试用示例按钮**：为高门槛工具（`regex-tester`、`cron-preview`、`ndjson`、`json-redact`、`record-diff`、`markdown-table`、`url-query`、`ipv4-subnet`）增加次级“填入示例”按钮（仅输入为空或确认后填入合成样本，绝不覆盖用户数据）。
- **明确降级引导**：为 `file-translation` 强化不支持 Translator API / 超时时的中文状态卡与替代说明，避免用户误判站点坏掉而秒关页面（降低跳出率）。

---

## Batch C（P0）：SEO 破局、内容增厚与高 RPM 出海试点

> 修改 `indexing.ts` 或 `pages.ts` 前，须同步检查 [scripts/ssg.mjs](../../scripts/ssg.mjs) 中的页面数量校验（当前 42 页）及 `tests/routingSeo.test.ts`、`tests/ssg.test.mjs`。

### C1. 补全 16 个缺失工具的 `searchTitles` 与高转化 `description`
- 补全 [pages.ts](../../src/data/pages.ts) 中以下 16 个工具的搜索优化标题与描述（公式：`核心搜索词 + 差异化卖点｜顺手集 ToolHug`，描述突出“本地处理不上传 / 保留精度 / 免费免登录”）：
  - 办公（8 个）：`file-translation`、`image-ocr`、`pdf-compress`、`excel-csv`、`csv-viewer`、`record-diff`、`file-diff`、`markdown-table`
  - 开发者（8 个）：`ipv4-subnet`、`ndjson`、`cron-preview`、`regex-tester`、`url-query`、`json-redact`、`json-diff`、`totp`

### C2. 扩展 JSON-LD 结构化数据（`WebApplication` + `FAQPage`）
- 在 [seo.ts](../../src/utils/seo.ts) 的 `createStructuredData` 中，为正式可索引工具页输出 `@graph`：
  - 保留原有 `BreadcrumbList`；
  - 新增 `WebApplication`（`operatingSystem: "All"`、`isAccessibleForFree: true`、映射对应 `applicationCategory`，**严禁虚构评分与评论**）；
  - 新增 `FAQPage`（直接复用 [toolGuides.ts](../../src/data/toolGuides.ts) 中页面真实可见的 `questions`）。
- 预览模式（`noindex`）继续不输出 `canonical` 与结构化数据。

### C3. 放开 14 个高搜索价值稳定工具进入正式索引
- 更新 [indexing.ts](../../src/data/indexing.ts)，建议第一批放开 **14 个全浏览器本地稳定可用工具**（将正式索引从 24 页扩充至 **38 页**）：
  - 办公（7 个）：`image-ocr`、`pdf-compress`、`excel-csv`、`csv-viewer`、`record-diff`、`file-diff`、`markdown-table`
  - 开发者（7 个）：`ipv4-subnet`、`ndjson`、`cron-preview`、`regex-tester`、`url-query`、`json-redact`、`json-diff`
- `file-translation` 因强依赖特定浏览器原生模型，待兼容环境稳定后第二批评估；`totp` 涉及密钥输入，维持 `noindex` 并永久禁投广告。

### C4. 工具页“内容增厚”（解决 AdSense 薄内容拒审 + 拉高上下文 RPM）
- 在 [toolGuides.ts](../../src/data/toolGuides.ts)（**注意按路由拆包或懒加载**，避免把 35 份长文同时打进每个页面的 JS 包增加负载）之外，为 **TOP 10 高价值工具**各增加 1~2 屏真正实用的结构化参考内容（放在指南卡片下方，不影响顶部操作效率）：
  - **常见报错排查表**：如 JSON 语法报错定位、CSV 在 Excel 打开变科学计数法/乱码的原因与解法；
  - **速查表 / 规范对照**：如 Cron 五字段常用写法速查、IPv4 CIDR 掩码与主机数对照表、HTTP URL 百分号编码常见字符表；
  - **边界说明**：为什么普通 `JSON.parse` 会丢失大整数精度，以及本地处理对比云端工具的隐私优势。
- 强化“相关工具”内链文案，结合 [relatedTools.ts](../../src/data/relatedTools.ts) 标注工作流角色（如“下一步：压缩”“上游：Excel 导出”）。

### C5. 差异化细分预设落地页（避开巨头大词）
- 先挑 **3~5 个真正有差异化、可复用现有组件**的细分长尾词做试点规格与路由（每个页面必须**真的预切对应模式 + 带对应合成示例 + 独立 FAQ/标题**，绝不制作雷同门页）：
  - 基于 `csv-json`：保留前导零的 CSV 转 JSON / 嵌套 JSON 展开为 CSV
  - 基于 `json-formatter`：大整数（BigInt）精确 JSON 格式化校验
  - 基于 `image-convert`：WebP 批量转 JPG / 本地 PNG 压缩
  - 基于 `pdf-compress`：无损本地 PDF 压缩
- 验收原则：先上线 3~5 个，用 GSC 观察 30~60 天曝光与点击，有效再扩面。

### C6. 高 RPM 英文出海试点架构（`/en/`，副业收入核心放大器）
- **背景**：相同流量下，美/英/加/澳/新英语区的 AdSense RPM 往往是中文区的数倍到十倍以上。
- **范围克制**：本批次仅完成**最小双语路由/`hreflang` 架构**，并优先落地 [024-commercial-validation.md](024-commercial-validation.md) 已备好样稿的 **2 个差异化英文试点工具**（`/en/developer/json-formatter/`、`/en/office/csv-json/`）+ 简易英文首页，经负责人审核后再扩展 `pdf-compress`、`pdf-merge`、`image-ocr`、`excel-csv`、`json-diff`、`json-redact`。
- 关键卖点文案聚焦：`100% Client-Side`、`No File Upload`、`Preserves BigInt & Leading Zeros`、`Free, No Sign-Up`。

---

## Batch D（P1）：克制科技感与简洁美学升级

> 目标风格：**冷静、干净、高信噪比的现代工程工具感**（类似 Linear / Vercel / Raycast），纯 CSS 零依赖，兼顾深浅色模式。

### D1. 升级设计令牌与质感（[base.css](../../src/assets/base.css)）
- 细化四层表面亮度（`canvas` / `surface` / `elevated` / `field`）。
- [SiteHeader.vue](../../src/components/layout/SiteHeader.vue) 使用半透明背景 + `backdrop-filter: blur(12px)`（`prefers-reduced-transparency` 下自动回退纯色）。
- 深色模式改用细腻内高光描边（`inset 0 1px 0 rgb(255 255 255 / .06)`）替代厚重实线边框，收细 Hero 网格与径向青蓝氛围光。
- 新增 `--font-mono: ui-monospace, 'SFMono-Regular', 'JetBrains Mono', Menlo, Consolas, monospace`，对统计数字、行号、代码、IP、Cron、时间戳统一启用 `font-variant-numeric: tabular-nums`。

### D2. 首页紧凑化与卡片呼吸感（[HomeView.vue](../../src/views/HomeView.vue) & [ToolCard.vue](../../src/components/tools/ToolCard.vue)）
- 压缩 Hero 纵向留白，1440px 首屏直接露出搜索栏、场景胶囊和至少一排工具卡片。
- 搜索栏升级为一体化“命令条”外观（内嵌放大镜 + `⌘K` 键帽提示 + 清除按钮，聚焦柔和光环）。
- 工具卡片右上角最多挂 **1 个极简能力微标签**（`本地` / `批量` / `OCR` / `高精度`），悬停轻微提亮边框与图标箭头位移。

### D3. 工具页三段式工作台与指南降噪（[ToolPageLayout.vue](../../src/components/layout/ToolPageLayout.vue) & [main.css](../../src/assets/main.css)）
- **顶部**：面包屑与指南同行紧凑排列；标题下方并排极简信任微徽章（`本地处理 · 不上传`、`离页即清`）。
- **主工作区**：突出“输入 / 配置 / 结果”层级和唯一主操作按钮；统一文件拖拽虚线框与格式/大小标签；长技术限制收纳到紧凑元信息行或 `<details>` 中，出错时高亮精确中文提示。
- **指南与参考区**：保留完整静态 HTML（利于 SEO），改为清爽的 2×2 卡片网格 + 等宽代码例块 + 原生 `<details><summary>` 折叠式 FAQ，视觉干净利落。

### D4. 动效与极端环境兼容性
- 过渡仅限 `transform`、`opacity`、`border-color`、`box-shadow`、`background-color`（`140ms~200ms`），严格包裹 `@media (prefers-reduced-motion: no-preference)`。
- 确保 `forced-colors` 高对比度模式与 `320px / 200%` 缩放无截断、无横向滚动。

---

## Batch E（P1 · 副业变现就绪）：分级广告位架构与运营闭环

> **重要**：所有广告开关与外部脚本变更**须负责人另行授权**；Codex 在开发阶段仅搭建“默认关闭、开启即合规”的技术底座。

### E1. 零 CLS 分级广告位组件契约
- 新增 `src/components/monetization/AdSlot.vue`：
  - **当 `adScriptEnabled === false` 时完全不渲染 DOM、不发请求、不留空白框**；
  - **永久禁投清单**（强制跳过，避免隐私与政策风险）：`totp`、`json-redact`、`contact`、`privacy`、`terms`；
  - **标准克制槽位**：位于**工具结果区与相关工具区之间 / 使用指南上方**，预设固定最小高度防 CLS 抖动；仅在超大屏桌面端（`>= 1440px` 且无挤压编辑区风险时）可选预留侧栏位；
  - 严禁贴边放置于下载/复制按钮旁防误触，严禁违规自动刷新广告。

### E2. 合规与多元化变现准备清单（人工 + 配置核查）
- `ads.txt` 放置于 `public/ads.txt`（待负责人确认 publisher ID 后写入）。
- 若覆盖欧洲（EEA/UK/CH）流量，提前评估接入 Google 认证的 CMP 同意管理方案。
- 在“关于”或高匹配工具指南区（非弹窗）预留**明确标注“推荐/含联盟链接”**的合规推荐位规范，用于冷启动期补充展示广告收入（例如面向开发者工具的云服务/监控或面向 PDF 用户的桌面端软件）。

### E3. 上线后低成本冷启动与 30 天复盘节奏
- **免费冷启动渠道**（主打“纯本地、绝不上传文件、无登录”差异化故事）：
  - 中文：V2EX、少数派、掘金、知乎回答具体排障问题
  - 英文（完成 C6 后）：Reddit（`r/webdev`、`r/excel`、`r/sysadmin`）、Hacker News（Show HN）、GitHub 示例仓库
  - 后续可评估轻量 **Chrome/Edge 扩展入口**引流回网页版
- **每 30 天只看 4 个核心数字**决定下一轮 Codex 任务：
  1. GSC 收录页数与有曝光页占比；
  2. 有曝光但 CTR < 3% 的页面 → 改 `title`/`description`；
  3. 平均排名在第 8~20 位的页面 → 加长速查表/FAQ/内链；
  4. 按国家与页面的真实 RPM / PV 分布 → 只向高回报页面投入迭代时间。

---

## 4. 分层验证命令（节省副业时间）

根据改动范围选择验证级别，**不必每次小改都跑 10 分钟全量双引擎回归**：

```sh
# 【轻量级】改文案、SEO 标题、指南、JSON-LD、indexing.ts 时必跑
npm run type-check
npm run test:ssg
npm run test:inventory

# 【中量级】改组件、交互、跨工具总线、样式布局时加跑
npm run test:unit
npm run test:components
npm run build:preview

# 【发布级】每个大 Batch 完成或准备上线前跑
npm test              # Chromium E2E
# 视觉美化（Batch D）额外在 preview:local 核查 320/375/768/1440px × 深浅色截图
```

---

## 5. 可直接复制给 Codex 的启动 Prompt

每次只发一个批次给 Codex，边界清晰、成功率最高：

### Batch A（修 bug + 收口 + 静态体检）
```text
请阅读 AGENTS.md 和 docs/product/codex-feature-development-plan.md，仅执行 Batch A（A1、A2、A3）：
1. 基于 src/data/tools.ts 抽取统一分类查询函数，修复 SiteHeader.vue 与 ToolPageLayout.vue 硬编码分类数组（补齐 5 个漏高亮办公工具）并补单测。
2. 对照 docs/specs/099-office-efficiency/spec.md 核对现状并补齐缺失验收与测试。
3. 在 scripts/ssg.mjs 支持基于确定性页面更新日期的 sitemap <lastmod>，并检查 public/ 缺失的 ads.txt / og:image 规范清单（仅出报告，不启用广告、不改正式 dist/）。
完成后运行 type-check、test:unit、test:components、test:ssg、test:inventory 并汇报结果。
```

### Batch B（痛点 + 首屏压缩 + 跨工具连用）
```text
请阅读 AGENTS.md 和 docs/product/codex-feature-development-plan.md，按 SDD 先建/更新规格后实现，执行 Batch B（B1、B2、B3）：
1. 新增纯内存一次性跨工具传递总线，打通 PDF 工具链与表格/文本高频链路（严禁写入 localStorage/sessionStorage/URL）。
2. 为首页增加场景筛选胶囊，并实现原生 <dialog> 的全局 Cmd/Ctrl+K 快捷直达面板（复用 src/utils/toolSearch.ts）。
3. 压缩移动端 375px 工具页首屏操作区起始 Y 位置；为高门槛工具补充不覆盖已有输入的“试用示例”按钮；优化 file-translation 不支持/超时中文降级引导。
约束：零新依赖、兼容深浅色与窄屏。完成后运行 type-check、test:unit、test:components、build:preview 与定向 E2E 验证。
```

### Batch C（SEO 破局 + 内容增厚 + 细分预设 + 英文试点）
```text
请阅读 AGENTS.md 和 docs/product/codex-feature-development-plan.md，执行 Batch C（先做 C1~C4，C5/C6 先提交最小规格等待确认）：
1. 在 src/data/pages.ts 为缺失的 16 个工具补全 searchTitles 与高转化 description。
2. 在 src/utils/seo.ts 的 createStructuredData 为可索引工具页输出 @graph（BreadcrumbList + WebApplication + 复用 toolGuides.ts 真实问答的 FAQPage，严禁虚构评分）。
3. 同步核查 scripts/ssg.mjs 页面校验与测试后，将 14 个稳定高搜索价值工具迁入 indexing.ts（totp 维持 noindex，file-translation 标注待验证），确保 preview 仍为 noindex 且无 canonical。
4. 为 TOP 10 高价值工具补充实用的速查表/报错排查内容（注意按路由懒加载，不明显增加无关页面首屏包体积），并在相关工具推荐中增加工作流角色标签。
5. 输出 C5（3~5 个细分预设落地页）与 C6（/en/ 双语架构与 json-formatter、csv-json 英文试点）的规格草案供审阅。
完成后运行 type-check、test:ssg、test:inventory、test:unit、test:components、build:preview 并汇报。
```

### Batch D（克制科技感视觉美化）
```text
请阅读 AGENTS.md 和 docs/product/codex-feature-development-plan.md，执行 Batch D（D1~D4）：
零新依赖、纯 CSS 与现有 Vue 组件升级全站为干净、克制、有工程科技感的界面：
1. 优化 src/assets/base.css 四层表面亮度、毛玻璃顶栏、深色模式内高光边框与 --font-mono / tabular-nums 等宽数字排版。
2. 紧凑化首页 Hero 与一体化命令式搜索栏，为 ToolCard 增加至多 1 个克制能力微标签并优化悬停质感。
3. 统一工具页三段式工作台（标题+本地处理微徽章 → 高对比主操作区 → 2×2 卡片化/折叠 FAQ 指南），精简冗长说明并统一拖拽上传与主次按钮视觉。
4. 严格尊重 prefers-reduced-motion、prefers-reduced-transparency、forced-colors、焦点环和 320/375/768/1440px 响应式。
完成后运行 type-check、test:components、build:preview 与 Playwright 布局截图检查。
```

### Batch E（零 CLS 广告位契约）
```text
请阅读 AGENTS.md 和 docs/product/codex-feature-development-plan.md，执行 Batch E1（保持 adScriptEnabled 与 analyticsEnabled 为 false，不发送任何外部请求）：
1. 实现默认完全不渲染的 src/components/monetization/AdSlot.vue 零 CLS 占位契约组件。
2. 内置强隐私/法务页强制豁免清单（totp、json-redact、contact、privacy、terms），并预留结果区下方/指南上方的安全挂载点。
3. 补充单元测试验证关闭状态下零 DOM、零外部请求，及敏感页即使开启也强制不渲染。
完成后运行 type-check、test:unit、test:components、build:preview 并汇报结果。
```

## SEO 起飞包（100 · A1/A3/C1～C3）本地完成

2026-12-27，负责人批准的批次完成：统一35工具分类、16工具元信息、33工具正式图谱、38条正式索引与确定性lastmod。449单元、145组件、25 SSG、154库存、类型、预览构建、隔离正式6项、定向E2E 12项通过。正式dist及广告统计暂停状态保留，现网仍为24条sitemap。见[验收报告](../verification/100-seo-launch-batch.md)。

## Batch C4（106）本地验收完成

10高价值工具新增43条速查、40条排障、20条边界；35工具105条工作流角色，33正式索引工具维护日期更新，43份预览HTML无索引泄露。468单元、152组件、27 SSG、154库存、类型、预览构建及36项双引擎浏览器定向回归通过。Firefox 临时配置目录启动失败保留，真实设备、人工、正式环境及真实指标待验证。商业配置关闭，无新增依赖、正式打包或部署。[106报告](../verification/106-batch-c4-reference.md)。

## Batch C5（107）长尾工具预设本地验收完成

三个独立任务入口（CSV转JSON保留前导零、嵌套JSON展开CSV、大整数JSON精确格式化）复用现有工具，真实切换默认模式、专属示例及FAQ，父工具提供可抓取链接。35工具目录保留，正式候选索引41页，预览46 HTML全noindex。473单元、152组件、28 SSG、154库存、类型、预览构建及50项双引擎定向回归通过。广告统计关闭，正式dist与依赖锁摘要一致；Firefox、真实设备、人工、正式环境和30～60天真实搜索指标保留。[107报告](../verification/107-batch-c5-presets.md)。

## Batch C6（108）英文出海试点本地验收完成

新增/en/英文首页、JSON Formatter & Validator、CSV/JSON双向转换英文页面，实际复用精确数字与字符串表格算法，提供语言切换及三对正式互惠hreflang、独立英文元信息FAQ。35工具目录保留，44正式候选索引、49预览HTML全noindex。477单元、153组件、29 SSG、154库存、类型、预览构建、56+2双引擎浏览器回归通过；依赖锁及正式dist摘要一致，广告统计仍关闭。Firefox、实体设备、人工、正式环境、真实海外搜索与商业指标保留。[108报告](../verification/108-batch-c6-english.md)。

## 109 大版本综合验收与正式交付

手册A1～E3本地范围完成复核。正式索引44，预览/正式49 HTML，35个基础工具保留。既有战术和SEO试点的线上效果、真实用户、设备、Firefox环境及合规授权仍列为后续验证。负责人授权本地正式发布包；详见[109报告](../verification/109-major-release.md)。
