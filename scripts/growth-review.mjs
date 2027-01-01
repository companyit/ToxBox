import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { indexablePages } from '../src/data/indexing.ts'
import config from '../config/site-release.json' with { type: 'json' }

const legalPaths = new Set(indexablePages.map(page => page.path))
const day = 86400000
const minImpressions = 100
const minPageViews = 1000

function date(value) {
  assert(typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value), '日期必须为 YYYY-MM-DD')
  const result = Date.parse(value + 'T00:00:00Z')
  assert(Number.isFinite(result) && new Date(result).toISOString().slice(0,10) === value, '日期不存在')
  return result
}
function count(value) {
  assert(value === null || (Number.isSafeInteger(value) && value >= 0), '计数须为非负安全整数或 null')
}
function exactFields(value, fields) {
  assert(value && typeof value === 'object' && !Array.isArray(value), '输入须为记录对象')
  assert.deepEqual(Object.keys(value).sort(), [...fields].sort(), '输入字段不符合聚合模板')
}
function ratio(numerator, denominator) {
  return denominator > 0 ? numerator / denominator : null
}
function rounded(value) {
  return value === null ? null : Number(value.toFixed(4))
}

/** Analyze aggregated, explicitly scoped data. Missing observations stay null. */
export function reviewGrowth(input) {
  exactFields(input, ['kind','property','scopeSnapshotDate','scopePaths','period','pages','commercial'])
  assert(['unverified','synthetic','owner-aggregate'].includes(input.kind), '证据类型无效')
  assert.equal(input.property, config.productionOrigin, '站点属性不匹配')
  date(input.scopeSnapshotDate)
  assert(Array.isArray(input.scopePaths) && input.scopePaths.length > 0 && input.scopePaths.every(p => legalPaths.has(p)), '范围须为已批准规范路径')
  const scope = new Set(input.scopePaths)
  assert.equal(scope.size,input.scopePaths.length,'范围路径重复')
  const unverified = input.kind === 'unverified'
  if (unverified) assert.equal(input.period,null,'未验证数据不得填报周期')
  else {
    exactFields(input.period,['start','end','dataThrough','searchTimezone','indexCheckedOn'])
    const {start,end,dataThrough,searchTimezone,indexCheckedOn} = input.period
    assert.equal(date(end)-date(start),29*day,'须为连续30个完整自然日')
    assert(date(dataThrough)>=date(end),'数据截止日不足')
    assert(date(indexCheckedOn)>=date(end),'索引检查日期须在周期结束后或当日')
    assert(date(input.scopeSnapshotDate)<=date(end),'目标范围快照晚于周期')
    assert(typeof searchTimezone==='string' && /^(?:UTC|[A-Za-z_]+(?:\/[A-Za-z_+-]+)+)$/.test(searchTimezone),'需记录报告时区')
    new Intl.DateTimeFormat('en',{timeZone:searchTimezone})
  }
  assert(Array.isArray(input.pages),'页面记录须为数组')
  const records=new Map()
  for(const row of input.pages) {
    exactFields(row,['path','indexed','impressions','clicks','averagePosition'])
    assert(scope.has(row.path) && !records.has(row.path),'页面重复或不在范围内')
    assert(row.indexed===null || typeof row.indexed==='boolean','收录状态须为布尔值或 null')
    count(row.impressions);count(row.clicks)
    assert(row.clicks===null || (row.impressions!==null && row.clicks<=row.impressions),'点击与曝光数不一致')
    assert(row.averagePosition===null || (row.impressions>0 && Number.isFinite(row.averagePosition) && row.averagePosition>=1),'排名需正曝光与有效值')
    if(unverified) assert([row.indexed,row.impressions,row.clicks,row.averagePosition].every(v=>v===null),'未验证模板不得填入观测值')
    records.set(row.path,row)
  }
  const rows=input.scopePaths.map(path=>records.get(path)??{path,indexed:null,impressions:null,clicks:null,averagePosition:null})
  const indexedKnown=rows.filter(r=>r.indexed!==null).length
  const indexedObserved=rows.filter(r=>r.indexed===true).length
  const impressionKnown=rows.filter(r=>r.impressions!==null).length
  const exposedObserved=rows.filter(r=>r.impressions>0).length
  const candidates=[]
  for(const row of rows) {
    const ctr=row.clicks===null || row.impressions===null?null:ratio(row.clicks,row.impressions)
    if(ctr!==null && ctr<.03) candidates.push({path:row.path,action:'title-description-review',priority:row.impressions>=minImpressions?'P1':'observe',ctr:rounded(ctr),impressions:row.impressions,clicks:row.clicks})
    if(row.averagePosition!==null && row.averagePosition>=8 && row.averagePosition<=20) candidates.push({path:row.path,action:'guide-faq-internal-links',priority:row.impressions>=minImpressions?'P2':'observe',averagePosition:row.averagePosition,impressions:row.impressions})
    if(row.indexed===false) candidates.push({path:row.path,action:'inspect-index-status',priority:'P0'})
  }
  const ctrKnown = rows.filter(row=>row.impressions>0 && row.clicks!==null).length
  const positionKnown = rows.filter(row=>row.averagePosition!==null).length
  const rank={P0:0,P1:1,P2:2,observe:3}
  candidates.sort((a,b)=>rank[a.priority]-rank[b.priority] || (b.impressions??0)-(a.impressions??0) || a.path.localeCompare(b.path))

  exactFields(input.commercial,['status','currency','rows'])
  const {status,currency,rows:commercialRows}=input.commercial
  assert(['unverified','disabled-confirmed','available'].includes(status),'商业数据状态无效')
  assert(Array.isArray(commercialRows),'商业记录须为数组')
  if(unverified) assert.equal(status,'unverified','未验证模板不得填报商业状态')
  if(status!=='available') {
    assert.equal(currency,null,'缺少真实报表时币种留空')
    assert.equal(commercialRows.length,0,'无可用报表不得填入数值')
  } else assert(typeof currency==='string' && /^[A-Z]{3}$/.test(currency),'须记录报表币种')
  const combinations=new Set()
  const commercialBreakdown=[]
  for(const row of commercialRows) {
    exactFields(row,['country','path','reportPageViews','estimatedEarnings'])
    assert(/^[A-Z]{2}$|^OTHER$/.test(row.country) && scope.has(row.path),'商业记录须属于国家及规范页面范围')
    const key=row.country+'|'+row.path
    assert(!combinations.has(key),'商业维度重复')
    combinations.add(key)
    count(row.reportPageViews)
    assert(row.estimatedEarnings===null || (Number.isFinite(row.estimatedEarnings) && row.estimatedEarnings>=0),'估算收入须为非负数或 null')
    assert(row.reportPageViews!==0 || row.estimatedEarnings===null || row.estimatedEarnings===0,'无报告PV但存在收入，需重新核对报表')
    const rpm=row.estimatedEarnings===null || row.reportPageViews===null?null:row.reportPageViews>0 ? row.estimatedEarnings / row.reportPageViews * 1000 : null
    assert(rpm===null || Number.isFinite(rpm),'RPM超出有效数值范围')
    commercialBreakdown.push({...row,rpm:rounded(rpm),priority:rpm===null?'unverified':row.reportPageViews>=minPageViews?'review':'observe'})
  }
  commercialBreakdown.sort((a,b)=>(b.rpm??-1)-(a.rpm??-1) || (b.reportPageViews??0)-(a.reportPageViews??0))
  const commercialCandidates=commercialBreakdown.filter(row=>row.priority==='review')
  return {
    kind:input.kind,property:input.property,period:input.period,scopeSnapshotDate:input.scopeSnapshotDate,
    coverage:{scopePages:scope.size,indexedKnown,indexedObserved,indexedPages:indexedKnown===scope.size?indexedObserved:null,
      impressionKnown,exposedObserved,exposedPageShare:impressionKnown===scope.size?rounded(exposedObserved/scope.size):null},
    searchOpportunities:{ctrKnownPages:ctrKnown,lowCtrObserved:ctrKnown>0?candidates.filter(c=>c.action==='title-description-review').length:null,
      positionKnownPages:positionKnown,position8to20Observed:positionKnown>0?candidates.filter(c=>c.action==='guide-faq-internal-links').length:null},
    candidates,commercial:{status,currency,breakdown:commercialBreakdown,investmentCandidates:commercialCandidates},
    thresholds:{ctrBelow:.03,positionFrom:8,positionTo:20,minImpressions,minPageViews},
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    assert.equal(process.argv.length,3,'用法：node scripts/growth-review.mjs <聚合JSON文件>')
    const input=JSON.parse(await readFile(process.argv[2],'utf8'))
    console.log(JSON.stringify(reviewGrowth(input),null,2))
  } catch {
    console.error('复盘输入无效，请核对模板的周期、范围、唯一聚合记录及数值。')
    process.exitCode=1
  }
}
