import { render, screen } from "@testing-library/svelte";
import { userEvent } from "@testing-library/user-event";
import { createRawSnippet } from "svelte";
import { describe, expect, it, vi } from "vitest";
import Button from "./Button.svelte";

const label = createRawSnippet(() => ({ render: () => "<span>Invite</span>" }));

describe("Button", () => {
  it("renders its content as a plain button", () => {
    render(Button, { children: label });

    const button = screen.getByRole("button", { name: "Invite" });
    expect(button).toHaveAttribute("type", "button");
  });

  it("calls onclick when clicked", async () => {
    const onclick = vi.fn();
    render(Button, { children: label, onclick });

    await userEvent.click(screen.getByRole("button", { name: "Invite" }));

    expect(onclick).toHaveBeenCalledOnce();
  });

  it("passes other attributes through", () => {
    render(Button, { children: label, type: "submit", disabled: true });

    const button = screen.getByRole("button", { name: "Invite" });
    expect(button).toHaveAttribute("type", "submit");
    expect(button).toBeDisabled();
  });
});
