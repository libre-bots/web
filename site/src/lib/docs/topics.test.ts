import { describe, expect, it } from "vitest";
import { SIDEBAR_TOPICS, docsTabs, docsTopic } from "./topics";

interface Entry {
  slug?: string;
  link?: string;
  items?: Entry[];
}

const pagePaths = (entries: Entry[]): string[] =>
  entries.flatMap((entry) => [
    ...(entry.slug === undefined ? [] : [`/${entry.slug}/`]),
    ...(entry.link === undefined ? [] : [entry.link]),
    ...pagePaths(entry.items ?? []),
  ]);

describe("docsTopic", () => {
  it.each([
    ["/docs/getting-started/", { tab: "getting-started" }],
    ["/docs/getting-started/every-bot/", { tab: "getting-started" }],
    ["/de/docs/getting-started/every-bot/", { tab: "getting-started" }],
    ["/docs/self-hosting/updating/", { tab: "self-hosting" }],
    ["/docs/reference/hub/starboard-v1/entry-service/", { tab: "reference" }],
    ["/docs/starboard/", { tab: "bots", bot: "starboard" }],
    ["/de/docs/starboard/counting/", { tab: "bots", bot: "starboard" }],
  ])("puts %s under %o", (path, topic) => {
    expect(docsTopic(path)).toEqual(topic);
  });

  it.each(["/docs/", "/de/docs/", "/starboard", "/docs/starboardx/", "/docs/tickets/", "/docs/general/", "/roadmap"])(
    "gives %s no topic",
    (path) => {
      expect(docsTopic(path)).toBeUndefined();
    },
  );

  it("puts every page of a topic's sidebar under that topic", () => {
    for (const { topic, link, items } of SIDEBAR_TOPICS) {
      for (const path of [link, ...pagePaths(items)]) expect(docsTopic(path), path).toEqual(topic);
    }
  });
});

describe("docsTabs", () => {
  it("marks the current tab and calls the bot tab Bots outside a bot's docs", () => {
    const tabs = docsTabs("/docs/self-hosting/updating/", undefined);

    expect(tabs.map(({ label }) => label)).toEqual(["Getting started", "Bots", "Self-hosting", "Reference"]);
    expect(tabs.filter(({ current }) => current).map(({ label }) => label)).toEqual(["Self-hosting"]);
  });

  it("names the bot whose docs are open and marks it in the menu", () => {
    const bots = docsTabs("/docs/starboard/counting/", undefined)[1];

    expect(bots).toMatchObject({ label: "LibreStarboard", current: true });
    expect(bots && "bots" in bots && bots.bots.filter(({ current }) => current).map(({ bot }) => bot.slug)).toEqual([
      "starboard",
    ]);
  });

  it("leads to a bot's docs or, while it is planned, to the roadmap, in the page's locale", () => {
    const bots = docsTabs("/de/docs/getting-started/", "de")[1];
    const hrefs = bots && "bots" in bots ? Object.fromEntries(bots.bots.map(({ bot, href }) => [bot.slug, href])) : {};

    expect(hrefs).toMatchObject({ starboard: "/de/docs/starboard/", tickets: "/de/roadmap", tools: "/de/roadmap" });
  });

  it("writes the tabs in German on German pages", () => {
    const labels = (path: string) => docsTabs(path, "de").map(({ label }) => label);

    expect(labels("/de/docs/self-hosting/")).toEqual(["Erste Schritte", "Bots", "Selbst hosten", "Referenz"]);
    expect(labels("/de/docs/starboard/")[1]).toBe("LibreStarboard");
  });

  it("marks no tab on the docs start page", () => {
    expect(docsTabs("/docs/", undefined).some(({ current }) => current)).toBe(false);
  });
});
