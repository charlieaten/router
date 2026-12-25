import type { AnyRouter } from '@tanstack/router-core'
import type { NativeNavigation } from './controller'

export interface Preview {
  container: string
  fallback?: {
    router: AnyRouter
    routeId: string
    acknowledge: (rendered: boolean) => void
  }
}

type Present = (preview: Preview | undefined) => void
export const surfaces = new WeakMap<NativeNavigation, Present>()

// All entries prepared for one navigation (including nested initial routes)
// share its abort signal. Only an already mounted navigator can show a preview.
const plans = new WeakMap<AbortSignal, Map<Present, Preview>>()

export function beginPreview(signal: AbortSignal) {
  const previews = new Map<Present, Preview>()
  plans.set(signal, previews)
  const finish = () => {
    signal.removeEventListener('abort', finish)
    plans.delete(signal)
    for (const [present, preview] of previews) {
      preview.fallback?.acknowledge(false)
      present(undefined)
    }
    previews.clear()
  }
  signal.addEventListener('abort', finish, { once: true })
  return finish
}

export function previewVisit(
  navigation: NativeNavigation,
  container: string,
  router: AnyRouter,
  signal: AbortSignal,
) {
  const previews = plans.get(signal)
  if (!previews) {
    return
  }
  let present = surfaces.get(navigation)
  // A newly prepared nested navigator has no host until its parent commits.
  // Keep using the parent slot while its initial child loads.
  let owner = navigation.getOwner()
  while (!present && owner) {
    container = owner.entry.container
    present = surfaces.get(owner.navigation)
    owner = owner.navigation.getOwner()
  }
  if (!present) {
    return
  }
  const show = present
  if (!previews.has(show)) {
    const preview = { container }
    previews.set(show, preview)
    show(preview)
  }
  const original = router.startTransition
  router.startTransition = async (publish, expected) => {
    publish()
    const match = expected.find((item) => item.status === 'pending')
    if (
      !match ||
      !previews.has(show) ||
      router.stores.published.get() !== expected
    ) {
      return false
    }
    return new Promise<boolean>((acknowledge) => {
      previews.get(show)?.fallback?.acknowledge(false)
      const preview = {
        container,
        fallback: { router, routeId: match.routeId, acknowledge },
      }
      previews.set(show, preview)
      show(preview)
    })
  }
  return () => {
    router.startTransition = original
  }
}
