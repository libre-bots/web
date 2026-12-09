import { describe, expect, it } from "vitest";
import {
  MESSAGES,
  boardPosts,
  countedStars,
  freshBoard,
  react,
  shownCount,
  starFromAnotherMember,
  statusLines,
  visitorReacted,
  type DemoMessage,
  type MessageId,
} from "./starboard-demo";

function message(id: MessageId): DemoMessage {
  const found = MESSAGES.find((candidate) => candidate.id === id);
  if (!found) throw new Error(`No message ${id}`);
  return found;
}

describe("the Starboard demo", () => {
  it("starts with an empty board", () => {
    expect(boardPosts(freshBoard())).toEqual([]);
  });

  it("puts a message on the board at three stars", () => {
    const board = react(freshBoard(), "m2", "star");

    expect(countedStars(board, message("m2"))).toBe(3);
    expect(boardPosts(board).map((posted) => posted.id)).toEqual(["m2"]);
  });

  it("counts the star another member adds, once", () => {
    const board = starFromAnotherMember(starFromAnotherMember(freshBoard()));

    expect(shownCount(board, message("m1"), "star")).toBe(3);
    expect(boardPosts(board).map((posted) => posted.id)).toEqual(["m1"]);
  });

  it("counts minus reactions against a message and takes it off at two", () => {
    const starred = react(freshBoard(), "m2", "star");
    const minused = react(starred, "m2", "minus");

    expect(countedStars(minused, message("m2"))).toBe(2);
    expect(boardPosts(minused)).toEqual([]);
  });

  it("shows but does not count the author's own reactions", () => {
    const board = react(freshBoard(), "m3", "star");

    expect(shownCount(board, message("m3"), "star")).toBe(2);
    expect(countedStars(board, message("m3"))).toBe(countedStars(freshBoard(), message("m3")));
  });

  it("takes back a reaction on a second click", () => {
    const board = react(react(freshBoard(), "m4", "star"), "m4", "star");

    expect(visitorReacted(board, "m4", "star")).toBe(false);
  });

  it("mentions the board in the bot's status once something is on it", () => {
    expect(statusLines(freshBoard(), "en")).toEqual([
      "Watching the stars align",
      "Competing in the hall of fame",
      "Watching for shooting stars",
    ]);
    expect(statusLines(react(freshBoard(), "m2", "star"), "en")).toContain("Watching 1 starred message");
    expect(statusLines(react(freshBoard(), "m2", "star"), "en")).toContain("Playing with 3 stars");
  });
});
