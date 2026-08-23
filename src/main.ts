import { createPinia } from 'pinia'
import { createApp } from 'vue'

import App from '@/app/App.vue'
import '@/app/styles/index.css'

createApp(App).use(createPinia()).mount('#app')
