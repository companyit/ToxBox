# 091 · PRODUCT-028 图片文字识别 OCR 验收与发布交付

2026-12-26启动，2026-12-27恢复验收。负责人确认027上线并明确批准028本地OCR、新增OCR依赖及中英模型同源资源，完成后只交付本地正式dist，由负责人上传。项目 ToolHug-013。[规格](../specs/091-image-ocr/spec.md) · [设计](../specs/091-image-ocr/design.md) · [任务](../specs/091-image-ocr/tasks.md)。

**结论：PRODUCT-028 全部可执行本地验收通过（PASS），正式本地版本交付 READY，负责人自行上传，真实线上验收独立保留。**

## 功能与验收映射

|需求|优先级|实现与验收边界|
|---|---|---|
|OCR28-01|P0|本地单张普通JPG/PNG、10MiB以内、单边10000、2000万像素；英文、简体中文及中英混合选择，实际OCR结果只读文本、复制及UTF-8 TXT下载。空文字、错误和超限提示；保留原始识别结果。|
|OCR28-02|P0|使用固定Tesseract.js 7.0.0发布Worker消息协议，基础LSTM JS/WASM同源；显式同源模型URL、cacheMethod:none。Worker封装限制fetch/importScripts/XHR路径及方法；单任务单Worker，初始化期即可立即终止，60秒保护、取消、清空、语言变化、换图、离页自动作废。图片内容和识别结果未上传或持久化。|
|OCR28-03|P0|真实Chromium/WebKit合成英文、简体中文和混合图片识别，文本含所有目标字样，实际TXT下载字节一致，模型请求按所选语言加载，缺失模型失败、取消无过期输出。中文原始结果含词间及部分字间空格。|
|OCR28-04|P1|独立办公页和目录、搜索别名、语义控件、可见状态及指南。新增敏感路线及广告排除，正式noindex、24索引URL不变，广告和GA保持暂停。|
|OCR28-05|P0|依赖锁定、11项资源批准清单及SHA、SSG/正式候选、类型、单元组件、实际浏览器及发布包验证。|

当前34工具（办公20、开发14）、42 HTML（含404）、34指南，24个正式索引URL（19工具），15个工具不在索引白名单，新工具入口 `/office/image-ocr/`。

## 依赖、资源和隐私边界

负责人独立批准新增所需OCR依赖及模型；本轮以 `npm install --save-exact ... --ignore-scripts --no-audit --no-fund` 安装。直接声明增加 tesseract.js@7.0.0、@tesseract.js-data/eng@1.0.0、@tesseract.js-data/chi_sim@1.0.0，core锁定7.0.0。本轮新增17个npm包，依赖和锁文件原有包版本未改动。

为确保初始化阶段也可取消，采用固定7.0.0浏览器Worker协议，显式基础LSTM JS及WASM，模型采用4.0.0_best_int版本。避免默认CDN路径和持久模型缓存，封装Worker资源加载，构建端仅发布批准的同源OCR资源。11项资源合计7,754,596字节（含许可），仅用户开始识别时加载引擎和所选模型。首次识别依赖本站资源下载；后续浏览器HTTP缓存行为由宿主管理。OCR模型禁IndexedDB持久缓存，不向外部站点发送图片。

第三方通知与资源许可随包提供：Tesseract.js/core Apache-2.0许可证、Worker bundle许可注记及已安装的regenerator/zlib许可证；语言包MIT元数据与上游Tesseract traineddata来源在通知中记录。当前是已安装锁定资源与通知核查，未宣称完全的传递依赖法律或安全审计。官方资料 [Tesseract.js本地安装](https://github.com/naptha/tesseract.js/blob/master/docs/local-installation.md)、[固定版本7.0.0](https://github.com/naptha/tesseract.js/releases/tag/v7.0.0)、[API](https://github.com/naptha/tesseract.js/blob/master/docs/api.md)。

[11项资源大小与SHA](evidence/091/ocr-resources.json)。生产探针发现本地Vite对.gz资源返回Content-Encoding，常规fetch自动解压。修正测试使用HTTP原始响应读取，比对每个资源压缩字节及SHA；实际浏览器仍正确解析模型。缺失模型HTTP404，JS及WASM MIME正确。

## 实际识别结果

两种浏览器均通过实际合成图片识别。以下为真实返回文本，换行以行分别表示。

|语言|输入|Chromium、WebKit实际结果|
|---|---|---|
|英文|LOCAL OCR TEST / HELLO WORLD|LOCAL OCR TEST / HELLO WORLD|
|简体中文|本地文字识别 / 图片识别测试|本 地 文字 识别 / 图 片 识 别 测试|
|中英混合|本地文字识别 / HELLO WORLD|本 地 文字 识别 / HELLO WORLD|

中文字样按忽略空白比较全部吻合；引擎产生的空格保留，英文换行及原文直接下载。此结果限定在清晰合成印刷字符、指定语言和机器环境，真实OCR准确率与手写、低清晰度、复杂表格等场景未知。

生产实际探针 Chromium/WebKit 各1个中英混合样本，在320像素视口验证同源 Worker/JS/WASM/两模型按需请求、结果及实际TXT一致、外部请求0、URL不含图片名、localStorage/sessionStorage/可查询IndexedDB名单不变、pagehide清除。全部41已知目录真实200/别名308/未知404，11资源原始SHA一致。[生产探针](evidence/091/production-probe.json)。

## 实际测试

|检查|结果|
|---|---|
|依赖|固定版本安装完成，依赖与锁文件新增范围已核对，资源摘要保存。|
|类型|通过。|
|单元组件|575/575，81文件全部通过。包括文件扩展名和大小、PNG验证、语言集合、11资源包、固定Worker协议与初始化取消。|
|SSG|23/23，20文件；42静态页面，正式白名单未扩容。|
|定向浏览器|Chromium及WebKit各4项、8/8通过（三种语言及错误/取消/缺失模型场景）。Firefox 4项在启动阶段失败。|
|完整E2E|此前运行被自动审批额度耗尽所中断，恢复后标准项目入口 `node scripts/e2e-run.mjs chromium webkit` 退出0，Chromium 413/413、WebKit 413/413，共826/826，无失败、重试；预览构建、输入输出摘要一致、端口释放通过。|
|测试迁移库存|154项映射、原文件SHA、唯一owner、发现及负向夹具通过。|
|生产候选|正式42页、24索引URL、34指南、168条页脚检查、无广告脚本、GA与广告双停。生产实际OCR探针通过。|

[Vitest](evidence/091/vitest.log) · [SSG](evidence/091/ssg.log) · [首轮浏览器日志](evidence/091/browser-initial.log)。

完整回归证据：[运行摘要](evidence/m106c3/runs/2026-12-27T00-40-47.135Z-1221/run.json) · [逐项结果](evidence/m106c3/runs/2026-12-27T00-40-47.135Z-1221/results.json) · [构建摘要](evidence/m106c3/runs/2026-12-27T00-40-47.135Z-1221/build-sha256.json) · [六组实际OCR及资源记录](evidence/091/ocr-quality.json) · [库存](evidence/091/inventory.log)。最终完整回归包含模拟剪贴板实际参数核对及真实TXT下载。

## 修改文件范围

新增 `src/utils/imageOcr.ts`、`src/views/pages/ImageOcrPage.vue`、`scripts/ocr-worker-local.js`、`scripts/ocr-resources.mjs`、对应类型声明及测试。更新依赖锁、Vite、SSG、release输入版本核对、独立资源清单、第三方通知、工具注册/路由/目录/搜索/图标/指南、广告隔离及隐私页。同步独立页面数量及回归断言。文档同步091规格、计划、路线图、工具清单、架构决策及发布指南。

## 未验证及外部事项

|事项|状态|
|---|---|
|Firefox|BLOCKED，继承025–027，本轮4项实际启动报Could not find profile folder，未执行业务断言。|
|真实OCR与语言精度|NOT VERIFIED，手写、倾斜、低清晰度、复杂排版和真实用户样本未进行人工签收。PDF OCR、繁体中文及其他语言不属于本批准范围。|
|设备与无障碍|真机iPhone/Android、桌面Safari真实键盘、读屏、实际系统剪贴板与系统保存、低内存设备性能待验收。|
|安全及成本|本地已验证模型同源、缓存策略及无外部请求；任意恶意图像的内存上界、完全依赖安全审计及真实托管CSP未验证。|
|外部市场与商业|024真实用户、搜索及账户报表等保留。|
|部署|负责人自行上传正式dist；站点真实HTTPS/CSP、缓存、OCR资源MIME、线上版本及回滚仍待验证。|

发布时必须保留完整 `ocr-assets/` 包，模型/JS/WASM固定同源路径，不将缺失资源回退为首页。参见 [发布指南](../release/runbook.md)。

## 最终正式包与上传交付

2026-12-27最终 `npm run build` 退出0，候选 `toolhug-20261227005006473-2b4ee8ea`，377站点文件、42HTML、34指南、24索引URL。收据/清单/归档SHA、dist与site逐文件字节、11项OCR模型及资源摘要、独立页面集合、正式/预览广告双停检查均通过。最终正式包再次通过真实生产OCR双浏览器、本地HTTP所有路由及11项资源状态/MIME/原始字节比对，生产探针已刷新。标准发布入口6/6通过，[构建入口日志](evidence/091/build-entry.log)。

- 上传目录 `dist/`，约19 MiB。
- 正式发布归档 `.ci/handoff/toolhug-20261227005006473-2b4ee8ea/toolhug-20261227005006473-2b4ee8ea-site.tar.gz`，约9.1 MiB。解压后上传全部站点文件至根目录，包含完整ocr-assets。
- 收据 SHA-256 `2ceaa123c4ccd5a89dd648c8451c5ff9ecd5863369cbf02a7cfe13d52cb9afad`
- 清单 SHA-256 `74f85adf713cf6a2b899b9781ae2018aa9f7cae8ef324c8752a86c3a5c49ce83`
- 归档 SHA-256 `35d72aa3da8fcbda8baa02f2c478ede80394425c0e1766a1d155217e1104c0b4`

[最终交接凭据](evidence/091/handoff.json)。027归档仍保留。负责人上传后新增工具体验地址 https://www.v7luck.com/office/image-ocr/，实际正式环境可用性由上传后验证。
