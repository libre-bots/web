import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { STARBOARD_DOCS } from "./starboard";

const CONTENT = {
  en: new URL("../../content/docs/docs/", import.meta.url),
  de: new URL("../../content/docs/de/docs/", import.meta.url),
};

describe.each(Object.entries(STARBOARD_DOCS))("STARBOARD_DOCS.%s", (locale, docs) => {
  it("names only pages that exist", () => {
    const content = CONTENT[locale as keyof typeof CONTENT];
    const missing = Object.values(docs.pages)
      .map(({ path }) => path)
      .filter(
        (path) =>
          !existsSync(new URL(`${path}index.mdx`, content)) &&
          !existsSync(new URL(`${path.slice(0, -1)}.mdx`, content)),
      );
    expect(missing).toEqual([]);
  });

  it("explains every setting on a guide", () => {
    const outside = docs.settings.filter(({ page }) => !docs.guides.includes(page));
    expect(outside).toEqual([]);
  });

  it("changes each guide's settings with one command", () => {
    for (const guide of docs.guides) {
      const commands = new Set(docs.settings.filter(({ page }) => page === guide).map(({ command }) => command));
      expect(commands.size, guide).toBe(1);
    }
  });

  it("names only commands it lists", () => {
    const names = new Set(docs.commands.map(({ name }) => name));
    expect(docs.settings.filter(({ command }) => !names.has(command))).toEqual([]);
  });
});

describe("the German STARBOARD_DOCS", () => {
  const { en, de } = STARBOARD_DOCS;

  it("has the English pages at the same paths", () => {
    const paths = (docs: typeof en) => Object.entries(docs.pages).map(([name, { path }]) => [name, path]);
    expect(paths(de)).toEqual(paths(en));
  });

  it("explains each command, setting and wish on the same page and section", () => {
    const places = (docs: typeof en) =>
      [...docs.commands, ...docs.settings, ...docs.wishes].map((entry) => [
        entry.page,
        "section" in entry ? entry.section : undefined,
      ]);
    expect(places(de)).toEqual(places(en));
  });

  it("keeps the defaults that are numbers or emojis", () => {
    const fixed = (docs: typeof en) =>
      docs.settings.map((setting) => (/^[\d⭐]/u.test(setting.default ?? "") ? setting.default : null));
    expect(fixed(de)).toEqual(fixed(en));
  });
});
