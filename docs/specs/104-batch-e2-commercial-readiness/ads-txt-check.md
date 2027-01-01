# ads.txt 核查及候选

核对日期：2026-12-28。

历史047由负责人提供的公开发布商标记为 ca-pub-2420716265318225。仓库 config 中记录一致；按官方规范去掉 ca- 前缀，候选 [ads.txt.candidate](ads.txt.candidate) 仅含一行 UTF-8 文本。DIRECT 的含义是发布商直接控制卖方账户并存在直接商务关系，当前尚未登录账户核对该条件及站点所有权。候选不是已获得的账户授权记录。

[官方 ads.txt 指南](https://support.google.com/adsense/answer/12171612?hl=en-AU) · [ads.txt FAQ、根域及DIRECT字段](https://support.google.com/adsense/answer/9785052/ads-txt-faqs) · [发布商ID查找](https://support.google.com/adsense/answer/105516?hl=en)

- 本地 public/ 和当前预览没有 ads.txt，adsTxtConfigured=false。
- 只读探测 https://www.v7luck.com/ads.txt 和 https://v7luck.com/ads.txt 均返回HTTP 404，Content-Type text/html，未发生重定向。此为当前公开HTTP响应，无法据此判断账户状态或政策违规。
- 本轮授权为配置核查，开发手册明确要求写入 public/ads.txt 前获得授权；候选仅位于规范文档目录，不复制到public、正式dist或线上。
- 未来门槛：负责人提供脱敏 AdSense Sites 中该站点实际复制的广告卖方行、账户ID和DIRECT关系确认及写入授权；对照候选，审核变更后同步 public 文件、adsTxtConfigured、静态产物白名单及审计。仅在另外获准的正式发布后核对根域和www的GET响应为200、纯文本 UTF-8、无HTML fallback，机器人规则不拦截、重定向符合官方要求并复核账户抓取状态。即使ads.txt可抓取，广告和统计启用仍需独立授权。
