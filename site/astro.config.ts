import node from "@astrojs/node";
import starlight from "@astrojs/starlight";
import svelte from "@astrojs/svelte";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://librebots.org",
  adapter: node({ mode: "standalone" }),
  i18n: {
    defaultLocale: "en",
    locales: ["en", "de"],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [svelte({ compilerOptions: { runes: true } }), starlight({ title: "Libre Bots" })],
  vite: { plugins: [tailwindcss()], ssr: { noExternal: ["@librebots/ui", /^@fontsource-variable\//] } },
});
