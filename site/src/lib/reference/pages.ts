import { HUB, HUB_ROOT, hubPages, type HubPage, type HubReference } from "./hub";
import { KIT, KIT_ROOT, kitMethods, kitModulePath, kitSymbolId, type KitModule, type KitReference } from "./kit";

export interface Heading {
  depth: number;
  slug: string;
  text: string;
}

export type ReferencePage =
  | { kind: "kit-index"; path: string; title: string }
  | { kind: "kit-module"; path: string; title: string; module: KitModule }
  | { kind: "hub-index"; path: string; title: string }
  | { kind: "hub-page"; path: string; title: string; page: HubPage };

/** Every reference page, by its path below `/docs/reference/`. */
export function referencePages(kit: KitReference = KIT, hub: HubReference = HUB): ReferencePage[] {
  return [
    { kind: "kit-index", path: "kit", title: "Kit" },
    ...kit.modules.map((module) => ({
      kind: "kit-module" as const,
      path: `kit/${kitModulePath(kit, module).replace(/\/$/, "")}`,
      title: module.path,
      module,
    })),
    { kind: "hub-index", path: "hub", title: "Hub" },
    ...hubPages(hub).map((page) => ({
      kind: "hub-page" as const,
      path: `hub/${page.path.replace(/\/$/, "")}`,
      title: page.title,
      page,
    })),
  ];
}

/** The page's headings for the table of contents, matching the ids the page's components give them. */
export function referenceHeadings(page: ReferencePage, kit: KitReference = KIT, hub: HubReference = HUB): Heading[] {
  const heading = (depth: number, slug: string, text = slug) => ({ depth, slug, text });
  switch (page.kind) {
    case "kit-index":
      return [heading(2, "install", "Install"), heading(2, kit.package), heading(2, "extensions", "Extensions")];
    case "hub-index":
      return [
        heading(2, "authentication", "Authentication"),
        heading(2, "python-client", "Python client"),
        ...hub.packages.map(({ name }) => heading(2, name)),
      ];
    case "kit-module":
      return page.module.symbols.flatMap((symbol) => [
        heading(2, kitSymbolId(symbol)),
        ...(symbol.kind === "class"
          ? kitMethods(symbol).map((method) => heading(3, kitSymbolId(method, symbol), method.name))
          : []),
      ]);
    case "hub-page": {
      const { service, messages, enums } = page.page;
      const section = (slug: string, text: string, items: Heading[]) =>
        items.length === 0 ? [] : [heading(2, slug, text), ...items];
      return [
        ...section(
          "rpcs",
          "RPCs",
          (service?.methods ?? []).map(({ name }) => heading(3, `${service?.name}.${name}`, name)),
        ),
        ...section(
          "messages",
          "Messages",
          messages.map(({ name }) => heading(3, name)),
        ),
        ...section(
          "enums",
          "Enums",
          enums.map(({ name }) => heading(3, name)),
        ),
      ];
    }
  }
}

/** The Reference topic's sidebar: the kit's modules and extensions, the hub's services by package. */
export function referenceSidebar(kit: KitReference = KIT, hub: HubReference = HUB) {
  const link = (label: string, href: string) => ({ label, link: href });
  const modules = (kind: KitModule["kind"]) =>
    kit.modules
      .filter((module) => module.kind === kind)
      .map((module) => link(module.path.split(".").at(-1) ?? module.path, `${KIT_ROOT}${kitModulePath(kit, module)}`));
  const pages = hubPages(hub);
  return [
    {
      label: "Kit",
      badge: { text: "Python", class: "lb-badge-hint" },
      items: [
        link("Overview", KIT_ROOT),
        { label: "Modules", items: modules("module") },
        { label: "Extensions", items: modules("extension") },
      ],
    },
    {
      label: "Hub",
      badge: { text: "gRPC", class: "lb-badge-hint" },
      items: [
        link("Overview", HUB_ROOT),
        ...hub.packages.map((pkg) => ({
          label: pkg.name,
          items: pages
            .filter((page) => page.package === pkg)
            .map((page) => link(page.service === null ? "Other types" : page.title, `${HUB_ROOT}${page.path}`)),
        })),
      ],
    },
  ];
}
