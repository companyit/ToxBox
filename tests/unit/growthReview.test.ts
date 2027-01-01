import { describe, expect, it } from 'vitest'
import { reviewGrowth } from '../../scripts/growth-review.mjs'
import template from '../../docs/product/105-growth-launch/review-template.json'
import sample from '../../docs/product/105-growth-launch/synthetic-review.json'

describe('E105 offline 30-day review',()=>{
  it('keeps the actual template unverified and does not invent coverage or revenue',()=>{
    const report=reviewGrowth(template)
    expect(report.coverage.scopePages).toBe(24)
    expect(report.coverage.indexedKnown).toBe(0)
    expect(report.coverage.indexedPages).toBeNull()
    expect(report.coverage.exposedPageShare).toBeNull()
    expect(report.searchOpportunities).toEqual({ctrKnownPages:0,lowCtrObserved:null,positionKnownPages:0,position8to20Observed:null})
    expect(report.candidates).toEqual([])
    expect(report.commercial.investmentCandidates).toEqual([])
  })
  it('includes 8 and 20, excludes exactly 3% CTR, and preserves zero versus unknown',()=>{
    const report=reviewGrowth(sample)
    expect(report.coverage).toMatchObject({scopePages:6,indexedKnown:5,indexedObserved:4,indexedPages:null,impressionKnown:5,exposedObserved:4,exposedPageShare:null})
    expect(report.searchOpportunities).toEqual({ctrKnownPages:4,lowCtrObserved:2,positionKnownPages:4,position8to20Observed:3})
    expect(report.candidates.map((row: {path:string;action:string;priority:string})=>[row.path,row.action,row.priority])).toEqual([
      ['/office/text-cleanup/','inspect-index-status','P0'],
      ['/office/csv-json/','title-description-review','P1'],
      ['/office/csv-json/','guide-faq-internal-links','P2'],
      ['/developer/json-formatter/','guide-faq-internal-links','P2'],
      ['/office/pdf-merge/','title-description-review','observe'],
      ['/office/pdf-merge/','guide-faq-internal-links','observe'],
    ])
    expect(report.commercial.breakdown.map((row: {country:string;rpm:number|null;priority:string})=>[row.country,row.rpm,row.priority])).toEqual([
      ['GB',50,'observe'],['US',6,'review'],['CA',null,'unverified'],['AU',null,'unverified'],
    ])
    expect(report.commercial.investmentCandidates.map((row:{country:string})=>row.country)).toEqual(['US'])
  })
  it('computes coverage only when all page observations are present',()=>{
    const data=structuredClone(sample)
    Object.assign(data.pages[5]!,{indexed:true,impressions:0,clicks:0})
    const result=reviewGrowth(data)
    expect(result.coverage.indexedPages).toBe(5)
    expect(result.coverage.exposedPageShare).toBeCloseTo(4/6,4)
  })
  it('rejects duplicate dimensions, invalid date/range, privacy-bearing unknown fields, and false commercial data',()=>{
    const mutations=[
      (d:typeof sample)=>{d.pages.push(d.pages[0]!)},
      (d:typeof sample)=>{d.scopePaths.push(d.scopePaths[0]!)},
      (d:typeof sample)=>{d.period.end='2026-12-29'},
      (d:typeof sample)=>{d.period.end='2026-02-30'},
      (d:typeof sample)=>{d.period.dataThrough='2026-12-29'},
      (d:typeof sample)=>{d.pages[0]!.clicks=1001},
      (d:typeof sample)=>{d.pages[0]!.path='/office/csv-json/?private=1'},
      (d:typeof sample)=>{Object.assign(d.pages[0]!,{query:'private text'})},
      (d:typeof sample)=>{d.commercial.rows.push(d.commercial.rows[0]!)},
      (d:typeof sample)=>{d.commercial.rows[2]!.estimatedEarnings=1},
      (d:typeof sample)=>{d.commercial.status='unverified'},
      (d:typeof sample)=>{d.pages[0]!.averagePosition=0},
    ]
    for(const mutate of mutations){const data=structuredClone(sample);mutate(data);expect(()=>reviewGrowth(data)).toThrow()}
    const incomplete=structuredClone(template);Object.assign(incomplete.pages[0]!,{impressions:1})
    expect(()=>reviewGrowth(incomplete)).toThrow()
  })
})
