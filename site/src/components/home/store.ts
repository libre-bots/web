import { BOTS, findBot, type Bot, type BotSlug } from "@librebots/ui/bots";
import { BOT_CONTENT } from "./content";

export type StoreTab = "all" | "dev" | "plan";

export const STORE_TABS: readonly { tab: StoreTab; label: string }[] = [
  { tab: "all", label: "All" },
  { tab: "dev", label: "In development" },
  { tab: "plan", label: "Planned" },
];

const HAYSTACKS = new Map(
  BOTS.map((bot) => {
    const { para, keys, six, features } = BOT_CONTENT[bot.slug];
    return [bot.slug, [bot.name, bot.tagline, para, ...keys, ...six, ...features].join("\n").toLowerCase()];
  }),
);

export function normalise(query: string): string {
  return query.trim().toLowerCase();
}

export function matches(text: string, query: string): boolean {
  return query !== "" && text.toLowerCase().includes(query);
}

/** The bots the sidebar lists for a tab and a normalised search query. */
export function storeBots(tab: StoreTab, query: string): Bot[] {
  return BOTS.filter(
    (bot) =>
      (tab === "all" || (tab === "dev") === (bot.state === "in development")) &&
      (!query || (HAYSTACKS.get(bot.slug) ?? "").includes(query)),
  );
}

export function pickedBot(listed: Bot[], picked: BotSlug): Bot {
  return listed.find((bot) => bot.slug === picked) ?? listed[0] ?? findBot(picked);
}

/** The line under a bot's name in the sidebar: its state, or how a search found it. */
export function sidebarNote(bot: Bot, query: string): string {
  if (!query) return bot.state;
  const { six, features } = BOT_CONTENT[bot.slug];
  const found = [...six, ...features].filter((feature) => matches(feature, query)).length;
  if (found) return found === 1 ? "1 feature matches" : `${found} features match`;
  return matches(bot.name, query) ? "matches the name" : "matches the description";
}

export function alsoDoes(bot: Bot, query: string): string {
  return query
    ? BOT_CONTENT[bot.slug].features
        .filter((feature) => matches(feature, query))
        .slice(0, 3)
        .join(" · ")
    : "";
}
