import { BOTS, ORG, type BotSlug, type Locale, type Logo } from "@librebots/ui/bots";

export type Channel = "general" | "starboard" | "support" | "mod-log" | "welcome" | "giveaways" | "events" | "roles";

export type PreviewRow =
  | { kind: "post"; count: number; channel: string; who: string; text: string }
  | { kind: "card"; title: string; text: string; buttons: string[] }
  | { kind: "line"; text: string; tag: string }
  | { kind: "bar"; text: string; percent: number }
  | { kind: "buttons"; buttons: string[] };

export type SceneLine =
  | { kind: "user"; who: string; text: string }
  | { kind: "bot"; title: string; text: string; buttons: string[] }
  | { kind: "note"; text: string };

export interface BotContent {
  word: string;
  para: string;
  six: string[];
  keys: string[];
  features: string[];
  rows: PreviewRow[];
}

export interface DesktopIcon {
  logo: Logo;
  outline: string;
  blinkDelay: string;
}

export function eyesAt(top: number): string {
  const eye = (left: number) => `M${left} ${top + 32}a32 32 0 0 1 64 0v85a32 32 0 0 1-64 0Z`;
  return eye(405.5) + eye(554.5);
}

const icon = (body: string, eyesTop: number): Logo => ({ viewBox: "0 0 1024 1024", body, eyes: eyesAt(eyesTop) });

export const ORG_ICON: Logo = { ...ORG.logo, viewBox: "0 0 1024 1024" };

export const BOT_CONTENT: Record<Locale, Record<BotSlug, BotContent>> = {
  en: {
    starboard: {
      word: "a starboard",
      para: "Members react with the board's emoji. Once a message has enough, it's reposted to a board channel with its count and stays in step with the original.",
      six: [
        "A star or your server's own emoji",
        "On the board at the required count",
        "Minus emojis count against",
        "Updates live, leaves below a set count",
        "Bots and the author don't count",
        "GIFs keep looping",
      ],
      keys: [
        "Star a message; at the required count it lands on the board",
        "Minus emojis count against it",
        "Updates live, and leaves again below a set count",
      ],
      features: [
        "A star or your server's own emoji",
        "Edits and deletes follow the original",
        "Bots and the author don't count",
        "Block users, roles or channels",
        "A limit on stars per hour",
        "Display tiers as the count climbs",
        "Attachments re-uploaded, GIFs loop",
        "Several boards by channel, role or emoji",
        "Autostar channels",
        "Leaderboards and a hall of fame",
        "Reward roles for stars",
        "A weekly or monthly best-of post",
        "Force, freeze, lock or trash a post",
        "A pin archive",
        "Export as CSV",
      ],
      rows: [
        { kind: "post", count: 4, channel: "general", who: "mira", text: "the cat learned to open the fridge" },
        { kind: "post", count: 3, channel: "memes", who: "zoe", text: "when the build passes on the first try" },
        { kind: "line", text: "status: Watching for shooting stars", tag: "live" },
      ],
    },
    tickets: {
      word: "tickets",
      para: "Everything a member hands to staff, in one place: questions, reports, applications, a DM to the bot. The transcript stays in your server.",
      six: [
        "Panels, commands, context menu",
        "Modmail by DM",
        "Forms and applications",
        "Claim, transfer, saved replies",
        "Timed and automatic closing",
        "Transcripts in your own channel",
      ],
      keys: [
        "Panels, commands or a DM to the bot",
        "Claim, transfer, saved replies",
        "Transcripts as a file in your own channel",
      ],
      features: [
        "Button and select-menu panels",
        "A message's context menu",
        "Modmail: members DM the bot",
        "Support hours, limits and cooldowns",
        "Questions when a ticket opens",
        "Applications with accept or deny",
        "Reviewer votes and reminders",
        "Priority levels",
        "A private staff thread",
        "Waiting for the member, and snooze",
        "Timed and automatic closing",
        "Reopen",
        "Solved or dismissed",
        "Ratings and an exit survey",
        "Per-staff counts in chat",
      ],
      rows: [
        {
          kind: "card",
          title: "Need a hand?",
          text: "Pick a topic and a private channel opens.",
          buttons: ["Ask a question", "Report a bug"],
        },
        { kind: "line", text: "ticket-ada · claimed by kai", tag: "claimed" },
      ],
    },
    moderation: {
      word: "moderation",
      para: "Keeps the server safe by hand and on its own, and writes down what it did. It builds on Discord's AutoMod instead of fighting it.",
      six: [
        "Numbered cases for every action",
        "A warning ladder",
        "Discord's AutoMod, extended",
        "Raid mode and anti-nuke limits",
        "Reports and appeals",
        "Logs posted, stored nowhere",
      ],
      keys: [
        "Every action a numbered case",
        "Discord's AutoMod, set up and extended",
        "Raid mode, and limits that stop a nuke",
      ],
      features: [
        "Ban, kick, timeout, warn, also timed",
        "A warning ladder",
        "Private notes",
        "Member reports with review buttons",
        "An appeal queue",
        "Spam, duplicates, caps, mass mentions",
        "Links, invites and a phishing list",
        "Attachments and file types",
        "Honeypot and media-only channels",
        "Join rate and account age",
        "Clean-up after a raid",
        "Quarantine and rogue-bot protection",
        "A security check-up",
        "Every audit-log event",
        "Deleted and edited messages, stored nowhere",
        "Purge, lock and slowmode",
      ],
      rows: [
        {
          kind: "card",
          title: "Raid mode on",
          text: "Joins held, channels locked, mods pinged.",
          buttons: ["Lift", "Clean up"],
        },
        { kind: "line", text: "automod · scam link removed", tag: "auto" },
      ],
    },
    welcome: {
      word: "welcomes",
      para: "Everything at the door: the greeting, the roles, the human check and the invite that brought them in.",
      six: [
        "Welcome as text, image or card",
        "Welcome DM, goodbyes, boosts",
        "Join roles, back on rejoin",
        "Button, challenge or captcha",
        "Invite tracking",
        "Invite leaderboards",
      ],
      keys: [
        "A welcome as text, image or card",
        "A button, challenge or captcha at the door",
        "Who invited whom, fakes counted apart",
      ],
      features: [
        "A welcome DM",
        "Goodbye and boost messages",
        "Waits until verification is done",
        "Join roles, delayed or after screening",
        "Roles given back on rejoin",
        "Image captcha",
        "Kick after a timeout",
        "Works with Discord's onboarding",
        "Invite counts: regular, left, fake, bonus",
        "Invite leaderboards",
        "Invites with a label and a role",
        "Ban everyone from one invite",
      ],
      rows: [
        {
          kind: "card",
          title: "Welcome, ada!",
          text: "Invited by kai. Show us you are not a toaster.",
          buttons: ["I'm human"],
        },
        { kind: "line", text: "Member role given", tag: "role" },
      ],
    },
    giveaways: {
      word: "giveaways",
      para: "The whole giveaway, from the first click to the claimed prize. Requirements are checked again at the draw, so nobody sneaks in.",
      six: [
        "Scheduled and recurring",
        "First-click drops",
        "Requirements by role, age, time in server",
        "Bonus entries by role",
        "Claim deadline, automatic reroll",
        "Export entrants and draws",
      ],
      keys: [
        "Scheduled, recurring, or a first-click drop",
        "Requirements by role, account age, time in the server",
        "A claim deadline with an automatic reroll",
      ],
      features: [
        "A guided setup and templates",
        "Several winners",
        "A minimum of entrants",
        "Roles required or blocked",
        "Bypass roles",
        "Bonus entries by role",
        "One button, leave any time",
        "A live entry count",
        "An entry form or a secret code",
        "An eligibility recheck at the draw",
        "Winner roles, DMs and a log",
        "Export entrants and draws",
      ],
      rows: [
        {
          kind: "card",
          title: "Giveaway: the server mug",
          text: "Needs the Member role.",
          buttons: ["Enter", "Leave"],
        },
        { kind: "line", text: "unclaimed prize goes back in the hat", tag: "reroll" },
      ],
    },
    community: {
      word: "community",
      para: "What members take part in: XP and rank cards, event sign-ups, polls with proper voting and a suggestion box that answers back.",
      six: [
        "XP for messages and voice",
        "Role rewards and rank cards",
        "Event sign-ups with a waitlist",
        "Anonymous and ranked polls",
        "Suggestions with a review queue",
        "Birthdays",
      ],
      keys: [
        "XP, role rewards and rank cards",
        "Event sign-ups with a waitlist",
        "Polls and suggestions that answer back",
      ],
      features: [
        "XP for messages and voice time",
        "Multipliers per role and channel",
        "Leaderboards in chat and on the website",
        "Opt out any time",
        "Sign-ups on Discord's scheduled events",
        "Reminders and recurring events",
        "Availability poll to find a date",
        "Birthdays and join anniversaries",
        "Anonymous polls",
        "More than ten options",
        "Ranked-choice ballots",
        "Suggestions with a review queue",
        "A question of the day",
        "Reputation points",
      ],
      rows: [
        { kind: "bar", text: "movie night", percent: 62 },
        { kind: "bar", text: "game night", percent: 38 },
        { kind: "line", text: "ada reached level 10", tag: "Regular" },
      ],
    },
    tools: {
      word: "a toolbox",
      para: "What a server sets up once and leans on every day. Any server tool without another home lives here.",
      six: [
        "Role menus in every mode",
        "Message builder",
        "Scheduled and sticky messages",
        "GitHub relay and RSS feeds",
        "Stream alerts",
        "Join-to-create voice rooms",
      ],
      keys: [
        "Role menus in every mode",
        "GitHub, RSS, YouTube and stream alerts",
        "Message builder, scheduled and sticky messages",
      ],
      features: [
        "Embeds and components",
        "Auto-publish, auto-thread, auto-delete",
        "Buttons that answer or open a form",
        "Custom commands and autoresponders",
        "Translate from the context menu",
        "RSS and Atom: podcasts, Bluesky, Mastodon",
        "Stream alerts for Twitch and Kick",
        "Reddit",
        "Bulk role commands",
        "Personal booster roles",
        "Join-to-create voice rooms",
        "Waiting rooms",
        "Counter channels",
        "A permission viewer",
        "Emoji tools",
        "AFK and keyword highlights",
        "Export the server's structure",
      ],
      rows: [
        { kind: "buttons", buttons: ["Artist", "Gamer", "News pings"] },
        { kind: "line", text: "feed · a new video", tag: "RSS" },
        { kind: "line", text: "github · pull request merged", tag: "relay" },
      ],
    },
  },
  de: {
    starboard: {
      word: "ein Starboard",
      para: "Mitglieder reagieren mit dem Emoji des Boards. Hat eine Nachricht genug davon, landet sie mit ihrer Zahl im Board-Kanal und bleibt auf dem Stand des Originals.",
      six: [
        "Ein Stern oder ein eigenes Emoji deines Servers",
        "Ab der nötigen Zahl auf dem Board",
        "Minus-Emojis zählen dagegen",
        "Aktualisiert sich live, verschwindet unter einer festen Zahl",
        "Bots und der Autor zählen nicht",
        "GIFs bleiben animiert",
      ],
      keys: [
        "Gib einer Nachricht einen Stern; bei der nötigen Zahl landet sie auf dem Board",
        "Minus-Emojis zählen gegen sie",
        "Aktualisiert sich live und verschwindet unter einer festen Zahl wieder",
      ],
      features: [
        "Ein Stern oder ein eigenes Emoji deines Servers",
        "Bearbeitungen und Löschungen folgen dem Original",
        "Bots und der Autor zählen nicht",
        "Mitglieder, Rollen oder Kanäle sperren",
        "Ein Limit für Sterne pro Stunde",
        "Anzeigestufen, wenn die Zahl steigt",
        "Anhänge neu hochgeladen, GIFs bleiben animiert",
        "Mehrere Boards nach Kanal, Rolle oder Emoji",
        "Autostar-Kanäle",
        "Bestenlisten und eine Ruhmeshalle",
        "Belohnungsrollen für Sterne",
        "Ein Best-of-Post pro Woche oder Monat",
        "Posts erzwingen, einfrieren, sperren oder verwerfen",
        "Ein Archiv für angepinnte Nachrichten",
        "Export als CSV",
      ],
      rows: [
        {
          kind: "post",
          count: 4,
          channel: "allgemein",
          who: "mira",
          text: "die katze kann jetzt den kühlschrank öffnen",
        },
        { kind: "post", count: 3, channel: "memes", who: "zoe", text: "wenn der build beim ersten versuch durchläuft" },
        { kind: "line", text: "status: Hält Ausschau nach Sternschnuppen", tag: "live" },
      ],
    },
    tickets: {
      word: "Tickets",
      para: "Alles, was Mitglieder an das Team richten, an einem Ort: Fragen, Meldungen, Bewerbungen, eine Direktnachricht an den Bot. Das Transkript bleibt auf deinem Server.",
      six: [
        "Panels, Befehle, Kontextmenü",
        "Modmail per DM",
        "Formulare und Bewerbungen",
        "Übernehmen, weitergeben, gespeicherte Antworten",
        "Zeitgesteuertes und automatisches Schließen",
        "Transkripte in deinem eigenen Kanal",
      ],
      keys: [
        "Panels, Befehle oder eine DM an den Bot",
        "Übernehmen, weitergeben, gespeicherte Antworten",
        "Transkripte als Datei in deinem eigenen Kanal",
      ],
      features: [
        "Panels mit Buttons und Auswahlmenüs",
        "Das Kontextmenü einer Nachricht",
        "Modmail: Mitglieder schreiben dem Bot per DM",
        "Supportzeiten, Limits und Cooldowns",
        "Fragen beim Öffnen eines Tickets",
        "Bewerbungen annehmen oder ablehnen",
        "Abstimmungen und Erinnerungen fürs Team",
        "Prioritätsstufen",
        "Ein privater Thread fürs Team",
        "Warten aufs Mitglied und Schlummern",
        "Zeitgesteuertes und automatisches Schließen",
        "Wieder öffnen",
        "Gelöst oder abgewiesen",
        "Bewertungen und eine Abschlussumfrage",
        "Statistik pro Teammitglied im Chat",
      ],
      rows: [
        {
          kind: "card",
          title: "Brauchst du Hilfe?",
          text: "Wähl ein Thema, dann öffnet sich ein privater Kanal.",
          buttons: ["Frage stellen", "Bug melden"],
        },
        { kind: "line", text: "ticket-ada · übernommen von kai", tag: "übernommen" },
      ],
    },
    moderation: {
      word: "Moderation",
      para: "Hält den Server sicher, von Hand und automatisch, und schreibt auf, was er getan hat. Er baut auf Discords AutoMod auf, statt dagegen zu arbeiten.",
      six: [
        "Nummerierte Fälle für jede Aktion",
        "Gestufte Verwarnungen",
        "Discords AutoMod, erweitert",
        "Raid-Modus und Anti-Nuke-Limits",
        "Meldungen und Einsprüche",
        "Logs gepostet, nirgends gespeichert",
      ],
      keys: [
        "Jede Aktion ein nummerierter Fall",
        "Discords AutoMod, eingerichtet und erweitert",
        "Raid-Modus und Limits, die einen Nuke stoppen",
      ],
      features: [
        "Bannen, kicken, Timeout, verwarnen, auch befristet",
        "Gestufte Verwarnungen",
        "Private Notizen",
        "Meldungen von Mitgliedern mit Prüf-Buttons",
        "Eine Warteschlange für Einsprüche",
        "Spam, Duplikate, Großbuchstaben, Massenerwähnungen",
        "Links, Einladungen und eine Phishing-Liste",
        "Anhänge und Dateitypen",
        "Honeypot- und Nur-Medien-Kanäle",
        "Beitrittsrate und Kontoalter",
        "Aufräumen nach einem Raid",
        "Quarantäne und Schutz vor abtrünnigen Bots",
        "Ein Sicherheitscheck",
        "Alle Ereignisse des Audit-Logs",
        "Gelöschte und bearbeitete Nachrichten, nirgends gespeichert",
        "Massenlöschen, Sperren und Slow-Modus",
      ],
      rows: [
        {
          kind: "card",
          title: "Raid-Modus an",
          text: "Beitritte angehalten, Kanäle gesperrt, Mods gepingt.",
          buttons: ["Aufheben", "Aufräumen"],
        },
        { kind: "line", text: "automod · Scam-Link entfernt", tag: "auto" },
      ],
    },
    welcome: {
      word: "Begrüßungen",
      para: "Alles an der Tür: die Begrüßung, die Rollen, der Menschen-Check und die Einladung, über die jemand reinkam.",
      six: [
        "Begrüßung als Text, Bild oder Karte",
        "Begrüßungs-DM, Abschiede, Boosts",
        "Beitrittsrollen, zurück beim Wiederbeitritt",
        "Button, Aufgabe oder Captcha",
        "Einladungen nachverfolgen",
        "Bestenlisten für Einladungen",
      ],
      keys: [
        "Eine Begrüßung als Text, Bild oder Karte",
        "Ein Button, eine Aufgabe oder ein Captcha an der Tür",
        "Wer wen eingeladen hat, Fakes getrennt gezählt",
      ],
      features: [
        "Eine Begrüßungs-DM",
        "Abschieds- und Boost-Nachrichten",
        "Wartet, bis die Verifizierung durch ist",
        "Beitrittsrollen, verzögert oder nach der Prüfung",
        "Rollen zurück beim Wiederbeitritt",
        "Bild-Captcha",
        "Kick, wenn die Zeit abläuft",
        "Funktioniert mit Discords Onboarding",
        "Einladungszahlen: normal, gegangen, fake, Bonus",
        "Bestenlisten für Einladungen",
        "Einladungen mit Bezeichnung und Rolle",
        "Alle bannen, die über eine Einladung kamen",
      ],
      rows: [
        {
          kind: "card",
          title: "Willkommen, ada!",
          text: "Eingeladen von kai. Zeig uns, dass du kein Toaster bist.",
          buttons: ["Ich bin ein Mensch"],
        },
        { kind: "line", text: "Rolle „Mitglied“ vergeben", tag: "Rolle" },
      ],
    },
    giveaways: {
      word: "Gewinnspiele",
      para: "Das ganze Gewinnspiel, vom ersten Klick bis zum abgeholten Preis. Die Bedingungen werden bei der Ziehung noch mal geprüft, damit sich niemand reinschummelt.",
      six: [
        "Geplant und wiederkehrend",
        "Drops für den Schnellsten",
        "Bedingungen nach Rolle, Alter, Zeit auf dem Server",
        "Extra-Lose nach Rolle",
        "Abholfrist, automatisch neu gelost",
        "Teilnehmer und Ziehungen exportieren",
      ],
      keys: [
        "Geplant, wiederkehrend oder als Drop für den Schnellsten",
        "Bedingungen nach Rolle, Kontoalter, Zeit auf dem Server",
        "Eine Abholfrist, danach wird automatisch neu gelost",
      ],
      features: [
        "Eine geführte Einrichtung und Vorlagen",
        "Mehrere Gewinner",
        "Eine Mindestzahl an Teilnehmern",
        "Rollen vorausgesetzt oder ausgeschlossen",
        "Rollen, für die keine Bedingungen gelten",
        "Extra-Lose nach Rolle",
        "Ein Button, jederzeit wieder raus",
        "Teilnehmerzahl live",
        "Ein Teilnahmeformular oder ein geheimer Code",
        "Bedingungen bei der Ziehung neu geprüft",
        "Gewinnerrollen, DMs und ein Log",
        "Teilnehmer und Ziehungen exportieren",
      ],
      rows: [
        {
          kind: "card",
          title: "Gewinnspiel: die Server-Tasse",
          text: "Braucht die Rolle „Mitglied“.",
          buttons: ["Mitmachen", "Raus"],
        },
        { kind: "line", text: "nicht abgeholter Preis geht zurück in den Topf", tag: "neu gelost" },
      ],
    },
    community: {
      word: "Community",
      para: "Wo Mitglieder mitmachen: XP und Rangkarten, Anmeldungen für Events, Umfragen mit richtiger Abstimmung und ein Vorschlagskasten, der antwortet.",
      six: [
        "XP für Nachrichten und Sprachkanäle",
        "Rollen als Belohnung und Rangkarten",
        "Event-Anmeldung mit Warteliste",
        "Anonyme Umfragen, Wahl mit Rangfolge",
        "Vorschläge mit Prüf-Warteschlange",
        "Geburtstage",
      ],
      keys: [
        "XP, Rollen als Belohnung und Rangkarten",
        "Event-Anmeldung mit Warteliste",
        "Umfragen und Vorschläge, die antworten",
      ],
      features: [
        "XP für Nachrichten und Zeit im Sprachkanal",
        "Multiplikatoren pro Rolle und Kanal",
        "Bestenlisten im Chat und auf der Website",
        "Jederzeit aussteigen",
        "Anmeldung bei Discords geplanten Events",
        "Erinnerungen und wiederkehrende Events",
        "Terminumfrage, um ein Datum zu finden",
        "Geburtstage und Beitrittsjubiläen",
        "Anonyme Umfragen",
        "Mehr als zehn Optionen",
        "Abstimmungen mit Rangfolge",
        "Vorschläge mit Prüf-Warteschlange",
        "Eine Frage des Tages",
        "Reputationspunkte",
      ],
      rows: [
        { kind: "bar", text: "filmabend", percent: 62 },
        { kind: "bar", text: "spieleabend", percent: 38 },
        { kind: "line", text: "ada hat Level 10 erreicht", tag: "Stammgast" },
      ],
    },
    tools: {
      word: "ein Werkzeugkasten",
      para: "Was ein Server einmal einrichtet und dann jeden Tag braucht. Jedes Werkzeug, das sonst nirgends hingehört, wohnt hier.",
      six: [
        "Rollenmenüs in jeder Form",
        "Nachrichten-Baukasten",
        "Geplante und Sticky-Nachrichten",
        "GitHub-Relay und RSS-Feeds",
        "Stream-Benachrichtigungen",
        "Join-to-Create-Sprachkanäle",
      ],
      keys: [
        "Rollenmenüs in jeder Form",
        "GitHub, RSS, YouTube und Stream-Benachrichtigungen",
        "Nachrichten-Baukasten, geplante und Sticky-Nachrichten",
      ],
      features: [
        "Embeds und Komponenten",
        "Automatisch veröffentlichen, Threads erstellen und löschen",
        "Buttons, die antworten oder ein Formular öffnen",
        "Eigene Befehle und Auto-Antworten",
        "Übersetzen übers Kontextmenü",
        "RSS und Atom: Podcasts, Bluesky, Mastodon",
        "Stream-Benachrichtigungen für Twitch und Kick",
        "Reddit",
        "Rollen an viele auf einmal vergeben",
        "Eigene Rollen für Booster",
        "Join-to-Create-Sprachkanäle",
        "Warteräume",
        "Zähler-Kanäle",
        "Eine Übersicht der Berechtigungen",
        "Emoji-Werkzeuge",
        "AFK und Hinweise auf Stichwörter",
        "Die Struktur des Servers exportieren",
      ],
      rows: [
        { kind: "buttons", buttons: ["Künstler", "Gamer", "News-Pings"] },
        { kind: "line", text: "feed · ein neues Video", tag: "RSS" },
        { kind: "line", text: "github · Pull Request gemergt", tag: "relay" },
      ],
    },
  },
};

const user = (who: string, text: string): SceneLine => ({ kind: "user", who, text });
const bot = (title: string, text: string, buttons = ""): SceneLine => ({
  kind: "bot",
  title,
  text,
  buttons: buttons ? buttons.split("|") : [],
});
const note = (text: string): SceneLine => ({ kind: "note", text });

export const SCENES: Record<Locale, Record<Exclude<BotSlug, "starboard">, SceneLine[]>> = {
  en: {
    tickets: [
      bot(
        "Need a hand?",
        "Pick a topic and a private channel opens for you and the team.",
        "Ask a question|Report a bug|Apply for staff",
      ),
      note("ada pressed Ask a question · #ticket-ada opened"),
      user("ada", "my Member role vanished after I changed my name??"),
      bot("kai claimed this ticket", ""),
      user("kai", "fixed. the nickname rule tripped over the new name. try now"),
      user("ada", "works, thank you!"),
      bot("Ticket closed · solved", "Transcript sent to #ticket-logs. How did we do?", "Great|Fine|Meh"),
    ],
    moderation: [
      note("a wave of brand-new accounts is joining"),
      bot("Raid mode on", "Joins held, #general locked, mods pinged.", "Lift raid mode|Clean up"),
      note("kai pressed Clean up"),
      bot("Raid over", "The wave is gone, channels unlocked, every case logged."),
      bot("Case · warn · bo", "Scam link in #general. Removed by automod, reason sent by DM."),
      bot("Message deleted in #general", 'bo: "free nitro at a very trustworthy link". Posted here, stored nowhere.'),
    ],
    welcome: [
      note("ada joined the server"),
      bot("Welcome, ada!", "Invited by kai. Read #rules, then show us you are not a toaster.", "I'm human"),
      note("ada pressed I'm human"),
      bot("Verified", "Member role given. kai's invite count goes up by one."),
      user("mira", "welcome ada!!"),
      note("bo left the server"),
      bot("Goodbye, bo", "Left after a day, so it counts as a leaver for kai."),
    ],
    giveaways: [
      bot("Giveaway: the server mug", "Needs the Member role. Boosters get a bonus entry.", "Enter"),
      note("mira, jun and kai entered · entries update live"),
      user("jun", "please please please"),
      bot("Giveaway ended", "Drawing a winner. Requirements are checked again first."),
      bot("Winner: mira", "Claim within a day, or it goes back in the hat.", "Claim"),
      user("mira", "I NEVER WIN THINGS"),
      note("mira claimed the prize"),
    ],
    community: [
      bot("Poll: what's on Friday?", "Anonymous until it closes.", "Movie night|Game night"),
      note("votes coming in"),
      bot("Poll closed: movie night", "Sign-ups are open. Six seats, then a waitlist.", "Going|Maybe"),
      note("mira, jun and kai signed up"),
      bot("Level up", "ada reached level 10 and got the Regular role."),
      user("ada", "finally a Regular"),
    ],
    tools: [
      bot("Pick your roles", "Choose what you want to hear about.", "Artist|Gamer|News pings"),
      note("ada picked Gamer and News pings"),
      bot("New video", "A new upload on the channel your server follows.", "Watch"),
      bot("github · pull request merged", "Its thread here is updated, with the release notes."),
      user("kai", "ship it"),
      note("the sticky rules message slid back to the bottom"),
    ],
  },
  de: {
    tickets: [
      bot(
        "Brauchst du Hilfe?",
        "Wähl ein Thema, dann öffnet sich ein privater Kanal für dich und das Team.",
        "Frage stellen|Bug melden|Fürs Team bewerben",
      ),
      note("ada hat „Frage stellen“ gedrückt · #ticket-ada ist offen"),
      user("ada", "meine mitglied-rolle ist weg, seit ich meinen namen geändert hab??"),
      bot("kai hat das Ticket übernommen", ""),
      user("kai", "behoben. die spitznamen-regel ist über den neuen namen gestolpert. probier’s nochmal"),
      user("ada", "geht, danke!"),
      bot("Ticket geschlossen · gelöst", "Transkript an #ticket-logs geschickt. Wie war’s?", "Super|Okay|Naja"),
    ],
    moderation: [
      note("eine Welle nagelneuer Konten tritt bei"),
      bot("Raid-Modus an", "Beitritte angehalten, #allgemein gesperrt, Mods gepingt.", "Raid-Modus aufheben|Aufräumen"),
      note("kai hat „Aufräumen“ gedrückt"),
      bot("Raid vorbei", "Die Welle ist weg, die Kanäle sind wieder offen, jeder Fall ist protokolliert."),
      bot("Fall · Verwarnung · bo", "Scam-Link in #allgemein. Von AutoMod entfernt, Grund per DM geschickt."),
      bot(
        "Nachricht in #allgemein gelöscht",
        "bo: „gratis nitro unter einem sehr vertrauenswürdigen link“. Hier gepostet, nirgends gespeichert.",
      ),
    ],
    welcome: [
      note("ada ist dem Server beigetreten"),
      bot(
        "Willkommen, ada!",
        "Eingeladen von kai. Lies #regeln und zeig uns dann, dass du kein Toaster bist.",
        "Ich bin ein Mensch",
      ),
      note("ada hat „Ich bin ein Mensch“ gedrückt"),
      bot("Verifiziert", "Rolle „Mitglied“ vergeben. kai hat jetzt eine Einladung mehr."),
      user("mira", "willkommen ada!!"),
      note("bo hat den Server verlassen"),
      bot("Tschüss, bo", "Nach einem Tag gegangen, zählt bei kai also als Abgang."),
    ],
    giveaways: [
      bot(
        "Gewinnspiel: die Server-Tasse",
        "Braucht die Rolle „Mitglied“. Booster bekommen ein Extra-Los.",
        "Mitmachen",
      ),
      note("mira, jun und kai machen mit · die Zahl steigt live"),
      user("jun", "bitte bitte bitte"),
      bot("Gewinnspiel beendet", "Der Gewinner wird gezogen. Vorher werden die Bedingungen noch mal geprüft."),
      bot("Gewonnen hat mira", "Hol den Preis innerhalb eines Tages ab, sonst geht er zurück in den Topf.", "Abholen"),
      user("mira", "ICH GEWINNE NIE WAS"),
      note("mira hat den Preis abgeholt"),
    ],
    community: [
      bot("Umfrage: Was läuft am Freitag?", "Anonym, bis sie endet.", "Filmabend|Spieleabend"),
      note("die Stimmen kommen rein"),
      bot(
        "Umfrage beendet: Filmabend",
        "Die Anmeldung ist offen. Sechs Plätze, dann Warteliste.",
        "Bin dabei|Vielleicht",
      ),
      note("mira, jun und kai haben sich angemeldet"),
      bot("Level-up", "ada hat Level 10 erreicht und die Rolle „Stammgast“ bekommen."),
      user("ada", "endlich Stammgast"),
    ],
    tools: [
      bot("Wähl deine Rollen", "Such dir aus, worüber du Bescheid bekommen willst.", "Künstler|Gamer|News-Pings"),
      note("ada hat Gamer und News-Pings gewählt"),
      bot("Neues Video", "Neu hochgeladen auf dem Kanal, dem dein Server folgt.", "Ansehen"),
      bot("github · Pull Request gemergt", "Der Thread dazu ist aktualisiert, samt Release Notes."),
      user("kai", "raus damit"),
      note("die Regeln sind als Sticky-Nachricht wieder nach unten gerutscht"),
    ],
  },
};

export const CHANNELS: readonly [Channel, BotSlug][] = [
  ["general", "starboard"],
  ["starboard", "starboard"],
  ["support", "tickets"],
  ["mod-log", "moderation"],
  ["welcome", "welcome"],
  ["giveaways", "giveaways"],
  ["events", "community"],
  ["roles", "tools"],
];

/** The channel each bot's preview plays in. */
export const BOT_CHANNEL: Record<BotSlug, Channel> = {
  starboard: "general",
  tickets: "support",
  moderation: "mod-log",
  welcome: "welcome",
  giveaways: "giveaways",
  community: "events",
  tools: "roles",
};

/** How the demo server names its channels. */
export const CHANNEL_NAMES: Record<Locale, Record<Channel, string>> = {
  en: {
    general: "general",
    starboard: "starboard",
    support: "support",
    "mod-log": "mod-log",
    welcome: "welcome",
    giveaways: "giveaways",
    events: "events",
    roles: "roles",
  },
  de: {
    general: "allgemein",
    starboard: "starboard",
    support: "support",
    "mod-log": "mod-log",
    welcome: "willkommen",
    giveaways: "gewinnspiele",
    events: "events",
    roles: "rollen",
  },
};

export function channelBot(channel: Channel): BotSlug {
  return CHANNELS.find(([name]) => name === channel)?.[1] ?? "starboard";
}

export const AVATARS: Record<string, string> = {
  ada: "#afa9ec",
  kai: "#5dcaa5",
  mira: "#85b7eb",
  jun: "#ceda84",
  zoe: "#ed93b1",
  bo: "#f0997b",
};

export type AppIconName = "folder" | "chat" | "term" | "privacy" | "about";
export type LinkIconName = "store" | "roadmap" | "docs" | "github";

export const APP_ICONS: Record<AppIconName, DesktopIcon> = {
  folder: {
    logo: icon(
      "M200 300C200 278 218 260 240 260L420 260L480 330L784 330C806 330 824 348 824 370L824 740C824 762 806 780 784 780L240 780C218 780 200 762 200 740Z",
      470,
    ),
    outline: "",
    blinkDelay: "2.10",
  },
  chat: {
    logo: icon(
      "M240 250L784 250C817 250 844 277 844 310L844 714C844 747 817 774 784 774L240 774C207 774 180 747 180 714L180 310C180 277 207 250 240 250Z",
      470,
    ),
    outline: "M300 160L380 160M644 160L724 160",
    blinkDelay: "3.40",
  },
  term: {
    logo: icon(
      "M230 230L794 230C827 230 854 257 854 290L854 734C854 767 827 794 794 794L230 794C197 794 170 767 170 734L170 290C170 257 197 230 230 230Z",
      438,
    ),
    outline: "",
    blinkDelay: "4.70",
  },
  privacy: {
    logo: icon(
      "M290 440L734 440C767 440 794 467 794 500L794 800C794 833 767 860 734 860L290 860C257 860 230 833 230 800L230 500C230 467 257 440 290 440Z",
      566,
    ),
    outline: "M360 450L360 360C360 276 428 208 512 208C596 208 664 276 664 360L664 450",
    blinkDelay: "6.00",
  },
  about: { logo: ORG_ICON, outline: "", blinkDelay: "7.30" },
};

export const LINK_ICONS: Record<LinkIconName, DesktopIcon> = {
  store: {
    logo: icon(
      "M262 420L762 420C786 420 804 441 801 465L774 806C772 831 751 850 726 850L298 850C273 850 252 831 250 806L223 465C220 441 238 420 262 420Z",
      560,
    ),
    outline: "M392 420L392 330C392 264 446 210 512 210C578 210 632 264 632 330L632 420",
    blinkDelay: "3.30",
  },
  roadmap: {
    logo: icon("M330 200L790 200L690 360L790 520L330 520Z", 290),
    outline: "M290 170L290 860",
    blinkDelay: "4.40",
  },
  docs: {
    logo: icon(
      "M284 170L620 170L790 340L790 814C790 836 772 854 750 854L284 854C262 854 244 836 244 814L244 210C244 188 262 170 284 170Z",
      460,
    ),
    outline: "",
    blinkDelay: "5.50",
  },
  github: {
    logo: icon("M512 170L810 340L810 684L512 854L214 684L214 340Z", 438),
    outline: "",
    blinkDelay: "6.60",
  },
};

export const BIN_ICON: DesktopIcon = {
  logo: icon("M300 390L724 390L692 812C690 836 670 854 646 854L378 854C354 854 334 836 332 812Z", 505),
  outline: "M236 300L788 300M432 296L432 226L592 226L592 296",
  blinkDelay: "4.2",
};

export interface TerminalLine {
  prompt: string;
  colour: string;
  text: string;
}

const terminal = (lines: string[][]): TerminalLine[] =>
  lines.map(([prompt = "", colour = "", text = ""]) => ({ prompt, colour, text }));

export const TERMINAL: Record<Locale, readonly TerminalLine[]> = {
  en: terminal([
    ["$", "#f1efe8", "docker compose up"],
    ["[+]", "#a8a59a", "hub, db, librestarboard"],
    ["db", "#a8a59a", "ready"],
    ["hub", "#f1efe8", "up, waiting for bots on gRPC"],
    ["starboard", "#ef9f27", "hikari and the kit loaded"],
    ["starboard", "#ef9f27", "said hello to the hub"],
    ["starboard", "#ef9f27", "connected to Discord"],
    ["starboard", "#ef9f27", "status: Watching the stars align"],
    ["tickets", "#5dcaa5", "planned, joins when it ships"],
    ["moderation", "#f0997b", "planned"],
    ["welcome", "#85b7eb", "planned"],
    ["giveaways", "#ed93b1", "planned"],
    ["community", "#afa9ec", "planned"],
    ["tools", "#ceda84", "planned"],
    ["$", "#f1efe8", "next: add the bot to your server"],
  ]),
  de: terminal([
    ["$", "#f1efe8", "docker compose up"],
    ["[+]", "#a8a59a", "hub, db, librestarboard"],
    ["db", "#a8a59a", "bereit"],
    ["hub", "#f1efe8", "läuft, wartet auf Bots über gRPC"],
    ["starboard", "#ef9f27", "hikari und das Kit geladen"],
    ["starboard", "#ef9f27", "hat dem Hub Hallo gesagt"],
    ["starboard", "#ef9f27", "mit Discord verbunden"],
    ["starboard", "#ef9f27", "status: Schaut, ob die Sterne günstig stehen"],
    ["tickets", "#5dcaa5", "geplant, kommt dazu, sobald er fertig ist"],
    ["moderation", "#f0997b", "geplant"],
    ["welcome", "#85b7eb", "geplant"],
    ["giveaways", "#ed93b1", "geplant"],
    ["community", "#afa9ec", "geplant"],
    ["tools", "#ceda84", "geplant"],
    ["$", "#f1efe8", "als Nächstes: füg den Bot deinem Server hinzu"],
  ]),
};

export type WallpaperName = "dots" | "grid" | "family" | "plain";

export interface Wallpaper {
  name: WallpaperName;
  image: string;
  size: string;
}

export const WALLPAPERS: readonly [Wallpaper, ...Wallpaper[]] = [
  { name: "dots", image: "radial-gradient(#4a4a45 1.2px,transparent 1.6px)", size: "22px 22px" },
  {
    name: "grid",
    image: "linear-gradient(#3a3a37 1.5px,transparent 1.5px),linear-gradient(90deg,#3a3a37 1.5px,transparent 1.5px)",
    size: "44px 44px",
  },
  {
    name: "family",
    image: BOTS.map(
      (bot, i) =>
        `radial-gradient(circle at ${(i * 61 + 17) % 154}px ${(i * 97 + 29) % 154}px,${bot.colour} 3px,transparent 3.6px)`,
    ).join(","),
    size: "154px 154px",
  },
  { name: "plain", image: "none", size: "auto" },
];
