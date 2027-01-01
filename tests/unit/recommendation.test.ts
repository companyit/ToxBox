import { describe, expect, it } from 'vitest'
import { pages, notFoundPage } from '@/data/pages'
import { approvedRecommendation } from '@/utils/recommendation'
import config from '../../config/recommendation-readiness.json'
import ads from '../../config/adsense-readiness.json'
const production = {mode:'production' as const, approvedOrigin:ads.productionOrigin}
const entry = {title:'合成推荐',summary:'仅限测试',href:'https://example.test/product?partner=fixture',approvedOrigin:'https://example.test',reviewReference:'TEST-ONLY'}
const policy = {enabled:true,approvedOffers:[entry]}
describe('E104 commercial recommendation policy',()=>{
  it('denies all current routes with disabled config and empty catalog',()=>{
    expect(config.enabled).toBe(false)
    expect(config.approvedOffers).toEqual([])
    for(const page of [...pages,notFoundPage]) expect(approvedRecommendation(page.routeName,page.path,production)).toBeUndefined()
  })
  it('allows one approved fixed HTTPS recommendation on canonical about in production only',()=>{
    expect(approvedRecommendation('about','/about/',production,policy)).toEqual(entry)
    for(const page of [...pages,notFoundPage].filter(p=>p.routeName!=='about')) expect(approvedRecommendation(page.routeName,page.path,production,policy)).toBeUndefined()
    for(const path of ['/', '/about', '/about/index.html','/about/?test=1','/about/#test',undefined]) expect(approvedRecommendation('about',path,production,policy)).toBeUndefined()
    expect(approvedRecommendation('about','/about/',{mode:'preview'},policy)).toBeUndefined()
    expect(approvedRecommendation('about','/about/',{mode:'local'},policy)).toBeUndefined()
    expect(approvedRecommendation('about','/about/',{mode:'production',approvedOrigin:'https://example.test'},policy)).toBeUndefined()
  })
  it('rejects invalid URL, missing review, empty or multiple offers',()=>{
    for(const invalid of [
      {...entry,href:'javascript:alert(1)'},{...entry,href:'http://example.test/'},{...entry,href:'https://user:password@example.test/'},
      {...entry,href:'https://example.test/#private'},{...entry,href:'https://other.example/'},
      {...entry,href:'https://example.test'},{...entry,reviewReference:''},{...entry,title:''},{...entry,summary:''},
      {...entry,href:ads.productionOrigin+'/',approvedOrigin:ads.productionOrigin},null,'bad',
    ]) expect(approvedRecommendation('about','/about/',production,{enabled:true,approvedOffers:[invalid]})).toBeUndefined()
    for(const offers of [[],[entry,entry]]) expect(approvedRecommendation('about','/about/',production,{enabled:true,approvedOffers:offers})).toBeUndefined()
  })
})
