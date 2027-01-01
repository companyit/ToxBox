import type { InjectionKey } from 'vue'
import type { SeoEnvironment } from '@/types/seo'

export const adSlotEnvironmentKey: InjectionKey<SeoEnvironment> = Symbol('ad-slot-environment')
