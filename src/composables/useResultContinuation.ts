import { computed, nextTick, ref, shallowRef } from 'vue'

// One explicit, page-local undo snapshot. No clipboard, router or persistence.
export function useResultContinuation<T>(capture: () => T, restore: (state: T) => void) {
  const previous = shallowRef<{ state: T }>()
  const applying = ref(false)
  const canUndo = computed(() => previous.value !== undefined && !applying.value)
  let generation = 0

  function edited() {
    if (!applying.value) previous.value = undefined
  }
  function clear() {
    generation++
    previous.value = undefined
    applying.value = false
  }
  async function apply(state: T, backup?: { state: T }) {
    if (applying.value) return false
    const current = ++generation
    applying.value = true
    previous.value = undefined
    try {
      restore(state)
      // A parent v-model update may invalidate the editor on the next render.
      await nextTick()
      if (current !== generation) return false
      previous.value = backup
      return true
    } finally {
      if (current === generation) applying.value = false
    }
  }
  function continueWith(state: T) {
    return apply(state, { state: capture() })
  }
  function undo() {
    return previous.value ? apply(previous.value.state) : Promise.resolve(false)
  }
  return { applying, canUndo, edited, clear, continueWith, undo }
}
