import type { Locale } from "@librebots/ui/bots";

const en = {
  home: "A family of free, open-source Discord bots, one job each.",
  addToDiscord: "Add to Discord",
  discord: "Discord server",
  alt: {
    home: "The Libre Bots mascots in a LibreOS window",
    bot: (name: string) => `${name}'s mascot next to its name`,
    roadmap: "The Libre Bots mascots marching towards a flag",
    docs: "A stack of pages next to the word Docs",
    robot: "The Libre Bots robot",
    mascot: (name: string) => `${name}'s mascot`,
  },
};

/** The words of the link previews, by locale. */
export const PREVIEW_COPY: Record<Locale, typeof en> = {
  en,
  de: {
    home: "Eine Familie freier Open-Source-Bots für Discord, jeder mit einer Aufgabe.",
    addToDiscord: "Zu Discord hinzufügen",
    discord: "Discord-Server",
    alt: {
      home: "Die Maskottchen der Libre Bots in einem LibreOS-Fenster",
      bot: (name: string) => `Das Maskottchen von ${name} neben seinem Namen`,
      roadmap: "Die Maskottchen der Libre Bots auf dem Weg zu einer Fahne",
      docs: "Ein Stapel Seiten neben dem Wort Docs",
      robot: "Der Roboter von Libre Bots",
      mascot: (name: string) => `Das Maskottchen von ${name}`,
    },
  },
};
