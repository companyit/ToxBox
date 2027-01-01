import config from '../../config/recommendation-readiness.json' with { type: 'json' }
import type { SeoEnvironment } from '../types/seo'
import adConfig from '../../config/adsense-readiness.json' with { type: 'json' }

export interface ApprovedOffer {
  title: string
  summary: string
  href: string
  approvedOrigin: string
  reviewReference: string
}

interface RecommendationPolicy {
  enabled: boolean
  approvedOffers: readonly unknown[]
}

export function approvedRecommendation(
  routeName: unknown,
  fullPath: string | undefined,
  environment: SeoEnvironment,
  policy: RecommendationPolicy = config,
): ApprovedOffer | undefined {
  if (policy.enabled !== true || routeName !== 'about' || fullPath !== '/about/'
    || environment.mode !== 'production' || environment.approvedOrigin !== adConfig.productionOrigin
    || !Array.isArray(policy.approvedOffers) || policy.approvedOffers.length !== 1) return
  const entry = policy.approvedOffers[0] as Partial<ApprovedOffer> | null
  if (!entry || typeof entry.title !== 'string' || !entry.title.trim()
    || typeof entry.summary !== 'string' || !entry.summary.trim()
    || typeof entry.reviewReference !== 'string' || !entry.reviewReference.trim()
    || typeof entry.href !== 'string' || typeof entry.approvedOrigin !== 'string') return
  try {
    const url = new URL(entry.href)
    if (url.protocol !== 'https:' || url.username || url.password || url.hash
      || url.origin !== entry.approvedOrigin || url.href !== entry.href
      || url.origin === adConfig.productionOrigin) return
    return { title:entry.title, summary:entry.summary, href:entry.href, approvedOrigin:entry.approvedOrigin, reviewReference:entry.reviewReference }
  } catch { return }
}
