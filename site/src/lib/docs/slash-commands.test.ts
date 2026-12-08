import { createSatteriMarkdownProcessor } from "@astrojs/markdown-satteri";
import { describe, expect, it } from "vitest";
import { slashCommands } from "./slash-commands";

async function render(markdown: string): Promise<string> {
  const processor = await createSatteriMarkdownProcessor({ hastPlugins: [slashCommands], syntaxHighlight: false });
  return (await processor.render(markdown)).code.trim();
}

describe("slashCommands", () => {
  it("marks a command and splits off its slash", async () => {
    expect(await render("Run `/settings board`.")).toBe(
      '<p>Run <code class="lb-command"><span class="lb-slash">/</span>settings board</code>.</p>',
    );
  });

  it.each(["/run/secrets/token", "settings", "/Settings", "-", "/"])("leaves %s alone", async (value) => {
    expect(await render(`\`${value}\``)).toBe(`<p><code>${value}</code></p>`);
  });

  it("leaves code blocks alone", async () => {
    expect(await render("```\n/settings board\n```")).toBe("<pre><code>/settings board\n</code></pre>");
  });
});
