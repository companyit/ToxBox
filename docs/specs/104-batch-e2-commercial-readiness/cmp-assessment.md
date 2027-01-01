# CMP 评估及启用门槛

核对日期：2026-12-28。

## 现状、适用范围与官方依据

站点面向全球公开访问，尚无获准地区流量/账号证据。目前 AdSense 和 Analytics 双停，站点不运行 CMP。欧洲经济区、英国、瑞士的 Google 个性化广告须符合认证 CMP + IAB TCF 要求；无认证的流量在某些情况下可能只适用非个性化或受限广告，但这不代表可绕过同意义务。Google认证不等于法律合规。正式选择需确认地区、账户、数据处理及合同责任。[Google发布商CMP要求](https://support.google.com/adsense/answer/13554116?hl=en) · [EU用户同意政策](https://www.google.com/about/company/user-consent-policy/)

## 选型

| 方案 | 已核对事实 | 工程/商业适配 | 结论 |
|---|---|---|---|
| Google Privacy & messaging | AdSense后台提供经认证的欧洲法规消息，支持管理选项、撤回入口；文档说明支持TCF v2.4 | 现有唯一计划广告平台为AdSense，优先减少独立供应商与配置工作；费用、账户、标签加载顺序和隐私边界待实际核验 | 未来授权后首选验证 |
| Usercentrics CMP | 官方认证列表中ID 5，Web/App/CTV | 如有多个广告/分析供应商、地区管理需求时再评估。需要核对具体产品版本、合同、费用、语言、同意记录、存储/网络端点 | 备选，未安装、未采购 |
| 自建非认证横幅 | 无认证证据 | 自建UI并不提供合格的TCF认证及供应商信号，维护成本较高 | 不作为欧洲个性化广告放行方案 |

[官方认证清单](https://support.google.com/adsense/answer/13554116?hl=en) · [欧洲法规消息](https://support.google.com/adsense/answer/10961068?hl=en) · [撤回入口](https://support.google.com/adsense/answer/14852903?hl=en)

## 未来待批准的技术验收

站点选择严格默认拒绝，未得到相应许可时不初始化广告/统计标签。Google Consent Mode 基础模式在用户许可前阻止标签通信；高级模式在拒绝时仍可能发出无Cookie信号，当前不适用站点零传输目标。CMP自身必要请求、同意记录及存储也须单独核对并获准。统计需独立目的授权，广告同意不自动授予统计。仅选型，不集成。[Consent Mode官方说明](https://developers.google.com/tag-platform/security/concepts/consent-mode?hl=en)

| 场景 | 待真实验证的通过条件 |
|---|---|
| EEA/UK/CH或地区未知、首次访问、慢加载或失败 | 标签默认阻断；消息清楚列出目的及数据接收方；无用户数据/广告统计请求，CMP自身经批准的必要请求单独记录 |
| 拒绝 | 拒绝与同意同样易用，工具功能仍可使用，无广告/统计标签、非必要存储 |
| 部分同意 | 广告与统计目的分别映射；只有明确许可且页面符合白名单、规范路径、正式origin时才评估加载；不可把拒绝复写为同意 |
| 全部同意 | 仅获批用途、地区及页面；核对 TCF/供应商状态、实际网络字段和脚本；关闭未批准自动事件 |
| 撤回、重访、跨组导航 | 可访问的隐私/Cookie设置入口；停止后续相关处理并按核准策略重建隔离文档；过往已传数据不能凭删除标签撤回 |
| 语言、键盘、移动及读屏 | 中文/英文可读、同意和拒绝可操作、焦点可见，配置错误时默认阻断 |
| 账号与运营 | 保存合规所需同意证据，经审核的数据最小化、留存及撤回策略；账户状态与CMP认证有效性复验 |

先在被批准的隔离测试环境使用合成标记和外部网络拦截，记录首次、拒绝、同意、撤回、刷新、重访和跨组导航的请求、Cookie/存储及事件。当前不宣称上述CMP场景已实现或通过。英国撤回及告知参考[ICO Cookie指南](https://ico.org.uk/media/for-organisations/guide-to-pecr/guidance-on-the-use-of-cookies-and-similar-technologies-1-0.pdf#page=40)；实际适用法律与具体方案由负责人及专业合规审查确认。
