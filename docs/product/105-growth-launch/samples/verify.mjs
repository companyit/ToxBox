import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
const read = name => readFile(new URL(name,import.meta.url),'utf8')
const precision=await read('precision.json')
const native=JSON.stringify(JSON.parse(precision))
assert.equal(native,'{"id":9007199254740992,"amount":1.23,"label":"demo"}')
const [header,...lines]=(await read('records.csv')).trimEnd().split('\n')
const fields=header.split(',')
// These deliberately simple fixtures contain no quoted or escaped fields.
const records=lines.map(line=>Object.fromEntries(line.split(',').map((v,i)=>[fields[i],v])))
assert.deepEqual(records,JSON.parse(await read('records-expected.json')))
console.log(JSON.stringify({nativeJSON:native,preservedCSVIdentifiers:records.map(r=>r.id),records:records.length},null,2))
