<script lang="ts">
  import { BOTS, BOT_STATES, Mascot, blinkDelay, type Locale } from "@librebots/ui";
  import { desktop } from "./desktop-state.svelte";

  let { locale }: { locale: Locale } = $props();
</script>

<div class="grid grid-cols-4 gap-0.5 p-2.5">
  {#each BOTS as bot, i (bot.slug)}
    <button
      type="button"
      class="group flex cursor-pointer flex-col items-center gap-[3px] rounded-menu px-1 py-2.5 text-ink hover:bg-sand"
      onclick={(event) => desktop.openBot(bot.slug, event)}
    >
      <Mascot
        logo={bot.logo}
        colour={bot.colour}
        width={56}
        blink
        blinkDelay={blinkDelay(i)}
        class="transition-transform duration-[250ms] ease-[cubic-bezier(.3,1.7,.5,1)] group-hover:-translate-y-1 group-hover:-rotate-5"
      />
      <span class="text-sm font-bold">{bot.short}</span>
      <span class="font-mono text-[11px] text-stone">{BOT_STATES[locale][bot.state]}</span>
    </button>
  {/each}
</div>
