# My PokédeX

A React app for browsing Pokémon, building a team and learning type matchups.

## Features

- Browse the roster with search, type filter, sorting, favourites and pages
- Build a team of up to 6, choose a captain and change the order
- See each Pokémon’s details, base stats, type matchups and evolution chain
- Analyse your team’s type coverage, shared weaknesses and average stats
- Explore type matchups and compare two Pokémon side by side
- Play “Who’s that Pokémon?” with the first 25 Pokémon
- Keep trainer notes and switch between light and dark mode

Your team, favourites, notes, theme, quiz best score and fetched details are saved in your browser’s local storage.

## How to run it

You need [Node.js](https://nodejs.org/) installed.

```bash
npm install
npm run dev
```

## Routes

| Route  - Page |


| `/`  - Roster, team summary, field notebook and trainer’s guide |
| `/team` - Team builder and team analysis |
| `/pokemon/:id` - Details for one Pokémon |
| `/about` - List of all Pokémon |
| `/types` - Type matchups |
| `/compare` - Compare two Pokémon |
| `/quiz` - Pokemon quiz |


## Data source

- Pokémon data: [PokéAPI](https://pokeapi.co/)
- Artwork: [PokeAPI/sprites](https://github.com/PokeAPI/sprites) on GitHub

An internet connection is needed to load the data and images.

## Built with

React, React Router, Tailwind CSS and Vite.

## Author

Muhammad Sofiyuddin, Coding.bn 4
