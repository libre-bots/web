<script lang="ts">
  import { BOTS, BOT_STATES, Mascot, blinkDelay, findBot, type BotSlug, type Locale } from "@librebots/ui";
  import type { Paths } from "../../config";
  import Chips from "./Chips.svelte";
  import { BOT_CHANNEL, BOT_CONTENT, CHANNEL_NAMES } from "./content";
  import { HOME_COPY } from "./copy";
  import { desktop } from "./desktop-state.svelte";
  import { STORE_TABS, alsoDoes, matches, normalise, pickedBot, sidebarNote, storeBots, type StoreTab } from "./store";

  let { paths, locale }: { paths: Paths; locale: Locale } = $props();

  let search = $state("");
  let tab = $state<StoreTab>("all");
  let picked = $state<BotSlug>("starboard");

  const starboard = findBot("starboard");
  const copy = $derived(HOME_COPY[locale].store);
  const query = $derived(normalise(search));
  const listed = $derived(storeBots(tab, query, locale));
  const product = $derived(pickedBot(listed, picked, locale));
  const content = $derived(BOT_CONTENT[locale][product.slug]);
  const channel = $derived(BOT_CHANNEL[product.slug]);
  const found = $derived(alsoDoes(product, query, locale));

  function seeItAtWork() {
    scrollTo(0, 0);
    desktop.showChannel(channel);
  }
</script>

<div class="overflow-hidden rounded-panel border-2 border-ink bg-shell shadow-panel">
  <div
    class="flex h-[38px] items-center bg-ink px-3 font-mono text-xs font-semibold text-paper"
    style:background-image="repeating-linear-gradient(180deg,#f1efe824 0 2px,transparent 2px 5px)"
  >
    <span class="flex-1 text-center"><span class="rounded-control bg-ink px-3 py-[3px]">{copy.title}</span></span>
  </div>
  <div aria-hidden="true" class="flex h-[5px]">
    {#each BOTS as bot (bot.slug)}<span class="flex-1" style:background={bot.colour}></span>{/each}
  </div>
  <div class="grid grid-cols-[260px_minmax(0,1fr)] phone:grid-cols-[minmax(0,1fr)]">
    <div class="flex flex-col gap-2.5 border-r-2 border-rule px-3 py-3.5">
      <label
        class="flex items-center gap-2 rounded-menu border-2 border-ink bg-paper px-3 py-[7px] font-mono text-[13px]"
      >
        <span aria-hidden="true">/</span>
        <input
          type="search"
          aria-label={copy.search}
          placeholder={copy.placeholder}
          class="min-w-0 flex-1 bg-transparent text-ink outline-offset-4"
          bind:value={search}
        />
      </label>
      <div
        role="group"
        aria-label={copy.filter}
        class="flex rounded-menu border-2 border-ink bg-paper p-[3px] font-sans text-[12.5px] font-semibold"
      >
        {#each STORE_TABS as value (value)}
          <button
            type="button"
            aria-pressed={tab === value}
            class={[
              "flex-1 cursor-pointer rounded-[7px] px-1.5 py-[5px] whitespace-nowrap",
              tab === value ? "bg-ink text-paper" : "text-ink",
            ]}
            onclick={() => (tab = value)}
          >
            {copy.tabs[value]}
          </button>
        {/each}
      </div>
      <ul class="grid gap-0.5 phone:grid-cols-[repeat(auto-fill,minmax(140px,1fr))]">
        {#each listed as bot (bot.slug)}
          {@const on = bot.slug === product.slug}
          <li>
            <button
              type="button"
              aria-pressed={on}
              class={[
                "group flex w-full cursor-pointer items-center gap-2.5 rounded-menu px-2 py-1.5 text-left",
                on ? "bg-ink text-paper" : "text-ink hover:bg-sand",
              ]}
              onclick={() => (picked = bot.slug)}
            >
              <Mascot
                logo={bot.logo}
                colour={bot.colour}
                width={36}
                blink
                blinkDelay={blinkDelay(BOTS.findIndex((other) => other.slug === bot.slug))}
                class="flex-none transition-transform duration-[250ms] ease-[cubic-bezier(.3,1.7,.5,1)] group-hover:-translate-y-1 group-hover:-rotate-5"
              />
              <span class="flex min-w-0 flex-col">
                <b class="text-[15px]">{bot.short}</b>
                <span class={["font-mono text-[11px]", on ? "text-sand" : "text-stone"]}>
                  {sidebarNote(bot, query, locale)}
                </span>
              </span>
            </button>
          </li>
        {/each}
      </ul>
      {#if !listed.length}
        <p class="p-1 font-mono text-[13px] leading-normal">
          {copy.none}
        </p>
      {/if}
      <p class="mt-auto rounded-menu border-2 border-dashed border-ink px-3 py-2.5 text-sm leading-[1.4]">
        <b>{copy.build}</b>
        {copy.buildText}
        <a class="font-semibold text-ink underline" href={paths.kit}>{copy.kitDocs}</a>
      </p>
    </div>
    <div class="bg-paper p-[clamp(16px,2.4vw,28px)]">
      <div
        class="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-start gap-[clamp(18px,2.4vw,32px)] phone:grid-cols-[minmax(0,1fr)]"
      >
        <div>
          <div class="flex items-center gap-3.5">
            <Mascot logo={product.logo} colour={product.colour} width={76} blink track class="flex-none" />
            <div class="min-w-0">
              <h3
                class="font-display text-[clamp(20px,1.9vw,27px)] leading-[1.05] font-extrabold tracking-[-.01em] break-words"
              >
                {product.name}
              </h3>
              <p class="mt-[7px] inline-flex items-center gap-1.5 font-mono text-xs text-ash">
                <span
                  aria-hidden="true"
                  class="h-2 w-2 rounded-full shadow-[0_0_0_1.5px_#2c2c2a]"
                  style:background={product.state === "in development" ? product.colour : "#f1efe8"}
                ></span>{BOT_STATES[locale][product.state]}
              </p>
            </div>
          </div>
          <p class="mt-4 text-base leading-normal">{content.para}</p>
          <p class="mt-4 flex flex-wrap items-center gap-x-[18px] gap-y-2.5 text-sm font-semibold">
            <a class="rounded-full bg-ink px-4 py-[7px] text-paper no-underline" href={paths.bots[product.slug]}>
              {copy.open}
            </a>
            <button type="button" class="cursor-pointer text-ink underline" onclick={seeItAtWork}>
              {copy.see}
            </button>
          </p>
        </div>
        <div
          class="overflow-hidden rounded-xl border-2 border-night bg-coal font-mono text-xs leading-[1.4] text-sand"
          style:box-shadow="7px 7px 0 {product.colour}"
        >
          <div class="border-b-[1.5px] border-line px-[11px] py-1.5 text-fog"># {CHANNEL_NAMES[locale][channel]}</div>
          <div class="flex flex-col gap-2 px-[11px] py-2.5">
            {#each content.rows as row, i (i)}
              {#if row.kind === "post"}
                <div class="rounded-control border-l-4 bg-ink px-[9px] py-[7px]" style:border-color={product.colour}>
                  <span class="flex items-center gap-1.5 font-semibold text-paper">
                    <svg viewBox="0 0 1024 1024" width="13" height="13" aria-hidden="true">
                      <path d={starboard.logo.body} fill={product.colour} />
                    </svg>{row.count} · #{row.channel} · {row.who}
                  </span>
                  <span class="mt-[3px] block font-sans text-[13.5px]">{row.text}</span>
                </div>
              {:else if row.kind === "card"}
                <div class="rounded-control border-l-4 bg-ink px-[9px] py-[7px]" style:border-color={product.colour}>
                  <b class="font-sans text-sm text-paper">{row.title}</b>
                  <span class="mt-[2px] block font-sans text-[13.5px]">{row.text}</span>
                  {#if row.buttons.length}
                    <Chips labels={row.buttons} colour={product.colour} class="mt-[7px]" />
                  {/if}
                </div>
              {:else if row.kind === "line"}
                <div class="flex items-center gap-2">
                  <span class="h-[7px] w-[7px] flex-none rounded-[2px]" style:background={product.colour}></span>
                  <span class="min-w-0 flex-1">{row.text}</span>
                  <span
                    class="rounded-full border-[1.5px] px-[7px] whitespace-nowrap"
                    style:border-color={product.colour}
                    style:color={product.colour}
                  >
                    {row.tag}
                  </span>
                </div>
              {:else if row.kind === "bar"}
                <div class="flex items-center gap-2">
                  <span class="w-[11ch] flex-none">{row.text}</span>
                  <span class="h-2 flex-1 rounded-sm bg-line">
                    <span class="block h-full rounded-sm" style:width="{row.percent}%" style:background={product.colour}
                    ></span>
                  </span>
                  <span class="w-[4ch] text-right">{row.percent}%</span>
                </div>
              {:else}
                <div class="flex flex-wrap gap-[5px]">
                  {#each row.buttons as label, j (label)}
                    <span
                      class={["rounded-[5px] px-2.5 py-1 font-semibold", j ? "bg-ash text-paper" : "text-ink"]}
                      style:background={j ? undefined : product.colour}
                    >
                      {label}
                    </span>
                  {/each}
                </div>
              {/if}
            {/each}
          </div>
        </div>
      </div>
      <h4
        class="mt-[clamp(20px,2.6vw,30px)] mb-2.5 font-mono text-xs font-semibold tracking-[.12em] text-ash uppercase"
      >
        {copy.keyFeatures}
      </h4>
      <ul
        class="grid grid-cols-[repeat(auto-fill,minmax(min(240px,100%),1fr))] gap-x-5 gap-y-1.5 text-[15px] leading-[1.35]"
      >
        {#each content.six as feature (feature)}
          <li
            class="-mx-1.5 flex gap-[9px] rounded-[5px] px-1.5 py-[3px]"
            style:background={matches(feature, query) ? `${product.colour}66` : "transparent"}
          >
            <span
              aria-hidden="true"
              class="mt-1.5 h-2 w-2 flex-none rounded-[2px] shadow-[0_0_0_1.5px_#2c2c2a]"
              style:background={product.colour}
            ></span>{feature}
          </li>
        {/each}
      </ul>
      {#if found}
        <p
          class="mt-3 rounded-control px-[9px] py-[5px] font-mono text-[12.5px] leading-normal"
          style:background="{product.colour}55"
        >
          {copy.also(found)}
        </p>
      {/if}
    </div>
  </div>
  <div class="border-t-2 border-rule px-4 py-1.5 font-mono text-[11.5px] text-ash">
    {copy.foot}
  </div>
</div>
