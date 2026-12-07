import { describe, expect, it } from "vitest";
import { NO_REACTIONS, netCount, react, removalCount, type Board, type Counting } from "./starboard-counting";

const COUNTING: Counting = { required: 3, removeAt: null, star: true, gg: false, minus: true };
const MESSAGE = { id: "m", author: "mira" } as const;

function board(reactions = NO_REACTIONS, posted: readonly "m"[] = []): Board<"m"> {
  return { reactions: { m: reactions }, posted };
}

function reactAll(start: Board<"m">, actors: string[], emoji: "star" | "gg" | "minus", counting = COUNTING) {
  return actors.reduce((current, actor) => react(current, MESSAGE, actor, emoji, counting), start);
}

describe("the Starboard counting rules", () => {
  it("removes a post one below the required count unless set otherwise", () => {
    expect(removalCount(COUNTING)).toBe(2);
    expect(removalCount({ ...COUNTING, removeAt: 0 })).toBe(0);
  });

  it("counts each person once across the counting emojis", () => {
    const reactions = { star: ["kai", "jun"], gg: ["kai", "bo"], minus: [] };

    expect(netCount("mira", reactions, COUNTING)).toBe(2);
    expect(netCount("mira", reactions, { ...COUNTING, gg: true })).toBe(3);
  });

  it("counts minus reactions against, only while minus counts", () => {
    const reactions = { star: ["kai", "jun", "bo"], gg: [], minus: ["ada"] };

    expect(netCount("mira", reactions, COUNTING)).toBe(2);
    expect(netCount("mira", reactions, { ...COUNTING, minus: false })).toBe(3);
  });

  it("never counts the author", () => {
    expect(netCount("mira", { star: ["mira", "kai"], gg: [], minus: ["mira"] }, COUNTING)).toBe(1);
  });

  it("posts at the required count and removes at the removal count", () => {
    const posted = reactAll(board(), ["kai", "jun", "bo"], "star");
    expect(posted.posted).toEqual(["m"]);

    const kept = react(posted, MESSAGE, "ada", "minus", { ...COUNTING, removeAt: 1 });
    expect(kept.posted).toEqual(["m"]);

    const removed = react(kept, MESSAGE, "zoe", "minus", { ...COUNTING, removeAt: 1 });
    expect(removed.posted).toEqual([]);
  });

  it("toggles a second reaction off", () => {
    const twice = reactAll(board(), ["kai", "kai"], "star");

    expect(twice.reactions.m.star).toEqual([]);
  });

  it("leaves the board alone for reactions that don't count", () => {
    const start = board({ star: ["kai", "jun"], gg: [], minus: [] });

    expect(react(start, MESSAGE, "bo", "gg", COUNTING).posted).toEqual([]);
    expect(react(start, MESSAGE, "mira", "star", COUNTING).posted).toEqual([]);
  });

  it("applies changed settings from the message's next reaction", () => {
    const start = board({ star: ["kai", "jun", "bo"], gg: [], minus: [] }, ["m"]);
    const stricter = { ...COUNTING, required: 6 };

    expect(start.posted).toEqual(["m"]);
    expect(react(start, MESSAGE, "ada", "gg", stricter).posted).toEqual(["m"]);
    expect(react(start, MESSAGE, "ada", "star", stricter).posted).toEqual([]);
  });
});
