import { createApp } from 'vue'
import naive from 'naive-ui'

import App from './App.vue'
import router from './router'
import pinia from './stores'
import './assets/styles/tailwind.css'
import './assets/styles/base.less'
import './assets/styles/app.less'

const app = createApp(App)

app.use(naive)
app.use(pinia)
app.use(router)
app.mount('#app')
