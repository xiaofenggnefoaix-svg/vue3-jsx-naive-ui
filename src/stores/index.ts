import { createPinia } from 'pinia'

import { createPersistedStatePlugin } from './plugins/persistedState'

const pinia = createPinia()

pinia.use(createPersistedStatePlugin())

export default pinia
