import type { ExpressiveCodeThemeInput } from "@astrojs/starlight/expressive-code";

const BACKGROUND = "#1e1e1c";
const TEXT = "#d9d6cc";
const MUTED = "#a8a59a";

export const CODE_THEME: ExpressiveCodeThemeInput = {
  name: "libre-bots",
  type: "dark",
  colors: {
    "editor.background": BACKGROUND,
    "editor.foreground": TEXT,
    "editor.selectionBackground": "#4a4945",
    "editorGroupHeader.tabsBackground": "#2c2c2a",
    "tab.activeBackground": "#2c2c2a",
    "tab.activeForeground": "#f1efe8",
    "terminal.background": BACKGROUND,
    "terminal.foreground": TEXT,
    "scrollbarSlider.background": "#4a494580",
    "scrollbarSlider.hoverBackground": "#5f5e5a",
    focusBorder: "#ef9f27",
  },
  tokenColors: [
    { scope: ["comment", "punctuation.definition.comment"], settings: { foreground: MUTED, fontStyle: "italic" } },
    { scope: ["punctuation", "meta.brace"], settings: { foreground: MUTED } },
    { scope: ["keyword", "storage", "keyword.operator.new"], settings: { foreground: "#ef9f27" } },
    { scope: ["string", "markup.inline.raw"], settings: { foreground: "#ceda84" } },
    { scope: ["constant", "constant.numeric", "constant.language"], settings: { foreground: "#f0997b" } },
    { scope: ["entity.name.function", "support.function"], settings: { foreground: "#85b7eb" } },
    {
      scope: ["entity.name.type", "entity.name.class", "support.type", "support.class"],
      settings: { foreground: "#afa9ec" },
    },
    { scope: ["variable", "variable.parameter"], settings: { foreground: "#f1efe8" } },
    {
      scope: ["entity.name.tag", "support.type.property-name", "entity.other.attribute-name"],
      settings: { foreground: "#5dcaa5" },
    },
    { scope: ["markup.heading", "markup.bold"], settings: { foreground: "#f1efe8", fontStyle: "bold" } },
  ],
};
