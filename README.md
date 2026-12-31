# InuShelf

A mock anime streaming site, built as a learning project. Not affiliated with Muse Asia:
episodes play from Muse Asia's official YouTube channel in YouTube's embedded player.
Availability varies by country (the catalogue was checked for India).

## Stack
- Web: React, TypeScript, TanStack Start (SSR) and Query, Zustand, MUI with light and dark tokens
- API: Django, Django REST Framework, drf-spectacular
- Contract: TypeScript types generated from the OpenAPI schema
- Monorepo: Bun workspaces and Turborepo
- Hosting: Vercel, with Neon Postgres

## Run it
Needs Node 24+, [Bun](https://bun.sh) and [uv](https://docs.astral.sh/uv/).

    bun install
    cd apps/api && uv run python manage.py migrate && uv run python manage.py seed && cd ../..
    bun run dev   # web on http://localhost:3000, API on http://localhost:8000

`bun run check` runs types, lint and tests. `bun run contract` regenerates the API types.
