import { describe, expect, it } from "vitest";
import { DAY_END, DAY_START, advanceDay, clampDay, clockAt, nextNotice, notificationsAt } from "./day";

describe("the day on a busy server", () => {
  it("is quiet before the first notification", () => {
    expect(notificationsAt(DAY_START, "en")).toEqual([]);
    expect(nextNotice(DAY_START, "en")).toBe("next: LibreWelcome at 08:02");
  });

  it("stacks the latest four notifications, newest first", () => {
    const stack = notificationsAt(13 * 60 + 30, "en");

    expect(stack.map((notification) => notification.clock)).toEqual(["13:05", "11:38", "11:14", "09:30"]);
    expect(stack.map((notification) => notification.bot.slug)).toEqual([
      "tickets",
      "moderation",
      "moderation",
      "tools",
    ]);
  });

  it("fades the older notifications", () => {
    expect(notificationsAt(DAY_END, "en").map((notification) => notification.opacity)).toEqual([1, 0.8, 0.55, 0.3]);
  });

  it("shows a notification from its own minute on", () => {
    expect(notificationsAt(482, "en")[0]?.clock).toBe("08:02");
    expect(notificationsAt(481, "en")).toEqual([]);
  });

  it("says when the day is over", () => {
    expect(nextNotice(DAY_END, "en")).toBe("that was the day. Playing on starts it again at 07:00.");
  });

  it("says the same in German", () => {
    expect(nextNotice(DAY_START, "de")).toBe("als Nächstes: LibreWelcome um 08:02");
    expect(notificationsAt(482, "de")[0]?.text).toMatch(/^ada ist über kais Einladung beigetreten/);
  });

  it("plays in steps and wraps around at the end of the day", () => {
    expect(advanceDay(DAY_START)).toBe(DAY_START + 3);
    expect(advanceDay(DAY_END - 1)).toBe(DAY_START);
  });

  it("keeps a dragged time inside the day", () => {
    expect(clampDay(0)).toBe(DAY_START);
    expect(clampDay(5000)).toBe(DAY_END);
    expect(clampDay(600.4)).toBe(600);
  });

  it("writes times as a 24-hour clock", () => {
    expect(clockAt(DAY_START)).toBe("07:00");
    expect(clockAt(DAY_END)).toBe("23:59");
  });
});
