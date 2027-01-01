import config from '../../config/adsense-readiness.json' with { type: 'json' }
import { getPage } from '../data/pages'
import { adSenseScriptFor } from './adsense'
import { isSensitiveRoute } from './sensitivePages'
import type { SeoEnvironment } from '../types/seo'

const permanentExemptions = new Set(['totp', 'json-redact', 'contact', 'privacy', 'terms'])

/** Require the exact current canonical route and the existing approved ad policy. */
export function permitsAdSlot(
  pageName: unknown,
  routeName: unknown,
  fullPath: string | undefined,
  environment: SeoEnvironment,
  enabled = config.adScriptEnabled,
): boolean {
  if (!enabled || typeof pageName !== 'string' || pageName !== routeName
    || permanentExemptions.has(pageName) || isSensitiveRoute(pageName)) return false
  const page = getPage(pageName)
  if (!page.path || page.routeName !== pageName || fullPath !== page.path
    || config.excludedPaths.includes(page.path)) return false
  return Boolean(adSenseScriptFor(page.path, environment, enabled))
}
