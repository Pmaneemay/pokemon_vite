<template>
  <div class="container py-4">
    <!-- Header: Search, Filter, Sort -->
    <div class="row mb-5 align-items-center rounded shadow-sm p-3 filter-header-gradient">
      <div class="col-md-4 mb-2 mb-md-0">
        <input
          v-model="searchText"
          type="text"
          class="form-control"
          placeholder="Search Pokemon by name..."
        />
      </div>
      <div class="col-md-4 mb-2 mb-md-0">
        <select v-model="typeFilter" class="form-select">
          <option value="">All Types</option>
          <option v-for="type in typeList" :key="type" :value="type">
            {{ type.charAt(0).toUpperCase() + type.slice(1) }}
          </option>
        </select>
      </div>
      <div class="col-md-4">
        <select v-model="sortOrder" class="form-select">
          <option value="id-asc">ID (Lowest first)</option>
          <option value="id-desc">ID (Highest first)</option>
          <option value="name-asc">Name (A-Z)</option>
          <option value="name-desc">Name (Z-A)</option>
        </select>
      </div>
    </div>

    <!-- Loading State -->
    <BaseLoader v-if="pokemonStore.isLoadingList">
        Loading Pokemon list...
    </BaseLoader>

    <!-- Grid -->
    <div v-else class="row g-4">
      <div 
        class="col-12 col-sm-6 col-md-4 col-lg-3" 
        v-for="pokemon in filteredAndSortedList" 
        :key="pokemon.id"
        @click="clickToNavigate(pokemon.id)"
      >
        <pokemon-card :pokemon="pokemon"></pokemon-card>
      </div>
      <div v-if="!filteredAndSortedList.length" class="col-12 text-center text-muted">
        <div class="py-4">No Pokémon found.</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { usePokemonStore } from '@/stores/pokemonStore'
import { usePokemonCard } from '@/composible/pokemonCardUtils'
import BaseLoader from '@/components/layout/BaseLoader.vue'

const { clickToNavigate, getAllPokemonTypes } = usePokemonCard();
const pokemonStore = usePokemonStore();

const typeList = getAllPokemonTypes();

const searchText = ref('');
const typeFilter = ref('');
const sortOrder = ref('id-asc');

const filteredAndSortedList = computed(() => {
  let list = pokemonStore.pokemonList;

  // Partial case-insensitive match for search
  if (searchText.value.trim()) {
    const q = searchText.value.trim().toLowerCase();
    list = list.filter(p => p.name.toLowerCase().includes(q));
  }
  // Filter by type
  if (typeFilter.value) {
    list = list.filter(p => p.types.includes(typeFilter.value));
  }
  // Sort logic
  switch (sortOrder.value) {
    case 'id-asc':
      list = [...list].sort((a, b) => a.id - b.id);
      break;
    case 'id-desc':
      list = [...list].sort((a, b) => b.id - a.id);
      break;
    case 'name-asc':
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
      break;
    case 'name-desc':
      list = [...list].sort((a, b) => b.name.localeCompare(a.name));
      break;
  }
  return list;
});
</script>
<style scoped>

.filter-header-gradient {
  background: linear-gradient(90deg, #fff 0%, #ffb3ba 100%);
}


</style>

