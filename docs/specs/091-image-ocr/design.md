# 设计
负责人已明确批准 Tesseract.js 与同源英文/简中语言数据。锁定7.0.0与对应core锁文件、语言包1.0.0。在构建时复制必要本地资源至站点内独立ocr-assets路径并进行摘要、许可及存在检查。使用固定版本浏览器Worker资源，显式同源corePath、langPath、cacheMethod:none；拒绝无能力或异常。图片尺寸检查复用现有inspectImage。只在明确点击时加载识别模块与模型，每次任务单Worker，超时/取消/离页销毁，异步初始化期亦使用可终止Worker策略。文本仅页面内存，纯文本渲染，下载UTF-8，剪贴板授权失败提示。真实浏览器使用合成图及同源请求监测，独立检查压缩包。
参考 [Tesseract.js API](https://github.com/naptha/tesseract.js/blob/master/docs/api.md)、[本地资源配置](https://github.com/naptha/tesseract.js/blob/master/docs/local-installation.md)、[7.0.0发布](https://github.com/naptha/tesseract.js/releases/tag/v7.0.0)。

实际采用固定7.0.0发布包的浏览器Worker消息协议（load、loadLanguage、initialize、recognize），由页面直接创建单个可终止Worker，连初始化阶段也可立即终止。显式基础LSTM core JS+WASM同源路径，避免SIMD兼容分支及额外体积。Worker入口封装禁日志并限制fetch/importScripts/XHR到固定同源资源GET；不使用库默认CDN和IndexedDB缓存。构建独立批准文件列表、摘要与MIME，开发服务器也可提供同源资源。
