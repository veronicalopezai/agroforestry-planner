# Agroforestry Farm Planner

A planning tool for designing climate-aware agroforestry plots.

- **Location & parcel mapping** — pick a site on the map and draw your parcel boundary
- **Environment data** — monthly temperature, rainfall, and sunshine hours pulled from the Open-Meteo API
- **Tree recommendations** — species suggestions from a Supabase-backed database, filtered to site conditions
- **Farm design** — lay out planting areas and preview the layout
- **Analytics** — review projected outcomes for the designed farm

## Stack

React · TypeScript · Vite · Tailwind CSS · shadcn/ui · TanStack Query · Supabase · Leaflet · Open-Meteo API

## Getting started

Requires Node.js (v18 or newer recommended).

```sh
# Install dependencies
npm install

# Copy the env template and fill in your Supabase values
cp .env.example .env.local
# then edit .env.local with your VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY

# Start the dev server
npm run dev
```

The dev server runs on port 8080 by default. Adjust in `vite.config.ts` if needed.

## Environment variables

| Variable                         | Description                                    |
| -------------------------------- | ---------------------------------------------- |
| `VITE_SUPABASE_URL`              | Your Supabase project URL                      |
| `VITE_SUPABASE_PUBLISHABLE_KEY`  | Supabase anon (publishable) key                |
| `VITE_SUPABASE_PROJECT_ID`       | Supabase project ID                            |

Keep environment variables in `.env.local` (gitignored). Never commit real credentials.

## Scripts

| Command           | What it does                   |
| ----------------- | ------------------------------ |
| `npm run dev`     | Start the Vite dev server      |
| `npm run build`   | Build for production           |
| `npm run preview` | Preview the production build   |
| `npm run lint`    | Run ESLint                     |

## License

All rights reserved. See `LICENSE` for details.
