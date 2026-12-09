<script lang="ts">
  import { BOTS, type Locale } from "@librebots/ui";
  import type { Paths } from "../../config";
  import { BOT_CONTENT } from "./content";
  import { HOME_COPY } from "./copy";
  import { desktop } from "./desktop-state.svelte";

  let { paths, locale }: { paths: Paths; locale: Locale } = $props();

  const copy = $derived(HOME_COPY[locale].about);
</script>

<div class="p-[clamp(20px,2.4vw,30px)]">
  <h1 class="font-display text-[clamp(40px,4.8vw,70px)] leading-[.92] font-extrabold tracking-[-.02em]">
    Libre<br />Bots
  </h1>
  <p class="mt-[18px] max-w-[30em] text-[clamp(17px,1.35vw,19px)] leading-normal">
    {copy.family}
    {#each BOTS as bot, i (bot.slug)}<button
        type="button"
        class="cursor-pointer underline decoration-4 underline-offset-4 [text-decoration-skip-ink:none]"
        style:text-decoration-color={bot.colour}
        onclick={(event) => desktop.openBot(bot.slug, event)}
      >
        {BOT_CONTENT[locale][bot.slug].word}
      </button>{i === BOTS.length - 2 ? copy.and : i === BOTS.length - 1 ? "." : ", "}{/each}
    {copy.rest}
  </p>
  <p class="mt-3 max-w-[32em] text-[15.5px] leading-normal text-ash">
    {copy.free}
  </p>
  <div class="mt-5 flex flex-wrap items-center gap-2.5 font-semibold">
    <button
      type="button"
      class="cursor-pointer rounded-menu border-2 border-ink bg-ink px-4 py-2.5 text-paper"
      onclick={(event) => desktop.open("folder", event)}
    >
      {copy.meet}
    </button>
    <a class="rounded-menu border-2 border-ink px-4 py-2.5 text-ink no-underline" href={paths.docs}>{copy.docs}</a>
    <span class="ml-1.5 flex gap-2.5 whitespace-nowrap">
      <a class="text-ink underline" href={paths.roadmap}>{copy.roadmap}</a>
      <a class="text-ink underline" href={paths.github}>GitHub</a>
    </span>
  </div>
</div>
