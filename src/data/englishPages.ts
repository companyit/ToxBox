export const englishPages = {
  'en-home': {
    counterpart: 'home', path: '/en/', chinesePath: '/', heading: 'Free online tools for everyday work',
    title: 'Free Online JSON and CSV Tools | ToolHug', description: 'Free browser-based JSON formatting and CSV conversion. Preserve large numbers and leading zeros, with no sign-up and no data upload.',
    questions: [],
  },
  'en-json-formatter': {
    counterpart: 'json-formatter', path: '/en/developer/json-formatter/', chinesePath: '/developer/json-formatter/',
    heading: 'JSON Formatter & Validator', title: 'JSON Formatter & Validator – Preserve Large Integers | ToolHug',
    description: 'Format, minify and validate JSON locally. Preserve large integer literals, decimal digits and exponent notation in exact mode. No upload or sign-up.',
    questions: [
      { question: 'Can I format JSON containing integers larger than Number.MAX_SAFE_INTEGER?', answer: 'Yes. Exact number mode preserves the original numeric literals, including large integers, trailing decimal zeros and exponent notation. It does not perform arbitrary-precision arithmetic.' },
      { question: 'Does the validator detect duplicate keys?', answer: 'Exact mode checks duplicate object keys. If a key is repeated, review the source and choose which value to keep before converting.' },
      { question: 'Is my JSON uploaded?', answer: 'No. Input and output are processed in your browser. Copy or download the result before leaving the page.' },
    ],
  },
  'en-csv-json': {
    counterpart: 'csv-json', path: '/en/office/csv-json/', chinesePath: '/office/csv-json/',
    heading: 'CSV to JSON & JSON to CSV Converter', title: 'CSV to JSON & JSON to CSV – Preserve Leading Zeros | ToolHug',
    description: 'Convert CSV to JSON objects or arrays and nested JSON to CSV in your browser. Keep leading zeros and large number literals, preview and download results without uploading.',
    questions: [
      { question: 'Will CSV identifiers such as 00123 retain their leading zeros?', answer: 'Yes. Every CSV field is read as a string. Use the object array option if the first row contains unique column names.' },
      { question: 'Can nested JSON be flattened into CSV columns?', answer: 'Yes. Select Flatten nested objects. Nonempty objects in records become dot-delimited columns, while arrays remain JSON text.' },
      { question: 'Can I recover digits that Excel has already rounded?', answer: 'No. Restore the original source first. CSV has no type metadata, so import identifier columns as text in your spreadsheet application.' },
    ],
  },
} as const

export type EnglishPageName = keyof typeof englishPages
export type SiteLanguage = 'zh-CN' | 'en'
export function isEnglishPage(name: unknown): name is EnglishPageName {
  return typeof name === 'string' && Object.hasOwn(englishPages, name)
}
export function pageLanguage(name: unknown): SiteLanguage { return isEnglishPage(name) ? 'en' : 'zh-CN' }
export function languagePair(name: unknown) {
  const pair = Object.entries(englishPages).find(([key, page]) => name === key || name === page.counterpart)
  return pair ? { english: pair[0] as EnglishPageName, chinese: pair[1].counterpart, enPath: pair[1].path, zhPath: pair[1].chinesePath } : undefined
}
