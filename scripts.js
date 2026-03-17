const POKEMON_API = 'https://pokeapi.co/api/v2/pokemon/';
const POKEMON_SPECIES_API = 'https://pokeapi.co/api/v2/pokemon-species/';
let allPokemon = [];
let filteredPokemon = [];

const modal = document.getElementById('modal');
const closeBtn = document.querySelector('.close');
const searchInput = document.getElementById('search-input');
const pokemonList = document.getElementById('pokemon-list');

// Close modal when X is clicked
closeBtn.addEventListener('click', () => {
    modal.style.display = 'none';
});

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.style.display = 'none';
    }
});

// Search functionality
searchInput.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    filteredPokemon = allPokemon.filter(pokemon => 
        pokemon.name.toLowerCase().includes(query) ||
        pokemon.types.some(type => type.toLowerCase().includes(query))
    );
    renderPokemonList(filteredPokemon);
});

async function fetchPokemonList() {
    try {
        const response = await fetch(POKEMON_API + '?limit=493'); // Gen 1-5 is up to Pokemon #493
        const data = await response.json();
        
        // Fetch details for each Pokemon
        for (const pokemon of data.results) {
            const details = await fetch(pokemon.url).then(r => r.json());
            allPokemon.push({
                id: details.id,
                name: details.name.charAt(0).toUpperCase() + details.name.slice(1),
                image: details.sprites.other['official-artwork'].front_default || details.sprites.front_default,
                types: details.types.map(t => t.type.name),
                height: (details.height / 10).toFixed(1),
                weight: (details.weight / 10).toFixed(1),
                stats: details.stats,
                url: pokemon.url
            });
        }
        
        filteredPokemon = [...allPokemon];
        renderPokemonList(filteredPokemon);
    } catch (error) {
        console.error('Error fetching Pokemon:', error);
        pokemonList.innerHTML = '<p class="error">Failed to load Pokemon. Please refresh the page.</p>';
    }
}

function renderPokemonList(pokemonArray) {
    pokemonList.innerHTML = '';
    
    pokemonArray.forEach(pokemon => {
        const card = document.createElement('div');
        card.className = 'pokemon-card';
        card.innerHTML = `
            <div class="pokemon-card-image">
                <img src="${pokemon.image}" alt="${pokemon.name}">
            </div>
            <div class="pokemon-card-info">
                <h3>#${String(pokemon.id).padStart(3, '0')} ${pokemon.name}</h3>
                <div class="types">
                    ${pokemon.types.map(type => `<span class="type ${type}">${type}</span>`).join('')}
                </div>
            </div>
        `;
        card.addEventListener('click', () => showPokemonDetails(pokemon));
        pokemonList.appendChild(card);
    });
}

function showPokemonDetails(pokemon) {
    const typesList = pokemon.types.map(type => `<span class="type ${type}">${type}</span>`).join('');
    const statsList = pokemon.stats.map(stat => `
        <div class="stat-row">
            <span class="stat-name">${stat.stat.name}</span>
            <div class="stat-bar">
                <div class="stat-fill" style="width: ${(stat.base_stat / 150) * 100}%"></div>
            </div>
            <span class="stat-value">${stat.base_stat}</span>
        </div>
    `).join('');
    
    const modalBody = document.getElementById('modal-body');
    modalBody.innerHTML = `
        <div class="modal-pokemon">
            <h2>#${String(pokemon.id).padStart(3, '0')} ${pokemon.name}</h2>
            <img src="${pokemon.image}" alt="${pokemon.name}" class="modal-image">
            <div class="types">${typesList}</div>
            
            <div class="details-grid">
                <div class="detail">
                    <strong>Height:</strong> ${pokemon.height} m
                </div>
                <div class="detail">
                    <strong>Weight:</strong> ${pokemon.weight} kg
                </div>
            </div>
            
            <h3>Stats</h3>
            <div class="stats-container">${statsList}</div>
        </div>
    `;
    
    modal.style.display = 'block';
}

// Load Pokemon when page loads
document.addEventListener('DOMContentLoaded', fetchPokemonList);
