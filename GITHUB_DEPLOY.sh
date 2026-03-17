#!/bin/bash
# GitHub Pages Deployment Script

# Create gh-pages branch if it doesn't exist
git branch gh-pages 2>/dev/null || true

# Push to GitHub (change USERNAME and REPO)
# Example: git remote add origin https://github.com/YOUR_USERNAME/pokemon-pokedex.git
# Then run: git push -u origin main

echo "To deploy to GitHub Pages:"
echo ""
echo "1. Create a new repository at https://github.com/new"
echo "2. Name it: pokemon-pokedex"
echo "3. Run these commands:"
echo ""
echo "git remote add origin https://github.com/YOUR_USERNAME/pokemon-pokedex.git"
echo "git branch -M main"
echo "git push -u origin main"
echo ""
echo "4. Go to Settings → Pages"
echo "5. Select 'Deploy from a branch'"
echo "6. Choose 'main' branch"
echo "7. Save"
echo ""
echo "Your site will be live at: https://YOUR_USERNAME.github.io/pokemon-pokedex"
