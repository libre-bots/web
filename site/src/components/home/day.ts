import { findBot, type Bot, type BotSlug, type Locale } from "@librebots/ui/bots";
import { HOME_COPY } from "./copy";

export const DAY_START = 7 * 60;
export const DAY_END = 24 * 60 - 1;
export const DAY_STEP = 3;

interface DayEvent {
  time: number;
  bot: BotSlug;
  text: string;
}

export const DAY: Record<Locale, readonly DayEvent[]> = {
  en: [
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
  ],
  de: [
    {
      time: 482,
      bot: "welcome",
      text: "ada ist über kais Einladung beigetreten. Captcha bestanden, Rolle „Mitglied“ vergeben, Begrüßung in #willkommen gepostet.",
    },
    {
      time: 570,
      bot: "tools",
      text: "Ein neues Video auf dem Kanal, dem dein Server folgt. Gepostet in #videos, mit Rollen-Ping.",
    },
    {
      time: 674,
      bot: "moderation",
      text: "Eine Welle nagelneuer Konten. Raid-Modus an: Beitritte angehalten, #allgemein gesperrt, Mods gepingt.",
    },
    {
      time: 698,
      bot: "moderation",
      text: "Raid vorbei. Ein Mod hat die Welle mit einem Befehl weggeräumt und die Kanäle entsperrt.",
    },
    {
      time: 785,
      bot: "tickets",
      text: "ada hat ein Ticket wegen einer fehlenden Rolle geöffnet. kai hat es übernommen und gelöst; das Transkript ging an #ticket-logs.",
    },
    {
      time: 960,
      bot: "giveaways",
      text: "Das Tassen-Gewinnspiel ist vorbei. Gezogen wurde nur aus gültigen Losen. Holt bis morgen niemand den Preis ab, wird neu gelost.",
    },
    {
      time: 1110,
      bot: "community",
      text: "Umfrage beendet: Filmabend gewinnt. Die Anmeldung ist offen, mit Warteliste, wenn die Plätze weg sind.",
    },
    { time: 1245, bot: "community", text: "ada hat Level 10 erreicht und die Rolle „Stammgast“ bekommen." },
    {
      time: 1337,
      bot: "starboard",
      text: "zoes Build-GIF hat seinen dritten Stern bekommen. Jetzt ist es in #starboard und läuft dort in Dauerschleife.",
    },
    {
      time: 1420,
      bot: "tools",
      text: "Die Regeln in #start-hier sind wieder ans Ende des Kanals gerutscht. Sticky, wie gewünscht.",
    },
  ],
};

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
export function notificationsAt(minutes: number, locale: Locale): Notification[] {
  return DAY[locale]
    .filter(({ time }) => time <= minutes)
    .slice(-FADE.length)
    .reverse()
    .map(({ time, bot, text }, age) => ({
      time,
      clock: clockAt(time),
      bot: findBot(bot, locale),
      text,
      opacity: FADE[age] ?? 0,
    }));
}

export function nextNotice(minutes: number, locale: Locale): string {
  const next = DAY[locale].find(({ time }) => time > minutes);
  const copy = HOME_COPY[locale].day;
  return next ? copy.next(findBot(next.bot).name, clockAt(next.time)) : copy.end(clockAt(DAY_START));
}

/** One frame of playback, wrapping from the end of the day back to its start. */
export function advanceDay(minutes: number): number {
  return minutes + DAY_STEP > DAY_END ? DAY_START : minutes + DAY_STEP;
}

export function clampDay(minutes: number): number {
  return Math.max(DAY_START, Math.min(DAY_END, Math.round(minutes)));
}
