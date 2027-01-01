# Batch E2（104）合规与多元化变现准备验收报告

核对日期：2026-12-28。

## 本地结论

E2 的可执行任务已完成。ads.txt 配置和公开HTTP状态已核查，非公开候选格式验证通过；CMP政策、选型及未来真实启用验收矩阵已形成；关于页已接入默认关闭的合规推荐位。无实际合作条目，广告、统计、CMP和推荐位均不加载。真实账号与发布事项保留。

## 逐项验收

| 需求 | 实际结果 |
|---|---|
| E104-01 ads.txt | 历史047记录的公开ID与当前配置一致。根域和www公开 /ads.txt 实测均HTTP 404、text/html、未重定向；本地public和预览无该文件。根据官方格式完成候选并由审计验证ID和格式精确一致。开发手册要求写入前取得明确授权，本轮为核查，故仅保存在规范目录；adsTxtConfigured=false。 |
| E104-02 CMP | 已核对Google认证CMP、欧洲地区用户同意政策、隐私消息、撤回及基础/高级Consent Mode。未来首选Google Privacy & messaging，认证Usercentrics作备选；建立首次、失败、拒绝、部分同意、同意、撤回、重访、跨组、语言和设备验证矩阵。尚未安装、配置真实CMP或采集真实用户同意。 |
| E104-03 推荐位 | config/recommendation-readiness.json 默认false且空目录；关于页非弹窗挂载组件。真实规范路由、正式origin、单条审核记录、静态HTTPS目的地和固定origin共同准入。合成正向组件测试验证紧邻链接的佣金披露、sponsored、noopener、noreferrer、no-referrer；拒绝不安全地址、无审核、多条、敏感/法务/未知页面。当前无任何合作链接或空占位。 |
| E104-04 回归 | 43份预览HTML、双引擎逐页检查和关于页375/1440布局通过，现有广告槽位/隐私页面回归通过。广告、统计及推荐配置均未启动。 |

## 详细准备材料

- [ads.txt 核查](../specs/104-batch-e2-commercial-readiness/ads-txt-check.md)
- [非公开 ads.txt 候选](../specs/104-batch-e2-commercial-readiness/ads.txt.candidate)
- [CMP 评估与验收矩阵](../specs/104-batch-e2-commercial-readiness/cmp-assessment.md)
- [推荐位准入和运营规范](../specs/104-batch-e2-commercial-readiness/recommendation-guidelines.md)

上述资料引用 Google 官方 ads.txt、认证 CMP、用户同意政策、Consent Mode 和付费链接规范，以及 FTC 对佣金披露的指导。账户状态与具体地区的法律适用性需专业审查，Google认证不是全面法律合规认定。

## 实际测试

| 检查 | 结果 |
|---|---|
| npm run type-check | 通过 |
| npm run test:unit | 60文件，460项通过 |
| npm run test:components | 29文件，152项通过 |
| npm run test:ssg | 21文件，25项通过 |
| npm run test:inventory | 154身份和映射通过，负向夹具拒绝 |
| npm run build:preview | 43 HTML生成成功 |
| node scripts/check-commercial-preparation.mjs | 候选行、开关、目录和预览文件检查通过 |
| check-adsense-readiness preview | 43 HTML、172页脚、35指南通过；无广告、商业推荐或CMP元素 |
| Playwright Chromium / WebKit | 20项全部通过，外部请求0、控制台错误和hydration mismatch为0 |
| 公网ads.txt只读HTTP核查 | 两地址均404，本地及公开响应记录一致 |

无正式包生成或部署。正式dist 381个文件摘要与既有基线一致；依赖锁SHA256一致。实际广告和统计均 false。

## 修改文件

- docs/specs/104-batch-e2-commercial-readiness/{spec,design,tasks,ads-txt-check,cmp-assessment,recommendation-guidelines}.md、ads.txt.candidate
- docs/product/requirements.md、docs/product/progress.md、docs/architecture/decisions.md
- config/recommendation-readiness.json、src/utils/recommendation.ts、src/components/monetization/RecommendationSlot.vue、src/views/pages/AboutPage.vue
- scripts/check-commercial-preparation.mjs、scripts/check-adsense-readiness.mjs
- tests/unit/recommendation.test.ts、tests/components/recommendationSlot.test.ts、e2e/commercial-preparation.spec.ts

## 单独保留事项

| 事项 | 当前状态及后续条件 |
|---|---|
| ads.txt 真实写入 | 未获本轮明确授权；需核实账号中的站点卖方行、DIRECT关系及具体写入批准 |
| Google后台与广告 | 未登录、未改动；站点审核、政策中心、ads.txt抓取状态和广告单元须另核 |
| CMP真实接入 | 方案评估完成；地区流量、真实账号配置、合规审查、存储、同意/拒绝/撤回及供应商网络验收待批准 |
| 真实推荐业务 | 无合作、佣金或真实推荐地址；需要实际产品评测、商业协议、审核及负责人启用授权 |
| 外部/人工 | 真实设备、读屏、Firefox完整回归与正式发布保留。 |

## 证据

[类型](evidence/104/type.log) · [单元](evidence/104/unit.log) · [组件](evidence/104/components.log) · [SSG](evidence/104/ssg.log) · [库存](evidence/104/inventory.log) · [预览构建](evidence/104/build.log) · [商业审计](evidence/104/commercial-audit.log) · [隐私](evidence/104/privacy.log) · [公开HTTP](evidence/104/public-ads-txt.log) · [浏览器](evidence/104/browser.log) · [诊断摘要](evidence/104/browser-summary.json) · [正式dist](evidence/104/dist-unchanged.json) · [依赖锁](evidence/104/dependency-lock.json)。

体验服务已核对首页及关于页 HTTP 200，浏览器已打开 http://127.0.0.1:4186/about/。默认关闭时关于页不存在商业推荐区域。
