<script lang="ts" module>
  import type { Bot, Locale } from "./bots";

  export interface MenuBot {
    bot: Bot;
    href: string;
    current?: boolean;
    note?: string;
  }
</script>

<script lang="ts">
  import { BOT_STATES } from "./bots";
  import Mascot from "./Mascot.svelte";

  interface Props {
    bots: MenuBot[];
    ariaCurrent?: "page" | "true";
    locale?: Locale;
  }

  let { bots, ariaCurrent = "page", locale = "en" }: Props = $props();
</script>

{#each bots as { bot, href, current, note } (bot.slug)}
  <li>
    <a
      class={[
        "flex items-center gap-2.5 rounded-control px-2 py-[5px] no-underline hover:aria-[current=false]:bg-sand",
        current ? "bg-ink text-paper" : "text-ink",
      ]}
      {href}
      aria-current={current ? ariaCurrent : "false"}
    >
      <Mascot logo={bot.logo} colour={bot.colour} width={28} class="flex-none" />
      <span class="flex min-w-0 flex-col">
        <b class="font-sans text-sm font-bold">{bot.name}</b>
        <span class={["text-[11px]", current ? "text-sand" : "text-stone"]}>
          {note ?? BOT_STATES[locale][bot.state]}
        </span>
      </span>
    </a>
  </li>
{/each}
