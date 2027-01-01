# 可复现实验素材 / Reproducible fixtures

所有输入均为合成样本。无需登录或真实工作数据。

| 任务 | 操作 | 预期 |
|---|---|---|
| JSON精确模式 | 打开正式 JSON 工具（已核对入口），粘贴 precision.json，切换精确原文模式后格式化 | 9007199254740993、1.2300 按原写法保留；普通JSON.parse后分别是 9007199254740992、1.23 |
| CSV字段保留 | 打开 CSV/JSON，选CSV→JSON和首行字段名，粘贴 records.csv；转换 | records-expected.json 的三个记录和字符串ID一致 |
| PDF合并 | 打开PDF合并，选择 sample-a.pdf 与 sample-b.pdf，交换顺序后合并下载 | 两页文件，B在前、A在后 |

实际工具本地预览截图位于上级 screenshots，公开版本界面可能不同，提交前用正式版本重拍。不要使用真实客户数据。PDF文件为简单的英文文本页，无签名、加密或表单。

## 无依赖检查

在样本目录运行 node verify.mjs，展示普通JSON数值舍入以及示例CSV按文本解析的结果。这仅是特定简单CSV样本的验证脚本，不是通用CSV解析器，完整浏览器工具验收另见105报告。
