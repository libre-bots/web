import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createRoadmapLoader } from "./loader";

const yaml = (status: string) => `features:
  - id: sta-001
    bot: starboard
    group: Core board
    name: Stars post to the board
    description: Enough stars copy a message to the board.
    status: ${status}
`;

const statusOf = async (load: () => Promise<{ features: { status: string }[] }>) => (await load()).features[0]?.status;

describe("the roadmap loader", () => {
  let clock = 0;
  const fetch = vi.fn<typeof globalThis.fetch>();
  const answer = (body: string, status = 200) => fetch.mockResolvedValueOnce(new Response(body, { status }));
  const loader = () =>
    createRoadmapLoader({
      url: "https://example.test/roadmap.yaml",
      starting: yaml("planned"),
      fetch,
      now: () => clock,
    });

  beforeEach(() => {
    clock = 0;
    fetch.mockReset();
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("fetches once and serves the copy in memory until it is old", async () => {
    answer(yaml("building"));
    const load = loader();

    expect(await statusOf(load)).toBe("building");
    clock = 4 * 60_000;
    expect(await statusOf(load)).toBe("building");
    expect(fetch).toHaveBeenCalledOnce();
  });

  it("fetches again once the copy is older than five minutes", async () => {
    answer(yaml("building"));
    answer(yaml("done"));
    const load = loader();

    await load();
    clock = 5 * 60_000;

    expect(await statusOf(load)).toBe("done");
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("shares one fetch between requests that arrive together", async () => {
    answer(yaml("done"));
    const load = loader();

    const statuses = await Promise.all([statusOf(load), statusOf(load)]);

    expect(statuses).toEqual(["done", "done"]);
    expect(fetch).toHaveBeenCalledOnce();
  });

  it("keeps the last good copy when a fetch fails", async () => {
    answer(yaml("done"));
    fetch.mockRejectedValueOnce(new TypeError("fetch failed"));
    const load = loader();

    await load();
    clock = 6 * 60_000;

    expect(await statusOf(load)).toBe("done");
    expect(console.warn).toHaveBeenCalledOnce();
  });

  it("keeps the last good copy when main holds an invalid file or answers with an error", async () => {
    answer(yaml("done"));
    answer(yaml("shipped"));
    answer(yaml("building"), 404);
    const load = loader();

    await load();
    clock = 6 * 60_000;
    expect(await statusOf(load)).toBe("done");
    clock = 12 * 60_000;
    expect(await statusOf(load)).toBe("done");
    expect(fetch).toHaveBeenCalledTimes(3);
  });

  it("tries again after a fetch that throws before it starts", async () => {
    fetch.mockImplementationOnce(() => {
      throw new TypeError("invalid url");
    });
    answer(yaml("done"));
    const load = loader();

    expect(await statusOf(load)).toBe("planned");
    clock = 5 * 60_000;
    expect(await statusOf(load)).toBe("done");
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("serves the copy from the build until a fetch succeeds", async () => {
    fetch.mockRejectedValueOnce(new TypeError("fetch failed"));
    answer(yaml("done"));
    const load = loader();

    expect(await statusOf(load)).toBe("planned");
    clock = 2 * 60_000;
    expect(await statusOf(load)).toBe("planned");
    clock = 5 * 60_000;
    expect(await statusOf(load)).toBe("done");
  });
});
