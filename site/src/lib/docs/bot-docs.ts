import type { BotSlug } from "@librebots/ui/bots";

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

export const GETTING_STARTED_PAGES = {
  start: { title: "Overview", path: "getting-started/" },
  add: { title: "Add a bot", path: "getting-started/add-a-bot/" },
  permissions: { title: "Permissions", path: "getting-started/permissions/" },
  info: { title: "/info", path: "getting-started/info/" },
  privacy: { title: "/privacy", path: "getting-started/privacy/" },
  languages: { title: "Languages", path: "getting-started/languages/" },
} as const satisfies Record<string, DocsPage>;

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
