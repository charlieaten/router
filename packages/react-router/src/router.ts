declare module '@tanstack/router-core' {
  interface UpdatableRouteOptionsExtensions {
    /** Shared routes can declare screen options. Only the native binding reads and validates them. */
    native?: object
    /** Only navigators with a web outlet presenter affect browser rendering. */
    navigator?: object
  }
}

export * from './routerShared'
