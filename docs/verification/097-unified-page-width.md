# 全站页面宽度统一验收

2026-12-27。负责人授权修复首页、分类及功能页宽度差异，本轮仅本地预览。

## 根因与修复

首页和分类页的容器上限为1280px，工具工作区为1440px；路由类及 `:has(.tool-page)` 选择器同时改变页眉页脚宽度，导致宽屏导航切换时内容边缘横向移动。统一使用 `--content-width: 1440px` 及共用 `.container` 规则，删除针对页面类型的宽度覆盖。保留长文内部阅读行宽。

|视口|主容器宽度|单侧留白|
|---|---:|---:|
|320px|288px|16px|
|375px|343px|16px|
|640px|592px|24px|
|768px|720px|24px|
|960px|896px|32px|
|1280px|1216px|32px|
|1440px|1376px|32px|
|1920px|1440px|240px|

## 实测结果

- 43页面、10档视口（320/375/639/640/768/959/960/1280/1440/1920）、Chromium/WebKit：860/860检查通过，页眉、主内容和页脚左右边缘一致，无页面横向滚动。
- 独立代表页面视觉检查：60/60通过。截图覆盖首页、分类、PDF合并和JSON格式化的375/1440/1920px。
- 双引擎浏览器回归288/288通过（0失败、0跳过、0不稳定，3.7分钟），含新宽度用例、客户端导航、无JS静态、既有布局、工具操作及焦点。
- 类型检查和43页预览构建通过；Vitest 588/588，SSG 23/23，154项库存通过。
- 正式dist 381文件摘要与既有26个handoff目录一致。本轮无需正式打包，真机、人工与正式环境保留，Firefox未重新执行。

[全部页面测量](evidence/097/all-routes-probe.json) · [浏览器结果](evidence/097/browser/results.json) · [视觉测量](evidence/097/visual.json) · [首页1920px](evidence/097/home-1920.png) · [PDF1920px](evidence/097/pdf-1920.png) · [分类1920px](evidence/097/office-1920.png) · [构建](evidence/097/build.log) · [正式产物保留](evidence/097/release-unchanged.json)。

修改文件为 `src/App.vue`、`src/assets/base.css`、`src/assets/main.css`、`e2e/unified-page-width.spec.ts` 及既有布局断言和规范。所有可执行本轮验收通过。

本地体验地址：http://127.0.0.1:4186/
