import { Outlet } from './MatchShared'
import type { AnyRoute } from '@tanstack/router-core'

export { Outlet }

export function getRouteComponent(route: AnyRoute) {
  return (
    route.options.component ??
    (route.options.navigator && 'renderOutlet' in route.options.navigator
      ? Outlet
      : undefined)
  )
}
