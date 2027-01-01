# 设计

`fileTranslation.ts` 独立输入验证、严格UTF-8、语言对及文本分段；采用浏览器Translator结构类型接口，不引入类型依赖。浏览器环境安全上下文且静态方法存在才检测；availability仅能力查询，create在用户点击回调直接调用，monitor只展示真实下载进度。按段顺序调用translate，选测measureInputUsage和inputQuota，不可处理时有界拆分，整份原子成功才显示。组件独立读文件/翻译/能力检测版本，读文件不成功则保留旧原文，输入变化取消翻译及旧结果；模型下载应用取消不承诺删除浏览器已缓存语言包。AbortController取消，创建完成晚到时销毁，正常完成/异常/超时也销毁。只读输出文本和Blob TXT，复制失败选中。组件无需外部脚本、fetch、数据库或云服务；页面离开清输入及结果。复用现有ToolPageLayout、目录/指南/隔离及发布门禁，静态渲染能力未知状态，水合后真实检测。官方文档确认Translator不在Worker中可用，因此仅通过主页面异步原生API调用。
