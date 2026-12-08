import { removalCount, type Counting } from "../../lib/starboard-counting";

const QUIPS = [
  "Hi. I'm the star. Poke me, or scroll down and star something real.",
  "Pokes are like bot reactions: I notice them, and I count none of them.",
  "At {R} stars I post it. At {X} it leaves. Fair is fair.",
  "I keep ids and counts. What you actually wrote stays your business.",
  "Mentions on the board ping nobody. One notification per joke is plenty.",
  "GIFs keep looping on the board. I would never pause a good GIF.",
];

export function quip(index: number, counting: Counting): string {
  return (QUIPS[index] ?? "").replace("{R}", String(counting.required)).replace("{X}", String(removalCount(counting)));
}

/** The quip after `index`; the greeting only comes once. */
export function nextQuip(index: number): number {
  return (index % (QUIPS.length - 1)) + 1;
}

export const DOES_NOW = [
  "A star, or up to 10 of your server's own emojis",
  "Minus emojis count against a message",
  "Posts at the count you pick, leaves again at a lower one",
  "The count on the post follows every reaction",
  "Bots never count; the author only if you allow it",
  "Replies, images and looping GIFs come along; mentions never ping",
  "Age-restricted channels only reach an age-restricted board",
  "/settings panel, in English and German",
];

export const COMING_NEXT: readonly { text: string; building?: boolean }[] = [
  { text: "Edits and deletes follow the original", building: true },
  { text: "Several boards, by channel, role or emoji" },
  { text: "Leaderboards, hall of fame, reward roles" },
  { text: "Blacklists and message filters" },
  { text: "Moderator tools: force, freeze, lock, trash, autostar" },
];

export const QUESTIONS = [
  { question: "Is it really free?", answer: "Yes. There's no premium tier, so nothing is held back for one." },
  {
    question: "Why didn't my own star count?",
    answer: "The author's own reactions only count if the server switches that on in /settings.",
  },
  {
    question: "Does it ping people mentioned in a post?",
    answer: "No. Mentions show on the board and notify nobody.",
  },
  {
    question: "What if the original is edited or deleted?",
    answer: "That's being built right now: the post will follow, if your server wants it to.",
  },
];

export const DOC_TOPICS = [
  {
    slug: "getting-started",
    title: "Getting started",
    text: "Add the bot, pick a channel, done.",
    icon: '<path d="M12 9.5v13l11-6.5z" fill="#ef9f27" stroke="#ef9f27" stroke-width="2" stroke-linejoin="round" />',
  },
  {
    slug: "settings",
    title: "/settings explained",
    text: "Every setting, what it changes.",
    icon: '<path d="M13 8.5L10.5 24.5M20.5 8.5L18 24.5M8 13.5H24M7 19.5H23" stroke="#ef9f27" stroke-width="3.2" stroke-linecap="round" fill="none" />',
  },
  {
    slug: "commands",
    title: "Commands",
    text: "All of them, with their options.",
    icon: '<path d="M19.5 8L12.5 24" stroke="#ef9f27" stroke-width="3.4" stroke-linecap="round" />',
  },
  {
    slug: "troubleshooting",
    title: "Troubleshooting",
    text: "Missing posts, permissions, odd counts.",
    icon: '<circle cx="16" cy="16" r="9" fill="none" stroke="#ef9f27" stroke-width="3" /><path d="M13.4 13.6a2.7 2.7 0 1 1 3.6 2.5c-.7.3-1 .8-1 1.5" fill="none" stroke="#f1efe8" stroke-width="2.4" stroke-linecap="round" /><circle cx="16" cy="21" r="1.4" fill="#f1efe8" />',
  },
];
