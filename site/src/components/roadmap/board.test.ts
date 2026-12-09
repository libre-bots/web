import { describe, expect, it } from "vitest";
import starting from "../../../../roadmap/roadmap.yaml?raw";
import type { RoadmapBot, Status } from "../../lib/roadmap/fields";
import { parseRoadmap, type Feature, type Roadmap } from "../../lib/roadmap/schema";
import {
  ALL_BOTS,
  BOARD_BOTS,
  compactBoard,
  countsByBot,
  highlight,
  prepareBoard,
  showBoard,
  total,
  updateLines,
  type View,
} from "./board";

const view = (change: Partial<View> = {}): View => ({
  bot: 0,
  query: "",
  status: null,
  open: null,
  shut: {},
  more: 0,
  ...change,
});

const botAt = (slug: RoadmapBot) => BOARD_BOTS.en.findIndex((bot) => bot.slug === slug);

const features = (bot: RoadmapBot, group: string, status: Status, count: number): Feature[] =>
  Array.from({ length: count }, (_, i) => ({
    id: `${bot}-${group}-${status}-${i}`.toLowerCase().replaceAll(" ", "-"),
    bot,
    group,
    name: `${group} ${status} ${i + 1}`,
    description: `A ${status} feature.`,
    status,
  }));

const feature = (bot: RoadmapBot, group: string, name: string, description: string): Feature => ({
  id: `${bot}-${name}`.toLowerCase().replaceAll(" ", "-"),
  bot,
  group,
  name,
  description,
  status: "planned",
});

const catalogue: Roadmap = {
  features: [
    ...features("starboard", "Core", "done", 2),
    ...features("starboard", "Core", "building", 3),
    ...features("starboard", "Core", "planned", 3),
    ...Array.from({ length: 12 }, (_, i) => features("starboard", `Extra ${i + 1}`, "planned", 1)).flat(),
    ...features("tickets", "Panels", "planned", 30),
    ...features("tickets", "Forms", "planned", 10),
    feature("welcome", "Door", "Image captcha", "Members solve a picture."),
    feature("welcome", "Door", "Button check", "A captcha in a DM."),
    feature("welcome", "Captcha", "Fallback", "When the picture fails."),
    ...features("tools", "Utilities", "planned", 2),
    ...features("every", "Privacy", "done", 1),
  ],
};
const prepared = prepareBoard(compactBoard(catalogue));
const keyOf = (name: string) => prepared.groups.find((group) => group.name === name)?.key ?? -1;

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
    const counts = countsByBot(small);

    expect(counts).toHaveLength(BOARD_BOTS.en.length);
    expect(counts[botAt("starboard")]).toEqual({ done: 1, building: 0, planned: 1 });
    expect(counts[botAt("tickets")]).toEqual({ done: 0, building: 1, planned: 1 });
    expect(counts[botAt("every")]).toEqual({ done: 0, building: 0, planned: 0 });
  });

  it("places every feature of the file in the repository on the board", () => {
    const roadmap = parseRoadmap(starting);
    const board = compactBoard(roadmap);

    expect(board.every(([bot]) => BOARD_BOTS.en[bot] !== undefined)).toBe(true);
    expect(board.reduce((sum, [, , rows]) => sum + rows.length, 0)).toBe(roadmap.features.length);
    expect(countsByBot(roadmap).reduce((sum, counts) => sum + total(counts), 0)).toBe(roadmap.features.length);
    expect(showBoard(prepareBoard(board), view({ bot: ALL_BOTS }), "en").foot).toBe(
      `${board.length} groups · ${roadmap.features.length} features`,
    );
  });
});

describe("the board", () => {
  it("opens the first group of the picked bot and pages ten groups at a time", () => {
    const starboard = showBoard(prepared, view(), "en");
    expect(starboard.groups.map((group) => group.open)).toEqual([true, ...Array(9).fill(false)]);
    expect(starboard.groups[0]?.rows).toHaveLength(8);
    expect(starboard.more).toBe("Show 3 more groups · 3 left");
    expect(starboard.foot).toBe("13 groups · 20 features");

    const second = showBoard(prepared, view({ more: 1 }), "en");
    expect(second.groups).toHaveLength(13);
    expect(second.more).toBeNull();

    const tools = showBoard(prepared, view({ bot: botAt("tools") }), "en");
    expect(tools.groups[0]).toMatchObject({ open: true, bot: botAt("tools") });
    expect(showBoard(prepared, view({ bot: ALL_BOTS }), "en").foot).toBe("19 groups · 66 features");
  });

  it("opens and closes groups as the view says", () => {
    const shown = showBoard(prepared, view({ open: { 1: true } }), "en");

    expect(shown.groups.map((group) => group.open).slice(0, 3)).toEqual([false, true, false]);
  });

  it("filters by status and counts the matches per bot", () => {
    const building = showBoard(prepared, view({ bot: ALL_BOTS, status: "building" }), "en");

    expect(building.hits).toBe(3);
    expect(building.hitsByBot[botAt("starboard")]).toBe(3);
    expect(building.groups.flatMap((group) => group.rows).every((row) => row.status === "building")).toBe(true);
    expect(building.statusCounts).toEqual({ done: 3, building: 3, planned: 60 });
    expect(building.foot).toBe("3 matches");
  });

  it("searches names, descriptions and groups across every bot", () => {
    const captcha = showBoard(prepared, view({ bot: ALL_BOTS, query: "  CAPTCHA " }), "en");

    expect(captcha.hits).toBe(3);
    expect(captcha.hitsByBot[botAt("welcome")]).toBe(3);
    expect(captcha.hitsByBot[botAt("starboard")]).toBe(0);
    expect(captcha.groups.map((group) => [group.name, group.count])).toEqual([
      ["Door", "2 of 2"],
      ["Captcha", "1 of 1"],
    ]);
    expect(captcha.foot).toBe("3 matches for “CAPTCHA”");
    expect(captcha.statusCounts).toEqual({ done: 0, building: 0, planned: 3 });
  });

  it("pages forty matching features at a time and skips closed groups", () => {
    const planned = showBoard(prepared, view({ bot: ALL_BOTS, status: "planned" }), "en");
    expect(planned.groups.flatMap((group) => group.rows)).toHaveLength(40);
    expect(planned.more).toBe("Show 20 more features · 20 left");

    const firstShut = showBoard(prepared, view({ bot: ALL_BOTS, status: "planned", shut: { 0: true } }), "en");
    expect(firstShut.groups[0]).toMatchObject({ open: false, rows: [] });
    expect(firstShut.groups.flatMap((group) => group.rows)).toHaveLength(40);
    expect(firstShut.more).toBe("Show 17 more features · 17 left");
  });

  it("keeps closed groups out of the row limit and the count behind More", () => {
    const shut = Object.fromEntries(["Forms", "Door", "Captcha", "Utilities"].map((name) => [keyOf(name), true]));
    const shown = showBoard(prepared, view({ bot: ALL_BOTS, status: "planned", shut }), "en");

    expect(shown.groups.flatMap((group) => group.rows)).toHaveLength(40);
    expect(shown.groups.filter((group) => !group.open).map((group) => group.name)).toEqual([
      "Forms",
      "Door",
      "Captcha",
      "Utilities",
    ]);
    expect(shown.more).toBe("Show 5 more features · 5 left");

    const behindOpen = showBoard(
      prepared,
      view({ bot: ALL_BOTS, status: "planned", shut: { [keyOf("Door")]: true } }),
      "en",
    );
    expect(behindOpen.groups.map((group) => group.name)).not.toContain("Door");
    expect(behindOpen.more).toBe("Show 18 more features · 18 left");
    const next = showBoard(
      prepared,
      view({ bot: ALL_BOTS, status: "planned", shut: { [keyOf("Door")]: true }, more: 1 }),
      "en",
    );
    expect(next.groups.find((group) => group.name === "Door")).toMatchObject({ open: false, rows: [] });
    expect(next.more).toBeNull();
  });

  it("says why nothing matches and whether another bot has it", () => {
    expect(showBoard(prepared, view({ query: "captcha" }), "en").empty).toEqual({
      text: "Not this bot’s job. The badges above show whose it is.",
      elsewhere: true,
    });
    expect(showBoard(prepared, view({ bot: ALL_BOTS, query: "zzz" }), "en").empty).toEqual({
      text: "Nothing on the list matches “zzz”. Not yet, anyway.",
      elsewhere: false,
    });
    expect(showBoard(prepared, view({ bot: botAt("tickets"), status: "done" }), "en").empty?.text).toBe(
      "Not this bot’s job. The badges above show whose it is.",
    );
    expect(showBoard(prepared, view({ bot: botAt("tickets"), status: "building" }), "en").empty?.text).toBe(
      "Not this bot’s job. The badges above show whose it is.",
    );
    expect(showBoard(prepared, view({ status: "done" }), "en").empty).toBeNull();
  });

  it("marks the first match in a text", () => {
    expect(highlight("Image captcha", "captcha")).toEqual(["Image ", "captcha", ""]);
    expect(highlight("Captcha in a DM", "captcha")).toEqual(["", "Captcha", " in a DM"]);
    expect(highlight("Polls", "")).toEqual(["Polls", "", ""]);
  });
});

describe("the German board", () => {
  it("counts and pages in German", () => {
    expect(showBoard(prepared, view(), "de").more).toBe("3 weitere Gruppen zeigen · noch 3");
    expect(showBoard(prepared, view(), "de").foot).toBe("13 Gruppen · 20 Funktionen");
    expect(showBoard(prepared, view({ bot: ALL_BOTS, query: "captcha" }), "de").foot).toBe("3 Treffer für „captcha“");
    expect(showBoard(prepared, view({ query: "captcha" }), "de").empty?.text).toBe(
      "Nicht die Aufgabe dieses Bots. Die Zahlen oben zeigen, welcher sie übernimmt.",
    );
    expect(updateLines(countsByBot(small), "de")[0]).toBe("LibreStarboard: 0 in Arbeit, 1 fertig.");
  });
});

describe("the update lines", () => {
  it("names the bots that moved and the rest only while some are all planned", () => {
    expect(updateLines(countsByBot(small), "en")).toEqual([
      "LibreStarboard: 0 features building, 1 done.",
      "LibreTickets: 1 feature building, 0 done.",
      "Everything else: planned. Planned is a status, not a mood.",
      "Still no dates. Checking harder will not help.",
    ]);
    expect(updateLines(countsByBot({ features: [] }), "en")[0]).toBe(
      "Everything: planned. Planned is a status, not a mood.",
    );

    const allMoving = updateLines(
      BOARD_BOTS.en.map(() => ({ planned: 0, building: 0, done: 1 })),
      "en",
    );
    expect(allMoving).toHaveLength(BOARD_BOTS.en.filter((bot) => bot.page).length + 1);
    expect(allMoving.at(-2)).toBe("LibreTools: 0 features building, 1 done.");
    expect(allMoving.at(-1)).toBe("Still no dates. Checking harder will not help.");
  });
});
