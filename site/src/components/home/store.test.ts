import { describe, expect, it } from "vitest";
import { findBot } from "@librebots/ui/bots";
import { alsoDoes, normalise, pickedBot, sidebarNote, storeBots } from "./store";

const slugs = (tab: "all" | "dev" | "plan", query = "") => storeBots(tab, normalise(query)).map((bot) => bot.slug);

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
    const listed = storeBots("plan", "");
    expect(pickedBot(listed, "tools").slug).toBe("tools");
    expect(pickedBot(listed, "starboard").slug).toBe("tickets");
  });

  it("says how many features matched a search, or what else did", () => {
    expect(sidebarNote(findBot("welcome"), "")).toBe("planned");
    expect(sidebarNote(findBot("welcome"), "captcha")).toBe("2 features match");
    expect(sidebarNote(findBot("community"), "librecommunity")).toBe("matches the name");
    expect(sidebarNote(findBot("starboard"), "reposted")).toBe("matches the description");
  });

  it("names up to three more matching features", () => {
    expect(alsoDoes(findBot("welcome"), "invite")).toBe(
      "Invite counts: regular, left, fake, bonus · Invite leaderboards · Invites with a label and a role",
    );
    expect(alsoDoes(findBot("welcome"), "")).toBe("");
  });
});
