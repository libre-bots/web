import { render, screen } from "@testing-library/svelte";
import { userEvent } from "@testing-library/user-event";
import { createRawSnippet } from "svelte";
import { describe, expect, it, vi } from "vitest";
import { findBot } from "./bots";
import Window from "./Window.svelte";

const body = createRawSnippet(() => ({ render: () => "<p>Inside</p>" }));
const starboard = findBot("starboard");

function renderWindow(extra: { pop?: boolean; statusEnd?: typeof body; locale?: "en" | "de" } = {}) {
  const onminimise = vi.fn();
  const onclose = vi.fn();
  render(Window, {
    label: "LibreStarboard",
    title: "~/bots/starboard",
    icon: starboard.logo,
    accent: starboard.colour,
    status: "LibreStarboard · in development",
    shadow: "none",
    onminimise,
    onclose,
    children: body,
    locale: "en",
    ...extra,
  });
  return { onminimise, onclose };
}

describe("Window", () => {
  it("renders a labelled region with its title, content and status", () => {
    renderWindow();

    const window = screen.getByRole("region", { name: "LibreStarboard" });
    expect(window).toHaveTextContent("~/bots/starboard");
    expect(window).toHaveTextContent("Inside");
    expect(window).toHaveTextContent("LibreStarboard · in development");
  });

  it("minimises and closes through its controls", async () => {
    const { onminimise, onclose } = renderWindow();

    await userEvent.click(screen.getByRole("button", { name: "Minimise LibreStarboard" }));
    await userEvent.click(screen.getByRole("button", { name: "Close LibreStarboard" }));

    expect(onminimise).toHaveBeenCalledOnce();
    expect(onclose).toHaveBeenCalledOnce();
  });

  it("names its controls in German when asked to", () => {
    renderWindow({ locale: "de" });

    expect(screen.getByRole("button", { name: "LibreStarboard minimieren" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "LibreStarboard schließen" })).toBeInTheDocument();
  });

  it("pops in unless it is already in place", () => {
    renderWindow();
    renderWindow({ pop: false });

    const [popping, still] = screen.getAllByRole("region", { name: "LibreStarboard" });
    expect(popping).toHaveClass("animate-pop");
    expect(still).not.toHaveClass("animate-pop");
  });

  it("ends its status bar with MIT unless given something else", () => {
    renderWindow();
    renderWindow({ statusEnd: createRawSnippet(() => ({ render: () => "<button>Check for updates</button>" })) });

    const [plain, custom] = screen.getAllByRole("region", { name: "LibreStarboard" });
    expect(plain).toHaveTextContent("MIT");
    expect(custom).not.toHaveTextContent("MIT");
    expect(custom).toHaveTextContent("Check for updates");
  });
});
