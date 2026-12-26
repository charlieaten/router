import * as React from 'react'
import { Outlet as RouteOutlet } from './MatchShared'
import { matchContext } from './matchContext'
import { nativeOutletContext } from './native/outlet-context'

import type { AnyRoute } from '@tanstack/router-core'

export function Outlet() {
  const routeId = React.useContext(matchContext)
  const nested = React.useContext(nativeOutletContext)
  return nested && nested.routeId === routeId ? nested.content : <RouteOutlet />
}

export function getRouteComponent(route: AnyRoute) {
  return (
    route.options.component ?? (route.options.navigator ? Outlet : undefined)
  )
}
