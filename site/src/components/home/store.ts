import { BOTS_BY_LOCALE, BOT_STATES, findBot, type Bot, type BotSlug, type Locale } from "@librebots/ui/bots";
import { BOT_CONTENT } from "./content";
import { HOME_COPY } from "./copy";

export type StoreTab = "all" | "dev" | "plan";

export const STORE_TABS: readonly StoreTab[] = ["all", "dev", "plan"];

const haystacks = (locale: Locale) =>
  new Map(
    BOTS_BY_LOCALE[locale].map((bot) => {
      const { para, keys, six, features } = BOT_CONTENT[locale][bot.slug];
      return [bot.slug, [bot.name, bot.tagline, para, ...keys, ...six, ...features].join("\n").toLowerCase()];
    }),
  );

const HAYSTACKS: Record<Locale, Map<BotSlug, string>> = { en: haystacks("en"), de: haystacks("de") };

export function normalise(query: string): string {
  return query.trim().toLowerCase();
}

export function matches(text: string, query: string): boolean {
  return query !== "" && text.toLowerCase().includes(query);
}

/** The bots the sidebar lists for a tab and a normalised search query. */
export function storeBots(tab: StoreTab, query: string, locale: Locale): Bot[] {
  return BOTS_BY_LOCALE[locale].filter(
    (bot) =>
      (tab === "all" || (tab === "dev") === (bot.state === "in development")) &&
      (!query || (HAYSTACKS[locale].get(bot.slug) ?? "").includes(query)),
  );
}

export function pickedBot(listed: Bot[], picked: BotSlug, locale: Locale): Bot {
  return listed.find((bot) => bot.slug === picked) ?? listed[0] ?? findBot(picked, locale);
}

/** The line under a bot's name in the sidebar: its state, or how a search found it. */
export function sidebarNote(bot: Bot, query: string, locale: Locale): string {
  if (!query) return BOT_STATES[locale][bot.state];
  const copy = HOME_COPY[locale].store;
  const { six, features } = BOT_CONTENT[locale][bot.slug];
  const found = [...six, ...features].filter((feature) => matches(feature, query)).length;
  if (found) return found === 1 ? copy.oneMatch : copy.matches(found);
  return matches(bot.name, query) ? copy.matchesName : copy.matchesDescription;
}

export function alsoDoes(bot: Bot, query: string, locale: Locale): string {
  return query
    ? BOT_CONTENT[locale][bot.slug].features
        .filter((feature) => matches(feature, query))
        .slice(0, 3)
        .join(" · ")
    : "";
}
