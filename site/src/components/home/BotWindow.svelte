<script lang="ts">
  import { BOTS, BOT_STATES, Mascot, blinkDelay, findBot, type BotSlug, type Locale } from "@librebots/ui";
  import type { Paths } from "../../config";
  import { BOT_CHANNEL, BOT_CONTENT, CHANNEL_NAMES } from "./content";
  import { HOME_COPY } from "./copy";
  import { desktop } from "./desktop-state.svelte";

  let { slug, paths, locale }: { slug: BotSlug; paths: Paths; locale: Locale } = $props();

  const bot = $derived(findBot(slug, locale));
  const content = $derived(BOT_CONTENT[locale][slug]);
  const channel = $derived(BOT_CHANNEL[slug]);
  const copy = $derived(HOME_COPY[locale].bot);
</script>

<div class="flex items-center gap-3.5 px-[18px] pt-4 pb-2.5">
  <Mascot
    logo={bot.logo}
    colour={bot.colour}
    width={68}
    blink
    blinkDelay={blinkDelay(BOTS.findIndex((other) => other.slug === slug))}
    class="flex-none"
  />
  <div class="min-w-0">
    <h2 class="font-display text-[clamp(16px,1.35vw,20px)] leading-[1.1] font-extrabold wrap-anywhere">{bot.name}</h2>
    <p class="mt-1.5 text-[14.5px] leading-[1.4]">{bot.tagline}</p>
  </div>
</div>
<ul class="mx-[18px] mt-1 grid gap-[5px] text-sm leading-[1.35]">
  {#each content.keys as key (key)}
    <li class="flex gap-[9px]">
      <span
        aria-hidden="true"
        class="mt-[5px] h-2 w-2 flex-none rounded-[2px] shadow-[0_0_0_1.5px_#2c2c2a]"
        style:background={bot.colour}
      ></span>{key}
    </li>
  {/each}
</ul>
<div class="px-[18px] pt-3">
  <div class="mb-[5px] flex justify-between font-mono text-[11px] text-stone">
    <span>{copy.state}</span><b class="text-ink">{BOT_STATES[locale][bot.state]}</b>
  </div>
  <div class="box-content h-2.5 overflow-hidden rounded-full border-2 border-ink">
    {#if bot.state === "in development"}
      <div
        class="stripes h-full"
        style:background-color={bot.colour}
        style:background-image="repeating-linear-gradient(-45deg,#2c2c2a66 0 6px,transparent 6px 12px)"
      ></div>
    {/if}
  </div>
</div>
<p class="flex flex-wrap items-center gap-x-4 gap-y-2 px-[18px] pt-3 pb-3.5 text-sm font-semibold">
  <button
    type="button"
    class="cursor-pointer rounded-full border-2 border-ink bg-ink px-3 py-[5px] text-paper"
    onclick={() => desktop.showChannel(channel)}
  >
    {copy.watch(CHANNEL_NAMES[locale][channel])}
  </button>
  <a class="text-ink underline" href={paths.bots[slug]}>{copy.page}</a>
</p>
