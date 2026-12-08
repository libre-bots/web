import { docsLoader } from "@astrojs/starlight/loaders";
import { docsSchema } from "@astrojs/starlight/schema";
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { legalSchema } from "./lib/legal/schema";

export const collections = {
  docs: defineCollection({ loader: docsLoader(), schema: docsSchema() }),
  legal: defineCollection({ loader: glob({ pattern: "*/*.md", base: "./src/content/legal" }), schema: legalSchema }),
};
