# V2EX — 分享创造

适用：真实独立开发者作品介绍与具体反馈。营销主导内容应按站方规则进入相应推广节点；本期以技术交流及作品体验为主，提交前由负责人确认节点及资格。[V2EX节点说明](https://v2ex.com/help/node)

## 待人工审阅的文案草案

**标题候选**：做了一个浏览器本地工具箱，想请大家试试 JSON 精确格式化和 CSV 长编号转换

大家好，我是顺手集 ToolHug 的开发维护方。这个项目想解决的场景很小：临时格式化 JSON、把表格记录转成 JSON、把几份 PDF 按顺序合并，尤其是不方便把工作数据上传到第三方服务器的时候。

现在可以试这三个任务：

- JSON 格式化：[https://www.v7luck.com/developer/json-formatter/](https://www.v7luck.com/developer/json-formatter/)。在精确原文模式中格式化 {"id":9007199254740993,"amount":1.2300}，观察数字写法。
- CSV 转 JSON：[https://www.v7luck.com/office/csv-json/](https://www.v7luck.com/office/csv-json/)。将首行作为字段名，并检查编号 001、9007199254740993 是否仍为字符串。
- PDF 合并：[https://www.v7luck.com/office/pdf-merge/](https://www.v7luck.com/office/pdf-merge/)。使用两份测试 PDF，调整顺序后检查导出的页序。

工具使用无需注册，主要计算在浏览器本地完成。仍有文件大小、格式和浏览器兼容限制，建议先用合成样本。它会正常请求网站静态资源。

希望听到两个具体意见：精确原文模式是否容易发现？表格转换时最希望默认保留什么字段？如果发现问题，欢迎反馈浏览器和可复现的合成样本，请勿提交真实工作文件或个人数据。

工具箱入口 [https://www.v7luck.com/](https://www.v7luck.com/)。

## 使用要求

负责人核实现网实际操作和署名后再提交；若该节点当前规则不接受，改为合规节点或保留。本文为AI辅助草案，应按当日平台要求披露，不能冒充第三方体验。首次发布一次，后续仅在相应讨论真实回应。
