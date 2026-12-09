import type { Locale } from "@librebots/ui/bots";

const en = {
  topics: {
    label: "Docs topics",
    gettingStarted: "Getting started",
    bots: "Bots",
    selfHosting: "Self-hosting",
    reference: "Reference",
    guides: "Guides",
  },
  legal: "Legal",
  notOpen: {
    title: "Not open yet",
    before: "The hosted bots are not open yet. To run your own, follow the",
    link: "self-hosting guide",
    after: ".",
  },
  invites: "Each bot has its own invite. Pick your server and keep the permissions Discord shows.",
  addToDiscord: (bot: string) => `Add ${bot} to Discord`,
  commandTable: { command: "Command", does: "What it does", who: "Who may use it", page: "Explained in" },
  optionTable: { option: "Option", takes: "Takes", sets: "What it sets" },
  settingTable: {
    setting: "Setting",
    values: "Values",
    default: "Default",
    changes: "What it changes",
    changedWith: (command: string) => `Changed with \`${command}\` or in the settings panel.`,
    explainedIn: "Explained in",
  },
  wish: "I want to",
  start: {
    search: "Search the docs",
    gettingStarted: "Add a bot and set it up, and the commands every bot has.",
    starboard: "Puts the messages your members like most on a board of their own.",
    planned: "Planned bots",
    selfHosting: "Run the hub, its database and the bots yourself.",
    reference: "For your own bots and tools.",
    kit: "Python API",
    hub: "gRPC API",
  },
};

/** The words of the docs' own components, by locale. */
export const DOCS_COPY: Record<Locale, typeof en> = {
  en,
  de: {
    topics: {
      label: "Doku-Themen",
      gettingStarted: "Erste Schritte",
      bots: "Bots",
      selfHosting: "Selbst hosten",
      reference: "Referenz",
      guides: "Anleitungen",
    },
    legal: "Rechtliches",
    notOpen: {
      title: "Noch nicht offen",
      before: "Die gehosteten Bots sind noch nicht offen. Du kannst sie aber",
      link: "selbst hosten",
      after: ".",
    },
    invites:
      "Jeder Bot hat seine eigene Einladung. Wähl deinen Server und lass die Berechtigungen so, wie Discord sie anzeigt.",
    addToDiscord: (bot: string) => `${bot} zu Discord hinzufügen`,
    commandTable: { command: "Befehl", does: "Was er tut", who: "Wer ihn nutzen darf", page: "Erklärt unter" },
    optionTable: { option: "Option", takes: "Erwartet", sets: "Was sie festlegt" },
    settingTable: {
      setting: "Einstellung",
      values: "Werte",
      default: "Standard",
      changes: "Was sie ändert",
      changedWith: (command: string) => `Zu ändern mit \`${command}\` oder im Einstellungs-Panel.`,
      explainedIn: "Erklärt unter",
    },
    wish: "Ich möchte",
    start: {
      search: "Doku durchsuchen",
      gettingStarted: "Einen Bot hinzufügen und einrichten, dazu die Befehle, die jeder Bot hat.",
      starboard: "Stellt die Nachrichten, die deinen Mitgliedern am besten gefallen, auf ein eigenes Board.",
      planned: "Geplante Bots",
      selfHosting: "Betreib den Hub, seine Datenbank und die Bots selbst.",
      reference: "Für deine eigenen Bots und Werkzeuge.",
      kit: "Python-API",
      hub: "gRPC-API",
    },
  },
};
