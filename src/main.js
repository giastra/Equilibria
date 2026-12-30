import './assets/main.css'
import './assets/css/navbar.css'
import './assets/css/inicio.css'
import './assets/css/mapa.css'

import { createPinia } from 'pinia'
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.mount('#app')
