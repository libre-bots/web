import { satteri } from "@astrojs/markdown-satteri";
import node from "@astrojs/node";
import starlight from "@astrojs/starlight";
import svelte from "@astrojs/svelte";
import { BOTS } from "@librebots/ui/bots";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { CODE_THEME } from "./src/lib/docs/code-theme";
import { slashCommands } from "./src/lib/docs/slash-commands";

const plannedBots = BOTS.filter((bot) => bot.state === "planned").map((bot) => ({
  label: bot.name,
  link: "/roadmap",
  badge: { text: "planned", class: "lb-badge-planned" },
}));

export default defineConfig({
  site: "https://librebots.org",
  adapter: node({ mode: "standalone" }),
  i18n: {
    defaultLocale: "en",
    locales: ["en", "de"],
    routing: { prefixDefaultLocale: false },
  },
  redirects: {
    "/docs/starboard": "/docs/starboard/getting-started/",
    "/de/docs/starboard": "/de/docs/starboard/getting-started/",
  },
  markdown: { processor: satteri({ hastPlugins: [slashCommands] }) },
  integrations: [
    svelte({ compilerOptions: { runes: true } }),
    starlight({
      favicon: "/favicon.svg",
      head: [
        { tag: "link", attrs: { rel: "icon", href: "/favicon-32.png", type: "image/png", sizes: "32x32" } },
        { tag: "link", attrs: { rel: "apple-touch-icon", href: "/apple-touch-icon.png" } },
      ],
      title: "Libre Bots",
      editLink: { baseUrl: "https://github.com/libre-bots/web/edit/main/site/" },
      customCss: ["./src/styles/docs.css"],
      components: {
        Header: "./src/components/docs/Header.astro",
        PageTitle: "./src/components/docs/PageTitle.astro",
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
      sidebar: [
        { label: "Getting started", slug: "docs/getting-started" },
        {
          label: "Bots",
          items: [
            {
              label: "LibreStarboard",
              items: [
                { label: "Getting started", slug: "docs/starboard/getting-started" },
                { label: "Settings", slug: "docs/starboard/settings" },
                { label: "Commands", slug: "docs/starboard/commands" },
                { label: "Troubleshooting", slug: "docs/starboard/troubleshooting" },
              ],
            },
            ...plannedBots,
          ],
        },
        {
          label: "Self-hosting",
          items: [
            { label: "Guide", slug: "docs/self-hosting" },
            { label: "Configuration", slug: "docs/self-hosting/configuration" },
            { label: "Updating", slug: "docs/self-hosting/updating" },
            { label: "Several machines", slug: "docs/self-hosting/several-machines" },
          ],
        },
        {
          label: "Reference",
          items: [
            { label: "Kit", slug: "docs/reference/kit", badge: { text: "Python", class: "lb-badge-hint" } },
            { label: "Hub", slug: "docs/reference/hub", badge: { text: "gRPC", class: "lb-badge-hint" } },
          ],
        },
      ],
    }),
  ],
  vite: { plugins: [tailwindcss()], ssr: { noExternal: ["@librebots/ui", /^@fontsource-variable\//] } },
});
