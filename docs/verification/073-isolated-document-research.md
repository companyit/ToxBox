# 073 · 隔离子文档研究验证

2026-12-21 · 010B-R4 · **发布 BLOCKED，维持 NO-GO**。建议仅另批 B 的页内帮助试点，旧端保护 A 需单独裁决。C 能隔离直接读取，但其 AdSense 部署不符合政策。见[调用图、协议、官方依据和九维评估](../specs/073-isolated-document/design.md)、[逐引擎数据](../specs/073-isolated-document/results.json)和[任务清单](../specs/073-isolated-document/tasks.md)。

## 冻结与复现

基线 PASS。分支 checkpoint/product-010b-r2，HEAD 为 12643b84eb76ddc3f5da41a49320d2d27871a0e7。R1 为 52d39097d725879e5cc16c0a0f86ff9efb3f6015，main 为 91b03fcba27055c1086048d4c0f8aabc8bb75848。暂存区为空。开工有 R3 两份已改产品文档与五份未跟踪文件，保留其原文。候选 toolhug-20261221115407635-e3c04cde 的 1690 份输入开工仅两份产品文档有差异。原 manifest 校验及 dist 对候选 site 的 345 文件比对通过。原归档 SHA-256 为 db85a6320d3892fe0835af1e0f9d77cf827ced6c5d30e51c68f8d75657862a32。未重建、重签或复用为新候选。

macOS 27.0 arm64，Node 24.21.0，Playwright 1.64.0。使用仓库已有依赖与本地浏览器。由仓库根执行，保留既有 R2 dist。Firefox 的临时用户目录位于本地实验目录。命令只输出合成判据。

```sh
node docs/specs/072-document-isolation/probe.mjs
node docs/specs/073-isolated-document/lab.mjs
node docs/specs/073-isolated-document/cache.mjs
```

[主实验](../specs/073-isolated-document/lab.mjs)包含普通父页、消息页、敏感页和子页脚本替身，加载[指南原型](../specs/073-isolated-document/guide.mjs)。路由拦截合成 app.lab.test、frame.lab.test 和 apart.test。仅在合成敏感页强制嵌入以检验最坏情形。[缓存实验](../specs/073-isolated-document/cache.mjs)使用两个 127.0.0.1 随机端口、临时配置和 CSP，回传步骤与布尔值。无真实广告、点击、GA 属性或用户内容。

|执行记录|退出码|本次标准输出 SHA-256|
|---|---|---|
|072.log，6 组|0|c9d1efdb2068ade733dc8489d42f760a5b53fd50bbdb4c812b7e7de7e25c56f5|
|final.log，12 组|0|5a2850b7851e1e455f8144c48c3cb39e668e0cd3481a8804b93408a9ccb17236|
|cache.log，3 组|0|0a9c9fd4f1c4096595c303f9cbc1c7e392f182383ed07d7f37b0d13707b00b8c|

日志留在本机 .ci/product010b-r4-22VvMw，随文档提供的 results.json 提取各组结果与 072 关键字段，SHA-256 为 ab194e2bfaeaf0e1e7623bf40138ecc7717567980715b595a0e5d8e32be5292d。缓存命中和版本可能随环境变化，退出码不代表所有安全目标通过。

## 逐引擎结果

|判据|Chromium 156.0.8078.4|Firefox 157.0|WebKit 27.2|
|---|---|---|---|
|072 模拟无 Navigation API，顶层脚本不能同步读新片段|FAIL|FAIL|FAIL|
|同源路径、同源双许可的隔离能力|FAIL 两种可读|FAIL 两种可读|FAIL 两种可读|
|不透明源、异源同站、跨站双向直接读取隔离|PASS 3/3|PASS 3/3|PASS 3/3|
|空 sandbox 阻止替身执行|PASS|PASS|PASS|
|协议合法应答、异常拒绝|PASS 2、15|PASS 2、15|PASS 2、15|
|撤回卸载、会话更新|PASS|PASS|PASS|
|卸载自动清除子源 localStorage|FAIL|FAIL|FAIL|
|普通页、敏感页、后退、前进重算许可|PASS 4/4|PASS 4/4|PASS 4/4|
|实际 BFCache 恢复|PASS 2/2|NOT VERIFIED 0/2|NOT VERIFIED 0/2|
|页内草稿和位置恢复|PASS 6/6|PASS 6/6|PASS 6/6|
|默认 Tab 到达帮助控件|PASS|PASS|FAIL|

### 读取和消息

- 071 负例未改。[072 原探针](../specs/072-document-isolation/probe.mjs)复跑输出摘要与上轮相同。原生 API 存在时三引擎均未同步读到新片段，模拟缺失时全部读到。六组均能读取目标链接意图，别名未复现同文档同步读取。后续重载不消除先前暴露。
- 六个可读对照均能取得另一端输入，子页还读到父页查询、片段和框架元素。九个隔离样本均不能。父页设置 hash 前后分次探测，C 的判断依据是执行脚本前已建立的源边界，未在赋值同一调用栈计时。若保留任何顶层第三方脚本，原风险仍在。空 sandbox 下子脚本没有运行，其主动读取 NOT VERIFIED。
- 15 个执行样本中子页来源为空、自身地址无标记、CSP 阻止探测连接。无来源的同源对照仍能直接读。摄像头权限策略仅 Chromium 接口报告禁止，其余 NOT VERIFIED。未调用设备权限。
- 每引擎父端拒绝来源异常两次、同源错误窗口一次、格式两次、序号和过期会话三次、伪造事件一次、关闭后一次。子端拒绝错误发送方、重放各一次，另拒绝索取输入、未知页面和附加字段。授权前禁止发送，首次及重新授权各一次确认，未收到敏感标记。协议只约束受审实现，无法阻止任意脚本主动发消息或可信源失陷。
- 同源可读父主机 Cookie。不透明源无法使用被测存储。独立子域读不到父主机专属 Cookie，可读写自身 Cookie、两类 Web Storage 和 IndexedDB。跨站样本三引擎可用后两类存储，Cookie 仅 Chromium 和 Firefox 读回。分区和跨会话持久性 NOT VERIFIED。撤回使框架脱离、旧会话作废，重建仍读回存储标记。
- 生命周期实验以可信 pageshow.persisted 和文档实例一致同时成立为命中。pagehide 释放框架，敏感页撤回模拟同意，返回及再次前进均未重新建框。只在首次普通页有框架。

### 交互和商业

- 390、1024 CSS 像素下各测滚动、展开、抽屉。18 次均恢复合成长文本、焦点、选区、编辑器及页面滚动，文档、历史长度和 URL 未变，未发现草稿写入被测 Cookie 和 Web Storage。WebKit 六次需 Option+Tab，默认行为仍未通过。独立页前进后退的简单样例六次返回均有输入，072 实际 R2 指南六次均丢草稿，不能依赖自动恢复。
- 初测发现 WebKit 失焦后选区从 [4,10] 变成 [0,0]，原型改为在 Tab 或指针离开前记录。其余调试涉及隔离初始 Cookie、Firefox 合成事件构造、WebKit 跨源属性访问及选择器歧义。保留真窗口错误来源和合成伪造两类负例，最终增加索取输入及标记断言。详情见同目录 run1 至 run4 本地日志。
- 320、390、1024 宽度下占位分别为 304、374、1008，无横向溢出，模拟无内容时保留 96 像素高度。布局 PASS。真实移动体验、旋转、软键盘、iOS Safari、Android Chrome 和读屏 BLOCKED。真实展示、收益和 GA 等价归因 NOT VERIFIED，账户与同意核验 BLOCKED。模拟框架不可作为投放许可。

## 交付边界

仅新增 073 文档、研究脚本和结果，更新三份产品文档。应用、四个广告入口、16 个统计入口、带参及片段限制、21 个敏感工具与 30 工具无广告规则均未更改。未新跑正式构建、全量产品测试或线上验收。未提交、推送、合并或部署。等待负责人验收和独立授权。
