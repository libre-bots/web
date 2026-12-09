import type { TopicTab } from "@librebots/ui";
import { BOTS_BY_LOCALE, findBot, type BotSlug, type Locale } from "@librebots/ui/bots";
import { siteLocale, sitePaths } from "../../config";
import { referenceSidebar } from "../reference/pages";
import {
  GETTING_STARTED_PAGES,
  SELF_HOSTING_PAGES,
  botDocsPage,
  docsSlug,
  type BotDocs,
  type DocsPage,
} from "./bot-docs";
import { DOCS_COPY } from "./copy";
import { STARBOARD_DOCS } from "./starboard";

export type DocsTab = "getting-started" | "bots" | "self-hosting" | "reference";

/** The tab a docs page belongs to and, under Bots, whose docs it is. */
export interface DocsTopic {
  tab: DocsTab;
  bot?: BotSlug;
}

const BOT_DOCS: readonly Record<Locale, BotDocs>[] = [STARBOARD_DOCS];
const FOLDER_TABS = ["getting-started", "self-hosting", "reference"] as const satisfies readonly DocsTab[];

/** The topic of the page at `pathname`, from its folder below `/docs/` or `/de/docs/`. */
export function docsTopic(pathname: string): DocsTopic | undefined {
  const folder = /^(?:\/de)?\/docs\/([^/]+)/.exec(pathname)?.[1];
  if (folder === undefined) return undefined;
  const docs = BOT_DOCS.find(({ en }) => en.bot === folder);
  if (docs) return { tab: "bots", bot: docs.en.bot };
  const tab = FOLDER_TABS.find((candidate) => candidate === folder);
  return tab && { tab };
}

/** The docs bar's tabs for the page at `pathname`, with labels and links in the page's locale. */
export function docsTabs(pathname: string, locale: string | undefined): TopicTab[] {
  const language = siteLocale(locale);
  const labels = DOCS_COPY[language].topics;
  const paths = sitePaths(locale);
  const topic = docsTopic(pathname);
  return [
    { label: labels.gettingStarted, href: paths.gettingStarted, current: topic?.tab === "getting-started" },
    {
      label: topic?.bot ? findBot(topic.bot, language).name : labels.bots,
      current: topic?.tab === "bots",
      bots: BOTS_BY_LOCALE[language].map((bot) => ({
        bot,
        href: paths.botDocs[bot.slug] ?? paths.roadmap,
        current: bot.slug === topic?.bot,
      })),
    },
    { label: labels.selfHosting, href: paths.selfHosting, current: topic?.tab === "self-hosting" },
    { label: labels.reference, href: paths.kit, current: topic?.tab === "reference" },
  ];
}

const en = DOCS_COPY.en.topics;
const de = DOCS_COPY.de.topics;

const item = (pages: Record<Locale, DocsPage>) => ({
  label: pages.en.title,
  translations: { de: pages.de.title },
  slug: docsSlug(pages.en),
});

function botTopicItems(docs: Record<Locale, BotDocs>) {
  const page = (name: string) => item({ en: botDocsPage(docs.en, name), de: botDocsPage(docs.de, name) });
  return [
    page("overview"),
    { label: en.guides, translations: { de: de.guides }, items: docs.en.guides.map(page) },
    { label: en.reference, translations: { de: de.reference }, items: [page("commands"), page("settings")] },
    page("troubleshooting"),
  ];
}

const pageItems = <Name extends string>(pages: Record<Locale, Record<Name, DocsPage>>) =>
  (Object.keys(pages.en) as Name[]).map((name) => item({ en: pages.en[name], de: pages.de[name] }));

const defaultPaths = sitePaths(undefined);

/** Each topic's sidebar, as `starlight-sidebar-topics` takes it, with the topic `docsTopic` gives its pages. */
export const SIDEBAR_TOPICS = [
  {
    topic: { tab: "getting-started" } satisfies DocsTopic,
    label: { en: en.gettingStarted, de: de.gettingStarted },
    link: defaultPaths.gettingStarted,
    items: pageItems(GETTING_STARTED_PAGES),
  },
  ...BOT_DOCS.map((docs) => ({
    topic: { tab: "bots", bot: docs.en.bot } satisfies DocsTopic,
    label: findBot(docs.en.bot).name,
    link: `${defaultPaths.docs}${botDocsPage(docs.en, "overview").path}`,
    items: botTopicItems(docs),
  })),
  {
    topic: { tab: "self-hosting" } satisfies DocsTopic,
    label: { en: en.selfHosting, de: de.selfHosting },
    link: defaultPaths.selfHosting,
    items: pageItems(SELF_HOSTING_PAGES),
  },
  {
    topic: { tab: "reference" } satisfies DocsTopic,
    label: { en: en.reference, de: de.reference },
    link: defaultPaths.kit,
    items: referenceSidebar(),
  },
];
