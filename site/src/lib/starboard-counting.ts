export type Emoji = "star" | "gg" | "minus";

export type Reactions = Record<Emoji, readonly string[]>;

/** The counting settings of a board, as `/settings` sets them. */
export interface Counting {
  required: number;
  /** The count at which a post leaves the board again; `null` follows one below `required`. */
  removeAt: number | null;
  star: boolean;
  gg: boolean;
  minus: boolean;
}

export interface Board<Id extends string> {
  reactions: Record<Id, Reactions>;
  posted: readonly Id[];
}

export interface CountedMessage<Id extends string> {
  id: Id;
  author: string;
}

export const NO_REACTIONS: Reactions = { star: [], gg: [], minus: [] };

export function removalCount(counting: Counting): number {
  return counting.removeAt ?? counting.required - 1;
}

/** Everyone who reacted with a counting emoji, once each, less the minus reactions; the author never counts. */
export function netCount(author: string, reactions: Reactions, counting: Counting): number {
  const others = (people: readonly string[]) => people.filter((person) => person !== author);
  const positive = new Set([
    ...(counting.star ? others(reactions.star) : []),
    ...(counting.gg ? others(reactions.gg) : []),
  ]);
  return positive.size - (counting.minus ? others(reactions.minus).length : 0);
}

/** Toggles `actor`'s reaction; only a reaction that counts moves the message on or off the board. */
export function react<Id extends string>(
  board: Board<Id>,
  message: CountedMessage<Id>,
  actor: string,
  emoji: Emoji,
  counting: Counting,
): Board<Id> {
  const before = board.reactions[message.id];
  const had = before[emoji].includes(actor);
  const after = {
    ...before,
    [emoji]: had ? before[emoji].filter((person) => person !== actor) : [...before[emoji], actor],
  };
  const reactions = { ...board.reactions, [message.id]: after };
  if (!counting[emoji] || actor === message.author) return { reactions, posted: board.posted };

  const count = netCount(message.author, after, counting);
  const posted = board.posted.includes(message.id);
  if (posted && count <= removalCount(counting)) {
    return { reactions, posted: board.posted.filter((id) => id !== message.id) };
  }
  if (!posted && count >= counting.required) return { reactions, posted: [...board.posted, message.id] };
  return { reactions, posted: board.posted };
}
