import {
  netCount,
  react as countReaction,
  type Board as CountingBoard,
  type Counting,
  type Reactions,
} from "../../lib/starboard-counting";

export type MessageId = "m1" | "m2" | "m3" | "m4";
export type ReactionKind = "star" | "minus";
export type Board = CountingBoard<MessageId>;

export interface DemoMessage {
  id: MessageId;
  who: string;
  avatar: string;
  time: string;
  text: string;
  gif?: boolean;
}

export const VISITOR = "you";

export const COUNTING: Counting = { required: 3, removeAt: null, star: true, gg: false, minus: true };

export const MESSAGES: readonly DemoMessage[] = [
  {
    id: "m1",
    who: "mira",
    avatar: "#85b7eb",
    time: "10:02",
    text: "the cat learned to open the fridge. we are no longer in charge of this house",
  },
  {
    id: "m2",
    who: "zoe",
    avatar: "#ed93b1",
    time: "10:05",
    text: "when the build passes on the first try",
    gif: true,
  },
  {
    id: "m3",
    who: VISITOR,
    avatar: "#ceda84",
    time: "10:07",
    text: "pineapple on pizza is good and I will not be taking questions",
  },
  {
    id: "m4",
    who: "kai",
    avatar: "#5dcaa5",
    time: "10:09",
    text: "game night on friday. bring snacks, not excuses",
  },
];

const STARTING_REACTIONS: Record<MessageId, Reactions> = {
  m1: { star: ["kai", "zoe"], gg: [], minus: [] },
  m2: { star: ["mira", "kai"], gg: [], minus: [] },
  m3: { star: ["zoe"], gg: [], minus: ["kai", "mira"] },
  m4: { star: ["mira"], gg: [], minus: [] },
};

// Another member stars the first message a few seconds in.
const AUTO_STAR = { id: "m1", by: "bo" } as const;

export function freshBoard(): Board {
  return { reactions: STARTING_REACTIONS, posted: [] };
}

function messageOf(id: MessageId): DemoMessage {
  const found = MESSAGES.find((message) => message.id === id);
  if (!found) throw new Error(`No message ${id}`);
  return found;
}

export function react(board: Board, id: MessageId, kind: ReactionKind, actor = VISITOR): Board {
  const message = messageOf(id);
  return countReaction(board, { id, author: message.who }, actor, kind, COUNTING);
}

export function starFromAnotherMember(board: Board): Board {
  if (board.reactions[AUTO_STAR.id].star.includes(AUTO_STAR.by)) return board;
  return react(board, AUTO_STAR.id, "star", AUTO_STAR.by);
}

export function visitorReacted(board: Board, id: MessageId, kind: ReactionKind): boolean {
  return board.reactions[id][kind].includes(VISITOR);
}

/** The count Discord shows under the message, the author's own reaction included. */
export function shownCount(board: Board, message: DemoMessage, kind: ReactionKind): number {
  return board.reactions[message.id][kind].length;
}

export function countedStars(board: Board, message: DemoMessage): number {
  return netCount(message.who, board.reactions[message.id], COUNTING);
}

export function boardPosts(board: Board): DemoMessage[] {
  return MESSAGES.filter((message) => board.posted.includes(message.id));
}

/** The bot's rotating status, which reports what is on the board. */
export function statusLines(board: Board): string[] {
  const posts = boardPosts(board);
  const stars = posts.reduce((sum, message) => sum + countedStars(board, message), 0);
  return [
    "Watching the stars align",
    stars ? `Playing with ${stars} stars` : "",
    "Competing in the hall of fame",
    posts.length ? `Watching ${posts.length} ${posts.length === 1 ? "starred message" : "starred messages"}` : "",
    "Watching for shooting stars",
  ].filter(Boolean);
}
