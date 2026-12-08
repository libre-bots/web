import type { FooterLink } from "@librebots/ui";
import type { BotSlug } from "@librebots/ui/bots";

export const GITHUB_URL = "https://github.com/libre-bots";

/** The roadmap's data on `main`, read by the live site so a status change needs no release. */
export const ROADMAP_URL = "https://raw.githubusercontent.com/libre-bots/web/main/roadmap/roadmap.yaml";

export const DISCORD_URL = "https://discord.librebots.org/";

// Placeholder until the public bot application exists.
export const ADD_TO_DISCORD_URL = "#";

export const SERVER_COUNT_PLACEHOLDER = "[N]";

export function botRepository(slug: BotSlug): string {
  return `${GITHUB_URL}/${slug}`;
}

export interface Paths {
  home: string;
  roadmap: string;
  docs: string;
  gettingStarted: string;
  selfHosting: string;
  kit: string;
  privacy: string;
  terms: string;
  discord: string;
  github: string;
  bots: Record<BotSlug, string>;
  botDocs: Partial<Record<BotSlug, string>>;
}

/** The links of the site, under `/de/` for German pages. */
export function sitePaths(locale: string | undefined): Paths {
  const prefix = localePrefix(locale);
  return {
    home: `${prefix}/`,
    roadmap: `${prefix}/roadmap`,
    docs: `${prefix}/docs/`,
    gettingStarted: `${prefix}/docs/getting-started/`,
    selfHosting: `${prefix}/docs/self-hosting/`,
    kit: `${prefix}/docs/reference/kit/`,
    privacy: `${prefix}/privacy`,
    terms: `${prefix}/terms`,
    discord: DISCORD_URL,
    github: GITHUB_URL,
    bots: {
      starboard: `${prefix}/starboard`,
      tickets: `${prefix}/tickets`,
      moderation: `${prefix}/moderation`,
      welcome: `${prefix}/welcome`,
      giveaways: `${prefix}/giveaways`,
      community: `${prefix}/community`,
      tools: `${prefix}/tools`,
    },
    botDocs: { starboard: `${prefix}/docs/starboard/` },
  };
}

/** The links in the footer of every page outside the docs. */
export function footerLinks(paths: Paths): FooterLink[] {
  return [
    { label: "Bots", href: `${paths.home}#store` },
    { label: "Roadmap", href: paths.roadmap },
    { label: "Docs", href: paths.docs },
    { label: "Self-hosting guide", href: paths.selfHosting },
    { label: "Discord", href: paths.discord },
    { label: "GitHub", href: paths.github },
    { label: "Privacy", href: paths.privacy },
    { label: "Terms", href: paths.terms },
  ];
}

/** The link under `/de/` on German pages when it points into this site; links elsewhere stay as they are. */
export function localHref(href: string, locale: string | undefined): string {
  return href.startsWith("/") ? `${localePrefix(locale)}${href}` : href;
}

function localePrefix(locale: string | undefined): string {
  return locale === "de" ? "/de" : "";
}
