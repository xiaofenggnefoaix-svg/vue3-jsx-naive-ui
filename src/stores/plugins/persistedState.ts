import type { PiniaPluginContext, StateTree } from 'pinia'

import { localStorageService, sessionStorageService } from '@/utils/storage'

type PersistStorage = 'local' | 'session'

export interface PersistedStateOptions {
  key?: string
  storage?: PersistStorage
  paths?: string[]
}

declare module 'pinia' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  export interface DefineStoreOptionsBase<S extends StateTree, Store> {
    persist?: boolean | PersistedStateOptions | PersistedStateOptions[]
  }
}

export function createPersistedStatePlugin(defaultOptions: PersistedStateOptions = {}) {
  return ({ store, options }: PiniaPluginContext) => {
    if (!options.persist) {
      return
    }

    const strategies = normalizeStrategies(store.$id, options.persist, defaultOptions)

    strategies.forEach(strategy => {
      const storage = getStorage(strategy.storage)
      const cachedState = storage.get<Partial<StateTree>>(strategy.key, {})

      if (Object.keys(cachedState).length > 0) {
        store.$patch(cachedState)
      }

      store.$subscribe(
        (_mutation, state) => {
          storage.set(strategy.key, pickState(state, strategy.paths))
        },
        { detached: true }
      )
    })
  }
}

function normalizeStrategies(
  storeId: string,
  persist: boolean | PersistedStateOptions | PersistedStateOptions[],
  defaultOptions: PersistedStateOptions
) {
  const rawStrategies = Array.isArray(persist) ? persist : [persist]

  return rawStrategies.map(item => {
    const strategy = typeof item === 'boolean' ? {} : item

    return {
      key: strategy.key || defaultOptions.key || `pinia:${storeId}`,
      storage: strategy.storage || defaultOptions.storage || 'local',
      paths: strategy.paths || defaultOptions.paths
    }
  })
}

function getStorage(type: PersistStorage = 'local') {
  return type === 'session' ? sessionStorageService : localStorageService
}

function pickState(state: StateTree, paths?: string[]) {
  if (!paths?.length) {
    return state
  }

  return paths.reduce<StateTree>((result, path) => {
    if (path in state) {
      result[path] = state[path]
    }

    return result
  }, {})
}
