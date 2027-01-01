# 设计

CSV/JSON与翻译复用 useResultContinuation，一份页面内存撤销快照，显式转换，修改输入/参数或清空失效。CSV反向选择读取模式基于既有结果预览的表头标记，严格JSON、根记录路径、保留嵌套文本；对象表头回读仍受现有验证规则。翻译复用 validateTranslationInput 及原生能力检查，不自动启动翻译。OCR及DOCX使用共用文本整理组件与既有 cleanupText、ResultTextStats，输入限额沿用原规则，原文保留。子组件版本化复制、Blob回收及失效，按需加载；保持35工具入口及预览SEO。
