
import PokemonDetail from '@/components/Pokemon/PokemonDetail.vue'
import PokemonList from '@/components/Pokemon/PokemonList.vue'
import { createRouter, createWebHashHistory} from 'vue-router'

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {path: "/", component: PokemonList},
    {path: "/pokemon/:id", component: PokemonDetail},
    { path: "/:catchAll(.*)", redirect: "/" }, //redirect to list by default
  ],
})

export default router
