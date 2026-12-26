import * as React from 'react'
import { StyleSheet, View } from 'react-native'
import { defineTabs } from './tabRoutes'
import type { TabRoutesOptions } from './tabRoutes'
import type {
  NativeContainerRenderProps,
  NativeNavigatorOptions,
} from './native/controller'

export { defineTabs, tabRoutes } from './tabRoutes'
export type { TabRoutesOptions } from './tabRoutes'

export type TabsProps = {
  selected: string
  onSelect: (name: string) => void
}

export function useTabProps({ selected, onSelect }: TabsProps, name: string) {
  return {
    accessibilityRole: 'tab' as const,
    accessibilityState: { selected: selected === name },
    onPress: () => onSelect(name),
  }
}

export interface TabsOptions extends TabRoutesOptions {
  component: React.ComponentType<TabsProps>
  onReselect?: (
    name: string,
    navigation: NativeContainerRenderProps['navigation'],
  ) => void
}

export function tabs(config: TabsOptions) {
  const TabBar = config.component
  const define = defineTabs(config)

  function TabsPresenter(context: NativeContainerRenderProps) {
    const target = context.pendingTarget ?? context.selected
    const selected = context.routes.find((route) => route.key === target)!.name
    function onSelect(name: string) {
      if (name === selected) {
        config.onReselect?.(name, context.navigation)
      } else {
        context.onNavigate(name)
      }
    }

    return (
      <View style={{ flex: 1 }}>
        {/* Keep retained native views at full size while the router manages their effects. */}
        {context.children.map((item) => {
          const visible = item.key === context.selected
          return (
            <View
              key={item.key}
              style={[StyleSheet.absoluteFill, { opacity: visible ? 1 : 0 }]}
              pointerEvents={visible ? 'auto' : 'none'}
              aria-hidden={!visible}
            >
              {item.wrap ? item.wrap(item.content) : item.content}
            </View>
          )
        })}
        <TabBar selected={selected} onSelect={onSelect} />
      </View>
    )
  }

  return (
    match: unknown,
    location: { pathname: string; href: string },
  ): NativeNavigatorOptions => ({
    ...define(match, location),
    renderContainer: TabsPresenter,
  })
}
