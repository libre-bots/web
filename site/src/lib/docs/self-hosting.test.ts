import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";

const PAGES = {
  en: "../../content/docs/docs/self-hosting/index.mdx",
  de: "../../content/docs/de/docs/self-hosting/index.mdx",
};

describe.each(Object.entries(PAGES))("the self-hosting compose file (%s)", (_, path) => {
  const page = readFileSync(new URL(path, import.meta.url), "utf8");

  const blocks = [...page.matchAll(/^( *)```(\S+)([^\n]*)\n(.*?)^\1```$/gms)].map(
    ([raw, indent = "", lang = "", meta = "", body = ""]) => ({
      raw,
      lang,
      meta,
      body: body.replace(new RegExp(`^${indent}`, "gm"), ""),
    }),
  );

  const composeBlock = blocks.find(({ lang, meta }) => lang === "yaml" && meta.includes('title="compose.yaml"'));
  const composeText = composeBlock?.body ?? "";
  const compose = parse(composeText) as {
    services: Record<string, { environment?: unknown; depends_on?: Record<string, { condition: string }> }>;
    secrets: Record<string, { file: string }>;
  };
  const prose = page.replace(composeBlock?.raw ?? "", "");

  it("is on the page", () => {
    expect(composeBlock).toBeDefined();
  });

  it("has every service the steps use", () => {
    const named = blocks
      .filter(({ lang }) => lang === "sh")
      .flatMap(({ body }) => body.split("\n"))
      .filter((line) => line.startsWith("docker compose "))
      .flatMap((line) => line.split(/\s+/).slice(3))
      .filter((word) => !word.startsWith("-"));
    expect(named.length).toBeGreaterThan(0);
    expect(named.filter((name) => !(name in compose.services))).toEqual([]);
  });

  it("starts the bot after the hub and its set-up", () => {
    const { starboard, "starboard-setup": setup } = compose.services;
    expect(starboard?.environment).toEqual(setup?.environment);
    expect(starboard?.depends_on).toEqual({
      hub: { condition: "service_healthy" },
      "starboard-setup": { condition: "service_completed_successfully" },
    });
  });

  it("reads only secret files the steps create", () => {
    const files = Object.values(compose.secrets).map(({ file }) => file.replace(/^\.\//, ""));
    expect(files.filter((file) => !prose.includes(`\`${file}\``))).toEqual([]);
  });

  it("explains every placeholder", () => {
    const placeholders = new Set(composeText.match(/<[a-z-]+>/g));
    expect(placeholders.size).toBeGreaterThan(0);
    expect([...placeholders].filter((placeholder) => !prose.includes(`\`${placeholder}\``))).toEqual([]);
  });
});
