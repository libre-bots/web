import { BOTS_BY_LOCALE } from "@librebots/ui/bots";
import { describe, expect, it } from "vitest";
import { BOT_CONTENT, CHANNEL_NAMES, SCENES, TERMINAL } from "./components/home/content";
import { HOME_COPY } from "./components/home/copy";
import { DAY } from "./components/home/day";
import { ROADMAP_COPY } from "./components/roadmap/copy";
import { STARBOARD_COPY } from "./components/starboard/content";
import { LINK_LABELS } from "./config";
import { DOCS_COPY } from "./lib/docs/copy";
import { STARBOARD_DOCS } from "./lib/docs/starboard";

const TABLES = {
  LINK_LABELS,
  HOME_COPY,
  BOT_CONTENT,
  SCENES,
  TERMINAL,
  CHANNEL_NAMES,
  DAY,
  STARBOARD_COPY,
  ROADMAP_COPY,
  DOCS_COPY,
  STARBOARD_DOCS,
};

function shape(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(shape);
  if (typeof value === "function") return `function of ${value.length}`;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, shape(inner)]));
  }
  return typeof value;
}

describe("the German tables", () => {
  it.each(Object.entries(TABLES))("give %s every key, list entry and function of the English one", (_, table) => {
    expect(shape(table.de)).toEqual(shape(table.en));
  });

  it("keep the day's times and bots", () => {
    const fixed = (events: typeof DAY.en) => events.map(({ time, bot }) => [time, bot]);
    expect(fixed(DAY.de)).toEqual(fixed(DAY.en));
  });

  it("keep the terminal's prompts and colours", () => {
    const fixed = (lines: typeof TERMINAL.en) => lines.map(({ prompt, colour }) => [prompt, colour]);
    expect(fixed(TERMINAL.de)).toEqual(fixed(TERMINAL.en));
  });

  it("keep who speaks in each scene", () => {
    for (const bot of Object.keys(SCENES.en) as (keyof typeof SCENES.en)[]) {
      const speakers = (lines: typeof SCENES.en.tickets) =>
        lines.map((line) => (line.kind === "user" ? line.who : line.kind));
      expect(speakers(SCENES.de[bot])).toEqual(speakers(SCENES.en[bot]));
    }
  });

  it("keep the numbers in the store previews", () => {
    for (const { slug } of BOTS_BY_LOCALE.en) {
      const numbers = (rows: (typeof BOT_CONTENT.en)[typeof slug]["rows"]) =>
        rows.map((row) => [row.kind, "count" in row ? row.count : null, "percent" in row ? row.percent : null]);
      expect(numbers(BOT_CONTENT.de[slug].rows)).toEqual(numbers(BOT_CONTENT.en[slug].rows));
    }
  });
});
