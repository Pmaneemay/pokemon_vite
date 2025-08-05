import { defineStore } from "pinia";
import { ref, reactive, computed } from "vue";

export const usePokemonStore = defineStore('pokemon', () => {
    // Cache pokemon list
    const pokemonList = ref([]);
    const isListLoaded = ref(false);

    // Cache individual pokemon detail
    const pokemonDetail = reactive({});

    // Cache type effectiveness data
    const typeEffectiveness = reactive({});
    const isTypeDataLoaded = ref(false);

    // Loading state
    const isLoadingList = ref(false);
    const isLoadingDetail = ref(false);
    const isLoadingTypes = ref(false);

    // localStorage keys
    const POKEMON_LIST_KEY = 'pokemon_list';
    const POKEMON_LIST_TIMESTAMP_KEY = 'pokemon_list_timestamp';
    const POKEMON_DETAIL_KEY = 'pokemon_detail';
    const POKEMON_DETAIL_TIMESTAMP_KEY = 'pokemon_detail_timestamp';
    const TYPE_EFFECTIVENESS_KEY = 'type_effectiveness';
    const TYPE_EFFECTIVENESS_TIMESTAMP_KEY = 'type_effectiveness_timestamp';
    
    // Cache duration (optional - set to 24 hours)
    const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

    // Getter
    const hasPokemonList = computed(() => {
        return isListLoaded.value && pokemonList.value.length > 0;
    });

    const pokemonById = computed(() => (id) => {
        return pokemonList.value.find(p => p.id === Number(id));
    });

    const pokemonDetailById = computed(() => (id) => {
        return pokemonDetail[id];
    });

    const evolutionDetails = computed(() => (pokemonId) => {
        const detail = pokemonDetail[pokemonId];
        if (!detail || !detail.evolutions || !detail.evolutions.length) return [];
        
        // Map evolution IDs to full Pokemon data from pokemonList
        return detail.evolutions.map(evolutionId => {
            // Get Pokemon from pokemonList using the evolution ID
            const pokemon = pokemonList.value.find(p => p.id === evolutionId);
            if (pokemon) {
                return pokemon;
            }
            
            // If not found in pokemonList, return basic structure
            return {
                id: evolutionId,
                name: 'Unknown',
                image_url: null,
                base_exp: null,
                height: null,
                weight: null,
                types: []
            };
        }).filter(pokemon => pokemon); // Remove any null/undefined entries
    });

    const evolutionIds = computed(() => (pokemonId) => {
        const detail = pokemonDetail[pokemonId];
        return detail?.evolutions || [];
    });

    const previousPokemon = computed(() => (currentId) => {
    // Find the index in the list, if not first, return prev index
    const idx = pokemonList.value.findIndex(p => p.id === Number(currentId));
    if (idx > 0) {
        return pokemonList.value[idx - 1];
    }
    return null;
    });

    const nextPokemon = computed(() => (currentId) => {
    //if not last index in the list, return next pokemon detail
    const idx = pokemonList.value.findIndex(p => p.id === Number(currentId));
    if (idx !== -1 && idx < pokemonList.value.length - 1) {
        return pokemonList.value[idx + 1];
    }
    return null;
    });

    
    // Helper function to check if type cache is valid
    function isTypeCacheValid() {
        const timestamp = localStorage.getItem(TYPE_EFFECTIVENESS_TIMESTAMP_KEY);
        if (!timestamp) return false;
        
        const now = Date.now();
        const cacheTime = parseInt(timestamp);
        return (now - cacheTime) < CACHE_DURATION;
    }

    // Helper function to load type data from localStorage
    function loadTypeDataFromCache() {
        try {
            const cachedData = localStorage.getItem(TYPE_EFFECTIVENESS_KEY);
            if (cachedData) {
                const parsedData = JSON.parse(cachedData);
                Object.assign(typeEffectiveness, parsedData);
                isTypeDataLoaded.value = true;
                return true;
            }
        } catch (error) {
            console.error('Error loading type data from localStorage:', error);
            localStorage.removeItem(TYPE_EFFECTIVENESS_KEY);
            localStorage.removeItem(TYPE_EFFECTIVENESS_TIMESTAMP_KEY);
        }
        return false;
    }

    // Helper function to save type data to localStorage
    function saveTypeDataToCache(data) {
        try {
            localStorage.setItem(TYPE_EFFECTIVENESS_KEY, JSON.stringify(data));
            localStorage.setItem(TYPE_EFFECTIVENESS_TIMESTAMP_KEY, Date.now().toString());
        } catch (error) {
            console.error('Error saving type data to localStorage:', error);
        }
    }

    // Helper function to check if cache is valid 
    function isCacheValid() {
        const timestamp = localStorage.getItem(POKEMON_LIST_TIMESTAMP_KEY);
        if (!timestamp) return false;
        
        const now = Date.now();
        const cacheTime = parseInt(timestamp);
        return (now - cacheTime) < CACHE_DURATION;
    }

    // Helper function to check if detail cache is valid
    function isDetailCacheValid() {
        const timestamp = localStorage.getItem(POKEMON_DETAIL_TIMESTAMP_KEY);
        if (!timestamp) return false;
        
        const now = Date.now();
        const cacheTime = parseInt(timestamp);
        return (now - cacheTime) < CACHE_DURATION;
    }

    // Helper function to load from localStorage
    function loadFromCache() {
        try {
            const cachedData = localStorage.getItem(POKEMON_LIST_KEY);
            if (cachedData) {
                const parsedData = JSON.parse(cachedData);
                pokemonList.value = parsedData;
                isListLoaded.value = true;
                return true;
            }
        } catch (error) {
            console.error('Error loading from localStorage:', error);
            // Clear invalid cache
            localStorage.removeItem(POKEMON_LIST_KEY);
            localStorage.removeItem(POKEMON_LIST_TIMESTAMP_KEY);
        }
        return false;
    }

    // Helper function to load detail from localStorage
    function loadDetailFromCache() {
        try {
            const cachedData = localStorage.getItem(POKEMON_DETAIL_KEY);
            if (cachedData) {
                const parsedData = JSON.parse(cachedData);
                Object.assign(pokemonDetail, parsedData);
                return true;
            }
        } catch (error) {
            console.error('Error loading pokemon details from localStorage:', error);
            localStorage.removeItem(POKEMON_DETAIL_KEY);
            localStorage.removeItem(POKEMON_DETAIL_TIMESTAMP_KEY);
        }
        return false;
    }

    // Helper function to save to localStorage
    function saveToCache(data) {
        try {
            localStorage.setItem(POKEMON_LIST_KEY, JSON.stringify(data));
            localStorage.setItem(POKEMON_LIST_TIMESTAMP_KEY, Date.now().toString());
        } catch (error) {
            console.error('Error saving to localStorage:', error);
        }
    }

    // Helper function to save detail to localStorage
    function saveDetailToCache() {
        try {
            localStorage.setItem(POKEMON_DETAIL_KEY, JSON.stringify(pokemonDetail));
            localStorage.setItem(POKEMON_DETAIL_TIMESTAMP_KEY, Date.now().toString());
        } catch (error) {
            console.error('Error saving pokemon details to localStorage:', error);
        }
    }

    //actions 

    // function to get pokemon effectiveness based on multiple type
    function getPokemonTypeEffectiveness(pokemonTypes) {
        if (!pokemonTypes || !pokemonTypes.length || !isTypeDataLoaded.value) {
            return { weaknesses: [], resistances: [], immunities: [] };
        }

        let weaknessMultipliers = {};
        let resistanceMultipliers = {};
        let immunityTypes = new Set();

        // Calculate combined type effectiveness
        pokemonTypes.forEach(type => {
            const typeData = typeEffectiveness[type];
            if (!typeData) return;

            typeData.weaknesses.forEach(weakType => {
                weaknessMultipliers[weakType] = (weaknessMultipliers[weakType] || 1) * 2;
            });

            typeData.resistances.forEach(resistType => {
                resistanceMultipliers[resistType] = (resistanceMultipliers[resistType] || 1) * 0.5;
            });

            typeData.immunities.forEach(immuneType => {
                immunityTypes.add(immuneType);
            });
        });

        // Remove conflicts
        const finalWeaknesses = Object.keys(weaknessMultipliers)
            .filter(type => 
                weaknessMultipliers[type] > 1 && 
                !immunityTypes.has(type) && 
                !resistanceMultipliers[type]
            );
        const finalResistances = Object.keys(resistanceMultipliers)
            .filter(type => 
                resistanceMultipliers[type] < 1 && 
                !immunityTypes.has(type) && 
                !weaknessMultipliers[type]
            );
        const finalImmunities = Array.from(immunityTypes);

        return {
            weaknesses: [...new Set(finalWeaknesses)],
            resistances: [...new Set(finalResistances)],
            immunities: [...new Set(finalImmunities)]
        };
    }

    // Helper function to extract Pokemon ID from URL
    function extractPokemonId(url) {
        const matches = url.match(/\/(pokemon|pokemon-species)\/(\d+)\//);
        return matches ? parseInt(matches[2]) : null;
    }

    // Fetch Pokemon detail by ID
    async function fetchPokemonDetail(id) {
        const pokemonId = Number(id);
        
        // Check if detail already exists in memory
        if (pokemonDetail[pokemonId]) {
            return pokemonDetail[pokemonId];
        }

        // Check localStorage cache
        if (!Object.keys(pokemonDetail).length) {
            loadDetailFromCache();
        }
        
        if (pokemonDetail[pokemonId] && isDetailCacheValid()) {
            return pokemonDetail[pokemonId];
        }

        // Fetch from API
        isLoadingDetail.value = true;
        try {
            
            // Fetch basic pokemon data
            const pokemonResponse = await fetch(`https://pokeapi.co/api/v2/pokemon/${pokemonId}`);
            const pokemonData = await pokemonResponse.json();
            
            // Fetch species data for description and category
            const speciesResponse = await fetch(pokemonData.species.url);
            const speciesData = await speciesResponse.json();
            
            // Get English description
            const englishDescription = speciesData.flavor_text_entries
                .find(entry => entry.language.name === 'en')?.flavor_text
                .replace(/\f/g, ' ') || 'No description available';
            
            // Get English category/genus
            const englishCategory = speciesData.genera
                .find(genus => genus.language.name === 'en')?.genus || 'Unknown';

            // Process evolution chain - store only IDs
            let evolutionIds = [];
            if (speciesData.evolution_chain?.url) {
                try {
                    const evolutionResponse = await fetch(speciesData.evolution_chain.url);
                    const evolutionData = await evolutionResponse.json();
                    evolutionIds = await processEvolutionChain(evolutionData.chain);
                } catch (error) {
                    console.error('Error fetching evolution data:', error);
                }
            }

            // Create detailed pokemon object
            const detailedPokemon = {
                description: englishDescription,
                category: englishCategory,
                stats: pokemonData.stats.map(stat => ({
                    name: stat.stat.name,
                    base_stat: stat.base_stat,
                    effort: stat.effort
                })),
                abilities: pokemonData.abilities.map(ability => ({
                    name: ability.ability.name,
                    is_hidden: ability.is_hidden
                })),
                evolutions: evolutionIds
            };

            // Store in memory cache
            pokemonDetail[pokemonId] = detailedPokemon;

            // Add any new Pokemon from evolutions to the main list if not already present
            // Note: This is handled by getOrFetchPokemonData function

            // Save to localStorage
            saveDetailToCache();
            
            return detailedPokemon;

        } catch (error) {
            console.error(`Error fetching Pokemon ${pokemonId} detail:`, error);
            throw error;
        } finally {
            isLoadingDetail.value = false;
        }
    }

    // Helper function to get or fetch Pokemon data for evolution
    async function getOrFetchPokemonData(pokemonId, pokemonName) {
        // Check if Pokemon already exists in the list
        const existingPokemon = pokemonList.value.find(p => p.id === pokemonId);
        if (existingPokemon) {
            return existingPokemon;
        }

        // If not found, fetch from API
        try {
            const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${pokemonId}`);
            const data = await response.json();
            
            const pokemonData = {
                id: pokemonId,
                name: pokemonName,
                image_url: data.sprites.front_default,
                base_exp: data.base_experience,
                height: data.height,
                weight: data.weight,
                types: data.types.map(t => t.type.name)
            };

            // Add to pokemonList for future use
            pokemonList.value.push(pokemonData);
            saveToCache(pokemonList.value);
            
            return pokemonData;
        } catch (error) {
            console.error(`Error fetching data for ${pokemonName}:`, error);
            // Return basic info if fetch fails
            const fallbackData = {
                id: pokemonId,
                name: pokemonName,
                image_url: null,
                base_exp: null,
                height: null,
                weight: null,
                types: []
            };
            
            // Still add to list to avoid future failed attempts
            pokemonList.value.push(fallbackData);
            return fallbackData;
        }
    }

    // Helper function to process evolution chain recursively
   async function processEvolutionChain(chain) {
        const evolutionIds = [];
        const seen = new Set();

        async function processChainNode(node) {
            if (node.species) {
                const pokemonId = extractPokemonId(node.species.url);
                if (pokemonId && !seen.has(pokemonId)) {
                    seen.add(pokemonId);
                    await getOrFetchPokemonData(pokemonId, node.species.name);
                    evolutionIds.push(pokemonId);
                }
            }
            if (node.evolves_to && node.evolves_to.length > 0) {
                for (const evolution of node.evolves_to) {
                    await processChainNode(evolution);
                }
            }
        }

        await processChainNode(chain);
        return evolutionIds;
    }


    // Fetch all Pokemon types and their effectiveness data
    async function fetchAllTypeEffectiveness() {
        // Check if already loaded in memory
        if (isTypeDataLoaded.value) {
            return;
        }

        // Check localStorage cache
        if (loadTypeDataFromCache() && isTypeCacheValid()) {
            return;
        }

        isLoadingTypes.value = true;
        try {
            // Get list of all types first
            const typesResponse = await fetch('https://pokeapi.co/api/v2/type/');
            const typesData = await typesResponse.json();
            
            // Filter out unknown and shadow types
            const validTypes = typesData.results.filter(type => 
                !['unknown', 'shadow'].includes(type.name)
            );

            // Fetch detailed data for each type
            const typePromises = validTypes.map(async (type) => {
                const response = await fetch(type.url);
                const data = await response.json();
                
                return {
                    name: data.name,
                    weaknesses: data.damage_relations.double_damage_from.map(t => t.name),
                    resistances: data.damage_relations.half_damage_from.map(t => t.name),
                    immunities: data.damage_relations.no_damage_from.map(t => t.name)
                };
            });

            const allTypeData = await Promise.all(typePromises);
            
            // Convert to object for easier lookup
            const typeDataObject = {};
            allTypeData.forEach(type => {
                typeDataObject[type.name] = {
                    weaknesses: type.weaknesses,
                    resistances: type.resistances,
                    immunities: type.immunities
                };
            });

            // Update state
            Object.assign(typeEffectiveness, typeDataObject);
            isTypeDataLoaded.value = true;

            // Save to localStorage
            saveTypeDataToCache(typeDataObject);
        

        } catch (error) {
            console.error('Error fetching type effectiveness:', error);
            throw error;
        } finally {
            isLoadingTypes.value = false;
        }
    }

    // Fetch pokemon list from cache or API, including type, exp, and image
    async function fetchPokemonList() {
        // Check memory cache first
        if (hasPokemonList.value) {
            return;
        }

        // Check localStorage cache
        if (loadFromCache() && isCacheValid()) {
            return;
        }

        // If no valid cache, fetch from API
        isLoadingList.value = true;
        try {
            const response = await fetch('https://pokeapi.co/api/v2/pokemon?limit=100');
            const data = await response.json();

            // For each result, fetch details 
            const details = await Promise.all(
                data.results.map(async (pokemon) => {
                    const detailRes = await fetch(pokemon.url);
                    const detail = await detailRes.json();
                    return {
                        id: detail.id,
                        name: detail.name,
                        image_url: detail.sprites.front_default,
                        base_exp: detail.base_experience,
                        height: detail.height,
                        weight: detail.weight,
                        types: detail.types.map(t => t.type.name)
                    };
                })
            );

            // Update state
            pokemonList.value = details;
            isListLoaded.value = true;
            
            // Save to localStorage
            saveToCache(details);

        } catch (error) {
            console.error('Error fetching pokemon list:', error);
            throw error;
        } finally {
            isLoadingList.value = false;
        }
    }

    function updatePokemon(updatedData) {
        // Update in the list
        const idx = pokemonList.value.findIndex(p => p.id === updatedData.id);
        if (idx !== -1) {
            pokemonList.value[idx] = {
                ...pokemonList.value[idx],
                name: updatedData.name,
                height: updatedData.height,
                weight: updatedData.weight,
                base_exp: updatedData.base_exp,
                types: updatedData.types,
            };
            saveToCache(pokemonList.value);
        }

        // Update in detail (if exists)
        if (pokemonDetail[updatedData.id]) {
            Object.assign(pokemonDetail[updatedData.id], {
                stats: updatedData.stats,
                description: updatedData.description,
            });
            saveDetailToCache();
        }
    }

    // Clear all caches function
    function clearCache() {
        pokemonList.value = [];
        isListLoaded.value = false;
        Object.keys(pokemonDetail).forEach(key => delete pokemonDetail[key]);
        Object.keys(typeEffectiveness).forEach(key => delete typeEffectiveness[key]);
        isTypeDataLoaded.value = false;
        
        localStorage.removeItem(POKEMON_LIST_KEY);
        localStorage.removeItem(POKEMON_LIST_TIMESTAMP_KEY);
        localStorage.removeItem(POKEMON_DETAIL_KEY);
        localStorage.removeItem(POKEMON_DETAIL_TIMESTAMP_KEY);
        localStorage.removeItem(TYPE_EFFECTIVENESS_KEY);
        localStorage.removeItem(TYPE_EFFECTIVENESS_TIMESTAMP_KEY);
        
    }

    // Initialize data when store is created
    fetchPokemonList();
    fetchAllTypeEffectiveness();

    return {
        //state
        pokemonList,
        pokemonDetail,
        typeEffectiveness,
        isListLoaded,
        isLoadingList,
        isLoadingDetail,
        isLoadingTypes,
        isTypeDataLoaded,

        //getter
        hasPokemonList,
        pokemonById,
        pokemonDetailById,
        evolutionDetails,
        evolutionIds,
        getPokemonTypeEffectiveness,
        previousPokemon,
        nextPokemon,

        //actions
        fetchPokemonList,
        fetchPokemonDetail,
        fetchAllTypeEffectiveness,
        updatePokemon,
        clearCache,
    }
});