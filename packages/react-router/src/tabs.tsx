'use client'

import * as React from 'react'
import { useLinkProps } from './link'
import { useLocation } from './useLocation'
import { matchTab, tabRoutes } from './tabRoutes'
import type { TabRoutes, TabRoutesOptions } from './tabRoutes'

export { matchTab, defineTabs, tabRoutes } from './tabRoutes'
export type { TabRoutesOptions } from './tabRoutes'

export type TabsProps = { selected: string; routes: TabRoutes }

export function useTabProps({ selected, routes }: TabsProps, name: string) {
  const { to } = routes.find((route) => route.name === name)!
  const { href, onClick } = useLinkProps({ to })
  return {
    href,
    accessibilityRole: 'link' as const,
    accessibilityState: { selected: selected === name },
    'aria-current': selected === name ? ('page' as const) : undefined,
    // React Native Web forwards a React mouse event for onPress.
    onPress: (event: unknown) =>
      onClick?.(event as Parameters<NonNullable<typeof onClick>>[0]),
  }
}

export interface TabsOptions extends TabRoutesOptions {
  component: React.ComponentType<TabsProps>
  onReselect?: undefined
}

export function tabs(config: TabsOptions) {
  const routes = tabRoutes(config)
  const TabBar = config.component
  function TabsOutlet({ children }: React.PropsWithChildren) {
    const selected = useLocation({
      select: (location) =>
        (matchTab(routes, location.pathname) ?? routes[0]!).name,
    })
    return (
      <>
        {children}
        <TabBar routes={routes} selected={selected} />
      </>
    )
  }
  return { renderOutlet: TabsOutlet }
}
