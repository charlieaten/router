import { expectTypeOf, test } from 'vitest'
import { createRootRouteWithContext, createRoute } from '@tanstack/react-router'

test('presentation callbacks infer the same match context as loaders and route lifecycle', () => {
  const root = createRootRouteWithContext<{
    relay: { send: (id: string) => void }
  }>()({})
  createRoute({
    getParentRoute: () => root,
    path: 'venue/$id',
    validateSearch: () => ({ page: 1 }),
    beforeLoad: ({ params }) => ({ venue: params.id }),
    loader: ({ params }) => ({ title: params.id }),
    onVisit: ({ params, context, search, loaderData, visitKey }) => {
      expectTypeOf(params.id).toEqualTypeOf<string>()
      expectTypeOf(context.venue).toEqualTypeOf<string>()
      expectTypeOf(context.relay.send).toEqualTypeOf<(id: string) => void>()
      expectTypeOf(loaderData).toEqualTypeOf<{ title: string } | undefined>()
      expectTypeOf(search.page).toEqualTypeOf<number>()
      expectTypeOf(visitKey).toEqualTypeOf<string>()
    },
    onFocus: ({ context, params, isFirstFocus }) => {
      expectTypeOf(isFirstFocus).toEqualTypeOf<boolean>()
      expectTypeOf(context.venue).toEqualTypeOf<string>()
      context.relay.send(params.id)
    },
    onBlur: ({ context, params }) => {
      expectTypeOf(params.id).toEqualTypeOf<string>()
      expectTypeOf(context.venue).toEqualTypeOf<string>()
    },
  })
})
