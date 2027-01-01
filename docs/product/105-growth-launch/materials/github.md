# GitHub 示例项目准备

状态：本地素材完备，未创建仓库、提交或推送。英文推广需等 C6；负责人另行确认仓库权限、内容版权和许可后才发布。不得声称主项目已经开源。

示例项目具有独立价值：提供可下载的虚构 CSV、JSON、两份示例 PDF 及预期结果和可复现实验。站点链接只作为相关工具补充，禁止跨仓库刷 Issue、评论、Star 或创建导流仓库。参考[GitHub Acceptable Use Policies](https://docs.github.com/en/site-policy/acceptable-use-policies/github-acceptable-use-policies)。

## README备稿（本地示例包）

**Local format-conversion fixtures**

These fictional fixtures demonstrate why identifiers should be represented as strings and why JSON numeric lexemes need careful preservation.

- precision.json: compare native JavaScript parsing with exact number formatting.
- records.csv and records-expected.json: verify leading zeros and long text identifiers.
- sample-a.pdf and sample-b.pdf: verify PDF merge order with synthetic pages.
- verify.mjs: run standalone Node checks (no package install, no network).

See [sample README](../samples/README.md) for reproduction instructions and expected values. The examples contain no actual customer records. The ToolHug website can be used as one visual demonstration after checking the correct published page and language. A link to the actual English version is deferred until C6 is deployed.
