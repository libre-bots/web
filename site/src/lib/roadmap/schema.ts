import { z } from "astro/zod";
import { parse } from "yaml";
import { ROADMAP_BOTS, STATUSES } from "./fields";

const feature = z.strictObject({
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "ids are lower case words joined by hyphens"),
  bot: z.enum(ROADMAP_BOTS),
  group: z.string().trim().min(1),
  name: z.string().trim().min(1),
  description: z.string().trim().min(1),
  status: z.enum(STATUSES),
});

const roadmap = z
  .strictObject({ features: z.array(feature).min(1) })
  .refine(({ features }) => new Set(features.map(({ id }) => id)).size === features.length, {
    message: "every feature needs its own id",
  });

export type Feature = z.infer<typeof feature>;
export type Roadmap = z.infer<typeof roadmap>;

/** Parses and validates the text of `roadmap/roadmap.yaml`; throws when it is not a valid roadmap. */
export function parseRoadmap(text: string): Roadmap {
  return roadmap.parse(parse(text));
}
