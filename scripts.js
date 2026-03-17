const POKEMON_API = 'https://pokeapi.co/api/v2/pokemon/';
const SPECIES_API = 'https://pokeapi.co/api/v2/pokemon-species/';
const EVOLUTION_API = 'https://pokeapi.co/api/v2/evolution-chain/';

// Cache for API responses
const cache = {};

// Version mapping
const VERSION_MAP = {
    'red': 'red-blue',
    'gold': 'gold-silver',
    'ruby': 'ruby-sapphire',
    'fire-red': 'firered-leafgreen',
    'diamond': 'diamond-pearl',
    'black': 'black-white',
    'black-2': 'black-2-white-2'
};

let allPokemon = [];
let pokemonLoaded = false;
let selectedVersion = 'red-blue';

// DOM elements
let modal, closeBtn, searchInput, pokemonList, gameVersionSelect;

// Cached API fetch
async function cachedFetch(url) {
    if (cache[url]) {
        return cache[url];
    }
    const response = await fetch(url);
    const data = await response.json();
    cache[url] = data;
    return data;
}

// Get evolution chain
async function getEvolutionChain(pokemonId) {
    try {
        const species = await cachedFetch(`${SPECIES_API}${pokemonId}/`);
        if (!species.evolution_chain) return [];
        
        const chain = await cachedFetch(species.evolution_chain.url);
        const evolutions = [];
        
        function parseChain(chainData) {
            if (chainData.species) {
                evolutions.push({
                    name: chainData.species.name.charAt(0).toUpperCase() + chainData.species.name.slice(1),
                    id: chainData.species.url.split('/')[6]
                });
            }
            if (chainData.evolves_to && chainData.evolves_to.length > 0) {
                chainData.evolves_to.forEach(evolution => parseChain(evolution));
            }
        }
        
        parseChain(chain.chain);
        return evolutions;
    } catch (error) {
        return [];
    }
}

// Initialize after DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    modal = document.getElementById('modal');
    closeBtn = document.querySelector('.close');
    searchInput = document.getElementById('search-input');
    pokemonList = document.getElementById('pokemon-list');
    gameVersionSelect = document.getElementById('game-version');
    
    closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
    });
    
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
    
    gameVersionSelect.addEventListener('change', (e) => {
        const newVersion = e.target.value;
        selectedVersion = VERSION_MAP[newVersion];
        searchInput.value = '';
        pokemonList.innerHTML = '';
        pokemonLoaded = false;
        allPokemon = [];
    });
    
    // Debounced search
    let searchTimeout;
    searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        const query = e.target.value.toLowerCase().trim();
        
        if (query.length === 0) {
            pokemonList.innerHTML = '';
            return;
        }
        
        searchTimeout = setTimeout(async () => {
            if (!pokemonLoaded && query.length > 0) {
                await fetchPokemonList();
                pokemonLoaded = true;
            }
            
            const filtered = allPokemon.filter(pokemon => 
                pokemon.name.toLowerCase().includes(query) ||
                pokemon.types.some(type => type.toLowerCase().includes(query))
            );
            renderPokemonList(filtered);
        }, 300);
    });
});

async function fetchPokemonList() {
    try {
        pokemonList.innerHTML = '<p class="loading">Loading Pok\u00e9mon...</p>';
        
        const response = await cachedFetch(POKEMON_API + '?limit=649');
        const data = response;
        
        for (const pokemon of data.results) {
            const details = await cachedFetch(pokemon.url);
            
            const abilities = details.abilities
                .map(a => a.ability.name.charAt(0).toUpperCase() + a.ability.name.slice(1))
                .slice(0, 3);
            
            const moves = details.moves
                .filter(m => m.version_group_details && 
                            m.version_group_details.some(v => v.version_group.name === selectedVersion))
                .slice(0, 10)
                .map(m => m.move.name.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join('-'));
            
            allPokemon.push({
                id: details.id,
                name: details.name.charAt(0).toUpperCase() + details.name.slice(1),
                image: details.sprites.other['official-artwork'].front_default || details.sprites.front_default,
                types: details.types.map(t => t.type.name),
                height: (details.height / 10).toFixed(1),
                weight: (details.weight / 10).toFixed(1),
                stats: details.stats,
                abilities: abilities,
                moves: moves,
                url: pokemon.url
            });
        }
        
        pokemonList.innerHTML = '';
    } catch (error) {
        console.error('Error fetching Pokemon:', error);
        pokemonList.innerHTML = '<p class="error">Error loading Pok\u00e9mon. Please refresh the page.</p>';
    }
}

function renderPokemonList(pokemonArray) {
    pokemonList.innerHTML = '';
    
    if (pokemonArray.length === 0) {
        pokemonList.innerHTML = '<p class="error">No Pok\u00e9mon found.</p>';
        return;
    }
    
    pokemonArray.forEach(pokemon => {
        const card = document.createElement('div');
        card.className = 'pokemon-card';
        card.innerHTML = `
            <div class=\"pokemon-card-image\">
                <img src=\"${pokemon.image}\" alt=\"${pokemon.name}\" loading=\"lazy\">
            </div>
            <div class=\"pokemon-card-info\">
                <h3>#${String(pokemon.id).padStart(3, '0')} ${pokemon.name}</h3>
                <div class=\"types\">
                    ${pokemon.types.map(type => `<span class=\"type ${type}\">${type}</span>`).join('')}
                </div>
            </div>
        `;
        card.addEventListener('click', () => showPokemonDetails(pokemon));
        pokemonList.appendChild(card);
    });
}

async function showPokemonDetails(pokemon) {
    const typesList = pokemon.types.map(type => `<span class=\"type ${type}\">${type}</span>`).join('');
    
    // Calculate total stats and find highest
    const totalStat = pokemon.stats.reduce((sum, stat) => sum + stat.base_stat, 0);
    const maxStat = Math.max(...pokemon.stats.map(s => s.base_stat));
    
    const statsList = pokemon.stats.map(stat => {
        const isHighest = stat.base_stat === maxStat;
        const highlightClass = isHighest ? 'highest-stat' : '';
        return `
        <div class=\"stat-row ${highlightClass}\">
            <span class=\"stat-name\">${stat.stat.name}</span>
            <div class=\"stat-bar\">
                <div class=\"stat-fill\" style=\"width: ${(stat.base_stat / 150) * 100}%\"></div>
            </div>
            <span class=\"stat-value\">${stat.base_stat}</span>
            ${isHighest ? '<span class=\"stat-badge\">🏆</span>' : ''}
        </div>
    `}).join('');
    
    const abilitiesList = pokemon.abilities.length > 0 
        ? pokemon.abilities.map(ability => `<span class=\"ability-tag\">${ability}</span>`).join('')
        : '<span class=\"ability-tag\">None</span>';
    
    const movesList = pokemon.moves.length > 0
        ? pokemon.moves.map(move => `<span class=\"move-tag\">${move}</span>`).join('')
        : '<span class=\"move-tag\">No moves in this version</span>';
    
    // Get evolution chain
    const evolutions = await getEvolutionChain(pokemon.id);
    const evolutionChain = evolutions.length > 0
        ? `<div class=\"evolution-chain\">${evolutions.map(evo => `<span class=\"evolution-item\">${evo.name}</span>`).join('<span class=\"evolution-arrow\">→</span>')}</div>`
        : '<p class=\"no-evolution\">No evolution data</p>';
    
    const versionName = gameVersionSelect.options[gameVersionSelect.selectedIndex].text;
    
    const modalBody = document.getElementById('modal-body');
    modalBody.innerHTML = `
        <div class=\"modal-pokemon\">
            <h2>#${String(pokemon.id).padStart(3, '0')} ${pokemon.name}</h2>
            <img src=\"${pokemon.image}\" alt=\"${pokemon.name}\" class=\"modal-image\">
            <div class=\"types\">${typesList}</div>
            
            <div class=\"details-grid\">
                <div class=\"detail\">
                    <strong>Height:</strong> ${pokemon.height} m
                </div>
                <div class=\"detail\">
                    <strong>Weight:</strong> ${pokemon.weight} kg
                </div>
            </div>
            
            <h3>Evolution Chain</h3>
            ${evolutionChain}
            
            <h3>Abilities</h3>
            <div class=\"abilities-container\">${abilitiesList}</div>
            
            <h3>Moves in ${versionName}</h3>
            <div class=\"moves-container\">${movesList}</div>
            
            <h3>Stats</h3>
            <div class=\"stats-container\">${statsList}</div>
            <div class=\"total-stats\">
                <strong>Total Stats:</strong> <span class=\"total-value\">${totalStat}</span>
            </div>
        </div>
    `;
    
    modal.style.display = 'block';
}
