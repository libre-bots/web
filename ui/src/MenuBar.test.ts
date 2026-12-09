import { render, screen } from "@testing-library/svelte";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { BOTS } from "./bots";
import MenuBar from "./MenuBar.svelte";

const props = {
  app: "Libre Bots",
  homeHref: "/",
  homeCurrent: true,
  bots: BOTS.map((bot) => ({ bot, href: `/${bot.slug}`, current: bot.slug === "starboard" })),
  links: [
    { label: "Roadmap", href: "/roadmap" },
    { label: "GitHub", href: "https://github.com/libre-bots" },
  ],
  locale: "en" as const,
};

describe("MenuBar", () => {
  it("opens the Bots menu and lists every bot", async () => {
    render(MenuBar, props);
    const toggle = screen.getByRole("button", { name: /Bots/ });

    await userEvent.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: /LibreTools/ })).toHaveAttribute("href", "/tools");
    expect(screen.getByRole("link", { name: /LibreStarboard/ })).toHaveAttribute("aria-current", "page");
  });

  it("closes the menu again on a second click", async () => {
    render(MenuBar, props);
    const toggle = screen.getByRole("button", { name: /Bots/ });

    await userEvent.click(toggle);
    await userEvent.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("link", { name: /LibreTools/ })).not.toBeInTheDocument();
  });

  it("closes on Escape and gives focus back to the toggle", async () => {
    render(MenuBar, props);
    const toggle = screen.getByRole("button", { name: /Bots/ });

    await userEvent.click(toggle);
    await userEvent.keyboard("{Escape}");

    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();
  });

  it("closes on a click elsewhere", async () => {
    render(MenuBar, props);
    const toggle = screen.getByRole("button", { name: /Bots/ });

    await userEvent.click(toggle);
    await userEvent.click(document.body);

    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  it("stays open on a click inside its panel", async () => {
    render(MenuBar, props);
    const bots = screen.getByRole("button", { name: /Bots/ });
    const all = screen.getByRole("button", { name: "Menu" });

    await userEvent.click(bots);
    await userEvent.click(screen.getByRole("list"));
    expect(bots).toHaveAttribute("aria-expanded", "true");

    await userEvent.click(all);
    await userEvent.click(screen.getByText("Bots", { selector: "p" }));
    expect(all).toHaveAttribute("aria-expanded", "true");

    await userEvent.click(document.body);
    expect(all).toHaveAttribute("aria-expanded", "false");
  });

  it("opens one menu at a time", async () => {
    render(MenuBar, props);
    const bots = screen.getByRole("button", { name: /Bots/ });
    const all = screen.getByRole("button", { name: "Menu" });

    await userEvent.click(bots);
    await userEvent.click(all);

    expect(bots).toHaveAttribute("aria-expanded", "false");
    expect(all).toHaveAttribute("aria-expanded", "true");
  });

  it("shows the server count it is given", () => {
    render(MenuBar, { ...props, servers: "1,204" });

    expect(screen.getByText("1,204 servers")).toBeInTheDocument();
  });

  it("speaks German when asked to", async () => {
    render(MenuBar, { ...props, servers: "1.204", locale: "de" });

    expect(screen.getByText("1.204 Server")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Startseite von Libre Bots" })).toHaveAttribute("href", "/");
    await userEvent.click(screen.getByRole("button", { name: /Bots/ }));
    expect(screen.getByRole("link", { name: /LibreTools/ })).toHaveTextContent("geplant");
    expect(screen.getByRole("button", { name: "Menü" })).toBeInTheDocument();
  });

  it("links to the page in the other language and marks the current one", () => {
    render(MenuBar, { ...props, locale: "de", languages: { en: "/starboard", de: "/de/starboard" } });

    expect(screen.getByRole("link", { name: "English" })).toHaveAttribute("href", "/starboard");
    expect(screen.getByRole("link", { name: "Deutsch" })).toHaveAttribute("aria-current", "true");
  });

  it("shows no language switch without the page's languages", () => {
    render(MenuBar, props);

    expect(screen.queryByRole("link", { name: "Deutsch" })).not.toBeInTheDocument();
  });
});
