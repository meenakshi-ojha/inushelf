# InuShelf

A mock anime streaming site, built as a learning project. Not affiliated with Muse Asia:
episodes play from Muse Asia's official YouTube channel in YouTube's embedded player.
Availability varies by country (the catalogue was checked for India).

## Stack
- Web: React, TypeScript, TanStack Start (SSR) and Query, Zustand, MUI with light and dark tokens
- API: Django, Django REST Framework, drf-spectacular
- Contract: TypeScript types generated from the OpenAPI schema

## Run it
Needs Node 24+ and [uv](https://docs.astral.sh/uv/).

    npm install
    cd apps/api && uv run python manage.py migrate && uv run python manage.py seed && cd ../..
    npm run dev:api   # http://localhost:8000
    npm run dev:web   # http://localhost:3000, in a second terminal

`npm run check` runs types, lint and tests. `npm run contract` regenerates the API types.
