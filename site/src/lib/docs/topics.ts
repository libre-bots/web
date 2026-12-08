import type { TopicTab } from "@librebots/ui";
import { BOTS, findBot, type BotSlug } from "@librebots/ui/bots";
import { sitePaths } from "../../config";
import { referenceSidebar } from "../reference/pages";
import { GETTING_STARTED_PAGES, botDocsPage, docsSlug, type BotDocs, type DocsPage } from "./bot-docs";
import { STARBOARD_DOCS } from "./starboard";

export type DocsTab = "getting-started" | "bots" | "self-hosting" | "reference";

/** The tab a docs page belongs to and, under Bots, whose docs it is. */
export interface DocsTopic {
  tab: DocsTab;
  bot?: BotSlug;
}

const BOT_DOCS: readonly BotDocs[] = [STARBOARD_DOCS];
const FOLDER_TABS = ["getting-started", "self-hosting", "reference"] as const satisfies readonly DocsTab[];

/** The topic of the page at `pathname`, from its folder below `/docs/` or `/de/docs/`. */
export function docsTopic(pathname: string): DocsTopic | undefined {
  const folder = /^(?:\/de)?\/docs\/([^/]+)/.exec(pathname)?.[1];
  if (folder === undefined) return undefined;
  const docs = BOT_DOCS.find(({ bot }) => bot === folder);
  if (docs) return { tab: "bots", bot: docs.bot };
  const tab = FOLDER_TABS.find((candidate) => candidate === folder);
  return tab && { tab };
}

/** The docs bar's tabs for the page at `pathname`, with links in the page's locale. */
export function docsTabs(pathname: string, locale: string | undefined): TopicTab[] {
  const paths = sitePaths(locale);
  const topic = docsTopic(pathname);
  return [
    { label: "Getting started", href: paths.gettingStarted, current: topic?.tab === "getting-started" },
    {
      label: topic?.bot ? findBot(topic.bot).name : "Bots",
      current: topic?.tab === "bots",
      bots: BOTS.map((bot) => ({
        bot,
        href: paths.botDocs[bot.slug] ?? paths.roadmap,
        current: bot.slug === topic?.bot,
      })),
    },
    { label: "Self-hosting", href: paths.selfHosting, current: topic?.tab === "self-hosting" },
    { label: "Reference", href: paths.kit, current: topic?.tab === "reference" },
  ];
}

const item = (page: DocsPage) => ({ label: page.title, slug: docsSlug(page) });

function botTopicItems(docs: BotDocs) {
  const page = (name: string) => botDocsPage(docs, name);
  return [
    item(page("overview")),
    { label: "Guides", items: docs.guides.map((guide) => item(page(guide))) },
    { label: "Reference", items: [item(page("commands")), item(page("settings"))] },
    item(page("troubleshooting")),
  ];
}

const defaultPaths = sitePaths(undefined);

/** Each topic's sidebar, as `starlight-sidebar-topics` takes it, with the topic `docsTopic` gives its pages. */
export const SIDEBAR_TOPICS = [
  {
    topic: { tab: "getting-started" } satisfies DocsTopic,
    label: "Getting started",
    link: defaultPaths.gettingStarted,
    items: Object.values(GETTING_STARTED_PAGES).map((page) => item(page)),
  },
  ...BOT_DOCS.map((docs) => ({
    topic: { tab: "bots", bot: docs.bot } satisfies DocsTopic,
    label: findBot(docs.bot).name,
    link: `${defaultPaths.docs}${botDocsPage(docs, "overview").path}`,
    items: botTopicItems(docs),
  })),
  {
    topic: { tab: "self-hosting" } satisfies DocsTopic,
    label: "Self-hosting",
    link: defaultPaths.selfHosting,
    items: [
      { label: "Guide", slug: "docs/self-hosting" },
      { label: "Configuration", slug: "docs/self-hosting/configuration" },
      { label: "Updating", slug: "docs/self-hosting/updating" },
      { label: "Several machines", slug: "docs/self-hosting/several-machines" },
    ],
  },
  {
    topic: { tab: "reference" } satisfies DocsTopic,
    label: "Reference",
    link: defaultPaths.kit,
    items: referenceSidebar(),
  },
];
