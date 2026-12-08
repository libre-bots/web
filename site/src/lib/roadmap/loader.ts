import starting from "../../../../roadmap/roadmap.yaml?raw";
import { ROADMAP_URL } from "../../config";
import { parseRoadmap, type Roadmap } from "./schema";

export interface RoadmapLoaderOptions {
  url: string;
  starting: string;
  maxAgeMs?: number;
  timeoutMs?: number;
  fetch?: typeof globalThis.fetch;
  now?: () => number;
}

/**
 * Returns a function that gives the roadmap at `url`, fetched at most once per `maxAgeMs`.
 * A failed fetch or an invalid file keeps the last good copy, or `starting` when there is none yet.
 */
export function createRoadmapLoader({
  url,
  starting,
  maxAgeMs = 5 * 60_000,
  timeoutMs = 4000,
  fetch = globalThis.fetch,
  now = Date.now,
}: RoadmapLoaderOptions): () => Promise<Roadmap> {
  let good: Roadmap | undefined;
  let checkedAt = -Infinity;
  let refreshing: Promise<Roadmap> | undefined;

  async function refresh(): Promise<Roadmap> {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
      if (!response.ok) throw new Error(`${url} answered ${response.status}`);
      good = parseRoadmap(await response.text());
    } catch (error) {
      console.warn("Serving the last good roadmap:", error);
      good ??= parseRoadmap(starting);
    } finally {
      checkedAt = now();
      refreshing = undefined;
    }
    return good;
  }

  return () => {
    if (good && now() - checkedAt < maxAgeMs) return Promise.resolve(good);
    // Deferred so refreshing is set before a synchronously throwing fetch clears it.
    return (refreshing ??= Promise.resolve().then(refresh));
  };
}

// In development the page shows the local file, so a status change can be checked before it reaches main.
export const loadRoadmap = import.meta.env.DEV
  ? async () => parseRoadmap(starting)
  : createRoadmapLoader({ url: ROADMAP_URL, starting });
