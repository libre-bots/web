import type { Locale } from "@librebots/ui/bots";
import type { Status } from "../../lib/roadmap/fields";

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

const en = {
  page: {
    description: "Every feature on the list, and how far each one got.",
    footer: "Planned means planned. Not “premium, later”.",
  },
  statuses: { planned: "planned", building: "building", done: "done" } satisfies Record<Status, string>,
  every: {
    name: "Every bot",
    short: "Every bot",
    state: "shared",
    tagline: "What every one of them does, whichever you add.",
  },
  board: {
    window: (name: string) => `Roadmap · ${name}`,
    allBots: "All bots",
    all: "All",
    allTagline: "Every row on the list, from every bot.",
    pickBot: "Pick a bot",
    search: "Search every feature",
    placeholder: "Search every feature: captcha, rss, polls…",
    status: "Status",
    segments: { all: "All", done: "Done", building: "Building", planned: "Planned" },
    botPage: (short: string) => `${short} page`,
    docs: "Docs",
    showAll: "Show it in all bots",
    suggest: "Suggest it on Discord",
    matches: (count: number) => plural(count, "match", "matches"),
    of: (matched: number, total: number) => `${matched} of ${total}`,
    moreGroups: (count: number, left: number) => `Show ${plural(count, "more group", "more groups")} · ${left} left`,
    moreFeatures: (count: number, left: number) =>
      `Show ${plural(count, "more feature", "more features")} · ${left} left`,
    nothing: (query: string) => `Nothing on the list matches “${query}”. Not yet, anyway.`,
    notThisBot: "Not this bot’s job. The badges above show whose it is.",
    nothingInState: "Nothing in this state yet.",
    found: (hits: number, bot: string | undefined, query: string) =>
      `${plural(hits, "match", "matches")}${bot ? ` in ${bot}` : ""}${query ? ` for “${query}”` : ""}`,
    listed: (groups: number, features: number) =>
      `${plural(groups, "group", "groups")} · ${plural(features, "feature", "features")}`,
  },
  updates: {
    moved: (name: string, building: number, done: number) =>
      `${name}: ${plural(building, "feature", "features")} building, ${done} done.`,
    rest: "Everything else: planned. Planned is a status, not a mood.",
    everything: "Everything: planned. Planned is a status, not a mood.",
    noDates: "Still no dates. Checking harder will not help.",
  },
  hero: {
    app: "Roadmap",
    window: "Software Update",
    open: "Open Software Update",
    check: "Check for updates",
    checking: "checking…",
    summary: (done: number, building: number, planned: number) =>
      `${done} done · ${building} building · ${planned} planned`,
    kicker: "Settings › Software Update",
    heading: "Roadmap",
    browse: "Browse the board",
    suggest: "Suggest on Discord",
    docs: "Docs",
    features: (count: number) => `${count} features`,
    row: (name: string, done: number, building: number, planned: number) =>
      `${name}: ${done} done, ${building} building, ${planned} planned. Show on the board.`,
    botPage: (name: string) => `${name} page`,
    home: (name: string) => `${name} home`,
    homeTip: (name: string) => `${name} · home`,
  },
  section: {
    heading: "The whole list.",
    text: (total: number) => `Pick a bot and open a group, or search all ${total} features at once.`,
  },
  suggest: {
    label: "Suggest a feature and documentation",
    missing: "Missing something?",
    missingText:
      "Search the board first: it may be planned under a duller name. If not, join the Libre Bots Discord server and post it in #suggestions.",
    join: "Join the Discord",
    code: "Code instead? GitHub",
    docs: "Docs",
    docsText: "How the done parts work: setup, settings, commands.",
    openDocs: "Open the docs",
  },
};

/** Every word of the roadmap page, by locale; the features themselves stay as `roadmap.yaml` has them. */
export const ROADMAP_COPY: Record<Locale, typeof en> = {
  en,
  de: {
    page: {
      description: "Jede Funktion auf der Liste und wie weit sie schon ist.",
      footer: "Geplant heißt geplant. Nicht „Premium, später“.",
    },
    statuses: { planned: "geplant", building: "in Arbeit", done: "fertig" },
    every: {
      name: "Jeder Bot",
      short: "Jeder Bot",
      state: "gemeinsam",
      tagline: "Was jeder von ihnen kann, egal welchen du hinzufügst.",
    },
    board: {
      window: (name: string) => `Roadmap · ${name}`,
      allBots: "Alle Bots",
      all: "Alle",
      allTagline: "Jede Zeile der Liste, von jedem Bot.",
      pickBot: "Bot wählen",
      search: "Alle Funktionen durchsuchen",
      placeholder: "Auf Englisch suchen: captcha, rss, polls…",
      status: "Status",
      segments: { all: "Alle", done: "Fertig", building: "In Arbeit", planned: "Geplant" },
      botPage: (short: string) => `${short}-Seite`,
      docs: "Doku",
      showAll: "Bei allen Bots zeigen",
      suggest: "Auf Discord vorschlagen",
      matches: (count: number) => `${count} Treffer`,
      of: (matched: number, total: number) => `${matched} von ${total}`,
      moreGroups: (count: number, left: number) =>
        `${plural(count, "weitere Gruppe", "weitere Gruppen")} zeigen · noch ${left}`,
      moreFeatures: (count: number, left: number) =>
        `${plural(count, "weitere Funktion", "weitere Funktionen")} zeigen · noch ${left}`,
      nothing: (query: string) =>
        `Nichts auf der Liste passt zu „${query}“. Die Liste ist auf Englisch: Versuch’s mit dem englischen Wort.`,
      notThisBot: "Nicht die Aufgabe dieses Bots. Die Zahlen oben zeigen, welcher sie übernimmt.",
      nothingInState: "In diesem Status gibt es noch nichts.",
      found: (hits: number, bot: string | undefined, query: string) =>
        `${bot ? `${bot}: ` : ""}${hits} Treffer${query ? ` für „${query}“` : ""}`,
      listed: (groups: number, features: number) =>
        `${plural(groups, "Gruppe", "Gruppen")} · ${plural(features, "Funktion", "Funktionen")}`,
    },
    updates: {
      moved: (name: string, building: number, done: number) => `${name}: ${building} in Arbeit, ${done} fertig.`,
      rest: "Alles andere: geplant. Geplant ist ein Status, keine Laune.",
      everything: "Alles: geplant. Geplant ist ein Status, keine Laune.",
      noDates: "Immer noch keine Termine. Öfter nachsehen hilft auch nicht.",
    },
    hero: {
      app: "Roadmap",
      window: "Softwareupdate",
      open: "Softwareupdate öffnen",
      check: "Nach Updates suchen",
      checking: "suche…",
      summary: (done: number, building: number, planned: number) =>
        `${done} fertig · ${building} in Arbeit · ${planned} geplant`,
      kicker: "Einstellungen › Softwareupdate",
      heading: "Roadmap",
      browse: "Zum Board",
      suggest: "Auf Discord vorschlagen",
      docs: "Doku",
      features: (count: number) => `${count} Funktionen`,
      row: (name: string, done: number, building: number, planned: number) =>
        `${name}: ${done} fertig, ${building} in Arbeit, ${planned} geplant. Auf dem Board zeigen.`,
      botPage: (name: string) => `Seite von ${name}`,
      home: (name: string) => `Startseite von ${name}`,
      homeTip: (name: string) => `${name} · Start`,
    },
    section: {
      heading: "Die ganze Liste.",
      text: (total: number) =>
        `Wähl einen Bot und öffne eine Gruppe oder durchsuch alle ${total} Funktionen auf einmal.`,
    },
    suggest: {
      label: "Funktion vorschlagen und Doku",
      missing: "Fehlt dir was?",
      missingText:
        "Durchsuch zuerst das Board: Vielleicht ist es unter einem langweiligeren Namen geplant. Wenn nicht, tritt dem Discord-Server von Libre Bots bei und poste es in #suggestions.",
      join: "Zum Discord",
      code: "Lieber Code? GitHub",
      docs: "Doku",
      docsText: "Wie die fertigen Teile funktionieren: Einrichtung, Einstellungen, Befehle.",
      openDocs: "Zur Doku",
    },
  },
};
