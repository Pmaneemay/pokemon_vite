<template>
  <div class="d-flex justify-content-center">
    <div class="card shadow rounded-4" style="width: 16rem;">
      <img :src="pokemon.image_url" class="card-img-top p-3" :alt="pokemon.name" style="background: #f6f8fc;">
      <div class="card-body ">
        <div class="d-flex justify-content-between gap-2 mb-2">
        <h5 class="card-title text-capitalize mb-2" style="font-size: 1.5rem;">{{ pokemon.name }}</h5>
        <p class="card-text my-2 text-muted" style="font-size: 1rem;">
          EXP : {{ pokemon.base_exp }}
        </p>
        </div>
        <div class="mb-4">
             <span v-for="type in pokemon.types" :key="type" :class="['badge', typeBadgeClass(type), 'me-2']" style="font-size: 1rem;">
            {{ type }}
            </span>
        </div>
         <!-- Small ID in corner -->
        <div class="pokemon-id">
          #{{ String(pokemon.id).padStart(4, '0') }}
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { reactive } from 'vue'
import {usePokemonCard} from '@/composible/pokemonCardUtils';

const {typeBadgeClass} = usePokemonCard();

    const props = defineProps({
        pokemon: {
            type: Object,
            required: true
        }
    })

</script>
    <style scoped>
    .pokemon-id {
    position: absolute;
    bottom: 0.6rem;
    right: 1rem;
    font-size: 0.95rem;
    background: rgba(255,255,255,0.7);
    color: #777;
    padding: 0.2rem 0.7rem;
    border-radius: 1rem;
    font-weight: 500;
    box-shadow: 0 2px 6px rgba(0,0,0,0.06);
    letter-spacing: 1px;
    pointer-events: none; /* Won't block card click */
    }
    .card {
    position: relative; /* Ensure absolute child works */
    }

</style>
