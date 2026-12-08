import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { STARBOARD_DOCS } from "./starboard";

const content = new URL("../../content/docs/docs/", import.meta.url);

describe("STARBOARD_DOCS", () => {
  it("names only pages that exist", () => {
    const missing = Object.values(STARBOARD_DOCS.pages)
      .map(({ path }) => path)
      .filter(
        (path) =>
          !existsSync(new URL(`${path}index.mdx`, content)) &&
          !existsSync(new URL(`${path.slice(0, -1)}.mdx`, content)),
      );
    expect(missing).toEqual([]);
  });

  it("explains every setting on a guide", () => {
    const outside = STARBOARD_DOCS.settings.filter(({ page }) => !STARBOARD_DOCS.guides.includes(page));
    expect(outside).toEqual([]);
  });

  it("changes each guide's settings with one command", () => {
    for (const guide of STARBOARD_DOCS.guides) {
      const commands = new Set(
        STARBOARD_DOCS.settings.filter(({ page }) => page === guide).map(({ command }) => command),
      );
      expect(commands.size, guide).toBe(1);
    }
  });

  it("names only commands it lists", () => {
    const names = new Set(STARBOARD_DOCS.commands.map(({ name }) => name));
    expect(STARBOARD_DOCS.settings.filter(({ command }) => !names.has(command))).toEqual([]);
  });
});
