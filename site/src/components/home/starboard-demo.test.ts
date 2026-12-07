import { describe, expect, it } from "vitest";
import {
  MESSAGES,
  boardChange,
  boardChangeText,
  boardPosts,
  countedStars,
  noReactions,
  shownStars,
  statusLines,
  toggleReaction,
  type Board,
  type DemoMessage,
  type MessageId,
} from "./starboard-demo";

const fresh = (): Board => ({ reactions: noReactions(), autoStar: false });

function message(id: MessageId): DemoMessage {
  const found = MESSAGES.find((candidate) => candidate.id === id);
  if (!found) throw new Error(`No message ${id}`);
  return found;
}

function react(board: Board, id: MessageId, kind: "star" | "minus"): Board {
  return { ...board, reactions: toggleReaction(board.reactions, id, kind) };
}

describe("the Starboard demo", () => {
  it("starts with an empty board", () => {
    expect(boardPosts(fresh())).toEqual([]);
  });

  it("puts a message on the board at three stars", () => {
    const board = react(fresh(), "m2", "star");

    expect(countedStars(board, message("m2"))).toBe(3);
    expect(boardPosts(board).map((posted) => posted.id)).toEqual(["m2"]);
  });

  it("counts the automatic star on the first message", () => {
    const board = { ...fresh(), autoStar: true };

    expect(shownStars(board, message("m1"))).toBe(3);
    expect(boardPosts(board).map((posted) => posted.id)).toEqual(["m1"]);
  });

  it("counts minus reactions against a message and takes it off at two", () => {
    const starred = react(fresh(), "m2", "star");
    const minused = react(starred, "m2", "minus");

    expect(countedStars(minused, message("m2"))).toBe(2);
    expect(boardPosts(minused)).toEqual([]);
  });

  it("shows but does not count the author's own reactions", () => {
    const board = react(fresh(), "m3", "star");

    expect(shownStars(board, message("m3"))).toBe(2);
    expect(countedStars(board, message("m3"))).toBe(countedStars(fresh(), message("m3")));
  });

  it("takes back a reaction on a second click", () => {
    const board = react(react(fresh(), "m4", "star"), "m4", "star");

    expect(board.reactions.m4.star).toBe(false);
  });

  it("reports a message that lands on the board", () => {
    const change = boardChange(fresh(), react(fresh(), "m2", "star"));

    expect(change).toEqual({ kind: "added", message: message("m2"), count: 3 });
    expect(change && boardChangeText(change)).toBe("zoe's message has 3 stars, so it is on #starboard now.");
  });

  it("reports a message that leaves the board", () => {
    const starred = react(fresh(), "m2", "star");
    const change = boardChange(starred, react(starred, "m2", "minus"));

    expect(change).toEqual({ kind: "gone", message: message("m2"), count: 2 });
    expect(change && boardChangeText(change)).toBe("zoe's message is down to 2. It left the board.");
  });

  it("reports nothing when the board stays the same", () => {
    expect(boardChange(fresh(), react(fresh(), "m4", "star"))).toBeNull();
  });

  it("mentions the board in the bot's status once something is on it", () => {
    expect(statusLines(fresh())).toEqual([
      "Watching the stars align",
      "Competing in the hall of fame",
      "Watching for shooting stars",
    ]);
    expect(statusLines(react(fresh(), "m2", "star"))).toContain("Watching 1 starred message");
    expect(statusLines(react(fresh(), "m2", "star"))).toContain("Playing with 3 stars");
  });
});
