import 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    icon?: string
    requiresAuth?: boolean
    keepAlive?: boolean
    layout?: 'default' | 'blank'
    order?: number
  }
}

export {}
