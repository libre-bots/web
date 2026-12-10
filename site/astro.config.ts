import { satteri } from "@astrojs/markdown-satteri";
import node from "@astrojs/node";
import starlight from "@astrojs/starlight";
import svelte from "@astrojs/svelte";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import starlightSidebarTopics from "starlight-sidebar-topics";
import { CODE_THEME } from "./src/lib/docs/code-theme";
import { slashCommands } from "./src/lib/docs/slash-commands";
import { SIDEBAR_TOPICS } from "./src/lib/docs/topics";

const movedPages = {
  "/docs/general": "/docs/getting-started/",
  ...Object.fromEntries(
    ["general", "getting-started"].flatMap((folder) => [
      [`/docs/${folder}/add-a-bot`, "/docs/getting-started/#add-it"],
      [`/docs/${folder}/permissions`, "/docs/getting-started/#add-it"],
      [`/docs/${folder}/info`, "/docs/getting-started/every-bot/#info"],
      [`/docs/${folder}/privacy`, "/docs/getting-started/every-bot/#privacy"],
      [`/docs/${folder}/languages`, "/docs/getting-started/every-bot/#language"],
    ]),
  ),
  "/docs/starboard/getting-started": "/docs/starboard/",
};

export default defineConfig({
  site: "https://librebots.org",
  adapter: node({ mode: "standalone" }),
  redirects: Object.fromEntries(
    Object.entries(movedPages).flatMap(([from, to]) => [
      [from, to],
      [`/de${from}`, `/de${to}`],
    ]),
  ),
  markdown: {
    // `## Überschrift {#english-id}` keeps anchors that other pages link to the same in every language.
    processor: satteri({ features: { attributes: true }, hastPlugins: [slashCommands] }),
  },
  integrations: [
    svelte({ compilerOptions: { runes: true } }),
    starlight({
      // Starlight builds Astro's `i18n` from these; with Astro's own, German Markdown gets English anchor labels.
      locales: { root: { label: "English", lang: "en" }, de: { label: "Deutsch", lang: "de" } },
      disable404Route: true,
      favicon: "/favicon.svg",
      head: [
        { tag: "link", attrs: { rel: "icon", href: "/favicon-32.png", type: "image/png", sizes: "32x32" } },
        { tag: "link", attrs: { rel: "apple-touch-icon", href: "/apple-touch-icon.png" } },
      ],
      title: "Libre Bots",
      editLink: { baseUrl: "https://github.com/libre-bots/web/edit/main/site/" },
      customCss: ["./src/styles/docs.css"],
      routeMiddleware: "./src/lib/docs/route-data.ts",
      components: {
        Footer: "./src/components/docs/Footer.astro",
        Header: "./src/components/docs/Header.astro",
        PageTitle: "./src/components/docs/PageTitle.astro",
        Sidebar: "./src/components/docs/Sidebar.astro",
        ThemeProvider: "./src/components/docs/ThemeProvider.astro",
        ThemeSelect: "./src/components/docs/ThemeSelect.astro",
      },
      expressiveCode: {
        themes: [CODE_THEME],
        styleOverrides: {
          borderRadius: "10px",
          borderWidth: "1.5px",
          borderColor: "#2c2c2a",
          codeFontFamily: "var(--sl-font-mono)",
          codeFontSize: "0.875rem",
          codeLineHeight: "1.85",
          uiFontFamily: "var(--sl-font-mono)",
          uiFontSize: "0.75rem",
          frames: {
            frameBoxShadowCssValue: "none",
            editorTabBarBackground: "#2c2c2a",
            editorActiveTabBackground: "#2c2c2a",
            editorActiveTabForeground: "#f1efe8",
            editorActiveTabIndicatorTopColor: "transparent",
            editorActiveTabIndicatorBottomColor: "transparent",
            editorTabBarBorderBottomColor: "#2c2c2a",
            terminalTitlebarBackground: "#2c2c2a",
            terminalTitlebarForeground: "#f1efe8",
            terminalTitlebarBorderBottomColor: "#2c2c2a",
            inlineButtonForeground: "#f1efe8",
            inlineButtonBorder: "#5f5e5a",
          },
        },
      },
      plugins: [starlightSidebarTopics(SIDEBAR_TOPICS.map(({ label, link, items }) => ({ label, link, items })))],
    }),
  ],
  vite: { plugins: [tailwindcss()], ssr: { noExternal: ["@librebots/ui", /^@fontsource-variable\//] } },
});
