// src/main.ts
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'

// IMPORTACIONES DE QUASAR
import { Quasar } from 'quasar'
import '@quasar/extras/material-icons/material-icons.css' // Iconos Material
import 'quasar/src/css/index.sass' // Estilos estructurales CSS

const app = createApp(App)

app.use(createPinia())
app.use(router)

// REGISTRO GLOBAL DE QUASAR
app.use(Quasar, {
  plugins: {}, // Aquí colgarás plugins como Notify o Dialog más adelante si quieres
})

app.mount('#app')
