<template>
<div>
    <div class="modal fade show"  style="display: block;" aria-modal="true" role="dialog">
        <div class="modal-dialog modal-lg modal-dialog-centered">
        <div class="modal-content">
            <form @submit.prevent="onSave">
            <div class="modal-header">
                <h5 class="modal-title">Edit Pokemon</h5>
                <button type="button" class="btn-close" @click="onCancel"></button>
            </div>
            <div class="modal-body">
                <div class="mb-3">
                <label class="form-label">Name</label>
                <input v-model="localPokemon.name" class="form-control" required />
                </div>
                <div class="row">
                <div class="mb-3 col">
                    <label class="form-label">Height (dm)</label>
                    <input v-model.number="localPokemon.height" type="number" class="form-control" min="1" />
                </div>
                <div class="mb-3 col">
                    <label class="form-label">Weight (hg)</label>
                    <input v-model.number="localPokemon.weight" type="number" class="form-control" min="1" />
                </div>
                <div class="mb-3 col">
                    <label class="form-label">Base EXP</label>
                    <input v-model.number="localPokemon.base_exp" type="number" class="form-control" min="0" />
                </div>
                <div class="mb-3">
                    <label class="form-label">Description</label>
                    <textarea v-model="localPokemon.description" class="form-control" rows="4"></textarea>
                </div>
                </div>
                <div class="mb-3">
                    <label class="form-label">Types (Choose up to 2)</label>
                    <div class="d-flex flex-wrap gap-2">
                        <button
                        v-for="type in availableTypes"
                        :key="type"
                        type="button"
                        class="btn btn-sm"
                        :class="[
                            localPokemon.types.includes(type) ? 'btn-primary' : 'btn-outline-secondary',
                            'rounded-pill', 
                            'px-3'
                        ]"
                        :disabled="!localPokemon.types.includes(type) && localPokemon.types.length >= 2"
                        @click="toggleType(type)"
                        >
                        {{ type.charAt(0).toUpperCase() + type.slice(1) }}
                        </button>
                    </div>
                    <div v-if="localPokemon.types.length > 2" class="text-danger small mt-1">
                        Only 2 types allowed.
                    </div>
                    </div>

                <div class="mb-3">
                <label class="form-label">Stats</label>
                <div v-for="(stat, idx) in localPokemon.stats" :key="stat.name" class="row align-items-center mb-2">
                    <div class="col-4 text-capitalize">
                    {{ stat.name.replace('-', ' ') }}
                    </div>
                    <div class="col">
                    <input v-model.number="localPokemon.stats[idx].base_stat" type="number" min="1" max="255" class="form-control" />
                    </div>
                </div>
                </div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" @click="onCancel">Cancel</button>
                <button type="submit" class="btn btn-primary" :disabled="localPokemon.types.length > 2">Save</button>
            </div>
            </form>
        </div>
        </div>
    </div>
    <div class="modal-backdrop fade show"></div>
</div>
</template>

<script setup>
import { ref, watch, computed } from 'vue';

// Props
const props = defineProps({
  pokemon: { type: Object, required: true },
  show: { type: Boolean, default: false },
  availableTypes: { type: Array, required: true }
});

const emit = defineEmits(['save', 'cancel']);

// Local copy for editing
const localPokemon = ref(JSON.parse(JSON.stringify(props.pokemon)));

// Keep local copy in sync if the modal is opened for a new pokemon
watch(() => props.pokemon, (newPoke) => {
  localPokemon.value = JSON.parse(JSON.stringify(newPoke));
});

// Methods
function onCancel() {
  emit('cancel');
}

function onSave() {
  if (localPokemon.value.types.length > 2) return; //can only save when type doesnt exceed 2
  emit('save', JSON.parse(JSON.stringify(localPokemon.value)));
}

function toggleType(type) {
  if (localPokemon.value.types.includes(type)) {
    localPokemon.value.types = localPokemon.value.types.filter(t => t !== type);
  } else if (localPokemon.value.types.length < 2) {
    localPokemon.value.types.push(type);
  }
}
</script>

<style scoped>
.modal {
    position: absolute;
}
</style>
