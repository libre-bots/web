import type { SatteriProcessorOptions } from "@astrojs/markdown-satteri";

type HastPlugin = NonNullable<SatteriProcessorOptions["hastPlugins"]>[number];

const COMMAND = /^\/[a-z][a-z-]*(?: [^/]*)?$/;

/** Marks inline code that holds a slash command, such as `/settings board`, so it can look like one. */
export const slashCommands: HastPlugin = {
  name: "slash-commands",
  element: {
    filter: ["code"],
    visit(code, ctx) {
      const parent = ctx.parent(code);
      if (parent?.type === "element" && parent.tagName === "pre") return;
      const [only, ...rest] = code.children;
      if (rest.length > 0 || only?.type !== "text" || !COMMAND.test(only.value)) return;
      const className = code.properties["className"];
      return {
        ...code,
        properties: { ...code.properties, className: [...(Array.isArray(className) ? className : []), "lb-command"] },
        children: [
          {
            type: "element",
            tagName: "span",
            properties: { className: ["lb-slash"] },
            children: [{ type: "text", value: "/" }],
          },
          { type: "text", value: only.value.slice(1) },
        ],
      };
    },
  },
};
