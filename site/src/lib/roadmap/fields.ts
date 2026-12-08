import { BOTS, type BotSlug } from "@librebots/ui/bots";

export const STATUSES = ["planned", "building", "done"] as const;
export type Status = (typeof STATUSES)[number];

export type RoadmapBot = BotSlug | "every";
export const ROADMAP_BOTS: readonly RoadmapBot[] = [...BOTS.map((bot) => bot.slug), "every"];
