import { readFileSync } from "node:fs";
import { BOTS, type Locale } from "@librebots/ui/bots";
import { describe, expect, it } from "vitest";
import starting from "../../../../roadmap/roadmap.yaml?raw";
import { countsByBot } from "../../components/roadmap/board";
import { parseRoadmap } from "../roadmap/schema";
import {
  CARD,
  COMPONENT,
  componentEmbed,
  embedJson,
  previewHead,
  previewLook,
  progressBar,
  type Preview,
} from "./previews";

const SITE = "https://librebots.org";
const LOCALES: Locale[] = ["en", "de"];
const PAGES: [name: string, preview: Preview, path: string][] = [
  ["home", { kind: "home" }, "/"],
  ...BOTS.map((bot): [string, Preview, string] => [bot.slug, { kind: "bot", bot: bot.slug }, `/${bot.slug}`]),
  ["roadmap", { kind: "roadmap", counts: countsByBot(parseRoadmap(starting)) }, "/roadmap"],
  [
    "a big roadmap",
    {
      kind: "roadmap",
      counts: countsByBot(parseRoadmap(starting)).map(() => ({ done: 999, building: 999, planned: 999 })),
    },
    "/roadmap",
  ],
  [
    "a bot's docs",
    {
      kind: "docs",
      title: "Edits and deletions",
      description: "How LibreStarboard posts follow edits and deletions, and which reactions the bot adds to them.",
      bot: "starboard",
    },
    "/docs/starboard/edits-and-deletions/",
  ],
  [
    "the reference",
    { kind: "docs", title: "librebots_kit.config", description: undefined, bot: undefined },
    "/docs/reference/kit/librebots_kit/config/",
  ],
  [
    "privacy",
    {
      kind: "legal",
      document: "privacy",
      title: "Privacy policy",
      description:
        "What the official Libre Bots and this website store about you, why, for how long, and how to see or delete it.",
      updated: "Last updated 8 December 2026",
    },
    "/privacy",
  ],
  [
    "terms",
    {
      kind: "legal",
      document: "terms",
      title: "Nutzungsbedingungen",
      description:
        "Die Bedingungen für die offiziellen Libre Bots und diese Website. Kostenlose Bots, von Freiwilligen betrieben.",
      updated: "Zuletzt geändert 8. Dezember 2026",
    },
    "/terms",
  ],
];
const CASES = LOCALES.flatMap((locale) =>
  PAGES.map(([name, preview, path]) => ({
    name,
    preview,
    locale,
    url: new URL(locale === "de" ? `/de${path}` : path, SITE),
  })),
);

// The keys Discord allows on each component type, as the component embed docs list them.
const KEYS: Record<number, string[]> = {
  [COMPONENT.actionRow]: ["type", "id", "components"],
  [COMPONENT.button]: ["type", "id", "url", "style", "label", "emoji", "disabled"],
  [COMPONENT.section]: ["type", "id", "components", "accessory"],
  [COMPONENT.text]: ["type", "id", "content"],
  [COMPONENT.thumbnail]: ["type", "id", "media", "description", "spoiler"],
  12: ["type", "id", "items"],
  [COMPONENT.separator]: ["type", "id", "divider", "spacing"],
  [COMPONENT.container]: ["type", "id", "accent_color", "spoiler", "components"],
};

type Node = Record<string, unknown> & { type: number };

function children(node: Node): Node[] {
  const nested = Array.isArray(node["components"]) ? (node["components"] as Node[]) : [];
  return node["accessory"] ? [...nested, node["accessory"] as Node] : nested;
}

function everyComponent(node: Node): Node[] {
  return [node, ...children(node).flatMap(everyComponent)];
}

function mediaUrls(node: Node): string[] {
  const media = node["media"] as { url: string } | undefined;
  const items = (node["items"] as { media: { url: string } }[] | undefined) ?? [];
  return [...(media ? [media.url] : []), ...items.map((item) => item.media.url)];
}

function expectHttps(url: string) {
  expect(new URL(url).protocol).toBe("https:");
  expect(url.length).toBeLessThanOrEqual(2048);
}

function pngSize(path: string) {
  const file = readFileSync(new URL(`../../../public${path}`, import.meta.url));
  expect(file.subarray(1, 4).toString()).toBe("PNG");
  return { width: file.readUInt32BE(16), height: file.readUInt32BE(20), bytes: file.length };
}

describe("the Discord component embed", () => {
  it.each(CASES)("of $name in $locale is valid and small", ({ preview, locale, url }) => {
    const embed = componentEmbed(preview, locale, url);
    if (!embed) throw new Error("no embed");
    const json = embedJson(embed);
    const document = JSON.parse(json) as { component: Node };

    expect(document).toEqual(embed);
    expect(Object.keys(document)).toEqual(["component"]);
    expect(new TextEncoder().encode(json).length).toBeLessThanOrEqual(3000);
    expect(json).not.toContain("<");

    const container = document.component;
    const components = everyComponent(container);
    expect(container.type).toBe(COMPONENT.container);
    expect(components.filter(({ type }) => type === COMPONENT.container)).toHaveLength(1);
    expect(components.length).toBeLessThanOrEqual(40);
    expect(
      components.flatMap((node) => (node.type === 12 ? (node["items"] as unknown[]) : [])).length,
    ).toBeLessThanOrEqual(10);
    for (const node of components) {
      expect(KEYS[node.type], `type ${node.type}`).toBeDefined();
      expect(
        Object.keys(node).every((key) => KEYS[node.type]?.includes(key)),
        JSON.stringify(node),
      ).toBe(true);
      mediaUrls(node).forEach(expectHttps);
    }
    for (const button of components.filter(({ type }) => type === COMPONENT.button)) {
      expect(button["style"]).toBe(5);
      expect(button["label"]).toBeTruthy();
      expectHttps(String(button["url"]));
    }
    for (const row of components.filter(({ type }) => type === COMPONENT.actionRow)) {
      expect(children(row).length).toBeGreaterThan(0);
      expect(children(row).length).toBeLessThanOrEqual(5);
    }
  });

  it("is in the page's language", () => {
    const [en, de] = LOCALES.map((locale) => JSON.stringify(componentEmbed({ kind: "home" }, locale, new URL(SITE))));
    expect(en).toContain('"label":"Docs"');
    expect(de).toContain('"label":"Doku"');
    expect(de).toContain("/de/docs/");
  });

  it("adds no Add to Discord button while a bot has no application", () => {
    const embed = JSON.stringify(componentEmbed({ kind: "bot", bot: "starboard" }, "en", new URL("/starboard", SITE)));
    expect(embed).not.toContain("Add to Discord");
    expect(embed).toContain("https://github.com/libre-bots/starboard");
  });

  it("is missing on the 404 page", () => {
    expect(componentEmbed({ kind: "not-found" }, "en", new URL("/404", SITE))).toBeUndefined();
  });
});

describe("progressBar", () => {
  it.each([
    [{ done: 0, building: 0, planned: 0 }, "░░░░░░░░░░░░"],
    [{ done: 6, building: 0, planned: 6 }, "██████░░░░░░"],
    [{ done: 3, building: 3, planned: 6 }, "███▒▒▒░░░░░░"],
    [{ done: 12, building: 0, planned: 0 }, "████████████"],
  ])("draws %o as %s", (tally, bar) => {
    expect(progressBar(tally)).toBe(bar);
  });
});

describe("the preview tags", () => {
  const single = [
    "og:site_name",
    "og:type",
    "og:title",
    "og:locale",
    "og:image",
    "og:image:alt",
    "twitter:card",
    "theme-color",
  ];

  it.each(CASES)("of $name in $locale name each thing once", ({ preview, locale, url }) => {
    const tags = previewHead(preview, locale, url, "A page.");
    const names = tags.map(({ attrs }) => attrs["property"] ?? attrs["name"] ?? attrs["id"]);
    const content = (name: string) =>
      tags.find(({ attrs }) => (attrs["property"] ?? attrs["name"]) === name)?.attrs["content"];

    for (const name of single)
      expect(
        names.filter((found) => found === name),
        name,
      ).toHaveLength(1);
    expect(names.indexOf("og:image:width")).toBe(names.indexOf("og:image") + 1);
    expect(content("og:url")).toBe(url.href);
    expect(content("og:locale")).toBe(locale === "de" ? "de_DE" : "en_GB");
    expect(content("og:locale:alternate")).toBe(locale === "de" ? "en_GB" : "de_DE");
    expect(content("theme-color")).toMatch(/^#[0-9a-f]{6}$/);
    expectHttps(content("og:image") ?? "");
    expect(names).toContain("discord:component-embed");
  });

  it("leave out the address and the embed on the 404 page", () => {
    const names = previewHead({ kind: "not-found" }, "en", new URL("/404", SITE), undefined).map(
      ({ attrs }) => attrs["property"] ?? attrs["name"] ?? attrs["id"],
    );
    expect(names).not.toContain("og:url");
    expect(names).not.toContain("og:description");
    expect(names).not.toContain("discord:component-embed");
  });
});

describe("the preview images", () => {
  it.each(CASES.filter(({ locale }) => locale === "en"))("of $name are in public/og", ({ preview }) => {
    const look = previewLook(preview, "en");
    const card = pngSize(look.card);
    expect([card.width, card.height]).toEqual([CARD.width, CARD.height]);
    expect(card.bytes).toBeLessThanOrEqual(300 * 1024);
    const icon = pngSize(look.icon);
    expect(icon.width).toBe(icon.height);
  });
});
