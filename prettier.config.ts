import type { Config } from "prettier";

export default {
  printWidth: 120,
  plugins: ["prettier-plugin-svelte", "prettier-plugin-astro"],
  overrides: [
    { files: "*.svelte", options: { parser: "svelte" } },
    { files: "*.astro", options: { parser: "astro" } },
  ],
} satisfies Config;
