import type { BotSlug, Locale } from "@librebots/ui/bots";

/** A docs page, by its path below `/docs/`, such as `starboard/counting/`. */
export interface DocsPage {
  title: string;
  path: string;
}

export interface CommandOption {
  name: string;
  takes: string;
  sets: string;
}

export interface BotCommand<Page extends string> {
  name: string;
  options: readonly CommandOption[];
  does: string;
  who: string;
  page: Page;
  section?: string;
}

export interface BotSetting<Page extends string> {
  name: string;
  command: string;
  option?: string;
  values: string;
  default?: string;
  changes: string;
  page: Page;
}

/** A line of a bot's "I want to …" list. */
export interface BotWish<Page extends string> {
  text: string;
  page: Page;
  section?: string;
}

/** A bot's docs: its pages, its task pages in order, and every command and setting with the page that explains it. */
export interface BotDocs<Page extends string = string> {
  bot: BotSlug;
  pages: Record<Page, DocsPage>;
  guides: readonly NoInfer<Page>[];
  commands: readonly BotCommand<NoInfer<Page>>[];
  settings: readonly BotSetting<NoInfer<Page>>[];
  wishes: readonly BotWish<NoInfer<Page>>[];
}

type GettingStartedPage = "quickstart" | "everyBot";

export const GETTING_STARTED_PAGES: Record<Locale, Record<GettingStartedPage, DocsPage>> = {
  en: {
    quickstart: { title: "Quickstart", path: "getting-started/" },
    everyBot: { title: "Every bot", path: "getting-started/every-bot/" },
  },
  de: {
    quickstart: { title: "Schnellstart", path: "getting-started/" },
    everyBot: { title: "Jeder Bot", path: "getting-started/every-bot/" },
  },
};

type SelfHostingPage = "guide" | "configuration" | "updating" | "severalMachines";

export const SELF_HOSTING_PAGES: Record<Locale, Record<SelfHostingPage, DocsPage>> = {
  en: {
    guide: { title: "Guide", path: "self-hosting/" },
    configuration: { title: "Configuration", path: "self-hosting/configuration/" },
    updating: { title: "Updating", path: "self-hosting/updating/" },
    severalMachines: { title: "Several machines", path: "self-hosting/several-machines/" },
  },
  de: {
    guide: { title: "Anleitung", path: "self-hosting/" },
    configuration: { title: "Konfiguration", path: "self-hosting/configuration/" },
    updating: { title: "Aktualisieren", path: "self-hosting/updating/" },
    severalMachines: { title: "Mehrere Rechner", path: "self-hosting/several-machines/" },
  },
};

export function defineBotDocs<const Page extends string>(docs: BotDocs<Page>): BotDocs<Page> {
  return docs;
}

/** The page's content slug, such as `docs/starboard/counting`, as Starlight's sidebar takes it. */
export function docsSlug(page: DocsPage): string {
  return `docs/${page.path}`.replace(/\/$/, "");
}

/** The page's URL below the locale's docs root, such as `/de/docs/`. */
export function docsHref(docsRoot: string, page: DocsPage, section?: string): string {
  return `${docsRoot}${page.path}${section ? `#${section}` : ""}`;
}

export function botDocsPage(docs: BotDocs, page: string): DocsPage {
  const found = docs.pages[page];
  if (found === undefined) throw new Error(`The ${docs.bot} docs have no page ${page}`);
  return found;
}
