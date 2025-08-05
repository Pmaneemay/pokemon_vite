import { createApp } from 'vue'
import { createPinia } from 'pinia'
import PokemonCard from './components/Pokemon/PokemonCard.vue';

import App from './App.vue'
import router from './router/route'
import './assets/main.css';

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.component("pokemon-card",PokemonCard)

app.mount('#app')
