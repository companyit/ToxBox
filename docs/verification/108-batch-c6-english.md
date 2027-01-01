# Batch C6（108）英文出海试点验收报告

验收日期 2026-12-28。依据 [开发手册](../product/codex-feature-development-plan.md)、[英文市场既有证据](../product/024-english-market-evidence.md) 和 [108 规格](../specs/108-batch-c6-english/spec.md)。本批次为最小英语试点，海外真实搜索需求和付费指标仍未知。

## 交付内容

| 页面 | 实际功能 |
|---|---|
| [English home](http://127.0.0.1:4186/en/) | 英文工具入口、英文导航与本地处理说明、可切换中文 |
| [JSON Formatter & Validator](http://127.0.0.1:4186/en/developer/json-formatter/) | 默认精确数字模式、原生模式、2/4空格、美化、压缩、校验、错误定位、示例、手动复制回退、下载 |
| [CSV to JSON & JSON to CSV](http://127.0.0.1:4186/en/office/csv-json/) | 双向转换、对象或二维数组、严格或兼容JSON、展开嵌套对象、记录路径及范围、有限预览、复制和下载 |

英文独立展示层复用既有纯 TypeScript 算法，无复制算法、无新增 npm 依赖。两工具均提供英文错误、提示、具体限制、操作说明和各三条真实 FAQ。示例覆盖长编号、精确小数和前导零。英语导航显示实际存在的两个工具；关于、联系、隐私和条款暂链接已有中文页并明示语言。中文完整工具与英语页面在页脚/页首提供对应语言链接；其他中文页可进入英语首页。保存输入需主动复制或下载，切换语言和刷新清除输入。

## SEO 与隐私

三个真实语言配对（首页、JSON、CSV）使用明确路由。正式候选索引由41增至44；35工具目录身份不变，预览产生49份HTML（含404）。英语页 HTML lang=en，中文 zh-CN；正式模型每页自身 canonical，双方同时获索引授权才输出三条互惠 hreflang=en、zh-CN、x-default（中文路径）。英语 WebApplication 与 FAQPage 采用真实正文，并使用英文面包屑、英语 OG locale。已同步生产 SSG 输出和静态候选校验以及客户端导航增删规则；本轮实际静态输出为 preview，所有49页 noindex,follow、无 canonical/hreflang alternate 或正式 sitemap。正文语言切换链接具有目标语言属性，不是head搜索索引标记。

两个英语工具均进入敏感文档隔离策略，未加入广告/GA许可，用户输入不上传、不保存到URL或存储。浏览器公共诊断器验证本轮用例无外部请求、异常或 hydration mismatch。静态审计49 HTML、196信任页链接、40工具/预设指南，广告、统计、推荐及CMP全部保持关闭。正式dist 381文件摘要及依赖锁摘要与107完全一致。

## 本地验收结果

| 检查 | 实际结果 |
|---|---|
| npm run type-check | 通过 |
| npm run test:unit | 477项通过 |
| npm run test:components | 153项通过 |
| npm run test:inventory | 154项通过 |
| npm run test:ssg | 29项通过 |
| npm run build:preview | 49份HTML成功 |
| 语言配对SEO模型及DOM | 3对互惠、自身canonical、单方索引抑制、切换清理和真实FAQ通过 |
| Chromium/WebKit 定向回归 | 56项通过，包括三个英文页、无JS、直达刷新、旧C5/B及静态资源 |
| Chromium/WebKit 复制与下载补测 | 2项通过，模拟剪贴板载荷及实际下载字节精确一致，语言切换清除草稿 |
| 本地HTTP | 三页200，省略尾斜杠时308并保留查询参数 |
| 隐私及商业审计 | 通过 |

首轮 SSG 发现原品牌测试对每页硬编码中文品牌，英语页面因此出现1项失败。修正测试依据页面语言验证实际品牌，同时继续检查中文品牌及 favicon，全部29项复验通过。静态无JS提示也同步英语版本。新增测试覆盖默认模式、精度、前导零、嵌套字段、错误及刷新；浏览器回归实际结果已记录。

## 修改文件

- `docs/specs/108-batch-c6-english/{spec,design,tasks}.md`，产品需求、架构决策、开发手册、进度、验收报告。
- `src/data/englishPages.ts`、`englishErrors.ts`、`pages.ts`、`indexing.ts`、`src/router/routes.ts`、`config/site-release.json`。
- `src/views/pages/EnglishHomePage.vue`、`EnglishToolPage.vue`、`src/components/layout/SiteHeader.vue`、`SiteFooter.vue`、`src/App.vue`、`src/composables/useRouteAccessibility.ts`。
- `src/utils/seo.ts`、`sensitivePages.ts`、`scripts/ssg.mjs`、`scripts/check-adsense-readiness.mjs`。
- 新增 `tests/unit/englishSeo.test.ts`、`tests/components/englishSeoDom.test.ts`、`tests/ssg/englishPages.test.ts`、`e2e/batch-c6-english.spec.ts`，同步既有显式目录计数、品牌、语言与发布候选验收清单。历史迁移测试身份保持完整。

## 未验证事项

Firefox 历史本机 profile 启动阻塞暂保留，本轮没有复跑该引擎；真实海外用户、实体手机、人工读屏、正式环境 hreflang 被搜索引擎处理、GSC 收录和30～60天的曝光点击及商业结果均待后续验证。正式候选SEO模型已验证，未执行正式发布构建、打包或部署。英文信任政策页及其他工具翻译等待后续扩展。

## 验收证据

[类型](evidence/108/type.log) · [单元](evidence/108/unit.log) · [组件](evidence/108/components.log) · [库存](evidence/108/inventory.log) · [预览构建](evidence/108/build.log) · [静态](evidence/108/ssg.log) · [双引擎浏览器](evidence/108/browser.log) · [复制下载补测](evidence/108/browser-copy.log) · [隐私审计](evidence/108/privacy.log) · [商业](evidence/108/commercial.log) · [正式dist及依赖锁](evidence/108/dist-digest.json)。
