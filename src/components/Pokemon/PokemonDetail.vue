<template>
  <div class="container-fluid" style="background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%); min-height: 100vh;">
      <!-- Navigation Header -->
    <div class="row">
      <div class="col-12">
        <nav
          class="d-flex flex-column flex-md-row justify-content-between align-items-center py-3 px-2 px-md-4 gap-2 gap-md-0"
          style="background: rgba(255,255,255,0.9); backdrop-filter: blur(10px);"
        >
          <div class="d-flex flex-column flex-md-row align-items-stretch gap-2">
            <router-link to="/" class="btn btn-outline-primary">
              <i class="bi bi-house"></i> Back to List
            </router-link>
            <button
              v-if="prev"
              class="btn btn-outline-secondary"
              @click="clickToNavigate(prev.id)"
            >
              <i class="bi bi-arrow-left"></i> Back
            </button>
            <span class="text-muted d-none d-md-inline ms-2 align-self-center">
              #{{ String(pokemon?.id || '').padStart(4, '0') }} {{ prev?.name || 'Previous' }}
            </span>
          </div>
          <div class="d-flex flex-column flex-md-row align-items-stretch gap-2">
            <span class="text-muted d-none d-md-inline align-self-center">
              {{ next?.name || 'Next' }} #{{ String((pokemon?.id || 0) + 1).padStart(4, '0') }}
            </span>
            <button
              v-if="next"
              class="btn btn-outline-secondary"
              @click="clickToNavigate(next.id)"
            >
              Next <i class="bi bi-arrow-right"></i>
            </button>
          </div>
        </nav>
      </div>
    </div>
      <!-- Loading State -->
       <BaseLoader v-if="pokemonStore.isLoadingList && !pokemon || pokemonStore.isLoadingDetail">
          Loading Pokemon details...
        </BaseLoader>

      <!-- Pokemon Details -->
      <div v-else-if="pokemon" class="row justify-content-center">
          <div class="col-12 col-lg-11 col-xl-10">
              <!-- Pokemon Name and ID -->
              <div class="text-center mb-4">
                <h1 class="display-4 text-capitalize fw-bold" style="color: #2c3e50;">
                    {{ pokemon.name }} <span class="text-muted">#{{ String(pokemon.id || '').padStart(4, '0') }}</span>
                </h1>
              </div>

              <!-- Main Content Card -->
              <div class="card shadow-lg border-0" style="border-radius: 20px; overflow: hidden;">
                  <div class="card-body p-0">
                      <div class="row g-0">
                      
                      <!-- Left Side - Pokemon Image -->
                      <div class="col-12 col-md-6 d-flex align-items-center justify-content-center" 
                          style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 400px;">
                          <div class="text-center">
                          <img :src="pokemon.image_url" 
                              :alt="pokemon.name" 
                              class="img-fluid"
                              style="max-width: 480px; min-width: 180px; width: 100%; height: auto; filter: drop-shadow(0 10px 20px rgba(0,0,0,0.3));">
                          
                          <!-- Flavor Text -->
                          <div class="mt-4 px-3">
                              <p class="text-white fs-6 fst-italic" style="text-shadow: 0 2px 4px rgba(0,0,0,0.5);">
                              {{ pokemonDescription?.description }}
                              </p>
                          </div>
                          </div>
                      </div>

                      <!-- Right Side - Pokemon Info -->
                      <div class="col-12 col-md-6 p-4">
                           <!-- Edit Button to open edit modal-->
                          <div class="mb-4 text-end">
                            <button class="btn btn-outline-primary" @click="showEditModal = true">
                              Edit
                            </button>
                          </div>
                          <!-- Basic Info Table -->
                          <div class="mb-4">
                            <div class="row g-3">
                                <div class="col-6">
                                <div class="p-3 rounded" style="background: #e3f2fd;">
                                    <h6 class="text-primary mb-1">Height </h6>
                                    <p class="mb-0 fw-bold">{{ formatHeight(pokemon.height) }}</p>
                                </div>
                                </div>
                                <div class="col-6">
                                <div class="p-3 rounded" style="background: #f3e5f5;">
                                    <h6 class="text-purple mb-1">Weight </h6>
                                    <p class="mb-0 fw-bold">{{ formatWeight(pokemon.weight) }}</p>
                                </div>
                                </div>
                                <div class="col-6">
                                <div class="p-3 rounded" style="background: #e8f5e8;">
                                    <h6 class="text-success mb-1">Category</h6>
                                    <p class="mb-0 fw-bold text-capitalize">{{ pokemonDescription?.category || 'Unknown' }}</p>
                                </div>
                                </div>
                                <div class="col-6">
                                <div class="p-3 rounded" style="background: #fff3e0;">
                                    <h6 class="text-warning mb-1">Base EXP</h6>
                                    <p class="mb-0 fw-bold">{{ pokemon.base_exp || 'N/A' }}</p>
                                </div>
                                </div>
                            </div>
                          </div>

                          <!-- Types -->
                          <div class="mb-4">
                          <h5 class="mb-3">Type</h5>
                          <div class="d-flex gap-2">
                              <span v-for="type in pokemon.types" 
                                  :key="type"
                                  :class="['badge','fs-4', 'px-4', 'py-2', 'type-badge','fw-bold',typeBadgeClass(type)]"
                                  :style="{ borderRadius: '25px' }">
                              {{ type.charAt(0).toUpperCase() + type.slice(1) }}
                              </span>
                          </div>
                          </div>

                          <!-- Type Effectiveness -->
                          <div class="type-effectiveness">
                          <!-- Weaknesses -->
                          <div class="mb-3" v-if="weaknesses.length">
                              <h6 class="mb-2">Weaknesses</h6>
                              <div class="d-flex flex-wrap gap-2">
                              <span v-for="weakness in weaknesses" 
                                      :key="weakness"
                                      :class="['badge','fs-6', 'py-2', 'type-badge',typeBadgeClass(weakness)]"
                                      :style="{borderRadius: '15px' }">
                                  {{ weakness }}
                              </span>
                              </div>
                          </div>

                          <!-- Resistances -->
                          <div class="mb-3" v-if="resistances.length">
                              <h6 class="mb-2">Resistances</h6>
                              <div class="d-flex flex-wrap gap-2">
                              <span v-for="resistance in resistances" 
                                      :key="resistance"
                                      :class="['badge','fs-6', 'py-2', 'type-badge',typeBadgeClass(resistance)]"
                                      :style="{ borderRadius: '15px'}">
                                  {{ resistance }}
                              </span>
                              </div>
                          </div>

                          <!-- Immunities -->
                          <div class="mb-3" v-if="immunities.length">
                              <h6 class="mb-2">Immunities</h6>
                              <div class="d-flex flex-wrap gap-2">
                              <span v-for="immunity in immunities" 
                                      :key="immunity"
                                      :class="['badge','fs-6', 'py-2', 'type-badge',typeBadgeClass(immunity)]"
                                      style="border-radius: 15px; text-decoration: line-through;">
                                  {{ immunity }}
                              </span>
                              </div>
                          </div>
                          </div>

                          <!-- Stats Table -->
                          <div class="mb-4">
                              <h5 class="mb-3">Stats</h5>
                              <div class="table-responsive">
                                  <table class="table table-borderless mb-0 pokemon-stats-table">
                                    <tbody>
                                        <tr v-for="stat in pokemonDescription?.stats || []" :key="stat.name">
                                        <td class="text-capitalize fw-semibold stat-name">
                                            {{ stat.name.replace('-', ' ') }}
                                        </td>
                                        <td>
                                            <div class="progress rounded-pill" style="height: 1.2rem; background: #eef2f7;">
                                            <div
                                                class="progress-bar"
                                                role="progressbar"
                                                :style="{
                                                width: stat.base_stat + '%',
                                                background: '#c3cfe2',
                                                boxShadow: '0 1px 5px rgba(0,0,0,0.04)'
                                                }"
                                                :aria-valuenow="stat.base_stat"
                                                aria-valuemin="0"
                                                aria-valuemax="255"
                                            >
                                                <span class="ms-2 fw-medium" style="font-size:1rem; color: #374151;">{{ stat.base_stat }}</span>
                                            </div>
                                            </div>
                                        </td>
                                        </tr>
                                    </tbody>
                                  </table>
                              </div>
                          </div>

                      </div>
                      </div>
                  </div>
                  <!-- Evolution Chain Section -->
                  <div v-if="evolutionList.length" class="my-4">
                    <h5 class="mb-3 fw-bold text-center" style="letter-spacing:1px; color:#374151;">Evolution Chain</h5>
                    <div class="d-flex align-items-center justify-content-center flex-wrap evolution-chain-row">
                      <template v-for="(poke, idx) in evolutionList" :key="poke.id">
                        <pokemon-card :pokemon="poke" @click="clickToNavigate(poke.id)"/>
                        <!-- Hide arrow on xs/sm screens-->
                        <template v-if="idx < evolutionList.length - 1">
                          <span class="mx-3 display-3 text-secondary evolution-arrow d-none d-md-flex align-items-center">
                            &gt;
                          </span>
                        </template>
                      </template>
                    </div>
                  </div>

                <div>
              </div>
            </div>
      </div>
      </div>
      <!-- Pokemon Not Found -->
      <div v-else class="text-center py-5">
          <div class="card mx-auto" style="max-width: 400px;">
            <div class="card-body">
                <h3 class="text-muted">Pokemon not found</h3>
                <p>Could not find Pokemon with ID: {{ id }}</p>
                <router-link to="/" class="btn btn-primary">Back to List</router-link>
            </div>
          </div>
      </div>
    </div>
     <!-- Edit Modal -->
   <Teleport to="body">
    <EditPokemonModal
      v-if="showEditModal"
      :pokemon="modalPokemonData"
      :available-types="availableTypes"
      @save="onSaveEdit"
      @cancel="showEditModal = false"
    />
  </Teleport>

</template>

<script setup>
import { usePokemonStore } from '@/stores/pokemonStore';
import { computed, onMounted, watch, ref} from 'vue';
import { useRoute } from 'vue-router';
import { usePokemonCard } from '@/composible/pokemonCardUtils';
import EditPokemonModal from '@/components/Pokemon/EditPokemonModal.vue';
import BaseLoader from '@/components/layout/BaseLoader.vue';

const route = useRoute();
const pokemonStore = usePokemonStore();
const {clickToNavigate, typeBadgeClass, getAllPokemonTypes} = usePokemonCard();
const showEditModal = ref(false);
const availableTypes = getAllPokemonTypes();

//get id from url
const id = computed(() => route.params.id);
//next and prev pokemon
const prev = computed(() => pokemonStore.previousPokemon(id.value));
const next = computed(() => pokemonStore.nextPokemon(id.value));

onMounted(() => {
  pokemonStore.fetchPokemonDetail(id.value);
});

//watch for changes and fetch new details
watch(
  () => route.params.id,
  (newId, oldId) => {
    if (newId !== oldId) {
      pokemonStore.fetchPokemonDetail(newId);
    }
  }
);

const pokemon = computed(() => pokemonStore.pokemonById(id.value));//basic details
const pokemonDescription = computed(() => pokemonStore.pokemonDetailById(id.value)); //more-indepth details
const evolutionList = computed(() =>
  (pokemonDescription.value?.evolutions || [])
    .map(id => pokemonStore.pokemonById(id))
    .filter(Boolean)
); //get the pokemon details based on the evolution ids 

// Get type effectiveness data
const typeEffectiveness = computed(() => {
    if (!pokemon.value?.types) return { weaknesses: [], resistances: [], immunities: [] };
    return pokemonStore.getPokemonTypeEffectiveness(pokemon.value.types);
});

// Individual arrays for template
const weaknesses = computed(() => typeEffectiveness.value.weaknesses);
const resistances = computed(() => typeEffectiveness.value.resistances);
const immunities = computed(() => typeEffectiveness.value.immunities);


const modalPokemonData = computed(()=>{
    return {
      id: pokemon.value.id,
      name: pokemon.value.name,
      height: pokemon.value.height,
      weight: pokemon.value.weight,
      base_exp: pokemon.value.base_exp,
      types: pokemon.value.types,
      stats: pokemonDescription.value.stats,
      description: pokemonDescription.value.description.replace(/\n/g, ' '),
    }
});


const onSaveEdit = (updatedData) => {
  pokemonStore.updatePokemon(updatedData);
   showEditModal.value = false;   
   alert('Pokémon updated successfully!');
};

// Utility functions
const formatHeight = (height) => {
  if (!height) return 'N/A';
  const meters = height / 10; // height is in decimeters
  return `${meters}m`;
};

const formatWeight = (weight) => {
  if (!weight) return 'N/A';
  const kg = weight / 10; // weight is in hectograms
  return `${kg}kg`;
};

</script>

<style scoped>
.text-purple {
  color: #9c27b0 !important;
}

.card {
  transition: transform 0.2s ease-in-out;
}

.badge {
  transition: all 0.2s ease-in-out;
}

.badge:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(0,0,0,0.2);
}

.type-badge {
  min-width: 80px;
  text-align: center;
  display: inline-block;
  padding-left: 12px !important;
  padding-right: 12px !important;
}

.evolution-arrow {
  font-size: 2.7rem; /* override Bootstrap size if you want even bigger */
  font-weight: bold;
  line-height: 1;
}

@media (max-width: 768px) {
  .evolution-chain-row {
    margin-bottom: 1.5rem !important;
    gap: 1rem !important; /* more spacing between cards */
  }
  .evolution-arrow {
    display: none !important;
  }
  nav .btn {
    width: 100%; /* full width buttons for touch */
    margin-bottom: 0.5rem;
  }

   .display-4 {
    font-size: 2rem;
  }
  
  .type-badge {
    min-width: 70px;
  }
}

</style>