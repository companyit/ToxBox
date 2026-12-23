import { onBeforeUnmount, onMounted } from 'vue'

// BFCache freezes a mounted document. Clear before freezing and again on restoration.
export function useHistoryClear(clear: () => void) {
  function restore(event: PageTransitionEvent) {
    if (event.persisted) clear()
  }
  onMounted(() => {
    window.addEventListener('pagehide', clear)
    window.addEventListener('pageshow', restore)
  })
  onBeforeUnmount(() => {
    window.removeEventListener('pagehide', clear)
    window.removeEventListener('pageshow', restore)
  })
}
