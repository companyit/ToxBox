# Batch E1（103）零 CLS 广告位验收报告

## 结论

E1 的全部可执行本地验收通过。实际广告和统计配置均保持 false，35个工具的操作区与相关工具之间已接入统一组件，关闭时不渲染任何可布局广告元素。现有广告白名单及敏感文档边界保持原有授权范围。无新增依赖，无正式打包、部署或真实广告请求。

## 需求与证据

| 项目 | 实际验收 |
|---|---|
| E103-01 关闭行为 | 43份预览静态HTML逐一检查；Chromium、WebKit 各访问全部43页并核对 hydration 后无广告元素、广告与统计加载器及数据层。35工具×2宽度×2引擎共140次间隔测量全部与原相关工具 margin 完全一致，偏差0px；所有浏览器定向测试外部请求0。Vue 的 v-if 注释锚点不产生元素或占位。 |
| E103-02 强制豁免 | 永久拒绝 totp、json-redact、contact、privacy、terms，并拒绝全部28个既有敏感工具、未批准页面、路由身份不一致、非规范路径、查询/片段、preview/local和非批准origin。单元和组件测试临时放宽测试夹具白名单，强制豁免仍生效；实际配置不变。 |
| E103-03 固定布局 | 工具操作区之后、相关工具区之前挂载 AdSlot。独立内存编译夹具开启广告准入并使用合成内容，无供应商请求。320/375宽度固定100px，768/1440宽度固定120px；上下各32px安全距离。注入400px高合成内容后，两个引擎的槽位高度与后续区块位置完全一致。Chromium 四种宽度的 Layout Shift 增量均为0；WebKit 不提供该性能条目，几何坐标证据均通过。 |
| E103-04 回归与交付 | Batch B接力、Batch D视觉、全站广告位及路径回归34项通过，追加双引擎CLS测量2项通过。 |

## 实际执行

| 检查 | 结果 |
|---|---|
| npm run type-check | 通过 |
| npm run test:unit | 59文件 / 457项通过 |
| npm run test:components | 28文件 / 150项通过 |
| npm run test:ssg | 21文件 / 25项通过 |
| npm run test:inventory | 154项映射和拒绝负向夹具通过 |
| npm run build:preview | 43份HTML生成成功 |
| check-adsense-readiness preview | 43 HTML、172页脚、35指南检查通过 |
| Playwright Chromium + WebKit | 34项通过，额外2项CLS复验通过 |

修复记录：SSR 测试改为接受 Vue 正常的非渲染注释；浏览器夹具补齐 JSON 导入属性、使用实际SFC测试入口、处理 Vite 库输出数组并提供浏览器编译环境常量。最终全量定向复验通过。实际广告设置始终关闭。

## 修改文件

- src/components/monetization/AdSlot.vue、adSlotEnvironment.ts
- src/utils/adSlot.ts、src/app.ts、src/components/layout/ToolPageLayout.vue
- scripts/check-adsense-readiness.mjs
- tests/unit/adSlot.test.ts、tests/components/adSlot.test.ts、tests/helpers/adSlotBrowserFixture.ts、e2e/ad-slot.spec.ts
- docs/specs/103-batch-e1-ad-slot/、docs/product/requirements.md、docs/product/progress.md、docs/architecture/decisions.md、本文及证据

## 未验证与保留

真实 AdSense 广告单元、供应商内容装载、真实线上 CLS、真实设备、人工辅助技术、Firefox 和正式环境仍待后续独立验收。当前广告资格只许可四个导航路径；工具挂载点尚无实际投放资格。新增广告单元、白名单调整、侧栏、真实投放、统计和正式发布需要独立授权。本轮的零 CLS 结果限于合成内容装入已确定尺寸的槽位。

## 验收证据

[类型](evidence/103/type.log) · [单元](evidence/103/unit.log) · [组件](evidence/103/components.log) · [SSG](evidence/103/ssg.log) · [库存](evidence/103/inventory.log) · [构建](evidence/103/build.log) · [隐私](evidence/103/privacy.log) · [34项回归](evidence/103/browser-accepted.log) · [CLS复验](evidence/103/browser-cls.log) · [坐标与请求证据](evidence/103/layout-summary.json) · [正式dist摘要](evidence/103/dist-unchanged.json)。

正式 dist 的381份文件摘要与基线一致（fcc8d7894a3bae1d85a24f31dce61afdd87cc63730d40fef94af7eba3853bfb1）。依赖锁SHA256与既有基线一致（4a00248938be36aa57fb4e76f0be263f6015dd8d25d29533d9d9e1baa85db21d）。
