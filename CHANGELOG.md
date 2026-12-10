# Changelog

<!-- towncrier release notes start -->

## 0.1.0 (2026-12-10)

### Features

- Add the website in the look of a small desktop:
  - The home page with the bots, a day on a server, the app store and an installer
  - The LibreStarboard page with a simulator to try the board
  - The roadmap, read from `roadmap/roadmap.yaml` on `main` and cached for five minutes ([#1](https://github.com/libre-bots/web/pull/1))
- Add the docs:
  - Getting started and a page on every bot
  - Guides, commands, settings and troubleshooting for LibreStarboard
  - A self-hosting guide with a complete `compose.yaml`
  - A reference of the kit and the hub, generated from their releases by `make reference` ([#2](https://github.com/libre-bots/web/pull/2))
- Add the privacy policy and the terms of service, kept as Markdown in `site/src/content/legal/` ([#3](https://github.com/libre-bots/web/pull/3))
- Give every bot its own Add to Discord link, built from its `clientId` and permissions, and hide the button until a bot has one ([#4](https://github.com/libre-bots/web/pull/4))
- Add German under `/de/`:
  - Every page, the docs and the legal texts
  - An `EN · DE` switch in the menu bar and `hreflang` links
  - A German 404 page and German search in the docs ([#5](https://github.com/libre-bots/web/pull/5))
- Show the same 404 page in both languages, also under `/docs/` ([#6](https://github.com/libre-bots/web/pull/6))
- Add link previews for every page:
  - An Open Graph card with an image, in the page's language
  - On Discord, a component embed with the mascot and links, and live progress on the roadmap ([#7](https://github.com/libre-bots/web/pull/7))

### Bugfixes

- Keep the German command table readable on laptop widths instead of hyphenating every cell ([#6](https://github.com/libre-bots/web/pull/6))

No dependency updates.

---
