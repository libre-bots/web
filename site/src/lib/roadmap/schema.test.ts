import { describe, expect, it } from "vitest";
import starting from "../../../../roadmap/roadmap.yaml?raw";
import { parseRoadmap } from "./schema";

const feature = `
  - id: sta-001
    bot: starboard
    group: Core board
    name: Star emoji reaction posts message to board
    description: Messages that gather enough stars are copied to the board.
    status: done
`;

describe("the roadmap schema", () => {
  it("accepts the file in the repository", () => {
    const roadmap = parseRoadmap(starting);

    expect(roadmap.features.length).toBeGreaterThan(800);
    expect(roadmap.features[0]).toMatchObject({ id: "sta-001", bot: "starboard", status: "done" });
  });

  it("reads a feature with every field", () => {
    expect(parseRoadmap(`features:${feature}`).features).toEqual([
      {
        id: "sta-001",
        bot: "starboard",
        group: "Core board",
        name: "Star emoji reaction posts message to board",
        description: "Messages that gather enough stars are copied to the board.",
        status: "done",
      },
    ]);
  });

  it.each([
    ["an unknown status", feature.replace("status: done", "status: shipped")],
    ["an unknown bot", feature.replace("bot: starboard", "bot: music")],
    ["an upper-case id", feature.replace("sta-001", "STA-001")],
    ["a missing description", feature.replace(/ {4}description: .*\n/, "")],
    ["an extra field", `${feature}    why: private\n`],
    ["an empty name", feature.replace(/name: .*/, 'name: " "')],
  ])("rejects %s", (_, text) => {
    expect(() => parseRoadmap(`features:${text}`)).toThrow();
  });

  it("rejects two features with one id, an empty list and text that is not YAML", () => {
    expect(() => parseRoadmap(`features:${feature}${feature}`)).toThrow(/its own id/);
    expect(() => parseRoadmap("features: []")).toThrow();
    expect(() => parseRoadmap("features: [")).toThrow();
  });
});
