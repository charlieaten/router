import type { ComponentType } from 'react'

declare module '@tanstack/router-core' {
  interface UpdatableRouteOptionsExtensions {
    /** Render the navigator layout when the route has no explicit component. */
    navigator?: { layout?: ComponentType }
  }
}

export * from './routerShared'
