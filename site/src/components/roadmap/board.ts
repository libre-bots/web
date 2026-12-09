import { BOTS, BOT_STATES, BOT_TEXT, ORG, type Locale, type Logo } from "@librebots/ui/bots";
import { ROADMAP_BOTS, STATUSES, type RoadmapBot, type Status } from "../../lib/roadmap/fields";
import type { Roadmap } from "../../lib/roadmap/schema";
import { ROADMAP_COPY } from "./copy";

export interface BoardBot {
  slug: RoadmapBot;
  name: string;
  short: string;
  colour: string;
  state: string;
  tagline: string;
  logo: Logo;
  page: boolean;
}

const boardBots = (locale: Locale): BoardBot[] => [
  ...BOTS.map(({ slug, name, short, colour, state, logo }) => ({
    slug,
    name,
    short,
    colour,
    state: BOT_STATES[locale][state],
    tagline: BOT_TEXT[locale][slug].tagline,
    logo,
    page: true,
  })),
  { slug: "every", ...ROADMAP_COPY[locale].every, colour: "#b4b2a9", logo: ORG.logo, page: false },
];

/** The board's bots in each locale, in the order of `ROADMAP_BOTS`. */
export const BOARD_BOTS: Record<Locale, readonly BoardBot[]> = { en: boardBots("en"), de: boardBots("de") };

export const ALL_BOTS = -1;
export const GROUPS_PER_PAGE = 10;
export const ROWS_PER_PAGE = 40;

export type Tally = Record<Status, number>;

/** A status as its index in `STATUSES`. */
export type StatusCode = 0 | 1 | 2;
export type BoardRow = [name: string, description: string, status: StatusCode];
/** A group of features with its bot as an index of `BOARD_BOTS`. */
export type BoardGroup = [bot: number, name: string, rows: BoardRow[]];

export interface View {
  bot: number;
  query: string;
  status: Status | null;
  open: Record<number, boolean> | null;
  shut: Record<number, boolean>;
  more: number;
}

export type Highlight = [before: string, match: string, after: string];

export interface ShownRow {
  name: Highlight;
  description: Highlight;
  status: Status;
}

export interface ShownGroup {
  key: number;
  bot: number;
  name: string;
  open: boolean;
  tally: Tally;
  count: string;
  rows: ShownRow[];
}

export interface Shown {
  groups: ShownGroup[];
  more: string | null;
  statusCounts: Tally;
  hitsByBot: number[];
  hitsEverywhere: number;
  hits: number;
  empty: { text: string; elsewhere: boolean } | null;
  foot: string;
}

interface Row {
  name: string;
  description: string;
  status: Status;
  haystack: string;
}

interface Group {
  key: number;
  bot: number;
  name: string;
  rows: Row[];
  tally: Tally;
}

export interface Prepared {
  groups: Group[];
  firstGroup: number[];
}

/** The roadmap as the board needs it in the browser: groups by bot, in the file's order. */
export function compactBoard(roadmap: Roadmap): BoardGroup[] {
  const groups = new Map<string, BoardGroup>();
  for (const { bot, group, name, description, status } of roadmap.features) {
    const key = `${bot}\n${group}`;
    const found = groups.get(key) ?? [ROADMAP_BOTS.indexOf(bot), group, []];
    groups.set(key, found);
    found[2].push([name, description, STATUSES.indexOf(status) as StatusCode]);
  }
  return [...groups.values()].sort((a, b) => a[0] - b[0]);
}

export function tally(statuses: Iterable<Status>): Tally {
  const counts: Tally = { planned: 0, building: 0, done: 0 };
  for (const status of statuses) counts[status] += 1;
  return counts;
}

/** The counts of every bot of `BOARD_BOTS`, in its order. */
export function countsByBot(roadmap: Roadmap): Tally[] {
  return ROADMAP_BOTS.map((bot) =>
    tally(roadmap.features.filter((feature) => feature.bot === bot).map(({ status }) => status)),
  );
}

export function total({ planned, building, done }: Tally): number {
  return planned + building + done;
}

export function prepareBoard(board: BoardGroup[]): Prepared {
  const groups = board.map(([bot, name, rows], key) => {
    const prepared = rows.map(([feature, description, status]) => ({
      name: feature,
      description,
      status: STATUSES[status],
      haystack: `${feature}\n${description}\n${name}`.toLowerCase(),
    }));
    return { key, bot, name, rows: prepared, tally: tally(prepared.map((row) => row.status)) };
  });
  return {
    groups,
    firstGroup: ROADMAP_BOTS.map((_, bot) => groups.findIndex((group) => group.bot === bot)),
  };
}

/** The group a fresh view of `bot` opens: the first of that bot, or of the first bot for all bots. */
export function openedFirst(prepared: Prepared, bot: number): Record<number, boolean> {
  return { [prepared.firstGroup[Math.max(bot, 0)] ?? 0]: true };
}

export function highlight(text: string, query: string): Highlight {
  const at = query ? text.toLowerCase().indexOf(query) : -1;
  if (at < 0) return [text, "", ""];
  return [text.slice(0, at), text.slice(at, at + query.length), text.slice(at + query.length)];
}

/** What the board shows for a view: the groups of this page, their rows and the counts around them. */
export function showBoard(prepared: Prepared, view: View, locale: Locale): Shown {
  const copy = ROADMAP_COPY[locale].board;
  const query = view.query.trim().toLowerCase();
  const filtering = query !== "" || view.status !== null;
  const bot = BOARD_BOTS[locale][view.bot];
  const inScope = (group: Group) => view.bot === ALL_BOTS || group.bot === view.bot;
  const matchesQuery = (row: Row) => !query || row.haystack.includes(query);
  const matches = (row: Row) => (view.status === null || row.status === view.status) && matchesQuery(row);

  const hitsByBot = BOARD_BOTS[locale].map((_, index) =>
    prepared.groups
      .filter((group) => group.bot === index)
      .reduce((sum, group) => sum + group.rows.filter(matches).length, 0),
  );
  const hitsEverywhere = hitsByBot.reduce((sum, count) => sum + count, 0);
  const hits = bot ? (hitsByBot[view.bot] ?? 0) : hitsEverywhere;

  const scope = prepared.groups.filter(inScope);
  const scopeRows = scope.flatMap((group) => group.rows);
  const visible = scope
    .map((group) => ({ group, rows: filtering ? group.rows.filter(matches) : group.rows }))
    .filter(({ rows }) => rows.length);
  const opened = view.open ?? openedFirst(prepared, view.bot);

  const show = (group: Group, matched: number, open: boolean, rows: Row[]): ShownGroup => ({
    key: group.key,
    bot: group.bot,
    name: group.name,
    open,
    tally: group.tally,
    count: filtering ? copy.of(matched, group.rows.length) : String(group.rows.length),
    rows: rows.map((row) => ({
      name: highlight(row.name, query),
      description: highlight(row.description, query),
      status: row.status,
    })),
  });

  const groups: ShownGroup[] = [];
  let left = 0;
  let more: string | null;
  if (!filtering) {
    const limit = GROUPS_PER_PAGE * (view.more + 1);
    for (const { group, rows } of visible.slice(0, limit)) {
      const open = !!opened[group.key];
      groups.push(show(group, rows.length, open, open ? rows : []));
    }
    left = visible.length - limit;
    more = left > 0 ? copy.moreGroups(Math.min(GROUPS_PER_PAGE, left), left) : null;
  } else {
    const limit = ROWS_PER_PAGE * (view.more + 1);
    let taken = 0;
    let cut = false;
    for (const { group, rows } of visible) {
      const open = !view.shut[group.key];
      const take = open ? rows.slice(0, limit - taken) : [];
      if (open) {
        cut ||= !take.length;
        taken += take.length;
        left += rows.length - take.length;
      }
      // Past an open group the limit hid, later groups wait for "More" to keep the order.
      if (!cut) groups.push(show(group, rows.length, open, take));
    }
    more = left > 0 ? copy.moreFeatures(Math.min(ROWS_PER_PAGE, left), left) : null;
  }

  const shownQuery = view.query.trim();
  return {
    groups,
    more,
    statusCounts: tally(scopeRows.filter(matchesQuery).map((row) => row.status)),
    hitsByBot,
    hitsEverywhere,
    hits,
    empty:
      filtering && !hits
        ? {
            text:
              query && !hitsEverywhere
                ? copy.nothing(shownQuery)
                : hitsEverywhere
                  ? copy.notThisBot
                  : copy.nothingInState,
            elsewhere: !!bot && hitsEverywhere > 0,
          }
        : null,
    foot: filtering
      ? copy.found(hits, bot?.name, query ? shownQuery : "")
      : copy.listed(scope.length, scopeRows.length),
  };
}

/** The lines "Check for updates" cycles through, true for whatever the data says. */
export function updateLines(counts: readonly Tally[], locale: Locale): string[] {
  const copy = ROADMAP_COPY[locale].updates;
  const bots = BOARD_BOTS[locale]
    .map((bot, index) => ({ bot, tally: counts[index] ?? tally([]) }))
    .filter(({ bot }) => bot.page);
  const moving = bots.filter(({ tally }) => tally.done + tally.building > 0);
  const lines = moving.map(({ bot, tally }) => copy.moved(bot.name, tally.building, tally.done));
  if (moving.length < bots.length) lines.push(moving.length ? copy.rest : copy.everything);
  lines.push(copy.noDates);
  return lines;
}
