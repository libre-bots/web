import type { Locale } from "@librebots/ui/bots";
import {
  netCount,
  removalCount,
  type Board,
  type Counting,
  type Emoji,
  type Reactions,
} from "../../lib/starboard-counting";
import { STARBOARD_COPY } from "./copy";

export type MessageId = "m1" | "m2" | "m3" | "m4";
export type SimulatorBoard = Board<MessageId>;

export interface SimulatorMessage {
  id: MessageId;
  who: string;
  time: string;
  gif?: boolean;
  mention?: string;
  /** Who the message answers; the quote comes from the page's copy. */
  replyTo?: string;
}

export const VISITOR = "you";
export const EMOJIS: readonly Emoji[] = ["star", "gg", "minus"];
export const MAX_REQUIRED = 1000;

export const AVATARS: Record<string, string> = {
  mira: "#85b7eb",
  zoe: "#ed93b1",
  kai: "#5dcaa5",
  [VISITOR]: "#ceda84",
};

export const MESSAGES: readonly SimulatorMessage[] = [
  { id: "m1", who: "mira", time: "10:02" },
  { id: "m2", who: "zoe", time: "10:05", gif: true },
  { id: "m3", who: "kai", time: "10:06", replyTo: "mira", mention: "@mira" },
  { id: "m4", who: VISITOR, time: "10:07" },
];

const STARTING_REACTIONS: Record<MessageId, Reactions> = {
  m1: { star: ["kai", "jun"], gg: [], minus: [] },
  m2: { star: ["mira", "bo"], gg: ["kai", "jun"], minus: [] },
  m3: { star: ["ada"], gg: [], minus: [] },
  m4: { star: ["ada"], gg: [], minus: ["bo", "jun"] },
};

/** What the regulars do once the simulator comes into view, one step at a time. */
export const CROWD: readonly (readonly [actor: string, id: MessageId, emoji: Emoji])[] = [
  ["ada", "m1", "star"],
  ["mira", "m3", "star"],
  ["jun", "m1", "minus"],
  ["zoe", "m3", "star"],
  ["bo", "m1", "star"],
  ["ada", "m2", "star"],
];

export const STARTING_COUNTING: Counting = { required: 3, removeAt: null, star: true, gg: false, minus: true };

export function startingBoard(): SimulatorBoard {
  return { reactions: STARTING_REACTIONS, posted: [] };
}

export function messageOf(id: MessageId): SimulatorMessage {
  const found = MESSAGES.find((message) => message.id === id);
  if (!found) throw new Error(`No message ${id}`);
  return found;
}

export function postCount(board: SimulatorBoard, message: SimulatorMessage, counting: Counting): number {
  return netCount(message.who, board.reactions[message.id], counting);
}

export function boardStars(board: SimulatorBoard, counting: Counting): number {
  return board.posted.reduce((sum, id) => sum + Math.max(0, postCount(board, messageOf(id), counting)), 0);
}

export function lowerRequired(counting: Counting): Counting {
  const required = Math.max(1, counting.required - 1);
  const removeAt = counting.removeAt !== null && counting.removeAt >= required ? required - 1 : counting.removeAt;
  return { ...counting, required, removeAt };
}

export function raiseRequired(counting: Counting): Counting {
  return { ...counting, required: Math.min(MAX_REQUIRED, counting.required + 1) };
}

export function lowerRemoval(counting: Counting): Counting {
  return { ...counting, removeAt: Math.max(0, removalCount(counting) - 1) };
}

export function raiseRemoval(counting: Counting): Counting {
  return { ...counting, removeAt: Math.min(counting.required - 1, removalCount(counting) + 1) };
}

/** Switches an emoji on or off; the star and the gg emoji can't both be off. */
export function toggleEmoji(counting: Counting, emoji: Emoji): Counting {
  if ((emoji === "star" && !counting.gg) || (emoji === "gg" && !counting.star)) return counting;
  return { ...counting, [emoji]: !counting[emoji] };
}

/** The bot's rotating status, which reports what is on the board. */
export function statusLines(servers: string, posts: number, stars: number, locale: Locale): string[] {
  const status = STARBOARD_COPY[locale].status;
  return [
    status.servers(servers),
    status.align,
    posts ? status.posts(posts) : "",
    stars ? status.stars(stars) : "",
    status.hall,
    status.shooting,
  ].filter(Boolean);
}

export function quip(index: number, counting: Counting, locale: Locale): string {
  return (STARBOARD_COPY[locale].hero.quips[index] ?? "")
    .replace("{R}", String(counting.required))
    .replace("{X}", String(removalCount(counting)));
}

/** The quip after `index`; the greeting only comes once. */
export function nextQuip(index: number): number {
  return (index % (STARBOARD_COPY.en.hero.quips.length - 1)) + 1;
}
