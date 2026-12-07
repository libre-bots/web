<script lang="ts">
  import { BOTS, findBot } from "@librebots/ui";
  import type { Paths } from "../../config";
  import { BOT_CONTENT } from "./content";
  import { desktop } from "./desktop-state.svelte";

  let { paths }: { paths: Paths } = $props();

  const starboard = findBot("starboard");
</script>

<div class="p-[clamp(20px,2.4vw,30px)]">
  <p class="mb-2.5 font-mono text-xs text-stone">free, open-source bots for Discord</p>
  <h1 class="font-display text-[clamp(40px,4.8vw,70px)] leading-[.92] font-extrabold tracking-[-.02em]">
    Libre<br />Bots
  </h1>
  <p class="mt-[18px] max-w-[30em] text-[clamp(17px,1.35vw,19px)] leading-normal">
    A family of Discord bots, one job each:
    {#each BOTS as bot, i (bot.slug)}<button
        type="button"
        class="cursor-pointer underline decoration-4 underline-offset-4"
        style:text-decoration-color={bot.colour}
        onclick={(event) => desktop.openBot(bot.slug, event)}
      >
        {BOT_CONTENT[bot.slug].word}
      </button>{i === BOTS.length - 2 ? " and " : i === BOTS.length - 1 ? "." : ", "}{/each}
    Add the ones your server needs and skip the rest. They won't take it personally.
  </p>
  <p class="mt-3 max-w-[32em] text-[15.5px] leading-normal text-ash">
    Every feature is free, because there is no premium tier to sell you. Add the hosted bots, or run all of them on your
    own server.
  </p>
  <p class="mt-4 flex flex-wrap gap-1.5 font-mono text-xs">
    <span class="flex items-center gap-1.5 rounded-control border-[1.5px] border-ink px-2 py-[3px]">
      <span aria-hidden="true" class="h-2 w-2 rounded-full bg-starboard shadow-[0_0_0_1.5px_#2c2c2a]"></span>
      {starboard.short}: {starboard.state}
    </span>
    <span class="rounded-control border-[1.5px] border-ink px-2 py-[3px]">the rest: planned</span>
    <span class="rounded-control border-[1.5px] border-ink px-2 py-[3px]">MIT</span>
    <span class="rounded-control border-[1.5px] border-ink px-2 py-[3px]">English · Deutsch</span>
  </p>
  <div class="mt-5 flex flex-wrap items-center gap-2.5 font-semibold">
    <button
      type="button"
      class="cursor-pointer rounded-menu border-2 border-ink bg-ink px-4 py-2.5 text-paper"
      onclick={(event) => desktop.open("folder", event)}
    >
      Meet the bots
    </button>
    <button
      type="button"
      class="cursor-pointer rounded-menu border-2 border-ink px-4 py-2.5 text-ink"
      onclick={(event) => desktop.openTerminal(event)}
    >
      docker compose up
    </button>
    <a class="ml-1.5 text-ink underline" href={paths.roadmap}>Roadmap</a>
    <a class="text-ink underline" href={paths.github}>GitHub</a>
  </div>
  <p class="mt-[18px] border-t-[1.5px] border-dashed border-fog pt-3 font-mono text-xs leading-normal text-ash">
    The server window is live. Star something in #general, or click through the channels and watch the others work.
  </p>
</div>
