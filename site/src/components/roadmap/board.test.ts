import { describe, expect, it } from "vitest";
import starting from "../../../../roadmap/roadmap.yaml?raw";
import { parseRoadmap, type Roadmap } from "../../lib/roadmap/schema";
import {
  ALL_BOTS,
  BOARD_BOTS,
  compactBoard,
  countsByBot,
  highlight,
  prepareBoard,
  showBoard,
  updateLines,
  type View,
} from "./board";

const roadmap = parseRoadmap(starting);
const prepared = prepareBoard(compactBoard(roadmap));
const view = (change: Partial<View> = {}): View => ({
  bot: 0,
  query: "",
  status: null,
  open: null,
  shut: {},
  more: 0,
  ...change,
});

const small: Roadmap = {
  features: [
    { id: "a", bot: "tickets", group: "Panels", name: "Panel", description: "A ticket panel.", status: "planned" },
    { id: "b", bot: "starboard", group: "Core", name: "Board", description: "Posts to the board.", status: "done" },
    { id: "c", bot: "tickets", group: "Panels", name: "Buttons", description: "Opens tickets.", status: "building" },
    { id: "d", bot: "starboard", group: "Display", name: "Images", description: "Shows images.", status: "planned" },
  ],
};

describe("the board data", () => {
  it("groups features by bot in the order of the file", () => {
    expect(compactBoard(small)).toEqual([
      [0, "Core", [["Board", "Posts to the board.", 2]]],
      [0, "Display", [["Images", "Shows images.", 0]]],
      [
        1,
        "Panels",
        [
          ["Panel", "A ticket panel.", 0],
          ["Buttons", "Opens tickets.", 1],
        ],
      ],
    ]);
  });

  it("counts each bot's features by status", () => {
    const counts = countsByBot(roadmap);

    expect(counts).toHaveLength(BOARD_BOTS.length);
    expect(counts[0]).toEqual({ done: 12, building: 3, planned: 34 });
    expect(counts[1]).toEqual({ done: 0, building: 0, planned: 113 });
    expect(counts.at(-1)).toEqual({ done: 5, building: 0, planned: 9 });
    expect(counts.reduce((sum, { done, building, planned }) => sum + done + building + planned, 0)).toBe(842);
  });
});

describe("the board", () => {
  it("opens the first group of the picked bot and pages ten groups at a time", () => {
    const starboard = showBoard(prepared, view());
    expect(starboard.groups.map((group) => group.open)).toEqual([true, ...Array(9).fill(false)]);
    expect(starboard.groups[0]?.rows).toHaveLength(8);
    expect(starboard.more).toBe("Show 3 more groups · 3 left");
    expect(starboard.foot).toBe("13 groups · 49 features");

    const second = showBoard(prepared, view({ more: 1 }));
    expect(second.groups).toHaveLength(13);
    expect(second.more).toBeNull();

    const tools = showBoard(prepared, view({ bot: 6 }));
    expect(tools.groups[0]).toMatchObject({ open: true, bot: 6 });
    expect(showBoard(prepared, view({ bot: ALL_BOTS })).foot).toBe("159 groups · 842 features");
  });

  it("opens and closes groups as the view says", () => {
    const shown = showBoard(prepared, view({ open: { 1: true } }));

    expect(shown.groups.map((group) => group.open).slice(0, 3)).toEqual([false, true, false]);
  });

  it("filters by status and counts the matches per bot", () => {
    const building = showBoard(prepared, view({ bot: ALL_BOTS, status: "building" }));

    expect(building.hits).toBe(3);
    expect(building.hitsByBot[0]).toBe(3);
    expect(building.groups.flatMap((group) => group.rows).every((row) => row.status === "building")).toBe(true);
    expect(building.statusCounts).toEqual({ done: 17, building: 3, planned: 822 });
    expect(building.foot).toBe("3 matches");
  });

  it("searches names, descriptions and groups across every bot", () => {
    const captcha = showBoard(prepared, view({ bot: ALL_BOTS, query: "  CAPTCHA " }));

    expect(captcha.hits).toBe(captcha.hitsEverywhere);
    expect(captcha.hits).toBeGreaterThan(0);
    expect(captcha.hitsByBot[0]).toBe(0);
    expect(captcha.groups.every((group) => group.count.includes(" of "))).toBe(true);
    expect(captcha.foot).toBe(`${captcha.hits} matches for “CAPTCHA”`);
    expect(captcha.statusCounts.planned).toBe(captcha.hits);
  });

  it("pages forty matching features at a time and skips closed groups", () => {
    const planned = showBoard(prepared, view({ bot: ALL_BOTS, status: "planned" }));
    expect(planned.groups.flatMap((group) => group.rows)).toHaveLength(40);
    expect(planned.more).toBe("Show 40 more features · 782 left");

    const firstShut = showBoard(prepared, view({ bot: ALL_BOTS, status: "planned", shut: { 0: true } }));
    expect(firstShut.groups[0]).toMatchObject({ open: false, rows: [] });
  });

  it("says why nothing matches and whether another bot has it", () => {
    expect(showBoard(prepared, view({ query: "captcha" })).empty).toEqual({
      text: "Not this bot’s job. The badges above show whose it is.",
      elsewhere: true,
    });
    expect(showBoard(prepared, view({ bot: ALL_BOTS, query: "zzz" })).empty).toEqual({
      text: "Nothing on the list matches “zzz”. Not yet, anyway.",
      elsewhere: false,
    });
    expect(showBoard(prepared, view({ bot: 1, status: "done" })).empty?.text).toBe(
      "Not this bot’s job. The badges above show whose it is.",
    );
    expect(showBoard(prepared, view({ status: "done" })).empty).toBeNull();
  });

  it("marks the first match in a text", () => {
    expect(highlight("Image captcha", "captcha")).toEqual(["Image ", "captcha", ""]);
    expect(highlight("Captcha in a DM", "captcha")).toEqual(["", "Captcha", " in a DM"]);
    expect(highlight("Polls", "")).toEqual(["Polls", "", ""]);
  });
});

describe("the update lines", () => {
  it("names the bots that moved and the rest only while some are all planned", () => {
    expect(updateLines(countsByBot(roadmap))).toEqual([
      "LibreStarboard: 3 features building, 12 done.",
      "Everything else: planned. Planned is a status, not a mood.",
      "Still no dates. Checking harder will not help.",
    ]);
    expect(updateLines(countsByBot(small))).toEqual([
      "LibreStarboard: 0 features building, 1 done.",
      "LibreTickets: 1 feature building, 0 done.",
      "Everything else: planned. Planned is a status, not a mood.",
      "Still no dates. Checking harder will not help.",
    ]);
    expect(updateLines(countsByBot({ features: [] }))[0]).toBe("Everything: planned. Planned is a status, not a mood.");
  });
});
