import { render, screen } from "@testing-library/svelte";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { BOTS } from "./bots";
import TopicTabs from "./TopicTabs.svelte";

const props = {
  label: "Docs topics",
  place: "bar" as const,
  tabs: [
    { label: "Getting started", href: "/docs/getting-started/" },
    {
      label: "LibreStarboard",
      current: true,
      bots: BOTS.map((bot) => ({ bot, href: `/docs/${bot.slug}/`, current: bot.slug === "starboard" })),
    },
    { label: "Reference", href: "/docs/reference/kit/" },
  ],
  locale: "en" as const,
};

describe("TopicTabs", () => {
  it("marks the current tab", () => {
    render(TopicTabs, props);

    expect(screen.getByRole("link", { name: "Getting started" })).toHaveAttribute("aria-current", "false");
    expect(screen.getByRole("button", { name: /LibreStarboard/ })).toHaveAttribute("aria-current", "true");
  });

  it("opens the bot menu and lists every bot", async () => {
    render(TopicTabs, props);
    const toggle = screen.getByRole("button", { name: /LibreStarboard/ });

    await userEvent.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: /LibreTools/ })).toHaveAttribute("href", "/docs/tools/");
    expect(screen.getByRole("link", { name: /LibreStarboard/ })).toHaveAttribute("aria-current", "true");
  });

  it("closes on a second click", async () => {
    render(TopicTabs, props);
    const toggle = screen.getByRole("button", { name: /LibreStarboard/ });

    await userEvent.click(toggle);
    await userEvent.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("link", { name: /LibreTools/ })).not.toBeInTheDocument();
  });

  it("closes on Escape and gives focus back to the toggle", async () => {
    render(TopicTabs, { ...props, place: "menu" });
    const toggle = screen.getByRole("button", { name: /LibreStarboard/ });

    await userEvent.click(toggle);
    await userEvent.keyboard("{Escape}");

    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();
    expect(screen.queryByRole("link", { name: /LibreTools/ })).not.toBeInTheDocument();
  });

  it("stays open on a click inside the menu and closes on a click elsewhere", async () => {
    render(TopicTabs, props);
    const toggle = screen.getByRole("button", { name: /LibreStarboard/ });

    await userEvent.click(toggle);
    const menu = screen.getByText("LibreTickets").closest("ul");
    if (menu) await userEvent.click(menu);
    expect(toggle).toHaveAttribute("aria-expanded", "true");

    await userEvent.click(document.body);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });
});
