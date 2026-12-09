import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { LEGAL_DOCUMENTS, legalSchema } from "./schema";

const files = import.meta.glob<string>("../../content/legal/*/*.md", { query: "?raw", import: "default", eager: true });

function frontmatter(text: string): unknown {
  const [, yaml] = /^---\n(.*?)\n---\n/s.exec(text) ?? [];
  return yaml === undefined ? undefined : parse(yaml);
}

describe("the legal texts", () => {
  it.each(LEGAL_DOCUMENTS)("include %s in English", (document) => {
    expect(Object.keys(files)).toContain(`../../content/legal/en/${document}.md`);
  });

  it.each(Object.entries(files))("%s has a title and a last updated date", (_, text) => {
    const { title, updated } = legalSchema.parse(frontmatter(text));

    expect(title).not.toBe("");
    expect(Number.isNaN(updated.getTime())).toBe(false);
  });

  it.each(Object.keys(files))("%s is one of the documents", (path) => {
    expect(LEGAL_DOCUMENTS).toContain(/\/(\w+)\.md$/.exec(path)?.[1]);
  });

  it.each(Object.entries(files).filter(([path]) => path.includes("/de/")))(
    "%s is not older than the English text and has its sections",
    (path, german) => {
      const english = files[path.replace("/de/", "/en/")] ?? "";
      const updated = (text: string) => legalSchema.parse(frontmatter(text)).updated.getTime();
      const sections = (text: string) => text.match(/^## /gm)?.length;

      expect(updated(german)).toBeGreaterThanOrEqual(updated(english));
      expect(sections(german)).toBe(sections(english));
    },
  );

  it.each([
    null,
    0,
    true,
    "",
    new Date("2026-12-08"),
    "2026-12-08",
    "8-12-2026",
    "30-02-2026",
    "31-04-2026",
    "00-01-2026",
  ])("rejects %j as the last updated date", (updated) => {
    expect(legalSchema.safeParse({ title: "Terms", description: "The terms.", updated }).success).toBe(false);
  });

  it("reads DD-MM-YYYY as a UTC date", () => {
    const { updated } = legalSchema.parse({ title: "Terms", description: "The terms.", updated: "29-02-2028" });

    expect(updated.toISOString()).toBe("2028-02-29T00:00:00.000Z");
  });
});
