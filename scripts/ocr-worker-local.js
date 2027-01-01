// Dedicated, version-pinned classic Worker. Only immutable same-origin OCR resources are accessible.
for (const method of ['log','warn','error','info','debug']) console[method] = () => {}
const allowed = new Set([
  '/ocr-assets/worker.min.js',
  '/ocr-assets/tesseract-core-lstm.js',
  '/ocr-assets/tesseract-core-lstm.wasm',
  '/ocr-assets/lang/eng.traineddata.gz',
  '/ocr-assets/lang/chi_sim.traineddata.gz',
])
function resourceUrl(input) {
  const url = new URL(input, self.location.href)
  if (url.origin !== self.location.origin || url.search || url.hash || !allowed.has(url.pathname)) throw Error('OCR resource blocked')
  return url.href
}
const load = self.importScripts.bind(self)
self.importScripts = (...urls) => load(...urls.map(resourceUrl))
const request = self.fetch.bind(self)
self.fetch = (input, init = {}) => {
  const method = init.method ?? (input instanceof Request ? input.method : 'GET')
  if (method.toUpperCase() !== 'GET' || init.body) return Promise.reject(Error('OCR resource blocked'))
  try { return request(resourceUrl(input instanceof Request ? input.url : input), { ...init, redirect:'error', credentials:'same-origin', referrerPolicy:'no-referrer' }) }
  catch (error) { return Promise.reject(error) }
}
const open = XMLHttpRequest.prototype.open
XMLHttpRequest.prototype.open = function(method, url, ...args) {
  if (String(method).toUpperCase() !== 'GET') throw Error('OCR resource blocked')
  return open.call(this, method, resourceUrl(url), ...args)
}
self.importScripts('/ocr-assets/worker.min.js')
