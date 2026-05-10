export type AppEnv = 'development' | 'test' | 'production'

function toNumber(value: string | undefined, fallback: number) {
  const parsedValue = Number(value)
  return Number.isFinite(parsedValue) ? parsedValue : fallback
}

export const appEnv = {
  title: import.meta.env.VITE_APP_TITLE,
  mode: import.meta.env.MODE,
  appEnv: import.meta.env.VITE_APP_ENV as AppEnv,
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL,
  proxyTarget: import.meta.env.VITE_PROXY_TARGET,
  requestTimeout: toNumber(import.meta.env.VITE_REQUEST_TIMEOUT, 15000),
  storagePrefix: import.meta.env.VITE_APP_STORAGE_PREFIX,
  authStorageKey: import.meta.env.VITE_AUTH_STORAGE_KEY,
  refreshStorageKey: import.meta.env.VITE_REFRESH_STORAGE_KEY,
  refreshTokenUrl: import.meta.env.VITE_REFRESH_TOKEN_URL,
  enableMock: import.meta.env.VITE_ENABLE_MOCK === 'true'
} as const
