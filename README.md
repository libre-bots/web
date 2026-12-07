# Libre Bots web

The website and the dashboard of Libre Bots, in one pnpm workspace:

- `site/`: the website at `librebots.org`, built with Astro. It holds the home page, a page per bot and the
  documentation, which Starlight serves under `/docs`. English is at the root and German under `/de/`; a page without
  a German version shows the English one with a notice. Pages are prerendered and served by the Node adapter.
- `dashboard/`: the dashboard, a SvelteKit app served by the Node adapter.
- `ui/`: the Svelte components and the brand colours both use, as Tailwind theme tokens in `ui/src/theme.css`.

## Development

You need [mise](https://mise.jdx.dev) and Docker.

```sh
mise install
pnpm install
```

- `pnpm dev` in `site/` serves the site on http://localhost:4321
- `pnpm dev` in `dashboard/` serves the dashboard on http://localhost:5173
- `make lint`: Prettier, ESLint, `astro check`, `svelte-check` and actionlint
- `make test`: the Vitest tests of every package
- `make build`: builds the site into `site/dist` and the dashboard into `dashboard/build`

Each app has an image, built from the repository root:

```sh
docker build --file site/Dockerfile --tag site .
docker build --file dashboard/Dockerfile --tag dashboard .
```

The site's image listens on port 4321, the dashboard's on port 3000.
