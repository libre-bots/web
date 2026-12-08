import { findBot, type Bot, type BotSlug } from "@librebots/ui/bots";

export const DAY_START = 7 * 60;
export const DAY_END = 24 * 60 - 1;
export const DAY_STEP = 3;

export const DAY: readonly { time: number; bot: BotSlug; text: string }[] = [
  {
    time: 482,
    bot: "welcome",
    text: "ada joined through kai's invite. Captcha passed, Member role given, hello posted in #welcome.",
  },
  {
    time: 570,
    bot: "tools",
    text: "A new video on the channel your server follows. Posted to #videos, with the role ping.",
  },
  {
    time: 674,
    bot: "moderation",
    text: "A burst of brand-new accounts. Raid mode on: joins held, #general locked, mods pinged.",
  },
  {
    time: 698,
    bot: "moderation",
    text: "Raid over. A mod cleaned up the wave with one command and unlocked the channels.",
  },
  {
    time: 785,
    bot: "tickets",
    text: "ada opened a ticket about a missing role. kai claimed it and fixed it; the transcript went to #ticket-logs.",
  },
  {
    time: 960,
    bot: "giveaways",
    text: "The mug giveaway ended. Winner drawn from eligible entries only. Unclaimed by tomorrow, it rerolls.",
  },
  {
    time: 1110,
    bot: "community",
    text: "Poll closed: movie night won. Sign-ups are open, with a waitlist once the seats are gone.",
  },
  { time: 1245, bot: "community", text: "ada reached level 10 and picked up the Regular role." },
  {
    time: 1337,
    bot: "starboard",
    text: "zoe's build-passed GIF got its third star. It's on #starboard now, still looping.",
  },
  {
    time: 1420,
    bot: "tools",
    text: "The rules message in #start-here slid back to the bottom of the channel. Sticky, as asked.",
  },
];

const FADE = [1, 0.8, 0.55, 0.3];

export interface Notification {
  time: number;
  clock: string;
  bot: Bot;
  text: string;
  opacity: number;
}

export function clockAt(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

/** The notifications shown at a time of day: the latest four, newest first and fading with age. */
export function notificationsAt(minutes: number): Notification[] {
  return DAY.filter(({ time }) => time <= minutes)
    .slice(-FADE.length)
    .reverse()
    .map(({ time, bot, text }, age) => ({
      time,
      clock: clockAt(time),
      bot: findBot(bot),
      text,
      opacity: FADE[age] ?? 0,
    }));
}

export function nextNotice(minutes: number): string {
  const next = DAY.find(({ time }) => time > minutes);
  return next
    ? `next: ${findBot(next.bot).name} at ${clockAt(next.time)}`
    : `that was the day. Playing on starts it again at ${clockAt(DAY_START)}.`;
}

/** One frame of playback, wrapping from the end of the day back to its start. */
export function advanceDay(minutes: number): number {
  return minutes + DAY_STEP > DAY_END ? DAY_START : minutes + DAY_STEP;
}

export function clampDay(minutes: number): number {
  return Math.max(DAY_START, Math.min(DAY_END, Math.round(minutes)));
}
