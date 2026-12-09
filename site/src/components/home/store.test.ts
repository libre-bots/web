import { describe, expect, it } from "vitest";
import { findBot } from "@librebots/ui/bots";
import { alsoDoes, normalise, pickedBot, sidebarNote, storeBots } from "./store";

const slugs = (tab: "all" | "dev" | "plan", query = "", locale: "en" | "de" = "en") =>
  storeBots(tab, normalise(query), locale).map((bot) => bot.slug);

describe("the App Store", () => {
  it("lists every bot, or only those in a state", () => {
    expect(slugs("all")).toHaveLength(7);
    expect(slugs("dev")).toEqual(["starboard"]);
    expect(slugs("plan")).not.toContain("starboard");
  });

  it("finds bots by any of their features", () => {
    expect(slugs("all", "  Captcha ")).toEqual(["welcome"]);
    expect(slugs("all", "no bot does this")).toEqual([]);
  });

  it("keeps the picked bot while it is listed and falls back to the first one", () => {
    const listed = storeBots("plan", "", "en");
    expect(pickedBot(listed, "tools", "en").slug).toBe("tools");
    expect(pickedBot(listed, "starboard", "en").slug).toBe("tickets");
  });

  it("says how many features matched a search, or what else did", () => {
    expect(sidebarNote(findBot("welcome"), "", "en")).toBe("planned");
    expect(sidebarNote(findBot("welcome"), "captcha", "en")).toBe("2 features match");
    expect(sidebarNote(findBot("community"), "librecommunity", "en")).toBe("matches the name");
    expect(sidebarNote(findBot("starboard"), "reposted", "en")).toBe("matches the description");
  });

  it("names up to three more matching features", () => {
    expect(alsoDoes(findBot("welcome"), "invite", "en")).toBe(
      "Invite counts: regular, left, fake, bonus · Invite leaderboards · Invites with a label and a role",
    );
    expect(alsoDoes(findBot("welcome"), "", "en")).toBe("");
  });

  it("searches the German texts on German pages", () => {
    expect(slugs("all", "Umfragen", "de")).toEqual(["community"]);
    expect(slugs("all", "polls", "de")).toEqual([]);
    expect(sidebarNote(findBot("welcome", "de"), "", "de")).toBe("geplant");
    expect(sidebarNote(findBot("welcome", "de"), "captcha", "de")).toBe("2 Funktionen passen");
  });
});
