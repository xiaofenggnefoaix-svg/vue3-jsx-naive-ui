import { appEnv } from '@/config/env'

type StorageType = 'local' | 'session'

const namespace = appEnv.storagePrefix || 'vue3-template'

function resolveStorage(type: StorageType) {
  if (typeof window === 'undefined') {
    return null
  }

  return type === 'local' ? window.localStorage : window.sessionStorage
}

function normalizeKey(key: string) {
  return `${namespace}:${key}`
}

function parseValue<T>(rawValue: string | null, fallbackValue: T): T {
  if (rawValue === null) {
    return fallbackValue
  }

  try {
    return JSON.parse(rawValue) as T
  } catch {
    return rawValue as T
  }
}

function createStorage(type: StorageType) {
  return {
    get<T>(key: string, fallbackValue: T) {
      const storage = resolveStorage(type)
      return parseValue<T>(storage?.getItem(normalizeKey(key)) ?? null, fallbackValue)
    },

    set<T>(key: string, value: T) {
      const storage = resolveStorage(type)

      if (!storage) {
        return
      }

      storage.setItem(normalizeKey(key), JSON.stringify(value))
    },

    remove(key: string) {
      resolveStorage(type)?.removeItem(normalizeKey(key))
    },

    has(key: string) {
      return resolveStorage(type)?.getItem(normalizeKey(key)) !== null
    },

    clear() {
      const storage = resolveStorage(type)

      if (!storage) {
        return
      }

      Object.keys(storage)
        .filter(key => key.startsWith(`${namespace}:`))
        .forEach(key => storage.removeItem(key))
    }
  }
}

export const localStorageService = createStorage('local')
export const sessionStorageService = createStorage('session')
