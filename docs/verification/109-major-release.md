# 109 大版本综合验收与发布交付报告

验收日期 2026-12-29。依据[开发手册](../product/codex-feature-development-plan.md)、[109规格](../specs/109-major-release-verification/spec.md)。本轮负责人批准本地正式打包，上传及部署由负责人操作。

## 开发手册核查

| 手册任务 | 本地核查与状态 | 保留事项 |
|---|---|---|
| A1 | 35个工具分类、导航及面包屑，英文与预设另有专用路由 | 无本地待办 |
| A2 | 099 IN35-01～05照原规格复核，首页快捷入口、名单整理、筛选复制、Excel一键下载、取消与数据失效由全站回归覆盖 | 真机与实际Excel/WPS人工粘贴 |
| A3 | sitemap确定性日期、robots、404、静态白名单、正式本地HTTP验证 | 公开托管新版本行为、ads.txt、分享图需核验/单独授权 |
| B1～B3 | 纯内存跨工具接力、场景筛选、快捷搜索、移动端首屏和示例、文件失败恢复 | 实际人工效率与用户反馈 |
| C1～C3 | 标题描述、真实FAQ及显式索引门禁 | GSC真实收录 |
| C4 | 10个速查区与105条工作流角色、按路由资源 | 真实搜索效果 |
| C5 | 三个实际模式预设、独立内容及可抓取父子入口 | 30～60天曝光/点击 |
| C6 | 3个英文页面，真实双语切换及互惠hreflang | 海外真实用户、其他工具及中文政策译文 |
| D1～D4 | 双主题、响应式工作台、焦点、缩放、动效与极端兼容 | 实体设备、人工读屏、真实浏览器配置及色觉设备 |
| E1 | 广告关闭零DOM、外部请求、额外占位；敏感路径豁免验证 | 真实投放不在授权范围 |
| E2 | 候选ads.txt、CMP评估、默认关闭推荐及账户准备 | 真实账户授权、发布ads.txt、CMP及合作审核 |
| E3 | 推广素材、内部合成演练、30天复盘机制已有记录 | 正式上线后渠道发布、真实数据和收入 |

## 已发现问题与修复

- 全站测试入口独立页面清单停留在43份HTML，补入C5/C6六页并继续校验49份静态HTML与源码/产物摘要。
- 旧表格断言将C4新增速查表纳入操作结果，修复为限定工具工作区内的真实结果表格；行数、字节导出、清空、取消、复杂字段安全断言保留。
- E103零占位断言只接受旧相关导航，适配C5专用场景链接及C6英文工作台的原生网格gap，验证40个工具/预设工作区各两尺寸共80项布局；保留广告零DOM及请求检查。
- 旧IPv4搜索断言未区分全局快捷搜索与首页搜索，改用精准标签匹配；统计细则断言混入新增FAQ，限定工作区原生details并保持真实键盘及几何验证。
- 正式发布验收补齐英文路径、独立语言配对与hreflang缺失/重复/错误目标负向断言。中文和英文敏感路径清单同步，关闭广告、统计及推荐的状态保持。
- 发布验证中的增长截图使用各用例独立输出目录。全量执行可通过显式工作进程数量提高速度，默认仍沿用既有单工作进程。

## 预览性能与布局补测

图片构建预算：共享校验1391/32768字节，裁剪Worker 6727/32768字节，转换Worker 103667/163840字节，图片共享校验无pdf-lib模块。两浏览器13条路径×5种尺寸/文字设置（1440、768、375、320及320px/200%）共130项布局无页面横向溢出、外部请求0。首次JS解码资源字节数范围238861～290520（含共享应用代码），首页253003、英文首页238861、英文工具264977；采样不加载待操作的重型PDF/OCR/XLSX模块。此数据是本地资源尺寸及布局观察，真实网络、Core Web Vitals及线上海外性能尚待验证。

## 实际本地回归结果

| 检查 | 结果 |
|---|---|
| 类型检查 | 通过 |
| 单元测试 | 477项通过 |
| 组件测试 | 153项通过 |
| 旧用例库存 | 154项映射、唯一owner及负向验证通过 |
| SSG | 29项通过 |
| 本地预览构建 | 49份HTML |
| 全量Chromium/WebKit回归 | 1080项执行，1041通过、39旧断言失败 |
| 最终定向复验 | 66项通过，覆盖全部39失败身份和额外27项 |
| 发布包契约（隔离样例） | 17项通过 |
| 正式SEO隔离候选 | 7项通过，49页双引擎SSR/hydration、44 canonical及5 noindex |
| 隐私/商业与性能预算 | 通过 |

全量后变更仅三个测试文件和商用敏感路径配置、发布测试及规格文档；src目录源码摘要与全量回归输入一致，依赖锁一致。最终配置重新构建并运行全量单元/组件/SSG、广告零间距、商业准备、C5/C6和所有失败身份复验；不能将1041+39描述为一次无失败运行。首轮因已知旧断言中止，第二轮完整执行，日志均保留。WebKit文本整理回归修正为等待目标页面的实际控件启用，再检查hydration，避免整页隔离导航销毁旧执行上下文。

Firefox本机再次启动失败，日志明确显示 Could not find profile folder，未运行Firefox功能用例。

## 正式交付结果

`npm run build:release` 成功，正式域名 https://www.v7luck.com。生成正式dist（414公开文件、49份HTML、44 sitemap URL、5个noindex，17,260,963字节），归档9,683,744字节。构建脚本独立解包核验与站点完全一致；二次验证确认全部414文件与package manifest一致，归档SHA256一致。旧dist381文件回滚副本与108基线摘要一致。

- 上传目录 [dist](../../dist/)（将其内容上传到站点根目录）。
- 发布归档 [toolhug-20261229123656881-e0fa11ba-site.tar.gz](../../.ci/handoff/toolhug-20261229123656881-e0fa11ba/toolhug-20261229123656881-e0fa11ba-site.tar.gz)。
- [SHA256校验文件](../../.ci/handoff/toolhug-20261229123656881-e0fa11ba/toolhug-20261229123656881-e0fa11ba-site.tar.gz.sha256)。
- SHA256 `d5779d7e2b28b0d67a81654b99475c5266040d75af7b5c04d85e883ad93dcdaf`
- 旧正式站点回滚副本 [previous-dist](../../.ci/handoff/toolhug-20261229123656881-e0fa11ba/previous-dist/)。
- 正式站点HTTP、归档一致性和两浏览器实际PDF/图片/JSON-YAML Worker验收6项通过。正式包全路径、别名、无JS、整页敏感隔离及中英文草稿清除3项通过，Chromium/WebKit第三方请求均0。
- 正式静态审计49 HTML、196信任链接、40指南，广告脚本、统计、广告槽及商业推荐仍关闭；ads.txt未生成。正式SEO生产head使用已批准域名，预览仍全noindex无canonical。无新增依赖，锁文件SHA256与108一致。

实际正式dist的本地服务已启动，首页及英文首页直接请求验证canonical及hreflang后打开首页。[体验正式首页](http://127.0.0.1:4186/) · [英文首页](http://127.0.0.1:4186/en/)。

## 未验证事项

Firefox本机配置目录问题、真实移动设备和人工辅助技术、真实原生翻译模型及系统级剪贴板与打印、各独立办公软件的格式推断留待验证。正式站点尚未上传本次归档，上传后需核验实际HTTPS、robots、sitemap、404、尾斜杠跳转、资源和语言标签。GSC收录、CTR、地区排名、真实用户转化、PV/RPM及渠道推广执行等外部结果未知；30～60天后按既有E3机制复盘。正式广告审批、ads.txt、分享图和CMP及合作推荐仍基于单独授权。本轮仅本地正式打包，无部署。

## 证据与关联文件

[任务](../specs/109-major-release-verification/tasks.md) · [类型](evidence/109/type-final.log) · [单元](evidence/109/unit-final.log) · [组件](evidence/109/components-final.log) · [SSG](evidence/109/ssg-final.log) · [库存](evidence/109/inventory-final.log) · [预览构建](evidence/109/build-final.log) · [完整回归](evidence/109/browser-retest.log) · [失败复验](evidence/109/browser-fixed.log) · [源码及回归摘要](evidence/109/regression-summary.json) · [布局性能](evidence/109/layout-performance.json) · [资源预算](evidence/109/image-performance-final.json) · [Firefox](evidence/109/firefox-launch.log) · [SEO隔离验收](evidence/109/seo-production.log) · [包契约](evidence/109/package-contract.log) · [正式构建](evidence/109/release.log) · [正式入口](evidence/109/release-entry.log) · [发布隐私隔离](evidence/109/release-isolation.log) · [正式商业审计](evidence/109/privacy-production.log) · [交付摘要](evidence/109/release-summary.json)。
