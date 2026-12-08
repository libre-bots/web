import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { createServer, type AddressInfo } from "node:net";
import { setTimeout as sleep } from "node:timers/promises";

const HOST = "127.0.0.1";
const PORT = await freePort();
const ORIGIN = `http://${HOST}:${PORT}`;
const SITE = "https://librebots.org";
const STARTS = [
  "/",
  "/de/",
  "/docs/",
  "/de/docs/",
  "/roadmap",
  "/de/roadmap",
  "/starboard",
  "/de/starboard",
  "/privacy",
  "/de/privacy",
  "/terms",
  "/de/terms",
];
// Docs pages that moved; their old addresses have to keep working.
const MOVED = [
  "/docs/general/",
  ...["general", "getting-started"].flatMap((folder) =>
    ["add-a-bot", "permissions", "info", "privacy", "languages"].map((page) => `/docs/${folder}/${page}/`),
  ),
  "/docs/starboard/getting-started/",
].flatMap((path) => [path, `/de${path}`]);
// Linked from every page, but their pages are not built yet.
const NOT_BUILT_YET = new Set(
  ["/tickets", "/moderation", "/welcome", "/giveaways", "/community", "/tools"].flatMap((path) => [path, `/de${path}`]),
);

const root = new URL("..", import.meta.url);
const sitemap = await readFile(new URL("dist/client/sitemap-0.xml", root), "utf8");
const server = spawn(process.execPath, ["dist/server/entry.mjs"], {
  cwd: root,
  env: { ...process.env, HOST, PORT: String(PORT) },
  stdio: ["ignore", "ignore", "inherit"],
});
let exited = false;
server.on("exit", () => {
  exited = true;
});

async function freePort(): Promise<number> {
  const probe = createServer().listen(0, HOST);
  await once(probe, "listening");
  const { port } = probe.address() as AddressInfo;
  probe.close();
  await once(probe, "close");
  return port;
}

// Serving our own sitemap proves the answer comes from this build, not from another service on the port.
async function waitForServer(): Promise<void> {
  for (let attempt = 0; attempt < 50 && !exited; attempt++) {
    try {
      const response = await fetch(`${ORIGIN}/sitemap-0.xml`);
      if (response.ok && (await response.text()) === sitemap) return;
      throw new Error(`${ORIGIN} does not serve this build's sitemap`);
    } catch (error) {
      if (!(error instanceof TypeError)) throw error;
      await sleep(100);
    }
  }
  throw new Error(
    exited ? "The built site exited before it served a page" : `The built site did not start on ${ORIGIN}`,
  );
}

function sitemapPaths(): string[] {
  return [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => new URL(loc ?? "/").pathname);
}

function internalLinks(html: string, page: string): URL[] {
  const links: URL[] = [];
  for (const [, href] of html.matchAll(/<a\b[^>]*?\shref="([^"]*)"/g)) {
    if (!href || /^(mailto|tel|javascript):/.test(href)) continue;
    const url = new URL(href.replaceAll("&amp;", "&"), ORIGIN + page);
    if (url.origin === ORIGIN || url.origin === SITE) links.push(url);
  }
  return links;
}

async function crawl(starts: string[]): Promise<Map<string, string[]>> {
  const linkedFrom = new Map<string, Set<string>>(starts.map((path) => [path, new Set(["(start)"])]));
  const queue = [...starts];
  const broken = new Map<string, string[]>();
  const ids = new Map<string, Set<string>>();
  const fragments = new Map<string, Set<string>>();
  for (let path = queue.shift(); path !== undefined; path = queue.shift()) {
    if (NOT_BUILT_YET.has(path.replace(/\/$/, ""))) continue;
    const response = await fetch(ORIGIN + path);
    if (!response.ok) {
      broken.set(path, [...(linkedFrom.get(path) ?? [])]);
      continue;
    }
    if (!response.headers.get("content-type")?.includes("text/html")) continue;
    const html = await response.text();
    ids.set(path, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id ?? "")));
    for (const { pathname: link, hash } of internalLinks(html, new URL(response.url).pathname)) {
      if (hash) fragments.set(link + hash, (fragments.get(link + hash) ?? new Set()).add(path));
      if (!linkedFrom.has(link)) {
        linkedFrom.set(link, new Set());
        queue.push(link);
      }
      linkedFrom.get(link)?.add(path);
    }
  }
  for (const [target, pages] of fragments) {
    const [link = "", id = ""] = target.split("#");
    if (ids.get(link)?.has(decodeURIComponent(id)) === false) broken.set(target, [...pages]);
  }
  console.log(`Checked ${linkedFrom.size} internal links and ${fragments.size} links to a section.`);
  return broken;
}

try {
  await waitForServer();
  const broken = await crawl([...new Set([...STARTS, ...MOVED, ...sitemapPaths()])]);
  for (const [path, pages] of broken) console.error(`Broken: ${path}, linked from ${pages.join(", ")}`);
  process.exitCode = broken.size > 0 ? 1 : 0;
} finally {
  server.kill();
}
