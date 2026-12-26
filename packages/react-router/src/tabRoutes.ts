import type { RegisteredRouter } from '@tanstack/router-core'
import type { ReactNode } from 'react'

export interface TabRoutesOptions {
  routes: Partial<
    Record<
      keyof RegisteredRouter['routesByPath'] & string,
      {
        id?: string
        title: ReactNode
      }
    >
  >
}

type TabPath = Exclude<
  keyof TabRoutesOptions['routes'],
  `${string}$${string}` | `/${string}/`
>

export function tabRoutes(config: TabRoutesOptions) {
  const routes = Object.entries(config.routes).map(([to, route]) => {
    if (!route || !to.startsWith('/') || /[?#$]/.test(to)) {
      throw new Error(`Tab destination must be a concrete absolute path: ${to}`)
    }
    const name = route.id ?? to.split('/').filter(Boolean).at(-1)
    if (!name) {
      throw new Error('A root tab destination requires an id')
    }
    return { to: to as TabPath, name, title: route.title }
  })
  if (!routes.length) {
    throw new Error('Tabs require at least one route')
  }
  if (new Set(routes.map((route) => route.name)).size !== routes.length) {
    throw new Error('Tab routes must have distinct container ids')
  }
  return routes
}

export type TabRoutes = ReturnType<typeof tabRoutes>

export function matchTab(routes: TabRoutes, pathname: string) {
  // Match descendants on path boundaries. The root tab owns unmatched paths.
  return (
    routes
      .filter(({ to }) => pathname === to || pathname.startsWith(`${to}/`))
      .sort((a, b) => b.to.length - a.to.length)[0] ??
    routes.find(({ to }) => to === '/')
  )
}

/** Configuration only: each owner visit creates its own navigator state. */
export function defineTabs(config: TabRoutesOptions) {
  const routes = tabRoutes(config)
  const containers = Object.fromEntries(
    routes.map(({ to, name, title }) => [
      name,
      {
        initialHref: to,
        routePath: to,
        kind: 'custom' as const,
        title: typeof title === 'string' ? title : name,
      },
    ]),
  )
  return (_match: unknown, location: { pathname: string; href: string }) => {
    const selected = matchTab(routes, location.pathname)
    return {
      rootKind: 'tabs' as const,
      initialContainer: routes[0]!.name,
      containers,
      ...(selected
        ? { initialLocation: { href: location.href, target: selected.name } }
        : {}),
    }
  }
}
