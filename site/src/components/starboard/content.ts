import type { Locale } from "@librebots/ui/bots";
import { removalCount, type Counting, type Emoji } from "../../lib/starboard-counting";
import type { MessageId } from "./simulator";

export type DocTopic = "start" | "settings" | "commands" | "troubleshooting";

export const DOC_TOPICS: Record<DocTopic, { path: string; icon: string }> = {
  start: {
    path: "",
    icon: '<path d="M12 9.5v13l11-6.5z" fill="#ef9f27" stroke="#ef9f27" stroke-width="2" stroke-linejoin="round" />',
  },
  settings: {
    path: "settings/",
    icon: '<path d="M13 8.5L10.5 24.5M20.5 8.5L18 24.5M8 13.5H24M7 19.5H23" stroke="#ef9f27" stroke-width="3.2" stroke-linecap="round" fill="none" />',
  },
  commands: {
    path: "commands/",
    icon: '<path d="M19.5 8L12.5 24" stroke="#ef9f27" stroke-width="3.4" stroke-linecap="round" />',
  },
  troubleshooting: {
    path: "troubleshooting/",
    icon: '<circle cx="16" cy="16" r="9" fill="none" stroke="#ef9f27" stroke-width="3" /><path d="M13.4 13.6a2.7 2.7 0 1 1 3.6 2.5c-.7.3-1 .8-1 1.5" fill="none" stroke="#f1efe8" stroke-width="2.4" stroke-linecap="round" /><circle cx="16" cy="21" r="1.4" fill="#f1efe8" />',
  },
};

const en = {
  footer: "Stars are free here. So is everything else.",
  hero: {
    open: (name: string) => `Open ${name}`,
    closed: "Closed. The bot doesn't mind: it counts on Discord, not in your browser.",
    addToDiscord: "Add to Discord",
    docs: "Documentation",
    tryIt: "Try it here",
    runIt: "Run it yourself",
    poke: "Poke the star",
    quips: [
      "Hi. I'm the star. Poke me, or scroll down and star something real.",
      "Pokes are like bot reactions: I notice them, and I count none of them.",
      "At {R} stars I post it. At {X} it leaves. Fair is fair.",
      "I keep ids and counts. What you actually wrote stays your business.",
      "Mentions on the board ping nobody. One notification per joke is plenty.",
      "GIFs keep looping on the board. I would never pause a good GIF.",
    ],
    here: (name: string) => `${name}, this page`,
    hereTip: (short: string) => `${short} · you are here`,
    botPage: (name: string) => `${name} page`,
    home: (name: string) => `${name} home`,
    homeTip: (name: string) => `${name} · home`,
  },
  status: {
    servers: (servers: string) => `${servers} servers`,
    align: "Watching the stars align",
    posts: (posts: number) => `Watching ${posts} ${posts === 1 ? "starred message" : "starred messages"}`,
    stars: (stars: number) => `Playing with ${stars} stars`,
    hall: "Competing in the hall of fame",
    shooting: "Watching for shooting stars",
  },
  try: {
    kicker: "Simulator · your-server",
    heading: "Star something.",
    text: "The regulars react on their own. Join in, or change the numbers below, and watch what reaches #starboard.",
  },
  simulator: {
    server: "your-server",
    general: "general",
    you: "you",
    messages: {
      m1: "the cat learned to open the fridge. we are no longer in charge of this house",
      m2: "when the build passes on the first try",
      m3: "hide the cheese. it has a plan now",
      m4: "pineapple on pizza is good and I will not be taking questions",
    } satisfies Record<MessageId, string>,
    replyQuote: "the cat learned to open the fridge…",
    emojis: { star: "star", gg: "gg", minus: "minus" } satisfies Record<Emoji, string>,
    reaction: (emoji: string, people: number) => `${emoji} reaction, ${people}`,
    posts: (posts: number) => (posts === 1 ? "1 post" : `${posts} posts`),
    empty: (required: number) => `Nothing here yet. Get a message to ${required}.`,
    jumpLink: "# general › message",
    replyingTo: "Replying to",
    onBoardAt: "On the board at",
    offAt: "off again at",
    counts: "counts",
    required: ["Fewer reactions needed", "More reactions needed"] as [string, string],
    removal: ["Remove posts at a lower count", "Remove posts at a higher count"] as [string, string],
    toggles: {
      star: "Star counts",
      gg: "The server's own gg emoji counts",
      minus: "Minus counts against",
    } satisfies Record<Emoji, string>,
    foot: "the board follows on a message's next reaction · bots and your own stars don't count",
  },
  features: {
    kicker: "~/bots/starboard/features",
    doesNow: "Does now",
    doesNowList: [
      "A star, or up to 10 of your server's own emojis",
      "Minus emojis count against a message",
      "Posts at the count you pick, leaves again at a lower one",
      "The count on the post follows every reaction",
      "Bots never count; the author only if you allow it",
      "Replies, images and looping GIFs come along; mentions never ping",
      "Age-restricted channels only reach an age-restricted board",
      "/settings panel, in English and German",
    ],
    comingKicker: "on the roadmap, free like the rest",
    comingNext: "Coming next",
    comingNextList: [
      { text: "Edits and deletes follow the original", building: true },
      { text: "Several boards, by channel, role or emoji", building: false },
      { text: "Leaderboards, hall of fame, reward roles", building: false },
      { text: "Blacklists and message filters", building: false },
      { text: "Moderator tools: force, freeze, lock, trash, autostar", building: false },
    ],
    building: "being built",
    fullList: "Full list on the roadmap",
  },
  docs: {
    window: "Help · LibreStarboard",
    heading: "Documentation",
    text: "Setup, every setting and command, and what to do when something looks off.",
    open: "Open the documentation",
    topics: {
      start: { title: "Getting started", text: "Add the bot, pick a channel, done." },
      settings: { title: "/settings explained", text: "Every setting, what it changes." },
      commands: { title: "Commands", text: "All of them, with their options." },
      troubleshooting: { title: "Troubleshooting", text: "Missing posts, permissions, odd counts." },
    } satisfies Record<DocTopic, { title: string; text: string }>,
  },
  details: {
    label: "Commands, privacy and questions",
    commands: "Commands",
    settings: "/settings",
    settingsText: "opens one panel for the board, counting, emojis, language and reset.",
    info: "/info",
    and: "and",
    privacyCommand: "/privacy",
    infoText: "do what they say.",
    privacy: "Privacy",
    privacyText: "Per board entry it keeps the message, channel and author ids and the counts. Never the message text.",
    privacyEnd: "shows yours and deletes it.",
    questions: [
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
    ],
  },
  get: {
    title: "Get LibreStarboard",
    hosted: "Hosted by us",
    hostedBefore: "Add it, then",
    hostedCommand: "/settings board",
    hostedAfter: "Nothing to run.",
    addToDiscord: "Add to Discord",
    notOpen: "not open yet",
    self: "On your own server",
    selfText: "MIT. Runs next to the hub and its database.",
    guide: "Self-hosting guide",
  },
};

/** Every word of the LibreStarboard page, by locale. */
export const STARBOARD_COPY: Record<Locale, typeof en> = {
  en,
  de: {
    footer: "Sterne sind hier kostenlos. Alles andere auch.",
    hero: {
      open: (name: string) => `${name} öffnen`,
      closed: "Geschlossen. Dem Bot ist das egal: Er zählt auf Discord, nicht in deinem Browser.",
      addToDiscord: "Zu Discord hinzufügen",
      docs: "Doku",
      tryIt: "Hier ausprobieren",
      runIt: "Selbst hosten",
      poke: "Stern anstupsen",
      quips: [
        "Hi, ich bin der Stern. Stups mich an oder scroll runter und verteil echte Sterne.",
        "Anstupsen zählt bei mir so viel wie eine Bot-Reaktion: gar nicht.",
        "Beim {R}. Stern kommt eine Nachricht aufs Board. Sinkt die Zahl auf {X}, fliegt sie wieder runter. Ist nur fair.",
        "Ich speichere IDs und Zahlen. Was du wirklich geschrieben hast, bleibt deine Sache.",
        "Erwähnungen auf dem Board pingen niemanden. Eine Benachrichtigung pro Witz reicht.",
        "GIFs laufen auf dem Board weiter. Ein gutes GIF würde ich nie anhalten.",
      ],
      here: (name: string) => `${name}, diese Seite`,
      hereTip: (short: string) => `${short} · du bist hier`,
      botPage: (name: string) => `Seite von ${name}`,
      home: (name: string) => `Startseite von ${name}`,
      homeTip: (name: string) => `${name} · Start`,
    },
    status: {
      servers: (servers: string) => `${servers} Server`,
      align: "Schaut, ob die Sterne günstig stehen",
      posts: (posts: number) => `Behält ${posts} ${posts === 1 ? "Nachricht" : "Nachrichten"} mit Sternen im Blick`,
      stars: (stars: number) => `Spielt mit ${stars} ${stars === 1 ? "Stern" : "Sternen"}`,
      hall: "Kämpft um die Ruhmeshalle",
      shooting: "Hält Ausschau nach Sternschnuppen",
    },
    try: {
      kicker: "Simulator · dein-server",
      heading: "Verteil ein paar Sterne.",
      text: "Die Stammgäste reagieren von selbst. Mach mit oder ändere unten die Zahlen und sieh zu, was in #starboard landet.",
    },
    simulator: {
      server: "dein-server",
      general: "allgemein",
      you: "du",
      messages: {
        m1: "die katze kann jetzt den kühlschrank öffnen. in diesem haus haben wir nichts mehr zu sagen",
        m2: "wenn der build beim ersten versuch durchläuft",
        m3: "versteckt den käse. sie hat jetzt einen plan",
        m4: "ananas auf pizza ist lecker und fragen dazu beantworte ich nicht",
      },
      replyQuote: "die katze kann jetzt den kühlschrank öffnen…",
      emojis: { star: "Stern", gg: "gg", minus: "Minus" },
      reaction: (emoji: string, people: number) => `${emoji}-Reaktion, ${people}`,
      posts: (posts: number) => (posts === 1 ? "1 Post" : `${posts} Posts`),
      empty: (required: number) => `Noch nichts hier. Bring eine Nachricht auf ${required}.`,
      jumpLink: "# allgemein › Nachricht",
      replyingTo: "Antwort an",
      onBoardAt: "Posten bei",
      offAt: "Entfernen bei",
      counts: "Es zählen",
      required: ["Weniger Reaktionen nötig", "Mehr Reaktionen nötig"],
      removal: ["Posts bei niedrigerer Zahl entfernen", "Posts bei höherer Zahl entfernen"],
      toggles: {
        star: "Stern zählt",
        gg: "Das eigene gg-Emoji des Servers zählt",
        minus: "Minus zählt dagegen",
      },
      foot: "das Board zieht bei der nächsten Reaktion einer Nachricht nach · Bots und deine eigenen Sterne zählen nicht",
    },
    features: {
      kicker: "~/bots/starboard/funktionen",
      doesNow: "Kann schon",
      doesNowList: [
        "Ein Stern oder bis zu 10 eigene Emojis deines Servers",
        "Minus-Emojis zählen gegen eine Nachricht",
        "Postet bei der Zahl, die du wählst, und entfernt bei einer niedrigeren wieder",
        "Die Zahl am Post folgt jeder Reaktion",
        "Bots zählen nie, der Autor nur, wenn du es erlaubst",
        "Antworten, Bilder und animierte GIFs kommen mit; Erwähnungen pingen nie",
        "Nachrichten aus altersbeschränkten Kanälen kommen nur auf ein altersbeschränktes Board",
        "/einstellungen als Panel, auf Deutsch und Englisch",
      ],
      comingKicker: "auf der Roadmap, kostenlos wie der Rest",
      comingNext: "Kommt als Nächstes",
      comingNextList: [
        { text: "Bearbeitungen und Löschungen folgen dem Original", building: true },
        { text: "Mehrere Boards, nach Kanal, Rolle oder Emoji", building: false },
        { text: "Bestenlisten, Ruhmeshalle, Belohnungsrollen", building: false },
        { text: "Sperrlisten und Nachrichtenfilter", building: false },
        { text: "Werkzeuge für Mods: erzwingen, einfrieren, sperren, verwerfen, Autostar", building: false },
      ],
      building: "in Arbeit",
      fullList: "Die ganze Liste auf der Roadmap",
    },
    docs: {
      window: "Hilfe · LibreStarboard",
      heading: "Doku",
      text: "Einrichtung, jede Einstellung, jeder Befehl und was hilft, wenn etwas nicht stimmt.",
      open: "Zur Doku",
      topics: {
        start: { title: "Erste Schritte", text: "Bot hinzufügen, Kanal wählen, fertig." },
        settings: { title: "/einstellungen erklärt", text: "Jede Einstellung und was sie ändert." },
        commands: { title: "Befehle", text: "Alle, samt Optionen." },
        troubleshooting: { title: "Fehlerbehebung", text: "Fehlende Posts, Berechtigungen, seltsame Zahlen." },
      },
    },
    details: {
      label: "Befehle, Datenschutz und Fragen",
      commands: "Befehle",
      settings: "/einstellungen",
      settingsText: "öffnet ein Panel für Board, Zählen, Emojis, Sprache und Zurücksetzen.",
      info: "/info",
      and: "und",
      privacyCommand: "/datenschutz",
      infoText: "tun, was ihr Name sagt.",
      privacy: "Datenschutz",
      privacyText:
        "Zu jeder Nachricht auf dem Board speichert er die IDs von Nachricht, Kanal und Autor sowie die Zahlen. Nie den Nachrichtentext.",
      privacyEnd: "zeigt dir deine Daten und löscht sie.",
      questions: [
        {
          question: "Ist das wirklich kostenlos?",
          answer: "Ja. Es gibt kein Premium-Abo, also wird auch nichts dafür zurückgehalten.",
        },
        {
          question: "Warum zählt mein eigener Stern nicht?",
          answer: "Eigene Reaktionen des Autors zählen nur, wenn der Server das in /einstellungen einschaltet.",
        },
        {
          question: "Pingt er Leute, die in einem Post erwähnt werden?",
          answer: "Nein. Erwähnungen stehen auf dem Board und benachrichtigen niemanden.",
        },
        {
          question: "Was, wenn das Original bearbeitet oder gelöscht wird?",
          answer: "Daran bauen wir gerade: Der Post zieht dann mit, wenn dein Server das will.",
        },
      ],
    },
    get: {
      title: "LibreStarboard holen",
      hosted: "Bei uns gehostet",
      hostedBefore: "Füg ihn hinzu, dann",
      hostedCommand: "/einstellungen board",
      hostedAfter: "Nichts zu betreiben.",
      addToDiscord: "Zu Discord hinzufügen",
      notOpen: "noch nicht offen",
      self: "Auf deinem eigenen Server",
      selfText: "MIT. Läuft neben dem Hub und seiner Datenbank.",
      guide: "Selbst hosten",
    },
  },
};

export function quip(index: number, counting: Counting, locale: Locale): string {
  return (STARBOARD_COPY[locale].hero.quips[index] ?? "")
    .replace("{R}", String(counting.required))
    .replace("{X}", String(removalCount(counting)));
}

/** The quip after `index`; the greeting only comes once. */
export function nextQuip(index: number): number {
  return (index % (STARBOARD_COPY.en.hero.quips.length - 1)) + 1;
}
