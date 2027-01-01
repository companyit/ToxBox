# 083 · 设计

现有 PDF Organizer 已转移结果 ArrayBuffer。其他文件 Worker 在最后一次 postMessage 时发送大字节数组，默认复制，随后主线程生成 Blob 并终止 Worker。使用第二参数 transfer 直接移交已经生成、后续不再使用的 ArrayBuffer，保留 TypedArray 视图长度及消息结构。检查/无输出和错误消息不需要转移。拆分逐份移交，每份 save 独立产生 buffer。DOCX 图片只用于生成预览对象 URL，移交后 Worker 不再使用。

图片转换仍读取 arrayBuffer 检查头部与限额，解码使用原 file.slice 的 MIME 校正视图，避免额外通过 JS 字节数组构造 blob。Canvas 在 finally 中归零，Bitmap 在 finally 关闭。ZIP 的每个编码结果仍由既有 JSZip STORE 构建，保持各文件结果 Blob、命名、字节和上限。无新资源策略、库或并发度更改。

机制证据为 Worker 测试以真实 structuredClone transfer 获得发送端分离、接收端完整数据及空检查分支，浏览器真实下载回归验证已有页面行为。单独本机 Chrome synthetic 32 MiB 对比默认复制和 transfer，不把延迟测算推算为真实公网或设备峰值内存。
