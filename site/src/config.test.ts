import { describe, expect, it } from "vitest";
import { languageLinks, sitePaths } from "./config";

describe("languageLinks", () => {
  it.each([
    ["/", { en: "/", de: "/de/" }],
    ["/de/", { en: "/", de: "/de/" }],
    ["/de", { en: "/", de: "/de/" }],
    ["/starboard", { en: "/starboard", de: "/de/starboard" }],
    ["/de/roadmap", { en: "/roadmap", de: "/de/roadmap" }],
    ["/de/starboard/", { en: "/starboard", de: "/de/starboard" }],
    ["/developers", { en: "/developers", de: "/de/developers" }],
  ])("links %s to itself in every language", (pathname, links) => {
    expect(languageLinks(pathname)).toEqual(links);
  });
});

describe("sitePaths", () => {
  it("has language links only when it knows the page", () => {
    expect(sitePaths("de").languages).toBeUndefined();
    expect(sitePaths("de", "/de/privacy").languages).toEqual({ en: "/privacy", de: "/de/privacy" });
  });
});
