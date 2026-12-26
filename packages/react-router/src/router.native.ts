import { createMemoryHistory } from '@tanstack/history'
import { Router as ReactRouter } from './routerShared'
import { attachNativeNavigation } from './native/controller'
import type { RouterHistory } from '@tanstack/history'
import type {
  AnyRoute,
  AnyRouteMatch,
  CreateRouterFn,
  ParsedLocation,
  RouterConstructorOptions,
  TrailingSlashOption,
} from '@tanstack/router-core'
import type {
  NativeNavigatorOptions,
  NativeScreenOptions,
} from './native/controller'

export type NativeRouteOptions = NativeScreenOptions

declare module '@tanstack/router-core' {
  interface UpdatableRouteOptionsExtensions {
    native?: NativeRouteOptions
    /** The route outlet hosts this navigator on native. */
    navigator?:
      | NativeNavigatorOptions
      | ((
          match: AnyRouteMatch,
          location: ParsedLocation,
        ) => NativeNavigatorOptions)
  }
}

export class Router<
  in out TRouteTree extends AnyRoute,
  in out TTrailingSlashOption extends TrailingSlashOption = 'never',
  in out TDefaultStructuralSharingOption extends boolean = false,
  in out TRouterHistory extends RouterHistory = RouterHistory,
  in out TDehydrated extends Record<string, any> = Record<string, any>,
> extends ReactRouter<
  TRouteTree,
  TTrailingSlashOption,
  TDefaultStructuralSharingOption,
  TRouterHistory,
  TDehydrated
> {
  constructor(
    options: RouterConstructorOptions<
      TRouteTree,
      TTrailingSlashOption,
      TDefaultStructuralSharingOption,
      TRouterHistory,
      TDehydrated
    >,
  ) {
    super({
      ...options,
      isServer: false,
      history: options.history ?? (createMemoryHistory() as TRouterHistory),
    })
    attachNativeNavigation(this)
  }
}

export const createRouter: CreateRouterFn = (options) => new Router(options)
