import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(fileURLToPath(new URL('../', import.meta.url)))
const read = name => fs.readFile(path.join(root,name),'utf8')
const ads = JSON.parse(await read('config/adsense-readiness.json'))
const recommendation = JSON.parse(await read('config/recommendation-readiness.json'))
assert.equal(ads.adScriptEnabled,false)
assert.equal(ads.analyticsEnabled,false)
assert.equal(ads.adsTxtConfigured,false)
assert.deepEqual(recommendation,{enabled:false,approvedOffers:[]})
assert.match(ads.publisherId,/^ca-pub-\d{16}$/)
const candidate = await read('docs/specs/104-batch-e2-commercial-readiness/ads.txt.candidate')
assert.equal(candidate,`google.com, ${ads.publisherId.slice(3)}, DIRECT, f08c47fec0942fa0\n`)
for(const directory of ['public','dist-ssg']) {
  await assert.rejects(fs.access(path.join(root,directory,'ads.txt')), {code:'ENOENT'})
}
console.log(JSON.stringify({candidateFormat:'pass',publisherIdMatches:true,publicAdsTxt:false,previewAdsTxt:false,cmpIntegrated:false,adScriptEnabled:false,analyticsEnabled:false,recommendationEnabled:false,approvedOffers:0},null,2))
