/// <reference types="vite/client" />
/// <reference types="naive-ui/volar" />

import type { DialogApi, LoadingBarApi, MessageApi, NotificationApi } from 'naive-ui'

interface ImportMetaEnv {
  readonly VITE_APP_TITLE: string
  readonly VITE_APP_ENV: 'development' | 'test' | 'production'
  readonly VITE_APP_STORAGE_PREFIX: string
  readonly VITE_API_BASE_URL: string
  readonly VITE_PROXY_TARGET?: string
  readonly VITE_DEV_PORT?: string
  readonly VITE_AUTH_STORAGE_KEY: string
  readonly VITE_REFRESH_STORAGE_KEY: string
  readonly VITE_REFRESH_TOKEN_URL: string
  readonly VITE_REQUEST_TIMEOUT: string
  readonly VITE_ENABLE_MOCK: 'true' | 'false'
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare global {
  interface Window {
    $message?: MessageApi
    $dialog?: DialogApi
    $notification?: NotificationApi
    $loadingBar?: LoadingBarApi
  }
}

export {}
