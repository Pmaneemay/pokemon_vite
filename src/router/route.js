
import PokemonDetail from '@/components/Pokemon/PokemonDetail.vue'
import PokemonList from '@/components/Pokemon/PokemonList.vue'
import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {path: "/", component: PokemonList},
    {path: "/pokemon/:id", component: PokemonDetail},
    { path: "/:catchAll(.*)", redirect: "/" }, //redirect to list by default
  ],
})

export default router
