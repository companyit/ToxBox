# 079 · 广告商业就绪

2026-12-23 核验范围为仓库与 Google 公开政策。纯广告收入。配置允许首页、办公、开发、关于四页，30 工具无广告。GA 许可为七个公共入口和九个工具页。两类加载受正式上下文与无查询、无片段规范地址约束，21 个敏感工具隔离。脚本许可、请求、展示、收益各自核验。路径规则与替身证据沿用 071 和 078。生产及账户状态 BLOCKED。

|风险|严重程度 / 状态|负责人需提供的证据或后续验收|
|---|---|---|
|站点审核与政策中心|高 / BLOCKED|脱敏 Sites 状态、日期、政策中心及流量限制，核对域名匹配。 [站点审核](https://support.google.com/adsense/answer/12176698)|
|目录页或关于页内容价值及广告位置|高 / NOT VERIFIED|四页各自审核。分类页验证有独立实用说明与可用目录，关于页验证实质内容。核对 Auto ads、排除项、桌面及移动截图、广告与点击目标间距、可关闭交互及布局位移。 [发布商政策](https://support.google.com/adsense/answer/10502938) · [内容价值](https://support.google.com/publisherpolicies/answer/11112688)|
|地区同意|高 / BLOCKED|英国及全球服务覆盖的欧洲经济区、瑞士核对 Google 认证 CMP、TCF 及实际广告模式，分别记录拒绝和撤回。美国按适用州核对限制数据处理及退出。加拿大、澳大利亚、新加坡由负责人核对适用规则、用户位置及同意配置，具体合规结论待外部核验。 [Google CMP](https://support.google.com/adsense/answer/13554020) · [美国州隐私设置](https://support.google.com/adsense/answer/9560818)|
|查询、片段与文档内第三方|高 / BLOCKED|首次带参或片段不初始化。已经加载的脚本及旧浏览器同步片段风险见 071。需要受控验证四页、导航和恢复的请求字段。|
|GA 增强型衡量|高 / BLOCKED|负责人导出事件开关、脱敏规则、Consent Mode、留存及地区设置。用合成数据核对 URL、来源、下载、表单及标识符，验证拒绝和撤回。 [增强型衡量](https://support.google.com/analytics/answer/9216061) · [PII 政策](https://support.google.com/analytics/answer/6366371) · [数据遮盖](https://support.google.com/analytics/answer/13544947)|
|ads.txt 与广告收入报告|中 / BLOCKED|仓库 adsTxtConfigured=false。请负责人提供账户识别状态及实际线上响应摘要，并导出按页、国家、设备的广告报告页浏览量、展示、RPM 和收入汇总。|

上线决策仍为 NO-GO。不触发真实广告点击。聚合证据以脱敏截图或 CSV 交付，范围包括时间、页面、国家及设备。禁止携带用户内容、结果、文件名或敏感地址参数。

## 024当前状态

085已批准首发候选广告与GA双停，024核查配置、38页静态及两工具任务无第三方请求。原四页候选及统计策略是历史假设，复启须独立批准和重新通过真实网络、同意与账户门禁。[024商业验证](024-commercial-validation.md)。
