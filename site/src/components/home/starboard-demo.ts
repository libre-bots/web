export type MessageId = "m1" | "m2" | "m3" | "m4";
export type ReactionKind = "star" | "minus";

export interface DemoMessage {
  id: MessageId;
  who: string;
  avatar: string;
  time: string;
  text: string;
  stars: number;
  minuses: number;
  gif?: boolean;
  own?: boolean;
}

export type Reactions = Record<MessageId, Record<ReactionKind, boolean>>;

export interface Board {
  reactions: Reactions;
  autoStar: boolean;
}

export type BoardChange = { kind: "added" | "gone"; message: DemoMessage; count: number };

export const REQUIRED_STARS = 3;

export const MESSAGES: readonly DemoMessage[] = [
  {
    id: "m1",
    who: "mira",
    avatar: "#85b7eb",
    time: "10:02",
    text: "the cat learned to open the fridge. we are no longer in charge of this house",
    stars: 2,
    minuses: 0,
  },
  {
    id: "m2",
    who: "zoe",
    avatar: "#ed93b1",
    time: "10:05",
    text: "when the build passes on the first try",
    stars: 2,
    minuses: 0,
    gif: true,
  },
  {
    id: "m3",
    who: "you",
    avatar: "#ceda84",
    time: "10:07",
    text: "pineapple on pizza is good and I will not be taking questions",
    stars: 1,
    minuses: 2,
    own: true,
  },
  {
    id: "m4",
    who: "kai",
    avatar: "#5dcaa5",
    time: "10:09",
    text: "game night on friday. bring snacks, not excuses",
    stars: 1,
    minuses: 0,
  },
];

// Another member stars the first message a few seconds in.
const AUTO_STARRED: MessageId = "m1";

export function noReactions(): Reactions {
  return {
    m1: { star: false, minus: false },
    m2: { star: false, minus: false },
    m3: { star: false, minus: false },
    m4: { star: false, minus: false },
  };
}

export function toggleReaction(reactions: Reactions, id: MessageId, kind: ReactionKind): Reactions {
  return { ...reactions, [id]: { ...reactions[id], [kind]: !reactions[id][kind] } };
}

/** The star count Discord shows under the message, the visitor's own star included. */
export function shownStars(board: Board, message: DemoMessage): number {
  const auto = board.autoStar && message.id === AUTO_STARRED ? 1 : 0;
  return message.stars + auto + Number(board.reactions[message.id].star);
}

export function shownMinuses(board: Board, message: DemoMessage): number {
  return message.minuses + Number(board.reactions[message.id].minus);
}

/** The count the starboard goes by: stars minus minuses, without the author's own reactions. */
export function countedStars(board: Board, message: DemoMessage): number {
  const auto = board.autoStar && message.id === AUTO_STARRED ? 1 : 0;
  const { star, minus } = board.reactions[message.id];
  const visitor = message.own ? 0 : Number(star) - Number(minus);
  return message.stars + auto - message.minuses + visitor;
}

export function boardPosts(board: Board): DemoMessage[] {
  return MESSAGES.filter((message) => countedStars(board, message) >= REQUIRED_STARS);
}

/** The first message that landed on or left the board between two states, if any. */
export function boardChange(before: Board, after: Board): BoardChange | null {
  const was = new Set(boardPosts(before).map((message) => message.id));
  const now = boardPosts(after);
  const added = now.find((message) => !was.has(message.id));
  if (added) return { kind: "added", message: added, count: countedStars(after, added) };
  const gone = MESSAGES.find((message) => was.has(message.id) && !now.includes(message));
  if (gone) return { kind: "gone", message: gone, count: countedStars(after, gone) };
  return null;
}

export function boardChangeText({ kind, message, count }: BoardChange): string {
  return kind === "added"
    ? `${message.who}'s message has ${count} stars, so it is on #starboard now.`
    : `${message.who}'s message is down to ${count}. It left the board.`;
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
