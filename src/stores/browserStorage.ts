import { defineStore } from 'pinia'

import { localStorageService, sessionStorageService } from '@/utils/storage'

interface BrowserStorageState {
  localValue: string
  sessionValue: string
  localUpdatedAt: string
  sessionUpdatedAt: string
}

const localPersistKey = 'pinia:browser-storage:local'
const sessionPersistKey = 'pinia:browser-storage:session'

function nowText() {
  return new Date().toLocaleString()
}

export const useBrowserStorageStore = defineStore('browserStorage', {
  state: (): BrowserStorageState => ({
    localValue: '',
    sessionValue: '',
    localUpdatedAt: '',
    sessionUpdatedAt: ''
  }),

  persist: [
    {
      key: localPersistKey,
      storage: 'local',
      paths: ['localValue', 'localUpdatedAt']
    },
    {
      key: sessionPersistKey,
      storage: 'session',
      paths: ['sessionValue', 'sessionUpdatedAt']
    }
  ],

  actions: {
    readLocalStorage() {
      const cachedState = localStorageService.get<Partial<BrowserStorageState>>(localPersistKey, {})
      this.localValue = cachedState.localValue || ''
      this.localUpdatedAt = cachedState.localUpdatedAt || ''
    },

    readSessionStorage() {
      const cachedState = sessionStorageService.get<Partial<BrowserStorageState>>(
        sessionPersistKey,
        {}
      )
      this.sessionValue = cachedState.sessionValue || ''
      this.sessionUpdatedAt = cachedState.sessionUpdatedAt || ''
    },

    setLocalStorage(value: string) {
      this.localValue = value
      this.localUpdatedAt = nowText()
    },

    setSessionStorage(value: string) {
      this.sessionValue = value
      this.sessionUpdatedAt = nowText()
    },

    clearLocalStorage() {
      this.localValue = ''
      this.localUpdatedAt = ''
      localStorageService.remove(localPersistKey)
    },

    clearSessionStorage() {
      this.sessionValue = ''
      this.sessionUpdatedAt = ''
      sessionStorageService.remove(sessionPersistKey)
    }
  }
})
