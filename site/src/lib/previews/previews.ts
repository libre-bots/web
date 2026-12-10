import { BOT_TEXT, ORG, findBot, inviteUrl, type BotSlug, type Locale } from "@librebots/ui/bots";
import { HOME_COPY } from "../../components/home/copy";
import { BOARD_BOTS, total, type Tally } from "../../components/roadmap/board";
import { ROADMAP_COPY } from "../../components/roadmap/copy";
import { GITHUB_URL, LINK_LABELS, botRepository, languageLinks, sitePaths } from "../../config";
import type { LegalDocument } from "../legal/schema";
import { PREVIEW_COPY } from "./copy";

/** What a page shows when its link is shared, by the kind of page. */
export type Preview =
  | { kind: "home" }
  | { kind: "bot"; bot: BotSlug }
  | { kind: "roadmap"; counts: readonly Tally[] }
  | {
      kind: "docs";
      title: string;
      description: string | undefined;
      bot: BotSlug | undefined;
    }
  | { kind: "legal"; document: LegalDocument; title: string; description: string; updated: string }
  | { kind: "not-found" };

/** A tag for the page's `<head>`, in the shape of Starlight's head entries. */
export interface HeadTag {
  tag: "meta" | "script";
  attrs: Record<string, string>;
  content?: string;
}

/** Discord's component types. */
export const COMPONENT = {
  actionRow: 1,
  button: 2,
  section: 9,
  text: 10,
  thumbnail: 11,
  separator: 14,
  container: 17,
} as const;

const LINK_BUTTON = 5;

interface Text {
  type: typeof COMPONENT.text;
  content: string;
}

interface LinkButton {
  type: typeof COMPONENT.button;
  style: typeof LINK_BUTTON;
  label: string;
  url: string;
}

type Component =
  | Text
  | {
      type: typeof COMPONENT.section;
      components: Text[];
      accessory: { type: typeof COMPONENT.thumbnail; media: { url: string }; description: string };
    }
  | { type: typeof COMPONENT.actionRow; components: LinkButton[] }
  | { type: typeof COMPONENT.separator; divider: boolean; spacing: 1 | 2 };

/** The document of a Discord component embed: one Container with link buttons only. */
export interface ComponentEmbed {
  component: { type: typeof COMPONENT.container; accent_color: number; components: Component[] };
}

export const CARD = { width: 1200, height: 630 };

const OG_LOCALES: Record<Locale, string> = { en: "en_GB", de: "de_DE" };
const PROGRESS_WIDTH = 12;

interface Look {
  card: string;
  alt: string;
  icon: string;
  iconAlt: string;
  accent: string;
}

/** The page's images from `make og` and its colour: a card for Open Graph, a square for Discord's thumbnail. */
export function previewLook(preview: Preview, locale: Locale): Look {
  const alt = PREVIEW_COPY[locale].alt;
  const robot = { icon: "/og/icons/libre-bots.png", iconAlt: alt.robot, accent: ORG.colour };
  const mascot = (slug: BotSlug) => {
    const bot = findBot(slug);
    return { icon: `/og/icons/${slug}.png`, iconAlt: alt.mascot(bot.name), accent: bot.colour };
  };
  switch (preview.kind) {
    case "bot":
      return { card: `/og/${preview.bot}.png`, alt: alt.bot(findBot(preview.bot).name), ...mascot(preview.bot) };
    case "roadmap":
      return { card: "/og/roadmap.png", alt: alt.roadmap, ...robot };
    case "docs":
      return { card: "/og/docs.png", alt: alt.docs, ...(preview.bot ? mascot(preview.bot) : robot) };
    default:
      return { card: "/og/home.png", alt: alt.home, ...robot };
  }
}

/** The tags that describe a page to link previews: Open Graph, Twitter, theme-color and Discord's component embed. */
export function previewHead(preview: Preview, locale: Locale, url: URL, description: string | undefined): HeadTag[] {
  const look = previewLook(preview, locale);
  const embed = componentEmbed(preview, locale, url);
  const meta = (key: "property" | "name", name: string, content: string): HeadTag => ({
    tag: "meta",
    attrs: { [key]: name, content },
  });
  return [
    meta("property", "og:site_name", ORG.name),
    meta("property", "og:type", preview.kind === "docs" ? "article" : "website"),
    meta("property", "og:title", previewTitle(preview, locale)),
    ...(description ? [meta("property", "og:description", description)] : []),
    ...(preview.kind === "not-found" ? [] : [meta("property", "og:url", url.href)]),
    meta("property", "og:locale", OG_LOCALES[locale]),
    ...Object.entries(OG_LOCALES)
      .filter(([other]) => other !== locale)
      .map(([, other]) => meta("property", "og:locale:alternate", other)),
    meta("property", "og:image", new URL(look.card, url).href),
    meta("property", "og:image:width", String(CARD.width)),
    meta("property", "og:image:height", String(CARD.height)),
    meta("property", "og:image:type", "image/png"),
    meta("property", "og:image:alt", look.alt),
    meta("name", "twitter:card", "summary_large_image"),
    meta("name", "theme-color", look.accent),
    ...(embed
      ? [
          {
            tag: "script" as const,
            attrs: { id: "discord:component-embed", type: "application/json" },
            content: embedJson(embed),
          },
        ]
      : []),
  ];
}

function previewTitle(preview: Preview, locale: Locale): string {
  switch (preview.kind) {
    case "home":
      return ORG.name;
    case "bot":
      return findBot(preview.bot).name;
    case "roadmap":
      return ROADMAP_COPY[locale].hero.heading;
    case "docs":
      return preview.bot ? `${findBot(preview.bot).name}: ${preview.title}` : preview.title;
    case "legal":
      return preview.title;
    case "not-found":
      return "404";
  }
}

interface EmbedWindow {
  path: string;
  heading: string;
  text: string;
  more?: string;
  links: [label: string, href: string | undefined][];
  status?: string;
}

function embedWindow(preview: Preview, locale: Locale, url: URL): EmbedWindow | undefined {
  const paths = sitePaths(locale);
  const labels = LINK_LABELS[locale];
  const copy = PREVIEW_COPY[locale];
  switch (preview.kind) {
    case "home":
      return {
        path: HOME_COPY[locale].desktop.about.title,
        heading: ORG.name,
        text: copy.home,
        links: [
          [labels.docs, paths.docs],
          [labels.roadmap, paths.roadmap],
          [copy.discord, paths.discord],
          [labels.github, GITHUB_URL],
        ],
      };
    case "bot": {
      const bot = findBot(preview.bot);
      return {
        path: `~/bots/${bot.slug}`,
        heading: bot.name,
        text: BOT_TEXT[locale][bot.slug].tagline,
        links: [
          [copy.addToDiscord, inviteUrl(bot)],
          [labels.docs, paths.botDocs[bot.slug] ?? paths.docs],
          [labels.roadmap, paths.roadmap],
          [labels.github, botRepository(bot.slug)],
        ],
      };
    }
    case "roadmap": {
      const roadmap = ROADMAP_COPY[locale];
      const all = preview.counts.reduce(
        (sum, count) => ({
          done: sum.done + count.done,
          building: sum.building + count.building,
          planned: sum.planned + count.planned,
        }),
        { done: 0, building: 0, planned: 0 },
      );
      return {
        path: "roadmap.yaml",
        heading: roadmap.hero.heading,
        text: roadmap.page.description,
        more: BOARD_BOTS[locale]
          .map((bot, i) => {
            const count = preview.counts[i] ?? { done: 0, building: 0, planned: 0 };
            return `\`${progressBar(count)}\` ${plain(bot.name)} · ${count.done}/${total(count)}`;
          })
          .join("\n"),
        links: [
          [labels.docs, paths.docs],
          [copy.discord, paths.discord],
          [labels.github, GITHUB_URL],
        ],
        status: `\`█\` ${all.done} ${roadmap.statuses.done} · \`▒\` ${all.building} ${roadmap.statuses.building} · \`░\` ${all.planned} ${roadmap.statuses.planned}`,
      };
    }
    case "docs":
      return {
        path: `~${languageLinks(url.pathname).en}`,
        heading: preview.title,
        text: preview.description ?? "",
        links: [
          [labels.docs, paths.docs],
          [copy.discord, paths.discord],
          [labels.github, GITHUB_URL],
        ],
      };
    case "legal": {
      const other = preview.document === "privacy" ? "terms" : "privacy";
      return {
        path: `${preview.document}.md`,
        heading: preview.title,
        text: preview.description,
        links: [
          [labels[other], paths[other]],
          [copy.discord, paths.discord],
        ],
        status: preview.updated,
      };
    }
    case "not-found":
      return undefined;
  }
}

/** The Discord component embed of a page, in the page's language; `undefined` for pages without one. */
export function componentEmbed(preview: Preview, locale: Locale, url: URL): ComponentEmbed | undefined {
  const frame = embedWindow(preview, locale, url);
  if (!frame) return undefined;
  const look = previewLook(preview, locale);
  const text = (content: string): Text => ({ type: COMPONENT.text, content });
  const buttons = frame.links.flatMap(([label, href]): LinkButton[] =>
    href ? [{ type: COMPONENT.button, style: LINK_BUTTON, label, url: new URL(href, url).href }] : [],
  );
  return {
    component: {
      type: COMPONENT.container,
      accent_color: Number.parseInt(look.accent.slice(1), 16),
      components: [
        {
          type: COMPONENT.section,
          components: [
            text(`-# ${plain(frame.path)}\n# ${plain(frame.heading)}${frame.text && `\n${plain(frame.text)}`}`),
          ],
          accessory: {
            type: COMPONENT.thumbnail,
            media: { url: new URL(look.icon, url).href },
            description: look.iconAlt,
          },
        },
        ...(frame.more ? [text(frame.more)] : []),
        { type: COMPONENT.actionRow, components: buttons },
        ...(frame.status
          ? [{ type: COMPONENT.separator, divider: true, spacing: 1 } as const, text(`-# ${frame.status}`)]
          : []),
      ],
    },
  };
}

/** `embed` as the page carries it: JSON with `<` escaped, so no text can end the script early. */
export function embedJson(embed: ComponentEmbed): string {
  return JSON.stringify(embed).replaceAll("<", "\\u003c");
}

/** A text progress bar: `█` done, `▒` building, `░` planned, like the roadmap's bars. */
export function progressBar({ done, building, planned }: Tally): string {
  const all = done + building + planned || 1;
  const solid = Math.round((done / all) * PROGRESS_WIDTH);
  const started = Math.round(((done + building) / all) * PROGRESS_WIDTH);
  return "█".repeat(solid) + "▒".repeat(started - solid) + "░".repeat(PROGRESS_WIDTH - started);
}

function plain(text: string): string {
  return text.replace(/[\\*_`|[\]<>]|~~/g, "\\$&");
}
