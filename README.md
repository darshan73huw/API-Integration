# Savor — recipe discovery

A responsive recipe finder built with React and Vite. It fetches recipes from the free [DummyJSON Recipes API](https://dummyjson.com/docs/recipes), with API-backed search and filters for meal type. Open a recipe to see its ingredients and instructions, or save favorites to your recipe box.

## Run locally

```sh
npm install
npm run dev
```

No API key is required. The app uses `GET https://dummyjson.com/recipes?limit=50` to load recipes and `GET https://dummyjson.com/recipes/search?q=...` for search.
