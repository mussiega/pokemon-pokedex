# Pokédex - For Human Beings That Play The Good Pokemon Games

A beautiful, fast Pokédex web application featuring all Pokémon from Generations 1-5 with evolution chains and game-version specific move information.

## Features

✨ **Search by Name or Type** - Quickly find any Pokémon
🎮 **7 Game Versions** - View moves specific to Red/Blue, Gold/Silver, Ruby/Sapphire, FireRed/LeafGreen, Diamond/Pearl, Black/White, and Black 2/White 2
🔄 **Evolution Chains** - See the complete evolution line for each Pokémon (e.g., Charmander → Charmeleon → Charizard)
📊 **Detailed Stats** - View base stats with visual representation
🎨 **Beautiful UI** - Modern gradient background with smooth animations

## Technology Stack

- **HTML5** - Semantic markup
- **CSS3** - Responsive design with animations
- **JavaScript (ES6+)** - Efficient front-end logic with caching and debouncing
- **PokéAPI** - Free RESTful API for Pokémon data

## Performance Optimizations

- API response caching to minimize network requests
- Debounced search (300ms) to prevent lag
- Lazy loading for images
- Efficient DOM manipulation
- Version-specific move filtering

## Deployment

### Option 1: Netlify (Recommended)
1. Go to [Netlify](https://netlify.com)
2. Click "New site from Git"
3. Connect your GitHub repository
4. The site will auto-deploy on every push

### Option 2: Vercel
1. Go to [Vercel](https://vercel.com)
2. Import your GitHub project
3. Vercel will automatically build and deploy

### Option 3: GitHub Pages
1. Push this repository to GitHub
2. Go to Settings → Pages
3. Select main branch as source
4. Your site will be live at `https://yourusername.github.io/repository-name`

## Local Development

Simply open `index.html` in your browser or serve via local HTTP server:

```bash
npx http-server -p 3000 -c-1
```

Then visit `http://localhost:3000`

## API Reference

This application uses the [PokéAPI](https://pokeapi.co/) - a free, open-source Pokémon API.

## License

MIT - Feel free to use and modify!

---

**Made for trainers who know a good Pokémon game when they see one** 🎮✨
