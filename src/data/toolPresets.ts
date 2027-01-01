export const toolPresets = {
  'csv-to-json-leading-zeros': {
    parent: 'csv-json', category: 'office', path: '/office/csv-to-json-leading-zeros/',
    heading: 'CSV 转 JSON 保留前导零', title: 'CSV 转 JSON 保留前导零：编号与长数字按字符串输出',
    description: '将带表头的 CSV 转成 JSON 对象数组，保留员工编号、物料编码和长数字字符串，不推断类型，浏览器本地处理不上传。',
    sample: 'employee_id,material_code\n000123,00109\n000124,9007199254740993',
    guide: {
      scenario: '从系统导出带表头的人员或物料清单时，将编号原样交给接口或同事。',
      steps: ['粘贴含表头的 UTF-8 CSV，或填入合成示例。', '确认对象数组模式并转换表格。', '核对引号内的编号，复制或下载 JSON。'],
      example: { input: 'id,code\n000123,00109', result: '[{"id":"000123","code":"00109"}]', explanation: '两个字段均为字符串，首行作为属性名。' },
      cautions: ['已经被表格软件舍入的数字无法恢复。', '首行字段名须唯一且非空；无表头时可改为二维数组。'],
      questions: [{ question: 'CSV 的 000123 转换后会变成 123 吗？', answer: '不会；此预设把所有 CSV 字段作为字符串读取，包括前导零。' }, { question: '没有列名的 CSV 如何转换？', answer: '将 JSON 输出格式切换为二维字符串数组，首行也会作为数据保留。' }],
    },
  },
  'nested-json-to-csv': {
    parent: 'csv-json', category: 'office', path: '/office/nested-json-to-csv/',
    heading: '嵌套 JSON 展开为 CSV', title: '嵌套 JSON 转 CSV：对象字段展开成独立列',
    description: '将 JSON 对象记录中的嵌套字段展开为点分列名，保留长数字写法，数组仍为 JSON 文本，浏览器本地转换不上传。',
    sample: '[{"id":"001","profile":{"city":"上海","team":"A"},"tags":["x","y"]},{"id":"002","profile":{"city":"杭州","team":"B"}}]',
    guide: {
      scenario: '把接口返回的数据整理成可用于核对、排序和筛选的二维表格。',
      steps: ['粘贴 JSON 对象数组或填入嵌套记录示例。', '确认严格 JSON 与展开独立列；若有外层包装，填写实际记录路径。', '转换后核对点分表头及缺失字段，下载 CSV。'],
      example: { input: '[{"id":"001","profile":{"city":"上海"}}]', result: '"id","profile.city"\n"001","上海"', explanation: '嵌套对象展开为独立列，数组仍按 JSON 文本输出。' },
      cautions: ['缺失字段补空，CSV 无法保留 JSON 类型。', '包含点的原字段名会转义；数组不自动展开成多行。'],
      questions: [{ question: '嵌套数组会被拆成多行吗？', answer: '不会。只展开对象记录中的非空嵌套对象；数组以 JSON 文本保留。' }, { question: '接口数据包在 data.items 中怎么办？', answer: '在记录路径中输入 /data/items，从整个 JSON 中选择该数组，再执行转换。' }],
    },
  },
  'json-bigint-formatter': {
    parent: 'json-formatter', category: 'developer', path: '/developer/json-bigint-formatter/',
    heading: '大整数 JSON 精确格式化', title: '大整数 JSON 格式化与校验：保留超长整数和数字原文',
    description: '默认精确原文模式，美化或压缩包含超安全整数、高精度小数及指数的 JSON，校验重复属性名，浏览器本地处理不上传。',
    sample: '{"orderId":9007199254740993,"amount":123.4500,"scientific":1e30}',
    guide: {
      scenario: '检查含雪花 ID、流水号或高精度金额的接口响应，避免普通数字解析带来的舍入。',
      steps: ['粘贴原始 JSON 或填入含长整数的合成示例。', '确认精确原文模式，选择格式化、压缩或校验语法。', '核对数字写法与重复键诊断，再复制或下载结果。'],
      example: { input: '{"id":9007199254740993,"amount":1.2300}', result: '{\n  "id": 9007199254740993,\n  "amount": 1.2300\n}', explanation: '保留数字原始词法写法，无需将其转换为 JavaScript Number。' },
      cautions: ['精确模式不进行任意精度数学运算，也不会恢复此前已舍入数字。', '下游普通 JSON.parse 可能丢失精度；必要时由接口使用字符串 ID。'],
      questions: [{ question: '9007199254740993 美化后会被舍入吗？', answer: '精确原文模式保留该数字的原始写法；默认原生模式会拒绝不安全整数转换。' }, { question: '精确格式化是否支持 BigInt 运算？', answer: '此工具保留 JSON 数字的原始文本并校验语法，不执行 BigInt 数学运算。' }],
    },
  },
} as const

export type PresetPageName = keyof typeof toolPresets
export function getToolPreset(name: unknown) {
  return typeof name === 'string' && Object.hasOwn(toolPresets, name) ? toolPresets[name as PresetPageName] : undefined
}
