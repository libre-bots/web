# Libre Bots web

The website and the dashboard of Libre Bots, in one pnpm workspace:

- `site/`: the website at `librebots.org`, built with Astro. It holds the home page, a page per bot and the
  documentation, which Starlight serves under `/docs`. English is at the root and German under `/de/`; a page without
  a German version shows the English one with a notice. Pages are prerendered, except the roadmap and the German 404 page, which are rendered on each request; the Node adapter serves both.
  The docs pages are MDX files in `site/src/content/docs/docs/`, the German ones at the same paths under
  `site/src/content/docs/de/docs/`, split into topics (Getting started, one per bot, Self-hosting, Reference) in
  `site/src/lib/docs/topics.ts`, which gives each topic its sidebar and the docs bar its tabs. A bot's pages, commands
  and settings are listed once per language in its module in `site/src/lib/docs/`, such as `starboard.ts`, which its
  sidebar, its reference tables and their links read.
- `dashboard/`: the dashboard, a SvelteKit app served by the Node adapter.
- `ui/`: the Svelte components and the brand colours both use, as Tailwind theme tokens in `ui/src/theme.css`.

## The roadmap

The roadmap page at `/roadmap` shows `roadmap/roadmap.yaml`. The live site reads that file from `main` on GitHub
and keeps it for five minutes, so a commit to `main` shows within minutes and needs no release; GitHub's own cache can
add a few more. If the file can't be fetched or isn't valid, the site keeps the last good copy, or the copy built into
the image. In development the page reads the local file.

Each feature has these fields, all required:

```yaml
features:
  - id: sta-001 # stable and unique: lower-case words joined by hyphens
    bot: starboard # a bot's slug, or every for what all bots share
    group: Core board # features of one bot with the same group are listed together
    name: Star emoji reaction posts message to board
    description: Messages that gather enough reactions with the star emoji are copied into a board channel.
    status: done # done, building or planned
```

To change a status, edit the `status` of that feature and commit to `main`. `make test` checks the file against the
schema in `site/src/lib/roadmap/schema.ts`; an invalid file on `main` is ignored by the live site, not shown.

## The privacy policy and the terms

The privacy policy at `/privacy` and the terms of service at `/terms` are Markdown files in
`site/src/content/legal/`, one per document and language: `en/privacy.md`, `en/terms.md`, `de/privacy.md` and
`de/terms.md`. To change a document, edit it in both languages and set `updated` in both frontmatters to the day of the
change; the page shows that date as "Last updated".
`make test` checks that every file has a `title`, a `description` and an `updated` date, and that each German file is no older than its English one and has as many `##` sections.

If a German file is missing, `/de/privacy` or `/de/terms` shows the English text with the "not translated" notice.

The "Access logs" item under "This website" in `en/privacy.md`, „Zugriffslogs“ in `de/privacy.md`, has a note above
its list, which the page does not show; change it in both files if the reverse proxy starts logging IP addresses. The
official bots set `PRIVACY_POLICY_URL` to `https://librebots.org/privacy`, which `/info` and `/privacy` link to.

## The API reference

The Reference topic of the docs is generated from code: the kit's pages from the released `librebots-kit` package,
the hub's from the `.proto` files of its release tag. `reference/versions.toml` pins both versions. `make reference`
reads them with Griffe and `protoc` and writes `site/src/lib/reference/kit.json` and `hub.json`, which are committed;
the site's build only reads them. To move to a new release, change the version in `reference/versions.toml`, run
`make reference` and commit both. CI runs `make reference` and fails when the committed files differ.

## Link previews

Every page has Open Graph tags and, for Discord, a component embed in its own language; both come from
`site/src/lib/previews/`. Their images are committed PNGs in `site/public/og/`: a 1200×630 card for the home page, the
roadmap, the docs and each bot, and square icons of the robot and each mascot for Discord's thumbnail. `make og` draws
them from `ui/src/bots.ts`; run it and commit the images after adding a bot or changing a bot's name, colour or mascot.
`make test` fails while an image is missing.

## Releases

Every pull request except Renovate's and the release pull requests adds a changelog fragment to `changes/`, as the
[contributing guide](https://github.com/libre-bots/.github/blob/main/CONTRIBUTING.md#changelog-fragments) describes;
CI fails without one. A maintainer runs `release` in the Actions tab on `main` and chooses `patch`, `minor` or
`major`, optionally as a release candidate. The run opens a release pull request that turns the fragments into a
section of `CHANGELOG.md`. Merging it publishes the images `ghcr.io/libre-bots/website` and
`ghcr.io/libre-bots/dashboard` and the GitHub release, and announces the release on Discord unless it is a release
candidate. Both images print their version with `docker run <image> version`.

## Development

You need [mise](https://mise.jdx.dev) and Docker.

```sh
mise install
pnpm install
```

- `pnpm dev` in `site/` serves the site on http://localhost:4321
- `pnpm dev` in `dashboard/` serves the dashboard on http://localhost:5173
- `make lint`: Prettier, ESLint, `astro check`, `svelte-check`, ruff for `reference/` and actionlint
- `make test`: the Vitest tests of every package
- `make build`: builds the site into `site/dist` and the dashboard into `dashboard/build`
- `make links`: builds, serves the built site and fails on any internal link that does not resolve, apart from
  the pages not built yet that `site/scripts/check-links.ts` names
- `make reference`: regenerates the API reference data from the pinned versions (needs `uv`, which mise installs)
- `make og`: redraws the link preview images in `site/public/og/`

Each app has an image, built from the repository root:

```sh
docker build --file site/Dockerfile --tag site .
docker build --file dashboard/Dockerfile --tag dashboard .
```

The site's image listens on port 4321, the dashboard's on port 3000.
