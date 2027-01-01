# 设计

沿用 Vue Router 的现有懒加载页面。每页静态导入自己的纯TS参考数据，作为 ToolPageLayout 的可选 prop 传入统一参考区；不使用共享内容全集或异步hydration后追加，确保SSR和客户端一致，常规工具未额外载入其他参考正文。标题/操作/相关工具/现有指南按原顺序，参考区置于指南之后，JSON内联指南仍遵循原行为。桌面语义表格，窄屏文字自然换行，避免页面横向滚动；打印隐藏参考区。

工作流角色与现有相关目标在同一数据记录中对应，保留 relatedTools 兼容导出。每张卡保持原可访问链接名称，角色纳入描述，静态可读取。角色是操作建议，不表示点击卡片自动接力。根据实际功能选择，避免例如将单条结果送入不支持该载荷的目标。

数据内容不改变算法、限制、第三方加载或SEO白名单。10个参考内容页及其他23个正式索引工具页均新增具体工作流角色，维护日期更新至本轮日期。现有FAQ仍是结构化数据唯一来源。资源验收以生成的页面入口及其静态依赖为单位，检查每个参考文本只存在对应路由资源中，未选页不下载文本；报告实际增量或资源测量。

内容核查来源：[MDN 安全整数](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER)、[MDN encodeURI](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/encodeURI)、[Microsoft Excel 前导零和长数字](https://support.microsoft.com/en-us/excel/keeping-leading-zeros-and-large-numbers)、[RFC 3021](https://www.rfc-editor.org/info/rfc3021/)。工具具体限制以代码、现有规格与测试为准。
