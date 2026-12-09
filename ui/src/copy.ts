export type Locale = "en" | "de";

/** Every locale, with its name in its own language. */
export const LANGUAGE_NAMES: Record<Locale, string> = { en: "English", de: "Deutsch" };

const en = {
  menuBar: {
    home: "Libre Bots home",
    site: "Site",
    bots: "Bots",
    menu: "Menu",
    language: "Language",
    servers: (count: string) => `${count} servers`,
  },
  window: {
    minimise: (label: string) => `Minimise ${label}`,
    close: (label: string) => `Close ${label}`,
  },
  footer: {
    links: "Footer",
    bots: "The bots",
  },
};

/** The words of the shared shell, by locale. */
export const UI_COPY: Record<Locale, typeof en> = {
  en,
  de: {
    menuBar: {
      home: "Startseite von Libre Bots",
      site: "Website",
      bots: "Bots",
      menu: "Menü",
      language: "Sprache",
      servers: (count: string) => `${count} Server`,
    },
    window: {
      minimise: (label: string) => `${label} minimieren`,
      close: (label: string) => `${label} schließen`,
    },
    footer: {
      links: "Fußzeile",
      bots: "Die Bots",
    },
  },
};
