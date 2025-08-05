import { useRouter } from 'vue-router'

export function usePokemonCard() {
  const router = useRouter();

  // Function to navigate to details page
  function clickToNavigate(id) {
    router.push(`/pokemon/${id}`);
  }

  // Function to map Pokémon type to Bootstrap badge classes
  function typeBadgeClass(type){
    switch(type) {
      case 'normal':    return 'bg-light text-dark border border-secondary';
      case 'fighting':  return 'bg-danger-subtle text-danger fw-semibold';
      case 'flying':    return 'badge-cyan'; // custom
      case 'poison':    return 'badge-indigo'; // custom
      case 'ground':    return 'bg-warning-subtle text-warning border border-warning';
      case 'rock':      return 'bg-secondary text-light fw-semibold';
      case 'bug':       return 'bg-success-subtle text-success';
      case 'ghost':     return 'bg-dark text-white fw-bold';
      case 'steel':     return 'bg-secondary-subtle text-secondary border border-secondary';
      case 'fire':      return 'bg-danger text-white';
      case 'water':     return 'bg-primary text-white';
      case 'grass':     return 'bg-success text-white';
      case 'electric':  return 'bg-warning text-dark';
      case 'psychic':   return 'bg-pink text-white'; // custom css
      case 'ice':       return 'badge-ice'; // custom css
      case 'dragon':    return 'badge-dragon'; // custom css
      case 'dark':      return 'bg-dark text-white';
      case 'fairy':     return 'badge-fairy'; // custom css
      default:          return 'bg-secondary text-light';
    }
  }

  function getAllPokemonTypes(){
    const pokemonType = [
      'normal', 'fighting', 'flying', 'poison', 'ground', 'rock', 'bug', 'ghost',
      'steel', 'fire', 'water', 'grass', 'electric', 'psychic', 'ice', 'dragon', 'dark', 'fairy'
    ];
    
    return pokemonType;
  }

  return {
    clickToNavigate,
    typeBadgeClass,
    getAllPokemonTypes,
  };
}
