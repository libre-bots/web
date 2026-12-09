import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { BOTS, BOTS_BY_LOCALE, BOT_STATES, ORG, findBot, inviteUrl } from "./bots";

describe("the bot registry", () => {
  it("lists the seven bots once each, Starboard first", () => {
    expect(BOTS.map((bot) => bot.slug)).toEqual([
      "starboard",
      "tickets",
      "moderation",
      "welcome",
      "giveaways",
      "community",
      "tools",
    ]);
  });

  it("names every bot Libre plus its short name", () => {
    for (const bot of BOTS) expect(bot.name).toBe(`Libre${bot.short}`);
  });

  it("marks only Starboard as in development", () => {
    expect(BOTS.filter((bot) => bot.state === "in development").map((bot) => bot.slug)).toEqual(["starboard"]);
  });

  it("gives every logo a body and two eyes", () => {
    for (const { logo } of [...BOTS, ORG]) {
      expect(logo.body).toMatch(/^M/);
      expect(logo.eyes.match(/M/g)).toHaveLength(2);
    }
  });

  it("keeps the colours in step with the theme tokens", () => {
    const theme = readFileSync(join(import.meta.dirname, "theme.css"), "utf8");
    for (const bot of BOTS) expect(theme).toContain(`--color-${bot.slug}: ${bot.colour};`);
  });

  it("finds a bot by its slug", () => {
    expect(findBot("welcome").name).toBe("LibreWelcome");
  });

  it("gives the German bots their own job and tagline and keeps everything else", () => {
    BOTS_BY_LOCALE.de.forEach((german, i) => {
      const english = BOTS[i];
      expect({ ...english, job: german.job, tagline: german.tagline }).toEqual(german);
      expect(german.job).not.toBe(english?.job);
      expect(german.tagline).not.toBe(english?.tagline);
    });
    expect(findBot("starboard", "de").job).toBe("Die besten Nachrichten auf einem Board");
  });

  it("names every state in both languages", () => {
    expect(BOT_STATES.en["in development"]).toBe("in development");
    expect(BOT_STATES.de).toEqual({ "in development": "in Entwicklung", planned: "geplant" });
  });

  it("has no invite link for a bot without an official application", () => {
    expect(inviteUrl(findBot("starboard"))).toBeUndefined();
  });

  it("builds the invite link from the client ID and the permissions", () => {
    const url = new URL(inviteUrl({ ...findBot("starboard"), clientId: "1234" }) ?? "");

    expect(url.origin + url.pathname).toBe("https://discord.com/oauth2/authorize");
    expect(url.searchParams.get("client_id")).toBe("1234");
    expect(url.searchParams.get("scope")).toBe("bot applications.commands");
    expect(url.searchParams.get("permissions")).toBe("101440");
  });

  it("asks for no permissions when a bot lists none", () => {
    const url = new URL(inviteUrl({ ...findBot("tools"), clientId: "1234" }) ?? "");

    expect(url.searchParams.get("permissions")).toBe("0");
  });
});
