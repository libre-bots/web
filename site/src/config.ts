import type { FooterLink, MenuLink } from "@librebots/ui";
import type { BotSlug, Locale } from "@librebots/ui/bots";

export const GITHUB_URL = "https://github.com/libre-bots";

/** The roadmap's data on `main`, read by the live site so a status change needs no release. */
export const ROADMAP_URL = "https://raw.githubusercontent.com/libre-bots/web/main/roadmap/roadmap.yaml";

export const DISCORD_URL = "https://discord.librebots.org/";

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
  /** The current page in every language, when the caller passed its pathname. */
  languages?: Record<Locale, string>;
}

/** The links of the site, under `/de/` for German pages. */
export function sitePaths(locale: string | undefined, pathname?: string): Paths {
  const prefix = localePrefix(locale);
  return {
    ...(pathname === undefined ? {} : { languages: languageLinks(pathname) }),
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

/** The page at `pathname` in every language: English without a prefix, German under `/de/`. */
export function languageLinks(pathname: string): Record<Locale, string> {
  const english = pathname.replace(/^\/de(?=\/|$)/, "").replace(/(.)\/$/, "$1") || "/";
  return { en: english, de: english === "/" ? "/de/" : `/de${english}` };
}

/** The site's locale for Astro's `currentLocale`: German under `/de/`, English everywhere else. */
export function siteLocale(locale: string | undefined): Locale {
  return locale === "de" ? "de" : "en";
}

const linkLabels = {
  bots: "Bots",
  roadmap: "Roadmap",
  docs: "Docs",
  selfHosting: "Self-hosting guide",
  discord: "Discord",
  github: "GitHub",
  privacy: "Privacy",
  terms: "Terms",
};

/** The names of the site's links, by locale. */
export const LINK_LABELS: Record<Locale, typeof linkLabels> = {
  en: linkLabels,
  de: {
    bots: "Bots",
    roadmap: "Roadmap",
    docs: "Doku",
    selfHosting: "Selbst hosten",
    discord: "Discord",
    github: "GitHub",
    privacy: "Datenschutz",
    terms: "Nutzungsbedingungen",
  },
};

/** The links in the menu bar; `current` marks the one the page belongs to. */
export function menuLinks(paths: Paths, locale: Locale, current?: "roadmap" | "docs"): MenuLink[] {
  const labels = LINK_LABELS[locale];
  return [
    { label: labels.roadmap, href: paths.roadmap, current: current === "roadmap" },
    { label: labels.docs, href: paths.docs, current: current === "docs" },
    { label: labels.discord, href: paths.discord },
    { label: labels.github, href: paths.github },
  ];
}

/** The links in the footer of every page outside the docs. */
export function footerLinks(paths: Paths, locale: Locale): FooterLink[] {
  const labels = LINK_LABELS[locale];
  return [
    { label: labels.bots, href: `${paths.home}#store` },
    { label: labels.roadmap, href: paths.roadmap },
    { label: labels.docs, href: paths.docs },
    { label: labels.selfHosting, href: paths.selfHosting },
    { label: labels.discord, href: paths.discord },
    { label: labels.github, href: paths.github },
    { label: labels.privacy, href: paths.privacy },
    { label: labels.terms, href: paths.terms },
  ];
}

/** The link under `/de/` on German pages when it points into this site; links elsewhere stay as they are. */
export function localHref(href: string, locale: string | undefined): string {
  return href.startsWith("/") ? `${localePrefix(locale)}${href}` : href;
}

function localePrefix(locale: string | undefined): string {
  return locale === "de" ? "/de" : "";
}
