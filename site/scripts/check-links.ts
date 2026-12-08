import { spawn } from "node:child_process";
import { readFile } from "node:fs/promises";
import { setTimeout as sleep } from "node:timers/promises";

const PORT = 4399;
const ORIGIN = `http://localhost:${PORT}`;
const SITE = "https://librebots.org";
const STARTS = ["/", "/de/", "/docs/", "/de/docs/", "/roadmap", "/de/roadmap", "/starboard", "/de/starboard"];
// Linked from every page, but their pages are not built yet.
const NOT_BUILT_YET = new Set(
  ["/privacy", "/tickets", "/moderation", "/welcome", "/giveaways", "/community", "/tools"].flatMap((path) => [
    path,
    `/de${path}`,
  ]),
);

const root = new URL("..", import.meta.url);
const server = spawn(process.execPath, ["dist/server/entry.mjs"], {
  cwd: root,
  env: { ...process.env, HOST: "127.0.0.1", PORT: String(PORT) },
  stdio: "ignore",
});

async function waitForServer(): Promise<void> {
  for (let attempt = 0; attempt < 50; attempt++) {
    try {
      await fetch(ORIGIN);
      return;
    } catch {
      await sleep(100);
    }
  }
  throw new Error(`The built site did not start on ${ORIGIN}`);
}

async function sitemapPaths(): Promise<string[]> {
  const sitemap = await readFile(new URL("dist/client/sitemap-0.xml", root), "utf8");
  return [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => new URL(loc ?? "/").pathname);
}

function internalLinks(html: string, page: string): string[] {
  const links: string[] = [];
  for (const [, href] of html.matchAll(/<a\b[^>]*?\shref="([^"]*)"/g)) {
    if (!href || href.startsWith("#") || /^(mailto|tel|javascript):/.test(href)) continue;
    const url = new URL(href.replaceAll("&amp;", "&"), ORIGIN + page);
    if (url.origin === ORIGIN || url.origin === SITE) links.push(url.pathname);
  }
  return links;
}

async function crawl(starts: string[]): Promise<Map<string, string[]>> {
  const linkedFrom = new Map<string, Set<string>>(starts.map((path) => [path, new Set(["(start)"])]));
  const queue = [...starts];
  const broken = new Map<string, string[]>();
  for (let path = queue.shift(); path !== undefined; path = queue.shift()) {
    if (NOT_BUILT_YET.has(path.replace(/\/$/, ""))) continue;
    const response = await fetch(ORIGIN + path);
    if (!response.ok) {
      broken.set(path, [...(linkedFrom.get(path) ?? [])]);
      continue;
    }
    if (!response.headers.get("content-type")?.includes("text/html")) continue;
    for (const link of internalLinks(await response.text(), new URL(response.url).pathname)) {
      if (!linkedFrom.has(link)) {
        linkedFrom.set(link, new Set());
        queue.push(link);
      }
      linkedFrom.get(link)?.add(path);
    }
  }
  console.log(`Checked ${linkedFrom.size} internal links.`);
  return broken;
}

try {
  await waitForServer();
  const broken = await crawl([...new Set([...STARTS, ...(await sitemapPaths())])]);
  for (const [path, pages] of broken) console.error(`Broken: ${path}, linked from ${pages.join(", ")}`);
  process.exitCode = broken.size > 0 ? 1 : 0;
} finally {
  server.kill();
}
