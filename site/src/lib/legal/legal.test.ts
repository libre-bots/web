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

  it.each([null, 0, true, ""])("rejects %j as the last updated date", (updated) => {
    expect(legalSchema.safeParse({ title: "Terms", description: "The terms.", updated }).success).toBe(false);
  });

  it("accepts a date string and a date", () => {
    const base = { title: "Terms", description: "The terms." };

    expect(legalSchema.parse({ ...base, updated: "2026-12-08" }).updated.getUTCDate()).toBe(8);
    expect(legalSchema.parse({ ...base, updated: new Date("2026-12-08") }).updated.getUTCDate()).toBe(8);
  });
});
