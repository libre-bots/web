import { describe, expect, it } from "vitest";
import { react, removalCount, type Counting } from "../../lib/starboard-counting";
import { nextQuip, quip } from "./content";
import {
  CROWD,
  MAX_REQUIRED,
  STARTING_COUNTING,
  boardStars,
  lowerRemoval,
  lowerRequired,
  messageOf,
  postCount,
  raiseRemoval,
  raiseRequired,
  startingBoard,
  statusLines,
  toggleEmoji,
  type MessageId,
  type SimulatorBoard,
} from "./simulator";

const counting = (changes: Partial<Counting> = {}): Counting => ({ ...STARTING_COUNTING, ...changes });

function play(
  board: SimulatorBoard,
  steps: readonly (readonly [string, MessageId, "star" | "gg" | "minus"])[],
  rules = counting(),
) {
  return steps.reduce(
    (current, [actor, id, emoji]) => react(current, { id, author: messageOf(id).who }, actor, emoji, rules),
    board,
  );
}

describe("the simulator's settings strip", () => {
  it("raises and lowers the required count between 1 and the maximum", () => {
    expect(raiseRequired(counting()).required).toBe(4);
    expect(lowerRequired(counting()).required).toBe(2);
    expect(lowerRequired(counting({ required: 1 })).required).toBe(1);
    expect(raiseRequired(counting({ required: MAX_REQUIRED })).required).toBe(MAX_REQUIRED);
  });

  it("keeps the removal count one below the required count until it is set", () => {
    expect(removalCount(raiseRequired(counting()))).toBe(3);
    expect(removalCount(lowerRequired(counting()))).toBe(1);
  });

  it("keeps a set removal count below the required count", () => {
    const set = lowerRemoval(counting());
    expect(set.removeAt).toBe(1);
    expect(raiseRequired(set).removeAt).toBe(1);
    expect(lowerRequired(lowerRequired(set)).removeAt).toBe(0);
  });

  it("moves the removal count between 0 and one below the required count", () => {
    expect(raiseRemoval(counting()).removeAt).toBe(2);
    expect(lowerRemoval(counting({ removeAt: 0 })).removeAt).toBe(0);
  });

  it("never switches off both the star and the gg emoji", () => {
    expect(toggleEmoji(counting(), "star")).toEqual(counting());
    const both = toggleEmoji(counting(), "gg");
    expect(both.gg).toBe(true);
    expect(toggleEmoji(both, "star").star).toBe(false);
    expect(toggleEmoji(counting(), "minus").minus).toBe(false);
  });

  it("changes the post's count at once but the board only on the next reaction", () => {
    const board = play(startingBoard(), [["ada", "m1", "star"]]);
    expect(board.posted).toEqual(["m1"]);

    const ggOnly = toggleEmoji(toggleEmoji(counting(), "gg"), "star");
    expect(postCount(board, messageOf("m1"), ggOnly)).toBe(0);
    expect(board.posted).toEqual(["m1"]);
    expect(play(board, [["zoe", "m1", "gg"]], ggOnly).posted).toEqual([]);
  });

  it("counts the gg emoji only while it is switched on", () => {
    const board = startingBoard();
    expect(postCount(board, messageOf("m2"), counting())).toBe(2);
    expect(postCount(board, messageOf("m2"), toggleEmoji(counting(), "gg"))).toBe(4);
  });
});

describe("the simulator's crowd", () => {
  it("posts, removes and posts again as the regulars react, and the bot's status follows", () => {
    const first = play(startingBoard(), CROWD.slice(0, 1));
    const minused = play(first, CROWD.slice(1, 3));
    const board = play(minused, CROWD.slice(3));

    expect(first.posted).toEqual(["m1"]);
    expect(minused.posted).toEqual([]);
    expect(board.posted).toEqual(["m3", "m1", "m2"]);
    expect(boardStars(board, counting())).toBe(9);
    expect(statusLines("[N]", board.posted.length, boardStars(board, counting()), "en")).toEqual([
      "[N] servers",
      "Watching the stars align",
      "Watching 3 starred messages",
      "Playing with 9 stars",
      "Competing in the hall of fame",
      "Watching for shooting stars",
    ]);
  });

  it("never counts the visitor's stars on their own message", () => {
    const board = play(startingBoard(), [["you", "m4", "star"]]);

    expect(postCount(board, messageOf("m4"), counting())).toBe(-1);
  });
});

describe("the star's quips", () => {
  it("names the current counts and skips the greeting after the first poke", () => {
    expect(quip(2, counting({ required: 5 }), "en")).toBe("At 5 stars I post it. At 4 it leaves. Fair is fair.");
    expect(quip(2, counting({ required: 5 }), "de")).toBe(
      "Beim 5. Stern kommt eine Nachricht aufs Board. Sinkt die Zahl auf 4, fliegt sie wieder runter. Ist nur fair.",
    );
    expect(nextQuip(0)).toBe(1);
    expect(nextQuip(5)).toBe(1);
  });
});
